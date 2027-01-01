// سئوی سمت کاربر: برای هر مسیر عنوان، توضیح متا، canonical، Open Graph و داده‌ی ساخت‌یافته (JSON-LD) را به‌روز می‌کند
// و نشانی را از هش به مسیر واقعی (History API) می‌برد تا هر درس و قطعه نشانی قابل ایندکس داشته باشد.
// مبنای آدرس‌ها همان دامنه‌ی صفحه است (window.__SEO.base اگر سرور آن را گذاشته باشد) تا canonical و og:url مطلق باشند.

const SEO = {
  site: 'آکادمی الکترونیک',
  base: (function () {
    // اگر صفحه از سرور با مسیر واقعی آمده باشد، همان مبنای آدرس است؛ وگرنه ریشه‌ی دامنه
    try { return (window.__SEO && window.__SEO.base) || (location.protocol + '//' + location.host); } catch { return ''; }
  })(),
  defaults: {
    title: 'آکادمی الکترونیک — آموزش قطعات و رفع عیب بورد الکترونیک',
    desc: 'آموزش تعاملی قطعه‌های الکترونیکی و رفع عیب بوردهای الکترونیک: درس‌های گام‌به‌گام با صحنه‌ی متحرک، کاتالوگ قطعه‌ها با پایه‌ها و دیتاشیت، آزمون و گواهی.'
  },
  // مسیرهای بدون محتوای اختصاصی (نباید ایندکس شوند)
  noindex: /^\/(profile|login|cert|admin)(\/|$)/,
  // مسیرهای عمومی و عنوان/توضیح ثابتشان
  static: {
    '/': { title: 'آکادمی الکترونیک — آموزش قطعات و رفع عیب بورد الکترونیک', desc: 'آموزش تعاملی قطعه‌های الکترونیکی و رفع عیب بوردهای الکترونیک: درس‌های گام‌به‌گام با صحنه‌ی متحرک، کاتالوگ قطعه‌ها با پایه‌ها و دیتاشیت، آزمون و گواهی.' },
    '/faults': { title: 'رفع عیب بوردهای الکترونیک', desc: 'درس‌های گام‌به‌گام رفع عیب بورد با صحنه‌ی متحرک: از «برد روشن نمی‌شود» تا بوت‌لوپ، USB، شارژ، نمایشگر و اترنت.' },
    '/parts': { title: 'قطعات الکترونیکی', desc: 'کاتالوگ قطعه‌های الکترونیکی با پایه‌ها، مشخصات، جایگزین‌ها، پرسش‌های رایج و نقشه‌ی تصویری پایه‌ها.' },
    '/exam': { title: 'آزمون الکترونیک', desc: 'آزمون ۱۰ سؤالی از درس‌ها و قطعه‌ها با نمره‌ی قبولی ۷۰٪ و کارنامه‌ی هر مبحث.' },
    '/repair': { title: 'تعمیرات انواع بورد', desc: 'درس‌های تعمیر مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه، برد صنعتی، کولر گازی و سایر بردها.' },
    '/about': { title: 'سرفصل‌ها', desc: 'سرفصل‌های دوره‌ی آکادمی الکترونیک و فهرست موضوع‌ها.' },
    '/upsmap': { title: 'نقشه‌ی تعمیر یو‌پی‌اس', desc: 'مسیر گام‌به‌گام تعمیر یو‌پی‌اس: ایمنی و تخلیه‌ی خازن، حفاظت و ارت، تست خروجی، تعمیر شارژر و رله، گزارش کار.' },
    '/board': { title: 'جدول امتیازات', desc: 'جدول امتیازات یادگیرندگان آکادمی الکترونیک.' },
    '/bench': { title: 'کارگاه تعمیرکار', desc: 'ابزارهای کارگاهی برای تمرین تعمیر برد.' },
    '/project': { title: 'درباره‌ی پروژه', desc: 'درباره‌ی پروژه‌ی آکادمی الکترونیک و آمار محتوای آن.' },
    '/profile': { title: 'پیشرفت من', desc: 'پیشرفت یادگیری من.' },
    '/login': { title: 'ورود / ثبت‌نام', desc: 'ورود به حساب کاربری آکادمی الکترونیک.' },
    '/cert': { title: 'گواهی', desc: 'گواهی پایان دوره‌ی آکادمی الکترونیک.' },
    '/admin': { title: 'مدیریت', desc: 'پنل مدیریت.' }
  }
};

// ---- ابزارهای کوچک ----
const seoClip = (s, n) => { const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
const seoAbs = p => SEO.base.replace(/\/+$/, '') + (p.startsWith('/') ? p : '/' + p);
const seoSet = (sel, attrs) => {
  let el = document.head.querySelector(sel);
  if (!el) { el = document.createElement(sel.startsWith('meta') ? 'meta' : 'link'); document.head.appendChild(el); }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
};

// نشانی واقعی یک مسیر صفحه (برای canonical و اشتراک‌گذاری)
function seoPathOf(r) {
  const n = (r && r.name) || 'home';
  if (n === 'home' || n === '' || n === 'home') return '/';
  // arg یک مقدار یگانه است (نام قطعه یا شناسه‌ی درس)؛ اگر «/» داشته باشد باید %2F شود،
  // نه جداکننده‌ی مسیر — وگرنه canonical به مسیری ۴۰۴ می‌رسد (SMD Inductor 0603/0805)
  const arg = r.arg ? '/' + encodeURIComponent(String(r.arg)) : '';
  if (n === 'track' && !r.arg) return '/';
  if (n === 'faults' && !r.arg) return '/faults';
  if (n === 'parts' && !r.arg) return '/parts';
  return '/' + n + arg;
}

// ---- اعمال متادیتا روی head ----
function seoApply(meta) {
  // عنوان‌هایی که خودشان نام سایت را دارند (مثل عنوان خانه) دوباره پسوند نمی‌گیرند
  const raw = meta.title || SEO.defaults.title;
  const title = raw.includes(SEO.site) ? raw : raw + ' · ' + SEO.site;
  document.title = title;
  const desc = seoClip(meta.desc || SEO.defaults.desc, 160);
  const url = seoAbs(meta.canonical || '/');
  const noindex = meta.noindex !== undefined ? meta.noindex : SEO.noindex.test(meta.canonical || '/');
  seoSet('meta[name="description"]', { name: 'description', content: desc });
  seoSet('link[rel="canonical"]', { rel: 'canonical', href: url });
  seoSet('meta[name="robots"]', { name: 'robots', content: noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large' });
  seoSet('meta[property="og:site_name"]', { property: 'og:site_name', content: SEO.site });
  seoSet('meta[property="og:type"]', { property: 'og:type', content: meta.type === 'article' ? 'article' : 'website' });
  seoSet('meta[property="og:title"]', { property: 'og:title', content: meta.title || SEO.defaults.title });
  seoSet('meta[property="og:description"]', { property: 'og:description', content: desc });
  seoSet('meta[property="og:url"]', { property: 'og:url', content: url });
  seoSet('meta[property="og:locale"]', { property: 'og:locale', content: 'fa_IR' });
  // تصویر اشتراک‌گذاری: همان تصویر اختصاصی ۱۲۰۰×۶۳۰ (نه آیکن مربعی) تا با پیش‌رندر سرور و همه‌ی شبکه‌ها یکی باشد
  seoSet('meta[property="og:image"]', { property: 'og:image', content: seoAbs('/og.png') });
  seoSet('meta[property="og:image:width"]', { property: 'og:image:width', content: '1200' });
  seoSet('meta[property="og:image:height"]', { property: 'og:image:height', content: '630' });
  seoSet('meta[property="og:image:alt"]', { property: 'og:image:alt', content: SEO.site });
  seoSet('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  seoSet('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.title || SEO.defaults.title });
  seoSet('meta[name="twitter:description"]', { name: 'twitter:description', content: desc });
  seoSet('meta[name="twitter:image"]', { name: 'twitter:image', content: seoAbs('/og.png') });
  seoSet('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt', content: SEO.site });
  // JSON-LD: خالی کردن قبلی و گذاشتن تازه
  document.head.querySelectorAll('script[data-seo-ld]').forEach(x => x.remove());
  const lds = [].concat(meta.jsonld || []).filter(Boolean);
  if (meta.crumbs && meta.crumbs.length >= 2) lds.push({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: meta.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: seoAbs(c[1]) }))
  });
  lds.forEach(ld => {
    const s = document.createElement('script');
    s.type = 'application/ld+json'; s.dataset.seoLd = '1';
    s.textContent = JSON.stringify(ld).replace(/</g, '\\u003c');
    document.head.appendChild(s);
  });
}

// ---- متادیتای هر صفحه بر اساس مسیر ----
function seoForRoute(r) {
  const n = r.name || 'home';
  const path = seoPathOf(r);
  // مسیر «/parts/<name>» و «/faults/<id>» همیشه یک صفحه‌ی اختصاصی است؛
  // روی هشِ بدون آرگومان (#/parts) عنوان فهرست می‌ماند
  // روی نشانی واقعی، آرگومان از خود مسیر خوانده می‌شود (رابط route در app.js آرگومان را با «/» به هم می‌چسباند
  // و قطعه‌های چندبخشی مثل «SMD Resistor 0603» فقط در مسیر سالم‌اند)
  const fromPath = path.split('/').filter(Boolean).slice(1).join('/');
  const arg = r.arg || fromPath;
  if (n === 'home' || n === '' || n === 'track') {
    if (n === 'bench' && arg) {
      const names = { check: 'چک‌لیست تعمیر', jobs: 'دفتر کار', ref: 'بانک ولتاژ', code: 'کدخوان قطعه', calc: 'ماشین‌حساب اهم' };
      const t = names[arg];
      if (t) return { title: t + ' — کارگاه تعمیرکار', desc: 'ابزار کارگاهی آکادمی الکترونیک: ' + t + '.', canonical: '/bench/' + arg, noindex: true };
    }
    if (n === 'track' && arg) {
      const t = (typeof TRACKS !== 'undefined' ? TRACKS : []).find(x => x.id === arg);
      if (t) return { title: t.t, desc: seoClip((t.desc || '') + ' — مسیر یادگیری آکادمی الکترونیک', 160), canonical: '/track/' + t.id, crumbs: [['مسیرهای یادگیری', '/'], [t.t, '/track/' + t.id]] };
    }
    return { ...SEO.static['/'], canonical: '/' };
  }
  if (n === 'repair' && arg) {
    // گروه تعمیرات: عنوان از فهرست گروه‌ها (REPAIR_GROUPS در faults.js) خوانده می‌شود
    const g = (typeof REPAIR_GROUPS !== 'undefined' ? REPAIR_GROUPS : []).find(x => x.id === arg);
    const gt = g ? (g.icon ? g.icon + ' ' : '') + g.t : arg;
    return { title: 'تعمیر ' + gt, desc: seoClip('درس‌های گام‌به‌گام تعمیر ' + gt + ' در آکادمی الکترونیک', 160), canonical: path, noindex: true };
  }
  if (n === 'faults' && arg) {
    const f = (typeof FLT !== 'undefined' && FLT.list || []).find(x => x.id === arg);
    if (f) {
      const steps = (f.steps || []).map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d }));
      return {
        title: f.fa, desc: seoClip(f.simple || f.intro, 160), canonical: path, type: 'article',
        crumbs: [['درس‌های رفع عیب', '/faults'], [f.fa, path]],
        jsonld: [{
          '@context': 'https://schema.org', '@type': 'HowTo', name: f.fa, description: seoClip(f.simple || f.intro, 300), inLanguage: 'fa-IR',
          tool: String(f.tool || '').split(/[،,]/).map(x => x.trim()).filter(Boolean).map(x => ({ '@type': 'HowToTool', name: x })),
          step: steps, totalTime: 'PT15M', url: seoAbs(path)
        }]
      };
    }
  }
  if (n === 'parts' && arg) {
    const p = (typeof PARTS !== 'undefined' && PARTS.list || []).find(x => x.en === arg);
    if (p) {
      const faq = (p.faq || []).map(x => Array.isArray(x) ? { q: x[0], a: x[1] } : x).filter(x => x && x.q && x.a);
      const lds = [{
        '@context': 'https://schema.org', '@type': 'TechArticle', headline: p.fa + ' — ' + p.en,
        description: seoClip(p.desc, 300), inLanguage: 'fa-IR', about: p.en, url: seoAbs(path),
        keywords: [p.en, p.fa, p.code, ...(p.tags || [])].filter(Boolean).join(', ')
      }];
      if (faq.length) lds.push({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: faq.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }))
      });
      return {
        title: p.fa, desc: seoClip(p.desc, 160), canonical: path, type: 'article',
        crumbs: [['قطعات الکترونیکی', '/parts'], [p.fa, path]], jsonld: lds
      };
    }
  }
  if (n === 'iot') {
    const base = { title: 'پروژه‌های اینترنت اشیا (IoT)', desc: 'پروژه‌های کامل اینترنت اشیا با آردوینو، ESP32 و رزبری پای: نقشه‌ی اتصال، ماژول‌ها، سورس کد و مراحل ساخت.', type: 'website' };
    if (!arg) return { ...base, canonical: '/iot', crumbs: [['خانه', '/'], ['پروژه‌های IoT', '/iot']], jsonld: null };
    const P = (typeof IOT_PROJECTS !== 'undefined') ? IOT_PROJECTS.find(x => x.id === arg) : null;
    if (!P) return { ...base, canonical: '/iot', noindex: true };
    return {
      title: P.t, desc: seoClip(P.desc, 160), canonical: '/iot/' + P.id, type: 'article',
      crumbs: [['پروژه‌های IoT', '/iot'], [P.t, '/iot/' + P.id]],
      jsonld: [{
        '@context': 'https://schema.org', '@type': 'HowTo', name: P.t, description: seoClip(P.desc, 300), inLanguage: 'fa-IR',
        tool: P.modules.map(m => ({ '@type': 'HowToTool', name: m })),
        step: P.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.t, text: s.d })),
        totalTime: 'PT45M', url: seoAbs('/iot/' + P.id)
      }]
    };
  }
  if (n === 'cert') return { title: SEO.static['/cert'].title, desc: SEO.static['/cert'].desc, canonical: '/cert', noindex: true };
  // مسیر ناشناخته یا آرگومان ناموجود (مثلاً /faults/no-such-lesson) همان صفحه‌ی ۴۰۴ است:
  // سرور noindex می‌دهد، پس بعد از render هم نباید به index,follow برگردد (soft 404)
  if (arg || !SEO.static[path]) return { ...SEO.static['/'], canonical: path, noindex: true };
  const st = SEO.static[path] || SEO.static['/'];
  return { ...st, canonical: path };
}

// اعمال متادیتای مسیر جاری روی head (بعد از هر render صدا زده می‌شود)
function seoMeta(r) {
  try {
    const m = seoForRoute(r || route());
    seoApply(m);
    seoSyncUrl(r || route());
  } catch (e) { /* سئو نباید صفحه را خراب کند */ }
}

// ---- تبدیل نشانی هش به مسیر واقعی (و برگشت) ----
// #/faults/f-short → /faults/f-short
function seoHashToPath(hash) {
  const h = String(hash || '').replace(/^#\/?/, '');
  return '/' + h.split('/').map(x => { try { return encodeURIComponent(decodeURIComponent(x)); } catch { return x; } }).join('/');
}
function seoPathToHash(pathname) {
  const p = String(pathname || '/').replace(/^\/+/, '');
  return '#/' + p;
}

// جایگزینی نشانی صفحه بدون افزودن تاریخچه (برای هماهنگ‌کردن بعد از render)
function seoSyncUrl(r) {
  try {
    const path = seoPathOf(r);
    if (location.protocol === 'file:') return;
    if (location.pathname !== path) history.replaceState(null, '', path + (location.search || ''));
    // اگر هشِ قدیمی (#/...) باز است، پاکش کن تا نشانی واقعی (/faults/f-short) تنها بماند
    if (location.hash && location.hash !== '#app') history.replaceState(null, '', path + (location.search || ''));
  } catch { /* بی‌اثر */ }
}

// ---- پل بین نشانی واقعی و روتر هش ----
// لینک‌های داخلی برنامه با #/... نوشته شده‌اند؛ اگر کاربر روی نشانی واقعی (/faults/f-short) باشد،
// کلیک روی آن‌ها نباید صفحه را کامل بارگذاری کند: هش می‌دهیم و روتر همان صفحه را می‌سازد.
// برای خزنده‌ها هم href به مسیر واقعی تبدیل می‌شود تا دنبال لینک‌ها برود.
(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const isRealPath = () => !location.hash || location.hash === '#' || location.hash === '#/';
  // لینک‌های داخلی: هر <a href="#/..."> یا <a href="/..."> یکسان رفتار می‌کنند
  const onClick = e => {
    if (e.defaultPrevented) return;
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (a.target === '_blank' || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const raw = a.getAttribute('href');
    if (!raw) return;
    // #app لینک پرش به محتوا است و نباید به روتر برود (روتر آن را صفحه‌ی ناشناخته می‌دید)
    if (raw === '#app') return;
    if (raw.startsWith('#/') || raw === '#') {
      // روی نشانی واقعی: بدون بارگذاری کامل، خود مسیر را بگذار و صفحه را بساز.
      // پیش‌تر این‌جا location.hash ست می‌شد و بلافاصله seoSyncUrl هش را با replaceState پاک
      // می‌کرد؛ در نتیجه رویداد hashchange هرگز نمی‌رسید و صفحه عوض نمی‌شد.
      if (!isRealPath()) return;              // حالت هش: رفتار عادی مرورگر
      e.preventDefault();
      const path = seoHashToPath(raw);
      if (location.pathname !== path) history.pushState(null, '', path + (location.search || ''));
      if (typeof render === 'function') render();
      return;
    }
    if (raw.startsWith('/') && !raw.startsWith('//')) {
      // لینک مسیر واقعی (مثل href="/faults/f-short"): مستقیم با pushState برو و صفحه را بساز
      // (نه با هش؛ هش باعث دو بار render می‌شود: یک‌بار hashchange و یک‌بار seoSyncUrl)
      e.preventDefault();
      if (location.pathname !== raw) history.pushState(null, '', raw);
      if (typeof render === 'function') render();
      return;
    }
  };
  const routeFromPath = path => {
    const h = String(path || '/').replace(/^\/+/, '');
    const [name, ...rest] = h.split('/');
    return { name: name || 'home', arg: rest.map(x => { try { return decodeURIComponent(x); } catch { return x; } }).join('/') };
  };
  document.addEventListener('click', onClick, true);
  window.SEO = { apply: seoApply, forRoute: seoForRoute, meta: seoMeta, pathOf: seoPathOf, syncUrl: seoSyncUrl, hashToPath: seoHashToPath, pathToHash: seoPathToHash, routeFromPath };
})();
