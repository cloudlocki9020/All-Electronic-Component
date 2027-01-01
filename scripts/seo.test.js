// تست‌های سئو — node --test scripts/seo.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const { createSeo } = require(path.join(root, 'lib/seo.js'));

const faults = require(path.join(root, 'content/parts/faults.js')).FAULTS_ALL;
const parts = fs.readdirSync(path.join(root, 'content/parts')).filter(f => /^parts\d+\.js$/.test(f)).sort().flatMap(f => require(path.join(root, 'content/parts', f)));
const catsSrc = fs.readFileSync(path.join(root, 'public/js/cats.js'), 'utf8');
const { TRACKS, trackOfFault } = new Function(catsSrc + ';return { TRACKS, trackOfFault };')();
const LEVEL_INFO = require(path.join(root, 'content/levels.js')).LEVEL_INFO;

// همان داده‌ای که server.js به createSeo می‌دهد
const TRACK_META = (() => {
  const w = {};
  const m = /const TRACK_OF_METER = \{([\s\S]*?)\n\};/.exec(catsSrc);
  if (m) [...m[1].matchAll(/([a-z]+)\s*:\s*'([a-z]+)'/g)].forEach(x => { w[x[1]] = x[2]; });
  const b = /const BOARD_IDS = \[([\s\S]*?)\];/.exec(catsSrc);
  const board = b ? [...b[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]) : [];
  const r = /const REPAIR_IDS = \[([\s\S]*?)\];/.exec(catsSrc);
  const repair = r ? [...r[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]) : [];
  return { w, board, repair };
})();
const SEO = createSeo({ faults, parts, partCats: [], levels: LEVEL_INFO, tracks: { ...TRACK_META, meta: TRACKS }, baseUrl: 'https://example.com' });

test('sitemap: همه‌ی درس‌ها و قطعه‌ها یک بار می‌آیند و صفحه‌های خصوصی نمی‌آیند', () => {
  const xml = SEO.sitemap();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.strictEqual(new Set(locs).size, locs.length, 'نشانی تکراری در sitemap');
  assert.ok(locs.some(l => l.endsWith('/faults/f-short')));
  assert.ok(locs.some(l => l.includes('/parts/')));
  assert.ok(!locs.some(l => /\/(profile|login|cert|admin)$/.test(l)));
  assert.ok(xml.startsWith('<?xml'));
});

test('robots: مسیرهای خصوصی بسته و sitemap معرفی شده', () => {
  const r = SEO.robots();
  assert.match(r, /Disallow: \/api\//);
  assert.match(r, /Disallow: \/admin/);
  assert.match(r, /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
});

test('متادیتای درس: عنوان، توضیح، canonical و HowTo', () => {
  const f = faults.find(x => x.id === 'f-short');
  const m = SEO.metaFor('/faults/f-short');
  assert.strictEqual(m.title, f.fa);
  assert.strictEqual(m.canonical, '/faults/f-short');
  assert.ok(m.desc.length > 10 && m.desc.length <= 160);
  assert.strictEqual(m.jsonld['@type'], 'HowTo');
  assert.ok(m.jsonld.step.length >= 3);
  assert.match(SEO.headTags('/faults/f-short', m), /<title>.*آکادمی الکترونیک<\/title>/);
});

test('متادیتای قطعه: canonical با انکد و FAQPage', () => {
  const p = parts.find(x => (x.faq || []).length);
  const m = SEO.metaFor('/parts/' + encodeURIComponent(p.en));
  assert.strictEqual(m.title, p.fa);
  assert.ok(m.canonical.includes(encodeURIComponent(p.en)));
  assert.ok(m.jsonld.some(x => x['@type'] === 'FAQPage'));
});

test('صفحه‌های خصوصی noindex می‌گیرند', () => {
  ['/profile', '/login', '/cert', '/admin'].forEach(p => assert.strictEqual(SEO.metaFor(p).noindex, true, p));
  assert.notStrictEqual(SEO.metaFor('/').noindex, true);
});

test('پیش‌رندر درس: محتوای واقعی و بدون متاتگ تکراری', () => {
  const html = SEO.renderPage('/faults/f-short');
  assert.ok(html.includes('<h1>'));
  assert.ok(html.includes('class="ssr"'));
  assert.ok(html.includes('<ol>'));
  assert.strictEqual((html.match(/rel="canonical"/g) || []).length, 1);
  assert.strictEqual((html.match(/<title>/g) || []).length, 1);
  assert.ok(html.includes('href="https://example.com/style.css"'), 'مسیر دارایی‌ها مطلق شده');
  assert.ok(!html.includes('href="style.css"'));
});

test('پوسته‌ی کاربر عادی: متاتگ مسیر درست، بدون محتوای پیش‌رندر', () => {
  const html = SEO.renderShell('/faults/f-short');
  assert.ok(html.includes('rel="canonical" href="https://example.com/faults/f-short"'));
  assert.ok(!html.includes('class="ssr"'));
});

test('مسیرهای ناشناخته null برمی‌گردانند', () => {
  assert.strictEqual(SEO.metaFor('/nope'), null);
  assert.strictEqual(SEO.metaFor('/faults/__nope__'), null);
  assert.strictEqual(SEO.renderPage('/nope'), null);
});

test('پیش‌رندر: تصویر اشتراک‌گذاری و مسیرهای مطلق', () => {
  const html = SEO.renderPage('/faults/f-short');
  assert.match(html, /property="og:image" content="https:\/\/example\.com\/og\.png"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /name="twitter:image" content="https:\/\/example\.com\/og\.png"/);
  assert.strictEqual((html.match(/name="twitter:image"/g) || []).length, 1);
});

test('پیش‌رندر: sitemap برای هر مسیر sitemap یک صفحه‌ی قابل پیش‌رندر دارد', () => {
  const locs = [...SEO.sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const base = 'https://example.com';
  let ok = 0;
  for (const l of locs) {
    const p = l.startsWith(base) ? l.slice(base.length) || '/' : l;
    if (SEO.metaFor(p)) ok++;
  }
  assert.strictEqual(ok, locs.length, 'بعضی نشانی‌های sitemap متادیتا ندارند');
});

test('۴۰۴: پوسته‌ی noindex با عنوان و توضیح خودش', () => {
  // همان متادیتایی که server.js برای مسیر ناشناخته می‌سازد
  const m404 = { title: 'صفحه پیدا نشد', desc: 'این صفحه در آکادمی الکترونیک وجود ندارد.', canonical: '/', noindex: true };
  const html = SEO.renderShellMeta(m404);
  assert.ok(html, 'پوسته ساخته نشد');
  assert.match(html, /<meta name="robots" content="noindex,follow">/);
  assert.match(html, /<title>صفحه پیدا نشد · آکادمی الکترونیک<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/example\.com\/"/);
  assert.ok(!html.includes('class="ssr"'), '۴۰۴ نباید محتوای پیش‌رندر داشته باشد');
});

test('sitemap: lastmod از تاریخ واقعی محتوا می‌آید (نه یک تاریخ یکسان برای همه)', () => {
  // تاریخ‌ها را از خود فایل‌ها می‌خوانیم؛ اگر CONTENT_DATES خراب شود (مثل باگ Array.isArray روی partsN.js)
  // همه‌ی آدرس‌ها یک lastmod می‌گیرند و این آزمون می‌شکند.
  const dates = {};
  const dir = path.join(root, 'content/parts');
  for (const f of fs.readdirSync(dir).filter(x => /^parts\d+\.js$/.test(x))) {
    const d = fs.statSync(path.join(dir, f)).mtime.toISOString().slice(0, 10);
    const arr = require(path.join(dir, f));
    if (Array.isArray(arr)) for (const x of arr) if (x && x.en) dates['p:' + x.en] = d;
  }
  const fFiles = fs.readdirSync(dir).filter(f => /^faults\d*\.js$/.test(f) && f !== 'faults2.js' && f !== 'faults3.js');
  for (const f of fFiles) {
    const d = fs.statSync(path.join(dir, f)).mtime.toISOString().slice(0, 10);
    const m = require(path.join(dir, f));
    for (const k of Object.keys(m)) {
      if (k === 'FAULTS_ALL' || !Array.isArray(m[k])) continue;
      for (const x of m[k]) if (x && x.id && !dates['f:' + x.id]) dates['f:' + x.id] = d;
    }
  }
  const seoWithDates = createSeo({ faults, parts, partCats: [], levels: LEVEL_INFO, tracks: { ...TRACK_META, meta: TRACKS }, baseUrl: 'https://example.com', dates });
  const xml = seoWithDates.sitemap();
  const lms = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
  assert.ok(lms.length > 1000, 'lastmod در sitemap نیست');
  // درس و قطعه‌ی مشخصی باید تاریخ خودش را داشته باشد (اگر CONTENT_DATES خالی برگردد، امروز می‌شود)
  const f = faults.find(x => x.id === 'f-short');
  assert.ok(xml.includes('<lastmod>' + dates['f:' + f.id] + '</lastmod>'), 'lastmod درس f-short از تاریخ محتوا نیست');
  const p0 = parts.find(x => x.en);
  assert.ok(xml.includes('<lastmod>' + dates['p:' + p0.en] + '</lastmod>'), 'lastmod قطعه از تاریخ محتوا نیست');
  // اگر فایل‌ها تاریخ‌های متفاوتی داشته باشند، sitemap هم باید همان‌ها را نشان دهد
  if (new Set(Object.values(dates)).size >= 2) assert.ok(new Set(lms).size >= 2, 'lastmod همه‌ی آدرس‌ها یکی است');
});
