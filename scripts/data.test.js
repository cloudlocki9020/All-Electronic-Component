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
  // صحنه‌ها از دو فایل می‌آیند: scenes.js (const SCENES = {...}) و scenes3.js (Object.assign(SCENES, {...}))
  const scMain = fs.readFileSync(path.join(root, 'public/js/scenes.js'), 'utf8');
  const sc3 = ['scenes-core1.js', 'scenes-core2.js', 'scenes3.js', 'scenes4.js', 'scenes5.js', 'scenes6.js', 'scenes7.js', 'scenes8.js', 'scenes9.js', 'scenes10.js', 'scenes11.js', 'scenes12.js', 'scenes13.js', 'scenes14.js', 'scenes15.js', 'scenes16.js', 'scenes17.js', 'scenes18.js', 'scenes19.js', 'scenes20.js', 'scenes21.js', 'scenes22.js', 'scenes23.js', 'scenes24.js', 'scenes25.js', 'scenes26.js', 'scenes27.js', 'scenes28.js', 'scenes29.js', 'scenes30.js', 'scenes31.js', 'scenes32.js', 'scenes33.js', 'scenes34.js', 'scenes35.js', 'scenes36.js', 'scenes37.js', 'scenes38.js', 'scenes39.js', 'scenes40.js', 'scenes41.js', 'scenes42.js', 'scenes43.js', 'scenes44.js', 'scenes45.js', 'scenes46.js', 'scenes47.js', 'scenes48.js', 'scenes49.js', 'scenes50.js', 'scenes51.js', 'scenes52.js', 'scenes53.js'].map(f => { const q = path.join(root, 'public/js/' + f); return fs.existsSync(q) ? fs.readFileSync(q, 'utf8') : ''; }).join('\n');
  const keys = new Set();
  const grab = (src, re) => { let m; while ((m = re.exec(src))) keys.add(m[1]); };
  const iS = scMain.indexOf('const SCENES = {');
  const iE = scMain.indexOf('};', iS);
  grab(scMain.slice(iS, iE), /\b([a-z0-9]+):\s*sc[A-Z]/g);
  const i3 = sc3.indexOf('Object.assign(SCENES');
  if (i3 > -1) grab(sc3.slice(i3), /\b([a-z0-9]+):\s*sc[A-Z]/g);
  assert.ok(keys.size > 40, 'تعداد صحنه‌ها کم است: ' + keys.size);
  faults.forEach(f => assert.ok(keys.has(f.meter), `${f.id} → ${f.meter}`));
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
// ---------- ماشین‌حساب‌های کارگاه (bench.js): کدخوان قطعه، ورودی عددی و E12 ----------
const benchSrc = fs.readFileSync(path.join(root, 'public/js/bench.js'), 'utf8');
const benchFns = new Function(benchSrc.slice(benchSrc.indexOf('function benchResCode'), benchSrc.indexOf('function benchOhm')) + ';' +
  benchSrc.slice(benchSrc.indexOf('const BENCH_E12'), benchSrc.indexOf('function benchRc')) +
  ';return { benchResCode, benchCapCode, benchIndCode, benchNum, benchE12 };')();
const { benchResCode, benchCapCode, benchIndCode, benchNum, benchE12 } = benchFns;

test('bench: کدخوان مقاومت همه‌ی شکل‌های رایج را می‌شناسد', () => {
  const cases = [['472', 4700], ['1002', 10000], ['4R7', 4.7], ['R47', 0.47], ['0R5', 0.5], ['4R70', 4.7],
    ['10R', 10], ['1R', 1], ['1K2', 1200], ['2k2', 2200], ['1M2', 1200000], ['0', 0]];
  cases.forEach(([code, v]) => {
    const r = benchResCode(code);
    assert.ok(r, 'کد «' + code + '» باید خوانده شود');
    assert.strictEqual(r.v, v, 'کد ' + code);
    assert.ok(r.label && r.note, 'کد ' + code + ' باید برچسب و توضیح داشته باشد');
  });
  assert.strictEqual(benchResCode('abc'), null);
  assert.strictEqual(benchResCode(''), null);
});
test('bench: کدخوان خازن و سلف', () => {
  assert.strictEqual(benchCapCode('104').pf, 100000);
  assert.strictEqual(benchCapCode('105').pf, 1000000);
  assert.strictEqual(benchCapCode('221').pf, 220);
  assert.strictEqual(benchCapCode('1R0'), null);
  assert.strictEqual(benchIndCode('4R7').v, 4.7);
  assert.strictEqual(benchIndCode('R47').v, 0.47);
  assert.strictEqual(benchIndCode('100').v, 100);
});
test('bench: ورودی عددی با واحد و پسوند و بی‌خطای شناور', () => {
  assert.strictEqual(benchNum('4.7k'), 4700);
  assert.strictEqual(benchNum('10uF'), 0.00001);
  assert.strictEqual(benchNum('100n'), 1e-7);
  assert.strictEqual(benchNum('0.1u'), 1e-7);
  assert.strictEqual(benchNum('470p'), 4.7e-10);
  assert.strictEqual(benchNum('1,000'), 1000);
  assert.strictEqual(benchNum('۱۲۳'), 123);
  assert.strictEqual(benchNum('abc'), null);
  assert.strictEqual(benchNum('0'), null);
});
test('bench: E12 نزدیک‌ترین مقدار استاندارد را می‌دهد', () => {
  assert.strictEqual(benchE12(4700), 4700);
  assert.strictEqual(benchE12(470), 470);
  assert.strictEqual(benchE12(100), 100);
  assert.strictEqual(benchE12(3.3), 3.3);
  assert.strictEqual(benchE12(390), 390);
  assert.strictEqual(benchE12(430), 390);   // ۳۹۰ نزدیک‌تر است تا ۴۷۰ (نسبت ۰.۹۱ در برابر ۱.۰۹)
  assert.strictEqual(benchE12(0), null);
});
// ---------- صحنه‌ها: نبود کلید/تابع هم‌نام در فایل‌هایی که واقعاً بارگذاری می‌شوند ----------
const sceneDir = path.join(root, 'public/js');
const loadedScenes = fs.readdirSync(sceneDir).filter(f => /^scenes.*\.js$/.test(f) && !/^scenes2(-meters)?\.js$/.test(f));
test('صحنه‌ها: هیچ کلید صحنه‌ای دو بار ثبت نمی‌شود', () => {
  const owner = {};
  loadedScenes.forEach(f => {
    const t = fs.readFileSync(path.join(sceneDir, f), 'utf8');
    [...t.matchAll(/([a-z0-9]+)\s*:\s*sc[A-Z][A-Za-z0-9]*/g)].forEach(m => { (owner[m[1]] ||= new Set()).add(f); });
  });
  const dup = Object.entries(owner).filter(([, v]) => v.size > 1).map(([k, v]) => k + ' (' + [...v].join(', ') + ')');
  assert.deepStrictEqual(dup, []);
});
test('صحنه‌ها: هیچ تابع صحنه‌ای در دو فایل تعریف نمی‌شود', () => {
  const owner = {};
  loadedScenes.forEach(f => {
    const t = fs.readFileSync(path.join(sceneDir, f), 'utf8');
    [...t.matchAll(/^const (sc[A-Z][A-Za-z0-9]*)\s*=/gm)].forEach(m => { (owner[m[1]] ||= new Set()).add(f); });
  });
  const dup = Object.entries(owner).filter(([, v]) => v.size > 1).map(([k, v]) => k + ' (' + [...v].join(', ') + ')');
  assert.deepStrictEqual(dup, []);
});
test('صحنه‌ها: هر درس به صحنه‌ای ثبت‌شده می‌رسد', () => {
  const keys = new Set();
  loadedScenes.forEach(f => {
    const t = fs.readFileSync(path.join(sceneDir, f), 'utf8');
    [...t.matchAll(/([a-z0-9]+)\s*:\s*sc[A-Z][A-Za-z0-9]*/g)].forEach(m => keys.add(m[1]));
  });
  const map = {};
  const sc = fs.readFileSync(path.join(sceneDir, 'scenes.js'), 'utf8');
  [...sc.match(/SCENE_OF_FAULT = \{([\s\S]*?)\};/)[1].matchAll(/'([a-z-]+)': '([a-z]+)'/g)].forEach(m => { map[m[1]] = m[2]; });
  const missing = faults.map(f => map[f.id] || f.meter).filter(k => !keys.has(k));
  assert.deepStrictEqual([...new Set(missing)], []);
});
