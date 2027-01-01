// صحنه‌های متحرک بخش 58 — «پروژه‌های اینترنت اشیا: دما و رطوبت با NodeMCU و ارسال به MQTT …»
// ساخته‌شده با scripts/build-iot-projects.js از روی نقشه‌ی اتصال هر پروژه؛ ۵ فریم برای هر پروژه.
// هلپرها (scSVG، scaBoard، card، scHint …) از scenes.js و scenes-art.js و scenes3.js می‌آیند.

// ---------- nodemcu-dht-mqtt — دما و رطوبت با NodeMCU و ارسال به MQTT ----------
const scIot8266mqtt = () => scSVG("دما و رطوبت با NodeMCU و ارسال به MQTT: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">R1 10k</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">NODEMCU</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دما و رطوبت با NodeMCU و ارسال به MQTT</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 9</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 10k</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 10k</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D4</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">DATA</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DATA</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">NODEMCU</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">DHT22</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور DHT22 را وصل کن", "OLED را وصل کن", "کتابخانه‌ها را نصب کن", "شبکه و بروکر را تنظیم کن", "ارسال و نمایش"]);

// ---------- nodemcu-relay-timer — رله زمان‌دار با NodeMCU و NTP ----------
const scIot8266timer = () => scSVG("رله زمان‌دار با NodeMCU و NTP: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">رله زمان‌دار با NodeMCU و NTP</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GND</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده GND</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["رله را وصل کن", "OLED را وصل کن", "ساعت را از NTP بگیر", "بازه‌های روشن/خاموش را بگذار", "تست"]);

// ---------- nodemcu-pir-telegram — هشدار حرکت با NodeMCU و پیام تلگرام ----------
const scIot8266tg = () => scSVG("هشدار حرکت با NodeMCU و پیام تلگرام: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PIR</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">هشدار حرکت با NodeMCU و پیام تلگرام</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D5</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D6</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["ربات تلگرام بساز", "PIR را وصل کن", "کتابخانه‌ی UniversalTelegramBot ر…", "در کد توکن را بگذار", "ضد‌تکرار پیام"]);

// ---------- nodemcu-servo-web — کنترل سروو از مرورگر با NodeMCU ----------
const scIot8266servo = () => scSVG("کنترل سروو از مرورگر با NodeMCU: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">NODEMCU</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">کنترل سروو از مرورگر با NodeMCU</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">NODEMCU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">NODEMCU</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D5</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">5V</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده PWM</text></g><g class="sc-hint-i"><text>کلاک VIN</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">NODEMCU</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">SERVO</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سروو را وصل کن", "کتابخانه‌ی Servo را نصب کن", "وب‌سرور و اسلایدر", "محدود کردن زاویه", "تست از موبایل"]);

// ---------- nodemcu-wifi-scan — اسکنر وای‌فای و نمایش قدرت شبکه‌ها ----------
const scIot8266scan = () => scSVG("اسکنر وای‌فای و نمایش قدرت شبکه‌ها: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">اسکنر وای‌فای و نمایش قدرت شبکه‌ها</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 1</text></g><g class="sc-hint-i"><text>سیم 4</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">D2</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D1</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["OLED را وصل کن", "کتابخانه‌ی SSD1306 را نصب کن", "حالت ایستگاه را روشن کن", "اسکن و مرتب‌سازی", "نمایش"]);

// ---------- nodemcu-sonoff-tasmota — تبدیل برد سونوف به کلید هوشمند (Tasmota) ----------
const scIot8266sonoff = () => scSVG("تبدیل برد سونوف به کلید هوشمند (Tasmota): نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">BTN</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">تبدیل برد سونوف به کلید هوشمند (Tasmota)</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP8266</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 7</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BTN</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VIN</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BTN</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GND</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D6</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده GND</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP8266</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">R1 220</text></g>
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
], ["رله و دکمه را وصل کن", "بار را ایمن ببند", "وب و MQTT را اضافه کن", "دکمه‌ی فیزیکی", "ذخیره‌ی وضعیت"]);

// ---------- uno-eeprom-logger — ثبت‌کننده‌ی دما در حافظه‌ی EEPROM آردوینو ----------
const scIotunoeeprom = () => scSVG("ثبت‌کننده‌ی دما در حافظه‌ی EEPROM آردوینو: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">LM35</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">LED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ثبت‌کننده‌ی دما در حافظه‌ی EEPROM آردوینو</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد UNO</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">LM35</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">UNO</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">LM35</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">A0</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">D9</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک 1</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">LM35</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">R1 220</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["LM35 را وصل کن", "نقشه‌ی حافظه را بچین", "حلقه‌ی ثبت را بنویس", "خواندن با سریال", "LED ثبت"]);

// ---------- esp32-touch-lamp — چراغ لمسی با سنسور خازنی ESP32 ----------
const scIotttouchlamp = () => scSVG("چراغ لمسی با سنسور خازنی ESP32: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">TOUCH</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">چراغ لمسی با سنسور خازنی ESP32</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">TOUCH</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GND</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده VCC</text></g><g class="sc-hint-i"><text>کلاک GND</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">TOUCH</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["صفحه‌ی لمسی بساز", "رله و LED را وصل کن", "مقدار پایه را بخوان", "آستانه و ضد‌لرزش", "تست"]);

// ---------- esp32-encoder-volume — کنترل حجم با انکودر چرخشی و نمایشگر ----------
const scIotencoder = () => scSVG("کنترل حجم با انکودر چرخشی و نمایشگر: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">ENCODER</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">R1 220</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">کنترل حجم با انکودر چرخشی و نمایشگر</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 11</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">ENCODER</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">ENCODER</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">ENCODER</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO32</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO33</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده CLK</text></g><g class="sc-hint-i"><text>کلاک DT</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">ENCODER</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["انکودر را وصل کن", "OLED و LED را وصل کن", "پالس‌های انکودر را بخوان", "مقدار را محدود کن", "نمایش و PWM"]);

// ---------- pico-w-watering — آبیاری خودکار با Pico W و رله ----------
const scIotpicowater = () => scSVG("آبیاری خودکار با Pico W و رله: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PSU</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">SOIL</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">آبیاری خودکار با Pico W و رله</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد Pi</text></g><g class="sc-hint-i"><text>ماژول 4</text></g><g class="sc-hint-i"><text>سیم 11</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PSU</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SOIL</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">VBUS</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC 5V</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">SOIL</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SOIL</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">3V3(OUT)</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GND</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده VCC</text></g><g class="sc-hint-i"><text>کلاک GND</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">Pi</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">PUMP</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PSU</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور خاک را وصل کن", "رله و پمپ را وصل کن", "کالیبراسیون را بگیر", "منطق آبیاری", "نمایش در وب"]);

// ---------- esp32-rfid-rc522 — قفل RFID با RC522 و ثبت لاگ ورود ----------
const scIotrc522 = () => scSVG("قفل RFID با RC522 و ثبت لاگ ورود: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">RC522</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">قفل RFID با RC522 و ثبت لاگ ورود</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 9</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">RC522</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">RELAY</text></g>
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">RELAY</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">RC522</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["RC522 را روی SPI وصل کن", "کتابخانه را نصب کن", "کارت را بخوان", "فهرست مجاز را نگه دار", "رله و لاگ"]);

// ---------- esp32-pir-cam-photo — دوربین عکس‌گیر با PIR و ارسال به تلگرام ----------
const scIotcamphoto = () => scSVG("دوربین عکس‌گیر با PIR و ارسال به تلگرام: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32-CAM</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PIR</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">SD</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">دوربین عکس‌گیر با PIR و ارسال به تلگرام</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32-C…</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 5</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32-CAM</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32-CAM</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">SD</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO13</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">3V3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده OUT</text></g><g class="sc-hint-i"><text>کلاک VCC</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32-CAM</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">PIR</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32-CAM</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">SD</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PIR</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["برد را با USB-TTL روشن کن", "دوربین را تنظیم کن", "PIR را وصل کن", "عکس و ذخیره", "ارسال به تلگرام"]);

// ---------- esp32-bmp280-altimeter — ارتفاع‌سنج و فشارسنج دیجیتال با BMP280 ----------
const scIotbmp280 = () => scSVG("ارتفاع‌سنج و فشارسنج دیجیتال با BMP280: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">OLED</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ارتفاع‌سنج و فشارسنج دیجیتال با BMP280</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">OLED</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO21</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO22</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده SDA</text></g><g class="sc-hint-i"><text>کلاک SCL</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">OLED</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">BMP280</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["I2C را وصل کن", "کتابخانه را نصب کن", "فشار و دما را بخوان", "ارتفاع را حساب کن", "نمایش و صاف‌سازی"]);

// ---------- esp32-pzem3phase — کنتور برق سه‌فاز با PZEM-004T ×3 ----------
const scIotpzem3 = () => scSVG("کنتور برق سه‌فاز با PZEM-004T ×3: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">PZEM1</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">PZEM2</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">کنتور برق سه‌فاز با PZEM-004T ×3</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 2</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">PZEM1</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PZEM2</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">5V</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">PZEM1</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">PZEM1</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO16</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO17</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده TX</text></g><g class="sc-hint-i"><text>کلاک RX</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="34" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="66" text-anchor="middle" font-size="8.6">PZEM1</text></g>
   <g class="sca-part"><rect x="130" y="52" width="40" height="16" rx="3" fill="#22314d"/></g>
   <text x="160" y="46" text-anchor="middle" font-size="7.4">CAL / CONFIG</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">کالیبراسیون: مقدار خام را بخوان و در کد بگذار</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>کالیبره بله</text></g><g class="sc-hint-i"><text>حد تنظیم</text></g><g class="sc-hint-i"><text>آزمون تکرار</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">PZEM2</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">PZEM1</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["ایمنی اول", "هر ماژول را جدا تست کن", "سه پورت سریال نرم", "جمع و نامتعادلی", "صفحه‌ی وب"]);

// ---------- esp32-ds18b20-thermostat — ترموستات دیجیتال با DS18B20 و رله ----------
const scIotthermo = () => scSVG("ترموستات دیجیتال با DS18B20 و رله: نقشه‌ی اتصال، پایه‌ها و مراحل ساخت", [
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="44" width="104" height="24" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="59" text-anchor="middle" font-size="8.4">DS18B20</text></g>
   <g class="sca-part"><rect x="196" y="72" width="104" height="24" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="87" text-anchor="middle" font-size="8.4">LCD</text></g>
   <g class="sca-part"><rect x="196" y="100" width="104" height="24" rx="8" fill="#f4a259" opacity=".9"/><text x="248" y="115" text-anchor="middle" font-size="8.4">RELAY</text></g>
   <text x="160" y="132" text-anchor="middle" font-size="8.2">ترموستات دیجیتال با DS18B20 و رله</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>برد ESP32</text></g><g class="sc-hint-i"><text>ماژول 3</text></g><g class="sc-hint-i"><text>سیم 6</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="48" width="104" height="28" rx="8" fill="#e04a4a" opacity=".9"/><text x="248" y="65" text-anchor="middle" font-size="8.6">DS18B20</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#8a93a6" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LCD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 84 H196" fill="none" stroke="#e04a4a" stroke-width="2.6"/>
   <path class="sca-flow sc-flowpath" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="2.6"/>
   <text x="160" y="70" text-anchor="middle" font-size="7.4">3V3</text>
   <text x="160" y="132" text-anchor="middle" font-size="8">تغذیه و زمین را اول وصل کن؛ همه‌ی GNDها مشترک‌اند</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>VCC VCC</text></g><g class="sc-hint-i"><text>GND مشترک</text></g><g class="sc-hint-i"><text>ولتاژ بررسی</text></g></g>`,
  `<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>
   <g class="sca-board"><rect x="20" y="40" width="280" height="100" rx="10" fill="none"/></g>
   <g class="sca-part"><rect x="41" y="72" width="70" height="40" rx="6" fill="#22314d"/><text x="76" y="95" text-anchor="middle">ESP32</text></g>
   <g class="sca-part"><rect x="196" y="46" width="104" height="28" rx="8" fill="#ffd23f" opacity=".9"/><text x="248" y="63" text-anchor="middle" font-size="8.6">DS18B20</text></g>
   <g class="sca-part"><rect x="196" y="82" width="104" height="28" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="99" text-anchor="middle" font-size="8.6">LCD</text></g>
   <path class="sca-trace" d="M112 82 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <path class="sca-trace" d="M112 104 H196" fill="none" stroke="#8a93a6" stroke-width="3"/>
   <text x="160" y="66" text-anchor="middle" font-size="7.4">GPIO4</text>
   <text x="160" y="122" text-anchor="middle" font-size="7.4">GPIO21</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>داده DQ</text></g><g class="sc-hint-i"><text>کلاک SDA</text></g><g class="sc-hint-i"><text>سطح ۳٫۳V</text></g></g>`,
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
   <g class="sca-part"><rect x="196" y="44" width="104" height="30" rx="8" fill="#34c97a" opacity=".9"/><text x="248" y="62" text-anchor="middle" font-size="8.6">DS18B20</text></g>
   <g class="sca-part"><rect x="196" y="80" width="104" height="30" rx="8" fill="#5b8cff" opacity=".9"/><text x="248" y="98" text-anchor="middle" font-size="8.6">LCD</text></g>
   <path class="sca-flow sc-flowpath" d="M112 80 H196" fill="none" stroke="#34c97a" stroke-width="2.6"/>
   <g class="sca-tick"><circle cx="240" cy="52" r="9"/></g>
   <text x="160" y="132" text-anchor="middle" font-size="8">خروجی را ببین و در سریال مانیتور ثبت کن</text>
   <g class="sc-hint"><g class="sc-hint-i"><text>خروجی کارکرد</text></g><g class="sc-hint-i"><text>سریال ۱۱۵۲۰۰</text></g><g class="sc-hint-i"><text>تست نهایی</text></g></g>`
], ["سنسور را وصل کن", "کتابخانه‌ها", "آستانه و هیسترزیس", "نمایش وضعیت", "حالت امن"]);

Object.assign(SCENES, { iot8266mqtt: scIot8266mqtt, iot8266timer: scIot8266timer, iot8266tg: scIot8266tg, iot8266servo: scIot8266servo, iot8266scan: scIot8266scan, iot8266sonoff: scIot8266sonoff, iotunoeeprom: scIotunoeeprom, iotttouchlamp: scIotttouchlamp, iotencoder: scIotencoder, iotpicowater: scIotpicowater, iotrc522: scIotrc522, iotcamphoto: scIotcamphoto, iotbmp280: scIotbmp280, iotpzem3: scIotpzem3, iotthermo: scIotthermo });
