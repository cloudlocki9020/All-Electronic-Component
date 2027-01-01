#!/usr/bin/env node
// تأیید پس از دیپلوی: نسخه‌ی زنده را از بیرون چک می‌کند.
// پس از هر انتشار (Docker، VPS، هر جای دیگر) این را بزنید تا مطمئن شوید سایت واقعاً
// بالا است، پاسخ درست می‌دهد، امنیت و سئویش سر جایش است و کش/فشرده‌سازی کار می‌کند.
//
// اجرا:  node scripts/postdeploy.js https://example.com
//        BASE=https://example.com node scripts/postdeploy.js
// متغیرها: TIMEOUT (میلی‌ثانیه، پیش‌فرض ۱۵۰۰۰)، QUIET=1 (فقط خطاها)
'use strict';

const BASE = (process.argv[2] || process.env.BASE || 'http://localhost:3000').replace(/\/+$/, '');
const TIMEOUT = Number(process.env.TIMEOUT) || 15000;
const QUIET = process.env.QUIET === '1';

let pass = 0, fail = 0;
const fails = [];
const ok = (cond, label, extra) => {
  if (cond) { pass++; if (!QUIET) console.log('  ✓ ' + label + (extra ? ' — ' + extra : '')); }
  else { fail++; fails.push(label); console.log('  ✗ ' + label + (extra ? ' — ' + extra : '')); }
};

async function req(path, opts = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT);
  try {
    const r = await fetch(BASE + path, { ...opts, signal: ctl.signal, redirect: 'manual' });
    const text = await r.text();
    return { status: r.status, headers: r.headers, text };
  } catch (e) {
    return { status: 0, headers: new Headers(), text: '', error: String(e && e.message || e) };
  } finally { clearTimeout(t); }
}

(async () => {
  console.log('🔎 تأیید نسخه‌ی زنده: ' + BASE);
  const started = Date.now();

  // ── ۰) دسترسی: اگر سرور جواب نمی‌دهد، بقیه‌ی بررسی‌ها بی‌معنی است ──────────
  const ping = await req('/healthz');
  if (ping.status === 0) {
    console.log('\n❌ سرور در دسترس نیست: ' + BASE + (ping.error ? ' (' + ping.error + ')' : ''));
    console.log('   بررسی کنید سایت بالا است، آدرس درست است و به آن دسترسی دارید.');
    process.exit(1);
  }

  // ── ۱) زنده بودن و سلامت ────────────────────────────────────────────────
  console.log('\n۱) زنده بودن');
  const health = ping;
  ok(health.status === 200 && health.text.trim() === 'ok', '/healthz → 200 ok', health.status ? 'وضعیت ' + health.status : health.error);

  const apiHealth = await req('/api/health');
  let hj = null;
  try { hj = JSON.parse(apiHealth.text); } catch { /* بی‌اثر */ }
  ok(apiHealth.status === 200 && hj && hj.ok === true, '/api/health → {"ok":true}', apiHealth.status ? 'وضعیت ' + apiHealth.status : apiHealth.error);
  if (apiHealth.status === 503) console.log('     ↳ ۵۰۳: اتصال دیتابیس (MONGO_URI) را بررسی کنید — سرور بالا است ولی MongoDB جواب نمی‌دهد.');
  if (hj) {
    ok(typeof hj.uptime === 'number' && hj.uptime >= 0, 'uptime عدد است', String(hj.uptime) + ' ثانیه');
    ok(hj.faults > 0 && hj.parts > 0, 'داده‌ها بارگذاری شده‌اند', 'درس‌ها: ' + hj.faults + ' · قطعه‌ها: ' + hj.parts);
  }

  // ── ۲) صفحه‌های اصلی ────────────────────────────────────────────────────
  console.log('\n۲) صفحه‌های اصلی');
  const pages = ['/', '/faults', '/parts', '/repair', '/exam', '/about', '/iot'];
  for (const p of pages) {
    const r = await req(p);
    ok(r.status === 200 && /<title>/.test(r.text), p + ' → 200 با <title>', r.status ? r.status + ' · ' + r.text.length + ' بایت' : r.error);
  }

  // ── ۳) هدرهای امنیتی ────────────────────────────────────────────────────
  console.log('\n۳) هدرهای امنیتی');
  const home = await req('/');
  const h = home.headers;
  ok(h.get('x-content-type-options') === 'nosniff', 'X-Content-Type-Options: nosniff', h.get('x-content-type-options') || 'غایب');
  ok(h.get('x-frame-options') === 'DENY', 'X-Frame-Options: DENY', h.get('x-frame-options') || 'غایب');
  ok(h.get('referrer-policy') === 'no-referrer', 'Referrer-Policy: no-referrer', h.get('referrer-policy') || 'غایب');
  const csp = h.get('content-security-policy') || '';
  ok(/default-src 'self'/.test(csp), 'CSP: default-src self', csp ? 'موجود' : 'غایب');
  ok(/frame-ancestors 'none'/.test(csp), 'CSP: frame-ancestors none');
  ok(/script-src 'self'/.test(csp) && !/unsafe-eval/.test(csp), 'CSP: script-src self بدون unsafe-eval');
  ok(/worker-src 'self'/.test(csp), 'CSP: worker-src (برای PWA)');
  ok(/permissions-policy/.test([...h.keys()].join(' ')) || !!h.get('permissions-policy'), 'Permissions-Policy', h.get('permissions-policy') ? 'موجود' : 'غایب');
  const sts = h.get('strict-transport-security');
  // روی https باید HSTS باشد؛ روی http محلی نه
  if (BASE.startsWith('https://')) ok(/max-age=\d+/.test(sts || ''), 'HSTS روی https', sts || 'غایب');
  else ok(true, 'HSTS (فقط روی https لازم است — http محلی)');
  ok(!h.get('x-powered-by'), 'X-Powered-By حذف شده', h.get('x-powered-by') || 'غایب');

  // ── ۴) سئو ──────────────────────────────────────────────────────────────
  console.log('\n۴) سئو');
  ok(/<title>[^<]+<\/title>/.test(home.text), 'صفحه‌ی اصلی عنوان دارد');
  ok(/<link rel="canonical" href="https?:\/\//.test(home.text), 'canonical مطلق (نه نسبی)');
  ok(/<meta name="description" content="[^"]+"/.test(home.text), 'meta description');
  ok(/property="og:title"/.test(home.text), 'og:title');
  const robots = await req('/robots.txt');
  ok(robots.status === 200 && /User-agent:/i.test(robots.text), 'robots.txt', robots.status + ' · ' + robots.text.split('\n').length + ' خط');
  ok(/Disallow: \/api\//.test(robots.text), 'robots: /api/ بسته');
  const sm = await req('/sitemap.xml');
  ok(sm.status === 200 && /<urlset|<sitemapindex/.test(sm.text), 'sitemap.xml', sm.status + ' · ' + sm.text.length + ' بایت');

  // ── ۵) کش و فشرده‌سازی ──────────────────────────────────────────────────
  console.log('\n۵) کارایی');
  const css = await req('/style.css');
  ok(css.status === 200, '/style.css → 200', css.status ? css.text.length + ' بایت' : css.error);
  const gz = await req('/style.css', { headers: { 'Accept-Encoding': 'gzip' } });
  const enc = gz.headers.get('content-encoding');
  ok(enc === 'gzip' || enc === 'br' || css.text.length < 2000, 'فشرده‌سازی gzip/br', enc ? enc : 'خیر');
  const cc = css.headers.get('cache-control') || '';
  ok(/max-age|immutable|no-cache/.test(cc), 'Cache-Control برای فایل ثابت', cc || 'غایب');

  // ── ۶) سرویس‌ورکر و PWA ─────────────────────────────────────────────────
  console.log('\n۶) PWA');
  const sw = await req('/sw.js');
  ok(sw.status === 200 && /const V = '/.test(sw.text), 'sw.js با نسخه', sw.text.match(/const V = '([^']+)'/)?.[1] || sw.status);
  const mf = await req('/manifest.json');
  ok(mf.status === 200 && /"name"/.test(mf.text), 'manifest.json');
  const icon = await req('/icon-192.png');
  ok(icon.status === 200, 'icon-192.png → 200', icon.status ? icon.text.length + ' بایت' : icon.error);

  // ── ۷) API ──────────────────────────────────────────────────────────────
  console.log('\n۷) API');
  const counts = await req('/api/counts');
  let cj = null; try { cj = JSON.parse(counts.text); } catch { /* بی‌اثر */ }
  ok(counts.status === 200 && cj && cj.faults > 0, '/api/counts', counts.status + ' · ' + counts.text.slice(0, 60));
  const ex = await req('/api/exam');
  let ej = null; try { ej = JSON.parse(ex.text); } catch { /* بی‌اثر */ }
  ok(ex.status === 200 && Array.isArray(ej) && ej.length === 10, '/api/exam → ۱۰ سؤال', ex.status + ' · ' + (Array.isArray(ej) ? ej.length : 'غیرآرایه'));
  ok(Array.isArray(ej) && ej.every(q => !('answer' in q)), 'پاسخ درست در آزمون لو نمی‌رود');
  const badTrack = await req('/api/exam?track=__nope__');
  ok(badTrack.status === 400, 'مسیر نامعتبر آزمون → ۴۰۰', String(badTrack.status));
  const nope = await req('/api/nope');
  ok(nope.status === 404, '/api/nope → ۴۰۴', String(nope.status));
  const nopeFile = await req('/js/nope.js');
  ok(nopeFile.status === 404 && /text\/plain/.test(nopeFile.headers.get('content-type') || ''), 'فایل ناموجود → ۴۰۴ متنی', nopeFile.status + ' · ' + (nopeFile.headers.get('content-type') || ''));
  const method = await req('/api/exam', { method: 'DELETE' });
  ok(method.status === 405 && !!method.headers.get('allow'), 'متد نادرست → ۴۰۵ با Allow', method.status + ' · ' + (method.headers.get('allow') || ''));

  // ── ۸) صفحه‌ی ۴۰۴ ──────────────────────────────────────────────────────
  console.log('\n۸) مسیرهای ناموجود');
  const p404 = await req('/nope-page-xyz');
  ok(p404.status === 404 && /<title>/.test(p404.text), 'صفحه‌ی ۴۰۴ واقعی (نه صفحه‌ی اصلی)', String(p404.status));
  ok(/noindex/i.test(p404.text), 'صفحه‌ی ۴۰۴ noindex دارد');

  // ── خلاصه ───────────────────────────────────────────────────────────────
  const ms = Date.now() - started;
  console.log('\n──────────────────────────────────────────');
  if (fail) {
    console.log(`❌ ${fail} بررسی ناموفق از ${pass + fail} — ${ms} میلی‌ثانیه`);
    console.log('ناموفق‌ها: ' + fails.join('، '));
    process.exit(1);
  }
  console.log(`✅ همه‌ی ${pass} بررسی سبز — ${ms} میلی‌ثانیه`);
  console.log('نسخه‌ی زنده سالم است.');
})();
