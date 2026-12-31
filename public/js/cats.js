// دسته‌بندی آکادمی الکترونیک + توابع خالص جستجو و فیلتر (بدون DOM تا قابل آزمون باشد)
// سه ستون آکادمی: درس‌های رفع عیب بورد (faults)، قطعات الکترونیکی (parts) و آزمون

// مسیرهای یادگیری الکترونیک؛ هر مسیر چند درس رفع عیب دارد و آزمون خودش را
const TRACKS = [
  { id: 'core', t: 'مبانی و تست قطعه', icon: '🔌', desc: 'مولتی‌متر، اتصال‌کوتاه، فیوز، دیود، خازن، ماسفت، لحیم و ترتیب درست خطایابی' },
  { id: 'power', t: 'تغذیه و رگولاتور', icon: '⚡', desc: 'آداپتور، ریل‌های ولتاژ، رگولاتور خطی و سوئیچینگ' },
  { id: 'signal', t: 'سیگنال و دیجیتال', icon: '📈', desc: 'آی‌سی، کریستال، حافظه و فریمور' },
  { id: 'board', t: 'رفع عیب بورد', icon: '🧰', desc: 'برد روشن نمی‌شود، بوت‌لوپ، USB، شارژ، داغ‌شدن، نمایشگر، اترنت' },
  { id: 'tools', t: 'کار با ابزار اندازه‌گیری', icon: '📏', desc: 'مولتی‌متر از صفر (ولتاژ، مقاومت، جریان، نوک‌گذاری) و اسیلوسکوپ (ریپل، کلاک، PWM)' },
  { id: 'repair', t: 'تعمیرات انواع بورد', icon: '🛠️', desc: 'مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه، برد صنعتی و CNC، کولر گازی، لوازم خانگی، درایور LED، یو‌پی‌اس، شارژر EV، آمپلی‌فایر، اینورتر خورشیدی و جوش، ECU خودرو' },


];

// شناسه‌ی درس‌های بخش «تعمیرات انواع بورد» (مسیر repair): مادربرد، لپ‌تاپ، موبایل، تلویزیون، منبع تغذیه، صنعتی
const REPAIR_IDS = [
  'f-mb-no-power', 'f-mb-vrm', 'f-mb-short-12v', 'f-mb-ram', 'f-mb-post', 'f-mb-pcie',
  'f-laptop-charger', 'f-laptop-kb', 'f-laptop-backlight',
  'f-phone-water', 'f-phone-nand', 'f-phone-touch', 'f-phone-no-service',
  'f-tv-psu', 'f-tv-backlight', 'f-inverter',
  'f-psu-atx', 'f-psu-output', 'f-smps-feedback',
  'f-inductive-load', 'f-arduino', 'f-motor-driver', 'f-plc-io',
  'f-cnc-psu', 'f-cnc-comm', 'f-cnc-step', 'f-cnc-enable', 'f-cnc-limit', 'f-cnc-spindle', 'f-cnc-drv-ic',
  'f-weld-no-power', 'f-weld-bridge', 'f-weld-gatedrv', 'f-weld-no-output', 'f-weld-aux', 'f-weld-display', 'f-weld-hf', 'f-weld-feed', 'f-weld-igbt', 'f-weld-driver',
  'f-pv-no-power', 'f-pv-mppt', 'f-pv-igbt', 'f-pv-relay', 'f-pv-comm', 'f-pv-battery', 'f-pv-string', 'f-pv-cooling',
  'f-amp-no-power', 'f-amp-output-ic', 'f-amp-preamplifier', 'f-amp-protect', 'f-amp-speaker', 'f-amp-smps', 'f-amp-btl', 'f-amp-classd',
  'f-evse-no-power', 'f-evse-contactor', 'f-evse-pilot', 'f-evse-prox', 'f-evse-meter', 'f-obc-hv', 'f-obc-igbt', 'f-obc-dcdc', 'f-obc-comm',
  'f-ups-no-power', 'f-ups-battery', 'f-ups-inverter', 'f-ups-charger-ic', 'f-ups-relay', 'f-inv-mosfet', 'f-inv-driver', 'f-inv-lc-filter', 'f-inv-softstart',
  'f-led-no-light', 'f-led-flicker', 'f-led-strip', 'f-led-constant', 'f-led-dimmer', 'f-led-ic', 'f-led-buck', 'f-led-pfc', 'f-led-solar',
  'f-ac-no-power', 'f-ac-sensor', 'f-ac-fan', 'f-ac-relay', 'f-ac-comm', 'f-ac-inverter', 'f-ac-ipm', 'f-ac-thyristor', 'f-ac-display',
  'f-wm-no-power', 'f-wm-relay', 'f-wm-inverter', 'f-wm-sensor', 'f-wm-display',
  'f-rf-power', 'f-rf-defrost', 'f-rf-compressor', 'f-rf-fan', 'f-rf-display',
  'f-ecu-power', 'f-ecu-sensor', 'f-ecu-can', 'f-ecu-output', 'f-ecu-flash',
  'f-weld-output', 'f-weld-feedback',
  'f-med-psu', 'f-med-ecg', 'f-med-spo2', 'f-med-nibp', 'f-med-vent', 'f-med-defib', 'f-med-infus', 'f-med-esu',
  'f-bms-sense', 'f-bms-balance', 'f-bms-mosfet', 'f-bms-afe', 'f-bms-comm', 'f-bms-precharge', 'f-bms-insul', 'f-bms-inv',
  'f-lift-psu', 'f-lift-relay', 'f-lift-vfd', 'f-lift-enc', 'f-lift-brake', 'f-lift-door', 'f-lift-enc-lcd', 'f-lift-mot',
  'f-plc-pwr', 'f-plc-di', 'f-plc-do', 'f-plc-ai', 'f-plc-comm', 'f-plc-mod', 'f-plc-wdt', 'f-plc-hmi',
  'f-lab-psu', 'f-lab-dmm', 'f-lab-dso', 'f-lab-sig', 'f-lab-lcr', 'f-lab-chg', 'f-lab-comm', 'f-lab-probe',
  'f-light-psu', 'f-light-triac', 'f-light-ssr', 'f-light-dmx', 'f-light-addr', 'f-light-zero', 'f-light-mos', 'f-light-iso',
  'f-cctv-psu', 'f-cctv-hdd', 'f-cctv-poe', 'f-cctv-hdmi', 'f-cctv-net', 'f-cctv-boot', 'f-door-relay', 'f-door-card',
  'f-ess-bms', 'f-ess-chg', 'f-ess-dcdc', 'f-ess-inv', 'f-ess-sense', 'f-ess-relay', 'f-ess-comm', 'f-ess-probe',
  'f-laser-tube', 'f-laser-psu', 'f-laser-ctrl', 'f-laser-water', 'f-laser-air', 'f-laser-switch', 'f-laser-fw', 'f-laser-hv-safe',
  'f-router-drv', 'f-router-psu', 'f-router-usb', 'f-router-vfd', 'f-router-limit', 'f-router-probe', 'f-router-coolant', 'f-router-estop',
  'f-3dp-mb', 'f-3dp-hotend', 'f-3dp-drv', 'f-3dp-fan', 'f-3dp-bed', 'f-3dp-limit', 'f-3dp-fw', 'f-3dp-safe',
  'f-con-hdmi', 'f-con-bluray', 'f-con-overheat', 'f-con-charge',
  'f-lap-dcjack', 'f-lap-bios', 'f-lap-bga',
  'f-audio-jack', 'f-audio-hum', 'f-audio-distort', 'f-audio-bt', 'f-audio-mic', 'f-audio-switch',
  'f-iot-nopower', 'f-iot-relay', 'f-iot-wifi', 'f-iot-touch', 'f-iot-firmware', 'f-iot-ledstrip',
  // دیتاسنتر و رک
  'f-srv-psu', 'f-srv-fan', 'f-srv-raid', 'f-srv-ram', 'f-srv-bmc', 'f-srv-net', 'f-srv-disk', 'f-srv-ups',
  // دستگاه اداری
  'f-adm-printer', 'f-adm-toner', 'f-adm-fuser', 'f-adm-motor', 'f-adm-panel', 'f-adm-net', 'f-adm-scan', 'f-adm-fw',
  // وسایل نقلیه برقی
  'f-ev-mot-ctrl', 'f-ev-mot-hall', 'f-ev-mot-throttle', 'f-ev-mot-brake', 'f-ev-mot-dcdc', 'f-ev-mot-chg', 'f-ev-mot-bms', 'f-ev-mot-inst',
  // تلویزیون و بردهای آن (تکمیلی)
  'f-tv-nosignal', 'f-tv-panel', 'f-tv-tcon', 'f-tv-nosound', 'f-tv-mainboard', 'f-tv-hdmi',
  'f-tv-usb', 'f-tv-remote', 'f-tv-standby', 'f-tv-lamp',
  // کنسول بازی و دستی (تکمیلی)
  'f-con-fan', 'f-con-power', 'f-con-usb', 'f-con-wifi', 'f-con-bt', 'f-con-nand', 'f-con-lens',
  'f-con-joy', 'f-con-thermal', 'f-con-batt', 'f-con-charge2', 'f-con-fw', 'f-con-solder',
  // ماژول ESP32 / ESP8266
  'f-esp-psu', 'f-esp-boot', 'f-esp-wifi', 'f-esp-gpio', 'f-esp-adc', 'f-esp-usb', 'f-esp-flash',
  // PDU و توزیع برق رک
  'f-dc-pdu', 'f-dc-pdu-relay', 'f-dc-pdu-meter', 'f-dc-pdu-net', 'f-dc-pdu-surge', 'f-dc-pdu-ats', 'f-dc-pdu-fuse', 'f-dc-pdu-fan',
  // پاوربانک، مودم/روتر، تبلت و کارت گرافیک
  'f-pb-nopower', 'f-pb-charge', 'f-pb-boost', 'f-pb-usb', 'f-pb-led', 'f-pb-cell', 'f-rt-psu', 'f-rt-wifi', 'f-rt-wan', 'f-rt-lan', 'f-rt-fw', 'f-rt-usb', 'f-tab-nopower', 'f-tab-charge', 'f-tab-touch', 'f-tab-lcd', 'f-tab-wifi', 'f-gpu-nopower', 'f-gpu-artifact', 'f-gpu-fan', 'f-gpu-hdmi', 'f-gpu-vrm', 'f-gpu-solder', 'f-gpu-bios', 'f-gpu-bios', 'f-gpu-power',
  // آشپزخانه و لوازم خانگی (بخش ۴۰)
  'f-kit-mw-nopower', 'f-kit-mw-heat', 'f-kit-mw-door', 'f-kit-mw-turntable', 'f-kit-mw-keypad', 'f-kit-mw-hv', 'f-kit-dw-nopower', 'f-kit-dw-pump', 'f-kit-dw-fill', 'f-kit-dw-heat', 'f-kit-dw-drain', 'f-kit-dw-sensor', 'f-kit-hood-fan', 'f-kit-hood-light', 'f-kit-hood-speed', 'f-kit-hood-key', 'f-kit-hood-motor', 'f-kit-oven-heat', 'f-kit-oven-thermo', 'f-kit-oven-door', 'f-kit-kettle-nopower', 'f-kit-kettle-heat', 'f-kit-kettle-thermo', 'f-kit-kettle-switch', 'f-kit-kettle-scale', 'f-kit-iron-heat', 'f-kit-iron-thermo', 'f-kit-iron-steam', 'f-kit-iron-temp', 'f-kit-toast-nopower', 'f-kit-toast-heat', 'f-kit-toast-timer', 'f-kit-blender-motor', 'f-kit-blender-speed', 'f-kit-blender-coupler', 'f-kit-mix-nopower', 'f-kit-mix-motor', 'f-kit-mix-switch', 'f-kit-mix-blade', 'f-kit-mix-speed', 'f-kit-juicer-motor', 'f-kit-juicer-nopower', 'f-kit-grill-heat', 'f-kit-grill-thermo', 'f-kit-steam-psu', 'f-kit-steam-heat', 'f-kit-steam-pump', 'f-kit-coffee-nopower', 'f-kit-coffee-pump', 'f-kit-coffee-heat', 'f-kit-coffee-grind', 'f-kit-rice-heat', 'f-kit-rice-sensor', 'f-kit-rice-lid', 'f-kit-bread-heat', 'f-kit-bread-motor', 'f-kit-fryer-heat', 'f-kit-fryer-fan', 'f-kit-fryer-nopower', 'f-kit-vac-nopower', 'f-kit-vac-motor', 'f-kit-vac-brush', 'f-kit-vac-batt', 'f-kit-robot-psu', 'f-kit-robot-motor', 'f-kit-robot-sensor', 'f-kit-robot-charge', 'f-kit-purif-pump', 'f-kit-purif-valve', 'f-kit-purif-sensor', 'f-kit-fan-motor', 'f-kit-fan-speed', 'f-kit-fan-key', 'f-kit-fan-cap', 'f-kit-heater-psu', 'f-kit-heater-elem', 'f-kit-heater-thermo', 'f-kit-heater-fan', 'f-kit-induct-coil', 'f-kit-induct-fan', 'f-kit-induct-igbt', 'f-kit-induct-thermo', 'f-kit-ceramic-ring', 'f-kit-ceramic-relay', 'f-kit-ceramic-sensor', 'f-kit-garage-psu', 'f-kit-garage-motor', 'f-kit-garage-limit', 'f-kit-garage-remote', 'f-kit-curtain-motor', 'f-kit-curtain-limit', 'f-kit-curtain-psu', 'f-kit-lock-psu', 'f-kit-lock-motor', 'f-kit-lock-keypad', 'f-kit-lock-sensor',
  // دوربین مداربسته و ضبط‌کننده (بخش ۴۱)
  'f-cam-nopower', 'f-cam-poew', 'f-cam-ir', 'f-cam-daynight', 'f-cam-lens', 'f-cam-focus', 'f-cam-ip', 'f-cam-rtsp', 'f-cam-water', 'f-cam-lan', 'f-cam-audio', 'f-cam-ptz', 'f-nvr-psu', 'f-nvr-hdd', 'f-nvr-nosignal', 'f-nvr-lan', 'f-nvr-fw', 'f-nvr-usb', 'f-nvr-fan', 'f-nvr-time',
  // لپ‌تاپ و موبایل (بخش ۴۲)
  'f-lap-nopower', 'f-lap-bsod', 'f-lap-fan', 'f-lap-hdd', 'f-lap-screen', 'f-lap-thermal', 'f-lap-usb', 'f-lap-wifi', 'f-lap-audio', 'f-ph-nopower', 'f-ph-charge', 'f-ph-lcd',
  // مادربرد، منبع تغذیه، جوش قدیمی، یو‌پی‌اس، ESP و صوت (بخش ۴۳)
  'f-psu-5vsb', 'f-psu-ripple', 'f-psu-cap-bulge', 'f-mb-cap', 'f-mb-vbat', 'f-mb-fan', 'f-mb-usb', 'f-mb-nvme', 'f-mb-frontpanel', 'f-weldold-fuse', 'f-weldold-diode', 'f-ups-rly-drive', 'f-ups-fuse', 'f-esp-brownout', 'f-esp-uart', 'f-audio-preamp', 'f-audio-pot', 'f-plc-diode',
  // تبلت و نمایشگر لمسی (بخش ۴۴)
  'f-tab-backlight', 'f-tab-touch-ic', 'f-tab-ghost', 'f-tab-digitizer', 'f-tab-tcon', 'f-tab-batt-ic', 'f-tab-otg', 'f-tab-audio', 'f-tab-cam', 'f-tab-antenna',
  // برد خودرو (ECU) — بخش ۴۵
  'f-ecu-immob', 'f-ecu-injector', 'f-ecu-ignition', 'f-ecu-can-wire', 'f-ecu-5vref', 'f-ecu-crank', 'f-ecu-throttle', 'f-ecu-maf', 'f-ecu-lambda', 'f-ecu-water',
  // مادربرد کامپیوتر — بخش ۴۶
  'f-mb-24pin', 'f-mb-8pin', 'f-mb-rtc', 'f-mb-audio', 'f-mb-lan', 'f-mb-io', 'f-mb-bios', 'f-mb-fuse', 'f-mb-psu-cable', 'f-mb-standoff',
  // PLC صنعتی — بخش ۴۷
  'f-plc-safety', 'f-plc-sensor-npn', 'f-plc-4-20ma', 'f-plc-rtd', 'f-plc-cpu-run', 'f-plc-expansion-24v', 'f-plc-encoder', 'f-plc-rs485', 'f-plc-relay-coil', 'f-plc-hmi-comm',
  // PLC صنعتی — بخش ۴۸: VFD، استپر، PID، سروو، Modbus TCP، سافت‌استارتر و نویز
  'f-plc-vfd', 'f-plc-stepper', 'f-plc-pid', 'f-plc-diag-led', 'f-plc-thermocouple-cold', 'f-plc-softstart', 'f-plc-servo', 'f-plc-modbus-tcp', 'f-plc-load-wiring', 'f-plc-ground-shield',
  // کامپیوتر، موبایل، سوئیچ و میکروتیک — بخش ۴۹
  'f-pc-noboot', 'f-pc-overheat', 'f-pc-nosignal', 'f-pc-usb3', 'f-pc-cmos', 'f-pc-psu-12v', 'f-pc-hdd-click', 'f-pc-ram-slot', 'f-pc-gpu-fan', 'f-pc-audio-jack', 'f-ph-chg-ic', 'f-ph-lcd-flex', 'f-ph-power-btn', 'f-ph-spk', 'f-ph-cam', 'f-ph-emmc', 'f-ph-sim', 'f-ph-wifi-bt', 'f-ph-backlight', 'f-ph-chg-port', 'f-sw-poe', 'f-sw-loop', 'f-sw-uplink', 'f-sw-seg', 'f-sw-console', 'f-sw-psu-fan', 'f-sw-opt', 'f-sw-aging', 'f-sw-mgmt', 'f-sw-firmware', 'f-mk-boot', 'f-mk-lic', 'f-mk-mgmt', 'f-mk-bband', 'f-mk-brdg', 'f-mk-fw', 'f-mk-dhcp', 'f-mk-wireless', 'f-mk-portal', 'f-mk-bk',
  // منبع تغذیه‌ی صنعتی ۲۴ ولت و تابلوی برق — بخش ۵۰
  'f-ind-psu24-np', 'f-ind-psu24-trim', 'f-ind-psu24-fuse', 'f-ind-psu24-red', 'f-ind-psu24-parallel', 'f-ind-psu24-redund', 'f-ind-psu24-rail', 'f-ind-rcd', 'f-ind-breaker', 'f-ind-ct',
  // میکروتیک ۲: فایروال، NAT، تونل و پایش — بخش ۵۱
  'f-mk-fw-nat', 'f-mk-fw-portfwd', 'f-mk-fw-rules', 'f-mk-fw-conn', 'f-mk-fw-log', 'f-mk-tunnel-vpn', 'f-mk-route', 'f-mk-qos', 'f-mk-upgrade', 'f-mk-monitor',
  // ایمنی تعمیر یو‌پی‌اس و کارگاه — بخش ۵۲
  'f-ups-safe-open', 'f-ups-hv-cap', 'f-ups-battery-safe', 'f-ups-earth-leak', 'f-ups-short-protect', 'f-ups-hot-touch', 'f-ups-sine-test', 'f-ups-charger-relay', 'f-ups-bench-log',
  // تعمیرگاه پیشرفته — بخش ۵۳
  'f-pd-negotiate', 'f-pd-vbus-fuse', 'f-pd-cc-short', 'f-buck-short', 'f-buck-feedback', 'f-water-ultrasonic', 'f-water-corrosion', 'f-solar-mppt', 'f-thermal-cam'
,
  'f-pb-protect', 'f-pb-boost-sw', 'f-pb-charge-ic', 'f-pb-usbc', 'f-pb-cell-balance', 'f-motor-hbridge', 'f-motor-snubber', 'f-motor-current', 'f-motor-encoder',
  'f-adp-nopower', 'f-adp-cap', 'f-adp-mosfet', 'f-adp-diode', 'f-adp-feedback', 'f-adp-cable', 'f-adp-usbc', 'f-adp-protect', 'f-adp-thermal'];
// دسته‌بندی درس‌های خطایابی (کلید meter هر درس) به مسیر
const TRACK_OF_METER = {
  // مبانی و تست قطعه
  short: 'core', diode: 'core', cap: 'core', sw: 'core', order: 'core', solder: 'core', trace: 'core', fuse: 'core',
  // تغذیه و رگولاتور
  supply: 'power', reg: 'power',
  // سیگنال و دیجیتال
  chip: 'signal', boot: 'signal',
  // کار با ابزار اندازه‌گیری
  mminro: 'tools', mmvolt: 'tools', mmohm: 'tools', mmamp: 'tools', mmprobe: 'tools',
  scopeintro: 'tools', scoperipple: 'tools', scopeclock: 'tools', scopepwm: 'tools',
  rework: 'tools', wick: 'tools', prog: 'tools',
  injection: 'tools', rosin: 'tools', esr: 'tools', half: 'tools', siginj: 'tools', curr: 'tools',
  water: 'tools', cracked: 'tools', surge: 'tools', padlift: 'tools', tempfix: 'tools', modular: 'tools',
  lcrcap: 'tools', lcrind: 'tools', testtran: 'tools', testunknown: 'tools',
};
// دسته‌بندی قطعه‌ها (PCAT) به مسیر
const TRACK_OF_CAT = { r: 'part', k: 'part', l: 'part', d: 'part', t: 'part', u: 'signal', m: 'part', q: 'signal', b: 'signal', f: 'power', y: 'power' };

// درس‌های «رفع عیب بورد» شناسه‌ی f-* مشخص دارند (بر پایه‌ی id، چون meter آن‌ها صحنه‌ی متحرک است نه دسته‌بندی)
const BOARD_IDS = [
  'f-no-power', 'f-boot-loop', 'f-usb', 'f-backlight', 'f-charge', 'f-overheat', 'f-osc', 'f-lcd', 'f-ethernet', 'f-firmware',
  'f-cold-joint', 'f-water-damage', 'f-noise', 'f-switch', 'f-spi-flash', 'f-jtag', 'f-led-dead', 'f-pump', 'f-mosfet-burn', 'f-decision'
];
const trackOfFault = f => (f && REPAIR_IDS.includes(f.id)) ? 'repair' : (f && BOARD_IDS.includes(f.id)) ? 'board' : (TRACK_OF_METER[(f && f.meter) || ''] || 'core');
const trackOfPart = p => TRACK_OF_CAT[(p && p.cat) || ''] || 'part';
const trackOf = x => (x && x.meter) ? trackOfFault(x) : trackOfPart(x);

// دسته‌بندی درس‌های خطایابی برای کارت‌ها و فیلترها
const CATS = [
  { id: 'core', t: 'مبانی و تست قطعه', icon: '🔎' },
  { id: 'power', t: 'تغذیه و رگولاتور', icon: '⚡' },
  { id: 'signal', t: 'آی‌سی، حافظه و فریمور', icon: '🧠' },
  { id: 'board', t: 'رفع عیب بورد', icon: '🧰' },
  { id: 'tools', t: 'کار با ابزار اندازه‌گیری', icon: '📏' },
  { id: 'repair', t: 'تعمیرات انواع بورد', icon: '🛠️' }
];
const OTHER_CAT = { id: 'other', t: 'سایر', icon: '📚' };
const catOfFault = f => CATS.find(c => c.id === trackOfFault(f)) || OTHER_CAT;

// نرمال‌سازی فارسی برای جستجو: ی و ک عربی، نیم‌فاصله و حروف بزرگ و کوچک
const norm = s => String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u064b-\u065f]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
// نسخه‌ی بی‌فاصله: برای وقتی کاربر «امن‌سازی» یا «امن سازی» می‌نویسد ولی عنوان «امنسازی» است (و برعکس)
const squash = s => norm(s).replace(/ /g, '');

// معادل‌های لاتین برای املای فارسی اصطلاح‌ها (عنوان‌ها معمولاً لاتین‌اند: «مقاومت» ← resistor)
const ALIAS = [['مقاومت', 'resistor'], ['خازن', 'capacitor'], ['دیود', 'diode'], ['ماسفت', 'mosfet'], ['ترانزیستور', 'transistor'],
  ['سلف', 'inductor'], ['رله', 'relay'], ['فیوز', 'fuse'], ['کریستال', 'crystal'], ['رگولاتور', 'regulator'],
  ['آی سی', 'ic'], ['ای سی', 'ic'], ['میکرو', 'micro'], ['برد', 'board'], ['شارژ', 'charge'], ['بوت', 'boot'],
  ['اتصال کوتاه', 'short'], ['لحیم', 'solder'], ['کامپیوتر', 'computer'], ['موبایل', 'mobile']].map(([a, b]) => [norm(a), b]);
// فهرست «جمله‌های جستجو»: خود پرسش و نسخه‌هایی که اصطلاح فارسی در آن‌ها با معادل لاتین عوض شده است
const variants = q => {
  const n = norm(q), out = [n];
  for (const [a, b] of ALIAS) if (n.includes(a)) out.push(n.replace(a, b));
  return [...new Set(out)].map(v => v.split(' ').filter(Boolean)).filter(t => t.length);
};

// فیلتر درس‌های خطایابی: جستجو + وضعیت (انجام‌نشده/تمام‌شده) + دسته
const filterFaults = (list, f, doneIds, catOf) => {
  const vs = variants(f.q), dn = new Set(doneIds || []);
  return (list || []).filter(x => {
    if (f.st === 'todo' && dn.has(x.id)) return false;
    if (f.st === 'done' && !dn.has(x.id)) return false;
    if (f.cat && f.cat !== 'all') { const c = catOf(x); if (!c || c.id !== f.cat) return false; }
    if (f.track && f.track !== 'all' && trackOf(x) !== f.track) return false;   // فیلتر مسیر یادگیری
    if (vs.length) {
      const hay = norm([x.fa, x.en, x.intro, x.tool, (x.steps || []).map(s => s.t + ' ' + s.d).join(' ')].join(' '));
      const hay2 = squash(hay);
      if (!vs.some(toks => toks.every(t => hay.includes(t)) || hay2.includes(toks.join('')))) return false;
    }
    return true;
  });
};

// جستجوی سریع (Ctrl+K): همه‌ی کلمه‌ها باید در عنوان یا توضیح باشند؛ تطابق عنوان بالاتر می‌نشیند
const palFilter = (items, q, max = 12) => {
  const vs = variants(q);
  if (!vs.length) return items.slice(0, max);
  const scored = [];
  items.forEach((it, i) => {
    const t = norm(it.t), all = t + ' ' + norm(it.sub) + ' ' + norm(it.x);
    let best = 9;
    for (const toks of vs) {
      if (!toks.every(k => all.includes(k))) continue;
      best = Math.min(best, toks.every(k => t.startsWith(k) || t.includes(' ' + k)) ? 0 : toks.every(k => t.includes(k)) ? 1 : 2);
    }
    if (best < 9) scored.push([best, i, it]);
  });
  return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, max).map(x => x[2]);
};

const skeleton = n => `<div class="skel-wrap" aria-busy="true" aria-label="در حال بارگذاری">${'<div class="skel"></div>'.repeat(n)}</div>`;
