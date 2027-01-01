const EXAM_MIN = 15;
async function examPage() {
  const seq = window.__examSeq = (window.__examSeq || 0) + 1;
  const nav = window.__navSeq || 0;   // شمارنده‌ی سراسری ناوبری (app.js)
  let wrong = 0, best = {};
  if (tok()) { const r = await fetch('/api/me', { headers: hdr() }).catch(() => null); if (r && r.ok) { const m = await r.json(); wrong = m.wrongCount || 0; best = Object.fromEntries(TRACKS.filter(t => t.id !== 'core' && m.exam && m.exam[t.id]).map(t => [t.id, m.exam[t.id].best])); } }
  if (seq !== window.__examSeq || (window.__navSeq || 0) !== nav) return;
  app.innerHTML = `<h1>📝 آزمون آکادمی الکترونیک</h1>
  <p>۱۰ سؤال تصادفی از درس‌های رفع عیب و قطعه‌ها در ${EXAM_MIN} دقیقه. نمره‌ی قبولی ۷۰٪ است و در پایان کارنامه‌ی هر مبحث را می‌بینید.</p>
  <div class="cta"><button class="btn" id="go">شروع آزمون</button>${wrong ? `<button class="btn ghost" id="rv">🔁 مرور اشتباه‌ها (${wrong})</button>` : ''}</div>
  ${wrong ? '<p class="muted">مرور اشتباه‌ها فقط سؤال‌هایی را می‌پرسد که قبلاً غلط جواب داده‌اید و روی نمره‌ی آزمون اثر ندارد.</p>' : ''}
  <h2>آزمون هر مسیر یادگیری</h2>
  <p class="muted">هر مسیر آزمون جدا دارد: سؤال‌ها فقط از درس‌ها و قطعه‌های همان مسیر می‌آید و نمره‌اش جداگانه ذخیره می‌شود.</p>
  <div class="labrow" id="ex-tracks">${TRACKS.filter(t => t.id !== 'core').map(t => `<button class="labcta" data-ex="${t.id}"><span>${t.icon}</span><b>${esc(t.t)}</b><em>${best[t.id] != null ? 'بهترین: ' + best[t.id] + '٪' : 'شروع ←'}</em></button>`).join('')}</div>`;
  document.getElementById('go').onclick = () => startExam(false);
  const rv = document.getElementById('rv'); if (rv) rv.onclick = () => startExam(true);
  app.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => startExam(false, b.dataset.ex));
}

async function startExam(review, track) {
  const seq = window.__examSeq = (window.__examSeq || 0) + 1;
  const nav = window.__navSeq || 0;
  const url = review ? '/api/exam/review' : '/api/exam' + (track ? '?track=' + encodeURIComponent(track) : '');
  // خطای شبکه/سرور: پیام روشن با دکمه‌ی تلاش دوباره (قبلاً fetch رد می‌شد و صفحه خالی می‌ماند)
  const r0 = await fetch(url, { headers: hdr() }).catch(() => null);
  // اگر کاربر در این فاصله از صفحه‌ی آزمون رفته، این نتیجه نباید جای صفحه‌ی تازه را بگیرد
  if (seq !== window.__examSeq || (window.__navSeq || 0) !== nav) return;
  if (!r0 || !r0.ok) {
    const msg = r0 ? (r0.status === 429 ? 'تلاش‌های زیاد؛ چند دقیقه بعد دوباره امتحان کنید.' : 'سؤال‌ها بارگذاری نشد؛ اتصال یا سرور را بررسی کنید.') : 'سؤال‌ها بارگذاری نشد؛ اتصال یا سرور را بررسی کنید.';
    app.innerHTML = '<h1>خطا</h1><p>' + esc(msg) + '</p><button class="btn" id="ex-retry">تلاش دوباره</button> <a class="btn ghost" href="#/exam">بازگشت</a>';
    const b = document.getElementById('ex-retry'); if (b) b.onclick = () => startExam(review, track);
    return;
  }
  const qs = await r0.json().catch(() => ({}));
  if (seq !== window.__examSeq) return;
  if (!Array.isArray(qs)) { app.innerHTML = `<h1>خطا</h1><p>${esc(qs.error || 'سؤال‌ها بارگذاری نشد.')}</p><a class="btn" href="#/exam">بازگشت</a>`; return; }
  if (!qs.length) { app.innerHTML = review ? '<h1>🎉 اشتباهی برای مرور ندارید</h1><p>آزمون بدهید تا سؤال‌های غلط اینجا جمع شوند.</p>' : '<h1>سؤالی پیدا نشد</h1><p>برای این آزمون هنوز سؤالی ثبت نشده است.</p><a class="btn" href="#/exam">بازگشت</a>'; return; }
  const ans = {}; let i = 0, left = EXAM_MIN * 60, done = false;
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const draw = () => {
    const q = qs[i];
    app.innerHTML = `<div class="timer" id="t" aria-hidden="true">⏱ ${fmt(left)}</div><div class="qcard"><h2>سؤال ${i + 1} از ${qs.length}</h2>
    <div class="bar"><i style="width:${(i + 1) / qs.length * 100}%"></i></div>
    <p id="ex-q"><b>${esc(q.q)}</b></p><div class="opts" role="group" aria-labelledby="ex-q">${q.options.map((o, k) => `<button class="opt ${ans[q._id] === k ? 'sel' : ''}" data-k="${k}" aria-pressed="${ans[q._id] === k}">${esc(o)}</button>`).join('')}</div>
    <div class="nav"><button class="btn" id="pv" ${i ? '' : 'disabled'}>قبلی</button>
    ${i < qs.length - 1 ? '<button class="btn" id="nx">بعدی</button>' : '<button class="btn" id="fin">پایان و کارنامه</button>'}</div></div>`;
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => { ans[q._id] = +b.dataset.k; draw(); });
    document.getElementById('pv').onclick = () => { i--; draw(); };
    const nx = document.getElementById('nx'); if (nx) nx.onclick = () => { i++; draw(); };
    const fin = document.getElementById('fin'); if (fin) fin.onclick = finish;
  };
  const finish = async () => {
    if (done) return; done = true; stopTimer();
    const r = await fetch('/api/exam/grade', { method: 'POST', headers: hdr(), body: JSON.stringify({ ids: qs.map(q => q._id), answers: ans, review: !!review, track }) }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) {                       // ارسال ناموفق: پاسخ‌ها حفظ می‌شوند و کاربر می‌تواند دوباره بفرستد
      done = false; i = qs.length - 1; draw();
      app.insertAdjacentHTML('afterbegin', `<div class="nudge" role="alert">${esc(d.error || 'ارسال نشد؛ اتصال را بررسی کنید.')} دوباره «پایان و کارنامه» را بزنید.</div>`);
      return;
    }
    report(d);
  };
  // تایمر با رها کردن صفحه هم پاک می‌شود: با نشانی واقعی (/exam) هش خالی است و شرط قبلی تایمر را رها می‌کرد.
  // شنونده‌ها هم هنگام توقف پاک می‌شوند تا تایمر آزمون بعدی را نکشند.
  let tm = 0;
  const stopTimer = () => { clearInterval(tm); window.removeEventListener('hashchange', stopTimer); window.removeEventListener('pagehide', stopTimer); };
  window.addEventListener('hashchange', stopTimer, { once: true });
  window.addEventListener('pagehide', stopTimer, { once: true });
  tm = setInterval(() => {
    if (!document.getElementById('t')) return stopTimer();
    const t = document.getElementById('t'); left--;
    if (t) { t.textContent = '⏱ ' + fmt(left); t.classList.toggle('low', left < 60); }
    if (left <= 0) finish();
  }, 1000);
  draw();
}

function report(d) {
  d = d || {};
  const pct = Number.isFinite(d.pct) ? d.pct : 0;
  const topics = Array.isArray(d.topics) ? d.topics : [];
  const rev = Array.isArray(d.review) ? d.review : [];
  app.innerHTML = `<h1>${d.mode === 'review' ? 'نتیجه‌ی مرور اشتباه‌ها' : d.track !== 'core' ? 'کارنامه‌ی آزمون ' + ((TRACKS.find(t => t.id === d.track) || {}).t || d.track) : 'کارنامه'}</h1><p class="score" role="status" aria-label="امتیاز ${pct} درصد">${pct}٪</p>
  <div class="bubble">🧰 ${d.pass ? 'قبول شدی! آماده‌ی خطایابی روی برد واقعی هستی.' : 'هنوز کمی مانده. مباحث ضعیف را مرور کن و دوباره امتحان بده.'}</div>
  <p>${d.correct || 0} پاسخ درست از ${d.total || 0}${d.saved ? (d.mode === 'review' ? ' · سؤال‌های درست از فهرست مرور حذف شدند' : ' · نتیجه روی حساب شما ذخیره شد') : ' · برای ذخیره‌ی نتیجه <a href="#/login">وارد شوید</a>'}</p>
  <h2>نتیجه‌ی هر مبحث</h2>${topics.map(t => `<div class="trow"><span>${esc(t.topic)}</span><div class="bar" aria-hidden="true"><i style="width:${t.total ? t.ok / t.total * 100 : 0}%"></i></div><span>${t.ok}/${t.total}</span></div>`).join('')}
  <h2>مرور اشتباه‌ها</h2>${rev.filter(r => !r.ok).map(r => `<div class="rev"><b>${esc(r.q)}</b><br>پاسخ شما: ${r.yours === null ? 'بدون پاسخ' : esc(r.options[r.yours])}<br>پاسخ درست: ${esc(r.options[r.answer])}<br><small>${esc(r.why)}</small><br><button class="copy fbq" data-q="${r.id}">گزارش مشکل در این سؤال</button></div>`).join('') || '<p>هیچ اشتباهی نداشتید! 🎉</p>'}
  <button class="btn" id="again">آزمون دوباره</button>`;
  document.getElementById('again').onclick = examPage;
  app.querySelectorAll('.fbq').forEach(b => b.onclick = async () => {
    const t = prompt('مشکل این سؤال چیست؟ (مثلاً پاسخ اشتباه یا مبهم)');
    if (t && t.trim().length >= 3) b.textContent = (await sendFeedback('question', b.dataset.q, t)) === true ? '✓ ثبت شد' : 'ثبت نشد';
  });
}
