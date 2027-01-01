// =====================================================================
//  scenes-art.js — کتابخانه‌ی تصویری صحنه‌ها و قطعه‌ها (SVG برداری، بدون وابستگی)
//  همه‌ی شکل‌ها در فضای ۳۲۰×۲۰۰ کشیده می‌شوند تا صحنه‌های درس و تصویر قطعه‌ها
//  از یک زبان تصویری مشترک استفاده کنند: مولتی‌متر واقعی، برد با پد و مسیر،
//  قطعه‌های SMD با پکیج واقعی‌شان (0603، SOT-23، SOD-123، تاپ‌تان و ...).
// =====================================================================

const SCA = {
  // پالت
  pcb: '#12432f', pcb2: '#0b2c1f', pcbLine: '#1c5a41', mask: '#0a2419',
  pad: '#d9b25f', pad2: '#a67f33', hole: '#0d1f18',
  body: '#1c2333', body2: '#10141f', bodyHi: '#2c3550',
  ink: '#eef4ff', soft: '#9fb2d4', dim: '#6f83a6',
  gold: '#ffd23f', ok: '#34c97a', bad: '#f2635a', blue: '#5b8cff', violet: '#a07cff',
  cu: '#e0954a', cu2: '#b06a28',
  lcd: '#bdf0c8', lcdInk: '#0d3326',
  red: '#e04a4a', black: '#1a1f2b', yellow: '#f5c542'
};

// ---------- گرادیان‌ها و فیلترهای مشترک ----------
// همه‌ی idها با پیشوند sca شروع می‌شوند تا fltSceneFor آن‌ها را یکتا کند.
const SCA_DEFS = `<defs>
  <linearGradient id="scaBg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#16213a"/><stop offset="1" stop-color="#0c1424"/>
  </linearGradient>
  <linearGradient id="scaPcb" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#155238"/><stop offset="1" stop-color="#0c3323"/>
  </linearGradient>
  <linearGradient id="scaPad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f3d27a"/><stop offset=".55" stop-color="#d2a648"/><stop offset="1" stop-color="#9c7429"/>
  </linearGradient>
  <linearGradient id="scaMetal" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f4f8ff"/><stop offset=".45" stop-color="#c4cee0"/><stop offset="1" stop-color="#8793aa"/>
  </linearGradient>
  <linearGradient id="scaDark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2a3348"/><stop offset="1" stop-color="#141a28"/>
  </linearGradient>
  <linearGradient id="scaCase" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a5670"/><stop offset=".5" stop-color="#2c3549"/><stop offset="1" stop-color="#1a2030"/>
  </linearGradient>
  <linearGradient id="scaLcd" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d3f7dc"/><stop offset="1" stop-color="#93e0b8"/>
  </linearGradient>
  <linearGradient id="scaScreen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0f2233"/><stop offset="1" stop-color="#07121d"/>
  </linearGradient>
  <radialGradient id="scaGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd23f" stop-opacity=".9"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="scaHot" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ff7a45" stop-opacity=".95"/><stop offset=".6" stop-color="#ff7a45" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a45" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="scaCool" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#5b8cff" stop-opacity=".55"/><stop offset="1" stop-color="#5b8cff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="scaBar" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#4a7dff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ffd23f"/>
  </linearGradient>
  <linearGradient id="scaFoot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b111c" stop-opacity="0"/><stop offset=".45" stop-color="#0b111c" stop-opacity=".92"/><stop offset="1" stop-color="#0b111c"/>
  </linearGradient>
  <linearGradient id="scaCap" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4b5568"/><stop offset=".5" stop-color="#2c3444"/><stop offset="1" stop-color="#1b2130"/>
  </linearGradient>
  <linearGradient id="scaTant" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2c94c"/><stop offset="1" stop-color="#c79a22"/>
  </linearGradient>
  <filter id="scaShadow" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#000" flood-opacity=".5"/>
  </filter>
  <filter id="scaBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5"/></filter>
  <filter id="scaBlurSm" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.4"/></filter>
  <pattern id="scaDots" width="14" height="14" patternUnits="userSpaceOnUse">
    <circle cx="1.4" cy="1.4" r="1" fill="#ffffff" opacity=".045"/>
  </pattern>
</defs>`;

// پس‌زمینه‌ی صحنه (تیره، در هر دو تم یکسان تا متن‌ها خوانا بمانند)
const scaBack = () => `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
  <rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaDots)"/>`;

// ---------- برد و پایه‌ها ----------
// برد سبز با حاشیه، سوراخ‌های نصب و خطوط راهنما
const scaBoard = (x = 0, y = 0, w = 320, h = 200) => `<g class="sca-board sc-board">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#scaPcb)"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#06180f" stroke-width="2" opacity=".7"/>
  <g opacity=".16" stroke="#bfe8cf" stroke-width=".6" fill="none">
    ${Array.from({ length: Math.floor(h / 26) }, (_, i) => `<path d="M${x} ${y + i * 26} H${x + w}"/>`).join('')}
    ${Array.from({ length: Math.floor(w / 34) }, (_, i) => `<path d="M${x + i * 34} ${y} V${y + h}"/>`).join('')}
  </g>
  ${[[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]].map(([cx, cy]) =>
    `<circle cx="${cx}" cy="${cy}" r="4.2" fill="url(#scaPad)" stroke="#7d5f22" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="2.1" fill="${SCA.hole}"/>`).join('')}
</g>`;

// پد مسی (SMD) با براقیت
const pad = (x, y, w = 12, h = 8) => `<rect class="sca-pad" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(2.4, h / 3)}" fill="url(#scaPad)" stroke="#7d5f22" stroke-width=".8"/>`;

// مسیر مسی: زیرِ آن خط تیره‌ی سایه و رویش خط روشن با درخشش
const trace = (d, w = 4, cls = 'sca-trace') => `<g class="${cls}">
  <path d="${d}" fill="none" stroke="#081d14" stroke-width="${w + 2.2}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="${SCA.cu}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="#ffd9a1" stroke-width="${Math.max(1, w * .32)}" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/></g>`;

// جریان متحرک روی یک مسیر: نقطه‌های نورانی که با stroke-dashoffset جابه‌جا می‌شوند
const flow = (d, cls = 'sca-flow', color = '#ffe27a') => `<path class="${cls} sc-flowpath" d="${d}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 17"/>`;

// اتصال مسیر به زمین (نماد زمین واقعی)
const gnd = (x, y) => `<g class="sca-gnd" stroke="${SCA.soft}" stroke-width="2" stroke-linecap="round" fill="none">
  <path d="M${x} ${y} v7"/><path d="M${x - 9} ${y + 7} h18"/><path d="M${x - 6} ${y + 11} h12"/><path d="M${x - 3} ${y + 15} h6"/></g>`;

// ---------- قطعه‌های SMD ----------
// مقاومت چیپی: بدنه‌ی تیره + دو سر قلع‌اندود + کد روی بدنه (مثلاً 472)
const resSMD = (cx, cy, w = 40, h = 18, code = '472', cls = '') => {
  const x = cx - w / 2, y = cy - h / 2, cap = w * .22;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 4, cy, 12, h + 2)}${pad(cx + w / 2 + 4, cy, 12, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.4" fill="url(#scaDark)" stroke="#0a0e17" stroke-width="1.2"/>
    <rect x="${x}" y="${y}" width="${cap}" height="${h}" rx="2" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x + w - cap}" y="${y}" width="${cap}" height="${h}" rx="2" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x + cap + 1}" y="${y + 1.5}" width="${w - 2 * cap - 2}" height="${h - 3}" rx="1.5" fill="#fff" opacity=".05"/>
    <text x="${cx}" y="${cy + h * .22}" text-anchor="middle" font-size="${Math.min(9.5, h * .52)}" font-weight="800" fill="#e9eefb" direction="ltr" style="unicode-bidi:isolate">${code}</text>
  </g>`;
};

// خازن MLCC (سرامیکی): بدنه‌ی قهوه‌ای/نخودی + دو سر نقره‌ای
const capSMD = (cx, cy, w = 26, h = 16, cls = '') => {
  const x = cx - w / 2, y = cy - h / 2, cap = w * .26;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 4, cy, 12, h + 2)}${pad(cx + w / 2 + 4, cy, 12, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#c9a37a" stroke="#7a5a36" stroke-width="1.1"/>
    <rect x="${x}" y="${y}" width="${cap}" height="${h}" rx="1.8" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x + w - cap}" y="${y}" width="${cap}" height="${h}" rx="1.8" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x + cap}" y="${y + 1}" width="${w - 2 * cap}" height="${h * .3}" rx="1" fill="#fff" opacity=".22"/>
  </g>`;
};

// خازن تانتالی (زرد، نوار مثبت) — Case A/B/C
const tantSMD = (cx, cy, w = 34, h = 22, cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 4, cy, 13, h + 2)}${pad(cx + w / 2 + 4, cy, 13, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#scaTant)" stroke="#8a6a12" stroke-width="1.2"/>
    <rect x="${x + w - w * .26}" y="${y}" width="${w * .26}" height="${h}" rx="2.5" fill="url(#scaMetal)" stroke="#7a8394" stroke-width=".7"/>
    <rect x="${x}" y="${y}" width="${w * .2}" height="${h}" rx="2.5" fill="url(#scaMetal)" stroke="#7a8394" stroke-width=".7"/>
    <rect x="${x + w * .24}" y="${y + 2}" width="3.2" height="${h - 4}" fill="#7a5a10" opacity=".8"/>
    <text x="${cx - 2}" y="${cy + 3}" text-anchor="middle" font-size="${Math.min(8, h * .36)}" font-weight="800" fill="#5a4208">10µF</text>
  </g>`;
};

// خازن الکترولیتی (استوانه‌ای): بدنه + درب براق + علامت منفی + دو پایه
const elecCap = (cx, cy, r = 22, cls = '') => `<g class="sca-part ${cls}">
  <rect x="${cx - r * .55}" y="${cy}" width="${r * .4}" height="${r + 10}" rx="2" fill="#9aa7b2"/>
  <rect x="${cx + r * .15}" y="${cy}" width="${r * .4}" height="${r + 10}" rx="2" fill="#9aa7b2"/>
  <rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="${r * .22}" fill="url(#scaCap)" stroke="#0e131d" stroke-width="1.4"/>
  <ellipse cx="${cx}" cy="${cy - r}" rx="${r}" ry="${r * .34}" fill="#5d687e" stroke="#0e131d" stroke-width="1.2"/>
  <path d="M${cx - r * .55} ${cy - r + 1} q${r * .55} -${r * .22} ${r * 1.1} 0" fill="none" stroke="#c9d3e6" stroke-width="1.6" opacity=".7"/>
  <path d="M${cx + r * .2} ${cy - r * .55} v${r * .55} M${cx + r * .2 - 5} ${cy - r * .55} h10" stroke="#e8eefc" stroke-width="1.8" stroke-linecap="round"/>
</g>`;

// سلف SMD: بدنه‌ی تیره + دو سر + حلقه‌های ظریف
const indSMD = (cx, cy, w = 40, h = 20, code = '4R7', cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 4, cy, 12, h + 2)}${pad(cx + w / 2 + 4, cy, 12, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#scaDark)" stroke="#0a0e17" stroke-width="1.2"/>
    <rect x="${x}" y="${y}" width="${w * .18}" height="${h}" rx="2" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x + w * .82}" y="${y}" width="${w * .18}" height="${h}" rx="2" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <text x="${cx}" y="${cy + 3.4}" text-anchor="middle" font-size="${Math.min(9, h * .46)}" font-weight="800" fill="#e9eefb" direction="ltr" style="unicode-bidi:isolate">${code}</text>
  </g>`;
};

// دیود SMD (SOD-123/SMA): بدنه‌ی مشکی + نوار کاتد + نشانه‌ی آند/کاتد
const diodeSMD = (cx, cy, w = 34, h = 18, cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 5, cy, 13, h + 2)}${pad(cx + w / 2 + 5, cy, 13, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.6" fill="#232a3a" stroke="#0a0e17" stroke-width="1.2"/>
    <rect x="${x + w - w * .22}" y="${y}" width="${w * .22}" height="${h}" rx="2" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x + w * .72}" y="${y + 1}" width="2.6" height="${h - 2}" fill="${SCA.gold}" opacity=".9"/>
    <path d="M${x + w * .28} ${cy - h * .2} l${w * .16} ${h * .2} l-${w * .16} ${h * .2} z" fill="#e9eefb" opacity=".75"/>
    <path d="M${x + w * .44} ${cy - h * .2} v${h * .4}" stroke="#e9eefb" stroke-width="1.6" opacity=".75"/>
  </g>`;
};

// LED SMD: بدنه‌ی سفید + نقطه‌ی رنگی + نوار کاتد
const ledSMD = (cx, cy, w = 26, h = 18, color = '#ffd23f', cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 4, cy, 12, h + 2)}${pad(cx + w / 2 + 4, cy, 12, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.6" fill="#e8e2cf" stroke="#7a745f" stroke-width="1.1"/>
    <circle cx="${cx - w * .12}" cy="${cy}" r="${h * .3}" fill="${color}" opacity=".9"/>
    <rect x="${x + w - w * .2}" y="${y}" width="${w * .2}" height="${h}" rx="1.8" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x}" y="${y}" width="${w * .16}" height="${h}" rx="1.8" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
  </g>`;
};

// LED شیشه‌ای (THT): لنز گرد + پایه‌ها + هاله‌ی نور
const ledTHT = (cx, cy, r = 13, color = '#ff5b4a', cls = '', glow = true) => `<g class="sca-part ${cls}">
  ${glow ? `<circle class="sca-ledglow" cx="${cx}" cy="${cy}" r="${r * 2.6}" fill="${color}" opacity=".28" filter="url(#scaBlur)"/>` : ''}
  <path d="M${cx - r * .45} ${cy + r * .8} v${r * 1.3} M${cx + r * .45} ${cy + r * .8} v${r * .85}" stroke="#c3ccdd" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M${cx - r} ${cy} a${r} ${r} 0 1 1 ${r * 2} 0 v${r * .45} q0 ${r * .55} -${r} ${r * .55} q-${r} 0 -${r} -${r * .55} z" fill="${color}" opacity=".85" stroke="#0b111c" stroke-width="1.2"/>
  <ellipse cx="${cx - r * .3}" cy="${cy - r * .35}" rx="${r * .32}" ry="${r * .22}" fill="#fff" opacity=".6"/>
</g>`;

// ماسفت/ترانزیستور SOT-23 (سه پایه: ۱ و ۲ پایین، ۳ بالا) با پایه‌های اسم‌دار
const sot23 = (cx, cy, label = 'Q1', pins = ['G', 'S', 'D'], cls = '') => {
  const w = 34, h = 22, x = cx - w / 2, y = cy - h / 2;
  const names = pins.length === 3 ? pins : ['B', 'E', 'C'];
  return `<g class="sca-part ${cls}">
    ${pad(x + 7, y - 9, 9, 9)}${pad(x + w - 7, y - 9, 9, 9)}${pad(cx, y + h + 9, 9, 9)}
    <path d="M${x - 4} ${y + h} v-9 h${w + 8} v9" fill="none" stroke="#8a94a8" stroke-width="3" stroke-linejoin="round" opacity=".55"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#1a2030" stroke="#05080f" stroke-width="1.3"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2" fill="none" stroke="#fff" stroke-width=".8" opacity=".08"/>
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#e9eefb" direction="ltr" style="unicode-bidi:isolate">${label}</text>
    <text x="${x + 5}" y="${y - 11}" text-anchor="middle" font-size="8" font-weight="800" fill="${SCA.gold}" direction="ltr">${names[0]}</text>
    <text x="${x + w - 5}" y="${y - 11}" text-anchor="middle" font-size="8" font-weight="800" fill="${SCA.gold}" direction="ltr">${names[1]}</text>
    <text x="${cx}" y="${y + h + 21}" text-anchor="middle" font-size="8" font-weight="800" fill="${SCA.gold}" direction="ltr">${names[2]}</text>
  </g>`;
};

// رگولاتور SOT-223 (سه پایه‌ی کوچک یک‌طرف، تب بزرگ طرف دیگر)
const sot223 = (cx, cy, label = 'AMS1117', cls = '') => {
  const w = 46, h = 30, x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    ${[x + 9, cx, x + w - 9].map(px => pad(px, y - 9, 9, 10)).join('')}
    ${pad(cx, y + h + 9, 30, 14)}
    <path d="M${x + 4} ${y + h + 4} h${w - 8} v6 h-${w - 8} z" fill="#8a94a8" opacity=".5"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#1a2030" stroke="#05080f" stroke-width="1.3"/>
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#e9eefb" direction="ltr" style="unicode-bidi:isolate">${label}</text>
  </g>`;
};

// آی‌سی: بدنه + پایه‌ها در دو طرف + نقطه‌ی پایه ۱
const icChip = (cx, cy, w = 90, h = 46, label = 'U1', n = 5, cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  const pins = Array.from({ length: n }, (_, i) => x + 14 + i * ((w - 28) / Math.max(1, n - 1)));
  return `<g class="sca-part ${cls}">
    ${pins.map(px => `<rect x="${px - 2.5}" y="${y - 9}" width="5" height="9" rx="1.4" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".6"/>
      <rect x="${px - 2.5}" y="${y + h}" width="5" height="9" rx="1.4" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".6"/>
      ${pad(px, y - 11, 8, 4)}${pad(px, y + h + 11, 8, 4)}`).join('')}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#1a2030" stroke="#05080f" stroke-width="1.4"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2.5" fill="none" stroke="#fff" stroke-width=".9" opacity=".07"/>
    <circle cx="${x + 9}" cy="${y + 9}" r="2.4" fill="#8b98b4"/>
    <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#e9eefb" direction="ltr" style="unicode-bidi:isolate">${label}</text>
  </g>`;
};

// کریستال SMD (پکیج فلزی بیضی‌گوشه) با دو پد
const crystalSMD = (cx, cy, w = 46, h = 26, label = '16MHz', cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 5, cy, 13, h + 2)}${pad(cx + w / 2 + 5, cy, 13, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * .32}" fill="url(#scaMetal)" stroke="#5d687e" stroke-width="1.3"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="${h * .26}" fill="none" stroke="#fff" stroke-width="1" opacity=".45"/>
    <text x="${cx}" y="${cy + 3.6}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#2a3348" direction="ltr" style="unicode-bidi:isolate">${label}</text>
  </g>`;
};

// فیوز SMD (1206/0603): بدنه‌ی سفید + دو سر فلزی + سیم داخلی
const fuseSMD = (cx, cy, w = 50, h = 22, label = '2A', cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    ${pad(cx - w / 2 - 4, cy, 12, h + 2)}${pad(cx + w / 2 + 4, cy, 12, h + 2)}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.6" fill="#e7ecf7" stroke="#6f7a90" stroke-width="1.2"/>
    <rect x="${x}" y="${y}" width="${w * .2}" height="${h}" rx="2" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <rect x="${x + w * .8}" y="${y}" width="${w * .2}" height="${h}" rx="2" fill="url(#scaMetal)" stroke="#6f7a90" stroke-width=".7"/>
    <path d="M${x + w * .2} ${cy} h${w * .6}" stroke="#8f9bb1" stroke-width="1.6" stroke-dasharray="2 2"/>
    <text x="${cx}" y="${cy - h * .14}" text-anchor="middle" font-size="${Math.min(8, h * .4)}" font-weight="800" fill="#2a3348" direction="ltr" style="unicode-bidi:isolate">${label}</text>
  </g>`;
};

// فیوز شیشه‌ای محوری (5x20)
const fuseGlass = (cx, cy, w = 70, h = 22, cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    <rect x="${x}" y="${y}" width="${w * .2}" height="${h}" rx="3" fill="url(#scaMetal)" stroke="#5d687e" stroke-width="1.1"/>
    <rect x="${x + w * .8}" y="${y}" width="${w * .2}" height="${h}" rx="3" fill="url(#scaMetal)" stroke="#5d687e" stroke-width="1.1"/>
    <rect x="${x + w * .17}" y="${y + 2}" width="${w * .66}" height="${h - 4}" rx="3" fill="#d7e8ff" opacity=".22" stroke="#9fb6d6" stroke-width="1"/>
    <path d="M${x + w * .2} ${cy} h${w * .6}" stroke="#c3ccdd" stroke-width="1.8"/>
  </g>`;
};

// کانکتور USB-C (قاب فلزی بیضی + زبانه‌ی داخلی)
const usbc = (cx, cy, w = 46, h = 22, cls = '') => {
  // حداقل اندازه: فراخوانی‌هایی مثل usbc(40, 80, 1) اندازه را ۱ پیکسل می‌دادند و
  // width="${w - 8}" منفی (‑۷) می‌شد و مرورگر SVG را نامعتبر می‌دانست
  if (!(w > 0)) w = 46;
  if (!(h > 0)) h = 22;
  if (w < 24) w = 24;
  if (h < 12) h = 12;
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#scaMetal)" stroke="#5d687e" stroke-width="1.3"/>
    <rect x="${x + 4}" y="${y + h * .28}" width="${w - 8}" height="${h * .44}" rx="${h * .2}" fill="#0d1420"/>
    <rect x="${cx - 3}" y="${y + h * .34}" width="6" height="${h * .32}" rx="1.4" fill="#c9a54e"/>
  </g>`;
};

// کانکتور RJ45 (جک شبکه با ۸ پین طلایی و دو LED)
const rj45 = (cx, cy, w = 54, h = 40, cls = '') => {
  const x = cx - w / 2, y = cy - h / 2;
  return `<g class="sca-part ${cls}">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#c9cfdc" stroke="#5d687e" stroke-width="1.4"/>
    <rect x="${x + 6}" y="${y + 8}" width="${w - 12}" height="${h - 14}" rx="2" fill="#121826"/>
    ${Array.from({ length: 8 }, (_, i) => `<rect x="${x + 9 + i * ((w - 18) / 8)}" y="${y + 10}" width="2.6" height="7" fill="${SCA.gold}"/>`).join('')}
    <rect x="${x + 4}" y="${y - 4}" width="8" height="6" rx="1.5" fill="#8fd6a0" class="sca-linkled"/>
    <rect x="${x + 16}" y="${y - 4}" width="8" height="6" rx="1.5" fill="#f5c542" class="sca-actled"/>
  </g>`;
};

// کابل FPC (نوار نارنجی با خطوط رسانا)
const fpc = (x1, y1, x2, y2, n = 6, cls = '') => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w = 14;
  const P = (t, s) => `${(x1 + dx * t + nx * s).toFixed(1)} ${(y1 + dy * t + ny * s).toFixed(1)}`;
  return `<g class="sca-part ${cls}">
    <path d="M${P(0, -w)} L${P(1, -w)} L${P(1, w)} L${P(0, w)} Z" fill="#d98a3a" stroke="#8a5218" stroke-width="1"/>
    ${Array.from({ length: n }, (_, i) => { const s = -w + 3 + i * ((2 * w - 6) / (n - 1)); return `<path d="M${P(.04, s)} L${P(.96, s)}" stroke="#ffd9a1" stroke-width="1.1" opacity=".8"/>`; }).join('')}
    <path d="M${P(0, -w)} L${P(0, w)}" stroke="#f0c060" stroke-width="2.6"/>
    <path d="M${P(1, -w)} L${P(1, w)}" stroke="#f0c060" stroke-width="2.6"/>
  </g>`;
};

// دکمه/سوئیچ تاکتیلی SMD (بدنه‌ی مربعی + کلاهک + دو پا)
const tactSwitch = (cx, cy, s = 22, cls = '') => `<g class="sca-part ${cls}">
  ${pad(cx - s * .5, cy + s * .62, 10, 8)}${pad(cx + s * .5, cy + s * .62, 10, 8)}
  <rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="3" fill="#c9cfdc" stroke="#5d687e" stroke-width="1.3"/>
  <circle cx="${cx}" cy="${cy - 1}" r="${s * .28}" fill="#1a2030" stroke="#5d687e" stroke-width="1.2"/>
  <circle cx="${cx - s * .1}" cy="${cy - s * .12}" r="${s * .07}" fill="#fff" opacity=".35"/>
</g>`;

// کویل/سلف بزرگ (حلقه‌های مسی)
const coilBig = (cx, cy, r = 18, cls = '') => `<g class="sca-part ${cls}">
  ${[0, 1, 2, 3].map(i => `<ellipse cx="${cx}" cy="${cy - r + i * r * .5}" rx="${r}" ry="${r * .26}" fill="none" stroke="${SCA.cu}" stroke-width="3.2"/>`).join('')}
  <path d="M${cx - r} ${cy + r * .5} v${r * .5} M${cx + r} ${cy + r * .5} v${r * .5}" stroke="${SCA.cu}" stroke-width="3.2" stroke-linecap="round"/>
</g>`;

// ---------- ابزارها ----------
// مولتی‌متر واقعی: بدنه‌ی زرد، نمایشگر LCD، کلید چرخشی با حالت‌ها، سوکت‌های COM و VΩ، دو سیم با نوک قرمز و مشکی.
// opts: {x,y,w,h, reading, mode, beep, hold, cls, probes:[{x,y,color}]}
// mode یکی از: 'V' | 'mV' | 'Ω' | 'beep' | 'diode' | 'A' | '°C' | 'Hz' | 'OFF'
const mm = (o = {}) => {
  const x = o.x ?? 8, y = o.y ?? 18, w = o.w ?? 92, h = o.h ?? 130;
  const reading = o.reading ?? '12.0 V';
  const mode = o.mode ?? 'V';
  const c = o.cls || '';
  const beep = !!o.beep;
  // چیدمان داخلی نسبت به w,h تا در هر اندازه‌ای درست بنشیند
  const sw = w * .74, sh = h * .3, sx = x + (w - sw) / 2, sy = y + h * .085;
  const dx = x + w * .1, dy = sy + sh + h * .035, dw = w * .8, dh = h * .2;
  const kx = x + w / 2, ky = dy + dh + h * .2, kr = w * .3;
  const j1 = [x + w * .27, y + h - h * .06], j2 = [x + w * .73, y + h - h * .06];
  // زاویه‌ی کلید چرخشی برای هر حالت
  const ang = { OFF: -90, V: -20, mV: 20, Ω: 60, beep: 95, diode: 130, A: 165, '°C': -55, Hz: 0 }[mode] ?? -20;
  const rad = ang * Math.PI / 180, px = kx + Math.cos(rad) * kr * .66, py = ky + Math.sin(rad) * kr * .66;
  const modes = ['OFF', 'V', 'mV', 'Ω', 'beep', 'diode', 'A'];
  const mlabel = { OFF: 'OFF', V: 'V⎓', mV: 'mV', Ω: 'Ω', beep: ')))', diode: '▷|', A: 'A' };
  return `<g class="sca-mm sc-meter ${c}">
    <rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" rx="12" fill="#000" opacity=".35" filter="url(#scaBlurSm)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#2c3549" stroke="#0c111c" stroke-width="1.6"/>
    <path d="M${x + 8} ${y + 6} h${w - 16} a8 8 0 0 1 8 8 v${h * .2} h-${w - 32} v-${h * .2} a8 8 0 0 1 8 -8 z" fill="${SCA.yellow}" opacity=".95"/>
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="5" fill="#8a6a12" stroke="#0c111c" stroke-width="1.4"/>
    <rect x="${sx + 3}" y="${sy + 3}" width="${sw - 6}" height="${sh - 6}" rx="3" fill="url(#scaLcd)"/>
    <text class="sca-read" x="${sx + sw / 2}" y="${sy + sh * .68}" text-anchor="middle" font-size="${Math.min(sh * .62, 17)}" font-weight="800" fill="${SCA.lcdInk}" direction="ltr" style="unicode-bidi:isolate">${reading}</text>
    ${beep ? `<g class="sca-beep"><circle cx="${sx + sw - 9}" cy="${sy + sh - 8}" r="3" fill="${SCA.ok}"/>
      <path d="M${sx + sw - 9} ${sy + sh - 14} q3 3 0 6 M${sx + sw - 13} ${sy + sh - 16} q5 5 0 10" fill="none" stroke="${SCA.ok}" stroke-width="1.6" stroke-linecap="round"/></g>` : ''}
    <text x="${x + w / 2}" y="${y + h * .05}" text-anchor="middle" font-size="${Math.min(9, w * .1)}" font-weight="800" fill="#1b1f2a" direction="ltr">DIGITAL MULTIMETER</text>
    <rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" rx="6" fill="#1b2232" stroke="#0c111c" stroke-width="1.3"/>
    <circle cx="${kx}" cy="${ky}" r="${kr}" fill="#151b28" stroke="#0c111c" stroke-width="1.6"/>
    <circle cx="${kx}" cy="${ky}" r="${kr * .78}" fill="#232c40" stroke="#3a4660" stroke-width="1"/>
    ${modes.map((m, i) => { const a = ({ OFF: -90, V: -20, mV: 20, Ω: 60, beep: 95, diode: 130, A: 165 }[m]) * Math.PI / 180;
      const lx = kx + Math.cos(a) * kr * 1.14, ly = ky + Math.sin(a) * kr * 1.14;
      return `<text x="${lx}" y="${ly + 2.6}" text-anchor="middle" font-size="${Math.max(5.4, w * .062)}" font-weight="800" fill="${m === mode ? SCA.gold : SCA.dim}" direction="ltr">${mlabel[m]}</text>`; }).join('')}
    <path d="M${kx} ${ky} L${px} ${py}" stroke="${SCA.yellow}" stroke-width="${Math.max(2.6, w * .045)}" stroke-linecap="round"/>
    <circle cx="${kx}" cy="${ky}" r="${kr * .3}" fill="${SCA.yellow}" stroke="#8a6a12" stroke-width="1"/>
    <circle cx="${j1[0]}" cy="${j1[1]}" r="${w * .085}" fill="#0b111c" stroke="${SCA.red}" stroke-width="1.6"/>
    <circle cx="${j2[0]}" cy="${j2[1]}" r="${w * .085}" fill="#0b111c" stroke="#c3ccdd" stroke-width="1.6"/>
    <text x="${j1[0]}" y="${j1[1] + w * .17}" text-anchor="middle" font-size="${Math.max(5.6, w * .07)}" font-weight="800" fill="${SCA.red}" direction="ltr">VΩ</text>
    <text x="${j2[0]}" y="${j2[1] + w * .17}" text-anchor="middle" font-size="${Math.max(5.6, w * .07)}" font-weight="800" fill="#c3ccdd" direction="ltr">COM</text>
  </g>`;
};

// نوک سیم مولتی‌متر: دسته‌ی رنگی + میله‌ی فلزی + نوک تیز
const probe = (x1, y1, x2, y2, color = '#e04a4a', cls = 'sca-probe') => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
  const mx = x1 + (x2 - x1) * .62, my = y1 + (y2 - y1) * .62;
  return `<g class="${cls} sc-probe">
    <path d="M${x1} ${y1} L${mx} ${my}" stroke="${color}" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M${mx} ${my} L${x2} ${y2}" stroke="#d8dfec" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M${x2} ${y2} l${Math.cos(a) * 3} ${Math.sin(a) * 3}" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="${x2}" cy="${y2}" r="2.2" fill="${SCA.gold}"/>
  </g>`;
};

// سیم منحنی از سوکت مولتی‌متر تا نوک (لید)
const lead = (d, color = '#e04a4a') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`;

// داغی/گرما: هاله‌ی نارنجی + موج‌های گرما + دماسنج
const heat = (x, y, s = 1, cls = 'sca-heat') => `<g class="${cls}">
  <circle cx="${x}" cy="${y}" r="${26 * s}" fill="url(#scaHot)" class="sca-hotspot"/>
  ${[0, 1, 2].map(i => `<path d="M${x - 8 * s + i * 8 * s} ${y - 6 * s} q-4 ${-7 * s} 0 ${-13 * s} q4 ${-6 * s} 0 ${-12 * s}" fill="none" stroke="#ff8a4c" stroke-width="${2.2 * s}" stroke-linecap="round" class="sca-heatwave" style="animation-delay:${i * .25}s"/>`).join('')}
</g>`;

// دماسنج کوچک با مقدار
const thermo = (x, y, t = '71°C', cls = 'sca-thermo') => `<g class="${cls}">
  <rect x="${x}" y="${y}" width="8" height="26" rx="4" fill="#e8eefc" stroke="#0c111c" stroke-width="1.2"/>
  <circle cx="${x + 4}" cy="${y + 30}" r="6" fill="#e04a4a" stroke="#0c111c" stroke-width="1.2"/>
  <rect x="${x + 2}" y="${y + 8}" width="4" height="22" rx="2" fill="#e04a4a"/>
  <text x="${x + 12}" y="${y + 14}" font-size="10" font-weight="800" fill="#ffb08a" direction="ltr">${t}</text>
</g>`;

// هویه (پنس لحیم‌کاری) با نوک داغ و قلع
const iron = (x, y, ang = 0, cls = 'sca-iron') => `<g class="${cls}" transform="rotate(${ang} ${x} ${y})">
  <rect x="${x}" y="${y}" width="10" height="52" rx="4" fill="#2c3549" stroke="#0c111c" stroke-width="1.3"/>
  <rect x="${x + 2.5}" y="${y - 12}" width="5" height="16" rx="2" fill="url(#scaMetal)" stroke="#5d687e" stroke-width=".9"/>
  <path d="M${x + 3} ${y - 12} l2 -7 l2 7 z" fill="#ffb46a"/>
  <circle cx="${x + 5}" cy="${y - 20}" r="6" fill="url(#scaGlow)" opacity=".9" class="sca-ironhot"/>
  <circle cx="${x + 4}" cy="${y + 16}" r="2.6" fill="${SCA.ok}"/>
</g>`;

// قطره‌ی قلع/لحیم (نقره‌ای براق)
const solderBlob = (x, y, r = 7, cls = 'sca-blob') => `<g class="${cls}">
  <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="url(#scaMetal)" stroke="#5d687e" stroke-width="1"/>
  <ellipse cx="${x - r * .3}" cy="${y - r * .25}" rx="${r * .35}" ry="${r * .2}" fill="#fff" opacity=".7"/>
</g>`;

// ترک/شکاف (خط زیگزاگ قرمز)
const crack = (x, y, s = 1, cls = 'sca-crack') => `<path class="${cls}" d="M${x} ${y} l${6 * s} ${5 * s} l-${4 * s} ${5 * s} l${7 * s} ${5 * s} l-${3 * s} ${5 * s}" fill="none" stroke="${SCA.bad}" stroke-width="${2.2 * s}" stroke-linecap="round"/>`;

// دود (برای سوختن)
const smoke = (x, y, cls = 'sca-smoke') => `<g class="${cls}">
  ${[0, 1, 2].map(i => `<circle cx="${x + i * 7}" cy="${y}" r="${5 + i * 1.4}" fill="#aab4c8" opacity=".35" style="animation-delay:${i * .3}s"/>`).join('')}
</g>`;

// جرقه
const spark = (x, y, cls = 'sca-spark') => `<path class="${cls}" d="M${x} ${y} l-6 9 l7 -4 l-4 10 l9 -12 l-6 2 z" fill="${SCA.gold}" stroke="#fff3b0" stroke-width=".8"/>`;

// برچسب متنی با پس‌زمینه‌ی تیره‌ی نیمه‌شفاف (خوانا روی هر چیزی)
const tag = (x, y, text, color = SCA.ink, o = {}) => {
  const fs = o.fs || 9.6, padX = o.padX ?? 5, padY = o.padY ?? 2.6, anchor = o.anchor || 'middle';
  const n = String(text).length, w = o.w || Math.min(300, n * fs * .56 + padX * 2), h = fs + padY * 2 + 1.5;
  const bx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return `<g class="sca-tag">
    <rect x="${bx}" y="${y - h + padY + 1}" width="${w}" height="${h}" rx="${h / 2}" fill="#0a1220" opacity=".82" stroke="${color}" stroke-width=".8" stroke-opacity=".45"/>
    <text x="${bx + w / 2}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${color}">${text}</text>
  </g>`;
};

// نشان تیک/ضربدر/علامت سؤال
const tick = (x, y, r = 9, color = SCA.ok, cls = 'sca-tick') => `<g class="${cls}">
  <circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#0a1220" stroke-width="1.4"/>
  <path d="M${x - r * .45} ${y + r * .02} l${r * .34} ${r * .4} l${r * .58} -${r * .8}" fill="none" stroke="#fff" stroke-width="${r * .26}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const cross = (x, y, r = 9, color = SCA.bad, cls = 'sca-cross') => `<g class="${cls}">
  <circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#0a1220" stroke-width="1.4"/>
  <path d="M${x - r * .38} ${y - r * .38} l${r * .76} ${r * .76} M${x + r * .38} ${y - r * .38} l-${r * .76} ${r * .76}" stroke="#fff" stroke-width="${r * .26}" stroke-linecap="round"/></g>`;
const ask = (x, y, r = 9, cls = 'sca-ask') => `<g class="${cls}">
  <circle cx="${x}" cy="${y}" r="${r}" fill="${SCA.violet}" stroke="#0a1220" stroke-width="1.4"/>
  <text x="${x}" y="${y + r * .38}" text-anchor="middle" font-size="${r * 1.25}" font-weight="800" fill="#fff">?</text></g>`;

// پیکان با سر مثلثی
const arrow = (x1, y1, x2, y2, color = SCA.soft, w = 2.2, cls = 'sca-arrow') => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 6.5;
  const p = t => `${(x2 - L * Math.cos(a + t)).toFixed(1)},${(y2 - L * Math.sin(a + t)).toFixed(1)}`;
  return `<g class="${cls}"><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>
    <path d="M${p(.5)} L${x2} ${y2} L${p(-.5)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
};

// پیکان خمیده برای چرخش/تکرار
const spin = (x, y, r = 12, color = SCA.gold, cls = 'sca-spin') => `<g class="${cls}">
  <path d="M${x - r} ${y} a${r} ${r} 0 1 1 ${r * .5} ${r * .86}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M${x + r * .5} ${y + r * .86} l-5.6 -1.6 M${x + r * .5} ${y + r * .86} l1.6 -5.6" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/></g>`;

// ترمینال/نقطه‌ی تست (دایره‌ی مسی با حلقه)
const testPoint = (x, y, r = 5, cls = '') => `<g class="${cls}">
  <circle cx="${x}" cy="${y}" r="${r}" fill="url(#scaPad)" stroke="#7d5f22" stroke-width="1"/>
  <circle cx="${x}" cy="${y}" r="${r * .38}" fill="${SCA.hole}"/></g>`;

// باتری (قلمی/لی‌پو): بدنه‌ی سبز/آبی + قطب + نوار شارژ
const battery = (cx, cy, w = 70, h = 26, fill = 3, cls = 'sca-batt') => {
  const x = cx - w / 2, y = cy - h / 2, cw = (w - 14) / 4;
  return `<g class="${cls}">
    <rect x="${x + w - 6}" y="${cy - h * .22}" width="6" height="${h * .44}" rx="2" fill="url(#scaMetal)" stroke="#5d687e" stroke-width="1"/>
    <rect x="${x}" y="${y}" width="${w - 6}" height="${h}" rx="4" fill="#22304a" stroke="#0c111c" stroke-width="1.4"/>
    ${[0, 1, 2, 3].map(i => `<rect class="sca-battcell" x="${x + 5 + i * cw}" y="${y + 5}" width="${cw - 3}" height="${h - 10}" rx="2" fill="${i < fill ? SCA.ok : '#33415e'}" style="animation-delay:${i * .2}s"/>`).join('')}
  </g>`;
};

// قاب تراشه‌ی قفل‌شده (برای قفل خواندن، نوشتن فلش)
const lock = (x, y, s = 1, open = false, cls = 'sca-lock') => `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})">
  <path d="M-7 -2 v-5 a7 7 0 0 1 14 0 v${open ? -2 : 5}" fill="none" stroke="${open ? SCA.ok : SCA.bad}" stroke-width="3" stroke-linecap="round"/>
  <rect x="-10" y="-2" width="20" height="15" rx="3" fill="${open ? SCA.ok : SCA.bad}"/>
  <circle cx="0" cy="5" r="2.4" fill="#fff"/></g>`;

// پیکره‌ی برد برای درس‌های تصمیم/ترتیب: کارت با آیکن
const card = (x, y, w, h, label, color = SCA.soft, fs = 9.5, cls = '') => `<g class="${cls}">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#152036" stroke="${color}" stroke-width="1.1" stroke-opacity=".7"/>
  <text x="${x + w / 2}" y="${y + h / 2 + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${color}">${label}</text></g>`;

// نمایشگر/کنسول (برای لاگ بوت و فریمور)
const consoleBox = (x, y, w, h, lines, cls = 'sca-console') => `<g class="${cls}">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#07101c" stroke="#25395a" stroke-width="1.4"/>
  <circle cx="${x + 10}" cy="${y + 9}" r="3" fill="#f2635a"/><circle cx="${x + 20}" cy="${y + 9}" r="3" fill="#f5c542"/><circle cx="${x + 30}" cy="${y + 9}" r="3" fill="#34c97a"/>
  ${lines.map((l, i) => `<text x="${x + 8}" y="${y + 26 + i * 13}" font-size="8.4" font-weight="700" fill="${l[1] || '#bcd0f0'}" direction="ltr" style="unicode-bidi:isolate">${l[0]}</text>`).join('')}
</g>`;


// برچسب فارسی: اندازه‌ی کادر از روی متن واقعی (tspan) حساب می‌شود تا متن همیشه
// داخل قرص بماند و در RTL راست‌چین دیده شود.
const ptag = (x, y, text, color = SCA.ink, o = {}) => {
  const fs = o.fs || 9.6, padX = o.padX ?? 6, padY = o.padY ?? 2.6;
  const h = fs + padY * 2 + 1.5;
  // عرض کادر از طول متن و از مرکز تا لبه‌ی بوم (۳۲۰) کمتر نباشد؛ وگرنه برچسب بلند از بوم بیرون
  // می‌زند و x منفی می‌شود (SVG ویژگی width منفی را نامعتبر می‌داند: «-7»).
  const maxW = Math.max(40, 2 * Math.min(x, 320 - x) - 2);
  const w = Math.max(20, Math.min(o.w || Math.min(300, String(text).length * fs * .60 + padX * 2 + 6), maxW));
  const bx = Math.min(320 - w - 1, Math.max(1, x - w / 2));
  return `<g class="sca-tag">
    <rect x="${bx}" y="${y - h + padY + 1}" width="${w}" height="${h}" rx="${h / 2}" fill="#0a1220" opacity=".82" stroke="${color}" stroke-width=".8" stroke-opacity=".45"/>
    <text x="${bx + w / 2}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${color}" direction="rtl" style="unicode-bidi:plaintext"><tspan class="sca-tagt" x="${bx + w / 2}">${text}</tspan></text>
  </g>`;
};

// ---------- اسیلوسکوپ ----------
// اسیلوسکوپ دیجیتال: صفحه‌ی شبکه‌دار + شکل موج + دو پیچ (V/div و s/div) + سوکت BNC
const scope = (o = {}) => {
  const x = o.x ?? 8, y = o.y ?? 16, w = o.w ?? 176, h = o.h ?? 120;
  const c = o.cls || '', wave = o.wave || '', divs = o.divs || '';
  const sx = x + w * .07, sy = y + h * .1, sw = w * .62, sh = h * .56;
  return `<g class="sca-scope ${c}">
    <rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" rx="12" fill="#000" opacity=".35" filter="url(#scaBlurSm)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#2c3549" stroke="#0c111c" stroke-width="1.6"/>
    <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h * .16}" rx="5" fill="#1b2232" stroke="#0c111c" stroke-width="1.2"/>
    <text x="${x + w / 2}" y="${y + h * .125}" text-anchor="middle" font-size="${Math.max(5, w * .036)}" font-weight="800" fill="${SCA.gold}" direction="ltr">DIGITAL OSCILLOSCOPE</text>
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="4" fill="url(#scaScreen)" stroke="#0a1626" stroke-width="1.6"/>
    <g class="sca-scgrid" stroke="#2a4a6a" stroke-width=".5" opacity=".85">
      ${[1, 2, 3, 4].map(i => `<path d="M${sx + sw * i / 5} ${sy} v${sh}"/><path d="M${sx} ${sy + sh * i / 4} h${sw}"/>`).join('')}
    </g>
    <path d="M${sx} ${sy + sh / 2} h${sw}" stroke="#3a6a9a" stroke-width=".8"/>
    ${wave}
    ${divs}
    <g class="sca-sknob">
      <circle cx="${x + w * .82}" cy="${y + h * .42}" r="${w * .075}" fill="#151b28" stroke="#4a5670" stroke-width="1.2"/>
      <path d="M${x + w * .82} ${y + h * .42} l0 -${w * .05}" stroke="${SCA.gold}" stroke-width="2" stroke-linecap="round"/>
      <text x="${x + w * .82}" y="${y + h * .57}" text-anchor="middle" font-size="${Math.max(5, w * .032)}" font-weight="800" fill="${SCA.dim}" direction="ltr">V/div</text>
    </g>
    <g class="sca-sknob">
      <circle cx="${x + w * .82}" cy="${y + h * .72}" r="${w * .075}" fill="#151b28" stroke="#4a5670" stroke-width="1.2"/>
      <path d="M${x + w * .82} ${y + h * .72} l${w * .04} -${w * .03}" stroke="${SCA.gold}" stroke-width="2" stroke-linecap="round"/>
      <text x="${x + w * .82}" y="${y + h * .87}" text-anchor="middle" font-size="${Math.max(5, w * .032)}" font-weight="800" fill="${SCA.dim}" direction="ltr">s/div</text>
    </g>
    <circle cx="${x + w * .2}" cy="${y + h * .9}" r="${w * .045}" fill="#0b111c" stroke="${SCA.gold}" stroke-width="1.4"/>
    <circle cx="${x + w * .2}" cy="${y + h * .9}" r="${w * .018}" fill="${SCA.gold}"/>
    <text x="${x + w * .2}" y="${y + h * .99}" text-anchor="middle" font-size="${Math.max(5, w * .03)}" font-weight="800" fill="${SCA.soft}" direction="ltr">CH1</text>
  </g>`;
};

// پراب اسیلوسکوپ: سر BNC + سیم + نوک + گیره‌ی زمین
const scopeProbe = (x1, y1, x2, y2, color = '#2c3549', cls = 'sca-sprobe') => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 18;
  return `<g class="${cls}">
    <path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="${x1 - 4}" y="${y1 - 4}" width="8" height="8" rx="2" fill="${SCA.soft}" stroke="#0c111c" stroke-width="1"/>
    <path d="M${x2} ${y2} l6 4" stroke="#d8dfec" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="${x2 + 7}" cy="${y2 + 4}" r="2.6" fill="${SCA.gold}"/>
  </g>`;
};

// شکل موج: مسیر موج با نقاط نمونه‌برداری (برای صفحه‌ی اسیلوسکوپ)
// دو حالت ورودی دارد:
//  • pts = [0.5, 0.1, 0.9, …]  → هر عدد ارتفاع موج در بازه‌ی ۰..۱ است و xها یکنواخت پخش می‌شوند (نسخه‌ی قدیمی)
//  • pts = [[0, .5], [.5, .1], …] → هر جفت [نسبت x, ارتفاع] است (نسخه‌ی صحنه‌های تازه‌تر)
// اگر جفت‌ها به‌صورت آرایه‌ی تودرتو نیامده باشند، همان عددها به‌عنوان ارتفاع خوانده می‌شوند تا شکل موج NaN نشود.
const wavePath = (x, y, w, h, pts, color = '#7cf5c0', cls = 'sca-wave') => {
  const raw = Array.isArray(pts) ? pts : [];
  const pairs = raw.every(p => Array.isArray(p))
    ? raw.map(p => [Number(p[0]) || 0, Number(p[1]) || 0])
    : raw.map((v, i) => [raw.length > 1 ? i / (raw.length - 1) : 0, Number(v) || 0]);
  const n = Math.max(1, pairs.length - 1);
  const d = pairs.map((p, i) => `${i ? 'L' : 'M'}${(x + w * p[0]).toFixed(1)} ${(y + h * p[1]).toFixed(1)}`).join(' ');
  return `<g class="${cls}"><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" filter="url(#scaGlow)" opacity=".55"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></g>`;
};

// عدد اندازه‌گیری روی صفحه‌ی اسیلوسکوپ (ولتاژ پیک، فرکانس، دیوتی)
const scopeRead = (x, y, label, color = SCA.ok) => `<text x="${x}" y="${y}" text-anchor="start" font-size="8.4" font-weight="800" fill="${color}" direction="ltr" style="unicode-bidi:isolate">${label}</text>`;

// خروجی به Node (برای تست‌ها)
if (typeof module !== 'undefined' && module.exports) module.exports = { SCA, SCA_DEFS };
