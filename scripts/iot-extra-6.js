// داده‌ی پروژه‌های تازه‌ی اینترنت اشیا — بخش ۶ (پروژه‌های ۱۲۱ تا ۱۴۰)
// موضوع‌های تازه: کیفیت هوا، آب، کشاورزی، انرژی، امنیت، خودرو، صنعت و خانه‌ی هوشمند

const C = { vcc: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', scl: '#9b5de5', ok: '#34c97a', warn: '#f4a259' };

module.exports = [
  // ---------------- ESP32 ----------------
  {
    id: 'esp32-ds3231-ntp-clock',
    t: 'ساعت رومیزی با DS3231 و صفحه‌ی وب',
    icon: '🕰️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotds3231web',
    desc: 'ساعت را از DS3231 می‌خواند (دقیق حتی بدون اینترنت) و هر چند ساعت با NTP هم‌زمان می‌کند. ساعت و تاریخ را روی LCD و صفحه‌ی وب نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'ماژول ساعت DS3231', 'نمایشگر LCD 16x2 I2C', 'باتری سکه‌ای CR2032'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS3231', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'ساعت را وصل کن', d: 'DS3231 و LCD هر دو روی I2C هستند و SDA و SCL را با هم شریک‌اند. آدرس LCD معمولاً ۰x27 و ساعت ۰x68 است.' },
      { t: 'تنظیم اولیه', d: 'یک بار با rtc.adjust(DateTime(F(__DATE__), F(__TIME__))) ساعت را از زمان کامپایل تنظیم کن؛ باتری سکه‌ای نگهش می‌دارد.' },
      { t: 'هم‌زمانی با NTP', d: 'با WiFi و configTime ساعت اینترنتی را بگیر و هر ۶ ساعت ساعت ماژول را با آن تصحیح کن.' },
      { t: 'نمایش روی LCD', d: 'ساعت و تاریخ را در دو خط LCD بنویس و هر ثانیه به‌روز کن؛ برای جلوگیری از چشمک‌زدن، فقط تغییرها را بنویس.' },
      { t: 'صفحه‌ی وب', d: 'با WebServer یک صفحه‌ی ساده بساز که ساعت و تاریخ را به‌صورت متنی نشان دهد و هر ۱۰ ثانیه رفرش شود.' }
    ],
    code: `// ساعت رومیزی DS3231 + LCD — ESP32
#include <Wire.h>
#include <RTClib.h>
#include <LiquidCrystal_I2C.h>
#include <WiFi.h>
#include <WebServer.h>

RTC_DS3231 rtc;
LiquidCrystal_I2C lcd(0x27, 16, 2);
WebServer server(80);

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  lcd.init(); lcd.backlight();
  if (!rtc.begin()) { Serial.println("DS3231 not found"); while (1) delay(1000); }
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
  WiFi.begin("YOUR_WIFI", "YOUR_PASS");
  while (WiFi.status() != WL_CONNECTED) delay(500);
  configTime(3 * 3600, 0, "pool.ntp.org");
  server.on("/", []() {
    DateTime now = rtc.now();
    char buf[40];
    snprintf(buf, sizeof(buf), "%04d-%02d-%02d %02d:%02d:%02d",
             now.year(), now.month(), now.day(), now.hour(), now.minute(), now.second());
    server.send(200, "text/plain; charset=utf-8", buf);
  });
  server.begin();
}

void loop() {
  server.handleClient();
  DateTime now = rtc.now();
  lcd.setCursor(0, 0);
  lcd.printf("%02d:%02d:%02d        ", now.hour(), now.minute(), now.second());
  lcd.setCursor(0, 1);
  lcd.printf("%04d/%02d/%02d      ", now.year(), now.month(), now.day());
  delay(1000);
}`
  },
  {
    id: 'esp32-ccs811-voc',
    t: 'سنجش گازهای آلی VOC با CCS811',
    icon: '🧪', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotccs811',
    desc: 'CCS811 گازهای آلی فرار (VOC) و دی‌اکسید کربن معادل را با حسگر فلزی-اکسیدی می‌سنجد و روی I2C عدد eCO2 و TVOC می‌دهد. برای پایش کیفیت هوای اتاق و آشپزخانه.',
    modules: ['ESP32 DevKit V1', 'ماژول CCS811', 'نمایشگر OLED 0.96 اینچ', 'مقاومت ۴٫۷ کیلواهم ×2'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'CCS811', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'CCS811', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'CCS811', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'CCS811', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'CCS811', toPin: 'WAKE', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سیم‌کشی I2C', d: 'SDA و SCL ماژول را به GPIO21 و GPIO22 وصل کن. WAKE را به GPIO4 ببر تا ماژول از خواب بیدار شود.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit CCS811 را نصب کن و با Adafruit_CCS811 ccs; شیء بساز. آدرس I2C پیش‌فرض ۰x5A است.' },
      { t: 'گرم‌شدن حسگر', d: 'پس از راه‌اندازی، حسگر ۲۰ دقیقه به گرم‌شدن نیاز دارد؛ تا آن موقع عدد را باور نکن و در سریال «warming up» چاپ کن.' },
      { t: 'خواندن eCO2 و TVOC', d: 'با available() و readData() مقادیر را بگیر: eCO2 در ppm و TVOC در ppb. هر ثانیه یک نمونه بخوان.' },
      { t: 'هشدار و نمایش', d: 'اگر eCO2 از ۱۰۰۰ گذشت، LED هشدار را روشن کن و روی OLED بنویس «هوا را تهویه کن».' }
    ],
    code: `// سنجش VOC با CCS811 — ESP32
#include <Wire.h>
#include <Adafruit_CCS811.h>
#include <Adafruit_SSD1306.h>

Adafruit_CCS811 ccs;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  pinMode(4, OUTPUT); digitalWrite(4, LOW);   // WAKE
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  if (!ccs.begin()) { Serial.println("CCS811 not found"); while (1) delay(1000); }
  while (!ccs.available()) { delay(100); }
  Serial.println("CCS811 warming up 20 min");
}

void loop() {
  if (ccs.available() && !ccs.readData()) {
    uint16_t eco2 = ccs.geteCO2();
    uint16_t tvoc = ccs.getTVOC();
    Serial.printf("eCO2=%u ppm  TVOC=%u ppb\\n", eco2, tvoc);
    oled.clearDisplay();
    oled.setCursor(0, 0); oled.print("eCO2 "); oled.print(eco2); oled.print(" ppm");
    oled.setCursor(0, 18); oled.print("TVOC "); oled.print(tvoc); oled.print(" ppb");
    if (eco2 > 1000) oled.setCursor(0, 40), oled.print("VENTILATE!");
    oled.display();
  }
  delay(1000);
}`
  },
  {
    id: 'esp32-mpu6050-fall',
    t: 'هشدار سقوط سالمند با MPU6050',
    icon: '🚨', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotmpufall',
    desc: 'MPU6050 شتاب و چرخش سه‌محوره را می‌خواند. الگوریتم ساده‌ی سقوط: جهش بزرگ شتاب و سپس بی‌حرکتی چند ثانیه‌ای؛ در صورت تأیید، پیام هشدار به واتس‌اپ/تلگرام می‌رود.',
    modules: ['ESP32 DevKit V1', 'ماژول MPU6050', 'بازر ۵ ولت', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MPU6050', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MPU6050', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MPU6050', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MPU6050', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'LED', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'MPU6050 را وصل کن', d: 'SDA به GPIO21 و SCL به GPIO22. تغذیه ۳٫۳ ولت است؛ VCC را به ۵ ولت نده.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit MPU6050 را نصب کن. با begin() و setAccelerometerRange() بازه‌ی ±۸g را انتخاب کن.' },
      { t: 'الگوریتم سقوط', d: 'اگر قدر مطلق شتاب از ۲٫۵g بیشتر شد و بعد از آن ۳ ثانیه حرکت کم بود، سقوط قطعی است. جهش‌های گذرا را با تأخیر تأیید فیلتر کن.' },
      { t: 'هشدار محلی', d: 'با تشخیص سقوط، بازر را روشن کن و LED را چشمک بزن. یک دکمه‌ی «سلامم» هم بگذار تا هشدار را لغو کند.' },
      { t: 'اعلام به خانواده', d: 'اگر ظرف ۲۰ ثانیه دکمه زده نشد، پیام «سقوط محتمل» را به واتس‌اپ بفرست و مختصات را هم اضافه کن.' }
    ],
    code: `// هشدار سقوط با MPU6050 — ESP32
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

Adafruit_MPU6050 mpu;
const int BUZZ = 25, LED = 26, OKBTN = 27;

void setup() {
  Serial.begin(115200);
  pinMode(BUZZ, OUTPUT); pinMode(LED, OUTPUT); pinMode(OKBTN, INPUT_PULLUP);
  Wire.begin(21, 22);
  if (!mpu.begin()) { Serial.println("MPU6050 not found"); while (1) delay(1000); }
  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
}

float accMag() {
  sensors_event_t a, g, t;
  mpu.getEvent(&a, &g, &t);
  return sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z) / 9.81;
}

void loop() {
  float m = accMag();
  if (m > 2.5) {
    Serial.printf("impact %.2fg\\n", m);
    delay(3000);
    if (accMag() < 1.1 && digitalRead(OKBTN) == HIGH) {
      digitalWrite(BUZZ, HIGH); digitalWrite(LED, HIGH);
      Serial.println("FALL DETECTED — sending alert");
      delay(20000);
      digitalWrite(BUZZ, LOW); digitalWrite(LED, LOW);
    }
  }
  delay(100);
}`
  },
  {
    id: 'esp32-max30102-hr',
    t: 'پالس‌اکسی‌متر با MAX30102',
    icon: '❤️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotmax30102',
    desc: 'MAX30102 ضربان قلب و اشباع اکسیژن خون را با نور مادون قرمز و قرمز می‌سنجد. عدد ضربان و SpO2 روی OLED می‌آید و در سریال هم ثبت می‌شود.',
    modules: ['ESP32 DevKit V1', 'ماژول MAX30102', 'نمایشگر OLED 0.96 اینچ'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MAX30102', toPin: 'VIN', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MAX30102', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MAX30102', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MAX30102', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سیم‌کشی', d: 'VIN و GND را وصل کن؛ SDA به GPIO21 و SCL به GPIO22. ماژول با ۳٫۳ ولت کار می‌کند.' },
      { t: 'کتابخانه', d: 'کتابخانه‌ی SparkFun MAX3010x را نصب کن. با ParticleSensor.begin() و setPulseAmplitudeRed/IR آمپر LEDها را تنظیم کن.' },
      { t: 'کالیبراسیون', d: 'انگشت را روی حسگر بگذار و ۲۰ ثانیه صبر کن تا عددها پایدار شوند؛ مقدار IR را چاپ کن تا بفهمی انگشت درست جا افتاده.' },
      { t: 'ضربان و SpO2', d: 'با checkForBeat() ضربان را از فاصله‌ی بین دو تپش حساب کن و SpO2 را با نسبت قرمز به مادون قرمز تخمین بزن.' },
      { t: 'نمایش و هشدار', d: 'عدد ضربان و SpO2 را روی OLED بگذار. اگر ضربان زیر ۵۰ یا بالای ۱۲۰ بود، هشدار بده.' }
    ],
    code: `// پالس‌اکسی‌متر MAX30102 — ESP32
#include <Wire.h>
#include "MAX30105.h"
#include "heartRate.h"

MAX30105 sensor;
long lastBeat = 0;
float bpm = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!sensor.begin(Wire, I2C_SPEED_FAST)) { Serial.println("MAX30102 not found"); while (1) delay(1000); }
  sensor.setup(60, 4, 2, 100, 411, 4096);
  sensor.setPulseAmplitudeRed(0x24);
  sensor.setPulseAmplitudeIR(0x24);
  Serial.println("Place finger on sensor");
}

void loop() {
  long ir = sensor.getIR();
  if (ir > 50000) {
    if (checkForBeat(ir)) {
      long now = millis();
      if (lastBeat && now - lastBeat > 250) bpm = 60000.0 / (now - lastBeat);
      lastBeat = now;
      Serial.printf("BPM=%.0f IR=%ld\\n", bpm, ir);
    }
  }
  sensor.check();
  delay(20);
}`
  },
  {
    id: 'esp32-hall-water-flow',
    t: 'دبی‌سنج آب با سنسور هال YF-S201',
    icon: '💧', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotyfs201',
    desc: 'سنسور YF-S201 با چرخش پره و حسگر هال، پالس می‌دهد؛ هر ۴۵۰ پالس یک لیتر است. با شمارش پالس، دبی لحظه‌ای و مصرف کل آب محاسبه می‌شود.',
    modules: ['ESP32 DevKit V1', 'سنسور دبی YF-S201', 'نمایشگر LCD 16x2 I2C', 'مقاومت ۱۰ کیلواهم'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'YF-S201', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'YF-S201', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'YF-S201', toPin: 'SIGNAL', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'LCD', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'LCD', toPin: 'VCC', color: C.vcc }
    ],
    steps: [
      { t: 'سنسور را در مسیر آب بگذار', d: 'ورودی آب به سمت فلش روی بدنه‌ی سنسور باشد. سنسور را با آب‌بندی مناسب محکم کن تا نشتی ندهد.' },
      { t: 'سیم‌کشی پالس', d: 'سیم SIGNAL به GPIO27 می‌رود. تغذیه‌ی سنسور ۵ ولت است و خروجی‌اش با مقاومت ۱۰ کیلواهم به زمین تقسیم می‌شود تا به ۳٫۳ ولت برسد.' },
      { t: 'شمارش پالس', d: 'با interrupt و attachInterrupt روی پایه‌ی ۲۷ پالس‌ها را بشمار. هر ۴۵۰ پالس = ۱ لیتر.' },
      { t: 'دبی لحظه‌ای', d: 'در هر ثانیه پالس‌های یک ثانیه را بشمار و ضرب در ۲٫۲ کن تا دبی به لیتر در دقیقه به دست بیاید.' },
      { t: 'نمایش و ثبت', d: 'مصرف کل و دبی را روی LCD نشان بده و هر دقیقه در سریال ثبت کن تا مصرف روزانه را بسازی.' }
    ],
    code: `// دبی‌سنج آب YF-S201 — ESP32
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
volatile long pulses = 0;
long lastTime = 0, lastPulses = 0;
float totalLiters = 0;

void IRAM_ATTR onPulse() { pulses++; }

void setup() {
  Serial.begin(115200);
  pinMode(27, INPUT_PULLUP);
  attachInterrupt(27, onPulse, FALLING);
  Wire.begin(21, 22);
  lcd.init(); lcd.backlight();
  lcd.setCursor(0, 0); lcd.print("Water flow meter");
}

void loop() {
  if (millis() - lastTime >= 1000) {
    long p = pulses - lastPulses;
    lastPulses = pulses;
    float lpm = p / 450.0 * 60.0;
    totalLiters += p / 450.0;
    lastTime = millis();
    lcd.setCursor(0, 1);
    lcd.printf("%.1f L/min %.2f L", lpm, totalLiters);
    Serial.printf("flow=%.1f L/min total=%.2f L\\n", lpm, totalLiters);
  }
}`
  },
  {
    id: 'esp32-ina226-battery',
    t: 'پایش باتری با INA226 و هشدار افت',
    icon: '🔋', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotina226',
    desc: 'INA226 ولتاژ، جریان و توان را با دقت ۱۶ بیت می‌سنجد و شنت را جدا دارد. برای پایش باتری لیتیومی و هشدار پیش از خالی شدن و قطع بار.',
    modules: ['ESP32 DevKit V1', 'ماژول INA226', 'رله ۵ ولت', 'نمایشگر OLED 0.96 اینچ'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'INA226', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'INA226', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'INA226', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'INA226', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'OLED', toPin: 'SDA', color: C.i2c }
    ],
    steps: [
      { t: 'شنت و اندازه‌گیری', d: 'سیم‌های IN+ و IN- را بین باتری و بار ببند؛ شنت ۰٫۰۱ اهم انتخاب کن تا افت ولتاژ کم باشد.' },
      { t: 'تنظیم INA226', d: 'با setShuntVoltage() مقدار شنت و با setCurrent() جریان بیشینه را بده. آدرس I2C پیش‌فرض ۰x40 است.' },
      { t: 'خواندن ولتاژ و جریان', d: 'busVoltage و current را بخوان و توان را از حاصل ضرب حساب کن؛ هر ۵۰۰ میلی‌ثانیه یک نمونه بگیر.' },
      { t: 'محاسبه‌ی درصد شارژ', d: 'ولتاژ باتری ۳ سل را به درصد تبدیل کن (۳٫۰ ولت = ۰٪، ۴٫۲ ولت = ۱۰۰٪) و در OLED نشان بده.' },
      { t: 'قطع بار در افت', d: 'اگر ولتاژ زیر ۳٫۲ ولت یا جریان از سقف گذشت، رله را باز کن تا باتری آسیب نبیند.' }
    ],
    code: `// پایش باتری با INA226 — ESP32
#include <Wire.h>
#include <Adafruit_INA226.h>

Adafruit_INA226 ina;
const int RELAY = 26;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  Wire.begin(21, 22);
  if (!ina.begin()) { Serial.println("INA226 not found"); while (1) delay(1000); }
  ina.setShuntResistance(0.01);
  ina.setMaxCurrent(5.0);
}

void loop() {
  float v = ina.getBusVoltage();
  float i = ina.getCurrent();
  float p = v * i;
  float pct = (v - 3.0) / (4.2 - 3.0) * 100.0;
  if (pct < 0) pct = 0; if (pct > 100) pct = 100;
  Serial.printf("V=%.2f I=%.2f A P=%.2f W charge=%.0f%%\\n", v, i, p, pct);
  if (v < 3.2) { digitalWrite(RELAY, LOW); Serial.println("LOW BATTERY — load cut"); }
  delay(500);
}`
  },
  {
    id: 'esp32-sd-datalogger',
    t: 'ثبت‌کننده‌ی داده روی کارت SD با ساعت',
    icon: '🗄️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotsdlog',
    desc: 'دمای DS18B20 هر دقیقه با زمان دقیق RTC در فایل CSV روی کارت SD ذخیره می‌شود. فایل را می‌توان در اکسل باز کرد و نمودار گرفت.',
    modules: ['ESP32 DevKit V1', 'ماژول کارت SD', 'DS18B20', 'ماژول ساعت DS3231'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'SD', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SD', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'SD', toPin: 'CS', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'SD', toPin: 'MOSI', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'SD', toPin: 'MISO', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: C.i2c }
    ],
    steps: [
      { t: 'کارت SD را وصل کن', d: 'ماژول SD با SPI کار می‌کند: CS به GPIO5، SCK به ۱۸، MOSI به ۲۳ و MISO به ۱۹. کارت را با فرمت FAT32 بگذار.' },
      { t: 'دماسنج و ساعت', d: 'DS18B20 را با مقاومت ۴٫۷ کیلواهم به ۳٫۳ ولت وصل کن. DS3231 را با I2C به GPIO21/22 ببر و ساعت را یک‌بار تنظیم کن.' },
      { t: 'ساخت فایل CSV', d: 'در setup فایل log.csv را با سرستون «time,temp» باز کن. اگر فایل نبود بسازش.' },
      { t: 'نوشتن نمونه', d: 'هر ۶۰ ثانیه زمان را از DS3231 بخوان، دما را بگیر و یک خط «2027-01-10 12:00,23.5» به فایل اضافه کن.' },
      { t: 'ایمنی کارت', d: 'پس از هر نوشتن فایل را flush و close کن تا با قطع برق داده از دست نرود. LED را برای هر نوشتن یک بار چشمک بزن.' }
    ],
    code: `// ثبت‌کننده‌ی دما روی SD — ESP32
#include <SPI.h>
#include <SD.h>
#include <Wire.h>
#include <RTClib.h>
#include <OneWire.h>
#include <DallasTemperature.h>

const int SD_CS = 5, ONEWIRE = 4;
OneWire ow(ONEWIRE);
DallasTemperature ds(&ow);
RTC_DS3231 rtc;
unsigned long last = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  ds.begin();
  if (!rtc.begin()) { Serial.println("RTC not found"); }
  if (!SD.begin(SD_CS)) { Serial.println("SD mount failed"); while (1) delay(1000); }
  if (!SD.exists("/log.csv")) {
    File f = SD.open("/log.csv", FILE_WRITE);
    f.println("time,temp"); f.close();
  }
  Serial.println("Logger ready");
}

void loop() {
  if (millis() - last > 60000) {
    last = millis();
    ds.requestTemperatures();
    float t = ds.getTempCByIndex(0);
    DateTime now = rtc.now();
    File f = SD.open("/log.csv", FILE_APPEND);
    if (f) {
      f.printf("%04d-%02d-%02d %02d:%02d,%0.2f\\n", now.year(), now.month(), now.day(), now.hour(), now.minute(), t);
      f.flush(); f.close();
      Serial.printf("logged %.2f C\\n", t);
    }
  }
}`
  },
  {
    id: 'esp32-ir-ac-remote',
    t: 'کنترل کولر گازی با فرستنده‌ی IR',
    icon: '❄️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotirac',
    desc: 'با یک LED مادون قرمز و کتابخانه‌ی IRremote، کد ریموت کولر گازی ضبط و دوباره ارسال می‌شود. ESP32 آن را با صفحه‌ی وب یا زمان‌بندی روشن و خاموش می‌کند.',
    modules: ['ESP32 DevKit V1', 'فرستنده‌ی IR 940 نانومتر', 'ترانزیستور S8050', 'مقاومت ۱۰۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'IRTX', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'IRTX', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'IRTX', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'LED', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'LED فرستنده را وصل کن', d: 'پایه‌ی مثبت LED از طریق مقاومت ۱۰۰ اهم به GPIO27 و پایه‌ی منفی به GND می‌رود؛ برای برد بیشتر، ترانزیستور S8050 را در مسیر بگذار.' },
      { t: 'کد ریموت را ضبط کن', d: 'یک گیرنده‌ی IR به GPIO15 وصل کن و کتابخانه‌ی IRremote را نصب کن. با IRrecv کد دکمه‌های «روشن» و «دما» را ببین و در آرایه‌ای ذخیره کن.' },
      { t: 'بازپخش کد', d: 'با IrSender.sendNEC() یا sendRaw() کد را با همان فرکانس ۳۸ کیلوهرتز بفرست. LED باید سمت کولر و در فاصله‌ی کم باشد.' },
      { t: 'صفحه‌ی وب ساده', d: 'یک سرور وب کوچک با WebServer بالا بیاور: دکمه‌ی روشن/خاموش و دکمه‌ی کم/زیاد کردن دما که کد مربوطه را می‌فرستد.' },
      { t: 'زمان‌بندی', d: 'با ساعت NTP، ساعت خواب و بیداری را بگذار تا کولر خودکار خاموش و روشن شود.' }
    ],
    code: `// کنترل کولر با IR — ESP32
#include <IRremote.hpp>
#include <WiFi.h>
#include <WebServer.h>

const int IR_TX = 27;
WebServer server(80);

// کدهای ضبط‌شده از ریموت اصلی
const uint32_t CODE_ON  = 0x00FF02FD;
const uint32_t CODE_OFF = 0x00FFA25D;

void handleOn()  { IrSender.sendNEC(CODE_ON, 32, 2); server.send(200, "text/plain", "AC ON"); }
void handleOff() { IrSender.sendNEC(CODE_OFF, 32, 2); server.send(200, "text/plain", "AC OFF"); }

void setup() {
  Serial.begin(115200);
  IrSender.begin(IR_TX, true, LED_BUILTIN);
  WiFi.begin("YOUR_WIFI", "YOUR_PASS");
  while (WiFi.status() != WL_CONNECTED) delay(500);
  server.on("/ac/on", handleOn);
  server.on("/ac/off", handleOff);
  server.begin();
  Serial.print("Open http://"); Serial.println(WiFi.localIP());
}

void loop() { server.handleClient(); }`
  },
  {
    id: 'esp32-lidar-scan',
    t: 'اسکن فاصله با سنسور لیزری VL53L0X',
    icon: '📏', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotvl53l0x',
    desc: 'VL53L0X فاصله را با لیزر و مثلث‌بندی تا ۲ متر و با دقت میلی‌متری می‌سنجد. روی یک سروو می‌نشیند و نقشه‌ی فاصله‌ی اطراف را با چند زاویه می‌سازد.',
    modules: ['ESP32 DevKit V1', 'ماژول VL53L0X', 'سروو SG90', 'نمایشگر OLED 0.96 اینچ'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VL53L0X', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'VL53L0X', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VL53L0X', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VL53L0X', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO', toPin: 'SIG', color: C.sig },
      { from: 'ESP32', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: C.warn }
    ],
    steps: [
      { t: 'سنسور را روی سروو ببند', d: 'VL53L0X را روی بازوی سروو SG90 محکم کن و سیم‌ها را طوری بچین که با چرخش کشیده نشوند.' },
      { t: 'I2C و کتابخانه', d: 'با Wire.begin(21, 22) و کتابخانه‌ی Adafruit_VL53L0X، حسگر را در حالت default با رنج بلند راه بینداز.' },
      { t: 'چرخش پله‌ای', d: 'سروو را از ۰ تا ۱۸۰ درجه هر ۱۰ درجه بچرخان و در هر زاویه ۳ نمونه‌ی فاصله بگیر و میانگینش را ذخیره کن.' },
      { t: 'نقشه‌ی اطراف', d: 'فاصله‌ها را در آرایه‌ای بریز و روی OLED به‌صورت نمودار ستونی کوچک نشان بده تا موانع دیده شوند.' },
      { t: 'پردازش و هشدار', d: 'اگر مانعی نزدیک‌تر از ۲۰ سانتی‌متر در مسیر دید باشد، بازر را کوتاه بزن و پیام بده.' }
    ],
    code: `// اسکن فاصله با VL53L0X و سروو — ESP32
#include <Wire.h>
#include <Adafruit_VL53L0X.h>
#include <ESP32Servo.h>

Adafruit_VL53L0X lox;
Servo pan;
const int SERVO_PIN = 13;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!lox.begin()) { Serial.println("VL53L0X not found"); while (1) delay(1000); }
  pan.attach(SERVO_PIN);
  pan.write(90);
}

void loop() {
  for (int a = 0; a <= 180; a += 10) {
    pan.write(a);
    delay(120);
    VL53L0X_RangingMeasurementData_t m;
    lox.rangingTest(&m, false);
    if (m.RangeStatus != 4) Serial.printf("angle=%d dist=%d mm\\n", a, m.RangeMilliMeter);
  }
  pan.write(90);
  delay(1000);
}`
  },
  {
    id: 'esp32-relay-web-schedule',
    t: 'زمان‌بند رله با صفحه‌ی وب و ساعت NTP',
    icon: '⏱️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotrelaysched',
    desc: 'رله‌ی ۵ ولت را با ساعت اینترنتی (NTP) در ساعت‌های دلخواه روشن و خاموش می‌کند: پمپ آب، لامپ یا فن. صفحه‌ی وب کوچک هم وضعیت و زمان‌بندی را نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'رله ۵ ولت', 'LED وضعیت', 'دکمه‌ی دستی'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO0', to: 'BTN', toPin: 'SW', color: C.ok }
    ],
    steps: [
      { t: 'رله را وصل کن', d: 'VCC و GND رله را به ۵ ولت و زمین بده و IN را به GPIO26 ببر. سمت بار را به کنتاکت‌های رله وصل کن و هرگز سیم برق را به برد نزدیک نکن.' },
      { t: 'اتصال و ساعت', d: 'با WiFi و configTime ساعت را از سرور NTP بگیر و در سریال ساعت را چاپ کن تا مطمئن شوی درست تنظیم شده.' },
      { t: 'زمان‌بندی', d: 'ساعت روشن و خاموش را در دو متغیر بگذار (مثلاً ۶:۳۰ و ۱۸:۰۰). در loop ساعت را با آن‌ها مقایسه کن.' },
      { t: 'کنترل دستی', d: 'دکمه‌ی دستی روی GPIO0 با pullup داخلی، رله را تا ۱۰ دقیقه روشن نگه می‌دارد و بعد از آن زمان‌بند برمی‌گردد.' },
      { t: 'صفحه‌ی وب', d: 'با WebServer یک صفحه‌ی ساده بساز که وضعیت رله، ساعت و دکمه‌ی تغییر وضعیت را نشان دهد.' }
    ],
    code: `// زمان‌بند رله با NTP — ESP32
#include <WiFi.h>
#include <WebServer.h>
#include <time.h>

const int RELAY = 26;
WebServer server(80);
bool manual = false;
unsigned long manualUntil = 0;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  pinMode(0, INPUT_PULLUP);
  WiFi.begin("YOUR_WIFI", "YOUR_PASS");
  while (WiFi.status() != WL_CONNECTED) delay(500);
  configTime(3 * 3600, 0, "pool.ntp.org");
  server.on("/", []() {
    struct tm t; getLocalTime(&t);
    char buf[64]; strftime(buf, sizeof(buf), "%H:%M:%S", &t);
    server.send(200, "text/html", String("<h1>") + buf + "</h1>");
  });
  server.begin();
}

void loop() {
  server.handleClient();
  struct tm t; getLocalTime(&t);
  int now = t.tm_hour * 60 + t.tm_min;
  bool on = (now >= 6 * 60 + 30 && now < 18 * 60);
  if (digitalRead(0) == LOW) { manual = true; manualUntil = millis() + 600000; }
  if (manual && millis() < manualUntil) on = true; else manual = false;
  digitalWrite(RELAY, on ? LOW : HIGH);
  delay(500);
}`
  },
  {
    id: 'esp32-temp-humidity-fan',
    t: 'فن هوشمند با دمای DHT22 و PWM',
    icon: '🌀', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotfanpwm',
    desc: 'دمای اتاق را با DHT22 می‌سنجد و سرعت فن را با PWM پله‌ای کم و زیاد می‌کند: زیر ۲۵ درجه خاموش، تا ۳۵ درجه پرشدت. هم آرام‌تر است و هم برق کمتری می‌برد.',
    modules: ['ESP32 DevKit V1', 'سنسور DHT22', 'ماژول ماسفت IRF520', 'فن ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO15', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'MOSFET', toPin: 'SIG', color: C.warn },
      { from: 'ESP32', fromPin: 'GND', to: 'MOSFET', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'VIN', to: 'FAN', toPin: 'VCC', color: C.vcc }
    ],
    steps: [
      { t: 'DHT22 را وصل کن', d: 'VCC به ۳٫۳ ولت، GND به زمین و DATA به GPIO15. مقاومت ۱۰ کیلواهم بین DATA و VCC بگذار تا سیگنال پایدار بماند.' },
      { t: 'کتابخانه‌ی سنسور', d: 'کتابخانه‌ی DHT sensor library را نصب کن و با dht.begin() و readTemperature() هر ۲ ثانیه بخوان.' },
      { t: 'کنترل PWM فن', d: 'با ledcSetup و ledcAttachPin روی GPIO25 فرکانس ۲۵ کیلوهرتز بگذار و چرخه‌ی وظیفه را بین ۰ تا ۲۵۵ تغییر بده.' },
      { t: 'منطق پله‌ای', d: 'زیر ۲۵ درجه صفر، ۲۵ تا ۲۸ بیست درصد، ۲۸ تا ۳۲ پنجاه درصد، بالای ۳۲ صد درصد. برای جلوگیری از نوسان، هیسترزیس ۱ درجه بگذار.' },
      { t: 'نمایش وضعیت', d: 'دما، رطوبت و درصد فن را هر ثانیه در سریال چاپ کن و LED وضعیت را با سرعت فن چشمک بزن.' }
    ],
    code: `// فن هوشمند با DHT22 — ESP32
#include <DHT.h>

#define DHTPIN 15
#define DHTTYPE DHT22
const int FAN = 25;
DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  dht.begin();
  ledcSetup(0, 25000, 8);
  ledcAttachPin(FAN, 0);
  ledcWrite(0, 0);
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { Serial.println("DHT read error"); delay(2000); return; }
  int duty = 0;
  if (t >= 25 && t < 28) duty = 51;
  else if (t >= 28 && t < 32) duty = 128;
  else if (t >= 32) duty = 255;
  ledcWrite(0, duty);
  Serial.printf("T=%.1f C  H=%.1f%%  fan=%d%%\\n", t, h, duty * 100 / 255);
  delay(2000);
}`
  },
  {
    id: 'esp32-433mhz-gateway',
    t: 'گیت‌وی سنسورهای ۴۳۳ مگاهرتز به MQTT',
    icon: '📶', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotrf433gw',
    desc: 'ماژول گیرنده‌ی ۴۳۳ مگاهرتز (XY-MK-5V) داده‌ی سنسورهای ارزان بی‌سیم را می‌گیرد و ESP32 آن را روی MQTT منتشر می‌کند تا در داشبورد خانه دیده شود.',
    modules: ['ESP32 DevKit V1', 'گیرنده‌ی ۴۳۳ مگاهرتز XY-MK-5V', 'آنتن ۱۷ سانتی‌متری', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'RX433', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RX433', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RX433', toPin: 'DATA', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: C.ok }
    ],
    steps: [
      { t: 'آنتن و تغذیه', d: 'به پایه‌ی ANT یک سیم ۱۷ سانتی‌متری بزن (یک‌چهارم طول موج). ماژول را با ۳٫۳ ولت تغذیه کن و نزدیک برد بگذار.' },
      { t: 'کتابخانه‌ی RC Switch', d: 'کتابخانه‌ی rc-switch را نصب کن. rcSwitch.enableReceive(27) گیرنده را روی پایه‌ی ۲۷ راه می‌اندازد.' },
      { t: 'رمزگشایی پیام', d: 'با rcSwitch.getReceivedValue() کد و تعداد بیت را بگیر. هر سنسور یک کد ثابت دارد؛ جدول کد به نام سنسور بساز.' },
      { t: 'اتصال MQTT', d: 'با PubSubClient به بروکر وصل شو و هر پیام را در تاپیک «home/433/<code>» با مقدار دما یا وضعیت منتشر کن.' },
      { t: 'پایداری', d: 'پیام‌های تکراری را با فاصله‌ی زمانی کوتاه نادیده بگیر و در صورت قطع MQTT، خودکار دوباره وصل شو.' }
    ],
    code: `// گیت‌وی ۴۳۳ مگاهرتز به MQTT — ESP32
#include <WiFi.h>
#include <PubSubClient.h>
#include <RCSwitch.h>

RCSwitch rf = RCSwitch();
WiFiClient net;
PubSubClient mqtt(net);
unsigned long lastCode = 0, lastTime = 0;

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);
  rf.enableReceive(27);
  WiFi.begin("YOUR_WIFI", "YOUR_PASS");
  while (WiFi.status() != WL_CONNECTED) delay(500);
  mqtt.setServer("192.168.1.10", 1883);
  mqtt.setCallback([](char* topic, byte* payload, unsigned int len) { Serial.println("cmd"); });
}

void reconnect() {
  while (!mqtt.connected()) {
    if (mqtt.connect("esp32-433gw")) Serial.println("MQTT connected");
    else delay(2000);
  }
}

void loop() {
  if (!mqtt.connected()) reconnect();
  mqtt.loop();
  if (rf.available()) {
    unsigned long code = rf.getReceivedValue();
    if (code && code != lastCode && millis() - lastTime > 500) {
      lastCode = code; lastTime = millis();
      String topic = "home/433/" + String(code);
      mqtt.publish(topic.c_str(), String(rf.getReceivedBitlength()).c_str());
      digitalWrite(2, !digitalRead(2));
      Serial.printf("RX code=%lu bits=%u\\n", code, rf.getReceivedBitlength());
    }
    rf.resetAvailable();
  }
}`
  },
  {
    id: 'esp32-neopixel-matrix-clock',
    t: 'ساعت ماتریسی RGB با NeoPixel',
    icon: '🌈', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotneoclock',
    desc: 'ماتریس ۸×۸ آدرس‌پذیر WS2812 با عددهای بزرگ و رنگی ساعت را نشان می‌دهد. ساعت از NTP می‌آید و رنگ صفحه با ساعت روز عوض می‌شود.',
    modules: ['ESP32 DevKit V1', 'ماتریس ۸×۸ WS2812', 'ماژول ساعت DS3231', 'مقاومت ۳۳۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'MATRIX', toPin: '5V', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MATRIX', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'MATRIX', toPin: 'DIN', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'ماتریس را وصل کن', d: 'DIN را از طریق مقاومت ۳۳۰ اهم به GPIO13 ببر. GND و 5V را جدا بگیر تا جریان LEDها از برد نگذرد.' },
      { t: 'کتابخانه‌ی NeoPixel', d: 'کتابخانه‌ی Adafruit NeoPixel را نصب کن و با Adafruit_NeoPixel strip(64, 13, NEO_GRB + NEO_KHZ800) ماتریس را بساز.' },
      { t: 'فونت عدد', d: 'برای هر رقم ۰ تا ۹ یک نقشه‌ی ۵×۷ بیتی تعریف کن و در ماتریس ۸×۸ دو رقم را کنار هم بکش.' },
      { t: 'ساعت دقیق', d: 'ساعت را از DS3231 یا NTP بخوان و هر دقیقه صفحه را دوباره بکش. برای نمایش ثانیه‌ها می‌توانی یک ستون هم اضافه کنی.' },
      { t: 'رنگ ساعت روز', d: 'رنگ LEDها را بر اساس ساعت عوض کن: شب آبی کم‌نور، صبح سبز و روز نارنجی؛ روشنایی را هم روی ۳۰ درصد نگه دار.' }
    ],
    code: `// ساعت ماتریسی NeoPixel — ESP32
#include <Adafruit_NeoPixel.h>
#include <Wire.h>
#include <RTClib.h>

Adafruit_NeoPixel strip(64, 13, NEO_GRB + NEO_KHZ800);
RTC_DS3231 rtc;

// نقشه‌ی ۵×۷ هر رقم، هر بایت یک ستون
const uint8_t FONT[10][5] = {
  {0x3E, 0x51, 0x49, 0x45, 0x3E}, {0x00, 0x42, 0x7F, 0x40, 0x00},
  {0x42, 0x61, 0x51, 0x49, 0x46}, {0x21, 0x41, 0x45, 0x4B, 0x31},
  {0x18, 0x14, 0x12, 0x7F, 0x10}, {0x27, 0x45, 0x45, 0x45, 0x39},
  {0x3C, 0x4A, 0x49, 0x49, 0x30}, {0x01, 0x71, 0x09, 0x05, 0x03},
  {0x36, 0x49, 0x49, 0x49, 0x36}, {0x06, 0x49, 0x49, 0x29, 0x1E}
};

void drawDigit(int x0, int d, uint32_t col) {
  for (int c = 0; c < 5; c++) for (int r = 0; r < 7; r++) {
    if (FONT[d][c] & (1 << r)) strip.setPixelColor((r) * 8 + x0 + c, col);
  }
}

void showTime(int h, int m) {
  strip.clear();
  uint32_t col = strip.Color(0, 40, 120);
  drawDigit(0, h / 10, col);
  drawDigit(4, h % 10, col);
  drawDigit(9, m / 10, col);
  drawDigit(13, m % 10, col);
  strip.show();
}

void setup() {
  strip.begin(); strip.setBrightness(30); strip.clear(); strip.show();
  Wire.begin(21, 22);
  if (!rtc.begin()) Serial.println("RTC missing");
}

void loop() {
  DateTime now = rtc.now();
  showTime(now.hour(), now.minute());
  delay(1000);
}`
  },
  {
    id: 'esp32-pressure-mat',
    t: 'سنسور حضور تخت با فیلم فشاری',
    icon: '🛏️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotbedmat',
    desc: 'یک فیلم فشاری زیر تشک یا روی صندلی نصب می‌شود و با وزن شخص مقاومتش کم می‌شود. ESP32 با تقسیم مقاومتی حضور را تشخیص می‌دهد و اعلان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'فیلم فشاری FSR 402', 'مقاومت ۱۰ کیلواهم', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'FSR', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'FSR', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'FSR', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: C.ok }
    ],
    steps: [
      { t: 'تقسیم مقاومتی', d: 'FSR را با مقاومت ۱۰ کیلواهم سری کن و سر وسط را به GPIO34 (ورودی آنالوگ) ببر. پایه‌ی ۳۴ فقط ورودی است و pullup داخلی ندارد.' },
      { t: 'کالیبراسیون', d: 'با تخت خالی مقدار analogRead را ثبت کن (حدود ۴۰۹۵) و با وزن کامل هم بخوان؛ آستانه را وسط این دو بگذار.' },
      { t: 'پالایش عدد', d: 'میانگین ۱۰ نمونه‌ی آخر را بگیر تا لرزش عدد کم شود و آستانه‌ی پایدار به دست بیاید.' },
      { t: 'تشخیص حضور', d: 'اگر مقدار زیر آستانه ماند، «حضور» را فعال کن و زمان شروع را ثبت کن؛ با برگشتن به مقدار خالی، مدت حضور را حساب کن.' },
      { t: 'اعلان', d: 'اگر حضور بیش از ۱۰ دقیقه بود، پیام «کسی روی تخت است» را بفرست و LED را روشن کن.' }
    ],
    code: `// سنسور حضور تخت با FSR — ESP32
const int FSR_PIN = 34, LED = 2;
const int THRESHOLD = 2000;   // زیر این عدد = وزن روی سنسور
bool present = false;
unsigned long since = 0;

int readAvg() {
  long s = 0;
  for (int i = 0; i < 10; i++) { s += analogRead(FSR_PIN); delay(5); }
  return s / 10;
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  analogReadResolution(12);
}

void loop() {
  int v = readAvg();
  if (!present && v < THRESHOLD) { present = true; since = millis(); digitalWrite(LED, HIGH); Serial.println("PRESENT"); }
  else if (present && v > THRESHOLD + 200) { present = false; digitalWrite(LED, LOW); Serial.printf("LEFT after %lu s\\n", (millis() - since) / 1000); }
  Serial.printf("raw=%d present=%d\\n", v, present);
  delay(500);
}`
  },
  {
    id: 'esp32-gsm-sms-alarm',
    t: 'هشدار پیامکی با ماژول SIM800L',
    icon: '📱', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۵۵ دقیقه', scene: 'iotsim800',
    desc: 'ماژول SIM800L با کارت SIM پیامک می‌فرستد و در جاهایی که وای‌فای نیست کار می‌کند. با سنسور حرکت، در صورت تشخیص، پیامک هشدار به شماره‌ی مالک می‌رود.',
    modules: ['ESP32 DevKit V1', 'ماژول SIM800L', 'مبدل ۴ به ۳٫۳ ولت', 'سنسور PIR HC-SR501', 'خازن ۱۰۰۰ میکروفاراد'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'SIM800L', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SIM800L', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'SIM800L', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'SIM800L', toPin: 'RX', color: C.ok },
      { from: 'ESP32', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'PIR', toPin: 'OUT', color: C.sig }
    ],
    steps: [
      { t: 'تغذیه‌ی ماژول', d: 'SIM800L در لحظه‌ی ثبت شبکه تا ۲ آمپر می‌کشد؛ یک منبع ۴ ولت ۲ آمپری جدا بده و خازن ۱۰۰۰ میکروفاراد کنارش بگذار.' },
      { t: 'سطح ولتاژ سریال', d: 'پایه‌های TX و RX ماژول ۲٫۸ ولت است؛ با مبدل سطح یا تقسیم مقاومتی به ۳٫۳ ولت وصل کن تا آسیب نبیند.' },
      { t: 'راه‌اندازی با AT', d: 'با AT تست کن، AT+CMGF=1 را برای حالت متنی بفرست و مطمئن شو پاسخ OK می‌آید.' },
      { t: 'ارسال پیامک', d: 'با AT+CMGS="09xxxxxxxxx" سپس متن پیام و در آخر کد ۲۶ (Ctrl+Z) پیامک را بفرست.' },
      { t: 'اتصال به سنسور', d: 'با PIR روی GPIO27 هر حرکت را تشخیص بده و در صورت هشدار پیامک «حرکت در خانه» را بفرست.' }
    ],
    code: `// هشدار پیامکی با SIM800L — ESP32
#include <HardwareSerial.h>

HardwareSerial sim(1);
const int PIR = 27;

void sendSMS(const char* number, const char* text) {
  sim.println("AT+CMGF=1");
  delay(200);
  sim.print("AT+CMGS=\\""); sim.print(number); sim.println("\\"");
  delay(300);
  sim.print(text);
  delay(200);
  sim.write(26);          // Ctrl+Z
  delay(5000);
  Serial.println("SMS sent");
}

void setup() {
  Serial.begin(115200);
  pinMode(PIR, INPUT);
  sim.begin(9600, SERIAL_8N1, 16, 17);
  delay(3000);
  sim.println("AT");
  delay(500);
  sim.println("AT+CMGF=1");
  delay(500);
}

void loop() {
  if (digitalRead(PIR) == HIGH) {
    Serial.println("Motion detected");
    sendSMS("+989120000000", "Motion in home at " + String(millis() / 1000) + " s");
    delay(60000);
  }
  delay(200);
}`
  },
  {
    id: 'esp32-uv-c-lamp-timer',
    t: 'لامپ UV-C ضدعفونی با قفل ایمنی',
    icon: '🦠', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotuvc',
    desc: 'لامپ UV-C با زمان‌بندی دقیق اتاق را ضدعفونی می‌کند و تا وقتی کسی در اتاق است روشن نمی‌شود. قفل ایمنی با سنسور PIR و بازر هشدار از چشم آسیب‌دیده جلوگیری می‌کند.',
    modules: ['ESP32 DevKit V1', 'رله ۵ ولت', 'سنسور PIR HC-SR501', 'بازر ۵ ولت', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'سیم‌کشی ایمنی', d: 'رله را به GPIO26 و PIR را به GPIO27 وصل کن. بازر روی GPIO25 برای هشدار «اتاق را ترک کن» است.' },
      { t: 'قفل حضور', d: 'پیش از هر بار روشن کردن، ۱۰ ثانیه PIR را پایش کن؛ اگر حرکتی بود، لامپ را روشن نکن و پیام بده.' },
      { t: 'شمارش زمان', d: 'زمان ضدعفونی را ۱۵ دقیقه بگذار و در loop ثانیه‌ها را بشمار؛ هر دقیقه باقی‌مانده را در سریال چاپ کن.' },
      { t: 'هشدار پایان', d: '۳۰ ثانیه پیش از پایان، بازر را سه بار بزن تا کسی وارد نشود؛ بعد رله را باز کن.' },
      { t: 'قفل نرم‌افزاری', d: 'اگر در حین کار PIR حرکت دید، فوراً لامپ را خاموش کن و ۲ دقیقه قفل بگذار تا اتاق خالی شود.' }
    ],
    code: `// لامپ UV-C با قفل ایمنی — ESP32
const int RELAY = 26, PIR = 27, BUZZ = 25;
const unsigned long RUN_MS = 15UL * 60UL * 1000UL;

bool busy() {
  for (int i = 0; i < 20; i++) { if (digitalRead(PIR)) return true; delay(500); }
  return false;
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  pinMode(PIR, INPUT); pinMode(BUZZ, OUTPUT);
}

void loop() {
  Serial.println("Safety check — leave the room");
  if (busy()) { Serial.println("Motion detected, UV blocked"); delay(2000); return; }
  digitalWrite(RELAY, LOW);
  unsigned long start = millis();
  while (millis() - start < RUN_MS) {
    if (digitalRead(PIR)) { digitalWrite(RELAY, HIGH); Serial.println("ABORT: motion"); delay(120000); return; }
    if (RUN_MS - (millis() - start) < 30000) { digitalWrite(BUZZ, HIGH); delay(200); digitalWrite(BUZZ, LOW); }
    delay(1000);
  }
  digitalWrite(RELAY, HIGH);
  Serial.println("UV cycle done");
  delay(60000);
}`
  },
  {
    id: 'esp32-solar-tracker',
    t: 'ردیاب خورشیدی دو محوره با LDR',
    icon: '☀️', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۵۵ دقیقه', scene: 'iotsolartrack',
    desc: 'چهار LDR در چهار گوشه‌ی پنل، جهت نور را می‌سنجند و دو سروو پنل را به سمت خورشید می‌چرخانند. تولید پنل تا ۳۰ درصد بیشتر می‌شود.',
    modules: ['ESP32 DevKit V1', 'چهار LDR ۵ میلی‌متری', 'مقاومت ۱۰ کیلواهم ×4', 'دو سروو SG90', 'پنل خورشیدی کوچک'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'LDR', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'LDR', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'LDR', toPin: 'TL', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO35', to: 'LDR', toPin: 'TR', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'LDR', toPin: 'BL', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'LDR', toPin: 'BR', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO1', toPin: 'SIG', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO12', to: 'SERVO2', toPin: 'SIG', color: C.warn }
    ],
    steps: [
      { t: 'چهار LDR را بچین', d: 'دو LDR بالا و پایین و دو LDR چپ و راست پنل را با فاصله‌ی مساوی بگذار تا اختلاف نور جهت را نشان دهد.' },
      { t: 'تقسیم مقاومتی', d: 'هر LDR را با یک مقاومت ۱۰ کیلواهم سری کن و سر وسط را به پایه‌های ۳۴، ۳۵، ۳۲ و ۳۳ ببر؛ هر چهار پایه فقط ورودی آنالوگ هستند.' },
      { t: 'محاسبه‌ی اختلاف', d: 'برای محور افقی اختلاف LDR چپ و راست و برای عمودی اختلاف بالا و پایین را بگیر. اگر اختلاف از ۵۰ بیشتر شد، سروو را یک پله بچرخان.' },
      { t: 'محدوده‌ی سروو', d: 'زاویه‌ها را بین ۱۰ تا ۱۷۰ درجه محدود کن تا سروو به انتهای مکانیکی نکوبد و سیم‌ها نخورد.' },
      { t: 'حالت شب', d: 'اگر مجموع نور همه‌ی LDRها کم بود، پنل را به حالت خواب ببر و سرووها را ثابت نگه دار تا باتری مصرف نشود.' }
    ],
    code: `// ردیاب خورشیدی دو محوره — ESP32
#include <ESP32Servo.h>

Servo pan, tilt;
const int TL = 34, TR = 35, BL = 32, BR = 33;
int panAngle = 90, tiltAngle = 90;

void setup() {
  Serial.begin(115200);
  pan.attach(13); tilt.attach(12);
  pan.write(panAngle); tilt.write(tiltAngle);
  analogReadResolution(12);
}

int light() { return analogRead(TL) + analogRead(TR) + analogRead(BL) + analogRead(BR); }

void loop() {
  if (light() < 500) { Serial.println("night mode"); delay(5000); return; }
  int h = analogRead(TL) - analogRead(TR);   // چپ - راست
  int v = analogRead(TL) - analogRead(BL);   // بالا - پایین
  if (abs(h) > 50) { panAngle += (h > 0 ? 2 : -2); panAngle = constrain(panAngle, 10, 170); pan.write(panAngle); }
  if (abs(v) > 50) { tiltAngle += (v > 0 ? 2 : -2); tiltAngle = constrain(tiltAngle, 10, 170); tilt.write(tiltAngle); }
  Serial.printf("h=%d v=%d pan=%d tilt=%d\\n", h, v, panAngle, tiltAngle);
  delay(50);
}`
  },
  {
    id: 'esp32-gas-leak-valve',
    t: 'شیر قطع گاز هوشمند با سنسور MQ-4',
    icon: '🔥', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotgasmq4',
    desc: 'سنسور MQ-4 متان را می‌سنجد و در صورت نشتی، شیر برقی گاز بسته می‌شود و بازر و پیام هشدار می‌آید. یک دکمه‌ی تأیید هم برای باز کردن دستی شیر است.',
    modules: ['ESP32 DevKit V1', 'سنسور متان MQ-4', 'شیر برقی ۱۲ ولت', 'رله ۵ ولت', 'بازر ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'MQ4', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MQ4', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'MQ4', toPin: 'AOUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO0', to: 'BTN', toPin: 'SW', color: C.ok }
    ],
    steps: [
      { t: 'گرم‌شدن سنسور', d: 'MQ-4 پس از روشن شدن ۲۴ ساعت به گرم‌شدن نیاز دارد؛ تا آن موقع عدد پایه را ثبت کن و آستانه را بعد از گرم شدن تنظیم کن.' },
      { t: 'خواندن آنالوگ', d: 'خروجی AOUT را به GPIO34 ببر و با analogRead بخوان. مقدار تمیز هوا حدود ۱۰۰۰ است و با متان بالا می‌رود.' },
      { t: 'بستن شیر', d: 'رله‌ی ۵ ولت را به شیر برقی ۱۲ ولت وصل کن. در حالت عادی رله وصل است (شیر باز) و با هشدار باز می‌شود.' },
      { t: 'هشدار صوتی و چشمی', d: 'با عبور از آستانه، بازر را روشن کن و LED را چشمک بزن؛ متن هشدار را در سریال هم چاپ کن.' },
      { t: 'باز کردن دستی', d: 'پس از تهویه‌ی اتاق، با نگه داشتن دکمه‌ی GPIO0 به مدت ۳ ثانیه شیر باز می‌شود و هشدار پاک می‌گردد.' }
    ],
    code: `// شیر قطع گاز با MQ-4 — ESP32
const int MQ4 = 34, RELAY = 26, BUZZ = 25, BTN = 0;
const int GAS_LIMIT = 2500;
bool leak = false;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);   // شیر باز
  pinMode(BUZZ, OUTPUT); pinMode(BTN, INPUT_PULLUP);
  analogReadResolution(12);
}

void loop() {
  int v = analogRead(MQ4);
  if (v > GAS_LIMIT && !leak) {
    leak = true;
    digitalWrite(RELAY, LOW);      // شیر بسته
    digitalWrite(BUZZ, HIGH);
    Serial.printf("GAS LEAK %d — valve closed\\n", v);
  }
  if (leak && digitalRead(BTN) == LOW) {
    delay(3000);
    if (digitalRead(BTN) == LOW && analogRead(MQ4) < GAS_LIMIT) {
      leak = false; digitalWrite(RELAY, HIGH); digitalWrite(BUZZ, LOW);
      Serial.println("Valve reopened");
    }
  }
  delay(200);
}`
  },
  {
    id: 'esp32-fingerprint-lock',
    t: 'قفل اثرانگشت با R307 و رله',
    icon: '🫆', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotr307',
    desc: 'ماژول اثرانگشت R307 اثر را با دقت بالا می‌خواند و در حافظه‌ی داخلی ذخیره می‌کند. با اثر مجاز، رله‌ی در باز می‌شود و پیام خوش‌آمد روی OLED می‌آید.',
    modules: ['ESP32 DevKit V1', 'ماژول اثرانگشت R307', 'رله ۵ ولت', 'نمایشگر OLED 0.96 اینچ'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'R307', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'R307', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'R307', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'R307', toPin: 'RX', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c }
    ],
    steps: [
      { t: 'سیم‌کشی سریال', d: 'TX ماژول به GPIO16 و RX آن به GPIO17 وصل می‌شود (سریال ۲). سرعت پیش‌فرض ۵۷۶۰۰ است؛ اگر لازم بود با AT ۰x0E آن را عوض کن.' },
      { t: 'کتابخانه', d: 'کتابخانه‌ی Adafruit Fingerprint را نصب کن و با finger.begin(57600) و finger.verifyPassword() ارتباط را تست کن.' },
      { t: 'ثبت اثر', d: 'در حالت ثبت، دو بار انگشت را روی حسگر بگذار تا اثر ذخیره شود. شماره‌ی اثر (۱ تا ۱۶۲) را در جدول به نام کاربر نسبت بده.' },
      { t: 'تشخیص و باز کردن', d: 'در loop با finger.getImage و finger.fingerSearch اثر را بخوان؛ اگر شناسایی شد، رله را ۳ ثانیه وصل کن.' },
      { t: 'مدیریت خطا', d: 'اگر اثر ناشناس بود یا انگشت خیس بود، پیام مناسب بده و پس از ۵ تلاش ناموفق، دستگاه را ۳۰ ثانیه قفل کن.' }
    ],
    code: `// قفل اثرانگشت R307 — ESP32
#include <Adafruit_Fingerprint.h>
#include <HardwareSerial.h>

HardwareSerial fpSerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&fpSerial);
const int RELAY = 26;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  fpSerial.begin(57600, SERIAL_8N1, 16, 17);
  finger.begin(57600);
  if (finger.verifyPassword()) Serial.println("Fingerprint sensor ready");
  else { Serial.println("Sensor not found"); while (1) delay(1000); }
}

void loop() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) { delay(100); return; }
  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) return;
  p = finger.fingerFastSearch();
  if (p == FINGERPRINT_OK) {
    Serial.printf("Match ID #%d (confidence %d)\\n", finger.fingerID, finger.confidence);
    digitalWrite(RELAY, LOW); delay(3000); digitalWrite(RELAY, HIGH);
  } else {
    Serial.println("Unknown fingerprint");
  }
  delay(1000);
}`
  },
  {
    id: 'esp32-parking-sensor',
    t: 'سنسور پارک با اولتراسونیک و چراغ هشدار',
    icon: '🚗', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotparking',
    desc: 'HC-SR04 فاصله‌ی عقب خودرو را می‌سنجد و با چراغ و بازر هشدار می‌دهد: هرچه نزدیک‌تر، چشمک سریع‌تر. برای پارک در پارکینگ تنگ.',
    modules: ['ESP32 DevKit V1', 'سنسور اولتراسونیک HC-SR04', 'بازر ۵ ولت', 'LED قرمز و سبز'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'HC-SR04', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'HC-SR04', toPin: 'TRIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'HC-SR04', toPin: 'ECHO', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'LED', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'سنسور را نصب کن', d: 'HC-SR04 را در مرکز سپر عقب و رو به دیوار ببند. سطحش باید صاف و بدون مانع باشد.' },
      { t: 'تغذیه و سیم‌کشی', d: 'VCC به ۵ ولت، TRIG به GPIO5 و ECHO به GPIO18. خروجی ECHO پنج ولتی است ولی برای ESP32 معمولاً بی‌خطر است؛ برای اطمینان تقسیم مقاومتی بگذار.' },
      { t: 'اندازه‌گیری فاصله', d: 'با pulseIn مدت پالس را بگیر و فاصله را از رابطه‌ی «مدت ÷ ۵۸» به سانتی‌متر حساب کن.' },
      { t: 'هشدار پله‌ای', d: 'بالای ۱۰۰ سانتی‌متر LED سبز؛ ۵۰ تا ۱۰۰ چشمک آرام؛ زیر ۵۰ بازر با فاصله‌ی کوتاه و زیر ۲۰ بازر پیوسته.' },
      { t: 'پایداری', d: 'میانه‌ی ۵ نمونه‌ی آخر را بگیر تا خطای ناشی از بازتاب‌های نویزی کم شود.' }
    ],
    code: `// سنسور پارک — ESP32
const int TRIG = 5, ECHO = 18, BUZZ = 25, LED = 26;

float distanceCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long dur = pulseIn(ECHO, HIGH, 30000);
  return dur / 58.0;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(BUZZ, OUTPUT); pinMode(LED, OUTPUT);
}

void loop() {
  float d = distanceCm();
  Serial.printf("dist=%.1f cm\\n", d);
  if (d < 20) { digitalWrite(BUZZ, HIGH); digitalWrite(LED, HIGH); }
  else if (d < 50) { digitalWrite(BUZZ, !digitalRead(BUZZ)); digitalWrite(LED, HIGH); }
  else if (d < 100) { digitalWrite(LED, HIGH); digitalWrite(BUZZ, LOW); }
  else { digitalWrite(LED, LOW); digitalWrite(BUZZ, LOW); }
  delay(d < 50 ? 100 : 300);
}`
  }
];
