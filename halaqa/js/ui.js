// Small building blocks used on every screen.
import { h, html, render, useState, useEffect, useRef, useStore, L, cm, toDate, ymd, today, shortDate, addDays } from './core.js';
import { Q, sName, count, surahMatch, pageRange, sa, idx, pageOf, countPages, pagesText, fills } from './quran.js';

const I = {
  today: 'M5 4h14v16H5zM9 9h6M9 13h6', students: 'M4 7h9M4 12h16M4 17h12', quran: 'M12 6c-2-1.6-4.6-2-8-2v14c3.4 0 6 .4 8 2 2-1.6 4.6-2 8-2V4c-3.4 0-6 .4-8 2zM12 6v14', log: 'M8 4h11v13M5 8h10v12H5zM8 12h4M8 16h4',
  gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M6 6l12 12M18 6 6 18', next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7', check: 'M5 12.5 10 17 19 7',
  copy: 'M9 9h10v11H9zM5 15V4h10', link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1', grip: 'M6 9h12M6 15h12', up: 'M12 19V6M6 11l6-6 6 6', down: 'M12 5v13M6 13l6 6 6-6', edit: 'M5 19h4L19 9l-4-4L5 15z', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', eye: 'M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', text: 'M4 18 9 6l5 12M6 14h6M16 18l2.5-6 2.5 6M17 16h3', send: 'M4 12 20 5l-6 15-3-6z', sound: 'M5 10v4h3l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6', cloud: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1 0 7z', lang: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.5l3 2',
};
export const Icon = ({ n, s = 22 }) => html`<svg class=${'ic ic-' + n} width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${I[n]} /></svg>`;
export const Btn = ({ icon, children, kind = '', ...p }) => html`<button type="button" ...${p} class=${'btn ' + kind + ' ' + (p.class || '')}>${icon && html`<${Icon} n=${icon} s=${20} />`}<span>${children}</span></button>`;
export const IconBtn = ({ icon, label, ...p }) => html`<button type="button" ...${p} class=${'ibtn ' + (p.class || '')} aria-label=${label} title=${label}><${Icon} n=${icon} /></button>`;
export const Seg = ({ value, options, onChange, label }) => html`<div class="seg" role="group" aria-label=${label}>${options.map(([v, t]) => html`<button type="button" key=${v} aria-pressed=${value === v} onClick=${() => onChange(v)}>${t}</button>`)}</div>`;
export const Field = ({ label, hint, children }) => html`<label class="field"><span class="lab">${label}</span>${children}${hint && html`<span class="hint">${hint}</span>`}</label>`;
export const Empty = ({ title, text, children }) => html`<div class="empty"><${Mark} /><h2>${title}</h2><p>${text}</p>${children}</div>`;
export const Mark = ({ s = 56 }) => html`<svg class="mark" width=${s} height=${s} viewBox="0 0 64 64" aria-hidden="true"><path class="sheet2" d="M22 8h28a6 6 0 0 1 6 6v34" /><rect class="page" x="8" y="14" width="40" height="44" rx="7" /><path class="ln" d="M18 26h20M18 34h20" /><path class="acc" d="M26 45h12" /></svg>`;

/* ---------- sheets, toasts, confirm ---------- */
const stack = []; const layer = document.getElementById('layer');
let setLayer = () => {};
function Layer() { const [, s] = useState(0); setLayer = () => s(n => n + 1); return stack.map(x => html`<${x.C} key=${x.k} ...${x.p} close=${v => { const i = stack.indexOf(x); if (i >= 0) { stack.splice(i, 1); setLayer(); x.ok(v); } }} />`); }
render(html`<${Layer} />`, layer);
let kk = 0;
export const openSheet = (Cmp, p = {}) => new Promise(ok => { document.getElementById('toast').classList.remove('on'); stack.push({ C: Cmp, p, ok, k: ++kk }); setLayer(); });
export function Sheet({ title, close, children, foot, wide }) {
  const r = useRef(), down = useRef(false);
  useEffect(() => {
    const was = document.activeElement; const el = r.current; (el.querySelector('[autofocus]') || el).focus({ preventScroll: true });
    const k = e => { if (el !== [...document.querySelectorAll('.sheet')].pop()) return; if (e.key === 'Escape') { e.stopPropagation(); close(); } if (e.key === 'Tab') { const f = [...el.querySelectorAll('button,input,textarea,select,a[href]')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === el)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } };
    document.addEventListener('keydown', k); document.body.classList.add('lock');
    return () => { document.removeEventListener('keydown', k); if (document.querySelectorAll('.sheet').length <= 1) document.body.classList.remove('lock'); was?.focus?.({ preventScroll: true }); };
  }, []);
  return html`<div class="veil" onPointerDown=${e => { down.current = e.target === e.currentTarget; }} onClick=${e => { if (e.target === e.currentTarget && down.current) close(); }}><section class=${'sheet' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label=${title} tabindex="-1" ref=${r}><header><h2>${title}</h2><${IconBtn} icon="x" label=${L('Close', 'إغلاق')} onClick=${() => close()} /></header><div class="body">${children}</div>${foot && html`<footer>${foot}</footer>`}</section></div>`;
}
export const ask = (title, text, yes, danger) => openSheet(({ close }) => html`<${Sheet} title=${title} close=${close} foot=${html`<${Btn} onClick=${() => close(false)}>${L('Cancel', 'إلغاء')}<//><${Btn} kind=${danger ? 'danger' : 'main'} onClick=${() => close(true)}>${yes}<//>`}><p>${text}</p><//>`);
let tt = 0;
export function toast(msg, act) {
  const el = document.getElementById('toast'); clearTimeout(tt);
  render(html`<div class="toast"><span>${msg}</span>${act && html`<button type="button" onClick=${() => { act.fn(); el.classList.remove('on'); }}>${act.label}</button>`}</div>`, el);
  el.classList.add('on'); tt = setTimeout(() => el.classList.remove('on'), act ? 7000 : 3200);
}
export async function copy(text, msg) {
  let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; (document.querySelector('.sheet:last-child') || document.body).append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); }
  toast(ok ? msg || L('Copied', 'تم النسخ') : L('Could not copy. Press and hold the text to copy it.', 'تعذّر النسخ. اضغط مطولاً على النص لنسخه.')); return ok;
}
/* Share: copy, or open an app with the text ready. The person presses send there. */
export const ShareRow = ({ text, url }) => html`<div class="share"><${Btn} kind="main" icon="copy" onClick=${() => copy(text)}>${L('Copy', 'نسخ')}<//><a class="btn" target="_blank" rel="noopener" href=${'https://wa.me/?text=' + encodeURIComponent(text)}><span>WhatsApp</span></a><a class="btn" target="_blank" rel="noopener" href=${'https://t.me/share/url?url=' + encodeURIComponent(url || 'https://quran.com') + '&text=' + encodeURIComponent(text)}><span>Telegram</span></a></div>`;

export const DateNav = ({ date, set, max }) => html`<div class="datenav"><${IconBtn} icon="prev" class="flip" label=${L('Previous day', 'اليوم السابق')} onClick=${() => set(addDays(date, -1))} /><label class="dlabel"><span>${date === today() ? L('Today', 'اليوم') + cm() : ''}${shortDate(date)}</span><input type="date" value=${date} max=${max} aria-label=${L('Choose a day', 'اختر اليوم')} onClick=${e => { try { e.target.showPicker(); } catch { /* typed instead */ } }} onChange=${e => e.target.value && set(e.target.value)} /></label><${IconBtn} icon="next" class="flip" disabled=${date >= (max || '9')} label=${L('Next day', 'اليوم التالي')} onClick=${() => set(addDays(date, 1))} /></div>`;

/* The signature drawing: one small page per page read, its lines filled where she read. */
export function PageGlyphs({ f, e, max = 7 }) {
  if (!Q.ready || !f) return null; const l = fills(f, e); const show = l.slice(0, max);
  return html`<span class="glyphs" aria-hidden="true">${show.map(x => html`<svg key=${x.p} width="15" height="20" viewBox="0 0 15 20"><rect x=".5" y=".5" width="14" height="19" rx="2.5" class="pg" />${[...Array(7)].map((_, i) => { const m = (i + .5) / 7; return html`<path key=${i} d=${`M3.5 ${3.6 + i * 2.15}h8`} class=${m >= x.at - .02 && m <= x.at + x.n + .02 ? 'on' : 'offl'} />`; })}</svg>`)}${l.length > max && html`<b>+${l.length - max}</b>`}</span>`;
}

/* ---------- surah and range picking ---------- */
export const SurahPicker = ({ close, value }) => {
  const [q, setQ] = useState(''); const list = Array.from({ length: 114 }, (_, i) => i + 1).filter(n => surahMatch(n, q));
  return html`<${Sheet} title=${L('Choose a surah', 'اختر السورة')} close=${close}><input class="inp" type="search" autofocus placeholder=${L('Name or number', 'الاسم أو الرقم')} aria-label=${L('Search surahs', 'بحث في السور')} value=${q} onInput=${e => setQ(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter' && list[0]) { e.preventDefault(); close(list[0]); } }} /><div class="slist">${list.map(n => html`<button type="button" key=${n} aria-current=${n === value} onClick=${() => close(n)}><i>${n}</i><span>${sName(n)}</span><small>${L('page', 'صفحة')} ${pageOf(idx(n, 1))}</small></button>`)}${!list.length && html`<p class="quiet">${L('No surah matches.', 'لا توجد سورة مطابقة.')}</p>`}</div><//>`;
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v || a));
function Num({ value, max, set, label }) {
  const [t, setT] = useState(String(value)); useEffect(() => setT(String(value)), [value]);
  return html`<input class="inp num" inputmode="numeric" pattern="[0-9]*" aria-label=${label} value=${t} onFocus=${e => e.target.select()} onInput=${e => { const v = e.target.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''); setT(v); if (+v >= 1 && +v <= max) set(+v); }} onBlur=${() => { const v = clamp(+t, 1, max); setT(String(v)); set(v); }} />`;
}
export function RangePicker({ v, set }) {
  const { f, e, m } = v; const up = o => set({ ...v, ...o });
  const pick = async w => { const s = await openSheet(SurahPicker, { value: v[w][0] }); if (!s) return; if (w === 'f') up({ f: [s, 1], e: [s, Math.min(count(s), s === f[0] ? e[1] : count(s))] }); else up({ e: [s, count(s)] }); };
  const pf = pageOf(idx(...f)), pe = pageOf(idx(...e));
  const pages = (a, b) => { b = Math.max(a, b); up({ f: sa(pageRange(a)[0]), e: sa(pageRange(b)[1]) }); };
  return html`<div class="range"><${Seg} label=${L('Enter by', 'الإدخال حسب')} value=${m || 'a'} options=${[['a', L('Surah and ayah', 'السورة والآية')], ['p', L('Page', 'الصفحة')]]} onChange=${x => { if (x === 'p' && f[0] <= e[0]) { set({ m: 'p', f: sa(pageRange(pf)[0]), e: sa(pageRange(pe)[1]) }); } else up({ m: x }); }} />
  ${m === 'p' ? html`<div class="rrow"><span>${L('From page', 'من صفحة')}</span><${Num} label=${L('From page', 'من صفحة')} value=${pf} max=${604} set=${x => pages(x, pe)} /></div><div class="rrow"><span>${L('To page', 'إلى صفحة')}</span><${Num} label=${L('To page', 'إلى صفحة')} value=${pe} max=${604} set=${x => pages(pf, x)} /></div>`
    : ['f', 'e'].map(w => html`<div class="rrow" key=${w}><span>${w === 'f' ? L('From', 'من') : L('To', 'إلى')}</span><button type="button" class="inp pick" onClick=${() => pick(w)}>${sName(v[w][0])}<${Icon} n="down" s=${16} /></button><${Num} label=${w === 'f' ? L('From ayah', 'من آية') : L('To ayah', 'إلى آية')} value=${v[w][1]} max=${count(v[w][0])} set=${x => up({ [w]: [v[w][0], x], ...(w === 'f' && f[0] === e[0] && x > e[1] ? { e: [e[0], x] } : {}) })} /></div>`)}
  <div class="counted" aria-live="polite"><${PageGlyphs} f=${f} e=${e} /><strong>${pagesText(countPages(f, e))}</strong><span>${pf === pe ? L(`page ${pf}`, `صفحة ${pf}`) : L(`pages ${Math.min(pf, pe)} to ${Math.max(pf, pe)}`, `الصفحات ${Math.min(pf, pe)} إلى ${Math.max(pf, pe)}`)}</span></div></div>`;
}

/* A short celebration when a surah is finished. No sound. */
export function celebrate(title, text) {
  const el = document.getElementById('party'); const N = 28;
  render(html`<div class="party" role="status" onClick=${() => render(null, el)}><div class="burst">${[...Array(N)].map((_, i) => html`<i key=${i} style=${`--r:${i * 360 / N}deg;--d:${(i % 4) * 70}ms;--l:${90 + (i % 3) * 34}px`}></i>`)}<svg viewBox="0 0 120 120" width="150" height="150"><circle cx="60" cy="60" r="50" class="trk" /><circle cx="60" cy="60" r="50" class="run" /><path d="M40 62 54 76 82 46" class="tick" /></svg></div><h2>${title}</h2><p>${text}</p></div>`, el);
  setTimeout(() => render(null, el), 4200);
}
