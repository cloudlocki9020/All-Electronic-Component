// داده‌ی پروژه‌های تازه‌ی اینترنت اشیا — بخش ۳ (آردوینو UNO/Nano/Mega + ESP8266 NodeMCU)
// نکته: در سورس کد، دنباله‌ی \\n برای خروجی \n در صفحه نوشته می‌شود.

const C = { vcc: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', scl: '#9b5de5', ok: '#34c97a', warn: '#f4a259' };

module.exports = [
  {
    id: 'uno-blink-lcd',
    t: 'سلام دنیای آردوینو: LED و متن روی LCD',
    icon: '👋', level: 'مبتدی', board: 'Arduino UNO R3', time: '۲۵ دقیقه', scene: 'iotunolcd',
    desc: 'اولین پروژه‌ی آردوینو: یک LED چشمک می‌زند و روی LCD 16x2 نوشته «سلام» نشان داده می‌شود. با پتانسیومتر کنتراست LCD تنظیم می‌شود.',
    modules: ['Arduino UNO R3', 'LCD 16x2 با I2C Backpack', 'LED قرمز', 'مقاومت ۲۲۰ اهم', 'پتانسیومتر ۱۰ کیلو‌اهم', 'کابل USB'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' },
      { from: 'UNO', fromPin: 'GND', to: 'LED', toPin: '-', color: C.gnd }
    ],
    steps: [
      { t: 'LCD را با آداپتور I2C وصل کن', d: 'VCC به ۵ ولت، GND به GND، SDA به A4 و SCL به A5. این همان پایه‌های I²C آردوینو UNO است.' },
      { t: 'آدرس I2C را پیدا کن', d: 'نمونه‌ی I2C Scanner را آپلود کن و آدرس LCD را ببین (معمولاً 0x27 یا 0x3F). آن را در کد بگذار.' },
      { t: 'LED را وصل کن', d: 'پایه‌ی D9 با مقاومت ۲۲۰ اهم به پایه‌ی بلند LED و پایه‌ی کوتاه به GND.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی LiquidCrystal_I2C را از Library Manager نصب کن و کد را آپلود کن.' },
      { t: 'کنتراست را تنظیم کن', d: 'اگر متن دیده نشد، پیچ پتانسیومتر پشت LCD را آرام بچرخان تا متن واضح شود. چشمک LED را ببین.' }
    ],
    code: `// سلام دنیای آردوینو — LCD I2C و LED
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define LED_PIN 9

void setup() {
  pinMode(LED_PIN, OUTPUT);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Salam Arduino!");
  lcd.setCursor(0, 1);
  lcd.print("LED blink demo");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`
  },
  {
    id: 'uno-dht-lcd',
    t: 'دما و رطوبت با DHT22 روی LCD',
    icon: '🌡️', level: 'مبتدی', board: 'Arduino UNO R3', time: '۳۰ دقیقه', scene: 'iotunodht',
    desc: 'سنسور DHT22 دما و رطوبت را می‌خواند و آردوینو آن را روی LCD 16x2 نشان می‌دهد. اگر دما از حد گذشت، LED قرمز روشن می‌شود.',
    modules: ['Arduino UNO R3', 'DHT22 Temperature Humidity Sensor', 'LCD 16x2 I2C', 'LED قرمز', 'مقاومت ۱۰ کیلو و ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D2', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: C.sig },
      { from: 'R1 10k', fromPin: '2', to: 'UNO', toPin: '5V', color: C.vcc },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl },
      { from: 'UNO', fromPin: 'D9', to: 'R2 220', toPin: '1', color: C.sig },
      { from: 'R2 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' }
    ],
    steps: [
      { t: 'DHT22 را وصل کن', d: 'VCC به ۵ ولت، GND به GND و DATA به D2. بین DATA و ۵ ولت مقاومت ۱۰ کیلو‌اهم پول‌آپ بگذار.' },
      { t: 'LCD را وصل کن', d: 'آداپتور I2C را به ۵ ولت، GND، A4 (SDA) و A5 (SCL) ببند. آدرس را با اسکنر پیدا کن.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'کتابخانه‌های DHT sensor library (از Adafruit) و LiquidCrystal_I2C را نصب کن. وابستگی Adafruit Unified Sensor را هم نصب کن.' },
      { t: 'کد را آپلود کن', d: 'کد را باز کن و آدرس LCD را درست بگذار. DHT22 هر ۲ ثانیه یک بار داده می‌دهد، پس بین خواندن‌ها حداقل ۲ ثانیه صبر کن.' },
      { t: 'هشدار دما را بگذار', d: 'اگر دما از ۳۰ درجه گذشت، LED قرمز را روشن کن و روی LCD بنویس «HOT». با گرم کردن با دست تست کن.' }
    ],
    code: `// دما و رطوبت با DHT22 روی LCD — آردوینو UNO
// نصب: DHT sensor library, Adafruit Unified Sensor, LiquidCrystal_I2C
#include <Wire.h>
#include <DHT.h>
#include <LiquidCrystal_I2C.h>

#define DHTPIN 2
#define DHTTYPE DHT22
#define LED_PIN 9
const float HOT = 30.0;

DHT dht(DHTPIN, DHTTYPE);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  dht.begin();
  lcd.init(); lcd.backlight();
  lcd.print("DHT22 monitor");
  delay(1500);
  lcd.clear();
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { Serial.println("read error"); delay(2000); return; }

  lcd.setCursor(0, 0);
  lcd.print("Temp: "); lcd.print(t, 1); lcd.print(" C ");
  lcd.setCursor(0, 1);
  lcd.print("Hum:  "); lcd.print(h, 1); lcd.print(" % ");
  digitalWrite(LED_PIN, t > HOT ? HIGH : LOW);
  Serial.print("T="); Serial.print(t); Serial.print(" H="); Serial.println(h);
  delay(2000);
}`
  },
  {
    id: 'uno-ultrasonic-lcd',
    t: 'فاصله‌سنج اولتراسونیک با LCD و بوق',
    icon: '📏', level: 'مبتدی', board: 'Arduino UNO R3', time: '۳۰ دقیقه', scene: 'iotunoultra',
    desc: 'سنسور HC-SR04 فاصله را می‌سنجد و آردوینو آن را روی LCD نشان می‌دهد. اگر چیزی از ۲۰ سانتی‌متر نزدیک‌تر شد، بوق می‌زند؛ پایه‌ی ربات‌های مانع‌یاب.',
    modules: ['Arduino UNO R3', 'سنسور اولتراسونیک HC-SR04', 'LCD 16x2 I2C', 'بوق فعال ۵ ولت', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D9', to: 'HC-SR04', toPin: 'TRIG', color: C.sig },
      { from: 'UNO', fromPin: 'D10', to: 'HC-SR04', toPin: 'ECHO', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: C.sig },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: C.gnd }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'VCC به ۵ ولت، GND به GND، TRIG به D9 و ECHO به D10. سنسور را رو به دیوار یا دست بگیر تا فاصله‌ی درست بدهد.' },
      { t: 'LCD و بوق را وصل کن', d: 'LCD با آداپتور I2C روی A4/A5 و بوق مثبت به D8 و منفی به GND.' },
      { t: 'کتابخانه‌ی LCD را نصب کن', d: 'LiquidCrystal_I2C را نصب کن. کد را باز کن و آدرس 0x27 یا 0x3F را درست بگذار.' },
      { t: 'فاصله را حساب کن', d: 'با pulseIn مدت ECHO را بخوان و فاصله = مدت × ۰.۰۳۴۳ ÷ ۲ حساب کن. برای پایداری ۵ نمونه بگیر و میانه را بردار.' },
      { t: 'هشدار نزدیک بودن', d: 'زیر ۲۰ سانتی‌متر بوق را روشن کن و روی LCD «CLOSE!» بنویس. با حرکت دست تست کن.' }
    ],
    code: `// فاصله‌سنج اولتراسونیک با LCD و بوق — آردوینو UNO
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define TRIG_PIN 9
#define ECHO_PIN 10
#define BUZZER 8
#define CLOSE_CM 20

float readCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long d = pulseIn(ECHO_PIN, HIGH, 30000);
  return d * 0.0343 / 2.0;
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER, OUTPUT);
  lcd.init(); lcd.backlight();
  lcd.print("Ultrasonic range");
  delay(1500);
  lcd.clear();
}

void loop() {
  float cm = readCm();
  lcd.setCursor(0, 0);
  lcd.print("Dist: "); lcd.print(cm, 1); lcd.print(" cm  ");
  lcd.setCursor(0, 1);
  if (cm < CLOSE_CM && cm > 0) {
    lcd.print("CLOSE!          ");
    tone(BUZZER, 1200);
  } else {
    lcd.print("clear           ");
    noTone(BUZZER);
  }
  Serial.print("cm="); Serial.println(cm);
  delay(300);
}`
  },
  {
    id: 'uno-pir-buzzer',
    t: 'آژیر حرکت با PIR و بوق',
    icon: '🚨', level: 'مبتدی', board: 'Arduino UNO R3', time: '۲۵ دقیقه', scene: 'iotunopir',
    desc: 'سنسور PIR حرکت را می‌بیند و آردوینو بوق و LED را روشن می‌کند. یک دیپ‌سوئیچ یا جی‌پر می‌تواند حالت شبانه (فقط LED) را فعال کند.',
    modules: ['Arduino UNO R3', 'PIR HC-SR501', 'بوق فعال ۵ ولت', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D2', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: C.sig },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: C.gnd },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' }
    ],
    steps: [
      { t: 'PIR را وصل کن', d: 'VCC به ۵ ولت، GND به GND و OUT به D2. بعد از روشن شدن، سنسور ۵۰ ثانیه برای کالیبراسیون وقت می‌خواهد.' },
      { t: 'بوق و LED را وصل کن', d: 'بوق مثبت به D8 و منفی به GND. LED از طریق مقاومت ۲۲۰ اهم به D9.' },
      { t: 'تنظیم حساسیت PIR', d: 'دو پیچ پتانسیومتر روی PIR: یکی حساسیت و یکی مدت روشن ماندن. آن‌ها را وسط بگذار و بعد تنظیم کن.' },
      { t: 'کد را آپلود کن', d: 'در حلقه وضعیت D2 را بخوان؛ اگر HIGH شد، بوق و LED را ۵ ثانیه روشن کن.' },
      { t: 'تست', d: 'از جلوی سنسور رد شو. اگر بدون حرکت بوق می‌زند، حساسیت را کم کن یا سنسور را دور از منبع گرما بگذار.' }
    ],
    code: `// آژیر حرکت با PIR — آردوینو UNO
#define PIR_PIN 2
#define BUZZER 8
#define LED_PIN 9
const unsigned long ALARM_MS = 5000;

void setup() {
  Serial.begin(9600);
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("warming up 50s...");
  delay(50000);
  Serial.println("armed");
}

void loop() {
  if (digitalRead(PIR_PIN) == HIGH) {
    Serial.println("motion!");
    digitalWrite(LED_PIN, HIGH);
    tone(BUZZER, 1200);
    delay(ALARM_MS);
    noTone(BUZZER);
    digitalWrite(LED_PIN, LOW);
  }
  delay(100);
}`
  },
  {
    id: 'uno-soil-pump',
    t: 'آبیاری خودکار گلدان با رطوبت‌سنج خاک',
    icon: '🌱', level: 'متوسط', board: 'Arduino UNO R3', time: '۴۵ دقیقه', scene: 'iotunosoil',
    desc: 'سنسور رطوبت خاک خشک بودن گلدان را می‌فهمد و آردوینو با رله پمپ آب کوچک را روشن می‌کند. LCD درصد رطوبت را نشان می‌دهد و پمپ تا رسیدن به حد کافی آب می‌دهد.',
    modules: ['Arduino UNO R3', 'سنسور رطوبت خاک (Capacitive)', 'ماژول رله ۵ ولت', 'پمپ آب کوچک ۵ ولت', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'SOIL', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A0', to: 'SOIL', toPin: 'AOUT', color: C.sig },
      { from: 'UNO', fromPin: 'D7', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'RELAY', fromPin: 'COM', to: 'PSU', toPin: '+5V', color: C.warn },
      { from: 'RELAY', fromPin: 'NO', to: 'PUMP', toPin: '+', color: C.warn },
      { from: 'PUMP', fromPin: '-', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سنسور خاک را در گلدان بگذار', d: 'سنسور خازنی را تا خط مشخص در خاک فرو کن، نزدیک ریشه نه چسبیده به دیواره‌ی گلدان. VCC به ۵ ولت، GND به GND و AOUT به A0.' },
      { t: 'دو مقدار کالیبراسیون را بگیر', d: 'مقدار خام در خاک خشک (مثلاً ۸۵۰) و در خاک خیس (مثلاً ۳۵۰) را بخوان و در کد DRY و WET بگذار. رطوبت = map(مقدار، DRY، WET، ۰، ۱۰۰).' },
      { t: 'رله و پمپ را وصل کن', d: 'IN رله به D7، VCC و GND. پمپ ۵ ولتی را از منبع جدا با کنتاکت رله تغذیه کن و دیود هرزگرد موازی پمپ بگذار.' },
      { t: 'منطق آبیاری را بنویس', d: 'زیر ۳۰ درصد رله را روشن کن تا به ۶۰ درصد برسد. بعد از هر آبیاری ۱۰ دقیقه صبر کن تا آب در خاک پخش شود.' },
      { t: 'LCD و تست', d: 'درصد رطوبت و وضعیت پمپ را روی LCD نشان بده. با ریختن آب در گلدان ببین عدد بالا می‌رود و پمپ خاموش می‌شود.' }
    ],
    code: `// آبیاری خودکار گلدان — آردوینو UNO
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define SOIL_PIN A0
#define RELAY_PIN 7
const int DRY = 850;      // مقدار خام در خاک خشک
const int WET = 350;      // مقدار خام در خاک خیس
bool pumping = false;
unsigned long lastPump = 0;

void setup() {
  Serial.begin(9600);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  lcd.init(); lcd.backlight();
  lcd.print("Plant irrigation");
  delay(1500);
  lcd.clear();
}

void loop() {
  int raw = analogRead(SOIL_PIN);
  int pct = constrain(map(raw, DRY, WET, 0, 100), 0, 100);

  if (millis() - lastPump > 600000) {
    if (pct < 30) pumping = true;
    if (pct > 60) pumping = false;
  }
  digitalWrite(RELAY_PIN, pumping ? HIGH : LOW);
  if (pumping) lastPump = millis();

  lcd.setCursor(0, 0); lcd.print("Soil: "); lcd.print(pct); lcd.print(" %   ");
  lcd.setCursor(0, 1); lcd.print(pumping ? "PUMP ON         " : "pump off        ");
  Serial.print("raw="); Serial.print(raw); Serial.print(" pct="); Serial.println(pct);
  delay(1000);
}`
  },
  {
    id: 'uno-ir-remote-relay',
    t: 'کنترل رله با ریموت IR',
    icon: '📺', level: 'متوسط', board: 'Arduino UNO R3', time: '۴۰ دقیقه', scene: 'iotunoir',
    desc: 'گیرنده‌ی IR کد دکمه‌های ریموت را می‌خواند و آردوینو با آن رله را روشن و خاموش می‌کند. دو دکمه برای روشن و خاموش و یک دکمه برای تغییر حالت.',
    modules: ['Arduino UNO R3', 'ماژول گیرنده IR TSOP1738', 'ریموت IR', 'ماژول رله ۵ ولت', 'LED سبز'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'IRRX', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'IRRX', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D2', to: 'IRRX', toPin: 'OUT', color: C.sig },
      { from: 'UNO', fromPin: 'D8', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
    ],
    steps: [
      { t: 'گیرنده IR را وصل کن', d: 'VCC به ۵ ولت، GND به GND و OUT به D2 (پایه‌ی وقفه). گیرنده را رو به اتاق بگذار.' },
      { t: 'کتابخانه‌ی IRremote را نصب کن', d: 'کتابخانه‌ی IRremote (نسخه‌ی ۴) را نصب کن. با مثال IRrecvDemo کد دکمه‌های ریموت خودت را بخوان.' },
      { t: 'کد دکمه‌ها را در برنامه بگذار', d: 'دکمه‌ی روشن، خاموش و حالت را یادداشت کن و در کد به‌جای مقادیر نمونه بگذار.' },
      { t: 'رله را وصل کن', d: 'IN رله به D8، VCC و GND. LED سبز از طریق مقاومت ۲۲۰ اهم به D9 برای نمایش وضعیت.' },
      { t: 'تست ریموت', d: 'ریموت را رو به گیرنده بگیر و دکمه‌ها را بزن. اگر بعضی دکمه‌ها جواب نمی‌دهد، گیرنده را به سمت ریموت تنظیم کن.' }
    ],
    code: `// کنترل رله با ریموت IR — آردوینو UNO
// نصب: IRremote (نسخه 4)
#include <IRremote.hpp>

#define IR_PIN 2
#define RELAY_PIN 8
#define LED_PIN 9
bool relayOn = false;

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(IR_PIN, ENABLE_LED_FEEDBACK);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  digitalWrite(LED_PIN, LOW);
}

void loop() {
  if (IrReceiver.decode()) {
    uint32_t code = IrReceiver.decodedIRData.command;
    Serial.print("code: "); Serial.println(code);
    if (code == 69) relayOn = true;        // دکمه‌ی روشن
    if (code == 71) relayOn = false;       // دکمه‌ی خاموش
    if (code == 64) relayOn = !relayOn;    // دکمه‌ی تغییر حالت
    digitalWrite(RELAY_PIN, relayOn ? HIGH : LOW);
    digitalWrite(LED_PIN, relayOn ? HIGH : LOW);
    IrReceiver.resume();
  }
  delay(20);
}`
  },
  {
    id: 'uno-step-28byj',
    t: 'کنترل موتور پله‌ای 28BYJ-48 با ULN2003',
    icon: '🔁', level: 'مبتدی', board: 'Arduino UNO R3', time: '۳۵ دقیقه', scene: 'iotunostep',
    desc: 'موتور پله‌ای ۲۸BYJ-48 با درایور ULN2003 چرخانده می‌شود. آردوینو با دو دکمه موتور را جلو و عقب می‌برد و با پتانسیومتر سرعت را تنظیم می‌کند.',
    modules: ['Arduino UNO R3', 'موتور پله‌ای 28BYJ-48', 'درایور ULN2003', 'پتانسیومتر ۱۰ کیلو‌اهم', 'دو کلید فشاری 6x6'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'ULN2003', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'ULN2003', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D8', to: 'ULN2003', toPin: 'IN1', color: C.sig },
      { from: 'UNO', fromPin: 'D9', to: 'ULN2003', toPin: 'IN2', color: C.sig },
      { from: 'UNO', fromPin: 'D10', to: 'ULN2003', toPin: 'IN3', color: C.sig },
      { from: 'UNO', fromPin: 'D11', to: 'ULN2003', toPin: 'IN4', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: C.gnd },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A0', color: C.sig },
      { from: 'UNO', fromPin: 'D2', to: 'BTN1', toPin: '1', color: C.ok },
      { from: 'UNO', fromPin: 'D3', to: 'BTN2', toPin: '1', color: C.ok }
    ],
    steps: [
      { t: 'درایور را وصل کن', d: 'IN1 تا IN4 درایور ULN2003 را به D8 تا D11 وصل کن. VCC درایور به ۵ ولت و GND به GND. موتور را به سوکت درایور بزن.' },
      { t: 'پتانسیومتر سرعت', d: 'سرهای پتانسیومتر به ۵ ولت و GND و سر وسط به A0. مقدار آن فاصله‌ی پله‌ها را تعیین می‌کند.' },
      { t: 'دکمه‌ها را وصل کن', d: 'دکمه‌ی جلو به D2 و دکمه‌ی عقب به D3 با INPUT_PULLUP. سر دیگر هر دو به GND.' },
      { t: 'ترتیب پله را بنویس', d: 'در حالت نصف‌پله چهار فاز به ترتیب ۱۰۰۰، ۰۱۰۰، ۰۰۱۰، ۰۰۰۱ (و یا ۸ پله) روشن می‌شوند. ترتیب برعکس، موتور را برمی‌گرداند.' },
      { t: 'تست', d: 'با نگه داشتن دکمه‌ها موتور می‌چرخد و سرعت با پتانسیومتر عوض می‌شود. اگر نمی‌چرخد، سر موتور را جابه‌جا کن.' }
    ],
    code: `// موتور پله‌ای 28BYJ-48 با ULN2003 — آردوینو UNO
const int IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;
const int POT = A0;
const int BTN_FWD = 2, BTN_REV = 3;

const int stepSeq[4][4] = {
  {1,0,0,0}, {0,1,0,0}, {0,0,1,0}, {0,0,0,1}
};
int stepIndex = 0;

void applyStep(int i) {
  digitalWrite(IN1, stepSeq[i][0]);
  digitalWrite(IN2, stepSeq[i][1]);
  digitalWrite(IN3, stepSeq[i][2]);
  digitalWrite(IN4, stepSeq[i][3]);
}

void setup() {
  Serial.begin(9600);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(BTN_FWD, INPUT_PULLUP); pinMode(BTN_REV, INPUT_PULLUP);
}

void loop() {
  int speed = map(analogRead(POT), 0, 1023, 20, 2);   // میلی‌ثانیه بین پله‌ها
  if (digitalRead(BTN_FWD) == LOW) { stepIndex = (stepIndex + 1) % 4; applyStep(stepIndex); delay(speed); }
  if (digitalRead(BTN_REV) == LOW) { stepIndex = (stepIndex + 3) % 4; applyStep(stepIndex); delay(speed); }
}`
  },
  {
    id: 'uno-rgb-pot',
    t: 'LED رنگی RGB با پتانسیومتر (PWM)',
    icon: '🌈', level: 'مبتدی', board: 'Arduino UNO R3', time: '۲۵ دقیقه', scene: 'iotunorgb',
    desc: 'سه پتانسیومتر سه کانال رنگ RGB را تنظیم می‌کنند و آردوینو با PWM رنگ LED را تغییر می‌دهد. رنگ و مقدار هر کانال روی LCD نشان داده می‌شود.',
    modules: ['Arduino UNO R3', 'LED RGB (کاتد مشترک)', 'سه پتانسیومتر ۱۰ کیلو‌اهم', 'سه مقاومت ۲۲۰ اهم', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'RGB', toPin: 'R', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'D10', to: 'R2 220', toPin: '1', color: C.sig },
      { from: 'R2 220', fromPin: '2', to: 'RGB', toPin: 'G', color: C.ok },
      { from: 'UNO', fromPin: 'D11', to: 'R3 220', toPin: '1', color: C.sig },
      { from: 'R3 220', fromPin: '2', to: 'RGB', toPin: 'B', color: C.i2c },
      { from: 'UNO', fromPin: 'GND', to: 'RGB', toPin: 'K', color: C.gnd },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: C.gnd },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A0', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'LED RGB را وصل کن', d: 'پایه‌ی R با مقاومت ۲۲۰ اهم به D9، پایه‌ی G با مقاومت به D10 و پایه‌ی B با مقاومت به D11. پایه‌ی مشترک (کاتد) به GND.' },
      { t: 'پتانسیومترها را وصل کن', d: 'سه پتانسیومتر بین ۵ ولت و GND بگذار و سر وسط آن‌ها را به A0، A1 و A2 بده.' },
      { t: 'مقدار PWM را بنویس', d: 'مقدار ADC هر کانال (۰ تا ۱۰۲۳) را با map به ۰ تا ۲۵۵ تبدیل کن و با analogWrite به پایه‌های ۹، ۱۰ و ۱۱ بده.' },
      { t: 'LCD را وصل کن', d: 'LCD با آداپتور I2C روی A4/A5. مقدار سه کانال را در دو خط نشان بده.' },
      { t: 'رنگ‌های اصلی را تست کن', d: 'هر پتانسیومتر را تنها بچرخان و رنگ LED را ببین: قرمز، سبز و آبی. با ترکیب آن‌ها رنگ دلخواه را بساز.' }
    ],
    code: `// LED رنگی RGB با پتانسیومتر — آردوینو UNO
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define R_PIN 9
#define G_PIN 10
#define B_PIN 11

void setup() {
  Serial.begin(9600);
  pinMode(R_PIN, OUTPUT); pinMode(G_PIN, OUTPUT); pinMode(B_PIN, OUTPUT);
  lcd.init(); lcd.backlight();
  lcd.print("RGB mixer");
  delay(1200);
  lcd.clear();
}

void loop() {
  int r = map(analogRead(A0), 0, 1023, 0, 255);
  int g = map(analogRead(A1), 0, 1023, 0, 255);
  int b = map(analogRead(A2), 0, 1023, 0, 255);
  analogWrite(R_PIN, r);
  analogWrite(G_PIN, g);
  analogWrite(B_PIN, b);

  lcd.setCursor(0, 0);
  lcd.print("R:"); lcd.print(r); lcd.print("  ");
  lcd.print("G:"); lcd.print(g); lcd.print("  ");
  lcd.setCursor(0, 1);
  lcd.print("B:"); lcd.print(b); lcd.print("  ");
  Serial.print(r); Serial.print(","); Serial.print(g); Serial.print(","); Serial.println(b);
  delay(150);
}`
  },
  {
    id: 'uno-servo-pot',
    t: 'کنترل سروو با پتانسیومتر (آردوینو)',
    icon: '🎛️', level: 'مبتدی', board: 'Arduino UNO R3', time: '۲۵ دقیقه', scene: 'iotunoservo',
    desc: 'پتانسیومتر زاویه‌ی سروو را تعیین می‌کند و آردوینو آن را بین ۰ تا ۱۸۰ درجه می‌چرخاند. زاویه روی LCD نشان داده می‌شود. ساده‌ترین پروژه‌ی موتور برای شروع.',
    modules: ['Arduino UNO R3', 'سروو SG90', 'پتانسیومتر ۱۰ کیلو‌اهم', 'LCD 16x2 I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D9', to: 'SERVO', toPin: 'PWM', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: C.gnd },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A0', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سروو را وصل کن', d: 'سیم قرمز سروو به ۵ ولت، مشکی به GND و نارنجی (PWM) به D9. اگر سروو می‌لرزد، ۵ ولت را از منبع جدا بگیر و GND را مشترک کن.' },
      { t: 'پتانسیومتر را وصل کن', d: 'دو سر مقاومت به ۵ ولت و GND و سر وسط به A0. مقدار ADC را با map به ۰ تا ۱۸۰ درجه تبدیل کن.' },
      { t: 'کتابخانه‌ی Servo را نصب کن', d: 'کتابخانه‌ی Servo در آردوینو IDE هست. سروو را روی D9 بساز و servo.attach(9) کن.' },
      { t: 'LCD را اضافه کن', d: 'LCD با آداپتور I2C روی A4/A5. زاویه را با درجه نشان بده.' },
      { t: 'حرکت نرم', d: 'برای جلوگیری از لرزش، زاویه را با میانگین بگیر و فقط وقتی بیش از ۲ درجه تغییر کرد به سروو بده.' }
    ],
    code: `// کنترل سروو با پتانسیومتر — آردوینو UNO
// نصب: Servo (در آردوینو IDE), LiquidCrystal_I2C
#include <Servo.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

Servo servo;
LiquidCrystal_I2C lcd(0x27, 16, 2);
#define SERVO_PIN 9
int lastAngle = -1;

void setup() {
  Serial.begin(9600);
  servo.attach(SERVO_PIN);
  lcd.init(); lcd.backlight();
  lcd.print("Servo knob");
  delay(1200);
  lcd.clear();
}

void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  if (lastAngle < 0 || abs(angle - lastAngle) >= 2) {
    servo.write(angle);
    lastAngle = angle;
    lcd.setCursor(0, 0); lcd.print("Angle: "); lcd.print(angle); lcd.print(" deg ");
    Serial.println(angle);
  }
  delay(50);
}`
  },
  {
    id: 'uno-lcd-clock-ds3231',
    t: 'ساعت دقیق با DS3231 و LCD',
    icon: '🕰️', level: 'متوسط', board: 'Arduino UNO R3', time: '۳۵ دقیقه', scene: 'iotunoclk',
    desc: 'ماژول ساعت DS3231 زمان را با دقت بالا نگه می‌دارد، حتی وقتی برق قطع است. آردوینو ساعت و تاریخ را روی LCD 16x2 نشان می‌دهد و دو دکمه برای تنظیم دارد.',
    modules: ['Arduino UNO R3', 'ماژول DS3231 RTC', 'LCD 16x2 I2C', 'دو کلید فشاری 6x6', 'باتری سکه‌ای CR2032'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'DS3231', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'DS3231', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'DS3231', toPin: 'SCL', color: C.scl },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl },
      { from: 'UNO', fromPin: 'D2', to: 'BTN1', toPin: '1', color: C.ok },
      { from: 'UNO', fromPin: 'D3', to: 'BTN2', toPin: '1', color: C.ok }
    ],
    steps: [
      { t: 'DS3231 را وصل کن', d: 'VCC به ۵ ولت، GND به GND، SDA به A4 و SCL به A5. باتری CR2032 را در پشت ماژول بگذار تا با قطع برق زمان بماند.' },
      { t: 'زمان را یک بار ست کن', d: 'با کد rtclib زمان را یک بار ست کن (سال، ماه، روز، ساعت، دقیقه). بعد از آن ماژول خودش زمان را نگه می‌دارد.' },
      { t: 'LCD را وصل کن', d: 'LCD با آداپتور I2C روی همان A4/A5. آدرس معمولاً 0x27 است.' },
      { t: 'نمایش و تنظیم', d: 'ساعت را در خط اول و تاریخ را در خط دوم نشان بده. با دو دکمه می‌شود ساعت را جلو و عقب برد.' },
      { t: 'تست دقت', d: 'بعد از چند ساعت زمان را با گوشی مقایسه کن؛ باید یکی باشد. اگر نبود، آدرس I2C را بررسی کن.' }
    ],
    code: `// ساعت دقیق با DS3231 و LCD — آردوینو UNO
// نصب: RTClib, LiquidCrystal_I2C
#include <Wire.h>
#include <RTClib.h>
#include <LiquidCrystal_I2C.h>

RTC_DS3231 rtc;
LiquidCrystal_I2C lcd(0x27, 16, 2);
#define BTN_UP 2
#define BTN_DOWN 3

void setup() {
  Serial.begin(9600);
  pinMode(BTN_UP, INPUT_PULLUP);
  pinMode(BTN_DOWN, INPUT_PULLUP);
  if (!rtc.begin()) Serial.println("RTC not found");
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
  lcd.init(); lcd.backlight();
}

void loop() {
  DateTime now = rtc.now();
  if (digitalRead(BTN_UP) == LOW) {
    rtc.adjust(now + TimeSpan(0, 0, 1, 0));
    delay(200);
  }
  if (digitalRead(BTN_DOWN) == LOW) {
    rtc.adjust(now - TimeSpan(0, 0, 1, 0));
    delay(200);
  }
  lcd.setCursor(0, 0);
  lcd.print("Time: ");
  if (now.hour() < 10) lcd.print('0');
  lcd.print(now.hour()); lcd.print(':');
  if (now.minute() < 10) lcd.print('0');
  lcd.print(now.minute()); lcd.print(':');
  if (now.second() < 10) lcd.print('0');
  lcd.print(now.second()); lcd.print(' ');
  lcd.setCursor(0, 1);
  lcd.print(now.year()); lcd.print('/');
  lcd.print(now.month()); lcd.print('/');
  lcd.print(now.day()); lcd.print("     ");
  delay(200);
}`
  },
  {
    id: 'uno-mq2-gas',
    t: 'هشدار گاز با سنسور MQ-2 و بوق',
    icon: '🔥', level: 'مبتدی', board: 'Arduino UNO R3', time: '۳۵ دقیقه', scene: 'iotunomq2',
    desc: 'سنسور MQ-2 گاز (گاز شهری، دود، ال‌پی‌جی) را می‌سنجد. آردوینو مقدار را روی LCD نشان می‌دهد و اگر از حد گذشت، بوق و LED قرمز را روشن می‌کند.',
    modules: ['Arduino UNO R3', 'سنسور گاز MQ-2', 'بوق فعال ۵ ولت', 'LED قرمز', 'LCD 16x2 I2C', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'MQ-2', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'MQ-2', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A0', to: 'MQ-2', toPin: 'AOUT', color: C.sig },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: C.sig },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: C.gnd },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'VCC به ۵ ولت، GND به GND و AOUT به A0. سنسور MQ-2 یک المان گرم‌کننده دارد و بعد از روشن شدن ۲۰ ثانیه وقت برای گرم شدن می‌خواهد.' },
      { t: 'مقدار پایه را بخوان', d: 'در هوای پاک مقدار خام را بخوان (مثلاً ۲۰۰) و در کد BASELINE بگذار. با نزدیک کردن فندک خاموش به سنسور مقدار بالا می‌رود.' },
      { t: 'حد هشدار را بگذار', d: 'حد را کمی بالاتر از پایه بگذار (مثلاً ۴۰۰). بالای این حد، بوق و LED روشن شود.' },
      { t: 'بوق و LED را وصل کن', d: 'بوق به D8 و LED با مقاومت ۲۲۰ اهم به D9. در هشدار با tone بوق ممتد بزن.' },
      { t: 'LCD و تست', d: 'مقدار و وضعیت را روی LCD نشان بده. با فندک (بدون آتش) یا الکل تست کن و ببین هشدار می‌دهد.' }
    ],
    code: `// هشدار گاز با MQ-2 — آردوینو UNO
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define MQ_PIN A0
#define BUZZER 8
#define LED_PIN 9
const int THRESHOLD = 400;     // مقدار خام هشدار

void setup() {
  Serial.begin(9600);
  pinMode(BUZZER, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  lcd.init(); lcd.backlight();
  lcd.print("Gas monitor");
  delay(20000);               // گرم شدن سنسور
  lcd.clear();
}

void loop() {
  int v = analogRead(MQ_PIN);
  bool alarm = v > THRESHOLD;
  digitalWrite(LED_PIN, alarm ? HIGH : LOW);
  if (alarm) tone(BUZZER, 1500); else noTone(BUZZER);

  lcd.setCursor(0, 0);
  lcd.print("Gas: "); lcd.print(v); lcd.print("    ");
  lcd.setCursor(0, 1);
  lcd.print(alarm ? "ALARM!          " : "safe            ");
  Serial.print("MQ2="); Serial.println(v);
  delay(400);
}`
  },
  {
    id: 'uno-ldr-night-light',
    t: 'چراغ شب با فتوسل LDR و رله',
    icon: '🌙', level: 'مبتدی', board: 'Arduino UNO R3', time: '۳۰ دقیقه', scene: 'iotunoldr',
    desc: 'مقاومت نوری LDR تاریکی را می‌فهمد و آردوینو با رله چراغ را روشن می‌کند. یک مقدار آستانه با پتانسیومتر تنظیم می‌شود و روشن/خاموش با تاخیر (هیسترزیس) انجام می‌گیرد.',
    modules: ['Arduino UNO R3', 'فتوسل LDR', 'مقاومت ۱۰ کیلو‌اهم', 'ماژول رله ۵ ولت', 'پتانسیومتر ۱۰ کیلو‌اهم', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LDR', toPin: '1', color: C.vcc },
      { from: 'LDR', fromPin: '2', to: 'UNO', toPin: 'A0', color: C.sig },
      { from: 'UNO', fromPin: 'A0', to: 'R1 10k', toPin: '1', color: C.sig },
      { from: 'R1 10k', fromPin: '2', to: 'UNO', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: C.gnd },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A1', color: C.sig },
      { from: 'UNO', fromPin: 'D8', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'تقسیم مقاومتی LDR را بساز', d: 'یک سر LDR به ۵ ولت و سر دیگر با مقاومت ۱۰ کیلو‌اهم به GND. وسط را به A0 بده. هرچه تاریک‌تر، ولتاژ وسط کمتر می‌شود.' },
      { t: 'آستانه را با پتانسیومتر تنظیم کن', d: 'پتانسیومتر را بین ۵ ولت و GND بگذار و سر وسط را به A1 بده. با آن می‌شود حد تاریکی را تنظیم کرد.' },
      { t: 'رله را وصل کن', d: 'IN رله به D8، VCC و GND. چراغ ۲۲۰ ولتی را فقط با برق قطع به کنتاکت رله ببند.' },
      { t: 'هیسترزیس بگذار', d: 'برای اینکه رله با نویز کلید نزند، حد روشن را ۵۰ پایین‌تر و حد خاموش را ۵۰ بالاتر از آستانه بگذار.' },
      { t: 'LCD و تست', d: 'مقدار LDR و وضعیت رله را نشان بده. با پوشاندن LDR رله را روشن و با نور گوشی خاموش کن.' }
    ],
    code: `// چراغ شب با LDR و رله — آردوینو UNO
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define LDR_PIN A0
#define POT_PIN A1
#define RELAY_PIN 8
bool lampOn = false;

void setup() {
  Serial.begin(9600);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  lcd.init(); lcd.backlight();
  lcd.print("Night light");
  delay(1200);
  lcd.clear();
}

void loop() {
  int light = analogRead(LDR_PIN);
  int threshold = analogRead(POT_PIN);
  if (!lampOn && light < threshold - 50) lampOn = true;
  if (lampOn && light > threshold + 50) lampOn = false;
  digitalWrite(RELAY_PIN, lampOn ? HIGH : LOW);

  lcd.setCursor(0, 0);
  lcd.print("Light: "); lcd.print(light); lcd.print("    ");
  lcd.setCursor(0, 1);
  lcd.print("thr:"); lcd.print(threshold); lcd.print(" ");
  lcd.print(lampOn ? "ON " : "OFF");
  delay(300);
}`
  },
  {
    id: 'uno-water-level',
    t: 'سطح آب مخزن با سنسور سیمی',
    icon: '💧', level: 'مبتدی', board: 'Arduino UNO R3', time: '۳۵ دقیقه', scene: 'iotunowater',
    desc: 'سنسور سیمی سطح آب مقدار آنالوگ می‌دهد. آردوینو درصد پرشدگی مخزن را روی LCD نشان می‌دهد و در سطح کم با بوق هشدار می‌دهد.',
    modules: ['Arduino UNO R3', 'سنسور سطح آب سیمی', 'LCD 16x2 I2C', 'بوق فعال ۵ ولت', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'WATER', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'WATER', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A0', to: 'WATER', toPin: 'SIG', color: C.sig },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: C.sig },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: C.gnd }
    ],
    steps: [
      { t: 'سنسور را در مخزن بگذار', d: 'سنسور را عمودی در مخزن بگذار طوری که خط بالا نزدیک لبه‌ی آب پر و خط پایین نزدیک کف باشد. VCC به ۵ ولت، GND به GND و SIG به A0.' },
      { t: 'دو مقدار کالیبراسیون بگیر', d: 'مقدار خام در هوای خشک (خالی) و در آب پر را بخوان و در کد EMPTY و FULL بگذار. درصد = map(مقدار، EMPTY، FULL، ۰، ۱۰۰).' },
      { t: 'LCD را وصل کن', d: 'LCD با آداپتور I2C روی A4/A5. درصد را با یک رقم اعشار نشان بده.' },
      { t: 'بوق سطح کم را وصل کن', d: 'بوق مثبت به D8 و منفی به GND. زیر ۲۰ درصد بوق کوتاه بزن.' },
      { t: 'تست', d: 'سنسور را در لیوان آب بگذار و ببین عدد بالا می‌رود. اگر پرید، سیم‌ها را تمیز و خشک کن.' }
    ],
    code: `// سطح آب مخزن با سنسور سیمی — آردوینو UNO
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define WATER_PIN A0
#define BUZZER 8
const int EMPTY = 100;    // مقدار خام در خشکی
const int FULL = 600;     // مقدار خام در آب پر

void setup() {
  Serial.begin(9600);
  pinMode(BUZZER, OUTPUT);
  lcd.init(); lcd.backlight();
  lcd.print("Water level");
  delay(1200);
  lcd.clear();
}

void loop() {
  int raw = analogRead(WATER_PIN);
  int pct = constrain(map(raw, EMPTY, FULL, 0, 100), 0, 100);
  lcd.setCursor(0, 0);
  lcd.print("Level: "); lcd.print(pct); lcd.print(" %   ");
  lcd.setCursor(0, 1);
  if (pct < 20) {
    lcd.print("LOW LEVEL!      ");
    tone(BUZZER, 900, 150);
  } else {
    lcd.print("ok              ");
  }
  Serial.print("raw="); Serial.print(raw); Serial.print(" pct="); Serial.println(pct);
  delay(500);
}`
  },
  {
    id: 'uno-temp-tone',
    t: 'نمایش دما با سنسور LM35 و تبدیل به رنگ LED',
    icon: '🔆', level: 'مبتدی', board: 'Arduino UNO R3', time: '۲۵ دقیقه', scene: 'iotunolm35',
    desc: 'سنسور LM35 دما را به ولتاژ خطی تبدیل می‌کند (۱۰ میلی‌ولت به ازای هر درجه). آردوینو دما را می‌خواند و LED RGB را از آبی (سرد) تا قرمز (گرم) رنگ می‌کند.',
    modules: ['Arduino UNO R3', 'سنسور LM35', 'LED RGB', 'سه مقاومت ۲۲۰ اهم', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LM35', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LM35', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A0', to: 'LM35', toPin: 'OUT', color: C.sig },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'RGB', toPin: 'R', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'D10', to: 'R2 220', toPin: '1', color: C.sig },
      { from: 'R2 220', fromPin: '2', to: 'RGB', toPin: 'G', color: C.ok },
      { from: 'UNO', fromPin: 'D11', to: 'R3 220', toPin: '1', color: C.sig },
      { from: 'R3 220', fromPin: '2', to: 'RGB', toPin: 'B', color: C.i2c },
      { from: 'UNO', fromPin: 'GND', to: 'RGB', toPin: 'K', color: C.gnd },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'LM35 را وصل کن', d: 'پایه‌ی ۱ به ۵ ولت، پایه‌ی ۳ به GND و پایه‌ی ۲ (خروجی) به A0. با نگاه از بالا به سطح صاف، پایه‌ها چپ به راست: VCC، OUT، GND.' },
      { t: 'دما را حساب کن', d: 'مقدار ADC را بخوان و ولتاژ = مقدار × ۵ ÷ ۱۰۲۴. چون هر ۱۰ میلی‌ولت یک درجه است، دما = ولتاژ × ۱۰۰.' },
      { t: 'LED RGB را وصل کن', d: 'سه پایه‌ی RGB با مقاومت ۲۲۰ اهم به D9 (R)، D10 (G) و D11 (B). کاتد مشترک به GND.' },
      { t: 'رنگ را به دما وصل کن', d: 'در دمای ۱۰ درجه آبی، ۲۵ درجه سبز و ۳۵ درجه قرمز. بین این‌ها مقدار کانال‌ها را خطی عوض کن.' },
      { t: 'LCD و تست', d: 'دما را روی LCD نشان بده. با گرفتن سنسور در دست دما بالا می‌رود و رنگ LED به قرمز می‌رود.' }
    ],
    code: `// دما با LM35 و رنگ LED — آردوینو UNO
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
#define LM35_PIN A0
#define R_PIN 9
#define G_PIN 10
#define B_PIN 11

void setup() {
  Serial.begin(9600);
  pinMode(R_PIN, OUTPUT); pinMode(G_PIN, OUTPUT); pinMode(B_PIN, OUTPUT);
  lcd.init(); lcd.backlight();
  lcd.print("LM35 thermometer");
  delay(1200);
  lcd.clear();
}

void loop() {
  int raw = analogRead(LM35_PIN);
  float volts = raw * 5.0 / 1024.0;
  float temp = volts * 100.0;

  // نقشه‌ی دما ۱۰ تا ۳۵ درجه به رنگ آبی تا قرمز
  int t = constrain((int)temp, 10, 35);
  int r = map(t, 10, 35, 0, 255);
  int b = map(t, 10, 35, 255, 0);
  int g = 0;
  analogWrite(R_PIN, r);
  analogWrite(G_PIN, g);
  analogWrite(B_PIN, b);

  lcd.setCursor(0, 0);
  lcd.print("Temp: "); lcd.print(temp, 1); lcd.print(" C ");
  Serial.println(temp);
  delay(400);
}`
  },
  {
    id: 'mega-robot-arm',
    t: 'بازوی رباتیک ۴ درجه‌آزادی با آردوینو مگا',
    icon: '🦾', level: 'پیشرفته', board: 'Arduino Mega 2560', time: '۹۰ دقیقه', scene: 'iotmegaarm',
    desc: 'بازوی رباتیک با چهار سروو (پایه، بازو، ساعد، پنجه) با آردوینو مگا ساخته می‌شود. چهار پتانسیومتر هر مفصل را کنترل می‌کند و وضعیت روی LCD نشان داده می‌شود.',
    modules: ['Arduino Mega 2560', 'چهار سروو MG996R', 'چهار پتانسیومتر ۱۰ کیلو‌اهم', 'LCD 20x4 I2C', 'منبع ۵ ولت ۶ آمپر'],
    wires: [
      { from: 'MEGA', fromPin: '5V', to: 'SERVOS', toPin: 'VCC', color: C.vcc },
      { from: 'MEGA', fromPin: 'GND', to: 'SERVOS', toPin: 'GND', color: C.gnd },
      { from: 'MEGA', fromPin: 'D9', to: 'SERVOS', toPin: 'BASE', color: C.sig },
      { from: 'MEGA', fromPin: 'D10', to: 'SERVOS', toPin: 'SHOULDER', color: C.sig },
      { from: 'MEGA', fromPin: 'D11', to: 'SERVOS', toPin: 'ELBOW', color: C.sig },
      { from: 'MEGA', fromPin: 'D12', to: 'SERVOS', toPin: 'GRIPPER', color: C.sig },
      { from: 'MEGA', fromPin: '5V', to: 'POT', toPin: '1', color: C.vcc },
      { from: 'MEGA', fromPin: 'GND', to: 'POT', toPin: '3', color: C.gnd },
      { from: 'POT', fromPin: '2', to: 'MEGA', toPin: 'A0', color: C.sig },
      { from: 'MEGA', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'MEGA', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'MEGA', fromPin: 'D20', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'MEGA', fromPin: 'D21', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سرووها را به برد وصل کن', d: 'سیم سیگنال چهار سروو را به D9 (پایه)، D10 (بازو)، D11 (ساعد) و D12 (پنجه) بده. تغذیه‌ی سرووها را از منبع ۵ ولت ۶ آمپر جدا بگیر و GND را با برد مشترک کن.' },
      { t: 'پتانسیومترها را وصل کن', d: 'چهار پتانسیومتر بین ۵ ولت و GND بگذار و سر وسط آن‌ها را به A0 تا A3 بده. هر کدام یک مفصل را کنترل می‌کند.' },
      { t: 'محدوده‌ی هر مفصل را محدود کن', d: 'برای هر سروو کمینه و بیشینه‌ی مکانیکی را با constrain در کد بگذار تا به بدنه و سیم آسیب نرسد (مثلاً ۲۰ تا ۱۶۰).' },
      { t: 'حرکت نرم و هم‌زمان', d: 'مقدار فعلی را به سمت هدف حرکت بده (مثلاً ۲ درجه در هر ۲۰ میلی‌ثانیه) تا حرکت پرشی نباشد. سرووهای پرشی به گیربکس فشار می‌آورند.' },
      { t: 'LCD و ذخیره‌ی وضعیت', d: 'زاویه‌ی چهار مفصل را روی LCD 20x4 نشان بده و با دکمه‌ای می‌توانی وضعیت را ذخیره و بعد بازخوانی کنی.' }
    ],
    code: `// بازوی رباتیک 4 درجه‌آزادی — آردوینو MEGA 2560
// نصب: Servo, LiquidCrystal_I2C
#include <Servo.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

Servo base, shoulder, elbow, gripper;
LiquidCrystal_I2C lcd(0x27, 20, 4);
const int SERVO_PIN[4] = {9, 10, 11, 12};
const int POT_PIN[4] = {A0, A1, A2, A3};
const int MIN_ANG[4] = {20, 20, 20, 30};
const int MAX_ANG[4] = {160, 160, 160, 150};
int cur[4] = {90, 90, 90, 90};
Servo *servos[4] = {&base, &shoulder, &elbow, &gripper};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) { servos[i]->attach(SERVO_PIN[i]); servos[i]->write(cur[i]); }
  lcd.init(); lcd.backlight();
  lcd.print("Robot arm ready");
  delay(1000);
  lcd.clear();
}

void loop() {
  for (int i = 0; i < 4; i++) {
    int target = map(analogRead(POT_PIN[i]), 0, 1023, MIN_ANG[i], MAX_ANG[i]);
    if (target > cur[i]) cur[i] = min(cur[i] + 2, target);
    else if (target < cur[i]) cur[i] = max(cur[i] - 2, target);
    servos[i]->write(cur[i]);
  }
  lcd.setCursor(0, 0); lcd.print("base:"); lcd.print(cur[0]); lcd.print("   ");
  lcd.setCursor(0, 1); lcd.print("shld:"); lcd.print(cur[1]); lcd.print("   ");
  lcd.setCursor(0, 2); lcd.print("elbo:"); lcd.print(cur[2]); lcd.print("   ");
  lcd.setCursor(0, 3); lcd.print("grip:"); lcd.print(cur[3]); lcd.print("   ");
  delay(20);
}`
  },
  {
    id: 'mega-multi-ultrasonic',
    t: 'ربات با چهار سنسور فاصله و نمایش موانع',
    icon: '🤖', level: 'پیشرفته', board: 'Arduino Mega 2560', time: '۸۰ دقیقه', scene: 'iotmegaultra',
    desc: 'چهار سنسور HC-SR04 دور ربات نصب می‌شوند و آردوینو فاصله‌ی چهار جهت را می‌سنجد. موتورهای چپ و راست با درایور L298N حرکت می‌کنند و ربات از موانع دوری می‌کند.',
    modules: ['Arduino Mega 2560', 'چهار سنسور HC-SR04', 'درایور L298N', 'دو موتور گیربکس DC', 'باتری ۷.۴ ولت', 'LCD 20x4 I2C'],
    wires: [
      { from: 'MEGA', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: C.vcc },
      { from: 'MEGA', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: C.gnd },
      { from: 'MEGA', fromPin: 'D2', to: 'HC-SR04', toPin: 'TRIG_F', color: C.sig },
      { from: 'MEGA', fromPin: 'D3', to: 'HC-SR04', toPin: 'ECHO_F', color: C.sig },
      { from: 'MEGA', fromPin: 'D4', to: 'HC-SR04', toPin: 'TRIG_L', color: C.sig },
      { from: 'MEGA', fromPin: 'D5', to: 'HC-SR04', toPin: 'ECHO_L', color: C.sig },
      { from: 'MEGA', fromPin: 'D6', to: 'HC-SR04', toPin: 'TRIG_R', color: C.sig },
      { from: 'MEGA', fromPin: 'D7', to: 'HC-SR04', toPin: 'ECHO_R', color: C.sig },
      { from: 'MEGA', fromPin: 'D8', to: 'HC-SR04', toPin: 'TRIG_B', color: C.sig },
      { from: 'MEGA', fromPin: 'D9', to: 'HC-SR04', toPin: 'ECHO_B', color: C.sig },
      { from: 'MEGA', fromPin: 'D22', to: 'L298N', toPin: 'IN1', color: C.sig },
      { from: 'MEGA', fromPin: 'D23', to: 'L298N', toPin: 'IN2', color: C.sig },
      { from: 'MEGA', fromPin: 'D24', to: 'L298N', toPin: 'IN3', color: C.sig },
      { from: 'MEGA', fromPin: 'D25', to: 'L298N', toPin: 'IN4', color: C.sig },
      { from: 'MEGA', fromPin: 'D10', to: 'L298N', toPin: 'ENA', color: C.ok },
      { from: 'MEGA', fromPin: 'D11', to: 'L298N', toPin: 'ENB', color: C.ok },
      { from: 'BAT', fromPin: '+7.4V', to: 'L298N', toPin: '12V', color: C.warn },
      { from: 'BAT', fromPin: 'GND', to: 'L298N', toPin: 'GND', color: C.gnd },
      { from: 'MEGA', fromPin: 'GND', to: 'L298N', toPin: 'GND', color: C.gnd }
    ],
    steps: [
      { t: 'چهار سنسور را دور ربات ببند', d: 'سنسور جلو به D2/D3، چپ به D4/D5، راست به D6/D7 و عقب به D8/D9 (TRIG/ECHO). هر سنسور را ۴۵ درجه به سمت بیرون نصب کن تا هم را نبینند.' },
      { t: 'درایور موتور را وصل کن', d: 'IN1 تا IN4 به D22 تا D25 و ENA/ENB به D10 و D11 (برای PWM سرعت). موتور چپ به OUT1/OUT2 و راست به OUT3/OUT4. تغذیه‌ی موتور از باتری ۷.۴ ولت.' },
      { t: 'GND‌ها را مشترک کن', d: 'GND باتری، درایور و آردوینو باید به هم وصل باشند. بدون این، فرمان موتور درست کار نمی‌کند.' },
      { t: 'تابع سنجش فاصله را بنویس', d: 'برای هر سنسور یک تابع بگیر که پالس TRIG بدهد و با pulseIn مدت ECHO را بخواند. فاصله = مدت × ۰.۰۳۴۳ ÷ ۲.' },
      { t: 'منطق دوری از مانع', d: 'اگر جلو باز است، جلو برو. اگر مانع نزدیک بود، توقف کن؛ اگر چپ بازتر است، بچرخ چپ و گرنه راست. فاصله‌ها را روی LCD نشان بده.' }
    ],
    code: `// ربات با 4 سنسور فاصله — آردوینو MEGA 2560
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 20, 4);
const int TRIG[4] = {2, 4, 6, 8};      // جلو، چپ، راست، عقب
const int ECHO[4] = {3, 5, 7, 9};
const int IN1 = 22, IN2 = 23, IN3 = 24, IN4 = 25, ENA = 10, ENB = 11;
const int SAFE_CM = 25;

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) { pinMode(TRIG[i], OUTPUT); pinMode(ECHO[i], INPUT); }
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  pinMode(ENA, OUTPUT); pinMode(ENB, OUTPUT);
  analogWrite(ENA, 180); analogWrite(ENB, 180);
  lcd.init(); lcd.backlight();
}

float distCm(int i) {
  digitalWrite(TRIG[i], LOW); delayMicroseconds(2);
  digitalWrite(TRIG[i], HIGH); delayMicroseconds(10);
  digitalWrite(TRIG[i], LOW);
  unsigned long d = pulseIn(ECHO[i], HIGH, 30000);
  return d * 0.0343 / 2.0;
}

void drive(bool left, bool right) {
  digitalWrite(IN1, left); digitalWrite(IN2, !left);
  digitalWrite(IN3, right); digitalWrite(IN4, !right);
}

void loop() {
  float f = distCm(0), l = distCm(1), r = distCm(2);
  if (f > SAFE_CM) drive(true, true);
  else if (l > r) drive(false, true);
  else drive(true, false);

  lcd.setCursor(0, 0); lcd.print("F:"); lcd.print(f, 0); lcd.print("  ");
  lcd.setCursor(0, 1); lcd.print("L:"); lcd.print(l, 0); lcd.print("  ");
  lcd.setCursor(0, 2); lcd.print("R:"); lcd.print(r, 0); lcd.print("  ");
  Serial.print("F="); Serial.print(f); Serial.print(" L="); Serial.print(l); Serial.print(" R="); Serial.println(r);
  delay(120);
}`
  },
  {
    id: 'mega-keypad-calculator',
    t: 'ماشین‌حساب با صفحه‌کلید ۴×۴ و LCD (مگا)',
    icon: '🧮', level: 'متوسط', board: 'Arduino Mega 2560', time: '۶۰ دقیقه', scene: 'iotmegacalc',
    desc: 'صفحه‌کلید ۴×۴ عددها و عملگرها را می‌گیرد و آردوینو محاسبه را انجام می‌دهد و روی LCD 20x4 نشان می‌دهد. تمرین خوبی برای خواندن صفحه‌کلید و کار با رشته‌ها.',
    modules: ['Arduino Mega 2560', 'صفحه‌کلید ماتریسی 4x4', 'LCD 20x4 I2C', 'منبع ۵ ولت'],
    wires: [
      { from: 'MEGA', fromPin: 'D2', to: 'KEYPAD', toPin: 'R1', color: C.sig },
      { from: 'MEGA', fromPin: 'D3', to: 'KEYPAD', toPin: 'R2', color: C.sig },
      { from: 'MEGA', fromPin: 'D4', to: 'KEYPAD', toPin: 'R3', color: C.sig },
      { from: 'MEGA', fromPin: 'D5', to: 'KEYPAD', toPin: 'R4', color: C.sig },
      { from: 'MEGA', fromPin: 'D6', to: 'KEYPAD', toPin: 'C1', color: C.i2c },
      { from: 'MEGA', fromPin: 'D7', to: 'KEYPAD', toPin: 'C2', color: C.i2c },
      { from: 'MEGA', fromPin: 'D8', to: 'KEYPAD', toPin: 'C3', color: C.i2c },
      { from: 'MEGA', fromPin: 'D9', to: 'KEYPAD', toPin: 'C4', color: C.i2c },
      { from: 'MEGA', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'MEGA', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'MEGA', fromPin: 'D20', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'MEGA', fromPin: 'D21', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'صفحه‌کلید را وصل کن', d: 'چهار سطر به D2 تا D5 و چهار ستون به D6 تا D9. نقشه‌ی کلیدها را در کد بگذار (۰ تا ۹، +، -، ×، ÷، =، C).' },
      { t: 'LCD را وصل کن', d: 'LCD 20x4 با آداپتور I2C روی SDA=D20 و SCL=D21 (در مگا I²C روی ۲۰ و ۲۱ است، نه A4/A5).' },
      { t: 'کتابخانه‌ی Keypad را نصب کن', d: 'کتابخانه‌ی Keypad و LiquidCrystal_I2C را نصب کن. نقشه‌ی کلیدها را در keypad بساز.' },
      { t: 'ورودی عدد را جمع کن', d: 'رقم‌ها را در یک متغیر عددی جمع کن (num = num × ۱۰ + رقم). با عملگر، عدد اول را در a نگه دار و عملگر را ذخیره کن.' },
      { t: 'محاسبه و نمایش', d: 'با =، عملگر را انجام بده و نتیجه را نشان بده. با C همه چیز پاک شود. تقسیم بر صفر را خطا نشان بده.' }
    ],
    code: `// ماشین‌حساب با صفحه‌کلید 4x4 و LCD — آردوینو MEGA
// نصب: Keypad, LiquidCrystal_I2C
#include <Keypad.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 20, 4);
const char KEYS[4][4] = {
  {'7','8','9','/'}, {'4','5','6','*'}, {'1','2','3','-'}, {'C','0','=','+'}
};
byte rowPins[4] = {2, 3, 4, 5};
byte colPins[4] = {6, 7, 8, 9};
Keypad kp = Keypad(makeKeymap(KEYS), rowPins, colPins, 4, 4);

long a = 0, num = 0;
char op = 0;
bool hasResult = false;

void show(String line) {
  lcd.setCursor(0, 0); lcd.print("Calc                ");
  lcd.setCursor(0, 1); lcd.print(line); lcd.print("               ");
}

void setup() {
  Serial.begin(9600);
  lcd.init(); lcd.backlight();
  show("ready");
}

void loop() {
  char k = kp.getKey();
  if (!k) return;
  if (k >= '0' && k <= '9') {
    num = num * 10 + (k - '0');
    show(String(num));
  } else if (k == 'C') {
    a = 0; num = 0; op = 0; hasResult = false;
    show("0");
  } else if (k == '=') {
    long res = 0;
    if (op == '+') res = a + num;
    else if (op == '-') res = a - num;
    else if (op == '*') res = a * num;
    else if (op == '/') res = (num == 0) ? 0 : a / num;
    else res = num;
    lcd.setCursor(0, 2); lcd.print("= "); lcd.print(res); lcd.print("   ");
    num = res; hasResult = true;
  } else {
    a = num; num = 0; op = k; hasResult = false;
    lcd.setCursor(0, 2); lcd.print("op "); lcd.print(k); lcd.print("   ");
  }
  delay(60);
}`
  },
  {
    id: 'mega-8relay-board',
    t: 'تابلو ۸ رله با سریال و LCD (مگا)',
    icon: '🔲', level: 'متوسط', board: 'Arduino Mega 2560', time: '۷۰ دقیقه', scene: 'iotmegarelay',
    desc: 'آردوینو مگا هشت رله را کنترل می‌کند و با فرمان‌های سریال (مثلاً R1ON) یا دکمه‌های روی تابلو آن‌ها را روشن و خاموش می‌کند. وضعیت هر رله روی LCD 20x4 نشان داده می‌شود.',
    modules: ['Arduino Mega 2560', 'ماژول ۸ رله ۵ ولت', 'هشت کلید فشاری', 'LCD 20x4 I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'MEGA', fromPin: '5V', to: 'RELAY8', toPin: 'VCC', color: C.vcc },
      { from: 'MEGA', fromPin: 'GND', to: 'RELAY8', toPin: 'GND', color: C.gnd },
      { from: 'MEGA', fromPin: 'D22', to: 'RELAY8', toPin: 'IN1', color: C.sig },
      { from: 'MEGA', fromPin: 'D23', to: 'RELAY8', toPin: 'IN2', color: C.sig },
      { from: 'MEGA', fromPin: 'D24', to: 'RELAY8', toPin: 'IN3', color: C.sig },
      { from: 'MEGA', fromPin: 'D25', to: 'RELAY8', toPin: 'IN4', color: C.sig },
      { from: 'MEGA', fromPin: 'D26', to: 'RELAY8', toPin: 'IN5', color: C.sig },
      { from: 'MEGA', fromPin: 'D27', to: 'RELAY8', toPin: 'IN6', color: C.sig },
      { from: 'MEGA', fromPin: 'D28', to: 'RELAY8', toPin: 'IN7', color: C.sig },
      { from: 'MEGA', fromPin: 'D29', to: 'RELAY8', toPin: 'IN8', color: C.sig },
      { from: 'MEGA', fromPin: 'D2', to: 'BTN', toPin: '1', color: C.ok },
      { from: 'MEGA', fromPin: 'GND', to: 'BTN', toPin: '2', color: C.gnd },
      { from: 'MEGA', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: C.vcc },
      { from: 'MEGA', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: C.gnd },
      { from: 'MEGA', fromPin: 'D20', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'MEGA', fromPin: 'D21', to: 'LCD', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'هشت رله را وصل کن', d: 'IN1 تا IN8 ماژول به D22 تا D29 مگا. VCC ماژول به ۵ ولت و GND به GND. برای رله‌های ۲۲۰ ولتی از رله‌ی ۵ ولتی استاندارد استفاده کن و سیم بار را از کنتاکت‌ها بگذران.' },
      { t: 'دکمه‌ها را اضافه کن', d: 'هشت دکمه را بین D2 تا D9 و GND ببند با INPUT_PULLUP. هر دکمه یک رله را عوض می‌کند.' },
      { t: 'فرمان سریال را بنویس', d: 'دستور «R1ON»، «R1OFF» یا «ALLON» را از Serial بخوان و رله‌ی مربوط را عوض کن. یک دستور «STATUS» هم همه را برگرداند.' },
      { t: 'LCD را وصل کن', d: 'LCD 20x4 با I2C روی D20/D21. وضعیت ۸ رله را در دو خط نشان بده (مثلاً 1:ON 2:OFF ...).' },
      { t: 'ایمنی تابلو', d: 'سمت ۲۲۰ ولت را در جعبه‌ی عایق با فیوز بگذار و کنتاکت‌ها را با پوشش عایق بپوشان. هرگز با برق روشن به تابلو دست نزن.' }
    ],
    code: `// تابلو 8 رله با سریال و LCD — آردوینو MEGA 2560
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 20, 4);
const int RELAY_PIN[8] = {22, 23, 24, 25, 26, 27, 28, 29};
bool state[8] = {false};
String cmd = "";

void showStatus() {
  lcd.setCursor(0, 0); lcd.print("Relay board 1-8     ");
  lcd.setCursor(0, 1);
  for (int i = 0; i < 4; i++) { lcd.print(i + 1); lcd.print(":"); lcd.print(state[i] ? "ON " : "OFF "); }
  lcd.setCursor(0, 2);
  for (int i = 4; i < 8; i++) { lcd.print(i + 1); lcd.print(":"); lcd.print(state[i] ? "ON " : "OFF "); }
}

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 8; i++) { pinMode(RELAY_PIN[i], OUTPUT); digitalWrite(RELAY_PIN[i], LOW); }
  lcd.init(); lcd.backlight();
  showStatus();
  Serial.println("commands: R1ON, R1OFF, ALLON, ALLOFF, STATUS");
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\\n' || c == '\\r') {
      cmd.trim();
      if (cmd.startsWith("R")) {
        int n = cmd.substring(1, 2).toInt();
        if (n >= 1 && n <= 8) {
          if (cmd.endsWith("ON")) state[n - 1] = true;
          if (cmd.endsWith("OFF")) state[n - 1] = false;
        }
      } else if (cmd == "ALLON") { for (int i = 0; i < 8; i++) state[i] = true; }
      else if (cmd == "ALLOFF") { for (int i = 0; i < 8; i++) state[i] = false; }
      for (int i = 0; i < 8; i++) digitalWrite(RELAY_PIN[i], state[i] ? HIGH : LOW);
      showStatus();
      Serial.println("ok: " + cmd);
      cmd = "";
    } else cmd += c;
  }
}`
  },
  {
    id: 'nodemcu-led-web',
    t: 'کنترل LED با وب‌سرور ESP8266 NodeMCU',
    icon: '🟦', level: 'مبتدی', board: 'ESP8266 NodeMCU V3', time: '۳۵ دقیقه', scene: 'iot8266web',
    desc: 'اولین پروژه‌ی اینترنت اشیا روی NodeMCU: برد به وای‌فای وصل می‌شود و وب‌سروری روی پورت ۸۰ می‌سازد که LED روی D5 را روشن و خاموش می‌کند. پایه‌ی همه‌ی پروژه‌های ESP8266.',
    modules: ['ESP8266 NodeMCU V3', 'LED قرمز', 'مقاومت ۲۲۰ اهم', 'کابل Micro-USB'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'R1 220', toPin: '1', color: C.vcc },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'LED', toPin: '-', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D5', to: 'LED', toPin: 'SIG', color: C.sig }
    ],
    steps: [
      { t: 'درایور USB را نصب کن', d: 'درایور CH340 را نصب کن تا پورت COM شناسایی شود. در آردوینو IDE برد NodeMCU 1.0 (ESP-12E) را انتخاب کن و سرعت ۱۱۵۲۰۰.' },
      { t: 'LED را وصل کن', d: 'D5 به پایه‌ی بلند LED از طریق مقاومت ۲۲۰ اهم و پایه‌ی کوتاه به GND. D5 همان GPIO14 است.' },
      { t: 'شبکه را در کد بگذار', d: 'نام و رمز وای‌فای را در SSID و PASSWORD بنویس. کد IP برد را در سریال چاپ می‌کند.' },
      { t: 'وب‌سرور را بساز', d: 'با ESP8266WebServer مسیرهای /on و /off را بساز که LED را عوض می‌کنند و یک صفحه‌ی ساده با دو دکمه برگردانند.' },
      { t: 'از مرورگر تست کن', d: 'IP چاپ‌شده را در مرورگر همان شبکه باز کن و دکمه‌ها را بزن. LED باید عوض شود.' }
    ],
    code: `// کنترل LED با وب‌سرور — ESP8266 NodeMCU
// نصب: ESP8266 board package
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>

const char* SSID = "YOUR_WIFI";
const char* PASSWORD = "YOUR_PASS";
#define LED_PIN D5
ESP8266WebServer server(80);
bool ledOn = false;

String page() {
  return String("<!DOCTYPE html><html lang='fa' dir='rtl'><head><meta charset='utf-8'>"
    "<title>NodeMCU LED</title></head><body style='background:#0b111c;color:#eef4ff;text-align:center;font-family:sans-serif;padding:40px'>"
    "<h1>LED NodeMCU</h1><h2>" + (ledOn ? "روشن" : "خاموش") + "</h2>"
    "<p><a href='/on' style='font-size:24px;color:#34c97a'>روشن</a> | "
    "<a href='/off' style='font-size:24px;color:#f2635a'>خاموش</a></p></body></html>");
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println();
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/on", []() { ledOn = true; digitalWrite(LED_PIN, HIGH); server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/off", []() { ledOn = false; digitalWrite(LED_PIN, LOW); server.send(200, "text/html; charset=utf-8", page()); });
  server.begin();
}

void loop() {
  server.handleClient();
}`
  },
  {
    id: 'nodemcu-dht-mqtt',
    t: 'دما و رطوبت با NodeMCU و ارسال به MQTT',
    icon: '📡', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۵۰ دقیقه', scene: 'iot8266mqtt',
    desc: 'NodeMCU با DHT22 دما و رطوبت را می‌خواند و هر ۱۰ ثانیه با MQTT می‌فرستد. می‌شود با Node-RED یا Home Assistant نشان داد. ارزان‌ترین سنسور IoT خانگی.',
    modules: ['ESP8266 NodeMCU V3', 'DHT22 Temperature Humidity Sensor', 'مقاومت ۱۰ کیلو‌اهم', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D4', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: C.sig },
      { from: 'R1 10k', fromPin: '2', to: 'NODEMCU', toPin: '3V3', color: C.vcc },
      { from: 'NODEMCU', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سنسور DHT22 را وصل کن', d: 'VCC به 3V3، GND به GND و DATA به D4 (GPIO2). پول‌آپ ۱۰ کیلو‌اهم بین DATA و 3V3 بگذار.' },
      { t: 'OLED را وصل کن', d: 'SDA به D2 (GPIO4) و SCL به D1 (GPIO5) که پایه‌های پیش‌فرض I²C در NodeMCU هستند. VCC به 3V3.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'PubSubClient، DHT sensor library، Adafruit Unified Sensor و Adafruit SSD1306 را نصب کن.' },
      { t: 'شبکه و بروکر را تنظیم کن', d: 'SSID، رمز و آدرس سرور MQTT را در کد بگذار. برد به وای‌فای وصل می‌شود و با reconnect به بروکر وصل می‌شود.' },
      { t: 'ارسال و نمایش', d: 'هر ۱۰ ثانیه دما و رطوبت را به تاپیک‌های home/nodemcu/temp و home/nodemcu/hum بفرست و روی OLED نشان بده.' }
    ],
    code: `// دما و رطوبت با NodeMCU و MQTT — ESP8266
// نصب: PubSubClient, DHT sensor library, Adafruit SSD1306
#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

const char* SSID = "YOUR_WIFI";
const char* PASSWORD = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.10";

#define DHTPIN D4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WiFiClient net;
PubSubClient client(net);

void reconnect() {
  while (!client.connected()) {
    if (client.connect("nodemcu-dht")) { Serial.println("MQTT connected"); }
    else { Serial.print("MQTT fail rc="); Serial.println(client.state()); delay(2000); }
  }
}

void setup() {
  Serial.begin(115200);
  dht.begin();
  Wire.begin(D2, D1);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  client.setServer(MQTT_HOST, 1883);
}

void loop() {
  if (!client.connected()) reconnect();
  client.loop();
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { delay(2000); return; }
  client.publish("home/nodemcu/temp", String(t, 1).c_str());
  client.publish("home/nodemcu/hum", String(h, 1).c_str());
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("NodeMCU DHT22");
  oled.setTextSize(2); oled.setCursor(0, 20); oled.print(t, 1); oled.print(" C");
  oled.setCursor(0, 44); oled.print(h, 1); oled.print(" %");
  oled.display();
  delay(10000);
}`
  },
  {
    id: 'nodemcu-relay-timer',
    t: 'رله زمان‌دار با NodeMCU و NTP',
    icon: '⏲️', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۵۵ دقیقه', scene: 'iot8266timer',
    desc: 'NodeMCU ساعت را از اینترنت می‌گیرد و رله را در ساعت‌های تعیین‌شده روشن و خاموش می‌کند. برای چراغ آکواریوم، پمپ گلدان یا چراغ حیاط عالی است.',
    modules: ['ESP8266 NodeMCU V3', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'NODEMCU', fromPin: 'D5', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'NODEMCU', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'رله را وصل کن', d: 'IN رله به D5 (GPIO14)، VCC به VIN (۵ ولت) و GND به GND. بار ۲۲۰ ولتی را فقط با برق قطع به کنتاکت رله ببند.' },
      { t: 'OLED را وصل کن', d: 'SDA به D2 و SCL به D1 با تغذیه‌ی 3V3. ساعت و وضعیت رله را روی آن نشان بده.' },
      { t: 'ساعت را از NTP بگیر', d: 'با configTime و getLocalTime ساعت را از سرور NTP بگیر و منطقه‌ی زمانی ایران را با تنظیم offset (۳.۵ ساعت = ۱۲۶۰۰ ثانیه) اعمال کن.' },
      { t: 'بازه‌های روشن/خاموش را بگذار', d: 'مثلاً روشن در ۰۸:۰۰ و خاموش در ۱۸:۰۰. با مقایسه‌ی ساعت و دقیقه تصمیم بگیر.' },
      { t: 'تست', d: 'بازه را برای ۲ دقیقه بعد بگذار و ببین رله سر وقت می‌کشد. ساعت روی OLED را با گوشی مقایسه کن.' }
    ],
    code: `// رله زمان‌دار با NTP — ESP8266 NodeMCU
// نصب: Adafruit SSD1306
#include <ESP8266WiFi.h>
#include <time.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

const char* SSID = "YOUR_WIFI";
const char* PASSWORD = "YOUR_PASS";
#define RELAY_PIN D5
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int ON_HOUR = 8, ON_MIN = 0;
const int OFF_HOUR = 18, OFF_MIN = 0;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  Wire.begin(D2, D1);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  configTime(3 * 3600 + 1800, 0, "pool.ntp.org", "time.nist.gov");
  Serial.println("time synced");
}

void loop() {
  struct tm t;
  if (!getLocalTime(&t)) { delay(1000); return; }
  bool on = (t.tm_hour * 60 + t.tm_min >= ON_HOUR * 60 + ON_MIN) &&
            (t.tm_hour * 60 + t.tm_min < OFF_HOUR * 60 + OFF_MIN);
  digitalWrite(RELAY_PIN, on ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Timer relay");
  oled.setTextSize(2); oled.setCursor(0, 18);
  oled.printf("%02d:%02d:%02d", t.tm_hour, t.tm_min, t.tm_sec);
  oled.setTextSize(1); oled.setCursor(0, 48);
  oled.print(on ? "RELAY ON" : "relay off");
  oled.display();
  delay(500);
}`
  },
  {
    id: 'nodemcu-pir-telegram',
    t: 'هشدار حرکت با NodeMCU و پیام تلگرام',
    icon: '📲', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۵۰ دقیقه', scene: 'iot8266tg',
    desc: 'سنسور PIR حرکت را می‌بیند و NodeMCU با API ربات تلگرام پیام می‌فرستد. کلید ربات و شناسه‌ی چت در کد قرار می‌گیرد و پیام در گوشی می‌رسد.',
    modules: ['ESP8266 NodeMCU V3', 'PIR HC-SR501', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'NODEMCU', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D5', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'NODEMCU', fromPin: 'D6', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
    ],
    steps: [
      { t: 'ربات تلگرام بساز', d: 'در تلگرام به BotFather پیام بده و یک ربات بساز. توکن را بردار. بعد به ربات پیام بده و با مرورگر api.telegram.org/bot<TOKEN>/getUpdates شناسه‌ی چت (chat_id) را بگیر.' },
      { t: 'PIR را وصل کن', d: 'VCC به VIN (۵ ولت)، GND به GND و OUT به D5 (GPIO14). سنسور ۵۰ ثانیه کالیبراسیون می‌خواهد.' },
      { t: 'کتابخانه‌ی UniversalTelegramBot را نصب کن', d: 'کتابخانه‌ی UniversalTelegramBot (از Arduino Library Manager) و وابستگی ArduinoJson را نصب کن.' },
      { t: 'در کد توکن را بگذار', d: 'توکن و chat_id را در کد قرار بده. با WiFiClientSecure و setInsecure به api.telegram.org وصل شو.' },
      { t: 'ضد‌تکرار پیام', d: 'برای اینکه پشت‌سرهم پیام نرود، بین دو پیام حداقل ۶۰ ثانیه فاصله بگذار. با حرکت دست تست کن.' }
    ],
    code: `// هشدار حرکت با NodeMCU و تلگرام — ESP8266
// نصب: UniversalTelegramBot, ArduinoJson
#include <ESP8266WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>

const char* SSID = "YOUR_WIFI";
const char* PASSWORD = "YOUR_PASS";
const char* BOT_TOKEN = "YOUR_BOT_TOKEN";
const char* CHAT_ID = "YOUR_CHAT_ID";

#define PIR_PIN D5
#define LED_PIN D6
WiFiClientSecure client;
UniversalTelegramBot bot(BOT_TOKEN, client);
unsigned long lastMsg = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  client.setInsecure();
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("connected");
}

void loop() {
  if (digitalRead(PIR_PIN) == HIGH && millis() - lastMsg > 60000) {
    lastMsg = millis();
    digitalWrite(LED_PIN, HIGH);
    bot.sendMessage(CHAT_ID, "Motion detected on NodeMCU!", "");
    Serial.println("alert sent");
    delay(2000);
    digitalWrite(LED_PIN, LOW);
  }
  delay(200);
}`
  }
];
