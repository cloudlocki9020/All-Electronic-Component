// سرفصل‌های آکادمی الکترونیک: فهرست موضوع‌های رفع عیب بورد و اینکه هر کدام کجا آموزش داده می‌شود
// (full = درس کامل دارد، part = بخشی از یک درس یا قطعه‌ها، none = هنوز پوشش ندارد)
const SYLLABUS = [
  { t: 'مبانی و ابزار', icon: '🧰', items: [
    { n: 'مولتی‌متر و اصول اندازه‌گیری', s: 'full', l: ['f-order', 'f-short', 'f-mm-intro', 'f-mm-volt', 'f-mm-ohm', 'f-mm-current', 'f-mm-probe'] },
    { n: 'اسیلوسکوپ از صفر: تنظیمات، ریپل، کلاک و PWM', s: 'full', l: ['f-scope-intro', 'f-scope-ripple', 'f-scope-clock', 'f-scope-pwm'] },
    { n: 'هویه، قلع‌کشی و لحیم‌کاری', s: 'full', l: ['f-solder', 'f-wick', 'f-rework', 'f-padlift'] },
    { n: 'نقشه‌خوانی و مسیرهای برد', s: 'full', l: ['f-trace'] },
    { n: 'قطعه‌شناسی پایه (مقاومت، خازن، دیود)', s: 'full', l: ['f-cap', 'f-diode', 'f-esr'] },
    { n: 'تست قطعه با LCR و تستر: خازن، سلف، ترانزیستور و قطعه‌ی ناشناس', s: 'full', l: ['f-lcrcap', 'f-lcrind', 'f-testtran', 'f-testunknown'] }] },
  { t: 'تغذیه و رگولاتور', icon: '⚡', items: [
    { n: 'ورودی برق و آداپتور', s: 'full', l: ['f-supply'] },
    { n: 'شارژر لپ‌تاپ و آداپتور: سمت اولیه، خازن ۴۰۰ ولت، فیدبک، USB-C و راندمان', s: 'full', l: ['f-adp-nopower', 'f-adp-cap', 'f-adp-mosfet', 'f-adp-diode', 'f-adp-feedback', 'f-adp-cable', 'f-adp-usbc', 'f-adp-protect', 'f-adp-thermal'] },
    { n: 'فیوز و پولی‌فیوز', s: 'full', l: ['f-fuse'] },
    { n: 'رگولاتور خطی (LDO) و سوئیچینگ', s: 'full', l: ['f-reg'] },
    { n: 'شارژ باتری و مدار شارژ', s: 'full', l: ['f-charge'] },
    { n: 'داغ شدن بی‌دلیل قطعه', s: 'full', l: ['f-overheat'] }] },
  { t: 'سیگنال و دیجیتال', icon: '📈', items: [
    { n: 'آی‌سی و میکروکنترلر', s: 'full', l: ['f-ic'] },
    { n: 'کریستال و نوسان‌ساز', s: 'full', l: ['f-osc'] },
    { n: 'حافظه و فریمور', s: 'full', l: ['f-firmware'] },
    { n: 'ماسفت و کلید الکترونیکی', s: 'full', l: ['f-mosfet'] }] },
  { t: 'رفع عیب بورد', icon: '🛠️', items: [
    { n: 'برد روشن نمی‌شود (No Power)', s: 'full', l: ['f-no-power'] },
    { n: 'حلقه‌ی بوت و ریست مکرر', s: 'full', l: ['f-boot-loop'] },
    { n: 'پورت USB کار نمی‌کند', s: 'full', l: ['f-usb'] },
    { n: 'صفحه روشن است ولی تصویر نیست', s: 'full', l: ['f-backlight'] },
    { n: 'نمایشگر LCD سگمنتی', s: 'full', l: ['f-lcd'] },
    { n: 'پورت اترنت و مگجک', s: 'full', l: ['f-ethernet'] },
    { n: 'لحیم سرد و نقطه‌ی بی‌تماس', s: 'full', l: ['f-cold-joint'] },
    { n: 'آب‌خوردگی و زنگ‌زدگی برد', s: 'full', l: ['f-water-damage'] },
    { n: 'نویز و پرش تصویر و صدا', s: 'full', l: ['f-noise'] },
    { n: 'کلید و دکمه‌ی خراب', s: 'full', l: ['f-switch'] },
    { n: 'حافظه‌ی SPI و برنامه‌ریز', s: 'full', l: ['f-spi-flash'] },
    { n: 'پورت دیباگ JTAG/SWD', s: 'full', l: ['f-jtag'] },
    { n: 'LED و نور پس‌زمینه', s: 'full', l: ['f-led-dead'] },
    { n: 'پمپ و فن', s: 'full', l: ['f-pump'] },
    { n: 'ماسفت سوخته و ریل اتصال‌کوتاه', s: 'full', l: ['f-mosfet-burn'] },
    { n: 'شگردهای خطایابی: تزریق ولتاژ، رزین و حرارت، دو نیمه کردن، تزریق سیگنال، تست ماژولار', s: 'full', l: ['f-injection', 'f-rosin', 'f-halfsplit', 'f-siginj', 'f-modular'] },
    { n: 'اندازه‌گیری جریان با مقاومت شنت', s: 'full', l: ['f-curr'] },
    { n: 'برد آسیب‌دیده: آب‌خوردگی، ترک برد، بعد از نوسان برق', s: 'full', l: ['f-water', 'f-cracked', 'f-surge'] },
    { n: 'تعمیر موقت و پل زدن برای تست', s: 'full', l: ['f-tempfix'] },
    { n: 'پروگرام کردن فریمور با پروگرامر', s: 'full', l: ['f-prog'] },
    { n: 'تشخیص نهایی: تعمیر یا تعویض؟', s: 'full', l: ['f-decision'] }] },
  { t: 'تعمیرات انواع بورد', icon: '🛠️', items: [
    { n: 'مادربرد کامپیوتر: بوت نشدن و VRM', s: 'full', l: ['f-mb-no-power', 'f-mb-vrm'] },
    { n: 'مادربرد: اتصال‌کوتاه ۱۲ ولت و رم', s: 'full', l: ['f-mb-short-12v', 'f-mb-ram'] },
    { n: 'مادربرد: POST و اسلات PCIe', s: 'full', l: ['f-mb-post', 'f-mb-pcie'] },
    { n: 'لپ‌تاپ: شارژر، صفحه‌کلید و بک‌لایت', s: 'full', l: ['f-laptop-charger', 'f-laptop-kb', 'f-laptop-backlight', 'f-lap-dcjack', 'f-lap-bios', 'f-lap-bga'] },
    { n: 'برد موبایل: آب‌خوردگی و NAND', s: 'full', l: ['f-phone-water', 'f-phone-nand'] },
    { n: 'برد موبایل: تاچ و آنتن', s: 'full', l: ['f-phone-touch', 'f-phone-no-service'] },
    { n: 'تلویزیون: تغذیه، بک‌لایت و اینورتر', s: 'full', l: ['f-tv-psu', 'f-tv-backlight', 'f-inverter'] },
    { n: 'منبع تغذیه‌ی سوئیچینگ و ATX', s: 'full', l: ['f-psu-atx', 'f-psu-output', 'f-smps-feedback'] },
    { n: 'برد صنعتی: بار القایی، آردوینو و PLC', s: 'full', l: ['f-inductive-load', 'f-arduino', 'f-motor-driver', 'f-plc-io'] },
    { n: 'برد خودرو (ECU): تغذیه، سنسور، CAN، خروجی و ایممو', s: 'full', l: ['f-ecu-power', 'f-ecu-sensor', 'f-ecu-can', 'f-ecu-output', 'f-ecu-flash'] },
    { n: 'اینورتر جوشکاری: IGBT، درایور، خروجی و فیدبک', s: 'full', l: ['f-weld-bridge', 'f-weld-gatedrv', 'f-weld-output', 'f-weld-feedback', 'f-weld-igbt', 'f-weld-driver'] },
    { n: 'لوازم خانگی: برد لباسشویی (تغذیه، رله، اینورتر BLDC، سنسور، پنل)', s: 'full', l: ['f-wm-no-power', 'f-wm-relay', 'f-wm-inverter', 'f-wm-sensor', 'f-wm-display'] },
    { n: 'لوازم خانگی: برد یخچال (تغذیه، دفروست، کمپرسور، فن، نمایشگر)', s: 'full', l: ['f-rf-power', 'f-rf-defrost', 'f-rf-compressor', 'f-rf-fan', 'f-rf-display'] },
    { n: 'کولر گازی (اسپلیت): تغذیه، سنسور، فن، رله، ارتباط، IPM و سوپاپ', s: 'full', l: ['f-ac-no-power', 'f-ac-sensor', 'f-ac-fan', 'f-ac-relay', 'f-ac-comm', 'f-ac-inverter', 'f-ac-ipm', 'f-ac-thyristor', 'f-ac-display'] },
    { n: 'درایور LED و برد روشنایی: بی‌نور، سوسو، نوار LED، جریان ثابت، دیمر، آی‌سی، باک، PFC و خورشیدی', s: 'full', l: ['f-led-no-light', 'f-led-flicker', 'f-led-strip', 'f-led-constant', 'f-led-dimmer', 'f-led-ic', 'f-led-buck', 'f-led-pfc', 'f-led-solar'] },
    { n: 'یو‌پی‌اس و اینورتر باتری: بی‌برق، شارژ باتری، خروجی روی باتری، آی‌سی شارژ، رله، پل ماسفت، درایور، فیلتر LC و حفاظت', s: 'full', l: ['f-ups-no-power', 'f-ups-battery', 'f-ups-inverter', 'f-ups-charger-ic', 'f-ups-relay', 'f-inv-mosfet', 'f-inv-driver', 'f-inv-lc-filter', 'f-inv-softstart'] },
    { n: 'تعمیرگاه پیشرفته: مذاکره‌ی USB-C PD و خطوط CC، ماسفت و فیوز VBUS، مبدل باک و فیدبک، شست‌وشوی برد آب‌خورده و خوردگی مس، کنترلر شارژ خورشیدی و پیدا کردن اتصال‌کوتاه با دوربین حرارتی', s: 'full', l: ['f-pd-negotiate', 'f-pd-vbus-fuse', 'f-pd-cc-short', 'f-buck-short', 'f-buck-feedback', 'f-water-ultrasonic', 'f-water-corrosion', 'f-solar-mppt', 'f-thermal-cam'] },
    { n: 'پاوربانک و درایور موتور: آی‌سی محافظ و ماسفت BMS، مبدل بوست و ماسفت سوئیچینگ، آی‌سی شارژ و PROG، پورت USB-C و پایه‌های VBUS و CC، تعادل و ظرفیت سلول، ماسفت‌های پل H و گیت‌درایور، دیود هرزگرد و اسنابر، شنت جریان و انکودر و سنسور هال', s: 'full', l: ['f-pb-protect', 'f-pb-boost-sw', 'f-pb-charge-ic', 'f-pb-usbc', 'f-pb-cell-balance', 'f-motor-hbridge', 'f-motor-snubber', 'f-motor-current', 'f-motor-encoder'] },
    { n: 'نقشه‌ی تعمیر یو‌پی‌اس: مسیر پنج‌گامی کار روی یو‌پی‌اس (ایمن کن، حفاظت و ارت، تست خروجی، تعمیر شارژر و رله، گزارش) با صحنه‌ی متحرک هر درس', s: 'full', l: ['f-ups-safe-open', 'f-ups-hv-cap', 'f-ups-battery-safe', 'f-ups-earth-leak', 'f-ups-short-protect', 'f-ups-hot-touch', 'f-ups-sine-test', 'f-ups-charger-relay', 'f-ups-bench-log'] },
    { n: 'آموزش تعمیر یو‌پی‌اس و ایمنی کار: باز کردن قاب، خازن ۴۰۰ ولتی، باتری سرب-اسید، ارت و نشتی، حفاظت OVP/OCP، قطعه‌ی داغ، تست با لامپ و گزارش تعمیر', s: 'full', l: ['f-ups-safe-open', 'f-ups-hv-cap', 'f-ups-battery-safe', 'f-ups-earth-leak', 'f-ups-short-protect', 'f-ups-hot-touch', 'f-ups-sine-test', 'f-ups-charger-relay', 'f-ups-bench-log'] },
    { n: 'شارژر EV و ایستگاه شارژ: بی‌برق، کنتاکتور، CP و PP، اندازه‌گیری انرژی، باس HV، IGBT، DC-DC و CAN', s: 'full', l: ['f-evse-no-power', 'f-evse-contactor', 'f-evse-pilot', 'f-evse-prox', 'f-evse-meter', 'f-obc-hv', 'f-obc-igbt', 'f-obc-dcdc', 'f-obc-comm'] },
    { n: 'آمپلی‌فایر و اسپیکر اکتیو: بی‌برق، آی‌سی توان، پری‌آمپ، حفاظت، بلندگو، منبع سوئیچینگ، BTL و طبقه‌ی D', s: 'full', l: ['f-amp-no-power', 'f-amp-output-ic', 'f-amp-preamplifier', 'f-amp-protect', 'f-amp-speaker', 'f-amp-smps', 'f-amp-btl', 'f-amp-classd'] },
    { n: 'اینورتر خورشیدی (PV): بی‌برق، MPPT، پل IGBT، رله‌ی شبکه، ارتباط، باتری هیبرید، خطای رشته و خنک‌کاری', s: 'full', l: ['f-pv-no-power', 'f-pv-mppt', 'f-pv-igbt', 'f-pv-relay', 'f-pv-comm', 'f-pv-battery', 'f-pv-string', 'f-pv-cooling'] },
    { n: 'دستگاه جوش اینورتری: بی‌برق، پل IGBT، درایور، بی‌خروجی، حرارت، نمایشگر و ولوم، HF و گاز TIG، موتور تغذیه سیم', s: 'full', l: ['f-weld-no-power', 'f-weld-bridge', 'f-weld-gatedrv', 'f-weld-no-output', 'f-weld-aux', 'f-weld-display', 'f-weld-hf', 'f-weld-feed'] },
    { n: 'برد CNC و درایور پله‌ای: تغذیه و ریل‌ها، ارتباط USB/سریال، پالس STEP و Vref، ENABLE و ریزپله، کلید حد، خروجی اسپیندل و آی‌سی درایور', s: 'full', l: ['f-cnc-psu', 'f-cnc-comm', 'f-cnc-step', 'f-cnc-enable', 'f-cnc-limit', 'f-cnc-spindle', 'f-cnc-drv-ic'] },
    { n: 'برد دستگاه چاپگر سه‌بعدی (3D Printer): تغذیه و ریل‌ها، هیتر و ترموستور، درایور استپر، فن و PWM، هیت‌بورد و ترمیستور، لیمیت و پراب صفر، فریمور و SD و USB، حفاظت بیش‌دما', s: 'full', l: ['f-3dp-mb', 'f-3dp-hotend', 'f-3dp-drv', 'f-3dp-fan', 'f-3dp-bed', 'f-3dp-limit', 'f-3dp-fw', 'f-3dp-safe'] },
    { n: 'برد دستگاه CNC فرز و روتر: درایور استپر و Vref، تغذیه ۲۴/۵ ولت، USB و مبدل سریال، اینورتر اسپیندل، لیمیت و پراب صفر، پراب Z، پمپ خنک‌کننده، استپ اضطراری', s: 'full', l: ['f-router-drv', 'f-router-psu', 'f-router-usb', 'f-router-vfd', 'f-router-limit', 'f-router-probe', 'f-router-coolant', 'f-router-estop'] },
    { n: 'برد دستگاه لیزر و حکاکی CO2: لوله و مسیر نوری، منبع HV، برد کنترل و استپر، خنک‌کننده و سنسور آب، دمنده‌ی هوا، قفل درب و ایمنی، فریمور و USB، ارت و ایمنی ولتاژ بالا', s: 'full', l: ['f-laser-tube', 'f-laser-psu', 'f-laser-ctrl', 'f-laser-water', 'f-laser-air', 'f-laser-switch', 'f-laser-fw', 'f-laser-hv-safe'] },
    { n: 'برد ایستگاه شارژ و پکیج باتری (ESS): BMS و سنجش سلول، شارژر PFC، مبدل دوطرفه، پل IGBT و فیلتر، سنجش دما و جریان، رله و پیش‌شارژ، CAN و پایش راه دور، تست عایق', s: 'full', l: ['f-ess-bms', 'f-ess-chg', 'f-ess-dcdc', 'f-ess-inv', 'f-ess-sense', 'f-ess-relay', 'f-ess-comm', 'f-ess-probe'] },
    { n: 'برد CCTV و درب بازکن (DVR و آفیس): تغذیه و ریل‌ها، هارد و SATA، پورت PoE، خروجی HDMI/VGA، شبکه و PHY، بوت و فلش SPI، رله و قفل، ماژول کارت و سنسور درب', s: 'full', l: ['f-cctv-psu', 'f-cctv-hdd', 'f-cctv-poe', 'f-cctv-hdmi', 'f-cctv-net', 'f-cctv-boot', 'f-door-relay', 'f-door-card'] },
    { n: 'برد روشنایی و تئاتر (دیمر و DMX): تغذیه‌ی برد صحنه، تریاک و دیاک و فیلتر نویز، رله‌ی حالت جامد SSR، خط DMX512 و ترنسیور RS485، آدرس‌دهی و دیپ‌سوئیچ، عبور از صفر و فیدبک، درایور PWM و ماسفت LED، ایزولاسیون و زمین', s: 'full', l: ['f-light-psu', 'f-light-triac', 'f-light-ssr', 'f-light-dmx', 'f-light-addr', 'f-light-zero', 'f-light-mos', 'f-light-iso'] },
    { n: 'برد تجهیزات پزشکی: منبع تغذیه و ایزوله‌ی بخش بیمار، ECG، SpO2، NIBP، ونتیلاتور، خازن HV دیفیبریلاتور، پمپ انفوزیون و یونیت جراحی RF', s: 'full', l: ['f-med-psu', 'f-med-ecg', 'f-med-spo2', 'f-med-nibp', 'f-med-vent', 'f-med-defib', 'f-med-infus', 'f-med-esu'] },
    { n: 'BMS باتری و خودرو برقی: سنس سلول، تعادل، ماسفت و شنت، AFE، CAN، پیش‌شارژ و کنتاکتور HV، IMD و درایور IGBT', s: 'full', l: ['f-bms-sense', 'f-bms-balance', 'f-bms-mosfet', 'f-bms-afe', 'f-bms-comm', 'f-bms-precharge', 'f-bms-insul', 'f-bms-inv'] },
    { n: 'برد آسانسور و موتور القایی: تغذیه‌ی تابلو، رله و کنتاکتور ایمنی، ریل DC و پل IGBT، انکودر، ترمز الکترومغناطیسی، درها و کلید حد، نمایشگر و برد فراخوانی، سیم‌پیچ موتور القایی', s: 'full', l: ['f-lift-psu', 'f-lift-relay', 'f-lift-vfd', 'f-lift-enc', 'f-lift-brake', 'f-lift-door', 'f-lift-enc-lcd', 'f-lift-mot'] },
    { n: 'برد کنترل صنعتی و PLC: تغذیه‌ی ۲۴ ولت، ورودی دیجیتال و اپتوکوپلر، خروجی رله‌ای و ترانزیستوری، آنالوگ ۴-۲۰mA، RS485/Modbus، ماژول توسعه، کریستال و Watchdog، HMI', s: 'full', l: ['f-plc-pwr', 'f-plc-di', 'f-plc-do', 'f-plc-ai', 'f-plc-comm', 'f-plc-mod', 'f-plc-wdt', 'f-plc-hmi'] },
    { n: 'برد تجهیزات آزمایشگاهی و اندازه‌گیری: منبع تغذیه‌ی آزمایشگاهی، مولتی‌متر دیجیتال، اسیلوسکوپ، مولد سیگنال و شمارنده، LCR متر، باتری و شارژر دستگاه، ارتباط USB/سریال، پروب و تضعیف ۱۰×', s: 'full', l: ['f-lab-psu', 'f-lab-dmm', 'f-lab-dso', 'f-lab-sig', 'f-lab-lcr', 'f-lab-chg', 'f-lab-comm', 'f-lab-probe'] },
    { n: 'کنسول بازی و دستی: پورت HDMI، دیسک‌خوان و لنز، حرارت و خمیر سیلیکونی، باتری و شارژ کنسول دستی', s: 'full', l: ['f-con-hdmi', 'f-con-bluray', 'f-con-overheat', 'f-con-charge'] },
    { n: 'صدا، هدفون و مدار صوت: جک هدفون یک‌طرفه، وزوز و همهمه، اعوجاج صدا، اسپیکر بلوتوثی، میکروفن بی‌صدا و خش‌خش ولوم', s: 'full', l: ['f-audio-jack', 'f-audio-hum', 'f-audio-distort', 'f-audio-bt', 'f-audio-mic', 'f-audio-switch'] },
    { n: 'روشنایی هوشمند و IoT: برد هوشمند بی‌برق، رله‌ی کلیک‌کن، وای‌فای و آنتن، پنل لمسی و کلید، فریمور و ری‌استارت، نوار LED رنگی', s: 'full', l: ['f-iot-nopower', 'f-iot-relay', 'f-iot-wifi', 'f-iot-touch', 'f-iot-firmware', 'f-iot-ledstrip'] },
    { n: 'برد دیتاسنتر و رک: پاور افزونه (PSU)، فن و خطای حرارت، کنترلر RAID، رم ECC، BMC/IPMI، کارت شبکه، هارد و برد پشتی، یو‌پی‌اس رک', s: 'full', l: ['f-srv-psu', 'f-srv-fan', 'f-srv-raid', 'f-srv-ram', 'f-srv-bmc', 'f-srv-net', 'f-srv-disk', 'f-srv-ups'] },
    { n: 'برد دستگاه اداری (پرینتر و کپی): تغذیه‌ی ۲۴/۵ ولت، سنسور دما و کاغذ، فیوزر و المنت، موتور درام، پنل و فلت، شبکه، اسکنر و فریمور', s: 'full', l: ['f-adm-printer', 'f-adm-toner', 'f-adm-fuser', 'f-adm-motor', 'f-adm-panel', 'f-adm-net', 'f-adm-scan', 'f-adm-fw'] },
    { n: 'برد وسایل نقلیه برقی (اسکوتر و خودرو): کنترلر و پل سه‌فاز، سنسور هال، دستگیره‌ی گاز، کلید ترمز، مبدل DC-DC، شارژر، BMS پکیج و داشبورد', s: 'full', l: ['f-ev-mot-ctrl', 'f-ev-mot-hall', 'f-ev-mot-throttle', 'f-ev-mot-brake', 'f-ev-mot-dcdc', 'f-ev-mot-chg', 'f-ev-mot-bms', 'f-ev-mot-inst'] },
    { n: 'تلویزیون و بردهای آن (تکمیلی): بدون سیگنال و تیونر، خط روی تصویر و فلت T-CON، برد T-CON، صدا و آمپلی‌فایر، برد اصلی و فلش، پورت HDMI و USB، سنسور IR، حالت آماده‌به‌کار، برد لامپ', s: 'full', l: ['f-tv-nosignal', 'f-tv-panel', 'f-tv-tcon', 'f-tv-nosound', 'f-tv-mainboard', 'f-tv-hdmi', 'f-tv-usb', 'f-tv-remote', 'f-tv-standby', 'f-tv-lamp'] },
    { n: 'کنسول بازی و دستی (تکمیلی): فن و PWM، برد تغذیه و ریل‌ها، پورت USB، وای‌فای و بلوتوث، NAND و فریمور، لنز، دکمه و آنالوگ دسته، خمیر سیلیکونی، باتری بادکرده، مدار شارژ و لحیم‌های ترک‌خورده', s: 'full', l: ['f-con-fan', 'f-con-power', 'f-con-usb', 'f-con-wifi', 'f-con-bt', 'f-con-nand', 'f-con-lens', 'f-con-joy', 'f-con-thermal', 'f-con-batt', 'f-con-charge2', 'f-con-fw', 'f-con-solder'] },
    { n: 'ماژول ESP32 و ESP8266: تغذیه و رگولاتور ۳.۳ ولت، حالت بوت و BOOT، وای‌فای و آنتن، پایه‌ی GPIO، مبدل ADC، پورت USB و فلش', s: 'full', l: ['f-esp-psu', 'f-esp-boot', 'f-esp-wifi', 'f-esp-gpio', 'f-esp-adc', 'f-esp-usb', 'f-esp-flash'] },
    { n: 'PDU و توزیع برق رک: ورودی و فیوز و ریل‌ها، رله‌ی خروجی، اندازه‌گیری جریان، شبکه و SNMP، محافظ سرج، ATS، فیوز خروجی و فن و دما', s: 'full', l: ['f-dc-pdu', 'f-dc-pdu-relay', 'f-dc-pdu-meter', 'f-dc-pdu-net', 'f-dc-pdu-surge', 'f-dc-pdu-ats', 'f-dc-pdu-fuse', 'f-dc-pdu-fan'] }] }
];

async function aboutPage() {
  const seq = window.__aboutSeq = (window.__aboutSeq || 0) + 1;
  const nav = window.__navSeq || 0;
  const custom = await fetch('/api/syllabus').then(r => r.json()).catch(() => ({ value: null }));
  const S = (custom && custom.value) || SYLLABUS;
  const fs = await faultsLoad();
  // اگر کاربر در این فاصله به مسیر دیگری رفته، این صفحه نباید جای آن را بگیرد
  if (seq !== window.__aboutSeq || (window.__navSeq || 0) !== nav) return;   // ناوبری تازه در این فاصله: این نتیجه را ننشان
  const F = Object.fromEntries(fs.map(f => [f.id, f])), dn = doneFaults();
  const items = S.flatMap(m => m.items), w = { full: 1, part: .5, none: 0 };
  const pct = Math.round(items.reduce((t, i) => t + w[i.s], 0) / items.length * 100);
  const cnt = k => items.filter(i => i.s === k).length;
  const ST = { full: ['پوشش کامل', 'ok'], part: ['پوشش جزئی', 'part'], none: ['پوشش ندارد', 'none'] };
  setTitle('سرفصل‌ها');
  app.innerHTML = `<h1>📋 سرفصل‌های آکادمی</h1>
  <p class="lead">فهرست موضوع‌هایی که آکادمی الکترونیک پوشش می‌دهد: از مبانی و ابزار تا تغذیه، سیگنال، رفع عیب بورد و تعمیرات انواع بورد (مادربرد، لپ‌تاپ، موبایل، تلویزیون، پاور، برد صنعتی و CNC، لوازم خانگی، کولر گازی، درایور LED، یو‌پی‌اس، شارژر EV، آمپلی‌فایر، اینورتر خورشیدی و جوش، ECU خودرو، برد تجهیزات پزشکی، BMS و خودرو برقی، آسانسور و موتور القایی، کنترل صنعتی و PLC، تجهیزات آزمایشگاهی، برد روشنایی و تئاتر، برد CCTV و درب بازکن، برد ایستگاه شارژ و پکیج باتری، برد دستگاه لیزر CO2، برد CNC فرز و روتر، برد چاپگر سه‌بعدی، کنسول بازی، صدا و هدفون، روشنایی هوشمند و IoT، دیتاسنتر و رک، دستگاه اداری، وسایل نقلیه برقی، ماژول ESP32/ESP8266، PDU رک، کنسول بازی و دستی، تلویزیون). هر موضوع به درس مربوطه‌اش لینک است.</p>
  <p class="muted">همه‌ی ${items.length} موضوع این فهرست به ${new Set(items.flatMap(i => i.l || [])).size} درس لینک‌اند؛ بخش «تعمیرات انواع بورد» را می‌شود از <a href="#/repair">صفحه‌ی تعمیرات</a> با پله‌ی یادگیری و دسته‌ی مهارتی هم فیلتر کرد.</p>
  <section class="prof"><div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${pct * 3.393} 339.3" transform="rotate(-90 60 60)"/></svg><b>${pct}٪</b></div>
  <div><h2 style="margin:0">پوشش سرفصل‌ها</h2><p class="muted">${cnt('full')} موضوع کامل · ${cnt('part')} جزئی · ${cnt('none')} بدون پوشش</p>
  <p class="muted">موضوع‌های بدون پوشش را از دیتاشیت و سرویس‌مانوال قطعه‌ی خودت بخوان.</p></div></section>
  ${S.map(m => `<section class="syl"><h2>${esc(m.icon || '')} ${esc(m.t)}</h2>${m.items.map(i => `<div class="syl-row"><span class="stdot ${ST[i.s][1]}" title="${ST[i.s][0]}"></span><div><b>${esc(i.n)}</b> <small class="muted">${ST[i.s][0]}</small>
    <div class="chips">${(i.l || []).filter(s => F[s]).map(s => `<a class="pchip ${dn.includes(s) ? 'ok' : ''}" href="#/faults/${encodeURIComponent(s)}">${dn.includes(s) ? '✓' : '📖'} ${esc(F[s].fa)}</a>`).join('')}</div></div></div>`).join('')}</section>`).join('')}
  <p class="muted" style="margin-top:20px">همه‌ی این درس‌ها در بخش <a href="#/faults">رفع عیب بورد</a> و <a href="#/repair">تعمیرات انواع بورد</a> آمده‌اند و قطعه‌هایشان در <a href="#/parts">قطعات الکترونیکی</a>. هر گروه تعمیرات یک دسته‌ی مهارتی، یک پله‌ی یادگیری و پیش‌نیاز دارد.</p>`;
}
