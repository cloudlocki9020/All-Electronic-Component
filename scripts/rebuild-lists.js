// بازتولید سه فهرست متنی ریشه از درس‌های واقعی (all-ids.txt، intro-all.txt، lesson-index.txt)
// منطق مسیر درس‌ها همان trackOf سرور است (TRACK_OF_METER / BOARD_IDS / REPAIR_IDS در public/js/cats.js)
// اجرا: node scripts/rebuild-lists.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content/parts');
const files = fs.readdirSync(dir).filter(f => /^faults\d*\.js$/.test(f) && f !== 'faults2.js' && f !== 'faults3.js')
  .sort((a, b) => (parseInt(a.replace(/\D/g, ''), 10) || 1) - (parseInt(b.replace(/\D/g, ''), 10) || 1));
const all = [];
for (const f of files) {
  const m = require(path.join(dir, f));
  for (const k of Object.keys(m)) if (Array.isArray(m[k]) && k !== 'FAULTS_ALL') all.push(...m[k]);
}

const src = fs.readFileSync(path.join(root, 'public/js/cats.js'), 'utf8');
const w = {};
const mm = /const TRACK_OF_METER = \{([\s\S]*?)\n\};/.exec(src);
if (mm) [...mm[1].matchAll(/([a-z]+)\s*:\s*'([a-z]+)'/g)].forEach(x => { w[x[1]] = x[2]; });
const bm = /const BOARD_IDS = \[([\s\S]*?)\];/.exec(src);
const board = bm ? [...bm[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]) : [];
const rm = /const REPAIR_IDS = \[([\s\S]*?)\];/.exec(src);
const repair = rm ? [...rm[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]) : [];
const trackOf = f => (repair.includes(f.id) ? 'repair' : board.includes(f.id) ? 'board' : (w[f.meter] || 'core'));

fs.writeFileSync(path.join(root, 'all-ids.txt'), all.map(f => f.id).join('\n') + '\n');
fs.writeFileSync(path.join(root, 'intro-all.txt'), all.map(f => `${f.id} :: ${f.intro || ''}`).join('\n') + '\n');
fs.writeFileSync(path.join(root, 'lesson-index.txt'),
  all.map(f => `${f.id} | ${trackOf(f)} | - | ${f.fa} | ${f.tool || ''}`).join('\n') + '\n');
console.log('نوشته شد:', all.length, 'درس');
