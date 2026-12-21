/**
 * مغامرة ln و e والتكامل v2.0 — Main Game Engine, Physics, Interactive Lab & UI Controller
 */

(function() {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let lastTs = performance.now();

  const STORAGE_KEY = 'math_arcade_ln_e_int_v1';
  let progress = loadProgress();
  let state = null;
  let hudCache = {};
  let toastTimer = 0;

  function totalWorldsCount() {
    return (window.QUEST_WORLDS || []).length || 4;
  }

  function computeUnlockedUpTo(p) {
    const total = totalWorldsCount();
    let maxSeq = 1;
    for (let i = 1; i < total; i++) {
      if (p && p.completed && p.completed[i]) maxSeq = i + 1;
      else break;
    }
    return Math.max(1, Math.min(total, maxSeq));
  }

  function defaultWorldIdForProgress(p) {
    const total = totalWorldsCount();
    const unlocked = computeUnlockedUpTo(p);
    if (p && p.inLevel && p.inLevel.worldId >= 1 && p.inLevel.worldId <= unlocked) {
      return p.inLevel.worldId;
    }
    if (p && p.currentWorldId >= 1 && p.currentWorldId <= unlocked && !p.completed[p.currentWorldId]) {
      return p.currentWorldId;
    }
    // First uncompleted unlocked world
    for (let i = 1; i <= unlocked; i++) {
      if (!p.completed[i]) return i;
    }
    return Math.min(total, unlocked);
  }

  function normalizeProgress(rawObj) {
    const base = {
      completed: {},
      unlockedUpTo: 1,
      currentWorldId: 1,
      inLevel: null
    };
    if (rawObj && typeof rawObj === 'object') {
      if (rawObj.completed && typeof rawObj.completed === 'object') {
        base.completed = rawObj.completed;
      }
      if (typeof rawObj.currentWorldId === 'number') {
        base.currentWorldId = rawObj.currentWorldId;
      }
      if (rawObj.inLevel && typeof rawObj.inLevel === 'object' && typeof rawObj.inLevel.worldId === 'number') {
        base.inLevel = rawObj.inLevel;
      }
    }
    base.unlockedUpTo = computeUnlockedUpTo(base);
    if (base.inLevel && base.inLevel.worldId > base.unlockedUpTo) {
      base.inLevel = null;
    }
    base.currentWorldId = defaultWorldIdForProgress(base);
    return base;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeProgress(JSON.parse(raw));
    } catch (e) {}
    return normalizeProgress(null);
  }

  function saveProgress() {
    try {
      progress.unlockedUpTo = computeUnlockedUpTo(progress);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {}
  }

  function isWorldUnlocked(worldId) {
    const unlocked = computeUnlockedUpTo(progress);
    return worldId >= 1 && worldId <= unlocked;
  }
  window.isWorldUnlocked = isWorldUnlocked;

  function saveInLevelSnapshot() {
    if (!state || state.mode !== 'play') return;
    const wId = state.world.id;
    progress.currentWorldId = wId;
    progress.inLevel = {
      worldId: wId,
      respawnX: state.hero.respawnX,
      respawnY: state.hero.respawnY,
      hasWings: !!state.hero.hasWings,
      openedBlockIds: state.questionBlocks.filter(q => q.opened).map(q => q.id),
      solvedPuzzleIds: state.puzzles.filter(p => p.solved).map(p => p.id),
      gateSolved: !!state.gateSolved,
      collectedCoinIdxs: state.coins.map((c, idx) => (c.collected ? idx : -1)).filter(i => i >= 0),
      litPillarIds: state.areaPillars.filter(p => p.lit).map(p => p.id),
      collectedWingIds: state.wings.filter(w => w.collected).map(w => w.id),
      collectedRingIds: state.rings.filter(r => r.collected).map(r => r.id),
      activatedCheckpointIds: state.checkpoints.filter(cp => cp.activated).map(cp => cp.id),
      areaBonusGiven: !!state.areaBonusGiven,
      score: state.score,
      playTime: state.playTime
    };
    saveProgress();
  }

  function applyInLevelSnapshot(st, snap) {
    if (!snap || snap.worldId !== st.world.id) return false;
    const openedSet = new Set(snap.openedBlockIds || []);
    const solvedSet = new Set(snap.solvedPuzzleIds || []);
    const coinSet = new Set(snap.collectedCoinIdxs || []);
    const pillarSet = new Set(snap.litPillarIds || []);
    const wingSet = new Set(snap.collectedWingIds || []);
    const ringSet = new Set(snap.collectedRingIds || []);
    const cpSet = new Set(snap.activatedCheckpointIds || []);

    st.questionBlocks.forEach(q => { if (openedSet.has(q.id)) q.opened = true; });
    st.puzzles.forEach(pz => {
      if (solvedSet.has(pz.id)) {
        pz.solved = true;
        pz.options.forEach(o => { if (o.correct) o.solved = true; });
      }
    });
    st.coins.forEach((c, idx) => { if (coinSet.has(idx)) c.collected = true; });
    st.areaPillars.forEach(p => { if (pillarSet.has(p.id)) { p.lit = true; p.fillAnim = 1; } });
    st.wings.forEach(w => { if (wingSet.has(w.id)) w.collected = true; });
    st.rings.forEach(r => { if (ringSet.has(r.id)) r.collected = true; });
    st.checkpoints.forEach(cp => { if (cpSet.has(cp.id)) cp.activated = true; });

    st.gateSolved = !!snap.gateSolved;
    st.doorAutoPrompted = !!snap.gateSolved;
    st.areaBonusGiven = !!snap.areaBonusGiven;
    st.score = Math.max(0, Number(snap.score) || 0);
    st.playTime = Math.max(0, Number(snap.playTime) || 0);
    st.hero.hasWings = !!snap.hasWings;
    if (typeof snap.respawnX === 'number' && typeof snap.respawnY === 'number') {
      st.hero.respawnX = snap.respawnX;
      st.hero.respawnY = snap.respawnY;
      st.hero.x = snap.respawnX;
      st.hero.y = snap.respawnY - 24;
    }
    return true;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  }

  function resizeCanvas() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function cloneWorldState(worldId) {
    const tpl = window.QUEST_WORLDS.find(w => w.id === worldId) || window.QUEST_WORLDS[0];
    const world = JSON.parse(JSON.stringify(tpl));

    return {
      mode: 'start', // 'start' | 'play' | 'lesson' | 'gate' | 'notebook' | 'pause' | 'victory'
      selectedWorldId: world.id,
      returnModeAfterNotebook: 'play',
      world,
      time: 0,
      playTime: 0,
      shake: 0,
      hurtFlash: 0,

      hero: {
        x: world.spawn.x,
        y: world.spawn.y,
        vx: 0,
        vy: 0,
        halfW: 12,
        halfH: 19,
        facing: 1,
        grounded: false,
        standingPlat: null,
        coyoteTimer: 0,
        jumpBuffer: 0,
        dropThroughTimer: 0,
        springJumping: false,
        onLadder: false,
        walkCycle: 0,
        climbCycle: 0,
        hasWings: false,
        flying: false,
        wingFuel: 100,
        dashTimer: 0,
        dashCooldown: 0,
        dashDir: 1,
        afterimageTick: 0,
        scaleX: 1,
        scaleY: 1,
        stompCombo: 0,
        hearts: 3,
        maxHearts: 3,
        invulnTimer: 0,
        respawnX: world.spawn.x,
        respawnY: world.spawn.y
      },

      platforms: (world.platforms || []).map(p => ({ ...p, baseX: p.x, baseY: p.y, dx: 0, dy: 0 })),
      ladders: world.ladders || [],
      springs: (world.springs || []).map(s => ({ ...s, bounceTimer: 0 })),
      wings: (world.wings || []).map(w => ({ ...w, collected: false })),
      updrafts: world.updrafts || [],
      rings: (world.rings || []).map(r => ({ ...r, collected: false })),
      hearts: (world.hearts || []).map(ht => ({ ...ht, collected: false })),
      areaPillars: (world.areaPillars || []).map(p => ({ ...p, lit: false, fillAnim: 0 })),
      questionBlocks: (world.questionBlocks || []).map(qb => ({ ...qb, opened: false, bumpOffset: 0 })),
      puzzles: (world.puzzles || []).map(pz => ({
        ...pz,
        bridge: pz.bridge ? { ...pz.bridge, dx: 0, dy: 0, isBridge: true } : undefined,
        solved: false,
        options: pz.options.map(o => ({ ...o, solved: false, triedWrong: false, bumpOffset: 0 }))
      })),
      critters: (world.critters || []).map(c => ({ ...c, dir: 1, alive: true, squishTimer: 0 })),
      checkpoints: (world.checkpoints || []).map(cp => ({ ...cp, activated: false })),
      coins: (world.coins || []).map(c => ({ ...c, collected: false })),
      castleDoor: world.castleDoor,
      flagpole: world.flagpole,

      gateSolved: false,
      gateStepIdx: 0,
      gateHintShown: false,
      doorAutoPrompted: false,
      areaBonusGiven: false,

      coinCombo: 0,
      coinComboTimer: 0,
      coinPops: [],
      afterimages: [],
      particles: [],
      floatingTexts: [],
      score: 0
    };
  }

  state = cloneWorldState(progress.currentWorldId || 1);

  // =========================================================================
  // TOASTS & MIXED MATH HELPER
  // =========================================================================
  function setMixed(el, text) {
    if (!el) return;
    const raw = String(text || '');
    if (raw.includes('**') && window.MathKaTeX?.renderMixed) {
      el.innerHTML = '';
      if (el.dataset) delete el.dataset.katexCacheKey;
      const boldRe = /\*\*((?:\$\$[\s\S]+?\$\$|\$[^$\n]+\$|[^*])+?)\*\*/g;
      let lastIdx = 0;
      let match;
      while ((match = boldRe.exec(raw)) !== null) {
        if (match.index > lastIdx) {
          const span = document.createElement('span');
          window.MathKaTeX.renderMixed(span, raw.slice(lastIdx, match.index));
          el.appendChild(span);
        }
        const strong = document.createElement('strong');
        window.MathKaTeX.renderMixed(strong, match[1]);
        el.appendChild(strong);
        lastIdx = boldRe.lastIndex;
      }
      if (lastIdx < raw.length) {
        const span = document.createElement('span');
        window.MathKaTeX.renderMixed(span, raw.slice(lastIdx));
        el.appendChild(span);
      }
      return;
    }
    if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, raw);
    else el.textContent = raw;
  }

  function showToast(msg, warn = false, duration = 3.6) {
    const el = document.getElementById('worldToast');
    if (!el) return;
    setMixed(el, msg);
    el.classList.toggle('warn', !!warn);
    el.classList.add('visible');
    toastTimer = duration;
  }

  function spawnParticles(x, y, count = 12, color = '#fbbf24', speed = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * speed;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        size: 2.5 + Math.random() * 3.5,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color
      });
    }
    while (state.particles.length > 160) state.particles.shift();
  }

  function addFloatText(x, y, text, color = '#34d399', ltr = false) {
    state.floatingTexts.push({ x, y, text, color, ltr, life: 1.25 });
    if (state.floatingTexts.length > 24) state.floatingTexts.shift();
  }

  // =========================================================================
  // START & PROGRESSION MODAL (SEQUENTIAL LOCK 1 -> 2 -> 3 -> 4)
  // =========================================================================
  function renderWorldCards() {
    const grid = document.getElementById('worldGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const unlockedUpTo = computeUnlockedUpTo(progress);
    const total = totalWorldsCount();
    const completedCount = Object.keys(progress.completed || {}).filter(id => Number(id) >= 1 && Number(id) <= total).length;

    if (!isWorldUnlocked(state.selectedWorldId)) {
      state.selectedWorldId = defaultWorldIdForProgress(progress);
    }

    const summaryEl = document.getElementById('progressSummaryText');
    if (summaryEl) {
      summaryEl.textContent = `التقدم المحفوظ تلقائياً: ${completedCount} / ${total} مراحل مكتملة • المستوى المفتوح حالياً: ${unlockedUpTo}`;
    }

    const resetBtn = document.getElementById('btnResetProgress');
    if (resetBtn) {
      const hasAnyProgress = completedCount > 0 || !!progress.inLevel;
      resetBtn.classList.toggle('hidden', !hasAnyProgress);
    }

    window.QUEST_WORLDS.forEach(w => {
      const rec = progress.completed[w.id];
      const unlocked = isWorldUnlocked(w.id);
      const isResume = progress.inLevel && progress.inLevel.worldId === w.id && !rec;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = !unlocked;
      btn.dataset.worldId = String(w.id);
      btn.className = `world-card ${w.id === state.selectedWorldId ? 'selected' : ''} ${unlocked ? '' : 'locked'} ${rec ? 'completed' : ''}`;

      let badgeText = unlocked ? w.badge : '🔒 مغلق';
      let metaText = '';
      if (!unlocked) {
        metaText = `🔒 أكمل المستوى ${w.id - 1} أولاً لفتح هذا المستوى`;
      } else if (rec) {
        const starsStr = '⭐'.repeat(rec.stars);
        metaText = `✓ مكتمل (${starsStr}) • 🪙 ${rec.coins || 0} • ⏱ ${formatTime(rec.bestTime || 0)}`;
        badgeText = '✓ مفتوح';
      } else if (isResume) {
        metaText = '💾 تقدم محفوظ داخل المرحلة — اضغط للمتابعة';
        badgeText = '▶ متابعة';
      } else {
        metaText = w.id === 1 ? '▶ ابدأ رحلتك من هنا!' : '🔓 تم فتح هذا المستوى — جاهز للعب';
        badgeText = '▶ متاح';
      }

      btn.innerHTML = `
        <div class="world-card-top">
          <span class="world-card-title"></span>
          <span class="world-card-badge">${badgeText}</span>
        </div>
        <div class="world-card-desc"></div>
        <div class="world-card-meta">${metaText}</div>
      `;
      setMixed(btn.querySelector('.world-card-title'), unlocked ? w.title : `🔒 ${w.title}`);
      setMixed(btn.querySelector('.world-card-desc'), unlocked ? w.desc : 'مرحلة مقفلة — أنهِ المرحلة السابقة لإزالة القفل والانتقال إليها بالترتيب.');
      btn.addEventListener('click', () => {
        if (!isWorldUnlocked(w.id)) {
          window.QuestAudio?.playWrong?.();
          showToast(`🔒 المستوى ${w.id} مغلق! أكمل المستوى ${w.id - 1} أولاً.`, true, 3.0);
          return;
        }
        window.QuestAudio?.playUiTick?.();
        if (state.selectedWorldId === w.id) {
          window.startWorldFromModal(w.id);
        } else {
          window.selectStartWorld(w.id);
        }
      });
      grid.appendChild(btn);
    });

    const lbl = document.getElementById('btnStartLabel');
    if (lbl) {
      const sel = window.QUEST_WORLDS.find(w => w.id === state.selectedWorldId) || window.QUEST_WORLDS[0];
      const hasSnap = progress.inLevel && progress.inLevel.worldId === sel.id;
      const done = !!progress.completed[sel.id];
      if (hasSnap) {
        setMixed(lbl, `متابعة المستوى $${sel.id}$: ${sel.shortTitle}`);
      } else if (done) {
        setMixed(lbl, `إعادة المستوى $${sel.id}$: ${sel.shortTitle}`);
      } else {
        setMixed(lbl, `ابدأ المستوى $${sel.id}$: ${sel.shortTitle}`);
      }
    }
  }

  window.selectStartWorld = function(id) {
    const unlockedUpTo = computeUnlockedUpTo(progress);
    const clamped = Math.max(1, Math.min(unlockedUpTo, id));
    state.selectedWorldId = clamped;
    renderWorldCards();
  };

  window.startWorldFromModal = function(worldId, forceFresh = false) {
    const requestedId = Number(worldId || state.selectedWorldId || defaultWorldIdForProgress(progress));
    const targetId = isWorldUnlocked(requestedId) ? requestedId : defaultWorldIdForProgress(progress);
    if (!isWorldUnlocked(requestedId)) {
      window.QuestAudio?.playWrong?.();
      showToast(`🔒 المستوى ${requestedId} مغلق! أكمل المستوى ${requestedId - 1} أولاً.`, true, 3.2);
      renderWorldCards();
      return;
    }

    window.QuestAudio?.init?.();
    window.QuestAudio?.setDucked?.(false);
    window.QuestAudio?.playUiTick?.();
    document.activeElement?.blur?.();

    const shouldRestore = !forceFresh && progress.inLevel && progress.inLevel.worldId === targetId;
    if (forceFresh && progress.inLevel && progress.inLevel.worldId === targetId) {
      progress.inLevel = null;
    }

    progress.currentWorldId = targetId;
    saveProgress();

    state = cloneWorldState(targetId);
    let restored = false;
    if (shouldRestore) {
      restored = applyInLevelSnapshot(state, progress.inLevel);
    }
    state.mode = 'play';
    hudCache = {};
    hideAllModals();
    window.lockQuestInput(220);

    if (restored) {
      showToast(`💾 تم استرجاع تقدمك في ${state.world.shortTitle} من آخر نقطة حفظ!`, false, 4.2);
    } else {
      showToast(`أهلاً بك في ${state.world.shortTitle}! اضرب مكعبات ? لتتعلم من الصفر ✨`, false, 4.5);
    }
  };

  window.resetQuestProgress = function() {
    if (!window.confirm('هل تريد فعلاً مسح التقدم المحفوظ والبدء من المستوى 1 من جديد؟')) return;
    progress = normalizeProgress(null);
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = cloneWorldState(1);
    state.mode = 'start';
    state.selectedWorldId = 1;
    hudCache = {};
    renderWorldCards();
    showToast('🔄 تم تصفير التقدم المحفوظ. ستبدأ الآن من المستوى 1!', false, 3.2);
  };

  function openStartModal() {
    hideAllModals();
    state.mode = 'start';
    state.selectedWorldId = isWorldUnlocked(state.world.id) ? state.world.id : defaultWorldIdForProgress(progress);
    window.QuestAudio?.setDucked?.(true);
    renderWorldCards();
    document.getElementById('startModal')?.classList.remove('hidden');
    window.lockQuestInput(180);
  }

  // =========================================================================
  // MINI LESSON DISCOVERY MODAL (? BLOCKS)
  // =========================================================================
  function openLessonModal(lessonId) {
    const lesson = window.QUEST_LESSONS[lessonId];
    if (!lesson) return;
    state.mode = 'lesson';
    window.QuestAudio?.setDucked?.(true);
    window.lockQuestInput(240);

    document.getElementById('lessonStepTag').textContent = lesson.stepLabel;
    setMixed(document.getElementById('lessonTitle'), lesson.title);
    setMixed(document.getElementById('lessonBody'), lesson.body);
    setMixed(document.getElementById('lessonFormulaBox'), lesson.formula);
    setMixed(document.getElementById('lessonExampleBox'), lesson.example);
    setMixed(document.getElementById('lessonCanvasCaption'), lesson.caption);

    const cvs = document.getElementById('lessonCanvas');
    window.drawLessonDiagram(cvs, lesson.visualType, lesson.defaultSlider || 6);

    document.getElementById('lessonModal')?.classList.remove('hidden');
  }

  window.closeLessonModal = function() {
    document.getElementById('lessonModal')?.classList.add('hidden');
    document.activeElement?.blur?.();
    if (state.mode === 'lesson') {
      state.mode = 'play';
      window.QuestAudio?.setDucked?.(false);
    }
    window.QuestAudio?.playUiTick?.();
    window.lockQuestInput(200);
  };

  // =========================================================================
  // STUDY NOTEBOOK & INTERACTIVE LAB MODAL
  // =========================================================================
  const NOTEBOOK_TABS = ['ln', 'exp', 'integral', 'cheatsheet', 'lab'];
  let activeNotebookTab = 'ln';
  let activeLabIdx = 0;

  function renderLabPane() {
    const presets = window.NOTEBOOK_LAB_PRESETS || [];
    const p = presets[activeLabIdx] || presets[0];
    if (!p) return;

    const row = document.getElementById('labPresetRow');
    if (row) {
      row.innerHTML = '';
      presets.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `arcade-btn lab-preset-btn ${idx === activeLabIdx ? 'active' : ''}`;
        setMixed(btn, item.label);
        btn.addEventListener('click', () => {
          activeLabIdx = idx;
          window.QuestAudio?.playUiTick?.();
          renderLabPane();
        });
        row.appendChild(btn);
      });
    }

    const slider = document.getElementById('labSlider');
    const valEl = document.getElementById('labSliderVal');
    const capEl = document.getElementById('labCaption');
    const cvs = document.getElementById('labCanvas');

    if (slider) {
      slider.min = String(p.min);
      slider.max = String(p.max);
      slider.value = String(p.val);
    }
    if (valEl) {
      const txt = p.formatSlider(p.val);
      if (window.MathKaTeX?.renderLatex) window.MathKaTeX.renderLatex(valEl, txt);
      else valEl.textContent = txt;
    }
    if (capEl) setMixed(capEl, p.caption);
    if (cvs) window.drawLessonDiagram(cvs, p.id, p.val);
  }

  function renderNotebookTab(tabKey) {
    activeNotebookTab = tabKey;
    document.querySelectorAll('.nb-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tabKey);
    });
    const contentEl = document.getElementById('notebookContent');
    const labEl = document.getElementById('notebookLabPane');

    if (tabKey === 'lab') {
      contentEl?.classList.add('hidden');
      labEl?.classList.remove('hidden');
      renderLabPane();
      return;
    }

    labEl?.classList.add('hidden');
    contentEl?.classList.remove('hidden');
    if (!contentEl) return;

    const blocks = window.QUEST_NOTEBOOK[tabKey] || [];
    contentEl.innerHTML = '';

    blocks.forEach(item => {
      const card = document.createElement('div');
      card.className = 'nb-block';
      const t = document.createElement('div');
      t.className = 'nb-block-title';
      setMixed(t, item.title);
      const b = document.createElement('div');
      b.className = 'nb-block-body';
      setMixed(b, item.body);
      const f = document.createElement('div');
      f.className = 'nb-block-formula';
      setMixed(f, item.formula);
      card.append(t, b, f);
      contentEl.appendChild(card);
    });
  }

  window.cycleNotebookTab = function(delta) {
    const idx = NOTEBOOK_TABS.indexOf(activeNotebookTab);
    const next = NOTEBOOK_TABS[(idx + delta + NOTEBOOK_TABS.length) % NOTEBOOK_TABS.length];
    renderNotebookTab(next);
    window.QuestAudio?.playUiTick?.();
  };

  window.openNotebookModal = function(tabOverride) {
    if (state.mode === 'notebook') return;
    state.returnModeAfterNotebook = (state.mode === 'start' || state.mode === 'pause') ? state.mode : 'play';
    state.mode = 'notebook';
    window.QuestAudio?.setDucked?.(true);
    const mapTab = { 1: 'ln', 2: 'exp', 3: 'integral', 4: 'cheatsheet' };
    renderNotebookTab(tabOverride || mapTab[state.world.id] || 'ln');
    document.getElementById('pauseModal')?.classList.add('hidden');
    document.getElementById('notebookModal')?.classList.remove('hidden');
    window.QuestAudio?.playUiTick?.();
    window.lockQuestInput(200);
  };

  window.closeNotebookModal = function() {
    document.getElementById('notebookModal')?.classList.add('hidden');
    document.activeElement?.blur?.();
    state.mode = state.returnModeAfterNotebook || 'play';
    if (state.mode === 'pause') {
      document.getElementById('pauseModal')?.classList.remove('hidden');
    } else if (state.mode === 'play') {
      window.QuestAudio?.setDucked?.(false);
    }
    window.QuestAudio?.playUiTick?.();
    window.lockQuestInput(180);
  };

  // =========================================================================
  // INTERACTIVE CASTLE GATE PUZZLE MODAL
  // =========================================================================
  function renderGateStep() {
    const list = window.GATE_PUZZLES[state.world.id] || [];
    const step = list[state.gateStepIdx];
    if (!step) return;

    setMixed(document.getElementById('gateWorldBadge'), `🏰 لغز ${state.world.shortTitle}`);
    document.getElementById('gateStepBadge').textContent = `التحدي ${state.gateStepIdx + 1} / ${list.length}`;
    setMixed(document.getElementById('gatePrompt'), step.prompt);
    setMixed(document.getElementById('gateHintBox'), step.hint);

    state.gateHintShown = false;
    document.getElementById('gateHintBox')?.classList.add('hidden');
    const fb = document.getElementById('gateFeedbackBox');
    if (fb) fb.classList.add('hidden');

    const sliderRow = document.getElementById('gateSliderRow');
    const slider = document.getElementById('gateSlider');
    const sliderLbl = document.getElementById('gateSliderLabel');
    const sliderValEl = document.getElementById('gateSliderVal');
    const gateCvs = document.getElementById('gateCanvas');

    if (step.slider && sliderRow && slider) {
      sliderRow.classList.remove('hidden');
      slider.min = String(step.slider.min);
      slider.max = String(step.slider.max);
      slider.value = String(step.slider.val);
      if (sliderLbl) setMixed(sliderLbl, step.slider.label);
      const valTxt = step.slider.format(step.slider.val);
      if (window.MathKaTeX?.renderLatex) window.MathKaTeX.renderLatex(sliderValEl, valTxt);
      else if (sliderValEl) sliderValEl.textContent = valTxt;
      window.drawLessonDiagram(gateCvs, step.visualType, step.slider.val);
    } else {
      sliderRow?.classList.add('hidden');
      window.drawLessonDiagram(gateCvs, step.visualType, 6);
    }

    for (let i = 0; i < 4; i++) {
      const btn = document.getElementById(`gateOpt${i}`);
      if (!btn) continue;
      btn.classList.remove('opt-right', 'opt-wrong', 'gp-focused');
      btn.disabled = false;
      setMixed(btn.querySelector('.opt-label'), step.options[i] || '');
    }
    window.QuestInput.gateFocusIdx = 0;
  }

  window.openGateModal = function() {
    if (state.gateSolved) {
      showToast('بوابة القلعة مفتوحة بالفعل! المس راية النهاية 🚩', false, 2.5);
      return;
    }
    state.mode = 'gate';
    state.gateStepIdx = 0;
    window.QuestAudio?.setDucked?.(true);
    renderGateStep();
    document.getElementById('gatePuzzleModal')?.classList.remove('hidden');
    window.QuestAudio?.playUiTick?.();
    window.lockQuestInput(220);
  };

  window.closeGateModal = function() {
    document.getElementById('gatePuzzleModal')?.classList.add('hidden');
    document.activeElement?.blur?.();
    if (state.mode === 'gate') {
      state.mode = 'play';
      window.QuestAudio?.setDucked?.(false);
    }
    window.lockQuestInput(200);
  };

  window.toggleGateHint = function() {
    state.gateHintShown = !state.gateHintShown;
    document.getElementById('gateHintBox')?.classList.toggle('hidden', !state.gateHintShown);
    window.QuestAudio?.playUiTick?.();
  };

  window.submitGateAnswer = function(idx) {
    if (state.mode !== 'gate') return;
    const list = window.GATE_PUZZLES[state.world.id] || [];
    const step = list[state.gateStepIdx];
    const btn = document.getElementById(`gateOpt${idx}`);
    const fb = document.getElementById('gateFeedbackBox');
    if (!step || !btn || btn.disabled) return;

    if (idx === step.correctIndex) {
      btn.classList.add('opt-right');
      for (let i = 0; i < 4; i++) {
        const b = document.getElementById(`gateOpt${i}`);
        if (b) b.disabled = true;
      }
      window.QuestAudio?.playPuzzleSolved?.();
      window.triggerQuestHaptic(80, 0.4, 0.5);
      if (fb) {
        fb.className = 'gate-feedback ok';
        setMixed(fb, `✓ ${step.successMsg}`);
        fb.classList.remove('hidden');
      }

      setTimeout(() => {
        if (state.mode !== 'gate') return;
        if (state.gateStepIdx + 1 < list.length) {
          state.gateStepIdx++;
          renderGateStep();
        } else {
          state.gateSolved = true;
          state.score += 450;
          window.QuestAudio?.playGateUnlock?.();
          window.closeGateModal();
          saveInLevelSnapshot();
          spawnParticles(state.castleDoor.x, state.castleDoor.y - 40, 34, '#34d399', 260);
          showToast('🎉 فُتحت بوابة القلعة! تقدم الآن للمس راية النجاح 🚩!', false, 4.5);
        }
      }, 1050);
    } else {
      btn.classList.add('opt-wrong');
      btn.disabled = true;
      window.QuestAudio?.playWrong?.();
      if (fb) {
        fb.className = 'gate-feedback err';
        setMixed(fb, `💡 محاولة قريبة! ${step.hint}`);
        fb.classList.remove('hidden');
      }
    }
  };

  // =========================================================================
  // PAUSE & VICTORY MODALS
  // =========================================================================
  function syncAudioButtonsUI() {
    const muted = window.QuestAudio?.isMuted?.();
    const musicOn = window.QuestAudio?.isMusicEnabled?.();
    const audBtn = document.getElementById('btnToggleAudio');
    const musBtn = document.getElementById('btnToggleMusic');
    const pMusBtn = document.getElementById('btnPauseMusic');
    if (audBtn) audBtn.textContent = muted ? '🔇' : '🔊';
    if (musBtn) musBtn.textContent = musicOn ? '🎵' : '🎶';
    if (musBtn) musBtn.style.opacity = musicOn ? '1' : '0.45';
    if (pMusBtn) pMusBtn.textContent = musicOn ? '🎵 الموسيقى: مفعّلة' : '🎵 الموسيقى: متوقفة';
  }

  window.openPauseModal = function() {
    if (state.mode !== 'play') return;
    state.mode = 'pause';
    window.QuestAudio?.setDucked?.(true);
    syncAudioButtonsUI();
    document.getElementById('pauseModal')?.classList.remove('hidden');
    window.QuestInput.pauseFocusIdx = 0;
    window.applyPauseFocus();
    window.QuestAudio?.playUiTick?.();
    window.lockQuestInput(180);
  };

  window.resumeFromPause = function() {
    document.getElementById('pauseModal')?.classList.add('hidden');
    document.activeElement?.blur?.();
    if (state.mode === 'pause') {
      state.mode = 'play';
      window.QuestAudio?.setDucked?.(false);
    }
    window.QuestAudio?.playUiTick?.();
    window.lockQuestInput(180);
  };

  function finishWorldVictory() {
    if (state.mode === 'victory') return;
    state.mode = 'victory';
    window.QuestAudio?.setDucked?.(true);
    window.QuestAudio?.playVictory?.();
    window.triggerQuestHaptic(140, 0.6, 0.8);
    spawnParticles(state.flagpole.x, state.flagpole.y - 110, 48, '#fbbf24', 300);

    const coinsGot = state.coins.filter(c => c.collected).length;
    const totalCoins = state.coins.length;
    const lessonsGot = state.questionBlocks.filter(q => q.opened).length;
    const totalLessons = state.questionBlocks.length;
    const puzzlesGot = state.puzzles.filter(p => p.solved).length;
    const totalPuzzles = state.puzzles.length;

    const minCoinsForThree = Math.ceil(totalCoins * 0.7);
    let stars = 1;
    if (lessonsGot >= 2 && puzzlesGot === totalPuzzles) stars = 2;
    if (lessonsGot === totalLessons && puzzlesGot === totalPuzzles && coinsGot >= minCoinsForThree) stars = 3;

    const prev = progress.completed[state.world.id];
    progress.completed[state.world.id] = {
      stars: Math.max(stars, prev ? prev.stars : 0),
      coins: Math.max(coinsGot, prev ? prev.coins || 0 : 0),
      bestScore: Math.max(state.score, prev ? prev.bestScore || 0 : 0),
      bestTime: prev && prev.bestTime ? Math.min(state.playTime, prev.bestTime) : state.playTime
    };
    const nextWorldId = state.world.id < totalWorldsCount() ? state.world.id + 1 : state.world.id;
    progress.unlockedUpTo = computeUnlockedUpTo(progress);
    progress.currentWorldId = Math.min(progress.unlockedUpTo, nextWorldId);
    if (progress.inLevel && progress.inLevel.worldId === state.world.id) {
      progress.inLevel = null;
    }
    saveProgress();

    document.getElementById('victoryStars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    setMixed(document.getElementById('victoryTitle'), `أنهيت ${state.world.shortTitle}! 🎉`);
    setMixed(
      document.getElementById('victorySubtitle'),
      state.world.id < 4
        ? 'عمل رائع! لقد فهمت مفاهيم هذا العالم ويمكنك الانتقال الآن للمستوى التالي.'
        : 'مبروك! لقد أكملت كل المستويات الأربعة من الصفر وأصبحت مستعداً لتمارين $\\text{2BAC}$ علوم فيزيائية!'
    );

    document.getElementById('vCoins').textContent = `${coinsGot} / ${totalCoins}`;
    document.getElementById('vLessons').textContent = `${lessonsGot} / ${totalLessons}`;
    document.getElementById('vPuzzles').textContent = `${puzzlesGot} / ${totalPuzzles}`;
    document.getElementById('vScoreTime').textContent = `${state.score} • ${formatTime(state.playTime)}`;

    const tipEl = document.getElementById('victoryStarTip');
    if (tipEl) {
      if (stars < 3) {
        const missing = [];
        if (lessonsGot < totalLessons) missing.push(`افتح كل مكعبات الدروس (${lessonsGot}/${totalLessons})`);
        if (puzzlesGot < totalPuzzles) missing.push(`حلّ كل الألغاز (${puzzlesGot}/${totalPuzzles})`);
        if (coinsGot < minCoinsForThree) missing.push(`اجمع ${minCoinsForThree} عملات على الأقل`);
        tipEl.textContent = `💡 للنجمة الثالثة (⭐⭐⭐): ${missing.join(' + ')}.`;
        tipEl.classList.remove('hidden');
      } else {
        tipEl.classList.add('hidden');
      }
    }

    const tk = document.getElementById('victoryTakeaways');
    if (tk) {
      const lines = (state.world.takeaways || []).map(x => `• ${x}`).join('\n');
      setMixed(tk, `📌 **خلاصة ما تعلمته في هذا المستوى:**\n${lines}`);
      tk.style.whiteSpace = 'pre-line';
    }

    const nextBtnLbl = document.getElementById('btnNextLevelLabel');
    if (nextBtnLbl) {
      setMixed(
        nextBtnLbl,
        state.world.id < 4
          ? `المستوى $${state.world.id + 1}$: ${window.QUEST_WORLDS[state.world.id].shortTitle} ▶`
          : 'إعادة المغامرة من المستوى $1$ 🔄'
      );
    }

    document.getElementById('victoryModal')?.classList.remove('hidden');
    window.QuestInput.victoryFocusIdx = 0;
    window.applyVictoryFocus();
    window.lockQuestInput(260);
  }

  window.advanceAfterVictory = function() {
    const nextId = state.world.id < totalWorldsCount() ? state.world.id + 1 : 1;
    window.startWorldFromModal(nextId, true);
  };

  function hideAllModals() {
    ['startModal', 'lessonModal', 'gatePuzzleModal', 'notebookModal', 'pauseModal', 'victoryModal'].forEach(id => {
      document.getElementById(id)?.classList.add('hidden');
    });
  }

  // =========================================================================
  // INTERACT BUTTON [E / ▢]
  // =========================================================================
  window.triggerHeroInteract = function() {
    if (state.mode !== 'play') return;
    const h = state.hero;

    if (Math.hypot(h.x - state.castleDoor.x, h.y - state.castleDoor.y) <= 78) {
      window.openGateModal();
      return;
    }

    for (const qb of state.questionBlocks) {
      const cx = qb.x + 22;
      const cy = qb.y + 19;
      if (Math.hypot(h.x - cx, h.y - cy) <= 78) {
        openLessonModal(qb.lessonId);
        return;
      }
    }
  };

  // =========================================================================
  // MARIO PLATFORMER PHYSICS & INTERACTIONS
  // =========================================================================
  function triggerQuestionBlock(qb) {
    qb.bumpOffset = -10;
    window.QuestAudio?.playBlockBump?.();
    window.triggerQuestHaptic(45, 0.3, 0.35);
    spawnParticles(qb.x + 22, qb.y, 16, '#fbbf24', 170);

    if (!qb.opened) {
      qb.opened = true;
      state.score += 150;
      state.coinPops.push({ x: qb.x + 22, y: qb.y - 10, vy: -270, life: 0.55 });
      addFloatText(qb.x + 22, qb.y - 16, '+150 درس جديد!', '#fde047');
      saveInLevelSnapshot();
    }
    openLessonModal(qb.lessonId);
  }

  function triggerPuzzleOption(pz, opt) {
    if (pz.solved || opt.triedWrong) return;

    if (opt.correct) {
      opt.solved = true;
      pz.solved = true;
      state.score += 250;
      window.QuestAudio?.playPuzzleSolved?.();
      window.triggerQuestHaptic(80, 0.45, 0.55);

      const target = pz.bridge || pz.barrier;
      if (target) {
        spawnParticles(target.x + target.w / 2, target.y + 15, 28, '#34d399', 240);
      }
      addFloatText(opt.x + (pz.kind === 'blocks' ? 39 : 0), opt.y - 45, '✓ أحسنت! +250', '#34d399');
      saveInLevelSnapshot();
      showToast(pz.successMsg, false, 4.5);
    } else {
      opt.triedWrong = true;
      window.QuestAudio?.playWrong?.();
      addFloatText(opt.x + (pz.kind === 'blocks' ? 39 : 0), opt.y - 45, 'حاول مرة أخرى', '#fbbf24');
      showToast(opt.hint || 'فكّر قليلاً في القاعدة وجرب خياراً آخر!', true, 4.2);
    }
  }

  function hurtHero(msg) {
    const h = state.hero;
    if (h.invulnTimer > 0) return;
    h.hearts--;
    h.invulnTimer = 1.5;
    h.stompCombo = 0;
    state.hurtFlash = 1.0;
    state.shake = 10;
    window.QuestAudio?.playHurt?.();
    window.triggerQuestHaptic(90, 0.5, 0.65);

    if (h.hearts <= 0) {
      h.hearts = h.maxHearts;
      h.x = h.respawnX;
      h.y = h.respawnY - 40;
      h.vx = 0;
      h.vy = 0;
      h.onLadder = false;
      h.flying = false;
      h.dashTimer = 0;
      h.wingFuel = 100;
      showToast('تم إرجاعك لنقطة الحفظ بقلوب كاملة! ❤️❤️❤️', true, 3.2);
    } else {
      h.vy = -340;
      showToast(msg || 'انتبه من الأخطاء! يمكنك القفز فوقها لتهزمها.', true, 2.4);
    }
  }

  function updateWorld(dt, input) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 34);
    if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt * 2.2);

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) {
        document.getElementById('worldToast')?.classList.remove('visible');
      }
    }

    for (const qb of state.questionBlocks) {
      if (qb.bumpOffset < 0) qb.bumpOffset = Math.min(0, qb.bumpOffset + dt * 55);
    }
    for (const pz of state.puzzles) {
      for (const opt of pz.options) {
        if (opt.bumpOffset < 0) opt.bumpOffset = Math.min(0, opt.bumpOffset + dt * 55);
      }
    }
    for (const sp of state.springs) {
      if (sp.bounceTimer > 0) sp.bounceTimer = Math.max(0, sp.bounceTimer - dt);
    }
    for (const pil of state.areaPillars) {
      if (pil.lit && pil.fillAnim < 1) {
        pil.fillAnim = Math.min(1, pil.fillAnim + dt * 3.8);
      }
    }

    for (let i = state.coinPops.length - 1; i >= 0; i--) {
      const cp = state.coinPops[i];
      cp.y += cp.vy * dt;
      cp.vy += 820 * dt;
      cp.life -= dt;
      if (cp.life <= 0) state.coinPops.splice(i, 1);
    }

    for (let i = state.afterimages.length - 1; i >= 0; i--) {
      const gh = state.afterimages[i];
      gh.alpha -= dt * 4.5;
      if (gh.alpha <= 0) state.afterimages.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 360 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    if (state.mode !== 'play') return;

    state.playTime += dt;
    if (state.coinComboTimer > 0) {
      state.coinComboTimer = Math.max(0, state.coinComboTimer - dt);
      if (state.coinComboTimer === 0) state.coinCombo = 0;
    }

    // Update Moving Platforms first
    for (const plat of state.platforms) {
      if (plat.moveAxis) {
        const oldX = plat.x;
        const oldY = plat.y;
        const offset = Math.sin(state.playTime * (plat.moveSpeed || 1.5)) * (plat.moveRange || 50);
        if (plat.moveAxis === 'x') plat.x = plat.baseX + offset;
        else if (plat.moveAxis === 'y') plat.y = plat.baseY + offset;
        plat.dx = plat.x - oldX;
        plat.dy = plat.y - oldY;
      } else {
        plat.dx = 0;
        plat.dy = 0;
      }
    }

    const h = state.hero;
    const world = state.world;

    if (h.invulnTimer > 0) h.invulnTimer = Math.max(0, h.invulnTimer - dt);
    if (h.dashCooldown > 0) h.dashCooldown = Math.max(0, h.dashCooldown - dt);
    if (h.dropThroughTimer > 0) h.dropThroughTimer = Math.max(0, h.dropThroughTimer - dt);

    // Smooth squash & stretch recovery
    h.scaleX += (1 - h.scaleX) * Math.min(1, dt * 16);
    h.scaleY += (1 - h.scaleY) * Math.min(1, dt * 16);
    h.flying = false;

    // Carry hero along with moving platform if grounded on one
    if (h.grounded && h.standingPlat) {
      h.x += Number.isFinite(h.standingPlat.dx) ? h.standingPlat.dx : 0;
      h.y += Number.isFinite(h.standingPlat.dy) ? h.standingPlat.dy : 0;
    }

    // 1. Ladder Overlap & Climbing
    let activeLadder = null;
    for (const lad of state.ladders) {
      if (Math.abs(h.x - lad.x) <= 22 && h.y + h.halfH >= lad.topY - 6 && h.y - h.halfH <= lad.bottomY + 4) {
        activeLadder = lad;
        break;
      }
    }

    if (activeLadder && Math.abs(input.moveY) > 0.35) {
      const pressingDownAtBottom = input.moveY > 0 && h.y + h.halfH >= activeLadder.bottomY - 3;
      if (!pressingDownAtBottom) {
        h.onLadder = true;
        h.dashTimer = 0;
      }
    }
    if (!activeLadder) h.onLadder = false;

    // 2. Drop-through one-way platform (Down + Jump) — never drop through puzzle bridges over pits
    if (h.grounded && h.standingPlat && !h.standingPlat.ground && !h.standingPlat.isBridge && input.moveY > 0.6 && input.jumpJustPressed && !activeLadder) {
      h.dropThroughTimer = 0.22;
      h.grounded = false;
      h.standingPlat = null;
      h.coyoteTimer = 0;
      h.jumpBuffer = 0;
      h.y += 5;
      h.vy = 90;
    } else {
      if (input.jumpJustPressed) h.jumpBuffer = 0.14;
      else h.jumpBuffer = Math.max(0, h.jumpBuffer - dt);
    }

    if (h.grounded) {
      h.coyoteTimer = 0.12;
      h.stompCombo = 0;
    } else {
      h.coyoteTimer = Math.max(0, h.coyoteTimer - dt);
    }

    // 3. Euler Dash trigger
    if (input.dashJustPressed && h.dashCooldown <= 0 && h.dashTimer <= 0 && !h.onLadder) {
      h.dashTimer = 0.145;
      h.dashCooldown = 0.65;
      h.dashDir = Math.abs(input.moveX) > 0.2 ? Math.sign(input.moveX) : (h.facing || 1);
      h.facing = h.dashDir;
      h.vy = 0;
      h.springJumping = false;
      h.scaleX = 1.28;
      h.scaleY = 0.76;
      window.QuestAudio?.playDash?.();
      window.triggerQuestHaptic(35, 0.3, 0.25);
      spawnParticles(h.x, h.y, 10, '#38bdf8', 165);
    }

    if (Math.abs(input.moveX) > 0.1 && h.dashTimer <= 0) {
      h.facing = Math.sign(input.moveX);
    }

    const prevX = h.x;
    const prevY = h.y;
    const prevTop = prevY - h.halfH;
    const prevBottom = prevY + h.halfH;
    const wasGrounded = h.grounded;
    const prevVy = h.vy;

    // 4. Movement (Ladder vs Dash vs Ground/Air)
    if (h.onLadder && activeLadder) {
      h.vx = input.moveX * 155;
      h.vy = input.moveY * 220;
      h.x += (activeLadder.x - h.x) * Math.min(1, dt * 6) + h.vx * dt;
      h.y += h.vy * dt;
      h.climbCycle += Math.abs(input.moveY) * dt * 11;
      h.grounded = false;
      h.standingPlat = null;

      if (h.y + h.halfH <= activeLadder.topY + 2 && input.moveY < 0) {
        h.y = activeLadder.topY - h.halfH;
        h.vy = 0;
        h.onLadder = false;
        h.grounded = true;
      }
      if (h.y + h.halfH > activeLadder.bottomY) {
        h.y = activeLadder.bottomY - h.halfH;
        h.vy = 0;
        h.onLadder = false;
      }
      if (input.jumpJustPressed && Math.abs(input.moveY) < 0.35) {
        h.onLadder = false;
        h.vy = -560;
        h.scaleX = 0.8;
        h.scaleY = 1.22;
        window.QuestAudio?.playJump?.();
      }
    } else if (h.dashTimer > 0) {
      h.dashTimer = Math.max(0, h.dashTimer - dt);
      h.vx = h.dashDir * 640;
      h.vy = 0;
      h.x += h.vx * dt;
      h.afterimageTick -= dt;
      if (h.afterimageTick <= 0) {
        h.afterimageTick = 0.03;
        state.afterimages.push({ x: h.x, y: h.y, alpha: 1, color: world.theme.accent });
        if (state.afterimages.length > 10) state.afterimages.shift();
      }
    } else {
      const maxSpeed = input.sprintHeld ? 355 : 280;
      const targetVx = input.moveX * maxSpeed;
      const accel = h.grounded ? 19 : 11.5;
      h.vx += (targetVx - h.vx) * Math.min(1, dt * accel);
      h.x += h.vx * dt;

      if (h.grounded && Math.abs(h.vx) > 25) {
        h.walkCycle += Math.abs(h.vx) * dt * 0.045;
      }

      // Jump from Ground / Coyote
      if (h.jumpBuffer > 0 && h.coyoteTimer > 0) {
        h.vy = -605;
        h.grounded = false;
        h.standingPlat = null;
        h.coyoteTimer = 0;
        h.jumpBuffer = 0;
        h.springJumping = false;
        h.scaleX = 0.78;
        h.scaleY = 1.24;
        window.QuestAudio?.playJump?.();
        spawnParticles(h.x, h.y + h.halfH, 7, '#e2e8f0', 95);
      } else if (h.hasWings && !h.grounded) {
        if (input.jumpJustPressed && h.wingFuel >= 8) {
          h.vy = Math.min(h.vy, -350);
          h.wingFuel = Math.max(0, h.wingFuel - 8);
          h.flying = true;
          window.QuestAudio?.playWingFlap?.();
          spawnParticles(h.x, h.y + 8, 6, '#fde047', 110);
        } else if (input.jumpHeld && h.wingFuel > 0) {
          h.vy = Math.max(-295, h.vy - 1800 * dt);
          h.wingFuel = Math.max(0, h.wingFuel - 26 * dt);
          h.flying = true;
        }
      }

      // Variable Jump Cut for crisp Mario arc control
      if (!h.grounded && !h.flying && !h.springJumping && !input.jumpHeld && h.vy < -215) {
        h.vy = Math.max(-215, h.vy * Math.pow(0.24, dt * 14));
      }

      // Updraft currents lift hero smoothly
      for (const up of state.updrafts) {
        if (h.x >= up.x && h.x <= up.x + up.w && h.y >= up.y && h.y <= up.y + up.h) {
          h.vy = Math.max(-375, h.vy - 2150 * dt);
          h.wingFuel = Math.min(100, h.wingFuel + 60 * dt);
          h.flying = true;
        }
      }

      h.vy = Math.min(840, h.vy + 1420 * dt);
      if (h.vy >= 0) h.springJumping = false;
      h.y += h.vy * dt;
    }

    if (!Number.isFinite(h.x) || !Number.isFinite(h.y) || !Number.isFinite(h.vx) || !Number.isFinite(h.vy)) {
      h.x = Number.isFinite(h.respawnX) ? h.respawnX : world.spawn.x;
      h.y = Number.isFinite(h.respawnY) ? h.respawnY : world.spawn.y;
      h.vx = 0;
      h.vy = 0;
      h.grounded = false;
      h.standingPlat = null;
    }

    // Clamp Left Asymptote Wall (x = 40) & Right Edge
    if (h.x - h.halfW < 40) {
      h.x = 40 + h.halfW;
      h.vx = 0;
      if (Math.random() < 0.15) spawnParticles(42, h.y, 2, '#fb7185', 60);
    }
    if (h.x + h.halfW > world.width - 10) {
      h.x = world.width - 10 - h.halfW;
      h.vx = 0;
    }

    // 5. Solid Barrier Collision
    for (const pz of state.puzzles) {
      if (pz.barrier && !pz.solved) {
        const bar = pz.barrier;
        if (h.y + h.halfH > 0 && h.y - h.halfH < bar.y + bar.h) {
          if (prevX + h.halfW <= bar.x + 6 && h.x + h.halfW > bar.x) {
            h.x = bar.x - h.halfW;
            h.vx = 0;
          } else if (prevX - h.halfW >= bar.x + bar.w - 6 && h.x - h.halfW < bar.x + bar.w) {
            h.x = bar.x + bar.w + h.halfW;
            h.vx = 0;
          }
        }
      }
    }

    // 6. Platforms & Bridges Landing
    h.grounded = false;
    h.standingPlat = null;
    const solids = [...state.platforms];
    for (const pz of state.puzzles) {
      if (pz.bridge && pz.solved) solids.push(pz.bridge);
    }

    if (!h.onLadder) {
      for (const plat of solids) {
        const overlapX = h.x + h.halfW - 3 > plat.x && h.x - h.halfW + 3 < plat.x + plat.w;
        if (plat.ground) {
          if (overlapX && h.vy >= 0 && prevBottom <= plat.y + 14 && h.y + h.halfH >= plat.y) {
            h.y = plat.y - h.halfH;
            h.vy = 0;
            h.grounded = true;
            h.standingPlat = plat;
          } else if (h.y + h.halfH > plat.y + 10 && h.y - h.halfH < plat.y + plat.h) {
            if (prevX + h.halfW <= plat.x + 6 && h.x + h.halfW > plat.x) {
              h.x = plat.x - h.halfW;
              h.vx = 0;
            } else if (prevX - h.halfW >= plat.x + plat.w - 6 && h.x - h.halfW < plat.x + plat.w) {
              h.x = plat.x + plat.w + h.halfW;
              h.vx = 0;
            }
          }
        } else if (h.dropThroughTimer <= 0) {
          const tol = plat.dy ? 16 : 12;
          if (overlapX && h.vy >= 0 && prevBottom <= plat.y + tol && h.y + h.halfH >= plat.y) {
            h.y = plat.y - h.halfH;
            h.vy = 0;
            h.grounded = true;
            h.standingPlat = plat;
          }
        }
      }
    }

    // 7. ? Question Blocks & Choice Blocks (Solid 4-way + Head-bump triggers)
    const bumpables = [];
    for (const qb of state.questionBlocks) {
      bumpables.push({ kind: 'qb', ref: qb, x: qb.x, y: qb.y, w: 44, h: 38 });
    }
    for (const pz of state.puzzles) {
      if (pz.kind === 'blocks') {
        for (const opt of pz.options) {
          bumpables.push({ kind: 'choice', pz, ref: opt, x: opt.x, y: opt.y, w: 78, h: 38 });
        }
      }
    }

    for (const blk of bumpables) {
      const overlapX = h.x + h.halfW - 2 > blk.x && h.x - h.halfW + 2 < blk.x + blk.w;
      if (overlapX) {
        if (h.vy < 0 && prevTop >= blk.y + blk.h - 10 && h.y - h.halfH <= blk.y + blk.h) {
          h.y = blk.y + blk.h + h.halfH;
          h.vy = 45;
          if (blk.kind === 'qb') {
            triggerQuestionBlock(blk.ref);
          } else {
            blk.ref.bumpOffset = -10;
            triggerPuzzleOption(blk.pz, blk.ref);
          }
          continue;
        }
        if (h.vy >= 0 && prevBottom <= blk.y + 10 && h.y + h.halfH >= blk.y) {
          h.y = blk.y - h.halfH;
          h.vy = 0;
          h.grounded = true;
          continue;
        }
      }
      // Side collision when vertically aligned with block interior
      if (prevBottom > blk.y + 8 && prevTop < blk.y + blk.h - 8 &&
          h.y + h.halfH > blk.y + 6 && h.y - h.halfH < blk.y + blk.h - 6) {
        if (prevX + h.halfW <= blk.x + 5 && h.x + h.halfW > blk.x) {
          h.x = blk.x - h.halfW;
          h.vx = 0;
        } else if (prevX - h.halfW >= blk.x + blk.w - 5 && h.x - h.halfW < blk.x + blk.w) {
          h.x = blk.x + blk.w + h.halfW;
          h.vx = 0;
        }
      }
    }

    // Landing juice & dash refresh
    if (h.grounded && !wasGrounded) {
      h.dashCooldown = Math.min(h.dashCooldown, 0.08);
      if (prevVy > 220) {
        h.scaleX = 1.26;
        h.scaleY = 0.76;
        spawnParticles(h.x, h.y + h.halfH, 5, '#cbd5e1', 80);
        window.QuestAudio?.playLand?.();
      }
    }

    if (h.grounded && h.hasWings) {
      h.wingFuel = Math.min(100, h.wingFuel + dt * 115);
    }

    // 8. Floor Pressure Pads
    for (const pz of state.puzzles) {
      if (pz.kind === 'pads' && !pz.solved) {
        for (const opt of pz.options) {
          if (!opt.triedWrong && Math.abs(h.x - opt.x) < 44 && Math.abs((h.y + h.halfH) - opt.y) < 16) {
            triggerPuzzleOption(pz, opt);
          }
        }
      }
    }

    // 9. World Math Pillars (ln sign / Riemann / Area between curves)
    if (state.areaPillars && state.areaPillars.length > 0) {
      for (const pil of state.areaPillars) {
        if (!pil.lit && h.x >= pil.x && h.x <= pil.x + pil.w && h.y + h.halfH >= pil.y - 8) {
          pil.lit = true;
          state.score += 50;
          window.QuestAudio?.playCoin?.(1);
          spawnParticles(pil.x + pil.w / 2, pil.y + 20, 10, '#34d399', 130);
        }
      }
      if (!state.areaBonusGiven && state.areaPillars.every(p => p.lit)) {
        state.areaBonusGiven = true;
        state.score += 220;
        showToast(world.pillarBannerUnlocked || 'أحسنت! أكملت المنطقة الرياضية (+220)!', false, 4.2);
        window.QuestAudio?.playPuzzleSolved?.();
      }
    }

    // 10. Springs
    for (const sp of state.springs) {
      if (Math.abs(h.x - sp.x) < sp.w / 2 + 8 && Math.abs((h.y + h.halfH) - (sp.y - 14)) < 18 && h.vy >= 0) {
        h.vy = -810;
        h.grounded = false;
        h.standingPlat = null;
        h.springJumping = true;
        h.dashCooldown = 0;
        h.scaleX = 0.72;
        h.scaleY = 1.32;
        sp.bounceTimer = 0.25;
        window.QuestAudio?.playSpring?.();
        spawnParticles(sp.x, sp.y - 16, 14, '#fbbf24', 160);
      }
    }

    // 11. Golden Sky Rings
    for (const rg of state.rings) {
      if (!rg.collected && Math.hypot(h.x - rg.x, h.y - rg.y) < 34) {
        rg.collected = true;
        state.score += 100;
        h.wingFuel = Math.min(100, h.wingFuel + 45);
        h.dashCooldown = 0;
        window.QuestAudio?.playRing?.(2);
        spawnParticles(rg.x, rg.y, 18, '#fde047', 190);
        addFloatText(rg.x, rg.y - 26, '+100 🪽', '#fde047', true);
      }
    }

    // 12. Heart Pickups
    for (const ht of state.hearts) {
      if (!ht.collected && Math.hypot(h.x - ht.x, h.y - ht.y) < 30) {
        ht.collected = true;
        window.QuestAudio?.playHeart?.();
        spawnParticles(ht.x, ht.y, 16, '#fb7185', 160);
        if (h.hearts < h.maxHearts) {
          h.hearts++;
          addFloatText(ht.x, ht.y - 22, '+1 ❤️', '#fda4af', true);
        } else {
          state.score += 150;
          addFloatText(ht.x, ht.y - 22, '+150 ❤️', '#fda4af', true);
        }
      }
    }

    // 13. Wing Pickups
    for (const wg of state.wings) {
      if (!wg.collected && Math.hypot(h.x - wg.x, h.y - wg.y) < 32) {
        wg.collected = true;
        h.hasWings = true;
        h.wingFuel = 100;
        state.score += 120;
        window.QuestAudio?.playPuzzleSolved?.();
        spawnParticles(wg.x, wg.y, 20, '#fde047', 200);
        showToast('🪽 حصلت على أجنحة $e^x$! اضغط أو استمر بالضغط على [Space / ✕] في الهواء للطيران!', false, 4.8);
      }
    }

    // 14. Coins with Combo Streak
    for (const c of state.coins) {
      if (!c.collected && Math.hypot(h.x - c.x, h.y - c.y) < 27) {
        c.collected = true;
        state.coinCombo = state.coinComboTimer > 0 ? state.coinCombo + 1 : 1;
        state.coinComboTimer = 1.75;
        const mult = Math.min(4, state.coinCombo);
        const pts = 40 * mult;
        state.score += pts;
        window.QuestAudio?.playCoin?.(state.coinCombo);
        spawnParticles(c.x, c.y, 8, '#fbbf24', 115);
        if (mult >= 2) {
          addFloatText(c.x, c.y - 16, `+${pts} (×${mult})`, '#fde047', true);
        }
      }
    }

    // 15. Checkpoints
    for (const cp of state.checkpoints) {
      if (!cp.activated && Math.hypot(h.x - cp.x, (h.y + h.halfH) - cp.y) < 42) {
        cp.activated = true;
        h.respawnX = cp.x;
        h.respawnY = cp.y - 30;
        saveInLevelSnapshot();
        window.QuestAudio?.playCheckpoint?.();
        addFloatText(cp.x, cp.y - 58, '✓ نقطة حفظ', '#34d399');
        spawnParticles(cp.x, cp.y - 36, 14, '#34d399', 150);
      }
    }

    // 16. Critters (Stomp or Hurt)
    for (const cr of state.critters) {
      if (!cr.alive) {
        if (cr.squishTimer > 0) cr.squishTimer -= dt;
        continue;
      }
      cr.x += cr.dir * cr.speed * dt;
      if (cr.x <= cr.minX) { cr.x = cr.minX; cr.dir = 1; }
      if (cr.x >= cr.maxX) { cr.x = cr.maxX; cr.dir = -1; }

      if (Math.abs(h.x - cr.x) < 25 && Math.abs(h.y - cr.y) < 27) {
        if (h.vy > 30 && prevY < cr.y - 2) {
          cr.alive = false;
          cr.squishTimer = 0.6;
          h.vy = -460;
          h.dashCooldown = 0;
          h.stompCombo++;
          const mult = Math.min(4, h.stompCombo);
          const pts = 100 * mult;
          state.score += pts;
          window.QuestAudio?.playStomp?.(h.stompCombo);
          window.triggerQuestHaptic(45, 0.35, 0.4);
          spawnParticles(cr.x, cr.y, 16, '#fb7185', 160);
          addFloatText(cr.x, cr.y - 26, mult > 1 ? `+${pts} ×${mult}` : `+${pts}`, '#34d399', true);
        } else {
          hurtHero('انتبه! اقفز فوق الأعداء لهزمهم مثل Super Mario!');
        }
      }
    }

    // 17. Pit Fall Respawn
    if (h.y > world.height + 65) {
      hurtHero('سقطت في الفجوة! تم إرجاعك لنقطة الحفظ.');
      if (h.hearts > 0) {
        h.x = h.respawnX;
        h.y = h.respawnY - 40;
        h.vx = 0;
        h.vy = 0;
        h.onLadder = false;
        h.flying = false;
        h.dashTimer = 0;
        h.wingFuel = 100;
      }
    }

    // 18. Castle Door & Goal Flagpole
    if (!state.gateSolved && !state.doorAutoPrompted && Math.hypot(h.x - state.castleDoor.x, (h.y + h.halfH) - state.castleDoor.y) < 36) {
      state.doorAutoPrompted = true;
      window.openGateModal();
    }

    if (Math.hypot(h.x - state.flagpole.x, (h.y + h.halfH) - state.flagpole.y) < 42) {
      if (state.gateSolved) {
        finishWorldVictory();
      } else {
        showToast('افتح بوابة القلعة [E / ▢] أولاً لفتح الراية!', true, 2.8);
      }
    }
  }

  // =========================================================================
  // HUD SYNC
  // =========================================================================
  function syncHUD() {
    const h = state.hero;
    const w = state.world;

    const wLabel = w.shortTitle;
    if (hudCache.wLabel !== wLabel) {
      hudCache.wLabel = wLabel;
      setMixed(document.getElementById('hudWorldLabel'), wLabel);
    }

    const heartsStr = '❤️'.repeat(h.hearts) + '🖤'.repeat(Math.max(0, h.maxHearts - h.hearts));
    if (hudCache.hearts !== heartsStr) {
      hudCache.hearts = heartsStr;
      document.getElementById('hudHearts').textContent = heartsStr;
    }

    const coinsStr = `${state.coins.filter(c => c.collected).length} / ${state.coins.length}`;
    if (hudCache.coins !== coinsStr) {
      hudCache.coins = coinsStr;
      document.getElementById('hudCoins').textContent = coinsStr;
    }

    const pzStr = `${state.puzzles.filter(p => p.solved).length} / ${state.puzzles.length}`;
    if (hudCache.pz !== pzStr) {
      hudCache.pz = pzStr;
      document.getElementById('hudPuzzles').textContent = pzStr;
    }

    const lesStr = `${state.questionBlocks.filter(q => q.opened).length} / ${state.questionBlocks.length}`;
    if (hudCache.les !== lesStr) {
      hudCache.les = lesStr;
      document.getElementById('hudLessons').textContent = lesStr;
    }

    if (hudCache.score !== state.score) {
      hudCache.score = state.score;
      document.getElementById('hudScore').textContent = String(state.score);
    }

    const tStr = formatTime(state.playTime);
    if (hudCache.timer !== tStr) {
      hudCache.timer = tStr;
      document.getElementById('hudTimer').textContent = tStr;
    }

    const comboChip = document.getElementById('hudComboChip');
    if (comboChip) {
      const showCombo = state.coinCombo >= 2 && state.coinComboTimer > 0;
      comboChip.classList.toggle('hidden', !showCombo);
      if (showCombo) {
        const mult = Math.min(4, state.coinCombo);
        const cTxt = `×${mult} 🔥`;
        if (hudCache.combo !== cTxt) {
          hudCache.combo = cTxt;
          document.getElementById('hudComboText').textContent = cTxt;
        }
      }
    }

    const dashReady = h.dashCooldown <= 0.02;
    if (hudCache.dashReady !== dashReady) {
      hudCache.dashReady = dashReady;
      const dChip = document.getElementById('hudDashChip');
      const dLbl = document.getElementById('hudDashLabel');
      dChip?.classList.toggle('ready', dashReady);
      if (dLbl) dLbl.textContent = dashReady ? 'جاهز' : '...';
    }

    const wingWrap = document.getElementById('hudWingWrap');
    if (wingWrap) {
      wingWrap.classList.toggle('hidden', !h.hasWings);
      if (h.hasWings) {
        document.getElementById('hudWingFill').style.width = `${Math.round(h.wingFuel)}%`;
        document.getElementById('touchJumpLabel').textContent = h.grounded ? 'قفز' : 'طيران';
      } else {
        document.getElementById('touchJumpLabel').textContent = 'قفز';
      }
    }

    const xScaled = Math.max(0.2, 1 + (h.x - 120) / 520);
    let coordLatex = '';
    if (w.id === 1) {
      coordLatex = `x=${xScaled.toFixed(1)},\\; \\ln(x)=${Math.log(xScaled).toFixed(2)}`;
    } else if (w.id === 2) {
      const xt = (h.x - 120) / 800;
      coordLatex = `x=${xt.toFixed(1)},\\; e^x=${Math.exp(xt).toFixed(2)}`;
    } else if (w.id === 3) {
      coordLatex = `\\int_1^{${xScaled.toFixed(1)}} \\frac{1}{t}\\,dt = ${Math.log(xScaled).toFixed(2)}`;
    } else {
      coordLatex = `x=${xScaled.toFixed(1)},\\; e^x\\ln(x)=${(Math.exp(xScaled) * Math.log(xScaled)).toFixed(2)}`;
    }
    if (hudCache.coord !== coordLatex) {
      hudCache.coord = coordLatex;
      const coordEl = document.getElementById('hudCoordMath');
      if (window.MathKaTeX?.renderLatex) {
        window.MathKaTeX.renderLatex(coordEl, coordLatex, false);
      } else if (coordEl) {
        coordEl.textContent = coordLatex;
      }
    }

    const ctxPill = document.getElementById('contextPill');
    if (ctxPill) {
      let prompt = '';
      if (state.mode === 'play') {
        if (!state.gateSolved && Math.hypot(h.x - state.castleDoor.x, h.y - state.castleDoor.y) <= 82) {
          prompt = '🏰 اضغط [E / ▢] لفتح لغز القلعة';
        } else {
          const nearQb = state.questionBlocks.find(qb => qb.opened && Math.hypot(h.x - (qb.x + 22), h.y - (qb.y + 19)) <= 74);
          if (nearQb) prompt = '📖 اضغط [E / ▢] لإعادة قراءة هذا الدرس';
        }
      }
      ctxPill.textContent = prompt;
      ctxPill.classList.toggle('hidden', !prompt);
    }
  }

  // =========================================================================
  // WIRE UI BUTTONS
  // =========================================================================
  document.getElementById('btnStartAdventure')?.addEventListener('click', () => window.startWorldFromModal(state.selectedWorldId));
  document.getElementById('btnResetProgress')?.addEventListener('click', window.resetQuestProgress);
  document.getElementById('btnOpenNotebookFromStart')?.addEventListener('click', () => window.openNotebookModal());
  document.getElementById('btnOpenNotebook')?.addEventListener('click', () => window.openNotebookModal());
  document.getElementById('btnCloseNotebook')?.addEventListener('click', window.closeNotebookModal);
  document.getElementById('btnReturnFromNotebook')?.addEventListener('click', window.closeNotebookModal);

  document.querySelectorAll('.nb-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      window.QuestAudio?.playUiTick?.();
      renderNotebookTab(btn.dataset.tab || 'ln');
    });
  });

  document.getElementById('labSlider')?.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10) || 1;
    const p = (window.NOTEBOOK_LAB_PRESETS || [])[activeLabIdx];
    if (!p) return;
    p.val = val;
    const valEl = document.getElementById('labSliderVal');
    const txt = p.formatSlider(val);
    if (window.MathKaTeX?.renderLatex) window.MathKaTeX.renderLatex(valEl, txt);
    else if (valEl) valEl.textContent = txt;
    window.drawLessonDiagram(document.getElementById('labCanvas'), p.id, val);
  });

  document.getElementById('btnCloseLesson')?.addEventListener('click', window.closeLessonModal);
  document.getElementById('btnGateHint')?.addEventListener('click', window.toggleGateHint);
  document.getElementById('btnGateClose')?.addEventListener('click', window.closeGateModal);

  for (let i = 0; i < 4; i++) {
    document.getElementById(`gateOpt${i}`)?.addEventListener('click', () => window.submitGateAnswer(i));
  }

  document.getElementById('gateSlider')?.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10) || 4;
    const list = window.GATE_PUZZLES[state.world.id] || [];
    const step = list[state.gateStepIdx];
    const valEl = document.getElementById('gateSliderVal');
    if (step?.slider) {
      const txt = step.slider.format(val);
      if (window.MathKaTeX?.renderLatex) window.MathKaTeX.renderLatex(valEl, txt);
      else if (valEl) valEl.textContent = txt;
      window.drawLessonDiagram(document.getElementById('gateCanvas'), step.visualType, val);
    }
  });

  document.getElementById('btnToggleAudio')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    window.QuestAudio?.init?.();
    window.QuestAudio?.toggleMute?.();
    syncAudioButtonsUI();
  });

  const handleMusicToggle = (e) => {
    e?.currentTarget?.blur?.();
    window.QuestAudio?.init?.();
    window.QuestAudio?.toggleMusic?.();
    syncAudioButtonsUI();
  };
  document.getElementById('btnToggleMusic')?.addEventListener('click', handleMusicToggle);
  document.getElementById('btnPauseMusic')?.addEventListener('click', handleMusicToggle);

  document.getElementById('btnTogglePause')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    if (state.mode === 'pause') window.resumeFromPause();
    else window.openPauseModal();
  });

  document.getElementById('btnLevelMenu')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    openStartModal();
  });
  document.getElementById('btnPauseResume')?.addEventListener('click', window.resumeFromPause);
  document.getElementById('btnPauseNotebook')?.addEventListener('click', () => window.openNotebookModal());
  document.getElementById('btnPauseLevels')?.addEventListener('click', openStartModal);
  document.getElementById('btnPauseRestart')?.addEventListener('click', () => window.startWorldFromModal(state.world.id, true));

  document.getElementById('btnNextLevel')?.addEventListener('click', window.advanceAfterVictory);
  document.getElementById('btnVictoryReplay')?.addEventListener('click', () => window.startWorldFromModal(state.world.id, true));
  document.getElementById('btnVictoryLevels')?.addEventListener('click', openStartModal);

  window.initQuestControls(() => state);
  window.MathKaTeX?.scanPage?.(document);
  syncAudioButtonsUI();
  renderWorldCards();

  function tick(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    const input = window.pollQuestInputs(state);
    updateWorld(dt, input);
    window.renderQuestFrame(ctx, viewW, viewH, state);
    syncHUD();

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
