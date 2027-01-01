// داده‌ی پروژه‌های تازه‌ی اینترنت اشیا — بخش ۱ (ESP32)
// هر پروژه: شناسه، عنوان، آیکون، سطح، برد، زمان، صحنه، توضیح، ماژول‌ها، سیم‌کشی، ۵ گام و سورس کد کامل.
// پایه‌ها بر اساس نقشه‌ی پایه‌ی بردها انتخاب شده‌اند (ESP32 DevKit V1: I²C روی GPIO21/22، SPI روی 5/18/19/23،
// ADC1 روی GPIO32…39، پایه‌های خروجی‌پذیر GPIO2/4/5/13/14/16/17/25/26/27/32/33).

const C = { vcc: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', scl: '#9b5de5', ok: '#34c97a', warn: '#f4a259' };

module.exports = [
  {
    id: 'esp32-bme680-env',
    t: 'ایستگاه کیفیت هوای داخلی با BME680',
    icon: '🌫️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotbme680',
    desc: 'سنسور BME680 دما، رطوبت، فشار و مقاومت گاز را می‌خواند و شاخص کیفیت هوای داخل اتاق را روی OLED نشان می‌دهد. اگر هوا سنگین شد، LED هشدار روشن می‌شود و مقدارها روی MQTT می‌روند.',
    modules: ['ESP32 DevKit V1', 'BME680 Temperature Humidity Pressure Gas Sensor', 'OLED SSD1306 0.96" I2C', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BME680', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'BME680', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'BME680', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'BME680', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
    ],
    steps: [
      { t: 'سنسور را روی I²C وصل کن', d: 'VCC به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس BME680 معمولاً 0x76 یا 0x77 است؛ با اسکچ i2c_scanner یکی را ببین.' },
      { t: 'OLED را هم روی همان گذرگاه بگذار', d: 'نمایشگر SSD1306 آدرس 0x3C دارد و می‌تواند با سنسور روی یک جفت سیم SDA/SCL بنشیند. هر دو را به ۳.۳ ولت بده، نه ۵ ولت.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'در Arduino IDE از Library Manager این‌ها را نصب کن: Adafruit BME680 Library، Adafruit SSD1306، Adafruit GFX، Adafruit Unified Sensor.' },
      { t: 'سنسور را گرم و کالیبره کن', d: 'هیتر داخلی BME680 باید چند دقیقه روشن بماند تا خواندن گاز پایدار شود. مقدار مقاومت گاز در هوای پاک را یادداشت کن؛ همان مبنای شاخص کیفیت است.' },
      { t: 'حد هشدار را تنظیم کن', d: 'اگر مقاومت گاز از حد پایه کمتر شد، LED را روشن کن و پیام MQTT بفرست. حد را حدود ۳۰ درصد پایین‌تر از مقدار هوای پاک بگذار.' }
    ],
    code: `// ایستگاه کیفیت هوای داخلی با BME680 — ESP32
// نصب: Adafruit BME680 Library, Adafruit SSD1306, Adafruit GFX, Adafruit Unified Sensor
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME680.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_BME680 bme;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define LED_PIN 26

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Wire.begin(21, 22);
  if (!bme.begin(0x76)) { Serial.println("BME680 not found - check 0x76/0x77"); }
  bme.setTemperatureOversampling(BME680_OS_8X);
  bme.setHumidityOversampling(BME680_OS_2X);
  bme.setPressureOversampling(BME680_OS_4X);
  bme.setIIRFilterSize(BME680_FILTER_SIZE_3);
  bme.setGasHeater(320, 150);          // ۳۲۰ درجه، ۱۵۰ میلی‌ثانیه
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  if (!bme.performReading()) { Serial.println("read failed"); delay(1000); return; }

  float t = bme.temperature;
  float h = bme.humidity;
  float p = bme.pressure / 100.0;      // هکتوپاسکال
  float gas = bme.gas_resistance / 1000.0;   // کیلواهم

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Air quality");
  oled.setTextSize(2);
  oled.setCursor(0, 14); oled.print(t, 1); oled.print(" C");
  oled.setCursor(0, 34); oled.print(h, 0); oled.print(" %");
  oled.setTextSize(1);
  oled.setCursor(0, 54); oled.print("P "); oled.print(p, 0); oled.print(" hPa  G "); oled.print(gas, 0); oled.print("k");
  oled.display();

  // هوای سنگین: مقاومت گاز کم می‌شود
  digitalWrite(LED_PIN, gas < 20.0 ? HIGH : LOW);
  Serial.printf("T=%.1f H=%.0f P=%.0f GAS=%.1fk\\n", t, h, p, gas);
  delay(2000);
}`
  },
  {
    id: 'esp32-veml-light',
    t: 'کنتور شدت نور محیط با VEML7700',
    icon: '☀️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotveml',
    desc: 'سنسور VEML7700 شدت نور را بر حسب لوکس می‌سنجد؛ ESP32 آن را روی OLED نشان می‌دهد و اگر نور اتاق کم شد، رله‌ی لامپ کمکی را روشن می‌کند. مناسب کنترل روشنایی خودکار.',
    modules: ['ESP32 DevKit V1', 'VEML7700 Ambient Light Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VEML7700', toPin: 'VIN', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'VEML7700', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VEML7700', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VEML7700', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd }
    ],
    steps: [
      { t: 'سنسور نور را وصل کن', d: 'VIN به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس I²C سنسور 0x10 است و با اسکنر I²C باید دیده شود.' },
      { t: 'OLED را اضافه کن', d: 'نمایشگر را با همان دو سیم SDA/SCL و آدرس 0x3C وصل کن. اگر هر دو یک آدرس داشته باشند خطا می‌دهد؛ آدرس‌ها باید متفاوت باشند.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit VEML7700 Library و Adafruit SSD1306 را از Library Manager نصب کن و کد را باز کن.' },
      { t: 'آستانه‌ی نور را تنظیم کن', d: 'سنسور را جلوی پنجره و بعد در گوشه‌ی تاریک اتاق بگذار و مقدار لوکس را بخوان. حد روشن‌کردن لامپ را حدود ۵۰ لوکس بگذار.' },
      { t: 'رله را وصل کن', d: 'IN رله به GPIO26 و VCC/GND به ۵ ولت برد. سمت ۲۲۰ ولت را فقط با برق قطع‌شده و در جعبه‌ی عایق ببند.' }
    ],
    code: `// کنتور شدت نور با VEML7700 — ESP32
#include <Wire.h>
#include <Adafruit_VEML7700.h>
#include <Adafruit_SSD1306.h>

Adafruit_VEML7700 veml;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define RELAY_PIN 26
#define LUX_THRESHOLD 50.0

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  if (!veml.begin()) Serial.println("VEML7700 not found");
  veml.setGain(VEML7700_GAIN_1);
  veml.setIntegrationTime(VEML7700_IT_100MS);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float lux = veml.readLux();
  bool dark = lux < LUX_THRESHOLD;
  digitalWrite(RELAY_PIN, dark ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Ambient light");
  oled.setTextSize(2);
  oled.setCursor(0, 18); oled.print(lux, 0); oled.print(" lx");
  oled.setTextSize(1);
  oled.setCursor(0, 46); oled.print(dark ? "LAMP: ON" : "LAMP: OFF");
  oled.display();

  Serial.printf("lux=%.1f  lamp=%s\\n", lux, dark ? "ON" : "OFF");
  delay(1000);
}`
  },
  {
    id: 'esp32-sgp30-air',
    t: 'پایش VOC و eCO2 هوا با SGP30',
    icon: '🫁', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotsgp30',
    desc: 'سنسور SGP30 غلظت ترکیبات آلی فرار (VOC) و دی‌اکسید کربن معادل (eCO₂) را می‌سنجد. برد هر ثانیه می‌خواند، نمودار میله‌ای کوچک روی OLED می‌کشد و در تهویه‌ی بد پیام هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'SGP30 Air Quality Sensor', 'OLED SSD1306 0.96" I2C', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SGP30', toPin: 'VIN', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SGP30', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'SGP30', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'SGP30', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'VIN به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس SGP30 روی گذرگاه I²C 0x58 است.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit SGP30 Library و Adafruit SSD1306 را نصب کن. کد را باز کن و OLED را هم روی همان گذرگاه بگذار.' },
      { t: 'گرم‌کردن اولیه را رد کن', d: 'SGP30 حدود ۱۵ ثانیه بعد از روشن شدن آماده می‌شود و تا ۱۲ ساعت «داده‌ی پایه» می‌دهد. مقدارهای اولیه را جدی نگیر و منتظر کالیبراسیون بمان.' },
      { t: 'آستانه‌ی هشدار را بگذار', d: 'مقدار eCO₂ در هوای خوب اتاق معمولاً زیر ۸۰۰ ppm است. بالای ۱۲۰۰ ppm LED را روشن کن و پیام تهویه بفرست.' },
      { t: 'تست تهویه', d: 'چند ثانیه نزدیک سنسور نفس بکش یا الکل بزن؛ باید مقدار VOC بالا برود. پنجره را باز کن و ببین چقدر طول می‌کشد پایین بیاید.' }
    ],
    code: `// پایش VOC و eCO2 با SGP30 — ESP32
#include <Wire.h>
#include <Adafruit_SGP30.h>
#include <Adafruit_SSD1306.h>

Adafruit_SGP30 sgp;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define LED_PIN 27
#define ECO2_ALARM 1200

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Wire.begin(21, 22);
  if (!sgp.begin()) Serial.println("SGP30 not found");
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  if (!sgp.IAQmeasure()) { Serial.println("measure failed"); delay(1000); return; }
  int eco2 = sgp.eCO2, tvoc = sgp.TVOC;
  digitalWrite(LED_PIN, eco2 > ECO2_ALARM ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Air quality (SGP30)");
  oled.setTextSize(2);
  oled.setCursor(0, 16); oled.print(eco2); oled.print(" ppm");
  oled.setCursor(0, 38); oled.print(tvoc); oled.print(" ppb");
  oled.setTextSize(1);
  oled.setCursor(0, 58); oled.print(eco2 > ECO2_ALARM ? "OPEN A WINDOW" : "air ok");
  oled.display();

  Serial.printf("eCO2=%d ppm  TVOC=%d ppb\\n", eco2, tvoc);
  delay(1000);
}`
  },
  {
    id: 'esp32-sc07-soil',
    t: 'سنسور رطوبت خاک دیجیتال با SC07',
    icon: '🌾', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotsc07',
    desc: 'ماژول SC07 رطوبت خاک را به‌صورت دیجیتال (سطح بالا/پایین) می‌دهد و تنظیم‌کننده‌ی پیچی دارد. برد در خاک خشک پمپ یا شیر را روشن می‌کند و روی OLED درصد رطوبت را نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'SC07 Soil Moisture Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SC07', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SC07', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SC07', toPin: 'DO', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd }
    ],
    steps: [
      { t: 'سنسور را به برد وصل کن', d: 'VCC به 3V3، GND به GND و DO (خروجی دیجیتال) به GPIO34 که ورودی‌فقط است. پایه‌ی AO را در این پروژه لازم نداریم.' },
      { t: 'پیچ حساسیت را تنظیم کن', d: 'سنسور را در خاک خشک بگذار و پیچ آبی ماژول را بچرخان تا LED ماژول خاموش شود. بعد در خاک خیس بگذار؛ باید LED روشن شود و DO پایین برود.' },
      { t: 'رله را وصل کن', d: 'IN به GPIO26، VCC و GND به ۵ ولت برد. پمپ یا شیر را با منبع جدا تغذیه کن و GND آن را با GND برد مشترک کن.' },
      { t: 'زمان آبیاری را تعیین کن', d: 'در کد RELAY_MS را روی مدت لازم برای خیس شدن خاک بگذار (مثلاً ۳ ثانیه). بعد از آبیاری حداقل ۱۰ دقیقه صبر کن تا خاک رطوبت را جذب کند.' },
      { t: 'تست کامل', d: 'سنسور را در خاک خشک فرو کن؛ باید پمپ روشن شود و روی OLED وضعیت آبیاری بیاید. بعد از خیس شدن خاک، رله باید قطع شود.' }
    ],
    code: `// آبیاری با سنسور رطوبت خاک دیجیتال SC07 — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define SOIL_PIN 34          // DO سنسور (ورودی‌فقط)
#define RELAY_PIN 26
#define RELAY_MS 3000        // مدت روشن‌بودن پمپ
#define WAIT_MS 600000UL     // ۱۰ دقیقه صبر بعد از آبیاری

unsigned long lastWater = 0;

void setup() {
  Serial.begin(115200);
  pinMode(SOIL_PIN, INPUT);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  bool dry = digitalRead(SOIL_PIN) == HIGH;   // بسته به ماژول ممکن است معکوس باشد
  if (dry && millis() - lastWater > WAIT_MS) {
    lastWater = millis();
    Serial.println("watering...");
    digitalWrite(RELAY_PIN, HIGH);
    delay(RELAY_MS);
    digitalWrite(RELAY_PIN, LOW);
  }

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Soil moisture");
  oled.setTextSize(2);
  oled.setCursor(0, 18); oled.print(dry ? "DRY" : "WET");
  oled.setTextSize(1);
  oled.setCursor(0, 46); oled.print(dry ? "pump: ON" : "pump: OFF");
  oled.display();
  delay(500);
}`
  },
  {
    id: 'esp32-tds-water',
    t: 'سنجش کیفیت آب با سنسور TDS',
    icon: '💧', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'iotttds',
    desc: 'سنسور TDS مقدار مواد محلول در آب را بر حسب ppm می‌سنجد. برد با جبران دما (از سنسور دما) عدد را تصحیح می‌کند، روی OLED نشان می‌دهد و اگر آب شور شد هشدار می‌دهد. برای تصفیه‌خانه و آکواریوم.',
    modules: ['ESP32 DevKit V1', 'TDS Water Quality Sensor', 'DS18B20 Temperature Sensor', 'مقاومت ۴٫۷ کیلو‌اهم', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'TDS', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'TDS', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'TDS', toPin: 'AOUT', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'DS18B20', toPin: 'VDD', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DS18B20', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: C.sig },
      { from: 'DS18B20', fromPin: 'DQ', to: 'R1 4.7k', toPin: '1', color: C.sig },
      { from: 'R1 4.7k', fromPin: '2', to: 'ESP32', toPin: '3V3', color: C.vcc },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'سنسور TDS را وصل کن', d: 'VCC به 3V3 (نه ۵ ولت)، GND به GND و AOUT به GPIO34 که ADC1 و ورودی‌فقط است. خروجی سنسور آنالوگ و تا ۲.۳ ولت است.' },
      { t: 'سنسور دما را اضافه کن', d: 'DS18B20 را با پول‌آپ ۴.۷ کیلو‌اهم بین DQ و 3V3 وصل کن؛ DQ به GPIO4. دمای آب برای تصحیح مقدار TDS لازم است.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'DallasTemperature، OneWire و Adafruit SSD1306 را نصب کن. کد را باز کن و آدرس OLED را 0x3C بگذار.' },
      { t: 'کالیبراسیون با محلول استاندارد', d: 'سنسور را در محلول استاندارد (مثلاً ۷۰۷ ppm) بگذار و مقدار خام ADC را بخوان. ضریب K را طوری تنظیم کن که خروجی همان ۷۰۷ شود.' },
      { t: 'آستانه‌ی هشدار را بگذار', d: 'آب آشامیدنی زیر ۵۰۰ ppm است. اگر عدد از ۱۰۰۰ ppm گذشت، روی OLED «آب شور» نشان بده و بوق یا پیام هشدار بفرست.' }
    ],
    code: `// سنجش کیفیت آب با TDS و جبران دما — ESP32
#include <Wire.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Adafruit_SSD1306.h>

OneWire oneWire(4);
DallasTemperature ds(&oneWire);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define TDS_PIN 34
#define VREF 3.3
#define TDS_K 1.0        // ضریب کالیبراسیون از محلول استاندارد

void setup() {
  Serial.begin(115200);
  ds.begin();
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

float readTds(float tempC) {
  long sum = 0;
  for (int i = 0; i < 30; i++) { sum += analogRead(TDS_PIN); delay(20); }
  float v = (sum / 30.0) * VREF / 4095.0;
  float comp = 1.0 + 0.02 * (tempC - 25.0);      // جبران دما
  float vc = v / comp;
  return (133.42 * vc * vc * vc - 255.86 * vc * vc + 857.39 * vc) * 0.5 * TDS_K;
}

void loop() {
  ds.requestTemperatures();
  float tc = ds.getTempCByIndex(0);
  if (tc < -50) tc = 25.0;
  float tds = readTds(tc);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Water quality");
  oled.setTextSize(2);
  oled.setCursor(0, 16); oled.print(tds, 0); oled.print(" ppm");
  oled.setTextSize(1);
  oled.setCursor(0, 40); oled.print("T "); oled.print(tc, 1); oled.print(" C");
  oled.setCursor(0, 54); oled.print(tds > 1000 ? "SALTY WATER!" : "water ok");
  oled.display();

  Serial.printf("TDS=%.0f ppm  T=%.1f C\\n", tds, tc);
  delay(1500);
}`
  },
  {
    id: 'esp32-ph-meter',
    t: 'pH متر دیجیتال آب با ماژول PH-4502C',
    icon: '🧪', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'iotph',
    desc: 'ماژول PH-4502C ولتاژ متناسب با pH آب می‌دهد. برد با دو نقطه‌ی کالیبراسیون (محلول ۴ و ۷) خط را می‌سازد و pH را روی OLED نشان می‌دهد؛ برای آکواریوم و هیدروپونیک.',
    modules: ['ESP32 DevKit V1', 'PH-4502C pH Sensor Module', 'پروب pH', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'PH4502C', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'PH4502C', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'PH4502C', toPin: 'PO', color: C.sig },
      { from: 'PH4502C', fromPin: 'BNC', to: 'PROBE', toPin: 'SIG', color: C.i2c },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'ماژول را وصل کن', d: 'VCC به ۵ ولت، GND به GND و PO (خروجی آنالوگ) به GPIO34. خروجی ماژول حدود ۰ تا ۳ ولت است و با ADC برد ۳.۳ ولتی خوانده می‌شود.' },
      { t: 'پروب را به BNC ببند', d: 'پروب pH با کانکتور BNC به ماژول وصل می‌شود. سر پروب را همیشه در محلول نگه دار (KCl) تا خشک نشود و از آب شیر آبکشی کن.' },
      { t: 'با محلول ۷ کالیبره کن', d: 'پروب را در محلول بافر ۷ بگذار و صبر کن عدد ثابت شود. ولتاژ را بخوان و در کد به‌عنوان PH7_VOLT بگذار. پیچ Offset ماژول را طوری بچرخان که ولتاژ حدود ۲.۵ ولت شود.' },
      { t: 'با محلول ۴ نقطه‌ی دوم را بگیر', d: 'در محلول بافر ۴ تکرار کن و ولتاژ را در PH4_VOLT بگذار. شیب خط از اختلاف این دو ولتاژ به دست می‌آید.' },
      { t: 'در نمونه‌ی واقعی تست کن', d: 'پروب را در آب مورد نظر بگذار و بعد از ۳۰ ثانیه pH را بخوان. بین اندازه‌گیری‌ها پروب را با آب مقطر بشوی و خشک کن.' }
    ],
    code: `// pH متر آب با ماژول PH-4502C — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define PH_PIN 34
#define VREF 3.3
// ولتاژهای کالیبراسیون را خودت اندازه بگیر و اینجا بگذار
const float PH7_VOLT = 2.50;
const float PH4_VOLT = 3.05;

float phFromVolt(float v) {
  float slope = (4.0 - 7.0) / (PH4_VOLT - PH7_VOLT);
  return 7.0 + (v - PH7_VOLT) * slope;
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 40; i++) { sum += analogRead(PH_PIN); delay(10); }
  float v = (sum / 40.0) * VREF / 4095.0;
  float ph = phFromVolt(v);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Water pH");
  oled.setTextSize(2);
  oled.setCursor(0, 16); oled.print(ph, 2);
  oled.setTextSize(1);
  oled.setCursor(0, 42); oled.print("V "); oled.print(v, 2);
  oled.setCursor(0, 56); oled.print(ph < 6.5 ? "too acid" : ph > 8.5 ? "too alkaline" : "normal");
  oled.display();

  Serial.printf("pH=%.2f  V=%.2f\\n", ph, v);
  delay(1000);
}`
  },
  {
    id: 'esp32-sound-level',
    t: 'سنجش تراز صدا با ماژول MAX9814',
    icon: '🔊', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotsound',
    desc: 'ماژول میکروفن MAX9814 صدای اتاق را تقویت می‌کند و ESP32 پیک صدا را با ADC می‌خواند و به دسی‌بل تقریبی تبدیل می‌کند. بالای حد، LED قرمز روشن می‌شود و زمان‌های شلوغ ثبت می‌شود.',
    modules: ['ESP32 DevKit V1', 'MAX9814 Microphone Amplifier', 'OLED SSD1306 0.96" I2C', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MAX9814', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MAX9814', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'MAX9814', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' }
    ],
    steps: [
      { t: 'میکروفن را وصل کن', d: 'VCC به 3V3، GND به GND و OUT به GPIO34. پایه‌ی GAIN ماژول را آزاد بگذار (بهره‌ی پیش‌فرض ۶۰ دسی‌بل) و اگر صدا کم بود به VCC یا GND وصل کن.' },
      { t: 'OLED و LED را اضافه کن', d: 'نمایشگر روی GPIO21/22 و LED از طریق مقاومت ۲۲۰ اهم به GPIO26. LED را با خودش سری کن؛ بدون مقاومت جریان زیاد می‌کشد.' },
      { t: 'پیک صدا را بخوان', d: 'در حلقه، چند صد نمونه‌ی ADC با فاصله‌ی کم بگیر و بیشینه‌ی اختلاف از میانگین را به‌عنوان پیک نگه دار. میانگین متحرک بگیر تا عدد نپرد.' },
      { t: 'به دسی‌بل تبدیل کن', d: 'با فرمول dB = 20 * log10(پیک / مقدار مرجع) عدد را به دسی‌بل تقریبی تبدیل کن. این عدد نسبی است؛ با یک صدا سنج واقعی کالیبره‌اش کن.' },
      { t: 'حد هشدار را بگذار', d: 'در اتاق ساکت عدد پایه را بخوان و حد هشدار را حدود ۲۰ دسی‌بل بالاتر بگذار. بالای حد LED را روشن کن و در سریال ثبت کن.' }
    ],
    code: `// سنجش تراز صدا با MAX9814 — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define MIC_PIN 34
#define LED_PIN 26
#define ALARM_DB 75.0
float smoothDb = 60.0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

float readDb() {
  long sum = 0; int peak = 0;
  for (int i = 0; i < 400; i++) {
    int v = analogRead(MIC_PIN);
    sum += v;
    if (v > peak) peak = v;
    delayMicroseconds(200);
  }
  int mean = sum / 400;
  int amp = max(1, peak - mean);
  return 20.0 * log10((float)amp / 10.0) + 60.0;   // مرجع تقریبی
}

void loop() {
  float db = readDb();
  smoothDb = smoothDb * 0.8 + db * 0.2;
  bool loud = smoothDb > ALARM_DB;
  digitalWrite(LED_PIN, loud ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Sound level");
  oled.setTextSize(2);
  oled.setCursor(0, 16); oled.print(smoothDb, 0); oled.print(" dB");
  oled.setTextSize(1);
  oled.setCursor(0, 42); oled.print(loud ? "TOO LOUD!" : "quiet");
  oled.display();
  Serial.printf("dB=%.1f\\n", smoothDb);
  delay(300);
}`
  },
  {
    id: 'esp32-tof-vl53l1x',
    t: 'فاصله‌سنج لیزری VL53L1X با نمایشگر',
    icon: '📏', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iottof',
    desc: 'سنسور VL53L1X فاصله را با نور مادون قرمز و تا ۴ متر می‌سنجد. برد فاصله را روی OLED نشان می‌دهد، رله را در فاصله‌ی نزدیک فعال می‌کند و می‌تواند به‌عنوان سطح‌سنج یا حضورسنج استفاده شود.',
    modules: ['ESP32 DevKit V1', 'VL53L1X Time of Flight Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VL53L1X', toPin: 'VIN', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'VL53L1X', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VL53L1X', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VL53L1X', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd }
    ],
    steps: [
      { t: 'سنسور را روی I²C وصل کن', d: 'VIN به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس پیش‌فرض VL53L1X 0x29 است و با اسکنر I²C باید دیده شود.' },
      { t: 'OLED را اضافه کن', d: 'نمایشگر آدرس 0x3C را با همان دو سیم وصل کن. هر دو ماژول ۳.۳ ولتی‌اند و به‌سادگی روی یک گذرگاه می‌نشینند.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Pololu VL53L1X را نصب کن. در کد حالت Long را انتخاب می‌کنیم که تا ۴ متر برد دارد.' },
      { t: 'کالیبراسیون و تنظیم', d: 'سنسور را روی سطح سفید صاف بگیر و فاصله‌ی واقعی را با متر مقایسه کن. اگر خطای ثابت داشت، در کد OFFSET_MM را تنظیم کن.' },
      { t: 'حد فعال‌سازی رله را بگذار', d: 'اگر فاصله کمتر از ۳۰۰ میلی‌متر شد، رله را فعال کن. این را می‌توان برای چراغ‌های لمسی یا سطح مخزن استفاده کرد.' }
    ],
    code: `// فاصله‌سنج لیزری VL53L1X — ESP32
#include <Wire.h>
#include <VL53L1X.h>
#include <Adafruit_SSD1306.h>

VL53L1X tof;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define RELAY_PIN 26
#define NEAR_MM 300

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  Wire.setClock(400000);
  pinMode(RELAY_PIN, OUTPUT);
  if (!tof.init()) Serial.println("VL53L1X not found");
  tof.setDistanceMode(VL53L1X::Long);
  tof.setMeasurementTimingBudget(50000);
  tof.startContinuous(50);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  int mm = tof.readRangeContinuousMillimeters();
  bool valid = !tof.timeoutOccurred();
  digitalWrite(RELAY_PIN, valid && mm < NEAR_MM ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Distance (ToF)");
  oled.setTextSize(2);
  oled.setCursor(0, 16);
  if (valid) { oled.print(mm / 10); oled.print(" cm"); } else oled.print("---");
  oled.setTextSize(1);
  oled.setCursor(0, 44); oled.print(valid ? (mm < NEAR_MM ? "near: relay ON" : "far") : "out of range");
  oled.display();
  Serial.printf("dist=%d mm\\n", mm);
}`
  },
  {
    id: 'esp32-gps-tracker',
    t: 'ردیاب GPS با NEO-6M و ثبت مسیر',
    icon: '🛰️', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۷۵ دقیقه', scene: 'iotgps',
    desc: 'ماژول NEO-6M موقعیت، سرعت و زمان را از ماهواره می‌گیرد. ESP32 نقطه‌ها را روی کارت SD به‌صورت CSV ذخیره می‌کند و روی OLED مختصات و سرعت را نشان می‌دهد. برای ردیابی خودرو یا دوچرخه.',
    modules: ['ESP32 DevKit V1', 'NEO-6M GPS Module', 'کارت MicroSD ۸ گیگابایت', 'ماژول کارت SD (SPI)', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'GPS', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'GPS', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'GPS', toPin: 'RX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'GPS', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'SD', toPin: 'MOSI', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'SD', toPin: 'MISO', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'SD', toPin: 'CS', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'SD', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SD', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd }
    ],
    steps: [
      { t: 'GPS را به UART2 وصل کن', d: 'VCC و GND به ۳.۳ ولت. TX ماژول به GPIO16 (RX2) و RX ماژول به GPIO17 (TX2). سطح ولتاژ ماژول ۳.۳ ولت است و مستقیم به برد می‌خورد.' },
      { t: 'کارت SD را روی SPI ببند', d: 'MOSI به GPIO23، MISO به GPIO19، SCK به GPIO18 و CS به GPIO5. کارت را با فرمت FAT32 آماده کن و نام فایل را track.csv بگذار.' },
      { t: 'آنتن را به بیرون ببر', d: 'ماژول باید آسمان باز را ببیند. در فضای بسته چند دقیقه طول می‌کشد تا قفل کند؛ LED ماژول وقتی قفل شد یک بار در ثانیه چشمک می‌زند.' },
      { t: 'داده را بخوان و ذخیره کن', d: 'خطوط NMEA را با کتابخانه‌ی TinyGPS++ بخوان. هر ۵ ثانیه یک خط با مختصات، سرعت، ارتفاع و ساعت در فایل بنویس.' },
      { t: 'مسیر را روی نقشه ببین', d: 'فایل CSV را روی کامپیوتر باز کن و ستون‌های طول و عرض را در Google Earth یا GPS Visualizer بریز تا مسیر دیده شود.' }
    ],
    code: `// ردیاب GPS با NEO-6M + ثبت روی کارت SD — ESP32
// نصب: TinyGPSPlus, Adafruit SSD1306
#include <Wire.h>
#include <TinyGPS++.h>
#include <SPI.h>
#include <SD.h>
#include <Adafruit_SSD1306.h>

TinyGPSPlus gps;
HardwareSerial gpsSerial(2);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define SD_CS 5
#define GPS_RX 16
#define GPS_TX 17

void setup() {
  Serial.begin(115200);
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);
  Wire.begin(21, 22);
  if (!SD.begin(SD_CS)) Serial.println("SD init failed");
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  if (!SD.exists("/track.csv")) {
    File f = SD.open("/track.csv", FILE_WRITE);
    if (f) { f.println("lat,lon,speed_kmh,alt_m,time"); f.close(); }
  }
}

void loop() {
  while (gpsSerial.available()) gps.encode(gpsSerial.read());

  if (gps.location.isUpdated()) {
    float kmh = gps.speed.isValid() ? gps.speed.kmph() : 0;
    File f = SD.open("/track.csv", FILE_APPEND);
    if (f) {
      f.printf("%.6f,%.6f,%.1f,%.0f,%02d:%02d:%02d\\n",
        gps.location.lat(), gps.location.lng(), kmh, gps.altitude.meters(),
        gps.time.hour(), gps.time.minute(), gps.time.second());
      f.close();
    }
    oled.clearDisplay();
    oled.setTextSize(1);
    oled.setCursor(0, 0);  oled.print("GPS track");
    oled.setTextSize(2);
    oled.setCursor(0, 14); oled.print(kmh, 1); oled.print(" km/h");
    oled.setTextSize(1);
    oled.setCursor(0, 40); oled.print(gps.location.lat(), 5);
    oled.setCursor(0, 54); oled.print(gps.location.lng(), 5);
    oled.display();
  }
  delay(20);
}`
  },
  {
    id: 'esp32-rtc-clock',
    t: 'ساعت دیواری با DS3231 و نمایشگر 7-Segment',
    icon: '⏰', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotrtc',
    desc: 'ماژول DS3231 ساعت را حتی وقتی برق قطع است با باتری سکه‌ای نگه می‌دارد. برد ساعت و دما را می‌خواند، روی نمایشگر چهار رقمی TM1637 نشان می‌دهد و از اینترنت هم هم‌زمان می‌کند.',
    modules: ['ESP32 DevKit V1', 'DS3231 RTC Module', 'باتری CR2032', 'نمایشگر 7-Segment TM1637', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS3231', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'TM1637', toPin: 'CLK', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO15', to: 'TM1637', toPin: 'DIO', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'TM1637', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'TM1637', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd }
    ],
    steps: [
      { t: 'DS3231 را وصل کن', d: 'VCC به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. باتری CR2032 را هم در جاش بگذار تا ساعت با قطع برق از دست نرود.' },
      { t: 'نمایشگر را به برد وصل کن', d: 'CLK به GPIO14 و DIO به GPIO15. نمایشگر TM1637 با دو سیم کار می‌کند و نور آن برای اتاق کافی است.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'RTClib (از Adafruit) و TM1637Display را از Library Manager نصب کن. کد را باز کن و آدرس OLED را 0x3C بگذار.' },
      { t: 'ساعت را یک بار تنظیم کن', d: 'در setup اگر ساعت معتبر نبود، از NTP اینترنت یا مقدار ثابت استفاده کن و rtc.adjust() را صدا بزن. از آن به بعد باتری ساعت را نگه می‌دارد.' },
      { t: 'نمایش را تست کن', d: 'روی نمایشگر ساعت و دقیقه را با نقطه‌ی چشمک‌زن ببین و دما را روی OLED. اگر نور زیاد است، روشنایی را در کد کم کن.' }
    ],
    code: `// ساعت دیواری با DS3231 + نمایشگر TM1637 — ESP32
// نصب: RTClib, TM1637Display, Adafruit SSD1306
#include <Wire.h>
#include <RTClib.h>
#include <TM1637Display.h>
#include <Adafruit_SSD1306.h>

RTC_DS3231 rtc;
TM1637Display disp(14, 15);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
bool colon = true;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!rtc.begin()) Serial.println("DS3231 not found");
  if (rtc.lostPower()) {
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));   // یک بار از زمان کامپایل
  }
  disp.setBrightness(3);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  DateTime now = rtc.now();
  int hh = now.hour(), mm = now.minute();
  int shown = hh * 100 + mm;
  disp.showNumberDecEx(shown, colon ? 0b01000000 : 0, true);
  colon = !colon;

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Clock");
  oled.setTextSize(2);
  oled.setCursor(0, 14); oled.printf("%02d:%02d", hh, mm);
  oled.setTextSize(1);
  oled.setCursor(0, 40); oled.print(now.day()); oled.print("/"); oled.print(now.month()); oled.print("/"); oled.print(now.year());
  oled.setCursor(0, 54); oled.print("T "); oled.print(rtc.getTemperature(), 1); oled.print(" C");
  oled.display();
  delay(500);
}`
  },
  {
    id: 'esp32-eink-weather',
    t: 'تابلوی هوای اتاق با نمایشگر E-Ink',
    icon: '🖼️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'ioteink',
    desc: 'نمایشگر E-Ink بدون برق تصویر را نگه می‌دارد و فقط هنگام تازه‌کردن برق می‌خواهد. برد هر ۵ دقیقه دما و رطوبت را از DHT22 می‌خواند و روی تابلوی ۲.۹ اینچی می‌کشد.',
    modules: ['ESP32 DevKit V1', 'نمایشگر E-Ink 2.9 اینچ SPI', 'DHT22 Temperature Humidity Sensor', 'مقاومت ۱۰ کیلو‌اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'EPD', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'EPD', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'EPD', toPin: 'DIN', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'EPD', toPin: 'CLK', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'EPD', toPin: 'CS', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'EPD', toPin: 'DC', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'EPD', toPin: 'RST', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'EPD', toPin: 'BUSY', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: C.sig },
      { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: '3V3', color: C.vcc }
    ],
    steps: [
      { t: 'پایه‌های E-Ink را وصل کن', d: 'VCC و GND، DIN به GPIO23، CLK به GPIO18، CS به GPIO5، DC به GPIO4، RST به GPIO17 و BUSY به GPIO16. پایه‌ی BUSY ورودی‌فقط است و در حین رفرش صبر می‌کند.' },
      { t: 'DHT22 را اضافه کن', d: 'VCC به 3V3، GND به GND و DATA به GPIO13 با پول‌آپ ۱۰ کیلو‌اهم به 3V3. بدون پول‌آپ، خط داده ناپایدار می‌شود.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی GxEPD2 و Adafruit GFX و DHT sensor library را نصب کن. نوع پنل (مثلاً GxEPD2_290) را مطابق مدل نمایشگرت انتخاب کن.' },
      { t: 'هر ۵ دقیقه رفرش کن', d: 'E-Ink را هر چند ثانیه رفرش نکن؛ عمر پنل کم می‌شود. فاصله‌ی ۵ دقیقه خوب است. بعد از هر رفرش، نمایشگر را به خواب ببر.' },
      { t: 'چیدمان تابلو را بساز', d: 'دما را با فونت بزرگ وسط و رطوبت و ساعت را پایین بگذار. بعد از تست، برد را با باتری یا آداپتور روی دیوار نصب کن.' }
    ],
    code: `// تابلوی هوای اتاق با E-Ink 2.9 اینچ + DHT22 — ESP32
// نصب: GxEPD2, Adafruit GFX, DHT sensor library
#include <GxEPD2_BW.h>
#include <Adafruit_GFX.h>
#include <DHT.h>

#define DHT_PIN 13
#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);

GxEPD2_BW<GxEPD2_290, GxEPD2_290::HEIGHT> display(GxEPD2_290(5, 4, 17, 16));
unsigned long lastDraw = 0;

void setup() {
  Serial.begin(115200);
  dht.begin();
  display.init(115200);
  display.setRotation(1);
  display.setFullWindow();
}

void loop() {
  if (millis() - lastDraw < 300000UL) return;   // هر ۵ دقیقه
  lastDraw = millis();
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) return;

  display.firstPage();
  do {
    display.fillScreen(GxEPD_WHITE);
    display.setTextColor(GxEPD_BLACK);
    display.setCursor(8, 8);
    display.setTextSize(1);
    display.print("ROOM CLIMATE");
    display.setTextSize(4);
    display.setCursor(10, 40);
    display.print(t, 1);
    display.print(" C");
    display.setTextSize(2);
    display.setCursor(10, 100);
    display.print(h, 0);
    display.print(" %");
  } while (display.nextPage());

  Serial.printf("T=%.1f H=%.0f\\n", t, h);
}`
  },
  {
    id: 'esp32-power-monitor',
    t: 'پایش مصرف برق با PZEM-004T و قطع خودکار',
    icon: '⚡', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۷۵ دقیقه', scene: 'iotpzem',
    desc: 'ماژول PZEM-004T ولتاژ، جریان، توان، ضریب توان و انرژی مصرفی را از خط ۲۲۰ ولت می‌خواند. برد داده را روی OLED و در سرور می‌فرستد و اگر توان از حد گذشت رله را قطع می‌کند.',
    modules: ['ESP32 DevKit V1', 'PZEM-004T v3.0 Energy Meter', 'ترانس جریان CT 100A', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'PZEM', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'PZEM', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PZEM', toPin: 'RX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PZEM', toPin: 'TX', color: C.sig },
      { from: 'PZEM', fromPin: 'L', to: 'LOAD', toPin: 'L', color: C.warn },
      { from: 'PZEM', fromPin: 'N', to: 'LOAD', toPin: 'N', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'PZEM را به UART2 وصل کن', d: 'VCC به ۵ ولت، GND به GND. RX ماژول به GPIO17 (TX2) و TX ماژول به GPIO16 (RX2). سیم‌ها را کوتاه و دور از خط ۲۲۰ ولت ببر.' },
      { t: 'سیم‌های خط را با برق قطع‌شده ببند', d: 'ورودی L و N را به شبکه و خروجی را به بار ببند. ترانس جریان CT را دور سیم فاز بینداز و کانکتور آن را به PZEM وصل کن.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی PZEM004Tv30 را نصب کن. در کد آدرس پیش‌فرض 0x01 و UART2 با پایه‌های ۱۶ و ۱۷ تنظیم شده است.' },
      { t: 'مقادیر را بخوان', d: 'ولتاژ، جریان، توان و انرژی را بخوان و روی OLED نشان بده. اگر خواندن خطا داد، جای RX و TX را عوض کن.' },
      { t: 'حد توان و قطع خودکار', d: 'اگر توان از MAX_WATT گذشت، رله را قطع کن و ۱۰ ثانیه بعد وصل کن. همه‌چیز را در جعبه‌ی عایق با فیوز و ارت ببند.' }
    ],
    code: `// پایش مصرف برق با PZEM-004T — ESP32
// نصب: PZEM004Tv30, Adafruit SSD1306
#include <Wire.h>
#include <PZEM004Tv30.h>
#include <Adafruit_SSD1306.h>

PZEM004Tv30 pzem(Serial2, 16, 17);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define RELAY_PIN 26
#define MAX_WATT 1500.0

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, HIGH);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float v = pzem.voltage();
  float i = pzem.current();
  float p = pzem.power();
  float e = pzem.energy();

  if (isnan(v) || isnan(p)) { Serial.println("PZEM read error"); delay(1000); return; }
  bool over = p > MAX_WATT;
  digitalWrite(RELAY_PIN, over ? LOW : HIGH);    // رله‌های معمول با LOW وصل می‌شوند

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Power monitor");
  oled.setTextSize(2);
  oled.setCursor(0, 14); oled.print(p, 0); oled.print(" W");
  oled.setTextSize(1);
  oled.setCursor(0, 38); oled.print(v, 0); oled.print("V "); oled.print(i, 2); oled.print("A");
  oled.setCursor(0, 52); oled.print("E "); oled.print(e, 2); oled.print(" kWh");
  oled.display();
  Serial.printf("V=%.0f I=%.2f P=%.0f E=%.2f %s\\n", v, i, p, e, over ? "CUT" : "");
  delay(1000);
}`
  },
  {
    id: 'esp32-water-leak',
    t: 'هشدار نشتی آب با سنسور رسانایی',
    icon: '🚰', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotleak',
    desc: 'دو نوار رسانای سنسور آب، وقتی آب زیر شیر یا پشت دیگ جمع شود آن را لمس می‌کند. برد بلافاصله بوق می‌زند، LED روشن می‌کند و می‌تواند شیر برقی را ببندد.',
    modules: ['ESP32 DevKit V1', 'Water Leak Sensor (رسانایی)', 'بوق فعال ۵ ولت', 'ترانزیستور 2N2222', 'مقاومت ۱ کیلو‌اهم', 'ماژول رله ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'LEAK', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'LEAK', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'LEAK', toPin: 'OUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 1k', toPin: '1', color: C.sig },
      { from: 'R1 1k', fromPin: '2', to: '2N2222', toPin: 'B', color: C.sig },
      { from: '2N2222', fromPin: 'C', to: 'BUZZER', toPin: '-', color: C.gnd },
      { from: 'BUZZER', fromPin: '+', to: 'ESP32', toPin: '5V', color: C.vcc },
      { from: '2N2222', fromPin: 'E', to: 'ESP32', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd }
    ],
    steps: [
      { t: 'سنسور نشتی را وصل کن', d: 'VCC به 3V3، GND به GND و OUT به GPIO34. سنسور معمولاً با خشک بودن خروجی HIGH و با آب LOW می‌دهد؛ با یک قطره آب تست کن.' },
      { t: 'بوق را با ترانزیستور درایو کن', d: 'GPIO26 با مقاومت ۱ کیلو به بیس 2N2222؛ امیتر به GND و کلکتور به منفی بوق؛ مثبت بوق به ۵ ولت. بوق مستقیم از پایه جریان زیادی می‌کشد.' },
      { t: 'رله‌ی شیر برقی را وصل کن', d: 'IN رله به GPIO27. شیر برقی ۱۲ ولتی را با منبع جدا و دیود هرزگرد وصل کن. در نشتی رله را فعال کن تا مسیر آب بسته شود.' },
      { t: 'زمان تأیید را بگذار', d: 'برای جلوگیری از هشدار الکی (مثلاً قطره‌ی عرق روی سنسور)، شرط را ۲ ثانیه پیوسته بگیر. بعد از آن بوق و رله را فعال کن.' },
      { t: 'تست با آب', d: 'سنسور را زیر شیر بگذار و یک قطره آب رویش بریز. باید بوق بزند و رله وصل شود. با خشک‌کردن سنسور هشدار باید برود.' }
    ],
    code: `// هشدار نشتی آب — ESP32
#define LEAK_PIN 34
#define BUZZ_PIN 26
#define RELAY_PIN 27
#define CONFIRM_MS 2000

unsigned long wetSince = 0;
bool alarm = false;

void setup() {
  Serial.begin(115200);
  pinMode(LEAK_PIN, INPUT);
  pinMode(BUZZ_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(BUZZ_PIN, LOW);
  digitalWrite(RELAY_PIN, LOW);
}

void loop() {
  bool wet = digitalRead(LEAK_PIN) == LOW;   // آب = سطح پایین
  if (wet) {
    if (!wetSince) wetSince = millis();
    if (!alarm && millis() - wetSince > CONFIRM_MS) {
      alarm = true;
      digitalWrite(BUZZ_PIN, HIGH);
      digitalWrite(RELAY_PIN, HIGH);
      Serial.println("WATER LEAK! valve closed");
    }
  } else {
    wetSince = 0;
    if (alarm) {
      alarm = false;
      digitalWrite(BUZZ_PIN, LOW);
      digitalWrite(RELAY_PIN, LOW);
      Serial.println("dry - alarm cleared");
    }
  }
  delay(100);
}`
  },
  {
    id: 'esp32-ld2410-presence',
    t: 'حضورسنج میلی‌متری با LD2410 و چراغ خودکار',
    icon: '👤', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotld2410',
    desc: 'رادار LD2410 حضور انسان را حتی بدون حرکت (مثل نشستن پشت میز) تشخیص می‌دهد. برد با دیدن حضور، چراغ را روشن می‌کند و بعد از چند دقیقه سکوت خاموشش می‌کند.',
    modules: ['ESP32 DevKit V1', 'HLK-LD2410 24GHz Presence Sensor', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'LD2410', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'LD2410', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'LD2410', toPin: 'RX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'LD2410', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'رادار را به UART2 وصل کن', d: 'VCC به ۵ ولت، GND به GND. TX رادار به GPIO16 و RX رادار به GPIO17. رادار ۲۵۶۰۰۰ باد می‌زند و کتابخانه خودش تنظیم می‌کند.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی ld2410 (از نصب‌کننده‌ی Library Manager) و Adafruit SSD1306 را نصب کن. در کد حالت مهندسی را برای دیدن فاصله فعال می‌کنیم.' },
      { t: 'رادار را روی دیوار ببند', d: 'رادار باید رو به فضا و در ارتفاع ۱.۵ متر باشد. دورش فلز یا مانع بزرگ نباشد چون رادار ۲۴ گیگاهرتز به آن حساس است.' },
      { t: 'حد فاصله و زمان خاموشی را تنظیم کن', d: 'حد حضور را مثلاً ۳ متر بگذار و زمان بی‌حضری (HOLD_MS) را ۱۲۰ ثانیه. اگر زودتر خاموش می‌شود، این عدد را بیشتر کن.' },
      { t: 'تست نشستن و راه رفتن', d: 'بشین پشت میز و ببین رادار حضور را تشخیص می‌دهد. بعد اتاق را ترک کن و ببین چراغ بعد از زمان تعیین‌شده خاموش می‌شود.' }
    ],
    code: `// حضورسنج LD2410 + چراغ خودکار — ESP32
// نصب: ld2410, Adafruit SSD1306
#include <Wire.h>
#include <ld2410.h>
#include <Adafruit_SSD1306.h>

ld2410 radar;
HardwareSerial radarSerial(2);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define RELAY_PIN 26
#define MAX_DIST_CM 300
#define HOLD_MS 120000UL
unsigned long lastSeen = 0;

void setup() {
  Serial.begin(115200);
  radarSerial.begin(256000, SERIAL_8N1, 16, 17);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  if (!radar.begin(radarSerial)) Serial.println("LD2410 not found");
  radar.engineeringMode(true);
}

void loop() {
  radar.read();
  bool present = radar.isTargetDetected();
  int dist = radar.movingTargetDistance();
  if (present && dist > 0 && dist <= MAX_DIST_CM) lastSeen = millis();
  bool light = millis() - lastSeen < HOLD_MS;
  digitalWrite(RELAY_PIN, light ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Presence (LD2410)");
  oled.setTextSize(2);
  oled.setCursor(0, 16); oled.print(present ? "HERE" : "empty");
  oled.setTextSize(1);
  oled.setCursor(0, 42); oled.print("dist "); oled.print(dist); oled.print(" cm");
  oled.setCursor(0, 56); oled.print(light ? "light: ON" : "light: OFF");
  oled.display();
  delay(200);
}`
  },
  {
    id: 'esp32-vibration',
    t: 'پایش لرزش موتور با MPU6050',
    icon: '📳', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotvib',
    desc: 'سنسور MPU6050 شتاب‌سنج و ژیروسکوپ را روی بدنه‌ی موتور یا یاتاقان می‌خواند. برد مقدار RMS لرزش را حساب می‌کند و اگر از حد گذشت، هشدار می‌دهد؛ برای نگهداری پیشگیرانه‌ی پمپ و فن.',
    modules: ['ESP32 DevKit V1', 'MPU6050 6-Axis IMU', 'OLED SSD1306 0.96" I2C', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MPU6050', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MPU6050', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MPU6050', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MPU6050', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
    ],
    steps: [
      { t: 'MPU6050 را وصل کن', d: 'VCC به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس پیش‌فرض 0x68 است و پایه‌ی AD0 را آزاد بگذار.' },
      { t: 'سنسور را به بدنه‌ی موتور بچسبان', d: 'سنسور را با چسب دوطرفه و محکم روی یاتاقان یا پایه‌ی موتور ببند. اگر لق باشد، خودِ سنسور لرزش الکی تولید می‌کند.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit MPU6050 و Adafruit SSD1306 را نصب کن. در کد بازه‌ی شتاب را ±۴g می‌گذاریم.' },
      { t: 'RMS لرزش را حساب کن', d: 'در هر نمونه، اختلاف شتاب از میانگین را به دست بیاور و RMS را روی چند نمونه حساب کن. این عدد در موتور سالم پایین و در موتور خراب بالا می‌رود.' },
      { t: 'حد هشدار را تنظیم کن', d: 'موتور سالم را ۱۰ دقیقه اندازه بگیر و عدد پایه را یادداشت کن. حد هشدار را ۲ برابر پایه بگذار؛ بالای آن LED را روشن کن.' }
    ],
    code: `// پایش لرزش موتور با MPU6050 — ESP32
// نصب: Adafruit MPU6050, Adafruit SSD1306
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_SSD1306.h>

Adafruit_MPU6050 mpu;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define LED_PIN 26
#define VIB_ALARM 0.35

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Wire.begin(21, 22);
  if (!mpu.begin()) Serial.println("MPU6050 not found");
  mpu.setAccelerometerRange(MPU6050_RANGE_4_G);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  sensors_event_t a, g, temp;
  float sq = 0;
  for (int i = 0; i < 50; i++) {
    mpu.getEvent(&a, &g, &temp);
    float mag = sqrt(a.acceleration.x * a.acceleration.x +
                      a.acceleration.y * a.acceleration.y +
                      a.acceleration.z * a.acceleration.z);
    float dev = mag - 9.81;
    sq += dev * dev;
    delay(4);
  }
  float rms = sqrt(sq / 50.0);
  bool bad = rms > VIB_ALARM;
  digitalWrite(LED_PIN, bad ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Vibration (MPU6050)");
  oled.setTextSize(2);
  oled.setCursor(0, 16); oled.print(rms, 2); oled.print(" g");
  oled.setTextSize(1);
  oled.setCursor(0, 44); oled.print(bad ? "ALARM: service!" : "motor ok");
  oled.display();
  Serial.printf("RMS=%.3f g\\n", rms);
}`
  },
  {
    id: 'esp32-ina219-solar',
    t: 'پایش پنل خورشیدی با INA219',
    icon: '🔆', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotina219',
    desc: 'سنسور INA219 ولتاژ و جریان پنل خورشیدی را می‌سنجد و برد توان تولیدی را حساب می‌کند. داده روی OLED و در MQTT می‌رود و اگر تولید کم شد، هشدار می‌دهد (سایه یا گردوغبار).',
    modules: ['ESP32 DevKit V1', 'INA219 Voltage Current Sensor', 'پنل خورشیدی ۱۰ وات', 'OLED SSD1306 0.96" I2C', 'مقاومت ۰٫۱ اهم (شنت)'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'INA219', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'INA219', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'INA219', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'INA219', toPin: 'SCL', color: C.scl },
      { from: 'PANEL', fromPin: '+', to: 'INA219', toPin: 'VIN+', color: C.vcc },
      { from: 'INA219', fromPin: 'VIN-', to: 'LOAD', toPin: '+', color: C.sig },
      { from: 'PANEL', fromPin: '-', to: 'LOAD', toPin: '-', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'INA219 را وصل کن', d: 'VCC به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس ماژول معمولاً 0x40 است و با اسکنر I²C ببین.' },
      { t: 'سیم پنل را از داخل شنت بگذران', d: 'مثبت پنل به VIN+ و بار از VIN- برق می‌گیرد. زمین پنل و بار مشترک است. ولتاژ پنل ۱۰ واتی تا حدود ۱۸ ولت می‌رسد و ماژول تا ۲۶ ولت را می‌سنجد.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit INA219 و Adafruit SSD1306 را نصب کن. در کد بازه‌ی ۳۲ ولت را انتخاب می‌کنیم.' },
      { t: 'توان را حساب کن', d: 'توان = ولتاژ × جریان. در ساعت‌های آفتابی مقدار پایه را بخوان و در ساعت‌های سایه مقایسه کن.' },
      { t: 'هشدار افت تولید', d: 'اگر توان در طول روز به زیر ۵۰ درصد پایه رسید، پیام بفرست؛ شاید پنل گرد گرفته یا سایه خورده است.' }
    ],
    code: `// پایش پنل خورشیدی با INA219 — ESP32
// نصب: Adafruit INA219, Adafruit SSD1306
#include <Wire.h>
#include <Adafruit_INA219.h>
#include <Adafruit_SSD1306.h>

Adafruit_INA219 ina(0x40);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define LOW_POWER 2.0

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!ina.begin()) Serial.println("INA219 not found");
  ina.setCalibration_32V_2A();
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float v = ina.getBusVoltage_V();
  float ma = ina.getCurrent_mA();
  float w = v * ma / 1000.0;

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.print("Solar panel");
  oled.setTextSize(2);
  oled.setCursor(0, 14); oled.print(w, 1); oled.print(" W");
  oled.setTextSize(1);
  oled.setCursor(0, 38); oled.print(v, 2); oled.print(" V  "); oled.print(ma, 0); oled.print(" mA");
  oled.setCursor(0, 54); oled.print(w < LOW_POWER ? "check panel!" : "charging");
  oled.display();
  Serial.printf("V=%.2f I=%.0fmA P=%.1fW\\n", v, ma, w);
  delay(1000);
}`
  },
  {
    id: 'esp32-ht16k33-matrix',
    t: 'تابلو ماتریسی 8×8 با HT16K33 و ساعت نوری',
    icon: '🔠', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotmatrix',
    desc: 'ماژول ماتریس ۸×۸ با راننده‌ی HT16K33 روی I²C، حروف و شکل‌ها را نشان می‌دهد. برد ساعت را از اینترنت می‌گیرد و ساعت را با اسکرول روی ماتریس می‌نویسد و دما را هم کنارش.',
    modules: ['ESP32 DevKit V1', 'LED Matrix 8x8 + HT16K33', 'DS3231 RTC Module', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MATRIX', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MATRIX', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MATRIX', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MATRIX', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'DS3231', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'ماتریس را وصل کن', d: 'VCC به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس HT16K33 معمولاً 0x70 است و با پل‌های A0..A2 قابل تغییر.' },
      { t: 'ساعت را اضافه کن', d: 'DS3231 را روی همان گذرگاه I²C با آدرس 0x68 بگذار. باتری سکه‌ای را جا بزن تا ساعت با قطع برق نگه بماند.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'Adafruit LED Backpack Library، Adafruit GFX و RTClib را نصب کن. کد را باز کن و آدرس ماتریس را 0x70 بگذار.' },
      { t: 'نمایش اسکرول را تنظیم کن', d: 'متن ساعت را با sprintf بساز و با scrollLeft به‌آرامی حرکت بده. سرعت را طوری تنظیم کن که هر رقم حدود یک ثانیه دیده شود.' },
      { t: 'روشنایی را تنظیم کن', d: 'تابلو در شب نباید چشم را بزند. با setBrightness مقدار را ۱ تا ۳ بگذار و در اتاق تاریک تست کن.' }
    ],
    code: `// تابلو ماتریسی 8x8 با HT16K33 — ESP32
// نصب: Adafruit LED Backpack, Adafruit GFX, RTClib
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_LEDBackpack.h>
#include <RTClib.h>

Adafruit_8x8matrix matrix = Adafruit_8x8matrix();
RTC_DS3231 rtc;
char msg[32];

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  matrix.begin(0x70);
  matrix.setBrightness(2);
  if (!rtc.begin()) Serial.println("DS3231 not found");
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
}

void loop() {
  DateTime now = rtc.now();
  snprintf(msg, sizeof(msg), "%02d:%02d  %02d/%02d  ", now.hour(), now.minute(), now.day(), now.month());

  for (int x = 32; x >= -(int)strlen(msg) * 8; x--) {
    matrix.clear();
    matrix.setTextColor(LED_ON);
    matrix.setCursor(x, 0);
    matrix.print(msg);
    matrix.writeDisplay();
    delay(120);
  }
}`
  },
  {
    id: 'esp32-uart-rfid',
    t: 'قفل هوشمند با RFID UART (RDM6300) و لاگ ورود',
    icon: '🔐', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'iotrfiduart',
    desc: 'خواننده‌ی RFID سریال RDM6300 کارت‌های ۱۲۵ کیلوهرتز را می‌خواند و شماره‌ی کارت را از UART می‌فرستد. برد کارت مجاز را می‌شناسد، قفل را باز می‌کند و لاگ ورودها را در تلگرام یا حافظه ثبت می‌کند.',
    modules: ['ESP32 DevKit V1', 'RDM6300 RFID Reader (125kHz)', 'کارت و برچسب RFID 125kHz', 'قفل برقی ۱۲ ولت', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'RDM6300', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RDM6300', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'RDM6300', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'RDM6300', toPin: 'RX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
    ],
    steps: [
      { t: 'خواننده را به UART2 وصل کن', d: 'VCC به ۵ ولت، GND به GND و TX خواننده به GPIO16 (RX2). RDM6300 ۹۶۰۰ باد می‌زند و فریم‌ها با بایت شروع 0x02 و پایان 0x03 می‌آیند.' },
      { t: 'کارت را تست کن', d: 'کارت را نزدیک آنتن بگذار؛ در سریال مانیتور باید ۱۰ رقم هگز (شماره‌ی کارت) دیده شود. اگر نبود، فاصله را کم کن یا ولتاژ را ۵ ولت مطمئن کن.' },
      { t: 'شماره‌ی کارت مجاز را در کد بگذار', d: 'شماره‌ی هگز کارت خودت را در آرایه‌ی ALLOWED بنویس. کارت‌های دیگر باید رد شوند.' },
      { t: 'قفل را با رله وصل کن', d: 'IN رله به GPIO26 و قفل ۱۲ ولتی با منبع جدا و دیود هرزگرد. در باز شدن، رله ۵ ثانیه فعال بماند و بعد قطع شود.' },
      { t: 'لاگ و پیام ثبت کن', d: 'هر ورود موفق یا ناموفق را با ساعت و شماره‌ی کارت در سریال و تلگرام ثبت کن تا تاریخچه‌ی ورودها را داشته باشی.' }
    ],
    code: `// قفل RFID با RDM6300 (UART) — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

HardwareSerial rfidSerial(2);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define RELAY_PIN 26
#define OPEN_MS 5000
const char* ALLOWED[] = { "A1B2C3D4E5", "0F1E2D3C4B" };   // شماره‌ی هگز کارت‌های مجاز

char frame[32]; int pos = 0;
unsigned long openUntil = 0;

void setup() {
  Serial.begin(115200);
  rfidSerial.begin(9600, SERIAL_8N1, 16, 17);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void show(const char* l1, const char* l2) {
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("RFID lock");
  oled.setTextSize(2); oled.setCursor(0, 18); oled.print(l1);
  oled.setTextSize(1); oled.setCursor(0, 46); oled.print(l2);
  oled.display();
}

void loop() {
  while (rfidSerial.available()) {
    char c = rfidSerial.read();
    if (c == 0x02) { pos = 0; continue; }
    if (c == 0x03) {
      frame[pos] = 0;
      if (pos >= 12) {
        char id[11]; memcpy(id, frame + 1, 10); id[10] = 0;
        bool ok = false;
        for (auto a : ALLOWED) if (strcmp(a, id) == 0) ok = true;
        Serial.printf("card=%s %s\\n", id, ok ? "OK" : "DENIED");
        if (ok) { openUntil = millis() + OPEN_MS; digitalWrite(RELAY_PIN, HIGH); show("OPEN", id); }
        else show("DENIED", id);
      }
      pos = 0; continue;
    }
    if (pos < 31) frame[pos++] = c;
  }
  if (openUntil && millis() > openUntil) {
    openUntil = 0;
    digitalWrite(RELAY_PIN, LOW);
    show("LOCKED", "waiting card");
  }
  delay(10);
}`
  }
];
