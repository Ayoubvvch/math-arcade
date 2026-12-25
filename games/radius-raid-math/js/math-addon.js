/**
 * Radius Raid: 2BAC PC Math Edition — Integration & Overcharge EMP Addon
 * Real engine: Jack Rugile's Radius Raid (js13kGames 2013 #1 Winner, MIT License)
 */
(function () {
  const GLYPHS = ['0/0', '∞', 'f′', 'uₙ', 'ln', 'eˣ', 'ℂ', 'Δ<0', '∫', 'y″', '∧', 'B', 'P'];
  const CHAPTERS = [
    { name: 'النهايات والاتصال', tex: '\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1' },
    { name: 'الاشتقاق ودراسة الدوال', tex: '(f^{-1})\'(b) = \\frac{1}{f\'(x_0)}' },
    { name: 'المتتاليات العددية', tex: 'u_{n+1}=f(u_n)\\implies f(L)=L' },
    { name: 'الدالة اللوغاريتمية', tex: '\\ln(ab)=\\ln a+\\ln b' },
    { name: 'الدالة الأسية', tex: '(e^{u})\' = u\' e^{u}' },
    { name: 'الأعداد العقدية ℂ', tex: 'z = r e^{i\\theta},\\; |z|=r' },
    { name: 'التحويلات العقدية', tex: 'z\'-\\omega = e^{i\\theta}(z-\\omega)' },
    { name: 'التكامل والمساحات', tex: '\\int_a^b f(x)\\,dx = F(b)-F(a)' },
    { name: 'المعادلات التفاضلية', tex: 'y\'\' + ay\' + by = 0' },
    { name: 'الهندسة الفضائية', tex: 'd(\\Omega,P) = R \\iff \\text{مماس}' },
    { name: 'حساب الاحتمالات', tex: 'P(X=k)=C_n^k p^k(1-p)^{n-k}' }
  ];

  const BANK = [
    { q: 'ما قيمة $\\lim_{x\\to 0}\\frac{1-\\cos x}{x^2}$؟', c: ['$\\frac{1}{2}$', '$1$', '$0$', '$2$'], a: 0 },
    { q: 'ما مشتقة $\\ln(x^2 + 1)$ على $\\mathbb{R}$؟', c: ['$\\frac{2x}{x^2+1}$', '$\\frac{1}{x^2+1}$', '$2x\\ln(x)$', '$\\frac{x}{x^2+1}$'], a: 0 },
    { q: 'إذا كان $\\frac{c-a}{b-a} = i$ فما طبيعة المثلث $ABC$؟', c: ['قائم ومتساوي الساقين', 'متساوي الأضلاع', 'قائم في $B$', 'نقط مستقيمية'], a: 0 },
    { q: 'ما الأمل الرياضي للقانون الثنائي $X \\sim B(10, 0.4)$؟', c: ['$4$', '$2.4$', '$6$', '$0.4$'], a: 0 },
    { q: 'متى يكون المستوى $(P)$ مماساً للفلكة $S(\\Omega, R)$؟', c: ['$d(\\Omega,P) = R$', '$d(\\Omega,P) < R$', '$d(\\Omega,P) > R$', '$d = 0$'], a: 0 },
    { q: 'ما قيمة التكامل $\\int_1^e \\frac{1}{x}\\,dx$؟', c: ['$1$', '$e$', '$0$', '$e-1$'], a: 0 },
    { q: 'للمعادلة $y\'\' + 4y = 0$، ما جذور المعادلة المميزة؟', c: ['$\\pm 2i$', '$\\pm 2$', '$\\pm 4i$', '$0$'], a: 0 },
    { q: 'ما معيار العدد العقدي $z = 3 + 4i$؟', c: ['$5$', '$7$', '$\\sqrt{7}$', '$25$'], a: 0 },
    { q: 'عدد إمكانيات سحب كرتين آنياً من $6$ كرات هو:', c: ['$C_6^2 = 15$', '$A_6^2 = 30$', '$6^2 = 36$', '$12$'], a: 0 },
    { q: 'في المكاملة بالأجزاء $\\int_1^e x\\ln x\\,dx$، نختار $u(x)=$؟', c: ['$\\ln x$', '$x$', '$x\\ln x$', '$1$'], a: 0 }
  ];

  const MASTERY_KEY = 'math_arcade_mastery_v1';
  let lastKills = 0;
  let charge = 0;
  const CHARGE_MAX = 8;
  let lastSavedScore = 0;
  let lastLevel = -1;
  let gpLock = 0;
  let modalOpen = false;
  let qIdx = 0;

  function renderMixed(el, txt) {
    if (!el) return;
    if (window.MathKaTeX && window.MathKaTeX.renderMixed) window.MathKaTeX.renderMixed(el, txt);
    else el.textContent = txt;
  }

  function saveMastery(score, kills, level) {
    try {
      const all = JSON.parse(localStorage.getItem(MASTERY_KEY) || '{}');
      const prev = all['radius-raid-math'] || { bestScore: 0, bestCombo: 0, masteryPct: 0, plays: 0, cleared: 0 };
      all['radius-raid-math'] = {
        bestScore: Math.max(prev.bestScore || 0, score),
        bestCombo: Math.max(prev.bestCombo || 0, kills),
        masteryPct: Math.min(100, Math.max(prev.masteryPct || 0, Math.round((level + 1) * 14))),
        plays: prev.plays || 1,
        cleared: Math.max(prev.cleared || 0, kills),
        updatedAt: Date.now()
      };
      localStorage.setItem(MASTERY_KEY, JSON.stringify(all));
    } catch {}
  }

  function updateHUD() {
    const chEl = document.getElementById('rrChapter');
    const barEl = document.getElementById('rrChargeFill');
    const btnEl = document.getElementById('rrEmpBtn');
    const lvl = (window.$ && $.level) ? $.level.current : 0;
    if (lvl !== lastLevel) {
      lastLevel = lvl;
      const ch = CHAPTERS[lvl % CHAPTERS.length];
      if (chEl) renderMixed(chEl, `الموجة ${lvl + 1} · ${ch.name} — $${ch.tex}$`);
    }
    const pct = Math.min(100, Math.round((charge / CHARGE_MAX) * 100));
    if (barEl) barEl.style.width = `${pct}%`;
    if (btnEl) {
      btnEl.classList.toggle('ready', charge >= CHARGE_MAX);
      btnEl.disabled = charge < CHARGE_MAX;
    }
  }

  function triggerEmpWave() {
    if (!window.$ || $.state !== 'play') return;
    // Destroy up to 12 closest enemies & grant massive bonus + score
    let wiped = 0;
    for (let i = $.enemies.length - 1; i >= 0 && wiped < 14; i--) {
      const e = $.enemies[i];
      if (e.inView) {
        $.explosions.push(new $.Explosion({ x: e.x, y: e.y, radius: e.radius * 1.4, hue: 190, saturation: 100 }));
        $.enemies.splice(i, 1);
        $.kills++;
        $.level.kills++;
        $.score += 75;
        wiped++;
      }
    }
    $.score += 500;
    $.slow = 1;
    setTimeout(() => { if (window.$) $.slow = 0; }, 2200);
    if ($.audio && $.audio.play) $.audio.play('levelup');
    $.rumble.level = 14;
    if ($.textPops && $.hero) {
      $.textPops.push(new $.TextPop({ x: $.hero.x, y: $.hero.y - 24, value: 'EMP +500', hue: 185, saturation: 100, lightness: 65 }));
    }
  }

  function openOvercharge() {
    if (!window.$ || $.state !== 'play' || charge < CHARGE_MAX || modalOpen) return;
    modalOpen = true;
    window.RRMath.modalOpen = true;
    $.mouse.down = 0;
    const item = BANK[qIdx % BANK.length];
    qIdx++;
    const ov = document.getElementById('rrEmpOverlay');
    const qEl = document.getElementById('rrEmpQ');
    const box = document.getElementById('rrEmpChoices');
    const fb = document.getElementById('rrEmpFeedback');
    fb.textContent = '';
    renderMixed(qEl, item.q);
    box.innerHTML = '';
    [0, 1, 2, 3].sort(() => Math.random() - 0.5).forEach((origIdx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rr-choice';
      renderMixed(b, item.c[origIdx]);
      b.addEventListener('click', () => {
        if (origIdx === item.a) {
          fb.style.color = '#34d399';
          fb.textContent = '✓ إجابة صحيحة! تفعيل موجة لايبنتز EMP + تبطيء الزمن!';
          charge = 0;
          triggerEmpWave();
        } else {
          fb.style.color = '#fb7185';
          fb.textContent = '✗ خطأ — عد إلى القتال واشحن الطاقة مجدداً!';
          charge = Math.max(0, Math.floor(CHARGE_MAX / 2));
        }
        setTimeout(() => {
          ov.classList.add('hidden');
          modalOpen = false;
          window.RRMath.modalOpen = false;
          if (window.$) $.lt = Date.now();
          updateHUD();
        }, 720);
      });
      box.appendChild(b);
    });
    ov.classList.remove('hidden');
  }

  function pollGamepad() {
    const gps = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = gps && Array.from(gps).find(g => g && g.connected);
    if (!gp || !window.$) return;
    const lx = gp.axes[0] || 0, ly = gp.axes[1] || 0;
    const rx = gp.axes[2] || 0, ry = gp.axes[3] || 0;
    if (Math.abs(lx) > 0.22 || Math.abs(ly) > 0.22) {
      $.keys.state.left = lx < -0.25 ? 1 : 0;
      $.keys.state.right = lx > 0.25 ? 1 : 0;
      $.keys.state.up = ly < -0.25 ? 1 : 0;
      $.keys.state.down = ly > 0.25 ? 1 : 0;
    }
    if (Math.abs(rx) > 0.22 || Math.abs(ry) > 0.22) {
      if ($.hero) {
        $.mouse.x = $.hero.x + rx * 160;
        $.mouse.y = $.hero.y + ry * 160;
      }
    }
    if ($.state === 'play' && !modalOpen) {
      const r2 = gp.buttons[7] && gp.buttons[7].pressed;
      const cross = gp.buttons[0] && gp.buttons[0].pressed;
      $.mouse.down = (r2 || cross) ? 1 : $.mouse.down;
    }
    const now = performance.now();
    if (now > gpLock && gp.buttons[3] && gp.buttons[3].pressed) {
      openOvercharge();
      gpLock = now + 260;
    }
    if (now > gpLock && gp.buttons[9] && gp.buttons[9].pressed) {
      $.keys.state.p = 1;
      setTimeout(() => { if (window.$) $.keys.state.p = 0; }, 50);
      gpLock = now + 300;
    }
  }

  function tick() {
    pollGamepad();
    if (!window.$) return;
    if ($.state === 'play') {
      if ($.kills > lastKills) {
        charge = Math.min(CHARGE_MAX, charge + ($.kills - lastKills));
        lastKills = $.kills;
        updateHUD();
      }
      if ($.score > lastSavedScore + 100) {
        lastSavedScore = $.score;
        saveMastery($.score, $.kills, $.level ? $.level.current : 0);
      }
      if ($.level && $.level.current !== lastLevel) updateHUD();
    } else if ($.state === 'gameover' && $.score > 0) {
      saveMastery($.score, $.kills, $.level ? $.level.current : 0);
    }
  }

  window.RRMath = {
    modalOpen: false,
    getGlyph: (type) => GLYPHS[(type || 0) % GLYPHS.length],
    tick,
    openOvercharge
  };

  window.addEventListener('DOMContentLoaded', () => {
    const empBtn = document.getElementById('rrEmpBtn');
    if (empBtn) empBtn.addEventListener('click', openOvercharge);
    const autofireBtn = document.getElementById('rrAutofireBtn');
    if (autofireBtn) autofireBtn.addEventListener('click', () => {
      if (!window.$) return;
      $.autofire = ~~!$.autofire;
      $.storage['autofire'] = $.autofire;
      $.updateStorage();
      autofireBtn.classList.toggle('active', !!$.autofire);
    });
    window.addEventListener('keydown', (e) => {
      if ((e.key === 'e' || e.key === 'E' || e.key === 'q' || e.key === 'Q') && !modalOpen) openOvercharge();
      if (e.key === 'Escape' && modalOpen) {
        document.getElementById('rrEmpOverlay').classList.add('hidden');
        modalOpen = false;
        window.RRMath.modalOpen = false;
      }
    });
    updateHUD();
  });
})();
