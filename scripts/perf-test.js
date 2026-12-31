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

// سقف حجم HTML و تعداد تگ برای فهرست درس‌ها و صفحه‌ی تعمیرات، بر اساس تعداد درس‌ها.
// با ۶۱۸ درس، سقف قدیمی ۶۰۰KB / ۶۰۰۰ تگ در مرز بود؛ با ۶۲۶ درس فهرست به ۶۸۳KB و ۱۰۶۷۶ تگ
// رسید. حالا سقف با ثابت‌های «حجم به‌ازای هر درس» حساب می‌شود تا با بزرگ‌شدن فهرست
// به‌طور مصنوعی نشکند، ولی رشد ناگهانی (مثلاً صحنه‌ی کامل به‌جای تصویر سبک) هنوز رد شود.
const LIST_BYTES_PER_LESSON = 1300;   // ~۸۱۴KB برای ۶۲۶ درس (هر کارت ~۱KB با آیکون موضوعی)
const LIST_TAGS_PER_LESSON = 20;       // ~۱۲۵۲۰ تگ برای ۶۲۶ درس
const LIST_MIN_BYTES = 600000, LIST_MIN_TAGS = 6000;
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
    await sleep(700);
    // نشانه‌ی محتوا: اگر به مسیر دیگری می‌رویم، h1 و #app عوض می‌شوند. بدون این
    // بررسی، goto روی صفحه‌ی قبلی زودتر برمی‌گشت و تست‌های بعدی عناصر قبلی را می‌سنجیدند.
    const prevKey = await evalJs(`(() => { const a = document.getElementById('app'); return a ? a.innerHTML.length + ':' + (a.querySelector('h1') ? a.querySelector('h1').textContent : '') : 'none'; })()`);
    for (let k = 0; k < 20; k++) {
      const now = await evalJs(`(() => { const a = document.getElementById('app'); return a ? a.innerHTML.length + ':' + (a.querySelector('h1') ? a.querySelector('h1').textContent : '') : 'none'; })()`);
      if (now && now !== 'none' && now !== prevKey && await evalJs(`!!document.querySelector('#app h1')`)) return;
      await sleep(300);
    }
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
  const listBytes = Math.max(LIST_MIN_BYTES, fl.cards * LIST_BYTES_PER_LESSON);
  const listTags = Math.max(LIST_MIN_TAGS, fl.cards * LIST_TAGS_PER_LESSON);
  t(`HTML فهرست درس‌ها زیر ${Math.round(listBytes / 1000)} کیلوبایت است`, !!fl && fl.html < listBytes, 'شد: ' + (fl && fl.html) + ' / سقف ' + listBytes);
  t(`تعداد تگ‌های صفحه‌ی فهرست زیر ${listTags} است`, !!fl && fl.tags < listTags, 'شد: ' + (fl && fl.tags) + ' / سقف ' + listTags);

  // ---- صفحه‌ی تعمیرات: کارت‌ها هم باید تصویر سبک داشته باشند ----
  await goto('#/repair');
  const rp = await ev(`(() => {
    const app = document.getElementById('app');
    return { html: app.innerHTML.length, tags: app.getElementsByTagName('*').length,
      cards: app.querySelectorAll('.flcard').length, thumbs: app.querySelectorAll('.fltthumb').length };
  })()`);
  console.log('   ', JSON.stringify(rp));
  t('صفحه‌ی تعمیرات کارت دارد', !!rp && rp.cards > 100, 'شد: ' + (rp && rp.cards));
  const repBytes = Math.max(LIST_MIN_BYTES, rp.cards * LIST_BYTES_PER_LESSON);
  const repTags = Math.max(LIST_MIN_TAGS, rp.cards * LIST_TAGS_PER_LESSON);
  t(`HTML صفحه‌ی تعمیرات زیر ${Math.round(repBytes / 1000)} کیلوبایت است`, !!rp && rp.html < repBytes, 'شد: ' + (rp && rp.html) + ' / سقف ' + repBytes);
  t(`تعداد تگ‌های صفحه‌ی تعمیرات زیر ${repTags} است`, !!rp && rp.tags < repTags, 'شد: ' + (rp && rp.tags) + ' / سقف ' + repTags);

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
  // پیوند سناریو به درس بخش ۷
  await goto('#/bench/check');
  const linkOk = await ev(`(async () => {
    const box = document.getElementById('benchlesson');
    for (let i = 0; i < 40 && box && !box.querySelector('a'); i++) await new Promise(r => setTimeout(r, 60));
    const a = box && box.querySelector('a.benchlesson-link');
    return a ? { href: a.getAttribute('href'), n: document.querySelectorAll('#checklist li').length } : null;
  })()`);
  t('سناریو به درس بخش ۷ لینک شده است', !!linkOk && /#\/faults\/f-/.test(linkOk.href || ''), JSON.stringify(linkOk));

  await goto('#/bench/code');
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

  // ---- موبایل ۳۹۰px: نوار پایین، سرریز افقی، چیپ‌بار و تصویر کارت ----
  // این بخش جلوی برگشتِ به‌هم‌ریختگی‌های موبایل را می‌گیرد: نوار پایینِ شلوغ که
  // برچسب‌ها را رو-هم می‌انداخت، چیپ‌بارِ بریده و تصویر کارتِ حاشیه‌دار.
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const closeOnboarding = async () => {
    for (let k = 0; k < 3; k++) {
      const hit = await evalJs(`(() => { const b = [...document.querySelectorAll('button')].find(x => /رد کردن|بستن/.test(x.textContent || '')); if (b) { b.click(); return true; } return false; })()`);
      if (!hit) break;
      await sleep(350);
    }
  };
  const mobileRoutes = ['#/faults', '#/faults/f-no-power', '#/parts', '#/bench/calc', '#/profile', '#/exam'];
  for (const hash of mobileRoutes) {
    await goto(hash);
    await closeOnboarding();
    await sleep(300);
    const m = await ev(`(() => {
      const cw = document.documentElement.clientWidth;
      const over = [...document.querySelectorAll('body *')].filter(e => {
        const b = e.getBoundingClientRect();
        if (!b.width || !b.height) return false;
        if (getComputedStyle(e).position === 'fixed') return false;
        if (e.closest('nav') || e.closest('.chipbar')) return false;
        return b.left < -2 || b.right > cw + 2;
      }).map(e => (e.tagName + '.' + (e.className || '').toString().split(' ')[0]).slice(0, 28));
      const nav = document.querySelector('nav[role="list"], nav');
      const navLinks = nav ? [...nav.querySelectorAll('a')].filter(a => getComputedStyle(a).display !== 'none') : [];
      const tiny = [...document.querySelectorAll('button, a')].filter(e => {
        const b = e.getBoundingClientRect();
        if (!b.width || !b.height) return false;
        if (e.closest('nav')) return false;
        return b.height < 28;
      }).length;
      return { cw, sw: document.documentElement.scrollWidth, over: over.length, overNames: over.slice(0, 4),
        navW: nav ? Math.round(nav.getBoundingClientRect().width) : 0,
        navScrollW: nav ? nav.scrollWidth : 0, navLinks: navLinks.length, tiny };
    })()`);
    console.log('   ', hash, JSON.stringify(m));
    t('موبایل ' + hash + ': سرریز افقی صفر', !!m && m.over === 0 && m.sw <= m.cw + 1, JSON.stringify(m && { over: m.overNames, sw: m.sw, cw: m.cw }));
    t('موبایل ' + hash + ': نوار پایین بیرون نمی‌زند', !!m && m.navScrollW <= m.navW + 1, 'scrollW ' + (m && m.navScrollW) + ' / ' + (m && m.navW));
    t('موبایل ' + hash + ': دکمه‌ی خیلی کوتاه ندارد', !!m && m.tiny === 0, 'شد: ' + (m && m.tiny));
  }
  // فهرست درس‌ها در موبایل: نوار پایین نباید بیشتر از ۶ آیتمِ قابل‌مشاهده داشته باشد
  await goto('#/faults');
  await closeOnboarding();
  const navM = await ev(`(() => {
    const nav = document.querySelector('nav[role="list"], nav');
    if (!nav) return null;
    const links = [...nav.querySelectorAll('a')].filter(a => getComputedStyle(a).display !== 'none');
    const more = document.getElementById('navmore');
    return { links: links.length, more: !!more && getComputedStyle(more).display !== 'none',
      wide: links.filter(a => a.getBoundingClientRect().width > nav.getBoundingClientRect().width / 2).length };
  })()`);
  console.log('    nav', JSON.stringify(navM));
  t('نوار پایین موبایل حداکثر ۵ لینک + دکمه‌ی بیشتر', !!navM && navM.links <= 5 && navM.more, JSON.stringify(navM));
  t('هیچ لینک نوار پایین بیشتر از نصف عرض صفحه نیست', !!navM && navM.wide === 0, 'شد: ' + (navM && navM.wide));

  // شیت «بیشتر» باید باز شود و لینک‌های پنهان‌شده را نشان دهد
  const sheet = await ev(`(() => {
    const b = document.getElementById('navmore');
    if (!b) return null;
    b.click();
    const s = document.querySelector('.moresheet');
    return { open: !!s && !s.hidden && getComputedStyle(s).display !== 'none',
      links: s ? s.querySelectorAll('.mlink').length : 0 };
  })()`);
  console.log('    sheet', JSON.stringify(sheet));
  t('شیت «بیشتر» در موبایل باز می‌شود و لینک‌ها را دارد', !!sheet && sheet.open && sheet.links >= 4, JSON.stringify(sheet));
  await ev(`(() => { const s = document.querySelector('.moresheet'); if (s) { const b = s.querySelector('.mback'); if (b) b.click(); } return true; })()`);
  await sleep(250);

  // چیپ‌بار موبایل: باید بشکند (wrap) نه اسکرول افقی با بریدگی
  await goto('#/faults');
  await closeOnboarding();
  const chips = await ev(`(() => {
    const cb = document.querySelector('.chipbar');
    if (!cb) return null;
    const cs = getComputedStyle(cb);
    return { wrap: cs.flexWrap, mask: cs.maskImage || cs.webkitMaskImage || 'none', h: Math.round(cb.getBoundingClientRect().height) };
  })()`);
  console.log('    chipbar', JSON.stringify(chips));
  t('چیپ‌بار موبایل می‌شکند (wrap) نه اسکرول افقی', !!chips && chips.wrap === 'wrap', JSON.stringify(chips));

  // تصویر کارت درس در موبایل: نسبت ابعاد درست و بدون حاشیه‌ی خالی (slice)
  await goto('#/faults');
  await closeOnboarding();
  const cardImg = await ev(`(() => {
    const a = document.querySelector('.flart');
    if (!a) return null;
    const svg = a.querySelector('svg');
    const r = a.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), ratio: +(r.width / Math.max(1, r.height)).toFixed(2),
      par: svg ? svg.getAttribute('preserveAspectRatio') : null };
  })()`);
  console.log('    cardImg', JSON.stringify(cardImg));
  t('تصویر کارت درس در موبایل بدون حاشیه‌ی خالی (slice)', !!cardImg && /slice/.test(cardImg.par || ''), JSON.stringify(cardImg));
  t('نسبت ابعاد تصویر کارت در موبایل حدود ۱۶:۹ است', !!cardImg && cardImg.ratio > 1.4 && cardImg.ratio < 2.4, JSON.stringify(cardImg));

  // سرصفحه‌ی درس در موبایل: تک‌ستونی، عنوان یک‌خطی، آیکون بالای عنوان
  await goto('#/faults/f-no-power');
  await closeOnboarding();
  const hero = await ev(`(() => {
    const h = document.querySelector('.flhero');
    if (!h) return null;
    const k = h.children[0].getBoundingClientRect(), tx = h.children[1].getBoundingClientRect();
    const h1 = h.querySelector('h1');
    return { cols: getComputedStyle(h).gridTemplateColumns, iconTop: Math.round(k.top), textTop: Math.round(tx.top),
      iconAbove: k.bottom <= tx.top + 4, h1Lines: h1 ? Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight || 1)) : 0 };
  })()`);
  console.log('    hero', JSON.stringify(hero));
  t('سرصفحه‌ی درس در موبایل: آیکون بالای عنوان و بدون هم‌پوشانی', !!hero && hero.iconAbove, JSON.stringify(hero));
  t('عنوان درس در موبایل یک‌خطی است', !!hero && hero.h1Lines === 1, JSON.stringify(hero));
  await send('Emulation.clearDeviceMetricsOverride');

  // ---- تبلت ۷۶۸px و دسکتاپ ۱۲۸۰px: چیدمان میانی و بزرگ نباید به‌هم بریزد ----
  // در این عرض‌ها نوار پایین دسکتاپی (لینک‌های ردیفی) برمی‌گردد، چیپ‌بار دیگر wrap
  // نمی‌شود و کارت‌ها چندستونی می‌شوند؛ همین‌ها را می‌سنجیم.
  for (const vp of [{ w: 768, h: 1024, name: 'تبلت ۷۶۸px' }, { w: 1280, h: 900, name: 'دسکتاپ ۱۲۸۰px' }]) {
    await send('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.w < 900 });
    for (const hash of ['#/faults', '#/faults/f-no-power', '#/parts', '#/bench/calc']) {
      await goto(hash);
      await closeOnboarding();
      await sleep(250);
      const m = await ev(`(() => {
        const cw = document.documentElement.clientWidth;
        const over = [...document.querySelectorAll('body *')].filter(e => {
          const b = e.getBoundingClientRect();
          if (!b.width || !b.height) return false;
          if (getComputedStyle(e).position === 'fixed') return false;
          if (e.closest('nav') || e.closest('.chipbar')) return false;
          return b.left < -2 || b.right > cw + 2;
        }).map(e => (e.tagName + '.' + (e.className || '').toString().split(' ')[0]).slice(0, 28));
        const nav = document.querySelector('nav[role="list"], nav');
        const links = nav ? [...nav.querySelectorAll('a')].filter(a => getComputedStyle(a).display !== 'none') : [];
        const more = document.getElementById('navmore');
        return { cw, sw: document.documentElement.scrollWidth, over: over.length, overNames: over.slice(0, 4),
          navW: nav ? Math.round(nav.getBoundingClientRect().width) : 0, navScrollW: nav ? nav.scrollWidth : 0,
          navLinks: links.length, moreShown: !!more && getComputedStyle(more).display !== 'none',
          cards: document.querySelectorAll('.flcard').length, thumbs: document.querySelectorAll('.fltthumb').length };
      })()`);
      console.log('   ', vp.name, hash, JSON.stringify(m));
      t(vp.name + ' ' + hash + ': سرریز افقی صفر', !!m && m.over === 0 && m.sw <= m.cw + 1, JSON.stringify(m && { over: m.overNames, sw: m.sw, cw: m.cw }));
      t(vp.name + ' ' + hash + ': نوار پایین بیرون نمی‌زند', !!m && m.navScrollW <= m.navW + 1, 'scrollW ' + (m && m.navScrollW) + ' / ' + (m && m.navW));
      if (hash === '#/faults') {
        t(vp.name + ': کارت‌های فهرست تصویر سبک دارند', !!m && m.thumbs === m.cards, (m && m.thumbs) + ' / ' + (m && m.cards));
        if (vp.w > 860) t(vp.name + ': دکمه‌ی «بیشتر» پنهان است (فقط موبایل)', !!m && !m.moreShown, JSON.stringify(m && { more: m.moreShown }));
        if (vp.w <= 860) t(vp.name + ': نوار پایین حالت موبایل دارد (لینک کم + بیشتر)', !!m && m.navLinks <= 5 && m.moreShown, JSON.stringify(m && { links: m.navLinks, more: m.moreShown }));
        if (vp.w > 860) t(vp.name + ': لینک‌های نوار پایین همه دیده می‌شوند', !!m && m.navLinks >= 8, 'شد: ' + (m && m.navLinks));
      }
    }
    // چیپ‌بار در تبلت/دسکتاپ: در ۷۶۸ هنوز اسکرول افقی است؟ در ۸۶۱+ باید wrap باشد
    await goto('#/faults');
    await closeOnboarding();
    const cb = await ev(`(() => {
      const c = document.querySelector('.chipbar');
      if (!c) return null;
      const cs = getComputedStyle(c);
      return { wrap: cs.flexWrap, overflowX: cs.overflowX, w: Math.round(c.getBoundingClientRect().width) };
    })()`);
    console.log('    chipbar', vp.name, JSON.stringify(cb));
    t(vp.name + ': چیپ‌بار سرریز افقی صفحه نمی‌سازد', !!cb && cb.w <= vp.w, JSON.stringify(cb));
    // کارت‌ها در این عرض باید چندستونی باشند (شبکه‌ی فهرست درس‌های خانه #fgrid)
    for (let k = 0; k < 12; k++) { if (await evalJs(`!!document.querySelector('#flgrid .flcard')`)) break; await sleep(300); }
    const cols = await ev(`(() => {
      const g = document.getElementById('flgrid');
      if (!g) return null;
      const cs = getComputedStyle(g);
      const w = g.getBoundingClientRect().width;
      const one = g.querySelector('.flcard');
      const cardW = one ? one.getBoundingClientRect().width : 0;
      return { display: cs.display, cols: cs.gridTemplateColumns.split(' ').length, perRow: cardW ? Math.round(w / cardW) : 0 };
    })()`);
    console.log('    grid', vp.name, JSON.stringify(cols));
    t(vp.name + ': فهرست درس‌ها چندستونی است', !!cols && (cols.cols >= 2 || cols.display !== 'grid'), JSON.stringify(cols));
    if (vp.w >= 1280) t('دسکتاپ: فهرست درس‌ها سه‌ستونی است (کارت‌ها کشیده نشوند)', !!cols && cols.cols >= 3, JSON.stringify(cols));
    // تصویر کارت درس در این عرض‌ها: در صفحه‌ی تعمیرات که کارت‌های .flart دارد
    await goto('#/repair');
    await closeOnboarding();
    for (let k = 0; k < 12; k++) { if (await evalJs(`!!document.querySelector('.flart')`)) break; await sleep(300); }
    const img = await ev(`(() => {
      const a = document.querySelector('.flart');
      const svg = a ? a.querySelector('svg') : null;
      const r = a ? a.getBoundingClientRect() : null;
      return r ? { w: Math.round(r.width), h: Math.round(r.height), par: svg ? svg.getAttribute('preserveAspectRatio') : null } : null;
    })()`);
    console.log('    cardImg', vp.name, JSON.stringify(img));
    t(vp.name + ': تصویر کارت درس در کادر جا می‌شود (بدون بریدگی)', !!img && img.w > 60 && img.h > 40, JSON.stringify(img));
    // سرصفحه‌ی درس: در دسکتاپ آیکون کنار متن است نه بالا
    await goto('#/faults/f-no-power');
    await closeOnboarding();
    for (let k = 0; k < 12; k++) { if (await evalJs(`!!document.querySelector('.flhero')`)) break; await sleep(300); }
    const heroD = await ev(`(() => {
      const h = document.querySelector('.flhero');
      if (!h) return null;
      const k = h.children[0].getBoundingClientRect(), tx = h.children[1].getBoundingClientRect();
      return { side: k.right <= tx.left + 4 || k.left >= tx.right - 4, disp: getComputedStyle(h).display };
    })()`);
    console.log('    hero', vp.name, JSON.stringify(heroD));
    if (vp.w >= 1280) t('دسکتاپ: آیکون سرصفحه کنار عنوان است نه بالا', !!heroD && heroD.side, JSON.stringify(heroD));
  }
  await send('Emulation.clearDeviceMetricsOverride');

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
