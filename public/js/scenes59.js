// صحنه‌های متحرک بخش 59 — «پروژه‌های اینترنت اشیا: شمارنده‌ی عبور با لیزر و LDR …»
// ساخته‌شده با scripts/build-iot-projects.js از روی نقشه‌ی اتصال هر پروژه؛ ۵ فریم برای هر پروژه.
// هلپرها (scSVG، scaBoard، card، scHint …) از scenes.js و scenes-art.js و scenes3.js می‌آیند.

// ---------- esp32-laser-gate-counter — شمارنده‌ی عبور با لیزر و LDR ----------
const scIotlasergate = () => scSVG("شمارنده‌ی عبور با لیزر و LDR: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">LASER</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LDR</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">شمارنده‌ی عبور با لیزر و LDR</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">LASER</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LDR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LASER</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LDR</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO4</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SIG</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LASER</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">LDR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["پرتو را برقرار کن", "آستانه را پیدا کن", "لبه‌ی افتاده را بشمار", "ضدتکرار", "نمایش و ذخیره"]);

// ---------- esp32-ecg-ad8232 — ضبط و نمایش سیگنال قلب با AD8232 ----------
const scIotecg = () => scSVG("ضبط و نمایش سیگنال قلب با AD8232: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">AD8232</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ضبط و نمایش سیگنال قلب با AD8232</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">AD8232</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 3.3V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">AD8232</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">AD8232</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO36</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO32</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUTPUT</text></g><g class="sc-hint-i"><text>کلاک LO+</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">AD8232</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">AD8232</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["الکترودها را درست بچسبان", "سیم‌ها", "خواندن سیگنال", "نمایش نمودار", "ضربان"]);

// ---------- esp32-water-level-ultrasonic — سطح‌سنج مخزن با سنسور و هشدار کم‌آبی ----------
const scIotleveltank = () => scSVG("سطح‌سنج مخزن با سنسور و هشدار کم‌آبی: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LCD</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سطح‌سنج مخزن با سنسور و هشدار کم‌آبی</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO5</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO18</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TRIG</text></g><g class="sc-hint-i"><text>کلاک ECHO</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">LCD</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را بالای مخزن ببند", "فاصله را بخوان", "درصد پرشدگی", "صاف‌سازی", "هشدار"]);

// ---------- esp32-ble-beacon — بیکن بلوتوث BLE برای رهگیری و تبلیغ ----------
const scIotblebeacon = () => scSVG("بیکن بلوتوث BLE برای رهگیری و تبلیغ: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">BAT</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">بیکن بلوتوث BLE برای رهگیری و تبلیغ</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 3</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">BAT</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 3V3</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BAT</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO2</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده IN</text></g><g class="sc-hint-i"><text>کلاک 3V3</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BAT</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">BAT</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["کتابخانه‌ی BLE را باز کن", "بیکن را بساز", "فاصله‌ی پخش", "نشانه‌ی زنده", "تست با تلفن"]);

// ---------- uno-binary-clock — ساعت باینری با LED و آردوینو ----------
const scIotbinclock = () => scSVG("ساعت باینری با LED و آردوینو: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ساعت باینری با LED و آردوینو</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">A4</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">A5</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["LEDها را بچین", "ساعت را وصل کن", "عدد را به بیت تبدیل کن", "به‌روزرسانی", "نور راحت"]);

// ---------- uno-burglar-alarm — دزدگیر ساده با PIR، کلید و بوق ----------
const scIotburglar = () => scSVG("دزدگیر ساده با PIR، کلید و بوق: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PIR</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">BUTTON</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دزدگیر ساده با PIR، کلید و بوق</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D2</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D8</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک IN</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BUTTON</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را وصل کن", "کلید و بوق", "حالت مسلح", "هشدار", "خاموش‌کردن"]);

// ---------- uno-temperature-logger — دما‌سنج ثبت‌کننده روی SD با آردوینو ----------
const scIotlogsd = () => scSVG("دما‌سنج ثبت‌کننده روی SD با آردوینو: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">SD</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LM35</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دما‌سنج ثبت‌کننده روی SD با آردوینو</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">SD</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LM35</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SD</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SD</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D10</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D11</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده CS</text></g><g class="sc-hint-i"><text>کلاک MOSI</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">SD</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LM35</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["SD را وصل کن", "LM35 را بخوان", "فایل را باز کن", "هر دقیقه ثبت کن", "نمایش و بررسی"]);

// ---------- nodemcu-weather-web — ایستگاه هوای وب‌محور با NodeMCU و BMP280 ----------
const scIot8266weather = () => scSVG("ایستگاه هوای وب‌محور با NodeMCU و BMP280: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ایستگاه هوای وب‌محور با NodeMCU و BMP280</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D2</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D1</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["I2C را وصل کن", "کتابخانه‌ها", "خواندن و ذخیره‌ی تاریخچه", "صفحه‌ی وب", "نمایش محلی"]);

// ---------- nodemcu-telegram-command — ربات تلگرامی برای کنترل رله با NodeMCU ----------
const scIot8266bot = () => scSVG("ربات تلگرامی برای کنترل رله با NodeMCU: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ربات تلگرامی برای کنترل رله با NodeMCU</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D5</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده IN</text></g><g class="sc-hint-i"><text>کلاک ANODE</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["ربات را بساز", "رله را وصل کن", "درخواست getUpdates", "دستورها", "گزارش و پایداری"]);

// ---------- nodemcu-mqtt-dashboard — پایش دما با MQTT و داشبورد Node-RED ----------
const scIot8266mqttdash = () => scSVG("پایش دما با MQTT و داشبورد Node-RED: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">PULL</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">پایش دما با MQTT و داشبورد Node-RED</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PULL</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PULL</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D4</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DATA</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PULL</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["DHT22 را وصل کن", "بروکر را آماده کن", "انتشار و اشتراک", "Node-RED", "دستور برگشتی"]);

// ---------- raspi-pihole-dns — فیلتر تبلیغات با Pi-hole روی رزبری پای ----------
const scIotpihole = () => scSVG("فیلتر تبلیغات با Pi-hole روی رزبری پای: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">ROUTER</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">فیلتر تبلیغات با Pi-hole روی رزبری پای</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 3</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">ROUTER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">Pin 2 (5V)</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">ROUTER</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">RJ45</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">Pin 2 (5V)</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده LAN</text></g><g class="sc-hint-i"><text>کلاک 5V</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">ROUTER</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سیستم را آماده کن", "Pi-hole را نصب کن", "روتر را تنظیم کن", "لیست‌های فیلتر", "پشتیبان و پایدار"]);

// ---------- raspi-vpn-server — سرور VPN شخصی با WireGuard روی رزبری پای ----------
const scIotwgvpn = () => scSVG("سرور VPN شخصی با WireGuard روی رزبری پای: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">ROUTER</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سرور VPN شخصی با WireGuard روی رزبری پای</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 3</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">ROUTER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">Pin 2 (5V)</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">ROUTER</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">RJ45</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">Pin 2 (5V)</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده LAN</text></g><g class="sc-hint-i"><text>کلاک 5V</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">ROUTER</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["نصب WireGuard", "تنظیم سرور", "فعال‌سازی فوروارد", "کلاینت", "امنیت"]);

// ---------- pico-w-weather-web — ایستگاه هوا با Pico W و صفحه‌ی وب (MicroPython) ----------
const scIotpicowx = () => scSVG("ایستگاه هوا با Pico W و صفحه‌ی وب (MicroPython): نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ایستگاه هوا با Pico W و صفحه‌ی وب (MicroPytho…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3 (Pin 36)</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO4 (Pin…</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO5 (Pin…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["I2C را وصل کن", "کتابخانه‌ها", "خواندن مقادیر", "وب‌سرور", "تازه‌سازی"]);

// ---------- pico-w-servo-knob — کنترل سروو با پتانسیومتر روی Pico W و نمایش زاویه ----------
const scIotpicoservo = () => scSVG("کنترل سروو با پتانسیومتر روی Pico W و نمایش زاویه: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">POT</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">SERVO</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">کنترل سروو با پتانسیومتر روی Pico W و نمایش ز…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">POT</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3 (Pin 36)</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">POT</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO26 (Pin…</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO15 (Pin…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده WIPER</text></g><g class="sc-hint-i"><text>کلاک PWM</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">POT</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">POT</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["پتانسیومتر را وصل کن", "سروو را وصل کن", "PWM را بساز", "ADC را بخوان", "نمایش"]);

// ---------- pico-w-soil-moisture — سنجش رطوبت خاک با Pico W و هشدار وب ----------
const scIotpicomoist = () => scSVG("سنجش رطوبت خاک با Pico W و هشدار وب: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">SOIL</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سنجش رطوبت خاک با Pico W و هشدار وب</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">SOIL</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3 (Pin 36)</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SOIL</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO26 (Pin…</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO15 (Pin…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده AOUT</text></g><g class="sc-hint-i"><text>کلاک ANODE</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">SOIL</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SOIL</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را وصل کن", "کالیبره کن", "صاف‌سازی", "آستانه‌ی خشکی", "صفحه‌ی وب"]);

Object.assign(SCENES, { iotlasergate: scIotlasergate, iotecg: scIotecg, iotleveltank: scIotleveltank, iotblebeacon: scIotblebeacon, iotbinclock: scIotbinclock, iotburglar: scIotburglar, iotlogsd: scIotlogsd, iot8266weather: scIot8266weather, iot8266bot: scIot8266bot, iot8266mqttdash: scIot8266mqttdash, iotpihole: scIotpihole, iotwgvpn: scIotwgvpn, iotpicowx: scIotpicowx, iotpicoservo: scIotpicoservo, iotpicomoist: scIotpicomoist });
