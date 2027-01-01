// صحنه‌های متحرک حرفه‌ای خطایابی — SVG با نور، گرادیان، سایه و انیمیشن‌های هم‌زمان
// همه‌ی صحنه‌ها یک viewBox دارند (320×200) و رنگ‌ها از پالت مشترک تا در هر تمی درست دیده شوند.

const SC = {
  // پالت مشترک صحنه‌ها
  board: '#1b2436', board2: '#141b2a', edge: '#0b111c', copper: '#d98c3a', gold: '#ffd23f',
  ink: '#e8eefc', soft: '#93a5c4', ok: '#2e8b57', bad: '#e0554b', blue: '#4a7dff', violet: '#8b5cf6'
};

// سرصفحه‌ی مشترک: گرادیان‌ها، فیلتر نور و شبکه‌ی نقطه‌ای پس‌زمینه
const scDefs = () => `<defs>
  <linearGradient id="scBoard" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${SC.board}"/><stop offset="1" stop-color="${SC.board2}"/>
  </linearGradient>
  <linearGradient id="scCopper" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#b9742c"/><stop offset=".5" stop-color="#f0a94f"/><stop offset="1" stop-color="#b9742c"/>
  </linearGradient>
  <linearGradient id="scLcd" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#c9f5dd"/><stop offset="1" stop-color="#8fe0bb"/>
  </linearGradient>
  <linearGradient id="scMetal" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2f6ff"/><stop offset=".5" stop-color="#c3ccdd"/><stop offset="1" stop-color="#8d99ae"/>
  </linearGradient>
  <radialGradient id="scGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd23f" stop-opacity=".95"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="scHot" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ff7a45" stop-opacity=".85"/><stop offset="1" stop-color="#ff7a45" stop-opacity="0"/>
  </radialGradient>
  <filter id="scBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="scShadow" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".45"/>
  </filter>
  <pattern id="scDots" width="16" height="16" patternUnits="userSpaceOnUse">
    <circle cx="1.5" cy="1.5" r="1.1" fill="#ffffff" opacity=".055"/>
  </pattern>
  <linearGradient id="scFoot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b111c" stop-opacity="0"/><stop offset=".45" stop-color="#0b111c" stop-opacity=".92"/><stop offset="1" stop-color="#0b111c"/>
  </linearGradient>
  <linearGradient id="scBar" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#4a7dff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ffd23f"/>
  </linearGradient>
</defs>`;

// نوار پیشرفت رنگی داخل صحنه: در هر ۲۱ صحنه یکسان (بالای صحنه) و با گام درس پر می‌شود.
// ۵ نقطه‌ی گام + مسیر ۲۹۲ واحدی + برچسب درصد؛ رنگ از گرادیان scBar (آبی → بنفش → طلایی).
const scBar = () => `<g class="sc-pbar" data-step="1" data-total="5">
  <rect class="sc-pbg" x="14" y="164" width="292" height="5" rx="2.5" fill="#ffffff" opacity=".14"/>
  <rect class="sc-pfill" x="14" y="164" width="58" height="5" rx="2.5" fill="url(#scBar)"/>
  <g class="sc-pdots">
    <circle class="sc-pdot sc-pdot-on" cx="14" cy="166.5" r="2.2" fill="#ffffff" opacity=".9"/>
    <circle class="sc-pdot" cx="87" cy="166.5" r="1.9" fill="#ffffff" opacity=".45"/>
    <circle class="sc-pdot" cx="160" cy="166.5" r="1.9" fill="#ffffff" opacity=".45"/>
    <circle class="sc-pdot" cx="233" cy="166.5" r="1.9" fill="#ffffff" opacity=".45"/>
    <circle class="sc-pdot" cx="286" cy="166.5" r="1.9" fill="#ffffff" opacity=".45"/>
  </g>
  <text class="sc-ppct" x="306" y="174" text-anchor="end" font-size="8.5" font-weight="800" fill="#ffd23f" direction="ltr" style="unicode-bidi:isolate">20%</text>
</g>`;

// زمینه‌ی مشترک هر صحنه: تخته‌ی تیره + شبکه‌ی نقطه‌ای + هاله‌ی نور
const scBack = () => `<g><rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scBoard)"/>
  <rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scDots)"/>
  <ellipse class="sc-halo" cx="160" cy="104" rx="118" ry="58" fill="#4a7dff" opacity=".10"/></g>`;

// پایه‌ی قطعه (پد مسی) روی برد
const scPad = (x, y, w = 12, h = 12) => `<rect class="sc-pad" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="url(#scCopper)" opacity=".85"/>`;

// اجزای تصویری از scenes-art.js (SCA_DEFS, board, pad, trace, mm, probe, ...)
const SC2 = {
  ink: '#eef4ff', soft: '#9fb2d4', ok: '#34c97a', bad: '#f2635a', blue: '#5b8cff', violet: '#a07cff', gold: '#ffd23f',
  cu: '#e0954a'
};

// قالب صحنه: گرادیان‌ها + پس‌زمینه + نوار + فریم‌ها + نوار برچسب پایین
// موج مربعی/سینوسی کوچک روی صحنه (برای صحنه‌های نویز، کلاک و ریپل)
function path_wave(x, y, w, amp, cycles, color = SC2.blue, cls = 'sca-wave') {
  const step = w / (cycles * 2);
  let d = `M${x} ${y}`;
  for (let i = 0; i < cycles * 2; i++) d += ` q${step / 2} ${i % 2 ? amp : -amp} ${step} 0`;
  return `<path class="${cls}" d="${d}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`;
}

// گرادیان‌ها و فیلترهای مشترک: ۵.۵ کیلوبایت در هر صحنه تکرار می‌شد.
// حالا فقط یک‌بار (در نخستین صحنه‌ی ساخته‌شده‌ی هر سند) چاپ می‌شود و بقیه‌ی صحنه‌ها به همان idها
// اشاره می‌کنند. اگر صحنه‌ی اول از سند بیرون برود، تعریف‌ها به صحنه‌ی بعدی که ساخته شود منتقل می‌شوند.
const SC_DEFS_BODY = () => `${scDefs()}${SCA_DEFS}`;
const scDefsHas = () => !!document.querySelector('.fltscene[data-defs] defs');
// تعریف‌ها را به یک عنصر صحنه‌ی تازه می‌چسباند (idهای آن یکتا می‌شوند تا با صحنه‌ی قبلی تکراری نشوند)
function scDefsAttach(svg, suffix) {
  if (!svg) return;
  const ns = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(ns, 'g');
  defs.setAttribute('class', 'sc-defs');
  defs.innerHTML = SC_DEFS_BODY();
  const s = suffix ? '-' + suffix : '';
  defs.querySelectorAll('[id]').forEach(e => e.setAttribute('id', e.getAttribute('id') + s));
  const walk = n => { n.childNodes.forEach(c => {
    if (c.attributes) for (const a of [...c.attributes]) {
      if (a.name !== 'id' && a.value.includes('url(#')) c.setAttribute(a.name, a.value.replace(/url\(#([A-Za-z0-9_-]+)\)/g, (m, id) => `url(#${id}${s})`));
    }
    walk(c);
  }); };
  walk(defs);
  svg.insertBefore(defs, svg.firstChild);
  svg.setAttribute('data-defs', suffix ? String(suffix) : '1');
  return defs;
}

// جریان‌های متحرک را «زیر قطعه‌ها ولی روی برد» می‌کشیم: مسیرهای flow از انتهای رشته‌ی فریم
// بیرون کشیده و درست بعد از گروه برد (sca-board) قرار می‌گیرند، تا از روی جسم قطعه و برچسب‌ها
// رد نشوند و در عین حال روی برد دیده شوند.
const scFlowBehind = (html) => {
  const re = /<path class="sca-flow sc-flowpath"[^>]*\/>/g;
  const found = html.match(re);
  if (!found) return html;
  const rest = html.replace(re, '');
  const mark = '</g>';
  const at = rest.indexOf(mark);
  if (at < 0) return found.join('') + rest;
  const cut = at + mark.length;
  return rest.slice(0, cut) + found.join('') + rest.slice(cut);
};
function scSVG(aria, frames, caps, top) {
  const n = frames.length;
  // گرادیان‌ها/فیلترهای مشترک فقط یک‌بار در هر سند چاپ می‌شوند: اولین صحنه‌ی صفحه آن‌ها را دارد و
  // بقیه به همان idها تکیه می‌کنند (۵.۵ کیلوبایت در هر صحنه صرفه‌جویی). اگر آن صحنه از سند برود،
  // fltMount تعریف‌ها را به صحنه‌ی بعدی منتقل می‌کند. در آزمون‌های Node (بدون document) همیشه چاپ می‌شوند.
  const defs = (typeof document === 'undefined' || !scDefsHas()) ? `${scDefs()}${SCA_DEFS}` : '';
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" width="320" height="200" class="fltscene" direction="ltr" style="unicode-bidi:isolate" role="img" aria-label="${aria}"${defs ? ' data-defs="1"' : ''}>
  ${defs}${scBack()}
  ${top || ''}
  ${frames.map((f, i) => `<g class="sc-fr" data-step="${i}">${scFlowBehind(f)}</g>`).join('\n  ')}
  <g class="sc-cap">${caps.map((c, i) => `<g class="sc-cap-i" data-step="${i}">
    <rect x="0" y="162" width="320" height="38" fill="url(#scaFoot)"/>
    <rect x="8" y="176" width="304" height="20" rx="10" fill="#0b111c" opacity=".92"/>
    <circle cx="305" cy="186" r="7.5" fill="url(#scaBar)"/>
    <text x="305" y="189.6" text-anchor="middle" font-size="8.6" font-weight="800" fill="#fff">${i + 1}</text>
    <text class="sc-captxt" x="158" y="186.6" text-anchor="middle" font-size="10.2" font-weight="700" fill="#e8eefc">${c}</text>
  </g>`).join('')}</g>
  ${scBar()}
</svg>`;
}

// ---------- صحنه‌ی ۱: اتصال‌کوتاه ----------
// نقشه‌ی صحنه‌ها: هلپرها این‌جا هستند و صحنه‌ها در فایل‌های تنبل (scenes-core1.js، scenes-core2.js،
// scenes4..31.js) با Object.assign(SCENES, ...) اضافه می‌شوند. short تا رسیدن آن‌ها جای خالی را پر می‌کند.
const SCENES = {};
// جای‌گزینِ «در حال بارگذاری» فقط وقتی به کار می‌آید که صحنه‌ی واقعی هنوز نرسیده باشد؛
// اگر در خود SCENES نشسته باشد، شرط «SCENES[key] موجود نیست» را همیشه نادرست می‌کند و
// صحنه‌ی short هرگز بارگذاری نمی‌شود.
const scPending = () => scSVG('در حال آماده‌سازی صحنه…', [''], ['در حال بارگذاری صحنه']);


// نام صحنه از روی شناسه‌ی درس (چون meter درس‌های جدید نام صحنه‌ی خودشان را دارد)
const SCENE_OF_FAULT = {
  'f-no-power': 'nopower', 'f-boot-loop': 'boot', 'f-usb': 'usb', 'f-backlight': 'backlight',
  'f-charge': 'charge', 'f-overheat': 'overheat', 'f-osc': 'osc', 'f-lcd': 'lcd',
  'f-ethernet': 'ethernet', 'f-firmware': 'firmware',
  'f-cold-joint': 'coldjoint', 'f-water-damage': 'corrosion', 'f-noise': 'noise', 'f-switch': 'switch',
  'f-spi-flash': 'spiflash', 'f-jtag': 'jtag', 'f-led-dead': 'ledstrip', 'f-pump': 'pump',
  'f-mosfet-burn': 'mosfet', 'f-decision': 'decision'
};

// انتخاب صحنه: اول از روی درس، بعد از روی meter، آخر short
const sceneOf = f => (f && SCENE_OF_FAULT[f.id]) || (f && f.meter) || 'short';
// بارگذاری تنبل صحنه‌ها: فایل‌های scenes*.js (جز scenes.js و scenes-art.js) فقط وقتی لازم شوند
// بارگذاری می‌شوند (وقتی درس باز شود)، نه در بار اول صفحه. نقشه‌ی فایل‌ها از فهرست اسکریپت‌های
// index.html خوانده می‌شود تا نام‌ها تکراری نشود.
// فهرست فایل‌های صحنه (همین‌جا، چون تگ‌های index.html برای سبک‌ماندن بار اول حذف شده‌اند)
// فهرست فایل‌های صحنه. چند فایل پایه (scenes3 برای scPin/scHint) همیشه باید پیش از ساخت
// صحنه‌ها بارگذاری شوند؛ بقیه فقط وقتی درسشان باز شود.
const SCENE_FILE = {
  short:'scenes-core1', fuse:'scenes-core1', diode:'scenes-core1', cap:'scenes-core1', sw:'scenes-core1',
  reg:'scenes-core1', chip:'scenes-core1', trace:'scenes-core1', solder:'scenes-core1',
  supply:'scenes-core1', boot:'scenes-core1', order:'scenes-core1', usb:'scenes-core1',
  backlight:'scenes-core1', charge:'scenes-core1', overheat:'scenes-core1', osc:'scenes-core1',
  lcd:'scenes-core1', ethernet:'scenes-core1', firmware:'scenes-core1', nopower:'scenes-core1',
  coldjoint:'scenes-core1', corrosion:'scenes-core1', noise:'scenes-core1', switch:'scenes-core1',
  spiflash:'scenes-core1', jtag:'scenes-core1', ledstrip:'scenes-core1', pump:'scenes-core1',
  mosfet:'scenes-core1', decision:'scenes-core2', mminro:'scenes-core2', mmvolt:'scenes-core2',
  mmohm:'scenes-core2', mmamp:'scenes-core2', mmprobe:'scenes-core2', scopeintro:'scenes-core2',
  scoperipple:'scenes-core2', scopeclock:'scenes-core2', scopepwm:'scenes-core2',
  rework:'scenes-core2', wick:'scenes-core2', prog:'scenes-core2', injection:'scenes-core2',
  rosin:'scenes-core2', esr:'scenes-core2', half:'scenes-core2', siginj:'scenes-core2',
  curr:'scenes-core2', water:'scenes-core2', cracked:'scenes-core2', surge:'scenes-core2',
  padlift:'scenes-core2', tempfix:'scenes-core2', modular:'scenes-core2', lcrcap:'scenes-core2',
  lcrind:'scenes-core2', testtran:'scenes-core2', testunknown:'scenes-core2', ecupwr:'scenes4',
  ecusen:'scenes4', ecucan:'scenes4', ecuout:'scenes4', ecuflash:'scenes4', weldigbt:'scenes12',
  welddrv:'scenes12', weldout:'scenes12', weldfb:'scenes4', wmpsu:'scenes5', wmrelay:'scenes5',
  wminv:'scenes5', wmsen:'scenes5', wmpanel:'scenes5', rfpsu:'scenes5', rfdef:'scenes5', rfcomp:'scenes5',
  rffan:'scenes5', rfdisp:'scenes5', acpsu:'scenes6', acsen:'scenes6', acfan:'scenes6', acrelay:'scenes6',
  accomm:'scenes6', acinv:'scenes6', acipm:'scenes6', acvalve:'scenes6', acdisp:'scenes6',
  ledpsu:'scenes7', ledrip:'scenes7', ledbar:'scenes7', ledcc:'scenes7', leddim:'scenes7', ledic:'scenes7',
  ledbuck:'scenes7', ledpfc:'scenes7', ledsolar:'scenes7', upspsu:'scenes8', upsbat:'scenes8',
  upsinv:'scenes8', upsic:'scenes8', upsrelay:'scenes8', invfet:'scenes8', invdrv:'scenes8',
  invlc:'scenes8', invsoft:'scenes8', evpsu:'scenes9', evcont:'scenes9', evcp:'scenes9', evpp:'scenes9',
  evmeter:'scenes9', obchv:'scenes9', obcigbt:'scenes9', obcdcdc:'scenes9', obccan:'scenes9',
  amppsu:'scenes10', ampic:'scenes10', amppre:'scenes10', ampprot:'scenes10', ampspk:'scenes10',
  ampsmps:'scenes10', ampbtl:'scenes10', ampclassd:'scenes10', pvpsu:'scenes11', pvmppt:'scenes11',
  pvigbt:'scenes11', pvrelay:'scenes11', pvcomm:'scenes11', pvbatt:'scenes11', pvstring:'scenes11',
  pvcool:'scenes11', weldpsu:'scenes12', weldcool:'scenes12', welddisp:'scenes12', weldhf:'scenes12',
  weldfeed:'scenes12', cncpsu:'scenes13', cnccomm:'scenes13', cncstep:'scenes13', cncen:'scenes13',
  cnclimit:'scenes13', cncspindle:'scenes13', cncdrv:'scenes13', medpsu:'scenes14', medecg:'scenes14',
  medspo2:'scenes14', mednibp:'scenes14', medvent:'scenes14', meddefib:'scenes14', medinfus:'scenes14',
  medesu:'scenes14', bmssense:'scenes15', bmsbal:'scenes15', bmsfet:'scenes15', bmsafe:'scenes15',
  bmscomm:'scenes15', bmsprech:'scenes15', bmsinsul:'scenes15', bmsinv:'scenes15', liftpsu:'scenes16',
  liftrelay:'scenes16', liftvfd:'scenes16', liftenc:'scenes16', liftbrake:'scenes16',
  liftdoor:'scenes16', liftlcd:'scenes16', liftmot:'scenes16', plcpwr:'scenes17', plcdi:'scenes17',
  plcdo:'scenes17', plcai:'scenes17', plccomm:'scenes17', plcmod:'scenes17', plcwdt:'scenes17',
  plchmi:'scenes17', labpsu:'scenes18', labdmm:'scenes18', labdso:'scenes18', labsig:'scenes18',
  lablcr:'scenes18', labchg:'scenes18', labcomm:'scenes18', labprobe:'scenes18', lgtpsu:'scenes19',
  lgttriac:'scenes19', lgtssr:'scenes19', lgtdmx:'scenes19', lgtaddr:'scenes19', lgtzero:'scenes19',
  lgtmos:'scenes19', lgtiso:'scenes19', cctvpsu:'scenes20', cctvhdd:'scenes20', cctvpoe:'scenes20',
  cctvhdmi:'scenes20', cctvnet:'scenes20', cctvboot:'scenes20', doorrelay:'scenes20',
  doorcard:'scenes20', essbms:'scenes21', esschg:'scenes21', essdcdc:'scenes21', essinv:'scenes21',
  esssense:'scenes21', essrelay:'scenes21', esscomm:'scenes21', essiso:'scenes21', lasertube:'scenes22',
  laserpsu:'scenes22', laserctrl:'scenes22', laserwater:'scenes22', laserair:'scenes22',
  lasersw:'scenes22', laserfw:'scenes22', lasersafe:'scenes22', rtdrv:'scenes23', rtpsu:'scenes23',
  rtusb:'scenes23', rtvfd:'scenes23', rtlimit:'scenes23', rtprobe:'scenes23', rtcool:'scenes23',
  rtestop:'scenes23', t3psu:'scenes24', t3hot:'scenes24', t3drv:'scenes24', t3fan:'scenes24',
  t3bed:'scenes24', t3limit:'scenes24', t3fw:'scenes24', t3safe:'scenes24', conhdmi:'scenes25',
  conbd:'scenes25', conheat:'scenes25', lapjack:'scenes25', lapbios:'scenes25', lapbga:'scenes25',
  conbat:'scenes25', audjack:'scenes26', audhum:'scenes26', auddist:'scenes26', audbt:'scenes26',
  audmic:'scenes26', audsw:'scenes26', iotpwr:'scenes27', iotrelay:'scenes27', iotwifi:'scenes27',
  iottouch:'scenes27', iotfw:'scenes27', iotled:'scenes27', srvpsu:'scenes28', srvfan:'scenes28',
  srvraid:'scenes28', srvram:'scenes28', srvbmc:'scenes28', srvnet:'scenes28', srvdisk:'scenes28',
  srvups:'scenes28', admprn:'scenes28', admton:'scenes28', admfus:'scenes28', admmot:'scenes28',
  admppnl:'scenes28', admnet:'scenes28', admscn:'scenes28', admfw:'scenes28', evctrl:'scenes28',
  evhall:'scenes28', evthr:'scenes28', evbrk:'scenes28', evdcdc:'scenes28', evchg:'scenes28',
  evbms:'scenes28', evinst:'scenes28', esppsu:'scenes29', espboot:'scenes29', espwifi:'scenes29',
  espgpio:'scenes29', espadc:'scenes29', espusb:'scenes29', espflash:'scenes29', pdupwr:'scenes29',
  pdurelay:'scenes29', pdumeter:'scenes29', pdunet:'scenes29', pdusurge:'scenes29', pduats:'scenes29',
  pdufuse:'scenes29', pdufan:'scenes29', confan:'scenes30', conpwr:'scenes30', conusb:'scenes30',
  conwifi:'scenes30', conbt:'scenes30', connand:'scenes30', conlens:'scenes30', conjoy:'scenes30',
  conthrm:'scenes30', conbatt:'scenes30', conchg:'scenes30', confw:'scenes30', consldr:'scenes30',
  tvsig:'scenes31', tvpnl:'scenes31', tvtcon:'scenes31', tvsnd:'scenes31', tvvman:'scenes31',
  tvhdmi:'scenes31', tvusb:'scenes31', tvir:'scenes31', tvstby:'scenes31', tvlamp:'scenes31',
  pbpsu:'scenes32', pbchg:'scenes32', pbboost:'scenes32', pbusb:'scenes32', pbled:'scenes32', pbbat:'scenes32', rtmainpsu:'scenes32', rtwifi:'scenes32', rtwan:'scenes32', rtlan:'scenes32', rtfw:'scenes32', rtusbport:'scenes32', tabpwr:'scenes32', tabchg:'scenes32', tabtouch:'scenes32', tablcd:'scenes32', tabwifi:'scenes32', gpunp:'scenes32', gpuart:'scenes32', gpufan:'scenes32', gpuhdmi:'scenes32', gpuvrm:'scenes32', gpusld:'scenes32', gpubios:'scenes32', gpupwr:'scenes32', kitmwnp:'scenes33', kitmwheat:'scenes33', kitmwdoor:'scenes33', kitmwturn:'scenes33', kitmwkey:'scenes33', kitmwhv:'scenes33', kitdwnp:'scenes33', kitdwpump:'scenes33', kitdwfill:'scenes33', kitdwheat:'scenes33', kitdwdrain:'scenes33', kitdwsens:'scenes33', kithoodfan:'scenes33', kithoodlight:'scenes33', kithoodspeed:'scenes33', kithoodkey:'scenes33', kithoodmotor:'scenes33', kitmixnp:'scenes33', kitmixmotor:'scenes33', kitmixswitch:'scenes33', kitmixblade:'scenes33', kitmixspeed:'scenes33', kitkettlenp:'scenes33', kitkettleheat:'scenes33', kitkettlethermo:'scenes33', kitkettleswitch:'scenes33', kitkettlescale:'scenes33', kitironheat:'scenes33', kitironthermo:'scenes33', kitironsteam:'scenes33', kitirontemp:'scenes33', kitvacnp:'scenes33', kitvacmotor:'scenes33', kitvacbrush:'scenes33', kitvacbatt:'scenes33', kitcoffeenp:'scenes33', kitcoffeepump:'scenes33', kitcoffeeheat:'scenes33', kitcoffeegrind:'scenes33', kittoastnp:'scenes33', kittoastheat:'scenes33', kittoasttimer:'scenes33', kitfanmotor:'scenes33', kitfanspeed:'scenes33', kitfankey:'scenes33', kitfancap:'scenes33', kitovenheat:'scenes33', kitoventhermo:'scenes33', kitovendoor:'scenes33', kitriceheat:'scenes33', kitricesens:'scenes33', kitricelid:'scenes33', kitfryerheat:'scenes33', kitfryerfan:'scenes33', kitfryernp:'scenes33', kitbreadheat:'scenes33', kitbreadmotor:'scenes33', kitpurifpump:'scenes33', kitpurifvalve:'scenes33', kitpurifsens:'scenes33', kitblendermotor:'scenes33', kitblenderspeed:'scenes33', kitblendercoupler:'scenes33', kitjuicermotor:'scenes33', kitjuicernp:'scenes33', kitgrillheat:'scenes33', kitgrillthermo:'scenes33', kitsteampsu:'scenes33', kitsteamheat:'scenes33', kitsteampump:'scenes33', kitinductcoil:'scenes33', kitinductfan:'scenes33', kitinductigbt:'scenes33', kitinductthermo:'scenes33', kitceramicring:'scenes33', kitceramicrelay:'scenes33', kitceramicsens:'scenes33', kitgaragepsu:'scenes33', kitgaragemotor:'scenes33', kitgaragelimit:'scenes33', kitgarageremote:'scenes33', kitcurtainmotor:'scenes33', kitcurtainlimit:'scenes33', kitcurtainpsu:'scenes33', kitlockpsu:'scenes33', kitlockmotor:'scenes33', kitlockkeypad:'scenes33', kitlocksens:'scenes33', kitrobotpsu:'scenes33', kitrobotmotor:'scenes33', kitrobotsens:'scenes33', kitrobotcharge:'scenes33', kitheaterpsu:'scenes33', kitheaterelem:'scenes33', kitheaterthermo:'scenes33', kitheaterfan:'scenes33', camnp:'scenes34', campoe:'scenes34', camir:'scenes34', camdn:'scenes34', camlens:'scenes34', camfocus:'scenes34', camip:'scenes34', camrtsp:'scenes34', camwater:'scenes34', camlan:'scenes34', camaudio:'scenes34', camptz:'scenes34', nvrpsu:'scenes34', nvrhdd:'scenes34', nvrsig:'scenes34', nvrlan:'scenes34', nvrfc:'scenes34', nvrusb:'scenes34', nvrfan:'scenes34', nvrtm:'scenes34', lapnopwr:'scenes35', lapbsod:'scenes35', lapfan:'scenes35', laphdd:'scenes35', lapscreen:'scenes35', lapthermal:'scenes35', lapusb:'scenes35', lapwifi:'scenes35', lapaudio:'scenes35', phnopwr:'scenes35', phchg:'scenes35', phlcd:'scenes35',
  psu5vsb:'scenes36', psuripple:'scenes36', psucap:'scenes36', mbcap:'scenes36', mbvbat:'scenes36', mbfan:'scenes36', mbusb:'scenes36', mbnvme:'scenes36', mbfp:'scenes36', woldfuse:'scenes36', wolddiode:'scenes36', upsrly:'scenes36', upsfuse:'scenes36', espbrown:'scenes36', espuart:'scenes36', audiopre:'scenes36', audiopot:'scenes36', plcdig:'scenes36',
  tabbl:'scenes37', tabtic:'scenes37', tabghost:'scenes37', tabdig:'scenes37', tabtcon:'scenes37', tabbic:'scenes37', tabotg:'scenes37', tabaudio:'scenes37', tabcam:'scenes37', tabant:'scenes37',
  ecuimm:'scenes38', ecuinj:'scenes38', ecuign:'scenes38', ecucanw:'scenes38', ecu5v:'scenes38', ecucrk:'scenes38', ecutps:'scenes38', ecumaf:'scenes38', eculam:'scenes38', ecutmp:'scenes38',
  mb24pin:'scenes39', mb8pin:'scenes39', mbrtc:'scenes39', mbaud:'scenes39', mblan:'scenes39', mbio:'scenes39', mbbios:'scenes39', mbfuse:'scenes39', mbcable:'scenes39', mbstand:'scenes39',
  plcsafe:'scenes40', plcsens:'scenes40', plcma:'scenes40', plcrtd:'scenes40', plcrun:'scenes40', plcexp:'scenes40', plcenc:'scenes40', plc485:'scenes40', plcrelay:'scenes40', plceth:'scenes40',
  plcvfd:'scenes41', plcstep:'scenes41', plcpid:'scenes41', plcdiag:'scenes41', plccj:'scenes41', plcsoft:'scenes41', plcservo:'scenes41', plcmbtcp:'scenes41', plcload:'scenes41', plcshield:'scenes41',
  pcnoboot:'scenes42', pcheat:'scenes42', pcnoimg:'scenes42', pcusb3:'scenes42', pccmos:'scenes42', pcpsu:'scenes42', pchdd:'scenes42', pcramslot:'scenes42', pcgpufan:'scenes42', pcaudio:'scenes42', phchgic:'scenes42', phlcdfl:'scenes42', phpwrkey:'scenes42', phspk:'scenes42', phcam:'scenes42', phemmc:'scenes42', phsim:'scenes42', phwifi:'scenes42', phbl:'scenes42', phport:'scenes42', swpoe:'scenes42', swloop:'scenes42', swuplink:'scenes42', swseg:'scenes42', swconsole:'scenes42', swpsu:'scenes42', swopt:'scenes42', swmac:'scenes42', swmgmt:'scenes42', swfw:'scenes42', mkboot:'scenes42', mklic:'scenes42', mkmgmt:'scenes42', mkbband:'scenes42', mkbrdg:'scenes42', mkfwl:'scenes42', mkdhcp:'scenes42', mkwireless:'scenes42', mkportal:'scenes42', mkbkup:'scenes42',
  indnp:'scenes43', indtrim:'scenes43', indfuse:'scenes43', inddok:'scenes43', indpar:'scenes43', indred:'scenes43', indrail:'scenes43', indrcd:'scenes43', indmcb:'scenes43', indct:'scenes43',
  mknat:'scenes44', mkpfwd:'scenes44', mkchain:'scenes44', mkconn:'scenes44', mklog:'scenes44', mkvpn:'scenes44', mkroute:'scenes44', mkqos:'scenes44', mkupg:'scenes44', mkmon:'scenes44',
  upsafe:'scenes45', upshvc:'scenes45', upsbsafe:'scenes45', upsearth:'scenes45', upsshort:'scenes45', upshot:'scenes45', upssine:'scenes45', upschgrel:'scenes45', upslog:'scenes45',
  // صحنه‌های بخش ۵۳ (تعمیرگاه پیشرفته) در scenes46.js
  adpnp:'scenes48', adpcap:'scenes48', adpmos:'scenes48', adpdio:'scenes48', adpfb:'scenes48', adpcab:'scenes48', adcusb:'scenes48', adppr:'scenes48', adpth:'scenes48', pdneg:'scenes46', pbprot:'scenes47', pbbst:'scenes47', pbchgic:'scenes47', pbcell:'scenes47', mtrhbr:'scenes47', mtrfly:'scenes47', mtrsen:'scenes47', mtrenc:'scenes47', pdbus:'scenes46', pdbus2:'scenes46', bucksw:'scenes46', bucksw2:'scenes46',
  watclean:'scenes46', watclean2:'scenes46', solarchg:'scenes46', thermcam:'scenes46',
  weldfb:'scenes4', weldigbt4:'scenes4', welddrv4:'scenes4', weldout4:'scenes4', pbusb47:'scenes47',
  // صحنه‌های بخش ۵۶ (اینترنت اشیا) در scenes49.js
  iotsen:'scenes49', iotrl:'scenes49', iotwf:'scenes49', iotbrown:'scenes49', iotadc:'scenes49', iotmqtt:'scenes49', iotpi:'scenes49', iotota:'scenes49',
  // صحنه‌های بخش ۵۷ (پروژه‌های IoT: سنسور محیطی و ورودی لمسی) در scenes50.js
  iotgas:'scenes50', iotair:'scenes50', iotstrip:'scenes50', iotrain:'scenes50', iotlamp:'scenes50', iotflow:'scenes50', iotsms:'scenes50', iotfp:'scenes50', iotpulse:'scenes50',
  // صحنه‌های بخش ۵۸ (پروژه‌های ۱ تا ۱۳ اینترنت اشیا) در scenes51.js
  iotdash:'scenes51', iotswitch:'scenes51', iotpir:'scenes51', iotplant:'scenes51', iotrfid:'scenes51', iotpark:'scenes51',
  iotweather:'scenes51', iotcam:'scenes51', iotcamstream:'scenes51', iotlora:'scenes51', iotenergy:'scenes51', iotweb:'scenes51', iotnodered:'scenes51',
  // صحنه‌های بخش ۵۸ (رله‌ی چهار کاناله و لینک ESP-NOW) در scenes52.js
  iotrelay4:'scenes52', iotnow:'scenes52',
  // صحنه‌های بخش ۵۹ (LCD I2C، سطح مخزن، شیر برقی، مگنت درب) در scenes53.js
  iotlcd:'scenes53', iottank:'scenes53', iotvalve:'scenes53', iotdoor:'scenes53', iotmeter:'scenes53', iotparcel:'scenes53',

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)

  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)
  // IOT_EXTRA_SCENES_BEGIN
  iotbme680:'scenes54', iotveml:'scenes54', iotsgp30:'scenes54', iotsc07:'scenes54', iotttds:'scenes54', iotph:'scenes54', iotsound:'scenes54', iottof:'scenes54', iotgps:'scenes54', iotrtc:'scenes54', ioteink:'scenes54', iotpzem:'scenes54', iotleak:'scenes54', iotld2410:'scenes54', iotvib:'scenes54', iotina219:'scenes55', iotmatrix:'scenes55', iotrfiduart:'scenes55', iotservo:'scenes55', iotstepper:'scenes55', iotkeypad:'scenes55', iotscale:'scenes55', iotads1232:'scenes55', iotjsn:'scenes55', iotsct013:'scenes55', iotrainbucket:'scenes55', iotanemo:'scenes55', iotuv:'scenes55', iotmlx:'scenes55', iotmhz19:'scenes55', iotpipan:'scenes56', iotpimotion:'scenes56', iotpibutton:'scenes56', iotpicoweb:'scenes56', iotpicomqtt:'scenes56', iotpicoclock:'scenes56', iotpicorelay:'scenes56', iotpicopir:'scenes56', iotpicoultra:'scenes56', iotpicosd:'scenes56', iotpicorfid:'scenes56', iotunolcd:'scenes56', iotunodht:'scenes56', iotunoultra:'scenes56', iotunopir:'scenes56', iotunosoil:'scenes57', iotunoir:'scenes57', iotunostep:'scenes57', iotunorgb:'scenes57', iotunoservo:'scenes57', iotunoclk:'scenes57', iotunomq2:'scenes57', iotunoldr:'scenes57', iotunowater:'scenes57', iotunolm35:'scenes57', iotmegaarm:'scenes57', iotmegaultra:'scenes57', iotmegacalc:'scenes57', iotmegarelay:'scenes57', iot8266web:'scenes57', iot8266mqtt:'scenes58', iot8266timer:'scenes58', iot8266tg:'scenes58', iot8266servo:'scenes58', iot8266scan:'scenes58', iot8266sonoff:'scenes58', iotunoeeprom:'scenes58', iotttouchlamp:'scenes58', iotencoder:'scenes58', iotpicowater:'scenes58', iotrc522:'scenes58', iotcamphoto:'scenes58', iotbmp280:'scenes58', iotpzem3:'scenes58', iotthermo:'scenes58', iotlasergate:'scenes59', iotecg:'scenes59', iotleveltank:'scenes59', iotblebeacon:'scenes59', iotbinclock:'scenes59', iotburglar:'scenes59', iotlogsd:'scenes59', iot8266weather:'scenes59', iot8266bot:'scenes59', iot8266mqttdash:'scenes59', iotpihole:'scenes59', iotwgvpn:'scenes59', iotpicowx:'scenes59', iotpicoservo:'scenes59', iotpicomoist:'scenes59', iotds3231web:'scenes60', iotccs811:'scenes60', iotmpufall:'scenes60', iotmax30102:'scenes60', iotyfs201:'scenes60', iotina226:'scenes60', iotsdlog:'scenes60', iotirac:'scenes60', iotvl53l0x:'scenes60', iotrelaysched:'scenes60', iotfanpwm:'scenes60', iotrf433gw:'scenes60', iotneoclock:'scenes60', iotbedmat:'scenes60', iotsim800:'scenes60', iotuvc:'scenes61', iotsolartrack:'scenes61', iotgasmq4:'scenes61', iotr307:'scenes61', iotparking:'scenes61', iotpzem004x:'scenes61', iotsct013x:'scenes61', iotfloattankx:'scenes61', iotrfidcountx:'scenes61', iotdoorsensorx:'scenes61', iotrainpumpx:'scenes61', iotirrigschedx:'scenes61', iotgreenhousex:'scenes61', iotco2windowx:'scenes61', iothivescalex:'scenes61', iotcamtrapx:'scenes62', iotgatebarrierx:'scenes62', iotpms5003x:'scenes62', iotnoisemonx:'scenes62', iotalarmsysx:'scenes62', iotpoolphx:'scenes62', iotsolarlogx:'scenes62', iotdripvalvex:'scenes62', iotfridgetempx:'scenes62', iotplantcarex:'scenes62',
  // IOT_EXTRA_SCENES_END
  // صحنه‌های این ۲۳ درس در scenes3.js ثبت می‌شوند (فایل همیشه در index.html بار می‌شود؛ نگاشت‌شان هم اینجاست
  // تا بارگذاری تنبل دنبال فایل ناموجود نرود و صحنه‌ی درس بدون هشدار نمایش داده شود)
  mbpower:'scenes3', mbvrm:'scenes3', mb12v:'scenes3', mbram:'scenes3', mbpost:'scenes3', mbpcie:'scenes3', lapchg:'scenes3', lapkb:'scenes3', lapbl:'scenes3', phwater:'scenes3', phnand:'scenes3', phtouch:'scenes3', phsignal:'scenes3', tvpsu:'scenes3', tvbl:'scenes3', inverter:'scenes3', psuatx:'scenes3', psuout:'scenes3', smpsfb:'scenes3', indload:'scenes3', arduino:'scenes3', motordrv:'scenes3', plcio:'scenes3'
};

// فهرست فایل‌های صحنه (برای پیش‌بارگذاری آفلاین/گروهی؛ بارگذاری واقعی تک‌فایلی است)
const SCENE_FILES = (() => {
  const out = [];
  out.push('js/scenes-core1.js', 'js/scenes-core2.js');
  for (let i = 4; i <= 62; i++) out.push('js/scenes' + i + '.js');
  return out;
})();
// بارگذاری تنبل «تک‌فایلی»: هر کلید صحنه فقط فایل خودش را می‌گیرد (SCENE_FILE)، نه هر ۳۰ فایل را.
// کش و تلاش دوباره پس از خطا در loadScriptOnce (public/js/esc.js) است؛ چند کلید هم‌زمان در یک فایل
// با یک درخواست می‌آیند.
function loadSceneFile(file) {
  if (!file) return Promise.resolve();
  return loadScriptOnce('scene:' + file, '/js/' + file + '.js');
}
// سازگاری: کدهای قدیمی‌تر که همه‌ی صحنه‌ها را یکجا می‌خواستند
function loadSceneFiles() {
  return Promise.all(SCENE_FILES.map(f => loadSceneFile(f.replace(/^js\//, '').replace(/\.js$/, ''))));
}
const fltScene = kind => (SCENES[kind] || scPending)();

// نوار پیشرفت رنگی داخل صحنه: مسیر خالی، بخش پرشده و برچسب درصد (۳۲۰ واحد عرض صحنه)
function fltStepBar(el, i, total) {
  if (!el) return;
  const bar = el.querySelector('.sc-pbar');
  if (!bar) return;
  const t = Math.max(1, total || 1);
  const k = Math.max(0, Math.min(1, (i + 1) / t));
  const w = Math.round(292 * k);
  const fill = bar.querySelector('.sc-pfill');
  const pct = bar.querySelector('.sc-ppct');
  if (fill) fill.setAttribute('width', String(w));
  if (pct) pct.textContent = Math.round(k * 100) + '%';
  bar.setAttribute('data-step', String(i + 1));
  bar.setAttribute('data-total', String(t));
  const dots = bar.querySelectorAll('.sc-pdot');
  dots.forEach((d, j) => d.classList.toggle('sc-pdot-on', j <= i));
}

// ---------- هم‌زمان‌کردن صحنه با گام درس ----------
// هر صحنه پنج فریم دارد (data-step). فریم گام جاری روشن و پررنگ است و بقیه‌ی
// فریم‌ها محو و کم‌رنگ پشت آن می‌مانند؛ برچسب گام هم فقط برای فریم جاری دیده می‌شود.
function fltStepScene(el, key, i) {
  if (!el) return;
  el.querySelectorAll('.sc-fr').forEach(f => {
    const on = Number(f.getAttribute('data-step')) === Number(i);
    f.classList.toggle('sc-on', on);
    f.classList.toggle('sc-off', !on);
  });
  el.querySelectorAll('.sc-cap-i').forEach(c => {
    c.classList.toggle('sc-on', Number(c.getAttribute('data-step')) === Number(i));
  });
  el.setAttribute('data-step', String(i));
}

// شناسه‌ی یکتا برای صحنه: گرادیان‌ها و فیلترها id مشترک دارند و اگر دو صحنه در یک صفحه باشند
// باید پسوند یکتا بگیرند تا مرجع url(#...) به گرادیان صحنه‌ی دیگر اشاره نکند.
let __scSeq = 0;
function fltSceneFor(f) {
  const n = ++__scSeq;
  return fltScene(sceneOf(f)).replace(/id="(sc[A-Za-z]+)"/g, `id="$1-${n}"`).replace(/url\(#(sc[A-Za-z]+)\)/g, `url(#$1-${n})`);
}

// صحنه‌ی درس را در ظرفش می‌نشاند. تعریف‌های گرادیان/فیلتر یک‌بار در سند هستند؛ اگر ظرف صحنه‌ی
// قبلی (که تعریف‌ها را داشته) از سند بیرون رفته باشد، تعریف‌ها به صحنه‌ی تازه منتقل می‌شوند.
function fltMount(host, f) {
  if (!host) return null;
  const key = sceneOf(f);
  const put = () => {
    host.innerHTML = fltSceneFor(f);
    const svg = host.querySelector('.fltscene');
    if (svg && !scDefsHas()) scDefsAttach(svg, ++__scSeq);
    // صحنه پس از رسیدن فایل‌های تنبل: به درس خبر بده تا گام جاری را روی صحنه اعمال کند
    if (typeof window.__fltSceneReady === 'function') { try { window.__fltSceneReady(host, f); } catch { /* بی‌اثر */ } }
    return svg;
  };
  if (!SCENES[key] && SCENE_FILE[key]) {
    // فقط فایل همین صحنه گرفته می‌شود (نه هر ۳۰ فایل)؛ بعد نشاندن، بدون قفل‌شدن صفحه
    loadSceneFile(SCENE_FILE[key]).then(() => { if (document.body.contains(host)) put(); });
    return host.querySelector('.fltscene');
  }
  return put();
}

// تصویر موضوعی کارت‌های فهرست: به‌جای مربع گرادیانی، یک نماد درشت و رنگی که موضوع
// درس را نشان می‌دهد (بر اساس دسته‌ی درس: مبانی، تغذیه، سیگنال، بورد، ابزار، تعمیرات).
// هر کارت ۲ نماد ندارد؛ فقط ۵-۶ تگ و ≈۷۰۰ بایت است، پس فهرست ۳۳۷ درسی سبک می‌ماند.
const THUMB_HUE = { core: 210, power: 30, signal: 268, board: 148, tools: 195, repair: 12, other: 232 };
// آیکون موضوعی هر دسته. هر کدام فقط ۱ تا ۳ path است تا کارت‌ها سبک بمانند.
const THUMB_ICON = {
  core: '<path d="M96 148 h46 v20 h-46 z M128 60 h84 v44 h-84 z" fill="#f4c15d"/><path d="M150 100 v-22 M160 100 v-22 M170 100 v-22 M196 82 h22" stroke="#7fd7ff" stroke-width="7" stroke-linecap="round"/>',
  power: '<rect x="120" y="58" width="80" height="46" rx="8" fill="#2b6cb0"/><path d="M90 81 h30 M200 81 h30 M96 132 h128 M118 132 v28 M146 132 v28 M174 132 v28 M202 132 v28" stroke="#7fd7ff" stroke-width="7" stroke-linecap="round"/>',
  signal: '<rect x="112" y="64" width="96" height="76" rx="10" fill="#2b6cb0"/><path d="M130 64 v-14 M160 64 v-14 M190 64 v-14 M130 140 v14 M160 140 v14 M190 140 v14 M132 104 l16 -22 14 18 12 -26 14 30 12 -14 12 14" stroke="#7fd7ff" stroke-width="6" stroke-linecap="round"/>',
  board: '<rect x="78" y="56" width="164" height="96" rx="12" fill="#1d5c3f"/><path d="M104 80 h52 v34 h-52 z M178 74 h38 v22 h-38 z" stroke="#f4c15d" stroke-width="6"/>',
  tools: '<rect x="96" y="52" width="128" height="112" rx="14" fill="#1b2436"/><path d="M112 72 h96 v36 h-96 z M126 96 h20 l10 -14 10 20 10 -12 12 12" stroke="#7fd7ff" stroke-width="6" stroke-linecap="round"/>',
  repair: '<path d="M120 62 l24 24 -14 14 -24 -24 z M196 66 l26 26 12 -12 -26 -26 z" fill="#f4c15d"/><path d="M130 100 l54 54 14 -14 -54 -54 z" stroke="#9fb2d4" stroke-width="8" stroke-linecap="round"/>',
  other: '<path d="M96 70 a34 34 0 0 1 68 0 v70 a22 22 0 0 1 -44 0 z" fill="#2b6cb0"/><path d="M130 108 h34 M198 84 h34 v56 h-34 z" stroke="#7fd7ff" stroke-width="6" stroke-linecap="round"/>',
  // ایمنی کار (درس‌های بخش ۵۲ و درس‌های مشابه): سپر با علامت هشدار
  safety: '<path d="M160 42 l74 28 v52 c0 42 -32 68 -74 84 -42 -16 -74 -42 -74 -84 V70 z" fill="#1b2436" stroke="#ffd23f" stroke-width="7"/><path d="M160 92 v34" stroke="#ffd23f" stroke-width="12" stroke-linecap="round"/><circle cx="160" cy="152" r="8" fill="#ffd23f"/>',
  // باتری و اینورتر (یو‌پی‌اس، اینورتر باتری، شارژر)
  battery: '<rect x="104" y="64" width="104" height="84" rx="12" fill="#1b2436" stroke="#34c97a" stroke-width="7"/><rect x="140" y="50" width="32" height="14" rx="5" fill="#34c97a"/><path d="M172 84 l-26 34 h20 l-10 30 34 -44 h-20 z" fill="#ffd23f"/>'
};
// نشان موضوعی روی کارت درس: درس‌های ایمنی سپر و درس‌های باتری/اینورتر آیکون باتری می‌گیرند.
// روی خودِ `meter` تصمیم می‌گیریم (نه روی عنوان فارسی) تا با تغییر متن، تصویر هم عوض نشود.
const THUMB_METER_ART = [
  [/^(upsafe|upshvc|upsbsafe|upsearth|upsshort|upshot|upssine|upslog|safe)/, 'safety'],
  [/^(ups|inv|batt|obc|ev|pv|ess|bms)/, 'battery']
];
const thumbKind = f => {
  const m = String((f && f.meter) || '');
  for (const [re, kind] of THUMB_METER_ART) if (re.test(m)) return kind;
  return null;
};
function fltSceneThumb(f) {
  const n = ++__scSeq;
  const cat = (typeof catOfFault === 'function' ? catOfFault(f) : null) || { id: 'other', icon: '', t: '' };
  const kind = thumbKind(f);
  const hue = kind === 'safety' ? 44 : (kind === 'battery' ? 165 : (THUMB_HUE[cat.id] || 232));
  const art = THUMB_ICON[kind] || THUMB_ICON[cat.id] || THUMB_ICON.other;
  return `<svg viewBox="0 0 320 200" width="320" height="200" preserveAspectRatio="xMidYMid slice" class="fltscene fltthumb" direction="ltr" aria-hidden="true">
    <defs><linearGradient id="scThumb-${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 62% 44%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360} 66% 24%)"/></linearGradient></defs>
    <rect width="320" height="200" rx="14" fill="url(#scThumb-${n})"/>
    <g transform="translate(40 18) scale(0.78)">${art}</g>
  </svg>`;
}
