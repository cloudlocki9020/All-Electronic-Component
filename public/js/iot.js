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
  // ایندکس پایه‌های ماژول: پیش‌تر برای هر سیم یک filter روی کل فهرست می‌رفت (O(n²))
  // و کلید «ماژول|پایه#شماره» دو جا از نو ساخته می‌شد؛ حالا یک بار.
  const pinIndex = new Map();
  p.wires.forEach((w, i) => { const a = pinIndex.get(w.to) || []; a.push(i); pinIndex.set(w.to, a); });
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
  // کلید یکتای هر سیم در نقشه: ماژول|پایه#شماره‌ی همین سیم در میان سیم‌های آن ماژول
  const mKey = new Array(p.wires.length);
  mods.forEach(m => {
    const ws = (pinIndex.get(m) || []).map(i => p.wires[i]);
    const h = modBox[m].h;
    // حداقل ۱۲ واحد فاصله تا پلاک برچسب‌ها روی هم نیفتند
    const step = ws.length > 1 ? Math.min(14, Math.max(12, (h - 18) / (ws.length - 1))) : 0;
    // کلید یکتای پایه: اگر یک ماژول دو سیم با نام پایه‌ی یکسان داشته باشد (مثلاً دو GND)
    // باید دو نقطه‌ی جدا بگیرند وگرنه برچسب‌هایشان روی هم می‌افتند
    ws.forEach((w, k) => {
      const key = m + '|' + w.toPin + '#' + k;
      mPins[key] = { x: modBox[m].x + MW, y: modBox[m].y + h / 2 + (k - (ws.length - 1) / 2) * step };
      mKey[pinIndex.get(m)[k]] = key;
    });
  });

  // راهروی هر سیم: یک ستون عمودی جدا در فضای بین ماژول و برد
  const corridorL = 14 + MW + 40, corridorR = bBox.x - 22;
  const lanes = Math.max(1, p.wires.length);
  const laneX = i => corridorL + ((i + 0.5) * (corridorR - corridorL)) / lanes;

  // رنگ سیم را از خود داده می‌گیریم ولی برای خط‌های مشابه، رنگ متن روشن‌تر می‌شود
  const paths = p.wires.map((w, i) => {
    const a = bPins[i], b = mPins[mKey[i]];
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
    const wpl = Math.max(15, t.length * 4.6 + 7);   // طول رشته‌ی نهایی (با موجودیت‌های &lt;) تا پلاک کوچک نشود
    const px = a.x + 4;                // پلاک از لبه‌ی چپ جعبه به داخل (سمت راست) می‌رود
    return `<g><rect x="${px.toFixed(1)}" y="${(a.y - 5.4).toFixed(1)}" width="${wpl.toFixed(1)}" height="10.8" rx="3" fill="#0b111c" opacity=".55"/>
      <text x="${a.x + 7}" y="${a.y + 2.6}" text-anchor="start" font-size="7" font-weight="700" fill="#c7d8f5" direction="ltr" style="unicode-bidi:isolate">${t}</text></g>`;
  }).join('');

  // برچسب نام پایه‌ی ماژول: بیرون جعبه، سمت راست نقطه‌ی اتصال (روی پلاک تیره تا روی سیم نیفتد)
  const mLabels = p.wires.map((w, i) => {
    const b = mPins[mKey[i]];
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
    if (/آردوینو|Arduino|UNO|Mega/i.test(v)) return 'آردوینو';
    if (/ESP32|ESP8266|NodeMCU/i.test(v)) return 'ESP32 / ESP8266';
    return 'سایر';
  };
  const lvls = ['همه', ...new Set(IOT_PROJECTS.map(p => p.level))];
  const boards = ['همه', ...new Set(IOT_PROJECTS.map(p => boardGroup(p.board)))];
  const boardCount = g => IOT_PROJECTS.filter(p => boardGroup(p.board) === g).length;
  // فیلترها از آدرس خوانده می‌شوند: #/iot?b=آردوینو&l=مبتدی&q=رله — با بازگشت یا اشتراک‌گذاری لینک می‌مانند
  const hashQuery = (() => {
    const raw = String((location.hash || '') + (location.search || ''));
    const i = raw.indexOf('?');
    if (i < 0) return {};
    const out = {};
    raw.slice(i + 1).split('&').forEach(kv => {
      const j = kv.indexOf('=');
      const k = j < 0 ? kv : kv.slice(0, j), v = j < 0 ? '' : kv.slice(j + 1);
      if (k) { try { out[decodeURIComponent(k)] = decodeURIComponent(v); } catch (e) { out[k] = v; } }
    });
    return out;
  })();
  // تگ‌های موضوعی: از ماژول مشترک public/js/iot-tags.js می‌آید (همین منبع در سئوی صفحه‌ی پروژه هم به کار می‌رود)
  const tagOf = p => (typeof IOT_TAGS !== 'undefined' && IOT_TAGS.iotTags) ? IOT_TAGS.iotTags(p) : [];
  const allTags = (typeof IOT_TAGS !== 'undefined' && IOT_TAGS.iotTagCounts) ? IOT_TAGS.iotTagCounts(IOT_PROJECTS) : {};
  const tagNames = ['همه', ...Object.keys(allTags).sort((a, b) => allTags[b] - allTags[a] || a.localeCompare(b, 'fa'))];
  let q = hashQuery.q || '', lv = lvls.indexOf(hashQuery.l) >= 0 ? hashQuery.l : 'همه', bd = boards.indexOf(hashQuery.b) >= 0 ? hashQuery.b : 'همه',
    tg = tagNames.indexOf(hashQuery.t) >= 0 ? hashQuery.t : 'همه';
  const syncHash = () => {
    const parts = [];
    if (bd !== 'همه') parts.push('b=' + encodeURIComponent(bd));
    if (lv !== 'همه') parts.push('l=' + encodeURIComponent(lv));
    if (tg !== 'همه') parts.push('t=' + encodeURIComponent(tg));
    if (q.trim()) parts.push('q=' + encodeURIComponent(q.trim()));
    try { history.replaceState(null, '', '#/iot' + (parts.length ? '?' + parts.join('&') : '')); } catch (e) { /* بی‌اثر */ }
  };

  // نرمال‌سازی متن فارسی برای جست‌وجو: ی/ک عربی و نیم‌فاصله یکسان می‌شوند
  const norm = t => String(t || '')
    .replace(/[\u064A\u0649]/g, 'ی').replace(/\u0643/g, 'ک')
    .replace(/[\u200c\u200f\u200e]/g, '').replace(/[\u064B-\u0652]/g, '')
    .toLowerCase().trim();
  const hay = IOT_PROJECTS.map(p => norm([p.t, p.desc, p.board, p.level, p.modules.join(' ')].join(' ')));
  // تگ هر پروژه یک بار حساب می‌شود (پیش‌تر در هر فیلتر و هر حرف تایپ‌شده از نو ساخته می‌شد)
  const tagsOf = IOT_PROJECTS.map(p => tagOf(p));
  let qn = norm(q);
  const setQ = v => { q = v; qn = norm(q); };

  const matches = (p, i) =>
    (lv === 'همه' || p.level === lv) &&
    (bd === 'همه' || boardGroup(p.board) === bd) &&
    (tg === 'همه' || tagsOf[i].includes(tg)) &&
    (!qn || hay[i].includes(qn));
  const render = () => {
    const list = IOT_PROJECTS.filter(matches);
    app.innerHTML = `<h1>🔌 پروژه‌های اینترنت اشیا (IoT)</h1>
      <p class="lead">${IOT_PROJECTS.length} پروژه‌ی کامل: نقشه‌ی اتصال، فهرست ماژول‌ها، سورس کد آماده، مراحل ساخت و <b>انیمیشن ۵ فریمی</b> برای هر پروژه. هر پروژه روی آردوینو/ESP32 یا رزبری پای قابل ساخت است.</p>
      <div class="iot-search">
        <input type="search" class="iot-q" data-iot-q placeholder="جست‌وجو در پروژه‌ها: مثلاً «رله»، «دما»، «رزبری»…" value="${IOT_ESC(q)}" aria-label="جست‌وجوی پروژه‌ها">
        <span class="iot-count" data-iot-count role="status" aria-live="polite">${IOT_FA(list.length)} از ${IOT_FA(IOT_PROJECTS.length)}</span>
      </div>
      <div class="iot-filter" role="group" aria-label="فیلتر سطح">${lvls.map(l => `<button class="iot-chip${l === lv ? ' cur' : ''}" data-lvl="${IOT_ESC(l)}" aria-pressed="${l === lv}">${IOT_ESC(l)}</button>`).join('')}</div>
      <div class="iot-filter" role="group" aria-label="فیلتر برد">${boards.map(b => `<button class="iot-chip${b === bd ? ' cur' : ''}" data-bd="${IOT_ESC(b)}" aria-pressed="${b === bd}">${IOT_ESC(b)}${b === 'همه' ? '' : ' (' + IOT_FA(boardCount(b)) + ')'}</button>`).join('')}</div>
      <div class="iot-filter iot-tagfilter" role="group" aria-label="فیلتر موضوع">${tagNames.map(t => `<button class="iot-chip${t === tg ? ' cur' : ''}" data-tg="${IOT_ESC(t)}" aria-pressed="${t === tg}">${IOT_ESC(t)}${t === 'همه' ? '' : ' (' + IOT_FA(allTags[t]) + ')'}</button>`).join('')}</div>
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
    app.querySelectorAll('[data-lvl]').forEach(b => b.addEventListener('click', () => { lv = b.dataset.lvl; syncHash(); render(); }));
    app.querySelectorAll('[data-bd]').forEach(b => b.addEventListener('click', () => { bd = b.dataset.bd; syncHash(); render(); }));
    app.querySelectorAll('[data-tg]').forEach(b => b.addEventListener('click', () => { tg = b.dataset.tg; syncHash(); render(); }));
    const inp = app.querySelector('[data-iot-q]');
    if (inp) {
      inp.addEventListener('input', () => {
        setQ(inp.value); syncHash();
        // بدون رندر کامل: فقط گرید و شمارنده را به‌روز کن تا فوکوس و متن تایپ‌شده نپرد
        const l = IOT_PROJECTS.filter(matches);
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
          d.setAttribute('role', 'status');
          d.setAttribute('aria-live', 'polite');
          d.innerHTML = 'پروژه‌ای با این فیلترها پیدا نشد. <button class="iot-chip" data-iot-reset>پاک‌کردن فیلترها</button>';
          grid.parentNode.insertBefore(d, grid.nextSibling);
          d.querySelector('[data-iot-reset]').addEventListener('click', () => { setQ(''); lv = 'همه'; bd = 'همه'; tg = 'همه'; syncHash(); render(); const qi = app.querySelector('[data-iot-q]'); if (qi) qi.value = ''; });
        } else if (l.length && empty) empty.remove();
      });
    }
    const rst = app.querySelector('[data-iot-reset]');
    if (rst) rst.addEventListener('click', () => { setQ(''); lv = 'همه'; bd = 'همه'; tg = 'همه'; syncHash(); render(); const qi = app.querySelector('[data-iot-q]'); if (qi) qi.value = ''; });
  };
  render();
}

// ---------- صفحه‌ی یک پروژه ----------
// کش نقشه‌ی SVG: ساخت نقشه برای پروژه‌های ۱۳ سیمه هم ارزان نیست و با هر بار رفت‌وبرگشت
// بین پروژه‌ها از نو ساخته می‌شد؛ حالا یک بار در هر نشست.
const iotSvgCache = new Map();
const iotSvgOf = p => {
  let v = iotSvgCache.get(p.id);
  if (v == null) {
    v = iotWireSVG(p);
    if (iotSvgCache.size > 40) iotSvgCache.delete(iotSvgCache.keys().next().value);
    iotSvgCache.set(p.id, v);
  }
  return v;
};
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
      ${(() => { const tg = (typeof IOT_TAGS !== 'undefined' && IOT_TAGS.iotTags) ? IOT_TAGS.iotTags(p) : []; return tg.length ? `<div class="iot-filter iot-tagrow" role="group" aria-label="موضوع‌های این پروژه">${tg.map(t => `<button type="button" class="iot-chip" data-gotag="${IOT_ESC(t)}">${IOT_ESC(t)}</button>`).join('')}</div>` : ''; })()}
      <div class="iot-acts">
        <button class="iot-chip" data-jump="scene" aria-controls="iot-sec-scene">🎬 انیمیشن</button>
        <button class="iot-chip" data-jump="wire" aria-controls="iot-sec-wire">🔗 نقشه‌ی اتصال</button>
        <button class="iot-chip" data-jump="code" aria-controls="iot-sec-code">💻 سورس کد</button>
        <button class="iot-chip" data-copy-top>کپی کد</button>
        <a class="iot-chip" href="#/iot">فهرست پروژه‌ها</a>
      </div>
    </div>
    <h2>🧩 ماژول‌های به‌کاررفته</h2>
    <ul class="iot-mods">${p.modules.map(m => `<li>${IOT_ESC(m)}</li>`).join('')}</ul>
    <h2>🔗 نقشه‌ی اتصال</h2>
    <div class="iot-wire" id="iot-sec-wire">${iotSvgOf(p)}</div>
    ${iotWireLegend()}
    ${iotWireTable(p)}
    <div class="iot-safety"><b>⚠️ نکته‌ی ایمنی</b><ul>${iotSafety(p).map(x => `<li>${IOT_ESC(x)}</li>`).join('')}</ul></div>
    <h2>🛠 مراحل ساخت</h2>
    <div class="iot-steps">${p.steps.map(s => `<div class="iot-st" data-iot-st><b>${IOT_ESC(s.t)}</b><p>${IOT_ESC(s.d)}</p></div>`).join('')}</div>
    ${p.scene ? `<h2>🎬 انیمیشن مرحله‌به‌مرحله</h2>
    <div class="iot-scene" id="iot-sec-scene" role="group" aria-label="انیمیشن مرحله‌به‌مرحله‌ی ساخت" data-iot-scene="${IOT_ESC(p.scene)}"></div>
    <div class="iot-scnav" role="group" aria-label="گام‌های انیمیشن"><span class="iot-scdots" data-sc-dots aria-hidden="true"></span><button class="iot-scbtn" data-sc-prev>→ گام قبل</button><button class="iot-scbtn accent" data-sc-next>گام بعد ←</button></div>` : ''}
    <h2>💻 سورس کد</h2>
    <div class="iot-code" id="iot-sec-code" role="region" aria-label="سورس کد پروژه"><button class="iot-copy" data-copy>کپی کد</button><pre><code>${IOT_ESC(p.code)}</code></pre></div>
    <div class="iot-nav">
      ${prev ? `<a href="#/iot/${prev.id}">← ${IOT_ESC(prev.t)}</a>` : '<span></span>'}
      ${next ? `<a href="#/iot/${next.id}">${IOT_ESC(next.t)} →</a>` : '<span></span>'}
    </div>`;
  // تگ‌های موضوعی بالای صفحه: کلیک روی هر تگ = رفتن به فهرست با همان فیلتر (#/iot?t=…)
  app.querySelectorAll('[data-gotag]').forEach(b => b.addEventListener('click', () => {
    location.hash = '#/iot?t=' + encodeURIComponent(b.dataset.gotag);
  }));
  // پرش سریع به بخش‌های صفحه (اسکرول نرم) — بدون تغییر مسیر
  app.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => {
    const map = { scene: '.iot-scene', wire: '.iot-wire', code: '.iot-code' };
    const el = app.querySelector(map[b.dataset.jump]);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // فوکوس روی مقصد تا صفحه‌خوان و کلید Tab از همان‌جا ادامه دهند
    if (el) { try { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } catch (e) { /* بی‌اثر */ } }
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
    app.querySelectorAll('.iot-st').forEach((el, j) => {
      el.classList.toggle('on', j === i);
      // وضعیت گام فعال برای صفحه‌خوان‌ها (بدون تغییر ظاهر)
      if (j === i) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
    });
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
// ماژول برچسب‌های موضوعی (public/js/iot-tags.js) پیش از iot.js با تگ <script> آمده؛
// اگر دیر رسیده باشد یا خطا داده باشد، همین‌جا یک بار دیگر با loadScriptOnce می‌آوریم
async function iotEnsureTags() {
  if (typeof IOT_TAGS !== 'undefined' && IOT_TAGS && IOT_TAGS.iotTags) return;
  if (typeof loadScriptOnce === 'function') { try { await loadScriptOnce('iot-tags', (typeof scriptUrl === 'function' ? scriptUrl('js/iot-tags.js') : '/js/iot-tags.js')); } catch (e) { /* بی‌اثر */ } }
}
async function iotRouter(arg) {
  await iotEnsureTags();
  if (arg) return iotProjectPage(arg);
  return iotPage();
}

// ---------- پروژه‌های تازه‌ی اینترنت اشیا (ساخته‌شده با scripts/build-iot-projects.js) ----------
// IOT_EXTRA_BEGIN
IOT_PROJECTS.push(
  {
    id: 'esp32-bme680-env',
    t: 'ایستگاه کیفیت هوای داخلی با BME680',
    icon: '🌫️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotbme680',
    desc: 'سنسور BME680 دما، رطوبت، فشار و مقاومت گاز را می‌خواند و شاخص کیفیت هوای داخل اتاق را روی OLED نشان می‌دهد. اگر هوا سنگین شد، LED هشدار روشن می‌شود و مقدارها روی MQTT می‌روند.',
    modules: ['ESP32 DevKit V1', 'BME680 Temperature Humidity Pressure Gas Sensor', 'OLED SSD1306 0.96" I2C', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BME680', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'BME680', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'BME680', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'BME680', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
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
    icon: '☀️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotveml',
    desc: 'سنسور VEML7700 شدت نور را بر حسب لوکس می‌سنجد؛ ESP32 آن را روی OLED نشان می‌دهد و اگر نور اتاق کم شد، رله‌ی لامپ کمکی را روشن می‌کند. مناسب کنترل روشنایی خودکار.',
    modules: ['ESP32 DevKit V1', 'VEML7700 Ambient Light Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VEML7700', toPin: 'VIN', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'VEML7700', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VEML7700', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VEML7700', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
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
    icon: '🫁',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotsgp30',
    desc: 'سنسور SGP30 غلظت ترکیبات آلی فرار (VOC) و دی‌اکسید کربن معادل (eCO₂) را می‌سنجد. برد هر ثانیه می‌خواند، نمودار میله‌ای کوچک روی OLED می‌کشد و در تهویه‌ی بد پیام هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'SGP30 Air Quality Sensor', 'OLED SSD1306 0.96" I2C', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SGP30', toPin: 'VIN', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SGP30', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'SGP30', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'SGP30', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'R1 220', toPin: '1', color: '#ffd23f' },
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
    icon: '🌾',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotsc07',
    desc: 'ماژول SC07 رطوبت خاک را به‌صورت دیجیتال (سطح بالا/پایین) می‌دهد و تنظیم‌کننده‌ی پیچی دارد. برد در خاک خشک پمپ یا شیر را روشن می‌کند و روی OLED درصد رطوبت را نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'SC07 Soil Moisture Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SC07', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SC07', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SC07', toPin: 'DO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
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
    icon: '💧',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotttds',
    desc: 'سنسور TDS مقدار مواد محلول در آب را بر حسب ppm می‌سنجد. برد با جبران دما (از سنسور دما) عدد را تصحیح می‌کند، روی OLED نشان می‌دهد و اگر آب شور شد هشدار می‌دهد. برای تصفیه‌خانه و آکواریوم.',
    modules: ['ESP32 DevKit V1', 'TDS Water Quality Sensor', 'DS18B20 Temperature Sensor', 'مقاومت ۴٫۷ کیلو‌اهم', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'TDS', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'TDS', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'TDS', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'DS18B20', toPin: 'VDD', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DS18B20', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: '#ffd23f' },
      { from: 'DS18B20', fromPin: 'DQ', to: 'R1 4.7k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 4.7k', fromPin: '2', to: 'ESP32', toPin: '3V3', color: '#e04a4a' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🧪',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotph',
    desc: 'ماژول PH-4502C ولتاژ متناسب با pH آب می‌دهد. برد با دو نقطه‌ی کالیبراسیون (محلول ۴ و ۷) خط را می‌سازد و pH را روی OLED نشان می‌دهد؛ برای آکواریوم و هیدروپونیک.',
    modules: ['ESP32 DevKit V1', 'PH-4502C pH Sensor Module', 'پروب pH', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'PH4502C', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PH4502C', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'PH4502C', toPin: 'PO', color: '#ffd23f' },
      { from: 'PH4502C', fromPin: 'BNC', to: 'PROBE', toPin: 'SIG', color: '#5b8cff' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔊',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotsound',
    desc: 'ماژول میکروفن MAX9814 صدای اتاق را تقویت می‌کند و ESP32 پیک صدا را با ADC می‌خواند و به دسی‌بل تقریبی تبدیل می‌کند. بالای حد، LED قرمز روشن می‌شود و زمان‌های شلوغ ثبت می‌شود.',
    modules: ['ESP32 DevKit V1', 'MAX9814 Microphone Amplifier', 'OLED SSD1306 0.96" I2C', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MAX9814', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MAX9814', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'MAX9814', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: '#ffd23f' },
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
    icon: '📏',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iottof',
    desc: 'سنسور VL53L1X فاصله را با نور مادون قرمز و تا ۴ متر می‌سنجد. برد فاصله را روی OLED نشان می‌دهد، رله را در فاصله‌ی نزدیک فعال می‌کند و می‌تواند به‌عنوان سطح‌سنج یا حضورسنج استفاده شود.',
    modules: ['ESP32 DevKit V1', 'VL53L1X Time of Flight Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VL53L1X', toPin: 'VIN', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'VL53L1X', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VL53L1X', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VL53L1X', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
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
    icon: '🛰️',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۷۵ دقیقه',
    scene: 'iotgps',
    desc: 'ماژول NEO-6M موقعیت، سرعت و زمان را از ماهواره می‌گیرد. ESP32 نقطه‌ها را روی کارت SD به‌صورت CSV ذخیره می‌کند و روی OLED مختصات و سرعت را نشان می‌دهد. برای ردیابی خودرو یا دوچرخه.',
    modules: ['ESP32 DevKit V1', 'NEO-6M GPS Module', 'کارت microSD 8GB', 'ماژول کارت SD (SPI)', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'GPS', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'GPS', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'GPS', toPin: 'RX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'GPS', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'SD', toPin: 'MOSI', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'SD', toPin: 'MISO', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'SD', toPin: 'CS', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'SD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SD', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' }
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
    icon: '⏰',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotrtc',
    desc: 'ماژول DS3231 ساعت را حتی وقتی برق قطع است با باتری سکه‌ای نگه می‌دارد. برد ساعت و دما را می‌خواند، روی نمایشگر چهار رقمی TM1637 نشان می‌دهد و از اینترنت هم هم‌زمان می‌کند.',
    modules: ['ESP32 DevKit V1', 'DS3231 RTC Module', 'باتری CR2032', 'نمایشگر 7-Segment TM1637', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS3231', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'TM1637', toPin: 'CLK', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO15', to: 'TM1637', toPin: 'DIO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'TM1637', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'TM1637', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' }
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
    icon: '🖼️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'ioteink',
    desc: 'نمایشگر E-Ink بدون برق تصویر را نگه می‌دارد و فقط هنگام تازه‌کردن برق می‌خواهد. برد هر ۵ دقیقه دما و رطوبت را از DHT22 می‌خواند و روی تابلوی ۲.۹ اینچی می‌کشد.',
    modules: ['ESP32 DevKit V1', 'نمایشگر E-Ink 2.9 اینچ SPI', 'DHT22 Temperature Humidity Sensor', 'مقاومت ۱۰ کیلو‌اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'EPD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'EPD', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'EPD', toPin: 'DIN', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'EPD', toPin: 'CLK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'EPD', toPin: 'CS', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'EPD', toPin: 'DC', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'EPD', toPin: 'RST', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'EPD', toPin: 'BUSY', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: '3V3', color: '#e04a4a' }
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
    icon: '⚡',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۷۵ دقیقه',
    scene: 'iotpzem',
    desc: 'ماژول PZEM-004T ولتاژ، جریان، توان، ضریب توان و انرژی مصرفی را از خط ۲۲۰ ولت می‌خواند. برد داده را روی OLED و در سرور می‌فرستد و اگر توان از حد گذشت رله را قطع می‌کند.',
    modules: ['ESP32 DevKit V1', 'PZEM-004T v3.0 Energy Meter', 'ترانس جریان CT 100A', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'PZEM', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PZEM', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PZEM', toPin: 'RX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PZEM', toPin: 'TX', color: '#ffd23f' },
      { from: 'PZEM', fromPin: 'L', to: 'LOAD', toPin: 'L', color: '#f4a259' },
      { from: 'PZEM', fromPin: 'N', to: 'LOAD', toPin: 'N', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🚰',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotleak',
    desc: 'دو نوار رسانای سنسور آب، وقتی آب زیر شیر یا پشت دیگ جمع شود آن را لمس می‌کند. برد بلافاصله بوق می‌زند، LED روشن می‌کند و می‌تواند شیر برقی را ببندد.',
    modules: ['ESP32 DevKit V1', 'Water Leak Sensor (رسانایی)', 'بوق فعال ۵ ولت', 'ترانزیستور 2N2222', 'مقاومت ۱ کیلو‌اهم', 'ماژول رله ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'LEAK', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'LEAK', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'LEAK', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 1k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 1k', fromPin: '2', to: '2N2222', toPin: 'B', color: '#ffd23f' },
      { from: '2N2222', fromPin: 'C', to: 'BUZZER', toPin: '-', color: '#8a93a6' },
      { from: 'BUZZER', fromPin: '+', to: 'ESP32', toPin: '5V', color: '#e04a4a' },
      { from: '2N2222', fromPin: 'E', to: 'ESP32', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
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
    icon: '👤',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotld2410',
    desc: 'رادار LD2410 حضور انسان را حتی بدون حرکت (مثل نشستن پشت میز) تشخیص می‌دهد. برد با دیدن حضور، چراغ را روشن می‌کند و بعد از چند دقیقه سکوت خاموشش می‌کند.',
    modules: ['ESP32 DevKit V1', 'HLK-LD2410 24GHz Presence Sensor', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'LD2410', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'LD2410', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'LD2410', toPin: 'RX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'LD2410', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '📳',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotvib',
    desc: 'سنسور MPU6050 شتاب‌سنج و ژیروسکوپ را روی بدنه‌ی موتور یا یاتاقان می‌خواند. برد مقدار RMS لرزش را حساب می‌کند و اگر از حد گذشت، هشدار می‌دهد؛ برای نگهداری پیشگیرانه‌ی پمپ و فن.',
    modules: ['ESP32 DevKit V1', 'MPU6050 6-Axis IMU', 'OLED SSD1306 0.96" I2C', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MPU6050', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MPU6050', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MPU6050', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MPU6050', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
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
    icon: '🔆',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotina219',
    desc: 'سنسور INA219 ولتاژ و جریان پنل خورشیدی را می‌سنجد و برد توان تولیدی را حساب می‌کند. داده روی OLED و در MQTT می‌رود و اگر تولید کم شد، هشدار می‌دهد (سایه یا گردوغبار).',
    modules: ['ESP32 DevKit V1', 'INA219 Voltage Current Sensor', 'پنل خورشیدی ۱۰ وات', 'OLED SSD1306 0.96" I2C', 'مقاومت ۰٫۱ اهم (شنت)'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'INA219', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'INA219', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'INA219', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'INA219', toPin: 'SCL', color: '#9b5de5' },
      { from: 'PANEL', fromPin: '+', to: 'INA219', toPin: 'VIN+', color: '#e04a4a' },
      { from: 'INA219', fromPin: 'VIN-', to: 'LOAD', toPin: '+', color: '#ffd23f' },
      { from: 'PANEL', fromPin: '-', to: 'LOAD', toPin: '-', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔠',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotmatrix',
    desc: 'ماژول ماتریس ۸×۸ با راننده‌ی HT16K33 روی I²C، حروف و شکل‌ها را نشان می‌دهد. برد ساعت را از اینترنت می‌گیرد و ساعت را با اسکرول روی ماتریس می‌نویسد و دما را هم کنارش.',
    modules: ['ESP32 DevKit V1', 'LED Matrix 8x8 + HT16K33', 'DS3231 RTC Module', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MATRIX', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MATRIX', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MATRIX', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MATRIX', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'DS3231', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔐',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotrfiduart',
    desc: 'خواننده‌ی RFID سریال RDM6300 کارت‌های ۱۲۵ کیلوهرتز را می‌خواند و شماره‌ی کارت را از UART می‌فرستد. برد کارت مجاز را می‌شناسد، قفل را باز می‌کند و لاگ ورودها را در تلگرام یا حافظه ثبت می‌کند.',
    modules: ['ESP32 DevKit V1', 'RDM6300 RFID Reader (125kHz)', 'کارت و برچسب RFID 125kHz', 'قفل برقی ۱۲ ولت', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'RDM6300', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RDM6300', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'RDM6300', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'RDM6300', toPin: 'RX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
  },
  {
    id: 'esp32-servo-knob',
    t: 'کنترل سروو با پتانسیومتر و OLED',
    icon: '🎛️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotservo',
    desc: 'پتانسیومتر ۱۰ کیلو‌اهم زاویه‌ی سروو را تعیین می‌کند؛ برد مقدار ADC را می‌خواند و سروو SG90 را بین ۰ تا ۱۸۰ درجه می‌چرخاند. زاویه روی OLED هم دیده می‌شود. پایه‌ی اول کار با سروو.',
    modules: ['ESP32 DevKit V1', 'سروو SG90', 'پتانسیومتر ۱۰ کیلو‌اهم', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'SERVO', toPin: 'PWM', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'POT', toPin: '1', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'POT', toPin: '3', color: '#8a93a6' },
      { from: 'POT', fromPin: '2', to: 'ESP32', toPin: 'GPIO34', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'سروو را وصل کن', d: 'سیم قرمز سروو به ۵ ولت، قهوه‌ای/مشکی به GND و نارنجی (PWM) به GPIO26. سروو را از منبع ۵ ولت جدا تغذیه کن و GND آن را با برد مشترک کن.' },
      { t: 'پتانسیومتر را وصل کن', d: 'دو سر مقاومت به 3V3 و GND و سر وسط به GPIO34 (ورودی آنالوگ ADC1). این پایه ورودی‌فقط است و برای خواندن آنالوگ عالی است.' },
      { t: 'OLED را اضافه کن', d: 'SDA به GPIO21 و SCL به GPIO22 و تغذیه از ۳.۳ ولت. آدرس نمایشگر 0x3C است.' },
      { t: 'مقدار ADC را به زاویه تبدیل کن', d: 'مقدار ADC برد ۰ تا ۴۰۹۵ است. زاویه = map(مقدار، ۰، ۴۰۹۵، ۰، ۱۸۰). برای پایداری، چند نمونه بخوان و میانگین بگیر.' },
      { t: 'حرکت را نرم کن', d: 'اگر سروو می‌لرزد، بین مقدار فعلی و قبلی میانگین بگیر و فقط وقتی تغییر از ۲ درجه بیشتر بود فرمان بده. زاویه را روی OLED نشان بده.' }
    ],
    code: `// کنترل سروو با پتانسیومتر — ESP32
// نصب: Adafruit SSD1306، ESP32Servo
#include <Wire.h>
#include <ESP32Servo.h>
#include <Adafruit_SSD1306.h>

Servo servo;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define SERVO_PIN 26
#define POT_PIN 34
int lastAngle = -1;

void setup() {
  Serial.begin(115200);
  servo.attach(SERVO_PIN, 500, 2400);   // پهنای پالس SG90
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 10; i++) { sum += analogRead(POT_PIN); delay(2); }
  int raw = sum / 10;
  int angle = map(raw, 0, 4095, 0, 180);
  if (lastAngle < 0 || abs(angle - lastAngle) >= 2) {
    servo.write(angle);
    lastAngle = angle;
    Serial.printf("ADC=%d angle=%d\\n", raw, angle);
  }
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Servo angle");
  oled.setTextSize(3); oled.setCursor(0, 20); oled.print(angle); oled.print(" deg");
  oled.setTextSize(1); oled.setCursor(0, 50); oled.print("ADC "); oled.print(raw);
  oled.display();
  delay(80);
}`
  },
  {
    id: 'esp32-stepper-a4988',
    t: 'کنترل موتور پله‌ای با درایور A4988',
    icon: '⚙️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۵ دقیقه',
    scene: 'iotstepper',
    desc: 'درایور A4988 موتور پله‌ای ۲۸BYJ را با پالس STEP و فرمان DIR می‌چرخاند. برد با دکمه‌ها موتور را جلو و عقب می‌برد و تعداد پله را روی OLED نشان می‌دهد؛ پایه‌ی پرینتر سه‌بعدی و CNC.',
    modules: ['ESP32 DevKit V1', 'درایور A4988', 'موتور پله‌ای 28BYJ-48 یا NEMA17', 'خازن ۱۰۰ میکرو‌فاراد', 'دو کلید فشاری 6x6', 'منبع ۱۲ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO26', to: 'A4988', toPin: 'STEP', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'A4988', toPin: 'DIR', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'A4988', toPin: 'EN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'A4988', toPin: 'VDD', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'A4988', toPin: 'GND', color: '#8a93a6' },
      { from: 'PSU', fromPin: '12V', to: 'A4988', toPin: 'VMOT', color: '#f4a259' },
      { from: 'PSU', fromPin: 'GND', to: 'A4988', toPin: 'GND', color: '#8a93a6' },
      { from: 'A4988', fromPin: '1A', to: 'MOTOR', toPin: 'A1', color: '#5b8cff' },
      { from: 'A4988', fromPin: '1B', to: 'MOTOR', toPin: 'A2', color: '#5b8cff' },
      { from: 'A4988', fromPin: '2A', to: 'MOTOR', toPin: 'B1', color: '#9b5de5' },
      { from: 'A4988', fromPin: '2B', to: 'MOTOR', toPin: 'B2', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'BTN1', toPin: '1', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'BTN2', toPin: '1', color: '#34c97a' }
    ],
    steps: [
      { t: 'درایور را با دقت وصل کن', d: 'STEP به GPIO26، DIR به GPIO27 و EN به GPIO14. VDD به 3V3 و GND مشترک. VMOT را به ۱۲ ولت بده و خازن ۱۰۰ میکرو‌فاراد را بین VMOT و GND نزدیک درایور بگذار.' },
      { t: 'سیم موتور را به ترتیب ببند', d: 'دو سر یک فاز به 1A و 1B و دو سر فاز دیگر به 2A و 2B. اگر موتور می‌لرزد و نمی‌چرخد، سرهای یک فاز را جابه‌جا کن.' },
      { t: 'جریان درایور را محدود کن', d: 'پتانسیومتر کوچک روی A4988 جریان را تعیین می‌کند. برای موتور کوچک آن را روی حدود ۰.۵ آمپر بگذار تا موتور و درایور داغ نکنند.' },
      { t: 'پالس STEP بده', d: 'هر پالس به STEP یک پله می‌چرخاند. برای سرعت، فاصله‌ی پالس را تغییر بده. EN را پایین نگه دار تا درایور فعال باشد.' },
      { t: 'با دکمه‌ها کنترل کن', d: 'دکمه‌ها را بین GPIO و GND با INPUT_PULLUP وصل کن. دکمه‌ی اول جهت را جلو و دومی عقب می‌برد و تعداد پله را روی OLED نشان بده.' }
    ],
    code: `// کنترل موتور پله‌ای با A4988 — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define STEP_PIN 26
#define DIR_PIN 27
#define EN_PIN 14
#define BTN_FWD 32
#define BTN_REV 33

long steps = 0;

void oneStep(int dir, int us) {
  digitalWrite(DIR_PIN, dir);
  digitalWrite(STEP_PIN, HIGH);
  delayMicroseconds(us);
  digitalWrite(STEP_PIN, LOW);
  delayMicroseconds(us);
}

void setup() {
  Serial.begin(115200);
  pinMode(STEP_PIN, OUTPUT); pinMode(DIR_PIN, OUTPUT); pinMode(EN_PIN, OUTPUT);
  pinMode(BTN_FWD, INPUT_PULLUP); pinMode(BTN_REV, INPUT_PULLUP);
  digitalWrite(EN_PIN, LOW);          // فعال
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  if (digitalRead(BTN_FWD) == LOW) { oneStep(HIGH, 600); steps++; }
  if (digitalRead(BTN_REV) == LOW) { oneStep(LOW, 600); steps--; }

  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Stepper position");
  oled.setTextSize(2); oled.setCursor(0, 18); oled.print(steps); oled.print(" st");
  oled.setTextSize(1); oled.setCursor(0, 46); oled.print("FWD=32  REV=33");
  oled.display();
  delay(20);
}`
  },
  {
    id: 'esp32-keypad-lock',
    t: 'قفل رمزی با صفحه‌کلید ۴×۴ و سروو',
    icon: '🔢',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotkeypad',
    desc: 'صفحه‌کلید ماتریسی ۴×۴ رمز را می‌گیرد و برد آن را با رمز ذخیره‌شده مقایسه می‌کند. رمز درست قفل سروویی را باز می‌کند؛ سه بار اشتباه، قفل ۳۰ ثانیه‌ای می‌دهد.',
    modules: ['ESP32 DevKit V1', 'صفحه‌کلید ماتریسی 4x4', 'سروو SG90', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO13', to: 'KEYPAD', toPin: 'R1', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO12', to: 'KEYPAD', toPin: 'R2', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'KEYPAD', toPin: 'R3', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'KEYPAD', toPin: 'R4', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'KEYPAD', toPin: 'C1', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'KEYPAD', toPin: 'C2', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'KEYPAD', toPin: 'C3', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'KEYPAD', toPin: 'C4', color: '#5b8cff' },
      { from: 'ESP32', fromPin: '5V', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'SERVO', toPin: 'PWM', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'صفحه‌کلید را وصل کن', d: 'چهار سطر به GPIO13، 12، 14، 27 و چهار ستون به GPIO26، 25، 33، 32. پایه‌ی ۱۲ در بعضی بردها هنگام بوت باید پایین باشد؛ اگر مشکل شد سطرها را به پایه‌های دیگر منتقل کن.' },
      { t: 'سروو را وصل کن', d: 'قرمز به ۵ ولت، مشکی به GND و نارنجی به GPIO17. سروو را از منبع ۵ ولت جدا تغذیه کن و GND را مشترک کن.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Keypad و ESP32Servo و Adafruit SSD1306 را نصب کن. نقشه‌ی کلیدها (۰ تا ۹، *، #، A تا D) را در کد بگذار.' },
      { t: 'رمز و منطق را تنظیم کن', d: 'رمز پیش‌فرض را در PIN بگذار (مثلاً 1234). با رسیدن به چهار رقم، مقایسه کن؛ درست → باز کردن و پاک‌کردن ورودی، غلط → پاک‌کردن و شمارش خطا.' },
      { t: 'قفل خطا را اضافه کن', d: 'بعد از سه اشتباه پشت‌سرهم، ورودی را ۳۰ ثانیه ببند و روی OLED پیام قفل نشان بده. با # می‌توان ورودی را پاک کرد.' }
    ],
    code: `// قفل رمزی با صفحه‌کلید 4x4 و سروو — ESP32
// نصب: Keypad, ESP32Servo, Adafruit SSD1306
#include <Wire.h>
#include <Keypad.h>
#include <ESP32Servo.h>
#include <Adafruit_SSD1306.h>

const char KEYS[4][4] = {
  {'1','2','3','A'}, {'4','5','6','B'}, {'7','8','9','C'}, {'*','0','#','D'}
};
byte rowPins[4] = {13, 12, 14, 27};
byte colPins[4] = {26, 25, 33, 32};
Keypad keypad = Keypad(makeKeymap(KEYS), rowPins, colPins, 4, 4);

Servo lockServo;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const String PIN = "1234";
String entered = "";
int wrong = 0;
unsigned long lockedUntil = 0;

void show(const char* msg) {
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Keypad lock");
  oled.setTextSize(2); oled.setCursor(0, 20); oled.print(msg);
  oled.display();
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  lockServo.attach(17, 500, 2400);
  lockServo.write(0);          // قفل
  show("LOCKED");
}

void loop() {
  if (lockedUntil && millis() < lockedUntil) { delay(200); return; }
  char k = keypad.getKey();
  if (!k) return;
  if (k == '#') { entered = ""; show("CLEAR"); return; }
  if (k == '*') { entered = ""; return; }
  entered += k;
  show("****".substring(0, entered.length()));
  if (entered.length() >= 4) {
    if (entered == PIN) {
      wrong = 0;
      lockServo.write(90);
      show("OPEN");
      delay(3000);
      lockServo.write(0);
      show("LOCKED");
    } else {
      wrong++;
      show("WRONG");
      if (wrong >= 3) { lockedUntil = millis() + 30000; wrong = 0; show("LOCK 30s"); }
      delay(800);
      show("LOCKED");
    }
    entered = "";
  }
}`
  },
  {
    id: 'esp32-hx711-scale',
    t: 'ترازوی دیجیتال با HX711 و کالیبراسیون',
    icon: '⚖️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotscale',
    desc: 'تقویت‌کننده‌ی HX711 سیگنال لودسل را به برد می‌دهد. برد وزن را با دو نقطه‌ی کالیبراسیون (صفر و وزنه‌ی معلوم) درست می‌کند و روی OLED نشان می‌دهد؛ پایه‌ی ترازوی فروشگاهی.',
    modules: ['ESP32 DevKit V1', 'HX711 Load Cell Amplifier', 'لودسل ۵ کیلوگرمی', 'OLED SSD1306 0.96" I2C', 'وزنه‌ی کالیبراسیون'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'HX711', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'HX711', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'HX711', toPin: 'DT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'HX711', toPin: 'SCK', color: '#ffd23f' },
      { from: 'HX711', fromPin: 'E+', to: 'LOADCELL', toPin: 'RED', color: '#e04a4a' },
      { from: 'HX711', fromPin: 'E-', to: 'LOADCELL', toPin: 'BLACK', color: '#8a93a6' },
      { from: 'HX711', fromPin: 'A+', to: 'LOADCELL', toPin: 'WHITE', color: '#5b8cff' },
      { from: 'HX711', fromPin: 'A-', to: 'LOADCELL', toPin: 'GREEN', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'لودسل را به تقویت‌کننده وصل کن', d: 'سیم قرمز لودسل به E+، مشکی به E-، سفید به A+ و سبز به A-. اگر رنگ‌ها فرق داشت، با مولتی‌متر دو سر پل را پیدا کن.' },
      { t: 'HX711 را به برد وصل کن', d: 'VCC به 3V3، GND به GND، DT به GPIO26 و SCK به GPIO27. سیم‌ها را کوتاه ببر و از موتور و رله دور نگه دار.' },
      { t: 'صفر را کالیبره کن', d: 'با بستر خالی، برد را روشن کن و کد را با یک ثانیه تأخیر اجرا کن. مقدار خام بدون وزنه را در کد به‌عنوان ZERO بگذار.' },
      { t: 'با وزنه‌ی معلوم کالیبره کن', d: 'یک وزنه‌ی دقیق (مثلاً ۵۰۰ گرم) روی بستر بگذار و مقدار خام را بخوان. ضریب = (خام - ZERO) ÷ وزن. همان عدد را در CAL در کد بگذار.' },
      { t: 'نمایش و تثبیت وزن', d: 'وزن را با میانگین چند نمونه نشان بده تا عدد نلرزد. اگر عدد منفی یا پرید، اتصال لودسل و جهت نصب آن را بررسی کن.' }
    ],
    code: `// ترازوی دیجیتال با HX711 — ESP32
// نصب: HX711, Adafruit SSD1306
#include <Wire.h>
#include <HX711.h>
#include <Adafruit_SSD1306.h>

HX711 scale;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define DT_PIN 26
#define SCK_PIN 27
const float CAL = 420.5;      // ضریب کالیبراسیون از وزنه‌ی معلوم

void setup() {
  Serial.begin(115200);
  scale.begin(DT_PIN, SCK_PIN);
  scale.set_scale(CAL);
  scale.tare();               // صفر کردن با بستر خالی
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  delay(1000);
}

void loop() {
  if (scale.is_ready()) {
    float g = scale.get_units(10);
    oled.clearDisplay();
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Digital scale");
    oled.setTextSize(3); oled.setCursor(0, 20); oled.print(g, 1); oled.print(" g");
    oled.setTextSize(1); oled.setCursor(0, 50); oled.print("place weight...");
    oled.display();
    Serial.printf("weight=%.1f g\\n", g);
  }
  delay(300);
}`
  },
  {
    id: 'esp32-loadcell-gauge',
    t: 'کشش‌سنج دقیق با ADS1232 و لودسل',
    icon: '📐',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۸۰ دقیقه',
    scene: 'iotads1232',
    desc: 'تبدیل‌کننده‌ی ۲۴ بیتی ADS1232 برای اندازه‌گیری دقیق لودسل (تا گرم) استفاده می‌شود. برد مقدار را می‌خواند، کالیبره می‌کند و در سریال و MQTT می‌فرستد؛ مناسب آزمایشگاه و صنعت.',
    modules: ['ESP32 DevKit V1', 'ADS1232 24-bit ADC', 'لودسل ۵۰ کیلوگرمی', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'ADS1232', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'ADS1232', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'ADS1232', toPin: 'DOUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'ADS1232', toPin: 'SCLK', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'ADS1232', toPin: 'PDWN', color: '#ffd23f' },
      { from: 'ADS1232', fromPin: 'AINP', to: 'LOADCELL', toPin: 'WHITE', color: '#5b8cff' },
      { from: 'ADS1232', fromPin: 'AINN', to: 'LOADCELL', toPin: 'GREEN', color: '#9b5de5' },
      { from: 'ADS1232', fromPin: 'EXC+', to: 'LOADCELL', toPin: 'RED', color: '#e04a4a' },
      { from: 'ADS1232', fromPin: 'EXC-', to: 'LOADCELL', toPin: 'BLACK', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'پایه‌های ADS1232 را وصل کن', d: 'VCC به 3V3، GND به GND، DOUT به GPIO26، SCLK به GPIO27 و PDWN به GPIO14 (بالا = فعال). پایه‌ی A0 را انتخاب کانال قرار بده.' },
      { t: 'لودسل را به کانال ۱ ببند', d: 'سیم‌های تحریک (قرمز/مشکی) به EXC+ و EXC- و سیگنال (سفید/سبز) به AINP و AINN. سیم‌ها را کوتاه و جفت‌تاب ببر تا نویز کم شود.' },
      { t: 'مقدار ۲۴ بیتی را بخوان', d: 'با کتابخانه‌ی ADS1232 مقدار ۲۴ بیتی علامت‌دار را بخوان. برای پایداری ۱۰ نمونه بگیر و میانگین کن؛ عدد باید آرام تغییر کند.' },
      { t: 'صفر و مقیاس را کالیبره کن', d: 'مقدار بدون بار (ZERO) و مقدار با وزنه‌ی معلوم (SPAN) را ثبت کن. وزن = (خام - ZERO) × وزن معلوم ÷ (SPAN - ZERO).' },
      { t: 'نشان بده و بفرست', d: 'وزن را روی OLED با یک رقم اعشار نشان بده و هر ۲ ثانیه در MQTT یا سریال بفرست. از تغییرات ناگهانی (ضربه) فیلتر کن.' }
    ],
    code: `// کشش‌سنج دقیق با ADS1232 و لودسل — ESP32
// نصب: ADS1232 (Pololu/Adafruit), Adafruit SSD1306
#include <Wire.h>
#include <ADS1232.h>
#include <Adafruit_SSD1306.h>

ADS1232 adc(26, 27, 14);      // DOUT, SCLK, PDWN
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const long ZERO = 0;          // مقدار خام بدون بار
const float SPAN_KG = 5.0;    // وزن معلوم کالیبراسیون
long SPAN = 1;                // مقدار خام با وزنه‌ی معلوم

void setup() {
  Serial.begin(115200);
  adc.begin();
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  delay(2000);
}

void loop() {
  long raw = adc.read();
  float kg = (float)(raw - ZERO) * SPAN_KG / (float)(SPAN - ZERO);
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Precision scale");
  oled.setTextSize(2); oled.setCursor(0, 18); oled.print(kg, 3); oled.print(" kg");
  oled.setTextSize(1); oled.setCursor(0, 46); oled.print("raw "); oled.print(raw);
  oled.display();
  Serial.printf("raw=%ld kg=%.3f\\n", raw, kg);
  delay(500);
}`
  },
  {
    id: 'esp32-ultrasonic-tank',
    t: 'سطح‌سنج مخزن با JSN-SR04T ضدآب',
    icon: '🛢️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۵ دقیقه',
    scene: 'iotjsn',
    desc: 'سنسور اولتراسونیک ضدآب JSN-SR04T از بالای مخزن فاصله‌ی سطح آب را می‌سنجد. برد درصد پرشدگی و حجم را حساب می‌کند، روی OLED نشان می‌دهد و در سطح کم هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'JSN-SR04T Waterproof Ultrasonic Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'JSN-SR04T', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'JSN-SR04T', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'JSN-SR04T', toPin: 'TRIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'JSN-SR04T', toPin: 'ECHO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سنسور را بالای مخزن نصب کن', d: 'JSN-SR04T باید رو به سطح آب و عمود باشد. فاصله‌ی خالی مخزن (از سنسور تا کف) را با متر اندازه بگیر و در کد TANK_EMPTY بگذار.' },
      { t: 'سیم‌ها را وصل کن', d: 'VCC به ۵ ولت، GND به GND، TRIG به GPIO5 و ECHO به GPIO18. اگر خروجی ECHO پنج ولتی است، با تقسیم‌کننده‌ی مقاومتی ۱k/۲k آن را به ۳.۳ ولت برسان.' },
      { t: 'فاصله را اندازه بگیر', d: 'یک پالس ۱۰ میکروثانیه‌ای به TRIG بده و مدت ECHO را با pulseIn بخوان. فاصله = مدت ÷ ۵۸ (سانتی‌متر). برای پایداری میانه‌ی ۵ نمونه را بردار.' },
      { t: 'درصد و حجم را حساب کن', d: 'ارتفاع آب = TANK_EMPTY منهای فاصله. درصد = ارتفاع ÷ TANK_EMPTY × ۱۰۰. اگر ابعاد مخزن را داری، حجم = درصد × ظرفیت.' },
      { t: 'هشدار سطح کم', d: 'زیر ۲۰ درصد رله را فعال کن (پمپ پرکن) و روی OLED «کم» بنویس. بالای ۹۵ درصد رله را قطع کن تا سرریز نشود.' }
    ],
    code: `// سطح‌سنج مخزن با JSN-SR04T — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define TRIG_PIN 5
#define ECHO_PIN 18
#define RELAY_PIN 26
const float TANK_EMPTY = 120.0;    // سانتی‌متر، از سنسور تا کف

float readCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long d = pulseIn(ECHO_PIN, HIGH, 30000);
  return d * 0.0343 / 2.0;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT); pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float cm = readCm();
  float level = TANK_EMPTY - cm;
  float pct = constrain(level / TANK_EMPTY * 100.0, 0, 100);
  digitalWrite(RELAY_PIN, pct < 20 ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Water tank");
  oled.setTextSize(3); oled.setCursor(0, 18); oled.print(pct, 0); oled.print(" %");
  oled.setTextSize(1); oled.setCursor(0, 50); oled.print("dist "); oled.print(cm, 1); oled.print(" cm");
  oled.display();
  Serial.printf("cm=%.1f level=%.1f pct=%.0f\\n", cm, level, pct);
  delay(1000);
}`
  },
  {
    id: 'esp32-current-clamp',
    t: 'پایش جریان موتور با ترانس جریان SCT-013',
    icon: '🔌',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۸۰ دقیقه',
    scene: 'iotsct013',
    desc: 'ترانس جریان کلمپی SCT-013 بدون باز کردن سیم جریان را می‌سنجد. برد مقدار RMS جریان را با نمونه‌برداری سریع حساب می‌کند و روی OLED و MQTT نشان می‌دهد؛ اگر جریان از حد گذشت هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'SCT-013-030 Current Transformer', 'مقاومت ۳۳ اهم (بار)', 'مقاومت ۱۰ کیلو و ۱۰ کیلو (بایاس)', 'خازن ۱۰ میکرو‌فاراد', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BIAS', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'BIAS', toPin: 'GND', color: '#8a93a6' },
      { from: 'SCT013', fromPin: 'S1', to: 'R1 33R', toPin: '1', color: '#ffd23f' },
      { from: 'SCT013', fromPin: 'S2', to: 'R1 33R', toPin: '2', color: '#ffd23f' },
      { from: 'R1 33R', fromPin: '1', to: 'ESP32', toPin: 'GPIO34', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'کلمپ را دور سیم ببند', d: 'کلمپ SCT-013 را دور سیم فاز ببند (نه هر دو سیم با هم؛ اگر هر دو سیم را با هم بگیرد جریان صفر می‌شود). فلش روی کلمپ را در جهت جریان بگذار.' },
      { t: 'مقاومت بار و بایاس بساز', d: 'دو سر S1/S2 را با مقاومت ۳۳ اهم ببند. با دو مقاومت ۱۰ کیلو از 3V3 به GND وسط را به ۱.۶۵ ولت (نصف تغذیه) بیاور و یک سر خروجی را به GPIO34 بده.' },
      { t: 'ADC را بخوان و RMS حساب کن', d: 'در هر ۲۰ میلی‌ثانیه ۱۰۰۰ نمونه با فاصله‌ی کوچک بخوان، میانگین را کم کن و RMS بگیر. جریان = RMS ÷ مقاومت بار × نسبت ترانس (۳۰ آمپر به ۱ ولت).' },
      { t: 'با مولتی‌متر مقایسه کن', d: 'یک بار مثل کتری یا لامپ را روشن کن و مقدار جریان را با انبر آمپرمتر مقایسه کن. ضریب CAL را طوری تنظیم کن که دو عدد برابر شوند.' },
      { t: 'حد هشدار را بگذار', d: 'اگر جریان از حد مجاز موتور گذشت، LED یا رله را فعال کن. تغییر ناگهانی جریان را هم در سریال ثبت کن.' }
    ],
    code: `// پایش جریان با SCT-013-030 — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define CT_PIN 34
#define VREF 3.3
#define BURDEN 33.0
#define RATIO 30.0         // SCT-013-030: 30A به 1V
#define MAX_AMP 20.0

float readAmps() {
  long sum = 0; float sq = 0;
  int n = 1000;
  int buf[1000];
  for (int i = 0; i < n; i++) { buf[i] = analogRead(CT_PIN); sum += buf[i]; delayMicroseconds(300); }
  float mean = (float)sum / n;
  for (int i = 0; i < n; i++) { float d = buf[i] - mean; sq += d * d; }
  float rmsAdc = sqrt(sq / n);
  float v = rmsAdc * VREF / 4095.0;
  return v * RATIO / BURDEN;
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float a = readAmps();
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Motor current");
  oled.setTextSize(2); oled.setCursor(0, 18); oled.print(a, 2); oled.print(" A");
  oled.setTextSize(1); oled.setCursor(0, 46); oled.print(a > MAX_AMP ? "OVER CURRENT!" : "normal");
  oled.display();
  Serial.printf("I=%.2f A\\n", a);
  delay(1000);
}`
  },
  {
    id: 'esp32-rain-bucket',
    t: 'باران‌سنج تیپینگ باکت و ثبت بارش',
    icon: '🌧️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotrainbucket',
    desc: 'باران‌سنج تیپینگ باکت با هر بار پر شدن سطل کوچک یک پالس می‌دهد (۰.۲ میلی‌متر). برد پالس‌ها را می‌شمارد، بارش لحظه‌ای و روزانه را حساب می‌کند و روی OLED و MQTT می‌فرستد.',
    modules: ['ESP32 DevKit V1', 'باران‌سنج تیپینگ باکت', 'مقاومت ۱۰ کیلو‌اهم (پول‌آپ)', 'OLED SSD1306 0.96" I2C', 'حافظه‌ی Preferences داخلی'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'R1 10k', toPin: '1', color: '#e04a4a' },
      { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: 'GPIO27', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RAINGAUGE', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GND', to: 'RAINGAUGE', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'باران‌سنج را نصب کن', d: 'باران‌سنج را روی پایه‌ی محکم و افقی در فضای باز ببند. کابل را از زیر به جعبه‌ی برد بیاور و از نفوذ آب به اتصال جلوگیری کن.' },
      { t: 'سیم‌سنج را وصل کن', d: 'یک سر کلید باران‌سنج به GND و سر دیگر به GPIO27 با پول‌آپ ۱۰ کیلو‌اهم به 3V3. هر بار تیپ کردن، کلید لحظه‌ای بسته می‌شود.' },
      { t: 'پالس‌ها را با وقفه بشمار', d: 'با attachInterrupt روی FALLING شمارنده را زیاد کن. برای حذف نویز، حداقل ۵۰ میلی‌ثانیه بین دو پالس را نادیده بگیر.' },
      { t: 'بارش را حساب کن', d: 'هر پالس ۰.۲ میلی‌متر باران است. مجموع روزانه را در Preferences ذخیره کن تا با ری‌استارت صفر نشود و نیمه‌شب صفرش کن.' },
      { t: 'نمایش و ارسال', d: 'بارش روزانه و شدت لحظه‌ای (میلی‌متر در ساعت) را روی OLED نشان بده و هر دقیقه به MQTT بفرست.' }
    ],
    code: `// باران‌سنج تیپینگ باکت — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <Preferences.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define REED_PIN 27
const float MM_PER_TIP = 0.2;
volatile unsigned long tips = 0;
unsigned long lastTip = 0;
Preferences prefs;
float today = 0;

void IRAM_ATTR onTip() {
  if (millis() - lastTip > 50) { tips++; lastTip = millis(); }
}

void setup() {
  Serial.begin(115200);
  pinMode(REED_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(REED_PIN), onTip, FALLING);
  prefs.begin("rain", false);
  today = prefs.getFloat("today", 0);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  noInterrupts(); unsigned long t = tips; tips = 0; interrupts();
  if (t) { today += t * MM_PER_TIP; prefs.putFloat("today", today); }

  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Rain gauge");
  oled.setTextSize(2); oled.setCursor(0, 18); oled.print(today, 1); oled.print(" mm");
  oled.setTextSize(1); oled.setCursor(0, 46); oled.print("tips "); oled.print(t);
  oled.display();
  Serial.printf("today=%.1f mm\\n", today);
  delay(1000);
}`
  },
  {
    id: 'esp32-anemometer',
    t: 'بادسنج و سرعت‌سنج باد با کاپ‌های چرخان',
    icon: '🌬️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotanemo',
    desc: 'بادسنج کاپ‌دار با هر دور چرخش یک پالس می‌دهد. برد سرعت باد را بر حسب کیلومتر بر ساعت و متر بر ثانیه حساب می‌کند و روی OLED و MQTT نشان می‌دهد؛ برای ایستگاه هواشناسی.',
    modules: ['ESP32 DevKit V1', 'بادسنج کاپ‌دار (Anemometer)', 'مقاومت ۱۰ کیلو‌اهم', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'R1 10k', toPin: '1', color: '#e04a4a' },
      { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: 'GPIO27', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'ANEMO', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GND', to: 'ANEMO', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'بادسنج را روی پایه ببند', d: 'بادسنج را در بلندترین نقطه‌ی بام و دور از مانع (دیوار، درخت) نصب کن. کاپ‌ها باید آزادانه بچرخند.' },
      { t: 'سیم‌سنج را وصل کن', d: 'سیگنال بادسنج به GPIO27 با پول‌آپ ۱۰ کیلو‌اهم به 3V3 و سر دیگر به GND. خروجی بادسنج کلید مکانیکی است.' },
      { t: 'پالس‌ها را بشمار', d: 'با attachInterrupt پالس‌ها را در هر ثانیه بشمار. سرعت باد = پالس × ضریب بادسنج (معمولاً ۱.۲ کیلومتر بر ساعت به ازای هر پالس در ثانیه).' },
      { t: 'میانگین و حداکثر را نگه دار', d: 'میانگین ۱۰ ثانیه‌ای و حداکثر (گست) را نگه دار تا اعداد نلرزند. اعداد را روی OLED نشان بده.' },
      { t: 'آستانه‌ی هشدار باد شدید', d: 'اگر سرعت باد از حد (مثلاً ۶۰ کیلومتر بر ساعت) گذشت، پیام بفرست. برای توربین یا پرچم هم می‌توانی از همین داده استفاده کنی.' }
    ],
    code: `// بادسنج کاپ‌دار — ESP32
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define ANEMO_PIN 27
const float KMH_PER_HZ = 1.2;     // ضریب بادسنج؛ با GPS یا بادسنج مرجع کالیبره کن
volatile unsigned long pulses = 0;
unsigned long lastCalc = 0;
float kmh = 0, maxKmh = 0;

void IRAM_ATTR onPulse() { pulses++; }

void setup() {
  Serial.begin(115200);
  pinMode(ANEMO_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(ANEMO_PIN), onPulse, FALLING);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  if (millis() - lastCalc >= 1000) {
    lastCalc = millis();
    noInterrupts(); unsigned long p = pulses; pulses = 0; interrupts();
    kmh = p * KMH_PER_HZ;
    if (kmh > maxKmh) maxKmh = kmh;
    oled.clearDisplay();
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Wind speed");
    oled.setTextSize(2); oled.setCursor(0, 16); oled.print(kmh, 1); oled.print(" km/h");
    oled.setTextSize(1); oled.setCursor(0, 40); oled.print(kmh / 3.6, 2); oled.print(" m/s");
    oled.setCursor(0, 54); oled.print("max "); oled.print(maxKmh, 1);
    oled.display();
    Serial.printf("wind=%.1f km/h\\n", kmh);
  }
}`
  },
  {
    id: 'esp32-uv-index',
    t: 'سنجش اشعه‌ی فرابنفش با VEML6075',
    icon: '🕶️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotuv',
    desc: 'سنسور VEML6075 شدت UV-A و UV-B را می‌سنجد. برد شاخص UV را حساب می‌کند و روی OLED با سطح خطر (کم، متوسط، زیاد، خیلی زیاد) نشان می‌دهد؛ برای یادآوری ضدآفتاب و سایه.',
    modules: ['ESP32 DevKit V1', 'VEML6075 UVA/UVB Sensor', 'OLED SSD1306 0.96" I2C', 'LED سبز و قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VEML6075', toPin: 'VIN', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'VEML6075', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VEML6075', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VEML6075', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'VIN به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. آدرس I²C سنسور 0x10 است.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit VEML6075 و Adafruit SSD1306 را نصب کن. کد را باز کن و OLED را هم روی همان گذرگاه بگذار.' },
      { t: 'UV را بخوان و شاخص بساز', d: 'مقدار UVA و UVB را بخوان و شاخص UV = (UVA × ضریب) را حساب کن. شاخص را در محدوده‌ی ۰ تا ۱۱ نگه دار.' },
      { t: 'سطح خطر را تعیین کن', d: 'زیر ۳ کم، ۳ تا ۶ متوسط، ۶ تا ۸ زیاد و بالای ۸ خیلی زیاد. LED سبز برای کم و قرمز برای زیاد.' },
      { t: 'تست در آفتاب و سایه', d: 'سنسور را در آفتاب مستقیم و بعد در سایه بگذار و تغییر شاخص را ببین. در سایه باید عدد پایین بیاید.' }
    ],
    code: `// سنجش اشعه‌ی فرابنفش با VEML6075 — ESP32
#include <Wire.h>
#include <Adafruit_VEML6075.h>
#include <Adafruit_SSD1306.h>

Adafruit_VEML6075 uv = Adafruit_VEML6075();
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define LED_PIN 26

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Wire.begin(21, 22);
  if (!uv.begin()) Serial.println("VEML6075 not found");
  uv.setIntegrationTime(VEML6075_100MS);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float uva = uv.readUVA();
  float uvb = uv.readUVB();
  float index = uv.readUVIndex();
  int lvl = index < 3 ? 0 : index < 6 ? 1 : index < 8 ? 2 : 3;
  digitalWrite(LED_PIN, lvl >= 2 ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("UV index");
  oled.setTextSize(3); oled.setCursor(0, 16); oled.print(index, 1);
  oled.setTextSize(1); oled.setCursor(0, 46);
  oled.print(lvl == 0 ? "LOW" : lvl == 1 ? "MODERATE" : lvl == 2 ? "HIGH" : "VERY HIGH");
  oled.display();
  Serial.printf("UVA=%.0f UVB=%.0f UV=%.1f\\n", uva, uvb, index);
  delay(1000);
}`
  },
  {
    id: 'esp32-thermal-mlx90640',
    t: 'دوربین حرارتی MLX90640 و نقشه‌ی دما',
    icon: '🌡️',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۹۰ دقیقه',
    scene: 'iotmlx',
    desc: 'دوربین حرارتی MLX90640 ماتریس ۳۲×۲۴ دما را می‌خواند. برد داغ‌ترین نقطه را پیدا می‌کند، روی OLED نقشه‌ی رنگی ساده می‌کشد و در داغی بیش از حد هشدار می‌دهد؛ برای عیب‌یابی برد و موتور.',
    modules: ['ESP32 DevKit V1', 'MLX90640 Thermal Camera (32x24)', 'OLED SSD1306 0.96" I2C', 'خازن ۱۰ میکرو‌فاراد', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MLX90640', toPin: 'VIN', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MLX90640', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MLX90640', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MLX90640', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'دوربین را وصل کن', d: 'VIN به 3V3، GND به GND، SDA به GPIO21 و SCL به GPIO22. دوربین جریان لحظه‌ای زیادی می‌کشد؛ خازن ۱۰ میکرو‌فاراد را نزدیک ماژول بگذار.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی Adafruit MLX90640 و Adafruit SSD1306 را نصب کن. در کد نرخ رفرش را ۲ هرتز بگذار تا گذرگاه I²C سنگین نشود.' },
      { t: 'ماتریس دما را بخوان', d: 'با getFrame داده را در آرایه‌ی ۷۶۸ عنصری بخوان. اگر خطا داد، نرخ رفرش را کمتر کن یا سیم‌ها را کوتاه‌تر ببر.' },
      { t: 'داغ‌ترین نقطه را پیدا کن', d: 'بیشینه، کمینه و میانگین دما را حساب کن و محل داغ‌ترین نقطه را روی صفحه‌ی ۳۲×۲۴ بکش. مقیاس رنگ را از آبی (سرد) تا قرمز (گرم) بگیر.' },
      { t: 'هشدار دما', d: 'اگر دمای بیشینه از ۸۰ درجه گذشت، روی OLED هشدار بده و در سریال ثبت کن. برای تست، دوربین را روی قطعه‌ی داغ برد یا کتری بگیر.' }
    ],
    code: `// دوربین حرارتی MLX90640 — ESP32
// نصب: Adafruit MLX90640, Adafruit SSD1306
#include <Wire.h>
#include <Adafruit_MLX90640.h>
#include <Adafruit_SSD1306.h>

Adafruit_MLX90640 mlx;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
float frame[32 * 24];
#define HOT_ALARM 80.0

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  Wire.setClock(400000);
  if (!mlx.begin(MLX90640_I2CADDR_DEFAULT, &Wire)) Serial.println("MLX90640 not found");
  mlx.setMode(MLX90640_INTERLEAVED);
  mlx.setResolution(MLX90640_ADC_18BIT);
  mlx.setRefreshRate(MLX90640_2_HZ);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  if (mlx.getFrame(frame) != 0) { Serial.println("frame error"); delay(100); return; }
  float tmax = -99, tmin = 999;
  int hot = 0;
  for (int i = 0; i < 768; i++) {
    if (frame[i] > tmax) { tmax = frame[i]; hot = i; }
    if (frame[i] < tmin) tmin = frame[i];
  }
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Thermal camera");
  oled.setTextSize(2); oled.setCursor(0, 16); oled.print(tmax, 1); oled.print(" C");
  oled.setTextSize(1); oled.setCursor(0, 40); oled.print("min "); oled.print(tmin, 1);
  oled.setCursor(0, 54); oled.print(tmax > HOT_ALARM ? "HOT SPOT!" : "ok");
  oled.display();
  Serial.printf("max=%.1f min=%.1f at %d\\n", tmax, tmin, hot);
}`
  },
  {
    id: 'esp32-co2-mhz19',
    t: 'پایش CO2 با MH-Z19B و تهویه‌ی خودکار',
    icon: '🌬️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotmhz19',
    desc: 'سنسور MH-Z19B دی‌اکسید کربن واقعی هوا را تا ۵۰۰۰ ppm می‌سنجد. برد عدد را روی OLED و در MQTT می‌فرستد و اگر اتاق پر از CO2 شد، فن تهویه را با رله روشن می‌کند.',
    modules: ['ESP32 DevKit V1', 'MH-Z19B CO2 Sensor', 'ماژول رله ۵ ولت', 'فن ۱۲ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'MHZ19', toPin: 'VIN', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MHZ19', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'MHZ19', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'MHZ19', toPin: 'RX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'RELAY', fromPin: 'COM', to: 'PSU', toPin: '+12V', color: '#f4a259' },
      { from: 'RELAY', fromPin: 'NO', to: 'FAN', toPin: '+', color: '#f4a259' },
      { from: 'FAN', fromPin: '-', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'سنسور را به UART2 وصل کن', d: 'VIN به ۵ ولت، GND به GND. TX سنسور به GPIO16 و RX به GPIO17. سنسور با ۹۶۰۰ باد صحبت می‌کند.' },
      { t: 'سنسور را ۳ دقیقه گرم کن', d: 'MH-Z19B بعد از روشن شدن حدود ۳ دقیقه به کالیبراسیون نیاز دارد. در این مدت عدد ممکن است بالا باشد؛ عجله نکن.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی MH-Z19 و Adafruit SSD1306 را نصب کن. کد را باز کن و پورت سریال ۲ را انتخاب کن.' },
      { t: 'فن را با رله وصل کن', d: 'رله را به GPIO26 وصل کن و فن ۱۲ ولتی را با منبع جدا از کنتاکت رله تغذیه کن. دیود هرزگرد موازی فن بگذار.' },
      { t: 'حد تهویه را بگذار', d: 'هوای اتاق معمولاً زیر ۸۰۰ ppm است. بالای ۱۰۰۰ ppm رله را روشن کن و زیر ۸۰۰ خاموش. با پنجره‌ی باز تست کن.' }
    ],
    code: `// پایش CO2 با MH-Z19B + فن تهویه — ESP32
// نصب: MH-Z19, Adafruit SSD1306
#include <Wire.h>
#include <MHZ19.h>
#include <Adafruit_SSD1306.h>

MHZ19 mhz;
HardwareSerial co2Serial(2);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define RELAY_PIN 26
#define ON_PPM 1000
#define OFF_PPM 800
bool fanOn = false;

void setup() {
  Serial.begin(115200);
  co2Serial.begin(9600, SERIAL_8N1, 16, 17);
  mhz.begin(co2Serial);
  mhz.setAutoCalibration(false);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  int ppm = mhz.getCO2();
  if (ppm <= 0) { Serial.println("sensor not ready"); delay(2000); return; }
  if (ppm > ON_PPM) fanOn = true;
  if (ppm < OFF_PPM) fanOn = false;
  digitalWrite(RELAY_PIN, fanOn ? HIGH : LOW);

  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("CO2 level");
  oled.setTextSize(3); oled.setCursor(0, 16); oled.print(ppm);
  oled.setTextSize(1); oled.setCursor(0, 46); oled.print("ppm  fan ");
  oled.print(fanOn ? "ON" : "OFF");
  oled.display();
  Serial.printf("CO2=%d ppm fan=%s\\n", ppm, fanOn ? "ON" : "OFF");
  delay(2000);
}`
  },
  {
    id: 'raspi-servo-pan',
    t: 'دوربین گردان با سروو و کنترل از مرورگر (رزبری پای)',
    icon: '🎥',
    level: 'متوسط',
    board: 'Raspberry Pi 4 Model B',
    time: '۶۰ دقیقه',
    scene: 'iotpipan',
    desc: 'دو سروو دوربین را افقی و عمودی می‌چرخانند. یک وب‌سرور Flask صفحه‌ای با چهار دکمه می‌سازد که از موبایل هم در همان شبکه باز می‌شود و دوربین را می‌چرخاند.',
    modules: ['Raspberry Pi 4 Model B', 'دو سروو SG90', 'دوربین Raspberry Pi Camera v2', 'منبع ۵ ولت ۳ آمپر', 'کارت microSD 16GB'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 2 5V', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pi', fromPin: 'Pin 6 GND', to: 'SERVO', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pi', fromPin: 'Pin 12 GPIO18', to: 'SERVO', toPin: 'PAN', color: '#ffd23f' },
      { from: 'Pi', fromPin: 'Pin 32 GPIO12', to: 'SERVO', toPin: 'TILT', color: '#ffd23f' },
      { from: 'Pi', fromPin: 'Pin 1 3V3', to: 'CAMERA', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'CAMERA', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سرووها را وصل کن', d: 'سیم قرمز سرووها به پایه‌ی ۲ (۵ ولت)، مشکی به پایه‌ی ۶ (GND) و سیم سیگنال اول به پایه‌ی ۱۲ (GPIO18) و دومی به پایه‌ی ۳۲ (GPIO12).' },
      { t: 'دوربین را به CSI ببند', d: 'فلت دوربین را در کانکتور CSI رزبری پای بزن و در raspi-config دوربین را فعال کن. با libcamera-hello تست کن.' },
      { t: 'کتابخانه را نصب کن', d: 'sudo pip3 install flask gpiozero را اجرا کن. سروو با gpiozero.Servo کنترل می‌شود.' },
      { t: 'وب‌سرور را اجرا کن', d: 'اسکریپت را با python3 pan.py اجرا کن و از موبایل آدرس http://<IP پای>:8080 را باز کن.' },
      { t: 'زاویه‌ها را محدود کن', d: 'هر سروو را بین ۰ تا ۱۸۰ درجه و در کد با min/max محدود کن تا به مکانیکی آسیب نرسد. دکمه‌ها را تست کن.' }
    ],
    code: `# دوربین گردان با سروو و کنترل وب — رزبری پای
# نصب: sudo pip3 install flask gpiozero
from flask import Flask, request
from gpiozero import Servo

pan = Servo(18, min_pulse_width=0.5/1000, max_pulse_width=2.4/1000)
tilt = Servo(12, min_pulse_width=0.5/1000, max_pulse_width=2.4/1000)
app = Flask(__name__)
state = {"pan": 0.0, "tilt": 0.0}     # -1 تا 1

PAGE = """<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>کنترل دوربین</title></head>
<body style="background:#0b111c;color:#eef4ff;text-align:center;font-family:sans-serif;padding:30px">
<h1>چرخش دوربین</h1>
<p><a href="/move?pan=-1" style="font-size:26px;color:#ffd23f">→ چپ</a>
<a href="/move?pan=1" style="font-size:26px;color:#ffd23f">راست ←</a></p>
<p><a href="/move?tilt=1" style="font-size:26px;color:#34c97a">بالا</a>
<a href="/move?tilt=-1" style="font-size:26px;color:#34c97a">پایین</a></p>
<p>pan={pan:.2f} tilt={tilt:.2f}</p></body></html>"""

@app.route("/")
def index():
    return PAGE.format(**state)

@app.route("/move")
def move():
    if "pan" in request.args:
        state["pan"] = max(-1.0, min(1.0, float(request.args["pan"]) + state["pan"] * 0.8))
        pan.value = state["pan"]
    if "tilt" in request.args:
        state["tilt"] = max(-1.0, min(1.0, float(request.args["tilt"]) + state["tilt"] * 0.8))
        tilt.value = state["tilt"]
    return PAGE.format(**state)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)`
  },
  {
    id: 'raspi-motion-cam',
    t: 'ضبط ویدئوی حرکت با دوربین و سنسور PIR (رزبری پای)',
    icon: '📹',
    level: 'متوسط',
    board: 'Raspberry Pi 4 Model B',
    time: '۶۰ دقیقه',
    scene: 'iotpimotion',
    desc: 'سنسور PIR حرکت را می‌بیند و رزبری پای چند ثانیه ویدئو ضبط می‌کند و اسم فایل را با ساعت در پوشه‌ی recordings می‌گذارد. یک صفحه‌ی وب هم فهرست آخرین ویدئوها را نشان می‌دهد.',
    modules: ['Raspberry Pi 4 Model B', 'PIR HC-SR501', 'دوربین Raspberry Pi Camera v2', 'کارت microSD 32GB', 'منبع ۵ ولت ۳ آمپر'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 2 5V', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pi', fromPin: 'Pin 6 GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pi', fromPin: 'Pin 11 GPIO17', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'Pi', fromPin: 'Pin 1 3V3', to: 'CAMERA', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'CAMERA', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'PIR را وصل کن', d: 'VCC به پایه‌ی ۲ (۵ ولت)، GND به پایه‌ی ۶ و OUT به پایه‌ی ۱۱ (GPIO17). سنسور ۵۰ ثانیه برای کالیبراسیون اولیه وقت می‌خواهد.' },
      { t: 'دوربین را فعال کن', d: 'فلت دوربین را به CSI ببند و در raspi-config گزینه‌ی Camera را فعال کن. با libcamera-hello تصویر را ببین.' },
      { t: 'کتابخانه را نصب کن', d: 'sudo pip3 install gpiozero flask را اجرا کن. ابزار libcamera-vid باید نصب باشد (روی سیستم‌عامل‌های تازه هست).' },
      { t: 'ضبط حرکت را بساز', d: 'با GPIO.wait_for_edge یا حلقه‌ی خواندن PIR، در حرکت یک ویدئوی ۱۰ ثانیه‌ای با libcamera-vid -t 10000 ضبط کن و در پوشه‌ی recordings با نام تاریخ و ساعت ذخیره کن.' },
      { t: 'صفحه‌ی فهرست ویدئوها', d: 'با Flask یک صفحه بساز که فایل‌های پوشه‌ی recordings را به ترتیب تازه‌ترین نشان دهد و هر کدام را در مرورگر پخش کند.' }
    ],
    code: `# ضبط ویدئوی حرکت با PIR و دوربین — رزبری پای
# نصب: sudo pip3 install gpiozero flask
import os, time, subprocess
from datetime import datetime
from gpiozero import MotionSensor
from flask import Flask, send_from_directory

pir = MotionSensor(17)
app = Flask(__name__)
os.makedirs("recordings", exist_ok=True)
last = 0

def record():
    name = datetime.now().strftime("%Y%m%d-%H%M%S.mp4")
    path = os.path.join("recordings", name)
    subprocess.run(["libcamera-vid", "-t", "10000", "--width", "1280",
                    "--height", "720", "-o", path], check=False)
    print("saved", path)

@app.route("/")
def index():
    files = sorted(os.listdir("recordings"), reverse=True)[:20]
    links = "".join(f'<li><a href="/vid/{f}" style="color:#8fb0ff">{f}</a></li>' for f in files)
    return f"""<html lang="fa" dir="rtl"><head><meta charset="utf-8">
    <title>ویدئوهای حرکت</title></head>
    <body style="background:#0b111c;color:#eef4ff;font-family:sans-serif;padding:20px">
    <h1>ویدئوهای حرکت</h1><ul>{links}</ul></body></html>"""

@app.route("/vid/<name>")
def vid(name):
    return send_from_directory("recordings", name)

if __name__ == "__main__":
    import threading
    def loop():
        global last
        while True:
            pir.wait_for_motion()
            if time.time() - last > 15:
                last = time.time()
                record()
            time.sleep(1)
    threading.Thread(target=loop, daemon=True).start()
    app.run(host="0.0.0.0", port=8080)`
  },
  {
    id: 'raspi-gpio-button-led',
    t: 'چراغ هوشمند با دکمه و LED روی رزبری پای',
    icon: '🔴',
    level: 'مبتدی',
    board: 'Raspberry Pi 4 Model B',
    time: '۲۵ دقیقه',
    scene: 'iotpibutton',
    desc: 'ساده‌ترین پروژه‌ی رزبری پای: یک دکمه و یک LED. با هر فشار دکمه، وضعیت LED عوض می‌شود و در ترمینال چاپ می‌شود. شروع خوبی برای یاد گرفتن gpiozero است.',
    modules: ['Raspberry Pi 4 Model B', 'LED سبز', 'مقاومت ۲۲۰ اهم', 'کلید فشاری 6x6', 'کارت microSD 16GB'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 11 GPIO17', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'LED', toPin: '-', color: '#8a93a6' },
      { from: 'Pi', fromPin: 'Pin 13 GPIO27', to: 'BTN', toPin: '1', color: '#ffd23f' },
      { from: 'Pi', fromPin: 'Pin 6 GND', to: 'BTN', toPin: '2', color: '#8a93a6' }
    ],
    steps: [
      { t: 'LED را وصل کن', d: 'پایه‌ی ۱۱ (GPIO17) با مقاومت ۲۲۰ اهم به پایه‌ی مثبت LED (پایه‌ی بلند) و پایه‌ی کوتاه به پایه‌ی ۹ (GND).' },
      { t: 'دکمه را وصل کن', d: 'یک سر دکمه به پایه‌ی ۱۳ (GPIO27) و سر دیگر به پایه‌ی ۶ (GND). با تنظیم pull_up در کد، مقاومت داخلی برد فعال می‌شود.' },
      { t: 'کتابخانه را نصب کن', d: 'sudo pip3 install gpiozero را اجرا کن. روی Raspberry Pi OS این کتابخانه معمولاً از قبل نصب است.' },
      { t: 'کد را اجرا کن', d: 'اسکریپت را با python3 button_led.py اجرا کن و دکمه را فشار بده؛ LED باید روشن و خاموش شود.' },
      { t: 'خاموشی تمیز', d: 'با Ctrl+C برنامه را ببند. کد را طوری بنویس که در پایان LED خاموش شود و پایه‌ها آزاد بمانند.' }
    ],
    code: `# چراغ هوشمند با دکمه و LED — رزبری پای
# نصب: sudo pip3 install gpiozero
from gpiozero import LED, Button
from signal import pause

led = LED(17)
button = Button(27, pull_up=True, bounce_time=0.1)
state = {"on": False}

def toggle():
    state["on"] = not state["on"]
    if state["on"]:
        led.on()
    else:
        led.off()
    print("LED", "ON" if state["on"] else "OFF")

button.when_pressed = toggle
try:
    pause()
finally:
    led.off()`
  },
  {
    id: 'pico-w-led-web',
    t: 'LED روشن/خاموش با وب‌سرور Pico W (MicroPython)',
    icon: '🟢',
    level: 'مبتدی',
    board: 'Raspberry Pi Pico W',
    time: '۳۵ دقیقه',
    scene: 'iotpicoweb',
    desc: 'اولین پروژه‌ی اینترنت اشیا روی Raspberry Pi Pico W: برد به وای‌فای وصل می‌شود و یک وب‌سرور کوچک روی پورت ۸۰ می‌سازد که با دکمه‌هایش LED داخلی را روشن و خاموش می‌کند.',
    modules: ['Raspberry Pi Pico W', 'LED داخلی برد', 'کابل Micro-USB', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'LED', to: 'LEDBUILTIN', toPin: '+', color: '#34c97a' }
    ],
    steps: [
      { t: 'MicroPython را روی Pico نصب کن', d: 'فایل UF2 رسمی MicroPython برای Pico W را دانلود کن. دکمه‌ی BOOTSEL را نگه دار و USB را وصل کن، بعد فایل را روی درایو RPI-RP2 بریز.' },
      { t: 'محیط را آماده کن', d: 'با Thonny (یا mpremote) به Pico وصل شو. در Thonny مفسر را MicroPython (Raspberry Pi Pico) انتخاب کن.' },
      { t: 'شبکه را در کد بگذار', d: 'نام و رمز وای‌فای را در SSID و PASSWORD بنویس. کد با network.WLAN به شبکه وصل می‌شود و IP را چاپ می‌کند.' },
      { t: 'وب‌سرور را اجرا کن', d: 'با socket یک سرور روی پورت ۸۰ باز کن که درخواست /led/on و /led/off را پردازش کند و HTML ساده‌ای با دو دکمه برگرداند.' },
      { t: 'از مرورگر تست کن', d: 'IP چاپ‌شده را در مرورگر موبایل یا کامپیوتر همان شبکه باز کن و دکمه‌ها را بزن؛ LED داخلی برد باید عوض شود.' }
    ],
    code: `# LED روشن/خاموش با وب‌سرور — Raspberry Pi Pico W (MicroPython)
import network, socket
from machine import Pin

SSID = "YOUR_WIFI"
PASSWORD = "YOUR_PASS"
led = Pin("LED", Pin.OUT)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(SSID, PASSWORD)
while not wlan.isconnected():
    pass
print("IP:", wlan.ifconfig()[0])

PAGE = """<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<title>Pico W LED</title></head>
<body style="background:#0b111c;color:#eef4ff;text-align:center;font-family:sans-serif;padding:40px">
<h1>LED Pico W</h1>
<p><a href="/led/on" style="font-size:26px;color:#34c97a">روشن</a> |
   <a href="/led/off" style="font-size:26px;color:#f2635a">خاموش</a></p>
<p>state: {state}</p></body></html>"""

srv = socket.socket()
srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
srv.bind(("0.0.0.0", 80))
srv.listen(2)

while True:
    conn, addr = srv.accept()
    req = conn.recv(1024).decode()
    if "/led/on" in req:
        led.on()
    elif "/led/off" in req:
        led.off()
    html = PAGE.format(state="ON" if led.value() else "OFF")
    conn.send("HTTP/1.1 200 OK\\r\\nContent-Type: text/html; charset=utf-8\\r\\n\\r\\n" + html)
    conn.close()`
  },
  {
    id: 'pico-w-dht-mqtt',
    t: 'دما و رطوبت با Pico W و ارسال به MQTT',
    icon: '📡',
    level: 'متوسط',
    board: 'Raspberry Pi Pico W',
    time: '۵۰ دقیقه',
    scene: 'iotpicomqtt',
    desc: 'Pico W با DHT22 دما و رطوبت را می‌خواند و هر ۱۰ ثانیه به سرور MQTT می‌فرستد. می‌شود همین را با Node-RED یا Home Assistant نمایش داد.',
    modules: ['Raspberry Pi Pico W', 'DHT22 Temperature Humidity Sensor', 'مقاومت ۱۰ کیلو‌اهم', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO2', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 10k', fromPin: '2', to: 'Pico', toPin: '3V3(OUT)', color: '#e04a4a' }
    ],
    steps: [
      { t: 'MicroPython را نصب کن', d: 'فایل UF2 رسمی Pico W را با نگه‌داشتن BOOTSEL روی برد بریز و با Thonny وصل شو.' },
      { t: 'سنسور را وصل کن', d: 'VCC به پایه‌ی 3V3(OUT) (پایه‌ی ۳۶ برد)، GND به GND (پایه‌ی ۳۸) و DATA به GPIO2 (پایه‌ی ۴). پول‌آپ ۱۰ کیلو‌اهم بین DATA و 3V3 بگذار.' },
      { t: 'کتابخانه‌ها را بریز', d: 'dht.py و umqtt.simple را از طریق Thonny (Tools → Manage packages) یا کپی فایل روی برد نصب کن.' },
      { t: 'شبکه و MQTT را تنظیم کن', d: 'SSID و رمز و آدرس سرور MQTT را در کد بگذار. برد به وای‌فای وصل می‌شود و با umqtt.simple به بروکر وصل می‌شود.' },
      { t: 'ارسال و بررسی', d: 'هر ۱۰ ثانیه دما و رطوبت را به تاپیک home/pico/temp و home/pico/hum بفرست و با MQTT Explorer یا Node-RED ببین.' }
    ],
    code: `# دما و رطوبت با Pico W و ارسال به MQTT (MicroPython)
# نصب: dht.py و umqtt.simple روی برد
import network, time
from machine import Pin
import dht
from umqtt.simple import MQTTClient

SSID = "YOUR_WIFI"
PASSWORD = "YOUR_PASS"
MQTT_HOST = "192.168.1.10"
sensor = dht.DHT22(Pin(2))

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(SSID, PASSWORD)
while not wlan.isconnected():
    pass
print("IP:", wlan.ifconfig()[0])

client = MQTTClient("pico-w-dht", MQTT_HOST, port=1883)
client.connect()

while True:
    try:
        sensor.measure()
        t = sensor.temperature()
        h = sensor.humidity()
        client.publish("home/pico/temp", str(t))
        client.publish("home/pico/hum", str(h))
        print("T=%.1f H=%.1f" % (t, h))
    except Exception as e:
        print("read error", e)
    time.sleep(10)`
  },
  {
    id: 'pico-w-oled-clock',
    t: 'ساعت با نمایشگر OLED روی Pico W',
    icon: '🕰️',
    level: 'متوسط',
    board: 'Raspberry Pi Pico W',
    time: '۵۰ دقیقه',
    scene: 'iotpicoclock',
    desc: 'Pico W ساعت را از اینترنت (NTP) می‌گیرد و روی OLED SSD1306 با فونت بزرگ نشان می‌دهد. پایه‌ی کار با I²C در MicroPython و کار با نمایشگر.',
    modules: ['Raspberry Pi Pico W', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO4', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'Pico', fromPin: 'GPIO5', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'OLED را وصل کن', d: 'VCC به 3V3(OUT) (پایه‌ی ۳۶)، GND به GND (پایه‌ی ۳۸)، SDA به GPIO4 (پایه‌ی ۶) و SCL به GPIO5 (پایه‌ی ۷).' },
      { t: 'کتابخانه‌ی نمایشگر را بریز', d: 'کتابخانه‌ی ssd1306.py را با Thonny در پوشه‌ی برد بگذار. I²C0 با SDA=GPIO4 و SCL=GPIO5 ساخته می‌شود.' },
      { t: 'ساعت را از اینترنت بگیر', d: 'با ntptime.settime() ساعت را از سرور NTP بگیر. چون ساعت UTC است، برای ایران ۳.۵ ساعت اضافه کن (12600 ثانیه).' },
      { t: 'صفحه را چیدمان کن', d: 'ساعت را با فونت بزرگ وسط و تاریخ را پایین بگذار. هر ثانیه صفحه را تازه کن و از پرش جلوگیری کن.' },
      { t: 'تست بدون اینترنت', d: 'اگر وای‌فای نبود، ساعت داخلی برد از زمان آخر ادامه می‌دهد. بعد از وصل شدن دوباره، زمان را هم‌زمان کن.' }
    ],
    code: `# ساعت با نمایشگر OLED — Raspberry Pi Pico W (MicroPython)
import network, ntptime, time
from machine import Pin, I2C
from ssd1306 import SSD1306_I2C

SSID = "YOUR_WIFI"
PASSWORD = "YOUR_PASS"

i2c = I2C(0, sda=Pin(4), scl=Pin(5), freq=400000)
oled = SSD1306_I2C(128, 64, i2c)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(SSID, PASSWORD)
while not wlan.isconnected():
    pass
ntptime.settime()
print("time synced")

while True:
    t = time.localtime(time.time() + 12600)   # UTC+3:30
    hh, mm, ss = t[3], t[4], t[5]
    oled.fill(0)
    oled.text("Pico W clock", 20, 0)
    oled.text("%02d:%02d:%02d" % (hh, mm, ss), 14, 28)
    oled.text("%02d/%02d/%04d" % (t[2], t[1], t[0]), 24, 50)
    oled.show()
    time.sleep(0.5)`
  },
  {
    id: 'pico-w-relay-web',
    t: 'کنترل رله با وب‌سرور Pico W',
    icon: '💡',
    level: 'متوسط',
    board: 'Raspberry Pi Pico W',
    time: '۴۵ دقیقه',
    scene: 'iotpicorelay',
    desc: 'Pico W رله‌ای را از طریق وب روشن و خاموش می‌کند. صفحه‌ی وب وضعیت رله را نشان می‌دهد و دکمه‌ی فیزیکی هم روی برد هست. برای چراغ یا پمپ آب.',
    modules: ['Raspberry Pi Pico W', 'ماژول رله ۵ ولت', 'کلید فشاری 6x6', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO15', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'Pico', fromPin: 'VBUS', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO14', to: 'BTN', toPin: '1', color: '#ffd23f' },
      { from: 'Pico', fromPin: 'GND', to: 'BTN', toPin: '2', color: '#8a93a6' }
    ],
    steps: [
      { t: 'رله را وصل کن', d: 'IN رله به GPIO15 (پایه‌ی ۲۰)، VCC به VBUS (۵ ولت) و GND به GND. اگر رله با سطح پایین فعال می‌شود، منطق کد را برگردان.' },
      { t: 'دکمه‌ی فیزیکی را بگذار', d: 'یک سر دکمه به GPIO14 (پایه‌ی ۱۹) و سر دیگر به GND. با Pin(14, Pin.IN, Pin.PULL_UP) خوانده می‌شود.' },
      { t: 'وب‌سرور را بساز', d: 'با socket یک سرور روی پورت ۸۰ باز کن و مسیرهای /relay/on و /relay/off را پردازش کن. صفحه‌ی HTML وضعیت را نشان بدهد.' },
      { t: 'وضعیت را نگه دار', d: 'وضعیت رله را در یک متغیر نگه دار و در هر دو حالت (وب و دکمه) به‌روزش کن تا صفحه همیشه درست باشد.' },
      { t: 'سمت ۲۲۰ ولت را ایمن ببند', d: 'بار ۲۲۰ ولتی را فقط با برق قطع‌شده به کنتاکت رله وصل کن و همه را در جعبه‌ی عایق با فیوز بگذار.' }
    ],
    code: `# کنترل رله با وب‌سرور — Raspberry Pi Pico W (MicroPython)
import network, socket
from machine import Pin

SSID = "YOUR_WIFI"
PASSWORD = "YOUR_PASS"
relay = Pin(15, Pin.OUT, value=0)
button = Pin(14, Pin.IN, Pin.PULL_UP)
state = {"on": False}

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(SSID, PASSWORD)
while not wlan.isconnected():
    pass
print("IP:", wlan.ifconfig()[0])

PAGE = """<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<title>رله Pico W</title></head>
<body style="background:#0b111c;color:#eef4ff;text-align:center;font-family:sans-serif;padding:40px">
<h1>کنترل رله</h1>
<h2 style="color:{color}">{state}</h2>
<p><a href="/on" style="font-size:24px;color:#34c97a">روشن</a> |
   <a href="/off" style="font-size:24px;color:#f2635a">خاموش</a></p></body></html>"""

def set_state(on):
    state["on"] = on
    relay.value(1 if on else 0)

srv = socket.socket()
srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
srv.bind(("0.0.0.0", 80))
srv.listen(2)

while True:
    if button.value() == 0:
        set_state(not state["on"])
        while button.value() == 0:
            pass
    conn, addr = srv.accept()
    req = conn.recv(1024).decode()
    if "/on" in req:
        set_state(True)
    elif "/off" in req:
        set_state(False)
    html = PAGE.format(state="روشن" if state["on"] else "خاموش",
                       color="#34c97a" if state["on"] else "#f2635a")
    conn.send("HTTP/1.1 200 OK\\r\\nContent-Type: text/html; charset=utf-8\\r\\n\\r\\n" + html)
    conn.close()`
  },
  {
    id: 'pico-w-pir-alarm',
    t: 'هشدار حرکت با Pico W و بوق',
    icon: '🚨',
    level: 'مبتدی',
    board: 'Raspberry Pi Pico W',
    time: '۳۵ دقیقه',
    scene: 'iotpicopir',
    desc: 'سنسور PIR حرکت را می‌بیند و Pico W بوق می‌زند و LED روشن می‌کند. اگر به وای‌فای وصل باشد، پیام هم از طریق وب می‌شود دید. پروژه‌ی کوچک و کامل برای شروع.',
    modules: ['Raspberry Pi Pico W', 'PIR HC-SR501', 'بوق فعال ۵ ولت', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO16', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'Pico', fromPin: 'GPIO17', to: 'BUZZER', toPin: '+', color: '#ffd23f' },
      { from: 'Pico', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO18', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' }
    ],
    steps: [
      { t: 'سنسور PIR را وصل کن', d: 'VCC به VBUS (۵ ولت)، GND به GND و OUT به GPIO16 (پایه‌ی ۲۱). سنسور ۵۰ ثانیه کالیبراسیون اولیه می‌خواهد.' },
      { t: 'بوق و LED را وصل کن', d: 'بوق مثبت به GPIO17 و منفی به GND. LED از طریق مقاومت ۲۲۰ اهم به GPIO18. بوق فعال با سطح بالا صدا می‌دهد.' },
      { t: 'حلقه‌ی پایش را بنویس', d: 'در حلقه، وضعیت PIR را بخوان. اگر حرکت بود، بوق و LED را برای چند ثانیه روشن کن و بعد خاموش.' },
      { t: 'زمان هشدار را تنظیم کن', d: 'مدت هشدار را ۵ ثانیه بگذار تا بوق پیوسته نزند. با پتانسیومتر روی PIR حساسیت و زمان را تنظیم کن.' },
      { t: 'تست نهایی', d: 'از جلوی سنسور رد شو و ببین بوق می‌زند. اگر در هوای گرم هشدار الکی داد، حساسیت را کم کن.' }
    ],
    code: `# هشدار حرکت با PIR — Raspberry Pi Pico W (MicroPython)
import time
from machine import Pin

pir = Pin(16, Pin.IN)
buzzer = Pin(17, Pin.OUT, value=0)
led = Pin(18, Pin.OUT, value=0)
ALARM_MS = 5000

print("warming up 50s...")
time.sleep(50)
print("armed")

while True:
    if pir.value() == 1:
        print("motion detected!")
        buzzer.value(1)
        led.value(1)
        time.sleep_ms(ALARM_MS)
        buzzer.value(0)
        led.value(0)
    time.sleep_ms(100)`
  },
  {
    id: 'pico-w-ultrasonic',
    t: 'فاصله‌سنج اولتراسونیک با Pico W و LED',
    icon: '📏',
    level: 'مبتدی',
    board: 'Raspberry Pi Pico W',
    time: '۳۵ دقیقه',
    scene: 'iotpicoultra',
    desc: 'سنسور HC-SR04 فاصله را می‌سنجد و Pico W آن را روی سریال و LED نشان می‌دهد: هرچه نزدیک‌تر، چشمک LED تندتر. پایه‌ی ربات‌های مانع‌یاب.',
    modules: ['Raspberry Pi Pico W', 'سنسور اولتراسونیک HC-SR04', 'LED قرمز', 'مقاومت ۱ کیلو و ۲ کیلو (تقسیم ولتاژ)', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'HC-SR04', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO3', to: 'HC-SR04', toPin: 'TRIG', color: '#ffd23f' },
      { from: 'HC-SR04', fromPin: 'ECHO', to: 'R1 1k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 1k', fromPin: '2', to: 'Pico', toPin: 'GPIO2', color: '#ffd23f' },
      { from: 'R1 1k', fromPin: '2', to: 'R2 2k', toPin: '1', color: '#8a93a6' },
      { from: 'R2 2k', fromPin: '2', to: 'Pico', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO15', to: 'R3 220', toPin: '1', color: '#ffd23f' },
      { from: 'R3 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'VCC به VBUS (۵ ولت)، GND به GND، TRIG به GPIO3 (پایه‌ی ۵) و ECHO با تقسیم‌کننده‌ی ۱k/۲k به GPIO2 (پایه‌ی ۴). پایه‌های Pico فقط ۳.۳ ولت را تحمل می‌کنند.' },
      { t: 'LED را وصل کن', d: 'LED از طریق مقاومت ۲۲۰ اهم به GPIO15 (پایه‌ی ۲۰) و کاتد به GND.' },
      { t: 'فاصله را اندازه بگیر', d: 'یک پالس ۱۰ میکروثانیه‌ای به TRIG بده و زمان ECHO را با time_pulse_us بخوان. فاصله = زمان ÷ ۵۸ (سانتی‌متر).' },
      { t: 'چشمک هوشمند را بساز', d: 'هرچه فاصله کمتر، فاصله‌ی چشمک LED کمتر شود. اگر فاصله کمتر از ۱۰ سانتی‌متر شد، LED پیوسته روشن بماند.' },
      { t: 'تست با دست', d: 'دستت را جلوی سنسور ببر و ببین عدد روی سریال و سرعت چشمک تغییر می‌کند.' }
    ],
    code: `# فاصله‌سنج اولتراسونیک — Raspberry Pi Pico W (MicroPython)
import time
from machine import Pin, time_pulse_us

trig = Pin(3, Pin.OUT)
echo = Pin(2, Pin.IN)
led = Pin(15, Pin.OUT, value=0)

def distance_cm():
    trig.low()
    time.sleep_us(2)
    trig.high()
    time.sleep_us(10)
    trig.low()
    us = time_pulse_us(echo, 1, 30000)
    if us < 0:
        return -1
    return us / 58.0

while True:
    d = distance_cm()
    print("dist=%.1f cm" % d)
    if d < 0:
        led.value(0)
    elif d < 10:
        led.value(1)
    elif d < 50:
        delay = int(d * 4)
        led.value(1)
        time.sleep_ms(delay)
        led.value(0)
        time.sleep_ms(delay)
    else:
        led.value(0)
    time.sleep_ms(100)`
  },
  {
    id: 'pico-w-temp-log',
    t: 'ثبت دمای اتاق روی کارت SD با Pico W',
    icon: '💾',
    level: 'متوسط',
    board: 'Raspberry Pi Pico W',
    time: '۵۰ دقیقه',
    scene: 'iotpicosd',
    desc: 'Pico W هر ۱۰ دقیقه دمای اتاق را از DHT22 می‌خواند و در فایل CSV روی کارت SD می‌نویسد. کارت را در کامپیوتر باز می‌کنی و نمودار دمای روز را می‌بینی.',
    modules: ['Raspberry Pi Pico W', 'DHT22 Temperature Humidity Sensor', 'ماژول کارت SD (SPI)', 'کارت microSD 8GB', 'مقاومت ۱۰ کیلو‌اهم'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO2', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 10k', fromPin: '2', to: 'Pico', toPin: '3V3(OUT)', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GPIO19', to: 'SD', toPin: 'MOSI', color: '#5b8cff' },
      { from: 'Pico', fromPin: 'GPIO16', to: 'SD', toPin: 'MISO', color: '#5b8cff' },
      { from: 'Pico', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: '#9b5de5' },
      { from: 'Pico', fromPin: 'GPIO17', to: 'SD', toPin: 'CS', color: '#ffd23f' },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'SD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'SD', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'کارت SD را روی SPI1 ببند', d: 'MOSI به GPIO19 (پایه‌ی ۲۵)، MISO به GPIO16 (پایه‌ی ۲۱)، SCK به GPIO18 (پایه‌ی ۲۴) و CS به GPIO17 (پایه‌ی ۲۲). کارت را FAT32 فرمت کن.' },
      { t: 'سنسور را وصل کن', d: 'VCC به 3V3(OUT)، GND به GND و DATA به GPIO2 با پول‌آپ ۱۰ کیلو‌اهم به 3V3.' },
      { t: 'کتابخانه‌ها را بریز', d: 'dht.py را با Thonny نصب کن. MicroPython درایور کارت SD دارد (sdcard.py) که باید روی برد کپی شود.' },
      { t: 'فایل و بازه‌ی ثبت را بساز', d: 'فایل temp.csv را باز کن و هر ۱۰ دقیقه یک خط «تاریخ,ساعت,دما,رطوبت» بنویس. بعد از هر نوشتن فایل را ببند تا داده نپرد.' },
      { t: 'نمودار را ببین', d: 'کارت را در کامپیوتر بگذار و فایل CSV را در Excel یا Google Sheets باز کن و نمودار دما را بکش.' }
    ],
    code: `# ثبت دما روی کارت SD — Raspberry Pi Pico W (MicroPython)
# نصب: dht.py و sdcard.py روی برد
import time
from machine import Pin, SPI
import dht
import os

sensor = dht.DHT22(Pin(2))
spi = SPI(1, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
sd = None

try:
    from sdcard import SDCard
    sd = SDCard(spi, Pin(17))
    os.mount(sd, "/sd")
    print("SD mounted")
except Exception as e:
    print("SD error", e)

def log_line(line):
    try:
        with open("/sd/temp.csv", "a") as f:
            f.write(line + "\\n")
    except Exception as e:
        print("write error", e)

log_line("date,time,temp,hum")
while True:
    try:
        sensor.measure()
        t = time.localtime()
        stamp = "%04d-%02d-%02d,%02d:%02d" % (t[0], t[1], t[2], t[3], t[4])
        log_line("%s,%.1f,%.1f" % (stamp, sensor.temperature(), sensor.humidity()))
        print("logged", stamp)
    except Exception as e:
        print("read error", e)
    time.sleep(600)`
  },
  {
    id: 'pico-w-rfid-lock',
    t: 'قفل RFID با Pico W و سروو',
    icon: '🪪',
    level: 'متوسط',
    board: 'Raspberry Pi Pico W',
    time: '۶۰ دقیقه',
    scene: 'iotpicorfid',
    desc: 'ماژول RFID RC522 روی SPI کارت‌ها را می‌خواند و Pico W با کارت مجاز سروو قفل را باز می‌کند. کارت ناشناس باعث قفل و پیام روی LED می‌شود.',
    modules: ['Raspberry Pi Pico W', 'ماژول RFID RC522', 'سروو SG90', 'کارت RFID 13.56MHz', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'RC522', toPin: '3.3V', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO19', to: 'RC522', toPin: 'MOSI', color: '#5b8cff' },
      { from: 'Pico', fromPin: 'GPIO16', to: 'RC522', toPin: 'MISO', color: '#5b8cff' },
      { from: 'Pico', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: '#9b5de5' },
      { from: 'Pico', fromPin: 'GPIO17', to: 'RC522', toPin: 'SDA', color: '#ffd23f' },
      { from: 'Pico', fromPin: 'VBUS', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO15', to: 'SERVO', toPin: 'PWM', color: '#ffd23f' }
    ],
    steps: [
      { t: 'RC522 را روی SPI0 وصل کن', d: '3.3V به 3V3(OUT)، GND به GND، MOSI به GPIO19، MISO به GPIO16، SCK به GPIO18 و SDA(CS) به GPIO17. RC522 فقط ۳.۳ ولت را تحمل می‌کند.' },
      { t: 'سروو را وصل کن', d: 'سیم قرمز سروو به VBUS (۵ ولت)، مشکی به GND و نارنجی به GPIO15 (پایه‌ی ۲۰). سروو را از منبع ۵ ولت جدا تغذیه کن.' },
      { t: 'کتابخانه‌ی RC522 را بریز', d: 'کتابخانه‌ی mfrc522.py را با Thonny روی برد بگذار و SPI را با پایه‌های بالا بساز.' },
      { t: 'کارت مجاز را ثبت کن', d: 'کارت را نزدیک ماژول بگیر و UID آن را در سریال ببین. همان UID را در کد به‌عنوان کارت مجاز بگذار.' },
      { t: 'باز و بسته‌کردن قفل', d: 'با کارت مجاز سروو را به ۹۰ درجه ببر و بعد از ۵ ثانیه به ۰ برگردان. کارت ناشناس باید فقط LED هشدار بدهد.' }
    ],
    code: `# قفل RFID با RC522 و سروو — Raspberry Pi Pico W (MicroPython)
# نصب: mfrc522.py روی برد
import time
from machine import Pin, SPI, PWM
from mfrc522 import MFRC522

spi = SPI(0, baudrate=1000000, polarity=0, phase=0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
rdr = MFRC522(spi, Pin(17))
servo = PWM(Pin(15))
servo.freq(50)
ALLOWED = ["0x12,0x34,0x56,0x78"]    # UID کارت مجاز را اینجا بگذار

def set_angle(deg):
    duty = int(1638 + (8192 - 1638) * deg / 180)   # 0.5ms تا 2.5ms روی 50Hz
    servo.duty_u16(duty)

def read_uid():
    (stat, tag_type) = rdr.request(rdr.REQIDL)
    if stat == rdr.OK:
        (stat, raw_uid) = rdr.anticoll()
        if stat == rdr.OK:
            return "0x%02x,0x%02x,0x%02x,0x%02x" % (raw_uid[0], raw_uid[1], raw_uid[2], raw_uid[3])
    return None

set_angle(0)
while True:
    uid = read_uid()
    if uid:
        print("card:", uid)
        if uid in ALLOWED:
            print("ACCESS")
            set_angle(90)
            time.sleep(5)
            set_angle(0)
        else:
            print("DENIED")
        time.sleep(1)
    time.sleep_ms(100)`
  },
  {
    id: 'uno-blink-lcd',
    t: 'سلام دنیای آردوینو: LED و متن روی LCD',
    icon: '👋',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۲۵ دقیقه',
    scene: 'iotunolcd',
    desc: 'اولین پروژه‌ی آردوینو: یک LED چشمک می‌زند و روی LCD 16x2 نوشته «سلام» نشان داده می‌شود. با پتانسیومتر کنتراست LCD تنظیم می‌شود.',
    modules: ['Arduino UNO R3', 'LCD 16x2 I2C', 'LED قرمز', 'مقاومت ۲۲۰ اهم', 'پتانسیومتر ۱۰ کیلو‌اهم', 'کابل USB'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' },
      { from: 'UNO', fromPin: 'GND', to: 'LED', toPin: '-', color: '#8a93a6' }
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
    icon: '🌡️',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۳۰ دقیقه',
    scene: 'iotunodht',
    desc: 'سنسور DHT22 دما و رطوبت را می‌خواند و آردوینو آن را روی LCD 16x2 نشان می‌دهد. اگر دما از حد گذشت، LED قرمز روشن می‌شود.',
    modules: ['Arduino UNO R3', 'DHT22 Temperature Humidity Sensor', 'LCD 16x2 I2C', 'LED قرمز', 'مقاومت ۱۰ کیلو و ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D2', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 10k', fromPin: '2', to: 'UNO', toPin: '5V', color: '#e04a4a' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' },
      { from: 'UNO', fromPin: 'D9', to: 'R2 220', toPin: '1', color: '#ffd23f' },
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
    icon: '📏',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۳۰ دقیقه',
    scene: 'iotunoultra',
    desc: 'سنسور HC-SR04 فاصله را می‌سنجد و آردوینو آن را روی LCD نشان می‌دهد. اگر چیزی از ۲۰ سانتی‌متر نزدیک‌تر شد، بوق می‌زند؛ پایه‌ی ربات‌های مانع‌یاب.',
    modules: ['Arduino UNO R3', 'سنسور اولتراسونیک HC-SR04', 'LCD 16x2 I2C', 'بوق فعال ۵ ولت', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D9', to: 'HC-SR04', toPin: 'TRIG', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D10', to: 'HC-SR04', toPin: 'ECHO', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: '#8a93a6' }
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
    icon: '🚨',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۲۵ دقیقه',
    scene: 'iotunopir',
    desc: 'سنسور PIR حرکت را می‌بیند و آردوینو بوق و LED را روشن می‌کند. یک دیپ‌سوئیچ یا جی‌پر می‌تواند حالت شبانه (فقط LED) را فعال کند.',
    modules: ['Arduino UNO R3', 'PIR HC-SR501', 'بوق فعال ۵ ولت', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D2', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: '#ffd23f' },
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
    icon: '🌱',
    level: 'متوسط',
    board: 'Arduino UNO R3',
    time: '۴۵ دقیقه',
    scene: 'iotunosoil',
    desc: 'سنسور رطوبت خاک خشک بودن گلدان را می‌فهمد و آردوینو با رله پمپ آب کوچک را روشن می‌کند. LCD درصد رطوبت را نشان می‌دهد و پمپ تا رسیدن به حد کافی آب می‌دهد.',
    modules: ['Arduino UNO R3', 'سنسور رطوبت خاک (Capacitive)', 'ماژول رله ۵ ولت', 'پمپ آب کوچک ۵ ولت', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'SOIL', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A0', to: 'SOIL', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D7', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'RELAY', fromPin: 'COM', to: 'PSU', toPin: '+5V', color: '#f4a259' },
      { from: 'RELAY', fromPin: 'NO', to: 'PUMP', toPin: '+', color: '#f4a259' },
      { from: 'PUMP', fromPin: '-', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '📺',
    level: 'متوسط',
    board: 'Arduino UNO R3',
    time: '۴۰ دقیقه',
    scene: 'iotunoir',
    desc: 'گیرنده‌ی IR کد دکمه‌های ریموت را می‌خواند و آردوینو با آن رله را روشن و خاموش می‌کند. دو دکمه برای روشن و خاموش و یک دکمه برای تغییر حالت.',
    modules: ['Arduino UNO R3', 'ماژول گیرنده IR TSOP1738', 'ریموت IR', 'ماژول رله ۵ ولت', 'LED سبز'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'IRRX', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'IRRX', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D2', to: 'IRRX', toPin: 'OUT', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D8', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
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
    icon: '🔁',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۳۵ دقیقه',
    scene: 'iotunostep',
    desc: 'موتور پله‌ای ۲۸BYJ-48 با درایور ULN2003 چرخانده می‌شود. آردوینو با دو دکمه موتور را جلو و عقب می‌برد و با پتانسیومتر سرعت را تنظیم می‌کند.',
    modules: ['Arduino UNO R3', 'موتور پله‌ای 28BYJ-48', 'درایور ULN2003', 'پتانسیومتر ۱۰ کیلو‌اهم', 'دو کلید فشاری 6x6'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'ULN2003', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'ULN2003', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D8', to: 'ULN2003', toPin: 'IN1', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D9', to: 'ULN2003', toPin: 'IN2', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D10', to: 'ULN2003', toPin: 'IN3', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D11', to: 'ULN2003', toPin: 'IN4', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: '#8a93a6' },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A0', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D2', to: 'BTN1', toPin: '1', color: '#34c97a' },
      { from: 'UNO', fromPin: 'D3', to: 'BTN2', toPin: '1', color: '#34c97a' }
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
    icon: '🌈',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۲۵ دقیقه',
    scene: 'iotunorgb',
    desc: 'سه پتانسیومتر سه کانال رنگ RGB را تنظیم می‌کنند و آردوینو با PWM رنگ LED را تغییر می‌دهد. رنگ و مقدار هر کانال روی LCD نشان داده می‌شود.',
    modules: ['Arduino UNO R3', 'LED RGB (کاتد مشترک)', 'سه پتانسیومتر ۱۰ کیلو‌اهم', 'سه مقاومت ۲۲۰ اهم', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'RGB', toPin: 'R', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'D10', to: 'R2 220', toPin: '1', color: '#ffd23f' },
      { from: 'R2 220', fromPin: '2', to: 'RGB', toPin: 'G', color: '#34c97a' },
      { from: 'UNO', fromPin: 'D11', to: 'R3 220', toPin: '1', color: '#ffd23f' },
      { from: 'R3 220', fromPin: '2', to: 'RGB', toPin: 'B', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'GND', to: 'RGB', toPin: 'K', color: '#8a93a6' },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: '#8a93a6' },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A0', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🎛️',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۲۵ دقیقه',
    scene: 'iotunoservo',
    desc: 'پتانسیومتر زاویه‌ی سروو را تعیین می‌کند و آردوینو آن را بین ۰ تا ۱۸۰ درجه می‌چرخاند. زاویه روی LCD نشان داده می‌شود. ساده‌ترین پروژه‌ی موتور برای شروع.',
    modules: ['Arduino UNO R3', 'سروو SG90', 'پتانسیومتر ۱۰ کیلو‌اهم', 'LCD 16x2 I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D9', to: 'SERVO', toPin: 'PWM', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: '#8a93a6' },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A0', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🕰️',
    level: 'متوسط',
    board: 'Arduino UNO R3',
    time: '۳۵ دقیقه',
    scene: 'iotunoclk',
    desc: 'ماژول ساعت DS3231 زمان را با دقت بالا نگه می‌دارد، حتی وقتی برق قطع است. آردوینو ساعت و تاریخ را روی LCD 16x2 نشان می‌دهد و دو دکمه برای تنظیم دارد.',
    modules: ['Arduino UNO R3', 'DS3231 RTC Module', 'LCD 16x2 I2C', 'دو کلید فشاری 6x6', 'باتری سکه‌ای CR2032'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'DS3231', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'DS3231', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'DS3231', toPin: 'SCL', color: '#9b5de5' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' },
      { from: 'UNO', fromPin: 'D2', to: 'BTN1', toPin: '1', color: '#34c97a' },
      { from: 'UNO', fromPin: 'D3', to: 'BTN2', toPin: '1', color: '#34c97a' }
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
    icon: '🔥',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۳۵ دقیقه',
    scene: 'iotunomq2',
    desc: 'سنسور MQ-2 گاز (گاز شهری، دود، ال‌پی‌جی) را می‌سنجد. آردوینو مقدار را روی LCD نشان می‌دهد و اگر از حد گذشت، بوق و LED قرمز را روشن می‌کند.',
    modules: ['Arduino UNO R3', 'سنسور گاز MQ-2', 'بوق فعال ۵ ولت', 'LED قرمز', 'LCD 16x2 I2C', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'MQ-2', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'MQ-2', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A0', to: 'MQ-2', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🌙',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۳۰ دقیقه',
    scene: 'iotunoldr',
    desc: 'مقاومت نوری LDR تاریکی را می‌فهمد و آردوینو با رله چراغ را روشن می‌کند. یک مقدار آستانه با پتانسیومتر تنظیم می‌شود و روشن/خاموش با تاخیر (هیسترزیس) انجام می‌گیرد.',
    modules: ['Arduino UNO R3', 'فتوسل LDR', 'مقاومت ۱۰ کیلو‌اهم', 'ماژول رله ۵ ولت', 'پتانسیومتر ۱۰ کیلو‌اهم', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LDR', toPin: '1', color: '#e04a4a' },
      { from: 'LDR', fromPin: '2', to: 'UNO', toPin: 'A0', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'A0', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 10k', fromPin: '2', to: 'UNO', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: '5V', to: 'POT', toPin: '1', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'POT', toPin: '3', color: '#8a93a6' },
      { from: 'POT', fromPin: '2', to: 'UNO', toPin: 'A1', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D8', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '💧',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۳۵ دقیقه',
    scene: 'iotunowater',
    desc: 'سنسور سیمی سطح آب مقدار آنالوگ می‌دهد. آردوینو درصد پرشدگی مخزن را روی LCD نشان می‌دهد و در سطح کم با بوق هشدار می‌دهد.',
    modules: ['Arduino UNO R3', 'سنسور سطح آب سیمی', 'LCD 16x2 I2C', 'بوق فعال ۵ ولت', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'WATER', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'WATER', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A0', to: 'WATER', toPin: 'SIG', color: '#ffd23f' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: '+', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: '#8a93a6' }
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
    icon: '🔆',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۲۵ دقیقه',
    scene: 'iotunolm35',
    desc: 'سنسور LM35 دما را به ولتاژ خطی تبدیل می‌کند (۱۰ میلی‌ولت به ازای هر درجه). آردوینو دما را می‌خواند و LED RGB را از آبی (سرد) تا قرمز (گرم) رنگ می‌کند.',
    modules: ['Arduino UNO R3', 'سنسور LM35', 'LED RGB', 'سه مقاومت ۲۲۰ اهم', 'LCD 16x2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LM35', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LM35', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A0', to: 'LM35', toPin: 'OUT', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'RGB', toPin: 'R', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'D10', to: 'R2 220', toPin: '1', color: '#ffd23f' },
      { from: 'R2 220', fromPin: '2', to: 'RGB', toPin: 'G', color: '#34c97a' },
      { from: 'UNO', fromPin: 'D11', to: 'R3 220', toPin: '1', color: '#ffd23f' },
      { from: 'R3 220', fromPin: '2', to: 'RGB', toPin: 'B', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'GND', to: 'RGB', toPin: 'K', color: '#8a93a6' },
      { from: 'UNO', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🦾',
    level: 'پیشرفته',
    board: 'Arduino Mega 2560',
    time: '۹۰ دقیقه',
    scene: 'iotmegaarm',
    desc: 'بازوی رباتیک با چهار سروو (پایه، بازو، ساعد، پنجه) با آردوینو مگا ساخته می‌شود. چهار پتانسیومتر هر مفصل را کنترل می‌کند و وضعیت روی LCD نشان داده می‌شود.',
    modules: ['Arduino Mega 2560', 'چهار سروو MG996R', 'چهار پتانسیومتر ۱۰ کیلو‌اهم', 'LCD 20x4 I2C', 'منبع ۵ ولت ۶ آمپر'],
    wires: [
      { from: 'MEGA', fromPin: '5V', to: 'SERVOS', toPin: 'VCC', color: '#e04a4a' },
      { from: 'MEGA', fromPin: 'GND', to: 'SERVOS', toPin: 'GND', color: '#8a93a6' },
      { from: 'MEGA', fromPin: 'D9', to: 'SERVOS', toPin: 'BASE', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D10', to: 'SERVOS', toPin: 'SHOULDER', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D11', to: 'SERVOS', toPin: 'ELBOW', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D12', to: 'SERVOS', toPin: 'GRIPPER', color: '#ffd23f' },
      { from: 'MEGA', fromPin: '5V', to: 'POT', toPin: '1', color: '#e04a4a' },
      { from: 'MEGA', fromPin: 'GND', to: 'POT', toPin: '3', color: '#8a93a6' },
      { from: 'POT', fromPin: '2', to: 'MEGA', toPin: 'A0', color: '#ffd23f' },
      { from: 'MEGA', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'MEGA', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'MEGA', fromPin: 'D20', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'MEGA', fromPin: 'D21', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🤖',
    level: 'پیشرفته',
    board: 'Arduino Mega 2560',
    time: '۸۰ دقیقه',
    scene: 'iotmegaultra',
    desc: 'چهار سنسور HC-SR04 دور ربات نصب می‌شوند و آردوینو فاصله‌ی چهار جهت را می‌سنجد. موتورهای چپ و راست با درایور L298N حرکت می‌کنند و ربات از موانع دوری می‌کند.',
    modules: ['Arduino Mega 2560', 'چهار سنسور HC-SR04', 'درایور L298N', 'دو موتور گیربکس DC', 'باتری ۷.۴ ولت', 'LCD 20x4 I2C'],
    wires: [
      { from: 'MEGA', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: '#e04a4a' },
      { from: 'MEGA', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: '#8a93a6' },
      { from: 'MEGA', fromPin: 'D2', to: 'HC-SR04', toPin: 'TRIG_F', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D3', to: 'HC-SR04', toPin: 'ECHO_F', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D4', to: 'HC-SR04', toPin: 'TRIG_L', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D5', to: 'HC-SR04', toPin: 'ECHO_L', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D6', to: 'HC-SR04', toPin: 'TRIG_R', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D7', to: 'HC-SR04', toPin: 'ECHO_R', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D8', to: 'HC-SR04', toPin: 'TRIG_B', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D9', to: 'HC-SR04', toPin: 'ECHO_B', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D22', to: 'L298N', toPin: 'IN1', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D23', to: 'L298N', toPin: 'IN2', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D24', to: 'L298N', toPin: 'IN3', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D25', to: 'L298N', toPin: 'IN4', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D10', to: 'L298N', toPin: 'ENA', color: '#34c97a' },
      { from: 'MEGA', fromPin: 'D11', to: 'L298N', toPin: 'ENB', color: '#34c97a' },
      { from: 'BAT', fromPin: '+7.4V', to: 'L298N', toPin: '12V', color: '#f4a259' },
      { from: 'BAT', fromPin: 'GND', to: 'L298N', toPin: 'GND', color: '#8a93a6' },
      { from: 'MEGA', fromPin: 'GND', to: 'L298N', toPin: 'GND', color: '#8a93a6' }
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
    icon: '🧮',
    level: 'متوسط',
    board: 'Arduino Mega 2560',
    time: '۶۰ دقیقه',
    scene: 'iotmegacalc',
    desc: 'صفحه‌کلید ۴×۴ عددها و عملگرها را می‌گیرد و آردوینو محاسبه را انجام می‌دهد و روی LCD 20x4 نشان می‌دهد. تمرین خوبی برای خواندن صفحه‌کلید و کار با رشته‌ها.',
    modules: ['Arduino Mega 2560', 'صفحه‌کلید ماتریسی 4x4', 'LCD 20x4 I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'MEGA', fromPin: 'D2', to: 'KEYPAD', toPin: 'R1', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D3', to: 'KEYPAD', toPin: 'R2', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D4', to: 'KEYPAD', toPin: 'R3', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D5', to: 'KEYPAD', toPin: 'R4', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D6', to: 'KEYPAD', toPin: 'C1', color: '#5b8cff' },
      { from: 'MEGA', fromPin: 'D7', to: 'KEYPAD', toPin: 'C2', color: '#5b8cff' },
      { from: 'MEGA', fromPin: 'D8', to: 'KEYPAD', toPin: 'C3', color: '#5b8cff' },
      { from: 'MEGA', fromPin: 'D9', to: 'KEYPAD', toPin: 'C4', color: '#5b8cff' },
      { from: 'MEGA', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'MEGA', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'MEGA', fromPin: 'D20', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'MEGA', fromPin: 'D21', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔲',
    level: 'متوسط',
    board: 'Arduino Mega 2560',
    time: '۷۰ دقیقه',
    scene: 'iotmegarelay',
    desc: 'آردوینو مگا هشت رله را کنترل می‌کند و با فرمان‌های سریال (مثلاً R1ON) یا دکمه‌های روی تابلو آن‌ها را روشن و خاموش می‌کند. وضعیت هر رله روی LCD 20x4 نشان داده می‌شود.',
    modules: ['Arduino Mega 2560', 'ماژول ۸ رله ۵ ولت', 'هشت کلید فشاری', 'LCD 20x4 I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'MEGA', fromPin: '5V', to: 'RELAY8', toPin: 'VCC', color: '#e04a4a' },
      { from: 'MEGA', fromPin: 'GND', to: 'RELAY8', toPin: 'GND', color: '#8a93a6' },
      { from: 'MEGA', fromPin: 'D22', to: 'RELAY8', toPin: 'IN1', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D23', to: 'RELAY8', toPin: 'IN2', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D24', to: 'RELAY8', toPin: 'IN3', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D25', to: 'RELAY8', toPin: 'IN4', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D26', to: 'RELAY8', toPin: 'IN5', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D27', to: 'RELAY8', toPin: 'IN6', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D28', to: 'RELAY8', toPin: 'IN7', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D29', to: 'RELAY8', toPin: 'IN8', color: '#ffd23f' },
      { from: 'MEGA', fromPin: 'D2', to: 'BTN', toPin: '1', color: '#34c97a' },
      { from: 'MEGA', fromPin: 'GND', to: 'BTN', toPin: '2', color: '#8a93a6' },
      { from: 'MEGA', fromPin: '5V', to: 'LCD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'MEGA', fromPin: 'GND', to: 'LCD', toPin: 'GND', color: '#8a93a6' },
      { from: 'MEGA', fromPin: 'D20', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'MEGA', fromPin: 'D21', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🟦',
    level: 'مبتدی',
    board: 'ESP8266 NodeMCU V3',
    time: '۳۵ دقیقه',
    scene: 'iot8266web',
    desc: 'اولین پروژه‌ی اینترنت اشیا روی NodeMCU: برد به وای‌فای وصل می‌شود و وب‌سروری روی پورت ۸۰ می‌سازد که LED روی D5 را روشن و خاموش می‌کند. پایه‌ی همه‌ی پروژه‌های ESP8266.',
    modules: ['ESP8266 NodeMCU V3', 'LED قرمز', 'مقاومت ۲۲۰ اهم', 'کابل Micro-USB'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'R1 220', toPin: '1', color: '#e04a4a' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#f2635a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'LED', toPin: '-', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D5', to: 'LED', toPin: 'SIG', color: '#ffd23f' }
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
    icon: '📡',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۵۰ دقیقه',
    scene: 'iot8266mqtt',
    desc: 'NodeMCU با DHT22 دما و رطوبت را می‌خواند و هر ۱۰ ثانیه با MQTT می‌فرستد. می‌شود با Node-RED یا Home Assistant نشان داد. ارزان‌ترین سنسور IoT خانگی.',
    modules: ['ESP8266 NodeMCU V3', 'DHT22 Temperature Humidity Sensor', 'مقاومت ۱۰ کیلو‌اهم', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D4', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: '#ffd23f' },
      { from: 'R1 10k', fromPin: '2', to: 'NODEMCU', toPin: '3V3', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '⏲️',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۵۵ دقیقه',
    scene: 'iot8266timer',
    desc: 'NodeMCU ساعت را از اینترنت می‌گیرد و رله را در ساعت‌های تعیین‌شده روشن و خاموش می‌کند. برای چراغ آکواریوم، پمپ گلدان یا چراغ حیاط عالی است.',
    modules: ['ESP8266 NodeMCU V3', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'NODEMCU', fromPin: 'D5', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'NODEMCU', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '📲',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۵۰ دقیقه',
    scene: 'iot8266tg',
    desc: 'سنسور PIR حرکت را می‌بیند و NodeMCU با API ربات تلگرام پیام می‌فرستد. کلید ربات و شناسه‌ی چت در کد قرار می‌گیرد و پیام در گوشی می‌رسد.',
    modules: ['ESP8266 NodeMCU V3', 'PIR HC-SR501', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'NODEMCU', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D5', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'NODEMCU', fromPin: 'D6', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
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
  },
  {
    id: 'nodemcu-servo-web',
    t: 'کنترل سروو از مرورگر با NodeMCU',
    icon: '🕹️',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۴۵ دقیقه',
    scene: 'iot8266servo',
    desc: 'صفحه‌ی وب روی NodeMCU یک اسلایدر دارد که زاویه‌ی سروو را از ۰ تا ۱۸۰ درجه تنظیم می‌کند. برای دریچه‌ی هوا، شیر آب یا پرده‌ی موتور‌دار.',
    modules: ['ESP8266 NodeMCU V3', 'سروو SG90', 'منبع ۵ ولت ۲ آمپر', 'خازن ۴۷۰ میکرو‌فاراد'],
    wires: [
      { from: 'NODEMCU', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D5', to: 'SERVO', toPin: 'PWM', color: '#ffd23f' },
      { from: 'PSU', fromPin: '5V', to: 'NODEMCU', toPin: 'VIN', color: '#e04a4a' },
      { from: 'PSU', fromPin: 'GND', to: 'NODEMCU', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سروو را وصل کن', d: 'سیم نارنجی سروو به D5 (GPIO14)، قرمز به VIN و مشکی به GND. برای جلوگیری از ریست شدن برد، خازن ۴۷۰ میکرو‌فاراد بین VIN و GND بگذار.' },
      { t: 'کتابخانه‌ی Servo را نصب کن', d: 'کتابخانه‌ی Servo (ESP8266) را نصب کن و سروو را روی D5 بساز. سروو با پهنای پالس ۵۰۰ تا ۲۴۰۰ میکروثانیه کار می‌کند.' },
      { t: 'وب‌سرور و اسلایدر', d: 'صفحه‌ی HTML با input type=range بساز که با تغییر، /set?a=45 را صدا می‌زند و برد سروو را می‌چرخاند.' },
      { t: 'محدود کردن زاویه', d: 'در کد مقدار را با constrain بین ۰ و ۱۸۰ نگه دار و مقدار فعلی را روی صفحه نشان بده.' },
      { t: 'تست از موبایل', d: 'IP برد را در مرورگر موبایل باز کن و اسلایدر را بکش. سروو باید هم‌زمان بچرخد.' }
    ],
    code: `// کنترل سروو از مرورگر — ESP8266 NodeMCU
// نصب: Servo (ESP8266)
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <Servo.h>

const char* SSID = "YOUR_WIFI";
const char* PASSWORD = "YOUR_PASS";
#define SERVO_PIN D5
ESP8266WebServer server(80);
Servo servo;
int angle = 90;

String page() {
  return String("<!DOCTYPE html><html lang='fa' dir='rtl'><head><meta charset='utf-8'>"
    "<meta name='viewport' content='width=device-width,initial-scale=1'>"
    "<title>Servo web</title></head>"
    "<body style='background:#0b111c;color:#eef4ff;text-align:center;font-family:sans-serif;padding:30px'>"
    "<h1>زاویه‌ی سروو</h1><p style='font-size:30px'>" + angle + " درجه</p>"
    "<input type='range' min='0' max='180' value='" + angle + "' "
    "oninput=\\"fetch('/set?a='+this.value)\\" style='width:80%'>"
    "</body></html>");
}

void setup() {
  Serial.begin(115200);
  servo.attach(SERVO_PIN, 500, 2400);
  servo.write(angle);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  server.on("/", []() { server.send(200, "text/html; charset=utf-8", page()); });
  server.on("/set", []() {
    if (server.hasArg("a")) {
      angle = constrain(server.arg("a").toInt(), 0, 180);
      servo.write(angle);
    }
    server.send(200, "text/plain", String(angle));
  });
  server.begin();
}

void loop() { server.handleClient(); }`
  },
  {
    id: 'nodemcu-wifi-scan',
    t: 'اسکنر وای‌فای و نمایش قدرت شبکه‌ها',
    icon: '📶',
    level: 'مبتدی',
    board: 'ESP8266 NodeMCU V3',
    time: '۳۰ دقیقه',
    scene: 'iot8266scan',
    desc: 'NodeMCU همه‌ی وای‌فای‌های اطراف را پیدا می‌کند و نام و قدرت سیگنال (RSSI) آن‌ها را روی OLED و سریال نشان می‌دهد. ابزار خوبی برای پیدا کردن نقاط کور وای‌فای خانه.',
    modules: ['ESP8266 NodeMCU V3', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'OLED را وصل کن', d: 'SDA به D2 (GPIO4)، SCL به D1 (GPIO5)، VCC به 3V3 و GND به GND.' },
      { t: 'کتابخانه‌ی SSD1306 را نصب کن', d: 'Adafruit SSD1306 و Adafruit GFX را نصب کن. آدرس OLED 0x3C است.' },
      { t: 'حالت ایستگاه را روشن کن', d: 'با WiFi.mode(WIFI_STA) و WiFi.disconnect() حالت ایستگاه را آماده کن. بعد از هر اسکن چند ثانیه صبر کن.' },
      { t: 'اسکن و مرتب‌سازی', d: 'با WiFi.scanNetworks تعداد شبکه‌ها را بگیر و آن‌ها را بر اساس RSSI (قدرت سیگنال) از قوی به ضعیف مرتب کن.' },
      { t: 'نمایش', d: 'چهار شبکه‌ی قوی‌تر را با نام و RSSI روی OLED نشان بده و همه را در سریال چاپ کن. با راه رفتن در خانه نقاط ضعیف را پیدا کن.' }
    ],
    code: `// اسکنر وای‌فای — ESP8266 NodeMCU
// نصب: Adafruit SSD1306, Adafruit GFX
#include <ESP8266WiFi.h>
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
}

void loop() {
  int n = WiFi.scanNetworks();
  Serial.print("found "); Serial.println(n);
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0);
  oled.print("WiFi scan: "); oled.print(n);
  int row = 0;
  for (int i = 0; i < n && row < 5; i++) {
    String name = WiFi.SSID(i);
    if (name.length() > 12) name = name.substring(0, 12);
    oled.setCursor(0, 12 + row * 10);
    oled.print(name); oled.print(" "); oled.print(WiFi.RSSI(i));
    Serial.printf("%2d %-20s %d dBm ch%d\\n", i, WiFi.SSID(i).c_str(), WiFi.RSSI(i), WiFi.channel(i));
    row++;
  }
  oled.display();
  delay(4000);
}`
  },
  {
    id: 'nodemcu-sonoff-tasmota',
    t: 'تبدیل برد سونوف به کلید هوشمند (Tasmota)',
    icon: '🔧',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۵۰ دقیقه',
    scene: 'iot8266sonoff',
    desc: 'با یک برد NodeMCU و یک رله، کلید هوشمندی می‌سازیم که با وب، دکمه‌ی فیزیکی و MQTT کنترل می‌شود و وضعیتش را برمی‌گرداند. همان کاری که کلیدهای هوشمند آماده می‌کنند.',
    modules: ['ESP8266 NodeMCU V3', 'ماژول رله ۵ ولت', 'کلید فشاری 6x6', 'LED وضعیت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'NODEMCU', fromPin: 'D5', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'NODEMCU', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D6', to: 'BTN', toPin: '1', color: '#34c97a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'BTN', toPin: '2', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D7', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
    ],
    steps: [
      { t: 'رله و دکمه را وصل کن', d: 'IN رله به D5، VCC به VIN و GND به GND. دکمه بین D6 و GND با INPUT_PULLUP. LED وضعیت با مقاومت ۲۲۰ اهم به D7.' },
      { t: 'بار را ایمن ببند', d: 'سیم ۲۲۰ ولت را فقط با برق قطع به کنتاکت رله وصل کن. همه را در جعبه‌ی عایق با فیوز بگذار.' },
      { t: 'وب و MQTT را اضافه کن', d: 'مسیرهای /on و /off برای وب، و تاپیک‌های cmnd/switch/POWER و stat/switch/POWER برای MQTT. وضعیت را پس از هر تغییر بفرست.' },
      { t: 'دکمه‌ی فیزیکی', d: 'با debounce دکمه را بخوان؛ هر فشار وضعیت رله را عوض کند و همان را در MQTT هم اعلام کن.' },
      { t: 'ذخیره‌ی وضعیت', d: 'با EEPROM وضعیت آخر را ذخیره کن تا بعد از قطع برق برگردد. با اپلیکیشن MQTT تست کن.' }
    ],
    code: `// کلید هوشمند با NodeMCU: وب + MQTT + دکمه — ESP8266
// نصب: PubSubClient
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <PubSubClient.h>
#include <EEPROM.h>

const char* SSID = "YOUR_WIFI";
const char* PASSWORD = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.10";
#define RELAY_PIN D5
#define BTN_PIN D6
#define LED_PIN D7

ESP8266WebServer server(80);
WiFiClient net;
PubSubClient mqtt(net);
bool relayOn = false;

void apply(bool on, bool publish) {
  relayOn = on;
  digitalWrite(RELAY_PIN, on ? HIGH : LOW);
  digitalWrite(LED_PIN, on ? HIGH : LOW);
  EEPROM.write(0, on ? 1 : 0); EEPROM.commit();
  if (publish && mqtt.connected()) mqtt.publish("stat/switch/POWER", on ? "ON" : "OFF");
  Serial.println(on ? "ON" : "OFF");
}

void onMqtt(char* topic, byte* payload, unsigned int len) {
  String msg;
  for (unsigned int i = 0; i < len; i++) msg += (char)payload[i];
  if (String(topic) == "cmnd/switch/POWER") apply(msg == "ON" || msg == "TOGGLE" ? (msg == "TOGGLE" ? !relayOn : true) : false, true);
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT); pinMode(LED_PIN, OUTPUT); pinMode(BTN_PIN, INPUT_PULLUP);
  EEPROM.begin(4);
  apply(EEPROM.read(0) == 1, false);
  WiFi.begin(SSID, PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  mqtt.setServer(MQTT_HOST, 1883);
  mqtt.setCallback(onMqtt);
  server.on("/", []() {
    server.send(200, "text/html; charset=utf-8",
      String("<!DOCTYPE html><html lang='fa' dir='rtl'><head><meta charset='utf-8'></head>"
      "<body style='background:#0b111c;color:#eef4ff;text-align:center;font-family:sans-serif;padding:40px'>"
      "<h1>") + (relayOn ? "روشن" : "خاموش") +
      "</h1><p><a href='/toggle' style='font-size:24px;color:#ffd23f'>تغییر</a></p></body></html>");
  });
  server.on("/toggle", []() { apply(!relayOn, true); server.sendHeader("Location", "/"); server.send(302); });
  server.begin();
}

void loop() {
  if (!mqtt.connected()) {
    if (mqtt.connect("switch-1")) mqtt.subscribe("cmnd/switch/POWER");
    else { delay(2000); }
  }
  mqtt.loop();
  server.handleClient();
  static bool last = HIGH;
  bool now = digitalRead(BTN_PIN);
  if (last == HIGH && now == LOW) apply(!relayOn, true);
  last = now;
  delay(20);
}`
  },
  {
    id: 'uno-eeprom-logger',
    t: 'ثبت‌کننده‌ی دما در حافظه‌ی EEPROM آردوینو',
    icon: '🗄️',
    level: 'متوسط',
    board: 'Arduino UNO R3',
    time: '۴۰ دقیقه',
    scene: 'iotunoeeprom',
    desc: 'آردوینو دما را از LM35 می‌خواند و هر ۵ دقیقه در حافظه‌ی EEPROM ذخیره می‌کند. با فرمان سریال می‌شود همه‌ی رکوردها را خواند؛ بدون کارت SD و ماژول اضافه.',
    modules: ['Arduino UNO R3', 'سنسور LM35', 'LED سبز', 'مقاومت ۲۲۰ اهم', 'کابل USB'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LM35', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'LM35', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A0', to: 'LM35', toPin: 'OUT', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' },
      { from: 'UNO', fromPin: 'GND', to: 'LED', toPin: '-', color: '#8a93a6' }
    ],
    steps: [
      { t: 'LM35 را وصل کن', d: 'پایه‌ی ۱ به ۵ ولت، پایه‌ی ۳ به GND و پایه‌ی ۲ به A0. دما = مقدار ADC × ۵ ÷ ۱۰۲۴ × ۱۰۰.' },
      { t: 'نقشه‌ی حافظه را بچین', d: 'EEPROM آردوینو ۱۰۲۴ بایت است. دو بایت اول را شمارنده‌ی رکورد بگذار و از بایت ۲ هر دو بایت یک دما (ضرب در ۱۰ و به‌صورت عدد صحیح) ذخیره کن.' },
      { t: 'حلقه‌ی ثبت را بنویس', d: 'هر ۵ دقیقه یک نمونه بگیر، شمارنده را زیاد کن و در آدرس ۲ + شمارنده × ۲ بنویس. اگر جا پر شد، از اول شروع کن (حلقه‌ای).' },
      { t: 'خواندن با سریال', d: 'در سریال دستور «DUMP» بفرست تا همه‌ی رکوردها با شماره چاپ شوند و دستور «CLEAR» شمارنده را صفر کند.' },
      { t: 'LED ثبت', d: 'هر بار که در حافظه نوشت، LED سبز یک بار چشمک بزند تا ببینی کار می‌کند.' }
    ],
    code: `// ثبت دما در EEPROM — آردوینو UNO
#include <EEPROM.h>

#define LM35_PIN A0
#define LED_PIN 9
const unsigned long PERIOD_MS = 300000;   // هر ۵ دقیقه
unsigned long last = 0;

int count() { return EEPROM.read(0) | (EEPROM.read(1) << 8); }
void setCount(int n) { EEPROM.write(0, n & 0xFF); EEPROM.write(1, (n >> 8) & 0xFF); }

void addRecord(int tempX10) {
  int n = count();
  int addr = 2 + n * 2;
  if (addr + 1 >= EEPROM.length()) { n = 0; addr = 2; }
  EEPROM.write(addr, tempX10 & 0xFF);
  EEPROM.write(addr + 1, (tempX10 >> 8) & 0xFF);
  setCount(n + 1);
}

int readRecord(int i) {
  int addr = 2 + i * 2;
  return EEPROM.read(addr) | (EEPROM.read(addr + 1) << 8);
}

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("commands: DUMP / CLEAR / NOW");
}

void loop() {
  if (millis() - last > PERIOD_MS) {
    last = millis();
    int raw = analogRead(LM35_PIN);
    int tempX10 = (int)(raw * 500.0 / 1024.0);
    addRecord(tempX10);
    digitalWrite(LED_PIN, HIGH); delay(120); digitalWrite(LED_PIN, LOW);
    Serial.print("stored "); Serial.println(tempX10 / 10.0);
  }
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd == "DUMP") {
      int n = count();
      for (int i = 0; i < n; i++) {
        Serial.print(i); Serial.print(": ");
        Serial.println(readRecord(i) / 10.0);
      }
    } else if (cmd == "CLEAR") { setCount(0); Serial.println("cleared"); }
    else if (cmd == "NOW") { last = 0; }
  }
}`
  },
  {
    id: 'esp32-touch-lamp',
    t: 'چراغ لمسی با سنسور خازنی ESP32',
    icon: '👆',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۲۵ دقیقه',
    scene: 'iotttouchlamp',
    desc: 'پایه‌های لمسی ESP32 لمس را بدون قطعه‌ی اضافه می‌سنجند. با هر لمس، LED یا رله‌ی چراغ عوض می‌شود. نمونه‌ی خوبی برای یاد گرفتن ورودی‌های خازنی.',
    modules: ['ESP32 DevKit V1', 'ماژول رله ۵ ولت', 'LED سبز', 'مقاومت ۲۲۰ اهم', 'سیم مسی نازک (صفحه‌ی لمسی)'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO4', to: 'TOUCH', toPin: 'PAD', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
    ],
    steps: [
      { t: 'صفحه‌ی لمسی بساز', d: 'یک تکه سیم مسی نازک را روی برد یا زیر پلاستیک بچسبان و آن را به GPIO4 وصل کن. این پایه‌ی لمسی T0 است.' },
      { t: 'رله و LED را وصل کن', d: 'IN رله به GPIO26، VCC به ۵ ولت و GND به GND. LED با مقاومت ۲۲۰ اهم به GPIO27.' },
      { t: 'مقدار پایه را بخوان', d: 'با touchRead(4) مقدار خام را بخوان. بدون لمس مقداری حدود ۵۰ تا ۸۰ و با لمس حدود ۲۰ تا ۳۰ است. با تست عدد را پیدا کن.' },
      { t: 'آستانه و ضد‌لرزش', d: 'آستانه را بین این دو عدد بگذار و حداقل ۳۰۰ میلی‌ثانیه بین دو لمس فاصله بگذار تا یک لمس چند بار شمرده نشود.' },
      { t: 'تست', d: 'انگشت را روی صفحه بگذار و ببین چراغ عوض می‌شود. اگر حساسیت کم است، سیم بلندتر یا صفحه‌ی بزرگ‌تر بگذار.' }
    ],
    code: `// چراغ لمسی با سنسور خازنی ESP32
#define TOUCH_PIN 4
#define RELAY_PIN 26
#define LED_PIN 27
const int THRESHOLD = 40;
bool lampOn = false;
unsigned long lastTouch = 0;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT); pinMode(LED_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW); digitalWrite(LED_PIN, LOW);
}

void loop() {
  int v = touchRead(TOUCH_PIN);
  if (v < THRESHOLD && millis() - lastTouch > 300) {
    lastTouch = millis();
    lampOn = !lampOn;
    digitalWrite(RELAY_PIN, lampOn ? HIGH : LOW);
    digitalWrite(LED_PIN, lampOn ? HIGH : LOW);
    Serial.printf("touch=%d lamp=%s\\n", v, lampOn ? "ON" : "OFF");
  }
  delay(40);
}`
  },
  {
    id: 'esp32-encoder-volume',
    t: 'کنترل حجم با انکودر چرخشی و نمایشگر',
    icon: '🔊',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotencoder',
    desc: 'انکودر چرخشی KY-040 مقدار را با چرخش کم و زیاد می‌کند و با فشار کلیدش صدا را خاموش می‌کند. برد مقدار را روی OLED به‌صورت نوار نشان می‌دهد و از PWM برای LED استفاده می‌کند.',
    modules: ['ESP32 DevKit V1', 'انکودر چرخشی KY-040', 'OLED SSD1306 0.96" I2C', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'ENCODER', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'ENCODER', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'ENCODER', toPin: 'CLK', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'ENCODER', toPin: 'DT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'ENCODER', toPin: 'SW', color: '#34c97a' },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'R1 220', toPin: '1', color: '#ffd23f' },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: '#34c97a' }
    ],
    steps: [
      { t: 'انکودر را وصل کن', d: 'VCC به 3V3، GND به GND، CLK به GPIO32، DT به GPIO33 و SW (کلید) به GPIO25. پایه‌های CLK و DT پول‌آپ داخلی دارند.' },
      { t: 'OLED و LED را وصل کن', d: 'OLED روی GPIO21/22 با تغذیه‌ی 3V3 و LED با مقاومت ۲۲۰ اهم به GPIO27 که PWM دارد.' },
      { t: 'پالس‌های انکودر را بخوان', d: 'با وقفه روی CLK و DT، وضعیت دو پایه را بخوان و اگر با هم برابر نبودند (یکی ۰ یکی ۱) شمارنده را یکی زیاد کن. جهت چرخش علامت تغییر را تعیین می‌کند.' },
      { t: 'مقدار را محدود کن', d: 'مقدار را بین ۰ تا ۱۰۰ نگه دار. با فشار کلید (SW) وضعیت خاموش/روشن را عوض کن.' },
      { t: 'نمایش و PWM', d: 'مقدار را با نوار روی OLED نشان بده و PWM LED را با همان مقدار (map به ۰ تا ۲۵۵) تنظیم کن. LED باید با چرخش کم و زیاد شود.' }
    ],
    code: `// کنترل حجم با انکودر چرخشی — ESP32
// نصب: Adafruit SSD1306
#include <Wire.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
#define CLK_PIN 32
#define DT_PIN 33
#define SW_PIN 25
#define LED_PIN 27

volatile int volume = 50;
volatile int lastClk = 0;
bool muted = false;

void IRAM_ATTR onEncoder() {
  int clk = digitalRead(CLK_PIN);
  if (clk != lastClk) {
    if (digitalRead(DT_PIN) != clk) volume = min(100, volume + 1);
    else volume = max(0, volume - 1);
    lastClk = clk;
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(CLK_PIN, INPUT_PULLUP); pinMode(DT_PIN, INPUT_PULLUP); pinMode(SW_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  lastClk = digitalRead(CLK_PIN);
  attachInterrupt(digitalPinToInterrupt(CLK_PIN), onEncoder, CHANGE);
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) Serial.println("OLED not found");
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  if (digitalRead(SW_PIN) == LOW) { muted = !muted; delay(250); }
  int v = muted ? 0 : volume;
  analogWrite(LED_PIN, map(v, 0, 100, 0, 255));

  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Volume");
  oled.setTextSize(3); oled.setCursor(0, 18); oled.print(v); oled.print(" %");
  oled.drawRect(0, 50, 128, 12, SSD1306_WHITE);
  oled.fillRect(0, 50, map(v, 0, 100, 0, 128), 12, SSD1306_WHITE);
  oled.display();
  Serial.printf("vol=%d muted=%d\\n", volume, muted);
  delay(80);
}`
  },
  {
    id: 'pico-w-watering',
    t: 'آبیاری خودکار با Pico W و رله',
    icon: '💦',
    level: 'متوسط',
    board: 'Raspberry Pi Pico W',
    time: '۴۵ دقیقه',
    scene: 'iotpicowater',
    desc: 'Pico W رطوبت خاک را می‌سنجد و اگر گلدان خشک بود پمپ آب را با رله روشن می‌کند. وضعیت را هم در وب‌سرور نشان می‌دهد تا از موبایل هم ببینی.',
    modules: ['Raspberry Pi Pico W', 'سنسور رطوبت خاک', 'ماژول رله ۵ ولت', 'پمپ آب کوچک ۵ ولت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'SOIL', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: '#8a93a6' },
      { from: 'Pico', fromPin: 'GPIO26', to: 'SOIL', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'Pico', fromPin: 'GPIO15', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'Pico', fromPin: 'VBUS', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'Pico', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'RELAY', fromPin: 'COM', to: 'PSU', toPin: '+5V', color: '#f4a259' },
      { from: 'RELAY', fromPin: 'NO', to: 'PUMP', toPin: '+', color: '#f4a259' },
      { from: 'PUMP', fromPin: '-', to: 'PSU', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سنسور خاک را وصل کن', d: 'VCC به 3V3(OUT) (پایه‌ی ۳۶)، GND به GND (پایه‌ی ۳۸) و AOUT به GPIO26 (پایه‌ی ۳۱) که ADC است.' },
      { t: 'رله و پمپ را وصل کن', d: 'IN رله به GPIO15 (پایه‌ی ۲۰)، VCC به VBUS و GND به GND. پمپ را از منبع جدا با کنتاکت رله تغذیه کن و دیود هرزگرد موازی پمپ بگذار.' },
      { t: 'کالیبراسیون را بگیر', d: 'مقدار خام در خاک خشک و خاک خیس را با چاپ روی سریال پیدا کن و در کد DRY و WET بگذار.' },
      { t: 'منطق آبیاری', d: 'زیر ۳۰ درصد رله را روشن کن تا به ۶۰ درصد برسد. بین دو آبیاری حداقل ۱۰ دقیقه صبر کن.' },
      { t: 'نمایش در وب', d: 'وب‌سرور کوچکی بساز که درصد رطوبت و وضعیت پمپ را نشان بدهد. IP را در مرورگر موبایل باز کن.' }
    ],
    code: `# آبیاری خودکار با Pico W و رله (MicroPython)
import network, socket, time
from machine import Pin, ADC

SSID = "YOUR_WIFI"
PASSWORD = "YOUR_PASS"
soil = ADC(Pin(26))
relay = Pin(15, Pin.OUT, value=0)
DRY, WET = 60000, 20000     # مقدار خام ADC (0 تا 65535)
state = {"pct": 0, "pumping": False}
last = 0

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(SSID, PASSWORD)
while not wlan.isconnected():
    pass
print("IP:", wlan.ifconfig()[0])

PAGE = """<html lang="fa" dir="rtl"><head><meta charset="utf-8">
<title>آبیاری Pico W</title></head>
<body style="background:#0b111c;color:#eef4ff;text-align:center;font-family:sans-serif;padding:40px">
<h1>رطوبت خاک</h1><h2>{pct} %</h2><p>پمپ: {pump}</p></body></html>"""

srv = socket.socket()
srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
srv.bind(("0.0.0.0", 80))
srv.listen(2)

while True:
    raw = soil.read_u16()
    pct = max(0, min(100, int((DRY - raw) * 100 / (DRY - WET))))
    state["pct"] = pct
    if time.time() - last > 600:
        if pct < 30:
            state["pumping"] = True
        if pct > 60:
            state["pumping"] = False
        if state["pumping"]:
            last = time.time()
    relay.value(1 if state["pumping"] else 0)

    conn, addr = srv.accept()
    conn.recv(1024)
    html = PAGE.format(pct=pct, pump="روشن" if state["pumping"] else "خاموش")
    conn.send("HTTP/1.1 200 OK\\r\\nContent-Type: text/html; charset=utf-8\\r\\n\\r\\n" + html)
    conn.close()`
  },
  {
    id: 'esp32-rfid-rc522',
    t: 'قفل RFID با RC522 و ثبت لاگ ورود',
    icon: '💳',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotrc522',
    desc: 'ماژول RC522 کارت‌های MIFARE را با فرکانس ۱۳٫۵۶ مگاهرتز می‌خواند. هر کارت یک UID یکتا دارد؛ کارت‌های مجاز در حافظه می‌مانند و رله در را باز می‌کند.',
    modules: ['ESP32 DevKit V1', 'RFID RC522 13.56MHz', 'ماژول رله ۵ ولت', 'قفل برقی ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'RC522', toPin: 'MOSI', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'RC522', toPin: 'MISO', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'RELAY', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'RC522 را روی SPI وصل کن', d: 'SDA به GPIO5 (CS)، SCK به GPIO18، MOSI به GPIO23، MISO به GPIO19. RC522 فقط با ۳٫۳ ولت کار می‌کند؛ به VIN وصلش نکن.' },
      { t: 'کتابخانه را نصب کن', d: 'کتابخانه‌ی MFRC522 (MIGuel Balboa) را نصب کن. در نسخه‌ی ESP32 باید pinMode(SS, OUTPUT) را هم بگذاری.' },
      { t: 'کارت را بخوان', d: 'در حلقه با PICC_IsNewCardPresent و PICC_ReadCardSerial عدد UID را به رشته‌ی هگز تبدیل کن و در سریال چاپ کن.' },
      { t: 'فهرست مجاز را نگه دار', d: 'UID کارت‌های مجاز را در آرایه‌ی مجاز بگذار. کارت ناشناس را رد کن و پیام «دسترسی رد شد» را روی OLED نشان بده.' },
      { t: 'رله و لاگ', d: 'با کارت مجاز رله را ۳ ثانیه وصل کن و در حافظه (SPIFFS یا حافظه‌ی داخلی) زمان و UID را ثبت کن تا هر ورود قابل پیگیری باشد.' }
    ],
    code: `// قفل RFID با RC522 — ESP32
// نصب: MFRC522 (by GithubCommunity)
#include <SPI.h>
#include <MFRC522.h>

#define SS_PIN   5
#define RST_PIN  22
#define RELAY_PIN 21

MFRC522 rfid(SS_PIN, RST_PIN);

// UID کارت‌های مجاز (هگز، بدون فاصله)
const char* ALLOWED[] = { "A1B2C3D4", "11223344" };
const int ALLOWED_N = 2;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  SPI.begin(18, 19, 23, SS_PIN);      // SCK, MISO, MOSI, SS
  rfid.PCD_Init();
  Serial.println("RFID ready");
}

String uidHex() {
  String s = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) s += "0";
    s += String(rfid.uid.uidByte[i], HEX);
  }
  s.toUpperCase();
  return s;
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  String id = uidHex();
  Serial.print("UID: "); Serial.println(id);
  bool ok = false;
  for (int i = 0; i < ALLOWED_N; i++) if (id == ALLOWED[i]) ok = true;
  if (ok) {
    Serial.println("Access granted");
    digitalWrite(RELAY_PIN, HIGH);
    delay(3000);
    digitalWrite(RELAY_PIN, LOW);
  } else {
    Serial.println("Access denied");
    delay(800);
  }
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}`
  },
  {
    id: 'esp32-pir-cam-photo',
    t: 'دوربین عکس‌گیر با PIR و ارسال به تلگرام',
    icon: '📸',
    level: 'متوسط',
    board: 'ESP32-CAM (AI-Thinker)',
    time: '۵۰ دقیقه',
    scene: 'iotcamphoto',
    desc: 'ESP32-CAM با PIR حرکت را می‌بیند و بلافاصله عکس می‌گیرد. عکس به بات تلگرام می‌رود و هم در کارت SD ذخیره می‌شود. نگهبان خانه‌ی کم‌هزینه.',
    modules: ['ESP32-CAM (AI-Thinker)', 'PIR HC-SR501', 'کارت microSD 8GB', 'مبدل USB-TTL'],
    wires: [
      { from: 'CAM', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'CAM', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'CAM', fromPin: 'GPIO13', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'CAM', fromPin: '3V3', to: 'SD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'CAM', fromPin: 'GND', to: 'SD', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'برد را با USB-TTL روشن کن', d: 'ESP32-CAM منبع ۵ ولت لازم دارد؛ با USB-TTL فقط برای آپلود برنامه استفاده کن (GPIO0 به GND برای بوتلودر). برای کار عادی منبع ۵ ولت ۲ آمپر بده.' },
      { t: 'دوربین را تنظیم کن', d: 'در کد esp_camera_fb_get را با تنظیمات AI-Thinker (pins از مثال CameraWebServer) بساز و کیفیت JPEG را روی ۱۲ بگذار.' },
      { t: 'PIR را وصل کن', d: 'OUT سنسور به GPIO13، VCC به 5V و GND به GND. با پتانسیومتر زمان تأخیر و حساسیت را تنظیم کن.' },
      { t: 'عکس و ذخیره', d: 'با دیدن حرکت، عکس را در /sdcard/event_<زمان>.jpg ذخیره کن. نام فایل را از ساعت یا شمارنده بساز.' },
      { t: 'ارسال به تلگرام', d: 'با multipart/form-data عکس را به api.telegram.org/bot<TOKEN>/sendPhoto بفرست. توکن و chat_id را از سرور تلگرام بگیر و در کد placeholder بگذار.' }
    ],
    code: `// دوربین عکس‌گیر با PIR — ESP32-CAM
#include "esp_camera.h"
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <FS.h>
#include "SD_MMC.h"

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
const char* BOT_TOKEN = "YOUR_BOT_TOKEN";
const char* CHAT_ID   = "YOUR_CHAT_ID";
#define PIR_PIN 13

void setup() {
  Serial.begin(115200);
  pinMode(PIR_PIN, INPUT);
  camera_config_t cfg = {};
  cfg.ledc_channel = LEDC_CHANNEL_0; cfg.ledc_timer = LEDC_TIMER_0;
  cfg.pin_d0 = 5; cfg.pin_d1 = 18; cfg.pin_d2 = 19; cfg.pin_d3 = 21;
  cfg.pin_d4 = 36; cfg.pin_d5 = 39; cfg.pin_d6 = 34; cfg.pin_d7 = 35;
  cfg.pin_xclk = 0; cfg.pin_pclk = 22; cfg.pin_vsync = 25; cfg.pin_href = 23;
  cfg.pin_sscb_sda = 26; cfg.pin_sscb_scl = 27; cfg.pin_pwdn = 32; cfg.pin_reset = -1;
  cfg.xclk_freq_hz = 20000000; cfg.pixel_format = PIXFORMAT_JPEG;
  cfg.frame_size = FRAMESIZE_SVGA; cfg.jpeg_quality = 12;
  esp_camera_init(&cfg);
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  Serial.print("IP: "); Serial.println(WiFi.localIP());
}

void loop() {
  if (digitalRead(PIR_PIN) != HIGH) { delay(200); return; }
  camera_fb_t* fb = esp_camera_fb_get();
  if (!fb) { Serial.println("capture failed"); return; }
  Serial.printf("photo %u bytes\\n", fb->len);
  // ذخیره در حافظه (اختیاری: SD_MMC)
  WiFiClientSecure client; client.setInsecure();
  HTTPClient http;
  http.begin(client, String("https://api.telegram.org/bot") + BOT_TOKEN + "/sendPhoto");
  http.addHeader("Content-Type", "multipart/form-data; boundary=----esp32");
  String head = "------esp32\\r\\nContent-Disposition: form-data; name=\\"chat_id\\"\\r\\n\\r\\n" + String(CHAT_ID) +
                "\\r\\n------esp32\\r\\nContent-Disposition: form-data; name=\\"photo\\"; filename=\\"ev.jpg\\"\\r\\nContent-Type: image/jpeg\\r\\n\\r\\n";
  String tail = "\\r\\n------esp32--\\r\\n";
  String body; body.reserve(head.length() + fb->len + tail.length());
  body += head; body.concat((const char*)fb->buf, fb->len); body += tail;
  int code = http.POST(body);
  Serial.printf("telegram %d\\n", code);
  http.end();
  esp_camera_fb_return(fb);
  delay(5000);   // ضدتکرار
}`
  },
  {
    id: 'esp32-bmp280-altimeter',
    t: 'ارتفاع‌سنج و فشارسنج دیجیتال با BMP280',
    icon: '🏔️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotbmp280',
    desc: 'BMP280 فشار هوا و دما را با دقت خوب می‌سنجد. با فرمول فشار-ارتفاع، ارتفاع محل را حساب می‌کند و روی OLED نشان می‌دهد؛ مناسب پیاده‌روی کوهستانی و درون‌سنجی.',
    modules: ['ESP32 DevKit V1', 'BMP280 I2C', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BMP280', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'BMP280', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'BMP280', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'BMP280', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'I2C را وصل کن', d: 'SDA هر دو ماژول به GPIO21 و SCL به GPIO22. آدرس BMP280 معمولاً 0x76 و OLED 0x3C است.' },
      { t: 'کتابخانه را نصب کن', d: 'Adafruit BMP280 و Adafruit SSD1306 را نصب کن. اگر آدرس 0x77 بود، در begin عدد را عوض کن.' },
      { t: 'فشار و دما را بخوان', d: 'با readPressure و readTemperature مقدار را بگیر. فشار را به هکتوپاسکال تقسیم بر ۱۰۰ کن.' },
      { t: 'ارتفاع را حساب کن', d: 'ارتفاع = ۴۴۳۳۰ × (۱ − (فشار/۱۰۱۳٫۲۵)^۰٫۱۹۰۲۹۵) به متر. فشار پایه را در محل معلوم کالیبره کن.' },
      { t: 'نمایش و صاف‌سازی', d: 'میانگین ۸ نمونه را بگیر تا نویز کم شود و روی OLED نشان بده: دما، فشار و ارتفاع.' }
    ],
    code: `// ارتفاع‌سنج با BMP280 — ESP32
// نصب: Adafruit BMP280, Adafruit SSD1306, Adafruit GFX
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BMP280.h>
#include <Adafruit_SSD1306.h>

Adafruit_BMP280 bmp;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!bmp.begin(0x76)) { Serial.println("BMP280 not found"); while (1) delay(10); }
  bmp.setSampling(Adafruit_BMP280::MODE_NORMAL,
                  Adafruit_BMP280::SAMPLING_X2,
                  Adafruit_BMP280::SAMPLING_X16,
                  Adafruit_BMP280::FILTER_X16,
                  Adafruit_BMP280::STANDBY_MS_500);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  float p = bmp.readPressure() / 100.0F;      // hPa
  float t = bmp.readTemperature();
  float alt = 44330.0 * (1.0 - pow(p / 1013.25, 0.190295));
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("BMP280");
  oled.setCursor(0, 14); oled.print("T: "); oled.print(t, 1); oled.print(" C");
  oled.setCursor(0, 26); oled.print("P: "); oled.print(p, 1); oled.print(" hPa");
  oled.setCursor(0, 38); oled.print("Alt: "); oled.print(alt, 1); oled.print(" m");
  oled.display();
  Serial.printf("T=%.1f P=%.1f alt=%.1f\\n", t, p, alt);
  delay(1000);
}`
  },
  {
    id: 'esp32-pzem3phase',
    t: 'کنتور برق سه‌فاز با PZEM-004T ×3',
    icon: '⚡',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotpzem3',
    desc: 'سه ماژول PZEM-004T روی سه فاز نصب می‌شوند و ولتاژ، جریان، توان و انرژی هر فاز را می‌خوانند. مجموع توان و نامتعادلی فازها روی صفحه‌ی وب دیده می‌شود.',
    modules: ['ESP32 DevKit V1', 'PZEM-004T ×3', 'ترانس جریان ۱۰۰ آمپر ×3', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'PZEM1', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PZEM1', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PZEM1', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PZEM1', toPin: 'RX', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'PZEM2', toPin: 'TX', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'PZEM2', toPin: 'RX', color: '#5b8cff' }
    ],
    steps: [
      { t: 'ایمنی اول', d: 'کار با ۲۲۰/۳۸۰ ولت کشنده است. برق را قطع کن، از برق‌گیر استفاده کن و فقط با کلید قطع‌کننده کار کن. ترانس جریان را دور سیم فاز ببند.' },
      { t: 'هر ماژول را جدا تست کن', d: 'اول فقط یک PZEM را با SoftwareSerial روی GPIO16/17 وصل کن و با پورت سریال مقدار را بخوان. اگر آدرس 0xF8 بود، با دستور setAddr آن را به ۱ تغییر بده.' },
      { t: 'سه پورت سریال نرم', d: 'ESP32 سه جفت پایه دارد؛ با HardwareSerial(1) و (2) و (0) می‌توانی هر سه را هم‌زمان بخوانی. سرعت ۹۶۰۰ است.' },
      { t: 'جمع و نامتعادلی', d: 'توان کل = جمع سه فاز. نامتعادلی = بیشترین اختلاف جریان فازها. اگر از ۲۰٪ بیشتر شد هشدار بده.' },
      { t: 'صفحه‌ی وب', d: 'با WiFi یک صفحه‌ی ساده با جدول سه فاز و اعداد زنده بساز و هر ثانیه به‌روزش کن.' }
    ],
    code: `// کنتور برق سه‌فاز — ESP32 + سه PZEM-004T
#include <WiFi.h>
#include <WebServer.h>
#include <PZEM004Tv30.h>

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
#define RX1 16
#define TX1 17
#define RX2 25
#define TX2 26
#define RX3 27
#define TX3 14

PZEM004Tv30 p1(Serial1, RX1, TX1);
PZEM004Tv30 p2(Serial2, RX2, TX2);
WebServer web(80);

float readV(PZEM004Tv30& p) { return p.voltage(); }
float readI(PZEM004Tv30& p) { return p.current(); }
float readP(PZEM004Tv30& p) { return p.power(); }
float readE(PZEM004Tv30& p) { return p.energy(); }

void setup() {
  Serial.begin(115200);
  Serial1.begin(9600, SERIAL_8N1, RX1, TX1);
  Serial2.begin(9600, SERIAL_8N1, RX2, TX2);
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  web.on("/", []() {
    float v1 = readV(p1), i1 = readI(p1), w1 = readP(p1);
    float v2 = readV(p2), i2 = readI(p2), w2 = readP(p2);
    String s = "<!DOCTYPE html><html lang='fa' dir='rtl'><meta charset='utf-8'>"
               "<body style='background:#0b111c;color:#eef4ff;font-family:sans-serif;padding:20px'>"
               "<h1>کنتور سه‌فاز</h1><table border='1' cellpadding='8'>"
               "<tr><th>فاز</th><th>ولتاژ</th><th>جریان</th><th>توان</th></tr>";
    s += "<tr><td>۱</td><td>" + String(v1, 1) + " V</td><td>" + String(i1, 2) + " A</td><td>" + String(w1, 0) + " W</td></tr>";
    s += "<tr><td>۲</td><td>" + String(v2, 1) + " V</td><td>" + String(i2, 2) + " A</td><td>" + String(w2, 0) + " W</td></tr>";
    s += "</table><p>توان کل: " + String(w1 + w2, 0) + " W</p></body></html>";
    web.send(200, "text/html; charset=utf-8", s);
  });
  web.begin();
}

void loop() { web.handleClient(); delay(1000); }`
  },
  {
    id: 'esp32-ds18b20-thermostat',
    t: 'ترموستات دیجیتال با DS18B20 و رله',
    icon: '🌡️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotthermo',
    desc: 'سنسور ضدآب DS18B20 دمای محیط یا مخزن را با دقت ۰٫۵ درجه می‌خواند. هیسترزیس و آستانه‌ی قابل تنظیم، رله‌ی هیتر یا فن را کنترل می‌کند.',
    modules: ['ESP32 DevKit V1', 'DS18B20 ضدآب', 'مقاومت ۴٫۷ کیلو‌اهم', 'ماژول رله ۵ ولت', 'LCD 16x2 I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS18B20', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DS18B20', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'LCD', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#f4a259' }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'سیم قرمز به 3V3، مشکی به GND و زرد (DQ) به GPIO4. مقاومت ۴٫۷ کیلواهم بین DQ و 3V3 لازم است.' },
      { t: 'کتابخانه‌ها', d: 'OneWire و DallasTemperature و LiquidCrystal_I2C را نصب کن. آدرس سنسور را با readAddress در سریال ببین.' },
      { t: 'آستانه و هیسترزیس', d: 'برای گرم‌کردن: روشن زیر ۲۵ و خاموش بالای ۲۷. این فاصله‌ی ۲ درجه از چسبیدن رله جلوگیری می‌کند.' },
      { t: 'نمایش وضعیت', d: 'روی LCD دما، آستانه و وضعیت رله را نشان بده. با دو دکمه می‌توان آستانه را کم و زیاد کرد.' },
      { t: 'حالت امن', d: 'اگر سنسور قطع شد (قرائت −۱۲۷)، رله را خاموش کن و روی نمایشگر «خطای سنسور» بنویس.' }
    ],
    code: `// ترموستات DS18B20 — ESP32
// نصب: OneWire, DallasTemperature, LiquidCrystal_I2C
#include <OneWire.h>
#include <DallasTemperature.h>
#include <LiquidCrystal_I2C.h>

#define ONE_WIRE_BUS 4
#define RELAY_PIN 26
#define HEAT_ON 25.0
#define HEAT_OFF 27.0

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature sensors(&oneWire);
LiquidCrystal_I2C lcd(0x27, 16, 2);
bool heating = false;

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  sensors.begin();
  lcd.init(); lcd.backlight();
  lcd.setCursor(0, 0); lcd.print("Thermostat ready");
}

void loop() {
  sensors.requestTemperatures();
  float t = sensors.getTempCByIndex(0);
  if (t < -100) {
    digitalWrite(RELAY_PIN, LOW);
    lcd.setCursor(0, 0); lcd.print("Sensor error    ");
  } else {
    if (t < HEAT_ON) heating = true;
    if (t > HEAT_OFF) heating = false;
    digitalWrite(RELAY_PIN, heating ? HIGH : LOW);
    lcd.setCursor(0, 0); lcd.print("T="); lcd.print(t, 1); lcd.print("C ");
    lcd.setCursor(0, 1); lcd.print(heating ? "HEAT ON " : "HEAT OFF");
  }
  Serial.printf("T=%.1f heat=%d\\n", t, heating);
  delay(1000);
}`
  },
  {
    id: 'esp32-laser-gate-counter',
    t: 'شمارنده‌ی عبور با لیزر و LDR',
    icon: '🔦',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotlasergate',
    desc: 'یک ماژول لیزر خط به فتوسل می‌تابد. هر بار که کسی از جلوی پرتو رد شود، عدد شمارش یک بالا می‌رود و روی OLED ثبت می‌شود. شمارنده‌ی ورودی مغازه یا کارگاه.',
    modules: ['ESP32 DevKit V1', 'ماژول لیزر KY-008', 'فتوسل LDR', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'LASER', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'LASER', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'LASER', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: '3V3', to: 'LDR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'LDR', toPin: 'OUT', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'پرتو را برقرار کن', d: 'لیزر را روی فتوسل تنظیم کن تا پرتو وسط آن بنشیند. در نور پرتوی مداوم، مقدار آنالوگ را با analogRead بخوان (مثلاً ۴۰۰).' },
      { t: 'آستانه را پیدا کن', d: 'وقتی دست جلوی پرتو آمد، مقدار LDR افت می‌کند (مثلاً زیر ۱۵۰). آستانه را بین دو مقدار بگذار.' },
      { t: 'لبه‌ی افتاده را بشمار', d: 'فقط وقتی مقدار از بالای آستانه به زیر آن رفت، شمارش را یکی زیاد کن. این کار از شمارش تکراری جلوگیری می‌کند.' },
      { t: 'ضدتکرار', d: 'کمینه‌ی ۲۰۰ میلی‌ثانیه بین دو شمارش بگذار تا لرزش و عبور چندلایه دوباره نشمرده شود.' },
      { t: 'نمایش و ذخیره', d: 'عدد را روی OLED نشان بده و در حافظه‌ی داخلی ذخیره کن تا با قطع برق از بین نرود.' }
    ],
    code: `// شمارنده‌ی عبور با لیزر — ESP32
// نصب: Adafruit SSD1306, Adafruit GFX
#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <Preferences.h>

#define LASER_PIN 4
#define LDR_PIN 34
#define THRESHOLD 250

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
Preferences prefs;
long count = 0;
bool beam = true;
unsigned long lastHit = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LASER_PIN, OUTPUT);
  digitalWrite(LASER_PIN, HIGH);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
  prefs.begin("gate", true);
  count = prefs.getLong("count", 0);
  prefs.end();
}

void loop() {
  int v = analogRead(LDR_PIN);
  bool now = v > THRESHOLD;              // پرتو برقرار است؟
  if (beam && !now && millis() - lastHit > 200) {
    count++;
    lastHit = millis();
    prefs.begin("gate", false); prefs.putLong("count", count); prefs.end();
    Serial.print("count="); Serial.println(count);
  }
  beam = now;
  oled.clearDisplay();
  oled.setTextSize(2); oled.setCursor(10, 20); oled.print(count);
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Pass counter");
  oled.setCursor(0, 52); oled.print("beam "); oled.print(now ? "OK" : "BREAK");
  oled.display();
  delay(20);
}`
  },
  {
    id: 'esp32-ecg-ad8232',
    t: 'ضبط و نمایش سیگنال قلب با AD8232',
    icon: '❤️',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۶۰ دقیقه',
    scene: 'iotecg',
    desc: 'ماژول AD8232 سیگنال الکتریکی قلب (ECG) را تقویت می‌کند و ESP32 آن را با ADC می‌خواند. نمودار روی OLED یا در سریال‌پلاتر دیده می‌شود و ضربان تقریبی حساب می‌شود.',
    modules: ['ESP32 DevKit V1', 'AD8232 ECG sensor', 'الکترود چسبی ×3', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'AD8232', toPin: '3.3V', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'AD8232', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO36', to: 'AD8232', toPin: 'OUTPUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'AD8232', toPin: 'LO+', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'AD8232', toPin: 'LO-', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' }
    ],
    steps: [
      { t: 'الکترودها را درست بچسبان', d: 'RA (راست) زیر استخوان ترقوه راست، LA زیر ترقوه چپ و RL روی دنده‌ی چپ. پوست را تمیز و کمی مرطوب کن تا تماس خوب شود.' },
      { t: 'سیم‌ها', d: 'OUTPUT به GPIO36 (ADC1)، LO+ به GPIO32 و LO- به GPIO33. سیم‌های LEADS-OFF برای تشخیص جدا شدن الکترود است.' },
      { t: 'خواندن سیگنال', d: 'با analogRead در ۲۰۰ هرتز نمونه بگیر. اگر LO+ یا LO- یک شد یعنی الکترود جدا شده و باید اعلام کنی.' },
      { t: 'نمایش نمودار', d: 'روی OLED منحنی کوچک بکش یا در سریال‌پلاتر آردوینو ببین. مقدار خام را نرمال کن تا منحنی در کادر جا شود.' },
      { t: 'ضربان', d: 'با دیدن قله‌ی R (عبور از آستانه‌ی بالا) فاصله‌ی زمانی دو قله را بگیر و ۶۰ را تقسیم بر آن کن تا ضربان دقیقه‌ای به دست آید.' }
    ],
    code: `// پایش سیگنال قلب — AD8232 + ESP32
// نصب: Adafruit SSD1306, Adafruit GFX
#include <Wire.h>
#include <Adafruit_SSD1306.h>

#define ECG_PIN 36
#define LO_PLUS 32
#define LO_MINUS 33

Adafruit_SSD1306 oled(128, 64, &Wire, -1);
unsigned long lastBeat = 0;
int bpm = 0;
bool high = false;

void setup() {
  Serial.begin(115200);
  pinMode(LO_PLUS, INPUT);
  pinMode(LO_MINUS, INPUT);
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay(); oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  if (digitalRead(LO_PLUS) == 1 || digitalRead(LO_MINUS) == 1) {
    Serial.println("LEADS OFF");
    delay(500);
    return;
  }
  int v = analogRead(ECG_PIN);
  Serial.println(v);
  // تشخیص قله‌ی ساده
  if (v > 2800 && !high) {
    high = true;
    if (millis() - lastBeat > 250) {
      int dt = millis() - lastBeat;
      if (dt > 0) bpm = 60000 / dt;
      lastBeat = millis();
    }
  } else if (v < 2500) {
    high = false;
  }
  if (millis() - lastBeat > 3000) bpm = 0;
  if (millis() % 200 < 20) {
    oled.clearDisplay();
    oled.setTextSize(1); oled.setCursor(0, 0); oled.print("ECG AD8232");
    oled.setTextSize(2); oled.setCursor(0, 20); oled.print(bpm); oled.print(" bpm");
    oled.setTextSize(1); oled.setCursor(0, 50); oled.print("raw="); oled.print(v);
    oled.display();
  }
  delay(5);
}`
  },
  {
    id: 'esp32-water-level-ultrasonic',
    t: 'سطح‌سنج مخزن با سنسور و هشدار کم‌آبی',
    icon: '🪣',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotleveltank',
    desc: 'سنسور اولتراسونیک فاصله‌ی سطح آب تا لبه‌ی مخزن را می‌سنجد و درصد پرشدگی را حساب می‌کند. اگر آب از حد کم‌تر شد، بوق و پیام تلگرام می‌فرستد.',
    modules: ['ESP32 DevKit V1', 'سنسور اولتراسونیک HC-SR04', 'بوق فعال', 'LCD 16x2 I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'HC-SR04', toPin: 'TRIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'HC-SR04', toPin: 'ECHO', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'BUZZER', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: '#5b8cff' }
    ],
    steps: [
      { t: 'سنسور را بالای مخزن ببند', d: 'سنسور را رو به سطح آب و ۲۰ سانتیمتر بالای لبه نصب کن. فاصله‌ی خالی تا کف را اندازه بگیر (H_empty).' },
      { t: 'فاصله را بخوان', d: 'با پالس ۱۰ میکروثانیه‌ای روی TRIG و اندازه‌گیری زمان ECHO، فاصله = زمان × ۰٫۰۳۴ / ۲ سانتیمتر می‌شود.' },
      { t: 'درصد پرشدگی', d: 'درصد = (فاصله‌ی خالی − فاصله‌ی فعلی) ÷ (فاصله‌ی خالی − فاصله‌ی پر) × ۱۰۰. این عدد را محدود به ۰ تا ۱۰۰ کن.' },
      { t: 'صاف‌سازی', d: 'میانگین ۵ نمونه را بگیر و اگر نتیجه از حد قبلی بیشتر از ۵٪ پرید، همان مقدار قبلی را نگه دار (نویز سطح آب).' },
      { t: 'هشدار', d: 'زیر ۲۰٪ بوق را روشن کن و یک بار پیام «مخزن کم شد» به تلگرام بفرست. هر بار که دوباره پر شد، پرچم هشدار را صفر کن.' }
    ],
    code: `// سطح‌سنج مخزن — ESP32 + HC-SR04
// نصب: LiquidCrystal_I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

#define TRIG 5
#define ECHO 18
#define BUZZER 26
const float TANK_EMPTY = 40.0;   // فاصله‌ی سنسور تا کف (سانتی‌متر)
const float TANK_FULL  = 8.0;    // فاصله در حالت پر

LiquidCrystal_I2C lcd(0x27, 16, 2);
float lastPct = -1;

float distanceCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long d = pulseIn(ECHO, HIGH, 30000);
  return d * 0.034 / 2.0;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT); pinMode(BUZZER, OUTPUT);
  lcd.init(); lcd.backlight();
}

void loop() {
  float d = distanceCm();
  float pct = (TANK_EMPTY - d) / (TANK_EMPTY - TANK_FULL) * 100.0;
  pct = constrain(pct, 0, 100);
  if (lastPct >= 0 && abs(pct - lastPct) > 25) pct = lastPct;   // رد نویز
  lastPct = pct;
  digitalWrite(BUZZER, pct < 20 ? HIGH : LOW);
  lcd.setCursor(0, 0); lcd.print("Level: "); lcd.print(pct, 0); lcd.print("%  ");
  lcd.setCursor(0, 1); lcd.print("Dist:  "); lcd.print(d, 1); lcd.print(" cm ");
  Serial.printf("dist=%.1f pct=%.0f\\n", d, pct);
  delay(1000);
}`
  },
  {
    id: 'esp32-ble-beacon',
    t: 'بیکن بلوتوث BLE برای رهگیری و تبلیغ',
    icon: '📡',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotblebeacon',
    desc: 'ESP32 به‌صورت بیکن BLE پیام کوتاه خود را هر چند صد میلی‌ثانیه پخش می‌کند. تلفن‌های اطراف آن را می‌بینند؛ مناسب تبلیغ مغازه، رهگیری اتاق و تشخیص نزدیکی.',
    modules: ['ESP32 DevKit V1', 'آنتن داخلی برد', 'باتری ۳٫۷ ولت ۱۰۰۰ میلی‌آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BAT', toPin: '3V3', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'BAT', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: '#ffd23f' }
    ],
    steps: [
      { t: 'کتابخانه‌ی BLE را باز کن', d: 'ESP32 در Arduino IDE کتابخانه‌ی BLE را همراه دارد؛ نیازی به نصب نیست. BLEDevice::init را در setup صدا بزن.' },
      { t: 'بیکن را بساز', d: 'با BLEAdvertisementData نام دستگاه، سرویس UUID و manufacturer data را بگذار. UUID ثابت برای شناسایی کافی است.' },
      { t: 'فاصله‌ی پخش', d: 'startAdvertising را با فاصله‌ی ۱۰۰ تا ۳۰۰ میلی‌ثانیه تنظیم کن. هرچه بیشتر، مصرف باتری بیشتر.' },
      { t: 'نشانه‌ی زنده', d: 'LED روی GPIO2 هر ثانیه یک چشمک بزند تا بفهمی برد کار می‌کند. در حالت خواب، LED را خاموش کن.' },
      { t: 'تست با تلفن', d: 'با اپلیکیشن nRF Connect بیکن را ببین: نام، UUID و RSSI. با دور شدن از برد، RSSI کم می‌شود.' }
    ],
    code: `// بیکن BLE — ESP32
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

BLEAdvertising* adv;
uint8_t lastBlink = 0;

void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);
  BLEDevice::init("Academy-Beacon");
  adv = BLEDevice::getAdvertising();
  BLEAdvertisementData data;
  data.setName("Academy-Beacon");
  data.setManufacturerData("ACADEMY-01");
  adv->setAdvertisementData(data);
  adv->setMinPreferred(0x06);
  adv->setMaxPreferred(0x12);
  adv->start();
  Serial.println("BLE beacon advertising");
}

void loop() {
  if (millis() - lastBlink > 1000) {
    lastBlink = millis();
    digitalWrite(2, !digitalRead(2));
    Serial.printf("alive %lu s\\n", millis() / 1000);
  }
}`
  },
  {
    id: 'uno-binary-clock',
    t: 'ساعت باینری با LED و آردوینو',
    icon: '🕰️',
    level: 'متوسط',
    board: 'Arduino UNO R3',
    time: '۴۵ دقیقه',
    scene: 'iotbinclock',
    desc: 'ساعت را با LEDها به‌صورت باینری نشان می‌دهد: ۶ LED برای ساعت، ۶ LED برای دقیقه و ۲ LED برای ثانیه. نمایشی زیبا و تمرینی برای خواندن عدد دودویی.',
    modules: ['Arduino UNO R3', 'LED ۵ میلی‌متری ×14', 'مقاومت ۲۲۰ اهم ×14', 'DS3231 RTC Module'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'DS3231', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'A4', to: 'DS3231', toPin: 'SDA', color: '#5b8cff' },
      { from: 'UNO', fromPin: 'A5', to: 'DS3231', toPin: 'SCL', color: '#9b5de5' },
      { from: 'UNO', fromPin: 'D2', to: 'LED_HR', toPin: 'ANODE', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D8', to: 'LED_MIN', toPin: 'ANODE', color: '#34c97a' }
    ],
    steps: [
      { t: 'LEDها را بچین', d: '۱۴ LED را در دو ردیف بگذار: ۶ تای ساعت (D2 تا D7)، ۶ تای دقیقه (D8 تا D13) و ۲ تای ثانیه (A0 و A1). هر LED یک مقاومت ۲۲۰ اهم دارد.' },
      { t: 'ساعت را وصل کن', d: 'ماژول DS3231 را با SDA به A4 و SCL به A5 و VCC به 5V وصل کن. کتابخانه‌ی RTClib را نصب کن.' },
      { t: 'عدد را به بیت تبدیل کن', d: 'برای هر LED، بیت متناظر عدد را با (عدد >> i) & 1 بگیر و LED را روشن یا خاموش کن.' },
      { t: 'به‌روزرسانی', d: 'هر ثانیه ساعت را بخوان و LEDها را تازه کن. برای ساعت ۲۴ ساعته از h = now.hour() استفاده کن.' },
      { t: 'نور راحت', d: 'در شب با یک فتوسل یا ساعت، روشنایی LEDها را کم کن تا چشم اذیت نشود (PWM روی پایه‌های PWM).' }
    ],
    code: `// ساعت باینری — Arduino UNO + DS3231
// نصب: RTClib (Adafruit)
#include <Wire.h>
#include <RTClib.h>

RTC_DS3231 rtc;
const int HOUR_LED[6] = {2, 3, 4, 5, 6, 7};
const int MIN_LED[6]  = {8, 9, 10, 11, 12, 13};
const int SEC_LED[2]  = {A0, A1};

void showBinary(int value, const int* pins, int n) {
  for (int i = 0; i < n; i++) digitalWrite(pins[i], (value >> i) & 1);
}

void setup() {
  Serial.begin(115200);
  for (int i = 2; i <= 13; i++) pinMode(i, OUTPUT);
  pinMode(A0, OUTPUT); pinMode(A1, OUTPUT);
  Wire.begin();
  if (!rtc.begin()) { Serial.println("RTC not found"); while (1); }
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
}

void loop() {
  DateTime now = rtc.now();
  showBinary(now.hour(), HOUR_LED, 6);
  showBinary(now.minute(), MIN_LED, 6);
  showBinary(now.second() % 4, SEC_LED, 2);
  Serial.printf("%02d:%02d:%02d\\n", now.hour(), now.minute(), now.second());
  delay(500);
}`
  },
  {
    id: 'uno-burglar-alarm',
    t: 'دزدگیر ساده با PIR، کلید و بوق',
    icon: '🚨',
    level: 'مبتدی',
    board: 'Arduino UNO R3',
    time: '۴۰ دقیقه',
    scene: 'iotburglar',
    desc: 'سیستم دزدگیر با سنسور PIR، کلید فعال/غیرفعال و بوق: با دیدن حرکت بوق ۳۰ ثانیه می‌زند و LED هشدار روشن می‌شود. کلید رمزی ساده برای خاموش‌کردن.',
    modules: ['Arduino UNO R3', 'PIR HC-SR501', 'بوق ۵ ولت', 'کلید فشاری', 'LED قرمز'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D2', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: 'IN', color: '#f4a259' },
      { from: 'UNO', fromPin: 'D7', to: 'BUTTON', toPin: 'IN', color: '#34c97a' }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'OUT سنسور به D2، VCC به 5V و GND به GND. با پتانسیومتر حساسیت و زمان را تنظیم کن و ۶۰ ثانیه برای گرم‌شدن صبر کن.' },
      { t: 'کلید و بوق', d: 'یک سر کلید به D7 و سر دیگر به GND (با INPUT_PULLUP). بوق از D8 به GND و LED قرمز از D9 با مقاومت ۲۲۰ اهم.' },
      { t: 'حالت مسلح', d: 'با نگه‌داشتن کلید ۲ ثانیه، سیستم مسلح می‌شود و LED سبز (D10) چشمک می‌زند.' },
      { t: 'هشدار', d: 'در حالت مسلح، اگر D2 بالا شد بوق را ۳۰ ثانیه روشن کن و LED قرمز را چشمک بزن. سریال هم پیام ALARM چاپ کن.' },
      { t: 'خاموش‌کردن', d: 'با نگه‌داشتن کلید ۲ ثانیه در حالت هشدار، سیستم غیرفعال می‌شود. برای امنیت بیشتر کد رمز ۴ رقمی اضافه کن.' }
    ],
    code: `// دزدگیر ساده — Arduino UNO
#define PIR_PIN 2
#define BUTTON_PIN 7
#define BUZZER 8
#define LED_RED 9
#define LED_ARM 10

bool armed = false;
bool alarm = false;
unsigned long armPress = 0;
unsigned long alarmStart = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIR_PIN, INPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  pinMode(LED_ARM, OUTPUT);
  Serial.println("Burglar alarm ready");
}

void loop() {
  bool btn = digitalRead(BUTTON_PIN) == LOW;
  if (btn) {
    if (!armPress) armPress = millis();
    if (millis() - armPress > 2000) {
      armed = !armed; alarm = false;
      digitalWrite(BUZZER, LOW); digitalWrite(LED_RED, LOW);
      Serial.print(armed ? "ARMED" : "DISARMED"); Serial.println();
      armPress = 0;
      delay(300);
    }
  } else armPress = 0;

  if (armed && !alarm && digitalRead(PIR_PIN) == HIGH) {
    alarm = true; alarmStart = millis();
    Serial.println("ALARM!");
  }
  if (alarm) {
    digitalWrite(BUZZER, (millis() / 200) % 2);
    digitalWrite(LED_RED, (millis() / 150) % 2);
    if (millis() - alarmStart > 30000) { alarm = false; digitalWrite(BUZZER, LOW); digitalWrite(LED_RED, LOW); }
  } else if (armed) {
    digitalWrite(LED_ARM, (millis() / 500) % 2);
  } else digitalWrite(LED_ARM, LOW);
  delay(20);
}`
  },
  {
    id: 'uno-temperature-logger',
    t: 'دما‌سنج ثبت‌کننده روی SD با آردوینو',
    icon: '📈',
    level: 'متوسط',
    board: 'Arduino UNO R3',
    time: '۴۵ دقیقه',
    scene: 'iotlogsd',
    desc: 'دما را با LM35 می‌خواند و هر دقیقه یک سطر CSV روی کارت SD می‌نویسد. فایل را بعداً در اکسل باز می‌کنی و نمودار تغییرات دما را می‌بینی.',
    modules: ['Arduino UNO R3', 'ماژول کارت SD', 'سنسور LM35', 'نمایشگر LCD 16×2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'SD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'UNO', fromPin: 'GND', to: 'SD', toPin: 'GND', color: '#8a93a6' },
      { from: 'UNO', fromPin: 'D10', to: 'SD', toPin: 'CS', color: '#ffd23f' },
      { from: 'UNO', fromPin: 'D11', to: 'SD', toPin: 'MOSI', color: '#9b5de5' },
      { from: 'UNO', fromPin: 'D12', to: 'SD', toPin: 'MISO', color: '#34c97a' },
      { from: 'UNO', fromPin: 'D13', to: 'SD', toPin: 'SCK', color: '#f4a259' },
      { from: 'UNO', fromPin: 'A0', to: 'LM35', toPin: 'OUT', color: '#5b8cff' }
    ],
    steps: [
      { t: 'SD را وصل کن', d: 'CS به D10، MOSI به D11، MISO به D12 و SCK به D13. کارت را FAT32 فرمت کن و حتماً با مبدل ۳٫۳/۵ ولت تغذیه کن.' },
      { t: 'LM35 را بخوان', d: 'OUT سنسور به A0. دما = analogRead(A0) × ۵۰۰ ÷ ۱۰۲۴ به سانتی‌گراد. میانگین ۱۰ نمونه بگیر تا لرزش کم شود.' },
      { t: 'فایل را باز کن', d: 'در setup فایل temp.csv را برای نوشتن باز کن و سرسطر «زمان,دما» را بنویس. در هر سطر با flush ذخیره کن تا با قطع برق از دست نرود.' },
      { t: 'هر دقیقه ثبت کن', d: 'با millis() هر ۶۰ ثانیه یک سطر با شماره‌ی ثانیه و دما بنویس. اگر کارت پر شد، هشدار بده.' },
      { t: 'نمایش و بررسی', d: 'روی LCD دما و تعداد سطرهای ثبت‌شده را ببین. کارت را در کامپیوتر باز کن و در اکسل نمودار بگیر.' }
    ],
    code: `// ثبت‌کننده‌ی دما روی SD — Arduino UNO
// نصب: SD (همراه آردوینو), LiquidCrystal_I2C
#include <SPI.h>
#include <SD.h>
#include <LiquidCrystal_I2C.h>

#define SD_CS 10
#define LM35 A0

LiquidCrystal_I2C lcd(0x27, 16, 2);
File logFile;
unsigned long lastLog = 0;
long rows = 0;

float readTemp() {
  long sum = 0;
  for (int i = 0; i < 10; i++) { sum += analogRead(LM35); delay(5); }
  return (sum / 10.0) * 500.0 / 1024.0;
}

void setup() {
  Serial.begin(115200);
  lcd.init(); lcd.backlight();
  if (!SD.begin(SD_CS)) {
    Serial.println("SD init failed");
    lcd.print("SD error");
    while (1) delay(1000);
  }
  logFile = SD.open("temp.csv", FILE_WRITE);
  if (logFile) { logFile.println("second,temp_c"); logFile.flush(); }
  lcd.setCursor(0, 0); lcd.print("Logger ready");
}

void loop() {
  float t = readTemp();
  if (millis() - lastLog >= 60000UL || lastLog == 0) {
    lastLog = millis();
    if (logFile) {
      logFile.print(millis() / 1000); logFile.print(","); logFile.println(t, 2);
      logFile.flush(); rows++;
    }
    Serial.print("log row "); Serial.print(rows); Serial.print(" T="); Serial.println(t, 2);
  }
  lcd.setCursor(0, 0); lcd.print("T="); lcd.print(t, 1); lcd.print("C  ");
  lcd.setCursor(0, 1); lcd.print("rows="); lcd.print(rows); lcd.print("   ");
  delay(1000);
}`
  },
  {
    id: 'nodemcu-weather-web',
    t: 'ایستگاه هوای وب‌محور با NodeMCU و BMP280',
    icon: '🌤️',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۴۵ دقیقه',
    scene: 'iot8266weather',
    desc: 'NodeMCU دما و فشار را با BMP280 می‌خواند و یک صفحه‌ی وب زنده با نمودار ساده نشان می‌دهد. بدون نیاز به سرور، در همان شبکه‌ی خانه باز می‌شود.',
    modules: ['ESP8266 NodeMCU V3', 'BMP280 I2C', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'BMP280', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'BMP280', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D2', to: 'BMP280', toPin: 'SDA', color: '#5b8cff' },
      { from: 'NODEMCU', fromPin: 'D1', to: 'BMP280', toPin: 'SCL', color: '#9b5de5' },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'I2C را وصل کن', d: 'SDA به D2 (GPIO4) و SCL به D1 (GPIO5). هر دو ماژول روی یک گذرگاه I2C کار می‌کنند و آدرس‌هایشان فرق دارد.' },
      { t: 'کتابخانه‌ها', d: 'Adafruit BMP280 و ESP8266WebServer و Adafruit SSD1306 را نصب کن. Wire.begin(D2, D1) را فراموش نکن.' },
      { t: 'خواندن و ذخیره‌ی تاریخچه', d: 'هر ۳۰ ثانیه دما و فشار را بخوان و در آرایه‌ی ۲۴ خانه‌ای حلقه‌ای بگذار تا نمودار ۱۲ ساعته داشته باشی.' },
      { t: 'صفحه‌ی وب', d: 'در / صفحه‌ای با CSS ساده بساز که هر ۵ ثانیه با fetch مقدار تازه را بگیرد و نمایش بدهد.' },
      { t: 'نمایش محلی', d: 'روی OLED دما، فشار و IP برد را نشان بده تا بدون کامپیوتر هم ببینی.' }
    ],
    code: `// ایستگاه هوای وب‌محور — NodeMCU + BMP280
// نصب: Adafruit BMP280, Adafruit SSD1306, Adafruit GFX
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <Wire.h>
#include <Adafruit_BMP280.h>
#include <Adafruit_SSD1306.h>

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
Adafruit_BMP280 bmp;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
ESP8266WebServer server(80);

float temp = 0, pres = 0;
float hist[24];
int hidx = 0;

void setup() {
  Serial.begin(115200);
  Wire.begin(D2, D1);
  bmp.begin(0x76);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  Serial.print("IP: "); Serial.println(WiFi.localIP());
  server.on("/", []() {
    String s = "<!DOCTYPE html><html lang='fa' dir='rtl'><meta charset='utf-8'>"
      "<meta name='viewport' content='width=device-width,initial-scale=1'>"
      "<body style='background:#0b111c;color:#eef4ff;font-family:sans-serif;text-align:center;padding:24px'>"
      "<h1>ایستگاه هوا</h1><p style='font-size:28px'>" + String(temp, 1) + " °C</p>"
      "<p style='font-size:22px'>" + String(pres, 1) + " hPa</p>"
      "<p style='opacity:.6'>هر ۵ ثانیه تازه می‌شود</p></body></html>";
    server.send(200, "text/html; charset=utf-8", s);
  });
  server.on("/data", []() {
    server.send(200, "application/json", String("{\\"t\\":") + temp + ",\\"p\\":" + pres + "}");
  });
  server.begin();
}

void loop() {
  server.handleClient();
  static unsigned long last = 0;
  if (millis() - last < 5000) return;
  last = millis();
  temp = bmp.readTemperature();
  pres = bmp.readPressure() / 100.0F;
  hist[hidx] = temp; hidx = (hidx + 1) % 24;
  oled.clearDisplay();
  oled.setTextSize(1); oled.setCursor(0, 0); oled.print("Weather station");
  oled.setCursor(0, 16); oled.print("T: "); oled.print(temp, 1); oled.print(" C");
  oled.setCursor(0, 28); oled.print("P: "); oled.print(pres, 1); oled.print(" hPa");
  oled.setCursor(0, 44); oled.print(WiFi.localIP());
  oled.display();
  Serial.printf("T=%.1f P=%.1f\\n", temp, pres);
}`
  },
  {
    id: 'nodemcu-telegram-command',
    t: 'ربات تلگرامی برای کنترل رله با NodeMCU',
    icon: '🤖',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۵۰ دقیقه',
    scene: 'iot8266bot',
    desc: 'ربات تلگرام روی NodeMCU: با دستور /on و /off رله روشن و خاموش می‌شود و با /status وضعیت گزارش داده می‌شود. کنترل خانه از هر جای دنیا.',
    modules: ['ESP8266 NodeMCU V3', 'ماژول رله ۵ ولت', 'منبع ۵ ولت ۱ آمپر'],
    wires: [
      { from: 'NODEMCU', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D5', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'NODEMCU', fromPin: '3V3', to: 'LED', toPin: 'ANODE', color: '#34c97a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'LED', toPin: 'CATHODE', color: '#8a93a6' }
    ],
    steps: [
      { t: 'ربات را بساز', d: 'در تلگرام به BotFather پیام بده و ربات بساز تا توکن بگیری. سپس به ربات خود /start بده و chat_id را از getUpdates بخوان.' },
      { t: 'رله را وصل کن', d: 'IN رله به D5 (GPIO14)، VCC به VIN و GND به GND. رله را از ۲۲۰ ولت جدا نگه دار تا تست کامل نشده.' },
      { t: 'درخواست getUpdates', d: 'با WiFiClientSecure و http به api.telegram.org/bot<TOKEN>/getUpdates?offset=<lastId+1> درخواست بده و پیام تازه را بخوان.' },
      { t: 'دستورها', d: 'اگر متن پیام /on بود رله را روشن کن و جواب «روشن شد» بفرست. /off خاموش، /status وضعیت. فقط chat_id خودت را بپذیر.' },
      { t: 'گزارش و پایداری', d: 'هر ۳۰ ثانیه وضعیت را ذخیره کن و اگر WiFi قطع شد دوباره وصل شو. رله را با مقدار ذخیره‌شده همگام نگه دار.' }
    ],
    code: `// ربات تلگرام برای کنترل رله — NodeMCU
#include <ESP8266WiFi.h>
#include <WiFiClientSecure.h>
#include <ESP8266HTTPClient.h>

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
const char* TOKEN = "YOUR_BOT_TOKEN";
const char* CHAT_ID = "YOUR_CHAT_ID";
#define RELAY_PIN D5

long lastUpdate = 0;
bool relayOn = false;

void sendMsg(const String& text) {
  WiFiClientSecure c; c.setInsecure();
  HTTPClient h;
  h.begin(c, String("https://api.telegram.org/bot") + TOKEN + "/sendMessage?chat_id=" + CHAT_ID + "&text=" + text);
  h.GET(); h.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT); digitalWrite(RELAY_PIN, LOW);
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  Serial.print("IP: "); Serial.println(WiFi.localIP());
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) { WiFi.reconnect(); delay(2000); return; }
  WiFiClientSecure c; c.setInsecure();
  HTTPClient h;
  h.begin(c, String("https://api.telegram.org/bot") + TOKEN + "/getUpdates?offset=" + String(lastUpdate + 1));
  int code = h.GET();
  if (code == 200) {
    String body = h.getString();
    int pos = body.indexOf("update_id\\":");
    while (pos > 0) {
      int idStart = body.indexOf(":", pos) + 1;
      lastUpdate = body.substring(idStart, body.indexOf(",", idStart)).toInt();
      pos = body.indexOf("update_id\\":", pos + 10);
    }
    if (body.indexOf("/on") > 0) { relayOn = true; digitalWrite(RELAY_PIN, HIGH); sendMsg("روشن شد"); }
    if (body.indexOf("/off") > 0) { relayOn = false; digitalWrite(RELAY_PIN, LOW); sendMsg("خاموش شد"); }
    if (body.indexOf("/status") > 0) sendMsg(relayOn ? "روشن است" : "خاموش است");
  }
  h.end();
  delay(1500);
}`
  },
  {
    id: 'nodemcu-mqtt-dashboard',
    t: 'پایش دما با MQTT و داشبورد Node-RED',
    icon: '📊',
    level: 'متوسط',
    board: 'ESP8266 NodeMCU V3',
    time: '۵۵ دقیقه',
    scene: 'iot8266mqttdash',
    desc: 'NodeMCU دما را با DHT22 می‌خواند و به بروکر MQTT می‌فرستد. Node-RED روی کامپیوتر آن را روی داشبورد و نمودار نشان می‌دهد و می‌تواند دستور برگرداند.',
    modules: ['ESP8266 NodeMCU V3', 'DHT22', 'مقاومت ۴٫۷ کیلو‌اهم', 'بروکر MQTT (Mosquitto)'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'NODEMCU', fromPin: 'D4', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'NODEMCU', fromPin: '3V3', to: 'R_PULL', toPin: '1', color: '#f4a259' },
      { from: 'NODEMCU', fromPin: 'GND', to: 'LED', toPin: 'CATHODE', color: '#8a93a6' }
    ],
    steps: [
      { t: 'DHT22 را وصل کن', d: 'DATA به D4 (GPIO2) با مقاومت ۴٫۷ کیلواهم به 3V3. VCC به 3V3 و GND به GND. سنسور را از گرما و نور مستقیم دور کن.' },
      { t: 'بروکر را آماده کن', d: 'Mosquitto را روی کامپیوتر نصب کن (پورت ۱۸۸۳). اگر از بروکر عمومی استفاده می‌کنی، نام کاربری و رمز بگذار و در کد placeholder بگذار.' },
      { t: 'انتشار و اشتراک', d: 'با PubSubClient به بروکر وصل شو و هر ۱۰ ثانیه topic academy/temp و academy/hum را منتشر کن. روی academy/cmd مشترک شو.' },
      { t: 'Node-RED', d: 'یک گره mqtt in به academy/temp و academy/hum وصل کن و به chart و gauge بده. با flow هر ۱۰ ثانیه مقدار را نشان بده.' },
      { t: 'دستور برگشتی', d: 'در Node-RED یک mqtt out به academy/cmd بگذار و از NodeMCU با دریافت پیام ON/OFF رله را کنترل کن.' }
    ],
    code: `// پایش دما با MQTT — NodeMCU + DHT22
// نصب: PubSubClient, DHT sensor library
#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>

const char* SSID = "YOUR_WIFI";
const char* PASS = "YOUR_PASS";
const char* MQTT_HOST = "192.168.1.50";   // IP کامپیوتر بروکر
const int MQTT_PORT = 1883;

#define DHTPIN D4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);
WiFiClient net;
PubSubClient mqtt(net);

void onMsg(char* topic, byte* payload, unsigned int len) {
  String m;
  for (unsigned int i = 0; i < len; i++) m += (char)payload[i];
  Serial.print("cmd: "); Serial.println(m);
  if (m == "ON") digitalWrite(LED_BUILTIN, LOW);
  if (m == "OFF") digitalWrite(LED_BUILTIN, HIGH);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);
  dht.begin();
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(onMsg);
}

void loop() {
  if (!mqtt.connected()) {
    if (mqtt.connect("nodemcu-dht")) mqtt.subscribe("academy/cmd");
    else { delay(2000); return; }
  }
  mqtt.loop();
  static unsigned long last = 0;
  if (millis() - last < 10000) return;
  last = millis();
  float t = dht.readTemperature(), h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { Serial.println("DHT read failed"); return; }
  mqtt.publish("academy/temp", String(t, 1).c_str());
  mqtt.publish("academy/hum", String(h, 1).c_str());
  Serial.printf("T=%.1f H=%.1f\\n", t, h);
}`
  },
  {
    id: 'raspi-pihole-dns',
    t: 'فیلتر تبلیغات با Pi-hole روی رزبری پای',
    icon: '🛡️',
    level: 'متوسط',
    board: 'Raspberry Pi 4 Model B',
    time: '۶۰ دقیقه',
    scene: 'iotpihole',
    desc: 'Pi-hole روی رزبری پای یک DNS محلی می‌سازد که درخواست‌های تبلیغاتی را رد می‌کند. همه‌ی دستگاه‌های خانه DNS خود را به پای می‌دهند و تبلیغات در کل شبکه حذف می‌شود.',
    modules: ['Raspberry Pi 4 Model B', 'کارت microSD 16GB', 'منبع ۵ ولت ۳ آمپر', 'کابل شبکه'],
    wires: [
      { from: 'PI', fromPin: 'Pin 2 (5V)', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'PI', fromPin: 'Pin 6 (GND)', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'PI', fromPin: 'RJ45', to: 'ROUTER', toPin: 'LAN', color: '#34c97a' }
    ],
    steps: [
      { t: 'سیستم را آماده کن', d: 'Raspberry Pi OS Lite را روی کارت نصب کن، ssh را روشن کن و IP ثابت به پای بده تا آدرس DNS همیشه همان بماند.' },
      { t: 'Pi-hole را نصب کن', d: 'با دستور curl -sSL https://install.pi-hole.net | bash نصب را شروع کن. در نصب، بالاخص «Listen on all interfaces» را انتخاب کن.' },
      { t: 'روتر را تنظیم کن', d: 'در روتر خانه، DNS اصلی را IP پای بگذار (یا DHCP دستی به پای بده). دستگاه‌ها با وصل دوباره، DNS تازه را می‌گیرند.' },
      { t: 'لیست‌های فیلتر', d: 'در پنل Pi-hole (http://IP/admin) لیست‌های تبلیغات را اضافه و به‌روز کن. صفحه‌ی Query Log را ببین تا بفهمی چه چیزهایی مسدود شده‌اند.' },
      { t: 'پشتیبان و پایدار', d: 'با teleporter از تنظیمات پشتیبان بگیر. برای دسترسی از بیرون از شبکه، از VPN استفاده کن نه پورت باز.' }
    ],
    code: `#!/bin/bash
# نصب و راه‌اندازی Pi-hole روی رزبری پای (Raspberry Pi OS)
set -e

echo "[1/4] بروزرسانی سیستم..."
sudo apt-get update && sudo apt-get upgrade -y

echo "[2/4] نصب Pi-hole..."
curl -sSL https://install.pi-hole.net | bash

echo "[3/4] تنظیم DNS محلی برای همه‌ی دستگاه‌ها..."
# در روتر DNS اصلی را به IP این پای بده؛ اینجا فقط IP پای را نشان می‌دهیم
ip -4 addr show | grep -oP '(?<=inet\\s)\\d+(\\.\\d+){3}'

echo "[4/4] گذرواژه‌ی پنل مدیریت:"
sudo pihole setpassword

echo "پنل: http://$(hostname -I | awk '{print $1}')/admin"
echo "برای افزودن لیست‌های تبلیغات از پنل > Lists استفاده کن"
`
  },
  {
    id: 'raspi-vpn-server',
    t: 'سرور VPN شخصی با WireGuard روی رزبری پای',
    icon: '🔐',
    level: 'پیشرفته',
    board: 'Raspberry Pi 4 Model B',
    time: '۶۰ دقیقه',
    scene: 'iotwgvpn',
    desc: 'WireGuard روی رزبری پای یک تونل امن می‌سازد. از هر جای دنیا به شبکه‌ی خانه وصل می‌شوی و به دستگاه‌های داخلی دسترسی داری. سبک و سریع.',
    modules: ['Raspberry Pi 4 Model B', 'کارت microSD 16GB', 'پورت UDP 51820 باز', 'کلیدهای WireGuard'],
    wires: [
      { from: 'PI', fromPin: 'Pin 2 (5V)', to: 'PSU', toPin: '5V', color: '#e04a4a' },
      { from: 'PI', fromPin: 'Pin 6 (GND)', to: 'PSU', toPin: 'GND', color: '#8a93a6' },
      { from: 'PI', fromPin: 'RJ45', to: 'ROUTER', toPin: 'LAN', color: '#34c97a' }
    ],
    steps: [
      { t: 'نصب WireGuard', d: 'با sudo apt install wireguard نصبش کن. برای کلیدها: wg genkey | tee privatekey | wg pubkey > publickey.' },
      { t: 'تنظیم سرور', d: 'در /etc/wireguard/wg0.conf آدرس سرور 10.8.0.1/24، ListenPort 51820 و کلید خصوصی را بگذار. برای هر کاربر یک بخش [Peer] با کلید عمومی‌اش بساز.' },
      { t: 'فعال‌سازی فوروارد', d: 'در /etc/sysctl.conf مقدار net.ipv4.ip_forward=1 را فعال کن و با iptables قاعده‌ی MASQUERADE برای eth0 بگذار.' },
      { t: 'کلاینت', d: 'در تلفن/کامپیوتر اپ WireGuard را نصب و فایل تنظیم با آدرس Endpoint (IP یا دامنه‌ی خانه)، Port 51820 و AllowedIPs 0.0.0.0/0 را بساز.' },
      { t: 'امنیت', d: 'کلید خصوصی را هرگز نفرست. برای دسترسی از بیرون یا DDNS یا IP ثابت لازم است و پورت UDP را در روتر باز کن.' }
    ],
    code: `# راه‌اندازی WireGuard روی رزبری پای
# اجرا با sudo bash setup-wg.sh

set -e
apt-get update && apt-get install -y wireguard iptables

# ۱) کلیدها
mkdir -p /etc/wireguard && cd /etc/wireguard
umask 077
[ -f privatekey ] || wg genkey | tee privatekey | wg pubkey > publickey

# ۲) تنظیم سرور
cat > wg0.conf <<EOF
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = $(cat privatekey)
PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -t nat -D POSTROUTING -o eth0 -j MASQUERADE

# کلاینت‌ها را اینجا اضافه کن:
# [Peer]
# PublicKey = <کلید عمومی کلاینت>
# AllowedIPs = 10.8.0.2/32
EOF

# ۳) فوروارد
sed -i 's/^#net.ipv4.ip_forward=1/net.ipv4.ip_forward=1/' /etc/sysctl.conf
sysctl -p

# ۴) اجرا
systemctl enable --now wg-quick@wg0
echo "کلید عمومی سرور: $(cat /etc/wireguard/publickey)"
echo "پورت UDP 51820 را در روتر باز کن"
`
  },
  {
    id: 'pico-w-weather-web',
    t: 'ایستگاه هوا با Pico W و صفحه‌ی وب (MicroPython)',
    icon: '🌦️',
    level: 'مبتدی',
    board: 'Raspberry Pi Pico W',
    time: '۴۵ دقیقه',
    scene: 'iotpicowx',
    desc: 'Pico W دما و فشار را با BMP280 می‌خواند و صفحه‌ی وب ساده‌ای با اعداد زنده نشان می‌دهد. نمونه‌ی خوبی برای یاد گرفتن وب‌سرور MicroPython.',
    modules: ['Raspberry Pi Pico W', 'BMP280 I2C', 'OLED SSD1306 0.96" I2C', 'کابل Micro-USB'],
    wires: [
      { from: 'PICO', fromPin: '3V3 (Pin 36)', to: 'BMP280', toPin: 'VCC', color: '#e04a4a' },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'BMP280', toPin: 'GND', color: '#8a93a6' },
      { from: 'PICO', fromPin: 'GPIO4 (Pin 6)', to: 'BMP280', toPin: 'SDA', color: '#5b8cff' },
      { from: 'PICO', fromPin: 'GPIO5 (Pin 7)', to: 'BMP280', toPin: 'SCL', color: '#9b5de5' },
      { from: 'PICO', fromPin: 'GPIO4 (Pin 6)', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'PICO', fromPin: 'GPIO5 (Pin 7)', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
    ],
    steps: [
      { t: 'I2C را وصل کن', d: 'SDA به GPIO4 (پایه ۶) و SCL به GPIO5 (پایه ۷). VCC به 3V3 (پایه ۳۶) و GND به پایه ۳۸. هر دو ماژول روی یک گذرگاه سوارند.' },
      { t: 'کتابخانه‌ها', d: 'در Pico، فایل bmp280.py و ssd1306.py را در کنار main.py بگذار. در MicroPython آدرس I2C را با scan پیدا کن.' },
      { t: 'خواندن مقادیر', d: 'با bmp280.BMP280(i2c) دما و فشار را بگیر. فشار را بر ۱۰۰ تقسیم کن تا هکتوپاسکال شود.' },
      { t: 'وب‌سرور', d: 'با asyncio یک سرور ساده روی پورت ۸۰ بساز که در / صفحه‌ی HTML با اعداد و در /data پاسخ JSON بدهد.' },
      { t: 'تازه‌سازی', d: 'صفحه با متا refresh هر ۵ ثانیه تازه شود یا با fetch مقدار بگیرد. IP برد را در سریال چاپ کن.' }
    ],
    code: `# ایستگاه هوا با Pico W — MicroPython
# کتابخانه‌های لازم در کنار main.py: bmp280.py, ssd1306.py
import network, time, json
import uasyncio as asyncio
from machine import I2C, Pin
from bmp280 import BMP280
from ssd1306 import SSD1306_I2C

SSID = "YOUR_WIFI"
PASS = "YOUR_PASS"

i2c = I2C(0, sda=Pin(4), scl=Pin(5), freq=400000)
print("I2C devices:", i2c.scan())
bmp = BMP280(i2c)
oled = SSD1306_I2C(128, 64, i2c)
temp = 0.0
pres = 0.0

def read_sensor():
    global temp, pres
    temp = bmp.temperature
    pres = bmp.pressure / 100.0

async def web_client(reader, writer):
    try:
        req = await reader.readline()
        path = req.split(b" ")[1].decode() if b" " in req else "/"
        while True:
            line = await reader.readline()
            if line in (b"\\r\\n", b""):
                break
        if path.startswith("/data"):
            body = json.dumps({"t": round(temp, 1), "p": round(pres, 1)})
            ctype = "application/json"
        else:
            body = ("<!DOCTYPE html><html lang='fa' dir='rtl'><meta charset='utf-8'>"
                    "<body style='background:#0b111c;color:#eef4ff;font-family:sans-serif;text-align:center;padding:24px'>"
                    "<h1>ایستگاه هوا</h1><p style='font-size:28px'>%.1f °C</p><p style='font-size:22px'>%.1f hPa</p>"
                    "<meta http-equiv='refresh' content='5'></body></html>") % (temp, pres)
            ctype = "text/html; charset=utf-8"
        writer.write(("HTTP/1.1 200 OK\\r\\nContent-Type: %s\\r\\nConnection: close\\r\\n\\r\\n" % ctype).encode() + body.encode())
        await writer.drain()
    finally:
        writer.close()
        await writer.wait_closed()

async def main():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    wlan.connect(SSID, PASS)
    while not wlan.isconnected():
        await asyncio.sleep(0.5)
    print("IP:", wlan.ifconfig()[0])
    server = await asyncio.start_server(web_client, "0.0.0.0", 80)
    while True:
        read_sensor()
        oled.fill(0)
        oled.text("Pico W weather", 0, 0)
        oled.text("T: %.1f C" % temp, 0, 20)
        oled.text("P: %.1f hPa" % pres, 0, 32)
        oled.text(wlan.ifconfig()[0], 0, 48)
        oled.show()
        print("T=%.1f P=%.1f" % (temp, pres))
        await asyncio.sleep(5)

asyncio.run(main())
`
  },
  {
    id: 'pico-w-servo-knob',
    t: 'کنترل سروو با پتانسیومتر روی Pico W و نمایش زاویه',
    icon: '🎛️',
    level: 'مبتدی',
    board: 'Raspberry Pi Pico W',
    time: '۳۵ دقیقه',
    scene: 'iotpicoservo',
    desc: 'پتانسیومتر زاویه‌ی سروو را تنظیم می‌کند و OLED مقدار را نشان می‌دهد. تمرین پایه‌ی ADC، PWM و نمایشگر در MicroPython.',
    modules: ['Raspberry Pi Pico W', 'سروو SG90', 'پتانسیومتر ۱۰ کیلواهم', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'PICO', fromPin: '3V3 (Pin 36)', to: 'POT', toPin: 'VCC', color: '#e04a4a' },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'POT', toPin: 'GND', color: '#8a93a6' },
      { from: 'PICO', fromPin: 'GPIO26 (Pin 31)', to: 'POT', toPin: 'WIPER', color: '#ffd23f' },
      { from: 'PICO', fromPin: 'GPIO15 (Pin 20)', to: 'SERVO', toPin: 'PWM', color: '#f4a259' },
      { from: 'PICO', fromPin: 'VBUS (Pin 40)', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'SERVO', toPin: 'GND', color: '#8a93a6' }
    ],
    steps: [
      { t: 'پتانسیومتر را وصل کن', d: 'دو سر پتانسیومتر به 3V3 و GND و سر وسط (wiper) به GPIO26 (ADC0، پایه ۳۱).' },
      { t: 'سروو را وصل کن', d: 'سیم نارنجی به GPIO15 (پایه ۲۰)، قرمز به VBUS (پایه ۴۰) و مشکی به GND. برای سروو بزرگ‌تر منبع جداگانه بده.' },
      { t: 'PWM را بساز', d: 'با PWM(Pin(15)) فرکانس ۵۰ هرتز بگذار. برای زاویه‌ی ۰ تا ۱۸۰، duty را بین حدود ۲۵۰۰ و ۷۵۰۰ (در ۱۶ بیت) تغییر بده.' },
      { t: 'ADC را بخوان', d: 'مقدار ۱۶ بیتی ADC را بخوان و به زاویه‌ی ۰ تا ۱۸۰ نگاشت کن. میانگین ۵ نمونه بگیر تا لرزش کم شود.' },
      { t: 'نمایش', d: 'زاویه و درصد را روی OLED نشان بده و هر ۱۰۰ میلی‌ثانیه تازه کن.' }
    ],
    code: `# کنترل سروو با پتانسیومتر — Raspberry Pi Pico W (MicroPython)
# کتابخانه‌ی لازم: ssd1306.py
import time
from machine import Pin, ADC, PWM, I2C
from ssd1306 import SSD1306_I2C

pot = ADC(Pin(26))
servo = PWM(Pin(15))
servo.freq(50)

i2c = I2C(0, sda=Pin(4), scl=Pin(5), freq=400000)
oled = SSD1306_I2C(128, 64, i2c)

def read_angle():
    total = 0
    for _ in range(5):
        total += pot.read_u16()
        time.sleep_ms(2)
    raw = total / 5
    return int(raw * 180 / 65535)

while True:
    angle = read_angle()
    # ۵۰ هرتز: دوره ۲۰ms؛ ۰.۵ms تا ۲.۵ms برای ۰ تا ۱۸۰ درجه
    duty = int(1638 + angle * (8192 - 1638) / 180)
    servo.duty_u16(duty)
    oled.fill(0)
    oled.text("Servo angle", 0, 0)
    oled.text(str(angle) + " deg", 0, 20)
    oled.text("duty=" + str(duty), 0, 36)
    oled.show()
    print("angle", angle, "duty", duty)
    time.sleep_ms(100)
`
  },
  {
    id: 'pico-w-soil-moisture',
    t: 'سنجش رطوبت خاک با Pico W و هشدار وب',
    icon: '🌱',
    level: 'مبتدی',
    board: 'Raspberry Pi Pico W',
    time: '۴۰ دقیقه',
    scene: 'iotpicomoist',
    desc: 'سنسور رطوبت خاک را با ADC می‌خواند و درصد رطوبت را روی صفحه‌ی وب نشان می‌دهد. اگر خاک خشک شد، LED قرمز روشن می‌شود و پیام هشدار روی صفحه می‌آید.',
    modules: ['Raspberry Pi Pico W', 'سنسور رطوبت خاک خازنی', 'LED قرمز', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'PICO', fromPin: '3V3 (Pin 36)', to: 'SOIL', toPin: 'VCC', color: '#e04a4a' },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'SOIL', toPin: 'GND', color: '#8a93a6' },
      { from: 'PICO', fromPin: 'GPIO26 (Pin 31)', to: 'SOIL', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'PICO', fromPin: 'GPIO15 (Pin 20)', to: 'LED', toPin: 'ANODE', color: '#f4a259' },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'LED', toPin: 'CATHODE', color: '#8a93a6' }
    ],
    steps: [
      { t: 'سنسور را وصل کن', d: 'VCC به 3V3، GND به GND و AOUT به GPIO26 (ADC0). سنسور خازنی بهتر از نوع دو میله‌ای است چون خورده نمی‌شود.' },
      { t: 'کالیبره کن', d: 'مقدار ADC در هوا (خشک) و در آب (خیس) را یادداشت کن؛ مثلاً خشک ۶۰۰۰۰ و خیس ۲۰۰۰۰. درصد = (خشک − فعلی) ÷ (خشک − خیس).' },
      { t: 'صاف‌سازی', d: 'میانگین ۱۰ نمونه را بگیر و به بازه‌ی ۰ تا ۱۰۰ محدود کن تا نویز و خطای لبه‌ها نباشد.' },
      { t: 'آستانه‌ی خشکی', d: 'اگر درصد زیر ۳۰ شد LED قرمز را روشن کن و روی OLED بنویس «آبیاری لازم». بالای ۳۵ خاموشش کن (هیسترزیس).' },
      { t: 'صفحه‌ی وب', d: 'با asyncio سرور ساده بساز که درصد، وضعیت و زمان آخرین آبیاری را نشان بدهد.' }
    ],
    code: `# سنجش رطوبت خاک — Raspberry Pi Pico W (MicroPython)
import network, time
import uasyncio as asyncio
from machine import Pin, ADC
from ssd1306 import SSD1306_I2C
from machine import I2C

SSID = "YOUR_WIFI"
PASS = "YOUR_PASS"
DRY = 60000     # مقدار ADC در هوای خشک
WET = 20000     # مقدار ADC در آب

soil = ADC(Pin(26))
led = Pin(15, Pin.OUT)
i2c = I2C(0, sda=Pin(4), scl=Pin(5), freq=400000)
oled = SSD1306_I2C(128, 64, i2c)
pct = 0
need_water = False

def read_moisture():
    global pct, need_water
    total = 0
    for _ in range(10):
        total += soil.read_u16()
        time.sleep_ms(5)
    raw = total / 10
    pct = int((DRY - raw) * 100 / (DRY - WET))
    pct = max(0, min(100, pct))
    if pct < 30: need_water = True
    if pct > 35: need_water = False
    led.value(1 if need_water else 0)

async def web_client(reader, writer):
    try:
        await reader.readline()
        while True:
            line = await reader.readline()
            if line in (b"\\r\\n", b""): break
        body = ("<!DOCTYPE html><html lang='fa' dir='rtl'><meta charset='utf-8'>"
                "<body style='background:#0b111c;color:#eef4ff;font-family:sans-serif;text-align:center;padding:24px'>"
                "<h1>رطوبت خاک</h1><p style='font-size:40px'>%d%%</p>"
                "<p style='font-size:20px'>%s</p>"
                "<meta http-equiv='refresh' content='5'></body></html>") % (pct, "آبیاری لازم است" if need_water else "خاک خوب است")
        writer.write(b"HTTP/1.1 200 OK\\r\\nContent-Type: text/html; charset=utf-8\\r\\nConnection: close\\r\\n\\r\\n" + body.encode())
        await writer.drain()
    finally:
        writer.close()
        await writer.wait_closed()

async def main():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    wlan.connect(SSID, PASS)
    while not wlan.isconnected():
        await asyncio.sleep(0.5)
    print("IP:", wlan.ifconfig()[0])
    await asyncio.start_server(web_client, "0.0.0.0", 80)
    while True:
        read_moisture()
        oled.fill(0)
        oled.text("Soil moisture", 0, 0)
        oled.text("%d%%" % pct, 0, 20)
        oled.text("WATER!" if need_water else "OK", 0, 40)
        oled.show()
        print("moisture", pct)
        await asyncio.sleep(5)

asyncio.run(main())
`
  },
  {
    id: 'esp32-ds3231-ntp-clock',
    t: 'ساعت رومیزی با DS3231 و صفحه‌ی وب',
    icon: '🕰️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotds3231web',
    desc: 'ساعت را از DS3231 می‌خواند (دقیق حتی بدون اینترنت) و هر چند ساعت با NTP هم‌زمان می‌کند. ساعت و تاریخ را روی LCD و صفحه‌ی وب نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'DS3231 RTC Module', 'LCD 16x2 I2C', 'باتری سکه‌ای CR2032'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS3231', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'LCD', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🧪',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotccs811',
    desc: 'CCS811 گازهای آلی فرار (VOC) و دی‌اکسید کربن معادل را با حسگر فلزی-اکسیدی می‌سنجد و روی I2C عدد eCO2 و TVOC می‌دهد. برای پایش کیفیت هوای اتاق و آشپزخانه.',
    modules: ['ESP32 DevKit V1', 'ماژول CCS811', 'OLED SSD1306 0.96" I2C', 'مقاومت ۴٫۷ کیلواهم ×2'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'CCS811', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'CCS811', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'CCS811', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'CCS811', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'CCS811', toPin: 'WAKE', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🚨',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotmpufall',
    desc: 'MPU6050 شتاب و چرخش سه‌محوره را می‌خواند. الگوریتم ساده‌ی سقوط: جهش بزرگ شتاب و سپس بی‌حرکتی چند ثانیه‌ای؛ در صورت تأیید، پیام هشدار به واتس‌اپ/تلگرام می‌رود.',
    modules: ['ESP32 DevKit V1', 'ماژول MPU6050', 'بوق فعال ۵ ولت', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MPU6050', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MPU6050', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MPU6050', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MPU6050', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'LED', toPin: 'IN', color: '#f4a259' }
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
    icon: '❤️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotmax30102',
    desc: 'MAX30102 ضربان قلب و اشباع اکسیژن خون را با نور مادون قرمز و قرمز می‌سنجد. عدد ضربان و SpO2 روی OLED می‌آید و در سریال هم ثبت می‌شود.',
    modules: ['ESP32 DevKit V1', 'ماژول MAX30102', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MAX30102', toPin: 'VIN', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MAX30102', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MAX30102', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MAX30102', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '💧',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotyfs201',
    desc: 'سنسور YF-S201 با چرخش پره و حسگر هال، پالس می‌دهد؛ هر ۴۵۰ پالس یک لیتر است. با شمارش پالس، دبی لحظه‌ای و مصرف کل آب محاسبه می‌شود.',
    modules: ['ESP32 DevKit V1', 'سنسور دبی YF-S201', 'LCD 16x2 I2C', 'مقاومت ۱۰ کیلو‌اهم'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'YF-S201', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'YF-S201', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'YF-S201', toPin: 'SIGNAL', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'LCD', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: '3V3', to: 'LCD', toPin: 'VCC', color: '#e04a4a' }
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
    icon: '🔋',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotina226',
    desc: 'INA226 ولتاژ، جریان و توان را با دقت ۱۶ بیت می‌سنجد و شنت را جدا دارد. برای پایش باتری لیتیومی و هشدار پیش از خالی شدن و قطع بار.',
    modules: ['ESP32 DevKit V1', 'ماژول INA226', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'INA226', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'INA226', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'INA226', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'INA226', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'OLED', toPin: 'SDA', color: '#5b8cff' }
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
    icon: '🗄️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotsdlog',
    desc: 'دمای DS18B20 هر دقیقه با زمان دقیق RTC در فایل CSV روی کارت SD ذخیره می‌شود. فایل را می‌توان در اکسل باز کرد و نمودار گرفت.',
    modules: ['ESP32 DevKit V1', 'ماژول کارت SD', 'DS18B20', 'DS3231 RTC Module'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'SD', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SD', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'SD', toPin: 'CS', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'SD', toPin: 'MOSI', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'SD', toPin: 'MISO', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: '#5b8cff' }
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
    icon: '❄️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotirac',
    desc: 'با یک LED مادون قرمز و کتابخانه‌ی IRremote، کد ریموت کولر گازی ضبط و دوباره ارسال می‌شود. ESP32 آن را با صفحه‌ی وب یا زمان‌بندی روشن و خاموش می‌کند.',
    modules: ['ESP32 DevKit V1', 'فرستنده‌ی IR 940 نانومتر', 'ترانزیستور S8050', 'مقاومت ۱۰۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'IRTX', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'IRTX', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'IRTX', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'LED', toPin: 'IN', color: '#f4a259' }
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
    icon: '📏',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotvl53l0x',
    desc: 'VL53L0X فاصله را با لیزر و مثلث‌بندی تا ۲ متر و با دقت میلی‌متری می‌سنجد. روی یک سروو می‌نشیند و نقشه‌ی فاصله‌ی اطراف را با چند زاویه می‌سازد.',
    modules: ['ESP32 DevKit V1', 'ماژول VL53L0X', 'سروو SG90', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VL53L0X', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'VL53L0X', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VL53L0X', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VL53L0X', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: '#f4a259' }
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
    icon: '⏱️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotrelaysched',
    desc: 'رله‌ی ۵ ولت را با ساعت اینترنتی (NTP) در ساعت‌های دلخواه روشن و خاموش می‌کند: پمپ آب، لامپ یا فن. صفحه‌ی وب کوچک هم وضعیت و زمان‌بندی را نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'ماژول رله ۵ ولت', 'LED وضعیت', 'دکمه‌ی دستی'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO0', to: 'BTN', toPin: 'SW', color: '#34c97a' }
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
    icon: '🌀',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotfanpwm',
    desc: 'دمای اتاق را با DHT22 می‌سنجد و سرعت فن را با PWM پله‌ای کم و زیاد می‌کند: زیر ۲۵ درجه خاموش، تا ۳۵ درجه پرشدت. هم آرام‌تر است و هم برق کمتری می‌برد.',
    modules: ['ESP32 DevKit V1', 'DHT22 Temperature Humidity Sensor', 'ماژول ماسفت IRF520', 'فن ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO15', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'MOSFET', toPin: 'SIG', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GND', to: 'MOSFET', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'VIN', to: 'FAN', toPin: 'VCC', color: '#e04a4a' }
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
    icon: '📶',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotrf433gw',
    desc: 'ماژول گیرنده‌ی ۴۳۳ مگاهرتز (XY-MK-5V) داده‌ی سنسورهای ارزان بی‌سیم را می‌گیرد و ESP32 آن را روی MQTT منتشر می‌کند تا در داشبورد خانه دیده شود.',
    modules: ['ESP32 DevKit V1', 'گیرنده‌ی ۴۳۳ مگاهرتز XY-MK-5V', 'آنتن ۱۷ سانتی‌متری', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'RX433', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RX433', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RX433', toPin: 'DATA', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: '#34c97a' }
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
    icon: '🌈',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotneoclock',
    desc: 'ماتریس ۸×۸ آدرس‌پذیر WS2812 با عددهای بزرگ و رنگی ساعت را نشان می‌دهد. ساعت از NTP می‌آید و رنگ صفحه با ساعت روز عوض می‌شود.',
    modules: ['ESP32 DevKit V1', 'ماتریس ۸×۸ WS2812', 'DS3231 RTC Module', 'مقاومت ۳۳۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'MATRIX', toPin: '5V', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MATRIX', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'MATRIX', toPin: 'DIN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'DS3231', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'DS3231', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🛏️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotbedmat',
    desc: 'یک فیلم فشاری زیر تشک یا روی صندلی نصب می‌شود و با وزن شخص مقاومتش کم می‌شود. ESP32 با تقسیم مقاومتی حضور را تشخیص می‌دهد و اعلان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'فیلم فشاری FSR 402', 'مقاومت ۱۰ کیلو‌اهم', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'FSR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'FSR', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'FSR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: '#34c97a' }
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
    icon: '📱',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۵۵ دقیقه',
    scene: 'iotsim800',
    desc: 'ماژول SIM800L با کارت SIM پیامک می‌فرستد و در جاهایی که وای‌فای نیست کار می‌کند. با سنسور حرکت، در صورت تشخیص، پیامک هشدار به شماره‌ی مالک می‌رود.',
    modules: ['ESP32 DevKit V1', 'ماژول SIM800L', 'مبدل ۴ به ۳٫۳ ولت', 'PIR HC-SR501', 'خازن ۱۰۰۰ میکروفاراد'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'SIM800L', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SIM800L', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'SIM800L', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'SIM800L', toPin: 'RX', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'PIR', toPin: 'OUT', color: '#ffd23f' }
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
    icon: '🦠',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotuvc',
    desc: 'لامپ UV-C با زمان‌بندی دقیق اتاق را ضدعفونی می‌کند و تا وقتی کسی در اتاق است روشن نمی‌شود. قفل ایمنی با سنسور PIR و بازر هشدار از چشم آسیب‌دیده جلوگیری می‌کند.',
    modules: ['ESP32 DevKit V1', 'ماژول رله ۵ ولت', 'PIR HC-SR501', 'بوق فعال ۵ ولت', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: '#f4a259' }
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
    icon: '☀️',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۵۵ دقیقه',
    scene: 'iotsolartrack',
    desc: 'چهار LDR در چهار گوشه‌ی پنل، جهت نور را می‌سنجند و دو سروو پنل را به سمت خورشید می‌چرخانند. تولید پنل تا ۳۰ درصد بیشتر می‌شود.',
    modules: ['ESP32 DevKit V1', 'چهار LDR ۵ میلی‌متری', 'مقاومت ۱۰ کیلواهم ×4', 'دو سروو SG90', 'پنل خورشیدی کوچک'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'LDR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'LDR', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'LDR', toPin: 'TL', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO35', to: 'LDR', toPin: 'TR', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'LDR', toPin: 'BL', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'LDR', toPin: 'BR', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO1', toPin: 'SIG', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO12', to: 'SERVO2', toPin: 'SIG', color: '#f4a259' }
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
    icon: '🔥',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotgasmq4',
    desc: 'سنسور MQ-4 متان را می‌سنجد و در صورت نشتی، شیر برقی گاز بسته می‌شود و بازر و پیام هشدار می‌آید. یک دکمه‌ی تأیید هم برای باز کردن دستی شیر است.',
    modules: ['ESP32 DevKit V1', 'سنسور متان MQ-4', 'شیر برقی ۱۲ ولت', 'ماژول رله ۵ ولت', 'بوق فعال ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'MQ4', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MQ4', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'MQ4', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO0', to: 'BTN', toPin: 'SW', color: '#34c97a' }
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
    icon: '🫆',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotr307',
    desc: 'ماژول اثرانگشت R307 اثر را با دقت بالا می‌خواند و در حافظه‌ی داخلی ذخیره می‌کند. با اثر مجاز، رله‌ی در باز می‌شود و پیام خوش‌آمد روی OLED می‌آید.',
    modules: ['ESP32 DevKit V1', 'ماژول اثرانگشت R307', 'ماژول رله ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'R307', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'R307', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'R307', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'R307', toPin: 'RX', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' }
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
    icon: '🚗',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotparking',
    desc: 'HC-SR04 فاصله‌ی عقب خودرو را می‌سنجد و با چراغ و بازر هشدار می‌دهد: هرچه نزدیک‌تر، چشمک سریع‌تر. برای پارک در پارکینگ تنگ.',
    modules: ['ESP32 DevKit V1', 'سنسور اولتراسونیک HC-SR04', 'بوق فعال ۵ ولت', 'LED قرمز و سبز'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'HC-SR04', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'HC-SR04', toPin: 'TRIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'HC-SR04', toPin: 'ECHO', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'LED', toPin: 'IN', color: '#f4a259' }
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
  },
  {
    id: 'esp32-pzem004t-energy',
    t: 'کنتور برق تک‌فاز با PZEM-004T',
    icon: '⚡',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotpzem004x',
    desc: 'ماژول PZEM-004T ولتاژ، جریان، توان، انرژی و ضریب توان را با دقت بالا می‌سنجد و روی سریال می‌دهد. برای دیدن مصرف هر وسیله‌ی خانه مناسب است.',
    modules: ['ESP32 DevKit V1', 'ماژول PZEM-004T', 'آداپتور ۵ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PZEM', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PZEM', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PZEM', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PZEM', toPin: 'RX', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔌',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotsct013x',
    desc: 'ترانس جریان SCT-013 بدون بریدن سیم، جریان را با القای مغناطیسی می‌سنجد. ESP32 با ADC و محاسبه‌ی RMS جریان را به آمپر تبدیل می‌کند.',
    modules: ['ESP32 DevKit V1', 'ترانس جریان SCT-013-030', 'مقاومت ۳۳ اهم', 'مقاومت ۱۰ کیلواهم ×2', 'خازن ۱۰ میکروفاراد'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SCT013', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SCT013', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SCT013', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'LED', toPin: 'IN', color: '#f4a259' }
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
    icon: '🛢️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotfloattankx',
    desc: 'چند شناور مغناطیسی در ارتفاع‌های مختلف مخزن نصب می‌شوند و با ریدسوئیچ سطح آب را پله‌ای نشان می‌دهند: خالی، یک‌چهارم، نصف، سه‌چهارم و پر.',
    modules: ['ESP32 DevKit V1', 'ریدسوئیچ ×4', 'شناور مغناطیسی', 'مقاومت ۱۰ کیلواهم ×4', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'REED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'REED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'REED', toPin: 'S1', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'REED', toPin: 'S2', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'REED', toPin: 'S3', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'REED', toPin: 'S4', color: '#ffd23f' }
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
    icon: '🚪',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotrfidcountx',
    desc: 'هر نفر با کارت RFID وارد یا خارج می‌شود؛ ESP32 تعداد افراد داخل اتاق را می‌شمارد و روی نمایشگر نشان می‌دهد. برای کلاس، کتابخانه یا اتاق سرور.',
    modules: ['ESP32 DevKit V1', 'ماژول RFID RC522', 'LCD 16x2 I2C', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'RC522', toPin: 'MOSI', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'RC522', toPin: 'MISO', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: '#5b8cff' }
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
    icon: '🚨',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۰ دقیقه',
    scene: 'iotdoorsensorx',
    desc: 'یک ریدسوئیچ روی چارچوب درب و یک آهنربا روی لنگه نصب می‌شود. اگر درب بیش از حد باز بماند، ESP32 پیام هشدار می‌فرستد.',
    modules: ['ESP32 DevKit V1', 'ریدسوئیچ درب', 'مقاومت ۱۰ کیلو‌اهم', 'بازر کوچک', 'باتری ۳٫۷ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'REED', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'REED', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'REED', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: '#f4a259' }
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
    icon: '🌧️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotrainpumpx',
    desc: 'با سنسور بارش و سطح‌سنج اولتراسونیک، مخزن باران مدیریت می‌شود: در بارش شیر جمع‌آوری باز است و در آبیاری پمپ با سطح مناسب روشن می‌شود.',
    modules: ['ESP32 DevKit V1', 'سنسور بارش', 'HC-SR04', 'ماژول رله ۵ ولت', 'پمپ ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RAIN', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RAIN', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'RAIN', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'HC-SR04', toPin: 'TRIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'HC-SR04', toPin: 'ECHO', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#f4a259' }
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
    icon: '🚿',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotirrigschedx',
    desc: 'چهار شیر برقی را با زمان‌بندی جداگانه روشن می‌کند: هر ناحیه مدت و ساعت خودش را دارد. نمایشگر وضعیت هر ناحیه را نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'چهار رله ۵ ولت', 'چهار شیر برقی ۱۲ ولت', 'LCD 16x2 I2C'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN1', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RELAY', toPin: 'IN2', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'RELAY', toPin: 'IN3', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO12', to: 'RELAY', toPin: 'IN4', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: '#5b8cff' }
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
    icon: '🌡️',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotgreenhousex',
    desc: 'اگر دمای گلخانه از حد گذشت، سروو دریچه‌ی تهویه را باز می‌کند؛ با خنک شدن، دریچه را می‌بندد. جلوی گرمازدگی گیاه جلوگیری می‌کند.',
    modules: ['ESP32 DevKit V1', 'DHT22 Temperature Humidity Sensor', 'سروو SG90', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO15', to: 'DHT22', toPin: 'DATA', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO', toPin: 'SIG', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: '#f4a259' }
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
    icon: '🪟',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotco2windowx',
    desc: 'سنسور MH-Z19 دی‌اکسید کربن را می‌سنجد؛ وقتی هوا سنگین شد (بیش از ۱۰۰۰ ppm) محرک خطی پنجره را باز می‌کند تا تهویه شود.',
    modules: ['ESP32 DevKit V1', 'سنسور CO2 MH-Z19', 'محرک خطی ۱۲ ولت', 'ماژول رله ۵ ولت', 'LED وضعیت'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'MHZ19', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MHZ19', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'MHZ19', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'MHZ19', toPin: 'RX', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: '#f4a259' }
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
    icon: '🐝',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iothivescalex',
    desc: 'چهار لودسل زیر کندو، وزن کل را با HX711 می‌سنجند. ESP32 وزن را هر ساعت ثبت می‌کند تا کندو پر می‌شود و زمان برداشت معلوم شود.',
    modules: ['ESP32 DevKit V1', 'چهار لودسل ۵۰ کیلوگرم', 'ماژول HX711', 'باتری ۶ ولت', 'ماژول شارژ خورشیدی'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'HX711', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'HX711', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'HX711', toPin: 'DT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'HX711', toPin: 'SCK', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: '#34c97a' }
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
    icon: '📷',
    level: 'پیشرفته',
    board: 'ESP32 DevKit V1',
    time: '۵۵ دقیقه',
    scene: 'iotcamtrapx',
    desc: 'سنسور PIR حرکت را تشخیص می‌دهد و ESP32-CAM عکس می‌گیرد و در تلگرام می‌فرستد. مناسب پایش باغ، انبار و حیات‌وحش.',
    modules: ['ESP32-CAM (AI-Thinker)', 'PIR HC-SR501', 'آداپتور ۵ ولت ۲ آمپر', 'ماژول کارت SD'],
    wires: [
      { from: 'ESP32-CAM', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32-CAM', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32-CAM', fromPin: 'GPIO12', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32-CAM', fromPin: '5V', to: 'SD', toPin: 'VCC', color: '#e04a4a' }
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
    icon: '🅿️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotgatebarrierx',
    desc: 'راهبند پارکینگ با سروو باز و بسته می‌شود. با کارت مجاز یا دکمه‌ی داخل، میله بالا می‌رود و پس از عبور خودرو خودکار پایین می‌آید.',
    modules: ['ESP32 DevKit V1', 'سروو MG996R', 'ماژول RFID RC522', 'سنسور اولتراسونیک', 'LED قرمز/سبز'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO13', to: 'SERVO', toPin: 'SIG', color: '#f4a259' },
      { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: '#9b5de5' }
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
    icon: '🌫️',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۰ دقیقه',
    scene: 'iotpms5003x',
    desc: 'سنسور لیزری PMS5003 ذرات معلق PM1.0، PM2.5 و PM10 را می‌شمارد. عدد کیفیت هوا روی نمایشگر می‌آید و در سریال ثبت می‌شود.',
    modules: ['ESP32 DevKit V1', 'سنسور PMS5003', 'OLED SSD1306 0.96" I2C', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PMS5003', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PMS5003', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PMS5003', toPin: 'TX', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PMS5003', toPin: 'RX', color: '#34c97a' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔊',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotnoisemonx',
    desc: 'ماژول میکروفن MAX4466 صدای محیط را به ولتاژ تبدیل می‌کند. ESP32 با محاسبه‌ی RMS و لگاریتم، سطح صدا را به دسی‌بل تخمینی نشان می‌دهد.',
    modules: ['ESP32 DevKit V1', 'ماژول میکروفن MAX4466', 'OLED SSD1306 0.96" I2C', 'LED هشدار'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MIC', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'MIC', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'MIC', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔐',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotalarmsysx',
    desc: 'سه سنسور (حرکت PIR، درب ریدسوئیچ و لرزش SW-420) را با هم پایش می‌کند. در حالت مسلح، هر تحریک بازر و پیام هشدار می‌دهد و برای خاموش کردن باید کد زده شود.',
    modules: ['ESP32 DevKit V1', 'سنسور PIR', 'ریدسوئیچ درب', 'سنسور لرزش SW-420', 'بوق فعال ۵ ولت', 'کیپد ۴×۴'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PIR', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'PIR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'REED', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'SW420', toPin: 'DO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: '#f4a259' }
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
    icon: '🏊',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۵۰ دقیقه',
    scene: 'iotpoolphx',
    desc: 'دو الکترود pH و ORP کیفیت آب استخر را می‌سنجند. ESP32 عددها را روی نمایشگر می‌آورد و اگر pH خارج از بازه‌ی ۷٫۲ تا ۷٫۸ بود، هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'ماژول PH-4502C', 'ماژول ORP', 'OLED SSD1306 0.96" I2C', 'پروب‌های ضدآب'],
    wires: [
      { from: 'ESP32', fromPin: 'VIN', to: 'PH', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'PH', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'PH', toPin: 'PO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO35', to: 'ORP', toPin: 'AO', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
    icon: '🔆',
    level: 'متوسط',
    board: 'ESP32 DevKit V1',
    time: '۴۵ دقیقه',
    scene: 'iotsolarlogx',
    desc: 'ولتاژ و جریان پنل خورشیدی و باتری را می‌سنجد و در کارت SD ثبت می‌کند تا بازده و مصرف انرژی معلوم شود. هشدار افت باتری هم دارد.',
    modules: ['ESP32 DevKit V1', 'ماژول INA219 ×2', 'ماژول کارت SD', 'پنل خورشیدی ۱۰ وات', 'باتری ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'INA219', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'INA219', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'INA219', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'INA219', toPin: 'SCL', color: '#9b5de5' },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'SD', toPin: 'CS', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: '#9b5de5' }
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
    icon: '💧',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotdripvalvex',
    desc: 'سنسور رطوبت خاک خشکی را می‌سنجد و شیر برقی قطره‌ای را برای مدت کوتاه باز می‌کند. مصرف آب کم و گیاه همیشه سیراب می‌ماند.',
    modules: ['ESP32 DevKit V1', 'سنسور رطوبت خاک', 'ماژول رله ۵ ولت', 'شیر برقی ۱۲ ولت', 'پمپ کوچک'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SOIL', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SOIL', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: '#f4a259' },
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: '#e04a4a' }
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
    icon: '🧊',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotfridgetempx',
    desc: 'دمای داخل یخچال را با DS18B20 می‌سنجد و باز بودن درب را با ریدسوئیچ چک می‌کند. اگر دما بالا رفت یا درب باز ماند، هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'سنسور DS18B20', 'ریدسوئیچ درب', 'مقاومت ۴٫۷ کیلو‌اهم', 'بازر کوچک'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS18B20', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'DS18B20', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'REED', toPin: 'SIG', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'BUZZER', toPin: 'IN', color: '#f4a259' }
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
    icon: '🪴',
    level: 'مبتدی',
    board: 'ESP32 DevKit V1',
    time: '۳۵ دقیقه',
    scene: 'iotplantcarex',
    desc: 'دو سنسور رطوبت خاک و نور LDR وضعیت گیاه را می‌سنجند و روی نمایشگر می‌نویسند: «آب بده»، «نور کم است» یا «سالم». برای گیاهان آپارتمانی.',
    modules: ['ESP32 DevKit V1', 'سنسور رطوبت خاک', 'سنسور نور LDR', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'SOIL', toPin: 'VCC', color: '#e04a4a' },
      { from: 'ESP32', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: '#8a93a6' },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'SOIL', toPin: 'AOUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO35', to: 'LDR', toPin: 'OUT', color: '#ffd23f' },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: '#5b8cff' },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: '#9b5de5' }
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
);
// IOT_EXTRA_END
