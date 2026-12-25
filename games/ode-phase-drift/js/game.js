/**
 * ODE Phase Drift — 2BAC PC Équations Différentielles (Ch. 9)
 * Live slope field + RK4 lightcraft pilot through target solution gates
 */

import { gamepad } from '../../../shared/gamepad.js';
import { ArcadeSFX, FXPool, fitCanvasHiDPI, saveGameMastery } from '../../../shared/arcade-fx.js';

const GAME_ID = 'ode-phase-drift';
const sfx = new ArcadeSFX();
const fx = new FXPool(300, 28);

const canvas = document.getElementById('odeCanvas');
const hudPrompt = document.getElementById('hudPrompt');
const toastEl = document.getElementById('toast');
const statLevel = document.getElementById('statLevel');
const statScore = document.getElementById('statScore');
const eqLatex = document.getElementById('eqLatex');
const solLatex = document.getElementById('solLatex');
const charInfo = document.getElementById('charInfo');
const deltaBadge = document.getElementById('deltaBadge');
const gateInfo = document.getElementById('gateInfo');
const codexOverlay = document.getElementById('codexOverlay');
const winOverlay = document.getElementById('winOverlay');

const slA = document.getElementById('slA');
const slB = document.getElementById('slB');
const slY0 = document.getElementById('slY0');
const slYp0 = document.getElementById('slYp0');
const rowYp0 = document.getElementById('rowYp0');
const valA = document.getElementById('valA');
const valB = document.getElementById('valB');
const valY0 = document.getElementById('valY0');
const valYp0 = document.getElementById('valYp0');

const CODEX = [
  ['المعادلة $y\' = ay$ ($a\\neq 0$)', 'الحل العام على $\\mathbb{R}$ هو $y(x) = C e^{ax}$ حيث $C \\in \\mathbb{R}$ ثابتة تُحدّد بالشرط البدئي.'],
  ['المعادلة $y\' = ay + b$ ($a\\neq 0$)', 'الحل العام: $y(x) = C e^{ax} - \\frac{b}{a}$، وحلّها الثابت (نقطة التوازن) هو $y_{eq} = -\\frac{b}{a}$.'],
  ['المعادلة المميزة للرتبة 2', 'لـ $y\'\' + ay\' + by = 0$ نكتب $r^2 + ar + b = 0$ ونحسب المميز $\\Delta = a^2 - 4b$.'],
  ['الحالة $\\Delta > 0$ (جذران حقيقيان)', '$r_1, r_2 \\in \\mathbb{R}$ ومنه $y(x) = \\alpha e^{r_1 x} + \\beta e^{r_2 x}$.'],
  ['الحالة $\\Delta = 0$ (جذر مزدوج)', '$r = -\\frac{a}{2}$ ومنه $y(x) = (\\alpha x + \\beta)e^{rx}$ (تخامد حرج).'],
  ['الحالة $\\Delta < 0$ (جذران عقديان)', '$r = p \\pm iq$ ومنه $y(x) = e^{px}(\\alpha\\cos(qx) + \\beta\\sin(qx))$ (تذبذب).']
];

// 8 escalating handcrafted missions (4 Order 1 + 4 Order 2)
const MISSIONS = [
  { order: 1, title: 'نمو أسي نقي', target: { a: 0.4, b: 0, y0: 0.8, yp0: 0 }, hint: 'اضبط $a=0.4,\\; b=0,\\; y(0)=0.8$' },
  { order: 1, title: 'التوازن والاستقرار', target: { a: -1, b: 3, y0: 0, yp0: 0 }, hint: 'نقطة التوازن $y_{eq} = -\\frac{b}{a} = 3$' },
  { order: 1, title: 'تبريد نيوتن (نحو الصفر)', target: { a: -0.8, b: 0, y0: 3.4, yp0: 0 }, hint: '$a < 0$ يفرض تناقصاً أسياً نحو $0$' },
  { order: 1, title: 'توازن سالب', target: { a: -1.2, b: -2.4, y0: 2.2, yp0: 0 }, hint: 'التقارب نحو $y_{eq} = -2$ عند $+\\infty$' },
  { order: 2, title: 'هزاز توافقي بسيط', target: { a: 0, b: 4, y0: 2.4, yp0: 0 }, hint: '$y\'\' + 4y = 0 \\implies \\omega = 2$' },
  { order: 2, title: 'تذبذب متخامد ($\\Delta < 0$)', target: { a: 0.6, b: 5, y0: 2.6, yp0: 0 }, hint: '$a > 0$ يضيف تخامداً $e^{-0.3x}$' },
  { order: 2, title: 'جذران حقيقيان ($\\Delta > 0$)', target: { a: 2, b: 0.8, y0: 2.8, yp0: -1.6 }, hint: 'اضبط $a=2,\\; b=0.8$ (نزول بدون تذبذب)' },
  { order: 2, title: 'التخامد الحرج ($\\Delta = 0$)', target: { a: 2, b: 1, y0: 2.2, yp0: 2 }, hint: '$r^2+2r+1=0 \\implies (r+1)^2=0$' }
];

const state = {
  level: 0,
  mode: 'mission', // 'mission' | 'sandbox'
  order: 1,
  a: -1, b: 2, y0: 0, yp0: 1,
  score: 0,
  cleared: 0,
  gates: [],
  launching: false,
  probeX: 0,
  hitGates: new Set(),
  toastTimer: 0,
  lastTime: 0
};

function fmt(n) {
  const v = Math.abs(n) < 0.005 ? 0 : n;
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, '');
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

function showToast(msg, color = '#f472b6') {
  renderMixed(toastEl, msg);
  toastEl.style.borderColor = color;
  toastEl.classList.add('show');
  state.toastTimer = 2.4;
}

// Analytical solution evaluator for exact accuracy
function evalSolution(x, order, a, b, y0, yp0) {
  if (order === 1) {
    if (Math.abs(a) < 1e-4) return y0 + b * x;
    const eq = -b / a;
    return (y0 - eq) * Math.exp(a * x) + eq;
  }
  const disc = a * a - 4 * b;
  if (disc > 1e-4) {
    const s = Math.sqrt(disc);
    const r1 = (-a + s) / 2;
    const r2 = (-a - s) / 2;
    const c1 = (yp0 - r2 * y0) / (r1 - r2);
    const c2 = y0 - c1;
    return c1 * Math.exp(r1 * x) + c2 * Math.exp(r2 * x);
  }
  if (Math.abs(disc) <= 1e-4) {
    const r = -a / 2;
    const c2 = y0;
    const c1 = yp0 - r * y0;
    return (c1 * x + c2) * Math.exp(r * x);
  }
  const p = -a / 2;
  const q = Math.sqrt(-disc) / 2;
  const alpha = y0;
  const beta = (yp0 - p * y0) / q;
  return Math.exp(p * x) * (alpha * Math.cos(q * x) + beta * Math.sin(q * x));
}

function loadMission(idx) {
  state.level = Math.max(0, Math.min(MISSIONS.length - 1, idx));
  state.mode = 'mission';
  const m = MISSIONS[state.level];
  state.order = m.order;
  state.launching = false;
  state.probeX = 0;
  state.hitGates = new Set();

  // Offset initial sliders slightly so player solves it!
  state.a = m.target.a === 0 ? 0.6 : Number((m.target.a + (idx % 2 === 0 ? 0.8 : -0.6)).toFixed(1));
  state.b = Number((m.target.b + (idx % 2 === 0 ? -1 : 1)).toFixed(1));
  state.y0 = Number((m.target.y0 + (m.order === 1 ? 0.8 : -0.8)).toFixed(1));
  state.yp0 = m.order === 2 ? Number((m.target.yp0 + 0.8).toFixed(1)) : 0;

  syncSliders();
  // Generate 5 target gates along exact target solution
  state.gates = [0.8, 1.8, 2.9, 4.0, 5.1].map(gx => ({
    x: gx,
    y: evalSolution(gx, m.order, m.target.a, m.target.b, m.target.y0, m.target.yp0)
  }));
  updateUI();
}

function syncSliders() {
  slA.value = state.a; slB.value = state.b; slY0.value = state.y0; slYp0.value = state.yp0;
  rowYp0.style.display = state.order === 2 ? 'flex' : 'none';
  document.getElementById('btnOrder1').classList.toggle('active', state.mode === 'mission' && state.order === 1);
  document.getElementById('btnOrder2').classList.toggle('active', state.mode === 'mission' && state.order === 2);
  document.getElementById('btnSandbox').classList.toggle('active', state.mode === 'sandbox');
}

function updateUI() {
  valA.textContent = fmt(state.a);
  valB.textContent = fmt(state.b);
  valY0.textContent = fmt(state.y0);
  valYp0.textContent = fmt(state.yp0);
  statLevel.textContent = state.mode === 'sandbox' ? 'حر' : `${state.level + 1}/${MISSIONS.length}`;
  statScore.textContent = String(state.score);

  if (state.order === 1) {
    renderTex(eqLatex, `y' = ${fmt(state.a)}y ${state.b >= 0 ? '+' : '-'} ${fmt(Math.abs(state.b))}`);
    if (Math.abs(state.a) < 1e-4) {
      renderTex(solLatex, `y(x) = ${fmt(state.y0)} + ${fmt(state.b)}x`);
      renderMixed(charInfo, 'حالة خطية ($a=0$): ميل ثابت.');
    } else {
      const eq = -state.b / state.a;
      const c = state.y0 - eq;
      renderTex(solLatex, `y(x) = ${fmt(c)} e^{${fmt(state.a)}x} ${eq >= 0 ? '+' : '-'} ${fmt(Math.abs(eq))}`);
      renderMixed(charInfo, `التوازن: $y_{eq} = -\\frac{b}{a} = ${fmt(eq)}$`);
    }
    deltaBadge.className = 'delta-badge delta-pos';
    deltaBadge.textContent = 'الرتبة الأولى (خطية بمُعاملات ثابتة)';
  } else {
    renderTex(eqLatex, `y'' + (${fmt(state.a)})y' + (${fmt(state.b)})y = 0`);
    const disc = state.a * state.a - 4 * state.b;
    renderMixed(charInfo, `المميزة: $r^2 + ${fmt(state.a)}r + ${fmt(state.b)} = 0 \\;(\\Delta = ${fmt(disc)})$`);
    if (disc > 1e-4) {
      const s = Math.sqrt(disc);
      renderTex(solLatex, `r_1=${fmt((-state.a + s) / 2)},\\; r_2=${fmt((-state.a - s) / 2)}`);
      deltaBadge.className = 'delta-badge delta-pos';
      deltaBadge.textContent = 'Δ > 0 — جذران حقيقيان (تخامد فوق حرج)';
    } else if (Math.abs(disc) <= 1e-4) {
      renderTex(solLatex, `r = ${fmt(-state.a / 2)}\\;(\\text{مزدوج})`);
      deltaBadge.className = 'delta-badge delta-zero';
      deltaBadge.textContent = 'Δ = 0 — جذر مزدوج (تخامد حرج)';
    } else {
      const p = -state.a / 2, q = Math.sqrt(-disc) / 2;
      renderTex(solLatex, `r = ${fmt(p)} \\pm ${fmt(q)}i`);
      deltaBadge.className = 'delta-badge delta-neg';
      deltaBadge.textContent = 'Δ < 0 — نظام متذبذب (cos / sin)';
    }
  }

  if (state.mode === 'sandbox') {
    renderMixed(hudPrompt, 'مختبر المعادلات التفاضلية الحر — استكشف حقل المماسات!');
    renderMixed(gateInfo, 'عدّل المعاملات وشاهد تحوّل الحل بين النمو، التخامد، والتذبذب.');
  } else {
    const m = MISSIONS[state.level];
    renderMixed(hudPrompt, `المهمة ${state.level + 1}: ${m.title}`);
    renderMixed(gateInfo, `البوابات المصابة: ${state.hitGates.size}/${state.gates.length} · ${m.hint}`);
  }
}

function launchProbe() {
  sfx.unlock();
  sfx.warp();
  state.launching = true;
  state.probeX = 0;
  state.hitGates = new Set();
  updateUI();
}

let viewW = 800, viewH = 540;
const xMin = -0.6, xMax = 5.8, yMin = -4.2, yMax = 4.6;
function wx(x) { return ((x - xMin) / (xMax - xMin)) * viewW; }
function wy(y) { return viewH - ((y - yMin) / (yMax - yMin)) * viewH; }

function draw(ctx) {
  ctx.clearRect(0, 0, viewW, viewH);
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  fx.applyShake(ctx);

  // Grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 5; x++) {
    ctx.beginPath(); ctx.moveTo(wx(x), 0); ctx.lineTo(wx(x), viewH); ctx.stroke();
  }
  for (let y = -4; y <= 4; y++) {
    ctx.beginPath(); ctx.moveTo(0, wy(y)); ctx.lineTo(viewW, wy(y)); ctx.stroke();
  }

  // Slope field for Order 1
  if (state.order === 1) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.4;
    for (let x = 0; x <= 5.5; x += 0.45) {
      for (let y = -3.8; y <= 4.2; y += 0.55) {
        const slope = state.a * y + state.b;
        const ang = Math.atan(slope);
        const px = wx(x), py = wy(y);
        const len = 10;
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(ang) * len, py + Math.sin(ang) * len);
        ctx.lineTo(px + Math.cos(ang) * len, py - Math.sin(ang) * len);
        ctx.stroke();
      }
    }
    // Equilibrium asymptote
    if (Math.abs(state.a) >= 1e-4) {
      const eq = -state.b / state.a;
      if (eq >= yMin && eq <= yMax) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, wy(eq)); ctx.lineTo(viewW, wy(eq)); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fde047';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(`y_eq = ${fmt(eq)}`, viewW - 76, wy(eq) - 8);
      }
    }
  }

  // Axes
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.48)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, wy(0)); ctx.lineTo(viewW, wy(0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx(0), 0); ctx.lineTo(wx(0), viewH); ctx.stroke();

  // Live analytical curve
  ctx.strokeStyle = '#f472b6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i <= 260; i++) {
    const x = (i / 260) * 5.6;
    const y = evalSolution(x, state.order, state.a, state.b, state.y0, state.yp0);
    if (!Number.isFinite(y) || Math.abs(y) > 25) { started = false; continue; }
    const px = wx(x), py = wy(y);
    if (!started) { ctx.moveTo(px, py); started = true; }
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Initial point (0, y0)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(wx(0), wy(state.y0), 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();

  // Target gates (mission mode)
  if (state.mode === 'mission') {
    state.gates.forEach((g, idx) => {
      const gx = wx(g.x), gy = wy(g.y);
      const hit = state.hitGates.has(idx);
      ctx.strokeStyle = hit ? '#10b981' : '#fde047';
      ctx.fillStyle = hit ? 'rgba(16,185,129,0.28)' : 'rgba(253,224,71,0.16)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(gx, gy, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hit ? '#a7f3d0' : '#fef08a';
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hit ? '✓' : `G${idx + 1}`, gx, gy + 4);
    });
  }

  // Probe craft
  if (state.launching) {
    const pyVal = evalSolution(state.probeX, state.order, state.a, state.b, state.y0, state.yp0);
    if (Number.isFinite(pyVal) && Math.abs(pyVal) < 20) {
      const px = wx(state.probeX), py = wy(pyVal);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3; ctx.stroke();
      fx.spawnBurst(px, py, '#f472b6', 1, 25, 2.3, 0);
    }
  }

  fx.draw(ctx, viewW, viewH);
  ctx.restore();
}

function loop(now) {
  const dt = Math.min(0.05, state.lastTime ? (now - state.lastTime) / 1000 : 0.016);
  state.lastTime = now;
  const info = fitCanvasHiDPI(canvas);
  viewW = info.width; viewH = info.height;

  if (gamepad.poll()) {
    if (gamepad.isJustPressed('cross')) launchProbe();
    if (gamepad.isJustPressed('triangle')) codexOverlay.classList.toggle('hidden');
    if (gamepad.isJustPressed('circle')) codexOverlay.classList.add('hidden');
    if (Math.abs(gamepad.axes.leftX) > 0.25) {
      state.a = Math.max(-4, Math.min(4, state.a + gamepad.axes.leftX * dt * 1.4));
      syncSliders(); updateUI();
    }
    if (Math.abs(gamepad.axes.leftY) > 0.25) {
      state.b = Math.max(-4, Math.min(6, state.b - gamepad.axes.leftY * dt * 1.8));
      syncSliders(); updateUI();
    }
  }

  if (state.launching) {
    state.probeX += dt * 1.95;
    if (state.mode === 'mission') {
      state.gates.forEach((g, idx) => {
        if (state.hitGates.has(idx)) return;
        if (Math.abs(state.probeX - g.x) < 0.14) {
          const yNow = evalSolution(g.x, state.order, state.a, state.b, state.y0, state.yp0);
          if (Math.abs(yNow - g.y) <= 0.48) {
            state.hitGates.add(idx);
            state.score += 60;
            sfx.hit(state.hitGates.size);
            fx.spawnRing(wx(g.x), wy(g.y), '#10b981', 42, 0.36);
            fx.spawnBurst(wx(g.x), wy(g.y), '#34d399', 14, 160, 2.8, 40);
            updateUI();
          }
        }
      });
    }
    if (state.probeX >= 5.5) {
      state.launching = false;
      if (state.mode === 'mission') {
        if (state.hitGates.size === state.gates.length) {
          state.cleared = Math.max(state.cleared, state.level + 1);
          state.score += 200;
          sfx.win();
          fx.flash('#10b981', 0.18);
          saveGameMastery(GAME_ID, {
            score: state.score,
            cleared: state.cleared,
            masteryPct: Math.round((state.cleared / MISSIONS.length) * 100)
          });
          showToast('إتقان كامل 5/5! جاري الانتقال للمهمة التالية...', '#10b981');
          setTimeout(() => {
            if (state.level < MISSIONS.length - 1) loadMission(state.level + 1);
            else {
              renderMixed(document.getElementById('winText'), `مجموع النقاط: ${state.score} · أتقنت الرتبة 1 والرتبة 2 بالكامل!`);
              winOverlay.classList.remove('hidden');
            }
          }, 950);
        } else {
          sfx.error();
          fx.shake(7, 0.18);
          showToast(`أصبت ${state.hitGates.size}/5 بوابات — عدّل المعاملات وأعد الإطلاق!`, '#f59e0b');
        }
      }
      updateUI();
    }
  }

  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) toastEl.classList.remove('show');
  }
  fx.update(dt);
  draw(info.ctx);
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

  const onSlide = () => {
    state.a = parseFloat(slA.value);
    state.b = parseFloat(slB.value);
    state.y0 = parseFloat(slY0.value);
    state.yp0 = parseFloat(slYp0.value);
    state.launching = false;
    state.hitGates = new Set();
    updateUI();
  };
  [slA, slB, slY0, slYp0].forEach(el => el.addEventListener('input', onSlide));

  document.getElementById('btnLaunch').addEventListener('click', launchProbe);
  document.getElementById('btnHint').addEventListener('click', () => {
    if (state.mode !== 'mission') return;
    const t = MISSIONS[state.level].target;
    showToast(`تلميح: $a=${t.a},\\; b=${t.b},\\; y(0)=${t.y0}${state.order === 2 ? `,\\; y'(0)=${t.yp0}` : ''}$`, '#38bdf8');
  });
  document.getElementById('btnNext').addEventListener('click', () => loadMission((state.level + 1) % MISSIONS.length));
  document.getElementById('btnOrder1').addEventListener('click', () => loadMission(0));
  document.getElementById('btnOrder2').addEventListener('click', () => loadMission(4));
  document.getElementById('btnSandbox').addEventListener('click', () => {
    state.mode = 'sandbox';
    state.order = state.order === 1 ? 2 : 1;
    syncSliders(); updateUI();
    showToast(`المختبر الحر — الرتبة ${state.order}`, '#38bdf8');
  });
  document.getElementById('btnCodex').addEventListener('click', () => codexOverlay.classList.toggle('hidden'));
  document.getElementById('btnCloseCodex').addEventListener('click', () => codexOverlay.classList.add('hidden'));
  document.getElementById('btnAudio').addEventListener('click', e => { e.currentTarget.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });
  document.getElementById('btnReplay').addEventListener('click', () => { winOverlay.classList.add('hidden'); state.score = 0; loadMission(0); });

  window.addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); launchProbe(); }
    else if (e.key === 'h' || e.key === 'H') codexOverlay.classList.toggle('hidden');
    else if (e.key === 'Escape') codexOverlay.classList.add('hidden');
  });

  saveGameMastery(GAME_ID, { incrementPlay: true });
  loadMission(0);
  requestAnimationFrame(loop);
}
init();
