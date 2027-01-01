// برچسب‌های موضوعی پروژه‌های اینترنت اشیا
// از عنوان، توضیح، برد و ماژول‌های هر پروژه ساخته می‌شود تا فیلتر تگ روی صفحه‌ی /iot
// و متای صفحه‌ی پروژه‌ها یک منبع مشترک داشته باشند.
// (در Node هم بار می‌شود: server.js و lib/seo.js از همین فایل می‌خوانند.)
(function (root) {
  // [نام تگ، الگوی متن]
  const IOT_TAG_RULES = [
    ['سنسور', /سنسور|PIR|فاصله|اولتراسونیک|فشار|گاز|خاک|سطح|جریان|لرزش|نور|صدا|رطوبت|دما|ADC|INA|PZEM|HX711|MLX|TDS|pH|VEML|SGP|BME|BMP|DHT|LM35|DS18B20|thermo|moisture|motion|ultra|level|temp|ECG|AD8232|دماسنج|سنجش|پایش|کنتور|ترازو|باران‌سنج|بادسنج|دبی‌سنج|دبی/i],
    ['نمایشگر', /OLED|LCD|نمایشگر|نمایش|7-Segment|E-Ink|ماتریس|نئوپیکسل|LED|چراغ|وب‌سرور|صفحه/i],
    ['شبکه و وب', /WiFi|وای‌فای|MQTT|تلگرام|وب‌سرور|وب‌محور|مرورگر|NTP|HTTP|Node-RED|وب|LAN|بیکن|صفحه‌ی وب|سرور/i],
    ['رله و بار', /رله|relay|MOSFET|SSR|کلید/i],
    ['موتور و حرکت', /موتور|سروو|پله‌ای|استپر|ربات|بازو|PWM|servo|stepper|A4988|28BYJ|دریچه|شیر/i],
    ['امنیت و هشدار', /قفل|RFID|اثر انگشت|رمز|دزدگیر|هشدار|آژیر|بوق|دوربین|VPN|Pi-hole|امنیت/i],
    ['انرژی و برق', /خورشیدی|برق|انرژی|توان|PZEM|INA219|UPS|باتری|شارژ|ولتاژ|مصرف/i],
    ['آب و آبیاری', /آبیاری|آب|مخزن|پمپ|باران|شیر|TDS|pH|رطوبت خاک|سطح‌سنج/i],
    ['ارتباط بی‌سیم', /GPS|LoRa|ESP-NOW|BLE|بلوتوث|RF|بی‌سیم|اسکن|Mesh|بیکن/i],
    ['ثبت و ذخیره', /SD|EEPROM|SPIFFS|ثبت|لاگ|ذخیره|CSV|Node-RED/i]
  ];

  // تگ برد (از نام برد) تا فیلتر «ESP32» و «رزبری پای» هم تگ‌دار شود
  const IOT_BOARD_TAGS = [
    [/رزبری|Raspberry/i, 'رزبری پای'],
    [/آردوینو|Arduino|UNO|Mega/i, 'آردوینو'],
    [/ESP8266|NodeMCU/i, 'ESP8266'],
    [/ESP32/i, 'ESP32'],
    [/Pico/i, 'Pico W']
  ];

  // بردهای ترکیبی («ESP32 DevKit V1 + رزبری پای») همه‌ی تگ‌های بردشان را می‌گیرند
  const boardTags = b => {
    const v = String(b || '');
    return IOT_BOARD_TAGS.filter(([re]) => re.test(v)).map(([, t]) => t);
  };
  const boardTag = b => boardTags(b)[0] || '';

  // تگ‌های یک پروژه: ترتیب ثابت (قاعده‌ها به ترتیب، سپس تگ برد)
  function iotTags(p) {
    const text = [p.t, p.desc, p.board, p.level, ...(p.modules || [])].join(' ');
    const out = [];
    for (const [name, re] of IOT_TAG_RULES) if (re.test(text)) out.push(name);
    boardTags(p.board).forEach(bt => { if (!out.includes(bt)) out.push(bt); });
    return out;
  }

  // شمارش هر تگ در فهرست پروژه‌ها
  function iotTagCounts(list) {
    const c = {};
    (list || []).forEach(p => iotTags(p).forEach(t => { c[t] = (c[t] || 0) + 1; }));
    return c;
  }

  const api = { iotTags, iotTagCounts, boardTag, boardTags, IOT_TAG_RULES, IOT_BOARD_TAGS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.IOT_TAGS = api;
  // صفحه هم در پنجره‌ی سراسری (window) و هم در globalThis می‌گردد؛ در مرورگر window === globalThis است،
  // ولی برای اطمینان هر دو را پر می‌کنیم تا `typeof IOT_TAGS` همیشه تعریف‌شده باشد
  if (typeof window !== 'undefined') window.IOT_TAGS = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
