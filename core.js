/* BeeScan analysis core — public YouTube data only. Runs in the visitor's browser; nothing here posts to a server of ours. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BeeScanCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var API = 'https://www.googleapis.com/youtube/v3/';

  var POLICY = {
    profanity: { risk: 1, w: ['fuck', 'fucking', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'dickhead', 'شرموط', 'قحبة', 'عرص', 'خول', 'طيز'] },
    adult: { risk: 1, w: ['porn', 'nude', 'naked', 'erotic', 'onlyfans', 'sex tape', 'xxx', 'سكس', 'عاري', 'إباحي', 'اباحي'] },
    violence: { risk: 1, w: ['murder', 'killing', 'gore', 'beheading', 'massacre', 'torture', 'قتل', 'ذبح', 'تعذيب', 'جثة'] },
    weapons: { risk: 1, w: ['firearm', 'rifle', 'ammo', 'pistol', 'silencer', 'ak47', 'بندقية', 'مسدس', 'رصاص'] },
    drugs: { risk: 1, w: ['cocaine', 'heroin', 'marijuana', 'cannabis', 'meth', 'مخدرات', 'حشيش', 'كوكايين', 'هيروين'] },
    gambling: { risk: 1, w: ['casino', 'betting', 'gambling', 'poker', 'roulette', 'قمار', 'مراهنات', 'كازينو'] },
    dishonest: { risk: 1, w: ['cracked', 'keygen', 'pirated', 'torrent', 'hacked account', 'كراك', 'مكرك', 'مقرصن'] },
    hate: { risk: 1, w: ['nazi', 'white power', 'ethnic cleansing', 'كراهية', 'عنصري'] },
    medical: { risk: 0, w: ['miracle cure', 'cures cancer', 'cure for', 'علاج نهائي', 'معجزة', 'يشفي من'] },
    money: { risk: 0, w: ['guaranteed income', 'get rich quick', 'make $', 'passive income guaranteed', 'ربح مضمون', 'مليونير في يوم'] },
    shocking: { risk: 0, w: ['graphic footage', 'dead body', 'disturbing', 'صادم', 'مقزز'] },
    tobacco: { risk: 0, w: ['cigarette', 'vaping', 'tobacco', 'سجائر', 'تدخين', 'تبغ'] }
  };

  function num(v) { var n = parseInt(v || 0, 10); return isNaN(n) ? 0 : n; }

  function isoToSec(iso) {
    var m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(iso || '');
    if (!m) return 0;
    return num(m[1]) * 86400 + num(m[2]) * 3600 + num(m[3]) * 60 + Math.round(parseFloat(m[4] || 0));
  }

  function extractId(s) {
    s = String(s || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    var m = s.match(/(?:v=|\/shorts\/|\/embed\/|\/live\/|\/v\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  function scanPolicy(text) {
    var low = ' ' + String(text || '').toLowerCase() + ' ';
    var found = [];
    Object.keys(POLICY).forEach(function (cat) {
      POLICY[cat].w.forEach(function (w) {
        var needle = w.toLowerCase();
        var hit = /[a-z]/.test(needle)
          ? new RegExp('(^|[^a-z])' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(low)
          : low.indexOf(needle) !== -1;
        if (hit) found.push({ cat: cat, w: w, risk: POLICY[cat].risk });
      });
    });
    return found;
  }

  function build(v, ch, recent, maxres) {
    var c = [];
    var add = function (code, g, s, n) { c.push(n == null ? { c: code, g: g, s: s } : { c: code, g: g, s: s, n: n }); };
    var tl = v.titleLen;
    add('title_len', 'meta', tl >= 30 && tl <= 70 ? 'pass' : tl < 30 ? 'fix' : tl <= 100 ? 'warn' : 'fix', tl);
    var words = v.title.split(/\s+/).filter(Boolean);
    var caps = words.filter(function (w) { return w.length > 2 && w === w.toUpperCase() && /[A-Z]/.test(w); }).length;
    add('title_caps', 'meta', words.length && caps / words.length > 0.5 ? 'warn' : 'pass');
    var emoji = (v.title.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || []).length;
    add('title_emoji', 'meta', emoji > 2 ? 'warn' : 'pass', emoji || null);
    var cb = /(you won'?t believe|shocking|gone wrong|exposed|must see|100% true|لا تصدق|صادم|مذهل)/i.test(v.title);
    add('title_clickbait', 'meta', cb ? 'warn' : 'pass');
    add('desc_len', 'meta', v.descLen >= 300 ? 'pass' : v.descLen >= 150 ? 'warn' : 'fix', v.descLen);
    var first = v.desc.slice(0, 150).toLowerCase();
    var tWords = v.title.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 3; });
    var hook = tWords.some(function (w) { return first.indexOf(w) !== -1; });
    add('desc_hook', 'meta', hook ? 'pass' : 'warn');
    var tagsHash = (v.desc.match(/#[\w\u0600-\u06FF]+/g) || []).length;
    add('desc_hashtags', 'meta', tagsHash === 0 ? 'warn' : tagsHash <= 3 ? 'pass' : tagsHash <= 15 ? 'warn' : 'risk', tagsHash);
    var chapters = /(^|\n)\s*0?0:00/.test(v.desc);
    add('desc_chapters', 'meta', chapters ? 'pass' : 'warn');
    var tn = v.tags.length;
    add(tn > 20 ? 'tags_many' : tn < 5 ? 'tags_thin' : 'tags_ok', 'meta', tn === 0 ? 'fix' : tn < 5 ? 'warn' : tn <= 20 ? 'pass' : 'warn', tn);
    add('tags_chars', 'meta', v.tagsChars > 500 ? 'risk' : 'pass', v.tagsChars);
    var seen = {}, dup = false;
    v.tags.forEach(function (x) { var k = String(x).toLowerCase(); if (seen[k]) dup = true; seen[k] = 1; });
    add('tags_dup', 'meta', dup ? 'warn' : 'pass');
    add('lang_missing', 'meta', v.lang ? 'pass' : 'warn');
    add('audio_lang_missing', 'meta', v.audioLang ? 'pass' : 'info');
    add('captions_missing', 'meta', v.caption ? 'pass' : 'warn');
    add('thumb_maxres', 'meta', maxres ? 'pass' : 'warn');
    add('made_for_kids', 'tech', v.madeForKids ? 'risk' : 'pass');
    add('not_embeddable', 'tech', v.embeddable ? 'pass' : 'warn');
    add('region_blocked', 'tech', v.regionBlocked.length ? 'warn' : 'pass');
    add('duration_short', 'tech', v.durationSec && v.durationSec <= 180 ? 'info' : 'pass', v.durationSec);
    add('definition_sd', 'tech', v.definition === 'sd' ? 'warn' : 'pass');
    add('comments_off', 'tech', v.comments === null ? 'warn' : 'pass');
    var hits = scanPolicy(v.title + ' ' + v.desc + ' ' + v.tags.join(' '));
    var cats = [];
    hits.forEach(function (h) { if (cats.indexOf(h.cat) === -1) cats.push(h.cat); });
    if (!cats.length) add('policy_clean', 'policy', 'pass');
    cats.forEach(function (cat) {
      c.push({ c: 'policy_' + cat, g: 'policy', s: POLICY[cat].risk ? 'risk' : 'warn' });
    });
    add('ch_subs', 'channel', ch.subs >= 1000 ? 'pass' : ch.subs >= 500 ? 'warn' : 'fix', ch.subs);
    add('ch_uploads90', 'channel', recent.n >= 3 ? 'pass' : 'warn', recent.n);
    add('ch_cadence', 'channel', recent.perWeek >= 1 ? 'pass' : recent.perWeek > 0 ? 'warn' : 'fix', recent.perWeek);
    add('ch_desc', 'channel', ch.descLen >= 120 ? 'pass' : 'warn');
    add('ch_keywords', 'channel', ch.keywords ? 'pass' : 'warn');
    add('ch_views', 'channel', recent.median >= 100 ? 'pass' : recent.median >= 20 ? 'warn' : 'fix', recent.median);

    var score = { meta: 0, policy: 0, channel: 0, tech: 0 };
    var pts = { meta: 0, policy: 0, channel: 0, tech: 0 };
    var max = { meta: 0, policy: 0, channel: 0, tech: 0 };
    var weight = { pass: 1, info: 0.7, warn: 0.4, fix: 0, risk: 0 };
    c.forEach(function (x) {
      var g = x.g;
      var w = g === 'tech' ? 2 : 3;
      max[g] += w;
      pts[g] += w * (weight[x.s] != null ? weight[x.s] : 0.5);
    });
    score.meta = Math.round((pts.meta / max.meta) * 40);
    score.policy = Math.round((pts.policy / max.policy) * 25);
    score.channel = Math.round((pts.channel / max.channel) * 20);
    score.tech = Math.round((pts.tech / max.tech) * 15);
    return { checks: c, score: { total: score.meta + score.policy + score.channel + score.tech, parts: score } };
  }

  function isBrowser() { return typeof window !== 'undefined' && typeof document !== 'undefined'; }

  function hasMaxres(id) {
    if (isBrowser()) {
      return new Promise(function (resolve) {
        var img = new Image();
        var done = false;
        var finish = function (val) { if (!done) { done = true; resolve(val); } };
        setTimeout(function () { finish(false); }, 5000);
        img.onload = function () { finish(img.naturalWidth >= 1200); };
        img.onerror = function () { finish(false); };
        img.src = 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
      });
    }
    return fetch('https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg', { method: 'HEAD' })
      .then(function (r) { return r.ok && num(r.headers.get('content-length')) > 5000; })
      .catch(function () { return false; });
  }

  function yt(key, ep, params) {
    var u = new URL(API + ep);
    Object.keys(params || {}).forEach(function (k) { if (params[k]) u.searchParams.set(k, params[k]); });
    u.searchParams.set('key', key);
    return fetch(u.toString(), { headers: { accept: 'application/json' } }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          var msg = 'http_' + r.status, reasons = [];
          try {
            var e = JSON.parse(t).error || {};
            if (e.message) msg = e.message;
            reasons = (e.errors || []).concat(e.details || []).map(function (x) { return x.reason; });
          } catch (e) {}
          var err = new Error(msg); err.status = r.status; err.reasons = reasons; throw err;
        });
      }
      return r.json();
    });
  }

  /* Full report for one video id. Same shape as the serverless endpoint used to return. */
  function analyzeWithKey(key, idOrUrl) {
    var id = extractId(idOrUrl);
    if (!id) return Promise.resolve({ ok: false, error: 'bad_url' });
    if (!key) return Promise.resolve({ ok: false, error: 'no_key' });
    var now = Date.now();
    return yt(key, 'videos', { part: 'snippet,contentDetails,statistics,status,topicDetails', id: id }).then(function (vres) {
      if (!vres.items || !vres.items.length) return { ok: false, error: 'not_found' };
      var it = vres.items[0], sn = it.snippet || {}, cd = it.contentDetails || {}, st = it.statistics || {}, sa = it.status || {};
      return yt(key, 'channels', { part: 'snippet,statistics,brandingSettings,contentDetails,status', id: sn.channelId }).then(function (cres) {
        var ch = (cres.items && cres.items[0]) || {};
        var chSt = ch.statistics || {}, chSn = ch.snippet || {}, chBr = (ch.brandingSettings || {}).channel || {};
        var recent = { n: 0, shorts: 0, longs: 0, median: 0, views30: 0, perWeek: 0 };
        var ups = (ch.contentDetails || {}).relatedPlaylists || {};
        var chain = ups.uploads
          ? yt(key, 'playlistItems', { part: 'contentDetails', playlistId: ups.uploads, maxResults: 50 }).then(function (pl) {
              var ids = (pl.items || []).map(function (x) { return (x.contentDetails || {}).videoId; }).filter(Boolean);
              if (!ids.length) return null;
              return yt(key, 'videos', { part: 'contentDetails,statistics,snippet', id: ids.join(',') });
            }).catch(function () { return null; })
          : Promise.resolve(null);
        return chain.then(function (vr) {
          if (vr && vr.items) {
            var views = [], c30 = now - 30 * 86400000, c28 = now - 28 * 86400000, in28 = 0;
            vr.items.forEach(function (x) {
              var sec = isoToSec((x.contentDetails || {}).duration);
              var vw = num((x.statistics || {}).viewCount);
              var pub = Date.parse((x.snippet || {}).publishedAt || '') || 0;
              recent.n++;
              if (sec && sec <= 180) recent.shorts++; else recent.longs++;
              views.push(vw);
              if (pub > c30) recent.views30 += vw;
              if (pub > c28) in28++;
            });
            views.sort(function (a, b) { return a - b; });
            recent.median = views.length ? views[Math.floor(views.length / 2)] : 0;
            recent.perWeek = Math.round((in28 / 4) * 10) / 10;
          }
          return hasMaxres(id).then(function (maxres) {
            var v = {
              id: id, url: 'https://www.youtube.com/watch?v=' + id, title: sn.title || '', titleLen: (sn.title || '').length,
              descLen: (sn.description || '').length, tags: sn.tags || [], tagsChars: (sn.tags || []).join(',').length,
              categoryId: sn.categoryId || '', publishedAt: sn.publishedAt || '', channelTitle: sn.channelTitle || '',
              durationSec: isoToSec(cd.duration), definition: cd.definition || '', caption: !!cd.caption,
              embeddable: sa.embeddable !== false, madeForKids: sa.madeForKids === true,
              regionBlocked: (cd.regionRestriction && cd.regionRestriction.blocked) || [],
              views: num(st.viewCount), likes: num(st.likeCount),
              comments: st.commentCount === undefined ? null : num(st.commentCount),
              lang: sn.defaultLanguage || '', audioLang: sn.defaultAudioLanguage || '',
              thumbUrl: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'
            };
            v.desc = sn.description || '';
            var chOut = {
              id: sn.channelId, title: chSn.title || sn.channelTitle || '', subs: num(chSt.subscriberCount),
              videos: num(chSt.videoCount), views: num(chSt.viewCount), country: chSn.country || '',
              descLen: (chSn.description || '').length, keywords: chBr.keywords || '',
              madeForKids: (ch.status || {}).madeForKids === true, recent: recent
            };
            var built = build(v, chOut, recent, maxres);
            delete v.desc;
            return { ok: true, cached: false, fetchedAt: new Date().toISOString(), video: v, channel: chOut, checks: built.checks, score: built.score };
          });
        });
      });
    });
  }

  return { POLICY: POLICY, num: num, isoToSec: isoToSec, extractId: extractId, scanPolicy: scanPolicy, build: build, hasMaxres: hasMaxres, analyzeWithKey: analyzeWithKey };
});
