// بخش «قطعات الکترونیکی» — بارگذاری داده، جستجو، آموزش انیمیشنی و دیتاشیت
// منطق خالص در parts-core.js است؛ این فایل فقط نمایش را می‌سازد.

const PCAT = [
  { id: 'all', t: 'همه', icon: '🧰' },
  { id: 'r', t: 'مقاومت', icon: '🧱' },
  { id: 'k', t: 'خازن', icon: '🥫' },
  { id: 'l', t: 'سلف / فریت', icon: '🌀' },
  { id: 'd', t: 'دیود / LED', icon: '💡' },
  { id: 't', t: 'ترانزیستور / ماسفت', icon: '🔌' },
  { id: 'u', t: 'آی‌سی / میکرو', icon: '🧠' },
  { id: 'm', t: 'ماژول / کانکتور', icon: '🔗' },
  { id: 'q', t: 'کریستال', icon: '⏱️' },
  { id: 'b', t: 'ترانس / مگجک', icon: '🧲' },
  { id: 'f', t: 'فیوز', icon: '🛡️' },
  { id: 'y', t: 'رله / کویل', icon: '🔔' }
];
const PBOARDS = [
  { id: 'all', t: 'همه‌ی بردها', icon: '🌍' },
  { id: 'موبایل', t: 'موبایل', icon: '📱' },
  { id: 'کامپیوتر', t: 'کامپیوتر', icon: '🖥️' },
  { id: 'شبکه', t: 'شبکه', icon: '📡' },
  { id: 'کانورتر', t: 'کانورتر / تغذیه', icon: '⚡' }
];
const PARTS = { list: null, loading: null, F: { q: '', cat: 'all', board: 'all' } };

async function partsLoad() {
  if (PARTS.list) return PARTS.list;
  if (!PARTS.loading) {
    PARTS.loading = fetch('/api/parts').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(a => {
      PARTS.list = Array.isArray(a) ? a : [];
      PARTS.loading = null; PARTS.failed = false;
      return PARTS.list;
    }).catch(() => { PARTS.loading = null; PARTS.failed = true; return []; });
  }
  return PARTS.loading;
}
// پیام خطای بارگذاری قطعه‌ها با دکمه‌ی تلاش دوباره
function partsFail() {
  app.innerHTML = '<h1>🔩 قطعات الکترونیکی</h1><div class="empty" role="alert">فهرست قطعات بارگذاری نشد؛ اتصال اینترنت یا سرور را بررسی کنید.<br><button class="btn" id="pretry">تلاش دوباره</button></div>';
  const b = document.getElementById('pretry');
  if (b) b.onclick = () => { PARTS.list = null; PARTS.failed = false; PARTS.loading = null; partsPage(); };
}

// نقشه‌ی پایه‌ها (۱۷۳KB) فقط در صفحه‌ی قطعه لازم است؛ در بار اول صفحه دانلود نمی‌شود
function loadPinmap() {
  if (typeof pinMapSVG === 'function') return Promise.resolve();
  // آفلاین: دانلود بی‌فایده است؛ به‌جای انتظار طولانی، پیام روشن بده و صفحه معطل نشود
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    PARTS.pinmapOffline = true;
    return Promise.resolve();
  }
  return loadScriptOnce('pinmap', (typeof scriptUrl === 'function' ? scriptUrl('js/parts-pinmap.js') : '/js/parts-pinmap.js'));
}

function filterParts(list, F) {
  const q = (F.q || '').trim();
  let out = q ? searchParts(list, q) : list.slice();
  if (F.cat && F.cat !== 'all') out = out.filter(p => p.cat === F.cat);
  if (F.board && F.board !== 'all') out = out.filter(p => (p.board || []).includes(F.board));
  return out;
}
const partsCatName = c => (PCAT.find(x => x.id === c) || { t: c }).t;
const partsCatIcon = c => (PCAT.find(x => x.id === c) || { icon: '🔧' }).icon;
// کد دیتاشیت: 25 + شماره‌ی قطعه در فهرست، مثلاً 250007
// indexOf روی ۶۶۵ قطعه بود و در هر بار ساختن کارت فهرست تکرار می‌شد؛ نگاشت شماره یک‌بار ساخته می‌شود.
const partIdx = new WeakMap();
const partDS = p => {
  if (!PARTS.list) return '250000';
  let i = partIdx.get(p);
  if (i === undefined) { i = PARTS.list.indexOf(p); partIdx.set(p, i); }
  return '25' + String(i + 1).padStart(4, '0');
};

// تصویر قطعه‌های پاور (TO-220 / TO-252 / ماژول / سلف قدرت / شنت) — از روی نام و پکیج
function powerArt(p) {
  const t = ((p.en || '') + ' ' + (p.pack || '')).toLowerCase();
  const box = body => `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false">${body}</svg>`;
  if (/to-220|to220/.test(t)) return box(`<rect x="34" y="14" width="52" height="30" rx="4" fill="#2b3040" stroke="#12161f" stroke-width="2"/><rect x="30" y="10" width="60" height="8" rx="3" fill="#b9c2d0" stroke="#8b93a3" stroke-width="2"/><g stroke="#c9d1de" stroke-width="5" stroke-linecap="round"><path d="M44 44v22M60 44v22M76 44v22"/></g><circle cx="60" cy="28" r="4" fill="#5b8cff"/>`);
  if (/to-252|dpak/.test(t)) return box(`<rect x="28" y="20" width="46" height="30" rx="4" fill="#2b3040" stroke="#12161f" stroke-width="2"/><rect x="74" y="18" width="22" height="34" rx="3" fill="#b9c2d0" stroke="#8b93a3" stroke-width="2"/><g stroke="#c9d1de" stroke-width="5" stroke-linecap="round"><path d="M38 50v16M50 50v16M62 50v16"/></g><circle cx="51" cy="32" r="4" fill="#5b8cff"/>`);
  if (/kbp|bridge|پل دیود/.test(t)) return box(`<rect x="30" y="24" width="60" height="32" rx="5" fill="#2b3040" stroke="#12161f" stroke-width="2"/><g stroke="#c9d1de" stroke-width="5" stroke-linecap="round"><path d="M42 56v14M56 56v14M70 56v14M84 56v14"/></g><path d="M50 36l10 6-10 6z" fill="#ffd23f"/><path d="M70 36l-10 6 10 6z" fill="#ffd23f"/>`);
  if (/module|ماژول/.test(t)) return box(`<rect x="18" y="20" width="84" height="40" rx="6" fill="#1e4d3a" stroke="#123425" stroke-width="2"/><rect x="26" y="30" width="30" height="20" rx="3" fill="#2b3040" stroke="#12161f" stroke-width="1.5"/><g fill="#ffd23f"><rect x="66" y="30" width="10" height="8" rx="2"/><rect x="80" y="30" width="10" height="8" rx="2"/></g><g fill="#9aa7b2"><rect x="66" y="44" width="10" height="8" rx="2"/><rect x="80" y="44" width="10" height="8" rx="2"/></g><circle cx="41" cy="40" r="3" fill="#5b8cff"/>`);
  if (/inductor|سلف|choke|چوک/.test(t)) return box(`<path d="M6 40h14M100 40h14" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><rect x="20" y="24" width="80" height="32" rx="6" fill="#3a4256" stroke="#232b3d" stroke-width="2"/><g fill="#a08a5e" stroke="#7a6740" stroke-width="2"><ellipse cx="40" cy="40" rx="9" ry="13"/><ellipse cx="60" cy="40" rx="9" ry="13"/><ellipse cx="80" cy="40" rx="9" ry="13"/></g>`);
  if (/shunt|شنت|sense/.test(t)) return box(`<path d="M6 40h20M94 40h20" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><rect x="26" y="26" width="68" height="28" rx="4" fill="#c8ced9" stroke="#8b93a3" stroke-width="2"/><path d="M40 26v28M52 26v28M64 26v28M76 26v28" stroke="#eef2f8" stroke-width="3"/><text x="60" y="44" text-anchor="middle" font-size="10" font-weight="700" fill="#3d4a63">0.01</text>`);
  return null;
}

// تصویر متحرک (SVG) هر قطعه — برای آموزش بامزه
function partArt(p) {
  const c = p.cat;
  const art = powerArt(p);
  if (art) return art;
  if (c === 'r') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="26" y="26" width="68" height="28" rx="6" fill="#d9c8a8" stroke="#8a7350" stroke-width="3"/><rect x="34" y="26" width="10" height="28" fill="#a58a5f"/><rect x="76" y="26" width="10" height="28" fill="#a58a5f"/><path d="M8 40h18M94 40h18" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><text x="60" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="#5c4a2e">472</text></svg>`;
  if (c === 'k') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="18" y="22" width="84" height="36" rx="6" fill="#e6c34a" stroke="#a4862a" stroke-width="3"/><rect x="18" y="22" width="16" height="36" fill="#b79a3a"/><path d="M6 40h12M102 40h12" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><text x="60" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="#6b5410">10µF</text></svg>`;
  if (c === 'l') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><path d="M10 40h18M92 40h18" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><g fill="#a08a5e" stroke="#7a6740" stroke-width="2.5"><ellipse cx="36" cy="40" rx="11" ry="17"/><ellipse cx="60" cy="40" rx="11" ry="17"/><ellipse cx="84" cy="40" rx="11" ry="17"/></g></svg>`;
  if (c === 'd') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><path d="M8 40h26M86 40h26" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><path d="M34 22l30 18-30 18z" fill="#3d4a63"/><path d="M64 22v36" stroke="#3d4a63" stroke-width="5"/><path d="M92 40h10" stroke="#3d4a63" stroke-width="5"/></svg>`;
  if (c === 't') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="26" y="30" width="34" height="30" rx="5" fill="#4a4f5c"/><rect x="60" y="36" width="34" height="22" rx="4" fill="#6b7280"/><path d="M40 22v8M60 40h16" stroke="#8b93a3" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="47" r="4" fill="#ffd23f"/></svg>`;
  if (c === 'q') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="30" y="24" width="60" height="32" rx="8" fill="#cfd6e4" stroke="#8b96ad" stroke-width="3"/><path d="M24 40h6M90 40h6" stroke="#7d8ba1" stroke-width="5"/><g class="qwave" stroke="#4361ee" stroke-width="3" fill="none"><path d="M42 40q6-12 12 0t12 0t12 0"/></g></svg>`;
  if (c === 'm' || c === 'b') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="18" y="22" width="84" height="36" rx="7" fill="#5f6b7d" stroke="#3d4a63" stroke-width="3"/><g fill="#ffd23f">${[30, 44, 58, 72, 86].map(x => `<rect x="${x}" y="30" width="8" height="8" rx="2"/>`).join('')}</g><g fill="#8b93a3">${[30, 44, 58, 72, 86].map(x => `<rect x="${x}" y="44" width="8" height="8" rx="2"/>`).join('')}</g></svg>`;
  if (c === 'u') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="24" y="18" width="72" height="44" rx="6" fill="#232b3d" stroke="#0e1424" stroke-width="3"/><g stroke="#9aa7b2" stroke-width="3" stroke-linecap="round">${[34, 48, 62, 76, 90].map(x => `<path d="M${x} 62v8M${x} 18V10"/>`).join('')}</g><circle cx="60" cy="40" r="9" fill="#4361ee" class="uchip"/><text x="60" y="44" text-anchor="middle" font-size="9" fill="#fff">IC</text></svg>`;
  if (c === 'f') return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="26" y="30" width="68" height="20" rx="4" fill="#e9eef8" stroke="#9aa7b2" stroke-width="3"/><path d="M40 30v20M60 30v20M80 30v20" stroke="#c3cbd8" stroke-width="2"/><path d="M12 40h14M94 40h14" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 120 80" class="partart" aria-hidden="true" focusable="false"><rect x="30" y="22" width="60" height="36" rx="8" fill="#8b93a3"/></svg>`;
}

// ---------- صفحه‌ی فهرست قطعات ----------
async function partsPage() {
  const seq = window.__partPageSeq = (window.__partPageSeq || 0) + 1;
  app.innerHTML = skeleton(6);
  const list = await partsLoad();
  if (seq !== window.__partPageSeq) return;
  if (!list.length) return PARTS.failed ? partsFail() : (app.innerHTML = '<h1>🔩 قطعات الکترونیکی</h1><div class="empty">فهرست قطعات بارگذاری نشد. اتصال اینترنت یا سرور را بررسی کنید.</div>');
  setTitle('قطعات الکترونیکی');
  const F = PARTS.F;
  // شمارش یک‌باره‌ی هر دسته و هر برد (قبلاً برای هر چیپ کل فهرست ۶۶۵تایی گشته می‌شد)
  const catCount = {}, boardCount = {};
  list.forEach(p => {
    catCount[p.cat] = (catCount[p.cat] || 0) + 1;
    (p.board || []).forEach(b => { boardCount[b] = (boardCount[b] || 0) + 1; });
  });
  app.innerHTML = `<h1>🔩 قطعات الکترونیکی</h1>
  <p class="lead">${list.length} قطعه‌ی واقعی از بردهای موبایل، کامپیوتر، بردهای شبکه و کانورترها؛ با آموزش متحرک، پایه‌ها، جایگزین‌ها و دیتاشیت.</p>
  <div class="pbar"><input id="pq" class="search" type="search" placeholder="نام قطعه، کد روی برد یا کاربرد…" aria-label="جستجوی قطعه" autocomplete="off" value="${esc(F.q)}">
  <button class="copy" id="prnd" title="یک قطعه‌ی تصادفی">🎲 تصادفی</button></div>
  <div class="chipbar" role="group" aria-label="دسته‌بندی">${PCAT.map(c => `<button class="cchip" data-pc="${c.id}" aria-pressed="${F.cat === c.id}">${c.icon} ${esc(c.t)} <small>${c.id === 'all' ? list.length : (catCount[c.id] || 0)}</small></button>`).join('')}</div>
  <div class="chipbar" role="group" aria-label="نوع برد">${PBOARDS.map(b => `<button class="cchip" data-pb="${b.id}" aria-pressed="${F.board === b.id}">${b.icon} ${esc(b.t)} <small>${b.id === 'all' ? list.length : (boardCount[b.id] || 0)}</small></button>`).join('')}</div>
  <p class="muted" id="pcount" role="status"></p>
  <div class="pgrid" id="pgrid"></div>`;
  const grid = document.getElementById('pgrid'), cnt = document.getElementById('pcount');
  const draw = () => {
    const out = filterParts(list, F);
    app.querySelectorAll('[data-pc]').forEach(b => { const on = b.dataset.pc === F.cat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    app.querySelectorAll('[data-pb]').forEach(b => { const on = b.dataset.pb === F.board; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    cnt.textContent = out.length === list.length ? '' : `${out.length} قطعه برای «${F.q || (F.cat !== 'all' ? partsCatName(F.cat) : 'همه‌ی بردها')}»`;
    grid.innerHTML = out.length ? out.map(p => `<a class="pcard" href="#/parts/${encodeURIComponent(p.en)}"><span class="part-art">${partArt(p)}</span>
      <span class="pbody"><b>${esc(p.fa)}</b><small dir="ltr">${esc(p.en)}</small><em>${partsCatIcon(p.cat)} ${esc(partsCatName(p.cat))} · ${esc(p.pack)}</em>
      <span class="ptags">${(p.board || []).map(b => `<i>${esc(b)}</i>`).join('')}</span></span><span class="pgo">›</span></a>`).join('')
      : '<div class="empty">قطعه‌ای با این فیلتر پیدا نشد. <button class="copy" id="preset">پاک کردن فیلترها</button></div>';
    const rs = document.getElementById('preset');
    if (rs) rs.onclick = () => { F.q = ''; F.cat = 'all'; F.board = 'all'; const qq = document.getElementById('pq'); if (qq) qq.value = ''; draw(); };
  };
  const q = document.getElementById('pq');
  q.oninput = e => { F.q = e.target.value; draw(); };
  app.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { F.cat = b.dataset.pc; draw(); });
  app.querySelectorAll('[data-pb]').forEach(b => b.onclick = () => { F.board = b.dataset.pb; draw(); });
  document.getElementById('prnd').onclick = () => {
    const p = list[Math.floor(Math.random() * list.length)];
    if (p) location.hash = '#/parts/' + encodeURIComponent(p.en);
  };
  draw();
}

// ---------- صفحه‌ی یک قطعه ----------
async function partPage(en) {
  const seq = window.__partPageSeq = (window.__partPageSeq || 0) + 1;
  await loadPinmap();
  app.innerHTML = skeleton(4);
  const list = await partsLoad();
  // اگر کاربر در این فاصله به مسیر دیگری رفته، این صفحه نباید جای آن را بگیرد
  if (seq !== window.__partPageSeq) return;
  const p = list.find(x => x.en === en);
  if (!p) { app.innerHTML = '<h1>🔩 قطعه</h1><div class="empty">این قطعه پیدا نشد. <a href="#/parts">فهرست قطعه‌ها</a></div>'; return; }
  setTitle(p.fa);
  const same = list.filter(x => x !== p && (x.cat === p.cat || (x.tags || []).some(t => (p.tags || []).includes(t)))).slice(0, 6);
  app.innerHTML = `<p class="muted"><a href="#/parts">‹ همه‌ی قطعات</a></p>
  <div class="phero"><div class="pbig">${partArt(p)}</div><div><h1>${esc(p.fa)}</h1><p class="lead" dir="ltr">${esc(p.en)}</p>
    <p class="pboard">${(p.board || []).map(b => `<span>${esc(b)}</span>`).join('')}</p>
    <p>${esc(p.desc)}</p>
    <div class="cta"><button class="btn accent" id="pds">⬇ دیتاشیت (${partDS(p)})</button><button class="btn ghost" id="pquiz">🎓 آزمون کوچک</button><button class="btn ghost" id="pboard">🧰 رفع عیب برد</button></div></div></div>
  <div id="prelated"></div>
  ${typeof feedbackHTML === 'function' ? feedbackHTML() : ''}
  <div class="pgrid2">
    <section class="pbox"><h2>📍 کجا دیده می‌شود</h2><p>${esc(p.where)}</p>
      <h2>⚙️ مشخصات</h2><ul class="prate">${(p.rating || []).map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join('')}</ul>
      ${(p.ds || []).length ? `<h2>📄 نکته‌های دیتاشیت</h2><ul class="prate">${p.ds.map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join('')}</ul>` : ''}
      <h2>🧩 پکیج و نقش روی برد</h2><p>${esc(p.pack)} · نقش: <b>${esc(p.sym)}</b> · کد: <b dir="ltr">${esc(p.code)}</b></p></section>
    <section class="pbox"><h2>🔌 پایه‌ها</h2>${typeof pinMapSVG === 'function' && pinMapSVG(p) ? `<div class="pmwrap">${pinMapSVG(p)}</div>` : (PARTS.pinmapOffline ? '<p class="muted" role="status">📴 آفلاین: نقشه‌ی پایه بارگذاری نشد؛ فهرست پایه‌ها در زیر آمده است.</p>' : '')}<ul class="ppins">${(p.pins || []).map(x => `<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul>
      <h2>♻️ جایگزین‌ها</h2><ul class="palt">${(p.alt || []).map(a => `<li><a href="#/parts/${encodeURIComponent(a.en || '')}"><b>${esc(a.fa || a.en)}</b><em>${esc(a.en || '')}${a.note ? ' · ' + esc(a.note) : ''}</em></a></li>`).join('')}</ul></section>
  </div>
  <section class="pbox pfaq"><h2>❓ پرسش‌های رایج</h2>${(p.faq || []).map(f => `<details class="faq"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</section>
  ${same.length ? `<h2>🔎 مشابه‌های دیگر</h2><div class="pgrid">${same.map(x => `<a class="pcard" href="#/parts/${encodeURIComponent(x.en)}"><span class="part-art">${partArt(x)}</span><span class="pbody"><b>${esc(x.fa)}</b><small dir="ltr">${esc(x.en)}</small><em>${esc(x.pack)}</em></span><span class="pgo">›</span></a>`).join('')}</div>` : ''}`;
  // درس‌های رفع عیبی که این قطعه در آن‌ها به کار می‌آید (جستجو در نام/کد/ابزار درس)
  const relHost = document.getElementById('prelated');
  if (relHost && typeof faultsLoad === 'function') {
    faultsLoad().then(fl => {
      const words = [p.en, p.fa, p.code].filter(Boolean).map(x => String(x).toLowerCase());
      const rel = (fl || []).filter(f => {
        const hay = (f.fa + ' ' + f.en + ' ' + f.intro + ' ' + f.tool + ' ' + f.steps.map(x => x.t + ' ' + x.d).join(' ')).toLowerCase();
        return words.some(w => w.length > 3 && hay.includes(w));
      }).slice(0, 4);
      if (!rel.length) return;
      relHost.innerHTML = `<h2>🧰 درس‌های رفع عیب مرتبط</h2><div class="flgrid">${rel.map(f => `<a class="flcard" href="#/faults/${encodeURIComponent(f.id)}"><span class="flart">${fltSceneThumb(f)}</span><span class="flbody"><b>${f.icon} ${esc(f.fa)}</b><small dir="ltr">${esc(f.en)}</small><em>${f.steps.length} گام · ${f.quiz.length} سؤال</em></span></a>`).join('')}</div>`;
    }).catch(() => {});
  }
  if (typeof bindFeedback === 'function') bindFeedback('part', p.en);
  document.getElementById('pboard').onclick = () => { location.hash = '#/faults'; };
  document.getElementById('pquiz').onclick = () => { location.hash = '#/exam'; };
  document.getElementById('pds').onclick = () => {
    const t = `${p.fa}\n${p.en}\n\n${p.desc}\n\nپکیج: ${p.pack}\nکد روی برد: ${p.code}\nنقش: ${p.sym}\n\nپایه‌ها:\n${(p.pins || []).map(x => `- ${x[0]}: ${x[1]}`).join('\n')}\n\nمشخصات:\n${(p.rating || []).map(r => `- ${r[0]}: ${r[1]}`).join('\n')}\n\nپرسش‌ها:\n${(p.faq || []).map(f => `- ${f[0]}\n  ${f[1]}`).join('\n')}\n`;
    const url = URL.createObjectURL(new Blob([t], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = (p.en || 'part').replace(/[^\w.-]+/g, '_') + '.txt';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
}
