/**
 * Web Audio SFX Synthesizer (BGM delegated to global MathArcadeMusic)
 * Supports independent Mute (M) and Music (B) toggles + automatic modal ducking.
 */

(function() {
  let ctx = null;
  let muted = false;
  let sfxGain = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          ctx = new AC();
          sfxGain = ctx.createGain();
          sfxGain.gain.value = muted ? 0.0001 : 0.85;
          sfxGain.connect(ctx.destination);
        } catch (e) {}
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function syncGains() {
    if (ctx && sfxGain) {
      const t = ctx.currentTime;
      sfxGain.gain.setTargetAtTime(muted ? 0.0001 : 0.85, t, 0.02);
    }
  }

  function ok() {
    return !muted && ctx && ctx.state === 'running' && sfxGain;
  }

  function tone(f1, f2, dur, type = 'sine', vol = 0.1, delay = 0) {
    if (!ok()) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, f1), t);
    if (f2 && f2 !== f1) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noiseBurst(dur, vol = 0.06, delay = 0) {
    if (!ok()) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    const g = ctx.createGain();
    const t = ctx.currentTime + delay;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    src.start(t);
  }

  window.QuestAudio = {
    init() {
      ensureCtx();
      syncGains();
      window.MathArcadeMusic?.unlock?.();
    },

    setDucked(val) {
      window.MathArcadeMusic?.setDucked?.(val);
    },

    toggleMute() {
      muted = !muted;
      if (!muted) ensureCtx();
      syncGains();
      window.MathArcadeMusic?.setMuted?.(muted);
      return muted;
    },

    toggleMusic() {
      window.MathArcadeMusic?.togglePlay?.();
      return window.MathArcadeMusic ? window.MathArcadeMusic.isMusicEnabled() : !muted;
    },

    isMuted() { return muted; },
    isMusicEnabled() { return window.MathArcadeMusic ? window.MathArcadeMusic.isMusicEnabled() : !muted; },

    playJump() {
      this.init();
      tone(240, 580, 0.13, 'square', 0.065);
      tone(320, 680, 0.11, 'triangle', 0.05, 0.02);
    },

    playDash() {
      this.init();
      tone(520, 210, 0.13, 'sawtooth', 0.065);
      noiseBurst(0.11, 0.09);
    },

    playWingFlap() {
      this.init();
      tone(380, 610, 0.09, 'sine', 0.075);
      tone(570, 760, 0.07, 'triangle', 0.04, 0.02);
    },

    playLand() {
      this.init();
      tone(120, 60, 0.06, 'triangle', 0.055);
    },

    playCoin(combo = 1) {
      this.init();
      const shift = Math.pow(1.059463, Math.min(10, Math.max(0, combo - 1)));
      tone(987.77 * shift, 987.77 * shift, 0.065, 'square', 0.055, 0);
      tone(1318.51 * shift, 1318.51 * shift, 0.18, 'square', 0.055, 0.06);
    },

    playRing(combo = 1) {
      this.init();
      const shift = Math.pow(1.059463, Math.min(8, Math.max(0, combo - 1)));
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f * shift, f * shift * 1.02, 0.14, 'triangle', 0.08, i * 0.045);
      });
    },

    playHeart() {
      this.init();
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        tone(f, f, 0.13, 'sine', 0.085, i * 0.055);
      });
    },

    playBlockBump() {
      this.init();
      tone(420, 860, 0.1, 'triangle', 0.11, 0);
      tone(860, 1140, 0.14, 'sine', 0.085, 0.055);
    },

    playSpring() {
      this.init();
      tone(200, 940, 0.24, 'triangle', 0.12);
      tone(300, 1100, 0.18, 'sine', 0.06, 0.04);
    },

    playStomp(combo = 1) {
      this.init();
      const boost = Math.pow(1.08, Math.min(6, Math.max(0, combo - 1)));
      tone(320 * boost, 110, 0.1, 'triangle', 0.11, 0);
      tone(440 * boost, 680 * boost, 0.11, 'sine', 0.085, 0.045);
    },

    playCheckpoint() {
      this.init();
      [587.33, 739.99, 880].forEach((f, i) => {
        tone(f, f, 0.14, 'triangle', 0.085, i * 0.06);
      });
    },

    playPuzzleSolved() {
      this.init();
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        tone(n, n, 0.16, 'triangle', 0.105, i * 0.065);
      });
    },

    playGateUnlock() {
      this.init();
      [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((n, i) => {
        tone(n, n, 0.18, 'triangle', 0.1, i * 0.06);
      });
    },

    playWrong() {
      this.init();
      tone(220, 160, 0.16, 'triangle', 0.085, 0);
      tone(175, 140, 0.18, 'triangle', 0.075, 0.1);
    },

    playHurt() {
      this.init();
      tone(260, 75, 0.24, 'sawtooth', 0.095);
      noiseBurst(0.12, 0.07);
    },

    playVictory() {
      this.init();
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
      const delays = [0, 0.085, 0.17, 0.255, 0.4, 0.51, 0.63];
      notes.forEach((n, i) => {
        tone(n, n, i === notes.length - 1 ? 0.42 : 0.14, 'triangle', 0.115, delays[i]);
      });
    },

    playUiTick() {
      this.init();
      tone(640, 840, 0.045, 'sine', 0.055);
    }
  };
})();
