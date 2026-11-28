/**
 * 4 Handcrafted Super Mario-Style Worlds for 2BAC PC — Suites Numériques (39–50):
 *   World 1 (39–41): وادي الترجع والمحدودية والرتابة
 *   World 2 (42–44): أبراج الحسابية والهندسية والمساعدة
 *   World 3 (45–47): ممر التقارب والدركيين ونهايات qⁿ
 *   World 4 (48–50): قلعة النقطة الصامدة u_{n+1}=f(u_n) والوطني
 */

window.QUEST_WORLDS = [
  // ======================= WORLD 1: 39–41 =======================
  {
    id: 1,
    title: 'المستوى $1$: وادي الترجع والرتابة',
    shortTitle: 'وادي الترجع $P(n)$',
    badge: 'البنود 39–41',
    desc: 'اكتشف البرهان بالترجع $P(n)\\implies P(n+1)$، التأطير $m \\le u_n \\le M$، وإشارة الفرق $u_{n+1}-u_n$.',
    theme: {
      skyTop: '#061d1b',
      skyBottom: '#0d3834',
      groundFill: '#114232',
      groundTop: '#34d399',
      platFill: '#133b4d',
      platBorder: '#2dd4bf',
      accent: '#34d399',
      curveKind: 'bounded'
    },
    width: 2840,
    height: 720,
    spawn: { x: 120, y: 550 },
    leftWallLabelAr: 'بداية المجموعة $\\mathbb{N}$ — لا رتب سالبة!',
    leftWallLabelMath: 'n \\in \\mathbb{N} \\; | \\; n \\ge n_0 = 0',
    platforms: [
      { x: 40, y: 600, w: 1320, h: 120, ground: true },
      { x: 360, y: 520, w: 140, h: 20 },
      { x: 530, y: 410, w: 290, h: 22 },
      { x: 1580, y: 600, w: 480, h: 120, ground: true },
      { x: 1785, y: 455, w: 185, h: 20 },
      { x: 2240, y: 600, w: 600, h: 120, ground: true }
    ],
    ladders: [
      { x: 605, topY: 410, bottomY: 600, w: 38 }
    ],
    springs: [
      { x: 1645, y: 600, w: 42 }
    ],
    wings: [
      { id: 'w1_1', x: 1935, y: 550 }
    ],
    updrafts: [
      { x: 2080, y: 240, w: 115, h: 380, label: 'دفعة الوراثة' }
    ],
    areaPillars: [
      { id: 'dom1', x: 835, y: 515, w: 58, h: 85, tag: 'P(0)', lit: false },
      { id: 'dom2', x: 905, y: 500, w: 58, h: 100, tag: 'P(1)', lit: false },
      { id: 'dom3', x: 975, y: 485, w: 58, h: 115, tag: 'P(2)', lit: false }
    ],
    pillarBannerUnlocked: '✓ سلسلة الترجع اكتملت: $P(n) \\Rightarrow P(n+1)$!',
    pillarBannerPrompt: 'امشِ فوق أعمدة الدومينو لتفعيل الترجع',
    questionBlocks: [
      { id: 'qb1_1', x: 245, y: 485, lessonId: 'seq_induction', label: 'P(n)' },
      { id: 'qb1_2', x: 685, y: 295, lessonId: 'seq_bounds', label: 'm≤M' },
      { id: 'qb1_3', x: 1715, y: 485, lessonId: 'seq_monotone', label: 'Δuₙ' }
    ],
    puzzles: [
      {
        id: 'pz1_1',
        kind: 'pads',
        signX: 1165,
        signY: 495,
        signAr: 'ما المكبر الصحيح للمتتالية على $\\mathbb{N}$؟',
        signMath: 'u_n = 3 - \\frac{2}{n + 1} \\;\\Rightarrow\\; u_n < ?',
        prompt: 'ما المكبر لـ $u_n = 3 - \\frac{2}{n+1}$؟',
        options: [
          { x: 1055, y: 600, label: 'M = 1', correct: false, hint: 'عند $n = 2$ نجد $u_2 = 3 - \\frac{2}{3} = \\frac{7}{3} > 1$، إذن $1$ هو المصغر وليس المكبر!' },
          { x: 1165, y: 600, label: 'M = 3', correct: true },
          { x: 1275, y: 600, label: 'M = 0', correct: false, hint: 'بما أن $\\frac{2}{n+1} > 0$ فإن $3 - \\frac{2}{n+1} < 3$ دائماً!' }
        ],
        bridge: { x: 1360, y: 600, w: 220, h: 24, label: 'جسر التأطير' },
        successMsg: 'أحسنت! بما أن $\\frac{2}{n+1} > 0$ فإن $u_n < 3$ لكل $n \\in \\mathbb{N}$، إذن مكبورة بـ $3$!'
      },
      {
        id: 'pz1_2',
        kind: 'blocks',
        signX: 2420,
        signY: 385,
        signAr: 'علماً أن $1 < u_n < 3$، ما إشارة الفرق؟',
        signMath: 'u_{n+1} - u_n = (3 - u_n)(u_n - 1)',
        prompt: 'ما إشارة $u_{n+1} - u_n$؟',
        options: [
          { x: 2275, y: 480, label: '> 0', correct: true },
          { x: 2385, y: 480, label: '< 0', correct: false, hint: 'بما أن $1 < u_n < 3$ فإن $(3 - u_n) > 0$ و $(u_n - 1) > 0$، وجداؤهما موجب!' },
          { x: 2495, y: 480, label: '= 0', correct: false, hint: 'المتراجحة قطعية $1 < u_n < 3$، فلا ينعدم أي من العاملين!' }
        ],
        barrier: { x: 2590, y: 430, w: 24, h: 170, label: 'بوابة الرتابة' },
        successMsg: 'ممتاز! $u_{n+1} - u_n > 0$ لكل $n \\in \\mathbb{N}$، إذن $(u_n)$ تزايدية قطعاً!'
      }
    ],
    critters: [
      { id: 'c1_1', x: 465, y: 582, minX: 375, maxX: 565, speed: 66, label: '$u_0$ يكفي؟' },
      { id: 'c1_2', x: 1850, y: 582, minX: 1735, maxX: 1990, speed: 72, label: '(-1)^n \\to 0?' }
    ],
    checkpoints: [
      { id: 'cp1_1', x: 1315, y: 600 },
      { id: 'cp1_2', x: 2015, y: 600 }
    ],
    coins: [
      { x: 195, y: 555 }, { x: 415, y: 475 }, { x: 475, y: 475 },
      { x: 605, y: 510 }, { x: 605, y: 460 }, { x: 755, y: 365 },
      { x: 1440, y: 545 }, { x: 1495, y: 545 }, { x: 1850, y: 410 },
      { x: 2110, y: 440 }, { x: 2135, y: 370 }, { x: 2165, y: 315 }
    ],
    castleDoor: { x: 2660, y: 600 },
    flagpole: { x: 2765, y: 600 },
    takeaways: [
      'البرهان بالترجع يتطلب التحقق من $n_0$، والافتراض لـ $n$ ثابت، والبرهان لـ $n+1$، ثم الاستنتاج بـ $\\forall n \\ge n_0$.',
      'كون $(u_n)$ محدودة ($m \\le u_n \\le M$) لا يكفي وحده لإثبات التقارب.',
      'ندرس الرتابة عبر إشارة الفرق $u_{n+1} - u_n$ أو إشارة $f(x) - x$ على المجال المستقر $I$.'
    ]
  },

  // ======================= WORLD 2: 42–44 =======================
  {
    id: 2,
    title: 'المستوى $2$: أبراج الحسابية والهندسية و $v_n$',
    shortTitle: 'أبراج $u_n$ و $v_n$',
    badge: 'البنود 42–44',
    desc: 'أتقن صيغ الحد العام، عدد الحدود $(n-p+1)$، والمتتالية المساعدة للتآلفية والمتخاطة.',
    theme: {
      skyTop: '#161130',
      skyBottom: '#2b1d4c',
      groundFill: '#1e293b',
      groundTop: '#fbbf24',
      platFill: '#1e1b4b',
      platBorder: '#fbbf24',
      accent: '#fbbf24',
      curveKind: 'geo'
    },
    width: 2860,
    height: 720,
    spawn: { x: 120, y: 510 },
    leftWallLabelAr: 'انتبه دائماً للرتبة الأولى وعدد الحدود!',
    leftWallLabelMath: 'N = n - p + 1',
    platforms: [
      { x: 40, y: 560, w: 760, h: 160, ground: true },
      { x: 1020, y: 560, w: 670, h: 160, ground: true },
      { x: 1360, y: 340, w: 300, h: 22 },
      { x: 1840, y: 420, w: 160, h: 22 },
      { x: 2170, y: 540, w: 690, h: 180, ground: true }
    ],
    ladders: [
      { x: 1480, topY: 340, bottomY: 560, w: 38 }
    ],
    springs: [
      { x: 1240, y: 560, w: 42 }
    ],
    wings: [
      { id: 'w2_1', x: 390, y: 515 },
      { id: 'w2_2', x: 1625, y: 295 },
      { id: 'w2_3', x: 1920, y: 375 }
    ],
    updrafts: [
      { x: 1715, y: 170, w: 105, h: 430, label: 'قفزة هندسية' },
      { x: 2025, y: 170, w: 115, h: 430, label: 'تيار المساعدة' }
    ],
    questionBlocks: [
      { id: 'qb2_1', x: 255, y: 445, lessonId: 'seq_arith', label: '+r' },
      { id: 'qb2_2', x: 1130, y: 445, lessonId: 'seq_geo', label: '×q' },
      { id: 'qb2_3', x: 1385, y: 225, lessonId: 'seq_aux', label: 'vₙ' }
    ],
    puzzles: [
      {
        id: 'pz2_1',
        kind: 'blocks',
        signX: 620,
        signY: 345,
        signAr: 'كم عدد الحدود في هذا المجموع؟',
        signMath: 'S = u_3 + u_4 + \\dots + u_{12}',
        prompt: 'كم عدد الحدود من $u_3$ إلى $u_{12}$؟',
        options: [
          { x: 475, y: 440, label: '9', correct: false, hint: 'انتبه! طرحت $12 - 3 = 9$ ونسيت إضافة $+1$ للحد الأول $u_3$!' },
          { x: 585, y: 440, label: '10', correct: true },
          { x: 695, y: 440, label: '12', correct: false, hint: 'بدأنا من $u_3$ وليس من $u_1$! القاعدة هي $n - p + 1$.' }
        ],
        bridge: { x: 800, y: 560, w: 220, h: 24, label: 'جسر عدد الحدود' },
        successMsg: 'رائع! عدد الحدود هو $12 - 3 + 1 = 10$ حدود بالضبط!'
      },
      {
        id: 'pz2_2',
        kind: 'pads',
        signX: 2390,
        signY: 435,
        signAr: 'لتكن $v_n = u_n - 6$ هندسية، ما أساسها $q$؟',
        signMath: 'u_{n+1} = \\frac{1}{2} u_n + 3',
        prompt: 'ما أساس الهندسية $v_n = u_n - 6$؟',
        options: [
          { x: 2275, y: 540, label: 'q = 3', correct: false, hint: 'احسب $v_{n+1} = u_{n+1} - 6 = \\frac{1}{2}u_n - 3 = \\frac{1}{2}(u_n - 6)$!' },
          { x: 2390, y: 540, label: 'q = \\frac{1}{2}', correct: true },
          { x: 2505, y: 540, label: 'q = -6', correct: false, hint: 'الأساس هو المعامل المضروب في $u_n$ بعد التعميل: $v_{n+1} = \\frac{1}{2}v_n$!' }
        ],
        barrier: { x: 2595, y: 370, w: 24, h: 170, label: 'بوابة المساعدة' },
        successMsg: 'ممتاز! $v_{n+1} = \\frac{1}{2}(u_n - 6) = \\frac{1}{2}v_n$، إذن الأساس هو $q = \\frac{1}{2}$!'
      }
    ],
    critters: [
      { id: 'c2_1', x: 1320, y: 542, minX: 1180, maxX: 1430, speed: 70, label: '$n - p$ حد؟' },
      { id: 'c2_2', x: 1520, y: 322, minX: 1380, maxX: 1620, speed: 62, label: 'q = 1?' }
    ],
    checkpoints: [
      { id: 'cp2_1', x: 1055, y: 560 },
      { id: 'cp2_2', x: 2205, y: 540 }
    ],
    coins: [
      { x: 195, y: 515 }, { x: 430, y: 420 }, { x: 870, y: 495 },
      { x: 935, y: 495 }, { x: 1245, y: 430 }, { x: 1470, y: 440 },
      { x: 1545, y: 295 }, { x: 1765, y: 350 }, { x: 1765, y: 280 },
      { x: 1915, y: 325 }, { x: 2075, y: 350 }, { x: 2085, y: 270 }
    ],
    castleDoor: { x: 2665, y: 540 },
    flagpole: { x: 2775, y: 540 },
    takeaways: [
      'الحد العام انطلاقاً من أي رتبة $p$: حسابية $u_n = u_p + (n-p)r$، هندسية $v_n = v_p q^{n-p}$.',
      'عدد الحدود من الرتبة $p$ إلى $n$ هو دائماً $(n - p + 1)$.',
      'في المتتالية المساعدة: نثبت طبيعة $v_n$ $\\to$ نكتب $v_n(n)$ $\\to$ نستنتج $u_n(n)$ ونهايتها.'
    ]
  },

  // ======================= WORLD 3: 45–47 =======================
  {
    id: 3,
    title: 'المستوى $3$: ممرّ الدركيين ونهايات $q^n$',
    shortTitle: 'ممرّ الدركيين $q^n$',
    badge: 'البنود 45–47',
    desc: 'تعلّم حالات $q^n$ الأربع، مبرهنتي التقارب الرتيب، ومصاديق الحصر والدركيين $v_n \\le u_n \\le w_n$.',
    theme: {
      skyTop: '#071426',
      skyBottom: '#102a46',
      groundFill: '#172554',
      groundTop: '#38bdf8',
      platFill: '#1e3a8a',
      platBorder: '#38bdf8',
      accent: '#38bdf8',
      curveKind: 'squeeze'
    },
    width: 2900,
    height: 720,
    spawn: { x: 110, y: 550 },
    leftWallLabelAr: 'شرط التلاشي الذهبي للمتتالية الهندسية:',
    leftWallLabelMath: '-1 < q < 1 \\;\\Rightarrow\\; \\lim q^n = 0',
    platforms: [
      { x: 40, y: 600, w: 1320, h: 120, ground: true },
      { x: 820, y: 390, w: 215, h: 22 },
      { x: 1580, y: 600, w: 480, h: 120, ground: true },
      { x: 2105, y: 425, w: 130, h: 22 },
      { x: 2270, y: 600, w: 630, h: 120, ground: true }
    ],
    ladders: [
      { x: 920, topY: 390, bottomY: 600, w: 38 }
    ],
    springs: [
      { x: 1850, y: 600, w: 42 }
    ],
    wings: [
      { id: 'w3_1', x: 1980, y: 550 }
    ],
    updrafts: [
      { x: 2070, y: 210, w: 120, h: 410, label: 'تيار التقارب' }
    ],
    areaPillars: [
      { id: 'sq1', x: 455, y: 475, w: 72, h: 125, tag: 'v₁≤w₁', lit: false },
      { id: 'sq2', x: 535, y: 495, w: 72, h: 105, tag: 'v₂≤w₂', lit: false },
      { id: 'sq3', x: 615, y: 512, w: 72, h: 88, tag: 'v₃≤w₃', lit: false },
      { id: 'sq4', x: 695, y: 526, w: 72, h: 74, tag: '→ L', lit: false }
    ],
    pillarBannerUnlocked: '✓ انطبق ممرّ الدركيين نحو النهاية $L$!',
    pillarBannerPrompt: 'امشِ عبر أعمدة الحصر لمشاهدة اقتراب $v_n$ و $w_n$',
    questionBlocks: [
      { id: 'qb3_1', x: 255, y: 485, lessonId: 'seq_q_limits', label: 'qⁿ' },
      { id: 'qb3_2', x: 965, y: 275, lessonId: 'seq_mono_conv', label: '↗≤M' },
      { id: 'qb3_3', x: 1710, y: 485, lessonId: 'seq_squeeze', label: 'دركيين' }
    ],
    puzzles: [
      {
        id: 'pz3_1',
        kind: 'blocks',
        signX: 1205,
        signY: 385,
        signAr: 'ما نهاية المتتالية الهندسية التالية؟',
        signMath: '\\lim_{n\\to+\\infty} \\left(\\frac{2}{5}\\right)^n = ?',
        prompt: 'احسب $\\lim (2/5)^n$:',
        options: [
          { x: 1065, y: 480, label: '+\\infty', correct: false, hint: 'انتبه! $\\frac{2}{5} = 0.4$ أصغر من $1$، إذن القوة تتضاءل ولا تكبر!' },
          { x: 1170, y: 480, label: '0', correct: true },
          { x: 1275, y: 480, label: '1', correct: false, hint: 'بما أن $-1 < \\frac{2}{5} < 1$، فإن $\\left(\\frac{2}{5}\\right)^n$ تؤول إلى $0$!' }
        ],
        bridge: { x: 1360, y: 600, w: 220, h: 24, label: 'جسر التقارب' },
        successMsg: 'أحسنت! بما أن $-1 < \\frac{2}{5} < 1$ فإن $\\lim_{n\\to+\\infty}\\left(\\frac{2}{5}\\right)^n = 0$!'
      },
      {
        id: 'pz3_2',
        kind: 'pads',
        signX: 2480,
        signY: 495,
        signAr: 'استنتج نهاية $(u_n)$ من المتفاوتة:',
        signMath: '|u_n - 3| \\le \\left(\\frac{1}{2}\\right)^n \\;\\Rightarrow\\; \\lim u_n = ?',
        prompt: 'ما نهاية $u_n$؟',
        options: [
          { x: 2365, y: 600, label: '0', correct: false, hint: 'الطرف الأيمن يؤول إلى $0$، مما يعني أن $|u_n - 3| \\to 0$ أي $u_n \\to 3$!' },
          { x: 2480, y: 600, label: '3', correct: true },
          { x: 2595, y: 600, label: '\\frac{1}{2}', correct: false, hint: 'تذكّر المصداق: $|u_n - L| \\le v_n$ مع $v_n \\to 0 \\implies \\lim u_n = L$!' }
        ],
        barrier: { x: 2675, y: 430, w: 24, h: 170, label: 'بوابة الدركيين' },
        successMsg: 'رائع! بما أن $\\lim \\left(\\frac{1}{2}\\right)^n = 0$ فإن $\\lim_{n\\to+\\infty} u_n = 3$!'
      }
    ],
    critters: [
      { id: 'c3_1', x: 1755, y: 582, minX: 1680, maxX: 1825, speed: 68, label: '(-2)^n \\to 0?' }
    ],
    checkpoints: [
      { id: 'cp3_1', x: 1615, y: 600 },
      { id: 'cp3_2', x: 2305, y: 600 }
    ],
    coins: [
      { x: 195, y: 555 }, { x: 490, y: 425 }, { x: 570, y: 445 },
      { x: 650, y: 460 }, { x: 730, y: 475 }, { x: 865, y: 345 },
      { x: 1450, y: 545 }, { x: 1500, y: 545 }, { x: 1850, y: 445 },
      { x: 2150, y: 365 }, { x: 2170, y: 300 }, { x: 2210, y: 365 }
    ],
    castleDoor: { x: 2740, y: 600 },
    flagpole: { x: 2840, y: 600 },
    takeaways: [
      'إذا كان $-1 < q < 1$ فإن $\\lim q^n = 0$؛ وإذا كان $q > 1$ فإن $\\lim q^n = +\\infty$.',
      'كل متتالية تزايدية ومكبورة (أو تناقصية ومصغورة) هي متتالية متقاربة.',
      'مصداق الحصر: $|u_n - L| \\le v_n$ مع $\\lim v_n = 0 \\implies \\lim u_n = L$.'
    ]
  },

  // ======================= WORLD 4: 48–50 =======================
  {
    id: 4,
    title: 'المستوى $4$: قلعة $u_{n+1}=f(u_n)$ والوطني',
    shortTitle: 'قلعة $f(L)=L$',
    badge: 'البنود 48–50',
    desc: 'نهاية $f(u_n)$، الشروط الـ $5$ للنقطة الصامدة $f(L)=L$، والمنهجية الكاملة للامتحان الوطني!',
    theme: {
      skyTop: '#0b0a1d',
      skyBottom: '#21163b',
      groundFill: '#1e293b',
      groundTop: '#e879f9',
      platFill: '#1e1b4b',
      platBorder: '#e879f9',
      accent: '#e879f9',
      curveKind: 'cobweb'
    },
    width: 2960,
    height: 720,
    spawn: { x: 110, y: 550 },
    leftWallLabelAr: 'استقرار المجال شرط أساسي للنقطة الصامدة:',
    leftWallLabelMath: 'f(I) \\subset I \\;\\land\\; f(L) = L',
    platforms: [
      { x: 40, y: 600, w: 1120, h: 120, ground: true },
      { x: 470, y: 440, w: 260, h: 22 },
      { x: 1380, y: 600, w: 590, h: 120, ground: true },
      { x: 1410, y: 365, w: 340, h: 22 },
      { x: 2240, y: 600, w: 720, h: 120, ground: true }
    ],
    ladders: [
      { x: 1495, topY: 365, bottomY: 600, w: 38 }
    ],
    springs: [
      { x: 415, y: 600, w: 42 }
    ],
    wings: [
      { id: 'w4_1', x: 1710, y: 320 },
      { id: 'w4_2', x: 1930, y: 550 }
    ],
    updrafts: [
      { x: 2055, y: 185, w: 125, h: 430, label: 'تيار النقطة الصامدة' }
    ],
    questionBlocks: [
      { id: 'qb4_1', x: 255, y: 485, lessonId: 'seq_comp', label: 'f(uₙ)' },
      { id: 'qb4_2', x: 1595, y: 250, lessonId: 'seq_fixed_point', label: 'f(L)=L' },
      { id: 'qb4_3', x: 1850, y: 485, lessonId: 'seq_modeling', label: '20/20' }
    ],
    puzzles: [
      {
        id: 'pz4_1',
        kind: 'blocks',
        signX: 950,
        signY: 385,
        signAr: 'إذا كانت $u_n \\to 4$، فما نهاية المركب؟',
        signMath: 'v_n = \\sqrt{u_n + 5} \\;\\Rightarrow\\; \\lim v_n = ?',
        prompt: 'احسب $\\lim \\sqrt{u_n + 5}$ لما $u_n \\to 4$:',
        options: [
          { x: 805, y: 480, label: '9', correct: false, hint: 'لا تنسَ الجذر المربع: $\\sqrt{4 + 5} = \\sqrt{9} = 3$!' },
          { x: 915, y: 480, label: '3', correct: true },
          { x: 1025, y: 480, label: '2', correct: false, hint: 'بما أن $x \\mapsto \\sqrt{x+5}$ متصلة في $4$ فإن النهاية هي $\\sqrt{4+5}$!' }
        ],
        bridge: { x: 1160, y: 600, w: 220, h: 24, label: 'جسر الاتصال' },
        successMsg: 'ممتاز! باتصال الدالة في $4$ نجد $\\lim \\sqrt{u_n + 5} = \\sqrt{9} = 3$!'
      },
      {
        id: 'pz4_2',
        kind: 'blocks',
        signX: 2580,
        signY: 385,
        signAr: 'حلول $f(x)=x$ هي $-1$ و $3$، و $u_n \\in [1, 3]$:',
        signMath: 'L \\in [1, 3] \\;\\land\\; f(L)=L \\;\\Rightarrow\\; L = ?',
        prompt: 'أي نهاية نختار داخل $I = [1, 3]$؟',
        options: [
          { x: 2435, y: 480, label: 'L = 3', correct: true },
          { x: 2545, y: 480, label: 'L = -1', correct: false, hint: 'انتبه! $-1 \\notin [1, 3]$، والنهاية $L$ تنتمي حتماً للمجال المستقر المغلق $[1, 3]$!' },
          { x: 2655, y: 480, label: 'L = 1', correct: false, hint: '$1$ ليس حلاً للمعادلة $f(x)=x$! الحلان هما $-1$ و $3$.' }
        ],
        barrier: { x: 2755, y: 430, w: 24, h: 170, label: 'بوابة الوطني' },
        successMsg: 'عبقري! نقصي $-1 \\notin [1, 3]$ ونحتفظ بـ $L = 3 \\in [1, 3]$!'
      }
    ],
    critters: [
      { id: 'c4_1', x: 580, y: 422, minX: 485, maxX: 705, speed: 68, label: 'نسيت $f(I) \\subset I$!' },
      { id: 'c4_2', x: 2365, y: 582, minX: 2320, maxX: 2415, speed: 64, label: 'L \\notin I?' }
    ],
    checkpoints: [
      { id: 'cp4_1', x: 1410, y: 600 },
      { id: 'cp4_2', x: 2285, y: 600 }
    ],
    coins: [
      { x: 185, y: 555 }, { x: 520, y: 395 }, { x: 600, y: 395 },
      { x: 675, y: 395 }, { x: 1245, y: 545 }, { x: 1295, y: 545 },
      { x: 1500, y: 470 }, { x: 1650, y: 320 }, { x: 2050, y: 360 },
      { x: 2100, y: 290 }, { x: 2150, y: 245 }, { x: 2195, y: 310 }
    ],
    castleDoor: { x: 2820, y: 600 },
    flagpole: { x: 2910, y: 600 },
    takeaways: [
      '$\\lim u_n = \\ell$ و $f$ متصلة في $\\ell \\implies \\lim f(u_n) = f(\\ell)$.',
      'الشروط الـ $5$ قبل $f(L)=L$: اتصال $f$ على $I$، $f(I)\\subset I$، $u_0\\in I$، و $(u_n)$ متقاربة $\\implies L \\in I$.',
      'التسلسل الذهبي في الوطني: الترجع $\\to$ الرتابة $\\to$ التقارب $\\to$ حل $f(x)=x$ في $I$.'
    ]
  }
];
