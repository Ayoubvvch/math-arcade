/**
 * Limits Surge — 2BAC PC Limites & Continuité (Ch. 1)
 * High-speed js13k indeterminate-form breaker
 */

import { gamepad } from '../../../shared/gamepad.js';
import { ArcadeSFX, FXPool, fitCanvasHiDPI, saveGameMastery } from '../../../shared/arcade-fx.js';

const GAME_ID = 'limits-surge';
const sfx = new ArcadeSFX();
const fx = new FXPool(320, 30);

const canvas = document.getElementById('limCanvas');
const incomingCard = document.getElementById('incomingCard');
const incTag = document.getElementById('incTag');
const incLatex = document.getElementById('incLatex');
const toastEl = document.getElementById('toast');
const statScore = document.getElementById('statScore');
const statCombo = document.getElementById('statCombo');
const statLives = document.getElementById('statLives');
const startOverlay = document.getElementById('startOverlay');
const overOverlay = document.getElementById('overOverlay');
const codexOverlay = document.getElementById('codexOverlay');

const CODEX = [
  ['التعميل / قسمة إقليدية', 'عند $\\frac{0}{0}$ لدالة جذرية من الحدوديات: نعمل بـ $(x-a)$ ونختزل.'],
  ['المرافق من الرتبة 2 و 3', '$\\sqrt{A}-\\sqrt{B} = \\frac{A-B}{\\sqrt{A}+\\sqrt{B}}$ و $\\sqrt[3]{A}-\\sqrt[3]{B}$.'],
  ['الحد الأعلى درجة / التأطير', 'في $\\pm\\infty$: ناخذ نسبة أكبر حدّين، ولـ $x^2\\cos(\\frac{1}{x})$ نستعمل التأطير.'],
  ['النهايات الاعتيادية', '$\\lim_{0}\\frac{\\sin x}{x}=1$، $\\lim_{0}\\frac{1-\\cos x}{x^2}=\\frac{1}{2}$، $\\lim_{+\\infty}\\frac{\\ln x}{x}=0$، $\\lim_{+\\infty}\\frac{e^x}{x^n}=+\\infty$.'],
  ['مبرهنة القيم الوسيطية TVI', 'شرط إلزامي: $f$ **متصلة** على $[a,b]$ و $f(a)\\cdot f(b) < 0 \\implies \\exists\\alpha\\in]a,b[,\\; f(\\alpha)=0$.']
];

const BANK = [
  { tag: 'شكل 0/0', tex: '\\lim_{x\\to 2}\\frac{x^2-4}{x-2}', tool: 'factor', res: '$= 4$' },
  { tag: 'شكل 0/0', tex: '\\lim_{x\\to 1}\\frac{x^3-1}{x-1}', tool: 'factor', res: '$= 3$' },
  { tag: 'شكل 0/0', tex: '\\lim_{x\\to 0}\\frac{\\sqrt{x+1}-1}{x}', tool: 'conj', res: '$= \\frac{1}{2}$' },
  { tag: 'شكل ∞−∞', tex: '\\lim_{x\\to +\\infty}(\\sqrt{x^2+x}-x)', tool: 'conj', res: '$= \\frac{1}{2}$' },
  { tag: 'شكل 0/0', tex: '\\lim_{x\\to 4}\\frac{\\sqrt{x}-2}{x-4}', tool: 'conj', res: '$= \\frac{1}{4}$' },
  { tag: 'شكل ∞/∞', tex: '\\lim_{x\\to +\\infty}\\frac{3x^2-x+1}{2x^2+5}', tool: 'deg', res: '$= \\frac{3}{2}$' },
  { tag: 'شكل ∞/∞', tex: '\\lim_{x\\to -\\infty}\\frac{x^3+2x}{x^2-1}', tool: 'deg', res: '$= -\\infty$' },
  { tag: 'تأطير / مقارنة', tex: '\\lim_{x\\to 0} x^2\\cos\\left(\\frac{1}{x}\\right)', tool: 'deg', res: '$= 0$' },
  { tag: 'نهاية اعتيادية', tex: '\\lim_{x\\to 0}\\frac{\\sin(3x)}{x}', tool: 'std', res: '$= 3$' },
  { tag: 'نهاية اعتيادية', tex: '\\lim_{x\\to 0}\\frac{1-\\cos x}{x^2}', tool: 'std', res: '$= \\frac{1}{2}$' },
  { tag: 'نهاية اعتيادية', tex: '\\lim_{x\\to +\\infty}\\frac{\\ln x}{x}', tool: 'std', res: '$= 0$' },
  { tag: 'نهاية اعتيادية', tex: '\\lim_{x\\to +\\infty}\\frac{e^x}{x^2}', tool: 'std', res: '$= +\\infty$' },
  { tag: 'نهاية اعتيادية', tex: '\\lim_{x\\to 0^+}\\ x\\ln x', tool: 'std', res: '$= 0$' },
  { tag: 'شكل 0/0', tex: '\\lim_{x\\to -1}\\frac{x^2+3x+2}{x+1}', tool: 'factor', res: '$= 1$' }
];

function renderMixed(el, t) {
  if (!el) return;
  if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, t);
  else el.textContent = t;
}
function renderTex(el, t) {
  if (!el) return;
  if (window.MathKaTeX?.renderLatex) window.MathKaTeX.renderLatex(el, t, false);
  else el.textContent = t;
}

const state = {
  running: false,
  score: 0,
  combo: 0,
  lives: 3,
  cleared: 0,
  current: null,
  z: 0, // 0 far -> 1 impact
  speed: 0.14,
  scroll: 0,
  toastTimer: 0,
  lastTime: 0
};

function showToast(msg, color = '#22d3ee') {
  renderMixed(toastEl, msg);
  toastEl.style.borderColor = color;
  toastEl.classList.add('show');
  state.toastTimer = 1.65;
}

function nextBarrier() {
  state.current = BANK[Math.floor(Math.random() * BANK.length)];
  state.z = 0;
  incTag.textContent = state.current.tag;
  renderTex(incLatex, state.current.tex);
  incomingCard.classList.remove('hidden');
}

function fireTool(tool) {
  if (!state.running || !state.current) return;
  if (tool === state.current.tool) {
    state.combo++;
    state.cleared++;
    state.speed = Math.min(0.32, 0.13 + state.cleared * 0.011);
    const gain = 100 * Math.min(5, 1 + Math.floor(state.combo / 2));
    state.score += gain;
    sfx.hit(state.combo);
    fx.freeze(0.035);
    fx.shake(6, 0.14);
    fx.flash('#34d399', 0.16);
    fx.spawnBurst(canvas.clientWidth * 0.5, canvas.clientHeight * 0.42, '#34d399', 26, 260, 3.4, 90);
    fx.spawnRing(canvas.clientWidth * 0.5, canvas.clientHeight * 0.42, '#22d3ee', 95, 0.35);
    fx.spawnText(canvas.clientWidth * 0.5, canvas.clientHeight * 0.38, `+${gain}`, '#fde047', 22, 0.75);
    showToast(`حطّمته! النتيجة ${state.current.res}`, '#10b981');
    saveGameMastery(GAME_ID, { score: state.score, combo: state.combo, cleared: state.cleared, masteryPct: Math.min(100, state.cleared * 10) });
    nextBarrier();
  } else {
    state.combo = 0;
    state.lives--;
    sfx.error();
    fx.shake(9, 0.2);
    fx.flash('#f43f5e', 0.22);
    showToast('أداة خاطئة! تحقّق من نوع الشكل غير المحدد.', '#f43f5e');
    if (state.lives <= 0) endGame();
  }
  updateHUD();
}

function startGame() {
  sfx.unlock(); sfx.warp();
  state.running = true;
  state.score = 0; state.combo = 0; state.lives = 3; state.cleared = 0; state.speed = 0.13;
  startOverlay.classList.add('hidden');
  overOverlay.classList.add('hidden');
  saveGameMastery(GAME_ID, { incrementPlay: true });
  nextBarrier();
  updateHUD();
}

function endGame() {
  state.running = false;
  incomingCard.classList.add('hidden');
  sfx.burst();
  renderMixed(document.getElementById('overStats'), `النقاط: ${state.score} · الحواجز المحطمة: ${state.cleared} · الإتقان: ${Math.min(100, state.cleared * 10)}%`);
  overOverlay.classList.remove('hidden');
}

function updateHUD() {
  statScore.textContent = String(state.score);
  statCombo.textContent = `×${Math.max(1, state.combo)}`;
  statLives.textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives));
}

function drawTunnel(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#040611';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5, cy = h * 0.42;
  ctx.save();
  fx.applyShake(ctx);

  // Retro neon cyber tunnel rings (js13k aesthetic)
  for (let i = 0; i < 10; i++) {
    const p = ((i / 10) + state.scroll) % 1;
    const scale = Math.pow(p, 2.2);
    const rx = scale * w * 0.65;
    const ry = scale * h * 0.55;
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.08 + p * 0.42})`;
    ctx.lineWidth = 1 + p * 2;
    ctx.strokeRect(cx - rx, cy - ry, rx * 2, ry * 2);
  }
  // Radial speed lines
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.16)';
  ctx.lineWidth = 1.2;
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * w * 0.7, cy + Math.sin(ang) * h * 0.7);
    ctx.stroke();
  }

  // Danger ring around card
  if (state.running && state.current) {
    const pct = state.z;
    incomingCard.style.top = `${14 + pct * 32}%`;
    incomingCard.style.transform = `translateX(-50%) scale(${0.86 + pct * 0.26})`;
    incomingCard.style.borderColor = pct > 0.75 ? '#f43f5e' : '#38bdf8';
  }

  fx.draw(ctx, w, h);
  ctx.restore();
}

function loop(now) {
  const dt = Math.min(0.05, state.lastTime ? (now - state.lastTime) / 1000 : 0.016);
  state.lastTime = now;
  const info = fitCanvasHiDPI(canvas);

  if (gamepad.poll()) {
    if (!state.running && gamepad.isJustPressed('cross')) startGame();
    else if (state.running) {
      if (gamepad.isJustPressed('cross')) fireTool('factor');
      if (gamepad.isJustPressed('square')) fireTool('conj');
      if (gamepad.isJustPressed('circle')) fireTool('deg');
      if (gamepad.isJustPressed('triangle')) fireTool('std');
    }
  }

  if (fx.hitstop > 0) fx.hitstop -= dt;
  else {
    state.scroll = (state.scroll + dt * (state.running ? 0.45 + state.speed : 0.18)) % 1;
    if (state.running && state.current) {
      state.z += dt * state.speed;
      if (state.z >= 1) {
        state.lives--;
        state.combo = 0;
        sfx.burst();
        fx.shake(12, 0.28);
        fx.flash('#f43f5e', 0.28);
        showToast(`اصطدام! النتيجة كانت ${state.current.res}`, '#f43f5e');
        if (state.lives <= 0) endGame();
        else nextBarrier();
        updateHUD();
      }
    }
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) toastEl.classList.remove('show');
    }
    fx.update(dt);
  }
  drawTunnel(info.ctx, info.width, info.height);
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

  document.querySelectorAll('.weapon-btn').forEach(b => b.addEventListener('click', () => fireTool(b.dataset.tool)));
  document.getElementById('btnStart').addEventListener('click', startGame);
  document.getElementById('btnRestart').addEventListener('click', startGame);
  document.getElementById('btnCodex').addEventListener('click', () => codexOverlay.classList.toggle('hidden'));
  document.getElementById('btnCloseCodex').addEventListener('click', () => codexOverlay.classList.add('hidden'));
  document.getElementById('btnAudio').addEventListener('click', e => { e.currentTarget.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });

  window.addEventListener('keydown', e => {
    if (e.code === 'Space' && !state.running) { e.preventDefault(); startGame(); return; }
    if (e.key === '1') fireTool('factor');
    else if (e.key === '2') fireTool('conj');
    else if (e.key === '3') fireTool('deg');
    else if (e.key === '4') fireTool('std');
    else if (e.key === 'h' || e.key === 'H') codexOverlay.classList.toggle('hidden');
    else if (e.key === 'Escape') codexOverlay.classList.add('hidden');
  });

  requestAnimationFrame(loop);
}
init();
