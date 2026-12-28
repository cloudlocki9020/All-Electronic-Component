// تنظیم اندازه‌ی متن — کوچک / متوسط / بزرگ
// انتخاب کاربر در localStorage می‌ماند و با data-textsize روی html اعمال می‌شود.

const TEXT_SIZES = [
  { id: 'sm', t: 'کوچک', icon: '🔹', px: 15, note: 'فشرده‌تر؛ مناسب نمایشگر بزرگ' },
  { id: 'md', t: 'متوسط', icon: '🔸', px: 16, note: 'پیش‌فرض؛ متعادل' },
  { id: 'lg', t: 'بزرگ', icon: '🔶', px: 18, note: 'خوانا‌تر؛ مناسب چشم‌های خسته و موبایل' }
];

// پیش‌فرض روی موبایل و تبلت «متوسطِ درشت‌تر» است تا بدون تنظیم دستی هم خوانا باشد
function isHandheld() {
  try { return window.matchMedia('(max-width: 900px)').matches || window.matchMedia('(pointer: coarse)').matches; } catch { return false; }
}

function textSizeNow() {
  const v = localStorage.getItem('textsize');
  if (TEXT_SIZES.some(s => s.id === v)) return v;
  return 'md';
}

function applyTextSize(id) {
  const s = TEXT_SIZES.find(x => x.id === id) || TEXT_SIZES[1];
  document.documentElement.dataset.textsize = s.id;
  // مقیاس با data-textsize در CSS اعمال می‌شود (نه استایل درون‌خطی)
  document.documentElement.style.fontSize = '';
  localStorage.setItem('textsize', s.id);
}

function openTextSize() {
  if (document.querySelector('.tsize')) return;
  const prev = document.activeElement;
  const el = document.createElement('div');
  el.className = 'tsize';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'اندازه‌ی متن');
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      const f = [...el.querySelectorAll('button')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  };
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };
  const draw = () => {
    const cur = textSizeNow();
    const box = el.querySelector('.tsize-box');
    const html = `<div class="tsize-box" role="document">
      <h2 id="ts-title">🔤 اندازه‌ی متن</h2>
      <p class="muted">اندازه‌ی نوشته‌های سایت را برای خودت تنظیم کن. انتخاب روی همین دستگاه ذخیره می‌شود.${isHandheld() ? ' روی موبایل و تبلت، اندازه‌ی پیش‌فرض کمی بزرگ‌تر تنظیم شده است.' : ''}</p>
      <div class="tsize-opts" role="radiogroup" aria-labelledby="ts-title">
        ${TEXT_SIZES.map(s => `<button class="tsize-opt ${s.id === cur ? 'on' : ''}" role="radio" aria-checked="${s.id === cur}" data-sz="${s.id}">
          <span class="tsize-ico">${s.icon}</span>
          <span class="tsize-txt"><b style="font-size:${s.px}px">${esc(s.t)}</b><small>${esc(s.note)}</small></span>
          <span class="tsize-aa" style="font-size:${s.px}px">آ</span></button>`).join('')}
      </div>
      <div class="tsize-foot"><button class="btn ghost" id="tsclose">بستن</button></div>
      <p class="tsize-preview" style="font-size:${(TEXT_SIZES.find(s => s.id === cur) || TEXT_SIZES[1]).px}px">نمونه: مقاومت ۱۰ کیلواهم، خازن ۱۰۰ میکروفاراد و آی‌سی AMS1117 روی برد.</p>
    </div>`;
    const paint = (markup) => {
      if (box) { box.innerHTML = markup; } else { el.innerHTML = '<div class="tsize-box">' + markup + '</div>'; }
      el.querySelectorAll('[data-sz]').forEach(b => b.onclick = () => { applyTextSize(b.dataset.sz); draw(); });
      el.querySelector('#tsclose').onclick = close;
      const on = el.querySelector('.tsize-opt.on'); if (on) on.focus();
    };
    paint(html);
  };
  el.addEventListener('mousedown', e => { if (e.target === el) close(); });
  document.body.appendChild(el);
  document.addEventListener('keydown', onKey);
  draw();
  const on = el.querySelector('.tsize-opt.on'); if (on) on.focus();
}

// اعمال انتخاب ذخیره‌شده در اولین فرصت
applyTextSize(textSizeNow());
const tsBtn = document.getElementById('textsize');
if (tsBtn) {
  // وضعیت «باز بودن» پنل برای صفحه‌خوان‌ها
  tsBtn.setAttribute('aria-expanded', 'false');
  tsBtn.setAttribute('aria-haspopup', 'dialog');
  const origOpen = openTextSize;
  tsBtn.onclick = () => { tsBtn.setAttribute('aria-expanded', 'true'); origOpen(); };
  // بستن پنل (Escape، کلیک بیرون، دکمه‌ی بستن) وضعیت را برمی‌گرداند
  new MutationObserver(() => {
    if (!document.querySelector('.tsize')) tsBtn.setAttribute('aria-expanded', 'false');
  }).observe(document.body, { childList: true });
}
