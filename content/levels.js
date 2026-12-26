// سطح‌بندی درس‌ها: مبتدی، متوسط، پیشرفته
// هر درس یک سطح دارد که با آن یادگیرنده می‌فهمد از کجا شروع کند و چه چیزی پیش‌نیاز است.
//   b = مبتدی (بدون ابزار پیشرفته، یک مولتی‌متر و یک هویه کافی است)
//   i = متوسط (نیاز به اسیلوسکوپ یا منبع محدود یا تجربه‌ی کار روی برد)
//   a = پیشرفته (ولتاژ بالا، RF، BGA، فریمور، تجهیزات صنعتی و پزشکی)
// این فایل روی داده‌ی هر درس (`f.level`) می‌نشیند و در سرور به همه‌ی درس‌ها اضافه می‌شود.

const LEVEL_INFO = {
  b: { id: 'b', t: 'مبتدی', icon: '🌱', color: '#34c97a', note: 'شروع از اینجا؛ یک مولتی‌متر و حوصله کافی است.' },
  i: { id: 'i', t: 'متوسط', icon: '🔧', color: '#ffd23f', note: 'با اسیلوسکوپ و منبع محدود؛ تجربه‌ی کار روی برد لازم است.' },
  a: { id: 'a', t: 'پیشرفته', icon: '🔥', color: '#f2635a', note: 'ولتاژ بالا، RF، BGA یا تجهیزات صنعتی/پزشکی؛ احتیاط جدی.' }
};

// سطح هر درس. پیش‌فرض برای درس‌های تعریف‌نشده «متوسط» است.
const LEVELS = {
  // ---------- مبانی و تست قطعه ----------
  'f-short': 'b', 'f-fuse': 'b', 'f-diode': 'b', 'f-cap': 'b', 'f-mosfet': 'i',
  'f-trace': 'i', 'f-solder': 'b', 'f-order': 'b', 'f-weld-igbt': 'a', 'f-weld-driver': 'a',
  // ---------- تغذیه و سیگنال ----------
  'f-reg': 'b', 'f-supply': 'b', 'f-ic': 'i',
  // ---------- رفع عیب بورد ----------
  'f-no-power': 'b', 'f-boot-loop': 'i', 'f-usb': 'b', 'f-backlight': 'i', 'f-charge': 'b',
  'f-overheat': 'b', 'f-osc': 'i', 'f-lcd': 'i', 'f-ethernet': 'i', 'f-firmware': 'a',
  'f-cold-joint': 'b', 'f-water-damage': 'i', 'f-noise': 'i', 'f-switch': 'b', 'f-spi-flash': 'a',
  'f-jtag': 'a', 'f-led-dead': 'b', 'f-pump': 'i', 'f-mosfet-burn': 'i', 'f-decision': 'b',
  // ---------- کار با ابزار اندازه‌گیری ----------
  'f-mm-intro': 'b', 'f-mm-volt': 'b', 'f-mm-ohm': 'b', 'f-mm-current': 'b', 'f-mm-probe': 'b',
  'f-scope-intro': 'i', 'f-scope-ripple': 'i', 'f-scope-clock': 'i', 'f-scope-pwm': 'i',
  'f-rework': 'i', 'f-wick': 'b', 'f-prog': 'a', 'f-injection': 'a', 'f-rosin': 'i', 'f-esr': 'i',
  'f-halfsplit': 'b', 'f-siginj': 'i', 'f-curr': 'i', 'f-water': 'i', 'f-cracked': 'a', 'f-surge': 'i',
  'f-padlift': 'i', 'f-tempfix': 'i', 'f-modular': 'i', 'f-lcrcap': 'i', 'f-lcrind': 'i',
  'f-testtran': 'i', 'f-testunknown': 'b',
  // ---------- مادربرد ----------
  'f-mb-no-power': 'b', 'f-mb-vrm': 'a', 'f-mb-short-12v': 'i', 'f-mb-ram': 'b', 'f-mb-post': 'i', 'f-mb-pcie': 'i',
  // ---------- لپ‌تاپ ----------
  'f-laptop-charger': 'b', 'f-laptop-kb': 'b', 'f-laptop-backlight': 'i',
  'f-lap-dcjack': 'i', 'f-lap-bios': 'a', 'f-lap-bga': 'a',
  // ---------- موبایل ----------
  'f-phone-water': 'i', 'f-phone-nand': 'a', 'f-phone-touch': 'i', 'f-phone-no-service': 'a',
  // ---------- تلویزیون و اینورتر ----------
  'f-tv-psu': 'i', 'f-tv-backlight': 'i', 'f-inverter': 'a',
  // ---------- منبع تغذیه ----------
  'f-psu-atx': 'i', 'f-psu-output': 'i', 'f-smps-feedback': 'a',
  // ---------- برد صنعتی ----------
  'f-inductive-load': 'i', 'f-arduino': 'b', 'f-motor-driver': 'i', 'f-plc-io': 'i',
  // ---------- ECU خودرو ----------
  'f-ecu-power': 'i', 'f-ecu-sensor': 'i', 'f-ecu-can': 'a', 'f-ecu-output': 'i', 'f-ecu-flash': 'a',
  // ---------- جوشکاری ----------
  'f-weld-output': 'a', 'f-weld-feedback': 'a',
  // ---------- لوازم خانگی ----------
  'f-wm-no-power': 'b', 'f-wm-relay': 'i', 'f-wm-inverter': 'a', 'f-wm-sensor': 'i', 'f-wm-display': 'i',
  'f-rf-power': 'b', 'f-rf-defrost': 'i', 'f-rf-compressor': 'i', 'f-rf-fan': 'i', 'f-rf-display': 'i',
  // ---------- کولر گازی ----------
  'f-ac-no-power': 'b', 'f-ac-sensor': 'i', 'f-ac-fan': 'i', 'f-ac-relay': 'i', 'f-ac-comm': 'a',
  'f-ac-inverter': 'a', 'f-ac-ipm': 'a', 'f-ac-thyristor': 'a', 'f-ac-display': 'i',
  // ---------- درایور LED ----------
  'f-led-no-light': 'b', 'f-led-flicker': 'b', 'f-led-strip': 'b', 'f-led-constant': 'i', 'f-led-dimmer': 'a',
  'f-led-ic': 'i', 'f-led-buck': 'i', 'f-led-pfc': 'a', 'f-led-solar': 'i',
  // ---------- یو‌پی‌اس و اینورتر ----------
  'f-ups-no-power': 'b', 'f-ups-battery': 'b', 'f-ups-inverter': 'a', 'f-ups-charger-ic': 'i',
  'f-ups-relay': 'i', 'f-inv-mosfet': 'a', 'f-inv-driver': 'a', 'f-inv-lc-filter': 'i', 'f-inv-softstart': 'i',
  // ---------- شارژر EV ----------
  'f-evse-no-power': 'i', 'f-evse-contactor': 'i', 'f-evse-pilot': 'a', 'f-evse-prox': 'a', 'f-evse-meter': 'a',
  'f-obc-hv': 'a', 'f-obc-igbt': 'a', 'f-obc-dcdc': 'a', 'f-obc-comm': 'a',
  // ---------- آمپلی‌فایر ----------
  'f-amp-no-power': 'b', 'f-amp-output-ic': 'i', 'f-amp-preamplifier': 'i', 'f-amp-protect': 'i',
  'f-amp-speaker': 'b', 'f-amp-smps': 'i', 'f-amp-btl': 'i', 'f-amp-classd': 'a',
  // ---------- اینورتر خورشیدی ----------
  'f-pv-no-power': 'i', 'f-pv-mppt': 'a', 'f-pv-igbt': 'a', 'f-pv-relay': 'i', 'f-pv-comm': 'i',
  'f-pv-battery': 'i', 'f-pv-string': 'i', 'f-pv-cooling': 'i',
  // ---------- جوش اینورتری ----------
  'f-weld-no-power': 'b', 'f-weld-bridge': 'a', 'f-weld-gatedrv': 'a', 'f-weld-no-output': 'a',
  'f-weld-aux': 'i', 'f-weld-display': 'i', 'f-weld-hf': 'a', 'f-weld-feed': 'i',
  // ---------- CNC ----------
  'f-cnc-psu': 'b', 'f-cnc-comm': 'i', 'f-cnc-step': 'i', 'f-cnc-enable': 'i', 'f-cnc-limit': 'i',
  'f-cnc-spindle': 'i', 'f-cnc-drv-ic': 'a',
  // ---------- تجهیزات پزشکی ----------
  'f-med-psu': 'i', 'f-med-ecg': 'a', 'f-med-spo2': 'a', 'f-med-nibp': 'a', 'f-med-vent': 'a',
  'f-med-defib': 'a', 'f-med-infus': 'i', 'f-med-esu': 'a',
  // ---------- BMS ----------
  'f-bms-sense': 'i', 'f-bms-balance': 'i', 'f-bms-mosfet': 'i', 'f-bms-afe': 'a', 'f-bms-comm': 'i',
  'f-bms-precharge': 'a', 'f-bms-insul': 'a', 'f-bms-inv': 'a',
  // ---------- آسانسور ----------
  'f-lift-psu': 'i', 'f-lift-relay': 'i', 'f-lift-vfd': 'a', 'f-lift-enc': 'i', 'f-lift-brake': 'i',
  'f-lift-door': 'i', 'f-lift-enc-lcd': 'i', 'f-lift-mot': 'a',
  // ---------- PLC ----------
  'f-plc-pwr': 'b', 'f-plc-di': 'i', 'f-plc-do': 'i', 'f-plc-ai': 'i', 'f-plc-comm': 'i',
  'f-plc-mod': 'i', 'f-plc-wdt': 'i', 'f-plc-hmi': 'i',
  // ---------- تجهیزات آزمایشگاهی ----------
  'f-lab-psu': 'i', 'f-lab-dmm': 'a', 'f-lab-dso': 'a', 'f-lab-sig': 'a', 'f-lab-lcr': 'a',
  'f-lab-chg': 'i', 'f-lab-comm': 'i', 'f-lab-probe': 'i',
  // ---------- روشنایی صحنه ----------
  'f-light-psu': 'b', 'f-light-triac': 'a', 'f-light-ssr': 'i', 'f-light-dmx': 'i', 'f-light-addr': 'b',
  'f-light-zero': 'a', 'f-light-mos': 'i', 'f-light-iso': 'a',
  // ---------- CCTV ----------
  'f-cctv-psu': 'b', 'f-cctv-hdd': 'b', 'f-cctv-poe': 'i', 'f-cctv-hdmi': 'i', 'f-cctv-net': 'i',
  'f-cctv-boot': 'i', 'f-door-relay': 'b', 'f-door-card': 'i',
  // ---------- ESS ----------
  'f-ess-bms': 'i', 'f-ess-chg': 'a', 'f-ess-dcdc': 'a', 'f-ess-inv': 'a', 'f-ess-sense': 'i',
  'f-ess-relay': 'i', 'f-ess-comm': 'i', 'f-ess-probe': 'a',
  // ---------- لیزر ----------
  'f-laser-tube': 'a', 'f-laser-psu': 'a', 'f-laser-ctrl': 'i', 'f-laser-water': 'i', 'f-laser-air': 'i',
  'f-laser-switch': 'b', 'f-laser-fw': 'i', 'f-laser-hv-safe': 'a',
  // ---------- روتر CNC ----------
  'f-router-drv': 'i', 'f-router-psu': 'b', 'f-router-usb': 'i', 'f-router-vfd': 'a', 'f-router-limit': 'i',
  'f-router-probe': 'i', 'f-router-coolant': 'i', 'f-router-estop': 'b',
  // ---------- چاپگر سه‌بعدی ----------
  'f-3dp-mb': 'b', 'f-3dp-hotend': 'i', 'f-3dp-drv': 'i', 'f-3dp-fan': 'b', 'f-3dp-bed': 'i',
  'f-3dp-limit': 'b', 'f-3dp-fw': 'i', 'f-3dp-safe': 'i',
  // ---------- کنسول ----------
  'f-con-hdmi': 'i', 'f-con-bluray': 'i', 'f-con-overheat': 'b', 'f-con-charge': 'i',
  // ---------- صدا ----------
  'f-audio-jack': 'b', 'f-audio-hum': 'b', 'f-audio-distort': 'i', 'f-audio-bt': 'i', 'f-audio-mic': 'b',
  'f-audio-switch': 'b',
  // ---------- دیتاسنتر و رک ----------
  'f-srv-psu': 'i', 'f-srv-fan': 'i', 'f-srv-raid': 'i', 'f-srv-ram': 'i',
  'f-srv-bmc': 'a', 'f-srv-net': 'i', 'f-srv-disk': 'i', 'f-srv-ups': 'i',
  // ---------- دستگاه اداری ----------
  'f-adm-printer': 'b', 'f-adm-toner': 'b', 'f-adm-fuser': 'i', 'f-adm-motor': 'i',
  'f-adm-panel': 'b', 'f-adm-net': 'b', 'f-adm-scan': 'i', 'f-adm-fw': 'a',
  // ---------- وسایل نقلیه برقی ----------
  'f-ev-mot-ctrl': 'a', 'f-ev-mot-hall': 'i', 'f-ev-mot-throttle': 'b', 'f-ev-mot-brake': 'b',
  'f-ev-mot-dcdc': 'i', 'f-ev-mot-chg': 'a', 'f-ev-mot-bms': 'a', 'f-ev-mot-inst': 'b',
  // ---------- تلویزیون و بردهای آن (تکمیلی) ----------
  'f-tv-nosignal': 'b', 'f-tv-panel': 'i', 'f-tv-tcon': 'a', 'f-tv-nosound': 'b',
  'f-tv-mainboard': 'a', 'f-tv-hdmi': 'b', 'f-tv-usb': 'b', 'f-tv-remote': 'b',
  'f-tv-standby': 'i', 'f-tv-lamp': 'a',
  // ---------- کنسول بازی و دستی (تکمیلی) ----------
  'f-con-fan': 'b', 'f-con-power': 'i', 'f-con-usb': 'b', 'f-con-wifi': 'i', 'f-con-bt': 'i',
  'f-con-nand': 'a', 'f-con-lens': 'i', 'f-con-joy': 'b', 'f-con-thermal': 'b',
  'f-con-batt': 'b', 'f-con-charge2': 'i', 'f-con-fw': 'a', 'f-con-solder': 'a',
  // ---------- ماژول ESP32 / ESP8266 ----------
  'f-esp-psu': 'i', 'f-esp-boot': 'i', 'f-esp-wifi': 'i', 'f-esp-gpio': 'i',
  'f-esp-adc': 'a', 'f-esp-usb': 'b', 'f-esp-flash': 'a',
  // ---------- PDU و توزیع برق رک ----------
  'f-dc-pdu': 'i', 'f-dc-pdu-relay': 'i', 'f-dc-pdu-meter': 'a', 'f-dc-pdu-net': 'i',
  'f-dc-pdu-surge': 'i', 'f-dc-pdu-ats': 'a', 'f-dc-pdu-fuse': 'b', 'f-dc-pdu-fan': 'i',
  // ---------- IoT ----------
  'f-iot-nopower': 'b', 'f-iot-relay': 'b', 'f-iot-wifi': 'i', 'f-iot-touch': 'b', 'f-iot-firmware': 'a',
  'f-iot-ledstrip': 'i'
};

// سطح یک درس: اگر تعریف نشده بود «متوسط»
const levelOf = id => LEVELS[id] || 'i';

module.exports = { LEVELS, LEVEL_INFO, levelOf };
