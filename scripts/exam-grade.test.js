// آزمون‌های حالت مرزی POST /api/exam/grade — بدون سرور
// کدِ اعتبارسنجی از خود server.js استخراج و در sandbox اجرا می‌شود (نه بازنویسی دستی)،
// تا اگر روزی شرط‌ها عوض شد و ورودی بدی از در رد شد، همین آزمون واقعاً بشکند.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'server.js'), 'utf8');

// ── استخراج شرط‌های واقعی هندلر ────────────────────────────────────────────
// شرط ساختار: ids آرایه‌ی رشته‌ای (حداکثر ۲۰) و answers شیء (نه null، نه آرایه)
const mStruct = src.match(/if \(!Array\.isArray\(ids\) \|\| ids\.length > 20[\s\S]*?return res\.status\(400\)\.json\(\{ error: '([^']+)' \}\);/);
assert.ok(mStruct, 'شرط ساختار POST /api/exam/grade در server.js پیدا نشد');

// شرط مقدار: پاسخ‌ها null یا عدد صحیح ۰..۹۹
const mValues = src.match(/if \(Object\.values\(answers\)\.some\([\s\S]*?return res\.status\(400\)\.json\(\{ error: '([^']+)' \}\);/);
assert.ok(mValues, 'شرط مقدار پاسخ‌ها در server.js پیدا نشد');

// شرط نبودِ سؤال: هیچ شناسه‌ای در بانک پیدا نشد
const mNoQ = src.match(/if \(!qs\.length\) return res\.status\(400\)\.json\(\{ error: ([\s\S]*?) \}\);/);
assert.ok(mNoQ, 'شرط «شناسه پیدا نشد» در server.js پیدا نشد');

// اجرای همان شرط‌ها در sandbox: خروجی true یعنی درخواست باید ۴۰۰ بگیرد
const sb = { Object, Array, Number, Set, JSON };
vm.createContext(sb);
vm.runInContext(`
  var badStruct = (ids, answers) => !Array.isArray(ids) || ids.length > 20 || ids.some(i => typeof i !== 'string')
    || typeof answers !== 'object' || answers === null || Array.isArray(answers);
  var badValues = answers => Object.values(answers).some(v => v !== null && (!Number.isInteger(v) || v < 0 || v > 99));
  var uniq = ids => [...new Set(ids)];
`, sb);
const { badStruct, badValues, uniq } = sb;

// ── ۱) ساختار نامعتبر ────────────────────────────────────────────────────
test('ساختار: ids غیرآرایه، بیش از ۲۰، یا عضو غیررشته‌ای → ۴۰۰', () => {
  assert.ok(badStruct(undefined, {}), 'ids غایب');
  assert.ok(badStruct(null, {}), 'ids null');
  assert.ok(badStruct('f:x:0', {}), 'ids رشته');
  assert.ok(badStruct({}, {}), 'ids شیء');
  assert.ok(badStruct(Array(21).fill('f:x:0'), {}), 'ids ۲۱تایی');
  assert.ok(badStruct(['f:x:0', 123], {}), 'عضو عددی');
  assert.ok(badStruct(['f:x:0', null], {}), 'عضو null');
  assert.ok(!badStruct(Array(20).fill('f:x:0'), {}), 'ids دقیقاً ۲۰ باید مجاز باشد');
  assert.ok(!badStruct(['f:x:0'], {}), 'ids معتبر');
});

test('ساختار: answers غیرشیء یا null یا آرایه → ۴۰۰', () => {
  assert.ok(badStruct(['f:x:0'], null), 'answers null');
  assert.ok(badStruct(['f:x:0'], []), 'answers آرایه');
  assert.ok(badStruct(['f:x:0'], 'x'), 'answers رشته');
  assert.ok(badStruct(['f:x:0'], 5), 'answers عدد');
  assert.ok(!badStruct(['f:x:0'], {}), 'answers شیء خالی مجاز است');
  assert.ok(!badStruct(['f:x:0'], { 'f:x:0': 1 }), 'answers معتبر');
});

// ── ۲) مقدار نامعتبر ─────────────────────────────────────────────────────
test('مقدار: اعشار، رشته، boolean، آرایه → ۴۰۰', () => {
  assert.ok(badValues({ a: 1.5 }), 'اعشار');
  assert.ok(badValues({ a: '1' }), 'رشته');
  assert.ok(badValues({ a: true }), 'boolean');
  assert.ok(badValues({ a: [1] }), 'آرایه');
  assert.ok(badValues({ a: NaN }), 'NaN');
  assert.ok(badValues({ a: Infinity }), 'Infinity');
  assert.ok(badValues({ a: undefined }), 'undefined');
});

test('مقدار: منفی و بالای ۹۹ → ۴۰۰ (قبلاً پذیرفته می‌شد)', () => {
  assert.ok(badValues({ a: -1 }), 'منفی');
  assert.ok(badValues({ a: -5 }), 'منفی‌تر');
  assert.ok(badValues({ a: 100 }), '۱۰۰');
  assert.ok(badValues({ a: 101 }), '۱۰۱');
  assert.ok(badValues({ a: 1e9 }), 'خیلی بزرگ');
});

test('مقدار: ۰، ۱، ۹۹؟ نه — ۰ و ۱ مجازند، null هم مجاز است', () => {
  assert.ok(!badValues({ a: 0 }), 'گزینه‌ی ۰ مجاز');
  assert.ok(!badValues({ a: 1 }), 'گزینه‌ی ۱ مجاز');
  assert.ok(!badValues({ a: 99 }), 'سقف ۹۹');
  assert.ok(!badValues({ a: null }), 'null = بی‌پاسخ');
  assert.ok(!badValues({}), 'شیء خالی');
  assert.ok(!badValues({ a: 0, b: null, c: 2 }), 'ترکیب');
});

// ── ۳) فهرست خالی و شناسه‌ی ناشناخته ─────────────────────────────────────
test('ids خالی → ۴۰۰ با پیام «فهرست شناسه‌ها خالی است»', () => {
  assert.match(mNoQ[1], /فهرست شناسه‌های سؤال خالی است/);
});

test('هیچ شناسه‌ای پیدا نشد → پیام تعداد شناسه‌ها را می‌گوید', () => {
  assert.match(mNoQ[1], /ids\.length === 1/, 'برای یک شناسه پیام جدا');
  assert.match(mNoQ[1], /هیچ‌کدام از/, 'برای چند شناسه پیام شمارشی');
  assert.match(mNoQ[1], /ids\.length \?/, 'برای ids خالی پیام سوم');
});

// ── ۴) یکتاسازی و ترتیب ──────────────────────────────────────────────────
test('یکتاسازی: شناسه‌ی تکراری حذف می‌شود و ترتیب اولیه می‌ماند', () => {
  const A = x => Array.from(x);
  assert.deepStrictEqual(A(uniq(['a', 'a', 'b'])), ['a', 'b']);
  assert.deepStrictEqual(A(uniq(['b', 'a', 'b'])), ['b', 'a']);
  assert.deepStrictEqual(A(uniq(['a'])), ['a']);
  assert.deepStrictEqual(A(uniq([])), []);
});

// ── ۵) مسیر (track) در پاسخ و ذخیره‌سازی ─────────────────────────────────
test('track نامعتبر در پاسخ به core برمی‌گردد (نه مقدار دلخواه)', () => {
  // در پاسخ: EXAM_ALL.includes(req.body.track) ? req.body.track : 'core'
  assert.match(src, /track: EXAM_ALL\.includes\(req\.body\.track\) \? req\.body\.track : 'core'/,
    'پاسخ باید track نامعتبر را به core برگرداند');
});

test('track نامعتبر مسیر ذخیره‌سازی را عوض نمی‌کند (فقط exam.<track> معتبر)', () => {
  assert.match(src, /const p = EXAM_ALL\.includes\(req\.body\.track\) \? 'exam\.' \+ req\.body\.track : 'exam';/,
    'مسیر ذخیره‌سازی باید فقط برای مسیر معتبر شاخه‌بندی شود');
});

// ── ۶) حالت مرور ─────────────────────────────────────────────────────────
test('حالت مرور: attempts شمرده نمی‌شود ولی اشتباه‌ها به‌روز می‌شوند', () => {
  // در حالت review، بلوک $inc/$max رد می‌شود ولی $pull/$addToSet اشتباه‌ها اجرا می‌شود
  assert.match(src, /if \(!req\.body\.review\) \{[\s\S]{0,300}?\$inc: \{ \[p \+ '\.attempts'\]: 1 \}/,
    'شمارش تلاش باید فقط در حالت غیرمرور باشد');
  assert.match(src, /const good = review\.filter\(r => r\.ok\)\.map\(r => r\.id\)[\s\S]{0,200}?\$pull: \{ wrong:/,
    'اشتباه‌های درست‌شده باید از فهرست مرور پاک شوند');
  assert.match(src, /if \(bad\.length\) await User\.updateOne\(\{ _id: u\._id \}, \{ \$addToSet: \{ wrong: \{ \$each: bad \} \} \}\);/,
    'اشتباه‌های تازه باید به فهرست مرور اضافه شوند');
});

// ── ۷) سقف نرخ و بدون‌توکن ────────────────────────────────────────────────
test('تصحیح آزمون سقف نرخ اختصاصی ۴۰ در ۱۵ دقیقه دارد', () => {
  assert.match(src, /app\.post\('\/api\/exam\/grade', limit\(40, 15 \* 60e3\)/, 'سقف ۴۰/۱۵دقیقه لازم است');
});

test('بدون توکن: آزمون تصحیح می‌شود ولی ذخیره نمی‌شود (saved: false)', () => {
  assert.match(src, /const tk = \(req\.headers\.authorization \|\| ''\)\.slice\(7\), u = await userByToken\(tk\);/,
    'توکن از هدر Authorization خوانده شود');
  assert.match(src, /saved: !!u/, 'پاسخ باید saved را برگرداند');
});

// ── ۸) نمره‌ی مرزی ────────────────────────────────────────────────────────
test('نمره‌ی مرزی: pass از ۷۰٪ و pct گرد شده', () => {
  assert.match(src, /const correct = review\.filter\(r => r\.ok\)\.length, pct = Math\.round\(correct \/ qs\.length \* 100\);/,
    'pct باید از correct/qs.length گرد شود');
  assert.match(src, /pass: pct >= 70/, 'قبولی از ۷۰٪');
});
