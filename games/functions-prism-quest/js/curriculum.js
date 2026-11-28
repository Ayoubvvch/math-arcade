/**
 * Functions Prism Quest — Comprehensive 2BAC PC Curriculum (دراسة الدوال: البنود 1–38)
 * Covers Limites & Continuité (1–22) + Dérivation & Étude Complète des Fonctions (23–38)
 * Strictly aligned with Moroccan National Exam Cadre de Référence (2BAC Sciences Physiques).
 */

window.PRISM_COLORS = {
  red: {
    order: 1,
    tileId: 2,
    color: '#ff304f',
    highlight: '#ffb3bf',
    shortSymbol: 'C^0',
    title: 'الاتصال $C^0$',
    toast: '🔴 تم تفعيل **الاتصال $f \\in \\mathcal{C}^0$**: امتلأت فجوات عدم الاتصال الحمراء وأصبحت صلبة!'
  },
  orange: {
    order: 2,
    tileId: 4,
    color: '#e66a19',
    highlight: '#ffc08a',
    shortSymbol: '\\text{TVI}',
    title: 'الرتابة و TVI',
    toast: '🟠 تم تفعيل **TVI والرتابة**: المنصات البرتقالية $\\nearrow\\searrow$ تتحرك الآن نحو الجذر $\\alpha$!'
  },
  yellow: {
    order: 3,
    tileId: 5,
    color: '#ffd43b',
    highlight: '#fff3a3',
    disappears: true,
    shortSymbol: '\\neq 0',
    title: 'إزالة الشكل الغامض',
    toast: '🟡 تم **إزالة الشكل غير المحدد** ($\\frac{0}{0}$ / المرافق): اختفت الحواجز الصفراء وفتحت المسار!'
  },
  green: {
    order: 4,
    tileId: 6,
    color: '#34c759',
    highlight: '#a8f0b8',
    bounces: true,
    shortSymbol: '+\\infty',
    title: 'مماس عمودي ↑',
    toast: '🟢 تم تفعيل **نصف المماس العمودي $f\'_d = +\\infty$**: الكتل الخضراء تقذفك بقوة للأعلى وتجدد القفز المزدوج!'
  },
  blue: {
    order: 5,
    color: '#0a84ff',
    highlight: '#8dc8ff',
    shortSymbol: 'f^{-1}',
    title: 'التقابل والتماثل',
    toast: '🔵 تم تفعيل **بوابات الدالة العكسية $f^{-1}$**: انتقال وتناظر عبر $y=x$ مع $(f^{-1})\' = \\frac{1}{f\'}$!'
  },
  indigo: {
    order: 6,
    tileId: 7,
    color: '#5856d6',
    highlight: '#b8b7ff',
    crumbles: true,
    shortSymbol: 'f\'\'',
    title: 'التقعر والانعطاف',
    toast: '🟣 تم تفعيل **نقط الانعطاف ($f\'\'=0$)**: الكتل النيلية هشة تنهار بعد $0.3\\text{s}$ عند تغيّر التقعر!'
  },
  violet: {
    order: 7,
    color: '#af52de',
    highlight: '#e4b5fa',
    shortSymbol: '(C_f)',
    title: 'سباق $(C_f)$',
    toast: '🟣 **تحدّي الإنشاء الختامي $(C_f)$**: تبقى $10\\text{s}$ فقط للدخول إلى باب المنحنى!'
  }
};

window.PRISM_NOTEBOOK = {
  limits: [
    {
      title: '1️⃣ مجموعة التعريف $D_f$ والنهايات الاعتيادية والعمليات (البنود $1\\text{–}3$)',
      body: '• **تحديد $D_f$**: المقام $B(x) \\neq 0$، ما داخل الجذر الزوجي $A(x) \\ge 0$، وشرط مركب دالتين.\n• **النهايات الاعتيادية**: $\\lim_{x\\to+\\infty} x^n = +\\infty$، $\\lim_{x\\to-\\infty} x^n$ (حسب زوجية $n$)، $\\lim_{x\\to \\pm\\infty} \\frac{1}{x^n} = 0$، وعند $0^\\pm$ ندرس إشارة $x^n$.\n• عند القسمة $\\frac{L}{0}$ ($L\\neq 0$) يجب **تحديد إشارة $0^+$ أو $0^-$** قبل كتابة $\\pm\\infty$.',
      formula: '$$D_{v\\circ u} = \\{x \\in D_u \\;:\\; u(x) \\in D_v\\} \\qquad\\bullet\\qquad \\lim_{x\\to +\\infty} \\sqrt[n]{x} = +\\infty \\qquad (n \\in \\mathbb{N}^*,\\; n\\ge 2)$$'
    },
    {
      title: '2️⃣ الأشكال غير المحددة الـ $4$ وتقنيات الإزالة (البنود $4\\text{–}8$)',
      body: '• الأشكال غير المحددة هي: $\\frac{0}{0}$، $\\frac{\\infty}{\\infty}$، $\\infty - \\infty$، و $0 \\times \\infty$.\n• **التعميل** عند $x \\to a$ لإظهار $(x-a)$ بالقسمة الإقليدية أو مخطط هورنر (Horner).\n• **الحد ذو أعلى درجة** في الحدوديات والكسور الجذرية يُطبّق **حصراً عند $\\pm\\infty$** (أبداً عند عدد $a$!).\n• **المرافق المربع** لـ $\\sqrt{u}-\\sqrt{v}$، و**المرافق التكعيبي** لإزالة $\\sqrt[3]{u}$.',
      formula: '$$u^3 - v^3 = (u - v)(u^2 + uv + v^2) \\implies \\sqrt[3]{u} - v = \\frac{u - v^3}{(\\sqrt[3]{u})^2 + v\\sqrt[3]{u} + v^2}$$'
    },
    {
      title: '3️⃣ النهايات المثلثية والمركب والحصر والمقاربات (البنود $9\\text{–}12$)',
      body: '• **المثلثيات**: $\\lim_{x\\to 0}\\frac{\\sin(ax)}{x}=a$ و $\\lim_{x\\to 0}\\frac{\\tan x}{x}=1$ و $\\lim_{x\\to 0}\\frac{1-\\cos x}{x^2}=\\frac{1}{2}$ (ومع $x\\to a$ نضع $t=x-a$).\n• **نهاية مركب**: إذا كان $\\lim_{x\\to x_0} u(x)=b$ و $\\lim_{t\\to b} v(t)=L$ فإن $\\lim_{x\\to x_0} v(u(x))=L$.\n• **المقارنة والحصر**: باستعمال $-1 \\le \\sin X \\le 1$ و $-1 \\le \\cos X \\le 1$.\n• **المقاربات**: $\\lim_{x\\to a^\\pm} f(x)=\\pm\\infty \\implies x=a$ عمودي؛ $\\lim_{\\pm\\infty} f=L \\implies y=L$ أفقي؛ $\\lim_{\\pm\\infty}[f(x)-(ax+b)]=0 \\implies y=ax+b$ مائل.',
      formula: '$$\\lim_{x\\to 0} \\frac{\\sin x}{x} = 1 \\qquad\\bullet\\qquad \\lim_{x\\to 0} \\frac{1 - \\cos x}{x^2} = \\frac{1}{2} \\qquad\\bullet\\qquad g(x) \\le f(x) \\le h(x) \\;\\land\\; \\lim g = \\lim h = L \\implies \\lim f = L$$'
    }
  ],

  continuity: [
    {
      title: '1️⃣ الاتصال في نقطة، التمديد بالاتصال، وصورة مجال (البنود $13\\text{–}17$)',
      body: '• **الاتصال في $a$**: التحقق من $a\\in D_f$ ثم $\\lim_{x\\to a} f(x) = f(a)$ (أو $\\lim_{a^+} = \\lim_{a^-} = f(a)$ للدوال المعرفة بأجزاء أو القيمة المطلقة).\n• **التمديد بالاتصال**: إذا كانت $f$ غير معرفة في $a$ و $\\lim_{x\\to a} f(x) = L \\in \\mathbb{R}$، نعرّف $\\tilde{f}(a)=L$.\n• **صورة مجال $f(I)$**: إذا كانت $f$ متصلة وتزايدية قطعا على $[a,b]$ فإن $f([a,b])=[f(a),f(b)]$؛ وإذا كانت تناقصية قطعا تعكس الترتيب: $f(]a,b]) = [f(b), \\lim_{a^+} f[$!',
      formula: '$$\\lim_{x\\to a^+} f(x) = \\lim_{x\\to a^-} f(x) = f(a) \\iff f\\;\\text{متصلة في }a$$'
    },
    {
      title: '2️⃣ مبرهنة القيم الوسيطية (TVI) والوحدانية والتنصيف (البندان $18\\text{–}19$)',
      body: '• **صرامة TVI (البند `1.2.3`)**: يجب **التصريح بأن $f$ متصلة على $[a,b]$** قبل كتابة $f(a)\\cdot f(b) < 0$ (إغفال كلمة «متصلة» يكلّف خصم $0.25$ إلى $0.5$ نقطة في الوطني!).\n• **الوحدانية (البند `1.2.4`)**: نضيف **الرتابة القطعية** على $I$ لنثبت وجود حل **وحيد** $\\alpha \\in ]a,b[$ للمعادلة $f(x)=\\lambda$.\n• **التفرع الثنائي (Dichotomie)**: عند منتصف المجال $c=\\frac{a+b}{2}$ نفحص إشارة $f(a)\\cdot f(c)$؛ بعد $n$ خطوة تصبح سعة التأطير $\\frac{b-a}{2^n}$.',
      formula: '$$\\begin{cases} f\\;\\text{متصلة على }[a,b] \\\\ f\\;\\text{رتيبة قطعاً على }[a,b] \\\\ f(a)\\times f(b) < 0 \\end{cases} \\implies \\exists !\\,\\alpha \\in ]a,b[,\\quad f(\\alpha)=0$$'
    },
    {
      title: '3️⃣ الدالة العكسية $f^{-1}$ والجذر $n$ وتقاطع المحاور (البنود $20\\text{–}22$)',
      body: '• **مبرهنة التقابل**: إذا كانت $f$ **متصلة ورتيبة قطعا** على مجال $I$، فهي تقابل من $I$ نحو $J = f(I)$، وتقبل دالة عكسية $f^{-1}: J \\to I$ لها **نفس رتابة $f$** ومتصلة على $J$.\n• لحل $f^{-1}(x)=y$ نكافئها بـ $x = f(y)$ مع $y \\in I$. المنحنى $(C_{f^{-1}})$ متماثل مع $(C_f)$ بالنسبة للمنصف الأول $(\\Delta): y=x$.\n• **تنبيه مسلك 2BAC PC**: دالة $\\arctan$ **غير مقررة** في الفيزيائية! الدالة العكسية الاعتيادية المقررة هي $\\sqrt[n]{x}$ (لـ $x\\ge 0$) والقوى الجذرية $x^{m/n}=\\sqrt[n]{x^m}$ ($x>0$).\n• التقاطع مع $(Oy)$: $(0, f(0))$ إذا $0\\in D_f$؛ ومع $(Ox)$: حل $f(x)=0$.',
      formula: '$$f^{-1}(x) = y \\iff \\begin{cases} f(y) = x \\\\ y \\in I \\end{cases} \\qquad\\bullet\\qquad x^{\\,r} = \\sqrt[n]{x^m} \\quad (x>0,\\; r=\\frac{m}{n}\\in\\mathbb{Q}^*)$$'
    }
  ],

  derivation: [
    {
      title: '1️⃣ قابلية الاشتقاق في نقطة والمماس والتقريب التآلفي (البندان $23\\text{–}24$)',
      body: '• $f$ قابلة للاشتقاق في $x_0$ إذا قبلت النهاية $\\lim_{x\\to x_0} \\frac{f(x)-f(x_0)}{x-x_0} = f\'(x_0) \\in \\mathbb{R}$.\n• **التأويل الهندسي**: $(C_f)$ يقبل مماساً $(T)$ في النقطة $A(x_0, f(x_0))$ معامله الموجه $f\'(x_0)$.\n• **التقريب التآلفي** بجوار $x_0$: $f(x) \\approx f\'(x_0)(x-x_0) + f(x_0)$.',
      formula: '$$(T):\\; y = f\'(x_0)(x - x_0) + f(x_0) \\qquad\\bullet\\qquad f(x_0 + h) \\approx f(x_0) + h\\,f\'(x_0)$$'
    },
    {
      title: '2️⃣ الاشتقاق على اليمين واليسار وأنصاف المماسات (البند $25$ — صارم!)',
      body: '• إذا وُجد $f\'_d(x_0) \\neq f\'_g(x_0)$ منتهيان $\\implies$ $(C_f)$ غير قابل للاشتقاق في $x_0$ ويقبل **نقطة مزواة (Point anguleux)** عند $A(x_0, f(x_0))$.\n• **حالة النهاية اللامنتهية (معيار انعدام الخصم!)**: يجب تحديد **الجهة + الأعلى/الأسفل** بدقة:\n  - على اليمين ($x\\to x_0^+$): إذا كانت النتيجة $+\\infty$ فنصف مماس عمودي **موجه نحو الأعلى**؛ وإذا $-\\infty$ فموجه **نحو الأسفل**.\n  - على اليسار ($x\\to x_0^-$): علامة $(x-x_0)<0$ تعكس المنحى! لذا $+\\infty$ على اليسار تعطي نصف مماس عمودي **موجه نحو الأسفل**، و $-\\infty$ تعطي **نحو الأعلى**!',
      formula: '$$\\lim_{x\\to x_0^+} \\frac{f(x)-f(x_0)}{x-x_0} = +\\infty \\implies \\text{نصف مماس عمودي } \\uparrow \\qquad|\\qquad \\lim_{x\\to x_0^-} \\frac{f(x)-f(x_0)}{x-x_0} = +\\infty \\implies \\text{نصف مماس عمودي } \\downarrow$$'
    },
    {
      title: '3️⃣ جدول المشتقات، المركب، ومشتقة الدالة العكسية (البنود $26\\text{–}29$)',
      body: '• **قواعد أساسية**: $(u^n)\' = n u\' u^{n-1}$، $(\\sqrt{u})\' = \\frac{u\'}{2\\sqrt{u}}$، $(\\sqrt[n]{u})\' = \\frac{u\'}{n\\sqrt[n]{u^{n-1}}}$ ($u>0$)، $(v\\circ u)\' = u\'\\cdot(v\'\\circ u)$.\n• **مشتقة $f^{-1}$ (البند `1.2.11`)**: لحساب $(f^{-1})\'(y_0)$ حيث $y_0 = f(x_0)$، يجب كتابة **شرطين صريحين**:\n  1) $f$ قابلة للاشتقاق في $x_0$.\n  2) $f\'(x_0) \\neq 0$.\n• **تنبيه 2BAC PC**: مبرهنتا رول (Rolle) و التزايدات المنتهية (TAF) **خارج مقرر الفيزيائية**.',
      formula: '$$(f^{-1})\'(y_0) = \\frac{1}{f\'(x_0)} \\quad (y_0 = f(x_0),\\; f\'(x_0) \\neq 0) \\qquad\\bullet\\qquad (f^{-1})\'(x) = \\frac{1}{f\'(f^{-1}(x))}$$'
    }
  ],

  curve_study: [
    {
      title: '1️⃣ الرتابة، الدالة المساعدة $g(x)$، والقراءة المبيانية (البنود $30\\text{–}32$)',
      body: '• إشارة $f\'(x)$ تحدّد تغيرات $f$ (مع تبيان المجال بدقة).\n• **الدالة المساعدة $g(x)$ (البند `1.2.8`)**: نستنتج إشارة $g(x)$ من جدول تغيراتها بطريقتين:\n  1) **بالمطراف**: إذا كانت القيمة الدنوية $g(x_m)\\ge 0$ فـ $g(x)\\ge 0$ على المجال؛ وإذا القصوى $\\le 0$ فـ $g(x)\\le 0$.\n  2) **بـ TVI وجدول التغيرات**: إذا انعدمت $g$ في $\\alpha$، فإشارتها تقرأ مباشرة قبل $\\alpha$ وبعد $\\alpha$ من أسهم الجدول.\n• **القراءة المبيانية (`1.2.9`, `1.2.10`)**: حل $f(x)=g(x)$ هي أفاصيل تقاطع $(C_f)$ و $(C_g)$، و $f(x)\\le g(x)$ هي المجالات التي يوجد فيها $(C_f)$ تحت $(C_g)$.',
      formula: '$$g\\;\\text{تزايدية و } g(\\alpha)=0 \\implies \\big(x\\le\\alpha \\implies g(x)\\le 0\\big)\\;\\land\\;\\big(x\\ge\\alpha \\implies g(x)\\ge 0\\big)$$'
    },
    {
      title: '2️⃣ المطاريف، إثبات المتفاوتات، والتقعر $f\'\'$ (البنود $33\\text{–}34$)',
      body: '• **المطاريف وإثبات المتفاوتات (`1.2.12`, `1.2.13`)**: ندرس إشارة الفرق $h(x) = f(x) - (ax+b)$ عبر جدول تغيرات $h$ لإثبات متفاوتات مثل $e^x \\ge x + 1$ أو $\\ln(1+x)\\le x$.\n• **التحدب والتقعر ($f\'\'$)**:\n  - $f\'\'(x) \\ge 0$ على $I \\implies$ $(C_f)$ **محدب (Convexe)** (فوق مماساته).\n  - $f\'\'(x) \\le 0$ على $I \\implies$ $(C_f)$ **مقعر (Concave)** (تحت مماساته).\n  - **نقطة الانعطاف**: تنعدم $f\'\'$ في $x_0$ **وتغيّر إشارتها** (أو تنعدم $f\'$ في $x_0$ دون تغيير إشارتها).',
      formula: '$$f\'\'(x_0)=0 \\;\\text{وتغيّر إشارتها} \\implies I\\big(x_0, f(x_0)\\big)\\;\\text{نقطة انعطاف لـ }(C_f)$$'
    },
    {
      title: '3️⃣ شجرة الفروع اللانهائية، التماثل، والإنشاء الهندسي (البنود $35\\text{–}38$)',
      body: '• عندما $\\lim_{x\\to\\pm\\infty} f(x) = \\pm\\infty$، نحسب $\\lim_{x\\to\\pm\\infty} \\frac{f(x)}{x}$:\n  - تساوي $0$ $\\implies$ فرع شلجمي اتجاهه $(Ox)$.\n  - تساوي $\\pm\\infty$ $\\implies$ فرع شلجمي اتجاهه $(Oy)$.\n  - تساوي $a \\neq 0$ $\\implies$ نحسب $\\lim_{\\pm\\infty}[f(x)-ax]$: إذا $=b \\in \\mathbb{R}$ فمقارب مائل $y=ax+b$ (وندروس الوضع النسبي بإشارة $f(x)-(ax+b)$)، وإذا $=\\pm\\infty$ ففرع شلجمي اتجاهه $y=ax$.\n• **عناصر التماثل (`1.2.22`)**: يجب أولاً إثبات شرط الانتماء للمجموعة $\\forall x \\in D_f,\\; (2a-x)\\in D_f$ قبل حساب $f(2a-x)$!',
      formula: '$$(D): x=a\\;\\text{محور تماثل} \\iff f(2a-x)=f(x) \\qquad|\\qquad \\Omega(a,b)\\;\\text{مركز تماثل} \\iff f(2a-x)+f(x)=2b$$'
    }
  ],

  lab_exam: [
    {
      title: '🔬 مختبر التأويلات الهندسية والفروع اللانهائية (تفاعلي)',
      isLab: true
    },
    {
      title: '🚨 أخطر $5$ هفوات تسقط النقط في دراسة الدوال بالوطني (تجنبها!)',
      body: '1️⃣ **في TVI**: نسيان التصريح الصريح «$f$ متصلة على $[a,b]$» قبل $f(a)f(b)<0$.\n2️⃣ **في $(f^{-1})\'$**: التطبيق الآلي لـ $\\frac{1}{f\'(x_0)}$ دون كتابة أن $f$ قابلة للاشتقاق في $x_0$ **وأن $f\'(x_0)\\neq 0$**.\n3️⃣ **في المماس العمودي**: الاكتفاء بـ «نصف مماس عمودي» دون ذكر «موجه نحو الأعلى / الأسفل» (خصوصاً على اليسار حيث الإشارة تنعكس!).\n4️⃣ **في عناصر التماثل ($x=a$ أو $\\Omega(a,b)$)**: إهمال إثبات $\\forall x\\in D_f,\\; 2a-x \\in D_f$.\n5️⃣ **خارج المقرر**: استعمال $\\arctan$ أو مبرهنة رول أو TAF غير المقررة في 2BAC PC.',
      formula: '$$2a-x \\in D_f \\;\\land\\; f\\;\\text{متصلة} \\;\\land\\; f\'(x_0)\\neq 0 \\;\\land\\; f\'\'\\;\\text{تغيّر الإشارة} \\implies 20/20$$'
    }
  ]
};

window.PRISM_LEVEL_CHALLENGES = {
  1: {
    badge: 'التحدي 1 • الاتصال والمقاربات (1–17)',
    diagram: 'continuity_extend',
    prompt: 'لتكن $f(x) = \\frac{x^2 - 9}{x - 3}$ معرفة على $\\mathbb{R}\\setminus\\{3\\}$. هل يمكن تمديد $f$ بالاتصال في $3$، وما قيمة $\\tilde{f}(3)$؟',
    options: [
      'لا، لأن $3 \\notin D_f$ نهائياً',
      'نعم، لأن $\\lim_{x\\to 3} f(x) = \\lim_{x\\to 3} (x+3) = 6 \\in \\mathbb{R}$، فنضع $\\tilde{f}(3) = 6$',
      'نعم، ونضع $\\tilde{f}(3) = 0$',
      'يوجد مقارب عمودي معادلته $x = 3$'
    ],
    correctIndex: 1,
    hint: 'عمّل البسط: $x^2 - 9 = (x-3)(x+3)$ واختزل بـ $(x-3)$ عندما $x\\neq 3$ ثم احسب النهاية!',
    successMsg: 'رائع! التمديد بالاتصال يتطلب وجود نهاية منتهية $L \\in \\mathbb{R}$ عند النقطة المستثناة ($L = 6$).'
  },
  2: {
    badge: 'التحدي 2 • TVI والوحدانية والتنصيف (18–20)',
    diagram: 'tvi_bisection',
    hasSlider: true,
    sliderMin: 1,
    sliderMax: 5,
    sliderDefault: 2,
    sliderLabel: 'عدد خطوات التنصيف n [◀ ▶]:',
    prompt: 'حرّك المنزلق $n$ لمشاهدة تقليص سعة الحصر لـ $\\alpha \\in ]1, 2[$ (تزايدية قطعاً، $f(1)=-2$ و $f(2)=3$).\nما **الشرط الإلزامي** لضمان **وحدانية** الحل $\\alpha$ دون خصم نقط؟',
    options: [
      'يكفي أن يكون $f(1)\\cdot f(2) < 0$ فقط',
      'أن تكون $f$ متصلة على $[1,2]$ **و**رتيبة قطعاً على $[1,2]$ مع $f(1)\\cdot f(2) < 0$',
      'أن يكون $f(1) + f(2) = 0$',
      'أن تكون $f$ زوجية على $\\mathbb{R}$'
    ],
    correctIndex: 1,
    hint: 'TVI وحدها تعطي الوجود فقط؛ للوحدانية في الوطني نحتاج: (1) الاتصال + (2) الرتابة القطعية + (3) $f(a)f(b)<0$.',
    successMsg: 'ممتاز! مع الرتابة القطعية والاتصال: بعد $n$ خطوة سعة الحصر هي $\\frac{2-1}{2^n} = 2^{-n}$.'
  },
  3: {
    badge: 'التحدي 3 • الأشكال غير المحددة والمرافق (4–11)',
    diagram: 'branches_tree',
    prompt: 'احسب النهاية التالية دون خلط تقنية أعلى درجة مع المرافق: $$\\lim_{x\\to +\\infty} \\big(\\sqrt{x^2 + 4x} - x\\big)$$',
    options: [
      '$0$ (بتطبيق أعلى درجة مباشرة!)',
      '$+\\infty$',
      '$2$ (بالضرب في المرافق $\\frac{4x}{\\sqrt{x^2+4x}+x}$ ثم التعميل بـ $x$)',
      '$4$'
    ],
    correctIndex: 2,
    hint: 'هنا لدينا $\\infty - \\infty$؛ المرافق يعطي $\\frac{4x}{\\sqrt{x^2+4x}+x} = \\frac{4}{\\sqrt{1+4/x}+1}$.',
    successMsg: 'بطل! أزلت الشكل $\\infty - \\infty$ بالمرافق وحصلت على $\\frac{4}{1+1} = 2$ (أي مقارب مائل $y=x+2$!).'
  },
  4: {
    badge: 'التحدي 4 • الاشتقاق وأنصاف المماسات (23–28)',
    diagram: 'half_tangents',
    prompt: 'لتكن $f(x) = \\sqrt{x - 2}$ على $[2, +\\infty[$. نجد $\\lim_{x\\to 2^+} \\frac{f(x) - f(2)}{x - 2} = \\lim_{x\\to 2^+} \\frac{1}{\\sqrt{x-2}} = +\\infty$.\nما التأويل الهندسي الدقيق في النقطة $A(2, 0)$؟',
    options: [
      'مماس أفقي موازٍ لمحور الأفاصيل',
      'نصف مماس عمودي على اليمين في $A(2,0)$ **موجّه نحو الأعلى**',
      'نصف مماس عمودي في $A(2,0)$ **موجّه نحو الأسفل**',
      'نقطة انعطاف للمنحنى'
    ],
    correctIndex: 1,
    hint: 'على اليمين $x\\to 2^+$ و النهاية $+\\infty$: الإشارتان $(+)(+)=(+)$ أي صعود للأعلى!',
    successMsg: 'تأويل نموذجي $20/20$! تماماً مثل الكتل الخضراء التي تطلقك عمودياً للأعلى!'
  },
  5: {
    badge: 'التحدي 5 • التقابل، $f^{-1}$ والتماثل (20، 29، 37)',
    diagram: 'inverse_mirror',
    prompt: 'نعلم أن $f(1) = 3$ و $f$ قابلة للاشتقاق في $1$ بحيث $f\'(1) = 4$. ما شروط وقيمة $(f^{-1})\'(3)$؟',
    options: [
      '$(f^{-1})\'(3) = -4$',
      '$(f^{-1})\'(3) = \\frac{1}{3}$',
      'بما أن $f$ قابلة للاشتقاق في $1$ **و $f\'(1) = 4 \\neq 0$**، فإن $(f^{-1})\'(3) = \\frac{1}{f\'(1)} = \\frac{1}{4}$',
      '$(f^{-1})\'(3) = 4$'
    ],
    correctIndex: 2,
    hint: 'يجب أولاً التأكد من شرطين: قابلية الاشتقاق في $x_0=1$ و $f\'(1)\\neq 0$، ثم نطبق $\\frac{1}{f\'(x_0)}$.',
    successMsg: 'رائع! التماثل عبر $y=x$ يقلب الميل من $4$ إلى مقلوبه $\\frac{1}{4}$!'
  },
  6: {
    badge: 'التحدي 6 • الدالة المساعدة $g$ والتقعر $f\'\'$ (30–34)',
    diagram: 'convexity_g',
    prompt: 'نعتبر الدالة الثانية $f\'\'(x) = (x - 2)\\,e^x$ على $\\mathbb{R}$. ماذا يمثّل الأفصول $x_0 = 2$ لمنحنى $(C_f)$؟',
    options: [
      'قيمة قصوى للدالة $f$',
      'مقارباً عمودياً للمنحنى',
      '**نقطة انعطاف** لأن $f\'\'$ تنعدم في $2$ وتغيّر إشارتها (من سالب إلى موجب)',
      'نقطة غير معرفة في $D_f$'
    ],
    correctIndex: 2,
    hint: 'بما أن $e^x > 0$، إشارة $f\'\'(x)$ هي إشارة $(x-2)$: مقعر قبل $2$ ومحدب بعد $2$!',
    successMsg: 'صحيح! عند $x=2$ يتغيّر تقعر المنحنى فتنكسر البلاطة النيلية وتتحول إلى نقطة انعطاف!'
  },
  7: {
    badge: 'التحدي الختامي 7 • شجرة الفروع اللانهائية والإنشاء (35–38)',
    diagram: 'branches_tree',
    hasSlider: true,
    sliderMin: 0,
    sliderMax: 3,
    sliderDefault: 2,
    sliderLabel: 'جرّب نوع الفرع [◀ ▶]:',
    prompt: 'بجوار $+\\infty$، لدينا $\\lim_{x\\to+\\infty} f(x) = +\\infty$ و $\\lim_{x\\to+\\infty}\\frac{f(x)}{x} = 2$ و $\\lim_{x\\to+\\infty}\\big(f(x) - 2x\\big) = -\\infty$.\nما طبيعة الفرع اللانهائي لـ $(C_f)$ بجوار $+\\infty$؟',
    options: [
      'مقارب مائل معادلته $y = 2x$',
      '**فرع شلجمي** اتجاهه المستقيم ذو المعادلة $y = 2x$ (وتحت الميول بعيداً)',
      'فرع شلجمي اتجاهه محور الأفاصيل $(Ox)$',
      'مقارب أفقي $y = 2$'
    ],
    correctIndex: 1,
    hint: '$\\frac{f(x)}{x} \\to a \\neq 0$ يقود لحساب $f(x)-ax$: إن كانت النهاية عدداً $b$ فمقارب مائل، وإن كانت $\\pm\\infty$ ففرع شلجمي اتجاهه $y=ax$!',
    successMsg: '20/20 بامتياز يا بطل! أتممت الطيف الكامل لدراسة الدوال من الصفر حتى إنشاء $(C_f)$!'
  }
};

// ======================= INTERACTIVE CANVAS DIAGRAMS =======================
window.drawPrismMathDiagram = function(canvas, visualType, sliderVal = 2) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#060c1a';
  ctx.fillRect(0, 0, W, H);
  ctx.direction = 'ltr';

  const txt = (str, x, y, color = '#e2e8f0', sz = 11.5, align = 'center', italic = true) => {
    ctx.fillStyle = color;
    ctx.font = `${italic ? 'italic ' : '700 '}${sz}px ${italic ? 'KaTeX_Math' : 'KaTeX_Main'}, Cambria Math, serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  };

  if (visualType === 'branches_tree') {
    const mode = Math.round(sliderVal) % 4;
    const padX = 44, padY = 22;
    const ox = padX + 45, oy = H - padY - 18;
    // Grid & axes
    ctx.strokeStyle = 'rgba(148,163,184,0.14)';
    ctx.lineWidth = 1;
    for (let x = ox; x < W - 20; x += 34) { ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, H - 14); ctx.stroke(); }
    for (let y = oy; y > 16; y -= 28) { ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(W - 20, y); ctx.stroke(); }

    ctx.strokeStyle = 'rgba(248,250,252,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(24, oy); ctx.lineTo(W - 18, oy);
    ctx.moveTo(ox, H - 14); ctx.lineTo(ox, 14);
    ctx.stroke();
    txt('O', ox - 10, oy + 11, '#94a3b8', 11);
    txt('x', W - 24, oy + 12, '#94a3b8', 11);
    txt('y', ox - 12, 20, '#94a3b8', 11);

    const drawCurve = (fn, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let px = ox; px <= W - 28; px += 4) {
        const u = (px - ox) / (W - 28 - ox); // 0..1
        const py = oy - fn(u) * (oy - 26);
        if (px === ox) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };

    if (mode === 0) {
      drawCurve(u => 0.92 * Math.sqrt(u), '#38bdf8');
      txt('f(x)/x → 0  (Parabolic branch // Ox)', W * 0.6, 28, '#7dd3fc', 12, 'center', false);
    } else if (mode === 1) {
      drawCurve(u => Math.min(1, 0.95 * u * u * 1.15), '#34d399');
      txt('f(x)/x → +∞  (Parabolic branch // Oy)', W * 0.6, 28, '#6ee7b7', 12, 'center', false);
    } else if (mode === 2) {
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(W - 28, oy - 0.88 * (oy - 26)); ctx.stroke();
      ctx.setLineDash([]);
      drawCurve(u => 0.88 * u - 0.24 * Math.sqrt(u), '#e879f9');
      txt('f(x)/x → a,  f(x)-ax → -∞  (// y = ax)', W * 0.6, 28, '#f5d0fe', 12, 'center', false);
    } else {
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(ox, oy - 0.16 * (oy - 26)); ctx.lineTo(W - 28, oy - 0.92 * (oy - 26)); ctx.stroke();
      ctx.setLineDash([]);
      drawCurve(u => 0.16 + 0.76 * u + 0.25 * Math.exp(-u * 4.5), '#fb7185');
      txt('lim [f(x)-(ax+b)] = 0  (Oblique Asymptote)', W * 0.6, 28, '#fda4af', 12, 'center', false);
    }
    return;
  }

  // Coordinate frame helper for math diagrams
  const pad = 28;
  let xmin = -0.5, xmax = 4.5, ymin = -0.8, ymax = 3.5;
  if (visualType === 'continuity_extend') { xmin = -0.4; xmax = 4.6; ymin = -0.5; ymax = 7.5; }
  else if (visualType === 'tvi_bisection') { xmin = 0.7; xmax = 2.3; ymin = -2.4; ymax = 3.4; }
  else if (visualType === 'half_tangents') { xmin = 1.2; xmax = 4.5; ymin = -0.4; ymax = 2.2; }
  else if (visualType === 'inverse_mirror') { xmin = -0.3; xmax = 3.8; ymin = -0.3; ymax = 3.8; }
  else if (visualType === 'convexity_g') { xmin = -0.5; xmax = 4.2; ymin = -1.2; ymax = 3.6; }

  const toX = x => pad + ((x - xmin) / (xmax - xmin)) * (W - pad * 2);
  const toY = y => H - pad - ((y - ymin) / (ymax - ymin)) * (H - pad * 2);

  // Subtle grid
  ctx.strokeStyle = 'rgba(148,163,184,0.12)';
  ctx.lineWidth = 1;
  for (let gx = Math.ceil(xmin); gx <= Math.floor(xmax); gx++) {
    ctx.beginPath(); ctx.moveTo(toX(gx), pad * 0.5); ctx.lineTo(toX(gx), H - pad * 0.5); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(248,250,252,0.45)';
  ctx.lineWidth = 1.4;
  if (ymin <= 0 && ymax >= 0) {
    ctx.beginPath(); ctx.moveTo(pad * 0.5, toY(0)); ctx.lineTo(W - pad * 0.5, toY(0)); ctx.stroke();
  }
  if (xmin <= 0 && xmax >= 0) {
    ctx.beginPath(); ctx.moveTo(toX(0), pad * 0.5); ctx.lineTo(toX(0), H - pad * 0.5); ctx.stroke();
  }

  if (visualType === 'continuity_extend') {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(3));
    ctx.lineTo(toX(4), toY(7));
    ctx.stroke();

    ctx.fillStyle = '#060c1a';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(toX(3), toY(6), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(toX(3), toY(6), 3, 0, Math.PI * 2); ctx.fill();

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(148,163,184,0.45)';
    ctx.beginPath();
    ctx.moveTo(toX(3), toY(0)); ctx.lineTo(toX(3), toY(6)); ctx.lineTo(toX(0), toY(6));
    ctx.stroke();
    ctx.setLineDash([]);

    txt('3', toX(3), toY(0) + 12, '#fbbf24', 11, 'center', false);
    txt('6', toX(0) - 10, toY(6), '#34d399', 11, 'center', false);
    txt('f(x) = x + 3  (x ≠ 3)  ⇒  L = 6', W * 0.55, 22, '#bae6fd', 12, 'center', false);
    return;
  }

  if (visualType === 'tvi_bisection') {
    const steps = Math.max(1, Math.min(5, Math.round(sliderVal)));
    const f = x => x * x * x - x - 2; // root ~ 1.521
    let a = 1.0, b = 2.0;
    for (let k = 0; k < steps; k++) {
      const m = (a + b) / 2;
      if (f(a) * f(m) <= 0) b = m;
      else a = m;
    }

    ctx.fillStyle = 'rgba(251,191,36,0.18)';
    ctx.fillRect(toX(a), pad * 0.6, toX(b) - toX(a), H - pad * 1.4);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(toX(a), pad * 0.6, toX(b) - toX(a), H - pad * 1.4);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0.85; x <= 2.15; x += 0.03) {
      if (x === 0.85) ctx.moveTo(toX(x), toY(f(x)));
      else ctx.lineTo(toX(x), toY(f(x)));
    }
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(toX(1.521), toY(0), 5, 0, Math.PI * 2); ctx.fill();
    txt(`α ∈ [${a.toFixed(3)}, ${b.toFixed(3)}]  (w = 1/2^${steps})`, W * 0.5, 20, '#fde68a', 11.5, 'center', false);
    return;
  }

  if (visualType === 'half_tangents') {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let x = 2; x <= 4.3; x += 0.04) {
      const y = Math.sqrt(Math.max(0, x - 2));
      if (x === 2) ctx.moveTo(toX(x), toY(y));
      else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();

    // Vertical up-arrow half-tangent at A(2, 0)
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(toX(2), toY(0));
    ctx.lineTo(toX(2), toY(1.4));
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(toX(2), toY(1.52));
    ctx.lineTo(toX(2) - 5, toY(1.3));
    ctx.lineTo(toX(2) + 5, toY(1.3));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(toX(2), toY(0), 4.5, 0, Math.PI * 2); ctx.fill();
    txt('A(2,0)', toX(2), toY(0) + 14, '#e2e8f0', 11, 'center', false);
    txt("f'_d(2) = +∞  ↑", toX(2) + 75, toY(1.1), '#fde047', 12, 'center', false);
    return;
  }

  if (visualType === 'inverse_mirror') {
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(148,163,184,0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(toX(0), toY(0)); ctx.lineTo(toX(3.5), toY(3.5)); ctx.stroke();
    ctx.setLineDash([]);
    txt('y = x', toX(3.2), toY(3.35), '#cbd5e1', 11);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= 1.85; x += 0.04) {
      const y = x * x;
      if (x === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();

    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let y = 0; y <= 1.85; y += 0.04) {
      const x = y * y;
      if (y === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();

    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(toX(1), toY(1)); ctx.moveTo(toX(1.3), toY(1.69)); ctx.lineTo(toX(1.69), toY(1.3)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(toX(1.3), toY(1.69), 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(toX(1.69), toY(1.3), 4.5, 0, Math.PI * 2); ctx.fill();

    txt('(C_f)', toX(1.75), toY(3.15), '#38bdf8', 12);
    txt('(C_{f⁻¹})', toX(3.05), toY(1.8), '#e879f9', 12);
    return;
  }

  // convexity_g: inflection point at x = 2
  ctx.strokeStyle = '#818cf8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0.2; x <= 3.8; x += 0.05) {
    const d = x - 2;
    const y = 1.2 + 0.38 * d * d * d + 0.35 * d;
    if (x === 0.2) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
  }
  ctx.stroke();

  // Inflection tangent crosses the curve!
  ctx.strokeStyle = '#fbbf24';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(toX(0.5), toY(1.2 + 0.35 * (0.5 - 2)));
  ctx.lineTo(toX(3.5), toY(1.2 + 0.35 * (3.5 - 2)));
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(toX(2), toY(1.2), 5.5, 0, Math.PI * 2); ctx.fill();
  txt('f\'\' < 0 (Concave)', toX(1.0), toY(2.85), '#fda4af', 11, 'center', false);
  txt('f\'\' > 0 (Convexe)', toX(3.15), toY(2.85), '#6ee7b7', 11, 'center', false);
  txt('I(2, f(2))', toX(2), toY(1.2) - 14, '#fde047', 11.5, 'center', false);
};
