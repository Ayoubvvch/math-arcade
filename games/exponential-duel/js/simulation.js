/**
 * Exponential Duel — Deterministic-Cadence Physics & High-FPS Canvas Renderer
 * Uses pre-rendered offscreen glow sprites + zero-GC particle pool so even
 * 2,500+ glowing balls run smoothly at 60-120 FPS on desktop and mobile.
 */

import {
  LANE_COLORS,
  computeNextBallCount,
  formatRuleTitle,
  formatStartSubtitle,
} from './presets.js';

const LOGICAL_W = 640;
const LOGICAL_H = 880;
const MAX_VISUAL_BALLS_PER_LANE = 2400;
const BOUNCE_PERIOD_SEC = 0.52;

function createGlowSprite(colorDef) {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const half = size / 2;

  const grad = g.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.22, colorDef.bright);
  grad.addColorStop(0.45, colorDef.primary);
  grad.addColorStop(0.75, `${colorDef.glow}44`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');

  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

class SparkPool {
  constructor(capacity = 1000) {
    this.capacity = capacity;
    this.items = new Array(capacity);
    for (let i = 0; i < capacity; i++) {
      this.items[i] = {
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 2,
        color: '#ffffff',
      };
    }
    this.cursor = 0;
  }

  clear() {
    for (let i = 0; i < this.capacity; i++) {
      this.items[i].active = false;
    }
  }

  emit(x, y, vx, vy, color, size = 2.6, maxLife = 0.45) {
    const p = this.items[this.cursor];
    this.cursor = (this.cursor + 1) % this.capacity;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.color = color;
    p.size = size;
    p.life = maxLife;
    p.maxLife = maxLife;
  }

  emitWallBurst(x1, x2, y, color, count = 28) {
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      const px = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 12;
      const vx = (Math.random() - 0.5) * 260;
      const vy = (Math.random() - 0.7) * 220;
      this.emit(px, y, vx, vy, color, 2.2 + Math.random() * 2.4, 0.38 + Math.random() * 0.25);
    }
  }

  update(dt) {
    for (let i = 0; i < this.capacity; i++) {
      const p = this.items[i];
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.capacity; i++) {
      const p = this.items[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export class DuelSimulation {
  constructor(canvas, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.audio = audio;
    this.onWallBreak = callbacks.onWallBreak || null;
    this.onWinner = callbacks.onWinner || null;
    this.onStateChange = callbacks.onStateChange || null;

    this.dpr = 1;
    this.sparks = new SparkPool(1200);
    this.spriteCache = new Map();

    this.state = 'idle'; // 'idle' | 'running' | 'paused' | 'finished'
    this.speedMultiplier = 1;
    this.elapsed = 0;
    this.winnerSide = null;
    this.winnerTime = 0;
    this.config = null;
    this.lanes = [];

    this.resize();
  }

  getLogicalSize() {
    return { width: LOGICAL_W, height: LOGICAL_H };
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const availW = Math.max(240, parent.clientWidth);
    const availH = Math.max(320, parent.clientHeight);

    const targetAspect = LOGICAL_W / LOGICAL_H;
    let cssW = availW;
    let cssH = cssW / targetAspect;
    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * targetAspect;
    }

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(cssW)}px`;
    this.canvas.style.height = `${Math.floor(cssH)}px`;
    this.canvas.width = Math.round(LOGICAL_W * this.dpr);
    this.canvas.height = Math.round(LOGICAL_H * this.dpr);
  }

  _getSprite(colorKey) {
    if (!this.spriteCache.has(colorKey)) {
      const colorDef = LANE_COLORS[colorKey] || LANE_COLORS.purple;
      this.spriteCache.set(colorKey, createGlowSprite(colorDef));
    }
    return this.spriteCache.get(colorKey);
  }

  loadConfig(cfg) {
    this.config = {
      badge: cfg.badge || 'DUEL',
      subtitle: cfg.subtitle || 'exponential vs linear',
      walls: [...cfg.walls],
      left: { ...cfg.left },
      right: { ...cfg.right },
      note: cfg.note || '',
    };
    this.reset();
  }

  reset() {
    if (!this.config) return;
    this.state = 'idle';
    this.elapsed = 0;
    this.winnerSide = null;
    this.winnerTime = 0;
    this.sparks.clear();

    const playTop = 128;
    const playBottom = 850;
    const wallCount = this.config.walls.length;
    const firstWallY = playTop + Math.min(110, (playBottom - playTop) * 0.155);
    const lastWallY = playBottom - 26;
    const spacing = wallCount > 1 ? (lastWallY - firstWallY) / (wallCount - 1) : 100;

    // Derive gravity & bounce velocity so apex fits chamber and bounce period is ~0.52s
    const apexHeight = Math.min(78, Math.max(44, spacing * 0.92));
    this.gravity = (8 * apexHeight) / (BOUNCE_PERIOD_SEC * BOUNCE_PERIOD_SEC);
    this.bounceSpeed = (this.gravity * BOUNCE_PERIOD_SEC) / 2;
    this.playTop = playTop;
    this.playBottom = playBottom;

    this.lanes = [
      this._createLane('left', 18, 294, this.config.left, firstWallY, spacing),
      this._createLane('right', 328, 294, this.config.right, firstWallY, spacing),
    ];

    if (this.onStateChange) this.onStateChange(this.state);
  }

  _createLane(side, x, w, laneCfg, firstWallY, spacing) {
    const color = LANE_COLORS[laneCfg.colorKey] || LANE_COLORS.purple;
    const walls = this.config.walls.map((hp, idx) => ({
      index: idx,
      y: firstWallY + idx * spacing,
      hp,
      maxHp: hp,
      broken: false,
      flash: 0,
    }));

    const lane = {
      side,
      x,
      y: 48,
      w,
      h: 816,
      cfg: laneCfg,
      color,
      title: formatRuleTitle(laneCfg),
      subtitle: formatStartSubtitle(laneCfg.startBalls),
      walls,
      activeWallIndex: 0,
      logicalBalls: laneCfg.startBalls,
      prevLogicalBalls: laneCfg.startBalls,
      peakBalls: laneCfg.startBalls,
      balls: [],
      finished: false,
      finishTime: 0,
      winnerBannerScale: 0,
    };

    const startCount = Math.min(laneCfg.startBalls, MAX_VISUAL_BALLS_PER_LANE);
    const ballRadius = this._ballRadiusForCount(startCount);
    const spawnY = walls[0].y - ballRadius - 48;

    for (let i = 0; i < startCount; i++) {
      const frac = startCount === 1 ? 0.5 : (i + 0.5) / startCount;
      const bx = x + 26 + frac * (w - 52) + (Math.random() - 0.5) * 14;
      const by = spawnY + (Math.random() - 0.5) * 30;
      const vx = (Math.random() - 0.5) * 190;
      const vy = (Math.random() - 0.5) * 140;
      lane.balls.push({
        x: bx,
        y: by,
        vx,
        vy,
        r: ballRadius,
      });
    }

    return lane;
  }

  _ballRadiusForCount(count) {
    if (count <= 1) return 6.2;
    if (count <= 16) return 5.6;
    if (count <= 90) return 4.9;
    if (count <= 300) return 4.3;
    return 3.7;
  }

  start() {
    if (this.state === 'finished') {
      this.reset();
    }
    this.state = 'running';
    if (this.onStateChange) this.onStateChange(this.state);
  }

  togglePause() {
    if (this.state === 'running') {
      this.state = 'paused';
    } else if (this.state === 'paused' || this.state === 'idle') {
      this.state = 'running';
    } else if (this.state === 'finished') {
      this.reset();
      this.state = 'running';
    }
    if (this.onStateChange) this.onStateChange(this.state);
  }

  update(rawDt) {
    if (this.state !== 'running') return;

    const dt = Math.min(rawDt, 0.033) * this.speedMultiplier;
    // Substep when sped up or high gravity to prevent tunneling
    const substeps = this.speedMultiplier > 1.25 ? 3 : 2;
    const subDt = dt / substeps;

    this.elapsed += dt;
    this.sparks.update(dt);

    for (let s = 0; s < substeps; s++) {
      for (let i = 0; i < this.lanes.length; i++) {
        this._stepLane(this.lanes[i], subDt);
      }
    }

    // Decay wall hit flashes & animate winner banner
    for (let i = 0; i < this.lanes.length; i++) {
      const lane = this.lanes[i];
      for (let w = 0; w < lane.walls.length; w++) {
        if (lane.walls[w].flash > 0) {
          lane.walls[w].flash = Math.max(0, lane.walls[w].flash - dt * 5.5);
        }
      }
      if (lane.finished && lane.side === this.winnerSide && lane.winnerBannerScale < 1) {
        lane.winnerBannerScale = Math.min(1, lane.winnerBannerScale + dt * 5.2);
      }
    }
  }

  _stepLane(lane, dt) {
    const leftBound = lane.x + 10;
    const rightBound = lane.x + lane.w - 10;
    const topBound = this.playTop;
    const activeWall =
      lane.activeWallIndex < lane.walls.length ? lane.walls[lane.activeWallIndex] : null;
    const floorY = activeWall ? activeWall.y : this.playBottom;

    const balls = lane.balls;
    const damagePerVisualHit =
      lane.logicalBalls > balls.length ? lane.logicalBalls / Math.max(1, balls.length) : 1;

    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      b.vy += this.gravity * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Side walls
      if (b.x - b.r < leftBound) {
        b.x = leftBound + b.r;
        b.vx = Math.abs(b.vx) * 0.98 + 12;
      } else if (b.x + b.r > rightBound) {
        b.x = rightBound - b.r;
        b.vx = -Math.abs(b.vx) * 0.98 - 12;
      }

      // Top ceiling
      if (b.y - b.r < topBound) {
        b.y = topBound + b.r;
        b.vy = Math.abs(b.vy) * 0.75;
      }

      // Active wall or arena bottom
      if (b.y + b.r >= floorY && b.vy > 0) {
        b.y = floorY - b.r;

        if (activeWall && !activeWall.broken) {
          const jitter = 0.93 + Math.random() * 0.14;
          b.vy = -this.bounceSpeed * jitter;
          b.vx += (Math.random() - 0.5) * 44;
          b.vx = Math.max(-210, Math.min(210, b.vx));

          activeWall.hp -= damagePerVisualHit;
          activeWall.flash = 1;
          this.audio.playBounce(lane.side, lane.activeWallIndex, lane.logicalBalls);

          if (lane.logicalBalls <= 80 || Math.random() < 0.25) {
            this.sparks.emit(
              b.x,
              floorY,
              (Math.random() - 0.5) * 95,
              -40 - Math.random() * 90,
              lane.color.bright,
              2.0,
              0.24
            );
          }

          if (activeWall.hp <= 0) {
            this._breakWall(lane, activeWall);
            break; // Re-evaluate next frame with new active wall & balls
          }
        } else {
          // Already finished all walls: soft floor bounce
          b.vy = -Math.abs(b.vy) * 0.76;
          if (Math.abs(b.vy) < 40) b.vy = 0;
          b.vx *= 0.985;
        }
      }
    }
  }

  _breakWall(lane, wall) {
    wall.hp = 0;
    wall.broken = true;
    this.sparks.emitWallBurst(lane.x + 14, lane.x + lane.w - 14, wall.y, lane.color.bright, 30);
    this.audio.playWallBreak(lane.side, wall.index);

    if (this.onWallBreak) {
      this.onWallBreak(lane.side, wall.index);
    }

    lane.activeWallIndex++;

    if (lane.activeWallIndex >= lane.walls.length) {
      // Lane cleared all walls!
      lane.finished = true;
      lane.finishTime = this.elapsed;

      if (!this.winnerSide) {
        this.winnerSide = lane.side;
        this.winnerTime = this.elapsed;
        this.audio.playVictory();
        if (this.onWinner) {
          this.onWinner(lane);
        }
      }

      if (this.lanes.every((l) => l.finished)) {
        this.state = 'finished';
        if (this.onStateChange) this.onStateChange(this.state);
      }
      return;
    }

    // Apply growth rule to ball count
    const oldLogical = lane.logicalBalls;
    const nextLogical = computeNextBallCount(oldLogical, lane.prevLogicalBalls, lane.cfg);
    lane.prevLogicalBalls = oldLogical;
    lane.logicalBalls = nextLogical;
    lane.peakBalls = Math.max(lane.peakBalls, nextLogical);

    const targetVisual = Math.min(nextLogical, MAX_VISUAL_BALLS_PER_LANE);
    const newRadius = this._ballRadiusForCount(targetVisual);

    // Update existing ball radii
    for (let i = 0; i < lane.balls.length; i++) {
      lane.balls[i].r = newRadius;
      // Gentle drop impulse so balls spill into next chamber naturally
      lane.balls[i].vy = Math.min(lane.balls[i].vy, 40) + (Math.random() - 0.3) * 80;
    }

    // Spawn newly generated balls at the broken wall line
    const toSpawn = Math.max(0, targetVisual - lane.balls.length);
    for (let i = 0; i < toSpawn; i++) {
      const bx = lane.x + 20 + Math.random() * (lane.w - 40);
      const by = wall.y - newRadius - Math.random() * 14;
      const vx = (Math.random() - 0.5) * 230;
      const vy = -220 + Math.random() * 290;
      lane.balls.push({
        x: bx,
        y: by,
        vx,
        vy,
        r: newRadius,
      });
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Deep OLED background
    ctx.fillStyle = '#07090f';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Top badge pill ("UNDERDOG • one lane starts with almost nothing")
    this._renderTopBanner(ctx);

    // Render both lanes
    for (let i = 0; i < this.lanes.length; i++) {
      this._renderLane(ctx, this.lanes[i]);
    }

    // Sparks above lanes
    this.sparks.render(ctx);

    ctx.restore();
  }

  _renderTopBanner(ctx) {
    if (!this.config) return;
    const badge = this.config.badge || 'DUEL';
    const sub = this.config.subtitle || '';
    const fullText = sub ? `${badge}  •  ${sub}` : badge;

    ctx.save();
    ctx.font = '700 13px Inter, sans-serif';
    const textW = ctx.measureText(fullText).width;
    const pillW = Math.min(LOGICAL_W - 40, textW + 28);
    const pillX = (LOGICAL_W - pillW) / 2;
    const pillY = 12;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, 26, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fullText, LOGICAL_W / 2, pillY + 13.5);
    ctx.restore();
  }

  _renderLane(ctx, lane) {
    const { x, y, w, h, color } = lane;

    // Lane outer rounded container
    ctx.save();
    ctx.fillStyle = '#090c14';
    ctx.strokeStyle =
      lane.side === this.winnerSide ? color.primary : 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = lane.side === this.winnerSide ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    // Subtle top glow inside lane
    const topGlow = ctx.createRadialGradient(x + w / 2, y + 36, 10, x + w / 2, y + 36, w * 0.75);
    topGlow.addColorStop(0, `${color.glow}18`);
    topGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topGlow;
    ctx.fill();

    // Lane header text (×3 BALLS / starts with 1 ball)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color.primary;
    ctx.font = '900 30px Inter, sans-serif';
    ctx.fillText(lane.title, x + w / 2, y + 40);

    ctx.fillStyle = color.bright;
    ctx.globalAlpha = 0.85;
    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillText(lane.subtitle, x + w / 2, y + 61);
    ctx.globalAlpha = 1;

    // Clip balls inside lane interior
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 72, w - 4, h - 74, 12);
    ctx.clip();

    // Draw remaining walls
    const barLeft = x + 16;
    const barRight = x + w - 16;
    const barW = barRight - barLeft;

    for (let i = lane.activeWallIndex; i < lane.walls.length; i++) {
      const wall = lane.walls[i];
      const isActive = i === lane.activeWallIndex;
      const ratio = Math.max(0, Math.min(1, wall.hp / wall.maxHp));

      // Wall base track
      ctx.fillStyle = isActive ? color.track : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(barLeft, wall.y - 1.5, barW, isActive ? 4 : 2);

      // Active wall progress glow bar
      if (isActive) {
        const fillW = barW * ratio;
        if (wall.flash > 0.05) {
          ctx.fillStyle = `${color.glow}${Math.floor(wall.flash * 95)
            .toString(16)
            .padStart(2, '0')}`;
          ctx.fillRect(barLeft, wall.y - 6, fillW, 13);
        }
        ctx.fillStyle = wall.flash > 0.4 ? '#ffffff' : color.primary;
        ctx.beginPath();
        ctx.roundRect(barLeft, wall.y - 2.5, Math.max(3, fillW), 5, 2.5);
        ctx.fill();
      } else {
        ctx.fillStyle = color.dim;
        ctx.fillRect(barLeft, wall.y - 1, barW, 2);
      }

      // Wall HP label centered above the line
      const hpStr = String(Math.max(1, Math.ceil(wall.hp)));
      ctx.font = isActive ? '800 17px Inter, sans-serif' : '700 15px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';

      // Crisp dark halo behind text so dense balls never wash out numbers
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(7, 9, 15, 0.9)';
      ctx.strokeText(hpStr, x + w / 2, wall.y - 6);

      ctx.fillStyle = isActive ? '#ffffff' : 'rgba(248, 250, 252, 0.85)';
      ctx.fillText(hpStr, x + w / 2, wall.y - 6);
    }

    // Draw balls using pre-rendered glow sprite + additive blending
    const sprite = this._getSprite(lane.cfg.colorKey);
    ctx.globalCompositeOperation = 'lighter';
    const balls = lane.balls;
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const drawR = b.r * 2.9;
      ctx.drawImage(sprite, b.x - drawR, b.y - drawR, drawR * 2, drawR * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    // Render WINNER badge inside winning lane
    if (lane.side === this.winnerSide) {
      const scale = Math.max(0.6, lane.winnerBannerScale);
      const boxW = 166 * scale;
      const boxH = 54 * scale;
      const cx = x + w / 2;
      const cy = y + h * 0.56;

      ctx.save();
      ctx.fillStyle = 'rgba(9, 14, 24, 0.92)';
      ctx.strokeStyle = color.primary;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(22 * scale)}px Inter, sans-serif`;
      ctx.fillText('WINNER', cx, cy - 3 * scale);

      ctx.fillStyle = color.bright;
      ctx.font = `700 ${Math.round(11 * scale)}px JetBrains Mono, monospace`;
      ctx.fillText(`${lane.finishTime.toFixed(2)}s`, cx, cy + 16 * scale);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }
}
