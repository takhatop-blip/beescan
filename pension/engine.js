/* حاسبة المعاش — قانون التأمينات الاجتماعية والمعاشات 148/2019
   الأرقام السارية في 2026 من إعلان الهيئة القومية للتأمين الاجتماعي 30/11/2025
   نتيجة استرشادية — الرقم النهائي من الهيئة القومية للتأمين الاجتماعي */
(function (root) {
  'use strict';

  // الأرقام السارية 2026 (nosi.gov.eg، إعلان 30/11/2025)
  var MIN_WAGE = 2700;
  var MAX_WAGE = 16700;
  var MIN_PENSION = 1755;          // 65% من الحد الأدنى لأجر الاشتراك
  var MAX_PENSION = 13360;         // 80% من الحد الأقصى لأجر الاشتراك
  var FULL_YEARS_REQUIRED = 15;    // 180 شهر فعلي (م21/1 + اللائحة 102)
  var EARLY_MONTHS_REQUIRED = 300; // 25 سنة فعلية من 1/1/2025 (م21/6)

  // المعامل المناظر للسن (الجدول 5) — القيم الموثقة فقط
  var FACTORS = { 55: 60, 58: 50, 60: 45 };

  function compute(input) {
    var wage = parseFloat(input.wage);
    var years = parseFloat(input.years);
    var age = parseInt(input.age, 10);

    if (!isFinite(wage) || wage <= 0) return { status: 'refuse', reason: 'أدخل أجر التسوية (متوسط الأجور اللي اتدفعت عليها الاشتراكات).' };
    if (!isFinite(years) || years <= 0) return { status: 'refuse', reason: 'أدخل عدد سنوات الاشتراك.' };
    if (!FACTORS[age]) return { status: 'refuse', reason: 'المعامل التأميني موثق عندنا لسن 55 و58 و60 بس — السن دي محتاجة مراجعة الهيئة القومية للتأمين الاجتماعي.' };

    var months = Math.round(years * 12);
    var factor = FACTORS[age];
    var raw = wage * years / factor;              // م24 + اللائحة م105
    var cappedByWage = Math.min(raw, wage * 0.8);
    var capped = Math.min(cappedByWage, MAX_PENSION);
    var pension = capped;
    var floored = false;

    var eligible = months >= FULL_YEARS_REQUIRED * 12;
    var early = age < 60;
    var notes = [];

    if (early) {
      if (months < EARLY_MONTHS_REQUIRED) {
        return {
          status: 'refuse',
          reason: 'المعاش المبكر بيشترط 300 شهر اشتراك فعلي (25 سنة) من 1/1/2025، وإنت عندك ' + months + ' شهر — الحالة دي محتاجة مراجعة الهيئة.'
        };
      }
      if (capped < wage * 0.5) {
        return {
          status: 'refuse',
          reason: 'المعاش المبكر بيشترط معاش لا يقل عن 50% من أجر التسوية، والحساب بمعامل سن ' + age + ' بيطلع أقل من كده — الحالة دي محتاجة مراجعة الهيئة.'
        };
      }
      notes.push('معاش مبكر: محتاج 300 شهر فعلي من 1/1/2025 و50% من أجر التسوية على الأقل — الاتنين متحققين في الأرقام دي.');
    }

    if (!eligible) {
      notes.push('مدة الاشتراك أقل من 180 شهر فعلي — مفيش استحقاق معاش شيخوخة، والبديل تعويض دفعة واحدة (15% من الأجر السنوي عن كل سنة).');
    }

    if (pension < MIN_PENSION && eligible) {
      pension = MIN_PENSION;
      floored = true;
      notes.push('المعاش اترفع لأرضية القانون: 65% من الحد الأدنى لأجر الاشتراك = ' + MIN_PENSION + ' جنيه في 2026.');
    }
    if (raw > pension && !floored) {
      if (cappedByWage < raw) notes.push('اتطبق سقف 80% من أجر التسوية.');
      if (capped > cappedByWage || raw > MAX_PENSION) notes.push('اتطبق سقف 80% من الحد الأقصى لأجر الاشتراك = ' + MAX_PENSION + ' جنيه في 2026.');
    }

    return {
      status: 'ok',
      pension: pension,
      raw: raw,
      months: months,
      factor: factor,
      pctOfWage: pension / wage * 100,
      eligible: eligible,
      early: early,
      floored: floored,
      notes: notes,
      disclaimer: 'نتيجة استرشادية — الرقم النهائي من الهيئة القومية للتأمين الاجتماعي.'
    };
  }

  // اختبارات مبنية على أمثلة منشورة
  var CASES = [
    { id: 1, desc: 'أجر 12,000 ومدة 35 سنة عند سن 60 = 9,333.33 (مثال منشور)', input: { wage: 12000, years: 35, age: 60 }, expect: 9333.33, src: 'npiegypt.com — تسوية المعاش' },
    { id: 2, desc: 'أجر 12,000 و300 شهر (25 سنة) عند سن 58 = 50% بالضبط', input: { wage: 12000, years: 25, age: 58 }, expect: 6000, src: 'npiegypt.com — سن المعاش والمعاش المبكر' },
    { id: 3, desc: 'أجر 12,000 و360 شهر (30 سنة) عند سن 55 = 50% بالضبط', input: { wage: 12000, years: 30, age: 55 }, expect: 6000, src: 'npiegypt.com — سن المعاش والمعاش المبكر' },
    { id: 4, desc: 'أجر 2,700 و15 سنة عند 60 → يترفع لأرضية 1,755', input: { wage: 2700, years: 15, age: 60 }, expect: 1755, src: 'nosi.gov.eg — إعلان 30/11/2025' },
    { id: 5, desc: 'أجر 16,700 و45 سنة عند 60 → يتقفل على 13,360', input: { wage: 16700, years: 45, age: 60 }, expect: 13360, src: 'nosi.gov.eg — إعلان 30/11/2025' }
  ];

  function runTests() {
    return CASES.map(function (c) {
      var r = compute(c.input);
      var problems = [];
      if (r.status !== 'ok') problems.push('رفض: ' + r.reason);
      else if (Math.abs(r.pension - c.expect) > 1) problems.push('متوقع ' + c.expect + ' وطلع ' + r.pension.toFixed(2));
      return { id: c.id, desc: c.desc, src: c.src, pass: problems.length === 0, problems: problems };
    });
  }

  var api = {
    compute: compute, runTests: runTests, CASES: CASES,
    CONST: { MIN_WAGE: MIN_WAGE, MAX_WAGE: MAX_WAGE, MIN_PENSION: MIN_PENSION, MAX_PENSION: MAX_PENSION, FULL_YEARS_REQUIRED: FULL_YEARS_REQUIRED, EARLY_MONTHS_REQUIRED: EARLY_MONTHS_REQUIRED, FACTORS: FACTORS }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PensionEngine = api;
})(typeof window !== 'undefined' ? window : this);
