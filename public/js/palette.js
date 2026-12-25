// جستجوی سریع: Ctrl+K (یا /) یا دکمه‌ی کنار لوگو
const PAL = { items: null };
async function palItems() {
  if (PAL.items) return PAL.items;
  const [ls, ms] = await Promise.all([fetch('/api/lessons').then(r => r.json()).catch(() => []), fetch('/api/scenarios').then(r => r.json()).catch(() => [])]);
  const pages = [['مسیر یادگیری (خانه)', '#/', '🏠'], ['آزمایشگاه', '#/lab', '🧪'], ['آزمون MTCNA', '#/exam', '📝'], ['پیشرفت من', '#/profile', '📈'], ['جدول امتیازات', '#/board', '🏆'], ['سرفصل‌های دوره', '#/about', '📋'], ['درباره‌ی پروژه', '#/project', '🧑‍🍳'], ['گواهی پایان دوره', '#/cert', '🎓'], ['قطعات الکترونیکی', '#/parts', '🔩'], ['خطایابی قطعات', '#/faults', '🧪']];
  const parts = (typeof partsLoad === 'function') ? await partsLoad().catch(() => []) : [];
  const faults = (typeof faultsLoad === 'function') ? await faultsLoad().catch(() => []) : [];
  const items = [...pages.map(([t, href, icon]) => ({ t, sub: 'صفحه', href, icon, x: '' })),
    ...(Array.isArray(ls) ? ls : []).map(l => ({ t: l.title, sub: 'درس · ' + l.level, href: '#/' + l.slug, icon: '📖', x: l.summary })),
    ...(Array.isArray(ms) ? ms : []).map(m => ({ t: m.title, sub: 'ماموریت' + (m.n ? ' · ' + m.n + ' مرحله' : ''), href: '#/lab/' + m.slug, icon: m.icon || '🧪', x: m.story })),
    ...(Array.isArray(parts) ? parts : []).map(p => ({ t: p.fa, sub: 'قطعه · ' + (p.pack || '') + ' · ' + (p.en || ''), href: '#/parts/' + encodeURIComponent(p.en), icon: '🔩', x: [p.en, p.code, p.desc, (p.tags || []).join(' '), (p.alt || []).map(a => a.fa + ' ' + a.en).join(' ')].join(' ') })),
    ...(Array.isArray(faults) ? faults : []).map(f => ({ t: f.fa, sub: 'درس خطایابی', href: '#/faults/' + encodeURIComponent(f.id), icon: f.icon || '🧪', x: [f.en, f.intro, f.tool, (f.steps || []).map(x => x.t + ' ' + x.d).join(' ')].join(' ') }))];
  if (items.length > pages.length) PAL.items = items;      // در حالت آفلاین/خطا ذخیره نمی‌شود تا دوباره تلاش شود
  return items;
}

// جستجوی سراسری: قطعه، درس، ماموریت و صفحه را با هم می‌گردد و هر کدام را با برچسب خودش نشان می‌دهد
const PAL_KIND = it => /^قطعه/.test(it.sub || '') ? 'part' : /خطایابی/.test(it.sub || '') ? 'fault' : /^درس/.test(it.sub || '') ? 'lesson' : /^ماموریت/.test(it.sub || '') ? 'mission' : 'page';
const PAL_LABEL = { part: 'قطعه', fault: 'خطایابی', lesson: 'درس', mission: 'ماموریت', page: 'صفحه' };
// سرخط هر گروه در فهرست نتایج، به ترتیب اولویت
const PAL_GROUP = [['part', 'قطعه‌ها'], ['fault', 'درس‌های خطایابی'], ['lesson', 'درس‌ها'], ['mission', 'ماموریت‌ها'], ['page', 'صفحه‌ها']];
const palGroupOf = it => { const k = PAL_KIND(it); return PAL_GROUP.find(g => g[0] === k) || ['page', 'صفحه‌ها']; };

function openPalette() {
  if (document.querySelector('.pal')) document.querySelector('.pal').remove();
  if (document.querySelector('.pal')) return;
  const prev = document.activeElement;
  let res = [], sel = 0;
  const el = document.createElement('div');
  el.className = 'pal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'جستجوی سریع');
  el.innerHTML = `<div class="pal-box"><input id="pal-q" type="text" placeholder="جستجو در قطعات، درس‌ها، ماموریت‌ها و صفحه‌ها…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="pal-list">
    <ul id="pal-list" role="listbox"></ul><div class="pal-hint"><span id="pal-count"></span> <kbd>↑</kbd><kbd>↓</kbd> انتخاب · <kbd>Enter</kbd> رفتن · <kbd>Esc</kbd> بستن</div></div>`;
  document.body.appendChild(el);
  const q = el.querySelector('#pal-q'), list = el.querySelector('#pal-list');
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey, true); if (prev && prev.focus) prev.focus(); };
  const draw = () => {
    if (!res.length) { list.innerHTML = '<li class="pal-empty">نتیجه‌ای پیدا نشد</li>'; }
    else {
      // گروه‌بندی نتایج: هر گروه یک سرخط دارد و ترتیب گروه‌ها ثابت است
      const groups = new Map();
      res.forEach((r, i) => { const [key, label] = palGroupOf(r); if (!groups.has(key)) groups.set(key, { label, rows: [] }); groups.get(key).rows.push([r, i]); });
      list.innerHTML = PAL_GROUP.filter(g => groups.has(g[0])).map(([key]) => {
        const g = groups.get(key);
        return `<li class="pal-group" role="presentation" data-g="${key}"><span class="pgl">${esc(g.label)}</span><span class="pgc">${g.rows.length}</span></li>` +
          g.rows.map(([r, i]) => `<li id="pal-o${i}" role="option" aria-selected="${i === sel}" class="${i === sel ? 'on' : ''} k-${PAL_KIND(r)}" data-i="${i}"><span class="pi">${esc(r.icon)}</span><span class="ptxt"><b>${esc(r.t)}</b><small>${esc(r.sub)}</small></span><span class="pk">${esc(PAL_LABEL[PAL_KIND(r)] || '')}</span></li>`).join('');
      }).join('');
    }
    q.setAttribute('aria-activedescendant', res.length ? 'pal-o' + sel : '');
    const pc = el.querySelector('#pal-count');
    if (pc) {
      if (!q.value.trim()) pc.textContent = 'همه‌ی بخش‌ها';
      else if (!res.length) pc.textContent = 'بدون نتیجه';
      else {
        const seen = new Map(); res.forEach(r => { const [k, l] = palGroupOf(r); if (!seen.has(k)) seen.set(k, [l, 0]); seen.get(k)[1]++; });
        pc.textContent = res.length + ' نتیجه — ' + PAL_GROUP.filter(g => seen.has(g[0])).map(g => seen.get(g[0])[0] + ': ' + seen.get(g[0])[1]).join(' · ');
      }
    }
    list.querySelectorAll('li[data-i]').forEach(li => { const it = res[+li.dataset.i]; if (it) li.classList.toggle('is-part', /قطعه|خطایابی/.test(it.sub || '')); });
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const go = i => { const r = res[i]; if (!r) return; close(); location.hash = r.href; };
  const run = async () => { const items = await palItems(); res = palFilter(items, q.value, 40); sel = 0; draw(); };
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = res.length ? (sel + 1) % res.length : 0; draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = res.length ? (sel - 1 + res.length) % res.length : 0; draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    else if (e.key === 'Tab') e.preventDefault();          // فوکوس داخل پنجره می‌ماند
  };
  document.addEventListener('keydown', onKey, true);
  q.addEventListener('input', run);
  list.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) go(+li.dataset.i); });   // سرخط‌ها data-i ندارند و کلیک رویشان بی‌اثر است
  el.addEventListener('mousedown', e => { if (e.target === el) close(); });
  q.focus(); run();
}
document.addEventListener('keydown', e => {
  const t = e.target || {}, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openPalette(); }
});
document.getElementById('palbtn').onclick = openPalette;
