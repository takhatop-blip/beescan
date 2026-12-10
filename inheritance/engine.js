/* حاسبة الميراث — محرك الحساب وفق قانون المواريث المصري 77/1943
   نص المواد: https://alhasswalawfirm.com/law-library/law-77-1943
   نتيجة استرشادية — راجع دار الإفتاء أو محامي قبل التوزيع */
(function (root) {
  'use strict';

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function cmp(a, b) { return a.n * b.d - b.n * a.d; }
  var Z = F(0, 1), ONE = F(1, 1);
  var HALF = F(1, 2), QUARTER = F(1, 4), EIGHTH = F(1, 8), THIRD = F(1, 3), TWO_THIRDS = F(2, 3), SIXTH = F(1, 6);

  var LABELS = {
    husband: 'الزوج', wives: 'الزوجة', sons: 'الابن', daughters: 'البنت',
    grandsons: 'ابن الابن', granddaughters: 'بنت الابن', father: 'الأب', mother: 'الأم',
    grandfather: 'الجد الصحيح', grandmothers: 'الجدة الصحيحة',
    fullBrothers: 'الأخ الشقيق', fullSisters: 'الأخت الشقيقة',
    paternalBrothers: 'الأخ لأب', paternalSisters: 'الأخت لأب',
    maternalSiblings: 'الأخ/الأخت لأم', unclesFull: 'العم الشقيق', unclesPaternal: 'العم لأب'
  };

  var KEYS = Object.keys(LABELS);

  function n(h, k) { var v = h && h[k]; v = parseInt(v, 10); return isNaN(v) || v < 0 ? 0 : v; }

  function compute(heirs) {
    var H = {};
    KEYS.forEach(function (k) { H[k] = n(heirs, k); });

    var total = KEYS.reduce(function (s, k) { return s + H[k]; }, 0);
    if (total === 0) {
      return { status: 'refuse', reason: 'مفيش ورثة مدخلين — أدخل الورثة الأول.' };
    }

    var hasDesc = H.sons + H.daughters + H.grandsons + H.granddaughters > 0;
    var spouse = H.husband + H.wives;
    var sibs = H.fullBrothers + H.fullSisters + H.paternalBrothers + H.paternalSisters + H.maternalSiblings;

    // ===== حالات الوقوف: الأداة ما تخمّنش =====
    if (H.grandfather > 0 && sibs > 0) {
      return { status: 'refuse', reason: 'الجد مع الإخوة (م22): مقاسمة أو ثلث الباقي أو السدس، وده خلاف فقهي — الحالة دي محتاجة مراجعة مختص.' };
    }
    if (H.granddaughters > 0 && (H.daughters > 0 || H.grandsons > 0)) {
      return { status: 'refuse', reason: 'بنت الابن مع البنت أو مع ابن الابن فيها حجب وتقديم بالدرجة (م12، م27) — الحالة دي محتاجة مراجعة مختص.' };
    }
    if (spouse > 0 && total === spouse) {
      return { status: 'refuse', reason: 'مفيش وارث نسبي — الرد على أحد الزوجين وحده مسألة خلافية — الحالة دي محتاجة مراجعة مختص.' };
    }

    var fixed = {};   // key -> fraction (per group, not per person)
    function set(k, f) { fixed[k] = f; }
    function get(k) { return fixed[k] || Z; }

    // ===== الزوجية (م11) =====
    if (H.husband > 0) set('husband', hasDesc ? QUARTER : HALF);
    if (H.wives > 0) set('wives', hasDesc ? EIGHTH : QUARTER);

    // ===== الأم (م14) =====
    if (H.mother > 0) {
      if (hasDesc || sibs >= 2) set('mother', SIXTH);
      else set('mother', THIRD);
      // ثلث الباقي بعد فرض الزوج
      if (!hasDesc && sibs < 2 && spouse > 0 && H.father > 0) {
        var spouseShare = H.husband > 0 ? get('husband') : get('wives');
        set('mother', mul(sub(ONE, spouseShare), THIRD));
      }
    }

    // ===== الجدة (م14، م25) =====
    if (H.grandmothers > 0 && H.mother === 0) set('grandmothers', SIXTH);

    // ===== الأب والجد (م9، م21) =====
    if (H.father > 0 && hasDesc) set('father', SIXTH);
    if (H.father === 0 && H.grandfather > 0 && hasDesc) set('grandfather', SIXTH);

    // ===== البنات (م12) =====
    if (H.daughters > 0 && H.sons === 0) {
      set('daughters', H.daughters === 1 ? HALF : TWO_THIRDS);
    }
    // ===== بنات الابن (م12/ب) — الحالة البسيطة بس =====
    if (H.granddaughters > 0 && H.daughters === 0) {
      set('granddaughters', H.granddaughters === 1 ? HALF : TWO_THIRDS);
    }

    // ===== أولاد الأم (م10، م26) =====
    var maternalBlocked = H.father > 0 || H.grandfather > 0 || hasDesc;
    if (H.maternalSiblings > 0 && !maternalBlocked) {
      set('maternalSiblings', H.maternalSiblings === 1 ? SIXTH : THIRD);
    }

    // ===== الأخوات الشقيقات (م13، م20، م28) =====
    var fullSistersFixed = Z;
    if (H.fullSisters > 0 && H.fullBrothers === 0 && H.father === 0) {
      if (hasDesc) { /* عصبة مع الغير — تاخد الباقي تحت */ }
      else { fullSistersFixed = H.fullSisters === 1 ? HALF : TWO_THIRDS; set('fullSisters', fullSistersFixed); }
    }

    // ===== الأخوات لأب (م13، م20، م29) =====
    if (H.paternalSisters > 0 && H.paternalBrothers === 0 && H.father === 0 && H.fullBrothers === 0) {
      if (H.fullSisters >= 2) { /* محجوبة (م29) */ }
      else if (H.fullSisters === 1) set('paternalSisters', SIXTH);
      else if (hasDesc) { /* عصبة مع الغير */ }
      else set('paternalSisters', H.paternalSisters === 1 ? HALF : TWO_THIRDS);
    }

    // ===== مجموع الفروض والباقي =====
    var sumFixed = Z;
    Object.keys(fixed).forEach(function (k) { sumFixed = add(sumFixed, fixed[k]); });

    var remainder = sub(ONE, sumFixed);
    var asabaKey = null, asabaRatio = null, awl = false, radd = false;

    function asaba(group, ratio) { if (!asabaKey) { asabaKey = group; asabaRatio = ratio; } }

    if (cmp(remainder, Z) > 0) {
      if (H.sons > 0) asaba('children', { males: H.sons, females: H.daughters });
      else if (H.grandsons > 0) asaba('grandchildren', { males: H.grandsons, females: H.granddaughters });
      else if (H.father > 0) asaba('father');
      else if (H.grandfather > 0) asaba('grandfather');
      else if (H.fullBrothers > 0) asaba('fullSiblings', { males: H.fullBrothers, females: H.fullSisters });
      else if (H.paternalBrothers > 0) asaba('paternalSiblings', { males: H.paternalBrothers, females: H.paternalSisters });
      else if (H.fullSisters > 0 && hasDesc) asaba('fullSistersAsaba');
      else if (H.paternalSisters > 0 && hasDesc) asaba('paternalSistersAsaba');
      else if (H.unclesFull > 0) asaba('unclesFull');
      else if (H.unclesPaternal > 0) asaba('unclesPaternal');
    }

    var out = [];   // {key,label,count,share,kind}

    if (cmp(remainder, Z) < 0) {
      // ===== العول (م15) =====
      awl = true;
      Object.keys(fixed).forEach(function (k) {
        out.push({ key: k, label: LABELS[k], count: H[k] || 1, groupShare: mul(fixed[k], F(sumFixed.d, sumFixed.n)), kind: 'فرض' });
      });
    } else {
      Object.keys(fixed).forEach(function (k) {
        out.push({ key: k, label: LABELS[k], count: H[k] || 1, groupShare: fixed[k], kind: 'فرض' });
      });

      if (asabaKey) {
        var R = remainder;
        if (asabaKey === 'children' || asabaKey === 'grandchildren' || asabaKey === 'fullSiblings' || asabaKey === 'paternalSiblings') {
          var males = asabaRatio.males, females = asabaRatio.females;
          var units = males * 2 + females;
          var perUnit = mul(R, F(1, units));
          var mk = asabaKey === 'children' ? 'sons' : asabaKey === 'grandchildren' ? 'grandsons' : asabaKey === 'fullSiblings' ? 'fullBrothers' : 'paternalBrothers';
          var fk = asabaKey === 'children' ? 'daughters' : asabaKey === 'grandchildren' ? 'granddaughters' : asabaKey === 'fullSiblings' ? 'fullSisters' : 'paternalSisters';
          if (males > 0) out.push({ key: mk, label: LABELS[mk], count: males, groupShare: mul(mul(perUnit, F(2, 1)), F(males, 1)), kind: 'تعصيب' });
          if (females > 0) out.push({ key: fk, label: LABELS[fk], count: females, groupShare: mul(perUnit, F(females, 1)), kind: 'تعصيب' });
        } else if (asabaKey === 'father' || asabaKey === 'grandfather') {
          var fk2 = asabaKey === 'father' ? 'father' : 'grandfather';
          var existing = out.filter(function (o) { return o.key === fk2; })[0];
          if (existing) { existing.groupShare = add(existing.groupShare, R); existing.kind = 'فرض + تعصيب'; }
          else out.push({ key: fk2, label: LABELS[fk2], count: 1, groupShare: R, kind: 'تعصيب' });
        } else if (asabaKey === 'fullSistersAsaba') {
          out.push({ key: 'fullSisters', label: LABELS.fullSisters, count: H.fullSisters, groupShare: R, kind: 'عصبة مع الغير' });
        } else if (asabaKey === 'paternalSistersAsaba') {
          out.push({ key: 'paternalSisters', label: LABELS.paternalSisters, count: H.paternalSisters, groupShare: R, kind: 'عصبة مع الغير' });
        } else {
          out.push({ key: asabaKey, label: LABELS[asabaKey], count: H[asabaKey], groupShare: R, kind: 'تعصيب' });
        }
      } else if (cmp(remainder, Z) > 0) {
        // ===== الرد (م30): الباقي يرد على غير الزوجين بنسبة فروضهم =====
        var eligible = out.filter(function (o) { return o.key !== 'husband' && o.key !== 'wives'; });
        var es = Z; eligible.forEach(function (o) { es = add(es, o.groupShare); });
        if (eligible.length && cmp(es, Z) > 0) {
          radd = true;
          eligible.forEach(function (o) { o.groupShare = add(o.groupShare, mul(remainder, mul(o.groupShare, F(es.d, es.n)))); o.kind = o.kind + ' + رد'; });
        } else {
          return { status: 'refuse', reason: 'الباقي مش ليه صاحب في القايمة (ذوو أرحام — م31): الحالة دي محتاجة مراجعة مختص.' };
        }
      }
    }

    // ===== التحقق النهائي: المجموع لازم يساوي 1 =====
    var check = Z;
    out.forEach(function (o) { check = add(check, o.groupShare); });
    if (cmp(check, ONE) !== 0) {
      return { status: 'refuse', reason: 'المجموع مش مطابق للتركة في المسألة دي (حجب مركّب) — الحالة دي محتاجة مراجعة مختص.' };
    }


    // ===== الورثة المحجوبين =====
    var reasons = {
      grandfather: function () { return H.father > 0 ? 'محجوب بالأب (م25)' : null; },
      grandmothers: function () { return H.mother > 0 ? 'محجوبة بالأم (م25)' : null; },
      grandsons: function () { return H.sons > 0 ? 'محجوب بالابن (م27)' : null; },
      granddaughters: function () { return H.sons > 0 ? 'محجوبة بالابن (م27)' : null; },
      maternalSiblings: function () {
        if (H.father > 0 || H.grandfather > 0) return 'محجوب بالأب أو الجد (م26)';
        if (hasDesc) return 'محجوب بالفرع الوارث (م26)';
        return null;
      },
      fullBrothers: function () {
        if (H.father > 0) return 'محجوب بالأب (م28)';
        if (H.sons > 0 || H.grandsons > 0) return 'محجوب بالابن (م28)';
        return null;
      },
      fullSisters: function () {
        if (H.father > 0) return 'محجوبة بالأب (م28)';
        if (H.sons > 0 || H.grandsons > 0) return 'محجوبة بالابن (م28)';
        return null;
      },
      paternalBrothers: function () {
        if (H.father > 0) return 'محجوب بالأب (م29)';
        if (H.sons > 0 || H.grandsons > 0) return 'محجوب بالابن (م29)';
        if (H.fullBrothers > 0) return 'محجوب بالأخ الشقيق (م29)';
        return null;
      },
      paternalSisters: function () {
        if (H.father > 0) return 'محجوبة بالأب (م29)';
        if (H.sons > 0 || H.grandsons > 0) return 'محجوبة بالابن (م29)';
        if (H.fullBrothers > 0) return 'محجوبة بالأخ الشقيق (م29)';
        if (H.fullSisters >= 2) return 'محجوبة بالشقيقتين (م29)';
        return null;
      },
      unclesFull: function () {
        if (H.sons > 0 || H.grandsons > 0 || H.father > 0 || H.grandfather > 0 || H.fullBrothers > 0 || H.paternalBrothers > 0)
          return 'محجوب بالأقرب درجة (م17، م18)';
        return null;
      },
      unclesPaternal: function () {
        if (H.sons > 0 || H.grandsons > 0 || H.father > 0 || H.grandfather > 0 || H.fullBrothers > 0 || H.paternalBrothers > 0 || H.unclesFull > 0)
          return 'محجوب بالأقرب درجة (م17، م18)';
        return null;
      }
    };
    var blocked = [];
    KEYS.forEach(function (k) {
      if (H[k] > 0 && !out.some(function (o) { return o.key === k; })) {
        var fn = reasons[k];
        var why = fn ? fn() : null;
        blocked.push({ key: k, label: LABELS[k], count: H[k], reason: why || 'مش من أصحاب الفروض ولا من العصبة في الحالة دي' });
      }
    });

    out = out.filter(function (o) { return cmp(o.groupShare, Z) > 0; });
    out.forEach(function (o) {
      o.total = o.groupShare;
      o.share = mul(o.groupShare, F(1, o.count));
    });

    return {
      status: 'ok',
      shares: out,
      awl: awl,
      radd: radd,
      awlNote: awl ? 'المسألة عالت — الأنصباء قُلّت بنسبة فروضها (م15).' : '',
      blocked: blocked,
      disclaimer: 'نتيجة استرشادية — راجع دار الإفتاء أو محامي قبل التوزيع.'
    };
  }

  // ===== اختبارات الحالات الستة (إجابات منشورة) =====
  var CASES = [
    {
      id: 1, src: 'دار الإفتاء المصرية 13421 — https://dar-alifta.org/ar/fatwa/details/13421/',
      heirs: { husband: 1, mother: 1, fullSisters: 3 },
      expect: { husband: [3, 8], mother: [1, 8], fullSisters: [1, 2] }, awl: true
    },
    {
      id: 2, src: 'إسلام ويب 109323 — https://www.islamweb.net/ar/fatwa/109323/',
      heirs: { husband: 1, mother: 1, fullSisters: 1, maternalSiblings: 2 },
      expect: { husband: [3, 9], mother: [1, 9], fullSisters: [3, 9], maternalSiblings: [2, 9] }, awl: true
    },
    {
      id: 3, src: 'دار الإفتاء المصرية 13343 — https://www.dar-alifta.org/ar/fatwa/details/13343/',
      heirs: { husband: 1, mother: 1, father: 1 },
      expect: { husband: [1, 2], mother: [1, 6], father: [1, 3] }, awl: false
    },
    {
      id: 4, src: 'إسلام ويب 493228 — https://www.islamweb.net/ar/fatwa/493228/',
      heirs: { husband: 1, fullSisters: 1, paternalSisters: 1 },
      expect: { husband: [3, 7], fullSisters: [3, 7], paternalSisters: [1, 7] }, awl: true
    },
    {
      id: 5, src: 'إسلام ويب 51975 — https://www.islamweb.net/ar/fatwa/51975/',
      heirs: { wives: 1, sons: 3, daughters: 8 }, estate: 40000,
      expect: { wives: [1, 8], sons: [3, 8], daughters: [1, 2] }, amounts: { wives: 5000, sons: 5000, daughters: 2500 }, awl: false
    },
    {
      id: 6, src: 'إسلام ويب 506614 — https://www.islamweb.net/ar/fatwa/506614/',
      heirs: { sons: 2, daughters: 2 }, estate: 32000,
      expect: { sons: [2, 3], daughters: [1, 3] }, amounts: { sons: 10666.67, daughters: 5333.33 }, awl: false
    }
  ];

  function runTests() {
    var results = [];
    CASES.forEach(function (c) {
      var r = compute(c.heirs);
      var problems = [];
      if (r.status !== 'ok') problems.push('رفض الحالة: ' + r.reason);
      else {
        Object.keys(c.expect).forEach(function (k) {
          var got = r.shares.filter(function (o) { return o.key === k; })[0];
          var want = F(c.expect[k][0], c.expect[k][1]);
          if (!got) problems.push('ناقص: ' + k);
          else if (cmp(got.groupShare, want) !== 0) problems.push(k + ': متوقع ' + want.n + '/' + want.d + ' وطلع ' + got.groupShare.n + '/' + got.groupShare.d);
        });
        if (!!r.awl !== !!c.awl) problems.push('العول: متوقع ' + c.awl + ' وطلع ' + r.awl);
        if (c.amounts && c.estate) {
          Object.keys(c.amounts).forEach(function (k) {
            var got = r.shares.filter(function (o) { return o.key === k; })[0];
            if (got) {
              var amt = got.share.n / got.share.d * c.estate;
              if (Math.abs(amt - c.amounts[k]) > 1) problems.push(k + ': مبلغ ' + amt.toFixed(2) + ' بدل ' + c.amounts[k]);
            }
          });
        }
      }
      results.push({ id: c.id, src: c.src, pass: problems.length === 0, problems: problems });
    });
    return results;
  }

  var api = { compute: compute, runTests: runTests, CASES: CASES, LABELS: LABELS, KEYS: KEYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.InheritanceEngine = api;
})(typeof window !== 'undefined' ? window : this);
