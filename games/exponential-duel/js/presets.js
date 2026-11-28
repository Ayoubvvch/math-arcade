/**
 * Exponential Duel (Math vs Math) — Matchup Presets & KaTeX Formatters
 * Supports both Count Multiplication/Addition and Single-Ball Power Scaling,
 * plus Quadratic (n+c)^2 and Fibonacci sequences.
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
    name: 'Underdog Classic ($\\times 3$ vs $+2$ Count)',
    badge: 'UNDERDOG',
    subtitleMixed: 'UNDERDOG $\\bullet$ $u_0 = 1$ ($\\times 3$ balls) vs $v_0 = 12$ ($+2$ balls)',
    walls: [29, 43, 62, 91, 132, 192, 278, 403],
    left: {
      target: 'count',
      ruleType: 'mul',
      value: 3,
      startValue: 1,
      ballCount: 1,
      colorKey: 'purple',
    },
    right: {
      target: 'count',
      ruleType: 'add',
      value: 2,
      startValue: 12,
      ballCount: 12,
      colorKey: 'green',
    },
    note: 'في هذا السباق الكلاسيكي، يبدأ المسار الأخضر بـ $v_0 = 12$ كرة ($+2$ كل جدار)، بينما يبدأ المسار البنفسجي بـ $u_0 = 1$ ويتضاعف $\\times 3$ — نهاية متقاربة بأجزاء من الثانية!',
  },
  {
    id: 'titan-power-duel',
    name: 'Titan Power ($1$ Ball: $\\times 2$ vs $+5$ Power)',
    badge: 'TITAN POWER',
    subtitleMixed: 'TITAN $1\\text{ vs }1$ $\\bullet$ $P_n = 2^n$ power vs $Q_n = 6 + 5n$ power',
    walls: [18, 29, 46, 74, 118, 189, 302, 484, 774, 1238],
    left: {
      target: 'power',
      ruleType: 'mul',
      value: 2,
      startValue: 1,
      ballCount: 1,
      colorKey: 'cyan',
    },
    right: {
      target: 'power',
      ruleType: 'add',
      value: 5,
      startValue: 6,
      ballCount: 1,
      colorKey: 'amber',
    },
    note: 'كرة واحدة في كل مسار! القوة الخطية ($6+5n$) تتصدر البداية، لكن القوة الأسّية $P_n = 2^n$ تتحول إلى نيزك عملاق يحطم الجدران الأخيرة بضربة واحدة!',
  },
  {
    id: 'swarm-vs-titan',
    name: 'Swarm vs Titan ($2^n$ Balls vs $2^n$ Power)',
    badge: 'SWARM vs TITAN',
    subtitleMixed: 'QUANTITY vs QUALITY $\\bullet$ $2^n$ balls ($P=1$) vs $1$ ball ($P=2^n$)',
    walls: [18, 28, 44, 70, 110, 174, 275, 435, 688],
    left: {
      target: 'count',
      ruleType: 'mul',
      value: 2,
      startValue: 1,
      ballCount: 1,
      colorKey: 'purple',
    },
    right: {
      target: 'power',
      ruleType: 'mul',
      value: 2,
      startValue: 1,
      ballCount: 1,
      colorKey: 'amber',
    },
    note: 'رياضياً: الضرر النظري متطابق ($2^n \\times 1 = 1 \\times 2^n$)! لكن فيزيائياً: السرب يوزع الضربات أفقياً بينما النيزك الواحد يركّز كل الطاقة في ضربة واحدة!',
  },
  {
    id: 'quadratic-vs-exponential',
    name: 'Quadratic $n^2$ vs Exponential $2^n$ (Power)',
    badge: '$n^2$ vs $2^n$',
    subtitleMixed: 'MATH vs MATH $\\bullet$ $P_n = 2^n$ vs $Q_n = (n+2)^2$ power',
    walls: [20, 34, 56, 92, 152, 250, 412, 680, 1120],
    left: {
      target: 'power',
      ruleType: 'mul',
      value: 2,
      startValue: 1,
      ballCount: 1,
      colorKey: 'rose',
    },
    right: {
      target: 'power',
      ruleType: 'quad',
      value: 2,
      startValue: 4,
      ballCount: 1,
      colorKey: 'green',
    },
    note: 'متى يغلب الأسّي $2^n$ الحدودية $(n+2)^2$؟ تتفوق الحدودية في أول 5 جدران ($4, 9, 16, 25, 36$)، ثم ينفجر الأسّي عند $2^6 = 64$ فصاعداً!',
  },
  {
    id: 'exponential-overtake',
    name: 'Exponential Avalanche ($9$ Walls: $3^n$ vs $+3$)',
    badge: 'AVALANCHE',
    subtitleMixed: 'AVALANCHE $\\bullet$ $u_n = 3^n$ crushes $v_n = 11 + 3n$ on wall $9$',
    walls: [29, 43, 62, 91, 132, 192, 278, 403, 585],
    left: {
      target: 'count',
      ruleType: 'mul',
      value: 3,
      startValue: 1,
      ballCount: 1,
      colorKey: 'purple',
    },
    right: {
      target: 'count',
      ruleType: 'add',
      value: 3,
      startValue: 11,
      ballCount: 11,
      colorKey: 'green',
    },
    note: 'إضافة الجدار التاسع ($H_9 = 585$) تكفي لتتفوق المتتالية الهندسية $u_n = 3^n$ على المتتالية الحسابية $v_n = 11 + 3n$.',
  },
  {
    id: 'fibonacci-vs-linear',
    name: 'Fibonacci $\\varphi^n$ vs $+3$ Linear',
    badge: 'FIBONACCI',
    subtitleMixed: 'FIBONACCI $\\bullet$ $F_{n+1} = F_n + F_{n-1}$ vs $v_n = 7 + 3n$',
    walls: [18, 29, 46, 74, 119, 192, 310, 500, 808],
    left: {
      target: 'count',
      ruleType: 'fib',
      value: 1,
      startValue: 2,
      ballCount: 2,
      colorKey: 'rose',
    },
    right: {
      target: 'count',
      ruleType: 'add',
      value: 3,
      startValue: 7,
      ballCount: 7,
      colorKey: 'green',
    },
    note: 'تتزايد الكرات وفق متتالية فيبوناتشي $F_{n+1} = F_n + F_{n-1}$ بمعدل تقارب نحو النسبة الذهبية $\\varphi \\approx 1.618$ لتتجاوز $+3$ في الجدران الأخيرة!',
  },
  {
    id: 'chaos-swarm-vs-titan',
    name: 'Chaos: $\\times 3$ Swarm vs $+10$ Titan',
    badge: 'SWARM $\\times 3$ vs $+10$',
    subtitleMixed: 'CHAOS $\\bullet$ $\\times 3$ swarm vs $1$ Titan ($+10$ power/wall)',
    walls: [25, 42, 70, 118, 198, 332, 558, 938],
    left: {
      target: 'count',
      ruleType: 'mul',
      value: 3,
      startValue: 1,
      ballCount: 1,
      colorKey: 'purple',
    },
    right: {
      target: 'power',
      ruleType: 'add',
      value: 10,
      startValue: 10,
      ballCount: 1,
      colorKey: 'amber',
    },
    note: 'سرب من مئات الكرات الصغيرة في مواجهة كرة عملاقة واحدة تكتسب $+10$ قوة عند كل جدار!',
  },
];

export function formatRuleMixed(laneCfg) {
  const unit = laneCfg.target === 'power' ? 'POWER' : 'BALLS';
  if (laneCfg.ruleType === 'mul') return `$\\times ${laneCfg.value}$ ${unit}`;
  if (laneCfg.ruleType === 'add') return `$+${laneCfg.value}$ ${unit}`;
  if (laneCfg.ruleType === 'quad') return `$n^2$ ${unit}`;
  if (laneCfg.ruleType === 'fib') return `$F_{n+1}$ ${unit}`;
  return `$+${laneCfg.value}$ ${unit}`;
}

export function formatStartMixed(laneCfg, symbol = 'u') {
  if (laneCfg.target === 'power') {
    const balls = laneCfg.ballCount || 1;
    const bWord = balls === 1 ? 'ball' : 'balls';
    return `$${balls}$ ${bWord} $\\cdot$ $${symbol}_0 = ${laneCfg.startValue}$ pwr`;
  }
  const n0 = laneCfg.startValue;
  return n0 === 1 ? `starts with $${symbol}_0 = 1$ ball` : `starts with $${symbol}_0 = ${n0}$ balls`;
}

export function formatRuleLatex(laneCfg, symbol = 'u') {
  const s0 = laneCfg.startValue;
  const label = laneCfg.target === 'power' ? `${symbol}_n^{\\text{pwr}}` : `${symbol}_n`;
  if (laneCfg.ruleType === 'mul') {
    return s0 === 1 ? `${label} = ${laneCfg.value}^n` : `${label} = ${s0}\\cdot ${laneCfg.value}^n`;
  }
  if (laneCfg.ruleType === 'add') {
    return `${label} = ${s0} + ${laneCfg.value}n`;
  }
  if (laneCfg.ruleType === 'quad') {
    const baseRoot = Math.max(1, Math.round(Math.sqrt(Math.max(1, s0))));
    return `${label} = (n + ${baseRoot})^2`;
  }
  if (laneCfg.ruleType === 'fib') {
    return laneCfg.target === 'power' ? `P_{n+1} = P_n + P_{n-1}` : `F_{n+1} = F_n + F_{n-1}`;
  }
  return label;
}

export function formatMatchupShortMixed(cfg) {
  const fmt = (c) => {
    const tag = c.target === 'power' ? ' Pwr' : '';
    if (c.ruleType === 'mul') return `$\\times ${c.value}${tag}$`;
    if (c.ruleType === 'quad') return `$n^2${tag}$`;
    if (c.ruleType === 'fib') return `$F_n${tag}$`;
    return `$+${c.value}${tag}$`;
  };
  return `${fmt(cfg.left)} vs ${fmt(cfg.right)}`;
}

export function computeNextValue(currentVal, prevVal, stepIndex, laneCfg) {
  if (laneCfg.ruleType === 'mul') {
    return Math.max(1, Math.round(currentVal * laneCfg.value));
  }
  if (laneCfg.ruleType === 'add') {
    return Math.max(1, currentVal + laneCfg.value);
  }
  if (laneCfg.ruleType === 'quad') {
    // stepIndex is 1-based wall breaks completed: (baseRoot + stepIndex)^2
    const baseRoot = Math.max(1, Math.round(Math.sqrt(Math.max(1, laneCfg.startValue))));
    return (baseRoot + stepIndex) * (baseRoot + stepIndex);
  }
  if (laneCfg.ruleType === 'fib') {
    return currentVal === 1 && prevVal <= 1 ? 2 : currentVal + Math.max(1, prevVal);
  }
  return currentVal + 1;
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
