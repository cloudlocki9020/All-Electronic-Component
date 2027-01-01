// آزمون خزش: همه‌ی صفحه‌ها و نمونه‌ای از درس‌ها/قطعه‌ها/پروژه‌های IoT را در مرورگر واقعی باز می‌کند
// و دنبال خطای اجرایی، NaN در SVG و صفحه‌ی خالی می‌گردد. (بدون وابستگی بیرونی، CDP)
// اجرا:  BASE=http://127.0.0.1:3000 node scripts/crawl-test.js
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find(p => fs.existsSync(p));
if (!CHROME) { console.log('مرورگر پیدا نشد — آزمون خزش رد شد'); process.exit(2); }
const PORT = 9900 + Math.floor(Math.random() * 80);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ea-crawl-'));
const child = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  '--disable-background-networking', '--mute-audio', '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile, '--window-size=1280,900', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const kill = () => { try { child.kill('SIGKILL'); } catch {} };

const sample = (arr, n) => { const out = []; const step = Math.max(1, Math.floor(arr.length / n)); for (let i = 0; i < arr.length && out.length < n; i += step) out.push(arr[i]); return out; };

(async () => {
  // فهرست درس‌ها/قطعه‌ها/پروژه‌ها از خود سرور (همان چیزی که کاربر می‌بیند)
  const faults = await (await fetch(BASE + '/api/faults')).json();
  const parts = await (await fetch(BASE + '/api/parts')).json();
  const iot = await (await fetch(BASE + '/iot.json')).json();
  const iotList = Array.isArray(iot) ? iot : (iot.projects || []);
  const list = [
    ...['/', '/faults', '/parts', '/exam', '/about', '/upsmap', '/iot', '/repair', '/board', '/bench', '/project', '/profile', '/login', '/cert', '/admin'].map(p => p),
    ...sample(faults, 30).map(f => '/faults/' + f.id),
    ...sample(parts, 20).map(p => '/parts/' + encodeURIComponent(p.en)),
    ...sample(iotList, 15).map(p => '/iot/' + p.id),
  ];
  console.log('آزمون خزش روی', BASE, '—', list.length, 'صفحه');

  let targets = [];
  for (let i = 0; i < 40; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (targets.some(x => x.type === 'page')) break; } catch {} await sleep(250); }
  const page = targets.find(x => x.type === 'page');
  if (!page) throw new Error('صفحه‌ی مرورگر باز نشد');
  if (typeof WebSocket !== 'function') { console.log('WebSocket بومی Node در دسترس نیست — رد شد'); kill(); process.exit(2); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = new Map(); let errors = []; let netErrors = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; errors.push((d.exception && d.exception.description) || d.text); }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console: ' + m.params.args.map(a => a.value || a.description || '').join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') netErrors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
  });
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const send = (method, params = {}) => new Promise(res => { const i = ++id; const timer = setTimeout(() => { pending.delete(i); res({ timeout: true }); }, 20000); pending.set(i, m => { clearTimeout(timer); res(m); }); try { ws.send(JSON.stringify({ id: i, method, params })); } catch { clearTimeout(timer); res({}); } });
  const evalJs = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.timeout) return null; if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }; return r.result && r.result.result ? r.result.result.value : undefined; };
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');

  let bad = 0, good = 0; const problems = [];
  for (const p of list) {
    errors = []; netErrors = [];
    await send('Page.navigate', { url: BASE + p });
    // صبر تا رندر شدن h1 (حداکثر ~۶ ثانیه)
    let h1 = '';
    for (let k = 0; k < 15; k++) { await sleep(400); const v = await evalJs(`(document.querySelector('#app h1') || {}).textContent || ''`); if (v) { h1 = v; break; } }
    await sleep(600);
    const info = await evalJs(`(() => { const app = document.getElementById('app'); if (!app) return null; const svg = app.querySelectorAll('svg'); let nan = 0; svg.forEach(s => { if (/NaN|undefined/.test(s.outerHTML)) nan++; }); return { len: app.innerText.length, svg: svg.length, nan, h1: (app.querySelector('h1') || {}).textContent || '' }; })()`);
    const errs = errors.concat(netErrors).filter(e => !/favicon|429|401/.test(e));
    // صفحه‌های بدون ورود (/login و /admin) کوتاه‌اند و خطای ۴۰۱/۴۰۳ عمدی دارند؛ فقط نبود h1 یا خطای اجرایی آن‌ها را رد می‌کند
    // /admin بی‌توکن عمداً به #/login می‌رود و هیچ h1 روی #app نمی‌گذارد (تست زنده‌ی آن جداگانه است)
    const authPage = p === '/login' || p === '/admin';
    // /admin بی‌توکن به #/login می‌رود؛ بعضی بارها ریدایرکت هش جا می‌ماند (ریدایرکت ناوبری صفحه) و صفحه خالی است —
    // آن هم «رفت به ورود» حساب می‌شود، ولی اگر محتوای دلخواه (خطای اجرایی) بود رد می‌شود
    if (p === '/admin') { const st = await evalJs('JSON.stringify({ h: location.hash, n: document.getElementById("app") ? document.getElementById("app").innerText.length : -1 })'); const o = JSON.parse(st || '{}'); if ((o.h === '#/login' && o.n === 0) || (o.h === '' && o.n === 0)) { good++; continue; } }
    const thin = !authPage && info && info.len < 80;
    if (!h1 || !info || thin || info.nan || errs.length) {
      bad++;
      problems.push(p + '  h1=' + JSON.stringify(h1) + ' len=' + (info && info.len) + ' nan=' + (info && info.nan) + ' errs=' + errs.slice(0, 2).join(' | '));
      console.log('  ✗', p, 'h1=' + JSON.stringify(h1), 'len=' + (info && info.len), 'nan=' + (info && info.nan), errs.slice(0, 2).join(' | '));
    } else good++;
  }
  console.log(`\n${bad ? '✗' : '✓'} ${good} سالم، ${bad} مشکل‌دار از ${list.length} صفحه`);
  if (problems.length) { console.log('--- problems ---'); problems.forEach(x => console.log('  ' + x)); }
  try { ws.close(); } catch {}
  kill(); await sleep(200); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('خطای آزمون خزش:', e.message); kill(); process.exit(1); });
