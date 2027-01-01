// =====================================================================
//  کارگاه تعمیرکار — ابزارهای روزمره‌ی میز کار
//  ۱) چک‌لیست تعمیر: تیک‌لیست گام‌به‌گام که روی دستگاه خودت ذخیره می‌شود
//  ۲) دفتر کار: شرح تعمیر، قطعه‌ی عوض‌شده، زمان و هزینه‌ی هر کار
//  ۳) بانک ولتاژ: مرجع سریع ریل‌ها و قطعات پرتکرار
//  ۴) کدخوان قطعه: SMD مقاومت/خازن/سلف و کد دیود
//  ۵) ماشین‌حساب اهم: قانون اهم، تقسیم ولتاژ، توان مقاومت و کد رنگ
//  داده‌ها در localStorage همین دستگاه می‌مانند (هیچ‌چیز به سرور نمی‌رود)
// =====================================================================

const BENCH_KEY = { jobs: 'benchJobs', checks: 'benchChecks' };
const benchLoad = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? (k === BENCH_KEY.checks ? {} : []) : v; } catch { return k === BENCH_KEY.checks ? {} : []; } };
const benchSave = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const benchId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const benchToday = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };

// ---------- چک‌لیست‌های آماده‌ی میز کار ----------
const BENCH_LISTS = [
  {
    id: 'nopower', t: 'برد روشن نمی‌شود', icon: '🔌', lesson: 'f-no-power', items: [
      'ولتاژ آداپتور را با مولتی‌متر بسنج (بارگذاری نکرده)',
      'ورودی برد را قبل از فیوز بسنج؛ اگر بود و بعد از فیوز نبود = فیوز سوخته',
      'فیوز را در حالت بوق تست کن (باید بوق بدهد)',
      'اتصال کوتاه ریل‌های اصلی را با بوق بسنج (OL = سالم)',
      'رگولاتور ورودی: ورودی و خروجی و زمین را بسنج',
      'سوییچ پاور / ماسفت ورودی را چک کن',
      'خازن‌های الکترولیتی ورودی را از نظر برجستگی و ESR ببین',
      'با منبع محدود (۵ ولت / ۱۰۰ میلی‌آمپر) تست کن؛ جریان بالا = اتصال کوتاه'
    ]
  },
  {
    id: 'charge', t: 'شارژ نمی‌کند', icon: '🔋', lesson: 'f-charge', items: [
      'ولتاژ باتری را بسنج؛ اگر زیر ۳ ولت است، باتری یا مدار شارژ مقصر است',
      'ولتاژ ورودی USB (۵ ولت) را روی پد تست ببین',
      'خط داده‌ی USB (D+/D-) را با بوق نسبت به زمین چک کن (نباید اتصال باشد)',
      'مقاومت‌های شناسایی روی خط USB (مثل ۲۲ اهم سری) را بسنج',
      'آی‌سی شارژ: تغذیه‌ی آن و ولتاژ خروجی به باتری را ببین',
      'ترمیستور باتری (NTC) را بسنج؛ قطع بودن آن شارژ را متوقف می‌کند',
      'سنسور جریان (شنت) را چک کن',
      'با شارژر و کابل سالم دیگر تست کن تا مقصر کابل/آداپتور باشد یا برد'
    ]
  },
  {
    id: 'boot', t: 'بوت نمی‌شود / بوت‌لوپ', icon: '♻️', lesson: 'f-boot-loop', items: [
      'همه‌ی ریل‌های ولتاژ را بسنج (هسته، حافظه، I/O)',
      'کلاک کریستال را با اسیلوسکوپ ببین (موج سالم؟)',
      'خروجی RESET را چک کن؛ اگر همیشه صفر است مدار ریست مقصر است',
      'فلش SPI را با پروگرامر بخوان؛ شناسه‌ی JEDEC را ببین',
      'خطوط SPI (CS، SCK، MOSI، MISO) را از نظر اتصال کوتاه و قطعی بسنج',
      'تغذیه‌ی فلش و آی‌سی اصلی را روی پایه‌ی خودشان بسنج، نه روی ریل',
      'ماسفت/ترانزیستور ریست را چک کن',
      'اگر لاگ بوت داری، آخرین خط قبل از ریست را پیدا کن'
    ]
  },
  {
    id: 'water', t: 'آب‌خورده', icon: '💧', lesson: 'f-water-damage', items: [
      'برق را قطع کن (باتری و آداپتور)',
      'با الکل ایزوپروپیل ۹۹٪ و برس نرم بشور',
      'با هوای گرم و کم‌فشار کامل خشک کن',
      'با ذره‌بین دنبال مسیر سبز/سفید یا خورده بگرد',
      'هر مسیر مشکوک را با بوق بسنج',
      'زیر آی‌سی‌ها و کانکتورها را بازرسی کن',
      'مسیرهای خورده را با سیم نازک بازسازی کن',
      'با منبع محدود تست کن، بعد برق اصلی'
    ]
  },
  {
    id: 'overheat', t: 'داغ می‌شود', icon: '🌡️', lesson: 'f-overheat', items: [
      'با دوربین حرارتی یا شگرد رزین نقطه‌ی داغ را پیدا کن',
      'جریان مصرفی کل برد را با شنت یا منبع محدود بسنج',
      'قطعه‌ی داغ را با هوای گرم بردار و دوباره تست کن',
      'خازن‌های نزدیک قطعه‌ی داغ را از نظر اتصال کوتاه بسنج',
      'ماسفت‌ها و دیودهای سوئیچینگ را چک کن',
      'مسیرهای زیر قطعه‌ی داغ را از نظر اتصال کوتاه ببین',
      'بعد از تعویض، دمای قطعه‌ی نو را ببین (باید خنک بماند)'
    ]
  },
  {
    id: 'adapter', t: 'آداپتور و منبع سوئیچینگ: خروجی صفر', icon: '🔌', lesson: 'f-adp-nopower', items: [
      'ولتاژ خروجی آداپتور را بی‌بار و زیر بار سبک بسنج',
      'فیوز ورودی را در حالت بوق تست کن (باز = فیوز سوخته)',
      'ولتاژ DC روی خازن بزرگ ورودی را بسنج (حدود ۳۱۰ ولت)',
      'پایه‌ی VCC آی‌سی اولیه را ببین (۱۲ تا ۱۶ ولت)',
      'موج پایه‌ی DRIVE آی‌سی را با اسیلوسکوپ ایزوله ببین',
      'مقاومت D-S ماسفت اصلی و مقاومت شنت سورس را بسنج',
      'خازن‌های الکترولیتی ورودی و خروجی را از نظر بادکردگی و ESR ببین',
      'دیود شاتکی خروجی را در حالت دیود تست کن',
      'با منبع محدود ۳۱۰ ولت DC تست کن و خروجی را ببین'
    ]
  },
  {
    id: 'laptop-charge', t: 'شارژر لپ‌تاپ: شارژ نمی‌کند یا خاموش می‌شود', icon: '💻', lesson: 'f-laptop-charger', items: [
      'ولتاژ آداپتور را روی کانکتور DC بسنج (باید ولتاژ اسمی باشد)',
      'پین شناسایی (Sense) کانکتور را چک کن',
      'جک DC و کابل را با تکان دادن از نظر قطعی و شل‌شدن بسنج',
      'ماسفت‌های ورودی و فیوز برد را در حالت بوق تست کن',
      'آی‌سی شارژ و مسیر VBUS را روی پدهای نزدیک کانکتور ببین',
      'خازن‌های ورودی و رگولاتور ۳.۳ ولت را بسنج',
      'خطوط D+/D- و CC در USB-C را از نظر اتصال کوتاه چک کن',
      'با آداپتور و کابل سالم دیگر تست کن تا مقصر کابل/آداپتور باشد'
    ]
  },
  {
    id: 'powerbank', t: 'پاوربانک: شارژ یا خروجی ندارد', icon: '🔋', lesson: 'f-pb-nopower', items: [
      'ولتاژ سلول را جدا و ولتاژ خروجی BMS را بسنج',
      'مقاومت D-S دو ماسفت محافظ (BMS) را در حالت خاموش ببین',
      'پایه‌ی VCC آی‌سی محافظ را بسنج (حدود ولتاژ سلول)',
      'ولتاژ پایه‌ی PROG آی‌سی شارژ را ببین (جریان شارژ را تعیین می‌کند)',
      'مقاومت‌های شناسایی روی خط USB-C (VBUS و CC) را چک کن',
      'پورت USB-C و پدهای آن را از نظر لحیم ترک‌خورده ببین',
      'ولتاژ سلول‌ها را با هم مقایسه کن (اختلاف بیش از ۰.۰۵ ولت = عدم تعادل)',
      'با منبع محدود ۳.۸ ولت و ۱۰۰ میلی‌آمپر تست کن',
      'خروجی ۵ ولت مبدل بوست را زیر بار سبک بسنج'
    ]
  },
  {
    id: 'motor-drive', t: 'موتور و درایور: نمی‌چرخد یا داغ می‌کند', icon: '⚙️', lesson: 'f-motor-hbridge', items: [
      'ولتاژ ریل تغذیه‌ی درایور و موتور را بسنج',
      'ماسفت‌های پل H (یا نیم‌پل) را در حالت خاموش از نظر اتصال کوتاه ببین',
      'گیت‌درایور و مقاومت گیت هر ماسفت را چک کن',
      'دیود هرزگرد و خازن اسنابر را تست کن',
      'شنت جریان و مقاومت سری آن را بسنج',
      'خروجی انکودر یا سنسور هال را با چرخاندن دستی موتور ببین',
      'دمای ماسفت‌ها را بعد از چند ثانیه کار کردن با ترموکوپل ببین',
      'با منبع محدود و پالس تست، جهت چرخش و جریان را ببین'
    ]
  },
  {
    id: 'plc-io', t: 'PLC: ورودی یا خروجی کار نمی‌کند', icon: '🏭', lesson: 'f-plc-load-wiring', items: [
      'ولتاژ ۲۴ ولت تغذیه‌ی PLC و ماژول‌های توسعه را بسنج',
      'چراغ LED ورودی همان کانال را با فعال کردن سنسور ببین',
      'نوع سنسور (PNP/NPN) را با نوع ورودی ماژول بسنج',
      'ولتاژ خروجی سنسور را با مولتی‌متر در حالت فعال ببین',
      'پیوستگی سیم و کانکتور همان کانال را تست کن',
      'خروجی رله‌ای یا ترانزیستوری را با بار سبک تست کن',
      'ارتباط RS485/Modbus و نرخ باد را چک کن',
      'ماژول توسعه را جدا و دوباره جا بزن (باس پشتی)',
      'کد خطای PLC و چراغ RUN/ERR را بخوان'
    ]
  },
  {
    id: 'inverter', t: 'اینورتر و پل IGBT: خروجی ندارد', icon: '⚡', lesson: 'f-plc-vfd', items: [
      'ولتاژ باس DC را بسنج (خازن‌های بزرگ سریع تخلیه شوند)',
      'مقاومت هر IGBT در حالت خاموش را از نظر اتصال کوتاه ببین',
      'درایور گیت و مقاومت گیت هر IGBT را چک کن',
      'اپتوکوپلر یا آی‌سی درایور را تست کن',
      'فیدبک جریان (شنت یا ترانس جریان) را ببین',
      'رله‌ی پیش‌شارژ و مقاومت آن را بسنج',
      'ولتاژ ریل درایور ۱۵ ولت و ریل کنترل ۵ ولت را ببین',
      'با منبع محدود و بار سبک، پالس خروجی را با اسیلوسکوپ ببین'
    ]
  },
  {
    id: 'bms', t: 'BMS و پکیج باتری: قطع می‌کند', icon: '🔌', lesson: 'f-bms-balance', items: [
      'ولتاژ تک‌تک سلول‌ها را بسنج و اختلاف را حساب کن',
      'کانکتور بالانس و سیم‌های سنس را چک کن',
      'ولتاژ ریل تغذیه‌ی BMS را ببین',
      'ماسفت‌های شارژ و دشارژ را از نظر اتصال کوتاه ببین',
      'شنت جریان و مقاومت سری آن را بسنج',
      'کد خطای BMS را از روی LED یا نرم‌افزار بخوان',
      'مقاومت عایق (IMD) و نشتی به بدنه را تست کن',
      'پیش‌شارژ و کنتاکتور اصلی را چک کن',
      'ارتباط CAN/RS485 با پایشگر را ببین'
    ]
  },
  {
    id: 'led-driver', t: 'درایور LED و برد روشنایی: بی‌نور یا سوسو', icon: '💡', lesson: 'f-led-no-light', items: [
      'ولتاژ ورودی و فیوز برد را بسنج',
      'ولتاژ خروجی درایور را زیر بار LED ببین',
      'ریپل خروجی را با اسیلوسکوپ ببین (سوسو = ریپل زیاد)',
      'خازن خروجی و ESR آن را بسنج',
      'سلف و دیود مبدل باک یا بوست را تست کن',
      'مقاومت شنت جریان و آی‌سی درایور را ببین',
      'تریاک/دیمر و مدار فرمان را چک کن',
      'نوار LED را از نظر مسیر سوخته و اتصال کوتاه ببین'
    ]
  },
  {
    id: 'cctv', t: 'دوربین و NVR: تصویر یا شبکه ندارد', icon: '🎥', lesson: 'f-cctv-psu', items: [
      'ولتاژ ۱۲ ولت یا PoE دوربین را بسنج',
      'لنز و فوکوس و IR را با نور کم تست کن',
      'کابل شبکه و کانکتور RJ45 را از نظر قطعی ببین',
      'آدرس IP دوربین را با اسکن شبکه پیدا کن',
      'پورت RTSP و رمز را در مرورگر تست کن',
      'هارد NVR را از نظر سلامت و فضای خالی ببین',
      'ولتاژ تغذیه‌ی NVR و فن آن را بسنج',
      'فریمور دوربین را بررسی و در صورت نیاز ریست کن'
    ]
  },
  {
    id: 'cooker', t: 'لوازم خانگی: کار نمی‌کند یا هیتر گرم نمی‌شود', icon: '🏠', lesson: 'f-kit-kettle-nopower', items: [
      'ولتاژ ورودی و فیوز برد را بسنج',
      'رله‌ی هیتر و کنتاکت آن را در حالت بوق تست کن',
      'المنت هیتر و ترمیستور (NTC) را بسنج',
      'ترموستات و کلید حرارتی را چک کن',
      'موتور و خازن راه‌انداز آن را ببین',
      'سنسور درب و کلید ایمنی را تست کن',
      'ولتاژ ریل ۵ ولت و ۱۲ ولت برد کنترل را ببین',
      'برد را با منبع محدود تست کن و جریان مصرفی را ببین'
    ]
  },
  {
    id: 'tv-power', t: 'تلویزیون: روشن نمی‌شود یا تصویر ندارد', icon: '📺', lesson: 'f-tv-psu', items: [
      'ولتاژ ۵ ولت استندبای و ۱۲ ولت برد تغذیه را بسنج',
      'چراغ استندبای و فرمان POWER را ببین',
      'ولتاژ بک‌لایت و LEDهای نوار را تست کن',
      'برد T-CON و کابل فلت آن را چک کن',
      'خازن‌های الکترولیتی برد تغذیه را از نظر ESR ببین',
      'ماسفت سوئیچینگ و دیود ثانویه را تست کن',
      'ولتاژ ورودی برد اصلی (۳.۳ و ۱.۲ ولت) را ببین',
      'صدا و سیگنال HDMI را با منبع دیگر تست کن'
    ]
  },
  {
    id: 'usb-port', t: 'پورت USB و شارژ ۵ ولت کار نمی‌کند', icon: '🔗', lesson: 'f-usb', items: [
      'ولتاژ ۵ ولت VBUS را روی پد کانکتور بسنج',
      'خطوط D+ و D- را نسبت به زمین بوق بزن (نباید اتصال باشند)',
      'مقاومت‌های سری خطوط داده (۲۲ تا ۳۳ اهم) را بسنج',
      'فیوز یا ماسفت حفاظت VBUS را تست کن',
      'آی‌سی کنترل USB و کلاک آن را چک کن',
      'پایه‌های کانکتور را از نظر لحیم ترک‌خورده ببین',
      'خطوط CC در USB-C را از نظر اتصال کوتاه ببین',
      'با کابل و دستگاه سالم دیگر تست کن'
    ]
  },
  {
    id: 'bootloop', t: 'بوت‌لوپ: دستگاه ری‌استارت می‌کند', icon: '♻️', lesson: 'f-pc-noboot', items: [
      'ولتاژ ریل‌های اصلی را در لحظه‌ی بوت با اسیلوسکوپ ببین',
      'خروجی RESET را چک کن؛ اگر همیشه صفر است مدار ریست مقصر است',
      'کلاک کریستال را با اسیلوسکوپ ببین',
      'فلش SPI را با پروگرامر بخوان و شناسه‌ی JEDEC را ببین',
      'خطوط SPI (CS، SCK، MOSI، MISO) را از نظر اتصال کوتاه بسنج',
      'تغذیه‌ی فلش و آی‌سی اصلی را روی پایه‌ی خودشان بسنج',
      'خازن‌های اطراف هسته و رگولاتور را از نظر ESR ببین',
      'آخرین خط لاگ بوت را قبل از ریست پیدا کن'
    ]
  },
  {
    id: 'no-image', t: 'تصویر ندارد (بک‌لایت یا پنل)', icon: '🖥️', lesson: 'f-backlight', items: [
      'ولتاژ بک‌لایت و LEDهای نوار را با منبع تست ببین',
      'ولتاژ ریل‌های ۱۲ ولت و ۳.۳ ولت برد را بسنج',
      'کابل فلت پنل و کانکتور آن را از نظر قطعی ببین',
      'برد T-CON و ولتاژهای آن را چک کن',
      'ماسفت بک‌لایت و فیوز آن را تست کن',
      'سیگنال LVDS یا eDP را با اسیلوسکوپ ببین',
      'خازن‌های برد تغذیه را از نظر بادکردگی و ESR ببین',
      'پنل را با برد دیگر تست کن تا مقصر پنل یا برد معلوم شود'
    ]
  },
  {
    id: 'no-sound', t: 'صدا ندارد یا خش دارد', icon: '🔊', lesson: 'f-audio-hum', items: [
      'ولتاژ ریل تقویت‌کننده (۵ یا ۱۲ ولت) را بسنج',
      'خروجی آی‌سی تقویت‌کننده را با اسیلوسکوپ ببین',
      'مقاومت بلندگو و پیوستگی مسیر آن را تست کن',
      'خازن‌های کوپلاژ ورودی و خروجی را ببین',
      'رله‌ی حفاظت بلندگو را چک کن',
      'جک هدفون و کنتاکت‌های آن را تست کن',
      'مقاومت‌های فیدبک و پایه‌ی MUTE را ببین',
      'با منبع سیگنال، مسیر ورودی را دنبال کن'
    ]
  },
  {
    id: 'short-rail', t: 'اتصال کوتاه روی ریل تغذیه', icon: '🧯', lesson: 'f-mb-short-12v', items: [
      'مقاومت ریل به زمین را در حالت خاموش بسنج (OL = سالم)',
      'با منبع محدود ۱ ولت و ۱۰۰ میلی‌آمپر جریان بده',
      'قطعه‌ی داغ را با دوربین حرارتی یا رزین پیدا کن',
      'خازن‌های همان ریل را یکی‌یکی جدا و تست کن',
      'ماسفت‌ها و دیودهای سوئیچینگ همان ریل را ببین',
      'آی‌سی‌های بزرگ را با هوای گرم بردار و دوباره بسنج',
      'مسیرهای زیر آی‌سی‌ها را از نظر پل قلع ببین',
      'بعد از رفع اتصال، ریل را با منبع محدود تست کن'
    ]
  }
];

// ---------- بانک ولتاژ ----------
const BENCH_VOLTS = [
  { t: 'ریل‌های تغذیه‌ی رایج', icon: '⚡', rows: [
    ['۵ ولت', 'USB، آداپتور، ورودی رگولاتورها', '۴.۷۵ تا ۵.۲۵ ولت'],
    ['۳.۳ ولت', 'MCU، فلش، سنسورها، منطق دیجیتال', '۳.۲ تا ۳.۴ ولت'],
    ['۱.۸ ولت', 'حافظه‌ی DDR، بخش‌هایی از MCU', '۱.۷۵ تا ۱.۸۵ ولت'],
    ['۱.۲ ولت', 'هسته‌ی پردازنده (Vcore)', '۱.۱۵ تا ۱.۳ ولت'],
    ['۰.۹ ولت', 'هسته‌ی CPU/SoC مدرن', '۰.۸۵ تا ۰.۹۵ ولت']
  ] },
  { t: 'قطعات پرتکرار', icon: '🔧', rows: [
    ['دیود سیلیکونی (1N4148)', 'افت ولتاژ در حالت هدایت', '۰.۶ تا ۰.۷ ولت'],
    ['دیود شاتکی (SS34)', 'افت ولتاژ کم', '۰.۲ تا ۰.۴ ولت'],
    ['LED قرمز', 'ولتاژ روشن شدن', '۱.۸ تا ۲.۲ ولت'],
    ['LED سفید/آبی', 'ولتاژ روشن شدن', '۳.۰ تا ۳.۴ ولت'],
    ['ماسفت N-channel (Vgs روشن)', 'برای روشن شدن کامل', 'بیشتر از ۴.۵ ولت'],
    ['ترانزیستور BJT (Vbe)', 'در حالت فعال', '۰.۶ تا ۰.۷ ولت'],
    ['آی‌سی خطی AMS1117', 'ولتاژ ورودی و افت', 'ورودی ۵ ولت، افت ۱.۱ ولت'],
    ['خازن الکترولیتی (ESR سالم)', 'مقدار معمول', '۰.۰۵ تا ۰.۵ اهم']
  ] }
];

// ---------- کدخوان قطعه ----------
// مقاومت SMD: ۳ رقم (۴۷۲) یا ۴ رقم (۱۰۰۲) یا R (4R7 / R47)
function benchResCode(code) {
  const s = String(code || '').trim().toUpperCase();
  if (!s) return null;
  const fmt = v => {
    const n = Number(v);
    if (!isFinite(n)) return null;
    if (n >= 1e6) return `${+(n / 1e6).toFixed(3)}\u200e MΩ`;
    if (n >= 1e3) return `${+(n / 1e3).toFixed(3)} kΩ`;
    return `${+n.toFixed(3)} Ω`;
  };
  let m;
  if ((m = /^(\d{3})$/.exec(s))) {
    const v = Number(m[1].slice(0, 2)) * Math.pow(10, Number(m[1][2]));
    return { v, label: fmt(v), note: 'سه رقم: دو رقم اول × ۱۰ به توان رقم آخر' };
  }
  if ((m = /^(\d{4})$/.exec(s))) {
    const v = Number(m[1].slice(0, 3)) * Math.pow(10, Number(m[1][3]));
    return { v, label: fmt(v), note: 'چهار رقم: سه رقم اول × ۱۰ به توان رقم آخر (دقت ۱٪)' };
  }
  if ((m = /^(\d)[Rr](\d+)$/.exec(s)) || (m = /^[Rr](\d+)$/.exec(s))) {
    const v = m[2] === undefined ? Number('0.' + m[1]) : Number(m[1] + '.' + m[2]);
    return { v, label: fmt(v), note: 'حرف R جای ممیز است' };
  }
  // کدهای چهاررقمی با ممیز در وسط (مثل 4R70) و کدهای سه‌رقمی مثل 0R5
  if ((m = /^(\d{2})[Rr](\d{1,2})$/.exec(s))) {
    const v = Number(m[1] + '.' + m[2]);
    return { v, label: fmt(v), note: 'حرف R جای ممیز است' };
  }
  if ((m = /^(\d{2})[Rr](\d)$/.exec(s))) {
    const v = Number(m[1] + '.' + m[2]);
    return { v, label: fmt(v), note: 'حرف R جای ممیز است' };
  }
  // کدهایی که روی برد چاپ می‌شوند و ضریب را با حرف می‌نویسند: 10R، 1R، 1K2، 2k2، 1M2
  if ((m = /^(\d+(?:\.\d+)?)([RrKkMm])$/.exec(s))) {
    const mult = { R: 1, r: 1, K: 1e3, k: 1e3, M: 1e6, m: 1e6 }[m[2]];
    const v = Number(m[1]) * mult;
    return { v, label: fmt(v), note: 'ضریب R (اهم)، K (کیلواهم) یا M (مگااهم)' };
  }
  if ((m = /^(\d+)([RrKkMm])(\d+)$/.exec(s))) {
    const mult = { R: 1, r: 1, K: 1e3, k: 1e3, M: 1e6, m: 1e6 }[m[2]];
    const v = Number(m[1] + '.' + m[3]) * mult;
    return { v, label: fmt(v), note: 'حرف جای ممیز است: 1K2 = ۱.۲ کیلواهم' };
  }
  // مقدار خالص بر حسب اهم (مثل «0» برای جامپر)
  if (/^\d+(\.\d+)?$/.test(s)) {
    const v = Number(s);
    return { v, label: fmt(v), note: 'مقدار مستقیم بر حسب اهم' };
  }
  return null;
}

// خازن SMD: سه رقم بر حسب پیکوفاراد (104 = ۱۰۰ نانوفاراد)
function benchCapCode(code) {
  const s = String(code || '').trim().toUpperCase();
  if (!/^\d{3}$/.test(s)) return null;
  const pf = Number(s.slice(0, 2)) * Math.pow(10, Number(s[2]));
  const nf = pf / 1000, uf = nf / 1000;
  const label = (uf >= 1 ? `${+uf.toFixed(2)} µF` : nf >= 1 ? `${+nf.toFixed(2)} nF` : `${+pf.toFixed(1)} pF`) + '\u200e';
  return { pf, label, note: 'سه رقم بر حسب پیکوفاراد: دو رقم اول × ۱۰ به توان رقم آخر' };
}

// سلف SMD: R=ممیز، عدد = میکروهانری (4R7 = ۴.۷ میکروهانری)
function benchIndCode(code) {
  const s = String(code || '').trim().toUpperCase();
  if (!s) return null;
  let m = /^(\d)[Rr](\d)$/.exec(s);
  if (!m) m = /^[Rr](\d+)$/.exec(s);
  if (m) {
    const v = m[2] === undefined ? Number('0.' + m[1]) : Number(m[1] + '.' + m[2]);
    return { v, label: `${v} µH\u200e`, note: 'حرف R جای ممیز؛ مقدار بر حسب میکروهانری' };
  }
  const n = Number(s);
  if (isFinite(n) && n > 0) return { v: n, label: `${n} µH\u200e`, note: 'مقدار بر حسب میکروهانری' };
  return null;
}

// کد رنگی مقاومت (برای مقاومت‌های ترمیستور/سیمی)
const BENCH_COLORS = { 0: 'مشکی', 1: 'قهوه‌ای', 2: 'قرمز', 3: 'نارنجی', 4: 'زرد', 5: 'سبز', 6: 'آبی', 7: 'بنفش', 8: 'خاکستری', 9: 'سفید' };

// ---------- ماشین‌حساب اهم ----------
// ورودی کاربر را به عدد تبدیل می‌کند؛ «4.7k» یا «4700» یا «۴٬۷۰۰» هر سه یکسان‌اند.
function benchNum(v) {
  const s = String(v == null ? '' : v).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٬\s]/g, '').replace(/Ω|اهم|ohm/gi, '').trim();
  if (!s) return null;
  // پسوند واحد اختیاری (F برای خازن، H برای سلف، W/Ω برای توان) نادیده گرفته می‌شود
  const m = /^([0-9]*\.?[0-9]+)([pPnNuUµmMkKrR]?)(?:[fFhHwW])?$/.exec(s);
  if (!m) return null;
  const mult = { p: 1e-12, P: 1e-12, n: 1e-9, N: 1e-9, u: 1e-6, U: 1e-6, 'µ': 1e-6, m: 1e-3, M: 1e6, k: 1e3, K: 1e3, r: 1, R: 1 }[m[2]] || 1;
  const n = Number(m[1]) * mult;
  // خطای شناور را جمع می‌کنیم تا 100n دقیقاً 1e-7 شود نه 1.0000000000000001e-7
  return isFinite(n) && n > 0 ? Number(n.toPrecision(12)) : null;
}
// نمایش خوانای مقاومت: 4.7kΩ / 470Ω / 1.2MΩ
function benchOhm(v) {
  const n = Number(v);
  if (!isFinite(n) || n <= 0) return '—';
  if (n >= 1e6) return `${+(n / 1e6).toFixed(3)} MΩ`;
  if (n >= 1e3) return `${+(n / 1e3).toFixed(3)} kΩ`;
  return `${+n.toFixed(2)} Ω`;
}
const benchVolt = v => (!isFinite(v) || v < 0 ? '—' : `${+Number(v).toFixed(3)} V`);
const benchAmp = a => (!isFinite(a) || a < 0 ? '—' : a >= 1 ? `${+a.toFixed(3)} A` : a >= 1e-3 ? `${+(a * 1e3).toFixed(2)} mA` : `${+(a * 1e6).toFixed(1)} µA`);
const benchWatt = w => (!isFinite(w) || w < 0 ? '—' : w >= 1 ? `${+w.toFixed(3)} W` : `${+(w * 1e3).toFixed(1)} mW`);

// قانون اهم: دو مقدار از سه مقدار (ولتاژ، جریان، مقاومت) را بده، سومی را می‌گیریم.
function benchOhmLaw(V, I, R) {
  const n = [V, I, R].filter(x => x != null && isFinite(x)).length;
  if (n < 2) return null;
  if (V == null) V = I * R;
  else if (I == null) I = R ? V / R : null;
  else if (R == null) R = I ? V / I : null;
  if (V == null || I == null || R == null) return null;
  return { V, I, R, P: V * I };
}

// تقسیم ولتاژ: ولتاژ خروجی روی مقاومت پایین (R2) در یک زنجیره‌ی سری
function benchDivider(Vin, R1, R2) {
  if (![Vin, R1, R2].every(x => x != null && isFinite(x)) || R1 + R2 <= 0) return null;
  const I = Vin / (R1 + R2);
  return { Vout: Vin * R2 / (R1 + R2), I, P1: I * I * R1, P2: I * I * R2 };
}

// کد رنگ مقاومت: ۳ یا ۴ نوار (نوار آخر = ضریب خطا) ← مقدار اهم
const BENCH_TOL = { 'طلایی': 5, 'نقره‌ای': 10, 'بدون': 20 };
const BENCH_COLOR_ORDER = ['مشکی', 'قهوه‌ای', 'قرمز', 'نارنجی', 'زرد', 'سبز', 'آبی', 'بنفش', 'خاکستری', 'سفید'];
// ضریب: مقاومت ۴ نوار «سه رقم + ضریب + خطا» است، پس نوار چهارم ضریب است.
// جدول خطا با نام‌های فارسی نوشته شده؛ نویسه‌های هم‌شکل عربی/فارسی را یکسان می‌کنیم.
function benchColorCode(bands) {
  if (!Array.isArray(bands) || bands.length < 3) return null;
  const n = bands.length;
  const isThree = n === 3;
  const digitCount = isThree ? 2 : n === 4 ? 2 : 3;   // ۴ نوار: دو رقم + ضریب + خطا
  const multAt = isThree ? 2 : n === 4 ? 2 : 3;   // ۴ نوار: سه رقم + ضریب + خطا
  const nm = b => String(b || "").replace(/ي/g, "ی").replace(/ك/g, "ک").trim();
  const order = BENCH_COLOR_ORDER.map(nm);
  const digitIdx = bands.slice(0, digitCount).map(b => order.indexOf(nm(b)));
  if (digitIdx.some(x => x < 0)) return null;
  const multIdx = order.indexOf(nm(bands[multAt]));
  if (multIdx < 0) return null;
  const v = Number(digitIdx.join("")) * Math.pow(10, multIdx);
  const tolKey = nm(bands[n - 1]);
  const tolTable = Object.fromEntries(Object.keys(BENCH_TOL).map(k => [nm(k), BENCH_TOL[k]]));
  return { v, tol: isThree ? null : (tolTable[tolKey] || null) };
}

// ---------- مقاومت LED و خازن ----------
// جریان امن LED: ۲ میلی‌آمپر برای LED کوچک، ۲۰ میلی‌آمپر برای LED معمولی
const BENCH_LED_I = { small: 2e-3, std: 20e-3 };
// R = (Vs − Vf) ÷ I · توان R = (Vs − Vf) × I
function benchLedResistor(Vs, Vf, I) {
  if (![Vs, Vf, I].every(x => x != null && isFinite(x)) || I <= 0) return null;
  const drop = Vs - Vf;
  if (drop <= 0) return { drop, R: 0, P: 0, ok: false };
  return { drop, R: drop / I, P: drop * I, ok: true };
}
// نزدیک‌ترین مقدار مقاومت استاندارد E12 (۱، ۱.۲، ۱.۵، ۱.۸، ۲.۲، ۲.۷، ۳.۳، ۳.۹، ۴.۷، ۵.۶، ۶.۸، ۸.۲)
const BENCH_E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
function benchE12(v) {
  if (!isFinite(v) || v <= 0) return null;
  const exp = Math.floor(Math.log10(v));
  let best = null, bestD = Infinity;
  for (const e of [exp - 1, exp, exp + 1]) {
    for (const m of BENCH_E12) {
      const c = m * Math.pow(10, e);
      // معیار نسبی (چند برابر)، نه تفاضل مطلق: در محدوده‌ی ۳۹۰ تا ۴۷۰ مقدار استاندارد ۳۹۰ است
      const d = Math.abs(c - v) / v;
      if (d < bestD - 1e-12) { bestD = d; best = c; }
    }
  }
  return best;
}
// خازن: ثابت زمانی τ = R × C و پاسخ فرکانسی fc = 1 ÷ (2πRC)
function benchRc(R, C) {
  if (![R, C].every(x => x != null && isFinite(x)) || R <= 0 || C <= 0) return null;
  return { tau: R * C, fc: 1 / (2 * Math.PI * R * C) };
}
const benchFarad = c => (!isFinite(c) || c <= 0 ? '—' : c >= 1e-3 ? `${+(c * 1e3).toFixed(2)} mF` : c >= 1e-6 ? `${+(c * 1e6).toFixed(2)} µF` : c >= 1e-9 ? `${+(c * 1e9).toFixed(1)} nF` : `${+(c * 1e12).toFixed(1)} pF`);
const benchTime = t => (!isFinite(t) || t < 0 ? '—' : t >= 1 ? `${+t.toFixed(3)} s` : t >= 1e-3 ? `${+(t * 1e3).toFixed(2)} ms` : t >= 1e-6 ? `${+(t * 1e6).toFixed(1)} µs` : `${+(t * 1e9).toFixed(1)} ns`);
const benchFreq = f => (!isFinite(f) || f <= 0 ? '—' : f >= 1e6 ? `${+(f / 1e6).toFixed(3)} MHz` : f >= 1e3 ? `${+(f / 1e3).toFixed(2)} kHz` : `${+f.toFixed(1)} Hz`);

function benchLedCalc(host) {
  host.innerHTML = `<section class="pbox">
      <h2>💡 مقاومت LED</h2>
      <div class="jobform">
        <input id="lVs" class="search" type="text" inputmode="decimal" placeholder="ولتاژ منبع (V) — مثلاً 5" aria-label="ولتاژ منبع">
        <input id="lVf" class="search" type="text" inputmode="decimal" placeholder="ولتاژ LED (V) — مثلاً 2" aria-label="ولتاژ LED">
        <select id="lI" class="search" aria-label="جریان LED">
          <option value="20">۲۰ میلی‌آمپر (LED معمولی)</option>
          <option value="2">۲ میلی‌آمپر (LED کوچک/کم‌نور)</option>
        </select>
      </div>
      <div id="ledout" class="codeout"></div>
    </section>
    <section class="pbox"><h2>🔋 خازن و ثابت زمانی</h2>
      <div class="jobform">
        <input id="rcR" class="search" type="text" inputmode="decimal" placeholder="مقاومت (Ω) — مثلاً 10k" aria-label="مقاومت">
        <input id="rcC" class="search" type="text" inputmode="decimal" placeholder="خازن (F) — مثلاً 100n" aria-label="خازن">
      </div>
      <div id="rcout" class="codeout"></div>
    </section>
    <section class="pbox"><h2>📖 راهنمای کوتاه</h2>
      <ul class="codehelp">
        <li><b>مقاومت LED:</b> R = (ولتاژ منبع − ولتاژ LED) ÷ جریان. ولتاژ LED قرمز/زرد ~۲ ولت، آبی/سفید ~۳.۲ ولت.</li>
        <li><b>توان مقاومت:</b> P = (ولتاژ منبع − ولتاژ LED) × جریان؛ مقاومت را با حداقل دو برابر آن انتخاب کن.</li>
        <li><b>مقدار استاندارد:</b> نزدیک‌ترین مقدار E12 (۱٪ خطا) — کمی بزرگ‌تر بهتر است تا جریان کمتر شود.</li>
        <li><b>ثابت زمانی:</b> τ = R × C؛ پس از ۵τ خازن تقریباً کامل شارژ می‌شود. fc = ۱ ÷ (۲πRC) فرکانس قطع فیلتر است.</li>
        <li><b>واحد خازن:</b> «100n»، «0.1u»، «470p» یا «10uF» بنویس.</li>
      </ul>
    </section>`;
  const ledOut = document.getElementById('ledout');
  const runLed = () => {
    const Vs = benchNum(document.getElementById('lVs').value);
    const Vf = benchNum(document.getElementById('lVf').value);
    const I = Number(document.getElementById('lI').value) / 1000;
    const r = benchLedResistor(Vs, Vf, I);
    if (!r) { ledOut.innerHTML = '<p class="muted">ولتاژ منبع و ولتاژ LED را بنویس.</p>'; return; }
    if (!r.ok) { ledOut.innerHTML = '<p class="bad">ولتاژ منبع باید از ولتاژ LED بیشتر باشد.</p>'; return; }
    const e12 = benchE12(r.R);
    ledOut.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">${benchOhm(r.R)}</span>
      <small class="muted">ولتاژ روی مقاومت: ${benchVolt(r.drop)} · جریان: ${benchAmp(I)} · توان: ${benchWatt(r.P)} (حداقل ${benchWatt(r.P * 2)})</small>
      <small class="muted">نزدیک‌ترین مقدار استاندارد: <b dir="ltr">${benchOhm(e12)}</b></small></div>`;
  };
  ['lVs', 'lVf', 'lI'].forEach(id => { const el = document.getElementById(id); el.oninput = runLed; el.onchange = runLed; });
  runLed();

  const rcOut = document.getElementById('rcout');
  const runRc = () => {
    const R = benchNum(document.getElementById('rcR').value);
    const C = benchNum(document.getElementById('rcC').value);
    const r = benchRc(R, C);
    if (!r) { rcOut.innerHTML = '<p class="muted">مقاومت و خازن را بنویس.</p>'; return; }
    rcOut.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">τ = ${benchTime(r.tau)}</span>
      <small class="muted">شارژ کامل ≈ ${benchTime(r.tau * 5)} · فرکانس قطع: ${benchFreq(r.fc)}</small>
      <small class="muted">خازن: ${benchFarad(C)} · مقاومت: ${benchOhm(R)}</small></div>`;
  };
  ['rcR', 'rcC'].forEach(id => document.getElementById(id).oninput = runRc);
  runRc();
}

// ---------- رگولاتور خطی ----------
// LDO/خطی: ولتاژ ورودی باید حداقل «ولتاژ افت» بالاتر از خروجی باشد (۲ ولت برای 78xx، ۱.۱ ولت برای AMS1117)
const BENCH_REG_DROPOUT = { '7805': 2, '7812': 2, 'AMS1117': 1.1, 'LM1117': 1.1, 'LM317': 1.5 };
// افت روی رگولاتور: Vin − Vout · توان تلف‌شده: (Vin − Vout) × I
function benchRegulator(Vin, Vout, I, dropout) {
  if (![Vin, Vout, I].every(x => x != null && isFinite(x)) || I < 0) return null;
  const drop = Vin - Vout;
  const need = dropout == null ? 0 : dropout;
  return {
    drop, headroom: drop - need,
    pReg: drop * I, pOut: Vout * I, pIn: Vin * I,
    eff: Vin > 0 ? Vout / Vin * 100 : null,
    ok: drop >= need,
  };
}
// خازن صافی: C = I ÷ (2 × f × Vripple) برای یکسوساز تمام‌موج (f = 100Hz از برق 50Hz)
function benchFilterCap(I, Vripple, f) {
  if (![I, Vripple].every(x => x != null && isFinite(x)) || I <= 0 || Vripple <= 0) return null;
  const ff = f || 100;
  return { c: I / (2 * ff * Vripple), f: ff };
}

function benchRegCalc(host) {
  host.innerHTML = `<section class="pbox">
      <h2>🔌 رگولاتور خطی</h2>
      <div class="jobform">
        <input id="rVin" class="search" type="text" inputmode="decimal" placeholder="ولتاژ ورودی (V) — مثلاً 12" aria-label="ولتاژ ورودی">
        <input id="rVout" class="search" type="text" inputmode="decimal" placeholder="ولتاژ خروجی (V) — مثلاً 5" aria-label="ولتاژ خروجی">
        <input id="rI" class="search" type="text" inputmode="decimal" placeholder="جریان بار (A) — مثلاً 0.5" aria-label="جریان بار">
        <select id="rType" class="search" aria-label="نوع رگولاتور">
          <option value="7805">78xx (افت ۲ ولت)</option>
          <option value="AMS1117">AMS1117 / LM1117 (افت ۱.۱ ولت)</option>
          <option value="LM317">LM317 (افت ۱.۵ ولت)</option>
        </select>
      </div>
      <div id="regout" class="codeout"></div>
    </section>
    <section class="pbox"><h2>📖 راهنمای کوتاه</h2>
      <ul class="codehelp">
        <li><b>ولتاژ افت:</b> رگولاتور خطی برای تنظیم درست، ورودی‌ای حداقل به‌اندازه‌ی «ولتاژ افت» بالاتر از خروجی می‌خواهد — ۷۸xx حدود ۲ ولت، AMS1117 حدود ۱.۱ ولت.</li>
        <li><b>توان تلف‌شده:</b> P = (Vin − Vout) × I. همین عدد تعیین می‌کند رگولاتور چقدر گرم می‌شود؛ ۷۸xx در بسته‌ی TO-220 بدون هیت‌سینک معمولاً تا ۱ وات را تحمل می‌کند.</li>
        <li><b>بازده:</b> η = Vout ÷ Vin × ۱۰۰٪ — رگولاتور خطی همه‌ی اضافه‌ی ولتاژ را به گرما می‌دهد، پس برای اختلاف زیاد بهتر است از باک (سوئیچینگ) استفاده کنی.</li>
        <li><b>خازن صافی:</b> C = I ÷ (۲ × f × Vripple)؛ برای یکسوساز تمام‌موج با برق ۵۰ هرتز، f = ۱۰۰ هرتز است.</li>
      </ul>
    </section>`;
  const out = document.getElementById('regout');
  const run = () => {
    const Vin = benchNum(document.getElementById('rVin').value);
    const Vout = benchNum(document.getElementById('rVout').value);
    const I = benchNum(document.getElementById('rI').value);
    const dropout = BENCH_REG_DROPOUT[document.getElementById('rType').value] || 0;
    const r = benchRegulator(Vin, Vout, I, dropout);
    if (!r) { out.innerHTML = '<p class="muted">ولتاژ ورودی، خروجی و جریان بار را بنویس.</p>'; return; }
    if (r.drop <= 0) { out.innerHTML = '<p class="bad">ولتاژ ورودی باید از ولتاژ خروجی بیشتر باشد.</p>'; return; }
    const heat = r.pReg > 1 ? ' — گرمای زیاد، هیت‌سینک لازم است' : '';
    out.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">${benchWatt(r.pReg)}</span>
      <small class="muted">افت ولتاژ: ${benchVolt(r.drop)} · حاشیه‌ی تنظیم: ${benchVolt(r.headroom)}${r.ok ? '' : ' — کم است، رگولاتور تنظیم نمی‌کند'}</small>
      <small class="muted">توان خروجی: ${benchWatt(r.pOut)} · بازده: ${r.eff == null ? '—' : +r.eff.toFixed(1) + '٪'}${heat}</small>
      <small class="muted">جریان بار: ${benchAmp(I)} · خازن صافی پیشنهادی: ${benchFarad(benchFilterCap(I, 0.5, 100).c)}</small></div>`;
  };
  ['rVin', 'rVout', 'rI', 'rType'].forEach(id => { const el = document.getElementById(id); el.oninput = run; el.onchange = run; });
  run();
}

function benchCalc(host) {
  host.innerHTML = `<section class="pbox">
      <h2>🧮 ماشین‌حساب اهم</h2>
      <div class="chipbar" role="group" aria-label="نوع محاسبه">
        <button class="cchip on" data-calc="ohm" aria-pressed="true">⚡ قانون اهم</button>
        <button class="cchip" data-calc="div" aria-pressed="false">🔀 تقسیم ولتاژ</button>
        <button class="cchip" data-calc="led" aria-pressed="false">💡 LED و خازن</button>
        <button class="cchip" data-calc="reg" aria-pressed="false">🔌 رگولاتور خطی</button>
      </div>
      <div id="calcbody"></div>
    </section>
    <section class="pbox"><h2>📖 راهنمای کوتاه</h2>
      <ul class="codehelp">
        <li><b>قانون اهم:</b> V = I × R — دو عدد را بده، سومی حساب می‌شود. توان هم از P = V × I.</li>
        <li><b>تقسیم ولتاژ:</b> Vout = Vin × R2 ÷ (R1 + R2) — R2 همان مقاومتی است که خروجی رویش برداشته می‌شود.</li>
        <li><b>توان مقاومت:</b> P = I² × R؛ مقاومت را با حداقل دو برابر توان محاسبه‌شده انتخاب کن.</li>
        <li><b>واحدها:</b> می‌توانی «4.7k»، «4700»، «2.2M» یا «10m» بنویسی (m = میلی، M = مگا).</li>
      </ul>
    </section>`;
  const body = document.getElementById('calcbody');
  const drawOhm = () => {
    body.innerHTML = `<div class="jobform">
        <input id="cV" class="search" type="text" inputmode="decimal" placeholder="ولتاژ (V) — مثلاً 5" aria-label="ولتاژ">
        <input id="cI" class="search" type="text" inputmode="decimal" placeholder="جریان (A) — مثلاً 0.5" aria-label="جریان">
        <input id="cR" class="search" type="text" inputmode="decimal" placeholder="مقاومت (Ω) — مثلاً 4.7k" aria-label="مقاومت">
      </div>
      <div id="calcout" class="codeout"></div>`;
    const out = document.getElementById('calcout');
    const run = () => {
      const V = benchNum(document.getElementById('cV').value), I = benchNum(document.getElementById('cI').value), R = benchNum(document.getElementById('cR').value);
      const r = benchOhmLaw(V, I, R);
      if (!r) { out.innerHTML = '<p class="muted">دو مقدار را بنویس تا سومی حساب شود.</p>'; return; }
      out.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">${benchVolt(r.V)} · ${benchAmp(r.I)} · ${benchOhm(r.R)}</span>
        <small class="muted">توان: ${benchWatt(r.P)} — مقاومت با توان حداقل ${benchWatt(r.P * 2)} انتخاب کن</small></div>`;
    };
    ['cV', 'cI', 'cR'].forEach(id => document.getElementById(id).oninput = run);
    run();
  };
  const drawDiv = () => {
    body.innerHTML = `<div class="jobform">
        <input id="dV" class="search" type="text" inputmode="decimal" placeholder="ولتاژ ورودی (V) — مثلاً 12" aria-label="ولتاژ ورودی">
        <input id="dR1" class="search" type="text" inputmode="decimal" placeholder="مقاومت بالا R1 (Ω) — مثلاً 10k" aria-label="مقاومت بالا">
        <input id="dR2" class="search" type="text" inputmode="decimal" placeholder="مقاومت پایین R2 (Ω) — مثلاً 4.7k" aria-label="مقاومت پایین">
      </div>
      <div id="calcout" class="codeout"></div>`;
    const out = document.getElementById('calcout');
    const run = () => {
      const V = benchNum(document.getElementById('dV').value), R1 = benchNum(document.getElementById('dR1').value), R2 = benchNum(document.getElementById('dR2').value);
      const r = benchDivider(V, R1, R2);
      if (!r) { out.innerHTML = '<p class="muted">ولتاژ ورودی و هر دو مقاومت را بنویس.</p>'; return; }
      out.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">${benchVolt(r.Vout)}</span>
        <small class="muted">جریان زنجیره: ${benchAmp(r.I)} · توان R1: ${benchWatt(r.P1)} · توان R2: ${benchWatt(r.P2)}</small></div>`;
    };
    ['dV', 'dR1', 'dR2'].forEach(id => document.getElementById(id).oninput = run);
    run();
  };
  host.querySelectorAll('[data-calc]').forEach(b => b.onclick = () => {
    host.querySelectorAll('[data-calc]').forEach(x => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    if (b.dataset.calc === 'ohm') drawOhm();
    else if (b.dataset.calc === 'div') drawDiv();
    else if (b.dataset.calc === 'led') benchLedCalc(body);
    else benchRegCalc(body);
  });
  drawOhm();
}

// ---------- صفحه‌ی کارگاه ----------
async function benchPage(tab) {
  const T = ['check', 'jobs', 'ref', 'code', 'calc'].includes(tab) ? tab : 'check';
  app.innerHTML = `<h1>🧰 کارگاه تعمیرکار</h1>
  <p class="lead">ابزارهای روزمره‌ی میز کار: چک‌لیست تعمیر، دفتر کار، بانک ولتاژ، کدخوان قطعه و ماشین‌حساب اهم. داده‌های تو فقط روی همین دستگاه ذخیره می‌شود.</p>
  <div class="chipbar" role="group" aria-label="بخش‌های کارگاه">
    ${[['check', '✅ چک‌لیست'], ['jobs', '📓 دفتر کار'], ['ref', '⚡ بانک ولتاژ'], ['code', '🔢 کدخوان قطعه'], ['calc', '🧮 ماشین‌حساب اهم']].map(([k, t]) => `<a class="cchip ${T === k ? 'on' : ''}" href="#/bench/${k}">${t}</a>`).join('')}
  </div>
  <div id="benchbody"></div>`;
  const host = document.getElementById('benchbody');
  if (T === 'check') benchCheck(host);
  else if (T === 'jobs') benchJobs(host);
  else if (T === 'ref') benchRef(host);
  else if (T === 'calc') benchCalc(host);
  else benchCode(host);
  setTitle('کارگاه تعمیرکار');
}

// ---------- ۱) چک‌لیست تعمیر ----------
function benchCheck(host) {
  const state = benchLoad(BENCH_KEY.checks);            // { [listId]: { [index]: true } }
  const cur = (state.__cur && state.__cur.id) || BENCH_LISTS[0].id;
  const list = BENCH_LISTS.find(x => x.id === cur) || BENCH_LISTS[0];
  const done = state[list.id] || {};
  const n = list.items.filter((_, i) => done[i]).length;
  host.innerHTML = `<div class="benchbar">
      <label class="muted" for="benchlist">دستگاه:</label>
      <select id="benchlist" class="search" aria-label="انتخاب چک‌لیست">
        ${BENCH_LISTS.map(x => `<option value="${x.id}" ${x.id === list.id ? 'selected' : ''}>${x.icon} ${esc(x.t)}</option>`).join('')}
      </select>
      <span class="benchprog" id="benchprog"></span>
    </div>
    <ol class="checklist" id="checklist">
      ${list.items.map((it, i) => `<li><label class="chk"><input type="checkbox" data-i="${i}" ${done[i] ? 'checked' : ''}>
        <span>${esc(it)}</span></label></li>`).join('')}
    </ol>
    <div class="benchlesson" id="benchlesson"></div>
    <p class="muted">این فهرست را می‌توانی در حین تعمیر تیک بزنی؛ تیک‌ها ذخیره می‌شوند تا کار را نصفه رها نکنی.</p>
    <div class="benchacts"><button class="copy" id="benchreset">پاک کردن تیک‌های این دستگاه</button></div>`;
  const prog = document.getElementById('benchprog');
  // پیوند سناریو به درس بخش ۷: عنوان و لینک درس همان سناریو
  const lessonOf = async () => {
    if (!list.lesson || typeof faultsLoad !== 'function') return null;
    try {
      const all = await faultsLoad();
      return all.find(x => x.id === list.lesson) || null;
    } catch { return null; }
  };
  let cnt = list.items.filter((_, i) => done[i]).length;
  const drawProg = () => { prog.textContent = `${cnt} از ${list.items.length} انجام شد`; prog.className = 'benchprog' + (cnt === list.items.length ? ' ok' : ''); };
  drawProg();
  host.querySelectorAll('#checklist input').forEach(cb => cb.onchange = () => {
    const st = benchLoad(BENCH_KEY.checks);
    st[list.id] = st[list.id] || {};
    if (cb.checked) st[list.id][cb.dataset.i] = true; else delete st[list.id][cb.dataset.i];
    st.__cur = { id: list.id };
    benchSave(BENCH_KEY.checks, st);
    cnt = list.items.filter((_, i) => st[list.id][i]).length;
    drawProg();
  });
  document.getElementById('benchlist').onchange = e => {
    const st = benchLoad(BENCH_KEY.checks); st.__cur = { id: e.target.value }; benchSave(BENCH_KEY.checks, st);
    benchPage('check');
  };
  document.getElementById('benchreset').onclick = () => {
    const st = benchLoad(BENCH_KEY.checks); delete st[list.id]; benchSave(BENCH_KEY.checks, st); benchPage('check');
  };
  lessonOf().then(f => {
    const box = document.getElementById('benchlesson');
    if (!box || !f) return;
    box.innerHTML = `<a class="benchlesson-link" href="#/faults/${encodeURIComponent(f.id)}">
      <span class="bl-ico">${f.icon || '📘'}</span>
      <span class="bl-txt"><b>درس گام‌به‌گام همین سناریو</b><small>${esc(f.fa)}</small></span>
      <span class="bl-go">↗</span></a>`;
  });
}

// ---------- ۲) دفتر کار ----------
function benchJobs(host) {
  const jobs = benchLoad(BENCH_KEY.jobs);
  host.innerHTML = `<section class="pbox">
      <h2>📓 ثبت تعمیر تازه</h2>
      <div class="jobform">
        <input id="jdev" class="search" type="text" placeholder="دستگاه یا برد: مثلاً لپ‌تاپ ASUS X540" aria-label="دستگاه">
        <input id="jsym" class="search" type="text" placeholder="علامت خرابی: روشن نمی‌شود، شارژ نمی‌کند…" aria-label="علامت خرابی">
        <input id="jfix" class="search" type="text" placeholder="تعمیر انجام‌شده: تعویض خازن C31" aria-label="تعمیر">
        <input id="jcost" class="search" type="number" min="0" step="1000" placeholder="هزینه (تومان)" aria-label="هزینه">
        <input id="jmin" class="search" type="number" min="0" step="5" placeholder="زمان (دقیقه)" aria-label="زمان">
        <button class="btn" id="jadd">➕ ثبت</button>
      </div>
      <p class="muted" id="jerr"></p>
    </section>
    <section class="pbox"><h2>🕘 تعمیرهای من</h2><div id="joblist"></div></section>`;
  const err = document.getElementById('jerr');
  const draw = () => {
    const js = benchLoad(BENCH_KEY.jobs);
    const box = document.getElementById('joblist');
    if (!js.length) { box.innerHTML = '<div class="empty">هنوز تعمیری ثبت نکرده‌ای. اولین کارت را بالا اضافه کن تا سابقه‌ات ساخته شود.</div>'; return; }
    const total = js.reduce((a, j) => a + (Number(j.cost) || 0), 0);
    const mins = js.reduce((a, j) => a + (Number(j.min) || 0), 0);
    box.innerHTML = `<p class="muted">${js.length} تعمیر · جمع هزینه ${total.toLocaleString('fa-IR')} تومان · ${mins.toLocaleString('fa-IR')} دقیقه کار</p>
      <ul class="joblist">${js.map(j => `<li>
        <div><b>${esc(j.dev || '—')}</b> <small class="muted">${esc(j.date || '')}</small>
          <div class="muted">${esc(j.sym || '')}</div>
          <div>🔧 ${esc(j.fix || '')}</div>
          ${(j.cost || j.min) ? `<small class="muted">${j.cost ? `${Number(j.cost).toLocaleString('fa-IR')} تومان` : ''}${j.cost && j.min ? ' · ' : ''}${j.min ? `${Number(j.min).toLocaleString('fa-IR')} دقیقه` : ''}</small>` : ''}
        </div>
        <button class="copy" data-del="${j.id}" aria-label="حذف">🗑</button>
      </li>`).join('')}</ul>`;
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      benchSave(BENCH_KEY.jobs, benchLoad(BENCH_KEY.jobs).filter(x => x.id !== b.dataset.del));
      draw();
    });
  };
  draw();
  document.getElementById('jadd').onclick = () => {
    const dev = document.getElementById('jdev').value.trim();
    const sym = document.getElementById('jsym').value.trim();
    const fix = document.getElementById('jfix').value.trim();
    if (!dev && !fix) { err.textContent = 'دستگاه یا تعمیر انجام‌شده را بنویس.'; return; }
    err.textContent = '';
    const js = benchLoad(BENCH_KEY.jobs);
    js.unshift({ id: benchId(), date: benchToday(), dev, sym, fix, cost: document.getElementById('jcost').value, min: document.getElementById('jmin').value });
    benchSave(BENCH_KEY.jobs, js);
    document.getElementById('jdev').value = ''; document.getElementById('jsym').value = '';
    document.getElementById('jfix').value = ''; document.getElementById('jcost').value = ''; document.getElementById('jmin').value = '';
    draw();
  };
}

// ---------- ۳) بانک ولتاژ ----------
function benchRef(host) {
  host.innerHTML = BENCH_VOLTS.map(g => `<section class="pbox">
      <h2>${g.icon} ${esc(g.t)}</h2>
      <div class="reftable" role="table">
        ${g.rows.map(r => `<div class="refrow" role="row"><b role="cell">${esc(r[0])}</b><span class="muted" role="cell">${esc(r[1])}</span><code role="cell">${esc(r[2])}</code></div>`).join('')}
      </div>
    </section>`).join('') + `<p class="muted">این اعداد مرجع تقریبی‌اند؛ برای قطعه‌ی خاص خودت دیتاشیت را ببین.</p>`;
}

// ---------- ۴) کدخوان قطعه ----------
function benchCode(host) {
  host.innerHTML = `<section class="pbox">
      <h2>🔢 کد خوانده‌شده روی قطعه را بنویس</h2>
      <div class="jobform">
        <input id="cinput" class="search" type="text" placeholder="مثلاً 472 یا 4R7 یا 104" aria-label="کد قطعه" autocomplete="off">
        <div class="seg" role="group" aria-label="نوع قطعه">
          <button data-ct="r" class="on">مقاومت</button><button data-ct="c">خازن</button><button data-ct="l">سلف</button>
        </div>
      </div>
      <div id="cout" class="codeout"></div>
    </section>
    <section class="pbox"><h2>📖 راهنمای کد</h2>
      <ul class="codehelp">
        <li><b>مقاومت سه‌رقمی:</b> ۴۷۲ = ۴۷ × ۱۰² = ۴.۷ کیلواهم</li>
        <li><b>مقاومت چهاررقمی:</b> ۱۰۰۲ = ۱۰۰ × ۱۰² = ۱۰ کیلواهم (دقت ۱٪)</li>
        <li><b>ممیز:</b> حرف R جای ممیز است؛ 4R7 = ۴.۷ اهم · R47 = ۰.۴۷ اهم</li>
        <li><b>خازن:</b> سه رقم بر حسب پیکوفاراد؛ ۱۰۴ = ۱۰۰ نانوفاراد = ۰.۱ میکروفاراد</li>
        <li><b>سلف:</b> مقدار بر حسب میکروهانری؛ 4R7 = ۴.۷ میکروهانری</li>
        <li><b>رنگ‌ها:</b> ${Object.entries(BENCH_COLORS).map(([k, v]) => `${k} ${v}`).join(' · ')}</li>
      </ul>
    </section>`;
  let type = 'r';
  const inp = document.getElementById('cinput'), out = document.getElementById('cout');
  const draw = () => {
    const s = inp.value.trim();
    if (!s) { out.innerHTML = '<p class="muted">کد را بنویس تا مقدارش را بگویی.</p>'; return; }
    const r = type === 'r' ? benchResCode(s) : type === 'c' ? benchCapCode(s) : benchIndCode(s);
    if (!r) { out.innerHTML = `<p class="bad">«${esc(s)}» کد معتبری برای ${type === 'r' ? 'مقاومت' : type === 'c' ? 'خازن' : 'سلف'} نیست.</p>`; return; }
    out.innerHTML = `<div class="codecard"><span class="codeval" dir="ltr">${esc(r.label)}</span><small class="muted">${esc(r.note)}</small></div>`;
  };
  inp.oninput = draw;
  host.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => {
    type = b.dataset.ct;
    host.querySelectorAll('[data-ct]').forEach(x => x.classList.toggle('on', x === b));
    draw();
  });
  draw();
}
