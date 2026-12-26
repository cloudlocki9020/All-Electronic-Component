if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
let installEvt = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); installEvt = e;
  const b = document.createElement('button');
  b.className = 'themebtn'; b.title = 'نصب برنامه'; b.setAttribute('aria-label', 'نصب برنامه روی دستگاه'); b.innerHTML = icon('install');
  b.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; b.remove(); installEvt = null; };
  document.querySelector('.foot-btns').prepend(b);
});

// وضعیت اتصال: وقتی اینترنت قطع است یک نوار باریک بالای صفحه نشان می‌دهد که درس‌های کش‌شده باز می‌مانند
(function () {
  const bar = () => document.getElementById('offlinebar') || (() => {
    const b = document.createElement('div');
    b.id = 'offlinebar'; b.className = 'offlinebar'; b.setAttribute('role', 'status');
    b.textContent = '📴 اینترنت قطع است — درس‌ها و قطعه‌های بازدیدشده از حافظه‌ی دستگاه می‌آیند.';
    document.body.appendChild(b); return b;
  })();
  const sync = () => { const b = document.querySelector('.offlinebar'); if (navigator.onLine) { if (b) b.remove(); } else { bar(); } };
  addEventListener('online', sync); addEventListener('offline', sync);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
})();
