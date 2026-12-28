# تاریخ تغییرات (CHANGELOG)

قالب بر پایه‌ی [Keep a Changelog](https://keepachangelog.com/fa/1.1.0/) و نسخه‌گذاری معنایی.


## [1.3.3] — 2026-12-28

### رفع اشکال
- **رقابت نوشتن سند کاربر (`server.js` → `touch`)**: پیش‌تر پس از `updateOne` اتمیک، `u.save()` کل سند کهنه را دوباره می‌نوشت و نتیجه‌ی درخواست‌های همزمان را بازنویسی می‌کرد (آزمون: ۱۰ ستاره‌ی همزمان → ۱ ستاره ذخیره می‌شد). حالا فقط همان فیلد `activity` با `updateOne` اتمیک نوشته می‌شود؛ در `/api/score` و `/api/exam/grade`. آزمون: ۱۰/۱۰ ستاره و ۲۰/۲۰ آزمون همزمان سالم.
- **`lastmod` واقعی در `sitemap.xml`**: پیش‌تر هر ۹۴۸ آدرس «امروز» را می‌گرفتند. حالا از تاریخ آخرین تغییر فایل محتوای همان درس/قطعه می‌آید (`CONTENT_DATES` در `server.js` → `dates` در `createSeo`). آزمون: با تغییر mtime یک فایل، ۱۰ آدرس همان فایل `2025-01-15` گرفتند و بقیه دست‌نخورده ماندند.
- **پیام‌های ۴۰۰ آزمون روشن شد**: «فهرست شناسه‌های سؤال خالی است» / «شناسه‌ی این سؤال پیدا نشد؛ آزمون را دوباره بگیر» / «پاسخ‌ها باید عدد صحیح یا null باشند» به‌جای یک «آزمون نامعتبر» برای همه‌ی حالت‌ها.
- **`/api/health` اضافه شد** (کنار `/healthz`): `{ ok, uptime, faults, parts }` با `Cache-Control: no-store`.
- **مسیرهای صفحه با حروف بزرگ** (`/FAULTS`، `/Parts`، `/Parts/Linear%20Regulator%20AMS1117`) با **۳۰۱** به شکل کوچک می‌روند؛ نام قطعه در بخش دوم دست‌نخورده می‌ماند و مسیرهای `/api/*` هرگز ریدایرکت نمی‌شوند.
- **`Dockerfile`**: `RUN chown -R node:node /app` پیش از `USER node` تا فایل‌های کپی‌شده قابل‌خواندن/نوشتن باشند.
- **آیکن‌های `maskable` جداگانه** (`public/icon-192-maskable.png`، `public/icon-512-maskable.png`) و حذف `purpose: "any maskable"` از `manifest.json` (آیکن اصلی ناحیه‌ی امن maskable ندارد).

### اضافه
- **بخش «🔌 API» در README**: جدول کامل ۳۰ مسیر (متد، ورودی، خروجی)، محدودیت‌های نرخ و رفتار ۴۰۵/۴۰۴/۳۰۱.
- **آیکن‌های maskable در پیش‌ذخیره‌ی سرویس‌ورکر** (`STATIC` در `public/sw.js`).

### تست
- `scripts/smoke-test.js`: ۸ چک تازه — `/api/health`، `sitemap.xml` (۲۰۰/XML، مطلق و بی‌تکراری، `lastmod` معتبر)، `robots.txt`، ریدایرکت ۳۰۱، و پیام‌های روشن ۴۰۰ آزمون. → **۷۵/۷۵**.
- `npm test` ۳۳/۳۳ · `check-data` ۵۸۱۰ بررسی ۰ خطا · `live` ۲۹/۲۹.
- سرویس‌ورکر: `mk-v320`.

---

## [1.3.2] — 2026-12-28

### رفع اشکال
- **canonical و og:url برای قطعه‌های دارای «/» در نام** (`public/js/seo.js` → `seoPathOf`): مقدار `arg` به‌جای شکستن روی `/` کامل انکد می‌شود، پس مسیر درست `/parts/Metal%20Film%20Resistor%201%2F4W` می‌ماند و به ۴۰۴ نمی‌رسد. ۹ قطعه و ۲۵ ارجاع جایگزین.
- **صفحه‌ی ۴۰۴ دیگر بعد از اجرای JS ایندکس‌شدنی نمی‌شود** (`seoForRoute`): مسیر یا آرگومان ناموجود حالا `noindex` می‌گیرد و عنوان خانه را به صفحه‌ی خطا نمی‌چسباند (soft 404).
- **هدر `Retry-After` روی پاسخ‌های ۴۲۹** در سقف تلاش ورود/ثبت‌نام (`limit`) و `lim`، هم‌راستا با سقف کلی `API_RPM`.

### اضافه
- **دامنه‌ی `sitemap.xml` و `robots.txt` از هدر `Host`** وقتی `SITE_URL` تنظیم نیست (`lib/seo.js` → `sitemap(base)`/`robots(base)`، `server.js` → `originOf(req)`؛ `x-forwarded-proto` هم پشتیبانی می‌شود). `SITE_URL` همیشه اولویت دارد. پیش‌تر هر ۹۴۸ آدرس و `Sitemap: /sitemap.xml` نسبی بودند.

### تست
- `npm test` ۳۳/۳۳ · `check-data` ۵۸۰۸ بررسی ۰ خطا · `smoke` ۶۷/۶۷ · `live` ۲۹/۲۹ (روی سرور محلی با `BASE=`).
- سرویس‌ورکر: `mk-v319`.

---

## [1.3.1] — دور ۶: جدول متدهای مجاز API

### اضافه
- `server.js`: جدول `API_METHODS` از خود Express خوانده می‌شود؛ متد نادرست روی مسیر موجود → **۴۰۵ با هدر `Allow`** (قبلاً ۴۰۴ گمراه‌کننده)، مسیر ناموجود → ۴۰۴ JSON.
- `scripts/api-methods.test.js`: ۳ آزمون تازه (`npm test` از ۳۰ به ۳۳ رسید).

### نمونه‌ی پاسخ‌ها
```
POST /api/exam        → 405  Allow: GET
GET  /api/exam/grade  → 405  Allow: POST
POST /api/me          → 405  Allow: GET
GET  /api/ناموجود      → 404
```

### تغییر
- `public/sw.js`: نسخه‌ی کش `mk-v317`.

---

## [1.3.0] — دور ۳: داده‌ی جایگزین‌ها و استایل

### تغییر
- **۱۲۲ نام جایگزین ناموجود در کاتالوگ اصلاح شد** (۱۳۲ ارجاع در ۲۰ فایل `content/parts/parts*.js`) → از ۷۷۳ جایگزین، **۰ ارجاع ناموجود**.
  نمونه: `MOSFET SI2302 → Power MOSFET SI2302`، `Schottky Diode BAT54S → Schottky Barrier Diode BAT54S`، `TL431 Programmable Reference → Voltage Reference TL431`، `Crystal 25 MHz → 25 MHz Crystal`.
- نقشه‌ی اصلاح به‌صورت داده در `scripts/alt-fix-map.json` ثبت شد (همه‌ی مقصدها با فهرست ۵۹۶ قطعه‌ای کاتالوگ اعتبارسنجی شده‌اند).

### اضافه
- `public/js/parts.js`: هر جایگزین در صفحه‌ی قطعه **لینک به صفحه‌ی همان قطعه** است (`#/parts/…`)؛ قبلاً متن ساده بود.
- `public/style.css`: استایل لینک جایگزین‌ها (رنگ برند، هاور/فوکوس، فلش `›`).
- `scripts/check-data.js`: چک تازه — اگر `alt[].en` به قطعه‌ی ناموجود اشاره کند، چک داده خطا می‌دهد.
- `AUDIT-ROUND3.md`: گزارش این دور.

### رفع
- سلکتور نامعتبر CSS `:root[data-theme="dark"],@media (prefers-color-scheme:dark){…}` در `public/style.css` به دو قاعده‌ی درست جدا شد (خطای واقعی تجزیه‌ی CSS).
- `public/sw.js`: نسخه‌ی کش → `mk-v315`.

---

## [1.2.1] — دور ۲: سئو، سرعت، دسترس‌پذیری و پایداری

### رفع
- **سئو:** `og:image` و `twitter:image` در سئوی سمت کاربر به `/og.png` (۱۲۰۰×۶۳۰) تغییر کرد — پیش‌تر `icon-512.png` مربعی بود و با پیش‌رندر سرور یکی نبود.
- **سئو:** `og:image:width`، `og:image:height`، `og:image:alt` و `twitter:image:alt` اضافه شد.
- **دسترس‌پذیری:** `aria-live="polite"` از `<main>` در صفحه‌ی پیش‌رندر حذف شد؛ صفحه‌خوان کل محتوا را در هر تغییر کوچک می‌خواند. اعلام صفحه با `#sr-live` انجام می‌شود و `role="main" aria-label="محتوای اصلی"` جایش آمد.
- **پایداری:** هندلر خاموشی تمیز (`SIGTERM`/`SIGINT` → `srv.close()` + `mongoose.disconnect()` با مهلت ۵ ثانیه) اضافه شد؛ `docker stop` بدون خطا بسته می‌شود.
- **کیفیت کد:** `server.js` فایل‌های درس را دستی require می‌کرد (۳۷ فایل) → حالا همه‌ی `content/parts/faults*.js` خودکار خوانده می‌شوند؛ `faults2.js`/`faults3.js` جدا خوانده نمی‌شوند (چون `faults.js` خودش صادرشان می‌کند) و `FAULTS_ALL` دوبار اضافه نمی‌شود → دقیقاً ۳۳۷ درس یگانه.

### تغییر (سرعت)
- `parts-pinmap.js` (۱۷۳KB) از بار اول حذف و فقط در صفحه‌ی قطعه با `loadPinmap()` بارگذاری می‌شود → اسکریپت‌های بار اول **۶۶۶KB → ۴۹۳KB**.
- صحنه‌های تنبل (`scenes4..31`) از پیش‌ذخیره‌ی سرویس‌ورکر حذف شدند → پیش‌ذخیره **۱۵۰۲KB → ۳۹۰KB** (آفلاین با network-first همچنان کار می‌کند).
- کش `js/css` از ۶۰۰ به **۳۶۰۰ ثانیه** رسید.
- `public/sw.js`: نسخه‌ی کش → `mk-v314`.

### اضافه
- `AUDIT-ROUND2.md`: فهرست کم‌وکاستی‌های این دور و وضعیت رفع هرکدام.

---

## [1.2.0] — سئوی کامل و تصویر اشتراک‌گذاری

### اضافه
- `lib/seo.js` + `public/js/seo.js`: متادیتای کامل هر صفحه (`title`، `description`، `canonical`، `robots`، Open Graph، Twitter Card) و JSON-LD (`HowTo`، `TechArticle`، `FAQPage`، `BreadcrumbList`، `WebSite`).
- **روتر دوگانه:** نشانی واقعی برای هر صفحه (`/faults/f-short`، `/parts/…`، `/track/repair`) و سازگاری با هش قدیمی (`#/…`).
- **پیش‌رندر برای خزنده‌ها:** HTML کامل با محتوای واقعی صفحه برای User-Agent خزنده؛ کاربر عادی همان اپ را می‌بیند.
- صفحه‌ی ۴۰۴ واقعی با `noindex`؛ `robots.txt` و `sitemap.xml` (۹۴۸ نشانی) سمت سرور.
- `public/og.png`: تصویر اشتراک‌گذاری اختصاصی ۱۲۰۰×۶۳۰ (۳۹KB، ساخته‌شده با `zlib` خود Node، بدون کتابخانه‌ی بیرونی).
- `scripts/seo.test.js`: ۱۱ آزمون سئو (مجموع `npm test` = ۳۰).

### رفع
- نام قطعه‌های دارای `/` (مثل «AC/DC») در مسیر `/parts/…` درست رمزگذاری/رمزگشایی می‌شود.
- `SITE_URL` در README مستند شد (بدون آن `sitemap.xml` و `canonical` نسبی می‌مانند).

---

## [1.1.0] — سرعت، فونت محلی و دسترس‌پذیری

### اضافه
- فونت **وزیرمتن محلی** (`public/fonts/*.woff2`) با `preload` — جای Google Fonts.
- **gzip** با `zlib` خود Node در `server.js` + کش `gzCache` + `ETag`/`Vary`.
- `ETag` و کش API (`public, max-age=300`، پاسخ ۳۰۴ روی `If-None-Match`) برای `/api/parts`، `/api/faults`، `/api/faults/summary`.
- `defer` برای همه‌ی اسکریپت‌های `public/index.html` (۲۵ تگ).
- بارگذاری تنبل صحنه‌ها (`SCENE_FILES`، `loadSceneFiles()`، `window.__fltSceneReady`).
- دسترس‌پذیری: شیت «بیشتر» موبایل، دکمه‌ی تم، پنل اندازه‌ی متن، حذف `onclick` درون‌خطی.
- CSP سخت‌گیرانه و هدرهای امنیتی (`X-Content-Type-Options`، `X-Frame-Options`، `Referrer-Policy`، `HSTS`، `Cross-Origin-Opener-Policy`، `Permissions-Policy`).
- سرویس‌ورکر: پاسخ آفلاین برای ناوبری‌های بدون پسوند؛ نسخه‌ی کش `mk-v313`.

### تغییر
- `scripts/perf-test.js` (۸۰ بررسی در سه عرض ۳۹۰/۷۶۸/۱۲۸۰) و گام «آزمون زنده‌ی مرورگر» در `.github/workflows/ci.yml` (نبود مرورگر = رد شدن با کد ۲، نه شکست).

---

## [1.0.0] — پایه

- سرور Express + MongoDB، فرانت‌اند بدون فریم‌ورک.
- **۵۹۶ قطعه** در ۱۱ دسته با نقشه‌ی تصویری پایه‌ها.
- **۳۳۷ درس** رفع عیب بورد (۱۶۸۵ گام، ۹۰۶ سؤال کوتاه) در ۳۸ فایل `content/parts/faults*.js`.
- **۳۳۷ صحنه‌ی متحرک** SVG (پایه + ۲۸ فایل صحنه‌ی تنبل).
- ۶ مسیر یادگیری، ۳ سطح، ۳۳۷ توضیح «به زبان ساده»، آزمون، گواهی و پنل مدیریت.
