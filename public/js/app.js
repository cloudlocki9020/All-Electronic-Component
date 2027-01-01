// روتر و صفحه‌ی اصلی آکادمی الکترونیک — همه‌چیز روی درس‌های رفع عیب بورد و قطعه‌ها می‌چرخد
const PALETTE = ['#4361ee', '#0fa89a', '#f4a259', '#9b5de5', '#e63946', '#2a9d8f', '#e9c46a', '#118ab2'];
const app = document.getElementById('app');

// مسیر جاری: اول از روی مسیر واقعی نشانی (/faults/f-short)، بعد از روی هش (#/faults/f-short)
// هر دو یکی هستند؛ مسیر واقعی برای خزنده‌ها و اشتراک‌گذاری لینک لازم است.
// تابع خالص: هر رشته‌ی «هش یا مسیر» را به {name, arg} تبدیل می‌کند.
// جدا شده تا آزمون واحد بتواند بدون مرورگر همین منطق را بسنجد (scripts/route.test.js).
function parseRoute(input) {
  let h, parts;
  // پرس‌وجوی آدرس (#/iot?b=آردوینو&l=مبتدی) بخشی از نام صفحه نیست؛ جدا می‌شود تا صفحه‌ی درست باز شود
  if (input && input.length > 1) input = String(input).split('?')[0];
  // هش تنها («#») یا «#/» هم به خانه می‌رسد؛ پیش‌تر «#» نام صفحه را «#» می‌کرد و ۴۰۴ می‌داد
  if (input === '#' || input === '#/') input = '#/';
  if (input && input.length > 1 && input[0] === '#') {
    h = input.replace(/^#\/?/, '');
    parts = h.split('/');
  } else {
    // نشانی واقعی: خود مسیر را رمزگشایی می‌کنیم (نام قطعه‌هایی مثل «SMD Inductor 0603/0805» در آن انکدشده‌اند)
    const p = String(input || '/').replace(/^\/+/, '').replace(/^index\.html$/, '');
    parts = p.split('/');
  }
  // هش و مسیر واقعی هر دو یک شکل دارند: بخش‌ها ممکن است انکدشده باشند
  // (لینک‌هایی مثل #/parts/SMD%20Resistor%200603 یا نام قطعه‌ی دارای «/» که %2F شده).
  // بدون این رمزگشایی، همان بخش دوباره انکد می‌شود و نشانی به %2520/%252F تبدیل می‌شود
  // و قطعه/درس پیدا نمی‌شود. هر بخش جداگانه تا یک بخش خراب بقیه را نکشد.
  parts = parts.map(x => { try { return decodeURIComponent(x); } catch { return x; } });
  h = parts.join('/');
  if (h === 'home') h = '';
  const [name, ...rest] = parts;
  return { name: name || 'home', arg: rest.join('/') };
}

function route() {
  const src = (location.hash && location.hash.length > 1) ? location.hash : (location.pathname || '/');
  return parseRoute(src);
}

// درس‌های تمام‌شده‌ی خطایابی (آزمون کوچک هر درس را درست زده باشد)
const doneFaults = () => jget('faultDone', []);
const markFaultDone = id => localStorage.setItem('faultDone', JSON.stringify([...new Set([...doneFaults(), id])]));

function setTitle(t) { document.title = t + ' · آکادمی الکترونیک'; }

// ---------- صفحه‌ی خانه: مسیرهای یادگیری + درس‌های رفع عیب ----------
async function homePage(track) {
  app.innerHTML = skeleton(6);
  // نشانه‌ی این بارگذاری: اگر کاربر پیش از رسیدن داده به صفحه‌ی دیگری رفته باشد، این نتیجه دیگر کشیده نمی‌شود
  if (window.__homeSeq !== undefined) window.__homeSeq++; else window.__homeSeq = 1;
  const seq = window.__homeSeq;
  const list = await faultsLoad();
  const parts = (typeof partsLoad === 'function') ? await partsLoad().catch(() => []) : [];
  // مسیر عوض شده است (خانه یا مسیر «track» هر دو همین صفحه را نشان می‌دهند)
  const rNow = route().name;
  if (seq !== window.__homeSeq || (rNow !== 'home' && rNow !== 'track')) return;
  const dn = doneFaults();
  const F = { q: '', st: 'all', cat: 'all', track: TRACKS.some(t => t.id === track) ? track : 'all' };
  const catOf = catOfFault;

  app.innerHTML = `<section class="hero">
    <h1>⚡ آکادمی الکترونیک</h1>
    <p class="lead">از قطعه‌شناسی تا رفع عیب بورد: ${list.length} درس گام‌به‌گام با صحنه‌ی متحرک، ${parts.length} قطعه‌ی واقعی با پایه‌ها و دیتاشیت، و آزمون پایانی.</p>
    <div class="cta"><a class="btn accent" href="#/faults/f-no-power">🧰 رفع عیب بورد را شروع کن</a><a class="btn ghost" href="#/parts">🔩 قطعات الکترونیکی</a><a class="btn ghost" href="#/exam">📝 آزمون</a></div>
  </section>

  <h2>🗺️ مسیر یادگیری</h2>
  <div class="chips" id="trackbar">${[{ id: 'all', t: 'همه', icon: '🌍' }, ...TRACKS].map(t => `<button class="pchip ${F.track === t.id ? 'on' : ''}" data-track="${t.id}" aria-pressed="${F.track === t.id}">${t.icon} <b>${esc(t.t)}</b> <small class="muted">${t.id === 'all' ? list.length : list.filter(x => trackOfFault(x) === t.id).length} درس</small></button>`).join('')}</div>
  <p class="muted" id="trackdesc"></p>

  <h2>🧰 درس‌های رفع عیب</h2>
  <div class="labbar"><input id="fq" class="search" type="search" placeholder="جستجوی درس: شارژ، بوت، USB، خازن…" aria-label="جستجوی درس" autocomplete="off">
    <div class="seg" role="group" aria-label="وضعیت">${[['all', 'همه'], ['todo', 'انجام‌نشده'], ['done', 'تمام‌شده']].map(([v, t]) => `<button data-st="${v}" aria-pressed="${F.st === v}">${t}</button>`).join('')}</div></div>
  <div class="chipbar" role="group" aria-label="دسته‌بندی">${[{ id: 'all', t: 'همه', icon: '🧪' }, ...CATS].map(c => `<button class="cchip" data-cat="${c.id}" aria-pressed="${F.cat === c.id}">${c.icon} ${esc(c.t)} <small>${c.id === 'all' ? list.length : list.filter(f => catOf(f).id === c.id).length}</small></button>`).join('')}</div>
  <p class="muted" id="fcount" role="status"></p>
  <div class="mgrid" id="fgrid"></div>

  <h2>🔩 قطعه‌های پرکاربرد</h2>
  <div class="pgrid" id="pgrid"></div>`;

  const grid = document.getElementById('fgrid'), cnt = document.getElementById('fcount'), desc = document.getElementById('trackdesc');
  const fq = document.getElementById('fq');
  // اگر کاربر وسط کار به صفحه‌ی دیگری رفته باشد، عناصر این صفحه دیگر در سند نیستند
  if (!grid || !cnt || !desc || !fq) return;
  const draw = () => {
    if (!document.getElementById('fgrid')) return;
    const base = F.track === 'all' ? list : list.filter(f => trackOfFault(f) === F.track);
    const out = filterFaults(base, F, dn, catOf);
    app.querySelectorAll('[data-st]').forEach(b => {
      b.classList.toggle('on', b.dataset.st === F.st);
      b.setAttribute('aria-pressed', String(b.dataset.st === F.st));
    });
    app.querySelectorAll('[data-cat]').forEach(b => {
      b.classList.toggle('on', b.dataset.cat === F.cat);
      b.setAttribute('aria-pressed', String(b.dataset.cat === F.cat));
    });
    const t = TRACKS.find(x => x.id === F.track);
    desc.textContent = t ? (t.icon + ' ' + t.t + ' — ' + (t.desc || '')) : '🌍 همه‌ی درس‌های رفع عیب بورد — از قطعه‌شناسی تا عیب‌یابی برد.';
    cnt.textContent = out.length === list.length ? '' : `${out.length} درس پیدا شد`;
    grid.innerHTML = out.length ? out.map(f => `<a class="mcard ${dn.includes(f.id) ? 'done' : ''}" style="--c:${PALETTE[Math.max(0, CATS.findIndex(c => c.id === catOf(f).id)) % PALETTE.length]}" href="#/faults/${encodeURIComponent(f.id)}">
      <span class="mico">${esc(f.icon || '🧪')}</span><span class="mbody"><b>${esc(f.fa)}</b>
      <small>${f.steps.length} گام · ${f.quiz.length} سؤال · ${esc(catOf(f).t)} · ${(typeof fltLevelChip === 'function' ? fltLevelChip(f) : '')}</small><em>${esc(f.tool)}</em></span>
      <span class="mstar">${dn.includes(f.id) ? '✓' : '○'}</span></a>`).join('')
      : '<div class="empty">درسی با این فیلتر پیدا نشد. <button class="copy" id="freset">پاک کردن فیلترها</button></div>';
    const rs = document.getElementById('freset');
    if (rs) rs.onclick = () => { F.q = ''; F.st = 'all'; F.cat = 'all'; F.track = 'all'; const q0 = document.getElementById('fq'); if (q0) q0.value = ''; app.querySelectorAll('[data-track]').forEach(b => { b.classList.toggle('on', b.dataset.track === 'all'); b.setAttribute('aria-pressed', String(b.dataset.track === 'all')); }); draw(); };
  };
  fq.oninput = e => { F.q = e.target.value; draw(); };
  app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { F.st = b.dataset.st; draw(); });
  app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { F.cat = b.dataset.cat; draw(); });
  app.querySelectorAll('[data-track]').forEach(b => b.onclick = () => {
    F.track = b.dataset.track;
    app.querySelectorAll('[data-track]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    draw();
  });
  draw();

  const pg = document.getElementById('pgrid');
  if (!pg) return;
  const picks = [].concat(...['u', 'k', 'd', 't', 'f', 'r'].map(c => parts.filter(p => p.cat === c).slice(0, 4))).slice(0, 12);
  pg.innerHTML = picks.length ? picks.map(p => `<a class="pcard" href="#/parts/${encodeURIComponent(p.en)}"><span class="part-art">${partArt(p)}</span>
    <span class="pbody"><b>${esc(p.fa)}</b><small dir="ltr">${esc(p.en)}</small><em>${partsCatIcon(p.cat)} ${esc(partsCatName(p.cat))} · ${esc(p.pack)}</em></span><span class="pgo">›</span></a>`).join('')
    : '<div class="empty">فهرست قطعه‌ها بارگذاری نشد.</div>';
  setTitle('آکادمی الکترونیک');
}

// بارگذاری تنبل اسکریپت صفحه‌ها: bench.js، about.js، project.js و admin.js فقط وقتی آن صفحه باز شود
// دانلود می‌شوند (پیش‌تر هر چهار تا در بار اول صفحه، حتی برای بازدیدکننده‌ی خانه، گرفته می‌شدند)
const PAGE_SCRIPTS = { bench: 'js/bench.js', about: 'js/about.js', project: 'js/project.js', admin: 'js/admin.js', upsmap: 'js/upsmap.js', iot: 'js/iot.js' };
// ریشه‌ی نسبی نشانی اسکریپت‌ها: در نشانی‌های چندبخشی مثل /iot/<id> یا /parts/<en>
// مسیر نسبی «js/iot.js» به «/iot/js/iot.js» تبدیل می‌شد و ۴۰۴ می‌گرفت (صفحه‌ی «خطا»).
// baseURI سند با <base href="/"> در index.html (و پیش‌رندر سرور) ریشه‌ی درست را می‌دهد.
const SCRIPT_ROOT = (() => {
  try {
    const b = document.baseURI || '';
    if (b && /\/$/.test(new URL(b).pathname)) return new URL(b).pathname;
  } catch { /* بی‌اثر */ }
  return '/';
})();
const scriptUrl = src => (String(src).startsWith('/') ? src : SCRIPT_ROOT + String(src).replace(/^\.?\//, ''));
function loadPageScript(name) {
  const src = PAGE_SCRIPTS[name];
  if (!src) return Promise.resolve();
  return loadScriptOnce('page:' + name, scriptUrl(src));
}

// ---------- ناوبری ----------
async function render() {
  const r = route();
  // شمارنده‌ی سراسری ناوبری: هر صفحه‌ای که پس از await می‌نویسد (about، exam، faults، parts، upsmap)
  // با همین شمارنده یا شمارنده‌ی خودش می‌فهمد کاربر در این فاصله مسیر را عوض کرده و نباید
  // نتیجه‌ی دیررسش را روی صفحه‌ی تازه بنشاند. پیش‌تر فقط homePage این را داشت.
  window.__navSeq = (window.__navSeq || 0) + 1;
  if (window.__homeSeq !== undefined) window.__homeSeq++;   // هر تغییر مسیر، بارگذاری خانه‌ی قبلی را باطل می‌کند
  document.querySelectorAll('.side nav a').forEach(a => {
    const h = (a.getAttribute('href') || '').replace(/^#\/?/, '');
    a.classList.toggle('cur', h === '' ? (r.name === 'home') : (h === r.name || (h === 'faults' && r.name === 'faults' && !r.arg)));
  });
  app.classList.remove('in'); void app.offsetWidth; app.classList.add('in');
  try {
    if (r.name === 'home' || r.name === '') await homePage(r.arg);
    else if (r.name === 'track') await homePage(r.arg);
    else if (r.name === 'faults') { r.arg ? await faultPage(r.arg) : await faultsPage(); }
    else if (r.name === 'repair') await repairPage(r.arg);
    else if (r.name === 'parts') { r.arg ? await partPage(r.arg) : await partsPage(); }
    else if (r.name === 'exam') await examPage();
    else if (r.name === 'profile') await profilePage();
    else if (r.name === 'cert') await certPage();
    else if (r.name === 'bench') { await loadPageScript('bench'); await benchPage(r.arg); }
    else if (r.name === 'board') await board();
    else if (r.name === 'about') { await loadPageScript('about'); await aboutPage(); }
    else if (r.name === 'upsmap') { await loadPageScript('upsmap'); await upsMapPage(); }
    else if (r.name === 'iot') {
      // اسکریپت iot.js در بار اول با تگ <script> می‌آید؛ اگر آن درخواست خطا بدهد
      // (لغو در ناوبری سریع یا قطعی لحظه‌ای) نتیجه false است و iotRouter تعریف نشده می‌ماند.
      // تلاش دوباره: loadScriptOnce همان Promise کش‌شده‌ی شکست‌خورده را برمی‌گرداند (بی‌فایده بود)،
      // پس یک تگ <script> تازه (بدون کش) و در نهایت import() واقعاً دوباره دانلود می‌کند.
      const ok = await loadPageScript('iot');
      if (!ok && typeof iotRouter !== 'function') {
        await new Promise(res => { const el = document.createElement('script'); el.src = scriptUrl('js/iot.js'); el.async = false; el.onload = el.onerror = () => res(); document.head.appendChild(el); });
        if (typeof iotRouter !== 'function') {
          try { await import('./iot.js?r=' + Date.now()); } catch { /* همان پیام خطای پایین */ }
        }
      }
      if (typeof iotRouter !== 'function') throw new Error('iot.js بارگذاری نشد');
      // نشانی واقعی (/iot/relay-4ch) بخش مسیر را یک تکه می‌دهد، ولی id پروژه می‌تواند «/» داشته باشد؛
      // پس هر بخش را جدا رمزگشایی می‌کنیم (مثل parseRoute) تا arg با id پروژه یکی شود
      const iotArg = String(r.arg || '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } }).join('/');
      await iotRouter(iotArg);
    }
    else if (r.name === 'project') { await loadPageScript('project'); await projectPage(); }
    else if (r.name === 'login') await loginPage();
    else if (r.name === 'admin') { await loadPageScript('admin'); await adminPage(); }
    else notFound();
  } catch (e) {
    console.error(e);
    app.innerHTML = '<h1>خطا</h1><div class="empty">این صفحه بارگذاری نشد. <a href="#/">بازگشت به خانه</a></div>';
    // راهنمای کوتاه برای کاربر: خطای بارگذاری معمولاً با یک بار تازه‌کردن درست می‌شود
    const hint = document.createElement('p');
    hint.className = 'empty';
    hint.textContent = 'اگر چند بار پشت سر هم این پیام آمد، صفحه را دوباره بارگذاری کنید (F5).';
    app.appendChild(hint);
  }
  window.scrollTo(0, 0);
  // سئو: عنوان، توضیح متا، canonical و JSON-LD این مسیر (بعد از render تا داده‌ی درس/قطعه بارگذاری شده باشد)
  if (window.SEO && typeof window.SEO.meta === 'function') { try { window.SEO.meta(r); } catch (e) { /* بی‌اثر */ } }
  // دسترس‌پذیری: صفحه‌ی تازه برای صفحه‌خوان اعلام می‌شود (نه با aria-live روی کل main که هر تغییر کوچک را می‌خواند)
  announcePage();
}

// پرش به محتوا: بدون onclick درون‌خطی (CSP اجازه‌ی آن را نمی‌دهد) — فوکوس روی main
document.querySelectorAll('[data-skip]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const m = document.getElementById('app');
  if (m) { m.scrollIntoView(); m.focus(); }
}));

// اعلام کوتاه عنوان صفحه برای صفحه‌خوان‌ها + همگام‌کردن aria-current روی منوی کنار
let liveEl = null;
function announcePage() {
  const t = (document.querySelector('#app h1') || {}).textContent || '';
  if (!liveEl) {
    liveEl = document.createElement('div');
    liveEl.id = 'sr-live'; liveEl.className = 'sr-only';
    liveEl.setAttribute('role', 'status'); liveEl.setAttribute('aria-live', 'polite'); liveEl.setAttribute('aria-atomic', 'true');
    document.body.appendChild(liveEl);
  }
  liveEl.textContent = '';
  setTimeout(() => { if (liveEl) liveEl.textContent = t ? 'صفحه: ' + t : ''; }, 60);
  // منوی کنار: فقط لینک صفحه‌ی جاری aria-current می‌گیرد
  document.querySelectorAll('.side nav a').forEach(a => {
    if (a.classList.contains('cur')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

// مسیر ناشناخته: صفحه‌ی ۴۰۴ با کد واقعی (برای خزنده‌ها و ابزارها) و noindex
function notFound() {
  document.title = 'صفحه پیدا نشد · آکادمی الکترونیک';
  const m = document.querySelector('meta[name="robots"]'); if (m) m.setAttribute('content', 'noindex,follow');
  app.innerHTML = '<h1>۴۰۴</h1><div class="empty">این صفحه پیدا نشد. <a href="#/">بازگشت به خانه</a></div>';
  document.querySelectorAll('.side nav a').forEach(a => a.classList.remove('cur'));
}

window.addEventListener('hashchange', render);
// بازگشت/جلو با نشانی واقعی (History API): اگر برنامه با pushState رفته باشد، روتر هش را هماهنگ می‌کند
window.addEventListener('popstate', () => { if (!location.hash) render(); });
// صفحه‌ی خانه بدون هش هم باز می‌شود؛ اگر مرورگر از کش (back/forward) برگردد و رویدادی نیاید، همین‌جا یک بار می‌سازیم
const boot = () => {
  if (app.dataset.booted) return;
  app.dataset.booted = '1';
  render();
};
if (document.readyState !== 'loading') boot();
else document.addEventListener('DOMContentLoaded', boot);
window.addEventListener('pageshow', e => { if (e.persisted) { app.dataset.booted = ''; boot(); } });

// ---- شیت «بیشتر» نوار پایین موبایل: لینک‌های کم‌مصرف نوار (تعمیرات، امتیازات، پیشرفت، کارگاه، درباره) ----
(function () {
  const btn = document.getElementById('navmore');
  if (!btn) return;
  let sheet = null;
  // aria-expanded وضعیت باز/بسته بودن شیت را برای صفحه‌خوان‌ها می‌گوید
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-haspopup', 'dialog');
  const close = () => {
    if (sheet) { sheet.classList.remove('on'); document.body.style.overflow = ''; }
    btn.setAttribute('aria-expanded', 'false');
  };
  const open = () => {
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.className = 'moresheet';
      const links = [...document.querySelectorAll('nav a.mob-more')].map(a =>
        `<a class="mlink" href="${a.getAttribute('href')}"><i>${(a.querySelector('i') || {}).innerHTML || ''}</i><span>${a.textContent.trim()}</span></a>`).join('');
      sheet.innerHTML = `<div class="mback"></div><div class="mpanel" role="dialog" aria-label="بخش‌های بیشتر">
        <div class="mtitle">بخش‌های بیشتر</div>${links}</div>`;
      document.body.appendChild(sheet);
      sheet.querySelector('.mback').onclick = close;
      sheet.querySelectorAll('.mlink').forEach(a => a.onclick = () => setTimeout(close, 60));
    }
    sheet.classList.add('on');
    document.body.style.overflow = 'hidden';
    btn.setAttribute('aria-expanded', 'true');
    // فوکوس روی اولین لینک شیت تا با کیبورد/صفحه‌خوان داخلش بروی
    const first = sheet.querySelector('.mlink');
    if (first) first.focus();
  };
  btn.onclick = () => (sheet && sheet.classList.contains('on') ? close() : open());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); btn.focus(); } });
  window.addEventListener('hashchange', close);
})();
