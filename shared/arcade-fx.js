/**
 * Math Arcade — Shared js13k-Inspired Juice, Audio & Mastery Kit
 * Zero external assets, zero-GC pooled particles, screen shake, hitstop,
 * combo-scaled Web Audio SFX, and unified localStorage mastery tracking.
 */

const MASTERY_STORAGE_KEY = 'math_arcade_mastery_v1';

export function loadAllMastery() {
  try {
    const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getGameMastery(gameId) {
  const all = loadAllMastery();
  return all[gameId] || { bestScore: 0, bestCombo: 0, masteryPct: 0, plays: 0, cleared: 0, updatedAt: 0 };
}

export function saveGameMastery(gameId, patch = {}) {
  try {
    const all = loadAllMastery();
    const prev = all[gameId] || { bestScore: 0, bestCombo: 0, masteryPct: 0, plays: 0, cleared: 0, updatedAt: 0 };
    const next = {
      bestScore: Math.max(prev.bestScore || 0, Number(patch.score || 0)),
      bestCombo: Math.max(prev.bestCombo || 0, Number(patch.combo || 0)),
      masteryPct: Math.min(100, Math.max(prev.masteryPct || 0, Math.round(Number(patch.masteryPct || 0)))),
      plays: (prev.plays || 0) + (patch.incrementPlay ? 1 : 0),
      cleared: Math.max(prev.cleared || 0, Number(patch.cleared || 0)),
      updatedAt: Date.now()
    };
    all[gameId] = next;
    localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(all));
    return next;
  } catch {
    return null;
  }
}

/**
 * Shared procedural Web Audio SFX engine (js13k style)
 */
export class ArcadeSFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try { this.ctx = new AC(); } catch { return; }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(type, f0, f1, dur, vol = 0.09, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, f0), t0);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  tick() { this._tone('sine', 960, 680, 0.032, 0.045); }
  laser() { this._tone('triangle', 840, 260, 0.09, 0.075); }
  slice() { this._tone('sawtooth', 1200, 320, 0.075, 0.055); }
  peg(idx = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const f = scale[Math.abs(idx) % scale.length];
    this._tone('sine', f, f * 1.02, 0.06, 0.04);
  }
  hit(combo = 0) {
    const pitch = Math.min(2.2, 1 + combo * 0.07);
    this._tone('triangle', 420 * pitch, 660 * pitch, 0.11, 0.09);
    this._tone('sine', 660 * pitch, 990 * pitch, 0.14, 0.06, 0.035);
  }
  error() {
    this._tone('sawtooth', 190, 95, 0.22, 0.095);
    this._tone('square', 140, 82, 0.22, 0.04, 0.02);
  }
  burst() {
    this._tone('sawtooth', 260, 48, 0.28, 0.12);
    this._tone('triangle', 520, 90, 0.22, 0.08, 0.02);
  }
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._tone('triangle', f, f * 1.01, 0.24, 0.085, i * 0.065);
    });
  }
  warp() { this._tone('sine', 220, 880, 0.2, 0.07); }
}

/**
 * Zero-GC fixed-capacity particle + floating text pool
 */
export class FXPool {
  constructor(maxParticles = 320, maxTexts = 36) {
    this.particles = Array.from({ length: maxParticles }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1,
      size: 2, color: '#fff', ring: false, drag: 0.96, grav: 0
    }));
    this.texts = Array.from({ length: maxTexts }, () => ({
      active: false, x: 0, y: 0, vy: -42, life: 0, maxLife: 1,
      text: '', color: '#fff', size: 16
    }));
    this.pCursor = 0;
    this.tCursor = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.hitstop = 0;
    this.flashAlpha = 0;
    this.flashColor = '#fff';
  }

  shake(mag = 6, dur = 0.16) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, dur);
  }

  freeze(dur = 0.045) {
    this.hitstop = Math.max(this.hitstop, dur);
  }

  flash(color = '#ffffff', alpha = 0.22) {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  spawnBurst(x, y, color = '#22d3ee', count = 18, speed = 210, size = 3, grav = 160) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.pCursor];
      this.pCursor = (this.pCursor + 1) % this.particles.length;
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.35 + Math.random() * 0.85);
      p.active = true;
      p.x = x; p.y = y;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd;
      p.life = 0.35 + Math.random() * 0.4;
      p.maxLife = p.life;
      p.size = size * (0.7 + Math.random() * 0.85);
      p.color = color;
      p.ring = false;
      p.drag = 0.94;
      p.grav = grav;
    }
  }

  spawnRing(x, y, color = '#22d3ee', radius = 48, life = 0.38) {
    const p = this.particles[this.pCursor];
    this.pCursor = (this.pCursor + 1) % this.particles.length;
    p.active = true;
    p.x = x; p.y = y; p.vx = 0; p.vy = 0;
    p.life = life; p.maxLife = life;
    p.size = radius; p.color = color; p.ring = true; p.drag = 1; p.grav = 0;
  }

  spawnText(x, y, text, color = '#fde047', size = 18, life = 0.85) {
    const t = this.texts[this.tCursor];
    this.tCursor = (this.tCursor + 1) % this.texts.length;
    t.active = true; t.x = x; t.y = y; t.vy = -52;
    t.life = life; t.maxLife = life; t.text = text; t.color = color; t.size = size;
  }

  update(dt) {
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    else this.shakeMag = 0;
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.4);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      if (!p.ring) {
        p.vy += p.grav * dt;
        const d = Math.pow(p.drag, dt * 60);
        p.vx *= d; p.vy *= d;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
    }

    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) { t.active = false; continue; }
      t.y += t.vy * dt;
      t.vy *= 0.96;
    }
  }

  applyShake(ctx) {
    if (this.shakeTime <= 0 || this.shakeMag <= 0) return;
    const dx = (Math.random() - 0.5) * 2 * this.shakeMag;
    const dy = (Math.random() - 0.5) * 2 * this.shakeMag;
    ctx.translate(dx, dy);
  }

  draw(ctx, width, height) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      if (p.ring) {
        const prog = 1 - a;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, 3.5 * a);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6 + p.size * prog, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.8, p.size * a), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i];
      if (!t.active) continue;
      const a = Math.max(0, Math.min(1, (t.life / t.maxLife) * 1.4));
      ctx.globalAlpha = a;
      ctx.font = `900 ${t.size}px "JetBrains Mono", "Inter", sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(2,6,23,0.85)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;

    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
  }
}

/**
 * Helper to bind HiDPI responsive canvas resizing cleanly
 */
export function fitCanvasHiDPI(canvas, container = canvas.parentElement) {
  const rect = container.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(300, Math.floor(rect.width));
  const h = Math.max(240, Math.floor(rect.height));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: w, height: h, dpr };
}
