// پروژه‌های اینترنت اشیا (IoT) — فهرست پروژه‌ها + صفحه‌ی هر پروژه
// هر پروژه: توضیح، فهرست ماژول‌ها، نقشه‌ی اتصال (SVG تعاملی)، سورس کد کامل (آردوینو/ESP/پایتون) و مراحل ساخت.
// نقشه‌ی اتصال با تابع iotWire() کشیده می‌شود: پایه‌های برد و ماژول‌ها + سیم‌های رنگی + برچسب پایه.

const IOT_PROJECTS = [
  {
    id: 'temp-dashboard',
    t: 'داشبورد دما و رطوبت با ESP32',
    icon: '🌡️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotdash',
    desc: 'دما و رطوبت اتاق را با DHT22 می‌خوانیم و روی OLED نشان می‌دهیم و هم‌زمان روی سرور MQTT می‌فرستیم. پایه‌ی همه‌ی پروژه‌های اینترنت اشیا.',
    modules: ['ESP32 DevKit V1', 'DHT22 Temperature Humidity Sensor', 'OLED SSD1306 0.96" I2C', 'مقاومت ۱۰ کیلو‌اهم', 'خازن ۱۰۰ نانو‌فاراد'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'قطعه‌ها را روی میز بچین', d: 'ESP32، DHT22، نمایشگر OLED و سه سیم جامپر. DHT22 سه پایه دارد: VCC، DATA و GND.' },
      { t: 'سیم‌ها را وصل کن', d: 'VCC به 3V3، GND به GND و DATA به GPIO4. یک مقاومت ۱۰ کیلو‌اهم بین DATA و 3V3 بگذار (پول‌آپ).' },
      { t: 'OLED را روی I²C وصل کن', d: 'SDA به GPIO21 و SCL به GPIO22. OLED با ۳.۳ ولت کار می‌کند؛ ولتاژ ۵ ولت را روی VCC آن نگذار.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'در Arduino IDE: DHT sensor library، Adafruit SSD1306 و PubSubClient را از Library Manager نصب کن.' },
      { t: 'کد را آپلود کن و خروجی را ببین', d: 'پورت COM را انتخاب کن، آپلود کن و Serial Monitor را روی ۱۱۵۲۰۰ بگذار. دما و رطوبت هر ۲ ثانیه تازه می‌شود.' }
    ],
    code: `// داشبورد دما و رطوبت با ESP32 + DHT22 + OLED SSD1306
// نصب کتابخانه‌ها: DHT sensor library, Adafruit SSD1306, Adafruit GFX, PubSubClient
#include <WiFi.h>
#include <Wire.h>
#include <DHT.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <PubSubClient.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define SCREEN_W 128
#define SCREEN_H 64

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.10";
const int   MQTT_PORT = 1883;

DHT dht(DHTPIN, DHTTYPE);
Adafruit_SSD1306 oled(SCREEN_W, SCREEN_H, &Wire, -1);
WiFiClient net;
PubSubClient mqtt(net);
unsigned long lastRead = 0;

void setup() {
  Serial.begin(115200);
  dht.begin();
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("OLED not found");
  }
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println();
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
}

void reconnect() {
  while (!mqtt.connected()) {
    String cid = "esp32-" + String((uint32_t)ESP.getEfuseMac(), HEX);
    if (mqtt.connect(cid.c_str())) Serial.println("MQTT ok");
    else { Serial.print("MQTT fail "); Serial.println(mqtt.state()); delay(2000); }
  }
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) { WiFi.reconnect(); delay(1000); return; }
  if (!mqtt.connected()) reconnect();
  mqtt.loop();

  if (millis() - lastRead < 2000) return;   // DHT22 حداکثر هر ۲ ثانیه
  lastRead = millis();

  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { Serial.println("NaN - check pull-up"); return; }

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);  oled.println("Room climate");
  oled.setTextSize(2);
  oled.setCursor(0, 18); oled.print(t, 1); oled.println(" C");
  oled.setCursor(0, 40); oled.print(h, 0); oled.println(" %");
  oled.display();

  char buf[16];
  dtostrf(t, 4, 1, buf);  mqtt.publish("home/room/temp", buf);
  dtostrf(h, 4, 0, buf);  mqtt.publish("home/room/hum", buf);
  Serial.printf("T=%.1f C  H=%.0f %%\\n", t, h);
}`
  },
  {
    id: 'smart-relay',
    t: 'کلید هوشمند با رله و فرمان تلگرام',
    icon: '💡',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotswitch',
    desc: 'با پیام تلگرام یا دکمه‌ی فیزیکی، لامپ ۲۲۰ ولتی را روشن و خاموش می‌کنیم. رله از برد جدا تغذیه می‌شود و با درایور به ESP32 وصل است.',
    modules: ['ESP32 DevKit V1', 'رله ۱ کاناله ۵ ولت', 'ماژول ماسفت IRF520 یا درایور رله', 'کلید فشاری 6x6', 'LED وضعیت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'SW', toPin: '1', color: '#34c97a' },
      { from: 'SW', fromPin: '2', to: 'GND', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: '+', color: '#ffd23f' }
    ],
    steps: [
      { t: 'برق ۲۲۰ ولت را جدا کن', d: 'پیش از هر سیم‌کشی، فیوز تابلو را قطع کن و با مولتی‌متر مطمئن شو خط ۲۲۰ ولت بی‌برق است.' },
      { t: 'سمت فرمان رله را وصل کن', d: 'VCC رله به ۵ ولت، GND به GND و IN به GPIO26. بیشتر ماژول‌های رله فعال پایین‌اند (IN=۰ یعنی روشن).' },
      { t: 'دکمه و LED را وصل کن', d: 'یک سر دکمه به GPIO14 و سر دیگر به GND. با INPUT_PULLUP کار می‌کند. LED وضعیت هم به GPIO2 با مقاومت ۲۲۰ اهم.' },
      { t: 'سمت بار ۲۲۰ ولت را وصل کن', d: 'کنتاکت رله را مثل یک کلید سری با لامپ بگذار و همه‌چیز را در جعبه‌ی عایق ببند. ارت و فیوز را فراموش نکن.' },
      { t: 'توکن ربات را بگذار و تست کن', d: 'از BotFather توکن بگیر، در کد بگذار و chatId خودت را بنویس. فقط به پیام‌های همان chatId جواب بده.' }
    ],
    code: `// کلید هوشمند: رله + دکمه‌ی فیزیکی + فرمان تلگرام
// ⚠️ سمت ۲۲۰ ولت فقط در جعبه‌ی عایق و با فیوز و ارت؛ هرگز بدون قطع برق دست نزن
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
const char* BOT_TOKEN = "YOUR_BOT_TOKEN";
const char* CHAT_ID   = "YOUR_CHAT_ID";

#define RELAY_PIN 26
#define BUTTON_PIN 14
#define LED_PIN 2
// بیشتر ماژول‌های رله فعال پایین‌اند؛ اگر ماژول شما فعال بالاست true کن
#define RELAY_ACTIVE_LOW true

WiFiClientSecure secured;
UniversalTelegramBot bot(BOT_TOKEN, secured);
bool relayOn = false;
unsigned long lastBot = 0, lastBtn = 0;

void setRelay(bool on) {
  relayOn = on;
  digitalWrite(RELAY_PIN, (on == RELAY_ACTIVE_LOW) ? LOW : HIGH);
  digitalWrite(LED_PIN, on ? HIGH : LOW);
}

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  setRelay(false);
  Serial.begin(115200);
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  secured.setInsecure();
  Serial.println("ready");
}

void loop() {
  // دکمه‌ی فیزیکی با حذف نویز (debounce)
  if (digitalRead(BUTTON_PIN) == LOW && millis() - lastBtn > 250) {
    lastBtn = millis();
    setRelay(!relayOn);
    Serial.printf("button -> %s\\n", relayOn ? "ON" : "OFF");
  }
  // بررسی پیام‌های تلگرام هر ۲ ثانیه
  if (millis() - lastBot > 2000) {
    lastBot = millis();
    int n = bot.getUpdates(bot.last_message_received + 1);
    while (n) {
      for (int i = 0; i < n; i++) {
        String cid = bot.messages[i].chat_id;
        String txt = bot.messages[i].text;
        if (cid != CHAT_ID) continue;               // فقط صاحب دستگاه
        if (txt == "/on")  { setRelay(true);  bot.sendMessage(cid, "روشن شد", ""); }
        if (txt == "/off") { setRelay(false); bot.sendMessage(cid, "خاموش شد", ""); }
        if (txt == "/status") bot.sendMessage(cid, relayOn ? "روشن است" : "خاموش است", "");
      }
      n = bot.getUpdates(bot.last_message_received + 1);
    }
  }
}`
  },
  {
    id: 'pir-alarm',
    t: 'هشدار حرکت با سنسور PIR و بوق',
    icon: '🚨',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۲۵ دقیقه',
    scene: 'iotpir',
    desc: 'سنسور PIR حرکت را می‌بیند، بوق فعال می‌زند و LED هشدار روشن می‌شود. اگر به وای‌فای وصل باشیم، خبر هم به MQTT می‌رود.',
    modules: ['ESP32 DevKit V1', 'PIR HC-SR501', 'بوق فعال ۵ ولت', 'LED قرمز', 'مقاومت ۲۲۰ اهم', 'ترانزیستور 2N2222 (برای بوق)'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'BUZZER', toPin: '+', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: '+', color: '#f2635a' }
    ],
    steps: [
      { t: 'سنسور PIR را وصل کن', d: 'VCC به ۵ ولت، GND به GND و OUT به GPIO27. پتانسیومتر حساسیت و زمان را در میانه بگذار.' },
      { t: 'بوق را با ترانزیستور وصل کن', d: 'بوق فعال حدود ۳۰ میلی‌آمپر می‌کشد. برای جریان بیشتر، پایه‌ی منفی بوق را به کلکتور 2N2222 و بیس را با مقاومت ۱ کیلو به GPIO13 وصل کن.' },
      { t: 'LED هشدار را بگذار', d: 'LED قرمز با مقاومت ۲۲۰ اهم به GPIO2 و GND.' },
      { t: '۶۰ ثانیه صبر کن', d: 'PIR پس از روشن شدن تا یک دقیقه کالیبره می‌شود؛ در این زمان حرکتی ندارد. این طبیعی است.' },
      { t: 'تست کن', d: 'دستت را جلوی سنسور حرکت بده: LED روشن و بوق می‌زند و بعد از ۵ ثانیه خاموش می‌شود.' }
    ],
    code: `// هشدار حرکت با PIR HC-SR501 + بوق فعال + LED
#include <WiFi.h>
#include <PubSubClient.h>

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.10";

#define PIR_PIN 27
#define BUZZER_PIN 13
#define LED_PIN 2
#define ALARM_MS 5000

WiFiClient net;
PubSubClient mqtt(net);
unsigned long alarmUntil = 0;
bool wasMotion = false;

void setup() {
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  Serial.begin(115200);

  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  mqtt.setServer(MQTT_HOST, 1883);
  Serial.println("PIR warming up (60s)");
  delay(60000);   // کالیبراسیون اولیه‌ی سنسور
  Serial.println("armed");
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    if (!mqtt.connected()) mqtt.connect("esp32-pir");
    mqtt.loop();
  }

  bool motion = digitalRead(PIR_PIN) == HIGH;
  if (motion && !wasMotion) {
    alarmUntil = millis() + ALARM_MS;
    Serial.println("motion!");
    if (mqtt.connected()) mqtt.publish("home/alarm/motion", "1");
  }
  wasMotion = motion;

  bool alarming = millis() < alarmUntil;
  digitalWrite(LED_PIN, alarming ? HIGH : LOW);
  // بوق به‌صورت متناوب تا پایان زمان هشدار
  if (alarming) { tone(BUZZER_PIN, 2200); } else { noTone(BUZZER_PIN); }
  delay(20);
}`
  },
  {
    id: 'plant-water',
    t: 'آبیاری خودکار گل با سنسور رطوبت خاک',
    icon: '🌱',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotplant',
    desc: 'سنسور خازنی رطوبت خاک میزان آب را می‌سنجد؛ اگر خشک بود، پمپ آب با رله یا ماسفت روشن می‌شود و بعد از چند ثانیه خاموش می‌شود.',
    modules: ['ESP32 DevKit V1', 'سنسور رطوبت خاک خازنی', 'ماژول ماسفت IRF520', 'پمپ آب ۵ تا ۱۲ ولت', 'دیود 1N4007', 'منبع ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SOIL', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SOIL', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'MOSFET', toPin: 'SIG', color: '#5b8cff' },
      { from: 'MOSFET', fromPin: 'V+', to: 'PUMP', toPin: '+', color: '#f2635a' },
      { from: 'MOSFET', fromPin: 'V-', to: 'PUMP', toPin: '-', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سنسور خاک را وصل کن', d: 'VCC به ۳.۳ ولت (نه ۵ ولت)، GND به GND و AOUT به GPIO34 (ورودی آنالوگ ADC1).' },
      { t: 'ماسفت و پمپ را وصل کن', d: 'SIG به GPIO25، تغذیه‌ی پمپ از منبع ۱۲ ولت جدا و GND منبع با GND برد مشترک. دیود 1N4007 موازی پمپ (کاتد به +) بگذار.' },
      { t: 'سنسور را کالیبره کن', d: 'مقدار خام ADC را در خاک خشک و خاک خیس بخوان و در کد به‌جای DRY_RAW و WET_RAW بگذار.' },
      { t: 'حد رطوبت را تعیین کن', d: 'اگر مقدار خام بیشتر از حد خشک شد (خاک خشک ADC بالاتر می‌دهد) پمپ را ۳ ثانیه روشن کن و بعد ۱۰ دقیقه صبر کن.' },
      { t: 'تست کن', d: 'سنسور را در خاک خشک بگذار و ببین پمپ روشن می‌شود و بعد از چند ثانیه خاموش.' }
    ],
    code: `// آبیاری خودکار گل: سنسور خازنی رطوبت خاک + ماسفت + پمپ
#include <WiFi.h>

#define SOIL_PIN 34
#define PUMP_PIN 25
#define PUMP_MS 3000
#define COOLDOWN_MS 600000UL   // ۱۰ دقیقه

// مقدار خام ADC در خاک خشک و خاک خیس (کالیبره کن)
const int DRY_RAW = 2600;
const int WET_RAW = 1200;

unsigned long lastWater = 0;

void pump(bool on) { digitalWrite(PUMP_PIN, on ? HIGH : LOW); }

void setup() {
  pinMode(PUMP_PIN, OUTPUT);
  pump(false);
  Serial.begin(115200);
  analogReadResolution(12);
}

void loop() {
  int raw = analogRead(SOIL_PIN);
  int pct = map(raw, DRY_RAW, WET_RAW, 0, 100);
  pct = constrain(pct, 0, 100);
  Serial.printf("soil raw=%d  moisture=%d%%\\n", raw, pct);

  bool dry = raw > DRY_RAW;
  bool cooldownOk = (millis() - lastWater > COOLDOWN_MS) || lastWater == 0;
  if (dry && cooldownOk) {
    Serial.println("watering...");
    pump(true);
    delay(PUMP_MS);
    pump(false);
    lastWater = millis();
  }
  delay(1000);
}`
  },
  {
    id: 'rfid-lock',
    t: 'قفل درب با کارت RFID و سروو',
    icon: '🔐',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotrfid',
    desc: 'کارت RFID خوانده می‌شود؛ اگر UID آن در فهرست مجاز بود، سروو قفل را باز می‌کند و OLED پیام می‌دهد.',
    modules: ['ESP32 DevKit V1', 'RFID RC522', 'سروو SG90', 'OLED SSD1306 I2C', 'LED سبز و قرمز'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'RC522', toPin: 'MOSI', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'RC522', toPin: 'MISO', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO', toPin: 'SIG', color: '#ffd23f' }
    ],
    steps: [
      { t: 'RFID را روی SPI وصل کن', d: 'RC522 فقط ۳.۳ ولت می‌خواهد؛ ۵ ولت آن را می‌سوزاند. SDA=GPIO5، SCK=GPIO18، MOSI=GPIO23، MISO=GPIO19 و RST=GPIO4.' },
      { t: 'سروو را وصل کن', d: 'سیم نارنجی (SIG) به GPIO13، قرمز به ۵ ولت و قهوه‌ای به GND. سروو جریان راه‌اندازی زیادی می‌کشد؛ بهتر است از ۵ ولت جداگانه با GND مشترک تغذیه شود.' },
      { t: 'UID کارت خودت را بخوان', d: 'اسکچ خواندن UID را اجرا کن، کارت را روی سنسور بگذار و رشته‌ی UID را در فهرست مجاز کد بگذار.' },
      { t: 'زاویه‌ی باز و بسته‌ی سروو را تنظیم کن', d: 'سروو ۰ تا ۱۸۰ درجه دارد. در کد ۹۰ درجه بسته و ۱۰ درجه باز (یا برعکس، بسته به مکانیک قفل) بگذار.' },
      { t: 'تست کن', d: 'کارت مجاز: LED سبز و باز شدن قفل برای ۳ ثانیه. کارت ناشناس: LED قرمز و پیام «دسترسی رد شد».' }
    ],
    code: `// قفل هوشمند: RFID RC522 + سروو SG90 + OLED
#include <SPI.h>
#include <MFRC522.h>
#include <ESP32Servo.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define RST_PIN 4
#define SS_PIN  5
#define SERVO_PIN 13
#define LED_OK 16
#define LED_NO 17

MFRC522 rfid(SS_PIN, RST_PIN);
Servo lock;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

// UID کارت‌های مجاز را اینجا بگذار (با اسکچ خواندن UID به‌دست می‌آید)
const String ALLOWED[] = { "A1B2C3D4", "11223344" };

void show(String l1, String l2) {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 10); oled.println(l1);
  oled.setCursor(0, 32); oled.println(l2);
  oled.display();
}

void setup() {
  Serial.begin(115200);
  SPI.begin(18, 19, 23, SS_PIN);
  rfid.PCD_Init();
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pinMode(LED_OK, OUTPUT);
  pinMode(LED_NO, OUTPUT);
  lock.attach(SERVO_PIN);
  lock.write(90);          // بسته
  show("Smart lock", "Card please");
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;

  String uid = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(rfid.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  Serial.println("UID: " + uid);

  bool ok = false;
  for (String a : ALLOWED) if (a == uid) ok = true;

  if (ok) {
    digitalWrite(LED_OK, HIGH);
    show("Welcome", "Door unlocked");
    lock.write(10);
    delay(3000);
    lock.write(90);
    digitalWrite(LED_OK, LOW);
  } else {
    digitalWrite(LED_NO, HIGH);
    show("Access denied", uid);
    delay(1500);
    digitalWrite(LED_NO, LOW);
  }
  rfid.PICC_HaltA();
  show("Smart lock", "Card please");
}`
  },
  {
    id: 'ultrasonic-parking',
    t: 'سنسور پارکینگ با HC-SR04 و نمایشگر',
    icon: '📏',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۲۵ دقیقه',
    scene: 'iotpark',
    desc: 'فاصله را با اولتراسونیک می‌سنجیم و روی OLED نشان می‌دهیم. نزدیک‌تر از ۳۰ سانتی‌متر، بوق و LED هشدار روشن می‌شود.',
    modules: ['ESP32 DevKit V1', 'HC-SR04', 'OLED SSD1306 I2C', 'بوق فعال ۵ ولت', 'مقاومت ۱ کیلو و ۲ کیلو (تقسیم ولتاژ)'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO12', to: 'HC-SR04', toPin: 'TRIG', color: '#ffd23f' },
      { from: 'HC-SR04', fromPin: 'ECHO', to: 'ESP32', toPin: 'GPIO14', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'BUZZER', toPin: '+', color: '#5b8cff' }
    ],
    steps: [
      { t: 'HC-SR04 را وصل کن', d: 'VCC به ۵ ولت، GND به GND، TRIG به GPIO12. ECHO خروجی ۵ ولتی دارد؛ با یک تقسیم‌کننده‌ی مقاومتی (۱ کیلو سری و ۲ کیلو به GND) آن را به ۳.۳ ولت برسان.' },
      { t: 'OLED را وصل کن', d: 'SDA به GPIO21 و SCL به GPIO22 و تغذیه از ۳.۳ ولت.' },
      { t: 'بوق را بگذار', d: 'پایه‌ی مثبت بوق به GPIO13 و منفی به GND.' },
      { t: 'فرمول فاصله را ببین', d: 'فاصله به سانتی‌متر = مدت پالس برگشت (میکروثانیه) × ۰.۰۳۴ / ۲. صدا در هر میکروثانیه ۰.۰۳۴ سانتی‌متر می‌رود.' },
      { t: 'تست کن', d: 'دستت را جلوی سنسور ببر: عدد روی نمایشگر کم می‌شود و زیر ۳۰ سانتی‌متر بوق می‌زند.' }
    ],
    code: `// سنسور فاصله و هشدار پارکینگ: HC-SR04 + OLED + بوق
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define TRIG 12
#define ECHO 14
#define BUZZER 13
#define ALARM_CM 30

Adafruit_SSD1306 oled(128, 64, &Wire, -1);

float readCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long dur = pulseIn(ECHO, HIGH, 30000);   // تایم‌اوت ۳۰ms
  if (dur == 0) return -1;                          // بیرون از برد
  return dur * 0.0343f / 2.0f;
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(115200);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float cm = readCm();
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0); oled.println("Parking sensor");
  oled.setTextSize(2);
  oled.setCursor(0, 22);
  if (cm < 0) oled.println("-- out --");
  else { oled.print(cm, 1); oled.println(" cm"); }
  oled.display();

  bool near = (cm > 0 && cm < ALARM_CM);
  if (near) tone(BUZZER, 1800); else noTone(BUZZER);
  Serial.printf("distance=%.1f cm near=%d\\n", cm, near);
  delay(150);
}`
  },
  {
    id: 'raspi-weather',
    t: 'ایستگاه هواشناسی با رزبری پای و پایتون',
    icon: '🍓',
    level: 'متوسط',
    board: 'Raspberry Pi 4 Model B',
    time: '۶۰ دقیقه',
    scene: 'iotweather',
    desc: 'روی رزبری پای، BME280 دما و فشار و رطوبت را می‌خواند و یک وب‌سرور کوچک Flask صفحه‌ی زنده نشان می‌دهد. همان داده روی MQTT هم می‌رود.',
    modules: ['Raspberry Pi 4 Model B', 'BME280 Temperature Humidity Pressure Sensor', 'کارت MicroSD ۱۶ گیگابایت', 'منبع ۵ ولت ۳ آمپر'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 1 3V3', to: 'BME280', toPin: 'VIN', color: '#e04a4a' },
      { from: 'Pi', fromPin: 'Pin 6 GND', to: 'BME280', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pi', fromPin: 'Pin 3 SDA', to: 'BME280', toPin: 'SDA', color: '#5b8cff' },
      { from: 'Pi', fromPin: 'Pin 5 SCL', to: 'BME280', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'I²C را روی رزبری پای فعال کن', d: 'با sudo raspi-config وارد Interface Options → I2C شو و فعالش کن. بعد از ری‌استارت با sudo i2cdetect -y 1 آدرس ۰x76 یا ۰x77 را ببین.' },
      { t: 'سیم‌ها را وصل کن', d: 'پایه‌ی ۱ (۳.۳ ولت) به VIN، پایه‌ی ۶ (GND) به GND، پایه‌ی ۳ (SDA) به SDA و پایه‌ی ۵ (SCL) به SCL. پایه‌های GPIO فقط ۳.۳ ولت را تحمل می‌کنند.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'sudo pip3 install flask smbus2 paho-mqtt bme280 را اجرا کن (یا از کتابخانه‌ی adafruit-circuitpython-bme280 استفاده کن).' },
      { t: 'اسکریپت را اجرا کن', d: 'python3 weather.py را بزن و در مرورگر آدرس http://<IP پای>:8080 را باز کن؛ دما و فشار هر ۵ ثانیه تازه می‌شود.' },
      { t: 'سرویس خودکار بساز', d: 'با systemd یک فایل .service بساز تا اسکریپت بعد از هر ری‌استارت خودش بالا بیاید.' }
    ],
    code: `# ایستگاه هواشناسی رزبری پای: BME280 + Flask + MQTT
# نصب: sudo pip3 install flask smbus2 paho-mqtt RPi.bme280
import time, threading, json
from flask import Flask, jsonify
import smbus2
import bme280
import paho.mqtt.client as mqtt

I2C_BUS = smbus2.SMBus(1)
ADDR = 0x76                       # اگر i2cdetect 0x77 نشان داد اینجا عوض کن
MQTT_HOST = "192.168.1.10"
TOPIC = "home/weather"

app = Flask(__name__)
latest = {"temp": None, "hum": None, "press": None, "time": None}

def read_sensor():
    cal = bme280.load_calibration_params(I2C_BUS, ADDR)
    d = bme280.sample(I2C_BUS, ADDR, cal)
    return round(d.temperature, 2), round(d.humidity, 1), round(d.pressure, 1)

@app.route("/")
def index():
    t, h, p = latest["temp"], latest["hum"], latest["press"]
    return f"""<html lang="fa" dir="rtl"><head><meta charset="utf-8">
    <title>ایستگاه هواشناسی</title>
    <meta http-equiv="refresh" content="5"></head>
    <body style="font-family:sans-serif;background:#0b111c;color:#eef4ff;text-align:center;padding:40px">
    <h1>🌤️ ایستگاه هواشناسی</h1>
    <h2>دما: {t} °C</h2><h2>رطوبت: {h} %</h2><h2>فشار: {p} hPa</h2>
    <p>آخرین به‌روزرسانی: {latest['time']}</p></body></html>"""

@app.route("/api/data")
def api():
    return jsonify(latest)

def loop():
    cli = mqtt.Client()
    try:
        cli.connect(MQTT_HOST, 1883, 60)
    except Exception as e:
        print("MQTT not connected:", e)
    while True:
        try:
            t, h, p = read_sensor()
            latest.update(temp=t, hum=h, press=p, time=time.strftime("%H:%M:%S"))
            print(latest)
            cli.publish(TOPIC, json.dumps(latest))
        except Exception as e:
            print("sensor error:", e)
        time.sleep(5)

if __name__ == "__main__":
    threading.Thread(target=loop, daemon=True).start()
    app.run(host="0.0.0.0", port=8080)`
  },
  {
    id: 'raspi-camera',
    t: 'دوربین نظارتی رزبری پای با تشخیص حرکت',
    icon: '📷',
    level: 'پیشرفته',
    board: 'Raspberry Pi 4 Model B',
    time: '۹۰ دقیقه',
    scene: 'iotcam',
    desc: 'دوربین CSI یا ماژول USB روی رزبری پای عکس می‌گیرد؛ اگر حرکت تشخیص داده شد، عکس را با تاریخ ذخیره می‌کند و روی تلگرام می‌فرستد.',
    modules: ['Raspberry Pi 4 Model B', 'دوربین Raspberry Pi Camera v2 یا ماژول دوربین USB', 'کارت MicroSD ۳۲ گیگابایت', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'Pi', fromPin: 'CSI', to: 'CAMERA', toPin: 'FPC', color: '#ffd23f' },
      { from: 'Pi', fromPin: 'Pin 11 GPIO17', to: 'R1', toPin: '1', color: '#34c97a' },
      { from: 'R1', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'LED', toPin: '-', color: '#8a93a6' }
    ],
    steps: [
      { t: 'دوربین را وصل کن', d: 'نوار FPC دوربین را در اسلات CSI با احتیاط بزن (طرف فلزی به سمت هیت‌سینک) و قفلش را ببند.' },
      { t: 'دوربین را در سیستم فعال کن', d: 'با sudo raspi-config در Interface Options گزینه‌ی Camera را فعال کن و ری‌استارت بزن. با libcamera-still -o test.jpg تست کن.' },
      { t: 'کتابخانه‌ها را نصب کن', d: 'sudo pip3 install picamera2 opencv-python-headless requests را اجرا کن.' },
      { t: 'LED وضعیت را وصل کن', d: 'LED با مقاومت ۲۲۰ اهم بین پایه‌ی ۱۱ (GPIO17) و پایه‌ی ۹ (GND). وقتی برنامه عکس می‌گیرد روشن می‌شود.' },
      { t: 'برنامه را اجرا و تنظیم کن', d: 'آستانه‌ی حساسیت (دلتای تصویر) و فاصله‌ی زمانی بین عکس‌ها را تنظیم کن. عکس‌ها در پوشه‌ی captures با تاریخ ذخیره می‌شوند.' }
    ],
    code: `# دوربین نظارتی رزبری پای با تشخیص حرکت (OpenCV) + ارسال به تلگرام
# نصب: sudo pip3 install picamera2 opencv-python-headless requests
import time, os, datetime, requests
import cv2
import numpy as np
from picamera2 import Picamera2
from gpiozero import LED

BOT_TOKEN = "YOUR_BOT_TOKEN"
CHAT_ID = "YOUR_CHAT_ID"
OUT_DIR = "captures"
THRESHOLD = 25000          # تعداد پیکسل‌های تغییر یافته برای تشخیص حرکت
MIN_INTERVAL = 20          # حداقل فاصله بین دو عکس (ثانیه)

os.makedirs(OUT_DIR, exist_ok=True)
led = LED(17)
picam2 = Picamera2()
picam2.configure(picam2.create_preview_configuration(
    main={"size": (1280, 720), "format": "BGR888"}))
picam2.start()
time.sleep(2)

def send_photo(path):
    try:
        with open(path, "rb") as f:
            requests.post(
                f"https://api.telegram.org/bot{BOT_TOKEN}/sendPhoto",
                data={"chat_id": CHAT_ID, "caption": os.path.basename(path)},
                files={"photo": f}, timeout=30)
    except Exception as e:
        print("telegram error:", e)

prev = None
last = 0
while True:
    frame = picam2.capture_array()
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (21, 21), 0)

    if prev is not None and time.time() - last > MIN_INTERVAL:
        diff = cv2.absdiff(prev, gray)
        _, th = cv2.threshold(diff, 25, 255, cv2.THRESH_BINARY)
        th = cv2.dilate(th, None, iterations=2)
        changed = cv2.countNonZero(th)
        if changed > THRESHOLD:
            name = datetime.datetime.now().strftime("motion_%Y%m%d_%H%M%S.jpg")
            path = os.path.join(OUT_DIR, name)
            cv2.imwrite(path, frame)
            led.on()
            print("motion ->", path, changed)
            send_photo(path)
            time.sleep(0.5)
            led.off()
            last = time.time()
    prev = gray
    time.sleep(0.2)`
  },
  {
    id: 'esp32-cam-stream',
    t: 'استریم تصویر با ESP32-CAM و کنترل از مرورگر',
    icon: '🎥',
    level: 'پیشرفته',
    board: 'ESP32-CAM (AI-Thinker)',
    time: '۶۰ دقیقه',
    scene: 'iotcamstream',
    desc: 'برد ESP32-CAM یک سرور وب کوچک روی خودش دارد: تصویر زنده در مرورگر، دکمه‌ی فلاش و ذخیره‌ی عکس در کارت SD.',
    modules: ['ESP32-CAM AI-Thinker', 'مبدل USB به TTL (CH340)', 'کارت MicroSD ۸ گیگابایت', 'کلید فشاری (برای حالت فلش)'],
    wires: [
      { from: 'ESP32-CAM', fromPin: '5V', to: 'USB-TTL', toPin: '5V', color: '#e04a4a' },
      { from: 'ESP32-CAM', fromPin: 'GND', to: 'USB-TTL', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32-CAM', fromPin: 'U0R (TX)', to: 'USB-TTL', toPin: 'RX', color: '#ffd23f' },
      { from: 'ESP32-CAM', fromPin: 'U0T (RX)', to: 'USB-TTL', toPin: 'TX', color: '#34c97a' },
      { from: 'ESP32-CAM', fromPin: 'GPIO0', to: 'SW', toPin: '1', color: '#5b8cff' },
      { from: 'SW', fromPin: '2', to: 'GND', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'برد را با مبدل USB-TTL وصل کن', d: '5V به ۵ ولت، GND به GND، TX برد به RX مبدل و RX برد به TX مبدل. سطح ولتاژ هر دو باید ۳.۳ ولت باشد.' },
      { t: 'وارد حالت فلش شو', d: 'GPIO0 را به GND وصل کن (با دکمه) و بعد EN را یک بار لمس کن. حالا آپلود را شروع کن و بعد از تمام شدن، GPIO0 را آزاد کن.' },
      { t: 'تنظیمات برد را در کد بگذار', d: 'در Arduino IDE برد را AI Thinker ESP32-CAM انتخاب کن، PSRAM را فعال کن و شبکه‌ی خودت را در کد بنویس.' },
      { t: 'آدرس IP را ببین', d: 'پس از آپلود، Serial Monitor را روی ۱۱۵۲۰۰ بگذار و IP را بخوان. همان آدرس را در مرورگر باز کن.' },
      { t: 'فلاش و کارت SD را تست کن', d: 'در صفحه‌ی وب دکمه‌ی فلاش (GPIO4) و دکمه‌ی عکس را امتحان کن. برای کارت SD، درایور SD را به‌صورت جداگانه در کد فعال کن.' }
    ],
    code: `// استریم تصویر ESP32-CAM با سرور وب + کنترل فلاش
// Arduino IDE: برد را AI Thinker ESP32-CAM انتخاب کن و PSRAM را فعال کن
#include "esp_camera.h"
#include <WiFi.h>
#include "esp_http_server.h"

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";

#define FLASH_LED 4

// پین‌های دوربین برای برد AI Thinker ESP32-CAM
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

httpd_handle_t server = NULL;

static esp_err_t streamHandler(httpd_req_t *req) {
  camera_fb_t *fb = NULL;
  esp_err_t res = httpd_resp_set_type(req, "multipart/x-mixed-replace;boundary=frame");
  if (res != ESP_OK) return res;
  while (true) {
    fb = esp_camera_fb_get();
    if (!fb) { Serial.println("camera capture failed"); continue; }
    char part[128];
    size_t hlen = snprintf(part, sizeof(part),
      "--frame\\r\\nContent-Type: image/jpeg\\r\\nContent-Length: %u\\r\\n\\r\\n", fb->len);
    if (httpd_resp_send_chunk(req, part, hlen) != ESP_OK ||
        httpd_resp_send_chunk(req, (const char *)fb->buf, fb->len) != ESP_OK ||
        httpd_resp_send_chunk(req, "\\r\\n", 2) != ESP_OK) {
      esp_camera_fb_return(fb);
      break;
    }
    esp_camera_fb_return(fb);
  }
  return ESP_OK;
}

static esp_err_t indexHandler(httpd_req_t *req) {
  const char* html = "<html lang='fa' dir='rtl'><head><meta charset='utf-8'>"
    "<title>ESP32-CAM</title></head><body style='background:#0b111c;color:#eef4ff;text-align:center'>"
    "<h2>استریم زنده</h2><img src='/stream' style='width:96%;border-radius:10px'>"
    "<p><a href='/flash' style='color:#ffd23f'>تغییر وضعیت فلاش</a></p></body></html>";
  httpd_resp_set_type(req, "text/html; charset=utf-8");
  return httpd_resp_send(req, html, HTTPD_RESP_USE_STRLEN);
}

static esp_err_t flashHandler(httpd_req_t *req) {
  static bool on = false;
  on = !on;
  digitalWrite(FLASH_LED, on ? HIGH : LOW);
  httpd_resp_set_type(req, "text/plain");
  return httpd_resp_sendstr(req, on ? "flash on" : "flash off");
}

void setup() {
  Serial.begin(115200);
  pinMode(FLASH_LED, OUTPUT);

  camera_config_t cfg = {};
  cfg.ledc_channel = LEDC_CHANNEL_0;
  cfg.ledc_timer = LEDC_TIMER_0;
  cfg.pin_d0 = Y2_GPIO_NUM; cfg.pin_d1 = Y3_GPIO_NUM; cfg.pin_d2 = Y4_GPIO_NUM;
  cfg.pin_d3 = Y5_GPIO_NUM; cfg.pin_d4 = Y6_GPIO_NUM; cfg.pin_d5 = Y7_GPIO_NUM;
  cfg.pin_d6 = Y8_GPIO_NUM; cfg.pin_d7 = Y9_GPIO_NUM;
  cfg.pin_xclk = XCLK_GPIO_NUM; cfg.pin_pclk = PCLK_GPIO_NUM;
  cfg.pin_vsync = VSYNC_GPIO_NUM; cfg.pin_href = HREF_GPIO_NUM;
  cfg.pin_sscb_sda = SIOD_GPIO_NUM; cfg.pin_sscb_scl = SIOC_GPIO_NUM;
  cfg.pin_pwdn = PWDN_GPIO_NUM; cfg.pin_reset = RESET_GPIO_NUM;
  cfg.xclk_freq_hz = 20000000;
  cfg.pixel_format = PIXFORMAT_JPEG;
  cfg.frame_size = psramFound() ? FRAMESIZE_VGA : FRAMESIZE_QVGA;
  cfg.jpeg_quality = 12;
  cfg.fb_count = psramFound() ? 2 : 1;

  if (esp_camera_init(&cfg) != ESP_OK) { Serial.println("camera init failed"); return; }

  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(400);
  Serial.print("Open: http://"); Serial.println(WiFi.localIP());

  httpd_config_t c = HTTPD_DEFAULT_CONFIG();
  c.server_port = 80;
  httpd_start(&server, &c);
  httpd_uri_t u1 = { "/", HTTP_GET, indexHandler, NULL };
  httpd_uri_t u2 = { "/stream", HTTP_GET, streamHandler, NULL };
  httpd_uri_t u3 = { "/flash", HTTP_GET, flashHandler, NULL };
  httpd_register_uri_handler(server, &u1);
  httpd_register_uri_handler(server, &u2);
  httpd_register_uri_handler(server, &u3);
}

void loop() { delay(1000); }`
  },
  {
    id: 'lora-nodes',
    t: 'شبکه‌ی سنسور بی‌سیم با LoRa (دو گره)',
    icon: '📡',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1 + LoRa SX1278',
    time: '۹۰ دقیقه',
    scene: 'iotlora',
    desc: 'دو گره‌ی LoRa: یکی سنسور دما و رطوبت را می‌فرستد و دیگری می‌گیرد و روی سریال نشان می‌دهد. برد LoRa در فضای باز چند کیلومتر است.',
    modules: ['۲ عدد ESP32 DevKit V1', '۲ عدد LoRa SX1278 (۴۳۳ مگاهرتز)', 'DHT22 Temperature Humidity Sensor', 'آنتن ۴۳۳ مگاهرتز', 'مقاومت ۱۰ کیلو‌اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'LoRa', toPin: '3.3V', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'LoRa', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'LoRa', toPin: 'NSS', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'LoRa', toPin: 'SCK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'LoRa', toPin: 'MOSI', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'LoRa', toPin: 'MISO', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'LoRa', toPin: 'DIO0', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' }
    ],
    steps: [
      { t: 'ماژول LoRa را وصل کن', d: '۳.۳ ولت و GND، و SPI: NSS=GPIO5، SCK=GPIO18، MOSI=GPIO23، MISO=GPIO19. پایه‌ی DIO0 برای اعلام دریافت بسته به GPIO4.' },
      { t: 'آنتن را بزن', d: 'هرگز ماژول LoRa را بدون آنتن روشن نکن؛ تقویت‌کننده بدون بار آنتن می‌سوزد.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی LoRa by Sandeep Mistry را از Library Manager نصب کن.' },
      { t: 'فرکانس و شماره‌ی گره را یکسان کن', d: 'هر دو گره باید روی همان فرکانس (۴۳۳ مگاهرتز) و همان sync word باشند. یکی را فرستنده و دیگری را گیرنده کن.' },
      { t: 'برد را تست کن', d: 'دما و رطوبت هر ۵ ثانیه از گره‌ی ۱ به گره‌ی ۲ می‌رسد. فاصله را کم‌کم زیاد کن و RSSI را در سریال ببین.' }
    ],
    code: `// گره‌ی فرستنده‌ی LoRa: DHT22 + SX1278 روی ESP32
// کتابخانه: LoRa by Sandeep Mistry (Library Manager)
#include <SPI.h>
#include <LoRa.h>
#include <DHT.h>

#define DHT_PIN 4
#define DHT_TYPE DHT22
#define NSS 5
#define DIO0 4
#define FREQ 433E6

DHT dht(DHT_PIN, DHT_TYPE);

void setup() {
  Serial.begin(115200);
  dht.begin();
  SPI.begin(18, 19, 23, NSS);
  LoRa.setPins(NSS, -1, DIO0);
  if (!LoRa.begin(FREQ)) { Serial.println("LoRa init failed"); while (1); }
  LoRa.setSyncWord(0x12);        // باید در گیرنده هم همین باشد
  Serial.println("LoRa sender ready");
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { Serial.println("DHT NaN"); delay(2000); return; }

  String msg = String("T=") + String(t, 1) + ",H=" + String(h, 0);
  LoRa.beginPacket();
  LoRa.print(msg);
  LoRa.endPacket();
  Serial.println("sent: " + msg);
  delay(5000);
}

// ---------- گره‌ی گیرنده ----------
// همان سیم‌کشی، بدون DHT؛ در setup: LoRa.begin(FREQ) و LoRa.setSyncWord(0x12)
// در loop:
//   int sz = LoRa.parsePacket();
//   if (sz) { String s = ""; while (LoRa.available()) s += (char)LoRa.read();
//             Serial.printf("recv %s  RSSI %d\\n", s.c_str(), LoRa.packetRssi()); }`
  },
  {
    id: 'energy-meter',
    t: 'پایش مصرف برق خانه با ACS712',
    icon: '⚡',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۷۵ دقیقه',
    scene: 'iotenergy',
    desc: 'سنسور جریان ACS712 روی مسیر فاز قرار می‌گیرد و جریان و توان مصرفی را می‌سنجد. داده به MQTT می‌رود و در داشبورد نشان داده می‌شود.',
    modules: ['ESP32 DevKit V1', 'ACS712 20A Current Sensor', 'OLED SSD1306 I2C', 'مقاومت ۱۰ کیلو و ۲۰ کیلو (تقسیم ولتاژ)'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'ACS712', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'ACS712', toPin: 'GND', color: '#8a93a6' },
      { from: 'ACS712', fromPin: 'OUT', to: 'DIVIDER', toPin: 'IN', color: '#ffd23f' },
      { from: 'DIVIDER', fromPin: 'OUT', to: 'ESP32', toPin: 'GPIO34', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'برق را قطع کن', d: 'کار با ۲۲۰ ولت بدون قطع فیوز ممنوع است. با مولتی‌متر مطمئن شو خط بی‌برق است و دستکش عایق بپوش.' },
      { t: 'سنسور را روی سیم فاز بگذار', d: 'سیم فاز از ترمینال IP+ سنسور عبور می‌کند (سری با بار). ترمینال‌های AC را با سیم ضخیم و پیچ محکم ببند.' },
      { t: 'خروجی آنالوگ را تقسیم کن', d: 'ACS712 خروجی ۵ ولتی دارد. با یک مقاومت ۱۰ کیلو سری و ۲۰ کیلو به GND، خروجی به ۳.۳ ولت می‌رسد و به GPIO34 (ADC1) می‌رود.' },
      { t: 'صفر را کالیبره کن', d: 'در حالت بی‌بار، مقدار ADC را بخوان؛ باید حدود ۲۰۴۸ باشد (نصف ۴۰۹۵). این عدد را در کد به‌عنوان zero در بیاور.' },
      { t: 'تست با بار معلوم', d: 'یک لامپ ۱۰۰ وات (حدود ۰.۴۵ آمپر) روشن کن و عدد جریان را ببین. خطا در حد ۵٪ طبیعی است.' }
    ],
    code: `// پایش مصرف برق: ACS712 20A + تقسیم ولتاژ + OLED + MQTT
// ⚠️ سمت ۲۲۰ ولت فقط با برق قطع‌شده؛ سنسور را با سیم ضخیم و محکم ببند
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <WiFi.h>
#include <PubSubClient.h>

#define ACS_PIN 34
#define ACS_SENS 0.100f        // ۱۰۰ میلی‌ولت بر آمپر برای مدل ۲۰ آمپری
#define DIV_RATIO 3.0f         // نسبت تقسیم‌کننده: (10k + 20k) / 20k
#define VREF 3.3f
#define MAINS 220.0f

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WiFiClient net;
PubSubClient mqtt(net);
float zeroAdc = 2048;
unsigned long lastSend = 0;

float readAmps() {
  long sum = 0;
  for (int i = 0; i < 200; i++) { sum += analogRead(ACS_PIN); delayMicroseconds(200); }
  float adc = sum / 200.0f;
  float v = adc * VREF / 4095.0f * DIV_RATIO;   // ولتاژ واقعی خروجی سنسور
  return (v - (VREF * DIV_RATIO) / 2.0f) / ACS_SENS;
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);
  WiFi.begin("YOUR_WIFI", "YOUR_PASS");
  while (WiFi.status() != WL_CONNECTED) delay(400);
  mqtt.setServer("192.168.1.10", 1883);
}

void loop() {
  float amps = readAmps();
  float watts = amps * MAINS;

  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0); oled.println("Power monitor");
  oled.setTextSize(2);
  oled.setCursor(0, 20); oled.print(amps, 2); oled.println(" A");
  oled.setCursor(0, 42); oled.print(watts, 0); oled.println(" W");
  oled.display();

  if (millis() - lastSend > 5000) {
    lastSend = millis();
    if (!mqtt.connected()) mqtt.connect("esp32-power");
    if (mqtt.connected()) {
      char b[24];
      dtostrf(amps, 5, 2, b); mqtt.publish("home/power/amps", b);
      dtostrf(watts, 6, 0, b); mqtt.publish("home/power/watts", b);
    }
  }
  delay(300);
}`
  },
  {
    id: 'raspi-relay-web',
    t: 'وب‌سرور کنترل رله با رزبری پای (Flask)',
    icon: '🖥️',
    level: 'متوسط',
    board: 'Raspberry Pi 4 Model B',
    time: '۴۵ دقیقه',
    scene: 'iotweb',
    desc: 'یک صفحه‌ی وب ساده روی رزبری پای که با دکمه‌هایش رله را روشن و خاموش می‌کند و وضعیت را نشان می‌دهد. از موبایل هم در همان شبکه باز می‌شود.',
    modules: ['Raspberry Pi 4 Model B', 'ماژول رله ۵ ولت', 'ترانزیستور 2N2222 و مقاومت ۱ کیلو', 'دیود 1N4007', 'منبع ۵ ولت'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 1 3V3', to: 'DRIVER', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pi', fromPin: 'Pin 11 GPIO17', to: 'DRIVER', toPin: 'IN', color: '#ffd23f' },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'DRIVER', toPin: 'GND', color: '#8a93a6' },
      { from: 'DRIVER', fromPin: 'OUT', to: 'RELAY', toPin: 'COIL', color: '#5b8cff' }
    ],
    steps: [
      { t: 'درایور رله را بساز', d: 'پایه‌ی GPIO17 با مقاومت ۱ کیلو به بیس 2N2222؛ امیتر به GND؛ کلکتور به یک سر کویل رله؛ سر دیگر کویل به ۵ ولت. دیود 1N4007 موازی کویل (کاتد به +۵V).' },
      { t: 'فلاسک را نصب کن', d: 'sudo pip3 install flask را اجرا کن.' },
      { t: 'اسکریپت را بساز', d: 'فایل relay_web.py را با کد زیر بساز و با python3 اجرا کن.' },
      { t: 'در مرورگر باز کن', d: 'از موبایل یا کامپیوتر در همان شبکه، http://<IP پای>:8080 را باز کن و دکمه‌ی روشن/خاموش را بزن.' },
      { t: 'سمت بار را وصل کن', d: 'با برق قطع‌شده، کنتاکت رله را سری با لامپ ببند و همه را در جعبه‌ی عایق قرار بده.' }
    ],
    code: `# وب‌سرور کنترل رله با رزبری پای + Flask
# نصب: sudo pip3 install flask
# ⚠️ سمت ۲۲۰ ولت فقط با برق قطع‌شده و در جعبه‌ی عایق
from flask import Flask, request, redirect
from gpiozero import OutputDevice

RELAY_PIN = 17
relay = OutputDevice(RELAY_PIN, active_high=True, initial_value=False)
app = Flask(__name__)

PAGE = """<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>کنترل رله</title></head>
<body style="font-family:sans-serif;background:#0b111c;color:#eef4ff;text-align:center;padding:40px">
<h1>کنترل رله</h1>
<h2 style="color:{color}">{state}</h2>
<p><a href="/on" style="color:#34c97a;font-size:24px">روشن کن</a> |
   <a href="/off" style="color:#f2635a;font-size:24px">خاموش کن</a></p>
<p>پایه: GPIO{pin}</p></body></html>"""

def render():
    on = relay.value
    return PAGE.format(color="#34c97a" if on else "#f2635a",
                       state="روشن" if on else "خاموش", pin=RELAY_PIN)

@app.route("/")
def index():
    return render()

@app.route("/on")
def on():
    relay.on()
    return redirect("/")

@app.route("/off")
def off():
    relay.off()
    return redirect("/")

@app.route("/api/state")
def state():
    return {"relay": bool(relay.value), "pin": RELAY_PIN}

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)`
  },
  {
    id: 'mqtt-node-red',
    t: 'گره‌ی MQTT و داشبورد Node-RED',
    icon: '📊',
    level: 'متوسط',
    board: 'ESP32 DevKit V1 + رزبری پای',
    time: '۷۵ دقیقه',
    scene: 'iotnodered',
    desc: 'ESP32 داده‌ی دما را به بروکر MQTT می‌فرستد و Node-RED روی رزبری پای آن را در داشبورد نشان می‌دهد و از همان‌جا فرمان برمی‌گرداند.',
    modules: ['ESP32 DevKit V1', 'DHT22 Temperature Humidity Sensor', 'Raspberry Pi 4 Model B', 'رله ۱ کاناله ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#5b8cff' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'بروکر MQTT را نصب کن', d: 'روی رزبری پای: sudo apt install mosquitto mosquitto-clients و بعد sudo systemctl enable --now mosquitto.' },
      { t: 'Node-RED را نصب کن', d: 'با اسکریپت رسمی bash <(curl -sL https://raw.githubusercontent.com/node-red/linux-installers/master/debian/update-nodejs-and-nodered) نصبش کن و با systemctl enable --now nodered اجرا کن.' },
      { t: 'پنل Node-RED را باز کن', d: 'در مرورگر http://<IP پای>:1880 را باز کن و سه گره بگذار: mqtt in، gauge (نمایشگر) و mqtt out برای فرمان.' },
      { t: 'ESP32 را به همان بروکر وصل کن', d: 'آدرس IP رزبری پای را در کد بگذار و موضوع‌ها را یکی کن: home/room/temp برای خواندن و home/room/relay برای فرمان.' },
      { t: 'داشبورد را ببین', d: 'در پنل داشبورد، دما را زنده ببین و با کلید، رله را روشن و خاموش کن.' }
    ],
    code: `// گره‌ی MQTT دوطرفه: دما را می‌فرستد و فرمان رله را می‌گیرد
#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define RELAY_PIN 26

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.20";   // IP رزبری پای
const char* TOPIC_TEMP = "home/room/temp";
const char* TOPIC_RELAY = "home/room/relay";

DHT dht(DHTPIN, DHTTYPE);
WiFiClient net;
PubSubClient mqtt(net);
unsigned long lastRead = 0;

void onMessage(char* topic, byte* payload, unsigned int len) {
  String v;
  for (unsigned int i = 0; i < len; i++) v += (char)payload[i];
  v.trim();
  Serial.printf("cmd %s -> %s\\n", topic, v.c_str());
  if (String(topic) == TOPIC_RELAY) {
    bool on = (v == "1" || v == "ON" || v == "on");
    digitalWrite(RELAY_PIN, on ? LOW : HIGH);   // رله فعال پایین
  }
}

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, HIGH);   // خاموش
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(400);
  mqtt.setServer(MQTT_HOST, 1883);
  mqtt.setCallback(onMessage);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) { WiFi.reconnect(); delay(1000); return; }
  if (!mqtt.connected()) {
    String cid = "esp32-" + String((uint32_t)ESP.getEfuseMac(), HEX);
    if (mqtt.connect(cid.c_str())) mqtt.subscribe(TOPIC_RELAY);
    else { delay(2000); return; }
  }
  mqtt.loop();

  if (millis() - lastRead > 5000) {
    lastRead = millis();
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      char b[16];
      dtostrf(t, 4, 1, b);
      mqtt.publish(TOPIC_TEMP, b);
      Serial.printf("published %s\\n", b);
    }
  }
}`
  }
];

// ---------- پروژه‌های ۱۴ تا ۲۱: بخش دوم IoT ----------
// هر پروژه یک صحنه‌ی متحرک ۵ فریمی هم دارد (کلید scene → public/js/scenes50.js)
IOT_PROJECTS.push(
  {
    id: 'gas-alarm',
    t: 'هشداردهنده‌ی گاز و دود با MQ-2',
    icon: '🔥',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotgas',
    desc: 'سنسور MQ-2 دود و گاز قابل اشتعال را می‌بیند، ESP32 آن را می‌خواند و در صورت عبور از حد، بوق و LED قرمز را روشن می‌کند و پیام تلگرام می‌فرستد. با کالیبراسیون در هوای پاک شروع کن.',
    modules: ['ESP32 DevKit V1', 'MQ-2 Gas Sensor', 'بوق فعال ۵ ولت', 'LED قرمز', 'مقاومت ۲۲۰ اهم', 'ترانزیستور 2N2222', 'مقاومت ۱ کیلو‌اهم'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'MQ-2', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MQ-2', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'MQ-2', toPin: 'AO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'BUZZER', toPin: 'IN', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GND', to: 'BUZZER', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'LED', toPin: 'A', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GND', to: 'LED', toPin: 'K', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سنسور را ۲۴ ساعت گرم کن', d: 'MQ-2 تازه‌ی داخل بسته تا چند ساعت عدد پرت می‌دهد. اول ۲۴ ساعت روشن بگذار (گرم‌کردن/Burn-in) و بعد کالیبره کن.' },
      { t: 'سیم‌ها را وصل کن', d: 'VCC و GND به ۵ ولت و زمین برد، AO به پایه‌ی GPIO34 (فقط ورودی، ADC1). بوق را از طریق ترانزیستور 2N2222 و مقاومت ۱ کیلو به GPIO26 ببند تا جریان بوق از پایه‌ی برد نگذرد.' },
      { t: 'مقدار هوای پاک را ثبت کن', d: 'در هوای پاک چند بار analogRead(34) بگیر و میانگین را به‌عنوان پایه (base) در کد بگذار. حد هشدار را حدود ۳۰ درصد بالاتر از آن انتخاب کن.' },
      { t: 'الگوی هشدار را تست کن', d: 'با نزدیک کردن فندک (بدون روشن کردن) به سنسور، عدد باید بالا برود. اگر بوق روشن شد، LED و پیام تلگرام هم باید هم‌زمان فعال شوند.' },
      { t: 'پیام تلگرام و حافظه‌ی آخرین مقدار', d: 'توکن ربات و chat_id را در کد بگذار و پیام هشدار را با حداقل فاصله‌ی ۶۰ ثانیه بفرست تا ربات اسپم نشود.' }
    ],
    code: `// هشدار گاز و دود با ESP32 + MQ-2
// نصب کتابخانه‌ها: WiFi, HTTPClient (در خود ESP32)
#include <WiFi.h>
#include <HTTPClient.h>

#define MQ_PIN   34      // AO سنسور روی ADC1
#define BUZ_PIN  26
#define LED_PIN  27

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASS";
const char* BOT_TOKEN = "YOUR_BOT_TOKEN";
const char* CHAT_ID   = "YOUR_CHAT_ID";

int  base = 0;                 // میانگین هوای پاک
int  THRESHOLD = 0;            // حد هشدار
unsigned long lastAlert = 0;

void sendTelegram(const String& msg) {
  if (WiFi.status() != WL_CONNECTED) return;
  HTTPClient http;
  String url = "https://api.telegram.org/bot" + String(BOT_TOKEN) +
               "/sendMessage?chat_id=" + String(CHAT_ID) + "&text=" + msg;
  http.begin(url);
  http.GET();
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUZ_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  analogReadResolution(12);      // ۰ تا ۴۰۹۵

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("WiFi ok");

  // میانگین ۲۰ نمونه برای هوای پاک
  long sum = 0;
  for (int i = 0; i < 20; i++) { sum += analogRead(MQ_PIN); delay(200); }
  base = sum / 20;
  THRESHOLD = base + base * 0.30;
  Serial.printf("base=%d threshold=%d\\n", base, THRESHOLD);
}

void loop() {
  int v = analogRead(MQ_PIN);
  Serial.println(v);

  if (v > THRESHOLD) {
    digitalWrite(BUZ_PIN, HIGH);
    digitalWrite(LED_PIN, HIGH);
    if (millis() - lastAlert > 60000) {
      lastAlert = millis();
      sendTelegram("ALERT: gas/smoke detected, value=" + String(v));
    }
  } else {
    digitalWrite(BUZ_PIN, LOW);
    digitalWrite(LED_PIN, LOW);
  }
  delay(500);
}`
  },
  {
    id: 'air-quality',
    t: 'پایش کیفیت هوا با MQ-135 و OLED',
    icon: '💨',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotair',
    desc: 'سنسور MQ-135 کیفیت هوا (CO₂، آمونیاک، دود) را می‌سنجد و ESP32 آن را روی OLED به‌صورت نوار و عدد نشان می‌دهد و به سرور می‌فرستد. مقایسه‌ی «نسبت به هوای پاک» مهم‌تر از عدد خام است.',
    modules: ['ESP32 DevKit V1', 'MQ-135 Air Quality Sensor', 'OLED SSD1306 0.96" I2C', 'مقاومت ۱۰ کیلو‌اهم', 'خازن ۱۰۰ نانو‌فاراد'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'MQ-135', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MQ-135', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO35', to: 'MQ-135', toPin: 'AO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'گرم‌کردن و کالیبراسیون', d: 'MQ-135 را ۲۴ تا ۴۸ ساعت روشن بگذار. سپس در هوای پاک مقدار R0 (مقاومت سنسور در هوای پاک) را ثبت کن؛ همه‌ی محاسبه‌ها نسبت به همین عدد است.' },
      { t: 'سیم‌کشی تغذیه و سیگنال', d: 'VCC به ۵ ولت (MQ-135 بخاری دارد و به ۵ ولت نیاز دارد)، GND مشترک، AO به GPIO35 (فقط ورودی). OLED روی I²C: SDA=GPIO21، SCL=GPIO22.' },
      { t: 'خواندن پایدار با میانگین متحرک', d: 'یک بار خواندن پر از نویز است. ۱۰ نمونه بگیر و میانگین کن، یا میانگین متحرک ۲۰ تایی نگه دار تا نوار روی صفحه آرام حرکت کند.' },
      { t: 'نمایش روی OLED', d: 'عدد خام و درصد آلودگی نسبت به هوای پاک را نشان بده و یک نوار افقی رنگی (سبز تا قرمز) بکش.' },
      { t: 'ارسال به سرور و ثبت تاریخچه', d: 'هر ۳۰ ثانیه مقدار را روی MQTT بفرست تا بتوانی نمودار روزانه ببینی؛ اگر شبکه قطع شد، آخرین مقدار را در حافظه‌ی فلش نگه دار.' }
    ],
    code: `// پایش کیفیت هوا با ESP32 + MQ-135 + OLED SSD1306
// نصب کتابخانه‌ها: Adafruit SSD1306, Adafruit GFX, PubSubClient
#include <WiFi.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <PubSubClient.h>

#define MQ_PIN 35
#define R0_DEFAULT 9766.0     // مقاومت سنسور در هوای پاک (با کالیبراسیون خودت عوض کن)

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WiFiClient net;
PubSubClient mqtt(net);

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.10";
const char* TOPIC     = "home/air/quality";

float moving = 0;
unsigned long lastPub = 0;

float mqResistance(int raw) {
  if (raw <= 0) return 0;
  return (4095.0 - raw) * 10.0 / raw;      // تقسیم با مقاومت ۱۰ کیلو
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);
  analogReadResolution(12);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  mqtt.setServer(MQTT_HOST, 1883);
}

void loop() {
  if (!mqtt.connected()) {
    if (mqtt.connect("esp32-air")) mqtt.loop();
    else { delay(2000); return; }
  }
  mqtt.loop();

  long sum = 0;
  for (int i = 0; i < 10; i++) { sum += analogRead(MQ_PIN); delay(20); }
  int raw = sum / 10;
  float rs = mqResistance(raw);
  float ratio = rs / R0_DEFAULT;
  float score = constrain(100.0 - ratio * 25.0, 0, 100);
  moving = moving * 0.8 + score * 0.2;

  oled.clearDisplay();
  oled.setTextSize(2);
  oled.setCursor(0, 0);
  oled.print((int)moving);
  oled.print("%");
  oled.setTextSize(1);
  oled.setCursor(0, 26);
  oled.print("raw ");
  oled.print(raw);
  oled.drawRect(0, 40, 120, 12, SSD1306_WHITE);
  oled.fillRect(2, 42, (int)(116 * moving / 100.0), 8, SSD1306_WHITE);
  oled.display();

  if (millis() - lastPub > 30000) {
    lastPub = millis();
    mqtt.publish(TOPIC, String(moving, 1).c_str());
  }
  delay(200);
}`
  },
  {
    id: 'smart-led',
    t: 'نوار LED هوشمند WS2812B با کنترل موبایل',
    icon: '💡',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotstrip',
    desc: 'نوار LED آدرس‌پذیر WS2812B را با ESP32 کنترل می‌کنیم: رنگ، روشنایی و افکت از یک صفحه‌ی وب روی گوشی. جریان نوار را حساب کن تا تغذیه و سیم‌ها نسوزند.',
    modules: ['ESP32 DevKit V1', 'LED Strip WS2812B', 'مقاومت ۳۳۰ اهم', 'خازن ۱۰۰۰ میکرو‌فاراد', 'منبع ۵ ولت ۵ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO16', to: 'LEDSTRIP', toPin: 'DIN', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GND', to: 'LEDSTRIP', toPin: 'GND', color: '#8a93a6' },
      { from: 'PSU', fromPin: '5V', to: 'LEDSTRIP', toPin: '5V', color: '#e04a4a' },
      { from: 'PSU', fromPin: 'GND', to: 'LEDSTRIP', toPin: 'GND', color: '#8a93a6' },
      { from: 'PSU', fromPin: 'GND', to: 'ESP32', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'جریان نوار را حساب کن', d: 'هر LED در سفید کامل حدود ۶۰ میلی‌آمپر می‌کشد: ۶۰ عدد × ۶۰mA = ۳٫۶ آمپر. پس منبع ۵ ولت ۵ آمپر لازم است و نباید نوار را از رگولاتور برد تغذیه کرد.' },
      { t: 'سیم‌کشی درست', d: '۵V و GND نوار مستقیم از منبع، GND منبع و ESP32 مشترک. DIN با مقاومت ۳۳۰ اهم به GPIO16 و یک خازن ۱۰۰۰ میکرو‌فاراد کنار نوار برای پیک جریان.' },
      { t: 'کتابخانه را نصب کن', d: 'در Arduino IDE کتابخانه‌ی FastLED یا Adafruit NeoPixel را نصب کن. تعداد LED را دقیق بگذار وگرنه رنگ‌ها جابه‌جا می‌شوند.' },
      { t: 'صفحه‌ی وب ساده روی برد', d: 'با WebServer یک صفحه‌ی HTML بساز: سه اسلایدر RGB و یک دکمه‌ی روشن/خاموش. برد به درخواست‌ها جواب می‌دهد و نوار را عوض می‌کند.' },
      { t: 'افکت و ذخیره‌ی حالت', d: 'چند افکت (رنگ ثابت، نفس‌کش، رنگین‌کمان) بگذار و آخرین رنگ را در Preferences/NVS ذخیره کن تا بعد از قطع برق برگردد.' }
    ],
    code: `// نوار LED هوشمند WS2812B با ESP32 و کنترل از مرورگر
// نصب کتابخانه: FastLED
#include <WiFi.h>
#include <WebServer.h>
#include <FastLED.h>

#define LED_PIN   16
#define NUM_LEDS  60
#define BRIGHT    80        // ۰ تا ۲۵۵ (برای شروع کم بگذار)

CRGB leds[NUM_LEDS];
WebServer server(80);

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASS";

const char PAGE[] PROGMEM = R"HTML(
<!doctype html><meta charset="utf-8"><title>LED</title>
<style>body{background:#111;color:#eee;font-family:sans-serif;text-align:center}
input{width:80%}</style>
<h3>نوار LED</h3>
R <input id="r" type="range" min="0" max="255" value="255"><br>
G <input id="g" type="range" min="0" max="255" value="120"><br>
B <input id="b" type="range" min="0" max="255" value="0"><br>
<p><button onclick="send(1)">روشن</button>
<button onclick="send(0)">خاموش</button></p>
<script>
function send(on){
  const r=r_.value,g=g_.value,b=b_.value;
  fetch('/set?r='+r+'&g='+g+'&b='+b+'&on='+on);
}
</script>
<script>const r_=document.getElementById('r'),g_=document.getElementById('g'),b_=document.getElementById('b');</script>
)HTML";

void setup() {
  Serial.begin(115200);
  FastLED.addLeds<WS2812B, LED_PIN, GRB>(leds, NUM_LEDS);
  FastLED.setBrightness(BRIGHT);
  FastLED.clear(true);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.print("Open http://"); Serial.println(WiFi.localIP());

  server.on("/", []() { server.send_P(200, "text/html", PAGE); });
  server.on("/set", []() {
    int r = server.arg("r").toInt();
    int g = server.arg("g").toInt();
    int b = server.arg("b").toInt();
    bool on = server.arg("on") == "1";
    if (!on) { FastLED.clear(true); }
    else { fill_solid(leds, NUM_LEDS, CRGB(r, g, b)); FastLED.show(); }
    server.send(200, "text/plain", "ok");
  });
  server.begin();
}

void loop() { server.handleClient(); }`
  },
  {
    id: 'rain-detector',
    t: 'حسگر باران با آژیر و پیام',
    icon: '🌧️',
    level: 'مبتدی',
    board: 'ESP8266 NodeMCU V3',
    time: '۲۵ دقیقه',
    scene: 'iotrain',
    desc: 'ماژول باران با چند خط رسانا و لامپ LED قرمز ساده‌ترین پروژه‌ی IoT است: با خیس شدن، ولتاژ پایه‌ی آنالوگ بالا می‌رود و برد آژیر و پیام می‌فرستد. با ESP8266 ارزان ساخته می‌شود.',
    modules: ['ESP8266 NodeMCU V3', 'ماژول حسگر باران (Rain Sensor)', 'بوق فعال ۵ ولت', 'مقاومت ۱ کیلو‌اهم', 'LED سبز'],
    wires: [
      { from: 'ESP8266', fromPin: '3V3', to: 'RAIN', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP8266', fromPin: 'GND', to: 'RAIN', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP8266', fromPin: 'A0', to: 'RAIN', toPin: 'AO', color: '#ffd23f' },
      { from: 'ESP8266', fromPin: 'D5', to: 'BUZZER', toPin: 'IN', color: '#34c97a' },
      { from: 'ESP8266', fromPin: 'D6', to: 'LED', toPin: 'A', color: '#f4a259' }
    ],
    steps: [
      { t: 'توجه به محدوده‌ی A0 در ESP8266', d: 'پایه‌ی A0 در NodeMCU فقط تا ۱ ولت را تحمل می‌کند! خروجی ماژول باران را با دو مقاومت (۱۰k و ۱۰k) نصف کن تا هرگز از ۱ ولت بیشتر نشود.' },
      { t: 'سیم‌کشی ماژول', d: 'VCC به 3V3، GND به زمین، AO به A0 (با تقسیم‌کننده). خروجی DO ماژول را می‌شود به یک پایه‌ی دیجیتال بست ولی AO اطلاعات بیشتری می‌دهد.' },
      { t: 'کالیبراسیون خشک و خیس', d: 'مقدار A0 در حالت خشک را یادداشت کن (نزدیک صفر) و بعد با چند قطره آب مقدار خیس را ببین. حد هشدار را وسط این دو بگذار.' },
      { t: 'آژیر و LED', d: 'بوق و LED را با ترانزیستور یا مستقیماً (اگر جریان کم است) از پایه‌های دیجیتال درایو کن. برای باران متوالی، حداقل فاصله‌ی ۳۰ ثانیه‌ای بین پیام‌ها بگذار.' },
      { t: 'گزارش به سرور', d: 'با WiFiClient ساده یا MQTT وضعیت باران را بفرست. اگر شبکه نبود، آژیر محلی باید کار کند و پیام در صف بماند.' }
    ],
    code: `// حسگر باران با ESP8266 NodeMCU + آژیر
// نصب کتابخانه: PubSubClient
#include <ESP8266WiFi.h>
#include <PubSubClient.h>

#define RAIN_PIN  A0
#define BUZ_PIN   D5
#define LED_PIN   D6

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.10";

WiFiClient net;
PubSubClient mqtt(net);

int DRY_LEVEL = 20;      // مقدار خشک (کالیبره کن)
int WET_LEVEL = 600;     // مقدار خیس (کالیبره کن)
int THRESHOLD = 250;
unsigned long lastMsg = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BUZ_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  mqtt.setServer(MQTT_HOST, 1883);
  Serial.println("ready");
}

void loop() {
  int v = analogRead(RAIN_PIN);
  bool rain = v > THRESHOLD;
  Serial.println(v);

  digitalWrite(BUZ_PIN, rain ? HIGH : LOW);
  digitalWrite(LED_PIN, rain ? HIGH : LOW);

  if (!mqtt.connected()) {
    if (!mqtt.connect("esp8266-rain")) { delay(2000); return; }
  }
  mqtt.loop();

  if (millis() - lastMsg > 30000) {
    lastMsg = millis();
    mqtt.publish("home/rain", rain ? "1" : "0");
  }
  delay(500);
}`
  },
  {
    id: 'touch-lamp',
    t: 'چراغ لمسی با TTP223',
    icon: '👆',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۲۰ دقیقه',
    scene: 'iotlamp',
    desc: 'ماژول لمسی TTP223 با یک لمس، حالت چراغ را عوض می‌کند. ساده‌ترین پروژه‌ی ورودی لمسی برای شروع: یک پایه‌ی دیجیتال، یک رله یا LED و کد ضد لرزش (debounce).',
    modules: ['ESP32 DevKit V1', 'Touch Sensor Module TTP223', 'ماژول ماسفت IRF520', 'LED سفید ۱ وات', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'TTP223', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'TTP223', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'TTP223', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'MOSFET', toPin: 'SIG', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MOSFET', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '5V', to: 'MOSFET', toPin: 'VCC', color: '#e04a4a' }
    ],
    steps: [
      { t: 'ماژول لمسی را تست کن', d: 'VCC به ۳٫۳ ولت، GND به زمین، SIG به یک LED و مقاومت ۲۲۰ اهم ببند تا ببینی با هر لمس، خروجی تغییر می‌کند.' },
      { t: 'حالت خروجی ماژول را انتخاب کن', d: 'با جامپر روی ماژول می‌توانی خروجی را مستقیم (لحظه‌ای) یا ضامن (تغییر حالت با هر لمس) کنی. برای چراغ، حالت ضامن راحت‌تر است.' },
      { t: 'پایه‌ی خروجی را به ESP32 بده', d: 'SIG را به GPIO4 ببند. ماژول خروجی ۳٫۳ ولتی دارد و با پایه‌های ESP32 سازگار است.' },
      { t: 'ضد لرزش و حساسیت', d: 'در کد ۵۰ میلی‌ثانیه فاصله بین لمس‌ها بگذار تا یک لمس دو بار ثبت نشود. اگر حساسیت زیاد است، یک خازن کوچک (۱۰ نانو) روی پایه‌ی حساسیت ماژول بگذار.' },
      { t: 'درایو بار', d: 'بار LED یا رله را از طریق ماژول ماسفت IRF520 یا رله درایو کن، نه مستقیم از پایه‌ی برد. تغذیه‌ی بار را از منبع جدا بگیر و GND را مشترک کن.' }
    ],
    code: `// چراغ لمسی با ESP32 + TTP223
#define TOUCH_PIN  4
#define LOAD_PIN   5

bool state = false;
unsigned long lastTouch = 0;

void setup() {
  Serial.begin(115200);
  pinMode(TOUCH_PIN, INPUT);
  pinMode(LOAD_PIN, OUTPUT);
  digitalWrite(LOAD_PIN, LOW);
}

void loop() {
  if (digitalRead(TOUCH_PIN) == HIGH && millis() - lastTouch > 250) {
    lastTouch = millis();
    state = !state;
    digitalWrite(LOAD_PIN, state ? HIGH : LOW);
    Serial.printf("load %s\\n", state ? "ON" : "OFF");
  }
  delay(10);
}`
  },
  {
    id: 'water-flow',
    t: 'شمارنده‌ی مصرف آب با YF-S201',
    icon: '🚰',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotflow',
    desc: 'سنسور پره‌ای YF-S201 با هر چرخش آب پالس می‌دهد؛ ESP32 پالس‌ها را می‌شمارد و لیتر مصرفی را روی OLED نشان می‌دهد. با این پروژه مصرف آب خانه را دقیق می‌فهمی.',
    modules: ['ESP32 DevKit V1', 'Water Flow Sensor YF-S201', 'OLED SSD1306 0.96" I2C', 'مقاومت ۱۰ کیلو‌اهم', 'خازن ۱۰۰ نانو‌فاراد'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'YF-S201', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'YF-S201', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'YF-S201', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سنسور را در مسیر آب نصب کن', d: 'YF-S201 را روی لوله‌ی ۱/۲ اینچ نصب کن و جهت فلش بدنه را در راستای جریان آب بگذار. هوا در لوله باعث پالس‌های الکی می‌شود.' },
      { t: 'تغذیه و سطح سیگنال', d: 'VCC به ۵ ولت (سنسور ۵ ولتی است)، GND مشترک. خروجی SIG پالس ۵ ولتی است؛ با تقسیم‌کننده‌ی مقاومتی ۱۰k/۲۰k آن را به ۳٫۳ ولت برسان.' },
      { t: 'پالس‌ها را با وقفه بشمار', d: 'خروجی سنسور مربعی است. با attachInterrupt روی پایه و شمارنده‌ی volatile پالس‌ها را بشمار. فرمول: دبی (لیتر در دقیقه) = پالس بر دقیقه ÷ ۷٫۵.' },
      { t: 'نمایش و ذخیره‌ی مصرف', d: 'لیتر مصرفی را روی OLED نشان بده و هر دقیقه یک بار روی سرور بفرست. برای ماندگاری پس از قطع برق، مقدار را در NVS ذخیره کن.' },
      { t: 'نشتی را تشخیص بده', d: 'اگر دبی مدام بالای صفر بود ولی کسی شیر را باز نکرده، هشدار نشتی بده. یک حالت «هیچ پالسی در ۲ ساعت» هم برای تشخیص قطع شدن سنسور بگذار.' }
    ],
    code: `// شمارنده‌ی مصرف آب با ESP32 + YF-S201 + OLED
// نصب کتابخانه‌ها: Adafruit SSD1306, Adafruit GFX, PubSubClient
#include <WiFi.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <PubSubClient.h>

#define FLOW_PIN 27
#define PULSES_PER_LITER 450.0     // مشخصه‌ی YF-S201

volatile unsigned long pulses = 0;
unsigned long lastCalc = 0;
float liters = 0;
float lpm = 0;

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WiFiClient net;
PubSubClient mqtt(net);

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.10";

void IRAM_ATTR onPulse() { pulses++; }

void setup() {
  Serial.begin(115200);
  pinMode(FLOW_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(FLOW_PIN), onPulse, FALLING);

  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  mqtt.setServer(MQTT_HOST, 1883);
}

void loop() {
  if (millis() - lastCalc >= 1000) {
    lastCalc = millis();
    noInterrupts();
    unsigned long p = pulses;
    pulses = 0;
    interrupts();

    lpm = (p * 60.0) / PULSES_PER_LITER;
    liters += p / PULSES_PER_LITER;

    oled.clearDisplay();
    oled.setTextSize(2);
    oled.setCursor(0, 0);
    oled.print(liters, 1);
    oled.print("L");
    oled.setTextSize(1);
    oled.setCursor(0, 28);
    oled.print("flow ");
    oled.print(lpm, 2);
    oled.print(" L/min");
    oled.display();

    Serial.printf("total=%.1f L flow=%.2f L/min\\n", liters, lpm);
  }

  if (!mqtt.connected()) {
    if (!mqtt.connect("esp32-water")) { delay(2000); return; }
  }
  mqtt.loop();
  static unsigned long lastPub = 0;
  if (millis() - lastPub > 60000) {
    lastPub = millis();
    mqtt.publish("home/water/total", String(liters, 2).c_str());
    mqtt.publish("home/water/flow", String(lpm, 2).c_str());
  }
}`
  },
  {
    id: 'sms-alarm',
    t: 'هشدار پیامکی با SIM800L',
    icon: '📱',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotsms',
    desc: 'ماژول SIM800L با کارت SIM پیام و تماس می‌گیرد. برای جایی که وای‌فای نیست (انبار، مزرعه، باغچه) بهترین گزینه است. نکته‌ی کلیدی: این ماژول به جریان پیک ۲ آمپر نیاز دارد.',
    modules: ['ESP32 DevKit V1', 'SIM800L GSM Module', 'مبدل DC-DC ۴ ولت ۳ آمپر', 'خازن ۱۰۰۰ میکرو‌فاراد', 'مقاومت ۱ کیلو و ۲ کیلو (تقسیم ولتاژ)'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SIM800L', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SIM800L', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'SIM800L', toPin: 'RXD', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'SIM800L', toPin: 'TXD', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GND', to: 'SIM800L', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'تغذیه‌ی ۴ ولتی با جریان کافی', d: 'SIM800L بین ۳٫۴ تا ۴٫۴ ولت می‌خواهد و در لحظه‌ی تماس تا ۲ آمپر می‌کشد. یک مبدل DC-DC ۴ ولت ۳ آمپر بگذار و یک خازن ۱۰۰۰ میکرو‌فاراد کنار ماژول اضافه کن. از ۳٫۳ ولت برد تغذیه نکن.' },
      { t: 'سطح سریال را هم‌سطح کن', d: 'پایه‌های سریال SIM800L در سطح ۲٫۸ ولت کار می‌کنند. TX آن را با تقسیم‌کننده‌ی مقاومتی (۱k و ۲k) به ۲٫۸ ولت برسان و RX را می‌توانی مستقیم به پایه‌ی ۳٫۳ ولتی برد وصل کنی.' },
      { t: 'با دستور AT تست کن', d: 'با نرم‌افزار سریال و کتابخانه‌ی TinyGSM یا AT Command ببین با AT پاسخ OK می‌دهد، با AT+CSQ قدرت سیگنال و با AT+CREG وضعیت ثبت شبکه را چک کن.' },
      { t: 'ارسال پیامک', d: 'با دستور AT+CMGF=1 حالت متنی را روشن کن، بعد AT+CMGS="09xxxxxxxxx" و متن را بفرست. حتماً انتهای متن کاراکتر 0x1A بگذار.' },
      { t: 'پایداری و مصرف', d: 'اگر ماژول مدام ری‌استارت می‌شود، تغذیه ضعیف است. برای باتری‌دار شدن، خواب عمیق (AT+CSCLK=2) و بیدار شدن با تایمر بگذار.' }
    ],
    code: `// هشدار پیامکی با ESP32 + SIM800L
// نصب کتابخانه: TinyGSM
#define TINY_GSM_MODEM_SIM800
#include <TinyGsmClient.h>

#define SIM_RX 16     // به TX ماژول
#define SIM_TX 17     // به RX ماژول

HardwareSerial simSerial(2);
TinyGsm modem(simSerial);

const char* PHONE = "+989123456789";

void setup() {
  Serial.begin(115200);
  simSerial.begin(9600, SERIAL_8N1, SIM_RX, SIM_TX);
  delay(3000);
  Serial.println(modem.init());
  Serial.println(modem.getSignalQuality());

  String msg = "ESP32 alarm: sensor triggered";
  Serial.println(modem.sendSMS(PHONE, msg) ? "SMS sent" : "SMS failed");
}

void loop() {
  // هر دقیقه وضعیت شبکه را چک کن
  if (!modem.isNetworkConnected()) Serial.println("no network");
  delay(60000);
}`
  },
  {
    id: 'fingerprint-lock',
    t: 'قفل اثر انگشت با R307',
    icon: '🫆',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۷۰ دقیقه',
    scene: 'iotfp',
    desc: 'سنسور اثر انگشت R307 اثر را می‌خواند، ESP32 آن را با اثرهای ثبت‌شده مقایسه می‌کند و در صورت تطابق قفل برقی را باز می‌کند. برای درب اتاق و گاوصندوق مناسب است.',
    modules: ['ESP32 DevKit V1', 'Fingerprint Sensor R307', 'ماژول رله ۵ ولت', 'قفل برقی ۱۲ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'R307', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'R307', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'R307', toPin: 'TXD', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'R307', toPin: 'RXD', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#5b8cff' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سنسور را به سریال ۲ وصل کن', d: 'R307 با UART ۵۷۶۰۰ صحبت می‌کند: TXD سنسور به GPIO16 و RXD به GPIO17. VCC و GND از ۳٫۳ ولت برد. اگر سنسور داغ شد یا جواب نداد، تغذیه را با مولتی‌متر چک کن.' },
      { t: 'اثر انگشت را ثبت کن', d: 'در حالت setup دو بار انگشت را روی سنسور بگذار تا یک قالب (Template) ذخیره شود. هر ثبت را با شماره‌ی ID در حافظه‌ی سنسور (۱۰۰۰ ظرفیت) نگه دار.' },
      { t: 'تطابق و شمارش خطا', d: 'در حلقه، اثر را با search() جستجو کن. اگر ID پیدا شد، رله را برای ۳ ثانیه باز کن؛ اگر چند بار پشت سر هم ناموفق بود، ۳۰ ثانیه قفل موقت بگذار.' },
      { t: 'رله و قفل برقی', d: 'کویل قفل برقی ۱۲ ولتی جریان زیادی می‌کشد؛ آن را از منبع ۱۲ ولت با رله درایو کن و دیود هرزگرد (1N4007) را موازی کویل بگذار. GPIO26 فقط فرمان رله را می‌دهد.' },
      { t: 'نمایش و ثبت رویداد', d: 'روی OLED «دسترسی مجاز» یا «اثر ناشناس» را نشان بده و هر رویداد را با زمان روی سرور ثبت کن تا تاریخچه‌ی ورود داشته باشی.' }
    ],
    code: `// قفل اثر انگشت با ESP32 + R307
// نصب کتابخانه‌ها: Adafruit Fingerprint Sensor Library, Adafruit SSD1306
#include <Adafruit_Fingerprint.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define RELAY_PIN 26

HardwareSerial fpSerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&fpSerial);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

int fails = 0;
unsigned long lockUntil = 0;

void show(const char* line, bool ok) {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(1);
  oled.setCursor(0, 20);
  oled.print(line);
  oled.display();
  digitalWrite(RELAY_PIN, ok ? HIGH : LOW);
  if (ok) { delay(3000); digitalWrite(RELAY_PIN, LOW); }
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  fpSerial.begin(57600, SERIAL_8N1, 16, 17);
  finger.begin(57600);
  if (!finger.verifyPassword()) {
    show("sensor not found", false);
    while (1) { delay(1000); }
  }
  show("ready", false);
}

void loop() {
  if (millis() < lockUntil) { delay(200); return; }

  if (finger.getImage() != FINGERPRINT_OK) return;
  if (finger.image2Tz() != FINGERPRINT_OK) return;
  if (finger.fingerFastSearch() != FINGERPRINT_OK) {
    if (++fails >= 5) { lockUntil = millis() + 30000; fails = 0; show("locked 30s", false); }
    return;
  }
  fails = 0;
  char buf[32];
  snprintf(buf, sizeof(buf), "ID %d welcome", finger.fingerID);
  show(buf, true);
}`
  },
  {
    id: 'pulse-monitor',
    t: 'پایش ضربان و اکسیژن خون با MAX30102',
    icon: '❤️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۵ دقیقه',
    scene: 'iotpulse',
    desc: 'ماژول MAX30102 ضربان قلب و اشباع اکسیژن خون (SpO₂) را با نور مادون قرمز می‌سنجد. ESP32 داده را روی OLED نشان می‌دهد و در صورت بالا رفتن ضربان هشدار می‌دهد. این پروژه جایگزین دستگاه پزشکی نیست.',
    modules: ['ESP32 DevKit V1', 'Pulse Oximeter MAX30102', 'OLED SSD1306 0.96" I2C', 'مقاومت ۴٫۷ کیلو‌اهم (پول‌آپ I²C)', 'خازن ۱۰۰ نانو‌فاراد'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MAX30102', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MAX30102', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MAX30102', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MAX30102', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' }
    ],
    steps: [
      { t: 'I²C مشترک را درست ببند', d: 'MAX30102 و OLED هر دو روی I²C هستند و می‌توانند SDA و SCL را به اشتراک بگذارند: SDA=GPIO21، SCL=GPIO22. آدرس MAX30102 معمولاً 0x57 است. اگر پاسخ نداد، آدرس را اسکن کن.' },
      { t: 'کتابخانه و تنظیم سنسور', d: 'کتابخانه‌ی SparkFun MAX3010x را نصب کن. سنسور را روی حالت SpO2 (دو طول موج) و نرخ نمونه‌برداری ۱۰۰ نمونه در ثانیه بگذار.' },
      { t: 'انگشت را درست بگذار', d: 'نور مادون قرمز باید از میان نوک انگشت رد شود. سنسور را روی پشت انگشت با کش یا پلاستیک تیره ببند و دست را بی‌حرکت نگه دار؛ حرکت باعث پرش عدد می‌شود.' },
      { t: 'فیلتر و میانگین', d: 'ضربان از میان داده‌ی خام با یک فیلتر ساده و فاصله‌ی حداقل ۳۰۰ میلی‌ثانیه بین دو ضربان محاسبه می‌شود. SpO₂ از نسبت دو طول موج می‌آید و خطای آن بیشتر است.' },
      { t: 'هشدار و ثبت', d: 'اگر ضربان از ۱۲۰ بالاتر یا ۵۰ پایین‌تر رفت، LED را قرمز کن و پیام بفرست. داده‌ها را روی سرور بفرست ولی هرگز آن را جایگزین دستگاه پزشکی نکن.' }
    ],
    code: `// پایش ضربان و اکسیژن خون با ESP32 + MAX30102
// نصب کتابخانه‌ها: SparkFun MAX3010x Pulse and Proximity Sensor Library, Adafruit SSD1306
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "MAX30105.h"
#include "spo2_algorithm.h"

MAX30105 particle;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

uint32_t irBuffer[100], redBuffer[100];
int32_t spo2 = 0;
int8_t validSpo2 = 0, validHeartRate = 0;
int32_t heartRate = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);

  if (!particle.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("MAX30102 not found");
    while (1) { delay(1000); }
  }
  particle.setup(100, 4, 2, 100, 411, 4096);
}

void loop() {
  for (byte i = 25; i < 100; i++) {
    while (!particle.available()) particle.check();
    redBuffer[i] = particle.getRed();
    irBuffer[i] = particle.getIR();
    particle.nextSample();
  }
  maxim_heart_rate_and_oxygen_saturation(irBuffer, 100, redBuffer, &spo2, &validSpo2, &heartRate, &validHeartRate);

  Serial.printf("HR=%d SpO2=%d\\n", heartRate, spo2);

  oled.clearDisplay();
  oled.setTextSize(2);
  oled.setCursor(0, 0);
  oled.print(heartRate);
  oled.setTextSize(1);
  oled.setCursor(0, 24);
  oled.print("bpm");
  oled.setCursor(0, 40);
  oled.print("SpO2 ");
  oled.print(spo2);
  oled.print("%");
  oled.display();

  for (byte i = 0; i < 25; i++) {
    while (!particle.available()) particle.check();
    redBuffer[i] = particle.getRed();
    irBuffer[i] = particle.getIR();
    particle.nextSample();
  }
}`
  },
  {
    id: 'relay-4ch',
    t: 'برد رله‌ی چهار کاناله با نمایشگر و زمان‌بند',
    icon: '🎛️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotrelay4',
    desc: 'چهار رله‌ی ۵ ولتی را از ESP32 می‌گیریم، هر کانال یک کلید فشاری و LED وضعیت دارد و یک OLED نشان می‌دهد کدام کانال روشن است. زمان‌بند و قفل همگانی هم روی صفحه‌ی وب هست.',
    modules: ['ESP32 DevKit V1', 'ماژول رله ۴ کاناله ۵ ولت (با اپتوکوپلر)', 'OLED SSD1306 I2C', 'چهار کلید فشاری 6x6', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'RELAY4', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY4', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'RELAY4', toPin: 'IN1', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY4', toPin: 'IN2', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RELAY4', toPin: 'IN3', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'RELAY4', toPin: 'IN4', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'SW1', toPin: 'A', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'SW2', toPin: 'A', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'SW3', toPin: 'A', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'SW4', toPin: 'A', color: '#34c97a' }
    ],
    steps: [
      { t: 'رله را با ۵ ولت تغذیه کن', d: 'VCC رله به ۵ ولت و GND به GND مشترک. اگر ماژول جامپر JD-VCC دارد آن را بگذار تا کویل‌ها از ۵ ولت جدا تغذیه شوند و نویز به برد نرسد.' },
      { t: 'چهار ورودی را وصل کن', d: 'IN1 تا IN4 را به GPIO25، GPIO26، GPIO27 و GPIO33 بده. ماژول‌های رله معمولاً «فعال در سطح پایین» هستند؛ یعنی ۰ رله را روشن می‌کند.' },
      { t: 'کلید و نمایشگر', d: 'هر کلید بین پایه و GND با مقاومت پول‌آپ داخلی (INPUT_PULLUP). OLED هم روی SDA=GPIO21 و SCL=GPIO22.' },
      { t: 'منطق کانال‌ها و قفل همگانی', d: 'یک آرایه‌ی bool چهارتایی وضعیت هر کانال را نگه دارد. دکمه‌ی «همه خاموش» باید همه را بی‌درنگ خاموش کند و تا بازگشت دستی قفل بماند.' },
      { t: 'زمان‌بند و وب', d: 'برای هر کانال یک زمان روشن/خاموش (مثلاً پمپ ۱۸۰۰ تا ۱۸۰۵) بگذار. زمان‌ها را با NTP بگیر و در NVS ذخیره کن تا بعد از قطع برق برگردند.' }
    ],
    code: `// برد رله ۴ کاناله با ESP32: کلید لمسی، OLED، زمان‌بند و صفحه‌ی وب
// نصب کتابخانه: Adafruit SSD1306 و Adafruit GFX
#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Preferences.h>

#define R1 25
#define R2 26
#define R3 27
#define R4 33
#define K1 18
#define K2 19
#define K3 23
#define K4 32
#define LOCK_PIN 15          // کلید قفل همگانی

const bool ACTIVE_LOW = true;   // ماژول‌های رله اغلب با ۰ روشن می‌شوند
const int RELAY[4] = {R1, R2, R3, R4};
const int KEY[4]   = {K1, K2, K3, K4};

bool ch[4] = {false, false, false, false};
bool locked = false;
Preferences pref;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
WebServer web(80);

void setRelay(int i, bool on) {
  ch[i] = on;
  digitalWrite(RELAY[i], ACTIVE_LOW ? (on ? LOW : HIGH) : (on ? HIGH : LOW));
  pref.putBool(("ch" + String(i)).c_str(), on);
}

void drawOled() {
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);
  oled.print(locked ? "LOCKED" : "RELAY 4CH");
  oled.setTextSize(2);
  for (int i = 0; i < 4; i++) {
    oled.setCursor(4 + i * 30, 22);
    oled.print(ch[i] ? "1" : "0");
  }
  oled.setTextSize(1);
  oled.setCursor(0, 50);
  oled.print("keys: toggle / lock");
  oled.display();
}

void handleRoot() {
  String h = "<html><head><meta charset=utf-8><meta name=viewport content='width=device-width'>"
             "<title>4CH Relay</title></head><body style='font:16px sans-serif;text-align:center'>"
             "<h3>رله چهار کاناله</h3>";
  for (int i = 0; i < 4; i++) {
    h += "<p>کانال " + String(i + 1) + ": <b>" + (ch[i] ? "روشن" : "خاموش") + "</b> "
         "<a href='/set?i=" + String(i) + "&v=" + (ch[i] ? "0" : "1") + "'>تغییر</a></p>";
  }
  h += "<p><a href='/alloff'>همه خاموش</a></p></body></html>";
  web.send(200, "text/html; charset=utf-8", h);
}

void setup() {
  Serial.begin(115200);
  pref.begin("relay4", false);
  for (int i = 0; i < 4; i++) {
    pinMode(RELAY[i], OUTPUT);
    pinMode(KEY[i], INPUT_PULLUP);
    setRelay(i, pref.getBool(("ch" + String(i)).c_str(), false));
  }
  pinMode(LOCK_PIN, INPUT_PULLUP);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);

  WiFi.mode(WIFI_STA);
  WiFi.begin("SSID", "PASSWORD");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.print("http://"); Serial.println(WiFi.localIP());

  web.on("/", handleRoot);
  web.on("/set", []() {
    if (locked) return web.send(423, "text/plain", "locked");
    int i = web.arg("i").toInt();
    if (i < 0 || i > 3) return web.send(400, "text/plain", "bad channel");
    setRelay(i, web.arg("v") == "1");
    drawOled();
    web.sendHeader("Location", "/");
    web.send(302, "text/plain", "");
  });
  web.on("/alloff", []() {
    for (int i = 0; i < 4; i++) setRelay(i, false);
    drawOled();
    web.sendHeader("Location", "/");
    web.send(302, "text/plain", "");
  });
  web.begin();
  drawOled();
}

void loop() {
  web.handleClient();

  if (digitalRead(LOCK_PIN) == LOW) {
    locked = !locked;
    if (locked) for (int i = 0; i < 4; i++) setRelay(i, false);
    drawOled();
    delay(250);
  }

  for (int i = 0; i < 4; i++) {
    if (!locked && digitalRead(KEY[i]) == LOW) {
      setRelay(i, !ch[i]);
      drawOled();
      delay(200);
    }
  }
}`
  },
  {
    id: 'espnow-pair',
    t: 'لینک بی‌سیم ESP-NOW بین دو برد',
    icon: '📡',
    level: 'متوسط',
    board: 'ESP32 DevKit V1 (فرستنده و گیرنده)',
    time: '۴۰ دقیقه',
    scene: 'iotnow',
    desc: 'دو ESP32 بدون روتر و بدون WiFi با پروتکل ESP-NOW حرف می‌زنند: یکی دما را می‌فرستد و آن‌طرف رله را روشن می‌کند. تأخیر زیر ۵ میلی‌ثانیه و مصرف کم است؛ برای باغ و انبار عالی است.',
    modules: ['دو برد ESP32 DevKit V1', 'DHT22 Temperature Humidity Sensor', 'ماژول رله ۱ کاناله ۵ ولت', 'مقاومت ۱۰ کیلو‌اهم (پول‌آپ DHT)', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RELAY', toPin: 'IN', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'کانال و آدرس MAC را بگیر', d: 'ESP-NOW روی همان رادیوی WiFi کار می‌کند ولی به روتر وصل نمی‌شود. روی هر دو برد WiFi.mode(WIFI_STA) و WiFi.macAddress() را چاپ کن تا آدرس گیرنده را داشته باشی.' },
      { t: 'ساختار بسته را تعریف کن', d: 'یک struct با فیلدهای دما و رطوبت و شمارنده بساز. هر دو طرف باید عیناً همین ساختار را داشته باشند، وگرنه بایت‌ها جابه‌جا تفسیر می‌شوند.' },
      { t: 'فرستنده: DHT22 را بخوان', d: 'DHT22 روی GPIO4 با پول‌آپ ۱۰ کیلو. هر ۲ ثانیه بخوان و با esp_now_send به آدرس گیرنده بفرست. مقدار برگشتی را چک کن.' },
      { t: 'گیرنده: رله را فرمان بده', d: 'در esp_now_register_recv_cb بسته را بگیر. اگر دما از حد گذشت رله را روشن کن و اگر «آخرین بسته» بیشتر از ۱۰ ثانیه بود، رله را خاموش کن (لینک قطع شده).' },
      { t: 'تست برد و پایداری', d: 'بردها را از هم دور کن و مسافت و دیوار را امتحان کن. ESP-NOW در فضای باز تا چند صد متر و داخل ساختمان چند ده متر جواب می‌دهد. اگر بسته نمی‌رسد، کانال WiFi هر دو را یکی کن.' }
    ],
    code: `// ESP-NOW: فرستنده (DHT22) -> گیرنده (رله)
// هر دو برد باید این ساختار را عیناً داشته باشند
#include <WiFi.h>
#include <esp_now.h>

typedef struct {
  float t;
  float h;
  uint32_t seq;
} Packet;

Packet pkt;
uint8_t receiver[6] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};   // MAC گیرنده را این‌جا بگذار

// ---------- فرستنده ----------
#include <DHT.h>
#define DHTPIN 4
#define RELAYPIN 5
#define ALARM_T 30.0
DHT dht(DHTPIN, DHT22);
unsigned long lastSend = 0, lastRx = 0;

void onSent(const uint8_t *mac, esp_now_send_status_t st) {
  Serial.println(st == ESP_NOW_SEND_SUCCESS ? "sent ok" : "send failed");
}

void onRecv(const uint8_t *mac, const uint8_t *data, int len) {
  if (len != sizeof(Packet)) return;
  memcpy(&pkt, data, sizeof(Packet));
  lastRx = millis();
  Serial.printf("rx seq=%u t=%.1f h=%.1f\n", pkt.seq, pkt.t, pkt.h);
  digitalWrite(RELAYPIN, pkt.t > ALARM_T ? HIGH : LOW);
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAYPIN, OUTPUT);
  dht.begin();

  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  Serial.print("my MAC: "); Serial.println(WiFi.macAddress());

  if (esp_now_init() != ESP_OK) { Serial.println("ESP-NOW init failed"); return; }
  esp_now_register_send_cb(onSent);
  esp_now_register_recv_cb(onRecv);

  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, receiver, 6);
  peer.channel = 0;          // ۰ = همان کانال فعلی
  peer.encrypt = false;
  if (esp_now_add_peer(&peer) != ESP_OK) Serial.println("add peer failed");
}

void loop() {
  if (millis() - lastSend > 2000) {
    lastSend = millis();
    pkt.t = dht.readTemperature();
    pkt.h = dht.readHumidity();
    pkt.seq++;
    if (isnan(pkt.t) || isnan(pkt.h)) return;
    esp_now_send(receiver, (uint8_t *)&pkt, sizeof(pkt));
    Serial.printf("tx seq=%u t=%.1f h=%.1f\n", pkt.seq, pkt.t, pkt.h);
  }
  // اگر ۱۰ ثانیه بسته‌ای نرسید، رله را خاموش کن
  if (lastRx && millis() - lastRx > 10000) {
    digitalWrite(RELAYPIN, LOW);
    lastRx = 0;
  }
}`
  }
);


// ---------- پروژه‌های جدید: نمایشگر LCD I2C، کنتور آب، آبیاری با شیر برقی، مگنت‌سوییچ درب ----------
Object.assign(IOT_PROJECTS, []);
IOT_PROJECTS.push(
{
  id: 'lcd-i2c-clock',
  t: 'ساعت و دماسنج با نمایشگر LCD 16×2 و I2C',
  icon: '🕐',
  level: 'مبتدی',
  board: 'ESP32 DevKit V1',
  time: '۴۵ دقیقه',
  scene: 'iotlcd',
  desc: 'نمایشگر کاراکتری ۱۶×۲ با آداپتور I2C فقط با دو سیم وصل می‌شود. ساعت را از NTP می‌گیرد، دما را از DHT22 می‌خواند و روی LCD نشان می‌دهد؛ اگر اینترنت قطع شد، ساعت داخلی ادامه می‌دهد.',
  modules: ['ESP32 DevKit V1', 'LCD 16×2 کاراکتری', 'آداپتور I2C PCF8574', 'DHT22 Temperature Humidity Sensor', 'مقاومت ۱۰ کیلو‌اهم', 'سیم جامپر'],
  wires: [
    { from: 'ESP32', fromPin: '3V3', to: 'LCD I2C', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'LCD I2C', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD I2C', toPin: 'SDA', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO22', to: 'LCD I2C', toPin: 'SCL', color: '#ffd23f' },
    { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO4', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
    { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
    { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: '3V3', color: '#e04a4a' }
  ],
  steps: [
    { t: 'آدرس I2C را پیدا کن', d: 'آداپتور I2C روی LCD را با SDA به GPIO21 و SCL به GPIO22 وصل کن. با اسکچ i2c_scanner آدرس را پیدا کن؛ معمولاً 0x27 یا 0x3F است. اگر آدرس غلط باشد صفحه سفید یا خالی می‌ماند.' },
    { t: 'روشنایی LCD را تنظیم کن', d: 'پتانسیومتر آبی روی آداپتور I2C، کنتراست را تعیین می‌کند. اگر متن دیده نمی‌شود، با پیچ کوچک آن را بچرخان تا کاراکترها واضح شوند. بعد با lcd.init() و lcd.backlight() صفحه را روشن کن.' },
    { t: 'ساعت را از اینترنت بگیر', d: 'با configTime() سرور NTP را به ساعت داخلی ESP32 می‌دهیم. ساعت با timezone ایران (UTC+3:30) تنظیم می‌شود و هر ساعت یک بار دوباره هم‌زمان می‌شود تا خطا جمع نشود.' },
    { t: 'دما و رطوبت را بخوان', d: 'DHT22 هر ۲ ثانیه یک بار خوانده می‌شود (سریع‌تر خطا می‌دهد). داده‌ی ناقص را دور بریز و مقدار قبلی را نگه دار تا روی LCD صفر نیفتد.' },
    { t: 'صفحه را دو خطی بچین', d: 'خط اول ساعت و تاریخ، خط دوم دما و رطوبت. هر بار که متن عوض می‌شود، خط را با فضای خالی تا آخر پاک کن (setCursor + print + "                ") تا بقایای متن قبلی نماند.' }
  ],
  code: `// ساعت و دماسنج با LCD 16x2 روی I2C — ESP32
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <time.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);   // اگر آدرس 0x3F بود عوض کن
#define DHT_PIN 4
DHT dht(DHT_PIN, DHT22);

void setup() {
  Serial.begin(115200);
  lcd.init();
  lcd.backlight();
  lcd.print("WiFi...");
  WiFi.begin("SSID", "PASSWORD");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  configTime(3 * 3600 + 1800, 0, "pool.ntp.org");  // UTC+3:30
  dht.begin();
  lcd.clear();
}

void loop() {
  struct tm t;
  if (!getLocalTime(&t)) return;
  float h = dht.readHumidity();
  float c = dht.readTemperature();

  char l1[17], l2[17];
  snprintf(l1, sizeof(l1), "%02d:%02d  %02d/%02d", t.tm_hour, t.tm_min, t.tm_mday, t.tm_mon + 1);
  if (isnan(c) || isnan(h)) snprintf(l2, sizeof(l2), "  sensor error  ");
  else snprintf(l2, sizeof(l2), "%4.1fC  %4.1f%%   ", c, h);

  lcd.setCursor(0, 0); lcd.print(l1);
  lcd.setCursor(0, 1); lcd.print(l2);
  delay(2000);
}`
},
{
  id: 'water-tank-level',
  t: 'سطح‌سنج مخزن آب با سنسور اولتراسونیک و هشدار',
  icon: '🛢️',
  level: 'متوسط',
  board: 'ESP32 DevKit V1',
  time: '۶۰ دقیقه',
  scene: 'iottank',
  desc: 'یک سنسور اولتراسونیک از بالای مخزن فاصله‌ی سطح آب را می‌سنجد و درصد پرشدگی را روی OLED نشان می‌دهد. اگر آب کمتر از ۲۰٪ شد، بوق می‌زند و پیام تلگرام می‌فرستد؛ بالای ۹۰٪ هم هشدار سرریز می‌دهد.',
  modules: ['ESP32 DevKit V1', 'سنسور اولتراسونیک HC-SR04', 'OLED SSD1306 0.96" I2C', 'بوق فعال ۵ ولت', 'ترانزیستور 2N2222', 'مقاومت ۱ کیلو‌اهم', 'منبع ۵ ولت ۲ آمپر'],
  wires: [
    { from: 'ESP32', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO5', to: 'HC-SR04', toPin: 'TRIG', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO18', to: 'HC-SR04', toPin: 'ECHO', color: '#ffd23f' },
    { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 1k', toPin: '1', color: '#ffd23f' },
    { from: 'R1 1k', fromPin: '2', to: '2N2222', toPin: 'B', color: '#ffd23f' },
    { from: '2N2222', fromPin: 'C', to: 'بوق', toPin: '-', color: '#8a93a6' },
    { from: 'بوق', fromPin: '+', to: 'ESP32', toPin: '5V', color: '#e04a4a' }
  ],
  steps: [
    { t: 'سنسور را بالای مخزن نصب کن', d: 'HC-SR04 باید رو به سطح آب و عمود باشد. فاصله‌ی خالی مخزن (از سنسور تا کف) را با متر اندازه بگیر و در کد به‌عنوان TANK_EMPTY بنویس. لبه‌های مخزن نباید جلوی پرتو صوتی باشند.' },
    { t: 'ارتفاع آب را حساب کن', d: 'سنسور زمان رفت‌وبرگشت صوت را می‌دهد: فاصله = زمان ÷ ۵۸ (سانتی‌متر). ارتفاع آب = فاصله‌ی خالی مخزن منهای فاصله‌ی اندازه‌گیری‌شده. برای پایداری، ۵ بار بخوان و میانه (median) را بردار.' },
    { t: 'درصد پرشدگی را نشان بده', d: 'درصد = ارتفاع آب ÷ ارتفاع کل مخزن × ۱۰۰. روی OLED یک نوار افقی بکش و درصد را با یک رقم اعشار بنویس. اگر عدد از بازه‌ی ۰ تا ۱۰۰ بیرون زد، آن را دور بریز.' },
    { t: 'هشدار کم‌آبی و سرریز', d: 'زیر ۲۰٪: بوق کوتاه هر ۳۰ ثانیه و پیام تلگرام. بالای ۹۰٪: پیام سرریز. برای جلوگیری از پیام تکراری، فقط وقتی وضعیت عوض شد پیام بفرست (لبه‌ی تغییر).' },
    { t: 'کالیبراسیون و ذخیره', d: 'با متر، فاصله‌ی واقعی را با عدد نمایش‌داده‌شده مقایسه کن و ضریب تصحیح را تنظیم کن. مقادیر کالیبراسیون را در Preferences (NVS) ذخیره کن تا با هر ری‌استارت از دست نروند.' }
  ],
  code: `// سطح‌سنج مخزن آب با HC-SR04 + OLED — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <WiFi.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define TRIG 5
#define ECHO 18
#define BUZZ 26
const float TANK_EMPTY = 120.0;   // فاصله سنسور تا کف (cm)
const float TANK_FULL  = 100.0;   // ارتفاع آب وقتی پر است (cm)

float readCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long d = pulseIn(ECHO, HIGH, 30000);
  if (!d) return -1;
  return d / 58.0;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(BUZZ, OUTPUT);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float s[5];
  for (int i = 0; i < 5; i++) { s[i] = readCm(); delay(60); }
  // میانه‌ی ۵ نمونه: عدد پرت را حذف می‌کند
  for (int i = 0; i < 5; i++) for (int j = i + 1; j < 5; j++)
    if (s[j] < s[i]) { float t = s[i]; s[i] = s[j]; s[j] = t; }
  float cm = s[2];
  float level = (TANK_EMPTY - cm) / TANK_FULL * 100.0;
  if (level < 0) level = 0; if (level > 100) level = 100;

  oled.clearDisplay();
  oled.setCursor(0, 0); oled.setTextSize(2);
  oled.printf("%5.1f%%", level);
  oled.setTextSize(1);
  oled.setCursor(0, 26); oled.printf("level %.1f cm", TANK_EMPTY - cm);
  oled.drawRect(0, 40, 128, 12, SSD1306_WHITE);
  oled.fillRect(0, 40, (int)(128 * level / 100), 12, SSD1306_WHITE);
  oled.display();

  if (level < 20) { digitalWrite(BUZZ, HIGH); delay(200); digitalWrite(BUZZ, LOW); }
  delay(1000);
}`
},
{
  id: 'valve-irrigation',
  t: 'آبیاری خودکار باغ با شیر برقی و سنسور رطوبت خاک',
  icon: '🚿',
  level: 'متوسط',
  board: 'ESP32 DevKit V1',
  time: '۹۰ دقیقه',
  scene: 'iotvalve',
  desc: 'سنسور رطوبت خاک خشکی زمین را می‌سنجد و شیر برقی را باز می‌کند تا زمین سیراب شود. زمان باز بودن شیر محدود است تا اگر سنسور خراب شد آب هدر نرود؛ برنامه‌ی زمانی هم دارد.',
  modules: ['ESP32 DevKit V1', 'سنسور رطوبت خاک خازنی', 'ماژول رله ۱ کاناله ۵ ولت', 'شیر برقی ۱۲ ولت', 'منبع ۱۲ ولت ۱ آمپر', 'دیود 1N4007', 'OLED SSD1306 I2C'],
  wires: [
    { from: 'ESP32', fromPin: '3V3', to: 'سنسور خاک', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'سنسور خاک', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO34', to: 'سنسور خاک', toPin: 'AO', color: '#ffd23f' },
    { from: 'ESP32', fromPin: '5V', to: 'رله', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'رله', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO26', to: 'رله', toPin: 'IN', color: '#ffd23f' },
    { from: 'منبع ۱۲V', fromPin: '+', to: 'رله', toPin: 'COM', color: '#e04a4a' },
    { from: 'رله', fromPin: 'NO', to: 'شیر برقی', toPin: '+', color: '#e04a4a' },
    { from: 'شیر برقی', fromPin: '-', to: 'منبع ۱۲V', toPin: '-', color: '#8a93a6' },
    { from: 'شیر برقی', fromPin: '+', to: 'D1 1N4007', toPin: 'K', color: '#9b5de5' },
    { from: 'D1 1N4007', fromPin: 'A', to: 'شیر برقی', toPin: '-', color: '#9b5de5' },
    { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#ffd23f' }
  ],
  steps: [
    { t: 'سنسور را در عمق ریشه بکار', d: 'سنسور خازنی را ۵ تا ۸ سانتی‌متر در خاک فرو کن، نزدیک ریشه ولی نه چسبیده به آن. سنسور مقاومتی قدیمی زود زنگ می‌زد؛ نوع خازنی دوام بیشتری دارد. سیم‌ها را بالای خاک ببند تا آب به آداپتور نرسد.' },
    { t: 'مقدار خشک و خیس را بخوان', d: 'خاک را با آب اشباع کن و عدد ADC را ثبت کن (WET_RAW)، بعد بگذار خشک شود و عدد دیگر را بگیر (DRY_RAW). این دو عدد محدوده‌ی کار توست؛ با درصد خطی بین آن‌ها رطوبت را حساب کن.' },
    { t: 'شیر برقی را با رله وصل کن', d: 'رله فقط فرمان می‌دهد؛ جریان شیر از منبع ۱۲ ولت جدا می‌آید. دیود 1N4007 موازی با کویل شیر (کاتد به مثبت) بگذار تا ولتاژ برگشتی، رله و برد را خراب نکند.' },
    { t: 'منطق آبیاری و سقف زمانی', d: 'اگر رطوبت زیر ۳۰٪ شد شیر را باز کن و تا رسیدن به ۶۰٪ ادامه بده. اما حداکثر ۱۵ دقیقه باز بماند؛ بعد از آن خودش می‌بندد و پیام «مشکل سنسور» می‌دهد تا آب هدر نرود.' },
    { t: 'برنامه‌ی زمانی و ثبت رویداد', d: 'در ساعت‌های ۶ صبح و ۷ عصر فقط اگر خاک خشک بود آبیاری کن. هر آبیاری را با زمان و مدت در حافظه ثبت کن تا در نمودار ببینی چقدر آب مصرف شده است.' }
  ],
  code: `// آبیاری خودکار با شیر برقی — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <time.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define SOIL 34
#define RELAY 26
const int DRY_RAW = 3200;   // خاک خشک
const int WET_RAW = 1400;   // خاک اشباع
const int START_PCT = 30;   // زیر این درصد شیر باز می‌شود
const int STOP_PCT  = 60;   // بالای این درصد بسته می‌شود
const unsigned long MAX_ON = 15UL * 60 * 1000;  // سقف ۱۵ دقیقه

unsigned long openedAt = 0;
bool valveOpen = false;

int soilPct() {
  long sum = 0;
  for (int i = 0; i < 8; i++) { sum += analogRead(SOIL); delay(20); }
  int raw = sum / 8;
  int pct = (long)(DRY_RAW - raw) * 100 / (DRY_RAW - WET_RAW);
  return constrain(pct, 0, 100);
}

void valve(bool on) {
  digitalWrite(RELAY, on ? HIGH : LOW);
  valveOpen = on;
  if (on) openedAt = millis();
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY, OUTPUT); valve(false);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  int pct = soilPct();

  if (!valveOpen && pct < START_PCT) valve(true);
  if (valveOpen && pct >= STOP_PCT) valve(false);
  // سقف ایمنی: اگر سنسور خراب باشد آب هدر نمی‌رود
  if (valveOpen && millis() - openedAt > MAX_ON) {
    valve(false);
    Serial.println("MAX_ON reached - check sensor");
  }

  oled.clearDisplay();
  oled.setCursor(0, 0); oled.setTextSize(2);
  oled.printf("%3d%%", pct);
  oled.setTextSize(1);
  oled.setCursor(0, 26); oled.printf("valve: %s", valveOpen ? "OPEN" : "closed");
  oled.setCursor(0, 40); oled.printf("raw: %d", analogRead(SOIL));
  oled.display();
  delay(1000);
}`
},
{
  id: 'door-sensor',
  t: 'هشدار باز شدن درب با مگنت‌سوییچ و پیام تلگرام',
  icon: '🚪',
  level: 'مبتدی',
  board: 'ESP32 DevKit V1',
  time: '۳۰ دقیقه',
  scene: 'iotdoor',
  desc: 'دو تکه‌ی مگنت‌سوییچ روی درب و چارچوب نصب می‌شوند و باز شدن درب را لحظه‌ای خبر می‌دهند. اگر درب بیش از ۳۰ ثانیه باز بماند، بوق می‌زند و در تلگرام پیام می‌دهد.',
  modules: ['ESP32 DevKit V1', 'مگنت‌سوییچ (Reed Switch)', 'مقاومت ۱۰ کیلو‌اهم', 'بوق فعال ۵ ولت', 'ترانزیستور 2N2222', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
  wires: [
    { from: 'ESP32', fromPin: '3V3', to: 'Reed', toPin: '1', color: '#e04a4a' },
    { from: 'Reed', fromPin: '2', to: 'ESP32', toPin: 'GPIO27', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO27', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
    { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO26', to: 'R2 1k', toPin: '1', color: '#ffd23f' },
    { from: 'R2 1k', fromPin: '2', to: '2N2222', toPin: 'B', color: '#ffd23f' },
    { from: '2N2222', fromPin: 'C', to: 'بوق', toPin: '-', color: '#8a93a6' },
    { from: 'بوق', fromPin: '+', to: 'ESP32', toPin: '5V', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GPIO2', to: 'R3 220', toPin: '1', color: '#ffd23f' },
    { from: 'R3 220', fromPin: '2', to: 'LED', toPin: 'A', color: '#e04a4a' },
    { from: 'LED', fromPin: 'K', to: 'ESP32', toPin: 'GND', color: '#8a93a6' }
  ],
  steps: [
    { t: 'مگنت را درست بچین', d: 'تکه‌ی سوییچ روی چارچوب و تکه‌ی آهنربا روی درب نصب می‌شود، با فاصله‌ی کمتر از ۱ سانتی‌متر وقتی درب بسته است. اگر فاصله بیشتر شود، برد همیشه «باز» می‌بیند و پیام بی‌مورد می‌فرستد.' },
    { t: 'مدار خواندن با مقاومت بالا', d: 'یک سر سوییچ به ۳V3 و سر دیگر به GPIO27، با مقاومت ۱۰ کیلو به GND (پول‌داون). وقتی درب بسته است GPIO27 بالا (1) و وقتی باز شد پایین (0) می‌شود. داخل کد از INPUT_PULLUP هم می‌توانی استفاده کنی.' },
    { t: 'لرزش را حذف کن', d: 'سوییچ مکانیکی موقع تکان خوردن چند بار قطع و وصل می‌شود. با debounce نرم‌افزاری (خواندن دوباره بعد از ۵۰ میلی‌ثانیه و شرط ثابت‌بودن) جلوی پیام‌های تکراری را بگیر.' },
    { t: 'هشدار تأخیری و بوق', d: 'اگر درب بیش از ۳۰ ثانیه باز ماند، بوق بزن و پیام بفرست. برای درب‌های معمولی همین کافی است؛ اگر می‌خواهی فقط شب هشدار بدهد، شرط ساعت را اضافه کن.' },
    { t: 'پیام تلگرام و گزارش', d: 'با Bot API تلگرام و کتابخانه‌ی UniversalTelegramBot پیام «درب باز شد — ساعت ۲۲:۱۴» بفرست. هر رویداد را با زمان در حافظه ذخیره کن تا تاریخچه‌ی بازشدن‌ها را داشته باشی.' }
  ],
  code: `// هشدار باز شدن درب با Reed Switch — ESP32
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>

#define REED 27
#define BUZZ 26
#define LED  2
const unsigned long OPEN_ALARM_MS = 30000;  // ۳۰ ثانیه

bool lastState = true;
unsigned long changedAt = 0, lastSend = 0;

void setup() {
  Serial.begin(115200);
  pinMode(REED, INPUT_PULLUP);
  pinMode(BUZZ, OUTPUT); pinMode(LED, OUTPUT);
  digitalWrite(BUZZ, LOW); digitalWrite(LED, LOW);
}

void loop() {
  bool closed = digitalRead(REED) == HIGH;   // آهنربا نزدیک = بسته

  // debounce: وضعیت باید ۵۰ms ثابت بماند
  if (closed != lastState) {
    if (millis() - changedAt < 50) { lastState = closed; changedAt = millis(); return; }
    changedAt = millis();
    lastState = closed;
    if (!closed) { Serial.println("DOOR OPENED"); }
    else { Serial.println("DOOR CLOSED"); digitalWrite(BUZZ, LOW); digitalWrite(LED, LOW); }
  }

  if (!closed && millis() - changedAt > OPEN_ALARM_MS && millis() - lastSend > 60000) {
    lastSend = millis();
    digitalWrite(BUZZ, HIGH); digitalWrite(LED, HIGH);
    Serial.println("ALARM: door open too long");
    delay(400);
    digitalWrite(BUZZ, LOW);
  }
  delay(10);
}`
}
);


// ---------- پروژه‌های جدید: کنتور آب با دبی‌سنج و رهگیری بسته با RFID ----------
IOT_PROJECTS.push(
{
  id: 'flow-counter',
  t: 'کنتور آب هوشمند با دبی‌سنج و ثبت مصرف',
  icon: '💧',
  level: 'متوسط',
  board: 'ESP32 DevKit V1',
  time: '۷۵ دقیقه',
  scene: 'iotmeter',
  desc: 'دبی‌سنج YF-S201 هر لیتر آب را با پالس می‌شمارد. ESP32 پالس‌ها را با وقفه می‌گیرد، دبی لحظه‌ای و مصرف روزانه را حساب می‌کند و روی OLED و در تلگرام نشان می‌دهد. اگر شبی آب بی‌دلیل جاری بود، هشدار نشتی می‌دهد.',
  modules: ['ESP32 DevKit V1', 'دبی‌سنج YF-S201', 'OLED SSD1306 0.96" I2C', 'مقاومت ۱۰ کیلو‌اهم', 'مقاومت ۴٫۷ کیلو‌اهم', 'منبع ۵ ولت ۲ آمپر'],
  wires: [
    { from: 'ESP32', fromPin: '5V', to: 'YF-S201', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'YF-S201', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO27', to: 'YF-S201', toPin: 'SIG', color: '#ffd23f' },
    { from: 'YF-S201', fromPin: 'SIG', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
    { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: '3V3', color: '#e04a4a' },
    { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
    { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
  ],
  steps: [
    { t: 'دبی‌سنج را در مسیر آب ببند', d: 'YF-S201 را در مسیر لوله و در جهت فلش روی بدنه نصب کن. شیر کوچک تخلیه‌ی هوا بالای بدنه را باز کن تا حبس هوا پالس را کم نکند. اتصالات را با تفلون آب‌بندی کن.' },
    { t: 'سیگنال را به سطح ۳٫۳ ولت بیاور', d: 'خروجی دبی‌سنج ۵ ولتی است و پایه‌ی ESP32 تحمل ۳٫۳ ولت دارد. با دو مقاومت (۱۰ کیلو سری و ۴٫۷ کیلو به زمین) تقسیم‌کننده بساز یا فقط از پول‌آپ ۱۰ کیلو به ۳V3 استفاده کن و سیگنال را از پایه‌ی ورودی ۵ ولت‌تحمل‌پذیر بخوان.' },
    { t: 'پالس‌ها را با وقفه بشمار', d: 'هر پالس روی SIG را با attachInterrupt در شمارنده اضافه کن (فرکانس تا چند کیلوهرتز). در حلقه هر ثانیه تفاضل شمارنده را بگیر و دبی را حساب کن: دبی = پالس ÷ ضریب دبی‌سنج (YF-S201 حدود ۷٫۵ پالس در هر لیتر).' },
    { t: 'مصرف را جمع بزن و نشان بده', d: 'مصرف کل (لیتر) را در حافظه‌ی Preferences ذخیره کن تا با ری‌استارت صفر نشود. روی OLED دبی لحظه‌ای و مصرف امروز را نشان بده و هر ۵ دقیقه یک پیام خلاصه بفرست.' },
    { t: 'هشدار نشتی و بازنشانی روزانه', d: 'اگر نیمه‌شب تا صبح دبی پیوسته بیشتر از صفر بود، پیام نشتی بفرست. در نیمه‌شب مصرف روزانه را صفر کن و کل مصرف را نگه دار. دبی صفر یعنی شیر بسته است و این وضعیت عادی است.' }
  ],
  code: `// کنتور آب با دبی‌سنج YF-S201 — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <Preferences.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define FLOW_PIN 27
const float PULSES_PER_LITRE = 7.5;   // YF-S201
volatile uint32_t pulses = 0;

void IRAM_ATTR onPulse() { pulses++; }

Preferences prefs;
float totalLitres = 0;
uint32_t lastPulses = 0;
unsigned long lastSample = 0;
float flowLpm = 0;

void setup() {
  Serial.begin(115200);
  pinMode(FLOW_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(FLOW_PIN), onPulse, FALLING);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  prefs.begin("flow", false);
  totalLitres = prefs.getFloat("total", 0);
}

void loop() {
  if (millis() - lastSample >= 1000) {
    uint32_t now = pulses;
    uint32_t delta = now - lastPulses;
    lastPulses = now;
    // پالس در ثانیه ÷ پالس در لیتر × ۶۰ = لیتر در دقیقه
    flowLpm = (delta / PULSES_PER_LITRE) * 60.0;
    totalLitres += delta / PULSES_PER_LITRE;
    prefs.putFloat("total", totalLitres);

    oled.clearDisplay();
    oled.setCursor(0, 0); oled.setTextSize(2);
    oled.printf("%5.2f", flowLpm);
    oled.setTextSize(1);
    oled.setCursor(0, 26); oled.print("L/min");
    oled.setCursor(0, 40); oled.printf("total %.1f L", totalLitres);
    oled.setCursor(0, 54); oled.printf("pulses %lu", (unsigned long)pulses);
    oled.display();

    if (flowLpm > 0.05) Serial.printf("flow %.2f L/min total %.1f L\\n", flowLpm, totalLitres);
    lastSample = millis();
  }
}`
},
{
  id: 'parcel-tracker',
  t: 'رهگیری بسته با RFID و ثبت ورود و خروج',
  icon: '📦',
  level: 'مبتدی',
  board: 'ESP32 DevKit V1',
  time: '۴۰ دقیقه',
  scene: 'iotparcel',
  desc: 'خواننده‌ی RFID RC522 هر بسته‌ای که با کارت یا برچسب برچسب‌دار وارد یا خارج شود را ثبت می‌کند. ورود و خروج با زمان روی OLED می‌آید و در تلگرام گزارش می‌شود؛ برای انبار کوچک یا پستخانه‌ی خانگی.',
  modules: ['ESP32 DevKit V1', 'ماژول RFID RC522', 'OLED SSD1306 0.96" I2C', 'بوق فعال ۵ ولت', 'LED سبز', 'مقاومت ۲۲۰ اهم', 'مقاومت ۱ کیلو‌اهم'],
  wires: [
    { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: '#e04a4a' },
    { from: 'ESP32', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: '#8a93a6' },
    { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO23', to: 'RC522', toPin: 'MOSI', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO19', to: 'RC522', toPin: 'MISO', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO4', to: 'RC522', toPin: 'RST', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
    { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
    { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 1k', toPin: '1', color: '#ffd23f' },
    { from: 'R1 1k', fromPin: '2', to: 'بوق', toPin: '+', color: '#ffd23f' },
    { from: 'ESP32', fromPin: 'GPIO2', to: 'R2 220', toPin: '1', color: '#ffd23f' },
    { from: 'R2 220', fromPin: '2', to: 'LED', toPin: 'A', color: '#e04a4a' }
  ],
  steps: [
    { t: 'RC522 را روی SPI وصل کن', d: 'پایه‌های RC522 روی ۳٫۳ ولت کار می‌کنند؛ هرگز به ۵ ولت وصل نکن. SDA به GPIO5 (CS)، SCK به GPIO18، MOSI به GPIO23، MISO به GPIO19 و RST به GPIO4. بقیه‌ی پایه‌ها (IRQ) را وصل نکن.' },
    { t: 'کارت را بخوان و UID بگیر', d: 'با کتابخانه‌ی MFRC522 و دستور PICC_IsNewCardPresent + PICC_ReadCardSerial، شماره‌ی یکتای کارت (UID) را بخوان. هر کارت یک UID چهاربایتی دارد که با آن بسته را می‌شناسی.' },
    { t: 'ورود یا خروج را تشخیص بده', d: 'در حافظه یک جدول از UIDها نگه دار: اگر UID در جدول نبود یعنی «ورود» و اگر بود یعنی «خروج». با هر ثبت، وضعیت را ذخیره کن تا با ری‌استارت گم نشود.' },
    { t: 'بازخورد صوتی و نمایشی بده', d: 'با ثبت موفق یک بوق کوتاه و LED سبز روشن کن. روی OLED شماره‌ی بسته، ساعت و کلمه‌ی «ورود» یا «خروج» را نشان بده. برای بسته‌ی ناشناس، بوق دوگانه و LED قرمز بزن.' },
    { t: 'گزارش تلگرام و تاریخچه', d: 'هر ثبت را به‌صورت پیام کوتاه به تلگرام بفرست: «بسته 12A3 خارج شد — 14:32». تاریخچه را در NVS ذخیره کن یا روی SD کارت بنویس تا بعداً بخوانی.' }
  ],
  code: `// رهگیری بسته با RC522 — ESP32
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

#define SS_PIN 5
#define RST_PIN 4
MFRC522 rfid(SS_PIN, RST_PIN);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

#define BUZZ 26
#define LED  2

// جدول کوچک UIDهای داخل انبار (بایت چهارم = شناسه‌ی بسته)
byte inside[16][4];
int insideCount = 0;

bool isInside(byte *uid) {
  for (int i = 0; i < insideCount; i++)
    if (memcmp(inside[i], uid, 4) == 0) return true;
  return false;
}

void setup() {
  Serial.begin(115200);
  SPI.begin(18, 19, 23, 5);
  rfid.PCD_Init();
  pinMode(BUZZ, OUTPUT); pinMode(LED, OUTPUT);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(0, 0); oled.print("parcel reader ready");
  oled.display();
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) { delay(30); return; }

  bool was = isInside(rfid.uid.uidByte);
  if (was) {
    // خروج: از جدول پاک کن
    for (int i = 0; i < insideCount; i++)
      if (memcmp(inside[i], rfid.uid.uidByte, 4) == 0) {
        memcpy(inside[i], inside[insideCount - 1], 4);
        insideCount--;
        break;
      }
  } else if (insideCount < 16) {
    memcpy(inside[insideCount++], rfid.uid.uidByte, 4);
  }

  digitalWrite(LED, HIGH);
  digitalWrite(BUZZ, HIGH); delay(120); digitalWrite(BUZZ, LOW);

  oled.clearDisplay();
  oled.setCursor(0, 0); oled.setTextSize(2);
  oled.print(was ? "OUT" : "IN");
  oled.setTextSize(1);
  oled.setCursor(0, 26);
  for (byte i = 0; i < rfid.uid.size; i++) oled.printf("%02X", rfid.uid.uidByte[i]);
  oled.setCursor(0, 42); oled.printf("inside: %d", insideCount);
  oled.display();

  Serial.printf("%s UID=%02X%02X%02X%02X\\n", was ? "OUT" : "IN",
    rfid.uid.uidByte[0], rfid.uid.uidByte[1], rfid.uid.uidByte[2], rfid.uid.uidByte[3]);
  digitalWrite(LED, LOW);
  rfid.PICC_HaltA();
  delay(500);
}`
}
);

// ---------- کشیدن نقشه‌ی اتصال ----------
// چیدمان: جعبه‌ی برد راست-بالا (ارتفاعش با تعداد پایه‌ها بزرگ می‌شود)، ماژول‌ها ستونی در چپ.
// هر سیم از پایه‌ی خودش روی لبه‌ی چپ برد بیرون می‌آید، در «راهرو»ی مخصوص خودش پایین می‌رود و به
// پایه‌ی ماژول می‌رسد. رنگ سیم‌ها استاندارد است: قرمز=تغذیه، خاکستری=GND، بقیه سیگنال.
function iotWireSVG(p) {
  const mods = [...new Set(p.wires.map(w => w.to))];
  const MW = 128, W = 420;
  // عرض جعبه‌ی برد به بلندترین نام پایه بستگی دارد تا برچسب‌ها از لبه‌ی چپ بیرون نزنند
  const longest = Math.max(...p.wires.map(w => String(w.fromPin).length));
  const BW = Math.max(128, 40 + longest * 4.6 + 10);
  const topY = 42, gap = 14, MH = 30;
  // فاصله‌ی عمودی پایه‌ها: پلاک برچسب ۱۰٫۸ واحد ارتفاع دارد، پس کمتر از ۱۱ به هم می‌چسبند
  const pinStep = 12;

  // ارتفاع جعبه‌ی برد و ماژول‌ها از تعداد پایه‌ها حساب می‌شود
  const BH = Math.max(44, 34 + p.wires.length * pinStep);
  const bBox = { x: W - 14 - BW, y: topY };
  const modBox = {};
  let curY = topY + BH + gap;
  mods.forEach(m => {
    const n = p.wires.filter(w => w.to === m).length;
    const h = Math.max(MH, 18 + n * 13);
    modBox[m] = { x: 14, y: curY, h };
    curY += h + 16;
  });
  const H = curY + 26;

  // نقطه‌ی خروج هر سیم روی لبه‌ی چپ برد
  const bPins = p.wires.map((w, i) => ({ key: w.fromPin, x: bBox.x, y: bBox.y + 30 + i * pinStep }));

  // نقطه‌ی ورود هر سیم روی لبه‌ی راست ماژول
  const mPins = {};
  mods.forEach(m => {
    const ws = p.wires.filter(w => w.to === m);
    const h = modBox[m].h;
    // حداقل ۱۲ واحد فاصله تا پلاک برچسب‌ها روی هم نیفتند
    const step = ws.length > 1 ? Math.min(14, Math.max(12, (h - 18) / (ws.length - 1))) : 0;
    // کلید یکتای پایه: اگر یک ماژول دو سیم با نام پایه‌ی یکسان داشته باشد (مثلاً دو GND)
    // باید دو نقطه‌ی جدا بگیرند وگرنه برچسب‌هایشان روی هم می‌افتند
    ws.forEach((w, k) => {
      const key = m + '|' + w.toPin + '#' + k;
      mPins[key] = { x: modBox[m].x + MW, y: modBox[m].y + h / 2 + (k - (ws.length - 1) / 2) * step };
    });
  });

  // راهروی هر سیم: یک ستون عمودی جدا در فضای بین ماژول و برد
  const corridorL = 14 + MW + 40, corridorR = bBox.x - 22;
  const lanes = Math.max(1, p.wires.length);
  const laneX = i => corridorL + ((i + 0.5) * (corridorR - corridorL)) / lanes;

  // رنگ سیم را از خود داده می‌گیریم ولی برای خط‌های مشابه، رنگ متن روشن‌تر می‌شود
  const paths = p.wires.map((w, i) => {
    const a = bPins[i], b = mPins[w.to + '|' + w.toPin + '#' + p.wires.filter(q => q.to === w.to).indexOf(w)];
    if (!a || !b) return '';
    const lx = laneX(i);
    const r = 6;
    const d = `M${a.x} ${a.y} H${lx + r} Q${lx} ${a.y} ${lx} ${a.y + r} V${b.y - r} Q${lx} ${b.y} ${lx - r} ${b.y} H${b.x}`;
    return `<path class="iot-wire" d="${d}" fill="none" stroke="${w.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${a.x}" cy="${a.y}" r="3" fill="#0b111c" stroke="${w.color}" stroke-width="2"/>
      <circle cx="${b.x}" cy="${b.y}" r="3" fill="#0b111c" stroke="${w.color}" stroke-width="2"/>`;
  }).join('');

  // جعبه‌ی برد
  const boardBox = `<g>
      <rect x="${bBox.x}" y="${bBox.y}" width="${BW}" height="${BH}" rx="10" fill="#16213a" stroke="#4361ee" stroke-width="1.6"/>
      <line x1="${bBox.x}" y1="${bBox.y + 20}" x2="${bBox.x + BW}" y2="${bBox.y + 20}" stroke="#2b4270" stroke-width="1"/>
      <text x="${bBox.x + BW / 2}" y="${bBox.y + 14}" text-anchor="middle" font-size="9.4" font-weight="800" fill="#cfe0ff" direction="ltr" style="unicode-bidi:isolate">${IOT_ESC(p.board.split(' ')[0])}</text>
    </g>`;

  // جعبه‌ی ماژول‌ها
  const modBoxes = mods.map(m => { const q = modBox[m];
    return `<g><rect x="${q.x}" y="${q.y}" width="${MW}" height="${q.h}" rx="10" fill="#141d2e" stroke="#3c5a9a" stroke-width="1.4"/>
      <text x="${q.x + MW / 2}" y="${q.y + 16}" text-anchor="middle" font-size="9" font-weight="800" fill="#eef4ff" direction="ltr" style="unicode-bidi:isolate">${IOT_ESC(m)}</text></g>`;
  }).join('');

  // برچسب نام پایه‌ی برد: داخل جعبه، راست‌چین به لبه‌ی چپ، با پلاک کوچک
  const bLabels = bPins.map(a => {
    const t = IOT_ESC(a.key);
    const wpl = Math.max(15, t.length * 4.6 + 7);
    const px = a.x + 4;                // پلاک از لبه‌ی چپ جعبه به داخل (سمت راست) می‌رود
    return `<g><rect x="${px.toFixed(1)}" y="${(a.y - 5.4).toFixed(1)}" width="${wpl.toFixed(1)}" height="10.8" rx="3" fill="#0b111c" opacity=".55"/>
      <text x="${a.x + 7}" y="${a.y + 2.6}" text-anchor="start" font-size="7" font-weight="700" fill="#c7d8f5" direction="ltr" style="unicode-bidi:isolate">${t}</text></g>`;
  }).join('');

  // برچسب نام پایه‌ی ماژول: بیرون جعبه، سمت راست نقطه‌ی اتصال (روی پلاک تیره تا روی سیم نیفتد)
  const mLabels = p.wires.map(w => {
    const b = mPins[w.to + '|' + w.toPin + '#' + p.wires.filter(q => q.to === w.to).indexOf(w)];
    if (!b) return '';
    const t = IOT_ESC(w.toPin);
    const wpl = Math.max(15, t.length * 4.6 + 7);
    return `<g><rect x="${b.x + 4}" y="${b.y - 5.4}" width="${wpl}" height="10.8" rx="3" fill="#0b111c" opacity=".92"/>
      <text x="${b.x + 7}" y="${b.y + 2.6}" text-anchor="start" font-size="7" font-weight="700" fill="#c7d8f5" direction="ltr" style="unicode-bidi:isolate">${t}</text></g>`;
  }).join('');

  // راهنمای رنگ‌ها در پایین نقشه
  const legendY = H - 13;
  const legendItems = [['#e04a4a', 'VCC'], ['#8a93a6', 'GND'], ['#ffd23f', 'SIG']];
  const legend = legendItems.map(([c, t], i) => `<g>
      <rect x="${18 + i * 58}" y="${legendY - 9}" width="11" height="11" rx="3" fill="${c}"/>
      <text x="${33 + i * 58}" y="${legendY}" font-size="7.4" font-weight="700" fill="#8fa3c4" direction="ltr" style="unicode-bidi:isolate">${t}</text>
    </g>`).join('');

  return `<svg class="iot-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="نقشه‌ی اتصال ${IOT_ESC(p.t)}">
    <rect x="0" y="0" width="${W}" height="${H}" rx="16" fill="#0b111c"/>
    <text x="${W - 18}" y="22" text-anchor="end" font-size="9" font-weight="800" fill="#5b8cff" direction="ltr" style="unicode-bidi:isolate">WIRING</text>
    <text x="18" y="22" text-anchor="start" font-size="8" font-weight="700" fill="#5a7299" direction="ltr" style="unicode-bidi:isolate">${IOT_ESC(p.wires.length)} wires</text>
    ${paths}${boardBox}${modBoxes}${bLabels}${mLabels}${legend}
  </svg>`;
}

// راهنمای خواندن نقشه: هر رنگ چه معنایی دارد
function iotWireLegend() {
  return `<div class="iot-legend">
    <span><i style="background:#e04a4a"></i>تغذیه (VCC / ۵V / ۳.۳V)</span>
    <span><i style="background:#8a93a6"></i>زمین (GND)</span>
    <span><i style="background:#ffd23f"></i>سیگنال داده</span>
    <span><i style="background:#5b8cff"></i>I²C / SPI (SDA, SCL, MOSI…)</span>
  </div>`;
}

// نکته‌ی ایمنی هر پروژه (از روی ماژول‌هایش تشخیص داده می‌شود)
function iotSafety(p) {
  const all = p.modules.join(' ') + ' ' + p.t + ' ' + p.wires.map(w => w.fromPin + ' ' + w.toPin).join(' ');
  const out = [];
  if (/۲۲۰|۲۲۰V|رله|ACS712|HLK|SSR/i.test(all)) out.push('کار با برق ۲۲۰ ولت: فیوز را قطع کن، با مولتی‌متر بی‌برقی را تأیید کن، بار را در جعبه‌ی عایق با فیوز و ارت ببند.');
  if (/ESP32|ESP8266/i.test(all)) out.push('پایه‌های ESP32 فقط ۳.۳ ولت را تحمل می‌کنند: خروجی ۵ ولتی سنسور را با مبدل سطح یا تقسیم‌کننده‌ی مقاومتی برسان.');
  if (/رزبری|Raspberry/i.test(all)) out.push('پایه‌های GPIO رزبری پای ۳.۳ ولتی‌اند و برای I²C/SPI رزرو شده‌اند؛ پایه‌ی درست را در کد انتخاب کن.');
  if (/سروو|پمپ|بوق|نوار LED/i.test(all)) out.push('بارهای جریان‌زیاد (سروو، پمپ، بوق) از منبع جداگانه با GND مشترک تغذیه شوند، نه از رگولاتور برد.');
  if (/LoRa|RFID|nRF/i.test(all)) out.push('ماژول رادیویی را بدون آنتن روشن نکن؛ تغذیه‌ی LoRa و RC522 فقط ۳.۳ ولت است.');
  if (!out.length) out.push('پیش از اتصال، تغذیه را خاموش کن و پس از سیم‌کشی با مولتی‌متر ولتاژ ریل‌ها را بسنج.');
  return out;
}

const IOT_ESC = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ارقام فارسی برای شمارنده‌ها و بج‌های صفحه‌ی پروژه
const IOT_FA = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

// جدول سیم‌کشی: از کجا به کجا، با رنگ سیم
function iotWireTable(p) {
  return `<div class="iot-wt"><table class="tbl">
    <thead><tr><th>از</th><th>پایه</th><th>به</th><th>پایه</th><th>رنگ</th></tr></thead>
    <tbody>${p.wires.map(w => `<tr>
      <td>${IOT_ESC(w.from)}</td><td><code>${IOT_ESC(w.fromPin || w.pin)}</code></td>
      <td>${IOT_ESC(w.to)}</td><td><code>${IOT_ESC(w.toPin || w.pin)}</code></td>
      <td><span class="iot-dot" style="background:${w.color}"></span></td></tr>`).join('')}</tbody></table></div>`;
}

// کپی پشتیبان برای مرورگرهایی که Clipboard API ندارند (یا در نشانی غیرامن کار نمی‌کند)
function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch { return false; }
}

// ---------- صفحه‌ی فهرست پروژه‌ها ----------
async function iotPage() {
  // گروه‌بندی بردها: چند برد در یک گروه تا فیلتر کوتاه و کارا بماند
  const boardGroup = b => {
    const v = String(b || '');
    if (/رزبری|Raspberry/i.test(v)) return 'رزبری پای';
    if (/ESP32|ESP8266|NodeMCU/i.test(v)) return 'ESP32 / ESP8266';
    return 'سایر';
  };
  const lvls = ['همه', ...new Set(IOT_PROJECTS.map(p => p.level))];
  const boards = ['همه', ...new Set(IOT_PROJECTS.map(p => boardGroup(p.board)))];
  let q = '', lv = 'همه', bd = 'همه';

  // نرمال‌سازی متن فارسی برای جست‌وجو: ی/ک عربی و نیم‌فاصله یکسان می‌شوند
  const norm = t => String(t || '')
    .replace(/[\u064A\u0649]/g, 'ی').replace(/\u0643/g, 'ک')
    .replace(/[\u200c\u200f\u200e]/g, '').replace(/[\u064B-\u0652]/g, '')
    .toLowerCase().trim();
  const hay = IOT_PROJECTS.map(p => norm([p.t, p.desc, p.board, p.level, p.modules.join(' ')].join(' ')));

  const render = () => {
    const nq = norm(q);
    const list = IOT_PROJECTS.filter((p, i) =>
      (lv === 'همه' || p.level === lv) &&
      (bd === 'همه' || boardGroup(p.board) === bd) &&
      (!nq || hay[i].includes(nq))
    );
    app.innerHTML = `<h1>🔌 پروژه‌های اینترنت اشیا (IoT)</h1>
      <p class="lead">${IOT_PROJECTS.length} پروژه‌ی کامل: نقشه‌ی اتصال، فهرست ماژول‌ها، سورس کد آماده، مراحل ساخت و <b>انیمیشن ۵ فریمی</b> برای هر پروژه. هر پروژه روی آردوینو/ESP32 یا رزبری پای قابل ساخت است.</p>
      <div class="iot-search">
        <input type="search" class="iot-q" data-iot-q placeholder="جست‌وجو در پروژه‌ها: مثلاً «رله»، «دما»، «رزبری»…" value="${IOT_ESC(q)}" aria-label="جست‌وجوی پروژه‌ها">
        <span class="iot-count" data-iot-count>${IOT_FA(list.length)} از ${IOT_FA(IOT_PROJECTS.length)}</span>
      </div>
      <div class="iot-filter" role="group" aria-label="فیلتر سطح">${lvls.map(l => `<button class="iot-chip${l === lv ? ' cur' : ''}" data-lvl="${IOT_ESC(l)}">${IOT_ESC(l)}</button>`).join('')}</div>
      <div class="iot-filter" role="group" aria-label="فیلتر برد">${boards.map(b => `<button class="iot-chip${b === bd ? ' cur' : ''}" data-bd="${IOT_ESC(b)}">${IOT_ESC(b)}</button>`).join('')}</div>
      <div class="iot-grid">${list.map(p => `
        <a class="iot-card" href="#/iot/${p.id}">
          <span class="iot-ic">${p.icon}</span>
          <b>${IOT_ESC(p.t)}</b>
          <span class="iot-meta">${IOT_ESC(p.board)} · ${IOT_ESC(p.time)} · ${IOT_ESC(p.level)}</span>
          <span class="iot-desc">${IOT_ESC(p.desc)}</span>
          <span class="iot-tags">${p.modules.slice(0, 3).map(m => `<i>${IOT_ESC(m)}</i>`).join('')}</span>
        </a>`).join('')}</div>
      ${list.length ? '' : `<div class="empty">پروژه‌ای با این فیلترها پیدا نشد. <button class="iot-chip" data-iot-reset>پاک‌کردن فیلترها</button></div>`}
      <p class="iot-note">پیش از کار با برق ۲۲۰ ولت (رله، SSR، ACS712) حتماً درس‌های ایمنی را بخوان.</p>`;
    app.querySelectorAll('[data-lvl]').forEach(b => b.addEventListener('click', () => { lv = b.dataset.lvl; render(); }));
    app.querySelectorAll('[data-bd]').forEach(b => b.addEventListener('click', () => { bd = b.dataset.bd; render(); }));
    const inp = app.querySelector('[data-iot-q]');
    if (inp) {
      inp.addEventListener('input', () => {
        q = inp.value;
        // بدون رندر کامل: فقط گرید و شمارنده را به‌روز کن تا فوکوس و متن تایپ‌شده نپرد
        const nq = norm(q);
        const l = IOT_PROJECTS.filter((p, i) =>
          (lv === 'همه' || p.level === lv) && (bd === 'همه' || boardGroup(p.board) === bd) && (!nq || hay[i].includes(nq)));
        const grid = app.querySelector('.iot-grid');
        if (grid) grid.innerHTML = l.map(p => `
        <a class="iot-card" href="#/iot/${p.id}">
          <span class="iot-ic">${p.icon}</span>
          <b>${IOT_ESC(p.t)}</b>
          <span class="iot-meta">${IOT_ESC(p.board)} · ${IOT_ESC(p.time)} · ${IOT_ESC(p.level)}</span>
          <span class="iot-desc">${IOT_ESC(p.desc)}</span>
          <span class="iot-tags">${p.modules.slice(0, 3).map(m => `<i>${IOT_ESC(m)}</i>`).join('')}</span>
        </a>`).join('');
        const c = app.querySelector('[data-iot-count]');
        if (c) c.textContent = IOT_FA(l.length) + ' از ' + IOT_FA(IOT_PROJECTS.length);
        const empty = app.querySelector('.iot-empty-slot');
        if (!l.length && !empty) {
          const d = document.createElement('div');
          d.className = 'empty iot-empty-slot';
          d.innerHTML = 'پروژه‌ای با این فیلترها پیدا نشد. <button class="iot-chip" data-iot-reset>پاک‌کردن فیلترها</button>';
          grid.parentNode.insertBefore(d, grid.nextSibling);
          d.querySelector('[data-iot-reset]').addEventListener('click', () => { q = ''; lv = 'همه'; bd = 'همه'; render(); const qi = app.querySelector('[data-iot-q]'); if (qi) qi.value = ''; });
        } else if (l.length && empty) empty.remove();
      });
    }
    const rst = app.querySelector('[data-iot-reset]');
    if (rst) rst.addEventListener('click', () => { q = ''; lv = 'همه'; bd = 'همه'; render(); const qi = app.querySelector('[data-iot-q]'); if (qi) qi.value = ''; });
  };
  render();
}

// ---------- صفحه‌ی یک پروژه ----------
async function iotProjectPage(id) {
  const p = IOT_PROJECTS.find(x => x.id === id);
  if (!p) {
    app.innerHTML = '<h1>پروژه پیدا نشد</h1><div class="empty">این پروژه وجود ندارد. <a href="#/iot">فهرست پروژه‌ها</a></div>';
    return;
  }
  const idx = IOT_PROJECTS.indexOf(p);
  const prev = IOT_PROJECTS[idx - 1], next = IOT_PROJECTS[idx + 1];
  app.innerHTML = `<div class="iot-head">
      <a class="iot-back" href="#/iot">→ همه‌ی پروژه‌ها</a>
      <h1>${p.icon} ${IOT_ESC(p.t)}</h1>
      <p class="lead">${IOT_ESC(p.desc)}</p>
      <div class="iot-badges">
        <span>${IOT_ESC(p.board)}</span><span>⏱ ${IOT_ESC(p.time)}</span><span>${IOT_ESC(p.level)}</span>
        <span>${IOT_FA(p.steps.length)} گام</span><span>${IOT_FA(p.modules.length)} ماژول</span><span>${IOT_FA(p.wires.length)} سیم</span>
      </div>
      <div class="iot-acts">
        <button class="iot-chip" data-jump="scene">🎬 انیمیشن</button>
        <button class="iot-chip" data-jump="wire">🔗 نقشه‌ی اتصال</button>
        <button class="iot-chip" data-jump="code">💻 سورس کد</button>
        <button class="iot-chip" data-copy-top>کپی کد</button>
        <a class="iot-chip" href="#/iot">فهرست پروژه‌ها</a>
      </div>
    </div>
    <h2>🧩 ماژول‌های به‌کاررفته</h2>
    <ul class="iot-mods">${p.modules.map(m => `<li>${IOT_ESC(m)}</li>`).join('')}</ul>
    <h2>🔗 نقشه‌ی اتصال</h2>
    <div class="iot-wire">${iotWireSVG(p)}</div>
    ${iotWireLegend()}
    ${iotWireTable(p)}
    <div class="iot-safety"><b>⚠️ نکته‌ی ایمنی</b><ul>${iotSafety(p).map(x => `<li>${IOT_ESC(x)}</li>`).join('')}</ul></div>
    <h2>🛠 مراحل ساخت</h2>
    <div class="iot-steps">${p.steps.map(s => `<div class="iot-st"><b>${IOT_ESC(s.t)}</b><p>${IOT_ESC(s.d)}</p></div>`).join('')}</div>
    ${p.scene ? `<h2>🎬 انیمیشن مرحله‌به‌مرحله</h2>
    <div class="iot-scene" data-iot-scene="${IOT_ESC(p.scene)}"></div>
    <div class="iot-scnav"><span class="iot-scdots" data-sc-dots></span><button class="iot-scbtn" data-sc-prev>→ گام قبل</button><button class="iot-scbtn accent" data-sc-next>گام بعد ←</button></div>` : ''}
    <h2>💻 سورس کد</h2>
    <div class="iot-code"><button class="iot-copy" data-copy>کپی کد</button><pre><code>${IOT_ESC(p.code)}</code></pre></div>
    <div class="iot-nav">
      ${prev ? `<a href="#/iot/${prev.id}">← ${IOT_ESC(prev.t)}</a>` : '<span></span>'}
      ${next ? `<a href="#/iot/${next.id}">${IOT_ESC(next.t)} →</a>` : '<span></span>'}
    </div>`;
  // پرش سریع به بخش‌های صفحه (اسکرول نرم) — بدون تغییر مسیر
  app.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => {
    const map = { scene: '.iot-scene', wire: '.iot-wire', code: '.iot-code' };
    const el = app.querySelector(map[b.dataset.jump]);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  const btnTop = app.querySelector('[data-copy-top]');
  if (btnTop) btnTop.addEventListener('click', () => {
    const main = app.querySelector('[data-copy]');
    if (main) main.click();
    btnTop.textContent = 'کپی شد ✓';
    setTimeout(() => { btnTop.textContent = 'کپی کد'; }, 1500);
  });
  const btn = app.querySelector('[data-copy]');
  if (btn) btn.addEventListener('click', () => {
    const done = ok => {
      btn.textContent = ok ? 'کپی شد ✓' : 'کپی نشد';
      setTimeout(() => { btn.textContent = 'کپی کد'; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(p.code).then(() => done(true)).catch(() => done(fallbackCopy(p.code)));
    } else done(fallbackCopy(p.code));
  });
  iotMountScene(p);
}

// نشاندن انیمیشن ۵ فریمی پروژه و هم‌زمان‌کردن آن با مراحل ساخت
function iotMountScene(p) {
  const host = app.querySelector('.iot-scene');
  if (!host || !p.scene) return;
  const key = p.scene;
  const total = p.steps.length;
  const dots = app.querySelector('[data-sc-dots]');
  const bPrev = app.querySelector('[data-sc-prev]');
  const bNext = app.querySelector('[data-sc-next]');
  let i = 0;
  const sync = () => {
    const svg = host.querySelector('.fltscene');
    if (svg && typeof fltStepScene === 'function') fltStepScene(svg, key, i);
    if (svg && typeof fltStepBar === 'function') fltStepBar(svg, i, total);
    app.querySelectorAll('.iot-st').forEach((el, j) => el.classList.toggle('on', j === i));
    if (dots) dots.textContent = '●'.repeat(i + 1) + '○'.repeat(Math.max(0, total - i - 1));
    if (bPrev) bPrev.disabled = i === 0;
    if (bNext) bNext.disabled = i === total - 1;
  };
  const put = () => {
    if (typeof SCENES === 'undefined' || typeof fltMount !== 'function') return;
    if (!SCENES[key]) {
      // صحنه‌ها تنبل‌اند: فایل همین صحنه را بگیر و دوباره نشاندن را امتحان کن
      if (typeof loadSceneFile === 'function' && typeof SCENE_FILE === 'object' && SCENE_FILE[key]) {
        loadSceneFile(SCENE_FILE[key]).then(put).catch(() => {});
      }
      return;
    }
    fltMount(host, { meter: key, id: 'f-iot-' + key });
    sync();
  };
  put();
  if (bPrev) bPrev.addEventListener('click', () => { if (i > 0) { i--; sync(); } });
  if (bNext) bNext.addEventListener('click', () => { if (i < total - 1) { i++; sync(); } });
  app.querySelectorAll('.iot-st').forEach((el, j) => el.addEventListener('click', () => { i = j; sync(); }));
  // کلیدهای ← → برای جابه‌جایی گام‌ها (وقتی روی ناحیه‌ی انیمیشن یا دکمه‌ها هستیم)
  if (!host.dataset.keybound) {
    host.dataset.keybound = '1';
    const onKey = e => {
      if (!document.body.contains(host)) { document.removeEventListener('keydown', onKey); return; }
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      // در چیدمان راست‌به‌چپ: → «گام بعد» و ← «گام قبل» (هم‌جهت با دکمه‌های صفحه)
      if (e.key === 'ArrowRight') { if (i < total - 1) { i++; sync(); e.preventDefault(); } }
      else if (e.key === 'ArrowLeft') { if (i > 0) { i--; sync(); e.preventDefault(); } }
    };
    document.addEventListener('keydown', onKey);
  }
  sync();
}

// پشتیبانی از مسیر: #/iot و #/iot/<id>
async function iotRouter(arg) {
  if (arg) return iotProjectPage(arg);
  return iotPage();
}
