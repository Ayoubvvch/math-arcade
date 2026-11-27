/**
 * Exponential Duel — Matchup Presets & Mathematical Rule Evaluators
 * Default preset faithfully reproduces the iconic Underdog ladder:
 *   Left Lane : ×3 balls on wall break, starts with 1 ball
 *   Right Lane: +2 balls on wall break, starts with 12 balls
 *   8-Wall Ladder: 29, 43, 62, 91, 132, 192, 278, 403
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
    name: 'Underdog Classic (×3 vs +2)',
    badge: 'UNDERDOG',
    subtitle: 'one lane starts with almost nothing',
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
    note: 'في هذا السباق الكلاسيكي، يبدأ المسار الأخضر متقدماً بـ 12 كرة (+2 كل جدار)، بينما يبدأ المسار البنفسجي بكرة واحدة تتضاعف ×3 — نهاية متقاربة بأجزاء من الثانية!',
  },
  {
    id: 'exponential-overtake',
    name: 'Exponential Avalanche (9 Walls)',
    badge: 'AVALANCHE',
    subtitle: 'watch 3^n crush linear +3 on wall 9',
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
    note: 'إضافة جدار تاسع (585) تكفي لتتفوق المتتالية الهندسية u_n = 3^n على المتتالية الحسابية رغم البداية بـ 14 كرة.',
  },
  {
    id: 'doubling-vs-plus5',
    name: 'Doubling Duel (×2 vs +5)',
    badge: '×2 vs +5',
    subtitle: 'powers of 2 against heavy linear head start',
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
    note: 'مقارنة بين التضاعف الثنائي u_n = 2^n والنمو الحسابي السريع v_n = 15 + 5n.',
  },
  {
    id: 'fibonacci-vs-squares',
    name: 'Fibonacci Surge vs +4 Linear',
    badge: 'FIBONACCI',
    subtitle: 'golden ratio growth φ^n vs steady +4',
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
    note: 'تتزايد الكرات في اليسار وفق متتالية فيبوناتشي (مجموع الحدين السابقين)، بمعدل تقارب نحو النسبة الذهبية φ ≈ 1.618.',
  },
];

export function formatRuleTitle(laneCfg) {
  if (laneCfg.ruleType === 'mul') return `×${laneCfg.value} BALLS`;
  if (laneCfg.ruleType === 'add') return `+${laneCfg.value} BALLS`;
  if (laneCfg.ruleType === 'fib') return `FIBONACCI`;
  return `+${laneCfg.value} BALLS`;
}

export function formatStartSubtitle(startBalls) {
  return startBalls === 1 ? 'starts with 1 ball' : `starts with ${startBalls} balls`;
}

export function formatRuleLatex(laneCfg) {
  const u0 = laneCfg.startBalls;
  if (laneCfg.ruleType === 'mul') {
    return u0 === 1 ? `u_n = ${laneCfg.value}^n` : `u_n = ${u0}\\cdot ${laneCfg.value}^n`;
  }
  if (laneCfg.ruleType === 'add') {
    return `v_n = ${u0} + ${laneCfg.value}n`;
  }
  if (laneCfg.ruleType === 'fib') {
    return `F_{n+1} = F_n + F_{n-1}`;
  }
  return `u_n`;
}

export function computeNextBallCount(currentCount, prevCount, laneCfg) {
  if (laneCfg.ruleType === 'mul') {
    return Math.max(1, Math.round(currentCount * laneCfg.value));
  }
  if (laneCfg.ruleType === 'add') {
    return Math.max(1, currentCount + laneCfg.value);
  }
  if (laneCfg.ruleType === 'fib') {
    // Fibonacci-like step: 1 -> 2 -> 3 -> 5 -> 8 -> 13 -> 21 -> 34 -> 55...
    const next = currentCount === 1 && prevCount <= 1 ? 2 : currentCount + Math.max(1, prevCount);
    return next;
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
