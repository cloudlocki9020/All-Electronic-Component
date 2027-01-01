// آزمون‌های بازگشتی برای هندلرهای خطای فرانت‌اند — بدون مرورگر
// سه صفحه‌ی سنگین (فهرست درس‌ها، فهرست قطعه‌ها، آزمون) وقتی سرور خطا بدهد باید
// پیام روشن + دکمه‌ی «تلاش دوباره» نشان بدهند، نه صفحه‌ی خالی.
// کد از خود فایل‌های public/js خوانده می‌شود تا اگر کسی دکمه یا role="alert" را
// حذف کرد، همین آزمون بشکند.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const faults = fs.readFileSync(path.join(root, 'public/js/faults.js'), 'utf8');
const parts = fs.readFileSync(path.join(root, 'public/js/parts.js'), 'utf8');
const exam = fs.readFileSync(path.join(root, 'public/js/exam.js'), 'utf8');

// ── ۱) درس‌های رفع عیب ────────────────────────────────────────────────────
test('faults: خطای HTTP باید throw شود، نه آرایه‌ی خالی', () => {
  assert.match(faults, /fetch\('\/api\/faults'\)\.then\(r => \{ if \(!r\.ok\) throw new Error\('HTTP ' \+ r\.status\); return r\.json\(\); \}\)/,
    'پاسخ غیر ۲۰۰ باید throw کند');
});

test('faults: خطا در catch ثبت می‌شود و آرایه‌ی خالی برمی‌گرداند', () => {
  assert.match(faults, /\.catch\(\(\) => \{ FLT\.loading = null; FLT\.failed = true; return \[\]; \}\)/,
    'catch باید failed را true کند');
});

test('faults: صفحه‌ی خطا پیام role="alert" و دکمه‌ی تلاش دوباره دارد', () => {
  assert.match(faults, /function faultsFail\(\) \{[\s\S]{0,400}?role="alert"/, 'پیام خطا role=alert ندارد');
  assert.match(faults, /id="flretry">تلاش دوباره</, 'دکمه‌ی تلاش دوباره نیست');
});

test('faults: دکمه‌ی تلاش دوباره وضعیت را پاک و صفحه را دوباره می‌سازد', () => {
  assert.match(faults, /b\.onclick = \(\) => \{ FLT\.list = null; FLT\.failed = false; FLT\.loading = null; faultsPage\(\); \}/,
    'کلیک باید کش و failed را پاک کند و faultsPage را صدا بزند');
});

test('faults: فهرست خالی با failed=false پیام «بارگذاری نشد» ساده می‌دهد نه صفحه‌ی خطا', () => {
  assert.match(faults, /if \(!list\.length\) return FLT\.failed \? faultsFail\(\) :/, 'شاخه‌بندی failed لازم است');
});

// ── ۲) قطعه‌ها ────────────────────────────────────────────────────────────
test('parts: خطای HTTP باید throw شود', () => {
  assert.match(parts, /if \(!r\.ok\) throw new Error\('HTTP ' \+ r\.status\)/, 'پاسخ غیر ۲۰۰ باید throw کند');
});

test('parts: صفحه‌ی خطا پیام role="alert" و دکمه‌ی تلاش دوباره دارد', () => {
  assert.match(parts, /function partsFail\(\) \{[\s\S]{0,400}?role="alert"/, 'پیام خطا role=alert ندارد');
  assert.match(parts, /id="pretry">تلاش دوباره</, 'دکمه‌ی تلاش دوباره نیست');
  assert.match(parts, /b\.onclick = \(\) => \{ PARTS\.list = null; PARTS\.failed = false; PARTS\.loading = null; partsPage\(\); \}/,
    'کلیک باید کش و failed را پاک کند و partsPage را صدا بزند');
});

// ── ۳) آزمون ──────────────────────────────────────────────────────────────
test('exam: خطای شبکه (fetch رد شده) پیام روشن + دکمه‌ی تلاش دوباره می‌دهد', () => {
  assert.match(exam, /const r0 = await fetch\(url, \{ headers: hdr\(\) \}\)\.catch\(\(\) => null\);/,
    'fetch باید catch شود نه اینکه رد شود');
  assert.match(exam, /if \(!r0 \|\| !r0\.ok\) \{/, 'شرط خطای شبکه یا HTTP');
  assert.match(exam, /id="ex-retry">تلاش دوباره</, 'دکمه‌ی تلاش دوباره نیست');
  assert.match(exam, /b\.onclick = \(\) => startExam\(review, track\)/, 'کلیک باید همان آزمون را دوباره شروع کند');
});

test('exam: پیام ۴۲۹ جداست (تلاش‌های زیاد، نه «اتصال را بررسی کنید»)', () => {
  assert.match(exam, /r0\.status === 429 \? 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کنید\.'/,
    'پیام ۴۲۹ باید جدا باشد');
});

test('exam: پیام خطا با esc() درج می‌شود (نه متن خام)', () => {
  assert.ok(exam.includes("app.innerHTML = '<h1>خطا</h1><p>' + esc(msg) + '</p>"), 'msg باید esc شود');
});

test('exam: خطای ارسال کارنامه، پاسخ‌ها را حفظ می‌کند و دوباره می‌فرستد', () => {
  assert.match(exam, /if \(!r \|\| !r\.ok\) \{[\s\S]{0,300}?done = false; i = qs\.length - 1; draw\(\);/,
    'باید done را برگرداند و سؤال آخر را دوباره بکشد');
  assert.match(exam, /class="nudge" role="alert"/, 'نوتیس خطا role=alert ندارد');
  assert.match(exam, /دوباره «پایان و کارنامه» را بزنید/, 'باید کاربر را به فرستادن دوباره راهنمایی کند');
});

test('exam: پاسخ غیرآرایه‌ی سرور (پیام خطا) صفحه‌ی خطا با esc() نشان می‌دهد', () => {
  assert.match(exam, /if \(!Array\.isArray\(qs\)\) \{ app\.innerHTML = `<h1>خطا<\/h1><p>\$\{esc\(qs\.error \|\| 'سؤال‌ها بارگذاری نشد\.'\)\}<\/p>/,
    'خطای ساختار پاسخ باید صفحه‌ی خطا بدهد');
});

// ── ۴) هیچ صفحه‌ای نباید با خطای خام رها شود ──────────────────────────────
test('هیچ‌کدام از سه فایل fetch بی‌catch ندارند', () => {
  for (const [name, src] of [['faults.js', faults], ['parts.js', parts], ['exam.js', exam]]) {
    // هر fetch(...) باید در همان خط یا چند خط بعد .catch( یا try/await با بررسی ok داشته باشد
    const lines = src.split('\n');
    lines.forEach((l, i) => {
      if (/await fetch\(/.test(l) && !/\.catch\(/.test(l) && !/try \{/.test(lines[i - 1] || '')) {
        // در exam.js خط r0 با .catch(() => null) همان خط است
        assert.fail(`${name}:${i + 1} — fetch بی‌catch: ${l.trim().slice(0, 90)}`);
      }
    });
  }
});

// ── کارگاه: کدخوان قطعه و واحدها (bench.js) ─────────────────────────────
test('bench: کد مقاومت ۴رقمی با R و کد بی‌معنا', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/bench.js'), 'utf8');
  const cut = src.indexOf('function benchCalc');
  const sb = vm.createContext({ console });
  vm.runInContext(src.slice(0, cut) + ';globalThis.__B={benchResCode,benchCapCode,benchIndCode,benchNum};', sb, { timeout: 4000 });
  const B = sb.__B;
  // 4R70 پیش‌تر به شاخه‌ی سه‌رقمی می‌افتاد و ۰.۷ را دور می‌ریخت
  assert.strictEqual(B.benchResCode('4R70').v, 4.7);
  assert.strictEqual(B.benchResCode('10R5').v, 10.5);
  assert.strictEqual(B.benchResCode('4R7').v, 4.7);
  assert.strictEqual(B.benchResCode('R47').v, 0.47);
  // «12345» کد مقاومت نیست
  assert.strictEqual(B.benchResCode('12345'), null);
  // کد خازن صفر بی‌معناست
  assert.strictEqual(B.benchCapCode('000'), null);
  // سلف با متن غیرعددی
  assert.strictEqual(B.benchIndCode('abc'), null);
});

test('bench: واحد زمان و توان در benchNum', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/bench.js'), 'utf8');
  const cut = src.indexOf('function benchCalc');
  const sb = vm.createContext({ console });
  vm.runInContext(src.slice(0, cut) + ';globalThis.__B={benchNum};', sb, { timeout: 4000 });
  const B = sb.__B;
  // «ms» نشانه‌ی کامل است نه m + s
  assert.strictEqual(B.benchNum('500ms'), 0.5);
  assert.strictEqual(B.benchNum('2s'), 2);
  assert.strictEqual(B.benchNum('10m'), 0.01);
  assert.strictEqual(B.benchNum('10M'), 10000000);
  assert.strictEqual(B.benchNum('4.7k'), 4700);
});

// ── نقشه‌ی اتصال IoT: یکتایی نقاط و ایندکس‌سازی ───────────────────────────
test('iot: نقشه‌ی اتصال برای پروژه‌های با پایه‌ی تکراری نقطه‌ی اتصال جدا می‌دهد', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/iot.js'), 'utf8');
  const cut = src.indexOf('// ---------- صفحه‌ی فهرست پروژه‌ها');
  const sb = vm.createContext({ console });
  vm.runInContext(src.slice(0, cut) + ';globalThis.__I={iotWireSVG,IOT_PROJECTS};', sb, { timeout: 8000 });
  const I = sb.__I;
  assert.ok(I.IOT_PROJECTS.length >= 20, 'فهرست پروژه‌ها خوانده نشد: ' + I.IOT_PROJECTS.length);
  // smart-led دو سیم به یک ماژول با نام پایه‌ی یکسان دارد (GND) — باید دو نقطه‌ی جدا بگیرند
  const p = I.IOT_PROJECTS.find(x => x.id === 'smart-led');
  const svg = I.iotWireSVG(p);
  const circles = [...svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="3"/g)].map(m => m[1] + ',' + m[2]);
  assert.strictEqual(circles.length, p.wires.length * 2, 'هر سیم باید دو سر داشته باشد');
  assert.strictEqual(new Set(circles).size, circles.length, 'نقاط اتصال نباید روی هم بیفتند');
  // همه‌ی پروژه‌ها باید نقشه‌ی سالم بدهند (نه undefined/خطا)
  const bad = I.IOT_PROJECTS.filter(x => { try { return I.iotWireSVG(x).length < 200; } catch { return true; } }).map(x => x.id);
  assert.strictEqual(bad.length, 0, 'پروژه‌های با نقشه‌ی خراب: ' + bad.slice(0, 5).join(', '));
});

// ── نقشه‌ی پایه‌ی قطعه‌ها (parts-pinmap.js) ───────────────────────────────
test('pinmap: برچسب بلند پایه از کادر بیرون نمی‌زند', () => {
  const pm = require(path.join(root, 'public/js/parts-pinmap.js'));
  const out = [];
  for (const m of pm.PINMAPS) {
    const svg = pm.pinMapSVG({ en: m.key, fa: m.key });
    const v = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number);
    const b = m.body;
    for (const [x, y, label] of m.pins) {
      const side = x < b.x ? 'L' : x > b.x + b.w ? 'R' : 'M';
      const anchor = side === 'L' ? 'end' : side === 'R' ? 'start' : 'middle';
      const tx = side === 'L' ? x - 14 : side === 'R' ? x + 14 : x;
      const w = String(label).length * 5.4;
      const left = anchor === 'end' ? tx - w : anchor === 'middle' ? tx - w / 2 : tx;
      const right = anchor === 'end' ? tx : anchor === 'middle' ? tx + w / 2 : tx + w;
      if (left < v[0] || right > v[0] + v[2]) { out.push(m.key + ':' + label); break; }
    }
  }
  assert.strictEqual(out.length, 0, 'برچسب بیرون از کادر: ' + out.slice(0, 5).join(', '));
});

test('pinmap: کلید تکراری در SPEC اولویت اول را نگه می‌دارد و نقشه‌ی ناموجود خالی است', () => {
  const pm = require(path.join(root, 'public/js/parts-pinmap.js'));
  // Motor Driver DRV8833 دو تعریف دارد (tssop20 و sop8) — اولی باید برنده شود
  assert.strictEqual(pm.pinMapOf('Motor Driver DRV8833').kind, 'tssop20');
  assert.strictEqual(pm.pinMapSVG(null), '');
  assert.strictEqual(pm.pinMapSVG({ en: 'هیچ-چیز-ناموجود' }), '');
  // کش: همان ورودی دو بار همان رشته را می‌دهد
  const p = { en: pm.PINMAP_LIST[0].key, fa: 'نمونه' };
  assert.strictEqual(pm.pinMapSVG(p), pm.pinMapSVG(p));
  // همه‌ی نقشه‌ها viewBox معتبر دارند
  const bad = pm.PINMAPS.filter(m => {
    const v = /viewBox="([^"]+)"/.exec(pm.pinMapSVG({ en: m.key, fa: m.key }));
    if (!v) return true;
    const [a, b, w, h] = v[1].split(' ').map(Number);
    return !(w > 0 && h > 0 && a >= 0 && b >= 0);
  }).map(m => m.key);
  assert.strictEqual(bad.length, 0, 'viewBox خراب: ' + bad.slice(0, 5).join(', '));
});

// ── نقشه‌ی تعمیر یو‌پی‌اس (upsmap.js) ────────────────────────────────────
test('upsmap: هر درس بخش ۵۲ در نقشه هست و ایندکس گام درست است', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/upsmap.js'), 'utf8');
  const cut = src.indexOf('// ---------- صفحه ----------');
  const sb = vm.createContext({ console });
  vm.runInContext(src.slice(0, cut) + ';globalThis.__U={UPS_STAGES,UPS_ALL_IDS,upsStageOf};', sb, { timeout: 4000 });
  const U = sb.__U;
  const F52 = require(path.join(root, 'content/parts/faults52.js')).FAULTS52;
  assert.strictEqual(U.UPS_STAGES.length, 5);
  // همه‌ی درس‌های بخش ۵۲ در نقشه هستند و برعکس
  const missing = F52.map(x => x.id).filter(id => !U.UPS_ALL_IDS.includes(id));
  assert.strictEqual(missing.length, 0, 'درس بیرون از نقشه: ' + missing.join(', '));
  const extra = U.UPS_ALL_IDS.filter(id => !F52.some(x => x.id === id));
  assert.strictEqual(extra.length, 0, 'شناسه‌ی ناموجود در نقشه: ' + extra.join(', '));
  // هیچ درسی در دو گام نیست
  const dup = U.UPS_ALL_IDS.filter(id => U.UPS_STAGES.filter(st => st.ids.includes(id)).length > 1);
  assert.strictEqual(dup.length, 0, 'درس در دو گام: ' + dup.join(', '));
  // ایندکس گام
  assert.strictEqual(U.upsStageOf('f-ups-safe-open').id, 'safe');
  assert.strictEqual(U.upsStageOf('f-ups-bench-log').id, 'log');
  assert.strictEqual(U.upsStageOf('هیچ-چیز'), null);
});

test('upsmap: قلاب صحنه‌ی تنبل یک‌بار نصب می‌شود نه در هر کارت', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/upsmap.js'), 'utf8');
  // پیش‌تر __fltSceneReady داخل put (یعنی برای هر ۹ کارت) بازنویسی می‌شد
  const puts = (src.match(/window\.__fltSceneReady\s*=/g) || []).length;
  assert.strictEqual(puts, 1, 'قلاب باید فقط یک بار نصب شود، نه ' + puts + ' بار');
  // و از نقشه‌ی ظرف→کارت استفاده می‌کند
  assert.ok(/hostToCard\.get\(h\)/.test(src), 'قلاب ظرف را از hostToCard پیدا نمی‌کند');
});

// ── کش جست‌وجوی قطعه‌ها و شمارش یک‌باره‌ی چیپ‌ها ─────────────────────────
test('parts-core: searchParts با کش همان نتیجه‌ی بی‌کش را می‌دهد', () => {
  const core = require(path.join(root, 'public/js/parts-core.js'));
  const P = [
    { fa: 'مقاومت ۱۰ کیلواهم', en: 'SMD Resistor 0603', code: '103', desc: 'مقاومت', tags: ['مقاومت', 'SMD'], alt: [{ fa: 'مقاومت ۱۰ک', en: '10k resistor' }], cat: 'r' },
    { fa: 'خازن ۱۰ میکروفاراد', en: 'Capacitor 10uF 0805', code: '106', desc: 'خازن سرامیکی', tags: ['خازن'], alt: [], cat: 'k' }
  ];
  // پیاده‌سازی بی‌کش (نسخه‌ی قدیمی) برای مقایسه
  const pnorm = core.norm, tight = core.tight, PN = core.PN;
  const old = (list, q) => {
    const t = pnorm(q); if (!t) return list.slice();
    const terms = t.split(' ').filter(Boolean), tt = tight(t);
    return list.map(p => {
      const hay = pnorm([p.fa, p.en, p.code, p.desc, p.tags.join(' '), p.alt.map(a => a.fa + ' ' + a.en).join(' '), PN[p.cat] || ''].join(' '));
      const hayT = tight(hay);
      let sc = 0;
      for (const w of terms) { if (!hay.includes(w)) { sc = -1; break; } sc += hay.startsWith(w) ? 6 : 2; }
      if (sc >= 0 && tt && hayT.includes(tt)) sc += 5;
      if (sc >= 0 && pnorm(p.en) === t) sc += 20;
      if (sc >= 0 && pnorm(p.fa) === t) sc += 20;
      if (sc >= 0 && p.tags.some(x => pnorm(x) === t)) sc += 10;
      return sc < 0 ? null : { p, sc };
    }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.p.en.localeCompare(b.p.en)).map(x => x.p);
  };
  for (const q of ['مقاومت', 'خازن', 'resistor', '103', 'SMD', '10uF', 'هیچ‌چیز', '  ']) {
    const a = core.searchParts(P, q).map(x => x.en).join('|');
    const b = old(P, q).map(x => x.en).join('|');
    assert.strictEqual(a, b, 'تفاوت برای «' + q + '»');
  }
  // کش روی خود قطعه است: فهرست تازه با قطعه‌ی تازه هم درست کار می‌کند
  const P2 = [{ fa: 'دیود', en: 'Diode 1N4148', code: '4148', desc: '', tags: [], alt: [], cat: 'd' }];
  assert.strictEqual(core.searchParts(P2, 'دیود').length, 1);
});

test('faults: شمارش چیپ‌ها یک‌باره است، نه فیلتر کل فهرست در هر چیپ', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/faults.js'), 'utf8');
  // الگوی قدیمی: list.filter(f => catOfFault(f).id === c.id) داخل map چیپ‌ها
  assert.ok(!/list\.filter\(f => catOfFault\(f\)\.id === c\.id\)/.test(src), 'شمارش دسته هنوز در هر چیپ کل فهرست را می‌گردد');
  assert.ok(/const catCount = \{\};/.test(src), 'شمارش یک‌باره‌ی catCount نیست');
  // شمارش پله/مهارت هم نباید mine.filter داخل map چیپ‌ها باشد
  assert.ok(!/mine\.filter\(f => st\.groups\.some/.test(src), 'شمارش پله هنوز O(n²) است');
  assert.ok(!/mine\.filter\(f => REPAIR_GROUPS\.some/.test(src), 'شمارش مهارت هنوز O(n²) است');
  // dnSet نباید فقط داخل drawRG تعریف شود (خطای «Cannot access before initialization»)
  const rp = src.slice(src.indexOf('async function repairPage'), src.indexOf('// ---------- صفحه‌ی یک درس خطایابی'));
  const firstDnSet = rp.indexOf('const dnSet = new Set(dn)');
  const firstUse = rp.indexOf('dnSet.has(');
  assert.ok(firstDnSet > 0 && firstDnSet < firstUse, 'dnSet پیش از اولین استفاده تعریف نشده');
});

test('parts: شمارش دسته/برد یک‌باره و دانلود دیتاشیت به سند می‌چسبد', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/parts.js'), 'utf8');
  assert.ok(!/list\.filter\(p => p\.cat === c\.id\)\.length/.test(src), 'شمارش دسته در هر چیپ');
  assert.ok(!/list\.filter\(p => \(p\.board \|\| \[\]\)\.includes\(b\.id\)\)\.length/.test(src), 'شمارش برد در هر چیپ');
  assert.ok(/const catCount = \{\}, boardCount = \{\};/.test(src));
  // لینک دانلود باید موقتاً به body اضافه و revoke با تأخیر باشد
  assert.ok(/document\.body\.appendChild\(a\)/.test(src), 'لینک دانلود به سند اضافه نمی‌شود');
  assert.ok(/setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 4000\)/.test(src), 'revokeObjectURL بلافاصله است');
});

// ── صفحه‌ی آزمون و ورود (exam.js / auth.js) ─────────────────────────────
test('exam: تایمر و شنونده‌ها با رفتن از صفحه پاک می‌شوند و کارنامه داده‌ی ناقص را نمی‌شکند', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/exam.js'), 'utf8');
  // stopTimer هم بازه را می‌بندد هم شنونده‌ها را برمی‌دارد (قبلاً فقط clearInterval)
  assert.ok(/const stopTimer = \(\) => \{ clearInterval\(tm\); window\.removeEventListener\('hashchange', stopTimer\); window\.removeEventListener\('pagehide', stopTimer\); \};/.test(src), 'stopTimer شنونده‌ها را پاک نمی‌کند');
  assert.ok(/if \(!document\.getElementById\('t'\)\) return stopTimer\(\);/.test(src), 'تایمر بی‌صفحه‌ی آزمون فقط clearInterval می‌کند');
  assert.ok(/if \(done\) return; done = true; stopTimer\(\);/.test(src), 'پایان آزمون شنونده‌ها را پاک نمی‌کند');
  // محافظ ترتیب بارگذاری
  assert.ok(/window\.__examSeq = \(window\.__examSeq \|\| 0\) \+ 1/.test(src), 'شمارنده‌ی صفحه‌ی آزمون نیست');
  // محافظ حالا با شمارنده‌ی سراسری ناوبری (app.js) است، نه نام مسیر: نام مسیر برای route() درست است
  assert.ok(/const nav = window\.__navSeq \|\| 0;/.test(src), 'شمارنده‌ی ناوبری در exam.js نیست');
  assert.ok(/if \(seq !== window\.__examSeq \|\| \(window\.__navSeq \|\| 0\) !== nav\) return;/.test(src), 'محافظ ناوبری آزمون نیست');
  assert.ok(/window\.__navSeq = \(window\.__navSeq \|\| 0\) \+ 1;/.test(fs.readFileSync(path.join(root, 'public/js/app.js'), 'utf8')), 'شمارنده‌ی سراسری ناوبری در app.js نیست');
  // کارنامه با داده‌ی ناقص نمی‌شکند
  assert.ok(/const topics = Array\.isArray\(d\.topics\) \? d\.topics : \[\];/.test(src), 'topics پیش‌فرض امن ندارد');
  assert.ok(/const rev = Array\.isArray\(d\.review\) \? d\.review : \[\];/.test(src), 'review پیش‌فرض امن ندارد');
  assert.ok(/\$\{d\.correct \|\| 0\} پاسخ درست از \$\{d\.total \|\| 0\}/.test(src), 'correct/total پیش‌فرض امن ندارد');
  assert.ok(/t\.total \? t\.ok \/ t\.total \* 100 : 0/.test(src), 'درصد مبحث تقسیم بر صفر محافظت ندارد');
});

test('auth: refreshMe و فرم ورود در برابر عنصر/پاسخ غایب محافظت شده‌اند', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/auth.js'), 'utf8');
  // عناصر نوار ممکن است نباشند (تست/جاسازی) — قبلاً TypeError می‌داد و همگام‌سازی پیشرفت نیمه‌کاره می‌ماند
  assert.ok(/const setMe = t => \{ if \(el\) el\.textContent = t; \};/.test(src), 'setMe محافظ null ندارد');
  assert.ok(/if \(adm\) adm\.hidden = !u\.isAdmin;/.test(src), 'دسترسی به #adm محافظ ندارد');
  // پاسخ نامعتبر /api/me: حالا اگر ۴۰۱ باشد کاربر به «ورود / ثبت‌نام» برمی‌گردد وگرنه «حساب من»؛
  // در هر دو حالت نباید استثنا بدهد (این خط رفتار درست را می‌سنجد نه فاصله‌ی خالی فایل)
  assert.ok(/if \(!u \|\| !u\.username\) return setMe\(/.test(src), 'پاسخ نامعتبر /api/me محافظ ندارد');
  // فرم ورود: اعتبارسنجی ساده پیش از درخواست + خطای پاسخ بی‌توکن
  assert.ok(/if \(!uEl\.value\.trim\(\)\) return say\('نام کاربری را وارد کنید\.'\);/.test(src), 'اعتبارسنجی نام کاربری نیست');
  assert.ok(/if \(!pEl\.value\) return say\('رمز عبور را وارد کنید\.'\);/.test(src), 'اعتبارسنجی رمز نیست');
  assert.ok(/if \(!d\.token\) \{ say\('پاسخ سرور نامعتبر بود؛ دوباره تلاش کنید\.'\); return; \}/.test(src), 'توکن غایب در پاسخ ورود بررسی نمی‌شود');
  // دکمه‌ها بعد از موفقیت دوباره فعال نمی‌شوند (return پیش از finally قدیمی)
  assert.ok(/\/\/ موفق: دکمه‌ها غیرفعال می‌مانند تا صفحه عوض شود/.test(src), 'دکمه‌های فرم پس از موفقیت دوباره فعال می‌شوند');
});

test('auth: همگام‌سازی امتیاز ترتیبی است نه ده‌ها POST هم‌زمان', () => {
  const src = fs.readFileSync(path.join(root, 'public/js/auth.js'), 'utf8');
  assert.ok(/if \(v > \(\(u\.stars \|\| \{\}\)\[k\] \|\| 0\)\) await pushScore\(k, v\);/.test(src), 'pushScore در حلقه await نمی‌شود');
  assert.ok(/await fetch\('\/api\/score'/.test(src), 'pushScore قابل انتظار نیست');
  // board هم محافظ ترتیب و پاسخ غیرok دارد
  assert.ok(/const j = u => fetch\(u\)\.then\(r => \(r\.ok \? r\.json\(\) : \[\]\)\)\.catch\(\(\) => \[\]\);/.test(src), 'board پاسخ غیرok را json می‌کند');
  assert.ok(/if \(seq !== window\.__boardSeq\) return;/.test(src), 'board محافظ ترتیب ندارد');
});
