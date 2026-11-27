/**
 * Exponential Duel — Main Controller (UI, KaTeX, Keyboard & DualSense Gamepad)
 */

import { gamepad } from '../../../shared/gamepad.js';
import {
  PRESETS,
  LANE_COLORS,
  formatRuleLatex,
  generateWallLadder,
} from './presets.js';
import { DuelAudio } from './audio.js';
import { DuelSimulation } from './simulation.js';

class ExponentialDuelApp {
  constructor() {
    this.canvas = document.getElementById('duelCanvas');
    this.audio = new DuelAudio();

    this.presetIndex = 0;
    this.speedOptions = [1, 1.5, 2];
    this.speedIndex = 0;
    this.activeConfig = { ...PRESETS[0] };

    // DOM references
    this.btnStartPause = document.getElementById('btnStartPause');
    this.startLabel = document.getElementById('startLabel');
    this.btnHeroStart = document.getElementById('btnHeroStart');
    this.startOverlay = document.getElementById('startOverlay');
    this.btnReset = document.getElementById('btnReset');
    this.btnSpeed = document.getElementById('btnSpeed');
    this.speedLabel = document.getElementById('speedLabel');
    this.btnPresetCycle = document.getElementById('btnPresetCycle');
    this.presetBadgeText = document.getElementById('presetBadgeText');
    this.btnCustomize = document.getElementById('btnCustomize');
    this.btnAudio = document.getElementById('btnAudio');
    this.audioIcon = document.getElementById('audioIcon');
    this.gpStatus = document.getElementById('gpStatus');
    this.gpLabel = document.getElementById('gpLabel');

    this.leftSwatch = document.getElementById('leftSwatch');
    this.rightSwatch = document.getElementById('rightSwatch');
    this.leftBallsVal = document.getElementById('leftBallsVal');
    this.rightBallsVal = document.getElementById('rightBallsVal');
    this.leftFormula = document.getElementById('leftFormula');
    this.rightFormula = document.getElementById('rightFormula');
    this.raceClock = document.getElementById('raceClock');
    this.insightBanner = document.getElementById('insightBanner');

    this.labModal = document.getElementById('labModal');
    this.presetGrid = document.getElementById('presetGrid');

    this.sim = new DuelSimulation(this.canvas, this.audio, {
      onWallBreak: () => {
        gamepad.triggerHaptic(45, 0.25, 0.35);
      },
      onWinner: (winnerLane) => {
        gamepad.triggerHaptic(140, 0.7, 0.7);
        this.showInsight(winnerLane);
      },
      onStateChange: (state) => this.syncStateUI(state),
    });

    this.init();
  }

  init() {
    this.renderPresetCards();
    this.applyPreset(0, false);
    this.bindEvents();
    this.initGamepad();

    window.addEventListener('resize', () => this.sim.resize());

    let last = performance.now();
    const loop = (now) => {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;

      this.pollGamepad();
      this.sim.update(dt);
      this.sim.render();
      this.updateTelemetry();

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  applyPreset(index, autoStart = false) {
    this.presetIndex = ((index % PRESETS.length) + PRESETS.length) % PRESETS.length;
    const preset = PRESETS[this.presetIndex];
    this.activeConfig = {
      ...preset,
      walls: [...preset.walls],
      left: { ...preset.left },
      right: { ...preset.right },
    };
    this.loadActiveConfig(autoStart);
    this.syncLabInputs();
    this.highlightActivePresetCard();
  }

  loadActiveConfig(autoStart = false) {
    this.sim.loadConfig(this.activeConfig);
    this.presetBadgeText.textContent = this.activeConfig.badge;
    this.insightBanner.classList.remove('visible');
    this.insightBanner.textContent = '';

    const leftColor = LANE_COLORS[this.activeConfig.left.colorKey]?.primary || '#c084fc';
    const rightColor = LANE_COLORS[this.activeConfig.right.colorKey]?.primary || '#4ade80';
    this.leftSwatch.style.color = leftColor;
    this.leftSwatch.style.background = leftColor;
    this.rightSwatch.style.color = rightColor;
    this.rightSwatch.style.background = rightColor;

    this.renderFormula(this.leftFormula, formatRuleLatex(this.activeConfig.left));
    this.renderFormula(this.rightFormula, formatRuleLatex(this.activeConfig.right));
    this.updateTelemetry();

    if (autoStart) {
      this.startRace();
    } else {
      this.startOverlay.classList.remove('hidden');
    }
  }

  renderFormula(el, latex) {
    if (!el) return;
    if (window.katex && typeof window.katex.render === 'function') {
      try {
        window.katex.render(latex, el, { throwOnError: false });
        return;
      } catch {
        // Fallback below
      }
    }
    el.textContent = latex;
  }

  startRace() {
    this.audio.init();
    this.startOverlay.classList.add('hidden');
    this.insightBanner.classList.remove('visible');
    this.sim.start();
  }

  toggleStartPause() {
    this.audio.init();
    this.audio.playClick();
    if (this.sim.state === 'idle') {
      this.startRace();
    } else {
      this.sim.togglePause();
    }
  }

  resetRace() {
    this.audio.playClick();
    this.insightBanner.classList.remove('visible');
    this.sim.reset();
    this.startOverlay.classList.remove('hidden');
    this.updateTelemetry();
  }

  cycleSpeed() {
    this.audio.playClick();
    this.speedIndex = (this.speedIndex + 1) % this.speedOptions.length;
    const mult = this.speedOptions[this.speedIndex];
    this.sim.speedMultiplier = mult;
    this.speedLabel.textContent = `${mult}×`;
  }

  toggleAudio() {
    this.audio.init();
    const muted = this.audio.toggleMute();
    this.audioIcon.textContent = muted ? '🔇' : '🔊';
  }

  syncStateUI(state) {
    if (state === 'running') {
      this.btnStartPause.classList.add('is-running');
      this.startLabel.textContent = 'Pause';
      this.startOverlay.classList.add('hidden');
    } else if (state === 'paused') {
      this.btnStartPause.classList.remove('is-running');
      this.startLabel.textContent = 'Resume';
    } else if (state === 'finished') {
      this.btnStartPause.classList.remove('is-running');
      this.startLabel.textContent = 'Replay';
    } else {
      this.btnStartPause.classList.remove('is-running');
      this.startLabel.textContent = 'Start';
    }
  }

  updateTelemetry() {
    if (!this.sim.lanes || this.sim.lanes.length < 2) return;
    const [left, right] = this.sim.lanes;
    this.leftBallsVal.textContent = left.logicalBalls.toLocaleString('en-US');
    this.rightBallsVal.textContent = right.logicalBalls.toLocaleString('en-US');
    this.raceClock.textContent = `${this.sim.elapsed.toFixed(2)}s`;
  }

  showInsight(winnerLane) {
    const [left, right] = this.sim.lanes;
    const winnerText =
      winnerLane.side === 'left'
        ? `🏆 فاز المسار الأيسر (${winnerLane.title}) خلال ${winnerLane.finishTime.toFixed(2)}s!`
        : `🏆 فاز المسار الأيمن (${winnerLane.title}) خلال ${winnerLane.finishTime.toFixed(2)}s!`;

    const note = this.activeConfig.note
      ? `${winnerText} — ${this.activeConfig.note}`
      : `${winnerText} | ذروة الكرات: ${left.peakBalls.toLocaleString()} مقابل ${right.peakBalls.toLocaleString()}`;

    this.insightBanner.textContent = note;
    this.insightBanner.classList.add('visible');
  }

  bindEvents() {
    this.btnStartPause.addEventListener('click', () => this.toggleStartPause());
    this.btnHeroStart.addEventListener('click', () => this.startRace());
    this.btnReset.addEventListener('click', () => this.resetRace());
    this.btnSpeed.addEventListener('click', () => this.cycleSpeed());
    this.btnPresetCycle.addEventListener('click', () => {
      this.audio.playClick();
      this.applyPreset(this.presetIndex + 1, false);
    });
    this.btnCustomize.addEventListener('click', () => this.openLab());
    this.btnAudio.addEventListener('click', () => this.toggleAudio());

    document.getElementById('btnCloseLab').addEventListener('click', () => this.closeLab());
    document.getElementById('btnCancelLab').addEventListener('click', () => this.closeLab());
    document.getElementById('btnApplyCustom').addEventListener('click', () => this.applyCustomLab());

    this.labModal.addEventListener('click', (e) => {
      if (e.target === this.labModal) this.closeLab();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      if (this.labModal.classList.contains('active')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeLab();
        }
        return;
      }

      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        this.toggleStartPause();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.resetRace();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        this.cycleSpeed();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        this.openLab();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        this.toggleAudio();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.applyPreset(this.presetIndex + 1, false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.applyPreset(this.presetIndex - 1, false);
      } else if (e.key === 'Escape') {
        window.location.href = '../../index.html?from=game';
      }
    });
  }

  initGamepad() {
    const updateStatus = (connected) => {
      if (connected) {
        this.gpStatus.classList.add('connected');
        this.gpLabel.textContent = gamepad.getControllerType();
      } else {
        this.gpStatus.classList.remove('connected');
        this.gpLabel.textContent = 'Ready';
      }
    };
    gamepad.onConnect = () => updateStatus(true);
    gamepad.onDisconnect = () => updateStatus(false);
  }

  pollGamepad() {
    if (!gamepad.poll()) return;
    if (!this.gpStatus.classList.contains('connected')) {
      this.gpStatus.classList.add('connected');
      this.gpLabel.textContent = gamepad.getControllerType();
    }

    if (this.labModal.classList.contains('active')) {
      if (gamepad.isJustPressed('circle')) {
        this.closeLab();
      }
      return;
    }

    if (gamepad.isJustPressed('cross')) {
      this.toggleStartPause();
    }
    if (gamepad.isJustPressed('square')) {
      this.resetRace();
    }
    if (gamepad.isJustPressed('triangle')) {
      this.openLab();
    }
    if (gamepad.isJustPressed('circle')) {
      window.location.href = '../../index.html?from=game';
    }
    if (gamepad.isJustPressed('l1') || gamepad.isJustPressed('dpadLeft')) {
      this.applyPreset(this.presetIndex - 1, false);
    }
    if (gamepad.isJustPressed('r1') || gamepad.isJustPressed('dpadRight')) {
      this.applyPreset(this.presetIndex + 1, false);
    }
    if (gamepad.isJustPressed('r2') || gamepad.isJustPressed('start')) {
      this.cycleSpeed();
    }
  }

  renderPresetCards() {
    this.presetGrid.innerHTML = PRESETS.map(
      (p, idx) => `
        <button class="preset-card" data-preset-idx="${idx}" type="button">
          <div class="preset-card-title">${p.name}</div>
          <div class="preset-card-sub">${p.walls.length} walls · ${p.walls[0]} → ${p.walls[p.walls.length - 1]}</div>
        </button>
      `
    ).join('');

    this.presetGrid.querySelectorAll('.preset-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-preset-idx'), 10);
        this.audio.playClick();
        this.applyPreset(idx, true);
        this.closeLab();
      });
    });
  }

  highlightActivePresetCard() {
    this.presetGrid.querySelectorAll('.preset-card').forEach((card) => {
      const idx = parseInt(card.getAttribute('data-preset-idx'), 10);
      card.classList.toggle('active', idx === this.presetIndex);
    });
  }

  syncLabInputs() {
    document.getElementById('leftRuleType').value = this.activeConfig.left.ruleType;
    document.getElementById('leftRuleValue').value = this.activeConfig.left.value;
    document.getElementById('leftStartBalls').value = this.activeConfig.left.startBalls;
    document.getElementById('leftColorKey').value = this.activeConfig.left.colorKey;

    document.getElementById('rightRuleType').value = this.activeConfig.right.ruleType;
    document.getElementById('rightRuleValue').value = this.activeConfig.right.value;
    document.getElementById('rightStartBalls').value = this.activeConfig.right.startBalls;
    document.getElementById('rightColorKey').value = this.activeConfig.right.colorKey;

    document.getElementById('wallCountInput').value = this.activeConfig.walls.length;
    document.getElementById('wallBaseHpInput').value = this.activeConfig.walls[0] || 29;
  }

  applyCustomLab() {
    const clamp = (val, min, max, fallback) => {
      const n = Number(val);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
    };

    const wallCount = Math.round(clamp(document.getElementById('wallCountInput').value, 4, 12, 8));
    const baseHp = Math.round(clamp(document.getElementById('wallBaseHpInput').value, 5, 200, 29));
    const ratio = clamp(document.getElementById('wallRatioInput').value, 1.0, 2.5, 1.45);

    this.activeConfig = {
      id: 'custom-lab',
      name: 'Custom Duel',
      badge: 'CUSTOM LAB',
      subtitle: `${wallCount} walls • r=${ratio.toFixed(2)}`,
      walls: generateWallLadder(wallCount, baseHp, ratio),
      left: {
        ruleType: document.getElementById('leftRuleType').value,
        value: Math.round(clamp(document.getElementById('leftRuleValue').value, 1, 20, 3)),
        startBalls: Math.round(clamp(document.getElementById('leftStartBalls').value, 1, 100, 1)),
        colorKey: document.getElementById('leftColorKey').value,
      },
      right: {
        ruleType: document.getElementById('rightRuleType').value,
        value: Math.round(clamp(document.getElementById('rightRuleValue').value, 1, 30, 2)),
        startBalls: Math.round(clamp(document.getElementById('rightStartBalls').value, 1, 100, 12)),
        colorKey: document.getElementById('rightColorKey').value,
      },
      note: '',
    };

    this.audio.playClick();
    this.closeLab();
    this.loadActiveConfig(true);
  }

  openLab() {
    this.audio.playClick();
    this.syncLabInputs();
    this.labModal.classList.add('active');
    this.labModal.setAttribute('aria-hidden', 'false');
  }

  closeLab() {
    this.labModal.classList.remove('active');
    this.labModal.setAttribute('aria-hidden', 'true');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ExponentialDuelApp();
});
