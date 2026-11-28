/**
 * 60 FPS Super Mario-Style Suites Numériques Adventure Renderer
 * Includes KaTeX-Font Canvas Math Typesetter (Fractions, Roots, Limits, Integrals, Sup/Sub)
 */

window.renderQuestFrame = function(ctx, viewW, viewH, state) {
  const world = state.world;
  const hero = state.hero;
  const time = state.time;

  const shakeX = state.shake > 0.2 ? (Math.random() - 0.5) * state.shake : 0;
  const shakeY = state.shake > 0.2 ? (Math.random() - 0.5) * state.shake : 0;

  const camX = Math.max(0, Math.min(world.width - viewW, hero.x - viewW * 0.42)) + shakeX;
  const camY = Math.max(0, Math.min(world.height - viewH, hero.y - viewH * 0.55)) + shakeY;

  // 1. Sky Gradient
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  grad.addColorStop(0, world.theme.skyTop);
  grad.addColorStop(1, world.theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  // 2. Parallax Stars & Hills
  drawParallaxBackdrop(ctx, viewW, viewH, camX, world, time);

  ctx.save();
  ctx.translate(-camX, -camY);

  // 3. Discrete Sequence Dots Watermark (n, u_n)
  drawWorldSequenceBackdrop(ctx, world, camX, viewW);

  // 4. Left Boundary Wall
  drawLeftAsymptoteWall(ctx, world, camX);

  // 5. Updraft Wind Currents
  for (const up of state.updrafts) {
    if (up.x + up.w < camX - 40 || up.x > camX + viewW + 40) continue;
    drawUpdraft(ctx, up, time);
  }

  // 6. Domino / Squeeze Interactive Pillars
  if (state.areaPillars && state.areaPillars.length > 0) {
    drawSequencePillarsSection(ctx, state.areaPillars, world, time);
  }

  // 7. Ground & Floating Platforms
  for (const plat of state.platforms) {
    if (plat.x + plat.w < camX - 40 || plat.x > camX + viewW + 40) continue;
    drawPlatform(ctx, plat, world.theme);
  }

  // 8. Puzzle Bridges & Barriers
  for (const pz of state.puzzles) {
    drawPuzzleInfrastructure(ctx, pz, time);
  }

  // 9. Ladders
  for (const lad of state.ladders) {
    if (lad.x + 50 < camX || lad.x - 50 > camX + viewW) continue;
    drawLadder(ctx, lad, hero);
  }

  // 10. Springs & Geometric q^n Wings
  for (const sp of state.springs) {
    if (sp.x + 60 < camX || sp.x - 60 > camX + viewW) continue;
    drawSpring(ctx, sp, time);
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

  // 12. Mystery ? Lesson Blocks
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
    if (cr.x + 60 < camX || cr.x - 60 > camX + viewW) continue;
    drawCritter(ctx, cr, time);
  }

  // 17. Hero Explorer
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
    ctx.direction = ft.ltr ? 'ltr' : 'rtl';
    ctx.font = '900 13px Cairo, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#030712';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();

  if (state.hurtFlash > 0.02) {
    ctx.strokeStyle = `rgba(251, 113, 133, ${state.hurtFlash * 0.55})`;
    ctx.lineWidth = 22;
    ctx.strokeRect(0, 0, viewW, viewH);
  }
};

function drawParallaxBackdrop(ctx, viewW, viewH, camX, world, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 28; i++) {
    const sx = ((i * 197 + 40 - camX * 0.12) % viewW + viewW) % viewW;
    const sy = 45 + ((i * 89) % (viewH * 0.52));
    const r = (i % 3 === 0) ? 2 : 1.3;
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

function drawWorldSequenceBackdrop(ctx, world, camX, viewW) {
  ctx.save();
  const x0 = Math.max(100, Math.floor((camX - 40) / 80) * 80);
  const x1 = Math.min(world.width - 60, camX + viewW + 60);

  // Subtle horizontal limit asymptote watermark
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, 290);
  ctx.lineTo(x1, 290);
  ctx.stroke();
  ctx.setLineDash([]);

  // Discrete sequence nodes (n, u_n)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  let first = true;
  for (let x = x0; x <= x1; x += 80) {
    const n = Math.max(0, Math.round((x - 100) / 80));
    let y = 290;
    if (world.theme.curveKind === 'bounded') {
      y = 290 + 140 / (n * 0.35 + 1);
    } else if (world.theme.curveKind === 'geo') {
      y = 430 - Math.min(220, Math.pow(1.14, n) * 20);
    } else if (world.theme.curveKind === 'squeeze') {
      y = 290 + (n % 2 === 0 ? 1 : -1) * (135 / (n * 0.4 + 1));
    } else {
      y = 290 + 130 * Math.pow(0.82, n);
    }
    if (first) { ctx.moveTo(x, y); first = false; }
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  for (let x = x0; x <= x1; x += 80) {
    const n = Math.max(0, Math.round((x - 100) / 80));
    let y = 290;
    if (world.theme.curveKind === 'bounded') y = 290 + 140 / (n * 0.35 + 1);
    else if (world.theme.curveKind === 'geo') y = 430 - Math.min(220, Math.pow(1.14, n) * 20);
    else if (world.theme.curveKind === 'squeeze') y = 290 + (n % 2 === 0 ? 1 : -1) * (135 / (n * 0.4 + 1));
    else y = 290 + 130 * Math.pow(0.82, n);
    ctx.beginPath();
    ctx.arc(x, y, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// CANVAS KATEX-FONT MATHEMATICAL TYPESETTER (Fractions, Roots, Limits, Sup/Sub)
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
      const cmdMatch = s.slice(i).match(/^\\([A-Za-z]+|[,;| ]|&)/);
      if (cmdMatch) {
        i += cmdMatch[0].length;
        const cmd = cmdMatch[1];
        const symMap = {
          ln: 'ln', sin: 'sin', cos: 'cos', exp: 'exp',
          infty: '∞', Rightarrow: '⇒', implies: '⇒', to: '→',
          le: '≤', ge: '≥', ne: '≠', cdot: '·', times: '×',
          subset: '⊂', in: '∈', notin: '∉', land: '∧', dots: '…',
          alpha: 'α', beta: 'β', phi: 'φ', varphi: 'φ', ell: 'ℓ',
          bullet: '•', ',': ' ', ';': '  ', ' ': ' ', '&': '&'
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
    if (tok.type === 'space') { w += size * 0.24; continue; }
    if (tok.type === 'frac') {
      const nw = measureMathTokens(ctx, tok.num, size * 0.72);
      const dw = measureMathTokens(ctx, tok.den, size * 0.72);
      w += Math.max(nw, dw) + size * 0.35;
      continue;
    }
    if (tok.type === 'sqrt') {
      ctx.font = `700 ${size}px KaTeX_Main, Cambria Math, serif`;
      w += ctx.measureText('√').width + measureMathTokens(ctx, tok.rad, size * 0.92) + size * 0.2;
      continue;
    }
    if (tok.type === 'lim') {
      ctx.font = `600 ${size}px KaTeX_Main, Cambria Math, serif`;
      const lw = ctx.measureText('lim').width;
      const sw = tok.sub ? measureMathTokens(ctx, tok.sub, size * 0.62) : 0;
      w += Math.max(lw, sw) + size * 0.18;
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
    if (tok.type === 'text') {
      ctx.font = `800 ${Math.round(size * 0.9)}px Cairo, KaTeX_Main, sans-serif`;
      w += ctx.measureText(tok.val).width + size * 0.12;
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
    if (tok.type === 'space') { cx += size * 0.24; continue; }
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
      ctx.font = `700 ${size}px KaTeX_Main, Cambria Math, serif`;
      ctx.fillText('√', cx, y + 1);
      const vw = ctx.measureText('√').width;
      const rw = measureMathTokens(ctx, tok.rad, size * 0.92);
      ctx.lineWidth = Math.max(1.1, size * 0.08);
      ctx.beginPath();
      ctx.moveTo(cx + vw - 1, y - size * 0.52);
      ctx.lineTo(cx + vw + rw + 3, y - size * 0.52);
      ctx.stroke();
      renderMathTokens(ctx, tok.rad, cx + vw + 1, y + 1, size * 0.92, color);
      cx += vw + rw + size * 0.2;
      continue;
    }
    if (tok.type === 'lim') {
      ctx.font = `600 ${size}px KaTeX_Main, Cambria Math, serif`;
      const lw = ctx.measureText('lim').width;
      const sw = tok.sub ? measureMathTokens(ctx, tok.sub, size * 0.62) : 0;
      const blockW = Math.max(lw, sw);
      ctx.fillText('lim', cx + (blockW - lw) / 2, y - (tok.sub ? size * 0.12 : 0));
      if (tok.sub) {
        renderMathTokens(ctx, tok.sub, cx + (blockW - sw) / 2, y + size * 0.44, size * 0.62, color);
      }
      cx += blockW + size * 0.18;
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
    if (tok.type === 'text') {
      ctx.font = `800 ${Math.round(size * 0.9)}px Cairo, KaTeX_Main, sans-serif`;
      ctx.fillText(tok.val, cx, y);
      cx += ctx.measureText(tok.val).width + size * 0.12;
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

function drawLeftAsymptoteWall(ctx, world, camX) {
  if (camX > 280) return;
  ctx.save();
  ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.fillRect(0, 0, 40, world.height);
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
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
  grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.18)');
  grad.addColorStop(1, 'rgba(251, 191, 36, 0.04)');
  ctx.fillStyle = grad;
  ctx.fillRect(up.x, up.y, up.w, up.h);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.lineWidth = 2;
  const cx = up.x + up.w / 2;
  for (let i = 0; i < 6; i++) {
    const offset = ((time * 95 + i * 65) % up.h);
    const cy = up.y + up.h - offset;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + 8);
    ctx.lineTo(cx, cy - 4);
    ctx.lineTo(cx + 16, cy + 8);
    ctx.stroke();
  }

  ctx.direction = 'rtl';
  ctx.fillStyle = '#bae6fd';
  ctx.font = '800 11px Cairo, Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(up.label || 'تيار صاعد', cx, up.y + 18);
  ctx.restore();
}

function drawSequencePillarsSection(ctx, pillars, world, time) {
  ctx.save();
  const first = pillars[0];
  const last = pillars[pillars.length - 1];
  const minX = first.x - 10;
  const maxX = last.x + last.w + 10;

  let litCount = 0;
  for (const pil of pillars) {
    if (pil.lit) litCount++;
    ctx.fillStyle = pil.lit ? 'rgba(16, 185, 129, 0.42)' : 'rgba(56, 189, 248, 0.15)';
    ctx.fillRect(pil.x, pil.y, pil.w, pil.h);
    ctx.strokeStyle = pil.lit ? '#34d399' : 'rgba(125, 211, 252, 0.65)';
    ctx.lineWidth = 2;
    if (!pil.lit) ctx.setLineDash([5, 4]);
    ctx.strokeRect(pil.x, pil.y, pil.w, pil.h);
    ctx.setLineDash([]);

    ctx.direction = 'ltr';
    ctx.fillStyle = pil.lit ? '#ecfdf5' : '#bae6fd';
    ctx.font = '800 12px KaTeX_Main, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pil.lit ? `${pil.tag || ''} ✓` : (pil.tag || '1'), pil.x + pil.w / 2, pil.y + pil.h / 2);
  }

  ctx.direction = 'rtl';
  ctx.fillStyle = litCount === pillars.length ? '#34d399' : '#fde68a';
  ctx.font = '900 13px Cairo, Tahoma, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    litCount === pillars.length
      ? (world.pillarBannerUnlocked || '✓ اكتملت السلسلة!')
      : `${world.pillarBannerPrompt || 'امشِ فوق الأعمدة'} (${litCount}/${pillars.length})`,
    (minX + maxX) / 2,
    430 + Math.sin(time * 3) * 2
  );
  ctx.restore();
}

function drawPlatform(ctx, plat, theme) {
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
    ctx.fillStyle = theme.platFill;
    roundRect(ctx, plat.x, plat.y, plat.w, plat.h, 7, true, false);
    ctx.strokeStyle = theme.platBorder;
    ctx.lineWidth = 2.2;
    roundRect(ctx, plat.x, plat.y, plat.w, plat.h, 7, false, true);
  }
  ctx.restore();
}

function drawPuzzleInfrastructure(ctx, pz) {
  ctx.save();
  const target = pz.bridge || pz.barrier;
  if (target) {
    ctx.strokeStyle = pz.solved ? 'rgba(52, 211, 153, 0.7)' : 'rgba(251, 191, 36, 0.38)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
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
    } else {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.setLineDash([]);
      ctx.direction = 'rtl';
      ctx.fillStyle = 'rgba(253, 230, 138, 0.8)';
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
    ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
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

function drawPuzzleInteractive(ctx, pz) {
  ctx.save();
  const arText = pz.signAr ? (pz.solved ? `✓ ${pz.signAr}` : `🧩 ${pz.signAr}`) : '';
  const arSize = pz.signMath ? 11.5 : 12;
  const arWeight = pz.signMath ? '800' : '900';
  const arW = arText ? measureMixedCanvasText(ctx, arText, arSize, arSize * 1.12, arWeight).total : 0;
  const mathW = pz.signMath ? measureMathTokens(ctx, parseMathTokens(pz.signMath), 14.5) : 0;
  const sw = Math.max(304, Math.ceil(Math.max(arW, mathW)) + 42);
  const sh = pz.signMath ? 64 : 44;

  ctx.fillStyle = pz.solved ? 'rgba(6, 78, 59, 0.92)' : 'rgba(15, 23, 42, 0.94)';
  roundRect(ctx, pz.signX - sw / 2, pz.signY - sh / 2, sw, sh, 10, true, false);
  ctx.strokeStyle = pz.solved ? '#34d399' : '#fbbf24';
  ctx.lineWidth = 2;
  roundRect(ctx, pz.signX - sw / 2, pz.signY - sh / 2, sw, sh, 10, false, true);

  if (pz.signMath) {
    drawMixedCanvasText(ctx, arText, pz.signX, pz.signY - 15, 11.5, pz.solved ? '#a7f3d0' : '#fde68a', 'center', 13, '800');
    drawCanvasMath(ctx, pz.signMath, pz.signX, pz.signY + 13, 14.5, '#ffffff', 'center');
  } else {
    drawMixedCanvasText(ctx, arText, pz.signX, pz.signY, 12, pz.solved ? '#a7f3d0' : '#fef3c7', 'center', 13.5, '900');
  }

  for (const opt of pz.options) {
    if (pz.kind === 'pads') {
      const pw = 88;
      const ph = opt.triedWrong ? 8 : 13;
      ctx.fillStyle = opt.solved ? '#10b981' : opt.triedWrong ? '#64748b' : '#f59e0b';
      roundRect(ctx, opt.x - pw / 2, opt.y - ph, pw, ph, 5, true, false);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      roundRect(ctx, opt.x - pw / 2, opt.y - ph, pw, ph, 5, false, true);

      ctx.fillStyle = 'rgba(7, 17, 30, 0.9)';
      roundRect(ctx, opt.x - 38, opt.y - 46, 76, 26, 7, true, false);
      ctx.strokeStyle = opt.solved ? '#34d399' : opt.triedWrong ? '#f43f5e' : '#fbbf24';
      ctx.strokeRect(opt.x - 38, opt.y - 46, 76, 26);
      drawCanvasMath(ctx, opt.label, opt.x, opt.y - 33, 13, opt.triedWrong ? '#94a3b8' : '#ffffff', 'center');
    } else {
      const bw = 74;
      const bh = 38;
      const bob = opt.bumpOffset || 0;
      const bx = opt.x;
      const by = opt.y + bob;
      ctx.fillStyle = opt.solved ? '#059669' : opt.triedWrong ? '#334155' : '#d97706';
      roundRect(ctx, bx, by, bw, bh, 7, true, false);
      ctx.strokeStyle = opt.solved ? '#6ee7b7' : opt.triedWrong ? '#64748b' : '#fde047';
      ctx.lineWidth = 2.2;
      roundRect(ctx, bx, by, bw, bh, 7, false, true);

      drawCanvasMath(ctx, opt.label, bx + bw / 2, by + bh / 2, 13.5, opt.triedWrong ? '#94a3b8' : '#ffffff', 'center');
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

function drawWingPickup(ctx, wg, time) {
  ctx.save();
  const wy = wg.y + Math.sin(time * 4) * 5;
  ctx.translate(wg.x, wy);

  ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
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

  drawCanvasMath(ctx, 'q^n', 0, 2, 11, '#0f172a', 'center');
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
  const bw = 46;
  const bh = 38;
  const bob = qb.bumpOffset || (!qb.opened ? Math.sin(time * 3.5 + qb.x * 0.02) * 2.5 : 0);
  const bx = qb.x;
  const by = qb.y + bob;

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
  ctx.font = '900 16px KaTeX_Main, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(qb.opened ? '✓' : '?', bx + bw / 2, by + bh / 2 - 4);

  ctx.font = '800 9.5px Cairo, KaTeX_Main, sans-serif';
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

  drawCanvasMath(ctx, 'L', flag.x - 16, fy + 18, 12, '#ffffff', 'center');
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

  if (cr.label && /[\u0600-\u06FF]/.test(cr.label)) {
    drawMixedCanvasText(ctx, cr.label, 0, -23, 10.5, '#fecdd3', 'center', 11.5, '800');
  } else {
    drawCanvasMath(ctx, cr.label || 'err', 0, -24, 11.5, '#fecdd3', 'center');
  }

  ctx.restore();
}

function drawMarioHero(ctx, h, time) {
  if (h.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) return;

  ctx.save();
  ctx.translate(h.x, h.y);
  const dir = h.facing || 1;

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

  const stride = h.onLadder
    ? Math.sin(h.climbCycle) * 5
    : h.grounded
    ? Math.sin(h.walkCycle) * 6
    : 4;

  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-5 + stride * 0.6, 17);
  ctx.moveTo(4, 6);
  ctx.lineTo(5 - stride * 0.6, 17);
  ctx.stroke();

  ctx.fillStyle = '#92400e';
  ctx.fillRect(-9 + stride * 0.6, 15, 8, 4);
  ctx.fillRect(1 - stride * 0.6, 15, 8, 4);

  // Teal/Cyan cyber-explorer overalls
  ctx.fillStyle = '#0ea5e9';
  roundRect(ctx, -10, -5, 20, 14, 5, true, false);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-5, 0, 2, 0, Math.PI * 2);
  ctx.arc(5, 0, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -11, 9.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(dir * 3.5, -11, 2, 0, Math.PI * 2);
  ctx.fill();

  // Royal Violet / Emerald Cap with Σ badge
  ctx.fillStyle = '#7c3aed';
  ctx.beginPath();
  ctx.arc(0, -14, 10, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(dir > 0 ? 0 : -13, -15, 13, 3.5);

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(dir * 2, -18, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.direction = 'ltr';
  ctx.fillStyle = '#7c3aed';
  ctx.font = '900 7.5px KaTeX_Main, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Σ', dir * 2, -17.5);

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
