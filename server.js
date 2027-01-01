const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');
const Question = require('./models/Question');
const Feedback = require('./models/Feedback');
const Setting = require('./models/Setting');
const RateLimit = require('./models/RateLimit');
// مسیرهای آزمون از همان فهرست مسیرهای آکادمی (cats.js) می‌آید؛ «core» آزمون اصلی است و بقیه آزمون هر مسیر
const EXAM_TRACKS = (() => {
  try {
    const src = require('fs').readFileSync(require('path').join(__dirname, 'public/js/cats.js'), 'utf8');
    const m = /const TRACKS = \[([\s\S]*?)\n\];/.exec(src);
    return [...m[1].matchAll(/id: '([a-z]+)'/g)].map(x => x[1]).filter(id => id !== 'core');
  } catch { return ['power', 'signal', 'board']; }
})();
// مسیرهای قطعه‌ها هم بخشی از آزمون‌اند (مسیر «قطعه‌شناسی» در TRACKS نیست ولی قطعه‌ها مسیر خودشان را دارند)
const EXAM_ALL = [...new Set([...EXAM_TRACKS, 'part'])];
const sec = require('./lib/security');
// تگ‌های موضوعی پروژه‌های IoT (منبع مشترک با صفحه‌ی /iot)
const IOT_TAGS = require('./public/js/iot-tags.js');
const digestLib = require('./lib/digest');
const seoLib = require('./lib/seo');
const mail = require('./lib/mail');
const crypto = require('crypto');
const app = express();
// Express 4 خطای handlerهای async را نمی‌گیرد؛ بدون این پوشش، یک خطای دیتابیس درخواست را معلق می‌گذارد و در Node جدید می‌تواند کل سرور را از کار بیندازد
['get', 'post', 'put', 'delete', 'use'].forEach(m => {
  const orig = app[m].bind(app);
  app[m] = (...args) => orig(...args.map(h => typeof h === 'function' && h.constructor.name === 'AsyncFunction' ? (req, res, next) => h(req, res, next).catch(next) : h));
});
process.on('unhandledRejection', e => console.error('unhandledRejection:', e));
app.disable('x-powered-by');
// فشرده‌سازی gzip با zlib خودِ Node (بدون وابستگی تازه): CSS/JS/JSON/HTML سبک‌تر و سریع‌تر می‌رسند
// (style.css از ۱۲۴KB به ~۲۸KB و /api/faults از ۸۳۲KB به ~۱۷۵KB می‌رسد)
// مسیرها: res.send (جیسون/HTML) و express.static/sendFile (فایل ثابت). فایل‌های ثابت را
// خودمان یک‌بار می‌خوانیم و فشرده می‌کنیم (حجم کش‌شده در حافظه) — استریم خام sendFile
// با gzip در Node قفل می‌کند، پس به‌جای دست‌کاری جریان، بدنه‌ی کامل داده می‌شود.
const zlib = require('zlib');
const GZ_TYPES = /^(text\/|application\/(json|javascript|xml|manifest)|image\/svg)/i;
const gzCache = new Map();   // filePath -> { buf, gz, mtime }
// انتخاب الگوریتم فشرده‌سازی: brotli (اگر مرورگر پشتیبانی کند) ~۱۰٪ سبک‌تر از gzip است؛
// سطح ۵ تعادل سرعت/حجم را نگه می‌دارد (برای iot.js ۶۴۶KB → ۱۲۸KB در برابر ۱۵۰KB با gzip).
const pickEncoding = ae => (/\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null);
const compress = (buf, enc) => (enc === 'br'
  ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buf.length } })
  : zlib.gzipSync(buf, { level: 6 }));
app.use((req, res, next) => {
  const enc = pickEncoding(String(req.headers['accept-encoding'] || ''));
  if (!enc) return next();
  if (!res.getHeader('Vary')) res.setHeader('Vary', 'Accept-Encoding');
  const rawSend = res.send.bind(res);
  res.send = body => {
    let buf = null;
    const ct = String(res.getHeader('Content-Type') || '');
    if (Buffer.isBuffer(body)) buf = body;
    else if (typeof body === 'string') buf = Buffer.from(body);
    else if (body && typeof body === 'object') { if (!ct) res.setHeader('Content-Type', 'application/json; charset=utf-8'); buf = Buffer.from(JSON.stringify(body)); }
    if (buf && buf.length > 1024 && GZ_TYPES.test(String(res.getHeader('Content-Type') || ct || ''))) {
      const g = compress(buf, enc);
      res.setHeader('Content-Encoding', enc);
      res.removeHeader('Content-Length');
      return rawSend(g);
    }
    return rawSend(body);
  };
  next();
});
if (process.env.TRUST_PROXY) app.set('trust proxy', 1);
// هدرهای امنیتی از lib/security.js (CSP کامل با worker-src/manifest-src برای PWA، CORP، COOP، HSTS و …)
app.use((req, res, next) => {
  res.set(sec.SECURITY_HEADERS);
  // نشانی مشکوک (path traversal یا نویسه‌ی کنترلی) پیش از هر پردازش رد می‌شود
  if (sec.badPath(req.path)) return res.status(400).json({ error: 'نشانی نامعتبر' });
  next();
});
// پاسخ‌های حساب کاربر/مدیریت/آزمون هرگز نباید در کش مرورگر یا پروکسی بمانند
app.use((req, res, next) => {
  if (sec.NO_STORE.test(req.path)) res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  next();
});
// محافظت CSRF: درخواست تغییردهنده‌ای که از مبدأ دیگری می‌آید (Origin ناهم‌خوان با میزبان) رد می‌شود.
// درخواست‌های بدون Origin (ابزارهای تست/curl) آزادند چون توکن در هدر Authorization است نه کوکی.
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  const host = String(req.headers.host || '');
  if (sec.crossOrigin(req, host)) return res.status(403).json({ error: 'درخواست از مبدأ نامعتبر رد شد.' });
  next();
});
// CORS: فقط دامنه‌های فهرست‌شده در CORS_ORIGINS (کاما جدا) پاسخ Access-Control-Allow-Origin می‌گیرند.
// پیش‌فرض خالی است یعنی هیچ دامنه‌ی بیرونی اجازه‌ی صدا زدن API را ندارد (هم‌مبدأ بودن کافی است).
const CORS_ORIGINS = String(process.env.CORS_ORIGINS || '');
app.use((req, res, next) => {
  const o = sec.corsOrigin(req, CORS_ORIGINS);
  if (!o) return next();
  res.set('Access-Control-Allow-Origin', o);
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.set('Access-Control-Max-Age', '600');
  res.set('Vary', 'Origin');
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});
// محدودیت درخواست‌ها: ۱۰ تلاش ناموفق ورود/ثبت‌نام در ۱۵ دقیقه برای هر IP (بازخورد ۸ و تصحیح آزمون ۴۰)
// سقف پایدار: شمارنده در MongoDB است (نه در حافظه‌ی پروسه)؛ با ری‌استارت صفر نمی‌شود و
// بین چند نمونه/پروسه هم مشترک است. پنجره‌ی ثابت با یک دستور اتمیک.
const hits = new Map();                     // پشتیبانِ در-حافظه وقتی MongoDB جواب نمی‌دهد (و سقف کلی)
// سقف کلیدهای حافظه: بدون آن، هر IP تازه یک کلید دائمی می‌سازد و با پخش آدرس‌ها حافظه بی‌مرز رشد می‌کند
// (حمله‌ی DoS حافظه). با رسیدن به سقف، کلیدهای کهنه (پنجره‌شان تمام شده) پاک می‌شوند.
const MEM_KEYS_MAX = Number(process.env.RATE_MEM_KEYS) > 0 ? Number(process.env.RATE_MEM_KEYS) : 5000;
const pruneHits = (now, keep = MEM_KEYS_MAX) => {
  for (const [k, v] of hits) {
    if (!v.length || now - v[v.length - 1] > 15 * 60e3) hits.delete(k);
  }
  // اگر باز هم بیش از سقف بود: قدیمی‌ترین کلیدها (به ترتیب درج) حذف می‌شوند.
  // (پاک‌سازی کامل نه: آن شمارنده‌ها را یک‌جا صفر می‌کرد و محدودیت را بی‌اثر می‌ساخت.)
  while (hits.size > keep) { const k = hits.keys().next().value; hits.delete(k); }
};
const memHit = (key, max, windowMs) => {
  const now = Date.now();
  const h = (hits.get(key) || []).filter(t => now - t < windowMs);
  hits.set(key, h.concat(now));
  if (hits.size > MEM_KEYS_MAX) pruneHits(now);
  return h.length < max;
};
const rateHit = async (key, max, windowMs) => {
  const now = new Date(), until = new Date(now.getTime() + windowMs + 60e3);
  const doc = await RateLimit.findOneAndUpdate(
    { key, windowStart: { $gt: new Date(now.getTime() - windowMs) } },
    { $inc: { hits: 1 }, $set: { expiresAt: until } },
    { returnDocument: 'after' }
  ) || await RateLimit.findOneAndUpdate(
    { key },
    { $set: { hits: 1, windowStart: now, expiresAt: until } },
    { returnDocument: 'after', upsert: true }
  );
  return doc.hits <= max;
};
// helper مشترک: هر درخواست را در سطل پایدار می‌شمارد؛ اگر دیتابیس نخواست، حافظه
const countHit = async (key, max, windowMs) => {
  try { return await rateHit(key, max, windowMs); } catch { return memHit(key, max, windowMs); }
};
// محدودیت درخواست‌های گران‌قیمت (بازخورد ۸ و تصحیح آزمون ۴۰ و …): پنجره‌ی ثابت در حافظه‌ی پروسه.
// پیش‌تر در MongoDB شمرده می‌شد و هر درخواست یک findOneAndUpdate اضافه می‌خورد (حتی وقتی
// درخواست بعدی ۴۲۹ می‌گرفت). حالا O(1) در حافظه با سقف کلید ثابت — بدون رفت‌وبرگشت دیتابیس.
// این سقف‌ها جدا از سقف کلی API_RPM هستند (بازخورد و تصحیح آزمون سقف خودشان را دارند).
const limit = (max, ms) => {
  const limiter = sec.makeLimiter({ max, windowMs: ms, maxKeys: MEM_KEYS_MAX });
  return (req, res, next) => {
    const r = limiter(req.ip + req.path);
    if (!r.ok) {
      res.set('Retry-After', String(r.retryAfter || Math.ceil(ms / 1000)));
      return res.status(429).json({ error: 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کنید.' });
    }
    next();
  };
};
// سقف کلی: هر IP حداکثر ۳۰۰ درخواست API در دقیقه؛ جلوی اسکریپت‌های سؤال‌پیچ و مصرف بی‌رویه‌ی دیتابیس را می‌گیرد
const API_RPM = Number(process.env.API_RPM) > 0 ? Number(process.env.API_RPM) : 300;   // با API_RPM قابل تنظیم (۰ یا منفی = بی‌سقف)
// این سقف در حافظه‌ی پروسه شمرده می‌شود (makeLimiter)، نه در MongoDB:
// ۱) هر بازدید صفحه چند درخواست API می‌زند (/api/me، /api/faults، /api/parts، /api/counts، /api/syllabus)؛
//    شمارش در دیتابیس یعنی یک findOneAndUpdate اضافه برای هر درخواست، حتی وقتی پاسخ از کش می‌آید (۳۰۴).
// ۲) سقفِ ضدحمله‌ی DoS خودش نباید به دیتابیس وابسته باشد: اگر دیتابیس بخوابد، محدودکننده هم از کار می‌افتد.
// ۳) الگوریتم پنجره‌ی ثابتِ O(1) با سقف کلید ثابت (۵۰۰۰) — رشد حافظه‌ی بی‌مرز ندارد.
const apiLim = sec.makeLimiter({ max: API_RPM > 0 ? API_RPM : 1, windowMs: 60e3, maxKeys: MEM_KEYS_MAX });
app.use('/api', (req, res, next) => {
  if (!(API_RPM > 0)) return next();
  const r = apiLim(req.ip);
  if (!r.ok) {
    res.set('Retry-After', String(r.retryAfter || 60));
    return res.status(429).json({ error: 'درخواست‌های زیاد؛ کمی بعد دوباره امتحان کنید.' });
  }
  next();
});
// بدنه‌ی جیسون: سقف ۲۰۰ کیلوبایت و پاک‌سازی عمیق (حذف کلیدهای خطرناک مثل __proto__ و نویسه‌های کنترلی)
// رد سریع بدنه‌ی بزرگ پیش از پارس کامل (DoS): اگر Content-Length از سقف بیشتر باشد، ۴۱۳ بی‌درنگ
app.use((req, res, next) => {
  if (sec.tooLarge(req, 200 * 1024)) return res.status(413).json({ error: 'حجم درخواست بیش از حد مجاز است.' });
  next();
});
app.use(express.json({ limit: '200kb' }));
// خطای JSON خراب یا بدنه‌ی بزرگ: پاسخ روشن و کد درست (۴۰۰/۴۱۳) به‌جای رسیدن به هندلر عمومی
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'بدنه‌ی JSON نامعتبر است.' });
  next(err);
});
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') req.body = sec.sanitizeBody(req.body);
  next();
});
// فقط تلاش‌های ناموفق شمرده می‌شوند: درخواست نامعتبر (۴۰۰) و تلاش تکراری، سهمیه را مصرف نمی‌کنند
// ورود/ثبت‌نام: فقط ۴۰۱ (رمز/کاربر غلط) شمرده می‌شود؛ ۴۰۰ ورودی نامعتبر و ۴۰۹ تکراری سهمیه را نمی‌خورند.
// سطل هم در MongoDB است تا با ری‌استارت صفر نشود.
const lim = (max, ms) => async (req, res, next) => {
  const k = 'lim:' + req.ip + req.path;
  let n = 0;
  try { const d = await RateLimit.findOne({ key: k }); n = d ? d.hits : 0; } catch { n = (hits.get(k) || []).length; }
  if (n >= max) {
    res.set('Retry-After', String(Math.ceil(ms / 1000)));
    return res.status(429).json({ error: 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کنید.' });
  }
  res.on('finish', () => {
    if (res.statusCode !== 401) return;
    countHit(k, max, ms).catch(() => {});
  });
  next();
};
// ورود/ثبت‌نام: ۱۰ تلاش ناموفق (۴۰۱) در ۱۵ دقیقه؛ تمدید مسیر به lim خودش می‌رسد
app.post('/api/login', lim(10, 15 * 60e3));
app.post('/api/register', lim(10, 15 * 60e3));
// سقف مستقلِ در-حافظه برای ورود/ثبت‌نام: حتی اگر MongoDB در دسترس نباشد، حمله‌ی حدس رمز مهار می‌شود
// (فقط تلاش ناموفق شمرده می‌شود: ۴۰۱ در ورود و ۴۰۹ تکراری در ثبت‌نام، تا استفاده‌ی عادی و آزمون‌های خودکار
//  به سقف نخورند و سهمیه‌ی هر IP فقط با حمله‌ی واقعی پر شود)
const authMemLim = sec.makeLimiter({ max: 30, windowMs: 15 * 60e3 });
app.post(['/api/login', '/api/register'], (req, res, next) => {
  const key = 'authmem:' + req.ip + req.path;
  if (authMemLim.isBlocked && authMemLim.isBlocked(key)) {
    res.set('Retry-After', String(authMemLim.retryAfter(key)));
    return res.status(429).json({ error: 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کنید.' });
  }
  res.on('finish', () => { if (res.statusCode === 401 || res.statusCode === 409) authMemLim(key); });
  next();
});
// /api/health و /healthz: سبک و پرتکرار؛ سقف جدا تا با اسکریپت‌های پایش، سهمیه‌ی API را نخورند
const healthLim = sec.makeLimiter({ max: 120, windowMs: 60e3 });
app.use(['/api/health', '/healthz'], (req, res, next) => {
  const r = healthLim(req.ip);
  if (!r.ok) { res.set('Retry-After', String(r.retryAfter)); return res.status(429).json({ error: 'درخواست‌های زیاد؛ کمی بعد دوباره امتحان کنید.' }); }
  next();
});
app.get('/healthz', (_, res) => { res.set('Cache-Control', 'no-store'); res.type('text/plain; charset=utf-8').send('ok'); });
// همان /healthz با نام API؛ بعضی ابزارها و مانیتورها /api/health را می‌زنند
app.get('/api/health', (_, res) => { res.set('Cache-Control', 'no-store'); res.json({ ok: true, uptime: Math.round(process.uptime()), faults: FAULTS.length, parts: PARTS.length }); });
// فایل‌های ثابت: index.html از اینجا سرو نمی‌شود؛ مسیر «/» و صفحه‌ها با متادیتای سئوی خودشان پایین‌تر سرو می‌شوند
// فایل‌های ثابت: index.html از اینجا سرو نمی‌شود؛ مسیر «/» و صفحه‌ها با متادیتای سئوی خودشان پایین‌تر سرو می‌شوند
// فایل‌های متنی (css/js/json) یک‌بار خوانده و فشرده می‌شوند و از حافظه با gzip می‌روند
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!/\.(css|js|json)$/i.test(req.path)) return next();
  const enc = pickEncoding(String(req.headers['accept-encoding'] || ''));
  if (!enc) return next();
  const fs = require('fs'), path = require('path');
  let decPath; try { decPath = decodeURIComponent(req.path); } catch { return next(); }   // درصدِ ناقص در نشانی: ۴۰۰/۴۰۴، نه ۵۰۰
  const filePath = path.join(__dirname, 'public', decPath);
  if (!filePath.startsWith(path.join(__dirname, 'public'))) return next();
  let st;
  try { st = fs.statSync(filePath); } catch { return next(); }
  if (!st.isFile()) return next();
  const key = filePath, hit = gzCache.get(key);
  let rec = hit && hit.mtime === st.mtimeMs ? hit : null;
  if (!rec) {
    try {
      const buf = fs.readFileSync(filePath);
      // هر دو نسخه (br و gzip) یک‌بار ساخته و در حافظه می‌مانند؛ درخواست بعدی بدون فشرده‌سازی سرو می‌شود
      rec = { buf, gz: zlib.gzipSync(buf, { level: 6 }), br: zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: buf.length } }), mtime: st.mtimeMs };
      if (gzCache.size > 120) gzCache.clear();
      gzCache.set(key, rec);
    } catch { return next(); }
  }
  // js/css: همیشه با سرور دوباره چک می‌شود (must-revalidate) تا بعد از هر تغییر کد، کاربر نسخه‌ی کهنه نبیند
  res.set('Cache-Control', 'no-cache');
  res.set('Content-Type', /\.css$/i.test(req.path) ? 'text/css; charset=utf-8' : /\.json$/i.test(req.path) ? 'application/json; charset=utf-8' : 'application/javascript; charset=utf-8');
  const body = enc === 'br' ? rec.br : rec.gz;
  res.set('Content-Encoding', enc);
  res.set('Vary', 'Accept-Encoding');
  res.set('ETag', 'W/"' + body.length.toString(16) + '-' + Math.round(st.mtimeMs).toString(16) + '"');
  if (req.method === 'HEAD') return res.end();
  // مستقیم به res.end می‌نویسیم (نه res.send) چون send روی بدنه‌ی از قبل فشرده‌شده دوباره فشرده‌سازی می‌کند
  res.end(body);
});
app.use(express.static('public', {
  index: false,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html')) { res.set('Cache-Control', 'no-cache'); return; }
    // فونت‌ها و آیکن‌ها سال‌ها ثابت‌اند: کش طولانی تا برگشت بازدیدکننده‌ی بعدی بدون دانلود دوباره باشد
    if (/\.(woff2|png|ico|svg)$/i.test(filePath)) { res.set('Cache-Control', 'public, max-age=31536000, immutable'); return; }
    // کد و استایل و داده‌ی آکادمی با هر انتشار عوض می‌شود؛ ETag می‌آید و مرورگر نسخه‌ی تازه را می‌گیرد
    if (/\.(css|js|json)$/i.test(filePath)) res.set('Cache-Control', 'no-cache');
  }
}));

// ---- قطعات الکترونیکی (بخش آموزش قطعات) ----
const PARTS = require('fs').readdirSync(require('path').join(__dirname, 'content/parts')).filter(f => /^parts\d+\.js$/.test(f)).sort().flatMap(f => require('./content/parts/' + f));
// داده‌های ثابت (قطعه‌ها و درس‌ها) با ETag: مرورگر بار دوم بدنه را نمی‌گیرد و ۳۰۴ می‌گیرد
// ETag با کش: برای /api/faults (۹۷۰KB) و /api/parts هر درخواست قبلاً دوباره JSON.stringify و sha1 می‌شد
// (~۹ms هر بار). حالا نتیجه بر اساس شیء (WeakMap) نگه داشته می‌شود و فقط یک‌بار محاسبه می‌شود.
const etagCache = new WeakMap();
const etagOf = obj => {
  if (obj && typeof obj === 'object') {
    const hit = etagCache.get(obj);
    if (hit) return hit;
    const tag = '"' + crypto.createHash('sha1').update(JSON.stringify(obj)).digest('hex').slice(0, 16) + '"';
    etagCache.set(obj, tag);
    return tag;
  }
  return '"' + crypto.createHash('sha1').update(JSON.stringify(obj)).digest('hex').slice(0, 16) + '"';
};
const sendCached = (req, res, obj) => {
  const tag = etagOf(obj);
  res.set('ETag', tag);
  res.set('Cache-Control', 'public, max-age=300');
  if (String(req.headers['if-none-match'] || '') === tag) return res.status(304).end();
  res.json(obj);
};
// فهرست درس‌ها به تفکیک مسیر یک‌بار ساخته و کش می‌شود (فیلتر ۹۷۰KB روی هر درخواست لازم نیست)
const trackListCache = new Map();
const FAULTS_BY_TRACK = t => {
  if (!trackListCache.has(t)) trackListCache.set(t, FAULTS.filter(f => trackOf(f) === t));
  return trackListCache.get(t);
};
app.get('/api/parts', limit(120, 60e3), (req, res) => sendCached(req, res, PARTS));
// درس‌های خطایابی: faults.js (پایه) + faults2.js (رفع عیب بوردها)
// درس‌های خطایابی: همه‌ی فایل‌های content/parts/faults*.js خودکار بارگذاری می‌شوند
// (قبلاً هر فایل دستی require می‌شد و افزودن فایل تازه یادآوری دستی لازم داشت)
const FAULTS = (() => {
  const dir = require('path').join(__dirname, 'content/parts');
  // همه‌ی فایل‌های درس خودکار خوانده می‌شوند (افزودن فایل تازه یادآوری دستی لازم ندارد).
  // faults.js خودش FAULTS2 و FAULTS3 را هم صادر می‌کند؛ آن دو فایل جداگانه خوانده نمی‌شوند تا درس‌ها تکراری نشوند.
  const files = require('fs').readdirSync(dir)
    .filter(f => /^faults\d*\.js$/.test(f) && f !== 'faults2.js' && f !== 'faults3.js')
    .sort((x, y) => (parseInt(x.replace(/\D/g, ''), 10) || 1) - (parseInt(y.replace(/\D/g, ''), 10) || 1));
  const all = [];
  for (const f of files) {
    try {
      const m = require('./content/parts/' + f);
      // FAULTS_ALL فهرست تجمیعی همان فایل است و نباید دوباره اضافه شود
      for (const k of Object.keys(m)) if (Array.isArray(m[k]) && k !== 'FAULTS_ALL') all.push(...m[k]);
    } catch (e) { console.error('فایل درس بارگذاری نشد:', f, e.message); }
  }
  // سطح هر درس (مبتدی/متوسط/پیشرفته) از content/levels.js
  let lv = {};
  try { lv = require('./content/levels').LEVELS || {}; } catch { lv = {}; }
  // «به زبان ساده» از content/simple*.js
  let sp = {};
  for (const n of ['simple1', 'simple2', 'simple3', 'simple4', 'simple5', 'simple6', 'simple7', 'simple8', 'simple9']) {
    try { Object.assign(sp, require('./content/' + n)['SIMPLE' + n.slice(-1)] || {}); } catch {}
  }
  return all.map(f => ({ ...f, level: lv[f.id] || 'i', simple: sp[f.id] || '' }));
})();
// خلاصه‌ی مسیرها: همان cats.js، تا سمت سرور هم فیلتر «مسیر» درست کار کند
const TRACK_META = (() => {
  try {
    const src = require('fs').readFileSync(require('path').join(__dirname, 'public/js/cats.js'), 'utf8');
    const w = {};
    const m = /const TRACK_OF_METER = \{([\s\S]*?)\n\};/.exec(src);
    if (m) [...m[1].matchAll(/([a-z]+)\s*:\s*'([a-z]+)'/g)].forEach(x => { w[x[1]] = x[2]; });
    const b = /const BOARD_IDS = \[([\s\S]*?)\];/.exec(src);
    const board = b ? [...b[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]) : [];
    const r = /const REPAIR_IDS = \[([\s\S]*?)\];/.exec(src);
    const repair = r ? [...r[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]) : [];
    const tr = /const TRACKS = \[([\s\S]*?)\n\];/.exec(src);
    const tracks = tr ? [...tr[1].matchAll(/id:\s*'([a-z0-9-]+)'/g)].map(x => x[1]) : [];
    return { w, board, repair, tracks };
  } catch { return { w: {}, board: [], repair: [], tracks: [] }; }
})();
const trackOf = f => (TRACK_META.repair.includes(f.id) ? 'repair' : TRACK_META.board.includes(f.id) ? 'board' : (TRACK_META.w[f.meter] || 'core'));

// ---- سئو: متادیتا، sitemap، robots و پیش‌رندر برای خزنده‌ها ----
// نام و توضیح مسیرها از همان TRACKS در cats.js خوانده می‌شود تا با صفحه‌ی کاربر یکی باشد
const TRACK_INFO = (() => {
  try {
    const src = require('fs').readFileSync(require('path').join(__dirname, 'public/js/cats.js'), 'utf8');
    const m = /const TRACKS = \[([\s\S]*?)\n\];/.exec(src);
    const list = [...m[1].matchAll(/\{\s*id:\s*'([a-z0-9-]+)',\s*t:\s*'([^']*)',\s*icon:\s*'([^']*)',\s*desc:\s*'([^']*)'/g)]
      .map(x => ({ id: x[1], t: x[2], icon: x[3], desc: x[4] }));
    return list.length ? list : TRACK_META.tracks.map(id => ({ id, t: id, icon: '', desc: '' }));
  } catch { return TRACK_META.tracks.map(id => ({ id, t: id, icon: '', desc: '' })); }
})();
const PART_CATS = [
  { id: 'r', t: 'مقاومت' }, { id: 'k', t: 'خازن' }, { id: 'l', t: 'سلف / فریت' }, { id: 'd', t: 'دیود / LED' },
  { id: 't', t: 'ترانزیستور / ماسفت' }, { id: 'u', t: 'آی‌سی / میکرو' }, { id: 'm', t: 'ماژول / کانکتور' },
  { id: 'q', t: 'کریستال' }, { id: 'b', t: 'ترانس / مگجک' }, { id: 'f', t: 'فیوز' }, { id: 'y', t: 'رله / کویل' }
];
const LEVEL_INFO = (() => { try { return require('./content/levels').LEVEL_INFO || {}; } catch { return {}; } })();
// تاریخ آخرین تغییر هر درس/قطعه از mtime فایل محتوایش؛ lastmod واقعی برای sitemap
// (قبلاً همه‌ی ۹۴۸ آدرس «امروز» را می‌گرفتند و بی‌اعتبار بود)
const CONTENT_DATES = (() => {
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'content/parts'), out = {};
  // قطعه‌ها: partsN.js آرایه‌ی خالص‌اند (پیش‌تر Array.isArray(m) رد می‌شد و هیچ قطعه‌ای تاریخ نمی‌گرفت)
  try {
    for (const f of fs.readdirSync(dir).filter(x => /^parts\d+\.js$/.test(x))) {
      const d = fs.statSync(path.join(dir, f)).mtime.toISOString().slice(0, 10);
      const arr = require('./content/parts/' + f);
      if (Array.isArray(arr)) for (const x of arr) if (x && x.en) out['p:' + x.en] = d;
    }
  } catch { /* بی‌اثر: sitemap به امروز برمی‌گردد */ }
  // درس‌ها: faults*.js شیء با آرایه‌های FAULTS… هستند؛ faults2/3 در faults.js تکرار شده‌اند
  try {
    const files = fs.readdirSync(dir).filter(f => /^faults\d*\.js$/.test(f) && f !== 'faults2.js' && f !== 'faults3.js');
    for (const f of files) {
      const d = fs.statSync(path.join(dir, f)).mtime.toISOString().slice(0, 10);
      const m = require('./content/parts/' + f);
      for (const k of Object.keys(m)) {
        if (k === 'FAULTS_ALL' || !Array.isArray(m[k])) continue;
        for (const x of m[k]) if (x && x.id && !out['f:' + x.id]) out['f:' + x.id] = d;
      }
    }
  } catch { /* بی‌اثر */ }
  return out;
})();
// فهرست سبک پروژه‌های IoT (فقط شناسه/عنوان/توضیح) برای متای صفحه‌ها و sitemap
const IOT_META = (() => {
  try {
    // همان ماژول در sandbox اجرا می‌شود تا فیلدهای کامل (گام‌ها، ماژول‌ها، سورس) برای پیش‌رندر خزنده در دست باشد
    const vm = require('vm');
    const src = require('fs').readFileSync(require('path').join(__dirname, 'public/js/iot.js'), 'utf8');
    if (!/^const IOT_PROJECTS = \[/m.test(src)) return [];
    const noop = () => ({ style: {}, setAttribute() {}, select() {}, appendChild() {}, addEventListener() {} });
    const sandbox = {
      console,
      document: { createElement: noop, body: { appendChild() {}, removeChild() {} }, execCommand: () => true, querySelector: () => null, querySelectorAll: () => [] },
      app: { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] },
      navigator: {}, window: {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }
    };
    vm.createContext(sandbox);
    vm.runInContext(src + ';globalThis.__IOT = IOT_PROJECTS;', sandbox, { timeout: 4000 });
    const list = sandbox.__IOT;
    if (!Array.isArray(list)) return [];
    return list.map(p => ({ id: p.id, t: p.t, desc: p.desc || '', board: p.board || '', level: p.level || '', time: p.time || '', modules: p.modules || [], steps: p.steps || [], code: p.code || '' }));
  } catch { return []; }
})();
// تاریخ آخرین تغییر پروژه‌های IoT (lastmod واقعی sitemap): از mtime فایل‌های داده‌ی پروژه‌ها
const IOT_DATES = (() => {
  const out = {};
  try {
    const fs = require('fs'), path = require('path');
    const d = fs.statSync(path.join(__dirname, 'public/js/iot.js')).mtime.toISOString().slice(0, 10);
    for (const p of IOT_META) out['i:' + p.id] = d;
    // بخش‌های تازه (scripts/iot-extra-N.js) تاریخ خودشان را دارند
    const dir = path.join(__dirname, 'scripts');
    for (const f of fs.readdirSync(dir).filter(x => /^iot-extra-\d+\.js$/.test(x))) {
      const fd = fs.statSync(path.join(dir, f)).mtime.toISOString().slice(0, 10);
      try {
        const list = require('./scripts/' + f);
        if (Array.isArray(list)) list.forEach(p => { if (p && p.id) out['i:' + p.id] = fd; });
      } catch { /* بی‌اثر */ }
    }
  } catch { /* بی‌اثر: به امروز برمی‌گردد */ }
  return out;
})();
const SEO = seoLib.createSeo({
  faults: FAULTS, parts: PARTS, partCats: PART_CATS, levels: LEVEL_INFO, dates: Object.assign({}, CONTENT_DATES, IOT_DATES),
  tracks: { w: TRACK_META.w, board: TRACK_META.board, repair: TRACK_META.repair, meta: TRACK_INFO },
  iotProjects: IOT_META
});
// فقط خزنده‌های موتور جستجو محتوای پیش‌رندر را می‌گیرند؛ کاربر مرورگر همان اپ را می‌بیند
const CRAWLER_RE = /(googlebot|bingbot|yandexbot|duckduckbot|baiduspider|applebot|slurp|yeti|sogou|exabot|seznambot|petalbot|gptbot|oai-searchbot|claudebot|perplexitybot|twitterbot|facebookexternalhit|linkedinbot|slackbot|telegrambot|discordbot|whatsapp|embedly|pinterestbot|redditbot|skypeuripreview|vkshare|w3c_validator|lighthouse|pagespeed)/i;
const isCrawler = req => CRAWLER_RE.test(String(req.get('user-agent') || '')) || (req.query && req.query._escaped_fragment_ !== undefined);
// صفحه‌ی یک قطعه: نام قطعه می‌تواند «/» داشته باشد (مثل «AC/DC»)، پس مسیر را از روی خود نشانی رمزگشایی می‌کنیم
// (چهارمسیر /parts/:en با «/» تکه‌تکه می‌شود و قطعه را پیدا نمی‌کند)
const partPathOf = req => { const m = /^\/parts\/(.+)$/.exec(req.path); if (!m) return null; try { return '/parts/' + encodeURIComponent(decodeURIComponent(m[1])); } catch { return '/parts/' + encodeURIComponent(m[1]); } };
// مبنای دامنه برای sitemap/robots: SITE_URL اگر تنظیم باشد، وگرنه همان دامنه‌ای که درخواست به آن آمده
// (تا نقشه‌ی سایت و robots.txt نشانی نسبی ندهند که موتور جستجو نادیده می‌گیرد)
const originOf = req => {
  if (SEO.BASE) return SEO.BASE;
  const host = String(req.get('host') || '').trim();
  if (!host) return '';
  const proto = String(req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
  return proto + '://' + host;
};
app.get('/robots.txt', (req, res) => { res.type('text/plain; charset=utf-8'); res.send(SEO.robots(originOf(req))); });
// sitemap برای ۱۵۰۰ نشانی روی هر درخواست ساخته می‌شد؛ حالا به ازای هر مبنای دامنه ۵ دقیقه کش می‌شود
// (مبنای دامنه بخشی از کلید است تا چند دامنه/پورت نشانی درست خودشان را بگیرند)
const sitemapCache = new Map();
app.get('/sitemap.xml', (req, res) => {
  const base = originOf(req), now = Date.now();
  let hit = sitemapCache.get(base);
  if (!hit || now - hit.at > 300e3) { hit = { at: now, xml: SEO.sitemap(base) }; sitemapCache.set(base, hit); if (sitemapCache.size > 8) sitemapCache.delete(sitemapCache.keys().next().value); }
  res.type('application/xml; charset=utf-8').set('Cache-Control', 'public, max-age=300').send(hit.xml);
});
app.get(['/favicon.ico', '/apple-touch-icon.png'], (_, res) => res.sendFile(require('path').join(__dirname, 'public/icon-192.png')));
// فایل‌های سئوی کمکی: فهرست پروژه‌های IoT به‌صورت JSON (ساده برای خزنده‌ها و ابزارها) و
// نقشه‌ی سایت بخش‌ها (sitemap-index) که هر بخش را جدا معرفی می‌کند تا خزنده‌ها راحت‌تر بخوانند
app.get('/iot.json', (req, res) => {
  res.type('application/json; charset=utf-8').set('Cache-Control', 'public, max-age=3600');
  res.send(JSON.stringify({
    site: 'آکادمی الکترونیک', count: IOT_META.length, url: originOf(req) + '/iot',
    projects: IOT_META.map(p => ({ id: p.id, title: p.t, board: p.board, level: p.level, time: p.time, url: originOf(req) + '/iot/' + p.id, desc: p.desc, tags: (IOT_TAGS.iotTags || (() => []))(p) }))
  }));
});
// sitemap-index: نقشه‌ی سایت اصلی + نقشه‌ی سایت پروژه‌های IoT (اگر حجم سایت بزرگ شد، خزنده‌ها هر دو را می‌بینند)
app.get('/sitemap-index.xml', (req, res) => {
  const base = originOf(req);
  res.type('application/xml; charset=utf-8').set('Cache-Control', 'public, max-age=3600');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${base}/sitemap.xml</loc></sitemap>\n</sitemapindex>\n`);
});
// مسیر با حروف بزرگ (/FAULTS، /Parts): ۳۰۱ به شکل کوچک، تا لینک‌های دستی و موتور جستجو به ۴۰۴ نخورند
app.get(/^\/[A-Za-z][A-Za-z0-9/ %-]*$/, (req, res, next) => {
  // مسیرهای API هرگز ریدایرکت نمی‌شوند؛ نام قطعه در /api/parts/:en هم حساس به بزرگی است
  if (req.path.startsWith('/api/')) return next();
  // فقط بخش نامِ صفحه کوچک می‌شود؛ نام قطعه (بخش دوم /parts/:en) حساس به بزرگی است و باید دست‌نخورده بماند
  const p = req.path;
  if (p === p.toLowerCase()) return next();
  const m = /^\/parts\/([^/]+)$/i.exec(p);
  const low = m ? '/parts/' + m[1] : p.toLowerCase();
  if (low === p) return next();
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  res.redirect(301, low + q);
});
// نشانی با درصدِ ناقص (مثل /faults/%e0%a4%a): express در decode_param خطای ۴۰۰ می‌دهد ولی
// هندلر خطای پایانی آن را ۵۰۰ برمی‌گرداند. اینجا زودتر پاسخ درست (۴۰۰) را می‌دهیم.
app.use((req, res, next) => {
  if (/%(?![0-9a-fA-F]{2})/.test(req.path)) return res.status(400).set('Cache-Control', 'no-cache').type('html').send('<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>درخواست نامعتبر · آکادمی الکترونیک</title><meta name="robots" content="noindex"></head><body><main id="app"><h1>۴۰۰</h1><p>نشانی درخواست نامعتبر است. <a href="/">بازگشت به خانه</a></p></main></body></html>');
  next();
});
// هر مسیر صفحه (مسیرهای بدون هش): برای خزنده پیش‌رندر، برای کاربر همان index.html با اسکریپت‌های اپ
app.get(['/', '/faults', '/faults/:id', '/parts', '/parts/:en', '/track/:id', '/exam', '/repair', '/about', '/upsmap', '/iot', '/iot/:id', '/board', '/bench', '/project', '/profile', '/login', '/cert', '/admin'], (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const p = partPathOf(req) || SEO.normalize(req.path);
  const m = SEO.metaFor(p);
  if (!m) return next();   // مسیر ناشناخته: ادامه به فایل‌های ثابت/۴۰۴
  if (isCrawler(req)) {
    const html = SEO.renderPage(p, originOf(req));
    if (html) { res.set('Cache-Control', 'public, max-age=300'); res.type('html').send(html); return; }
  }
  // کاربر عادی: همان index.html (با متاتگ‌های درست همین مسیر تا قبل از اجرای اسکریپت هم درست باشد)
  res.set('Cache-Control', 'no-cache');
  const shell = SEO.renderShell(p, originOf(req));
  if (shell) return res.type('html').send(shell);
  res.sendFile(require('path').join(__dirname, 'public/index.html'));
});
app.get('/api/faults/summary', (req, res) => {
  const by = {};
  FAULTS.forEach(f => { const k = trackOf(f); by[k] = (by[k] || 0) + 1; });
  sendCached(req, res, { total: FAULTS.length, tracks: by });
});
app.get('/api/faults', limit(120, 60e3), (req, res) => {
  const t = String(req.query.track || '').trim();
  if (!t || t === 'all') return sendCached(req, res, FAULTS);
  if (!TRACK_META.tracks.includes(t)) return res.status(400).json({ error: 'مسیر نامعتبر' });
  sendCached(req, res, FAULTS_BY_TRACK(t));
});
app.get('/api/faults/:id', (req, res) => {
  const f = FAULTS.find(x => x.id === req.params.id);
  f ? res.json(f) : res.status(404).json({ error: 'درس پیدا نشد' });
});
app.get('/api/parts/:en', (req, res) => {
  const en = String(req.params.en || '').trim();
  if (!en || en.length > 120) return res.status(400).json({ error: 'نام قطعه نامعتبر' });
  const p = PARTS.find(x => x.en === en);
  p ? res.json(p) : res.status(404).json({ error: 'قطعه پیدا نشد' });
});

// ---- حساب کاربری و امتیاز ----
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
// توکن ورود ۳۰ روز اعتبار دارد (توکن‌های قدیمی بدون تاریخ تا ورود بعدی معتبر می‌مانند)
const TOKEN_TTL = (Number(process.env.TOKEN_DAYS) > 0 ? Number(process.env.TOKEN_DAYS) : 30) * 86400e3;   // با TOKEN_DAYS قابل تنظیم (روز → میلی‌ثانیه)
// توکن خام هرگز در دیتابیس ذخیره نمی‌شود؛ فقط sha256 آن. توکن‌های قدیمیِ خام هم پذیرفته می‌شوند تا کاربران فعلی بیرون نیفتند
const tokenHash = tk => crypto.createHash('sha256').update(String(tk)).digest('hex');
const userByToken = async tk => {
  if (!tk) return null;
  const u = await User.findOne({ $or: [{ token: tokenHash(tk) }, { token: tk }] });
  return !u || (u.tokenAt && Date.now() - u.tokenAt > TOKEN_TTL) ? null : u;
};
const auth = async (req, res, next) => {
  const t = (req.headers.authorization || '').slice(7);
  const u = await userByToken(t);
  u ? ((req.user = u), next()) : res.status(401).json({ error: 'ابتدا وارد شوید.' });
};
const day = (ms = Date.now()) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Asia/Tehran' });
// روزهای پیاپی فعالیت (به وقت تهران)
// فقط همان یک فیلد را اتمیک می‌نویسد؛ u.save() کل سند بارگذاری‌شده را می‌نوشت و نتیجه‌ی
// updateOne های اتمیکِ درخواست‌های همزمان را بازنویسی می‌کرد (ستاره/آزمون گم می‌شد)
const touch = async u => {
  const a = u.activity || {}, today = day();
  if (a.last === today) return;
  const activity = { last: today, streak: a.last === day(Date.now() - 864e5) ? (a.streak || 0) + 1 : 1 };
  u.activity = activity;
  await User.updateOne({ _id: u._id }, { $set: { activity } });
};
const isAdmin = u => !!process.env.ADMIN_USER && u.username === process.env.ADMIN_USER;
const session = async u => {
  const raw = crypto.randomBytes(24).toString('hex');
  u.token = tokenHash(raw); u.tokenAt = new Date(); await u.save();
  return { token: raw, username: u.username };
};

// رمزهای ضعیف رایج را رد می‌کند؛ حداقل ۸ نویسه و نه فقط عدد یا حرف تکراری
const WEAK_PW = new Set(['12345678', 'password', 'qwerty123', '11111111', '00000000', 'abcd1234', 'admin123', '123456789', 'password1']);
const pwProblem = pw => {
  if (typeof pw !== 'string') return 'رمز عبور نامعتبر است.';
  if (pw.length < 8) return 'رمز عبور حداقل ۸ نویسه باشد.';
  if (pw.length > 200) return 'رمز عبور بیش از حد بلند است.';
  if (WEAK_PW.has(pw.toLowerCase())) return 'این رمز عبور خیلی رایج است؛ رمز دیگری انتخاب کنید.';
  if (/^(.)\1+$/.test(pw)) return 'رمز عبور نباید فقط یک نویسه‌ی تکراری باشد.';
  if (/^\d+$/.test(pw)) return 'رمز عبور نباید فقط عدد باشد.';
  return null;
};
app.post('/api/register', async (req, res) => {
  const { username = '', password = '' } = req.body;
  if (typeof username !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'ورودی نامعتبر' });
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return res.status(400).json({ error: 'نام کاربری ۳ تا ۲۰ حرف انگلیسی، عدد یا _ باشد.' });
  const pwErr = pwProblem(password);
  if (pwErr) return res.status(400).json({ error: pwErr });
  try {
    const salt = crypto.randomBytes(16).toString('hex');
    res.json(await session(await User.create({ username, salt, hash: hashPw(password, salt) })));
  } catch (e) { res.status(e.code === 11000 ? 409 : 500).json({ error: e.code === 11000 ? 'این نام کاربری قبلاً گرفته شده.' : 'خطای سرور' }); }
});
app.post('/api/login', async (req, res) => {
  const u = await User.findOne({ username: String(req.body.username || '') });
  // timingSafeEqual با طول‌های نابرابر استثنا می‌دهد و پاسخ را ۵۰۰ می‌کرد؛ اول طول‌ها را برابر می‌کنیم
  const a = u ? Buffer.from(String(u.hash || ''), 'hex') : null;
  const b = u ? Buffer.from(hashPw(String(req.body.password || ''), u.salt), 'hex') : null;
  const ok = !!(u && a && b && a.length === b.length && crypto.timingSafeEqual(a, b));
  ok ? res.json(await session(u)) : res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
});
app.get('/api/me', auth, (req, res) => { res.set('Cache-Control', 'no-store'); res.json({ username: req.user.username, stars: req.user.stars, isAdmin: isAdmin(req.user), exam: req.user.exam, wrongCount: (req.user.wrong || []).length, done: req.user.done, activity: req.user.activity }); });
// ثبت امتیاز درس‌های رفع عیب بورد: فقط درس‌های واقعی، ۱ تا ۳ ستاره
app.post('/api/score', auth, async (req, res) => {
  const { slug, stars } = req.body, n = Number(stars);
  if (typeof slug !== 'string' || !(n >= 1 && n <= 3)) return res.status(400).json({ error: 'امتیاز نامعتبر' });
  if (!FAULTS.some(f => f.id === slug)) return res.status(400).json({ error: 'درس نامعتبر' });
  await User.updateOne({ _id: req.user._id }, { $max: { ['stars.' + slug]: n }, $addToSet: { done: slug } });   // اتمیک، و فقط بهترین نتیجه می‌ماند
  await touch(req.user); res.json({ ok: true, stars: n });
});
app.get('/api/leaderboard', limit(60, 60e3), async (req, res) => {
  const us = await User.find({}, 'username stars');
  const rows = us.map(u => ({ username: u.username, total: Object.values(u.stars || {}).reduce((a, b) => a + b, 0), missions: Object.keys(u.stars || {}).length }))
    .filter(u => u.total).sort((a, b) => b.total - a.total);
  // حساب‌های آزمایشی (smoke_*، chk_*، cert_*، dbg_*، test_*) در جدول عمومی دیده نمی‌شوند
  // تا ردیف‌های واقعی پشت آن‌ها گم نشوند؛ خودِ صاحب حساب با توکن، ردیفش را می‌بیند.
  const isTest = n => /^(smoke_|chk_|cert_|dbg_|test_)/.test(n);
  const real = rows.filter(u => !isTest(u.username));
  // ردیف کاربری که توکن فرستاده همیشه در جدول هست (حتی اگر آزمایشی باشد)
  let meName = null;
  try { const u = await userByToken((req.headers.authorization || '').slice(7)); meName = u ? u.username : null; } catch { meName = null; }
  const me = meName ? rows.filter(u => u.username === meName) : [];
  const list = real.slice(0, 50);
  // کاربرِ صاحب توکن اگر در ۵۰ نفر اول است دوباره اضافه نمی‌شود (قبلاً دوبار می‌آمد)
  const self = me.filter(x => !list.some(y => y.username === x.username));
  res.json(self.concat(list).slice(0, 60));
});

// ---- بازخورد کاربران ----
app.post('/api/feedback', limit(8, 15 * 60e3), async (req, res) => {
  const { kind, ref, text } = req.body;
  if (!['fault', 'part', 'question', 'other', 'lesson', 'mission'].includes(kind) || typeof text !== 'string' || text.trim().length < 3 || text.length > 600)
    return res.status(400).json({ error: 'متن بازخورد باید ۳ تا ۶۰۰ نویسه باشد.' });
  const tk = (req.headers.authorization || '').slice(7), u = await userByToken(tk);
  await Feedback.create({ kind, ref: String(ref || '').slice(0, 120), text: text.trim(), user: u ? u.username : '' });
  res.json({ ok: true });
});

// ---- سرفصل‌های دوره (قابل ویرایش از پنل مدیریت؛ در نبود آن، نسخه‌ی پیش‌فرض سایت نشان داده می‌شود) ----
// سرفصل‌ها از دیتابیس می‌آید ولی کم عوض می‌شود؛ ۳۰ ثانیه در حافظه کش می‌شود تا هر بازدید
// یک کوئری MongoDB نخورد (و حمله‌ی پرسش‌گر به دیتابیس نرسد).
let sylCache = { at: 0, value: null, failed: false };
app.get('/api/syllabus', limit(120, 60e3), async (req, res) => {
  if (Date.now() - sylCache.at < 30e3) return sendCached(req, res, { value: sylCache.value });
  // خطای دیتابیس: سرفصل قابلیت جانبی است، پس ۵۰۳ نه — آخرین نسخه‌ی کش‌شده برمی‌گردد.
  // failed یادش می‌ماند تا وقتی دیتابیس برگشت، فوراً دوباره تلاش شود (نه ۳۰ ثانیه صبر با نسخه‌ی کهنه).
  try {
    const d = await Setting.findOne({ key: 'syllabus' });
    sylCache = { at: Date.now(), value: d ? d.value : null, failed: false };
  } catch { sylCache = { at: 0, value: sylCache.value, failed: true }; }
  sendCached(req, res, { value: sylCache.value });
});
// شمارش برای صفحه‌ی «درباره‌ی پروژه» (بدون افشای سؤال‌ها)
// شمارش سؤال‌ها هم روی هر درخواست کوئری می‌خورد؛ ۳۰ ثانیه کش می‌شود (عدد کم عوض می‌شود)
let cntCache = { at: 0, questions: null };
app.get('/api/counts', limit(120, 60e3), async (req, res) => {
  if (cntCache.questions === null || Date.now() - cntCache.at > 30e3) {
    try { cntCache = { at: Date.now(), questions: await Question.countDocuments() }; } catch { cntCache = { at: Date.now(), questions: cntCache.questions }; }
  }
  const out = { faults: FAULTS.length, parts: PARTS.length };
  if (cntCache.questions !== null) out.questions = cntCache.questions;
  // کش کوتاه + ETag: بازدید دوم ۳۰۴ می‌گیرد (هم‌خانه و هم /about این را صدا می‌زنند)
  sendCached(req, res, out);
});
const SYL_ST = ['full', 'part', 'none'];
async function validateSyllabus(v) {
  if (!Array.isArray(v) || !v.length || v.length > 30) return 'سرفصل‌ها باید آرایه‌ای از ۱ تا ۳۰ بخش باشد.';
  const ids = new Set();
  for (const m of v) {
    if (!m || typeof m.t !== 'string' || !m.t.trim() || m.t.length > 80 || !Array.isArray(m.items) || !m.items.length || m.items.length > 30) return 'هر بخش به عنوان (t) و فهرست items نیاز دارد.';
    for (const i of m.items) {
      if (!i || typeof i.n !== 'string' || !i.n.trim() || i.n.length > 120 || !SYL_ST.includes(i.s)) return `موضوع «${i && i.n}»: n یا s (full، part یا none) نامعتبر است.`;
      if (i.l !== undefined && (!Array.isArray(i.l) || i.l.some(x => typeof x !== 'string'))) return `موضوع «${i.n}»: l باید آرایه‌ای از شناسه‌ی درس‌ها باشد.`;
      (i.l || []).forEach(x => ids.add(x));
    }
  }
  const miss = [...ids].filter(x => !FAULTS.some(f => f.id === x));
  return miss.length ? 'درس ناموجود: ' + miss.join('، ') : null;
}

// ---- پنل مدیریت (فقط ADMIN_USER) ----
app.use('/api/admin', auth, (req, res, next) => isAdmin(req.user) ? next() : res.status(403).json({ error: 'دسترسی مدیر لازم است.' }));
app.get('/api/admin/questions', async (_, res) => res.json(await Question.find().sort('-_id')));
app.post('/api/admin/questions', async (req, res) => {
  const { topic, q, options, answer, why = '' } = req.body;
  if (!topic || !q || !Array.isArray(options) || options.length < 2 || !(answer >= 0 && answer < options.length))
    return res.status(400).json({ error: 'سؤال ناقص است: موضوع، متن، حداقل دو گزینه و پاسخ درست لازم است.' });
  res.json(await Question.create({ topic, q, options, answer, why, track: EXAM_ALL.includes(req.body.track) ? req.body.track : undefined }));
});
app.delete('/api/admin/questions/:id', async (req, res) => { await Question.deleteOne({ _id: req.params.id }).catch(() => {}); res.json({ ok: true }); });

app.get('/api/admin/feedback', async (_, res) => res.json(await Feedback.find().sort('-createdAt').limit(100)));
app.delete('/api/admin/feedback/:id', async (req, res) => { await Feedback.deleteOne({ _id: req.params.id }).catch(() => {}); res.json({ ok: true }); });
async function computeStats() {
  const [qs, us] = await Promise.all([Question.find({ asked: { $gte: 3 } }), User.find({}, 'stars')]);
  const ms = FAULTS.map(f => ({ slug: f.id, title: f.fa, icon: f.icon || '🧰' }));
  const hard = qs.map(q => ({ q: q.q, topic: q.topic, asked: q.asked, rate: Math.round(q.wrongCount / q.asked * 100) })).sort((a, b) => b.rate - a.rate).slice(0, 10);
  const missions = ms.map(m => {
    const v = us.map(u => (u.stars || {})[m.slug]).filter(Boolean);
    return { title: m.title, icon: m.icon, finished: v.length, avg: v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : 0 };
  }).sort((a, b) => a.finished - b.finished);
  return { users: us.length, hard, missions };
}
app.get('/api/admin/stats', async (_, res) => res.json(await computeStats()));

// خلاصه‌ی هفتگی: پیش‌نمایش و ارسال دستی از پنل مدیریت، و ارسال خودکار هفتگی در صورت تنظیم SMTP
async function makeDigest() {
  const last = await Setting.findOne({ key: 'digestLast' });
  const since = last ? new Date(last.value) : new Date(Date.now() - 7 * 864e5);
  const [fb, st] = await Promise.all([Feedback.find({ createdAt: { $gt: since } }).sort('-createdAt').limit(50), computeStats()]);
  return digestLib.buildDigest({ since, feedback: fb.map(f => f.toObject()), hard: st.hard, missions: st.missions, users: st.users });
}
const markDigestSent = () => Setting.findOneAndUpdate({ key: 'digestLast' }, { $set: { value: new Date().toISOString() } }, { upsert: true });
app.post('/api/admin/digest', async (req, res) => {
  const d = await makeDigest();
  let sent = false, error;
  if (req.body.send) {
    if (!mail.configured()) return res.status(400).json({ error: 'ایمیل تنظیم نشده است (SMTP_URL و DIGEST_TO).' });
    try { await mail.send(d.subject, d.text); await markDigestSent(); sent = true; } catch (e) { error = e.message; }
  }
  res.json({ subject: d.subject, text: d.text, configured: mail.configured(), sent, error });
});


app.get('/api/admin/syllabus', async (_, res) => { const d = await Setting.findOne({ key: 'syllabus' }); res.json({ value: d ? d.value : null }); });
app.put('/api/admin/syllabus', async (req, res) => {
  const err = await validateSyllabus(req.body.value);
  if (err) return res.status(400).json({ error: err });
  const clean = req.body.value.map(m => ({ t: m.t.trim(), icon: typeof m.icon === 'string' ? m.icon.slice(0, 8) : '', items: m.items.map(i => ({ n: i.n.trim(), s: i.s, l: i.l || [] })) }));
  await Setting.findOneAndUpdate({ key: 'syllabus' }, { $set: { value: clean } }, { upsert: true });
  res.json({ ok: true });
});
app.delete('/api/admin/syllabus', async (_, res) => { await Setting.deleteOne({ key: 'syllabus' }); res.json({ ok: true }); });

// ---- آزمون ----
// بانک سؤال آزمون از محتوای آکادمی ساخته می‌شود: سؤال‌های کوتاه درس‌های رفع عیب + پرسش‌های قطعه‌ها
const EXAM_BANK = (() => {
  const out = [];
  FAULTS.forEach(f => (f.quiz || []).forEach((q, i) => {
    if (!q || !Array.isArray(q.o) || q.o.length < 2 || !(q.r >= 0 && q.r < q.o.length)) return;
    out.push({ id: 'f:' + f.id + ':' + i, topic: f.fa, q: q.q, options: q.o, answer: q.r, why: q.why || '', track: trackOf(f), fault: f.id });
  }));
  PARTS.forEach(p => (p.faq || []).forEach((x, i) => {
    // faq در داده‌ها جفت [سؤال، جواب] است؛ شکل شیئی {q,a} هم پشتیبانی می‌شود
    const qa = Array.isArray(x) ? { q: x[0], a: x[1] } : x;
    if (!qa || !qa.q || !qa.a) return;
    x = qa;
    const other = [p.fa, (p.alt[0] && p.alt[0].fa) || 'خازن ۱۰۰nF', 'مقاومت ۱۰k'];
    const opts = [...new Set([p.fa, ...other])].slice(0, 4);
    if (opts.length < 2) return;
    out.push({ id: 'p:' + p.en + ':' + i, topic: p.fa, q: x.q + ' — کدام قطعه؟', options: opts, answer: 0, why: x.a, track: 'part', part: p.en });
  }));
  return out;
})();
// انتخاب تصادفی: اول سؤال‌های درس‌های رفع عیب، بعد پرسش‌های قطعه‌ها
const pickExam = (n = 10, filter = () => true) => {
  const pool = EXAM_BANK.filter(filter), f = pool.filter(x => x.id[0] === 'f'), p = pool.filter(x => x.id[0] === 'p');
  if (!pool.length) return [];
  const sh = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  return [...sh(f), ...sh(p)].slice(0, n).map(x => ({ _id: x.id, q: x.q, options: x.options, topic: x.topic }));
};
app.get('/api/exam', async (req, res) => {
  const track = String(req.query.track || '').trim();
  // مسیر نامعتبر: ۴۰۰ روشن (قبلاً بی‌صدا آزمون همه‌ی مسیرها برمی‌گشت و کاربر گمراه می‌شد)
  if (track && !EXAM_ALL.includes(track)) return res.status(400).json({ error: 'مسیر آزمون نامعتبر است' });
  // ترتیب ثابت (_id) تا شناسه‌ی d:i در GET /api/exam و POST /api/exam/grade به یک سؤال یکسان اشاره کند
  const extra = await Question.find({}, '-_id q options topic track').sort('_id').lean().catch(() => []);
  // سؤال‌های ثبت‌شده در پنل مدیریت: اگر آزمونِ یک مسیر خواسته شده، فقط سؤال‌های همان مسیر (یا بی‌مسیر)
  const pool = track && EXAM_ALL.includes(track) ? extra.filter(q => !q.track || q.track === track) : extra;
  const mine = pool.map((q, i) => ({ _id: 'd:' + i, q: q.q, options: q.options, topic: q.topic || 'عمومی' }));
  const want = track && EXAM_ALL.includes(track) ? track : '';
  // آزمون قطعه‌ها: سؤال‌های بانک با شناسه‌ی p: (چون رکوردهای EXAM_BANK مسیرشان با trackOf درس ساخته شده)
  const match = x => (want === 'part' ? x.id[0] === 'p' : x.track === want);
  const base = want
    ? pickExam(10 - Math.min(mine.length, 3), match)
    : pickExam(10 - Math.min(mine.length, 3));
  res.json([...base, ...mine.slice(0, 3)]);
});
// آزمونِ یک مسیر از چه سؤال‌هایی ساخته می‌شود؟ (برای صفحه‌ی آزمون و آزمون پایان هر مسیر)
const EXAM_TRACKS_JSON = {
  tracks: EXAM_TRACKS.map(id => ({ id, count: EXAM_BANK.filter(x => x.track === id).length })),
  // سؤال‌های قطعه‌ها با شناسه‌ی p: شروع می‌شوند و مسیرشان «قطعه‌ها» است
  part: EXAM_BANK.filter(x => x.id[0] === 'p').length,
  bank: EXAM_BANK.length
};
app.get('/api/exam/tracks', (req, res) => sendCached(req, res, EXAM_TRACKS_JSON));
app.get('/api/exam/review', auth, async (req, res) => {
  const ids = new Set(req.user.wrong || []);
  res.json(pickExam(10, x => ids.has(x.id)));
});
app.post('/api/exam/grade', limit(40, 15 * 60e3), async (req, res) => {
  const { ids = [], answers = {} } = req.body;
  if (!Array.isArray(ids) || ids.length > 20 || ids.some(i => typeof i !== 'string') || typeof answers !== 'object' || answers === null || Array.isArray(answers)) return res.status(400).json({ error: 'ساختار آزمون نامعتبر است: ids باید فهرست رشته‌ای و answers شیء باشد.' });
  if (Object.values(answers).some(v => v !== null && (!Number.isInteger(v) || v < 0 || v > 99))) return res.status(400).json({ error: 'پاسخ‌ها باید عدد صحیح بین ۰ و ۹۹ یا null باشند.' });
  const dbIds = ids.filter(id => id.startsWith('d:'));
  // همان ترتیب GET /api/exam (_id صعودی) تا d:i به همان سؤالی اشاره کند که کاربر دیده است
  const dbQs = dbIds.length ? await Question.find({}).sort('_id').lean().catch(() => []) : [];
  const bank = [...EXAM_BANK, ...dbQs.map((q, i) => ({ id: 'd:' + i, topic: q.topic || 'عمومی', q: q.q, options: q.options, answer: q.answer, why: q.why || '' }))];
  // شناسه‌ی تکراری: یک سؤال نباید دو بار در نمره شمرده شود (وگرنه total و pct اشتباه می‌شوند)
  const uniqIds = [...new Set(ids)];
  const qs = uniqIds.map(id => bank.find(x => x.id === id)).filter(Boolean);
  if (!qs.length) return res.status(400).json({ error: ids.length === 1 ? 'شناسه‌ی این سؤال پیدا نشد؛ آزمون را دوباره بگیر.' : ids.length ? `هیچ‌کدام از ${ids.length} شناسه‌ی سؤال پیدا نشد؛ آزمون را دوباره بگیر.` : 'فهرست شناسه‌های سؤال خالی است.' });
  const topics = {};
  const review = qs.map(q => {
    const yours = answers[q.id] ?? null, ok = yours === q.answer;
    const t = topics[q.topic] ||= { topic: q.topic, ok: 0, total: 0 };
    t.total++; if (ok) t.ok++;
    return { id: q.id, q: q.q, options: q.options, yours, answer: q.answer, why: q.why, ok };
  });
  // آمار «سخت‌ترین سؤال‌ها» در پنل مدیریت از همین دو شمارنده ساخته می‌شود
  const dbQIds = qs.filter(q => q.id.startsWith('d:')).map(q => q.id);
  if (dbQIds.length) {
    const wrongIds = review.filter(r => !r.ok && r.id.startsWith('d:')).map(r => r.id);
    try {
      const all = await Question.find({}).sort('_id').lean();
      const pick = id => all[Number(id.slice(2))] && all[Number(id.slice(2))]._id;
      const incAsked = dbQIds.map(pick).filter(Boolean);
      const incWrong = wrongIds.map(pick).filter(Boolean);
      if (incAsked.length) await Question.updateMany({ _id: { $in: incAsked } }, { $inc: { asked: 1 } });
      if (incWrong.length) await Question.updateMany({ _id: { $in: incWrong } }, { $inc: { wrongCount: 1 } });
    } catch { /* آمار نباید تصحیح آزمون را خراب کند */ }
  }
  const correct = review.filter(r => r.ok).length, pct = Math.round(correct / qs.length * 100);
  const tk = (req.headers.authorization || '').slice(7), u = await userByToken(tk);
  if (u) {
    // همه‌ی به‌روزرسانی‌ها اتمیک‌اند تا دو آزمون همزمان نتیجه‌ی هم را گم نکنند
    if (!req.body.review) {
      const p = EXAM_ALL.includes(req.body.track) ? 'exam.' + req.body.track : 'exam';
      const upd = { $max: { [p + '.best']: pct }, $inc: { [p + '.attempts']: 1 } };
      if (p === 'exam') upd.$set = { 'exam.last': pct };
      await User.updateOne({ _id: u._id }, upd);
    }
    const good = review.filter(r => r.ok).map(r => r.id), bad = review.filter(r => !r.ok).map(r => r.id);   // فهرست مرور اشتباه‌ها
    if (good.length) await User.updateOne({ _id: u._id }, { $pull: { wrong: { $in: good } } });
    if (bad.length) await User.updateOne({ _id: u._id }, { $addToSet: { wrong: { $each: bad } } });
    await touch(u);
  }
  res.json({ mode: req.body.review ? 'review' : 'exam', track: EXAM_ALL.includes(req.body.track) ? req.body.track : 'core', pct, correct, total: qs.length, pass: pct >= 70, topics: Object.values(topics), review, saved: !!u });
});

// جدول متدهای مجاز API: از خود Express خوانده می‌شود تا همیشه با مسیرهای ثبت‌شده هم‌راستا باشد.
// نتیجه: متد نادرست روی مسیر موجود → ۴۰۵ با هدر Allow؛ مسیر ناموجود → ۴۰۴.
const API_METHODS = (() => {
  const rows = [];
  const stack = (app._router && app._router.stack) || [];
  for (const l of stack) {
    if (!l.route || !l.route.path || !String(l.route.path).startsWith('/api')) continue;
    const methods = Object.keys(l.route.methods).map(m => m.toUpperCase()).filter(m => m !== 'HEAD');
    if (!methods.length) continue;
    // :param → [^/]+ و / → \/ برای ساختن regex از الگوی مسیر
    const pat = String(l.route.path).replace(/:[A-Za-z0-9_]+/g, '[^/]+').split('/').join('\\/');
    rows.push({ re: new RegExp('^' + pat + '\\/?$'), methods });
  }
  return rows;
})();
const apiMethodsOf = path => { const r = API_METHODS.find(x => x.re.test(path)); return r ? r.methods : null; };

app.all('/api/*', (req, res) => {
  const allowed = apiMethodsOf(req.path);
  if (allowed) {
    const ok = allowed.includes(req.method) || (req.method === 'HEAD' && allowed.includes('GET'));
    if (ok) return res.status(404).json({ error: 'مسیر API پیدا نشد' });
    res.set('Allow', allowed.join(', '));
    return res.status(405).json({ error: 'متد پشتیبانی نمی‌شود؛ متد مجاز: ' + allowed.join(', ') });
  }
  res.status(404).json({ error: 'مسیر API پیدا نشد' });
});

// مسیرهای ناشناخته‌ی صفحه (نه API و نه فایل): ۴۰۴ واقعی با صفحه‌ی خود اپ و noindex
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  // فایل ایستای ناموجود: ۴۰۴ کوتاه متنی (نه صفحه‌ی HTML و نه پاسخ پیش‌فرض express با متن «Cannot GET»)
  if (/\.[a-z0-9]+$/i.test(req.path)) {
    return res.status(404).set('Cache-Control', 'no-cache').type('text/plain; charset=utf-8').send('404 Not Found');
  }
  res.status(404).set('Cache-Control', 'no-cache');
  const m404 = { title: 'صفحه پیدا نشد', desc: 'این صفحه در آکادمی الکترونیک وجود ندارد.', canonical: '/', noindex: true };
  let html = SEO.renderShellMeta ? SEO.renderShellMeta(m404, originOf(req)) : null;
  if (!html) html = '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>۴۰۴ · آکادمی الکترونیک</title><meta name="robots" content="noindex,follow"></head><body><main id="app"><h1>۴۰۴</h1><p>این صفحه پیدا نشد. <a href="/">بازگشت به خانه</a></p></main></body></html>';
  res.type('html').send(html);
});

// خطاهای پیش‌بینی‌شده و پیش‌بینی‌نشده: پاسخ JSON تمیز، بدون افشای stack
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  // درخواست سنگین‌تر از سقف (۴۱۳): پاسخ روشن‌تر و کد درست به‌جای «درخواست نامعتبر»
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'حجم درخواست بیش از حد مجاز است.' });
  const bad = err.type === 'entity.parse.failed';
  // دیتابیس از کار افتاده: ۵۰۳ (سرویس در دسترس نیست) با پیام روشن، نه ۵۰۰ مبهم.
  // جزئیات خطا فقط در لاگ سرور می‌ماند.
  const dbDown = err && (err.name === 'MongooseError' || err.name === 'MongoServerSelectionError'
    || /Mongo(ServerSelection|Network|Timeout|NotConnected|Topology)/.test(String(err.name || '')));
  if (!bad) console.error(dbDown ? 'خطای دیتابیس: ' + err.message : err);
  res.status(bad ? (err.status || 400) : dbDown ? 503 : 500)
    .json({ error: bad ? 'درخواست نامعتبر' : dbDown ? 'دیتابیس در دسترس نیست؛ کمی بعد دوباره امتحان کنید.' : 'خطای سرور' });
});

const URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/electronic_academy';
mongoose.connect(URI).then(async () => {
  if (mail.configured()) {                       // ارسال خودکار خلاصه‌ی هفتگی؛ اولین اجرا فقط نقطه‌ی شروع را ثبت می‌کند
    const tick = async () => {
      try {
        const last = await Setting.findOne({ key: 'digestLast' });
        if (!last) return void await markDigestSent();
        if (Date.now() - new Date(last.value) < 7 * 864e5) return;
        const d = await makeDigest(); await mail.send(d.subject, d.text); await markDigestSent();
      } catch (e) { console.error('digest:', e.message); }
    };
    setTimeout(tick, 60e3).unref(); setInterval(tick, 6 * 3600e3).unref();
  }
  const srv = app.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
  // خاموشی تمیز: docker stop یا Ctrl+C اتصال‌ها را می‌بندد و دیتابیس را قطع می‌کند (بدون این، بسته‌شدن با کد ۱ می‌شود)
  const shutdown = sig => { console.log('خاموشی: ' + sig); srv.close(() => mongoose.disconnect().finally(() => process.exit(0))); setTimeout(() => process.exit(0), 5000).unref(); };
  ['SIGTERM', 'SIGINT'].forEach(x => process.on(x, () => shutdown(x)));
}).catch(e => { console.error('خطا در راه‌اندازی:', e); process.exit(1); });
