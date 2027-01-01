// سئو: متادیتای هر صفحه، sitemap، robots.txt و رندر سمت سرور برای خزنده‌ها
// همه‌ی محتوا از همان داده‌های آکادمی (content/parts) ساخته می‌شود تا صفحه‌ی خزنده با صفحه‌ی کاربر یکی باشد.
const fs = require('fs');
const path = require('path');

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// متن کوتاه برای توضیحات متا: بدون نویسه‌های کنترلی و با طول محدود
const clip = (s, n) => { const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
const SITE = 'آکادمی الکترونیک';
const DEFAULT_DESC = 'آموزش تعاملی قطعه‌های الکترونیکی و رفع عیب بوردهای الکترونیک: درس‌های گام‌به‌گام با صحنه‌ی متحرک، کاتالوگ قطعه‌ها با پایه‌ها و دیتاشیت، آزمون و گواهی.';

function createSeo({ faults = [], parts = [], tracks = [], partCats = [], levels = {}, baseUrl = '', dates = {}, iotProjects = [] } = {}) {
  // تگ‌های موضوعی از همان ماژول مشترک public/js/iot-tags.js می‌آید تا فیلتر صفحه و متای پروژه یکی باشد
  let iotTagsFn = () => [];
  try { iotTagsFn = require(path.join(__dirname, '..', 'public/js/iot-tags.js')).iotTags || iotTagsFn; } catch { /* بی‌اثر */ }
  const BASE = String(baseUrl || process.env.SITE_URL || '').replace(/\/+$/, '');
  const url = p => BASE + p;

  // نگاشت درس‌ها به مسیر یادگیری (همان منطق trackOfFault در public/js/cats.js)
  const boardIds = new Set(tracks.board || []), repairIds = new Set(tracks.repair || []), meterMap = tracks.w || {};
  const trackOf = f => (repairIds.has(f.id) ? 'repair' : boardIds.has(f.id) ? 'board' : (meterMap[f.meter] || 'core'));
  const trackMeta = id => (tracks.meta || []).find(t => t.id === id) || { id, t: id, icon: '', desc: '' };
  // مسیرهای معتبر یادگیری (برای صفحه‌ی /track/:id؛ شناسه‌ی ناشناخته نباید صفحه‌ی ایندکس‌شدنی بسازد)
  const trackIds = new Set((tracks.meta || []).map(t => t.id));
  const catName = id => (partCats.find(c => c.id === id) || { t: id, icon: '' }).t;

  // ---- فهرست همه‌ی نشانی‌ها (برای sitemap و رندر) ----
  const paths = [
    { p: '/', pri: '1.0', freq: 'daily' },
    { p: '/faults', pri: '0.9', freq: 'daily' },
    { p: '/parts', pri: '0.9', freq: 'daily' },
    { p: '/exam', pri: '0.7', freq: 'weekly' },
    { p: '/about', pri: '0.6', freq: 'weekly' },
    { p: '/upsmap', pri: '0.8', freq: 'weekly' },
    { p: '/iot', pri: '0.8', freq: 'weekly' },
    { p: '/repair', pri: '0.8', freq: 'weekly' },
    { p: '/board', pri: '0.5', freq: 'weekly' },
    { p: '/bench', pri: '0.6', freq: 'weekly' },
    { p: '/project', pri: '0.4', freq: 'monthly' }
  ];
  (tracks.meta || []).forEach(t => paths.push({ p: '/track/' + t.id, pri: '0.8', freq: 'weekly' }));
  // lastmod هر درس/قطعه از تاریخ آخرین تغییر فایل محتوایش می‌آید (dates['f:<id>'] / dates['p:<en>'])
  faults.forEach(f => paths.push({ p: '/faults/' + f.id, pri: '0.7', freq: 'monthly', date: dates['f:' + f.id] }));
  parts.forEach(p => paths.push({ p: '/parts/' + encodeURIComponent(p.en), pri: '0.6', freq: 'monthly', date: dates['p:' + p.en] }));
  iotProjects.forEach(p => paths.push({ p: '/iot/' + p.id, pri: '0.7', freq: 'monthly', date: dates['i:' + p.id] }));
  // صفحه‌های خصوصی (پیشرفت، ورود، گواهی، مدیریت) در sitemap نمی‌آیند
  const privatePaths = /^\/(profile|login|cert|admin)(\/|$)/;

  // دامنه‌ی مؤثر: SITE_URL یا (اگر نبود) دامنه‌ای که از هدر Host درخواست می‌آید تا sitemap و robots نشانی نسبی ندهند
  // SITE_URL اگر تنظیم باشد همیشه اولویت دارد؛ دامنه‌ی درخواست فقط جای خالی آن را پر می‌کند
  const withBase = b => String(BASE || b || '').replace(/\/+$/, '');
  const abs = (b, p) => withBase(b) + p;

  // ---- sitemap.xml ----
  const sitemap = (b) => {
    const today = new Date().toISOString().slice(0, 10);
    const rows = paths.filter(x => !privatePaths.test(x.p)).map(x => { const lm = x.date || (dates && Object.keys(dates).length ? today : null); return `  <url><loc>${esc(abs(b, x.p))}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ''}<changefreq>${x.freq}</changefreq><priority>${x.pri}</priority></url>`; }).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
  };

  // ---- robots.txt ----
  const robots = (b) => [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    'Disallow: /profile',
    'Disallow: /login',
    'Disallow: /cert',
    '',
    'Sitemap: ' + abs(b, '/sitemap.xml'),
    ''
  ].join('\n');

  // ---- اینترنت اشیا: توصیف صفحه‌ی فهرست و JSON-LD هر پروژه ----
  const iotBoards = () => {
    const c = {};
    iotProjects.forEach(p => { const b = String(p.board || '').split(/[+(]/)[0].trim(); if (b) c[b] = (c[b] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([b, n]) => `${b} (${n})`).join('، ');
  };
  // توضیح هاب: اگر فهرست بردها بلندتر از سقف باشد، کوتاه می‌شود ولی جمله‌ی اصلی حفظ می‌ماند
  function iotHubDesc() {
    const n = iotProjects.length || 0;
    const boards = iotBoards();
    const base = `${n} پروژه‌ی کامل اینترنت اشیا با نقشه‌ی اتصال، فهرست ماژول‌ها، سورس کد آماده و مراحل ساخت: آردوینو، ESP32، ESP8266 و رزبری پای.`;
    if (!boards) return clip(base, 300);
    const room = 300 - base.length - 8;
    return room > 20 ? `${base} بردها: ${clip(boards, room)}.` : clip(base, 300);
  }
  // موضوع‌های پروژه‌ها با شمار هر تگ (از همان ماژول تگ مشترک)
  function iotTagList() {
    const c = {};
    iotProjects.forEach(p => iotTagsFn(p).forEach(t => { c[t] = (c[t] || 0) + 1; }));
    return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} (${n})`).join('، ');
  }
  // کلمات کلیدی هر پروژه از عنوان، برد، سطح و ماژول‌هایش ساخته می‌شود
  function iotKeywords(pr) {
    const mods = (pr.modules || []).slice(0, 6).map(x => String(x).replace(/\s*\(.*$/, ''));
    return [pr.t, pr.board, pr.level, ...iotTagsFn(pr), 'پروژه IoT', 'آموزش اینترنت اشیا', ...mods].filter(Boolean).join(', ');
  }
  // JSON-LD پروژه: HowTo (مراحل) + BreadcrumbList در headTags اضافه می‌شود
  function iotLd(pr) {
    const steps = (pr.steps || []).map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d }));
    const ld = [{
      '@context': 'https://schema.org', '@type': 'HowTo',
      name: pr.t, description: clip(pr.desc || '', 300), inLanguage: 'fa-IR',
      url: url('/iot/' + pr.id),
      totalTime: /([۰-۹0-9]+)/.test(String(pr.time || '')) ? 'PT' + (/[۰-۹]/.test(String(pr.time)) ? '60M' : (parseInt(pr.time, 10) || 60) + 'M') : 'PT60M',
      step: steps,
      supply: (pr.modules || []).map(m => ({ '@type': 'HowToSupply', name: String(m) })),
      tool: (pr.modules || []).slice(0, 3).map(m => ({ '@type': 'HowToTool', name: String(m) }))
    }];
    return ld;
  }
  // ---- متادیتای یک صفحه ----
  // رمزگشایی امن: نشانی‌ای مثل /faults/%e0%a4%a یا /parts/%zz درصدِ ناقص دارد؛
  // decodeURIComponent روی آن استثنا می‌دهد و قبلاً پاسخ ۵۰۰ می‌شد (به‌جای ۴۰۴).
  // حالا همان رشته‌ی خام برمی‌گردد و در فهرست درس/قطعه/پروژه پیدا نمی‌شود، پس ۴۰۴ درست برمی‌گردد.
  const safeDecode = s => { try { return decodeURIComponent(s); } catch { return String(s); } };
  const metaFor = p => {
    const iotM = /^\/iot\/([^/]+)$/.exec(p);
    if (iotM) {
      const key = safeDecode(iotM[1]);
      const pr = iotProjects.find(x => x.id === key);
      if (pr) return { title: pr.t + ' — پروژه‌ی IoT', desc: clip(pr.desc, 160), canonical: '/iot/' + pr.id, type: 'article', crumbs: [['پروژه‌های اینترنت اشیا', '/iot'], [pr.t, '/iot/' + pr.id]], jsonld: iotLd(pr), keywords: iotKeywords(pr) };
      return null;
    }
    const m = /^\/(faults|parts|track)\/(.+)$/.exec(p);
    if (m) {
      const kind = m[1], key = safeDecode(m[2]);
      if (kind === 'faults') {
        const f = faults.find(x => x.id === key);
        if (f) return { title: f.fa, desc: clip(f.simple || f.intro, 160), canonical: '/faults/' + f.id, type: 'article', crumbs: [['درس‌های رفع عیب', '/faults'], [f.fa, '/faults/' + f.id]], jsonld: faultLd(f) };
      }
      if (kind === 'parts') {
        let name = key; try { name = decodeURIComponent(key); } catch { /* همان */ }
        const p2 = parts.find(x => x.en === name);
        if (p2) return { title: p2.fa, desc: clip(p2.desc, 160), canonical: '/parts/' + encodeURIComponent(p2.en), type: 'article', crumbs: [['قطعات الکترونیکی', '/parts'], [p2.fa, '/parts/' + encodeURIComponent(p2.en)]], jsonld: partLd(p2) };
      }
      if (kind === 'track') {
        if (!trackIds.has(key)) return null;
        const t = trackMeta(key);
        const list = faults.filter(f => trackOf(f) === key);
        return { title: t.t, desc: clip(t.desc + ' — ' + list.length + ' درس', 160), canonical: '/track/' + t.id, type: 'website', crumbs: [['مسیرهای یادگیری', '/'], [t.t, '/track/' + t.id]], jsonld: null };
      }
    }
    const simple = {
      '/': { title: SITE + ' — آموزش قطعات و رفع عیب بورد الکترونیک', desc: DEFAULT_DESC, type: 'website' },
      '/faults': { title: 'رفع عیب بوردهای الکترونیک', desc: 'درس‌های گام‌به‌گام رفع عیب بورد با صحنه‌ی متحرک: از «برد روشن نمی‌شود» تا بوت‌لوپ، USB، شارژ، نمایشگر و اترنت.', type: 'website' },
      '/parts': { title: 'قطعات الکترونیکی', desc: 'کاتالوگ قطعه‌های الکترونیکی با پایه‌ها، مشخصات، جایگزین‌ها، پرسش‌های رایج و نقشه‌ی تصویری پایه‌ها.', type: 'website' },
      '/exam': { title: 'آزمون الکترونیک', desc: 'آزمون ۱۰ سؤالی از درس‌ها و قطعه‌ها با نمره‌ی قبولی ۷۰٪ و کارنامه‌ی هر مبحث.', type: 'website' },
      '/repair': { title: 'تعمیرات انواع بورد', desc: 'درس‌های تعمیر مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه، برد صنعتی، کولر گازی و سایر بردها.', type: 'website' },
      '/about': { title: 'سرفصل‌ها', desc: 'سرفصل‌های دوره‌ی آکادمی الکترونیک و فهرست موضوع‌ها.', type: 'website' },
      '/iot': { title: 'پروژه‌های اینترنت اشیا (IoT)', desc: iotHubDesc(), type: 'website', keywords: 'پروژه اینترنت اشیا, آردوینو, ESP32, ESP8266, رزبری پای, Pico W, پروژه IoT, ساخت پروژه الکترونیک' },
      '/upsmap': { title: 'نقشه‌ی تعمیر یو‌پی‌اس', desc: 'مسیر گام‌به‌گام تعمیر یو‌پی‌اس: ایمنی و تخلیه‌ی خازن، حفاظت و ارت، تست خروجی، تعمیر شارژر و رله، گزارش کار.', type: 'website' },
      '/board': { title: 'جدول امتیازات', desc: 'جدول امتیازات یادگیرندگان آکادمی الکترونیک.', type: 'website' },
      '/bench': { title: 'کارگاه تعمیرکار', desc: 'ابزارهای کارگاهی برای تمرین تعمیر برد.', type: 'website' },
      '/project': { title: 'درباره‌ی پروژه', desc: 'درباره‌ی پروژه‌ی آکادمی الکترونیک و آمار محتوای آن.', type: 'website' },
      '/profile': { title: 'پیشرفت من', desc: 'پیشرفت یادگیری من.', type: 'website' },
      '/login': { title: 'ورود / ثبت‌نام', desc: 'ورود به حساب کاربری آکادمی الکترونیک.', type: 'website' },
      '/cert': { title: 'گواهی', desc: 'گواهی پایان دوره‌ی آکادمی الکترونیک.', type: 'website' },
      '/admin': { title: 'مدیریت', desc: 'پنل مدیریت.', type: 'website' }
    }[p];
    if (simple) return { ...simple, canonical: p === '/' ? '/' : p, crumbs: [], jsonld: null, noindex: /^\/(profile|login|cert|admin)$/.test(p) };
    return null;
  };

  // مسیر واقعی صفحه‌ها (برای لینک‌های داخلی پیش‌رندر) — نام قطعه‌ها انکدشده است تا «/» در نشانی خراب نشود
  const trackPaths = () => (tracks.meta || []).map(t => ({ href: url('/track/' + t.id), t: t.t, note: t.desc }));
  const faultPaths = (list, limit) => list.slice(0, limit).map(f => ({ href: url('/faults/' + f.id), t: f.fa, note: clip(f.simple || f.intro, 90) }));
  const partPaths = (list, limit) => list.slice(0, limit).map(p => ({ href: url('/parts/' + encodeURIComponent(p.en)), t: p.fa + ' (' + p.en + ')', note: clip(p.desc, 90) }));

  // ---- JSON-LD ----
  function faultLd(f) {
    const steps = (f.steps || []).map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d }));
    return {
      '@context': 'https://schema.org', '@type': 'HowTo',
      name: f.fa, description: clip(f.simple || f.intro, 300), inLanguage: 'fa-IR',
      tool: (f.tool || '').split(/[،,]/).map(x => x.trim()).filter(Boolean).map(x => ({ '@type': 'HowToTool', name: x })),
      step: steps, totalTime: 'PT15M',
      url: url('/faults/' + f.id)
    };
  }
  function partLd(p) {
    const faq = (p.faq || []).map(x => ({ q: Array.isArray(x) ? x[0] : x.q, a: Array.isArray(x) ? x[1] : x.a })).filter(x => x.q && x.a);
    const ld = [
      {
        '@context': 'https://schema.org', '@type': 'TechArticle',
        headline: p.fa + ' — ' + p.en, description: clip(p.desc, 300), inLanguage: 'fa-IR',
        about: p.en, url: url('/parts/' + encodeURIComponent(p.en)),
        keywords: [p.en, p.fa, p.code, ...(p.tags || [])].filter(Boolean).join(', ')
      }
    ];
    if (faq.length) ld.push({
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faq.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }))
    });
    return ld;
  }

  const breadcrumbsLd = (crumbs) => crumbs.length < 2 ? null : {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: url(c[1]) }))
  };

  const headTags = (p, m, b) => {
    const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE, url: url('/'), inLanguage: 'fa-IR', description: DEFAULT_DESC }]
      .concat(m.jsonld || []).concat(breadcrumbsLd(m.crumbs || []) || []).filter(Boolean);
    return [
      `<title>${esc(String(m.title || SITE).includes(SITE) ? m.title : m.title + ' · ' + SITE)}</title>`,
      `<meta name="description" content="${esc(m.desc)}">`,
      m.keywords ? `<meta name="keywords" content="${esc(m.keywords)}">` : '',
      `<link rel="canonical" href="${esc(abs(b, m.canonical))}">`,
      m.noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large">',
      `<meta property="og:site_name" content="${esc(SITE)}">`,
      `<meta property="og:type" content="${m.type === 'article' ? 'article' : 'website'}">`,
      `<meta property="og:title" content="${esc(m.title)}">`,
      `<meta property="og:description" content="${esc(m.desc)}">`,
      `<meta property="og:url" content="${esc(abs(b, m.canonical))}">`,
      `<meta property="og:locale" content="fa_IR">`,
      // تصویر اشتراک‌گذاری: آیکن ۵۱۲ سایت با اندازه و متن جایگزین (لینک‌های شبکه‌های اجتماعی به آن نیاز دارند)
      `<meta property="og:image" content="${esc(url('/og.png'))}">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta property="og:image:alt" content="${esc(SITE)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:image" content="${esc(url('/og.png'))}">`,
      `<meta name="twitter:title" content="${esc(m.title)}">`,
      `<meta name="twitter:description" content="${esc(m.desc)}">`,
      ld.length ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''
    ].filter(Boolean).join('\n');
  };

  // ---- بدنه‌ی پیش‌رندر: محتوای واقعی همان صفحه برای خزنده‌ها ----
  const links = list => `<ul>${list.map(x => `<li><a href="${esc(x.href)}">${esc(x.t)}</a>${x.note ? ' — ' + esc(x.note) : ''}</li>`).join('')}</ul>`;
  const faultLinks = faultPaths;
  const partLinks = partPaths;

  function bodyFor(p) {
    const iotM = /^\/iot\/([^/]+)$/.exec(p);
    if (iotM) {
      const key = safeDecode(iotM[1]);
      const pr = iotProjects.find(x => x.id === key);
      if (pr) {
        return `<nav aria-label="مسیر صفحه"><a href="${url('/')}">خانه</a> › <a href="${url('/iot')}">پروژه‌های اینترنت اشیا</a> › <span>${esc(pr.t)}</span></nav>
<h1>${esc(pr.t)}</h1>
<p>${esc(pr.desc)}</p>
<p>برد: ${esc(pr.board || '')} · سطح: ${esc(pr.level || '')} · ${esc(pr.time || '')}</p>
<h2>ماژول‌های لازم</h2><ul>${(pr.modules || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>گام‌ها</h2><ol>${(pr.steps || []).map(s => `<li><b>${esc(s.t)}</b> — ${esc(s.d)}</li>`).join('')}</ol>
${pr.code ? `<h2>سورس کد</h2><pre dir="ltr">${esc(pr.code)}</pre>` : ''}
<p><a href="${url('/iot')}">همه‌ی پروژه‌های اینترنت اشیا</a></p>`;
      }
    }
    const m = /^\/(faults|parts|track)\/(.+)$/.exec(p);
    if (m) {
      const kind = m[1], key = safeDecode(m[2]);
      if (kind === 'faults') {
        const f = faults.find(x => x.id === key);
        if (f) {
          return `<nav aria-label="مسیر صفحه"><a href="${url('/')}">خانه</a> › <a href="${url('/faults')}">درس‌های رفع عیب</a> › <span>${esc(f.fa)}</span></nav>
<h1>${esc(f.fa)}</h1>
<p dir="ltr">${esc(f.en)}</p>
<p>${esc(f.intro)}</p>
${f.simple ? `<p><b>به زبان ساده:</b> ${esc(f.simple)}</p>` : ''}
<p>ابزار لازم: ${esc(f.tool)} · سطح: ${esc((levels[f.level] || { t: 'متوسط' }).t)} · ${(f.steps || []).length} گام</p>
<h2>گام‌ها</h2>
<ol>${(f.steps || []).map(s => `<li><b>${esc(s.t)}</b> — ${esc(s.d)}</li>`).join('')}</ol>
${(f.quiz || []).length ? `<h2>آزمون کوتاه</h2><ol>${f.quiz.map(q => `<li>${esc(q.q)}<ul>${(q.o || []).map(o => `<li>${esc(o)}</li>`).join('')}</ul></li>`).join('')}</ol>` : ''}
<p><a href="${url('/faults')}">همه‌ی درس‌های رفع عیب</a></p>`;
        }
      }
      if (kind === 'parts') {
        let name = key; try { name = decodeURIComponent(key); } catch { /* همان */ }
        const p2 = parts.find(x => x.en === name);
        if (p2) {
          return `<nav aria-label="مسیر صفحه"><a href="${url('/')}">خانه</a> › <a href="${url('/parts')}">قطعات الکترونیکی</a> › <span>${esc(p2.fa)}</span></nav>
<h1>${esc(p2.fa)}</h1>
<p dir="ltr">${esc(p2.en)}</p>
<p>${esc(p2.desc)}</p>
<p>دسته: ${esc(catName(p2.cat))} · پکیج: ${esc(p2.pack)} · کد: ${esc(p2.code)} · جای‌گیری: ${esc(p2.where)}</p>
<h2>پایه‌ها</h2><ul>${(p2.pins || []).map(x => `<li><b>${esc(x[0])}</b> — ${esc(x[1])}</li>`).join('')}</ul>
<h2>مشخصات</h2><ul>${(p2.rating || []).map(r => `<li><b>${esc(r[0])}</b> — ${esc(r[1])}</li>`).join('')}</ul>
${(p2.alt || []).length ? `<h2>جایگزین‌ها</h2><ul>${p2.alt.map(a => `<li>${esc(a.fa || a.en)} (${esc(a.en || '')})${a.note ? ' — ' + esc(a.note) : ''}</li>`).join('')}</ul>` : ''}
${(p2.faq || []).length ? `<h2>پرسش‌های رایج</h2>${p2.faq.map(x => { const q = Array.isArray(x) ? x[0] : x.q, a = Array.isArray(x) ? x[1] : x.a; return `<h3>${esc(q)}</h3><p>${esc(a)}</p>`; }).join('')}` : ''}
<p><a href="${url('/parts')}">همه‌ی قطعه‌ها</a></p>`;
        }
      }
      if (kind === 'track') {
        if (!trackIds.has(key)) return '';
        const t = trackMeta(key);
        const list = faults.filter(f => trackOf(f) === key);
        return `<h1>${esc(t.t)}</h1><p>${esc(t.desc)}</p><p>${list.length} درس</p>${links(faultLinks(list, 400))}`;
      }
    }
    const top = [].concat(...['u', 'k', 'd', 't', 'f', 'r'].map(c => parts.filter(x => x.cat === c).slice(0, 2)));
    const page = {
      '/': `<h1>${esc(SITE)}</h1><p>${esc(DEFAULT_DESC)}</p>
<p>${faults.length} درس رفع عیب بورد · ${parts.length} قطعه‌ی الکترونیکی · ${iotProjects.length} پروژه‌ی اینترنت اشیا · ${(tracks.meta || []).length} مسیر یادگیری</p>
<h2>مسیرهای یادگیری</h2>${links(trackPaths())}
<h2>پروژه‌های اینترنت اشیا</h2>${links(iotProjects.slice(0, 20).map(x => ({ href: url('/iot/' + x.id), t: x.t, note: x.board })))}
<p><a href="${url('/iot')}">همه‌ی ${iotProjects.length} پروژه‌ی IoT</a></p>
<h2>درس‌های رفع عیب</h2>${links(faultLinks(faults, 40))}
<h2>قطعه‌های الکترونیکی</h2>${links(partLinks(parts, 40))}
<p><a href="${url('/faults')}">همه‌ی درس‌ها</a> · <a href="${url('/parts')}">همه‌ی قطعه‌ها</a> · <a href="${url('/exam')}">آزمون</a></p>`,
      // صفحه‌ی هاب: پروژه‌ها به تفکیک برد گروه می‌شوند تا خزنده ساختار موضوعی ببیند
      '/iot': (() => {
        const byBoard = new Map();
        iotProjects.forEach(x => { const b = x.board || 'سایر'; if (!byBoard.has(b)) byBoard.set(b, []); byBoard.get(b).push(x); });
        const groups = [...byBoard.entries()].sort((a, b) => b[1].length - a[1].length)
          .map(([b, list]) => `<h2>${esc(b)} <small>(${list.length} پروژه)</small></h2>${links(list.map(x => ({ href: url('/iot/' + x.id), t: x.t, note: [x.level, x.time].filter(Boolean).join(' · ') })))}`)
          .join('');
        return `<h1>پروژه‌های اینترنت اشیا (IoT)</h1><p>${iotProjects.length} پروژه‌ی کامل با نقشه‌ی اتصال، فهرست ماژول‌ها، سورس کد و انیمیشن ۵ فریمی.</p>
<h2>بردها</h2><p>${esc(iotBoards())}</p>
<h2>موضوع‌ها</h2><p>${esc(iotTagList())}</p>
${groups}`;
      })(),
      '/faults': `<h1>رفع عیب بوردهای الکترونیک</h1><p>${faults.length} درس گام‌به‌گام با صحنه‌ی متحرک و آزمون کوتاه.</p>${links(faultLinks(faults, 400))}`,
      '/parts': `<h1>قطعات الکترونیکی</h1><p>${parts.length} قطعه در ${partCats.length} دسته، با پایه‌ها، مشخصات و دیتاشیت.</p><h2>دسته‌ها</h2>${links(partCats.map(c => ({ href: url('/parts'), t: c.t, note: parts.filter(x => x.cat === c.id).length + ' قطعه' })))}${links(partLinks(parts, 400))}`,
      '/exam': `<h1>آزمون الکترونیک</h1><p>آزمون ۱۰ سؤالی از درس‌ها و قطعه‌ها، نمره‌ی قبولی ۷۰٪.</p>${links(trackPaths().filter(t => !/\/core$/.test(t.href)))}`,
      '/repair': `<h1>تعمیرات انواع بورد</h1><p>${faults.filter(f => trackOf(f) === 'repair').length} درس تعمیر مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه، برد صنعتی و …</p>${links(faultLinks(faults.filter(f => trackOf(f) === 'repair'), 400))}`,
      '/about': `<h1>سرفصل‌ها</h1><p>سرفصل‌های دوره‌ی ${esc(SITE)}.</p>${links(trackPaths())}`,
      '/upsmap': `<h1>نقشه‌ی تعمیر یو‌پی‌اس</h1><p>مسیر تعمیر یو‌پی‌اس در پنج گام: ایمن کردن، حفاظت و ارت، تست خروجی، تعمیر شارژر و رله، گزارش کار.</p>${links(faultLinks(faults.filter(f => /^f-ups-(safe-open|hv-cap|battery-safe|earth-leak|short-protect|hot-touch|sine-test|charger-relay|bench-log)$/.test(f.id)), 20))}`,
      '/project': `<h1>درباره‌ی پروژه</h1><p>${esc(SITE)} — ${faults.length} درس رفع عیب، ${parts.length} قطعه‌ی الکترونیکی، آزمون و گواهی.</p>`,
      '/board': `<h1>جدول امتیازات</h1><p>جدول امتیازات یادگیرندگان ${esc(SITE)}.</p>`,
      '/bench': `<h1>کارگاه تعمیرکار</h1><p>ابزارهای تمرین تعمیر برد.</p>`,
      '/profile': `<h1>پیشرفت من</h1>`,
      '/login': `<h1>ورود / ثبت‌نام</h1>`,
      '/cert': `<h1>گواهی</h1>`,
      '/admin': `<h1>مدیریت</h1>`
    }[p];
    return page || `<h1>${esc(SITE)}</h1><p>${esc(DEFAULT_DESC)}</p>`;
  }

  // ---- صفحه‌ی کامل HTML برای خزنده‌ها (با همان اسکریپت‌های برنامه تا کاربر هم بتواند ادامه دهد) ----
  const appShell = () => {
    try { return fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8'); }
    catch { return '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="app"></main></body></html>'; }
  };
  // پاک کردن متاتگ‌های پیش‌فرض index.html (canonical، og، twitter، description، robots) تا متاتگ صفحه‌ی پیش‌رندر تنها بماند
  const stripHead = html => html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<link[^>]+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<meta[^>]+(?:name|property)="(?:description|robots|keywords|author|application-name|twitter:[a-z]+|og:[a-z:]+)"[^>]*>\s*/gi, '')
    .replace(/<meta[^>]+property="og:site_name"[^>]*>\s*/gi, '');
  const renderPage = (p, b) => {
    const m = metaFor(p);
    if (!m) return null;
    let html = stripHead(appShell());
    if (!/hreflang="fa-IR"/.test(html)) html = html.replace('</head>', '<link rel="alternate" hreflang="fa-IR" href="' + esc(abs(b, p || '/')) + '">\n</head>');
    const head = headTags(p, m, b);
    html = html.replace('</head>', head + '\n</head>');
    const body = bodyFor(p);
    // محتوای پیش‌رندر داخل #app گذاشته می‌شود؛ برنامه بعد از بارگذاری جای آن را می‌گیرد
    // aria-live روی main نمی‌گذاریم: صفحه‌خوان کل محتوا را در هر تغییر کوچک می‌خواند؛ اعلام صفحه با #sr-live انجام می‌شود
    html = html.replace(/<main id="app"[^>]*><\/main>/, `<main id="app" tabindex="-1" role="main" aria-label="محتوای اصلی"><div class="ssr">${body}</div></main>`);
    if (!/<main id="app"/.test(html)) html = html.replace('</body>', `<main id="app"><div class="ssr">${body}</div></main></body>`);
    // مسیر نسبی فایل‌ها (style.css، js/...) → مطلق، تا در صفحه‌ی /faults/f-short هم درست بارگذاری شوند
    html = html.replace(/(src|href)="(?!https?:|\/\/|\/|#|mailto:|data:)([^"]+)"/g, (_, a, v) => `${a}="${url('/' + v.replace(/^\.\//, ''))}"`);
    return html;
  };

  // پوسته‌ی اپ برای کاربر عادی: index.html با متاتگ‌های همین مسیر، بدون محتوای پیش‌رندر (اسکریپت‌ها صفحه را می‌سازند)
  // پوسته‌ی اپ برای کاربر عادی. متاتگ‌ها باید به نشانی همین صفحه اشاره کنند (p)، نه ریشه؛
  // وگرنه canonical/og:url صفحه‌ی پروژه به «/» می‌رود
  const shellFor = (m, p, b) => {
    let html = stripHead(appShell());
    // <base href="/">: نشانی‌های نسبی (js/*.js، style.css، fonts/) در نشانی‌های چندبخشی مثل /iot/<id>
    // و /parts/<en> باید از ریشه‌ی سایت حساب شوند، نه از مسیر صفحه (وگرنه /iot/js/iot.js → ۴۰۴)
    if (!/<base\s/i.test(html)) html = html.replace('<head>', '<head>\n<base href="/">');
    // راهنمای زبان محتوا برای موتورهای جستجو (فارسی/ایران) در همه‌ی صفحه‌ها
    if (!/hreflang="fa-IR"/.test(html)) html = html.replace('</head>', '<link rel="alternate" hreflang="fa-IR" href="' + esc(abs(b, p || '/')) + '">\n</head>');
    html = html.replace('</head>', headTags(p || '/', m, b) + '\n</head>');
    // لینک‌های کمکی سئو: فهرست پروژه‌های IoT (JSON) و نقشه‌ی سایت بخش‌ها
    if (p === '/iot' || /^\/iot\//.test(p)) {
      html = html.replace('</head>', `<link rel="alternate" type="application/json" href="${url('/iot.json')}">\n</head>`);
    }
    html = html.replace(/(src|href)="(?!https?:|\/\/|\/|#|mailto:|data:)([^"]+)"/g, (_, a, v) => `${a}="${url('/' + v.replace(/^\.\//, ''))}"`);
    return html;
  };
  const renderShell = (p, b) => { const m = metaFor(p); return m ? shellFor(m, p, b) : null; };
  // پوسته با متادیتای دلخواه (برای صفحه‌ی ۴۰۴)
  const renderShellMeta = (m, b) => shellFor(m, undefined, b);

  // مسیر درخواست → مسیر سئو (بدون اسلش آخر و با رمزگشایی)
  const normalize = (reqPath) => {
    let p = String(reqPath || '/').split('?')[0];
    if (p.length > 1) p = p.replace(/\/+$/, '');
    // نام قطعه‌ها می‌تواند «/» داشته باشد (مثل «SMD Inductor 0603/0805»)؛ آن‌ها انکدشده می‌آیند و نباید رمزگشایی شوند
    if (p.startsWith('/parts/')) return p;
    try { p = decodeURI(p); } catch { /* همان */ }
    return p || '/';
  };

  return { BASE, url, paths, sitemap, robots, metaFor, headTags, bodyFor, renderPage, renderShell, renderShellMeta, normalize, trackOf, trackMeta, faultLd, partLd, iotLd, iotKeywords, iotHubDesc, iotTagList };
}

module.exports = { createSeo, esc, clip, DEFAULT_DESC, SITE };
