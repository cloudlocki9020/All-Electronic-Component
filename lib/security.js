// ---- لایه‌ی امنیت: هدرهای امنیتی، محدودیت نرخ، پاک‌سازی ورودی و محافظت در برابر بدنه‌های مشکوک ----
// این ماژول هیچ وابستگی بیرونی ندارد تا نصب/به‌روزرسانی لازم نباشد.

// ---- هدرهای امنیتی ----
// CSP: اسکریپت‌ها فقط از خود سایت (بدون inline)؛ استایل inline مجاز است چون صفحه‌ها style= دارند.
// worker-src برای سرویس‌ورکر (sw.js) و manifest-src برای PWA لازم است؛ بدون آن‌ها نصب PWA در
// بعضی مرورگرها بی‌صدا رد می‌شود.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests"
].join('; ');

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': CSP,
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Origin-Agent-Cluster': '?1',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  // HSTS فقط روی HTTPS معنا دارد؛ روی http محلی فرستادنش بی‌اثر است ولی ضرری هم ندارد
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
};

// مسیرهایی که پاسخ‌شان هرگز نباید کش شود (حساب کاربر، مدیریت، آزمون)
const NO_STORE = /^\/api\/(me|login|register|exam|admin|score|feedback|leaderboard)(\/|$)/;

// پاک‌سازی رشته‌ی ورودی: حذف نویسه‌های کنترلی و فاصله‌های اضافه، بریدن به طول مجاز
// نویسه‌های کنترلی + BOM + نویسه‌های جهت‌دهی (RLO/LRO و …) حذف می‌شوند: این‌ها می‌توانند
// ظاهر متن را جعل کنند (مثلاً نام کاربری «admin» با RLO به شکل دیگری دیده شود).
const clean = (v, max = 200) => String(v == null ? '' : v)
  .replace(/[\u0000-\u001f\u007f\ufeff\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
  .trim().slice(0, max);

// شیء ورودی تودرتو را در عمق محدود پاک می‌کند تا بدنه‌ی بسیار عمیق (DoS) یا کلیدهای خطرناک رد شود.
// کلیدهای «__proto__»، «constructor» و «prototype» حذف می‌شوند (آلودگی prototype در ادغام‌های بعدی).
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function sanitizeBody(obj, depth = 0) {
  if (depth > 6) return undefined;
  if (obj == null || typeof obj !== 'object') {
    if (typeof obj === 'string') return obj.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
    return obj;
  }
  if (Array.isArray(obj)) {
    if (obj.length > 500) return obj.slice(0, 500).map(x => sanitizeBody(x, depth + 1));
    return obj.map(x => sanitizeBody(x, depth + 1));
  }
  const out = {};
  for (const k of Object.keys(obj)) {
    if (DANGEROUS_KEYS.has(k)) continue;
    const v = sanitizeBody(obj[k], depth + 1);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

// ---- محدودیت نرخ در حافظه (پنجره‌ی ثابت) ----
// برای مسیرهای حساسِ بدون دیتابیس (مثل /api/health) و به‌عنوان پشتیبان.
// maxKeys: سقف تعداد کلیدها (IPها). بدون آن هر IP تازه یک کلید دائمی می‌سازد و با پخش آدرس‌ها
// (حمله‌ی DoS حافظه) حافظه بی‌مرز رشد می‌کند. با رسیدن به سقف، قدیمی‌ترین کلید حذف می‌شود.
function makeLimiter({ windowMs = 60e3, max = 60, maxKeys = 0 } = {}) {
  const buckets = new Map();
  let lastSweep = Date.now();
  const sweep = now => {
    if (now - lastSweep < 30e3) return;
    lastSweep = now;
    for (const [k, v] of buckets) if (now - v.start > windowMs) buckets.delete(k);
  };
  const trim = () => {
    if (!(maxKeys > 0)) return;
    while (buckets.size > maxKeys) { const k = buckets.keys().next().value; buckets.delete(k); }
  };
  function hit(key, now = Date.now()) {
    sweep(now);
    const b = buckets.get(key);
    if (!b || now - b.start > windowMs) {
      buckets.set(key, { start: now, n: 1 });
      trim();
      return { ok: true, remaining: max - 1, retryAfter: 0 };
    }
    b.n++;
    if (b.n > max) return { ok: false, remaining: 0, retryAfter: Math.ceil((windowMs - (now - b.start)) / 1000) };
    return { ok: true, remaining: max - b.n, retryAfter: 0 };
  }
  // فقط می‌پرسد «این کلید به سقف خورده؟» بی‌آنکه شمارنده را زیاد کند (برای شمارش تلاش ناموفق پس از پاسخ)
  hit.isBlocked = (key, now = Date.now()) => {
    const b = buckets.get(key);
    return !!b && now - b.start <= windowMs && b.n >= max;
  };
  hit.retryAfter = (key, now = Date.now()) => {
    const b = buckets.get(key);
    return b ? Math.max(1, Math.ceil((windowMs - (now - b.start)) / 1000)) : 1;
  };
  // برای آزمون و پایش: اندازه‌ی فعلی حافظه‌ی محدودکننده
  hit.size = () => buckets.size;
  return hit;
}

// پاک کردن آدرس‌های مشکوک: تلاش برای path traversal یا نویسه‌های کنترلی در نشانی
const BAD_PATH = /(\.\.[/\\]|%2e%2e|\u0000|%00)/i;
const badPath = p => BAD_PATH.test(String(p || ''));

// محافظت در برابر CSRF برای APIهای تغییردهنده:
// درخواست‌های POST/PUT/DELETE با Origin ناهم‌خوان با میزبان رد می‌شوند. اگر Origin نبود، Referer
// بررسی می‌شود (مرورگرهای قدیمی‌تر یا پراکسی‌هایی که Origin را حذف می‌کنند). مقایسه‌ی میزبان
// بی‌توجه به بزرگی/کوچکی حروف است (Host: Example.com در برابر Origin: https://example.com).
// درخواست‌های بدون هیچ‌کدام (curl، ابزار تست، درخواست هم‌مبدأ بدون هدر) آزادند چون احراز هویت
// با توکن Authorization است نه کوکی؛ پس درخواست بین‌سایتی نمی‌تواند توکن قربانی را بفرستد.
const hostOf = h => String(h || '').trim().toLowerCase();
function originHostOf(value) {
  try { return new URL(String(value)).host.toLowerCase(); } catch { return null; }
}
function crossOrigin(req, host) {
  const want = hostOf(host);
  const o = String(req.headers.origin || '');
  if (o) {
    const oh = originHostOf(o);
    return oh === null || oh !== want;          // Origin نامعتبر یا ناهم‌خوان → مسدود
  }
  const r = String(req.headers.referer || '');
  if (r) {
    const rh = originHostOf(r);
    return rh === null || rh !== want;
  }
  return false;
}

// نشانی‌های مجاز برای CORS: اگر API از دامنه‌ی دیگری صدا زده شود، فقط این فهرست (CORS_ORIGINS با
// کاما جدا شده) پاسخ Access-Control-Allow-Origin می‌گیرد. خالی = هیچ دامنه‌ی بیرونی مجاز نیست.
function corsOrigin(req, allowed) {
  const o = String(req.headers.origin || '');
  if (!o) return null;
  const list = String(allowed || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  if (!list.length) return null;
  return list.includes(o.toLowerCase()) ? o : null;
}

// سقف اندازه‌ی بدنه بر حسب بایت (برای پاسخ سریع پیش از پارس کامل): بدنه‌ی بزرگ‌تر از سقف
// رد می‌شود تا CPU/حافظه‌ی سرور با درخواست‌های غول‌پیکر (DoS) هدر نرود.
function tooLarge(req, maxBytes = 200 * 1024) {
  const len = Number(req.headers['content-length'] || 0);
  if (Number.isFinite(len) && len > maxBytes) return true;
  return false;
}

module.exports = { CSP, SECURITY_HEADERS, NO_STORE, clean, sanitizeBody, makeLimiter, badPath, crossOrigin, corsOrigin, tooLarge };
