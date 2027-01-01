// آزمون دسترس‌پذیری صفحه‌های اینترنت اشیا — بدون مرورگر
// نشانگرهای ARIA را از خود public/js/iot.js می‌خواند (نه بازنویسی دستی) تا اگر روزی
// کسی aria-pressed یا aria-live را حذف کرد، همین آزمون بشکند.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'public/js/iot.js'), 'utf8');
const tags = fs.readFileSync(path.join(root, 'public/js/iot-tags.js'), 'utf8');

const has = (re, msg) => assert.ok(re.test(src), msg);

test('چیپ‌های فیلتر: aria-pressed روی هر سه گروه (سطح، برد، موضوع)', () => {
  has(/data-lvl="\$\{IOT_ESC\(l\)\}" aria-pressed="\$\{l === lv\}"/, 'aria-pressed روی چیپ سطح نیست');
  has(/data-bd="\$\{IOT_ESC\(b\)\}" aria-pressed="\$\{b === bd\}"/, 'aria-pressed روی چیپ برد نیست');
  has(/data-tg="\$\{IOT_ESC\(t\)\}" aria-pressed="\$\{t === tg\}"/, 'aria-pressed روی چیپ موضوع نیست');
  // هر سه گروه نقش group با برچسب دارند
  ['فیلتر سطح', 'فیلتر برد', 'فیلتر موضوع'].forEach(label => {
    assert.ok(src.includes(`role="group" aria-label="${label}"`), 'گروه فیلتر بدون برچسب: ' + label);
  });
});

test('شمارنده‌ی نتیجه با aria-live اعلام می‌شود', () => {
  has(/data-iot-count role="status" aria-live="polite"/, 'شمارنده role=status/aria-live ندارد');
  // پیام «پروژه‌ای پیدا نشد» هم همان رفتار را دارد
  has(/d\.setAttribute\('role', 'status'\)/, 'پیام خالی role=status ندارد');
  has(/d\.setAttribute\('aria-live', 'polite'\)/, 'پیام خالی aria-live ندارد');
});

test('دکمه‌های پرش: aria-controls و وجود بخش مقصد', () => {
  [['scene', 'iot-sec-scene'], ['wire', 'iot-sec-wire'], ['code', 'iot-sec-code']].forEach(([jump, id]) => {
    assert.ok(
      src.includes(`data-jump="${jump}" aria-controls="${id}"`),
      'دکمه‌ی پرش بدون aria-controls: ' + jump
    );
    assert.ok(
      src.includes(`id="${id}"`),
      'بخش مقصد با این شناسه در صفحه نیست: ' + id
    );
  });
  // پرش، فوکوس را روی مقصد می‌نشاند
  has(/el\.setAttribute\('tabindex', '-1'\); el\.focus\(\{ preventScroll: true \}\)/, 'فوکوس مقصد پرش نیست');
});

test('گام‌های ساخت: aria-current روی گام فعال', () => {
  has(/data-iot-st><b>/, 'نشانگر گام‌های ساخت (data-iot-st) پیدا نشد');
  has(/el\.setAttribute\('aria-current', 'step'\); else el\.removeAttribute\('aria-current'\)/, 'aria-current گام فعال نیست');
  has(/role="group" aria-label="گام‌های انیمیشن"/, 'ردیف کنترل‌های انیمیشن گروه با برچسب نیست');
  has(/data-sc-dots aria-hidden="true"/, 'نقطه‌های پیشرفت تزئینی aria-hidden نیستند');
});

test('ماژول تگ‌ها منبع مشترک تگ‌های صفحه و سئو است', () => {
  assert.ok(/function iotTags\(p\)/.test(tags), 'iotTags در iot-tags.js نیست');
  assert.ok(/module\.exports = api/.test(tags), 'ماژول تگ‌ها برای Node صادر نمی‌شود');
  assert.ok(/root\.IOT_TAGS = api/.test(tags), 'ماژول تگ‌ها روی window نمی‌نشیند');
  assert.ok(/iotTagCounts/.test(tags), 'iotTagCounts در iot-tags.js نیست');
  assert.ok(/IOT_TAGS\.iotTags\(p\)/.test(src), 'صفحه‌ی فهرست از ماژول مشترک تگ نمی‌خواند');
  assert.ok(/IOT_TAGS\.iotTags\(p\)/.test(src), 'صفحه‌ی پروژه از ماژول مشترک تگ نمی‌خواند');
});

test('صفحه‌ی IoT فقط با iot.js کار می‌کند: روتر و ماژول تگ باید در دسترس باشند', () => {
  // app.js صفحه‌ی IoT را با loadPageScript('iot') باز می‌کند و بعد iotRouter(arg) را صدا می‌زند؛
  // پس iotRouter باید در دامنه‌ی سراسری (همان تگ script) تعریف شود، نه داخل IIFE.
  const fn = /^(?:async )?function iotRouter\(arg\)/m.test(src);
  assert.ok(fn, 'iotRouter در سطح بالا تعریف نشده — app.js آن را پیدا نمی‌کند');
  assert.ok(/await iotEnsureTags\(\);/.test(src), 'iotRouter پیش از رندر، ماژول تگ را تضمین نمی‌کند');
  assert.ok(/if \(arg\) return iotProjectPage\(arg\);/.test(src), 'iotRouter صفحه‌ی یک پروژه را مسیریابی نمی‌کند');
  assert.ok(/return iotPage\(\);/.test(src), 'iotRouter فهرست پروژه‌ها را مسیریابی نمی‌کند');
  // بارگذاری دوباره‌ی ماژول تگ با loadScriptOnce (اگر اسکریپت اولیه دیر یا خراب رسیده باشد)
  // بارگذاری پشتیبان با loadScriptOnce؛ مسیر از scriptUrl می‌آید تا در /iot/<id> هم درست باشد
  assert.ok(/loadScriptOnce\('iot-tags', \(typeof scriptUrl === 'function' \? scriptUrl\('js\/iot-tags\.js'\) : '\/js\/iot-tags\.js'\)\)/.test(src), 'بارگذاری پشتیبان ماژول تگ نیست');
});

test('ناحیه‌های صفحه‌ی پروژه نقش و برچسب دارند', () => {
  assert.ok(/id="iot-sec-scene" role="group" aria-label="انیمیشن مرحله‌به‌مرحله‌ی ساخت"/.test(src), 'ناحیه‌ی انیمیشن نقش/برچسب ندارد');
  assert.ok(/id="iot-sec-code" role="region" aria-label="سورس کد پروژه"/.test(src), 'ناحیه‌ی سورس کد نقش/برچسب ندارد');
  assert.ok(/id="iot-sec-wire"/.test(src), 'ناحیه‌ی نقشه‌ی اتصال شناسه ندارد');
});

// ---- صفحه‌های دیگر: درس‌ها (app.js) و قطعه‌ها (parts.js) ----
const appSrc = fs.readFileSync(path.join(root, 'public/js/app.js'), 'utf8');
const partsSrc = fs.readFileSync(path.join(root, 'public/js/parts.js'), 'utf8');

test('صفحه‌ی درس‌ها: aria-pressed روی فیلتر وضعیت و دسته‌بندی، به‌روز در هر رندر', () => {
  assert.ok(/data-st="\$\{v\}" aria-pressed="\$\{F\.st === v\}"/.test(appSrc), 'چیپ وضعیت aria-pressed اولیه ندارد');
  assert.ok(/data-cat="\$\{c\.id\}" aria-pressed="\$\{F\.cat === c\.id\}"/.test(appSrc), 'چیپ دسته‌بندی aria-pressed اولیه ندارد');
  assert.ok(/b\.setAttribute\('aria-pressed', String\(b\.dataset\.st === F\.st\)\)/.test(appSrc), 'aria-pressed وضعیت در draw به‌روز نمی‌شود');
  assert.ok(/b\.setAttribute\('aria-pressed', String\(b\.dataset\.cat === F\.cat\)\)/.test(appSrc), 'aria-pressed دسته‌بندی در draw به‌روز نمی‌شود');
  assert.ok(/role="group" aria-label="وضعیت"/.test(appSrc), 'گروه وضعیت برچسب ندارد');
  assert.ok(/role="group" aria-label="دسته‌بندی"/.test(appSrc), 'گروه دسته‌بندی برچسب ندارد');
  assert.ok(/id="fcount" role="status"/.test(appSrc), 'شمارنده‌ی درس‌ها role=status ندارد');
});

test('صفحه‌ی قطعه‌ها: aria-pressed اولیه و به‌روزرسانی در فیلتر', () => {
  assert.ok(/data-pc="\$\{c\.id\}" aria-pressed="\$\{F\.cat === c\.id\}"/.test(partsSrc), 'چیپ دسته‌ی قطعه aria-pressed اولیه ندارد');
  assert.ok(/data-pb="\$\{b\.id\}" aria-pressed="\$\{F\.board === b\.id\}"/.test(partsSrc), 'چیپ نوع برد aria-pressed اولیه ندارد');
  assert.ok(/b\.setAttribute\('aria-pressed', on\)/.test(partsSrc), 'aria-pressed در فیلتر قطعه‌ها به‌روز نمی‌شود');
  assert.ok(/role="group" aria-label="نوع برد"/.test(partsSrc), 'گروه نوع برد برچسب ندارد');
});

test('ماشین‌حساب کارگاه (bench): aria-pressed روی چیپ‌های نوع محاسبه', () => {
  const benchSrc = fs.readFileSync(path.join(root, 'public/js/bench.js'), 'utf8');
  ['ohm', 'div', 'led', 'reg'].forEach(k => {
    assert.ok(new RegExp(`data-calc="${k}"[^>]*aria-pressed="(true|false)"`).test(benchSrc), 'چیپ محاسبه بدون aria-pressed: ' + k);
  });
  assert.ok(/x\.setAttribute\('aria-pressed', String\(x === b\)\)/.test(benchSrc), 'aria-pressed محاسبه با کلیک به‌روز نمی‌شود');
  assert.ok(/role="group" aria-label="نوع محاسبه"/.test(benchSrc), 'گروه نوع محاسبه برچسب ندارد');
});

test('صفحه‌ی آزمون (exam): aria-pressed گزینه‌ها، گروه برچسب‌دار و امتیاز کارنامه', () => {
  const examSrc = fs.readFileSync(path.join(root, 'public/js/exam.js'), 'utf8');
  assert.ok(/data-k="\$\{k\}" aria-pressed="\$\{ans\[q\._id\] === k\}"/.test(examSrc), 'گزینه‌های آزمون aria-pressed ندارند');
  assert.ok(/class="opts" role="group" aria-labelledby="ex-q"/.test(examSrc), 'گروه گزینه‌ها برچسب‌دار نیست');
  assert.ok(/id="ex-q"/.test(examSrc), 'شناسه‌ی متن سؤال برای aria-labelledby نیست');
  assert.ok(/class="score" role="status" aria-label="امتیاز \$\{pct\} درصد"/.test(examSrc), 'امتیاز کارنامه role=status/aria-label ندارد');
  // امتیاز از pct امن (پیش‌فرض ۰) می‌آید تا داده‌ی ناقص سرور کارنامه را خالی نکند
  assert.ok(/const pct = Number\.isFinite\(d\.pct\) \? d\.pct : 0;/.test(examSrc), 'امتیاز کارنامه پیش‌فرض امن ندارد');
  assert.ok(/class="timer" id="t" aria-hidden="true"/.test(examSrc), 'تایمر تزئینی aria-hidden نیست');
  assert.ok(/class="bar" aria-hidden="true"/.test(examSrc), 'میله‌ی پیشرفت تزئینی aria-hidden نیست');
});

test('کدخوان قطعه (bench) و نوار مسیر درس‌ها: aria-pressed', () => {
  const benchSrc = fs.readFileSync(path.join(root, 'public/js/bench.js'), 'utf8');
  ['r', 'c', 'l'].forEach(k => {
    assert.ok(new RegExp(`data-ct="${k}"[^>]*aria-pressed="(true|false)"`).test(benchSrc), 'چیپ نوع قطعه بدون aria-pressed: ' + k);
  });
  assert.ok(/x\.setAttribute\('aria-pressed', String\(x === b\)\)/.test(benchSrc), 'aria-pressed کدخوان با کلیک به‌روز نمی‌شود');
  assert.ok(/role="group" aria-label="نوع قطعه"/.test(benchSrc), 'گروه نوع قطعه برچسب ندارد');
  const appSrc = fs.readFileSync(path.join(root, 'public/js/app.js'), 'utf8');
  assert.ok(/data-track="\$\{t\.id\}" aria-pressed="\$\{F\.track === t\.id\}"/.test(appSrc), 'چیپ نوار مسیر aria-pressed اولیه ندارد');
  assert.ok(/b\.setAttribute\('aria-pressed', String\(b\.dataset\.track === 'all'\)\)/.test(appSrc), 'بازنشانی نوار مسیر aria-pressed را برنمی‌گرداند');
  assert.ok(/x\.setAttribute\('aria-pressed', String\(x === b\)\)/.test(appSrc), 'aria-pressed نوار مسیر با کلیک به‌روز نمی‌شود');
});