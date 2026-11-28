/**
 * Prism Quest — Fast Momentum Physics, Tiles, Portals, Particles, Camera & Renderer
 * Faithful to HueCorn's crisp movement feel with KaTeX Crystal tags and parallax rainbow hills.
 */

(function() {
  const GAME_W = 800;
  const GAME_H = 480;
  const TILE_SIZE = 32;
  const TILE_EPS = 0.001;

  const GRAVITY = 1400;
  const MOVE_SPEED = 300;
  const GROUND_ACCEL = 1200;
  const GROUND_DECEL = 2100;
  const AIR_ACCEL = 800;
  const JUMP_SPEED = 520;
  const BOUNCE_SPEED = 850;
  const JUMP_CUT = 0.45;
  const MAX_AIR_JUMPS = 1;
  const SOMERSAULT_DURATION = 0.42;
  const WALL_SLIDE_SPEED = 100;
  const WALL_JUMP_VX = 80;
  const WALL_JUMP_VY = 480;
  const WALL_COYOTE_TIME = 0.12;
  const WALL_JUMP_LOCK_TIME = 0.12;
  const GROUND_COYOTE_TIME = 0.1;

  const INDIGO_CRUMBLE_DELAY = 0.3;
  const INDIGO_RESPAWN_DELAY = 1.5;
  const VIOLET_EXPLOSION_TIME = 10;

  const CAMERA_ZOOM_IN = 1.22;
  const CAMERA_ZOOM_OUT = 0.92;
  const CAMERA_ZOOM_MAX_SPEED = 520;
  const CAMERA_SPEED_EASE = 2.4;
  const CAMERA_ZOOM_EASE = 2.8;

  const TRAIL_SPACING = 6;
  const TRAIL_LIFE = 0.42;
  const TRAIL_BAND_WIDTH = 3;
  const RAINBOW = ['#ff304f', '#e66a19', '#ffd43b', '#34c759', '#0a84ff', '#5856d6', '#af52de'];
  const CRYSTAL_TAGS = {
    red: 'C⁰',
    orange: 'TVI',
    yellow: '≠0',
    green: "+∞",
    blue: 'f⁻¹',
    indigo: "f''",
    violet: '(Cf)'
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const moveTowards = (v, target, amt) => v < target ? Math.min(v + amt, target) : v > target ? Math.max(v - amt, target) : target;
  const rectsOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const squishScale = s => 1 + (s - 1) * 1.2;

  function createEngine(hooks) {
    const engine = {
      GAME_W,
      GAME_H,
      VIOLET_EXPLOSION_TIME,
      currentIndex: 0,
      runTimer: 0,
      deathCount: 0,
      time: 0,
      cloudTime: 0,
      rows: 0,
      cols: 0,
      map: [],
      requiredColors: [],
      unlocked: {},
      violetTimer: 0,
      crystals: [],
      hoofprints: [],
      movingPlatforms: [],
      portals: [],
      indigoTiles: [],
      indigoTileStates: {},
      portalCooldown: 0,
      door: null,
      doorTriggered: false,
      complete: false,
      completeTimer: 0,
      failed: false,
      failureMessage: '',
      restartTimer: 0,
      particles: [],
      particlesWallTimer: 0,
      rainbowIndex: 0,
      wallRideShakeTimer: 0,

      hero: {
        x: 64, y: 64, w: 22, h: 28,
        vx: 0, vy: 0,
        facing: 1,
        onGround: false,
        touchingWallLeft: false,
        touchingWallRight: false,
        airJumpsLeft: MAX_AIR_JUMPS,
        jumpKeyWasDown: false,
        wallCoyoteLeft: 0,
        wallCoyoteRight: 0,
        wallJumpLock: 0,
        groundCoyote: 0,
        jumpSerial: 0,
        moveDirection: 0,
        visualScaleX: 1,
        visualScaleY: 1,
        visualTilt: 0,
        somersaultAngle: 0,
        somersaultTime: 0,
        somersaultDirection: 1,
        wallShape: 0,
        wallShapeSide: 1,
        trail: [],
        trailDistance: 0
      },

      camera: {
        x: 0, y: 0,
        screenWidth: GAME_W, screenHeight: GAME_H,
        zoom: CAMERA_ZOOM_IN, zoomSpeed: 0,
        viewWidth: GAME_W / CAMERA_ZOOM_IN,
        viewHeight: GAME_H / CAMERA_ZOOM_IN,
        followSpeed: 8,
        shakeTime: 0, shakeDuration: 0, shakeStrength: 0,
        shakeX: 0, shakeY: 0
      },

      isColorUnlocked(c) {
        return !!engine.unlocked[c];
      },

      isSolidTileId(id) {
        if (id === 1) return true;
        if (id === 2) return !!engine.unlocked.red;
        if (id === 4) return !!engine.unlocked.orange;
        if (id === 5) return !engine.unlocked.yellow;
        if (id === 6) return !!engine.unlocked.green;
        if (id === 7) return !!engine.unlocked.indigo;
        return false;
      },

      baseTileAt(col, row) {
        if (row < 0 || row >= engine.rows || col < 0 || col >= engine.cols) return 1;
        return engine.map[row][col];
      },

      tileAt(col, row) {
        if (row < 0 || row >= engine.rows || col < 0 || col >= engine.cols) return 1;
        const id = engine.map[row][col];
        if (id === 7) {
          const st = engine.indigoTileStates[row * engine.cols + col];
          if (st && st.phase === 2) return 0;
        }
        return id;
      },

      touchesSolid(x, y, w, h) {
        const c0 = Math.floor(x / TILE_SIZE);
        const c1 = Math.floor((x + w - TILE_EPS) / TILE_SIZE);
        const r0 = Math.floor(y / TILE_SIZE);
        const r1 = Math.floor((y + h - TILE_EPS) / TILE_SIZE);
        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            if (engine.isSolidTileId(engine.tileAt(c, r))) return true;
          }
        }
        return false;
      },

      hasRequiredColors() {
        for (let i = 0; i < engine.requiredColors.length; i++) {
          if (!engine.unlocked[engine.requiredColors[i]]) return false;
        }
        return true;
      },

      addParticle(x, y, vx, vy, life, size, color) {
        engine.particles.push({ x, y, vx, vy, life, maxLife: life, size, color });
      },

      nextRainbowColor() {
        const order = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];
        let count = 0;
        for (let i = order.length - 1; i >= 0; i--) {
          if (engine.unlocked[order[i]]) { count = i + 1; break; }
        }
        if (count === 0) return '#c7c2c8';
        const c = RAINBOW[engine.rainbowIndex % count];
        engine.rainbowIndex = (engine.rainbowIndex + 1) % count;
        return c;
      },

      burstParticles(x, y, count, speed, upward, customColor) {
        for (let i = 0; i < count; i++) {
          const d = Math.random() * 2 - 1;
          engine.addParticle(
            x + d * 24, y,
            d * speed * (0.5 + Math.random() * 0.65),
            -(upward + Math.random() * speed * 0.55),
            0.28 + Math.random() * 0.22,
            2 + Math.random() * 3,
            customColor || engine.nextRainbowColor()
          );
        }
      },

      titleBurst(x, y, scale = 1, color = null) {
        for (let i = 0; i < 42 * scale; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (70 + Math.random() * 190) * scale;
          engine.addParticle(
            x, y,
            Math.cos(ang) * spd, Math.sin(ang) * spd,
            0.65 + Math.random() * 0.55,
            (2 + Math.random() * 4) * scale,
            color || RAINBOW[i % RAINBOW.length]
          );
        }
      },

      shakeCamera(strength, duration) {
        const cam = engine.camera;
        cam.shakeStrength = Math.max(cam.shakeStrength, strength);
        cam.shakeDuration = Math.max(cam.shakeDuration, duration);
        cam.shakeTime = Math.max(cam.shakeTime, duration);
      },

      loadLevel(idx) {
        engine.currentIndex = idx;
        const def = window.PRISM_LEVELS[idx];
        const rows = def.rows;
        engine.rows = rows.length;
        engine.cols = 0;
        for (let i = 0; i < rows.length; i++) engine.cols = Math.max(engine.cols, rows[i].length);

        engine.requiredColors = def.colors.slice();
        engine.unlocked = {};
        engine.violetTimer = 0;
        engine.crystals = [];
        engine.hoofprints = [];
        engine.movingPlatforms = [];
        engine.portals = [];
        engine.indigoTiles = [];
        engine.indigoTileStates = {};
        engine.portalCooldown = 0;
        engine.door = null;
        engine.doorTriggered = false;
        engine.complete = false;
        engine.completeTimer = 0;
        engine.failed = false;
        engine.failureMessage = '';
        engine.restartTimer = 0;
        engine.time = 0;
        engine.particles.length = 0;
        engine.wallRideShakeTimer = 0;

        engine.map = rows.map((rowStr, rIdx) => {
          const cells = rowStr.split('');
          while (cells.length < engine.cols) cells.push(' ');
          return cells.map((c, cIdx) => {
            const cMap = { C: 'red', O: 'orange', Y: 'yellow', G: 'green', B: 'blue', I: 'indigo', V: 'violet' };
            if (cMap[c]) {
              engine.crystals.push({ color: cMap[c], x: cIdx * TILE_SIZE + 7, y: rIdx * TILE_SIZE + 5, w: 18, h: 22 });
            }
            if (c === 'D') {
              engine.door = { x: cIdx * TILE_SIZE + 4, y: rIdx * TILE_SIZE, w: 24, h: TILE_SIZE * 2 };
            }
            if (c === 'M') {
              engine.movingPlatforms.push({
                x: cIdx * TILE_SIZE, y: rIdx * TILE_SIZE,
                startX: cIdx * TILE_SIZE, startY: rIdx * TILE_SIZE,
                w: TILE_SIZE * 2, h: TILE_SIZE / 2,
                axis: def.platformAxis || 'x',
                range: TILE_SIZE * (def.platformRange ?? 4),
                speed: def.platformSpeed ?? 80,
                offset: 0, direction: 1, dx: 0, dy: 0
              });
            }
            const pDirs = { u: { x: 0, y: -1 }, v: { x: 0, y: 1 }, '<': { x: -1, y: 0 }, '>': { x: 1, y: 0 } };
            if (pDirs[c]) {
              engine.portals.push({
                pair: Math.floor(engine.portals.length / 2),
                x: cIdx * TILE_SIZE + 4, y: rIdx * TILE_SIZE + 4,
                w: TILE_SIZE - 8, h: TILE_SIZE - 8,
                nx: pDirs[c].x, ny: pDirs[c].y
              });
            }
            if (c === '1') return 1;
            if (c === 'r') return 2;
            if (c === '^') return 3;
            if (c === 'o') return 4;
            if (c === 'y') return 5;
            if (c === 'g') return 6;
            if (c === 'i') {
              const st = { col: cIdx, row: rIdx, phase: 0, timer: 0 };
              engine.indigoTiles.push(st);
              engine.indigoTileStates[rIdx * engine.cols + cIdx] = st;
              return 7;
            }
            return 0;
          });
        });

        const h = engine.hero;
        Object.assign(h, {
          x: 64, y: 64, vx: 0, vy: 0, facing: 1,
          onGround: false, touchingWallLeft: false, touchingWallRight: false,
          airJumpsLeft: MAX_AIR_JUMPS, jumpKeyWasDown: false,
          wallCoyoteLeft: 0, wallCoyoteRight: 0, wallJumpLock: 0, groundCoyote: 0,
          visualScaleX: 1, visualScaleY: 1, visualTilt: 0,
          somersaultAngle: 0, somersaultTime: 0, wallShape: 0,
          trailDistance: 0
        });
        h.trail.length = 0;

        Object.assign(engine.camera, {
          x: 0, y: 0, zoom: CAMERA_ZOOM_IN, zoomSpeed: 0,
          viewWidth: GAME_W / CAMERA_ZOOM_IN, viewHeight: GAME_H / CAMERA_ZOOM_IN,
          shakeTime: 0, shakeX: 0, shakeY: 0, shakeStrength: 0
        });
      },

      resolveAxis(axis, movement) {
        const h = engine.hero;
        const c0 = Math.floor(h.x / TILE_SIZE);
        const c1 = Math.floor((h.x + h.w - TILE_EPS) / TILE_SIZE);
        const r0 = Math.floor(h.y / TILE_SIZE);
        const r1 = Math.floor((h.y + h.h - TILE_EPS) / TILE_SIZE);
        const dir = movement === undefined ? (axis === 'x' ? h.vx : h.vy) : movement;

        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            if (!engine.isSolidTileId(engine.tileAt(c, r))) continue;
            const tx = c * TILE_SIZE;
            const ty = r * TILE_SIZE;
            if (axis === 'x') {
              if (dir > 0) h.x = tx - h.w;
              else if (dir < 0) h.x = tx + TILE_SIZE;
              h.vx = 0;
            } else {
              if (dir > 0) { h.y = ty - h.h; h.onGround = true; }
              else if (dir < 0) { h.y = ty + TILE_SIZE; }
              h.vy = 0;
            }
            return;
          }
        }
      },

      isTallWall(x, probeY, probeH) {
        const col = Math.floor(x / TILE_SIZE);
        const r0 = Math.floor(probeY / TILE_SIZE) - 1;
        const r1 = Math.floor((probeY + probeH - TILE_EPS) / TILE_SIZE) + 1;
        let solid = 0;
        for (let r = r0; r <= r1; r++) {
          if (engine.isSolidTileId(engine.tileAt(col, r))) solid++;
        }
        return solid >= 2;
      },

      fail(color, msg) {
        if (engine.failed || engine.complete) return;
        const isRainbow = color === 'rainbow';
        engine.deathCount++;
        engine.failed = true;
        engine.failureMessage = msg || (isRainbow ? 'انتهت مهلة الإنشاء — إعادة المحاولة!' : 'وقعت في منطقة الخطر — إعادة سريعة!');
        engine.restartTimer = 0.42;
        engine.hero.vx = 0;
        engine.hero.vy = 0;
        window.PrismAudio?.play('die');
        window.triggerPrismHaptic?.(isRainbow ? 180 : 95, 0.7, 0.9);
        engine.shakeCamera(isRainbow ? 16 : 8, isRainbow ? 0.6 : 0.35);

        if (isRainbow) {
          engine.titleBurst(engine.hero.x + engine.hero.w / 2, engine.hero.y + engine.hero.h / 2, 1.5);
        } else {
          engine.titleBurst(engine.hero.x + engine.hero.w / 2, engine.hero.y + engine.hero.h / 2, 1.3, '#ff304f');
        }
      },

      updateParticles(dt) {
        for (let i = engine.particles.length - 1; i >= 0; i--) {
          const p = engine.particles[i];
          p.life -= dt;
          if (p.life <= 0) { engine.particles.splice(i, 1); continue; }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 320 * dt;
        }
      },

      step(dt, input) {
        engine.cloudTime += dt;
        engine.time += dt;

        engine.updateParticles(dt);

        // Camera shake decay
        const cam = engine.camera;
        if (cam.shakeTime > 0) {
          cam.shakeTime = Math.max(0, cam.shakeTime - dt);
          const fade = cam.shakeDuration ? cam.shakeTime / cam.shakeDuration : 0;
          const str = cam.shakeStrength * fade * fade;
          cam.shakeX = (Math.random() * 2 - 1) * str;
          cam.shakeY = (Math.random() * 2 - 1) * str;
        } else {
          cam.shakeX = 0; cam.shakeY = 0; cam.shakeStrength = 0;
        }

        if (engine.failed) {
          engine.restartTimer -= dt;
          if (engine.restartTimer <= 0) {
            engine.loadLevel(engine.currentIndex);
            hooks?.onLevelReset?.(engine.currentIndex);
          }
          return;
        }

        if (engine.complete) {
          engine.followCamera(dt);
          engine.completeTimer -= dt;
          if (engine.completeTimer <= 0) {
            hooks?.onLevelFinished?.(engine.currentIndex);
          }
          return;
        }

        engine.runTimer += dt;

        // Update moving platforms
        const h = engine.hero;
        for (const p of engine.movingPlatforms) {
          p.dx = 0; p.dy = 0;
          if (!engine.unlocked.orange) continue;
          const standing = h.onGround && Math.abs(h.y + h.h - p.y) <= 2 && h.x + h.w > p.x && h.x < p.x + p.w;
          const ox = p.x, oy = p.y;
          p.offset += p.direction * p.speed * dt;
          if (p.offset >= p.range) { p.offset = p.range; p.direction = -1; }
          else if (p.offset <= 0) { p.offset = 0; p.direction = 1; }
          if (p.axis === 'x') p.x = p.startX + p.offset;
          else p.y = p.startY - p.offset;
          p.dx = p.x - ox; p.dy = p.y - oy;
          if (standing) {
            if (p.dx !== 0) { h.x += p.dx; engine.resolveAxis('x', p.dx); }
            if (p.dy !== 0) { h.y += p.dy; engine.resolveAxis('y', p.dy); }
          }
        }

        // Hero movement
        const trailStartX = h.x + h.w / 2;
        const trailStartY = h.y + h.h / 2;
        const wasGrounded = h.onGround;
        const wasTouchingWall = h.touchingWallLeft || h.touchingWallRight;
        const prevVx = h.vx;
        const prevJumpSerial = h.jumpSerial;

        const jumpDown = !!input.jump;
        const jumpPressed = jumpDown && !h.jumpKeyWasDown;
        const jumpReleased = !jumpDown && h.jumpKeyWasDown;
        h.jumpKeyWasDown = jumpDown;

        let inputVx = input.moveX * MOVE_SPEED;
        let inputFacing = h.facing;
        if (input.moveX < -0.15) { inputVx = -MOVE_SPEED; inputFacing = -1; }
        else if (input.moveX > 0.15) { inputVx = MOVE_SPEED; inputFacing = 1; }
        else inputVx = 0;

        const inputDir = inputVx === 0 ? 0 : (inputVx > 0 ? 1 : -1);
        if (inputDir !== 0 && h.moveDirection !== 0 && inputDir !== h.moveDirection && h.onGround) {
          h.visualScaleX = squishScale(1.18);
          h.visualScaleY = squishScale(0.88);
          h.visualTilt = -inputDir * 0.16;
        }
        if (inputDir !== 0) h.moveDirection = inputDir;

        const probeMargin = Math.max(4, h.vy * dt + 2);
        const groundedNow = h.onGround || (h.vy >= 0 && engine.touchesSolid(h.x, h.y + h.h, h.w, probeMargin));
        h.groundCoyote = groundedNow ? GROUND_COYOTE_TIME : Math.max(0, h.groundCoyote - dt);
        const canGroundJump = h.groundCoyote > 0;

        h.wallCoyoteLeft = h.touchingWallLeft ? WALL_COYOTE_TIME : Math.max(0, h.wallCoyoteLeft - dt);
        h.wallCoyoteRight = h.touchingWallRight ? WALL_COYOTE_TIME : Math.max(0, h.wallCoyoteRight - dt);
        let wallSide = 0;
        if (!canGroundJump) {
          if (h.wallCoyoteLeft > 0) wallSide = -1;
          else if (h.wallCoyoteRight > 0) wallSide = 1;
        }
        const onWall = wallSide !== 0;

        if (canGroundJump) h.airJumpsLeft = MAX_AIR_JUMPS;

        if (jumpPressed) {
          if (canGroundJump) {
            h.vy = -JUMP_SPEED;
            h.jumpSerial++;
            h.visualScaleX = squishScale(0.78);
            h.visualScaleY = squishScale(1.24);
            engine.burstParticles(h.x + h.w / 2, h.y + h.h, 6, 100, 14);
            window.PrismAudio?.play('jump');
            h.groundCoyote = 0;
          } else if (onWall) {
            h.vy = -WALL_JUMP_VY;
            h.vx = wallSide < 0 ? WALL_JUMP_VX : -WALL_JUMP_VX;
            h.facing = wallSide < 0 ? 1 : -1;
            h.airJumpsLeft = MAX_AIR_JUMPS;
            h.wallJumpLock = WALL_JUMP_LOCK_TIME;
            h.wallCoyoteLeft = 0;
            h.wallCoyoteRight = 0;
            h.jumpSerial++;
            h.visualScaleX = squishScale(0.76);
            h.visualScaleY = squishScale(1.26);
            engine.burstParticles(h.x + h.w / 2, h.y + h.h, 6, 100, 14);
            window.PrismAudio?.play('wall');
            window.triggerPrismHaptic?.(35, 0.25, 0.35);
          } else if (h.airJumpsLeft > 0) {
            h.vy = -JUMP_SPEED;
            h.airJumpsLeft--;
            h.jumpSerial++;
            h.visualScaleX = squishScale(0.72);
            h.visualScaleY = squishScale(1.3);
            h.somersaultAngle = 0;
            h.somersaultTime = SOMERSAULT_DURATION;
            h.somersaultDirection = h.facing;
            engine.burstParticles(h.x + h.w / 2, h.y + h.h, 10, 100, 14);
            window.PrismAudio?.play('air');
          }
        }

        if (jumpReleased && h.vy < -120) h.vy *= JUMP_CUT;

        if (h.wallJumpLock > 0) {
          h.wallJumpLock -= dt;
        } else {
          const accel = groundedNow ? (inputVx === 0 ? GROUND_DECEL : GROUND_ACCEL) : AIR_ACCEL;
          h.vx = moveTowards(h.vx, inputVx, accel * dt);
          if (inputDir !== 0) h.facing = inputFacing;
        }

        h.vy += GRAVITY * dt;
        if (onWall && h.vy > WALL_SLIDE_SPEED) h.vy = WALL_SLIDE_SPEED;
        if (onWall && h.vy > 0) {
          engine.particlesWallTimer -= dt;
          if (engine.particlesWallTimer <= 0) {
            engine.particlesWallTimer = 0.055;
            const wx = wallSide < 0 ? h.x : h.x + h.w;
            engine.addParticle(wx, h.y + h.h * 0.6, -wallSide * (18 + Math.random() * 24), -20 - Math.random() * 35, 0.24 + Math.random() * 0.14, 2 + Math.random() * 2, engine.nextRainbowColor());
          }
        }

        const landingSpeed = h.vy;
        const prevBottom = h.y + h.h;
        h.x += h.vx * dt;
        engine.resolveAxis('x');
        h.y += h.vy * dt;
        engine.resolveAxis('y');
        h.onGround = engine.touchesSolid(h.x, h.y + h.h, h.w, 1);

        // Moving platform landing check
        for (const p of engine.movingPlatforms) {
          if (h.vy >= 0 && h.x + h.w > p.x && h.x < p.x + p.w && prevBottom <= p.y + 4 && h.y + h.h >= p.y) {
            h.y = p.y - h.h;
            h.vy = 0;
            h.onGround = true;
            break;
          }
        }

        // Wall touch probes
        const inset = 4;
        const pY = h.y + inset;
        const pH = h.h - inset * 2;
        h.touchingWallLeft = engine.touchesSolid(h.x - 1, pY, 1, pH) && engine.isTallWall(h.x - 1, pY, pH);
        h.touchingWallRight = engine.touchesSolid(h.x + h.w, pY, 1, pH) && engine.isTallWall(h.x + h.w, pY, pH);

        // Portals
        engine.portalCooldown = Math.max(0, engine.portalCooldown - dt);
        let teleported = false;
        if (engine.unlocked.blue && engine.portalCooldown <= 0) {
          for (let i = 0; i < engine.portals.length; i++) {
            const src = engine.portals[i];
            if (!rectsOverlap(h, src)) continue;
            const target = engine.portals.find((p, j) => j !== i && p.pair === src.pair);
            if (!target) break;
            const spd = Math.max(Math.hypot(h.vx, landingSpeed), 360);
            engine.burstParticles(src.x + src.w / 2, src.y + src.h / 2, 12, 110, 20, '#0a84ff');
            h.x = target.x + target.w / 2 - h.w / 2 + target.nx * (target.w / 2 + h.w / 2 + 4);
            h.y = target.y + target.h / 2 - h.h / 2 + target.ny * (target.h / 2 + h.h / 2 + 4);
            h.vx = target.nx * spd;
            h.vy = target.ny * spd;
            h.onGround = false;
            h.touchingWallLeft = false;
            h.touchingWallRight = false;
            h.groundCoyote = 0;
            engine.portalCooldown = 0.3;
            engine.burstParticles(target.x + target.w / 2, target.y + target.h / 2, 12, 110, 20, '#8dc8ff');
            window.PrismAudio?.play('portal');
            window.triggerPrismHaptic?.(55, 0.4, 0.5);
            engine.shakeCamera(4, 0.18);
            teleported = true;
            break;
          }
        }

        // Paint hoofprints & check green launch pads
        if (!teleported && !wasGrounded && h.onGround) {
          let hCol = '#aaa5ad';
          for (const key of ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet']) {
            if (engine.unlocked[key]) hCol = window.PRISM_COLORS[key].color;
          }
          for (let hoof = 0; hoof < 2; hoof++) {
            const px = h.x + 3 + hoof * 12;
            const py = h.y + h.h;
            const mPlat = engine.movingPlatforms.find(p => Math.abs(p.y - py) < 1 && px + 2 >= p.x && px + 2 < p.x + p.w);
            if (mPlat || engine.tileAt(Math.floor((px + 2) / TILE_SIZE), Math.floor((py + 1) / TILE_SIZE))) {
              engine.hoofprints.push([mPlat ? px - mPlat.x : px, mPlat ? 0 : py, hCol, mPlat]);
              if (engine.hoofprints.length > 80) engine.hoofprints.shift();
            }
          }
        }

        if (!teleported && landingSpeed > 0 && h.onGround && engine.unlocked.green) {
          const gr = Math.floor((h.y + h.h + TILE_EPS) / TILE_SIZE);
          const gc0 = Math.floor(h.x / TILE_SIZE);
          const gc1 = Math.floor((h.x + h.w - TILE_EPS) / TILE_SIZE);
          let hitGreen = false;
          for (let c = gc0; c <= gc1; c++) {
            if (engine.tileAt(c, gr) === 6) { hitGreen = true; break; }
          }
          if (hitGreen) {
            h.vy = -BOUNCE_SPEED;
            h.onGround = false;
            h.groundCoyote = 0;
            h.airJumpsLeft = MAX_AIR_JUMPS;
            h.jumpSerial++;
            h.visualScaleX = squishScale(1.5);
            h.visualScaleY = squishScale(0.55);
            engine.burstParticles(h.x + h.w / 2, h.y + h.h, 16, 160, 120, '#34c759');
            window.PrismAudio?.play('bounce');
            window.triggerPrismHaptic?.(75, 0.5, 0.65);
            engine.shakeCamera(7, 0.24);
          }
        }

        // Rainbow trail sampling
        for (let i = h.trail.length - 1; i >= 0; i--) {
          h.trail[i].life -= dt;
          if (h.trail[i].life <= 0) h.trail.splice(i, 1);
        }
        const ex = h.x + h.w / 2, ey = h.y + h.h / 2;
        const dist = Math.hypot(ex - trailStartX, ey - trailStartY);
        if (dist >= 0.01) {
          let ns = TRAIL_SPACING - h.trailDistance;
          while (ns <= dist) {
            const t = ns / dist;
            if (h.trail.length === 0) h.trail.push({ x: trailStartX, y: trailStartY, life: TRAIL_LIFE });
            h.trail.push({ x: trailStartX + (ex - trailStartX) * t, y: trailStartY + (ey - trailStartY) * t, life: TRAIL_LIFE });
            ns += TRAIL_SPACING;
          }
          h.trailDistance = (h.trailDistance + dist) % TRAIL_SPACING;
        }

        // Visual squash, tilt, somersault & wall shape
        const wSide = h.touchingWallLeft ? -1 : h.touchingWallRight ? 1 : 0;
        const wTarget = wSide !== 0 && !h.onGround ? 1 : 0;
        if (wSide !== 0) h.wallShapeSide = wSide;
        h.wallShape += (wTarget - h.wallShape) * (1 - Math.exp(-18 * dt));

        if (!wasGrounded && h.onGround) {
          h.visualScaleX = squishScale(clamp(1 + landingSpeed / 1100, 1.12, 1.42));
          h.visualScaleY = squishScale(clamp(1 - landingSpeed / 1500, 0.62, 0.86));
          engine.burstParticles(h.x + h.w / 2, h.y + h.h, Math.round(clamp(landingSpeed / 55, 6, 14)), 135, 24);
          if (landingSpeed > 220) window.PrismAudio?.play('land', clamp(landingSpeed / 700, 0.25, 0.75));
        }

        const vRet = 1 - Math.exp(-13 * dt);
        h.visualScaleX += (1 - h.visualScaleX) * vRet;
        h.visualScaleY += (1 - h.visualScaleY) * vRet;
        const tTilt = clamp(h.vx / MOVE_SPEED, -1, 1) * 0.07;
        h.visualTilt += (tTilt - h.visualTilt) * (1 - Math.exp(-10 * dt));

        if (h.somersaultTime > 0) {
          h.somersaultTime = Math.max(0, h.somersaultTime - dt);
          const p = 1 - h.somersaultTime / SOMERSAULT_DURATION;
          h.somersaultAngle = h.somersaultDirection * p * Math.PI * 2;
          if (h.somersaultTime === 0) h.somersaultAngle = 0;
        }

        // Camera jump/land/wall shake
        if (h.jumpSerial !== prevJumpSerial) engine.shakeCamera(2.5, 0.1);
        if (!wasGrounded && h.onGround) engine.shakeCamera(clamp(landingSpeed / 80, 3, 8), 0.18);
        const wallRiding = !h.onGround && (h.touchingWallLeft || h.touchingWallRight);
        if (wallRiding && !wasTouchingWall) {
          engine.shakeCamera(clamp(Math.abs(prevVx) / 140, 1.2, 2.2), 0.11);
          engine.wallRideShakeTimer = 0.09;
        } else if (wallRiding && h.vy > 0) {
          engine.wallRideShakeTimer -= dt;
          if (engine.wallRideShakeTimer <= 0) {
            engine.shakeCamera(0.55, 0.045);
            engine.wallRideShakeTimer = 0.1;
          }
        } else {
          engine.wallRideShakeTimer = 0;
        }

        // Fall out of bounds
        if (h.y > engine.rows * TILE_SIZE) {
          engine.fail('#ff304f', 'سقطت خارج المجال — إعادة سريعة!');
          return;
        }

        // Violet countdown
        if (engine.unlocked.violet) {
          engine.violetTimer -= dt;
          if (engine.violetTimer <= 0) {
            engine.violetTimer = 0;
            engine.fail('rainbow', 'انقضت مهلة $(C_f)$ — أعد المحاولة بسرعة!');
            return;
          }
        }

        // Spikes check
        const sc0 = Math.max(0, Math.floor(h.x / TILE_SIZE));
        const sc1 = Math.min(engine.cols - 1, Math.floor((h.x + h.w - TILE_EPS) / TILE_SIZE));
        const sr0 = Math.max(0, Math.floor(h.y / TILE_SIZE));
        const sr1 = Math.min(engine.rows - 1, Math.floor((h.y + h.h - TILE_EPS) / TILE_SIZE));
        for (let r = sr0; r <= sr1; r++) {
          for (let c = sc0; c <= sc1; c++) {
            if (engine.tileAt(c, r) === 3 && rectsOverlap(h, { x: c * TILE_SIZE, y: r * TILE_SIZE + 4, w: TILE_SIZE, h: TILE_SIZE - 4 })) {
              engine.fail('#ff304f');
              return;
            }
          }
        }

        // Crystal pickups
        for (const cr of engine.crystals) {
          if (engine.unlocked[cr.color] || !rectsOverlap(h, cr)) continue;
          engine.unlocked[cr.color] = true;
          if (cr.color === 'violet') engine.violetTimer = VIOLET_EXPLOSION_TIME;
          window.PrismAudio?.play('crystal');
          window.triggerPrismHaptic?.(75, 0.45, 0.7);
          engine.shakeCamera(7, 0.35);
          for (let k = 0; k < 18; k++) {
            const ang = (k / 18) * Math.PI * 2;
            engine.addParticle(
              cr.x + cr.w / 2, cr.y + cr.h / 2,
              Math.cos(ang) * (80 + Math.random() * 90),
              Math.sin(ang) * (80 + Math.random() * 90) - 40,
              0.45 + Math.random() * 0.3, 3 + Math.random() * 3,
              window.PRISM_COLORS[cr.color].color
            );
          }
          if (engine.hasRequiredColors() && engine.door) {
            engine.titleBurst(engine.door.x + engine.door.w / 2, engine.door.y + engine.door.h / 2);
          }
          hooks?.onCrystalCollected?.(cr.color, engine.hasRequiredColors());
        }

        // Indigo crumbling tiles
        if (engine.unlocked.indigo) {
          for (const t of engine.indigoTiles) {
            if (t.phase === 0) continue;
            t.timer -= dt;
            if (t.timer > 0) continue;
            if (t.phase === 1) {
              t.phase = 2;
              t.timer = INDIGO_RESPAWN_DELAY;
            } else {
              const rect = { x: t.col * TILE_SIZE, y: t.row * TILE_SIZE, w: TILE_SIZE, h: TILE_SIZE };
              if (!rectsOverlap(h, rect)) { t.phase = 0; t.timer = 0; }
            }
          }
          if (h.onGround) {
            const ir = Math.floor((h.y + h.h + TILE_EPS) / TILE_SIZE);
            const ic0 = Math.floor(h.x / TILE_SIZE);
            const ic1 = Math.floor((h.x + h.w - TILE_EPS) / TILE_SIZE);
            for (let c = ic0; c <= ic1; c++) {
              if (engine.baseTileAt(c, ir) !== 7) continue;
              const st = engine.indigoTileStates[ir * engine.cols + c];
              if (st && st.phase === 0) { st.phase = 1; st.timer = INDIGO_CRUMBLE_DELAY; }
            }
          }
        }

        // Door goal check
        if (!engine.doorTriggered && engine.hasRequiredColors() && engine.door && rectsOverlap(h, engine.door)) {
          engine.doorTriggered = true;
          h.vx = 0;
          h.vy = 0;
          window.PrismAudio?.play('complete');
          window.triggerPrismHaptic?.(120, 0.6, 0.85);
          engine.titleBurst(engine.door.x + engine.door.w / 2, engine.door.y + engine.door.h / 2, 1.8);
          engine.shakeCamera(5, 0.25);
          hooks?.onDoorReached?.(engine.currentIndex);
        }

        engine.followCamera(dt);
      },

      followCamera(dt) {
        const cam = engine.camera;
        const h = engine.hero;
        const cx = cam.x + cam.viewWidth / 2;
        const cy = cam.y + cam.viewHeight / 2;
        const speed = engine.complete ? 0 : Math.hypot(h.vx, h.vy);
        cam.zoomSpeed += (speed - cam.zoomSpeed) * (1 - Math.exp(-CAMERA_SPEED_EASE * dt));
        let sAmt = clamp(cam.zoomSpeed / CAMERA_ZOOM_MAX_SPEED, 0, 1);
        sAmt = sAmt * sAmt * (3 - 2 * sAmt);
        const tZoom = engine.complete ? 2.1 : CAMERA_ZOOM_IN + (CAMERA_ZOOM_OUT - CAMERA_ZOOM_IN) * sAmt;
        cam.zoom += (tZoom - cam.zoom) * (1 - Math.exp(-CAMERA_ZOOM_EASE * dt));
        cam.viewWidth = cam.screenWidth / cam.zoom;
        cam.viewHeight = cam.screenHeight / cam.zoom;

        let tx = h.x + h.w / 2 - cam.viewWidth / 2;
        let ty = h.y + h.h / 2 - cam.viewHeight / 2;
        const maxX = Math.max(0, engine.cols * TILE_SIZE - cam.viewWidth);
        const maxY = Math.max(0, engine.rows * TILE_SIZE - cam.viewHeight);
        const blend = 1 - Math.exp(-cam.followSpeed * dt);

        if (engine.complete) {
          cam.x = tx + (cx - h.x - h.w / 2) * (1 - blend);
          cam.y = ty + (cy - h.y - h.h / 2) * (1 - blend);
          return;
        }
        tx = clamp(tx, 0, maxX);
        ty = clamp(ty, 0, maxY);
        cam.x = clamp(cam.x + (tx - cam.x) * blend, 0, maxX);
        cam.y = clamp(cam.y + (ty - cam.y) * blend, 0, maxY);
      },

      // ======================= RENDERING =======================
      render(ctx) {
        const cam = engine.camera;
        ctx.fillStyle = '#7ec0ee';
        ctx.fillRect(0, 0, GAME_W, GAME_H);

        // Background rainbow arcs restored one spectrum crystal at a time
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 9;
        let band = 0;
        for (const colorKey of ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet']) {
          if (engine.unlocked[colorKey]) {
            ctx.strokeStyle = window.PRISM_COLORS[colorKey].color;
            ctx.beginPath();
            ctx.arc(GAME_W / 2 - cam.x * 0.02, 350 - cam.y * 0.01, 265 - band * 9, Math.PI, Math.PI * 2);
            ctx.stroke();
          }
          band++;
        }
        ctx.restore();

        // Clouds
        ctx.fillStyle = 'rgba(244, 240, 255, 0.19)';
        for (let cl = 0; cl < 5; cl++) {
          const span = GAME_W + 240;
          const cx = ((cl * 227 + engine.cloudTime * (3 + cl % 3) - cam.x * 0.025) % span + span) % span - 120;
          const cy = 65 + (cl * 53) % 150 - cam.y * 0.015;
          ctx.beginPath();
          for (let puff = 0; puff < 3; puff++) {
            const px = cx + (puff - 1) * 30;
            const py = cy - (puff === 1 ? 9 : 0);
            const r = 34 + (cl % 2) * 8;
            ctx.moveTo(px + r, py);
            ctx.ellipse(px, py, r, puff === 1 ? 20 : 13, 0, 0, Math.PI * 2);
          }
          ctx.fill();
        }

        // Parallax ridgelines
        for (let layer = 0; layer < 2; layer++) {
          ctx.fillStyle = layer ? '#72a8ca' : '#a7cee4';
          ctx.beginPath();
          ctx.moveTo(0, GAME_H);
          for (let x = -200; x < 1100; x += 100) {
            ctx.lineTo(
              x - ((cam.x * (layer + 1)) / 12) % 200,
              320 + layer * 70 - (x % 200 ? 45 : 0) - (cam.y * (layer + 1)) / 24
            );
          }
          ctx.lineTo(GAME_W, GAME_H);
          ctx.fill();
        }

        // World Transform + Camera Zoom/Shake
        ctx.save();
        ctx.translate(Math.round(cam.shakeX), Math.round(cam.shakeY));
        ctx.translate(GAME_W / 2, GAME_H / 2);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-cam.viewWidth / 2, -cam.viewHeight / 2);

        engine.drawWorld(ctx);
        engine.drawHeroShadow(ctx);
        engine.drawParticles(ctx);
        engine.drawHero(ctx);

        ctx.restore();

        // Subtle completion glow wash
        if (engine.complete) {
          ctx.save();
          ctx.globalAlpha = 0.16;
          const lastC = engine.requiredColors[engine.requiredColors.length - 1] || 'violet';
          ctx.fillStyle = window.PRISM_COLORS[lastC].color;
          ctx.fillRect(0, 0, GAME_W, GAME_H);
          ctx.restore();
        }
      },

      drawWorld(ctx) {
        const cam = engine.camera;
        const camX = Math.round(cam.x);
        const camY = Math.round(cam.y);
        const seam = 1 / cam.zoom;
        const c0 = Math.floor(cam.x / TILE_SIZE);
        const c1 = Math.ceil((cam.x + cam.viewWidth) / TILE_SIZE);
        const r0 = Math.floor(cam.y / TILE_SIZE);
        const r1 = Math.ceil((cam.y + cam.viewHeight) / TILE_SIZE);

        // Ground soil
        ctx.beginPath();
        for (let r = r0; r < r1; r++) {
          for (let c = c0; c < c1; c++) {
            if (engine.tileAt(c, r) !== 1) continue;
            ctx.rect(c * TILE_SIZE - camX, r * TILE_SIZE - camY, TILE_SIZE + seam, TILE_SIZE + seam);
          }
        }
        ctx.fillStyle = '#70452d';
        ctx.fill();

        ctx.fillStyle = '#8d5b38';
        for (let r = r0; r < r1; r++) {
          for (let c = c0; c < c1; c++) {
            if (engine.tileAt(c, r) !== 1) continue;
            ctx.fillRect(c * TILE_SIZE - camX + 6 + ((r + c) & 1) * 12, r * TILE_SIZE - camY + 16, 4, 3);
          }
        }

        // Exposed grass & rainbow flowers
        for (let r = r0; r < r1; r++) {
          for (let c = c0; c < c1; c++) {
            if (engine.tileAt(c, r) !== 1 || engine.baseTileAt(c, r - 1) !== 0) continue;
            const x = c * TILE_SIZE - camX;
            const y = r * TILE_SIZE - camY;
            ctx.fillStyle = '#367a35';
            ctx.fillRect(x, y + 5, TILE_SIZE + seam, 3);
            ctx.fillStyle = '#67bd45';
            ctx.fillRect(x, y, TILE_SIZE + seam, 5);
            const seed = Math.abs(Math.sin(c * 127.1 + r * 311.7 + engine.currentIndex * 74.7));
            if (seed < 0.55) {
              const wind = Math.sin(engine.cloudTime * 2 + c * 0.45 + r * 0.2) * 3;
              ctx.beginPath();
              for (let b = 0; b < 3; b++) {
                const root = x + 7 + seed * 12 + b * 5;
                ctx.moveTo(root - 2, y + 2);
                ctx.quadraticCurveTo(root, y - 4, root + wind + b - 1, y - 6 - seed * 8 - (b % 2) * 3);
                ctx.lineTo(root + 2, y + 2);
              }
              ctx.fill();
              if (seed < 0.22 && engine.requiredColors.length > 0) {
                const flCol = engine.requiredColors[(c + r) % engine.requiredColors.length];
                const fx = x + 18 + wind * 0.5;
                ctx.fillStyle = '#367a35';
                ctx.fillRect(fx, y - 9, 1, 11);
                if (engine.unlocked[flCol]) {
                  ctx.fillStyle = window.PRISM_COLORS[flCol].color;
                  ctx.fillRect(fx - 3, y - 11, 7, 3);
                  ctx.fillRect(fx - 1, y - 13, 3, 7);
                  ctx.fillStyle = '#fff3a3';
                  ctx.fillRect(fx, y - 10, 1, 1);
                } else {
                  ctx.fillRect(fx - 1, y - 11, 3, 3);
                }
              }
            }
          }
        }

        // Spikes
        ctx.save();
        for (let r = r0; r < r1; r++) {
          for (let c = c0; c < c1; c++) {
            if (engine.tileAt(c, r) !== 3) continue;
            const x = c * TILE_SIZE - camX;
            const y = r * TILE_SIZE - camY;
            const half = TILE_SIZE / 2;
            ctx.fillStyle = '#393044'; ctx.fillRect(x, y + half, TILE_SIZE, half);
            ctx.fillStyle = '#62536f'; ctx.fillRect(x, y + half + 2, TILE_SIZE, 3);
            ctx.fillStyle = '#241e30'; ctx.fillRect(x, y + TILE_SIZE - 3, TILE_SIZE, 3);
            for (let sp = 0; sp < 2; sp++) {
              const left = x + sp * half;
              const tip = left + half / 2;
              ctx.fillStyle = '#393044';
              ctx.beginPath(); ctx.moveTo(left, y + half); ctx.lineTo(tip, y); ctx.lineTo(left + half, y + half); ctx.fill();
              ctx.fillStyle = '#f4f0ff';
              ctx.beginPath(); ctx.moveTo(left + 2, y + half - 1); ctx.lineTo(tip, y + 3); ctx.lineTo(tip, y + half - 1); ctx.fill();
              ctx.fillStyle = '#b5a3c7';
              ctx.beginPath(); ctx.moveTo(tip, y + 3); ctx.lineTo(left + half - 2, y + half - 1); ctx.lineTo(tip, y + half - 1); ctx.fill();
            }
          }
        }
        ctx.restore();

        // Colour blocks
        for (const colorKey of ['red', 'orange', 'yellow', 'green', 'indigo']) {
          const info = window.PRISM_COLORS[colorKey];
          const unlocked = !!engine.unlocked[colorKey];
          const baseFilled = info.disappears ? !unlocked : unlocked;
          ctx.save();
          for (let r = r0; r < r1; r++) {
            for (let c = c0; c < c1; c++) {
              if (engine.baseTileAt(c, r) !== info.tileId) continue;
              const x = c * TILE_SIZE - camX;
              const y = r * TILE_SIZE - camY;
              let filled = baseFilled;
              let st = null;
              if (info.crumbles) {
                st = engine.indigoTileStates[r * engine.cols + c];
                if (st && st.phase === 2) filled = false;
              }
              ctx.globalAlpha = filled ? 1 : 0.2;
              if (st && st.phase === 1) ctx.globalAlpha = 0.35 + (Math.sin(engine.time * 35) + 1) * 0.25;
              else if (st && st.phase === 2) ctx.globalAlpha = 0.06;

              ctx.fillStyle = info.color;
              ctx.fillRect(x, y, TILE_SIZE + seam, TILE_SIZE + seam);

              if (filled) {
                ctx.globalAlpha = 0.35;
                ctx.fillStyle = info.highlight;
                ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 2);
                ctx.fillRect(x + 2, y + 4, 2, TILE_SIZE - 6);
                ctx.globalAlpha = 0.2;
                ctx.fillStyle = '#17151f';
                ctx.fillRect(x + 2, y + TILE_SIZE - 4, TILE_SIZE - 2, 4);
                ctx.fillRect(x + TILE_SIZE - 4, y + 4, 4, TILE_SIZE - 8);
              }

              ctx.globalAlpha = st && st.phase === 2 ? 0.08 : (filled ? 0.75 : 0.35);
              ctx.strokeStyle = info.highlight;
              ctx.fillStyle = info.highlight;
              ctx.lineWidth = 2;
              if (colorKey === 'red') {
                ctx.beginPath(); ctx.moveTo(x + 5, y + 26); ctx.lineTo(x + 15, y + 7); ctx.moveTo(x + 16, y + 26); ctx.lineTo(x + 26, y + 7); ctx.stroke();
              } else if (colorKey === 'orange') {
                ctx.beginPath(); ctx.moveTo(x + 6, y + 9); ctx.lineTo(x + 13, y + 16); ctx.lineTo(x + 6, y + 23); ctx.moveTo(x + 17, y + 9); ctx.lineTo(x + 24, y + 16); ctx.lineTo(x + 17, y + 23); ctx.stroke();
              } else if (colorKey === 'yellow') {
                ctx.fillRect(x + 7, y + 7, 6, 6); ctx.fillRect(x + 19, y + 7, 6, 6);
                ctx.fillRect(x + 13, y + 13, 6, 6);
                ctx.fillRect(x + 7, y + 19, 6, 6); ctx.fillRect(x + 19, y + 19, 6, 6);
              } else if (info.bounces) {
                ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(x + 8, y + 20); ctx.lineTo(x + 16, y + 11); ctx.lineTo(x + 24, y + 20); ctx.stroke();
              } else if (info.crumbles) {
                if (st && st.phase === 1) ctx.globalAlpha = 1;
                ctx.beginPath();
                ctx.moveTo(x + 8, y + 3); ctx.lineTo(x + 14, y + 12); ctx.lineTo(x + 10, y + 19); ctx.lineTo(x + 18, y + 29);
                ctx.moveTo(x + 14, y + 12); ctx.lineTo(x + 24, y + 8); ctx.lineTo(x + 21, y + 19); ctx.stroke();
              }

              if (!filled) {
                ctx.globalAlpha = st && st.phase === 2 ? 0.08 : 0.55;
                ctx.strokeStyle = info.highlight;
                ctx.lineWidth = 1;
                ctx.setLineDash([5, 5]);
                ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.setLineDash([]);
              }
            }
          }
          ctx.restore();
        }

        // Moving platforms
        for (const p of engine.movingPlatforms) {
          const x = Math.round(p.x) - camX;
          const y = Math.round(p.y) - camY;
          ctx.save();
          ctx.fillStyle = engine.unlocked.orange ? '#93451f' : '#514638';
          ctx.fillRect(x, y, p.w, p.h);
          ctx.fillStyle = engine.unlocked.orange ? '#e66a19' : '#76614d';
          ctx.fillRect(x, y, p.w, 5);
          ctx.fillStyle = engine.unlocked.orange ? '#ffc08a' : '#a68b70';
          ctx.fillRect(x + 2, y, p.w - 4, 2);
          ctx.fillStyle = engine.unlocked.orange ? '#61301f' : '#37302b';
          ctx.fillRect(x, y + p.h - 3, p.w, 3);
          ctx.restore();
        }

        // Hoofprints
        for (const print of engine.hoofprints) {
          const px = print[0] + (print[3] ? print[3].x : 0);
          const py = print[1] + (print[3] ? print[3].y : 0);
          if (!print[3] && !engine.tileAt(Math.floor((px + 2) / TILE_SIZE), Math.floor((py + 1) / TILE_SIZE))) continue;
          ctx.fillStyle = print[2];
          ctx.fillRect(px - camX, py - camY, 5, 3);
        }

        // Portals
        for (let i = 0; i < engine.portals.length; i++) {
          const p = engine.portals[i];
          const px = p.x + p.w / 2 - camX;
          const py = p.y + p.h / 2 - camY;
          const vert = p.nx !== 0;
          const pulse = 1 + Math.sin(engine.time * 7 + i * Math.PI) * 0.12;
          ctx.save();
          ctx.globalAlpha = engine.unlocked.blue ? 1 : 0.25;
          ctx.strokeStyle = '#0a84ff';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(px, py, (vert ? 5 : 13) * pulse, (vert ? 13 : 5) * pulse, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#8dc8ff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(px, py, vert ? 4 : 11, vert ? 11 : 4, 0, 0, Math.PI * 2); ctx.stroke();
          if (engine.unlocked.blue) {
            ctx.fillStyle = '#8dc8ff';
            for (let w = 0; w < 5; w++) {
              const ph = (engine.time * 0.55 + w / 5 + i * 0.17) % 1;
              for (let t = 0; t < 3; t++) {
                const rad = (1 - ph) * 24 + t;
                const ang = ph * Math.PI * 4 + w * 2 - t * 0.15;
                ctx.globalAlpha = Math.sin(ph * Math.PI) * (0.65 - t * 0.2);
                ctx.fillRect(px + Math.cos(ang) * rad * (vert ? 0.6 : 1) - 1, py + Math.sin(ang) * rad * (vert ? 1 : 0.6) - 1, 2, 2);
              }
            }
          }
          ctx.restore();
        }

        // Crystals with floating Math symbol tags
        for (const cr of engine.crystals) {
          if (engine.unlocked[cr.color]) continue;
          const info = window.PRISM_COLORS[cr.color];
          const x = cr.x + cr.w / 2 - camX;
          const y = cr.y + cr.h / 2 - camY + Math.sin(engine.time * 4) * 3;
          const pulse = 8 + Math.sin(engine.time * 5) * 2;
          ctx.save();
          ctx.globalAlpha = 0.24; ctx.fillStyle = info.color;
          ctx.beginPath(); ctx.arc(x, y, pulse + 8, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1; ctx.fillStyle = info.color;
          ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 12); ctx.lineTo(x - 9, y); ctx.closePath(); ctx.fill();
          ctx.fillStyle = info.highlight;
          ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 3, y - 1); ctx.lineTo(x - 2, y + 3); ctx.closePath(); ctx.fill();

          // Mathematical symbol badge above crystal
          ctx.direction = 'ltr';
          ctx.font = 'italic 700 10px KaTeX_Math, Cambria Math, serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#0f172a';
          ctx.fillText(CRYSTAL_TAGS[cr.color] || '', x + 1, y - 17);
          ctx.fillStyle = info.highlight;
          ctx.fillText(CRYSTAL_TAGS[cr.color] || '', x, y - 18);
          ctx.restore();
        }

        // Door
        if (engine.door) {
          const d = engine.door;
          const dx = d.x - camX;
          const dy = d.y - camY;
          const open = engine.hasRequiredColors();
          const lastColor = window.PRISM_COLORS[engine.requiredColors[engine.requiredColors.length - 1] || 'violet'];
          ctx.save();
          if (open) {
            const glow = ctx.createRadialGradient(dx + d.w / 2, dy + d.h / 2, 0, dx + d.w / 2, dy + d.h / 2, d.h);
            glow.addColorStop(0, 'rgba(255,240,210,0.34)');
            glow.addColorStop(1, 'rgba(255,240,210,0)');
            ctx.fillStyle = glow;
            ctx.fillRect(dx - d.h, dy - d.h / 2, d.w + d.h * 2, d.h * 2);
          }
          ctx.fillStyle = open ? lastColor.color : '#615965';
          ctx.fillRect(dx, dy + 8, d.w, d.h - 8);
          ctx.beginPath(); ctx.arc(dx + d.w / 2, dy + 9, d.w / 2, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#17151f';
          ctx.fillRect(dx + 5, dy + 15, d.w - 10, d.h - 15);
          ctx.fillStyle = open ? lastColor.highlight : '#8f8792';
          ctx.fillRect(dx + d.w - 7, dy + 36, 3, 3);
          if (open) {
            for (let sp = 0; sp < 14; sp++) {
              const rise = (engine.time * 0.4 + sp / 14) % 1;
              const sx = dx + d.w / 2 + Math.sin(sp * 2.4 + rise * 3) * (d.w / 2 + 8);
              const sy = dy + d.h - rise * (d.h + 14);
              ctx.globalAlpha = Math.sin(rise * Math.PI);
              ctx.fillStyle = RAINBOW[sp % 7];
              ctx.fillRect(sx - 2, sy - 2, 4, 4);
            }
          }
          ctx.restore();
        }
      },

      drawHeroShadow(ctx) {
        if (engine.failed) return;
        const h = engine.hero;
        const cam = engine.camera;
        const cx = h.x + h.w / 2;
        const fy = h.y + h.h;
        const col = Math.floor(cx / TILE_SIZE);
        const startRow = Math.max(0, Math.floor(fy / TILE_SIZE));
        let floorY = -1;
        for (let r = startRow; r < engine.rows; r++) {
          if (engine.isSolidTileId(engine.tileAt(col, r))) { floorY = r * TILE_SIZE; break; }
        }
        for (const p of engine.movingPlatforms) {
          if (cx >= p.x && cx <= p.x + p.w && p.y >= fy && (floorY === -1 || p.y < floorY)) floorY = p.y;
        }
        if (floorY === -1) return;
        const d = floorY - fy;
        if (d < 0 || d > 240) return;
        const amt = 1 - d / 240;
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,' + (0.28 * amt).toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(cx - Math.round(cam.x), floorY - Math.round(cam.y), (h.w / 2 + 2) * (0.45 + 0.55 * amt), 3.5 * (0.5 + 0.5 * amt), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },

      drawParticles(ctx) {
        const camX = Math.round(engine.camera.x);
        const camY = Math.round(engine.camera.y);
        for (const p of engine.particles) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          const sz = p.size * (0.3 + (0.7 * p.life) / p.maxLife);
          ctx.fillRect(p.x - camX - sz / 2, p.y - camY - sz / 2, sz, sz);
          ctx.restore();
        }
      },

      drawHero(ctx) {
        if (engine.failed) return;
        const h = engine.hero;
        const camX = Math.round(engine.camera.x);
        const camY = Math.round(engine.camera.y);

        // Rainbow trail
        for (let i = 0; i < h.trail.length - 1; i++) {
          const p0 = h.trail[i], p1 = h.trail[i + 1];
          const dx = p1.x - p0.x, dy = p1.y - p0.y;
          const len = Math.hypot(dx, dy);
          if (len < 0.01) continue;
          const nx = -dy / len, ny = dx / len;
          const alpha = clamp(p1.life / TRAIL_LIFE, 0, 1) * 0.42;
          for (let b = 0; b < 7; b++) {
            const colKey = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'][b];
            const off = (b - 3) * TRAIL_BAND_WIDTH;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = engine.unlocked[colKey] ? RAINBOW[b] : '#aba4ae';
            ctx.lineWidth = TRAIL_BAND_WIDTH + 0.6;
            ctx.beginPath();
            ctx.moveTo(p0.x - camX + nx * off, p0.y - camY + ny * off);
            ctx.lineTo(p1.x - camX + nx * off, p1.y - camY + ny * off);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Prism Unicorn character
        const x = h.x - camX;
        const y = h.y - camY;
        const cx = x + h.w / 2;
        const cy = y + h.h / 2;
        const bx = -h.w / 2, by = -h.h / 2;
        const sX = h.visualScaleX, sY = h.visualScaleY;
        const wallAngle = h.wallShapeSide * -0.18 * h.wallShape;
        const rot = h.visualTilt + wallAngle + h.somersaultAngle;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.scale(sX, sY);
        ctx.translate(-cx, -cy);

        let bodyColor = '#d2ced4';
        for (const k of ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet']) {
          if (engine.unlocked[k]) bodyColor = window.PRISM_COLORS[k].color;
        }
        const maneX = h.facing > 0 ? x - 5 : x + h.w - 3;

        ctx.save();
        ctx.translate(cx, cy);
        // Body
        ctx.fillStyle = bodyColor;
        ctx.fillRect(bx, by, h.w, h.h);
        // White belly spikes
        ctx.fillStyle = '#fff';
        for (let t = 0; t < 3; t++) {
          const sx = bx + 2 + t * 6;
          ctx.beginPath(); ctx.moveTo(sx, by + h.h); ctx.lineTo(sx + 3, by + h.h + 6); ctx.lineTo(sx + 6, by + h.h); ctx.fill();
        }
        // Outline + glint
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx + 0.5, by + 0.5, h.w - 1, h.h - 1);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(bx + 4, by + 3, 7, 2);
        // Ears
        for (let ear = 0; ear < 2; ear++) {
          const ex = bx + (h.facing > 0 ? 7 : 3) + ear * 6;
          ctx.fillStyle = bodyColor;
          ctx.beginPath(); ctx.moveTo(ex, by + 1); ctx.lineTo(ex + 3, by - 7); ctx.lineTo(ex + 6, by + 1); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
        }
        // Eye
        const eyeX = h.facing > 0 ? bx + h.w - 6 : bx + 6;
        const eyeY = by + 9;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(eyeX, eyeY, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#17151f'; ctx.beginPath(); ctx.arc(eyeX + h.facing * 1.4, eyeY, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(eyeX + h.facing - 0.5, eyeY - 2, 1.4, 1.4);
        // Horn
        const hx = h.facing > 0 ? bx + h.w : bx;
        ctx.fillStyle = '#17151f';
        ctx.beginPath(); ctx.moveTo(hx, by + 4); ctx.lineTo(hx + h.facing * 16, by + 1); ctx.lineTo(hx, by + 10); ctx.fill();
        ctx.fillStyle = engine.unlocked.blue ? '#0a84ff' : '#fff';
        ctx.beginPath(); ctx.moveTo(hx, by + 5); ctx.lineTo(hx + h.facing * 13, by + 2); ctx.lineTo(hx, by + 9); ctx.fill();
        ctx.restore();

        // Rainbow Mane stripes
        for (let m = 0; m < 7; m++) {
          const colKey = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'][m];
          ctx.fillStyle = engine.unlocked[colKey] ? RAINBOW[m] : '#aca5af';
          ctx.fillRect(maneX, y + 3 + m * 3, 8, 3);
        }

        ctx.restore();
      }
    };

    return engine;
  }

  window.createPrismEngine = createEngine;
})();
