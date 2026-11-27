/**
 * Exponential Duel — Matchup Presets & KaTeX Mathematical Formatters
 * All mathematical expressions use explicit LaTeX delimiters for MathKaTeX.
 */

export const LANE_COLORS = {
  purple: {
    name: 'Neon Violet',
    primary: '#c084fc',
    bright: '#e879f9',
    glow: '#a855f7',
    dim: 'rgba(192, 132, 252, 0.24)',
    track: 'rgba(168, 85, 247, 0.16)',
    pan: -0.35,
  },
  green: {
    name: 'Neon Emerald',
    primary: '#4ade80',
    bright: '#86efac',
    glow: '#22c55e',
    dim: 'rgba(74, 222, 128, 0.24)',
    track: 'rgba(34, 197, 94, 0.16)',
    pan: 0.35,
  },
  cyan: {
    name: 'Electric Cyan',
    primary: '#38bdf8',
    bright: '#7dd3fc',
    glow: '#0ea5e9',
    dim: 'rgba(56, 189, 248, 0.24)',
    track: 'rgba(14, 165, 233, 0.16)',
    pan: -0.35,
  },
  amber: {
    name: 'Solar Amber',
    primary: '#fbbf24',
    bright: '#fde68a',
    glow: '#f59e0b',
    dim: 'rgba(251, 191, 36, 0.24)',
    track: 'rgba(245, 158, 11, 0.16)',
    pan: 0.35,
  },
  rose: {
    name: 'Cyber Rose',
    primary: '#fb7185',
    bright: '#fda4af',
    glow: '#f43f5e',
    dim: 'rgba(251, 113, 133, 0.24)',
    track: 'rgba(244, 63, 94, 0.16)',
    pan: -0.35,
  },
};

export const PRESETS = [
  {
    id: 'underdog-classic',
    name: 'Underdog Classic ($\\times 3$ vs $+2$)',
    badge: 'UNDERDOG',
    subtitleMixed: 'UNDERDOG $\\bullet$ one lane starts with $u_0 = 1$ vs $v_0 = 12$',
    walls: [29, 43, 62, 91, 132, 192, 278, 403],
    left: {
      ruleType: 'mul',
      value: 3,
      startBalls: 1,
      colorKey: 'purple',
    },
    right: {
      ruleType: 'add',
      value: 2,
      startBalls: 12,
      colorKey: 'green',
    },
    note: 'في هذا السباق الكلاسيكي، يبدأ المسار الأخضر متقدماً بـ $v_0 = 12$ كرة ($+2$ كل جدار)، بينما يبدأ المسار البنفسجي بـ $u_0 = 1$ ويتضاعف $\\times 3$ — نهاية متقاربة بأجزاء من الثانية!',
  },
  {
    id: 'exponential-overtake',
    name: 'Exponential Avalanche ($9$ Walls)',
    badge: 'AVALANCHE',
    subtitleMixed: 'AVALANCHE $\\bullet$ watch $3^n$ crush $+3$ on wall $9$',
    walls: [29, 43, 62, 91, 132, 192, 278, 403, 585],
    left: {
      ruleType: 'mul',
      value: 3,
      startBalls: 1,
      colorKey: 'purple',
    },
    right: {
      ruleType: 'add',
      value: 3,
      startBalls: 14,
      colorKey: 'green',
    },
    note: 'إضافة جدار تاسع ($H_9 = 585$) تكفي لتتفوق المتتالية الهندسية $u_n = 3^n$ على المتتالية الحسابية $v_n = 14 + 3n$.',
  },
  {
    id: 'doubling-vs-plus5',
    name: 'Doubling Duel ($\\times 2$ vs $+5$)',
    badge: '$\\times 2$ vs $+5$',
    subtitleMixed: 'DOUBLING $\\bullet$ $u_n = 2^n$ against $v_n = 15 + 5n$',
    walls: [24, 38, 60, 95, 150, 235, 370, 580],
    left: {
      ruleType: 'mul',
      value: 2,
      startBalls: 1,
      colorKey: 'cyan',
    },
    right: {
      ruleType: 'add',
      value: 5,
      startBalls: 15,
      colorKey: 'amber',
    },
    note: 'مقارنة بين التضاعف الثنائي $u_n = 2^n$ والنمو الحسابي السريع $v_n = 15 + 5n$.',
  },
  {
    id: 'fibonacci-vs-squares',
    name: 'Fibonacci Surge vs $+4$ Linear',
    badge: 'FIBONACCI',
    subtitleMixed: 'FIBONACCI $\\bullet$ $\\varphi^n$ growth vs steady $+4$',
    walls: [25, 40, 65, 105, 170, 275, 445, 720],
    left: {
      ruleType: 'fib',
      value: 1,
      startBalls: 1,
      colorKey: 'rose',
    },
    right: {
      ruleType: 'add',
      value: 4,
      startBalls: 10,
      colorKey: 'green',
    },
    note: 'تتزايد الكرات في اليسار وفق متتالية فيبوناتشي $F_{n+1} = F_n + F_{n-1}$ بمعدل تقارب نحو النسبة الذهبية $\\varphi \\approx 1.618$.',
  },
];

export function formatRuleMixed(laneCfg) {
  if (laneCfg.ruleType === 'mul') return `$\\times ${laneCfg.value}$ BALLS`;
  if (laneCfg.ruleType === 'add') return `$+${laneCfg.value}$ BALLS`;
  if (laneCfg.ruleType === 'fib') return `$F_{n+1}$ BALLS`;
  return `$+${laneCfg.value}$ BALLS`;
}

export function formatStartMixed(laneCfg, symbol = 'u') {
  const n0 = laneCfg.startBalls;
  return n0 === 1 ? `starts with $${symbol}_0 = 1$ ball` : `starts with $${symbol}_0 = ${n0}$ balls`;
}

export function formatRuleLatex(laneCfg, symbol = 'u') {
  const u0 = laneCfg.startBalls;
  if (laneCfg.ruleType === 'mul') {
    return u0 === 1 ? `${symbol}_n = ${laneCfg.value}^n` : `${symbol}_n = ${u0}\\cdot ${laneCfg.value}^n`;
  }
  if (laneCfg.ruleType === 'add') {
    return `${symbol}_n = ${u0} + ${laneCfg.value}n`;
  }
  if (laneCfg.ruleType === 'fib') {
    return `F_{n+1} = F_n + F_{n-1}`;
  }
  return `${symbol}_n`;
}

export function formatMatchupShortMixed(cfg) {
  const l =
    cfg.left.ruleType === 'mul'
      ? `$\\times ${cfg.left.value}$`
      : cfg.left.ruleType === 'fib'
      ? '$F_n$'
      : `$+${cfg.left.value}$`;
  const r =
    cfg.right.ruleType === 'mul'
      ? `$\\times ${cfg.right.value}$`
      : cfg.right.ruleType === 'fib'
      ? '$F_n$'
      : `$+${cfg.right.value}$`;
  return `${l} vs ${r}`;
}

export function computeNextBallCount(currentCount, prevCount, laneCfg) {
  if (laneCfg.ruleType === 'mul') {
    return Math.max(1, Math.round(currentCount * laneCfg.value));
  }
  if (laneCfg.ruleType === 'add') {
    return Math.max(1, currentCount + laneCfg.value);
  }
  if (laneCfg.ruleType === 'fib') {
    return currentCount === 1 && prevCount <= 1 ? 2 : currentCount + Math.max(1, prevCount);
  }
  return currentCount + 1;
}

export function generateWallLadder(count = 8, baseHp = 29, ratio = 1.45) {
  const walls = [];
  let hp = baseHp;
  for (let i = 0; i < count; i++) {
    walls.push(Math.max(1, Math.round(hp)));
    hp *= ratio;
  }
  return walls;
}
