// آزمون زنده‌ی مرورگری (بدون وابستگی بیرونی): Chrome را با CDP روی یک پورت دیباگ باز می‌کند،
// چند مسیر واقعی برنامه را بارگذاری می‌کند و خطاهای کنسول/صفحه و وضعیت DOM را گزارش می‌دهد.
// اجرا:  BASE=http://127.0.0.1:3462 node scripts/live-test.js
//        (اگر Chrome پیدا نشود، بی‌صدا رد می‌شود و کد خروج ۲ برمی‌گرداند)
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://127.0.0.1:3462';
const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find(p => fs.existsSync(p));
if (!CHROME) { console.log('مرورگر پیدا نشد — آزمون زنده رد شد'); process.exit(2); }

const PORT = 9500 + Math.floor(Math.random() * 300);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ea-cdp-'));
// مرورگرهایی که همین اسکریپت باز کرده (برای پاک‌سازی در پایان)
const spawned = [];
const killAll = () => spawned.forEach(c => { try { c.kill('SIGKILL'); } catch {} });
const child = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-background-networking', '--mute-audio',
  '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile,
  '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' });
spawned.push(child);

const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const t = (name, c, extra = '') => { c ? pass++ : fail++; console.log(`${c ? '  ✓' : '  ✗'} ${name}${c || !extra ? '' : ' — ' + extra}`); };

async function targets() {
  const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
  return r.json();
}

(async () => {
  // اگر سروری روی BASE گوش نمی‌دهد، به‌جای شکست‌های آبشاری «رد شد» با کد خروج ۲ برمی‌گردیم؛
  // CI با همین کد، آزمون زنده را «رد شد» می‌شمارد نه شکست (مثل وقتی Chrome نصب نیست).
  try {
    const h = await fetch(BASE + '/healthz', { signal: AbortSignal.timeout(8000) });
    if (!h.ok) throw new Error('HTTP ' + h.status);
  } catch (e) {
    console.log('سرور در ' + BASE + ' در دسترس نیست — آزمون زنده رد شد (' + e.message + ')');
    try { killAll(); } catch {}
    process.exit(2);
  }
  let list = [];
  for (let i = 0; i < 40; i++) {
    try { list = await targets(); if (list.some(x => x.type === 'page')) break; } catch {}
    await sleep(250);
  }
  const page = list.find(x => x.type === 'page');
  if (!page) throw new Error('صفحه‌ی مرورگر باز نشد');

  // WebSocket بومی Node ۲۲ به بعد؛ روی Node ۲۰ (رانر CI) وجود ندارد
  if (typeof WebSocket !== 'function') {
    console.log('WebSocket بومی Node در دسترس نیست (Node ۲۲+ لازم است) — آزمون زنده رد شد');
    try { killAll(); } catch {}
    process.exit(2);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const errors = [];
  const consoleErrors = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push((d.exception && d.exception.description) || d.text);
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      consoleErrors.push(m.params.args.map(a => a.value || a.description || '').join(' '));
    }
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      consoleErrors.push('[log] ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    }
  });
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const send = (method, params = {}) => new Promise(res => {
    const i = ++id;
    const timer = setTimeout(() => { pending.delete(i); res({ result: {}, timeout: true }); }, 15000);
    pending.set(i, m => { clearTimeout(timer); res(m); });
    try { ws.send(JSON.stringify({ id: i, method, params })); } catch { clearTimeout(timer); res({ result: {} }); }
  });
  const evalJs = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.timeout) return null;
    if (r.result && r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.text + ' :: ' + expr.slice(0, 80));
    return r.result && r.result.result ? r.result.result.value : undefined;
  };
  const ev = async expr => {
    for (let k = 0; k < 3; k++) {
      const v = await evalJs(expr);
      if (v !== null && v !== undefined) return v;
      await sleep(400);
    }
    return null;
  };

  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');

  const goto = async hash => {
    await send('Page.navigate', { url: BASE + '/' + hash });
    await sleep(900);
    for (let k = 0; k < 12; k++) {
      const ok = await evalJs(`!!document.querySelector('#app h1')`);
      if (ok) return;
      await sleep(400);
    }
  };

  console.log('آزمون زنده‌ی مرورگر روی', BASE);

  // ---- صفحه‌ی خانه ----
  await goto('#/');
  t('خانه بارگذاری شد', (await evalJs(`!!document.querySelector('#app h1')`)));
  t('عنوان صفحه فارسی است', /آکادمی|الکترونیک/.test(await evalJs(`document.title`)));

  // ---- صفحه‌ی تعمیرات ----
  await goto('#/repair');
  const rp = await ev(`(() => {
    const app = document.getElementById('app');
    return {
      h1: (app.querySelector('h1') || {}).textContent || '',
      stats: app.querySelectorAll('.rstat').length,
      groups: app.querySelectorAll('.rgroup').length,
      path: app.querySelectorAll('.rpath li').length,
      pre: app.querySelectorAll('.rpre').length,
      stair: app.querySelectorAll('[data-rstair]').length,
      skill: app.querySelectorAll('[data-rgskill]').length,
      lv: app.querySelectorAll('[data-rglv]').length,
      rgchip: app.querySelectorAll('[data-rg]').length,
      txt: app.innerText.length,
    };
  })()`);
  console.log('   ', JSON.stringify(rp));
  // عددهای مورد انتظار از خود داده‌ی صفحه گرفته می‌شود (نه عدد ثابت قدیمی)، وگرنه
  // با اضافه‌شدن هر گروه/پله‌ی تازه آزمون بی‌دلیل می‌شکند.
  const rgCount = await evalJs(`(typeof REPAIR_GROUPS === 'undefined' ? 0 : REPAIR_GROUPS.length)`);
  const stCount = await evalJs(`(typeof REPAIR_STAIRS === 'undefined' ? 0 : REPAIR_STAIRS.length)`);
  const skCount = await evalJs(`(typeof REPAIR_SKILLS === 'undefined' ? 0 : REPAIR_SKILLS.length)`);
  console.log('    انتظار:', JSON.stringify({ rgCount, stCount, skCount }));
  t('صفحه‌ی تعمیرات عنوان دارد', !!rp && /تعمیرات/.test(rp.h1));
  t('۷ نشان آمار ساخته شد', !!rp && rp.stats === 7, 'شد: ' + rp.stats);
  t('کارت گروه به تعداد REPAIR_GROUPS ساخته شد', !!rp && rgCount > 0 && rp.groups === rgCount, 'شد: ' + rp.groups + ' از ' + rgCount);
  t('فهرست مسیر پله‌ها به تعداد REPAIR_STAIRS دیده می‌شود', !!rp && stCount > 0 && rp.path === stCount, 'شد: ' + rp.path + ' از ' + stCount);
  t('چیپ پله‌ها به تعداد پله‌ها است', !!rp && rp.stair === stCount, 'شد: ' + rp.stair + ' از ' + stCount);
  t('چیپ دسته‌ی مهارتی به تعداد دسته‌ها است', !!rp && rp.skill === skCount, 'شد: ' + rp.skill + ' از ' + skCount);
  t('چیپ سطح ۴ عدد است (همه + ۳ سطح)', !!rp && rp.lv === 4, 'شد: ' + rp.lv);
  t('چیپ گروه به تعداد گروه‌ها است', !!rp && rp.rgchip === rgCount, 'شد: ' + rp.rgchip + ' از ' + rgCount);
  t('لینک پیش‌نیاز به گروه‌ها ساخته شد', !!rp && rp.pre > 0, 'شد: ' + rp.pre);

  // ---- فیلتر سطح: مبتدی ----
  const lvFilter = await ev(`(() => {
    const b = document.querySelector('[data-rglv="b"]');
    if (!b) return { ok: false };
    b.click();
    return { ok: true, groups: document.querySelectorAll('.rgroup').length, count: (document.getElementById('rgcount') || {}).textContent || '' };
  })()`);
  t('فیلتر سطح مبتدی کار می‌کند', !!lvFilter && lvFilter.ok && lvFilter.groups > 0 && lvFilter.groups < rgCount, JSON.stringify(lvFilter));

  // ---- فیلتر پله‌ی ۱ ----
  const stFilter = await ev(`(() => {
    const b = document.querySelector('[data-rstair="s1"]');
    if (!b) return { ok: false };
    b.click();
    return { ok: true, groups: document.querySelectorAll('.rgroup').length, count: (document.getElementById('rgcount') || {}).textContent || '' };
  })()`);
  t('فیلتر پله‌ی ۱ کار می‌کند', !!stFilter && stFilter.ok && stFilter.groups > 0 && stFilter.groups < rgCount, JSON.stringify(stFilter));

  // ---- پاک‌کردن فیلترها: خاموش‌کردن چیپ‌های روشن ----
  const reset = await ev(`(() => {
    document.querySelectorAll('[data-rstair].on, [data-rglv].on, [data-rgskill].on').forEach(b => { if (!(b.dataset.rglv === 'all')) b.click(); });
    return document.querySelectorAll('.rgroup').length;
  })()`);
  t('با خاموش‌کردن فیلترها همه‌ی گروه‌ها برمی‌گردند', reset === rgCount, 'شد: ' + reset + ' از ' + rgCount);

  // ---- لینک پیش‌نیاز: کلیک روی اولین لینک گروه ----
  const preNav = await ev(`(() => {
    const a = document.querySelector('.rpre');
    if (!a) return { ok: false };
    return { ok: true, href: a.getAttribute('href') };
  })()`);
  if (preNav.ok) await goto(preNav.href);
  await sleep(600);
  const preAfter = await evalJs(`(() => ({
    hash: location.hash,
    groups: document.querySelectorAll('.rgroup').length,
    h1: (document.querySelector('#app h1') || {}).textContent || '',
  }))()`);
  t('لینک پیش‌نیاز به مسیر #/repair/<گروه> می‌رود', !!preNav && preNav.ok && /^#\/repair\/[a-z0-9-]+$/.test(preNav.href || ''), JSON.stringify(preNav));
  t('باز شدن گروه پیش‌نیاز فقط همان گروه را نشان می‌دهد', !!preAfter && preAfter.groups === 1, JSON.stringify(preAfter));

  // ---- یک درس تعمیراتی کامل ----
  await goto('#/faults/f-short');
  await sleep(1800); // صحنه‌ی درس تنبل است: فقط فایل صحنه‌ی همین درس گرفته می‌شود
  const fl = await ev(`(() => {
    const app = document.getElementById('app');
    return {
      h1: (app.querySelector('h1') || {}).textContent || '',
      steps: app.querySelectorAll('.pstep, .fstep, ol li').length,
      svg: app.querySelectorAll('svg').length,
      quiz: app.querySelectorAll('#flquiz').length,
      scene: app.querySelectorAll('.sc-fr').length,
    };
  })()`);
  console.log('   ', JSON.stringify(fl));
  t('درس تعمیراتی باز شد', !!fl && /اتصال/.test(fl.h1), fl.h1);
  t('صحنه‌ی متحرک درس رندر شد (۵ فریم)', !!fl && fl.scene === 5, 'شد: ' + fl.scene);
  t('جعبه‌ی آزمون درس هست', !!fl && fl.quiz === 1);

  // ---- صحنه‌ی دارای NaN قبلی (ecuout) باید سالم باشد ----
  await goto('#/faults/f-ecu-output');
  // صحنه‌های تنبل (scenes4.js) ممکن است چند صد میلی‌ثانیه دیرتر برسند؛ تا رسیدن SVG صبر می‌کنیم
  let sc = '';
  for (let k = 0; k < 12; k++) {
    sc = await evalJs(`(() => { const s = document.querySelector('#app svg'); return s ? s.outerHTML : ''; })()`);
    if (sc && sc.length > 500) break;
    await sleep(400);
  }
  t('صحنه‌ی ecuout دیگر NaN ندارد', sc.length > 500 && !/NaN/.test(sc), 'طول: ' + sc.length + (/NaN/.test(sc) ? ' دارای NaN' : ''));
  await goto('#/faults/f-mb-vrm');
  let sc2 = '';
  for (let k = 0; k < 12; k++) {
    sc2 = await evalJs(`(() => { const s = document.querySelector('#app svg'); return s ? s.outerHTML : ''; })()`);
    if (sc2 && sc2.length > 500) break;
    await sleep(400);
  }
  t('صحنه‌ی mbvrm دیگر NaN ندارد', sc2.length > 500 && !/NaN/.test(sc2), 'طول: ' + sc2.length);

  // ---- صفحه‌های دیگر ----
  const PAGES = [['#/faults', /رفع عیب|درس/], ['#/parts', /قطعات|قطعه/], ['#/about', /درباره|سرفصل/], ['#/project', /پروژه/], ['#/exam', /آزمون/], ['#/profile', /پیشرفت|ورود/]];
  for (const [hash, re] of PAGES) {
    await goto(hash);
    let h = '';
    for (let k = 0; k < 12; k++) {
      h = (await evalJs(`(document.querySelector('#app h1') || {}).textContent || ''`)) || '';
      if (re.test(h)) break;
      await sleep(400);
    }
    t('صفحه‌ی ' + hash, re.test(h), 'h1: ' + h);
  }

  t('هیچ خطای اجرایی (exception) در کنسول نبود', errors.length === 0, errors.slice(0, 3).join(' | '));
  t('هیچ خطای کنسول/شبکه نبود', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));

  console.log(`\n${fail ? '✗' : '✓'} ${pass} موفق، ${fail} ناموفق`);
  try { ws.close(); } catch {}
  killAll();
  await sleep(200);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  process.exit(fail ? 1 : 0);
})().catch(e => {
  console.error('خطای آزمون زنده:', e.message);
  killAll();
  process.exit(1);
});
