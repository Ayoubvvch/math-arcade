/**
 * 60 FPS Super Mario-Style Mathematical Adventure Renderer v2.0
 * Full KaTeX-Font Canvas Math Typesetter + RTL/LTR Bidi Isolation + Juice & Trails
 */

window.renderQuestFrame = function(ctx, viewW, viewH, state) {
  const world = state.world;
  const hero = state.hero;
  const time = state.time;

  const shakeX = state.shake > 0.2 ? (Math.random() - 0.5) * state.shake : 0;
  const shakeY = state.shake > 0.2 ? (Math.random() - 0.5) * state.shake : 0;

  const safeHeroX = Number.isFinite(hero.x) ? hero.x : world.spawn.x;
  const safeHeroY = Number.isFinite(hero.y) ? hero.y : world.spawn.y;

  const camX = Math.max(0, Math.min(world.width - viewW, safeHeroX - viewW * 0.42)) + shakeX;
  const camY = Math.max(0, Math.min(world.height - viewH, safeHeroY - viewH * 0.55)) + shakeY;

  // 1. Sky Gradient
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  grad.addColorStop(0, world.theme.skyTop);
  grad.addColorStop(1, world.theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  // 2. Parallax Stars & Soft Clouds / Hills
  drawParallaxBackdrop(ctx, viewW, viewH, camX, world, time);

  ctx.save();
  ctx.translate(-camX, -camY);

  // 3. Subtle World Curve Watermark (ln, e^x, ∫, or synthesis)
  drawWorldMathBackdrop(ctx, world, camX, viewW, hero);

  // 4. Left Asymptote Boundary Wall
  drawLeftAsymptoteWall(ctx, world, camX, time);

  // 5. Updraft Wind Currents
  for (const up of state.updrafts) {
    if (up.x + up.w < camX - 40 || up.x > camX + viewW + 40) continue;
    drawUpdraft(ctx, up, time);
  }

  // 6. World Interactive Pillars (ln sign / Riemann area / Between-curves area)
  if (state.areaPillars && state.areaPillars.length > 0) {
    drawWorldPillarsSection(ctx, state.areaPillars, world, time);
  }

  // 7. Ground & Floating / Moving Platforms
  for (const plat of state.platforms) {
    if (plat.x + plat.w < camX - 60 || plat.x > camX + viewW + 60) continue;
    drawPlatform(ctx, plat, world.theme, time);
  }

  // 8. Puzzle Bridges & Barriers + Connecting Wires
  for (const pz of state.puzzles) {
    drawPuzzleInfrastructure(ctx, pz, time);
  }

  // 9. Ladders
  for (const lad of state.ladders) {
    if (lad.x + 50 < camX || lad.x - 50 > camX + viewW) continue;
    drawLadder(ctx, lad, hero);
  }

  // 10. Springs, Sky Rings, Hearts & Wings Power-ups
  for (const sp of state.springs) {
    if (sp.x + 60 < camX || sp.x - 60 > camX + viewW) continue;
    drawSpring(ctx, sp, time);
  }
  for (const rg of (state.rings || [])) {
    if (rg.collected) continue;
    if (rg.x + 70 < camX || rg.x - 70 > camX + viewW) continue;
    drawSkyRing(ctx, rg, time);
  }
  for (const ht of (state.hearts || [])) {
    if (ht.collected) continue;
    if (ht.x + 50 < camX || ht.x - 50 > camX + viewW) continue;
    drawHeartPickup(ctx, ht, time);
  }
  for (const wg of state.wings) {
    if (wg.collected) continue;
    if (wg.x + 50 < camX || wg.x - 50 > camX + viewW) continue;
    drawWingPickup(ctx, wg, time);
  }

  // 11. Checkpoints
  for (const cp of state.checkpoints) {
    if (cp.x + 60 < camX || cp.x - 60 > camX + viewW) continue;
    drawCheckpoint(ctx, cp, time);
  }

  // 12. Mystery ? Lesson Blocks & Pop-out Coins
  for (const cp of (state.coinPops || [])) {
    drawCoin(ctx, { x: cp.x, y: cp.y }, time * 2.2);
  }
  for (const qb of state.questionBlocks) {
    if (qb.x + 60 < camX || qb.x - 60 > camX + viewW) continue;
    drawQuestionBlock(ctx, qb, time);
  }

  // 13. Physical Puzzle Signboards, Choice Blocks & Floor Pads
  for (const pz of state.puzzles) {
    drawPuzzleInteractive(ctx, pz, time);
  }

  // 14. Coins
  for (const c of state.coins) {
    if (c.collected) continue;
    if (c.x + 30 < camX || c.x - 30 > camX + viewW) continue;
    drawCoin(ctx, c, time);
  }

  // 15. Castle Door & Goal Flagpole
  drawCastleAndFlag(ctx, state, time);

  // 16. Math Critters (Exam Pitfall Goombas)
  for (const cr of state.critters) {
    if (!cr.alive && cr.squishTimer <= 0) continue;
    if (cr.x + 70 < camX || cr.x - 70 > camX + viewW) continue;
    drawCritter(ctx, cr, time);
  }

  // 17. Dash Afterimages & Hero Explorer ("لبيب الرياضي")
  for (const gh of (state.afterimages || [])) {
    drawHeroAfterimage(ctx, gh);
  }
  drawMarioHero(ctx, hero, time);

  // 18. Particles & Floating Popups
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const ft of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ft.life / 0.35);
    if (ft.text.includes('$') || /[\u0600-\u06FF]/.test(ft.text)) {
      drawMixedCanvasText(ctx, ft.text, ft.x, ft.y, 12, ft.color, 'center', 13, '900');
    } else {
      ctx.direction = 'ltr';
      ctx.font = '900 13px Cairo, Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#030712';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  ctx.restore();

  // 19. Subtle Mini Level Progress Rail (only in play mode on wide enough screens)
  if (state.mode === 'play' && viewW >= 540) {
    drawProgressRail(ctx, viewW, viewH, state);
  }

  // Soft Damage Vignette
  if (state.hurtFlash > 0.02) {
    ctx.strokeStyle = `rgba(251, 113, 133, ${state.hurtFlash * 0.55})`;
    ctx.lineWidth = 22;
    ctx.strokeRect(0, 0, viewW, viewH);
  }
};

function drawParallaxBackdrop(ctx, viewW, viewH, camX, world, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  for (let i = 0; i < 32; i++) {
    const sx = ((i * 197 + 40 - camX * 0.12) % viewW + viewW) % viewW;
    const sy = 45 + ((i * 89) % (viewH * 0.52));
    const r = (i % 3 === 0) ? 2.1 : 1.3;
    ctx.globalAlpha = 0.25 + 0.3 * Math.sin(time * 2 + i);
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let i = -1; i < 7; i++) {
    const hx = i * 360 - ((camX * 0.25) % 360);
    const hy = viewH - 90;
    ctx.beginPath();
    ctx.arc(hx + 180, hy + 40, 190, Math.PI, 0);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.065)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 340 + 80 - camX * 0.35) % (viewW + 240) + (viewW + 240)) % (viewW + 240) - 120;
    const cy = 95 + (i % 3) * 65;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
    ctx.arc(cx + 46, cy, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWorldMathBackdrop(ctx, world, camX, viewW, hero) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const x0 = Math.max(80, camX - 20);
  const x1 = Math.min(world.width - 40, camX + viewW + 20);
  const evalY = (x) => {
    const t = (x - 80) / 380;
    if (world.theme.curveKind === 'ln') return 480 - Math.log(Math.max(0.2, t + 0.2)) * 95;
    if (world.theme.curveKind === 'exp') return 540 - Math.min(420, Math.exp(t * 0.75) * 32);
    if (world.theme.curveKind === 'integral') return 440 - Math.sin(t * 1.3) * 75 - t * 24;
    return 470 - Math.sin(t * 1.1) * 60 - Math.log(t + 1) * 45;
  };
  for (let x = x0; x <= x1; x += 22) {
    const y = evalY(x);
    if (x === x0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Live glowing probe point on the watermark curve synced with hero.x!
  if (hero.x >= 80 && hero.x <= world.width - 40) {
    const py = evalY(hero.x);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hero.x, hero.y);
    ctx.lineTo(hero.x, py);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = world.theme.accent;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(hero.x, py, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// CANVAS KATEX-FONT MATHEMATICAL TYPESETTER (Fractions, Roots, Limits, Integrals, Sup/Sub)
// =========================================================================
function parseMathTokens(src) {
  const s = String(src || '');
  const tokens = [];
  let i = 0;

  const readGroup = () => {
    while (i < s.length && s[i] === ' ') i++;
    if (s[i] === '{') {
      i++;
      let depth = 1;
      const start = i;
      while (i < s.length && depth > 0) {
        if (s[i] === '{') depth++;
        else if (s[i] === '}') depth--;
        if (depth > 0) i++;
      }
      const inner = s.slice(start, i);
      if (s[i] === '}') i++;
      return inner;
    }
    if (s[i] === '\\') {
      const m = s.slice(i).match(/^\\[A-Za-z]+/);
      if (m) { i += m[0].length; return m[0]; }
    }
    return s[i++] || '';
  };

  while (i < s.length) {
    const ch = s[i];
    if (ch === '\\') {
      if (s.startsWith('\\left', i)) { i += 5; continue; }
      if (s.startsWith('\\right', i)) { i += 6; continue; }
      if (s.startsWith('\\frac', i)) {
        i += 5;
        const num = readGroup();
        const den = readGroup();
        tokens.push({ type: 'frac', num: parseMathTokens(num), den: parseMathTokens(den) });
        continue;
      }
      if (s.startsWith('\\sqrt', i)) {
        i += 5;
        const rad = readGroup();
        tokens.push({ type: 'sqrt', rad: parseMathTokens(rad) });
        continue;
      }
      if (s.startsWith('\\mathbb', i)) {
        i += 7;
        const letter = readGroup();
        const bbMap = { N: 'ℕ', R: 'ℝ', Q: 'ℚ', Z: 'ℤ', C: 'ℂ' };
        tokens.push({ type: 'op', val: bbMap[letter] || letter });
        continue;
      }
      if (s.startsWith('\\mathcal', i)) {
        i += 8;
        const letter = readGroup();
        const calMap = { A: '𝒜', B: 'ℬ', C: '𝒞', F: 'ℱ', S: '𝒮' };
        tokens.push({ type: 'var', val: calMap[letter] || letter });
        continue;
      }
      if (s.startsWith('\\text', i)) {
        i += 5;
        tokens.push({ type: 'text', val: readGroup() });
        continue;
      }
      if (s.startsWith('\\lim', i)) {
        i += 4;
        let sub = null;
        while (i < s.length && s[i] === ' ') i++;
        if (s[i] === '_') { i++; sub = parseMathTokens(readGroup()); }
        tokens.push({ type: 'lim', sub });
        continue;
      }
      if (s.startsWith('\\int', i)) {
        i += 4;
        let sub = null, sup = null;
        for (let pass = 0; pass < 2; pass++) {
          while (i < s.length && s[i] === ' ') i++;
          if (s[i] === '_') { i++; sub = parseMathTokens(readGroup()); }
          else if (s[i] === '^') { i++; sup = parseMathTokens(readGroup()); }
        }
        tokens.push({ type: 'int', sub, sup });
        continue;
      }
      const cmdMatch = s.slice(i).match(/^\\([A-Za-z]+|[,;| ]|&|\{|\})/);
      if (cmdMatch) {
        i += cmdMatch[0].length;
        const cmd = cmdMatch[1];
        const symMap = {
          ln: 'ln', sin: 'sin', cos: 'cos', exp: 'exp',
          infty: '∞', Rightarrow: '⇒', implies: '⇒', iff: '⇔',
          to: '→', mapsto: '↦', le: '≤', ge: '≥', ne: '≠', neq: '≠',
          approx: '≈', emptyset: '∅', forall: '∀', exists: '∃',
          in: '∈', notin: '∉', subset: '⊂', setminus: '\\',
          cdot: '·', times: '×', bullet: '•', land: '∧', lor: '∨',
          sum: '∑', ',': ' ', ';': '  ', ' ': ' ', '&': '&',
          '{': '{', '}': '}'
        };
        tokens.push({ type: 'op', val: symMap[cmd] ?? cmd });
        continue;
      }
    }

    if (ch === '^' || ch === '_') {
      const kind = ch === '^' ? 'sup' : 'sub';
      i++;
      const inner = parseMathTokens(readGroup());
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === 'var' || prev.type === 'op' || prev.type === 'num')) {
        prev[kind] = inner;
      } else {
        tokens.push({ type: 'op', val: '', [kind]: inner });
      }
      continue;
    }

    if (ch === ' ') {
      i++;
      tokens.push({ type: 'space', val: ' ' });
      continue;
    }

    if (/[A-Za-z]/.test(ch)) {
      i++;
      tokens.push({ type: 'var', val: ch });
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      const m = s.slice(i).match(/^[0-9]+(?:\.[0-9]+)?/);
      i += m[0].length;
      tokens.push({ type: 'num', val: m[0] });
      continue;
    }

    i++;
    tokens.push({ type: 'op', val: ch });
  }
  return tokens;
}

function measureMathTokens(ctx, tokens, size) {
  let w = 0;
  for (const tok of tokens) {
    if (tok.type === 'space') {
      w += size * 0.24;
      continue;
    }
    if (tok.type === 'frac') {
      const nw = measureMathTokens(ctx, tok.num, size * 0.72);
      const dw = measureMathTokens(ctx, tok.den, size * 0.72);
      w += Math.max(nw, dw) + size * 0.35;
      continue;
    }
    if (tok.type === 'sqrt') {
      const rw = measureMathTokens(ctx, tok.rad, size * 0.9);
      w += rw + size * 0.65;
      continue;
    }
    if (tok.type === 'lim') {
      ctx.font = `600 ${size}px KaTeX_Main, Cambria Math, serif`;
      const lw = ctx.measureText('lim').width;
      const sw = tok.sub ? measureMathTokens(ctx, tok.sub, size * 0.62) : 0;
      w += Math.max(lw, sw) + size * 0.16;
      continue;
    }
    if (tok.type === 'int') {
      ctx.font = `${Math.round(size * 1.25)}px KaTeX_Main, Cambria Math, serif`;
      const iw = ctx.measureText('∫').width;
      const sw = tok.sub ? measureMathTokens(ctx, tok.sub, size * 0.64) : 0;
      const uw = tok.sup ? measureMathTokens(ctx, tok.sup, size * 0.64) : 0;
      w += iw + Math.max(sw, uw) + size * 0.12;
      continue;
    }
    ctx.font = tok.type === 'var'
      ? `italic ${size}px KaTeX_Math, Cambria Math, serif`
      : `600 ${size}px KaTeX_Main, Cambria Math, serif`;
    w += tok.val ? ctx.measureText(tok.val).width : 0;
    let extra = 0;
    if (tok.sup) extra = Math.max(extra, measureMathTokens(ctx, tok.sup, size * 0.68));
    if (tok.sub) extra = Math.max(extra, measureMathTokens(ctx, tok.sub, size * 0.68));
    w += extra;
  }
  return w;
}

function renderMathTokens(ctx, tokens, x, y, size, color) {
  let cx = x;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  for (const tok of tokens) {
    if (tok.type === 'space') {
      cx += size * 0.24;
      continue;
    }
    if (tok.type === 'frac') {
      const subSz = size * 0.72;
      const nw = measureMathTokens(ctx, tok.num, subSz);
      const dw = measureMathTokens(ctx, tok.den, subSz);
      const fw = Math.max(nw, dw) + size * 0.25;
      renderMathTokens(ctx, tok.num, cx + (fw - nw) / 2, y - size * 0.44, subSz, color);
      ctx.lineWidth = Math.max(1.1, size * 0.08);
      ctx.beginPath();
      ctx.moveTo(cx + 1, y);
      ctx.lineTo(cx + fw - 1, y);
      ctx.stroke();
      renderMathTokens(ctx, tok.den, cx + (fw - dw) / 2, y + size * 0.46, subSz, color);
      cx += fw + size * 0.1;
      continue;
    }
    if (tok.type === 'sqrt') {
      const subSz = size * 0.9;
      const rw = measureMathTokens(ctx, tok.rad, subSz);
      const lead = size * 0.52;
      ctx.lineWidth = Math.max(1.2, size * 0.085);
      ctx.beginPath();
      ctx.moveTo(cx + 1, y + size * 0.12);
      ctx.lineTo(cx + lead * 0.4, y + size * 0.42);
      ctx.lineTo(cx + lead * 0.85, y - size * 0.48);
      ctx.lineTo(cx + lead + rw + size * 0.08, y - size * 0.48);
      ctx.stroke();
      renderMathTokens(ctx, tok.rad, cx + lead, y + size * 0.04, subSz, color);
      cx += lead + rw + size * 0.14;
      continue;
    }
    if (tok.type === 'lim') {
      ctx.font = `600 ${size}px KaTeX_Main, Cambria Math, serif`;
      const lw = ctx.measureText('lim').width;
      const sw = tok.sub ? measureMathTokens(ctx, tok.sub, size * 0.62) : 0;
      const bw = Math.max(lw, sw);
      ctx.fillText('lim', cx + (bw - lw) / 2, y - size * 0.06);
      if (tok.sub) renderMathTokens(ctx, tok.sub, cx + (bw - sw) / 2, y + size * 0.48, size * 0.62, color);
      cx += bw + size * 0.16;
      continue;
    }
    if (tok.type === 'int') {
      const intSz = Math.round(size * 1.25);
      ctx.font = `${intSz}px KaTeX_Main, Cambria Math, serif`;
      ctx.fillText('∫', cx, y);
      const iw = ctx.measureText('∫').width;
      const subSz = size * 0.64;
      const sw = tok.sub ? measureMathTokens(ctx, tok.sub, subSz) : 0;
      const uw = tok.sup ? measureMathTokens(ctx, tok.sup, subSz) : 0;
      if (tok.sup) renderMathTokens(ctx, tok.sup, cx + iw * 0.95, y - size * 0.44, subSz, color);
      if (tok.sub) renderMathTokens(ctx, tok.sub, cx + iw * 0.85, y + size * 0.46, subSz, color);
      cx += iw + Math.max(sw, uw) + size * 0.12;
      continue;
    }

    ctx.font = tok.type === 'var'
      ? `italic ${size}px KaTeX_Math, Cambria Math, serif`
      : `600 ${size}px KaTeX_Main, Cambria Math, serif`;
    if (tok.val) {
      ctx.fillText(tok.val, cx, y);
      cx += ctx.measureText(tok.val).width;
    }
    let extra = 0;
    if (tok.sup) {
      const sSz = size * 0.68;
      renderMathTokens(ctx, tok.sup, cx, y - size * 0.36, sSz, color);
      extra = Math.max(extra, measureMathTokens(ctx, tok.sup, sSz));
    }
    if (tok.sub) {
      const sSz = size * 0.68;
      renderMathTokens(ctx, tok.sub, cx, y + size * 0.32, sSz, color);
      extra = Math.max(extra, measureMathTokens(ctx, tok.sub, sSz));
    }
    cx += extra;
  }
  return cx - x;
}

function drawCanvasMath(ctx, expr, x, y, size = 13, color = '#ffffff', align = 'center') {
  ctx.save();
  ctx.direction = 'ltr';
  const tokens = parseMathTokens(expr);
  const w = measureMathTokens(ctx, tokens, size);
  let startX = x;
  if (align === 'center') startX = x - w / 2;
  else if (align === 'right') startX = x - w;
  renderMathTokens(ctx, tokens, startX, y, size, color);
  ctx.restore();
  return w;
}
window.drawQuestCanvasMath = drawCanvasMath;

function parseMixedCanvasSegments(text) {
  const raw = String(text || '');
  const segs = [];
  const re = /\$([^$\n]+)\$/g;
  let last = 0;
  let m;
  while ((m = re.exec(raw)) !== null) {
    if (m.index > last) {
      segs.push({ type: 'ar', val: raw.slice(last, m.index) });
    }
    segs.push({ type: 'math', tokens: parseMathTokens(m[1]) });
    last = re.lastIndex;
  }
  if (last < raw.length) {
    segs.push({ type: 'ar', val: raw.slice(last) });
  }
  return segs;
}

function measureMixedCanvasText(ctx, text, arSize = 11.5, mathSize = arSize * 1.12, fontWeight = '800') {
  const segs = parseMixedCanvasSegments(text);
  let total = 0;
  for (const seg of segs) {
    if (seg.type === 'math') {
      seg.w = measureMathTokens(ctx, seg.tokens, mathSize);
    } else {
      ctx.font = `${fontWeight} ${arSize}px Cairo, Tahoma, sans-serif`;
      seg.w = ctx.measureText(seg.val).width;
    }
    total += seg.w;
  }
  return { total, segs };
}

function drawMixedCanvasText(ctx, text, x, y, arSize = 11.5, color = '#ffffff', align = 'center', mathSize = arSize * 1.12, fontWeight = '800') {
  ctx.save();
  const { total, segs } = measureMixedCanvasText(ctx, text, arSize, mathSize, fontWeight);
  let rightCursor = x;
  if (align === 'center') rightCursor = x + total / 2;
  else if (align === 'left') rightCursor = x + total;

  ctx.textBaseline = 'middle';
  for (const seg of segs) {
    if (seg.type === 'math') {
      ctx.direction = 'ltr';
      renderMathTokens(ctx, seg.tokens, rightCursor - seg.w, y, mathSize, color);
      rightCursor -= seg.w;
    } else {
      ctx.direction = 'rtl';
      ctx.fillStyle = color;
      ctx.font = `${fontWeight} ${arSize}px Cairo, Tahoma, sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText('\u2067' + seg.val + '\u2069', rightCursor, y);
      rightCursor -= seg.w;
    }
  }
  ctx.restore();
  return total;
}

function drawLeftAsymptoteWall(ctx, world, camX, time) {
  if (camX > 300) return;
  ctx.save();
  ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.fillRect(0, 0, 40, world.height);
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -time * 18;
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(40, world.height);
  ctx.stroke();
  ctx.setLineDash([]);

  if (world.leftWallLabelAr) {
    drawMixedCanvasText(ctx, world.leftWallLabelAr, 54, 122, 12, '#fda4af', 'left', 13, '800');
  }
  if (world.leftWallLabelMath) {
    drawCanvasMath(ctx, world.leftWallLabelMath, 54, 144, 13, '#fecdd3', 'left');
  }
  ctx.restore();
}

function drawUpdraft(ctx, up, time) {
  ctx.save();
  const grad = ctx.createLinearGradient(up.x, up.y + up.h, up.x, up.y);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
  grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
  grad.addColorStop(1, 'rgba(251, 191, 36, 0.05)');
  ctx.fillStyle = grad;
  ctx.fillRect(up.x, up.y, up.w, up.h);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
  ctx.lineWidth = 2;
  const cx = up.x + up.w / 2;
  for (let i = 0; i < 6; i++) {
    const offset = ((time * 105 + i * 65) % up.h);
    const cy = up.y + up.h - offset;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 8);
    ctx.lineTo(cx, cy - 4);
    ctx.lineTo(cx + 16, cy + 8);
    ctx.stroke();
  }

  drawMixedCanvasText(ctx, up.label || 'تيار صاعد', cx, up.y + 18, 11, '#bae6fd', 'center', 12, '800');
  ctx.restore();
}

function drawWorldPillarsSection(ctx, pillars, world, time) {
  ctx.save();
  const first = pillars[0];
  const last = pillars[pillars.length - 1];
  const minX = first.x - 10;
  const maxX = last.x + last.w + 10;
  const kind = first.kind || 'riemann';

  // Target curve above pillars for riemann & between
  if (kind === 'riemann' || kind === 'between') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const px = minX + ((maxX - minX) * i) / 32;
      const py = kind === 'riemann'
        ? 466 + Math.sin((px - minX) * 0.015) * 26
        : 525 - Math.pow((px - minX) / Math.max(1, maxX - minX), 1.4) * 58;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  let litCount = 0;
  for (const pil of pillars) {
    if (pil.lit) litCount++;
    const fillProg = pil.lit ? (pil.fillAnim ?? 1) : 0;
    const isNegLn = kind === 'ln_sign' && pil.tag.includes('<0');
    const baseFill = isNegLn ? 'rgba(244, 63, 94, 0.16)' : 'rgba(56, 189, 248, 0.14)';
    const litFill = isNegLn ? 'rgba(251, 113, 133, 0.42)' : kind === 'between' ? 'rgba(232, 121, 249, 0.38)' : 'rgba(16, 185, 129, 0.42)';
    const litStroke = isNegLn ? '#fb7185' : kind === 'between' ? '#e879f9' : '#34d399';

    ctx.fillStyle = baseFill;
    ctx.fillRect(pil.x, pil.y, pil.w, pil.h);
    if (fillProg > 0) {
      const fh = pil.h * fillProg;
      ctx.fillStyle = litFill;
      ctx.fillRect(pil.x, pil.y + (pil.h - fh), pil.w, fh);
    }

    ctx.strokeStyle = pil.lit ? litStroke : 'rgba(125, 211, 252, 0.65)';
    ctx.lineWidth = 2;
    if (!pil.lit) ctx.setLineDash([5, 4]);
    ctx.strokeRect(pil.x, pil.y, pil.w, pil.h);
    ctx.setLineDash([]);

    const tagExpr = pil.lit ? `${pil.tag}\\;✓` : (pil.tag || '1');
    drawCanvasMath(ctx, tagExpr, pil.x + pil.w / 2, pil.y + pil.h / 2, 11, pil.lit ? '#ffffff' : '#bae6fd', 'center');
  }

  const bannerY = kind === 'between' ? 430 : kind === 'ln_sign' ? 452 : 385;
  const bannerText = litCount === pillars.length
    ? (world.pillarBannerUnlocked || '✓ اكتملت السلسلة!')
    : `${world.pillarBannerPrompt || 'امشِ فوق الأعمدة'} — $(${litCount}/${pillars.length})$`;
  drawMixedCanvasText(
    ctx,
    bannerText,
    (minX + maxX) / 2,
    bannerY + Math.sin(time * 3) * 2,
    12.5,
    litCount === pillars.length ? '#34d399' : '#fde68a',
    'center',
    13.5,
    '900'
  );
  ctx.restore();
}

function drawPlatform(ctx, plat, theme, time) {
  ctx.save();
  if (plat.ground) {
    ctx.fillStyle = theme.groundFill;
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let bx = plat.x; bx < plat.x + plat.w; bx += 48) {
      ctx.beginPath();
      ctx.moveTo(bx, plat.y + 14);
      ctx.lineTo(bx, plat.y + plat.h);
      ctx.stroke();
    }

    ctx.fillStyle = theme.groundTop;
    ctx.fillRect(plat.x, plat.y, plat.w, 12);
  } else {
    // Draw subtle motion rail if moving platform
    if (plat.moveAxis) {
      const bx = plat.baseX ?? plat.x;
      const by = plat.baseY ?? plat.y;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      if (plat.moveAxis === 'x') {
        ctx.moveTo(bx - plat.moveRange + plat.w / 2, by + plat.h / 2);
        ctx.lineTo(bx + plat.moveRange + plat.w / 2, by + plat.h / 2);
      } else {
        ctx.moveTo(bx + plat.w / 2, by - plat.moveRange + plat.h / 2);
        ctx.lineTo(bx + plat.w / 2, by + plat.moveRange + plat.h / 2);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = plat.moveAxis ? 'rgba(30, 58, 138, 0.92)' : theme.platFill;
    roundRect(ctx, plat.x, plat.y, plat.w, plat.h, 7, true, false);
    ctx.strokeStyle = plat.moveAxis ? '#fde047' : theme.platBorder;
    ctx.lineWidth = 2.2;
    roundRect(ctx, plat.x, plat.y, plat.w, plat.h, 7, false, true);

    if (plat.moveAxis) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 5);
      ctx.fillStyle = `rgba(253, 224, 71, ${0.4 + pulse * 0.4})`;
      ctx.beginPath();
      ctx.arc(plat.x + 10, plat.y + plat.h / 2, 2.5, 0, Math.PI * 2);
      ctx.arc(plat.x + plat.w - 10, plat.y + plat.h / 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPuzzleInfrastructure(ctx, pz, time) {
  ctx.save();
  const target = pz.bridge || pz.barrier;
  if (target) {
    ctx.strokeStyle = pz.solved ? 'rgba(52, 211, 153, 0.72)' : 'rgba(251, 191, 36, 0.38)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = pz.solved ? -time * 24 : 0;
    ctx.beginPath();
    ctx.moveTo(pz.signX, pz.signY + 28);
    ctx.lineTo(target.x + target.w / 2, target.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (pz.bridge) {
    const b = pz.bridge;
    if (pz.solved) {
      ctx.fillStyle = '#065f46';
      roundRect(ctx, b.x, b.y, b.w, b.h, 6, true, false);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      roundRect(ctx, b.x, b.y, b.w, b.h, 6, false, true);
      if (b.label) {
        drawMixedCanvasText(ctx, b.label, b.x + b.w / 2, b.y - 12, 11, '#6ee7b7', 'center', 12, '800');
      }
    } else {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.setLineDash([]);
      ctx.direction = 'rtl';
      ctx.fillStyle = 'rgba(253, 230, 138, 0.86)';
      ctx.font = '800 11px Cairo, Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('جسر مقفل — حلّ اللغز للفتح', b.x + b.w / 2, b.y - 10);
    }
  }

  if (pz.barrier && !pz.solved) {
    const bar = pz.barrier;
    if (bar.y > 0) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
      ctx.fillRect(bar.x + 4, 0, bar.w - 8, bar.y);
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.58)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(bar.x + bar.w / 2, 0);
      ctx.lineTo(bar.x + bar.w / 2, bar.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = 'rgba(244, 63, 94, 0.3)';
    ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bar.x, bar.y, bar.w, bar.h);
    for (let ly = bar.y + 18; ly < bar.y + bar.h; ly += 26) {
      ctx.beginPath();
      ctx.moveTo(bar.x + 2, ly);
      ctx.lineTo(bar.x + bar.w - 2, ly);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPuzzleInteractive(ctx, pz, time) {
  ctx.save();
  const arText = pz.signAr ? (pz.solved ? `✓ ${pz.signAr}` : `🧩 ${pz.signAr}`) : '';
  const mathStr = pz.signMath || '';

  const arW = arText ? measureMixedCanvasText(ctx, arText, 11.5, 13, '800').total : 0;
  const mathW = mathStr ? measureMathTokens(ctx, parseMathTokens(mathStr), 14.5) : 0;
  const sw = Math.max(304, Math.ceil(Math.max(arW, mathW)) + 44);
  const sh = mathStr ? 64 : 44;

  ctx.fillStyle = pz.solved ? 'rgba(6, 78, 59, 0.92)' : 'rgba(15, 23, 42, 0.94)';
  roundRect(ctx, pz.signX - sw / 2, pz.signY - sh / 2, sw, sh, 10, true, false);
  ctx.strokeStyle = pz.solved ? '#34d399' : '#fbbf24';
  ctx.lineWidth = 2;
  roundRect(ctx, pz.signX - sw / 2, pz.signY - sh / 2, sw, sh, 10, false, true);

  if (mathStr) {
    if (arText) {
      drawMixedCanvasText(ctx, arText, pz.signX, pz.signY - 15, 11.5, pz.solved ? '#a7f3d0' : '#fde68a', 'center', 13, '800');
    }
    drawCanvasMath(ctx, mathStr, pz.signX, pz.signY + 13, 14.5, '#ffffff', 'center');
  } else {
    drawMixedCanvasText(ctx, arText, pz.signX, pz.signY, 12, pz.solved ? '#a7f3d0' : '#fef3c7', 'center', 13.5, '900');
  }

  for (const opt of pz.options) {
    if (pz.kind === 'pads') {
      const pw = 90;
      const ph = opt.triedWrong ? 8 : 13;
      ctx.fillStyle = opt.solved ? '#10b981' : opt.triedWrong ? '#64748b' : '#f59e0b';
      roundRect(ctx, opt.x - pw / 2, opt.y - ph, pw, ph, 5, true, false);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      roundRect(ctx, opt.x - pw / 2, opt.y - ph, pw, ph, 5, false, true);

      const pillW = Math.max(76, measureMathTokens(ctx, parseMathTokens(opt.label), 13) + 22);
      ctx.fillStyle = 'rgba(7, 17, 30, 0.92)';
      roundRect(ctx, opt.x - pillW / 2, opt.y - 45, pillW, 25, 7, true, false);
      ctx.strokeStyle = opt.solved ? '#34d399' : opt.triedWrong ? '#f43f5e' : '#fbbf24';
      roundRect(ctx, opt.x - pillW / 2, opt.y - 45, pillW, 25, 7, false, true);
      drawCanvasMath(ctx, opt.label, opt.x, opt.y - 32, 13, opt.triedWrong ? '#94a3b8' : '#ffffff', 'center');
    } else {
      const bw = 78;
      const bh = 38;
      const bob = opt.bumpOffset || 0;
      const bx = opt.x;
      const by = opt.y + bob;
      ctx.fillStyle = opt.solved ? '#059669' : opt.triedWrong ? '#334155' : '#d97706';
      roundRect(ctx, bx, by, bw, bh, 7, true, false);
      ctx.strokeStyle = opt.solved ? '#6ee7b7' : opt.triedWrong ? '#64748b' : '#fde047';
      ctx.lineWidth = 2.2;
      roundRect(ctx, bx, by, bw, bh, 7, false, true);
      drawCanvasMath(ctx, opt.label, bx + bw / 2, by + bh / 2, 14, opt.triedWrong ? '#94a3b8' : '#ffffff', 'center');
    }
  }
  ctx.restore();
}

function drawLadder(ctx, lad, hero) {
  ctx.save();
  const xL = lad.x - lad.w / 2 + 4;
  const xR = lad.x + lad.w / 2 - 4;
  const near = Math.abs(hero.x - lad.x) < 28 && hero.y >= lad.topY - 24 && hero.y <= lad.bottomY + 12;

  ctx.strokeStyle = near ? '#fde047' : '#d97706';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(xL, lad.topY);
  ctx.lineTo(xL, lad.bottomY);
  ctx.moveTo(xR, lad.topY);
  ctx.lineTo(xR, lad.bottomY);
  ctx.stroke();

  ctx.lineWidth = 3;
  for (let ry = lad.topY + 14; ry < lad.bottomY; ry += 20) {
    ctx.beginPath();
    ctx.moveTo(xL, ry);
    ctx.lineTo(xR, ry);
    ctx.stroke();
  }

  if (near) {
    ctx.direction = 'rtl';
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 11px Cairo, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▲ ▼ تسلق', lad.x, lad.topY - 12);
  }
  ctx.restore();
}

function drawSpring(ctx, sp) {
  ctx.save();
  const comp = sp.bounceTimer > 0 ? 6 : 0;
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(sp.x - 16, sp.y - 12 + comp, 32, 12 - comp);
  ctx.fillStyle = '#ef4444';
  roundRect(ctx, sp.x - sp.w / 2, sp.y - 19 + comp, sp.w, 9, 4, true, false);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.6;
  roundRect(ctx, sp.x - sp.w / 2, sp.y - 19 + comp, sp.w, 9, 4, false, true);
  ctx.restore();
}

function drawSkyRing(ctx, rg, time) {
  ctx.save();
  const ry = rg.y + Math.sin(time * 3.5 + rg.x * 0.02) * 5;
  const rx = 20 + Math.sin(time * 4) * 2;
  ctx.translate(rg.x, ry);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, 28, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, 28, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (rg.label) {
    drawCanvasMath(ctx, rg.label, 0, -40, 11.5, '#fef08a', 'center');
  }
  ctx.restore();
}

function drawHeartPickup(ctx, ht, time) {
  ctx.save();
  const hy = ht.y + Math.sin(time * 4.2 + ht.x) * 4;
  const s = 1 + Math.sin(time * 6) * 0.07;
  ctx.translate(ht.x, hy);
  ctx.scale(s, s);

  ctx.fillStyle = 'rgba(251, 113, 133, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f43f5e';
  ctx.strokeStyle = '#fecdd3';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-14, 0, -14, -12, -5, -12);
  ctx.bezierCurveTo(-1, -12, 0, -7, 0, -6);
  ctx.bezierCurveTo(0, -7, 1, -12, 5, -12);
  ctx.bezierCurveTo(14, -12, 14, 0, 0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWingPickup(ctx, wg, time) {
  ctx.save();
  const wy = wg.y + Math.sin(time * 4) * 5;
  ctx.translate(wg.x, wy);

  ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 23, 0, Math.PI * 2);
  ctx.fill();

  const flap = Math.sin(time * 7) * 0.22;
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.scale(s, 1);
    ctx.rotate(flap);
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.quadraticCurveTo(18, -14, 22, -4);
    ctx.quadraticCurveTo(14, 6, 3, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawCanvasMath(ctx, 'e^x', 0, 2, 11, '#0f172a', 'center');
  ctx.restore();
}

function drawCheckpoint(ctx, cp, time) {
  ctx.save();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cp.x, cp.y);
  ctx.lineTo(cp.x, cp.y - 46);
  ctx.stroke();

  const wave = Math.sin(time * 5 + cp.x) * 3;
  ctx.fillStyle = cp.activated ? '#10b981' : '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(cp.x, cp.y - 46);
  ctx.lineTo(cp.x + 26, cp.y - 38 + wave);
  ctx.lineTo(cp.x, cp.y - 28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cp.x, cp.y - 48, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawQuestionBlock(ctx, qb, time) {
  ctx.save();
  const bw = 44;
  const bh = 38;
  const bob = qb.bumpOffset || (!qb.opened ? Math.sin(time * 3.5 + qb.x * 0.02) * 2.5 : 0);
  const bx = qb.x;
  const by = qb.y + bob;

  if (!qb.opened) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
    roundRect(ctx, bx - 4, by - 4, bw + 8, bh + 8, 10, true, false);
  }

  ctx.fillStyle = qb.opened ? '#78350f' : '#f59e0b';
  roundRect(ctx, bx, by, bw, bh, 7, true, false);
  ctx.strokeStyle = qb.opened ? '#d97706' : '#fef08a';
  ctx.lineWidth = 2.5;
  roundRect(ctx, bx, by, bw, bh, 7, false, true);

  ctx.fillStyle = '#b45309';
  for (const rx of [bx + 6, bx + bw - 6]) {
    for (const ry of [by + 6, by + bh - 6]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.direction = 'ltr';
  ctx.fillStyle = qb.opened ? '#fde68a' : '#1e1b4b';
  ctx.font = '900 16px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(qb.opened ? '✓' : '?', bx + bw / 2, by + bh / 2 - 4);

  ctx.font = '800 9px monospace';
  ctx.fillText(qb.label || '', bx + bw / 2, by + bh - 8);
  ctx.restore();
}

function drawCoin(ctx, c, time) {
  ctx.save();
  const spin = Math.abs(Math.cos(time * 4 + c.x * 0.03));
  const w = Math.max(3, 10 * spin);
  const cy = c.y + Math.sin(time * 4 + c.x * 0.05) * 3;

  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(c.x, cy, w, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (w > 6) {
    ctx.fillStyle = '#92400e';
    ctx.fillRect(c.x - 1.5, cy - 5, 3, 10);
  }
  ctx.restore();
}

function drawCastleAndFlag(ctx, state, time) {
  const door = state.castleDoor;
  const flag = state.flagpole;
  ctx.save();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(door.x - 42, door.y - 108, 84, 108);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.strokeRect(door.x - 42, door.y - 108, 84, 108);

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(door.x - 42 + i * 22, door.y - 122, 16, 14);
  }

  ctx.fillStyle = state.gateSolved ? '#10b981' : '#7c3aed';
  ctx.beginPath();
  ctx.arc(door.x, door.y - 38, 22, Math.PI, 0);
  ctx.lineTo(door.x + 22, door.y);
  ctx.lineTo(door.x - 22, door.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = state.gateSolved ? '#6ee7b7' : '#e9d5ff';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 11px Cairo, Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.gateSolved ? 'البوابة مفتوحة ✓' : '[E / ▢] لغز القلعة',
    door.x,
    door.y - 134
  );

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(flag.x, flag.y);
  ctx.lineTo(flag.x, flag.y - 175);
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(flag.x, flag.y - 180, 9, 0, Math.PI * 2);
  ctx.fill();

  const fy = flag.y - 168;
  const wave = Math.sin(time * 5) * 4;
  ctx.fillStyle = state.gateSolved ? '#10b981' : '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(flag.x, fy);
  ctx.lineTo(flag.x - 46, fy + 16 + wave);
  ctx.lineTo(flag.x, fy + 34);
  ctx.closePath();
  ctx.fill();

  ctx.direction = 'ltr';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 12px monospace';
  ctx.fillText('∫', flag.x - 16, fy + 18);

  ctx.restore();
}

function drawCritter(ctx, cr, time) {
  ctx.save();
  ctx.translate(cr.x, cr.y);

  if (!cr.alive) {
    ctx.fillStyle = '#e11d48';
    roundRect(ctx, -18, 8, 36, 10, 4, true, false);
    ctx.restore();
    return;
  }

  const hop = Math.abs(Math.sin(time * 6 + cr.x * 0.04)) * 3;
  ctx.translate(0, -hop);

  ctx.fillStyle = '#be123c';
  ctx.beginPath();
  ctx.arc(0, 0, 17, Math.PI, 0);
  ctx.lineTo(17, 12);
  ctx.lineTo(-17, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 2;
  ctx.stroke();

  const step = Math.sin(time * 12) * 3;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-12 + step, 12, 8, 6);
  ctx.fillRect(4 - step, 12, 8, 6);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-6, -2, 3.8, 0, Math.PI * 2);
  ctx.arc(6, -2, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-5.5, -2, 1.8, 0, Math.PI * 2);
  ctx.arc(6.5, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-10, -7); ctx.lineTo(-2, -4);
  ctx.moveTo(10, -7); ctx.lineTo(2, -4);
  ctx.stroke();

  if (cr.label && (cr.label.includes('$') || /[\u0600-\u06FF]/.test(cr.label))) {
    drawMixedCanvasText(ctx, cr.label, 0, -24, 10.5, '#fecdd3', 'center', 11.5, '800');
  } else {
    drawCanvasMath(ctx, cr.label || 'err', 0, -24, 11.5, '#fecdd3', 'center');
  }

  ctx.restore();
}

function drawHeroAfterimage(ctx, gh) {
  ctx.save();
  ctx.globalAlpha = gh.alpha * 0.48;
  ctx.translate(gh.x, gh.y);
  ctx.fillStyle = gh.color || '#38bdf8';
  roundRect(ctx, -10, -14, 20, 30, 7, true, false);
  ctx.restore();
}

function drawMarioHero(ctx, h, time) {
  if (h.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) return;

  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.scale(h.scaleX || 1, h.scaleY || 1);
  const dir = h.facing || 1;

  // Dynamic emerald/gold math scarf trailing behind hero
  const scarfWave = Math.sin(time * 12) * 3 + Math.min(8, Math.abs(h.vx) * 0.025);
  ctx.strokeStyle = h.dashTimer > 0 ? '#38bdf8' : '#10b981';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-dir * 4, -4);
  ctx.quadraticCurveTo(-dir * 14, -2 - scarfWave * 0.4, -dir * (16 + scarfWave * 0.6), 3 + Math.sin(time * 16) * 2.5);
  ctx.stroke();

  // Golden e^x Wings on back when active
  if (h.hasWings) {
    const flap = h.flying ? Math.sin(time * 24) * 0.45 : Math.sin(time * 4) * 0.12;
    ctx.save();
    ctx.translate(-dir * 7, -2);
    ctx.rotate(-dir * (0.35 + flap));
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-dir * 22, -18, -dir * 26, -3);
    ctx.quadraticCurveTo(-dir * 16, 10, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Animated Legs
  const stride = h.onLadder
    ? Math.sin(h.climbCycle) * 5
    : h.grounded
    ? Math.sin(h.walkCycle) * 6
    : 4;

  ctx.strokeStyle = '#1d4ed8';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-5 + stride * 0.6, 17);
  ctx.moveTo(4, 6);
  ctx.lineTo(5 - stride * 0.6, 17);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = '#92400e';
  ctx.fillRect(-9 + stride * 0.6, 15, 8, 4);
  ctx.fillRect(1 - stride * 0.6, 15, 8, 4);

  // Overalls / Torso
  ctx.fillStyle = '#2563eb';
  roundRect(ctx, -10, -5, 20, 14, 5, true, false);
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-5, 0, 2, 0, Math.PI * 2);
  ctx.arc(5, 0, 2, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -11, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes looking in facing direction (periodic cute blink)
  const blink = (time % 3.6) > 3.48;
  ctx.fillStyle = '#0f172a';
  if (blink) {
    ctx.fillRect(dir * 3.5 - 2, -11.5, 4, 1.5);
  } else {
    ctx.beginPath();
    ctx.arc(dir * 3.5, -11, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic Cap
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(0, -14, 10, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(dir > 0 ? 0 : -13, -15, 13, 3.5);

  // Cap Badge (∫)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(dir * 2, -18, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.direction = 'ltr';
  ctx.fillStyle = '#ef4444';
  ctx.font = '900 7px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('∫', dir * 2, -18);

  ctx.restore();
}

function drawProgressRail(ctx, viewW, viewH, state) {
  const railW = Math.min(260, viewW * 0.28);
  const railX = (viewW - railW) / 2;
  const railY = viewH - 52;
  const maxW = Math.max(1, state.world.width);

  ctx.save();
  ctx.fillStyle = 'rgba(7, 17, 30, 0.72)';
  roundRect(ctx, railX - 10, railY - 7, railW + 20, 14, 7, true, false);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  roundRect(ctx, railX - 10, railY - 7, railW + 20, 14, 7, false, true);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(railX, railY);
  ctx.lineTo(railX + railW, railY);
  ctx.stroke();

  // ? blocks markers
  for (const qb of state.questionBlocks) {
    const mx = railX + (qb.x / maxW) * railW;
    ctx.fillStyle = qb.opened ? '#34d399' : '#fbbf24';
    ctx.fillRect(mx - 2, railY - 3, 4, 6);
  }

  // Flag marker
  const fx = railX + (state.flagpole.x / maxW) * railW;
  ctx.fillStyle = state.gateSolved ? '#10b981' : '#c084fc';
  ctx.beginPath();
  ctx.arc(fx, railY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Hero position marker
  const hx = railX + Math.max(0, Math.min(1, state.hero.x / maxW)) * railW;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(hx, railY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.world.theme.accent;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}
