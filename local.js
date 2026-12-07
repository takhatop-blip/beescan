/* BeeScan local file analysis — runs entirely in the browser. The file never leaves the device. */
(function () {
  var COPY = {
    en: {
      title: 'Your file', onDevice: 'Analysed on your device. The file was never uploaded.',
      noClaim: 'We cannot check copyright, Content ID or whether YouTube will accept this file. There is no public API for that, and anyone who tells you otherwise is guessing.',
      kindVideo: 'Video', kindAudio: 'Audio', size: 'File size', dur: 'Duration', res: 'Resolution', aspect: 'Aspect', fps: 'Frame rate', container: 'Container',
      sampleRate: 'Sample rate', channels: 'Channels', loud: 'Loudness', peak: 'Peak', clip: 'Clipping', silent: 'Silence at start / end', audio: 'Audio track',
      yes: 'yes', no: 'no', unknown: 'not exposed by the browser', approx: 'approx.', stereo: 'stereo', mono: 'mono', clips: 'clipped samples',
      verdictOk: 'Fine to upload', verdictOkSub: 'Nothing here would hold a normal YouTube upload back.', 
      verdictFix: 'Fix before you upload', verdictFixSub: 'These are the things worth changing first.',
      fixList: 'What to change', notes: 'The numbers', channels1: 'mono — most YouTube uploads are stereo',
      tooQuiet: 'Quiet mix', tooLoud: 'Very hot mix', peakHigh: 'Peaks too close to the ceiling',
      clipBad: 'Audio is clipping', silence: 'Long silence at the edges', lowRes: 'Resolution is low', lowFps: 'Frame rate is low',
      noAudio: 'No audio track found', lowRate: 'Sample rate below 44.1 kHz', oddAspect: 'Unusual aspect ratio',
      pick: 'Choose a file', hint: 'or drop a video or audio file here — analysed on your device, never uploaded',
      err: 'Could not read this file', errDecode: 'The browser could not decode the audio in this file. Video details are still shown.',
      bigFile: 'File is large, audio was sampled in three windows instead of the whole track.',
      notChecked: 'Not checked: copyright, Content ID, YouTube acceptance.'
    },
    ar: {
      title: 'ملفك', onDevice: 'التحليل يجري على جهازك. الملف لم يُرفع ولم يُرسل إلى أي خادم.',
      noClaim: 'لا نستطيع فحص حقوق النشر ولا Content ID ولا ما إذا كان يوتيوب سيقبل الملف. لا توجد واجهة برمجية عامة لذلك، ومن يقول لك غير ذلك يخمّن.',
      kindVideo: 'فيديو', kindAudio: 'صوت', size: 'حجم الملف', dur: 'المدة', res: 'الدقة', aspect: 'الأبعاد', fps: 'معدل الإطارات', container: 'الصيغة',
      sampleRate: 'معدل العينات', channels: 'القنوات', loud: 'الصوت العام', peak: 'أعلى نقطة', clip: 'التقطيع', silent: 'سكوت في البداية / النهاية', audio: 'مسار الصوت',
      yes: 'نعم', no: 'لا', unknown: 'المتصفح لا يعرضها', approx: 'تقريبي', stereo: 'ستيريو', mono: 'مونو', clips: 'عينات مقطوعة',
      verdictOk: 'جاهز للرفع', verdictOkSub: 'لا شيء هنا يمنع رفعًا عاديًا على يوتيوب.',
      verdictFix: 'اضبط هذه الأمور قبل الرفع', verdictFixSub: 'هذه الأمور التي تستحق التعديل أولًا.',
      fixList: 'ما يجب تغييره', notes: 'الأرقام', channels1: 'مونو — معظم ما يُرفع إلى يوتيوب ستيريو',
      tooQuiet: 'الصوت منخفض', tooLoud: 'الصوت عالٍ جدًا', peakHigh: 'أعلى نقطة قريبة جدًا من الحد',
      clipBad: 'يوجد تقطيع في الصوت', silence: 'صمت طويل في الطرفين', lowRes: 'الدقة منخفضة', lowFps: 'معدل الإطارات منخفض',
      noAudio: 'لا يوجد مسار صوت', lowRate: 'معدل العينات أقل من 44.1 كيلوهرتز', oddAspect: 'أبعاد غير معتادة',
      pick: 'اختر ملفًا', hint: 'أو أفلت ملف فيديو أو صوت هنا — التحليل على جهازك، والملف لا يُرفع',
      err: 'لا أستطيع قراءة هذا الملف', errDecode: 'لم يستطع المتصفح فك صوت الملف. بيانات الفيديو ظاهرة مع ذلك.',
      bigFile: 'الملف كبير، فقيس الصوت على ثلاثة مقاطع بدل الملف كله.',
      notChecked: 'غير مفحوص: حقوق النشر، Content ID، قبول يوتيوب.'
    }
  };

  function db(x) { return x > 0 ? 20 * Math.log10(x) : -Infinity; }
  function round(x, d) { var p = Math.pow(10, d || 1); return Math.round(x * p) / p; }

  /* ITU-R BS.1770 K-weighting, coefficients for any sample rate (libebur128 formulas). */
  function kCoeffs(fs) {
    var f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196;
    var K = Math.tan(Math.PI * f0 / fs), Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, 0.4996667741545416);
    var a0 = 1 + K / Q + K * K;
    var s1 = { b: [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], a: [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0] };
    var f1 = 38.13547087602444, Q1 = 0.5003270373238773;
    var K1 = Math.tan(Math.PI * f1 / fs), a01 = 1 + K1 / Q1 + K1 * K1;
    var s2 = { b: [1 / a01, -2 / a01, 1 / a01], a: [1, 2 * (K1 * K1 - 1) / a01, (1 - K1 / Q1 + K1 * K1) / a01] };
    return [s1, s2];
  }

  function biquad(x, c) {
    var y = new Float32Array(x.length), x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    var b = c.b, a = c.a;
    for (var i = 0; i < x.length; i++) {
      var v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
    }
    return y;
  }

  function meanSquare(x) { var s = 0; for (var i = 0; i < x.length; i++) s += x[i] * x[i]; return x.length ? s / x.length : 0; }

  /* Approximate integrated loudness in LUFS over the given channel arrays. */
  function loudness(chans, fs) {
    var c = kCoeffs(fs), sum = 0, used = 0;
    for (var ch = 0; ch < chans.length; ch++) {
      if (!chans[ch] || !chans[ch].length) continue;
      var y = biquad(biquad(chans[ch], c[0]), c[1]);
      sum += meanSquare(y); used++;
    }
    if (!used) return -Infinity;
    return -0.691 + 10 * Math.log10(sum);
  }

  /* Sample peak, and a 4x oversampled estimate near the peak (approximate true peak). */
  function peak(chans) {
    var max = 0, at = -1, ci = 0;
    for (var ch = 0; ch < chans.length; ch++) {
      var a = chans[ch];
      if (!a) continue;
      for (var i = 0; i < a.length; i++) { var v = Math.abs(a[i]); if (v > max) { max = v; at = i; ci = ch; } }
    }
    var tp = max;
    var arr = chans[ci];
    if (arr && at > 1 && at < arr.length - 2) {
      for (var k = 0; k < 4; k++) {
        var t = k / 4;
        var y0 = arr[at - 1], y1 = arr[at], y2 = arr[at + 1], y3 = arr[at + 2];
        var v = 0.5 * ((2 * y1) + (-y0 + y2) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t * t + (-y0 + 3 * y1 - 3 * y2 + y3) * t * t * t);
        if (Math.abs(v) > Math.abs(tp)) tp = v;
      }
    }
    return { sample: max, truePeak: Math.abs(tp) };
  }

  function clipped(chans) {
    var n = 0, runs = 0, run = 0;
    for (var ch = 0; ch < chans.length; ch++) {
      var a = chans[ch]; if (!a) continue;
      for (var i = 0; i < a.length; i++) {
        if (Math.abs(a[i]) >= 0.9995) { n++; run++; if (run === 3) runs++; } else run = 0;
      }
    }
    return { samples: n, runs: runs };
  }

  /* Seconds of near-silence at the start and the end (-50 dBFS, 10 ms windows). */
  function silenceEdges(chans, fs) {
    var a = null;
    for (var ch = 0; ch < chans.length; ch++) { if (chans[ch] && chans[ch].length) { a = chans[ch]; break; } }
    if (!a) return { start: 0, end: 0 };
    var win = Math.max(1, Math.round(fs * 0.01)), thr = Math.pow(10, -50 / 20);
    var first = -1, last = -1;
    for (var i = 0; i + win <= a.length; i += win) {
      var s = 0;
      for (var j = 0; j < win; j++) s += a[i + j] * a[i + j];
      if (Math.sqrt(s / win) > thr) { if (first < 0) first = i; last = i + win; }
    }
    if (first < 0) return { start: round(a.length / fs, 1), end: round(a.length / fs, 1) };
    return { start: round(first / fs, 1), end: round((a.length - last) / fs, 1) };
  }

  function windowSamples(buf, fs, seconds) {
    var per = Math.min(buf.length, Math.round(fs * seconds));
    var out = [], starts = [0, Math.max(0, Math.floor((buf.length - per) / 2)), Math.max(0, buf.length - per)];
    for (var ch = 0; ch < buf.numberOfChannels; ch++) {
      var src = buf.getChannelData(ch), cat = new Float32Array(per * 3);
      for (var k = 0; k < 3; k++) cat.set(src.subarray(starts[k], starts[k] + per), k * per);
      out.push(cat);
    }
    return out;
  }

  function fileExt(name) { var m = /\.([a-z0-9]+)$/i.exec(name || ''); return m ? m[1].toLowerCase() : ''; }

  function probeVideo(file) {
    return new Promise(function (resolve) {
      var el = document.createElement('video');
      el.preload = 'metadata'; el.muted = true; el.playsInline = true; el.setAttribute('playsinline', '');
      el.style.cssText = 'position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
      document.body.appendChild(el);
      var url = URL.createObjectURL(file), done = false;
      var finish = function (v) { if (done) return; done = true; try { el.pause(); } catch (e) {} try { el.remove(); } catch (e) {} URL.revokeObjectURL(url); resolve(v); };
      el.onloadedmetadata = function () {
        var out = { duration: el.duration || 0, width: el.videoWidth || 0, height: el.videoHeight || 0, fps: 0 };
        if (!out.width) { finish(out); return; }
        var frames = 0, t0 = 0;
        var stop = function () { finish(out); };
        el.currentTime = 0;
        var onFrame = function (now, meta) {
          if (!t0) t0 = meta.mediaTime || now;
          frames++;
          if (frames >= 30) { var dt = (meta.mediaTime || now) - t0; if (dt > 0.2) out.fps = round(frames / dt, 1); stop(); return; }
          if (el.requestVideoFrameCallback) el.requestVideoFrameCallback(onFrame); else stop();
        };
        if (el.requestVideoFrameCallback) {
          el.requestVideoFrameCallback(onFrame);
          el.play().catch(function () { stop(); });
          setTimeout(stop, 2500);
        } else stop();
      };
      el.onerror = function () { finish(null); };
      setTimeout(function () { finish(null); }, 6000);
      el.src = url;
    });
  }

  function headerSampleRate(ab) {
    try {
      var v = new DataView(ab);
      var tag = String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3));
      if (tag === 'RIFF') {
        var fmt = String.fromCharCode(v.getUint8(8), v.getUint8(9), v.getUint8(10), v.getUint8(11));
        if (fmt === 'WAVE') return v.getUint32(24, true) || 0;
      }
    } catch (e) {}
    return 0;
  }

  function decodeAudio(file) {
    return file.arrayBuffer().then(function (ab) {
      var declared = headerSampleRate(ab);
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      var ctx = new Ctx();
      return new Promise(function (resolve) {
        var finish = function (b) { if (b) b.declaredRate = declared; ctx.close(); resolve(b); };
        var p = ctx.decodeAudioData(ab, finish, function () { ctx.close(); resolve(null); });
        if (p && p.then) p.then(finish, function () { ctx.close(); resolve(null); });
      });
    }).catch(function () { return null; });
  }

  function analyzeFile(file) {
    var ext = fileExt(file.name), mime = file.type || '';
    var isVideo = /^video\//.test(mime) || ['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi'].indexOf(ext) !== -1;
    var big = file.size > 150 * 1024 * 1024;
    return Promise.all([isVideo ? probeVideo(file) : Promise.resolve(null), decodeAudio(file)]).then(function (r) {
      var v = r[0], buf = r[1];
      var out = {
        ok: true, kind: isVideo ? 'video' : 'audio', file: { name: file.name, size: file.size, type: mime, ext: ext },
        media: { duration: 0, width: 0, height: 0, aspect: '', fps: 0 },
        audio: null, checks: [], notes: [], bigFile: big
      };
      if (v) {
        out.media.duration = round(v.duration, 1);
        out.media.width = v.width; out.media.height = v.height;
        out.media.fps = v.fps || 0;
        if (v.width && v.height) {
          var g = function (a, b) { return b ? g(b, a % b) : a; }, d = g(v.width, v.height);
          out.media.aspect = (v.width / d) + ':' + (v.height / d);
        }
      }
      if (buf) {
        var fs = buf.sampleRate, chans = windowSamples(buf, fs, 20);
        var pk = peak(chans), cl = clipped(chans), si = silenceEdges(chans, fs);
        var total = 0;
        for (var q = 0; q < buf.numberOfChannels; q++) total += buf.length;
        out.audio = {
          sampleRate: buf.declaredRate || fs, decodedRate: fs, rateKnown: !!buf.declaredRate,
          channels: buf.numberOfChannels, totalSamples: total,
          loudness: round(loudness(chans, fs), 1), peak: round(db(pk.truePeak), 1),
          samplePeak: round(db(pk.sample), 1), clipped: cl.samples, clipRuns: cl.runs,
          silenceStart: si.start, silenceEnd: si.end,
          duration: round(buf.duration, 1)
        };
        if (!out.media.duration) out.media.duration = out.audio.duration;
      }
      out.checks = buildChecks(out);
      return out;
    }).catch(function (e) { return { ok: false, error: String(e && e.message || e) }; });
  }

  function buildChecks(o) {
    var c = [], a = o.audio, m = o.media;
    var add = function (code, s, val) { c.push({ c: code, s: s, v: val }); };
    if (o.kind === 'video') {
      var shortSide = Math.min(m.width, m.height);
      add('res', shortSide >= 1080 ? 'pass' : shortSide >= 720 ? 'pass' : shortSide >= 480 ? 'warn' : 'fix', m.width + 'x' + m.height);
      add('aspect', /^(16:9|9:16|1:1|4:3|3:4|4:5|2:3)$/.test(m.aspect) ? 'pass' : 'warn', m.aspect);
      if (m.fps) add('fps', m.fps >= 24 ? 'pass' : m.fps >= 15 ? 'warn' : 'fix', m.fps + ' fps');
    }
    if (!a) { add('audio', 'fix', null); return c; }
    add('rate', a.sampleRate >= 44100 ? 'pass' : 'warn', a.sampleRate + ' Hz');
    add('channels', a.channels >= 2 ? 'pass' : 'warn', a.channels);
    add('loud', a.loudness >= -16 && a.loudness <= -12 ? 'pass' : a.loudness > -12 && a.loudness <= -9 ? 'warn' : a.loudness < -20 ? 'warn' : 'warn', a.loudness + ' LUFS');
    add('peak', a.peak <= -1 ? 'pass' : a.peak <= -0.1 ? 'warn' : 'risk', a.peak + ' dB');
    var ratio = a.totalSamples ? a.clipped / a.totalSamples : 0;
    add('clip', a.clipped === 0 ? 'pass' : ratio > 0.001 || a.clipRuns > 0 ? 'risk' : 'warn', a.clipped);
    var sil = Math.max(a.silenceStart, a.silenceEnd);
    add('silence', sil <= 1.5 ? 'pass' : sil <= 3 ? 'warn' : 'fix', sil + ' s');
    return c;
  }

  function labelFor(x, L, o) {
    if (x.c === 'loud') return (o.audio && o.audio.loudness > -12) ? L.tooLoud : L.tooQuiet;
    if (x.c === 'channels') return L.channels1;
    return L[LABEL[x.c]] || x.c;
  }

  var LABEL = {
    res: 'lowRes', aspect: 'oddAspect', fps: 'lowFps', audio: 'noAudio', rate: 'lowRate', channels: 'channels1',
    loud: 'tooQuiet', peak: 'peakHigh', clip: 'clipBad', silence: 'silence'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; }); }

  function renderLocal(o, lang) {
    var L = COPY[lang] || COPY.en;
    var issues = o.checks.filter(function (x) { return x.s !== 'pass'; });
    var head = o.checks.some(function (x) { return x.s === 'risk' || x.s === 'fix'; }) ? ['verdictFix', 'verdictFixSub'] : ['verdictOk', 'verdictOkSub'];
    var rows = [
      [L.size, (o.file.size / 1048576).toFixed(1) + ' MB'],
      [L.dur, (o.media.duration || 0) + ' s']
    ];
    if (o.kind === 'video') { rows.push([L.res, o.media.width + ' x ' + o.media.height]); rows.push([L.aspect, o.media.aspect || '—']); rows.push([L.fps, o.media.fps ? o.media.fps + ' fps' : L.unknown]); }
    rows.push([L.container, (o.file.ext || '?').toUpperCase() + (o.file.type ? ' · ' + o.file.type : '')]);
    if (o.audio) {
      rows.push([L.sampleRate, o.audio.sampleRate + ' Hz']);
      rows.push([L.channels, o.audio.channels + ' (' + (o.audio.channels > 1 ? L.stereo : L.mono) + ')']);
      rows.push([L.loud, o.audio.loudness + ' LUFS (' + L.approx + ')']);
      rows.push([L.peak, o.audio.peak + ' dBTP (' + L.approx + ')']);
      rows.push([L.clip, o.audio.clipped + ' ' + L.clips]);
      rows.push([L.silent, o.audio.silenceStart + ' s / ' + o.audio.silenceEnd + ' s']);
    }
    var html = '<div class="localcard"><div class="localhead"><span class="localtag">' + esc(L.title) + '</span><h2>' + esc(o.file.name) + '</h2>' +
      '<p class="ondevice">' + esc(L.onDevice) + '</p></div>';
    html += '<div class="localverdict ' + (head[0] === 'verdictOk' ? 'ok' : 'fix') + '"><b>' + esc(L[head[0]]) + '</b><span>' + esc(L[head[1]]) + '</span></div>';
    if (issues.length) {
      html += '<h3 class="localt">' + esc(L.fixList) + '</h3><ul class="localfixes">' + issues.map(function (x) {
        var label = labelFor(x, L, o);
        return '<li class="' + x.s + '"><span class="dot ' + x.s + '"></span><div><b>' + esc(label) + '</b>' + (x.v != null ? ' <span class="badge">' + esc(x.v) + '</span>' : '') + '</div></li>';
      }).join('') + '</ul>';
    }
    html += '<h3 class="localt">' + esc(L.notes) + '</h3><dl class="localrows">' + rows.map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd><bdi>' + esc(r[1]) + '</bdi></dd></div>';
    }).join('') + '</dl>';
    if (o.bigFile) html += '<p class="localfoot">' + esc(L.bigFile) + '</p>';
    html += '<p class="localwarn"><b>' + esc(L.notChecked) + '</b> ' + esc(L.noClaim) + '</p></div>';
    return html;
  }

  var API = { analyzeFile: analyzeFile, renderLocal: renderLocal, COPY: COPY, _math: { kCoeffs: kCoeffs, biquad: biquad, loudness: loudness, peak: peak, clipped: clipped, silenceEdges: silenceEdges } };
  if (typeof window !== 'undefined') window.BeeScanLocal = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
