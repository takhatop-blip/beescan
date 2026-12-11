/* مقيّم عنوان يوتيوب — قواعد محلية بالكامل، من غير أي API.
   كل قاعدة ليها سبب مكتوب، والسبب بيظهر للمستخدم على الشاشة.
   القواعد اللي مش من يوتيوب مكتوب عليها كده صريح. */
(function (root) {
  'use strict';

  var STOP_FIRST = ['في', 'فى', 'عن', 'من', 'على', 'مع', 'هذا', 'هذه', 'ده', 'دي', 'أن', 'ان', 'إن', 'ثم', 'و'];
  var DEAD = ['رائع', 'مذهل', 'مذهلة', 'أفضل', 'افضل', 'الأفضل', 'خطير', 'جنان', 'مجنون', 'لا يفوتك', 'حصري', 'مثير', 'ممتاز', 'جديد جداً', 'اقوى', 'أقوى', 'لا تصدق', 'صادم', 'مفاجأة'];
  var AR_DIGITS = /[0-9٠-٩]/;
  var AR_NUMWORDS = /(تلات|ثلاث|أربع|اربع|خمس|ست|سبع|تمان|ثمان|تسع|عشر|مية|مئة|ألف|الف)/;

  function words(t) {
    return t.split(/[\s،,\.\!\?؟:;؛\-—–\(\)\[\]"'«»]+/).filter(function (w) { return w.length > 0; });
  }

  function latinRatio(t) {
    var letters = t.replace(/[^A-Za-z\u0600-\u06FF]/g, '');
    if (!letters.length) return 0;
    var latin = t.replace(/[^A-Za-z]/g, '').length;
    return latin / letters.length;
  }

  function analyze(raw) {
    var t = (raw || '').trim().replace(/\s+/g, ' ');
    var out = [];
    var n = t.length;
    var ws = words(t);

    // 1) الطول
    if (n === 0) {
      out.push({ id: 'len', label: 'الطول', status: 'fail', detail: 'مفيش عنوان.', fix: 'اكتب عنوان الفيديو الأول.' });
    } else if (n > 70) {
      out.push({ id: 'len', label: 'الطول', status: 'fail', detail: n + ' حرف — طويل جدًا. يوتيوب بيقطع العنوان في نتائج البحث والموبايل.', fix: 'اختصر لـ60 حرف أو أقل، وسيب التفاصيل للوصف.' });
    } else if (n > 60) {
      out.push({ id: 'len', label: 'الطول', status: 'warn', detail: n + ' حرف — فوق 60، والجزء الأخير غالبًا مش هيبان في البحث.', fix: 'انقل آخر كلمتين للوصف.' });
    } else if (n < 20) {
      out.push({ id: 'len', label: 'الطول', status: 'warn', detail: n + ' حرف — قصير جدًا، مش بيقول للناس الفيديو عن إيه.', fix: 'ضيف فايدة واحدة واضحة.' });
    } else {
      out.push({ id: 'len', label: 'الطول', status: 'ok', detail: n + ' حرف — في المدى اللي بيظهر كامل في البحث.', fix: '' });
    }

    // 2) أول 20 حرف
    var head = t.slice(0, 20);
    var headWords = words(head).filter(function (w) { return w.length >= 4 && STOP_FIRST.indexOf(w) === -1; });
    if (n > 0 && headWords.length === 0) {
      out.push({ id: 'head', label: 'أول 20 حرف', status: 'warn', detail: 'أول 20 حرف (' + head + ') مفيهمش كلمة معنى. على الموبايل ده أول اللي الناس بتشوفه.', fix: 'ابدأ بالكلمة اللي الناس بتدور بيها.' });
    } else {
      out.push({ id: 'head', label: 'أول 20 حرف', status: 'ok', detail: 'أول 20 حرف فيهم كلمة معنى: ' + headWords.slice(0, 3).join('، ') + '.', fix: '' });
    }

    // 3) رقم أو عدد
    if (AR_DIGITS.test(t) || AR_NUMWORDS.test(t)) {
      out.push({ id: 'number', label: 'رقم في العنوان', status: 'ok', detail: 'فيه رقم أو عدد — بيحدد الوعد وبيخلي العنوان محدد.', fix: '' });
    } else {
      out.push({ id: 'number', label: 'رقم في العنوان', status: 'warn', detail: 'مفيش رقم. الأرقام بتخلي الوعد واضح (٣ خطوات، ٥ أخطاء، دقيقتين).', fix: 'ضيف رقم لو المحتوى بيسمح — متزودهوش لو مش حقيقي.' });
    }

    // 4) كلمات ميتة
    var dead = DEAD.filter(function (w) { return t.indexOf(w) !== -1; });
    if (dead.length >= 2) {
      out.push({ id: 'dead', label: 'كلمات ميتة', status: 'fail', detail: 'فيه ' + dead.length + ' كلمة ميتة: ' + dead.join('، ') + '. دي كلمات مش بتضيف معلومة، وبتخلي العنوان شبه ألف عنوان تاني.', fix: 'امسحهم وحط مكانهم فايدة محددة.' });
    } else if (dead.length === 1) {
      out.push({ id: 'dead', label: 'كلمات ميتة', status: 'warn', detail: 'فيه كلمة ميتة: ' + dead[0] + ' — بتاخد مساحة من غير معلومة.', fix: 'استبدلها بحاجة محددة.' });
    } else {
      out.push({ id: 'dead', label: 'كلمات ميتة', status: 'ok', detail: 'مفيش كلمات ميتة من القايمة.', fix: '' });
    }

    // 5) علامات الترقيم المبالغ فيها
    var bangs = (t.match(/[!؟?]/g) || []).length;
    var rep = /([!؟?])\1/.test(t);
    if (rep || bangs >= 3) {
      out.push({ id: 'punct', label: 'علامات الترقيم', status: 'fail', detail: 'علامات تعجب أو استفهام متكررة (' + bangs + ') — دي علامة clickbait، ويوتيوب بيقلل ظهور العناوين اللي بتستخدمها.', fix: 'خلي علامة واحدة بالكتير، أو شيلهم.' });
    } else if (bangs === 2) {
      out.push({ id: 'punct', label: 'علامات الترقيم', status: 'warn', detail: 'علامتين — مش كارثة بس مش محتاجهم.', fix: 'سيب واحدة.' });
    } else {
      out.push({ id: 'punct', label: 'علامات الترقيم', status: 'ok', detail: 'الترقيم هادي.', fix: '' });
    }

    // 6) تطويل أو تكرار حروف
    if (/ـ{2,}/.test(t) || /(.)\1{3,}/.test(t)) {
      out.push({ id: 'stretch', label: 'حروف ممدودة أو مكررة', status: 'fail', detail: 'فيه تطويل (ـــ) أو حرف مكرر أكتر من تلات مرات. صعب يتقري، وبيبان سبام.', fix: 'اكتب الكلمة طبيعي.' });
    } else {
      out.push({ id: 'stretch', label: 'حروف ممدودة أو مكررة', status: 'ok', detail: 'مفيش تطويل ولا تكرار حروف.', fix: '' });
    }

    // 7) تكرار نفس الكلمة
    var seen = {}, dup = [];
    ws.forEach(function (w) {
      var k = w.replace(/[^\u0600-\u06FFA-Za-z0-9]/g, '');
      if (k.length < 3) return;
      seen[k] = (seen[k] || 0) + 1;
      if (seen[k] === 2 && dup.indexOf(k) === -1) dup.push(k);
    });
    if (dup.length) {
      out.push({ id: 'dup', label: 'تكرار كلمة', status: 'warn', detail: 'الكلمة دي اتكررت: ' + dup.join('، ') + '. التكرار بيضيّع مساحة.', fix: 'شيل التكرار.' });
    } else {
      out.push({ id: 'dup', label: 'تكرار كلمة', status: 'ok', detail: 'مفيش كلمة متكررة.', fix: '' });
    }

    // 8) خلط عربي/إنجليزي
    var lr = latinRatio(t);
    if (lr > 0.4) {
      out.push({ id: 'script', label: 'خلط عربي وإنجليزي', status: 'warn', detail: 'أكتر من 40% من حروف العنوان إنجليزي. الجمهور العربي بيدوّر بالعربي.', fix: 'خلي الأساس عربي، وسيب المصطلح الإنجليزي بين قوسين.' });
    } else {
      out.push({ id: 'script', label: 'خلط عربي وإنجليزي', status: 'ok', detail: 'الأساس عربي.', fix: '' });
    }

    // 9) أول كلمة
    var first = (ws[0] || '').replace(/[^\u0600-\u06FFA-Za-z]/g, '');
    if (first && STOP_FIRST.indexOf(first) !== -1) {
      out.push({ id: 'first', label: 'أول كلمة', status: 'warn', detail: 'العنوان بيبدأ بـ«' + first + '» — كلمة وصل مش كلمة بحث.', fix: 'ابدأ بالكلمة اللي الناس بتكتبها في البحث.' });
    } else {
      out.push({ id: 'first', label: 'أول كلمة', status: 'ok', detail: 'العنوان بيبدأ بكلمة معنى.', fix: '' });
    }

    // 10) سؤال أو فايدة
    var question = /^(ازاي|إزاي|ليه|ليه؟|هل|ايه|إيه|ما هو|كيف|لماذا|what|how|why)/i.test(t);
    out.push({
      id: 'intent', label: 'نوع الوعد',
      status: 'ok',
      detail: question ? 'العنوان بيوعد بإجابة سؤال — ده اللي الناس بتدور عليه.' : 'العنوان بيوعد بفايدة أو نتيجة — مقبول لو الفيديو بيسلّمها فعلًا.',
      fix: ''
    });

    var fails = out.filter(function (x) { return x.status === 'fail'; }).length;
    var warns = out.filter(function (x) { return x.status === 'warn'; }).length;
    var score = Math.max(0, 100 - fails * 18 - warns * 8);

    return {
      title: t, length: n, score: score, fails: fails, warns: warns,
      verdict: score >= 85 ? 'ok' : score >= 60 ? 'warn' : 'fail',
      rules: out
    };
  }

  var api = { analyze: analyze, DEAD: DEAD, STOP_FIRST: STOP_FIRST };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TitleScore = api;
})(typeof window !== 'undefined' ? window : this);
