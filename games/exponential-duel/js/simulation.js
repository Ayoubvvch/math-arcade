/**
 * Exponential Duel (Math vs Math) — Upgraded Physics & High-FPS Renderer
 * Features:
 *  - Ball Count Growth AND Single-Ball Power Scaling (Titan balls grow in radius, trail & punch!)
 *  - 2D Elastic Ball-to-Ball Collisions when ball count <= 120
 *  - Impact Shockwaves, Floating Damage Numbers (-64, -256), & Micro Screen-Shake
 *  - Pre-rendered Offscreen Glow Sprites + Zero-GC Particle/Wave/Popup Pools
 */

import { LANE_COLORS, computeNextValue } from './presets.js';

export const LOGICAL_W = 640;
export const LOGICAL_H = 880;
const MAX_VISUAL_BALLS_PER_LANE = 2400;
const COLLISION_BALL_THRESHOLD = 120;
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
  constructor(capacity = 1200) {
    this.capacity = capacity;
    this.items = new Array(capacity);
    for (let i = 0; i < capacity; i++) {
      this.items[i] = {
        active: false, x: 0, y: 0, vx: 0, vy: 0,
        life: 0, maxLife: 1, size: 2, color: '#ffffff',
      };
    }
    this.cursor = 0;
  }

  clear() {
    for (let i = 0; i < this.capacity; i++) this.items[i].active = false;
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

  emitWallBurst(x1, x2, y, color, count = 30) {
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      const px = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 12;
      const vx = (Math.random() - 0.5) * 280;
      const vy = (Math.random() - 0.72) * 240;
      this.emit(px, y, vx, vy, color, 2.2 + Math.random() * 2.6, 0.4 + Math.random() * 0.25);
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
      if (p.life <= 0) p.active = false;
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

class ShockwavePool {
  constructor(capacity = 48) {
    this.capacity = capacity;
    this.items = new Array(capacity);
    for (let i = 0; i < capacity; i++) {
      this.items[i] = { active: false, x: 0, y: 0, r: 4, maxR: 40, life: 0, maxLife: 0.35, color: '#fff' };
    }
    this.cursor = 0;
  }

  clear() {
    for (let i = 0; i < this.capacity; i++) this.items[i].active = false;
  }

  spawn(x, y, maxR, color, maxLife = 0.34) {
    const s = this.items[this.cursor];
    this.cursor = (this.cursor + 1) % this.capacity;
    s.active = true;
    s.x = x;
    s.y = y;
    s.r = 4;
    s.maxR = maxR;
    s.color = color;
    s.life = maxLife;
    s.maxLife = maxLife;
  }

  update(dt) {
    for (let i = 0; i < this.capacity; i++) {
      const s = this.items[i];
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        continue;
      }
      const prog = 1 - s.life / s.maxLife;
      s.r = 4 + (s.maxR - 4) * (1 - (1 - prog) * (1 - prog));
    }
  }

  render(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.capacity; i++) {
      const s = this.items[i];
      if (!s.active) continue;
      const alpha = Math.max(0, s.life / s.maxLife) * 0.72;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

class DamagePopupPool {
  constructor(capacity = 48) {
    this.capacity = capacity;
    this.items = new Array(capacity);
    for (let i = 0; i < capacity; i++) {
      this.items[i] = { active: false, x: 0, y: 0, vy: -48, text: '', color: '#fff', life: 0, maxLife: 0.65 };
    }
    this.cursor = 0;
  }

  clear() {
    for (let i = 0; i < this.capacity; i++) this.items[i].active = false;
  }

  spawn(x, y, text, color) {
    const p = this.items[this.cursor];
    this.cursor = (this.cursor + 1) % this.capacity;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vy = -52;
    p.text = text;
    p.color = color;
    p.life = 0.65;
    p.maxLife = 0.65;
  }

  update(dt) {
    for (let i = 0; i < this.capacity; i++) {
      const p = this.items[i];
      if (!p.active) continue;
      p.y += p.vy * dt;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) p.active = false;
    }
  }

  render(ctx) {
    ctx.save();
    ctx.font = '800 13px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.capacity; i++) {
      const p = this.items[i];
      if (!p.active) continue;
      const alpha = Math.min(1, (p.life / p.maxLife) * 1.4);
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(5, 7, 13, 0.9)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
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
    this.onResize = callbacks.onResize || null;

    this.dpr = 1;
    this.cssWidth = LOGICAL_W;
    this.cssHeight = LOGICAL_H;
    this.sparks = new SparkPool(1200);
    this.shockwaves = new ShockwavePool(48);
    this.popups = new DamagePopupPool(48);
    this.spriteCache = new Map();

    this.enableCollisions = true;
    this.state = 'idle'; // 'idle' | 'running' | 'paused' | 'finished'
    this.speedMultiplier = 1;
    this.elapsed = 0;
    this.winnerSide = null;
    this.winnerTime = 0;
    this.shakeAmp = 0;
    this.config = null;
    this.lanes = [];

    this.resize();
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

    this.cssWidth = Math.floor(cssW);
    this.cssHeight = Math.floor(cssH);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${this.cssWidth}px`;
    this.canvas.style.height = `${this.cssHeight}px`;
    this.canvas.width = Math.round(LOGICAL_W * this.dpr);
    this.canvas.height = Math.round(LOGICAL_H * this.dpr);

    if (this.onResize) {
      this.onResize(this.cssWidth, this.cssHeight);
    }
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
      subtitleMixed: cfg.subtitleMixed || '',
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
    this.shakeAmp = 0;
    this.sparks.clear();
    this.shockwaves.clear();
    this.popups.clear();

    const playTop = 128;
    const playBottom = 850;
    const wallCount = this.config.walls.length;
    const firstWallY = playTop + Math.min(110, (playBottom - playTop) * 0.155);
    const lastWallY = playBottom - 26;
    const spacing = wallCount > 1 ? (lastWallY - firstWallY) / (wallCount - 1) : 100;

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

    const isPowerMode = laneCfg.target === 'power';
    const initialBalls = isPowerMode ? (laneCfg.ballCount || 1) : laneCfg.startValue;
    const initialPower = isPowerMode ? laneCfg.startValue : 1;

    const lane = {
      side,
      x,
      y: 48,
      w,
      h: 816,
      cfg: laneCfg,
      color,
      walls,
      activeWallIndex: 0,
      logicalBalls: initialBalls,
      prevLogicalBalls: initialBalls,
      ballPower: initialPower,
      prevBallPower: initialPower,
      peakBalls: initialBalls,
      peakPower: initialPower,
      balls: [],
      finished: false,
      finishTime: 0,
      winnerBannerScale: 0,
    };

    const startCount = Math.min(initialBalls, MAX_VISUAL_BALLS_PER_LANE);
    const ballRadius = this._ballRadius(startCount, initialPower);
    const spawnY = walls[0].y - ballRadius - 48;

    for (let i = 0; i < startCount; i++) {
      const frac = startCount === 1 ? 0.5 : (i + 0.5) / startCount;
      const bx = x + 28 + frac * (w - 56) + (Math.random() - 0.5) * 14;
      const by = spawnY + (Math.random() - 0.5) * 26;
      const vx = (Math.random() - 0.5) * 195 + (startCount === 1 ? (side === 'left' ? 75 : -75) : 0);
      const vy = (Math.random() - 0.5) * 120;
      lane.balls.push({
        x: bx,
        y: by,
        vx,
        vy,
        r: ballRadius,
        trail: [],
      });
    }

    return lane;
  }

  _ballRadius(count, power) {
    let base = 6.2;
    if (count > 300) base = 3.7;
    else if (count > 90) base = 4.3;
    else if (count > 16) base = 4.9;
    else if (count > 1) base = 5.6;

    if (power > 1) {
      const boost = Math.min(18, Math.log2(power) * 2.65);
      return base + boost;
    }
    return base;
  }

  start() {
    if (this.state === 'finished') {
      this.reset();
    }
    this.state = 'running';
    if (this.onStateChange) this.onStateChange(this.state);
  }

  pause() {
    if (this.state === 'running') {
      this.state = 'paused';
      if (this.onStateChange) this.onStateChange(this.state);
    }
  }

  resume() {
    if (this.state === 'paused' || this.state === 'idle') {
      this.state = 'running';
      if (this.onStateChange) this.onStateChange(this.state);
    }
  }

  togglePause() {
    if (this.state === 'running') this.pause();
    else if (this.state === 'paused' || this.state === 'idle') this.resume();
    else if (this.state === 'finished') {
      this.reset();
      this.start();
    }
  }

  update(rawDt) {
    if (this.state !== 'running') return;

    const dt = Math.min(rawDt, 0.033) * this.speedMultiplier;
    const substeps = this.speedMultiplier > 1.25 ? 3 : 2;
    const subDt = dt / substeps;

    this.elapsed += dt;
    this.shakeAmp = Math.max(0, this.shakeAmp - dt * 18);
    this.sparks.update(dt);
    this.shockwaves.update(dt);
    this.popups.update(dt);

    for (let s = 0; s < substeps; s++) {
      for (let i = 0; i < this.lanes.length; i++) {
        this._stepLane(this.lanes[i], subDt, s === substeps - 1);
      }
    }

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

  _stepLane(lane, dt, recordTrail) {
    const leftBound = lane.x + 10;
    const rightBound = lane.x + lane.w - 10;
    const topBound = this.playTop;
    const activeWall =
      lane.activeWallIndex < lane.walls.length ? lane.walls[lane.activeWallIndex] : null;
    const floorY = activeWall ? activeWall.y : this.playBottom;

    const balls = lane.balls;
    const countMult =
      lane.logicalBalls > balls.length ? lane.logicalBalls / Math.max(1, balls.length) : 1;
    const hitDamage = lane.ballPower * countMult;
    const keepTrail = balls.length <= 24;

    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (recordTrail && keepTrail) {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 7) b.trail.shift();
      } else if (!keepTrail && b.trail.length > 0) {
        b.trail.length = 0;
      }

      b.vy += this.gravity * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Side walls
      if (b.x - b.r < leftBound) {
        b.x = leftBound + b.r;
        b.vx = Math.abs(b.vx) * 0.98 + 14;
      } else if (b.x + b.r > rightBound) {
        b.x = rightBound - b.r;
        b.vx = -Math.abs(b.vx) * 0.98 - 14;
      }

      // Ceiling
      if (b.y - b.r < topBound) {
        b.y = topBound + b.r;
        b.vy = Math.abs(b.vy) * 0.78;
      }

      // Floor / Active wall
      if (b.y + b.r >= floorY && b.vy > 0) {
        b.y = floorY - b.r;

        if (activeWall && !activeWall.broken) {
          const jitter = 0.94 + Math.random() * 0.12;
          b.vy = -this.bounceSpeed * jitter;
          // Ensure lively horizontal sweep so lone balls bounce across the whole wall
          if (Math.abs(b.vx) < 42) {
            b.vx += (b.vx >= 0 ? 1 : -1) * (45 + Math.random() * 45);
          } else {
            b.vx += (Math.random() - 0.5) * 44;
          }
          b.vx = Math.max(-220, Math.min(220, b.vx));

          activeWall.hp -= hitDamage;
          activeWall.flash = 1;
          this.audio.playBounce(lane.side, lane.activeWallIndex, lane.logicalBalls, lane.ballPower);

          if (lane.ballPower >= 4) {
            const waveR = Math.min(58, 16 + Math.log2(lane.ballPower) * 5.2);
            this.shockwaves.spawn(b.x, floorY, waveR, lane.color.bright, 0.28);
            this.shakeAmp = Math.min(3.8, Math.max(this.shakeAmp, Math.log2(lane.ballPower) * 0.35));
          }

          if (balls.length <= 16 && lane.ballPower >= 2) {
            this.popups.spawn(b.x, floorY - 12, `-${Math.round(hitDamage)}`, lane.color.bright);
          }

          if (lane.logicalBalls <= 80 || Math.random() < 0.25) {
            const sparkCount = lane.ballPower >= 16 ? 4 : 1;
            for (let k = 0; k < sparkCount; k++) {
              this.sparks.emit(
                b.x,
                floorY,
                (Math.random() - 0.5) * (95 + sparkCount * 22),
                -45 - Math.random() * 95,
                lane.color.bright,
                lane.ballPower >= 16 ? 2.8 : 2.0,
                0.26
              );
            }
          }

          if (activeWall.hp <= 0) {
            this._breakWall(lane, activeWall);
            break;
          }
        } else {
          b.vy = -Math.abs(b.vy) * 0.76;
          if (Math.abs(b.vy) < 40) b.vy = 0;
          b.vx *= 0.985;
        }
      }
    }

    // 2D Elastic Ball-to-Ball Collisions when ball count is manageable (<= 120)
    if (this.enableCollisions && balls.length > 1 && balls.length <= COLLISION_BALL_THRESHOLD) {
      const n = balls.length;
      for (let i = 0; i < n; i++) {
        const a = balls[i];
        for (let j = i + 1; j < n; j++) {
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.r + b.r;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.0001 && distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = 0.5 * (minDist - dist);
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const vn = dvx * nx + dvy * ny;
            if (vn > 0) {
              const imp = vn * 0.94;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
          }
        }
      }
    }
  }

  _breakWall(lane, wall) {
    wall.hp = 0;
    wall.broken = true;
    this.sparks.emitWallBurst(lane.x + 14, lane.x + lane.w - 14, wall.y, lane.color.bright, 32);
    this.shockwaves.spawn(lane.x + lane.w / 2, wall.y, 74, lane.color.primary, 0.38);
    this.shakeAmp = Math.max(this.shakeAmp, 2.2);
    this.audio.playWallBreak(lane.side, wall.index);

    if (this.onWallBreak) {
      this.onWallBreak(lane.side, wall.index);
    }

    lane.activeWallIndex++;

    if (lane.activeWallIndex >= lane.walls.length) {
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

    const stepIdx = lane.activeWallIndex;

    if (lane.cfg.target === 'power') {
      // Single/fixed balls grow in hit power!
      const oldPower = lane.ballPower;
      const nextPower = computeNextValue(oldPower, lane.prevBallPower, stepIdx, lane.cfg);
      lane.prevBallPower = oldPower;
      lane.ballPower = nextPower;
      lane.peakPower = Math.max(lane.peakPower, nextPower);

      const newRadius = this._ballRadius(lane.balls.length, nextPower);
      for (let i = 0; i < lane.balls.length; i++) {
        lane.balls[i].r = newRadius;
      }
      this.popups.spawn(
        lane.x + lane.w / 2,
        wall.y - 18,
        `PWR ${nextPower}!`,
        '#ffffff'
      );
      return;
    }

    // Otherwise: grow ball count!
    const oldLogical = lane.logicalBalls;
    const nextLogical = computeNextValue(oldLogical, lane.prevLogicalBalls, stepIdx, lane.cfg);
    lane.prevLogicalBalls = oldLogical;
    lane.logicalBalls = nextLogical;
    lane.peakBalls = Math.max(lane.peakBalls, nextLogical);

    const targetVisual = Math.min(nextLogical, MAX_VISUAL_BALLS_PER_LANE);
    const newRadius = this._ballRadius(targetVisual, lane.ballPower);

    for (let i = 0; i < lane.balls.length; i++) {
      lane.balls[i].r = newRadius;
      lane.balls[i].vy = Math.min(lane.balls[i].vy, 40) + (Math.random() - 0.3) * 80;
    }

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
        trail: [],
      });
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (this.shakeAmp > 0.08 && this.state === 'running') {
      const sx = (Math.random() - 0.5) * this.shakeAmp * 2;
      const sy = (Math.random() - 0.5) * this.shakeAmp * 2;
      ctx.translate(sx, sy);
    }

    ctx.fillStyle = '#07090f';
    ctx.fillRect(-6, -6, LOGICAL_W + 12, LOGICAL_H + 12);

    for (let i = 0; i < this.lanes.length; i++) {
      this._renderLane(ctx, this.lanes[i]);
    }

    this.shockwaves.render(ctx);
    this.sparks.render(ctx);
    this.popups.render(ctx);
    ctx.restore();
  }

  _renderLane(ctx, lane) {
    const { x, y, w, h, color } = lane;

    ctx.save();
    ctx.fillStyle = '#090c14';
    ctx.strokeStyle =
      lane.side === this.winnerSide ? color.primary : 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = lane.side === this.winnerSide ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    const topGlow = ctx.createRadialGradient(x + w / 2, y + 36, 10, x + w / 2, y + 36, w * 0.75);
    topGlow.addColorStop(0, `${color.glow}18`);
    topGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topGlow;
    ctx.fill();

    // Subtle lane progress bar at bottom border
    const progress = lane.activeWallIndex / Math.max(1, lane.walls.length);
    if (progress > 0) {
      ctx.fillStyle = `${color.primary}44`;
      ctx.fillRect(x + 12, y + h - 5, (w - 24) * progress, 2.5);
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 72, w - 4, h - 74, 12);
    ctx.clip();

    const barLeft = x + 16;
    const barRight = x + w - 16;
    const barW = barRight - barLeft;

    for (let i = lane.activeWallIndex; i < lane.walls.length; i++) {
      const wall = lane.walls[i];
      const isActive = i === lane.activeWallIndex;
      const ratio = Math.max(0, Math.min(1, wall.hp / wall.maxHp));

      ctx.fillStyle = isActive ? color.track : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(barLeft, wall.y - 1.5, barW, isActive ? 4 : 2);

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

      const hpStr = String(Math.max(1, Math.ceil(wall.hp)));
      ctx.font = isActive ? '800 17px Inter, sans-serif' : '700 15px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';

      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(7, 9, 15, 0.9)';
      ctx.strokeText(hpStr, x + w / 2, wall.y - 6);

      ctx.fillStyle = isActive ? '#ffffff' : 'rgba(248, 250, 252, 0.85)';
      ctx.fillText(hpStr, x + w / 2, wall.y - 6);
    }

    const balls = lane.balls;

    // Motion ribbons for low-count / powerhouse balls
    if (balls.length <= 24) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (b.trail.length < 2) continue;
        for (let t = 1; t < b.trail.length; t++) {
          const frac = t / b.trail.length;
          ctx.strokeStyle = color.primary;
          ctx.globalAlpha = frac * 0.35;
          ctx.lineWidth = Math.max(1.5, b.r * 1.15 * frac);
          ctx.beginPath();
          ctx.moveTo(b.trail[t - 1].x, b.trail[t - 1].y);
          ctx.lineTo(b.trail[t].x, b.trail[t].y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Additive glow sprites
    const sprite = this._getSprite(lane.cfg.colorKey);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      const drawR = b.r * 2.8;
      ctx.drawImage(sprite, b.x - drawR, b.y - drawR, drawR * 2, drawR * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    // Crisp power number printed inside Titan / powerhouse balls
    if (lane.ballPower > 1 && balls.length <= 12) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        const label = String(lane.ballPower);
        const fontSize = Math.max(9, Math.min(15, Math.round(b.r * 0.92)));
        ctx.font = `900 ${fontSize}px JetBrains Mono, monospace`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(5, 7, 13, 0.85)';
        ctx.strokeText(label, b.x, b.y + 0.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, b.x, b.y + 0.5);
      }
    }

    if (lane.side === this.winnerSide) {
      const scale = Math.max(0.6, lane.winnerBannerScale);
      const boxW = 172 * scale;
      const boxH = 56 * scale;
      const cx = x + w / 2;
      const cy = y + h * 0.56;

      ctx.save();
      ctx.fillStyle = 'rgba(9, 14, 24, 0.93)';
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
      ctx.fillText('WINNER', cx, cy - 4 * scale);

      ctx.fillStyle = color.bright;
      ctx.font = `700 ${Math.round(11 * scale)}px JetBrains Mono, monospace`;
      ctx.fillText(`${lane.finishTime.toFixed(2)}s`, cx, cy + 16 * scale);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }
}
