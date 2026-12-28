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
    <text class="sc-captxt" x="292" y="186.6" text-anchor="start" font-size="10.2" font-weight="700" fill="#e8eefc">${c}</text>
  </g>`).join('')}</g>
  ${scBar()}
</svg>`;
}

// ---------- صحنه‌ی ۱: اتصال‌کوتاه ----------
const scShort = () => scSVG('اتصال‌کوتاه: از قطع برق تا پیدا کردن قطعه‌ی مقصر', [
  // ۱) قطع برق: شارژر کشیده شده، برد خاموش، علامت قطع روی خط برق
  `${scaBoard()}
   <g class="sca-plugoff">
     <rect x="118" y="10" width="54" height="30" rx="6" fill="#2c3549" stroke="#0c111c" stroke-width="1.4"/>
     <rect x="126" y="14" width="38" height="22" rx="3" fill="url(#scaMetal)" opacity=".5"/>
     <path d="M132 40 v8 M158 40 v8" stroke="#c3ccdd" stroke-width="3" stroke-linecap="round"/>
   </g>
   ${arrow(160, 54, 160, 78, SC2.bad, 2.4)}${flow('M160 54 L160 78')}
   ${cross(160, 92, 11)}
   ${ptag(160, 122, 'شارژر و باتری را جدا کن', SC2.soft, { fs: 10 })}
   ${ptag(160, 142, 'روی برد برقدار مقاومت نسنج', SC2.bad, { fs: 9 })}${scPin(40, 148, 'GND', '#9fb2d4', 7.4)}${scPin(150, 148, 'Ω', '#ffe27a', 7.4)}${scPin(260, 148, 'V', '#7cf5c0', 7.4)}`,
  // ۲) تست خود مولتی‌متر: نوک قرمز و مشکی به هم خورده، بوق می‌دهد
  `${mm({ x: 10, y: 14, w: 92, h: 128, reading: '0.00 Ω', mode: 'beep', beep: true })}
   ${probe(98, 128, 190, 92, SC2.bad)}${flow('M98 128 L190 92', 'sca-flow', '#7cf5c0')}${probe(98, 146, 190, 112, '#1a1f2b')}${flow('M98 146 L190 112', 'sca-flow', '#7cf5c0')}
   <path d="M190 92 q14 10 0 20" fill="none" stroke="${SC2.gold}" stroke-width="2.4" stroke-linecap="round" class="sca-pulse"/>
   ${ptag(230, 66, 'دو نوک را به هم بزن', SC2.soft, { fs: 9.4 })}
   ${ptag(230, 86, 'باید بوق بدهد', SC2.ok, { fs: 10 })}`,
  // ۳) اندازه‌گیری بین VCC و GND: بوق ممتد و علامت خطر
  `${scaBoard()}
   ${trace('M20 70 H70 V130 H130')}${flow('M20 70 H70 V130 H130')}${trace('M300 70 H250 V130 H190')}${flow('M300 70 H250 V130 H190')}
   ${icChip(160, 130, 86, 40, 'VCC', 4)}
   ${gnd(160, 172)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.02 Ω', mode: 'beep', beep: true })}
   ${probe(92, 118, 132, 112, SC2.bad)}${flow('M92 118 L132 112', 'sca-flow', '#7cf5c0')}${probe(92, 136, 188, 140, '#1a1f2b')}${flow('M92 136 L188 140', 'sca-flow', '#7cf5c0')}
   ${ptag(232, 40, 'بوق ممتد', SC2.bad, { fs: 10.5 })}
   ${ptag(232, 60, '= اتصال‌کوتاه', SC2.bad, { fs: 9.4 })}`,
  // ۴) جدا کردن خازن مشکوک: خازن بالا رفته، جای آن خالی، بوق قطع شده
  `${scaBoard()}
   ${trace('M20 120 H120')}${flow('M20 120 H120')}${trace('M200 120 H300')}${flow('M200 120 H300')}
   ${pad(132, 120, 14, 10)}${pad(188, 120, 14, 10)}
   <g class="sca-lift">
     ${capSMD(160, 74, 40, 24)}
     ${arrow(160, 100, 160, 150, SC2.gold, 2.4)}${flow('M160 100 L160 150')}
   </g>
   ${ptag(160, 46, 'خازن C12 را جدا کن', SC2.gold, { fs: 9.6 })}
   ${mm({ x: 8, y: 20, w: 86, h: 120, reading: 'OL', mode: 'beep' })}
   ${probe(90, 120, 136, 116, SC2.bad)}${flow('M90 120 L136 116', 'sca-flow', '#7cf5c0')}${probe(90, 138, 190, 126, '#1a1f2b')}${flow('M90 138 L190 126', 'sca-flow', '#7cf5c0')}
   ${tick(250, 78, 10)}${ptag(250, 102, 'بوق قطع شد', SC2.ok, { fs: 9.4 })}`,
  // ۵) تعویض خازن و اندازه‌گیری جریان با آمپرمتر
  `${scaBoard()}
   ${trace('M20 120 H120')}${flow('M20 120 H120')}${trace('M200 120 H300')}${flow('M200 120 H300')}
   ${flow('M20 120 H300')}
   ${capSMD(160, 120, 36, 22, 'sca-ok')}
   ${tick(196, 92, 9)}
   ${mm({ x: 8, y: 20, w: 86, h: 120, reading: '0.21 A', mode: 'A' })}
   ${probe(90, 122, 150, 112, SC2.bad)}${flow('M90 122 L150 112', 'sca-flow', '#7cf5c0')}${probe(90, 140, 170, 128, '#1a1f2b')}${flow('M90 140 L170 128', 'sca-flow', '#7cf5c0')}
   ${ptag(236, 62, 'جریان طبیعی', SC2.ok, { fs: 9.8 })}${scHint([['GND', 'زمین'], ['Ω', 'مقاومت'], ['بیپ', 'اتصال کوتاه']])}`
], ['قطع برق', 'تست خود مولتی‌متر', 'اندازه‌گیری روی خط', 'جدا کردن قطعه', 'تعویض و تست']);

// ---------- صحنه‌ی ۲: فیوز ----------
const scFuse = () => scSVG('فیوز: پیدا کردن، تست، تعویض و تست نهایی', [
  // ۱) پیدا کردن فیوز کنار ورودی برق
  `${scaBoard()}
   ${trace('M16 118 H74')}${flow('M16 118 H74')}${trace('M244 118 H304')}${flow('M244 118 H304')}
   ${usbc(48, 80, 44, 20)}
   ${trace('M48 92 V118', 3)}${flow('M48 92 V118')}
   ${fuseSMD(150, 118, 58, 24, '2A')}
   ${capSMD(232, 118, 26, 16)}
   ${ptag(160, 60, 'F1 کنار ورودی برق', SC2.gold, { fs: 10 })}
   ${arrow(160, 70, 160, 100, SC2.gold, 2.2)}${flow('M160 70 L160 100')}${scPin(40, 148, 'IN', '#ffe27a', 7.4)}${scPin(150, 148, 'OUT', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) تست بوق فیوز: بی‌صدا و OL = سوخته
  `${scaBoard()}
   ${trace('M16 126 H112')}${flow('M16 126 H112')}${trace('M204 126 H304')}${flow('M204 126 H304')}
   ${fuseSMD(158, 126, 58, 24, '2A')}
   ${crack(158, 118, 1.1)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: 'OL', mode: 'beep' })}
   ${probe(92, 116, 128, 120, SC2.bad)}${flow('M92 116 L128 120', 'sca-flow', '#7cf5c0')}${probe(92, 134, 190, 120, '#1a1f2b')}${flow('M92 134 L190 120', 'sca-flow', '#7cf5c0')}
   ${ptag(238, 56, 'بی‌صدا = سوخته', SC2.bad, { fs: 10 })}
   ${cross(238, 80, 10)}`,
  // ۳) پیدا کردن علت: خط تغذیه به زمین چسبیده
  `${scaBoard()}
   ${trace('M16 100 H130')}${flow('M16 100 H130')}${trace('M190 100 H304')}${flow('M190 100 H304')}
   ${tantSMD(160, 100, 34, 22)}
   ${gnd(160, 152)}
   ${flow('M160 114 V142', 'sca-flow sca-flow-bad', '#ff8a6a')}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.01 Ω', mode: 'Ω', beep: true })}
   ${probe(92, 110, 140, 100, SC2.bad)}${flow('M92 110 L140 100', 'sca-flow', '#7cf5c0')}${probe(92, 128, 160, 150, '#1a1f2b')}${flow('M92 128 L160 150', 'sca-flow', '#7cf5c0')}
   ${ptag(236, 56, 'اتصال‌کوتاه بعد از فیوز', SC2.bad, { fs: 9 })}
   ${ptag(236, 78, 'اول آن را رفع کن', SC2.gold, { fs: 9 })}`,
  // ۴) فیوز تازه با همان آمپر و ولتاژ
  `${scaBoard()}
   ${trace('M16 118 H118')}${flow('M16 118 H118')}${trace('M202 118 H304')}${flow('M202 118 H304')}
   ${fuseSMD(160, 118, 58, 24, '2A')}
   ${tick(216, 82, 10)}
   ${ptag(160, 58, 'همان آمپر · همان ولتاژ', SC2.gold, { fs: 10 })}
   ${ptag(160, 76, '2A · 32V', SC2.soft, { fs: 9 })}`,
  // ۵) تست نهایی: ولتاژ بعد از فیوز
  `${scaBoard()}
   ${trace('M16 118 H118')}${flow('M16 118 H118')}${trace('M202 118 H304')}${flow('M202 118 H304')}
   ${fuseSMD(160, 118, 58, 24, '2A')}
   ${indSMD(258, 118, 34, 18, '4R7')}
   ${flow('M16 118 H304')}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '12.1 V', mode: 'V' })}
   ${probe(92, 110, 136, 118, SC2.bad)}${flow('M92 110 L136 118', 'sca-flow', '#7cf5c0')}${probe(92, 128, 190, 134, '#1a1f2b')}${flow('M92 128 L190 134', 'sca-flow', '#7cf5c0')}
   ${tick(250, 60, 10)}${ptag(250, 84, 'ولتاژ رسید', SC2.ok, { fs: 9.4 })}${scHint([['F1', 'ورودی'], ['بوق', 'سالم'], ['2A', 'همان آمپر']])}`
], ['پیدا کردن فیوز', 'تست بوق', 'تست اتصال‌کوتاه', 'فیوز درست', 'تست نهایی']);

// ---------- صحنه‌ی ۳: دیود ----------
const scDiode = () => scSVG('تست دیود و LED: افت ولتاژ در دو جهت و تشخیص سوختگی', [
  // ۱) پیدا کردن دیود روی برد
  `${scaBoard()}
   ${trace('M20 96 H110')}${flow('M20 96 H110')}${trace('M210 96 H300')}${flow('M210 96 H300')}
   ${diodeSMD(160, 96, 40, 20)}
   ${ptag(160, 56, 'دیود شاتکی روی مسیر تغذیه', SC2.gold, { fs: 9.6 })}
   ${arrow(160, 66, 160, 86, SC2.gold, 2)}${flow('M160 66 L160 86')}${scPin(40, 148, 'A', '#ffe27a', 7.4)}${scPin(150, 148, 'K', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) جهت مستقیم: افت ولتاژ ۰.۳ تا ۰.۷
  `${scaBoard()}
   ${trace('M20 104 H110')}${flow('M20 104 H110')}${trace('M210 104 H300')}${flow('M210 104 H300')}
   ${diodeSMD(160, 104, 40, 20)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.32 V', mode: 'diode' })}
   ${probe(92, 112, 132, 104, SC2.bad)}${flow('M92 112 L132 104', 'sca-flow', '#7cf5c0')}${probe(92, 130, 190, 104, '#1a1f2b')}${flow('M92 130 L190 104', 'sca-flow', '#7cf5c0')}
   ${ptag(238, 58, 'جهت مستقیم', SC2.ok, { fs: 9.6 })}
   ${ptag(238, 80, '۰.۳ تا ۰.۷ ولت', SC2.soft, { fs: 9 })}`,
  // ۳) جهت معکوس: باید OL باشد
  `${scaBoard()}
   ${trace('M20 104 H110')}${flow('M20 104 H110')}${trace('M210 104 H300')}${flow('M210 104 H300')}
   ${diodeSMD(160, 104, 40, 20)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: 'OL', mode: 'diode' })}
   ${probe(92, 112, 190, 104, SC2.bad)}${flow('M92 112 L190 104', 'sca-flow', '#7cf5c0')}${probe(92, 130, 132, 104, '#1a1f2b')}${flow('M92 130 L132 104', 'sca-flow', '#7cf5c0')}
   ${tick(238, 66, 10)}
   ${ptag(238, 92, 'معکوس = OL', SC2.ok, { fs: 9.6 })}`,
  // ۴) اتصال کوتاه: هر دو جهت صفر
  `${scaBoard()}
   ${trace('M20 104 H110')}${flow('M20 104 H110')}${trace('M210 104 H300')}${flow('M210 104 H300')}
   ${diodeSMD(160, 104, 40, 20)}
   ${spark(160, 88)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.00 V', mode: 'diode' })}
   ${probe(92, 112, 132, 104, SC2.bad)}${flow('M92 112 L132 104', 'sca-flow', '#7cf5c0')}${probe(92, 130, 190, 104, '#1a1f2b')}${flow('M92 130 L190 104', 'sca-flow', '#7cf5c0')}
   ${cross(238, 66, 10)}
   ${ptag(238, 92, 'هر دو جهت صفر', SC2.bad, { fs: 9.4 })}`,
  // ۵) LED: تست روشن شدن
  `${scaBoard()}
   ${trace('M24 108 H104')}${flow('M24 108 H104')}${trace('M216 108 H296')}${flow('M216 108 H296')}
   ${ledSMD(160, 108, 30, 20, '#ffd23f')}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '1.8 V', mode: 'diode' })}
   ${probe(92, 116, 128, 108, SC2.bad)}${flow('M92 116 L128 108', 'sca-flow', '#7cf5c0')}${probe(92, 134, 194, 108, '#1a1f2b')}${flow('M92 134 L194 108', 'sca-flow', '#7cf5c0')}
   ${tick(238, 66, 10)}
   ${ptag(238, 92, 'LED روشن شد', SC2.ok, { fs: 9.6 })}${scHint([['مستقیم', '۰.۳–۰.۷V'], ['معکوس', 'OL'], ['هر دو', 'سوخته']])}`
], ['پیدا کردن دیود', 'جهت مستقیم', 'جهت معکوس', 'اتصال کوتاه', 'تست LED']);

// ---------- صحنه‌ی ۴: خازن ----------
const scCap = () => scSVG('خازن: شارژ، نشتی، تورم و ESR — با قطعه‌های SMD واقعی', [
  // ۱) خازن‌های برد را بشناس
  `${scaBoard()}
   ${elecCap(74, 96, 24)}
   ${tantSMD(166, 96, 34, 22)}
   ${capSMD(246, 96, 28, 18)}
   ${ptag(74, 146, 'الکترولیتی', SC2.soft, { fs: 8.6 })}
   ${ptag(166, 146, 'تانتال', SC2.soft, { fs: 8.6 })}
   ${ptag(246, 146, 'MLCC', SC2.soft, { fs: 8.6 })}
   ${ptag(160, 52, 'سه نوع خازن روی یک برد', SC2.gold, { fs: 9.6 })}${scPin(40, 148, '+', '#f2635a', 7.4)}${scPin(150, 148, '−', '#9fb2d4', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) تست شارژ: عدد بالا می‌رود و به بی‌نهایت می‌رسد
  `${scaBoard()}
   ${trace('M20 108 H114')}${flow('M20 108 H114')}${trace('M214 108 H300')}${flow('M214 108 H300')}
   ${capSMD(164, 108, 30, 18)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '↑ OL', mode: 'Ω' })}
   ${probe(94, 118, 143, 112, SC2.bad)}${flow('M94 118 L143 112', 'sca-flow', '#7cf5c0')}${probe(94, 136, 185, 112, '#1a1f2b')}${flow('M94 136 L185 112', 'sca-flow', '#7cf5c0')}
   ${flow('M140 108 H190', 'sca-flow', '#7cf5c0')}
   ${ptag(240, 60, 'خازن شارژ می‌شود', SC2.ok, { fs: 9.4 })}
   ${ptag(240, 82, 'عدد بالا می‌رود', SC2.soft, { fs: 9 })}`,
  // ۳) نشتی: عدد پایین می‌ماند
  `${scaBoard()}
   ${trace('M20 108 H114')}${flow('M20 108 H114')}${trace('M214 108 H300')}${flow('M214 108 H300')}
   ${tantSMD(164, 108, 34, 22)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '12.4 kΩ', mode: 'Ω' })}
   ${probe(94, 118, 142, 112, SC2.bad)}${flow('M94 118 L142 112', 'sca-flow', '#7cf5c0')}${probe(94, 136, 186, 112, '#1a1f2b')}${flow('M94 136 L186 112', 'sca-flow', '#7cf5c0')}
   ${cross(240, 62, 10)}
   ${ptag(240, 90, 'نشتی دارد', SC2.bad, { fs: 9.4 })}`,
  // ۴) تورم و ترک
  `${scaBoard()}
   ${elecCap(140, 100, 28)}
   <ellipse cx="140" cy="72" rx="28" ry="9" fill="#5d687e" stroke="#0e131d" stroke-width="1.2"/>
   <path d="M126 68 q14 -8 28 0" fill="none" stroke="#f2635a" stroke-width="2.2"/>
   ${crack(196, 96, 1.2)}
   ${cross(238, 70, 10)}
   ${ptag(238, 98, 'تورم سر خازن', SC2.bad, { fs: 9.4 })}`,
  // ۵) خازن تازه
  `${scaBoard()}
   ${trace('M20 108 H114')}${flow('M20 108 H114')}${trace('M214 108 H300')}${flow('M214 108 H300')}
   ${capSMD(164, 108, 30, 18)}
   ${tick(238, 66, 11)}
   ${ptag(238, 94, 'خازن نو، همان ظرفیت', SC2.ok, { fs: 9.2 })}${scHint([['الکترولیتی', 'تورم'], ['تانتال', 'نشتی'], ['MLCC', 'کم‌ظرفیت']])}`
], ['انواع خازن', 'تست شارژ', 'نشتی', 'تورم و ترک', 'تعویض خازن']);

const scSw = () => scSVG('ماسفت و کلید الکترونیکی: تست با مولتی‌متر و روشن کردن بار', [
  // ۱) ماسفت روی برد
  `${scaBoard()}
   ${trace('M20 96 H112')}${flow('M20 96 H112')}${trace('M208 96 H300')}${flow('M208 96 H300')}
   ${sot23(160, 96, 'Q1', ['G', 'S', 'D'])}
   ${ptag(160, 56, 'ماسفت SOT-23 روی مسیر بار', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'G', '#ffe27a', 7.4)}${scPin(150, 148, 'D', '#34c97a', 7.4)}${scPin(260, 148, 'S', '#9fb2d4', 7.4)}`,
  // ۲) تست دیود داخلی (بدنه به درین)
  `${scaBoard()}
   ${trace('M20 104 H112')}${flow('M20 104 H112')}${trace('M208 104 H300')}${flow('M208 104 H300')}
   ${sot23(160, 104, 'Q1', ['G', 'S', 'D'])}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.48 V', mode: 'diode' })}
   ${probe(92, 112, 150, 118, SC2.bad)}${flow('M92 112 L150 118', 'sca-flow', '#7cf5c0')}${probe(92, 130, 176, 84, '#1a1f2b')}${flow('M92 130 L176 84', 'sca-flow', '#7cf5c0')}
   ${ptag(238, 60, 'دیود داخلی سالم', SC2.ok, { fs: 9.4 })}`,
  // ۳) گیت را شارژ کن تا ماسفت روشن شود
  `${scaBoard()}
   ${trace('M20 104 H112')}${flow('M20 104 H112')}${trace('M208 104 H300')}${flow('M208 104 H300')}
   ${sot23(160, 104, 'Q1', ['G', 'S', 'D'])}
   ${battery(60, 150, 56, 20, 3)}
   ${flow('M88 150 C120 150 130 120 146 108', 'sca-flow', '#ffe27a')}
   ${tick(238, 66, 10)}
   ${ptag(238, 92, 'گیت شارژ شد', SC2.ok, { fs: 9.4 })}`,
  // ۴) بار روشن می‌شود
  `${scaBoard()}
   ${trace('M20 100 H110')}${flow('M20 100 H110')}${trace('M210 100 H300')}${flow('M210 100 H300')}
   ${sot23(160, 100, 'Q1', ['G', 'S', 'D'])}
   ${ledSMD(246, 100, 28, 18, '#7cf5c0')}
   ${flow('M16 100 H300')}
   ${ptag(160, 56, 'بار روشن شد', SC2.ok, { fs: 9.6 })}`,
  // ۵) ماسفت سوخته: اتصال کوتاه بین همه پایه‌ها
  `${scaBoard()}
   ${trace('M20 100 H110')}${flow('M20 100 H110')}${trace('M210 100 H300')}${flow('M210 100 H300')}
   ${sot23(160, 100, 'Q1', ['G', 'S', 'D'])}
   ${spark(160, 84)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.00 Ω', mode: 'beep', beep: true })}
   ${probe(92, 112, 150, 114, SC2.bad)}${flow('M92 112 L150 114', 'sca-flow', '#7cf5c0')}${probe(92, 130, 176, 80, '#1a1f2b')}${flow('M92 130 L176 80', 'sca-flow', '#7cf5c0')}
   ${cross(238, 66, 10)}
   ${ptag(238, 92, 'هر سه پایه وصل', SC2.bad, { fs: 9.2 })}${scHint([['گیت', 'شارژ'], ['درین', 'بار'], ['دیود', 'هرزگرد']])}`
], ['ماسفت روی برد', 'تست دیود داخلی', 'شارژ گیت', 'روشن شدن بار', 'ماسفت سوخته']);

// ---------- صحنه‌ی ۶: رگولاتور ----------
const scReg = () => scSVG('رگولاتور و ولتاژ تغذیه: ورودی، خروجی و گرمای قطعه', [
  // ۱) رگولاتور خطی
  `${scaBoard()}
   ${trace('M20 106 H104')}${flow('M20 106 H104')}${trace('M216 106 H300')}${flow('M216 106 H300')}
   ${sot223(160, 106, 'AMS1117')}
   ${capSMD(96, 106, 26, 16)}
   ${ptag(160, 56, 'ورودی ۵ ولت، خروجی ۳.۳ ولت', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'IN', '#ffe27a', 7.4)}${scPin(150, 148, 'OUT', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) اندازه‌گیری ورودی
  `${scaBoard()}
   ${trace('M20 106 H104')}${flow('M20 106 H104')}${trace('M216 106 H300')}${flow('M216 106 H300')}
   ${sot223(160, 106, 'AMS1117')}
   ${gnd(160, 156)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '5.02 V', mode: 'V' })}
   ${probe(92, 110, 118, 106, SC2.bad)}${flow('M92 110 L118 106', 'sca-flow', '#7cf5c0')}${probe(92, 128, 160, 154, '#1a1f2b')}${flow('M92 128 L160 154', 'sca-flow', '#7cf5c0')}
   ${ptag(238, 60, 'ورودی سالم است', SC2.ok, { fs: 9.4 })}`,
  // ۳) اندازه‌گیری خروجی
  `${scaBoard()}
   ${trace('M20 106 H104')}${flow('M20 106 H104')}${trace('M216 106 H300')}${flow('M216 106 H300')}
   ${sot223(160, 106, 'AMS1117')}
   ${gnd(160, 156)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '3.30 V', mode: 'V' })}
   ${probe(92, 110, 208, 106, SC2.bad)}${flow('M92 110 L208 106', 'sca-flow', '#7cf5c0')}${probe(92, 128, 160, 154, '#1a1f2b')}${flow('M92 128 L160 154', 'sca-flow', '#7cf5c0')}
   ${flow('M216 106 H300')}
   ${tick(238, 60, 10)}`,
  // ۴) داغ شدن: افت ولتاژ و گرما
  `${scaBoard()}
   ${trace('M20 106 H104')}${flow('M20 106 H104')}${trace('M216 106 H300')}${flow('M216 106 H300')}
   ${sot223(160, 106, 'AMS1117')}
   ${heat(160, 96, 1.2)}
   ${thermo(232, 76, '96°C')}
   ${ptag(160, 150, 'خروجی افت کرد', SC2.bad, { fs: 9.4 })}`,
  // ۵) رگولاتور تازه
  `${scaBoard()}
   ${trace('M20 106 H104')}${flow('M20 106 H104')}${trace('M216 106 H300')}${flow('M216 106 H300')}
   ${sot223(160, 106, 'AMS1117')}
   ${capSMD(96, 106, 26, 16)}
   ${capSMD(226, 106, 26, 16)}
   ${tick(238, 62, 10)}
   ${ptag(160, 150, 'خروجی ۳.۳ ولت برگشت', SC2.ok, { fs: 9.4 })}${scHint([['ورودی', '۵V'], ['خروجی', '۳.۳V'], ['دما', 'گرم']])}`
], ['رگولاتور خطی', 'ورودی ۵ ولت', 'خروجی ۳.۳ ولت', 'داغ شدن', 'تعویض رگولاتور']);

// ---------- صحنه‌ی ۷: آی‌سی و میکرو ----------
const scChip = () => scSVG('آی‌سی و میکروکنترلر: تغذیه، کلاک، ریست و گرمای بیش از حد', [
  // ۱) آی‌سی روی برد
  `${scaBoard()}
   ${trace('M24 100 H106')}${flow('M24 100 H106')}${trace('M214 100 H296')}${flow('M214 100 H296')}
   ${icChip(160, 100, 96, 48, 'U1', 6)}
   ${ptag(160, 52, 'آی‌سی اصلی برد', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'VCC', '#f2635a', 7.4)}${scPin(150, 148, 'RST', '#ffe27a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) تغذیه‌ی پایه‌ها
  `${scaBoard()}
   ${icChip(160, 100, 96, 48, 'U1', 6)}
   ${gnd(168, 166)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '3.30 V', mode: 'V' })}
   ${probe(92, 118, 130, 84, SC2.bad)}${flow('M92 118 L130 84', 'sca-flow', '#7cf5c0')}${probe(92, 132, 168, 162, '#1a1f2b')}${flow('M92 132 L168 162', 'sca-flow', '#7cf5c0')}
   ${ptag(236, 60, 'تغذیه‌ی پایه‌ها', SC2.ok, { fs: 9.4 })}`,
  // ۳) کلاک کنار آی‌سی
  `${scaBoard()}
   ${icChip(230, 100, 80, 44, 'U1', 5)}
   ${crystalSMD(230, 154, 50, 24, '25MHz')}
   ${trace('M230 122 V142', 3)}${flow('M230 122 V142')}
   ${scope({ x: 8, y: 24, w: 150, h: 104, wave: wavePath(19, 41, 93, 58, [.5, .06, .94, .06, .94, .06, .94, .5]) })}
   ${scopeRead(25, 108, '25.0 MHz')}
   ${ptag(230, 48, 'کلاک ۲۵ مگاهرتز', SC2.ok, { fs: 9.2 })}`,
  // ۴) پایه‌ی ریست
  `${scaBoard()}
   ${icChip(160, 100, 96, 48, 'U1', 6)}
   ${resSMD(160, 152, 34, 16, '10k')}
   ${trace('M160 124 V144', 3)}${flow('M160 124 V144')}
   ${gnd(160, 174)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '3.30 V', mode: 'V' })}
   ${probe(92, 118, 160, 152, SC2.bad)}${flow('M92 118 L160 152', 'sca-flow', '#7cf5c0')}${probe(92, 132, 160, 172, '#1a1f2b')}${flow('M92 132 L160 172', 'sca-flow', '#7cf5c0')}
   ${ptag(238, 60, 'ریست بالا است', SC2.ok, { fs: 9.4 })}`,
  // ۵) آی‌سی داغ: نشتی یا سوخته
  `${scaBoard()}
   ${icChip(150, 100, 96, 48, 'U1', 6)}
   ${heat(150, 94, 1.3)}
   ${thermo(244, 74, '88°C')}
   ${cross(244, 108, 10)}
   ${ptag(160, 156, 'داغ = نشتی یا اتصال کوتاه', SC2.bad, { fs: 9 })}${scHint([['VCC', 'تغذیه'], ['کلاک', '۲۵MHz'], ['ریست', 'بالا']])}`
], ['آی‌سی اصلی', 'تغذیه‌ی پایه‌ها', 'کلاک', 'پایه‌ی ریست', 'گرمای بیش از حد']);

const scTrace = () => scSVG('مسیر شکسته: پیدا کردن، تست بوق، ترمیم با وایر', [
  // ۱) پیدا کردن مسیر
  `${scaBoard()}
   ${trace('M20 100 H96')}${flow('M20 100 H96')}${trace('M224 100 H300')}${flow('M224 100 H300')}
   ${pad(100, 100, 16, 12)}${pad(220, 100, 16, 12)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${ptag(160, 56, 'مسیر بین دو پد', SC2.gold, { fs: 9.6 })}
   ${arrow(160, 66, 160, 88, SC2.gold, 2)}${flow('M160 66 L160 88')}${scPin(40, 148, 'A', '#ffe27a', 7.4)}${scPin(150, 148, 'B', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) تست بوق: OL یعنی قطع
  `${scaBoard()}
   ${trace('M20 100 H96')}${flow('M20 100 H96')}${trace('M224 100 H300')}${flow('M224 100 H300')}
   ${pad(100, 100, 16, 12)}${pad(220, 100, 16, 12)}
   ${crack(160, 92, 1.2)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: 'OL', mode: 'beep' })}
   ${probe(92, 112, 100, 100, SC2.bad)}${flow('M92 112 L100 100', 'sca-flow', '#7cf5c0')}${probe(92, 130, 220, 100, '#1a1f2b')}${flow('M92 130 L220 100', 'sca-flow', '#7cf5c0')}
   ${ptag(238, 60, 'قطع است', SC2.bad, { fs: 9.6 })}`,
  // ۳) پیدا کردن نقطه‌ی قطع
  `${scaBoard()}
   ${trace('M20 100 H150')}${flow('M20 100 H150')}${trace('M170 100 H300')}${flow('M170 100 H300')}
   ${pad(100, 100, 16, 12)}${pad(220, 100, 16, 12)}
   ${crack(160, 92, 1.2)}
   ${flow('M20 100 H150', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 56, 'نقطه‌ی قطع این‌جاست', SC2.gold, { fs: 9.4 })}
   ${arrow(160, 64, 160, 88, SC2.gold, 2)}${flow('M160 64 L160 88')}`,
  // ۴) ترمیم با سیم وایر
  `${scaBoard()}
   ${trace('M20 100 H96')}${flow('M20 100 H96')}${trace('M224 100 H300')}${flow('M224 100 H300')}
   ${pad(100, 100, 16, 12)}${pad(220, 100, 16, 12)}
   ${lead('M100 100 C130 76 190 76 220 100', SC2.cu)}
   ${solderBlob(100, 100, 5)}${solderBlob(220, 100, 5)}
   ${ptag(160, 56, 'سیم وایر روی مسیر', SC2.ok, { fs: 9.4 })}`,
  // ۵) تست نهایی
  `${scaBoard()}
   ${trace('M20 100 H96')}${flow('M20 100 H96')}${trace('M224 100 H300')}${flow('M224 100 H300')}
   ${pad(100, 100, 16, 12)}${pad(220, 100, 16, 12)}
   ${lead('M100 100 C130 76 190 76 220 100', SC2.cu)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.02 Ω', mode: 'beep', beep: true })}
   ${probe(92, 112, 100, 100, SC2.bad)}${flow('M92 112 L100 100', 'sca-flow', '#7cf5c0')}${probe(92, 130, 220, 100, '#1a1f2b')}${flow('M92 130 L220 100', 'sca-flow', '#7cf5c0')}
   ${tick(238, 62, 10)}${ptag(238, 88, 'بوق داد', SC2.ok, { fs: 9.4 })}${scHint([['بوق', 'پیوستگی'], ['برق', 'قطع'], ['وایر', 'ترمیم']])}`
], ['مسیر روی برد', 'تست بوق', 'پیدا کردن قطع', 'وایر', 'تست نهایی']);

// ---------- صحنه‌ی ۹: لحیم‌کاری ----------
const scSolder = () => scSVG('لحیم‌کاری: دمای درست، لحیم کافی، لحیم سرد و بریج', [
  // ۱) قطعه و پد
  `${scaBoard()}
   ${pad(116, 100, 20, 16)}${pad(204, 100, 20, 16)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${ptag(160, 56, 'قطعه روی پدها بنشیند', SC2.gold, { fs: 9.6 })}${flow('M116 100 H204', 'sca-flow', '#ffe27a')}${scPin(40, 148, '1', '#ffe27a', 7.4)}${scPin(150, 148, '2', '#34c97a', 7.4)}${scPin(260, 148, 'PAD', '#9fb2d4', 7.4)}`,
  // ۲) دمای درست هویه
  `${scaBoard()}
   ${pad(116, 100, 20, 16)}${pad(204, 100, 20, 16)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${iron(128, 62, 30)}
   ${thermo(238, 74, '350°C')}
   ${ptag(160, 56, 'دمای ۳۲۰ تا ۳۵۰ درجه', SC2.gold, { fs: 9.4 })}${flow('M116 100 H204', 'sca-flow', '#ffe27a')}`,
  // ۳) لحیم کافی: دو سر قطعه
  `${scaBoard()}
   ${pad(116, 100, 20, 16)}${pad(204, 100, 20, 16)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${solderBlob(116, 100, 7)}${solderBlob(204, 100, 7)}
   ${tick(244, 62, 10)}
   ${ptag(160, 56, 'لحیم روی هر دو سر', SC2.ok, { fs: 9.4 })}${flow('M116 100 H204', 'sca-flow', '#34c97a')}`,
  // ۴) لحیم سرد: کدر و ترک‌خورده
  `${scaBoard()}
   ${pad(116, 100, 20, 16)}${pad(204, 100, 20, 16)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${solderBlob(116, 100, 7, 'sca-blob sca-blob-cold')}
   ${crack(116, 96, 1.1)}
   ${cross(244, 62, 10)}
   ${ptag(244, 90, 'لحیم سرد', SC2.bad, { fs: 9.4 })}${flow('M116 100 H204', 'sca-flow', '#f2635a')}`,
  // ۵) بریج: دو پا به هم چسبیده
  `${scaBoard()}
   ${pad(150, 100, 14, 12)}${pad(176, 100, 14, 12)}
   ${solderBlob(163, 100, 9)}
   ${spark(163, 86)}
   ${cross(238, 62, 10)}
   ${ptag(238, 90, 'بریج = اتصال کوتاه', SC2.bad, { fs: 9.2 })}${flow('M150 100 H176', 'sca-flow', '#f2635a')}${scHint([['دما', '۳۲۰–۳۵۰°'], ['لحیم', 'هر دو سر'], ['بریج', 'کوتاه']])}`
], ['قطعه روی پد', 'دمای هویه', 'لحیم درست', 'لحیم سرد', 'بریج']);

const scSupply = () => scSVG('آداپتور و ورودی برق: از پریز تا ریل‌های برد', [
  // ۱) آداپتور و سوکت
  `${scaBoard()}
   ${usbc(58, 100, 44, 20)}
   ${trace('M80 100 H124')}${flow('M80 100 H124')}
   ${fuseSMD(160, 100, 54, 22, '2A')}
   ${trace('M188 100 H252')}${flow('M188 100 H252')}
   ${ptag(160, 52, 'ورودی برق و فیوز', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'IN', '#ffe27a', 7.4)}${scPin(150, 148, 'OUT', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) اندازه‌گیری ورودی
  `${scaBoard()}
   ${usbc(122, 96, 44, 20)}
   ${gnd(214, 140)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '5.10 V', mode: 'V' })}
   ${probe(92, 118, 100, 96, SC2.bad)}${flow('M92 118 L100 96', 'sca-flow', '#7cf5c0')}${probe(92, 132, 214, 136, '#1a1f2b')}${flow('M92 132 L214 136', 'sca-flow', '#7cf5c0')}
   ${ptag(220, 60, 'آداپتور سالم است', SC2.ok, { fs: 9.2 })}`,
  // ۳) ریل بعد از رگولاتور
  `${scaBoard()}
   ${trace('M20 100 H120')}${flow('M20 100 H120')}${trace('M200 100 H300')}${flow('M200 100 H300')}
   ${sot223(160, 100, 'AMS1117')}
   ${gnd(240, 146)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '3.30 V', mode: 'V' })}
   ${probe(92, 118, 210, 100, SC2.bad)}${flow('M92 118 L210 100', 'sca-flow', '#7cf5c0')}${probe(92, 132, 240, 142, '#1a1f2b')}${flow('M92 132 L240 142', 'sca-flow', '#7cf5c0')}
   ${flow('M200 100 H300')}
   ${ptag(160, 52, 'ریل ۳.۳ ولت', SC2.ok, { fs: 9.2 })}`,
  // ۴) افت ولتاژ زیر بار
  `${scaBoard()}
   ${trace('M20 100 H120')}${flow('M20 100 H120')}${trace('M200 100 H300')}${flow('M200 100 H300')}
   ${sot223(160, 100, 'AMS1117')}
   ${indSMD(252, 100, 34, 18, '4R7')}
   ${heat(160, 94, 1.1)}
   ${thermo(226, 56, '82°C')}
   ${ptag(160, 154, 'زیر بار افت کرد', SC2.bad, { fs: 9.4 })}`,
  // ۵) خازن‌های تغذیه‌ی تازه
  `${scaBoard()}
   ${trace('M20 100 H120')}${flow('M20 100 H120')}${trace('M200 100 H300')}${flow('M200 100 H300')}
   ${sot223(160, 100, 'AMS1117')}
   ${capSMD(112, 100, 26, 16)}${capSMD(226, 100, 26, 16)}
   ${tick(238, 60, 10)}
   ${ptag(160, 152, 'ریل‌ها صاف شدند', SC2.ok, { fs: 9.4 })}${scHint([['ورودی', '۱۹V'], ['فیوز', 'سالم'], ['ریل', '۳.۳V']])}`
], ['ورودی و فیوز', 'ولتاژ ورودی', 'ریل ۳.۳ ولت', 'افت زیر بار', 'خازن‌های تازه']);

const scBoot = () => scSVG('بوت‌لوپ: لاگ کنسول، افت ولتاژ، ریست، فریمور و کلاک', [
  // ۱) لاگ کنسول
  `${consoleBox(30, 30, 260, 100, [['UART: Bad CRC', '#bcd0f0'], ['Watchdog reset', '#f5c542'], ['Booting... (loop)', '#f2635a']])}
   ${ptag(160, 152, 'لاگ UART را بخوان', SC2.soft, { fs: 10 })}${scPin(40, 148, 'TX', '#ffe27a', 7.4)}${scPin(150, 148, 'RX', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) افت ولتاژ زیر بار
  `${scaBoard()}
   ${trace('M20 96 H108')}${flow('M20 96 H108')}${trace('M212 96 H300')}${flow('M212 96 H300')}
   ${icChip(160, 96, 90, 42, 'SoC', 4)}
   ${capSMD(100, 96, 26, 16)}
   ${mm({ x: 8, y: 16, w: 88, h: 122, reading: '2.9 V', mode: 'V' })}
   ${probe(92, 112, 132, 78, SC2.bad)}${flow('M92 112 L132 78', 'sca-flow', '#7cf5c0')}${probe(92, 130, 190, 78, '#1a1f2b')}${flow('M92 130 L190 78', 'sca-flow', '#7cf5c0')}
   ${ptag(236, 56, 'زیر بار افت کرد', SC2.bad, { fs: 9.4 })}
   ${ptag(236, 78, 'ریل ۳.۳ ولت', SC2.soft, { fs: 9 })}`,
  // ۳) پالس ریست
  `${scaBoard()}
   ${icChip(160, 104, 90, 42, 'SoC', 4)}
   ${resSMD(160, 154, 34, 16, '10k')}
   ${trace('M160 126 V144', 3)}${flow('M160 126 V144')}
   ${path_wave(20, 44, 130, 8, 3, SC2.bad, 'sca-wave sca-wave-bad')}
   ${ptag(160, 176, 'ریست مکرر = راه‌اندازی دوباره', SC2.soft, { fs: 9.2 })}`,
  // ۴) فریمور و حافظه
  `${scaBoard()}
   ${icChip(90, 104, 70, 40, 'SoC', 4)}
   ${icChip(238, 104, 70, 40, 'FLASH', 4)}
   ${trace('M130 104 H200')}${flow('M130 104 H200')}
   ${lock(238, 56, 1.1)}
   ${ptag(160, 44, 'فریمور را دوباره بنویس', SC2.gold, { fs: 9.6 })}
   ${ptag(238, 150, 'بکاپ اول!', SC2.soft, { fs: 9 })}`,
  // ۵) کلاک و کریستال
  `${scaBoard()}
   ${icChip(110, 104, 76, 42, 'SoC', 4)}
   ${crystalSMD(246, 104, 54, 26, '25MHz')}
   ${capSMD(206, 104, 24, 14)}
   ${trace('M156 104 H200', 3)}${flow('M156 104 H200')}
   ${path_wave(30, 44, 120, 8, 5, SC2.ok)}
   ${tick(238, 62, 10)}${scHint([['UART', 'لاگ'], ['ریست', 'مکرر'], ['فریمور', 'بکاپ']])}`
], ['لاگ کنسول', 'افت ولتاژ', 'پالس ریست', 'فریمور', 'کلاک و کریستال']);

const resetGlyph = (x, y, cls = 'sca-reset') => spin(x, y, 13, SC2.bad, cls);

// ---------- صحنه‌ی ۱۲: ترتیب درست خطایابی ----------
const scOrder = () => scSVG('ترتیب درست خطایابی: برق، ریل، کلاک، ریست و بعد قطعه', [
  // ۱) اول برق
  `${scaBoard()}
   ${usbc(60, 100, 44, 20)}
   ${trace('M82 100 H131')}${flow('M82 100 H131')}
   ${fuseSMD(160, 100, 54, 22, '2A')}
   ${trace('M189 100 H270')}${flow('M189 100 H270')}
   ${ptag(160, 56, '۱) برق و فیوز', SC2.gold, { fs: 10 })}${scPin(40, 148, 'VIN', '#ffe27a', 7.4)}${scPin(150, 148, '3V3', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) بعد ریل‌ها
  `${scaBoard()}
   ${trace('M20 100 H87')}${flow('M20 100 H87')}
   ${capSMD(100, 100, 26, 16)}
   ${trace('M113 100 H140')}${flow('M113 100 H140')}
   ${sot223(160, 100, 'AMS1117')}
   ${trace('M180 100 H213')}${flow('M180 100 H213')}
   ${capSMD(226, 100, 26, 16)}
   ${trace('M239 100 H300')}${flow('M239 100 H300')}
   ${ptag(160, 56, '۲) ریل‌های ولتاژ', SC2.gold, { fs: 10 })}`,
  // ۳) بعد کلاک
  `${scaBoard()}
   ${icChip(160, 92, 90, 44, 'U1', 5)}
   ${crystalSMD(160, 150, 50, 24, '25MHz')}
   ${trace('M160 114 V138', 3)}${flow('M160 114 V138')}
   ${ptag(160, 56, '۳) کلاک ۲۵ مگاهرتز', SC2.gold, { fs: 9.6 })}`,
  // ۴) بعد ریست
  `${scaBoard()}
   ${icChip(160, 92, 90, 44, 'U1', 5)}
   ${resSMD(160, 150, 34, 16, '10k')}
   ${trace('M160 114 V142', 3)}${flow('M160 114 V142')}
   ${ptag(160, 56, '۴) پایه‌ی ریست', SC2.gold, { fs: 9.6 })}`,
  // ۵) آخر قطعه
  `${scaBoard()}
   ${icChip(160, 92, 90, 44, 'U1', 5)}
   ${trace('M150 116 H214 V110', 3)}${flow('M150 116 H214 V110')}
   ${sot23(238, 122, 'Q1', ['G', 'S', 'D'])}
   ${tick(58, 152, 11)}
   ${ptag(160, 56, '۵) تعویض قطعه', SC2.gold, { fs: 9.6 })}${scHint([['۱ برق', 'فیوز'], ['۲ ریل', 'ولتاژ'], ['۳ کلاک', 'ریست']])}`
], ['برق و فیوز', 'ریل‌های ولتاژ', 'کلاک', 'ریست', 'تعویض قطعه']);

const scUsb = () => scSVG('پورت USB: پنج ولت، پایه‌های دیتا و دیود محافظ', [
  // ۱) کانکتور و پایه‌ها
  `${scaBoard()}
   ${usbc(110, 96, 54, 24)}
   ${trace('M137 96 H190')}${flow('M137 96 H190')}
   ${trace('M96 108 V140')}${flow('M96 108 V140')}
   ${ptag(170, 52, 'کانکتور USB-C و پایه‌ها', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'VBUS', '#f2635a', 7.4)}${scPin(150, 148, 'D+', '#ffe27a', 7.4)}${scPin(260, 148, 'D−', '#7cf5c0', 7.4)}`,
  // ۲) پنج ولت روی VBUS
  `${scaBoard()}
   ${usbc(120, 96, 54, 24)}
   ${gnd(238, 146)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '5.02 V', mode: 'V' })}
   ${probe(92, 118, 112, 96, SC2.bad)}${flow('M92 118 L112 96', 'sca-flow', '#7cf5c0')}${probe(92, 132, 238, 142, '#1a1f2b')}${flow('M92 132 L238 142', 'sca-flow', '#7cf5c0')}
   ${ptag(170, 52, 'VBUS پنج ولت دارد', SC2.ok, { fs: 9.2 })}`,
  // ۳) خطوط دیتا به آی‌سی
  `${scaBoard()}
   ${usbc(96, 100, 50, 22)}
   ${trace('M121 100 H160')}${flow('M121 100 H160')}
   ${icChip(206, 100, 70, 40, 'U2', 4)}
   ${flow('M121 100 H171', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 52, 'دیتا به آی‌سی می‌رود', SC2.soft, { fs: 9.4 })}`,
  // ۴) دیود محافظ ESD
  `${scaBoard()}
   ${usbc(96, 100, 50, 22)}
   ${trace('M121 100 H160')}${flow('M121 100 H160')}
   ${icChip(206, 100, 70, 40, 'U2', 4)}
   ${trace('M140 100 V130', 3)}${flow('M140 100 V130')}
   ${diodeSMD(140, 146, 30, 16)}
   ${ptag(160, 52, 'دیود محافظ پورت', SC2.gold, { fs: 9.4 })}`,
  // ۵) دیود سوخته
  `${scaBoard()}
   ${usbc(96, 100, 50, 22)}
   ${trace('M121 100 H160')}${flow('M121 100 H160')}
   ${icChip(206, 100, 70, 40, 'U2', 4)}
   ${trace('M140 100 V130', 3)}${flow('M140 100 V130')}
   ${diodeSMD(140, 146, 30, 16)}
   ${spark(140, 132)}
   ${cross(238, 62, 10)}
   ${ptag(238, 90, 'ESD سوخته', SC2.bad, { fs: 9.2 })}${scHint([['VBUS', '۵V'], ['D+/D−', 'دیتا'], ['ESD', 'محافظ']])}`
], ['کانکتور USB', 'پنج ولت', 'خطوط دیتا', 'دیود محافظ', 'دیود سوخته']);

const scBacklight = () => scSVG('نور پس‌زمینه: ولتاژ LED، مبدل و فلکس نمایشگر', [
  // ۱) فلکس و آی‌سی نور
  `${scaBoard()}
   ${fpc(30, 100, 130, 100, 8)}
   ${icChip(210, 100, 80, 44, 'U1', 5)}
   ${ptag(160, 56, 'فلکس نمایشگر و آی‌سی نور', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'LED+', '#f2635a', 7.4)}${scPin(150, 148, 'LED−', '#9fb2d4', 7.4)}${scPin(260, 148, 'EN', '#ffe27a', 7.4)}`,
  // ۲) ولتاژ LED
  `${scaBoard()}
   ${fpc(30, 100, 130, 100, 8)}
   ${icChip(210, 100, 80, 44, 'U1', 5)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '18.6 V', mode: 'V' })}
   ${probe(92, 112, 132, 100, SC2.bad)}${flow('M92 112 L132 100', 'sca-flow', '#7cf5c0')}${probe(92, 130, 176, 130, '#1a1f2b')}${flow('M92 130 L176 130', 'sca-flow', '#7cf5c0')}
   ${gnd(176, 130)}
   ${ptag(160, 56, 'ولتاژ LED درست است', SC2.ok, { fs: 9.4 })}`,
  // ۳) سیم‌های فلکس
  `${scaBoard()}
   ${fpc(30, 100, 150, 100, 10)}
   ${crack(120, 94, 1)}
   ${ptag(160, 56, 'مسیر فلکس را بوق بزن', SC2.gold, { fs: 9.4 })}`,
  // ۴) مبدل سوخته
  `${scaBoard()}
   ${fpc(30, 100, 130, 100, 8)}
   ${icChip(210, 100, 80, 44, 'U1', 5)}
   ${spark(210, 84)}
   ${ptag(160, 56, 'آی‌سی مبدل سوخته', SC2.bad, { fs: 9.4 })}`,
  // ۵) نور برگشت
  `${scaBoard()}
   ${fpc(30, 100, 130, 100, 8)}
   ${icChip(210, 100, 80, 44, 'U1', 5)}
   ${flow('M132 100 H170', 'sca-flow', '#ffe27a')}
   ${tick(238, 62, 10)}
   ${ptag(160, 56, 'نور پس‌زمینه برگشت', SC2.ok, { fs: 9.4 })}${scHint([['LED', 'ولتاژ'], ['فلکس', 'مسیر'], ['مبدل', 'آی‌سی']])}`
], ['فلکس و آی‌سی', 'ولتاژ LED', 'بوق فلکس', 'مبدل سوخته', 'نور برگشت']);

// ---------- صحنه‌ی ۱۴: شارژ ----------
const scCharge = () => scSVG('شارژ نمی‌کند: ورودی، آی‌سی شارژ، مقاومت شنت و باتری', [
  // ۱) مسیر شارژ
  `${scaBoard()}
   ${usbc(50, 100, 46, 22)}
   ${trace('M73 100 H128')}${flow('M73 100 H128')}
   ${icChip(170, 100, 70, 40, 'U1', 4)}
   ${trace('M205 100 H236')}${flow('M205 100 H236')}
   ${battery(276, 100, 60, 22, 2)}
   ${ptag(160, 52, 'مسیر شارژ از پورت تا باتری', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'VBUS', '#f2635a', 7.4)}${scPin(150, 148, 'BAT', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) مقاومت شنت
  `${scaBoard()}
   ${usbc(50, 100, 46, 22)}
   ${trace('M73 100 H118')}${flow('M73 100 H118')}
   ${resSMD(146, 100, 44, 20, 'R010')}
   ${trace('M172 100 H196')}${flow('M172 100 H196')}
   ${icChip(238, 100, 66, 38, 'U1', 4)}
   ${ptag(160, 52, 'شنت جریان', SC2.gold, { fs: 9.4 })}`,
  // ۳) آی‌سی شارژ داغ
  `${scaBoard()}
   ${usbc(50, 100, 46, 22)}
   ${trace('M73 100 H128')}${flow('M73 100 H128')}
   ${icChip(170, 100, 70, 40, 'U1', 4)}
   ${heat(170, 94, 1.2)}
   ${thermo(244, 66, '74°C')}
   ${ptag(160, 52, 'آی‌سی شارژ داغ است', SC2.bad, { fs: 9.4 })}`,
  // ۴) باتری: ولتاژ و سلامت
  `${scaBoard()}
   ${battery(232, 100, 90, 30, 2)}
   ${gnd(170, 152)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '3.72 V', mode: 'V' })}
   ${probe(92, 118, 196, 96, SC2.bad)}${flow('M92 118 L196 96', 'sca-flow', '#7cf5c0')}${probe(92, 132, 170, 148, '#1a1f2b')}${flow('M92 132 L170 148', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 52, 'ولتاژ باتری را بسنج', SC2.soft, { fs: 9.4 })}`,
  // ۵) شارژ سالم
  `${scaBoard()}
   ${usbc(50, 100, 46, 22)}
   ${trace('M73 100 H128')}${flow('M73 100 H128')}
   ${icChip(170, 100, 70, 40, 'U1', 4)}
   ${trace('M205 100 H236')}${flow('M205 100 H236')}
   ${battery(276, 100, 60, 22, 4)}
   ${flow('M73 100 H236', 'sca-flow', '#ffe27a')}
   ${tick(238, 60, 10)}${scHint([['VBUS', 'ورودی'], ['شنت', 'جریان'], ['باتری', 'ولتاژ']])}`
], ['مسیر شارژ', 'شنت جریان', 'آی‌سی داغ', 'ولتاژ باتری', 'شارژ سالم']);

const scOverheat = () => scSVG('داغ شدن بی‌دلیل: پیدا کردن قطعه‌ی نشتی با حسگر و الکل', [
  // ۱) کدام قطعه داغ است؟
  `${scaBoard()}
   ${icChip(150, 100, 90, 44, 'U1', 5)}
   ${sot23(250, 100, 'Q1', ['G', 'S', 'D'])}
   ${heat(150, 94, 1.1)}
   ${thermo(96, 56, '78°C')}
   ${ptag(160, 152, 'کدام قطعه داغ می‌کند؟', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'VCC', '#f2635a', 7.4)}${scPin(150, 148, 'G', '#ffe27a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) تست با الکل
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 5)}
   ${heat(160, 94, 1.2)}
   <ellipse cx="160" cy="100" rx="52" ry="26" fill="#5b8cff" opacity=".18" class="sca-pulse"/>
   ${ptag(160, 152, 'الکل می‌ریزد و خشک می‌شود', SC2.soft, { fs: 9.2 })}`,
  // ۳) نشتی ریل
  `${scaBoard()}
   ${trace('M20 100 H120')}${flow('M20 100 H120')}${trace('M200 100 H300')}${flow('M200 100 H300')}
   ${icChip(160, 100, 80, 44, 'U1', 5)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '0.21 Ω', mode: 'Ω' })}
   ${probe(92, 118, 112, 96, SC2.bad)}${flow('M92 118 L112 96', 'sca-flow', '#7cf5c0')}${probe(92, 132, 210, 96, '#1a1f2b')}${flow('M92 132 L210 96', 'sca-flow', '#7cf5c0')}
   ${ptag(210, 152, 'ریل اتصال کوتاه دارد', SC2.bad, { fs: 9.2 })}`,
  // ۴) جدا کردن قطعه‌ی مشکوک
  `${scaBoard()}
   ${icChip(140, 100, 90, 44, 'U1', 5)}
   ${sot23(250, 100, 'Q1', ['G', 'S', 'D'])}
   ${arrow(250, 132, 250, 158, SC2.gold, 2)}${flow('M250 132 L250 158')}
   ${ptag(250, 174, 'این را بردار', SC2.gold, { fs: 8.8 })}`,
  // ۵) تعویض و تست
  `${scaBoard()}
   ${icChip(140, 100, 90, 44, 'U1', 5)}
   ${sot23(250, 100, 'Q1', ['G', 'S', 'D'])}
   ${capSMD(88, 100, 26, 16)}
   ${tick(238, 62, 10)}
   ${ptag(160, 152, 'دما برگشت به حالت عادی', SC2.ok, { fs: 9.2 })}${scHint([['الکل', 'تبخیر'], ['ریل', 'کوتاه'], ['قطعه', 'مقصر']])}`
], ['کدام قطعه داغ است', 'تست با الکل', 'نشتی ریل', 'جدا کردن قطعه', 'تعویض و تست']);

const scOsc = () => scSVG('کریستال و نوسان‌ساز: خازن‌های بار، موج و دقت فرکانس', [
  // ۱) کریستال و خازن‌های بار
  `${scaBoard()}
   ${crystalSMD(160, 100, 58, 28, '25MHz')}
   ${capSMD(112, 100, 24, 14)}${capSMD(208, 100, 24, 14)}
   ${trace('M112 100 H131', 3)}${flow('M112 100 H131')}${trace('M189 100 H208', 3)}${flow('M189 100 H208')}
   ${ptag(160, 56, 'کریستال با دو خازن بار', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'XTAL1', '#ffe27a', 7.4)}${scPin(150, 148, 'XTAL2', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) موج کلاک
  `${scaBoard()}
   ${crystalSMD(160, 100, 58, 28, '25MHz')}
   ${capSMD(112, 100, 24, 14)}${capSMD(208, 100, 24, 14)}
   ${path_wave(30, 40, 120, 8, 5, SC2.ok)}
   ${ptag(160, 152, 'موج ۲۵ مگاهرتز', SC2.ok, { fs: 9.4 })}`,
  // ۳) خازن بار ترک‌خورده
  `${scaBoard()}
   ${crystalSMD(160, 100, 58, 28, '25MHz')}
   ${capSMD(112, 100, 24, 14)}
   ${crack(112, 94, 1.1)}
   ${path_wave(30, 40, 120, 3, 4, SC2.bad, 'sca-wave sca-wave-bad')}
   ${ptag(160, 152, 'موج خوابیده = خازن خراب', SC2.bad, { fs: 9.2 })}`,
  // ۴) کریستال شکسته
  `${scaBoard()}
   ${crystalSMD(160, 100, 58, 28, '25MHz')}
   ${crack(160, 92, 1.3)}
   ${ptag(160, 152, 'بدنه ترک خورده', SC2.bad, { fs: 9.4 })}`,
  // ۵) کریستال تازه
  `${scaBoard()}
   ${crystalSMD(160, 100, 58, 28, '25MHz')}
   ${capSMD(112, 100, 24, 14)}${capSMD(208, 100, 24, 14)}
   ${path_wave(30, 40, 120, 8, 5, SC2.ok)}
   ${tick(238, 62, 10)}${scHint([['XTAL', '۲۵MHz'], ['بار', 'دو خازن'], ['موج', 'سینوسی']])}`
], ['کریستال و خازن‌ها', 'موج کلاک', 'خازن بار خراب', 'کریستال شکسته', 'کریستال تازه']);

const scLcd = () => scSVG('نمایشگر LCD سگمنتی: شیشه، فلکس و خطوط نمایشگر', [
  // ۱) شیشه و فلکس
  `${scaBoard()}
   <rect x="70" y="56" width="180" height="70" rx="8" fill="#0f2233" stroke="#2a4a6a" stroke-width="2"/>
   <text x="160" y="100" text-anchor="middle" font-size="26" font-weight="800" fill="#7cf5c0" direction="ltr">88:88</text>
   ${fpc(120, 126, 200, 156, 8)}
   ${ptag(160, 40, 'شیشه‌ی LCD و فلکس', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'SEG', '#ffe27a', 7.4)}${scPin(150, 148, 'COM', '#7cf5c0', 7.4)}${scPin(260, 148, 'VCC', '#f2635a', 7.4)}`,
  // ۲) بوق مسیرهای فلکس
  `${scaBoard()}
   <rect x="70" y="56" width="180" height="70" rx="8" fill="#0f2233" stroke="#2a4a6a" stroke-width="2"/>
   ${fpc(120, 126, 200, 156, 8)}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.3 Ω', mode: 'beep', beep: true })}
   ${probe(92, 108, 122, 128, SC2.bad)}${flow('M92 108 L122 128', 'sca-flow', '#7cf5c0')}${probe(92, 126, 198, 154, '#1a1f2b')}${flow('M92 126 L198 154', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 40, 'مسیر فلکس سالم است', SC2.ok, { fs: 9.4 })}`,
  // ۳) خطوط روی شیشه
  `${scaBoard()}
   <rect x="70" y="56" width="180" height="70" rx="8" fill="#0f2233" stroke="#2a4a6a" stroke-width="2"/>
   <text x="160" y="100" text-anchor="middle" font-size="26" font-weight="800" fill="#7cf5c0" direction="ltr">88:88</text>
   ${crack(160, 92, 1.2)}
   ${ptag(160, 40, 'خط افتاده = شیشه یا اتصال', SC2.bad, { fs: 9.2 })}`,
  // ۴) آی‌سی درایور
  `${scaBoard()}
   ${icChip(160, 76, 90, 44, 'U1', 5)}
   ${trace('M112 118 H208', 3)}${flow('M112 118 H208')}
   ${fpc(112, 132, 208, 132, 8)}
   ${ptag(160, 40, 'آی‌سی درایور LCD', SC2.gold, { fs: 9.4 })}`,
  // ۵) نمایشگر تازه
  `${scaBoard()}
   <rect x="70" y="56" width="180" height="70" rx="8" fill="#0f2233" stroke="#2a4a6a" stroke-width="2"/>
   <text x="160" y="100" text-anchor="middle" font-size="26" font-weight="800" fill="#7cf5c0" direction="ltr">12:30</text>
   ${fpc(120, 126, 200, 156, 8)}
   ${tick(252, 60, 10)}${scHint([['شیشه', 'سالم'], ['فلکس', 'مسیر'], ['درایور', 'آی‌سی']])}`
], ['شیشه و فلکس', 'بوق مسیرها', 'خطوط شیشه', 'آی‌سی درایور', 'نمایشگر تازه']);

const scEthernet = () => scSVG('پورت اترنت و مگجک: ترانس، زوج سیم و لینک', [
  // ۱) سوکت RJ45 و ترانس
  `${scaBoard()}
   ${rj45(68, 96, 56, 44)}
   ${trace('M96 118 H130')}${flow('M96 118 H130')}
   ${coilBig(158, 118, 20)}
   ${trace('M178 118 H222')}${flow('M178 118 H222')}
   ${icChip(258, 118, 62, 40, 'U1', 4)}
   ${ptag(160, 46, 'سوکت، ترانس و آی‌سی', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'TX+', '#ffe27a', 7.4)}${scPin(150, 148, 'RX+', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) زوج سیم‌ها
  `${scaBoard()}
   ${rj45(68, 96, 56, 44)}
   ${trace('M96 118 H130')}${flow('M96 118 H130')}
   ${coilBig(158, 118, 20)}
   ${trace('M178 118 H222')}${flow('M178 118 H222')}
   ${flow('M96 118 H178', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 46, 'سیگنال از سوکت به ترانس', SC2.soft, { fs: 9.2 })}`,
  // ۳) کریستال و آی‌سی
  `${scaBoard()}
   ${icChip(160, 96, 90, 44, 'U1', 5)}
   ${crystalSMD(160, 154, 52, 24, '25MHz')}
   ${trace('M160 118 V142', 3)}${flow('M160 118 V142')}
   ${ptag(160, 46, 'کلاک ۲۵ مگاهرتز', SC2.gold, { fs: 9.4 })}`,
  // ۴) اتصال کوتاه خطوط
  `${scaBoard()}
   ${rj45(68, 96, 56, 44)}
   ${trace('M96 118 H130')}${flow('M96 118 H130')}
   ${coilBig(158, 118, 20)}
   ${spark(158, 132)}
   ${ptag(160, 46, 'خطوط به هم چسبیده', SC2.bad, { fs: 9.4 })}`,
  // ۵) لینک برقرار شد
  `${scaBoard()}
   ${rj45(68, 96, 56, 44)}
   ${trace('M96 118 H130')}${flow('M96 118 H130')}
   ${coilBig(158, 118, 20)}
   ${trace('M178 118 H222')}${flow('M178 118 H222')}
   ${icChip(258, 118, 62, 40, 'U1', 4)}
   ${flow('M96 118 H222', 'sca-flow', '#ffe27a')}
   ${tick(64, 56, 10)}${scHint([['سوکت', 'RJ45'], ['ترانس', 'مگجک'], ['لینک', 'LED']])}`
], ['سوکت و ترانس', 'زوج سیم', 'کریستال', 'اتصال کوتاه', 'لینک برقرار']);

const scFirmware = () => scSVG('فریمور خراب: شناسه‌ی تراشه، قفل نوشتن و ریکاوری', [
  // ۱) لاگ بوت
  `${consoleBox(30, 60, 260, 84, [['boot: ROM ok', '#7cf5c0'], ['loading kernel...', '#bcd0f0'], ['ERROR: bad magic', '#f2635a']])}
   ${ptag(160, 40, 'لاگ بوت را بخوان', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'CS', '#ffe27a', 7.4)}${scPin(150, 148, 'CLK', '#7cf5c0', 7.4)}${scPin(260, 148, 'VCC', '#f2635a', 7.4)}`,
  // ۲) شناسه‌ی تراشه
  `${scaBoard()}
   ${icChip(160, 100, 96, 48, 'U1', 6)}
   ${ptag(160, 56, 'شناسه‌ی تراشه را بخوان', SC2.soft, { fs: 9.4 })}`,
  // ۳) قفل نوشتن
  `${scaBoard()}
   ${icChip(160, 100, 96, 48, 'U1', 6)}
   ${lock(236, 92, 1.1)}
   ${ptag(160, 56, 'فلش قفل است', SC2.bad, { fs: 9.4 })}`,
  // ۴) پاک کردن و نوشتن
  `${scaBoard()}
   ${icChip(160, 100, 96, 48, 'U1', 6)}
   ${fpc(120, 130, 200, 160, 8)}
   ${flow('M160 124 V130', 'sca-flow', '#ffe27a')}
   ${ptag(160, 56, 'با پروگرامر بنویس', SC2.gold, { fs: 9.4 })}`,
  // ۵) بوت سالم
  `${consoleBox(30, 60, 260, 84, [['boot: ROM ok', '#7cf5c0'], ['loading kernel...', '#bcd0f0'], ['boot OK', '#7cf5c0']])}
   ${tick(238, 150, 11)}${scHint([['لاگ', 'بوت'], ['ID', 'تراشه'], ['قفل', 'نوشتن']])}`
], ['لاگ بوت', 'شناسه‌ی تراشه', 'قفل نوشتن', 'پاک و نوشتن', 'بوت سالم']);

// ---------- صحنه‌ی ۲۰: برد روشن نمی‌شود ----------
const scNoPower = () => scSVG('برد روشن نمی‌شود: ورودی، فیوز، ریل‌ها و LED پاور', [
  // ۱) ورودی برق
  `${scaBoard()}
   ${usbc(54, 100, 46, 22)}
   ${trace('M77 100 H120')}${flow('M77 100 H120')}
   ${fuseSMD(160, 100, 54, 22, '2A')}
   ${trace('M187 100 H252')}${flow('M187 100 H252')}
   ${ptag(160, 52, 'ورودی و فیوز را بسنج', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'IN', '#ffe27a', 7.4)}${scPin(150, 148, '3V3', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) ولتاژ ورودی
  `${scaBoard()}
   ${usbc(120, 96, 46, 22)}
   ${gnd(238, 146)}
   ${mm({ x: 8, y: 20, w: 88, h: 118, reading: '5.05 V', mode: 'V' })}
   ${probe(92, 118, 112, 96, SC2.bad)}${flow('M92 118 L112 96', 'sca-flow', '#7cf5c0')}${probe(92, 132, 238, 142, '#1a1f2b')}${flow('M92 132 L238 142', 'sca-flow', '#7cf5c0')}
   ${ptag(170, 52, 'ورودی سالم', SC2.ok, { fs: 9.2 })}`,
  // ۳) ریل ۳.۳ ولت
  `${scaBoard()}
   ${trace('M20 100 H116')}${flow('M20 100 H116')}${trace('M204 100 H300')}${flow('M204 100 H300')}
   ${sot223(160, 100, 'AMS1117')}
   ${capSMD(112, 100, 26, 16)}${capSMD(228, 100, 26, 16)}
   ${ptag(160, 52, 'ریل‌ها را یکی‌یکی بسنج', SC2.gold, { fs: 9.4 })}`,
  // ۴) LED پاور خاموش
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 5)}
   ${ledTHT(246, 100, 12, '#ff5b4a', '', false)}
   ${cross(238, 62, 10)}
   ${ptag(160, 152, 'LED پاور خاموش است', SC2.bad, { fs: 9.4 })}`,
  // ۵) ریل برگشت
  `${scaBoard()}
   ${trace('M20 100 H116')}${flow('M20 100 H116')}${trace('M204 100 H300')}${flow('M204 100 H300')}
   ${sot223(160, 100, 'AMS1117')}
   ${ledTHT(246, 100, 12)}
   ${tick(238, 62, 10)}
   ${ptag(160, 152, 'برد روشن شد', SC2.ok, { fs: 9.4 })}${scHint([['فیوز', 'ورودی'], ['ریل', 'یکی‌یکی'], ['LED', 'پاور']])}`
], ['ورودی و فیوز', 'ولتاژ ورودی', 'ریل‌ها', 'LED پاور', 'برد روشن شد']);

// ---------- صحنه‌ی داغ شدن (اصلاح: پراب روی ریل و اتصالات) ----------
const scColdJoint = () => scSVG('لحیم سرد: کدری، ترک و تماس لحظه‌ای', [
  // ۱) ظاهر لحیم سرد
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${pad(200, 100, 18, 14)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${solderBlob(120, 100, 6, 'sca-blob sca-blob-cold')}
   ${ptag(160, 56, 'لحیم کدر و مات', SC2.bad, { fs: 9.4 })}${scPin(40, 148, '1', '#ffe27a', 7.4)}${scPin(150, 148, '2', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) ترک روی لحیم
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${pad(200, 100, 18, 14)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${solderBlob(120, 100, 6, 'sca-blob sca-blob-cold')}
   ${crack(120, 96, 1.2)}
   ${ptag(160, 56, 'ترک دور پایه', SC2.gold, { fs: 9.4 })}`,
  // ۳) عدد پرنده
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${pad(200, 100, 18, 14)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${solderBlob(120, 100, 6, 'sca-blob sca-blob-cold')}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: 'OL↔9.8k', mode: 'Ω' })}
   ${probe(92, 112, 120, 100, SC2.bad)}${flow('M92 112 L120 100', 'sca-flow', '#7cf5c0')}${probe(92, 130, 200, 100, '#1a1f2b')}${flow('M92 130 L200 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 56, 'عدد می‌پرد', SC2.bad, { fs: 9.4 })}`,
  // ۴) تماس لحظه‌ای
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${pad(200, 100, 18, 14)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${spark(120, 92)}
   ${ptag(160, 56, 'با تکان دادن قطع می‌شود', SC2.soft, { fs: 9.2 })}`,
  // ۵) نو کردن لحیم
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${pad(200, 100, 18, 14)}
   ${resSMD(160, 100, 44, 20, '103')}
   ${solderBlob(120, 100, 6)}${solderBlob(200, 100, 6)}
   ${iron(132, 70, 28)}
   ${tick(238, 62, 10)}${scHint([['لحیم', 'کدر'], ['ترک', 'دور پایه'], ['عدد', 'می‌پرد']])}`
], ['لحیم کدر', 'ترک روی لحیم', 'عدد پرنده', 'تماس لحظه‌ای', 'لحیم تازه']);

// ---------- صحنه‌ی ۲۲: آب‌خوردگی ----------
const scCorrosion = () => scSVG('آب‌خوردگی و زنگ‌زدگی: پاک‌سازی، مسیر سوخته و تعویض قطعه', [
  // ۱) زنگ روی برد
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 5)}
   <circle cx="200" cy="120" r="14" fill="#6b4a1f" opacity=".55" class="sca-pulse"/>
   <circle cx="120" cy="80" r="9" fill="#6b4a1f" opacity=".5" class="sca-pulse"/>
   ${ptag(160, 56, 'زنگ و اکسید روی پدها', SC2.bad, { fs: 9.4 })}${scPin(40, 148, 'VCC', '#f2635a', 7.4)}${scPin(150, 148, 'GND', '#9fb2d4', 7.4)}${scPin(260, 148, 'IO', '#ffe27a', 7.4)}`,
  // ۲) پاک‌سازی با الکل
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 5)}
   <ellipse cx="160" cy="110" rx="70" ry="34" fill="#5b8cff" opacity=".16"/>
   ${ptag(160, 56, 'با الکل ایزوپروپیل بشور', SC2.soft, { fs: 9.4 })}`,
  // ۳) مسیر سوخته
  `${scaBoard()}
   ${trace('M20 100 H110')}${flow('M20 100 H110')}${trace('M210 100 H300')}${flow('M210 100 H300')}
   ${crack(160, 96, 1.3)}
   ${ptag(160, 56, 'مسیر زیر زنگ خورده', SC2.bad, { fs: 9.4 })}`,
  // ۴) پایه‌ی آی‌سی خورده
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 5)}
   ${heat(160, 96, 1)}
   ${ptag(160, 56, 'پایه‌های خورده', SC2.bad, { fs: 9.4 })}`,
  // ۵) ترمیم
  `${scaBoard()}
   ${trace('M20 100 H110')}${flow('M20 100 H110')}${trace('M210 100 H300')}${flow('M210 100 H300')}
   ${lead('M110 100 C140 80 180 80 210 100', SC2.cu)}
   ${solderBlob(110, 100, 5)}${solderBlob(210, 100, 5)}
   ${tick(238, 62, 10)}
   ${ptag(160, 56, 'وایر و لحیم تازه', SC2.ok, { fs: 9.4 })}${scHint([['الکل', 'شست‌وشو'], ['زنگ', 'اکسید'], ['وایر', 'بازسازی']])}`
], ['زنگ و اکسید', 'پاک‌سازی', 'مسیر سوخته', 'پایه‌ی خورده', 'ترمیم']);

// ---------- صحنه‌ی ۲۳: نویز ----------
const scNoise = () => scSVG('نویز و پرش تصویر: خازن‌های صافی، زمین و فریت بید', [
  // ۱) موج نویزدار
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 5)}
   ${path_wave(30, 46, 120, 8, 6, SC2.bad, 'sca-wave sca-wave-bad')}
   ${ptag(160, 152, 'روی ریل نویز است', SC2.bad, { fs: 9.4 })}${scPin(40, 148, 'VCC', '#f2635a', 7.4)}${scPin(150, 148, 'GND', '#9fb2d4', 7.4)}${scPin(260, 148, 'FB', '#ffe27a', 7.4)}`,
  // ۲) خازن‌های صافی
  `${scaBoard()}
   ${trace('M28 100 H107')}${flow('M28 100 H107')}
   ${capSMD(120, 100, 26, 16)}${trace('M133 100 H147')}${flow('M133 100 H147')}
   ${capSMD(160, 100, 26, 16)}${trace('M173 100 H187')}${flow('M173 100 H187')}
   ${capSMD(200, 100, 26, 16)}
   ${trace('M213 100 H292')}${flow('M213 100 H292')}
   ${ptag(160, 152, 'خازن‌های کنار ریل', SC2.gold, { fs: 9.4 })}`,
  // ۳) زمین شناور
  `${scaBoard()}
   ${icChip(160, 92, 90, 44, 'U1', 5)}
   ${trace('M160 114 V146', 3)}${flow('M160 114 V146')}
   ${gnd(160, 146)}
   ${ptag(160, 46, 'زمین درست وصل باشد', SC2.gold, { fs: 9.4 })}`,
  // ۴) فریت بید
  `${scaBoard()}
   ${trace('M28 100 H142')}${flow('M28 100 H142')}
   ${indSMD(160, 100, 36, 18, 'FB')}
   ${trace('M178 100 H292')}${flow('M178 100 H292')}
   ${ptag(160, 56, 'فریت بید نویز را می‌بلعد', SC2.soft, { fs: 9.2 })}`,
  // ۵) موج صاف
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 5)}
   ${path_wave(30, 46, 120, 4, 6, SC2.ok)}
   ${tick(238, 62, 10)}${scHint([['ریل', 'نویز'], ['خازن', 'صافی'], ['فریت', 'بید']])}`
], ['نویز روی ریل', 'خازن‌های صافی', 'زمین', 'فریت بید', 'موج صاف']);

const scSwitch = () => scSVG('کلید و دکمه: تست پیوستگی، زنگ‌زدگی و تعویض کلید', [
  // ۱) کلید روی برد
  `${scaBoard()}
   ${trace('M24 100 H128')}${flow('M24 100 H128')}${trace('M192 100 H296')}${flow('M192 100 H296')}
   ${tactSwitch(160, 100, 30)}
   ${ptag(160, 52, 'کلید فشاری روی برد', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'A', '#ffe27a', 7.4)}${scPin(150, 148, 'B', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) تست پایه‌ها
  `${scaBoard()}
   ${trace('M24 100 H128')}${flow('M24 100 H128')}${trace('M192 100 H296')}${flow('M192 100 H296')}
   ${tactSwitch(160, 100, 30)}
   ${mm({ x: 200, y: 40, w: 96, h: 120, reading: 'OL', mode: 'beep' })}
   ${probe(212, 130, 146, 118, SC2.bad)}${flow('M212 130 L146 118', 'sca-flow', '#7cf5c0')}${probe(214, 146, 174, 118, '#1a1f2b')}${flow('M214 146 L174 118', 'sca-flow', '#7cf5c0')}
   ${ptag(66, 52, 'بدون فشار باید OL باشد', SC2.soft, { fs: 9.2 })}`,
  // ۳) با فشار بوق می‌دهد
  `${scaBoard()}
   ${trace('M24 100 H128')}${flow('M24 100 H128')}${trace('M192 100 H296')}${flow('M192 100 H296')}
   ${tactSwitch(160, 100, 30)}
   ${arrow(160, 66, 160, 82, SC2.gold, 2)}${flow('M160 66 L160 82')}
   ${mm({ x: 200, y: 40, w: 96, h: 120, reading: '0.02 Ω', mode: 'beep', beep: true })}
   ${probe(212, 130, 146, 118, SC2.bad)}${flow('M212 130 L146 118', 'sca-flow', '#7cf5c0')}${probe(214, 146, 174, 118, '#1a1f2b')}${flow('M214 146 L174 118', 'sca-flow', '#7cf5c0')}
   ${tick(60, 60, 10)}
   ${ptag(66, 90, 'فشار بده', SC2.ok, { fs: 9.2 })}`,
  // ۴) زنگ‌زدگی و تماس بد
  `${scaBoard()}
   ${trace('M24 100 H128')}${flow('M24 100 H128')}${trace('M192 100 H296')}${flow('M192 100 H296')}
   ${tactSwitch(160, 100, 30)}
   <circle cx="160" cy="100" r="19" fill="#6b4a1f" opacity=".42"/>
   ${spark(160, 84)}
   ${cross(238, 66, 10)}
   ${ptag(238, 96, 'زنگ‌زده', SC2.bad, { fs: 9.2 })}`,
  // ۵) کلید تازه
  `${scaBoard()}
   ${trace('M24 100 H128')}${flow('M24 100 H128')}${trace('M192 100 H296')}${flow('M192 100 H296')}
   ${tactSwitch(160, 100, 30)}
   ${resSMD(240, 100, 30, 14, '10k')}
   ${tick(60, 60, 10)}${scHint([['بدون فشار', 'OL'], ['فشار', 'پیوستگی'], ['زنگ', 'اکسید']])}`
], ['کلید روی برد', 'تست پایه‌ها', 'فشار و بوق', 'زنگ‌زدگی', 'کلید تازه']);

const scSpiFlash = () => scSVG('حافظه‌ی SPI: هشت پایه، سیگنال‌ها و شناسه‌ی تراشه', [
  // ۱) تراشه‌ی فلش
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 8)}
   ${ptag(160, 56, 'تراشه‌ی فلش SPI', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'CS', '#ffe27a', 7.4)}${scPin(150, 148, 'CLK', '#7cf5c0', 7.4)}${scPin(260, 148, 'MOSI', '#34c97a', 7.4)}`,
  // ۲) خطوط CS و CLK
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 8)}
   ${trace('M20 84 H110')}${flow('M20 84 H110')}${trace('M20 118 H110')}${flow('M20 118 H110')}
   ${flow('M20 84 H110', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 56, 'CS و CLK باید بالا و پایین بروند', SC2.soft, { fs: 9 })}`,
  // ۳) خطوط دیتا
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 8)}
   ${trace('M210 84 H300')}${flow('M210 84 H300')}${trace('M210 118 H300')}${flow('M210 118 H300')}
   ${flow('M210 84 H300', 'sca-flow', '#ffe27a')}
   ${ptag(160, 56, 'MOSI و MISO', SC2.soft, { fs: 9.2 })}`,
  // ۴) بدون پاسخ
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 8)}
   ${cross(238, 62, 10)}
   ${ptag(238, 90, 'شناسه نمی‌خواند', SC2.bad, { fs: 9.2 })}`,
  // ۵) پروگرامر
  `${scaBoard()}
   ${icChip(160, 100, 90, 44, 'U1', 8)}
   ${fpc(120, 130, 200, 160, 6)}
   ${flow('M160 124 V130', 'sca-flow', '#ffe27a')}
   ${tick(238, 62, 10)}${scHint([['CS', 'انتخاب'], ['CLK', 'ساعت'], ['MOSI', 'دیتا']])}`
], ['تراشه‌ی فلش', 'CS و CLK', 'خطوط دیتا', 'بدون پاسخ', 'پروگرامر']);

// ---------- صحنه‌ی ۲۶: پورت دیباگ ----------
const scJtag = () => scSVG('پورت دیباگ JTAG/SWD: پایه‌ها، شناسه و اتصال نرم‌افزار', [
  // ۱) هدر دیباگ
  `${scaBoard()}
   ${icChip(150, 92, 84, 42, 'U1', 5)}
   ${trace('M150 118 V140', 3)}${flow('M150 118 V140')}
   ${fpc(96, 152, 216, 152, 8)}
   ${ptag(160, 46, 'پایه‌های SWD روی برد', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'SWDIO', '#ffe27a', 7.4)}${scPin(150, 148, 'SWCLK', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) پایه‌های تغذیه و زمین
  `${scaBoard()}
   ${icChip(150, 92, 84, 42, 'U1', 5)}
   ${trace('M150 118 V140', 3)}${flow('M150 118 V140')}
   ${fpc(96, 152, 216, 152, 8)}
   ${gnd(240, 152)}
   ${trace('M216 152 H240', 3)}${flow('M216 152 H240')}
   ${ptag(160, 46, 'VCC و GND را وصل کن', SC2.soft, { fs: 9.4 })}`,
  // ۳) خطوط SWDIO/SWCLK
  `${scaBoard()}
   ${icChip(160, 92, 84, 42, 'U1', 5)}
   ${trace('M160 118 V140', 3)}${flow('M160 118 V140')}
   ${fpc(100, 152, 220, 152, 8)}
   ${flow('M100 152 H220', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 46, 'SWDIO و SWCLK', SC2.gold, { fs: 9.4 })}`,
  // ۴) قفل امنیتی
  `${scaBoard()}
   ${icChip(150, 100, 90, 44, 'U1', 6)}
   ${lock(240, 92, 1.1)}
   ${ptag(160, 46, 'خواندن قفل است', SC2.bad, { fs: 9.4 })}`,
  // ۵) اتصال برقرار
  `${scaBoard()}
   ${icChip(150, 92, 84, 42, 'U1', 5)}
   ${trace('M150 118 V140', 3)}${flow('M150 118 V140')}
   ${fpc(100, 152, 220, 152, 8)}
   ${flow('M100 152 H220', 'sca-flow', '#ffe27a')}
   ${tick(250, 66, 10)}
   ${ptag(160, 46, 'اتصال برقرار شد', SC2.ok, { fs: 9.4 })}${scHint([['VCC', '۳.۳V'], ['SWDIO', 'داده'], ['SWCLK', 'ساعت']])}`
], ['هدر دیباگ', 'تغذیه و زمین', 'خطوط SWD', 'قفل امنیتی', 'اتصال برقرار']);

const scLedStrip = () => scSVG('نوار LED و نور پس‌زمینه: ولتاژ، ماسفت درایور و LED سوخته', [
  // ۱) نوار LED
  `${scaBoard()}
   ${trace('M28 100 H52')}${flow('M28 100 H52')}${trace('M248 100 H296')}${flow('M248 100 H296')}
   ${ledSMD(70, 100, 26, 18, '#ffd23f')}${ledSMD(110, 100, 26, 18, '#ffd23f')}
   ${ledSMD(150, 100, 26, 18, '#ffd23f')}${ledSMD(190, 100, 26, 18, '#ffd23f')}
   ${ptag(160, 52, 'نوار LED', SC2.gold, { fs: 9.6 })}${scPin(40, 148, '12V', '#f2635a', 7.4)}${scPin(150, 148, 'G', '#ffe27a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) درایور ماسفت
  `${scaBoard()}
   ${trace('M28 100 H52')}${flow('M28 100 H52')}
   ${ledSMD(70, 100, 26, 18, '#ffd23f')}${ledSMD(110, 100, 26, 18, '#ffd23f')}
   ${trace('M132 100 H183')}${flow('M132 100 H183')}
   ${sot23(206, 100, 'Q1', ['G', 'S', 'D'])}
   ${trace('M228 100 H296')}${flow('M228 100 H296')}
   ${ptag(160, 52, 'ماسفت درایور LED', SC2.gold, { fs: 9.4 })}`,
  // ۳) LED سوخته
  `${scaBoard()}
   ${trace('M28 100 H52')}${flow('M28 100 H52')}
   ${ledSMD(70, 100, 26, 18, '#ffd23f')}${ledSMD(110, 100, 26, 18, '#33415e')}
   ${ledSMD(150, 100, 26, 18, '#ffd23f')}${ledSMD(190, 100, 26, 18, '#ffd23f')}
   ${spark(110, 86)}
   ${cross(238, 66, 10)}
   ${ptag(238, 96, 'یک LED سوخته', SC2.bad, { fs: 9.2 })}`,
  // ۴) ولتاژ نوار
  `${scaBoard()}
   ${trace('M28 100 H52')}${flow('M28 100 H52')}
   ${ledSMD(70, 100, 26, 18, '#ffd23f')}${ledSMD(110, 100, 26, 18, '#ffd23f')}
   ${ledSMD(150, 100, 26, 18, '#ffd23f')}${ledSMD(190, 100, 26, 18, '#ffd23f')}
   ${trace('M248 100 H296')}${flow('M248 100 H296')}
   ${mm({ x: 196, y: 26, w: 96, h: 120, reading: '18.6 V', mode: 'V' })}
   ${probe(210, 118, 66, 84, SC2.bad)}${flow('M210 118 L66 84', 'sca-flow', '#7cf5c0')}${probe(212, 136, 208, 116, '#1a1f2b')}${flow('M212 136 L208 116', 'sca-flow', '#7cf5c0')}
   ${ptag(66, 52, 'ولتاژ نوار را بسنج', SC2.soft, { fs: 9.2 })}`,
  // ۵) نوار سالم
  `${scaBoard()}
   ${trace('M28 100 H52')}${flow('M28 100 H52')}${trace('M248 100 H296')}${flow('M248 100 H296')}
   ${ledSMD(70, 100, 26, 18, '#ffd23f')}${ledSMD(110, 100, 26, 18, '#ffd23f')}
   ${ledSMD(150, 100, 26, 18, '#ffd23f')}${ledSMD(190, 100, 26, 18, '#ffd23f')}
   ${flow('M28 100 H296', 'sca-flow', '#ffe27a')}
   ${tick(238, 62, 10)}${scHint([['نوار', 'ولتاژ'], ['ماسفت', 'درایور'], ['LED', 'سوخته']])}`
], ['نوار LED', 'ماسفت درایور', 'LED سوخته', 'ولتاژ نوار', 'نوار سالم']);

const scPump = () => scSVG('پمپ و فن: ماسفت درایور، دیود هرزگرد و ولتاژ موتور', [
  // ۱) موتور و ماسفت
  `${scaBoard()}
   ${trace('M28 100 H56')}${flow('M28 100 H56')}${trace('M104 100 H150')}${flow('M104 100 H150')}${trace('M184 100 H300')}${flow('M184 100 H300')}
   ${coilBig(80, 100, 22)}
   ${sot23(190, 100, 'Q1', ['G', 'S', 'D'])}
   ${ptag(160, 52, 'موتور و ماسفت درایور', SC2.gold, { fs: 9.4 })}${scPin(40, 148, 'G', '#ffe27a', 7.4)}${scPin(150, 148, 'D', '#34c97a', 7.4)}${scPin(260, 148, 'S', '#9fb2d4', 7.4)}`,
  // ۲) دیود هرزگرد موازی موتور
  `${scaBoard()}
   ${trace('M28 100 H56')}${flow('M28 100 H56')}${trace('M104 100 H150')}${flow('M104 100 H150')}
   ${coilBig(80, 100, 22)}
   ${trace('M56 100 V142 H124')}${flow('M56 100 V142 H124')}${trace('M158 142 H104')}${flow('M158 142 H104')}
   ${diodeSMD(141, 142, 30, 16)}
   ${ptag(160, 52, 'دیود هرزگرد موازی موتور', SC2.gold, { fs: 9 })}`,
  // ۳) ولتاژ موتور
  `${scaBoard()}
   ${trace('M28 100 H56')}${flow('M28 100 H56')}${trace('M104 100 H150')}${flow('M104 100 H150')}
   ${coilBig(80, 100, 22)}
   ${mm({ x: 186, y: 28, w: 92, h: 124, reading: '12.0 V', mode: 'V' })}
   ${probe(192, 126, 76, 84, SC2.bad)}${flow('M192 126 L76 84', 'sca-flow', '#7cf5c0')}${probe(192, 144, 108, 116, '#1a1f2b')}${flow('M192 144 L108 116', 'sca-flow', '#7cf5c0')}
   ${ptag(70, 52, 'ولتاژ موتور درست است', SC2.ok, { fs: 9.4 })}`,
  // ۴) دیود سوخته
  `${scaBoard()}
   ${trace('M28 100 H56')}${flow('M28 100 H56')}${trace('M104 100 H150')}${flow('M104 100 H150')}
   ${coilBig(80, 100, 22)}
   ${trace('M56 100 V142 H124')}${flow('M56 100 V142 H124')}${trace('M158 142 H104')}${flow('M158 142 H104')}
   ${diodeSMD(141, 142, 30, 16)}
   ${spark(141, 128)}
   ${cross(236, 70, 10)}
   ${ptag(236, 98, 'دیود سوخته', SC2.bad, { fs: 9.2 })}`,
  // ۵) موتور تازه
  `${scaBoard()}
   ${trace('M28 100 H56')}${flow('M28 100 H56')}${trace('M104 100 H150')}${flow('M104 100 H150')}${trace('M184 100 H300')}${flow('M184 100 H300')}
   ${coilBig(80, 100, 22)}
   ${sot23(190, 100, 'Q1', ['G', 'S', 'D'])}
   ${spin(80, 100, 14)}
   ${tick(238, 66, 10)}
   ${ptag(160, 52, 'موتور می‌چرخد', SC2.ok, { fs: 9.4 })}${scHint([['موتور', 'ولتاژ'], ['ماسفت', 'درایور'], ['دیود', 'هرزگرد']])}`
], ['موتور و ماسفت', 'دیود هرزگرد', 'ولتاژ موتور', 'دیود سوخته', 'موتور تازه']);

// ---------- صحنه‌ی کلید (نسخه‌ی اصلاح‌شده: نوک پراب روی پدها) ----------
const scMosfet = () => scSVG('ماسفت سوخته: تست پایه‌ها، اتصال کوتاه ریل و تعویض', [
  // ۱) ماسفت روی ریل
  `${scaBoard()}
   ${trace('M20 100 H110')}${flow('M20 100 H110')}${trace('M210 100 H300')}${flow('M210 100 H300')}
   ${sot23(160, 100, 'Q1', ['G', 'S', 'D'])}
   ${ptag(160, 56, 'ماسفت روی ریل برق', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'G', '#ffe27a', 7.4)}${scPin(150, 148, 'D', '#34c97a', 7.4)}${scPin(260, 148, 'S', '#9fb2d4', 7.4)}`,
  // ۲) تست پایه‌ها
  `${scaBoard()}
   ${sot23(160, 100, 'Q1', ['G', 'S', 'D'])}
   ${mm({ x: 8, y: 16, w: 88, h: 124, reading: '0.00 Ω', mode: 'beep', beep: true })}
   ${probe(92, 112, 150, 118, SC2.bad)}${flow('M92 112 L150 118', 'sca-flow', '#7cf5c0')}${probe(92, 130, 176, 84, '#1a1f2b')}${flow('M92 130 L176 84', 'sca-flow', '#7cf5c0')}
   ${cross(238, 62, 10)}
   ${ptag(238, 90, 'هر سه پایه وصل', SC2.bad, { fs: 9.2 })}`,
  // ۳) ریل اتصال کوتاه
  `${scaBoard()}
   ${trace('M20 100 H300')}${flow('M20 100 H300')}
   ${gnd(160, 140)}
   ${flow('M160 108 V132', 'sca-flow sca-flow-bad', '#ff8a6a')}
   ${ptag(160, 56, 'ریل به زمین چسبیده', SC2.bad, { fs: 9.4 })}`,
  // ۴) برداشتن ماسفت
  `${scaBoard()}
   ${sot23(160, 100, 'Q1', ['G', 'S', 'D'])}
   ${iron(150, 66, 28)}
   ${arrow(160, 130, 160, 158, SC2.gold, 2)}${flow('M160 130 L160 158')}
   ${ptag(160, 170, 'با هوای گرم بردار', SC2.gold, { fs: 8.8 })}`,
  // ۵) ماسفت تازه
  `${scaBoard()}
   ${trace('M20 100 H110')}${flow('M20 100 H110')}${trace('M210 100 H300')}${flow('M210 100 H300')}
   ${sot23(160, 100, 'Q1', ['G', 'S', 'D'])}
   ${tick(238, 62, 10)}
   ${ptag(160, 152, 'ریل برگشت', SC2.ok, { fs: 9.4 })}${scHint([['G', 'گیت'], ['D', 'درین'], ['S', 'سورس']])}`
], ['ماسفت روی ریل', 'تست پایه‌ها', 'اتصال کوتاه ریل', 'برداشتن قطعه', 'ماسفت تازه']);

// ---------- صحنه‌ی ۳۰: تصمیم نهایی ----------
const scDecision = () => scSVG('تشخیص نهایی: تعمیر کنم یا عوض کنم؟', [
  // ۱) جمع‌بندی یافته‌ها
  `${scaBoard()}
   ${card(30, 70, 120, 44, 'قطعه‌ی سوخته', SC2.bad, 9.5)}
   ${card(170, 70, 120, 44, 'مسیر سالم', SC2.ok, 9.5)}
   ${ptag(160, 46, 'یافته‌ها را جمع کن', SC2.soft, { fs: 9.4 })}${flow('M150 92 H170', 'sca-flow', '#ffe27a')}${scPin(40, 148, 'OK', '#34c97a', 7.4)}${scPin(150, 148, 'BAD', '#f2635a', 7.4)}${scPin(260, 148, '?', '#ffe27a', 7.4)}`,
  // ۲) هزینه‌ی تعمیر
  `${scaBoard()}
   ${card(30, 70, 120, 44, 'هزینه‌ی قطعه', SC2.soft, 9.5)}
   ${card(170, 70, 120, 44, 'قیمت دستگاه', SC2.soft, 9.5)}
   ${ptag(160, 46, 'هزینه را با قیمت دستگاه بسنج', SC2.soft, { fs: 9.4 })}${flow('M150 92 H170', 'sca-flow', '#ffe27a')}`,
  // ۳) دسترسی به قطعه
  `${scaBoard()}
   ${card(30, 70, 120, 44, 'قطعه در بازار؟', SC2.soft, 9.5)}
   ${tick(210, 92, 11)}${cross(250, 92, 11)}
   ${ptag(160, 46, 'آیا قطعه پیدا می‌شود؟', SC2.gold, { fs: 9.6 })}${flow('M150 92 H170', 'sca-flow', '#ffe27a')}`,
  // ۴) ریسک و کیفیت
  `${scaBoard()}
   ${card(30, 70, 120, 44, 'ریسک تعمیر', SC2.bad, 9.5)}
   ${card(170, 70, 120, 44, 'کیفیت نتیجه', SC2.ok, 9.5)}
   ${ptag(160, 46, 'ریسک را بسنج', SC2.soft, { fs: 9.6 })}${flow('M150 92 H170', 'sca-flow', '#ffe27a')}`,
  // ۵) تصمیم و تست
  `${scaBoard()}
   ${card(30, 70, 120, 44, 'تعمیر کن', SC2.ok, 10)}
   ${card(170, 70, 120, 44, 'عوضش کن', SC2.bad, 10)}
   ${tick(90, 130, 11)}
   ${ptag(160, 46, 'تصمیم نهایی + تست', SC2.gold, { fs: 10 })}${flow('M150 92 H170', 'sca-flow', '#34c97a')}${scHint([['هزینه', 'مقایسه'], ['قطعه', 'موجود'], ['ریسک', 'تعمیر']])}`
], ['جمع‌بندی یافته‌ها', 'هزینه‌ی تعمیر', 'دستیابی به قطعه', 'ریسک و کیفیت', 'تصمیم و تست']);

const scMmIntro = () => scSVG('مولتی‌متر از صفر: سوکت‌ها، کلید چرخشی و تست خود ابزار', [
  // ۱) سیم مشکی به COM
  `${mm({ x: 14, y: 12, w: 104, h: 138, reading: 'OFF', mode: 'OFF' })}
   ${probe(120, 128, 216, 96, '#1a1f2b')}${flow('M120 128 L216 96', 'sca-flow', '#7cf5c0')}
   <circle class="sca-pulse" cx="66" cy="140" r="7" fill="none" stroke="${SC2.ok}" stroke-width="2"/>
   ${ptag(224, 62, 'سیم مشکی → COM', SC2.ok, { fs: 10 })}
   ${ptag(224, 84, 'سوکت مشترک، ثابت', SC2.soft, { fs: 9.2 })}${scPin(40, 148, 'COM', '#9fb2d4', 7.4)}${scPin(150, 148, 'VΩmA', '#f2635a', 7.4)}${scPin(260, 148, '10A', '#ffe27a', 7.4)}`,
  // ۲) سیم قرمز به VΩmA
  `${mm({ x: 14, y: 12, w: 104, h: 138, reading: 'OFF', mode: 'OFF' })}
   ${probe(120, 128, 216, 96, SC2.bad)}${flow('M120 128 L216 96', 'sca-flow', '#7cf5c0')}
   ${probe(120, 140, 216, 132, '#1a1f2b')}${flow('M120 140 L216 132', 'sca-flow', '#7cf5c0')}
   <circle class="sca-pulse" cx="38" cy="140" r="7" fill="none" stroke="${SC2.bad}" stroke-width="2"/>
   ${ptag(224, 62, 'سیم قرمز → VΩmA', SC2.bad, { fs: 10 })}
   ${ptag(224, 84, 'برای ولتاژ و مقاومت', SC2.soft, { fs: 9.2 })}`,
  // ۳) کلید روی V⎓
  `${mm({ x: 14, y: 12, w: 104, h: 138, reading: '0.00 V', mode: 'V' })}
   ${probe(120, 128, 216, 96, SC2.bad)}${flow('M120 128 L216 96', 'sca-flow', '#7cf5c0')}
   ${probe(120, 140, 216, 132, '#1a1f2b')}${flow('M120 140 L216 132', 'sca-flow', '#7cf5c0')}
   ${spin(160, 60, 13, SC2.gold)}
   ${ptag(224, 62, 'کلید روی V⎓', SC2.gold, { fs: 10 })}
   ${ptag(224, 84, 'ولتاژ مستقیم', SC2.soft, { fs: 9.2 })}`,
  // ۴) انتخاب محدوده
  `${mm({ x: 14, y: 12, w: 104, h: 138, reading: 'OL', mode: 'V' })}
   ${probe(120, 128, 216, 96, SC2.bad)}${flow('M120 128 L216 96', 'sca-flow', '#7cf5c0')}
   ${probe(120, 140, 216, 132, '#1a1f2b')}${flow('M120 140 L216 132', 'sca-flow', '#7cf5c0')}
   ${ptag(224, 56, 'محدوده را بزرگ بگیر', SC2.gold, { fs: 9.8 })}
   ${ptag(224, 78, 'OL = محدوده کوچک است', SC2.bad, { fs: 9.2 })}`,
  // ۵) تست خود ابزار: بوق
  `${mm({ x: 14, y: 12, w: 104, h: 138, reading: '0.00 Ω', mode: 'beep', beep: true })}
   ${probe(120, 128, 206, 100, SC2.bad)}${flow('M120 128 L206 100', 'sca-flow', '#7cf5c0')}
   ${probe(120, 140, 206, 118, '#1a1f2b')}${flow('M120 140 L206 118', 'sca-flow', '#7cf5c0')}
   <path d="M206 100 q16 9 0 18" fill="none" stroke="${SC2.gold}" stroke-width="2.4" stroke-linecap="round" class="sca-pulse"/>
   ${tick(232, 108, 11)}
   ${ptag(232, 60, 'دو نوک را به هم بزن', SC2.soft, { fs: 9.4 })}
   ${ptag(232, 82, 'بوق = سالم', SC2.ok, { fs: 10 })}${scHint([['COM', 'مشکی'], ['VΩmA', 'قرمز'], ['کلید', 'محدوده']])}`
], ['سیم مشکی → COM', 'سیم قرمز → VΩmA', 'کلید روی V⎓', 'انتخاب محدوده', 'تست خود ابزار']);

// ---------- صحنه‌ی ۲: اندازه‌گیری ولتاژ ----------
const scMmVolt = () => scSVG('اندازه‌گیری ولتاژ: سیم مشکی روی زمین و سیم قرمز روی ریل', [
  // ۱) پیدا کردن زمین
  `${scaBoard()}
   ${trace('M30 150 H120')}${flow('M30 150 H120')}${trace('M200 150 H290')}${flow('M200 150 H290')}
   ${gnd(160, 152)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '0.00 V', mode: 'V' })}
   ${probe(92, 116, 160, 146, '#1a1f2b')}${flow('M92 116 L160 146', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 62, 'سیم مشکی روی زمین (GND)', SC2.soft, { fs: 9.6 })}${scPin(40, 148, 'V', '#ffe27a', 7.4)}${scPin(150, 148, 'COM', '#9fb2d4', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) سیم قرمز روی ریل ۳.۳ ولت
  `${scaBoard()}
   ${trace('M30 96 H110')}${flow('M30 96 H110')}${trace('M210 96 H290')}${flow('M210 96 H290')}
   ${resSMD(70, 96, 42, 18, '472')}
   ${gnd(160, 152)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '3.30 V', mode: 'V' })}
   ${probe(92, 116, 160, 146, '#1a1f2b')}${flow('M92 116 L160 146', 'sca-flow', '#7cf5c0')}${probe(92, 100, 110, 96, SC2.bad)}${flow('M92 100 L110 96', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 56, 'سیم قرمز روی ریل', SC2.bad, { fs: 9.6 })}`,
  // ۳) خواندن عدد
  `${scaBoard()}
   ${trace('M30 96 H110')}${flow('M30 96 H110')}${trace('M210 96 H290')}${flow('M210 96 H290')}
   ${resSMD(70, 96, 42, 18, '472')}
   ${gnd(160, 152)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '3.30 V', mode: 'V' })}
   ${probe(92, 116, 160, 146, '#1a1f2b')}${flow('M92 116 L160 146', 'sca-flow', '#7cf5c0')}${probe(92, 100, 110, 96, SC2.bad)}${flow('M92 100 L110 96', 'sca-flow', '#7cf5c0')}
   ${tick(232, 78, 11)}
   ${ptag(160, 56, 'ریل ۳.۳ ولت سالم است', SC2.ok, { fs: 9.8 })}`,
  // ۴) اندازه‌گیری زیر بار
  `${scaBoard()}
   ${trace('M30 96 H110')}${flow('M30 96 H110')}${trace('M210 96 H290')}${flow('M210 96 H290')}
   ${icChip(160, 96, 60, 34, 'U1', 3)}
   ${gnd(160, 152)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '3.05 V', mode: 'V' })}
   ${probe(92, 116, 160, 146, '#1a1f2b')}${flow('M92 116 L160 146', 'sca-flow', '#7cf5c0')}${probe(92, 100, 112, 96, SC2.bad)}${flow('M92 100 L112 96', 'sca-flow', '#7cf5c0')}
   ${arrow(230, 96, 250, 96, SC2.gold, 2)}${flow('M230 96 L250 96')}
   ${ptag(160, 52, 'زیر بار ولتاژ را بسنج', SC2.gold, { fs: 9.6 })}`,
  // ۵) مقایسه‌ی روشن و خاموش
  `${scaBoard()}
   ${trace('M30 96 H110')}${flow('M30 96 H110')}${trace('M210 96 H290')}${flow('M210 96 H290')}
   ${resSMD(70, 96, 42, 18, '472')}
   ${gnd(160, 152)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '0.00 V', mode: 'V' })}
   ${probe(92, 116, 160, 146, '#1a1f2b')}${flow('M92 116 L160 146', 'sca-flow', '#7cf5c0')}${probe(92, 100, 110, 96, SC2.bad)}${flow('M92 100 L110 96', 'sca-flow', '#7cf5c0')}
   ${ptag(232, 78, 'خاموش: ۰ ولت', SC2.soft, { fs: 9.4 })}
   ${ptag(232, 100, 'اگر ولتاژ ماند = نشتی', SC2.bad, { fs: 9.2 })}${scHint([['مشکی', 'GND'], ['قرمز', 'ریل'], ['زیر بار', 'بسنج']])}`
], ['زمین را پیدا کن', 'قرمز روی ریل', 'عدد را بخوان', 'زیر بار بسنج', 'روشن و خاموش را مقایسه کن']);

// ---------- صحنه‌ی ۳: مقاومت و بوق ----------
const scMmOhm = () => scSVG('مقاومت و بوق: پیدا کردن مسیر قطع و اتصال‌کوتاه', [
  // ۱) برق قطع
  `${scaBoard()}
   <g class="sca-plugoff">
     <rect x="132" y="16" width="56" height="30" rx="6" fill="#2c3549" stroke="#0c111c" stroke-width="1.4"/>
     <rect x="140" y="20" width="40" height="22" rx="3" fill="url(#scaMetal)" opacity=".5"/>
     <path d="M146 46 v8 M174 46 v8" stroke="#c3ccdd" stroke-width="3" stroke-linecap="round"/>
   </g>
   ${cross(160, 88, 11)}
   ${ptag(160, 122, 'برق را قطع کن', SC2.soft, { fs: 10 })}${scPin(40, 148, 'Ω', '#ffe27a', 7.4)}${scPin(150, 148, 'COM', '#9fb2d4', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) حالت بوق
  `${mm({ x: 10, y: 14, w: 92, h: 130, reading: ')))', mode: 'beep' })}
   ${probe(100, 122, 200, 92, SC2.bad)}${flow('M100 122 L200 92', 'sca-flow', '#7cf5c0')}${probe(100, 136, 200, 112, '#1a1f2b')}${flow('M100 136 L200 112', 'sca-flow', '#7cf5c0')}
   ${ptag(240, 62, 'حالت بوق (Continuity)', SC2.gold, { fs: 9.6 })}
   ${ptag(240, 84, 'زیر ۳۰ اهم = بیپ', SC2.soft, { fs: 9.2 })}`,
  // ۳) مسیر سالم
  `${scaBoard()}
   ${trace('M24 96 H120')}${flow('M24 96 H120')}${trace('M200 96 H296')}${flow('M200 96 H296')}
   ${pad(120, 96, 14, 12)}${pad(200, 96, 14, 12)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '0.01 Ω', mode: 'beep', beep: true })}
   ${probe(92, 118, 120, 96, SC2.bad)}${flow('M92 118 L120 96', 'sca-flow', '#7cf5c0')}${probe(92, 134, 200, 96, '#1a1f2b')}${flow('M92 134 L200 96', 'sca-flow', '#7cf5c0')}
   ${tick(240, 70, 11)}
   ${ptag(240, 100, 'بیپ = مسیر پیوسته', SC2.ok, { fs: 9.6 })}`,
  // ۴) مسیر قطع
  `${scaBoard()}
   ${trace('M24 96 H110')}${flow('M24 96 H110')}${trace('M150 96 H210')}${flow('M150 96 H210')}${trace('M250 96 H296')}${flow('M250 96 H296')}
   ${pad(110, 96, 14, 12)}${pad(150, 96, 14, 12)}
   ${crack(126, 90, 1.2)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: 'OL', mode: 'beep' })}
   ${probe(92, 118, 110, 96, SC2.bad)}${flow('M92 118 L110 96', 'sca-flow', '#7cf5c0')}${probe(92, 134, 150, 96, '#1a1f2b')}${flow('M92 134 L150 96', 'sca-flow', '#7cf5c0')}
   ${ptag(232, 66, 'OL = قطع', SC2.bad, { fs: 10 })}
   ${ptag(232, 88, 'محل خرابی همان‌جاست', SC2.soft, { fs: 9.2 })}`,
  // ۵) اتصال کوتاه
  `${scaBoard()}
   ${trace('M24 96 H296')}${flow('M24 96 H296')}
   ${capSMD(160, 96, 28, 18)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '0.02 Ω', mode: 'beep', beep: true })}
   ${probe(92, 118, 146, 104, SC2.bad)}${flow('M92 118 L146 104', 'sca-flow', '#7cf5c0')}${probe(92, 134, 174, 104, '#1a1f2b')}${flow('M92 134 L174 104', 'sca-flow', '#7cf5c0')}
   ${cross(240, 70, 11)}
   ${ptag(240, 100, 'بیپ ممتد = اتصال کوتاه', SC2.bad, { fs: 9.4 })}${scHint([['برق', 'قطع'], ['بوق', '<۳۰Ω'], ['OL', 'قطع']])}`
], ['برق را قطع کن', 'حالت بوق', 'مسیر سالم', 'مسیر قطع (OL)', 'اتصال کوتاه']);

// ---------- صحنه‌ی ۴: اندازه‌گیری جریان ----------
const scMmAmp = () => scSVG('اندازه‌گیری جریان: مولتی‌متر باید سری با مدار باشد', [
  // ۱) سوکت درست
  `${mm({ x: 14, y: 12, w: 104, h: 138, reading: '0.00 mA', mode: 'A' })}
   ${probe(120, 128, 216, 96, SC2.bad)}${flow('M120 128 L216 96', 'sca-flow', '#7cf5c0')}
   ${probe(120, 140, 216, 132, '#1a1f2b')}${flow('M120 140 L216 132', 'sca-flow', '#7cf5c0')}
   <circle class="sca-pulse" cx="38" cy="140" r="7" fill="none" stroke="${SC2.gold}" stroke-width="2"/>
   ${ptag(224, 62, 'سیم قرمز → mA', SC2.gold, { fs: 10 })}
   ${ptag(224, 84, 'برای جریان کم', SC2.soft, { fs: 9.2 })}${scPin(40, 148, 'mA', '#ffe27a', 7.4)}${scPin(150, 148, 'COM', '#9fb2d4', 7.4)}${scPin(260, 148, '10A', '#f2635a', 7.4)}`,
  // ۲) حالت mA
  `${mm({ x: 14, y: 12, w: 104, h: 138, reading: '0.00 mA', mode: 'A' })}
   ${probe(120, 128, 216, 96, SC2.bad)}${flow('M120 128 L216 96', 'sca-flow', '#7cf5c0')}
   ${probe(120, 140, 216, 132, '#1a1f2b')}${flow('M120 140 L216 132', 'sca-flow', '#7cf5c0')}
   ${spin(160, 58, 13, SC2.gold)}
   ${ptag(224, 62, 'کلید روی mA', SC2.gold, { fs: 10 })}
   ${ptag(224, 84, 'جریان مستقیم', SC2.soft, { fs: 9.2 })}`,
  // ۳) باز کردن مدار
  `${scaBoard()}
   ${battery(60, 60, 70, 24, 3)}
   ${trace('M96 60 H150')}${flow('M96 60 H150')}
   <path d="M150 60 H210" fill="none" stroke="${SC2.cu}" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 8" class="sca-flow"/>
   ${crack(170, 54, 1.2)}
   ${ptag(160, 110, 'مدار را در یک نقطه باز کن', SC2.soft, { fs: 9.8 })}
   ${ptag(160, 132, 'دو سر باز = جای مولتی‌متر', SC2.gold, { fs: 9.2 })}`,
  // ۴) سری وصل کردن
  `${scaBoard()}
   ${battery(52, 60, 64, 22, 3)}
   ${trace('M84 60 H104')}${flow('M84 60 H104')}
   ${mm({ x: 104, y: 30, w: 92, h: 124, reading: '38.5 mA', mode: 'A' })}
   ${trace('M196 60 H268')}${flow('M196 60 H268')}
   ${icChip(268, 60, 40, 30, 'U1', 2)}
   ${probe(150, 152, 132, 60, SC2.bad)}${flow('M150 152 L132 60', 'sca-flow', '#7cf5c0')}${probe(166, 152, 200, 60, '#1a1f2b')}${flow('M166 152 L200 60', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 116, 'مولتی‌متر سری شد', SC2.ok, { fs: 9.6 })}`,
  // ۵) تفسیر عدد
  `${scaBoard()}
   ${battery(52, 60, 64, 22, 3)}
   ${trace('M84 60 H104')}${flow('M84 60 H104')}
   ${mm({ x: 104, y: 30, w: 92, h: 124, reading: '420 mA', mode: 'A' })}
   ${trace('M196 60 H268')}${flow('M196 60 H268')}
   ${icChip(268, 60, 40, 30, 'U1', 2)}
   ${heat(268, 60, 1.1)}
   ${ptag(160, 116, 'جریان زیاد = اتصال کوتاه', SC2.bad, { fs: 9.6 })}
   ${ptag(160, 138, 'برد داغ می‌کند', SC2.bad, { fs: 9 })}${scHint([['سری', 'مدار'], ['mA', 'جریان'], ['سیم', 'قرمز']])}`
], ['سوکت درست', 'کلید روی mA', 'مدار را باز کن', 'سری وصل کن', 'عدد را تفسیر کن']);

// ---------- صحنه‌ی ۵: نوک‌گذاری درست ----------
const scMmProbe = () => scSVG('نوک‌گذاری درست: روی پد، با فشار ثابت و بدون تماس با قطعه‌ی بغلی', [
  // ۱) نوک روی پد
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${resSMD(160, 100, 44, 20, '103')}${pad(200, 100, 18, 14)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '10.0 kΩ', mode: 'Ω' })}
   ${probe(92, 116, 120, 100, SC2.bad)}${flow('M92 116 L120 100', 'sca-flow', '#7cf5c0')}
   ${tick(240, 74, 11)}
   ${ptag(160, 56, 'نوک روی پد فلزی', SC2.ok, { fs: 9.8 })}${scPin(40, 148, '+', '#f2635a', 7.4)}${scPin(150, 148, '−', '#9fb2d4', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) فشار ثابت
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${resSMD(160, 100, 44, 20, '103')}${pad(200, 100, 18, 14)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '10.0 kΩ', mode: 'Ω' })}
   ${probe(92, 116, 120, 100, SC2.bad)}${flow('M92 116 L120 100', 'sca-flow', '#7cf5c0')}
   ${arrow(140, 132, 122, 112, SC2.gold, 2)}${flow('M140 132 L122 112')}
   ${ptag(160, 56, 'فشار ملایم و ثابت', SC2.gold, { fs: 9.8 })}`,
  // ۳) تماس با قطعه‌ی بغلی
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${resSMD(160, 100, 44, 20, '103')}${pad(200, 100, 18, 14)}
   ${resSMD(160, 130, 30, 14, '472')}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '4.70 kΩ', mode: 'Ω' })}
   ${probe(92, 116, 168, 130, SC2.bad)}${flow('M92 116 L168 130', 'sca-flow', '#7cf5c0')}
   ${cross(240, 74, 11)}
   ${ptag(160, 56, 'به قطعه‌ی بغلی خورد', SC2.bad, { fs: 9.8 })}`,
  // ۴) استفاده از گیره
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${resSMD(160, 100, 44, 20, '103')}${pad(200, 100, 18, 14)}
   ${gnd(260, 120)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '10.0 kΩ', mode: 'Ω' })}
   ${probe(92, 116, 120, 100, SC2.bad)}${flow('M92 116 L120 100', 'sca-flow', '#7cf5c0')}
   ${lead('M92 134 C140 150 210 140 258 124', '#1a1f2b')}
   <path d="M252 118 h12 v12 h-12 z" fill="none" stroke="${SC2.gold}" stroke-width="2"/>
   ${ptag(160, 56, 'سیم مشکی با گیره به زمین', SC2.gold, { fs: 9.4 })}`,
  // ۵) دو بار خواندن
  `${scaBoard()}
   ${pad(120, 100, 18, 14)}${resSMD(160, 100, 44, 20, '103')}${pad(200, 100, 18, 14)}
   ${mm({ x: 8, y: 14, w: 88, h: 124, reading: '10.0 kΩ', mode: 'Ω' })}
   ${probe(92, 116, 120, 100, SC2.bad)}${flow('M92 116 L120 100', 'sca-flow', '#7cf5c0')}
   ${tick(226, 78, 10)}${tick(252, 78, 10)}
   ${ptag(160, 56, 'عدد را دو بار بخوان', SC2.ok, { fs: 9.8 })}
   ${ptag(160, 78, 'تغییر کرد = تماس بد', SC2.soft, { fs: 9.2 })}${scHint([['پد', 'فلزی'], ['فشار', 'ثابت'], ['بغلی', 'تماس']])}`
], ['نوک روی پد', 'فشار ثابت', 'به قطعه‌ی بغلی نزن', 'گیره روی زمین', 'دو بار بخوان']);

// ---------- صحنه‌ی ۶: اسیلوسکوپ از صفر ----------
const scScopeIntro = () => scSVG('اسیلوسکوپ از صفر: کانال، مقیاس عمودی، مقیاس زمانی و تریگر', [
  // ۱) پراب به کانال ۱
  `${scope({ x: 10, y: 16, w: 190, h: 128 })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${gnd(250, 126)}
   ${ptag(160, 58, 'پراب به کانال ۱ و زمین', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'CH1', '#ffe27a', 7.4)}${scPin(150, 148, 'CH2', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) مقیاس عمودی
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .1, .9, .1, .9, .1, .9, .5]) })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'V/div: موج ۲ تا ۴ خانه', SC2.gold, { fs: 9.6 })}`,
  // ۳) مقیاس زمانی
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .5, .1, .9, .1, .9, .1, .9, .5, .5]) })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 's/div: ۲ تا ۳ دوره ببین', SC2.gold, { fs: 9.6 })}`,
  // ۴) تریگر
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .1, .9, .1, .9, .1, .9, .1, .9, .5]) })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${arrow(196, 46, 196, 92, SC2.blue, 2)}${flow('M196 46 L196 92')}
   ${ptag(160, 58, 'تریگر روی لبه‌ی بالارونده', SC2.blue, { fs: 9.4 })}`,
  // ۵) خواندن شکل موج
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .1, .9, .1, .9, .1, .9, .5]), divs: scopeRead(34, 62, '2.0V') })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'خط صاف = ثابت، دندانه = نویز', SC2.ok, { fs: 9.2 })}${scHint([['CH1', 'کانال'], ['V/div', 'عمودی'], ['s/div', 'زمانی']])}`
], ['پراب به کانال ۱', 'مقیاس عمودی', 'مقیاس زمانی', 'تنظیم تریگر', 'خواندن شکل موج']);

// ---------- صحنه‌ی ۷: ریپل و نویز ----------
const scScopeRipple = () => scSVG('اسیلوسکوپ: دیدن ریپل و نویز روی ریل تغذیه', [
  // ۱) کوپلینگ AC
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .5, .5, .5, .5, .5, .5, .5]) })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'کوپلینگ را AC کن', SC2.gold, { fs: 9.8 })}${scPin(40, 148, 'CH1', '#ffe27a', 7.4)}${scPin(150, 148, 'AC', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) مقیاس میلی‌ولت
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .42, .58, .42, .58, .42, .58, .5]), divs: scopeRead(34, 62, '20mV') })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'V/div روی ۱۰ تا ۲۰ میلی‌ولت', SC2.gold, { fs: 9.2 })}`,
  // ۳) پراب کوتاه
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .44, .56, .44, .56, .44, .56, .5]) })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${gnd(250, 126)}
   ${ptag(160, 58, 'گیره‌ی زمین را نزدیک بزن', SC2.soft, { fs: 9.4 })}`,
  // ۴) خواندن دندانه‌ها
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .3, .7, .3, .7, .3, .7, .3, .7, .5]), divs: scopeRead(34, 62, '120mV') })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'ارتفاع دندانه × V/div', SC2.bad, { fs: 9.4 })}
   ${ptag(160, 78, 'بیشتر از ۲۰۰mV = خازن ضعیف', SC2.bad, { fs: 8.6 })}`,
  // ۵) مقایسه با خازن سالم
  `${scope({ x: 10, y: 16, w: 190, h: 128, wave: wavePath(30, 50, 112, 62, [.5, .47, .53, .47, .53, .47, .53, .5]), divs: scopeRead(34, 62, '40mV') })}
   ${scopeProbe(56, 132, 250, 96)}${flow('M56 132 Q153 132 250 96', 'sca-flow', '#7cf5c0')}
   ${tick(232, 96, 11)}
   ${ptag(160, 58, 'خازن سالم را موازی کن', SC2.ok, { fs: 9.4 })}
   ${ptag(160, 78, 'ریپل کم شد = همان خازن', SC2.ok, { fs: 9 })}${scHint([['AC', 'کوپلینگ'], ['mV', 'مقیاس'], ['دندانه', 'ریپل']])}`
], ['کوپلینگ AC', 'مقیاس میلی‌ولت', 'پراب کوتاه', 'خواندن دندانه‌ها', 'مقایسه با خازن سالم']);

// ---------- صحنه‌ی ۸: کلاک و فرکانس ----------
const scScopeClock = () => scSVG('اسیلوسکوپ: اندازه‌گیری کلاک و فرکانس کریستال', [
  // ۱) زمین پراب
  `${scaBoard()}
   ${crystalSMD(160, 100, 60, 30, '25MHz')}
   ${gnd(160, 146)}
   ${scope({ x: 10, y: 16, w: 176, h: 116 })}
   ${scopeProbe(50, 116, 250, 132)}${flow('M50 116 Q150 142 250 132', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'زمین پراب را وصل کن', SC2.soft, { fs: 9.6 })}${scPin(40, 148, 'CH1', '#ffe27a', 7.4)}${scPin(150, 148, 'XTAL', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) نوک روی پایه‌ی کلاک
  `${scaBoard()}
   ${crystalSMD(160, 100, 60, 30, '25MHz')}
   ${pad(130, 100, 12, 10)}${pad(190, 100, 12, 10)}
   ${scope({ x: 10, y: 16, w: 176, h: 116 })}
   ${scopeProbe(50, 116, 130, 100)}${flow('M50 116 Q90 126 130 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'نوک روی پایه‌ی XTAL', SC2.gold, { fs: 9.6 })}`,
  // ۳) مقیاس زمانی
  `${scaBoard()}
   ${crystalSMD(160, 100, 60, 30, '25MHz')}
   ${scope({ x: 10, y: 16, w: 176, h: 116, wave: wavePath(24, 44, 100, 54, [.5, .1, .9, .1, .9, .1, .9, .1, .9, .5]) })}
   ${scopeProbe(50, 116, 130, 100)}${flow('M50 116 Q90 126 130 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 's/div روی ۲۰ نانوثانیه', SC2.gold, { fs: 9.4 })}`,
  // ۴) خواندن فرکانس
  `${scaBoard()}
   ${crystalSMD(160, 100, 60, 30, '25MHz')}
   ${scope({ x: 10, y: 16, w: 176, h: 116, wave: wavePath(24, 44, 100, 54, [.5, .1, .9, .1, .9, .1, .9, .1, .9, .5]), divs: scopeRead(28, 56, '25.0MHz') })}
   ${scopeProbe(50, 116, 130, 100)}${flow('M50 116 Q90 126 130 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'فرکانس = ۱ ÷ دوره', SC2.ok, { fs: 9.6 })}`,
  // ۵) شکل موج تمیز
  `${scaBoard()}
   ${crystalSMD(160, 100, 60, 30, '25MHz')}
   ${scope({ x: 10, y: 16, w: 176, h: 116, wave: wavePath(24, 44, 100, 54, [.5, .1, .9, .1, .9, .1, .9, .1, .9, .5]), divs: scopeRead(28, 56, '25.0MHz') })}
   ${scopeProbe(50, 116, 130, 100)}${flow('M50 116 Q90 126 130 100', 'sca-flow', '#7cf5c0')}
   ${tick(232, 96, 11)}
   ${ptag(160, 58, 'موج مربعی = کلاک سالم', SC2.ok, { fs: 9.6 })}${scHint([['XTAL', 'پایه'], ['ns', '۲۰ نانو'], ['فرکانس', '۱÷دوره']])}`
], ['زمین پراب', 'نوک روی پایه‌ی کلاک', 'مقیاس زمانی', 'خواندن فرکانس', 'شکل موج سالم']);

// ---------- صحنه‌ی ۹: PWM و سیگنال دیجیتال ----------
const scScopePwm = () => scSVG('اسیلوسکوپ: دیدن PWM، دیوتی سایکل و لبه‌های سیگنال', [
  // ۱) وصل کردن پراب به گیت
  `${scaBoard()}
   ${sot23(200, 100, 'Q1', ['G', 'S', 'D'])}
   ${scope({ x: 8, y: 16, w: 170, h: 112 })}
   ${scopeProbe(48, 112, 190, 100)}${flow('M48 112 Q119 124 190 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'نوک روی گیت ماسفت', SC2.gold, { fs: 9.6 })}${scPin(40, 148, 'CH1', '#ffe27a', 7.4)}${scPin(150, 148, 'G', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) مقیاس زمانی
  `${scaBoard()}
   ${sot23(200, 100, 'Q1', ['G', 'S', 'D'])}
   ${scope({ x: 8, y: 16, w: 170, h: 112, wave: wavePath(22, 42, 96, 52, [.9, .1, .1, .9, .9, .1, .1, .9, .9, .1, .1, .9]) })}
   ${scopeProbe(48, 112, 190, 100)}${flow('M48 112 Q119 124 190 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 's/div روی ۱۰۰ میکروثانیه', SC2.gold, { fs: 9.4 })}`,
  // ۳) شکل موج مربعی
  `${scaBoard()}
   ${sot23(200, 100, 'Q1', ['G', 'S', 'D'])}
   ${scope({ x: 8, y: 16, w: 170, h: 112, wave: wavePath(22, 42, 96, 52, [.9, .1, .1, .9, .9, .1, .1, .9, .9, .1, .1, .9]) })}
   ${scopeProbe(48, 112, 190, 100)}${flow('M48 112 Q119 124 190 100', 'sca-flow', '#7cf5c0')}
   ${tick(232, 96, 11)}
   ${ptag(160, 58, 'موج مربعی = سیگنال هست', SC2.ok, { fs: 9.6 })}`,
  // ۴) خواندن دیوتی
  `${scaBoard()}
   ${sot23(200, 100, 'Q1', ['G', 'S', 'D'])}
   ${scope({ x: 8, y: 16, w: 170, h: 112, wave: wavePath(22, 42, 96, 52, [.9, .9, .9, .1, .1, .9, .9, .9, .1, .1, .9, .9]), divs: scopeRead(26, 54, 'D=60%') })}
   ${scopeProbe(48, 112, 190, 100)}${flow('M48 112 Q119 124 190 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 58, 'دیوتی = زمان روشن ÷ دوره', SC2.gold, { fs: 9.2 })}`,
  // ۵) لبه‌های گرد = خرابی
  `${scaBoard()}
   ${sot23(200, 100, 'Q1', ['G', 'S', 'D'])}
   ${scope({ x: 8, y: 16, w: 170, h: 112, wave: wavePath(22, 42, 96, 52, [.9, .7, .4, .2, .35, .8, .9, .5, .2, .3, .7, .9]) })}
   ${scopeProbe(48, 112, 190, 100)}${flow('M48 112 Q119 124 190 100', 'sca-flow', '#7cf5c0')}
   ${cross(232, 96, 11)}
   ${ptag(160, 58, 'لبه‌ی گرد = درایور ضعیف', SC2.bad, { fs: 9.4 })}${scHint([['گیت', 'ماسفت'], ['دیوتی', 'درصد'], ['لبه', 'گرد']])}`
], ['پراب روی گیت', 'مقیاس زمانی', 'شکل موج مربعی', 'خواندن دیوتی', 'بررسی لبه‌ها']);

// جدول صحنه‌ها
// =====================================================================
//  صحنه‌های تازه‌ی ابزار: هوای گرم (ری‌ورک)، هویه‌ی قلع‌کشی، پروگرامر و
//  لحیم‌کاری SMD (۳ درس، هر کدام ۵ فریم)
// =====================================================================

// ---------- صحنه‌ی ۴۱: ری‌ورک با هوای گرم ----------
const scRework = () => scSVG('هوای گرم: دمای نازل، فاصله، باد و جدا کردن آی‌سی', [
  // ۱) نازل روی قطعه
  `${scaBoard()}
   ${icChip(168, 104, 70, 34, 'U1', 4)}
   <g class="sca-hotgun">
     <rect x="14" y="56" width="46" height="26" rx="6" fill="#2c3549" stroke="#0c111c" stroke-width="1.4"/>
     <rect x="56" y="63" width="18" height="12" rx="3" fill="#c3ccdd"/>
     <path d="M74 69 H104" stroke="#8a94a8" stroke-width="4" stroke-linecap="round"/>
     <path d="M104 62 v14" stroke="#c3ccdd" stroke-width="2.4" stroke-linecap="round"/>
   </g>
   ${heat(120, 88, .8)}
   ${ptag(168, 52, 'نازل را روی قطعه بگیر', SC2.gold, { fs: 9.4 })}
   ${ptag(168, 152, 'نازل نباید به پایه‌ها بچسبد', SC2.soft, { fs: 8.8 })}${scPin(40, 148, 'NOZ', '#ffe27a', 7.4)}${scPin(150, 148, 'IC', '#7cf5c0', 7.4)}${scPin(260, 148, 'PAD', '#9fb2d4', 7.4)}`,
  // ۲) دمای درست
  `${scaBoard()}
   ${icChip(168, 104, 70, 34, 'U1', 4)}
   <g class="sca-hotgun">
     <rect x="14" y="56" width="46" height="26" rx="6" fill="#2c3549" stroke="#0c111c" stroke-width="1.4"/>
     <rect x="56" y="63" width="18" height="12" rx="3" fill="#c3ccdd"/>
     <path d="M74 69 H104" stroke="#8a94a8" stroke-width="4" stroke-linecap="round"/>
   </g>
   ${thermo(238, 70, '380°C')}
   ${ptag(168, 52, '۳۵۰ تا ۴۰۰ درجه', SC2.gold, { fs: 9.4 })}`,
  // ۳) فاصله‌ی درست نازل
  `${scaBoard()}
   ${icChip(180, 104, 70, 34, 'U1', 4)}
   ${arrow(120, 104, 142, 104, SC2.gold, 2)}${flow('M120 104 L142 104')}
   ${ptag(180, 52, '۱ تا ۲ سانتی‌متر فاصله', SC2.soft, { fs: 9.2 })}
   ${ptag(180, 152, 'فاصله‌ی کم = سوختن برد', SC2.bad, { fs: 8.8 })}`,
  // ۴) باد و حرکت چرخشی
  `${scaBoard()}
   ${icChip(168, 104, 70, 34, 'U1', 4)}
   ${spin(230, 104, 15, SC2.gold)}
   ${flow('M60 84 q44 -18 88 0 q44 18 88 0', 'sca-flow', '#7cf5c0')}
   ${ptag(168, 52, 'باد ملایم و حرکت دور قطعه', SC2.gold, { fs: 9.2 })}`,
  // ۵) جدا کردن آی‌سی
  `${scaBoard()}
   ${icChip(200, 66, 70, 34, 'U1', 4)}
   ${pad(150, 124, 12, 8)}${pad(168, 124, 12, 8)}${pad(186, 124, 12, 8)}${pad(204, 124, 12, 8)}
   ${arrow(168, 112, 168, 84, SC2.ok, 2.2)}${flow('M168 112 L168 84')}
   ${tick(60, 146, 11)}
   ${ptag(168, 152, 'پدها تمیز و بدون پل', SC2.ok, { fs: 9 })}${scHint([['دما', '۳۵۰–۴۰۰°'], ['فاصله', '۱–۲cm'], ['باد', 'ملایم']])}`
], ['نازل روی قطعه', 'دمای درست', 'فاصله‌ی نازل', 'باد و حرکت', 'جدا کردن قطعه']);

// ---------- صحنه‌ی ۴۲: هویه‌ی قلع‌کشی ----------
const scWick = () => scSVG('قلع‌کشی: نوار قلع‌کش، هویه و پاک کردن بریج', [
  // ۱) بریج روی دو پایه
  `${scaBoard()}
   ${pad(140, 100, 14, 12)}${pad(166, 100, 14, 12)}
   ${solderBlob(153, 100, 9)}
   ${cross(238, 62, 10)}
   ${ptag(238, 90, 'لحیم اضافه بین دو پایه', SC2.bad, { fs: 9 })}${scPin(40, 148, '1', '#ffe27a', 7.4)}${scPin(150, 148, '2', '#34c97a', 7.4)}${scPin(260, 148, 'PAD', '#9fb2d4', 7.4)}`,
  // ۲) نوار قلع‌کش
  `${scaBoard()}
   ${pad(140, 100, 14, 12)}${pad(166, 100, 14, 12)}
   ${solderBlob(153, 100, 9)}
   <path d="M96 92 H196" stroke="#c9a24a" stroke-width="8" stroke-linecap="round" opacity=".9"/>
   <path d="M96 92 H196" stroke="#e6c778" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 4"/>
   ${ptag(160, 56, 'نوار قلع‌کش را روی بریج بگذار', SC2.gold, { fs: 9 })}`,
  // ۳) هویه روی نوار
  `${scaBoard()}
   ${pad(140, 100, 14, 12)}${pad(166, 100, 14, 12)}
   ${solderBlob(153, 100, 9)}
   <path d="M96 92 H196" stroke="#c9a24a" stroke-width="8" stroke-linecap="round" opacity=".9"/>
   ${iron(120, 68, 30)}
   ${heat(140, 88, .8)}
   ${ptag(160, 56, 'هویه را روی نوار بکش', SC2.gold, { fs: 9 })}`,
  // ۴) قلع جذب نوار می‌شود
  `${scaBoard()}
   ${pad(140, 100, 14, 12)}${pad(166, 100, 14, 12)}
   <path d="M96 92 H196" stroke="#c9a24a" stroke-width="8" stroke-linecap="round" opacity=".9"/>
   ${solderBlob(153, 100, 4)}
   ${flow('M140 100 H186', 'sca-flow', '#ffe27a')}
   ${ptag(160, 56, 'قلع را نوار بالا می‌کشد', SC2.soft, { fs: 9 })}`,
  // ۵) پایه‌ها تمیز
  `${scaBoard()}
   ${pad(140, 100, 14, 12)}${pad(166, 100, 14, 12)}
   ${tick(238, 62, 10)}
   ${ptag(160, 56, 'بریج پاک شد', SC2.ok, { fs: 9.4 })}${scHint([['نوار', 'قلع‌کش'], ['هویه', 'روی نوار'], ['بریج', 'پاک']])}`
], ['بریج', 'نوار قلع‌کش', 'هویه روی نوار', 'جذب قلع', 'پایه‌های تمیز']);

// ---------- صحنه‌ی ۴۳: پروگرامر و فلش ----------
const scProg = () => scSVG('پروگرامر: اتصال، شناسه‌ی چیپ، فریمور و تأیید', [
  // ۱) اتصال پروگرامر
  `${scaBoard()}
   ${icChip(200, 100, 70, 34, 'U1', 4)}
   ${card(18, 66, 66, 46, 'PROG', '#7cf5c0', 9)}
   ${trace('M84 92 H160', 3)}${flow('M84 92 H160')}
   ${ptag(160, 52, 'پروگرامر را وصل کن', SC2.gold, { fs: 9.2 })}${scPin(40, 148, 'VCC', '#f2635a', 7.4)}${scPin(150, 148, 'SWD', '#ffe27a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) خواندن شناسه
  `${scaBoard()}
   ${icChip(200, 100, 70, 34, 'U1', 4)}
   ${card(18, 66, 66, 46, 'ID 0x1F', '#7cf5c0', 8)}
   ${trace('M84 92 H160', 3)}${flow('M84 92 H160')}
   ${flow('M84 92 H160', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 52, 'شناسه‌ی چیپ خوانده شد', SC2.ok, { fs: 9.2 })}`,
  // ۳) انتخاب فایل فریمور
  `${scaBoard()}
   ${icChip(200, 100, 70, 34, 'U1', 4)}
   ${card(18, 66, 66, 46, '.bin', SC2.gold, 10)}
   ${trace('M84 92 H160', 3)}${flow('M84 92 H160')}
   ${ptag(160, 52, 'فایل فریمور را انتخاب کن', SC2.gold, { fs: 9.2 })}`,
  // ۴) نوشتن
  `${scaBoard()}
   ${icChip(200, 100, 70, 34, 'U1', 4)}
   ${card(18, 66, 66, 46, 'WRITE', '#7cf5c0', 8)}
   ${flow('M84 92 H160', 'sca-flow', '#ffe27a')}
   ${spin(230, 56, 12, SC2.gold)}
   ${ptag(160, 52, 'در حال نوشتن… برق را قطع نکن', SC2.bad, { fs: 9 })}`,
  // ۵) تأیید
  `${scaBoard()}
   ${icChip(200, 100, 70, 34, 'U1', 4)}
   ${card(18, 66, 66, 46, 'VERIFY', SC2.ok, 8)}
   ${tick(244, 62, 10)}
   ${ptag(160, 52, 'نوشتن تأیید شد', SC2.ok, { fs: 9.4 })}${scHint([['اتصال', 'SWD'], ['ID', 'چیپ'], ['نوشتن', 'تأیید']])}`
], ['اتصال پروگرامر', 'خواندن شناسه', 'فایل فریمور', 'نوشتن', 'تأیید']);

// =====================================================================
//  صحنه‌های تازه (بخش ۶): شگردهای حل مسئله و ابزارهای حرفه‌ای
//  ۶ صحنه: تزریق ولتاژ، رزین/حرارت، ESR، دو نیمه کردن، تزریق سیگنال، تست جریان
// =====================================================================

// ---------- صحنه‌ی ۴۴: تزریق ولتاژ برای یافتن اتصال کوتاه ----------
const scInjection = () => scSVG('تزریق ولتاژ: منبع محدود، پروب روی ریل و پیدا کردن نقطه‌ی داغ', [
  // ۱) آماده‌سازی: برد بی‌برق
  `${scaBoard()}
   ${icChip(170, 96, 76, 36, 'U1', 4)}
   ${capSMD(96, 100, 26, 16)}${resSMD(240, 100, 34, 16, '103')}
   ${cross(60, 60, 11)}
   ${ptag(160, 148, 'برق اصلی را قطع کن', SC2.soft, { fs: 9.4 })}
   ${ptag(160, 168, 'تزریق فقط روی برد بی‌برق', SC2.bad, { fs: 8.8 })}${scPin(40, 148, 'VIN', '#ffe27a', 7.4)}${scPin(150, 148, 'GND', '#9fb2d4', 7.4)}${scPin(260, 148, 'VCC', '#f2635a', 7.4)}`,
  // ۲) منبع محدود: ولتاژ و جریان کم
  `${scaBoard()}
   ${icChip(170, 96, 76, 36, 'U1', 4)}
   ${card(14, 62, 66, 44, '1.0V', '#7cf5c0', 10)}
   ${trace('M80 84 H132', 3)}${flow('M80 84 H132')}
   ${probe(86, 110, 132, 100, SC2.bad)}${flow('M86 110 L132 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 148, 'ولتاژ کم و جریان محدود', SC2.gold, { fs: 9.4 })}
   ${ptag(160, 168, 'حداکثر ۱۰۰ میلی‌آمپر', SC2.soft, { fs: 8.8 })}`,
  // ۳) پروب روی ریل مشکوک + آمپرمتر سمت چپ
  `${scaBoard()}
   ${icChip(210, 96, 70, 34, 'U1', 4)}
   ${capSMD(140, 100, 26, 16)}
   ${trace('M100 100 H127', 3)}${flow('M100 100 H127')}
   ${mm({ x: 8, y: 24, w: 88, h: 118, reading: '0.42 A', mode: 'A' })}
   ${probe(92, 116, 140, 108, SC2.bad)}${flow('M92 116 L140 108', 'sca-flow', '#7cf5c0')}${probe(92, 132, 140, 128, '#1a1f2b')}${flow('M92 132 L140 128', 'sca-flow', '#7cf5c0')}
   ${ptag(228, 52, 'جریان بالا = اتصال کوتاه', SC2.bad, { fs: 8.6 })}`,
  // ۴) نقطه‌ی داغ
  `${scaBoard()}
   ${icChip(200, 96, 70, 34, 'U1', 4)}
   ${capSMD(120, 100, 26, 16)}
   ${heat(120, 92, 1.2)}
   ${thermo(268, 76, '68°C')}
   ${arrow(150, 150, 132, 118, SC2.bad, 2)}${flow('M150 150 L132 118')}
   ${ptag(160, 168, 'هر جا داغ شد، مقصر همان‌جاست', SC2.bad, { fs: 8.8 })}`,
  // ۵) قطعه‌ی مقصر را بردار
  `${scaBoard()}
   ${icChip(200, 96, 70, 34, 'U1', 4)}
   ${pad(120, 100, 16, 12)}
   ${tick(60, 60, 11)}
   ${ptag(160, 148, 'خازن مقصر را بردار و دوباره تست کن', SC2.ok, { fs: 9 })}
   ${ptag(160, 168, 'حالا جریان باید نزدیک صفر شود', SC2.soft, { fs: 8.8 })}${scHint([['ولتاژ', 'کم'], ['جریان', '<۱۰۰mA'], ['داغ', 'مقصر']])}`
], ['آماده‌سازی', 'منبع محدود', 'پروب روی ریل', 'نقطه‌ی داغ', 'برداشتن قطعه']);

const scRosin = () => scSVG('شگرد رزین: پوشاندن با رزین، حرارت ملایم و دیدن قطعه‌ی داغ', [
  // ۱) پوشاندن ناحیه با رزین
  `${scaBoard()}
   ${icChip(160, 100, 80, 38, 'U1', 5)}
   <rect x="70" y="70" width="180" height="60" rx="6" fill="#e8c97a" opacity=".18" stroke="#e8c97a" stroke-width="1" stroke-dasharray="4 3"/>
   ${ptag(160, 56, 'ناحیه‌ی مشکوک را با رزین بپوشان', SC2.gold, { fs: 9 })}${scPin(40, 148, 'VCC', '#f2635a', 7.4)}${scPin(150, 148, 'GND', '#9fb2d4', 7.4)}${scPin(260, 148, 'IC', '#ffe27a', 7.4)}`,
  // ۲) حرارت ملایم با هوای گرم
  `${scaBoard()}
   ${icChip(160, 100, 80, 38, 'U1', 5)}
   <rect x="70" y="70" width="180" height="60" rx="6" fill="#e8c97a" opacity=".18" stroke="#e8c97a" stroke-width="1" stroke-dasharray="4 3"/>
   ${heat(118, 96, 1.1)}
   ${arrow(230, 78, 132, 94, SC2.gold, 2)}${flow('M230 78 L132 94')}
   ${ptag(160, 56, 'کمی گرم کن تا رزین نرم شود', SC2.soft, { fs: 9 })}`,
  // ۳) قطعه‌ی داغ رزین را آب می‌کند
  `${scaBoard()}
   ${icChip(160, 100, 80, 38, 'U1', 5)}
   <rect x="70" y="70" width="180" height="60" rx="6" fill="#e8c97a" opacity=".18" stroke="#e8c97a" stroke-width="1" stroke-dasharray="4 3"/>
   <circle cx="120" cy="100" r="14" fill="#ffe27a" opacity=".55"/>
   ${ptag(160, 56, 'هر جا رزین زود آب شد = داغ', SC2.bad, { fs: 9 })}`,
  // ۴) تایید با انگشت (احتیاط)
  `${scaBoard()}
   ${icChip(160, 100, 80, 38, 'U1', 5)}
   <circle cx="120" cy="100" r="12" fill="none" stroke="${SC2.gold}" stroke-width="2" stroke-dasharray="3 3"/>
   ${ptag(160, 56, 'با انگشت خشک و کوتاه لمس کن', SC2.soft, { fs: 9 })}
   ${ptag(160, 152, 'اگر سوزاند، همان قطعه است', SC2.bad, { fs: 8.8 })}`,
  // ۵) تعویض قطعه
  `${scaBoard()}
   ${icChip(160, 100, 80, 38, 'U1', 5)}
   ${tick(244, 60, 11)}
   ${ptag(160, 152, 'قطعه‌ی داغ را عوض کن', SC2.ok, { fs: 9.4 })}${scHint([['رزین', 'پوشش'], ['گرما', 'ملایم'], ['آب‌شدن', 'داغ']])}`
], ['پوشاندن با رزین', 'گرم کردن ملایم', 'دیدن نقطه‌ی آب‌شده', 'تأیید با لمس', 'تعویض قطعه']);

// ---------- صحنه‌ی ۴۶: اندازه‌گیری ESR خازن ----------
const scEsr = () => scSVG('ESR خازن: خازن را خالی کن، با ESR بسنج و مقدار درست را بخوان', [
  // ۱) خالی کردن خازن
  `${scaBoard()}
   ${elecCap(150, 96, 22)}
   ${resSMD(230, 120, 40, 18, '100')}
   ${trace('M170 104 H210', 3)}${flow('M170 104 H210')}
   ${ptag(160, 46, 'خازن را با مقاومت خالی کن', SC2.gold, { fs: 9.2 })}
   ${ptag(160, 168, 'ولتاژ باقی‌مانده را با مولتی‌متر چک کن', SC2.soft, { fs: 8.6 })}${scPin(40, 148, '+', '#f2635a', 7.4)}${scPin(150, 148, '−', '#9fb2d4', 7.4)}${scPin(260, 148, 'ESR', '#ffe27a', 7.4)}`,
  // ۲) اتصال پروب ESR
  `${scaBoard()}
   ${elecCap(170, 96, 22)}
   ${mm({ x: 12, y: 26, w: 96, h: 120, reading: '0.08 Ω', mode: 'Ω' })}
   ${probe(108, 116, 160, 100, SC2.bad)}${flow('M108 116 L160 100', 'sca-flow', '#7cf5c0')}${probe(108, 132, 180, 100, '#1a1f2b')}${flow('M108 132 L180 100', 'sca-flow', '#7cf5c0')}
   ${ptag(170, 168, 'پروب‌ها را روی دو سر خازن بگذار', SC2.gold, { fs: 9 })}`,
  // ۳) خواندن ESR
  `${scaBoard()}
   ${elecCap(170, 96, 22)}
   ${mm({ x: 12, y: 26, w: 96, h: 120, reading: '0.35 Ω', mode: 'Ω' })}
   ${probe(108, 116, 160, 100, SC2.bad)}${flow('M108 116 L160 100', 'sca-flow', '#7cf5c0')}${probe(108, 132, 180, 100, '#1a1f2b')}${flow('M108 132 L180 100', 'sca-flow', '#7cf5c0')}
   ${ptag(170, 168, 'ESR بالا = خازن پیر یا خشک', SC2.bad, { fs: 9 })}`,
  // ۴) مقایسه با خازن نو
  `${scaBoard()}
   ${elecCap(120, 96, 20)}${elecCap(220, 96, 20)}
   ${tick(120, 156, 10)}${cross(220, 156, 10)}
   ${ptag(160, 46, 'نو: ۰.۰۸ · کهنه: ۰.۳۵ اهم', SC2.soft, { fs: 9 })}`,
  // ۵) تعویض
  `${scaBoard()}
   ${elecCap(160, 96, 22)}
   ${tick(244, 60, 11)}
   ${ptag(160, 168, 'خازن تازه با ESR کم بگذار', SC2.ok, { fs: 9.2 })}${scHint([['تخلیه', 'اول'], ['ESR', '<۱Ω'], ['D', 'اتلاف']])}`
], ['خالی کردن خازن', 'اتصال پروب', 'خواندن ESR', 'مقایسه', 'تعویض']);

// ---------- صحنه‌ی ۴۷: شگرد دو نیمه کردن ----------
const scHalf = () => scSVG('دو نیمه کردن: مدار را نصف کن و نیمه‌ی خراب را پیدا کن', [
  // ۱) مدار کامل
  `${scaBoard()}
   ${icChip(60, 100, 44, 28, 'U1', 3)}
   ${icChip(160, 100, 44, 28, 'U2', 3)}
   ${icChip(260, 100, 44, 28, 'U3', 3)}
   ${trace('M84 100 H138', 3)}${flow('M84 100 H138')}${trace('M184 100 H238', 3)}${flow('M184 100 H238')}
   ${ptag(160, 62, 'سیگنال از U1 به U3 می‌رود', SC2.soft, { fs: 9 })}${scPin(40, 148, 'IN', '#ffe27a', 7.4)}${scPin(150, 148, 'MID', '#7cf5c0', 7.4)}${scPin(260, 148, 'OUT', '#34c97a', 7.4)}`,
  // ۲) نقطه‌ی وسط را بسنج
  `${scaBoard()}
   ${icChip(60, 100, 44, 28, 'U1', 3)}
   ${icChip(160, 100, 44, 28, 'U2', 3)}
   ${icChip(260, 100, 44, 28, 'U3', 3)}
   ${trace('M84 100 H138', 3)}${flow('M84 100 H138')}${trace('M184 100 H238', 3)}${flow('M184 100 H238')}
   ${probe(160, 140, 160, 116, SC2.bad)}${flow('M160 140 L160 116', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 62, 'وسط مدار را بسنج', SC2.gold, { fs: 9.4 })}`,
  // ۳) نیمه‌ی سالم را کنار بگذار
  `${scaBoard()}
   ${icChip(60, 100, 44, 28, 'U1', 3)}
   ${icChip(160, 100, 44, 28, 'U2', 3)}
   ${icChip(260, 100, 44, 28, 'U3', 3)}
   ${trace('M84 100 H138', 3)}${flow('M84 100 H138')}${trace('M184 100 H238', 3)}${flow('M184 100 H238')}
   <rect x="20" y="70" width="100" height="60" rx="8" fill="none" stroke="${SC2.ok}" stroke-width="1.6" stroke-dasharray="4 3"/>
   ${tick(40, 62, 9)}
   ${ptag(160, 62, 'نیمه‌ی سالم = نیمه‌ی چپ', SC2.ok, { fs: 9.2 })}`,
  // ۴) نیمه‌ی خراب را نصف کن
  `${scaBoard()}
   ${icChip(60, 100, 44, 28, 'U1', 3)}
   ${icChip(160, 100, 44, 28, 'U2', 3)}
   ${icChip(260, 100, 44, 28, 'U3', 3)}
   ${trace('M84 100 H138', 3)}${flow('M84 100 H138')}${trace('M184 100 H238', 3)}${flow('M184 100 H238')}
   <rect x="210" y="70" width="96" height="60" rx="8" fill="none" stroke="${SC2.bad}" stroke-width="1.6" stroke-dasharray="4 3"/>
   ${probe(238, 140, 238, 116, SC2.bad)}${flow('M238 140 L238 116', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 62, 'باز هم نصف کن', SC2.bad, { fs: 9.2 })}`,
  // ۵) قطعه‌ی مقصر
  `${scaBoard()}
   ${icChip(260, 100, 44, 28, 'U3', 3)}
   ${cross(120, 116, 11)}
   ${ptag(160, 168, 'قطعه‌ی مقصر پیدا شد', SC2.bad, { fs: 9.4 })}${scHint([['وسط', 'بسنج'], ['نیمه', 'سالم'], ['نصف', 'باز هم']])}`
], ['مدار کامل', 'سنجش وسط', 'نیمه‌ی سالم', 'نصف کردن دوباره', 'قطعه‌ی مقصر']);

// ---------- صحنه‌ی ۴۸: تزریق سیگنال ----------
const scSigInj = () => scSVG('تزریق سیگنال: مولد سیگنال، دنبال کردن موج و پیدا کردن مرحله‌ی خراب', [
  // ۱) مولد سیگنال
  `${scaBoard()}
   ${icChip(60, 100, 44, 28, 'U1', 3)}
   ${icChip(160, 100, 44, 28, 'U2', 3)}
   ${icChip(260, 100, 44, 28, 'U3', 3)}
   ${trace('M84 100 H138', 3)}${flow('M84 100 H138')}${trace('M184 100 H238', 3)}${flow('M184 100 H238')}
   ${card(14, 140, 60, 30, '1kHz', '#7cf5c0', 9)}
   ${trace('M74 156 H60 V118', 3)}${flow('M74 156 H60 V118')}
   ${ptag(160, 52, 'سیگنال تست را به ورودی بده', SC2.gold, { fs: 9 })}${scPin(40, 148, 'IN', '#ffe27a', 7.4)}${scPin(150, 148, 'MID', '#7cf5c0', 7.4)}${scPin(260, 148, 'OUT', '#34c97a', 7.4)}`,
  // ۲) اندازه‌گیری در ورودی
  `${scaBoard()}
   ${icChip(200, 100, 44, 28, 'U1', 3)}
   ${icChip(266, 100, 44, 28, 'U2', 3)}
   ${trace('M222 100 H244', 3)}${flow('M222 100 H244')}
   ${scope({ x: 8, y: 22, w: 140, h: 96, wave: wavePath(20, 40, 84, 46, [.5, .08, .92, .08, .92, .08, .92, .5]) })}
   ${probe(248, 132, 200, 116, SC2.bad)}${flow('M248 132 L200 116', 'sca-flow', '#7cf5c0')}
   ${ptag(230, 60, 'ورودی: موج سالم', SC2.ok, { fs: 9 })}`,
  // ۳) وسط مسیر
  `${scaBoard()}
   ${icChip(200, 100, 44, 28, 'U1', 3)}
   ${icChip(266, 100, 44, 28, 'U2', 3)}
   ${trace('M222 100 H244', 3)}${flow('M222 100 H244')}
   ${scope({ x: 8, y: 22, w: 140, h: 96, wave: wavePath(20, 40, 84, 46, [.5, .08, .92, .08, .92, .08, .92, .5]) })}
   ${probe(248, 132, 244, 116, SC2.bad)}${flow('M248 132 L244 116', 'sca-flow', '#7cf5c0')}
   ${ptag(230, 60, 'وسط: موج هنوز سالم', SC2.ok, { fs: 9 })}`,
  // ۴) خروجی: موج افتاد
  `${scaBoard()}
   ${icChip(200, 100, 44, 28, 'U1', 3)}
   ${icChip(266, 100, 44, 28, 'U2', 3)}
   ${trace('M222 100 H244', 3)}${flow('M222 100 H244')}
   ${scope({ x: 8, y: 22, w: 140, h: 96, wave: wavePath(20, 46, 84, 4, [.5, .5, .5, .5, .5, .5, .5, .5]) })}
   ${probe(248, 132, 266, 116, SC2.bad)}${flow('M248 132 L266 116', 'sca-flow', '#7cf5c0')}
   ${cross(230, 52, 9)}
   ${ptag(230, 78, 'خروجی: موج نیست', SC2.bad, { fs: 9 })}`,
  // ۵) مرحله‌ی مقصر
  `${scaBoard()}
   ${icChip(160, 100, 44, 28, 'U2', 3)}
   ${cross(160, 148, 11)}
   ${ptag(160, 60, 'مرحله‌ی خراب پیدا شد', SC2.bad, { fs: 9.4 })}${scHint([['ورودی', 'موج'], ['وسط', 'سالم'], ['خروجی', 'نیست']])}`
], ['مولد سیگنال', 'ورودی', 'وسط مسیر', 'خروجی', 'مرحله‌ی مقصر']);

const scCurr = () => scSVG('اندازه‌گیری جریان: شنت، افت ولتاژ و محاسبه‌ی جریان', [
  // ۱) مقاومت شنت
  `${scaBoard()}
   ${resSMD(160, 100, 52, 22, '0.01')}
   ${trace('M30 100 H134', 3)}${flow('M30 100 H134')}${trace('M186 100 H290', 3)}${flow('M186 100 H290')}
   ${ptag(160, 56, 'شنت: مقاومت کم‌مقدار و پرتوان', SC2.gold, { fs: 9 })}${scPin(40, 148, 'V+', '#f2635a', 7.4)}${scPin(150, 148, 'V−', '#9fb2d4', 7.4)}${scPin(260, 148, 'SENSE', '#ffe27a', 7.4)}`,
  // ۲) اندازه‌گیری افت ولتاژ روی شنت
  `${scaBoard()}
   ${resSMD(160, 100, 52, 22, '0.01')}
   ${trace('M30 100 H134', 3)}${flow('M30 100 H134')}${trace('M186 100 H290', 3)}${flow('M186 100 H290')}
   ${mm({ x: 12, y: 26, w: 96, h: 120, reading: '25 mV', mode: 'mV' })}
   ${probe(108, 112, 134, 100, SC2.bad)}${flow('M108 112 L134 100', 'sca-flow', '#7cf5c0')}${probe(108, 130, 186, 100, '#1a1f2b')}${flow('M108 130 L186 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 152, 'ولتاژ دو سر شنت را بسنج', SC2.gold, { fs: 9 })}`,
  // ۳) محاسبه‌ی جریان
  `${scaBoard()}
   ${resSMD(160, 100, 52, 22, '0.01')}
   ${trace('M30 100 H134', 3)}${flow('M30 100 H134')}${trace('M186 100 H290', 3)}${flow('M186 100 H290')}
   ${card(96, 138, 128, 30, 'I = 25mV / 0.01Ω', '#7cf5c0', 9)}
   ${ptag(160, 56, 'جریان = افت ولتاژ ÷ مقاومت', SC2.soft, { fs: 9 })}`,
  // ۴) نتیجه: ۲.۵ آمپر
  `${scaBoard()}
   ${resSMD(160, 100, 52, 22, '0.01')}
   ${trace('M30 100 H134', 3)}${flow('M30 100 H134')}${trace('M186 100 H290', 3)}${flow('M186 100 H290')}
   ${card(96, 138, 128, 30, 'I = 2.5 A', SC2.gold, 11)}
   ${tick(244, 60, 11)}
   ${ptag(160, 56, 'جریان مصرفی برد', SC2.ok, { fs: 9.2 })}`,
  // ۵) مقایسه با حالت درست
  `${scaBoard()}
   ${resSMD(160, 100, 52, 22, '0.01')}
   ${trace('M30 100 H134', 3)}${flow('M30 100 H134')}${trace('M186 100 H290', 3)}${flow('M186 100 H290')}
   ${arrow(40, 78, 120, 78, SC2.gold, 2)}${flow('M40 78 L120 78')}
   ${ptag(160, 60, 'جریان زیاد = اتصال کوتاه', SC2.bad, { fs: 9 })}
   ${ptag(160, 168, 'جریان کم = مدار باز', SC2.soft, { fs: 8.8 })}${scHint([['شنت', 'کم‌اهم'], ['افت', 'ولتاژ'], ['I', 'V÷R']])}`
], ['مقاومت شنت', 'افت ولتاژ', 'محاسبه', 'نتیجه', 'تفسیر']);

// =====================================================================
//  صحنه‌های تازه (بخش ۷): سناریوهای حرفه‌ای تعمیر
//  ۶ صحنه: آب‌خوردگی، برد شکسته، بعد از نوسان برق، هویه/پد کنده‌شده،
//          تعمیر موقت، تست ماژولار
// =====================================================================

// ---------- صحنه‌ی ۵۰: آب‌خوردگی و نشتی ----------
const scWater = () => scSVG('آب‌خوردگی: خاموش کن، بشور، خشک کن و مسیرهای سوخته را پیدا کن', [
  // ۱) برق را قطع کن
  `${scaBoard()}
   ${icChip(170, 100, 76, 34, 'U1', 4)}
   ${card(14, 46, 72, 26, 'باتری', SC2.gold, 9)}
   ${cross(50, 112, 11)}
   ${ptag(160, 152, 'اول باتری را جدا کن', SC2.gold, { fs: 9.2 })}
   ${ptag(160, 172, 'برد را روشن نکن', SC2.bad, { fs: 8.8 })}${scPin(40, 148, 'VCC', '#f2635a', 7.4)}${scPin(150, 148, 'GND', '#9fb2d4', 7.4)}${scPin(260, 148, 'IO', '#ffe27a', 7.4)}`,
  // ۲) شستن با الکل
  `${scaBoard()}
   ${icChip(170, 100, 76, 34, 'U1', 4)}
   ${card(14, 56, 78, 30, 'ایزوپروپیل', SC2.blue, 8.6)}
   ${spark(96, 96)}${spark(112, 118)}
   ${flow('M40 100 H132', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 152, 'با الکل و برس نرم بشور', SC2.blue, { fs: 9.2 })}`,
  // ۳) خشک کردن
  `${scaBoard()}
   ${icChip(170, 100, 76, 34, 'U1', 4)}
   ${heat(120, 92, 1.1)}
   ${thermo(252, 80, '60°C')}
   ${ptag(160, 152, 'هوای گرم و کم‌فشار', SC2.gold, { fs: 9.2 })}
   ${ptag(160, 172, 'هیچ خازنی را گرم نکن', SC2.soft, { fs: 8.8 })}`,
  // ۴) پیدا کردن خوردگی
  `${scaBoard()}
   ${icChip(200, 100, 70, 34, 'U1', 4)}
   ${trace('M60 100 H164', 3)}${flow('M60 100 H164')}
   ${crack(110, 92, 1.2)}
   ${arrow(96, 148, 118, 118, SC2.bad, 2)}${flow('M96 148 L118 118')}
   ${ptag(160, 152, 'مسیر سبز/سفید = خوردگی', SC2.bad, { fs: 9.2 })}`,
  // ۵) مسیر را تمیز و تعمیر کن
  `${scaBoard()}
   ${icChip(200, 100, 70, 34, 'U1', 4)}
   ${trace('M60 100 H164', 5)}${flow('M60 100 H164')}
   ${solderBlob(112, 100, 8)}
   ${tick(60, 60, 11)}
   ${ptag(160, 152, 'مسیر را تمیز و با قلع بازسازی کن', SC2.ok, { fs: 9 })}${scHint([['باتری', 'جدا'], ['الکل', 'شست‌وشو'], ['هوا', 'خشک']])}`
], ['قطع برق', 'شست‌وشو', 'خشک کردن', 'پیدا کردن خوردگی', 'بازسازی مسیر']);

// ---------- صحنه‌ی ۵۱: برد شکسته و پد کنده‌شده ----------
const scCracked = () => scSVG('برد شکسته: ترک را تعقیب کن، پل بزن و با چسب محکم کن', [
  // ۱) ترک را پیدا کن
  `${scaBoard()}
   ${icChip(90, 100, 62, 32, 'U1', 4)}
   ${icChip(230, 100, 62, 32, 'U2', 4)}
   ${crack(160, 78, 1.3)}
   ${ptag(160, 152, 'ترک را با ذره‌بین ببین', SC2.gold, { fs: 9.2 })}${scPin(40, 148, 'A', '#ffe27a', 7.4)}${scPin(150, 148, 'B', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) مسیرهای قطع‌شده
  `${scaBoard()}
   ${icChip(90, 100, 62, 32, 'U1', 4)}
   ${icChip(230, 100, 62, 32, 'U2', 4)}
   ${trace('M120 100 H152', 3)}${flow('M120 100 H152')}${trace('M168 100 H200', 3)}${flow('M168 100 H200')}
   ${cross(160, 130, 9)}
   ${ptag(160, 152, 'دو سر مسیر را با مولتی‌متر چک کن', SC2.bad, { fs: 9 })}`,
  // ۳) سیم‌کشی پل
  `${scaBoard()}
   ${icChip(90, 100, 62, 32, 'U1', 4)}
   ${icChip(230, 100, 62, 32, 'U2', 4)}
   ${trace('M120 100 H152', 3)}${flow('M120 100 H152')}${trace('M168 100 H200', 3)}${flow('M168 100 H200')}
   <path d="M120 100 Q160 66 200 100" fill="none" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/>
   ${ptag(160, 152, 'با سیم نازک پل بزن', SC2.gold, { fs: 9.2 })}`,
  // ۴) محکم کردن با چسب
  `${scaBoard()}
   ${icChip(90, 100, 62, 32, 'U1', 4)}
   ${icChip(230, 100, 62, 32, 'U2', 4)}
   <rect x="150" y="70" width="20" height="60" rx="3" fill="#c9d6ee" opacity=".22" stroke="#c9d6ee" stroke-width="1" stroke-dasharray="4 3"/>
   ${ptag(160, 152, 'چسب اپوکسی یا چسب مخصوص برد', SC2.soft, { fs: 9 })}`,
  // ۵) تست نهایی
  `${scaBoard()}
   ${icChip(90, 100, 62, 32, 'U1', 4)}
   ${icChip(230, 100, 62, 32, 'U2', 4)}
   ${trace('M120 100 H200', 4)}${flow('M120 100 H200')}
   ${tick(160, 152, 11)}
   ${ptag(160, 176, 'اتصال را دوباره با بوق بسنج', SC2.ok, { fs: 8.8 })}${scHint([['ذره‌بین', 'ترک'], ['بوق', 'مسیر'], ['پل', 'سیم']])}`
], ['پیدا کردن ترک', 'مسیر قطع‌شده', 'پل سیمی', 'محکم کردن', 'تست نهایی']);

// ---------- صحنه‌ی ۵۲: بعد از نوسان برق ----------
const scSurge = () => scSVG('نوسان برق: فیوز، وریستور و آی‌سی محافظ را به ترتیب چک کن', [
  // ۱) فیوز
  `${scaBoard()}
   ${fuseSMD(120, 92, 50, 22, '2A')}
   ${trace('M60 92 H95', 3)}${flow('M60 92 H95')}${trace('M145 92 H260', 3)}${flow('M145 92 H260')}
   ${mm({ x: 216, y: 22, w: 84, h: 104, reading: 'OL', mode: 'beep' })}
   ${ptag(140, 152, 'فیوز را با بوق بسنج', SC2.gold, { fs: 9.2 })}${scPin(40, 148, 'IN', '#ffe27a', 7.4)}${scPin(150, 148, 'MOV', '#7cf5c0', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) وریستور
  `${scaBoard()}
   ${fuseSMD(96, 92, 46, 20, '2A')}
   ${resSMD(210, 92, 46, 20, 'VR')}
   ${trace('M119 92 H187', 3)}${flow('M119 92 H187')}
   ${probe(150, 138, 187, 100, SC2.bad)}${flow('M150 138 L187 100', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 152, 'وریستور باید OL باشد', SC2.bad, { fs: 9.2 })}`,
  // ۳) آی‌سی محافظ
  `${scaBoard()}
   ${icChip(160, 100, 70, 34, 'U1', 4)}
   ${trace('M70 100 H125', 3)}${flow('M70 100 H125')}${trace('M195 100 H262', 3)}${flow('M195 100 H262')}
   ${spark(160, 74)}
   ${ptag(160, 152, 'اگر اتصال کوتاه است، آی‌سی سوخته', SC2.bad, { fs: 9 })}`,
  // ۴) تعویض قطعه‌ی سوخته
  `${scaBoard()}
   ${icChip(160, 100, 70, 34, 'U1', 4)}
   ${heat(160, 92, 1.1)}
   ${arrow(210, 140, 186, 118, SC2.gold, 2)}${flow('M210 140 L186 118')}
   ${ptag(160, 152, 'قطعه را با هوای گرم عوض کن', SC2.gold, { fs: 9 })}`,
  // ۵) تست با منبع محدود
  `${scaBoard()}
   ${icChip(160, 100, 70, 34, 'U1', 4)}
   ${card(14, 58, 72, 32, '5V 100mA', SC2.blue, 8.6)}
   ${tick(244, 60, 11)}
   ${ptag(160, 152, 'با منبع محدود تست کن', SC2.ok, { fs: 9.2 })}${scHint([['فیوز', 'بوق'], ['وریستور', 'OL'], ['محافظ', 'آی‌سی']])}`
], ['فیوز', 'وریستور', 'آی‌سی محافظ', 'تعویض', 'تست محدود']);

// ---------- صحنه‌ی ۵۳: هویه‌ی نادرست و پد کنده‌شده ----------
const scPadLift = () => scSVG('پد کنده‌شده: حرارت زیاد و قلع کم پد را می‌کند؛ راه بازسازی', [
  // ۱) پد سالم
  `${scaBoard()}
   ${pad(120, 100, 22, 14)}${pad(200, 100, 22, 14)}
   ${trace('M60 100 H109', 3)}${flow('M60 100 H109')}${trace('M211 100 H262', 3)}${flow('M211 100 H262')}
   ${ptag(160, 152, 'پد سالم روی فیبر محکم است', SC2.gold, { fs: 9.2 })}${scPin(40, 148, '1', '#ffe27a', 7.4)}${scPin(150, 148, '2', '#34c97a', 7.4)}${scPin(260, 148, 'PAD', '#9fb2d4', 7.4)}`,
  // ۲) حرارت زیاد
  `${scaBoard()}
   ${pad(120, 100, 22, 14)}${pad(200, 100, 22, 14)}
   ${iron(196, 96, 20)}
   ${heat(200, 84, 1.1)}
   ${thermo(252, 66, '420°C')}
   ${ptag(160, 152, 'حرارت زیاد و قلع کم = پد می‌کند', SC2.bad, { fs: 9 })}`,
  // ۳) پد کنده شد
  `${scaBoard()}
   ${pad(120, 100, 22, 14)}
   <rect x="188" y="92" width="26" height="16" rx="3" fill="none" stroke="${SC2.bad}" stroke-width="1.6" stroke-dasharray="3 3"/>
   ${cross(201, 128, 9)}
   ${ptag(160, 152, 'جای پد خالی شد', SC2.bad, { fs: 9.2 })}`,
  // ۴) بازسازی پد
  `${scaBoard()}
   ${pad(120, 100, 22, 14)}
   ${trace('M188 100 H224', 4)}${flow('M188 100 H224')}
   ${solderBlob(206, 100, 8)}
   ${ptag(160, 152, 'با سیم‌کشی و قلع پد را بساز', SC2.gold, { fs: 9 })}`,
  // ۵) نتیجه
  `${scaBoard()}
   ${pad(120, 100, 22, 14)}${pad(206, 100, 26, 16)}
   ${tick(60, 60, 11)}
   ${ptag(160, 152, 'دمای هویه ۳۲۰ تا ۳۵۰ درجه', SC2.ok, { fs: 9 })}${scHint([['حرارت', 'زیاد'], ['قلع', 'کم'], ['وایر', 'بازسازی']])}`
], ['پد سالم', 'حرارت زیاد', 'پد کنده شد', 'بازسازی', 'نتیجه']);

// ---------- صحنه‌ی ۵۴: تعمیر موقت برای تست ----------
const scTempFix = () => scSVG('تعمیر موقت: پل بزن، تست کن، بعد درستش کن', [
  // ۱) قطعه‌ی شکسته
  `${scaBoard()}
   ${resSMD(160, 100, 44, 18, '103')}
   ${crack(160, 100, .9)}
   ${trace('M60 100 H138', 3)}${flow('M60 100 H138')}${trace('M182 100 H262', 3)}${flow('M182 100 H262')}
   ${ptag(160, 152, 'قطعه شکسته است', SC2.bad, { fs: 9.2 })}${scPin(40, 148, 'A', '#ffe27a', 7.4)}${scPin(150, 148, 'B', '#34c97a', 7.4)}${scPin(260, 148, 'GND', '#9fb2d4', 7.4)}`,
  // ۲) پل موقت
  `${scaBoard()}
   ${resSMD(160, 100, 44, 18, '103')}
   <path d="M138 100 Q160 78 182 100" fill="none" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/>
   ${ptag(160, 152, 'موقتاً با قلع یا سیم پل بزن', SC2.gold, { fs: 9 })}`,
  // ۳) تست کارکرد
  `${scaBoard()}
   ${resSMD(160, 100, 44, 18, '103')}
   <path d="M138 100 Q160 78 182 100" fill="none" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/>
   ${tick(244, 60, 11)}
   ${ptag(160, 152, 'مدار را تست کن', SC2.ok, { fs: 9.2 })}`,
  // ۴) خطر پل دائم
  `${scaBoard()}
   ${resSMD(160, 100, 44, 18, '103')}
   <path d="M138 100 Q160 78 182 100" fill="none" stroke="#ffe27a" stroke-width="2.6" stroke-linecap="round"/>
   ${spark(160, 74)}
   ${ptag(160, 152, 'پل دائم = ریسک سوختن', SC2.bad, { fs: 9.2 })}`,
  // ۵) تعویض واقعی
  `${scaBoard()}
   ${resSMD(160, 100, 44, 18, '103')}
   ${heat(160, 92, 1)}
   ${ptag(160, 152, 'قطعه‌ی درست را جایگزین کن', SC2.ok, { fs: 9.2 })}${scHint([['پل', 'موقت'], ['تست', 'مدار'], ['دائم', 'ریسک']])}`
], ['قطعه‌ی شکسته', 'پل موقت', 'تست کارکرد', 'خطر پل دائم', 'تعویض واقعی']);

// ---------- صحنه‌ی ۵۵: تست ماژولار و جداسازی ----------
const scModular = () => scSVG('تست ماژولار: بخش‌ها را جدا کن و هر کدام را تنها تست کن', [
  // ۱) برد کامل
  `${scaBoard()}
   ${card(24, 70, 74, 40, 'POWER', SC2.gold, 8.6)}
   ${card(122, 70, 74, 40, 'MCU', SC2.blue, 8.6)}
   ${card(220, 70, 74, 40, 'IO', SC2.violet, 8.6)}
   ${ptag(160, 152, 'برد را به بخش‌ها تقسیم کن', SC2.soft, { fs: 9.2 })}${flow('M98 90 H122', 'sca-flow', '#ffe27a')}${scPin(40, 148, 'PWR', '#f2635a', 7.4)}${scPin(150, 148, 'MCU', '#ffe27a', 7.4)}${scPin(260, 148, 'IO', '#7cf5c0', 7.4)}`,
  // ۲) جدا کردن تغذیه
  `${scaBoard()}
   ${card(24, 70, 74, 40, 'POWER', SC2.gold, 8.6)}
   ${card(122, 70, 74, 40, 'MCU', SC2.blue, 8.6)}
   ${card(220, 70, 74, 40, 'IO', SC2.violet, 8.6)}
   ${cross(160, 92, 9)}
   ${ptag(160, 152, 'اول تغذیه را تنها تست کن', SC2.gold, { fs: 9.2 })}${flow('M196 90 H220', 'sca-flow', '#ffe27a')}`,
  // ۳) تست هر ماژول
  `${scaBoard()}
   ${card(96, 62, 66, 38, 'POWER', SC2.ok, 8.4)}
   ${card(172, 62, 62, 38, 'MCU', SC2.blue, 8.4)}
   ${card(244, 62, 62, 38, 'IO', SC2.violet, 8.4)}
   ${mm({ x: 12, y: 40, w: 72, h: 84, reading: '3.3 V', mode: 'V' })}
   ${tick(120, 124, 10)}
   ${ptag(160, 172, 'تغذیه سالم است', SC2.ok, { fs: 8.8 })}${flow('M162 81 H172', 'sca-flow', '#ffe27a')}`,
  // ۴) ماژول مقصر
  `${scaBoard()}
   ${card(24, 70, 74, 40, 'POWER', SC2.ok, 8.6)}
   ${card(122, 70, 74, 40, 'MCU', SC2.blue, 8.6)}
   ${card(220, 70, 74, 40, 'IO', SC2.bad, 8.6)}
   ${cross(257, 132, 10)}
   ${ptag(160, 152, 'ماژول IO جواب نمی‌دهد', SC2.bad, { fs: 9.2 })}${flow('M98 90 H122', 'sca-flow', '#ffe27a')}`,
  // ۵) نتیجه
  `${scaBoard()}
   ${card(24, 70, 74, 40, 'POWER', SC2.ok, 8.6)}
   ${card(122, 70, 74, 40, 'MCU', SC2.ok, 8.6)}
   ${card(220, 70, 74, 40, 'IO', SC2.bad, 8.6)}
   ${ptag(160, 152, 'فقط همان بخش را تعمیر کن', SC2.gold, { fs: 9.2 })}${flow('M196 90 H220', 'sca-flow', '#ffe27a')}${scHint([['تغذیه', 'تنها'], ['ماژول', 'IO'], ['بخش', 'تعمیر']])}`
], ['تقسیم بخش‌ها', 'جداسازی', 'تست هر ماژول', 'ماژول مقصر', 'نتیجه']);

// =====================================================================
//  صحنه‌های تازه (بخش ۸): تست با LCR و تستر قطعه
//  ۴ صحنه: خازن با LCR (ESR)، سلف با LCR (Q)، تستر ترانزیستور/ماسفت،
//          تستر قطعه‌ی ناشناس (تشخیص نوع و پایه)
// =====================================================================

// ---------- صحنه‌ی ۵۶: اندازه‌گیری خازن با LCR ----------
const scLcrCap = () => scSVG('خازن با LCR: اول تخلیه، بعد ظرفیت و ESR و ضریب اتلاف', [
  // ۱) خازن را از مدار جدا و تخلیه کن
  `${scaBoard()}
   ${elecCap(150, 92, 24)}
   ${trace('M174 92 H210', 3)}${flow('M174 92 H210')}
   ${cross(120, 92, 10)}
   ${ptag(160, 152, 'اول خازن را از مدار جدا کن', SC2.gold, { fs: 9.2 })}
   ${ptag(160, 172, 'با مقاومت ۱ کیلواهم تخلیه‌اش کن', SC2.soft, { fs: 8.8 })}${scPin(40, 148, '+', '#f2635a', 7.4)}${scPin(150, 148, '−', '#9fb2d4', 7.4)}${scPin(260, 148, 'ESR', '#ffe27a', 7.4)}`,
  // ۲) اتصال به LCR
  `${scaBoard()}
   ${elecCap(112, 96, 24)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '47.3 µF', mode: 'C' })}
   ${probe(136, 88, 232, 96)}${flow('M136 88 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(136, 116, 232, 122)}${flow('M136 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'سیم‌های LCR را به دو سر خازن بزن', SC2.blue, { fs: 9 })}`,
  // ۳) ESR
  `${scaBoard()}
   ${elecCap(112, 96, 24)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '0.18 Ω', mode: 'ESR' })}
   ${probe(136, 88, 232, 96)}${flow('M136 88 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(136, 116, 232, 122)}${flow('M136 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'ESR سالم: زیر ۱ اهم', SC2.ok, { fs: 9 })}`,
  // ۴) ضریب اتلاف
  `${scaBoard()}
   ${elecCap(112, 96, 24)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: 'D 0.04', mode: 'D' })}
   ${probe(136, 88, 232, 96)}${flow('M136 88 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(136, 116, 232, 122)}${flow('M136 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'ضریب اتلاف D بالا = خازن پیر', SC2.gold, { fs: 8.8 })}`,
  // ۵) نتیجه
  `${scaBoard()}
   ${elecCap(112, 96, 24)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '47.3 µF', mode: 'C' })}
   ${tick(120, 60, 11)}
   ${ptag(160, 168, 'ظرفیت و ESR را با هم بسنج', SC2.ok, { fs: 9 })}${scHint([['تخلیه', '۱kΩ'], ['ظرفیت', 'µF'], ['ESR', 'Ω']])}`
], ['جداسازی و تخلیه', 'اتصال به LCR', 'ESR', 'ضریب اتلاف', 'نتیجه']);

// ---------- صحنه‌ی ۵۷: اندازه‌گیری سلف با LCR ----------
const scLcrInd = () => scSVG('سلف با LCR: مقدار، مقاومت DC و ضریب کیفیت Q', [
  // ۱) سلف را جدا کن
  `${scaBoard()}
   ${indSMD(150, 96, 62, 22, '4R7')}
   ${trace('M120 96 H150', 3)}${flow('M120 96 H150')}${trace('M182 96 H214', 3)}${flow('M182 96 H214')}
   ${ptag(160, 152, 'سلف را از مدار جدا کن', SC2.gold, { fs: 9.2 })}${scPin(40, 148, 'L1', '#ffe27a', 7.4)}${scPin(150, 148, 'L2', '#34c97a', 7.4)}${scPin(260, 148, 'Q', '#7cf5c0', 7.4)}`,
  // ۲) اتصال به LCR
  `${scaBoard()}
   ${indSMD(112, 96, 58, 20, '4R7')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '4.72 µH', mode: 'L' })}
   ${probe(142, 96, 232, 96)}${flow('M142 96 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(142, 116, 232, 122)}${flow('M142 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'دو سر سلف را به LCR بزن', SC2.blue, { fs: 9 })}`,
  // ۳) مقاومت DC
  `${scaBoard()}
   ${indSMD(112, 96, 58, 20, '4R7')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '0.09 Ω', mode: 'R' })}
   ${probe(142, 96, 232, 96)}${flow('M142 96 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(142, 116, 232, 122)}${flow('M142 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'مقاومت DC کم = سیم سالم', SC2.ok, { fs: 9 })}`,
  // ۴) ضریب کیفیت Q
  `${scaBoard()}
   ${indSMD(112, 96, 58, 20, '4R7')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: 'Q 38', mode: 'Q' })}
   ${probe(142, 96, 232, 96)}${flow('M142 96 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(142, 116, 232, 122)}${flow('M142 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'Q بالا = تلفات کم', SC2.gold, { fs: 8.8 })}`,
  // ۵) نتیجه
  `${scaBoard()}
   ${indSMD(112, 96, 58, 20, '4R7')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '4.72 µH', mode: 'L' })}
   ${tick(120, 60, 11)}
   ${ptag(160, 168, 'مقدار را با کد روی قطعه مقایسه کن', SC2.ok, { fs: 8.8 })}${scHint([['سلف', 'جدا'], ['DC', 'مقاومت'], ['Q', 'کیفیت']])}`
], ['جداسازی', 'اتصال به LCR', 'مقاومت DC', 'ضریب Q', 'نتیجه']);

// ---------- صحنه‌ی ۵۸: تستر ترانزیستور و ماسفت ----------
const scTestTran = () => scSVG('تستر قطعه: پایه‌ها را پیدا کن، نوع و hFE را بخوان', [
  // ۱) پیدا کردن پایه‌ها
  `${scaBoard()}
   ${sot23(150, 96, 'Q1')}
   ${ptag(160, 152, 'پایه‌ها را با مولتی‌متر پیدا کن', SC2.gold, { fs: 9.2 })}
   ${ptag(160, 172, 'B-C-E را با حالت دیود تشخیص بده', SC2.soft, { fs: 8.8 })}${scPin(40, 148, 'B', '#ffe27a', 7.4)}${scPin(150, 148, 'C', '#34c97a', 7.4)}${scPin(260, 148, 'E', '#9fb2d4', 7.4)}`,
  // ۲) وصل به تستر
  `${scaBoard()}
   ${sot23(112, 96, 'Q1')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: 'NPN', mode: 'hFE' })}
   ${probe(102, 76, 232, 96)}${flow('M102 76 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(122, 76, 232, 112)}${flow('M122 76 L232 112', 'sca-flow', '#7cf5c0')}
   ${probe(112, 116, 232, 128)}${flow('M112 116 L232 128', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'سه گیره را به سه پایه بزن', SC2.blue, { fs: 9 })}`,
  // ۳) خواندن hFE
  `${scaBoard()}
   ${sot23(112, 96, 'Q1')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: 'hFE 218', mode: 'hFE' })}
   ${probe(102, 76, 232, 96)}${flow('M102 76 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(122, 76, 232, 112)}${flow('M122 76 L232 112', 'sca-flow', '#7cf5c0')}
   ${probe(112, 116, 232, 128)}${flow('M112 116 L232 128', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'hFE یعنی بهره‌ی جریان', SC2.ok, { fs: 9 })}`,
  // ۴) تست ماسفت
  `${scaBoard()}
   ${sot23(112, 96, 'Q2')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: 'N-MOS', mode: 'FET' })}
   ${probe(102, 76, 232, 96)}${flow('M102 76 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(122, 76, 232, 112)}${flow('M122 76 L232 112', 'sca-flow', '#7cf5c0')}
   ${probe(112, 116, 232, 128)}${flow('M112 116 L232 128', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'تستر نوع ماسفت را هم می‌گوید', SC2.gold, { fs: 8.8 })}`,
  // ۵) نتیجه
  `${scaBoard()}
   ${sot23(112, 96, 'Q2')}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: 'N-MOS', mode: 'FET' })}
   ${tick(120, 60, 11)}
   ${ptag(160, 168, 'سالم: عدد نزدیک به دیتاشیت', SC2.ok, { fs: 8.8 })}${scHint([['پایه', 'B-C-E'], ['hFE', 'بهره'], ['گیره', 'سه‌تایی']])}`
], ['پیدا کردن پایه‌ها', 'وصل به تستر', 'خواندن hFE', 'تست ماسفت', 'نتیجه']);

// ---------- صحنه‌ی ۵۹: تستر قطعه‌ی ناشناس ----------
const scTestUnknown = () => scSVG('قطعه‌ی ناشناس: تستر نوع قطعه و پایه‌ها را تشخیص می‌دهد', [
  // ۱) قطعه‌ی بی‌نام
  `${scaBoard()}
   ${card(120, 62, 80, 46, '???', SC2.soft, 12)}
   ${ptag(160, 152, 'قطعه‌ای که نامش را نمی‌دانی', SC2.gold, { fs: 9.2 })}
   ${ptag(160, 172, 'اول با ذره‌بین کدش را بخوان', SC2.soft, { fs: 8.8 })}${scPin(40, 148, '1', '#ffe27a', 7.4)}${scPin(150, 148, '2', '#34c97a', 7.4)}${scPin(260, 148, '3', '#7cf5c0', 7.4)}`,
  // ۲) اتصال به تستر
  `${scaBoard()}
   ${card(76, 70, 70, 40, '???', SC2.soft, 11)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '—', mode: 'AUTO' })}
   ${probe(112, 96, 232, 96)}${flow('M112 96 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(112, 116, 232, 122)}${flow('M112 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'گیره‌ها را به دو سر قطعه بزن', SC2.blue, { fs: 9 })}`,
  // ۳) تشخیص نوع
  `${scaBoard()}
   ${card(76, 70, 70, 40, '???', SC2.soft, 11)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: 'DIODE', mode: 'AUTO' })}
   ${probe(112, 96, 232, 96)}${flow('M112 96 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(112, 116, 232, 122)}${flow('M112 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'تستر می‌گوید دیود است', SC2.gold, { fs: 9 })}`,
  // ۴) خواندن مقدار
  `${scaBoard()}
   ${card(76, 70, 70, 40, 'D1', SC2.ok, 11)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '0.62 V', mode: 'Vf' })}
   ${probe(112, 96, 232, 96)}${flow('M112 96 L232 96', 'sca-flow', '#7cf5c0')}
   ${probe(112, 116, 232, 122)}${flow('M112 116 L232 122', 'sca-flow', '#7cf5c0')}
   ${ptag(160, 168, 'افت ولتاژ ۰.۶۲ ولت = دیود سیلیکونی', SC2.ok, { fs: 8.6 })}`,
  // ۵) نتیجه
  `${scaBoard()}
   ${card(76, 70, 70, 40, 'D1', SC2.ok, 11)}
   ${mm({ x: 196, y: 36, w: 92, h: 108, reading: '0.62 V', mode: 'Vf' })}
   ${tick(120, 60, 11)}
   ${ptag(160, 168, 'حالا می‌دانی چه قطعه‌ای است', SC2.ok, { fs: 9 })}${scHint([['ذره‌بین', 'کد'], ['تستر', 'نوع'], ['افت', 'ولتاژ']])}`
], ['قطعه‌ی ناشناس', 'اتصال به تستر', 'تشخیص نوع', 'خواندن مقدار', 'نتیجه']);

const SCENES = {
  short: scShort, fuse: scFuse, diode: scDiode, cap: scCap, sw: scSw, reg: scReg, chip: scChip,
  trace: scTrace, solder: scSolder, supply: scSupply, boot: scBoot, order: scOrder,
  usb: scUsb, backlight: scBacklight, charge: scCharge, overheat: scOverheat, osc: scOsc,
  lcd: scLcd, ethernet: scEthernet, firmware: scFirmware, nopower: scNoPower,
  coldjoint: scColdJoint, corrosion: scCorrosion, noise: scNoise, switch: scSwitch, spiflash: scSpiFlash,
  jtag: scJtag, ledstrip: scLedStrip, pump: scPump, mosfet: scMosfet, decision: scDecision,
  mminro: scMmIntro, mmvolt: scMmVolt, mmohm: scMmOhm, mmamp: scMmAmp, mmprobe: scMmProbe,
  scopeintro: scScopeIntro, scoperipple: scScopeRipple, scopeclock: scScopeClock, scopepwm: scScopePwm,
  rework: scRework, wick: scWick, prog: scProg,
  injection: scInjection, rosin: scRosin, esr: scEsr, half: scHalf, siginj: scSigInj, curr: scCurr,
  water: scWater, cracked: scCracked, surge: scSurge, padlift: scPadLift, tempfix: scTempFix, modular: scModular,
  lcrcap: scLcrCap, lcrind: scLcrInd, testtran: scTestTran, testunknown: scTestUnknown
};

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
const SCENE_FILES = (() => {
  const out = [];
  // scenes3.js تعریف‌های پایه (scPin/scHint) را دارد و در index.html مستقیم آمده؛ بقیه تنبل‌اند
  for (let i = 4; i <= 31; i++) out.push('js/scenes' + i + '.js');
  return out;
})();
// تا بارگذاری فایل‌های پایه، هر صحنه‌ای که خواسته شود به short (که همیشه در دست است) می‌افتد
// و پس از رسیدن پایه‌ها، صحنه‌ی واقعی نشانده می‌شود — پس هیچ‌وقت خطای «تعریف‌نشده» نمی‌دهد.
let __scenesLoading = null;
function loadSceneFiles() {
  if (__scenesLoading) return __scenesLoading;
  __scenesLoading = Promise.all(SCENE_FILES.map(src => new Promise(res => {
    const s = document.createElement('script');
    s.src = src; s.async = false; s.onload = () => res(); s.onerror = () => res();
    document.head.appendChild(s);
  })));
  return __scenesLoading;
}
const fltScene = kind => (SCENES[kind] || SCENES.short)();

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
  if (!SCENES[key] && SCENE_FILES.length) {
    // صحنه هنوز بارگذاری نشده: اول بارگذاری، بعد نشاندن (بدون قفل‌شدن صفحه)
    loadSceneFiles().then(() => { if (document.body.contains(host)) put(); });
    return host.querySelector('.fltscene');
  }
  return put();
}

// تصویر موضوعی کارت‌های فهرست: به‌جای مربع گرادیانی، یک نماد درشت و رنگی که موضوع
// درس را نشان می‌دهد (بر اساس دسته‌ی درس: مبانی، تغذیه، سیگنال، بورد، ابزار، تعمیرات).
// هر کارت ۲ نماد ندارد؛ فقط ۵-۶ تگ و ≈۷۰۰ بایت است، پس فهرست ۳۳۷ درسی سبک می‌ماند.
const THUMB_HUE = { core: 210, power: 30, signal: 268, board: 148, tools: 195, repair: 12, other: 232 };
const THUMB_ICON = {
  core: '<path d="M96 148 h46 v20 h-46 z M128 60 h84 v44 h-84 z" fill="#f4c15d"/><path d="M150 100 v-22 M160 100 v-22 M170 100 v-22 M196 82 h22" stroke="#7fd7ff" stroke-width="7" stroke-linecap="round"/>',
  power: '<rect x="120" y="58" width="80" height="46" rx="8" fill="#2b6cb0"/><path d="M90 81 h30 M200 81 h30 M96 132 h128 M118 132 v28 M146 132 v28 M174 132 v28 M202 132 v28" stroke="#7fd7ff" stroke-width="7" stroke-linecap="round"/>',
  signal: '<rect x="112" y="64" width="96" height="76" rx="10" fill="#2b6cb0"/><path d="M130 64 v-14 M160 64 v-14 M190 64 v-14 M130 140 v14 M160 140 v14 M190 140 v14 M132 104 l16 -22 14 18 12 -26 14 30 12 -14 12 14" stroke="#7fd7ff" stroke-width="6" stroke-linecap="round"/>',
  board: '<rect x="78" y="56" width="164" height="96" rx="12" fill="#1d5c3f"/><path d="M104 80 h52 v34 h-52 z M178 74 h38 v22 h-38 z" stroke="#f4c15d" stroke-width="6"/>',
  tools: '<rect x="96" y="52" width="128" height="112" rx="14" fill="#1b2436"/><path d="M112 72 h96 v36 h-96 z M126 96 h20 l10 -14 10 20 10 -12 12 12" stroke="#7fd7ff" stroke-width="6" stroke-linecap="round"/>',
  repair: '<path d="M120 62 l24 24 -14 14 -24 -24 z M196 66 l26 26 12 -12 -26 -26 z" fill="#f4c15d"/><path d="M130 100 l54 54 14 -14 -54 -54 z" stroke="#9fb2d4" stroke-width="8" stroke-linecap="round"/>',
  other: '<path d="M96 70 a34 34 0 0 1 68 0 v70 a22 22 0 0 1 -44 0 z" fill="#2b6cb0"/><path d="M130 108 h34 M198 84 h34 v56 h-34 z" stroke="#7fd7ff" stroke-width="6" stroke-linecap="round"/>',
};
function fltSceneThumb(f) {
  const n = ++__scSeq;
  const cat = (typeof catOfFault === 'function' ? catOfFault(f) : null) || { id: 'other', icon: '', t: '' };
  const hue = THUMB_HUE[cat.id] || 232;
  const art = THUMB_ICON[cat.id] || THUMB_ICON.other;
  return `<svg viewBox="0 0 320 200" width="320" height="200" preserveAspectRatio="xMidYMid slice" class="fltscene fltthumb" direction="ltr" aria-hidden="true">
    <defs><linearGradient id="scThumb-${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 62% 44%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360} 66% 24%)"/></linearGradient></defs>
    <rect width="320" height="200" rx="14" fill="url(#scThumb-${n})"/>
    <g transform="translate(40 18) scale(0.78)">${art}</g>
  </svg>`;
}
