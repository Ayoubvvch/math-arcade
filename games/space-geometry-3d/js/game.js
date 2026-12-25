/**
 * Space Geometry 3D — 2BAC PC Géométrie dans l'Espace (Ch. 10)
 * Pure-math 3D projection engine (zero external 3D libs, js13k ethos)
 */

import { gamepad } from '../../../shared/gamepad.js';
import { ArcadeSFX, FXPool, fitCanvasHiDPI, saveGameMastery } from '../../../shared/arcade-fx.js';

const GAME_ID = 'space-geometry-3d';
const sfx = new ArcadeSFX();
const fx = new FXPool(240, 24);

const canvas = document.getElementById('spaceCanvas');
const hudPrompt = document.getElementById('hudPrompt');
const toastEl = document.getElementById('toast');
const statScore = document.getElementById('statScore');
const statMastery = document.getElementById('statMastery');
const sphereStats = document.getElementById('sphereStats');
const crossStats = document.getElementById('crossStats');
const quizBar = document.getElementById('quizBar');
const codexOverlay = document.getElementById('codexOverlay');

const CODEX = [
  ['الجداء السلمي والمسافة', '$\\vec{u}\\cdot\\vec{v} = xx\'+yy\'+zz\'$ و $\\vec{u}\\perp\\vec{v} \\iff \\vec{u}\\cdot\\vec{v}=0$.'],
  ['معادلة المستوى والمتجهة المنظمية', '$(P): ax+by+cz+d=0$ منظميته $\\vec{n}(a,b,c)$ و $d(\\Omega,P)=\\frac{|ax_0+by_0+cz_0+d|}{\\sqrt{a^2+b^2+c^2}}$.'],
  ['معادلة الفلكة $(S(\\Omega, R))$', '$(x-a)^2+(y-b)^2+(z-c)^2 = R^2$ أو $\\overrightarrow{AM}\\cdot\\overrightarrow{BM}=0$.'],
  ['تقاطع فلكة ومستوى', '$d<R$: دائرة شعاعها $r=\\sqrt{R^2-d^2}$؛ $d=R$: مماس؛ $d>R$: فارغ.'],
  ['الجداء المتجهي $\\vec{u}\\wedge\\vec{v}$', 'متجهة عمودية على $\\vec{u}$ و $\\vec{v}$ ومنظمها $\\|\\vec{u}\\wedge\\vec{v}\\|=\\|\\vec{u}\\|\\|\\vec{v}\\|\\sin\\theta$.'],
  ['مساحة المثلث ABC', '$\\mathcal{S}_{ABC} = \\frac{1}{2}\\|\\overrightarrow{AB}\\wedge\\overrightarrow{AC}\\|$ و $d(M,(AB))=\\frac{\\|\\overrightarrow{AM}\\wedge\\overrightarrow{AB}\\|}{\\|\\overrightarrow{AB}\\|}$.']
];

const QUIZ_BANK = [
  {
    q: 'لتكن الفلكة $(S)$ مركزها $\\Omega$ وشعاعها $R=5$، ومستوى $(P)$ بحيث $d(\\Omega,P)=3$. ما تقاطعهما؟',
    choices: ['دائرة شعاعها $r=4$', 'نقطة وحيدة (مماس)', 'المجموعة الفارغة $\\emptyset$', 'دائرة شعاعها $r=2$'],
    ans: 0,
    exp: '$d<R \\implies r = \\sqrt{5^2-3^2} = \\sqrt{16} = 4$.'
  },
  {
    q: 'ما المتجهة المنظمية للمستوى $(P): 2x - y + 3z - 7 = 0$؟',
    choices: ['$\\vec{n}(2,-1,3)$', '$\\vec{n}(2,1,-7)$', '$\\vec{n}(-1,3,-7)$', '$\\vec{n}(2,1,3)$'],
    ans: 0,
    exp: 'معاملات $x, y, z$ هي إحداثيات $\\vec{n}$.'
  },
  {
    q: 'متى تكون المتجهتان $\\vec{u}$ و $\\vec{v}$ مستقيميتين؟',
    choices: ['$\\vec{u}\\wedge\\vec{v} = \\vec{0}$', '$\\vec{u}\\cdot\\vec{v} = 0$', '$\\|\\vec{u}\\|=\\|\\vec{v}\\|$', '$\\vec{u}+\\vec{v}=\\vec{0}$'],
    ans: 0,
    exp: '$\\sin\\theta = 0 \\iff \\vec{u}\\wedge\\vec{v} = \\vec{0}$.'
  },
  {
    q: 'ما مساحة المثلث $ABC$ بدلالة الجداء المتجهي؟',
    choices: ['$\\frac{1}{2}\\|\\overrightarrow{AB}\\wedge\\overrightarrow{AC}\\|$', '$\\|\\overrightarrow{AB}\\wedge\\overrightarrow{AC}\\|$', '$\\frac{1}{2}|\\overrightarrow{AB}\\cdot\\overrightarrow{AC}|$', '$\\|\\overrightarrow{AB}\\|\\cdot\\|\\overrightarrow{AC}\\|$'],
    ans: 0,
    exp: 'منظم الجداء المتجهي هو مساحة متوازي الأضلاع، فنصفه هو مساحة المثلث.'
  },
  {
    q: 'المستوى $(P): x+2y-2z+3=0$ والمستقيم $(D)$ موجهه $\\vec{u}(2,4,-4)$. ما وضعهما؟',
    choices: ['$(D) \\perp (P)$ لأن $\\vec{u}=2\\vec{n}$', '$(D) \\parallel (P)$', '$(D) \\subset (P)$', 'متقاطعان غير متعامدين'],
    ans: 0,
    exp: '$\\vec{u}$ و $\\vec{n}(1,2,-2)$ مستقيميتان، إذن المستقيم عمودي على المستوى.'
  },
  {
    q: 'ما شعاع ومركز الفلكة $x^2+y^2+z^2 - 4x + 2y - 4 = 0$؟',
    choices: ['$\\Omega(2,-1,0)$ و $R=3$', '$\\Omega(-2,1,0)$ و $R=3$', '$\\Omega(2,-1,0)$ و $R=2$', '$\\Omega(4,-2,0)$ و $R=4$'],
    ans: 0,
    exp: '$(x-2)^2 + (y+1)^2 + z^2 = 4+1+4 = 9 = 3^2$.'
  }
];

function fmt(n) { return Number(n).toFixed(2).replace(/\.?0+$/, ''); }
function renderMixed(el, t) {
  if (!el) return;
  if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(el, t);
  else el.textContent = t;
}

const state = {
  mode: 'sphere', // 'sphere' | 'cross' | 'quiz'
  yaw: 0.65,
  pitch: 0.48,
  R: 2.0,
  h: 1.2,
  angDeg: 90,
  score: 0,
  cleared: 0,
  quizIdx: 0,
  quizLocked: false,
  dragging: false,
  lastPtr: { x: 0, y: 0 },
  toastTimer: 0,
  lastTime: 0
};

function showToast(msg, color = '#a78bfa') {
  renderMixed(toastEl, msg);
  toastEl.style.borderColor = color;
  toastEl.classList.add('show');
  state.toastTimer = 2.2;
}

function project(x, y, z, w, h) {
  // Yaw around Z axis, pitch around X axis
  const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
  const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
  const x1 = x * cy - y * sy;
  const y1 = x * sy + y * cy;
  const z1 = z;
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;
  const fov = 7.5;
  const dist = fov + y2;
  const scale = (Math.min(w, h) * 0.78) / Math.max(1.5, dist);
  return { sx: w * 0.5 + x1 * scale, sy: h * 0.52 - z2 * scale, depth: dist, scale };
}

function drawLine3D(ctx, a, b, w, h, color, width = 1.5, dash = []) {
  const p1 = project(a[0], a[1], a[2], w, h);
  const p2 = project(b[0], b[1], b[2], w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
  ctx.setLineDash([]);
}

function drawArrow3D(ctx, origin, vec, w, h, color, label) {
  const end = [origin[0] + vec[0], origin[1] + vec[1], origin[2] + vec[2]];
  drawLine3D(ctx, origin, end, w, h, color, 3);
  const p = project(end[0], end[1], end[2], w, h);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(p.sx, p.sy, 4.5, 0, Math.PI * 2); ctx.fill();
  if (label) {
    ctx.font = '800 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, p.sx + 10, p.sy - 8);
  }
}

function drawCircle3D(ctx, cx, cy, cz, radius, plane, w, h, color, width = 1.4, dash = []) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  const segs = 48;
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2;
    let x = cx, y = cy, z = cz;
    if (plane === 'xy') { x += radius * Math.cos(t); y += radius * Math.sin(t); }
    else if (plane === 'xz') { x += radius * Math.cos(t); z += radius * Math.sin(t); }
    else { y += radius * Math.cos(t); z += radius * Math.sin(t); }
    const p = project(x, y, z, w, h);
    if (i === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

function draw(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
  bg.addColorStop(0, '#12122c');
  bg.addColorStop(1, '#040611');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Base floor grid (z=0)
  for (let i = -3; i <= 3; i++) {
    drawLine3D(ctx, [i, -3, 0], [i, 3, 0], w, h, 'rgba(148,163,184,0.12)', 1);
    drawLine3D(ctx, [-3, i, 0], [3, i, 0], w, h, 'rgba(148,163,184,0.12)', 1);
  }

  // Orthonormal frame (O; i, j, k)
  drawArrow3D(ctx, [0, 0, 0], [2.4, 0, 0], w, h, '#fb7185', 'i');
  drawArrow3D(ctx, [0, 0, 0], [0, 2.4, 0], w, h, '#38bdf8', 'j');
  drawArrow3D(ctx, [0, 0, 0], [0, 0, 2.4], w, h, '#34d399', 'k');

  if (state.mode === 'sphere' || state.mode === 'quiz') {
    const R = state.R;
    // Wireframe sphere centered at O
    drawCircle3D(ctx, 0, 0, 0, R, 'xy', w, h, 'rgba(167,139,250,0.65)', 1.7);
    drawCircle3D(ctx, 0, 0, 0, R, 'xz', w, h, 'rgba(167,139,250,0.45)', 1.4);
    drawCircle3D(ctx, 0, 0, 0, R, 'yz', w, h, 'rgba(167,139,250,0.45)', 1.4);
    for (const lat of [-0.55, 0.55]) {
      const z = R * lat;
      const rr = Math.sqrt(Math.max(0, R * R - z * z));
      drawCircle3D(ctx, 0, 0, z, rr, 'xy', w, h, 'rgba(167,139,250,0.22)', 1);
    }

    // Translucent plane z = h
    const corners = [[-2.8, -2.8, state.h], [2.8, -2.8, state.h], [2.8, 2.8, state.h], [-2.8, 2.8, state.h]]
      .map(c => project(c[0], c[1], c[2], w, h));
    ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.68)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    corners.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy));
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Intersection circle or tangent point
    const d = Math.abs(state.h);
    if (d < R - 0.04) {
      const r = Math.sqrt(R * R - d * d);
      drawCircle3D(ctx, 0, 0, state.h, r, 'xy', w, h, '#fde047', 3);
    } else if (Math.abs(d - R) <= 0.05) {
      const p = project(0, 0, state.h, w, h);
      ctx.fillStyle = '#34d399';
      ctx.beginPath(); ctx.arc(p.sx, p.sy, 7, 0, Math.PI * 2); ctx.fill();
    }
    // Normal distance line ΩH
    drawLine3D(ctx, [0, 0, 0], [0, 0, state.h], w, h, '#fbbf24', 2, [5, 4]);
  } else if (state.mode === 'cross') {
    const a = (state.angDeg * Math.PI) / 180;
    const u = [2.2, 0, 0];
    const v = [2.0 * Math.cos(a), 2.0 * Math.sin(a), 0];
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0]
    ];
    // Shaded parallelogram
    const p0 = project(0, 0, 0, w, h);
    const pu = project(u[0], u[1], u[2], w, h);
    const pv = project(v[0], v[1], v[2], w, h);
    const puv = project(u[0] + v[0], u[1] + v[1], u[2] + v[2], w, h);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
    ctx.beginPath(); ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(pu.sx, pu.sy); ctx.lineTo(puv.sx, puv.sy); ctx.lineTo(pv.sx, pv.sy); ctx.closePath(); ctx.fill();

    drawArrow3D(ctx, [0, 0, 0], u, w, h, '#fb7185', 'u');
    drawArrow3D(ctx, [0, 0, 0], v, w, h, '#38bdf8', 'v');
    drawArrow3D(ctx, [0, 0, 0], [n[0] * 0.55, n[1] * 0.55, n[2] * 0.55], w, h, '#fde047', 'u∧v');
  }

  fx.draw(ctx, w, h);
}

function updateStats() {
  statScore.textContent = String(state.score);
  statMastery.textContent = `${Math.min(100, state.cleared * 16)}%`;

  if (state.mode === 'sphere') {
    const d = Math.abs(state.h);
    const rel = Math.abs(d - state.R) <= 0.05
      ? '<span style="color:#34d399;font-weight:800;">مماس في نقطة H (d = R)</span>'
      : d < state.R
      ? `قاطع في دائرة شعاعها $r = \\sqrt{R^2-d^2} = ${fmt(Math.sqrt(state.R ** 2 - d ** 2))}$`
      : 'منفصلان ($d > R \\implies S \\cap P = \\emptyset$)';
    renderMixed(hudPrompt, `الفلكة $(S): x^2+y^2+z^2=${fmt(state.R ** 2)}$ و $(P): z=${fmt(state.h)}$`);
    renderMixed(sphereStats, `$d(\\Omega, P) = ${fmt(d)}$ · $R = ${fmt(state.R)}$ — ${rel.replace(/<[^>]+>/g, '')}`);
  } else if (state.mode === 'cross') {
    const rad = (state.angDeg * Math.PI) / 180;
    const dot = 2.2 * 2.0 * Math.cos(rad);
    const cross = 2.2 * 2.0 * Math.sin(rad);
    renderMixed(hudPrompt, `الجداء المتجهي: $\\|\\vec{u}\\wedge\\vec{v}\\| = ${fmt(cross)}$`);
    renderMixed(crossStats, `$\\vec{u}\\cdot\\vec{v} = ${fmt(dot)}$ · مساحة المثلث $= \\frac{1}{2}\\|\\vec{u}\\wedge\\vec{v}\\| = ${fmt(cross / 2)}$`);
  } else {
    renderMixed(hudPrompt, `تحدّي الهندسة الفضائية — السؤال ${(state.quizIdx % QUIZ_BANK.length) + 1}`);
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
        sfx.hit(state.cleared); fx.flash('#34d399', 0.14);
        showToast(`صحيح! ${item.exp}`, '#10b981');
      } else {
        btn.classList.add('wrong');
        sfx.error(); showToast(`خطأ! ${item.exp}`, '#f43f5e');
      }
      saveGameMastery(GAME_ID, { score: state.score, cleared: state.cleared, masteryPct: Math.min(100, state.cleared * 16) });
      updateStats();
      setTimeout(() => { state.quizIdx++; if (state.mode === 'quiz') loadQuiz(); }, 1350);
    });
    box.appendChild(btn);
  });
}

function setMode(mode) {
  state.mode = mode;
  document.getElementById('btnLabSphere').classList.toggle('active', mode === 'sphere');
  document.getElementById('btnLabCross').classList.toggle('active', mode === 'cross');
  document.getElementById('btnQuizMode').classList.toggle('active', mode === 'quiz');
  document.getElementById('spherePanel').style.display = mode === 'cross' ? 'none' : 'block';
  document.getElementById('crossPanel').style.display = mode === 'cross' ? 'block' : 'none';
  quizBar.classList.toggle('hidden', mode !== 'quiz');
  if (mode === 'quiz') loadQuiz();
  updateStats();
}

function loop(now) {
  const dt = Math.min(0.05, state.lastTime ? (now - state.lastTime) / 1000 : 0.016);
  state.lastTime = now;
  const info = fitCanvasHiDPI(canvas);

  if (gamepad.poll()) {
    if (Math.abs(gamepad.axes.rightX) > 0.18) state.yaw += gamepad.axes.rightX * dt * 2.1;
    if (Math.abs(gamepad.axes.rightY) > 0.18) state.pitch = Math.max(-1.2, Math.min(1.4, state.pitch + gamepad.axes.rightY * dt * 1.8));
    if (gamepad.isJustPressed('triangle')) codexOverlay.classList.toggle('hidden');
    if (gamepad.isJustPressed('circle')) codexOverlay.classList.add('hidden');
  }

  if (!state.dragging) state.yaw += dt * 0.11;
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

  canvas.addEventListener('pointerdown', e => { state.dragging = true; state.lastPtr = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('pointerup', () => { state.dragging = false; });
  window.addEventListener('pointermove', e => {
    if (!state.dragging) return;
    state.yaw += (e.clientX - state.lastPtr.x) * 0.008;
    state.pitch = Math.max(-1.25, Math.min(1.45, state.pitch + (e.clientY - state.lastPtr.y) * 0.008));
    state.lastPtr = { x: e.clientX, y: e.clientY };
  });

  document.getElementById('slR').addEventListener('input', e => {
    state.R = parseFloat(e.target.value);
    document.getElementById('valR').textContent = fmt(state.R);
    updateStats();
  });
  document.getElementById('slH').addEventListener('input', e => {
    state.h = parseFloat(e.target.value);
    document.getElementById('valH').textContent = fmt(state.h);
    updateStats();
  });
  document.getElementById('slAng').addEventListener('input', e => {
    state.angDeg = parseInt(e.target.value, 10);
    document.getElementById('valAng').textContent = `${state.angDeg}°`;
    updateStats();
  });

  document.getElementById('btnChallengeSphere').addEventListener('click', () => {
    if (Math.abs(Math.abs(state.h) - state.R) <= 0.08) {
      state.score += 100; state.cleared++; sfx.win();
      saveGameMastery(GAME_ID, { score: state.score, cleared: state.cleared, masteryPct: Math.min(100, state.cleared * 16) });
      showToast('تماماً! المستوى مماس للفلكة لأن $d(\\Omega,P) = R$!', '#10b981');
    } else {
      sfx.error();
      showToast(`ليس بعد! اجعل $|h| = R = ${fmt(state.R)}$ لتحقيق التماس.`, '#f59e0b');
    }
    updateStats();
  });

  document.getElementById('btnCheckCross').addEventListener('click', () => {
    if (state.angDeg === 90) {
      state.score += 100; state.cleared++; sfx.win();
      saveGameMastery(GAME_ID, { score: state.score, cleared: state.cleared, masteryPct: Math.min(100, state.cleared * 16) });
      showToast('متعامدتان! $\\vec{u}\\cdot\\vec{v}=0$ وأكبر جداء متجهي!', '#10b981');
    } else {
      sfx.error(); showToast('اضبط الزاوية على $90^\\circ$ لتحقيق التعامد.', '#f59e0b');
    }
    updateStats();
  });

  document.getElementById('btnLabSphere').addEventListener('click', () => setMode('sphere'));
  document.getElementById('btnLabCross').addEventListener('click', () => setMode('cross'));
  document.getElementById('btnQuizMode').addEventListener('click', () => setMode('quiz'));
  document.getElementById('btnResetCam').addEventListener('click', () => { state.yaw = 0.65; state.pitch = 0.48; });
  document.getElementById('btnCodex').addEventListener('click', () => codexOverlay.classList.toggle('hidden'));
  document.getElementById('btnCloseCodex').addEventListener('click', () => codexOverlay.classList.add('hidden'));
  document.getElementById('btnAudio').addEventListener('click', e => { e.currentTarget.textContent = sfx.toggleMute() ? '🔇' : '🔊'; });

  saveGameMastery(GAME_ID, { incrementPlay: true });
  setMode('sphere');
  requestAnimationFrame(loop);
}
init();
