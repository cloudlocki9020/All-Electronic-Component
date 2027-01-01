// جمع‌کننده‌ی داده‌ی همه‌ی بخش‌های پروژه‌های تازه‌ی اینترنت اشیا (iot-extra-1.js، iot-extra-2.js …)
const fs = require('fs'), path = require('path');
const dir = __dirname;
const parts = fs.readdirSync(dir).filter(f => /^iot-extra-\d+\.js$/.test(f)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
const IOT_EXTRA = [];
parts.forEach(f => { const list = require(path.join(dir, f)); if (!Array.isArray(list)) throw new Error(f + ': خروجی آرایه نیست'); IOT_EXTRA.push(...list); });

// نام‌های ماژول: چند نوشتار برای یک قطعه‌ی یکسان (فارسی/انگلیسی، x در برابر ×، «رله» در برابر «ماژول رله»)
// به یک نام یکتا نرمال می‌شوند تا شمارش ماژول‌ها در سایت و فهرست قطعات یکی باشد.
const MODULE_ALIASES = {
  'نمایشگر OLED 0.96 اینچ': 'OLED SSD1306 0.96" I2C',
  'نمایشگر LCD 16x2 I2C': 'LCD 16x2 I2C',
  'LCD 16×2 I2C': 'LCD 16x2 I2C',
  'LCD 16x2 با I2C Backpack': 'LCD 16x2 I2C',
  'رله ۵ ولت': 'ماژول رله ۵ ولت',
  'ماژول ساعت DS3231': 'DS3231 RTC Module',
  'ماژول DS3231 RTC': 'DS3231 RTC Module',
  'سنسور PIR HC-SR501': 'PIR HC-SR501',
  'سنسور DHT22': 'DHT22 Temperature Humidity Sensor',
  'بازر ۵ ولت': 'بوق فعال ۵ ولت',
  'مقاومت ۱۰ کیلواهم': 'مقاومت ۱۰ کیلو\u200cاهم',
  'مقاومت ۴٫۷ کیلواهم': 'مقاومت ۴٫۷ کیلو\u200cاهم',
  'کارت SD': 'ماژول کارت SD',
  'کارت MicroSD ۸ گیگابایت': 'کارت microSD 8GB',
  'کارت MicroSD ۱۶ گیگابایت': 'کارت microSD 16GB',
  'کارت MicroSD ۳۲ گیگابایت': 'کارت microSD 32GB',
  'کارت microSD 16GB': 'کارت microSD 16GB',
  'منبع ۵ ولت': 'منبع ۵ ولت ۲ آمپر',
};
const normModules = list => [...new Set((list || []).map(m => MODULE_ALIASES[m] || m))];

// نرمال‌سازی نام ماژول‌ها در همان لحظه‌ی بارگذاری (بدون تغییر فایل‌های داده)
IOT_EXTRA.forEach(p => { if (Array.isArray(p.modules)) p.modules = normModules(p.modules); });
module.exports = { IOT_EXTRA, PARTS: parts, MODULE_ALIASES, normModules };
