// =====================================================================
//  کارگاه تعمیرکار — ابزارهای روزمره‌ی میز کار
//  ۱) چک‌لیست تعمیر: تیک‌لیست گام‌به‌گام که روی دستگاه خودت ذخیره می‌شود
//  ۲) دفتر کار: شرح تعمیر، قطعه‌ی عوض‌شده، زمان و هزینه‌ی هر کار
//  ۳) بانک ولتاژ: مرجع سریع ریل‌ها و قطعات پرتکرار
//  ۴) کدخوان قطعه: SMD مقاومت/خازن/سلف و کد دیود
//  داده‌ها در localStorage همین دستگاه می‌مانند (هیچ‌چیز به سرور نمی‌رود)
// =====================================================================

const BENCH_KEY = { jobs: 'benchJobs', checks: 'benchChecks' };
const benchLoad = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? (k === BENCH_KEY.checks ? {} : []) : v; } catch { return k === BENCH_KEY.checks ? {} : []; } };
const benchSave = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const benchId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const benchToday = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };

// ---------- چک‌لیست‌های آماده‌ی میز کار ----------
const BENCH_LISTS = [
  {
    id: 'nopower', t: 'برد روشن نمی‌شود', icon: '🔌', items: [
      'ولتاژ آداپتور را با مولتی‌متر بسنج (بارگذاری نکرده)',
      'ورودی برد را قبل از فیوز بسنج؛ اگر بود و بعد از فیوز نبود = فیوز سوخته',
      'فیوز را در حالت بوق تست کن (باید بوق بدهد)',
      'اتصال کوتاه ریل‌های اصلی را با بوق بسنج (OL = سالم)',
      'رگولاتور ورودی: ورودی و خروجی و زمین را بسنج',
      'سوییچ پاور / ماسفت ورودی را چک کن',
      'خازن‌های الکترولیتی ورودی را از نظر برجستگی و ESR ببین',
      'با منبع محدود (۵ ولت / ۱۰۰ میلی‌آمپر) تست کن؛ جریان بالا = اتصال کوتاه'
    ]
  },
  {
    id: 'charge', t: 'شارژ نمی‌کند', icon: '🔋', items: [
      'ولتاژ باتری را بسنج؛ اگر زیر ۳ ولت است، باتری یا مدار شارژ مقصر است',
      'ولتاژ ورودی USB (۵ ولت) را روی پد تست ببین',
      'خط داده‌ی USB (D+/D-) را با بوق نسبت به زمین چک کن (نباید اتصال باشد)',
      'مقاومت‌های شناسایی روی خط USB (مثل ۲۲ اهم سری) را بسنج',
      'آی‌سی شارژ: تغذیه‌ی آن و ولتاژ خروجی به باتری را ببین',
      'ترمیستور باتری (NTC) را بسنج؛ قطع بودن آن شارژ را متوقف می‌کند',
      'سنسور جریان (شنت) را چک کن',
      'با شارژر و کابل سالم دیگر تست کن تا مقصر کابل/آداپتور باشد یا برد'
    ]
  },
  {
    id: 'boot', t: 'بوت نمی‌شود / بوت‌لوپ', icon: '♻️', items: [
      'همه‌ی ریل‌های ولتاژ را بسنج (هسته، حافظه، I/O)',
      'کلاک کریستال را با اسیلوسکوپ ببین (موج سالم؟)',
      'خروجی RESET را چک کن؛ اگر همیشه صفر است مدار ریست مقصر است',
      'فلش SPI را با پروگرامر بخوان؛ شناسه‌ی JEDEC را ببین',
      'خطوط SPI (CS، SCK، MOSI، MISO) را از نظر اتصال کوتاه و قطعی بسنج',
      'تغذیه‌ی فلش و آی‌سی اصلی را روی پایه‌ی خودشان بسنج، نه روی ریل',
      'ماسفت/ترانزیستور ریست را چک کن',
      'اگر لاگ بوت داری، آخرین خط قبل از ریست را پیدا کن'
    ]
  },
  {
    id: 'safety', t: 'ایمنی میز کار (قبل از شروع)', icon: '⚠️', items: [
      'کابل برق، آداپتور و باتری جدا شد',
      'خازن‌های بزرگ تخلیه شد و با مولتی‌متر چک شد',
      'پریز میز ارت دارد و محافظ جان سالم است',
      'دست‌ها خشک، کفش و دستکش عایق پوشیده',
      'عینک ایمنی روی چشم و نوشیدنی از میز برداشته شد',
      'هویه در پایه و کپسول آتش‌نشانی نزدیک میز',
      'منبع تغذیه با محدودکننده‌ی جریان تنظیم شد'
    ]
  },
  {
    id: 'hotcold', t: 'تست گرم و سرد', icon: '🌡️', items: [
      'عیب دقیقاً چه‌وقت ظاهر می‌شود؟ یادداشت شد',
      'کل برد گرم شد (دما زیر ۸۰ درجه)',
      'یک‌به‌یک آی‌سی‌ها و رگولاتورها گرم شدند',
      'ناحیه‌ی مشکوک با اسپری سرد یا یخ سرد شد',
      'عیب با سرما برطرف شد؟ همان نقطه مقصر است',
      'قطعه تعویض و تست گرم تکرار شد',
      'نتیجه در دفتر کار ثبت شد'
    ]
  },
  {
    id: 'water', t: 'آب‌خورده', icon: '💧', items: [
      'برق را قطع کن (باتری و آداپتور)',
      'با الکل ایزوپروپیل ۹۹٪ و برس نرم بشور',
      'با هوای گرم و کم‌فشار کامل خشک کن',
      'با ذره‌بین دنبال مسیر سبز/سفید یا خورده بگرد',
      'هر مسیر مشکوک را با بوق بسنج',
      'زیر آی‌سی‌ها و کانکتورها را بازرسی کن',
      'مسیرهای خورده را با سیم نازک بازسازی کن',
      'با منبع محدود تست کن، بعد برق اصلی'
    ]
  },
  {
    id: 'usb', t: 'USB وصل نمی‌شود / کار نمی‌کند', icon: '🔗', items: [
      'ولتاژ VBUS را روی پد کانکتور USB بسنج (باید ۵ ولت باشد)',
      'خطوط D+ و D- را با بوق نسبت به زمین چک کن (نباید اتصال باشند)',
      'مقاومت‌های سری خطوط داده (معمولاً ۲۲ اهم) را بسنج',
      'پایه‌ی CC کانکتور USB-C را چک کن (مقاومت ۵.۱ کیلواهم به زمین)',
      'ماسفت یا آی‌سی محافظ USB را بررسی کن',
      'پایه‌های کانکتور را از نظر لحیم سرد و پد کنده‌شده ببین',
      'با کابل و پورت سالم دیگر تست کن تا مقصر کابل/پورت باشد یا برد'
    ]
  },
  {
    id: 'backlight', t: 'صفحه روشن است ولی تصویر نیست', icon: '🖥️', items: [
      'با چراغ قوه به صفحه نگاه کن؛ اگر تصویر محو دیده شد، نور پس‌زمینه مقصر است',
      'ولتاژ ریل نور پس‌زمینه (معمولاً ۱۲ تا ۲۰ ولت) را بسنج',
      'فیوز و ماسفت درایور نور پس‌زمینه را چک کن',
      'کابل FPC نمایشگر را جدا و دوباره وصل کن (تماس و پارگی)',
      'پالس CLK و داده‌ی تصویر را روی کانکتور نمایشگر با اسیلوسکوپ ببین',
      'خازن‌های بایاس پنل را از نظر اتصال‌کوتاه بسنج',
      'اگر پنل سالم است، کنترلر تصویر یا کابل را عوض کن'
    ]
  },
  {
    id: 'overheat', t: 'داغ می‌شود', icon: '🌡️', items: [
      'با دوربین حرارتی یا شگرد رزین نقطه‌ی داغ را پیدا کن',
      'جریان مصرفی کل برد را با شنت یا منبع محدود بسنج',
      'قطعه‌ی داغ را با هوای گرم بردار و دوباره تست کن',
      'خازن‌های نزدیک قطعه‌ی داغ را از نظر اتصال کوتاه بسنج',
      'ماسفت‌ها و دیودهای سوئیچینگ را چک کن',
      'مسیرهای زیر قطعه‌ی داغ را از نظر اتصال کوتاه ببین',
      'بعد از تعویض، دمای قطعه‌ی نو را ببین (باید خنک بماند)'
    ]
  }
];

// ---------- بانک ولتاژ ----------
const BENCH_VOLTS = [
  { t: 'ریل‌های تغذیه‌ی رایج', icon: '⚡', rows: [
    ['۵ ولت', 'USB، آداپتور، ورودی رگولاتورها', '۴.۷۵ تا ۵.۲۵ ولت'],
    ['۳.۳ ولت', 'MCU، فلش، سنسورها، منطق دیجیتال', '۳.۲ تا ۳.۴ ولت'],
    ['۱.۸ ولت', 'حافظه‌ی DDR، بخش‌هایی از MCU', '۱.۷۵ تا ۱.۸۵ ولت'],
    ['۱.۲ ولت', 'هسته‌ی پردازنده (Vcore)', '۱.۱۵ تا ۱.۳ ولت'],
    ['۰.۹ ولت', 'هسته‌ی CPU/SoC مدرن', '۰.۸۵ تا ۰.۹۵ ولت']
  ] },
  { t: 'مقدارهای مرجع اندازه‌گیری', icon: '📏', rows: [
    ['مقاومت بین VCC و GND (بوق)', 'اتصال‌کوتاه کامل', '۰ تا ۲ اهم'],
    ['مقاومت بین VCC و GND (سالم)', 'بسته به مدار', 'بیشتر از ۱۰۰ اهم'],
    ['ولتاژ دیود در حالت دیود', 'دیود سیلیکونی سالم', '۰.۵ تا ۰.۷ ولت'],
    ['ولتاژ دیود شاتکی در حالت دیود', 'دیود شاتکی سالم', '۰.۲ تا ۰.۴ ولت'],
    ['ولتاژ بایاس LCD سگمنتی', 'اختلاف VLCD با زمین', '۳ تا ۵ ولت'],
    ['ولتاژ نور پس‌زمینه', 'ریل LED بک‌لایت', '۱۲ تا ۲۰ ولت'],
    ['افت ولتاژ شنت شارژ', 'در جریان شارژ معمولی', '۱۰ تا ۵۰ میلی‌ولت'],
    ['کریستال ۳۲.۷۶۸ کیلوهرتز', 'ساعت واقعی (RTC)', '۳۲.۷۶۸ کیلوهرتز']
  ] },
  { t: 'قطعات پرتکرار', icon: '🔧', rows: [
    ['دیود سیلیکونی (1N4148)', 'افت ولتاژ در حالت هدایت', '۰.۶ تا ۰.۷ ولت'],
    ['دیود شاتکی (SS34)', 'افت ولتاژ کم', '۰.۲ تا ۰.۴ ولت'],
    ['LED قرمز', 'ولتاژ روشن شدن', '۱.۸ تا ۲.۲ ولت'],
    ['LED سفید/آبی', 'ولتاژ روشن شدن', '۳.۰ تا ۳.۴ ولت'],
    ['ماسفت N-channel (Vgs روشن)', 'برای روشن شدن کامل', 'بیشتر از ۴.۵ ولت'],
    ['ترانزیستور BJT (Vbe)', 'در حالت فعال', '۰.۶ تا ۰.۷ ولت'],
    ['آی‌سی خطی AMS1117', 'ولتاژ ورودی و افت', 'ورودی ۵ ولت، افت ۱.۱ ولت'],
    ['خازن الکترولیتی (ESR سالم)', 'مقدار معمول', '۰.۰۵ تا ۰.۵ اهم']
  ] }
];

// ---------- کدخوان قطعه ----------
// مقاومت SMD: ۳ رقم (۴۷۲) یا ۴ رقم (۱۰۰۲) یا R (4R7 / R47)
function benchResCode(code) {
  const s = String(code || '').trim().toUpperCase();
  if (!s) return null;
  const fmt = v => {
    const n = Number(v);
    if (!isFinite(n)) return null;
    if (n >= 1e6) return `${+(n / 1e6).toFixed(3)}\u200e MΩ`;
    if (n >= 1e3) return `${+(n / 1e3).toFixed(3)} kΩ`;
    return `${+n.toFixed(3)} Ω`;
  };
  let m;
  if ((m = /^(\d{3})$/.exec(s))) {
    const v = Number(m[1].slice(0, 2)) * Math.pow(10, Number(m[1][2]));
    return { v, label: fmt(v), note: 'سه رقم: دو رقم اول × ۱۰ به توان رقم آخر' };
  }
  if ((m = /^(\d{4})$/.exec(s))) {
    const v = Number(m[1].slice(0, 3)) * Math.pow(10, Number(m[1][3]));
    return { v, label: fmt(v), note: 'چهار رقم: سه رقم اول × ۱۰ به توان رقم آخر (دقت ۱٪)' };
  }
  if ((m = /^(\d)[Rr](\d+)$/.exec(s)) || (m = /^[Rr](\d+)$/.exec(s))) {
    const v = m[2] === undefined ? Number('0.' + m[1]) : Number(m[1] + '.' + m[2]);
    return { v, label: fmt(v), note: 'حرف R جای ممیز است' };
  }
  if ((m = /^(\d{2})[Rr](\d)$/.exec(s))) {
    const v = Number(m[1] + '.' + m[2]);
    return { v, label: fmt(v), note: 'حرف R جای ممیز است' };
  }
  return null;
}

// خازن SMD: سه رقم بر حسب پیکوفاراد (104 = ۱۰۰ نانوفاراد)
function benchCapCode(code) {
  const s = String(code || '').trim().toUpperCase();
  if (!/^\d{3}$/.test(s)) return null;
  const pf = Number(s.slice(0, 2)) * Math.pow(10, Number(s[2]));
  const nf = pf / 1000, uf = nf / 1000;
  const label = (uf >= 1 ? `${+uf.toFixed(2)} µF` : nf >= 1 ? `${+nf.toFixed(2)} nF` : `${+pf.toFixed(1)} pF`) + '\u200e';
  return { pf, label, note: 'سه رقم بر حسب پیکوفاراد: دو رقم اول × ۱۰ به توان رقم آخر' };
}

// سلف SMD: R=ممیز، عدد = میکروهانری (4R7 = ۴.۷ میکروهانری)
function benchIndCode(code) {
  const s = String(code || '').trim().toUpperCase();
  if (!s) return null;
  const m = /^(\d)[Rr](\d)$/.exec(s);
  if (m) return { v: Number(m[1] + '.' + m[2]), label: `${m[1]}.${m[2]} µH\u200e`, note: 'حرف R جای ممیز؛ مقدار بر حسب میکروهانری' };
  const n = Number(s);
  if (isFinite(n) && n > 0) return { v: n, label: `${n} µH\u200e`, note: 'مقدار بر حسب میکروهانری' };
  return null;
}

// کد رنگی مقاومت (برای مقاومت‌های ترمیستور/سیمی)
const BENCH_COLORS = { 0: 'مشکی', 1: 'قهوه‌ای', 2: 'قرمز', 3: 'نارنجی', 4: 'زرد', 5: 'سبز', 6: 'آبی', 7: 'بنفش', 8: 'خاکستری', 9: 'سفید' };
const BENCH_COLOR_HEX = { 0: '#1a1a1a', 1: '#6b3f1d', 2: '#d32f2f', 3: '#f57c00', 4: '#fbc02d', 5: '#388e3c', 6: '#1976d2', 7: '#7b1fa2', 8: '#757575', 9: '#f5f5f5' };
const BENCH_TOL = [['قهوه‌ای', 1], ['قرمز', 2], ['سبز', 0.5], ['آبی', 0.25], ['بنفش', 0.1], ['خاکستری', 0.05], ['طلایی', 5], ['نقره‌ای', 10]];

// محاسبه‌ی مقدار مقاومت از روی چهار نوار رنگی (نوار چهارم = خطا)
function benchResColors(c1, c2, c3, tol) {
  const v = (Number(c1) * 10 + Number(c2)) * Math.pow(10, Number(c3));
  const fmt = n => n >= 1e6 ? `${+(n / 1e6).toFixed(3)} MΩ` : n >= 1e3 ? `${+(n / 1e3).toFixed(3)} kΩ` : `${+n.toFixed(3)} Ω`;
  return { v, label: fmt(v), tol: tol === undefined ? null : Number(tol) };
}

// ---------- صفحه‌ی کارگاه ----------
async function benchPage(tab) {
  const T = ['check', 'jobs', 'ref', 'code', 'colors'].includes(tab) ? tab : 'check';
  app.innerHTML = `<h1>🧰 کارگاه تعمیرکار</h1>
  <p class="lead">ابزارهای روزمره‌ی میز کار: چک‌لیست تعمیر، دفتر کار، بانک ولتاژ و کدخوان قطعه. داده‌های تو فقط روی همین دستگاه ذخیره می‌شود.</p>
  <div class="chipbar" role="group" aria-label="بخش‌های کارگاه">
    ${[['check', '✅ چک‌لیست'], ['jobs', '📓 دفتر کار'], ['ref', '⚡ بانک ولتاژ'], ['code', '🔢 کدخوان قطعه'], ['colors', '🎨 کد رنگی']].map(([k, t]) => `<a class="cchip ${T === k ? 'on' : ''}" href="#/bench/${k}">${t}</a>`).join('')}
  </div>
  <div id="benchbody"></div>`;
  const host = document.getElementById('benchbody');
  if (T === 'check') benchCheck(host);
  else if (T === 'jobs') benchJobs(host);
  else if (T === 'ref') benchRef(host);
  else if (T === 'colors') benchColors(host);
  else benchCode(host);
  setTitle('کارگاه تعمیرکار');
}

// ---------- ۱) چک‌لیست تعمیر ----------
function benchCheck(host) {
  const state = benchLoad(BENCH_KEY.checks);            // { [listId]: { [index]: true } }
  const cur = (state.__cur && state.__cur.id) || BENCH_LISTS[0].id;
  const list = BENCH_LISTS.find(x => x.id === cur) || BENCH_LISTS[0];
  const done = state[list.id] || {};
  const n = list.items.filter((_, i) => done[i]).length;
  host.innerHTML = `<div class="benchbar">
      <label class="muted" for="benchlist">دستگاه:</label>
      <select id="benchlist" class="search" aria-label="انتخاب چک‌لیست">
        ${BENCH_LISTS.map(x => `<option value="${x.id}" ${x.id === list.id ? 'selected' : ''}>${x.icon} ${esc(x.t)}</option>`).join('')}
      </select>
      <span class="benchprog" id="benchprog"></span>
    </div>
    <ol class="checklist" id="checklist">
      ${list.items.map((it, i) => `<li><label class="chk"><input type="checkbox" data-i="${i}" ${done[i] ? 'checked' : ''}>
        <span>${esc(it)}</span></label></li>`).join('')}
    </ol>
    <p class="muted">این فهرست را می‌توانی در حین تعمیر تیک بزنی؛ تیک‌ها ذخیره می‌شوند تا کار را نصفه رها نکنی.</p>
    <div class="benchacts"><button class="copy" id="benchreset">پاک کردن تیک‌های این دستگاه</button></div>`;
  const prog = document.getElementById('benchprog');
  let cnt = list.items.filter((_, i) => done[i]).length;
  const drawProg = () => { prog.textContent = `${cnt} از ${list.items.length} انجام شد`; prog.className = 'benchprog' + (cnt === list.items.length ? ' ok' : ''); };
  drawProg();
  host.querySelectorAll('#checklist input').forEach(cb => cb.onchange = () => {
    const st = benchLoad(BENCH_KEY.checks);
    st[list.id] = st[list.id] || {};
    if (cb.checked) st[list.id][cb.dataset.i] = true; else delete st[list.id][cb.dataset.i];
    st.__cur = { id: list.id };
    benchSave(BENCH_KEY.checks, st);
    cnt = list.items.filter((_, i) => st[list.id][i]).length;
    prog.textContent = `${cnt} از ${list.items.length} انجام شد`;
    prog.className = 'benchprog' + (cnt === list.items.length ? ' ok' : '');
  });
  document.getElementById('benchlist').onchange = e => {
    const st = benchLoad(BENCH_KEY.checks); st.__cur = { id: e.target.value }; benchSave(BENCH_KEY.checks, st);
    benchPage('check');
  };
  document.getElementById('benchreset').onclick = () => {
    const st = benchLoad(BENCH_KEY.checks); delete st[list.id]; benchSave(BENCH_KEY.checks, st); benchPage('check');
  };
}

// ---------- ۲) دفتر کار ----------
function benchJobs(host) {
  const jobs = benchLoad(BENCH_KEY.jobs);
  host.innerHTML = `<section class="pbox">
      <h2>📓 ثبت تعمیر تازه</h2>
      <div class="jobform">
        <input id="jdev" class="search" type="text" placeholder="دستگاه یا برد: مثلاً لپ‌تاپ ASUS X540" aria-label="دستگاه">
        <input id="jsym" class="search" type="text" placeholder="علامت خرابی: روشن نمی‌شود، شارژ نمی‌کند…" aria-label="علامت خرابی">
        <input id="jfix" class="search" type="text" placeholder="تعمیر انجام‌شده: تعویض خازن C31" aria-label="تعمیر">
        <input id="jcost" class="search" type="number" min="0" step="1000" placeholder="هزینه (تومان)" aria-label="هزینه">
        <input id="jmin" class="search" type="number" min="0" step="5" placeholder="زمان (دقیقه)" aria-label="زمان">
        <button class="btn" id="jadd">➕ ثبت</button>
      </div>
      <p class="muted" id="jerr"></p>
    </section>
    <section class="pbox"><h2>🕘 تعمیرهای من</h2><div id="joblist"></div></section>`;
  const err = document.getElementById('jerr');
  const draw = () => {
    const js = benchLoad(BENCH_KEY.jobs);
    const box = document.getElementById('joblist');
    if (!js.length) { box.innerHTML = '<div class="empty">هنوز تعمیری ثبت نکرده‌ای. اولین کارت را بالا اضافه کن تا سابقه‌ات ساخته شود.</div>'; return; }
    const total = js.reduce((a, j) => a + (Number(j.cost) || 0), 0);
    const mins = js.reduce((a, j) => a + (Number(j.min) || 0), 0);
    box.innerHTML = `<p class="muted">${js.length} تعمیر · جمع هزینه ${total.toLocaleString('fa-IR')} تومان · ${mins.toLocaleString('fa-IR')} دقیقه کار</p>
      <ul class="joblist">${js.map(j => `<li>
        <div><b>${esc(j.dev || '—')}</b> <small class="muted">${esc(j.date || '')}</small>
          <div class="muted">${esc(j.sym || '')}</div>
          <div>🔧 ${esc(j.fix || '')}</div>
          ${(j.cost || j.min) ? `<small class="muted">${j.cost ? `${Number(j.cost).toLocaleString('fa-IR')} تومان` : ''}${j.cost && j.min ? ' · ' : ''}${j.min ? `${Number(j.min).toLocaleString('fa-IR')} دقیقه` : ''}</small>` : ''}
        </div>
        <button class="copy" data-del="${j.id}" aria-label="حذف">🗑</button>
      </li>`).join('')}</ul>`;
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      benchSave(BENCH_KEY.jobs, benchLoad(BENCH_KEY.jobs).filter(x => x.id !== b.dataset.del));
      draw();
    });
  };
  draw();
  document.getElementById('jadd').onclick = () => {
    const dev = document.getElementById('jdev').value.trim();
    const sym = document.getElementById('jsym').value.trim();
    const fix = document.getElementById('jfix').value.trim();
    if (!dev && !fix) { err.textContent = 'دستگاه یا تعمیر انجام‌شده را بنویس.'; return; }
    err.textContent = '';
    const js = benchLoad(BENCH_KEY.jobs);
    js.unshift({ id: benchId(), date: benchToday(), dev, sym, fix, cost: document.getElementById('jcost').value, min: document.getElementById('jmin').value });
    benchSave(BENCH_KEY.jobs, js);
    document.getElementById('jdev').value = ''; document.getElementById('jsym').value = '';
    document.getElementById('jfix').value = ''; document.getElementById('jcost').value = ''; document.getElementById('jmin').value = '';
    draw();
  };
}

// ---------- ۳) بانک ولتاژ ----------
function benchRef(host) {
  host.innerHTML = BENCH_VOLTS.map(g => `<section class="pbox">
      <h2>${g.icon} ${esc(g.t)}</h2>
      <div class="reftable" role="table">
        ${g.rows.map(r => `<div class="refrow" role="row"><b role="cell">${esc(r[0])}</b><span class="muted" role="cell">${esc(r[1])}</span><code role="cell">${esc(r[2])}</code></div>`).join('')}
      </div>
    </section>`).join('') + `<p class="muted">این اعداد مرجع تقریبی‌اند؛ برای قطعه‌ی خاص خودت دیتاشیت را ببین.</p>`;
}

// ---------- ۴) کدخوان قطعه ----------
function benchCode(host) {
  host.innerHTML = `<section class="pbox">
      <h2>🔢 کد خوانده‌شده روی قطعه را بنویس</h2>
      <div class="jobform">
        <input id="cinput" class="search" type="text" placeholder="مثلاً 472 یا 4R7 یا 104" aria-label="کد قطعه" autocomplete="off">
        <div class="seg" role="group" aria-label="نوع قطعه">
          <button data-ct="r" class="on">مقاومت</button><button data-ct="c">خازن</button><button data-ct="l">سلف</button>
        </div>
      </div>
      <div id="cout" class="codeout"></div>
    </section>
    <section class="pbox"><h2>📖 راهنمای کد</h2>
      <ul class="codehelp">
        <li><b>مقاومت سه‌رقمی:</b> ۴۷۲ = ۴۷ × ۱۰² = ۴.۷ کیلواهم</li>
        <li><b>مقاومت چهاررقمی:</b> ۱۰۰۲ = ۱۰۰ × ۱۰² = ۱۰ کیلواهم (دقت ۱٪)</li>
        <li><b>ممیز:</b> حرف R جای ممیز است؛ 4R7 = ۴.۷ اهم · R47 = ۰.۴۷ اهم</li>
        <li><b>خازن:</b> سه رقم بر حسب پیکوفاراد؛ ۱۰۴ = ۱۰۰ نانوفاراد = ۰.۱ میکروفاراد</li>
        <li><b>سلف:</b> مقدار بر حسب میکروهانری؛ 4R7 = ۴.۷ میکروهانری</li>
        <li><b>رنگ‌ها:</b> ${Object.entries(BENCH_COLORS).map(([k, v]) => `${k} ${v}`).join(' · ')}</li>
      </ul>
    </section>`;
  let type = 'r';
  const inp = document.getElementById('cinput'), out = document.getElementById('cout');
  const draw = () => {
    const s = inp.value.trim();
    if (!s) { out.innerHTML = '<p class="muted">کد را بنویس تا مقدارش را بگویی.</p>'; return; }
    const r = type === 'r' ? benchResCode(s) : type === 'c' ? benchCapCode(s) : benchIndCode(s);
    if (!r) { out.innerHTML = `<p class="bad">«${esc(s)}» کد معتبری برای ${type === 'r' ? 'مقاومت' : type === 'c' ? 'خازن' : 'سلف'} نیست.</p>`; return; }
    out.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">${esc(r.label)}</span><small class="muted">${esc(r.note)}</small></div>`;
  };
  inp.oninput = draw;
  host.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => {
    type = b.dataset.ct;
    host.querySelectorAll('[data-ct]').forEach(x => x.classList.toggle('on', x === b));
    draw();
  });
  draw();
}

// ---------- ۵) کد رنگی مقاومت ----------
function benchColors(host) {
  const names = Object.entries(BENCH_COLORS).map(([k, v]) => `${k}: ${v}`).join(' · ');
  const sel = (id, label, def) => `<label>${label}<select id="${id}" class="search">${Object.entries(BENCH_COLORS).map(([k, v]) => `<option value="${k}" ${String(k) === String(def) ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
  host.innerHTML = `<section class="pbox">
      <h2>🎨 کد رنگی مقاومت (۴ نوار)</h2>
      <p class="muted">نوارهای مقاومت را از چپ به راست (نوار خطا در سمت راست) انتخاب کن تا مقدارش را بگوید.</p>
      <div class="colorgrid">
        ${sel('c1', 'نوار ۱', 4)}${sel('c2', 'نوار ۲', 7)}${sel('c3', 'نوار ۳ (ضریب)', 2)}
        <label>نوار ۴ (خطا)<select id="c4" class="search">${BENCH_TOL.map(([n, v], i) => `<option value="${v}" ${n === 'طلایی' ? 'selected' : ''}>${n} (${v}٪)</option>`).join('')}</select></label>
      </div>
      <div id="colorout" class="codeout"></div>
      <div class="colorbar" id="colorbar"></div>
    </section>
    <section class="pbox"><h2>📖 راهنمای نوارها</h2>
      <ul class="codehelp">
        <li><b>نوار ۱ و ۲:</b> رقم‌های اول و دوم مقدار (۰ تا ۹)</li>
        <li><b>نوار ۳:</b> تعداد صفرها (ضریب ده‌تایی)</li>
        <li><b>نوار ۴:</b> درصد خطا (طلایی ۵٪، نقره‌ای ۱۰٪، قهوه‌ای ۱٪)</li>
        <li><b>رنگ‌ها:</b> ${names}</li>
      </ul>
    </section>`;
  const out = document.getElementById('colorout'), bar = document.getElementById('colorbar');
  const draw = () => {
    const c1 = document.getElementById('c1').value, c2 = document.getElementById('c2').value, c3 = document.getElementById('c3').value, c4 = document.getElementById('c4').value;
    const r = benchResColors(c1, c2, c3, c4);
    const tolName = (BENCH_TOL.find(x => String(x[1]) === String(c4)) || [''])[0];
    out.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">${esc(r.label)}</span><small class="muted">${esc(BENCH_COLORS[c1])} · ${esc(BENCH_COLORS[c2])} · ${esc(BENCH_COLORS[c3])} · ${esc(tolName)} (${esc(c4)}٪ خطا)</small></div>`;
    bar.innerHTML = [c1, c2, c3].map(c => `<i style="background:${BENCH_COLOR_HEX[c]}" title="${esc(BENCH_COLORS[c])}"></i>`).join('') + `<i style="background:${c4 === '5' ? '#c9a227' : c4 === '10' ? '#b0b0b0' : BENCH_COLOR_HEX[c4] || '#888'}" title="${esc(tolName)}"></i>`;
  };
  ['c1', 'c2', 'c3', 'c4'].forEach(id => document.getElementById(id).onchange = draw);
  draw();
}
