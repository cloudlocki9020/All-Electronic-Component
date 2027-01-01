# یادداشت انتشار — نسخه‌ی 1.6.7

**آکادمی الکترونیک** — آماده‌ی انتشار. این یادداشت برای کسی نوشته شده که می‌خواهد فردا سایت را
بالا بیاورد: چه چیزی در این نسخه عوض شد، چه چیزی را باید تنظیم کرد، و چه چیزی هنوز تأیید نشده.

> نسخه‌ی قبلی این فایل مربوط به 1.6.0 بود و دیگر به‌روز نیست؛ اعدادش (۶۹ تست، ۱۴۶۱۳ بررسی)
> با وضعیت امروز نمی‌خواند. این نسخه جای آن را می‌گیرد.

---

## وضعیت امروز در یک نگاه

| سنجه | نتیجه |
|---|---|
| نسخه | **1.6.7** (`package.json`) |
| `npm test` | **۱۰۴ آزمون، ۰ خطا** (۹ فایل آزمون) |
| `npm run check` | **۱۴۶۱۷ بررسی مستقیم، ۰ خطا** (۲۱۱ فایل جاوااسکریپت) |
| `npm run smoke` | ۷۶ موفق، ۰ ناموفق (سرور واقعی + MongoDB واقعی) |
| `npm run live` | ۲۹ موفق، ۰ ناموفق (Chrome headless) |
| `npm run test:viewport` | ۸۱ موفق، ۰ ناموفق (سه عرض ۳۹۰/۷۶۸/۱۲۸۰) |
| `npm run test:attack` | ۵۲ موفق، ۰ ناموفق (حمله‌ی زنده) |
| `npm run postdeploy` | ۴۳ موفق، ۰ ناموفق (تأیید نسخه‌ی زنده) |
| `npm run test:nightly` | ۵/۵ سوئیت سبز، ۱۴۸۶۸ بررسی، ۳۰۶ ثانیه |
| Lighthouse (دسکتاپ) | Accessibility ۱۰۰ · Best Practices ۱۰۰ · SEO ۱۰۰ · Performance **۹۲** |
| کش PWA | `mk-v424` |
| داده | ۶۶۲ درس رفع عیب (۳۳۱۰ گام، ۱۹۸۶ سؤال کوتاه) · ۶۶۵ قطعه در ۱۱ دسته · ۱۶۰ پروژه‌ی IoT روی ۱۰ برد · ۸۳۸ صحنه‌ی متحرک در ۶۳ فایل |

---

## چه چیزی در این نسخه عوض شد

### ۱) باگ‌های واقعی که در بازبینی کد پیدا و رفع شدند

| # | مشکل | اصلاح |
|---|---|---|
| ۱ | **شمارش دوباره‌ی یک سؤال در تصحیح آزمون** — اگر `ids` یک شناسه را دو بار داشت، `total`/`pct` اشتباه می‌شد (آزمون ۱ سؤالی «۲ از ۲، ۱۰۰٪») | `ids` با `Set` یکتا می‌شود و ترتیب حفظ می‌شود → همان درخواست `total: 1` |
| ۲ | **مسیر نامعتبر آزمون، بی‌صدا آزمون «همه‌ی مسیرها» می‌داد** — `GET /api/exam?track=__nope__` → ۲۰۰ با ۱۰ سؤال | → **۴۰۰** `{"error":"مسیر آزمون نامعتبر است"}` |
| ۳ | **۴۰۴ فایل ایستای ناموجود، صفحه‌ی پیش‌فرض Express** (`Cannot GET /js/nope.js`) | `text/plain` با `404 Not Found` |
| ۴ | **رشد بی‌مرز حافظه‌ی محدودکننده‌ی نرخ** — هر IP تازه یک کلید دائمی می‌ساخت | سقف `RATE_MEM_KEYS` (پیش‌فرض ۵۰۰۰): اول کلیدهای کهنه، بعد FIFO. **نه** `hits.clear()` — نسخه‌ی اول این اصلاح شمارنده‌ها را صفر می‌کرد و محدودیت را در بار سنگین بی‌اثر می‌ساخت (۳۰۰ درخواست → ۳۰۰×۴۲۹) |
| ۵ | **پاسخ‌های آزمون بی‌معنا پذیرفته می‌شد** — `-5` و `100` هم «غلط» حساب می‌شدند | فقط **عدد صحیح ۰ تا ۹۹ یا `null`**؛ بقیه → **۴۰۰** |

### ۲) امنیت و پایداری

- **قطعی دیتابیس → ۵۰۳** با پیام فارسی روشن (جزئیات فقط در لاگ سرور).
- **نشانی با درصدِ ناقص → ۴۰۰** (`/faults/%e0%a4%a` قبلاً ۵۰۰ می‌داد).
- **`safeDecode` در `lib/seo.js`** — `/faults/%e0%a4%a` و هم‌خانواده‌هایش **۴۰۴** درست می‌دهند نه «URI malformed».
- **بدنه‌ی بزرگ → ۴۱۳ پیش از پارس** (`sec.tooLarge`، سقف ۲۰۰KB) — جلوی DoS با بدنه‌ی غول‌پیکر.
- **JSON خراب → ۴۰۰** با پیام «بدنه‌ی JSON نامعتبر است.»
- **CORS واقعاً وصل شد**: `CORS_ORIGINS` (کاما جدا)؛ `OPTIONS` → ۲۰۴. پیش‌فرض خالی = هیچ دامنه‌ی بیرونی.
- **سقف نرخ مسیرهای سنگین**: `/api/parts`، `/api/faults`، `/api/counts` ۱۲۰/دقیقه و `/api/leaderboard` ۶۰/دقیقه.
- **`.sort('_id')`** در `GET /api/exam` و `POST /api/exam/grade` — پاسخ درست دیگر به سؤال اشتباه نسبت داده نمی‌شود.

### ۳) تجربه‌ی کاربر

- **پیام خطا + دکمه‌ی «تلاش دوباره»** در سه صفحه‌ی سنگین: فهرست درس‌ها (`faults.js`)،
  فهرست قطعه‌ها (`parts.js`) و آزمون (`exam.js`). قبلاً پاسخ ۵۰۳/۵۰۰/۴۲۹ نادیده گرفته می‌شد و
  کاربر فقط «فهرست خالی» می‌دید. پیام ۴۲۹ پیام جدا دارد و نتیجه‌ی خالی کش نمی‌شود.
- **کش ۳۰ ثانیه‌ای** برای `/api/syllabus` و `/api/counts` + `sendCached` با ETag.
- **`content-visibility: auto`** روی کارت‌های درس، قطعه و تعمیرات — TBT ۶۷۰ → ۲۳۰ms.

### ۴) دسترس‌پذیری و سئو

- Lighthouse: Accessibility **۹۱ → ۱۰۰**، SEO **۹۲ → ۱۰۰**، Performance **۷۴ → ۹۲**.
- `canonical`، `og:url` و `link[hreflang]` **مطلق** شدند (قبلاً نسبی بودند و Lighthouse ردشان می‌کرد).
- کنتراست رنگ: ۶۶۴ مورد → ۰. `nav aria-label` درست شد.
- باگ چیدمان: نوار پایین موبایل ۲۸px سرریز افقی داشت → `navSW 418 → 390`.

### ۵) استقرار

- **`Dockerfile` چندمرحله‌ای** (`node:20-alpine`، `npm ci --omit=dev`، `USER node`، `tini`،
  `HEALTHCHECK` روی `/healthz`، کپی `scripts/` چون `server.js` در `CONTENT_DATES` آن را می‌خواند).
- **`docker-compose.yml`**: `mongo:7` با `healthcheck`، `depends_on: service_healthy`،
  پورت MongoDB به بیرون باز نیست، ۱۲ متغیر محیطی.
- **`.dockerignore`** تازه.
- **`scripts/backup.js`**: پشتیبان‌گیری/بازیابی با EJSON (`relaxed: false` — بدون آن Long دقتش را
  از دست می‌داد)، `backup`/`restore`/`list`/`verify`، چرخش با `BACKUP_KEEP`، `backups/` در `.gitignore`.
- **`scripts/postdeploy.js`**: تأیید نسخه‌ی زنده در ۴۳ بررسی / ۸ دسته.
- **`scripts/nightly-tests.js`**: آزمون شبانه روی سرور موقت با پورت آزاد و دیتابیس `electronic_academy_test`.

### ۶) مستندات

- **README**: ۱۲ عدد کهنه درست شد (۶۲۷→۶۶۵ قطعه، ۶۵۴→۶۶۲ درس، ۷→۱۰ برد، ۸۴۳→۸۳۸ صحنه،
  ۱۴۶۱۱→۱۴۶۱۷ بررسی، ۵۶→۱۰۴ تست) — و **قفل شد**: `npm run check` سه ردیف کلیدی README و
  شمارش کل بررسی‌ها را با داده‌ی واقعی مقایسه می‌کند.
- **CHANGELOG**: بخش‌های `1.6.1` تا `1.6.7` اشتباهاً ته فایل بودند (بعد از `1.0.0`)؛ حالا
  نزولی و درست‌اند (۵۱ بخش) و **گارد تازه** در `npm run check` ترتیب نزولی را می‌سنجد.
- **`.env.example`**: توضیح `TRUST_PROXY`، `API_RPM`، `CORS_ORIGINS`.

---

## چک‌لیست انتشار

### ۱. متغیرهای محیطی (`.env` یا پنل سرویس)

```bash
MONGO_URI=mongodb://user:pass@host:27017/electronic_academy?retryWrites=true
PORT=3000
ADMIN_USER=<نام کاربری مدیر>
SITE_URL=https://example.com        # بدون اسلش آخر — برای canonical و sitemap
TRUST_PROXY=1                       # پشت Nginx/Caddy/Cloudflare
CORS_ORIGINS=                       # خالی = هیچ دامنه‌ی بیرونی
API_RPM=300
TOKEN_DAYS=30
# اختیاری — خلاصه‌ی هفتگی
SMTP_URL=
DIGEST_TO=
DIGEST_FROM=
```

`SITE_URL` را حتماً بگذارید: بدون آن `canonical`، `sitemap.xml` و `robots.txt` از هدر `Host`
ساخته می‌شوند که پشت پروکسی معکوس قابل اشتباه است.

### ۲. HTTPS

پشت **Caddy** یا **Nginx** با گواهی Let's Encrypt. برنامه خودش HSTS و
`upgrade-insecure-requests` می‌فرستد، پس TLS باید جلوی آن باشد — نه داخل خود برنامه.

### ۳. بالا آوردن

```bash
# با Docker
cp .env.example .env        # مقادیر را پر کنید
docker compose up -d --build

# یا مستقیم
npm ci --omit=dev
npm start
```

### ۴. تأیید بعد از بالا آمدن

```bash
npm run postdeploy -- https://example.com
```

۴۳ بررسی: زنده بودن، ۷ صفحه‌ی اصلی، هدرهای امنیتی، سئو، فشرده‌سازی، PWA، API و صفحه‌ی ۴۰۴.
اگر چیزی خراب باشد کد خروج ۱ می‌دهد و ناموفق‌ها را فهرست می‌کند.

سپس `/sitemap.xml` و `/robots.txt` را باز کنید و سایت را در **Google Search Console** ثبت کنید.

### ۵. پشتیبان‌گیری

```bash
npm run backup                                        # ./backups
npm run backup:list                                   # فهرست
npm run backup:verify -- <file>                       # سالم‌بودن فایل
npm run restore -- <file> --db test_restore           # آزمون بی‌خطر روی دیتابیس دیگر
```

cron پیشنهادی (هر شب ۳ بامداد):

```
0 3 * * * cd /srv/academy && MONGO_URI=... BACKUP_KEEP=14 npm run backup >> /var/log/academy-backup.log 2>&1
```

### ۶. کش PWA

بعد از هر تغییر استاتیک:

```bash
npm run bump        # mk-v424 → نسخه‌ی بعدی
```

---

## آنچه تأیید نشد (صادقانه)

- **بیلد Docker اجرا نشد** — Docker روی این ماشین نصب نیست (`docker: not found`).
  اعتبارسنجی‌ها: YAML با `js-yaml` خوانده شد، مسیرهای `COPY` تک‌تک با ساختار پروژه مقایسه شدند،
  Dockerfile و compose با چشم بازبینی شدند. **قبل از انتشار واقعی یک بار `docker compose up --build`
  را روی ماشین خودتان بزنید.**
- **امتیاز Lighthouse Performance در این محیط پایدار نیست** — Lighthouse ۱۳.۹.۱ پس از چند اجرا با
  `NO_NAVSTART` می‌افتد و امتیاز را `null` می‌گذارد. آخرین عدد معتبر روی همین کد: **۹۲**.
  سه دسته‌ی دیگر با اجرای تازه تأیید شدند (۱۰۰/۱۰۰/۱۰۰).
- **`mongodump`/`mongorestore` نصب نیستند** — به همین دلیل `scripts/backup.js` با درایور
  `mongodb` و EJSON کار می‌کند. اگر روی سرور `mongodump` دارید، هر دو راه کار می‌کنند.
- **مرج PR خودکار انجام نشد** — همه‌ی تغییرات روی شاخه‌ی `release/ready-for-launch` و **PR #15**
  است. بازبینی و مرج با شما.

---

## فایل‌های تازه در این نسخه

```
scripts/attack-test.js          آزمون حمله‌ی زنده (۵۲ بررسی)
scripts/backup.js               پشتیبان‌گیری/بازیابی با EJSON
scripts/nightly-tests.js        آزمون شبانه (۵ سوئیت)
scripts/postdeploy.js           تأیید نسخه‌ی زنده (۴۳ بررسی)
scripts/regression.test.js      ۸ آزمون بازگشتی برای باگ‌های 1.6.7
scripts/exam-grade.test.js      ۱۴ آزمون حالت مرزی /api/exam/grade
scripts/frontend-errors.test.js ۱۳ آزمون خطای فرانت‌اند
Dockerfile / docker-compose.yml / .dockerignore
.env.example
```

## دستورهای npm

```bash
npm start             # سرور
npm run check         # یکپارچگی داده و فایل‌ها (۱۴۶۱۷ بررسی)
npm test              # ۱۰۴ آزمون واحد
npm run smoke         # آزمون دودی روی سرور در حال اجرا
npm run live          # آزمون زنده‌ی مرورگر
npm run test:viewport # سه عرض ۳۹۰/۷۶۸/۱۲۸۰
npm run test:attack   # حمله‌ی زنده
npm run test:nightly  # همه‌ی سوئیت‌ها پشت سر هم
npm run postdeploy    # تأیید نسخه‌ی زنده
npm run backup        # پشتیبان‌گیری
npm run restore       # بازیابی
npm run bump          # بالا بردن نسخه‌ی کش PWA
```
