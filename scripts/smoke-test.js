// آزمون دودی روی سرور در حال اجرا (نیاز به Node 18 به بالا):
//   1) در یک ترمینال:  npm start
//   2) در ترمینال دیگر: npm run smoke        (یا BASE=http://host:3000 npm run smoke)
// کاربر آزمایشی با پیشوند smoke_ و بازخورد با پیشوند [smoke] ساخته می‌شود؛ بعداً در mongosh پاک کنید:
//   db.users.deleteMany({username:/^smoke_/}); db.feedbacks.deleteMany({text:/^\[smoke\]/})
// محدودیت نرخ سرور روی IP است (۱۰ تلاش ناموفق ورود/ثبت‌نام، ۴۰ تصحیح آزمون و ۸ بازخورد در ۱۵ دقیقه).
// چون این آزمون هر بار یک ۴۰۱ واقعی می‌سازد، پنجره‌ی ۱۵ دقیقه‌ای با چند اجرای پیاپی پر می‌شود و
// نتیجه ۴۲۹ می‌گیرد؛ اگر اجرا به ۴۲۹ خورد، ۱۵ دقیقه صبر کنید یا سطل‌های lim:/api: را در mongosh پاک کنید:
//   db.ratelimits.deleteMany({key:/^(lim|api):/})
const BASE = process.env.BASE || 'http://localhost:3000';
let pass = 0, fail = 0;
const t = (name, c, extra = '') => { c ? pass++ : fail++; console.log(`${c ? '  ✓' : '  ✗'} ${name}${c || !extra ? '' : ' — ' + extra}`); };
const call = async (method, url, body, token) => {
  const r = await fetch(BASE + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let data = null; try { data = await r.clone().json(); } catch { data = await r.text(); }
  return { status: r.status, data, headers: r.headers };
};

(async () => {
  console.log('آزمون دودی روی', BASE);
  const h = await call('GET', '/healthz').catch(() => null);
  if (!h) { console.log('✗ سرور در دسترس نیست. اول npm start را اجرا کنید.'); process.exit(1); }
  t('healthz', h.status === 200);
  t('healthz بدون کش', /no-store/.test(String(h.headers.get('cache-control') || '')));
  t('هدرهای امنیتی', !!h.headers.get('content-security-policy') && h.headers.get('x-content-type-options') === 'nosniff');
  const hl = await call('GET', '/api/health');
  t('/api/health', hl.status === 200 && hl.data && hl.data.ok === true && hl.data.faults > 0 && hl.data.parts > 0);

  console.log('\nسئو (نقشه‌ی سایت و ربات‌ها)');
  const sm = await fetch(BASE + '/sitemap.xml');
  const sx = await sm.text();
  const locs = [...sx.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  t('sitemap.xml: ۲۰۰ و XML', sm.status === 200 && sx.startsWith('<?xml'));
  t('sitemap.xml: نشانی‌ها مطلق و بی‌تکراری', locs.length > 100 && new Set(locs).size === locs.length && locs.every(l => /^https?:\/\//.test(l)));
  const lms = [...new Set([...sx.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]))];
  t('sitemap.xml: lastmod معتبر (YYYY-MM-DD)', lms.length > 0 && lms.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  const rb = await fetch(BASE + '/robots.txt');
  const rt = await rb.text();
  t('robots.txt: ۲۰۰ و Sitemap معرفی شده', rb.status === 200 && /Sitemap:/.test(rt) && /Disallow: \/api\//.test(rt));
  const up = await fetch(BASE + '/FAULTS', { redirect: 'manual' });
  t('مسیر با حروف بزرگ ۳۰۱ به شکل کوچک', up.status === 301 && (up.headers.get('location') || '').endsWith('/faults'));

  console.log('\nمحتوا');
  const fl = await call('GET', '/api/faults'); t('فهرست درس‌های رفع عیب', Array.isArray(fl.data) && fl.data.length >= 15, 'تعداد: ' + (fl.data && fl.data.length));
  t('درس رفع عیب ناموجود ۴۰۴', (await call('GET', '/api/faults/__nope__')).status === 404);
  t('فهرست درس‌ها/ماموریت‌های شبکه حذف شده', (await call('GET', '/api/lessons')).status === 404 && (await call('GET', '/api/scenarios')).status === 404);
  const cn = await call('GET', '/api/counts'); t('شمارش‌ها الکترونیکی است', cn.data && cn.data.faults >= 15 && cn.data.parts >= 400);


  console.log('\nقطعات الکترونیکی');
  const pt = await call('GET', '/api/parts');
  t('فهرست قطعات', Array.isArray(pt.data) && pt.data.length >= 200, 'تعداد: ' + (pt.data && pt.data.length));
  const p1 = pt.data && pt.data.find(x => /AMS1117/i.test(x.en));
  t('قطعه‌ی AMS1117 در فهرست', !!p1);
  if (p1) { const d = await call('GET', '/api/parts/' + encodeURIComponent(p1.en)); t('جزئیات قطعه', d.status === 200 && d.data.pins.length > 0); }
  t('قطعه‌ی ناموجود ۴۰۴', (await call('GET', '/api/parts/__nope__')).status === 404);

  // اگر سطل محدودیت نرخ پر باشد، تست‌های ورود و آزمون ۴۲۹ می‌گیرند نه ۴۰۱/۴۰۰؛ یک‌بار به کاربر بگو
  let warned429 = false;
  var note429 = (r) => { if (r.status === 429 && !warned429) { warned429 = true; console.log('  ⚠ محدودیت نرخ سرور فعال است (۴۲۹). ۱۵ دقیقه صبر کنید یا سطل‌های lim:/api: را پاک کنید.'); } };
  console.log('\nحساب کاربری');
  const u = 'smoke_' + Math.random().toString(36).slice(2, 8), pw = 'pass-' + Math.random().toString(36).slice(2, 8);
  t('ثبت‌نام با رمز کوتاه رد می‌شود', (await call('POST', '/api/register', { username: u, password: '123' })).status === 400);
  t('ثبت‌نام با رمز رایج رد می‌شود', (await call('POST', '/api/register', { username: u, password: '12345678' })).status === 400);
  t('ثبت‌نام با رمز فقط عددی رد می‌شود', (await call('POST', '/api/register', { username: u, password: '87451236' })).status === 400);
  t('ثبت‌نام با رمز غیررشته رد می‌شود (نه ۵۰۰)', (await call('POST', '/api/register', { username: 'okname', password: { a: 1 } })).status === 400);
  t('ثبت‌نام با نام نامعتبر رد می‌شود', (await call('POST', '/api/register', { username: 'a b', password: pw })).status === 400);
  const reg = await call('POST', '/api/register', { username: u, password: pw }); t('ثبت‌نام', reg.status === 200 && !!reg.data.token);
  t('ثبت‌نام تکراری ۴۰۹', (await call('POST', '/api/register', { username: u, password: pw })).status === 409);
  const wl = await call('POST', '/api/login', { username: u, password: 'wrong-pass' }); note429(wl); t('ورود با رمز غلط ۴۰۱', wl.status === 401);
  const login = await call('POST', '/api/login', { username: u, password: pw }); note429(login); t('ورود', login.status === 200 && !!login.data.token);
  const tok = login.data.token;
  t('me بدون توکن ۴۰۱', (await call('GET', '/api/me')).status === 401);

  console.log('\nپیشرفت');
  // در آکادمی الکترونیک «پیشرفت» یعنی ستاره‌ی درس‌های رفع عیب و آزمون؛ درس/ماموریت شبکه‌ای حذف شده است
  const fls = await call('GET', '/api/faults');
  const fids = fls.data.map(f => f.id);
  t('درس‌های رفع عیب شناسه‌ی یکتا دارند', new Set(fids).size === fids.length && fids.length >= 15);
  t('امتیاز نامعتبر ۴۰۰', (await call('POST', '/api/score', { slug: fids[0], stars: 5 }, tok)).status === 400);
  t('امتیاز به درس ناموجود ۴۰۰', (await call('POST', '/api/score', { slug: '__nope__', stars: 2 }, tok)).status === 400);
  t('ثبت امتیاز درس رفع عیب', (await call('POST', '/api/score', { slug: fids[0], stars: 3 }, tok)).status === 200);
  // همگام‌سازی همزمان (مثل مرورگری که چند درس محلی دارد) نباید چیزی را گم کند
  const par = fids.slice(1, 6);
  await Promise.all(par.map(s => call('POST', '/api/score', { slug: s, stars: 2 }, tok)));
  const mp = await call('GET', '/api/me', null, tok);
  t('۵ امتیاز همزمان همه ذخیره می‌شوند', par.every(s => mp.data.stars[s] === 2), JSON.stringify(mp.data.stars));
  t('امتیاز کمتر، امتیاز بهتر را پایین نمی‌آورد', (await call('POST', '/api/score', { slug: fids[0], stars: 1 }, tok)).status === 200 && (await call('GET', '/api/me', null, tok)).data.stars[fids[0]] === 3);
  const me = await call('GET', '/api/me', null, tok);
  t('me: ستاره و فعالیت و streak', me.data.stars[fids[0]] === 3 && me.data.activity.streak >= 1);
  // جدول امتیازات ۵۰ نفر اول را برمی‌گرداند؛ کاربر تازه‌امتیاز باید با توکن خودش در آن دیده شود
  const lb = await call('GET', '/api/leaderboard', null, tok); t('جدول امتیازات شامل کاربر', Array.isArray(lb.data) && lb.data.some(x => x.username === u));
  t('کاربر در جدول امتیازات فقط یک بار می‌آید', lb.data.filter(x => x.username === u).length === 1);

  console.log('\nآزمون');
  const ex = await call('GET', '/api/exam'); t('۱۰ سؤال بدون پاسخ', ex.data.length === 10 && ex.data.every(q => !('answer' in q) && !('why' in q)));
  const et = await call('GET', '/api/exam/tracks');
  t('شمارش بانک آزمون هر مسیر', et.status === 200 && et.data.tracks.every(x => x.count > 0) && et.data.part > 0, JSON.stringify(et.data).slice(0, 160));
  const exT = await call('GET', '/api/exam?track=repair');
  t('آزمون مسیر repair سؤال می‌دهد', Array.isArray(exT.data) && exT.data.length > 0 && exT.data.every(q => !('answer' in q)));
  t('آزمون مسیر نامعتبر ۴۰۰ نیست (فیلتر بی‌اثر)', (await call('GET', '/api/exam?track=zzz')).status === 200);
  const ids = ex.data.map(q => q._id), answers = Object.fromEntries(ids.map(i => [i, 0]));
  const gr = await call('POST', '/api/exam/grade', { ids, answers }, tok);
  t('تصحیح آزمون', gr.status === 200 && typeof gr.data.pct === 'number' && gr.data.review.length === 10 && gr.data.mode === 'exam', JSON.stringify(gr.data).slice(0, 120));
  t('کارنامه شامل پاسخ و مبحث', gr.data.review.every(r => typeof r.answer === 'number') && gr.data.topics.length > 0);
  for (const trk of ['board', 'part', 'power', 'signal']) {          // آزمون جدا برای هر مسیر الکترونیک
    const ex = await call('GET', '/api/exam?track=' + trk);
    t(`آزمون ${trk}: سؤال می‌دهد`, Array.isArray(ex.data) && ex.data.length > 0 && ex.data.length <= 10 && ex.data.every(q => !('answer' in q)));
    const g = await call('POST', '/api/exam/grade', { ids: ex.data.map(q => q._id), answers: {}, track: trk }, tok);
    t(`تصحیح آزمون ${trk}`, g.status === 200 && g.data.track === trk);
  }
  const meTracks = (await call('GET', '/api/me', null, tok)).data;
  t('نمره‌ی هر مسیر جدا ذخیره می‌شود', ['board', 'part', 'power', 'signal'].every(k => meTracks.exam && meTracks.exam[k] && meTracks.exam[k].attempts >= 1));
  const me2 = await call('GET', '/api/me', null, tok);
  t('بهترین نمره‌ی کلی ثبت می‌شود', typeof me2.data.exam.best === 'number' && typeof me2.data.exam.last === 'number', JSON.stringify(me2.data.exam));
  // دو آزمون همزمان هر دو باید شمرده شوند
  const before = (await call('GET', '/api/me', null, tok)).data.exam.attempts;
  await Promise.all([call('POST', '/api/exam/grade', { ids, answers }, tok), call('POST', '/api/exam/grade', { ids, answers }, tok)]);
  const after = (await call('GET', '/api/me', null, tok)).data.exam;
  t('دو آزمون همزمان هر دو شمرده می‌شوند', after.attempts === before + 2, `قبل ${before}، بعد ${after.attempts}`);
  t('بهترین نمره از آخرین نمره پایین‌تر نمی‌رود', after.best >= after.last);
  t('ورودی نامعتبر ۴۰۰', (await call('POST', '/api/exam/grade', { ids: ['zzz'], answers: {} })).status === 400);
  t('پاسخ غیرعددی در آزمون رد می‌شود', (await call('POST', '/api/exam/grade', { ids, answers: { [ids[0]]: 'x' } })).status === 400);
  const rv = await call('GET', '/api/exam/review', null, tok); t('مرور اشتباه‌ها', Array.isArray(rv.data) && rv.data.length > 0 && rv.data.every(q => !('answer' in q)));
  if (rv.data.length) { const gr2 = await call('POST', '/api/exam/grade', { ids: rv.data.map(q => q._id), answers: {}, review: true }, tok); t('تصحیح مرور (mode=review)', gr2.data.mode === 'review'); }
  t('مرور بدون ورود ۴۰۱', (await call('GET', '/api/exam/review')).status === 401);

  console.log('\nورودی‌های مخرب');
  const bj = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad json' });
  t('JSON خراب → ۴۰۰ با پاسخ JSON', bj.status === 400 && (await bj.json().catch(() => ({}))).error !== undefined);
  t('slug غیررشته در امتیاز رد می‌شود', (await call('POST', '/api/score', { slug: { $ne: null }, stars: 3 }, tok)).status === 400);
  t('تصحیح آزمون با بیش از ۲۰ سؤال رد می‌شود', (await call('POST', '/api/exam/grade', { ids: Array(25).fill('a'.repeat(24)), answers: {} })).status === 400);
  const gEmpty = await call('POST', '/api/exam/grade', { ids: [], answers: {} });
  t('۴۰۰ آزمون: پیام خالی‌بودن فهرست روشن است', gEmpty.status === 400 && /خالی/.test(String(gEmpty.data && gEmpty.data.error)));
  const gNope = await call('POST', '/api/exam/grade', { ids: ['f:__nope__:1'], answers: {} });
  t('۴۰۰ آزمون: پیام شناسه‌ی ناموجود روشن است', gNope.status === 400 && /شناسه/.test(String(gNope.data && gNope.data.error)));
  t('نام کاربری شی‌گونه در ورود رد می‌شود', (await call('POST', '/api/login', { username: { $ne: null }, password: pw })).status === 401);
  const nl1 = await call('POST', '/api/login', { username: 'smoke_nobody_here', password: 'whatever' }); note429(nl1); t('ورود با نام کاربری ناموجود ۴۰۱ (نه ۵۰۰)', nl1.status === 401);
  const nl2 = await call('POST', '/api/login', { username: u, password: 'x'.repeat(200) }); note429(nl2); t('ورود با رمز خیلی بلند ۴۰۱ (نه ۵۰۰)', nl2.status === 401);

  console.log('\nبازخورد و مدیریت');
  t('بازخورد کوتاه رد می‌شود', (await call('POST', '/api/feedback', { kind: 'fault', ref: 'x', text: 'a' })).status === 400);
  t('بازخورد با نوع نامعتبر رد می‌شود', (await call('POST', '/api/feedback', { kind: 'hack', ref: 'x', text: '[smoke] متن' })).status === 400);
  const fb = await call('POST', '/api/feedback', { kind: 'fault', ref: fids[0], text: '[smoke] آزمایش خودکار' }, tok); note429(fb); t('بازخورد معتبر', fb.status === 200);
  const sy = await call('GET', '/api/syllabus'); t('سرفصل‌ها (عمومی)', sy.status === 200 && 'value' in sy.data);
  t('ویرایش سرفصل با کاربر عادی ۴۰۳', (await call('PUT', '/api/admin/syllabus', { value: [] }, tok)).status === 403);
  t('خلاصه‌ی هفتگی با کاربر عادی ۴۰۳', (await call('POST', '/api/admin/digest', { send: false }, tok)).status === 403);
  t('مدیریت بدون ورود ۴۰۱', (await call('GET', '/api/admin/stats')).status === 401);
  t('مدیریت با کاربر عادی ۴۰۳', (await call('GET', '/api/admin/stats', null, tok)).status === 403);
  t('مدیریت: ساخت سؤال با کاربر عادی ۴۰۳', (await call('POST', '/api/admin/questions', { topic: 'x', q: 'x', options: ['a', 'b'], answer: 0 }, tok)).status === 403);

  console.log(`\n${fail ? '✗' : '✓'} ${pass} موفق، ${fail} ناموفق`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('خطای غیرمنتظره:', e); process.exit(1); });
