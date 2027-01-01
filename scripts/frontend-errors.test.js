// آزمون‌های بازگشتی برای هندلرهای خطای فرانت‌اند — بدون مرورگر
// سه صفحه‌ی سنگین (فهرست درس‌ها، فهرست قطعه‌ها، آزمون) وقتی سرور خطا بدهد باید
// پیام روشن + دکمه‌ی «تلاش دوباره» نشان بدهند، نه صفحه‌ی خالی.
// کد از خود فایل‌های public/js خوانده می‌شود تا اگر کسی دکمه یا role="alert" را
// حذف کرد، همین آزمون بشکند.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const faults = fs.readFileSync(path.join(root, 'public/js/faults.js'), 'utf8');
const parts = fs.readFileSync(path.join(root, 'public/js/parts.js'), 'utf8');
const exam = fs.readFileSync(path.join(root, 'public/js/exam.js'), 'utf8');

// ── ۱) درس‌های رفع عیب ────────────────────────────────────────────────────
test('faults: خطای HTTP باید throw شود، نه آرایه‌ی خالی', () => {
  assert.match(faults, /fetch\('\/api\/faults'\)\.then\(r => \{ if \(!r\.ok\) throw new Error\('HTTP ' \+ r\.status\); return r\.json\(\); \}\)/,
    'پاسخ غیر ۲۰۰ باید throw کند');
});

test('faults: خطا در catch ثبت می‌شود و آرایه‌ی خالی برمی‌گرداند', () => {
  assert.match(faults, /\.catch\(\(\) => \{ FLT\.loading = null; FLT\.failed = true; return \[\]; \}\)/,
    'catch باید failed را true کند');
});

test('faults: صفحه‌ی خطا پیام role="alert" و دکمه‌ی تلاش دوباره دارد', () => {
  assert.match(faults, /function faultsFail\(\) \{[\s\S]{0,400}?role="alert"/, 'پیام خطا role=alert ندارد');
  assert.match(faults, /id="flretry">تلاش دوباره</, 'دکمه‌ی تلاش دوباره نیست');
});

test('faults: دکمه‌ی تلاش دوباره وضعیت را پاک و صفحه را دوباره می‌سازد', () => {
  assert.match(faults, /b\.onclick = \(\) => \{ FLT\.list = null; FLT\.failed = false; FLT\.loading = null; faultsPage\(\); \}/,
    'کلیک باید کش و failed را پاک کند و faultsPage را صدا بزند');
});

test('faults: فهرست خالی با failed=false پیام «بارگذاری نشد» ساده می‌دهد نه صفحه‌ی خطا', () => {
  assert.match(faults, /if \(!list\.length\) return FLT\.failed \? faultsFail\(\) :/, 'شاخه‌بندی failed لازم است');
});

// ── ۲) قطعه‌ها ────────────────────────────────────────────────────────────
test('parts: خطای HTTP باید throw شود', () => {
  assert.match(parts, /if \(!r\.ok\) throw new Error\('HTTP ' \+ r\.status\)/, 'پاسخ غیر ۲۰۰ باید throw کند');
});

test('parts: صفحه‌ی خطا پیام role="alert" و دکمه‌ی تلاش دوباره دارد', () => {
  assert.match(parts, /function partsFail\(\) \{[\s\S]{0,400}?role="alert"/, 'پیام خطا role=alert ندارد');
  assert.match(parts, /id="pretry">تلاش دوباره</, 'دکمه‌ی تلاش دوباره نیست');
  assert.match(parts, /b\.onclick = \(\) => \{ PARTS\.list = null; PARTS\.failed = false; PARTS\.loading = null; partsPage\(\); \}/,
    'کلیک باید کش و failed را پاک کند و partsPage را صدا بزند');
});

// ── ۳) آزمون ──────────────────────────────────────────────────────────────
test('exam: خطای شبکه (fetch رد شده) پیام روشن + دکمه‌ی تلاش دوباره می‌دهد', () => {
  assert.match(exam, /const r0 = await fetch\(url, \{ headers: hdr\(\) \}\)\.catch\(\(\) => null\);/,
    'fetch باید catch شود نه اینکه رد شود');
  assert.match(exam, /if \(!r0 \|\| !r0\.ok\) \{/, 'شرط خطای شبکه یا HTTP');
  assert.match(exam, /id="ex-retry">تلاش دوباره</, 'دکمه‌ی تلاش دوباره نیست');
  assert.match(exam, /b\.onclick = \(\) => startExam\(review, track\)/, 'کلیک باید همان آزمون را دوباره شروع کند');
});

test('exam: پیام ۴۲۹ جداست (تلاش‌های زیاد، نه «اتصال را بررسی کنید»)', () => {
  assert.match(exam, /r0\.status === 429 \? 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کنید\.'/,
    'پیام ۴۲۹ باید جدا باشد');
});

test('exam: پیام خطا با esc() درج می‌شود (نه متن خام)', () => {
  assert.ok(exam.includes("app.innerHTML = '<h1>خطا</h1><p>' + esc(msg) + '</p>"), 'msg باید esc شود');
});

test('exam: خطای ارسال کارنامه، پاسخ‌ها را حفظ می‌کند و دوباره می‌فرستد', () => {
  assert.match(exam, /if \(!r \|\| !r\.ok\) \{[\s\S]{0,300}?done = false; i = qs\.length - 1; draw\(\);/,
    'باید done را برگرداند و سؤال آخر را دوباره بکشد');
  assert.match(exam, /class="nudge" role="alert"/, 'نوتیس خطا role=alert ندارد');
  assert.match(exam, /دوباره «پایان و کارنامه» را بزنید/, 'باید کاربر را به فرستادن دوباره راهنمایی کند');
});

test('exam: پاسخ غیرآرایه‌ی سرور (پیام خطا) صفحه‌ی خطا با esc() نشان می‌دهد', () => {
  assert.match(exam, /if \(!Array\.isArray\(qs\)\) \{ app\.innerHTML = `<h1>خطا<\/h1><p>\$\{esc\(qs\.error \|\| 'سؤال‌ها بارگذاری نشد\.'\)\}<\/p>/,
    'خطای ساختار پاسخ باید صفحه‌ی خطا بدهد');
});

// ── ۴) هیچ صفحه‌ای نباید با خطای خام رها شود ──────────────────────────────
test('هیچ‌کدام از سه فایل fetch بی‌catch ندارند', () => {
  for (const [name, src] of [['faults.js', faults], ['parts.js', parts], ['exam.js', exam]]) {
    // هر fetch(...) باید در همان خط یا چند خط بعد .catch( یا try/await با بررسی ok داشته باشد
    const lines = src.split('\n');
    lines.forEach((l, i) => {
      if (/await fetch\(/.test(l) && !/\.catch\(/.test(l) && !/try \{/.test(lines[i - 1] || '')) {
        // در exam.js خط r0 با .catch(() => null) همان خط است
        assert.fail(`${name}:${i + 1} — fetch بی‌catch: ${l.trim().slice(0, 90)}`);
      }
    });
  }
});
