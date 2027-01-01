# بازبینی دور ۱۲ — آکادمی الکترونیک (نسخه ۱٫۴٫۴)

تاریخ: 2027-01-10 · دامنه: کل مخزن (سرور، امنیت، سئو، فرانت‌اند، داده، PWA، آزمون‌ها)

> این دور **هم بازبینی بود و هم اصلاح**: سه ایراد واقعی پیدا شد و در همان دور رفع و آزمون شد
> (بندهای ۳٫۱ تا ۳٫۳). بقیه‌ی یافته‌ها باز است و در بخش ۶ اولویت‌بندی شده‌اند.

---

## ۱. وضعیت فعلی (سنجیده‌شده، نه حدسی)

| سنجه | مقدار | منبع |
|---|---|---|
| قطعه‌ها | ۶۶۵ در ۱۱ دسته | `check-data` |
| درس‌های رفع عیب | ۶۶۲ (۳۳۱۰ گام، ۱۹۸۶ سؤال کوتاه) | `check-data` |
| سطح‌بندی درس‌ها | ۱۹۱ مبتدی · ۲۷۶ متوسط · ۱۹۵ پیشرفته | `check-data` |
| پروژه‌های IoT | ۱۲۰ | `check-data`, `/iot.json` |
| صحنه‌های متحرک | ۷۹۸ با ۲۳ کلاس متحرک (۷۸۴ کلید در `SCENE_FILE`) | `check-data` |
| فایل‌های `public/js` | ۸۶ | `ls` |
| `server.js` | ۷۸۲ خط | `wc -l` |
| `lib/seo.js` | ۳۷۹ خط | `wc -l` |
| `public/js/iot.js` | ۹۳۶۱ خط | `wc -l` |
| نسخه | ۱٫۴٫۴ · SW `mk-v397` | `package.json`, `public/sw.js` |
| بررسی مستقیم `check-data` | ۱۴۲۳۰ / ۰ خطا | `npm run check` |

آزمون‌ها در همین وضعیت: `npm test` ۵۳/۵۳ (۵ فایل: data 26، seo 11، security 8، route 5، api-methods 3) ·
`smoke` ۷۶/۷۶ · `live` ۲۹/۲۹ · ۰ خطای کنسول در مرورگر واقعی.

---

## ۲. یافته‌های بحرانی

**هیچ یافته‌ی بحرانی باز نیست.** موارد بحرانی دورهای پیشین (رقابت `u.save()`، ۴۰۵/۴۰۴ نادرست API،
ریدایرکت مسیرهای حروف بزرگ، کش‌شدن پاسخ خطا، `chown` داکر، نشت `decodeURIComponent` در هش) همه رفع و آزمون شده‌اند.

---

## ۳. یافته‌های این دور (رفع‌شده)

### ۳٫۱ `ReferenceError: tagOf is not defined` در صفحه‌ی پروژه‌ی IoT (مهم — رفع شد)
- **محل:** `public/js/iot.js`، ردیف تازه‌ی تگ‌های موضوعی در `iotProjectPage`
- **مسئله:** هلپر `tagOf` فقط داخل بدنه‌ی `iotPage()` تعریف شده بود؛ صدا زدنش از `iotProjectPage`
  استثنا می‌داد و روتر به‌جای صفحه‌ی پروژه، صفحه‌ی «خطا» را نشان می‌داد.
- **رفع:** خواندن مستقیم از ماژول مشترک با محافظ `typeof IOT_TAGS !== 'undefined'`.
- **تأیید:** مرورگر روی `#/iot/esp32-ble-beacon` → `h1` درست، ۵ فریم صحنه، ۱ بلوک کد، ۰ استثنا.

### ۳٫۲ دکمه‌ی «پاک‌کردن فیلترها» تگ موضوعی را ریست نمی‌کرد (مهم — رفع شد)
- **محل:** `public/js/iot.js`، شنونده‌ی `[data-iot-reset]` (دو محل: حالت خالی و نوار فیلتر)
- **مسئله:** `q`، `lv` و `bd` صفر می‌شدند ولی `tg` روی مقدار قبلی می‌ماند → پس از «پاک‌کردن فیلترها»
  فهرست هنوز فیلترشده بود و هش هم `t=` را نگه می‌داشت.
- **رفع:** افزودن `tg = 'همه'` به هر دو شنونده.
- **تأیید:** مرورگر: تایپ `zzzzz` → حالت خالی → کلیک روی دکمه → ۱۲۰ کارت، ورودی خالی، `#/iot`.

### ۳٫۳ `/healthz` بدون `no-store` و با نوع `text/html` (جزئی — رفع شد)
- **محل:** `server.js` خط ۱۷۳
- **مسئله:** پاسخ `ok` با `Content-Type: text/html` و بدون `Cache-Control` می‌رفت؛ پروب‌ها و
  پراکسی‌ها می‌توانستند آن را کش کنند (برخلاف `/api/health` که `no-store` دارد).
- **رفع:** `res.set('Cache-Control','no-store')` + `res.type('text/plain; charset=utf-8')`.
- **تأیید:** `curl -D -` → `Cache-Control: no-store`، `Content-Type: text/plain; charset=utf-8`؛
  آزمون تازه در `smoke` («healthz بدون کش») اضافه شد → ۷۶/۷۶.

---

## ۴. بررسی‌های انجام‌شده و سالم

### ۴٫۱ امنیت (بازبینی کامل `server.js` و `lib/security.js`)
- هدرها: CSP (`default-src 'self'`, `script-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`),
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`,
  COOP/CORP, `Origin-Agent-Cluster`, `Permissions-Policy` بسته، HSTS یک‌ساله — روی `/healthz` هم دیده شد.
- CSRF: `crossOrigin(req, host)` روی متدهای تغییردهنده؛ آزمون زنده: `POST /api/login` با
  `Origin: http://evil.example` → **۴۰۳**.
- سقف نرخ دو لایه: `lim(max, ms)` (سطل `lim:` در MongoDB، فقط ۴۰۱/۴۰۹ شمرده می‌شود) و
  `authMemLim` در حافظه (۳۰ تلاش، ۴۰۱/۴۰۹)؛ `API_RPM` پیش‌فرض ۳۰۰؛ `/api/health` و `/healthz`
  سطل جدا (۱۲۰ در دقیقه) تا سهمیه‌ی API را نخورند.
- بدنه: `express.json({ limit: '200kb' })`؛ `sanitizeBody`؛ `badPath` روی مسیرهای مشکوک؛ `NO_STORE` روی API.
- احراز هویت: `scrypt` + `salt` (`lib/digest.js`)، توکن تصادفی با `TOKEN_TTL`، `isAdmin` بر پایه‌ی
  `ADMIN_USER`، آزمون «ساخت سؤال با کاربر عادی → ۴۰۳» در smoke.
- آزمون‌ها: ۸ تست امنیتی (CSRF، `NO_STORE`، `badPath`، اتصال هدرها و پاک‌سازی در `server.js`).

### ۴٫۲ فرار HTML (XSS)
- `esc()` در `public/js/esc.js` و `IOT_ESC` در `public/js/iot.js` تعریف شده‌اند و همه‌ی مقادیر
  ورودی‌محور با آن‌ها می‌روند: `value="${IOT_ESC(q)}"`، `data-lvl`، `data-bd`، `data-tg`،
  متن SVG نقشه‌ی اتصال، `esc(p.me.username)` در `profile.js`، `esc(f.text)`/`esc(f.user)` در `admin.js`،
  `esc(r.username)` در جدول امتیاز.
- ۱۰۳ مورد `innerHTML` در `public/js` اسکن شد؛ ۲۵ مورد `${...}` بدون `esc()` همه از داده‌ی
  محلی/ثابت بودند، نه ورودی سرور.
- داده‌ی ۱۲۰ پروژه در سندباکس Node اعتبارسنجی شد: شناسه‌ها همه `/^[a-z0-9-]+$/`، هیچ `<`/`>` در
  فیلدهای رندرشده، هر پروژه ۵ گام و ≥۳ سیم، کلید صحنه‌ها `/^iot[a-z0-9]+$/`.

### ۴٫۳ سئو
- `lib/seo.js`: `iotHubDesc()` (۲۹۴ نویسه)، `iotKeywords(pr)` شامل تگ‌های موضوعی، `iotTagList()`
  (۲۳۹ نویسه) و بخش «موضوع‌ها» در بدنه‌ی `/iot`.
- پیش‌رندر `/iot` برای خزنده: ۱۲۰ لینک `/iot/<id>`، `<link rel="alternate" hreflang="fa-IR" href="/iot">`،
  بخش «موضوع‌ها» با شمار هر تگ.
- `sitemap.xml` / `sitemap-index.xml` / `robots.txt` سرجای خود؛ `rel="alternate"` برای `/iot.json`.
- ۱۱ تست سئو (canonical، نبود کلاس SSR، مسیر ناشناخته → `null`، og/twitter، پوشش sitemap، ۴۰۴ noindex).

### ۴٫۴ مسیرها و کد وضعیت (بررسی زنده)
`/`, `/iot`, `/faults`, `/parts`, `/exam`, `/about`, `/board`, `/bench`, `/project`, `/login`,
`/profile`, `/cert`, `/admin`, `/upsmap`, `/repair` → همه **۲۰۰**.
`API_METHODS` از پشته‌ی روتر ساخته می‌شود → متد نادرست ۴۰۵ با هدر `Allow`، مسیر ناشناخته ۴۰۴.

### ۴٫۵ سرویس‌ورکر و آفلاین
- `public/sw.js`: مسیر `/api/` هرگز کش نمی‌شود؛ فقط `parts|faults` از API کش می‌شوند؛ `isNav` برای
  ناوبری با fallback `/index.html`؛ `isCode` برای js/css؛ `MAX_CACHE_ENTRIES = 400` + `trimCache()`
  و پاک‌سازی هر ۲۵ ناوبری.
- هر ۵۱ ورودی `STATIC` روی دیسک موجودند (بررسی شد). `scenes2.js` دیگر وجود ندارد و در
  `STATIC`/`check-data` هم نیست → بند ۳٫۱ گزارش دور ۱۱ **کهنه** است و بسته شد.

### ۴٫۶ صحنه‌ها و بارگذاری تنبل
- `SCENE_FILE` ۷۸۴ کلید به ۵۹ فایل، همه موجود؛ `SCENE_FILES` ۵۸ فایل، همه موجود.
- `loadSceneFile` از `loadScriptOnce` استفاده می‌کند (کش مشترک با پاک‌شدن روی خطا).
- صفحه‌ی پروژه: ۵ فریم صحنه رندر می‌شود؛ فهرست قطعات: ۶۶۵ کارت.

---

## ۵. یافته‌های باز (جزئی، برای دور ۱۳)

| # | محل | مسئله | پیشنهاد |
|---|---|---|---|
| ۵٫۱ | `public/js/iot.js` | `#/iot?t=…&q=…` با نتیجه‌ی صفر: کلید `empty` در `render` فقط وقتی ساخته می‌شود که `l.length === 0`؛ رفتار درست است ولی حالت خالی هیچ `aria-live` ندارد | افزودن `role="status"` به `.iot-empty-slot` |
| ۵٫۲ | `public/js/iot-tags.js` | تگ‌ها با regex روی `t/desc/board/level/modules` ساخته می‌شوند؛ پروژه‌ی تازه‌ای که واژه‌ی کلیدی‌اش در الگوها نباشد ممکن است فقط تگ برد بگیرد | در `check-data` شرط «حداقل ۲ تگ موضوعی (نه فقط برد)» اضافه شود |
| ۵٫۳ | `lib/seo.js` | `lastmod` sitemap از `mtime` می‌آید؛ در داکر همه یکسان می‌شود | اگر `CONTENT_DATES` نبود، `lastmod` حذف شود |
| ۵٫۴ | `public/js/parts.js` | نقشه‌ی پایه (`parts-pinmap.js`) تنبل است و در نخستین بازدید آفلاین پیام «در حال بارگذاری» می‌ماند | اگر `navigator.onLine === false`، پیام «آفلاین: نقشه‌ی پایه بارگذاری نشد» |
| ۵٫۵ | `public/js/scenes.js` | `SCENE_FILE` (~۵٫۷KB) در باندل اول است | جدا کردن به فایل تنبل — فقط اگر سودش ارزش پیچیدگی را دارد |
| ۵٫۶ | `README.md` | سطل‌های نرخ ورود/ثبت‌نام (۱۰ در ۱۵ دقیقه برای هر مسیر) و `scripts/alt-fix-map.json` مستند نیستند | یک بند کوتاه در README |

---

## ۶. اولویت پیشنهادی دور ۱۳

1. (جزئی) `role="status"` روی حالت خالی فهرست IoT + شرط «≥۲ تگ موضوعی» در `check-data`.
2. (جزئی) پیام آفلاین نقشه‌ی پایه در `parts.js`.
3. (جزئی) `lastmod` در نبود `CONTENT_DATES`.
4. (نگهداری) به‌روزرسانی README با سطل‌های نرخ و تاریخچه‌ی `alt-fix-map.json`.
5. (اختیاری) جدا کردن `SCENE_FILE` به فایل تنبل.

---

## ۷. تأیید نهایی این دور

- `npm test` → ۵۳/۵۳ (۵ فایل)
- `npm run check` → ۱۴۲۳۰ بررسی مستقیم، ۰ خطا
- `npm run smoke` → ۷۶/۷۶ (شامل آزمون تازه‌ی «healthz بدون کش»)
- `npm run live` → ۲۹/۲۹ (مرورگر واقعی، ۰ خطای کنسول/شبکه)
- مرورگر (CDP): ۱۲۰ کارت IoT، ۱۵ چیپ تگ، کلیک تگ در صفحه‌ی پروژه → ۶۶ کارت با چیپ فعال درست،
  ریست فیلترها → ۱۲۰ کارت و `#/iot`.
- `curl` روی ۱۵ صفحه‌ی اصلی → همه ۲۰۰؛ `/healthz` → `no-store` + `text/plain`.
