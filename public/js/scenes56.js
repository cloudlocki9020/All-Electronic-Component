// صحنه‌های متحرک بخش 56 — «پروژه‌های اینترنت اشیا: دوربین گردان با سروو و کنترل از مرورگر (رزبری پای) …»
// ساخته‌شده با scripts/build-iot-projects.js از روی نقشه‌ی اتصال هر پروژه؛ ۵ فریم برای هر پروژه.
// هلپرها (scSVG، scaBoard، card، scHint …) از scenes.js و scenes-art.js و scenes3.js می‌آیند.

// ---------- raspi-servo-pan — دوربین گردان با سروو و کنترل از مرورگر (رزبری پای) ----------
const scIotpipan = () => scSVG("دوربین گردان با سروو و کنترل از مرورگر (رزبری پای): نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">CAMERA</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دوربین گردان با سروو و کنترل از مرورگر (رزبری…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">CAMERA</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">Pin 2 5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">Pin 12 GPIO…</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">Pin 32 GPIO…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده PAN</text></g><g class="sc-hint-i"><text>کلاک TILT</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">CAMERA</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سرووها را وصل کن", "دوربین را به CSI ببند", "کتابخانه را نصب کن", "وب‌سرور را اجرا کن", "زاویه‌ها را محدود کن"]);

// ---------- raspi-motion-cam — ضبط ویدئوی حرکت با دوربین و سنسور PIR (رزبری پای) ----------
const scIotpimotion = () => scSVG("ضبط ویدئوی حرکت با دوربین و سنسور PIR (رزبری پای): نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PIR</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">CAMERA</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ضبط ویدئوی حرکت با دوربین و سنسور PIR (رزبری…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">CAMERA</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">Pin 2 5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">CAMERA</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">Pin 11 GPIO…</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">Pin 1 3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">CAMERA</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PIR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["PIR را وصل کن", "دوربین را فعال کن", "کتابخانه را نصب کن", "ضبط حرکت را بساز", "صفحه‌ی فهرست ویدئوها"]);

// ---------- raspi-gpio-button-led — چراغ هوشمند با دکمه و LED روی رزبری پای ----------
const scIotpibutton = () => scSVG("چراغ هوشمند با دکمه و LED روی رزبری پای: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">BTN</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">چراغ هوشمند با دکمه و LED روی رزبری پای</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BTN</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">Pin 9 GND</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">Pin 13 GPIO…</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده -</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BTN</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">LED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["LED را وصل کن", "دکمه را وصل کن", "کتابخانه را نصب کن", "کد را اجرا کن", "خاموشی تمیز"]);

// ---------- pico-w-led-web — LED روشن/خاموش با وب‌سرور Pico W (MicroPython) ----------
const scIotpicoweb = () => scSVG("LED روشن/خاموش با وب‌سرور Pico W (MicroPython): نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LEDBUILTIN</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">LED روشن/خاموش با وب‌سرور Pico W (MicroPython)</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 3</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LEDBUILTIN</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LEDBUILTIN</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">LED</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">VBUS</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده +</text></g><g class="sc-hint-i"><text>کلاک 5V</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LEDBUILTIN</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["MicroPython را روی Pico نصب کن", "محیط را آماده کن", "شبکه را در کد بگذار", "وب‌سرور را اجرا کن", "از مرورگر تست کن"]);

// ---------- pico-w-dht-mqtt — دما و رطوبت با Pico W و ارسال به MQTT ----------
const scIotpicomqtt = () => scSVG("دما و رطوبت با Pico W و ارسال به MQTT: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 10k</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دما و رطوبت با Pico W و ارسال به MQTT</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">3V3(OUT)</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GND</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده VCC</text></g><g class="sc-hint-i"><text>کلاک GND</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 10k</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">Pico</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["MicroPython را نصب کن", "سنسور را وصل کن", "کتابخانه‌ها را بریز", "شبکه و MQTT را تنظیم کن", "ارسال و بررسی"]);

// ---------- pico-w-oled-clock — ساعت با نمایشگر OLED روی Pico W ----------
const scIotpicoclock = () => scSVG("ساعت با نمایشگر OLED روی Pico W: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ساعت با نمایشگر OLED روی Pico W</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">3V3(OUT)</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GND</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده VCC</text></g><g class="sc-hint-i"><text>کلاک GND</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["OLED را وصل کن", "کتابخانه‌ی نمایشگر را بریز", "ساعت را از اینترنت بگیر", "صفحه را چیدمان کن", "تست بدون اینترنت"]);

// ---------- pico-w-relay-web — کنترل رله با وب‌سرور Pico W ----------
const scIotpicorelay = () => scSVG("کنترل رله با وب‌سرور Pico W: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">BTN</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">کنترل رله با وب‌سرور Pico W</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO15</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">VBUS</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده IN</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BTN</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["رله را وصل کن", "دکمه‌ی فیزیکی را بگذار", "وب‌سرور را بساز", "وضعیت را نگه دار", "سمت ۲۲۰ ولت را ایمن ببند"]);

// ---------- pico-w-pir-alarm — هشدار حرکت با Pico W و بوق ----------
const scIotpicopir = () => scSVG("هشدار حرکت با Pico W و بوق: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PIR</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">هشدار حرکت با Pico W و بوق</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO16</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO17</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک +</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PIR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور PIR را وصل کن", "بوق و LED را وصل کن", "حلقه‌ی پایش را بنویس", "زمان هشدار را تنظیم کن", "تست نهایی"]);

// ---------- pico-w-ultrasonic — فاصله‌سنج اولتراسونیک با Pico W و LED ----------
const scIotpicoultra = () => scSVG("فاصله‌سنج اولتراسونیک با Pico W و LED: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">R1 1k</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">Pico</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">فاصله‌سنج اولتراسونیک با Pico W و LED</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 9</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 1k</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 1k</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO3</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">ECHO</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TRIG</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">Pico</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">R2 2k</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را وصل کن", "LED را وصل کن", "فاصله را اندازه بگیر", "چشمک هوشمند را بساز", "تست با دست"]);

// ---------- pico-w-temp-log — ثبت دمای اتاق روی کارت SD با Pico W ----------
const scIotpicosd = () => scSVG("ثبت دمای اتاق روی کارت SD با Pico W: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 10k</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ثبت دمای اتاق روی کارت SD با Pico W</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 13</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">3V3(OUT)</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GND</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده VCC</text></g><g class="sc-hint-i"><text>کلاک GND</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 10k</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">Pico</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["کارت SD را روی SPI1 ببند", "سنسور را وصل کن", "کتابخانه‌ها را بریز", "فایل و بازه‌ی ثبت را بساز", "نمودار را ببین"]);

// ---------- pico-w-rfid-lock — قفل RFID با Pico W و سروو ----------
const scIotpicorfid = () => scSVG("قفل RFID با Pico W و سروو: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RC522</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">SERVO</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">قفل RFID با Pico W و سروو</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 9</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RC522</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3(OUT)</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 3.3V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RC522</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RC522</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO19</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO16</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده MOSI</text></g><g class="sc-hint-i"><text>کلاک MISO</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">RC522</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RC522</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["RC522 را روی SPI0 وصل کن", "سروو را وصل کن", "کتابخانه‌ی RC522 را بریز", "کارت مجاز را ثبت کن", "باز و بسته‌کردن قفل"]);

// ---------- uno-blink-lcd — سلام دنیای آردوینو: LED و متن روی LCD ----------
const scIotunolcd = () => scSVG("سلام دنیای آردوینو: LED و متن روی LCD: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">LCD</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سلام دنیای آردوینو: LED و متن روی LCD</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">LCD</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LCD</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LCD</text></g>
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LCD</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["LCD را با آداپتور I2C وصل کن", "آدرس I2C را پیدا کن", "LED را وصل کن", "کتابخانه را نصب کن", "کنتراست را تنظیم کن"]);

// ---------- uno-dht-lcd — دما و رطوبت با DHT22 روی LCD ----------
const scIotunodht = () => scSVG("دما و رطوبت با DHT22 روی LCD: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">R1 10k</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">UNO</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دما و رطوبت با DHT22 روی LCD</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 11</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 10k</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 10k</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D2</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">DATA</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DATA</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">UNO</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LCD</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["DHT22 را وصل کن", "LCD را وصل کن", "کتابخانه‌ها را نصب کن", "کد را آپلود کن", "هشدار دما را بگذار"]);

// ---------- uno-ultrasonic-lcd — فاصله‌سنج اولتراسونیک با LCD و بوق ----------
const scIotunoultra = () => scSVG("فاصله‌سنج اولتراسونیک با LCD و بوق: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LCD</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">فاصله‌سنج اولتراسونیک با LCD و بوق</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 10</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LCD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D9</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D10</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TRIG</text></g><g class="sc-hint-i"><text>کلاک ECHO</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">HC-SR04</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">LCD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را وصل کن", "LCD و بوق را وصل کن", "کتابخانه‌ی LCD را نصب کن", "فاصله را حساب کن", "هشدار نزدیک بودن"]);

// ---------- uno-pir-buzzer — آژیر حرکت با PIR و بوق ----------
const scIotunopir = () => scSVG("آژیر حرکت با PIR و بوق: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PIR</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">BUZZER</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">آژیر حرکت با PIR و بوق</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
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
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک +</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PIR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["PIR را وصل کن", "بوق و LED را وصل کن", "تنظیم حساسیت PIR", "کد را آپلود کن", "تست"]);

Object.assign(SCENES, { iotpipan: scIotpipan, iotpimotion: scIotpimotion, iotpibutton: scIotpibutton, iotpicoweb: scIotpicoweb, iotpicomqtt: scIotpicomqtt, iotpicoclock: scIotpicoclock, iotpicorelay: scIotpicorelay, iotpicopir: scIotpicopir, iotpicoultra: scIotpicoultra, iotpicosd: scIotpicosd, iotpicorfid: scIotpicorfid, iotunolcd: scIotunolcd, iotunodht: scIotunodht, iotunoultra: scIotunoultra, iotunopir: scIotunopir });
