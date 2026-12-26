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

// ---------- صفحه‌ی «تعمیرات انواع بورد»: یک بخش جداگانه برای تعمیر مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه و برد صنعتی ----------
// دسته‌های درونی این بخش؛ هر درس repair با کلید id به یکی از این گروه‌ها می‌نشیند
const REPAIR_GROUPS = [
  { id: 'mb', t: 'مادربرد کامپیوتر', icon: '🖥️', ids: ['f-mb-no-power', 'f-mb-vrm', 'f-mb-short-12v', 'f-mb-ram', 'f-mb-post', 'f-mb-pcie'], note: 'از پاور و ۵VSB تا VRM، رم، POST و اسلات PCIe' },
  { id: 'lap', t: 'لپ‌تاپ', icon: '💻', ids: ['f-laptop-charger', 'f-laptop-kb', 'f-laptop-backlight'], note: 'شارژر و Sense، صفحه‌کلید و تاچ‌پد، نور پس‌زمینه' },
  { id: 'phone', t: 'برد موبایل', icon: '📱', ids: ['f-phone-water', 'f-phone-nand', 'f-phone-touch', 'f-phone-no-service'], note: 'آب‌خوردگی، NAND و ری‌بوت‌لوپ، تاچ، آنتن' },
  { id: 'tv', t: 'تلویزیون و اینورتر', icon: '📺', ids: ['f-tv-psu', 'f-tv-backlight', 'f-inverter'], note: 'برد تغذیه‌ی تلویزیون، بک‌لایت و اینورتر ۱۲ به ۲۲۰' },
  { id: 'psu', t: 'منبع تغذیه و سوئیچینگ', icon: '🔌', ids: ['f-psu-atx', 'f-psu-output', 'f-smps-feedback'], note: 'پاور ATX، افت زیر بار و حلقه‌ی فیدبک' },
  { id: 'ind', t: 'برد صنعتی و کنترلی', icon: '🏭', ids: ['f-inductive-load', 'f-arduino', 'f-motor-driver', 'f-plc-io'], note: 'دیود هرزگرد، آردوینو، درایور موتور و ورودی/خروجی PLC' },
  { id: 'printer3d', t: 'برد دستگاه چاپگر سه‌بعدی (3D Printer)', icon: '🧱', ids: ['f-3dp-mb', 'f-3dp-hotend', 'f-3dp-drv', 'f-3dp-fan', 'f-3dp-bed', 'f-3dp-limit', 'f-3dp-fw', 'f-3dp-safe'], note: 'برد اصلی و ریل‌های ۲۴/۵/۳.۳ ولت، هیتر و ترموستور، درایور استپر محورها و اکسترودر، فن‌ها و PWM خنک‌کننده، هیت‌بورد و ترمیستور صفحه، سوئیچ لیمیت و پراب صفر، فریمور و کارت SD و USB، حفاظت بیش‌دما و ترموستات ایمنی' },
  { id: 'router', t: 'برد دستگاه CNC فرز و روتر', icon: '🪚', ids: ['f-router-drv', 'f-router-psu', 'f-router-usb', 'f-router-vfd', 'f-router-limit', 'f-router-probe', 'f-router-coolant', 'f-router-estop'], note: 'ماژول درایور استپر و Vref، منبع تغذیه و ریل‌های ۲۴/۵ ولت، ارتباط USB و مبدل سریال، اینورتر اسپیندل VFD، سوئیچ لیمیت و پراب صفر، پراب Z، پمپ خنک‌کننده و رله‌ی M8، استپ اضطراری و حفاظت' },
  { id: 'laser', t: 'برد دستگاه لیزر و حکاکی CO2', icon: '🔴', ids: ['f-laser-tube', 'f-laser-psu', 'f-laser-ctrl', 'f-laser-water', 'f-laser-air', 'f-laser-switch', 'f-laser-fw', 'f-laser-hv-safe'], note: 'لوله‌ی CO2 و مسیر آینه و عدسی، منبع HV، برد کنترل و درایور استپر، خنک‌کننده و سنسور آب، دمنده‌ی هوا و نازل، قفل درب و کلید ایمنی، فریمور و USB و نمایشگر، ایمنی ولتاژ بالا و ارت' },
  { id: 'ess', t: 'برد ایستگاه شارژ و پکیج باتری (ESS)', icon: '🔋', ids: ['f-ess-bms', 'f-ess-chg', 'f-ess-dcdc', 'f-ess-inv', 'f-ess-sense', 'f-ess-relay', 'f-ess-comm', 'f-ess-probe'], note: 'برد BMS و سنجش سلول، شارژر PFC و ریل DC، مبدل دوطرفه DC-DC، پل IGBT و فیلتر اینورتر، سنجش دما و جریان، رله و پیش‌شارژ، ارتباط CAN و پایش راه دور، تست عایق و نشتی ولتاژ بالا' },
  { id: 'cctv', t: 'برد CCTV و درب بازکن (DVR و آفیس)', icon: '🎥', ids: ['f-cctv-psu', 'f-cctv-hdd', 'f-cctv-poe', 'f-cctv-hdmi', 'f-cctv-net', 'f-cctv-boot', 'f-door-relay', 'f-door-card'], note: 'تغذیه و ریل‌های DVR/NVR، هارد و کانکتور SATA، پورت PoE و ترانسفورمر شبکه، خروجی HDMI/VGA و آی‌سی بافر، ارتباط LAN و PHY، بوت و فلش SPI، رله و خروجی قفل درب بازکن، ماژول کارت RFID و سنسور درب' },
  { id: 'light', t: 'برد روشنایی و تئاتر (دیمر و DMX)', icon: '🎭', ids: ['f-light-psu', 'f-light-triac', 'f-light-ssr', 'f-light-dmx', 'f-light-addr', 'f-light-zero', 'f-light-mos', 'f-light-iso'], note: 'تغذیه و ریل‌های برد روشنایی صحنه، تریاک و دیاک و نوار نویز، رله‌ی حالت جامد SSR، خط DMX512 و ترنسیور RS485، آدرس‌دهی و دیپ‌سوئیچ، عبور از صفر و فیدبک دیمر دیجیتال، درایور PWM و ماسفت LED، ایزولاسیون و زمین' },
  { id: 'lab', t: 'برد تجهیزات آزمایشگاهی و اندازه‌گیری', icon: '🔬', ids: ['f-lab-psu', 'f-lab-dmm', 'f-lab-dso', 'f-lab-sig', 'f-lab-lcr', 'f-lab-chg', 'f-lab-comm', 'f-lab-probe'], note: 'منبع تغذیه‌ی آزمایشگاهی و رگولاتور، مولتی‌متر دیجیتال و تقسیم‌کننده‌ی ورودی، اسیلوسکوپ دیجیتال و فرانت‌اند، مولد سیگنال و شمارنده‌ی فرکانس، LCR متر و پل اندازه‌گیری، باتری و شارژر دستگاه، ارتباط USB/سریال، پروب و تضعیف ۱۰×' },
  { id: 'plc', t: 'برد کنترل صنعتی و PLC', icon: '🏭', ids: ['f-plc-pwr', 'f-plc-di', 'f-plc-do', 'f-plc-ai', 'f-plc-comm', 'f-plc-mod', 'f-plc-wdt', 'f-plc-hmi'], note: 'تغذیه و ریل ۲۴ ولت تابلو، ورودی‌های دیجیتال و اپتوکوپلر، خروجی رله‌ای و ترانزیستوری، ورودی آنالوگ ۴-۲۰mA، ارتباط RS485/Modbus، ماژول‌های توسعه و باس پشتی، کریستال و باتری پشتیبان و Watchdog، HMI و پنل اپراتور' },
  { id: 'lift', t: 'برد آسانسور و موتور القایی', icon: '🛗', ids: ['f-lift-psu', 'f-lift-relay', 'f-lift-vfd', 'f-lift-enc', 'f-lift-brake', 'f-lift-door', 'f-lift-enc-lcd', 'f-lift-mot'], note: 'تغذیه و ریل‌های تابلو، رله‌ها و کنتاکتورهای ایمنی، ریل DC و پل IGBT درایور، انکودر و فیدبک سرعت، ترمز الکترومغناطیسی، درها و کلیدهای حد، نمایشگر و برد فراخوانی، سیم‌پیچ و عایق موتور القایی' },
  { id: 'bms', t: 'BMS باتری و خودرو برقی', icon: '🔋', ids: ['f-bms-sense', 'f-bms-balance', 'f-bms-mosfet', 'f-bms-afe', 'f-bms-comm', 'f-bms-precharge', 'f-bms-insul', 'f-bms-inv'], note: 'سنس ولتاژ سلول‌ها، مدار تعادل و مقاومت تخلیه، ماسفت شارژ/دشارژ و شنت جریان، آی‌سی AFE، ارتباط CAN/RS485، پیش‌شارژ و کنتاکتور HV، پایش ایزولاسیون IMD، درایور IGBT و مبدل DC-DC' },
  { id: 'med', t: 'برد تجهیزات پزشکی', icon: '🩺', ids: ['f-med-psu', 'f-med-ecg', 'f-med-spo2', 'f-med-nibp', 'f-med-vent', 'f-med-defib', 'f-med-infus', 'f-med-esu'], note: 'منبع تغذیه و ایزوله‌ی بخش بیمار، خط ECG، سنسور SpO2، پمپ و سنسور فشار NIBP، ونتیلاتور و سنسور جریان، خازن HV دیفیبریلاتور، پمپ انفوزیون و خروجی RF یونیت جراحی' },
  { id: 'cnc', t: 'برد CNC و درایور پله‌ای', icon: '🛠️', ids: ['f-cnc-psu', 'f-cnc-comm', 'f-cnc-step', 'f-cnc-enable', 'f-cnc-limit', 'f-cnc-spindle', 'f-cnc-drv-ic'], note: 'منبع تغذیه و ریل‌ها، ارتباط USB/سریال، موتور نمی‌چرخد، ENABLE و ریزپله، کلید حد و ورودی ایزوله، خروجی اسپیندل، آی‌سی درایور و ماسفت‌ها' },
  { id: 'weld', t: 'دستگاه جوش اینورتری', icon: '🔥', ids: ['f-weld-no-power', 'f-weld-bridge', 'f-weld-gatedrv', 'f-weld-no-output', 'f-weld-aux', 'f-weld-display', 'f-weld-hf', 'f-weld-feed'], note: 'بی‌برق و باس، پل IGBT و خطای اضافه‌جریان، درایور و اپتوکوپلر، بی‌خروجی و ترانس، فن و حرارت، نمایشگر و ولوم، HF و گاز TIG، موتور تغذیه سیم MIG، فیدبک جریان' },
  { id: 'pv', t: 'اینورتر خورشیدی (PV)', icon: '☀️', ids: ['f-pv-no-power', 'f-pv-mppt', 'f-pv-igbt', 'f-pv-relay', 'f-pv-comm', 'f-pv-battery', 'f-pv-string', 'f-pv-cooling'], note: 'بی‌برق، MPPT و بوست، پل IGBT، رله‌ی شبکه و حفاظت جزیره‌ای، ارتباط، باتری هیبرید، خطای رشته و خنک‌کاری' },
  { id: 'amp', t: 'آمپلی‌فایر و اسپیکر اکتیو', icon: '🔊', ids: ['f-amp-no-power', 'f-amp-output-ic', 'f-amp-preamplifier', 'f-amp-protect', 'f-amp-speaker', 'f-amp-smps', 'f-amp-btl', 'f-amp-classd'], note: 'بی‌برق و ریل دوگانه، آی‌سی توان، پری‌آمپ و وزوز، رله‌ی حفاظت، بلندگو و کراس‌اور، منبع سوئیچینگ، BTL و طبقه‌ی D' },
  { id: 'ev', t: 'شارژر EV و ایستگاه شارژ', icon: '🚗', ids: ['f-evse-no-power', 'f-evse-contactor', 'f-evse-pilot', 'f-evse-prox', 'f-evse-meter', 'f-obc-hv', 'f-obc-igbt', 'f-obc-dcdc', 'f-obc-comm'], note: 'ایستگاه بی‌برق، کنتاکتور، خط CP و PP، اندازه‌گیری انرژی؛ باس HV، IGBT و PFC، مبدل DC-DC و CAN' },
  { id: 'ups', t: 'یو‌پی‌اس و اینورتر باتری', icon: '🔋', ids: ['f-ups-no-power', 'f-ups-battery', 'f-ups-inverter', 'f-ups-charger-ic', 'f-ups-relay', 'f-inv-mosfet', 'f-inv-driver', 'f-inv-lc-filter', 'f-inv-softstart'], note: 'یو‌پی‌اس بی‌برق، شارژ باتری، خروجی روی باتری، آی‌سی شارژ، رله؛ پل ماسفت، درایور نیم‌پل، فیلتر LC و حفاظت اینورتر' },
  { id: 'led', t: 'درایور LED و برد روشنایی', icon: '💡', ids: ['f-led-no-light', 'f-led-flicker', 'f-led-strip', 'f-led-constant', 'f-led-dimmer', 'f-led-ic', 'f-led-buck', 'f-led-pfc', 'f-led-solar'], note: 'درایور بی‌نور، ریپل و سوسو، نوار LED، جریان ثابت و شنت، دیمر و تریاک، آی‌سی درایور، باک، PFC و چراغ خورشیدی' },
  { id: 'ac', t: 'کولر گازی (اسپلیت)', icon: '❄️', ids: ['f-ac-no-power', 'f-ac-sensor', 'f-ac-fan', 'f-ac-relay', 'f-ac-comm', 'f-ac-inverter', 'f-ac-ipm', 'f-ac-thyristor', 'f-ac-display'], note: 'تغذیه‌ی برد داخلی، سنسور و خطای E، فن، رله و فرمان، خط ارتباطی، IPM و درایور سوپاپ' },
  { id: 'appl', t: 'لوازم خانگی (لباسشویی و یخچال)', icon: '🌀', ids: ['f-wm-no-power', 'f-wm-relay', 'f-wm-inverter', 'f-wm-sensor', 'f-wm-display', 'f-rf-power', 'f-rf-defrost', 'f-rf-compressor', 'f-rf-fan', 'f-rf-display'], note: 'منبع تغذیه و رله‌های لباسشویی، درایور BLDC، سنسور و پنل، برد یخچال، دفروست، کمپرسور، فن و نمایشگر' },
  { id: 'ecu', t: 'برد خودرو (ECU)', icon: '🚗', ids: ['f-ecu-power', 'f-ecu-sensor', 'f-ecu-can', 'f-ecu-output', 'f-ecu-flash'], note: 'برق KL30/KL15، سنسور و مرجع ۵ ولت، خط CAN، درایور عملگر، فلش و ایموبیلایزر' },
  { id: 'weldold', t: 'اینورتر جوشکاری — خروجی و فیدبک', icon: '⚡', ids: ['f-weld-output', 'f-weld-feedback'], note: 'ترانس و دیود خروجی، فیدبک جریان' }
];
const repairGroupOf = f => REPAIR_GROUPS.find(g => g.ids.includes(f.id)) || null;

async function repairPage() {
  app.innerHTML = skeleton(6);
  const list = await faultsLoad();
  if (!list.length) return (app.innerHTML = '<h1>🛠️ تعمیرات انواع بورد</h1><div class="empty">درس‌های تعمیرات بارگذاری نشد.</div>');
  setTitle('تعمیرات انواع بورد');
  const dn = doneFaults();
  const mine = list.filter(f => trackOfFault(f) === 'repair');
  const done = mine.filter(f => dn.includes(f.id)).length;
  const pct = mine.length ? Math.round(done / mine.length * 100) : 0;
  app.innerHTML = `<h1>🛠️ تعمیرات انواع بورد</h1>
  <p class="lead">بخش جداگانه‌ی تعمیرات: ${mine.length} درس برای مادربرد کامپیوتر، لپ‌تاپ، برد موبایل، تلویزیون، منبع تغذیه و برد صنعتی. هر درس پنج گام، صحنه‌ی متحرک با نام پایه‌ها و آزمون کوچک دارد.</p>
  <div class="rbar"><div class="rbar-bg"><div class="rbar-fill" style="width:${pct}%"></div></div>
    <span class="muted">${done} از ${mine.length} درس تعمیرات تمام شده (${pct}٪)</span>
    <a class="btn ghost" href="#/exam">📝 آزمون این مسیر</a></div>
  <div class="labbar"><input id="rgq" class="search" type="search" placeholder="جستجو در گروه‌های تعمیرات: کولر، LED، جوش، CNC…" aria-label="جستجوی گروه تعمیرات" autocomplete="off"></div>
  <div class="chipbar" role="group" aria-label="گروه تعمیرات" id="rgchips">${REPAIR_GROUPS.map(g => `<button class="cchip" data-rg="${g.id}">${g.icon} ${esc(g.t)} <small>${mine.filter(f => g.ids.includes(f.id)).length}</small></button>`).join('')}</div>
  <p class="muted" id="rgcount" role="status"></p>
  <div class="rgrid" id="rgrid">${REPAIR_GROUPS.map(g => {
    const items = mine.filter(f => g.ids.includes(f.id));
    const gd = items.filter(f => dn.includes(f.id)).length;
    return `<section class="rgroup" id="rg-${g.id}">
      <h2>${g.icon} ${esc(g.t)} <small class="muted">${gd}/${items.length} تمام‌شده</small></h2>
      <p class="muted">${esc(g.note)}</p>
      <div class="flgrid">${items.map(f => `<a class="flcard ${dn.includes(f.id) ? 'done' : ''}" href="#/faults/${encodeURIComponent(f.id)}">
        <span class="flart">${fltSceneFor(f)}</span>
        <span class="flbody"><b>${f.icon} ${esc(f.fa)}</b><small dir="ltr">${esc(f.en)}</small>
        <em>${f.steps.length} گام · ${f.quiz.length} سؤال ${dn.includes(f.id) ? '· ✓ تمام‌شده' : ''}</em>
        <span class="fltool">${esc(f.tool)}</span></span></a>`).join('')}</div>
    </section>`;
  }).join('')}</div>
  <div class="cta"><a class="btn accent" href="#/faults/${encodeURIComponent((mine[0] || {}).id || 'f-no-power')}">شروع از درس اول تعمیرات</a>
    <a class="btn ghost" href="#/">🗺️ همه‌ی مسیرهای یادگیری</a></div>`;
  // فیلتر گروه‌ها: با کلیک روی چیپ هر گروه یا تایپ در جستجو، فقط گروه‌های مربوط می‌مانند
  const rgGrid = document.getElementById('rgrid'), rgCnt = document.getElementById('rgcount'), rgQ = document.getElementById('rgq');
  if (!rgGrid || !rgCnt || !rgQ) return;
  const RF = { q: '', g: 'all' };
  const drawRG = () => {
    const q = RF.q.trim().toLowerCase();
    const show = g => {
      const items = mine.filter(f => g.ids.includes(f.id));
      if (RF.g !== 'all' && g.id !== RF.g) return false;
      if (!q) return true;
      return (g.t + ' ' + (g.note || '') + ' ' + items.map(f => f.fa + ' ' + f.en + ' ' + f.tool).join(' ')).toLowerCase().includes(q);
    };
    const gs = REPAIR_GROUPS.filter(show);
    app.querySelectorAll('[data-rg]').forEach(b => b.classList.toggle('on', b.dataset.rg === RF.g));
    rgGrid.innerHTML = gs.length ? gs.map(g => {
      const items = mine.filter(f => g.ids.includes(f.id));
      const gd = items.filter(f => dn.includes(f.id)).length;
      return `<section class="rgroup" id="rg-${g.id}">
        <h2>${g.icon} ${esc(g.t)} <small class="muted">${gd}/${items.length} تمام‌شده</small></h2>
        <p class="muted">${esc(g.note)}</p>
        <div class="flgrid">${items.map(f => `<a class="flcard ${dn.includes(f.id) ? 'done' : ''}" href="#/faults/${encodeURIComponent(f.id)}">
          <span class="flart">${fltSceneFor(f)}</span>
          <span class="flbody"><b>${f.icon} ${esc(f.fa)}</b><small dir="ltr">${esc(f.en)}</small>
          <em>${f.steps.length} گام · ${f.quiz.length} سؤال ${dn.includes(f.id) ? '· ✓ تمام‌شده' : ''}</em>
          <span class="fltool">${esc(f.tool)}</span></span></a>`).join('')}</div>
      </section>`;
    }).join('') : '<div class="empty">گروهی با این فیلتر پیدا نشد. <button class="copy" id="rgreset">پاک کردن فیلترها</button></div>';
    const rs = document.getElementById('rgreset');
    if (rs) rs.onclick = () => { RF.q = ''; RF.g = 'all'; rgQ.value = ''; drawRG(); };
    rgCnt.textContent = (gs.length === REPAIR_GROUPS.length && !q) ? '' : `${gs.length} گروه از ${REPAIR_GROUPS.length} گروه`;
  };
  rgQ.oninput = e => { RF.q = e.target.value; drawRG(); };
  app.querySelectorAll('[data-rg]').forEach(b => b.onclick = () => { RF.g = RF.g === b.dataset.rg ? 'all' : b.dataset.rg; drawRG(); });
  drawRG();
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
  ${typeof feedbackHTML === 'function' ? feedbackHTML() : ''}`;
  fltTeach(f);
  document.getElementById('flquiz').innerHTML = '';
  const qb = document.createElement('section');
  qb.className = 'pbox';
  qb.innerHTML = '<button class="btn" id="flqstart">🎓 شروع آزمون خطایابی</button><div id="flqbox"></div>';
  document.getElementById('flquiz').appendChild(qb);
  qb.querySelector('#flqstart').onclick = () => { qb.querySelector('#flqstart').remove(); fltQuiz(f, qb.querySelector('#flqbox')); };
  if (typeof bindFeedback === 'function') bindFeedback('fault', f.id);
}

// ---------- آموزش گام‌به‌گام با صحنه‌ی متحرک ----------
function fltTeach(f) {
  let i = 0;
  const host = document.getElementById('flteach');
  const box = document.createElement('section');
  box.className = 'pteach flteach';
  box.innerHTML = `<div class="pteach-head"><span class="ptstep" id="flstep"></span><h2 id="fltitle"></h2></div>
    <div class="pteach-body"><div class="ptscene" id="flscene">${fltSceneFor(f)}</div><div class="pttext" id="fltext"></div></div>
    <div class="ptnav"><button class="copy" id="flprev">→ قبلی</button><button class="btn" id="flnext">بعدی ←</button><span class="muted" id="fldots"></span></div>`;
  host.appendChild(box);
  const key = sceneOf(f);
  // میان‌بر صفحه‌کلید: ← و → برای گام بعد/قبل (فقط تا وقتی این صفحه باز است)
  if (window.__fltKeys) window.removeEventListener('keydown', window.__fltKeys);
  window.__fltKeys = ev => {
    if (!document.body.contains(box)) { window.removeEventListener('keydown', window.__fltKeys); window.__fltKeys = null; return; }
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); if (i < f.steps.length - 1) { i++; draw(); } }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); if (i > 0) { i--; draw(); } }
  };
  window.addEventListener('keydown', window.__fltKeys);
  const draw = () => {
    const st = f.steps[i];
    box.querySelector('#fltitle').textContent = st.t;
    box.querySelector('#fltext').innerHTML = esc(st.d);
    box.querySelector('#flstep').textContent = `گام ${i + 1} از ${f.steps.length}`;
    box.querySelector('#fldots').textContent = '●'.repeat(i + 1) + '○'.repeat(f.steps.length - i - 1);
    const sc = box.querySelector('#flscene');
    sc.className = 'ptscene flscene act' + i;
    sc.classList.remove('pulse'); void sc.offsetWidth; sc.classList.add('pulse');
    // صحنه با گام جاری هم‌زمان می‌شود: بخش مربوط به همین گام روشن می‌ماند
    const svg = sc.querySelector('.fltscene');
    fltStepScene(svg, key, i);
    fltStepBar(svg, i, f.steps.length);   // نوار پیشرفت رنگی داخل صحنه
    box.querySelector('#flprev').disabled = i === 0;
    box.querySelector('#flnext').textContent = i === f.steps.length - 1 ? '✓ تمام' : 'بعدی ←';
  };
  box.querySelector('#flnext').onclick = () => { if (i < f.steps.length - 1) { i++; draw(); } else { i = 0; draw(); } };
  box.querySelector('#flprev').onclick = () => { if (i > 0) { i--; draw(); } };
  draw();
}

// درس بعدی در همان ترتیب فهرست (برای دکمه‌ی «درس بعدی» بعد از آزمون)
function fltNextOf(id) {
  const list = FLT.list || [];
  const k = list.findIndex(x => x.id === id);
  return k >= 0 && k < list.length - 1 ? list[k + 1] : null;
}

// ---------- آزمون کوچک ----------
function fltQuiz(f, box) {
  const qs = f.quiz;
  let i = 0, score = 0, answered = false;
  const draw = () => {
    if (i >= qs.length) {
      const full = score === qs.length;
      if (full) { markFaultDone(f.id); if (tok()) fetch('/api/score', { method: 'POST', headers: hdr(), body: JSON.stringify({ slug: f.id, stars: 3 }) }).catch(() => {}); }
      else if (tok()) fetch('/api/score', { method: 'POST', headers: hdr(), body: JSON.stringify({ slug: f.id, stars: 1 }) }).catch(() => {});
      const nx = fltNextOf(f.id);
      box.innerHTML = `<section class="pbox quizdone"><h2>${full ? '🎉' : '📘'} ${score} از ${qs.length} درست!</h2>
        <p>${full ? 'عالی! این درس را کامل بلدی.' : 'یک بار دیگر درس را ببین و دوباره امتحان کن.'}</p>
        <div class="cta"><button class="btn" id="flqagain">🔄 دوباره</button>
        ${nx ? `<a class="btn accent" href="#/faults/${encodeURIComponent(nx.id)}">درس بعدی: ${esc(nx.fa)} ←</a>` : ''}
        <a class="btn ghost" href="#/faults">🧰 فهرست درس‌ها</a></div></section>`;
      box.querySelector('#flqagain').onclick = () => { i = 0; score = 0; answered = false; draw(); };
      return;
    }
    const Q = qs[i];
    box.innerHTML = `<section class="pbox pquiz"><h2>🎓 آزمون خطایابی (${i + 1}/${qs.length})</h2><p class="qtext">${esc(Q.q)}</p>
      <div class="qopts">${Q.o.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>
      <p class="qwhy" id="flqwhy"></p></section>`;
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (answered) return; answered = true;
      const ok = +b.dataset.k === Q.r;
      if (ok) score++;
      box.querySelectorAll('.opt').forEach(x => { if (+x.dataset.k === Q.r) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); x.disabled = true; });
      box.querySelector('#flqwhy').innerHTML = ok ? '✅ درست!' : `❌ جواب درست: <b>${esc(Q.o[Q.r])}</b>`;
      setTimeout(() => { i++; answered = false; draw(); }, 900);
    });
  };
  draw();
}
