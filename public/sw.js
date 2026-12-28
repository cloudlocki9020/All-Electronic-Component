// سرویس‌ورکر: درس‌ها و صفحه‌ها بعد از اولین بازدید بدون اینترنت هم باز می‌شوند
const V = 'mk-v313';
const STATIC = ['/', '/index.html', '/style.css', '/js/esc.js', '/js/app.js', '/js/auth.js', '/js/exam.js', '/js/admin.js', '/js/profile.js', '/js/about.js', '/js/project.js', '/js/feedback.js', '/js/icons.js', '/js/cats.js', '/js/bench.js', '/js/palette.js', '/js/theme.js', '/js/textsize.js', '/js/parts-core.js', '/js/parts-pinmap.js', '/js/parts.js', '/js/seo.js', '/js/scenes-art.js', '/js/scenes.js', '/js/scenes3.js', '/js/scenes4.js', '/js/scenes5.js', '/js/scenes6.js', '/js/scenes7.js', '/js/scenes8.js', '/js/scenes9.js', '/js/scenes10.js', '/js/scenes11.js', '/js/scenes12.js', '/js/scenes13.js', '/js/scenes14.js', '/js/scenes15.js', '/js/scenes16.js', '/js/scenes17.js', '/js/scenes18.js', '/js/scenes19.js', '/js/scenes20.js', '/js/scenes21.js', '/js/scenes22.js', '/js/scenes23.js', '/js/scenes24.js', '/js/scenes25.js', '/js/scenes26.js', '/js/scenes27.js', '/js/scenes28.js', '/js/scenes29.js', '/js/scenes30.js', '/js/scenes31.js', '/js/faults.js', '/js/onboarding.js', '/js/pwa.js', '/manifest.json', '/icon-192.png', '/icon-512.png', '/og.png', '/fonts/vazirmatn-arabic.woff2', '/fonts/vazirmatn-latin.woff2'];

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
  const isNav = req.mode === 'navigate' || /^\/(faults|parts|track|repair|exam|about|board|bench|project|profile|login|cert|admin)(\/|$)/.test(url.pathname);
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); }
    return r;
  }).catch(() => caches.match(req).then(hit => hit || (isNav ? caches.match('/index.html') : caches.match('/')))));
});
