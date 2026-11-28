/**
 * Functions Prism Quest — Main Game Loop, Modals, Comprehensive Notebook & HUD Orchestrator
 */

(function() {
  const app = {
    mode: 'start', // 'start' | 'play' | 'pause' | 'notebook' | 'gate' | 'victory'
    returnModeAfterNotebook: 'play',
    selectedLevelIdx: 0,
    pedagogicalGateEnabled: true,
    activeNotebookTab: 'limits',
    labVisualType: 'branches_tree',
    labSliderVal: 2,
    clearedLevels: new Set(),
    bestRun: null,
    toastTimer: 0,
    titleBurstTimer: 0.25,
    titleTime: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem('prismQuestBest') || 'null');
    if (Array.isArray(saved) && saved[0] > 0 && saved[1] >= 0) app.bestRun = saved;
    const clr = JSON.parse(localStorage.getItem('prismQuestCleared') || '[]');
    if (Array.isArray(clr)) clr.forEach(id => app.clearedLevels.add(id));
  } catch (e) {}

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const modals = {
    start: document.getElementById('startModal'),
    gate: document.getElementById('gatePuzzleModal'),
    notebook: document.getElementById('notebookModal'),
    pause: document.getElementById('pauseModal'),
    victory: document.getElementById('victoryModal')
  };

  function showOnlyModal(name) {
    Object.entries(modals).forEach(([k, el]) => el && el.classList.toggle('hidden', k !== name));
    window.PrismAudio?.setDucked?.(!!name);
  }

  function formatTime(t) {
    const tenths = Math.floor(Math.max(0, t) * 10);
    const min = Math.floor(tenths / 600);
    const sec = ((tenths % 600) / 10).toFixed(1);
    return min + ':' + (sec.length < 4 ? '0' : '') + sec;
  }

  function renderMixed(el, txt) {
    if (!el) return;
    if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, txt);
    else el.textContent = txt;
  }

  function showToast(msg, duration = 3.2) {
    const el = document.getElementById('worldToast');
    if (!el) return;
    renderMixed(el, msg);
    el.classList.add('visible');
    app.toastTimer = duration;
  }

  const engine = window.createPrismEngine({
    onCrystalCollected(colorKey, allUnlocked) {
      const info = window.PRISM_COLORS[colorKey];
      if (info) {
        showToast(allUnlocked
          ? `${info.toast} — 🚪 باب المرحلة مفتوح!`
          : info.toast, 3.6);
      }
      refreshHUD();
    },
    onLevelReset() {
      refreshHUD();
    },
    onDoorReached(idx) {
      app.clearedLevels.add(idx + 1);
      try { localStorage.setItem('prismQuestCleared', JSON.stringify(Array.from(app.clearedLevels))); } catch (e) {}

      if (app.pedagogicalGateEnabled && window.PRISM_LEVEL_CHALLENGES[idx + 1]) {
        openGateChallenge(idx + 1);
      } else {
        engine.complete = true;
        engine.completeTimer = 0.85;
      }
    },
    onLevelFinished(idx) {
      if (idx + 1 < window.PRISM_LEVELS.length) {
        startLevel(idx + 1, false);
      } else {
        openVictoryModal();
      }
    }
  });

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(canvas.width / engine.GAME_W, 0, 0, canvas.height / engine.GAME_H, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // ==================== START SCREEN & SPECTRUM STRIP ====================
  function buildStartUI() {
    const strip = document.getElementById('prismLegendStrip');
    if (strip) {
      strip.innerHTML = '';
      for (const k of ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet']) {
        const info = window.PRISM_COLORS[k];
        const pill = document.createElement('div');
        pill.className = 'prism-mini-pill';
        pill.style.borderColor = info.color;
        const strong = document.createElement('strong');
        strong.style.color = info.highlight;
        renderMixed(strong, info.title);
        const sym = document.createElement('span');
        sym.className = 'math-ltr';
        if (window.MathKaTeX?.renderLatex) window.MathKaTeX.renderLatex(sym, info.shortSymbol, false);
        else sym.textContent = info.shortSymbol;
        pill.appendChild(strong);
        pill.appendChild(sym);
        strip.appendChild(pill);
      }
    }

    const grid = document.getElementById('worldGrid');
    if (grid) {
      grid.innerHTML = '';
      window.PRISM_LEVELS.forEach((lvl, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'world-card' + (idx === app.selectedLevelIdx ? ' selected' : '');
        const cleared = app.clearedLevels.has(lvl.id);
        const top = document.createElement('div');
        top.className = 'world-card-top';
        const titleEl = document.createElement('span');
        titleEl.className = 'world-card-title';
        renderMixed(titleEl, `${cleared ? '✅ ' : ''}${lvl.title}`);
        const badgeEl = document.createElement('span');
        badgeEl.className = 'world-card-badge';
        badgeEl.textContent = lvl.badge;
        top.appendChild(titleEl);
        top.appendChild(badgeEl);

        const subEl = document.createElement('div');
        subEl.className = 'world-card-sub';
        renderMixed(subEl, lvl.subtitle);

        const dotsEl = document.createElement('div');
        dotsEl.className = 'world-card-dots';
        lvl.colors.forEach(c => {
          const d = document.createElement('span');
          d.className = 'mini-dot';
          d.style.background = window.PRISM_COLORS[c].color;
          dotsEl.appendChild(d);
        });

        card.appendChild(top);
        card.appendChild(subEl);
        card.appendChild(dotsEl);
        card.addEventListener('click', () => {
          window.PrismAudio?.init?.();
          window.PrismAudio?.play('uiTick');
          app.selectedLevelIdx = idx;
          startLevel(idx, true);
        });
        grid.appendChild(card);
      });
    }

    const bestRow = document.getElementById('startBestRow');
    if (bestRow) {
      renderMixed(bestRow, app.bestRun
        ? `🏆 أفضل جولة كاملة: $${formatTime(app.bestRun[0])}$ | السقوطات: $${app.bestRun[1]}$`
        : '💡 النصيحة: اقفز على الجدران بـ $Space / \\times$ وتسلّح بقواعد $C^0 \\to f^{-1} \\to (C_f)$!');
    }

    const startLbl = document.getElementById('btnStartLabel');
    if (startLbl) startLbl.textContent = `ابدأ المرحلة ${app.selectedLevelIdx + 1}`;
  }

  window.selectPrismLevelOffset = function(delta) {
    app.selectedLevelIdx = (app.selectedLevelIdx + delta + window.PRISM_LEVELS.length) % window.PRISM_LEVELS.length;
    buildStartUI();
    window.PrismInput.startFocusIdx = app.selectedLevelIdx;
    window.applyStartFocus();
    window.PrismAudio?.play('uiTick');
  };

  function startLevel(idx, resetRunStats = false) {
    app.selectedLevelIdx = idx;
    if (resetRunStats) {
      engine.runTimer = 0;
      engine.deathCount = 0;
    }
    engine.loadLevel(idx);
    app.mode = 'play';
    showOnlyModal(null);
    refreshHUD();
    const def = window.PRISM_LEVELS[idx];
    showToast(`${def.title} — ${def.subtitle}`, 3.2);
  }

  window.quickRestartPrismLevel = function() {
    window.PrismAudio?.play('uiTick');
    engine.loadLevel(engine.currentIndex);
    refreshHUD();
    showToast('🔄 تمت إعادة المرحلة!', 1.6);
  };

  window.switchPrismLevelDelta = function(delta) {
    const next = (engine.currentIndex + delta + window.PRISM_LEVELS.length) % window.PRISM_LEVELS.length;
    startLevel(next, false);
  };

  window.showCurrentObjectiveToast = function() {
    const nextColor = engine.requiredColors.find(c => !engine.unlocked[c]);
    if (nextColor) {
      const info = window.PRISM_COLORS[nextColor];
      showToast(`🎯 التالي: **${info.title}** — التقط البلورة الملوّنة!`, 2.6);
    } else {
      showToast('🚪 جميع البلورات مفعّلة! اتجه إلى الباب المفتوح!', 2.6);
    }
  };

  // ==================== HUD REFRESH ====================
  function refreshHUD() {
    const def = window.PRISM_LEVELS[engine.currentIndex];
    const pill = document.getElementById('hudLevelPill');
    if (pill && def) renderMixed(pill, def.title);

    const specBar = document.getElementById('hudSpectrumBar');
    if (specBar && def) {
      const wantKey = def.colors.join(',');
      if (specBar.dataset.colors !== wantKey) {
        specBar.dataset.colors = wantKey;
        specBar.innerHTML = '';
        def.colors.forEach(c => {
          const dot = document.createElement('span');
          dot.className = 'spec-dot';
          dot.dataset.color = c;
          dot.style.background = window.PRISM_COLORS[c].color;
          dot.title = window.PRISM_COLORS[c].title.replace(/\$/g, '');
          dot.textContent = c[0].toUpperCase();
          specBar.appendChild(dot);
        });
      }
      specBar.querySelectorAll('.spec-dot').forEach(dot => {
        const unlocked = engine.unlocked[dot.dataset.color];
        dot.classList.toggle('unlocked', !!unlocked);
        dot.style.boxShadow = unlocked ? `0 0 12px ${window.PRISM_COLORS[dot.dataset.color].color}` : 'none';
      });
    }

    const nextC = engine.requiredColors.find(c => !engine.unlocked[c]);
    const objEl = document.getElementById('hudObjectiveMath');
    if (objEl) {
      if (nextC) {
        renderMixed(objEl, `المطلوب: ${window.PRISM_COLORS[nextC].title}`);
      } else {
        renderMixed(objEl, '🚪 اتجه إلى باب $(C_f)$!');
      }
    }
  }

  function updateDynamicHUD() {
    const tEl = document.getElementById('hudTime');
    const dEl = document.getElementById('hudDeaths');
    if (tEl) tEl.textContent = formatTime(engine.runTimer);
    if (dEl) dEl.textContent = String(engine.deathCount);

    const sprintEl = document.getElementById('sprintBanner');
    if (sprintEl) {
      const activeSprint = engine.unlocked.violet && !engine.failed && !engine.complete && app.mode === 'play';
      sprintEl.classList.toggle('hidden', !activeSprint);
      if (activeSprint) {
        sprintEl.classList.toggle('urgent', engine.violetTimer <= 3);
        const tv = document.getElementById('sprintTimeVal');
        const fill = document.getElementById('sprintFill');
        if (tv) tv.textContent = engine.violetTimer.toFixed(1) + 's';
        if (fill) fill.style.width = `${Math.max(0, Math.min(100, (engine.violetTimer / engine.VIOLET_EXPLOSION_TIME) * 100))}%`;
      }
    }
  }

  // ==================== GATE EXAM CHALLENGE ====================
  let currentGateChallenge = null;
  let gateSolved = false;

  function openGateChallenge(levelNum) {
    currentGateChallenge = window.PRISM_LEVEL_CHALLENGES[levelNum];
    if (!currentGateChallenge) return;
    gateSolved = false;
    app.mode = 'gate';
    window.lockPrismInput(240);
    window.PrismInput.gateFocusIdx = 0;

    document.getElementById('gateWorldBadge').textContent = currentGateChallenge.badge;
    renderMixed(document.getElementById('gatePrompt'), currentGateChallenge.prompt);
    document.getElementById('gateHintBox').classList.add('hidden');
    document.getElementById('gateFeedbackBox').classList.add('hidden');

    const sliderRow = document.getElementById('gateSliderRow');
    const slider = document.getElementById('gateSlider');
    let sliderVal = currentGateChallenge.sliderDefault ?? 2;
    if (currentGateChallenge.hasSlider) {
      sliderRow.classList.remove('hidden');
      slider.min = String(currentGateChallenge.sliderMin ?? 0);
      slider.max = String(currentGateChallenge.sliderMax ?? 5);
      slider.value = String(sliderVal);
      document.getElementById('gateSliderLabel').textContent = currentGateChallenge.sliderLabel || 'معاينة:';
      const valSpan = document.getElementById('gateSliderVal');
      const syncSlider = () => {
        const v = Number(slider.value);
        renderMixed(valSpan, `$n = ${v}$`);
        window.drawPrismMathDiagram(document.getElementById('gateCanvas'), currentGateChallenge.diagram, v);
      };
      slider.oninput = syncSlider;
      syncSlider();
    } else {
      sliderRow.classList.add('hidden');
      window.drawPrismMathDiagram(document.getElementById('gateCanvas'), currentGateChallenge.diagram, sliderVal);
    }

    currentGateChallenge.options.forEach((optText, i) => {
      const btn = document.getElementById(`gateOpt${i}`);
      btn.classList.remove('wrong', 'correct');
      renderMixed(btn.querySelector('.opt-label'), optText);
    });

    showOnlyModal('gate');
    window.applyGateFocus();
  }

  window.submitPrismGateAnswer = function(idx) {
    if (app.mode !== 'gate' || !currentGateChallenge || gateSolved) return;
    const btn = document.getElementById(`gateOpt${idx}`);
    const fb = document.getElementById('gateFeedbackBox');
    fb.classList.remove('hidden', 'ok', 'err');

    if (idx === currentGateChallenge.correctIndex) {
      gateSolved = true;
      btn.classList.add('correct');
      fb.classList.add('ok');
      renderMixed(fb, `✅ ${currentGateChallenge.successMsg}`);
      window.PrismAudio?.play('complete');
      window.triggerPrismHaptic(90, 0.5, 0.8);
      setTimeout(() => {
        if (app.mode !== 'gate') return;
        showOnlyModal(null);
        app.mode = 'play';
        engine.complete = true;
        engine.completeTimer = 0.85;
      }, 1150);
    } else {
      btn.classList.add('wrong');
      fb.classList.add('err');
      renderMixed(fb, `❌ ليست هذه! راجع التلميح: ${currentGateChallenge.hint}`);
      window.PrismAudio?.play('error');
      window.triggerPrismHaptic(60, 0.5, 0.4);
    }
  };

  window.togglePrismGateHint = function() {
    if (!currentGateChallenge) return;
    const hBox = document.getElementById('gateHintBox');
    hBox.classList.toggle('hidden');
    if (!hBox.classList.contains('hidden')) {
      renderMixed(hBox, `💡 ${currentGateChallenge.hint}`);
      window.PrismAudio?.play('uiTick');
    }
  };

  window.skipPrismGate = function() {
    if (app.mode !== 'gate') return;
    showOnlyModal(null);
    app.mode = 'play';
    engine.complete = true;
    engine.completeTimer = 0.45;
  };

  // ==================== COMPREHENSIVE STUDY NOTEBOOK (1..38) ====================
  const LAB_MODES = [
    { id: 'branches_tree', label: 'شجرة الفروع اللانهائية', desc: 'تصفح الفروع الأربعة ($//(Ox)$، $//(Oy)$، $//y=ax$، والمقارب المائل) عبر المنزلق!' },
    { id: 'tvi_bisection', label: 'التنصيف و TVI', desc: 'تضييق مجال الجذر $\\alpha$ عند كل خطوة $n$ بسعة $\\frac{b-a}{2^n}$!' },
    { id: 'half_tangents', label: 'نصف مماس عمودي ↑', desc: 'عند $f\'_d(x_0)=+\\infty$: نصف مماس عمودي نحو الأعلى، وبـ $f\'_g=-\\infty$ كذلك!' },
    { id: 'inverse_mirror', label: 'التماثل $y=x$ و $f^{-1}$', desc: 'المنحنى $(C_{f^{-1}})$ نظير $(C_f)$ بالنسبة للمنصف الأول $y=x$ والميل مقلوب!' },
    { id: 'convexity_g', label: 'التقعر $f\'\'$ والانعطاف', desc: 'تغيّر إشارة $f\'\'$ يحدد نقطة الانعطاف $I(x_0, f(x_0))$ حيث يخترق المماس المنحنى!' }
  ];

  function renderNotebookContent() {
    const container = document.getElementById('notebookContent');
    if (!container) return;
    container.innerHTML = '';

    document.querySelectorAll('#notebookTabs .nb-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === app.activeNotebookTab);
    });

    const items = window.PRISM_NOTEBOOK[app.activeNotebookTab] || [];
    items.forEach(item => {
      if (item.isLab) {
        const box = document.createElement('div');
        box.className = 'lab-box';
        const curLab = LAB_MODES.find(m => m.id === app.labVisualType) || LAB_MODES[0];
        box.innerHTML = `
          <h3 style="margin:0 0 8px;color:#fde68a;">${item.title}</h3>
          <div class="lab-controls">
            ${LAB_MODES.map(m => `<button type="button" class="arcade-btn nb-tab ${m.id === app.labVisualType ? 'active' : ''}" data-lab="${m.id}">${m.label}</button>`).join('')}
          </div>
          <canvas id="nbLabCanvas" width="480" height="175"></canvas>
          <div class="gate-slider-row" style="margin-top:4px;">
            <label for="nbLabSlider">متغيّر المعاينة [◀ ▶]:</label>
            <input type="range" id="nbLabSlider" min="0" max="5" value="${app.labSliderVal}" />
            <span class="math-ltr" id="nbLabSliderVal">$k = ${app.labSliderVal}$</span>
          </div>
          <p class="nb-body" id="nbLabDesc" style="margin:6px 0 0;"></p>
        `;
        container.appendChild(box);

        box.querySelectorAll('[data-lab]').forEach(b => {
          b.addEventListener('click', () => {
            app.labVisualType = b.dataset.lab;
            window.PrismAudio?.play('uiTick');
            renderNotebookContent();
          });
        });

        const canvasLab = box.querySelector('#nbLabCanvas');
        const slider = box.querySelector('#nbLabSlider');
        const valEl = box.querySelector('#nbLabSliderVal');
        const descEl = box.querySelector('#nbLabDesc');
        renderMixed(descEl, curLab.desc);

        const drawLab = () => {
          app.labSliderVal = Number(slider.value);
          renderMixed(valEl, `$k = ${app.labSliderVal}$`);
          window.drawPrismMathDiagram(canvasLab, app.labVisualType, app.labSliderVal);
        };
        slider.addEventListener('input', drawLab);
        drawLab();
        return;
      }

      const sec = document.createElement('article');
      sec.className = 'nb-section';
      const h3 = document.createElement('h3');
      renderMixed(h3, item.title);
      const body = document.createElement('div');
      body.className = 'nb-body';
      renderMixed(body, item.body);
      sec.appendChild(h3);
      sec.appendChild(body);
      if (item.formula) {
        const fBox = document.createElement('div');
        fBox.className = 'nb-formula';
        renderMixed(fBox, item.formula);
        sec.appendChild(fBox);
      }
      container.appendChild(sec);
    });
    container.scrollTop = 0;
  }

  window.cyclePrismLabMode = function() {
    const idx = LAB_MODES.findIndex(m => m.id === app.labVisualType);
    app.labVisualType = LAB_MODES[(idx + 1) % LAB_MODES.length].id;
    window.PrismAudio?.play('uiTick');
    renderNotebookContent();
  };

  window.openPrismNotebook = function() {
    if (app.mode === 'notebook') return;
    app.returnModeAfterNotebook = (app.mode === 'play') ? 'play' : app.mode;
    app.mode = 'notebook';
    window.lockPrismInput(200);
    renderNotebookContent();
    showOnlyModal('notebook');
    window.PrismAudio?.play('uiTick');
  };

  window.closePrismNotebook = function() {
    if (app.mode !== 'notebook') return;
    window.lockPrismInput(200);
    app.mode = app.returnModeAfterNotebook || 'play';
    showOnlyModal(app.mode === 'play' ? null : app.mode);
    window.PrismAudio?.play('uiTick');
  };

  window.cyclePrismNotebookTab = function(delta) {
    const order = ['limits', 'continuity', 'derivation', 'curve_study', 'lab_exam'];
    const i = order.indexOf(app.activeNotebookTab);
    app.activeNotebookTab = order[(i + delta + order.length) % order.length];
    window.PrismAudio?.play('uiTick');
    renderNotebookContent();
  };

  // ==================== PAUSE MENU ====================
  function syncPauseLabels() {
    const modeBtn = document.getElementById('btnPauseMode');
    if (modeBtn) {
      renderMixed(modeBtn, app.pedagogicalGateEnabled
        ? '🎓 تحدّي الوطني عند الباب: مفعل ($20/20$)'
        : '⚡ وضع السرعة ($\\text{Speedrun}$): عبور مباشر');
    }
    const modeStart = document.getElementById('btnToggleModeStart');
    if (modeStart) {
      renderMixed(modeStart, app.pedagogicalGateEnabled
        ? '🎓 الوضع: بيداغوجي + تحدّي الباب'
        : '⚡ الوضع: سباق سرعة ($\\text{Speedrun}$)');
    }
    const audioBtn = document.getElementById('btnPauseAudio');
    const topAudioBtn = document.getElementById('btnToggleAudio');
    const muted = window.PrismAudio?.isMuted?.();
    if (audioBtn) audioBtn.textContent = muted ? '🔇 المؤثرات والصوت: مكتوم [Select / M]' : '🔊 المؤثرات والصوت: مفعل [Select / M]';
    if (topAudioBtn) topAudioBtn.textContent = muted ? '🔇' : '🔊';

    const musicBtn = document.getElementById('btnPauseMusic');
    if (musicBtn) musicBtn.textContent = window.PrismAudio?.isMusicEnabled?.() ? '🎵 الموسيقى التوليدية: مفعلة' : '🎵 الموسيقى التوليدية: موقفة';
  }

  window.openPrismPause = function() {
    if (app.mode === 'pause') return;
    app.mode = 'pause';
    window.lockPrismInput(200);
    window.PrismInput.pauseFocusIdx = 0;
    syncPauseLabels();
    showOnlyModal('pause');
    window.applyPauseFocus();
    window.PrismAudio?.play('uiTick');
  };

  window.resumePrismPause = function() {
    if (app.mode !== 'pause') return;
    window.lockPrismInput(200);
    app.mode = 'play';
    showOnlyModal(null);
    window.PrismAudio?.play('uiTick');
  };

  // ==================== VICTORY MODAL ====================
  function openVictoryModal() {
    app.mode = 'victory';
    window.lockPrismInput(240);
    if (!app.bestRun || engine.runTimer < app.bestRun[0]) {
      app.bestRun = [engine.runTimer, engine.deathCount];
      try { localStorage.setItem('prismQuestBest', JSON.stringify(app.bestRun)); } catch (e) {}
    }
    document.getElementById('vRunTime').textContent = formatTime(engine.runTimer);
    document.getElementById('vDeaths').textContent = String(engine.deathCount);
    document.getElementById('vBest').textContent = formatTime(app.bestRun[0]);
    renderMixed(document.getElementById('victorySubtitle'),
      'أتقنت جميع قوانين **دراسة الدوال** ($1\\to 38$): النهايات والمرافق، الاتصال و $TVI$، أنصاف المماسات، التقابل $f^{-1}$، التقعر $f\'\'$، والفروع اللانهائية!');
    showOnlyModal('victory');
    window.PrismInput.victoryFocusIdx = 0;
    window.applyVictoryFocus();
  }

  // ==================== EVENT BINDINGS ====================
  document.getElementById('btnStartAdventure')?.addEventListener('click', () => {
    window.PrismAudio?.init?.();
    startLevel(app.selectedLevelIdx, true);
  });
  document.getElementById('btnOpenNotebookFromStart')?.addEventListener('click', () => {
    window.PrismAudio?.init?.();
    window.openPrismNotebook();
  });
  document.getElementById('btnToggleModeStart')?.addEventListener('click', () => {
    app.pedagogicalGateEnabled = !app.pedagogicalGateEnabled;
    syncPauseLabels();
    window.PrismAudio?.play('uiTick');
  });

  document.getElementById('btnOpenNotebook')?.addEventListener('click', () => {
    window.PrismAudio?.init?.();
    window.openPrismNotebook();
  });
  document.getElementById('btnLevelMenu')?.addEventListener('click', () => {
    app.mode = 'start';
    buildStartUI();
    showOnlyModal('start');
    window.PrismInput.startFocusIdx = app.selectedLevelIdx;
    window.applyStartFocus();
  });
  document.getElementById('btnQuickRestart')?.addEventListener('click', () => window.quickRestartPrismLevel());
  document.getElementById('btnToggleAudio')?.addEventListener('click', () => {
    window.PrismAudio?.init?.();
    window.PrismAudio?.toggleMute?.();
    syncPauseLabels();
  });
  document.getElementById('btnTogglePause')?.addEventListener('click', () => {
    if (app.mode === 'pause') window.resumePrismPause();
    else if (app.mode === 'play') window.openPrismPause();
  });

  document.getElementById('btnPauseResume')?.addEventListener('click', () => window.resumePrismPause());
  document.getElementById('btnPauseRestart')?.addEventListener('click', () => {
    showOnlyModal(null);
    app.mode = 'play';
    window.quickRestartPrismLevel();
  });
  document.getElementById('btnPauseNotebook')?.addEventListener('click', () => window.openPrismNotebook());
  document.getElementById('btnPauseLevels')?.addEventListener('click', () => {
    app.mode = 'start';
    buildStartUI();
    showOnlyModal('start');
    window.applyStartFocus();
  });
  document.getElementById('btnPauseMode')?.addEventListener('click', () => {
    app.pedagogicalGateEnabled = !app.pedagogicalGateEnabled;
    syncPauseLabels();
    window.PrismAudio?.play('uiTick');
  });
  document.getElementById('btnPauseMusic')?.addEventListener('click', () => {
    window.PrismAudio?.init?.();
    window.PrismAudio?.toggleMusic?.();
    syncPauseLabels();
  });
  document.getElementById('btnPauseAudio')?.addEventListener('click', () => {
    window.PrismAudio?.init?.();
    window.PrismAudio?.toggleMute?.();
    syncPauseLabels();
  });

  document.getElementById('btnCloseNotebook')?.addEventListener('click', () => window.closePrismNotebook());
  document.getElementById('btnReturnFromNotebook')?.addEventListener('click', () => window.closePrismNotebook());
  document.querySelectorAll('#notebookTabs .nb-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      app.activeNotebookTab = btn.dataset.tab;
      window.PrismAudio?.play('uiTick');
      renderNotebookContent();
    });
  });

  for (let i = 0; i < 4; i++) {
    document.getElementById(`gateOpt${i}`)?.addEventListener('click', () => window.submitPrismGateAnswer(i));
  }
  document.getElementById('btnGateHint')?.addEventListener('click', () => window.togglePrismGateHint());
  document.getElementById('btnGateSkip')?.addEventListener('click', () => window.skipPrismGate());

  document.getElementById('btnReplayRun')?.addEventListener('click', () => startLevel(0, true));
  document.getElementById('btnVictoryNotebook')?.addEventListener('click', () => window.openPrismNotebook());

  // ==================== MAIN ANIMATION LOOP ====================
  window.initPrismControls(() => app);
  window.MathKaTeX?.scanPage(document);
  buildStartUI();
  syncPauseLabels();
  engine.loadLevel(0);
  refreshHUD();
  showOnlyModal('start');
  window.applyStartFocus();

  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.min((now - lastTs) / 1000, 1 / 30);
    lastTs = now;

    const input = window.pollPrismInputs(app);

    if (app.toastTimer > 0) {
      app.toastTimer -= dt;
      if (app.toastTimer <= 0) document.getElementById('worldToast')?.classList.remove('visible');
    }

    if (app.mode === 'start') {
      app.titleTime += dt;
      engine.cloudTime += dt;
      app.titleBurstTimer -= dt;
      if (app.titleBurstTimer <= 0) {
        engine.titleBurst(90 + Math.random() * 620, 70 + Math.random() * 260, 0.9);
        app.titleBurstTimer = 1.4 + Math.random() * 1.4;
      }
      engine.updateParticles(dt);
      ctx.fillStyle = '#0e172f';
      ctx.fillRect(0, 0, engine.GAME_W, engine.GAME_H);
      engine.drawParticles(ctx);
    } else if (app.mode === 'play') {
      engine.step(dt, input);
      engine.render(ctx);
      updateDynamicHUD();
    } else {
      engine.render(ctx);
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
