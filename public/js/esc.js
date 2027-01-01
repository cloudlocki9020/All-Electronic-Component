// فرار دادن نویسه‌های HTML برای گذاشتن متن کاربر در innerHTML
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// بارگذاری یک‌باره‌ی اسکریپت با کش مشترک: esc.js اول از همه‌ی اسکریپت‌ها بار می‌شود، پس
// parts.js / scenes.js / app.js هر سه می‌توانند از همین استفاده کنند (یک‌جا درست‌شده).
// روی خطا (شبکه یا لغو شدن درخواست در ناوبری سریع) کش پاک می‌شود تا بار بعد دوباره تلاش شود؛
// وگرنه آن اسکریپت تا پایان عمر صفحه هرگز نمی‌آید.
const __scriptCache = {};
function loadScriptOnce(key, src) {
  if (!key || !src) return Promise.resolve(false);
  if (__scriptCache[key]) return __scriptCache[key];
  __scriptCache[key] = new Promise(res => {
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = () => res(true);
    s.onerror = () => { delete __scriptCache[key]; res(false); };
    document.head.appendChild(s);
  });
  return __scriptCache[key];
}
