// نقشه‌ی تعمیر یو‌پی‌اس — صفحه‌ی اختصاصی بخش ۵۲
// مسیر کار روی یک یو‌پی‌اس: «بی‌خطرش کن ← عیب را پیدا کن ← تست کن ← گزارش بنویس».
// هر گام به درس خودش در بخش ۵۲ لینک است و صحنه‌ی متحرک همان درس را نشان می‌دهد
// (همان صحنه‌ی درس، با فریم گام جاری روشن و بقیه محو).

// پنج گام مسیر تعمیر یو‌پی‌اس؛ هر گام چند درس از بخش ۵۲ را پوشش می‌دهد
const UPS_STAGES = [
  {
    id: 'safe', t: 'ایمن کن', icon: '🦺', color: '#ffd23f',
    desc: 'پیش از باز کردن قاب: برق و باتری جدا، صبر و تخلیه‌ی خازن، دستکش و عینک و کار با یک دست.',
    ids: ['f-ups-safe-open', 'f-ups-hv-cap', 'f-ups-battery-safe']
  },
  {
    id: 'protect', t: 'حفاظت و ارت', icon: '🛡️', color: '#34c97a',
    desc: 'ارت و نشتی و کلید محافظ جان، اتصال‌کوتاه و حفاظت OVP/OCP، قطعه‌ی داغ و هیت‌سینک زنده.',
    ids: ['f-ups-earth-leak', 'f-ups-short-protect', 'f-ups-hot-touch']
  },
  {
    id: 'test', t: 'تست خروجی', icon: '💡', color: '#5b8cff',
    desc: 'تست خروجی با لامپ و بار ساختگی، سنجش ولتاژ و شکل موج، و تست حالت باتری.',
    ids: ['f-ups-sine-test']
  },
  {
    id: 'repair', t: 'تعمیر شارژر و رله', icon: '🔌', color: '#e0954a',
    desc: 'مسیر شارژ ۱۳.۵ ولت، ماسفت و سنس جریان، آی‌سی شارژ و فیدبک، بوبین و کنتاکت رله، درایور و دیود هرزگرد.',
    ids: ['f-ups-charger-relay']
  },
  {
    id: 'log', t: 'گزارش و نظم', icon: '📋', color: '#9b5de5',
    desc: 'برچسب برد، جدا گذاشتن قطعات، میز خالی و خشک، گزارش تعمیر و پایان کار: برق و ابزار.',
    ids: ['f-ups-bench-log']
  }
];

// همه‌ی درس‌های بخش ۵۲ به ترتیب مسیر (بی‌تکرار)
const UPS_ALL_IDS = [...new Set(UPS_STAGES.flatMap(s => s.ids))];

// نقشه‌ی درس به گام: پیش‌تر هر صدا زدن یک find با includes روی همه‌ی گام‌ها بود
const UPS_STAGE_OF = new Map();
UPS_STAGES.forEach(st => st.ids.forEach(id => { if (!UPS_STAGE_OF.has(id)) UPS_STAGE_OF.set(id, st); }));
const upsStageOf = id => UPS_STAGE_OF.get(id) || null;

// ---------- صفحه ----------
async function upsMapPage() {
  app.innerHTML = skeleton(6);
  // نشانه‌ی این بارگذاری (همان الگوی homePage): اگر کاربر پیش از رسیدن داده به مسیر دیگری
  // رفته باشد، این نتیجه نباید صفحه‌ی تازه را بازنویسی کند.
  window.__upsSeq = (window.__upsSeq || 0) + 1;
  const seq = window.__upsSeq;
  const list = await faultsLoad();
  if (seq !== window.__upsSeq || route().name !== 'upsmap') return;
  const F = Object.fromEntries(list.map(f => [f.id, f]));
  const items = UPS_ALL_IDS.map(id => F[id]).filter(Boolean);
  if (!items.length) return (app.innerHTML = '<h1>🔋 نقشه‌ی تعمیر یو‌پی‌اس</h1><div class="empty" role="alert">درس‌های یو‌پی‌اس بارگذاری نشد؛ اتصال اینترنت یا سرور را بررسی کنید.<br><button class="btn" id="upretry">تلاش دوباره</button> <a href="#/faults">فهرست درس‌ها</a></div>', (() => { const b = document.getElementById('upretry'); if (b) b.onclick = () => upsMapPage(); })());
  setTitle('نقشه‌ی تعمیر یو‌پی‌اس');
  const dn = doneFaults();
  const done = items.filter(f => dn.includes(f.id)).length;
  const pct = items.length ? Math.round(done / items.length * 100) : 0;
  const first = items[0];

  app.innerHTML = `<h1>🔋 نقشه‌ی تعمیر یو‌پی‌اس</h1>
  <p class="lead">مسیر کار روی یک یو‌پی‌اس در ${UPS_STAGES.length} گام: اول ایمنش کن، بعد عیب را پیدا کن، تست کن و آخر گزارش بنویس. ${items.length} درس بخش ۵۲ با صحنه‌ی متحرک.</p>
  <div class="rstats">
    <span class="rstat">📚 ${items.length} درس</span>
    <span class="rstat">🪜 ${UPS_STAGES.length} گام مسیر</span>
    <span class="rstat">🦺 ${items.filter(f => /ایمنی/.test(f.fa)).length} درس ایمنی</span>
    <span class="rstat">🧰 ${items.filter(f => !/ایمنی/.test(f.fa)).length} درس تعمیر</span>
    <span class="rstat">${done} از ${items.length} تمام‌شده</span>
  </div>
  <div class="rbar"><div class="rbar-bg"><div class="rbar-fill" style="width:${pct}%"></div></div>
    <span class="muted">${done} از ${items.length} درس این نقشه تمام شده (${pct}٪)</span>
    <a class="btn ghost" href="#/repair/upssafe">🦺 گروه ایمنی یو‌پی‌اس</a></div>
  <div class="rguide"><b>🧭 این نقشه را چطور بخوانم؟</b>
    <ol>
      <li>از بالا به پایین برو: گام‌های مسیر به ترتیبی هستند که در کارگاه روی یک یو‌پی‌اس انجام می‌دهی.</li>
      <li>روی هر گام بزن تا صحنه‌ی متحرک همان درس نشان داده شود؛ با «گام بعدی» جلو برو.</li>
      <li>هر درس یک <b>آزمون کوچک</b> دارد؛ اگر درست بزنی، آن درس سبز («تمام‌شده») می‌شود.</li>
      <li>قبل از کار با یو‌پی‌اس، حتماً گام اول (ایمن کن) را کامل بخوان: <b>خازن‌های باس ۳۱۰ تا ۳۴۰ ولت</b> زنده‌اند.</li>
      <li>برای جزئیات بیشتر، فهرست کامل درس‌های بخش ۵۲ در <a href="#/faults">رفع عیب بورد</a> و گروه <a href="#/repair/upssafe">ایمنی یو‌پی‌اس</a> است.</li>
    </ol>
  </div>
  <div class="rgrid" id="upsmap">${UPS_STAGES.map((st, si) => {
    const its = st.ids.map(id => F[id]).filter(Boolean);
    const sd = its.filter(f => dn.includes(f.id)).length;
    return `<section class="rgroup upstep" id="up-${st.id}" style="--sc:${st.color}">
      <h2>${st.icon} گام ${si + 1}: ${esc(st.t)} <small class="muted">${sd}/${its.length} تمام‌شده</small></h2>
      <p class="muted">${esc(st.desc)}</p>
      ${its.map((f, k) => `<div class="upcard" data-up="${esc(f.id)}">
        <div class="upscene" data-upscene="${esc(f.id)}"></div>
        <div class="upbody">
          <span class="uphead"><b class="uptitle">${f.icon} ${esc(f.fa)}</b> ${fltLevelChip(f)}</span>
          <small dir="ltr">${esc(f.en)}</small>
          <p class="upint">${esc(f.simple || f.intro)}</p>
          <p class="upsteps">${f.steps.map((s, j) => `<span class="upst${j === 0 ? ' on' : ''}">${j + 1}. ${esc(s.t)}</span>`).join('')}</p>
          <p class="muted upnav" dir="rtl">
            <button class="copy" data-upnav="-1">→ گام قبلی</button>
            <button class="btn" data-upnav="1">گام بعدی ←</button>
            <span class="muted updots" data-updots>●○○○○</span>
            <a class="pchip ${dn.includes(f.id) ? 'ok' : ''}" href="#/faults/${encodeURIComponent(f.id)}">${dn.includes(f.id) ? '✓' : '📖'} درس کامل</a>
          </p>
          <p class="muted">🧰 ${esc(f.tool)}</p>
        </div>
      </div>`).join('')}
    </section>`;
  }).join('')}</div>
  <div class="cta"><a class="btn accent" href="#/faults/${encodeURIComponent(first.id)}">شروع از درس اول نقشه</a>
    <a class="btn ghost" href="#/repair">🛠️ همه‌ی گروه‌های تعمیرات</a></div>`;

  // ---------- نشاندن صحنه‌ها و کنترل گام ----------
  const cards = [...document.querySelectorAll('.upcard')];
  const stepOf = {};   // id → گام جاری
  // نقشه‌ی ظرف → کارت: قلاب __fltSceneReady یک‌بار نصب می‌شود و ظرف را در همین نقشه پیدا می‌کند.
  // پیش‌تر قلاب در هر put بازنویسی می‌شد و فقط آخرین کارت را می‌شناخت؛ صحنه‌ی تنبلِ کارت‌های
  // دیگر بعد از رسیدن، گام و نقطه‌هایش هم‌زمان نمی‌شد.
  const hostToCard = new Map();
  const put = card => {
    const id = card.dataset.up, f = F[id];
    const host = card.querySelector('.upscene');
    if (!host || !f) return;
    hostToCard.set(host, card);
    fltMount(host, f);
    stepOf[id] = 0;
    sync(id, card);
  };
  const sync = (id, card) => {
    const f = F[id], i = stepOf[id] || 0;
    if (!card || !card.isConnected) return;
    const host = card.querySelector('.upscene');
    const svg = host && host.querySelector('.fltscene');
    if (svg && typeof fltStepScene === 'function') fltStepScene(svg, sceneOf(f), i);
    if (svg && typeof fltStepBar === 'function') fltStepBar(svg, i, f.steps.length);
    card.querySelectorAll('.upst').forEach((el, j) => el.classList.toggle('on', j === i));
    const dots = card.querySelector('[data-updots]');
    if (dots) dots.textContent = '●'.repeat(i + 1) + '○'.repeat(Math.max(0, f.steps.length - i - 1));
    const pv = card.querySelector('[data-upnav="-1"]'), nx = card.querySelector('[data-upnav="1"]');
    if (pv) pv.disabled = i === 0;
    if (nx) nx.disabled = i >= f.steps.length - 1;
  };
  // قلاب صحنه‌ی تنبل (scenes.js بعد از نشاندن صحنه‌ی دیررس همین را صدا می‌زند):
  // یک‌بار برای همه‌ی کارت‌های همین صفحه؛ ظرف را در hostToCard پیدا می‌کند.
  window.__fltSceneReady = h => {
    const card = h && hostToCard.get(h);
    if (card && card.isConnected) sync(card.dataset.up, card);
  };
  cards.forEach(card => {
    const id = card.dataset.up;
    put(card);
    card.querySelectorAll('[data-upnav]').forEach(b => b.onclick = () => {
      const f = F[id], d = Number(b.dataset.upnav);
      const n = Math.max(0, Math.min(f.steps.length - 1, (stepOf[id] || 0) + d));
      if (n === stepOf[id]) return;
      stepOf[id] = n;
      sync(id, card);
    });
    // دکمه‌ی «درس کامل» و کارت: رفتن به صفحه‌ی درس (لینک خودش کافی است)
  });
  // میان‌بر صفحه‌کلید: ← / → روی آخرین کارتی که دکمه‌اش زده شده
  const cardOf = new Map(cards.map(c => [c.dataset.up, c]));
  let focusId = null;
  cards.forEach(card => card.addEventListener('click', () => { focusId = card.dataset.up; }));
  if (window.__upsKeys) window.removeEventListener('keydown', window.__upsKeys);
  window.__upsKeys = ev => {
    if (!document.getElementById('upsmap')) { window.removeEventListener('keydown', window.__upsKeys); window.__upsKeys = null; return; }
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (!focusId) return;
    const card = cardOf.get(focusId);
    if (!card) return;
    const f = F[focusId];
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      const d = ev.key === 'ArrowLeft' ? 1 : -1;
      const n = Math.max(0, Math.min(f.steps.length - 1, (stepOf[focusId] || 0) + d));
      if (n !== stepOf[focusId]) { ev.preventDefault(); stepOf[focusId] = n; sync(focusId, card); }
    }
  };
  window.addEventListener('keydown', window.__upsKeys);
}
