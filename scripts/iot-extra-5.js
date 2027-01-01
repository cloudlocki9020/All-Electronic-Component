// داده‌ی پروژه‌های تازه‌ی اینترنت اشیا — بخش ۵ (پروژه‌های ۱۰۱ تا ۱۲۰)
// موضوع‌های تازه: فرکانس رادیویی، اشعه، فشار، برق سه‌فاز، حرارت، حرکت، MQTT/Mesh و …

const C = { vcc: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', scl: '#9b5de5', ok: '#34c97a', warn: '#f4a259' };

module.exports = [
  // ---------------- ESP32 ----------------
  {
    id: 'esp32-rfid-rc522',
    t: 'قفل RFID با RC522 و ثبت لاگ ورود',
    icon: '💳', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotrc522',
    desc: 'ماژول RC522 کارت‌های MIFARE را با فرکانس ۱۳٫۵۶ مگاهرتز می‌خواند. هر کارت یک UID یکتا دارد؛ کارت‌های مجاز در حافظه می‌مانند و رله در را باز می‌کند.',
    modules: ['ESP32 DevKit V1', 'RFID RC522 13.56MHz', 'رله ۵ ولت', 'قفل برقی ۱۲ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'RC522', toPin: '3.3V', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'RC522', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO23', to: 'RC522', toPin: 'MOSI', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO19', to: 'RC522', toPin: 'MISO', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'RELAY', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd }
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
    icon: '📸', level: 'متوسط', board: 'ESP32-CAM (AI-Thinker)', time: '۵۰ دقیقه', scene: 'iotcamphoto',
    desc: 'ESP32-CAM با PIR حرکت را می‌بیند و بلافاصله عکس می‌گیرد. عکس به بات تلگرام می‌رود و هم در کارت SD ذخیره می‌شود. نگهبان خانه‌ی کم‌هزینه.',
    modules: ['ESP32-CAM (AI-Thinker)', 'سنسور PIR HC-SR501', 'کارت microSD 8GB', 'مبدل USB-TTL'],
    wires: [
      { from: 'CAM', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'CAM', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'CAM', fromPin: 'GPIO13', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'CAM', fromPin: '3V3', to: 'SD', toPin: 'VCC', color: C.vcc },
      { from: 'CAM', fromPin: 'GND', to: 'SD', toPin: 'GND', color: C.gnd }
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
    icon: '🏔️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotbmp280',
    desc: 'BMP280 فشار هوا و دما را با دقت خوب می‌سنجد. با فرمول فشار-ارتفاع، ارتفاع محل را حساب می‌کند و روی OLED نشان می‌دهد؛ مناسب پیاده‌روی کوهستانی و درون‌سنجی.',
    modules: ['ESP32 DevKit V1', 'BMP280 I2C', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BMP280', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'BMP280', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'BMP280', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'BMP280', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '⚡', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'iotpzem3',
    desc: 'سه ماژول PZEM-004T روی سه فاز نصب می‌شوند و ولتاژ، جریان، توان و انرژی هر فاز را می‌خوانند. مجموع توان و نامتعادلی فازها روی صفحه‌ی وب دیده می‌شود.',
    modules: ['ESP32 DevKit V1', 'PZEM-004T ×3', 'ترانس جریان ۱۰۰ آمپر ×3', 'منبع ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'PZEM1', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'PZEM1', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'PZEM1', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'PZEM1', toPin: 'RX', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'PZEM2', toPin: 'TX', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'PZEM2', toPin: 'RX', color: C.i2c }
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
    icon: '🌡️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotthermo',
    desc: 'سنسور ضدآب DS18B20 دمای محیط یا مخزن را با دقت ۰٫۵ درجه می‌خواند. هیسترزیس و آستانه‌ی قابل تنظیم، رله‌ی هیتر یا فن را کنترل می‌کند.',
    modules: ['ESP32 DevKit V1', 'DS18B20 ضدآب', 'مقاومت ۴٫۷ کیلواهم', 'رله ۵ ولت', 'LCD 16×2 I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'DS18B20', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'DS18B20', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'DS18B20', toPin: 'DQ', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'LCD', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.warn }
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
    icon: '🔦', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotlasergate',
    desc: 'یک ماژول لیزر خط به فتوسل می‌تابد. هر بار که کسی از جلوی پرتو رد شود، عدد شمارش یک بالا می‌رود و روی OLED ثبت می‌شود. شمارنده‌ی ورودی مغازه یا کارگاه.',
    modules: ['ESP32 DevKit V1', 'ماژول لیزر KY-008', 'فتوسل LDR', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'LASER', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'LASER', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO4', to: 'LASER', toPin: 'SIG', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'LDR', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GPIO34', to: 'LDR', toPin: 'OUT', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '❤️', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'iotecg',
    desc: 'ماژول AD8232 سیگنال الکتریکی قلب (ECG) را تقویت می‌کند و ESP32 آن را با ADC می‌خواند. نمودار روی OLED یا در سریال‌پلاتر دیده می‌شود و ضربان تقریبی حساب می‌شود.',
    modules: ['ESP32 DevKit V1', 'AD8232 ECG sensor', 'الکترود چسبی ×3', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'AD8232', toPin: '3.3V', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'AD8232', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO36', to: 'AD8232', toPin: 'OUTPUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'AD8232', toPin: 'LO+', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'AD8232', toPin: 'LO-', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c }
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
    icon: '🪣', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۵ دقیقه', scene: 'iotleveltank',
    desc: 'سنسور اولتراسونیک فاصله‌ی سطح آب تا لبه‌ی مخزن را می‌سنجد و درصد پرشدگی را حساب می‌کند. اگر آب از حد کم‌تر شد، بوق و پیام تلگرام می‌فرستد.',
    modules: ['ESP32 DevKit V1', 'سنسور اولتراسونیک HC-SR04', 'بوق فعال', 'LCD 16×2 I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'HC-SR04', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'HC-SR04', toPin: 'TRIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'HC-SR04', toPin: 'ECHO', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'BUZZER', toPin: 'IN', color: C.warn },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'LCD', toPin: 'SDA', color: C.i2c }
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
    icon: '📡', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotblebeacon',
    desc: 'ESP32 به‌صورت بیکن BLE پیام کوتاه خود را هر چند صد میلی‌ثانیه پخش می‌کند. تلفن‌های اطراف آن را می‌بینند؛ مناسب تبلیغ مغازه، رهگیری اتاق و تشخیص نزدیکی.',
    modules: ['ESP32 DevKit V1', 'آنتن داخلی برد', 'باتری ۳٫۷ ولت ۱۰۰۰ میلی‌آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BAT', toPin: '3V3', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'BAT', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO2', to: 'LED', toPin: 'IN', color: C.sig }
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
  // ---------------- Arduino ----------------
  {
    id: 'uno-binary-clock',
    t: 'ساعت باینری با LED و آردوینو',
    icon: '🕰️', level: 'متوسط', board: 'Arduino UNO R3', time: '۴۵ دقیقه', scene: 'iotbinclock',
    desc: 'ساعت را با LEDها به‌صورت باینری نشان می‌دهد: ۶ LED برای ساعت، ۶ LED برای دقیقه و ۲ LED برای ثانیه. نمایشی زیبا و تمرینی برای خواندن عدد دودویی.',
    modules: ['Arduino UNO R3', 'LED ۵ میلی‌متری ×14', 'مقاومت ۲۲۰ اهم ×14', 'ماژول ساعت DS3231'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'DS3231', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'DS3231', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A4', to: 'DS3231', toPin: 'SDA', color: C.i2c },
      { from: 'UNO', fromPin: 'A5', to: 'DS3231', toPin: 'SCL', color: C.scl },
      { from: 'UNO', fromPin: 'D2', to: 'LED_HR', toPin: 'ANODE', color: C.sig },
      { from: 'UNO', fromPin: 'D8', to: 'LED_MIN', toPin: 'ANODE', color: C.ok }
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
    icon: '🚨', level: 'مبتدی', board: 'Arduino UNO R3', time: '۴۰ دقیقه', scene: 'iotburglar',
    desc: 'سیستم دزدگیر با سنسور PIR، کلید فعال/غیرفعال و بوق: با دیدن حرکت بوق ۳۰ ثانیه می‌زند و LED هشدار روشن می‌شود. کلید رمزی ساده برای خاموش‌کردن.',
    modules: ['Arduino UNO R3', 'سنسور PIR HC-SR501', 'بوق ۵ ولت', 'کلید فشاری', 'LED قرمز'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D2', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'UNO', fromPin: 'D8', to: 'BUZZER', toPin: 'IN', color: C.warn },
      { from: 'UNO', fromPin: 'D7', to: 'BUTTON', toPin: 'IN', color: C.ok }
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
    icon: '📈', level: 'متوسط', board: 'Arduino UNO R3', time: '۴۵ دقیقه', scene: 'iotlogsd',
    desc: 'دما را با LM35 می‌خواند و هر دقیقه یک سطر CSV روی کارت SD می‌نویسد. فایل را بعداً در اکسل باز می‌کنی و نمودار تغییرات دما را می‌بینی.',
    modules: ['Arduino UNO R3', 'ماژول کارت SD', 'سنسور LM35', 'نمایشگر LCD 16×2 I2C'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'SD', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'SD', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'D10', to: 'SD', toPin: 'CS', color: C.sig },
      { from: 'UNO', fromPin: 'D11', to: 'SD', toPin: 'MOSI', color: C.scl },
      { from: 'UNO', fromPin: 'D12', to: 'SD', toPin: 'MISO', color: C.ok },
      { from: 'UNO', fromPin: 'D13', to: 'SD', toPin: 'SCK', color: C.warn },
      { from: 'UNO', fromPin: 'A0', to: 'LM35', toPin: 'OUT', color: C.i2c }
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
  // ---------------- ESP8266 ----------------
  {
    id: 'nodemcu-weather-web',
    t: 'ایستگاه هوای وب‌محور با NodeMCU و BMP280',
    icon: '🌤️', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۴۵ دقیقه', scene: 'iot8266weather',
    desc: 'NodeMCU دما و فشار را با BMP280 می‌خواند و یک صفحه‌ی وب زنده با نمودار ساده نشان می‌دهد. بدون نیاز به سرور، در همان شبکه‌ی خانه باز می‌شود.',
    modules: ['ESP8266 NodeMCU V3', 'BMP280 I2C', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'BMP280', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'BMP280', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D2', to: 'BMP280', toPin: 'SDA', color: C.i2c },
      { from: 'NODEMCU', fromPin: 'D1', to: 'BMP280', toPin: 'SCL', color: C.scl },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🤖', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۵۰ دقیقه', scene: 'iot8266bot',
    desc: 'ربات تلگرام روی NodeMCU: با دستور /on و /off رله روشن و خاموش می‌شود و با /status وضعیت گزارش داده می‌شود. کنترل خانه از هر جای دنیا.',
    modules: ['ESP8266 NodeMCU V3', 'رله ۵ ولت', 'منبع ۵ ولت ۱ آمپر'],
    wires: [
      { from: 'NODEMCU', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D5', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'NODEMCU', fromPin: '3V3', to: 'LED', toPin: 'ANODE', color: C.ok },
      { from: 'NODEMCU', fromPin: 'GND', to: 'LED', toPin: 'CATHODE', color: C.gnd }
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
    icon: '📊', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۵۵ دقیقه', scene: 'iot8266mqttdash',
    desc: 'NodeMCU دما را با DHT22 می‌خواند و به بروکر MQTT می‌فرستد. Node-RED روی کامپیوتر آن را روی داشبورد و نمودار نشان می‌دهد و می‌تواند دستور برگرداند.',
    modules: ['ESP8266 NodeMCU V3', 'DHT22', 'مقاومت ۴٫۷ کیلواهم', 'بروکر MQTT (Mosquitto)'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D4', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'NODEMCU', fromPin: '3V3', to: 'R_PULL', toPin: '1', color: C.warn },
      { from: 'NODEMCU', fromPin: 'GND', to: 'LED', toPin: 'CATHODE', color: C.gnd }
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
  // ---------------- Raspberry Pi ----------------
  {
    id: 'raspi-pihole-dns',
    t: 'فیلتر تبلیغات با Pi-hole روی رزبری پای',
    icon: '🛡️', level: 'متوسط', board: 'Raspberry Pi 4 Model B', time: '۶۰ دقیقه', scene: 'iotpihole',
    desc: 'Pi-hole روی رزبری پای یک DNS محلی می‌سازد که درخواست‌های تبلیغاتی را رد می‌کند. همه‌ی دستگاه‌های خانه DNS خود را به پای می‌دهند و تبلیغات در کل شبکه حذف می‌شود.',
    modules: ['Raspberry Pi 4 Model B', 'کارت microSD 16GB', 'منبع ۵ ولت ۳ آمپر', 'کابل شبکه'],
    wires: [
      { from: 'PI', fromPin: 'Pin 2 (5V)', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'PI', fromPin: 'Pin 6 (GND)', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'PI', fromPin: 'RJ45', to: 'ROUTER', toPin: 'LAN', color: C.ok }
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
    icon: '🔐', level: 'پیشرفته', board: 'Raspberry Pi 4 Model B', time: '۶۰ دقیقه', scene: 'iotwgvpn',
    desc: 'WireGuard روی رزبری پای یک تونل امن می‌سازد. از هر جای دنیا به شبکه‌ی خانه وصل می‌شوی و به دستگاه‌های داخلی دسترسی داری. سبک و سریع.',
    modules: ['Raspberry Pi 4 Model B', 'کارت microSD 16GB', 'پورت UDP 51820 باز', 'کلیدهای WireGuard'],
    wires: [
      { from: 'PI', fromPin: 'Pin 2 (5V)', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'PI', fromPin: 'Pin 6 (GND)', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'PI', fromPin: 'RJ45', to: 'ROUTER', toPin: 'LAN', color: C.ok }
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
  // ---------------- Pico W ----------------
  {
    id: 'pico-w-weather-web',
    t: 'ایستگاه هوا با Pico W و صفحه‌ی وب (MicroPython)',
    icon: '🌦️', level: 'مبتدی', board: 'Raspberry Pi Pico W', time: '۴۵ دقیقه', scene: 'iotpicowx',
    desc: 'Pico W دما و فشار را با BMP280 می‌خواند و صفحه‌ی وب ساده‌ای با اعداد زنده نشان می‌دهد. نمونه‌ی خوبی برای یاد گرفتن وب‌سرور MicroPython.',
    modules: ['Raspberry Pi Pico W', 'BMP280 I2C', 'OLED SSD1306 0.96" I2C', 'کابل Micro-USB'],
    wires: [
      { from: 'PICO', fromPin: '3V3 (Pin 36)', to: 'BMP280', toPin: 'VCC', color: C.vcc },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'BMP280', toPin: 'GND', color: C.gnd },
      { from: 'PICO', fromPin: 'GPIO4 (Pin 6)', to: 'BMP280', toPin: 'SDA', color: C.i2c },
      { from: 'PICO', fromPin: 'GPIO5 (Pin 7)', to: 'BMP280', toPin: 'SCL', color: C.scl },
      { from: 'PICO', fromPin: 'GPIO4 (Pin 6)', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'PICO', fromPin: 'GPIO5 (Pin 7)', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🎛️', level: 'مبتدی', board: 'Raspberry Pi Pico W', time: '۳۵ دقیقه', scene: 'iotpicoservo',
    desc: 'پتانسیومتر زاویه‌ی سروو را تنظیم می‌کند و OLED مقدار را نشان می‌دهد. تمرین پایه‌ی ADC، PWM و نمایشگر در MicroPython.',
    modules: ['Raspberry Pi Pico W', 'سروو SG90', 'پتانسیومتر ۱۰ کیلواهم', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'PICO', fromPin: '3V3 (Pin 36)', to: 'POT', toPin: 'VCC', color: C.vcc },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'POT', toPin: 'GND', color: C.gnd },
      { from: 'PICO', fromPin: 'GPIO26 (Pin 31)', to: 'POT', toPin: 'WIPER', color: C.sig },
      { from: 'PICO', fromPin: 'GPIO15 (Pin 20)', to: 'SERVO', toPin: 'PWM', color: C.warn },
      { from: 'PICO', fromPin: 'VBUS (Pin 40)', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'SERVO', toPin: 'GND', color: C.gnd }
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
    icon: '🌱', level: 'مبتدی', board: 'Raspberry Pi Pico W', time: '۴۰ دقیقه', scene: 'iotpicomoist',
    desc: 'سنسور رطوبت خاک را با ADC می‌خواند و درصد رطوبت را روی صفحه‌ی وب نشان می‌دهد. اگر خاک خشک شد، LED قرمز روشن می‌شود و پیام هشدار روی صفحه می‌آید.',
    modules: ['Raspberry Pi Pico W', 'سنسور رطوبت خاک خازنی', 'LED قرمز', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'PICO', fromPin: '3V3 (Pin 36)', to: 'SOIL', toPin: 'VCC', color: C.vcc },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'SOIL', toPin: 'GND', color: C.gnd },
      { from: 'PICO', fromPin: 'GPIO26 (Pin 31)', to: 'SOIL', toPin: 'AOUT', color: C.sig },
      { from: 'PICO', fromPin: 'GPIO15 (Pin 20)', to: 'LED', toPin: 'ANODE', color: C.warn },
      { from: 'PICO', fromPin: 'GND (Pin 38)', to: 'LED', toPin: 'CATHODE', color: C.gnd }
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
  }
];
