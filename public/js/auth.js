const tok = () => localStorage.getItem('token');

const hdr = () => ({ 'Content-Type': 'application/json', ...(tok() ? { Authorization: 'Bearer ' + tok() } : {}) });



// خواندن امن از localStorage: داده‌ی خراب نباید کل برنامه را از کار بیندازد

const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };

const getDone = () => jget('done', []);
const getFaultDone = () => jget('faultDone', []);


const tehranDay = (ms = Date.now()) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Asia/Tehran' });

function streakNow() {

  const a = jget('streak', {});

  return a.last === tehranDay() || a.last === tehranDay(Date.now() - 864e5) ? (a.streak || 0) : 0;

}

async function pushScore(slug, n, extra) {

  if (!tok()) return;
  try {
    await fetch('/api/score', { method: 'POST', headers: hdr(), body: JSON.stringify({ slug, stars: n, ...(extra || {}) }) });
  } catch { /* بی‌صدا: امتیاز محلی می‌ماند و دفعه‌ی بعد دوباره فرستاده می‌شود */ }

}

async function refreshMe() {

  const el = document.getElementById('me');
  const adm = document.getElementById('adm');
  const setMe = t => { if (el) el.textContent = t; };

  if (!tok()) return setMe('ورود / ثبت‌نام');

  const r = await fetch('/api/me', { headers: hdr() }).catch(() => null);

  if (r && r.status === 401) localStorage.removeItem('token');     // فقط توکن نامعتبر یا منقضی؛ خطای موقت سرور کاربر را بیرون نمی‌اندازد

  if (!r || !r.ok) return setMe(r && r.status === 401 ? 'ورود / ثبت‌نام' : '👤 حساب من');

  const u = await r.json().catch(() => null);
  if (!u || !u.username) return setMe('👤 حساب من');

  setMe('👤 ' + u.username);

  if (adm) adm.hidden = !u.isAdmin;

  // پیشرفت متعلق به حساب است: داده‌ی مانده از حساب دیگر (مثلاً کامپیوتر مشترک کلاس) با این حساب ادغام نمی‌شود

  const owner = localStorage.getItem('owner');

  if (owner && owner !== u.username) ['stars', 'done', 'faultDone', 'streak', 'labs'].forEach(k => localStorage.removeItem(k));

  localStorage.setItem('owner', u.username);

  // ادغام امتیاز مرورگر و سرور (بیشترینِ هر ماموریت)؛ پیشرفت مهمانِ قبل از ثبت‌نام هم اینجا به حساب می‌رسد

  const loc = jget('stars', {});

  for (const [k, v] of Object.entries(u.stars || {})) loc[k] = Math.max(loc[k] || 0, v);

  localStorage.setItem('stars', JSON.stringify(loc));

  for (const [k, v] of Object.entries(loc)) if (v > ((u.stars || {})[k] || 0)) await pushScore(k, v);   // «|| 0»: ماموریتی که سرور هنوز ندارد هم باید فرستاده شود (v > undefined همیشه false است)

  // درس‌های تأییدشده‌ی سرور با درس‌های محلی ادغام می‌شوند؛ ولی فقط تأییدشده‌ها برای گواهی شمرده می‌شوند (ادعای مرورگر به سرور فرستاده نمی‌شود)

  localStorage.setItem('done', JSON.stringify([...new Set([...getDone(), ...(u.done || [])])]));
  localStorage.setItem('faultDone', JSON.stringify([...new Set([...getFaultDone(), ...(u.done || [])])]));

  localStorage.setItem('streak', JSON.stringify(u.activity || {}));

}



function loginPage() {

  if (tok()) {

    app.innerHTML = `<h1>حساب شما</h1><p>امتیازهای شما خودکار ذخیره می‌شود.</p><button class="btn" id="out">خروج</button>`;

    return (document.getElementById('out').onclick = () => {

      ['token', 'stars', 'done', 'faultDone', 'streak', 'labs', 'owner'].forEach(k => localStorage.removeItem(k));   // پیشرفت در حساب می‌ماند و با ورود بعدی برمی‌گردد

      refreshMe(); location.hash = '#/';

    });

  }

  app.innerHTML = `<h1>ورود / ثبت‌نام</h1><div class="authbox">

    <label>نام کاربری<input id="u" autocomplete="username"></label>

    <label>رمز عبور<input id="p" type="password" autocomplete="current-password" placeholder="حداقل ۸ نویسه برای ثبت‌نام"></label>

    <div class="err" id="err" role="alert"></div>

    <div class="row"><button class="btn" id="in">ورود</button><button class="btn" id="reg">ثبت‌نام</button></div></div>`;

  const go = path => async () => {

    const btns = [...app.querySelectorAll('.authbox .btn')], err = document.getElementById('err');
    const uEl = document.getElementById('u'), pEl = document.getElementById('p');
    const say = t => { if (err) err.textContent = t; };
    if (!uEl || !pEl) return;
    // اعتبارسنجی ساده در خود مرورگر: پیام روشن‌تر و درخواست بی‌فایده به سرور نمی‌رود
    if (!uEl.value.trim()) return say('نام کاربری را وارد کنید.');
    if (!pEl.value) return say('رمز عبور را وارد کنید.');

    btns.forEach(b => (b.disabled = true));

    try {

      const r = await fetch(path, { method: 'POST', headers: hdr(), body: JSON.stringify({ username: uEl.value, password: pEl.value }) });

      const d = await r.json().catch(() => ({}));

      if (!r.ok) { say(d.error || 'خطا؛ دوباره تلاش کنید.'); return; }

      if (!d.token) { say('پاسخ سرور نامعتبر بود؛ دوباره تلاش کنید.'); return; }

      localStorage.setItem('token', d.token); await refreshMe(); location.hash = '#/board';

      return;   // موفق: دکمه‌ها غیرفعال می‌مانند تا صفحه عوض شود

    } catch { say('اتصال به سرور برقرار نشد.'); }

    btns.forEach(b => (b.disabled = false));

  };

  document.getElementById('in').onclick = go('/api/login');

  document.getElementById('reg').onclick = go('/api/register');

  const ent = (id) => { const n = document.getElementById(id); if (n) n.onkeydown = e => { if (e.key === 'Enter') go('/api/login')(); }; };
  ent('u'); ent('p');

}



async function board() {
  const seq = window.__boardSeq = (window.__boardSeq || 0) + 1;
  const j = u => fetch(u).then(r => (r.ok ? r.json() : [])).catch(() => []);
  const [rows, fs] = await Promise.all([j('/api/leaderboard'), j('/api/faults')]);
  // کاربر در این فاصله به صفحه‌ی دیگری رفته است
  if (seq !== window.__boardSeq) return;
  const dn = doneFaults(), list = Array.isArray(fs) ? fs : [];
  setTitle('جدول امتیازات');
  app.innerHTML = `<h1>🏆 جدول امتیازات</h1>` + (Array.isArray(rows) && rows.length
    ? `<ol class="board">${rows.map((r, i) => `<li><span>${['🥇', '🥈', '🥉'][i] || `<i class="bnum">${i + 1}</i>`} ${esc(r.username)}</span><span>${r.total} ⭐ · ${r.missions} درس</span></li>`).join('')}</ol>`
    : '<p>هنوز کسی امتیاز نگرفته. اولین نفر شما باشید!</p>')
    + `<section class="prof" style="margin-top:20px"><div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${(list.length ? dn.length / list.length : 0) * 339.3} 339.3" transform="rotate(-90 60 60)"/></svg><b>${dn.length}</b><span>درس</span></div>
    <div><h2 style="margin:0">🧰 درس‌های رفع عیب که تمام کرده‌ای</h2><p class="muted">${dn.length} از ${list.length} درس</p></div></section>`
    + (tok() ? '' : '<p><a href="#/login">وارد شوید</a> تا امتیازتان ثبت شود.</p>');
}
refreshMe();

