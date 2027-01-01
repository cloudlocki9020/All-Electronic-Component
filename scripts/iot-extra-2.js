// داده‌ی پروژه‌های تازه‌ی اینترنت اشیا — بخش ۲ (ESP32، رزبری پای، Pico W، آردوینو)
// نکته: در سورس کد، دنباله‌ی \\n برای خروجی \n در صفحه نوشته می‌شود.

const C = { vcc: '#e04a4a', gnd: '#8a93a6', sig: '#ffd23f', i2c: '#5b8cff', scl: '#9b5de5', ok: '#34c97a', warn: '#f4a259' };

module.exports = [
  {
    id: 'esp32-servo-knob',
    t: 'کنترل سروو با پتانسیومتر و OLED',
    icon: '🎛️', level: 'مبتدی', board: 'ESP32 DevKit V1', time: '۳۰ دقیقه', scene: 'iotservo',
    desc: 'پتانسیومتر ۱۰ کیلو‌اهم زاویه‌ی سروو را تعیین می‌کند؛ برد مقدار ADC را می‌خواند و سروو SG90 را بین ۰ تا ۱۸۰ درجه می‌چرخاند. زاویه روی OLED هم دیده می‌شود. پایه‌ی اول کار با سروو.',
    modules: ['ESP32 DevKit V1', 'سروو SG90', 'پتانسیومتر ۱۰ کیلو‌اهم', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'SERVO', toPin: 'PWM', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'POT', toPin: '1', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'POT', toPin: '3', color: C.gnd },
      { from: 'POT', fromPin: '2', to: 'ESP32', toPin: 'GPIO34', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '⚙️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۵ دقیقه', scene: 'iotstepper',
    desc: 'درایور A4988 موتور پله‌ای ۲۸BYJ را با پالس STEP و فرمان DIR می‌چرخاند. برد با دکمه‌ها موتور را جلو و عقب می‌برد و تعداد پله را روی OLED نشان می‌دهد؛ پایه‌ی پرینتر سه‌بعدی و CNC.',
    modules: ['ESP32 DevKit V1', 'درایور A4988', 'موتور پله‌ای 28BYJ-48 یا NEMA17', 'خازن ۱۰۰ میکرو‌فاراد', 'دو کلید فشاری 6x6', 'منبع ۱۲ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO26', to: 'A4988', toPin: 'STEP', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'A4988', toPin: 'DIR', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'A4988', toPin: 'EN', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'A4988', toPin: 'VDD', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'A4988', toPin: 'GND', color: C.gnd },
      { from: 'PSU', fromPin: '12V', to: 'A4988', toPin: 'VMOT', color: C.warn },
      { from: 'PSU', fromPin: 'GND', to: 'A4988', toPin: 'GND', color: C.gnd },
      { from: 'A4988', fromPin: '1A', to: 'MOTOR', toPin: 'A1', color: C.i2c },
      { from: 'A4988', fromPin: '1B', to: 'MOTOR', toPin: 'A2', color: C.i2c },
      { from: 'A4988', fromPin: '2A', to: 'MOTOR', toPin: 'B1', color: C.scl },
      { from: 'A4988', fromPin: '2B', to: 'MOTOR', toPin: 'B2', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'BTN1', toPin: '1', color: C.ok },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'BTN2', toPin: '1', color: C.ok }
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
    icon: '🔢', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'iotkeypad',
    desc: 'صفحه‌کلید ماتریسی ۴×۴ رمز را می‌گیرد و برد آن را با رمز ذخیره‌شده مقایسه می‌کند. رمز درست قفل سروویی را باز می‌کند؛ سه بار اشتباه، قفل ۳۰ ثانیه‌ای می‌دهد.',
    modules: ['ESP32 DevKit V1', 'صفحه‌کلید ماتریسی 4x4', 'سروو SG90', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: 'GPIO13', to: 'KEYPAD', toPin: 'R1', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO12', to: 'KEYPAD', toPin: 'R2', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'KEYPAD', toPin: 'R3', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'KEYPAD', toPin: 'R4', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'KEYPAD', toPin: 'C1', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO25', to: 'KEYPAD', toPin: 'C2', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO33', to: 'KEYPAD', toPin: 'C3', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO32', to: 'KEYPAD', toPin: 'C4', color: C.i2c },
      { from: 'ESP32', fromPin: '5V', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'SERVO', toPin: 'PWM', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '⚖️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotscale',
    desc: 'تقویت‌کننده‌ی HX711 سیگنال لودسل را به برد می‌دهد. برد وزن را با دو نقطه‌ی کالیبراسیون (صفر و وزنه‌ی معلوم) درست می‌کند و روی OLED نشان می‌دهد؛ پایه‌ی ترازوی فروشگاهی.',
    modules: ['ESP32 DevKit V1', 'HX711 Load Cell Amplifier', 'لودسل ۵ کیلوگرمی', 'OLED SSD1306 0.96" I2C', 'وزنه‌ی کالیبراسیون'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'HX711', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'HX711', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'HX711', toPin: 'DT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'HX711', toPin: 'SCK', color: C.sig },
      { from: 'HX711', fromPin: 'E+', to: 'LOADCELL', toPin: 'RED', color: C.vcc },
      { from: 'HX711', fromPin: 'E-', to: 'LOADCELL', toPin: 'BLACK', color: C.gnd },
      { from: 'HX711', fromPin: 'A+', to: 'LOADCELL', toPin: 'WHITE', color: C.i2c },
      { from: 'HX711', fromPin: 'A-', to: 'LOADCELL', toPin: 'GREEN', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '📐', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۸۰ دقیقه', scene: 'iotads1232',
    desc: 'تبدیل‌کننده‌ی ۲۴ بیتی ADS1232 برای اندازه‌گیری دقیق لودسل (تا گرم) استفاده می‌شود. برد مقدار را می‌خواند، کالیبره می‌کند و در سریال و MQTT می‌فرستد؛ مناسب آزمایشگاه و صنعت.',
    modules: ['ESP32 DevKit V1', 'ADS1232 24-bit ADC', 'لودسل ۵۰ کیلوگرمی', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'ADS1232', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'ADS1232', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'ADS1232', toPin: 'DOUT', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'ADS1232', toPin: 'SCLK', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO14', to: 'ADS1232', toPin: 'PDWN', color: C.sig },
      { from: 'ADS1232', fromPin: 'AINP', to: 'LOADCELL', toPin: 'WHITE', color: C.i2c },
      { from: 'ADS1232', fromPin: 'AINN', to: 'LOADCELL', toPin: 'GREEN', color: C.scl },
      { from: 'ADS1232', fromPin: 'EXC+', to: 'LOADCELL', toPin: 'RED', color: C.vcc },
      { from: 'ADS1232', fromPin: 'EXC-', to: 'LOADCELL', toPin: 'BLACK', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🛢️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۵ دقیقه', scene: 'iotjsn',
    desc: 'سنسور اولتراسونیک ضدآب JSN-SR04T از بالای مخزن فاصله‌ی سطح آب را می‌سنجد. برد درصد پرشدگی و حجم را حساب می‌کند، روی OLED نشان می‌دهد و در سطح کم هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'JSN-SR04T Waterproof Ultrasonic Sensor', 'OLED SSD1306 0.96" I2C', 'ماژول رله ۵ ولت'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'JSN-SR04T', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'JSN-SR04T', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO5', to: 'JSN-SR04T', toPin: 'TRIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO18', to: 'JSN-SR04T', toPin: 'ECHO', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd }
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
    icon: '🔌', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۸۰ دقیقه', scene: 'iotsct013',
    desc: 'ترانس جریان کلمپی SCT-013 بدون باز کردن سیم جریان را می‌سنجد. برد مقدار RMS جریان را با نمونه‌برداری سریع حساب می‌کند و روی OLED و MQTT نشان می‌دهد؛ اگر جریان از حد گذشت هشدار می‌دهد.',
    modules: ['ESP32 DevKit V1', 'SCT-013-030 Current Transformer', 'مقاومت ۳۳ اهم (بار)', 'مقاومت ۱۰ کیلو و ۱۰ کیلو (بایاس)', 'خازن ۱۰ میکرو‌فاراد', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'BIAS', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'BIAS', toPin: 'GND', color: C.gnd },
      { from: 'SCT013', fromPin: 'S1', to: 'R1 33R', toPin: '1', color: C.sig },
      { from: 'SCT013', fromPin: 'S2', to: 'R1 33R', toPin: '2', color: C.sig },
      { from: 'R1 33R', fromPin: '1', to: 'ESP32', toPin: 'GPIO34', color: C.sig },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🌧️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotrainbucket',
    desc: 'باران‌سنج تیپینگ باکت با هر بار پر شدن سطل کوچک یک پالس می‌دهد (۰.۲ میلی‌متر). برد پالس‌ها را می‌شمارد، بارش لحظه‌ای و روزانه را حساب می‌کند و روی OLED و MQTT می‌فرستد.',
    modules: ['ESP32 DevKit V1', 'باران‌سنج تیپینگ باکت', 'مقاومت ۱۰ کیلو‌اهم (پول‌آپ)', 'OLED SSD1306 0.96" I2C', 'حافظه‌ی Preferences داخلی'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'R1 10k', toPin: '1', color: C.vcc },
      { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: 'GPIO27', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'RAINGAUGE', toPin: 'SIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GND', to: 'RAINGAUGE', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🌬️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۶۰ دقیقه', scene: 'iotanemo',
    desc: 'بادسنج کاپ‌دار با هر دور چرخش یک پالس می‌دهد. برد سرعت باد را بر حسب کیلومتر بر ساعت و متر بر ثانیه حساب می‌کند و روی OLED و MQTT نشان می‌دهد؛ برای ایستگاه هواشناسی.',
    modules: ['ESP32 DevKit V1', 'بادسنج کاپ‌دار (Anemometer)', 'مقاومت ۱۰ کیلو‌اهم', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'R1 10k', toPin: '1', color: C.vcc },
      { from: 'R1 10k', fromPin: '2', to: 'ESP32', toPin: 'GPIO27', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO27', to: 'ANEMO', toPin: 'SIG', color: C.sig },
      { from: 'ESP32', fromPin: 'GND', to: 'ANEMO', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🕶️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۴۵ دقیقه', scene: 'iotuv',
    desc: 'سنسور VEML6075 شدت UV-A و UV-B را می‌سنجد. برد شاخص UV را حساب می‌کند و روی OLED با سطح خطر (کم، متوسط، زیاد، خیلی زیاد) نشان می‌دهد؛ برای یادآوری ضدآفتاب و سایه.',
    modules: ['ESP32 DevKit V1', 'VEML6075 UVA/UVB Sensor', 'OLED SSD1306 0.96" I2C', 'LED سبز و قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'VEML6075', toPin: 'VIN', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'VEML6075', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'VEML6075', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'VEML6075', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok }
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
    icon: '🌡️', level: 'پیشرفته', board: 'ESP32 DevKit V1', time: '۹۰ دقیقه', scene: 'iotmlx',
    desc: 'دوربین حرارتی MLX90640 ماتریس ۳۲×۲۴ دما را می‌خواند. برد داغ‌ترین نقطه را پیدا می‌کند، روی OLED نقشه‌ی رنگی ساده می‌کشد و در داغی بیش از حد هشدار می‌دهد؛ برای عیب‌یابی برد و موتور.',
    modules: ['ESP32 DevKit V1', 'MLX90640 Thermal Camera (32x24)', 'OLED SSD1306 0.96" I2C', 'خازن ۱۰ میکرو‌فاراد', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'ESP32', fromPin: '3V3', to: 'MLX90640', toPin: 'VIN', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MLX90640', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'MLX90640', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'MLX90640', toPin: 'SCL', color: C.scl },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🌬️', level: 'متوسط', board: 'ESP32 DevKit V1', time: '۵۰ دقیقه', scene: 'iotmhz19',
    desc: 'سنسور MH-Z19B دی‌اکسید کربن واقعی هوا را تا ۵۰۰۰ ppm می‌سنجد. برد عدد را روی OLED و در MQTT می‌فرستد و اگر اتاق پر از CO2 شد، فن تهویه را با رله روشن می‌کند.',
    modules: ['ESP32 DevKit V1', 'MH-Z19B CO2 Sensor', 'ماژول رله ۵ ولت', 'فن ۱۲ ولت', 'OLED SSD1306 0.96" I2C'],
    wires: [
      { from: 'ESP32', fromPin: '5V', to: 'MHZ19', toPin: 'VIN', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'MHZ19', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO16', to: 'MHZ19', toPin: 'TX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO17', to: 'MHZ19', toPin: 'RX', color: C.sig },
      { from: 'ESP32', fromPin: 'GPIO26', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'ESP32', fromPin: '5V', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'RELAY', fromPin: 'COM', to: 'PSU', toPin: '+12V', color: C.warn },
      { from: 'RELAY', fromPin: 'NO', to: 'FAN', toPin: '+', color: C.warn },
      { from: 'FAN', fromPin: '-', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: '3V3', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'ESP32', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'ESP32', fromPin: 'GPIO21', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'ESP32', fromPin: 'GPIO22', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '🎥', level: 'متوسط', board: 'Raspberry Pi 4 Model B', time: '۶۰ دقیقه', scene: 'iotpipan',
    desc: 'دو سروو دوربین را افقی و عمودی می‌چرخانند. یک وب‌سرور Flask صفحه‌ای با چهار دکمه می‌سازد که از موبایل هم در همان شبکه باز می‌شود و دوربین را می‌چرخاند.',
    modules: ['Raspberry Pi 4 Model B', 'دو سروو SG90', 'دوربین Raspberry Pi Camera v2', 'منبع ۵ ولت ۳ آمپر', 'کارت MicroSD ۱۶ گیگابایت'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 2 5V', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'Pi', fromPin: 'Pin 6 GND', to: 'SERVO', toPin: 'GND', color: C.gnd },
      { from: 'Pi', fromPin: 'Pin 12 GPIO18', to: 'SERVO', toPin: 'PAN', color: C.sig },
      { from: 'Pi', fromPin: 'Pin 32 GPIO12', to: 'SERVO', toPin: 'TILT', color: C.sig },
      { from: 'Pi', fromPin: 'Pin 1 3V3', to: 'CAMERA', toPin: 'VCC', color: C.vcc },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'CAMERA', toPin: 'GND', color: C.gnd }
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
    icon: '📹', level: 'متوسط', board: 'Raspberry Pi 4 Model B', time: '۶۰ دقیقه', scene: 'iotpimotion',
    desc: 'سنسور PIR حرکت را می‌بیند و رزبری پای چند ثانیه ویدئو ضبط می‌کند و اسم فایل را با ساعت در پوشه‌ی recordings می‌گذارد. یک صفحه‌ی وب هم فهرست آخرین ویدئوها را نشان می‌دهد.',
    modules: ['Raspberry Pi 4 Model B', 'PIR HC-SR501', 'دوربین Raspberry Pi Camera v2', 'کارت MicroSD ۳۲ گیگابایت', 'منبع ۵ ولت ۳ آمپر'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 2 5V', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'Pi', fromPin: 'Pin 6 GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'Pi', fromPin: 'Pin 11 GPIO17', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'Pi', fromPin: 'Pin 1 3V3', to: 'CAMERA', toPin: 'VCC', color: C.vcc },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'CAMERA', toPin: 'GND', color: C.gnd }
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
    icon: '🔴', level: 'مبتدی', board: 'Raspberry Pi 4 Model B', time: '۲۵ دقیقه', scene: 'iotpibutton',
    desc: 'ساده‌ترین پروژه‌ی رزبری پای: یک دکمه و یک LED. با هر فشار دکمه، وضعیت LED عوض می‌شود و در ترمینال چاپ می‌شود. شروع خوبی برای یاد گرفتن gpiozero است.',
    modules: ['Raspberry Pi 4 Model B', 'LED سبز', 'مقاومت ۲۲۰ اهم', 'کلید فشاری 6x6', 'کارت MicroSD ۱۶ گیگابایت'],
    wires: [
      { from: 'Pi', fromPin: 'Pin 11 GPIO17', to: 'R1 220', toPin: '1', color: C.sig },
      { from: 'R1 220', fromPin: '2', to: 'LED', toPin: '+', color: C.ok },
      { from: 'Pi', fromPin: 'Pin 9 GND', to: 'LED', toPin: '-', color: C.gnd },
      { from: 'Pi', fromPin: 'Pin 13 GPIO27', to: 'BTN', toPin: '1', color: C.sig },
      { from: 'Pi', fromPin: 'Pin 6 GND', to: 'BTN', toPin: '2', color: C.gnd }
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
    icon: '🟢', level: 'مبتدی', board: 'Raspberry Pi Pico W', time: '۳۵ دقیقه', scene: 'iotpicoweb',
    desc: 'اولین پروژه‌ی اینترنت اشیا روی Raspberry Pi Pico W: برد به وای‌فای وصل می‌شود و یک وب‌سرور کوچک روی پورت ۸۰ می‌سازد که با دکمه‌هایش LED داخلی را روشن و خاموش می‌کند.',
    modules: ['Raspberry Pi Pico W', 'LED داخلی برد', 'کابل Micro-USB', 'منبع ۵ ولت'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'LED', to: 'LEDBUILTIN', toPin: '+', color: C.ok }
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
    icon: '📡', level: 'متوسط', board: 'Raspberry Pi Pico W', time: '۵۰ دقیقه', scene: 'iotpicomqtt',
    desc: 'Pico W با DHT22 دما و رطوبت را می‌خواند و هر ۱۰ ثانیه به سرور MQTT می‌فرستد. می‌شود همین را با Node-RED یا Home Assistant نمایش داد.',
    modules: ['Raspberry Pi Pico W', 'DHT22 Temperature Humidity Sensor', 'مقاومت ۱۰ کیلو‌اهم', 'منبع ۵ ولت'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO2', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: C.sig },
      { from: 'R1 10k', fromPin: '2', to: 'Pico', toPin: '3V3(OUT)', color: C.vcc }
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
    icon: '🕰️', level: 'متوسط', board: 'Raspberry Pi Pico W', time: '۵۰ دقیقه', scene: 'iotpicoclock',
    desc: 'Pico W ساعت را از اینترنت (NTP) می‌گیرد و روی OLED SSD1306 با فونت بزرگ نشان می‌دهد. پایه‌ی کار با I²C در MicroPython و کار با نمایشگر.',
    modules: ['Raspberry Pi Pico W', 'OLED SSD1306 0.96" I2C', 'منبع ۵ ولت'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'OLED', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'OLED', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO4', to: 'OLED', toPin: 'SDA', color: C.i2c },
      { from: 'Pico', fromPin: 'GPIO5', to: 'OLED', toPin: 'SCL', color: C.scl }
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
    icon: '💡', level: 'متوسط', board: 'Raspberry Pi Pico W', time: '۴۵ دقیقه', scene: 'iotpicorelay',
    desc: 'Pico W رله‌ای را از طریق وب روشن و خاموش می‌کند. صفحه‌ی وب وضعیت رله را نشان می‌دهد و دکمه‌ی فیزیکی هم روی برد هست. برای چراغ یا پمپ آب.',
    modules: ['Raspberry Pi Pico W', 'ماژول رله ۵ ولت', 'کلید فشاری 6x6', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO15', to: 'RELAY', toPin: 'IN', color: C.sig },
      { from: 'Pico', fromPin: 'VBUS', to: 'RELAY', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'RELAY', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO14', to: 'BTN', toPin: '1', color: C.sig },
      { from: 'Pico', fromPin: 'GND', to: 'BTN', toPin: '2', color: C.gnd }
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
    icon: '🚨', level: 'مبتدی', board: 'Raspberry Pi Pico W', time: '۳۵ دقیقه', scene: 'iotpicopir',
    desc: 'سنسور PIR حرکت را می‌بیند و Pico W بوق می‌زند و LED روشن می‌کند. اگر به وای‌فای وصل باشد، پیام هم از طریق وب می‌شود دید. پروژه‌ی کوچک و کامل برای شروع.',
    modules: ['Raspberry Pi Pico W', 'PIR HC-SR501', 'بوق فعال ۵ ولت', 'LED قرمز', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PIR', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'PIR', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO16', to: 'PIR', toPin: 'OUT', color: C.sig },
      { from: 'Pico', fromPin: 'GPIO17', to: 'BUZZER', toPin: '+', color: C.sig },
      { from: 'Pico', fromPin: 'GND', to: 'BUZZER', toPin: '-', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO18', to: 'R1 220', toPin: '1', color: C.sig },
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
    icon: '📏', level: 'مبتدی', board: 'Raspberry Pi Pico W', time: '۳۵ دقیقه', scene: 'iotpicoultra',
    desc: 'سنسور HC-SR04 فاصله را می‌سنجد و Pico W آن را روی سریال و LED نشان می‌دهد: هرچه نزدیک‌تر، چشمک LED تندتر. پایه‌ی ربات‌های مانع‌یاب.',
    modules: ['Raspberry Pi Pico W', 'سنسور اولتراسونیک HC-SR04', 'LED قرمز', 'مقاومت ۱ کیلو و ۲ کیلو (تقسیم ولتاژ)', 'مقاومت ۲۲۰ اهم'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'HC-SR04', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'HC-SR04', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO3', to: 'HC-SR04', toPin: 'TRIG', color: C.sig },
      { from: 'HC-SR04', fromPin: 'ECHO', to: 'R1 1k', toPin: '1', color: C.sig },
      { from: 'R1 1k', fromPin: '2', to: 'Pico', toPin: 'GPIO2', color: C.sig },
      { from: 'R1 1k', fromPin: '2', to: 'R2 2k', toPin: '1', color: C.gnd },
      { from: 'R2 2k', fromPin: '2', to: 'Pico', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO15', to: 'R3 220', toPin: '1', color: C.sig },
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
    icon: '💾', level: 'متوسط', board: 'Raspberry Pi Pico W', time: '۵۰ دقیقه', scene: 'iotpicosd',
    desc: 'Pico W هر ۱۰ دقیقه دمای اتاق را از DHT22 می‌خواند و در فایل CSV روی کارت SD می‌نویسد. کارت را در کامپیوتر باز می‌کنی و نمودار دمای روز را می‌بینی.',
    modules: ['Raspberry Pi Pico W', 'DHT22 Temperature Humidity Sensor', 'ماژول کارت SD (SPI)', 'کارت MicroSD ۸ گیگابایت', 'مقاومت ۱۰ کیلو‌اهم'],
    wires: [
      { from: 'Pico', fromPin: 'VBUS', to: 'PSU', toPin: '5V', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'PSU', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'DHT22', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'DHT22', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO2', to: 'DHT22', toPin: 'DATA', color: C.sig },
      { from: 'DHT22', fromPin: 'DATA', to: 'R1 10k', toPin: '1', color: C.sig },
      { from: 'R1 10k', fromPin: '2', to: 'Pico', toPin: '3V3(OUT)', color: C.vcc },
      { from: 'Pico', fromPin: 'GPIO19', to: 'SD', toPin: 'MOSI', color: C.i2c },
      { from: 'Pico', fromPin: 'GPIO16', to: 'SD', toPin: 'MISO', color: C.i2c },
      { from: 'Pico', fromPin: 'GPIO18', to: 'SD', toPin: 'SCK', color: C.scl },
      { from: 'Pico', fromPin: 'GPIO17', to: 'SD', toPin: 'CS', color: C.sig },
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'SD', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'SD', toPin: 'GND', color: C.gnd }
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
    icon: '🪪', level: 'متوسط', board: 'Raspberry Pi Pico W', time: '۶۰ دقیقه', scene: 'iotpicorfid',
    desc: 'ماژول RFID RC522 روی SPI کارت‌ها را می‌خواند و Pico W با کارت مجاز سروو قفل را باز می‌کند. کارت ناشناس باعث قفل و پیام روی LED می‌شود.',
    modules: ['Raspberry Pi Pico W', 'ماژول RFID RC522', 'سروو SG90', 'کارت RFID 13.56MHz', 'منبع ۵ ولت ۲ آمپر'],
    wires: [
      { from: 'Pico', fromPin: '3V3(OUT)', to: 'RC522', toPin: '3.3V', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'RC522', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO19', to: 'RC522', toPin: 'MOSI', color: C.i2c },
      { from: 'Pico', fromPin: 'GPIO16', to: 'RC522', toPin: 'MISO', color: C.i2c },
      { from: 'Pico', fromPin: 'GPIO18', to: 'RC522', toPin: 'SCK', color: C.scl },
      { from: 'Pico', fromPin: 'GPIO17', to: 'RC522', toPin: 'SDA', color: C.sig },
      { from: 'Pico', fromPin: 'VBUS', to: 'SERVO', toPin: 'VCC', color: C.vcc },
      { from: 'Pico', fromPin: 'GND', to: 'SERVO', toPin: 'GND', color: C.gnd },
      { from: 'Pico', fromPin: 'GPIO15', to: 'SERVO', toPin: 'PWM', color: C.sig }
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
  }
];
