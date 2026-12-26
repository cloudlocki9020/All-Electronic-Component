// سرفصل‌های آکادمی الکترونیک: فهرست موضوع‌های رفع عیب بورد و اینکه هر کدام کجا آموزش داده می‌شود
// (full = درس کامل دارد، part = بخشی از یک درس یا قطعه‌ها، none = هنوز پوشش ندارد)
const SYLLABUS = [
  { t: 'مبانی و ابزار', icon: '🧰', items: [
    { n: 'مولتی‌متر و اصول اندازه‌گیری', s: 'full', l: ['f-order', 'f-short'] },
    { n: 'هویه، قلع‌کشی و لحیم‌کاری', s: 'full', l: ['f-solder'] },
    { n: 'نقشه‌خوانی و مسیرهای برد', s: 'full', l: ['f-trace'] },
    { n: 'قطعه‌شناسی پایه (مقاومت، خازن، دیود)', s: 'full', l: ['f-cap', 'f-diode'] }] },
  { t: 'تغذیه و رگولاتور', icon: '⚡', items: [
    { n: 'ورودی برق و آداپتور', s: 'full', l: ['f-supply'] },
    { n: 'فیوز و پولی‌فیوز', s: 'full', l: ['f-fuse'] },
    { n: 'رگولاتور خطی (LDO) و سوئیچینگ', s: 'full', l: ['f-reg'] },
    { n: 'شارژ باتری و مدار شارژ', s: 'full', l: ['f-charge'] },
    { n: 'داغ شدن بی‌دلیل قطعه', s: 'full', l: ['f-overheat'] }] },
  { t: 'سیگنال و دیجیتال', icon: '📈', items: [
    { n: 'آی‌سی و میکروکنترلر', s: 'full', l: ['f-ic'] },
    { n: 'کریستال و نوسان‌ساز', s: 'full', l: ['f-osc'] },
    { n: 'حافظه و فریمور', s: 'full', l: ['f-firmware'] },
    { n: 'ماسفت و کلید الکترونیکی', s: 'full', l: ['f-mosfet'] }] },
  { t: 'رفع عیب بورد', icon: '🛠️', items: [
    { n: 'برد روشن نمی‌شود (No Power)', s: 'full', l: ['f-no-power'] },
    { n: 'حلقه‌ی بوت و ریست مکرر', s: 'full', l: ['f-boot-loop'] },
    { n: 'پورت USB کار نمی‌کند', s: 'full', l: ['f-usb'] },
    { n: 'صفحه روشن است ولی تصویر نیست', s: 'full', l: ['f-backlight'] },
    { n: 'نمایشگر LCD سگمنتی', s: 'full', l: ['f-lcd'] },
    { n: 'پورت اترنت و مگجک', s: 'full', l: ['f-ethernet'] },
    { n: 'لحیم سرد و نقطه‌ی بی‌تماس', s: 'full', l: ['f-cold-joint'] },
    { n: 'آب‌خوردگی و زنگ‌زدگی برد', s: 'full', l: ['f-water-damage'] },
    { n: 'نویز و پرش تصویر و صدا', s: 'full', l: ['f-noise'] },
    { n: 'کلید و دکمه‌ی خراب', s: 'full', l: ['f-switch'] },
    { n: 'حافظه‌ی SPI و برنامه‌ریز', s: 'full', l: ['f-spi-flash'] },
    { n: 'پورت دیباگ JTAG/SWD', s: 'full', l: ['f-jtag'] },
    { n: 'LED و نور پس‌زمینه', s: 'full', l: ['f-led-dead'] },
    { n: 'پمپ و فن', s: 'full', l: ['f-pump'] },
    { n: 'ماسفت سوخته و ریل اتصال‌کوتاه', s: 'full', l: ['f-mosfet-burn'] },
    { n: 'تشخیص نهایی: تعمیر یا تعویض؟', s: 'full', l: ['f-decision'] }] },
  { t: 'تعمیرات انواع بورد', icon: '🛠️', items: [
    { n: 'مادربرد کامپیوتر: بوت نشدن و VRM', s: 'full', l: ['f-mb-no-power', 'f-mb-vrm'] },
    { n: 'مادربرد: اتصال‌کوتاه ۱۲ ولت و رم', s: 'full', l: ['f-mb-short-12v', 'f-mb-ram'] },
    { n: 'مادربرد: POST و اسلات PCIe', s: 'full', l: ['f-mb-post', 'f-mb-pcie'] },
    { n: 'لپ‌تاپ: شارژر، صفحه‌کلید و بک‌لایت', s: 'full', l: ['f-laptop-charger', 'f-laptop-kb', 'f-laptop-backlight'] },
    { n: 'برد موبایل: آب‌خوردگی و NAND', s: 'full', l: ['f-phone-water', 'f-phone-nand'] },
    { n: 'برد موبایل: تاچ و آنتن', s: 'full', l: ['f-phone-touch', 'f-phone-no-service'] },
    { n: 'تلویزیون: تغذیه، بک‌لایت و اینورتر', s: 'full', l: ['f-tv-psu', 'f-tv-backlight', 'f-inverter'] },
    { n: 'منبع تغذیه‌ی سوئیچینگ و ATX', s: 'full', l: ['f-psu-atx', 'f-psu-output', 'f-smps-feedback'] },
    { n: 'برد صنعتی: بار القایی، آردوینو و PLC', s: 'full', l: ['f-inductive-load', 'f-arduino', 'f-motor-driver', 'f-plc-io'] },
    { n: 'برد خودرو (ECU): تغذیه، سنسور، CAN، خروجی و ایممو', s: 'full', l: ['f-ecu-power', 'f-ecu-sensor', 'f-ecu-can', 'f-ecu-output', 'f-ecu-flash'] },
    { n: 'اینورتر جوشکاری: IGBT، درایور، خروجی و فیدبک', s: 'full', l: ['f-weld-bridge', 'f-weld-gatedrv', 'f-weld-output', 'f-weld-feedback'] },
    { n: 'لوازم خانگی: برد لباسشویی (تغذیه، رله، اینورتر BLDC، سنسور، پنل)', s: 'full', l: ['f-wm-no-power', 'f-wm-relay', 'f-wm-inverter', 'f-wm-sensor', 'f-wm-display'] },
    { n: 'لوازم خانگی: برد یخچال (تغذیه، دفروست، کمپرسور، فن، نمایشگر)', s: 'full', l: ['f-rf-power', 'f-rf-defrost', 'f-rf-compressor', 'f-rf-fan', 'f-rf-display'] },
    { n: 'کولر گازی (اسپلیت): تغذیه، سنسور، فن، رله، ارتباط، IPM و سوپاپ', s: 'full', l: ['f-ac-no-power', 'f-ac-sensor', 'f-ac-fan', 'f-ac-relay', 'f-ac-comm', 'f-ac-inverter', 'f-ac-ipm', 'f-ac-thyristor', 'f-ac-display'] },
    { n: 'درایور LED و برد روشنایی: بی‌نور، سوسو، نوار LED، جریان ثابت، دیمر، آی‌سی، باک، PFC و خورشیدی', s: 'full', l: ['f-led-no-light', 'f-led-flicker', 'f-led-strip', 'f-led-constant', 'f-led-dimmer', 'f-led-ic', 'f-led-buck', 'f-led-pfc', 'f-led-solar'] },
    { n: 'یو‌پی‌اس و اینورتر باتری: بی‌برق، شارژ باتری، خروجی روی باتری، آی‌سی شارژ، رله، پل ماسفت، درایور، فیلتر LC و حفاظت', s: 'full', l: ['f-ups-no-power', 'f-ups-battery', 'f-ups-inverter', 'f-ups-charger-ic', 'f-ups-relay', 'f-inv-mosfet', 'f-inv-driver', 'f-inv-lc-filter', 'f-inv-softstart'] },
    { n: 'شارژر EV و ایستگاه شارژ: بی‌برق، کنتاکتور، CP و PP، اندازه‌گیری انرژی، باس HV، IGBT، DC-DC و CAN', s: 'full', l: ['f-evse-no-power', 'f-evse-contactor', 'f-evse-pilot', 'f-evse-prox', 'f-evse-meter', 'f-obc-hv', 'f-obc-igbt', 'f-obc-dcdc', 'f-obc-comm'] },
    { n: 'آمپلی‌فایر و اسپیکر اکتیو: بی‌برق، آی‌سی توان، پری‌آمپ، حفاظت، بلندگو، منبع سوئیچینگ، BTL و طبقه‌ی D', s: 'full', l: ['f-amp-no-power', 'f-amp-output-ic', 'f-amp-preamplifier', 'f-amp-protect', 'f-amp-speaker', 'f-amp-smps', 'f-amp-btl', 'f-amp-classd'] },
    { n: 'اینورتر خورشیدی (PV): بی‌برق، MPPT، پل IGBT، رله‌ی شبکه، ارتباط، باتری هیبرید، خطای رشته و خنک‌کاری', s: 'full', l: ['f-pv-no-power', 'f-pv-mppt', 'f-pv-igbt', 'f-pv-relay', 'f-pv-comm', 'f-pv-battery', 'f-pv-string', 'f-pv-cooling'] },
    { n: 'دستگاه جوش اینورتری: بی‌برق، پل IGBT، درایور، بی‌خروجی، حرارت، نمایشگر و ولوم، HF و گاز TIG، موتور تغذیه سیم', s: 'full', l: ['f-weld-no-power', 'f-weld-bridge', 'f-weld-gatedrv', 'f-weld-no-output', 'f-weld-aux', 'f-weld-display', 'f-weld-hf', 'f-weld-feed'] },
    { n: 'برد CNC و درایور پله‌ای: تغذیه و ریل‌ها، ارتباط USB/سریال، پالس STEP و Vref، ENABLE و ریزپله، کلید حد، خروجی اسپیندل و آی‌سی درایور', s: 'full', l: ['f-cnc-psu', 'f-cnc-comm', 'f-cnc-step', 'f-cnc-enable', 'f-cnc-limit', 'f-cnc-spindle', 'f-cnc-drv-ic'] },
    { n: 'برد دستگاه چاپگر سه‌بعدی (3D Printer): تغذیه و ریل‌ها، هیتر و ترموستور، درایور استپر، فن و PWM، هیت‌بورد و ترمیستور، لیمیت و پراب صفر، فریمور و SD و USB، حفاظت بیش‌دما', s: 'full', l: ['f-3dp-mb', 'f-3dp-hotend', 'f-3dp-drv', 'f-3dp-fan', 'f-3dp-bed', 'f-3dp-limit', 'f-3dp-fw', 'f-3dp-safe'] },
    { n: 'برد دستگاه CNC فرز و روتر: درایور استپر و Vref، تغذیه ۲۴/۵ ولت، USB و مبدل سریال، اینورتر اسپیندل، لیمیت و پراب صفر، پراب Z، پمپ خنک‌کننده، استپ اضطراری', s: 'full', l: ['f-router-drv', 'f-router-psu', 'f-router-usb', 'f-router-vfd', 'f-router-limit', 'f-router-probe', 'f-router-coolant', 'f-router-estop'] },
    { n: 'برد دستگاه لیزر و حکاکی CO2: لوله و مسیر نوری، منبع HV، برد کنترل و استپر، خنک‌کننده و سنسور آب، دمنده‌ی هوا، قفل درب و ایمنی، فریمور و USB، ارت و ایمنی ولتاژ بالا', s: 'full', l: ['f-laser-tube', 'f-laser-psu', 'f-laser-ctrl', 'f-laser-water', 'f-laser-air', 'f-laser-switch', 'f-laser-fw', 'f-laser-hv-safe'] },
    { n: 'برد ایستگاه شارژ و پکیج باتری (ESS): BMS و سنجش سلول، شارژر PFC، مبدل دوطرفه، پل IGBT و فیلتر، سنجش دما و جریان، رله و پیش‌شارژ، CAN و پایش راه دور، تست عایق', s: 'full', l: ['f-ess-bms', 'f-ess-chg', 'f-ess-dcdc', 'f-ess-inv', 'f-ess-sense', 'f-ess-relay', 'f-ess-comm', 'f-ess-probe'] },
    { n: 'برد CCTV و درب بازکن (DVR و آفیس): تغذیه و ریل‌ها، هارد و SATA، پورت PoE، خروجی HDMI/VGA، شبکه و PHY، بوت و فلش SPI، رله و قفل، ماژول کارت و سنسور درب', s: 'full', l: ['f-cctv-psu', 'f-cctv-hdd', 'f-cctv-poe', 'f-cctv-hdmi', 'f-cctv-net', 'f-cctv-boot', 'f-door-relay', 'f-door-card'] },
    { n: 'برد روشنایی و تئاتر (دیمر و DMX): تغذیه‌ی برد صحنه، تریاک و دیاک و فیلتر نویز، رله‌ی حالت جامد SSR، خط DMX512 و ترنسیور RS485، آدرس‌دهی و دیپ‌سوئیچ، عبور از صفر و فیدبک، درایور PWM و ماسفت LED، ایزولاسیون و زمین', s: 'full', l: ['f-light-psu', 'f-light-triac', 'f-light-ssr', 'f-light-dmx', 'f-light-addr', 'f-light-zero', 'f-light-mos', 'f-light-iso'] },
    { n: 'برد تجهیزات پزشکی: منبع تغذیه و ایزوله‌ی بخش بیمار، ECG، SpO2، NIBP، ونتیلاتور، خازن HV دیفیبریلاتور، پمپ انفوزیون و یونیت جراحی RF', s: 'full', l: ['f-med-psu', 'f-med-ecg', 'f-med-spo2', 'f-med-nibp', 'f-med-vent', 'f-med-defib', 'f-med-infus', 'f-med-esu'] },
    { n: 'BMS باتری و خودرو برقی: سنس سلول، تعادل، ماسفت و شنت، AFE، CAN، پیش‌شارژ و کنتاکتور HV، IMD و درایور IGBT', s: 'full', l: ['f-bms-sense', 'f-bms-balance', 'f-bms-mosfet', 'f-bms-afe', 'f-bms-comm', 'f-bms-precharge', 'f-bms-insul', 'f-bms-inv'] },
    { n: 'برد آسانسور و موتور القایی: تغذیه‌ی تابلو، رله و کنتاکتور ایمنی، ریل DC و پل IGBT، انکودر، ترمز الکترومغناطیسی، درها و کلید حد، نمایشگر و برد فراخوانی، سیم‌پیچ موتور القایی', s: 'full', l: ['f-lift-psu', 'f-lift-relay', 'f-lift-vfd', 'f-lift-enc', 'f-lift-brake', 'f-lift-door', 'f-lift-enc-lcd', 'f-lift-mot'] },
    { n: 'برد کنترل صنعتی و PLC: تغذیه‌ی ۲۴ ولت، ورودی دیجیتال و اپتوکوپلر، خروجی رله‌ای و ترانزیستوری، آنالوگ ۴-۲۰mA، RS485/Modbus، ماژول توسعه، کریستال و Watchdog، HMI', s: 'full', l: ['f-plc-pwr', 'f-plc-di', 'f-plc-do', 'f-plc-ai', 'f-plc-comm', 'f-plc-mod', 'f-plc-wdt', 'f-plc-hmi'] },
    { n: 'برد تجهیزات آزمایشگاهی و اندازه‌گیری: منبع تغذیه‌ی آزمایشگاهی، مولتی‌متر دیجیتال، اسیلوسکوپ، مولد سیگنال و شمارنده، LCR متر، باتری و شارژر دستگاه، ارتباط USB/سریال، پروب و تضعیف ۱۰×', s: 'full', l: ['f-lab-psu', 'f-lab-dmm', 'f-lab-dso', 'f-lab-sig', 'f-lab-lcr', 'f-lab-chg', 'f-lab-comm', 'f-lab-probe'] }] }
];

async function aboutPage() {
  const custom = await fetch('/api/syllabus').then(r => r.json()).catch(() => ({ value: null }));
  const S = (custom && custom.value) || SYLLABUS;
  const fs = await faultsLoad();
  const F = Object.fromEntries(fs.map(f => [f.id, f])), dn = doneFaults();
  const items = S.flatMap(m => m.items), w = { full: 1, part: .5, none: 0 };
  const pct = Math.round(items.reduce((t, i) => t + w[i.s], 0) / items.length * 100);
  const cnt = k => items.filter(i => i.s === k).length;
  const ST = { full: ['پوشش کامل', 'ok'], part: ['پوشش جزئی', 'part'], none: ['پوشش ندارد', 'none'] };
  setTitle('سرفصل‌ها');
  app.innerHTML = `<h1>📋 سرفصل‌های آکادمی</h1>
  <p class="lead">فهرست موضوع‌هایی که آکادمی الکترونیک پوشش می‌دهد: از مبانی و ابزار تا تغذیه، سیگنال، رفع عیب بورد و تعمیرات انواع بورد (مادربرد، لپ‌تاپ، موبایل، تلویزیون، پاور، برد صنعتی و CNC، لوازم خانگی، کولر گازی، درایور LED، یو‌پی‌اس، شارژر EV، آمپلی‌فایر، اینورتر خورشیدی و جوش، ECU خودرو، برد تجهیزات پزشکی، BMS و خودرو برقی، آسانسور و موتور القایی، کنترل صنعتی و PLC، تجهیزات آزمایشگاهی، برد روشنایی و تئاتر، برد CCTV و درب بازکن، برد ایستگاه شارژ و پکیج باتری، برد دستگاه لیزر CO2، برد CNC فرز و روتر، برد چاپگر سه‌بعدی). هر موضوع به درس مربوطه‌اش لینک است.</p>
  <section class="prof"><div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${pct * 3.393} 339.3" transform="rotate(-90 60 60)"/></svg><b>${pct}٪</b></div>
  <div><h2 style="margin:0">پوشش سرفصل‌ها</h2><p class="muted">${cnt('full')} موضوع کامل · ${cnt('part')} جزئی · ${cnt('none')} بدون پوشش</p>
  <p class="muted">موضوع‌های بدون پوشش را از دیتاشیت و سرویس‌مانوال قطعه‌ی خودت بخوان.</p></div></section>
  ${S.map(m => `<section class="syl"><h2>${esc(m.icon || '')} ${esc(m.t)}</h2>${m.items.map(i => `<div class="syl-row"><span class="stdot ${ST[i.s][1]}" title="${ST[i.s][0]}"></span><div><b>${esc(i.n)}</b> <small class="muted">${ST[i.s][0]}</small>
    <div class="chips">${(i.l || []).filter(s => F[s]).map(s => `<a class="pchip ${dn.includes(s) ? 'ok' : ''}" href="#/faults/${encodeURIComponent(s)}">${dn.includes(s) ? '✓' : '📖'} ${esc(F[s].fa)}</a>`).join('')}</div></div></div>`).join('')}</section>`).join('')}
  <p class="muted" style="margin-top:20px">همه‌ی این درس‌ها در بخش <a href="#/faults">رفع عیب بورد</a> و قطعه‌هایشان در <a href="#/parts">قطعات الکترونیکی</a> آمده‌اند.</p>`;
}
