/**
 * Probability Vault — 2BAC PC Calcul des Probabilités (Ch. 11)
 * Kinetic Galton/Binomial B(n,p) board + Combinatorics/Urn/Tree Exam Blitz
 */

import { gamepad } from '../../../shared/gamepad.js';
import { ArcadeSFX, FXPool, fitCanvasHiDPI, saveGameMastery } from '../../../shared/arcade-fx.js';

const GAME_ID = 'probability-vault';
const sfx = new ArcadeSFX();
const fx = new FXPool(260, 24);

const canvas = document.getElementById('probCanvas');
const hudPrompt = document.getElementById('hudPrompt');
const toastEl = document.getElementById('toast');
const statBalls = document.getElementById('statBalls');
const statScore = document.getElementById('statScore');
const binomStats = document.getElementById('binomStats');
const betGrid = document.getElementById('betGrid');
const quizBar = document.getElementById('quizBar');
const codexOverlay = document.getElementById('codexOverlay');

const CODEX = [
  ['التعداد (أنواع السحب)', 'آني (تآلفات): $C_n^p = \\frac{n!}{p!(n-p)!}$ · بالتتابع بدون إحلال: $A_n^p = \\frac{n!}{(n-p)!}$ · بإحلال: $n^p$.'],
  ['الاحتمال الشرطي', '$P_A(B) = \\frac{P(A\\cap B)}{P(A)}$ حيث $P(A) > 0$.'],
  ['الاستقلالية', '$A$ و $B$ مستقلان $\\iff P(A\\cap B) = P(A)\\cdot P(B)$.'],
  ['المتغير العشوائي المتقطع', '$E(X) = \\sum x_i p_i$، $V(X) = E(X^2) - [E(X)]^2$، $\\sigma(X) = \\sqrt{V(X)}$.'],
  ['القانون الثنائي $X \\sim B(n, p)$', '$P(X=k) = C_n^k p^k (1-p)^{n-k}$ حيث $k \\in \\{0,\\dots,n\\}$.'],
  ['أمل ومغايرة الثنائي', '$E(X) = np$، $V(X) = np(1-p)$، و $\\sigma(X) = \\sqrt{np(1-p)}$.']
];

const QUIZ_BANK = [
  {
    q: 'صندوق يحتوي على $5$ كرات حمراء و $3$ خضراء. نسحب كرتين **آنياً**. ما عدد الحالات الممكنة $\\text{card}(\\Omega)$؟',
    choices: ['$C_8^2 = 28$', '$A_8^2 = 56$', '$8^2 = 64$', '$C_5^2 + C_3^2 = 13$'],
    ans: 0,
    exp: 'السحب آنياً (بدون ترتيب وبدون تكرار) $\\implies C_8^2 = \\frac{8\\times 7}{2} = 28$.'
  },
  {
    q: 'في نفس الصندوق ($5$ حمراء، $3$ خضراء)، نسحب كرتين **بالتتابع وبدون إحلال**. ما عدد الإمكانيات؟',
    choices: ['$A_8^2 = 56$', '$C_8^2 = 28$', '$8^2 = 64$', '$16$'],
    ans: 0,
    exp: 'الترتيب مهم وبدون تكرار $\\implies A_8^2 = 8\\times 7 = 56$.'
  },
  {
    q: 'ليكن $X \\sim B(12, \\frac{1}{3})$. ما أمله الرياضي $E(X)$ ومغايرته $V(X)$؟',
    choices: ['$E=4,\\; V=\\frac{8}{3}$', '$E=4,\\; V=\\frac{4}{3}$', '$E=6,\\; V=3$', '$E=3,\\; V=2$'],
    ans: 0,
    exp: '$E(X) = np = 12\\cdot\\frac{1}{3} = 4$، و $V(X) = np(1-p) = 4\\cdot\\frac{2}{3} = \\frac{8}{3}$.'
  },
  {
    q: 'إذا كان $P(A) = 0.4$ و $P(B) = 0.5$ و $A, B$ مستقلين، فما $P(A\\cap B)$؟',
    choices: ['$0.2$', '$0.9$', '$0.1$', '$0.45$'],
    ans: 0,
    exp: 'الاستقلالية تعني $P(A\\cap B) = P(A)\\cdot P(B) = 0.4\\times 0.5 = 0.2$.'
  },
  {
    q: 'إذا كان $P(A) = 0.5$ و $P(A\\cap B) = 0.2$، فما $P_A(B)$؟',
    choices: ['$0.4$', '$0.1$', '$0.7$', '$2.5$'],
    ans: 0,
    exp: '$P_A(B) = \\frac{P(A\\cap B)}{P(A)} = \\frac{0.2}{0.5} = 0.4$.'
  },
  {
    q: 'نسحب كرة واحدة من كيس به $4$ بيضاء و $6$ سوداء، ونعيدها ثم نسحب أخرى ($3$ مرات **بإحلال**). ما عدد الإمكانيات؟',
    choices: ['$10^3 = 1000$', '$A_{10}^3 = 720$', '$C_{10}^3 = 120$', '$30$'],
    ans: 0,
    exp: 'بإحلال (ترتيب + تكرار) $\\implies n^p = 10^3 = 1000$.'
  }
];

function fact(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
function nCr(n, k) { return (k < 0 || k > n) ? 0 : fact(n) / (fact(k) * fact(n - k)); }
function binomP(n, k, p) { return nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
function fmt(n) { return Number(n).toFixed(2).replace(/\.?0+$/, ''); }
function renderMixed(el, t) {
  if (!el) return;
  if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, t);
  else el.textContent = t;
}

const state = {
  mode: 'galton', // 'galton' | 'quiz'
  n: 8,
  p: 0.5,
  balls: [],
  bins: [],
  totalLanded: 0,
  score: 0,
  cleared: 0,
  quizIdx: 0,
  quizLocked: false,
  toastTimer: 0,
  lastTime: 0
};

function showToast(msg, color = '#fbbf24') {
  renderMixed(toastEl, msg);
  toastEl.style.borderColor = color;
  toastEl.classList.add('show');
  state.toastTimer = 2.3;
}

function resetBoard() {
  state.balls = [];
  state.bins = new Array(state.n + 1).fill(0);
  state.totalLanded = 0;
  buildBetButtons();
  updateUI();
}

function buildBetButtons() {
  betGrid.innerHTML = '';
  for (let k = 0; k <= state.n; k++) {
    const b = document.createElement('button');
    b.className = 'ag-btn';
    b.type = 'button';
    b.style.padding = '0.28rem 0.55rem';
    b.textContent = String(k);
    b.addEventListener('click', () => {
      // Check if k achieves max theoretical probability (within tiny tolerance)
      let maxP = 0;
      for (let i = 0; i <= state.n; i++) maxP = Math.max(maxP, binomP(state.n, i, state.p));
      const pk = binomP(state.n, k, state.p);
      if (pk >= maxP - 0.005) {
        state.score += 120; state.cleared++;
        sfx.win();
        saveGameMastery(GAME_ID, { score: state.score, cleared: state.cleared, masteryPct: Math.min(100, state.cleared * 15) });
        showToast(`توقع صائب! $P(X=${k}) = ${fmt(pk * 100)}\\%$ هي القيمة القصوى!`, '#10b981');
      } else {
        sfx.error();
        showToast(`$P(X=${k}) = ${fmt(pk * 100)}\\%$ ليست القصوى. تلميح: ابحث قرب $np = ${fmt(state.n * state.p)}$`, '#f59e0b');
      }
      updateUI();
    });
    betGrid.appendChild(b);
  }
}

function dropBalls(count = 1) {
  sfx.unlock();
  for (let i = 0; i < count; i++) {
    state.balls.push({
      row: 0,
      col: 0,
      prog: -i * (count > 30 ? 0.14 : 0.35),
      color: `hsl(${38 + Math.random() * 24}, 95%, ${58 + Math.random() * 14}%)`
    });
  }
  if (count === 1) sfx.peg(Math.floor(Math.random() * 6));
  else sfx.warp();
}

function updateUI() {
  statBalls.textContent = String(state.totalLanded);
  statScore.textContent = String(state.score);
  const E = state.n * state.p;
  const V = state.n * state.p * (1 - state.p);
  const sig = Math.sqrt(V);
  renderMixed(binomStats, `$E(X) = np = ${fmt(E)}$<br>$V(X) = np(1-p) = ${fmt(V)}$<br>$\\sigma(X) = \\sqrt{V} = ${fmt(sig)}$`);
  if (state.mode === 'galton') {
    renderMixed(hudPrompt, `لوحة غالتون — $X \\sim B(${state.n}, ${fmt(state.p)})$ · أسقط الكرات وشاهد تقارب الأعمدة من المنحنى النظري!`);
  } else {
    renderMixed(hudPrompt, `تحدّي السحب والاحتمال — السؤال ${(state.quizIdx % QUIZ_BANK.length) + 1}`);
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
  ctx.fillStyle = '#060a16';
  ctx.fillRect(0, 0, w, h);

  const topY = 66;
  const pegAreaH = Math.min(h * 0.52, state.mode === 'quiz' ? h * 0.36 : h * 0.54);
  const rowGap = pegAreaH / (state.n + 0.5);
  const maxColsW = Math.min(w * 0.86, 620);
  const colGap = maxColsW / (state.n + 1);
  const cx = w * 0.5;
  const histBottom = h - 34;
  const histMaxH = Math.max(70, histBottom - (topY + pegAreaH + 18));

  // Pegs pyramid
  for (let r = 0; r < state.n; r++) {
    const py = topY + (r + 0.5) * rowGap;
    for (let c = 0; c <= r; c++) {
      const px = cx + (c - r / 2) * colGap;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Balls moving smoothly through Bernoulli trials
  for (let i = state.balls.length - 1; i >= 0; i--) {
    const b = state.balls[i];
    if (b.prog < 0) continue;
    const py = topY + b.row * rowGap + b.prog * rowGap;
    const px = cx + (b.col - b.row / 2) * colGap;
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
  }

  // Empirical histogram bars + Theoretical Binomial curve overlay
  let maxP = 0;
  for (let k = 0; k <= state.n; k++) maxP = Math.max(maxP, binomP(state.n, k, state.p));
  const empDenom = Math.max(1, state.totalLanded);

  const barW = Math.max(14, colGap * 0.72);
  for (let k = 0; k <= state.n; k++) {
    const bx = cx + (k - state.n / 2) * colGap;
    const empFreq = state.bins[k] / empDenom;
    const barH = (empFreq / Math.max(maxP * 1.15, empFreq + 0.01)) * histMaxH;

    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(bx - barW / 2, histBottom - barH, barW, barH);
    ctx.strokeRect(bx - barW / 2, histBottom - barH, barW, barH);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(k), bx, histBottom + 16);
    if (state.bins[k] > 0 && state.totalLanded > 0) {
      ctx.fillStyle = '#fef08a';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(String(state.bins[k]), bx, histBottom - barH - 5);
    }
  }

  // Theoretical curve P(X=k)
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let k = 0; k <= state.n; k++) {
    const bx = cx + (k - state.n / 2) * colGap;
    const pk = binomP(state.n, k, state.p);
    const by = histBottom - (pk / (maxP * 1.15)) * histMaxH;
    if (k === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
  }
  ctx.stroke();
  for (let k = 0; k <= state.n; k++) {
    const bx = cx + (k - state.n / 2) * colGap;
    const pk = binomP(state.n, k, state.p);
    const by = histBottom - (pk / (maxP * 1.15)) * histMaxH;
    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
  }

  fx.draw(ctx, w, h);
}

function loop(now) {
  const dt = Math.min(0.05, state.lastTime ? (now - state.lastTime) / 1000 : 0.016);
  state.lastTime = now;
  const info = fitCanvasHiDPI(canvas);

  if (gamepad.poll()) {
    if (gamepad.isJustPressed('cross')) dropBalls(1);
    if (gamepad.isJustPressed('square')) dropBalls(25);
    if (gamepad.isJustPressed('triangle')) codexOverlay.classList.toggle('hidden');
    if (gamepad.isJustPressed('circle')) codexOverlay.classList.add('hidden');
  }

  // Update balls
  for (let i = state.balls.length - 1; i >= 0; i--) {
    const b = state.balls[i];
    b.prog += dt * 7.2;
    if (b.prog >= 1) {
      b.prog -= 1;
      if (Math.random() < state.p) b.col++;
      b.row++;
      if (b.row >= state.n) {
        state.bins[b.col] = (state.bins[b.col] || 0) + 1;
        state.totalLanded++;
        if (state.balls.length < 18) sfx.peg(b.col);
        state.balls.splice(i, 1);
        statBalls.textContent = String(state.totalLanded);
      }
    }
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

  document.getElementById('slN').addEventListener('input', e => {
    state.n = parseInt(e.target.value, 10);
    document.getElementById('valN').textContent = String(state.n);
    resetBoard();
  });
  document.getElementById('slP').addEventListener('input', e => {
    state.p = parseFloat(e.target.value);
    document.getElementById('valP').textContent = fmt(state.p);
    resetBoard();
  });

  document.getElementById('btnDrop1').addEventListener('click', () => dropBalls(1));
  document.getElementById('btnDrop20').addEventListener('click', () => dropBalls(25));
  document.getElementById('btnDrop100').addEventListener('click', () => dropBalls(100));
  document.getElementById('btnReset').addEventListener('click', resetBoard);

  document.getElementById('btnGalton').addEventListener('click', () => {
    state.mode = 'galton';
    document.getElementById('btnGalton').classList.add('active');
    document.getElementById('btnQuiz').classList.remove('active');
    quizBar.classList.add('hidden');
    updateUI();
  });
  document.getElementById('btnQuiz').addEventListener('click', () => {
    state.mode = 'quiz';
    document.getElementById('btnQuiz').classList.add('active');
    document.getElementById('btnGalton').classList.remove('active');
    quizBar.classList.remove('hidden');
    loadQuiz(); updateUI();
  });
  document.getElementById('btnCodex').addEventListener('click', () => codexOverlay.classList.toggle('hidden'));
  document.getElementById('btnCloseCodex').addEventListener('click', () => codexOverlay.classList.add('hidden'));
  document.getElementById('btnAudio').addEventListener('click', e => { e.currentTarget.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });

  window.addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); dropBalls(1); }
    else if (e.key === 'h' || e.key === 'H') codexOverlay.classList.toggle('hidden');
    else if (e.key === 'Escape') codexOverlay.classList.add('hidden');
  });

  saveGameMastery(GAME_ID, { incrementPlay: true });
  resetBoard();
  dropBalls(25);
  requestAnimationFrame(loop);
}
init();
