/* BeeScan analysis endpoint — public YouTube data only, no user data stored. */
const core = require('../core.js');
const KEY = process.env.YT_API_KEY || '';
const DAILY_CAP = 400;
const TTL = 6 * 3600 * 1000;
const cache = new Map();
const rate = new Map();
let budget = { day: '', n: 0 };

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const q = (req.query && (req.query.v || req.query.url)) || '';
  if (!KEY) return res.status(500).json({ ok: false, error: 'no_key' });
  const id = core.extractId(q);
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
    const out = await core.analyzeWithKey(KEY, id);
    budget.n += out.ok ? 4 : 1;
    if (out.ok) { cache.set(id, { t: now, d: out }); if (cache.size > 500) cache.delete(cache.keys().next().value); }
    return res.status(200).json(out);
  } catch (e) {
    if (e && e.status === 403 && /quota/i.test(e.message)) return res.status(200).json({ ok: false, error: 'daily_limit' });
    return res.status(200).json({ ok: false, error: 'server', message: String(e && e.message || e) });
  }
};
