/* BeeScan front end — bilingual, static. The check runs in the browser against the public
   YouTube Data API: no request of ours carries the link, and there is no analysis endpoint. */
const KEY = window.BEESCAN_KEY || '';
const TTL = 24 * 3600 * 1000;
/* Bump CACHE_V whenever a verdict code or its copy changes: a cached result carries the codes
   the old build produced, so without this two videos with the same tag count can show opposite
   verdicts on the same row. */
const CACHE_V = 'bs3:';
function cacheGet(id){ try { var r = JSON.parse(localStorage.getItem(CACHE_V + id) || 'null'); if (r && r.v === CACHE_V && Date.now() - r.t < TTL) return r.d; } catch (e) {} return null; }
function cacheSet(id, d){ try { localStorage.setItem(CACHE_V + id, JSON.stringify({ v: CACHE_V, t: Date.now(), d: d })); } catch (e) {} }
try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('bs') === 0 && k.indexOf(CACHE_V) !== 0) localStorage.removeItem(k); }); } catch (e) {}

/* analytics: one helper, three events, no personal data */
function track(name, params){
  try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
}

const I18N = {
en: {
  eyebrow:'Free · Bilingual · No account needed',
  h1:'What the public data says about your video',
  lede:'Paste any public YouTube link. BeeScan reads what YouTube makes public about the video and its channel and rates those public fields with editing suggestions. It is not YouTube\u2019s review, not a monetization decision, and it does not watch the video itself.',
  analyze:'Check video', sampleLabel:'Try one:',sample1:'A tech review',sample2:'A cooking video',fileBtn:'Choose a file',share:'Share result',shareCopied:'Link copied',shareText:'{n}/100 on BeeScan — is this video ready to earn?',fileHint:'or drop a video or audio file here — analysed on your device, never uploaded',
  honesty:'Watch time, retention and revenue are private to the channel owner. We never guess them — anything only you can see, we say so.',
  howTitle:'How it works',
  how1t:'Paste the link', how1d:'A full URL, a Shorts link, a youtu.be link, or the 11-character video ID.',
  how2t:'We read the public data', how2d:'Title, description, tags, category, language, captions flag, thumbnail resolution, duration, views, and the channel\u2019s size and recent uploads — read straight from the YouTube Data API by your own browser.',
  how3t:'You get a fix list', how3d:'Each item says what is wrong, why it matters, and what to change. Copy the list into your notes and work through it before you publish.',
  checksTitle:'What we check',
  c1t:'Title and description', c1d:'Length against what YouTube actually displays, keyword use, hashtag count, chapter timestamps, links, all-caps and clickbait wording.',
  c2t:'Tags and category', c2d:'Tag count and the 500-character limit, duplicates, and whether a category and language are set.',
  c3t:'Thumbnail and captions', c3d:'Whether a max-resolution thumbnail exists, and whether captions are published at all.',
  c4t:'Keyword scan \u2014 a limited signal', c4d:'A scan of the title, description and tags for the fourteen topics advertisers avoid. It cannot read context, tone, audio, visuals or the channel, so a clean result is not a clearance and never earns full marks here.',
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
  q5:'Do you store my link?', a5:'Nothing is sent to us. BeeScan is a set of static files, and the check runs in your browser, which asks the public YouTube Data API for the video and channel data directly. The result is kept in your own browser for six hours, so a repeat check costs no API quota, and files you drop never leave your device. We keep no accounts, no profiles and no record of what you looked up.',
  footTag:'A free readiness check for YouTube creators. Arabic and English.',
  footPrivacy:'Privacy', footGuides:'Guides', footAbout:'About', footYpp:'YouTube Partner Program rules', footAfg:'Advertiser-friendly guidelines',
  footFine:'Not affiliated with, endorsed by, or operated by YouTube or Google. Rules checked December 2026.',
  installApp:'Install app',
  loading:'Reading the public data…',
  verdictReady:'Strong on the public fields', verdictFixes:'Some public fields to fix', verdictNot:'Several public fields to fix',
  vReadySub:'BeeScan\u2019s own rating of the public fields below. It is not YouTube\u2019s review, not a monetization decision, and not a promise that the video will earn.',
  vFixesSub:'BeeScan\u2019s own rating of the public fields below. The items listed are editing suggestions, not a ruling on ads, rights or the video itself.',
  vNotSub:'BeeScan\u2019s own rating of the public fields below. Many basics are missing or thin \u2014 still an editorial checklist, not a verdict on earnings or ad suitability.',
  scoreLabel:'BeeScan rating \u00b7 public data only',
  scoreNote:'Public fields only \u00b7 not YouTube\u2019s review \u00b7 not a monetization decision \u00b7 the video itself is not checked', notYouTube:'Not YouTube\u2019s review',
  partMeta:'Title, description, tags', partPolicy:'Keyword scan', partChannel:'Channel', partTech:'Technical',
  badgeRisk:'{n} flagged term(s) in the text', badgeRisk0:'No flagged terms in the text', badgeSubs:'{n} subscribers',
  fixFirst:'Editorial suggestions', fixNone:'Nothing urgent in the public data. Keep the same standards on the next upload.',
  videocardPublished:'Published', views:'views', likes:'likes', duration:'Duration', subs:'subscribers',
  secMeta:'Video & metadata', secPolicy:'Advertiser-friendly scan', secChannel:'Channel readiness', secTech:'Technical', secPrivate:'What only you can see',
  copyList:'Copy the fix list', copied:'Copied', openVideo:'Open on YouTube', recheck:'Re-check',
  channelProgress:'Progress to 1,000 subscribers',
  privateNote:'Watch time, retention, CTR, traffic sources and revenue are in YouTube Studio → Analytics. They are not public, so this page does not show them.',
  scanClean:'No flagged terms in the title, description or tags. Context is still judged by YouTube, not by a keyword scan.',
  scanIntro:'These are the topics that put ads at risk. A match is a signal to review, not a verdict — context decides.',
  cached:'Cached result', fresh:'Fresh result',
  errTitle:'Couldn\u2019t finish the check',
  errBad:'That link does not look like a YouTube video. Paste a watch, Shorts, youtu.be or embed link.',
  errNotFound:'YouTube has no public video with that ID. It may be private, deleted, or the link may be mistyped.',
  errLimit:'The shared YouTube API quota for today is used up. Try again tomorrow.',
  errServer:'This site is not configured with a YouTube API key. Please try again later.',
  errNet:'Could not reach the checker. Check your connection and try again.',
  errChannel:'That is a channel link, not a video. Open the channel, pick a video and paste that video\u2019s link.',
  errPlaylist:'That is a playlist link. Paste one video\u2019s link \u2014 the playlist has no single title or description to check.',
  errSearch:'That is a search or feed link. Open the video you mean and paste its own link.',
  errClip:'That is a YouTube clip link. Open the clip and use the full video link underneath it.',
  errPreview:'That link did not open. Check it is a public video, or select an MP4 for file checks.',
  previewOnly:'YouTube preview \u00b7 no Data API quota',
  previewWhy:'The full check could not run right now (the shared YouTube API quota is used up or the key was refused). This is the quota-free preview: title, channel and thumbnail. The full check returns when the quota resets.',
  unknown:'Not public',
  category:'Category', publishedOn:'Published', langSet:'Language set', audioLang:'Audio language'
},
ar: {
  eyebrow:'مجاني · بلغتين · بدون حساب',
  h1:'اللي البيانات العامة بتقوله عن فيديوك',
  lede:'الصق أي رابط فيديو يوتيوب عام. BeeScan بيقرا اللي يوتيوب بيعلنه عن الفيديو والقناة، وبيقيّم البيانات العامة دي ويديك اقتراحات تحريرية. ده مش مراجعة من يوتيوب، ومش قرار ربح، ومش بيشوف الفيديو نفسه.',
  analyze:'افحص الفيديو', sampleLabel:'جرّب مثالًا:',sample1:'مراجعة تقنية',sample2:'فيديو طبخ',fileBtn:'اختر ملفًا',share:'شارك النتيجة',shareCopied:'تم نسخ الرابط',shareText:'{n}/١٠٠ على BeeScan — هل هذا الفيديو جاهز للربح؟',fileHint:'أو أفلت ملف فيديو أو صوت هنا — التحليل على جهازك، والملف لا يُرفع',
  honesty:'وقت المشاهدة والاحتفاظ والأرباح معلومات يراها صاحب القناة وحده. لا نخمّنها، وأي شيء تراه أنت وحدك نقول لك إنه كذلك.',
  howTitle:'كيف يعمل',
  how1t:'الصق الرابط', how1d:'رابط كامل، أو رابط شورت، أو youtu.be، أو معرّف الفيديو المكوّن من ١١ حرفًا.',
  how2t:'نقرأ البيانات العامة', how2d:'العنوان، الوصف، الكلمات المفتاحية، التصنيف، اللغة، وجود ترجمة، دقة الصورة المصغرة، المدة، المشاهدات، وحجم القناة وآخر فيديوهاتها — يقرأها متصفحك مباشرة من YouTube Data API.',
  how3t:'تحصل على قائمة إصلاحات', how3d:'كل بند يقول ما الخطأ، ولماذا يهم، وما الذي يجب تغييره. انسخ القائمة واعمل عليها قبل النشر.',
  checksTitle:'ماذا نفحص',
  c1t:'العنوان والوصف', c1d:'الطول مقابل ما يعرضه يوتيوب فعلًا، واستخدام الكلمات المفتاحية، وعدد الهاشتاغات، والتوقيتات، والروابط، والكتابة بحروف كبيرة، والعناوين المبالغ فيها.',
  c2t:'الكلمات المفتاحية والتصنيف', c2d:'عدد الكلمات وحد الـ٥٠٠ حرف، والتكرار، وهل التصنيف واللغة محددان.',
  c3t:'الصورة المصغرة والترجمة', c3d:'هل توجد صورة بأعلى دقة، وهل توجد ترجمة منشورة أصلًا.',
  c4t:'فحص الكلمات \u2014 إشارة محدودة', c4d:'فحص لكلمات العنوان والوصف والوسوم مقابل الأربعتاشر موضوع اللي المعلنين بيبعدوا عنها. ما بيقراش السياق ولا النبرة ولا الصوت ولا الصورة ولا القناة، فنتيجة نضيفة مش تصريح، وعمرها ما بتاخد الدرجة الكاملة هنا.',
  c5t:'تقدم القناة', c5d:'المشتركون مقابل حد الألف، وعدد الفيديوهات في آخر ٩٠ يومًا، وانتظام النشر، وأداء أحدث الفيديوهات في المشاهدات.',
  c6t:'الأساسيات التقنية', c6d:'المدة والشكل (شورت أو طويل)، والدقة HD أو SD، وإمكانية التضمين، والحجب الجغرافي، وإعداد المحتوى للأطفال.',
  limitsTitle:'ما لا نراه — ولا نخترعه',
  lim1:'وقت المشاهدة ومتوسط مدة المشاهدة', lim2:'الاحتفاظ بالجمهور ونسبة النقر إلى الظهور',
  lim3:'مصادر الزيارات، والمشاهدون العائدون، ونمو المشتركين', lim4:'الأرباح وRPM وأنواع الإعلانات على الفيديو',
  lim5:'تحذيرات إرشادات المجتمع وأي قرار تحقيق ربح خاص',
  limNote:'هذه المعلومات في YouTube Studio وظاهرة لصاحب القناة وحده. أي أداة تعطيك رقمًا لها من رابط عام فإنها تخترعه. افتح Studio ← Analytics للحقيقة، واعتبر هذه الصفحة قائمة عمل قبل النشر.',
  limNote2:'يوتيوب هو من يقرر تحقيق الربح، لا هذه الصفحة. نحن نفحص القواعد المعلنة والبيانات العامة، والقرار النهائي لهم.',
  faqTitle:'أسئلة',
  q1:'هل يخبرني هذا هل قناتي تربح؟', a1:'لا. كون القناة في برنامج شركاء يوتيوب ليس بيانات عامة. نفحص الشروط والفيديو نفسه، ونريك كم تبعد القناة عن الشروط المعلنة.',
  q2:'هل هذه الدرجة درجة يوتيوب؟', a2:'لا. هذه درجة قائمة الفحص لدينا: مدى مطابقة الفيديو للإرشادات المعلنة. إنها ورقة عمل، لا حكم.',
  q3:'إذا كانت النتيجة خضراء، هل سيربح الفيديو؟', a3:'لا. تعني أن الفحوصات العامة نجحت. يوتيوب ما زال يراجع القناة كلها، وملاءمة الإعلانات تعتمد على السياق الذي لا يقرأه فحص الكلمات.',
  q4:'ما الشروط الحالية؟', a4:'١٠٠٠ مشترك مع ٤٠٠٠ ساعة مشاهدة عامة في آخر ١٢ شهر، أو ١٠٠٠ مشترك مع ١٠ مليون مشاهدة شورت في آخر ٩٠ يوم. وفي بعض البلدان شريحة أقل للتمويل من الجمهور فقط، لا للإعلانات: ٥٠٠ مشترك مع ٣ نشرات عامة في ٩٠ يوم، و٣٠٠٠ ساعة مشاهدة أو ٣ مليون مشاهدة شورت. القواعد متحقق منها ديسمبر ٢٠٢٦ — راجع دائمًا صفحات مساعدة يوتيوب الرسمية، وروابطها في أسفل الصفحة.',
  q5:'هل تحفظون الرابط الذي ألصقه؟', a5:'لا يُرسل إلينا شيء. BeeScan مجموعة ملفات ثابتة، والفحص يجري داخل متصفحك، وهو يسأل واجهة يوتيوب العامة عن بيانات الفيديو والقناة مباشرة. وتبقى النتيجة في متصفحك ست ساعات حتى لا يستهلك التكرار حصة الواجهة، والملفات التي تسقطها لا تترك جهازك أصلًا. ولا نحتفظ بحسابات ولا بملفات ولا بسجل لما تفحصه.',
  footTag:'فحص مجاني لجاهزية فيديوهات يوتيوب. عربي وإنجليزي.',
  footPrivacy:'الخصوصية', footGuides:'الأدلّة', footAbout:'عن الموقع', footYpp:'شروط برنامج الشركاء', footAfg:'إرشادات المحتوى المناسب للمعلنين',
  footFine:'غير تابع ليوتيوب أو Google ولا معتمد منهما. القواعد متحقق منها ديسمبر ٢٠٢٦.',
  installApp:'ثبّت التطبيق',
  loading:'نجلب البيانات العامة…',
  verdictReady:'قوي في البيانات العامة', verdictFixes:'فيه بنود عامة تحتاج إصلاح', verdictNot:'بنود كتير محتاجة إصلاح',
  vReadySub:'ده تقييم BeeScan للبيانات العامة اللي تحت بس. مش مراجعة من يوتيوب، ومش قرار ربح، ومش وعد إن الفيديو هيربح.',
  vFixesSub:'ده تقييم BeeScan للبيانات العامة اللي تحت. البنود دي اقتراحات تحريرية، مش حكم على الإعلانات ولا الحقوق ولا محتوى الفيديو نفسه.',
  vNotSub:'ده تقييم BeeScan للبيانات العامة اللي تحت. أساسيات كتير ناقصة أو ضعيفة — وده برضه تشيك ليست تحريري، مش حكم على الأرباح ولا ملاءمة الإعلانات.',
  scoreLabel:'تقييم BeeScan · بيانات عامة بس',
  scoreNote:'البيانات العامة بس · مش مراجعة يوتيوب · مش قرار ربح · الفيديو نفسه مش متفحوص', notYouTube:'مش مراجعة يوتيوب',
  partMeta:'العنوان والوصف والوسوم', partPolicy:'فحص الكلمات', partChannel:'القناة', partTech:'تقني',
  badgeRisk:'{n} كلمة مقلقة في النص', badgeRisk0:'مفيش كلمات مقلقة في النص', badgeSubs:'{n} مشترك',
  fixFirst:'اقتراحات تحريرية', fixNone:'لا شيء عاجل في البيانات العامة. أكمل بالمستوى نفسه في الفيديو القادم.',
  videocardPublished:'نُشر', views:'مشاهدة', likes:'إعجاب', duration:'المدة', subs:'مشترك',
  secMeta:'الفيديو والبيانات', secPolicy:'فحص ملاءمة المعلنين', secChannel:'جاهزية القناة', secTech:'تقني', secPrivate:'ما تراه أنت وحدك',
  copyList:'انسخ قائمة الإصلاحات', copied:'تم النسخ', openVideo:'افتح على يوتيوب', recheck:'افحص مرة أخرى',
  channelProgress:'التقدم حتى ١٠٠٠ مشترك',
  privateNote:'وقت المشاهدة والاحتفاظ ونسبة النقر ومصادر الزيارات والأرباح في YouTube Studio ← Analytics. ليست بيانات عامة، فالصفحة لا تعرضها.',
  scanClean:'لا كلمات مقلقة في العنوان أو الوصف أو الكلمات المفتاحية. السياق ما زال بيد يوتيوب، لا بيد فحص الكلمات.',
  scanIntro:'هذه الموضوعات التي تعرّض الإعلانات للخطر. التطابق إشارة للمراجعة لا حكم، والسياق هو من يقرر.',
  cached:'نتيجة محفوظة', fresh:'نتيجة جديدة',
  errTitle:'تعذّر إتمام الفحص',
  errBad:'هذا الرابط ليس فيديو يوتيوب. الصق رابط مشاهدة أو شورت أو youtu.be أو embed.',
  errNotFound:'لم يجد يوتيوب فيديو عامًا بهذا المعرّف. قد يكون خاصًا أو محذوفًا أو الرابط خطأ.',
  errLimit:'انتهت حصة واجهة يوتيوب المشتركة لهذا اليوم. جرّب غدًا.',
  errServer:'لم يتم إعداد مفتاح واجهة يوتيوب لهذا الموقع. جرّب لاحقًا.',
  errNet:'لم نستطع الوصول إلى الفحص. تأكد من الاتصال وجرّب مرة أخرى.',
  errChannel:'ده رابط قناة، مش فيديو. افتح القناة واختار فيديو والصق رابطه.',
  errPlaylist:'ده رابط قائمة تشغيل. الصق رابط فيديو واحد \u2014 القائمة مالهاش عنوان أو وصف واحد نفحصه.',
  errSearch:'ده رابط بحث أو صفحة رئيسية. افتح الفيديو المقصود والصق رابطه.',
  errClip:'ده رابط مقطع (Clip). افتح المقطع واستخدم رابط الفيديو الكامل اللي تحته.',
  errPreview:'الرابط ده مافتحش. تأكد إنه فيديو عام، أو اختار ملف MP4 لفحص الملف.',
  previewOnly:'معاينة يوتيوب \u00b7 من غير حصة الواجهة',
  previewWhy:'الفحص الكامل مش متاح دلوقتي (حصة واجهة يوتيوب المشتركة خلصت أو المفتاح مرفوض). دي المعاينة المجانية: العنوان والقناة والصورة المصغرة. الفحص الكامل بيرجع لما الحصة تتجدد.',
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
  /* Arabic counts are abbreviated too: a full ٢١٬٥٠٠٬٠٠٠ gets clipped in a badge on a phone */
  if (LANG === 'ar') {
    const f = (x, u) => (Math.round(x * 10) / 10).toLocaleString('ar-EG') + ' ' + u;
    if (n >= 1e9) return f(n / 1e9, 'مليار');
    if (n >= 1e6) return f(n / 1e6, 'مليون');
    if (n >= 1e4) return f(n / 1e3, 'ألف');
    return n.toLocaleString('ar-EG');
  }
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
  en: { title_len: 'characters', desc_len: 'characters', tags_ok: 'tags', tags_thin: 'tags', tags_many: 'tags', ch_subs: 'subscribers', ch_views: 'views', ch_cadence: 'per week', ch_uploads90: 'in 90 days', desc_hashtags: 'hashtags' },
  ar: { title_len: 'حرف', desc_len: 'حرف', tags_ok: 'كلمة', tags_thin: 'كلمة', tags_many: 'كلمة', ch_subs: 'مشترك', ch_views: 'مشاهدة', ch_cadence: 'في الأسبوع', ch_uploads90: 'في ٩٠ يوم', desc_hashtags: 'هاشتاج' }
};
function checkText(code, lang) {
  const bank = CHECK_COPY[lang] || CHECK_COPY.en;
  if (bank[code]) return bank[code];
  if (code.indexOf('policy_') === 0) {
    const cat = code.slice(7);
    const nm = POLICY_NAMES[cat] || [cat, cat];
    const idx = lang === 'ar' ? 1 : 0;
    return lang === 'ar'
      ? ['موضوع يقلل ملاءمة الإعلانات: ' + nm[idx], 'هذه الكلمة من الموضوعات التي يتجنبها المعلنون. وجودها ليس حكمًا، فالسياق هو ما يقرر، لكنها تستحق المراجعة.', 'أخرج الكلمة من العنوان والوصف والوسوم، أو توقع إعلانات محدودة على هذا الفيديو.']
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
  $('#url').placeholder = lang === 'ar' ? 'الصق رابط يوتيوب' : 'Paste a YouTube link';
  if (STATE.preview) renderPreview(STATE.preview);
  else if (STATE.data) { render(STATE.data); if (typeof wireShare === 'function') wireShare(STATE.data); }
  else if (STATE.error) showError(STATE.error);
}

/* ---------- link parsing ---------- */
/* Every public YouTube video link form: watch, youtu.be, shorts, live, embed, /v/, /e/,
   with or without a scheme, on m./music. hosts, with any tracking params after the id. */
function parseLink(raw) {
  var q = String(raw || '').trim().replace(/^[<>"\'\s]+|[<>"\'\s]+$/g, '');
  if (!q) return { kind: 'bad' };
  if (/^[A-Za-z0-9_-]{11}$/.test(q)) return { kind: 'video', id: q };
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(q)) q = 'https://' + q.replace(/^\/+/, '');
  var u;
  try { u = new URL(q); } catch (e) { return { kind: 'bad' }; }
  var host = u.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  var parts = u.pathname.split('/').filter(Boolean);
  var ok = function (x) { return /^[A-Za-z0-9_-]{11}$/.test(x || ''); };
  if (host === 'youtu.be') return ok(parts[0]) ? { kind: 'video', id: parts[0] } : { kind: 'bad' };
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return { kind: 'bad' };
  if (parts[0] === 'watch') { var v = u.searchParams.get('v'); return ok(v) ? { kind: 'video', id: v } : { kind: 'bad' }; }
  if (parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'embed' || parts[0] === 'v' || parts[0] === 'e') {
    return ok(parts[1]) ? { kind: 'video', id: parts[1] } : { kind: 'bad' };
  }
  if (parts[0] === 'clip') return { kind: 'clip' };
  if (parts[0] === 'playlist') return { kind: 'playlist' };
  if (parts[0] === 'results' || parts[0] === 'feed' || parts[0] === 'hashtag') return { kind: 'search' };
  if (parts[0] && (/^@/.test(parts[0]) || parts[0] === 'channel' || parts[0] === 'c' || parts[0] === 'user')) return { kind: 'channel' };
  return { kind: 'bad' };
}
var generation = 0;

/* ---------- state ---------- */
const STATE = { data: null, preview: null, error: null, busy: false };

/* ---------- analyze ---------- */
async function analyze(raw, opts) {
  var q = String(raw || '').trim();
  var p = parseLink(q), seq = ++generation;
  STATE.busy = true; STATE.data = null; STATE.preview = null; STATE.error = null;
  if (p.kind !== 'video') {
    STATE.busy = false; $('#submitBtn').disabled = false;
    STATE.error = p.kind === 'bad' ? 'bad_url' : p.kind;
    showError(STATE.error);
    return;
  }
  var id = p.id;
  $('#submitBtn').disabled = true;
  $('#result').innerHTML = '<div class="loading"><span class="spinner"></span><span>' + esc(t('loading')) + '</span></div>';
  $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  try {
    var core = window.BeeScanCore, j = null;
    if (core && KEY) {
      var hit = cacheGet(id);
      if (hit) { j = Object.assign({}, hit, { cached: true }); }
      else {
        j = await core.analyzeWithKey(KEY, id);
        if (j && j.ok) cacheSet(id, j);
      }
    }
    if (seq !== generation) return;
    if (j && j.ok) {
      STATE.data = j; render(j); wireShare(j, !!(opts && opts.share));
      track(opts && opts.share ? 'share_open' : 'analyze_link', {
        lang: LANG,
        score: (j.score && j.score.total) || 0,
        from_cache: !!j.cached
      });
    } else if (j && j.error === 'not_found') {
      STATE.error = 'not_found'; showError('not_found');
    } else {
      /* the shared Data API quota is used up or the key was refused: fall back to the quota-free preview */
      await previewFallback(id, seq);
    }
  } catch (e) {
    if (seq === generation) await previewFallback(id, seq);
  } finally {
    if (seq === generation) { STATE.busy = false; $('#submitBtn').disabled = false; }
  }
}

/* Quota-free fallback: YouTube's public oEmbed preview. Title, channel, thumbnail — no score. */
async function previewFallback(id, seq) {
  try {
    var r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { credentials: 'omit', signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw Error('unavailable');
    var d = await r.json();
    if (typeof d.title !== 'string' || !d.title.trim()) throw Error('empty');
    if (seq !== generation) return;
    var thumb = typeof d.thumbnail_url === 'string' && d.thumbnail_url.indexOf('https://i.ytimg.com/vi/' + id + '/') === 0 ? d.thumbnail_url : '';
    STATE.preview = { id: id, title: d.title.trim(), author: typeof d.author_name === 'string' ? d.author_name : '', thumb: thumb };
    renderPreview(STATE.preview);
  } catch (e) {
    if (seq === generation) { STATE.error = 'preview_unavailable'; showError('preview_unavailable'); }
  }
}

function renderPreview(p) {
  var ar = LANG === 'ar', len = Array.from(p.title).length;
  var tags = p.title.match(/#[\p{L}\p{N}\p{M}_]+/gu) || [];
  var fixes = [];
  if (len > 70) fixes.push(ar ? 'العنوان طويل وممكن يتقص على بعض الشاشات. قدّم فكرة الفيديو في أول العنوان وشيل التكرار.' : 'The title may be cut off on some screens. Put the topic first and remove repeated words.');
  if (len < 18) fixes.push(ar ? 'العنوان قصير. لو الفكرة مش واضحة، ضيف تفصيلة عن اللي المشاهد هيشوفه.' : 'The title is short. If the topic is unclear, add a specific detail about what viewers will see.');
  if (tags.length > 3) fixes.push(ar ? 'هاشتاجات كتير في العنوان. سيب الأقرب للموضوع وسيب مساحة لفكرة الفيديو.' : 'There are many hashtags in the title. Keep the most relevant ones and make room for the topic.');
  var pic = p.thumb ? '<img class="preview-thumb" src="' + esc(p.thumb) + '" alt="' + (ar ? 'الصورة المصغرة' : 'YouTube thumbnail') + '" referrerpolicy="no-referrer">' : '';
  $('#result').innerHTML = '<div class="localcard link-preview"><p class="localtag">' + esc(t('previewOnly')) + '</p><h2>' + esc(p.title) + '</h2><p>' + esc(p.author) + '</p>' + pic +
    '<p>' + (ar ? 'طول العنوان: ' : 'Title length: ') + len + (ar ? ' حرف. الهاشتاجات في العنوان: ' : ' characters. Hashtags in the title: ') + tags.length + '.</p>' +
    '<h3>' + (ar ? 'ملاحظات وإصلاحات' : 'Notes and fixes') + '</h3>' +
    (fixes.length ? '<ul>' + fixes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p>' + (ar ? 'مفيش مشكلة ظاهرة في طول العنوان أو عدد الهاشتاجات.' : 'No issue in the title length or hashtag count.') + '</p>') +
    '<p>' + esc(t('previewWhy')) + '</p>' +
    '<p><a href="https://www.youtube.com/watch?v=' + esc(p.id) + '" target="_blank" rel="noopener noreferrer">' + (ar ? 'افتحه على يوتيوب' : 'Open on YouTube') + '</a></p></div>';
}

function showError(code) {
  const map = { bad_url: 'errBad', not_found: 'errNotFound', daily_limit: 'errLimit', net: 'errNet', server: 'errServer', no_key: 'errServer',
    channel: 'errChannel', playlist: 'errPlaylist', search: 'errSearch', clip: 'errClip', preview_unavailable: 'errPreview' };
  const key = map[code] || 'errServer';
  $('#result').innerHTML = '<div class="err"><h3>' + esc(t('errTitle')) + '</h3><p>' + esc(t(key)) + '</p></div>';
}


/* ---------- share ---------- */
function wireShare(d, keepClean) {
  const id = d && d.video && d.video.id;
  if (!id) return;
  /* on a shared link the address bar stays clean: the id lives in memory and in the share button */
  if (!keepClean) { try { history.replaceState(null, '', location.pathname + '?v=' + id); } catch (e) {} }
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
    '</div><p class="score-note">' + esc(t('scoreNote')) + '</p></div></div>';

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
      /* a passing row must not keep a problem-shaped label: txt[3] is the pass title when one exists */
      const rowTitle = (c.s === 'pass' || c.s === 'info') && txt[3] ? txt[3] : txt[0];
      const unit = c.n != null && UNITS[LANG][c.c] ? '<span class="badge" style="margin-inline-start:8px">' + fmtNum(c.n) + ' ' + esc(UNITS[LANG][c.c]) + '</span>' : '';
      return '<li class="row"><span class="dot ' + c.s + '"></span><div class="row-body"><p class="row-title">' + esc(rowTitle) + unit + '</p>' +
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
    $('#result').innerHTML = '<div class="err"><h3>' + esc(t('errTitle')) + '</h3><p>' + esc((window.BeeScanLocal.COPY[LANG] || {}).err || '') + '</p></div>';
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
  var q=window.BS_SHARED_V || new URLSearchParams(location.search).get('v');
  if(q){ $('#url').value=q; analyze(q, { share: true }); }
  if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(function(){}); }
  var deferred=null, ib=$('#installBtn');
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred=e; ib.hidden=false; ib.onclick=function(){ if(deferred){ deferred.prompt(); } }; });
  window.addEventListener('appinstalled', function(){ ib.hidden=true; });
})();
