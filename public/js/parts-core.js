// منطق مشترک قطعات الکترونیکی — بدون DOM؛ هم در مرورگر و هم در Node (سرور و تست) استفاده می‌شود
const PN = { k: 'خازن', r: 'مقاومت', u: 'آی‌سی / میکرو', f: 'فیوز', l: 'سلف / چوک', q: 'کریستال / نوسان‌ساز', d: 'دیود', m: 'ماژول / کانکتور', t: 'ترانزیستور / MOSFET', b: 'مبدل / ترانس', y: 'کویل / رله' };
const pnorm = s => String(s == null ? '' : s).toLowerCase().replace(/[ًٌٍَُِّْٰ]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim();
// یکسان‌سازی نویسه‌های لاتین برای جستجو: «4.7k» و «4k7» یکی شوند
const tight = s => pnorm(s).replace(/[\s\-_/]/g, '').replace(/(\d)\.(\d)/g, '$1$2');

// جستجوی قطعه: نام، نام فارسی، کد، توضیح، جایگزین‌ها و دسته
// کش جست‌وجو: متن نرمال‌شده‌ی هر قطعه یک‌بار ساخته می‌شود (قبلاً در هر کلید کلید جستجو
// برای هر ۶۶۵ قطعه دوباره ساخته می‌شد). WeakMap است تا با فهرست تازه خودش دور بریزد.
const SHay = new WeakMap();
const hayOf = p => {
  let h = SHay.get(p);
  if (!h) {
    const hay = pnorm([p.fa, p.en, p.code, p.desc, (p.tags || []).join(' '), (p.alt || []).map(a => a.fa + ' ' + a.en).join(' '), PN[p.cat] || ''].join(' '));
    h = { hay, hayT: tight(hay), en: pnorm(p.en), fa: pnorm(p.fa), tags: (p.tags || []).map(pnorm) };
    SHay.set(p, h);
  }
  return h;
};
function searchParts(list, q) {
  const t = pnorm(q);
  if (!t) return list.slice();
  const terms = t.split(' ').filter(Boolean), tt = tight(t);
  return list.map(p => {
    const h = hayOf(p);
    let sc = 0;
    for (const w of terms) {
      if (!h.hay.includes(w)) { sc = -1; break; }
      sc += h.hay.startsWith(w) ? 6 : 2;
    }
    if (sc >= 0 && tt && h.hayT.includes(tt)) sc += 5;
    if (sc >= 0 && h.en === t) sc += 20;
    if (sc >= 0 && h.fa === t) sc += 20;
    if (sc >= 0 && h.tags.includes(t)) sc += 10;
    return sc < 0 ? null : { p, sc };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.p.en.localeCompare(b.p.en)).map(x => x.p);
}

// نام «همه‌ی چیزهای مهم» یک قطعه برای نمایش
const partTitle = p => `${p.fa} (${p.en})`;
const partPin = p => p.pins.map(x => `${x[0]}${x[1] ? ' = ' + x[1] : ''}`).join(' · ');
// «هم‌خانواده‌ها»: جایگزین‌های اصلی + قطعاتی که به این قطعه به‌عنوان جایگزین اشاره کرده‌اند
function relatedParts(list, p) {
  const have = new Set([p.en, ...p.alt.map(a => a.en)]);
  const back = list.filter(x => x !== p && !have.has(x.en) && x.alt.some(a => a.en === p.en));
  return { alts: p.alt, back };
}
const partCount = list => list.length;
const partsByCat = (list, cat) => list.filter(p => p.cat === cat);

if (typeof module !== 'undefined' && module.exports) module.exports = { PN, norm: pnorm, tight, searchParts, partTitle, partPin, relatedParts, partCount, partsByCat };
