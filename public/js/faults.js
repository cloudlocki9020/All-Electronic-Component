// بخش «خطایابی قطعات الکترونیک» — درس‌های گام‌به‌گام با صحنه‌ی متحرک SVG
// داده از /api/faults می‌آید (content/parts/faults.js)

const FLT = { list: null, loading: null };

async function faultsLoad() {
  if (FLT.list) return FLT.list;
  if (!FLT.loading) {
    FLT.loading = fetch('/api/faults').then(r => r.ok ? r.json() : []).then(a => {
      FLT.list = Array.isArray(a) ? a : [];
      return FLT.list;
    }).catch(() => { FLT.loading = null; return []; });
  }
  return FLT.loading;
}

// ---------- صحنه‌های متحرک خطایابی ----------
// هر صحنه یک SVG است که با کلاس‌های CSS (fm-*) انیمیشن می‌گیرد.
const FLT_SCENES = {
  // اتصال‌کوتاه: مولتی‌متر بوق می‌زند و جرقه می‌پرد
  short: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <rect class="fm-brd" x="14" y="118" width="292" height="60" rx="10" fill="#1f2a3a" stroke="#0e1424" stroke-width="3"/>
    <path class="fm-trace" d="M40 148 H120 Q140 148 150 130 T200 112 H280" fill="none" stroke="#d98c3a" stroke-width="5" stroke-linecap="round"/>
    <circle class="fm-dot a" cx="70" cy="148" r="6" fill="#ffd23f"/>
    <circle class="fm-dot b" cx="250" cy="112" r="6" fill="#ffd23f"/>
    <rect x="150" y="96" width="44" height="26" rx="5" fill="#3a4254" stroke="#0e1424" stroke-width="2.5"/>
    <text x="172" y="114" text-anchor="middle" font-size="10" fill="#e8eefc">C12</text>
    <g class="fm-spark"><path d="M150 96 l10 -18 l4 12 l12 -16 l2 14 l12 -8" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/></g>
    <g class="fm-meter"><rect x="110" y="16" width="100" height="52" rx="8" fill="#e8eefc" stroke="#1d2331" stroke-width="3"/>
      <rect x="122" y="26" width="76" height="26" rx="4" fill="#9fe3c4"/>
      <text x="160" y="44" text-anchor="middle" font-size="14" font-weight="800" fill="#0d3b2e">0.02 Ω</text>
      <text class="fm-beep" x="160" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#c0392b">BEEP!</text></g>
    <path class="fm-probe" d="M110 44 H70" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
    <path class="fm-probe2" d="M210 44 H250" stroke="#1d2331" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  // فیوز: المان سوخته و مسیر باز
  fuse: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <path d="M20 110 H90" stroke="#d98c3a" stroke-width="6" stroke-linecap="round"/>
    <path d="M230 110 H300" stroke="#d98c3a" stroke-width="6" stroke-linecap="round"/>
    <rect x="90" y="88" width="140" height="44" rx="8" fill="#e9eef8" stroke="#9aa7b2" stroke-width="3"/>
    <path class="fm-wire" d="M104 110 H140" stroke="#9aa7b2" stroke-width="4"/>
    <path class="fm-wire2" d="M180 110 H216" stroke="#9aa7b2" stroke-width="4"/>
    <path class="fm-gap" d="M140 110 q14 -14 20 0 t20 0" fill="none" stroke="#c0392b" stroke-width="3"/>
    <circle class="fm-pulse" cx="160" cy="110" r="10" fill="none" stroke="#ffd23f" stroke-width="3"/>
    <text x="160" y="164" text-anchor="middle" font-size="12" font-weight="700" fill="#8b93a3">F1 · 2A · باز</text>
  </svg>`,

  // دیود: افت ولتاژ در دو جهت
  diode: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <path d="M30 110 H110" stroke="#9aa7b2" stroke-width="6" stroke-linecap="round"/>
    <path d="M210 110 H290" stroke="#9aa7b2" stroke-width="6" stroke-linecap="round"/>
    <path d="M110 76 L170 110 L110 144 Z" fill="#3d4a63"/>
    <path d="M170 76 V144" stroke="#3d4a63" stroke-width="7"/>
    <rect x="166" y="72" width="8" height="76" rx="3" fill="#ffd23f" class="fm-band"/>
    <g class="fm-flow"><circle r="5" fill="#ffd23f" cx="40" cy="110"/><circle r="5" fill="#ffd23f" cx="70" cy="110"/><circle r="5" fill="#ffd23f" cx="100" cy="110"/></g>
    <rect x="112" y="20" width="96" height="40" rx="8" fill="#e8eefc" stroke="#1d2331" stroke-width="3"/>
    <text class="fm-read" x="160" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#0d3b2e">0.62 V</text>
    <text x="160" y="176" text-anchor="middle" font-size="11" fill="#8b93a3">قرمز → آند · مشکی → کاتد</text>
  </svg>`,

  // خازن: شارژ و تخلیه
  cap: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <path d="M30 120 H120" stroke="#9aa7b2" stroke-width="6" stroke-linecap="round"/>
    <path d="M200 120 H290" stroke="#9aa7b2" stroke-width="6" stroke-linecap="round"/>
    <rect x="120" y="74" width="20" height="92" rx="4" fill="#8b93a3"/>
    <rect x="180" y="74" width="20" height="92" rx="4" fill="#8b93a3"/>
    <g class="fm-charge"><circle cx="150" cy="120" r="5" fill="#ffd23f"/><circle cx="164" cy="120" r="5" fill="#ffd23f"/><circle cx="136" cy="120" r="5" fill="#ffd23f"/></g>
    <rect class="fm-bulge" x="118" y="70" width="84" height="100" rx="10" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 5"/>
    <text x="160" y="42" text-anchor="middle" font-size="13" font-weight="800" fill="#c0392b">تورم؟ ✗</text>
    <text x="160" y="190" text-anchor="middle" font-size="11" fill="#8b93a3">خازن الکترولیتی — قطب‌دار</text>
  </svg>`,

  // ماسفت: گیت روشن/خاموش
  sw: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <rect x="120" y="60" width="80" height="80" rx="8" fill="#3a4254" stroke="#0e1424" stroke-width="3"/>
    <text x="160" y="106" text-anchor="middle" font-size="12" fill="#e8eefc">Q1</text>
    <path d="M60 130 H120" stroke="#9aa7b2" stroke-width="5" stroke-linecap="round"/>
    <text x="48" y="150" font-size="11" fill="#8b93a3">G</text>
    <path d="M160 140 V176" stroke="#9aa7b2" stroke-width="5" stroke-linecap="round"/>
    <text x="170" y="184" font-size="11" fill="#8b93a3">S</text>
    <path d="M200 100 H260" stroke="#9aa7b2" stroke-width="5" stroke-linecap="round"/>
    <text x="266" y="104" font-size="11" fill="#8b93a3">D</text>
    <circle class="fm-gate" cx="60" cy="130" r="8" fill="#4361ee"/>
    <g class="fm-on"><circle class="fm-e1" cx="90" cy="130" r="5" fill="#ffd23f"/><circle class="fm-e2" cx="160" cy="160" r="5" fill="#ffd23f"/><circle class="fm-e3" cx="230" cy="100" r="5" fill="#ffd23f"/></g>
    <text class="fm-vgs" x="160" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#4361ee">VGS = 4.5V → روشن</text>
  </svg>`,

  // رگولاتور: IN → OUT
  reg: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <rect x="100" y="66" width="120" height="70" rx="8" fill="#3a4254" stroke="#0e1424" stroke-width="3"/>
    <text x="160" y="106" text-anchor="middle" font-size="12" fill="#e8eefc">AMS1117</text>
    <path d="M40 100 H100" stroke="#d98c3a" stroke-width="6" stroke-linecap="round"/>
    <path d="M220 100 H290" stroke="#d98c3a" stroke-width="6" stroke-linecap="round"/>
    <text x="56" y="86" font-size="11" font-weight="800" fill="#8b93a3">IN 12V</text>
    <text class="fm-outv" x="244" y="86" text-anchor="middle" font-size="11" font-weight="800" fill="#2e8b57">OUT 3.3V</text>
    <g class="fm-heat"><path d="M160 66 q-8 -14 0 -26 q8 -12 0 -22" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/><path d="M186 66 q-8 -14 0 -26 q8 -12 0 -22" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></g>
    <circle class="fm-load" cx="290" cy="100" r="7" fill="#ffd23f"/>
    <text x="160" y="176" text-anchor="middle" font-size="11" fill="#8b93a3">اختلاف ولتاژ × جریان = گرما</text>
  </svg>`,

  // آی‌سی: تغذیه و کلاک
  chip: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <rect x="96" y="56" width="128" height="88" rx="8" fill="#232b3d" stroke="#0e1424" stroke-width="3"/>
    <circle cx="112" cy="70" r="5" fill="#ffd23f"/>
    <g stroke="#9aa7b2" stroke-width="4" stroke-linecap="round">${[110, 132, 154, 176, 198].map(x => `<path d="M${x} 56 V38"/><path d="M${x} 144 V162"/>`).join('')}</g>
    <text x="160" y="104" text-anchor="middle" font-size="12" fill="#e8eefc">U1 · MCU</text>
    <rect class="fm-rail" x="96" y="30" width="128" height="8" rx="4" fill="#2e8b57"/>
    <text x="60" y="40" font-size="11" font-weight="800" fill="#2e8b57">3.3V</text>
    <path class="fm-clk" d="M160 176 q10 -12 20 0 t20 0 t20 0" fill="none" stroke="#4361ee" stroke-width="3"/>
    <text x="44" y="180" font-size="11" fill="#4361ee">CLK</text>
    <circle class="fm-ok" cx="210" cy="86" r="9" fill="#2e8b57"/>
    <path class="fm-tick" d="M204 86 l5 6 l9 -12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  // مسیر شکسته: وایر
  trace: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <rect x="14" y="70" width="292" height="70" rx="10" fill="#1f2a3a" stroke="#0e1424" stroke-width="3"/>
    <path class="fm-brk" d="M40 105 H130" stroke="#d98c3a" stroke-width="6" stroke-linecap="round"/>
    <path class="fm-brk2" d="M180 105 H280" stroke="#d98c3a" stroke-width="6" stroke-linecap="round"/>
    <path class="fm-crack" d="M150 96 l8 12 l-10 10 l9 10" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="40" cy="105" r="7" fill="#ffd23f"/>
    <circle cx="280" cy="105" r="7" fill="#ffd23f"/>
    <path class="fm-wire-j" d="M40 105 Q160 30 280 105" fill="none" stroke="#2e8b57" stroke-width="4" stroke-dasharray="8 6"/>
    <text class="fm-lbl" x="160" y="30" text-anchor="middle" font-size="12" font-weight="800" fill="#2e8b57">وایر ✔</text>
  </svg>`,

  // لحیم سرد: هویه و لحیم
  solder: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <rect x="20" y="110" width="280" height="60" rx="10" fill="#1f2a3a" stroke="#0e1424" stroke-width="3"/>
    <rect x="140" y="86" width="40" height="30" rx="4" fill="#5f6b7d"/>
    <path d="M160 86 V60" stroke="#9aa7b2" stroke-width="5" stroke-linecap="round"/>
    <path class="fm-solderblob" d="M138 116 q22 -18 44 0 q-4 14 -22 14 q-18 0 -22 -14 z" fill="#c9d2e0" stroke="#8b93a3" stroke-width="2"/>
    <g class="fm-iron"><rect x="40" y="40" width="90" height="18" rx="9" fill="#3a4254"/><path d="M130 44 l30 14 l-30 14 z" fill="#c0392b"/><rect x="20" y="42" width="26" height="14" rx="7" fill="#1d2331"/></g>
    <g class="fm-smoke"><circle cx="170" cy="52" r="6" fill="#c9d2e0" opacity=".55"/><circle cx="182" cy="40" r="8" fill="#c9d2e0" opacity=".4"/><circle cx="160" cy="34" r="5" fill="#c9d2e0" opacity=".35"/></g>
    <text x="160" y="188" text-anchor="middle" font-size="11" fill="#8b93a3">هویه ۳۰۰ تا ۳۵۰ درجه · ۲ تا ۳ ثانیه</text>
  </svg>`,

  // آداپتور: بی‌بار و زیر بار
  supply: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    <rect x="110" y="60" width="100" height="60" rx="10" fill="#3a4254" stroke="#0e1424" stroke-width="3"/>
    <text x="160" y="96" text-anchor="middle" font-size="12" fill="#e8eefc">12V 2A</text>
    <path d="M210 90 H260" stroke="#9aa7b2" stroke-width="5" stroke-linecap="round"/>
    <circle class="fm-lamp" cx="270" cy="90" r="12" fill="#ffd23f" stroke="#a4862a" stroke-width="3"/>
    <g class="fm-rays" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"><path d="M270 68 v-10"/><path d="M292 90 h10"/><path d="M284 76 l8 -8"/></g>
    <rect x="96" y="16" width="128" height="34" rx="8" fill="#e8eefc" stroke="#1d2331" stroke-width="3"/>
    <text class="fm-vload" x="160" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#0d3b2e">11.9 V</text>
    <text x="160" y="168" text-anchor="middle" font-size="11" fill="#8b93a3">ولتاژ زیر بار را بسنج</text>
  </svg>`,

  // ترتیب خطایابی: مراحل
  order: () => `<svg viewBox="0 0 320 200" class="fltscene" aria-hidden="true">
    ${[['ظاهر', 26], ['ورودی', 84], ['تغذیه', 142], ['سیگنال', 200], ['قطعه', 258]].map(([t, x], i) =>
      `<g class="fm-step s${i}"><circle cx="${x + 22}" cy="96" r="20" fill="${i === 4 ? '#c0392b' : '#4361ee'}"/><text x="${x + 22}" y="101" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${i + 1}</text><text x="${x + 22}" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="#e8eefc">${t}</text></g>`).join('')}
    <path class="fm-arrow" d="M50 96 H300" stroke="#8b93a3" stroke-width="2" stroke-dasharray="6 8" fill="none"/>
  </svg>`
};

const fltScene = kind => (FLT_SCENES[kind] || FLT_SCENES.short)();

// ---------- صفحه‌ی فهرست درس‌های خطایابی ----------
async function faultsPage() {
  app.innerHTML = skeleton(6);
  const list = await faultsLoad();
  if (!list.length) return (app.innerHTML = '<h1>🧪 خطایابی قطعات</h1><div class="empty">درس‌های خطایابی بارگذاری نشد.</div>');
  document.title = 'خطایابی قطعات الکترونیک · آکادمی میکروتیک';
  app.innerHTML = `<h1>🧪 خطایابی قطعات الکترونیک</h1>
  <p class="lead">${list.length} درس با انیمیشن: چطور با مولتی‌متر و نگاه درست، قطعه‌ی خراب را پیدا کنی. هر درس گام‌به‌گام، با صحنه‌ی متحرک و آزمون کوچک.</p>
  <div class="flgrid">${list.map(f => `<a class="flcard" href="#/faults/${encodeURIComponent(f.id)}">
    <span class="flart">${fltScene(f.meter)}</span>
    <span class="flbody"><b>${f.icon} ${esc(f.fa)}</b><small dir="ltr">${esc(f.en)}</small>
    <em>${f.steps.length} گام · ${f.quiz.length} سؤال</em>
    <span class="fltool">${esc(f.tool)}</span></span></a>`).join('')}</div>`;
}

// ---------- صفحه‌ی یک درس خطایابی ----------
async function faultPage(id) {
  app.innerHTML = skeleton(4);
  const list = await faultsLoad();
  const f = list.find(x => x.id === id);
  if (!f) { app.innerHTML = '<h1>🧪 خطایابی</h1><div class="empty">این درس پیدا نشد. <a href="#/faults">فهرست درس‌ها</a></div>'; return; }
  document.title = f.fa + ' · خطایابی قطعات';
  app.innerHTML = `<p class="muted"><a href="#/faults">‹ همه‌ی درس‌های خطایابی</a></p>
  <div class="phero flhero"><div class="pbig">${f.icon}</div><div><h1>${esc(f.fa)}</h1><p class="lead" dir="ltr">${esc(f.en)}</p><p>${esc(f.intro)}</p><p class="muted">🧰 ابزار: ${esc(f.tool)}</p></div></div>
  <div id="flteach"></div>
  <div id="flquiz"></div>`;
  fltTeach(f);
  document.getElementById('flquiz').innerHTML = '';
  const qb = document.createElement('section');
  qb.className = 'pbox';
  qb.innerHTML = '<button class="btn" id="flqstart">🎓 شروع آزمون خطایابی</button><div id="flqbox"></div>';
  document.getElementById('flquiz').appendChild(qb);
  qb.querySelector('#flqstart').onclick = () => { qb.querySelector('#flqstart').remove(); fltQuiz(f, qb.querySelector('#flqbox')); };
}

// ---------- آموزش گام‌به‌گام با صحنه‌ی متحرک ----------
function fltTeach(f) {
  let i = 0;
  const host = document.getElementById('flteach');
  const box = document.createElement('section');
  box.className = 'pteach flteach';
  box.innerHTML = `<div class="pteach-head"><span class="ptstep" id="flstep"></span><h2 id="fltitle"></h2></div>
    <div class="pteach-body"><div class="ptscene" id="flscene">${fltScene(f.meter)}</div><div class="pttext" id="fltext"></div></div>
    <div class="ptnav"><button class="copy" id="flprev">→ قبلی</button><button class="btn" id="flnext">بعدی ←</button><span class="muted" id="fldots"></span></div>`;
  host.appendChild(box);
  const draw = () => {
    const st = f.steps[i];
    box.querySelector('#fltitle').textContent = st.t;
    box.querySelector('#fltext').innerHTML = esc(st.d);
    box.querySelector('#flstep').textContent = `گام ${i + 1} از ${f.steps.length}`;
    box.querySelector('#fldots').textContent = '●'.repeat(i + 1) + '○'.repeat(f.steps.length - i - 1);
    const sc = box.querySelector('#flscene');
    sc.className = 'ptscene flscene act' + i;
    sc.classList.remove('pulse'); void sc.offsetWidth; sc.classList.add('pulse');
    box.querySelector('#flprev').disabled = i === 0;
    box.querySelector('#flnext').textContent = i === f.steps.length - 1 ? '✓ تمام' : 'بعدی ←';
  };
  box.querySelector('#flnext').onclick = () => { if (i < f.steps.length - 1) { i++; draw(); } else { i = 0; draw(); } };
  box.querySelector('#flprev').onclick = () => { if (i > 0) { i--; draw(); } };
  draw();
}

// ---------- آزمون کوچک ----------
function fltQuiz(f, box) {
  const qs = f.quiz;
  let i = 0, score = 0, answered = false;
  const draw = () => {
    if (i >= qs.length) {
      box.innerHTML = `<section class="pbox quizdone"><h2>🎉 ${score} از ${qs.length} درست!</h2><p>${score === qs.length ? 'عالی! خطایابی این قطعه را کامل بلدی.' : 'یک بار دیگر درس را ببین و دوباره امتحان کن.'}</p><button class="btn" id="flqagain">🔄 دوباره</button></section>`;
      box.querySelector('#flqagain').onclick = () => { i = 0; score = 0; answered = false; draw(); };
      return;
    }
    const Q = qs[i];
    box.innerHTML = `<section class="pbox pquiz"><h2>🎓 آزمون خطایابی (${i + 1}/${qs.length})</h2><p class="qtext">${esc(Q.q)}</p>
      <div class="qopts">${Q.o.map((o, k) => `<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>
      <p class="qwhy" id="flqwhy"></p></section>`;
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (answered) return; answered = true;
      const ok = +b.dataset.k === Q.r;
      if (ok) score++;
      box.querySelectorAll('.opt').forEach(x => { if (+x.dataset.k === Q.r) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); x.disabled = true; });
      box.querySelector('#flqwhy').innerHTML = ok ? '✅ درست!' : '❌ جواب درست مشخص شد.';
      setTimeout(() => { i++; answered = false; draw(); }, 900);
    });
  };
  draw();
}
