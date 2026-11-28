/**
 * مغامرة المتتاليات العددية من الصفر — المنهجية الرسمية الكاملة 2BAC PC (البنود 39 إلى 50)
 * 100% KaTeX Mathematical Typesetting & Zero-Deduction National Exam Rigor
 */

window.QUEST_LESSONS = {
  // ======================= LEVEL 1: 39–41 (الترجع، المحدودية، الرتابة) =======================
  seq_induction: {
    id: 'seq_induction',
    stepLabel: 'البند 39 • خطوة 1 / 3',
    title: 'ما هو البرهان بالترجع؟ (سلسلة الدومينو $P(n) \\implies P(n+1)$)',
    body: 'عندما يُطلب منك إثبات خاصية $P(n)$ لكل $n \\ge n_0$ (مثلاً $1 \\le u_n \\le 3$)، لا يكفي أبداً حساب $u_0$ و $u_1$! نستعمل **البرهان بالترجع** بصياغته الرسمية ذات المراحل الثلاث الإلزامية في الامتحان الوطني:\n1) **التحقق البدئي**: نتحقق من صحة العبارة من أجل أول رتبة $n = n_0$.\n2) **افتراض الترجع والوراثة**: «ليكن $n \\ge n_0$ عدداً صحيحاً طبيعياً ثابتاً؛ نفترض أن $P(n)$ صحيحة ونبيّن أن $P(n+1)$ صحيحة».\n3) **الاستنتاج**: «حسب مبدأ الترجع، فإن $\\forall n \\ge n_0,\\; P(n)$ صحيحة».',
    formula: '$$P(n_0)\\;\\text{صحيحة} \\quad\\land\\quad \\big(\\forall n\\ge n_0,\\; P(n)\\implies P(n+1)\\big) \\\\[4pt] \\Longrightarrow \\quad \\forall n \\ge n_0,\\; P(n)$$',
    example: 'تنبيه الوطني: إغفال كتابة «ليكن $n \\ge n_0$» أو نسيان جملة الاستنتاج بالمكمّم $\\forall n \\ge n_0$ قد يكلّفك خصم $0.25$ نقطة!',
    visualType: 'domino_induction',
    caption: 'مبدأ الترجع يشبه أحجار الدومينو: دفع الحجر الأول $P(n_0)$ يضمن سقوط كل الأحجار $P(n+1)$'
  },

  seq_bounds: {
    id: 'seq_bounds',
    stepLabel: 'البند 40 • خطوة 2 / 3',
    title: 'المتتالية المكبورة، المصغورة، والمحدودة ($m \\le u_n \\le M$)',
    body: 'نقول عن المتتالية $(u_n)_{n\\ge n_0}$ إنها:\n• **مكبورة بالعدد $M$**: إذا كان $\\forall n \\ge n_0,\\; u_n \\le M$ (حيث $M$ عدد ثابت مستقل عن $n$!).\n• **مصغورة بالعدد $m$**: إذا كان $\\forall n \\ge n_0,\\; u_n \\ge m$.\n• **محدودة (Bornée)**: إذا كانت مكبورة ومصغورة في آنٍ واحد: $m \\le u_n \\le M$.\n⚠️ **حذارِ من فخ مشهور**: كون المتتالية محدودة **لا يعني بالضرورة أنها متقاربة**!',
    formula: '$$\\forall n \\ge n_0,\\quad m \\le u_n \\le M \\iff (u_n)\\;\\text{محدودة}$$',
    example: 'المثال المضاد الأشهر: $u_n = (-1)^n$ محصورة بين $-1$ و $1$ (محدودة)، لكنها تتأرجح بين $1$ و $-1$ فلا تقبل أي نهاية!',
    visualType: 'bounded_corridor',
    caption: 'حدود $(u_n)$ محبوسة دائماً بين السقف $y = M$ والأرضية $y = m$'
  },

  seq_monotone: {
    id: 'seq_monotone',
    stepLabel: 'البند 41 • خطوة 3 / 3',
    title: 'رتابة متتالية: إشارة الفرق $u_{n+1} - u_n$ أو $f(x) - x$',
    body: 'لدراسة رتابة $(u_n)$ ندرس **إشارة الفرق $u_{n+1} - u_n$** لكل $n \\ge n_0$:\n• إذا كان $u_{n+1} - u_n \\ge 0$ $\\implies$ $(u_n)$ **تزايدية**.\n• إذا كان $u_{n+1} - u_n \\le 0$ $\\implies$ $(u_n)$ **تناقصية**.\n💡 **الربط بالدالة في $u_{n+1} = f(u_n)$**: بما أن $u_{n+1} - u_n = f(u_n) - u_n$، فإذا كان $(C_f)$ تحت المستقيم $y=x$ على المجال $I$ (أي $f(x) \\le x$) وبما أن $\\forall n,\\; u_n \\in I$، فإن $u_{n+1} - u_n \\le 0$ مباشرة!',
    formula: '$$u_{n+1} - u_n \\ge 0 \\iff (u_n)\\;\\nearrow \\qquad\\bullet\\qquad u_{n+1} - u_n \\le 0 \\iff (u_n)\\;\\searrow$$',
    example: 'تحذير: لا تقسم أبداً $\\frac{u_{n+1}}{u_n}$ لمقارنتها بـ $1$ إلا إذا برهنت أولاً أن $\\forall n,\\; u_n > 0$ قطعاً!',
    visualType: 'fx_minus_x',
    caption: 'عندما يقع $(C_f)$ تحت المستقيم $y = x$ يكون $f(x) - x \\le 0$ فتكون المتتالية تناقصية'
  },

  // ======================= LEVEL 2: 42–44 (الحسابية، الهندسية، المساعدة) =======================
  seq_arith: {
    id: 'seq_arith',
    stepLabel: 'البند 42 • خطوة 1 / 3',
    title: 'المتتالية الحسابية ومجموع حدودها (احذر عدد الحدود!)',
    body: 'تكون $(u_n)$ **حسابية أساسها $r$** إذا كان الفرق بين كل حد وسابقه ثابتاً: $\\forall n \\ge n_0,\\; u_{n+1} - u_n = r$.\n• **صيغة الحد العام** انطلاقاً من أي رتبة $p$: $u_n = u_p + (n - p)r$.\n• **مجموع حدود متتابعة** من $u_p$ إلى $u_n$:\n  عدد الحدود هو دائماً **$(n - p + 1)$**! مثلاً من $u_0$ إلى $u_n$ يوجد $(n + 1)$ حداً!',
    formula: '$$u_n = u_p + (n - p)r \\\\[4pt] S = u_p + \\dots + u_n = \\frac{(n - p + 1)(u_p + u_n)}{2}$$',
    example: 'مثال: إذا كان $u_1 = 5$ و $r = 3$ فإن $u_n = 5 + (n - 1)\\times 3 = 3n + 2$. ومن $u_2$ إلى $u_{10}$ يوجد $10 - 2 + 1 = 9$ حدود.',
    visualType: 'arith_vs_geo',
    caption: 'الحسابية تصعد بدرجات ثابتة $+r$، بينما الهندسية تقفز بالضرب $\\times q$'
  },

  seq_geo: {
    id: 'seq_geo',
    stepLabel: 'البند 43 • خطوة 2 / 3',
    title: 'المتتالية الهندسية ومجموع حدودها ($q \\neq 1$)',
    body: 'تكون $(v_n)$ **هندسية أساسها $q$** إذا كان $\\forall n \\ge n_0,\\; v_{n+1} = q \\cdot v_n$ (تجنب القسمة $\\frac{v_{n+1}}{v_n}$ إن لم تتأكد أن $v_n \\neq 0$!).\n• **صيغة الحد العام** انطلاقاً من أي رتبة $p$: $v_n = v_p \\cdot q^{n - p}$ (حالة $p=0$: $v_n = v_0 q^n$).\n• **مجموع الحدود** من $v_p$ إلى $v_n$ (لما $q \\neq 1$): الحد الأول في المجموع مضروباً في $\\frac{1 - q^{\\text{عدد الحدود}}}{1 - q}$.',
    formula: '$$v_n = v_p \\cdot q^{n - p} \\\\[4pt] S = v_p + \\dots + v_n = v_p \\cdot \\frac{1 - q^{n - p + 1}}{1 - q} \\quad (q \\neq 1)$$',
    example: 'مثال كلاسيكي: $1 + q + q^2 + \\dots + q^n = \\frac{1 - q^{n+1}}{1 - q}$ لأن عدد الحدود من $k=0$ إلى $n$ هو $n + 1$!',
    visualType: 'arith_vs_geo',
    caption: 'قوة المتتالية الهندسية $v_n = v_0 q^n$ مقارنة بالنمو الخطي'
  },

  seq_aux: {
    id: 'seq_aux',
    stepLabel: 'البند 44 (1.1.1) • خطوة 3 / 3',
    title: 'المتتالية المساعدة $v_n$ للتآلفية والمتخاطة',
    body: 'المتتاليات التآلفية $u_{n+1} = a u_n + b$ أو المتخاطة $u_{n+1} = \\frac{a u_n + b}{c u_n + d}$ ليست حسابية ولا هندسية! لذلك يعطيك التمرين **متتالية مساعدة $(v_n)$** لتحويلها:\n1) احسب $v_{n+1}$ بدلالة $u_{n+1}$، ثم عوّض وبسّط حتى تظهر $v_n$ وحدها ($v_{n+1} = q v_n$ أو $v_{n+1} = v_n + r$).\n2) احسب حدها الأول $v_0$ واكتب $v_n$ بدلالة $n$.\n3) **اعكس العلاقة** لتستخرج $u_n$ بدلالة $v_n$ ثم بدلالة $n$!',
    formula: '$$v_n = \\frac{u_n - \\alpha}{u_n - \\beta} \\implies u_n = \\frac{\\alpha - \\beta v_n}{1 - v_n}$$',
    example: 'مثال تآلفي: $u_{n+1} = \\frac{1}{3}u_n + 4$ مع $v_n = u_n - 6 \\implies v_{n+1} = \\frac{1}{3}(u_n - 6) = \\frac{1}{3}v_n$، ومنه $u_n = 6 + v_0\\left(\\frac{1}{3}\\right)^n$.',
    visualType: 'aux_bridge',
    caption: 'جسر المتتالية المساعدة: نحوّل $u_n$ المعقدة إلى $v_n$ البسيطة ثم نعود لصيغة $u_n$'
  },

  // ======================= LEVEL 3: 45–47 (النهايات، التقارب الرتيب، الدركيين) =======================
  seq_q_limits: {
    id: 'seq_q_limits',
    stepLabel: 'البند 45 (1.1.2) • خطوة 1 / 3',
    title: 'نهايات المتتاليات المرجعية وحالات $q^n$ الأربع',
    body: 'عند $n \\to +\\infty$، احفظ النهايات المرجعية وحالات $q^n$ الأربع بدقة تامة:\n• لكل $r \\in \\mathbb{Q}_+^*$: $\\lim n^r = +\\infty$ (مثل $n, n^2, \\sqrt{n}$) و $\\lim \\frac{1}{n^r} = 0$.\n• **حالات المتتالية الهندسية $q^n$ الأربع**:\n  1) $q > 1 \\implies \\lim q^n = +\\infty$\n  2) $q = 1 \\implies \\lim q^n = 1$\n  3) **$-1 < q < 1 \\implies \\lim q^n = 0$** (الأكثر استعمالاً في الوطني!)\n  4) $q \\le -1 \\implies$ ليس لها نهاية.',
    formula: '$$-1 < q < 1 \\implies \\lim_{n\\to+\\infty} q^n = 0 \\qquad\\bullet\\qquad q > 1 \\implies \\lim_{n\\to+\\infty} q^n = +\\infty$$',
    example: 'انتبه للتبرير في ورقة التحرير: اكتب دائماً «بما أن $-1 < \\frac{2}{5} < 1$ فإن $\\lim_{n\\to+\\infty}\\left(\\frac{2}{5}\\right)^n = 0$»!',
    visualType: 'qn_regimes',
    caption: 'سلوك $q^n$: تتلاشى نحو $0$ عندما $|q| < 1$ وتنفجر نحو $+\\infty$ عندما $q > 1$'
  },

  seq_mono_conv: {
    id: 'seq_mono_conv',
    stepLabel: 'البند 46 • خطوة 2 / 3',
    title: 'مبرهنتا التقارب الرتيب (كيف نثبت وجود النهاية قبل حسابها!)',
    body: 'في المتتاليات الترجعية لا نعرف صيغة $u_n$ بدلالة $n$، فنثبت **أنها متقاربة أولاً** باستعمال إحدى المبرهنتين:\n• كل متتالية **تزايدية ومكبورة** هي متتالية **متقاربة**.\n• كل متتالية **تناقصية ومصغورة** هي متتالية **متقاربة**.\n⚠️ ملاحظة مهمة: إذا كانت $(u_n)$ تزايدية ومكبورة بـ $5$، فهذا يثبت أنها تقبل نهاية $L \\le 5$، لكن النهاية $L$ ليست بالضرورة $5$ (قد تكون $3$ مثلاً)!',
    formula: '$$\\big((u_n)\\nearrow \\;\\land\\; u_n \\le M\\big) \\implies (u_n)\\;\\text{متقاربة} \\\\[4pt] \\big((u_n)\\searrow \\;\\land\\; u_n \\ge m\\big) \\implies (u_n)\\;\\text{متقاربة}$$',
    example: 'في التحرير الرسمي: «بما أن $(u_n)$ تناقصية ومصغورة بالعدد $1$، فإنها متقاربة». جملة واحدة تمنحك النقطة الكاملة!',
    visualType: 'monotone_ceiling',
    caption: 'متتالية تزايدية ومكبورة بـ $M=4$، فتتقارب حتماً نحو نهاية $L \\le 4$'
  },

  seq_squeeze: {
    id: 'seq_squeeze',
    stepLabel: 'البند 47 (1.1.2) • خطوة 3 / 3',
    title: 'مصاديق التقارب ومبرهنة الدركيين ($v_n \\le u_n \\le w_n$)',
    body: 'عندما نحصر متتالية $(u_n)$ بين متتاليتين معروفتي النهاية:\n1) **مبرهنة الدركيين**: إذا كان $v_n \\le u_n \\le w_n$ ابتداءً من رتبة معينة، وكان $\\lim v_n = \\lim w_n = L$، فإن $\\lim u_n = L$.\n2) **صيغة القيمة المطلقة**: إذا كان $|u_n - L| \\le v_n$ مع $\\lim v_n = 0$، فإن $\\lim u_n = L$.\n3) **المقارنة عند اللانهاية**: إذا كان $u_n \\ge v_n$ و $\\lim v_n = +\\infty$ فإن $\\lim u_n = +\\infty$.',
    formula: '$$v_n \\le u_n \\le w_n \\;\\land\\; \\lim v_n = \\lim w_n = L \\implies \\lim_{n\\to+\\infty} u_n = L$$',
    example: 'مثال كلاسيكي: لحساب نهاية $u_n = 2 + \\frac{(-1)^n}{n+1}$ نلاحظ أن $|u_n - 2| = \\frac{1}{n+1} \\to 0$، إذن $\\lim u_n = 2$.',
    visualType: 'squeeze_corridor',
    caption: 'الدركيان $v_n$ و $w_n$ يضيقان الخناق على $u_n$ ويجبرانها على التوجه نحو $L = 2$'
  },

  // ======================= LEVEL 4: 48–50 (مركب متتالية ودالة، النقطة الصامدة، النمذجة) =======================
  seq_comp: {
    id: 'seq_comp',
    stepLabel: 'البند 48 (1.1.3) • خطوة 1 / 3',
    title: 'نهاية مركب متتالية ودالة متصلة $v_n = f(u_n)$',
    body: 'إذا كانت المتتالية $(u_n)$ تؤول إلى نهاية $\\ell$ (عدد حقيقي أو $\\pm\\infty$)، وكانت الدالة $f$ **متصلة في $\\ell$** (أو لها نهاية عند $\\ell$)، فإن نهاية $v_n = f(u_n)$ هي $f(\\ell)$!\n• تذكّر ذكر **شرط الاتصال** في ورقة التحرير عندما تكون $\\ell \\in \\mathbb{R}$.',
    formula: '$$\\lim_{n\\to+\\infty} u_n = \\ell \\;\\land\\; f\\;\\text{متصلة في }\\ell \\implies \\lim_{n\\to+\\infty} f(u_n) = f(\\ell)$$',
    example: 'مثال: إذا كان $\\lim u_n = 4$ فإن $\\lim \\sqrt{u_n + 5} = \\sqrt{4 + 5} = 3$ لأن $x \\mapsto \\sqrt{x+5}$ متصلة في $4$.',
    visualType: 'cobweb_fixed',
    caption: 'الاتصال يسمح بإدخال النهاية داخل الدالة بأمان: $\\lim f(u_n) = f(\\lim u_n)$'
  },

  seq_fixed_point: {
    id: 'seq_fixed_point',
    stepLabel: 'البند 49 (1.1.4) • خطوة 2 / 3',
    title: 'المتتالية $u_{n+1} = f(u_n)$ والشروط الـ $5$ الإلزامية في الوطني!',
    body: 'هذا هو السؤال الختامي الأشهر في الامتحان الوطني! **إياك أن تكتب $f(L)=L$ مباشرة دون ذكر الشروط الخمسة كاملة**:\n1) الدالة $f$ **متصلة** على المجال المغلق $I$.\n2) **$f(I) \\subset I$** (صورة المجال محتواة في نفسه).\n3) الحد الأول **$u_0 \\in I$**.\n4) المتتالية $(u_n)$ **متقاربة**.\n5) إذن نهايتها $L$ تحقق **$L \\in I$** و **$f(L) = L$**!',
    formula: '$$\\begin{cases} f\\;\\text{متصلة على }I \\;\\land\\; f(I)\\subset I \\\\ u_0 \\in I \\;\\land\\; (u_n)\\;\\text{متقاربة} \\end{cases} \\implies \\begin{cases} L \\in I \\\\ f(L) = L \\end{cases}$$',
    example: 'ملاحظة ذهبية: شرط $L \\in I$ حاسم جداً لأنه إذا أعطت المعادلة $f(x)=x$ حلّين (مثلاً $-1$ و $3$) وكان $I=[1,3]$، نحتفظ بـ $L=3$ ونقصي $-1$!',
    visualType: 'cobweb_fixed',
    caption: 'المبيان العنكبوتي: الدرج ينطلق من $u_0$ بين $(C_f)$ و $y=x$ ليتقارب نحو النقطة الصامدة $f(L)=L$'
  },

  seq_modeling: {
    id: 'seq_modeling',
    stepLabel: 'البند 50 (1.1.5) • خطوة 3 / 3',
    title: 'الهيكل الكامل لتمرين المتتاليات في الامتحان الوطني + النمذجة',
    body: 'أغلب تمارين الوطني تتبع سلسلة مترابطة؛ كل سؤال يخدم الذي بعده:\n• **الخطوة 1 (الترجع)**: برهن أن $\\forall n \\in \\mathbb{N},\\; a \\le u_n \\le b$ (تستعمل رتابة $f$ على $[a,b]$).\n• **الخطوة 2 (الرتابة)**: استنتج رتابة $(u_n)$ من إشارة $f(x) - x$ على $[a,b]$.\n• **الخطوة 3 (التقارب)**: استنتج أن $(u_n)$ متقاربة (تزايدية ومكبورة بـ $b$ أو تناقصية ومصغورة بـ $a$).\n• **الخطوة 4 (النهاية)**: طبّق الشروط الـ $5$ وحلّ $f(L)=L$ في المجال $[a,b]$!',
    formula: '$$\\text{الترجع } (u_n \\in I) \\longrightarrow \\text{الرتابة } (f(x)-x) \\longrightarrow \\text{التقارب الرتيب} \\longrightarrow f(L)=L$$',
    example: 'في مسائل النمذجة (تطور السكان، الفائدة المركبة، التبريد): ترجم الزيادة بنسبة $p\\%$ إلى ضرب في $(1 + \\frac{p}{100})$ ثم حوّلها لمتتالية تآلفية!',
    visualType: 'aux_bridge',
    caption: 'الخيط الناظم لتمرين المتتاليات في الامتحان الوطني ($3$ إلى $4$ نقط مضمونة!)'
  }
};

// ======================= NOTEBOOK (دفتر المتتاليات المرجعي — 39..50) =======================
window.QUEST_NOTEBOOK = {
  foundations: [
    {
      title: '1️⃣ الصياغة الرسمية للبرهان بالترجع (البند $39$)',
      body: 'لإثبات صحة خاصية $P(n)$ لكل $n \\ge n_0$ دون أي خصم في النقط:\n• **التحقق**: من أجل $n = n_0$ لدينا ... إذن $P(n_0)$ صحيحة.\n• **الافتراض والبرهان**: ليكن $n \\ge n_0$؛ نفترض أن $P(n)$ صحيحة ونبيّن أن $P(n+1)$ صحيحة.\n• **الاستنتاج**: حسب مبدأ الترجع، $\\forall n \\ge n_0,\\; P(n)$.',
      formula: '$$P(n_0) \\;\\land\\; \\big(\\forall n\\ge n_0,\\; P(n)\\implies P(n+1)\\big) \\implies \\forall n\\ge n_0,\\; P(n)$$'
    },
    {
      title: '2️⃣ المحدودية والرتابة (البندان $40$ و $41$)',
      body: '• **مكبورة بـ $M$**: $u_n \\le M$ | **مصغورة بـ $m$**: $u_n \\ge m$ | **محدودة**: $m \\le u_n \\le M$.\n• **الرتابة**: ندرس دائماً إشارة الفرق $u_{n+1} - u_n$. في حالة $u_{n+1}=f(u_n)$ مع $u_n \\in I$: إشارة $u_{n+1}-u_n$ هي إشارة $f(x)-x$ على $I$.',
      formula: '$$f(x) \\ge x \\;\\text{على }I \\implies u_{n+1} - u_n \\ge 0 \\qquad\\bullet\\qquad f(x) \\le x \\;\\text{على }I \\implies u_{n+1} - u_n \\le 0$$'
    }
  ],

  prog_aux: [
    {
      title: '1️⃣ المتتالية الحسابية والهندسية (البندان $42$ و $43$)',
      body: '• **عدد الحدود** من $u_p$ إلى $u_n$ هو دائماً **$(n - p + 1)$**.\n• لا تنسَ في المجموع الهندسي التحقق من أن $q \\neq 1$!',
      formula: '$$\\text{حسابية: } u_n = u_p + (n-p)r,\\quad S = \\frac{(n-p+1)(u_p+u_n)}{2} \\\\[6pt] \\text{هندسية: } v_n = v_p\\cdot q^{n-p},\\quad S = v_p\\frac{1 - q^{n-p+1}}{1 - q}\\;(q\\neq 1)$$'
    },
    {
      title: '2️⃣ المتتالية المساعدة للتآلفية والمتخاطة (البند $44$ — $1.1.1$)',
      body: '• **التآلفية** $u_{n+1} = a u_n + b$ ($a \\neq 1$): نضع $v_n = u_n - \\alpha$ حيث $\\alpha = a\\alpha + b$ فتكون $(v_n)$ هندسية أساسها $a$.\n• **المتخاطة** $u_{n+1} = \\frac{au_n+b}{cu_n+d}$:\n  - إذا للمعادلة $f(x)=x$ حلّان $\\alpha \\neq \\beta$: $v_n = \\frac{u_n - \\alpha}{u_n - \\beta}$ هندسية.\n  - إذا لها حل وحيد $\\alpha$: $v_n = \\frac{1}{u_n - \\alpha}$ حسابية.',
      formula: '$$v_n\\;\\text{بدلالة }n \\;\\longrightarrow\\; \\text{عزل }u_n\\;\\text{بدلالة }v_n \\;\\longrightarrow\\; u_n\\;\\text{بدلالة }n \\;\\longrightarrow\\; \\lim u_n$$'
    }
  ],

  limits: [
    {
      title: '1️⃣ النهايات المرجعية وحالات $q^n$ (البند $45$ — $1.1.2$)',
      body: '• لكل $r \\in \\mathbb{Q}_+^*$: $\\lim n^r = +\\infty$ و $\\lim \\frac{1}{n^r} = 0$.\n• في الكسور التي تضم $q^n$ (مثل $\\frac{3^n - 2^n}{3^n + 1}$): **عمّل بأكبر أساس $3^n$** للبسط والمقام!',
      formula: '$$q > 1 \\implies q^n \\to +\\infty \\quad|\\quad q=1 \\implies q^n=1 \\quad|\\quad -1<q<1 \\implies q^n \\to 0 \\quad|\\quad q\\le -1:\\;\\text{لا نهاية}$$'
    },
    {
      title: '2️⃣ التقارب الرتيب والدركيان (البندان $46$ و $47$)',
      body: '• تزايدية + مكبورة $\\implies$ متقاربة | تناقصية + مصغورة $\\implies$ متقاربة.\n• الحصر بالدركيين أو بالقيمة المطلقة يحدّد قيمة النهاية $L$ مباشرة دون الحاجة لصيغة $u_n$ الصريحة!',
      formula: '$$v_n \\le u_n \\le w_n \\;\\land\\; \\lim v_n = \\lim w_n = L \\implies \\lim u_n = L \\\\[5pt] |u_n - L| \\le v_n \\;\\land\\; \\lim v_n = 0 \\implies \\lim u_n = L$$'
    }
  ],

  fixed_exam: [
    {
      title: '1️⃣ الشروط الـ $5$ لـ $u_{n+1} = f(u_n)$ (البندان $48$ و $49$)',
      body: 'احفظ هذا القالب الحرفي لورقة الامتحان الوطني:\n«لدينا $f$ متصلة على المجال $I$، و $f(I) \\subset I$، و $u_0 \\in I$، والمتتالية $(u_n)$ متقاربة؛ إذن نهايتها $L$ تنتمي إلى $I$ وتحقق $f(L) = L$».',
      formula: '$$f\\;\\text{متصلة على }I,\\quad f(I)\\subset I,\\quad u_0\\in I,\\quad (u_n)\\;\\text{متقاربة} \\implies L\\in I \\;\\land\\; f(L)=L$$'
    },
    {
      title: '2️⃣ أخطر $4$ أخطاء تُضيّع النقط في الوطني (تجنبها تماماً!)',
      body: '❌ **الخطأ 1**: كتابة $f(L)=L$ قبل إثبات أن $(u_n)$ متقاربة!\n❌ **الخطأ 2**: القول إن عدد حدود $u_0 + \\dots + u_n$ هو $n$ (الصواب: $n + 1$).\n❌ **الخطأ 3**: الظن أن «مكبورة بـ $5$» تعني أن نهايتها تساوي $5$ (الصواب: $L \\le 5$).\n❌ **الخطأ 4**: نسيان إقصاء الحلول الخارجة عن المجال $I$ عند حل $f(x)=x$.',
      formula: '$$\\text{محدودة } \\centernot\\implies \\text{متقاربة} \\qquad\\bullet\\qquad u_n \\le M \\implies L \\le M$$'
    }
  ]
};

// ======================= CASTLE GATE INTERACTIVE PUZZLES =======================
window.GATE_PUZZLES = {
  1: [
    {
      prompt: 'لتكن $(u_n)$ معرفة بـ $u_0 = 1$ و $u_{n+1} = \\sqrt{2u_n + 3}$. برهنّا بالترجع أن $\\forall n \\in \\mathbb{N},\\; 1 \\le u_n \\le 3$.\nبما أن $(C_f)$ يقع **فوق** المستقيم $y = x$ على $[1, 3]$ (أي $f(x) \\ge x$)، ما رتابة $(u_n)$؟',
      options: [
        'تناقصية على $\\mathbb{N}$',
        'تزايدية لأن $\\forall n \\in \\mathbb{N},\\; u_{n+1} - u_n = f(u_n) - u_n \\ge 0$',
        'ثابتة وتساوي $1$',
        'غير محدودة'
      ],
      correctIndex: 1,
      visualType: 'cobweb_fixed',
      hint: 'بما أن $u_n \\in [1, 3]$ وعلى هذا المجال $f(x) \\ge x$، فإن $f(u_n) \\ge u_n$ أي $u_{n+1} - u_n \\ge 0$.',
      successMsg: 'ممتاز! ربطت إشارة $f(x)-x$ على المجال $[1,3]$ بإشارة $u_{n+1}-u_n$ وفق منهجية الوطني!'
    },
    {
      prompt: 'تأمّل المتتالية $w_n = (-1)^n$ لكل $n \\in \\mathbb{N}$. أي عبارة من العبارات التالية صحيحة رياضياً؟',
      options: [
        '$(w_n)$ متقاربة ونهايتها $0$',
        '$(w_n)$ غير محدودة',
        '$(w_n)$ محدودة ($-1 \\le w_n \\le 1$) لكنها غير متقاربة!',
        '$(w_n)$ تزايدية قطعاً'
      ],
      correctIndex: 2,
      visualType: 'bounded_corridor',
      hint: 'تتراوح قيمها بين $1$ (للأعداد الزوجية) و $-1$ (للأعداد الفردية)، فلا تستقر عند عدد وحيد.',
      successMsg: 'رائع! تفاديت فخ «محدودة $\\implies$ متقاربة». بوابة المستوى $1$ مفتوحة!'
    }
  ],

  2: [
    {
      prompt: 'نعتبر المجموع الهندسي التالي لكل $n \\in \\mathbb{N}$: $$S_n = 1 + 2 + 2^2 + \\dots + 2^n$$ ما الصيغة المضبوطة للمجموع $S_n$؟ (انتبه لعدد الحدود!)',
      options: [
        '$2^n - 1$',
        '$2^{n+1} - 1$',
        '$\\frac{1 - 2^n}{2}$',
        '$2n + 1$'
      ],
      correctIndex: 1,
      visualType: 'arith_vs_geo',
      hint: 'من $2^0$ إلى $2^n$ يوجد $(n - 0 + 1) = n + 1$ حداً! إذن $S_n = 1 \\cdot \\frac{1 - 2^{n+1}}{1 - 2} = 2^{n+1} - 1$.',
      successMsg: 'أحسنت! عدد الحدود هو $n+1$ وليس $n$، إذن $S_n = 2^{n+1} - 1$!'
    },
    {
      prompt: 'لتكن $u_0 = 2$ و $u_{n+1} = \\frac{3u_n}{u_n + 3}$، ونضع المتتالية المساعدة $v_n = \\frac{1}{u_n}$.\nوجدنا أن $(v_n)$ حسابية بحيث $v_n = \\frac{1}{2} + \\frac{n}{3} = \\frac{2n + 3}{6}$. ما تعبير $u_n$ بدلالة $n$؟',
      options: [
        '$u_n = \\frac{2n + 3}{6}$',
        '$u_n = \\frac{6}{2n + 3}$',
        '$u_n = 6 - 2n$',
        '$u_n = \\left(\\frac{1}{3}\\right)^n$'
      ],
      correctIndex: 1,
      visualType: 'aux_bridge',
      hint: 'بما أن $v_n = \\frac{1}{u_n}$ فإن $u_n = \\frac{1}{v_n}$، أي مقلوب الكسر $\\frac{2n+3}{6}$!',
      successMsg: 'عبقري! $u_n = \\frac{6}{2n+3}$ ومنه نستنتج فوراً أن $\\lim u_n = 0$!'
    }
  ],

  3: [
    {
      prompt: 'حرّك شريط الرتبة $n$ لمشاهدة المتتالية $(u_n)$ المحصورة بين $v_n = 2 - \\frac{3}{n+1}$ و $w_n = 2 + \\frac{3}{n+1}$.\nحسب مبرهنة الدركيين، ما نهاية $(u_n)$؟',
      options: ['$0$', '$3$', '$2$', '$+\\infty$'],
      correctIndex: 2,
      visualType: 'squeeze_corridor',
      hasRiemannSlider: true,
      hint: 'بما أن $\\lim_{n\\to+\\infty} \\frac{3}{n+1} = 0$، فإن $\\lim v_n = 2$ و $\\lim w_n = 2$!',
      successMsg: 'ممتاز! $\\lim v_n = \\lim w_n = 2 \\implies \\lim u_n = 2$ حسب مبرهنة الدركيين!'
    },
    {
      prompt: 'احسب النهاية التالية عند $n \\to +\\infty$: $$\\lim_{n\\to+\\infty} \\frac{3^n + 4}{5 \\cdot 3^n - 2}$$',
      options: ['$-2$', '$\\frac{1}{5}$', '$+\\infty$', '$0$'],
      correctIndex: 1,
      visualType: 'qn_regimes',
      hint: 'عمّل بأكبر قوة $3^n$ في البسط والمقام: $\\frac{1 + 4(1/3)^n}{5 - 2(1/3)^n}$ وتذكّر أن $(1/3)^n \\to 0$!',
      successMsg: 'رائع! التعميل بالحد المهيمن $3^n$ يعطي فوراً $\\frac{1 + 0}{5 - 0} = \\frac{1}{5}$!'
    }
  ],

  4: [
    {
      prompt: 'حرّك شريط الرتبة $n$ لتتبع الدرج العنكبوتي للمتتالية $u_{n+1} = f(u_n)$.\nأي شرط من الشروط التالية **ضروري وإلزامي** قبل أن يحق لنا كتابة أن النهاية $L$ تحقق $f(L) = L$؟',
      options: [
        'أن تكون $(u_n)$ حسابية',
        'أن تكون $f$ متصلة على المجال المستقر $I$ وأن نثبت أولاً أن $(u_n)$ متقاربة!',
        'يكفي أن تكون $u_0 > 0$',
        'أن تكون $f(0) = 0$'
      ],
      correctIndex: 1,
      visualType: 'cobweb_fixed',
      hasRiemannSlider: true,
      hint: 'المعادلة $f(x)=x$ تعطي المرشحين فقط، ولا تصح $f(L)=L$ إلا بعد إثبات التقارب واتصال $f$ واستقرار المجال $f(I)\\subset I$!',
      successMsg: 'إجابة نموذجية بمعيار انعدام الخصم! الشروط الـ $5$ هي مفتاح السؤال الأخير في الوطني!'
    },
    {
      prompt: 'تحدي التوليفة الختامي: لتكن $v_n = \\frac{u_n - 1}{u_n + 2}$ هندسية بحيث $v_n = -\\frac{1}{2}\\left(\\frac{2}{5}\\right)^n$.\nما نهاية المتتالية $(u_n)$ عند $+\\infty$؟',
      options: ['$\\frac{2}{5}$', '$0$', '$1$', '$-2$'],
      correctIndex: 2,
      visualType: 'aux_bridge',
      hint: 'لدينا $u_n = \\frac{1 + 2v_n}{1 - v_n}$. بما أن $-1 < \\frac{2}{5} < 1$ فإن $\\lim v_n = 0$، عوض $v_n \\to 0$!',
      successMsg: 'تهانينا يا بطل 2BAC PC! $\\lim v_n = 0 \\implies \\lim u_n = \\frac{1+0}{1-0} = 1$!'
    }
  ]
};

// ======================= VISUAL DIAGRAM RENDERER =======================
window.drawLessonDiagram = function(canvas, visualType, sliderVal = 5) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = '#050c17';
  ctx.fillRect(0, 0, W, H);
  ctx.direction = 'ltr';

  const mathText = (expr, x, y, size = 12, color = '#ffffff', align = 'center') => {
    if (window.drawQuestCanvasMath) {
      window.drawQuestCanvasMath(ctx, expr, x, y, size, color, align);
    } else {
      ctx.fillStyle = color;
      ctx.font = `700 ${size}px KaTeX_Main, Cambria Math, serif`;
      ctx.textAlign = align;
      ctx.fillText(expr, x, y);
    }
  };

  if (visualType === 'domino_induction') {
    // Ground line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, H - 34);
    ctx.lineTo(W - 20, H - 34);
    ctx.stroke();

    const labels = ['P(0)', 'P(1)', 'P(2)', 'P(n)', 'P(n+1)'];
    const tilts = [0.42, 0.34, 0.24, 0.14, 0.04];
    for (let i = 0; i < 5; i++) {
      const bx = 46 + i * 56;
      const by = H - 35;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilts[i]);
      ctx.fillStyle = i === 0 ? '#10b981' : i >= 3 ? '#38bdf8' : '#f59e0b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-10, -68, 20, 68);
      ctx.strokeRect(-10, -68, 20, 68);
      ctx.restore();
      mathText(labels[i], bx + 4, H - 17, 11, '#e2e8f0', 'center');
    }
    mathText('P(n) \\Rightarrow P(n+1)', W / 2, 26, 13, '#fde047', 'center');
    return;
  }

  if (visualType === 'aux_bridge') {
    const drawBox = (x, y, w, h, border, fill, math1, math2) => {
      ctx.fillStyle = fill;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 9);
      ctx.fill();
      ctx.stroke();
      mathText(math1, x + w / 2, y + 18, 12, '#ffffff', 'center');
      if (math2) mathText(math2, x + w / 2, y + 37, 11, border, 'center');
    };
    drawBox(16, 38, 86, 52, '#fb7185', 'rgba(244,63,94,0.14)', 'u_{n+1}', 'f(u_n)');
    drawBox(118, 38, 86, 52, '#38bdf8', 'rgba(56,189,248,0.16)', 'v_n', 'v_0 \\cdot q^n');
    drawBox(220, 38, 84, 52, '#34d399', 'rgba(16,185,129,0.16)', 'u_n(n)', '\\lim u_n');
    mathText('\\Rightarrow', 110, 64, 14, '#fde047', 'center');
    mathText('\\Rightarrow', 212, 64, 14, '#fde047', 'center');
    mathText('v_n = u_n - \\alpha \\;\\Rightarrow\\; u_n = v_n + \\alpha', W / 2, 126, 12, '#cbd5e1', 'center');
    return;
  }

  const pad = 26;
  let xmin = -0.3, xmax = 8.5, ymin = -1.6, ymax = 4.4;
  if (visualType === 'fx_minus_x') { xmin = 0; xmax = 3.6; ymin = 0; ymax = 3.6; }
  else if (visualType === 'arith_vs_geo') { xmin = 0; xmax = 5.2; ymin = 0; ymax = 17; }
  else if (visualType === 'qn_regimes') { xmin = 0; xmax = 7.2; ymin = -1.4; ymax = 4.2; }
  else if (visualType === 'monotone_ceiling') { xmin = 0; xmax = 8.2; ymin = 0; ymax = 4.8; }
  else if (visualType === 'squeeze_corridor') { xmin = 0; xmax = 12.5; ymin = 0.2; ymax = 3.8; }
  else if (visualType === 'cobweb_fixed') { xmin = 0; xmax = 3.8; ymin = 0; ymax = 3.8; }

  const toX = x => pad + ((x - xmin) / (xmax - xmin)) * (W - pad * 2);
  const toY = y => H - pad - ((y - ymin) / (ymax - ymin)) * (H - pad * 2);

  // Grid & Axes
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = Math.ceil(xmin); gx <= Math.floor(xmax); gx++) {
    ctx.moveTo(toX(gx), pad * 0.4);
    ctx.lineTo(toX(gx), H - pad * 0.4);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (ymin <= 0 && ymax >= 0) { ctx.moveTo(pad * 0.4, toY(0)); ctx.lineTo(W - pad * 0.4, toY(0)); }
  if (xmin <= 0 && xmax >= 0) { ctx.moveTo(toX(0), pad * 0.4); ctx.lineTo(toX(0), H - pad * 0.4); }
  ctx.stroke();

  const drawDot = (x, y, col = '#38bdf8', r = 4) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(toX(x), toY(y), r, 0, Math.PI * 2);
    ctx.fill();
  };

  if (visualType === 'bounded_corridor') {
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pad * 0.5, toY(3.5)); ctx.lineTo(W - pad * 0.5, toY(3.5));
    ctx.moveTo(pad * 0.5, toY(-1)); ctx.lineTo(W - pad * 0.5, toY(-1));
    ctx.stroke();
    ctx.setLineDash([]);
    mathText('y = M = 3.5', W - 56, toY(3.5) - 9, 11, '#fda4af', 'center');
    mathText('y = m = -1', W - 56, toY(-1) + 11, 11, '#fda4af', 'center');
    for (let n = 0; n <= 8; n++) {
      const un = 2.8 - 2.2 / (n + 1);
      drawDot(n, un, '#34d399', 4.2);
      const wn = n % 2 === 0 ? 1 : -1;
      drawDot(n, wn, '#fbbf24', 3.4);
    }
    mathText('u_n', toX(6.5), toY(2.8), 12, '#34d399', 'center');
    mathText('(-1)^n', toX(6.5), toY(1.3), 11, '#fbbf24', 'center');
  } else if (visualType === 'fx_minus_x') {
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath(); ctx.moveTo(toX(0), toY(0)); ctx.lineTo(toX(3.4), toY(3.4)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const x = (3.4 * i) / 60;
      const y = 0.55 * x + 0.35;
      if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();
    mathText('y = x', toX(2.9), toY(3.15), 11, '#cbd5e1', 'center');
    mathText('y = f(x) \\le x', toX(2.5), toY(1.3), 12, '#38bdf8', 'center');
  } else if (visualType === 'arith_vs_geo') {
    for (let n = 0; n <= 4; n++) {
      drawDot(n, 2 + 2.5 * n, '#38bdf8', 4.2);
      drawDot(n, Math.pow(2, n), '#fbbf24', 4.5);
    }
    mathText('2^n', toX(3.8), toY(14.5), 12, '#fbbf24', 'center');
    mathText('u_0 + nr', toX(4.1), toY(9.5), 12, '#38bdf8', 'center');
  } else if (visualType === 'qn_regimes') {
    for (let n = 0; n <= 7; n++) {
      drawDot(n, Math.pow(0.62, n) * 2.5, '#34d399', 4);
      if (n <= 5) drawDot(n, Math.pow(1.32, n), '#fb7185', 4);
      drawDot(n, Math.pow(-0.68, n) * 1.4, '#38bdf8', 3.4);
    }
    mathText('q > 1 \\Rightarrow +\\infty', toX(3.6), toY(3.6), 11, '#fda4af', 'center');
    mathText('|q| < 1 \\Rightarrow 0', toX(5.2), toY(0.65), 11, '#34d399', 'center');
  } else if (visualType === 'monotone_ceiling') {
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#fb7185';
    ctx.beginPath(); ctx.moveTo(toX(0), toY(4)); ctx.lineTo(toX(8), toY(4)); ctx.stroke();
    ctx.strokeStyle = '#34d399';
    ctx.beginPath(); ctx.moveTo(toX(0), toY(3)); ctx.lineTo(toX(8), toY(3)); ctx.stroke();
    ctx.setLineDash([]);
    for (let n = 0; n <= 8; n++) {
      drawDot(n, 3 - 2.3 / (n + 1), '#fbbf24', 4.2);
    }
    mathText('M = 4', toX(6.8), toY(4.3), 11, '#fda4af', 'center');
    mathText('L = 3 \\le M', toX(6.5), toY(2.55), 11, '#34d399', 'center');
  } else if (visualType === 'squeeze_corridor') {
    const maxN = Math.max(1, Math.min(12, Number(sliderVal) || 6));
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.beginPath(); ctx.moveTo(toX(0), toY(2)); ctx.lineTo(toX(12), toY(2)); ctx.stroke();
    ctx.setLineDash([]);
    for (let n = 0; n <= maxN; n++) {
      const wn = 2 + 1.5 / (n + 1);
      const vn = 2 - 1.5 / (n + 1);
      const un = 2 + (n % 2 === 0 ? 1 : -1) * (1.1 / (n + 1));
      drawDot(n, wn, '#fb7185', 3.4);
      drawDot(n, vn, '#38bdf8', 3.4);
      drawDot(n, un, '#fde047', 4.4);
    }
    mathText(`n = ${maxN} \\;\\Rightarrow\\; L = 2`, W / 2, 18, 12, '#fde047', 'center');
  } else if (visualType === 'cobweb_fixed') {
    const steps = Math.max(1, Math.min(10, Number(sliderVal) || 5));
    const f = x => Math.sqrt(2 * x + 3);
    // y = x
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.beginPath(); ctx.moveTo(toX(0), toY(0)); ctx.lineTo(toX(3.6), toY(3.6)); ctx.stroke();
    ctx.setLineDash([]);
    // y = f(x)
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const x = (3.6 * i) / 60;
      const y = f(x);
      if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();

    // Cobweb staircase u_0 = 0.5 -> L = 3
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    let u = 0.5;
    ctx.moveTo(toX(u), toY(0));
    for (let k = 0; k < steps; k++) {
      const next = f(u);
      ctx.lineTo(toX(u), toY(next));
      ctx.lineTo(toX(next), toY(next));
      u = next;
    }
    ctx.stroke();
    drawDot(3, 3, '#e879f9', 5);
    mathText('f(L) = L = 3', toX(2.4), toY(3.38), 11.5, '#f5d0fe', 'center');
  }
};
