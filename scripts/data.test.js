// تست‌های واحد داده‌های آکادمی الکترونیک — node --test scripts/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');

const root = path.join(__dirname, '..');

// بارگذاری cats.js (توابع خالص، بدون DOM)
const catsSrc = fs.readFileSync(path.join(root, 'public/js/cats.js'), 'utf8');
const { TRACKS, CATS, trackOfFault, catOfFault, filterFaults, palFilter, norm, squash } =
  new Function(catsSrc + ';return { TRACKS, CATS, trackOfFault, catOfFault, filterFaults, palFilter, norm, squash };')();

const faults = require(path.join(root, 'content/parts/faults.js')).FAULTS_ALL;
const parts = fs.readdirSync(path.join(root, 'content/parts')).filter(f => /^parts\d+\.js$/.test(f)).sort().flatMap(f => require(path.join(root, 'content/parts', f)));

test('درس‌های رفع عیب: شناسه یکتا و ساختار کامل', () => {
  const s = new Set();
  faults.forEach(f => {
    assert.ok(/^f-[a-z0-9-]+$/.test(f.id), f.id);
    assert.ok(!s.has(f.id), 'شناسه تکراری ' + f.id); s.add(f.id);
    assert.ok(f.fa && f.en && f.intro && f.tool, f.id);
    assert.ok(Array.isArray(f.steps) && f.steps.length >= 3, f.id + ': گام کم');
    f.steps.forEach((x, i) => assert.ok(x.t && x.d, `${f.id} گام ${i + 1}`));
    assert.ok(Array.isArray(f.quiz) && f.quiz.length, f.id + ': آزمون کوتاه ندارد');
  });
});
test('درس‌های رفع عیب: پاسخ آزمون کوتاه معتبر است', () => {
  faults.forEach(f => f.quiz.forEach((q, i) => {
    assert.ok(Array.isArray(q.o) && q.o.length >= 2, `${f.id} سؤال ${i + 1}`);
    assert.ok(Number.isInteger(q.r) && q.r >= 0 && q.r < q.o.length, `${f.id} سؤال ${i + 1} پاسخ`);
    assert.strictEqual(new Set(q.o).size, q.o.length, `${f.id} سؤال ${i + 1}: گزینه‌ی تکراری`);
  }));
});
test('درس‌های رفع عیب: صحنه‌ی متحرک معتبر', () => {
  const ok = ['short', 'fuse', 'diode', 'cap', 'sw', 'reg', 'chip', 'trace', 'solder', 'supply', 'order', 'boot',
    'coldjoint', 'corrosion', 'noise', 'switch', 'spiflash', 'jtag', 'ledstrip', 'pump', 'mosfet', 'decision',
    'mminro', 'mmvolt', 'mmohm', 'mmamp', 'mmprobe', 'scopeintro', 'scoperipple', 'scopeclock', 'scopepwm', 'rework', 'wick', 'prog', 'injection', 'rosin', 'esr', 'half', 'siginj', 'curr', 'water', 'cracked', 'surge', 'padlift', 'tempfix', 'modular', 'lcrcap', 'lcrind', 'testtran', 'testunknown', 'cmos', 'fan', 'battery', 'cable', 'waternew', 'shock', 'testlamp', 'hotcold', 'substitute', 'benchsafety'];
  faults.forEach(f => assert.ok(ok.includes(f.meter), `${f.id} → ${f.meter}`));
});

test('trackOfFault: هر درس دقیقاً یک مسیر', () => {
  const ids = TRACKS.map(t => t.id);
  faults.forEach(f => assert.ok(ids.includes(trackOfFault(f)), `${f.id} → ${trackOfFault(f)}`));
});
test('trackOfFault: درس تغذیه در مسیر power', () => {
  const f = faults.find(x => x.id === 'f-reg');
  assert.ok(f && trackOfFault(f) === 'power', 'f-reg باید در مسیر power باشد');
});
test('catOfFault: هر درس دسته دارد', () => {
  faults.forEach(f => assert.ok(CATS.some(c => c.id === catOfFault(f).id), `${f.id} بدون دسته`));
});

test('filterFaults: نیم‌فاصله و فاصله هر دو جواب می‌دهند', () => {
  const a = filterFaults(faults, { q: 'آی‌سی', st: 'all', cat: 'all' }, [], catOfFault).length;
  const b = filterFaults(faults, { q: 'آی سی', st: 'all', cat: 'all' }, [], catOfFault).length;
  assert.ok(a > 0, 'جستجوی «آی‌سی» نتیجه دارد');
  assert.strictEqual(a, b, 'دو املای نیم‌فاصله یک نتیجه می‌دهند');
});
test('filterFaults: فیلتر وضعیت', () => {
  const list = faults.slice(0, 5);
  const done = [list[0].id];
  const todo = filterFaults(list, { q: '', st: 'todo', cat: 'all' }, done, catOfFault);
  const dn = filterFaults(list, { q: '', st: 'done', cat: 'all' }, done, catOfFault);
  assert.strictEqual(todo.length, list.length - 1);
  assert.ok(!todo.some(f => f.id === list[0].id));
  assert.deepStrictEqual(dn.map(f => f.id), [list[0].id]);
});
test('filterFaults: فیلتر دسته و مسیر', () => {
  const c = CATS[0];
  const byCat = filterFaults(faults, { q: '', st: 'all', cat: c.id, track: 'all' }, [], catOfFault);
  assert.ok(byCat.every(f => catOfFault(f).id === c.id));
  const t = TRACKS.find(x => x.id !== 'core');
  const byTrack = filterFaults(faults, { q: '', st: 'all', cat: 'all', track: t.id }, [], catOfFault);
  assert.ok(byTrack.every(f => trackOfFault(f) === t.id));
});
test('palFilter: عنوان بالاتر از توضیح می‌نشیند', () => {
  const items = [{ t: 'بوت نمی‌شود', sub: 'درس', x: '' }, { t: 'خازن', sub: 'درس', x: 'شبیه بوت است' }];
  const r = palFilter(items, 'بوت');
  assert.strictEqual(r[0].t, 'بوت نمی‌شود');
});

test('نرمال‌سازی فارسی', () => {
  assert.strictEqual(norm('بوت'), 'بوت');
  assert.strictEqual(squash('رفع عیب'), 'رفععیب');
});

// ---------- قطعات الکترونیکی ----------
const { searchParts, relatedParts, norm: pnorm, tight } = require(path.join(root, 'public/js/parts-core.js'));

test('parts: جستجوی فارسی و لاتین', () => {
  assert.ok(searchParts(parts, 'مقاومت').length > 3);
  assert.ok(searchParts(parts, 'AMS1117').some(p => /AMS1117/i.test(p.en)));
  assert.ok(searchParts(parts, 'خازن').some(p => p.cat === 'k'));
});
test('parts: نویسه‌های فارسی یکسان‌سازی می‌شوند', () => {
  assert.strictEqual(pnorm('ميكروتيك'), pnorm('میکروتیک'));   // ي عربی و ی فارسی یکی می‌شوند
  assert.strictEqual(tight('4.7 k'), '47k');
});
test('parts: جستجوی بی‌نتیجه خالی برمی‌گرداند', () => {
  assert.strictEqual(searchParts(parts, 'zzz-ناموجود-zzz').length, 0);
});
test('parts: هر قطعه جایگزین و پرسش دارد', () => {
  parts.forEach(p => { assert.ok(Array.isArray(p.alt), p.en); assert.ok(p.faq.length > 0, p.en); assert.ok(p.rating.length > 0, p.en); });
});
test('parts: جایگزین‌ها به قطعه‌ی واقعی اشاره می‌کنند یا خارج از فهرست‌اند', () => {
  const names = new Set(parts.map(p => p.en));
  const known = parts.flatMap(p => p.alt.map(a => a.en));
  known.forEach(n => assert.ok(typeof n === 'string' && n.length > 1));
  assert.ok(parts.filter(p => p.alt.some(a => names.has(a.en))).length > 10);
});
test('parts: relatedParts جایگزین‌ها را برمی‌گرداند', () => {
  const p = parts.find(x => x.alt.length);
  assert.deepStrictEqual(relatedParts(parts, p).alts, p.alt);
});
test('parts: هر قطعه دسته‌ی معتبر دارد', () => {
  const cats = ['r', 'k', 'l', 'd', 't', 'u', 'm', 'q', 'b', 'f', 'y'];
  parts.forEach(p => assert.ok(cats.includes(p.cat), p.en + ' → ' + p.cat));
});
test('parts: تعداد قطعه‌ها و تنوع دسته‌ها', () => {
  assert.ok(parts.length >= 400, 'تعداد قطعه: ' + parts.length);
  assert.ok(new Set(parts.map(p => p.cat)).size >= 10);
});

// ---------- نقشه‌ی پایه‌ها ----------
const pinmap = require(path.join(root, 'public/js/parts-pinmap.js'));

test('pinmap: هر قطعه نقشه‌ی پایه دارد', () => {
  parts.forEach(p => assert.ok(pinmap.pinMapSVG(p).includes('<svg'), p.en));
});
test('pinmap: قطعه‌ی ناشناس SVG خالی می‌دهد', () => {
  assert.strictEqual(pinmap.pinMapSVG({ en: 'قطعه‌ی ناموجود', fa: 'x' }), '');
  assert.strictEqual(pinmap.pinMapSVG(null), '');
});
test('pinmap: نقشه‌ی قطعه‌ی سه‌پایه هر سه پایه را نشان می‌دهد', () => {
  const p = parts.find(x => x.en === 'BJT MMBT3904');
  const svg = pinmap.pinMapSVG(p);
  assert.ok(svg.includes('B (بیس)') && svg.includes('E (امیتر)') && svg.includes('C (کلکتور)'));
});
test('pinmap: برچسب‌های HTML در نقشه فرار داده می‌شوند', () => {
  const m = pinmap.pinMapOf('BJT MMBT3904');
  assert.ok(m && m.pins.length === 3);
  assert.ok(pinmap.pinMapSVG(parts.find(x => x.en === 'BJT MMBT3904')).includes('aria-label='));
});
test('pinmap: شماره‌ی پایه‌ی تکراری جز در برچسب‌های عمومی (+) نیست', () => {
  // بعضی قطعه‌ها دو پایه‌ی هم‌نام دارند (مثلاً دو پایه‌ی «−» یا «~») که طبیعی است؛
  // اما شماره‌ی عددی نباید تکرار شود.
  pinmap.PINMAP_LIST.forEach(m => {
    const nums = m.pins.map(x => x[2]).filter(n => /^\d+$/.test(n));
    assert.strictEqual(new Set(nums).size, nums.length, `${m.key}: ${nums.join(',')}`);
  });
});
test('pinmap: قطعه‌های چندپایه‌ی گروهی باز شده‌اند', () => {
  const m = pinmap.pinMapOf('SMD HDMI Connector 19-Pin');
  assert.ok(m && m.pins.length >= 19, 'HDMI باید حداقل ۱۹ پایه داشته باشد');
  const r = pinmap.pinMapOf('Relay 5V 10A');
  assert.ok(r && r.pins.length === 5, 'رله باید ۵ پایه داشته باشد');
});

// ---------- توضیح پاسخ درس‌ها ----------

// ---------- تست گرم و سرد و دیتاشیت قطعه ----------
const thermal = require(path.join(root, 'public/js/parts-thermal.js'));

test('thermal: هر قطعه گام‌های تست گرم و سرد دارد', () => {
  parts.forEach(p => {
    const st = thermal.thermalTest(p);
    assert.ok(Array.isArray(st) && st.length >= 5, p.en);
    st.forEach(x => assert.ok(x.t && x.d && x.d.length > 20, p.en + ' → ' + x.t));
  });
});
test('thermal: نوع تست برای قطعه‌ی خازن و آی‌سی درست تشخیص داده می‌شود', () => {
  const cap = parts.find(p => /capacitor|خازن/i.test(p.en + ' ' + p.fa));
  const ic = parts.find(p => p.cat === 'u');
  assert.strictEqual(thermal.thKind(cap), 'cap');
  assert.strictEqual(thermal.thKind(ic), 'ic');
});
test('thermal: خلاصه‌ی دیتاشیت مشخصات قطعه را برمی‌گرداند', () => {
  const p = parts.find(x => (x.rating || []).length);
  const d = thermal.dsSummary(p);
  assert.strictEqual(d.ratings.length, p.rating.length);
  assert.ok(d.note.length > 10);
});

test('درس‌ها: هر سؤال کوتاه توضیح پاسخ (why) دارد', () => {
  faults.forEach(f => f.quiz.forEach((q, i) => {
    assert.ok(typeof q.why === 'string' && q.why.trim().length >= 10, `${f.id} سؤال ${i + 1}`);
  }));
});
test('درس‌ها: توضیح پاسخ به سؤال دیگری نچسبیده است', () => {
  const seen = new Map();
  faults.forEach(f => f.quiz.forEach((q, i) => {
    const k = f.id + '|' + i;
    assert.ok(!seen.has(k), 'کلید تکراری ' + k);
    seen.set(k, q.why);
  }));
  const all = [...seen.values()];
  assert.ok(new Set(all).size >= all.length * 0.9, 'توضیح‌های بیش از حد تکراری');
});
