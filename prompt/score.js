/* مقيّم البرومبت — قواعد ثابتة، بدون أي استدعاء موديل أو شبكة.
   يعمل في المتصفح وفي node (module.exports) عشان الاختبار. */
(function (root) {
  'use strict';

  var AR_DIGITS = /[٠-٩]/g;

  function normalize(t) {
    return (t || '')
      .replace(AR_DIGITS, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u064B-\u0652\u0640]/g, '')   // تشكيل وتطويل
      .replace(/[إأآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function words(t) {
    var n = normalize(t);
    return n ? n.split(' ').filter(function (w) { return w.length > 0; }) : [];
  }

  function hasAny(t, list) {
    for (var i = 0; i < list.length; i++) if (t.indexOf(list[i]) !== -1) return list[i];
    return null;
  }

  // فعل أمر/طلب في أول الكلام = مهمة واضحة
  var TASK_VERBS = ['اكتب', 'اكتبلي', 'اكتب لي', 'اعمل', 'اعملي', 'ساعدني', 'حلل', 'لخص', 'اشرح',
    'ترجم', 'راجع', 'صحح', 'اقترح', 'قارن', 'صنف', 'استخرج', 'حول', 'انشئ', 'أنشئ', 'جهز', 'جهزلي',
    'قدم', 'اذكر', 'عدد', 'خطة', 'خطط', 'برمج', 'صمم', 'عدل', 'اختبر', 'قيّم', 'قيم', 'اشرحلي',
    'write', 'create', 'make', 'explain', 'summarize', 'list', 'analyze', 'compare', 'generate'];

  var VAGUE = ['حاجة', 'حاجات', 'شوية', 'كذا', 'اي حاجة', 'أي حاجة', 'حول الموضوع', 'بطريقة حلوة',
    'حلو', 'كويس', 'منيح', 'بشكل عام', 'على مزاجك', 'زي ما تحب', 'براحتك'];

  var FORMAT = ['جدول', 'قائمة', 'نقاط', 'نقط', 'فقرة', 'فقرات', 'باراجراف', 'عنوان', 'عناوين',
    'json', 'csv', 'ماركداون', 'markdown', 'كود', 'سكربت', 'خطوات مرقمة', 'مرقمة', 'مختصر', 'مفصل',
    'كلمة', 'كلمات', 'سطر', 'اسطر', 'أسطر', 'حرف', 'احرف', 'أحرف', 'صفحة', 'صفحات', 'bullet',
    'table', 'list', 'format', 'paragraph', 'words', 'sentences'];

  var CONTEXT = ['انا', 'أنا', 'احنا', 'إحنا', 'جمهوري', 'جمهور', 'عميل', 'عملاء', 'طلاب', 'مبتدئ',
    'مبتدئين', 'خبير', 'شركة', 'مشروع', 'براند', 'قناتي', 'صفحتي', 'مدونتي', 'منتج', 'خدمة',
    'السوق', 'مصر', 'الخليج', 'المغرب', 'السعودية', 'الامارات', 'الإمارات', 'الجمهور المستهدف',
    'لان', 'لأن', 'بسبب', 'الهدف', 'هدفي', 'المشكلة', 'سياق', 'خلفية', 'audience', 'context'];

  var CONSTRAINTS = ['ممنوع', 'بدون', 'من غير', 'لا تستخدم', 'متستخدمش', 'بلاش', 'اقل من', 'أقل من',
    'اكتر من', 'أكتر من', 'علي الاقل', 'على الأقل', 'بحد اقصي', 'بحد أقصى', 'بالعربي', 'بالانجليزي',
    'بالعربية', 'بالإنجليزية', 'بالفصحى', 'بالعامية', 'نبرة', 'اسلوب', 'أسلوب', 'رسمي', 'ودود',
    'مصطلحات', 'لهجة', 'طول', 'كلمات فقط', 'فقط', 'بدون مقدمات', 'بدون شرح', 'avoid', 'do not',
    'tone', 'style', 'only', 'max', 'minimum'];

  var EXAMPLE = ['مثال', 'امثلة', 'أمثلة', 'زي', 'على غرار', 'علي غرار', 'شبه', 'نموذج', 'سامبل',
    'example', 'for example', 'e.g', 'sample', 'such as'];

  var POLITE = ['لو سمحت', 'من فضلك', 'بليز', 'please', 'شكرا', 'شكراً', 'thanks', 'ممكن'];

  function countMatches(t, list) {
    var hits = [];
    for (var i = 0; i < list.length; i++) if (t.indexOf(list[i]) !== -1) hits.push(list[i]);
    return hits;
  }

  function score(raw) {
    var t = normalize(raw);
    var w = words(raw);
    var chars = t.length;
    var out = { score: 0, grade: '', criteria: [], missing: [], good: [], stats: { chars: chars, words: w.length } };

    if (!t) {
      out.grade = 'فاضي';
      return out;
    }

    /* ١) وضوح المهمة — ٢٥ */
    var c1 = 0, f1 = [];
    var head = t.slice(0, 140);
    var verb = hasAny(head, TASK_VERBS);
    if (verb) c1 += 10; else f1.push('مفيش فعل طلب واضح في أول الجملة (اكتب، لخص، حلل، اعمل…)');
    if (chars >= 40) c1 += 5; else f1.push('البرومبت قصير جدًا — أقل من ٤٠ حرف يعني الطلب مش مكتمل');
    if (chars >= 120) c1 += 5; else if (chars >= 40) f1.push('لسه قصير — أقل من ١٢٠ حرف، غالبًا فيه تفاصيل ناقصة');
    var vague = countMatches(t, VAGUE);
    if (!vague.length) c1 += 5; else f1.push('فيه كلمات مطاطة: «' + vague.slice(0, 3).join('»، «') + '» — دي بتسيب القرار للموديل');

    /* ٢) السياق — ٢٠ */
    var c2 = 0, f2 = [];
    var ctx = countMatches(t, CONTEXT);
    if (ctx.length >= 2) c2 += 12;
    else if (ctx.length === 1) { c2 += 6; f2.push('فيه جزء من السياق، بس ناقص: مين الجمهور، وإيه الهدف، وليه محتاجه'); }
    else f2.push('مفيش سياق خالص: مين اللي هيقرا، وإيه الهدف، وإيه الخلفية');
    if (chars >= 250) c2 += 8;
    else if (chars >= 120) { c2 += 4; f2.push('السياق مختصر — سطر أو سطرين زيادة عن الحالة بيغيروا النتيجة كتير'); }
    else f2.push('مفيش مساحة للسياق — البرومبت مش فيه وصف للحالة');

    /* ٣) الشكل المطلوب — ٢٠ */
    var c3 = 0, f3 = [];
    var fmt = countMatches(t, FORMAT);
    if (fmt.length >= 2) c3 += 14;
    else if (fmt.length === 1) { c3 += 8; f3.push('حددت شكل واحد بس («' + fmt[0] + '») — حدد كمان الطول وطريقة العرض'); }
    else f3.push('مفيش شكل مطلوب: جدول؟ نقاط؟ فقرة؟ كام كلمة؟');
    if (/\d/.test(t)) c3 += 6; else f3.push('مفيش أي رقم في البرومبت — حدد طول أو عدد (مثال: ٥ نقاط، ٢٠٠ كلمة)');

    /* ٤) القيود — ٢٠ */
    var c4 = 0, f4 = [];
    var cons = countMatches(t, CONSTRAINTS);
    if (cons.length >= 2) c4 += 12;
    else if (cons.length === 1) { c4 += 7; f4.push('فيه قيد واحد («' + cons[0] + '») — ضيف قيود على اللغة والنبرة والطول'); }
    else f4.push('مفيش قيود: إيه اللي ممنوع، وإيه اللغة والنبرة المطلوبة');
    if (/ممنوع|بدون|من غير|لا تستخدم|متستخدمش|بلاش|do not|avoid/.test(t)) c4 += 8;
    else f4.push('مفيش «ممنوع» واضح — الموديل بيفضل يعرف إيه اللي مايعملوش');

    /* ٥) مثال — ١٥ */
    var c5 = 0, f5 = [];
    var ex = countMatches(t, EXAMPLE);
    if (ex.length) c5 += 10;
    else f5.push('مفيش مثال — مثال واحد بيرفع جودة الرد أكتر من أي كلمة تانية');
    if (/["“”«»']/.test(raw) || /\n\s*[-*•]/.test(raw)) c5 += 5;
    else if (ex.length) f5.push('في مثال بس مش محدد بعلامات — حطه بين « » أو سطر منفصل');

    out.criteria = [
      { key: 'task', name: 'وضوح المهمة', got: c1, max: 25, fixes: f1 },
      { key: 'context', name: 'السياق', got: c2, max: 20, fixes: f2 },
      { key: 'format', name: 'الشكل المطلوب', got: c3, max: 20, fixes: f3 },
      { key: 'constraints', name: 'القيود', got: c4, max: 20, fixes: f4 },
      { key: 'example', name: 'مثال', got: c5, max: 15, fixes: f5 }
    ];

    var total = c1 + c2 + c3 + c4 + c5;

    /* خصومات على أخطاء بتضر أكتر من نقص التفاصيل */
    var penalty = 0;
    var politeness = countMatches(t, POLITE);
    if (politeness.length && chars < 160) {
      penalty += 3;
      out.missing.push({ text: 'كلمات مجاملة زيادة («' + politeness[0] + '») — مش بتضيف للموديل حاجة، بتاكل من مساحة الطلب', fix: 'اشيلها وحط مكانها تفصيلة عن الجمهور أو الشكل المطلوب.' });
    }
    if (w.length > 400) {
      penalty += 5;
      out.missing.push({ text: 'البرومبت طويل جدًا (' + w.length + ' كلمة) — الطلبات بتتوه في النص', fix: 'اقسمه: السياق في أول سطرين، والطلب في سطر واضح، والقيود في الآخر.' });
    }

    var raw = Math.max(0, total - penalty);
    // السقف ٩٥: مفيش برومبت كامل، وأداة بتدي ١٠٠ بتبان لعبة
    out.capped = raw > 95;
    out.raw = raw;
    out.score = Math.min(95, raw);

    if (out.score >= 85) out.grade = 'ممتاز';
    else if (out.score >= 70) out.grade = 'كويس';
    else if (out.score >= 50) out.grade = 'متوسط';
    else if (out.score >= 30) out.grade = 'ضعيف';
    else out.grade = 'ضعيف جدًا';

    // الناقص مرتب بالأهم (أكبر فرق عن الدرجة الكاملة الأول)
    var gaps = out.criteria
      .filter(function (c) { return c.fixes.length; })
      .sort(function (a, b) { return (b.max - b.got) - (a.max - a.got); });
    gaps.forEach(function (c) {
      out.missing.push({ text: c.name + ': ' + c.fixes[0], fix: c.fixes[1] || null, lost: c.max - c.got });
    });

    out.criteria.forEach(function (c) {
      if (c.got === c.max) out.good.push(c.name + ' — كامل');
    });

    return out;
  }

  root.promptScore = score;
  if (typeof module !== 'undefined' && module.exports) module.exports = score;
})(typeof window !== 'undefined' ? window : globalThis);
