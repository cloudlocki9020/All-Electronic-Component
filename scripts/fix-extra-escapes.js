// ابزار کمکی ساخت: در فایل‌های داده‌ی پروژه‌های تازه (iot-extra-*.js) هر بک‌اسلش دوتایی
// داخل رشته‌های کد جاوااسکریپت/پایتون به یک بک‌اسلش تبدیل می‌شود، تا وقتی داده داخل
// قالب `...` فایل iot.js گذاشته شد، خروجی صفحه یک بک‌اسلش درست نشان دهد (\\n → \n).
const fs = require('fs'), path = require('path');
const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => /^iot-extra-\d+\.js$/.test(f)).sort();
let total = 0;
files.forEach(f => {
  const p = path.join(dir, f);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  // فقط بک‌اسلش‌های دوتایی (\\ → \)؛ تک‌بک‌اسلش‌ها دست نمی‌خورند
  s = s.replace(/\\\\/g, '\\');
  if (s !== before) { fs.writeFileSync(p, s); total++; console.log('اصلاح شد:', f); }
});
console.log(total ? `${total} فایل اصلاح شد` : 'نیازی به اصلاح نبود');
