/**
 * Integral Slicer — 2BAC PC Primitives & Calcul Intégral (Ch. 8)
 * Strict scope: NO substitution, NO integral-defined functions
 */

import { gamepad } from '../../../shared/gamepad.js';
import { ArcadeSFX, FXPool, fitCanvasHiDPI, saveGameMastery } from '../../../shared/arcade-fx.js';

const GAME_ID = 'integral-slicer';
const sfx = new ArcadeSFX();
const fx = new FXPool(240, 24);

const canvas = document.getElementById('intCanvas');
const hudPrompt = document.getElementById('hudPrompt');
const toastEl = document.getElementById('toast');
const statScore = document.getElementById('statScore');
const statN = document.getElementById('statN');
const intStats = document.getElementById('intStats');
const quizBar = document.getElementById('quizBar');
const codexOverlay = document.getElementById('codexOverlay');

const CODEX = [
  ['التعريف الأساسي', 'إذا كانت $F$ أصلية لـ $f$ على $[a,b]$: $\\int_a^b f(x)\\,dx = [F(x)]_a^b = F(b) - F(a)$.'],
  ['علاقة شال والإشارة', '$\\int_a^b f = \\int_a^c f + \\int_c^b f$. التكامل قد يكون سالباً، لكن المساحة دائماً موجبة: $\\mathcal{A}=\\int_a^b |f(x)|\\,dx\\,\\text{u.a.}$'],
  ['الأصليات الاعتيادية', '$\\frac{u\'}{u} \\to \\ln|u|$، $u\'e^u \\to e^u$، $u\'u^n \\to \\frac{u^{n+1}}{n+1}$، $\\frac{u\'}{2\\sqrt{u}} \\to \\sqrt{u}$.'],
  ['المكاملة بالأجزاء (ALPES)', '$\\int_a^b u v\' = [uv]_a^b - \\int_a^b u\' v$. ترتيب اختيار $u$: $\\ln \\to$ حدودية $\\to e^x \\to \\sin/\\cos$.'],
  ['القيمة المتوسطة', '$\\mu = \\frac{1}{b-a}\\int_a^b f(x)\\,dx$ على مجال $[a,b]$ ($a<b$).'],
  ['حجم مجسم الدوران', 'دوران $(C_f)$ حول محور الأفاصيل: $V = \\pi \\int_a^b [f(x)]^2\\,dx\\,\\text{u.v.}$']
];

const FUNCS = [
  { name: 'x^2', f: x => x * x, a: 0, b: 2, exact: 8 / 3, exactAbs: 8 / 3, mean: 4 / 3, vol: Math.PI * (32 / 5) },
  { name: '\\sin(x)', f: x => Math.sin(x), a: 0, b: Math.PI * 2, exact: 0, exactAbs: 4, mean: 0, vol: Math.PI * Math.PI },
  { name: 'e^{0.5x}', f: x => Math.exp(0.5 * x), a: 0, b: 2, exact: 2 * (Math.E - 1), exactAbs: 2 * (Math.E - 1), mean: Math.E - 1, vol: Math.PI * (Math.E * Math.E - 1) },
  { name: 'x^2 - 1', f: x => x * x - 1, a: -1, b: 2, exact: 0, exactAbs: 8 / 3, mean: 0, vol: Math.PI * (18 / 5) }
];

const QUIZ_BANK = [
  {
    q: 'في المكاملة بالأجزاء $\\int_1^e x \\ln(x)\\,dx$، ما الاختيار الصحيح لـ $u(x)$ حسب أولوية ALPES؟',
    choices: ['$u(x) = \\ln(x)$ و $v\'(x) = x$', '$u(x) = x$ و $v\'(x) = \\ln(x)$', '$u(x) = x\\ln(x)$ و $v\'(x) = 1$', 'لا فرق بينهما'],
    ans: 0,
    exp: 'اللوغاريتم $\\ln$ له الأولوية على الحدوديات ($u\'=\\frac{1}{x}$).'
  },
  {
    q: 'ما قيمة التكامل $\\int_0^{2\\pi} \\sin(x)\\,dx$ مقابل المساحة الهندسية المحصورة؟',
    choices: ['التكامل $= 0$ والمساحة $= 4\\,\\text{u.a.}$', 'كلاهما $= 0$', 'كلاهما $= 4$', 'التكامل $= 2$ والمساحة $= 2$'],
    ans: 0,
    exp: 'الجزء السالب يلغي الموجب في التكامل، بينما المساحة $\\int_0^{2\\pi}|\\sin x|\\,dx = 2+2 = 4$.'
  },
  {
    q: 'ما الدالة الأصلية لـ $f(x) = \\frac{2x}{x^2+1}$ على $\\mathbb{R}$؟',
    choices: ['$\\ln(x^2+1) + C$', '$\\frac{1}{(x^2+1)^2} + C$', '$2\\ln(x^2+1) + C$', '$e^{x^2+1} + C$'],
    ans: 0,
    exp: 'على الشكل $\\frac{u\'}{u}$ حيث $u = x^2+1 > 0$.'
  },
  {
    q: 'ما القيمة المتوسطة للدالة $f(x) = x^2$ على $[0, 3]$؟',
    choices: ['$3$', '$9$', '$27$', '$1.5$'],
    ans: 0,
    exp: '$\\mu = \\frac{1}{3-0}\\int_0^3 x^2\\,dx = \\frac{1}{3}\\cdot\\frac{27}{3} = 3$.'
  },
  {
    q: 'ما صيغة حجم المجسم المولّد بدوران منحنى $f$ حول محور الأفاصيل على $[a,b]$؟',
    choices: ['$V = \\pi\\int_a^b [f(x)]^2\\,dx\\,\\text{u.v.}$', '$V = \\int_a^b f(x)\\,dx$', '$V = 2\\pi\\int_a^b |f(x)|\\,dx$', '$V = \\pi\\left(\\int_a^b f(x)\\,dx\\right)^2$'],
    ans: 0,
    exp: 'مقطع الدوران قرص مساحته $\\pi [f(x)]^2$.'
  },
  {
    q: 'ما قيمة $\\int_1^e \\frac{1}{x}\\,dx$؟',
    choices: ['$1$', '$e$', '$0$', '$e-1$'],
    ans: 0,
    exp: '$[\\ln x]_1^e = \\ln(e) - \\ln(1) = 1 - 0 = 1$.'
  }
];

function fmt(n) { return Number(n).toFixed(3).replace(/\.?0+$/, ''); }
function renderMixed(el, t) {
  if (!el) return;
  if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, t);
  else el.textContent = t;
}

const state = {
  mode: 'riemann',
  fnIdx: 0,
  n: 4,
  useAbs: false,
  score: 0,
  cleared: 0,
  quizIdx: 0,
  quizLocked: false,
  toastTimer: 0,
  lastTime: 0
};

function showToast(msg, color = '#10b981') {
  renderMixed(toastEl, msg);
  toastEl.style.borderColor = color;
  toastEl.classList.add('show');
  state.toastTimer = 2.2;
}

function riemannSum(fn, n, useAbs) {
  const dx = (fn.b - fn.a) / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const xm = fn.a + (i + 0.5) * dx;
    const v = fn.f(xm);
    sum += (useAbs ? Math.abs(v) : v) * dx;
  }
  return sum;
}

function updateUI() {
  const fn = FUNCS[state.fnIdx];
  statScore.textContent = String(state.score);
  statN.textContent = String(state.n);
  document.getElementById('valN').textContent = String(state.n);
  document.getElementById('slN').value = state.n;

  const approx = riemannSum(fn, state.n, state.useAbs);
  const exact = state.useAbs ? fn.exactAbs : fn.exact;
  const err = Math.abs(approx - exact);

  renderMixed(intStats,
    `مجموع ريمان $S_{${state.n}} \\approx ${fmt(approx)}$<br>` +
    `القيمة المضبوطة $= ${fmt(exact)}$<br>` +
    `الخطأ $|S_n - I| = ${fmt(err)}$<br>` +
    `القيمة المتوسطة $\\mu = ${fmt(fn.mean)}$ · الحجم $V \\approx ${fmt(fn.vol)}$`
  );
  if (state.mode === 'riemann') {
    renderMixed(hudPrompt, `$f(x) = ${fn.name}$ على $[${fmt(fn.a)}, ${fmt(fn.b)}]$ · ${state.useAbs ? 'المساحة الهندسية $\\int|f|$' : 'التكامل الجبري $\\int f$'}`);
  } else {
    renderMixed(hudPrompt, `تحدّي الأصلية و ALPES — السؤال ${(state.quizIdx % QUIZ_BANK.length) + 1}`);
  }
}

function loadQuiz() {
  state.quizLocked = false;
  const item = QUIZ_BANK[state.quizIdx % QUIZ_BANK.length];
  renderMixed(document.getElementById('quizQ'), item.q);
  const box = document.getElementById('quizChoices');
  box.innerHTML = '';
  [0, 1, 2, 3].sort(() => Math.random() - 0.5).forEach(origIdx => {
    const btn = document.createElement('button');
    btn.className = 'ag-choice-btn'; btn.type = 'button';
    renderMixed(btn, item.choices[origIdx]);
    btn.addEventListener('click', () => {
      if (state.quizLocked) return;
      state.quizLocked = true;
      if (origIdx === item.ans) {
        btn.classList.add('correct');
        state.score += 120; state.cleared++;
        sfx.hit(state.cleared); fx.flash('#10b981', 0.14);
        showToast(`صحيح! ${item.exp}`, '#10b981');
      } else {
        btn.classList.add('wrong');
        sfx.error(); showToast(`خطأ! ${item.exp}`, '#f43f5e');
      }
      saveGameMastery(GAME_ID, { score: state.score, cleared: state.cleared, masteryPct: Math.min(100, state.cleared * 15) });
      updateUI();
      setTimeout(() => { state.quizIdx++; if (state.mode === 'quiz') loadQuiz(); }, 1350);
    });
    box.appendChild(btn);
  });
}

function draw(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#040914';
  ctx.fillRect(0, 0, w, h);

  const fn = FUNCS[state.fnIdx];
  const padX = 56, padY = 64;
  const plotW = w - padX * 2, plotH = h - padY * 2 - (state.mode === 'quiz' ? 95 : 0);

  let yMin = 0, yMax = 0;
  for (let i = 0; i <= 120; i++) {
    const x = fn.a + ((fn.b - fn.a) * i) / 120;
    const y = fn.f(x);
    yMin = Math.min(yMin, y); yMax = Math.max(yMax, y);
  }
  const margin = Math.max(0.5, (yMax - yMin) * 0.18);
  yMin -= margin; yMax += margin;
  const sx = x => padX + ((x - fn.a) / (fn.b - fn.a)) * plotW;
  const sy = y => padY + plotH - ((y - yMin) / (yMax - yMin)) * plotH;
  const y0 = sy(0);

  // Subtle grid
  ctx.strokeStyle = 'rgba(148,163,184,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padX, y0); ctx.lineTo(padX + plotW, y0); ctx.stroke();

  // Riemann rectangles
  const dx = (fn.b - fn.a) / state.n;
  for (let i = 0; i < state.n; i++) {
    const xL = fn.a + i * dx;
    const xm = xL + dx * 0.5;
    const rawY = fn.f(xm);
    const val = state.useAbs ? Math.abs(rawY) : rawY;
    const px = sx(xL);
    const pw = Math.max(1, sx(xL + dx) - px);
    const py = sy(val);
    const neg = val < 0;
    ctx.fillStyle = neg ? 'rgba(244, 63, 94, 0.36)' : 'rgba(16, 185, 129, 0.38)';
    ctx.strokeStyle = neg ? 'rgba(251, 113, 133, 0.8)' : 'rgba(52, 211, 153, 0.85)';
    ctx.lineWidth = state.n > 32 ? 0.6 : 1.2;
    ctx.fillRect(px, Math.min(y0, py), pw, Math.abs(y0 - py));
    ctx.strokeRect(px, Math.min(y0, py), pw, Math.abs(y0 - py));
  }

  // Exact curve f(x) or |f(x)|
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const x = fn.a + ((fn.b - fn.a) * i) / 180;
    const y = state.useAbs ? Math.abs(fn.f(x)) : fn.f(x);
    if (i === 0) ctx.moveTo(sx(x), sy(y)); else ctx.lineTo(sx(x), sy(y));
  }
  ctx.stroke();

  // Axes
  ctx.strokeStyle = 'rgba(226,232,240,0.6)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(padX - 10, y0); ctx.lineTo(padX + plotW + 10, y0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx(0), padY - 12); ctx.lineTo(sx(0), padY + plotH + 12); ctx.stroke();

  fx.draw(ctx, w, h);
}

function sliceDouble() {
  sfx.slice();
  if (state.n < 64) {
    state.n = Math.min(64, state.n * 2);
    state.score += 30;
    if (state.n >= 32) state.cleared = Math.max(state.cleared, 1);
    saveGameMastery(GAME_ID, { score: state.score, cleared: state.cleared, masteryPct: Math.min(100, state.cleared * 20 + state.n) });
    fx.spawnRing(canvas.clientWidth * 0.5, canvas.clientHeight * 0.5, '#10b981', 70, 0.35);
    showToast(`تقطيع دقيق! $n = ${state.n}$ والخطأ يقترب من $0$!`, '#10b981');
  } else {
    state.n = 2;
  }
  updateUI();
}

function loop(now) {
  const dt = Math.min(0.05, state.lastTime ? (now - state.lastTime) / 1000 : 0.016);
  state.lastTime = now;
  const info = fitCanvasHiDPI(canvas);

  if (gamepad.poll()) {
    if (gamepad.isJustPressed('cross')) sliceDouble();
    if (gamepad.isJustPressed('triangle')) codexOverlay.classList.toggle('hidden');
    if (gamepad.isJustPressed('circle')) codexOverlay.classList.add('hidden');
  }
  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) toastEl.classList.remove('show');
  }
  fx.update(dt);
  draw(info.ctx, info.width, info.height);
  requestAnimationFrame(loop);
}

function init() {
  const grid = document.getElementById('codexGrid');
  CODEX.forEach(([t, b]) => {
    const d = document.createElement('div'); d.className = 'ag-codex-item';
    const st = document.createElement('strong'); renderMixed(st, t);
    const sp = document.createElement('div'); renderMixed(sp, b);
    d.append(st, sp); grid.appendChild(d);
  });
  document.querySelectorAll("h2,h3,button,small,span,p,label,div.ag-hud-pill").forEach(el => { if (el.children.length === 0 && el.textContent && el.textContent.includes("$") && window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, el.textContent); });
  window.MathKaTeX?.scanPage?.(document);

  document.querySelectorAll('.fn-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.fn-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.fnIdx = parseInt(btn.dataset.fn, 10);
      sfx.tick(); updateUI();
    });
  });
  document.getElementById('slN').addEventListener('input', e => { state.n = parseInt(e.target.value, 10); updateUI(); });
  document.getElementById('chkAbs').addEventListener('change', e => { state.useAbs = e.target.checked; updateUI(); });
  document.getElementById('btnSlice').addEventListener('click', sliceDouble);
  document.getElementById('btnRiemann').addEventListener('click', () => {
    state.mode = 'riemann';
    document.getElementById('btnRiemann').classList.add('active');
    document.getElementById('btnQuiz').classList.remove('active');
    quizBar.classList.add('hidden'); updateUI();
  });
  document.getElementById('btnQuiz').addEventListener('click', () => {
    state.mode = 'quiz';
    document.getElementById('btnQuiz').classList.add('active');
    document.getElementById('btnRiemann').classList.remove('active');
    quizBar.classList.remove('hidden'); loadQuiz(); updateUI();
  });
  document.getElementById('btnCodex').addEventListener('click', () => codexOverlay.classList.toggle('hidden'));
  document.getElementById('btnCloseCodex').addEventListener('click', () => codexOverlay.classList.add('hidden'));
  document.getElementById('btnAudio').addEventListener('click', e => { e.currentTarget.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });

  window.addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); sliceDouble(); }
    else if (e.key === 'h' || e.key === 'H') codexOverlay.classList.toggle('hidden');
    else if (e.key === 'Escape') codexOverlay.classList.add('hidden');
  });

  saveGameMastery(GAME_ID, { incrementPlay: true });
  updateUI();
  requestAnimationFrame(loop);
}
init();
