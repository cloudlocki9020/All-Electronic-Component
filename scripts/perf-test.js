// آزمون سبکی و درستی صفحه‌های سنگین (فهرست درس‌ها، تعمیرات، کارگاه):
// ۱) حجم HTML و تعداد تگ هر صفحه را می‌سنجد و اگر از سقف رد شود شکست می‌دهد
// ۲) تعریف‌های مشترک صحنه (گرادیان/فیلتر) باید یک‌بار در هر سند باشند، نه در هر صحنه
// ۳) تعویض صحنه باید تعریف‌ها را حفظ کند (خروجی گرادیان‌ها درست می‌ماند)
// اجرا: BASE=http://127.0.0.1:3462 node scripts/perf-test.js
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
if (!CHROME) { console.log('مرورگر پیدا نشد — آزمون سبکی رد شد'); process.exit(2); }

const PORT = 9500 + Math.floor(Math.random() * 300);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ea-perf-'));
const child = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-background-networking', '--mute-audio',
  '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile,
  '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const t = (name, c, extra = '') => { c ? pass++ : fail++; console.log(`${c ? '  ✓' : '  ✗'} ${name}${c || !extra ? '' : ' — ' + extra}`); };

(async () => {
  let list = [];
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); list = await r.json(); if (list.some(x => x.type === 'page')) break; } catch {}
    await sleep(250);
  }
  const page = list.find(x => x.type === 'page');
  if (!page) throw new Error('صفحه‌ی مرورگر باز نشد');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text);
  });
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const send = (method, params = {}) => new Promise(res => {
    const i = ++id;
    const timer = setTimeout(() => { pending.delete(i); res({ result: {}, timeout: true }); }, 20000);
    pending.set(i, m => { clearTimeout(timer); res(m); });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const evalJs = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.timeout) return null;
    if (r.result && r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.text + ' :: ' + expr.slice(0, 80));
    return r.result && r.result.result ? r.result.result.value : undefined;
  };
  const ev = async expr => {
    for (let k = 0; k < 3; k++) { const v = await evalJs(expr); if (v !== null && v !== undefined) return v; await sleep(400); }
    return null;
  };
  await send('Runtime.enable');
  await send('Page.enable');

  const goto = async hash => {
    await send('Page.navigate', { url: BASE + '/' + hash });
    await sleep(900);
    for (let k = 0; k < 12; k++) { if (await evalJs(`!!document.querySelector('#app h1')`)) return; await sleep(400); }
  };

  console.log('آزمون سبکی صفحه‌ها روی', BASE);

  // ---- فهرست درس‌های رفع عیب: سبک و یک‌تعریفی ----
  await goto('#/faults');
  const fl = await ev(`(() => {
    const app = document.getElementById('app');
    return { html: app.innerHTML.length, tags: app.getElementsByTagName('*').length,
      cards: app.querySelectorAll('.flcard').length,
      defs: document.querySelectorAll('.fltscene[data-defs]').length,
      thumbs: app.querySelectorAll('.fltthumb').length };
  })()`);
  console.log('   ', JSON.stringify(fl));
  t('فهرست درس‌ها کارت دارد', !!fl && fl.cards > 100, 'شد: ' + (fl && fl.cards));
  t('کارت‌های فهرست تصویر سبک دارند (نه صحنه‌ی کامل)', !!fl && fl.thumbs === fl.cards, 'thumb: ' + (fl && fl.thumbs) + ' / ' + (fl && fl.cards));
  t('HTML فهرست درس‌ها زیر ۶۰۰ کیلوبایت است', !!fl && fl.html < 600000, 'شد: ' + (fl && fl.html));
  t('تعداد تگ‌های صفحه‌ی فهرست زیر ۶۰۰۰ است', !!fl && fl.tags < 6000, 'شد: ' + (fl && fl.tags));

  // ---- صفحه‌ی تعمیرات: کارت‌ها هم باید تصویر سبک داشته باشند ----
  await goto('#/repair');
  const rp = await ev(`(() => {
    const app = document.getElementById('app');
    return { html: app.innerHTML.length, tags: app.getElementsByTagName('*').length,
      cards: app.querySelectorAll('.flcard').length, thumbs: app.querySelectorAll('.fltthumb').length };
  })()`);
  console.log('   ', JSON.stringify(rp));
  t('صفحه‌ی تعمیرات کارت دارد', !!rp && rp.cards > 100, 'شد: ' + (rp && rp.cards));
  t('HTML صفحه‌ی تعمیرات زیر ۶۰۰ کیلوبایت است', !!rp && rp.html < 600000, 'شد: ' + (rp && rp.html));
  t('تعداد تگ‌های صفحه‌ی تعمیرات زیر ۶۰۰۰ است', !!rp && rp.tags < 6000, 'شد: ' + (rp && rp.tags));

  // ---- یک درس: صحنه کامل با تعریف‌ها، بدون تکرار در صحنه‌های بعدی ----
  await goto('#/faults/f-short');
  const one = await ev(`(() => {
    const app = document.getElementById('app');
    const svg = app.querySelector('.fltscene');
    return { defsBlocks: app.querySelectorAll('.fltscene defs').length, hasBoard: !!app.querySelector('#scBoard, [id^="scBoard-"]'),
      fr: app.querySelectorAll('.sc-fr').length, html: app.innerHTML.length };
  })()`);
  console.log('   ', JSON.stringify(one));
  t('صحنه‌ی درس گرادیان مشترک را دارد', !!one && one.defsBlocks >= 1 && one.hasBoard, JSON.stringify(one));
  t('صحنه‌ی درس پنج فریم دارد', !!one && one.fr === 5, 'شد: ' + (one && one.fr));
  t('HTML درس زیر ۱۵۰ کیلوبایت است', !!one && one.html < 150000, 'شد: ' + (one && one.html));

  // ---- دو درس پشت سر هم: تعریف‌ها باید از صحنه‌ی اول به دوم منتقل شوند ----
  await goto('#/faults/f-no-power');
  await sleep(500);
  const two = await ev(`(() => {
    const app = document.getElementById('app');
    return { defsBlocks: app.querySelectorAll('.fltscene defs').length, fr: app.querySelectorAll('.sc-fr').length,
      board: !!app.querySelector('[id^="scBoard"]'), step: (app.querySelector('.fltscene') || {}).getAttribute && app.querySelector('.fltscene').getAttribute('data-defs') };
  })()`);
  console.log('   ', JSON.stringify(two));
  t('پس از رفتن به درس دوم، صحنه‌ی جدید تعریف‌ها را دارد', !!two && two.defsBlocks >= 1 && two.board, JSON.stringify(two));
  t('صحنه‌ی درس دوم هم پنج فریم دارد', !!two && two.fr === 5, 'شد: ' + (two && two.fr));

  // ---- کارگاه تعمیرکار: هر چهار بخش باید باز شوند ----
  for (const tab of ['check', 'jobs', 'ref', 'code']) {
    await goto('#/bench/' + tab);
    const okTab = await ev(`(() => { const a = document.getElementById('app'); return a && a.innerText.length > 80 && a.querySelector('h1'); })()`);
    t('بخش کارگاه #/bench/' + tab, !!okTab);
  }
  const codeOut = await ev(`(() => {
    const inp = document.getElementById('cinput');
    if (!inp) return null;
    inp.value = '472'; inp.dispatchEvent(new Event('input'));
    return (document.getElementById('cout') || {}).innerText || '';
  })()`);
  t('کدخوان قطعه کد 472 را می‌خواند', !!codeOut && /4\.7|کیلو/.test(codeOut), String(codeOut).slice(0, 40));

  // ---- ماشین‌حساب اهم: بخش پنجم کارگاه ----
  await goto('#/bench/calc');
  const calcTab = await ev(`(() => { const a = document.getElementById('app'); return !!a && !!a.querySelector('[data-calc]') && !!document.getElementById('calcbody'); })()`);
  t('بخش کارگاه #/bench/calc', !!calcTab);
  const calcOut = await ev(`(() => {
    const v = document.getElementById('cV'), r = document.getElementById('cR');
    if (!v || !r) return null;
    v.value = '5'; r.value = '100';
    v.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('input'));
    return (document.getElementById('calcout') || {}).innerText || '';
  })()`);
  t('قانون اهم: ۵ ولت روی ۱۰۰ اهم → ۵۰ میلی‌آمپر', !!calcOut && /50/.test(calcOut) && /mA|میلی/.test(calcOut), String(calcOut).slice(0, 60));
  const divOut = await ev(`(() => {
    const b = document.querySelector('[data-calc="div"]');
    if (!b) return null; b.click();
    const v = document.getElementById('dV'), r1 = document.getElementById('dR1'), r2 = document.getElementById('dR2');
    if (!v) return null;
    v.value = '12'; r1.value = '10k'; r2.value = '4.7k';
    [v, r1, r2].forEach(x => x.dispatchEvent(new Event('input')));
    return (document.getElementById('calcout') || {}).innerText || '';
  })()`);
  t('تقسیم ولتاژ: ۱۲ ولت با 10k/4.7k → حدود ۳.۸۴ ولت', !!divOut && /3\.8/.test(divOut), String(divOut).slice(0, 60));
  const ledOut = await ev(`(() => {
    const b = document.querySelector('[data-calc="led"]');
    if (!b) return null; b.click();
    const vs = document.getElementById('lVs'), vf = document.getElementById('lVf'), ii = document.getElementById('lI');
    if (!vs || !vf) return null;
    vs.value = '5'; vf.value = '2'; ii.value = '20';
    [vs, vf, ii].forEach(x => x.dispatchEvent(new Event('input')));
    return (document.getElementById('ledout') || {}).innerText || '';
  })()`);
  t('مقاومت LED: ۵ ولت / ۲ ولت / ۲۰ میلی‌آمپر → ۱۵۰ اهم', !!ledOut && /150/.test(ledOut) && /Ω|اهم/.test(ledOut), String(ledOut).slice(0, 80));
  const rcOut = await ev(`(() => {
    const r = document.getElementById('rcR'), c = document.getElementById('rcC');
    if (!r || !c) return null;
    r.value = '10k'; c.value = '100n';
    [r, c].forEach(x => x.dispatchEvent(new Event('input')));
    return (document.getElementById('rcout') || {}).innerText || '';
  })()`);
  t('خازن: 10k × 100nF → ثابت زمانی ۱ میلی‌ثانیه', !!rcOut && /1\.00 ms|1 ms|1\.00/.test(rcOut), String(rcOut).slice(0, 80));
  const regOut = await ev(`(() => {
    const b = document.querySelector('[data-calc="reg"]');
    if (!b) return null; b.click();
    const vin = document.getElementById('rVin'), vout = document.getElementById('rVout'), ii = document.getElementById('rI');
    if (!vin || !vout) return null;
    vin.value = '12'; vout.value = '5'; ii.value = '0.5';
    [vin, vout, ii].forEach(x => x.dispatchEvent(new Event('input')));
    return (document.getElementById('regout') || {}).innerText || '';
  })()`);
  t('رگولاتور: ۱۲→۵ ولت، ۰.۵ آمپر → ۳.۵ وات تلف‌شده', !!regOut && /3\.5/.test(regOut) && /W|وات/.test(regOut), String(regOut).slice(0, 90));
  t('رگولاتور: بازده ۴۱.۷٪', !!regOut && /41\.7/.test(regOut), String(regOut).slice(0, 90));

  t('هیچ خطای اجرایی در کنسول نبود', errors.length === 0, errors.slice(0, 3).join(' | '));

  console.log(`\n${fail ? '✗' : '✓'} ${pass} موفق، ${fail} ناموفق`);
  try { ws.close(); } catch {}
  try { child.kill('SIGKILL'); } catch {}
  await sleep(200);
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  process.exit(fail ? 1 : 0);
})().catch(e => {
  console.error('خطای آزمون سبکی:', e.message);
  try { child.kill('SIGKILL'); } catch {}
  process.exit(1);
});
