// آزمون حمله‌ی زنده (DoS، XSS، تزریق، دور زدن احراز هویت) روی سرور در حال اجرا.
// اجرا:  BASE=http://localhost:3000 node scripts/attack-test.js
// این اسکریپت فقط درخواست می‌فرستد و پاسخ را می‌سنجد؛ هیچ داده‌ای را پاک یا تغییر نمی‌دهد
// (به‌جز ساخت یک کاربر آزمایشی با نام تصادفی برای تست احراز هویت).
const BASE = (process.env.BASE || 'http://localhost:3000').replace(/\/+$/, '');
const ONLY = process.env.ONLY || '';        // مثلا ONLY=xss برای اجرای یک دسته
const RATE_BURST = Number(process.env.BURST || 150);

let pass = 0, fail = 0, skipped = 0;
const fails = [];
const ok = (name, cond, detail) => {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; fails.push(name + (detail ? ' — ' + detail : '')); console.log('  ✗ ' + name + (detail ? ' — ' + detail : '')); }
};
const skip = name => { skipped++; console.log('  ○ ' + name + ' (رد شد)'); };
const section = t => console.log('\n' + t);
const sleep = ms => new Promise(r => setTimeout(r, ms));
// سقف کلی API_RPM (۳۰۰ در دقیقه) نباید بخش‌های بعدی را ۴۲۹ کند
const cool = async () => { if (Number(process.env.COOL || 0)) { console.log('  … صبر ' + (process.env.COOL / 1000) + ' ثانیه‌ای برای سقف نرخ'); await sleep(Number(process.env.COOL)); } };

const req = async (path, opts = {}) => {
  const t0 = Date.now();
  try {
    const r = await fetch(BASE + path, { redirect: 'manual', ...opts });
    const text = await r.text();
    return { status: r.status, headers: r.headers, text, ms: Date.now() - t0 };
  } catch (e) {
    return { status: 0, headers: new Headers(), text: '', ms: Date.now() - t0, err: String(e.message || e) };
  }
};
const post = (path, body, headers = {}) => req(path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body)
});

const main = async () => {
  console.log('آزمون حمله روی ' + BASE);

  // سرور باید بالا باشد
  const up = await req('/healthz');
  if (up.status !== 200) { console.log('✗ سرور در دسترس نیست (' + up.status + '). اول npm start را اجرا کنید.'); process.exit(2); }

  // ---------- ۱) DoS: بدنه‌ی بزرگ، عمق زیاد، پرسش پشت‌سرهم ----------
  if (!ONLY || ONLY === 'dos') {
    section('🔥 DoS — بدنه‌ی بزرگ و عمق زیاد');
    const big = 'a'.repeat(400 * 1024);
    const r1 = await post('/api/feedback', { text: big, email: 'a@b.com' });
    ok('بدنه‌ی ۴۰۰KB → ۴۱۳', r1.status === 413, 'وضعیت ' + r1.status);
    ok('پاسخ ۴۱۳ سریع است (<۲ ثانیه)', r1.ms < 2000, r1.ms + 'ms');

    // JSON با عمق ۲۰۰ — باید ۴۰۰ (پاک‌سازی/سقف) و نه ۵۰۰
    let deep = '1'; for (let i = 0; i < 200; i++) deep = '{"n":' + deep + '}';
    const r2 = await post('/api/feedback', '{"text":' + deep + ',"email":"a@b.com"}');
    ok('JSON با عمق ۲۰۰ → ۴۰۰ یا ۴۱۳ (نه ۵۰۰)', [400, 413].includes(r2.status), 'وضعیت ' + r2.status);

    // آرایه‌ی غول‌پیکر کلیدها
    const many = JSON.stringify(Object.fromEntries(Array.from({ length: 5000 }, (_, i) => ['k' + i, i])));
    const r3 = await post('/api/feedback', many);
    ok('بدنه با ۵۰۰۰ کلید → ۴۰۰/۴۱۳/۴۲۹ (نه ۵۰۰)', [400, 413, 429].includes(r3.status), 'وضعیت ' + r3.status);

    // مسیرهای درصد ناقص (استثنای decodeURIComponent)
    for (const p of ['/faults/%e0%a4%a', '/parts/%e0%a4%a', '/js/%e0%a4%a.js', '/api/parts/%e0%a4%a']) {
      const r = await req(p);
      ok('مسیر ناقص ' + p + ' → ۴۰۰/۴۰۴', [400, 404].includes(r.status), 'وضعیت ' + r.status);
    }

    // path traversal
    for (const p of ['/../../etc/passwd', '/%2e%2e/%2e%2e/package.json', '/js/..%2f..%2fserver.js', '/content/parts/../../../server.js']) {
      const r = await req(p);
      ok('traversal ' + p + ' → ۴۰۰/۴۰۴ (نه ۲۰۰)', [400, 404].includes(r.status), 'وضعیت ' + r.status + ' طول ' + r.text.length);
    }

    section('🔥 DoS — انفجار درخواست (نرخ)');
    const url = '/api/parts';
    let c429 = 0, c200 = 0, cErr = 0, maxMs = 0;
    const burst = [];
    for (let i = 0; i < RATE_BURST; i++) burst.push(req(url).then(r => {
      if (r.status === 429) c429++; else if (r.status === 200) c200++; else cErr++;
      if (r.ms > maxMs) maxMs = r.ms;
    }));
    await Promise.all(burst);
    ok('انفجار ' + RATE_BURST + ' درخواست به ' + url + ': ۴۲۹ دیده شد', c429 > 0, `۲۰۰×${c200} ۴۲۹×${c429} خطا×${cErr}`);
    ok('هیچ درخواستی خطای سرور (۵xx) نداد', cErr === 0, 'خطا ' + cErr);
    ok('کندترین پاسخ زیر ۵ ثانیه', maxMs < 5000, maxMs + 'ms');

    const h = await req('/healthz');
    ok('سرور پس از انفجار سالم است', h.status === 200, 'وضعیت ' + h.status);
  }

  await cool();

  // ---------- ۲) XSS ----------
  if (!ONLY || ONLY === 'xss') {
    section('🧪 XSS — آیا ورودی در پاسخ بازتاب (reflect) می‌شود؟');
    const payloads = [
      '<script>alert(1)</script>',
      '"><img src=x onerror=alert(1)>',
      "'><svg/onload=alert(1)>",
      '<iframe src=javascript:alert(1)>',
      '<a href="javascript:alert(1)">x</a>'
    ];
    for (const p of payloads) {
      const q = encodeURIComponent(p);
      const paths = ['/api/faults/' + q, '/api/parts/' + q, '/?q=' + q, '/search?q=' + q];
      let bad = null;
      for (const path of paths) {
        const r = await req(path);
        const ct = r.headers.get('content-type') || '';
        // اگر پاسخ HTML است، payload خام نباید عیناً برگردد
        if (/text\/html/.test(ct) && r.text.includes(p)) bad = path;
      }
      ok('payload بازتاب نشد: ' + p.slice(0, 32), !bad, bad ? 'در ' + bad + ' خام برگشت' : '');
    }
    // CSP باید جلوی اجرای اسکریپت درون‌خطی را بگیرد
    const home = await req('/');
    const csp = home.headers.get('content-security-policy') || '';
    ok('CSP: script-src بدون unsafe-inline', /script-src 'self'/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp), csp.slice(0, 60));
    ok('CSP: بدون unsafe-eval', !/unsafe-eval/.test(csp));
    ok('هدر nosniff', home.headers.get('x-content-type-options') === 'nosniff');
    ok('هدر X-Frame-Options', home.headers.get('x-frame-options') === 'DENY');
  }

  await cool();

  // ---------- ۳) تزریق (NoSQL / JS / سربرگ) ----------
  if (!ONLY || ONLY === 'inject') {
    section('💉 تزریق — NoSQL و عملگرهای Mongo در ورودی');
    // تلاش ورود با عملگر
    const r1 = await post('/api/login', { username: { $ne: null }, password: { $ne: null } });
    ok('ورود با { $ne: null } رد شد', [400, 401, 422].includes(r1.status), 'وضعیت ' + r1.status);
    ok('پاسخ ورود ناموفق هیچ توکنی ندارد', !/"token"/.test(r1.text), r1.text.slice(0, 80));

    const r2 = await post('/api/login', { username: 'admin', password: { $gt: '' } });
    ok('ورود با { $gt: "" } رد شد', [400, 401, 422].includes(r2.status), 'وضعیت ' + r2.status);

    // آلودگی prototype
    const r3 = await post('/api/register', '{"username":"x1","password":"12345678","__proto__":{"polluted":true}}');
    ok('ثبت‌نام با __proto__ → پاسخ ۴۰۰/۴۰۱/۴۰۹/۴۲۹ (نه ۵۰۰)', [200, 400, 401, 409, 422, 429].includes(r3.status), 'وضعیت ' + r3.status);

    // نویسه‌های کنترلی و جهت‌دهی (RLO) در بازخورد
    const r4 = await post('/api/feedback', { text: 'x\u202ey\u0000z', email: 'a@b.com' });
    ok('بازخورد با RLO/بایت صفر → ۲۰۰/۴۲۹/۴۰۰ (نه ۵۰۰)', [200, 400, 429].includes(r4.status), 'وضعیت ' + r4.status);

    // تزریق در پارامتر جست‌وجوی شیء (track)
    const r5 = await req('/api/exam?track[$ne]=x');
    ok('track[$ne] در آزمون → ۲۰۰ یا ۴۰۰ (نه ۵۰۰)', [200, 400].includes(r5.status), 'وضعیت ' + r5.status);

    // تزریق سربرگ (CRLF) در مسیر
    // مسیر با حرف بزرگ ۳۰۱ به شکل کوچک می‌رود؛ پس مقصد ریدایرکت را هم می‌سنجیم
    let r6 = await req('/faults/' + encodeURIComponent('x\r\nSet-Cookie: a=b'));
    if (r6.status === 301) { const loc = r6.headers.get('location') || ''; r6 = await req(loc.startsWith('/') ? loc : '/' + loc); }
    ok('CRLF در مسیر → ۴۰۰/۴۰۴', [400, 404].includes(r6.status), 'وضعیت ' + r6.status);
    ok('پاسخ، هدر Set-Cookie جعلی ندارد', !/a=b/.test(r6.headers.get('set-cookie') || ''));

    // شماره‌ی صفحه/ورودی عددی بزرگ
    const r7 = await req('/api/leaderboard?limit=999999999');
    ok('limit غول‌پیکر → ۲۰۰ یا ۴۰۰ (نه ۵۰۰)', [200, 400].includes(r7.status), 'وضعیت ' + r7.status);
  }

  await cool();

  // ---------- ۴) دور زدن احراز هویت / دسترسی ----------
  if (!ONLY || ONLY === 'auth') {
    section('🔐 دور زدن احراز هویت و دسترسی مدیریت');
    const admins = ['/api/admin/questions', '/api/admin/feedback', '/api/admin/stats', '/api/admin/syllabus'];
    for (const a of admins) {
      const r = await req(a);
      ok('GET ' + a + ' بدون توکن → ۴۰۱', r.status === 401, 'وضعیت ' + r.status);
    }
    const w1 = await post('/api/admin/questions', { q: 'x', options: ['a', 'b'], answer: 0 });
    ok('POST /api/admin/questions بدون توکن → ۴۰۱', w1.status === 401, 'وضعیت ' + w1.status);
    const w2 = await req('/api/admin/questions', { method: 'DELETE' });
    ok('DELETE /api/admin/questions بدون توکن → ۴۰۱', w2.status === 401, 'وضعیت ' + w2.status);

    // توکن جعلی
    for (const t of ['Bearer null', 'Bearer undefined', 'Bearer ' + 'a'.repeat(64), 'Bearer eyJhbGciOiJub25lIn0.eyJ1IjoiYWRtaW4ifQ.']) {
      const r = await req('/api/admin/stats', { headers: { Authorization: t } });
      ok('توکن جعلی رد شد (' + t.slice(0, 20) + '…) → ۴۰۱', r.status === 401, 'وضعیت ' + r.status);
    }

    // توکن کاربر عادی نباید به مدیریت برسد
    const uname = 'atk' + Math.random().toString(36).slice(2, 8);
    const reg = await post('/api/register', { username: uname, password: 'Passw0rd!23' });
    if (reg.status === 200 || reg.status === 201) {
      const tok = JSON.parse(reg.text).token;
      if (tok) {
        const r = await req('/api/admin/stats', { headers: { Authorization: 'Bearer ' + tok } });
        ok('کاربر عادی به /api/admin/stats → ۴۰۳', r.status === 403, 'وضعیت ' + r.status);
      } else skip('کاربر آزمایشی توکن نگرفت');
    } else skip('ثبت‌نام آزمایشی ممکن نشد (' + reg.status + ')');

    // کش نشدن پاسخ‌های حساب
    const me = await req('/api/me', { headers: { Authorization: 'Bearer x' } });
    ok('/api/me بدون توکن → ۴۰۱', me.status === 401, 'وضعیت ' + me.status);
    ok('/api/me با no-store', (me.headers.get('cache-control') || '').includes('no-store'), me.headers.get('cache-control') || '');
  }

  await cool();

  // ---------- ۵) متد و مسیر ----------
  if (!ONLY || ONLY === 'method') {
    section('🚧 متد و مسیر نادرست');
    const r1 = await req('/api/exam', { method: 'DELETE' });
    ok('DELETE /api/exam → ۴۰۵ با هدر Allow', r1.status === 405 && !!r1.headers.get('allow'), r1.status + ' allow=' + r1.headers.get('allow'));
    const r2 = await req('/api/nope');
    ok('مسیر API ناموجود → ۴۰۴', r2.status === 404, 'وضعیت ' + r2.status);
    const r3 = await req('/api/feedback', { method: 'GET' });
    ok('GET /api/feedback → ۴۰۵', r3.status === 405, 'وضعیت ' + r3.status);
    // هدر Origin غیرمجاز نباید CORS بدهد
    const r4 = await req('/api/health', { headers: { Origin: 'https://evil.example' } });
    ok('Origin بیرونی: بدون Access-Control-Allow-Origin', !r4.headers.get('access-control-allow-origin'), r4.headers.get('access-control-allow-origin') || '');
    // درخواست تغییردهنده با Origin ناهم‌خوان (CSRF)
    const r5 = await post('/api/feedback', { text: 'csrf', email: 'a@b.com' }, { Origin: 'https://evil.example', Referer: 'https://evil.example/x' });
    ok('POST با Origin بیرونی رد شد (۴۰۳/۴۰۰)', [400, 403, 429].includes(r5.status), 'وضعیت ' + r5.status);
  }

  console.log('\n' + '─'.repeat(50));
  console.log(`✓ ${pass} موفق، ${fail} ناموفق` + (skipped ? `، ${skipped} رد‌شده` : ''));
  if (fails.length) { console.log('\nموارد ناموفق:'); fails.forEach(f => console.log('  • ' + f)); }
  process.exit(fail ? 1 : 0);
};

main().catch(e => { console.error('خطای غیرمنتظره:', e); process.exit(1); });
