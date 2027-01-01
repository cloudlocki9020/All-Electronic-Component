// صحنه‌های متحرک «تعمیرات انواع بورد» — مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه و برد صنعتی
// هر صحنه ۵ فریم دارد (یکی برای هر گام درس) و با scSVG در scenes.js ساخته می‌شود.
// برای اینکه انیمیشن برای انسان «فهمیدنی» باشد، هر صحنه یک نوار پایین (hint) دارد که پایه‌ها،
// اتصال‌ها و مقدار مورد انتظار را با نام می‌گوید؛ و روی خود قطعه برچسب پایه‌ها (pin) می‌آید.

// نوار پایه‌ها: برای هر پایه یک چیپ کوچک با «نام پایه» و «مقدار/نقش» آن
// چیدمان افقی از راست به چپ (RTL) تا با متن فارسی هم‌خوان باشد.
const scHint = (pairs) => {
  const n = pairs.length, w = Math.min(98, (300 - (n - 1) * 4) / n), gap = (300 - n * w) / Math.max(1, n - 1);
  // متن کوتاه‌شده تا در کادر جا شود (فارسی پهن‌تر است): ۸.۲px برای سرخط، ۷.۲px برای مقدار
  const fit = (t, fs) => { t = String(t); const max = Math.max(3, Math.floor((w - 8) / (fs * 0.58)));
    return t.length > max ? t.slice(0, Math.max(1, max - 1)).trim() + '…' : t; };
  return `<g class="sc-hint">${pairs.map(([k, v], i) => {
    const x = 300 - (i + 1) * w - i * gap;
    k = fit(k, 8.2); v = fit(v, 7.2);
    return `<g class="sc-hint-i"><rect x="${x}" y="4" width="${w}" height="24" rx="8" fill="#0a1220" opacity=".88" stroke="#5b8cff" stroke-width=".7" stroke-opacity=".55"/>
      <text x="${x + w / 2}" y="15" text-anchor="middle" style="text-anchor:middle" font-size="8.2" font-weight="800" fill="#ffe27a" direction="ltr" style="unicode-bidi:isolate">${k}</text>
      <text x="${x + w / 2}" y="25" text-anchor="middle" style="text-anchor:middle" font-size="7.2" font-weight="700" fill="#bcd0f0" direction="rtl" style="unicode-bidi:plaintext">${v}</text></g>`;
  }).join('')}</g>`;
};

// برچسب نام پایه روی خود قطعه (با خط راهنما به پایه)
const scPin = (x, y, name, color = '#ffe27a', fs = 7.4) => {
  const w = name.length * fs * .56 + 8;
  return `<g class="sc-pin"><rect x="${x - w / 2}" y="${y - fs - 1.4}" width="${w}" height="${fs + 4}" rx="3.4" fill="#0a1220" opacity=".92" stroke="${color}" stroke-width=".6" stroke-opacity=".75"/>
    <text x="${x}" y="${y - 2}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${color}" direction="ltr" style="unicode-bidi:isolate">${name}</text></g>`;
};

// مسیر جریان/سیگنال با نقطه‌های متحرک (برای فهم «از کجا به کجا»)
const scFlowLine = (d, color = '#ffe27a', w = 2.6) => `<path class="sca-flow sc-flowpath" d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="3 17"/>`;

// ---------- ۱) مادربرد: اصلاً روشن نمی‌شود ----------
const scMbPower = () => scSVG('مادربرد روشن نمی‌شود: تست پاور با جامپر، ریل‌های ۲۴ پین و ۵VSB', [
  // ۱) کانکتور ۲۴ پین + جامپر سبز/سیاه
  `${scaBack()}
   <rect x="34" y="26" width="150" height="52" rx="6" fill="#1c2333" stroke="#0a0e17" stroke-width="1.6"/>
   <text x="109" y="43" text-anchor="middle" font-size="9" font-weight="800" fill="#eef4ff" direction="ltr">ATX 24-PIN</text>
   ${[[-1, 0], [0, 0], [1, 0], [2, 0], [3, 0]].map(([i]) => `<circle cx="${58 + i * 26}" cy="${62}" r="5" fill="#ffd23f" stroke="#7d5f22" stroke-width="1"/>`).join('')}
   ${scPin(58, 56, 'PS_ON', '#34c97a', 7)}
   ${scPin(84, 56, 'GND', '#9fb2d4', 7)}
   <path class="sc-jump" d="M58 62 q26 26 26 0" fill="none" stroke="#ffd23f" stroke-width="2.4" stroke-dasharray="4 4"/>
   ${scHint([['PS_ON', 'سبز'], ['GND', 'سیاه'], ['۱۲V', 'زرد']])}`,
  // ۲) ریل‌های پاور
  `${scaBack()}
   ${['3.3V', '5V', '12V', '5VSB'].map((t, i) => `<g><rect x="${26 + i * 70}" y="40" width="60" height="30" rx="7" fill="#152036" stroke="#5b8cff" stroke-width="1.2"/>
     <text x="${56 + i * 70}" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#ffe27a" direction="ltr">${t}</text></g>`).join('')}
   ${arrow(56, 76, 56, 100, '#34c97a', 2.4)}${flow('M56 76 L56 100')}${arrow(126, 76, 126, 100, '#34c97a', 2.4)}${flow('M126 76 L126 100')}
   ${arrow(196, 76, 196, 100, '#34c97a', 2.4)}${flow('M196 76 L196 100')}${arrow(266, 76, 266, 100, '#f2635a', 2.4)}${flow('M266 76 L266 100')}
   ${ptag(160, 122, 'هر چهار ریل باید باشند (تلورانس ±۵٪)', '#bcd0f0', { fs: 9 })}
   ${scHint([['3.3V', 'نارنجی'], ['5V', 'قرمز'], ['12V', 'زرد']])}`,
  // ۳) ۵VSB روی مادربرد
  `${scaBoard()}
   ${trace('M40 60 H120')}${flow('M40 60 H120')}${trace('M200 60 H280')}${flow('M200 60 H280')}
   ${pad(120, 60, 14, 10)}${pad(200, 60, 14, 10)}
   <rect x="128" y="44" width="64" height="32" rx="6" fill="#2b3242" stroke="#0a0e17" stroke-width="1.4"/>
   <text x="160" y="64" text-anchor="middle" font-size="9" font-weight="800" fill="#eef4ff" direction="ltr">5VSB</text>
   ${mm({ x: 8, y: 96, w: 92, h: 78, reading: '5.02 V', mode: 'DC V' })}
   ${probe(96, 120, 126, 64, '#e04a4a')}${flow('M96 120 L126 64', 'sca-flow', '#7cf5c0')}${probe(96, 134, 198, 70, '#1a1f2b')}${flow('M96 134 L198 70', 'sca-flow', '#7cf5c0')}
   ${scPin(160, 40, 'VCC', '#ffe27a', 7.4)}${scPin(232, 82, 'GND', '#9fb2d4', 7.4)}
   ${scHint([['5VSB', 'بنفش'], ['GND', 'زمین'], ['5.0V', 'استندبای']])}`,
  // ۴) دکمه‌ی پاور و سیگنال PW_SW
  `${scaBoard()}
   ${trace('M30 100 H90 V70 H150')}${flow('M30 100 H90 V70 H150')}
   ${tactSwitch(178, 92, 26)}
   ${scPin(178, 128, 'PW_SW', '#34c97a', 7.4)}
   ${mm({ x: 8, y: 24, w: 92, h: 78, reading: '3.3 V', mode: 'DC V' })}
   ${probe(96, 50, 150, 70, '#e04a4a')}${flow('M96 50 L150 70', 'sca-flow', '#7cf5c0')}
   ${arrow(216, 100, 258, 100, '#ffe27a', 2.4)}${flow('M216 100 L258 100')}
   ${ptag(262, 128, 'لحظه‌ی زدن: صفر', '#ffd23f', { fs: 8.6 })}
   ${scHint([['PW_SW', 'دکمه'], ['3.3V', 'آماده'], ['GND', 'لحظه‌ای']])}`,
  // ۵) PS_ON و PWR_OK
  `${scaBack()}
   ${card(16, 46, 86, 34, 'PS_ON', '#34c97a', 10)}${card(16, 92, 86, 34, 'PWR_OK', '#ffd23f', 10)}
   ${arrow(102, 63, 150, 63, '#34c97a', 2.4)}${flow('M102 63 L150 63')}${arrow(102, 109, 150, 109, '#ffd23f', 2.4)}${flow('M102 109 L150 109')}
   ${icChip(196, 86, 92, 46, 'SUPER I/O', 5)}
   ${scPin(196, 62, 'PS_ON → 0V', '#34c97a', 7.2)}${scPin(196, 124, 'PWR_OK = 5V', '#ffd23f', 7.2)}
   ${scHint([['PS_ON', 'به زمین'], ['PWR_OK', '۵ ولت'], ['SIO', 'کنترلر']])}`
], ['تست پاور با جامپر', 'ریل‌های ۲۴ پین', '۵VSB روی برد', 'دکمه‌ی پاور', 'PS_ON و PWR_OK']);

// ---------- ۲) مادربرد: VRM و ولتاژ هسته ----------
const scMbVrm = () => scSVG('VRM مادربرد: ورودی ۱۲ ولت، ماسفت‌ها، چوک‌ها و ولتاژ هسته‌ی CPU', [
  `${scaBoard()}
   ${trace('M16 50 H84')}${flow('M16 50 H84')}${trace('M16 50 V150')}${flow('M16 50 V150')}
   ${scPin(34, 40, '12V', '#ffd23f', 8)}
   ${sot23(120, 70, 'Q1', ['G', 'S', 'D'])}${sot23(180, 70, 'Q2', ['G', 'S', 'D'])}
   ${indSMD(120, 122, 40, 20, 'R22')}${indSMD(180, 122, 40, 20, 'R22')}
   ${scPin(120, 148, 'SW', '#34c97a', 7)}${scPin(180, 148, 'SW', '#34c97a', 7)}
   ${arrow(84, 50, 108, 58, '#ffe27a', 2)}${flow('M84 50 L108 58')}
   ${scHint([['12V', 'ورودی'], ['SW', 'گره سوئیچ'], ['VCORE', 'خروجی']])}`,
  `${scaBoard()}
   ${indSMD(120, 100, 44, 22, 'R22')}${indSMD(200, 100, 44, 22, 'R22')}
   ${scPin(120, 126, 'VCC', '#ffe27a', 7.4)}${scPin(200, 126, 'GND', '#9fb2d4', 7.4)}
   <circle class="sca-hotspot" cx="120" cy="100" r="16" fill="url(#scaHot)"/>
   ${ptag(160, 40, 'چوک اتصال‌کوتاه = ماسفت سوخته', '#f2635a', { fs: 8.6 })}
   ${scHint([['چوک', 'سلف'], ['به زمین', 'نزدیک صفر'], ['ماسفت', 'مقصر']])}`,
  `${scaBoard()}
   ${sot23(110, 80, 'Q1', ['G', 'S', 'D'])}${sot23(210, 80, 'Q2', ['G', 'S', 'D'])}
   ${mm({ x: 8, y: 20, w: 88, h: 74, reading: '0.00 Ω', mode: 'diode' })}
   ${probe(96, 44, 110, 96, '#e04a4a')}${flow('M96 44 L110 96', 'sca-flow', '#7cf5c0')}${probe(96, 58, 210, 96, '#1a1f2b')}${flow('M96 58 L210 96', 'sca-flow', '#7cf5c0')}
   ${cross(110, 106, 8)}${tick(210, 106, 8)}
   ${scHint([['D', 'درین'], ['S', 'سورس'], ['G', 'گیت']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 20, w: 176, h: 108, wave: wavePath(24, 62, 120, 40, [[0, 0], [.2, 1], [.3, 0], [.5, 0], [.7, 1], [.8, 0], [1, 0]], '#7cf5c0') })}
   ${card(200, 40, 104, 30, 'Vcore 1.2V', '#ffd23f', 9)}${card(200, 80, 104, 30, 'Ripple < 50mV', '#34c97a', 8.4)}
   ${scHint([['Vcore', '۱.۲ ولت'], ['Ripple', 'کم'], ['VCC', 'ریل']])}`,
  `${scaBack()}
   ${[0, 1, 2, 3].map(i => `<g><rect x="${22 + i * 72}" y="44" width="58" height="40" rx="8" fill="#152036" stroke="#5b8cff" stroke-width="1.2"/>
     <circle class="sca-hotspot" cx="${51 + i * 72}" cy="64" r="${i === 2 ? 18 : 10}" fill="url(#scaHot)" opacity="${i === 2 ? 1 : .4}"/>
     <text x="${51 + i * 72}" y="68" text-anchor="middle" font-size="9" font-weight="800" fill="#ffe27a" direction="ltr">PH${i + 1}</text></g>`).join('')}
   ${thermo(180, 118, '78°C')}
   ${ptag(160, 140, 'فاز داغ = ماسفت نیمه‌سوخته', '#f2635a', { fs: 8.6 })}
   ${scHint([['PH2', 'داغ‌تر'], ['ماسفت', 'نیم‌سوخته'], ['خازن', 'خروجی']])}`
], ['ورودی ۱۲ ولت VRM', 'چوک‌ها و اتصال‌کوتاه', 'تست ماسفت‌ها', 'ولتاژ و ریپل خروجی', 'مقایسه‌ی دمای فازها']);

// ---------- ۳) مادربرد: اتصال‌کوتاه ۱۲ ولت ----------
const scMb12v = () => scSVG('اتصال‌کوتاه ۱۲ ولت مادربرد: بوق، خازن‌های ورودی، جداسازی ماسفت و تزریق ولتاژ محدود', [
  `${scaBoard()}
   ${trace('M20 100 H90')}${flow('M20 100 H90')}${trace('M230 100 H300')}${flow('M230 100 H300')}
   ${pad(120, 100, 14, 10)}${pad(200, 100, 14, 10)}
   <text x="160" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#ffe27a" direction="ltr">12V</text>
   <text x="160" y="140" text-anchor="middle" font-size="10" font-weight="800" fill="#9fb2d4" direction="ltr">GND</text>
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '0.3 Ω', mode: 'beep', beep: true })}
   ${probe(96, 40, 120, 96, '#e04a4a')}${flow('M96 40 L120 96', 'sca-flow', '#7cf5c0')}${probe(96, 54, 200, 96, '#1a1f2b')}${flow('M96 54 L200 96', 'sca-flow', '#7cf5c0')}
   ${scHint([['12V', 'ریل'], ['GND', 'زمین'], ['0.3Ω', 'کوتاه']])}`,
  `${scaBoard()}
   ${elecCap(80, 90, 22)}${elecCap(150, 90, 22)}${elecCap(220, 90, 22)}
   ${scPin(80, 120, 'VCC', '#ffe27a', 7)}${scPin(220, 120, 'GND', '#9fb2d4', 7)}
   <path class="sc-bulge" d="M64 70 q16 -8 32 0" fill="none" stroke="#f2635a" stroke-width="3"/>
   ${ptag(160, 40, 'خازن متورم یا خشک‌شده', '#f2635a', { fs: 8.8 })}
   ${scHint([['VCC', '۱۲ ولت'], ['GND', 'زمین'], ['ESR', 'بالا']])}`,
  `${scaBoard()}
   ${sot23(120, 70, 'Q1', ['G', 'S', 'D'])}${sot23(200, 70, 'Q2', ['G', 'S', 'D'])}
   ${scPin(120, 98, 'D', '#34c97a', 7)}${scPin(200, 98, 'S', '#9fb2d4', 7)}
   ${arrow(150, 100, 176, 100, '#ffd23f', 2.2)}${flow('M150 100 L176 100')}
   ${ptag(160, 140, 'ماسفت بالا را جدا کن و دوباره بوق بزن', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['D', 'درین'], ['S', 'سورس'], ['G', 'گیت']])}`,
  `${scaBack()}
   ${card(14, 60, 92, 36, '1V / 1A', '#ffd23f', 11)}
   ${arrow(108, 78, 150, 78, '#ffe27a', 2.4)}${flow('M108 78 L150 78')}
   ${scaBoard(160, 40, 140, 80)}
   ${pad(200, 80, 14, 10)}${pad(260, 80, 14, 10)}
   <circle class="sca-hotspot" cx="232" cy="80" r="20" fill="url(#scaHot)"/>
   ${thermo(276, 108, '54°C')}
   ${scHint([['1V', 'محدود'], ['1A', 'حداکثر'], ['گرم', 'مقصر']])}`,
  `${scaBoard()}
   ${trace('M20 100 H90')}${flow('M20 100 H90')}${trace('M230 100 H300')}${flow('M230 100 H300')}
   ${capSMD(160, 100, 30, 18, 'sca-ok')}
   ${tick(200, 74, 10)}
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '0.21 A', mode: 'A' })}
   ${probe(96, 40, 120, 96, '#e04a4a')}${flow('M96 40 L120 96', 'sca-flow', '#7cf5c0')}
   ${scHint([['0.21A', 'جریان'], ['12V', 'ریل'], ['تست', 'دوباره']])}`
], ['تأیید اتصال‌کوتاه', 'خازن‌های ورودی', 'جداسازی ماسفت', 'تزریق ولتاژ محدود', 'تعویض و تست']);

// ---------- ۴) مادربرد: رم ----------
const scMbRam = () => scSVG('رم مادربرد: اسلات، پایه‌های طلایی، ریل حافظه و VTT/VREF', [
  `${scaBoard()}
   ${[0, 1, 2, 3].map(i => `<g><rect x="${34 + i * 70}" y="52" width="52" height="90" rx="4" fill="#1c2333" stroke="#0a0e17" stroke-width="1.4"/>
     ${[0, 1, 2, 3, 4, 5].map(k => `<circle cx="${44 + i * 70 + k * 8}" cy="72" r="2" fill="#ffd23f"/>`).join('')}</g>`).join('')}
   ${scPin(60, 160, 'DIMM A1', '#9fb2d4', 7)}${scPin(200, 160, 'DIMM B1', '#9fb2d4', 7)}
   ${ptag(160, 34, 'یک ماژول سالم را در همه‌ی اسلات‌ها تست کن', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['DIMM', 'اسلات'], ['RAM', 'ماژول'], ['تست', 'همه']])}`,
  `${scaBoard()}
   ${resSMD(160, 80, 120, 26, '')}
   ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${110 + i * 14}" y="68" width="8" height="24" rx="2" fill="#ffd23f"/>`).join('')}
   ${scPin(160, 118, 'Pins', '#ffe27a', 7.4)}
   <rect class="sca-iron" x="120" y="58" width="30" height="14" rx="3" fill="#fff" opacity=".25"/>
   ${ptag(160, 40, 'پاک‌کن نرم + الکل روی پایه‌های طلایی', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['Pins', 'طلایی'], ['پاک‌کن', 'نرم'], ['الکل', '۹۹٪']])}`,
  `${scaBoard()}
   ${trace('M30 90 H100')}${flow('M30 90 H100')}${trace('M220 90 H290')}${flow('M220 90 H290')}
   <text x="160" y="60" text-anchor="middle" font-size="10" font-weight="800" fill="#ffe27a" direction="ltr">VDD 1.2V</text>
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '1.21 V', mode: 'DC V' })}
   ${probe(96, 40, 150, 88, '#e04a4a')}${flow('M96 40 L150 88', 'sca-flow', '#7cf5c0')}${probe(96, 54, 250, 88, '#1a1f2b')}${flow('M96 54 L250 88', 'sca-flow', '#7cf5c0')}
   ${scHint([['VDD', '۱.۲ ولت'], ['GND', 'زمین'], ['DDR4', 'ریل']])}`,
  `${scaBack()}
   ${card(16, 46, 86, 34, 'VTT 0.6V', '#34c97a', 10)}${card(16, 92, 86, 34, 'VREF 0.6V', '#ffd23f', 10)}
   ${arrow(102, 63, 160, 63, '#34c97a', 2.2)}${flow('M102 63 L160 63')}${arrow(102, 109, 160, 109, '#ffd23f', 2.2)}${flow('M102 109 L160 109')}
   ${icChip(214, 86, 88, 46, 'VTT REG', 5)}
   ${scPin(214, 62, 'VTT', '#34c97a', 7.2)}${scPin(214, 124, 'VREF', '#ffd23f', 7.2)}
   ${scHint([['VTT', 'نصف ریل'], ['VREF', '۰.۶ ولت'], ['REG', 'رگولاتور']])}`,
  `${scaBoard()}
   ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${60 + i * 28}" cy="80" r="4" fill="url(#scaPad)" stroke="#7d5f22" stroke-width="1"/>`).join('')}
   <path class="sc-brk" d="M116 60 l10 12 l-6 14" fill="none" stroke="#f2635a" stroke-width="2.4" stroke-linecap="round"/>
   ${scPin(160, 110, 'DIMM', '#ffe27a', 7.6)}
   ${ptag(160, 40, 'پایه‌ی خم‌شده یا شکسته = رم خوانده نمی‌شود', '#f2635a', { fs: 8.4 })}
   ${scHint([['DIMM', 'پایه‌ها'], ['خم', 'شکسته'], ['تست', 'بوق']])}`
], ['تست ماژول و اسلات', 'تمیز کردن کانتاکت', 'ولتاژ ریل حافظه', 'VTT و VREF', 'پایه‌های اسلات']);

// ---------- ۵) مادربرد: کد POST ----------
const scMbPost = () => scSVG('کد POST مادربرد: کارت دیباگ، تفسیر کد، ولتاژهای CPU، جدا کردن قطعات و ریست/بایوس', [
  `${scaBoard()}
   ${card(16, 50, 86, 70, 'POST', '#34c97a', 11)}
   <text x="160" y="80" text-anchor="middle" font-size="26" font-weight="900" fill="#ffe27a" direction="ltr">00</text>
   ${ptag(160, 122, 'کد روی نمایشگر هفت‌سگمنتی', '#bcd0f0', { fs: 8.6 })}
   ${scHint([['POST', 'کارت'], ['00', 'کد'], ['PCIe', 'اسلات']])}`,
  `${scaBack()}
   ${[['00', 'CPU/VRM'], ['55', 'RAM'], ['A2', 'دیسک'], ['D0', 'CPU']].map(([k, v], i) => `<g><rect x="${18 + i * 74}" y="46" width="68" height="44" rx="8" fill="#152036" stroke="#5b8cff" stroke-width="1.2"/>
     <text x="${52 + i * 74}" y="66" text-anchor="middle" font-size="14" font-weight="900" fill="#ffe27a" direction="ltr">${k}</text>
     <text x="${52 + i * 74}" y="82" text-anchor="middle" font-size="8" font-weight="700" fill="#bcd0f0" direction="ltr">${v}</text></g>`).join('')}
   ${scHint([['00', 'پردازنده'], ['55', 'رم'], ['A2', 'بوت']])}`,
  `${scaBoard()}
   ${icChip(160, 80, 96, 50, 'CPU', 5)}
   ${scPin(160, 54, 'Vcore 1.2V', '#ffd23f', 7)}${scPin(160, 122, 'BCLK 100MHz', '#34c97a', 7)}
   ${scHint([['Vcore', '۱.۲ ولت'], ['BCLK', '۱۰۰ مگاهرتز'], ['VTT', '۰.۶ ولت']])}`,
  `${scaBack()}
   ${card(16, 40, 86, 30, 'GPU', '#f2635a', 9)}${card(16, 78, 86, 30, 'RAM', '#34c97a', 9)}${card(16, 116, 86, 30, 'SSD', '#ffd23f', 9)}
   ${arrow(102, 55, 160, 55, '#f2635a', 2)}${flow('M102 55 L160 55')}${arrow(102, 93, 160, 93, '#34c97a', 2)}${flow('M102 93 L160 93')}${arrow(102, 131, 160, 131, '#ffd23f', 2)}${flow('M102 131 L160 131')}
   ${card(176, 58, 120, 70, 'حداقل قطعات', '#bcd0f0', 9.4)}
   ${scHint([['GPU', 'جدا'], ['RAM', 'جدا'], ['SSD', 'جدا']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 92, 44, 'BIOS', 5)}
   ${scPin(160, 60, 'RESET 3.3V', '#34c97a', 7.2)}${scPin(160, 120, 'CMOS 3V', '#ffd23f', 7.2)}
   ${ptag(160, 148, 'کلیر CMOS و تست باتری ۳ ولت', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['RESET', '۳.۳ ولت'], ['CMOS', '۳ ولت'], ['BIOS', 'تراشه']])}`
], ['کارت POST', 'تفسیر کد', 'ولتاژهای CPU', 'جدا کردن قطعات', 'ریست و بایوس']);

// ---------- ۶) مادربرد: اسلات PCIe ----------
const scMbPcie = () => scSVG('اسلات PCIe: برق اسلات، پایه‌های طلایی، کلاک REFCLK و تست کارت سالم', [
  `${scaBoard()}
   <rect x="60" y="60" width="200" height="26" rx="4" fill="#1c2333" stroke="#0a0e17" stroke-width="1.6"/>
   ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${76 + i * 22}" y="66" width="12" height="14" rx="2" fill="#ffd23f"/>`).join('')}
   ${scPin(160, 46, '12V', '#ffd23f', 7.4)}${scPin(96, 104, '3.3V', '#34c97a', 7.4)}
   ${scHint([['12V', 'اسلات'], ['3.3V', 'اسلات'], ['GND', 'زمین']])}`,
  `${scaBoard()}
   ${resSMD(160, 90, 150, 34, '')}
   ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<rect x="${96 + i * 15}" y="76" width="9" height="30" rx="2" fill="#ffd23f"/>`).join('')}
   ${scPin(160, 132, 'Gold Fingers', '#ffe27a', 7.4)}
   ${ptag(160, 44, 'پاک‌کن نرم، محکم در اسلات', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['Gold', 'پایه‌ها'], ['پاک‌کن', 'نرم'], ['اسلات', 'محکم']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.1, 1], [.2, 0], [.3, 1], [.4, 0], [.5, 1], [.6, 0], [.7, 1], [.8, 0], [.9, 1], [1, 0]], '#7cf5c0') })}
   ${card(200, 46, 104, 34, 'REFCLK 100MHz', '#34c97a', 8.6)}
   ${scHint([['REFCLK', '۱۰۰ مگاهرتز'], ['موج', 'سالم'], ['کلاک', 'دیفرانسیل']])}`,
  `${scaBoard()}
   <rect x="60" y="60" width="200" height="26" rx="4" fill="#1c2333" stroke="#0a0e17" stroke-width="1.6"/>
   ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${76 + i * 22}" y="66" width="12" height="14" rx="2" fill="#ffd23f"/>`).join('')}
   ${mm({ x: 8, y: 100, w: 90, h: 74, reading: '0.00 Ω', mode: 'beep', beep: true })}
   ${probe(96, 120, 100, 80, '#e04a4a')}${flow('M96 120 L100 80', 'sca-flow', '#7cf5c0')}${probe(96, 134, 250, 80, '#1a1f2b')}${flow('M96 134 L250 80', 'sca-flow', '#7cf5c0')}
   ${scHint([['بوق', 'ممتد'], ['اتصال', 'کوتاه'], ['اسلات', 'خراب']])}`,
  `${scaBack()}
   ${card(16, 44, 96, 34, 'GPU سالم', '#34c97a', 10)}
   ${arrow(114, 60, 160, 60, '#34c97a', 2.2)}${flow('M114 60 L160 60')}
   ${[0, 1, 2, 3].map(i => `<rect x="${170 + i * 30}" y="40" width="24" height="40" rx="5" fill="#152036" stroke="${i === 1 ? '#f2635a' : '#5b8cff'}" stroke-width="1.4"/>
     <text x="${182 + i * 30}" y="66" text-anchor="middle" font-size="9" font-weight="800" fill="#ffe27a" direction="ltr">${i + 1}</text>`).join('')}
   ${cross(182, 60, 7)}
   ${scHint([['GPU', 'سالم'], ['اسلات ۲', 'خراب'], ['تست', 'تک‌تک']])}`
], ['برق اسلات PCIe', 'تمیز کردن پایه‌ها', 'کلاک REFCLK', 'اتصال‌کوتاه اسلات', 'تست کارت سالم']);

// ---------- ۷) لپ‌تاپ: شارژر شناسایی نمی‌شود ----------
const scLapChg = () => scSVG('لپ‌تاپ شارژ نمی‌کند: شارژر ۱۹ ولت، جک DC، پایه‌ی Sense، آی‌سی شارژ و ماسفت‌های ورودی', [
  `${scaBack()}
   ${card(16, 40, 110, 44, '19.5V', '#ffd23f', 13)}
   ${arrow(130, 62, 180, 62, '#ffe27a', 2.4)}${flow('M130 62 L180 62')}
   <rect x="188" y="44" width="60" height="36" rx="6" fill="#1c2333" stroke="#0a0e17" stroke-width="1.6"/>
   <circle cx="218" cy="62" r="6" fill="#ffd23f"/>
   ${scPin(218, 90, 'DC JACK', '#9fb2d4', 7)}
   ${mm({ x: 8, y: 100, w: 90, h: 74, reading: '19.48 V', mode: 'DC V' })}
   ${scHint([['19.5V', 'شارژر'], ['جک', 'DC'], ['تست', 'ولتاژ']])}`,
  `${scaBoard()}
   ${trace('M24 100 H90')}${flow('M24 100 H90')}${trace('M230 100 H296')}${flow('M230 100 H296')}
   <rect x="120" y="84" width="80" height="32" rx="5" fill="#2b3242" stroke="#0a0e17" stroke-width="1.4"/>
   ${scPin(160, 80, 'VIN', '#ffe27a', 7.2)}${scPin(196, 122, 'GND', '#9fb2d4', 7.2)}
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '19.48 V', mode: 'DC V' })}
   ${probe(96, 40, 150, 86, '#e04a4a')}${flow('M96 40 L150 86', 'sca-flow', '#7cf5c0')}
   ${scHint([['VIN', '۱۹ ولت'], ['GND', 'زمین'], ['جک', 'سالم']])}`,
  `${scaBoard()}
   ${icChip(160, 92, 96, 44, 'CHARGER IC', 5)}
   ${scPin(160, 66, 'SENSE 3.3V', '#34c97a', 7.2)}${scPin(160, 126, 'ACIN', '#ffd23f', 7.2)}
   ${ptag(160, 150, 'پایه‌ی میانی جک تا آی‌سی شارژ', '#bcd0f0', { fs: 8.2 })}
   ${scHint([['SENSE', 'شناسایی'], ['ACIN', 'ورودی'], ['IC', 'شارژ']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 96, 44, 'BQ24780', 5)}
   ${scPin(160, 60, 'VCC', '#ffe27a', 7.2)}${scPin(160, 120, 'BAT', '#34c97a', 7.2)}${scPin(110, 138, 'ACFET', '#ffd23f', 7)}
   ${scHint([['VCC', '۱۹ ولت'], ['BAT', 'باتری'], ['ACFET', 'ورودی']])}`,
  `${scaBoard()}
   ${sot23(110, 80, 'Q1', ['G', 'S', 'D'])}${sot23(210, 80, 'Q2', ['G', 'S', 'D'])}
   ${scPin(110, 106, 'D', '#34c97a', 7)}${scPin(210, 106, 'S', '#9fb2d4', 7)}
   ${ptag(160, 40, 'ماسفت P کانال ورودی', '#bcd0f0', { fs: 8.6 })}
   ${scHint([['P-MOS', 'ورودی'], ['G', 'گیت'], ['D-S', 'تست دیود']])}`
], ['ولتاژ شارژر', 'ولتاژ روی برد', 'پایه‌ی Sense', 'آی‌سی شارژ', 'ماسفت‌های ورودی']);

// ---------- ۸) لپ‌تاپ: صفحه‌کلید و تاچ‌پد ----------
const scLapKb = () => scSVG('صفحه‌کلید و تاچ‌پد لپ‌تاپ: فلت، کانتاکت، ریل ۳.۳ ولت، خطوط داده و آی‌سی کنترلر', [
  `${scaBack()}
   ${[0, 1, 2, 3].map(i => `<g>${[0, 1, 2].map(k => `<rect x="${26 + i * 46}" y="${40 + k * 24}" width="38" height="18" rx="4" fill="#1c2333" stroke="#5b8cff" stroke-width="1"/>`).join('')}</g>`).join('')}
   ${fpc(220, 30, 220, 120, 6)}
   ${flow('M226 90 H300', 'sca-flow', '#ffe27a')}
   ${scPin(220, 140, 'FPC', '#ffe27a', 7.6)}
   ${scHint([['FPC', 'فلت'], ['KBC', 'کنترلر'], ['3.3V', 'ریل']])}`,
  `${scaBoard()}
   ${fpc(50, 80, 260, 80, 8)}
   ${scPin(160, 104, 'Pins', '#ffe27a', 7.4)}
   <rect class="sca-iron" x="120" y="66" width="40" height="12" rx="3" fill="#fff" opacity=".22"/>
   ${flow('M96 84 H150', 'sca-flow', '#7cf5c0')}${spark(150, 80, 7)}
   ${ptag(160, 44, 'الکل + تمیز کردن کانتاکت فلت', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['Pins', 'فلت'], ['الکل', 'تمیز'], ['محکم', 'بزن']])}`,
  `${scaBoard()}
   ${trace('M30 90 H100')}${flow('M30 90 H100')}
   ${pad(120, 90, 14, 10)}${scPin(160, 70, 'VCC 3.3V', '#ffe27a', 7.2)}
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '3.31 V', mode: 'DC V' })}
   ${probe(96, 40, 122, 86, '#e04a4a')}${flow('M96 40 L122 86', 'sca-flow', '#7cf5c0')}
   ${scHint([['VCC', '۳.۳ ولت'], ['GND', 'زمین'], ['ریل', 'کنترلر']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.08, 1], [.16, 0], [.24, 1], [.32, 0], [.4, 1], [.48, 0], [.56, 1], [.64, 0], [.72, 1], [.8, 0], [.88, 1], [1, 0]], '#7cf5c0') })}
   ${card(200, 46, 104, 34, 'SCAN/COL', '#34c97a', 9)}
   ${flow('M188 70 H200', 'sca-flow', '#34c97a')}
   ${scHint([['SCAN', 'خطوط'], ['COL', 'خطوط'], ['فعال', 'سیگنال']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 100, 48, 'KBC / EC', 5)}
   ${trace('M60 110 H110')}${flow('M60 110 H110', 'sca-flow', '#34c97a')}
   ${heat(160, 126, .6)}
   ${scPin(160, 60, 'VCC 3.3V', '#ffe27a', 7.2)}${scPin(160, 124, 'XTAL 32kHz', '#34c97a', 7.2)}${scPin(110, 142, 'RESET', '#ffd23f', 7)}
   ${scHint([['KBC', 'کنترلر'], ['XTAL', 'کریستال'], ['RESET', 'ریست']])}`
], ['فلت صفحه‌کلید و تاچ‌پد', 'تست پیوستگی فلت', 'ریل ۳.۳ ولت', 'خطوط داده', 'آی‌سی کنترلر']);

// ---------- ۹) لپ‌تاپ: نور پس‌زمینه ----------
const scLapBl = () => scSVG('نور پس‌زمینه‌ی لپ‌تاپ: تصویر با چراغ‌قوه، فلت LVDS/eDP، ولتاژ LED و سیگنال PWM', [
  `${scaBack()}
   <rect x="70" y="40" width="180" height="110" rx="8" fill="#0f2233" stroke="#25395a" stroke-width="2"/>
   <text class="sc-screen" x="160" y="100" text-anchor="middle" font-size="12" font-weight="800" fill="#5b8cff">تصویر هست</text>
   ${ptag(160, 168, 'با چراغ‌قوه تصویر کم‌رنگ دیده می‌شود', '#bcd0f0', { fs: 8.2 })}
   ${scHint([['LCD', 'پنل'], ['چراغ', 'قوه'], ['تصویر', 'هست']])}`,
  `${scaBoard()}
   ${fpc(50, 90, 250, 90, 8)}
   ${flow('M80 102 H240', 'sca-flow', '#ffe27a')}
   ${scPin(160, 114, 'LVDS / eDP', '#ffe27a', 7.4)}
   ${ptag(160, 44, 'فلت پنل را باز و تمیز کن', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['LVDS', 'فلت'], ['eDP', 'فلت'], ['تمیز', 'کانتاکت']])}`,
  `${scaBoard()}
   ${trace('M30 90 H110')}${flow('M30 90 H110')}
   <text x="160" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#ffe27a" direction="ltr">19-30V</text>
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '19.2 V', mode: 'DC V' })}
   ${probe(96, 40, 150, 88, '#e04a4a')}${flow('M96 40 L150 88', 'sca-flow', '#7cf5c0')}
   ${scHint([['LED+', '۱۹ ولت'], ['LED-', 'برگشت'], ['درایور', 'بک‌لایت']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.15, 1], [.3, 0], [.45, 1], [.6, 0], [.75, 1], [.9, 0], [1, 1]], '#7cf5c0') })}
   ${card(200, 46, 104, 34, 'PWM 20kHz', '#34c97a', 9)}${flow('M188 66 H200', 'sca-flow', '#34c97a')}
   ${scHint([['PWM', 'روشنایی'], ['موج', 'مربعی'], ['۲۰kHz', 'فرکانس']])}`,
  `${scaBack()}
   ${[0, 1, 2, 3, 4].map(i => `<rect class="sc-led" x="${60 + i * 30}" y="70" width="22" height="22" rx="4" fill="${i === 2 ? '#f2635a' : '#ffd23f'}" style="animation-delay:${i * .15}s"/>`).join('')}
   ${cross(121, 81, 8)}${flow('M90 81 H150', 'sca-flow-bad', '#f2635a')}
   ${ptag(160, 116, 'یک LED سوخته = کل رشته قطع', '#f2635a', { fs: 8.6 })}
   ${scHint([['LED', 'رشته'], ['سوخته', 'قطعی'], ['نوار', 'عوض']])}`
], ['تصویر با چراغ‌قوه', 'فلت پنل', 'ولتاژ LED', 'سیگنال PWM', 'LEDهای پنل']);

// ---------- ۱۰) موبایل: آب‌خوردگی ----------
const scPhWater = () => scSVG('برد موبایل آب‌خورده: قطع باتری، شست‌وشو با الکل، خشک کردن، مسیر خورده و تست با منبع محدود', [
  `${scaBoard()}
   ${battery(160, 130, 120, 34, 3)}
   ${scPin(160, 162, 'BAT', '#34c97a', 7.4)}
   ${ptag(160, 60, 'باتری را جدا کن، نه فقط خاموش', '#ffd23f', { fs: 9 })}
   ${scHint([['BAT', 'باتری'], ['قطع', 'برق'], ['اول', 'کار']])}`,
  `${scaBoard()}
   ${[[60, 70], [120, 100], [200, 80], [250, 120]].map(([x, y]) => `<circle class="sca-blob" cx="${x}" cy="${y}" r="10" fill="#8fe0bb" opacity=".5"/>`).join('')}
   <path class="sca-iron" d="M40 40 l30 14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>
   ${scPin(160, 140, 'ALCOHOL 99%', '#ffe27a', 7.4)}
   ${scHint([['الکل', '۹۹٪'], ['برس', 'نرم'], ['ذره‌بین', 'ببین']])}`,
  `${scaBoard()}
   ${[[90, 70], [210, 90]].map(([x, y]) => `<g><rect x="${x - 30}" y="${y - 18}" width="60" height="36" rx="6" fill="#2b3242" stroke="#0a0e17" stroke-width="1.4"/>
     <path class="sca-heatwave" d="M${x - 10} ${y + 10} q8 -12 16 0 q8 -12 16 0" fill="none" stroke="#f4a259" stroke-width="2.4"/></g>`).join('')}
   ${ptag(160, 140, 'زیر آی‌سی‌ها (BGA) را ببین', '#bcd0f0', { fs: 8.6 })}
   ${scHint([['هوای', 'گرم'], ['کم‌فشار', 'خشک'], ['BGA', 'زیر آی‌سی']])}`,
  `${scaBoard()}
   ${trace('M30 100 H110')}${flow('M30 100 H110')}${trace('M210 100 H290')}${flow('M210 100 H290')}
   <path class="sc-brk" d="M110 100 l20 -12 l14 16 l-20 10" fill="none" stroke="#f2635a" stroke-width="3" stroke-linecap="round"/>
   ${scPin(160, 130, 'OL', '#f2635a', 8)}
   ${ptag(160, 60, 'مسیر خورده = قطع؛ با وایر پل بزن', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['مسیر', 'خورده'], ['OL', 'قطعی'], ['وایر', 'پل']])}`,
  `${scaBack()}
   ${card(16, 60, 92, 40, '4V / 100mA', '#ffd23f', 10)}
   ${arrow(110, 80, 150, 80, '#ffe27a', 2.4)}${flow('M110 80 L150 80')}
   ${mm({ x: 196, y: 40, w: 96, h: 88, reading: '0.02 A', mode: 'A' })}
   ${scHint([['4V', 'محدود'], ['100mA', 'حداکثر'], ['جریان', 'کم']])}`
], ['قطع برق', 'شست‌وشو با الکل', 'خشک کردن', 'مسیر خورده', 'منبع محدود']);

// ---------- ۱۱) موبایل: NAND ----------
const scPhNand = () => scSVG('حافظه‌ی NAND موبایل: علائم ری‌بوت‌لوپ، تغذیه ۱.۸/۳.۳ ولت، شناسه‌ی JEDEC و پروگرام کردن', [
  `${scaBack()}
   <rect x="60" y="40" width="200" height="110" rx="14" fill="#0f2233" stroke="#25395a" stroke-width="2"/>
   <text class="sc-restart" x="160" y="100" text-anchor="middle" font-size="30" font-weight="900" fill="#ffe27a">↻</text>
   ${ptag(160, 168, 'ری‌استارت روی لوگو = NAND یا تغذیه‌ی آن', '#bcd0f0', { fs: 8 })}
   ${scHint([['لوگو', 'ری‌استارت'], ['NAND', 'حافظه'], ['بوت', 'لوپ']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 90, 46, 'NAND', 5)}
   ${scPin(160, 60, 'VCC 3.3V', '#ffd23f', 7.2)}${scPin(160, 120, 'VCCQ 1.8V', '#34c97a', 7.2)}
   ${scHint([['VCC', '۳.۳ ولت'], ['VCCQ', '۱.۸ ولت'], ['GND', 'زمین']])}`,
  `${scaBack()}
   ${consoleBox(20, 34, 280, 84, [['> JEDEC ID: 0x2C 0x64 0x44', '#bcd0f0'], ['> BAD BLOCKS: 12', '#f2635a'], ['> READ OK', '#34c97a'], ['> FW: UNKNOWN', '#ffd23f']])}
   ${scHint([['JEDEC', 'شناسه'], ['BAD', 'بلاک خراب'], ['READ', 'خواندن']])}`,
  `${scaBack()}
   ${card(16, 52, 110, 44, 'FW سالم', '#34c97a', 11)}
   ${arrow(130, 74, 180, 74, '#ffe27a', 2.4)}${flow('M130 74 L180 74')}
   ${icChip(230, 74, 76, 42, 'NAND', 4)}${flow('M200 100 H230', 'sca-flow', '#34c97a')}
   ${scHint([['فریمور', 'نسخه'], ['هم‌مدل', 'باید'], ['نوشتن', 'دوباره']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 90, 46, 'NAND', 5)}
   ${scPin(160, 60, 'BGA', '#ffe27a', 7.2)}${scPin(160, 120, 'REBALL', '#34c97a', 7.2)}
   ${heat(160, 40, 1)}${flow('M140 86 H180', 'sca-flow', '#ffe27a')}
   ${scHint([['BGA', 'پایه‌ها'], ['هوای', 'گرم'], ['نو', 'حافظه']])}`
], ['علائم ری‌بوت‌لوپ', 'تغذیه‌ی NAND', 'شناسه‌ی JEDEC', 'بازنویسی فریمور', 'تعویض حافظه']);

// ---------- ۱۲) موبایل: تاچ ----------
const scPhTouch = () => scSVG('تاچ موبایل: فلت، ریل ۱.۸/۳.۳ ولت، خطوط I²C، ریست و آی‌سی تاچ', [
  `${scaBoard()}
   ${fpc(50, 90, 250, 90, 8)}
   ${scPin(160, 114, 'TOUCH FPC', '#ffe27a', 7.2)}
   ${ptag(160, 44, 'فلت را باز، تمیز و محکم بزن', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['FPC', 'فلت'], ['تمیز', 'الکل'], ['محکم', 'کانتاکت']])}${flow('M90 90 H230', 'sca-flow', '#ffe27a')}`,
  `${scaBoard()}
   ${icChip(160, 86, 96, 46, 'TOUCH IC', 5)}
   ${scPin(160, 60, 'VDDI 1.8V', '#34c97a', 7)}${scPin(160, 120, 'VDD 3.3V', '#ffd23f', 7)}
   ${scHint([['VDDI', '۱.۸ ولت'], ['VDD', '۳.۳ ولت'], ['GND', 'زمین']])}${flow('M120 86 H200', 'sca-flow', '#34c97a')}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.1, 1], [.2, 0], [.3, 1], [.4, 0], [.5, 1], [.6, 0], [.7, 1], [.8, 0], [.9, 1], [1, 0]], '#7cf5c0') })}
   ${card(200, 40, 104, 30, 'SDA', '#34c97a', 9)}${card(200, 80, 104, 30, 'SCL', '#ffd23f', 9)}
   ${scHint([['SDA', 'داده'], ['SCL', 'کلاک'], ['1.8V', 'idle']])}${flow('M200 70 H212', 'sca-flow', '#34c97a')}`,
  `${scaBoard()}
   ${icChip(160, 86, 96, 46, 'TOUCH IC', 5)}
   ${scPin(160, 60, 'RESET 1.8V', '#34c97a', 7.2)}${scPin(160, 120, 'INT', '#ffd23f', 7.2)}
   ${scHint([['RESET', 'ریست'], ['INT', 'وقفه'], ['1.8V', 'باید']])}${flow('M120 86 H200', 'sca-flow', '#34c97a')}`,
  `${scaBoard()}
   ${icChip(160, 86, 96, 46, 'TOUCH IC', 5)}
   ${heat(160, 40, 1)}
   ${scPin(160, 124, 'BGA', '#ffe27a', 7.2)}
   ${scHint([['BGA', 'پایه‌ها'], ['هوای', 'گرم'], ['نو', 'آی‌سی']])}${flow('M140 86 H180', 'sca-flow', '#ffe27a')}`
], ['فلت تاچ', 'ریل‌های تغذیه', 'خطوط I²C', 'ریست و وقفه', 'تعویض آی‌سی تاچ']);

// ---------- ۱۳) موبایل: آنتن ----------
const scPhSignal = () => scSVG('آنتن موبایل: کانکتور U.FL، مسیر آنتن و فیلتر SAW، تغذیه‌ی RF، کلاک مرجع و PA', [
  `${scaBoard()}
   ${fpc(40, 90, 120, 90, 4)}
   <circle cx="160" cy="90" r="10" fill="url(#scaPad)" stroke="#7d5f22" stroke-width="1.4"/>
   ${scPin(160, 116, 'U.FL', '#ffe27a', 7.6)}
   ${ptag(160, 44, 'با آنتن خارجی تست کن', '#bcd0f0', { fs: 8.6 })}
   ${scHint([['U.FL', 'کانکتور'], ['آنتن', 'خارجی'], ['تست', 'اول']])}`,
  `${scaBoard()}
   ${trace('M30 100 H80')}${flow('M30 100 H80')}
   ${card(110, 82, 50, 36, 'SAW', '#34c97a', 9)}
   ${trace('M170 100 H230')}${flow('M170 100 H230')}
   ${icChip(260, 100, 44, 34, 'TRX', 3)}
   ${scPin(135, 76, 'RF IN', '#ffe27a', 7)}${scPin(200, 76, 'RF OUT', '#34c97a', 7)}
   ${scHint([['SAW', 'فیلتر'], ['RF', 'مسیر'], ['TRX', 'ترنسیور']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 96, 46, 'PA', 5)}
   ${scPin(160, 60, 'VCC 3.8V', '#ffd23f', 7.2)}${scPin(160, 120, 'VCC 1.8V', '#34c97a', 7.2)}
   ${scHint([['VCC', '۳.۸ ولت'], ['VCC', '۱.۸ ولت'], ['PA', 'تقویت']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.1, 1], [.2, 0], [.3, 1], [.4, 0], [.5, 1], [.6, 0], [.7, 1], [.8, 0], [.9, 1], [1, 0]], '#7cf5c0') })}
   ${card(200, 46, 104, 34, '19.2 MHz', '#34c97a', 9)}
   ${scHint([['کلاک', 'مرجع'], ['۱۹.۲', 'مگاهرتز'], ['موج', 'سالم']])}`,
  `${scaBoard()}
   ${icChip(120, 80, 80, 44, 'PA', 4)}${card(230, 62, 66, 36, 'SAW', '#34c97a', 9)}
   ${arrow(202, 80, 228, 80, '#ffe27a', 2.2)}${flow('M202 80 L228 80')}
   ${ptag(160, 132, 'PA یا SAW را با هم‌باند عوض کن', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['PA', 'هم‌باند'], ['SAW', 'هم‌باند'], ['باند', 'اشتباه = قطع']])}`
], ['کانکتور آنتن', 'مسیر آنتن و SAW', 'تغذیه‌ی RF', 'کلاک مرجع', 'PA و فیلتر']);

// ---------- ۱۴) تلویزیون: برد تغذیه ----------
const scTvPsu = () => scSVG('برد تغذیه‌ی تلویزیون: فیوز، پل دیود، خازن اولیه ۳۲۰ ولت، ماسفت سوئیچینگ و خروجی‌های ثانویه', [
  `${scaBoard()}
   ${fuseGlass(90, 70, 64, 20)}
   ${flow('M122 70 H180', 'sca-flow', '#ffe27a')}
   ${scPin(90, 50, 'F1', '#ffd23f', 7.4)}
   <text x="230" y="70" text-anchor="middle" font-size="10" font-weight="800" fill="#ffe27a" direction="ltr">220V AC</text>
   ${ptag(160, 116, 'فیوز سوخته = اتصال‌کوتاه بعد از آن', '#f2635a', { fs: 8.4 })}
   ${scHint([['F1', 'فیوز'], ['220V', 'ورودی'], ['تست', 'بوق']])}`,
  `${scaBoard()}
   ${card(60, 56, 70, 34, 'BRIDGE', '#34c97a', 9)}
   ${flow('M95 76 H210', 'sca-flow', '#ffd23f')}
   ${elecCap(210, 80, 26)}${heat(210, 112, .7)}
   ${scPin(210, 112, '320V', '#ffe27a', 8)}
   ${scHint([['BRIDGE', 'پل دیود'], ['C1', 'خازن اولیه'], ['۳۲۰V', 'DC']])}`,
  `${scaBoard()}
   ${sot223(120, 90, 'Q1')}
   ${flow('M144 90 H178', 'sca-flow', '#34c97a')}
   ${resSMD(200, 90, 44, 18, 'R01')}${spark(120, 112, 8)}
   ${scPin(120, 118, 'D', '#34c97a', 7)}${scPin(200, 118, 'SENSE', '#ffd23f', 7)}
   ${scHint([['Q1', 'ماسفت'], ['R01', 'حسگر جریان'], ['هر دو', 'عوض']])}`,
  `${scaBoard()}
   ${[0, 1, 2].map(i => `<g><rect x="${40 + i * 84}" y="60" width="64" height="40" rx="6" fill="#152036" stroke="#5b8cff" stroke-width="1.2"/>
     <text x="${72 + i * 84}" y="84" text-anchor="middle" font-size="11" font-weight="800" fill="#ffe27a" direction="ltr">${['12V', '5V', 'STB'][i]}</text></g>`).join('')}
   ${flow('M40 100 H130', 'sca-flow', '#34c97a')}${flow('M190 100 H280', 'sca-flow', '#34c97a')}
   ${scPin(160, 118, 'ESR', '#34c97a', 7.4)}
   ${scHint([['12V', 'ثانویه'], ['5V', 'ثانویه'], ['ESR', 'خازن']])}`,
  `${scaBack()}
   ${card(16, 54, 88, 40, 'LAMP 60W', '#ffd23f', 9.4)}
   ${arrow(108, 74, 150, 74, '#ffe27a', 2.4)}${flow('M108 74 L150 74')}
   ${scaBoard(160, 44, 140, 90)}
   <circle class="sca-hotspot" cx="230" cy="90" r="18" fill="url(#scaHot)"/>
   ${ptag(160, 160, 'لامپ پرنور = اتصال‌کوتاه هست', '#f2635a', { fs: 8.4 })}
   ${scHint([['لامپ', 'سری'], ['کم‌نور', 'سالم'], ['پرنور', 'کوتاه']])}`
], ['فیوز و ورودی ۲۲۰', 'پل دیود و خازن اولیه', 'ماسفت و حسگر جریان', 'خازن‌های ثانویه', 'تست با لامپ سری']);

// ---------- ۱۵) تلویزیون: بک‌لایت ----------
const scTvBl = () => scSVG('بک‌لایت تلویزیون: تصویر با چراغ‌قوه، ولتاژ درایور، نوار LED، سیگنال BL_ON و PWM', [
  `${scaBack()}
   <rect x="70" y="40" width="180" height="110" rx="8" fill="#0f2233" stroke="#25395a" stroke-width="2"/>
   <text class="sc-screen" x="160" y="100" text-anchor="middle" font-size="12" font-weight="800" fill="#5b8cff">تصویر هست</text>
   ${ptag(160, 168, 'با چراغ‌قوه تصویر دیده می‌شود', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['LCD', 'پنل'], ['چراغ', 'قوه'], ['نور', 'نیست']])}`,
  `${scaBoard()}
   ${trace('M30 90 H100')}${flow('M30 90 H100')}
   <text x="170" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#ffe27a" direction="ltr">60-200V</text>
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '112 V', mode: 'DC V' })}
   ${flow('M20 96 H100', 'sca-flow', '#7cf5c0')}
   ${probe(96, 40, 150, 88, '#e04a4a')}${flow('M96 40 L150 88', 'sca-flow', '#7cf5c0')}
   ${scHint([['LED+', '۱۱۲ ولت'], ['درایور', 'خروجی'], ['GND', 'برگشت']])}`,
  `${scaBack()}
   ${[0, 1, 2, 3, 4, 5].map(i => `<rect class="sc-led" x="${52 + i * 36}" y="70" width="26" height="26" rx="5" fill="${i === 3 ? '#f2635a' : '#ffd23f'}" style="animation-delay:${i * .12}s"/>`).join('')}
   ${cross(163, 83, 8)}
   ${ptag(160, 120, 'نوار LED سوخته', '#f2635a', { fs: 8.8 })}
   ${scHint([['نوار', 'LED'], ['سوخته', 'قطع'], ['عوض', 'نوار']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.15, 1], [.3, 0], [.45, 1], [.6, 0], [.75, 1], [.9, 0], [1, 1]], '#7cf5c0') })}
   ${card(200, 40, 104, 30, 'BL_ON', '#34c97a', 9)}${card(200, 80, 104, 30, 'PWM', '#ffd23f', 9)}
   ${flow('M190 55 H200', 'sca-flow', '#34c97a')}${flow('M190 95 H200', 'sca-flow', '#ffd23f')}
   ${scHint([['BL_ON', 'روشن'], ['PWM', 'روشنایی'], ['برد', 'اصلی']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 96, 46, 'LED DRIVER', 5)}
   ${flow('M112 86 H208', 'sca-flow', '#ffe27a')}
   ${scPin(160, 60, 'VIN', '#ffd23f', 7.2)}${scPin(160, 120, 'OUT', '#34c97a', 7.2)}
   ${scHint([['VIN', 'ورودی'], ['OUT', 'نوار LED'], ['MOS', 'درایور']])}`
], ['تصویر با چراغ‌قوه', 'ولتاژ درایور LED', 'نوارهای LED', 'سیگنال روشنایی', 'درایور LED']);

// ---------- ۱۶) اینورتر ----------
const scInverter = () => scSVG('اینورتر ۱۲ به ۲۲۰ ولت: فیوز، ماسفت‌های پل H، درایور SPWM و ترانس خروجی', [
  `${scaBoard()}
   ${fuseSMD(90, 80, 56, 22, '30A')}
   ${scPin(90, 106, 'F1', '#ffd23f', 7.4)}
   ${card(210, 62, 80, 36, '12V BAT', '#34c97a', 9.4)}
   ${scHint([['F1', 'فیوز'], ['12V', 'باتری'], ['تست', 'بوق']])}`,
  `${scaBoard()}
   ${[0, 1, 2, 3].map(i => `<g>${sot23(60 + i * 66, 80, 'Q' + (i + 1), ['G', 'S', 'D'])}</g>`).join('')}
   ${scPin(160, 118, 'H-BRIDGE', '#ffe27a', 7.4)}
   ${scHint([['Q1-Q4', 'پل H'], ['D', 'درین'], ['S', 'سورس']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.1, 1], [.2, 0], [.3, 1], [.4, 0], [.5, 1], [.6, 0], [.7, 1], [.8, 0], [.9, 1], [1, 0]], '#7cf5c0') })}
   ${card(200, 46, 104, 34, 'SPWM 20kHz', '#34c97a', 8.8)}
   ${scHint([['SPWM', 'گیت'], ['درایور', 'IR2110'], ['فرکانس', '۲۰kHz']])}`,
  `${scaBack()}
   ${card(20, 56, 90, 44, 'TRANS', '#ffd23f', 10)}
   ${arrow(114, 78, 160, 78, '#ffe27a', 2.4)}${flow('M114 78 L160 78')}
   ${card(168, 56, 110, 44, '220V AC', '#34c97a', 11)}
   ${scPin(222, 116, 'L-N', '#34c97a', 7.4)}
   ${scHint([['ترانس', 'خروجی'], ['L-N', 'خروجی'], ['۲۲۰V', 'AC']])}`,
  `${scaBack()}
   ${card(16, 60, 96, 40, 'LAMP 60W', '#ffd23f', 10)}
   ${arrow(116, 80, 156, 80, '#ffe27a', 2.4)}${flow('M116 80 L156 80')}
   ${mm({ x: 196, y: 40, w: 96, h: 88, reading: '221 V', mode: 'AC V' })}
   ${scHint([['بار', 'لامپ'], ['۲۲۰V', 'خروجی'], ['افت', 'نباید']])}`
], ['فیوز و باتری ۱۲ ولت', 'ماسفت‌های پل H', 'درایور SPWM', 'ترانس خروجی', 'تست با بار']);

// ---------- ۱۷) پاور ATX ----------
const scPsuAtx = () => scSVG('پاور ATX: فیوز و پل دیود، خازن ۴۰۰ ولت، ماسفت سوئیچینگ، آی‌سی PWM و تست با لامپ سری', [
  `${scaBoard()}
   ${fuseGlass(90, 70, 64, 20)}
   ${flow('M122 70 H230', 'sca-flow', '#ffe27a')}
   ${card(230, 56, 76, 32, 'BRIDGE', '#34c97a', 8.6)}
   ${scPin(90, 96, 'F1', '#ffd23f', 7.4)}
   ${scHint([['F1', 'فیوز'], ['BRIDGE', 'پل دیود'], ['220V', 'ورودی']])}`,
  `${scaBoard()}
   ${elecCap(160, 84, 30)}${heat(160, 116, .8)}
   ${flow('M60 84 H146', 'sca-flow', '#ffd23f')}
   ${scPin(160, 122, '400V', '#ffe27a', 8)}
   ${ptag(160, 44, 'خازن متورم یا خشک = عوض کن', '#f2635a', { fs: 8.6 })}
   ${scHint([['C1', '۴۰۰ ولت'], ['ESR', 'پایین'], ['تورم', 'خراب']])}`,
  `${scaBoard()}
   ${sot223(120, 90, 'Q1')}
   ${flow('M144 90 H188', 'sca-flow', '#34c97a')}${spark(120, 114, 8)}
   ${resSMD(210, 90, 40, 18, 'R01')}
   ${scPin(120, 118, 'D', '#34c97a', 7)}${scPin(210, 118, 'S', '#9fb2d4', 7)}
   ${scHint([['Q1', 'ماسفت'], ['R01', 'حسگر جریان'], ['G', 'گیت']])}`,
  `${scaBoard()}
   ${icChip(130, 86, 90, 44, 'TL494', 5)}
   ${scPin(130, 60, 'VCC', '#ffd23f', 7.2)}${scPin(130, 120, 'PWM', '#34c97a', 7.2)}
   ${flow('M176 86 H226', 'sca-flow', '#ffe27a')}
   ${indSMD(250, 86, 50, 24, 'TRANS')}
   ${scHint([['TL494', 'PWM'], ['PWM', 'خروجی'], ['TRANS', 'ترانس']])}`,
  `${scaBack()}
   ${card(16, 56, 90, 40, 'LAMP 60W', '#ffd23f', 10)}
   ${arrow(110, 76, 154, 76, '#ffe27a', 2.4)}${flow('M110 76 L154 76')}
   ${card(160, 50, 146, 52, 'PS_ON → GND', '#34c97a', 9.6)}
   ${ptag(160, 126, 'لامپ کم‌نور = پاور سالم', '#34c97a', { fs: 8.8 })}
   ${scHint([['لامپ', 'سری'], ['PS_ON', 'زمین'], ['کم‌نور', 'سالم']])}`
], ['فیوز و پل دیود', 'خازن اولیه ۴۰۰ ولت', 'ماسفت و حسگر جریان', 'آی‌سی PWM و ترانس', 'تست با لامپ سری']);

// ---------- ۱۸) منبع تغذیه: افت زیر بار ----------
const scPsuOut = () => scSVG('منبع تغذیه زیر بار می‌افتد: مقایسه‌ی ولتاژ، خازن‌های خروجی، ریپل، دیود و فیدبک', [
  `${scaBack()}
   ${card(16, 44, 86, 34, '12.0V', '#34c97a', 11)}${card(16, 90, 86, 34, '9.8V', '#f2635a', 11)}
   ${arrow(106, 61, 150, 61, '#34c97a', 2)}${flow('M106 61 L150 61')}${arrow(106, 107, 150, 107, '#f2635a', 2)}${flow('M106 107 L150 107')}
   ${card(160, 60, 140, 54, 'بدون بار / با بار', '#bcd0f0', 9.4)}
   ${scHint([['بی‌بار', '۱۲ ولت'], ['با بار', '۹.۸ ولت'], ['افت', 'زیاد']])}`,
  `${scaBoard()}
   ${[0, 1, 2].map(i => `<g>${elecCap(80 + i * 80, 84, 22)}</g>`).join('')}
   ${scPin(160, 118, 'OUT', '#ffe27a', 7.4)}
   <path class="sc-bulge" d="M64 64 q16 -8 32 0" fill="none" stroke="#f2635a" stroke-width="3"/>
   ${ptag(160, 44, 'ESR بالا = ریپل و افت ولتاژ', '#f2635a', { fs: 8.6 })}
   ${scHint([['خازن', 'خروجی'], ['ESR', 'بالا'], ['عوض', 'کن']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 64, 120, 34, [[0, 0], [.2, .6], [.4, 0], [.6, .6], [.8, 0], [1, .6]], '#f2635a') })}
   ${card(200, 46, 104, 34, 'Ripple 1.8V', '#f2635a', 8.8)}
   ${scHint([['Ripple', 'زیاد'], ['پریود', 'منظم'], ['خازن', 'مقصر']])}`,
  `${scaBoard()}
   ${diodeSMD(110, 80, 40, 20)}${resSMD(220, 80, 40, 18, 'R01')}
   ${scPin(110, 106, 'D1', '#34c97a', 7)}${scPin(220, 106, 'SHUNT', '#ffd23f', 7)}
   ${scHint([['D1', 'شاتکی'], ['SHUNT', 'حسگر'], ['تست', 'دیود']])}`,
  `${scaBoard()}
   ${resSMD(90, 70, 40, 18, 'R1')}${resSMD(90, 112, 40, 18, 'R2')}
   ${icChip(210, 90, 80, 44, 'FB', 4)}
   ${scPin(90, 96, 'FB', '#34c97a', 7.4)}
   ${ptag(160, 40, 'مقاومت‌های تقسیم‌کننده‌ی فیدبک', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['R1', 'بالا'], ['R2', 'پایین'], ['FB', 'فیدبک']])}`
], ['مقایسه‌ی ولتاژ', 'خازن‌های خروجی', 'ریپل خروجی', 'دیود و شنت', 'حلقه‌ی فیدبک']);

// ---------- ۱۹) منبع سوئیچینگ: فیدبک ----------
const scSmpsFb = () => scSVG('حلقه‌ی فیدبک منبع سوئیچینگ: خروجی بالا، اپتوکوپلر، TL431، پایه‌ی FB و تست با بار', [
  `${scaBack()}
   ${card(16, 60, 90, 40, '15.8V!', '#f2635a', 12)}
   ${arrow(110, 80, 150, 80, '#f2635a', 2.4)}${flow('M110 80 L150 80')}
   ${card(160, 56, 140, 46, 'خروجی بالا', '#f2635a', 10)}
   ${scHint([['15.8V', 'به‌جای ۱۲'], ['فیدبک', 'قطع'], ['PWM', 'حداکثر']])}`,
  `${scaBack()}
   <rect x="60" y="60" width="80" height="46" rx="8" fill="#2b3242" stroke="#0a0e17" stroke-width="1.6"/>
   <circle cx="90" cy="83" r="10" fill="#34c97a"/><circle cx="114" cy="83" r="10" fill="#ffd23f"/>
   ${scPin(90, 116, 'LED 1-2', '#34c97a', 7)}${scPin(114, 116, 'TR 3-4', '#ffd23f', 7)}
   ${card(190, 56, 110, 46, 'PC817', '#bcd0f0', 10)}
   ${scHint([['اپتو', 'PC817'], ['LED', '۱-۲'], ['TR', '۳-۴']])}`,
  `${scaBack()}
   ${icChip(160, 86, 80, 44, 'TL431', 3)}
   ${scPin(160, 60, 'REF 2.5V', '#34c97a', 7.2)}${scPin(160, 120, 'K', '#ffd23f', 7.2)}
   ${scHint([['REF', '۲.۵ ولت'], ['K', 'کاتد'], ['A', 'آند']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.2, 1], [.4, 0], [.6, 1], [.8, 0], [1, 1]], '#7cf5c0') })}
   ${card(200, 40, 104, 30, 'FB', '#34c97a', 9)}${card(200, 80, 104, 30, 'COMP', '#ffd23f', 9)}
   ${scHint([['FB', 'میانی'], ['COMP', 'جبران'], ['PWM', 'کنترل']])}`,
  `${scaBack()}
   ${card(16, 60, 96, 40, 'بار واقعی', '#34c97a', 10)}
   ${arrow(116, 80, 156, 80, '#ffe27a', 2.4)}${flow('M116 80 L156 80')}
   ${mm({ x: 196, y: 40, w: 96, h: 88, reading: '12.01 V', mode: 'DC V' })}
   ${scHint([['۱۲V', 'پایدار'], ['بار', 'واقعی'], ['تست', 'نهایی']])}`
], ['خروجی بالا', 'اپتوکوپلر', 'TL431', 'پایه‌ی FB آی‌سی', 'تست با بار']);

// ---------- ۲۰) بار القایی: دیود هرزگرد ----------
const scIndLoad = () => scSVG('بار القایی: دیود هرزگرد، ترانزیستور درایور، کویل رله و ضربه‌ی ولتاژ', [
  `${scaBoard()}
   ${diodeSMD(160, 70, 44, 20)}
   ${scPin(160, 96, 'FLYBACK', '#ffe27a', 7.4)}
   ${ptag(160, 40, 'کاتد به مثبت، آند به درین', '#bcd0f0', { fs: 8.4 })}
   ${scHint([['D1', 'هرزگرد'], ['K', 'مثبت'], ['A', 'درین']])}${flow('M138 70 H182', 'sca-flow', '#ffe27a')}`,
  `${scaBoard()}
   ${sot23(120, 84, 'Q1', ['G', 'S', 'D'])}
   ${scPin(120, 110, 'G', '#34c97a', 7)}${scPin(200, 110, 'S', '#9fb2d4', 7)}
   <text x="240" y="88" text-anchor="middle" font-size="10" font-weight="800" fill="#ffe27a" direction="ltr">RELAY</text>
   ${scHint([['Q1', 'درایور'], ['G', 'گیت'], ['D', 'درین']])}${flow('M97 84 H143', 'sca-flow', '#34c97a')}`,
  `${scaBoard()}
   ${coilBig(160, 88, 26)}
   ${scPin(160, 126, 'COIL', '#ffe27a', 7.4)}
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '120 Ω', mode: 'Ω' })}
   ${scHint([['کویل', '۷۰-۴۰۰Ω'], ['OL', 'قطع'], ['کم', 'کوتاه']])}${flow('M138 88 H182', 'sca-flow', '#ffe27a')}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 84, 120, 50, [[0, 0], [.35, 0], [.42, 1], [.5, 0], [.9, 0], [1, 0]], '#f2635a') })}
   ${card(200, 40, 104, 30, 'Vspike', '#f2635a', 9)}${card(200, 80, 104, 30, 'Vclamp', '#34c97a', 9)}
   ${scHint([['ضربه', 'ولتاژ'], ['دیود', 'می‌گیرد'], ['V+0.7', 'محدود']])}${flow('M24 60 H200', 'sca-flow', '#7cf5c0')}`,
  `${scaBoard()}
   ${coilBig(160, 88, 26)}
   ${diodeSMD(160, 50, 40, 18)}
   ${scPin(160, 126, 'نزدیک کویل', '#34c97a', 7)}
   ${scHint([['دیود', 'نزدیک'], ['کویل', 'رله'], ['مسیر', 'کوتاه']])}${flow('M138 88 H182', 'sca-flow', '#ffe27a')}`
], ['دیود هرزگرد', 'ترانزیستور درایور', 'کویل رله', 'ضربه‌ی ولتاژ', 'جای دیود']);

// ---------- ۲۱) آردوینو ----------
const scArduino = () => scSVG('آردوینو آپلود نمی‌شود: کابل USB، ریل ۵ ولت، مبدل CH340، پایه‌های TX/RX و مبدل یدک', [
  `${scaBack()}
   ${card(16, 60, 100, 40, 'USB DATA', '#34c97a', 10)}
   ${arrow(120, 80, 160, 80, '#ffe27a', 2.4)}${flow('M120 80 L160 80')}
   ${card(166, 60, 136, 40, 'کابل سالم', '#34c97a', 10)}
   ${scHint([['USB', 'داده'], ['کابل', 'سالم'], ['پورت', 'عوض']])}`,
  `${scaBoard()}
   ${trace('M24 96 H90')}${flow('M24 96 H90')}
   ${scPin(160, 60, '5V', '#ffd23f', 8)}${scPin(160, 120, 'GND', '#9fb2d4', 7.4)}
   ${mm({ x: 8, y: 16, w: 90, h: 74, reading: '5.01 V', mode: 'DC V' })}
   ${probe(96, 40, 150, 90, '#e04a4a')}${flow('M96 40 L150 90', 'sca-flow', '#7cf5c0')}
   ${scHint([['5V', 'USB'], ['PTC', 'فیوز'], ['GND', 'زمین']])}`,
  `${scaBoard()}
   ${icChip(160, 86, 96, 46, 'CH340', 5)}
   ${scPin(160, 60, 'VCC 5V', '#ffd23f', 7.2)}${scPin(160, 120, 'XTAL 12MHz', '#34c97a', 7.2)}
   ${scHint([['CH340', 'مبدل'], ['XTAL', 'کریستال'], ['VCC', '۵ ولت']])}`,
  `${scaBoard()}
   ${trace('M30 100 H110')}${flow('M30 100 H110')}${trace('M210 100 H290')}${flow('M210 100 H290')}
   ${scPin(120, 76, 'TX', '#34c97a', 8)}${scPin(200, 76, 'RX', '#ffd23f', 8)}
   ${scHint([['TX', 'ارسال'], ['RX', 'دریافت'], ['1k', 'سری']])}`,
  `${scaBack()}
   ${card(16, 56, 110, 44, 'USB-UART', '#34c97a', 10)}
   ${arrow(130, 78, 170, 78, '#ffe27a', 2.4)}${flow('M130 78 L170 78')}
   ${card(176, 56, 126, 44, 'TX/RX/GND', '#bcd0f0', 10)}
   ${scHint([['مبدل', 'یدک'], ['TX/RX', 'وصل'], ['آپلود', 'تست']])}`
], ['کابل USB', 'ریل ۵ ولت و PTC', 'مبدل USB-UART', 'پایه‌های TX/RX', 'مبدل یدک']);

// ---------- ۲۲) درایور موتور ----------
const scMotorDrv = () => scSVG('درایور موتور: تغذیه‌ی VM، سیگنال‌های PWM و جهت، پل H، تست موتور و دیودهای هرزگرد', [
  `${scaBack()}
   ${card(16, 44, 86, 34, 'VM 12V', '#ffd23f', 10)}${card(16, 90, 86, 34, 'VCC 5V', '#34c97a', 10)}
   ${arrow(106, 61, 150, 61, '#ffd23f', 2)}${flow('M106 61 L150 61')}${arrow(106, 107, 150, 107, '#34c97a', 2)}${flow('M106 107 L150 107')}
   ${card(160, 60, 140, 54, 'L298 / DRV8833', '#bcd0f0', 9.6)}
   ${scHint([['VM', 'موتور'], ['VCC', 'منطق'], ['GND', 'مشترک']])}`,
  `${scaBack()}
   ${scope({ x: 12, y: 22, w: 176, h: 108, wave: wavePath(24, 70, 120, 34, [[0, 0], [.1, 1], [.2, 0], [.3, 1], [.4, 0], [.5, 1], [.6, 0], [.7, 1], [.8, 0], [.9, 1], [1, 0]], '#7cf5c0') })}
   ${card(200, 40, 104, 30, 'EN PWM', '#34c97a', 9)}${card(200, 80, 104, 30, 'IN1/IN2', '#ffd23f', 9)}
   ${scHint([['EN', 'PWM'], ['IN1', 'جهت'], ['IN2', 'جهت']])}`,
  `${scaBoard()}
   ${icChip(160, 84, 100, 48, 'H-BRIDGE', 5)}
   ${scPin(120, 130, 'OUT1', '#34c97a', 7)}${scPin(200, 130, 'OUT2', '#ffd23f', 7)}
   ${scHint([['OUT1', 'خروجی'], ['OUT2', 'خروجی'], ['MOS', 'پل H']])}`,
  `${scaBack()}
   ${card(16, 56, 100, 44, 'MOTOR', '#34c97a', 11)}
   ${arrow(120, 78, 160, 78, '#ffe27a', 2.4)}${flow('M120 78 L160 78')}
   ${card(166, 56, 136, 44, '۱۲ ولت مستقیم', '#bcd0f0', 9.6)}
   ${scHint([['موتور', 'جدا'], ['۱۲V', 'مستقیم'], ['می‌چرخد؟', 'تست']])}`,
  `${scaBoard()}
   ${[0, 1, 2, 3].map(i => `<g>${diodeSMD(80 + i * 50, 84, 26, 14)}</g>`).join('')}
   ${scPin(160, 118, 'FLYBACK', '#ffe27a', 7.4)}
   ${scHint([['دیود', 'هرزگرد'], ['۸ عدد', 'L298'], ['سوخته', 'عوض']])}`
], ['تغذیه‌ی VM و VCC', 'سیگنال‌های ورودی', 'پل H و خروجی', 'تست موتور', 'دیودهای هرزگرد']);

// ---------- ۲۳) برد صنعتی: ورودی/خروجی PLC ----------
const scPlcIo = () => scSVG('ورودی/خروجی PLC: ریل ۲۴ ولت، اپتوکوپلر، خروجی رله/ترانزیستور و مدار حفاظت ورودی', [
  `${scaBack()}
   ${card(16, 56, 100, 44, '24V DC', '#ffd23f', 12)}
   ${arrow(120, 78, 160, 78, '#ffe27a', 2.4)}${flow('M120 78 L160 78')}
   ${card(166, 56, 136, 44, 'ریل ورودی', '#34c97a', 10)}
   ${scHint([['24V', 'ورودی'], ['ریل', 'اصلی'], ['GND', 'زمین']])}`,
  `${scaBoard()}
   <rect x="110" y="60" width="100" height="52" rx="8" fill="#2b3242" stroke="#0a0e17" stroke-width="1.6"/>
   <circle cx="138" cy="86" r="10" fill="#34c97a"/><circle cx="182" cy="86" r="10" fill="#ffd23f"/>
   ${scPin(138, 122, 'LED 1-2', '#34c97a', 7)}${scPin(182, 122, 'TR 3-4', '#ffd23f', 7)}
   ${scHint([['اپتو', 'PC817'], ['LED', 'ورودی'], ['TR', 'خروجی']])}`,
  `${scaBoard()}
   ${sot23(120, 84, 'Q1', ['G', 'S', 'D'])}
   ${coilBig(220, 84, 22)}
   ${scPin(120, 110, 'Q1', '#34c97a', 7)}${scPin(220, 118, 'RELAY', '#ffd23f', 7)}
   ${scHint([['ترانزیستور', 'خروجی'], ['رله', 'کویل'], ['دیود', 'هرزگرد']])}`,
  `${scaBoard()}
   ${resSMD(90, 84, 40, 18, '4k7')}
   ${card(210, 66, 86, 36, 'TVS', '#34c97a', 9.6)}
   ${scPin(90, 110, 'R', '#34c97a', 7)}${scPin(210, 118, 'TVS', '#ffd23f', 7)}
   ${scHint([['R', 'سری'], ['TVS', 'حفاظت'], ['زنر', '۲۴V']])}`,
  `${scaBack()}
   ${card(16, 56, 100, 44, '24V ورودی', '#ffd23f', 10)}
   ${arrow(120, 78, 160, 78, '#ffe27a', 2.4)}${flow('M120 78 L160 78')}
   ${mm({ x: 196, y: 40, w: 96, h: 88, reading: '24.0 V', mode: 'DC V' })}
   ${scHint([['۲۴V', 'بده'], ['اپتو', 'ببین'], ['خروجی', 'عوض شد؟']])}`
], ['ریل ۲۴ ولت', 'اپتوکوپلر ورودی', 'خروجی رله/ترانزیستور', 'مدار حفاظت', 'تست با سیگنال']);

// ثبت صحنه‌های تعمیرات در SCENES (که در scenes.js تعریف شده)
Object.assign(SCENES, {
  mbpower: scMbPower, mbvrm: scMbVrm, mb12v: scMb12v, mbram: scMbRam, mbpost: scMbPost, mbpcie: scMbPcie,
  lapchg: scLapChg, lapkb: scLapKb, lapbl: scLapBl,
  phwater: scPhWater, phnand: scPhNand, phtouch: scPhTouch, phsignal: scPhSignal,
  tvpsu: scTvPsu, tvbl: scTvBl, inverter: scInverter,
  psuatx: scPsuAtx, psuout: scPsuOut, smpsfb: scSmpsFb,
  indload: scIndLoad, arduino: scArduino, motordrv: scMotorDrv, plcio: scPlcIo
});
