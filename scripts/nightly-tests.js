#!/usr/bin/env node
// اجرای شبانه‌ی آزمون‌ها: همه‌ی سوئیت‌ها را پشت سر هم می‌گیرد، خروجی هرکدام را جمع می‌کند
// و در پایان یک خلاصه‌ی فارسی می‌نویسد. خروجی با کد ۱ برمی‌گردد اگر یکی از آزمون‌ها شکست بخورد.
//
// اجرا:  node scripts/nightly-tests.js            (آزمون‌های بی‌سرور + سرور موقت روی پورت آزاد)
//        node scripts/nightly-tests.js --fast     (فقط npm test و npm run check)
//
// محیط: MONGO_URI (پیش‌فرض دیتابیس اصلی)، NIGHTLY_PORT (پیش‌فرض ۳۱۰۰+)، NIGHTLY_LOG (پیش‌فرض خالی)
'use strict';

const { spawn } = require('child_process');
const path = require('path');
const net = require('net');
const fs = require('fs');

const ROOT = path.join(__dirname, '..');
const FAST = process.argv.includes('--fast');
const LOG = process.env.NIGHTLY_LOG || '';
const lines = [];

const say = s => { lines.push(s); console.log(s); };

// پورت آزاد برای سرور آزمون (تا با سرور در حال کار تصادم نکند)
function freePort() {
  return new Promise(res => {
    const s = net.createServer();
    s.on('error', () => res(0));
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
  });
}

function run(cmd, args, env, label) {
  return new Promise(resolve => {
    const t0 = Date.now();
    const child = spawn(cmd, args, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    child.on('close', code => {
      resolve({ label, code: code == null ? 1 : code, out, err, ms: Date.now() - t0 });
    });
    child.on('error', e => resolve({ label, code: 1, out: '', err: String(e), ms: Date.now() - t0 }));
  });
}

// آمار سبز/قرمز را از خروجی «✓ N موفق، M ناموفق» یا «ℹ pass N / fail M» درمی‌آورد
function countsOf(text) {
  let pass = 0, fail = 0, found = false;
  const m1 = text.match(/✓\s*([\d۰-۹]+)\s*موفق،\s*([\d۰-۹]+)\s*ناموفق/);
  if (m1) { pass = Number(m1[1].replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))); fail = Number(m1[2].replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))); found = true; }
  const m2 = text.match(/ℹ pass (\d+)/), m3 = text.match(/ℹ fail (\d+)/);
  if (m2) { pass = Number(m2[1]); found = true; }
  if (m3) fail = Number(m3[1]);
  const m4 = text.match(/✓\s*([\d۰-۹]+)\s*بررسی مستقیم،\s*([\d۰-۹]+)\s*خطا/);
  if (m4) { pass = Number(m4[1].replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))); fail = Number(m4[2].replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))); found = true; }
  return { pass, fail, found };
}

function failedLines(text) {
  return text.split('\n').filter(l => /^\s*✗/.test(l) || /^not ok/.test(l) || /^\s*ℹ fail [1-9]/.test(l)).slice(0, 8);
}

(async () => {
  const started = new Date();
  say('🤖 آزمون شبانه — ' + started.toLocaleString('fa-IR'));
  say('');

  const suites = [];
  const add = (label, cmd, args, env) => suites.push({ label, cmd, args, env });

  // مستقیم با node (روی ویندوز npm.cmd است و spawn بدون shell آن را پیدا نمی‌کند)
  add('npm run check', process.execPath, ['scripts/check-data.js'], {});
  add('npm test', process.execPath, ['--test', 'scripts/data.test.js', 'scripts/seo.test.js', 'scripts/api-methods.test.js', 'scripts/route.test.js', 'scripts/security.test.js', 'scripts/a11y.test.js', 'scripts/regression.test.js', 'scripts/exam-grade.test.js', 'scripts/frontend-errors.test.js'], {});

  if (!FAST) {
    // سرور آزمون روی پورت آزاد و دیتابیس آزمون (نه دیتابیس اصلی) تا داده‌ی واقعی دست نخورد
    const port = Number(process.env.NIGHTLY_PORT) || await freePort();
    const testUri = process.env.NIGHTLY_MONGO_URI || (process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/electronic_academy').replace(/\/[^/]*$/, '/electronic_academy_test');
    const base = 'http://localhost:' + port;
    add('سرور آزمون (راه‌اندازی)', 'node', ['server.js'], { PORT: String(port), MONGO_URI: testUri, NIGHTLY_SERVER: '1' });
    add('npm run smoke', process.execPath, ['scripts/smoke-test.js'], { BASE: base, MONGO_URI: testUri });
    add('npm run live', process.execPath, ['scripts/live-test.js'], { BASE: base });
    add('npm run test:viewport', process.execPath, ['scripts/perf-test.js'], { BASE: base });
  }

  const results = [];
  for (const s of suites) {
    if (s.label.includes('راه‌اندازی')) {
      // سرور در پس‌زمینه بالا می‌آید و تا پایان کار می‌ماند؛ خودش آزمون نیست
      const child = spawn(s.cmd, s.args, { cwd: ROOT, env: { ...process.env, ...s.env }, stdio: 'ignore', detached: false });
      global.__nightlyServer = child;
      await new Promise(r => setTimeout(r, 4500));
      say('• سرور آزمون روی پورت ' + s.env.PORT + ' بالا آمد');
      continue;
    }
    process.stdout.write('… ' + s.label + '\r');
    const r = await run(s.cmd, s.args, s.env, s.label);
    const c = countsOf(r.out + '\n' + r.err);
    const ok = r.code === 0;
    results.push({ ...r, ...c, ok });
    say((ok ? '✅' : '❌') + ' ' + s.label + (c.found ? ' — ' + c.pass + ' موفق، ' + c.fail + ' ناموفق' : ' — کد خروج ' + r.code) + ' (' + (r.ms / 1000).toFixed(1) + ' ثانیه)');
    if (!ok) {
      const fl = failedLines(r.out + '\n' + r.err);
      if (fl.length) fl.forEach(l => say('     ' + l.trim()));
      else say('     ' + (r.err || r.out).split('\n').filter(Boolean).slice(-3).join(' | ').slice(0, 300));
    }
  }

  if (global.__nightlyServer) { try { global.__nightlyServer.kill(); } catch {} }

  const bad = results.filter(r => !r.ok);
  const totalPass = results.reduce((a, r) => a + r.pass, 0);
  const totalFail = results.reduce((a, r) => a + r.fail, 0);
  say('');
  say('──────────────────────────────────────────');
  if (bad.length) {
    say('❌ ' + bad.length + ' سوئیت شکست خورد: ' + bad.map(r => r.label).join('، '));
    say('مجموع: ' + totalPass + ' موفق، ' + totalFail + ' ناموفق');
  } else {
    say('✅ همه‌ی ' + results.length + ' سوئیت سبز — ' + totalPass + ' بررسی موفق، ۰ ناموفق');
  }
  say('⏱ زمان کل: ' + ((Date.now() - started.getTime()) / 1000).toFixed(1) + ' ثانیه');

  if (LOG) { try { fs.appendFileSync(LOG, lines.join('\n') + '\n\n'); } catch {} }
  process.exit(bad.length ? 1 : 0);
})();
