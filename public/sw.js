// سرویس‌ورکر: درس‌ها و صفحه‌ها بعد از اولین بازدید بدون اینترنت هم باز می‌شوند
const V = 'mk-v384';
const STATIC = ['/', '/index.html', '/style.css', '/js/esc.js', '/js/app.js', '/js/auth.js', '/js/exam.js', '/js/admin.js', '/js/profile.js', '/js/about.js', '/js/project.js', '/js/feedback.js', '/js/icons.js', '/js/cats.js', '/js/bench.js', '/js/palette.js', '/js/theme.js', '/js/textsize.js', '/js/parts-core.js', '/js/parts-pinmap.js', '/js/parts.js', '/js/seo.js', '/js/scenes-art.js', '/js/scenes.js', '/js/scenes50.js', '/js/scenes51.js', '/js/scenes52.js', '/js/scenes53.js', '/js/scenes-core1.js', '/js/scenes-core2.js', '/js/scenes3.js', '/js/faults.js', '/js/upsmap.js', '/js/iot.js', '/js/onboarding.js', '/js/pwa.js', '/manifest.json', '/icon-192.png', '/icon-512.png', '/icon-192-maskable.png', '/icon-512-maskable.png', '/og.png', '/fonts/vazirmatn-arabic.woff2', '/fonts/vazirmatn-latin.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(STATIC)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) {
    // فقط فهرست قطعه‌ها و درس‌های رفع عیب برای حالت آفلاین ذخیره می‌شود؛ حساب کاربر و آزمون هرگز
    if (/^\/api\/(parts|faults)/.test(url.pathname)) {
      e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); } return r; }).catch(() => caches.match(req)));   // پاسخ خطا هرگز ذخیره نمی‌شود
    }
    return;
  }
  // اول شبکه، بعد کش: تا نسخه‌ی تازه‌ی کد همیشه برسد و کاربر روی فایل کهنه‌ی کش نماند
  // برای ناوبری صفحه‌ها (مسیرهای بدون پسوند مثل /faults/f-short) در حالت آفلاین، کش همان مسیر
  // یا کش فهرست اصلی می‌آید؛ وگرنه /index.html تا اپ خودش مسیر را از location بسازد
  const isNav = req.mode === 'navigate' || /^\/(faults|parts|track|repair|exam|about|upsmap|iot|board|bench|project|profile|login|cert|admin)(\/|$)/.test(url.pathname);
  // اسکریپت‌ها و استایل‌ها همیشه از شبکه با اولویت «تازه» می‌آیند و کش فقط پشتیبان آفلاین است؛
  // درخواست اسکریپت با بارگذاری تنبل (loadScriptOnce) باید موفق شود وگرنه صفحه خالی می‌ماند
  const isCode = /\.(js|css)$/.test(url.pathname) || /\/(js|fonts)\//.test(url.pathname);
  // ناوبری صفحه‌ها (HTML) همیشه از شبکه؛ اگر شبکه نبود، همان مسیر از کش یا index.html.
  // این حالت مسیر صفحه را در آدرس نگه می‌دارد (مسیر /iot/<id> با # هم پشتیبانی می‌شود) و
  // دقیقاً همان چیزی است که سرور برای مسیرهای بدون # برمی‌گرداند
  if (isNav) {
    // ناوبری (رفرش یا باز کردن مستقیم یک نشانی) همیشه از شبکه؛ اگر شبکه نبود، index.html از کش.
    // این مسیرها هرگز در کش ذخیره نمی‌شوند: HTML پیش‌رندرِ سرور مخصوص مسیر خودش است و
    // نگه‌داشتنش در کش، صفحه‌ی اشتباه را برای مسیر دیگری هم می‌آورد
    e.respondWith(fetch(req).catch(() => caches.match('/index.html')));
    return;
  }
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); }
    return r;
  }).catch(async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    // اسکریپت/استایل هرگز با index.html جواب داده نمی‌شود (مرورگر آن را «موفق» می‌شمارد و
    // تابع‌ها تعریف نمی‌شوند و صفحه خالی می‌ماند)؛ در عوض همان درخواست دوباره از شبکه می‌رود
    if (isCode) return fetch(req);
    return caches.match('/');
  }));
});
