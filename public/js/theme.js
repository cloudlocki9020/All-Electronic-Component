// تم روشن/تاریک: وضعیت روی خود دکمه هم اعلام می‌شود (aria-pressed) تا صفحه‌خوان بداند کدام حالت فعال است
const rootEl = document.documentElement, savedTheme = localStorage.getItem('theme');
if (savedTheme) rootEl.dataset.theme = savedTheme;
const themeBtn = document.getElementById('theme');
const isDark = () => (rootEl.dataset.theme ? rootEl.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches);
const syncThemeBtn = () => { if (themeBtn) { themeBtn.setAttribute('aria-pressed', String(isDark())); themeBtn.title = isDark() ? 'تم روشن' : 'تم تاریک'; } };
syncThemeBtn();
if (themeBtn) themeBtn.onclick = () => {
  rootEl.dataset.theme = isDark() ? 'light' : 'dark';
  localStorage.setItem('theme', rootEl.dataset.theme);
  syncThemeBtn();
};
// اگر کاربر تم سیستم را عوض کند و انتخابی ذخیره نکرده باشد، دکمه هم‌زمان می‌شود
try { matchMedia('(prefers-color-scheme:dark)').addEventListener('change', syncThemeBtn); } catch { /* مرورگر قدیمی */ }
