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
  'f-iot-ledstrip': 'i',
  // ---------- پاوربانک، مودم/روتر، تبلت و کارت گرافیک ----------
  'f-pb-nopower': 'b',
  'f-pb-charge': 'b',
  'f-pb-boost': 'i',
  'f-pb-usb': 'b',
  'f-pb-led': 'b',
  'f-pb-cell': 'b',
  'f-rt-psu': 'b',
  'f-rt-wifi': 'i',
  'f-rt-wan': 'i',
  'f-rt-lan': 'b',
  'f-rt-fw': 'a',
  'f-rt-usb': 'b',
  'f-tab-nopower': 'i',
  'f-tab-charge': 'b',
  'f-tab-touch': 'i',
  'f-tab-lcd': 'i',
  'f-tab-wifi': 'i',
  'f-gpu-nopower': 'b',
  'f-gpu-artifact': 'a',
  'f-gpu-fan': 'b',
  'f-gpu-hdmi': 'i',
  'f-gpu-vrm': 'a',
  'f-gpu-solder': 'a',
  'f-gpu-bios': 'a',
  'f-gpu-power': 'i',
  // آشپزخانه و لوازم خانگی
  'f-kit-mw-nopower': 'a',
  'f-kit-mw-heat': 'a',
  'f-kit-mw-door': 'b',
  'f-kit-mw-turntable': 'i',
  'f-kit-mw-keypad': 'b',
  'f-kit-mw-hv': 'a',
  'f-kit-dw-nopower': 'b',
  'f-kit-dw-pump': 'i',
  'f-kit-dw-fill': 'b',
  'f-kit-dw-heat': 'b',
  'f-kit-dw-drain': 'b',
  'f-kit-dw-sensor': 'b',
  'f-kit-hood-fan': 'i',
  'f-kit-hood-light': 'b',
  'f-kit-hood-speed': 'b',
  'f-kit-hood-key': 'b',
  'f-kit-hood-motor': 'i',
  'f-kit-mix-nopower': 'b',
  'f-kit-mix-motor': 'i',
  'f-kit-mix-switch': 'b',
  'f-kit-mix-blade': 'i',
  'f-kit-mix-speed': 'b',
  'f-kit-kettle-nopower': 'b',
  'f-kit-kettle-heat': 'i',
  'f-kit-kettle-thermo': 'b',
  'f-kit-kettle-switch': 'b',
  'f-kit-kettle-scale': 'i',
  'f-kit-iron-heat': 'b',
  'f-kit-iron-thermo': 'i',
  'f-kit-iron-steam': 'b',
  'f-kit-iron-temp': 'b',
  'f-kit-vac-nopower': 'b',
  'f-kit-vac-motor': 'i',
  'f-kit-vac-brush': 'i',
  'f-kit-vac-batt': 'a',
  'f-kit-coffee-nopower': 'b',
  'f-kit-coffee-pump': 'i',
  'f-kit-coffee-heat': 'b',
  'f-kit-coffee-grind': 'i',
  'f-kit-toast-nopower': 'b',
  'f-kit-toast-heat': 'b',
  'f-kit-toast-timer': 'b',
  'f-kit-fan-motor': 'i',
  'f-kit-fan-speed': 'b',
  'f-kit-fan-key': 'b',
  'f-kit-fan-cap': 'i',
  'f-kit-oven-heat': 'b',
  'f-kit-oven-thermo': 'b',
  'f-kit-oven-door': 'b',
  'f-kit-rice-heat': 'b',
  'f-kit-rice-sensor': 'b',
  'f-kit-rice-lid': 'b',
  'f-kit-fryer-heat': 'b',
  'f-kit-fryer-fan': 'i',
  'f-kit-fryer-nopower': 'b',
  'f-kit-bread-heat': 'b',
  'f-kit-bread-motor': 'i',
  'f-kit-purif-pump': 'a',
  'f-kit-purif-valve': 'b',
  'f-kit-purif-sensor': 'i',
  'f-kit-blender-motor': 'i',
  'f-kit-blender-speed': 'b',
  'f-kit-blender-coupler': 'i',
  'f-kit-juicer-motor': 'i',
  'f-kit-juicer-nopower': 'b',
  'f-kit-grill-heat': 'b',
  'f-kit-grill-thermo': 'i',
  'f-kit-steam-psu': 'b',
  'f-kit-steam-heat': 'i',
  'f-kit-steam-pump': 'b',
  'f-kit-induct-coil': 'a',
  'f-kit-induct-fan': 'a',
  'f-kit-induct-igbt': 'a',
  'f-kit-induct-thermo': 'a',
  'f-kit-ceramic-ring': 'i',
  'f-kit-ceramic-relay': 'b',
  'f-kit-ceramic-sensor': 'b',
  'f-kit-garage-psu': 'a',
  'f-kit-garage-motor': 'i',
  'f-kit-garage-limit': 'b',
  'f-kit-garage-remote': 'b',
  'f-kit-curtain-motor': 'i',
  'f-kit-curtain-limit': 'b',
  'f-kit-curtain-psu': 'b',
  'f-kit-lock-psu': 'b',
  'f-kit-lock-motor': 'a',
  'f-kit-lock-keypad': 'b',
  'f-kit-lock-sensor': 'b',
  'f-kit-robot-psu': 'b',
  'f-kit-robot-motor': 'i',
  'f-kit-robot-sensor': 'i',
  'f-kit-robot-charge': 'a',
  'f-kit-heater-psu': 'b',
  'f-kit-heater-elem': 'b',
  'f-kit-heater-thermo': 'b',
  'f-kit-heater-fan': 'i',
  // دوربین مداربسته و ضبط‌کننده
  'f-cam-nopower': 'b',
  'f-cam-poew': 'i',
  'f-cam-ir': 'i',
  'f-cam-daynight': 'i',
  'f-cam-lens': 'b',
  'f-cam-focus': 'i',
  'f-cam-ip': 'i',
  'f-cam-rtsp': 'i',
  'f-cam-water': 'a',
  'f-cam-lan': 'b',
  'f-cam-audio': 'i',
  'f-cam-ptz': 'i',
  'f-nvr-psu': 'b',
  'f-nvr-hdd': 'i',
  'f-nvr-nosignal': 'i',
  'f-nvr-lan': 'i',
  'f-nvr-fw': 'a',
  'f-nvr-usb': 'b',
  'f-nvr-fan': 'b',
  'f-nvr-time': 'b',
  // لپ‌تاپ و موبایل
  'f-lap-nopower': 'a',
  'f-lap-bsod': 'b',
  'f-lap-fan': 'b',
  'f-lap-hdd': 'a',
  'f-lap-screen': 'a',
  'f-lap-thermal': 'b',
  'f-lap-usb': 'a',
  'f-lap-wifi': 'a',
  'f-lap-audio': 'a',
  'f-ph-nopower': 'a',
  'f-ph-charge': 'a',
  'f-ph-lcd': 'a',
  // مادربرد، منبع تغذیه، جوش قدیمی، یو‌پی‌اس، ESP و صوت
  'f-psu-5vsb': 'b',
  'f-psu-ripple': 'a',
  'f-psu-cap-bulge': 'a',
  'f-mb-cap': 'a',
  'f-mb-vbat': 'a',
  'f-mb-fan': 'a',
  'f-mb-usb': 'b',
  'f-mb-nvme': 'a',
  'f-mb-frontpanel': 'b',
  'f-weldold-fuse': 'b',
  'f-weldold-diode': 'b',
  'f-ups-rly-drive': 'i',
  'f-ups-fuse': 'b',
  'f-esp-brownout': 'a',
  'f-esp-uart': 'a',
  'f-audio-preamp': 'i',
  'f-audio-pot': 'b',
  'f-plc-diode': 'a',
  // تبلت و نمایشگر لمسی
  'f-tab-backlight': 'a',
  'f-tab-touch-ic': 'a',
  'f-tab-ghost': 'b',
  'f-tab-digitizer': 'b',
  'f-tab-tcon': 'a',
  'f-tab-batt-ic': 'a',
  'f-tab-otg': 'a',
  'f-tab-audio': 'a',
  'f-tab-cam': 'a',
  'f-tab-antenna': 'a',
  // برد خودرو (ECU)
  'f-ecu-immob': 'a',
  'f-ecu-injector': 'a',
  'f-ecu-ignition': 'a',
  'f-ecu-can-wire': 'a',
  'f-ecu-5vref': 'b',
  'f-ecu-crank': 'a',
  'f-ecu-throttle': 'a',
  'f-ecu-maf': 'a',
  'f-ecu-lambda': 'b',
  'f-ecu-water': 'a',
  // مادربرد کامپیوتر
  'f-mb-24pin': 'a',
  'f-mb-8pin': 'b',
  'f-mb-rtc': 'a',
  'f-mb-audio': 'a',
  'f-mb-lan': 'a',
  'f-mb-io': 'a',
  'f-mb-bios': 'a',
  'f-mb-fuse': 'i',
  'f-mb-psu-cable': 'b',
  'f-mb-standoff': 'b',
  // مادربرد کامپیوتر
  'f-plc-safety': 'i',
  'f-plc-sensor-npn': 'i',
  'f-plc-4-20ma': 'b',
  'f-plc-rtd': 'i',
  'f-plc-cpu-run': 'b',
  'f-plc-expansion-24v': 'b',
  'f-plc-encoder': 'i',
  'f-plc-rs485': 'i',
  'f-plc-relay-coil': 'i',
  'f-plc-hmi-comm': 'b',
  // مادربرد کامپیوتر
  'f-plc-vfd': 'i',
  'f-plc-stepper': 'i',
  'f-plc-pid': 'i',
  'f-plc-diag-led': 'b',
  'f-plc-thermocouple-cold': 'i',
  'f-plc-softstart': 'i',
  'f-plc-servo': 'i',
  'f-plc-modbus-tcp': 'i',
  'f-plc-load-wiring': 'i',
  'f-plc-ground-shield': 'b',
  // کامپیوتر، موبایل، سوئیچ و میکروتیک
  'f-pc-noboot': 'b',
  'f-pc-overheat': 'b',
  'f-pc-nosignal': 'b',
  'f-pc-usb3': 'b',
  'f-pc-cmos': 'i',
  'f-pc-psu-12v': 'i',
  'f-pc-hdd-click': 'a',
  'f-pc-ram-slot': 'b',
  'f-pc-gpu-fan': 'a',
  'f-pc-audio-jack': 'b',
  'f-ph-chg-ic': 'b',
  'f-ph-lcd-flex': 'i',
  'f-ph-power-btn': 'i',
  'f-ph-spk': 'b',
  'f-ph-cam': 'a',
  'f-ph-emmc': 'a',
  'f-ph-sim': 'i',
  'f-ph-wifi-bt': 'a',
  'f-ph-backlight': 'a',
  'f-ph-chg-port': 'b',
  'f-sw-poe': 'a',
  'f-sw-loop': 'a',
  'f-sw-uplink': 'a',
  'f-sw-seg': 'a',
  'f-sw-console': 'a',
  'f-sw-psu-fan': 'i',
  'f-sw-opt': 'a',
  'f-sw-aging': 'i',
  'f-sw-mgmt': 'a',
  'f-sw-firmware': 'a',
  'f-mk-boot': 'a',
  'f-mk-lic': 'a',
  'f-mk-mgmt': 'a',
  'f-mk-bband': 'a',
  'f-mk-brdg': 'a',
  'f-mk-fw': 'a',
  'f-mk-dhcp': 'a',
  'f-mk-wireless': 'i',
  'f-mk-portal': 'a',
  'f-mk-bk': 'a',
  // منبع تغذیه‌ی صنعتی ۲۴ ولت و تابلوی برق
  'f-ind-psu24-np': 'i',
  'f-ind-psu24-trim': 'a',
  'f-ind-psu24-fuse': 'a',
  'f-ind-psu24-red': 'a',
  'f-ind-psu24-parallel': 'a',
  'f-ind-psu24-redund': 'a',
  'f-ind-psu24-rail': 'i',
  'f-ind-rcd': 'a',
  'f-ind-breaker': 'a',
  'f-ind-ct': 'a',
  // میکروتیک ۲: فایروال، NAT، تونل و پایش
  'f-mk-fw-nat': 'a',
  'f-mk-fw-portfwd': 'a',
  'f-mk-fw-rules': 'i',
  'f-mk-fw-conn': 'a',
  'f-mk-fw-log': 'a',
  'f-mk-tunnel-vpn': 'a',
  'f-mk-route': 'a',
  'f-mk-qos': 'a',
  'f-mk-upgrade': 'i',
  'f-mk-monitor': 'a',
  // ایمنی تعمیر یو‌پی‌اس و کارگاه
  'f-ups-safe-open': 'b',
  'f-ups-hv-cap': 'a',
  'f-ups-battery-safe': 'b',
  'f-ups-earth-leak': 'a',
  'f-ups-short-protect': 'i',
  'f-ups-hot-touch': 'i',
  'f-ups-sine-test': 'i',
  'f-ups-charger-relay': 'i',
  'f-ups-bench-log': 'b'
};

// سطح یک درس: اگر تعریف نشده بود «متوسط»
const levelOf = id => LEVELS[id] || 'i';


// ---------- بخش ۵۴: تعمیر پاوربانک و درایور موتور ----------
Object.assign(LEVELS, {
  'f-pb-protect': 'i', 'f-pb-boost-sw': 'i', 'f-pb-charge-ic': 'i',
  'f-pb-usbc': 'i', 'f-pb-cell-balance': 'i',
  'f-motor-hbridge': 'i', 'f-motor-snubber': 'i', 'f-motor-current': 'i', 'f-motor-encoder': 'i'
});


// ---------- بخش ۵۵: تعمیر شارژر لپ‌تاپ و آداپتور ----------
Object.assign(LEVELS, {
  'f-adp-nopower': 'a', 'f-adp-cap': 'a', 'f-adp-mosfet': 'a',
  'f-adp-diode': 'a', 'f-adp-feedback': 'a',
  'f-adp-cable': 'i', 'f-adp-usbc': 'i', 'f-adp-protect': 'a', 'f-adp-thermal': 'i'
});

// ---------- بخش ۵۶: اینترنت اشیا (IoT) ----------
Object.assign(LEVELS, {
  'f-iot-sensor-nan': 'b', 'f-iot-relay-chatter': 'i', 'f-iot-wifi-drop': 'b', 'f-iot-esp-brownout': 'i',
  'f-iot-adc-level': 'i', 'f-iot-mqtt-down': 'i', 'f-iot-raspi-gpio': 'b', 'f-iot-ota-fail': 'a'
});

module.exports = { LEVELS, LEVEL_INFO, levelOf };
// ---------- بخش ۵۳: تعمیرگاه پیشرفته (USB-C PD، مبدل‌ها، آب‌خوردگی، خورشیدی، ترمال) ----------
Object.assign(LEVELS, {
  'f-pd-negotiate': 'i', 'f-pd-vbus-fuse': 'i', 'f-pd-cc-short': 'i',
  'f-buck-short': 'i', 'f-buck-feedback': 'i',
  'f-water-ultrasonic': 'i', 'f-water-corrosion': 'a',
  'f-solar-mppt': 'i', 'f-thermal-cam': 'i'
});

