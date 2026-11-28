/**
 * Zero-Asset Mario-Inspired Web Audio Synthesizer & Procedural Chiptune BGM
 * Supports independent Mute (M) and Music (B) toggles + automatic modal ducking.
 */

(function() {
  let ctx = null;
  let muted = false;
  let musicEnabled = true;
  let ducked = false;
  let bgmTimer = null;
  let bgmStep = 0;
  let musicGain = null;
  let sfxGain = null;

  // Cheerful Mario-inspired C-major / Mixolydian 32-step loop (MIDI note numbers)
  const MELODY = [
    76, 76, 0, 76, 0, 72, 76, 0,
    79, 0, 0, 0, 67, 0, 0, 0,
    72, 0, 0, 67, 0, 0, 64, 0,
    69, 0, 71, 0, 70, 69, 0, 0,
    67, 76, 79, 81, 0, 77, 79, 0,
    76, 0, 72, 74, 71, 0, 0, 0,
    72, 0, 0, 67, 0, 0, 64, 0,
    69, 0, 71, 0, 74, 72, 0, 0
  ];

  const BASS = [
    48, 0, 55, 0, 52, 0, 55, 0,
    43, 0, 55, 0, 43, 0, 47, 0,
    48, 0, 52, 0, 55, 0, 52, 0,
    45, 0, 47, 0, 48, 50, 52, 0,
    48, 0, 55, 0, 53, 0, 57, 0,
    52, 0, 55, 0, 43, 47, 50, 55,
    48, 0, 52, 0, 55, 0, 52, 0,
    45, 0, 43, 0, 48, 0, 48, 0
  ];

  const ARP = [
    60, 64, 67, 64, 60, 64, 67, 64,
    59, 62, 67, 62, 59, 62, 67, 62,
    60, 64, 67, 64, 60, 64, 67, 64,
    57, 60, 64, 60, 59, 62, 67, 62,
    60, 64, 67, 64, 60, 65, 69, 65,
    60, 64, 67, 64, 59, 62, 67, 62,
    60, 64, 67, 64, 60, 64, 67, 64,
    57, 60, 64, 62, 60, 64, 67, 72
  ];

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          ctx = new AC();
          musicGain = ctx.createGain();
          sfxGain = ctx.createGain();
          musicGain.gain.value = (muted || !musicEnabled) ? 0.0001 : (ducked ? 0.06 : 0.16);
          sfxGain.gain.value = muted ? 0.0001 : 0.85;
          musicGain.connect(ctx.destination);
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
    if (!ctx) return;
    const t = ctx.currentTime;
    if (musicGain) {
      const target = (muted || !musicEnabled) ? 0.0001 : (ducked ? 0.055 : 0.16);
      musicGain.gain.setTargetAtTime(target, t, 0.04);
    }
    if (sfxGain) {
      sfxGain.gain.setTargetAtTime(muted ? 0.0001 : 0.85, t, 0.02);
    }
  }

  function bgmNote(freq, dur, type, vol) {
    if (!ctx || ctx.state !== 'running' || muted || !musicEnabled || !musicGain) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function startBgmLoop() {
    if (bgmTimer) return;
    const stepMs = 135; // ~111 BPM 16th-ish playful pace
    bgmTimer = setInterval(() => {
      if (!ctx || ctx.state !== 'running' || muted || !musicEnabled) return;
      const idx = bgmStep % MELODY.length;
      const m = MELODY[idx];
      const b = BASS[idx];
      const a = ARP[idx];
      if (m > 0) bgmNote(midiToFreq(m), 0.12, 'triangle', 0.22);
      if (b > 0) bgmNote(midiToFreq(b), 0.16, 'sine', 0.25);
      if (a > 0 && idx % 2 === 0) bgmNote(midiToFreq(a), 0.09, 'square', 0.045);
      bgmStep = (bgmStep + 1) % MELODY.length;
    }, stepMs);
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
      startBgmLoop();
    },

    setDucked(val) {
      ducked = !!val;
      syncGains();
    },

    toggleMute() {
      muted = !muted;
      syncGains();
      if (!muted) {
        ensureCtx();
        startBgmLoop();
      }
      return muted;
    },

    toggleMusic() {
      musicEnabled = !musicEnabled;
      syncGains();
      if (musicEnabled && !muted) {
        ensureCtx();
        startBgmLoop();
      }
      return musicEnabled;
    },

    isMuted() { return muted; },
    isMusicEnabled() { return musicEnabled; },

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
