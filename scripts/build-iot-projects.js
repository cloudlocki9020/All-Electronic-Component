// افزودن پروژه‌های تازه‌ی اینترنت اشیا (ESP32 / ESP8266 / آردوینو / رزبری پای / Pico W)
// به public/js/iot.js، ساخت فایل صحنه‌ی متحرک هر پروژه و ثبت آن در SCENE_FILE.
//
// استفاده:  node scripts/build-iot-projects.js [--dry]
// خروجی: بلوک «پروژه‌های تازه» در انتهای public/js/iot.js (بین نشانه‌های IOT_EXTRA_BEGIN/END)
// و فایل‌های public/js/scenes54.js … (هر فایل ۱۵ صحنه).

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { IOT_EXTRA } = require('./iot-extra-data.js');
// ماژول سازنده‌ی صحنه هلپرهای صحنه (scaBack، scaBoard، icChip، card، scHint …) را از خود مرورگر می‌گیرد؛
// برای اجرا در Node همان هلپرها را به‌صورت تابع خالی می‌دهیم تا فقط رشته‌ی SVG ساخته شود.
const GEN = (() => {
  const names = ['scaBack', 'scaBoard', 'icChip', 'card', 'ptag', 'scHint', 'resSMD', 'scPin', 'trace', 'flow', 'tick', 'elecCap', 'ledSMD', 'ledTHT', 'heat', 'battery', 'lock', 'consoleBox', 'scope', 'mm', 'probe', 'diodeSMD', 'capSMD', 'tantSMD', 'indSMD', 'fuseSMD', 'usbc', 'rj45', 'tactSwitch', 'coilBig', 'sot23', 'sot223', 'crystalSMD', 'fuseGlass', 'fpc', 'tag', 'ask', 'arrow', 'spin', 'testPoint', 'crack', 'smoke', 'spark', 'solderBlob', 'iron', 'thermo', 'gnd', 'pad'];
  // هلپر واقعی نیست، ولی باید رشته‌ی SVG با برچسب بدهد تا شمردن فریم‌ها و کلاس‌های sc-* درست کار کند
  const real = {
    scaBack: () => '<rect x="0" y="0" width="320" height="200" rx="14" fill="url(#scaBg)"/>',
    scaBoard: (x = 0, y = 0, w = 320, h = 200) => `<g class="sca-board"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none"/></g>`,
    icChip: (cx, cy, w = 90, h = 46, label = 'U1') => `<g class="sca-part"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="6" fill="#22314d"/><text x="${cx}" y="${cy + 3}" text-anchor="middle">${label}</text></g>`,
    card: (x, y, w, h, label = '', color = '#5b8cff', fs = 9.5) => `<g class="sca-part"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${color}" opacity=".9"/><text x="${x + w / 2}" y="${y + h / 2 + 3}" text-anchor="middle" font-size="${fs}">${label}</text></g>`,
    ptag: (x, y, text, color = '#eef4ff', o = {}) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${(o.fs || 9)}">${text}</text>`,
    scHint: (pairs = []) => `<g class="sc-hint">${pairs.map(([k, v]) => `<g class="sc-hint-i"><text>${k} ${v}</text></g>`).join('')}</g>`,
    resSMD: (cx, cy) => `<g class="sca-part"><rect x="${cx - 20}" y="${cy - 8}" width="40" height="16" rx="3" fill="#22314d"/></g>`,
    scPin: (x, y, name) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="7.4">${name}</text>`,
    trace: (d) => `<path class="sca-trace" d="${d}" fill="none" stroke="#8a93a6" stroke-width="3"/>`,
    flow: (d, cls = 'sca-flow', color = '#ffe27a') => `<path class="${cls} sc-flowpath" d="${d}" fill="none" stroke="${color}" stroke-width="2.6"/>`,
    tick: (x, y) => `<g class="sca-tick"><circle cx="${x}" cy="${y}" r="9"/></g>`
  };
  const stub = (n) => real[n] || function () { return ''; };
  names.forEach(n => { if (typeof globalThis[n] === 'undefined') globalThis[n] = stub(n); });
  return require('./iot-scenes-extra.js').IOT_SCENES_GEN;
})();

const DRY = process.argv.includes('--dry');

// ---------- اعتبارسنجی داده ----------
function validate(list) {
  const errs = [];
  const seen = new Set();
  list.forEach((p, i) => {
    const w = `پروژه ${p.id || i}`;
    if (!/^[a-z0-9-]+$/.test(p.id || '')) errs.push(w + ': شناسه نامعتبر');
    if (seen.has(p.id)) errs.push(w + ': شناسه تکراری');
    seen.add(p.id);
    ['t', 'icon', 'level', 'board', 'time', 'desc', 'code'].forEach(k => { if (!p[k]) errs.push(w + ': ' + k + ' خالی'); });
    if (!['مبتدی', 'متوسط', 'پیشرفته'].includes(p.level)) errs.push(w + ': سطح نامعتبر');
    if (!Array.isArray(p.modules) || p.modules.length < 2) errs.push(w + ': ماژول کم');
    if (!Array.isArray(p.wires) || p.wires.length < 3) errs.push(w + ': سیم کم');
    if (!Array.isArray(p.steps) || p.steps.length !== 5) errs.push(w + ': تعداد گام باید ۵ باشد');
    (p.steps || []).forEach((s, k) => { if (!s.t || !s.d) errs.push(`${w}: گام ${k + 1} ناقص`); });
    (p.wires || []).forEach((x, k) => {
      if (!x.from || !x.fromPin || !x.to || !x.toPin) errs.push(`${w}: سیم ${k + 1} ناقص`);
      if (!/^#[0-9a-fA-F]{6}$/.test(x.color || '')) errs.push(`${w}: رنگ سیم ${k + 1} نامعتبر`);
    });
    if (!/^iot[a-z0-9]+$/.test(p.scene || '')) errs.push(w + ': کلید صحنه نامعتبر');
    if (/`/.test(p.code)) errs.push(w + ': کد شامل بک‌تیک است (قالب را می‌شکند)');
  });
  return errs;
}

// ---------- ساخت بلوک جاوااسکریپت پروژه‌ها ----------
function jsStr(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ') + "'"; }
function jsCode(s) { return '`' + String(s).replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`'; }

function projectJS(p) {
  const wires = p.wires.map(w => `      { from: ${jsStr(w.from)}, fromPin: ${jsStr(w.fromPin)}, to: ${jsStr(w.to)}, toPin: ${jsStr(w.toPin)}, color: ${jsStr(w.color)} }`).join(',\n');
  const steps = p.steps.map(s => `      { t: ${jsStr(s.t)}, d: ${jsStr(s.d)} }`).join(',\n');
  return `  {
    id: ${jsStr(p.id)},
    t: ${jsStr(p.t)},
    icon: ${jsStr(p.icon)},
    level: ${jsStr(p.level)},
    board: ${jsStr(p.board)},
    time: ${jsStr(p.time)},
    scene: ${jsStr(p.scene)},
    desc: ${jsStr(p.desc)},
    modules: [${p.modules.map(jsStr).join(', ')}],
    wires: [
${wires}
    ],
    steps: [
${steps}
    ],
    code: ${jsCode(p.code)}
  }`;
}

function buildBlock() {
  return `// ---------- پروژه‌های تازه‌ی اینترنت اشیا (ساخته‌شده با scripts/build-iot-projects.js) ----------
// IOT_EXTRA_BEGIN
IOT_PROJECTS.push(
${IOT_EXTRA.map(projectJS).join(',\n')}
);
// IOT_EXTRA_END
`;
}

// ---------- فایل‌های صحنه ----------
const PER_FILE = 15;
function buildSceneFiles() {
  const out = [];
  for (let i = 0; i < IOT_EXTRA.length; i += PER_FILE) {
    const chunk = IOT_EXTRA.slice(i, i + PER_FILE);
    const n = 54 + out.length;
    const lines = [];
    lines.push(`// صحنه‌های متحرک بخش ${n} — «پروژه‌های اینترنت اشیا: ${chunk[0].t} …»`);
    lines.push('// ساخته‌شده با scripts/build-iot-projects.js از روی نقشه‌ی اتصال هر پروژه؛ ۵ فریم برای هر پروژه.');
    lines.push('// هلپرها (scSVG، scaBoard، card، scHint …) از scenes.js و scenes-art.js و scenes3.js می‌آیند.');
    lines.push('');
    chunk.forEach(p => {
      lines.push(`// ---------- ${p.id} — ${p.t} ----------`);
      lines.push(`const sc${cap(p.scene)} = () => scSVG(${JSON.stringify(p.t + ': نقشه‌ی اتصال، پایه‌ها و مراحل ساخت')}, [`);
      lines.push(GEN.framesFor(p).map(f => '  `' + f.replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`').join(',\n'));
      lines.push(`], [${p.steps.map(s => JSON.stringify(GEN.cut(s.t, 34))).join(', ')}]);`);
      lines.push('');
    });
    lines.push(`Object.assign(SCENES, { ${chunk.map(p => `${p.scene}: sc${cap(p.scene)}`).join(', ')} });`);
    out.push({ file: `scenes${n}.js`, src: lines.join('\n') + '\n' });
  }
  return out;
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---------- اعمال روی فایل‌ها ----------
function main() {
  const errs = validate(IOT_EXTRA);
  if (errs.length) { console.error('خطا در داده‌های پروژه‌ها:\n  ' + errs.join('\n  ')); process.exit(1); }

  // ۱) iot.js
  const iotPath = path.join(ROOT, 'public/js/iot.js');
  let iot = fs.readFileSync(iotPath, 'utf8');
  const eol = iot.includes('\r\n') ? '\r\n' : '\n';
  const block = buildBlock().split('\n').join(eol);
  // نشانه‌ی شروع از خط کامنتِ بالای IOT_EXTRA_BEGIN هم گرفته می‌شود تا اجرای دوباره‌ی این اسکریپت
  // خط کامنت تکراری جا نگذارد (قبلاً هر بار یکی اضافه می‌شد).
  const re = /(?:\/\/ ---------- پروژه‌های تازه‌ی اینترنت اشیا \(ساخته‌شده با scripts\/build-iot-projects\.js\) ----------\r?\n)?\/\/ IOT_EXTRA_BEGIN[\s\S]*?\/\/ IOT_EXTRA_END\r?\n?/;
  if (re.test(iot)) iot = iot.replace(re, block);
  else iot = iot.replace(/\r?\n?$/, '') + eol + eol + block;
  if (!DRY) fs.writeFileSync(iotPath, iot);

  // ۲) فایل‌های صحنه
  const files = buildSceneFiles();
  if (!DRY) files.forEach(f => fs.writeFileSync(path.join(ROOT, 'public/js', f.file), f.src));

  // ۳) SCENE_FILE و SCENE_FILES در scenes.js
  const scPath = path.join(ROOT, 'public/js/scenes.js');
  let sc = fs.readFileSync(scPath, 'utf8');
  const mapBody = IOT_EXTRA.map(p => `${p.scene}:'${files.findIndex(f => f.src.includes('const sc' + cap(p.scene) + ' ')) + 54 >= 54 ? 'scenes' + (54 + Math.floor(IOT_EXTRA.indexOf(p) / PER_FILE)) : 'scenes54'}'`).join(', ');
  // حذف بلوک قبلی (اگر دوباره اجرا شود) و افزودن بلوک تازه
  sc = sc.replace(/\n\s*\/\/ IOT_EXTRA_SCENES_BEGIN[\s\S]*?\/\/ IOT_EXTRA_SCENES_END/, '');
  const anchor = /(  \/\/ صحنه‌های این ۲۳ درس در scenes3\.js)/;
  const blockSc = `\n  // صحنه‌های پروژه‌های تازه‌ی IoT (ساخته‌شده با scripts/build-iot-projects.js)\n  // IOT_EXTRA_SCENES_BEGIN\n  ${mapBody},\n  // IOT_EXTRA_SCENES_END\n`;
  if (anchor.test(sc)) sc = sc.replace(anchor, blockSc + '$1');
  else {
    const a2 = /(\n\};)\n\n\/\/ فهرست فایل‌های صحنه/;
    sc = sc.replace(a2, blockSc + '$1\n\n// فهرست فایل‌های صحنه');
  }
  // SCENE_FILES: بازه‌ی فایل‌ها
  const maxN = 54 + files.length - 1;
  sc = sc.replace(/for \(let i = 4; i <= \d+; i\+\+\) out\.push\('js\/scenes' \+ i \+ '\.js'\);/, `for (let i = 4; i <= ${maxN}; i++) out.push('js/scenes' + i + '.js');`);
  if (!DRY) fs.writeFileSync(scPath, sc);

  // ۴) sw.js: فایل‌های تازه به STATIC
  const swPath = path.join(ROOT, 'public/sw.js');
  let sw = fs.readFileSync(swPath, 'utf8');
  const add = files.map(f => `'/js/${f.file}'`).filter(x => !sw.includes(x));
  if (add.length) {
    sw = sw.replace(/'\/js\/scenes53\.js'/, `'/js/scenes53.js', ${add.join(', ')}`);
    if (!DRY) fs.writeFileSync(swPath, sw);
  }

  // ۵) check-data.js: فهرست صحنه‌های مجاز (METERS) و فایل‌های بارگذاری‌شده
  const ckPath = path.join(ROOT, 'scripts/check-data.js');
  let ck = fs.readFileSync(ckPath, 'utf8');
  ck = ck.replace(/\n\s*\/\/ صحنه‌های تازه‌ی IoT[\s\S]*?\/\/ END_IOT_EXTRA_SCENES\n/, '\n');
  const keysLine = IOT_EXTRA.map(p => `'${p.scene}'`).join(', ');
  ck = ck.replace(/(  \/\/ صحنه‌های بخش ۵۹: LCD I2C، سطح مخزن، شیر برقی، مگنت درب \(public\/js\/scenes53\.js\)\n  'iotlcd'[^\n]*\n)/, `$1  // صحنه‌های تازه‌ی IoT (scripts/build-iot-projects.js)\n  // BEGIN_IOT_EXTRA_SCENES\n  ${keysLine},\n  // END_IOT_EXTRA_SCENES\n`);
  // فهرست فایل‌های صحنه‌ی بارگذاری‌شده
  ck = ck.replace(/\.\.\.Array\.from\(\{ length: \d+ \}, \(_, i\) => 'scenes' \+ \(i \+ 4\) \+ '\.js'\),\r?\n\s*'scenes46\.js', 'scenes47\.js', 'scenes48\.js', 'scenes49\.js', 'scenes50\.js', 'scenes51\.js', 'scenes52\.js'\]/,
    `...Array.from({ length: ${maxN - 3} }, (_, i) => 'scenes' + (i + 4) + '.js'),\n  'scenes46.js', 'scenes47.js', 'scenes48.js', 'scenes49.js', 'scenes50.js', 'scenes51.js', 'scenes52.js', 'scenes53.js', ${files.map(f => `'${f.file}'`).join(', ')}]`);
  ck = ck.replace(/\.\.\.Array\.from\(\{ length: \d+ \}, \(_, i\) => 'scenes' \+ \(i \+ 4\) \+ '\.js'\),\r?\n\s*'scenes46\.js', 'scenes47\.js', 'scenes48\.js', 'scenes49\.js', 'scenes50\.js', 'scenes51\.js', 'scenes52\.js'\]/,
    `...Array.from({ length: ${maxN - 3} }, (_, i) => 'scenes' + (i + 4) + '.js'),\n  'scenes46.js', 'scenes47.js', 'scenes48.js', 'scenes49.js', 'scenes50.js', 'scenes51.js', 'scenes52.js', 'scenes53.js', ${files.map(f => `'${f.file}'`).join(', ')}]`);
  // scExtra: فایل‌های صحنه‌ی اضافه (برای بررسی ۵ فریم)
  ck = ck.replace(/'scenes49\.js', 'scenes50\.js', 'scenes51\.js', 'scenes52\.js'\]\.map\(f => \{/, `'scenes49.js', 'scenes50.js', 'scenes51.js', 'scenes52.js', 'scenes53.js', ${files.map(f => `'${f.file}'`).join(', ')}].map(f => {`);
  if (!DRY) fs.writeFileSync(ckPath, ck);

  console.log(`پروژه‌ها: ${IOT_EXTRA.length} → فایل‌های صحنه: ${files.map(f => f.file).join(', ')}`);
  if (DRY) console.log('(dry run — چیزی نوشته نشد)');
}
main();
