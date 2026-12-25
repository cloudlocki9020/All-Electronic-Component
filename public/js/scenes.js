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
  <rect class="sc-pbg" x="14" y="3" width="292" height="6" rx="3" fill="#ffffff" opacity=".14"/>
  <rect class="sc-pfill" x="14" y="3" width="58" height="6" rx="3" fill="url(#scBar)"/>
  <g class="sc-pdots">
    <circle class="sc-pdot sc-pdot-on" cx="14" cy="3" r="2.6" fill="#ffffff" opacity=".9"/>
    <circle class="sc-pdot" cx="87" cy="3" r="2.2" fill="#ffffff" opacity=".45"/>
    <circle class="sc-pdot" cx="160" cy="3" r="2.2" fill="#ffffff" opacity=".45"/>
    <circle class="sc-pdot" cx="233" cy="3" r="2.2" fill="#ffffff" opacity=".45"/>
    <circle class="sc-pdot" cx="286" cy="3" r="2.2" fill="#ffffff" opacity=".45"/>
  </g>
  <text class="sc-ppct" x="308" y="15" text-anchor="end" font-size="9" font-weight="800" fill="#ffd23f" direction="ltr" style="unicode-bidi:isolate">20%</text>
</g>`;

// زمینه‌ی مشترک هر صحنه: تخته‌ی تیره + شبکه‌ی نقطه‌ای + هاله‌ی نور
const scBack = () => `<g><rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scBoard)"/>
  <rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scDots)"/>
  <ellipse class="sc-halo" cx="160" cy="104" rx="118" ry="58" fill="#4a7dff" opacity=".10"/></g>`;

// پایه‌ی قطعه (پد مسی) روی برد
const scPad = (x, y, w = 12, h = 12) => `<rect class="sc-pad" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="url(#scCopper)" opacity=".85"/>`;

// ---------- صحنه‌ی ۱: اتصال‌کوتاه — بوق مولتی‌متر، جرقه و گرم‌شدن قطعه ----------// =====================================================================
//  کیت صحنه‌سازی: هر صحنه پنج «فریم» دارد — یکی برای هر گام درس.
//  فریم جاری پررنگ و با برچسب توضیح گام نشان داده می‌شود و بقیه‌ی
//  فریم‌ها کم‌رنگ پشت آن می‌مانند. هر فریم خودش یک تصویر کامل و
//  گویا است، پس کاربر با هر گام دقیقاً می‌بیند در آن مرحله چه اتفاقی
//  می‌افتد (مثل یک استوری‌بورد).
// =====================================================================

const F_FRAME = ['data-step="0"', 'data-step="1"', 'data-step="2"', 'data-step="3"', 'data-step="4"'];

// چیدمان استاندارد: نوار پیشرفت، پس‌زمینه، فریم‌ها، و برچسب گام
function scSVG(aria, frames, caps, top) {
  const n = frames.length;
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" width="320" height="200" class="fltscene" direction="ltr" style="unicode-bidi:isolate" role="img" aria-label="${aria}">
  ${scDefs()}${scBack()}${scBar()}
  ${top || ''}
  ${frames.map((f, i) => `<g class="sc-fr" data-step="${i}">${f}</g>`).join('\n  ')}
  <g class="sc-cap">${caps.map((c, i) => `<g class="sc-cap-i" data-step="${i}">
    <rect x="0" y="162" width="320" height="38" fill="url(#scFoot)"/>
    <rect x="8" y="176" width="304" height="20" rx="10" fill="#0b111c" opacity=".92"/>
    <circle cx="296" cy="186" r="7.5" fill="url(#scBar)"/>
    <text x="296" y="189.6" text-anchor="middle" font-size="8.6" font-weight="800" fill="#fff">${i + 1}</text>
    <text class="sc-captxt" x="282" y="189.8" font-size="10.2" font-weight="700" fill="#e8eefc">${c}</text>
  </g>`).join('')}</g>
</svg>`;
}

// --- اجزای مشترک ---
const sBoard = (y = 108, h = 70, x = 12, w = 296) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#22304a" stroke="${SC.edge}" stroke-width="2.5"/>`;
const sChip = (x, y, w, h, label, cls = '', fs = 11) => `<g class="sc-part ${cls}">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
  <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="6" fill="none" stroke="#ffffff" stroke-width="1" opacity=".07"/>
  <text x="${x + w / 2}" y="${y + h / 2 + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${SC.ink}">${label}</text></g>`;
const sPin = (x, y, dir, label) => `<g class="sc-pin">
  <path d="${dir === 'u' ? `M${x} ${y} V${y - 14}` : dir === 'd' ? `M${x} ${y + 0} V${y + 14}` : dir === 'l' ? `M${x} ${y} H${x - 14}` : `M${x} ${y} H${x + 14}`}" stroke="#9aa7b2" stroke-width="3.4" stroke-linecap="round"/>
  <text x="${dir === 'l' ? x - 18 : dir === 'r' ? x + 18 : x}" y="${dir === 'u' ? y - 20 : dir === 'd' ? y + 26 : y + 3.5}" text-anchor="${dir === 'l' ? 'end' : dir === 'r' ? 'start' : 'middle'}" font-size="8.4" font-weight="800" fill="${SC.soft}">${label}</text></g>`;
const sTrace = (d, cls = 'sc-trace', w = 5.5) => `<path class="${cls}" d="${d}" fill="none" stroke="url(#scCopper)" stroke-width="${w}" stroke-linecap="round"/>`;
const sFlow = (d, n = 2, cls = 'sc-flow') => `<path class="${cls}" d="${d}" fill="none" stroke="#ffe27a" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="6 14"/>`;
const sMeter = (x, y, w, text, cls = 'sc-meter', fs = 13, color = '#0d3b2e') => `<g class="${cls}">
  <rect x="${x}" y="${y}" width="${w}" height="28" rx="7" fill="#eef3fb" stroke="#1d2331" stroke-width="2.2"/>
  <rect x="${x + 6}" y="${y + 5}" width="${w - 12}" height="18" rx="4" fill="url(#scLcd)"/>
  <text class="sc-read" x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${color}" direction="ltr" style="unicode-bidi:isolate">${text}</text></g>`;
const sTag = (x, y, t, color, fs = 10) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${color}">${t}</text>`;
const sArrow = (x1, y1, x2, y2, color = '#93a5c4', w = 2.4) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 6;
  const p = (t) => `${x2 - L * Math.cos(a + t)},${y2 - L * Math.sin(a + t)}`;
  return `<g class="sc-arrowline"><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>
    <path d="M${p(.5)} L${x2} ${y2} L${p(-.5)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/></g>`;
};
const sBadge = (x, y, t, color = SC.bad) => `<g class="sc-badge"><circle cx="${x}" cy="${y}" r="9.5" fill="${color}"/><path d="M${x - 4} ${y} l8 0 M${x} ${y - 4} l0 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>`;
const sTick = (x, y, r = 9.5, color = SC.ok) => `<g class="sc-ok"><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/><path class="sc-tick" d="M${x - 4.4} ${y} l3.6 4.6 l8 -10" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
const sCross = (x, y, r = 9.5, color = SC.bad) => `<g class="sc-bad"><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/><path class="sc-cross" d="M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
const sQ = (x, y, r = 9.5) => `<g class="sc-ask"><circle cx="${x}" cy="${y}" r="${r}" fill="#8b5cf6"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">?</text></g>`;
const sProbe = (x1, y1, x2, y2, color = SC.bad) => `<g class="sc-probe"><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="4" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="3.4" fill="#ffd23f"/></g>`;
const sHeat = (x, y, n = 2, s = 1) => `<g class="sc-heat">${Array.from({ length: n }, (_, i) => `<path d="M${x + i * 13} ${y} q-6 -10 0 -18 q6 -8 0 -16" transform="scale(${s})" fill="none" stroke="#ff7a45" stroke-width="2.8" stroke-linecap="round"/>`).join('')}</g>`;
const sWave = (x, y, w, amp = 10, cycles = 3, color = SC.blue) => {
  const step = w / (cycles * 2);
  let d = `M${x} ${y}`;
  for (let i = 0; i < cycles * 2; i++) d += ` q${step / 2} ${i % 2 ? amp : -amp} ${step} 0`;
  return `<path class="sc-clk" d="${d}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`;
};
const sGround = (x, y) => `<g class="sc-gnd"><path d="M${x} ${y} v10 M${x - 8} ${y + 10} h16 M${x - 5} ${y + 14} h10 M${x - 2.5} ${y + 18} h5" stroke="${SC.soft}" stroke-width="2" stroke-linecap="round" fill="none"/></g>`;

// ---------- ۱. اتصال‌کوتاه ----------
const scShort = () => scSVG('اتصال‌کوتاه: از قطع برق تا پیدا کردن قطعه‌ی مقصر', [
  // ۱) قطع برق
  `<g class="sc-off-src"><rect x="120" y="46" width="80" height="46" rx="8" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
    <text x="160" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="${SC.ink}">POWER</text></g>
   ${sBoard()}
   <path d="M160 92 v14" stroke="#93a5c4" stroke-width="3" stroke-dasharray="4 5" fill="none"/>
   <circle cx="160" cy="112" r="9" fill="none" stroke="${SC.soft}" stroke-width="2.2"/>
   <path d="M160 112 L168 105" stroke="${SC.soft}" stroke-width="2.2" stroke-linecap="round"/>
   ${sCross(160, 130, 8)}
   ${sTag(160, 158, 'شارژر و باتری را جدا کن', SC.soft, 10.4)}`,
  // ۲) تست خود مولتی‌متر
  `${sMeter(100, 40, 120, '0.00 Ω', 'sc-meter', 14)}
   <path d="M120 68 L96 96" stroke="${SC.bad}" stroke-width="4" stroke-linecap="round"/>
   <path d="M200 68 L224 96" stroke="#1d2331" stroke-width="4" stroke-linecap="round"/>
   <circle cx="96" cy="96" r="5" fill="#ffd23f"/><circle cx="224" cy="96" r="5" fill="#ffd23f"/>
   <path d="M96 96 H224" stroke="${SC.gold}" stroke-width="2.6" stroke-linecap="round"/>
   <text class="sc-beep" x="160" y="118" text-anchor="middle" font-size="13" font-weight="800" fill="${SC.ok}">BEEP</text>
   ${sTag(160, 150, 'دو سیم را به هم بزن: باید بوق بدهد', SC.soft, 10.4)}`,
  // ۳) اندازه‌گیری روی خط تغذیه
  `${sMeter(100, 40, 120, '0.02 Ω', 'sc-meter', 14)}
   ${sBoard()}
   ${sTrace('M30 146 H110')}${sTrace('M210 146 H290')}
   ${sChip(110, 124, 100, 44, 'VCC / GND', 'sc-part', 10)}
   ${sProbe(80, 68, 132, 138)}${sProbe(240, 68, 210, 158)}
   ${sTag(160, 100, 'بوق ممتد = اتصال‌کوتاه', SC.bad, 11)}`,
  // ۴) جدا کردن قطعه و تست دوباره
  `${sBoard()}
   ${sTrace('M30 146 H110')}${sTrace('M210 146 H290')}
   <g class="sc-lift"><rect x="110" y="96" width="100" height="44" rx="8" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.4" opacity=".9"/>
   <text x="160" y="122" text-anchor="middle" font-size="10.5" font-weight="800" fill="${SC.ink}">C12</text></g>
   <path class="sc-gap" d="M120 156 q10 -10 20 -2 t20 -2" fill="none" stroke="${SC.bad}" stroke-width="2.8" stroke-linecap="round"/>
   ${sArrow(160, 96, 160, 62, SC.gold)}
   ${sMeter(100, 36, 120, 'OL', 'sc-meter', 14, '#0d3b2e')}
   ${sTag(160, 172, 'بوق قطع شد → همان قطعه مقصر است', SC.soft, 10.2)}`,
  // ۵) تعویض و اندازه‌گیری جریان
  `${sBoard()}
   ${sTrace('M30 146 H110')}${sTrace('M210 146 H290')}
   ${sChip(110, 120, 100, 52, 'C12 ✓', 'sc-part', 11)}
   ${sFlow('M30 146 H290', 2)}
   ${sMeter(96, 34, 128, '0.21 A', 'sc-meter', 14)}
   ${sTick(244, 60, 11)}
   ${sTag(160, 176, 'قطعه‌ی سالم بگذار و جریان را بسنج', SC.soft, 10.2)}`
], ['قطع برق', 'تست خود مولتی‌متر', 'اندازه‌گیری روی خط', 'جدا کردن قطعه', 'تعویض و تست']);

// ---------- ۲. فیوز ----------
const scFuse = () => scSVG('فیوز: پیدا کردن، تست، تعویض و تست نهایی', [
  `${sBoard()}
   ${sTrace('M24 146 H92')}${sTrace('M228 146 H296')}
   <g class="sc-fuse"><rect x="92" y="126" width="136" height="40" rx="9" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="102" y="132" width="22" height="28" rx="5" fill="#b9c4d6" stroke="#7d8ba1" stroke-width="1.5"/>
   <rect x="196" y="132" width="22" height="28" rx="5" fill="#b9c4d6" stroke="#7d8ba1" stroke-width="1.5"/></g>
   ${sTag(160, 112, 'F1', SC.soft, 11)}
   ${sArrow(160, 60, 160, 112, SC.gold)}
   ${sTag(160, 50, 'کنار ورودی برق', SC.soft, 10.4)}`,
  `${sMeter(100, 40, 120, 'OL', 'sc-meter', 14)}
   ${sBoard()}
   <g class="sc-fuse"><rect x="92" y="126" width="136" height="40" rx="9" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/></g>
   ${sProbe(118, 68, 118, 132)}${sProbe(202, 68, 202, 132)}
   ${sTag(160, 106, 'بی‌صدا = سوخته', SC.bad, 11)}`,
  `${sBoard()}
   ${sTrace('M30 140 H110')}${sTrace('M210 140 H290')}
   <path class="sc-gap" d="M150 138 q10 -12 20 -2 t20 -2" fill="none" stroke="${SC.bad}" stroke-width="2.8" stroke-linecap="round"/>
   ${sProbe(120, 62, 160, 132)}
   ${sMeter(96, 34, 128, '0.01 Ω', 'sc-meter', 13)}
   ${sTag(160, 172, 'خط تغذیه به زمین چسبیده', SC.bad, 10.4)}`,
  `${sBoard()}
   ${sTrace('M24 146 H92')}${sTrace('M228 146 H296')}
   <g class="sc-fuse"><rect x="92" y="126" width="136" height="40" rx="9" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="102" y="132" width="22" height="28" rx="5" fill="#b9c4d6" stroke="#7d8ba1" stroke-width="1.5"/>
   <rect x="196" y="132" width="22" height="28" rx="5" fill="#b9c4d6" stroke="#7d8ba1" stroke-width="1.5"/></g>
   ${sTag(160, 112, '2A · 32V', SC.gold, 11)}
   ${sTag(160, 60, 'همان آمپر، همان ولتاژ', SC.soft, 10.4)}`,
  `${sBoard()}
   ${sTrace('M24 146 H92')}${sTrace('M228 146 H296')}
   <g class="sc-fuse"><rect x="92" y="126" width="136" height="40" rx="9" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/></g>
   ${sFlow('M24 146 H296', 2)}
   ${sMeter(96, 34, 128, '12.1 V', 'sc-meter', 14)}
   ${sTick(250, 62, 11)}
   ${sTag(160, 112, 'ولتاژ بعد از فیوز', SC.soft, 10.4)}`
], ['پیدا کردن فیوز', 'تست بوق', 'تست اتصال‌کوتاه', 'فیوز درست', 'تست نهایی']);

// ---------- ۳. دیود ----------
const scDiode = () => scSVG('تست دیود: حالت دیود، قطب‌بندی و خواندن عدد', [
  `${sBoard()}
   <g class="sc-meter"><rect x="86" y="34" width="148" height="34" rx="8" fill="#eef3fb" stroke="#1d2331" stroke-width="2.2"/>
   <rect x="94" y="41" width="132" height="20" rx="4" fill="url(#scLcd)"/>
   <path d="M150 51 l10 -7 v14 z" fill="#0d3b2e"/><path d="M164 44 v14" stroke="#0d3b2e" stroke-width="2.4"/></g>
   ${sTag(160, 96, 'حالت دیود', SC.soft, 11)}
   ${sTag(160, 116, 'قرمز = مثبت · مشکی = منفی', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M24 140 H104')}${sTrace('M216 140 H296')}
   <g class="sc-part"><path d="M104 108 L176 140 L104 172 Z" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.4"/>
   <path d="M176 108 V172" stroke="#3d4a63" stroke-width="7" stroke-linecap="round"/>
   <rect class="sc-band" x="172" y="104" width="8" height="72" rx="3" fill="${SC.gold}"/></g>
   ${sTag(96, 100, 'آند', SC.soft, 10)}${sTag(200, 100, 'کاتد', SC.soft, 10)}
   ${sProbe(60, 74, 90, 130)}${sProbe(258, 74, 190, 150)}`,
  `${sBoard()}
   ${sTrace('M24 140 H104')}${sTrace('M216 140 H296')}
   <g class="sc-part"><path d="M104 108 L176 140 L104 172 Z" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.4"/>
   <path d="M176 108 V172" stroke="#3d4a63" stroke-width="7" stroke-linecap="round"/>
   <rect class="sc-band" x="172" y="104" width="8" height="72" rx="3" fill="${SC.gold}"/></g>
   ${sFlow('M40 140 H100', 2)}
   ${sMeter(96, 34, 128, '0.62 V', 'sc-meter', 14)}
   ${sTag(160, 104, 'سیلیکونی ۰.۵–۰.۷ ولت', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M24 140 H104')}${sTrace('M216 140 H296')}
   <g class="sc-part"><path d="M104 108 L176 140 L104 172 Z" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.4"/>
   <path d="M176 108 V172" stroke="#3d4a63" stroke-width="7" stroke-linecap="round"/></g>
   ${sProbe(258, 74, 190, 150)}${sProbe(60, 74, 90, 130)}
   ${sMeter(96, 34, 128, 'OL', 'sc-meter', 14)}
   ${sTag(160, 104, 'برعکس کن → بی‌نهایت', SC.soft, 10)}`,
  `${sBoard()}
   <rect x="30" y="52" width="122" height="34" rx="8" fill="#ffffff" opacity=".07"/>
   <text x="40" y="74" font-size="10.5" font-weight="700" fill="${SC.soft}">یک طرف عدد</text>
   ${sTick(160, 69, 9)}
   <text x="40" y="104" font-size="10.5" font-weight="700" fill="${SC.soft}">یک طرف OL</text>
   ${sTick(160, 99, 9)}
   <text x="40" y="134" font-size="10.5" font-weight="700" fill="${SC.soft}">هر دو OL</text>
   ${sCross(160, 129, 9)}
   <text x="40" y="164" font-size="10.5" font-weight="700" fill="${SC.soft}">هر دو صفر</text>
   ${sCross(160, 159, 9)}
   ${sTag(252, 110, 'سالم', SC.ok, 11)}${sTag(252, 148, 'خراب', SC.bad, 11)}`
], ['حالت دیود', 'پیدا کردن آند', 'خواندن عدد', 'برعکس کردن', 'نتیجه']);

// ---------- ۴. خازن ----------
const scCap = () => scSVG('خازن: ظاهر، تخلیه، تست اتصال‌کوتاه، نشتی و ظرفیت', [
  `<g class="sc-part"><rect x="112" y="66" width="96" height="86" rx="12" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <path class="sc-bulge" d="M112 66 q48 -14 96 0" fill="none" stroke="${SC.bad}" stroke-width="3.4" stroke-linecap="round"/>
   <rect x="150" y="150" width="20" height="14" rx="3" fill="#93a5c4"/></g>
   ${sTag(160, 50, 'سر خازن باید تخت باشد', SC.soft, 10.4)}
   ${sCross(246, 60, 9)}
   ${sTag(246, 84, 'تورم', SC.bad, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="112" y="80" width="96" height="70" rx="12" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/></g>
   <rect x="70" y="104" width="52" height="10" rx="5" fill="#8b93a3"/>
   <text x="96" y="100" text-anchor="middle" font-size="9" font-weight="800" fill="${SC.soft}">100Ω</text>
   <path class="sc-spark" d="M170 116 l-8 16 l10 -6 l-4 14" fill="none" stroke="${SC.gold}" stroke-width="2.6" stroke-linecap="round"/>
   ${sTag(160, 168, 'خطر جرقه! اول تخلیه کن', SC.bad, 10.4)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="112" y="80" width="96" height="70" rx="12" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/></g>
   ${sProbe(70, 44, 118, 96)}${sProbe(250, 44, 202, 96)}
   ${sMeter(96, 34, 128, 'BEEP', 'sc-meter', 13)}
   ${sTag(160, 168, 'بوق ممتد = اتصال‌کوتاه', SC.bad, 10.4)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="112" y="80" width="96" height="70" rx="12" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/></g>
   ${sMeter(96, 34, 128, '2.4 MΩ ↑', 'sc-meter', 13)}
   ${sProbe(70, 44, 118, 96)}${sProbe(250, 44, 202, 96)}
   ${sTag(160, 168, 'عدد باید بالا برود', SC.soft, 10.4)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="112" y="80" width="96" height="70" rx="12" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <text x="160" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="${SC.ink}">47 µF</text></g>
   ${sMeter(96, 34, 128, '46.8 µF', 'sc-meter', 13)}
   ${sTick(250, 96, 10)}
   ${sTag(160, 168, 'اختلاف زیاد = عوضش کن', SC.soft, 10.4)}`
], ['بررسی ظاهر', 'تخلیه‌ی خازن', 'تست اتصال‌کوتاه', 'تست نشتی', 'سنجش ظرفیت']);

// ---------- ۵. ماسفت ----------
const scSw = () => scSVG('ماسفت: پایه‌ها، دیود بدنه، روشن و خاموش کردن', [
  `${sBoard()}
   ${sChip(122, 86, 76, 58, 'Q1', 'sc-part', 12)}
   ${sPin(122, 100, 'l', 'G')}${sPin(122, 128, 'l', 'S')}${sPin(198, 100, 'r', 'D')}
   ${sTag(160, 66, 'سه پایه: G · D · S', SC.soft, 10.4)}`,
  `${sBoard()}
   ${sChip(122, 86, 76, 58, 'Q1', 'sc-part', 12)}
   ${sPin(122, 100, 'l', 'G')}${sPin(122, 128, 'l', 'S')}${sPin(198, 100, 'r', 'D')}
   <path class="sc-body-d" d="M176 112 l-16 8 v16 l16 8" fill="none" stroke="${SC.gold}" stroke-width="2.6" stroke-linecap="round"/>
   ${sMeter(96, 34, 128, '0.48 V', 'sc-meter', 14)}
   ${sTag(160, 168, 'دیود بدنه‌ی داخل ماسفت', SC.soft, 10.4)}`,
  `${sBoard()}
   ${sChip(122, 86, 76, 58, 'Q1', 'sc-part', 12)}
   ${sPin(122, 100, 'l', 'G')}${sPin(198, 100, 'r', 'D')}
   <circle class="sc-gate" cx="96" cy="100" r="9" fill="${SC.blue}"/>
   <rect class="sc-chan" x="124" y="96" width="72" height="18" rx="6" fill="${SC.gold}" opacity=".7"/>
   ${sTag(160, 64, 'VGS = 4.5V → روشن', SC.blue, 11)}
   ${sTick(244, 100, 10)}`,
  `${sBoard()}
   ${sChip(122, 86, 76, 58, 'Q1', 'sc-part', 12)}
   ${sPin(122, 100, 'l', 'G')}${sPin(198, 100, 'r', 'D')}
   <circle cx="96" cy="100" r="9" fill="${SC.soft}"/>
   <path d="M96 100 H122" stroke="${SC.soft}" stroke-width="3" stroke-dasharray="4 4"/>
   ${sTag(160, 64, 'گیت را به سورس بزن → خاموش', SC.soft, 10.4)}
   ${sMeter(96, 34, 128, 'OL', 'sc-meter', 14)}`,
  `${sBoard()}
   ${sChip(122, 86, 76, 58, 'Q1', 'sc-part', 12)}
   ${sPin(122, 100, 'l', 'G')}${sPin(198, 100, 'r', 'D')}
   ${sMeter(96, 34, 128, 'G 3.2V', 'sc-meter', 13)}
   ${sFlow('M198 100 H272', 2)}
   ${sTag(160, 168, 'روی برد: گیت ۳ تا ۱۰ ولت', SC.soft, 10.4)}`
], ['پایه‌ها', 'دیود بدنه', 'روشن‌کردن', 'خاموش‌کردن', 'روی برد']);

// ---------- ۶. رگولاتور ----------
const scReg = () => scSVG('رگولاتور: ورودی، خروجی، دما و دو حالت خرابی', [
  `${sBoard()}
   ${sTrace('M24 130 H110')}
   ${sChip(110, 104, 100, 56, 'AMS1117', 'sc-part', 11)}
   ${sProbe(52, 62, 60, 130)}
   ${sMeter(96, 34, 128, '12.0 V', 'sc-meter', 14)}
   ${sTag(160, 172, 'ولتاژ ورودی', SC.soft, 10.4)}`,
  `${sBoard()}
   ${sTrace('M24 130 H110')}${sTrace('M210 130 H296')}
   ${sChip(110, 104, 100, 56, 'AMS1117', 'sc-part', 11)}
   ${sFlow('M210 130 H296', 2)}
   ${sProbe(262, 62, 250, 130)}
   ${sMeter(96, 34, 128, '3.31 V', 'sc-meter', 14)}
   ${sTag(160, 172, 'خروجی درست', SC.ok, 10.4)}`,
  `${sBoard()}
   ${sChip(110, 104, 100, 56, 'AMS1117', 'sc-part', 11)}
   ${sHeat(140, 104, 3)}
   ${sMeter(96, 34, 128, '71°C', 'sc-meter', 14, '#c0392b')}
   ${sTag(160, 172, 'داغی = جریان بار زیاد', SC.soft, 10.4)}`,
  `${sBoard()}
   ${sTrace('M24 130 H110')}
   ${sChip(110, 104, 100, 56, 'AMS1117', 'sc-part', 11)}
   ${sCross(246, 130, 10)}
   ${sMeter(96, 34, 128, '0.00 V', 'sc-meter', 14, '#c0392b')}
   ${sTag(160, 172, 'خروجی صفر → اول ورودی', SC.bad, 10.4)}`,
  `${sBoard()}
   ${sTrace('M24 130 H110')}${sTrace('M210 130 H296')}
   ${sChip(110, 104, 100, 56, 'AMS1117', 'sc-part', 11)}
   ${sFlow('M24 130 H296', 2)}
   ${sMeter(96, 34, 128, '12.0 V', 'sc-meter', 14, '#c0392b')}
   ${sTag(160, 172, 'خروجی = ورودی → سوخته', SC.bad, 10.4)}`
], ['ورودی', 'خروجی', 'دمای بدنه', 'خروجی صفر', 'خروجی = ورودی']);

// ---------- ۷. آی‌سی ----------
const scChip = () => scSVG('آی‌سی: تغذیه، کلاک، ریست، پایه‌ها و داغی', [
  `${sBoard()}
   ${sChip(100, 82, 120, 70, 'U1 · MCU', 'sc-part', 11)}
   <g stroke="#93a5c4" stroke-width="3.2" stroke-linecap="round">${[118, 140, 162, 184, 206].map(x => `<path d="M${x} 82 V64"/><path d="M${x} 152 V170"/>`).join('')}</g>
   <rect class="sc-rail" x="100" y="52" width="120" height="8" rx="4" fill="${SC.ok}"/>
   ${sTag(52, 60, '3.3V', SC.ok, 10.4)}
   ${sTag(160, 182, 'VCC و GND', SC.soft, 10.4)}`,
  `${sBoard()}
   ${sChip(100, 82, 120, 70, 'U1 · MCU', 'sc-part', 11)}
   ${sWave(150, 172, 120, 9, 3)}
   ${sTag(104, 176, 'CLK', SC.blue, 10)}
   ${sMeter(96, 32, 128, '16 MHz', 'sc-meter', 13)}
   ${sTag(160, 70, 'نوسان کریستال', SC.soft, 10.4)}`,
  `${sBoard()}
   ${sChip(100, 82, 120, 70, 'U1 · MCU', 'sc-part', 11)}
   ${sPin(220, 96, 'r', 'RESET')}
   <path class="sc-reset" d="M244 96 v-16 h-16" fill="none" stroke="${SC.blue}" stroke-width="2.6" stroke-linecap="round"/>
   ${sTag(160, 66, 'RESET باید بالا بماند', SC.soft, 10.4)}
   ${sMeter(96, 32, 128, '3.3 V', 'sc-meter', 13)}`,
  `${sBoard()}
   ${sChip(100, 82, 120, 70, 'U1 · MCU', 'sc-part', 11)}
   <g stroke="#93a5c4" stroke-width="3.2" stroke-linecap="round">${[118, 140, 162, 184, 206].map(x => `<path d="M${x} 152 V170"/>`).join('')}</g>
   ${sMeter(96, 32, 128, '0.04 V', 'sc-meter', 13, '#c0392b')}
   ${sCross(244, 130, 10)}
   ${sTag(160, 182, 'زیر ۰.۱ ولت = پایه به زمین چسبیده', SC.bad, 10)}`,
  `${sBoard()}
   ${sChip(100, 82, 120, 70, 'U1 · MCU', 'sc-part', 11)}
   ${sHeat(140, 82, 2)}
   ${sMeter(96, 32, 128, '74°C', 'sc-meter', 13, '#c0392b')}
   ${sTick(246, 60, 10)}
   ${sTag(160, 182, 'بدون بار داغ می‌شود = عوضش کن', SC.soft, 10)}`
], ['تغذیه', 'نوسان کریستال', 'خط ریست', 'تست پایه‌ها', 'داغی و تعویض']);

// ---------- ۸. مسیر شکسته و وایر ----------
const scTrace = () => scSVG('مسیر شکسته: پیدا کردن، تست بوق، ترمیم با وایر', [
  `${sBoard()}
   ${sTrace('M28 138 H140')}${sTrace('M180 138 H292')}
   <path class="sc-crack" d="M152 122 l10 14 l-12 12 l10 14" fill="none" stroke="${SC.bad}" stroke-width="2.8" stroke-linecap="round"/>
   ${sTag(160, 112, 'ترک نزدیک پد یا خم مسیر', SC.soft, 10.2)}
   ${sTag(160, 176, 'با ذره‌بین دنبال مسیر برو', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M28 138 H140')}${sTrace('M180 138 H292')}
   ${sProbe(60, 66, 60, 132)}${sProbe(268, 66, 268, 132)}
   ${sMeter(96, 34, 128, 'OL', 'sc-meter', 14)}
   ${sTag(160, 176, 'بی‌صدا = مسیر قطع است', SC.bad, 10.2)}`,
  `${sBoard()}
   ${sTrace('M28 138 H120')}${sTrace('M200 138 H292')}
   <circle cx="120" cy="138" r="9" fill="#0b111c" stroke="${SC.bad}" stroke-width="2.4"/>
   ${sTag(160, 112, 'پد کنده شده', SC.bad, 10.4)}
   ${sArrow(160, 70, 132, 118, SC.gold)}
   ${sTag(160, 176, 'مسیر مسی زیر پد هم رفته', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M28 138 H120')}${sTrace('M200 138 H292')}
   <path class="sc-wire-j" d="M120 138 Q160 56 200 138" fill="none" stroke="${SC.ok}" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="9 7"/>
   ${sTag(160, 50, 'وایر', SC.ok, 11)}
   ${sTag(160, 176, 'سیم نازک + لحیم + لاک محافظ', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M28 138 H120')}${sTrace('M200 138 H292')}
   <path class="sc-wire-j" d="M120 138 Q160 56 200 138" fill="none" stroke="${SC.ok}" stroke-width="3.6" stroke-linecap="round"/>
   ${sFlow('M40 138 Q160 40 280 138', 2)}
   ${sMeter(96, 34, 128, 'BEEP', 'sc-meter', 13)}
   ${sTick(250, 62, 10)}
   ${sTag(160, 176, 'دوباره بوق بگیر', SC.soft, 10.2)}`
], ['پیدا کردن مسیر', 'تست بوق', 'پد کنده', 'ترمیم با وایر', 'تست دوباره']);

// ---------- ۹. لحیم سرد ----------
const scSolder = () => scSVG('لحیم سرد: شناختن، تست، لحیم‌کاری دوباره و تمیزکاری', [
  `${sBoard(60, 92, 112, 132)}
   ${scPad(160, 132, 22, 14)}
   <rect x="142" y="100" width="36" height="30" rx="4" fill="#5f6b7d" stroke="${SC.edge}" stroke-width="2"/>
   <path class="sc-blob" d="M138 130 q22 -22 44 0 q-4 16 -22 16 q-18 0 -22 -16 z" fill="#8b93a3" stroke="#5f6b7d" stroke-width="1.6"/>
   <path d="M150 124 l14 8 M158 118 l-4 20" stroke="#5f6b7d" stroke-width="1.6" fill="none"/>
   ${sTag(160, 74, 'لحیم سرد = مات و ترک‌خورده', SC.soft, 10.2)}
   ${sTag(160, 176, 'لحیم سالم براق و مخروطی است', SC.soft, 10)}`,
  `${sBoard(60, 92, 112, 132)}
   ${scPad(160, 132, 22, 14)}
   <rect x="142" y="100" width="36" height="30" rx="4" fill="#5f6b7d" stroke="${SC.edge}" stroke-width="2"/>
   <path class="sc-blob" d="M138 130 q22 -22 44 0 q-4 16 -22 16 q-18 0 -22 -16 z" fill="#8b93a3" stroke="#5f6b7d" stroke-width="1.6"/>
   ${sProbe(96, 66, 152, 124)}${sProbe(224, 66, 168, 140)}
   ${sMeter(96, 34, 128, 'OL', 'sc-meter', 14)}
   ${sTag(160, 176, 'بوق نیامد = اتصال لحیمی ندارد', SC.bad, 10)}`,
  `${sBoard(60, 92, 112, 132)}
   ${scPad(160, 132, 22, 14)}
   <rect x="142" y="100" width="36" height="30" rx="4" fill="#5f6b7d" stroke="${SC.edge}" stroke-width="2"/>
   <g class="sc-iron"><rect x="36" y="56" width="80" height="16" rx="8" fill="#3a4254"/>
   <path d="M116 60 l26 12 l-26 12 z" fill="${SC.bad}"/></g>
   <circle class="sc-melt" cx="152" cy="124" r="9" fill="url(#scGlow)"/>
   <g class="sc-smoke"><circle cx="164" cy="86" r="6" fill="#c9d2e0" opacity=".5"/><circle cx="178" cy="72" r="8" fill="#c9d2e0" opacity=".36"/></g>
   ${sTag(160, 176, 'هویه ۳۰۰–۳۵۰ درجه · ۲ تا ۳ ثانیه', SC.soft, 10)}`,
  `${sBoard(60, 92, 112, 132)}
   ${scPad(160, 132, 22, 14)}
   <rect x="142" y="100" width="36" height="30" rx="4" fill="#5f6b7d" stroke="${SC.edge}" stroke-width="2"/>
   <path class="sc-blob" d="M138 130 q22 -22 44 0 q-4 16 -22 16 q-18 0 -22 -16 z" fill="#d7dfec" stroke="#8b93a3" stroke-width="1.6"/>
   <g class="sc-clean"><rect x="40" y="60" width="40" height="12" rx="6" fill="#c9d2e0"/><path d="M60 60 v-12" stroke="#93a5c4" stroke-width="3"/></g>
   ${sTag(160, 176, 'فلاکس اضافه را با الکل پاک کن', SC.soft, 10)}`,
  `${sBoard(60, 92, 112, 132)}
   ${scPad(160, 132, 22, 14)}
   <rect x="142" y="100" width="36" height="30" rx="4" fill="#5f6b7d" stroke="${SC.edge}" stroke-width="2"/>
   <path class="sc-blob" d="M138 130 q22 -22 44 0 q-4 16 -22 16 q-18 0 -22 -16 z" fill="#d7dfec" stroke="#8b93a3" stroke-width="1.6"/>
   ${sProbe(96, 66, 152, 124)}${sProbe(224, 66, 168, 140)}
   ${sMeter(96, 34, 128, 'BEEP', 'sc-meter', 13)}
   ${sTick(250, 62, 10)}
   ${sTag(160, 176, 'قطعه را کمی فشار بده، بوق نباید قطع شود', SC.soft, 10)}`
], ['ظاهر لحیم', 'تست بوق', 'گرم کن و نو کن', 'تمیزکاری', 'تست نهایی']);

// ---------- ۱۰. آداپتور و تغذیه ----------
const scSupply = () => scSVG('آداپتور: ولتاژ بی‌بار، زیر بار، قطبیت، موج و جایگزین', [
  `${sChip(52, 92, 96, 54, '12V 2A', 'sc-part', 11)}
   ${sProbe(150, 70, 148, 110)}
   ${sMeter(96, 32, 128, '12.1 V', 'sc-meter', 14)}
   ${sTag(160, 176, 'بی‌بار اندازه بگیر', SC.soft, 10.4)}`,
  `${sChip(52, 92, 96, 54, '12V 2A', 'sc-part', 11)}
   ${sTrace('M148 118 H210')}
   ${sFlow('M148 118 H210', 1)}
   <circle class="sc-lamp" cx="228" cy="118" r="14" fill="${SC.gold}" stroke="#a4862a" stroke-width="2.5"/>
   <g class="sc-rays" stroke="${SC.gold}" stroke-width="2.6" stroke-linecap="round"><path d="M228 96 v-9"/><path d="M250 118 h9"/><path d="M244 102 l7 -7"/></g>
   ${sMeter(96, 32, 128, '11.2 V', 'sc-meter', 14)}
   ${sTag(160, 176, 'افت بیش از ۲۰٪ = آداپتور ضعیف', SC.bad, 10)}`,
  `${sChip(52, 92, 96, 54, '12V 2A', 'sc-part', 11)}
   <circle cx="170" cy="118" r="18" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <circle cx="170" cy="118" r="7" fill="${SC.gold}"/>
   <circle cx="170" cy="118" r="14" fill="none" stroke="#93a5c4" stroke-width="2" stroke-dasharray="4 5"/>
   ${sTag(160, 74, '+ مرکز جک', SC.ok, 10.4)}
   ${sTag(160, 176, 'قطبیت برعکس = مدار می‌سوزد', SC.bad, 10)}`,
  `${sWave(50, 110, 200, 12, 4, SC.blue)}
   ${sTag(160, 74, 'موج صاف است؟', SC.soft, 10.4)}
   ${sCross(252, 110, 10)}
   ${sTag(160, 176, 'دندانه‌ای = خازن‌های آداپتور خشک شده', SC.soft, 10)}`,
  `${sChip(40, 92, 84, 54, '12V', 'sc-part', 11)}
   ${sChip(196, 92, 84, 54, '12V 3A', 'sc-part', 11)}
   ${sArrow(132, 118, 190, 118, SC.ok)}
   ${sTick(250, 60, 10)}
   ${sTag(160, 176, 'ولتاژ بیشتر ممنوع، جریان بیشتر اشکالی ندارد', SC.soft, 9.6)}`
], ['ولتاژ بی‌بار', 'زیر بار', 'قطبیت و کانکتور', 'موج و نویز', 'جایگزین']);

// ---------- ۱۱. بوت‌لوپ ----------
const scBoot = () => scSVG('بوت‌لوپ: لاگ کنسول، افت ولتاژ، ریست، فریمور و کلاک', [
  `<rect x="24" y="34" width="272" height="128" rx="14" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <circle cx="44" cy="48" r="4" fill="${SC.bad}"/><circle cx="58" cy="48" r="4" fill="${SC.gold}"/><circle cx="72" cy="48" r="4" fill="${SC.ok}"/>
   <text x="40" y="86" font-size="10.4" font-weight="700" fill="${SC.soft}" direction="ltr" style="unicode-bidi:isolate">UART: Bad CRC</text>
   <text x="40" y="106" font-size="10.4" font-weight="700" fill="${SC.soft}" direction="ltr" style="unicode-bidi:isolate">Watchdog reset</text>
   <text x="40" y="126" font-size="10.4" font-weight="700" fill="${SC.bad}" direction="ltr" style="unicode-bidi:isolate">Booting… (loop)</text>
   ${sTag(160, 176, 'پیام‌های بوت را از UART بگیر', SC.soft, 10.2)}`,
  `${sBoard()}
   ${sChip(112, 88, 96, 56, 'MCU', 'sc-part', 11)}
   ${sMeter(96, 32, 128, '3.10 V ↓', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 176, 'افت ولتاژ در لحظه‌ی بوت', SC.bad, 10.2)}`,
  `${sBoard()}
   ${sChip(112, 88, 96, 56, 'MCU', 'sc-part', 11)}
   ${sPin(208, 104, 'r', 'RESET')}
   <path class="sc-reset" d="M232 104 v-18 h-18" fill="none" stroke="${SC.bad}" stroke-width="2.6" stroke-linecap="round"/>
   ${sTag(160, 66, 'RESET مکرر', SC.bad, 10.4)}
   ${sWave(90, 168, 140, 7, 4, SC.bad)}`,
  `${sBoard()}
   ${sChip(104, 78, 112, 68, 'SPI FLASH', 'sc-part', 10.5)}
   <g stroke="#93a5c4" stroke-width="3" stroke-linecap="round">${[124, 148, 172, 196].map(x => `<path d="M${x} 78 V60"/><path d="M${x} 146 V164"/>`).join('')}</g>
   ${sMeter(96, 32, 128, 'BAD 2', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 178, 'بلاک خراب = فریمور را دوباره بنویس', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(80, 88, 74, 46, '16MHz', 'sc-part', 10.5)}
   ${sWave(176, 112, 100, 10, 3)}
   ${sTag(160, 176, 'کریستال باید نوسان داشته باشد', SC.soft, 10.2)}
   ${sMeter(96, 32, 128, '16 MHz', 'sc-meter', 13)}`
], ['لاگ کنسول', 'ولتاژ زیر بار', 'خط ریست', 'فریمور و حافظه', 'کلاک و کریستال']);

// ---------- ۱۲. ترتیب درست خطایابی ----------
const scOrder = () => scSVG('ترتیب درست خطایابی: از بیرون به درون', [
  `${sBoard(74, 78, 96, 172)}
   ${sChip(120, 108, 80, 48, 'BOARD', 'sc-part', 10.5)}
   ${sBadge(238, 88, '', SC.bad)}
   ${sTag(160, 78, 'ظاهر', SC.ink, 11)}
   ${sTag(160, 176, 'بوی سوختگی، خازن متورم، لحیم ترک‌خورده', SC.soft, 10)}`,
  `${sBoard(74, 78, 96, 172)}
   ${sTrace('M30 132 H116')}
   ${sChip(120, 108, 80, 48, 'BOARD', 'sc-part', 10.5)}
   ${sMeter(96, 32, 128, '12.0 V', 'sc-meter', 13)}
   ${sTag(160, 78, 'ورودی', SC.ink, 11)}
   ${sTag(160, 176, 'آداپتور، فیوز، کلید و جک برق', SC.soft, 10)}`,
  `${sBoard(74, 78, 96, 172)}
   ${sTrace('M30 132 H116')}${sTrace('M204 132 H292')}
   ${sChip(120, 108, 80, 48, 'BOARD', 'sc-part', 10.5)}
   ${sFlow('M30 132 H292', 2)}
   ${sTag(160, 78, 'تغذیه', SC.ink, 11)}
   ${sTag(160, 176, '۱۲ → ۵ → ۳.۳ ولت به ترتیب', SC.soft, 10)}`,
  `${sBoard(74, 78, 96, 172)}
   ${sChip(120, 108, 80, 48, 'BOARD', 'sc-part', 10.5)}
   ${sWave(60, 82, 80, 7, 2)}${sWave(180, 82, 80, 7, 2)}
   ${sTag(160, 176, 'کلاک، ریست، I²C/SPI/UART', SC.soft, 10)}`,
  `${sBoard(74, 78, 96, 172)}
   ${sChip(120, 108, 80, 48, 'PART', 'sc-part', 10.5)}
   ${sBadge(238, 118, '', SC.bad)}
   ${sTag(160, 78, 'قطعه', SC.ink, 11)}
   ${sTag(160, 176, 'آخر از همه: اگر دلیل را نفهمیدی عوض نکن', SC.soft, 9.8)}`
], ['ظاهر', 'ورودی', 'ولتاژهای تغذیه', 'سیگنال', 'قطعه']);

// ---------- ۱۳. USB ----------
const scUsb = () => scSVG('USB: ولتاژ VBUS، خطوط دیتا، محافظ ESD، کانکتور و کنترلر', [
  `<g class="sc-part"><rect x="34" y="76" width="80" height="50" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="46" y="88" width="56" height="26" rx="4" fill="#1d2331"/></g>
   ${sTag(74, 68, 'USB-C', SC.soft, 10.5)}
   ${sTrace('M114 96 H200')}
   ${sProbe(150, 60, 150, 96)}
   ${sMeter(96, 32, 128, '5.02 V', 'sc-meter', 14)}
   ${sTag(160, 176, 'روی VBUS باید ۵ ولت باشد', SC.soft, 10.2)}`,
  `<g class="sc-part"><rect x="34" y="76" width="80" height="50" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="46" y="88" width="56" height="26" rx="4" fill="#1d2331"/></g>
   <path d="M114 96 H204" stroke="url(#scCopper)" stroke-width="4" stroke-linecap="round"/>
   <path d="M114 114 H204" stroke="${SC.blue}" stroke-width="4" stroke-linecap="round"/>
   ${sFlow('M114 96 H204', 1)}${sFlow('M114 114 H204', 1)}
   ${sChip(204, 76, 78, 52, 'MCU', 'sc-part', 11)}
   ${sTag(160, 62, 'D+ و D−', SC.soft, 10.4)}
   ${sTag(160, 176, 'مقاومت دو خط باید متعادل باشد', SC.soft, 10)}`,
  `${sBoard()}
   <rect x="120" y="96" width="80" height="40" rx="7" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.2"/>
   <text x="160" y="121" text-anchor="middle" font-size="10" font-weight="800" fill="${SC.ink}">TVS</text>
   ${sCross(238, 116, 10)}
   ${sTag(160, 176, 'محافظ ESD خط را زمین می‌کند', SC.bad, 10.2)}`,
  `<g class="sc-part"><rect x="34" y="76" width="80" height="50" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="46" y="88" width="56" height="26" rx="4" fill="#1d2331"/></g>
   <g class="sc-pads">${scPad(60, 130)}${scPad(104, 130)}</g>
   <path d="M66 96 l8 12 M100 96 l-8 12" stroke="${SC.bad}" stroke-width="2.6" stroke-linecap="round"/>
   ${sTag(160, 108, 'پایه‌ی خمیده یا لحیم سرد', SC.bad, 10.4)}
   ${sTag(160, 176, 'با هوای گرم دوباره جا بزن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(204, 76, 78, 52, 'MCU', 'sc-part', 11)}
   ${sTrace('M114 100 H204')}${sFlow('M114 100 H204', 2)}
   ${sHeat(232, 76, 2)}
   ${sTick(250, 140, 10)}
   ${sTag(160, 176, 'کنترلر USB را بررسی کن', SC.soft, 10.2)}`
], ['ولتاژ VBUS', 'خطوط دیتا', 'محافظ ESD', 'کانکتور', 'کنترلر USB']);

// ---------- ۱۴. بک‌لایت ----------
const scBacklight = () => scSVG('بک‌لایت: کابل FPC، ولتاژ پنل، کلاک، کنترلر و تعویض', [
  `${sBoard()}
   <g class="sc-part"><rect x="96" y="42" width="130" height="88" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect x="106" y="52" width="110" height="68" rx="6" fill="#1b2740"/></g>
   <path class="sc-fpc" d="M226 96 H272" stroke="${SC.gold}" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 6"/>
   <text x="286" y="100" text-anchor="end" font-size="9.4" font-weight="800" fill="${SC.soft}">FPC</text>
   ${sTag(160, 176, 'کابل فلت را جدا و دوباره جا بزن', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="96" y="42" width="130" height="88" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect x="106" y="52" width="110" height="68" rx="6" fill="#1b2740"/></g>
   ${sMeter(96, 32, 128, '3.30 V', 'sc-meter', 13)}
   ${sTag(160, 176, 'ولتاژ VCC و بایاس پنل', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="96" y="42" width="130" height="88" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect x="106" y="52" width="110" height="68" rx="6" fill="#1b2740"/></g>
   ${sWave(60, 148, 200, 9, 4)}
   ${sTag(160, 176, 'CLK و DATA باید پالس داشته باشند', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(96, 66, 110, 62, 'LCD IC', 'sc-part', 10.5)}
   ${sHeat(150, 66, 2)}
   ${sTag(160, 176, 'حرارت زیاد یا لحیم سرد زیر BGA', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="96" y="42" width="130" height="88" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect class="sc-light" x="106" y="52" width="110" height="68" rx="6" fill="url(#scGlow)"/></g>
   <g class="sc-rays" stroke="${SC.gold}" stroke-width="2.6" stroke-linecap="round"><path d="M160 34 v-12"/><path d="M120 40 l-8 -10"/><path d="M200 40 l8 -10"/></g>
   ${sTick(250, 140, 10)}
   ${sTag(160, 176, 'با پنل سالم تست کن', SC.soft, 10.2)}`
], ['کابل FPC', 'ولتاژهای پنل', 'کلاک و داده', 'کنترلر تصویر', 'جایگزینی']);

// ---------- ۱۵. شارژ ----------
const scCharge = () => scSVG('مدار شارژ: کانکتور، آی‌سی شارژ، شنت، باتری و حفاظت', [
  `<g class="sc-part"><rect x="34" y="76" width="80" height="50" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="46" y="88" width="56" height="26" rx="4" fill="#1d2331"/></g>
   ${sTrace('M114 100 H190')}${sFlow('M114 100 H190', 2)}
   ${sTag(160, 62, 'USB تستر: ۵ ولت · جریان؟', SC.soft, 10)}
   ${sMeter(96, 32, 128, '0.02 A', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 176, 'ولتاژ هست ولی جریان صفر → سمت برد', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M30 130 H120')}${sTrace('M200 130 H292')}
   ${sChip(120, 104, 80, 54, 'CHG', 'sc-part', 11)}
   ${sFlow('M30 130 H120', 1)}
   ${sMeter(96, 32, 128, '4.1 V', 'sc-meter', 13)}
   ${sTag(160, 176, 'ورودی دارد، خروجی ندارد → آی‌سی', SC.soft, 10)}`,
  `${sBoard()}
   <rect class="sc-shunt" x="132" y="112" width="56" height="26" rx="5" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.2"/>
   <text x="160" y="129" text-anchor="middle" font-size="9.6" font-weight="800" fill="${SC.ink}">0.01 Ω</text>
   ${sCross(244, 125, 10)}
   ${sTag(160, 176, 'شنت سوخته = شارژر جریان را حس نمی‌کند', SC.bad, 9.8)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="60" y="66" width="120" height="60" rx="10" fill="#232b3d" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect x="180" y="84" width="10" height="24" rx="3" fill="#93a5c4"/>
   <rect class="sc-battfill" x="70" y="76" width="20" height="40" rx="6" fill="${SC.ok}"/>
   <rect class="sc-battfill b2" x="96" y="76" width="20" height="40" rx="6" fill="${SC.ok}"/>
   <rect class="sc-battfill b3" x="122" y="76" width="20" height="40" rx="6" fill="${SC.ok}"/>
   <rect class="sc-battfill b4" x="148" y="76" width="20" height="40" rx="6" fill="${SC.ok}"/></g>
   ${sTag(120, 58, 'BATTERY', SC.soft, 10.4)}
   ${sMeter(96, 140, 128, '3.72 V', 'sc-meter', 13)}
   ${sTag(160, 178, 'باتری و کانکتور را جدا اندازه بگیر', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 96, 96, 52, 'BMS', 'sc-part', 11)}
   ${sPin(112, 112, 'l', 'FET')}${sPin(208, 112, 'r', 'FET')}
   ${sTick(250, 70, 10)}
   ${sTag(160, 176, 'یکی از ماسفت‌های BMS باز شده', SC.soft, 10)}`
], ['کانکتور و کابل', 'آی‌سی شارژ', 'مقاومت شنت', 'باتری و کانکتور', 'حفاظت باتری']);

// ---------- ۱۶. داغ‌شدن ----------
const scOverheat = () => scSVG('داغ‌شدن: پیدا کردن نقطه‌ی داغ، جریان، قطعه‌ی مشکوک و بار', [
  `${sBoard()}
   ${sChip(94, 72, 132, 62, 'U3 · PMIC', 'sc-part', 11)}
   <ellipse class="sc-hotspot" cx="196" cy="94" rx="34" ry="24" fill="url(#scHot)"/>
   <circle class="sc-hotdot" cx="196" cy="94" r="4.5" fill="#ffe27a"/>
   ${sHeat(140, 72, 2)}
   ${sTag(160, 176, 'دوربین حرارتی یا الکل روی قطعه', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(94, 72, 132, 62, 'U3 · PMIC', 'sc-part', 11)}
   ${sMeter(96, 32, 128, '0.85 A', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 176, 'جریان زیاد = نشتی یا اتصال‌کوتاه', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(94, 72, 132, 62, 'U3 · PMIC', 'sc-part', 11)}
   <ellipse class="sc-hotspot" cx="150" cy="102" rx="26" ry="20" fill="url(#scHot)"/>
   ${sCross(246, 76, 10)}
   ${sTag(160, 176, 'رگولاتور، ماسفت و تانتالیوم بیشترین داغی را دارند', SC.soft, 9.6)}`,
  `${sBoard()}
   ${sChip(94, 72, 132, 62, 'U3 · PMIC', 'sc-part', 11)}
   ${sTrace('M226 102 H286')}
   <rect class="sc-load" x="250" y="86" width="34" height="32" rx="7" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.2"/>
   <text x="267" y="106" text-anchor="middle" font-size="9.4" font-weight="800" fill="${SC.ink}">LOAD</text>
   ${sTag(160, 176, 'بار بعد از قطعه را جدا کن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(94, 72, 132, 62, 'U3 · PMIC', 'sc-part', 11)}
   ${sTick(250, 60, 10)}
   ${sMeter(96, 32, 128, '42°C', 'sc-meter', 13)}
   ${sTag(160, 176, 'بعد از تعویض، جریان و دما را دوباره بسنج', SC.soft, 9.8)}`
], ['پیدا کردن نقطه‌ی داغ', 'اندازه‌گیری جریان', 'قطعه‌ی مشکوک', 'بار بعد از قطعه', 'تعویض با احتیاط']);

// ---------- ۱۷. اسیلاتور ----------
const scOsc = () => scSVG('اسیلاتور: خازن‌های بار، موج، لحیم و تغذیه', [
  `${sBoard()}
   <g class="sc-part"><rect x="40" y="86" width="76" height="46" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <text x="78" y="114" text-anchor="middle" font-size="10.4" font-weight="800" fill="#0d3b2e">16MHz</text></g>
   <circle class="sc-cload" cx="140" cy="140" r="7" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2"/>
   <circle class="sc-cload" cx="176" cy="140" r="7" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2"/>
   ${sTag(160, 72, 'خازن بار: ۱۸ تا ۲۲ پیکوفاراد', SC.soft, 10.2)}
   ${sTag(160, 176, 'خرابی خازن‌ها نوسان را می‌کشد', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="40" y="86" width="76" height="46" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <text x="78" y="114" text-anchor="middle" font-size="10.4" font-weight="800" fill="#0d3b2e">16MHz</text></g>
   ${sWave(140, 110, 140, 14, 3)}
   ${sMeter(96, 32, 128, '16 MHz', 'sc-meter', 13)}
   ${sTag(160, 176, 'پروب ۱۰X روی پایه‌ی کریستال', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="40" y="86" width="76" height="46" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <text x="78" y="114" text-anchor="middle" font-size="10.4" font-weight="800" fill="#0d3b2e">16MHz</text></g>
   <path class="sc-crack" d="M118 100 l8 12 l-10 10 l8 12" fill="none" stroke="${SC.bad}" stroke-width="2.8" stroke-linecap="round"/>
   ${sCross(240, 110, 10)}
   ${sTag(160, 176, 'لحیم سرد یا ترک مسیر = قطع نوسان', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 88, 96, 52, 'OSC', 'sc-part', 11)}
   ${sPin(208, 104, 'r', 'EN')}
   <rect class="sc-rail" x="112" y="68" width="96" height="8" rx="4" fill="${SC.ok}"/>
   ${sMeter(96, 32, 128, '3.30 V', 'sc-meter', 13)}
   ${sTag(160, 176, 'تغذیه و پایه‌ی ENABLE', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="40" y="86" width="76" height="46" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <text x="78" y="114" text-anchor="middle" font-size="10.4" font-weight="800" fill="#0d3b2e">16MHz</text></g>
   ${sWave(140, 110, 140, 14, 3)}
   ${sTick(250, 62, 10)}
   ${sTag(160, 176, 'همان فرکانس و همان ظرفیت بار', SC.soft, 10)}`
], ['کریستال و خازن بار', 'نوسان', 'لحیم و مسیر', 'تغذیه‌ی نوسان‌ساز', 'تعویض']);

// ---------- ۱۸. LCD سگمنتی ----------
const scLcd = () => scSVG('LCD سگمنتی: بازتاب نور، بایاس، نوار Zebra، خطوط COM/SEG و درایور', [
  `${sBoard()}
   <g class="sc-part"><rect x="56" y="52" width="208" height="84" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect x="68" y="62" width="184" height="64" rx="6" fill="url(#scLcd)"/></g>
   <g class="sc-seg" font-size="26" font-weight="800" fill="#0d3b2e" text-anchor="middle">
   <text x="112" y="108">8</text><text x="160" y="108">8</text><text x="208" y="108">8</text></g>
   <path class="sc-torch" d="M286 40 L232 84" stroke="${SC.gold}" stroke-width="6" stroke-linecap="round" opacity=".55"/>
   ${sTag(160, 176, 'با چراغ قوه از زاویه نگاه کن', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="56" y="52" width="208" height="84" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect x="68" y="62" width="184" height="64" rx="6" fill="url(#scLcd)"/></g>
   ${sMeter(96, 30, 128, '3.10 V', 'sc-meter', 13)}
   ${sTag(160, 176, 'VLCD و بایاس را اندازه بگیر', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="56" y="52" width="208" height="84" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <rect x="68" y="62" width="184" height="64" rx="6" fill="url(#scLcd)"/></g>
   <g class="sc-zebra">${Array.from({ length: 12 }, (_, i) => `<rect x="${74 + i * 15}" y="126" width="8" height="16" rx="2" fill="#5f6b7d"/>`).join('')}</g>
   ${sTag(160, 176, 'نوار الاستومری: گرد و غبار یا فشار کم', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="56" y="52" width="208" height="84" rx="10" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/></g>
   ${sWave(70, 92, 84, 8, 2)}${sWave(166, 92, 84, 8, 2)}
   ${sTag(112, 112, 'COM', SC.blue, 10)}${sTag(208, 112, 'SEG', SC.blue, 10)}
   ${sTag(160, 176, 'پالس بایاس باید دیده شود', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(110, 78, 100, 58, 'HT1621', 'sc-part', 10.5)}
   ${sTick(250, 62, 10)}
   ${sTag(160, 176, 'درایور LCD را تست و عوض کن', SC.soft, 10.2)}`
], ['بازتاب نور', 'ولتاژ بایاس', 'نوار Zebra', 'خطوط COM/SEG', 'درایور LCD']);

// ---------- ۱۹. اترنت ----------
const scEthernet = () => scSVG('اترتنت: چراغ لینک، کانکتور، ترانس، محافظ و PHY', [
  `${sBoard()}
   <g class="sc-part"><rect x="34" y="76" width="76" height="52" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="46" y="88" width="52" height="28" rx="4" fill="#1d2331"/>
   <g fill="${SC.gold}">${[52, 62, 72, 82, 92].map(x => `<rect x="${x}" y="94" width="5" height="14" rx="1.5"/>`).join('')}</g></g>
   ${sTag(72, 68, 'RJ45', SC.soft, 10.5)}
   <circle class="sc-led" cx="132" cy="72" r="5" fill="${SC.ok}"/>
   <circle class="sc-led" cx="148" cy="72" r="5" fill="${SC.gold}"/>
   ${sMeter(96, 32, 128, 'LINK 1G', 'sc-meter', 13)}
   ${sTag(160, 176, 'چراغ لینک روشن نمی‌شود؟ کابل را عوض کن', SC.soft, 9.8)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="34" y="76" width="76" height="52" rx="8" fill="url(#scMetal)" stroke="#7d8ba1" stroke-width="2"/>
   <rect x="46" y="88" width="52" height="28" rx="4" fill="#1d2331"/>
   <g fill="${SC.gold}">${[52, 62, 72, 82, 92].map(x => `<rect x="${x}" y="94" width="5" height="14" rx="1.5"/>`).join('')}</g></g>
   <g class="sc-pads">${scPad(54, 130)}${scPad(90, 130)}</g>
   <text x="52" y="146" text-anchor="middle" font-size="8.6" font-weight="800" fill="${SC.gold}">1</text>
   <text x="62" y="146" text-anchor="middle" font-size="8.6" font-weight="800" fill="${SC.gold}">2</text>
   <text x="72" y="146" text-anchor="middle" font-size="8.6" font-weight="800" fill="${SC.gold}">3</text>
   <text x="82" y="146" text-anchor="middle" font-size="8.6" font-weight="800" fill="${SC.gold}">6</text>
   ${sTag(160, 176, 'پین‌های ۱، ۲، ۳ و ۶ مسیر اصلی ۱۰۰ مگابیت', SC.soft, 9.6)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="80" y="84" width="90" height="50" rx="8" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.2"/>
   <text x="125" y="113" text-anchor="middle" font-size="10" font-weight="800" fill="${SC.ink}">MAGJACK</text></g>
   <path class="sc-coil" d="M92 84 q8 -10 16 0 t16 0" fill="none" stroke="${SC.gold}" stroke-width="2.4"/>
   <path class="sc-coil" d="M92 134 q8 10 16 0 t16 0" fill="none" stroke="${SC.gold}" stroke-width="2.4"/>
   ${sMeter(96, 32, 128, 'OL', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 176, 'سیم‌پیچ باز یا اتصال‌کوتاه', SC.soft, 10)}`,
  `${sBoard()}
   <rect x="112" y="96" width="76" height="40" rx="7" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.2"/>
   <text x="150" y="121" text-anchor="middle" font-size="10" font-weight="800" fill="${SC.ink}">TVS</text>
   ${sCross(238, 116, 10)}
   ${sTag(160, 176, 'آرایه‌ی محافظ اترنت را تست کن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(200, 74, 84, 54, 'PHY', 'sc-part', 11)}
   ${sWave(60, 100, 110, 9, 3)}
   ${sMeter(96, 32, 128, '25 MHz', 'sc-meter', 13)}
   ${sTick(250, 140, 10)}
   ${sTag(160, 176, 'کریستال ۲۵ مگاهرتز و تغذیه‌ی ۱.۸/۳.۳', SC.soft, 9.8)}`
], ['چراغ لینک', 'کانکتور RJ45', 'ترانس مگجک', 'محافظ ESD', 'PHY']);

// ---------- ۲۰. فریمور ----------
const scFirmware = () => scSVG('فریمور: تشخیص، حالت بازیابی، بکاپ فلش، نوشتن و تست', [
  `<rect x="24" y="34" width="272" height="126" rx="14" fill="#0d1422" stroke="${SC.edge}" stroke-width="2.4"/>
   <circle cx="44" cy="48" r="4" fill="${SC.bad}"/><circle cx="58" cy="48" r="4" fill="${SC.gold}"/><circle cx="72" cy="48" r="4" fill="${SC.ok}"/>
   <text x="40" y="84" font-size="10.4" font-weight="700" fill="${SC.soft}" direction="ltr" style="unicode-bidi:isolate">UART: Bad CRC</text>
   <text x="40" y="104" font-size="10.4" font-weight="700" fill="${SC.soft}" direction="ltr" style="unicode-bidi:isolate">No bootable device</text>
   <text x="40" y="124" font-size="10.4" font-weight="700" fill="${SC.bad}" direction="ltr" style="unicode-bidi:isolate">Kernel panic</text>
   ${sTag(160, 176, 'پیام‌های UART = فریمور خراب، نه سخت‌افزار', SC.soft, 9.8)}`,
  `${sBoard()}
   <rect x="112" y="104" width="44" height="24" rx="6" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.2"/>
   <text x="134" y="121" text-anchor="middle" font-size="9.4" font-weight="800" fill="${SC.ink}">RST</text>
   <path class="sc-reset" d="M160 116 H196" stroke="${SC.blue}" stroke-width="2.6" stroke-linecap="round"/>
   ${sChip(196, 90, 90, 52, 'TFTP', 'sc-part', 10.5)}
   ${sTag(160, 68, 'دکمه‌ی RESET را نگه دار', SC.soft, 10.4)}
   ${sTag(160, 176, 'حالت بازیابی یا Netinstall', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(104, 78, 112, 68, 'SPI FLASH', 'sc-part', 10.5)}
   ${sArrow(160, 92, 268, 92, SC.ok)}
   ${sMeter(96, 32, 128, 'BACKUP', 'sc-meter', 12)}
   ${sTag(160, 176, 'قبل از هر کاری یک دامپ بگیر', SC.soft, 10.2)}`,
  `${sBoard()}
   ${sChip(104, 78, 112, 68, 'SPI FLASH', 'sc-part', 10.5)}
   <rect class="sc-bootbar" x="104" y="160" width="24" height="10" rx="5" fill="${SC.gold}"/>
   <rect x="104" y="160" width="112" height="10" rx="5" fill="#22304a" opacity=".7"/>
   ${sTag(160, 60, 'WRITING…', SC.blue, 10.6)}
   ${sTag(160, 182, 'بعد از نوشتن Verify کن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(104, 78, 112, 68, 'SPI FLASH', 'sc-part', 10.5)}
   ${sWave(90, 160, 140, 8, 3)}
   ${sTick(250, 62, 10)}
   ${sTag(160, 182, 'روشن کن و از UART لاگ بگیر', SC.soft, 10)}`
], ['تشخیص', 'حالت بازیابی', 'بکاپ فلش', 'نوشتن مجدد', 'تست نهایی']);

// ---------- ۲۱. برد روشن نمی‌شود ----------
const scNoPower = () => scSVG('برد روشن نمی‌شود: آداپتور، ورودی، ریل‌ها، کوتاه‌شدن و نشانه‌ی حیات', [
  `${sChip(40, 92, 88, 52, 'ADAPTER', 'sc-part', 10)}
   ${sProbe(150, 64, 148, 118)}
   ${sMeter(96, 32, 128, '12.1 V', 'sc-meter', 14)}
   ${sTag(160, 176, 'بی‌بار و زیر بار اندازه بگیر', SC.soft, 10.2)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="28" y="84" width="72" height="44" rx="9" fill="#2c3550" stroke="${SC.edge}" stroke-width="2.4"/>
   <text x="64" y="111" text-anchor="middle" font-size="10" font-weight="800" fill="${SC.ink}">DC-IN</text></g>
   ${sTrace('M100 108 H176')}${sFlow('M100 108 H176', 1)}
   ${sChip(176, 84, 84, 48, 'REG', 'sc-part', 11)}
   ${sMeter(96, 32, 128, '0.00 V', 'sc-meter', 14, '#c0392b')}
   ${sTag(160, 176, 'جک، کانکتور و فیوز ورودی', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(28, 82, 62, 44, '12V', 'sc-part', 10)}
   ${sChip(104, 82, 62, 44, '5V', 'sc-part', 10)}
   ${sChip(180, 82, 62, 44, '3.3V', 'sc-part', 10)}
   ${sChip(256, 82, 40, 44, '1.8', 'sc-part', 10)}
   ${sTrace('M90 104 H104')}${sTrace('M166 104 H180')}${sTrace('M242 104 H256')}
   ${sTick(252, 60, 9)}${sCross(146, 60, 9)}
   ${sTag(160, 176, 'اولین ریلی که نیست، همان شاخه را دنبال کن', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(104, 82, 112, 52, 'RAIL 3.3V', 'sc-part', 10.5)}
   ${sMeter(96, 32, 128, '0.01 Ω', 'sc-meter', 13, '#c0392b')}
   ${sCross(250, 108, 10)}
   ${sTag(160, 176, 'تقسیم مسیر و برداشتن قطعه‌ها', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(104, 82, 112, 52, 'MCU', 'sc-part', 10.5)}
   ${sWave(70, 150, 160, 8, 3)}
   <circle class="sc-led" cx="248" cy="100" r="6" fill="${SC.ok}"/>
   ${sTag(160, 176, 'ریل‌ها سالم‌اند؟ LED، کلاک و ریست', SC.soft, 9.8)}`
], ['آداپتور', 'ورودی برد', 'ریل‌های تغذیه', 'کوتاه‌شدن ریل', 'نشانه‌ی حیات']);

// =====================================================================
//  صحنه‌های ۲۲ تا ۳۱: ده درس تازه‌ی رفع عیب بورد (بخش ۳)
//  همان قالب پنج‌فریمی؛ هر فریم یک تصویر کامل و برچسب گام خودش را دارد.
// =====================================================================

// ۲۲. لحیم سرد و نقطه‌ی بی‌تماس
const scColdJoint = () => scSVG('لحیم سرد: پیدا کردن، تست ضربه، پیوستگی، لحیم تازه و تست نهایی', [
  `${sBoard()}
   ${sTrace('M30 140 H110')}${sTrace('M210 140 H290')}
   ${sChip(110, 118, 100, 46, 'C12', 'sc-part', 11)}
   ${sProbe(80, 62, 124, 120)}
   <g class="sc-crack"><path d="M126 120 q8 8 0 16 q-8 8 0 14" fill="none" stroke="${SC.bad}" stroke-width="2.6" stroke-linecap="round"/></g>
   <circle cx="126" cy="128" r="12" fill="none" stroke="${SC.bad}" stroke-width="2" stroke-dasharray="4 4"/>
   ${sTag(160, 50, 'حلقه‌ی لحیم کدر و ترک‌خورده', SC.soft, 10.2)}`,
  `${sBoard()}
   ${sChip(110, 118, 100, 46, 'C12', 'sc-part', 11)}
   ${sProbe(150, 66, 150, 118)}
   ${sArrow(150, 60, 150, 96, SC.gold)}
   ${sMeter(96, 30, 128, '0.4 Ω', 'sc-meter', 13)}
   ${sTag(160, 176, 'نوک هویه‌ی سرد را به قطعه بزن', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M30 140 H110')}${sTrace('M210 140 H290')}
   ${sChip(110, 118, 100, 46, 'C12', 'sc-part', 11)}
   ${sMeter(96, 30, 128, 'BEEP', 'sc-meter', 13)}
   ${sTag(160, 176, 'عدد باید ثابت بماند، نه قطع و وصل', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M30 140 H110')}${sTrace('M210 140 H290')}
   <g class="sc-melt"><circle cx="126" cy="128" r="7" fill="${SC.gold}"/><circle cx="194" cy="128" r="7" fill="${SC.gold}"/></g>
   <g class="sc-clean"><path d="M96 96 q22 -18 44 0" fill="none" stroke="${SC.ok}" stroke-width="2.6" stroke-linecap="round"/></g>
   ${sChip(110, 118, 100, 46, 'C12', 'sc-part', 11)}
   ${sTag(160, 176, 'قلع کهنه را بردار و تازه لحیم کن', SC.soft, 10)}`,
  `${sBoard()}
   ${sTrace('M30 140 H110')}${sTrace('M210 140 H290')}
   ${sChip(110, 118, 100, 46, 'C12 ✓', 'sc-part', 11)}
   ${sTick(250, 84, 10)}
   ${sMeter(96, 30, 128, '0.2 Ω', 'sc-meter', 13)}
   ${sTag(160, 176, 'تکان بده: باید بی‌قطعی کار کند', SC.soft, 10)}`
], ['پیدا کردن نقطه', 'تست ضربه', 'بررسی پیوستگی', 'لحیم تازه', 'تست نهایی']);

// ۲۳. آب‌خوردگی و زنگ‌زدگی
const scCorrosion = () => scSVG('آب‌خوردگی: بازرسی، شست‌وشو، خشک کردن، تست با جریان محدود و ترمیم مسیر', [
  `${sBoard()}
   ${sChip(110, 84, 100, 54, 'U3', 'sc-part', 11)}
   <g class="sc-blob"><ellipse cx="150" cy="140" rx="26" ry="8" fill="#7fd1b0" opacity=".55"/></g>
   <g class="sc-blob"><ellipse cx="212" cy="112" rx="18" ry="7" fill="#9be0c4" opacity=".45"/></g>
   ${sTag(160, 50, 'رسوب سبز و سفید روی پدها', SC.soft, 10.2)}`,
  `${sBoard()}
   ${sChip(110, 84, 100, 54, 'U3', 'sc-part', 11)}
   <g class="sc-clean"><path d="M60 150 q40 -22 80 0 q40 22 80 0 q30 -14 60 0" fill="none" stroke="${SC.blue}" stroke-width="3" stroke-linecap="round"/></g>
   ${sTag(160, 176, 'لاک الکل و مسواک نرم، یا حمام التراسونیک', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(110, 84, 100, 54, 'U3', 'sc-part', 11)}
   ${sHeat(120, 96, 2, .9)}
   ${sTag(160, 176, 'هوای ملایم تا خشک شدن کامل', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(110, 84, 100, 54, 'U3', 'sc-part', 11)}
   ${sMeter(96, 30, 128, '0.35 A', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 176, 'منبع با محدودیت جریان، ولتاژ کم', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sTrace('M40 146 H100')}${sTrace('M220 146 H280')}
   <path class="sc-wire-j" d="M100 146 q20 -22 40 0 q20 22 40 0 q20 -22 40 0" fill="none" stroke="${SC.gold}" stroke-width="2.8" stroke-linecap="round"/>
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'مسیر خورده را با جامپر ترمیم کن', SC.soft, 10)}`
], ['بازرسی', 'شست‌وشو', 'خشک کردن', 'تست محدود', 'ترمیم مسیر']);

// ۲۴. نویز و پرش تصویر
const scNoise = () => scSVG('نویز: بررسی ریل، خازن فیلتر، زمین و شیلد، مسیر حساس و تست نهایی', [
  `${sBoard()}
   ${sChip(120, 96, 80, 48, 'REG', 'sc-part', 11)}
   ${sWave(60, 68, 200, 9, 5, SC.bad)}
   ${sMeter(96, 30, 128, 'AC 85 mV', 'sc-meter', 12, '#c0392b')}
   ${sTag(160, 176, 'نویز روی ریل تغذیه', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(120, 96, 80, 48, 'REG', 'sc-part', 11)}
   <g class="sc-bulge"><rect x="60" y="112" width="34" height="40" rx="6" fill="#2b3448" stroke="${SC.bad}" stroke-width="2.2"/></g>
   ${sCross(77, 92, 9)}
   ${sTag(160, 176, 'ظرفیت افتاده یا ESR بالا', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(120, 96, 80, 48, 'REG', 'sc-part', 11)}
   ${sGround(160, 146)}
   <path class="sc-chan" d="M60 160 q30 -18 60 0 q30 18 60 0" fill="none" stroke="${SC.soft}" stroke-width="2.4" stroke-dasharray="5 5"/>
   ${sTag(160, 60, 'زمین کم‌مقاومت و شیلد وصل', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(60, 96, 76, 44, 'MCU', 'sc-part', 10.5)}
   ${sChip(196, 96, 76, 44, 'SW', 'sc-part', 10.5)}
   ${sTrace('M136 118 H196')}
   ${sTag(160, 176, 'مسیر حساس را از سوئیچینگ دور کن', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(120, 96, 80, 48, 'REG', 'sc-part', 11)}
   ${sMeter(96, 30, 128, 'AC 4 mV', 'sc-meter', 12)}
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'نویز باید پایین آمده باشد', SC.soft, 10)}`
], ['نویز ریل', 'خازن فیلتر', 'زمین و شیلد', 'مسیر حساس', 'تست نهایی']);

// ۲۵. کلید و دکمه
const scSwitch = () => scSVG('کلید: تست خود کلید، تمیز کردن تماس، مسیر، پایه‌ی میکرو و تعویض', [
  `${sBoard()}
   <g class="sc-part"><rect x="112" y="96" width="96" height="52" rx="10" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <circle cx="160" cy="122" r="13" fill="#3d4a63" stroke="${SC.soft}" stroke-width="2"/></g>
   ${sProbe(86, 66, 126, 104)}${sProbe(234, 66, 194, 104)}
   ${sMeter(96, 30, 128, 'OL', 'sc-meter', 13)}
   ${sTag(160, 176, 'در حالت آزاد باید قطع باشد', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="112" y="96" width="96" height="52" rx="10" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <circle class="sc-clean" cx="160" cy="122" r="13" fill="#3d4a63" stroke="${SC.ok}" stroke-width="2"/></g>
   ${sTag(160, 176, 'لاک الکل و فشار پی‌درپی', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(196, 100, 76, 44, 'MCU', 'sc-part', 10.5)}
   ${sTrace('M60 122 H196')}
   ${sFlow('M60 122 H196', 1)}
   ${sTag(160, 176, 'مسیر و مقاومت سری تا میکرو', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(196, 100, 76, 44, 'MCU', 'sc-part', 10.5)}
   ${sTrace('M60 122 H196')}
   ${sMeter(96, 30, 128, '3.3 V', 'sc-meter', 13)}
   ${sTag(160, 176, 'با فشار باید ۰ و ۳.۳ ولت عوض شود', SC.soft, 9.8)}`,
  `${sBoard()}
   <g class="sc-lift"><g class="sc-part"><rect x="112" y="96" width="96" height="52" rx="10" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <circle cx="160" cy="122" r="13" fill="#3d4a63" stroke="${SC.soft}" stroke-width="2"/></g></g>
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'کلید تازه بگذار و تست کن', SC.soft, 10)}`
], ['تست خود کلید', 'تمیز کردن تماس', 'مسیر و مقاومت', 'پایه‌ی میکرو', 'تعویض کلید']);

// ۲۶. حافظه‌ی SPI
const scSpiFlash = () => scSVG('حافظه‌ی SPI: تغذیه و پایه‌ها، برنامه‌ریز، خطوط SPI، نویز کلاک و بازنویسی', [
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'FLASH', 'sc-part', 11)}
   ${sPin(112, 106, 'l', 'CS')}${sPin(208, 106, 'r', 'VCC')}
   ${sMeter(96, 30, 128, '3.30 V', 'sc-meter', 13)}
   ${sTag(160, 176, 'VCC و CS بالا در حالت بی‌کاری', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'FLASH', 'sc-part', 11)}
   <g class="sc-clip"><rect x="96" y="60" width="128" height="26" rx="7" fill="#3d4a63" stroke="${SC.soft}" stroke-width="2.2"/>
   <text x="160" y="77" text-anchor="middle" font-size="9.6" font-weight="800" fill="${SC.ink}">CLIP</text></g>
   ${sArrow(160, 86, 160, 96, SC.gold)}
   ${sTag(160, 176, 'کلیپس را جا بزن و ID را بخوان', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'FLASH', 'sc-part', 11)}
   ${sTrace('M60 118 H112')}${sFlow('M60 118 H112', 1)}
   ${sTag(160, 60, 'CLK · MOSI · MISO · CS', SC.soft, 10)}
   ${sTag(160, 176, 'پیوستگی را تا پایه‌ی میکرو بزن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'FLASH', 'sc-part', 11)}
   ${sWave(60, 146, 200, 8, 4, SC.blue)}
   ${sTag(160, 176, 'لبه‌های CLK باید تیز باشد', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'FLASH ✓', 'sc-part', 11)}
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'بازنویسی کن یا حافظه را عوض کن', SC.soft, 10)}`
], ['تغذیه و پایه‌ها', 'اتصال برنامه‌ریز', 'خطوط SPI', 'نویز کلاک', 'بازنویسی']);

// ۲۷. پورت دیباگ
const scJtag = () => scSVG('JTAG/SWD: تغذیه‌ی هدف، خطوط SWD، خط ریست، قفل خواندن و سرعت', [
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'MCU', 'sc-part', 11)}
   ${sMeter(96, 30, 128, '3.30 V', 'sc-meter', 13)}
   ${sGround(250, 118)}
   ${sTag(160, 176, 'تغذیه‌ی هدف و زمین مشترک', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'MCU', 'sc-part', 11)}
   ${sPin(112, 108, 'l', 'SWDIO')}${sPin(208, 108, 'r', 'SWCLK')}
   ${sTag(160, 176, 'خطوط SWD را تا پایه‌ی میکرو بزن', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'MCU', 'sc-part', 11)}
   ${sPin(160, 92, 'u', 'NRST')}
   ${sTick(250, 64, 9)}
   ${sTag(160, 176, 'NRST در حالت عادی باید بالا باشد', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'MCU', 'sc-part', 11)}
   <g class="sc-gate"><rect x="128" y="108" width="64" height="22" rx="6" fill="${SC.bad}" opacity=".85"/>
   <text x="160" y="123" text-anchor="middle" font-size="9.4" font-weight="800" fill="#fff">RDP LOCK</text></g>
   ${sTag(160, 176, 'قفل خواندن را با Unlock بردار', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'MCU ✓', 'sc-part', 11)}
   ${sWave(60, 146, 200, 7, 3, SC.ok)}
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'سرعت SWD را پایین بیاور', SC.soft, 10)}`
], ['تغذیه‌ی هدف', 'خطوط SWD', 'خط ریست', 'قفل خواندن', 'سرعت و تست']);

// ۲۸. LED و نور پس‌زمینه
const scLedStrip = () => scSVG('LED و نور پس‌زمینه: تست دیود، ولتاژ درایور، مقاومت سری، فرمان و تعویض', [
  `${sBoard()}
   <circle cx="160" cy="112" r="18" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.4"/>
   ${sProbe(96, 66, 150, 100)}${sProbe(224, 66, 170, 100)}
   ${sMeter(96, 30, 128, 'OL', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 176, 'حالت دیود: اگر OL شد LED سوخته', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(120, 96, 80, 46, 'DRV', 'sc-part', 11)}
   ${sMeter(96, 30, 128, '18.4 V', 'sc-meter', 13)}
   ${sTag(160, 176, 'خروجی درایور باید در محدوده باشد', SC.soft, 9.8)}`,
  `${sBoard()}
   <g class="sc-part"><rect x="104" y="112" width="112" height="26" rx="5" fill="#3d4a63" stroke="${SC.edge}" stroke-width="2.2"/>
   <text x="160" y="129" text-anchor="middle" font-size="9.4" font-weight="800" fill="${SC.ink}">R47</text></g>
   ${sCross(240, 100, 10)}
   ${sTag(160, 176, 'مقاومت سری باز شده است', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(120, 96, 80, 46, 'DRV', 'sc-part', 11)}
   ${sPin(120, 118, 'l', 'EN')}${sPin(200, 118, 'r', 'PWM')}
   ${sTag(160, 176, 'فرمان روشن‌کردن از میکرو می‌آید؟', SC.soft, 9.8)}`,
  `${sBoard()}
   <circle class="sc-lamp" cx="160" cy="112" r="18" fill="${SC.gold}"/>
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'با جریان محدود تست کن', SC.soft, 10)}`
], ['تست LED', 'ولتاژ درایور', 'مقاومت سری', 'فرمان EN/PWM', 'تعویض و تست']);

// ۲۹. پمپ و فن
const scPump = () => scSVG('پمپ و فن: تست موتور، ولتاژ خروجی، ماسفت سوئیچ، دیود محافظ و فرمان PWM', [
  `${sBoard()}
   <g class="sc-part"><circle cx="160" cy="116" r="26" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <path class="sc-coil" d="M160 96 v40 M140 116 h40" stroke="${SC.soft}" stroke-width="2.4" stroke-linecap="round"/></g>
   ${sTag(160, 176, 'موتور را جدا و مستقیم تغذیه کن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(120, 96, 80, 46, 'DRV', 'sc-part', 11)}
   ${sMeter(96, 30, 128, '0.0 V', 'sc-meter', 13, '#c0392b')}
   ${sTag(160, 176, 'ولتاژ دو سر موتور صفر است', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'Q3', 'sc-part', 11)}
   ${sPin(112, 108, 'l', 'G')}${sPin(208, 108, 'r', 'D')}
   ${sCross(250, 88, 10)}
   ${sTag(160, 176, 'ماسفت را تست کن: D-S نباید وصل باشد', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'Q3', 'sc-part', 11)}
   <g class="sc-gate"><path d="M212 118 l14 -14 M212 104 l14 14" stroke="${SC.bad}" stroke-width="2.8" stroke-linecap="round"/></g>
   ${sTag(160, 176, 'دیود فلای‌بک را هم تست کن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'Q3', 'sc-part', 11)}
   ${sWave(60, 146, 200, 7, 4, SC.blue)}
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'فرمان PWM باید پالس داشته باشد', SC.soft, 10)}`
], ['تست موتور', 'ولتاژ خروجی', 'ماسفت سوئیچ', 'دیود محافظ', 'فرمان PWM']);

// ۳۰. ماسفت سوخته و ریل اتصال‌کوتاه
const scMosfet = () => scSVG('ماسفت سوخته: اندازه‌گیری ریل، تقسیم مسیر، تست ماسفت، برداشتن قطعه و تعویض', [
  `${sBoard()}
   ${sChip(112, 96, 96, 48, 'RAIL', 'sc-part', 11)}
   ${sMeter(96, 30, 128, '0.01 Ω', 'sc-meter', 13, '#c0392b')}
   ${sCross(250, 88, 10)}
   ${sTag(160, 176, 'بوق ممتد = اتصال‌کوتاه ریل', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(60, 96, 76, 44, 'C', 'sc-part', 10.5)}
   ${sChip(160, 96, 76, 44, 'Q', 'sc-part', 10.5)}
   ${sTrace('M60 142 H244')}
   ${sTag(160, 176, 'قطعه‌ها را یکی‌یکی جدا کن', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'Q3', 'sc-part', 11)}
   ${sPin(112, 108, 'l', 'G')}${sPin(208, 108, 'r', 'D')}${sPin(160, 92, 'u', 'S')}
   ${sTag(160, 176, 'D-S باید باز و گیت جدا باشد', SC.soft, 10)}`,
  `${sBoard()}
   <g class="sc-lift"><g class="sc-part"><rect x="112" y="92" width="96" height="52" rx="10" fill="#2b3448" stroke="${SC.edge}" stroke-width="2.4"/>
   <text x="160" y="122" text-anchor="middle" font-size="11" font-weight="800" fill="${SC.ink}">Q3</text></g></g>
   ${sHeat(200, 130, 2, .9)}
   ${sTag(160, 176, 'با هوای گرم بردار و پد را تمیز کن', SC.soft, 9.8)}`,
  `${sBoard()}
   ${sChip(112, 92, 96, 52, 'Q3 ✓', 'sc-part', 11)}
   ${sMeter(96, 30, 128, '0.42 A', 'sc-meter', 13)}
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'با منبع محدود تست کن', SC.soft, 10)}`
], ['اندازه‌گیری ریل', 'تقسیم مسیر', 'تست ماسفت', 'برداشتن قطعه', 'تعویض و تست']);

// ۳۱. تشخیص نهایی
const scDecision = () => scSVG('تصمیم نهایی: جمع‌بندی یافته‌ها، هزینه، دسترسی به قطعه، ریسک و تصمیم', [
  `${sBoard()}
   ${sChip(60, 96, 76, 44, 'OK', 'sc-part', 10.5)}
   ${sChip(160, 96, 76, 44, 'BAD', 'sc-part', 10.5)}
   ${sTick(250, 88, 10)}
   ${sTag(160, 176, 'فهرست کن چه سالم است و چه باید عوض شود', SC.soft, 9.6)}`,
  `${sBoard()}
   ${sChip(112, 96, 96, 48, 'COST', 'sc-part', 11)}
   ${sMeter(96, 30, 128, '40%', 'sc-meter', 13)}
   ${sTag(160, 176, 'هزینه‌ی تعمیر را با قیمت دستگاه بسنج', SC.soft, 9.6)}`,
  `${sBoard()}
   ${sChip(112, 96, 96, 48, 'PART?', 'sc-part', 11)}
   ${sQ(250, 88, 10)}
   ${sTag(160, 176, 'قطعه‌ی جایگزین در بازار هست؟', SC.soft, 10)}`,
  `${sBoard()}
   ${sChip(112, 96, 96, 48, 'RISK', 'sc-part', 11)}
   <g class="sc-ask"><path d="M120 150 q40 -20 80 0" fill="none" stroke="${SC.gold}" stroke-width="2.6" stroke-linecap="round"/></g>
   ${sTag(160, 176, 'تعمیر بورد آب‌خورده عمر کمتری دارد', SC.soft, 9.6)}`,
  `${sBoard()}
   ${sChip(112, 96, 96, 48, 'DECIDE ✓', 'sc-part', 10.5)}
   ${sTick(250, 84, 10)}
   ${sTag(160, 176, 'تصمیم نهایی و تست زیر بار واقعی', SC.soft, 9.8)}`
], ['جمع‌بندی یافته‌ها', 'هزینه‌ی تعمیر', 'دسترسی به قطعه', 'ریسک و کیفیت', 'تصمیم و تست']);

// جدول صحنه‌ها: هر کلید meter در داده‌ی درس‌ها به یکی از این صحنه‌ها می‌رسد
const SCENES = {
  short: scShort, fuse: scFuse, diode: scDiode, cap: scCap, sw: scSw, reg: scReg, chip: scChip,
  trace: scTrace, solder: scSolder, supply: scSupply, boot: scBoot, order: scOrder,
  usb: scUsb, backlight: scBacklight, charge: scCharge, overheat: scOverheat, osc: scOsc,
  lcd: scLcd, ethernet: scEthernet, firmware: scFirmware, nopower: scNoPower,
  coldjoint: scColdJoint, corrosion: scCorrosion, noise: scNoise, switch: scSwitch, spiflash: scSpiFlash,
  jtag: scJtag, ledstrip: scLedStrip, pump: scPump, mosfet: scMosfet, decision: scDecision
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
