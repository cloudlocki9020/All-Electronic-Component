// صحنه‌های متحرک بخش 54 — «پروژه‌های اینترنت اشیا: ایستگاه کیفیت هوای داخلی با BME680 …»
// ساخته‌شده با scripts/build-iot-projects.js از روی نقشه‌ی اتصال هر پروژه؛ ۵ فریم برای هر پروژه.
// هلپرها (scSVG، scaBoard، card، scHint …) از scenes.js و scenes-art.js و scenes3.js می‌آیند.

// ---------- esp32-bme680-env — ایستگاه کیفیت هوای داخلی با BME680 ----------
const scIotbme680 = () => scSVG("ایستگاه کیفیت هوای داخلی با BME680: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">BME680</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ایستگاه کیفیت هوای داخلی با BME680</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 10</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">BME680</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">BME680</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BME680</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">BME680</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را روی I²C وصل کن", "OLED را هم روی همان گذرگاه بگذار", "کتابخانه‌ها را نصب کن", "سنسور را گرم و کالیبره کن", "حد هشدار را تنظیم کن"]);

// ---------- esp32-veml-light — کنتور شدت نور محیط با VEML7700 ----------
const scIotveml = () => scSVG("کنتور شدت نور محیط با VEML7700: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">VEML7700</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">کنتور شدت نور محیط با VEML7700</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 11</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">VEML7700</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VIN</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">VEML7700</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">VEML7700</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">VEML7700</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور نور را وصل کن", "OLED را اضافه کن", "کتابخانه را نصب کن", "آستانه‌ی نور را تنظیم کن", "رله را وصل کن"]);

// ---------- esp32-sgp30-air — پایش VOC و eCO2 هوا با SGP30 ----------
const scIotsgp30 = () => scSVG("پایش VOC و eCO2 هوا با SGP30: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">SGP30</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">پایش VOC و eCO2 هوا با SGP30</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 10</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">SGP30</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VIN</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SGP30</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SGP30</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SGP30</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را وصل کن", "کتابخانه را نصب کن", "گرم‌کردن اولیه را رد کن", "آستانه‌ی هشدار را بگذار", "تست تهویه"]);

// ---------- esp32-sc07-soil — سنسور رطوبت خاک دیجیتال با SC07 ----------
const scIotsc07 = () => scSVG("سنسور رطوبت خاک دیجیتال با SC07: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">SC07</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سنسور رطوبت خاک دیجیتال با SC07</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 10</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">SC07</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SC07</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DO</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">SC07</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را به برد وصل کن", "پیچ حساسیت را تنظیم کن", "رله را وصل کن", "زمان آبیاری را تعیین کن", "تست کامل"]);

// ---------- esp32-tds-water — سنجش کیفیت آب با سنسور TDS ----------
const scIotttds = () => scSVG("سنجش کیفیت آب با سنسور TDS: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">TDS</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">DS18B20</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 4.7k</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سنجش کیفیت آب با سنسور TDS</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 12</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">TDS</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DS18B20</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">TDS</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DS18B20</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده AOUT</text></g><g class="sc-hint-i"><text>کلاک VDD</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 4.7k</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">TDS</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور TDS را وصل کن", "سنسور دما را اضافه کن", "کتابخانه‌ها را نصب کن", "کالیبراسیون با محلول استاندارد", "آستانه‌ی هشدار را بگذار"]);

// ---------- esp32-ph-meter — pH متر دیجیتال آب با ماژول PH-4502C ----------
const scIotph = () => scSVG("pH متر دیجیتال آب با ماژول PH-4502C: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PH4502C</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">PROBE</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">pH متر دیجیتال آب با ماژول PH-4502C</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 8</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PH4502C</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PROBE</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PH4502C</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PROBE</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">BNC</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده PO</text></g><g class="sc-hint-i"><text>کلاک SIG</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">PH4502C</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PROBE</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["ماژول را وصل کن", "پروب را به BNC ببند", "با محلول ۷ کالیبره کن", "با محلول ۴ نقطه‌ی دوم را بگیر", "در نمونه‌ی واقعی تست کن"]);

// ---------- esp32-sound-level — سنجش تراز صدا با ماژول MAX9814 ----------
const scIotsound = () => scSVG("سنجش تراز صدا با ماژول MAX9814: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">MAX9814</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">سنجش تراز صدا با ماژول MAX9814</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 9</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">MAX9814</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">MAX9814</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">MAX9814</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["میکروفن را وصل کن", "OLED و LED را اضافه کن", "پیک صدا را بخوان", "به دسی‌بل تبدیل کن", "حد هشدار را بگذار"]);

// ---------- esp32-tof-vl53l1x — فاصله‌سنج لیزری VL53L1X با نمایشگر ----------
const scIottof = () => scSVG("فاصله‌سنج لیزری VL53L1X با نمایشگر: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">VL53L1X</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">فاصله‌سنج لیزری VL53L1X با نمایشگر</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 11</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">VL53L1X</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VIN</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">VL53L1X</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">VL53L1X</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">VL53L1X</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را روی I²C وصل کن", "OLED را اضافه کن", "کتابخانه را نصب کن", "کالیبراسیون و تنظیم", "حد فعال‌سازی رله را بگذار"]);

// ---------- esp32-gps-tracker — ردیاب GPS با NEO-6M و ثبت مسیر ----------
const scIotgps = () => scSVG("ردیاب GPS با NEO-6M و ثبت مسیر: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">GPS</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">SD</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ردیاب GPS با NEO-6M و ثبت مسیر</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 14</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">GPS</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">GPS</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">GPS</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO16</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO17</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده RX</text></g><g class="sc-hint-i"><text>کلاک TX</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">GPS</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["GPS را به UART2 وصل کن", "کارت SD را روی SPI ببند", "آنتن را به بیرون ببر", "داده را بخوان و ذخیره کن", "مسیر را روی نقشه ببین"]);

// ---------- esp32-rtc-clock — ساعت دیواری با DS3231 و نمایشگر 7-Segment ----------
const scIotrtc = () => scSVG("ساعت دیواری با DS3231 و نمایشگر 7-Segment: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">TM1637</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ساعت دیواری با DS3231 و نمایشگر 7-Segment</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 12</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">TM1637</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">DS3231</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">TM1637</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["DS3231 را وصل کن", "نمایشگر را به برد وصل کن", "کتابخانه‌ها را نصب کن", "ساعت را یک بار تنظیم کن", "نمایش را تست کن"]);

// ---------- esp32-eink-weather — تابلوی هوای اتاق با نمایشگر E-Ink ----------
const scIoteink = () => scSVG("تابلوی هوای اتاق با نمایشگر E-Ink: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">EPD</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 10k</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">تابلوی هوای اتاق با نمایشگر E-Ink</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 13</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">EPD</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">EPD</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">EPD</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO23</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO18</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DIN</text></g><g class="sc-hint-i"><text>کلاک CLK</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 10k</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">EPD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["پایه‌های E-Ink را وصل کن", "DHT22 را اضافه کن", "کتابخانه را نصب کن", "هر ۵ دقیقه رفرش کن", "چیدمان تابلو را بساز"]);

// ---------- esp32-power-monitor — پایش مصرف برق با PZEM-004T و قطع خودکار ----------
const scIotpzem = () => scSVG("پایش مصرف برق با PZEM-004T و قطع خودکار: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PZEM</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LOAD</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">پایش مصرف برق با PZEM-004T و قطع خودکار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 13</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PZEM</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LOAD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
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
   <g class="sc-hint"><g class="sc-hint-i"><text>داده RX</text></g><g class="sc-hint-i"><text>کلاک TX</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PZEM</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["PZEM را به UART2 وصل کن", "سیم‌های خط را با برق قطع‌شده ببند", "کتابخانه را نصب کن", "مقادیر را بخوان", "حد توان و قطع خودکار"]);

// ---------- esp32-water-leak — هشدار نشتی آب با سنسور رسانایی ----------
const scIotleak = () => scSVG("هشدار نشتی آب با سنسور رسانایی: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">LEAK</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">R1 1k</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">N2222</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">هشدار نشتی آب با سنسور رسانایی</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 11</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">LEAK</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 1k</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LEAK</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 1k</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO34</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO26</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">N2222</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">BUZZER</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">LEAK</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور نشتی را وصل کن", "بوق را با ترانزیستور درایو کن", "رله‌ی شیر برقی را وصل کن", "زمان تأیید را بگذار", "تست با آب"]);

// ---------- esp32-ld2410-presence — حضورسنج میلی‌متری با LD2410 و چراغ خودکار ----------
const scIotld2410 = () => scSVG("حضورسنج میلی‌متری با LD2410 و چراغ خودکار: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">LD2410</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">حضورسنج میلی‌متری با LD2410 و چراغ خودکار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 11</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">LD2410</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LD2410</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LD2410</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO16</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO17</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده RX</text></g><g class="sc-hint-i"><text>کلاک TX</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LD2410</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["رادار را به UART2 وصل کن", "کتابخانه را نصب کن", "رادار را روی دیوار ببند", "حد فاصله و زمان خاموشی را تنظیم کن", "تست نشستن و راه رفتن"]);

// ---------- esp32-vibration — پایش لرزش موتور با MPU6050 ----------
const scIotvib = () => scSVG("پایش لرزش موتور با MPU6050: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">MPU6050</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">پایش لرزش موتور با MPU6050</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 10</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">MPU6050</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">MPU6050</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">MPU6050</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">MPU6050</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["MPU6050 را وصل کن", "سنسور را به بدنه‌ی موتور بچسبان", "کتابخانه را نصب کن", "RMS لرزش را حساب کن", "حد هشدار را تنظیم کن"]);

Object.assign(SCENES, { iotbme680: scIotbme680, iotveml: scIotveml, iotsgp30: scIotsgp30, iotsc07: scIotsc07, iotttds: scIotttds, iotph: scIotph, iotsound: scIotsound, iottof: scIottof, iotgps: scIotgps, iotrtc: scIotrtc, ioteink: scIoteink, iotpzem: scIotpzem, iotleak: scIotleak, iotld2410: scIotld2410, iotvib: scIotvib });
