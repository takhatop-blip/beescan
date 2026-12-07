/* BeeScan front end — bilingual, static, talks to the analysis API. */
const API = '/api/analyze';
const KEY = window.BEESCAN_KEY || '';
const TTL = 6 * 3600 * 1000;
function cacheGet(id){ try { var r = JSON.parse(localStorage.getItem('bs:' + id) || 'null'); if (r && Date.now() - r.t < TTL) return r.d; } catch (e) {} return null; }
function cacheSet(id, d){ try { localStorage.setItem('bs:' + id, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} }

/* analytics: one helper, three events, no personal data */
function track(name, params){
  try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
}

const I18N = {
en: {
  eyebrow:'Free · Bilingual · No account needed',
  h1:'Is your video ready to earn?',
  lede:'Paste a YouTube link. We read what YouTube makes public about the video and its channel, check it against the monetization and advertiser-friendly rules, and tell you in plain words what to fix — title, description, tags, thumbnail, captions, channel progress.',
  analyze:'Check video', sampleLabel:'Try one:',sample1:'A tech review',sample2:'A cooking video',fileBtn:'Choose a file',share:'Share result',shareCopied:'Link copied',shareText:'{n}/100 on BeeScan — is this video ready to earn?',fileHint:'or drop a video or audio file here — analysed on your device, never uploaded',
  honesty:'Watch time, retention and revenue are private to the channel owner. We never guess them — anything only you can see, we say so.',
  howTitle:'How it works',
  how1t:'Paste the link', how1d:'A full URL, a Shorts link, a youtu.be link, or the 11-character video ID.',
  how2t:'We read the public data', how2d:'Title, description, tags, category, language, captions flag, thumbnail resolution, duration, views, and the channel\u2019s size and recent uploads — from the YouTube Data API.',
  how3t:'You get a fix list', how3d:'Each item says what is wrong, why it matters, and what to change. Copy the list into your notes and work through it before you publish.',
  checksTitle:'What we check',
  c1t:'Title and description', c1d:'Length against what YouTube actually displays, keyword use, hashtag count, chapter timestamps, links, all-caps and clickbait wording.',
  c2t:'Tags and category', c2d:'Tag count and the 500-character limit, duplicates, and whether a category and language are set.',
  c3t:'Thumbnail and captions', c3d:'Whether a max-resolution thumbnail exists, and whether captions are published at all.',
  c4t:'Advertiser-friendly risk', c4d:'A keyword scan of the title, description and tags against the fourteen topics advertisers avoid — profanity, violence, adult content, drugs, firearms, gambling, medical claims, dishonest behaviour and more.',
  c5t:'Channel progress', c5d:'Subscribers against the 1,000 threshold, uploads in the last 90 days, publishing pace, and how recent videos are doing on views.',
  c6t:'Technical basics', c6d:'Duration and format (Shorts or long-form), HD or SD, embeddable, region blocks, and the made-for-kids setting.',
  limitsTitle:'What we cannot see — and will not invent',
  lim1:'Watch time and average view duration', lim2:'Audience retention and impressions click-through rate',
  lim3:'Traffic sources, returning viewers, subscriber growth', lim4:'Revenue, RPM and the ad types served on the video',
  lim5:'Community Guidelines strikes and any private monetization decision',
  limNote:'Those live in YouTube Studio and are visible only to the channel owner. A tool that shows you a number for them from a public link is making it up. Open Studio → Analytics for the real thing, and treat this page as the checklist you work through before you publish.',
  limNote2:'Monetization is decided by YouTube, not by this page. We check the public rules and the public data; the final call is theirs.',
  faqTitle:'Questions',
  q1:'Does this tell me if my channel is monetized?', a1:'No. Whether a channel is in the YouTube Partner Program is not public data. We check the thresholds and the video itself, and show you how far the channel is from the published requirements.',
  q2:'Is the score YouTube\u2019s score?', a2:'No. It is our checklist score: how much of the published guidance this video already satisfies. It is a work order, not a verdict.',
  q3:'Does a green result mean the video will earn?', a3:'No. It means the public checks pass. YouTube still reviews the whole channel, and ad suitability depends on context a keyword scan cannot read.',
  q4:'What are the current thresholds?', a4:'1,000 subscribers with 4,000 public watch hours in the last 12 months, or 1,000 subscribers with 10 million Shorts views in the last 90 days. In some countries there is also a lower tier for fan funding only, not ads: 500 subscribers with 3 public uploads in 90 days, plus 3,000 watch hours or 3 million Shorts views. Rules checked December 2026 — always confirm in YouTube\u2019s own help pages, linked below.',
  q5:'Do you store my link?', a5:'The link is checked in your own browser, straight against the public YouTube API. The result is kept in your browser for six hours so repeat checks cost nothing, and files you drop never leave your device. We keep no accounts, no profiles and no history of what you looked up.',
  footTag:'A free readiness check for YouTube creators. Arabic and English.',
  footPrivacy:'Privacy', footGuides:'Guides', footAbout:'About', footYpp:'YouTube Partner Program rules', footAfg:'Advertiser-friendly guidelines',
  footFine:'Not affiliated with, endorsed by, or operated by YouTube or Google. Rules checked December 2026.',
  installApp:'Install app',
  loading:'Reading the public data…',
  verdictReady:'Looks ready', verdictFixes:'Needs fixes', verdictNot:'Not ready yet',
  vReadySub:'The public checks pass. Work the small items below, then publish.',
  vFixesSub:'The video is close. Fix the items below before you publish — most are quick edits.',
  vNotSub:'Several basics are missing or risky. Fix the list below before this video goes out.',
  scoreLabel:'checklist score', notYouTube:'Not a YouTube score',
  partMeta:'Metadata', partPolicy:'Ad-friendly', partChannel:'Channel', partTech:'Technical',
  badgeRisk:'{n} ad-suitability flag(s)', badgeRisk0:'No ad-suitability flags', badgeSubs:'{n} subscribers',
  fixFirst:'Fix these first', fixNone:'Nothing urgent in the public data. Keep the same standards on the next upload.',
  videocardPublished:'Published', views:'views', likes:'likes', duration:'Duration', subs:'subscribers',
  secMeta:'Video & metadata', secPolicy:'Advertiser-friendly scan', secChannel:'Channel readiness', secTech:'Technical', secPrivate:'What only you can see',
  copyList:'Copy the fix list', copied:'Copied', openVideo:'Open on YouTube', recheck:'Re-check',
  channelProgress:'Progress to 1,000 subscribers',
  privateNote:'Watch time, retention, CTR, traffic sources and revenue are in YouTube Studio → Analytics. They are not public, so this page does not show them.',
  scanClean:'No flagged terms in the title, description or tags. Context is still judged by YouTube, not by a keyword scan.',
  scanIntro:'These are the topics that put ads at risk. A match is a signal to review, not a verdict — context decides.',
  cached:'Cached result', fresh:'Fresh result',
  errBad:'That link does not look like a YouTube video. Paste a watch, Shorts, youtu.be or embed link.',
  errNotFound:'YouTube has no public video with that ID. It may be private, deleted, or the link may be mistyped.',
  errLimit:'The daily analysis limit is reached. Try again tomorrow — the limit protects a shared API quota.',
  errServer:'The checker could not reach YouTube just now. Try again in a minute.',
  errNet:'Could not reach the checker. Check your connection and try again.',
  unknown:'Not public',
  category:'Category', publishedOn:'Published', langSet:'Language set', audioLang:'Audio language'
},
ar: {
  eyebrow:'مجاني · بلغتين · بدون حساب',
  h1:'هل فيديوك جاهز للربح؟',
  lede:'الصق لينك فيديو يوتيوب. بنقرأ اللي يوتيوب بيعلنه عن الفيديو والقناة، ونقارنه بقواعد تحقيق الربح وقواعد المحتوى المناسب للمعلنين، ونقولك بالبلدي إيه اللي يتصلح: العنوان، الوصف، الكلمات المفتاحية، الصورة المصغرة، الترجمة، وحالة القناة.',
  analyze:'افحص الفيديو', sampleLabel:'جرّب واحد:',sample1:'مراجعة تقنية',sample2:'فيديو طبخ',fileBtn:'اختار ملف',share:'شارك النتيجة',shareCopied:'تم نسخ الرابط',shareText:'{n}/١٠٠ على BeeScan — الفيديو ده جاهز للربح؟',fileHint:'أو اسحب ملف فيديو أو صوت هنا — التحليل على جهازك، والملف ما بيترفعش',
  honesty:'وقت المشاهدة والاحتفاظ والأرباح دي حاجات صاحب القناة بس. إحنا مش بنخمّنها — وأي حاجة تشوفها إنت لوحدك بنقولك عليها.',
  howTitle:'بيشتغل إزاي',
  how1t:'الصق اللينك', how1d:'لينك كامل، أو لينك شورت، أو youtu.be، أو كود الفيديو ١١ حرف.',
  how2t:'بنقرأ البيانات العامة', how2d:'العنوان، الوصف، الكلمات المفتاحية، التصنيف، اللغة، وجود ترجمة، دقة الصورة المصغرة، المدة، المشاهدات، وحجم القناة وآخر فيديوهاتها — من YouTube Data API.',
  how3t:'بتاخد قائمة إصلاحات', how3d:'كل بند بيقول إيه الغلط، وليه مهم، وإيه اللي يتغيّر. انسخ القائمة واشتغل عليها قبل النشر.',
  checksTitle:'بنفحص إيه',
  c1t:'العنوان والوصف', c1d:'الطول بالنسبة للي يوتيوب بيعرضه فعلًا، استخدام الكلمات المفتاحية، عدد الهاشتاجات، التوقيتات، اللينكات، الكتابة كابيتال، والعناوين المبالغ فيها.',
  c2t:'الكلمات المفتاحية والتصنيف', c2d:'عدد الكلمات وحد الـ٥٠٠ حرف، التكرار، وهل في تصنيف ولغة محددة.',
  c3t:'الصورة المصغرة والترجمة', c3d:'هل في صورة بأعلى دقة، وهل في ترجمة منشورة أصلًا.',
  c4t:'مخاطر مناسبته للمعلنين', c4d:'فحص كلمات العنوان والوصف والكلمات المفتاحية على الموضوعات اللي المعلنين بيبعدوا عنها — السباب، العنف، المحتوى للكبار، المخدرات، الأسلحة، القمار، الادعاءات الطبية، السلوك غير الأمين وغيرها.',
  c5t:'تقدم القناة', c5d:'المشتركين مقابل حد الـ١٠٠٠، عدد الفيديوهات في آخر ٩٠ يوم، انتظام النشر، وأداء آخر الفيديوهات في المشاهدات.',
  c6t:'الأساسيات التقنية', c6d:'المدة والشكل (شورت ولا طويل)، الدقة HD ولا SD، إمكانية التضمين، الحجب الجغرافي، وإعداد المحتوى للأطفال.',
  limitsTitle:'اللي مش بنشوفه — ومش بنخترعه',
  lim1:'وقت المشاهدة ومتوسط مدة المشاهدة', lim2:'احتفاظ الجمهور ونسبة النقر على الظهور',
  lim3:'مصادر الزيارات، المشاهدين العائدين، نمو المشتركين', lim4:'الأرباح وRPM وأنواع الإعلانات على الفيديو',
  lim5:'تحذيرات إرشادات المجتمع وأي قرار تحقيق ربح خاص',
  limNote:'الحاجات دي في YouTube Studio وظاهرة لصاحب القناة بس. أي أداة بتديك رقم ليها من لينك عام بتبقى مخترعاه. افتح Studio ← Analytics للحقيقة، واعتبر الصفحة دي قائمة شغل قبل النشر.',
  limNote2:'يوتيوب هو اللي بيقرر تحقيق الربح، مش الصفحة دي. إحنا بنفحص القواعد المعلنة والبيانات العامة، والقرار النهائي ليهم.',
  faqTitle:'أسئلة',
  q1:'ده بيقولي قناتي بتحقق ربح ولا لأ؟', a1:'لأ. كون القناة في برنامج شركاء يوتيوب مش بيانات عامة. إحنا بنفحص الشروط والفيديو نفسه، ونوريك القناة بعيدة قد إيه عن الشروط المعلنة.',
  q2:'الدرجة دي درجة يوتيوب؟', a2:'لأ. دي درجة قائمة الفحص بتاعتنا: قد إيه الفيديو مطابق للإرشادات المعلنة. دي ورقة شغل، مش حكم.',
  q3:'لو النتيجة خضراء يبقى الفيديو هيكسب؟', a3:'لأ. معناها إن الفحوصات العامة عدّت. يوتيوب لسه بيراجع القناة كلها، وملاءمة الإعلانات بتعتمد على سياق فحص الكلمات مش بيقراه.',
  q4:'الشروط الحالية إيه؟', a4:'١٠٠٠ مشترك مع ٤٠٠٠ ساعة مشاهدة عامة في آخر ١٢ شهر، أو ١٠٠٠ مشترك مع ١٠ مليون مشاهدة شورت في آخر ٩٠ يوم. وفي بعض البلدان شريحة أقل للتمويل من الجمهور فقط، لا للإعلانات: ٥٠٠ مشترك مع ٣ نشرات عامة في ٩٠ يوم، و٣٠٠٠ ساعة مشاهدة أو ٣ مليون مشاهدة شورت. القواعد متحقق منها ديسمبر ٢٠٢٦ — أكد دايمًا من صفحات مساعدة يوتيوب الرسمية تحت.',
  q5:'بتخزنوا اللينك بتاعي؟', a5:'اللينك بيتراجع جوه متصفحك، على طول من YouTube API العام. النتيجة بتتخزن في متصفحك ٦ ساعات عشان التكرار ميكلفش، والملفات اللي تسحبها مش بتسيب جهازك أصلًا. إحنا مش بنحتفظ بحسابات ولا ملفات ولا تاريخ للي بتفحصه.',
  footTag:'فحص مجاني لجاهزية فيديوهات يوتيوب. عربي وإنجليزي.',
  footPrivacy:'الخصوصية', footGuides:'الأدلّة', footAbout:'عن الموقع', footYpp:'شروط برنامج الشركاء', footAfg:'إرشادات المحتوى المناسب للمعلنين',
  footFine:'مش تابع لـيوتيوب أو جوجل ولا معتمد منهم. القواعد متحقق منها ديسمبر ٢٠٢٦.',
  installApp:'ثبّت التطبيق',
  loading:'بنجيب البيانات العامة…',
  verdictReady:'جاهز تقريبًا', verdictFixes:'محتاج تعديلات', verdictNot:'لسه مش جاهز',
  vReadySub:'الفحوصات العامة عدّت. خلّص البنود الصغيرة اللي تحت وبعدها انشر.',
  vFixesSub:'الفيديو قريب. صلّح البنود اللي تحت قبل النشر — معظمها تعديلات سريعة.',
  vNotSub:'فيه أساسيات ناقصة أو فيها خطر. اشتغل على القائمة دي قبل ما الفيديو ينزل.',
  scoreLabel:'درجة الفحص', notYouTube:'مش درجة يوتيوب',
  partMeta:'البيانات', partPolicy:'مناسبة المعلن', partChannel:'القناة', partTech:'تقني',
  badgeRisk:'{n} ملاحظة على مناسبة الإعلانات', badgeRisk0:'مفيش ملاحظات على مناسبة الإعلانات', badgeSubs:'{n} مشترك',
  fixFirst:'ابدأ بصلاح دول', fixNone:'مفيش حاجة عاجلة في البيانات العامة. كمّل بنفس المستوى في الفيديو الجاي.',
  videocardPublished:'نُشر', views:'مشاهدة', likes:'إعجاب', duration:'المدة', subs:'مشترك',
  secMeta:'الفيديو والبيانات', secPolicy:'فحص مناسبة المعلنين', secChannel:'جاهزية القناة', secTech:'تقني', secPrivate:'اللي إنت بس شايفه',
  copyList:'انسخ قائمة الإصلاحات', copied:'اتنسخت', openVideo:'افتح على يوتيوب', recheck:'افحص تاني',
  channelProgress:'التقدم لحد ١٠٠٠ مشترك',
  privateNote:'وقت المشاهدة والاحتفاظ ونسبة النقر ومصادر الزيارات والأرباح في YouTube Studio ← Analytics. مش بيانات عامة، فالصفحة مش بتعرضها.',
  scanClean:'مفيش كلمات مقلقة في العنوان أو الوصف أو الكلمات المفتاحية. السياق لسه يوتيوب اللي بيحكم عليه، مش فحص كلمات.',
  scanIntro:'دي الموضوعات اللي بتعرّض الإعلانات للخطر. التطابق إشارة للمراجعة مش حكم — السياق هو اللي بيقرر.',
  cached:'نتيجة مخزنة', fresh:'نتيجة جديدة',
  errBad:'اللينك ده مش فيديو يوتيوب. الصق لينك مشاهدة أو شورت أو youtu.be أو embed.',
  errNotFound:'يوتيوب مالقاش فيديو عام بالكود ده. ممكن يكون خاص أو متمسوح أو اللينك غلط.',
  errLimit:'حد الفحص اليومي خلص. جرّب بكرة — الحد بيحمي حصة API مشتركة.',
  errServer:'الفحص ماعرفش يوصل ليوتيوب دلوقتي. جرّب كمان دقيقة.',
  errNet:'ماعرفناش نوصل للفحص. اتأكد من النت وجرّب تاني.',
  unknown:'غير معلن',
  category:'التصنيف', publishedOn:'نُشر', langSet:'اللغة محددة', audioLang:'لغة الصوت'
}};

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let LANG = localStorage.getItem('mg-lang') || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en');
const t = (k, v) => {
  let s = (I18N[LANG] && I18N[LANG][k]) || (I18N.en[k] || k);
  if (v) for (const key in v) s = s.replace('{' + key + '}', v[key]);
  return s;
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtNum = (n) => {
  n = Number(n) || 0;
  if (LANG === 'ar') return n.toLocaleString('ar-EG');
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toLocaleString('en-US');
};
const fmtDur = (s) => {
  s = Number(s) || 0;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const two = (x) => String(x).padStart(2, '0');
  return h ? h + ':' + two(m) + ':' + two(sec) : m + ':' + two(sec);
};
const UNITS = {
  en: { title_len: 'characters', desc_len: 'characters', tags_count: 'tags', ch_subs: 'subscribers', ch_views: 'views', ch_cadence: 'per week', ch_uploads90: 'in 90 days', desc_hashtags: 'hashtags' },
  ar: { title_len: 'حرف', desc_len: 'حرف', tags_count: 'كلمة', ch_subs: 'مشترك', ch_views: 'مشاهدة', ch_cadence: 'في الأسبوع', ch_uploads90: 'في ٩٠ يوم', desc_hashtags: 'هاشتاج' }
};
function checkText(code, lang) {
  const bank = CHECK_COPY[lang] || CHECK_COPY.en;
  if (bank[code]) return bank[code];
  if (code.indexOf('policy_') === 0) {
    const cat = code.slice(7);
    const nm = POLICY_NAMES[cat] || [cat, cat];
    const idx = lang === 'ar' ? 1 : 0;
    return lang === 'ar'
      ? ['موضوع يقلل ملاءمة الإعلانات: ' + nm[idx], 'الكلمة دي من موضوعات المعلنين بيبعدوا عنها. وجودها مش حكم — السياق اللي بيقرر، لكن راجعها.', 'شيل الكلمة من العنوان والوصف والكلمات، أو اتأكد إن الفيديو مش هياخد إعلانات محدودة.']
      : ['Ad-suitability topic: ' + nm[idx], 'This term sits in a topic advertisers avoid. Finding it is not a verdict — context decides — but it is worth a second look.', 'Keep it out of the title, description and tags, or expect limited ads on this video.'];
  }
  return [code, '', ''];
}

/* ---------- language ---------- */
function applyLang(lang) {
  LANG = lang;
  localStorage.setItem('mg-lang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('.lang-btn').forEach((b) => b.classList.toggle('is-on', b.dataset.lang === lang));
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  const ib = $('#installBtn'); if (ib) ib.textContent = t('installApp');
  $('#url').placeholder = lang === 'ar' ? 'https://www.youtube.com/watch?v=…' : 'https://www.youtube.com/watch?v=…';
  if (STATE.data) { render(STATE.data); if (typeof wireShare === 'function') wireShare(STATE.data); }
  else if (STATE.error) showError(STATE.error);
}

/* ---------- state ---------- */
const STATE = { data: null, error: null, busy: false };

/* ---------- analyze ---------- */
async function analyze(raw, opts) {
  const q = (raw || '').trim();
  if (!q) return;
  STATE.busy = true; STATE.data = null; STATE.error = null;
  $('#submitBtn').disabled = true;
  $('#result').innerHTML = '<div class="loading"><span class="spinner"></span><span>' + esc(t('loading')) + '</span></div>';
  $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  try {
    const core = window.BeeScanCore;
    const id = core ? core.extractId(q) : '';
    let j;
    if (core && KEY && id) {
      const hit = cacheGet(id);
      if (hit) { j = Object.assign({}, hit, { cached: true }); }
      else {
        j = await core.analyzeWithKey(KEY, id);
        if (j.ok) cacheSet(id, j);
      }
    } else {
      const r = await fetch(API + '?v=' + encodeURIComponent(q));
      j = await r.json();
    }
    if (!j.ok) { STATE.error = j.error || 'server'; showError(STATE.error); }
    else {
      STATE.data = j; render(j); wireShare(j);
      track(opts && opts.share ? 'share_open' : 'analyze_link', {
        lang: LANG,
        score: (j.score && j.score.total) || 0,
        from_cache: !!j.cached
      });
    }
  } catch (e) {
    STATE.error = 'net'; showError('net');
  } finally {
    STATE.busy = false; $('#submitBtn').disabled = false;
  }
}

function showError(code) {
  const key = code === 'bad_url' ? 'errBad' : code === 'not_found' ? 'errNotFound' : code === 'daily_limit' ? 'errLimit' : code === 'net' ? 'errNet' : 'errServer';
  $('#result').innerHTML = '<div class="err"><h3>' + esc(t('errServer').split('.')[0]) + '</h3><p>' + esc(t(key)) + '</p></div>';
}


/* ---------- share ---------- */
function wireShare(d) {
  const id = d && d.video && d.video.id;
  if (!id) return;
  try { history.replaceState(null, '', location.pathname + '?v=' + id); } catch (e) {}
  const url = location.origin + location.pathname + '?v=' + id;
  const text = t('shareText', { n: (d.score && d.score.total) || 0 });
  const bar = document.createElement('div');
  bar.className = 'sharebar';
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'chip sharebtn'; b.textContent = t('share');
  b.addEventListener('click', async function () {
    if (navigator.share) {
      try { await navigator.share({ title: 'BeeScan', text: text, url: url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(text + ' ' + url);
      b.textContent = t('shareCopied');
      setTimeout(function () { b.textContent = t('share'); }, 2200);
    } catch (e) {
      window.prompt(t('share'), url);
    }
  });
  bar.appendChild(b);
  const res = $('#result');
  if (res) res.appendChild(bar);
}

/* ---------- render ---------- */
function gauge(score) {
  const R = 96, CX = 120, CY = 116, len = Math.PI * R;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const col = score >= 80 ? 'var(--mint)' : score >= 55 ? 'var(--amber)' : 'var(--coral)';
  let ticks = '';
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI - (Math.PI * i / 10);
    const x1 = CX + Math.cos(a) * (R + 14), y1 = CY - Math.sin(a) * (R + 14);
    const x2 = CX + Math.cos(a) * (R + 20), y2 = CY - Math.sin(a) * (R + 20);
    ticks += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="rgba(255,255,255,.18)" stroke-width="2" stroke-linecap="round"/>';
  }
  const na = Math.PI - Math.PI * pct;
  const nx = CX + Math.cos(na) * (R - 26), ny = CY - Math.sin(na) * (R - 26);
  return '<div class="gauge-wrap"><svg class="gauge" viewBox="0 0 240 150" role="img" aria-label="' + score + ' / 100">' +
    '<path d="M' + (CX - R) + ' ' + CY + ' A' + R + ' ' + R + ' 0 0 1 ' + (CX + R) + ' ' + CY + '" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M' + (CX - R) + ' ' + CY + ' A' + R + ' ' + R + ' 0 0 1 ' + (CX + R) + ' ' + CY + '" fill="none" stroke="' + col + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + len.toFixed(1) + '" stroke-dashoffset="' + (len * (1 - pct)).toFixed(1) + '" style="transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)"/>' +
    ticks +
    '<line x1="' + CX + '" y1="' + CY + '" x2="' + nx.toFixed(1) + '" y2="' + ny.toFixed(1) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="' + CX + '" cy="' + CY + '" r="5" fill="' + col + '"/>' +
    '<text class="gauge-score" x="' + CX + '" y="' + (CY - 16) + '" text-anchor="middle">' + score + '</text>' +
    '<text class="gauge-den" x="' + CX + '" y="' + (CY + 16) + '" text-anchor="middle">/ 100</text>' +
    '</svg></div>';
}

function setShareMeta(d){
  const v = (d && d.video) || {}, sc = (d && d.score) || {};
  if (!v.title) return;
  const n = sc.total || 0;
  const title = n + '/100 · ' + v.title + ' — BeeScan';
  const desc = LANG === 'ar'
    ? ('تقييم BeeScan: ' + n + '/100 لجاهزية الفيديو «' + v.title + '» للربح، مع قائمة ما يحتاج إلى تصحيح.')
    : ('BeeScan score ' + n + '/100 for "' + v.title + '" — what to fix before it is ready to earn.');
  document.title = title;
  function setMeta(sel, attr, val){
    let el = document.querySelector(sel);
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, sel.replace(/^meta\[(?:name|property)=["']|["']\]$/g, '')); document.head.appendChild(el); }
    el.setAttribute('content', val);
  }
  setMeta('meta[name="description"]', 'name', desc);
  setMeta('meta[property="og:title"]', 'property', title);
  setMeta('meta[property="og:description"]', 'property', desc);
  setMeta('meta[name="twitter:title"]', 'name', title);
  setMeta('meta[name="twitter:description"]', 'name', desc);
}

function render(d) {
  setShareMeta(d);
  const v = d.video || {}, ch = d.channel || {}, sc = d.score || { total: 0, parts: {} };
  const checks = d.checks || [];
  const sev = { risk: 0, fix: 1, warn: 2, info: 3, pass: 4 };
  const problems = checks.filter((c) => c.s === 'risk' || c.s === 'fix' || c.s === 'warn').sort((a, b) => sev[a.s] - sev[b.s]);
  const risks = checks.filter((c) => c.s === 'risk' && c.c.indexOf('policy_') === 0).length;
  const verdict = sc.total >= 80 ? ['verdictReady', 'vReadySub'] : sc.total >= 55 ? ['verdictFixes', 'vFixesSub'] : ['verdictNot', 'vNotSub'];
  const parts = [['partMeta', sc.parts.meta, 40], ['partPolicy', sc.parts.policy, 25], ['partChannel', sc.parts.channel, 20], ['partTech', sc.parts.tech, 15]];

  let html = '<div class="verdict">' + gauge(sc.total) + '<div class="verdict-body">' +
    '<h2>' + esc(t(verdict[0])) + '</h2><p class="verdict-sub">' + esc(t(verdict[1])) + '</p>' +
    '<div class="badges">' +
    (risks ? '<span class="badge risk">' + esc(t('badgeRisk', { n: risks })) + '</span>' : '<span class="badge ok">' + esc(t('badgeRisk0')) + '</span>') +
    '<span class="badge">' + esc(t('badgeSubs', { n: fmtNum(ch.subs) })) + '</span>' +
    '<span class="badge">' + esc(t('notYouTube')) + '</span>' +
    '</div><div class="parts">' + parts.map((p) =>
      '<div class="part"><b>' + (p[1] == null ? '—' : p[1]) + '<span style="font-size:12px;color:var(--muted-2)">/' + p[2] + '</span></b><span>' + esc(t(p[0])) + '</span></div>').join('') +
    '</div></div></div>';

  html += '<div class="videocard">' +
    (v.thumbUrl ? '<img src="' + esc(v.thumbUrl) + '" alt="" loading="lazy">' : '') +
    '<div><h3>' + esc(v.title) + '</h3><p>' + esc(v.channelTitle) + '</p><div class="vstats">' +
    '<span>' + fmtNum(v.views) + ' ' + esc(t('views')) + '</span>' +
    '<span>' + fmtNum(v.likes) + ' ' + esc(t('likes')) + '</span>' +
    '<span>' + fmtDur(v.durationSec) + '</span>' +
    '<span>' + esc((v.publishedAt || '').slice(0, 10)) + '</span>' +
    '<span>' + esc(d.cached ? t('cached') : t('fresh')) + '</span>' +
    '</div></div></div>';

  html += '<div class="section-title"><h2>' + esc(t('fixFirst')) + '</h2><span class="count">' + problems.length + '</span></div>';
  if (!problems.length) {
    html += '<div class="notice"><b>' + esc(t('fixNone')) + '</b></div>';
  } else {
    html += '<ol class="fixes">' + problems.slice(0, 8).map((c, i) => {
      const txt = checkText(c.c, LANG);
      return '<li><span class="n">' + (i + 1) + '</span><div><h4>' + esc(txt[0]) + '</h4><p>' + esc(txt[2] || txt[1]) + '</p></div></li>';
    }).join('') + '</ol>';
  }

  const groups = [['meta', 'secMeta'], ['policy', 'secPolicy'], ['channel', 'secChannel'], ['tech', 'secTech']];
  html += '<div class="section-title"><h2>' + esc(LANG === 'ar' ? 'التفاصيل' : 'The detail') + '</h2></div><div class="grid">';
  groups.forEach(([g, label]) => {
    const rows = checks.filter((c) => c.g === g);
    if (!rows.length) return;
    html += '<div class="card"><h3>' + esc(t(label)) + '</h3><ul class="rows">' + rows.map((c) => {
      const txt = checkText(c.c, LANG);
      const unit = c.n != null && UNITS[LANG][c.c] ? '<span class="badge" style="margin-inline-start:8px">' + fmtNum(c.n) + ' ' + esc(UNITS[LANG][c.c]) + '</span>' : '';
      return '<li class="row"><span class="dot ' + c.s + '"></span><div class="row-body"><p class="row-title">' + esc(txt[0]) + unit + '</p>' +
        '<p class="row-why">' + esc(txt[1]) + '</p>' +
        (txt[2] && c.s !== 'pass' && c.s !== 'info' ? '<p class="row-fix">' + esc(txt[2]) + '</p>' : '') + '</div></li>';
    }).join('') + '</ul></div>';
  });
  html += '</div>';

  const pct = Math.max(0, Math.min(100, Math.round(((ch.subs || 0) / 1000) * 100)));
  html += '<div class="grid" style="margin-top:18px">' +
    '<div class="card"><h3>' + esc(t('secChannel')) + '</h3><div class="channel-stats">' +
    '<div><b>' + fmtNum(ch.subs) + '</b><span>' + esc(t('subs')) + '</span></div>' +
    '<div><b>' + fmtNum(ch.videos) + '</b><span>' + esc(LANG === 'ar' ? 'فيديو' : 'videos') + '</span></div>' +
    '<div><b>' + fmtNum(ch.recent && ch.recent.views30) + '</b><span>' + esc(LANG === 'ar' ? 'مشاهدة آخر ٣٠ يوم' : 'views, last 30 days') + '</span></div>' +
    '<div><b>' + fmtNum(ch.recent && ch.recent.perWeek) + '</b><span>' + esc(LANG === 'ar' ? 'نشر/أسبوع' : 'uploads / week') + '</span></div>' +
    '</div><div class="progress"><i style="width:' + pct + '%"></i></div><p class="progress-label">' + esc(t('channelProgress')) + ' — ' + pct + '%</p></div>' +
    '<div class="card"><h3>' + esc(t('secPrivate')) + '</h3><div style="padding:18px 20px"><p class="row-why" style="margin:0">' + esc(t('privateNote')) + '</p>' +
    '<p class="row-why" style="margin:10px 0 0">' + esc(t('limNote2')) + '</p></div></div>' +
    '</div>';

  html += '<div class="toolbar">' +
    '<button class="small-btn" id="copyBtn">' + esc(t('copyList')) + '</button>' +
    '<a class="small-btn" style="text-decoration:none" href="' + esc(v.url) + '" target="_blank" rel="noopener">' + esc(t('openVideo')) + '</a>' +
    '</div>';

  $('#result').innerHTML = html;
  const cb = $('#copyBtn');
  if (cb) cb.onclick = () => {
    const lines = problems.slice(0, 8).map((c, i) => { const x = checkText(c.c, LANG); return (i + 1) + '. ' + x[0] + ' — ' + (x[2] || x[1]); });
    const head = (v.title || '') + ' — ' + (LANG === 'ar' ? 'قائمة الإصلاحات' : 'fix list');
    navigator.clipboard.writeText(head + '\n' + lines.join('\n')).then(() => { cb.textContent = t('copied'); setTimeout(() => { cb.textContent = t('copyList'); }, 1600); });
  };
}

/* ---------- boot ---------- */

/* ---------- local file ---------- */
async function runFile(file) {
  if (!window.BeeScanLocal) return;
  $('#result').innerHTML = '<div class="loading"><span class="spinner"></span><span>' + esc(t('loading')) + '</span></div>';
  $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const o = await window.BeeScanLocal.analyzeFile(file);
  if (!o || !o.ok) {
    $('#result').innerHTML = '<div class="err"><h3>' + esc(t('errServer').split('.')[0]) + '</h3><p>' + esc((window.BeeScanLocal.COPY[LANG] || {}).err || '') + '</p></div>';
    return;
  }
  $('#result').innerHTML = window.BeeScanLocal.renderLocal(o, LANG);
  track('analyze_file', { lang: LANG, kind: o.kind || 'file' });
}
(function wireFile(){
  const fz = $('#filezone'), fi = $('#fileInput'), fb = $('#fileBtn');
  if (!fz || !fi || !fb) return;
  fb.addEventListener('click', function(){ fi.click(); });
  fi.addEventListener('change', function(){ if (fi.files && fi.files[0]) runFile(fi.files[0]); });
  ['dragenter','dragover'].forEach(function(ev){ fz.addEventListener(ev, function(e){ e.preventDefault(); fz.classList.add('over'); }); });
  ['dragleave','drop'].forEach(function(ev){ fz.addEventListener(ev, function(e){ e.preventDefault(); fz.classList.remove('over'); }); });
  fz.addEventListener('drop', function(e){ const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) runFile(f); });
})();

(function boot(){
  $('#form').addEventListener('submit', function(e){ e.preventDefault(); analyze($('#url').value); });
  $$('.chip').forEach(function(b){ b.addEventListener('click', function(){ var u='https://www.youtube.com/watch?v='+b.dataset.sample; $('#url').value=u; analyze(u); }); });
  $$('.lang-btn').forEach(function(b){ b.addEventListener('click', function(){ applyLang(b.dataset.lang); }); });
  applyLang(LANG);
  var q=new URLSearchParams(location.search).get('v');
  if(q){ $('#url').value=q; analyze(q, { share: true }); }
  if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(function(){}); }
  var deferred=null, ib=$('#installBtn');
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred=e; ib.hidden=false; ib.onclick=function(){ if(deferred){ deferred.prompt(); } }; });
  window.addEventListener('appinstalled', function(){ ib.hidden=true; });
})();
