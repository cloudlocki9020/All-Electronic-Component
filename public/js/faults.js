// بخش «خطایابی قطعات الکترونیک» — درس‌های گام‌به‌گام با صحنه‌ی متحرک SVG
// داده از /api/faults می‌آید (content/parts/faults.js)

const FLT = { list: null, loading: null };

// ---------- سطح درس‌ها: مبتدی / متوسط / پیشرفته ----------
// داده‌ی `f.level` از سرور می‌آید (content/levels.js)؛ اگر نبود «متوسط» فرض می‌شود.
const FLT_LEVELS = {
  b: { id: 'b', t: 'مبتدی', icon: '🌱', cls: 'lv-b' },
  i: { id: 'i', t: 'متوسط', icon: '🔧', cls: 'lv-i' },
  a: { id: 'a', t: 'پیشرفته', icon: '🔥', cls: 'lv-a' }
};
const fltLevel = f => FLT_LEVELS[(f && f.level) || 'i'] || FLT_LEVELS.i;
// نشان کوچک سطح که روی کارت درس و بالای صفحه‌ی درس می‌نشیند
const fltLevelChip = f => { const l = fltLevel(f); return `<span class="flvl ${l.cls}" title="سطح: ${l.t}">${l.icon} ${l.t}</span>`; };

async function faultsLoad() {
  if (FLT.list) return FLT.list;
  if (!FLT.loading) {
    FLT.loading = fetch('/api/faults').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(a => {
      FLT.list = Array.isArray(a) ? a : [];
      FLT.loading = null; FLT.failed = false;
      return FLT.list;
    }).catch(() => { FLT.loading = null; FLT.failed = true; return []; });
  }
  return FLT.loading;
}
// پیام خطای بارگذاری با دکمه‌ی تلاش دوباره (به‌جای فهرست خالیِ بی‌توضیح)
function faultsFail() {
  app.innerHTML = '<h1>🧰 رفع عیب بورد</h1><div class="empty" role="alert">فهرست درس‌ها بارگذاری نشد؛ اتصال اینترنت یا سرور را بررسی کنید.<br><button class="btn" id="flretry">تلاش دوباره</button></div>';
  const b = document.getElementById('flretry');
  if (b) b.onclick = () => { FLT.list = null; FLT.failed = false; FLT.loading = null; faultsPage(); };
}

// ---------- صحنه‌های متحرک خطایابی ----------
// SVG صحنه‌ها در js/scenes.js ساخته می‌شود (fltScene / fltSceneFor)

// ---------- صفحه‌ی فهرست درس‌های خطایابی ----------
async function faultsPage() {
  const seq = window.__fltPageSeq = (window.__fltPageSeq || 0) + 1;
  app.innerHTML = skeleton(6);
  const list = await faultsLoad();
  if (seq !== window.__fltPageSeq) return;
  if (!list.length) return FLT.failed ? faultsFail() : (app.innerHTML = '<h1>🧰 رفع عیب بورد</h1><div class="empty">درس‌های خطایابی بارگذاری نشد.</div>');
  setTitle('رفع عیب بورد');
  const dn = doneFaults();
  // شمارش درس‌های هر دسته یک‌بار (قبلاً برای هر چیپ دسته، کل فهرست با catOfFault گشته می‌شد)
  const catCount = {};
  list.forEach(f => { const c = catOfFault(f); catCount[c.id] = (catCount[c.id] || 0) + 1; });
  const dnSet = new Set(dn);
  const F = { q: '', st: 'all', cat: 'all', lv: 'all' };
  app.innerHTML = `<h1>🧰 رفع عیب بوردهای الکترونیک</h1>
  <p class="lead">${list.length} درس با صحنه‌ی متحرک: از «برد روشن نمی‌شود» تا «بوت‌لوپ» و «شارژ نمی‌کند». هر درس گام‌به‌گام است، با ابزار لازم و آزمون کوچک.</p>
  <div class="labbar"><input id="fq" class="search" type="search" placeholder="جستجوی درس: شارژ، بوت، USB، خازن…" aria-label="جستجوی درس" autocomplete="off">
    <div class="seg" role="group" aria-label="وضعیت">${[['all', 'همه'], ['todo', 'انجام‌نشده'], ['done', 'تمام‌شده']].map(([v, t]) => `<button data-st="${v}">${t}</button>`).join('')}</div></div>
  <div class="chipbar" role="group" aria-label="دسته‌بندی">${[{ id: 'all', t: 'همه', icon: '🧪' }, ...CATS].map(c => `<button class="cchip" data-cat="${c.id}">${c.icon} ${esc(c.t)} <small>${c.id === 'all' ? list.length : catCount[c.id] || 0}</small></button>`).join('')}</div>
  <p class="muted" id="flcount" role="status"></p>
  <div class="chipbar" role="group" aria-label="سطح">${[['all', 'همه‌ی سطح‌ها', '🎯'], ...Object.values(FLT_LEVELS).map(l => [l.id, l.t, l.icon])].map(([v, t, ic]) => `<button class="cchip lvchip ${F.lv === v ? 'on' : ''}" data-lv="${v}">${ic} ${t} <small>${v === 'all' ? list.length : list.filter(f => (f.level || 'i') === v).length}</small></button>`).join('')}</div>
  <div class="flchips" id="flchips" role="group" aria-label="فیلترهای فعال"></div>
  <div class="flgrid" id="flgrid"></div>
  <p class="flmore" id="flmore"></p>`;
  const grid = document.getElementById('flgrid'), cnt = document.getElementById('flcount');
  const chips = document.getElementById('flchips'), more = document.getElementById('flmore');
  // نوار «فیلترهای فعال»: هر فیلتر روشن یک قرص با ✕ دارد تا کاربر بفهمد چرا فهرست کوتاه شده.
  const activeChips = () => {
    const out = [];
    if (F.q.trim()) out.push(['q', `🔎 «${esc(F.q.trim())}»`]);
    if (F.st !== 'all') out.push(['st', F.st === 'done' ? '✅ تمام‌شده' : '⬜ انجام‌نشده']);
    if (F.cat !== 'all') { const c = CATS.find(x => x.id === F.cat); if (c) out.push(['cat', `${c.icon} ${esc(c.t)}`]); }
    if (F.lv !== 'all') { const l = FLT_LEVELS[F.lv]; if (l) out.push(['lv', `${l.icon} ${l.t}`]); }
    return out;
  };
  const draw = () => {
    const out = filterFaults(list, F, dn, catOfFault).filter(f => F.lv === 'all' || (f.level || 'i') === F.lv);
    app.querySelectorAll('[data-st]').forEach(b => { const on = b.dataset.st === F.st; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    app.querySelectorAll('[data-cat]').forEach(b => { const on = b.dataset.cat === F.cat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    app.querySelectorAll('[data-lv]').forEach(b => { const on = b.dataset.lv === F.lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    cnt.textContent = out.length === list.length ? '' : `${out.length} درس پیدا شد`;
    if (chips) {
      const ac = activeChips();
      chips.innerHTML = ac.length ? ac.map(([k, t]) => `<button class="cchip" data-clear="${k}" title="برداشتن این فیلتر">${t} ✕</button>`).join('')
        + `<button class="cchip flreset" data-clear="all">پاک کردن همه</button>` : '';
      chips.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => {
        const k = b.dataset.clear;
        if (k === 'all' || k === 'q') { F.q = ''; const q = document.getElementById('fq'); if (q) q.value = ''; }
        if (k === 'all' || k === 'st') F.st = 'all';
        if (k === 'all' || k === 'cat') F.cat = 'all';
        if (k === 'all' || k === 'lv') F.lv = 'all';
        draw();
      });
    }
    if (more) {
      const rest = list.length - out.length;
      more.innerHTML = rest > 0 ? `از <b>${list.length}</b> درس، <b>${out.length}</b> درس با این فیلترها نمایش داده می‌شود و <b>${rest}</b> درس پنهان است.` : '';
      more.hidden = rest <= 0;
    }
    grid.innerHTML = out.length ? out.map(f => `<a class="flcard ${dnSet.has(f.id) ? 'done' : ''}" href="#/faults/${encodeURIComponent(f.id)}">
      <span class="flart">${fltSceneThumb(f)}</span>
      <span class="flbody"><b>${f.icon} ${esc(f.fa)}</b> ${fltLevelChip(f)}<small dir="ltr">${esc(f.en)}</small>
      <em>${f.steps.length} گام · ${f.quiz.length} سؤال ${dnSet.has(f.id) ? '· ✓ تمام‌شده' : ''}</em>
      <span class="fltool">${esc(f.tool)}</span></span></a>`).join('')
      : '<div class="empty">درسی با این فیلتر پیدا نشد. <button class="copy" id="flreset">پاک کردن فیلترها</button></div>';
    const rs = document.getElementById('flreset');
    if (rs) rs.onclick = () => { F.q = ''; F.st = 'all'; F.cat = 'all'; F.lv = 'all'; const qq = document.getElementById('fq'); if (qq) qq.value = ''; draw(); };
  };
  document.getElementById('fq').oninput = e => { F.q = e.target.value; draw(); };
  app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { F.st = b.dataset.st; draw(); });
  app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { F.cat = b.dataset.cat; draw(); });
  app.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { F.lv = b.dataset.lv; draw(); });
  draw();
}

// ---------- صفحه‌ی «تعمیرات انواع بورد»: یک بخش جداگانه برای تعمیر مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه و برد صنعتی ----------
// دسته‌های درونی این بخش؛ هر درس repair با کلید id به یکی از این گروه‌ها می‌نشیند
const REPAIR_GROUPS = [
  { id: 'mb', t: 'مادربرد کامپیوتر', icon: '🖥️', ids: ['f-mb-no-power', 'f-mb-vrm', 'f-mb-short-12v', 'f-mb-ram', 'f-mb-post', 'f-mb-pcie'], note: 'از پاور و ۵VSB تا VRM، رم، POST و اسلات PCIe' },
  { id: 'lap', t: 'لپ‌تاپ', icon: '💻', ids: ['f-laptop-charger', 'f-laptop-kb', 'f-laptop-backlight', 'f-lap-dcjack', 'f-lap-bios', 'f-lap-bga', 'f-lap-nopower', 'f-lap-bsod', 'f-lap-fan', 'f-lap-hdd', 'f-lap-screen', 'f-lap-thermal', 'f-lap-usb', 'f-lap-wifi', 'f-lap-audio'], note: 'شارژر و Sense، صفحه‌کلید و تاچ‌پد، نور پس‌زمینه، جک برق شل، بایوس خراب و گرافیک/BGA' },
  { id: 'console', t: 'کنسول بازی و دستی', icon: '🎮', ids: ['f-con-hdmi', 'f-con-bluray', 'f-con-overheat', 'f-con-charge', 'f-con-fan', 'f-con-power', 'f-con-usb', 'f-con-wifi', 'f-con-bt', 'f-con-nand', 'f-con-lens', 'f-con-joy', 'f-con-thermal', 'f-con-batt', 'f-con-charge2', 'f-con-fw', 'f-con-solder'], note: 'پورت HDMI و تصویر، دیسک‌خوان و لنز، داغ شدن و خمیر سیلیکونی، باتری بادکرده و شارژ کنسول دستی، فن و PWM، برد تغذیه و ریل‌ها، پورت USB، وای‌فای و بلوتوث، NAND و فریمور، دکمه و آنالوگ دسته، لحیم‌های ترک‌خورده' },
  { id: 'iot', t: 'روشنایی هوشمند و IoT', icon: '📶', ids: ['f-iot-nopower', 'f-iot-relay', 'f-iot-wifi', 'f-iot-touch', 'f-iot-firmware', 'f-iot-ledstrip'], note: 'برد هوشمند بی‌برق، رله‌ی کلیک‌کن بدون لامپ، وای‌فای و آنتن، پنل لمسی و کلید، فریمور و ری‌استارت، نوار LED رنگی' },
  { id: 'dc', t: 'دیتاسنتر و رک (سرور و یو‌پی‌اس)', icon: '🖧', ids: ['f-srv-psu', 'f-srv-fan', 'f-srv-raid', 'f-srv-ram', 'f-srv-bmc', 'f-srv-net', 'f-srv-disk', 'f-srv-ups'], note: 'پاور افزونه، فن و خطای حرارت، کنترلر RAID، رم ECC، BMC/IPMI، کارت شبکه، هارد و برد پشتی، یو‌پی‌اس رک' },
  { id: 'office', t: 'دستگاه اداری (پرینتر و کپی)', icon: '🖨️', ids: ['f-adm-printer', 'f-adm-toner', 'f-adm-fuser', 'f-adm-motor', 'f-adm-panel', 'f-adm-net', 'f-adm-scan', 'f-adm-fw'], note: 'تغذیه‌ی ۲۴ و ۵ ولت، سنسور دما و کاغذ، فیوزر و المنت، موتور درام، پنل و فلت، شبکه، اسکنر و فریمور' },
  { id: 'ev2', t: 'وسایل نقلیه برقی (اسکوتر و خودرو)', icon: '🛴', ids: ['f-ev-mot-ctrl', 'f-ev-mot-hall', 'f-ev-mot-throttle', 'f-ev-mot-brake', 'f-ev-mot-dcdc', 'f-ev-mot-chg', 'f-ev-mot-bms', 'f-ev-mot-inst'], note: 'کنترلر و پل سه‌فاز، سنسور هال، دستگیره‌ی گاز، کلید ترمز، مبدل DC-DC، شارژر، BMS پکیج و داشبورد' },
  { id: 'esp', t: 'ماژول ESP32 و ESP8266 (وای‌فای)', icon: '📶', ids: ['f-esp-psu', 'f-esp-boot', 'f-esp-wifi', 'f-esp-gpio', 'f-esp-adc', 'f-esp-usb', 'f-esp-flash'], note: 'تغذیه و رگولاتور ۳.۳ ولت، حالت بوت و BOOT، وای‌فای و آنتن، پایه‌ی GPIO، مبدل ADC، پورت USB و مبدل سریال، فلش خراب' },
  { id: 'pdu', t: 'PDU و توزیع برق رک', icon: '🔋', ids: ['f-dc-pdu', 'f-dc-pdu-relay', 'f-dc-pdu-meter', 'f-dc-pdu-net', 'f-dc-pdu-surge', 'f-dc-pdu-ats', 'f-dc-pdu-fuse', 'f-dc-pdu-fan'], note: 'ورودی و فیوز و ریل‌های داخلی، رله‌ی هر خروجی، اندازه‌گیری جریان با شنت و هال، شبکه و SNMP، محافظ سرج، ATS برق پشتیبان، فیوز خروجی و فن و دمای رک' },
  { id: 'audio', t: 'صدا، هدفون و مدار صوت', icon: '🎧', ids: ['f-audio-jack', 'f-audio-hum', 'f-audio-distort', 'f-audio-bt', 'f-audio-mic', 'f-audio-switch'], note: 'جک هدفون یک‌طرفه، وزوز و همهمه، اعوجاج صدا، اسپیکر بلوتوثی، میکروفن بی‌صدا، خش‌خش ولوم' },
  { id: 'phone', t: 'برد موبایل', icon: '📱', ids: ['f-phone-water', 'f-phone-nand', 'f-phone-touch', 'f-phone-no-service'], note: 'آب‌خوردگی، NAND و ری‌بوت‌لوپ، تاچ، آنتن' },
  { id: 'tv', t: 'تلویزیون و اینورتر', icon: '📺', ids: ['f-tv-psu', 'f-tv-backlight', 'f-inverter', 'f-tv-nosignal', 'f-tv-panel', 'f-tv-tcon', 'f-tv-nosound', 'f-tv-mainboard', 'f-tv-hdmi', 'f-tv-usb', 'f-tv-remote', 'f-tv-standby', 'f-tv-lamp'], note: 'برد تغذیه‌ی تلویزیون، بک‌لایت و اینورتر ۱۲ به ۲۲۰، بدون سیگنال و تیونر، خط روی تصویر و فلت T-CON، برد T-CON، صدا و آمپلی‌فایر، برد اصلی و فلش، پورت HDMI و USB، سنسور IR، حالت آماده‌به‌کار، برد لامپ' },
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
  { id: 'weld', t: 'دستگاه جوش اینورتری', icon: '🔥', ids: ['f-weld-no-power', 'f-weld-bridge', 'f-weld-gatedrv', 'f-weld-no-output', 'f-weld-aux', 'f-weld-display', 'f-weld-hf', 'f-weld-feed', 'f-weld-igbt', 'f-weld-driver'], note: 'بی‌برق و باس، پل IGBT و خطای اضافه‌جریان، درایور و اپتوکوپلر، بی‌خروجی و ترانس، فن و حرارت، نمایشگر و ولوم، HF و گاز TIG، موتور تغذیه سیم MIG، فیدبک جریان' },
  { id: 'pv', t: 'اینورتر خورشیدی (PV)', icon: '☀️', ids: ['f-pv-no-power', 'f-pv-mppt', 'f-pv-igbt', 'f-pv-relay', 'f-pv-comm', 'f-pv-battery', 'f-pv-string', 'f-pv-cooling'], note: 'بی‌برق، MPPT و بوست، پل IGBT، رله‌ی شبکه و حفاظت جزیره‌ای، ارتباط، باتری هیبرید، خطای رشته و خنک‌کاری' },
  { id: 'amp', t: 'آمپلی‌فایر و اسپیکر اکتیو', icon: '🔊', ids: ['f-amp-no-power', 'f-amp-output-ic', 'f-amp-preamplifier', 'f-amp-protect', 'f-amp-speaker', 'f-amp-smps', 'f-amp-btl', 'f-amp-classd'], note: 'بی‌برق و ریل دوگانه، آی‌سی توان، پری‌آمپ و وزوز، رله‌ی حفاظت، بلندگو و کراس‌اور، منبع سوئیچینگ، BTL و طبقه‌ی D' },
  { id: 'ev', t: 'شارژر EV و ایستگاه شارژ', icon: '🚗', ids: ['f-evse-no-power', 'f-evse-contactor', 'f-evse-pilot', 'f-evse-prox', 'f-evse-meter', 'f-obc-hv', 'f-obc-igbt', 'f-obc-dcdc', 'f-obc-comm'], note: 'ایستگاه بی‌برق، کنتاکتور، خط CP و PP، اندازه‌گیری انرژی؛ باس HV، IGBT و PFC، مبدل DC-DC و CAN' },
  { id: 'ups', t: 'یو‌پی‌اس و اینورتر باتری', icon: '🔋', ids: ['f-ups-no-power', 'f-ups-battery', 'f-ups-inverter', 'f-ups-charger-ic', 'f-ups-relay', 'f-inv-mosfet', 'f-inv-driver', 'f-inv-lc-filter', 'f-inv-softstart'], note: 'یو‌پی‌اس بی‌برق، شارژ باتری، خروجی روی باتری، آی‌سی شارژ، رله؛ پل ماسفت، درایور نیم‌پل، فیلتر LC و حفاظت اینورتر' },
  { id: 'upssafe', t: 'ایمنی تعمیر یو‌پی‌اس و کارگاه', icon: '🦺', ids: ['f-ups-safe-open', 'f-ups-hv-cap', 'f-ups-battery-safe', 'f-ups-earth-leak', 'f-ups-short-protect', 'f-ups-hot-touch', 'f-ups-sine-test', 'f-ups-charger-relay', 'f-ups-bench-log'], note: 'آماده‌سازی پیش از باز کردن قاب، خازن ۴۰۰ ولتی و باس DC، باتری سرب-اسید و گاز و اتصال‌کوتاه، ارت و نشتی و کلید محافظ جان، اتصال‌کوتاه و حفاظت OVP/OCP، قطعه‌ی داغ و هیت‌سینک زنده، تست خروجی با لامپ و بار ساختگی، نظم بنچ و گزارش تعمیر؛ تعمیر شارژر و رله: مسیر شارژ ۱۳.۵ ولت، سنس جریان، آی‌سی شارژ و فیدبک، بوبین و کنتاکت، درایور و دیود هرزگرد' },
  { id: 'pro53', t: 'تعمیرگاه پیشرفته: USB-C PD، مبدل، آب‌خوردگی، خورشیدی و ترمال', icon: '🔬', ids: ['f-pd-negotiate', 'f-pd-vbus-fuse', 'f-pd-cc-short', 'f-buck-short', 'f-buck-feedback', 'f-water-ultrasonic', 'f-water-corrosion', 'f-solar-mppt', 'f-thermal-cam'], note: 'مذاکره‌ی USB-C PD و خطوط CC، فیوز و ماسفت VBUS، اتصال‌کوتاه CC و دیود ESD، ماسفت سمت بالای باک و موج SW، فیدبک و سلف، شست‌وشوی برد آب‌خورده با IPA و اولتراسونیک، خوردگی مس و پل مسیر، کنترلر شارژ خورشیدی، پیدا کردن اتصال‌کوتاه با دوربین حرارتی' },
  { id: 'pro55', t: 'شارژر لپ‌تاپ و آداپتور: سمت اولیه، خازن ۴۰۰ ولت، فیدبک و USB-C', icon: '🔌', ids: ['f-adp-nopower', 'f-adp-cap', 'f-adp-mosfet', 'f-adp-diode', 'f-adp-feedback', 'f-adp-cable', 'f-adp-usbc', 'f-adp-protect', 'f-adp-thermal'], note: 'آی‌سی اولیه و VCC، خازن ۴۰۰ ولت و ESR و ریپل، ماسفت اصلی و شنت سورس، دیود شاتکی و خازن خروجی، فیدبک و TL431 و اپتوکوپلر، کابل و کانکتور DC، مذاکره‌ی USB-C PD و خط CC، دیود حفاظت خروجی، نقطه‌ی داغ و راندمان' },
  { id: 'pro54', t: 'پاوربانک و درایور موتور: حفاظت سلول، مبدل بوست و پل H', icon: '🔋', ids: ['f-pb-protect', 'f-pb-boost-sw', 'f-pb-charge-ic', 'f-pb-usbc', 'f-pb-cell-balance', 'f-motor-hbridge', 'f-motor-snubber', 'f-motor-current', 'f-motor-encoder'], note: 'آی‌سی محافظ و ماسفت BMS، ماسفت و دیود مبدل بوست، آی‌سی شارژ و مقاومت PROG، پورت USB-C و پایه‌های VBUS و CC، تعادل و ظرفیت سلول، ماسفت‌های پل H و گیت‌درایور، دیود هرزگرد و خازن اسنابر، شنت جریان و حفاظت اضافه‌جریان، انکودر و سنسور هال' },
  { id: 'led', t: 'درایور LED و برد روشنایی', icon: '💡', ids: ['f-led-no-light', 'f-led-flicker', 'f-led-strip', 'f-led-constant', 'f-led-dimmer', 'f-led-ic', 'f-led-buck', 'f-led-pfc', 'f-led-solar'], note: 'درایور بی‌نور، ریپل و سوسو، نوار LED، جریان ثابت و شنت، دیمر و تریاک، آی‌سی درایور، باک، PFC و چراغ خورشیدی' },
  { id: 'ac', t: 'کولر گازی (اسپلیت)', icon: '❄️', ids: ['f-ac-no-power', 'f-ac-sensor', 'f-ac-fan', 'f-ac-relay', 'f-ac-comm', 'f-ac-inverter', 'f-ac-ipm', 'f-ac-thyristor', 'f-ac-display'], note: 'تغذیه‌ی برد داخلی، سنسور و خطای E، فن، رله و فرمان، خط ارتباطی، IPM و درایور سوپاپ' },
  { id: 'appl', t: 'لوازم خانگی (لباسشویی و یخچال)', icon: '🌀', ids: ['f-wm-no-power', 'f-wm-relay', 'f-wm-inverter', 'f-wm-sensor', 'f-wm-display', 'f-rf-power', 'f-rf-defrost', 'f-rf-compressor', 'f-rf-fan', 'f-rf-display'], note: 'منبع تغذیه و رله‌های لباسشویی، درایور BLDC، سنسور و پنل، برد یخچال، دفروست، کمپرسور، فن و نمایشگر' },
  { id: 'ecu', t: 'برد خودرو (ECU)', icon: '🚗', ids: ['f-ecu-power', 'f-ecu-sensor', 'f-ecu-can', 'f-ecu-output', 'f-ecu-flash'], note: 'برق KL30/KL15، سنسور و مرجع ۵ ولت، خط CAN، درایور عملگر، فلش و ایموبیلایزر' },
  { id: 'weldold', t: 'اینورتر جوشکاری — خروجی و فیدبک', icon: '⚡', ids: ['f-weld-output', 'f-weld-feedback'], note: 'ترانس و دیود خروجی، فیدبک جریان' }
,
  { id: 'powerbank', t: 'پاوربانک و شارژر همراه', icon: '🔋', ids: ['f-pb-nopower', 'f-pb-charge', 'f-pb-boost', 'f-pb-usb', 'f-pb-led', 'f-pb-cell'], note: 'سلول خالی و BMS، شارژ نشدن، مبدل بوست ۵ ولت، پورت USB شل، نمایشگر LED، سلول بادکرده' },
  { id: 'routerwifi', t: 'مودم و روتر وای‌فای', icon: '📶', ids: ['f-rt-psu', 'f-rt-wifi', 'f-rt-wan', 'f-rt-lan', 'f-rt-fw', 'f-rt-usb'], note: 'آداپتور و ری‌استارت، وای‌فای و آنتن، پورت WAN و اینترنت، پورت‌های LAN، فریمور خراب، پورت USB' },
  { id: 'tablet', t: 'تبلت و نمایشگر لمسی', icon: '📱', ids: ['f-tab-nopower', 'f-tab-charge', 'f-tab-touch', 'f-tab-lcd', 'f-tab-wifi'], note: 'بی‌برق، شارژ کند، لمس و دیجیتایزر، تصویر و بک‌لایت، وای‌فای ناپایدار' },
  { id: 'gpu', t: 'کارت گرافیک', icon: '🖥️', ids: ['f-gpu-nopower', 'f-gpu-artifact', 'f-gpu-fan', 'f-gpu-hdmi', 'f-gpu-vrm', 'f-gpu-solder', 'f-gpu-bios', 'f-gpu-power'], note: 'برق و شناخت کارت، آرتیفکت و حافظه، فن و PWM، پورت HDMI/DP، VRM و ماسفت، لحیم سرد و خم شدن، بایوس، خاموشی زیر بار' },
  { id: 'kitchen', t: 'آشپزخانه (مایکروویو، ظرفشویی، فر و هود)', icon: '🍳', ids: ['f-kit-mw-nopower', 'f-kit-mw-heat', 'f-kit-mw-door', 'f-kit-mw-turntable', 'f-kit-mw-keypad', 'f-kit-mw-hv', 'f-kit-dw-nopower', 'f-kit-dw-pump', 'f-kit-dw-fill', 'f-kit-dw-heat', 'f-kit-dw-drain', 'f-kit-dw-sensor', 'f-kit-hood-fan', 'f-kit-hood-light', 'f-kit-hood-speed', 'f-kit-hood-key', 'f-kit-hood-motor', 'f-kit-oven-heat', 'f-kit-oven-thermo', 'f-kit-oven-door'], note: 'مایکروویو و خازن HV، ظرفشویی و پمپ و المنت، هود و موتور و تریاک، فر و ترموستات' },
  { id: 'smallapp', t: 'لوازم کوچک آشپزخانه (کتری، توستر، مخلوط‌کن، اتو)', icon: '🫖', ids: ['f-kit-kettle-nopower', 'f-kit-kettle-heat', 'f-kit-kettle-thermo', 'f-kit-kettle-switch', 'f-kit-kettle-scale', 'f-kit-iron-heat', 'f-kit-iron-thermo', 'f-kit-iron-steam', 'f-kit-iron-temp', 'f-kit-toast-nopower', 'f-kit-toast-heat', 'f-kit-toast-timer', 'f-kit-blender-motor', 'f-kit-blender-speed', 'f-kit-blender-coupler', 'f-kit-mix-nopower', 'f-kit-mix-motor', 'f-kit-mix-switch', 'f-kit-mix-blade', 'f-kit-mix-speed', 'f-kit-juicer-motor', 'f-kit-juicer-nopower', 'f-kit-grill-heat', 'f-kit-grill-thermo', 'f-kit-steam-psu', 'f-kit-steam-heat', 'f-kit-steam-pump'], note: 'کتری و اتو و المنت، توستر و تایمر، مخلوط‌کن و همزن و آبمیوه‌گیری، بخارشو' },
  { id: 'coffee', t: 'قهوه‌ساز، پلوپز، نان‌پز و هواپز', icon: '☕', ids: ['f-kit-coffee-nopower', 'f-kit-coffee-pump', 'f-kit-coffee-heat', 'f-kit-coffee-grind', 'f-kit-rice-heat', 'f-kit-rice-sensor', 'f-kit-rice-lid', 'f-kit-bread-heat', 'f-kit-bread-motor', 'f-kit-fryer-heat', 'f-kit-fryer-fan', 'f-kit-fryer-nopower'], note: 'قهوه‌ساز و پمپ و المنت، پلوپز و سنسور، نان‌پز و موتور، ایرفرایر و فن' },
  { id: 'clean', t: 'جاروبرقی، جاروبرقی ربات و تصفیه آب', icon: '🧹', ids: ['f-kit-vac-nopower', 'f-kit-vac-motor', 'f-kit-vac-brush', 'f-kit-vac-batt', 'f-kit-robot-psu', 'f-kit-robot-motor', 'f-kit-robot-sensor', 'f-kit-robot-charge', 'f-kit-purif-pump', 'f-kit-purif-valve', 'f-kit-purif-sensor'], note: 'جاروبرقی سیمی و موتور و برس، ربات و باتری و سنسور، تصفیه آب و پمپ و شیر برقی' },
  { id: 'hvac', t: 'پنکه، بخاری، اجاق القایی و سرامیکی', icon: '🔥', ids: ['f-kit-fan-motor', 'f-kit-fan-speed', 'f-kit-fan-key', 'f-kit-fan-cap', 'f-kit-heater-psu', 'f-kit-heater-elem', 'f-kit-heater-thermo', 'f-kit-heater-fan', 'f-kit-induct-coil', 'f-kit-induct-fan', 'f-kit-induct-igbt', 'f-kit-induct-thermo', 'f-kit-ceramic-ring', 'f-kit-ceramic-relay', 'f-kit-ceramic-sensor'], note: 'پنکه و خازن راه‌انداز، بخاری و المنت و فن، اجاق القایی و IGBT، اجاق سرامیکی و تریاک' },
  { id: 'smarthome', t: 'درب گاراژ، پرده برقی و قفل هوشمند', icon: '🚪', ids: ['f-kit-garage-psu', 'f-kit-garage-motor', 'f-kit-garage-limit', 'f-kit-garage-remote', 'f-kit-curtain-motor', 'f-kit-curtain-limit', 'f-kit-curtain-psu', 'f-kit-lock-psu', 'f-kit-lock-motor', 'f-kit-lock-keypad', 'f-kit-lock-sensor'], note: 'درب بازکن گاراژ و لیمیت و ریموت، پرده برقی و موتور، قفل هوشمند و کیپد و سنسور' },
  { id: 'cctvcam', t: 'دوربین مداربسته و ضبط‌کننده (DVR/NVR)', icon: '🎥', ids: ['f-cam-nopower', 'f-cam-poew', 'f-cam-ir', 'f-cam-daynight', 'f-cam-lens', 'f-cam-focus', 'f-cam-ip', 'f-cam-rtsp', 'f-cam-water', 'f-cam-lan', 'f-cam-audio', 'f-cam-ptz', 'f-nvr-psu', 'f-nvr-hdd', 'f-nvr-nosignal', 'f-nvr-lan', 'f-nvr-fw', 'f-nvr-usb', 'f-nvr-fan', 'f-nvr-time'], note: 'تغذیه و PoE دوربین، دید در شب و فیلتر IR، لنز و فوکوس، شبکه و جریان تصویر، آب‌خوردگی، صدا و گردان؛ ضبط‌کننده: تغذیه، هارد، بدون سیگنال، شبکه، بوت و فریمور، USB و فن و ساعت' },
  { id: 'lapmobile', t: 'لپ‌تاپ و موبایل', icon: '📱', ids: ['f-ph-nopower', 'f-ph-charge', 'f-ph-lcd'], note: 'لپ‌تاپ: روشن نشدن و ریل ۳.۳ ولت، صفحه‌ی آبی و رم و گرما، فن، هارد و SSD، نبودن تصویر، داغ شدن، USB، وای‌فای، صدا؛ موبایل: روشن نشدن و باتری، شارژ، نمایشگر و فلیت' },
  { id: 'bench', t: 'بنچ: مادربرد، منبع تغذیه، جوش، یو‌پی‌اس و ESP', icon: '🧰', ids: ['f-psu-5vsb', 'f-psu-ripple', 'f-psu-cap-bulge', 'f-mb-cap', 'f-mb-vbat', 'f-mb-fan', 'f-mb-usb', 'f-mb-nvme', 'f-mb-frontpanel', 'f-weldold-fuse', 'f-weldold-diode', 'f-ups-rly-drive', 'f-ups-fuse', 'f-esp-brownout', 'f-esp-uart', 'f-audio-preamp', 'f-audio-pot', 'f-plc-diode'], note: 'منبع ATX و ۵VSB و ریپل و خازن بادکرده، مادربرد و خازن VRM و باتری CMOS و فن و USB و M.2 و پنل جلو، جوش قدیمی و فیوز و دیود، رله و فیوز یو‌پی‌اس، برون‌اوت ESP32 و UART ESP8266، پیش‌تقویت‌کننده و ولوم، ورودی دیجیتال PLC' },
  { id: 'tabtouch', t: 'تبلت: نور پس‌زمینه، لمس و نمایشگر', icon: '👆', ids: ['f-tab-backlight', 'f-tab-touch-ic', 'f-tab-ghost', 'f-tab-digitizer', 'f-tab-tcon', 'f-tab-batt-ic', 'f-tab-otg', 'f-tab-audio', 'f-tab-cam', 'f-tab-antenna'], note: 'نور پس‌زمینه LED، کنترلر لمس و کلاک و I2C، لمس شبح‌وار، نوار خراب لمس، TCON و ریل‌های LCD، آی‌سی شارژ، USB و OTG، صدا و بلندگو، دوربین و MIPI، آنتن و سیگنال' },
  { id: 'ecudrv', t: 'خودرو: ایموبیلایزر، انژکتور، جرقه و سنسورها', icon: '🚗', ids: ['f-ecu-immob', 'f-ecu-injector', 'f-ecu-ignition', 'f-ecu-can-wire', 'f-ecu-5vref', 'f-ecu-crank', 'f-ecu-throttle', 'f-ecu-maf', 'f-ecu-lambda', 'f-ecu-water'], note: 'ایموبیلایزر و آنتن کلید، انژکتور و درایور، کویل و جرقه، خط CAN و مقاومت ۱۲۰ اهم، ریل مرجع ۵ ولت، سنسور کرنک‌شفت، دریچه‌گاز الکترونیکی و TPS، MAF و MAP، لامبدا و گرم‌کن، دما و فن' },
  { id: 'mbboard', t: 'مادربرد: کانکتور برق، BIOS، LAN و صدا', icon: '🖥️', ids: ['f-mb-24pin', 'f-mb-8pin', 'f-mb-rtc', 'f-mb-audio', 'f-mb-lan', 'f-mb-io', 'f-mb-bios', 'f-mb-fuse', 'f-mb-psu-cable', 'f-mb-standoff'], note: 'کانکتور ۲۴ پین و پین ذغالی، کانکتور ۸ پین CPU، کریستال ۳۲.۷۶۸ و RTC، کدک صدا و HDA، کارت LAN و کلاک ۲۵ مگاهرتز، Super I/O و LPC، چیپ BIOS و SPI، مقاومت فیوزیبل، کابل CPU و PCIe، پایه‌های شاسی و اتصال‌کوتاه' },
  { id: 'plcsafety', t: 'PLC: مدار ایمنی، سنسور، آنالوگ و ارتباط', icon: '🏭', ids: ['f-plc-safety', 'f-plc-sensor-npn', 'f-plc-4-20ma', 'f-plc-rtd', 'f-plc-cpu-run', 'f-plc-expansion-24v', 'f-plc-encoder', 'f-plc-rs485', 'f-plc-relay-coil', 'f-plc-hmi-comm'], note: 'رله‌ی ایمنی و قفل در، سنسور PNP و NPN، حلقه‌ی ۴-۲۰ میلی‌آمپر، RTD و ترموکوپل، CPU در STOP، ماژول توسعه و باس پشتی، انکودر و شمارشگر سریع، RS485 و مقاومت پایانی، خروجی رله‌ای و دیود فلای‌بک، ارتباط HMI و اترنت' },
  { id: 'plcauto', t: 'PLC: اینورتر، استپر، PID، سروو و Modbus TCP', icon: '⚙️', ids: ['f-plc-vfd', 'f-plc-stepper', 'f-plc-pid', 'f-plc-diag-led', 'f-plc-thermocouple-cold', 'f-plc-softstart', 'f-plc-servo', 'f-plc-modbus-tcp', 'f-plc-load-wiring', 'f-plc-ground-shield'], note: 'فرمان آنالوگ و RUN اینورتر، پالس و جهت درایور استپر، حلقه‌ی PID، چراغ‌های تشخیصی و پورت برنامه‌ریزی، جبران اتصال سرد ترموکوپل، سافت‌استارتر و کنتاکتور، سروو درایو و انکودر، Modbus TCP و آفست رجیستر، خروجی ترانزیستوری سوخته، زمین و شیلد و نویز تابلو' },
  { id: 'pchardware', t: 'کامپیوتر رومیزی: بوت، دما، تصویر و USB', icon: '🖥️', ids: ['f-pc-noboot', 'f-pc-overheat', 'f-pc-nosignal', 'f-pc-usb3', 'f-pc-cmos', 'f-pc-psu-12v', 'f-pc-hdd-click', 'f-pc-ram-slot', 'f-pc-gpu-fan', 'f-pc-audio-jack'], note: 'عدم بوت و ترتیب بوت، گرمای زیاد و خمیر سیلیکون، No Signal و کارت گرافیک، USB پنل جلو، باتری CMOS، پاور زیر بار، هارد تق‌تق‌زن، اسلات رم، فن کارت گرافیک، صدای پنل جلو' },
  { id: 'phoneboard', t: 'موبایل: شارژ، نمایشگر، دکمه و صدا', icon: '📱', ids: ['f-ph-chg-ic', 'f-ph-lcd-flex', 'f-ph-power-btn', 'f-ph-spk', 'f-ph-cam', 'f-ph-emmc', 'f-ph-sim', 'f-ph-wifi-bt', 'f-ph-backlight', 'f-ph-chg-port'], note: 'آی‌سی شارژ و VBUS، فلت LCD و بک‌لایت، PWR_KEY، بلندگو و میکروفون، دوربین و MIPI، حافظه eMMC، سوکت SIM، وای‌فای و بلوتوث، نور پس‌زمینه، پورت USB-C' },
  { id: 'netswitch', t: 'سوئیچ شبکه: PoE، حلقه، بخش‌بندی و فیبر', icon: '🔀', ids: ['f-sw-poe', 'f-sw-loop', 'f-sw-uplink', 'f-sw-seg', 'f-sw-console', 'f-sw-psu-fan', 'f-sw-opt', 'f-sw-aging', 'f-sw-mgmt', 'f-sw-firmware'], note: 'PoE و بودجه‌ی توان، حلقه و طوفان پخش، آپ‌لینک و ترانک، بخش‌بندی شبکه و PVID، کنسول و بازیابی رمز، منبع و فن، ماژول SFP و فیبر، جدول MAC، آی‌پی مدیریت، فریمور و بازیابی' },
  { id: 'mikrotik', t: 'میکروتیک: سیستم‌عامل روتر، مدیریت، باندپهن و فایروال', icon: '📶', ids: ['f-mk-boot', 'f-mk-lic', 'f-mk-mgmt', 'f-mk-bband', 'f-mk-brdg', 'f-mk-fw', 'f-mk-dhcp', 'f-mk-wireless', 'f-mk-portal', 'f-mk-bk'], note: 'بازیابی و بوت، لایسنس، برنامه‌ی مدیریت و پورت ۸۲۹۱، اتصال باندپهن و MTU، Bridge و بخش‌بندی، فایروال و NAT، DHCP Server، رادیو بی‌سیم، صفحه‌ی ورود کاربران، پشتیبان‌گیری و بازگردانی' },
  { id: 'indpsu24', t: 'منبع تغذیه‌ی صنعتی ۲۴ ولت و تابلوی برق', icon: '🔌', ids: ['f-ind-psu24-np', 'f-ind-psu24-trim', 'f-ind-psu24-fuse', 'f-ind-psu24-red', 'f-ind-psu24-parallel', 'f-ind-psu24-redund', 'f-ind-psu24-rail', 'f-ind-rcd', 'f-ind-breaker', 'f-ind-ct'], note: 'خروجی ندارد، تنظیم V.ADJ، فیوز و محافظ ورودی، چراغ DC OK و اضافه‌بار، موازی‌کردن دو منبع، منبع افزونه و دیود OR-ing، شینه و فیوز شاخه، کلید محافظ جان و نشتی، کلید مینیاتوری و آمپر، ترانس جریان CT' },
  { id: 'mikrotik2', t: 'میکروتیک ۲: فایروال، NAT، تونل و پایش', icon: '🛡️', ids: ['f-mk-fw-nat', 'f-mk-fw-portfwd', 'f-mk-fw-rules', 'f-mk-fw-conn', 'f-mk-fw-log', 'f-mk-tunnel-vpn', 'f-mk-route', 'f-mk-qos', 'f-mk-upgrade', 'f-mk-monitor'], note: 'قاعده‌ی masquerade و NAT، هدایت پورت از بیرون، ترتیب زنجیره‌های فایروال، جدول اتصال‌ها و پر شدن آن، لاگ و پایش رویدادها، تونل VPN، مسیر پیش‌فرض، صف‌ها و پهنای باند، ارتقای سیستم‌عامل، پایش دما و منابع' }
];
const repairGroupOf = f => REPAIR_GROUPS.find(g => g.ids.includes(f.id)) || null;

// ---------- دسته‌ی مهارتی، پله‌های یادگیری و پیش‌نیاز هر گروه ----------
// هر گروه یک «دسته‌ی مهارتی» دارد که نشان می‌دهد کار تعمیرکار به چه چیزی مربوط است.
const REPAIR_SKILLS = [
  { id: 'digital', t: 'الکترونیک دیجیتال و منطق', icon: '🧩', note: 'بردهایی که با پردازنده، حافظه و سیگنال کار می‌کنند.' },
  { id: 'power', t: 'قدرت و تغذیه', icon: '⚡', note: 'منبع تغذیه، اینورتر، شارژر و مدارهای پرتوان.' },
  { id: 'motor', t: 'موتور، درایو و حرکت', icon: '⚙️', note: 'موتور، درایور پله‌ای، اینورتر موتور و کنترل حرکت.' },
  { id: 'analog', t: 'صوت و آنالوگ', icon: '🎚️', note: 'آمپلی‌فایر، صدا، سنسور و اندازه‌گیری.' },
  { id: 'appliance', t: 'لوازم خانگی و تهویه', icon: '🏠', note: 'یخچال، لباسشویی، کولر گازی و روشنایی.' },
  { id: 'auto', t: 'خودرو و حمل‌ونقل برقی', icon: '🚗', note: 'ECU، BMS، شارژر خودرو و وسایل نقلیه برقی.' },
  { id: 'industry', t: 'صنعت و کنترل', icon: '🏭', note: 'PLC، آسانسور، CNC و بردهای صنعتی.' },
  { id: 'safety', t: 'ایمنی و تجهیزات حساس', icon: '🩺', note: 'تجهیزات پزشکی، آزمایشگاهی و ایزولاسیون.' },
  { id: 'it', t: 'IT و زیرساخت', icon: '🖧', note: 'سرور، رک، دیتاسنتر، شبکه و دستگاه اداری.' },
  { id: 'iot', t: 'هوشمند و بی‌سیم', icon: '📶', note: 'روشنایی هوشمند، IoT و ماژول‌های وای‌فای.' }
];

// دسته‌ی مهارتی هر گروه (کلید گروه → شناسه‌ی مهارت)
const REPAIR_SKILL_OF = {
  mb: 'digital', lap: 'digital', phone: 'digital', tv: 'digital', console: 'digital', iot: 'iot',
  psu: 'power', ups: 'power', upssafe: 'safety', pro53: 'power', pro54: 'power', pro55: 'power', led: 'power', pv: 'power', ev: 'power', ess: 'power', weld: 'power', weldold: 'power',
  cnc: 'motor', router: 'motor', printer3d: 'motor', lift: 'motor', ind: 'motor',
  amp: 'analog', audio: 'analog', lab: 'analog', med: 'safety',
  ac: 'appliance', appl: 'appliance', light: 'appliance',
  ecu: 'auto', bms: 'auto', ev2: 'auto',
  plc: 'industry', laser: 'industry',
  cctv: 'it', dc: 'it', office: 'it', pdu: 'it', esp: 'iot',
  powerbank: 'power', routerwifi: 'it', tablet: 'digital', gpu: 'digital',
  kitchen: 'appliance', smallapp: 'appliance', coffee: 'appliance', clean: 'appliance', hvac: 'appliance', smarthome: 'appliance',
  cctvcam: 'it', lapmobile: 'it', bench: 'it', tabtouch: 'it', ecudrv: 'it', mbboard: 'it', plcsafety: 'it', plcauto: 'it', pchardware: 'it', phoneboard: 'it', netswitch: 'it', mikrotik: 'it', indpsu24: 'it', mikrotik2: 'it'
};

// پله‌های یادگیری: ترتیب پیشنهادی برای یاد گرفتن تعمیرات (هر پله چند گروه)
const REPAIR_STAIRS = [
  { id: 's1', t: 'پله‌ی ۱ — پایه‌ها', icon: '🪜', desc: 'اول ابزار و ترتیب خطایابی را یاد بگیر، بعد وارد اولین گروه‌ها شو.', groups: ['psu', 'mb'] },
  { id: 's2', t: 'پله‌ی ۲ — دستگاه‌های رایج', icon: '🪜', desc: 'لپ‌تاپ، موبایل، تلویزیون و لوازم خانگی؛ بیشترین کاری که در کارگاه می‌آید.', groups: ['lap', 'phone', 'tv', 'appl', 'ac', 'tablet', 'gpu', 'kitchen', 'smallapp', 'coffee', 'clean', 'hvac'] },
  { id: 's3', t: 'پله‌ی ۳ — قدرت و روشنایی', icon: '🪜', desc: 'منبع تغذیه، درایور LED، یو‌پی‌اس و اینورتر؛ اینجا ولتاژ بالا و احتیاط جدی.', groups: ['led', 'ups', 'upssafe', 'light', 'pv', 'weld', 'weldold'] },
  { id: 's4', t: 'پله‌ی ۴ — حرکت و کنترل', icon: '🪜', desc: 'درایور موتور، CNC، روتر، چاپگر سه‌بعدی، آسانسور و PLC.', groups: ['cnc', 'router', 'printer3d', 'lift', 'plc', 'ind'] },
  { id: 's5', t: 'پله‌ی ۵ — خودرو و انرژی', icon: '🪜', desc: 'ECU، BMS، شارژر EV و وسایل نقلیه برقی.', groups: ['ecu', 'bms', 'ev', 'ess', 'ev2'] },
  { id: 's6', t: 'پله‌ی ۶ — تخصصی', icon: '🪜', desc: 'کنسول بازی، صدا و هدفون، IoT، دیتاسنتر، دستگاه اداری، پزشکی و آزمایشگاهی.', groups: ['amp', 'console', 'audio', 'iot', 'esp', 'dc', 'pdu', 'office', 'med', 'lab', 'cctv', 'laser', 'powerbank', 'routerwifi', 'smarthome', 'cctvcam', 'lapmobile', 'bench', 'tabtouch', 'ecudrv', 'mbboard', 'plcsafety', 'plcauto', 'pchardware', 'phoneboard', 'netswitch', 'mikrotik', 'indpsu24', 'mikrotik2'] },
  { id: 's7', t: 'پله‌ی ۷ — تعمیرگاه پیشرفته، پاوربانک و آداپتور', icon: '🔬', desc: 'USB-C PD، مبدل باک، آب‌خوردگی و خوردگی، شارژ خورشیدی، دوربین حرارتی؛ پاوربانک، درایور موتور و آداپتور لپ‌تاپ.', groups: ['pro53', 'pro54', 'pro55'] },
];

// پیش‌نیاز هر گروه: شناسه‌ی گروه‌هایی که بهتر است قبلاً دیده باشی
const REPAIR_PREREQ = {
  mb: [], lap: ['mb'], phone: ['mb'], tv: ['psu'], console: ['psu', 'mb'],
  psu: [], ups: ['psu'], upssafe: ['ups'], pro53: ['ups', 'psu'], pro54: ['psu', 'powerbank'], pro55: ['psu', 'lap'], led: ['psu'], pv: ['psu'], ev: ['psu', 'ecu'], ess: ['psu', 'bms'],
  weld: ['psu'], weldold: ['weld'], cnc: ['psu', 'ind'], router: ['cnc'], printer3d: ['cnc'],
  lift: ['ind', 'psu'], ind: ['psu'], amp: ['psu'], audio: ['amp'], lab: ['psu'], med: ['psu', 'lab'],
  ac: ['appl'], appl: ['psu'], light: ['led'], ecu: ['psu'], bms: ['psu'], ev2: ['bms', 'ecu'],
  plc: ['ind'], laser: ['psu'], cctv: ['psu', 'ind'], dc: ['psu'], office: ['psu'], iot: ['psu'], esp: ['iot'], pdu: ['dc'],
  powerbank: ['psu'], routerwifi: ['psu', 'dc'], tablet: ['phone', 'mb'], gpu: ['mb', 'psu'],
  kitchen: ['appl', 'psu'], smallapp: ['appl', 'psu'], coffee: ['appl', 'psu'], clean: ['appl', 'psu'], hvac: ['appl', 'psu'], smarthome: ['appl', 'iot'], cctvcam: ['cctv', 'psu'], lapmobile: ['lap', 'phone'], bench: ['mb', 'psu'], tabtouch: ['tablet', 'phone'], ecudrv: ['ecu', 'mb'], mbboard: ['mb', 'psu'], plcsafety: ['plc', 'psu'], plcauto: ['plc', 'psu'], pchardware: ['mb', 'psu'], phoneboard: ['phone'], netswitch: ['routerwifi'], mikrotik: ['routerwifi'], indpsu24: ['psu', 'plc'], mikrotik2: ['routerwifi']
};

const repairSkillOf = gid => REPAIR_SKILLS.find(s => s.id === (REPAIR_SKILL_OF[gid] || 'digital')) || REPAIR_SKILLS[0];
// نوار کوتاه بالای هر گروه: دسته‌ی مهارتی، پله‌ی یادگیری و پیش‌نیازها (لینک‌دار)
function rgMeta(g, groupOf) {
  const sk = repairSkillOf(g.id), st = repairStairOf(g.id);
  const byId = groupOf || new Map(REPAIR_GROUPS.map(x => [x.id, x]));
  const pre = (REPAIR_PREREQ[g.id] || []).map(id => {
    const pg = byId.get(id);
    // لینک مستقیم به گروه؛ اگر کاربر فیلتر فعالی روی صفحه‌ی تعمیرات داشته باشد، خود صفحه فیلتر را برمی‌دارد و گروه را نشان می‌دهد
    return pg ? `<a class="rpre" href="#/repair/${encodeURIComponent(pg.id)}">${pg.icon} ${esc(pg.t)}</a>` : '';
  }).join('');
  return `<span class="rskill">${sk.icon} ${esc(sk.t)}</span>`
    + (st ? `<span class="rstair">${st.icon} ${esc(st.t)}</span>` : '')
    + (pre ? `<span class="rprereq"><b>پیش‌نیاز:</b> ${pre}</span>` : `<span class="rprereq rpre-none">بدون پیش‌نیاز — از همین‌جا شروع کن</span>`);
}
const repairStairOf = gid => REPAIR_STAIRS.find(s => s.groups.includes(gid)) || null;

async function repairPage(focus) {
  const seq = window.__fltPageSeq = (window.__fltPageSeq || 0) + 1;
  app.innerHTML = skeleton(6);
  const list = await faultsLoad();
  if (seq !== window.__fltPageSeq) return;
  if (!list.length) return (app.innerHTML = '<h1>🛠️ تعمیرات انواع بورد</h1><div class="empty">درس‌های تعمیرات بارگذاری نشد.</div>');
  const RG_OF = new Map(REPAIR_GROUPS.map(g => [g.id, g]));
  setTitle('تعمیرات انواع بورد');
  const dn = doneFaults();
  const dnSet = new Set(dn);
  const mine = list.filter(f => trackOfFault(f) === 'repair');
  // شمارش یک‌باره‌ی درس‌های هر گروه و هر دسته‌ی مهارتی برای چیپ‌های بالا
  const gCount = new Map(REPAIR_GROUPS.map(g => [g.id, mine.filter(f => g.ids.includes(f.id)).length]));
  const stairCount = id => { const st = REPAIR_STAIRS.find(x => x.id === id); return st ? st.groups.reduce((a, gid) => a + (gCount.get(gid) || 0), 0) : 0; };
  const skillCount = id => REPAIR_GROUPS.reduce((a, g) => a + ((REPAIR_SKILL_OF[g.id] || 'digital') === id ? (gCount.get(g.id) || 0) : 0), 0);
  const done = mine.filter(f => dnSet.has(f.id)).length;
  const pct = mine.length ? Math.round(done / mine.length * 100) : 0;
  // نقطه‌ی شروع (درس اول) برای دکمه‌ی پایین صفحه؛ شناسه‌ی ثابت ندارد تا با تغییر محتوا هم درست بماند
  const firstId = (mine.find(f => /اتصال.?کوتاه|ترتیب/.test(f.fa)) || mine[0] || {}).id || 'f-no-power';
  app.innerHTML = `<h1>🛠️ تعمیرات انواع بورد</h1>
  <p class="lead">بخش جداگانه‌ی تعمیرات: ${mine.length} درس در ${REPAIR_GROUPS.length} گروه — از مادربرد و لپ‌تاپ و موبایل تا کنسول بازی، صدا و هدفون، کولر گازی، CNC و چاپگر سه‌بعدی. هر درس پنج گام ساده و مبتدی‌پسند، صحنه‌ی متحرک با نام پایه‌ها و آزمون کوچک دارد.</p>
  <div class="rstats"><span class="rstat">📚 ${mine.length} درس</span><span class="rstat">🗂️ ${REPAIR_GROUPS.length} گروه</span><span class="rstat">🎯 ${REPAIR_SKILLS.length} دسته‌ی مهارتی</span><span class="rstat">🪜 ${REPAIR_STAIRS.length} پله‌ی یادگیری</span><span class="rstat">🌱 ${mine.filter(f => (f.level || 'i') === 'b').length} مبتدی</span><span class="rstat">🔧 ${mine.filter(f => (f.level || 'i') === 'i').length} متوسط</span><span class="rstat">🔥 ${mine.filter(f => (f.level || 'i') === 'a').length} پیشرفته</span></div>
  <div class="rguide"><b>🧭 از کجا شروع کنم؟</b>
    <ol>
      <li>اگر تازه‌کار هستی، اول <a href="#/faults/f-short">اتصال‌کوتاه</a> و <a href="#/faults/f-order">ترتیب خطایابی</a> را ببین تا با مولتی‌متر راحت شوی.</li>
      <li>بعد از آن، یک <b>دسته‌ی مهارتی</b> و یک <b>پله‌ی یادگیری</b> را با چیپ‌های زیر انتخاب کن تا فقط گروه‌های همان بخش بمانند.</li>
      <li>بعد یک گروه را انتخاب کن (مثلاً 📱 برد موبایل یا 🎮 کنسول بازی) و درس‌هایش را به ترتیب بخوان.</li>
      <li>هر درس پنج گام دارد: گام را بخوان، صحنه را ببین، بعد آزمون کوچک را بزن. اگر ۱۰۰٪ شد، درس تمام است.</li>
      <li>اگر یک گروه <b>پیش‌نیاز</b> دارد، روی چیپ سبز پیش‌نیاز بزن تا همان گروه باز شود و بعد برگرد.</li>
      <li>آخر سر با <a href="#/exam">آزمون این مسیر</a> خودت را بسنج.</li>
    </ol>
    <p class="muted">هر گروه یک <b>دسته‌ی مهارتی</b> (مثل قدرت و تغذیه، حرکت، IT)، یک <b>پله‌ی یادگیری</b> و <b>پیش‌نیاز</b> دارد؛ روی چیپ‌های زیر بزن تا فهرست همان را ببینی.</p>
  </div>
  <div class="rsteps">
    <div class="rsteps-col"><b>🪜 پله‌های یادگیری <small class="muted">(به ترتیب یاد بگیر)</small></b>
      <ol class="rpath">${REPAIR_STAIRS.map(st => `<li><b>${esc(st.t)}</b> — ${esc(st.desc)}</li>`).join('')}</ol>
      <div class="chipbar" role="group" aria-label="پله‌های یادگیری" id="rgstairs">${REPAIR_STAIRS.map(st => `<button class="cchip" data-rstair="${st.id}" title="${esc(st.desc)}">${st.icon} ${esc(st.t)} <small>${st.groups.length} گروه · ${stairCount(st.id)} درس</small></button>`).join('')}</div>
      <p class="muted" id="rgstairdesc">یک پله را انتخاب کن؛ گروه‌های آن پله نشان داده می‌شوند.</p>
    </div>
    <div class="rsteps-col"><b>🎯 دسته‌ی مهارتی</b>
      <div class="chipbar" role="group" aria-label="دسته‌ی مهارتی" id="rgskills">${REPAIR_SKILLS.map(sk => `<button class="cchip" data-rgskill="${sk.id}" title="${esc(sk.note)}">${sk.icon} ${esc(sk.t)} <small>${REPAIR_GROUPS.filter(g => (REPAIR_SKILL_OF[g.id] || 'digital') === sk.id).length} گروه · ${skillCount(sk.id)} درس</small></button>`).join('')}</div>
      <p class="muted" id="rgskilldesc">دسته‌ی مهارتی نشان می‌دهد کار این گروه به چه بخشی از الکترونیک مربوط است.</p>
    </div>
  </div>
  <div class="rbar"><div class="rbar-bg"><div class="rbar-fill" style="width:${pct}%"></div></div>
    <span class="muted">${done} از ${mine.length} درس تعمیرات تمام شده (${pct}٪)</span>
    <a class="btn ghost" href="#/exam">📝 آزمون این مسیر</a></div>
  <div class="labbar"><input id="rgq" class="search" type="search" placeholder="جستجو در گروه‌های تعمیرات: کولر، LED، جوش، CNC…" aria-label="جستجوی گروه تعمیرات" autocomplete="off">
    <button class="copy" id="rgclear" hidden title="همه‌ی فیلترها را پاک کن">✕ پاک کردن فیلترها</button></div>
  <div class="chipbar" role="group" aria-label="سطح درس‌ها" id="rglv">${[['all', 'همه‌ی سطح‌ها', '🎯'], ...Object.values(FLT_LEVELS).map(l => [l.id, l.t, l.icon])].map(([v, t, ic]) => `<button class="cchip lvchip" data-rglv="${v}">${ic} ${t} <small>${v === 'all' ? mine.length : mine.filter(f => (f.level || 'i') === v).length}</small></button>`).join('')}</div>
  <div class="chipbar" role="group" aria-label="گروه تعمیرات" id="rgchips">${REPAIR_GROUPS.map(g => `<button class="cchip" data-rg="${g.id}">${g.icon} ${esc(g.t)} <small>${mine.filter(f => g.ids.includes(f.id)).length}</small></button>`).join('')}</div>
  <p class="muted" id="rgcount" role="status"></p>
  <div class="rgrid" id="rgrid">${REPAIR_GROUPS.map(g => {
    const items = mine.filter(f => g.ids.includes(f.id));
    const gd = items.filter(f => dnSet.has(f.id)).length;
    return `<section class="rgroup" id="rg-${g.id}">
      <h2>${g.icon} ${esc(g.t)} <small class="muted">${gd}/${items.length} تمام‌شده</small></h2>
      <div class="rmeta">${rgMeta(g, RG_OF)}</div>
      <p class="muted">${esc(g.note)}</p>
      <div class="flgrid">${items.map(f => `<a class="flcard ${dnSet.has(f.id) ? 'done' : ''}" href="#/faults/${encodeURIComponent(f.id)}">
        <span class="flart">${fltSceneThumb(f)}</span>
        <span class="flbody"><b>${f.icon} ${esc(f.fa)}</b> ${fltLevelChip(f)}<small dir="ltr">${esc(f.en)}</small>
        <em>${f.steps.length} گام · ${f.quiz.length} سؤال ${dnSet.has(f.id) ? '· ✓ تمام‌شده' : ''}</em>
        <span class="fltool">${esc(f.tool)}</span></span></a>`).join('')}</div>
    </section>`;
  }).join('')}</div>
  <div class="cta"><a class="btn accent" href="#/faults/${encodeURIComponent(firstId)}">شروع از درس اول تعمیرات</a>
    <a class="btn ghost" href="#/">🗺️ همه‌ی مسیرهای یادگیری</a></div></div>`;
  // فیلتر گروه‌ها: با کلیک روی چیپ هر گروه یا تایپ در جستجو، فقط گروه‌های مربوط می‌مانند
  const rgGrid = document.getElementById('rgrid'), rgCnt = document.getElementById('rgcount'), rgQ = document.getElementById('rgq');
  if (!rgGrid || !rgCnt || !rgQ) return;
  const RF = { q: '', g: (focus && REPAIR_GROUPS.some(x => x.id === focus)) ? focus : 'all', lv: 'all', stair: 'all', skill: 'all' };
  // آیز: هر گروه → درس‌هایش (یک‌بار)، تا در هر رندر ۶۴ بار کل ۵۹۵ درس نگردد
  const gItems = new Map(REPAIR_GROUPS.map(g => [g.id, mine.filter(f => g.ids.includes(f.id))]));
  const drawRG = () => {
    const q = RF.q.trim().toLowerCase();
    const itemsOf = g => gItems.get(g.id) || [];
    const show = g => {
      const items = itemsOf(g).filter(f => RF.lv === 'all' || (f.level || 'i') === RF.lv);
      if (!items.length) return false;
      if (RF.g !== 'all' && g.id !== RF.g) return false;
      if (RF.stair !== 'all') { const st = repairStairOf(g.id); if (!st || st.id !== RF.stair) return false; }
      if (RF.skill !== 'all' && (REPAIR_SKILL_OF[g.id] || 'digital') !== RF.skill) return false;
      if (!q) return true;
      return (g.t + ' ' + (g.note || '') + ' ' + items.map(f => f.fa + ' ' + f.en + ' ' + f.tool).join(' ')).toLowerCase().includes(q);
    };
    const gs = REPAIR_GROUPS.filter(show);
    app.querySelectorAll('[data-rg]').forEach(b => { const on = b.dataset.rg === RF.g; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    app.querySelectorAll('[data-rglv]').forEach(b => { const on = b.dataset.rglv === RF.lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    app.querySelectorAll('[data-rstair]').forEach(b => { const on = b.dataset.rstair === RF.stair; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    app.querySelectorAll('[data-rgskill]').forEach(b => { const on = b.dataset.rgskill === RF.skill; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const sd = document.getElementById('rgstairdesc'), kd = document.getElementById('rgskilldesc');
    const st0 = REPAIR_STAIRS.find(x => x.id === RF.stair), sk0 = REPAIR_SKILLS.find(x => x.id === RF.skill);
    if (sd) sd.textContent = st0 ? (st0.t + ' — ' + st0.desc) : 'یک پله را انتخاب کن؛ گروه‌های آن پله نشان داده می‌شوند.';
    if (kd) kd.textContent = sk0 ? (sk0.t + ' — ' + sk0.note) : 'دسته‌ی مهارتی نشان می‌دهد کار این گروه به چه بخشی از الکترونیک مربوط است.';
    rgGrid.innerHTML = gs.length ? gs.map(g => {
      const items = itemsOf(g).filter(f => RF.lv === 'all' || (f.level || 'i') === RF.lv);
      const gd = items.filter(f => dnSet.has(f.id)).length;
      return `<section class="rgroup" id="rg-${g.id}">
        <h2>${g.icon} ${esc(g.t)} <small class="muted">${gd}/${items.length} تمام‌شده</small></h2>
        <div class="rmeta">${rgMeta(g, RG_OF)}</div>
        <p class="muted">${esc(g.note)}</p>
        <div class="flgrid">${items.map(f => `<a class="flcard ${dnSet.has(f.id) ? 'done' : ''}" href="#/faults/${encodeURIComponent(f.id)}">
          <span class="flart">${fltSceneThumb(f)}</span>
          <span class="flbody"><b>${f.icon} ${esc(f.fa)}</b> ${fltLevelChip(f)}<small dir="ltr">${esc(f.en)}</small>
          <em>${f.steps.length} گام · ${f.quiz.length} سؤال ${dnSet.has(f.id) ? '· ✓ تمام‌شده' : ''}</em>
          <span class="fltool">${esc(f.tool)}</span></span></a>`).join('')}</div>
      </section>`;
    }).join('') : '<div class="empty">گروهی با این فیلتر پیدا نشد. <button class="copy" id="rgreset">پاک کردن فیلترها</button></div>';
    const clearRG = () => { RF.q = ''; RF.g = 'all'; RF.lv = 'all'; RF.stair = 'all'; RF.skill = 'all'; rgQ.value = ''; drawRG(); };
    const rs = document.getElementById('rgreset');
    if (rs) rs.onclick = clearRG;
    const rc = document.getElementById('rgclear');
    if (rc) rc.onclick = clearRG;
    const filtered = !(gs.length === REPAIR_GROUPS.length && !q && RF.lv === 'all' && RF.stair === 'all' && RF.skill === 'all' && RF.g === 'all');
    rgCnt.textContent = filtered ? `${gs.length} گروه از ${REPAIR_GROUPS.length} گروه` : '';
    if (rc) rc.hidden = !filtered;
  };
  rgQ.oninput = e => { RF.q = e.target.value; drawRG(); };
  app.querySelectorAll('[data-rg]').forEach(b => b.onclick = () => { RF.g = RF.g === b.dataset.rg ? 'all' : b.dataset.rg; drawRG(); });
  app.querySelectorAll('[data-rglv]').forEach(b => b.onclick = () => { RF.lv = RF.lv === b.dataset.rglv ? 'all' : b.dataset.rglv; drawRG(); });
  app.querySelectorAll('[data-rstair]').forEach(b => b.onclick = () => { RF.stair = RF.stair === b.dataset.rstair ? 'all' : b.dataset.rstair; RF.g = 'all'; drawRG(); });
  app.querySelectorAll('[data-rgskill]').forEach(b => b.onclick = () => { RF.skill = RF.skill === b.dataset.rgskill ? 'all' : b.dataset.rgskill; RF.g = 'all'; drawRG(); });
  drawRG();
  if (RF.g !== 'all') {
    const tgt = document.getElementById('rg-' + RF.g);
    if (tgt && tgt.scrollIntoView) tgt.scrollIntoView({ block: 'start' });
  }
}

// ---------- صفحه‌ی یک درس خطایابی ----------
async function faultPage(id) {
  const seq = window.__fltPageSeq = (window.__fltPageSeq || 0) + 1;
  app.innerHTML = skeleton(4);
  const list = await faultsLoad();
  // اگر در این فاصله کاربر به مسیر دیگری رفته، این صفحه نباید جای آن را بگیرد
  if (seq !== window.__fltPageSeq) return;
  const f = list.find(x => x.id === id);
  if (!f) { app.innerHTML = '<h1>🧪 خطایابی</h1><div class="empty">این درس پیدا نشد. <a href="#/faults">فهرست درس‌ها</a></div>'; return; }
  setTitle(f.fa);
  app.innerHTML = `<p class="muted"><a href="#/faults">‹ همه‌ی درس‌های خطایابی</a></p>
  <div class="phero flhero"><div class="pbig">${f.icon}</div><div><h1>${esc(f.fa)}</h1><p>${fltLevelChip(f)}</p><p class="lead" dir="ltr">${esc(f.en)}</p><p>${esc(f.intro)}</p><p class="muted">🧰 ابزار: ${esc(f.tool)}</p></div></div>
  ${f.simple ? `<div class="flsimple"><b>🧒 به زبان ساده:</b> ${esc(f.simple)}</div>` : ''}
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
    <div class="pteach-body"><div class="ptscene" id="flscene"></div><div class="pttext" id="fltext"></div></div>
    <div class="ptnav"><button class="copy" id="flprev">→ قبلی</button><button class="btn" id="flnext">بعدی ←</button><span class="muted" id="fldots"></span></div>`;
  host.appendChild(box);
  // صحنه‌ی درس با تابع مشترک نشانده می‌شود تا تعریف‌های گرادیان فقط یک‌بار در سند باشد
  fltMount(box.querySelector('#flscene'), f);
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
  // صحنه‌ها تنبل بارگذاری می‌شوند: وقتی صحنه‌ی این درس رسید، همان گام جاری را روی آن اعمال کن
  window.__fltSceneReady = (host2) => { if (host2 && host2.id === 'flscene') draw(); };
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
  let i = 0, score = 0, answered = false, timer = 0;
  const draw = () => {
    // اگر کاربر در فاصله‌ی بین سؤال‌ها از صفحه رفته، آزمون نباید روی جعبه‌ی جداشده بنویسد
    if (box && box.isConnected === false) return;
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
      clearTimeout(timer);
      timer = setTimeout(() => { i++; answered = false; draw(); }, 900);
    });
  };
  draw();
}
