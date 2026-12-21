/**
 * Prism Quest — Web Audio SFX & Generated 6-Channel Chiptune Music
 * Zero external audio assets required; supports instant mute and pause ducking.
 */

(function() {
  const song = {
    songData: [
      {
        i: [3, 162, 128, 0, 3, 0, 128, 0, 0, 0, 5, 6, 45, 0, 0, 0, 0, 6, 1, 2, 255, 0, 6, 69, 0, 6, 0, 6],
        p: [1, 2, 1, 2, 1, 2],
        c: [
          { n: [121, 0, 121, 121, 121, 0, 121, 121, 0, 116, 121, 116, 123, 125, 116, 121, 0, 120, 120, 0, 120, 0, 120, 120, 0, 111, 115, 111, 118, 120, 123, 125], f: [] },
          { n: [118, 0, 118, 118, 118, 0, 118, 118, 0, 113, 118, 113, 120, 121, 123, 115, 0, 115, 115, 0, 115, 0, 115, 115, 0, 113, 111, 113, 115, 116, 118, 120], f: [] }
        ]
      },
      {
        i: [0, 119, 128, 1, 3, 0, 128, 0, 0, 0, 0, 0, 43, 0, 0, 0, 0, 6, 1, 2, 255, 117, 3, 212, 0, 6, 0, 6],
        p: [1, 1, 1, 1, 1, 1],
        c: [{ n: [125, 0, 0, 125, 0, 0, 125, 125, 0, 0, 125, 0, 0, 0, 0, 0, 0, 0, 125, 125, 0, 0, 0, 125, 0, 0, 125], f: [] }]
      },
      {
        i: [2, 0, 128, 0, 3, 0, 128, 0, 0, 196, 5, 6, 41, 0, 0, 0, 0, 6, 1, 2, 149, 0, 0, 116, 0, 6, 27, 6],
        p: [1, 1, 1, 1, 1, 1],
        c: [{ n: [0, 0, 0, 0, 137, 0, 0, 0, 0, 0, 0, 0, 137, 0, 0, 0, 0, 0, 0, 0, 137, 0, 0, 0, 0, 0, 0, 0, 137, 0, 137, 137], f: [] }]
      },
      {
        i: [2, 0, 128, 0, 3, 0, 128, 0, 0, 131, 5, 6, 29, 0, 0, 0, 0, 6, 1, 1, 135, 0, 0, 32, 147, 6, 92, 2],
        p: [1, 1, 1, 1, 1, 1],
        c: [{ n: [185, 0, 0, 185, 0, 0, 185, 0, 0, 185, 0, 0, 185, 185, 0, 0, 185, 0, 0, 185, 0, 0, 185, 0, 0, 185, 0, 0, 185, 185], f: [] }]
      },
      {
        i: [2, 100, 128, 0, 1, 201, 128, 0, 0, 0, 5, 6, 44, 0, 0, 0, 0, 6, 1, 2, 83, 0, 0, 5, 147, 6, 45, 6],
        p: [1, 2, 1, 2, 1, 2],
        c: [
          { n: [137, 137, 137, 0, 137, 137, 0, 137, 0, 137, 137, 0, 137, 137, 0, 137, 0, 123, 123, 0, 135, 135, 0, 135, 0, 135, 135, 0, 135, 135, 0, 135, 140, 140, 140, 0, 140, 140, 0, 140, 0, 140, 140, 0, 140, 140, 0, 140, 0, 127, 127, 0, 139, 139, 0, 139, 0, 139, 139, 0, 139, 139, 0, 139, 144, 144, 144, 0, 144, 144, 0, 144, 0, 144, 144, 0, 144, 144, 0, 144, 0, 130, 130, 0, 142, 142, 0, 142, 0, 142, 142, 0, 142, 142, 0, 142, 147, 147, 147, 0, 147, 147, 0, 147, 0, 147, 147, 0, 147, 147, 0, 147, 0, 132, 132, 0, 144, 144, 0, 144, 0, 144, 144, 0, 144, 144, 0, 144], f: [] },
          { n: [137, 137, 137, 0, 137, 137, 0, 137, 0, 137, 137, 0, 137, 137, 0, 137, 0, 123, 123, 0, 135, 135, 0, 135, 0, 135, 135, 0, 135, 135, 0, 135, 140, 140, 140, 0, 140, 140, 0, 140, 0, 140, 140, 0, 140, 140, 0, 140, 0, 127, 127, 0, 139, 139, 0, 139, 0, 139, 139, 0, 139, 139, 0, 139, 142, 142, 142, 0, 142, 142, 0, 142, 0, 142, 142, 0, 142, 142, 0, 142, 0, 130, 130, 0, 142, 142, 0, 142, 0, 142, 142, 0, 142, 142, 0, 142, 145, 145, 145, 0, 145, 145, 0, 145, 0, 145, 145, 0, 145, 145, 0, 145, 0, 133, 133, 0, 145, 145, 0, 145, 0, 145, 145, 0, 145, 145, 0, 145], f: [] }
        ]
      },
      {
        i: [1, 100, 128, 0, 3, 201, 128, 0, 0, 0, 5, 6, 58, 0, 0, 0, 0, 6, 1, 2, 188, 53, 0, 32, 0, 6, 27, 6],
        p: [1, 2, 3, 4, 1, 2],
        c: [
          { n: [0, 0, 0, 0, 149, 0, 0, 0, 152, 0, 0, 0, 157, 0, 0, 0, 159, 0, 0, 0, 161, 0, 159, 0, 0, 0, 152, 0, 156, 0, 157], f: [] },
          { n: [0, 0, 157, 0, 156, 0, 152, 0, 149, 0, 0, 0, 147, 0, 149, 0, 151, 0, 152, 0, 151, 0, 147, 0, 142, 140, 139, 140, 142, 144, 145, 147], f: [] },
          { n: [0, 0, 0, 0, 149, 0, 0, 0, 152, 0, 0, 0, 157, 0, 0, 0, 159, 0, 0, 0, 161, 0, 159, 0, 0, 0, 152, 0, 163, 0, 164], f: [] },
          { n: [0, 0, 166, 0, 164, 0, 163, 0, 159, 0, 0, 0, 0, 0, 164, 0, 163, 0, 159, 0, 156, 0, 0, 0, 154, 156, 157, 159, 161, 156, 152, 151], f: [] }
        ]
      }
    ],
    rowLen: 5088,
    patternLen: 32,
    endPattern: 5,
    numChannels: 6
  };

  function CPlayer() {
    const oscSin = v => Math.sin(v * 6.283184);
    const oscSaw = v => 2 * (v % 1) - 1;
    const oscSquare = v => (v % 1) < 0.5 ? 1 : -1;
    const oscTri = v => { const v2 = (v % 1) * 4; return v2 < 2 ? v2 - 1 : 3 - v2; };
    const mOsc = [oscSin, oscSquare, oscSaw, oscTri];
    const noteFreq = n => 0.003959503758 * Math.pow(2, (n - 128) / 12);

    const createNote = (instr, n, rowLen) => {
      const osc1 = mOsc[instr.i[0]], o1vol = instr.i[1], o1x = instr.i[3];
      const osc2 = mOsc[instr.i[4]], o2vol = instr.i[5], o2x = instr.i[8];
      const noiseVol = instr.i[9];
      const atk = instr.i[10] * instr.i[10] * 4;
      const sus = instr.i[11] * instr.i[11] * 4;
      const rel = instr.i[12] * instr.i[12] * 4;
      const relInv = 1 / (rel || 1);
      let arp = instr.i[13];
      const arpInt = rowLen * Math.pow(2, 2 - instr.i[14]);
      const buf = new Int32Array(atk + sus + rel);
      let c1 = 0, c2 = 0, o1t = 0, o2t = 0;

      for (let j = 0, j2 = 0; j < buf.length; j++, j2++) {
        if (j2 >= 0) {
          arp = (arp >> 8) | ((arp & 255) << 4);
          j2 -= arpInt;
          o1t = noteFreq(n + (arp & 15) + instr.i[2] - 128);
          o2t = noteFreq(n + (arp & 15) + instr.i[6] - 128) * (1 + 0.0008 * instr.i[7]);
        }
        let e = 1;
        if (j < atk) e = j / (atk || 1);
        else if (j >= atk + sus) e -= (j - atk - sus) * relInv;

        c1 += o1x ? o1t * e * e : o1t;
        let rs = osc1(c1) * o1vol;
        c2 += o2x ? o2t * e * e : o2t;
        rs += osc2(c2) * o2vol;
        if (noiseVol) rs += (2 * Math.random() - 1) * noiseVol;
        buf[j] = (80 * rs * e) | 0;
      }
      return buf;
    };

    let mSong, mLastRow, mCurrentCol, mNumWords, mMixBuf;
    this.init = function(s) {
      mSong = s;
      mLastRow = s.endPattern;
      mCurrentCol = 0;
      mNumWords = s.rowLen * s.patternLen * (mLastRow + 1) * 2;
      mMixBuf = new Int32Array(mNumWords);
    };

    this.generate = function() {
      const chnBuf = new Int32Array(mNumWords);
      const instr = mSong.songData[mCurrentCol];
      const rowLen = mSong.rowLen;
      const patternLen = mSong.patternLen;
      let low = 0, band = 0, high = 0, lsample = 0, filterActive = false;
      let noteCache = [];

      for (let p = 0; p <= mLastRow; ++p) {
        const cp = instr.p[p];
        for (let row = 0; row < patternLen; ++row) {
          const cmdNo = cp ? instr.c[cp - 1].f[row] : 0;
          if (cmdNo) {
            instr.i[cmdNo - 1] = instr.c[cp - 1].f[row + patternLen] || 0;
            if (cmdNo < 16) noteCache = [];
          }
          const oscLFO = mOsc[instr.i[15]];
          const lfoAmt = instr.i[16] / 512;
          const lfoFreq = Math.pow(2, instr.i[17] - 9) / rowLen;
          const fxLFO = instr.i[18];
          const fxFilter = instr.i[19];
          const fxFreq = instr.i[20] * 43.23529 * Math.PI / 44100;
          const q = 1 - instr.i[21] / 255;
          const dist = instr.i[22] * 1e-5;
          const drive = instr.i[23] / 32;
          const panAmt = instr.i[24] / 512;
          const panFreq = 6.283184 * Math.pow(2, instr.i[25] - 9) / rowLen;
          const dlyAmt = instr.i[26] / 255;
          const dly = (instr.i[27] * rowLen) & ~1;
          const rowStartSample = (p * patternLen + row) * rowLen;

          for (let col = 0; col < 4; ++col) {
            const n = cp ? instr.c[cp - 1].n[row + col * patternLen] : 0;
            if (n) {
              if (!noteCache[n]) noteCache[n] = createNote(instr, n, rowLen);
              const noteBuf = noteCache[n];
              for (let j = 0, i = rowStartSample * 2; j < noteBuf.length; j++, i += 2) {
                chnBuf[i] += noteBuf[j];
              }
            }
          }

          for (let j = 0; j < rowLen; j++) {
            const k = (rowStartSample + j) * 2;
            let rsample = chnBuf[k];
            if (rsample || filterActive) {
              let f = fxFreq;
              if (fxLFO) f *= oscLFO(lfoFreq * k) * lfoAmt + 0.5;
              f = 1.5 * Math.sin(f);
              low += f * band;
              high = q * (rsample - band) - low;
              band += f * high;
              rsample = fxFilter === 3 ? band : fxFilter === 1 ? high : low;
              if (dist) {
                rsample *= dist;
                rsample = rsample < 1 ? (rsample > -1 ? oscSin(rsample * 0.25) : -1) : 1;
                rsample /= dist;
              }
              rsample *= drive;
              filterActive = rsample * rsample > 1e-5;
              const t = Math.sin(panFreq * k) * panAmt + 0.5;
              lsample = rsample * (1 - t);
              rsample *= t;
            } else {
              lsample = 0;
            }
            if (k >= dly) {
              lsample += chnBuf[k - dly + 1] * dlyAmt;
              rsample += chnBuf[k - dly] * dlyAmt;
            }
            chnBuf[k] = lsample | 0;
            chnBuf[k + 1] = rsample | 0;
            mMixBuf[k] += lsample | 0;
            mMixBuf[k + 1] += rsample | 0;
          }
        }
      }
      mCurrentCol++;
      return mCurrentCol / mSong.numChannels;
    };

    this.createAudioBuffer = function(audioCtx) {
      const buffer = audioCtx.createBuffer(2, mNumWords / 2, 44100);
      const left = buffer.getChannelData(0);
      const right = buffer.getChannelData(1);
      for (let i = 0, frame = 0; i < mNumWords; i += 2, frame++) {
        left[frame] = Math.max(-1, Math.min(1, mMixBuf[i] / 32768));
        right[frame] = Math.max(-1, Math.min(1, mMixBuf[i + 1] / 32768));
      }
      return buffer;
    };
  }

  let ctx = null;
  let muted = false;
  let musicEnabled = true;
  let ducked = false;
  let songPlayer = null;
  let songLoaded = false;
  let songBuffer = null;
  let musicSource = null;
  let musicGain = null;
  let musicRequested = false;
  let musicStarted = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (songLoaded && !songBuffer && ctx && songPlayer) {
      songBuffer = songPlayer.createAudioBuffer(ctx);
      songPlayer = null;
    }
    return ctx;
  }

  function updateMusicGain() {
    if (!musicGain || !ctx) return;
    const target = (muted || !musicEnabled) ? 0.0001 : (ducked ? 0.09 : 0.28);
    musicGain.gain.setTargetAtTime(target, ctx.currentTime, 0.04);
  }

  function tryStartMusic() {
    musicRequested = true;
    const c = ensureCtx();
    if (!c || !songBuffer || musicStarted || muted || !musicEnabled) return;
    musicSource = c.createBufferSource();
    musicGain = c.createGain();
    musicSource.buffer = songBuffer;
    musicSource.loop = true;
    musicGain.gain.value = (muted || !musicEnabled) ? 0.0001 : (ducked ? 0.09 : 0.28);
    musicSource.connect(musicGain);
    musicGain.connect(c.destination);
    musicSource.start();
    musicStarted = true;
  }

  function initBgGen() {
    if (songPlayer || songLoaded) return;
    songPlayer = new CPlayer();
    songPlayer.init(song);
    const id = setInterval(() => {
      if (songPlayer.generate() >= 1) {
        clearInterval(id);
        songLoaded = true;
        if (ctx && !songBuffer) {
          songBuffer = songPlayer.createAudioBuffer(ctx);
          songPlayer = null;
        }
        if (musicRequested) tryStartMusic();
      }
    }, 0);
  }

  function tone(f0, f1, dur, type = 'sine', delay = 0, vol = 0.14) {
    if (muted) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol = 0.11) {
    if (muted) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    const g = c.createGain();
    src.buffer = buf;
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    src.connect(g);
    g.connect(c.destination);
    src.start();
  }

  if (!window.MathArcadeMusic) {
    initBgGen();
  }

  window.PrismAudio = {
    init() {
      ensureCtx();
      if (window.MathArcadeMusic) {
        window.MathArcadeMusic.unlock();
      } else {
        tryStartMusic();
      }
    },
    setDucked(val) {
      ducked = !!val;
      updateMusicGain();
      window.MathArcadeMusic?.setDucked?.(val);
    },
    toggleMute() {
      muted = !muted;
      updateMusicGain();
      window.MathArcadeMusic?.setMuted?.(muted);
      if (!muted && !window.MathArcadeMusic) tryStartMusic();
      return muted;
    },
    toggleMusic() {
      if (window.MathArcadeMusic) {
        window.MathArcadeMusic.togglePlay();
        musicEnabled = window.MathArcadeMusic.isMusicEnabled();
        return musicEnabled;
      }
      musicEnabled = !musicEnabled;
      updateMusicGain();
      if (musicEnabled && !muted) tryStartMusic();
      return musicEnabled;
    },
    isMuted() { return muted; },
    isMusicEnabled() { return window.MathArcadeMusic ? window.MathArcadeMusic.isMusicEnabled() : musicEnabled; },
    play(name, intensity = 1) {
      if (muted) return;
      const v = intensity * 0.15;
      switch (name) {
        case 'jump': tone(190, 430, 0.12, 'square', 0, v); break;
        case 'air': tone(310, 720, 0.15, 'triangle', 0, v); tone(620, 880, 0.1, 'sine', 0.04, v * 0.45); break;
        case 'wall': tone(250, 520, 0.1, 'sawtooth', 0, v * 0.7); break;
        case 'bounce': tone(120, 760, 0.24, 'square', 0, v); break;
        case 'land': tone(100, 55, 0.07, 'triangle', 0, v * 0.7); break;
        case 'crystal': tone(520, 620, 0.12, 'sine', 0, v); tone(780, 940, 0.16, 'sine', 0.07, v); break;
        case 'portal': tone(180, 900, 0.22, 'sine', 0, v); tone(700, 160, 0.25, 'triangle', 0.03, v * 0.7); break;
        case 'complete':
          tone(523, 523, 0.22, 'triangle', 0, v);
          tone(659, 659, 0.22, 'triangle', 0.09, v);
          tone(784, 1047, 0.34, 'triangle', 0.18, v);
          break;
        case 'die': tone(260, 55, 0.36, 'sawtooth', 0, v); noise(0.15, v * 0.7); break;
        case 'uiTick': tone(660, 760, 0.045, 'sine', 0, 0.08); break;
        case 'error': tone(180, 120, 0.18, 'sawtooth', 0, 0.1); break;
        default: break;
      }
    }
  };
})();
