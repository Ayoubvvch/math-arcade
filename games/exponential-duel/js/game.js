/**
 * Exponential Duel (Math vs Math) — Main Controller
 * Full DualSense / Xbox / Keyboard Navigation, Pause Menu, Rule Lab,
 * Count vs Power Physics Modes, and 100% KaTeX Mathematical Typesetting.
 */

import { gamepad } from '../../../shared/gamepad.js';
import {
  PRESETS,
  LANE_COLORS,
  formatRuleMixed,
  formatStartMixed,
  formatRuleLatex,
  formatMatchupShortMixed,
  generateWallLadder,
} from './presets.js';
import { DuelAudio } from './audio.js';
import { DuelSimulation, LOGICAL_W, LOGICAL_H } from './simulation.js';

class ExponentialDuelApp {
  constructor() {
    this.canvas = document.getElementById('duelCanvas');
    this.audio = new DuelAudio();

    this.presetIndex = 0;
    this.speedOptions = [1, 1.5, 2];
    this.speedIndex = 0;
    this.activeConfig = { ...PRESETS[0] };

    this.pausedByMenu = false;
    this.pauseFocusIdx = 0;
    this.labFocusIdx = 0;
    this.lastClockSlot = -1;

    this.lastDir = null;
    this.nextDirAt = 0;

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
    this.btnPauseMenu = document.getElementById('btnPauseMenu');
    this.gpStatus = document.getElementById('gpStatus');
    this.gpLabel = document.getElementById('gpLabel');

    this.arenaHeaderOverlay = document.getElementById('arenaHeaderOverlay');
    this.arenaTopBanner = document.getElementById('arenaTopBanner');
    this.leftLaneTitle = document.getElementById('leftLaneTitle');
    this.leftLaneSub = document.getElementById('leftLaneSub');
    this.rightLaneTitle = document.getElementById('rightLaneTitle');
    this.rightLaneSub = document.getElementById('rightLaneSub');

    this.leftSwatch = document.getElementById('leftSwatch');
    this.rightSwatch = document.getElementById('rightSwatch');
    this.leftStatVal = document.getElementById('leftStatVal');
    this.rightStatVal = document.getElementById('rightStatVal');
    this.leftFormula = document.getElementById('leftFormula');
    this.rightFormula = document.getElementById('rightFormula');
    this.raceClock = document.getElementById('raceClock');
    this.insightBanner = document.getElementById('insightBanner');

    this.pauseModal = document.getElementById('pauseModal');
    this.pauseSubtitle = document.getElementById('pauseSubtitle');
    this.pauseResumeLabel = document.getElementById('pauseResumeLabel');
    this.pausePresetLabel = document.getElementById('pausePresetLabel');
    this.pauseSpeedLabel = document.getElementById('pauseSpeedLabel');
    this.pauseCollisionsLabel = document.getElementById('pauseCollisionsLabel');
    this.pauseAudioLabel = document.getElementById('pauseAudioLabel');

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
      onResize: (cssW, cssH) => this.syncOverlayBox(cssW, cssH),
    });

    this.init();
  }

  init() {
    window.MathKaTeX?.scanPage?.(document);
    this.renderPresetCards();
    this.applyPreset(0, false);
    this.syncSpeedUI();
    this.syncOverlayBox(this.sim.cssWidth, this.sim.cssHeight);
    this.bindEvents();
    this.initGamepad();

    window.addEventListener('resize', () => this.sim.resize());

    let last = performance.now();
    const loop = (now) => {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;

      this.pollGamepad(now);
      this.sim.update(dt);
      this.sim.render();
      this.updateTelemetry();

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  syncOverlayBox(cssW, cssH) {
    if (!this.arenaHeaderOverlay) return;
    this.arenaHeaderOverlay.style.width = `${cssW || LOGICAL_W}px`;
    this.arenaHeaderOverlay.style.height = `${cssH || LOGICAL_H}px`;
  }

  renderKaTeX(el, latex) {
    if (!el) return;
    if (window.MathKaTeX?.renderLatex) {
      window.MathKaTeX.renderLatex(el, latex, false);
    } else {
      el.textContent = latex;
    }
  }

  renderMixed(el, text) {
    if (!el) return;
    if (window.MathKaTeX?.renderMixed) {
      window.MathKaTeX.renderMixed(el, text);
    } else {
      el.textContent = text;
    }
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
    this.refreshPauseLabels();
  }

  loadActiveConfig(autoStart = false) {
    this.sim.loadConfig(this.activeConfig);
    this.lastClockSlot = -1;

    this.renderMixed(this.presetBadgeText, this.activeConfig.badge);
    this.renderMixed(this.arenaTopBanner, this.activeConfig.subtitleMixed || this.activeConfig.badge);

    const leftColorDef = LANE_COLORS[this.activeConfig.left.colorKey] || LANE_COLORS.purple;
    const rightColorDef = LANE_COLORS[this.activeConfig.right.colorKey] || LANE_COLORS.green;

    this.leftLaneTitle.style.color = leftColorDef.primary;
    this.leftLaneSub.style.color = leftColorDef.bright;
    this.rightLaneTitle.style.color = rightColorDef.primary;
    this.rightLaneSub.style.color = rightColorDef.bright;

    this.renderMixed(this.leftLaneTitle, formatRuleMixed(this.activeConfig.left));
    this.renderMixed(this.leftLaneSub, formatStartMixed(this.activeConfig.left, 'u'));
    this.renderMixed(this.rightLaneTitle, formatRuleMixed(this.activeConfig.right));
    this.renderMixed(this.rightLaneSub, formatStartMixed(this.activeConfig.right, 'v'));

    this.insightBanner.classList.remove('visible');
    this.insightBanner.textContent = '';

    this.leftSwatch.style.color = leftColorDef.primary;
    this.leftSwatch.style.background = leftColorDef.primary;
    this.rightSwatch.style.color = rightColorDef.primary;
    this.rightSwatch.style.background = rightColorDef.primary;

    this.renderKaTeX(this.leftFormula, formatRuleLatex(this.activeConfig.left, 'u'));
    this.renderKaTeX(this.rightFormula, formatRuleLatex(this.activeConfig.right, 'v'));
    this.updateTelemetry(true);
    this.refreshPauseLabels();

    if (autoStart) {
      this.startRace();
    } else {
      this.startOverlay.classList.remove('hidden');
    }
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
    this.lastClockSlot = -1;
    this.startOverlay.classList.remove('hidden');
    this.updateTelemetry(true);
  }

  cycleSpeed(delta = 1) {
    this.audio.playClick();
    const len = this.speedOptions.length;
    this.speedIndex = ((this.speedIndex + delta) % len + len) % len;
    const mult = this.speedOptions[this.speedIndex];
    this.sim.speedMultiplier = mult;
    this.syncSpeedUI();
    this.refreshPauseLabels();
  }

  syncSpeedUI() {
    const mult = this.speedOptions[this.speedIndex];
    this.renderKaTeX(this.speedLabel, `${mult}\\times`);
  }

  toggleCollisions() {
    this.audio.playClick();
    this.sim.enableCollisions = !this.sim.enableCollisions;
    this.refreshPauseLabels();
  }

  toggleAudio() {
    this.audio.init();
    const muted = this.audio.toggleMute();
    window.MathArcadeMusic?.setMuted?.(muted);
    this.audioIcon.textContent = muted ? '🔇' : '🔊';
    this.refreshPauseLabels();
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

  _formatLaneTelemetryMixed(lane) {
    if (lane.cfg.target === 'power') {
      return `Power: $${lane.ballPower.toLocaleString('en-US')}$`;
    }
    return `Balls: $${lane.logicalBalls.toLocaleString('en-US')}$`;
  }

  updateTelemetry(forceClock = false) {
    if (!this.sim.lanes || this.sim.lanes.length < 2) return;
    const [left, right] = this.sim.lanes;
    this.renderMixed(this.leftStatVal, this._formatLaneTelemetryMixed(left));
    this.renderMixed(this.rightStatVal, this._formatLaneTelemetryMixed(right));

    const slot = Math.floor(this.sim.elapsed * 20);
    if (forceClock || slot !== this.lastClockSlot) {
      this.lastClockSlot = slot;
      this.renderKaTeX(this.raceClock, `t = ${this.sim.elapsed.toFixed(2)}\\,\\text{s}`);
    }
  }

  showInsight(winnerLane) {
    const [left, right] = this.sim.lanes;
    const winName = winnerLane.side === 'left' ? 'المسار الأيسر' : 'المسار الأيمن';
    const winRule = formatRuleMixed(winnerLane.cfg);
    const header = `🏆 فاز ${winName} (${winRule}) خلال $t = ${winnerLane.finishTime.toFixed(2)}\\,\\text{s}$!`;

    const leftPeak =
      left.cfg.target === 'power'
        ? `P_{\\max}=${left.peakPower}`
        : `N_{\\max}=${left.peakBalls}`;
    const rightPeak =
      right.cfg.target === 'power'
        ? `P_{\\max}=${right.peakPower}`
        : `N_{\\max}=${right.peakBalls}`;

    const note = this.activeConfig.note
      ? `${header} — ${this.activeConfig.note}`
      : `${header} | الذروة: $${leftPeak}$ مقابل $${rightPeak}$`;

    this.renderMixed(this.insightBanner, note);
    this.insightBanner.classList.add('visible');
  }

  /* ========================================================================
     PAUSE MENU (Options / Start / Esc / P)
     ======================================================================== */

  isPauseOpen() {
    return this.pauseModal.classList.contains('active');
  }

  isLabOpen() {
    return this.labModal.classList.contains('active');
  }

  openPauseMenu() {
    this.audio.init();
    this.audio.playClick();
    if (this.isLabOpen()) this.closeLab(true);

    this.pausedByMenu = this.sim.state === 'running';
    if (this.pausedByMenu) {
      this.sim.pause();
    }

    this.refreshPauseLabels();
    this.pauseFocusIdx = 0;
    this.pauseModal.classList.add('active');
    this.pauseModal.setAttribute('aria-hidden', 'false');
    this.applyPauseFocus();
  }

  closePauseMenu(resumeIfPaused = true) {
    this.pauseModal.classList.remove('active');
    this.pauseModal.setAttribute('aria-hidden', 'true');
    this.clearFocusRings();

    if (resumeIfPaused && this.pausedByMenu && this.sim.state === 'paused') {
      this.sim.resume();
    }
    this.pausedByMenu = false;
  }

  refreshPauseLabels() {
    if (!this.pauseModal) return;
    const mult = this.speedOptions[this.speedIndex];
    const presetName = this.activeConfig.name || this.activeConfig.badge;
    const matchup = formatMatchupShortMixed(this.activeConfig);

    this.pauseResumeLabel.textContent =
      this.sim.state === 'idle' ? '✕ بدء السباق الآن' : '✕ استئناف السباق';
    this.renderMixed(
      this.pauseSubtitle,
      `المباراة الحالية: ${matchup} · اختر ما تريد تعديله أو استأنف السباق.`
    );
    this.renderMixed(this.pausePresetLabel, `السيناريو: ${presetName}`);
    this.renderMixed(this.pauseSpeedLabel, `سرعة المحاكاة: $${mult}\\times$`);
    this.pauseCollisionsLabel.textContent = this.sim.enableCollisions
      ? 'تصادم الكرات المرن: مفعل ✓'
      : 'تصادم الكرات المرن: معطل';
    this.pauseAudioLabel.textContent = this.audio.muted
      ? 'الصوت التوليدي ASMR: مكتوم 🔇'
      : 'الصوت التوليدي ASMR: مفعل 🔊';
  }

  getPauseItems() {
    return Array.from(this.pauseModal.querySelectorAll('.pause-menu-btn'));
  }

  applyPauseFocus() {
    const items = this.getPauseItems();
    if (!items.length) return;
    const len = items.length;
    this.pauseFocusIdx = ((this.pauseFocusIdx % len) + len) % len;
    items.forEach((el, idx) => el.classList.toggle('gp-focused', idx === this.pauseFocusIdx));
    items[this.pauseFocusIdx]?.scrollIntoView({ block: 'nearest' });
  }

  /* ========================================================================
     RULE LAB MODAL (Presets & Custom Variables)
     ======================================================================== */

  openLab() {
    this.audio.playClick();
    if (this.isPauseOpen()) {
      this.closePauseMenu(false);
    }
    if (this.sim.state === 'running') {
      this.sim.pause();
    }
    this.syncLabInputs();
    this.labModal.classList.add('active');
    this.labModal.setAttribute('aria-hidden', 'false');
    this.labFocusIdx = 0;
    this.applyLabFocus();
  }

  closeLab(silent = false) {
    this.labModal.classList.remove('active');
    this.labModal.setAttribute('aria-hidden', 'true');
    this.clearFocusRings();
    if (!silent) {
      this.audio.playClick();
    }
  }

  getLabFocusables() {
    return Array.from(this.labModal.querySelectorAll('.preset-card, .lab-focusable'));
  }

  applyLabFocus() {
    const items = this.getLabFocusables();
    if (!items.length) return;
    const len = items.length;
    this.labFocusIdx = ((this.labFocusIdx % len) + len) % len;
    items.forEach((el, idx) => {
      const row = el.closest('.field-row');
      const target = row && el.matches('input, select') ? row : el;
      target.classList.toggle('gp-focused', idx === this.labFocusIdx);
    });
    const focusedEl = items[this.labFocusIdx];
    focusedEl?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  adjustLabElement(delta) {
    const items = this.getLabFocusables();
    const el = items[this.labFocusIdx];
    if (!el) return false;

    if (el.tagName === 'SELECT') {
      const len = el.options.length;
      el.selectedIndex = ((el.selectedIndex + delta) % len + len) % len;
      this.audio.playClick();
      return true;
    }

    if (el.tagName === 'INPUT' && el.type === 'number') {
      const step = parseFloat(el.step) || 1;
      const min = el.min !== '' ? parseFloat(el.min) : -Infinity;
      const max = el.max !== '' ? parseFloat(el.max) : Infinity;
      const cur = parseFloat(el.value) || 0;
      const next = Math.min(max, Math.max(min, Math.round((cur + delta * step) * 100) / 100));
      el.value = String(next);
      this.audio.playClick();
      return true;
    }

    return false;
  }

  clearFocusRings() {
    document.querySelectorAll('.gp-focused').forEach((el) => {
      if (el.id !== 'btnHeroStart') {
        el.classList.remove('gp-focused');
      }
    });
  }

  renderPresetCards() {
    this.presetGrid.innerHTML = PRESETS.map(
      (p, idx) => `
        <button class="preset-card" data-preset-idx="${idx}" type="button">
          <div class="preset-card-title" data-preset-title="${idx}"></div>
          <div class="preset-card-sub" data-preset-sub="${idx}"></div>
        </button>
      `
    ).join('');

    PRESETS.forEach((p, idx) => {
      const titleEl = this.presetGrid.querySelector(`[data-preset-title="${idx}"]`);
      const subEl = this.presetGrid.querySelector(`[data-preset-sub="${idx}"]`);
      this.renderMixed(titleEl, p.name);
      this.renderMixed(
        subEl,
        `$${p.walls.length}$ walls $\\cdot$ $${p.walls[0]} \\to ${p.walls[p.walls.length - 1]}$`
      );
    });

    this.presetGrid.querySelectorAll('.preset-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-preset-idx'), 10);
        this.audio.playClick();
        this.applyPreset(idx, true);
        this.closeLab(true);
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
    document.getElementById('leftTarget').value = this.activeConfig.left.target || 'count';
    document.getElementById('leftRuleType').value = this.activeConfig.left.ruleType;
    document.getElementById('leftRuleValue').value = this.activeConfig.left.value;
    document.getElementById('leftStartValue').value = this.activeConfig.left.startValue;
    document.getElementById('leftColorKey').value = this.activeConfig.left.colorKey;

    document.getElementById('rightTarget').value = this.activeConfig.right.target || 'count';
    document.getElementById('rightRuleType').value = this.activeConfig.right.ruleType;
    document.getElementById('rightRuleValue').value = this.activeConfig.right.value;
    document.getElementById('rightStartValue').value = this.activeConfig.right.startValue;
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

    const leftTarget = document.getElementById('leftTarget').value;
    const leftStart = Math.round(clamp(document.getElementById('leftStartValue').value, 1, 100, 1));
    const rightTarget = document.getElementById('rightTarget').value;
    const rightStart = Math.round(clamp(document.getElementById('rightStartValue').value, 1, 100, 12));

    this.activeConfig = {
      id: 'custom-lab',
      name: 'Custom Math vs Math',
      badge: 'CUSTOM LAB',
      subtitleMixed: `CUSTOM $\\bullet$ $${wallCount}$ walls ($H_0 = ${baseHp},\\, r = ${ratio.toFixed(2)}$)`,
      walls: generateWallLadder(wallCount, baseHp, ratio),
      left: {
        target: leftTarget,
        ruleType: document.getElementById('leftRuleType').value,
        value: Math.round(clamp(document.getElementById('leftRuleValue').value, 1, 30, 3)),
        startValue: leftStart,
        ballCount: leftTarget === 'power' ? 1 : leftStart,
        colorKey: document.getElementById('leftColorKey').value,
      },
      right: {
        target: rightTarget,
        ruleType: document.getElementById('rightRuleType').value,
        value: Math.round(clamp(document.getElementById('rightRuleValue').value, 1, 30, 2)),
        startValue: rightStart,
        ballCount: rightTarget === 'power' ? 1 : rightStart,
        colorKey: document.getElementById('rightColorKey').value,
      },
      note: '',
    };

    this.audio.playClick();
    this.closeLab(true);
    this.loadActiveConfig(true);
  }

  /* ========================================================================
     EVENTS & FULL CONTROLLER LOOP
     ======================================================================== */

  bindEvents() {
    this.btnStartPause.addEventListener('click', () => this.toggleStartPause());
    this.btnHeroStart.addEventListener('click', () => this.startRace());
    this.btnReset.addEventListener('click', () => this.resetRace());
    this.btnSpeed.addEventListener('click', () => this.cycleSpeed(1));
    this.btnPresetCycle.addEventListener('click', () => {
      this.audio.playClick();
      this.applyPreset(this.presetIndex + 1, false);
    });
    this.btnCustomize.addEventListener('click', () => this.openLab());
    this.btnAudio.addEventListener('click', () => this.toggleAudio());
    this.btnPauseMenu.addEventListener('click', () => this.openPauseMenu());

    // Pause Modal Buttons
    document.getElementById('btnClosePause').addEventListener('click', () => this.closePauseMenu(true));
    document.getElementById('btnPauseResume').addEventListener('click', () => {
      this.closePauseMenu(true);
      if (this.sim.state === 'idle') this.startRace();
    });
    document.getElementById('btnPausePreset').addEventListener('click', () => {
      this.audio.playClick();
      this.applyPreset(this.presetIndex + 1, false);
    });
    document.getElementById('btnPauseSpeed').addEventListener('click', () => this.cycleSpeed(1));
    document.getElementById('btnPauseCollisions').addEventListener('click', () => this.toggleCollisions());
    document.getElementById('btnPauseAudio').addEventListener('click', () => this.toggleAudio());
    document.getElementById('btnPauseLab').addEventListener('click', () => this.openLab());
    document.getElementById('btnPauseRestart').addEventListener('click', () => {
      this.closePauseMenu(false);
      this.resetRace();
      this.startRace();
    });

    this.pauseModal.addEventListener('click', (e) => {
      if (e.target === this.pauseModal) this.closePauseMenu(true);
    });

    // Lab Modal Buttons
    document.getElementById('btnCloseLab').addEventListener('click', () => this.closeLab());
    document.getElementById('btnCancelLab').addEventListener('click', () => this.closeLab());
    document.getElementById('btnApplyCustom').addEventListener('click', () => this.applyCustomLab());

    this.labModal.addEventListener('click', (e) => {
      if (e.target === this.labModal) this.closeLab();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.isPauseOpen()) {
        const items = this.getPauseItems();
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          this.closePauseMenu(true);
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          this.pauseFocusIdx--;
          this.applyPauseFocus();
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          this.pauseFocusIdx++;
          this.applyPauseFocus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const delta = e.key === 'ArrowRight' ? 1 : -1;
          const focused = items[this.pauseFocusIdx];
          if (focused?.id === 'btnPauseSpeed') this.cycleSpeed(delta);
          else if (focused?.id === 'btnPauseCollisions') this.toggleCollisions();
          else this.applyPreset(this.presetIndex + delta, false);
        } else if (e.key === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          items[this.pauseFocusIdx]?.click();
        }
        return;
      }

      if (this.isLabOpen()) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeLab();
        }
        return;
      }

      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        this.openPauseMenu();
      } else if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        this.toggleStartPause();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.resetRace();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        this.cycleSpeed(1);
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
    gamepad.onConnect = () => {
      updateStatus(true);
      gamepad.triggerHaptic(55, 0.3, 0.3);
    };
    gamepad.onDisconnect = () => updateStatus(false);
  }

  _readDirectionEdge(now) {
    const lx = gamepad.axes.leftX;
    const ly = gamepad.axes.leftY;
    let dir = null;

    if (gamepad.buttons.dpadUp || ly < -0.55) dir = 'up';
    else if (gamepad.buttons.dpadDown || ly > 0.55) dir = 'down';
    else if (gamepad.buttons.dpadLeft || lx < -0.55) dir = 'left';
    else if (gamepad.buttons.dpadRight || lx > 0.55) dir = 'right';

    if (!dir) {
      this.lastDir = null;
      this.nextDirAt = 0;
      return null;
    }

    if (dir !== this.lastDir) {
      this.lastDir = dir;
      this.nextDirAt = now + 260;
      return dir;
    }

    if (now >= this.nextDirAt) {
      this.nextDirAt = now + 125;
      return dir;
    }

    return null;
  }

  pollGamepad(now) {
    if (!gamepad.poll()) return;

    if (!this.gpStatus.classList.contains('connected')) {
      this.gpStatus.classList.add('connected');
      this.gpLabel.textContent = gamepad.getControllerType();
    }

    const dir = this._readDirectionEdge(now);

    if (this.isPauseOpen()) {
      const items = this.getPauseItems();
      if (gamepad.isJustPressed('circle') || gamepad.isJustPressed('start')) {
        gamepad.triggerHaptic(35, 0.2, 0.2);
        this.closePauseMenu(true);
        return;
      }
      if (dir === 'up' || dir === 'down') {
        this.pauseFocusIdx += dir === 'down' ? 1 : -1;
        this.applyPauseFocus();
        this.audio.playClick();
        gamepad.triggerHaptic(22, 0.14, 0.14);
      } else if (dir === 'left' || dir === 'right') {
        const delta = dir === 'right' ? 1 : -1;
        const focused = items[this.pauseFocusIdx];
        if (focused?.id === 'btnPauseSpeed') {
          this.cycleSpeed(delta);
        } else if (focused?.id === 'btnPauseCollisions') {
          this.toggleCollisions();
        } else {
          this.applyPreset(this.presetIndex + delta, false);
        }
        gamepad.triggerHaptic(28, 0.2, 0.2);
      }
      if (gamepad.isJustPressed('l1') || gamepad.isJustPressed('r1')) {
        this.applyPreset(this.presetIndex + (gamepad.isJustPressed('r1') ? 1 : -1), false);
        gamepad.triggerHaptic(28, 0.2, 0.2);
      }
      if (gamepad.isJustPressed('select')) {
        this.toggleAudio();
      }
      if (gamepad.isJustPressed('cross')) {
        gamepad.triggerHaptic(45, 0.35, 0.35);
        items[this.pauseFocusIdx]?.click();
      }
      return;
    }

    if (this.isLabOpen()) {
      const items = this.getLabFocusables();
      if (gamepad.isJustPressed('circle')) {
        gamepad.triggerHaptic(35, 0.2, 0.2);
        this.closeLab();
        return;
      }
      if (gamepad.isJustPressed('start')) {
        this.openPauseMenu();
        return;
      }
      if (dir === 'up' || dir === 'down') {
        this.labFocusIdx += dir === 'down' ? 1 : -1;
        this.applyLabFocus();
        this.audio.playClick();
        gamepad.triggerHaptic(22, 0.14, 0.14);
      } else if (dir === 'left' || dir === 'right') {
        const delta = dir === 'right' ? 1 : -1;
        if (!this.adjustLabElement(delta)) {
          this.labFocusIdx += delta;
          this.applyLabFocus();
          this.audio.playClick();
        }
        gamepad.triggerHaptic(24, 0.16, 0.16);
      }
      if (gamepad.isJustPressed('l1') || gamepad.isJustPressed('r1')) {
        this.adjustLabElement(gamepad.isJustPressed('r1') ? 1 : -1);
      }
      if (gamepad.isJustPressed('cross')) {
        const el = items[this.labFocusIdx];
        if (el) {
          gamepad.triggerHaptic(45, 0.35, 0.35);
          if (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && el.type === 'number')) {
            this.adjustLabElement(1);
          } else {
            el.click();
          }
        }
      }
      return;
    }

    if (gamepad.isJustPressed('start')) {
      gamepad.triggerHaptic(40, 0.25, 0.25);
      this.openPauseMenu();
      return;
    }

    if (gamepad.isJustPressed('cross')) {
      gamepad.triggerHaptic(55, 0.45, 0.45);
      this.toggleStartPause();
    }
    if (gamepad.isJustPressed('square')) {
      gamepad.triggerHaptic(40, 0.3, 0.3);
      this.resetRace();
    }
    if (gamepad.isJustPressed('triangle')) {
      gamepad.triggerHaptic(40, 0.25, 0.25);
      this.openLab();
    }
    if (gamepad.isJustPressed('circle')) {
      gamepad.triggerHaptic(35, 0.22, 0.22);
      if (this.sim.state === 'idle') {
        this.openPauseMenu();
      } else {
        this.resetRace();
      }
    }
    if (gamepad.isJustPressed('l1') || dir === 'left') {
      gamepad.triggerHaptic(28, 0.18, 0.18);
      this.applyPreset(this.presetIndex - 1, false);
    }
    if (gamepad.isJustPressed('r1') || dir === 'right') {
      gamepad.triggerHaptic(28, 0.18, 0.18);
      this.applyPreset(this.presetIndex + 1, false);
    }
    if (gamepad.isJustPressed('l2')) {
      gamepad.triggerHaptic(28, 0.18, 0.18);
      this.cycleSpeed(-1);
    }
    if (gamepad.isJustPressed('r2')) {
      gamepad.triggerHaptic(28, 0.18, 0.18);
      this.cycleSpeed(1);
    }
    if (gamepad.isJustPressed('select')) {
      this.toggleAudio();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ExponentialDuelApp();
});
