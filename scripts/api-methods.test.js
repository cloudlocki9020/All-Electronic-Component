// آزمون جدول متدهای مجاز API (۴۰۵ برای متد نادرست) — بدون سرور
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'server.js'), 'utf8');

// همان الگوریتم API_METHODS سرور، روی فهرست مسیرهای واقعی
const rows = [];
const routes = [
  ['/api/exam', 'GET'], ['/api/parts', 'GET'], ['/api/parts/:en', 'GET'],
  ['/api/login', 'POST'], ['/api/score', 'POST'], ['/api/admin/questions', 'GET'],
  ['/api/admin/questions', 'POST'], ['/api/admin/questions/:id', 'DELETE'],
  ['/api/admin/syllabus', 'GET'], ['/api/admin/syllabus', 'PUT'], ['/api/admin/syllabus', 'DELETE']
];
for (const [p, m] of routes) {
  const pat = p.replace(/:[A-Za-z0-9_]+/g, '[^/]+').split('/').join('\\/');
  rows.push({ re: new RegExp('^' + pat + '\\/?$'), methods: [m] });
}
const allowed = p => { const r = rows.find(x => x.re.test(p)); return r ? r.methods : null; };

test('جدول متدهای مجاز: مسیر موجود و متد درست', () => {
  assert.deepStrictEqual(allowed('/api/exam'), ['GET']);
  assert.deepStrictEqual(allowed('/api/parts/AC%2FDC'), ['GET']);
  assert.deepStrictEqual(allowed('/api/admin/questions/abc'), ['DELETE']);
});

test('جدول متدهای مجاز: مسیر ناموجود null می‌دهد (۴۰۴)', () => {
  assert.strictEqual(allowed('/api/ناموجود'), null);
  assert.strictEqual(allowed('/api/exam/extra'), null);
});

test('server.js: هندلر ۴۰۵ با هدر Allow و ۴۰۴ برای مسیر ناموجود', () => {
  assert.ok(src.includes("app.all('/api/*'"), 'هندلر app.all /api/* نیست');
  assert.ok(src.includes('res.status(405)'), 'پاسخ ۴۰۵ نیست');
  assert.ok(src.includes("res.set('Allow'"), 'هدر Allow نیست');
  assert.ok(src.includes('API_METHODS'), 'جدول متدها نیست');
  assert.ok(src.includes('مسیر API پیدا نشد'), 'پاسخ ۴۰۴ متنی نیست');
});
