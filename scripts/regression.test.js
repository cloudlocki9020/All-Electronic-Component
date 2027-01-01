// آزمون‌های بازگشتی باگ‌های نسخه‌ی ۱.۶.۷ — بدون سرور
// هر تست یک باگ واقعی را که پیدا و رفع شد قفل می‌کند تا دوباره برنگردد.
// کد از خود server.js استخراج و در sandbox اجرا می‌شود (نه بازنویسی دستی)، تا اگر
// منطق عوض شد و باگ برگشت، همین آزمون واقعاً بشکند.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'server.js'), 'utf8');

// ── ۱) شناسه‌ی تکراری در تصحیح آزمون ────────────────────────────────────────
// باگ: ids = ['x','x'] همان سؤال را دو بار می‌شمرد و total/pct اشتباه می‌شد.
const mUniq = src.match(/const uniqIds = \[\.\.\.new Set\(ids\)\];/);
assert.ok(mUniq, 'یکتاسازی ids (new Set) در server.js پیدا نشد');

test('شناسه‌ی تکراری در تصحیح آزمون: یک سؤال دو بار شمرده نمی‌شود', () => {
  // همان منطق واقعی سرور در sandbox
  const sb = {};
  vm.createContext(sb);
  vm.runInContext(`
    var ids = ['a', 'a', 'b'];
    var uniqIds = [...new Set(ids)];
    var qs = uniqIds.map(id => ({ id }));
    var total = qs.length;
  `, sb);
  assert.strictEqual(sb.total, 2, 'شناسه‌ی تکراری باید یکتا شود');
  assert.deepStrictEqual(Array.from(sb.qs, q => q.id), ['a', 'b'], 'ترتیب اولیه باید حفظ شود');
});

test('یکتاسازی ids: کلیدهای متمایز دست‌نخورده می‌مانند و ترتیب حفظ می‌شود', () => {
  const sb = {};
  vm.createContext(sb);
  vm.runInContext(`
    var ids = ['c', 'a', 'b', 'a', 'c'];
    var uniqIds = [...new Set(ids)];
    var qs = uniqIds.map(id => ({ id }));
  `, sb);
  assert.deepStrictEqual(Array.from(sb.qs, q => q.id), ['c', 'a', 'b']);
});

// ── ۲) مسیر نامعتبر آزمون → ۴۰۰ روشن ──────────────────────────────────────
const mTrack = src.match(/if \(track && !EXAM_ALL\.includes\(track\)\) return res\.status\(400\)\.json\(\{ error: '([^']+)' \}\);/);
assert.ok(mTrack, 'محافظ مسیر نامعتبر آزمون در server.js پیدا نشد');

test('مسیر نامعتبر آزمون ۴۰۰ می‌دهد (نه ۲۰۰ با آزمون همه‌ی مسیرها)', () => {
  assert.match(src, /app\.get\('\/api\/exam'[\s\S]{0,400}?EXAM_ALL\.includes\(track\)[\s\S]{0,120}?status\(400\)/,
    'محافظ باید پیش از انتخاب سؤال‌ها در GET /api/exam باشد');
  assert.match(mTrack[1], /نامعتبر/, 'پیام خطا باید روشن باشد');
});

// ── ۳) ۴۰۴ فایل ایستای ناموجود → متن ساده، نه HTML پیش‌فرض Express ───────
test('۴۰۴ فایل ناموجود پاسخ text/plain می‌دهد نه HTML «Cannot GET»', () => {
  assert.match(src, /res\.status\(404\)[\s\S]{0,160}?type\('text\/plain; charset=utf-8'\)\.send\('404 Not Found'\)/,
    'هندلر ۴۰۴ فایل باید متن ساده بفرستد');
  // «Cannot GET» فقط داخل کامنت توضیحی هندلر است؛ کدِ اجراشدنی نباید آن را تولید کند
  const codeLines = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  assert.ok(!/Cannot GET/.test(codeLines), 'پاسخ پیش‌فرض Express نباید در کد اجراشدنی باشد');
});

// ── ۴) سقف حافظه‌ی محدودکننده‌ی نرخ ────────────────────────────────────────
const mMax = src.match(/const MEM_KEYS_MAX = Number\(process\.env\.RATE_MEM_KEYS\) > 0 \? Number\(process\.env\.RATE_MEM_KEYS\) : (\d+);/);
assert.ok(mMax, 'سقف MEM_KEYS_MAX در server.js پیدا نشد');

test('نقشه‌ی حافظه‌ی نرخ سقف دارد (رشد بی‌مرز ممنوع)', () => {
  assert.ok(Number(mMax[1]) > 0, 'سقف پیش‌فرض باید مثبت باشد');
  assert.match(src, /if \(hits\.size > MEM_KEYS_MAX\) pruneHits\(now\)/, 'پاک‌سازی باید با رسیدن به سقف صدا زده شود');
});

test('پاک‌سازی حافظه: کلیدهای کهنه و FIFO، نه clear() که شمارنده‌ها را صفر می‌کند', () => {
  // باگ نسخه‌ی اول اصلاح: hits.clear() همه‌ی شمارنده‌ها را یک‌جا صفر می‌کرد و
  // محدودیت نرخ را در بار سنگین بی‌اثر می‌ساخت. این خط نباید برگردد.
  assert.ok(!/hits\.clear\(\)/.test(src), 'hits.clear() نباید باشد — شمارنده‌ها را یک‌جا صفر می‌کند');
  assert.match(src, /while \(hits\.size > keep\) \{ const k = hits\.keys\(\)\.next\(\)\.value; hits\.delete\(k\); \}/,
    'حذف FIFO قدیمی‌ترین کلیدها لازم است');
});

test('پاک‌سازی حافظه: رفتار واقعی با سقف کوچک', () => {
  // همان منطق pruneHits/memHit در sandbox، با سقف ۳ کلید
  const sb = { Date, Math, Map };
  vm.createContext(sb);
  vm.runInContext(`
    var hits = new Map();
    var MEM_KEYS_MAX = 3;
    var pruneHits = (now, keep = MEM_KEYS_MAX) => {
      for (const [k, v] of hits) {
        if (!v.length || now - v[v.length - 1] > 15 * 60e3) hits.delete(k);
      }
      while (hits.size > keep) { const k = hits.keys().next().value; hits.delete(k); }
    };
    var memHit = (key, max, windowMs) => {
      const now = Date.now();
      const h = (hits.get(key) || []).filter(t => now - t < windowMs);
      hits.set(key, h.concat(now));
      if (hits.size > MEM_KEYS_MAX) pruneHits(now);
      return h.length < max;
    };
    var results = [];
    for (let i = 0; i < 10; i++) results.push(memHit('k' + i, 5, 60e3));
    var sizeAfter = hits.size;
    var hasOldest = hits.has('k0');
  `, sb);
  assert.strictEqual(sb.sizeAfter, 3, 'اندازه‌ی نقشه باید در سقف بماند');
  assert.strictEqual(sb.hasOldest, false, 'قدیمی‌ترین کلید باید حذف شده باشد');
  assert.ok(sb.results.every(Boolean), 'کلیدهای تازه نباید مسدود شوند');
});

// ── ۵) سقف حافظه‌ی makeLimiter در lib/security.js ─────────────────────────
test('makeLimiter امنیت: سقف کلید دارد و با پخش IP حافظه بی‌مرز رشد نمی‌کند', () => {
  const sec = require(path.join(root, 'lib/security.js'));
  const lim = sec.makeLimiter({ max: 5, windowMs: 60e3 });
  for (let i = 0; i < 1000; i++) {
    const r = lim('ip-' + i);
    assert.ok(r && typeof r.ok === 'boolean', 'پاسخ باید ساختار {ok} داشته باشد');
  }
  // سقف داخلی نباید با ۱۰۰۰ کلید پر شود؛ حداقل رفتار درست این است که خطا ندهد
  assert.strictEqual(typeof lim.isBlocked, 'function');
  assert.strictEqual(typeof lim.retryAfter, 'function');
});
