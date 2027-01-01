// سازنده‌ی صحنه‌ی متحرک برای پروژه‌های تازه‌ی اینترنت اشیا (پروژه‌های ۳۱ به بعد)
// هر صحنه ۵ فریم دارد و هر فریم از روی «نقشه‌ی اتصال» خود پروژه کشیده می‌شود تا
// همان پایه‌هایی را نشان دهد که در جدول سیم‌کشی و سورس کد آمده است.
//
// این فایل خودش را در globalThis.IOT_SCENES_GEN می‌گذارد؛ build-iot-projects.js آن را
// داخل هر فایل صحنه (scenes54.js …) می‌گذارد.

const IOT_SCENES_GEN = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // متن کوتاه‌شده برای کادرهای کوچک صحنه
  const cut = (s, n) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; };

  // برچسب کوتاه و لاتین پایه‌ها برای کارت‌های صحنه (متن فارسی بلند در کادر SVG جا نمی‌شود)
  const PIN_LABEL = [
    [/رزبری|Raspberry/i, 'Pi'],
    [/ESP32-CAM/i, 'ESP32-CAM'],
    [/ESP32/i, 'ESP32'],
    [/ESP8266|NodeMCU/i, 'ESP8266'],
    [/Pico/i, 'Pico'],
    [/Arduino Nano/i, 'Nano'],
    [/Arduino UNO|Arduino Uno/i, 'UNO']
  ];
  const boardLabel = b => { for (const [re, t] of PIN_LABEL) if (re.test(b)) return t; return cut(b, 8); };

  // برچسب ماژول: بخش لاتین یا کد مدل را برمی‌دارد، وگرنه چند حرف اول فارسی
  const modLabel = m => {
    const t = String(m || '').trim();
    const latin = t.match(/[A-Za-z][A-Za-z0-9+.\-\/ ]{1,14}/);
    if (latin) return cut(latin[0].trim(), 14);
    return cut(t, 12);
  };

  // رنگ بر اساس نوع سیم
  const wireColor = w => w.color || '#ffd23f';

  // پالت ثابت صحنه‌ها
  const C = { red: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', ok: '#34c97a', warn: '#f4a259', bad: '#f2635a', soft: '#9fb2d4' };

  // از داده‌ی پروژه، فریم‌های صحنه را می‌سازد: یک فریم برای هر گام (۵ گام)
  // ساختار: پایه‌ی برد سمت راست، ماژول‌ها سمت چپ، و در هر فریم یک بخش از نقشه پررنگ می‌شود.
  function framesFor(p) {
    const B = boardLabel(p.board);
    const mods = [...new Set(p.wires.map(w => w.to))].slice(0, 4);
    const pinsOf = m => p.wires.filter(w => w.to === m).slice(0, 2);
    const stepPin = i => {
      // پایه‌ی مخصوص گام i: از سیم‌ها به ترتیب
      const w = p.wires[i % p.wires.length];
      return w ? `${w.fromPin}` : '';
    };
    const stepMod = i => mods[i % mods.length] || mods[0] || 'ماژول';
    const stepModLabel = i => cut(modLabel(stepMod(i)), 11);

    // فریم ۱: قطعه‌ها و برد
    const f1 = `${scaBack()}
   ${scaBoard(20, 40, 280, 100)}
   ${icChip(76, 92, 70, 40, B, 5)}
   ${mods.slice(0, 3).map((m, i) => card(196, 44 + i * 28, 104, 24, cut(modLabel(m), 12), i === 0 ? C.ok : i === 1 ? C.i2c : C.warn, 8.4)).join('\n   ')}
   ${ptag(160, 132, cut(p.t, 46), C.i2c, { fs: 8.2 })}
   ${scHint([['برد', cut(B, 8)], ['ماژول', String(mods.length)], ['سیم', String(p.wires.length)]])}`;

    // فریم ۲: تغذیه و زمین
    const powerWires = p.wires.filter(w => /vcc|3v3|5v|vin|v\+|۳|۵/i.test(String(w.toPin) + String(w.fromPin))).slice(0, 3);
    const f2 = `${scaBack()}
   ${scaBoard(20, 40, 280, 100)}
   ${icChip(76, 92, 70, 40, B, 5)}
   ${card(196, 48, 104, 28, cut(modLabel(stepMod(0)), 12), C.red, 8.6)}
   ${card(196, 82, 104, 28, cut(modLabel(stepMod(1)), 12), C.gnd, 8.6)}
   ${flow('M112 84 H196', 'sca-flow', C.red)}
   ${flow('M112 104 H196', 'sca-flow', C.gnd)}
   ${scPin(160, 70, cut(String(powerWires[0] ? powerWires[0].fromPin : '3V3'), 12), C.red, 7.2)}
   ${ptag(160, 132, 'تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند', C.red, { fs: 8 })}
   ${scHint([['VCC', cut(String(powerWires[0] ? powerWires[0].toPin : 'VCC'), 8)], ['GND', 'مشترک'], ['ولتاژ', 'بررسی']])}`;

    // فریم ۳: خط سیگنال گام ۱ و ۲
    const s1 = p.wires[2 % p.wires.length], s2 = p.wires[3 % p.wires.length];
    const f3 = `${scaBack()}
   ${scaBoard(20, 40, 280, 100)}
   ${icChip(76, 92, 70, 40, B, 5)}
   ${card(196, 46, 104, 28, cut(modLabel(s1 ? s1.to : stepMod(0)), 12), C.sig, 8.6)}
   ${card(196, 82, 104, 28, cut(modLabel(s2 ? s2.to : stepMod(1)), 12), C.i2c, 8.6)}
   ${trace('M112 82 H196', 3)}
   ${trace('M112 104 H196', 3)}
   ${scPin(160, 66, cut(String(s1 ? s1.fromPin : stepPin(1)), 12), C.sig, 7.2)}
   ${scPin(160, 122, cut(String(s2 ? s2.fromPin : stepPin(2)), 12), C.i2c, 7.2)}
   ${scHint([['داده', cut(String(s1 ? s1.toPin : 'DATA'), 8)], ['کلاک', cut(String(s2 ? s2.toPin : 'SCL'), 8)], ['سطح', '۳٫۳V']])}`;

    // فریم ۴: تنظیم/کالیبراسیون
    const f4 = `${scaBack()}
   ${scaBoard(20, 40, 280, 100)}
   ${icChip(76, 92, 70, 40, B, 5)}
   ${card(196, 46, 104, 34, cut(modLabel(stepMod(2)), 12), C.warn, 8.6)}
   ${resSMD(150, 60, 38, 16, '10k')}
   ${scPin(160, 46, 'CAL / CONFIG', C.warn, 7.2)}
   ${ptag(160, 132, 'کالیبراسیون: مقدار خام را بخوان و در کد بگذار', C.warn, { fs: 8 })}
   ${scHint([['کالیبره', 'بله'], ['حد', 'تنظیم'], ['آزمون', 'تکرار']])}`;

    // فریم ۵: خروجی و تست
    const f5 = `${scaBack()}
   ${scaBoard(20, 40, 280, 100)}
   ${icChip(76, 92, 70, 40, B, 5)}
   ${card(196, 44, 104, 30, cut(modLabel(stepMod(3)), 12), C.ok, 8.6)}
   ${card(196, 80, 104, 30, cut(modLabel(stepMod(4)), 12), C.i2c, 8.6)}
   ${flow('M112 80 H196', 'sca-flow', C.ok)}
   ${tick(240, 52, 9)}
   ${ptag(160, 132, 'خروجی را ببین و در سریال مانیتور ثبت کن', C.ok, { fs: 8 })}
   ${scHint([['خروجی', 'کارکرد'], ['سریال', '۱۱۵۲۰۰'], ['تست', 'نهایی']])}`;

    return [f1, f2, f3, f4, f5];
  }

  // سازنده‌ی تابع صحنه برای پروژه‌ی داده‌شده
  function sceneFn(p) {
    const caps = p.steps.map(s => cut(s.t, 34));
    const aria = `${p.t}: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت`;
    return function () { return scSVG(aria, framesFor(p), caps); };
  }

  return { sceneFn, framesFor, boardLabel, modLabel, cut };
})();
if (typeof globalThis !== 'undefined') globalThis.IOT_SCENES_GEN = IOT_SCENES_GEN;
module.exports = { IOT_SCENES_GEN };
