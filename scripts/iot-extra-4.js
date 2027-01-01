// داده‌ی پروژه‌های تازه‌ی اینترنت اشیا — بخش ۴ (تکمیل تا ۱۰۰ پروژه)

const C = { vcc: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', scl: '#9b5de5', ok: '#34c97a', warn: '#f4a259' };

module.exports = [
  {
    id: 'nodemcu-servo-web',
    t: 'کنترل سروو از مرورگر با NodeMCU',
    icon: '🕹️', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۴۵ دقیقه', scene: 'iot8266servo',
    desc: 'صفحه‌ی وب روی NodeMCU یک اسلایدر دارد که زاویه‌ی سروو را از ۰ تا ۱۸۰ درجه تنظیم می‌کند. برای دریچه‌ی هوا، شیر آب یا پرده‌ی موتور‌دار.',
    modules: ['ESP8266 NodeMCU V3', 'سروو SG90', 'منبع ۵ ولت ۲ آمپر', 'خازن ۴۷۰ میکرو‌فاراد'],
    wires: [
      { from: 'NODEMCU', fromPin: 'VIN', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D5', to: 'SERVO', toPin: 'PWM', color: C.sig },
      { from: 'PSU', fromPin: '5V', to: 'NODEMCU', toPin: 'VIN', color: C.vcc },
      { from: 'PSU', fromPin: 'GND', to: 'NODEMCU', toPin: 'GND', color: C.gnd }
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
    icon: '📶', level: 'مبتدی', board: 'ESP8266 NodeMCU V3', time: '۳۰ دقیقه', scene: 'iot8266scan',
    desc: 'NodeMCU همه‌ی وای‌فای‌های اطراف را پیدا می‌کند و نام و قدرت سیگنال (RSSI) آن‌ها را روی OLED و سریال نشان می‌دهد. ابزار خوبی برای پیدا کردن نقاط کور وای‌فای خانه.',
    modules: ['ESP8266 NodeMCU V3', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'NODEMCU', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D2', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'NODEMCU', fromPin: 'D1', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🔧', level: 'متوسط', board: 'ESP8266 NodeMCU V3', time: '۵۰ دقیقه', scene: 'iot8266sonoff',
    desc: 'با یک برد NodeMCU و یک رله، کلید هوشمندی می‌سازیم که با وب، دکمه‌ی فیزیکی و MQTT کنترل می‌شود و وضعیتش را برمی‌گرداند. همان کاری که کلیدهای هوشمند آماده می‌کنند.',
    modules: ['ESP8266 NodeMCU V3', 'ماژول رله ۵ ولت', 'کلید فشاری 6x6', 'LED وضعیت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'NODEMCU', fromPin: 'D5', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'NODEMCU', fromPin: 'VIN', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'NODEMCU', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D6', to: 'BTN', toPin: '1', color: C.ok },
      { from: 'NODEMCU', fromPin: 'GND', to: 'BTN', toPin: '2', color: C.gnd },
      { from: 'NODEMCU', fromPin: 'D7', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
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
    icon: '🗄️', level: 'متوسط', board: 'Arduino UNO R3', time: '۴۰ دقیقه', scene: 'iotunoeeprom',
    desc: 'آردوینو دما را از LM35 می‌خواند و هر ۵ دقیقه در حافظه‌ی EEPROM ذخیره می‌کند. با فرمان سریال می‌شود همه‌ی رکوردها را خواند؛ بدون کارت SD و ماژول اضافه.',
    modules: ['Arduino UNO R3', 'سنسور LM35', 'LED سبز', 'مقاومت ۲۲۰ اهم', 'کابل USB'],
    wires: [
      { from: 'UNO', fromPin: '5V', to: 'LM35', toPin: 'VCC', color: C.vcc },
      { from: 'UNO', fromPin: 'GND', to: 'LM35', toPin: 'GND', color: C.gnd },
      { from: 'UNO', fromPin: 'A0', to: 'LM35', toPin: 'OUT', color: C.sig },
      { from: 'UNO', fromPin: 'D9', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok },
      { from: 'UNO', fromPin: 'GND', to: 'LED', toPin: '-', color: C.gnd }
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
    icon: '👆', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۲۵ دقیقه', scene: 'iotttouchlamp',
    desc: 'پایه‌های لمسی ESP32 لمس را بدون قطعه‌ی اضافه می‌سنجند. با هر لمس، LED یا رله‌ی چراغ عوض می‌شود. نمونه‌ی خوبی برای یاد گرفتن ورودی‌های خازنی.',
    modules: ['ESP32 DevKit V1', 'ماژول رله ۵ ولت', 'LED سبز', 'مقاومت ۲۲۰ اهم', 'سیم مسی نازک (صفحه‌ی لمسی)'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO4', to: 'TOUCH', toPin: 'PAD', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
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
    icon: '🔊', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۰ دقیقه', scene: 'iotencoder',
    desc: 'انکودر چرخشی KY-040 مقدار را با چرخش کم و زیاد می‌کند و با فشار کلیدش صدا را خاموش می‌کند. برد مقدار را روی OLED به‌صورت نوار نشان می‌دهد و از PWM برای LED استفاده می‌کند.',
    modules: ['ESP32 DevKit V1', 'انکودر چرخشی KY-040', 'OLED SSD1306 0.96" I2C', 'LED سبز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'ENCODER', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'ENCODER', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'ENCODER', toPin: 'CLK', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'ENCODER', toPin: 'DT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'ENCODER', toPin: 'SW', color: C.ok },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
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
    icon: '💦', level: 'متوسط', board: 'Raspberry Pi Pico W', time: '۴۵ دقیقه', scene: 'iotpicowater',
    desc: 'Pico W رطوبت خاک را می‌سنجد و اگر گلدان خشک بود پمپ آب را با رله روشن می‌کند. وضعیت را هم در وب‌سرور نشان می‌دهد تا از موبایل هم ببینی.',
    modules: ['Raspberry Pi Pico W', 'سنسور رطوبت خاک', 'ماژول رله ۵ ولت', 'پمپ آب کوچک ۵ ولت', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'SOIL', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'SOIL', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO26', to: 'SOIL', toPin: 'AOUT', color: C.sig },
      { from: 'Pico', fromPin: 'GPIO15', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'Pico', fromPin: 'VBUS', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'RELAY', fromPin: 'COM', to: 'PSU', toPin: '+5V', color: C.warn },
      { from: 'RELAY', fromPin: 'NO', to: 'PUMP', toPin: '+', color: C.warn },
      { from: 'PUMP', fromPin: '-', to: 'PSU', toPin: 'GND', color: C.gnd }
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
  }
];
