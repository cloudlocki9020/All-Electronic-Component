// داده‌ی پروژه‌های تازه‌ی اینترنت اشیا — بخش ۷ (پروژه‌های ۱۴۱ تا ۱۶۰)
// موضوع‌های تازه: برق سه‌فاز، آب‌بندی، آسانسور، دام، باغ‌بانی، انبار، پایش صنعتی و خانه‌ی هوشمند

const C = { vcc: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', scl: '#9b5de5', ok: '#34c97a', warn: '#f4a259' };

module.exports = [
  {
    id: 'esp32-pzem004t-energy',
    t: 'کنتور برق تک‌فاز با PZEM-004T',
    icon: '⚡', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotpzem004x',
    desc: 'ماژول PZEM-004T ولتاژ، جریان، توان، انرژی و ضریب توان را با دقت بالا می‌سنجد و روی سریال می‌دهد. برای دیدن مصرف هر وسیله‌ی خانه مناسب است.',
    modules: ['ESP32 DevKit V1', 'ماژول PZEM-004T', 'آداپتور ۵ ولت', 'نمایشگر OLED 0.96 اینچ'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PZEM', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'PZEM', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PZEM', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PZEM', toPin: 'RX', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سیم برق را وصل کن', d: 'سیم فاز از سوراخ L و نول از سوراخ N می‌گذرد و کویل جریان دور یکی از سیم‌ها بسته می‌شود. کار با ۲۲۰ ولت خطرناک است؛ با برق قطع انجام بده.' },
      { t: 'سیم‌کشی سریال', d: 'TX و RX ماژول را به GPIO16 و GPIO17 ببر (سریال ۲). سرعت پیش‌فرض ۹۶۰۰ است.' },
      { t: 'کتابخانه', d: 'کتابخانه‌ی PZEM004Tv30 را نصب کن و با pzem.voltage()، current()، power()، energy() و pf() بخوان.' },
      { t: 'کالیبراسیون', d: 'با یک لامپ ۱۰۰ واتی معلوم، توان را بسنج و اگر اختلاف زیاد بود، جهت کویل جریان را برعکس کن.' },
      { t: 'نمایش و ثبت', d: 'ولتاژ، توان و انرژی را روی OLED بگذار و هر دقیقه در سریال ثبت کن تا مصرف روزانه را بسازی.' }
    ],
    code: `// کنتور برق PZEM-004T — ESP32
#include <Wire.h>
#include <PZEM004Tv30.h>
#include <Adafruit_SSD1306.h>

PZEM004Tv30 pzem(Serial2, 16, 17);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float v = pzem.voltage();
  float i = pzem.current();
  float p = pzem.power();
  float e = pzem.energy();
  float pf = pzem.pf();
  Serial.printf("V=%.1f I=%.2f P=%.0f W E=%.2f kWh PF=%.2f\\n", v, i, p, e, pf);
  oled.clearDisplay();
  oled.setCursor(0, 0); oled.print("V "); oled.print(v, 1); oled.print(" V");
  oled.setCursor(0, 18); oled.print("P "); oled.print(p, 0); oled.print(" W");
  oled.setCursor(0, 36); oled.print("E "); oled.print(e, 2); oled.print(" kWh");
  oled.display();
  delay(2000);
}`
  },
  {
    id: 'esp32-sct013-clamp',
    t: 'آمپرسنج غیرتماسی با ترانس SCT-013',
    icon: '🔌', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotsct013x',
    desc: 'ترانس جریان SCT-013 بدون بریدن سیم، جریان را با القای مغناطیسی می‌سنجد. ESP32 با ADC و محاسبه‌ی RMS جریان را به آمپر تبدیل می‌کند.',
    modules: ['ESP32 DevKit V1', 'ترانس جریان SCT-013-030', 'مقاومت ۳۳ اهم', 'مقاومت ۱۰ کیلواهم ×2', 'خازن ۱۰ میکروفاراد'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SCT013', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SCT013', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SCT013', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'LED', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'مدار بایاس', d: 'دو مقاومت ۱۰ کیلواهم یک تقسیم‌کننده‌ی ۱٫۶۵ ولتی می‌سازند تا سیگنال دوطرفه‌ی ترانس را وسط ببرد. خروجی را به GPIO34 ببر.' },
      { t: 'مقاومت بار', d: 'مقاومت ۳۳ اهم را موازی خروجی ترانس ببند تا جریان به ولتاژ تبدیل شود؛ بدون آن خروجی خیلی کوچک است.' },
      { t: 'نمونه‌گیری سریع', d: 'با analogRead هر ۱ میلی‌ثانیه و در ۱۰۰۰ نمونه، مقدار RMS را از اختلاف با میانگین حساب کن.' },
      { t: 'تبدیل به آمپر', d: 'برای SCT-013-030 هر ۱ ولت حدود ۳۰ آمپر است؛ ضریب تبدیل را با یک بار معلوم تنظیم کن.' },
      { t: 'هشدار مصرف', d: 'اگر جریان از ۱۰ آمپر گذشت، LED را روشن کن و در سریال هشدار «مصرف بالا» بده.' }
    ],
    code: `// آمپرسنج SCT-013 — ESP32
const int CT_PIN = 34, LED = 25;
const float CAL = 30.0;      // آمپر به ازای هر ولت

float readCurrent() {
  long sum = 0;
  for (int i = 0; i < 1000; i++) { sum += analogRead(CT_PIN); delayMicroseconds(1000); }
  float mean = sum / 1000.0;
  float sumsq = 0;
  for (int i = 0; i < 1000; i++) {
    float v = analogRead(CT_PIN) - mean;
    sumsq += v * v;
    delayMicroseconds(1000);
  }
  float rms = sqrt(sumsq / 1000.0);
  float volts = rms * 3.3 / 4095.0;
  return volts * CAL;
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  analogReadResolution(12);
}

void loop() {
  float a = readCurrent();
  Serial.printf("current=%.2f A\\n", a);
  digitalWrite(LED, a > 10.0 ? HIGH : LOW);
  delay(1000);
}`
  },
  {
    id: 'esp32-water-tank-float',
    t: 'سطح مخزن با شناور مغناطیسی و هشدار',
    icon: '🛢️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotfloattankx',
    desc: 'چند شناور مغناطیسی در ارتفاع‌های مختلف مخزن نصب می‌شوند و با ریدسوئیچ سطح آب را پله‌ای نشان می‌دهند: خالی، یک‌چهارم، نصف، سه‌چهارم و پر.',
    modules: ['ESP32 DevKit V1', 'ریدسوئیچ ×4', 'شناور مغناطیسی', 'مقاومت ۱۰ کیلواهم ×4', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'REED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'REED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'REED', toPin: 'S1', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'REED', toPin: 'S2', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'REED', toPin: 'S3', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'REED', toPin: 'S4', color: C.sig }
    ],
    steps: [
      { t: 'شناورها را بچین', d: 'چهار شناور را در ارتفاع ۲۰، ۴۰، ۶۰ و ۸۰ درصد مخزن روی میله بگذار و ریدسوئیچ‌ها را روبه‌روی آن‌ها محکم کن.' },
      { t: 'سیم‌کشی', d: 'هر ریدسوئیچ یک سرش به GND و سر دیگرش با pullup داخلی به پایه‌ی مربوط می‌رود: ۱۴، ۲۷، ۲۶ و ۲۵.' },
      { t: 'خواندن پله‌ای', d: 'با digitalRead هر پایه را بخوان؛ اگر HIGH بود یعنی شناور آن‌جا نیست. تعداد HIGHها درصد را می‌دهد.' },
      { t: 'نمایش درصد', d: 'درصد را از تعداد ریدسوئیچ‌های فعال حساب کن (۰، ۲۵، ۵۰، ۷۵، ۱۰۰) و در سریال بنویس.' },
      { t: 'هشدار خالی', d: 'اگر سطح به ۰ درصد رسید، LED را روشن کن و پیام «مخزن خالی» بده؛ اگر پر شد، پمپ را خاموش کن.' }
    ],
    code: `// سطح مخزن با ریدسوئیچ — ESP32
const int REEDS[4] = {14, 27, 26, 25};
const int LED = 2;

int levelPercent() {
  int on = 0;
  for (int i = 0; i < 4; i++) if (digitalRead(REEDS[i]) == LOW) on++;
  return on * 25;
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  for (int i = 0; i < 4; i++) pinMode(REEDS[i], INPUT_PULLUP);
}

void loop() {
  int p = levelPercent();
  Serial.printf("level=%d%%\\n", p);
  if (p == 0) { digitalWrite(LED, HIGH); Serial.println("TANK EMPTY"); }
  else digitalWrite(LED, LOW);
  if (p == 100) Serial.println("TANK FULL — stop pump");
  delay(1000);
}`
  },
  {
    id: 'esp32-rfid-gate-counter',
    t: 'شمارشگر تردد درب با RFID و نمایشگر',
    icon: '🚪', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotrfidcountx',
    desc: 'هر نفر با کارت RFID وارد یا خارج می‌شود؛ ESP32 تعداد افراد داخل اتاق را می‌شمارد و روی نمایشگر نشان می‌دهد. برای کلاس، کتابخانه یا اتاق سرور.',
    modules: ['ESP32 DevKit V1', 'ماژول RFID RC522', 'نمایشگر LCD 16x2 I2C', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'RC522', toPin: 'MOSI', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'RC522', toPin: 'MISO', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: C.i2c }
    ],
    steps: [
      { t: 'RC522 را وصل کن', d: 'RC522 فقط ۳٫۳ ولت است: SDA به GPIO5، SCK به ۱۸، MOSI به ۲۳ و MISO به ۱۹.' },
      { t: 'کارت هر نفر', d: 'برای هر نفر یک کارت با UID یکتا بساز و در جدول ذخیره کن تا بدانی چه کسی وارد شد.' },
      { t: 'جهت تردد', d: 'دو خواننده بگذار (ورود و خروج) یا یک دکمه‌ی جهت؛ هر بار که کارت خوانده شد، شمارنده را یک واحد کم یا زیاد کن.' },
      { t: 'نمایش تعداد', d: 'تعداد افراد داخل را روی LCD بنویس و با هر تردد به‌روزش کن.' },
      { t: 'ثبت لاگ', d: 'هر تردد را با زمان و UID در حافظه ثبت کن تا در پایان روز گزارش بگیری.' }
    ],
    code: `// شمارشگر تردد RFID — ESP32
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

MFRC522 rfid(5, 22);
LiquidCrystal_I2C lcd(0x27, 16, 2);
int inside = 0;
unsigned long lastCard = 0;

void show() {
  lcd.setCursor(0, 0); lcd.print("Inside: ");
  lcd.print(inside); lcd.print("   ");
  lcd.setCursor(0, 1); lcd.print("RFID gate counter");
}

void setup() {
  Serial.begin(115200);
  SPI.begin(18, 19, 23, 5);
  rfid.PCD_Init();
  Wire.begin(21, 22);
  lcd.init(); lcd.backlight();
  show();
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  if (millis() - lastCard < 1500) return;
  lastCard = millis();
  String uid = "";
  for (byte i = 0; i < rfid.uid.size; i++) { uid += String(rfid.uid.uidByte[i] < 0x10 ? "0" : ""); uid += String(rfid.uid.uidByte[i], HEX); }
  inside++;
  Serial.printf("UID %s → inside=%d\\n", uid.c_str(), inside);
  show();
  rfid.PICC_HaltA();
}`
  },
  {
    id: 'esp32-door-magnet-sensor',
    t: 'سنسور باز شدن درب با ریدسوئیچ و پیام',
    icon: '🚨', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotdoorsensorx',
    desc: 'یک ریدسوئیچ روی چارچوب درب و یک آهنربا روی لنگه نصب می‌شود. اگر درب بیش از حد باز بماند، ESP32 پیام هشدار می‌فرستد.',
    modules: ['ESP32 DevKit V1', 'ریدسوئیچ درب', 'مقاومت ۱۰ کیلواهم', 'بازر کوچک', 'باتری ۳٫۷ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'REED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'REED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'REED', toPin: 'SIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'نصب مغناطیسی', d: 'ریدسوئیچ را روی چارچوب و آهنربا را روبه‌رویش روی لنگه بگذار؛ فاصله‌ی بسته باید کمتر از ۱ سانتی‌متر باشد.' },
      { t: 'سیم‌کشی', d: 'یک سر ریدسوئیچ به GND و سر دیگر با pullup داخلی به GPIO27. با بسته بودن درب، پایه LOW می‌شود.' },
      { t: 'پایش حالت', d: 'در loop وضعیت درب را بخوان؛ اگر HIGH شد، زمان باز شدن را ثبت کن.' },
      { t: 'هشدار تأخیری', d: 'اگر درب بیش از ۶۰ ثانیه باز ماند، بازر را کوتاه بزن و پیام «درب باز مانده» بده.' },
      { t: 'ذخیره‌ی رویداد', d: 'هر باز و بسته شدن را با زمان در سریال یا حافظه ثبت کن تا سابقه‌ی درب داشته باشی.' }
    ],
    code: `// سنسور درب با ریدسوئیچ — ESP32
const int REED = 27, BUZZ = 25;
unsigned long openedAt = 0;
bool open = false;

void setup() {
  Serial.begin(115200);
  pinMode(REED, INPUT_PULLUP);
  pinMode(BUZZ, OUTPUT);
}

void loop() {
  bool now = digitalRead(REED) == HIGH;   // HIGH = درب باز
  if (now && !open) { open = true; openedAt = millis(); Serial.println("DOOR OPEN"); }
  if (!now && open) { open = false; Serial.printf("DOOR CLOSED after %lu s\\n", (millis() - openedAt) / 1000); }
  if (open && millis() - openedAt > 60000) {
    digitalWrite(BUZZ, HIGH); delay(300); digitalWrite(BUZZ, LOW);
    Serial.println("WARNING: door open too long");
    openedAt = millis();
  }
  delay(200);
}`
  },
  {
    id: 'esp32-rain-barrel-pump',
    t: 'پمپ مخزن باران با کنترل سطح و بارش',
    icon: '🌧️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotrainpumpx',
    desc: 'با سنسور بارش و سطح‌سنج اولتراسونیک، مخزن باران مدیریت می‌شود: در بارش شیر جمع‌آوری باز است و در آبیاری پمپ با سطح مناسب روشن می‌شود.',
    modules: ['ESP32 DevKit V1', 'سنسور بارش', 'HC-SR04', 'رله ۵ ولت', 'پمپ ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RAIN', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RAIN', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'RAIN', toPin: 'AOUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'HC-SR04', toPin: 'TRIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'HC-SR04', toPin: 'ECHO', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'سنسور بارش', d: 'صفحه‌ی سنسور بارش را در فضای باز و کمی شیب‌دار بگذار تا آب رویش بماند. خروجی آنالوگ را به GPIO34 ببر.' },
      { t: 'سطح مخزن', d: 'HC-SR04 را بالای مخزن نصب کن و فاصله تا سطح آب را بسنج؛ ارتفاع مخزن منهای فاصله = ارتفاع آب.' },
      { t: 'منطق پر شدن', d: 'اگر بارش تشخیص داده شد و مخزن پر نبود، شیر جمع‌آوری را باز کن؛ اگر پر شد، شیر را ببند.' },
      { t: 'منطق آبیاری', d: 'اگر رطوبت خاک کم و سطح مخزن بالای ۲۰ درصد بود، پمپ را روشن کن؛ در سطح زیر ۱۰ درصد پمپ را قطع کن.' },
      { t: 'حفاظت خشک', d: 'اگر پمپ روشن است و جریان مصرفی‌اش صفر بود، یعنی مخزن خالی است؛ فوراً پمپ را خاموش کن.' }
    ],
    code: `// پمپ مخزن باران — ESP32
const int RAIN = 34, TRIG = 5, ECHO = 18, RELAY = 26;
const float TANK_CM = 100.0;

float waterLevel() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  unsigned long d = pulseIn(ECHO, HIGH, 30000) / 58.0;
  float cm = TANK_CM - d;
  if (cm < 0) cm = 0;
  return cm / TANK_CM * 100.0;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  analogReadResolution(12);
}

void loop() {
  int rain = analogRead(RAIN);
  float lvl = waterLevel();
  Serial.printf("rain=%d level=%.0f%%\\n", rain, lvl);
  if (rain > 2000 && lvl < 95) { digitalWrite(RELAY, LOW); Serial.println("collecting rain"); }
  else if (lvl >= 95) { digitalWrite(RELAY, HIGH); Serial.println("tank full — valve closed"); }
  delay(2000);
}`
  },
  {
    id: 'esp32-irrigation-scheduler',
    t: 'برنامه‌ریز آبیاری چند ناحیه‌ای',
    icon: '🚿', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotirrigschedx',
    desc: 'چهار شیر برقی را با زمان‌بندی جداگانه روشن می‌کند: هر ناحیه مدت و ساعت خودش را دارد. نمایشگر وضعیت هر ناحیه را نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'چهار رله ۵ ولت', 'چهار شیر برقی ۱۲ ولت', 'نمایشگر LCD 16x2 I2C'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN1', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RELAY', toPin: 'IN2', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'RELAY', toPin: 'IN3', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO12', to: 'RELAY', toPin: 'IN4', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: C.i2c }
    ],
    steps: [
      { t: 'چهار رله', d: 'هر رله را به یک پایه وصل کن: ۲۶، ۲۷، ۱۴ و ۱۲. هر شیر برقی ۱۲ ولت را به کنتاکت رله‌ی خودش ببند.' },
      { t: 'ساعت دقیق', d: 'با NTP ساعت را بگیر و در سریال چاپ کن. برای هر ناحیه ساعت شروع و مدت را در آرایه بگذار.' },
      { t: 'شروع ناحیه', d: 'در loop ساعت را با ساعت شروع هر ناحیه مقایسه کن؛ اگر برابر شد و نوبت آن ناحیه بود، رله را باز کن.' },
      { t: 'پایان ناحیه', d: 'مدت را بشمار و پس از پایان، رله را ببند و ناحیه‌ی بعدی را نوبت بده تا فشار آب کم نشود.' },
      { t: 'نمایش و دستی', d: 'روی LCD ناحیه‌ی فعال و زمان باقی‌مانده را بنویس. یک دکمه هم برای روشن کردن دستی ناحیه‌ی ۱ بگذار.' }
    ],
    code: `// برنامه‌ریز آبیاری چهار ناحیه — ESP32
#include <WiFi.h>
#include <WebServer.h>
#include <time.h>

const int RELAYS[4] = {26, 27, 14, 12};
const int START_MIN[4] = {6 * 60 + 0, 6 * 60 + 20, 6 * 60 + 40, 18 * 60 + 0};
const int DURATION[4] = {10, 8, 6, 12};   // دقیقه
WebServer server(80);

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < 4; i++) { pinMode(RELAYS[i], OUTPUT); digitalWrite(RELAYS[i], HIGH); }
  WiFi.begin("YOUR_WIFI", "YOUR_PASS");
  while (WiFi.status() != WL_CONNECTED) delay(500);
  configTime(3 * 3600, 0, "pool.ntp.org");
  server.begin();
}

void loop() {
  server.handleClient();
  struct tm t; getLocalTime(&t);
  int now = t.tm_hour * 60 + t.tm_min;
  for (int i = 0; i < 4; i++) {
    bool on = now >= START_MIN[i] && now < START_MIN[i] + DURATION[i];
    digitalWrite(RELAYS[i], on ? LOW : HIGH);
    if (on) Serial.printf("zone %d ON\\n", i + 1);
  }
  delay(1000);
}`
  },
  {
    id: 'esp32-greenhouse-vent',
    t: 'دریچه‌ی گلخانه با دمای زیاد و سروو',
    icon: '🌡️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotgreenhousex',
    desc: 'اگر دمای گلخانه از حد گذشت، سروو دریچه‌ی تهویه را باز می‌کند؛ با خنک شدن، دریچه را می‌بندد. جلوی گرمازدگی گیاه جلوگیری می‌کند.',
    modules: ['ESP32 DevKit V1', 'سنسور DHT22', 'سروو SG90', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO15', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO', toPin: 'SIG', color: C.warn },
      { from: 'ESP32', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: C.warn }
    ],
    steps: [
      { t: 'سنسور دما', d: 'DHT22 را با مقاومت ۱۰ کیلواهم روی DATA به GPIO15 وصل کن. بهتر است سنسور در سایه و جریان هوا باشد.' },
      { t: 'سروو دریچه', d: 'بازوی سروو را به لنگه‌ی دریچه وصل کن. زاویه‌ی ۰ بسته و ۹۰ کاملاً باز است.' },
      { t: 'منطق باز شدن', d: 'اگر دما از ۲۸ درجه گذشت، سروو را به تدریج باز کن؛ اگر زیر ۲۶ درجه رفت، ببند.' },
      { t: 'ضد نوسان', d: 'بین تغییرها ۵ ثانیه فاصله بگذار و تغییر را پله‌ای بکن تا سروو نکوبد.' },
      { t: 'هشدار', d: 'اگر دما از ۳۵ درجه گذشت، LED را روشن کن و پیام «گلخانه خیلی گرم» بده.' }
    ],
    code: `// دریچه‌ی گلخانه — ESP32
#include <DHT.h>
#include <ESP32Servo.h>

#define DHTPIN 15
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);
Servo vent;
int angle = 0;
const int LED = 2;

void setup() {
  Serial.begin(115200);
  dht.begin();
  vent.attach(13);
  vent.write(0);
  pinMode(LED, OUTPUT);
}

void loop() {
  float t = dht.readTemperature();
  if (isnan(t)) { delay(2000); return; }
  int target = 0;
  if (t >= 28 && t < 31) target = 45;
  else if (t >= 31) target = 90;
  else if (t >= 26 && t < 28) target = 20;
  if (target != angle) {
    angle += (target > angle) ? 5 : -5;
    vent.write(angle);
    Serial.printf("temp=%.1f angle=%d\\n", t, angle);
    delay(200);
  }
  digitalWrite(LED, t > 35 ? HIGH : LOW);
  delay(1000);
}`
  },
  {
    id: 'esp32-co2-window-opener',
    t: 'بازکننده‌ی خودکار پنجره با CO2',
    icon: '🪟', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotco2windowx',
    desc: 'سنسور MH-Z19 دی‌اکسید کربن را می‌سنجد؛ وقتی هوا سنگین شد (بیش از ۱۰۰۰ ppm) محرک خطی پنجره را باز می‌کند تا تهویه شود.',
    modules: ['ESP32 DevKit V1', 'سنسور CO2 MH-Z19', 'محرک خطی ۱۲ ولت', 'رله ۵ ولت', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'MHZ19', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MHZ19', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'MHZ19', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'MHZ19', toPin: 'RX', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'سنسور CO2', d: 'MH-Z19 را با ۵ ولت تغذیه کن و TX/RX را به GPIO16/17 ببر. سنسور حدود ۳ دقیقه گرم می‌شود.' },
      { t: 'خواندن ppm', d: 'با کتابخانه‌ی MHZ19، مقدار CO2 را بخوان و در سریال چاپ کن. مقدار هوای باز حدود ۴۰۰ تا ۵۰۰ ppm است.' },
      { t: 'آستانه‌ها', d: 'اگر CO2 از ۱۰۰۰ ppm گذشت، پنجره را باز کن؛ اگر به زیر ۷۰۰ ppm رسید، ببند.' },
      { t: 'حرکت محرک', d: 'با رله، محرک خطی را برای ۱۰ ثانیه روشن کن؛ زمان کافی برای باز شدن کامل پنجره.' },
      { t: 'حالت ایمنی', d: 'در هوای بارانی یا سرد (اگر دما کمتر از ۱۰ درجه بود)، پنجره را باز نکن و LED را چشمک بزن.' }
    ],
    code: `// بازکننده‌ی پنجره با CO2 — ESP32
#include <MHZ19.h>
#include <HardwareSerial.h>

MHZ19 mhz;
HardwareSerial mhzSerial(2);
const int RELAY = 26, LED = 2;
bool windowOpen = false;

void setup() {
  Serial.begin(115200);
  mhzSerial.begin(9600, SERIAL_8N1, 16, 17);
  mhz.begin(mhzSerial);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  pinMode(LED, OUTPUT);
  delay(3000);
}

void moveWindow() {
  digitalWrite(RELAY, LOW); delay(10000); digitalWrite(RELAY, HIGH);
}

void loop() {
  int co2 = mhz.getCO2();
  Serial.printf("CO2=%d ppm\\n", co2);
  if (!windowOpen && co2 > 1000) { moveWindow(); windowOpen = true; Serial.println("window OPEN"); }
  else if (windowOpen && co2 < 700) { moveWindow(); windowOpen = false; Serial.println("window CLOSED"); }
  digitalWrite(LED, co2 > 1000 ? HIGH : LOW);
  delay(5000);
}`
  },
  {
    id: 'esp32-hive-scale',
    t: 'ترازوی کندوی عسل با HX711 و لاگ روزانه',
    icon: '🐝', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iothivescalex',
    desc: 'چهار لودسل زیر کندو، وزن کل را با HX711 می‌سنجند. ESP32 وزن را هر ساعت ثبت می‌کند تا کندو پر می‌شود و زمان برداشت معلوم شود.',
    modules: ['ESP32 DevKit V1', 'چهار لودسل ۵۰ کیلوگرم', 'ماژول HX711', 'باتری ۶ ولت', 'ماژول شارژ خورشیدی'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'HX711', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'HX711', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'HX711', toPin: 'DT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'HX711', toPin: 'SCK', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: C.ok }
    ],
    steps: [
      { t: 'چهار لودسل', d: 'هر لودسل را در یک گوشه‌ی زیر کندو بگذار و سیم‌هایشان را به ورودی‌های A و B ماژول HX711 وصل کن (پل وتستون).' },
      { t: 'سیم‌کشی', d: 'DT را به GPIO21 و SCK را به GPIO22 ببر. HX711 با ۳٫۳ ولت کار می‌کند.' },
      { t: 'کالیبراسیون', d: 'با وزنه‌ی معلوم (مثلاً ۱۰ کیلوگرم) ضریب کالیبراسیون را حساب کن و در کد بگذار.' },
      { t: 'خواندن وزن', d: 'با get_units() وزن را بخوان؛ میانگین ۵ نمونه بگیر تا لرزش و باد اثر نکند.' },
      { t: 'لاگ و هشدار', d: 'هر ساعت وزن را در سریال ثبت کن و اگر وزن ناگهان ۵ کیلو کم شد، پیام «احتمال دست‌خوردگی» بده.' }
    ],
    code: `// ترازوی کندوی عسل — ESP32
#include "HX711.h"

HX711 scale;
const int DT = 21, SCK = 22;
float lastWeight = 0;

void setup() {
  Serial.begin(115200);
  scale.begin(DT, SCK);
  scale.set_scale(2280.f);     // ضریب کالیبراسیون
  scale.tare();
  Serial.println("Hive scale ready");
}

void loop() {
  float w = scale.get_units(5);
  Serial.printf("weight=%.2f kg\\n", w);
  if (lastWeight > 0 && lastWeight - w > 5.0) Serial.println("ALERT: sudden drop — possible theft");
  lastWeight = w;
  delay(3600000);             // هر ساعت
}`
  },
  {
    id: 'esp32-animal-trap-camera',
    t: 'دوربین دام با تشخیص حرکت و ارسال عکس',
    icon: '📷', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۵۵ دقیقه', scene: 'iotcamtrapx',
    desc: 'سنسور PIR حرکت را تشخیص می‌دهد و ESP32-CAM عکس می‌گیرد و در تلگرام می‌فرستد. مناسب پایش باغ، انبار و حیات‌وحش.',
    modules: ['ESP32-CAM (AI-Thinker)', 'سنسور PIR HC-SR501', 'آداپتور ۵ ولت ۲ آمپر', 'کارت SD'],
    wires: [
      { from: 'ESP32-CAM', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32-CAM', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'ESP32-CAM', fromPin: 'GPIO12', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'ESP32-CAM', fromPin: '5V', to: 'SD', toPin: 'VCC', color: C.vcc }
    ],
    steps: [
      { t: 'تغذیه‌ی کافی', d: 'ESP32-CAM در لحظه‌ی عکس تا ۳۰۰ میلی‌آمپر می‌کشد؛ آداپتور ۵ ولت ۲ آمپر بگذار و خازن ۴۷۰ میکروفاراد کنارش.' },
      { t: 'سیم‌کشی PIR', d: 'خروجی PIR را به GPIO12 ببر (پایه‌ای که در حالت دوربین آزاد است). PIR با ۵ ولت کار می‌کند.' },
      { t: 'راه‌اندازی دوربین', d: 'با camera_config_t پیکربندی کن و با esp_camera_init() دوربین را راه بینداز. کیفیت را روی JPEG و اندازه‌ی VGA بگذار.' },
      { t: 'گرفتن عکس', d: 'وقتی PIR حرکت دید، با esp_camera_fb_get() فریم را بگیر و در حافظه یا کارت SD ذخیره کن.' },
      { t: 'ارسال به تلگرام', d: 'با WiFiClientSecure و Bot API عکس را به چت تلگرام بفرست. برای جلوگیری از ارسال پشت‌سرهم، ۳۰ ثانیه فاصله بگذار.' }
    ],
    code: `// دوربین دام — ESP32-CAM
#include "esp_camera.h"
#include <WiFi.h>
#include <WiFiClientSecure.h>

const int PIR = 12;
const char* BOT_TOKEN = "YOUR_BOT_TOKEN";
const char* CHAT_ID = "YOUR_CHAT_ID";
unsigned long lastShot = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIR, INPUT);
  camera_config_t cfg = {};
  cfg.ledc_channel = LEDC_CHANNEL_0; cfg.ledc_timer = LEDC_TIMER_0;
  cfg.pin_d0 = 5; cfg.pin_d1 = 18; cfg.pin_d2 = 19; cfg.pin_d3 = 21;
  cfg.pin_d4 = 36; cfg.pin_d5 = 39; cfg.pin_d6 = 34; cfg.pin_d7 = 35;
  cfg.pin_xclk = 0; cfg.pin_pclk = 22; cfg.pin_vsync = 25; cfg.pin_href = 23;
  cfg.pin_sscb_sda = 26; cfg.pin_sscb_scl = 27; cfg.pin_pwdn = 32; cfg.pin_reset = -1;
  cfg.xclk_freq_hz = 20000000; cfg.pixel_format = PIXFORMAT_JPEG;
  cfg.frame_size = FRAMESIZE_VGA; cfg.jpeg_quality = 12; cfg.fb_count = 1;
  esp_camera_init(&cfg);
  WiFi.begin("YOUR_WIFI", "YOUR_PASS");
  while (WiFi.status() != WL_CONNECTED) delay(500);
}

void loop() {
  if (digitalRead(PIR) == HIGH && millis() - lastShot > 30000) {
    lastShot = millis();
    camera_fb_t* fb = esp_camera_fb_get();
    if (fb) {
      Serial.printf("captured %u bytes\\n", fb->len);
      esp_camera_fb_return(fb);
    }
  }
  delay(200);
}`
  },
  {
    id: 'esp32-servo-gate-parking',
    t: 'راهبند پارکینگ با سروو و کارت',
    icon: '🅿️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotgatebarrierx',
    desc: 'راهبند پارکینگ با سروو باز و بسته می‌شود. با کارت مجاز یا دکمه‌ی داخل، میله بالا می‌رود و پس از عبور خودرو خودکار پایین می‌آید.',
    modules: ['ESP32 DevKit V1', 'سروو MG996R', 'ماژول RFID RC522', 'سنسور اولتراسونیک', 'LED قرمز/سبز'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO', toPin: 'SIG', color: C.warn },
      { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: C.vcc },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: C.scl }
    ],
    steps: [
      { t: 'سروو راهبند', d: 'سروو MG996R را به GPIO13 وصل کن. میله را در زاویه‌ی ۰ بسته و ۹۰ باز بگذار و محدوده را تست کن.' },
      { t: 'خواننده‌ی کارت', d: 'RC522 را با SPI وصل کن: SDA به ۵، SCK به ۱۸، MOSI به ۲۳ و MISO به ۱۹. کارت‌های مجاز را در آرایه بگذار.' },
      { t: 'باز کردن میله', d: 'با کارت مجاز، سروو را به ۹۰ ببر و LED سبز را روشن کن؛ ۵ ثانیه صبر کن.' },
      { t: 'سنسور عبور', d: 'HC-SR04 زیر میله فاصله‌ی خودرو را می‌سنجد؛ وقتی خودرو رد شد، میله را ببند تا به آن نخورد.' },
      { t: 'قفل ایمنی', d: 'اگر خودرو زیر میله بود، میله را نبند و بازر را بزن؛ فقط پس از خالی شدن مسیر ببند.' }
    ],
    code: `// راهبند پارکینگ — ESP32
#include <SPI.h>
#include <MFRC522.h>
#include <ESP32Servo.h>

MFRC522 rfid(5, 22);
Servo barrier;
const int LED_G = 26, LED_R = 27, TRIG = 12, ECHO = 14;
const char* ALLOWED[] = {"A1B2C3D4"};
bool open = false;

float distance() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  return pulseIn(ECHO, HIGH, 30000) / 58.0;
}

void setup() {
  Serial.begin(115200);
  SPI.begin(18, 19, 23, 5);
  rfid.PCD_Init();
  barrier.attach(13); barrier.write(0);
  pinMode(LED_G, OUTPUT); pinMode(LED_R, OUTPUT);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  digitalWrite(LED_R, HIGH);
}

void loop() {
  if (!open && rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {
    String uid = "";
    for (byte i = 0; i < rfid.uid.size; i++) { uid += String(rfid.uid.uidByte[i] < 0x10 ? "0" : ""); uid += String(rfid.uid.uidByte[i], HEX); }
    for (auto a : ALLOWED) if (uid.equalsIgnoreCase(a)) {
      open = true; barrier.write(90);
      digitalWrite(LED_G, HIGH); digitalWrite(LED_R, LOW);
      Serial.println("Gate OPEN");
    }
    rfid.PICC_HaltA();
  }
  if (open && distance() > 50) {
    delay(2000); barrier.write(0); open = false;
    digitalWrite(LED_G, LOW); digitalWrite(LED_R, HIGH);
    Serial.println("Gate CLOSED");
  }
  delay(200);
}`
  },
  {
    id: 'esp32-air-quality-pm',
    t: 'سنجش گردوغبار PM2.5 با PMS5003',
    icon: '🌫️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotpms5003x',
    desc: 'سنسور لیزری PMS5003 ذرات معلق PM1.0، PM2.5 و PM10 را می‌شمارد. عدد کیفیت هوا روی نمایشگر می‌آید و در سریال ثبت می‌شود.',
    modules: ['ESP32 DevKit V1', 'سنسور PMS5003', 'نمایشگر OLED 0.96 اینچ', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PMS5003', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'PMS5003', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PMS5003', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PMS5003', toPin: 'RX', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سیم‌کشی', d: 'PMS5003 با ۵ ولت کار می‌کند: VCC به ۵ ولت، GND به زمین و TX/RX به GPIO16/17.' },
      { t: 'کتابخانه', d: 'کتابخانه‌ی PMSx003 یا Adafruit PM25AQI را نصب کن. سرعت سریال ۹۶۰۰ است.' },
      { t: 'خواندن ذرات', d: 'هر ثانیه فریم داده را بخوان: PM1.0، PM2.5 و PM10. اگر خواندن خطا داد، سنسور را دوباره راه‌اندازی کن.' },
      { t: 'نقشه‌ی کیفیت', d: 'زیر ۱۲ عالی، ۱۲ تا ۳۵ خوب، ۳۵ تا ۵۵ متوسط و بالای ۵۵ ناسالم. رنگ را روی OLED عوض کن.' },
      { t: 'هشدار', d: 'اگر PM2.5 از ۵۵ گذشت، LED را روشن کن و پیام «هوا آلوده است» بده.' }
    ],
    code: `// سنجش گردوغبار PMS5003 — ESP32
#include <HardwareSerial.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

HardwareSerial pmsSerial(2);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int LED = 2;

bool readPM(uint16_t* pm25) {
  uint8_t buf[32];
  if (!pmsSerial.available()) return false;
  if (pmsSerial.read() != 0x42) return false;
  buf[0] = 0x42;
  for (int i = 1; i < 32; i++) buf[i] = pmsSerial.read();
  if (buf[1] != 0x4D) return false;
  *pm25 = (buf[12] << 8) | buf[13];
  return true;
}

void setup() {
  Serial.begin(115200);
  pmsSerial.begin(9600, SERIAL_8N1, 16, 17);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  pinMode(LED, OUTPUT);
}

void loop() {
  uint16_t pm25 = 0;
  if (readPM(&pm25)) {
    Serial.printf("PM2.5=%u ug/m3\\n", pm25);
    oled.clearDisplay();
    oled.setCursor(0, 0); oled.print("PM2.5 ");
    oled.print(pm25); oled.print(" ug/m3");
    oled.setCursor(0, 20);
    oled.print(pm25 < 12 ? "EXCELLENT" : pm25 < 35 ? "GOOD" : pm25 < 55 ? "MODERATE" : "UNHEALTHY");
    oled.display();
    digitalWrite(LED, pm25 > 55 ? HIGH : LOW);
  }
  delay(1000);
}`
  },
  {
    id: 'esp32-noise-monitor',
    t: 'پایش آلودگی صوتی با میکروفن و dB',
    icon: '🔊', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotnoisemonx',
    desc: 'ماژول میکروفن MAX4466 صدای محیط را به ولتاژ تبدیل می‌کند. ESP32 با محاسبه‌ی RMS و لگاریتم، سطح صدا را به دسی‌بل تخمینی نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'ماژول میکروفن MAX4466', 'نمایشگر OLED 0.96 اینچ', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MIC', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MIC', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'MIC', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'میکروفن را وصل کن', d: 'VCC به ۳٫۳ ولت، GND به زمین و OUT به GPIO34. گین ماژول را با پتانسیومتر در حد وسط بگذار.' },
      { t: 'نمونه‌گیری', d: 'در ۱۰۰۰ نمونه‌ی سریع مقدار RMS را حساب کن. میانگین را برای حذف بایاس کم کن.' },
      { t: 'تبدیل به دسی‌بل', d: 'dB = 20 × log10(rms) + ثابت کالیبراسیون. ثابت را با یک صدای معلوم (مثلاً سشوار) تنظیم کن.' },
      { t: 'میانگین متحرک', d: 'میانگین ۵ ثانیه‌ای بگیر تا صدای کوتاه (درب، سرفه) سطح را نپرد.' },
      { t: 'هشدار و نمایش', d: 'سطح را روی OLED با نوار بنویس و اگر بالای ۸۰ dB بود، LED قرمز را روشن کن.' }
    ],
    code: `// پایش صدای محیط — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int MIC = 34, LED = 2;
const float CAL = 17.0;     // ثابت کالیبراسیون

float readDb() {
  long sum = 0;
  for (int i = 0; i < 1000; i++) { sum += analogRead(MIC); }
  float mean = sum / 1000.0;
  float sumsq = 0;
  for (int i = 0; i < 1000; i++) { float v = analogRead(MIC) - mean; sumsq += v * v; }
  float rms = sqrt(sumsq / 1000.0);
  if (rms < 1) rms = 1;
  return 20.0 * log10(rms) + CAL;
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  pinMode(LED, OUTPUT);
}

void loop() {
  float db = readDb();
  Serial.printf("noise=%.1f dB\\n", db);
  oled.clearDisplay();
  oled.setCursor(0, 0); oled.print("Noise ");
  oled.print(db, 1); oled.print(" dB");
  int w = constrain((int)((db - 30) * 2), 0, 120);
  oled.fillRect(0, 30, w, 12, SSD1306_WHITE);
  oled.display();
  digitalWrite(LED, db > 80 ? HIGH : LOW);
  delay(500);
}`
  },
  {
    id: 'esp32-buzzer-alarm-system',
    t: 'سیستم دزدگیر ساده با سنسورهای چندگانه',
    icon: '🔐', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotalarmsysx',
    desc: 'سه سنسور (حرکت PIR، درب ریدسوئیچ و لرزش SW-420) را با هم پایش می‌کند. در حالت مسلح، هر تحریک بازر و پیام هشدار می‌دهد و برای خاموش کردن باید کد زده شود.',
    modules: ['ESP32 DevKit V1', 'سنسور PIR', 'ریدسوئیچ درب', 'سنسور لرزش SW-420', 'بازر ۵ ولت', 'کیپد ۴×۴'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'REED', toPin: 'SIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'SW420', toPin: 'DO', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'سنسورها را وصل کن', d: 'PIR به GPIO27، ریدسوئیچ درب به GPIO14 و سنسور لرزش به GPIO26. همه با pullup داخلی یا خروجی مستقیم.' },
      { t: 'کیپد برای کد', d: 'کیپد ۴×۴ را به ۸ پایه‌ی آزاد وصل کن و با کتابخانه‌ی Keypad کد ۴ رقمی را بخوان.' },
      { t: 'حالت مسلح', d: 'با کد ۱۲۳۴ حالت مسلح روشن می‌شود و LED قرمز ۵ ثانیه چشمک می‌زند تا از اتاق بیرون بروی.' },
      { t: 'تحریک', d: 'در حالت مسلح، هر یک از سنسورها اگر فعال شد، بازر را پیوسته روشن کن و پیام «دزدگیر» بده.' },
      { t: 'خاموش کردن', d: 'با کد ۱۲۳۴ دزدگیر خاموش می‌شود. اگر کد اشتباه زده شد، ۳۰ ثانیه قفل کن.' }
    ],
    code: `// سیستم دزدگیر — ESP32
#include <Keypad.h>

const int PIR = 27, REED = 14, VIB = 26, BUZZ = 25, LED = 2;
const char KEYS[4][4] = {{'1','2','3','A'},{'4','5','6','B'},{'7','8','9','C'},{'*','0','#','D'}};
byte rowPins[4] = {13, 12, 33, 32};
byte colPins[4] = {21, 22, 23, 19};
Keypad kp = Keypad(makeKeymap(KEYS), rowPins, colPins, 4, 4);
bool armed = false;
String code = "";

void setup() {
  Serial.begin(115200);
  pinMode(PIR, INPUT); pinMode(REED, INPUT_PULLUP); pinMode(VIB, INPUT);
  pinMode(BUZZ, OUTPUT); pinMode(LED, OUTPUT);
}

void loop() {
  char k = kp.getKey();
  if (k) {
    code += k;
    if (code.length() > 4) code = code.substring(1);
    if (code == "1234") {
      armed = !armed; code = "";
      digitalWrite(LED, armed ? HIGH : LOW);
      Serial.println(armed ? "ARMED" : "DISARMED");
    }
  }
  if (armed) {
    if (digitalRead(PIR) || digitalRead(REED) == HIGH || digitalRead(VIB) == HIGH) {
      digitalWrite(BUZZ, HIGH);
      Serial.println("ALARM! motion detected");
      delay(3000);
    }
  }
  delay(50);
}`
  },
  {
    id: 'esp32-water-quality-ph-orp',
    t: 'کیفیت آب استخر با PH و ORP',
    icon: '🏊', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotpoolphx',
    desc: 'دو الکترود pH و ORP کیفیت آب استخر را می‌سنجند. ESP32 عددها را روی نمایشگر می‌آورد و اگر pH خارج از بازه‌ی ۷٫۲ تا ۷٫۸ بود، هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'ماژول PH-4502C', 'ماژول ORP', 'نمایشگر OLED 0.96 اینچ', 'پروب‌های ضدآب'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PH', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'PH', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'PH', toPin: 'PO', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO35', to: 'ORP', toPin: 'AO', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'کالیبراسیون pH', d: 'الکترود pH را در محلول بافر ۷ و ۴ بگذار و با پتانسیومترهای ماژول عدد را تنظیم کن تا pH درست را نشان دهد.' },
      { t: 'کالیبراسیون ORP', d: 'ORP را با محلول استاندارد (مثلاً ۴۶۸ میلی‌ولت) تنظیم کن؛ ضریب تبدیل را در کد بگذار.' },
      { t: 'خواندن دو کانال', d: 'خروجی PO به GPIO34 و AO به GPIO35. هر دو فقط ورودی آنالوگ هستند؛ میانگین ۱۰ نمونه بگیر.' },
      { t: 'بازه‌ی سالم', d: 'pH بین ۷٫۲ تا ۷٫۸ و ORP بالای ۶۵۰ میلی‌ولت سالم است. خارج از این بازه هشدار بده.' },
      { t: 'نمایش و ثبت', d: 'هر دو عدد را روی OLED بگذار و هر ۵ دقیقه در سریال ثبت کن تا روند کیفیت آب را ببینی.' }
    ],
    code: `// کیفیت آب استخر pH و ORP — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int PH_PIN = 34, ORP_PIN = 35;
const float PH_OFFSET = 21.34;
const float ORP_SCALE = 1.0;

int readAvg(int pin) {
  long s = 0;
  for (int i = 0; i < 10; i++) { s += analogRead(pin); delay(5); }
  return s / 10;
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float ph = 7.0 + (readAvg(PH_PIN) - PH_OFFSET) * 0.0009 * 3.0;
  float orp = readAvg(ORP_PIN) * ORP_SCALE;
  Serial.printf("pH=%.2f ORP=%.0f mV\\n", ph, orp);
  oled.clearDisplay();
  oled.setCursor(0, 0); oled.print("pH "); oled.print(ph, 2);
  oled.setCursor(0, 20); oled.print("ORP "); oled.print(orp, 0); oled.print(" mV");
  bool ok = (ph >= 7.2 && ph <= 7.8 && orp > 650);
  oled.setCursor(0, 44); oled.print(ok ? "WATER OK" : "CHECK WATER");
  oled.display();
  delay(5000);
}`
  },
  {
    id: 'esp32-solar-battery-mppt-logger',
    t: 'ثبت‌کننده‌ی شارژ خورشیدی و باتری',
    icon: '🔆', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotsolarlogx',
    desc: 'ولتاژ و جریان پنل خورشیدی و باتری را می‌سنجد و در کارت SD ثبت می‌کند تا بازده و مصرف انرژی معلوم شود. هشدار افت باتری هم دارد.',
    modules: ['ESP32 DevKit V1', 'ماژول INA219 ×2', 'کارت SD', 'پنل خورشیدی ۱۰ وات', 'باتری ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'INA219', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'INA219', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'INA219', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'INA219', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'SD', toPin: 'CS', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: C.scl }
    ],
    steps: [
      { t: 'دو INA219', d: 'یکی برای پنل و یکی برای باتری. آدرس I2C دومی را با پل A0 به ۰x41 تغییر بده تا تعارض نباشد.' },
      { t: 'سیم‌کشی SD', d: 'کارت SD با SPI: CS به ۵، SCK به ۱۸، MOSI به ۲۳ و MISO به ۱۹. کارت را FAT32 فرمت کن.' },
      { t: 'خواندن ولتاژ و جریان', d: 'از هر INA219 ولتاژ و جریان بگیر؛ توان پنل و باتری را حساب کن و بازده را نسبت‌گیری کن.' },
      { t: 'ثبت CSV', d: 'هر ۵ دقیقه یک خط «time,panelV,panelI,batV,batI» به فایل solar.csv اضافه کن.' },
      { t: 'هشدار افت', d: 'اگر ولتاژ باتری زیر ۱۱٫۵ ولت رفت، LED هشدار را روشن کن و در سریال «باتری کم» بنویس.' }
    ],
    code: `// ثبت‌کننده‌ی شارژ خورشیدی — ESP32
#include <Wire.h>
#include <Adafruit_INA219.h>
#include <SD.h>
#include <SPI.h>

Adafruit_INA219 panel(0x40);
Adafruit_INA219 battery(0x41);
const int SD_CS = 5, LED = 2;
unsigned long last = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  panel.begin(); battery.begin();
  if (!SD.begin(SD_CS)) { Serial.println("SD failed"); }
  if (!SD.exists("/solar.csv")) { File f = SD.open("/solar.csv", FILE_WRITE); f.println("pv,pvA,batV,batA"); f.close(); }
  pinMode(LED, OUTPUT);
}

void loop() {
  if (millis() - last > 300000) {
    last = millis();
    float pv = panel.getBusVoltage(), pva = panel.getCurrent_mA() / 1000.0;
    float bv = battery.getBusVoltage(), ba = battery.getCurrent_mA() / 1000.0;
    Serial.printf("PV %.2f V %.2f A | BAT %.2f V %.2f A\\n", pv, pva, bv, ba);
    File f = SD.open("/solar.csv", FILE_APPEND);
    if (f) { f.printf("%.2f,%.2f,%.2f,%.2f\\n", pv, pva, bv, ba); f.flush(); f.close(); }
    digitalWrite(LED, bv < 11.5 ? HIGH : LOW);
  }
}`
  },
  {
    id: 'esp32-servo-valve-drip',
    t: 'شیر قطره‌ای هوشمند با شیر برقی و سنسور خاک',
    icon: '💧', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotdripvalvex',
    desc: 'سنسور رطوبت خاک خشکی را می‌سنجد و شیر برقی قطره‌ای را برای مدت کوتاه باز می‌کند. مصرف آب کم و گیاه همیشه سیراب می‌ماند.',
    modules: ['ESP32 DevKit V1', 'سنسور رطوبت خاک', 'رله ۵ ولت', 'شیر برقی ۱۲ ولت', 'پمپ کوچک'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SOIL', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SOIL', toPin: 'AOUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc }
    ],
    steps: [
      { t: 'سنسور خاک', d: 'سنسور را تا نصف در خاک فرو کن. خروجی آنالوگ را به GPIO34 ببر؛ مقدار خشک بالا و مقدار خیس پایین است.' },
      { t: 'کالیبراسیون', d: 'در خاک خشک و در خاک خیس عدد را ثبت کن و آستانه را وسط آن دو بگذار.' },
      { t: 'باز کردن شیر', d: 'اگر رطوبت زیر آستانه رفت، رله را روشن کن و شیر را باز کن.' },
      { t: 'مدت آبیاری', d: 'شیر را ۱۵ ثانیه باز بگذار و بعد ببند. تا ۳۰ دقیقه دوباره بازش نکن تا آب در خاک پخش شود.' },
      { t: 'نمایش وضعیت', d: 'مقدار رطوبت و زمان آخرین آبیاری را در سریال ثبت کن و LED وضعیت را روشن کن.' }
    ],
    code: `// شیر قطره‌ای هوشمند — ESP32
const int SOIL = 34, RELAY = 26, LED = 2;
const int DRY = 2500;
unsigned long lastWater = 0;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT); digitalWrite(RELAY, HIGH);
  pinMode(LED, OUTPUT);
  analogReadResolution(12);
}

void loop() {
  int v = analogRead(SOIL);
  Serial.printf("soil=%d\\n", v);
  if (v > DRY && millis() - lastWater > 1800000UL) {
    digitalWrite(RELAY, LOW); digitalWrite(LED, HIGH);
    Serial.println("watering 15 s");
    delay(15000);
    digitalWrite(RELAY, HIGH); digitalWrite(LED, LOW);
    lastWater = millis();
  }
  delay(1000);
}`
  },
  {
    id: 'esp32-fridge-temperature',
    t: 'پایش دمای یخچال با هشدار درب باز',
    icon: '🧊', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotfridgetempx',
    desc: 'دمای داخل یخچال را با DS18B20 می‌سنجد و باز بودن درب را با ریدسوئیچ چک می‌کند. اگر دما بالا رفت یا درب باز ماند، هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'سنسور DS18B20', 'ریدسوئیچ درب', 'مقاومت ۴٫۷ کیلواهم', 'بازر کوچک'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS18B20', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DS18B20', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'REED', toPin: 'SIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: C.warn }
    ],
    steps: [
      { t: 'سنسور دما', d: 'DS18B20 را با مقاومت ۴٫۷ کیلواهم بین DQ و ۳٫۳ ولت وصل کن. سیم را از لاستیک درب رد کن.' },
      { t: 'ریدسوئیچ درب', d: 'ریدسوئیچ را روی بدنه و آهنربا را روی درب بگذار؛ با بسته بودن درب پایه LOW می‌شود.' },
      { t: 'دمای سالم', d: 'دمای یخچال باید بین ۲ تا ۶ درجه باشد. هر ۵ ثانیه دما را بخوان.' },
      { t: 'هشدار دما', d: 'اگر دما بیش از ۸ درجه شد، بازر را بزن و پیام «یخچال گرم شده» بده.' },
      { t: 'هشدار درب', d: 'اگر درب بیش از ۲ دقیقه باز ماند، بازر را کوتاه بزن و پیام «درب باز مانده» بده.' }
    ],
    code: `// پایش دمای یخچال — ESP32
#include <OneWire.h>
#include <DallasTemperature.h>

OneWire ow(4);
DallasTemperature ds(&ow);
const int REED = 27, BUZZ = 25;
unsigned long doorOpenAt = 0;

void setup() {
  Serial.begin(115200);
  ds.begin();
  pinMode(REED, INPUT_PULLUP);
  pinMode(BUZZ, OUTPUT);
}

void loop() {
  ds.requestTemperatures();
  float t = ds.getTempCByIndex(0);
  bool door = digitalRead(REED) == HIGH;
  if (door && !doorOpenAt) doorOpenAt = millis();
  if (!door) doorOpenAt = 0;
  Serial.printf("temp=%.1f C door=%d\\n", t, door);
  if (t > 8.0) { digitalWrite(BUZZ, HIGH); Serial.println("FRIDGE TOO WARM"); delay(500); digitalWrite(BUZZ, LOW); }
  if (doorOpenAt && millis() - doorOpenAt > 120000) {
    digitalWrite(BUZZ, HIGH); delay(300); digitalWrite(BUZZ, LOW);
    Serial.println("DOOR OPEN TOO LONG");
    doorOpenAt = millis();
  }
  delay(5000);
}`
  },
  {
    id: 'esp32-plant-care-reminder',
    t: 'یادآور مراقبت گیاه با رطوبت و نور',
    icon: '🪴', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotplantcarex',
    desc: 'دو سنسور رطوبت خاک و نور LDR وضعیت گیاه را می‌سنجند و روی نمایشگر می‌نویسند: «آب بده»، «نور کم است» یا «سالم». برای گیاهان آپارتمانی.',
    modules: ['ESP32 DevKit V1', 'سنسور رطوبت خاک', 'سنسور نور LDR', 'نمایشگر OLED 0.96 اینچ'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SOIL', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SOIL', toPin: 'AOUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO35', to: 'LDR', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سنسور خاک', d: 'سنسور رطوبت را در خاک کنار ریشه فرو کن و خروجی را به GPIO34 ببر. مقدار خشک بالا و خیس پایین است.' },
      { t: 'سنسور نور', d: 'LDR را با مقاومت ۱۰ کیلواهم به تقسیم‌کننده ببند و سر وسط را به GPIO35 ببر؛ نور بیشتر = مقدار کمتر.' },
      { t: 'آستانه‌ها', d: 'رطوبت خشک و نور کم را با آزمون عملی تعیین کن و در دو متغیر بگذار.' },
      { t: 'پیام‌ها', d: 'اگر خاک خشک است بنویس «آب بده»؛ اگر نور کم است «نور کم است»؛ اگر هر دو خوب بود «سالم».' },
      { t: 'نمایش', d: 'پیام و دو عدد را روی OLED بنویس و هر ۵ ثانیه به‌روز کن تا باتری کم مصرف شود.' }
    ],
    code: `// یادآور مراقبت گیاه — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int SOIL = 34, LDR = 35;
const int SOIL_DRY = 2600, LIGHT_LOW = 1200;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  int soil = analogRead(SOIL), light = analogRead(LDR);
  bool dry = soil > SOIL_DRY;
  bool dark = light > LIGHT_LOW;
  Serial.printf("soil=%d light=%d\\n", soil, light);
  oled.clearDisplay();
  oled.setCursor(0, 0);
  oled.print(dry ? "WATER ME" : dark ? "NEED LIGHT" : "HEALTHY");
  oled.setCursor(0, 24); oled.print("soil "); oled.print(soil);
  oled.setCursor(0, 44); oled.print("light "); oled.print(light);
  oled.display();
  delay(5000);
}`
  }
];
