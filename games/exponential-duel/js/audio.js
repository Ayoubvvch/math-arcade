/**
 * Exponential Duel (Math vs Math) — Zero-Asset Web Audio ASMR Synthesizer
 * Pentatonic marimba/kalimba plucks with stereo panning, polyphony throttling,
 * and weight-aware sub-bass impact for high-power Titan balls.
 */

const PENTATONIC_HZ = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.00, // G4
  440.00, // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.00, // A5
  1046.50, // C6
  1174.66, // D6
];

export class DuelAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.muted = false;
    this.activeVoices = 0;
    this.maxVoices = 16;
    this.lastLaneTrigger = { left: 0, right: 0 };
    this.noteCursor = { left: 0, right: 0 };
  }

  init() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.12, this.ctx.currentTime);

        this.master = this.ctx.createGain();
        this.master.gain.setValueAtTime(this.muted ? 0 : 0.65, this.ctx.currentTime);

        this.compressor.connect(this.master);
        this.master.connect(this.ctx.destination);
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.65, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  /**
   * ASMR marimba-like pluck on wall bounce, with deeper bass punch for high-power balls
   */
  playBounce(side = 'left', wallIndex = 0, ballCount = 1, power = 1) {
    if (this.muted) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (this.activeVoices >= this.maxVoices) return;

    const nowMs = performance.now();
    const minInterval = ballCount > 40 ? 22 : 16;
    if (nowMs - this.lastLaneTrigger[side] < minInterval) return;
    this.lastLaneTrigger[side] = nowMs;

    const now = this.ctx.currentTime;
    const cursor = this.noteCursor[side];
    this.noteCursor[side] = (cursor + 1) % 5;

    const baseIdx = Math.min(PENTATONIC_HZ.length - 5, wallIndex);
    const scaleOffset = side === 'left' ? 0 : 2;
    const freq = PENTATONIC_HZ[(baseIdx + cursor + scaleOffset) % PENTATONIC_HZ.length];

    const osc = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    const vol = ballCount > 80 ? 0.055 : ballCount > 15 ? 0.08 : 0.11;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);

    overGain.gain.setValueAtTime(vol * 0.35, now);
    overGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);

    osc.connect(gain);
    oscOver.connect(overGain);
    overGain.connect(gain);

    const targetNode =
      typeof this.ctx.createStereoPanner === 'function'
        ? (() => {
            const p = this.ctx.createStereoPanner();
            p.pan.setValueAtTime(side === 'left' ? -0.35 : 0.35, now);
            p.connect(this.compressor);
            return p;
          })()
        : this.compressor;

    gain.connect(targetNode);

    // Titan ball heavy bass thump when power >= 4
    if (power >= 4 && this.activeVoices < this.maxVoices - 1) {
      const weight = Math.min(1, Math.log2(power) / 9);
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(125 - weight * 45, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      subG.gain.setValueAtTime(0.08 + weight * 0.1, now);
      subG.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      sub.connect(subG);
      subG.connect(targetNode);
      sub.start(now);
      sub.stop(now + 0.13);
    }

    this.activeVoices++;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };

    osc.start(now);
    oscOver.start(now);
    osc.stop(now + 0.1);
    oscOver.stop(now + 0.04);
  }

  playWallBreak(side = 'left', wallIndex = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const pan = side === 'left' ? -0.3 : 0.3;

    const bass = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(160, now);
    bass.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    bassGain.gain.setValueAtTime(0.22, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    bass.connect(bassGain);

    const rootIdx = Math.min(PENTATONIC_HZ.length - 4, wallIndex + 2);
    const notes = [PENTATONIC_HZ[rootIdx], PENTATONIC_HZ[rootIdx + 2], PENTATONIC_HZ[rootIdx + 3]];

    const target =
      typeof this.ctx.createStereoPanner === 'function'
        ? (() => {
            const p = this.ctx.createStereoPanner();
            p.pan.setValueAtTime(pan, now);
            p.connect(this.compressor);
            return p;
          })()
        : this.compressor;

    bassGain.connect(target);
    bass.start(now);
    bass.stop(now + 0.17);

    notes.forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + i * 0.025;
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g);
      g.connect(target);
      o.start(t);
      o.stop(t + 0.22);
    });
  }

  playVictory() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    chord.forEach((freq, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + i * 0.045;
      o.type = i % 2 === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      o.connect(g);
      g.connect(this.compressor);
      o.start(t);
      o.stop(t + 0.68);
    });
  }

  playClick() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(760, now);
    o.frequency.exponentialRampToValueAtTime(420, now + 0.035);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    o.connect(g);
    g.connect(this.compressor);
    o.start(now);
    o.stop(now + 0.045);
  }
}
