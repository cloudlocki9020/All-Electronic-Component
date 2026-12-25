// بخش «خطایابی قطعات الکترونیک» — درس‌های گام‌به‌گام با صحنه‌ی متحرک SVG
// داده از /api/faults می‌آید (content/parts/faults.js)

const FLT = { list: null, loading: null };

async function faultsLoad() {
  if (FLT.list) return FLT.list;
  if (!FLT.loading) {
    FLT.loading = fetch('/api/faults').then(r => r.ok ? r.json() : []).then(a => {
      FLT.list = Array.isArray(a) ? a : [];
      FLT.loading = null;
      return FLT.list;
    }).catch(() => { FLT.loading = null; return []; });
  }
  return FLT.loading;
}

// ---------- صحنه‌های متحرک خطایابی ----------
// SVG صحنه‌ها در js/scenes.js ساخته می‌شود (fltScene / fltSceneFor)

// ---------- صفحه‌ی فهرست درس‌های خطایابی ----------
async function faultsPage() {
  app.innerHTML = skeleton(6);
  const list = await faultsLoad();
  if (!list.length) return (app.innerHTML = '<h1>🧰 رفع عیب بورد</h1><div class="empty">درس‌های خطایابی بارگذاری نشد.</div>');
  setTitle('رفع عیب بورد');
  const dn = doneFaults();
  const F = { q: '', st: 'all', cat: 'all' };
  app.innerHTML = `<h1>🧰 رفع عیب بوردهای الکترونیک</h1>
  <p class="lead">${list.length} درس با صحنه‌ی متحرک: از «برد روشن نمی‌شود» تا «بوت‌لوپ» و «شارژ نمی‌کند». هر درس گام‌به‌گام است، با ابزار لازم و آزمون کوچک.</p>
  <div class="labbar"><input id="fq" class="search" type="search" placeholder="جستجوی درس: شارژ، بوت، USB، خازن…" aria-label="جستجوی درس" autocomplete="off">
    <div class="seg" role="group" aria-label="وضعیت">${[['all', 'همه'], ['todo', 'انجام‌نشده'], ['done', 'تمام‌شده']].map(([v, t]) => `<button data-st="${v}">${t}</button>`).join('')}</div></div>
  <div class="chipbar" role="group" aria-label="دسته‌بندی">${[{ id: 'all', t: 'همه', icon: '🧪' }, ...CATS].map(c => `<button class="cchip" data-cat="${c.id}">${c.icon} ${esc(c.t)} <small>${c.id === 'all' ? list.length : list.filter(f => catOfFault(f).id === c.id).length}</small></button>`).join('')}</div>
  <p class="muted" id="flcount" role="status"></p>
  <div class="flgrid" id="flgrid"></div>`;
  const grid = document.getElementById('flgrid'), cnt = document.getElementById('flcount');
  const draw = () => {
    const out = filterFaults(list, F, dn, catOfFault);
    app.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('on', b.dataset.st === F.st));
    app.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === F.cat));
    cnt.textContent = out.length === list.length ? '' : `${out.length} درس پیدا شد`;
    grid.innerHTML = out.length ? out.map(f => `<a class="flcard ${dn.includes(f.id) ? 'done' : ''}" href="#/faults/${encodeURIComponent(f.id)}">
      <span class="flart">${fltSceneFor(f)}</span>
      <span class="flbody"><b>${f.icon} ${esc(f.fa)}</b><small dir="ltr">${esc(f.en)}</small>
      <em>${f.steps.length} گام · ${f.quiz.length} سؤال ${dn.includes(f.id) ? '· ✓ تمام‌شده' : ''}</em>
      <span class="fltool">${esc(f.tool)}</span></span></a>`).join('')
      : '<div class="empty">درسی با این فیلتر پیدا نشد. <button class="copy" id="flreset">پاک کردن فیلترها</button></div>';
    const rs = document.getElementById('flreset');
    if (rs) rs.onclick = () => { F.q = ''; F.st = 'all'; F.cat = 'all'; document.getElementById('fq').value = ''; draw(); };
  };
  document.getElementById('fq').oninput = e => { F.q = e.target.value; draw(); };
  app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { F.st = b.dataset.st; draw(); });
  app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { F.cat = b.dataset.cat; draw(); });
  draw();
}

// ---------- صفحه‌ی یک درس خطایابی ----------
async function faultPage(id) {
  app.innerHTML = skeleton(4);
  const list = await faultsLoad();
  const f = list.find(x => x.id === id);
  if (!f) { app.innerHTML = '<h1>🧪 خطایابی</h1><div class="empty">این درس پیدا نشد. <a href="#/faults">فهرست درس‌ها</a></div>'; return; }
  setTitle(f.fa);
  app.innerHTML = `<p class="muted"><a href="#/faults">‹ همه‌ی درس‌های خطایابی</a></p>
  <div class="phero flhero"><div class="pbig">${f.icon}</div><div><h1>${esc(f.fa)}</h1><p class="lead" dir="ltr">${esc(f.en)}</p><p>${esc(f.intro)}</p><p class="muted">🧰 ابزار: ${esc(f.tool)}</p></div></div>
  <div id="flteach"></div>
  <div id="flquiz"></div>
  ${feedbackHTML()}`;
  fltTeach(f);
  document.getElementById('flquiz').innerHTML = '';
  const qb = document.createElement('section');
  qb.className = 'pbox';
  qb.innerHTML = '<button class="btn" id="flqstart">🎓 شروع آزمون خطایابی</button><div id="flqbox"></div>';
  document.getElementById('flquiz').appendChild(qb);
  qb.querySelector('#flqstart').onclick = () => { qb.querySelector('#flqstart').remove(); fltQuiz(f, qb.querySelector('#flqbox')); };
  bindFeedback('fault', f.id);
}

// ---------- آموزش گام‌به‌گام با صحنه‌ی متحرک ----------
function fltTeach(f) {
  let i = 0;
  const host = document.getElementById('flteach');
  const box = document.createElement('section');
  box.className = 'pteach flteach';
  box.innerHTML = `<div class="pteach-head"><span class="ptstep" id="flstep"></span><h2 id="fltitle"></h2></div>
    <div class="pteach-body"><div class="ptscene" id="flscene">${fltSceneFor(f)}</div><div class="pttext" id="fltext"></div></div>
    <div class="ptnav"><button class="copy" id="flprev" aria-label="گام قبلی">→ قبلی</button><button class="btn" id="flnext">بعدی ←</button><span class="muted" id="fldots" aria-live="polite"></span></div>`;
  host.appendChild(box);
  const key = sceneOf(f);
  const draw = () => {
    const st = f.steps[i];
    box.querySelector('#fltitle').textContent = st.t;
    box.querySelector('#fltext').innerHTML = esc(st.d);
    box.querySelector('#flstep').textContent = `گام ${i + 1} از ${f.steps.length}`;
    box.querySelector('#fldots').textContent = '●'.repeat(i + 1) + '○'.repeat(f.steps.length - i - 1);
    const sc = box.querySelector('#flscene');
    sc.classList.remove('pulse'); void sc.offsetWidth; sc.classList.add('pulse');
    fltStepScene(sc, key, i);                 // فریم همان گام روشن، بقیه محو
    fltStepBar(sc, i, f.steps.length);        // نوار پیشرفت رنگی داخل صحنه
    box.querySelector('#flprev').disabled = i === 0;
    box.querySelector('#flnext').textContent = i === f.steps.length - 1 ? '✓ تمام' : 'بعدی ←';
    // گام جاری در آدرس ذخیره می‌شود تا با رفرش یا بازگشت از درس دیگر، از همان‌جا ادامه دهی
    try { localStorage.setItem('faultStep:' + f.id, String(i)); } catch { /* حالت خصوصی مرورگر */ }
  };
  const go = n => { i = Math.max(0, Math.min(f.steps.length - 1, n)); draw(); };
  box.querySelector('#flnext').onclick = () => { if (i < f.steps.length - 1) go(i + 1); else { go(0); } };
  box.querySelector('#flprev').onclick = () => { if (i > 0) go(i - 1); };
  // کلیدهای جهت‌دار: چپ/راست = گام بعد/قبل (RTL: چپ = جلو)
  box.tabIndex = -1;
  box.onkeydown = e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i + 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(i - 1); }
  };
  const saved = Number(jget('faultStep:' + f.id, 0));
  if (Number.isInteger(saved) && saved > 0 && saved < f.steps.length) i = saved;
  draw();
}

// ---------- آزمون کوچک ----------
// نمره‌ی درس از نسبت پاسخ‌های درست: ۳ ستاره = همه درست، ۲ ستاره = حداقل دوسوم، ۱ ستاره = حداقل یک‌سوم
function fltStars(score, total) {
  if (!total) return 0;
  if (score === total) return 3;
  if (score / total >= 2 / 3) return 2;
  if (score / total >= 1 / 3) return 1;
  return 0;
}
function fltQuiz(f, box) {
  const qs = f.quiz;
  let i = 0, score = 0, answered = false;
  const draw = () => {
    if (i >= qs.length) {
      const stars = fltStars(score, qs.length);
      // درس با نمره‌ی کامل «تمام‌شده» حساب می‌شود؛ نمره‌ی کمتر هم ستاره‌ی حساب را بالا می‌برد
      const firstTime = stars === 3 && !doneFaults().includes(f.id);
      if (stars === 3) markFaultDone(f.id);
      // امتیاز سمت سرور: برای کاربر واردشده ذخیره می‌شود و «درس تمام‌شده» را در حسابش ثبت می‌کند
      if (tok() && stars > 0) fetch('/api/score', { method: 'POST', headers: hdr(), body: JSON.stringify({ slug: f.id, stars }) }).catch(() => {});
      const done = doneFaults().includes(f.id);
      box.innerHTML = `<section class="pbox quizdone"><h2>🎉 ${score} از ${qs.length} درست!</h2>
        <p class="muted">${stars === 3 ? 'عالی! این درس را کامل بلدی.' : stars === 2 ? 'خوب بود؛ برای سه ستاره یک بار دیگر درس را ببین.' : 'یک بار دیگر درس را ببین و دوباره امتحان کن.'}</p>
        <p class="qstars" aria-label="${stars} از ۳ ستاره">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
        ${done ? '<p class="muted">این درس در فهرست درس‌های تمام‌شده‌ی توست.</p>' : ''}
        <div class="cta"><button class="btn" id="flqagain">🔄 دوباره</button>${nextFaultLink(f.id)}</div></section>`;
      box.querySelector('#flqagain').onclick = () => { i = 0; score = 0; answered = false; draw(); };
      if (firstTime) confetti();
      return;
    }
    const Q = qs[i];
    box.innerHTML = `<section class="pbox pquiz"><h2>🎓 آزمون خطایابی (${i + 1}/${qs.length})</h2><p class="qtext">${esc(Q.q)}</p>
      <div class="qopts">${Q.o.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>
      <p class="qwhy" id="flqwhy" aria-live="polite"></p></section>`;
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (answered) return; answered = true;
      const ok = +b.dataset.k === Q.r;
      if (ok) score++;
      box.querySelectorAll('.opt').forEach(x => { if (+x.dataset.k === Q.r) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); x.disabled = true; });
      const why = Q.why ? ` <span class="qwhytxt">${esc(Q.why)}</span>` : '';
      box.querySelector('#flqwhy').innerHTML = (ok ? '✅ درست!' : '❌ جواب درست مشخص شد.') + why;
      setTimeout(() => { i++; answered = false; draw(); }, Q.why ? 1800 : 900);
    });
  };
  draw();
}

// لینک درس بعدی: از فهرست بارگذاری‌شده، اولین درسی که هنوز تمام نشده
function nextFaultLink(curId) {
  const list = (FLT.list || []), dn = doneFaults();
  const i = list.findIndex(f => f.id === curId);
  const nxt = list.slice(i + 1).find(f => !dn.includes(f.id)) || list.find(f => !dn.includes(f.id) && f.id !== curId);
  return nxt ? `<a class="btn ghost" href="#/faults/${encodeURIComponent(nxt.id)}">درس بعدی: ${esc(nxt.fa)} ←</a>` : '<a class="btn ghost" href="#/cert">🎓 گواهی</a>';
}
// ذرات کوچک برای جشن تمام‌شدن درس (با احترام به prefers-reduced-motion)
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const host = document.createElement('div');
  host.className = 'confetti';
  host.setAttribute('aria-hidden', 'true');
  host.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="--x:${Math.round(Math.random() * 100)}%;--d:${(Math.random() * .6 + .5).toFixed(2)}s;--c:${PALETTE[i % PALETTE.length]}"></i>`).join('');
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 2200);
}
