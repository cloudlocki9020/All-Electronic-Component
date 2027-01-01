// آزمون منطق روتر (هش و مسیر واقعی) — بدون سرور و بدون مرورگر
// تابع parseRoute از public/js/app.js با همان کد واقعی استخراج و در sandbox اجرا می‌شود
// (نه بازنویسی دستی) تا اگر روزی منطق route() عوض شد، همین آزمون واقعاً بشکند.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'public/js/app.js'), 'utf8');

const m = src.match(/function parseRoute\(input\) \{[\s\S]*?\n\}/);
assert.ok(m, 'parseRoute در public/js/app.js پیدا نشد');
const sandbox = { decodeURIComponent, String };
vm.createContext(sandbox);
vm.runInContext(m[0], sandbox);
const parseRoute = sandbox.parseRoute;

// شیء ساخته‌شده در vm پروتوتایپ دیگری دارد؛ برای مقایسه به شکل خالص درمی‌آید
const R = input => { const r = parseRoute(input); return { name: r.name, arg: r.arg }; };

test('مسیر واقعی: خانه و صفحه‌های ساده', () => {
  assert.deepStrictEqual(R('/'), { name: 'home', arg: '' });
  assert.deepStrictEqual(R('/parts'), { name: 'parts', arg: '' });
  assert.deepStrictEqual(R('/faults/f-short'), { name: 'faults', arg: 'f-short' });
  assert.deepStrictEqual(R('index.html'), { name: 'home', arg: '' });
  assert.deepStrictEqual(R('/home'), { name: 'home', arg: '' });
});

test('هش: همان نتیجه‌ی مسیر واقعی', () => {
  assert.deepStrictEqual(R('#/parts'), { name: 'parts', arg: '' });
  assert.deepStrictEqual(R('#/faults/f-short'), { name: 'faults', arg: 'f-short' });
  assert.deepStrictEqual(R('#/'), { name: 'home', arg: '' });
  assert.deepStrictEqual(R('#'), { name: 'home', arg: '' });
});

test('هشِ انکدشده: %20 و %2F یک بار رمزگشایی می‌شوند (نه %2520)', () => {
  // رگرسیون دور ۱۳: پیش‌تر arg انکدشده می‌ماند و نشانی به /parts/SMD%2520... تبدیل می‌شد
  assert.deepStrictEqual(R('#/parts/SMD%20Resistor%200603'), { name: 'parts', arg: 'SMD Resistor 0603' });
  assert.deepStrictEqual(R('/parts/SMD%20Resistor%200603'), { name: 'parts', arg: 'SMD Resistor 0603' });
  assert.deepStrictEqual(R('#/parts/SMD%20Inductor%200603%2F0805'), { name: 'parts', arg: 'SMD Inductor 0603/0805' });
  assert.deepStrictEqual(R('/parts/SMD%20Inductor%200603%2F0805'), { name: 'parts', arg: 'SMD Inductor 0603/0805' });
});

test('بخش خراب (%ZZ) رمزگشایی نمی‌شود ولی بقیه‌ی مسیر سالم می‌ماند', () => {
  assert.deepStrictEqual(R('/parts/100%ZZ/extra'), { name: 'parts', arg: '100%ZZ/extra' });
});

test('مسیر چندبخشی: arg با / جدا می‌شود و یکسان می‌ماند', () => {
  assert.deepStrictEqual(R('/repair/tv/backlight'), { name: 'repair', arg: 'tv/backlight' });
});
