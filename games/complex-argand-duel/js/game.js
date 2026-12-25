/**
 * Complex Argand Duel — 2BAC PC Nombres Complexes (Ch. 5 & 7)
 * js13k-style transformation vector arena + National Exam blitz
 */

import { gamepad } from '../../../shared/gamepad.js';
import { ArcadeSFX, FXPool, fitCanvasHiDPI, saveGameMastery } from '../../../shared/arcade-fx.js';

const GAME_ID = 'complex-argand-duel';
const sfx = new ArcadeSFX();
const fx = new FXPool(340, 32);

const canvas = document.getElementById('argandCanvas');
const hudPrompt = document.getElementById('hudPrompt');
const toastEl = document.getElementById('toast');
const statScore = document.getElementById('statScore');
const statCombo = document.getElementById('statCombo');
const statLives = document.getElementById('statLives');
const zAlg = document.getElementById('zAlg');
const zPolar = document.getElementById('zPolar');
const targetInfo = document.getElementById('targetInfo');
const missionStats = document.getElementById('missionStats');
const quizBar = document.getElementById('quizBar');
const quizPrompt = document.getElementById('quizPrompt');
const quizChoices = document.getElementById('quizChoices');
const startOverlay = document.getElementById('startOverlay');
const overOverlay = document.getElementById('overOverlay');
const codexOverlay = document.getElementById('codexOverlay');

const CODEX_ITEMS = [
  ['الشكل الجبري والمعيار', '$z = a + ib$ و $|z| = \\sqrt{a^2+b^2}$ و $\\bar{z} = a - ib$ و $z\\bar{z} = |z|^2$.'],
  ['الشكل المثلثي والأسي', '$z = r(\\cos\\theta + i\\sin\\theta) = r e^{i\\theta}$ حيث $r=|z|>0$ و $\\theta \\equiv \\arg(z)\\,[2\\pi]$.'],
  ['المعادلات من الدرجة 2', 'إذا كان $\\Delta < 0$: الحلان مترافقان $z_1 = \\frac{-b + i\\sqrt{-\\Delta}}{2a}$ و $z_2 = \\overline{z_1}$.'],
  ['الإزاحة والتحاكي', 'الإزاحة: $z\' = z + b$. التحاكي: $z\' - \\omega = k(z - \\omega)$.'],
  ['الدوران والزاوية الموجهة', 'الدوران: $z\' - \\omega = e^{i\\theta}(z - \\omega)$ و $(\\overrightarrow{AB},\\overrightarrow{AC}) \\equiv \\arg\\left(\\frac{c-a}{b-a}\\right)\\,[2\\pi]$.'],
  ['طبيعة المثلث ABC', 'إذا كان $\\frac{c-a}{b-a} = \\pm i$: قائم ومتساوي الساقين. إذا كان $e^{\\pm i\\frac{\\pi}{3}}$: متساوي الأضلاع.']
];

const QUIZ_BANK = [
  {
    q: 'ما معيار العدد العقدي $z = 3 - 4i$؟',
    choices: ['$5$', '$7$', '$\\sqrt{7}$', '$25$'],
    ans: 0,
    exp: '$|z| = \\sqrt{3^2 + (-4)^2} = \\sqrt{25} = 5$'
  },
  {
    q: 'ما عمدة العدد العقدي $z = 1 + i$ بترديد $2\\pi$؟',
    choices: ['$\\frac{\\pi}{4}$', '$\\frac{\\pi}{3}$', '$\\frac{\\pi}{6}$', '$\\frac{\\pi}{2}$'],
    ans: 0,
    exp: '$1+i = \\sqrt{2} e^{i\\frac{\\pi}{4}}$'
  },
  {
    q: 'في $\\mathbb{C}$، ما حلول المعادلة $z^2 - 2z + 2 = 0$؟',
    choices: ['$1+i$ و $1-i$', '$-1+i$ و $-1-i$', '$2$ و $0$', '$1+2i$ و $1-2i$'],
    ans: 0,
    exp: '$\\Delta = 4 - 8 = -4 = (2i)^2 \\implies z = \\frac{2\\pm 2i}{2} = 1\\pm i$'
  },
  {
    q: 'إذا كان $\\frac{c-a}{b-a} = i$، فما طبيعة المثلث $ABC$؟',
    choices: ['قائم ومتساوي الساقين في $A$', 'متساوي الأضلاع', 'قائم في $B$', 'نقط مستقيمية'],
    ans: 0,
    exp: '$|i|=1 \\implies AC=AB$ و $\\arg(i)=\\frac{\\pi}{2} \\implies (\\overrightarrow{AB},\\overrightarrow{AC})\\equiv\\frac{\\pi}{2}$'
  },
  {
    q: 'إذا كان $\\frac{c-a}{b-a} = e^{i\\frac{\\pi}{3}}$، فما طبيعة المثلث $ABC$؟',
    choices: ['متساوي الأضلاع', 'قائم في $A$', 'متقايس الضلعين فقط', 'منفرج الزاوية'],
    ans: 0,
    exp: 'المعيار $1$ والزاوية $\\frac{\\pi}{3}$ أي مثلث متساوي الأضلاع.'
  },
  {
    q: 'أي تحويل يوافق الكتابة العقدية $z\' - \\omega = e^{-i\\frac{\\pi}{2}}(z - \\omega)$؟',
    choices: ['دوران مركزه $\\Omega(\\omega)$ وزاويته $-\\frac{\\pi}{2}$', 'تحاكي نسبته $-1$', 'إزاحة متجهتها $-i$', 'تماثل محوري'],
    ans: 0,
    exp: '$e^{-i\\frac{\\pi}{2}} = -i$ هو دوران بزاوية $-\\frac{\\pi}{2}$.'
  },
  {
    q: 'متى تكون النقط $A, B, C$ مستقيمية؟',
    choices: ['$\\frac{c-a}{b-a} \\in \\mathbb{R}$', '$\\frac{c-a}{b-a} \\in i\\mathbb{R}^*$', '$|c-a|=|b-a|$', '$a+b+c=0$'],
    ans: 0,
    exp: 'الاستقامية تكافئ $\\arg\\left(\\frac{c-a}{b-a}\\right) \\equiv 0\\,[\\pi]$ أي عدد حقيقي.'
  },
  {
    q: 'ما الشكل الأسي للعدد $z = -\\sqrt{3} + i$؟',
    choices: ['$2e^{i\\frac{5\\pi}{6}}$', '$2e^{i\\frac{\\pi}{6}}$', '$2e^{-i\\frac{\\pi}{6}}$', '$2e^{i\\frac{2\\pi}{3}}$'],
    ans: 0,
    exp: '$r=2$، $\\cos\\theta=-\\frac{\\sqrt{3}}{2}$ و $\\sin\\theta=\\frac{1}{2} \\implies \\theta=\\frac{5\\pi}{6}$.'
  },
  {
    q: 'إذا كان $z\' - 2i = 3(z - 2i)$، فما هذا التحويل؟',
    choices: ['تحاكي مركزه $(0,2)$ ونسبته $3$', 'دوران زاويته $3$', 'إزاحة متجهتها $2i$', 'مرافق'],
    ans: 0,
    exp: '$z\'-\\omega = k(z-\\omega)$ حيث $k=3\\in\\mathbb{R}^*$.'
  },
  {
    q: 'ما قيمة $i^{2026}$؟',
    choices: ['$-1$', '$1$', '$i$', '$-i$'],
    ans: 0,
    exp: '$2026 = 4\\times 506 + 2 \\implies i^{2026} = i^2 = -1$.'
  }
];

function fmt(n) {
  const v = Math.abs(n) < 0.005 ? 0 : n;
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, '');
}

function complexLatex(re, im) {
  const r = Math.abs(re) < 0.005 ? 0 : re;
  const m = Math.abs(im) < 0.005 ? 0 : im;
  if (r === 0 && m === 0) return '0';
  if (m === 0) return fmt(r);
  const imPart = Math.abs(m) === 1 ? 'i' : `${fmt(Math.abs(m))}i`;
  if (r === 0) return m < 0 ? `-${imPart}` : imPart;
  return `${fmt(r)} ${m < 0 ? '-' : '+'} ${imPart}`;
}

function renderMixed(el, txt) {
  if (!el) return;
  if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, txt);
  else el.textContent = txt;
}

function renderTex(el, tex) {
  if (!el) return;
  if (window.MathKaTeX?.renderLatex) window.MathKaTeX.renderLatex(el, tex, false);
  else el.textContent = tex;
}

const state = {
  mode: 'arena', // 'arena' | 'quiz'
  running: false,
  paused: false,
  score: 0,
  combo: 0,
  lives: 3,
  wave: 1,
  movesUsed: 0,
  cleared: 0,
  // Player complex affix
  z: { re: 1, im: 0 },
  dispZ: { re: 1, im: 0 },
  trail: [],
  // Target affix
  target: { re: 0, im: 2, label: '2i', hpTimer: 16, maxTimer: 16, hint: 'Rotation ×i + ×2' },
  obstacles: [],
  quizIdx: 0,
  quizLocked: false,
  toastTimer: 0,
  lastTime: 0,
  gpLock: 0
};

function showToast(msg, color = '#38bdf8') {
  renderMixed(toastEl, msg);
  toastEl.style.borderColor = color;
  toastEl.classList.add('show');
  state.toastTimer = 2.0;
}

function spawnTarget() {
  const pool = [
    { re: 0, im: 1, hint: 'دوران $z \\times i$' },
    { re: 0, im: 2, hint: 'دوران $\\times i$ ثم تحاكي $\\times 2$' },
    { re: -1, im: 0, hint: 'مقابل $-z$ أو دوران مرتين' },
    { re: 0, im: -2, hint: 'مرافق ثم تحاكي $\\times 2$' },
    { re: 2, im: 2, hint: '$2+2i = 2\\sqrt{2} e^{i\\pi/4}$' },
    { re: -2, im: 2, hint: 'دوران $\\times i$ ثم تحاكي وإزاحة' },
    { re: 3, im: -1, hint: 'إزاحة $+1,-i$ أو مرافق' },
    { re: -2, im: -2, hint: 'استخدم $-z$ أو مرافق $\\bar{z}$' },
    { re: 1, im: -3, hint: 'الربع الرابع: مرافق وإزاحات' },
    { re: 4, im: 0, hint: 'تحاكي $\\times 2$ مرتين' },
    { re: -3, im: 1, hint: 'الربع الثاني: $\\text{Re}<0, \\text{Im}>0$' },
    { re: 2, im: -2, hint: '$2\\sqrt{2}e^{-i\\pi/4}$' }
  ];
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const maxT = Math.max(9, 20 - state.wave * 0.7);
  state.target = {
    re: pick.re,
    im: pick.im,
    hint: pick.hint,
    hpTimer: maxT,
    maxTimer: maxT
  };
  state.movesUsed = 0;

  // Spawn harmless glowing orbiting rings / visual hazard nodes
  state.obstacles = [];
  const count = Math.min(4, Math.floor((state.wave - 1) / 2));
  for (let i = 0; i < count; i++) {
    state.obstacles.push({
      ang: (Math.PI * 2 * i) / count,
      r: 1.4 + i * 0.85,
      spd: (i % 2 === 0 ? 1 : -1) * (0.45 + 0.1 * state.wave)
    });
  }
  updateHUD();
}

function applyOp(op) {
  if (!state.running || state.paused || state.mode !== 'arena') return;
  const { re, im } = state.z;
  let nr = re, ni = im;
  let label = '';
  switch (op) {
    case 'rot90': nr = -im; ni = re; label = '×i'; break;
    case 'rot45': {
      const c = Math.SQRT1_2;
      nr = re * c - im * c;
      ni = re * c + im * c;
      label = '×e^(iπ/4)';
      break;
    }
    case 'conj': nr = re; ni = -im; label = 'z̄'; break;
    case 'neg': nr = -re; ni = -im; label = '-z'; break;
    case 'scale2': nr = re * 2; ni = im * 2; label = '×2'; break;
    case 'scaleHalf': nr = re * 0.5; ni = im * 0.5; label = '÷2'; break;
    case 'trR': nr = re + 1; label = '+1'; break;
    case 'trL': nr = re - 1; label = '-1'; break;
    case 'trU': ni = im + 1; label = '+i'; break;
    case 'trD': ni = im - 1; label = '-i'; break;
    default: return;
  }
  // Keep within Argand viewport [-5.5, 5.5]
  nr = Math.max(-5.5, Math.min(5.5, nr));
  ni = Math.max(-5.5, Math.min(5.5, ni));
  state.z = { re: nr, im: ni };
  state.movesUsed++;
  sfx.laser();
  state.trail.push({ re, im, life: 0.7 });
  const p = worldToScreen(nr, ni);
  fx.spawnBurst(p.x, p.y, '#38bdf8', 7, 90, 2.2, 0);
  fx.spawnText(p.x, p.y - 18, label, '#7dd3fc', 13, 0.55);
  updateHUD();
}

function lockTarget() {
  if (!state.running || state.paused || state.mode !== 'arena') return;
  const dist = Math.hypot(state.z.re - state.target.re, state.z.im - state.target.im);
  const p = worldToScreen(state.target.re, state.target.im);
  if (dist <= 0.42) {
    state.combo++;
    state.cleared++;
    state.wave = 1 + Math.floor(state.cleared / 2);
    const efficiency = Math.max(20, 140 - state.movesUsed * 15);
    const gain = efficiency * (1 + Math.floor(state.combo / 2));
    state.score += gain;
    sfx.hit(state.combo);
    fx.freeze(0.04);
    fx.shake(7, 0.18);
    fx.flash('#38bdf8', 0.18);
    fx.spawnRing(p.x, p.y, '#34d399', 82, 0.45);
    fx.spawnBurst(p.x, p.y, '#fde047', 26, 260, 3.6, 60);
    fx.spawnText(p.x, p.y - 12, `+${gain}`, '#fde047', 22, 0.9);
    showToast(`إصابة دقيقة! $d = ${dist.toFixed(2)}$ — نقاط +${gain}`, '#10b981');
    persistProgress();
    spawnTarget();
  } else {
    state.combo = 0;
    state.lives--;
    sfx.error();
    fx.shake(9, 0.22);
    fx.flash('#f43f5e', 0.2);
    fx.spawnText(p.x, p.y - 12, `Δ=${dist.toFixed(2)}`, '#fb7185', 18, 0.75);
    showToast(`بعيد عن الهدف! المسافة $|z - z_T| = ${dist.toFixed(2)}$`, '#f43f5e');
    if (state.lives <= 0) endGame();
    updateHUD();
  }
}

function loadQuizQuestion() {
  state.quizLocked = false;
  const item = QUIZ_BANK[state.quizIdx % QUIZ_BANK.length];
  renderMixed(quizPrompt, `سؤال ${state.quizIdx + 1}: ${item.q}`);
  quizChoices.innerHTML = '';
  const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  order.forEach((origIdx) => {
    const btn = document.createElement('button');
    btn.className = 'ag-choice-btn';
    btn.type = 'button';
    btn.setAttribute('dir', 'auto');
    renderMixed(btn, item.choices[origIdx]);
    btn.addEventListener('click', () => {
      if (state.quizLocked || !state.running) return;
      state.quizLocked = true;
      if (origIdx === item.ans) {
        btn.classList.add('correct');
        state.combo++;
        state.cleared++;
        state.score += 120 * Math.min(4, 1 + Math.floor(state.combo / 2));
        sfx.hit(state.combo);
        fx.flash('#10b981', 0.16);
        fx.spawnBurst(viewW * 0.5, viewH * 0.4, '#34d399', 26, 240, 3.2, 80);
        showToast(`صحيح! ${item.exp}`, '#10b981');
      } else {
        btn.classList.add('wrong');
        state.combo = 0;
        state.lives--;
        sfx.error();
        fx.shake(8, 0.2);
        fx.flash('#f43f5e', 0.18);
        showToast(`خطأ! ${item.exp}`, '#f43f5e');
      }
      persistProgress();
      updateHUD();
      setTimeout(() => {
        if (state.lives <= 0) { endGame(); return; }
        state.quizIdx++;
        if (state.mode === 'quiz' && state.running) loadQuizQuestion();
      }, 1350);
    });
    quizChoices.appendChild(btn);
  });
}

function persistProgress() {
  saveGameMastery(GAME_ID, {
    score: state.score,
    combo: state.combo,
    cleared: state.cleared,
    masteryPct: Math.min(100, state.cleared * 12)
  });
}

function startMode(mode) {
  sfx.unlock();
  sfx.warp();
  state.mode = mode;
  state.running = true;
  state.paused = false;
  state.score = 0;
  state.combo = 0;
  state.lives = 3;
  state.wave = 1;
  state.cleared = 0;
  state.z = { re: 1, im: 0 };
  state.dispZ = { re: 1, im: 0 };
  state.trail = [];
  startOverlay.classList.add('hidden');
  overOverlay.classList.add('hidden');
  document.getElementById('modeArena').classList.toggle('active', mode === 'arena');
  document.getElementById('modeQuiz').classList.toggle('active', mode === 'quiz');
  quizBar.classList.toggle('hidden', mode !== 'quiz');
  saveGameMastery(GAME_ID, { incrementPlay: true });
  if (mode === 'arena') spawnTarget();
  else loadQuizQuestion();
  updateHUD();
}

function endGame() {
  state.running = false;
  persistProgress();
  sfx.burst();
  document.getElementById('overStats').textContent = '';
  renderMixed(
    document.getElementById('overStats'),
    `النقاط: **${state.score}** | الأهداف المحققة: ${state.cleared} | الإتقان المسجّل: ${Math.min(100, state.cleared * 12)}%`.replaceAll('**', '')
  );
  overOverlay.classList.remove('hidden');
}

function updateHUD() {
  statScore.textContent = String(state.score);
  statCombo.textContent = `×${Math.max(1, state.combo)}`;
  statLives.textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives));

  const r = Math.hypot(state.z.re, state.z.im);
  const th = Math.atan2(state.z.im, state.z.re);
  renderTex(zAlg, `z = ${complexLatex(state.z.re, state.z.im)}`);
  renderTex(zPolar, `|z| = ${fmt(r)},\\; \\arg(z) \\approx ${fmt(th)}\\,\\text{rad}`);

  if (state.mode === 'arena') {
    renderMixed(hudPrompt, `الموجة ${state.wave} — اصنع $z_T = ${complexLatex(state.target.re, state.target.im)}$ (${state.target.hint})`);
    renderMixed(targetInfo, `الهدف: $z_T = ${complexLatex(state.target.re, state.target.im)}$ · البعد: $${fmt(Math.hypot(state.z.re - state.target.re, state.z.im - state.target.im))}$`);
  } else {
    renderMixed(hudPrompt, `تحدّي الوطني العقدي — السؤال ${(state.quizIdx % QUIZ_BANK.length) + 1}`);
    renderMixed(targetInfo, `أجب عن الأسئلة لإتقان خواص $\\mathbb{C}$!`);
  }
  renderMixed(missionStats, `الأهداف المحققة: ${state.cleared} · التحويلات في الجولة: ${state.movesUsed} · التغطية: 2BAC PC (5 و 7)`);
}

let viewW = 800, viewH = 560, unitPx = 48, cx = 400, cy = 280;

function worldToScreen(re, im) {
  return { x: cx + re * unitPx, y: cy - im * unitPx };
}

function drawArgand(ctx, t) {
  ctx.clearRect(0, 0, viewW, viewH);
  // Background glow
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(viewW, viewH) * 0.65);
  grad.addColorStop(0, '#0f1b38');
  grad.addColorStop(1, '#040711');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  fx.applyShake(ctx);

  // Grid lines & polar rings
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let i = -6; i <= 6; i++) {
    const px = cx + i * unitPx;
    const py = cy - i * unitPx;
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, viewH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(viewW, py); ctx.stroke();
  }

  for (let r = 1; r <= 5; r++) {
    ctx.strokeStyle = r === 1 ? 'rgba(56, 189, 248, 0.42)' : 'rgba(56, 189, 248, 0.1)';
    ctx.setLineDash(r === 1 ? [] : [5, 5]);
    ctx.lineWidth = r === 1 ? 1.8 : 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r * unitPx, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Real & Imaginary axes
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(viewW, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, viewH); ctx.stroke();

  // Unit vectors u and v
  ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + unitPx, cy); ctx.stroke();
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - unitPx); ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Re (ℝ)', viewW - 38, cy - 10);
  ctx.fillText('Im (iℝ)', cx + 34, 18);
  ctx.fillText('O', cx - 12, cy + 16);
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    ctx.fillStyle = 'rgba(148,163,184,0.68)';
    ctx.fillText(String(i), cx + i * unitPx, cy + 15);
    ctx.fillText(`${i}i`, cx - 18, cy - i * unitPx + 4);
  }

  // Orbiting decorative energy nodes
  for (const ob of state.obstacles) {
    const ox = Math.cos(ob.ang) * ob.r;
    const oy = Math.sin(ob.ang) * ob.r;
    const op = worldToScreen(ox, oy);
    ctx.fillStyle = 'rgba(192,132,252,0.55)';
    ctx.beginPath(); ctx.arc(op.x, op.y, 4, 0, Math.PI * 2); ctx.fill();
  }

  // Trail
  for (const tr of state.trail) {
    const tp = worldToScreen(tr.re, tr.im);
    ctx.globalAlpha = Math.max(0, tr.life);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tp.x, tp.y, 6, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Target affix
  if (state.mode === 'arena') {
    const tp = worldToScreen(state.target.re, state.target.im);
    const pulse = 1 + Math.sin(t * 6) * 0.14;
    const frac = Math.max(0, state.target.hpTimer / state.target.maxTimer);

    // Timer arc
    ctx.strokeStyle = frac > 0.3 ? '#fbbf24' : '#f43f5e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(tp.x, tp.y, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();

    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.beginPath(); ctx.arc(tp.x, tp.y, 17 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(tp.x, tp.y, 11, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.fillText(`zT = ${complexLatex(state.target.re, state.target.im)}`, tp.x, tp.y - 34);
  }

  // Player vector OM
  const zp = worldToScreen(state.dispZ.re, state.dispZ.im);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(zp.x, zp.y); ctx.stroke();

  // Projections (Re, Im)
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(56,189,248,0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(zp.x, zp.y); ctx.lineTo(zp.x, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(zp.x, zp.y); ctx.lineTo(cx, zp.y); ctx.stroke();
  ctx.setLineDash([]);

  // Angle arc arg(z)
  const rPx = Math.hypot(zp.x - cx, zp.y - cy);
  if (rPx > 14) {
    const ang = Math.atan2(-(zp.y - cy), zp.x - cx);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(34, rPx * 0.45), 0, -ang, ang > 0);
    ctx.stroke();
  }

  // Player core
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.arc(zp.x, zp.y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2.5; ctx.stroke();

  fx.draw(ctx, viewW, viewH);
  ctx.restore();
}

function loop(now) {
  const rawDt = state.lastTime ? (now - state.lastTime) / 1000 : 0.016;
  state.lastTime = now;
  const dt = Math.min(0.05, rawDt);

  const info = fitCanvasHiDPI(canvas);
  viewW = info.width; viewH = info.height;
  cx = viewW * 0.5;
  cy = viewH * (state.mode === 'quiz' ? 0.36 : 0.52);
  unitPx = Math.max(26, Math.min(viewW, viewH) / 10.6);

  // Gamepad polling
  if (gamepad.poll() && now > state.gpLock) {
    if (gamepad.isJustPressed('cross')) { if (!state.running) startMode(state.mode); else lockTarget(); state.gpLock = now + 90; }
    if (gamepad.isJustPressed('square')) { applyOp('rot90'); state.gpLock = now + 90; }
    if (gamepad.isJustPressed('triangle')) {
      if (!codexOverlay.classList.contains('hidden')) codexOverlay.classList.add('hidden');
      else applyOp('rot45');
      state.gpLock = now + 90;
    }
    if (gamepad.isJustPressed('circle')) {
      if (!codexOverlay.classList.contains('hidden')) codexOverlay.classList.add('hidden');
      else applyOp('conj');
      state.gpLock = now + 90;
    }
    if (gamepad.isJustPressed('r1')) { applyOp('scale2'); state.gpLock = now + 90; }
    if (gamepad.isJustPressed('l1')) { applyOp('scaleHalf'); state.gpLock = now + 90; }
    if (gamepad.isJustPressed('dpadRight')) { applyOp('trR'); state.gpLock = now + 90; }
    if (gamepad.isJustPressed('dpadLeft')) { applyOp('trL'); state.gpLock = now + 90; }
    if (gamepad.isJustPressed('dpadUp')) { applyOp('trU'); state.gpLock = now + 90; }
    if (gamepad.isJustPressed('dpadDown')) { applyOp('trD'); state.gpLock = now + 90; }
  }

  if (fx.hitstop > 0) {
    fx.hitstop -= dt;
  } else {
    // Smooth interpolate visual z
    state.dispZ.re += (state.z.re - state.dispZ.re) * Math.min(1, dt * 14);
    state.dispZ.im += (state.z.im - state.dispZ.im) * Math.min(1, dt * 14);
    for (let i = state.trail.length - 1; i >= 0; i--) {
      state.trail[i].life -= dt * 1.4;
      if (state.trail[i].life <= 0) state.trail.splice(i, 1);
    }
    for (const ob of state.obstacles) ob.ang += ob.spd * dt;

    if (state.running && !state.paused && state.mode === 'arena') {
      state.target.hpTimer -= dt;
      if (state.target.hpTimer <= 0) {
        state.lives--;
        state.combo = 0;
        sfx.error();
        fx.shake(10, 0.25);
        showToast('انتهى وقت الهدف! حاول بسرعة أكبر.', '#f43f5e');
        if (state.lives <= 0) endGame();
        else spawnTarget();
        updateHUD();
      }
    }

    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.remove('show');
    }
    fx.update(dt);
  }

  drawArgand(info.ctx, now * 0.001);
  requestAnimationFrame(loop);
}

// Init DOM & events
function init() {
  renderMixed(
    document.getElementById('startSub'),
    'قُد العدد العقدي $z$ داخل مستوى أرغاند $(\\mathbb{C}; O, \\vec{u}, \\vec{v})$ باستعمال الدوران $e^{i\\theta}$، التحاكي $k$، المرافق $\\bar{z}$، والإزاحة $+b$ لتصيب الأهداف — أو خُض تحدّي الوطني العقدي!'
  );
  const grid = document.getElementById('codexGrid');
  CODEX_ITEMS.forEach(([t, body]) => {
    const d = document.createElement('div');
    d.className = 'ag-codex-item';
    const st = document.createElement('strong');
    st.textContent = t;
    const sp = document.createElement('div');
    renderMixed(sp, body);
    d.append(st, sp);
    grid.appendChild(d);
  });
  document.querySelectorAll("h2,h3,button,small,span,p,label,div.ag-hud-pill").forEach(el => { if (el.children.length === 0 && el.textContent && el.textContent.includes("$") && window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, el.textContent); });
  window.MathKaTeX?.scanPage?.(document);

  document.querySelectorAll('.ag-op-btn').forEach(btn => {
    btn.addEventListener('click', () => applyOp(btn.dataset.op));
  });
  document.getElementById('btnLock').addEventListener('click', lockTarget);
  document.getElementById('btnStartArena').addEventListener('click', () => startMode('arena'));
  document.getElementById('btnStartQuiz').addEventListener('click', () => startMode('quiz'));
  document.getElementById('btnRestart').addEventListener('click', () => startMode(state.mode));
  document.getElementById('modeArena').addEventListener('click', () => startMode('arena'));
  document.getElementById('modeQuiz').addEventListener('click', () => startMode('quiz'));
  document.getElementById('btnCodex').addEventListener('click', () => codexOverlay.classList.toggle('hidden'));
  document.getElementById('btnCloseCodex').addEventListener('click', () => codexOverlay.classList.add('hidden'));
  document.getElementById('btnAudio').addEventListener('click', (e) => {
    e.currentTarget.textContent = sfx.toggleMute() ? '🔇' : '🔊';
  });
  document.getElementById('btnPause').addEventListener('click', (e) => {
    state.paused = !state.paused;
    e.currentTarget.textContent = state.paused ? '▶' : '⏸';
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); if (!state.running) startMode('arena'); else lockTarget(); }
    else if (e.key === 'q' || e.key === 'Q' || e.key === '1') applyOp('rot90');
    else if (e.key === 'e' || e.key === 'E' || e.key === '2') applyOp('rot45');
    else if (e.key === 'c' || e.key === 'C' || e.key === '3') applyOp('conj');
    else if (e.key === 'x' || e.key === 'X') applyOp('neg');
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') applyOp('trR');
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') applyOp('trL');
    else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') applyOp('trU');
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') applyOp('trD');
    else if (e.key === 'h' || e.key === 'H') codexOverlay.classList.toggle('hidden');
    else if (e.key === 'Escape') codexOverlay.classList.add('hidden');
  });

  updateHUD();
  requestAnimationFrame(loop);
}

init();
