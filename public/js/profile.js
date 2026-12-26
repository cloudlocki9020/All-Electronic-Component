const LEVELS = ['تازه‌کار', 'کارآموز الکترونیک', 'تکنسین', 'تکنسین ارشد', 'استاد رفع عیب'];
const MASCOT = `<svg viewBox="0 0 120 120" width="96" height="96" aria-hidden="true"><rect x="24" y="28" width="72" height="64" rx="12" fill="#4361ee"/><rect x="36" y="42" width="20" height="14" rx="4" fill="#ffd23f"/><rect x="64" y="42" width="20" height="14" rx="4" fill="#ffd23f"/><rect x="40" y="68" width="40" height="8" rx="4" fill="#e8eefc"/>${[36, 52, 68, 84].map(x => `<rect x="${x}" y="20" width="6" height="10" rx="2" fill="#9aa7b2"/>`).join('')}${[36, 52, 68, 84].map(x => `<rect x="${x}" y="90" width="6" height="10" rx="2" fill="#9aa7b2"/>`).join('')}</svg>`;

// پیشرفت کاربر از درس‌های رفع عیب و قطعه‌ها
async function loadProgress() {
  const [fs, ps] = await Promise.all([faultsLoad(), (typeof partsLoad === 'function') ? partsLoad().catch(() => []) : []]);
  let me = null;
  if (tok()) { const r = await fetch('/api/me', { headers: hdr() }).catch(() => null); if (r && r.ok) me = await r.json(); }
  const stars = jget('stars', {});
  const dn = doneFaults().filter(id => fs.some(f => f.id === id));
  const starTotal = Object.keys(stars).reduce((t, k) => t + (stars[k] || 0), 0);
  const exam = (me && me.exam) || {};
  // پیشرفت حساب در سرور ذخیره می‌شود؛ ستاره‌های مرورگر با ستاره‌های حساب یکی می‌شوند تا امتیاز کم نیفتد
  const best = bestExam(exam) || 0;
  const xp = dn.length * 20 + Math.max(starTotal, serverStars(me)) * 15 + Math.round(best / 2);
  return { fs, ps, me, stars, dn, starTotal, exam, xp, best };
}

// بهترین نمره‌ی آزمون: رکورد کلی exam.best و بهترین نمره‌ی هر مسیر (exam.<track>.best)
function bestExam(exam) {
  const vals = [exam && exam.best].concat(Object.values(exam || {}).filter(v => v && typeof v === 'object').map(v => v.best))
    .filter(v => typeof v === 'number');
  return vals.length ? Math.max(...vals) : null;
}

// مجموع ستاره‌هایی که سرور برای این حساب دارد
function serverStars(me) {
  return me && me.stars ? Object.values(me.stars).reduce((t, v) => t + (Number(v) || 0), 0) : 0;
}

async function profilePage() {
  app.innerHTML = skeleton(4);
  const p = await loadProgress();
  const level = Math.min(LEVELS.length, Math.floor(p.xp / 150) + 1);
  const pct = level === LEVELS.length ? 100 : (p.xp % 150) / 150 * 100;
  setTitle('پیشرفت من');
  app.innerHTML = `<h1>📈 پیشرفت من</h1>
  <section class="prof"><div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${pct * 3.393} 339.3" transform="rotate(-90 60 60)"/></svg><b>${level}</b><span>سطح</span></div>
  <div><h2 style="margin:0">${LEVELS[level - 1]}</h2><p class="muted">${p.xp} امتیاز تجربه · ${p.me ? esc(p.me.username) : 'مهمان'}</p>
  ${p.me ? '' : '<a class="btn ghost" href="#/login">وارد شوید تا پیشرفتتان ذخیره شود</a>'}</div></section>
  <div class="kpis"><div><b>${p.dn.length}/${p.fs.length}</b><span>درس رفع عیب تمام‌شده</span></div>
  <div><b>${p.ps.length}</b><span>🔩 قطعه در دسترس</span></div>
  <div><b>${p.best ? p.best + '٪' : '—'}</b><span>بهترین نمره‌ی آزمون</span></div>
  <div><b>${p.exam.attempts || 0}</b><span>دفعات آزمون</span></div>
  <div><b>🔥 ${streakNow()}</b><span>روز پیاپی</span></div></div>
  <h2>درس‌های رفع عیب</h2><div class="chips">${p.fs.map(f => `<a class="pchip ${p.dn.includes(f.id) ? 'ok' : ''}" href="#/faults/${encodeURIComponent(f.id)}">${p.dn.includes(f.id) ? '✓' : '○'} ${esc(f.fa)}</a>`).join('')}</div>
  <p style="margin-top:26px"><a class="btn" href="#/cert">🎓 گواهی پایان دوره</a></p>`;
}

async function certPage() {
  const p = await loadProgress();
  // بهترین نمره‌ی آزمون یا از رکورد کلی (exam.best) یا از بهترین نمره‌ی یکی از مسیرها
  const best = bestExam(p.exam) || 0;
  const reqs = [
    ['وارد حساب کاربری شوید', !!p.me, '', '#/login'],
    ['همه‌ی درس‌های رفع عیب بورد را تمام کنید', p.fs.length > 0 && p.dn.length >= p.fs.length, `${p.dn.length} از ${p.fs.length}`, '#/faults'],
    ['در آزمون حداقل ۷۰٪ بگیرید', best >= 70, bestExam(p.exam) != null ? `بهترین: ${best}٪` : 'هنوز آزمون نداده‌اید', '#/exam']
  ];
  if (!reqs.every(r => r[1])) {
    app.innerHTML = `<h1>🎓 گواهی پایان دوره</h1><p class="lead">برای دریافت گواهی این شرط‌ها لازم است:</p>
    <div class="reqs">${reqs.map(r => `<a class="req ${r[1] ? 'ok' : ''}" href="${r[3]}"><span>${r[1] ? '✓' : '○'}</span><b>${r[0]}</b><em>${r[2]}</em></a>`).join('')}</div>`;
    return;
  }
  const date = new Date().toLocaleDateString('fa-IR');
  app.innerHTML = `<div class="noprint"><h1>🎓 تبریک!</h1><p class="lead">همه‌ی شرط‌ها را کامل کردید. نام روی گواهی را بنویسید و چاپ بگیرید.</p>
  <label>نام روی گواهی <input id="cn" class="search" style="max-width:340px" value="${esc(p.me.username)}"></label></div>
  <div class="cert"><div class="cert-in"><div class="cert-art">${MASCOT}</div><small>آکادمی الکترونیک</small><h1>گواهی پایان دوره</h1><p>این گواهی به</p>
  <div class="cert-name" id="cname">${esc(p.me.username)}</div>
  <p>به‌پاس گذراندن همه‌ی درس‌های رفع عیب بوردهای الکترونیک و کسب نمره‌ی ${best}٪ در آزمون آکادمی اهدا می‌شود.</p>
  <div class="cert-foot"><span>${date}</span><span>آکادمی الکترونیک</span></div>
  <p class="cert-note">این گواهی داخلی آکادمی است و جایگزین گواهی رسمی هیچ شرکتی نیست.</p></div></div>
  <p class="noprint"><button class="btn" id="print">چاپ / ذخیره به‌صورت PDF</button></p>`;
  document.getElementById('cn').oninput = e => (document.getElementById('cname').textContent = e.target.value);
  document.getElementById('print').onclick = () => window.print();
}
