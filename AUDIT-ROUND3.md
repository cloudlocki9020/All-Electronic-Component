# یکسان‌سازی جایگزین‌های قطعه با کاتالوگ و لینک‌پذیر کردن آن‌ها — دور ۳

## مشکل
در فیلد `alt` قطعه‌ها ۷۷۳ جایگزین وجود داشت که **۱۳۲ مورد** از آن‌ها به نامی اشاره می‌کرد که در کاتالوگ ۵۹۶ قطعه‌ای نیست
(۱۲۲ نام یگانه). این‌ها در صفحه‌ی قطعه به‌صورت **متن ساده** نمایش داده می‌شدند (کلیک‌پذیر نبودند).

نمونه‌ها:
| نام در `alt` (ناموجود) | نام واقعی کاتالوگ |
|---|---|
| `MOSFET SI2302` | `Power MOSFET SI2302` |
| `Power MOSFET AO3402` | `MOSFET AO3402` |
| `Schottky Diode BAT54S` | `Schottky Barrier Diode BAT54S` |
| `TL431 Programmable Reference` | `Voltage Reference TL431` |
| `DC-DC Buck Module XL4016` | `DC-DC Buck Module XL4015` |
| `Crystal 25 MHz` | `25 MHz Crystal` |
| `SMD Crystal 2012 32.768kHz` | `Crystal 32.768kHz 2012` |
| `Boost Converter MT3608` | `DC-DC Boost Module MT3608` |
| `CH340C USB-UART Bridge` | `USB to UART CH340C` |
| `Speaker Amplifier PAM8403` | `Audio Amplifier PAM8403` |
| `Voltage Regulator LM1117` | `Linear Regulator LM1117` |
| `NTC Thermistor 100k` | `NTC 100K Thermistor` |

## چه شد
1. **نقشه‌ی اصلاح ۱۲۲ نام** ساخته شد (`scripts/alt-fix-map.json`) و همه‌ی مقصدها با فهرست واقعی کاتالوگ اعتبارسنجی شدند (۰ مقصد ناموجود).
2. در ۲۰ فایل `content/parts/parts*.js` مقدار `en` جایگزین‌ها جایگزین شد → **۱۲۶ ارجاع** اصلاح شد.
3. نتیجه: **۰ جایگزین ناموجود** از ۷۷۳ (قبلاً ۱۳۲).
4. `public/js/parts.js`: هر جایگزین حالا یک `<a href="#/parts/…">` است (کلیک → صفحه‌ی همان قطعه).
5. `public/style.css`: استایل لینک جایگزین‌ها (رنگ برند، هاور/فوکوس، فلش `›`).
6. `scripts/check-data.js`: چک تازه — هر `alt[].en` باید در کاتالوگ باشد؛ اگر نبود، چک داده خطا می‌دهد.
7. یک خطای CSS واقعی هم در همین مسیر پیدا و رفع شد: `:root[data-theme="dark"],@media (prefers-color-scheme:dark){…}` که سلکتور نامعتبر بود، به دو قاعده‌ی درست جدا شد.
8. نسخه‌ی کش سرویس‌ورکر → `mk-v315`.

## آزمون‌ها
| آزمون | نتیجه |
|---|---|
| `node scripts/check-data.js` | ۵۸۰۵ بررسی، ۰ خطا (با چک تازه‌ی جایگزین‌ها) |
| `npm test` | ۳۰/۳۰ |
| `npm run smoke` | ۶۷/۶۷ |
| `npm run live` | ۲۹/۲۹ |
| `npm run test:viewport` | ۸۰/۸۰ |
