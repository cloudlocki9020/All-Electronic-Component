// «تست گرم و سرد» و «دیتاشیت» هر قطعه — راهنمای کوتاه و قابل‌فهم
// توابع خالص (بدون DOM) تا در تست‌های Node هم قابل آزمون باشند.
// thermalTest(p) آرایه‌ای از گام‌ها برمی‌گرداند: [{ t: 'عنوان', d: 'توضیح' }, ...]

const TH_RULES = [
  // آی‌سی‌ها و ماژول‌ها اول: نامشان ممکن است «مقاومت/سلف» یا کلمه‌ی دیگری داشته باشد
  { re: /(ic|pmic|mcu|soc|phy|regulator|رگولاتور|controller|کنترلر|driver|درایور|codec|کدک|amplifier|amp|op-?amp|sensor|سنسور|flash|eeprom|emmc|sdram|ddr|battery|باتری|module|ماژول|shield|شیلد|converter|مبدل|charger|شارژ|timer|logic|shift|comparator|dac|adc)/i, kind: 'ic' },
  { re: /capacitor|خازن|mlcc|electrolytic|polymer|tantalum|supercap/i, kind: 'cap' },
  { re: /resistor|مقاومت|trimmer|potentiometer|thermistor|ntc|شنت/i, kind: 'res' },
  { re: /inductor|سلف|choke|ferrite|bead|transformer|ترانس|coil/i, kind: 'ind' },
  { re: /mosfet|ماسفت|bjt|transistor|ترانزیستور|diode|دیود|led|tvs|zener|triac|thyristor|scr/i, kind: 'semi' },
  { re: /crystal|کریستال|oscillator|نوسان|tcxo/i, kind: 'xtal' },
  { re: /connector|کانکتور|socket|سوکت|jack|fpc|btb|sim|usb|rj45|hdmi|slot|fuse|فیوز|relay|رله/i, kind: 'conn' }
];

function thKind(p) {
  const parts = [
    (p && p.en) || '',
    (p && p.fa) || '',
    (p && p.pack) || ''
  ].join(' ').toLowerCase();
  // نام و نام فارسی و پکیج ملاک‌اند؛ توضیح متن ممکن است کلمه‌ی «مقاومت» را داشته باشد و نتیجه را خراب کند
  for (const r of TH_RULES) if (r.re.test(parts)) return r.kind;
  const cat = { r: 'res', k: 'cap', l: 'ind', d: 'semi', t: 'semi', u: 'ic', m: 'conn', q: 'xtal', b: 'ind', f: 'conn', y: 'conn' }[p && p.cat];
  return cat || 'ic';
}

function thermalTest(p) {
  const name = (p && (p.fa || p.en)) || 'قطعه';
  const k = thKind(p);
  const hot = 'با هوای گرم یا هویه (بدون تماس) دمای ناحیه را آرام تا حدود ۷۰ تا ۸۰ درجه بالا ببر و ببین عیب ظاهر می‌شود یا نه.';
  const cold = 'اگر عیب با گرما آمد، با اسپری سردکننده یا تکه‌ی یخ همان ناحیه را سرد کن؛ برطرف شدن فوری عیب یعنی همان نقطه مقصر است.';
  const limit = 'بیش از ۱۵۰ درجه گرم نکن و سرد کردن را روی یک نقطه طولانی نگه ندار؛ پلاستیک و خازن سرامیکی آسیب می‌بینند.';
  if (k === 'cap') return [
    { t: 'نشانه‌ی وابسته به دما', d: `خازن‌های الکترولیتی و تانتالیوم بیشتر از همه با گرما خودشان را نشان می‌دهند: ظرفیت کم می‌شود، ESR بالا می‌رود و مدار ناپایدار می‌شود.` },
    { t: 'گرم کردن هدفمند', d: hot },
    { t: 'سرد کردن نقطه‌ای', d: cold },
    { t: 'محدودیت', d: limit },
    { t: 'تأیید', d: `خازن مشکوک را با خازن سالم هم‌ظرفیت و هم‌ولتاژ عوض کن و تست گرم را تکرار کن؛ اگر عیب رفت، مقصر پیدا شد.` }
  ];
  if (k === 'res') return [
    { t: 'نشانه‌ی وابسته به دما', d: `مقاومت‌های شنت و مقاومت‌های توان بالا با گرما مقدارشان کمی عوض می‌شود؛ اگر مقدار خیلی بپرد، مقاومت آسیب دیده است.` },
    { t: 'گرم کردن هدفمند', d: hot },
    { t: 'سرد کردن نقطه‌ای', d: cold },
    { t: 'محدودیت', d: limit },
    { t: 'تأیید', d: `مقاومت را در حالت اهم بسنج و با مقدار اسمی مقایسه کن؛ اختلاف بیش از تلرانس یعنی تعویض.` }
  ];
  if (k === 'ind') return [
    { t: 'نشانه‌ی وابسته به دما', d: `سلف و ترانس با گرما مقاومت سیم‌پیچ بالا می‌رود و افت ولتاژ بیشتر می‌شود؛ ترانس داغ نشانه‌ی اتصال‌کوتاه داخلی است.` },
    { t: 'گرم کردن هدفمند', d: hot },
    { t: 'سرد کردن نقطه‌ای', d: cold },
    { t: 'محدودیت', d: limit },
    { t: 'تأیید', d: `مقاومت DC سیم‌پیچ را بسنج و با نمونه‌ی سالم مقایسه کن؛ OL یعنی قطع و عدد خیلی کم یعنی اتصال‌کوتاه.` }
  ];
  if (k === 'semi') return [
    { t: 'نشانه‌ی وابسته به دما', d: `ماسفت، دیود و ترانزیستور با گرما نشتی بیشتری دارند؛ اگر قطعه بی‌دلیل داغ می‌شود یا در گرما کار نمی‌کند، همین را تست کن.` },
    { t: 'گرم کردن هدفمند', d: hot },
    { t: 'سرد کردن نقطه‌ای', d: cold },
    { t: 'محدودیت', d: limit },
    { t: 'تأیید', d: `در حالت دیود یا اهم، بین پایه‌ها مقدار را قبل و بعد از گرما مقایسه کن؛ تغییر زیاد یعنی قطعه معیوب است.` }
  ];
  if (k === 'xtal') return [
    { t: 'نشانه‌ی وابسته به دما', d: `کریستال و نوسان‌ساز با گرما فرکانسشان کمی جابه‌جا می‌شود؛ اگر دستگاه فقط در سرما یا فقط در گرما بوت می‌شود، این را تست کن.` },
    { t: 'گرم کردن هدفمند', d: hot },
    { t: 'سرد کردن نقطه‌ای', d: cold },
    { t: 'محدودیت', d: limit },
    { t: 'تأیید', d: `با اسیلوسکوپ موج نوسان را قبل و بعد از گرما ببین؛ نبودن موج یا پرش فرکانس یعنی کریستال یا خازن‌های بار.` }
  ];
  if (k === 'conn') return [
    { t: 'نشانه‌ی وابسته به دما', d: `کانکتور و سوکت با گرما و انقباض، تماسشان قطع و وصل می‌شود؛ اگر دستگاه با فشار دادن یا گرم شدن وصل می‌شود، کانکتور مقصر است.` },
    { t: 'گرم کردن هدفمند', d: hot },
    { t: 'سرد کردن نقطه‌ای', d: cold },
    { t: 'محدودیت', d: limit },
    { t: 'تأیید', d: `پایه‌های کانکتور را با ذره‌بین ببین و با بوق پیوستگی را بسنج؛ لحیم سرد را دوباره لحیم کن.` }
  ];
  return [
    { t: 'نشانه‌ی وابسته به دما', d: `آی‌سی‌ها و ماژول‌ها با گرما اتصال داخلی یا نشتی نشان می‌دهند؛ عیبی که بعد از چند دقیقه کار ظاهر می‌شود معمولاً همین است.` },
    { t: 'گرم کردن هدفمند', d: hot },
    { t: 'سرد کردن نقطه‌ای', d: cold },
    { t: 'محدودیت', d: limit },
    { t: 'تأیید', d: `اگر عیب با سرد کردن همان ناحیه برطرف شد، آی‌سی یا ماژول همان ناحیه را تعویض کن و تست گرم را تکرار کن.` }
  ];
}

function thermalTestHTML(p) {
  const steps = thermalTest(p);
  return `<section class="pbox"><h2>🌡️ تست گرم و سرد</h2>
    <ol class="qtsteps">${steps.map(s => `<li><b>${esc(s.t)}</b><span>${esc(s.d)}</span></li>`).join('')}</ol>
    <p class="muted">این تست برای عیب‌هایی است که فقط در گرما یا فقط در سرما ظاهر می‌شوند؛ بعد از پیدا کردن ناحیه، قطعه را تعویض کن و تست را تکرار کن.</p></section>`;
}

// ---------- دیتاشیت: خلاصه‌ی مشخصات و نکته‌های خواندن آن ----------
function dsSummary(p) {
  const r = (p && p.rating) || [];
  const pins = (p && p.pins) || [];
  return {
    title: (p && (p.fa || p.en)) || 'قطعه',
    en: (p && p.en) || '',
    pack: (p && p.pack) || '—',
    code: (p && p.code) || '—',
    sym: (p && p.sym) || '?',
    ratings: r.map(x => ({ k: x[0], v: x[1] })),
    pins: pins.map(x => ({ n: x[0], name: x[1] })),
    note: r.length ? 'این جدول خلاصه‌ی مشخصه‌های قطعه است؛ برای مقدار دقیق و منحنی‌ها به دیتاشیت سازنده مراجعه کن.' : 'برای این قطعه مشخصه‌ی ثبت‌شده‌ای نداریم؛ به دیتاشیت سازنده مراجعه کن.'
  };
}

function dsHTML(p) {
  const d = dsSummary(p);
  return `<section class="pbox"><h2>📄 دیتاشیت — خلاصه‌ی مشخصات</h2>
    <p class="muted">پکیج: <b dir="ltr">${esc(d.pack)}</b> · کد روی برد: <b dir="ltr">${esc(d.code)}</b> · نقش: <b dir="ltr">${esc(d.sym)}</b></p>
    ${d.ratings.length ? `<table class="dstable"><thead><tr><th>مشخصه</th><th>مقدار</th></tr></thead><tbody>${d.ratings.map(x => `<tr><td>${esc(x.k)}</td><td>${esc(x.v)}</td></tr>`).join('')}</tbody></table>` : ''}
    <p class="muted">${esc(d.note)}</p></section>`;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { TH_RULES, thKind, thermalTest, thermalTestHTML, dsSummary, dsHTML };
