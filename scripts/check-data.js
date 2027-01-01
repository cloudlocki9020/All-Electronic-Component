// بررسی یکپارچگی داده‌ها و فایل‌ها، بدون نیاز به MongoDB:  npm run check
// آکادمی الکترونیک: قطعه‌های الکترونیکی + درس‌های رفع عیب بورد
const fs = require('fs'), path = require('path'), vm = require('vm'), { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
let errors = 0, checks = 0;
const bad = m => { errors++; console.log('  ✗', m); };
const fail = bad;
const ok = (c, m) => { checks++; if (!c) bad(m); };
const section = t => console.log('\n' + t);

const load = (dir, re) => fs.readdirSync(dir).filter(f => re.test(f)).sort().flatMap(f => require(path.join(dir, f)));

section('درس‌های رفع عیب بورد');
const faults = require(path.join(root, 'content/parts/faults.js')).FAULTS_ALL;
const METERS = ['short', 'fuse', 'diode', 'cap', 'sw', 'reg', 'chip', 'trace', 'solder', 'supply', 'order', 'boot',
  'coldjoint', 'corrosion', 'noise', 'switch', 'spiflash', 'jtag', 'ledstrip', 'pump', 'mosfet', 'decision',
  'mminro', 'mmvolt', 'mmohm', 'mmamp', 'mmprobe', 'scopeintro', 'scoperipple', 'scopeclock', 'scopepwm', 'rework', 'wick', 'prog', 'injection', 'rosin', 'esr', 'half', 'siginj', 'curr', 'water', 'cracked', 'surge', 'padlift', 'tempfix', 'modular', 'lcrcap', 'lcrind', 'testtran', 'testunknown',
  // صحنه‌های بخش ۵۶: اینترنت اشیا (public/js/scenes49.js)
  'iotsen', 'iotrl', 'iotwf', 'iotbrown', 'iotadc', 'iotmqtt', 'iotpi', 'iotota',
  // صحنه‌های بخش ۵۷: پروژه‌های IoT (public/js/scenes50.js)
  'iotgas', 'iotair', 'iotstrip', 'iotrain', 'iotlamp', 'iotflow', 'iotsms', 'iotfp', 'iotpulse',
  // صحنه‌های بخش ۵۸: پروژه‌های ۱ تا ۱۳ IoT (public/js/scenes51.js)
  'iotdash', 'iotswitch', 'iotpir', 'iotplant', 'iotrfid', 'iotpark', 'iotweather', 'iotcam', 'iotcamstream',
  'iotlora', 'iotenergy', 'iotweb', 'iotnodered',
  // صحنه‌های بخش ۵۸: رله‌ی چهار کاناله و لینک ESP-NOW (public/js/scenes52.js)
  'iotrelay4', 'iotnow',
  // صحنه‌های بخش ۵۹: LCD I2C، سطح مخزن، شیر برقی، مگنت درب (public/js/scenes53.js)
  'iotlcd', 'iottank', 'iotvalve', 'iotdoor', 'iotmeter', 'iotparcel',
  // صحنه‌های بخش «تعمیرات انواع بورد» (public/js/scenes3.js)
  'mbpower', 'mbvrm', 'mb12v', 'mbram', 'mbpost', 'mbpcie', 'lapchg', 'lapkb', 'lapbl',
  'phwater', 'phnand', 'phtouch', 'phsignal', 'tvpsu', 'tvbl', 'inverter',
  'psuatx', 'psuout', 'smpsfb', 'indload', 'arduino', 'motordrv', 'plcio',
  // صحنه‌های بخش «برد خودرو و اینورتر جوشکاری» (public/js/scenes4.js)
  'ecupwr', 'ecusen', 'ecucan', 'ecuout', 'ecuflash',
  'weldigbt', 'welddrv', 'weldout', 'weldfb', 'weldigbt4', 'welddrv4', 'weldout4',
  // صحنه‌های بخش «لوازم خانگی» (public/js/scenes5.js)
  'wmpsu', 'wmrelay', 'wminv', 'wmsen', 'wmpanel',
  'rfpsu', 'rfdef', 'rfcomp', 'rffan', 'rfdisp',
  // صحنه‌های بخش «کولر گازی» (public/js/scenes6.js)
  'acpsu', 'acsen', 'acfan', 'acrelay', 'accomm', 'acinv', 'acipm', 'acvalve', 'acdisp',
  // صحنه‌های بخش «درایور LED و برد روشنایی» (public/js/scenes7.js)
  'ledpsu', 'ledrip', 'ledbar', 'ledcc', 'leddim', 'ledic', 'ledbuck', 'ledpfc', 'ledsolar',
  // صحنه‌های بخش «یو‌پی‌اس و اینورتر باتری» (public/js/scenes8.js)
  'upspsu', 'upsbat', 'upsinv', 'upsic', 'upsrelay', 'invfet', 'invdrv', 'invlc', 'invsoft',
  // صحنه‌های بخش «شارژر EV و ایستگاه شارژ» (public/js/scenes9.js)
  'evpsu', 'evcont', 'evcp', 'evpp', 'evmeter', 'obchv', 'obcigbt', 'obcdcdc', 'obccan',
  // صحنه‌های بخش «آمپلی‌فایر و اسپیکر اکتیو» (public/js/scenes10.js)
  'amppsu', 'ampic', 'amppre', 'ampprot', 'ampspk', 'ampsmps', 'ampbtl', 'ampclassd',
  // صحنه‌های بخش «اینورتر خورشیدی (PV)» (public/js/scenes11.js)
  'pvpsu', 'pvmppt', 'pvigbt', 'pvrelay', 'pvcomm', 'pvbatt', 'pvstring', 'pvcool',
  // صحنه‌های بخش «دستگاه جوش اینورتری» (public/js/scenes12.js)
  'weldpsu', , 'weldcool', 'welddisp', 'weldhf', 'weldfeed',
  // صحنه‌های بخش «برد CNC و درایور پله‌ای» (public/js/scenes13.js)
  'cncpsu', 'cnccomm', 'cncstep', 'cncen', 'cnclimit', 'cncspindle', 'cncdrv',
  // صحنه‌های بخش «برد تجهیزات پزشکی» (public/js/scenes14.js)
  'medpsu', 'medecg', 'medspo2', 'mednibp', 'medvent', 'meddefib', 'medinfus', 'medesu',
  // صحنه‌های بخش «BMS و خودرو برقی» (public/js/scenes15.js)
  'bmssense', 'bmsbal', 'bmsfet', 'bmsafe', 'bmscomm', 'bmsprech', 'bmsinsul', 'bmsinv',
  // صحنه‌های بخش «آسانسور و موتور القایی» (public/js/scenes16.js)
  'liftpsu', 'liftrelay', 'liftvfd', 'liftenc', 'liftbrake', 'liftdoor', 'liftlcd', 'liftmot',
  // صحنه‌های بخش «کنترل صنعتی و PLC» (public/js/scenes17.js)
  'plcpwr', 'plcdi', 'plcdo', 'plcai', 'plccomm', 'plcmod', 'plcwdt', 'plchmi',
  // صحنه‌های بخش «تجهیزات آزمایشگاهی و اندازه‌گیری» (public/js/scenes18.js)
  'labpsu', 'labdmm', 'labdso', 'labsig', 'lablcr', 'labchg', 'labcomm', 'labprobe',
  // صحنه‌های بخش «برد روشنایی و تئاتر (دیمر و DMX)» (public/js/scenes19.js)
  'lgtpsu', 'lgttriac', 'lgtssr', 'lgtdmx', 'lgtaddr', 'lgtzero', 'lgtmos', 'lgtiso',
  // صحنه‌های بخش «برد CCTV و درب بازکن (DVR و آفیس)» (public/js/scenes20.js)
  'cctvpsu', 'cctvhdd', 'cctvpoe', 'cctvhdmi', 'cctvnet', 'cctvboot', 'doorrelay', 'doorcard',
  // صحنه‌های بخش «برد ایستگاه شارژ و پکیج باتری (ESS)» (public/js/scenes21.js)
  'essbms', 'esschg', 'essdcdc', 'essinv', 'esssense', 'essrelay', 'esscomm', 'essiso',
  // صحنه‌های بخش «برد دستگاه لیزر و حکاکی CO2» (public/js/scenes22.js)
  'lasertube', 'laserpsu', 'laserctrl', 'laserwater', 'laserair', 'lasersw', 'laserfw', 'lasersafe',
  // صحنه‌های بخش «برد دستگاه CNC فرز و روتر» (public/js/scenes23.js)
  'rtdrv', 'rtpsu', 'rtusb', 'rtvfd', 'rtlimit', 'rtprobe', 'rtcool', 'rtestop',
  // صحنه‌های بخش «برد دستگاه چاپگر سه‌بعدی (3D Printer)» (public/js/scenes24.js)
  't3psu', 't3hot', 't3drv', 't3fan', 't3bed', 't3limit', 't3fw', 't3safe',
  // صحنه‌های بخش «کنسول بازی و لپ‌تاپ پیشرفته» (public/js/scenes25.js)
  'conhdmi', 'conbd', 'conheat', 'lapjack', 'lapbios', 'lapbga', 'conbat',
  // صحنه‌های بخش «صدا، هدفون و مدار صوت» (public/js/scenes26.js)
  'audjack', 'audhum', 'auddist', 'audbt', 'audmic', 'audsw',
  // صحنه‌های بخش «روشنایی هوشمند و IoT» (public/js/scenes27.js)
  'iotpwr', 'iotrelay', 'iotwifi', 'iottouch', 'iotfw', 'iotled',
  // صحنه‌های بخش «دیتاسنتر، دستگاه اداری و وسایل نقلیه برقی» (public/js/scenes28.js)
  'srvpsu', 'srvfan', 'srvraid', 'srvram', 'srvbmc', 'srvnet', 'srvdisk', 'srvups',
  'admprn', 'admton', 'admfus', 'admmot', 'admppnl', 'admnet', 'admscn', 'admfw',
  'evctrl', 'evhall', 'evthr', 'evbrk', 'evdcdc', 'evchg', 'evbms', 'evinst',
  // صحنه‌های بخش «ماژول ESP32/ESP8266 و PDU رک» (public/js/scenes29.js)
  'esppsu', 'espboot', 'espwifi', 'espgpio', 'espadc', 'espusb', 'espflash',
  'pdupwr', 'pdurelay', 'pdumeter', 'pdunet', 'pdusurge', 'pduats', 'pdufuse', 'pdufan',
  // صحنه‌های بخش «کنسول بازی و دستی — تکمیلی» (public/js/scenes30.js)
  'confan', 'conpwr', 'conusb', 'conwifi', 'conbt', 'connand', 'conlens', 'conjoy',
  'conthrm', 'conbatt', 'conchg', 'confw', 'consldr',
  // صحنه‌های بخش «تلویزیون و بردهای آن — تکمیلی» (public/js/scenes31.js)
  'tvsig', 'tvpnl', 'tvtcon', 'tvsnd', 'tvvman', 'tvhdmi', 'tvusb', 'tvir', 'tvstby', 'tvlamp',
  // صحنه‌های بخش «پاوربانک، مودم/روتر، تبلت و کارت گرافیک» (public/js/scenes32.js)
  'adpnp', 'adpcap', 'adpmos', 'adpdio', 'adpfb', 'adpcab', 'adcusb', 'adppr', 'adpth', 'pbprot', 'pbbst', 'pbchgic', 'pbcell', 'pbusb47', 'mtrhbr', 'mtrfly', 'mtrsen', 'mtrenc', 'pbpsu', 'pbchg', 'pbboost', 'pbusb', 'pbled', 'pbbat', 'rtmainpsu', 'rtwifi', 'rtwan', 'rtlan', 'rtfw', 'rtusbport', 'tabpwr', 'tabchg', 'tabtouch', 'tablcd', 'tabwifi', 'gpunp', 'gpuart', 'gpufan', 'gpuhdmi', 'gpuvrm', 'gpusld', 'gpubios', 'gpupwr',
  // صحنه‌های بخش «آشپزخانه و لوازم خانگی» (public/js/scenes33.js)
  'kitmwnp', 'kitmwheat', 'kitmwdoor', 'kitmwturn', 'kitmwkey', 'kitmwhv', 'kitdwnp', 'kitdwpump', 'kitdwfill', 'kitdwheat', 'kitdwdrain', 'kitdwsens', 'kithoodfan', 'kithoodlight', 'kithoodspeed', 'kithoodkey', 'kithoodmotor', 'kitmixnp', 'kitmixmotor', 'kitmixswitch', 'kitmixblade', 'kitmixspeed', 'kitkettlenp', 'kitkettleheat', 'kitkettlethermo', 'kitkettleswitch', 'kitkettlescale', 'kitironheat', 'kitironthermo', 'kitironsteam', 'kitirontemp', 'kitvacnp', 'kitvacmotor', 'kitvacbrush', 'kitvacbatt', 'kitcoffeenp', 'kitcoffeepump', 'kitcoffeeheat', 'kitcoffeegrind', 'kittoastnp', 'kittoastheat', 'kittoasttimer', 'kitfanmotor', 'kitfanspeed', 'kitfankey', 'kitfancap', 'kitovenheat', 'kitoventhermo', 'kitovendoor', 'kitriceheat', 'kitricesens', 'kitricelid', 'kitfryerheat', 'kitfryerfan', 'kitfryernp', 'kitbreadheat', 'kitbreadmotor', 'kitpurifpump', 'kitpurifvalve', 'kitpurifsens', 'kitblendermotor', 'kitblenderspeed', 'kitblendercoupler', 'kitjuicermotor', 'kitjuicernp', 'kitgrillheat', 'kitgrillthermo', 'kitsteampsu', 'kitsteamheat', 'kitsteampump', 'kitinductcoil', 'kitinductfan', 'kitinductigbt', 'kitinductthermo', 'kitceramicring', 'kitceramicrelay', 'kitceramicsens', 'kitgaragepsu', 'kitgaragemotor', 'kitgaragelimit', 'kitgarageremote', 'kitcurtainmotor', 'kitcurtainlimit', 'kitcurtainpsu', 'kitlockpsu', 'kitlockmotor', 'kitlockkeypad', 'kitlocksens', 'kitrobotpsu', 'kitrobotmotor', 'kitrobotsens', 'kitrobotcharge', 'kitheaterpsu', 'kitheaterelem', 'kitheaterthermo', 'kitheaterfan',
  // صحنه‌های بخش «دوربین مداربسته و ضبط‌کننده» (public/js/scenes34.js)
  'camnp', 'campoe', 'camir', 'camdn', 'camlens', 'camfocus', 'camip', 'camrtsp', 'camwater', 'camlan', 'camaudio', 'camptz', 'nvrpsu', 'nvrhdd', 'nvrsig', 'nvrlan', 'nvrfc', 'nvrusb', 'nvrfan', 'nvrtm',
  // صحنه‌های بخش «لپ‌تاپ و موبایل» (public/js/scenes35.js)
  'lapnopwr', 'lapbsod', 'lapfan', 'laphdd', 'lapscreen', 'lapthermal', 'lapusb', 'lapwifi', 'lapaudio', 'phnopwr', 'phchg', 'phlcd',
  // صحنه‌های بخش «مادربرد، منبع تغذیه، جوش قدیمی، یو‌پی‌اس، ESP و صوت» (public/js/scenes36.js)
  'psu5vsb', 'psuripple', 'psucap', 'mbcap', 'mbvbat', 'mbfan', 'mbusb', 'mbnvme', 'mbfp', 'woldfuse', 'wolddiode', 'upsrly', 'upsfuse', 'espbrown', 'espuart', 'audiopre', 'audiopot', 'plcdig',
  // صحنه‌های بخش «تبلت و نمایشگر لمسی» (public/js/scenes37.js)
  'tabbl', 'tabtic', 'tabghost', 'tabdig', 'tabtcon', 'tabbic', 'tabotg', 'tabaudio', 'tabcam', 'tabant',
  // صحنه‌های بخش «برد خودرو (ECU)» (public/js/scenes38.js)
  'ecuimm', 'ecuinj', 'ecuign', 'ecucanw', 'ecu5v', 'ecucrk', 'ecutps', 'ecumaf', 'eculam', 'ecutmp',
  // صحنه‌های بخش «مادربرد کامپیوتر» (public/js/scenes39.js)
  'mb24pin', 'mb8pin', 'mbrtc', 'mbaud', 'mblan', 'mbio', 'mbbios', 'mbfuse', 'mbcable', 'mbstand',
  // صحنه‌های بخش «PLC صنعتی» (public/js/scenes40.js)
  'plcsafe', 'plcsens', 'plcma', 'plcrtd', 'plcrun', 'plcexp', 'plcenc', 'plc485', 'plcrelay', 'plceth',
  // صحنه‌های بخش «PLC صنعتی» (public/js/scenes41.js)
  'plcvfd', 'plcstep', 'plcpid', 'plcdiag', 'plccj', 'plcsoft', 'plcservo', 'plcmbtcp', 'plcload', 'plcshield',
  // صحنه‌های بخش «کامپیوتر، موبایل، سوئیچ و میکروتیک» (public/js/scenes42.js)
  'pcnoboot', 'pcheat', 'pcnoimg', 'pcusb3', 'pccmos', 'pcpsu', 'pchdd', 'pcramslot', 'pcgpufan', 'pcaudio', 'phchgic', 'phlcdfl', 'phpwrkey', 'phspk', 'phcam', 'phemmc', 'phsim', 'phwifi', 'phbl', 'phport', 'swpoe', 'swloop', 'swuplink', 'swseg', 'swconsole', 'swpsu', 'swopt', 'swmac', 'swmgmt', 'swfw', 'mkboot', 'mklic', 'mkmgmt', 'mkbband', 'mkbrdg', 'mkfwl', 'mkdhcp', 'mkwireless', 'mkportal', 'mkbkup',
  // صحنه‌های بخش «منبع تغذیه‌ی صنعتی ۲۴ ولت و تابلوی برق» (public/js/scenes43.js)
  'indnp', 'indtrim', 'indfuse', 'inddok', 'indpar', 'indred', 'indrail', 'indrcd', 'indmcb', 'indct',
  // صحنه‌های بخش «میکروتیک ۲ — فایروال، NAT، تونل و پایش» (public/js/scenes44.js)
  'mknat', 'mkpfwd', 'mkchain', 'mkconn', 'mklog', 'mkvpn', 'mkroute', 'mkqos', 'mkupg', 'mkmon',
  // صحنه‌های بخش «آموزش تعمیر یو‌پی‌اس و ایمنی کار» (public/js/scenes45.js)
  'upsafe', 'upshvc', 'upsbsafe', 'upsearth', 'upsshort', 'upshot', 'upssine', 'upschgrel', 'upslog',
  // صحنه‌های بخش ۵۳ «تعمیرگاه پیشرفته» (public/js/scenes46.js)
  'pdneg', 'pdbus', 'pdbus2', 'bucksw', 'bucksw2', 'watclean', 'watclean2', 'solarchg', 'thermcam',];
// صحنه‌های باقی‌مانده‌ی صحنه‌های ثبت‌شده که در فهرست بالا نبودند (هر کلید صحنه‌ی بارگذاری‌شده باید اینجا باشد)
METERS.push('usb', 'backlight', 'charge', 'overheat', 'osc', 'lcd', 'ethernet', 'firmware', 'nopower', 'esdsafe', 'leadfree', 'qfn', 'bridge', 'dry', 'bios', 'recycle', 'coldcheck', 'smpsrecheck', 'supercap', 'fusescene', 'polyfuse', 'protect', 'solderfault', 'noisework', 'humidity', 'iotbme680', 'iotveml', 'iotsgp30', 'iotsc07', 'iotttds', 'iotph', 'iotsound', 'iottof', 'iotgps', 'iotrtc', 'ioteink', 'iotpzem', 'iotleak', 'iotld2410', 'iotvib', 'iotina219', 'iotmatrix', 'iotrfiduart', 'iotservo', 'iotstepper', 'iotkeypad', 'iotscale', 'iotads1232', 'iotjsn', 'iotsct013', 'iotrainbucket', 'iotanemo', 'iotuv', 'iotmlx', 'iotmhz19', 'iotpipan', 'iotpimotion', 'iotpibutton', 'iotpicoweb', 'iotpicomqtt', 'iotpicoclock', 'iotpicorelay', 'iotpicopir', 'iotpicoultra', 'iotpicosd', 'iotpicorfid', 'iotunolcd', 'iotunodht', 'iotunoultra', 'iotunopir', 'iotunosoil', 'iotunoir', 'iotunostep', 'iotunorgb', 'iotunoservo', 'iotunoclk', 'iotunomq2', 'iotunoldr', 'iotunowater', 'iotunolm35', 'iotmegaarm', 'iotmegaultra', 'iotmegacalc', 'iotmegarelay', 'iot8266web', 'iot8266mqtt', 'iot8266timer', 'iot8266tg', 'iot8266servo', 'iot8266scan', 'iot8266sonoff', 'iotunoeeprom', 'iotttouchlamp', 'iotencoder', 'iotpicowater', 'iotrc522', 'iotcamphoto', 'iotbmp280', 'iotpzem3', 'iotthermo', 'iotlasergate', 'iotecg', 'iotleveltank', 'iotblebeacon', 'iotbinclock', 'iotburglar', 'iotlogsd', 'iot8266weather', 'iot8266bot', 'iot8266mqttdash', 'iotpihole', 'iotwgvpn', 'iotpicowx', 'iotpicoservo', 'iotpicomoist', 'iotds3231web', 'iotccs811', 'iotmpufall', 'iotmax30102', 'iotyfs201', 'iotina226', 'iotsdlog', 'iotirac', 'iotvl53l0x', 'iotrelaysched', 'iotfanpwm', 'iotrf433gw', 'iotneoclock', 'iotbedmat', 'iotsim800', 'iotuvc', 'iotsolartrack', 'iotgasmq4', 'iotr307', 'iotparking', 'iotpzem004x', 'iotsct013x', 'iotfloattankx', 'iotrfidcountx', 'iotdoorsensorx', 'iotrainpumpx', 'iotirrigschedx', 'iotgreenhousex', 'iotco2windowx', 'iothivescalex', 'iotcamtrapx', 'iotgatebarrierx', 'iotpms5003x', 'iotnoisemonx', 'iotalarmsysx', 'iotpoolphx', 'iotsolarlogx', 'iotdripvalvex', 'iotfridgetempx', 'iotplantcarex');

// گارد: هیچ کلید صحنه‌ای دوبار در فهرست نباشد و فهرست با کلیدهای واقعی صحنه‌ها هم‌خوان باشد
ok(new Set(METERS).size === METERS.length, 'کلید تکراری در METERS: ' + METERS.filter((x, i) => METERS.indexOf(x) !== i).join(', '));
ok(faults.length >= 15, 'تعداد درس‌های رفع عیب کم است: ' + faults.length);
ok(new Set(faults.map(f => f.id)).size === faults.length, 'شناسه‌ی درس رفع عیب تکراری است');
faults.forEach((f, i) => {
  const w = 'درس ' + (f.id || i);
  if (!/^f-[a-z0-9-]+$/.test(f.id || '')) return bad(w + ': شناسه باید با f- شروع شود');
  if (!(f.fa && f.en && f.intro && f.tool)) bad(w + ': فیلد اصلی خالی');
  if (!METERS.includes(f.meter)) bad(w + ': صحنه‌ی نامعتبر ' + f.meter);
  if (!Array.isArray(f.steps) || f.steps.length < 3) return bad(w + ': حداقل ۳ گام لازم است');
  f.steps.forEach((s, k) => { if (!(s.t && s.d)) bad(`${w}: گام ${k + 1} عنوان یا توضیح ندارد`); });
  if (!Array.isArray(f.quiz) || !f.quiz.length) return bad(w + ': آزمون کوتاه ندارد');
  f.quiz.forEach((q, k) => {
    if (!(q.q && Array.isArray(q.o) && q.o.length >= 2)) return bad(`${w}: سؤال ${k + 1} ناقص`);
    if (!(Number.isInteger(q.r) && q.r >= 0 && q.r < q.o.length)) bad(`${w}: پاسخ سؤال ${k + 1} نامعتبر`);
    if (new Set(q.o).size !== q.o.length) bad(`${w}: گزینه‌ی تکراری در سؤال ${k + 1}`);
  });
});
console.log(`  ${faults.length} درس، ${faults.reduce((n, f) => n + f.steps.length, 0)} گام، ${faults.reduce((n, f) => n + f.quiz.length, 0)} سؤال کوتاه`);

section('قطعات الکترونیکی');
const parts = load(path.join(root, 'content/parts'), /^parts\d+\.js$/);
ok(parts.length >= 200, 'تعداد قطعات کم است: ' + parts.length);
ok(new Set(parts.map(p => p.en)).size === parts.length, 'کد قطعه تکراری است');
ok(new Set(parts.map(p => p.fa)).size === parts.length, 'نام فارسی قطعه تکراری است');
const PCATS = ['r', 'k', 'l', 'd', 't', 'u', 'm', 'q', 'b', 'f', 'y'];
const PBOARDS = ['موبایل', 'کامپیوتر', 'شبکه', 'کانورتر', 'همه'];
parts.forEach((p, i) => {
  const w = 'قطعه ' + (p.en || i);
  if (!(p.en && p.fa && p.desc && p.where)) return bad(w + ': فیلد اصلی خالی');
  if (!PCATS.includes(p.cat)) bad(w + ': دسته نامعتبر ' + p.cat);
  if (!Array.isArray(p.pins) || !Array.isArray(p.rating) || !Array.isArray(p.faq) || !Array.isArray(p.alt) || !Array.isArray(p.tags)) return bad(w + ': آرایه ناقص');
  if (!p.faq.length) bad(w + ': پرسش رایج ندارد');
  if (!p.rating.length) bad(w + ': مشخصات ندارد');
  if (!p.board.length) bad(w + ': برد ذکر نشده');
  p.board.forEach(b => PBOARDS.includes(b) || bad(w + ': نام برد نامعتبر ' + b));
  p.alt.forEach(a => { if (!(a.en && a.fa)) bad(w + ': جایگزین ناقص'); });
});
// هر جایگزین باید به قطعه‌ی واقعی کاتالوگ اشاره کند؛ وگرنه لینکش ۴۰۴ می‌شود
const PART_EN = new Set(parts.map(p => p.en));
parts.forEach(p => (p.alt || []).forEach(a => {
  if (a.en && !PART_EN.has(a.en)) bad(`قطعه ${p.en}: جایگزین ناموجود در کاتالوگ → ${a.en}`);
}));
const { searchParts, relatedParts, PN } = require(path.join(root, 'public/js/parts-core.js'));
ok(searchParts(parts, '0603').length > 0, 'جستجوی 0603 نتیجه ندارد');
ok(searchParts(parts, 'مقاومت').length > 0, 'جستجوی فارسی نتیجه ندارد');
ok(searchParts(parts, 'AMS1117').some(p => /AMS1117/i.test(p.en)), 'جستجوی کد قطعه کار نمی‌کند');
ok(searchParts(parts, 'zzzz-ناموجود').length === 0, 'جستجوی بی‌معنی باید خالی باشد');
ok(relatedParts(parts, parts[0]).alts === parts[0].alt, 'relatedParts خروجی درست نمی‌دهد');
// هر قطعه باید نقشه‌ی پایه‌ی تصویری داشته باشد (pinMapSVG برای صفحه‌ی قطعه)
{
  const pm = require(path.join(root, 'public/js/parts-pinmap.js'));
  const miss = parts.filter(p => !pm.pinMapOf(p.en)).map(p => p.en);
  ok(!miss.length, `قطعه‌های بدون نقشه‌ی پایه: ${miss.slice(0, 5).join('، ')}${miss.length > 5 ? ' …' : ''}`);
  ok(pm.pinMapSVG(parts[0]).includes('viewBox'), 'نقشه‌ی پایه SVG معتبر نیست');
}
console.log('  ' + parts.length + ' قطعه در ' + new Set(parts.map(p => p.cat)).size + ' دسته');

section('سطح‌بندی درس‌ها (levels.js)');
const lvMod = require(path.join(root, 'content/levels.js'));
const LV_IDS = ['b', 'i', 'a'];
faults.forEach(f => ok(LV_IDS.includes(lvMod.levelOf(f.id)), `${f.id}: سطح نامعتبر`));
ok(Object.keys(lvMod.LEVELS).length === faults.length, 'سطح‌بندی با تعداد درس‌ها برابر نیست');
Object.keys(lvMod.LEVELS).forEach(id => ok(faults.some(f => f.id === id), `levels.js: درس ناموجود ${id}`));
const lvCount = { b: 0, i: 0, a: 0 };
faults.forEach(f => { lvCount[lvMod.levelOf(f.id)]++; });
LV_IDS.forEach(l => ok(lvCount[l] > 0, `هیچ درسی با سطح ${l} نیست`));
console.log('  ' + faults.length + ' درس: ' + lvCount.b + ' مبتدی، ' + lvCount.i + ' متوسط، ' + lvCount.a + ' پیشرفته');

section('دسته‌بندی و مسیرهای رابط کاربری (cats.js)');
const ui = eval('(()=>{' + fs.readFileSync(path.join(root, 'public/js/cats.js'), 'utf8') +
  ';return { CATS, TRACKS, catOfFault, trackOfFault, filterFaults, palFilter, norm, squash }})()');
const fids = faults.map(f => f.id);
faults.forEach(f => {
  ok(ui.CATS.some(c => c.id === ui.catOfFault(f).id), `${f.id}: دسته‌ی رابط کاربری ندارد`);
  ok(ui.TRACKS.some(t => t.id === ui.trackOfFault(f)), `${f.id}: مسیر یادگیری نامعتبر`);
});
ok(new Set(ui.CATS.map(c => c.id)).size === ui.CATS.length, 'شناسه‌ی دسته‌ی cats.js تکراری است');
ok(new Set(ui.TRACKS.map(t => t.id)).size === ui.TRACKS.length, 'شناسه‌ی مسیر cats.js تکراری است');
// هر مسیر باید دست‌کم یک درس داشته باشد، وگرنه چیپ خالی در خانه می‌ماند
ui.TRACKS.forEach(t => ok(faults.some(f => ui.trackOfFault(f) === t.id), `مسیر «${t.t}» هیچ درسی ندارد`));
ok(ui.TRACKS.some(t => t.id === 'core'), 'مسیر core لازم است (آزمون و پنل مدیریت به آن تکیه دارند)');
ok(ui.filterFaults(faults, { q: '', st: 'all', cat: 'all', track: 'all' }, [], ui.catOfFault).length === faults.length, 'فیلتر خالی باید همه‌ی درس‌ها را برگرداند');
ok(ui.filterFaults(faults, { q: 'خازن', st: 'all', cat: 'all', track: 'all' }, [], ui.catOfFault).length > 0, 'جستجوی «خازن» نتیجه ندارد');
ok(ui.filterFaults(faults, { q: 'zzzzz', st: 'all', cat: 'all', track: 'all' }, [], ui.catOfFault).length === 0, 'جستجوی بی‌معنی باید خالی باشد');
ok(ui.filterFaults(faults, { q: '', st: 'done', cat: 'all', track: 'all' }, [fids[0]], ui.catOfFault).length === 1, 'فیلتر «تمام‌شده» کار نمی‌کند');
ok(ui.palFilter(faults.map(f => ({ t: f.fa, sub: 'درس رفع عیب', href: '#/faults/' + f.id, x: f.en })), 'بوت', 10).length > 0, 'palFilter نتیجه ندارد');
ok(ui.squash('الف ب') === 'الفب', 'squash فاصله را حذف نمی‌کند');
console.log(`  ${ui.CATS.length} دسته، ${ui.TRACKS.length} مسیر`);

section('دسته‌ی مهارتی، پله‌های یادگیری و پیش‌نیاز (faults.js)');
{
  const fjs = fs.readFileSync(path.join(root, 'public/js/faults.js'), 'utf8');
  const grab = (name) => { const m = fjs.match(new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\n\\];|\\{[\\s\\S]*?\\n\\};)')); return m ? eval('(' + m[1].replace(/;\s*$/, '') + ')') : null; };
  const rg = grab('REPAIR_GROUPS'), skOf = grab('REPAIR_SKILL_OF'), pre = grab('REPAIR_PREREQ'), stairs = grab('REPAIR_STAIRS');
  if (!rg || !skOf || !pre || !stairs) fail('نگاشت‌های مهارت/پله/پیش‌نیاز در faults.js پیدا نشد');
  else {
    const ids = rg.map(g => g.id);
    const noSk = ids.filter(i => !(i in skOf));
    if (noSk.length) fail('گروه بدون دسته‌ی مهارتی: ' + noSk.join(', '));
    const noPre = ids.filter(i => !(i in pre));
    if (noPre.length) fail('گروه بدون ردیف پیش‌نیاز: ' + noPre.join(', '));
    const badPre = Object.entries(pre).flatMap(([k, v]) => v.filter(x => !ids.includes(x)).map(x => k + '→' + x));
    if (badPre.length) fail('پیش‌نیاز به گروه ناشناس: ' + badPre.join(', '));
    const noStair = ids.filter(i => !stairs.some(st => st.groups.includes(i)));
    if (noStair.length) fail('گروهی که در هیچ پله‌ی یادگیری نیست: ' + noStair.join(', '));
    const badStair = stairs.flatMap(st => st.groups.filter(g => !ids.includes(g)));
    if (badStair.length) fail('پله با گروه ناشناس: ' + badStair.join(', '));
    if (ids.length !== new Set(ids).size) fail('شناسه‌ی گروه تکراری در REPAIR_GROUPS');
    const emptyGrp = rg.filter(g => !g.ids.some(id => faults.some(f => f.id === id)));
    if (emptyGrp.length) fail('گروه بدون درس: ' + emptyGrp.map(g => g.id).join(', '));
    const inTwo = ids.filter(i => stairs.filter(st => st.groups.includes(i)).length > 1);
    if (inTwo.length) fail('گروه در بیش از یک پله: ' + inTwo.join(', '));
    ok(ids.length === Object.keys(skOf).length && stairs.length > 0, `${ids.length} گروه، ${Object.keys(skOf).length} نگاشت مهارت، ${stairs.length} پله‌ی یادگیری`);
  }
}

section('چک‌لیست‌های سناریوی میز کار (bench.js)');
{
  const bjs = fs.readFileSync(path.join(root, 'public/js/bench.js'), 'utf8');
  const m = /const BENCH_LISTS = \[([\s\S]*?)\r?\n\];/.exec(bjs);
  if (!m) fail('BENCH_LISTS در bench.js پیدا نشد');
  else {
    const lists = eval('[' + m[1] + ']');
    ok(lists.length >= 20, `چک‌لیست‌های سناریو کم است: ${lists.length} (حداقل ۲۰ لازم است)`);
    ok(new Set(lists.map(x => x.id)).size === lists.length, 'شناسه‌ی چک‌لیست تکراری است');
    lists.forEach(x => {
      ok(x.id && /^[a-z0-9-]+$/.test(x.id), 'شناسه‌ی چک‌لیست نامعتبر: ' + x.id);
      ok(x.t && x.icon, 'چک‌لیست ' + x.id + ' عنوان یا آیکون ندارد');
      ok(Array.isArray(x.items) && x.items.length >= 6, 'چک‌لیست ' + x.id + ' کمتر از ۶ گام دارد');
      ok(new Set(x.items).size === x.items.length, 'چک‌لیست ' + x.id + ' گام تکراری دارد');
      x.items.forEach((it, k) => ok(typeof it === 'string' && it.length > 8, `چک‌لیست ${x.id} گام ${k + 1} کوتاه است`));
    });
    console.log(`  ${lists.length} چک‌لیست، ${lists.reduce((n, x) => n + x.items.length, 0)} گام`);
    // پیوند هر سناریو به درس بخش ۷: شناسه‌ی درس باید در درس‌ها باشد
    const fset = new Set(faults.map(f => f.id));
    lists.forEach(x => {
      ok(typeof x.lesson === 'string' && /^f-[a-z0-9-]+$/.test(x.lesson), 'سناریو ' + x.id + ' شناسه‌ی درس ندارد');
      ok(fset.has(x.lesson), 'سناریو ' + x.id + ' به درس ناشناس وصل است: ' + x.lesson);
    });
    const linked = lists.filter(x => fset.has(x.lesson)).length;
    ok(linked === lists.length, 'پیوند سناریو به درس کامل نیست: ' + linked + ' از ' + lists.length);
  }
}

section('دسترس‌پذیری لمسی (CSS)');
{
  const css = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');
  const has = re => re.test(css);
  ok(has(/\.pchip\s*\{[^}]*min-height/), 'چیپ مسیر یادگیری (.pchip) ارتفاع لمسی min-height ندارد');
  ok(has(/\.rpre\b[^{]*\{[^}]*min-height/), 'لینک پیش‌نیاز (.rpre) ارتفاع لمسی min-height ندارد');
  ok(has(/@media\s*\(pointer:\s*coarse\)/), 'مدیا کوئری (pointer: coarse) برای دستگاه‌های لمسی نیست');
  ok(has(/\.hero\s+p[^{]*\{[^}]*opacity:\s*1/), 'متن هیرو در موبایل شفافیت ۰.۹۲ دارد (کنتراست کم)');
  ok(has(/html\s*\{\s*font-size:\s*1[67](\.\d+)?px/), 'اندازه‌ی فونت پایه در موبایل/تبلت تنظیم نشده');
  ok(has(/@media\s*\(max-width:\s*900px\)/), 'مدیا کوئری تبلت (۹۰۰px) نیست');
  ok(has(/@media\s*\(max-width:\s*620px\)/), 'مدیا کوئری موبایل (۶۲۰px) نیست');
  console.log('  بررسی‌های لمسی و اندازه‌ی فونت انجام شد');
}

section('سرفصل‌ها (about.js)');
const aboutSrc = fs.readFileSync(path.join(root, 'public/js/about.js'), 'utf8').split('async function aboutPage')[0];
const syl = eval('(()=>{' + aboutSrc + ';return SYLLABUS})()');
syl.forEach(m => m.items.forEach(i => {
  if (!['full', 'part', 'none'].includes(i.s)) bad(`سرفصل «${i.n}»: وضعیت نامعتبر ${i.s}`);
  (i.l || []).forEach(s => fids.includes(s) || bad(`سرفصل «${i.n}»: درس ناموجود ${s}`));
}));
ok(syl.length >= 4, 'سرفصل‌ها خیلی کم است');
console.log(`  ${syl.length} بخش، ${syl.reduce((n, m) => n + m.items.length, 0)} موضوع`);

section('فایل‌های استاتیک و PWA');
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
[...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|json|png))"/g)].forEach(m => ok(fs.existsSync(path.join(root, 'public', m[1])), `index.html به فایل ناموجود اشاره می‌کند: ${m[1]}`));
// فهرست‌های متنی ریشه باید با درس‌های واقعی هم‌اندازه باشند (وگرنه کهنه می‌مانند)
const LESSON_COUNT = faults.length;
['all-ids.txt', 'intro-all.txt', 'lesson-index.txt'].forEach(f => {
  const q = path.join(root, f);
  if (!fs.existsSync(q)) return;
  const n = fs.readFileSync(q, 'utf8').trim().split(/\r?\n/).length;
  ok(n === LESSON_COUNT, f + " کهنه است: " + n + " خط، اما " + LESSON_COUNT + " درس وجود دارد (node scripts/rebuild-lists.js)");
});
const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
[...sw.split('STATIC =')[1].split(']')[0].matchAll(/'(\/[^']*)'/g)].forEach(m => m[1] === '/' || ok(fs.existsSync(path.join(root, 'public', m[1])), `sw.js فایل ناموجود را پیش‌ذخیره می‌کند: ${m[1]}`));
[...html.matchAll(/<script src="([^"]+)"/g)].forEach(m => sw.includes('/' + m[1]) || bad(`اسکریپت ${m[1]} در فهرست sw.js نیست (آفلاین کار نمی‌کند)`));
try { JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.json'), 'utf8')); } catch { bad('manifest.json نامعتبر است'); }

section('برچسب‌های موضوعی پروژه‌های IoT (js/iot-tags.js)');
const iotTagsMod = require(path.join(root, 'public/js/iot-tags.js'));
// README باید نسخه‌ی فعلی package.json را نشان دهد (وگرنه کهنه می‌ماند)
{
  const pkgV = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
  const rd = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const m = /نسخه‌ی فعلی: \*\*([0-9.]+)\*\*/.exec(rd);
  ok(!!m, 'README نسخه‌ی فعلی را ذکر نکرده');
  ok(m && m[1] === pkgV, `README نسخه‌ی کهنه دارد: ${m && m[1]} اما package.json ${pkgV}`);
}
const iotSrcForTags = fs.readFileSync(path.join(root, 'public/js/iot.js'), 'utf8');

section('پروژه‌های اینترنت اشیا (js/iot.js)');
{
  // داده‌ی پروژه‌ها از خود public/js/iot.js خوانده می‌شود تا با آنچه مرورگر می‌بیند یکی باشد
  const sb = vm.createContext({});
  vm.runInContext(iotSrcForTags + ';globalThis.__IOT_LIST = IOT_PROJECTS;', sb, { timeout: 4000 });
  const list = sb.__IOT_LIST || [];
  ok(list.length >= 100, 'فهرست پروژه‌های IoT خوانده نشد: ' + list.length);
  ok(new Set(list.map(p => p.id)).size === list.length, 'شناسه‌ی پروژه‌ی تکراری در IoT');
  const badId = list.filter(p => !/^[a-z0-9-]+$/.test(p.id || '')).map(p => p.id);
  ok(badId.length === 0, 'شناسه‌ی نامعتبر: ' + badId.slice(0, 8).join(', '));
  const badScene = list.filter(p => !/^iot[a-z0-9]+$/.test(p.scene || '')).map(p => p.id);
  ok(badScene.length === 0, 'کلید صحنه‌ی نامعتبر: ' + badScene.slice(0, 8).join(', '));
  const dupScene = list.map(p => p.scene).filter((x, i, a) => a.indexOf(x) !== i);
  ok(dupScene.length === 0, 'کلید صحنه‌ی تکراری: ' + [...new Set(dupScene)].join(', '));
  const short5 = list.filter(p => !Array.isArray(p.steps) || p.steps.length !== 5).map(p => p.id);
  ok(short5.length === 0, 'پروژه‌ی بدون ۵ گام: ' + short5.slice(0, 8).join(', '));
  const fewWires = list.filter(p => !Array.isArray(p.wires) || p.wires.length < 3).map(p => p.id);
  ok(fewWires.length === 0, 'پروژه با کمتر از ۳ سیم: ' + fewWires.slice(0, 8).join(', '));
  const badWire = list.filter(p => (p.wires || []).some(w => !w.from || !w.fromPin || !w.to || !w.toPin || !/^#[0-9a-fA-F]{6}$/.test(w.color || ''))).map(p => p.id);
  ok(badWire.length === 0, 'سیم ناقص یا رنگ نامعتبر: ' + badWire.slice(0, 8).join(', '));
  const noMods = list.filter(p => !Array.isArray(p.modules) || p.modules.length < 2).map(p => p.id);
  ok(noMods.length === 0, 'پروژه با کمتر از ۲ ماژول: ' + noMods.slice(0, 8).join(', '));
  const dupMod = list.filter(p => new Set(p.modules || []).size !== (p.modules || []).length).map(p => p.id);
  ok(dupMod.length === 0, 'ماژول تکراری در پروژه: ' + dupMod.slice(0, 8).join(', '));
  const lvl = list.filter(p => !['مبتدی', 'متوسط', 'پیشرفته'].includes(p.level)).map(p => p.id);
  ok(lvl.length === 0, 'سطح نامعتبر: ' + lvl.slice(0, 8).join(', '));
  const emptyField = list.filter(p => ['t', 'icon', 'board', 'time', 'desc', 'code'].some(k => !p[k])).map(p => p.id);
  ok(emptyField.length === 0, 'فیلد خالی در پروژه: ' + emptyField.slice(0, 8).join(', '));
  const noCode = list.filter(p => typeof p.code !== 'string' || p.code.length < 40).map(p => p.id);
  ok(noCode.length === 0, 'سورس کد خیلی کوتاه یا نبود: ' + noCode.slice(0, 8).join(', '));
  // هیچ سکرت واقعی نباید در سورس کد پروژه‌ها باشد (توکن بات، رمز وای‌فای)
  const secret = list.filter(p => /([A-Za-z0-9]{8,10}:[A-Za-z0-9_-]{30,}|(password|passwd)\s*[=:]\s*["'][^"']{6,})/i.test(p.code || '') && !/YOUR_/.test(p.code || '')).map(p => p.id);
  ok(secret.length === 0, 'سورس کد شامل مقدار حساس: ' + secret.join(', '));
  console.log(`  ${list.length} پروژه، ${new Set(list.map(p => p.board)).size} برد`);
}

{
  const vm = require('vm');
  const sbT = { console, document: { createElement: () => ({ style: {}, setAttribute() {}, select() {}, appendChild() {}, addEventListener() {} }), body: { appendChild() {}, removeChild() {} }, execCommand: () => true, querySelector: () => null, querySelectorAll: () => [] }, app: { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] }, navigator: {}, window: {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
  vm.createContext(sbT);
  vm.runInContext(iotSrcForTags + ';globalThis.__IOT_TAGS_LIST = IOT_PROJECTS;', sbT, { timeout: 4000 });
  const list = sbT.__IOT_TAGS_LIST || [];
  ok(list.length >= 100, 'فهرست پروژه‌های IoT برای بررسی تگ‌ها خوانده نشد: ' + list.length);
  const counts = iotTagsMod.iotTagCounts(list);
  const noTag = list.filter(p => !iotTagsMod.iotTags(p).length).map(p => p.id);
  ok(noTag.length === 0, 'پروژه‌های بدون تگ: ' + noTag.join('، '));
  const tagKeys = Object.keys(counts);
  ok(tagKeys.length >= 6, 'تعداد تگ‌های موضوعی کم است: ' + tagKeys.length);
  ok(tagKeys.every(t => counts[t] > 0), 'تگ بدون پروژه: ' + tagKeys.filter(t => !counts[t]).join('، '));
  // تگ برد باید با فیلتر برد صفحه‌ی /iot هم‌خوان باشد: هر پروژه‌ی ESP32 تگ ESP32 دارد
  const esp = list.filter(p => /ESP32/i.test(p.board) && !iotTagsMod.iotTags(p).includes('ESP32')).map(p => p.id);
  ok(esp.length === 0, 'پروژه‌ی ESP32 بدون تگ ESP32: ' + esp.join('، '));
  const pi = list.filter(p => /رزبری|Raspberry/i.test(p.board) && !iotTagsMod.iotTags(p).includes('رزبری پای')).map(p => p.id);
  ok(pi.length === 0, 'پروژه‌ی رزبری پای بدون تگ رزبری پای: ' + pi.join('، '));
  // هر پروژه باید دست‌کم دو تگ موضوعی داشته باشد (نه فقط تگ برد) تا در فیلتر موضوعی پیدا شود
  const thin = list.filter(p => iotTagsMod.iotTags(p).filter(t => !iotTagsMod.boardTags(p).includes(t)).length < 2).map(p => p.id);
  ok(thin.length === 0, 'پروژه با کمتر از دو تگ موضوعی: ' + thin.join('، '));
}

section('صحنه‌های متحرک (js/scenes.js)');
const scMain = fs.readFileSync(path.join(root, 'public/js/scenes.js'), 'utf8');
const scExtra = ['scenes-core1.js', 'scenes-core2.js', 'scenes3.js', 'scenes4.js', 'scenes5.js', 'scenes6.js', 'scenes7.js', 'scenes8.js', 'scenes9.js', 'scenes10.js', 'scenes11.js', 'scenes12.js', 'scenes13.js', 'scenes14.js', 'scenes15.js', 'scenes16.js', 'scenes17.js', 'scenes18.js', 'scenes19.js', 'scenes20.js', 'scenes21.js', 'scenes22.js', 'scenes23.js', 'scenes24.js', 'scenes25.js', 'scenes26.js', 'scenes27.js', 'scenes28.js', 'scenes29.js', 'scenes30.js', 'scenes31.js', 'scenes32.js', 'scenes33.js', 'scenes34.js', 'scenes35.js', 'scenes36.js', 'scenes37.js', 'scenes38.js', 'scenes39.js', 'scenes40.js', 'scenes41.js', 'scenes42.js', 'scenes43.js', 'scenes44.js', 'scenes45.js', 'scenes46.js', 'scenes47.js', 'scenes48.js', 'scenes49.js', 'scenes50.js', 'scenes51.js', 'scenes52.js', 'scenes53.js', 'scenes54.js', 'scenes55.js', 'scenes56.js', 'scenes57.js', 'scenes58.js', 'scenes59.js', 'scenes60.js', 'scenes61.js', 'scenes62.js'].map(f => { const q = path.join(root, 'public/js/' + f); return fs.existsSync(q) ? fs.readFileSync(q, 'utf8') : ''; }).join('\n');
const scSrc = scMain + '\n' + scExtra;
const scCss = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');
const scArt = fs.readFileSync(path.join(root, 'public/js/scenes-art.js'), 'utf8');
const sceneFns = [...scSrc.matchAll(/^const (sc[A-Z][A-Za-z0-9]*) = \(\) =>/gm)].map(m => m[1]).filter(n => !['scDefs', 'scBar', 'scBack', 'scPad', 'scSVG', 'scSA', 'scDefsHas', 'scPending'].includes(n));
ok(sceneFns.length >= 20, `تعداد صحنه‌ها کم است: ${sceneFns.length}`);
// هر صحنه با scSVG ساخته می‌شود: SVG کامل با viewBox ۳۲۰×۲۰۰ و aria-label و scDefs
sceneFns.forEach(n => {
  const body = scSrc.split('const ' + n + ' =')[1].split('\n\n')[0];
  ok(/scSVG\(/.test(body), `صحنه‌ی ${n} با scSVG ساخته نمی‌شود`);
  ok(/viewBox="0 0 320 200"/.test(scSrc.split('function scSVG')[1].split('const sBoard')[0]), 'قالب scSVG viewBox 320x200 ندارد');
  ok(/role="img"/.test(scSrc.split('function scSVG')[1].split('const sBoard')[0]) && /aria-label/.test(scSrc.split('function scSVG')[1].split('const sBoard')[0]), 'قالب scSVG aria-label ندارد');
  ok(/scDefs\(\)/.test(scSrc.split('function scSVG')[1].split('const sBoard')[0]), 'قالب scSVG گرادیان‌ها/فیلترهای مشترک را ندارد');
  // هر صحنه باید ۵ فریم (یکی برای هر گام) داشته باشد
  const fr = (body.match(/^\s{2}`/gm) || []).length + (body.match(/`\s*,?\s*$/gm) || []).length;
  ok(fr >= 5, `صحنه‌ی ${n} پنج فریم ندارد (${fr})`);
});
// هر درس باید صحنه‌ی موجود داشته باشد (از نگاشت SCENE_OF_FAULT یا از meter)
const sceneKeys = [...scSrc.split('const SCENES = {')[1].split('};')[0].matchAll(/([a-z0-9]+): sc[A-Z]/g)].map(m => m[1]);
// صحنه‌های ثبت‌شده با Object.assign(SCENES, {...}) (مثل scenes3.js)
[...scSrc.matchAll(/Object\.assign\(SCENES,\s*\{([\s\S]*?)\}\)/g)].forEach(m => {
  [...m[1].matchAll(/([a-z0-9]+):\s*sc[A-Z]/g)].forEach(x => sceneKeys.push(x[1]));
});
const fmap = {};
[...scSrc.split('SCENE_OF_FAULT = {')[1].split('}')[0].matchAll(/'([a-z-]+)': '([a-z]+)'/g)].forEach(m => { fmap[m[1]] = m[2]; });
faults.forEach(f => {
  const key = fmap[f.id] || f.meter;
  ok(sceneKeys.includes(key), `درس «${f.id}» صحنه‌ی موجود ندارد (کلید=${key})`);
});
// نگاشت فایل صحنه (SCENE_FILE در scenes.js): هر کلیدی که درس به آن اشاره می‌کند باید نگاشت داشته باشد،
// وگرنه بارگذاری تنبل فایل را پیدا نمی‌کند و صحنه‌ی درس نمایش داده نمی‌شود.
const sceneFileMap = {};
[...scMain.split('const SCENE_FILE = {')[1].split('}')[0].matchAll(/([a-z0-9]+)\s*:\s*'([a-z0-9-]+)'/g)].forEach(m => { sceneFileMap[m[1]] = m[2]; });
const missingMap = [...new Set(faults.map(f => fmap[f.id] || f.meter))].filter(k => !sceneFileMap[k]);
ok(missingMap.length === 0, `صحنه‌هایی که در SCENE_FILE نگاشت ندارند: ${missingMap.join('، ')}`);
// هر صحنه‌ی نام‌دار باید در یک فایل صحنه (scenes*.js) واقعاً ثبت شده باشد و نام فایل نگاشت‌شده معتبر باشد
const sceneFileOfKey = {};
fs.readdirSync(path.join(root, 'public/js')).filter(f => /^scenes.*\.js$/.test(f)).forEach(f => {
  const t = fs.readFileSync(path.join(root, 'public/js/' + f), 'utf8');
  [...t.matchAll(/([a-z0-9]+)\s*:\s*sc[A-Z]/g)].forEach(m => { (sceneFileOfKey[m[1]] ||= []).push(f.replace(/\.js$/, '')); });
});
Object.entries(sceneFileMap).forEach(([k, file]) => {
  ok(/^[a-z0-9-]+$/.test(file), `فایل صحنه‌ی نامعتبر برای «${k}»: ${file}`);
  ok(!!sceneFileOfKey[k], `صحنه‌ی «${k}» (نگاشت‌شده به ${file}) در هیچ فایل صحنه‌ای ثبت نشده`);
  const q = path.join(root, 'public/js/' + file + '.js');
  ok(fs.existsSync(q), `فایل صحنه‌ی نگاشت‌شده برای «${k}» وجود ندارد: ${file}.js`);
});
// نبود صحنه‌ی هم‌نام در فایل‌های بارگذاری‌شده: اگر دو فایل صحنه یک کلید را ثبت کنند،
// ترتیب بارگذاری تعیین می‌کند کدام برنده شود و صحنه‌ی یک درس بی‌صدا عوض می‌شود.
// این فهرست همان فایل‌هایی است که index.html بار می‌کند (به‌علاوه‌ی فایل‌های صحنه‌ی نگاشت‌شده در SCENE_FILE).
const loadedSceneFiles = ['scenes-core1.js', 'scenes-core2.js', 'scenes3.js',
  ...Array.from({ length: 52 }, (_, i) => 'scenes' + (i + 4) + '.js'),
  'scenes46.js', 'scenes47.js', 'scenes48.js', 'scenes49.js', 'scenes50.js', 'scenes51.js', 'scenes52.js', 'scenes53.js', 'scenes54.js', 'scenes55.js', 'scenes56.js', 'scenes57.js', 'scenes58.js', 'scenes59.js', 'scenes60.js', 'scenes61.js', 'scenes62.js'].filter(f => fs.existsSync(path.join(root, 'public/js/' + f)));
const sceneOwner = {};
loadedSceneFiles.forEach(f => {
  const t = fs.readFileSync(path.join(root, 'public/js/' + f), 'utf8');
  [...t.matchAll(/([a-z0-9]+)\s*:\s*sc[A-Z][A-Za-z0-9]*/g)].forEach(m => { (sceneOwner[m[1]] ||= new Set()).add(f); });
});
const dupSceneKeys = Object.entries(sceneOwner).filter(([, v]) => v.size > 1).map(([k, v]) => k + ' (' + [...v].join(', ') + ')');
ok(dupSceneKeys.length === 0, `صحنه‌ی هم‌نام در فایل‌های بارگذاری‌شده: ${dupSceneKeys.join('، ')}`);
// نبود نام تابع هم‌نام: تابع صحنه‌ی هم‌نام در دو فایل، اولی را در زمان اجرا بازنویسی می‌کند
const fnOwner = {};
loadedSceneFiles.forEach(f => {
  const t = fs.readFileSync(path.join(root, 'public/js/' + f), 'utf8');
  [...t.matchAll(/^const (sc[A-Z][A-Za-z0-9]*)\s*=/gm)].forEach(m => { (fnOwner[m[1]] ||= new Set()).add(f); });
});
const dupFns = Object.entries(fnOwner).filter(([, v]) => v.size > 1).map(([k, v]) => k + ' (' + [...v].join(', ') + ')');
ok(dupFns.length === 0, `نام تابع صحنه‌ی هم‌نام: ${dupFns.join('، ')}`);
// هم‌زمان‌شدن صحنه با گام درس: هر صحنه ۵ فریم دارد (data-step) و fltStepScene
// فریم گام جاری را روشن و بقیه را محو می‌کند؛ هر درس هم باید ۵ گام داشته باشد.
const fmap2 = {};
[...scSrc.split('SCENE_OF_FAULT = {')[1].split('}')[0].matchAll(/'([a-z-]+)': '([a-z]+)'/g)].forEach(m => { fmap2[m[1]] = m[2]; });
faults.forEach(f => {
  ok(f.steps.length === 5, `درس «${f.id}» ${f.steps.length} گام دارد ولی صحنه ۵ فریم دارد`);
  ok(/fltStepScene/.test(fs.readFileSync(path.join(root, 'public/js/faults.js'), 'utf8')), 'faults.js تابع fltStepScene را صدا نمی‌زند');
  ok(/function fltStepScene/.test(scSrc), 'scenes.js تابع fltStepScene را ندارد');
});
ok(/sc-fr/.test(scCss) && /\.sc-fr\.sc-off/.test(scCss) && /\.sc-fr\.sc-on/.test(scCss), 'استایل فریم‌های صحنه (sc-fr/sc-on/sc-off) در CSS نیست');
ok(/sc-cap-i/.test(scCss), 'استایل برچسب گام (sc-cap-i) در CSS نیست');
ok(/sc-off/.test(scCss) && /sc-on/.test(scCss), 'کلاس‌های روشن/کم‌رنگ شدن صحنه در CSS نیست');
// نوار راهنمای پایه‌ها (scHint) در صحنه‌های تعمیرات: هر صحنه باید دست‌کم یک نوار راهنما داشته باشد
const hintUses = (scSrc.match(/scHint\(\[/g) || []).length;
ok(hintUses >= 100, `نوار راهنمای پایه‌ها در صحنه‌های تعمیرات کم است (${hintUses})`);
ok(/const scHint = /.test(scSrc) && /sc-hint-i/.test(scCss), 'سازنده‌ی نوار راهنما (scHint) یا استایل آن نیست');
// نوار پیشرفت داخل صحنه: در همه‌ی صحنه‌ها هست، تابع به‌روزرسانی‌اش وجود دارد و faults.js صدایش می‌زند
const svgBars = (scSrc.match(/scBar\(\)/g) || []).length;
ok(/scBar\(\)/.test(scSrc.split('function scSVG')[1].split('const sBoard')[0]), 'قالب scSVG نوار پیشرفت (scBar) را ندارد');
ok(svgBars >= 1, 'تابع scBar در صحنه‌ها استفاده نشده');
ok(/function fltStepBar/.test(scSrc), 'تابع fltStepBar در scenes.js نیست');
ok(/fltStepBar\(/.test(fs.readFileSync(path.join(root, 'public/js/faults.js'), 'utf8')), 'faults.js نوار پیشرفت صحنه را به‌روز نمی‌کند');
// برگشت صفحه‌ی آزمون: کاربر باید بتواند دکمه‌ی قبلی/بعدی را با صفحه‌کلید هم بزند (ArrowRight/ArrowLeft)
{
  const ex = fs.readFileSync(path.join(root, 'public/js/exam.js'), 'utf8');
  ok(/startExam\(false, b\.dataset\.ex\)|startExam\(false, *[a-z]/.test(ex), 'صفحه‌ی آزمون دکمه‌ی آزمون هر مسیر را به startExam وصل نمی‌کند');
  ok(/\?track=/.test(ex) && /api\/exam' \+/.test(ex), 'آزمون هر مسیر (?track=) از رابط کاربری فراخوانده نمی‌شود');
}
['sc-pbar', 'sc-pbg', 'sc-pfill', 'sc-pdots', 'sc-pdot', 'sc-ppct'].forEach(c => ok(scCss.includes('.' + c), 'استایل نوار پیشرفت در CSS نیست: ' + c));

// هر کلاس sc-* که در صحنه‌ها استفاده می‌شود باید در CSS انیمیشن یا استایل داشته باشد
const usedCls = [...new Set([...scSrc.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(c => c.startsWith('sc-')))];
const missing = usedCls.filter(c => !scCss.includes('.' + c));
ok(!missing.length, `کلاس صحنه بدون استایل: ${missing.join(', ')}`);
// هر صحنه باید حداقل یک عنصر متحرک (کلاس sc-) داشته باشد
sceneFns.forEach(n => {
  const body = scSrc.split('const ' + n + ' =')[1].split('\n\n')[0];
  ok(/sc-[a-z]|sca-[a-z]/.test(body) || /sca-[a-z]/.test(scArt), `صحنه‌ی ${n} هیچ عنصر متحرکی ندارد`);
});
// کاهش حرکت برای کاربران حساس رعایت شده باشد
ok(/prefers-reduced-motion/.test(scCss) && /prefers-reduced-motion/.test(scCss.split('صحنه‌های متحرک خطایابی')[1] || ''), 'قاعده‌ی prefers-reduced-motion برای صحنه‌ها نیست');
// سازنده‌ی موج باید هر دو شکل ورودی را بپذیرد (عدد ساده و جفت [x,y]) تا مسیر SVG هیچ‌وقت NaN نشود
{
  const art = fs.readFileSync(path.join(root, 'public/js/scenes-art.js'), 'utf8');
  ok(/const wavePath = /.test(art), 'تابع wavePath در scenes-art.js نیست');
  ok(/Array\.isArray\(p\)/.test(art), 'wavePath هر دو شکل ورودی (عدد ساده و جفت [x,y]) را نمی‌پذیرد');
}
// صحنه‌ی قدیمی fm-* نباید باقی مانده باشد
ok(!/fm-/.test(scSrc), 'کلاس‌های قدیمی fm-* در صحنه‌ها مانده');
console.log(`  ${sceneFns.length} صحنه، ${usedCls.length} کلاس متحرک`);

section('نبود محتوای آموزش شبکه');
const banned = /(mtcna|ccna|ccnp|routeros|winbox|mtcre|mtcwe|hotspot|pppoe|vlan|ospf|mangle)/i;
const webDirs = ['content/lessons', 'content/scenarios', 'content/questions', 'public/js/cmd.js', 'public/js/lab.js', 'public/js/sandbox.js'];
webDirs.forEach(d => ok(!fs.existsSync(path.join(root, d)), `باقی‌مانده‌ی آموزش شبکه: ${d}`));
faults.forEach(f => ok(!banned.test(f.fa + ' ' + f.en + ' ' + f.intro), 'متن شبکه‌ای در درس رفع عیب: ' + f.id));
// محتوای قطعه‌ها هم نباید به آموزش شبکه (برند/نرم‌افزار روتر) اشاره کند
parts.forEach(p => ok(!banned.test([p.fa, p.en, p.desc, p.where, (p.tags || []).join(' '), (p.alt || []).map(a => a.en + ' ' + a.fa).join(' ')].join(' ')), 'متن شبکه‌ای در قطعه: ' + p.en));
// پیش‌نمایش‌های قدیمی هم باید پاک باشند (پوشه‌ی preview در ریشه‌ی پروژه)
const pvDir = path.join(root, 'preview');
if (fs.existsSync(pvDir)) {
  const pvBan = /mtcna|ccna|ccnp|mtcre|mtcwe|mtcse|mtctce|mtcume|mtcewe|routeros|winbox|mikrotik|میکروتیک|سیسکو/i;
  fs.readdirSync(pvDir).filter(f => f.endsWith('.html')).forEach(f => {
    const t = fs.readFileSync(path.join(pvDir, f), 'utf8');
    const m = pvBan.exec(t);
    ok(!m, `فایل preview/${f} محتوای شبکه دارد: «${m && m[0]}»`);
  });
}

section('پوشش فهرست صحنه‌ها');
// هر کلید صحنه‌ی بارگذاری‌شده باید در METERS باشد و METERS کلید بی‌صحنه نداشته باشد؛
// بدون این گارد، صحنه‌ی تازه‌ای که در METERS ثبت نشود بی‌سروصدا از بررسی‌ها جا می‌ماند.
{
  const sceneKeys = new Set();
  fs.readdirSync(path.join(root, 'public/js'))
    .filter(f => /^scenes.*\.js$/.test(f) && !/^scenes2(-meters)?\.js$/.test(f))
    .forEach(f => {
      const t = fs.readFileSync(path.join(root, 'public/js', f), 'utf8');
      [...t.matchAll(/([a-z0-9]+)\s*:\s*sc[A-Z][A-Za-z0-9]*/g)].forEach(m => sceneKeys.add(m[1]));
    });
  const noMeter = [...sceneKeys].filter(k => !METERS.includes(k));
  const noScene = METERS.filter(k => !sceneKeys.has(k));
  ok(!noMeter.length, 'صحنه‌ی بدون ثبت در METERS: ' + noMeter.slice(0, 12).join(', '));
  ok(!noScene.length, 'کلید METERS بدون صحنه: ' + noScene.slice(0, 12).join(', '));
}

section('سینتکس فایل‌های جاوااسکریپت');
const jsFiles = [...fs.readdirSync(root).filter(f => f.endsWith('.js')),
  ...['public', 'public/js', 'models', 'scripts', 'lib', 'content/parts'].flatMap(d =>
    fs.existsSync(path.join(root, d)) ? fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f) : [])];
jsFiles.forEach(f => { const r = spawnSync(process.execPath, ['--check', path.join(root, f)], { encoding: 'utf8' }); if (r.status) bad(`${f}: ${r.stderr.split('\n')[0]}`); });
console.log(`  ${jsFiles.length} فایل`);


// ── هم‌خوانی اعداد README با داده ──────────────────────────────────────────
// جدول «آمار» README عددهای ثابت دارد؛ اگر داده عوض شد و README به‌روز نشد، اینجا گیر می‌افتد.
{
  const rd = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  const nf = n => Number(n).toLocaleString('fa-IR').replace(/[،,]/g, '');
  // طول فهرست IoT را از خود iot.js می‌خوانیم (مثل بلوک بالا) تا با آنچه مرورگر می‌بیند یکی باشد
  let iotCount = 0;
  try {
    const sb2 = vm.createContext({});
    vm.runInContext(iotSrcForTags + ';globalThis.__N = IOT_PROJECTS.length;', sb2, { timeout: 4000 });
    iotCount = sb2.__N || 0;
  } catch { /* بی‌اثر */ }
  const checks = [
    ['قطعه‌ی الکترونیکی', nf(parts.length), 'تعداد قطعه‌ها'],
    ['درس رفع عیب بورد', nf(faults.length), 'تعداد درس‌های رفع عیب'],
    ['پروژه‌ی اینترنت اشیا', nf(iotCount), 'تعداد پروژه‌های IoT']
  ];
  // ترتیب نسخه‌های CHANGELOG باید نزولی باشد (تازه‌ترین بالا) — یک بار بخش‌های
  // 1.6.1 تا 1.6.7 اشتباهاً به انتهای فایل اضافه شدند و کسی ندید.
  {
    const ch = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
    const vs = [...ch.matchAll(/^## \[([\d.]+)\]/gm)].map(m => m[1].split('.').map(Number));
    let sorted = true;
    for (let i = 1; i < vs.length; i++) {
      const a = vs[i - 1], b = vs[i];
      if (a[0] < b[0] || (a[0] === b[0] && (a[1] < b[1] || (a[1] === b[1] && a[2] < b[2])))) { sorted = false; break; }
    }
    ok(sorted, 'CHANGELOG: ترتیب نسخه‌ها نزولی نیست — تازه‌ترین باید بالا باشد');
  }
  // شمارش کل بررسی‌ها در README باید با واقعیت یکی باشد (اگر بررسی تازه‌ای اضافه شد و
  // README به‌روز نشد، همین‌جا گیر می‌افتد)
  const checksNum = rd.match(/از ([۰-۹,]+) بررسی `npm run check`/);
  const total = Number.isFinite(checks) ? checks + 5 : null;
  // +۵: همین بررسی‌ها (۳ عدد جدول + ۱ وجود ردیف + ۱ شمارش کل) که بعد از این خط شمرده می‌شوند
  if (checksNum && total) ok(checksNum[1] === nf(total), 'README: تعداد بررسی‌های check کهنه است — «' + checksNum[1] + '» اما واقعیت ' + nf(total));
  for (const [row, num, label] of checks) {
    const line = rd.split('\n').find(l => l.includes('| 🔩 ' + row) || l.includes('| 🔌 ' + row) || l.includes('| 🧰 ' + row));
    if (!line) { ok(false, 'README ردیف «' + label + '» را ندارد'); continue; }
    ok(line.includes(num), 'README: ' + label + ' — جدول «' + num + '» را نمی‌گوید: ' + line.slice(0, 90));
  }
  console.log('  اعداد کلیدی README با داده هم‌خوان است');
}

console.log(`\n${errors ? '✗' : '✓'} ${checks} بررسی مستقیم، ${errors} خطا`);
process.exit(errors ? 1 : 0);
