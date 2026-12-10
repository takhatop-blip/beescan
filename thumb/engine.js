/* فاحص الثامبنيل — فحوص قابلة للقياس على صورة قبل النشر
   مواصفات يوتيوب: 1280×720، أقل من 2 ميجابايت، JPG/PNG/GIF/BMP
   https://support.google.com/youtube/answer/72431 */
(function (root) {
  'use strict';

  var SPEC = { width: 1280, height: 720, maxBytes: 2 * 1024 * 1024 };

  function verdicts(m) {
    var out = [];

    // 1) الأبعاد
    if (m.width === SPEC.width && m.height === SPEC.height) {
      out.push({ id: 'size', label: 'الأبعاد', status: 'ok', detail: m.width + '×' + m.height + ' — المقاس الرسمي لثامبنيل يوتيوب.' });
    } else {
      var ratio = m.width / m.height;
      var sixteenNine = Math.abs(ratio - 16 / 9) < 0.02;
      out.push({
        id: 'size', label: 'الأبعاد',
        status: sixteenNine ? 'warn' : 'fail',
        detail: m.width + '×' + m.height + (sixteenNine ? ' — النسبة 16:9 صح بس المقاس مش 1280×720.' : ' — النسبة مش 16:9، ويوتيوب هيعمل قص للصورة.')
      });
    }

    // 2) حجم الملف
    var mb = m.bytes / (1024 * 1024);
    out.push({
      id: 'bytes', label: 'حجم الملف',
      status: m.bytes <= SPEC.maxBytes ? 'ok' : 'fail',
      detail: mb.toFixed(2) + ' ميجابايت' + (m.bytes <= SPEC.maxBytes ? ' — تحت حد 2 ميجابايت.' : ' — فوق حد 2 ميجابايت، لازم تضغطها.')
    });

    // 3) السطوع
    var b = m.brightness;
    out.push({
      id: 'brightness', label: 'السطوع',
      status: (b >= 60 && b <= 200) ? 'ok' : 'warn',
      detail: 'متوسط السطوع ' + Math.round(b) + ' من 255' +
        (b < 60 ? ' — الصورة غامقة، وهتبان باهتة في التغذية.' : b > 200 ? ' — الصورة فاتحة جدًا، النص الفاتح هيضيع.' : ' — في المدى المقروء.')
    });

    // 4) التباين
    out.push({
      id: 'contrast', label: 'التباين',
      status: m.contrast >= 40 ? 'ok' : (m.contrast >= 28 ? 'warn' : 'fail'),
      detail: 'انحراف السطوع ' + Math.round(m.contrast) +
        (m.contrast >= 40 ? ' — تباين كافي.' : ' — الصورة مسطحة، التفاصيل مش هتبان على شاشة الموبايل.')
    });

    // 5) ركن شارة المدة
    out.push({
      id: 'corner', label: 'ركن شارة المدة (أسفل يمين)',
      status: m.cornerBusy > 0.22 ? 'warn' : 'ok',
      detail: 'كثافة التفاصيل في الركن ' + Math.round(m.cornerBusy * 100) + '%' +
        (m.cornerBusy > 0.22 ? ' — يوتيوب بيحط مدة الفيديو فوق المكان ده، فأي تفاصيل مهمة هتتغطى.' : ' — الركن هادي، شارة المدة مش هتغطي حاجة مهمة.')
    });

    // 6) الصيغة
    out.push({
      id: 'format', label: 'الصيغة',
      status: /^image\/(jpeg|png|gif|bmp)$/.test(m.type) ? 'ok' : 'warn',
      detail: (m.type || 'غير معروفة') + (/^image\/(jpeg|png|gif|bmp)$/.test(m.type) ? ' — مدعومة.' : ' — يوتيوب بيقبل JPG أو PNG أو GIF أو BMP.')
    });

    return out;
  }

  function summary(v) {
    var fail = v.filter(function (x) { return x.status === 'fail'; }).length;
    var warn = v.filter(function (x) { return x.status === 'warn'; }).length;
    if (fail) return { level: 'fail', text: fail + ' فحص فشل — متعديش النشر قبل ما تتظبط.' };
    if (warn) return { level: 'warn', text: warn + ' ملاحظة تحتاج نظرة — مش مانعة للنشر.' };
    return { level: 'ok', text: 'كل الفحوص عدّت.' };
  }

  var api = { verdicts: verdicts, summary: summary, SPEC: SPEC };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ThumbEngine = api;
})(typeof window !== 'undefined' ? window : this);
