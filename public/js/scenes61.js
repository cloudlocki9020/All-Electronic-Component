// صحنه‌های متحرک بخش 61 — «پروژه‌های اینترنت اشیا: لامپ UV-C ضدعفونی با قفل ایمنی …»
// ساخته‌شده با scripts/build-iot-projects.js از روی نقشه‌ی اتصال هر پروژه؛ ۵ فریم برای هر پروژه.
// هلپرها (scSVG، scaBoard، card، scHint …) از scenes.js و scenes-art.js و scenes3.js می‌آیند.

// ---------- esp32-uv-c-lamp-timer — لامپ UV-C ضدعفونی با قفل ایمنی ----------
const scIotuvc = () => scSVG("لامپ UV-C ضدعفونی با قفل ایمنی: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">PIR</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">لامپ UV-C ضدعفونی با قفل ایمنی</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PIR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PIR</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO26</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">VIN</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده IN</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PIR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سیم‌کشی ایمنی", "قفل حضور", "شمارش زمان", "هشدار پایان", "قفل نرم‌افزاری"]);

// ---------- esp32-solar-tracker — ردیاب خورشیدی دو محوره با LDR ----------
const scIotsolartrack = () => scSVG("ردیاب خورشیدی دو محوره با LDR: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">LDR</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">SERVO1</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">SERVO2</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ردیاب خورشیدی دو محوره با LDR</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 8</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">LDR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SERVO1</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LDR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LDR</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO35</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TL</text></g><g class="sc-hint-i"><text>کلاک TR</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">SERVO2</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LDR</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SERVO1</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["چهار LDR را بچین", "تقسیم مقاومتی", "محاسبه‌ی اختلاف", "محدوده‌ی سروو", "حالت شب"]);

// ---------- esp32-gas-leak-valve — شیر قطع گاز هوشمند با سنسور MQ-4 ----------
const scIotgasmq4 = () => scSVG("شیر قطع گاز هوشمند با سنسور MQ-4: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">MQ4</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">شیر قطع گاز هوشمند با سنسور MQ-4</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">MQ4</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">MQ4</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO26</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده AOUT</text></g><g class="sc-hint-i"><text>کلاک IN</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">BTN</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">MQ4</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["گرم‌شدن سنسور", "خواندن آنالوگ", "بستن شیر", "هشدار صوتی و چشمی", "باز کردن دستی"]);

// ---------- esp32-fingerprint-lock — قفل اثرانگشت با R307 و رله ----------
const scIotr307 = () => scSVG("قفل اثرانگشت با R307 و رله: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">R307</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">قفل اثرانگشت با R307 و رله</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">R307</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">R307</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R307</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO16</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO17</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TX</text></g><g class="sc-hint-i"><text>کلاک RX</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">R307</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سیم‌کشی سریال", "کتابخانه", "ثبت اثر", "تشخیص و باز کردن", "مدیریت خطا"]);

// ---------- esp32-parking-sensor — سنسور پارک با اولتراسونیک و چراغ هشدار ----------
const scIotparking = () => scSVG("سنسور پارک با اولتراسونیک و چراغ هشدار: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سنسور پارک با اولتراسونیک و چراغ هشدار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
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
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">LED</text></g>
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
], ["سنسور را نصب کن", "تغذیه و سیم‌کشی", "اندازه‌گیری فاصله", "هشدار پله‌ای", "پایداری"]);

// ---------- esp32-pzem004t-energy — کنتور برق تک‌فاز با PZEM-004T ----------
const scIotpzem004x = () => scSVG("کنتور برق تک‌فاز با PZEM-004T: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PZEM</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">کنتور برق تک‌فاز با PZEM-004T</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PZEM</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PZEM</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PZEM</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO16</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO17</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TX</text></g><g class="sc-hint-i"><text>کلاک RX</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">PZEM</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PZEM</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سیم برق را وصل کن", "سیم‌کشی سریال", "کتابخانه", "کالیبراسیون", "نمایش و ثبت"]);

// ---------- esp32-sct013-clamp — آمپرسنج غیرتماسی با ترانس SCT-013 ----------
const scIotsct013x = () => scSVG("آمپرسنج غیرتماسی با ترانس SCT-013: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">SCT013</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">آمپرسنج غیرتماسی با ترانس SCT-013</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 4</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">SCT013</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SCT013</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO25</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک IN</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">SCT013</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SCT013</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["مدار بایاس", "مقاومت بار", "نمونه‌گیری سریع", "تبدیل به آمپر", "هشدار مصرف"]);

// ---------- esp32-water-tank-float — سطح مخزن با شناور مغناطیسی و هشدار ----------
const scIotfloattankx = () => scSVG("سطح مخزن با شناور مغناطیسی و هشدار: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">REED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سطح مخزن با شناور مغناطیسی و هشدار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 1</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">REED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">REED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">REED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">REED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO14</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO27</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده S1</text></g><g class="sc-hint-i"><text>کلاک S2</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">REED</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">REED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">REED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["شناورها را بچین", "سیم‌کشی", "خواندن پله‌ای", "نمایش درصد", "هشدار خالی"]);

// ---------- esp32-rfid-gate-counter — شمارشگر تردد درب با RFID و نمایشگر ----------
const scIotrfidcountx = () => scSVG("شمارشگر تردد درب با RFID و نمایشگر: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RC522</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LCD</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">شمارشگر تردد درب با RFID و نمایشگر</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RC522</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LCD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 3.3V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RC522</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RC522</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO5</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO18</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCK</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">RC522</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LCD</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RC522</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["RC522 را وصل کن", "کارت هر نفر", "جهت تردد", "نمایش تعداد", "ثبت لاگ"]);

// ---------- esp32-door-magnet-sensor — سنسور باز شدن درب با ریدسوئیچ و پیام ----------
const scIotdoorsensorx = () => scSVG("سنسور باز شدن درب با ریدسوئیچ و پیام: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">REED</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سنسور باز شدن درب با ریدسوئیچ و پیام</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 4</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">REED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">REED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO27</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO25</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SIG</text></g><g class="sc-hint-i"><text>کلاک IN</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">REED</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">REED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["نصب مغناطیسی", "سیم‌کشی", "پایش حالت", "هشدار تأخیری", "ذخیره‌ی رویداد"]);

// ---------- esp32-rain-barrel-pump — پمپ مخزن باران با کنترل سطح و بارش ----------
const scIotrainpumpx = () => scSVG("پمپ مخزن باران با کنترل سطح و بارش: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RAIN</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">پمپ مخزن باران با کنترل سطح و بارش</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RAIN</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RAIN</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO5</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده AOUT</text></g><g class="sc-hint-i"><text>کلاک TRIG</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">RAIN</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور بارش", "سطح مخزن", "منطق پر شدن", "منطق آبیاری", "حفاظت خشک"]);

// ---------- esp32-irrigation-scheduler — برنامه‌ریز آبیاری چند ناحیه‌ای ----------
const scIotirrigschedx = () => scSVG("برنامه‌ریز آبیاری چند ناحیه‌ای: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LCD</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">برنامه‌ریز آبیاری چند ناحیه‌ای</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LCD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO26</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO27</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده IN1</text></g><g class="sc-hint-i"><text>کلاک IN2</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LCD</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["چهار رله", "ساعت دقیق", "شروع ناحیه", "پایان ناحیه", "نمایش و دستی"]);

// ---------- esp32-greenhouse-vent — دریچه‌ی گلخانه با دمای زیاد و سروو ----------
const scIotgreenhousex = () => scSVG("دریچه‌ی گلخانه با دمای زیاد و سروو: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">SERVO</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دریچه‌ی گلخانه با دمای زیاد و سروو</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO15</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO13</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DATA</text></g><g class="sc-hint-i"><text>کلاک SIG</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور دما", "سروو دریچه", "منطق باز شدن", "ضد نوسان", "هشدار"]);

// ---------- esp32-co2-window-opener — بازکننده‌ی خودکار پنجره با CO2 ----------
const scIotco2windowx = () => scSVG("بازکننده‌ی خودکار پنجره با CO2: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">MHZ19</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">بازکننده‌ی خودکار پنجره با CO2</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">MHZ19</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">MHZ19</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">MHZ19</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO16</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO17</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TX</text></g><g class="sc-hint-i"><text>کلاک RX</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">MHZ19</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور CO2", "خواندن ppm", "آستانه‌ها", "حرکت محرک", "حالت ایمنی"]);

// ---------- esp32-hive-scale — ترازوی کندوی عسل با HX711 و لاگ روزانه ----------
const scIothivescalex = () => scSVG("ترازوی کندوی عسل با HX711 و لاگ روزانه: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">HX711</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ترازوی کندوی عسل با HX711 و لاگ روزانه</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">HX711</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">HX711</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">HX711</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DT</text></g><g class="sc-hint-i"><text>کلاک SCK</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">HX711</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">HX711</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["چهار لودسل", "سیم‌کشی", "کالیبراسیون", "خواندن وزن", "لاگ و هشدار"]);

Object.assign(SCENES, { iotuvc: scIotuvc, iotsolartrack: scIotsolartrack, iotgasmq4: scIotgasmq4, iotr307: scIotr307, iotparking: scIotparking, iotpzem004x: scIotpzem004x, iotsct013x: scIotsct013x, iotfloattankx: scIotfloattankx, iotrfidcountx: scIotrfidcountx, iotdoorsensorx: scIotdoorsensorx, iotrainpumpx: scIotrainpumpx, iotirrigschedx: scIotirrigschedx, iotgreenhousex: scIotgreenhousex, iotco2windowx: scIotco2windowx, iothivescalex: scIothivescalex });
