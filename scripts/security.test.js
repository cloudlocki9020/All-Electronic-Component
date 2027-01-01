// آزمون لایه‌ی امنیت (lib/security.js) و پیاده‌شدن هدرها/محافظت‌ها در server.js — بدون سرور
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const sec = require(path.join(root, 'lib/security.js'));
const serverSrc = fs.readFileSync(path.join(root, 'server.js'), 'utf8');

test('هدرهای امنیتی: CSP کامل با worker-src/manifest-src و بدون اسکریپت inline', () => {
  const h = sec.SECURITY_HEADERS;
  assert.match(h['Content-Security-Policy'], /default-src 'self'/);
  assert.match(h['Content-Security-Policy'], /script-src 'self'(;|$)/);
  assert.match(h['Content-Security-Policy'], /worker-src 'self'/);
  assert.match(h['Content-Security-Policy'], /manifest-src 'self'/);
  assert.match(h['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.match(h['Content-Security-Policy'], /object-src 'none'/);
  assert.ok(!/unsafe-eval/.test(h['Content-Security-Policy']));
  assert.strictEqual(h['X-Content-Type-Options'], 'nosniff');
  assert.strictEqual(h['X-Frame-Options'], 'DENY');
  assert.strictEqual(h['Referrer-Policy'], 'no-referrer');
  assert.strictEqual(h['Cross-Origin-Resource-Policy'], 'same-origin');
  assert.match(h['Strict-Transport-Security'], /max-age=31536000/);
});

test('پاک‌سازی بدنه: کلیدهای خطرناک و نویسه‌های کنترلی حذف می‌شوند', () => {
  const out = sec.sanitizeBody({ a: 'x\u0000y', nested: { ok: [1, 'z\u0007w'] } });
  assert.strictEqual(out.a, 'xy');
  assert.deepStrictEqual(out.nested.ok, [1, 'zw']);
  // آلودگی prototype: کلید __proto__ نباید روی Object.prototype اثر بگذارد
  const raw = JSON.parse('{"__proto__":{"polluted":true},"b":1}');
  const clean = sec.sanitizeBody(raw);
  assert.strictEqual({}.polluted, undefined);
  assert.strictEqual(clean.b, 1);
  assert.ok(!Object.prototype.hasOwnProperty.call(clean, '__proto__'));
});

test('پاک‌سازی بدنه: عمق زیاد بریده می‌شود (DoS)', () => {
  let deep = { v: 1 };
  for (let i = 0; i < 20; i++) deep = { n: deep };
  const out = sec.sanitizeBody(deep);
  let d = 0, cur = out;
  while (cur && typeof cur === 'object') { d++; cur = cur.n; }
  assert.ok(d <= 7, 'عمق پاک‌سازی: ' + d);
});

test('محدودکننده‌ی نرخ: سقف را می‌شمارد و پنجره ریست می‌شود', () => {
  const lim = sec.makeLimiter({ max: 2, windowMs: 1000 });
  assert.strictEqual(lim('ip1', 1000).ok, true);
  assert.strictEqual(lim('ip1', 1100).ok, true);
  const third = lim('ip1', 1200);
  assert.strictEqual(third.ok, false);
  assert.ok(third.retryAfter > 0);
  // کلید دیگر مستقل است
  assert.strictEqual(lim('ip2', 1200).ok, true);
  // پس از پنجره، دوباره مجاز
  assert.strictEqual(lim('ip1', 3000).ok, true);
});

test('نشانی مشکوک: path traversal رد می‌شود', () => {
  assert.strictEqual(sec.badPath('/../../etc/passwd'), true);
  assert.strictEqual(sec.badPath('/a/%2e%2e/b'), true);
  assert.strictEqual(sec.badPath('/iot/pico-w-led-web'), false);
  assert.strictEqual(sec.badPath('/parts/SMD%20Resistor%200603'), false);
});

test('CSRF: مبدأ ناهم‌خوان رد و مبدأ خودی/بدون Origin پذیرفته می‌شود', () => {
  assert.strictEqual(sec.crossOrigin({ headers: { origin: 'http://evil.example' } }, 'localhost:3000'), true);
  assert.strictEqual(sec.crossOrigin({ headers: { origin: 'http://localhost:3000' } }, 'localhost:3000'), false);
  assert.strictEqual(sec.crossOrigin({ headers: {} }, 'localhost:3000'), false);
});

test('مسیرهای no-store: حساب کاربر و مدیریت هرگز کش نمی‌شوند', () => {
  assert.ok(sec.NO_STORE.test('/api/me'));
  assert.ok(sec.NO_STORE.test('/api/admin/stats'));
  assert.ok(sec.NO_STORE.test('/api/exam/grade'));
  assert.ok(!sec.NO_STORE.test('/api/parts'));
});

test('server.js: هدرها، پاک‌سازی، CSRF و سقف‌های حافظه‌ای وصل شده‌اند', () => {
  assert.ok(serverSrc.includes("require('./lib/security')"), 'ماژول امنیت require نشده');
  assert.ok(serverSrc.includes('sec.SECURITY_HEADERS'), 'هدرهای امنیتی وصل نشده');
  assert.ok(serverSrc.includes('sec.sanitizeBody(req.body)'), 'پاک‌سازی بدنه وصل نشده');
  assert.ok(serverSrc.includes('sec.crossOrigin(req, host)'), 'محافظ CSRF وصل نشده');
  assert.ok(serverSrc.includes('sec.badPath(req.path)'), 'بررسی نشانی مشکوک وصل نشده');
  assert.ok(serverSrc.includes('sec.NO_STORE'), 'no-store وصل نشده');
  assert.ok(serverSrc.includes('authMemLim'), 'سقف حافظه‌ای ورود وصل نشده');
});

test('CSRF: Referer ناهم‌خوان رد و مقایسه‌ی میزبان بی‌توجه به حروف بزرگ است', () => {
  assert.strictEqual(sec.crossOrigin({ headers: { origin: 'https://Example.com' } }, 'example.com'), false);
  assert.strictEqual(sec.crossOrigin({ headers: { referer: 'https://evil.com/x' } }, 'example.com'), true);
  assert.strictEqual(sec.crossOrigin({ headers: { referer: 'https://example.com/iot' } }, 'example.com'), false);
  assert.strictEqual(sec.crossOrigin({ headers: { origin: 'null' } }, 'example.com'), true, 'Origin: null مسدود');
});

test('CORS: فقط دامنه‌های فهرست‌شده پاسخ می‌گیرند', () => {
  const req = o => ({ headers: { origin: o } });
  assert.strictEqual(sec.corsOrigin(req('https://a.com'), 'https://a.com, https://b.com'), 'https://a.com');
  assert.strictEqual(sec.corsOrigin(req('https://c.com'), 'https://a.com'), null);
  assert.strictEqual(sec.corsOrigin(req('https://a.com'), ''), null, 'فهرست خالی = هیچ دامنه‌ی بیرونی');
  assert.strictEqual(sec.corsOrigin({ headers: {} }, 'https://a.com'), null);
});

test('پاک‌سازی: نویسه‌های جهت‌دهی و BOM حذف می‌شوند', () => {
  assert.strictEqual(sec.clean('a\u202eb\ufeffc\u200f'), 'abc');
  assert.strictEqual(sec.clean('  سلام  '), 'سلام');
  assert.strictEqual(sec.clean('x'.repeat(500), 10).length, 10);
});
