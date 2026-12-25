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
    PARTS.loading = fetch('/api/parts').then(r => r.ok ? r.json() : []).then(a => {
      PARTS.list = Array.isArray(a) ? a : [];
      PARTS.loading = null;
      return PARTS.list;
    }).catch(() => { PARTS.loading = null; return []; });
  }
  return PARTS.loading;
}

const partsCatName = c => (PCAT.find(x => x.id === c) || { t: c }).t;
const partsCatIcon = c => (PCAT.find(x => x.id === c) || { icon: '🔧' }).icon;
// کد دیتاشیت: 25 + شماره‌ی قطعه در فهرست، مثلاً 250007
const partDS = p => '25' + String(PARTS.list ? PARTS.list.indexOf(p) + 1 : 0).padStart(4, '0');

// تصویر متحرک (SVG) هر قطعه — برای آموزش بامزه
function partArt(p) {
  const c = p.cat;
  if (c === 'r') return `<svg viewBox="0 0 120 80" class="partart"><rect x="26" y="26" width="68" height="28" rx="6" fill="#d9c8a8" stroke="#8a7350" stroke-width="3"/><rect x="34" y="26" width="10" height="28" fill="#a58a5f"/><rect x="76" y="26" width="10" height="28" fill="#a58a5f"/><path d="M8 40h18M94 40h18" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><text x="60" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="#5c4a2e">472</text></svg>`;
  if (c === 'k') return `<svg viewBox="0 0 120 80" class="partart"><rect x="18" y="22" width="84" height="36" rx="6" fill="#e6c34a" stroke="#a4862a" stroke-width="3"/><rect x="18" y="22" width="16" height="36" fill="#b79a3a"/><path d="M6 40h12M102 40h12" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><text x="60" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="#6b5410">10µF</text></svg>`;
  if (c === 'l') return `<svg viewBox="0 0 120 80" class="partart"><path d="M10 40h18M92 40h18" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><g fill="#a08a5e" stroke="#7a6740" stroke-width="2.5"><ellipse cx="36" cy="40" rx="11" ry="17"/><ellipse cx="60" cy="40" rx="11" ry="17"/><ellipse cx="84" cy="40" rx="11" ry="17"/></g></svg>`;
  if (c === 'd') return `<svg viewBox="0 0 120 80" class="partart"><path d="M8 40h26M86 40h26" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/><path d="M34 22l30 18-30 18z" fill="#3d4a63"/><path d="M64 22v36" stroke="#3d4a63" stroke-width="5"/><path d="M92 40h10" stroke="#3d4a63" stroke-width="5"/></svg>`;
  if (c === 't') return `<svg viewBox="0 0 120 80" class="partart"><rect x="26" y="30" width="34" height="30" rx="5" fill="#4a4f5c"/><rect x="60" y="36" width="34" height="22" rx="4" fill="#6b7280"/><path d="M40 22v8M60 40h16" stroke="#8b93a3" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="47" r="4" fill="#ffd23f"/></svg>`;
  if (c === 'q') return `<svg viewBox="0 0 120 80" class="partart"><rect x="30" y="24" width="60" height="32" rx="8" fill="#cfd6e4" stroke="#8b96ad" stroke-width="3"/><path d="M24 40h6M90 40h6" stroke="#7d8ba1" stroke-width="5"/><g class="qwave" stroke="#4361ee" stroke-width="3" fill="none"><path d="M42 40q6-12 12 0t12 0t12 0"/></g></svg>`;
  if (c === 'm' || c === 'b') return `<svg viewBox="0 0 120 80" class="partart"><rect x="18" y="22" width="84" height="36" rx="7" fill="#5f6b7d" stroke="#3d4a63" stroke-width="3"/><g fill="#ffd23f">${[30, 44, 58, 72, 86].map(x => `<rect x="${x}" y="30" width="8" height="8" rx="2"/>`).join('')}</g><g fill="#8b93a3">${[30, 44, 58, 72, 86].map(x => `<rect x="${x}" y="44" width="8" height="8" rx="2"/>`).join('')}</g></svg>`;
  if (c === 'u') return `<svg viewBox="0 0 120 80" class="partart"><rect x="24" y="18" width="72" height="44" rx="6" fill="#232b3d" stroke="#0e1424" stroke-width="3"/><g stroke="#9aa7b2" stroke-width="3" stroke-linecap="round">${[34, 48, 62, 76, 90].map(x => `<path d="M${x} 62v8M${x} 18V10"/>`).join('')}</g><circle cx="60" cy="40" r="9" fill="#4361ee" class="uchip"/><text x="60" y="44" text-anchor="middle" font-size="9" fill="#fff">IC</text></svg>`;
  if (c === 'f') return `<svg viewBox="0 0 120 80" class="partart"><rect x="26" y="30" width="68" height="20" rx="4" fill="#e9eef8" stroke="#9aa7b2" stroke-width="3"/><path d="M40 30v20M60 30v20M80 30v20" stroke="#c3cbd8" stroke-width="2"/><path d="M12 40h14M94 40h14" stroke="#7d8ba1" stroke-width="6" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 120 80" class="partart"><rect x="30" y="22" width="60" height="36" rx="8" fill="#8b93a3"/></svg>`;
}

// ---------- صفحه‌ی فهرست قطعات ----------
async function partsPage() {
  app.innerHTML = skeleton(6);
  const list = await partsLoad();
  if (!list.length) return (app.innerHTML = '<h1>🔩 قطعات الکترونیکی</h1><div class="empty">فهرست قطعات بارگذاری نشد. اتصال اینترنت یا سرور را بررسی کنید.</div>');
  setTitle('قطعات الکترونیکی');
  const F = PARTS.F;
  app.innerHTML = `<h1>🔩 قطعات الکترونیکی</h1>
  <p class="lead">${list.length} قطعه‌ی واقعی از بردهای موبایل، کامپیوتر، بردهای شبکه و کانورترها؛ با آموزش متحرک، پایه‌ها، جایگزین‌ها و دیتاشیت.</p>
  <div class="pbar"><input id="pq" class="search" type="search" placeholder="نام قطعه، کد روی برد یا کاربرد…" aria-label="جستجوی قطعه" autocomplete="off" value="${esc(F.q)}">
  <button class="copy" id="prnd" title="یک قطعه‌ی تصادفی">🎲 تصادفی</button></div>
  <div class="chipbar" role="group" aria-label="دسته‌بندی">${PCAT.map(c => `<button class="cchip" data-pc="${c.id}">${c.icon} ${esc(c.t)} <small>${c.id === 'all' ? list.length : list.filter(p => p.cat === c.id).length}</small></button>`).join('')}</div>
  <div class="chipbar pb2" role="group" aria-label="نوع برد">${PBOARDS.map(b => `<button class="cchip" data-pb="${b.id}">${b.icon} ${esc(b.t)}</button>`).join('')}</div>
  <p class="muted" id="pcount" role="status"></p>
  <div class="pgrid" id="pgrid"></div>`;

  const grid = document.getElementById('pgrid'), cnt = document.getElementById('pcount');
  const draw = () => {
    const q = F.q.trim();
    let out = q ? searchParts(list, q) : list.slice();
    if (F.cat !== 'all') out = out.filter(p => p.cat === F.cat);
    if (F.board !== 'all') out = out.filter(p => p.board.includes(F.board) || p.board.includes('همه'));
    app.querySelectorAll('[data-pc]').forEach(b => b.classList.toggle('on', b.dataset.pc === F.cat));
    app.querySelectorAll('[data-pb]').forEach(b => b.classList.toggle('on', b.dataset.pb === F.board));
    cnt.textContent = q ? `${out.length} قطعه برای «${q}»` : (out.length === list.length ? '' : `${out.length} قطعه`);
    const shown = window.__pSliced ? out.slice(0, 40) : out;
    grid.innerHTML = out.length ? shown.map(p => `<a class="pcard" href="#/parts/${encodeURIComponent(p.en)}">
      <span class="part-art">${partArt(p)}</span>
      <span class="pbody"><b>${esc(p.fa)}</b><small dir="ltr">${esc(p.en)}</small>
      <em>${partsCatIcon(p.cat)} ${esc(partsCatName(p.cat))} · ${esc(p.pack)}</em>
      <span class="pchips">${[...new Set(p.board)].slice(0, 3).map(b => `<i>${esc(b)}</i>`).join('')}</span></span>
      <span class="pgo">›</span></a>`).join('')
      + (window.__pSliced && out.length > shown.length
        ? `<button class="copy pmore" id="pmore" type="button">نمایش همه‌ی ${out.length} قطعه</button>` : '')
      : `<div class="empty">چیزی با این فیلترها پیدا نشد. <button class="copy" id="preset">پاک کردن فیلترها</button></div>`;
    const mo = document.getElementById('pmore');
    if (mo) mo.onclick = () => { window.__pSliced = false; draw(); };
    const rs = document.getElementById('preset');
    if (rs) rs.onclick = () => { F.q = ''; F.cat = 'all'; F.board = 'all'; window.__pSliced = true; document.getElementById('pq').value = ''; draw(); };
  };
  window.__pSliced = true;
  document.getElementById('pq').oninput = e => { F.q = e.target.value; window.__pSliced = true; draw(); };
  document.getElementById('prnd').onclick = () => { const p = list[Math.floor(Math.random() * list.length)]; location.hash = '#/parts/' + encodeURIComponent(p.en); };
  app.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { F.cat = b.dataset.pc; window.__pSliced = true; draw(); });
  app.querySelectorAll('[data-pb]').forEach(b => b.onclick = () => { F.board = b.dataset.pb; window.__pSliced = true; draw(); });
  draw();
}


// نگاشت قطعه → درس خطایابی مربوطه (بر اساس دسته، پکیج و نام)
const PART_FAULT_RULES = [
  { id: 'f-fuse', re: /Fuse|Polyfuse|PTC|Holder/i, cat: ['f'] },
  { id: 'f-diode', re: /Diode|LED|Schottky|Zener|TVS|Rectifier/i, cat: ['d'] },
  { id: 'f-cap', re: /Capacitor|Cap|Tantalum|Electrolytic|Ceramic/i, cat: ['k'] },
  { id: 'f-mosfet', re: /MOSFET|AO34|SI23|IRF|BSS|2N7002|Transistor|BJT|S8050|S8550|3904|3906|DTC|Darlington|ULN/i, cat: ['t'] },
  { id: 'f-short', re: /(MOSFET|MOS|TVS|Zener)/i, cat: ['t'] },
  { id: 'f-reg', re: /Regulator|AMS1117|LM1117|LM317|LM78|LM79|LM2576|LM2596|XL4015|MP1584|MP2315|Buck|Boost|LDO|Converter/i, cat: ['u', 'm'] },
  { id: 'f-ic', re: /MCU|ATmega|ESP32|ESP8266|STM32|CH340|CP2102|FT232|74HC|MCP|ADS|DS1307|24C|W25Q|EEPROM|Flash|Shift Register|Op-?Amp|LM358|LM393|Logic/i, cat: ['u'] },
  { id: 'f-trace', re: /Connector|Header|JST|USB|RJ45|Terminal|Pad|Board/i, cat: ['m'] },
  { id: 'f-supply', re: /Adapter|Power Supply|PSU|Charger|Battery|PoE/i, cat: ['m'] },
  { id: 'f-solder', re: /Solder/i, cat: [] },
  // ── قطعات بخش ۶ و ۷: موبایل، شبکه، رابط، سنسور ──
  { id: 'f-supply', re: /IP53|IP23|Power Bank|پاوربانک|Charging IC|Charger IC|Battery Charger|شارژ|Fuel Gauge|Load Switch|Power Mux|Current Limiter|Reverse Polarity|OVP|Overvoltage/i, cat: ['u', 'm'] },
  { id: 'f-reg', re: /PMIC|Buck|Boost|Controller|Regulator|LDO|DC-DC|Converter|Isolated DC|Voltage Reference|TL431|LM4040/i, cat: ['u', 'm'] },
  { id: 'f-ic', re: /SoC|MCU|Codec|DAC|ADC|Display Driver|Touch Controller|Transceiver|Isolator|Expander|Multiplexer|Flash|EEPROM|SDRAM|eMMC|UFS|Switch|PHY|Bridge|Redriver|Hub|PD Controller|Modem|PCH|Chipset|Super I\/O|Clock Generator|EC Controller|Sensor|Accelerometer|Gyroscope|Magnetometer|Barometer|Heart Rate|Proximity|Ambient Light|Hall|Real Time Clock|Op-?Amp|Amplifier|Motor Driver|LED Driver|Audio|Camera|Driver|Controller|Timer|Shift Register/i, cat: ['u'] },
  { id: 'f-short', re: /TVS|ESD|Varistor|MOV|GDT|Gas Discharge|Surge|محافظ/i, cat: ['d', 'f'] },
  { id: 'f-trace', re: /Connector|Header|JST|USB|RJ45|Terminal|Pad|Board|FPC|BTB|B2B|Socket|Slot|Receptacle|Jack|Standoff|Shield|Antenna|Coil|Speaker|Motor|Vibrat|Buzzer|Switch|Tactile|Holder|Fuse Holder|Inlet|Choke|Transformer|Ferrite|Heat Sink|Thermal Pad/i, cat: ['m', 'b', 'l'] },
  { id: 'f-solder', re: /Solder|Cold Joint|لحیم/i, cat: [] },
  { id: 'f-order', re: /.*/, cat: [] }
];
function faultFor(p) {
  const hay = [p.en, p.fa, p.code, p.pack, p.sym, (p.tags || []).join(' ')].join(' ');
  // اول قوانین دقیق‌تر: دسته‌ی قطعه باید با دسته‌ی قانون هم‌خوان باشد
  for (const r of PART_FAULT_RULES) {
    if (r.cat.length && r.cat.indexOf(p.cat) < 0) continue;
    if (r.re.test(hay)) return r.id;
  }
  for (const r of PART_FAULT_RULES) {
    if (!r.cat.length && r.re.test(hay)) return r.id;
  }
  // بر اساس دسته (مقاومت/سلف/کریستال → درس عمومی، چون درس اختصاصی ندارند)
  const byCat = { k: 'f-cap', d: 'f-diode', t: 'f-mosfet', u: 'f-ic', f: 'f-fuse', m: 'f-trace', r: 'f-order', l: 'f-order', q: 'f-order', b: 'f-supply' };
  return byCat[p.cat] || 'f-order';
}


// نگاشت قطعه → درس «رفع عیب بورد» (درس‌های faults2.js) بر اساس دسته و کلمه‌های کلیدی
const BOARD_RULES = [
  { id: 'f-no-power', re: /Regulator|AMS1117|LM1117|LM78|LM79|LM317|LM2576|Buck|Boost|LDO|Converter|DC-DC|Adapter|Power Supply|Charger|PoE|Fuse|Polyfuse|PTC|Inlet|Barrel|Terminal Block/i, cat: ['u', 'm', 'f', 'b'] },
  { id: 'f-charge', re: /Charg|Battery|Fuel Gauge|Li-ion|LiPo|Power Bank|18650|TP4056|BQ25|IP23|IP53/i, cat: ['u', 'm', 'f'] },
  { id: 'f-usb', re: /USB|Type-C|Type-A|Micro|CH340|CP2102|FT232|USBLC6|ESD|TVS/i, cat: ['m', 'u', 'd'] },
  { id: 'f-ethernet', re: /Ethernet|RJ45|MagJack|PHY|KSZ|RTL8|SFP|PoE|Transformer|Magnetics|Common Mode/i, cat: ['b', 'u', 'm'] },
  { id: 'f-backlight', re: /Display|OLED|TFT|LCD|Backlight|Touch|FPC|ILI9|SSD1306|ST7735|NV3030/i, cat: ['u', 'm'] },
  { id: 'f-osc', re: /Crystal|Oscillator|TCXO|RTC|Clock|32\.768|MHz/i, cat: ['q', 'u'] },
  { id: 'f-boot-loop', re: /Flash|NAND|eMMC|UFS|EEPROM|BIOS|SoC|MCU|ATmega|ESP32|ESP8266|STM32|PMIC|DRAM|SDRAM/i, cat: ['u'] },
  { id: 'f-overheat', re: /MOSFET|DrMOS|VRM|Load Switch|Power Stage|Power Inductor|Choke|Resistor 2512|Sense Resistor/i, cat: ['t', 'u', 'l', 'r'] },
  { id: 'f-firmware', re: /Programmer|SPI Programmer|BIOS Chip|Flash/i, cat: ['m', 'u'] },
  { id: 'f-lcd', re: /Display Driver|Segment|LCD|Display/i, cat: ['u'] }
];
function boardFaultFor(p) {
  const hay = [p.en, p.fa, p.code, p.pack, p.sym, (p.tags || []).join(' '), p.desc].join(' ');
  for (const r of BOARD_RULES) {
    if (r.cat.length && r.cat.indexOf(p.cat) < 0) continue;
    if (r.re.test(hay)) return r.id;
  }
  return null;
}

// بریدن متن در مرز کلمه (برای گزینه‌های آزمون)
function cut(t, n) {
  const s = String(t || '').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const c = s.slice(0, n);
  const sp = c.lastIndexOf(' ');
  return (sp > n * 0.5 ? c.slice(0, sp) : c) + '…';
}

// ---------- صفحه‌ی یک قطعه ----------
async function partPage(key) {
  app.innerHTML = skeleton(6);
  const list = await partsLoad();
  const p = list.find(x => x.en === key) || list.find(x => x.fa === key);
  if (!p) return (app.innerHTML = '<h1>قطعه پیدا نشد</h1><a class="back" href="#/parts">→ فهرست قطعات</a>');
  document.title = p.fa + ' · قطعات الکترونیکی';
  const rel = relatedParts(list, p), ds = partDS(p);
  const same = list.filter(x => x.cat === p.cat && x.en !== p.en && !rel.alts.some(a => a.en === x.en)).slice(0, 6);
  app.innerHTML = `<a class="back" href="#/parts">→ همه‌ی قطعات</a>
  <div class="phero">
    <div class="pbig">${partArt(p)}</div>
    <div><h1>${esc(p.fa)}</h1>
      <p class="pen" dir="ltr">${esc(p.en)}</p>
      <div class="pchips big">${[...new Set(p.board)].map(b => `<i>${esc(b)}</i>`).join('')}</div>
      <p class="lead">${esc(p.desc)}</p>
      <div class="pbtns"><button class="btn" id="pds">⬇️ دیتاشیت (${ds})</button><button class="btn ghost" id="pquiz">🎓 آزمون کوچک</button><a class="btn ghost" id="pfault" href="#/faults/${faultFor(p)}">🛠️ عیب‌یابی این قطعه</a>${boardFaultFor(p) ? `<a class="btn accent" id="pboard" href="#/faults/${boardFaultFor(p)}">🧰 رفع عیب برد</a>` : ''}</div>
    </div>
  </div>
  <div class="pgrid2">
    <section class="pbox"><h2>📍 کجا دیده می‌شود</h2><p>${esc(p.where)}</p>
      <h2>🏷️ مشخصات</h2><ul class="prate">${p.rating.map(r => `<li><b>${esc(r[0])}</b> <span>${esc(r[1])}</span></li>`).join('') || '<li>—</li>'}</ul>
      <h2>📦 پکیج و نقش روی برد</h2><p>${esc(p.pack)} · نقش: <b dir="ltr">${esc(p.sym)}</b> · کد: <b dir="ltr">${esc(p.code)}</b></p></section>
    <section class="pbox"><h2>🔌 پایه‌ها</h2>${pinMapSVG(p) ? `<div class="pmwrap">${pinMapSVG(p)}<p class="pmnote">${esc(pinMapOf(p.en).note)}</p></div>` : ''}${p.pins.length ? `<ul class="ppins">${p.pins.map(x => `<li><b dir="ltr">${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul>` : '<p>قطعه‌ی بدون پایه‌ی مشخص.</p>'}
      <h2>🧩 جایگزین‌ها</h2>
      ${rel.alts.length ? `<ul class="palt">${rel.alts.map(a => `<li><b>${esc(a.fa)}</b> <small dir="ltr">${esc(a.en)}</small><em>${esc(a.note || '')}</em></li>`).join('')}</ul>` : '<p class="muted">جایگزین ثبت‌شده‌ای ندارد؛ مشابه‌های همان دسته را ببینید.</p>'}
      ${rel.back.length ? `<p class="muted">این قطعه به‌عنوان جایگزین برای: ${rel.back.map(x => `<a href="#/parts/${encodeURIComponent(x.en)}">${esc(x.fa)}</a>`).join('، ')}</p>` : ''}
    </section>
  </div>
  <h2>❓ پرسش‌های رایج</h2>
  <div class="pfaq">${p.faq.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('') || '<p class="muted">—</p>'}</div>
  ${same.length ? `<h2>🔎 مشابه‌های دیگر</h2><div class="pgrid">${same.map(x => `<a class="pcard" href="#/parts/${encodeURIComponent(x.en)}"><span class="part-art">${partArt(x)}</span><span class="pbody"><b>${esc(x.fa)}</b><small dir="ltr">${esc(x.en)}</small><em>${esc(x.pack)}</em></span><span class="pgo">›</span></a>`).join('')}</div>` : ''}
  <div id="pquizbox"></div>`;

  document.getElementById('pds').onclick = () => partDatasheet(p, ds);
  document.getElementById('pquiz').onclick = () => { const box = document.getElementById('pquizbox'); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); partQuiz(p, box); };
  partTeach(p);
}

// ---------- آموزش متحرک: قطعه زنده می‌شود و کارش را توضیح می‌دهد ----------
function partTeach(p) {
  const steps = [
    ['🔍 پیدا کردن', `روی برد دنبال نقش <b dir="ltr">${esc(p.sym)}</b> و پکیج <b>${esc(p.pack)}</b> بگرد. ${esc(p.where)}`],
    ['🔌 پایه‌ها', p.pins.length ? p.pins.map(x => `<b dir="ltr">${esc(x[0])}</b>: ${esc(x[1])}`).join(' · ') : 'قطعه‌ی بدون پایه‌ی مشخص.'],
    ['⚙️ کارش چیست', esc(p.desc)],
    ['🧪 تست سالم بودن', (p.faq[0] ? esc(p.faq[0][1]) : 'با مولتی‌متر و مقایسه با قطعه‌ی سالم تست کن.')],
    ['🧩 اگر در بازار نبود', p.alt.length ? p.alt.map(a => `${esc(a.fa)} <small dir="ltr">(${esc(a.en)})</small> — ${esc(a.note || '')}`).join('<br>') : 'جایگزین ثبت‌شده ندارد؛ مشابه‌های همان دسته را ببین.']
  ];
  let i = 0;
  const box = document.createElement('section');
  box.className = 'pteach';
  box.innerHTML = `<div class="pteach-head"><span class="ptstep" id="ptstep"></span><h2 id="pttitle"></h2></div>
    <div class="pteach-body"><div class="ptscene" id="ptscene">${partArt(p)}</div><div class="pttext" id="pttext"></div></div>
    <div class="ptnav"><button class="copy" id="ptprev">→ قبلی</button><button class="btn" id="ptnext">بعدی ←</button><span class="muted" id="ptdots"></span></div>`;
  const hero = app.querySelector('.phero');
  if (hero && hero.parentNode) hero.parentNode.insertBefore(box, hero.nextSibling);
  const draw = () => {
    const [t, body] = steps[i];
    box.querySelector('#pttitle').textContent = t;
    box.querySelector('#pttext').innerHTML = body;
    box.querySelector('#ptstep').textContent = `${i + 1} از ${steps.length}`;
    box.querySelector('#ptdots').textContent = '●'.repeat(i + 1) + '○'.repeat(steps.length - i - 1);
    box.querySelector('#ptscene').className = 'ptscene act' + i;
    const sc = box.querySelector('#ptscene');
    sc.classList.remove('pulse'); void sc.offsetWidth; sc.classList.add('pulse');
    box.querySelector('#ptprev').disabled = i === 0;
    box.querySelector('#ptnext').textContent = i === steps.length - 1 ? '✓ تمام' : 'بعدی ←';
  };
  box.querySelector('#ptnext').onclick = () => { if (i < steps.length - 1) { i++; draw(); } else { i = 0; draw(); } };
  box.querySelector('#ptprev').onclick = () => { if (i > 0) { i--; draw(); } };
  draw();
}

// ---------- دیتاشیت قابل دانلود ----------
function partDatasheet(p, ds) {
  const q = encodeURIComponent(p.en.replace(/\s+/g, '+') + ' datasheet pdf');
  const body = [
    'دیتاشیت — ' + p.fa + ' (' + p.en + ')',
    'کد: ' + ds, 'دسته: ' + partsCatName(p.cat), 'پکیج: ' + p.pack, 'نقش روی برد: ' + p.sym,
    '', 'توضیح: ' + p.desc, 'کاربرد: ' + p.where,
    '', 'مشخصات:',
    ...p.rating.map(r => '  - ' + r[0] + ': ' + r[1]),
    '', 'پایه‌ها:',
    ...(p.pins.length ? p.pins.map(x => '  - ' + x[0] + ': ' + x[1]) : ['  —']),
    '', 'جایگزین‌ها:',
    ...(p.alt.length ? p.alt.map(a => '  - ' + a.fa + ' (' + a.en + ')' + (a.note ? ' — ' + a.note : '')) : ['  —']),
    '', 'پرسش‌های رایج:',
    ...p.faq.map(f => '  پ: ' + f[0] + '\n     ج: ' + f[1]),
    '', 'برچسب‌ها: ' + p.tags.join('، '),
    '', 'جستجوی دیتاشیت اصلی:',
    '  https://www.google.com/search?q=' + q,
    '  https://octopart.com/search?q=' + encodeURIComponent(p.en),
    '  https://www.alldatasheet.com/view.jsp?Searchword=' + encodeURIComponent(p.en),
    '', '— آکادمی الکترونیک · بخش قطعات الکترونیکی —'
  ].join('\n');
  const blob = new Blob(['\ufeff' + body], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `datasheet-${p.en.replace(/[^\w]+/g, '-')}-${ds}.txt`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------- آزمون کوچک ----------
function partQuiz(p, box) {
  const others = (PARTS.list || []).filter(x => x.en !== p.en);
  const pick = n => { const a = []; while (a.length < n && others.length) { const x = others[Math.floor(Math.random() * others.length)]; if (!a.includes(x)) a.push(x); } return a; };
  const qs = [];
  const wrongPin = pick(2).map(x => x.fa);
  if (p.pins.length) qs.push({ q: `نقش پایه‌ی «${p.pins[0][0]}» روی ${p.fa} چیست؟`, a: [p.pins[0][1], ...pick(2).map(x => cut(x.desc, 40))], right: 0 });
  qs.push({ q: `${p.fa} بیشتر کجا دیده می‌شود؟`, a: [p.where.slice(0, 70), ...pick(2).map(x => x.where.slice(0, 70))], right: 0 });
  qs.push({ q: `پکیج ${p.fa} چیست؟`, a: [p.pack, ...pick(2).map(x => x.pack)], right: 0 });
  qs.push({ q: `کدام‌یک جایگزین ${p.fa} است؟`, a: p.alt.length ? [p.alt[0].fa, ...wrongPin] : [partsCatName(p.cat) + ' مشابه', ...wrongPin], right: 0 });
  let i = 0, score = 0, answered = false;
  const draw = () => {
    if (i >= qs.length) {
      box.innerHTML = `<section class="pbox quizdone"><h2>🎉 ${score} از ${qs.length} درست!</h2><p>${score === qs.length ? 'عالی! قطعه را کامل شناختی.' : 'یک بار دیگر آموزش را ببین و دوباره امتحان کن.'}</p><button class="btn" id="qagain">🔄 دوباره</button></section>`;
      box.querySelector('#qagain').onclick = () => { i = 0; score = 0; draw(); };
      return;
    }
    const Q = qs[i];
    const opts = Q.a.map((t, k) => ({ t, k })).sort(() => Math.random() - 0.5);
    box.innerHTML = `<section class="pbox pquiz"><h2>🎓 آزمون کوچک (${i + 1}/${qs.length})</h2><p class="qtext">${esc(Q.q)}</p>
      <div class="qopts">${opts.map(o => `<button class="opt" data-k="${o.k}">${esc(o.t)}</button>`).join('')}</div><p class="qwhy" id="qwhy"></p></section>`;
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (answered) return; answered = true;
      const ok = +b.dataset.k === Q.right;
      if (ok) score++;
      box.querySelectorAll('.opt').forEach(x => { if (+x.dataset.k === Q.right) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); x.disabled = true; });
      box.querySelector('#qwhy').innerHTML = ok ? '✅ درست!' : '❌ جواب درست مشخص شد.';
      setTimeout(() => { i++; answered = false; draw(); }, 900);
    });
  };
  draw();
}
