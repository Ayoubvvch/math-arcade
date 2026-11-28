/**
 * 4 Handcrafted Super Mario-Style Worlds for 2BAC Sciences Physiques:
 *   World 1: وادي اللوغاريتم ln(x)
 *   World 2: سماء الدالة الأسية eˣ
 *   World 3: معبد التكامل ∫
 *   World 4: قلعة البكالوريا الكبرى
 */

window.QUEST_WORLDS = [
  // ======================= WORLD 1: LOGARITHM ln(x) =======================
  {
    id: 1,
    title: 'المستوى $1$: وادي اللوغاريتم $\\ln(x)$',
    shortTitle: 'وادي $\\ln(x)$',
    badge: 'من الصفر 1',
    desc: 'تعرّف لأول مرة على $\\ln(x)$ و $\\ln(1)=0$ والعدد $e\\approx 2.72$، مع تسلق السلالم، المنصات المتحركة، وألغاز الجسور.',
    theme: {
      skyTop: '#071b2e',
      skyBottom: '#0f3649',
      groundFill: '#14532d',
      groundTop: '#22c55e',
      platFill: '#1e3a5f',
      platBorder: '#34d399',
      accent: '#34d399',
      curveKind: 'ln'
    },
    width: 3000,
    height: 720,
    spawn: { x: 120, y: 550 },
    leftWallLabelAr: 'حدّ ممنوع — لا تتجاوزه!',
    leftWallLabelMath: 'x = 0 \\; | \\; D_{\\ln} = ]0, +\\infty[',
    platforms: [
      { x: 40, y: 600, w: 1360, h: 120, ground: true },
      { x: 375, y: 515, w: 130, h: 20 },
      { x: 540, y: 405, w: 300, h: 22 },
      { x: 775, y: 295, w: 115, h: 18, moveAxis: 'x', moveRange: 75, moveSpeed: 1.45 },
      { x: 1620, y: 600, w: 490, h: 120, ground: true },
      { x: 1810, y: 450, w: 185, h: 20 },
      { x: 2300, y: 600, w: 700, h: 120, ground: true }
    ],
    ladders: [
      { x: 615, topY: 405, bottomY: 600, w: 38 }
    ],
    springs: [
      { x: 1675, y: 600, w: 42 }
    ],
    wings: [
      { id: 'w1_1', x: 1975, y: 550 }
    ],
    updrafts: [
      { x: 2135, y: 225, w: 115, h: 400, label: 'تيار $\\ln$' }
    ],
    rings: [
      { id: 'r1_1', x: 2192, y: 335, label: '\\ln(e)=1' }
    ],
    hearts: [
      { id: 'h1_1', x: 865, y: 252 }
    ],
    areaPillars: [
      { id: 'ln_s1', x: 695, y: 528, w: 76, h: 72, tag: '\\ln(0.5)<0', lit: false, kind: 'ln_sign' },
      { id: 'ln_s2', x: 785, y: 515, w: 76, h: 85, tag: '\\ln(1)=0', lit: false, kind: 'ln_sign' },
      { id: 'ln_s3', x: 875, y: 495, w: 76, h: 105, tag: '\\ln(e)=1', lit: false, kind: 'ln_sign' }
    ],
    pillarBannerPrompt: 'امشِ فوق أعمدة الإشارة لاكتشاف تغيّر إشارة $\\ln(x)$',
    pillarBannerUnlocked: '✓ أتقنت إشارة $\\ln(x)$: سالبة قبل $1$ وموجبة بعده!',
    questionBlocks: [
      { id: 'qb1_1', x: 250, y: 485, lessonId: 'ln_intro', label: 'ln?' },
      { id: 'qb1_2', x: 700, y: 290, lessonId: 'ln_e_sign', label: 'e?' },
      { id: 'qb1_3', x: 1740, y: 485, lessonId: 'ln_props_deriv', label: 'ln×' }
    ],
    puzzles: [
      {
        id: 'pz1_1',
        kind: 'pads',
        signX: 1130,
        signY: 490,
        signAr: 'أي قيمة تدخل داخل اللوغاريتم؟',
        signMath: '\\ln(x)\\;:\\; x > 0 \\;\\Rightarrow\\; x = ?',
        prompt: 'أي عدد يدخل داخل $\\ln(x)$؟',
        options: [
          { x: 1000, y: 600, label: 'x = -3', correct: false, hint: 'انتبه! $\\ln$ لا تقبل الأعداد السالبة ($x > 0$ دائماً).' },
          { x: 1130, y: 600, label: 'x = 0', correct: false, hint: 'انتبه! الصفر ممنوع في $\\ln(x)$، يجب أن يكون موجباً قطعاً!' },
          { x: 1260, y: 600, label: 'x = 4', correct: true }
        ],
        bridge: { x: 1400, y: 600, w: 220, h: 24, label: 'جسر مجموعة التعريف' },
        successMsg: 'أحسنت! $x = 4 > 0$، لذلك ينتمي لـ $D_{\\ln} = ]0, +\\infty[$ وتمتد قنطرة العبور!'
      },
      {
        id: 'pz1_2',
        kind: 'blocks',
        signX: 2570,
        signY: 385,
        signAr: 'احسب مجموع اللوغاريتمين:',
        signMath: '\\ln(2) + \\ln(3) = ?',
        prompt: 'احسب: $\\ln(2) + \\ln(3) = ?$',
        options: [
          { x: 2420, y: 480, label: '\\ln(5)', correct: false, hint: 'تذكّر: جمع لوغاريتمين يتحول إلى ضَرب: $\\ln(a) + \\ln(b) = \\ln(a \\times b)$!' },
          { x: 2535, y: 480, label: '\\ln(6)', correct: true },
          { x: 2650, y: 480, label: '\\ln(23)', correct: false, hint: 'اضرب $2 \\times 3$ وليس دمجهما جنباً إلى جنب!' }
        ],
        barrier: { x: 2745, y: 430, w: 24, h: 170, label: 'بوابة القوة' },
        successMsg: 'ممتاز! $\\ln(2) + \\ln(3) = \\ln(2 \\times 3) = \\ln(6)$!'
      }
    ],
    critters: [
      { id: 'c1_1', x: 460, y: 582, minX: 365, maxX: 575, speed: 68, label: '$x \\le 0$' },
      { id: 'c1_2', x: 1855, y: 582, minX: 1750, maxX: 2020, speed: 75, label: '$\\ln(0)$' },
      { id: 'c1_3', x: 1885, y: 432, minX: 1825, maxX: 1975, speed: 60, label: '$\\ln(a+b)?$' }
    ],
    checkpoints: [
      { id: 'cp1_1', x: 1345, y: 600 },
      { id: 'cp1_2', x: 2060, y: 600 }
    ],
    coins: [
      { x: 195, y: 555 }, { x: 410, y: 470 }, { x: 470, y: 470 },
      { x: 615, y: 505 }, { x: 615, y: 455 }, { x: 775, y: 360 },
      { x: 815, y: 245 }, { x: 1480, y: 545 }, { x: 1540, y: 545 },
      { x: 1875, y: 405 }, { x: 2170, y: 435 }, { x: 2192, y: 370 },
      { x: 2225, y: 315 }, { x: 2375, y: 550 }
    ],
    castleDoor: { x: 2825, y: 600 },
    flagpole: { x: 2930, y: 600 },
    takeaways: [
      'مجموعة تعريف $\\ln$ هي $]0, +\\infty[$ (موجبة قطعاً).',
      'قيمتان أساسيتان: $\\ln(1) = 0$ و $\\ln(e) = 1$.',
      'خصائص السحر: $\\ln(ab) = \\ln a + \\ln b$ و $(\\ln x)\' = \\frac{1}{x}$.'
    ]
  },

  // ======================= WORLD 2: EXPONENTIAL e^x =======================
  {
    id: 2,
    title: 'المستوى $2$: سماء الدالة الأسية $e^x$',
    shortTitle: 'سماء $e^x$',
    badge: 'الطيران 2',
    desc: 'حلّق بأجنحة $e^x$ عبر حلقات السحاب الذهبية، واكتشف لماذا $e^x > 0$ دائماً وأنها الدالة العكسية لـ $\\ln$.',
    theme: {
      skyTop: '#17153b',
      skyBottom: '#2e1f47',
      groundFill: '#1e293b',
      groundTop: '#fbbf24',
      platFill: '#1e1b4b',
      platBorder: '#fbbf24',
      accent: '#fbbf24',
      curveKind: 'exp'
    },
    width: 3060,
    height: 720,
    spawn: { x: 120, y: 510 },
    leftWallLabelAr: 'مقارب أفقي — موجبة دائماً',
    leftWallLabelMath: 'y = 0 \\; | \\; e^x > 0',
    platforms: [
      { x: 40, y: 560, w: 780, h: 160, ground: true },
      { x: 1040, y: 560, w: 690, h: 160, ground: true },
      { x: 1370, y: 340, w: 320, h: 22 },
      { x: 1200, y: 265, w: 125, h: 20, moveAxis: 'x', moveRange: 60, moveSpeed: 1.4 },
      { x: 1845, y: 425, w: 155, h: 22, moveAxis: 'y', moveRange: 55, moveSpeed: 1.55 },
      { x: 2290, y: 540, w: 770, h: 180, ground: true }
    ],
    ladders: [
      { x: 1495, topY: 340, bottomY: 560, w: 38 }
    ],
    springs: [
      { x: 1250, y: 560, w: 42 }
    ],
    wings: [
      { id: 'w2_1', x: 400, y: 515 },
      { id: 'w2_2', x: 1640, y: 295 },
      { id: 'w2_3', x: 1920, y: 325 }
    ],
    updrafts: [
      { x: 1735, y: 160, w: 105, h: 430, label: 'نمو أسي $e^x$' },
      { x: 2050, y: 160, w: 130, h: 430, label: 'تيار الطيران' }
    ],
    rings: [
      { id: 'r2_1', x: 930, y: 430, label: 'e^0=1' },
      { id: 'r2_2', x: 1788, y: 310, label: 'e^1=e' },
      { id: 'r2_3', x: 2115, y: 275, label: 'e^2' },
      { id: 'r2_4', x: 2230, y: 355, label: 'e^x>0' }
    ],
    hearts: [
      { id: 'h2_1', x: 1260, y: 222 }
    ],
    questionBlocks: [
      { id: 'qb2_1', x: 255, y: 445, lessonId: 'exp_intro', label: 'eˣ?' },
      { id: 'qb2_2', x: 1145, y: 445, lessonId: 'exp_inverse', label: '⇄' },
      { id: 'qb2_3', x: 1400, y: 225, lessonId: 'exp_deriv_limits', label: "(eˣ)'" }
    ],
    puzzles: [
      {
        id: 'pz2_1',
        kind: 'blocks',
        signX: 640,
        signY: 345,
        signAr: 'ما القيمة لفتح جسر السماء؟',
        signMath: 'e^0 = ?',
        prompt: 'ما قيمة $e^0$ لفتح جسر السماء؟',
        options: [
          { x: 495, y: 440, label: '0', correct: false, hint: 'انتبه! $e^x > 0$ دائماً، ومستحيل أن تساوي صفراً!' },
          { x: 605, y: 440, label: '1', correct: true },
          { x: 715, y: 440, label: 'e', correct: false, hint: '$e^1$ تساوي $e$، أما $e^0$ فتساوي عدداً أبسط!' }
        ],
        bridge: { x: 820, y: 560, w: 220, h: 24, label: 'الجسر السماوي $e^0 = 1$' },
        successMsg: 'رائع! $e^0 = 1$ دائماً لأن $\\ln(1) = 0$!'
      },
      {
        id: 'pz2_2',
        kind: 'pads',
        signX: 2550,
        signY: 435,
        signAr: 'بسّط التعبير العكسي التالي:',
        signMath: 'e^{\\ln 7} = ?',
        prompt: 'بسّط التعبير: $e^{\\ln 7} = ?$',
        options: [
          { x: 2425, y: 540, label: '1', correct: false, hint: 'تذكّر: $e^x$ و $\\ln$ تلغيان بعضهما البعض تماماً!' },
          { x: 2550, y: 540, label: '7', correct: true },
          { x: 2675, y: 540, label: 'e', correct: false, hint: 'عندما تطبق $e$ على $\\ln(7)$ يتبقى العدد الداخلي نفسه!' }
        ],
        barrier: { x: 2775, y: 370, w: 24, h: 170, label: 'بوابة العكسية' },
        successMsg: 'ممتاز! $e^{\\ln(7)} = 7$ لأن الدالتين متعاكستان!'
      }
    ],
    critters: [
      { id: 'c2_1', x: 1330, y: 542, minX: 1190, maxX: 1450, speed: 74, label: '$e^x = -1?$' },
      { id: 'c2_2', x: 1540, y: 322, minX: 1390, maxX: 1660, speed: 65, label: '$e^0 = 0?$' },
      { id: 'c2_3', x: 1620, y: 542, minX: 1530, maxX: 1705, speed: 62, label: "$(e^{2x})'=e^{2x}?$" }
    ],
    checkpoints: [
      { id: 'cp2_1', x: 1075, y: 560 },
      { id: 'cp2_2', x: 2330, y: 540 }
    ],
    coins: [
      { x: 195, y: 515 }, { x: 430, y: 420 }, { x: 890, y: 495 },
      { x: 965, y: 495 }, { x: 1250, y: 430 }, { x: 1230, y: 222 },
      { x: 1485, y: 440 }, { x: 1555, y: 295 }, { x: 1788, y: 355 },
      { x: 1788, y: 265 }, { x: 1920, y: 280 }, { x: 2115, y: 340 },
      { x: 2115, y: 225 }, { x: 2230, y: 410 }, { x: 2375, y: 495 }
    ],
    castleDoor: { x: 2855, y: 540 },
    flagpole: { x: 2970, y: 540 },
    takeaways: [
      'الدالة $e^x$ موجبة دائماً قطعاً على $\\mathbb{R}$: $e^x > 0$.',
      'التكافؤ الذهبي: $\\ln(e^x) = x$ و $e^{\\ln y} = y$.',
      'معجزة الاشتقاق: $(e^x)\' = e^x$ و $(e^u)\' = u\'e^u$.'
    ]
  },

  // ======================= WORLD 3: INTEGRATION ∫ =======================
  {
    id: 3,
    title: 'المستوى $3$: معبد التكامل $\\int$',
    shortTitle: 'معبد التكامل $\\int$',
    badge: 'المساحات 3',
    desc: 'اكتشف التكامل كمساحة تحت المنحنى، ولوّن أعمدة ريمان، وتعلم الدوال الأصلية وعلاقة شال!',
    theme: {
      skyTop: '#0d0924',
      skyBottom: '#1c1545',
      groundFill: '#1e1b4b',
      groundTop: '#38bdf8',
      platFill: '#172554',
      platBorder: '#38bdf8',
      accent: '#38bdf8',
      curveKind: 'integral'
    },
    width: 3100,
    height: 720,
    spawn: { x: 110, y: 550 },
    leftWallLabelAr: 'بداية مجال التكامل',
    leftWallLabelMath: '[a, b]',
    platforms: [
      { x: 40, y: 600, w: 1360, h: 120, ground: true },
      { x: 830, y: 390, w: 235, h: 22 },
      { x: 725, y: 355, w: 85, h: 18, moveAxis: 'y', moveRange: 35, moveSpeed: 1.5 },
      { x: 465, y: 320, w: 245, h: 20 },
      { x: 1620, y: 600, w: 500, h: 120, ground: true },
      { x: 2180, y: 425, w: 140, h: 22, moveAxis: 'x', moveRange: 40, moveSpeed: 1.4 },
      { x: 2390, y: 600, w: 710, h: 120, ground: true }
    ],
    ladders: [
      { x: 930, topY: 390, bottomY: 600, w: 38 }
    ],
    springs: [
      { x: 1890, y: 600, w: 42 }
    ],
    wings: [
      { id: 'w3_1', x: 2025, y: 550 }
    ],
    updrafts: [
      { x: 2125, y: 205, w: 125, h: 420, label: 'تيار $\\int$' }
    ],
    rings: [
      { id: 'r3_1', x: 2185, y: 305, label: '\\int_1^e \\frac{1}{x}dx=1' },
      { id: 'r3_2', x: 2335, y: 350, label: 'F(b)-F(a)' }
    ],
    hearts: [
      { id: 'h3_1', x: 585, y: 278 }
    ],
    areaPillars: [
      { id: 'ap1', x: 455, y: 495, w: 72, h: 105, tag: 'S_1', lit: false, kind: 'riemann' },
      { id: 'ap2', x: 535, y: 465, w: 72, h: 135, tag: 'S_2', lit: false, kind: 'riemann' },
      { id: 'ap3', x: 615, y: 480, w: 72, h: 120, tag: 'S_3', lit: false, kind: 'riemann' },
      { id: 'ap4', x: 695, y: 510, w: 72, h: 90, tag: 'S_4', lit: false, kind: 'riemann' }
    ],
    pillarBannerPrompt: 'امشِ فوق الأعمدة لتلوين المساحة تحت المنحنى',
    pillarBannerUnlocked: '✓ أحسنت! مجموع المساحة $\\mathcal{A} = \\sum S_i = 4$ مستطيلات!',
    questionBlocks: [
      { id: 'qb3_1', x: 255, y: 485, lessonId: 'int_area_intro', label: '∫?' },
      { id: 'qb3_2', x: 980, y: 275, lessonId: 'int_primitive', label: 'F(x)' },
      { id: 'qb3_3', x: 1735, y: 485, lessonId: 'int_chasles_basic', label: 'شال' }
    ],
    puzzles: [
      {
        id: 'pz3_1',
        kind: 'blocks',
        signX: 1245,
        signY: 385,
        signAr: 'ما الدالة الأصلية للدالة؟',
        signMath: 'f(x) = \\frac{1}{x} \\; (x > 0) \\; \\Rightarrow \\; F(x) = ?',
        prompt: 'ما الدالة الأصلية لـ $\\frac{1}{x}$ على $]0,+\\infty[$؟',
        options: [
          { x: 1105, y: 480, label: 'x^2', correct: false, hint: 'مشتقة $x^2$ هي $2x$ وليست $\\frac{1}{x}$!' },
          { x: 1210, y: 480, label: '\\ln(x)', correct: true },
          { x: 1315, y: 480, label: 'e^x', correct: false, hint: 'مشتقة $e^x$ هي $e^x$ نفسها وليست $\\frac{1}{x}$!' }
        ],
        bridge: { x: 1400, y: 600, w: 220, h: 24, label: 'جسر الدالة الأصلية' },
        successMsg: 'رائع! $(\\ln x)\' = \\frac{1}{x}$، إذن أصلية $\\frac{1}{x}$ هي $\\ln(x)$!'
      },
      {
        id: 'pz3_2',
        kind: 'pads',
        signX: 2620,
        signY: 495,
        signAr: 'استعمل علاقة شال لحساب التكامل:',
        signMath: '\\int_0^2 f = 3,\\; \\int_2^5 f = 4 \\;\\Rightarrow\\; \\int_0^5 f = ?',
        prompt: 'علاقة شال: $\\int_0^2 f = 3, \\int_2^5 f = 4 \\Rightarrow \\int_0^5 f = ?$',
        options: [
          { x: 2495, y: 600, label: '1', correct: false, hint: 'نحن نضم المساحتين من $0$ إلى $2$ ثم من $2$ إلى $5$، إذن نجمع!' },
          { x: 2620, y: 600, label: '7', correct: true },
          { x: 2745, y: 600, label: '12', correct: false, hint: 'نجمع المساحتين $3 + 4$ وليس ضربهما!' }
        ],
        barrier: { x: 2845, y: 430, w: 24, h: 170, label: 'بوابة شال' },
        successMsg: 'أحسنت! $3 + 4 = 7$: علاقة شال تجمع المساحات المتجاورة!'
      }
    ],
    critters: [
      { id: 'c3_1', x: 1825, y: 582, minX: 1715, maxX: 1945, speed: 70, label: 'نسيت $F(a)$!' },
      { id: 'c3_2', x: 900, y: 372, minX: 845, maxX: 1045, speed: 60, label: '$\\int_a^a f = 1?$' },
      { id: 'c3_3', x: 380, y: 582, minX: 305, maxX: 440, speed: 58, label: "$(\\frac{1}{x})'=\\ln x?$" }
    ],
    checkpoints: [
      { id: 'cp3_1', x: 1655, y: 600 },
      { id: 'cp3_2', x: 2425, y: 600 }
    ],
    coins: [
      { x: 195, y: 555 }, { x: 490, y: 445 }, { x: 570, y: 415 },
      { x: 650, y: 430 }, { x: 730, y: 460 }, { x: 515, y: 275 },
      { x: 655, y: 275 }, { x: 875, y: 345 }, { x: 1480, y: 545 },
      { x: 1545, y: 545 }, { x: 1890, y: 445 }, { x: 2185, y: 365 },
      { x: 2235, y: 275 }, { x: 2335, y: 400 }, { x: 2465, y: 550 }
    ],
    castleDoor: { x: 2925, y: 600 },
    flagpole: { x: 3030, y: 600 },
    takeaways: [
      'التكامل $\\int_a^b f(x)\\,dx$ (عندما $f \\ge 0$) هو المساحة تحت المنحنى.',
      'صيغة الحساب: $\\int_a^b f(x)\\,dx = F(b) - F(a)$ حيث $F\' = f$.',
      '$\\int_1^e \\frac{1}{x}\\,dx = 1$ و $\\int_0^1 e^x\\,dx = e - 1$، وشال: $\\int_a^c + \\int_c^b = \\int_a^b$.'
    ]
  },

  // ======================= WORLD 4: GRAND SYNTHESIS & IBP =======================
  {
    id: 4,
    title: 'المستوى $4$: قلعة البكالوريا الكبرى',
    shortTitle: 'قلعة $\\text{2BAC}$ الكبرى',
    badge: 'التوليفة 4',
    desc: 'التحدي الختامي: حل المعادلات، المكاملة بالأجزاء (**ALPES**)، وحساب المساحات المحصورة بين المنحنيات!',
    theme: {
      skyTop: '#0a0f1f',
      skyBottom: '#1e1b38',
      groundFill: '#1e293b',
      groundTop: '#e879f9',
      platFill: '#1e1b4b',
      platBorder: '#e879f9',
      accent: '#e879f9',
      curveKind: 'synthesis'
    },
    width: 3180,
    height: 720,
    spawn: { x: 110, y: 550 },
    leftWallLabelAr: 'قلعة التحدي النهائي',
    leftWallLabelMath: '\\text{2BAC PC} \\;\\bullet\\; \\ln \\;\\&\\; e^x \\;\\&\\; \\int',
    platforms: [
      { x: 40, y: 600, w: 1160, h: 120, ground: true },
      { x: 485, y: 440, w: 270, h: 22 },
      { x: 1420, y: 600, w: 620, h: 120, ground: true },
      { x: 1445, y: 365, w: 360, h: 22 },
      { x: 1860, y: 280, w: 130, h: 20, moveAxis: 'x', moveRange: 55, moveSpeed: 1.55 },
      { x: 2340, y: 600, w: 840, h: 120, ground: true }
    ],
    ladders: [
      { x: 1530, topY: 365, bottomY: 600, w: 38 }
    ],
    springs: [
      { x: 425, y: 600, w: 42 }
    ],
    wings: [
      { id: 'w4_1', x: 1755, y: 320 },
      { id: 'w4_2', x: 1995, y: 550 }
    ],
    updrafts: [
      { x: 2110, y: 180, w: 140, h: 440, label: 'تيار النجاح' }
    ],
    rings: [
      { id: 'r4_1', x: 2180, y: 300, label: 'e^{\\ln 3}=3' },
      { id: 'r4_2', x: 2275, y: 240, label: '\\text{ALPES}' }
    ],
    hearts: [
      { id: 'h4_1', x: 1925, y: 236 }
    ],
    areaPillars: [
      { id: 'ab1', x: 1620, y: 515, w: 66, h: 85, tag: 'e^x-x', lit: false, kind: 'between' },
      { id: 'ab2', x: 1695, y: 495, w: 66, h: 105, tag: 'dx', lit: false, kind: 'between' },
      { id: 'ab3', x: 1770, y: 475, w: 66, h: 125, tag: 'e-\\frac{3}{2}', lit: false, kind: 'between' }
    ],
    pillarBannerPrompt: 'امشِ عبر الحيز المحصور بين $e^x$ و $y=x$ لإضاءة المساحة',
    pillarBannerUnlocked: '✓ تم حساب المساحة: $\\int_0^1 (e^x - x)\\,dx = e - \\frac{3}{2}$!',
    questionBlocks: [
      { id: 'qb4_1', x: 255, y: 485, lessonId: 'mix_equations', label: '⇄' },
      { id: 'qb4_2', x: 1630, y: 250, lessonId: 'mix_ibp', label: 'ALPES' },
      { id: 'qb4_3', x: 1900, y: 485, lessonId: 'mix_area_between', label: 'المساحة' }
    ],
    puzzles: [
      {
        id: 'pz4_1',
        kind: 'blocks',
        signX: 990,
        signY: 385,
        signAr: 'حلّ المعادلة اللوغاريتمية:',
        signMath: '\\ln(x - 1) = 0 \\;\\Rightarrow\\; x = ?',
        prompt: 'حل المعادلة: $\\ln(x - 1) = 0$',
        options: [
          { x: 845, y: 480, label: 'x = 1', correct: false, hint: 'لو كان $x = 1$ لصارت $\\ln(0)$ وهذا ممنوع! نريد $x - 1 = 1$.' },
          { x: 955, y: 480, label: 'x = 2', correct: true },
          { x: 1065, y: 480, label: 'x = e', correct: false, hint: '$\\ln(A) = 0$ تعني $A = e^0 = 1$، إذن $x - 1 = 1$!' }
        ],
        bridge: { x: 1200, y: 600, w: 220, h: 24, label: 'جسر المعادلة' },
        successMsg: 'ممتاز! $\\ln(x - 1) = 0 \\iff x - 1 = 1 \\iff x = 2$!'
      },
      {
        id: 'pz4_2',
        kind: 'blocks',
        signX: 2680,
        signY: 385,
        signAr: 'احسب قيمة التكامل التالي:',
        signMath: '\\int_0^{\\ln 3} e^x\\,dx = ?',
        prompt: 'احسب: $\\int_0^{\\ln 3} e^x\\,dx = ?$',
        options: [
          { x: 2530, y: 480, label: '2', correct: true },
          { x: 2645, y: 480, label: '3', correct: false, hint: 'لا تنسَ طرح $e^0 = 1$: الجواب هو $e^{\\ln 3} - e^0$!' },
          { x: 2760, y: 480, label: '\\ln(3)', correct: false, hint: 'أصلية $e^x$ هي $e^x$ نفسها، فعوّض بها: $e^{\\ln 3} - e^0$!' }
        ],
        barrier: { x: 2885, y: 430, w: 24, h: 170, label: 'بوابة البكالوريا' },
        successMsg: 'عبقري! $e^{\\ln 3} - e^0 = 3 - 1 = 2$!'
      }
    ],
    critters: [
      { id: 'c4_1', x: 600, y: 422, minX: 500, maxX: 735, speed: 70, label: '$\\ln(-1)?$' },
      { id: 'c4_2', x: 1710, y: 347, minX: 1620, maxX: 1785, speed: 62, label: '$e^x$ قبل $\\ln$؟' },
      { id: 'c4_3', x: 2430, y: 582, minX: 2365, maxX: 2495, speed: 66, label: '$e^0 = 0?$' }
    ],
    checkpoints: [
      { id: 'cp4_1', x: 1455, y: 600 },
      { id: 'cp4_2', x: 2380, y: 600 }
    ],
    coins: [
      { x: 185, y: 555 }, { x: 530, y: 395 }, { x: 615, y: 395 },
      { x: 700, y: 395 }, { x: 1280, y: 545 }, { x: 1345, y: 545 },
      { x: 1530, y: 470 }, { x: 1685, y: 320 }, { x: 1890, y: 235 },
      { x: 1960, y: 235 }, { x: 2115, y: 360 }, { x: 2180, y: 250 },
      { x: 2235, y: 295 }, { x: 2275, y: 190 }, { x: 2440, y: 545 },
      { x: 2500, y: 545 }
    ],
    castleDoor: { x: 2970, y: 600 },
    flagpole: { x: 3090, y: 600 },
    takeaways: [
      'حل المعادلات بالانتقال العكسي: $\\ln(A)=k \\iff A=e^k$.',
      'المكاملة بالأجزاء: $\\int u\'v = [uv] - \\int uv\'$ بترتيب **ALPES**.',
      'المساحة بين منحنيين: $\\int_a^b |f(x) - g(x)|\\,dx \\cdot \\|\\vec{i}\\|\\cdot\\|\\vec{j}\\|$.'
    ]
  }
];
