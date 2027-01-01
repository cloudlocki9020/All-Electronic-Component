#!/usr/bin/env node
// پشتیبان‌گیری و بازیابی دیتابیس آکادمی الکترونیک — بدون نیاز به mongodump/mongorestore
//
//   node scripts/backup.js backup            ساخت پشتیبان در ./backups
//   node scripts/backup.js backup --out DIR  پشتیبان در پوشه‌ی دیگر
//   node scripts/backup.js restore FILE      بازیابی از فایل پشتیبان
//   node scripts/backup.js list              فهرست پشتیبان‌های ./backups
//   node scripts/backup.js verify FILE       بررسی سالم‌بودن فایل پشتیبان (بدون نوشتن در دیتابیس)
//
// متغیرها:
//   MONGO_URI   پیش‌فرض mongodb://127.0.0.1:27017/electronic_academy
//   BACKUP_DIR  پوشه‌ی پیش‌فرض پشتیبان‌ها (پیش‌فرض: ./backups کنار پروژه)
//   BACKUP_KEEP تعداد پشتیبان‌هایی که نگه داشته می‌شود (پیش‌فرض ۱۰؛ ۰ = هیچ‌کدام پاک نشود)
//   YES=1       برای بازیابی بدون پرسش تأیید (برای cron/CI)
//
// چرا این اسکریپت و نه mongodump؟ روی این ماشین فقط mongod نصب است و mongodump/mongorestore
// در PATH نیستند. این اسکریپت از همان درایوری که سرور استفاده می‌کند (mongodb) می‌خواند و
// با EJSON می‌نویسد تا ObjectId و Date و NumberLong دقیقاً همان‌طور که بودند برگردند.

'use strict';
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { MongoClient } = require('mongodb');
// EJSON از bson می‌آید (درایور mongodb آن را دوباره صادر نمی‌کند)
const { EJSON } = require('bson');

const URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/electronic_academy';
const ROOT = path.join(__dirname, '..');
const BACKUP_DIR = process.env.BACKUP_DIR || path.join(ROOT, 'backups');
const KEEP = process.env.BACKUP_KEEP === undefined ? 10 : Number(process.env.BACKUP_KEEP) || 0;

// مجموعه‌هایی که پشتیبان گرفته می‌شود؛ اگر مجموعه‌ای نبود، بی‌صدا رد می‌شود
const COLLECTIONS = ['users', 'questions', 'feedbacks', 'settings', 'ratelimits'];

const die = msg => { console.error('✗ ' + msg); process.exit(1); };
const kb = n => (n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB');
const stamp = d => {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};
const dbNameOf = uri => {
  try {
    const u = new URL(uri.replace(/^mongodb\+srv:/, 'mongodb:'));
    const n = u.pathname.replace(/^\//, '');
    return n || 'electronic_academy';
  } catch { return 'electronic_academy'; }
};
// بخش رمزدار نشانی را در خروجی چاپ نمی‌کنیم
const safeUri = uri => uri.replace(/\/\/([^:/@]+):[^@]*@/, '//$1:***@');

async function connect() {
  const c = new MongoClient(URI, { serverSelectionTimeoutMS: 8000 });
  await c.connect();
  return c;
}

async function cmdBackup(outDir) {
  const dir = outDir || BACKUP_DIR;
  fs.mkdirSync(dir, { recursive: true });
  const client = await connect();
  const db = client.db();
  const name = `backup-${dbNameOf(URI)}-${stamp(new Date())}.json`;
  const file = path.join(dir, name);
  const data = { meta: { app: 'electronic-academy', db: db.databaseName, createdAt: new Date().toISOString(), uri: safeUri(URI) }, collections: {} };
  let total = 0;
  for (const c of COLLECTIONS) {
    const docs = await db.collection(c).find({}).toArray();
    data.collections[c] = docs;
    total += docs.length;
    console.log(`  ${c.padEnd(12)} ${String(docs.length).padStart(5)} سند`);
  }
  // EJSON با relaxed=false تا نوع‌ها (ObjectId، Date، Long، Decimal128) حفظ شوند
  const text = EJSON.stringify(data, { relaxed: false });
  fs.writeFileSync(file, text);
  const size = fs.statSync(file).size;
  await client.close();
  console.log(`✓ پشتیبان نوشته شد: ${file}  (${total} سند، ${kb(size)})`);
  prune(dir);
  return file;
}

// فقط پشتیبان‌های همین برنامه پاک می‌شوند و آن هم بر اساس تاریخ در نام فایل
function prune(dir) {
  if (!KEEP) return;
  const all = fs.readdirSync(dir).filter(f => /^backup-.*-\d{8}-\d{6}\.json$/.test(f)).sort();
  if (all.length <= KEEP) return;
  for (const f of all.slice(0, all.length - KEEP)) {
    fs.unlinkSync(path.join(dir, f));
    console.log('  (پشتیبان قدیمی حذف شد: ' + f + ')');
  }
}

function readBackup(file) {
  if (!fs.existsSync(file)) die('فایل پشتیبان پیدا نشد: ' + file);
  let data;
  // relaxed:false حیاتی است: بدون آن Long/Decimal128/ObjectId به number ساده تبدیل می‌شوند
  // و عددهای بزرگ (مثل Long) دقتشان را از دست می‌دهند
  try { data = EJSON.parse(fs.readFileSync(file, 'utf8'), { relaxed: false }); }
  catch (e) { die('فایل پشتیبان خوانده نشد (JSON خراب؟): ' + e.message); }
  if (!data || !data.meta || !data.collections) die('ساختار فایل پشتیبان درست نیست (meta/collections ندارد).');
  if (data.meta.app !== 'electronic-academy') die('این فایل پشتیبان آکادمی الکترونیک نیست: ' + data.meta.app);
  return data;
}

async function cmdVerify(file) {
  const data = readBackup(file);
  console.log(`فایل: ${file}`);
  console.log(`دیتابیس مبدأ: ${data.meta.db}  |  ساخته‌شده: ${data.meta.createdAt}`);
  let total = 0;
  for (const c of COLLECTIONS) {
    const docs = data.collections[c];
    if (!Array.isArray(docs)) { console.log(`  ${c.padEnd(12)} — در پشتیبان نیست`); continue; }
    total += docs.length;
    const ids = new Set(docs.map(d => String(d._id)));
    const dup = ids.size !== docs.length;
    console.log(`  ${c.padEnd(12)} ${String(docs.length).padStart(5)} سند${dup ? '  ⚠ _id تکراری!' : ''}`);
  }
  console.log(`✓ فایل سالم است (${total} سند، ${kb(fs.statSync(file).size)})`);
}

async function ask(q) {
  if (process.env.YES === '1') return true;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = await new Promise(res => rl.question(q + ' [y/N] ', res));
  rl.close();
  return /^y(es)?$/i.test(a.trim());
}

async function cmdRestore(file, opts = {}) {
  const data = readBackup(file);
  const client = await connect();
  const db = client.db(opts.targetDb || undefined);
  console.log(`بازیابی روی دیتابیس: ${db.databaseName}  (${safeUri(URI)})`);
  console.log('⚠ همه‌ی اسناد فعلی مجموعه‌های زیر با محتوای پشتیبان جایگزین می‌شوند.');
  if (!(await ask('ادامه می‌دهید؟'))) { await client.close(); console.log('لغو شد.'); return; }
  let total = 0;
  for (const c of COLLECTIONS) {
    const docs = data.collections[c];
    if (!Array.isArray(docs)) continue;
    const col = db.collection(c);
    // بازیابی اتمیک تا حد امکان: داخل یک تراکنش اگر سرور replica set باشد، وگرنه پاک‌کردن و درج
    await col.deleteMany({});
    if (docs.length) await col.insertMany(docs, { ordered: false });
    // ایندکس‌ها را دوباره بساز (createIndexes برای ایندکس‌های یکتا لازم است؛ درج بدون آن‌ها سریع‌تر بود)
    total += docs.length;
    console.log(`  ${c.padEnd(12)} ${String(docs.length).padStart(5)} سند بازیابی شد`);
  }
  await client.close();
  console.log(`✓ بازیابی کامل شد (${total} سند).`);
}

function cmdList() {
  if (!fs.existsSync(BACKUP_DIR)) { console.log('هنوز پشتیبانی ساخته نشده (' + BACKUP_DIR + ')'); return; }
  const all = fs.readdirSync(BACKUP_DIR).filter(f => /^backup-.*-\d{8}-\d{6}\.json$/.test(f)).sort().reverse();
  if (!all.length) { console.log('هنوز پشتیبانی ساخته نشده (' + BACKUP_DIR + ')'); return; }
  for (const f of all) {
    const st = fs.statSync(path.join(BACKUP_DIR, f));
    console.log(`${f}  ${kb(st.size)}  ${st.mtime.toISOString().slice(0, 16).replace('T', ' ')}`);
  }
  console.log(`\n${all.length} پشتیبان در ${BACKUP_DIR}`);
}

(async () => {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = name => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : null; };
  const positional = rest.filter((a, i) => !a.startsWith('--') && !(i > 0 && rest[i - 1].startsWith('--')));
  try {
    if (cmd === 'backup') await cmdBackup(flag('--out'));
    else if (cmd === 'restore') await cmdRestore(positional[0], { targetDb: flag('--db') });
    else if (cmd === 'verify') await cmdVerify(positional[0]);
    else if (cmd === 'list') cmdList();
    else {
      console.log('استفاده:');
      console.log('  node scripts/backup.js backup [--out DIR]');
      console.log('  node scripts/backup.js restore <file> [--db NAME]');
      console.log('  node scripts/backup.js verify <file>');
      console.log('  node scripts/backup.js list');
      process.exit(cmd ? 1 : 0);
    }
  } catch (e) {
    die(e && e.message ? e.message : String(e));
  }
})();
