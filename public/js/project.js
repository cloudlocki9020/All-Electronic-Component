// صفحه‌ی «درباره‌ی پروژه» — آکادمی الکترونیک و رفع عیب بورد
async function projectPage() {
  const [fs, ps, cnt] = await Promise.all([
    faultsLoad(),
    (typeof partsLoad === 'function') ? partsLoad().catch(() => []) : [],
    fetch('/api/counts').then(r => r.json()).catch(() => ({}))
  ]);
  const dn = doneFaults();
  const nF = (cnt && cnt.faults) || fs.length, nP = (cnt && cnt.parts) || ps.length;
  const pct = nF ? Math.min(100, Math.round(dn.length / nF * 100)) : 0;
  setTitle('درباره‌ی پروژه');
  app.innerHTML = `<h1>⚡ درباره‌ی این پروژه</h1>
  <p class="lead">آکادمی الکترونیک: یک خانه برای یادگیری قطعه‌ها و رفع عیب بوردهای الکترونیک، با درس‌های کارتونی و صحنه‌ی متحرک، فهرست قطعه‌های واقعی با پایه‌ها و جایگزین‌ها، و آزمون پایانی.</p>

  <section class="prof">
    <div class="ring"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" cx="60" cy="60" r="54" stroke-dasharray="${pct * 3.393} 339.3" transform="rotate(-90 60 60)"/></svg><b>${pct}٪</b></div>
    <div><h2 style="margin:0">📊 این آکادمی چه دارد</h2>
      <p class="muted">${nF} درس رفع عیب بورد · ${nP} قطعه‌ی الکترونیکی · ${TRACKS.length} مسیر یادگیری · آزمون پایانی</p>
      <p class="muted">تو ${dn.length} درس را تمام کرده‌ای. بقیه‌اش هم منتظر است، عجله‌ای نیست.</p></div>
  </section>

  <section class="syl"><h2>🎪 چه چیزهایی داخلش است؟</h2>
    <div class="syl-row"><span class="stdot ok"></span><div><b>🧰 رفع عیب بورد — «از نشانی تا قطعه‌ی خراب»</b><br><small class="muted">هر درس یک صحنه‌ی متحرک دارد (مولتی‌متر، رگولاتور، کریستال، بوت‌لوپ)، بعد گام‌های خطایابی با ابزار لازم می‌آید و آخرش یک آزمون کوچک.</small></div></div>
    <div class="syl-row"><span class="stdot ok"></span><div><b>🔩 قطعات الکترونیکی — «کاتالوگ زنده»</b><br><small class="muted">نام فارسی و لاتین، پکیج، پایه‌ها، مشخصات، جایگزین‌ها، پرسش‌های رایج و آموزش متحرک هر قطعه؛ به‌علاوه‌ی دکمه‌ی «رفع عیب برد» که مستقیم به درس مربوط می‌رود.</small></div></div>
    <div class="syl-row"><span class="stdot ok"></span><div><b>📝 آزمون — «۱۰ سؤال، تایمر، و آبروی تو»</b><br><small class="muted">۱۰ سؤال تصادفی با تایمر، کارنامه‌ی هر مبحث، مرور اشتباه‌ها، و آزمون جدا برای هر مسیر. تصحیح کامل سمت سرور است.</small></div></div>
    <div class="syl-row"><span class="stdot ok"></span><div><b>🛠️ تعمیرات انواع بورد — «از مادربرد تا کولر گازی و برد CNC»</b><br><small class="muted">بخش جداگانه‌ی <a href="#/repair">تعمیرات انواع بورد</a>: ${fs.filter(f => trackOfFault(f) === 'repair').length} درس در ${typeof REPAIR_GROUPS !== 'undefined' ? REPAIR_GROUPS.length : 31} گروه (مادربرد، لپ‌تاپ، موبایل، تلویزیون، پاور، برد صنعتی و CNC، لوازم خانگی، کولر گازی، درایور LED، یو‌پی‌اس، شارژر EV، آمپلی‌فایر، اینورتر خورشیدی و جوش، ECU خودرو، برد پزشکی، BMS، آسانسور، PLC، تجهیزات آزمایشگاهی، برد روشنایی/تئاتر، برد CCTV/درب بازکن، برد ESS، برد لیزر CO2، برد CNC فرز/روتر، برد چاپگر سه‌بعدی، کنسول بازی و دستی، صدا و هدفون، روشنایی هوشمند/IoT، دیتاسنتر و رک، دستگاه اداری، وسایل نقلیه برقی، ماژول ESP32/ESP8266، PDU رک، کنسول بازی و تلویزیون)، هر کدام پنج گام، صحنه‌ی متحرک با نام پایه‌ها و آزمون کوتاه. هر گروه دسته‌ی مهارتی، پله‌ی یادگیری و پیش‌نیاز دارد؛ صفحه‌ی تعمیرات با چیپ‌های پله‌ی یادگیری، دسته‌ی مهارتی، سطح و گروه فیلتر می‌شود و لینک هر پیش‌نیاز به همان گروه می‌برد. درس‌ها نشان سطح (مبتدی/متوسط/پیشرفته) و توضیح «به زبان ساده» دارند.</small></div></div>
    <div class="syl-row"><span class="stdot ok"></span><div><b>🔋 نقشه‌ی تعمیر یو‌پی‌اس — «پنج گام از ایمنی تا گزارش»</b><br><small class="muted">صفحه‌ی <a href="#/upsmap">نقشه‌ی تعمیر یو‌پی‌اس</a>: مسیر کار روی یک یو‌پی‌اس در پنج گام (ایمن کن، حفاظت و ارت، تست خروجی، تعمیر شارژر و رله، گزارش و نظم) با صحنه‌ی متحرک و کنترل گام برای هر درس بخش ۵۲.</small></div></div>
    <div class="syl-row"><span class="stdot ok"></span><div><b>🗺️ نقشه‌ی تصویری پایه‌ها — «هر پایه سر جای خودش»</b><br><small class="muted">برای همه‌ی قطعه‌های کاتالوگ، نقشه‌ی SVG از بالا با شماره و نام هر پایه رسم می‌شود تا روی برد گم نشوی.</small></div></div>
    <div class="syl-row"><span class="stdot part"></span><div><b>👤 حساب کاربری</b><br><small class="muted">ثبت‌نام، ذخیره‌ی پیشرفت، روزهای پیاپی، سطح و گواهی چاپی.</small></div></div>
    <div class="syl-row"><span class="stdot part"></span><div><b>📱 PWA</b><br><small class="muted">قابل نصب، و درس‌ها و قطعه‌ها بعد از اولین بازدید آفلاین هم باز می‌شوند — در کارگاه بی‌اینترنت هم می‌شود درس خواند.</small></div></div>
  </section>

  <section class="syl"><h2>🗺️ مسیرهای یادگیری</h2>
    <div class="chips">${TRACKS.map(t => `<a class="pchip" href="#/track/${t.id}">${t.icon} <b>${esc(t.t)}</b> <small class="muted">${fs.filter(f => trackOfFault(f) === t.id).length} درس</small></a>`).join('')}</div>
    <p class="muted" style="margin-top:12px">از مبانی و ابزار تا تغذیه، سیگنال، رفع عیب بورد و تعمیرات انواع بورد؛ روی هر مسیر بزن تا درس‌های همان مسیر فیلتر شود.</p>
  </section>

  <section class="syl"><h2>⚠️ صداقت محتوا (بخش جدی ماجرا)</h2>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">درس‌ها از تجربه و برای یادگیری نوشته شده‌اند؛ جایگزین مدرک رسمی یا سرویس‌مانوال رسمی سازنده‌ها نیستند.</small></div></div>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">پایه‌ها و مشخصات قطعه‌ها را قبل از تعویض با دیتاشیت رسمی و برد خودت بسنج؛ بعضی بردها پایه‌بندی متفاوتی دارند.</small></div></div>
    <div class="syl-row"><span class="stdot none"></span><div><small class="muted">پیشرفت درس‌ها و امتیاز آزمون در حساب کاربری ذخیره می‌شود؛ بقیه‌ی امتیازها در مرورگر خودت است.</small></div></div>
  </section>

  <section class="syl"><h2>🧰 با چه ساخته شده؟</h2>
    <div class="chips">
      <span class="pchip">Node.js</span><span class="pchip">Express</span><span class="pchip">MongoDB</span>
      <span class="pchip">جاوااسکریپت ساده (بدون فریم‌ورک!)</span><span class="pchip">Vazirmatn</span>
    </div>
    <p class="muted" style="margin-top:12px">فرانت‌اند بدون React و Vue نوشته شده، چون ما به خودمان اعتماد داریم. اسکریپت <code>check-data.js</code> هم بیشتر از بعضی شرکت‌ها تست دارد.</p>
  </section>

  <section class="syl"><h2>🤝 مشارکت و مجوز</h2>
    <p class="muted">یک درس رفع عیب یا قطعه اضافه کن، <code>npm run check</code> را بزن تا ۰ خطا بدهد، عدد <code>V</code> در <code>public/sw.js</code> را یکی بالا ببر و PR بده.</p>
    <p class="muted">این پروژه برای یادگیری ساخته شده. نام قطعه‌ها و شرکت‌ها (AMS1117، ESP32 و…) علامت تجاری خودشان‌اند؛ این آکادمی هیچ وابستگی رسمی به آن‌ها ندارد.</p>
  </section>

  <p class="muted" style="margin-top:20px;text-align:center">ساخته‌شده با ☕، Node.js، و کمی وسواس روی «این خازن را که عوض کردی، باز هم روشن نشد».<br>اگر بعد از این آکادمی هنوز هم گفتی «برد را بزن به برق، شاید کار کند»، بگو تا یک درس اتصال‌کوتاه برایت بسازیم. ⚡</p>`;
}
