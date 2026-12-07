/* BeeScan analysis endpoint — public YouTube data only, no user data stored. */
const API = 'https://www.googleapis.com/youtube/v3/';
const KEY = process.env.YT_API_KEY || '';
const DAILY_CAP = 400;
const TTL = 6 * 3600 * 1000;
const cache = new Map();
const rate = new Map();
let budget = { day: '', n: 0 };

const POLICY = {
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

function num(v) { const n = parseInt(v || 0, 10); return isNaN(n) ? 0 : n; }
function isoToSec(iso) {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(iso || '');
  if (!m) return 0;
  return num(m[1]) * 86400 + num(m[2]) * 3600 + num(m[3]) * 60 + Math.round(parseFloat(m[4] || 0));
}
function extractId(s) {
  s = String(s || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|\/shorts\/|\/embed\/|\/live\/|\/v\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}
async function yt(ep, params) {
  const u = new URL(API + ep);
  Object.entries(params).forEach(([k, v]) => { if (v) u.searchParams.set(k, v); });
  u.searchParams.set('key', KEY);
  const r = await fetch(u, { headers: { accept: 'application/json' } });
  if (!r.ok) {
    let msg = 'http_' + r.status;
    try { const j = await r.json(); msg = (j.error && j.error.message) || msg; } catch (e) {}
    const err = new Error(msg); err.status = r.status; throw err;
  }
  return r.json();
}
async function hasMaxres(id) {
  try {
    const r = await fetch('https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg', { method: 'HEAD' });
    const len = num(r.headers.get('content-length'));
    return r.ok && len > 5000;
  } catch (e) { return false; }
}
function scanPolicy(text) {
  const low = ' ' + text.toLowerCase() + ' ';
  const found = [];
  Object.entries(POLICY).forEach(([cat, def]) => {
    def.w.forEach((w) => {
      const needle = w.toLowerCase();
      const hit = /[a-z]/.test(needle) ? new RegExp('(^|[^a-z])' + needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(low) : low.includes(needle);
      if (hit) found.push({ cat: cat, w: w, risk: def.risk });
    });
  });
  return found;
}
function build(v, ch, recent, maxres) {
  const c = [];
  const add = (code, g, s, n) => c.push(n == null ? { c: code, g: g, s: s } : { c: code, g: g, s: s, n: n });
  const tl = v.titleLen;
  add('title_len', 'meta', tl >= 30 && tl <= 70 ? 'pass' : tl < 30 ? 'fix' : tl <= 100 ? 'warn' : 'fix', tl);
  const words = v.title.split(/\s+/).filter(Boolean);
  const caps = words.filter((w) => w.length > 2 && w === w.toUpperCase() && /[A-Z]/.test(w)).length;
  add('title_caps', 'meta', words.length && caps / words.length > 0.5 ? 'warn' : 'pass');
  const emoji = (v.title.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || []).length;
  add('title_emoji', 'meta', emoji > 2 ? 'warn' : 'pass', emoji || null);
  const cb = /(you won'?t believe|shocking|gone wrong|exposed|must see|100% true|لا تصدق|صادم|مذهل)/i.test(v.title);
  add('title_clickbait', 'meta', cb ? 'warn' : 'pass');
  add('desc_len', 'meta', v.descLen >= 300 ? 'pass' : v.descLen >= 150 ? 'warn' : 'fix', v.descLen);
  const first = v.desc.slice(0, 150).toLowerCase();
  const tWords = v.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const hook = tWords.some((w) => first.includes(w));
  add('desc_hook', 'meta', hook ? 'pass' : 'warn');
  const tagsHash = (v.desc.match(/#[\w\u0600-\u06FF]+/g) || []).length;
  add('desc_hashtags', 'meta', tagsHash === 0 ? 'warn' : tagsHash <= 3 ? 'pass' : tagsHash <= 15 ? 'warn' : 'risk', tagsHash);
  const chapters = /(^|\n)\s*0?0:00/.test(v.desc);
  add('desc_chapters', 'meta', chapters ? 'pass' : 'warn');
  add('tags_count', 'meta', v.tags.length === 0 ? 'fix' : v.tags.length < 5 ? 'warn' : v.tags.length <= 20 ? 'pass' : 'warn', v.tags.length);
  add('tags_chars', 'meta', v.tagsChars > 500 ? 'risk' : 'pass', v.tagsChars);
  const dup = v.tags.length !== new Set(v.tags.map((x) => x.toLowerCase())).size;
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
  const hits = scanPolicy(v.title + ' ' + v.desc + ' ' + v.tags.join(' '));
  const cats = [...new Set(hits.map((h) => h.cat))];
  if (!cats.length) add('policy_clean', 'policy', 'pass');
  cats.forEach((cat) => {
    const risk = POLICY[cat].risk;
    c.push({ c: 'policy_' + cat, g: 'policy', s: risk ? 'risk' : 'warn' });
  });
  add('ch_subs', 'channel', ch.subs >= 1000 ? 'pass' : ch.subs >= 500 ? 'warn' : 'fix', ch.subs);
  add('ch_uploads90', 'channel', recent.n >= 3 ? 'pass' : 'warn', recent.n);
  add('ch_cadence', 'channel', recent.perWeek >= 1 ? 'pass' : recent.perWeek > 0 ? 'warn' : 'fix', recent.perWeek);
  add('ch_desc', 'channel', ch.descLen >= 120 ? 'pass' : 'warn');
  add('ch_keywords', 'channel', ch.keywords ? 'pass' : 'warn');
  add('ch_views', 'channel', recent.median >= 100 ? 'pass' : recent.median >= 20 ? 'warn' : 'fix', recent.median);

  const score = { meta: 0, policy: 0, channel: 0, tech: 0 };
  const pts = { meta: { pass: 0, max: 0 }, policy: { pass: 0, max: 0 }, channel: { pass: 0, max: 0 }, tech: { pass: 0, max: 0 } };
  const weight = { pass: 1, info: 0.7, warn: 0.4, fix: 0, risk: 0 };
  c.forEach((x) => {
    const g = x.g;
    const w = g === 'meta' ? 3 : g === 'tech' ? 2 : g === 'channel' ? 3 : 3;
    pts[g].max += w;
    pts[g].pass += w * (weight[x.s] != null ? weight[x.s] : 0.5);
  });
  score.meta = Math.round((pts.meta.pass / pts.meta.max) * 40);
  score.policy = Math.round((pts.policy.pass / pts.policy.max) * 25);
  score.channel = Math.round((pts.channel.pass / pts.channel.max) * 20);
  score.tech = Math.round((pts.tech.pass / pts.tech.max) * 15);
  const total = score.meta + score.policy + score.channel + score.tech;
  return { checks: c, score: { total: total, parts: score } };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const q = (req.query && (req.query.v || req.query.url)) || '';
  if (!KEY) return res.status(500).json({ ok: false, error: 'no_key' });
  const id = extractId(q);
  if (!id) return res.status(200).json({ ok: false, error: 'bad_url' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now();
  if (rate.has(ip) && now - rate.get(ip) < 3000) return res.status(200).json({ ok: false, error: 'slow_down' });
  rate.set(ip, now);

  const dayKey = new Date().toISOString().slice(0, 10);
  if (budget.day !== dayKey) budget = { day: dayKey, n: 0 };
  if (budget.n >= DAILY_CAP) return res.status(200).json({ ok: false, error: 'daily_limit' });

  const hit = cache.get(id);
  if (hit && now - hit.t < TTL) { const d = Object.assign({}, hit.d); d.cached = true; return res.status(200).json(d); }

  try {
    const vres = await yt('videos', { part: 'snippet,contentDetails,statistics,status,topicDetails', id: id });
    budget.n++;
    if (!vres.items || !vres.items.length) return res.status(200).json({ ok: false, error: 'not_found' });
    const it = vres.items[0], sn = it.snippet || {}, cd = it.contentDetails || {}, st = it.statistics || {}, sa = it.status || {};
    const cres = await yt('channels', { part: 'snippet,statistics,brandingSettings,contentDetails,status', id: sn.channelId });
    budget.n++;
    const ch = (cres.items && cres.items[0]) || {};
    const chSt = ch.statistics || {}, chSn = ch.snippet || {}, chBr = (ch.brandingSettings || {}).channel || {};
    const recent = { n: 0, shorts: 0, longs: 0, median: 0, views30: 0, perWeek: 0 };
    try {
      const ups = (ch.contentDetails || {}).relatedPlaylists || {};
      if (ups.uploads) {
        const pl = await yt('playlistItems', { part: 'contentDetails', playlistId: ups.uploads, maxResults: 50 });
        budget.n++;
        const ids = (pl.items || []).map((x) => x.contentDetails.videoId).filter(Boolean);
        if (ids.length) {
          const vr = await yt('videos', { part: 'contentDetails,statistics,snippet', id: ids.join(',') });
          budget.n++;
          const views = [], c30 = now - 30 * 86400000, c28 = now - 28 * 86400000;
          let in28 = 0;
          (vr.items || []).forEach((x) => {
            const sec = isoToSec((x.contentDetails || {}).duration);
            const vw = num((x.statistics || {}).viewCount);
            const pub = Date.parse((x.snippet || {}).publishedAt || '') || 0;
            recent.n++; if (sec && sec <= 180) recent.shorts++; else recent.longs++;
            views.push(vw);
            if (pub > c30) recent.views30 += vw;
            if (pub > c28) in28++;
          });
          views.sort((a, b) => a - b);
          recent.median = views.length ? views[Math.floor(views.length / 2)] : 0;
          recent.perWeek = Math.round((in28 / 4) * 10) / 10;
        }
      }
    } catch (e) {}
    const maxres = await hasMaxres(id);
    const v = {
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
    const chOut = {
      id: sn.channelId, title: chSn.title || sn.channelTitle || '', subs: num(chSt.subscriberCount),
      videos: num(chSt.videoCount), views: num(chSt.viewCount), country: chSn.country || '',
      descLen: (chSn.description || '').length, keywords: chBr.keywords || '',
      madeForKids: (ch.status || {}).madeForKids === true, recent: recent
    };
    const built = build(v, chOut, recent, maxres);
    delete v.desc;
    const out = { ok: true, cached: false, fetchedAt: new Date().toISOString(), video: v, channel: chOut, checks: built.checks, score: built.score };
    cache.set(id, { t: now, d: out });
    if (cache.size > 500) cache.delete(cache.keys().next().value);
    return res.status(200).json(out);
  } catch (e) {
    if (e && e.status === 403 && /quota/i.test(e.message)) return res.status(200).json({ ok: false, error: 'daily_limit' });
    return res.status(200).json({ ok: false, error: 'server', message: String(e && e.message || e) });
  }
};
