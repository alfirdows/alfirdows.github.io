// Quran text, page counting, search and tajweed positions. The text itself is never changed.
import { L } from './core.js';
export const Q = { ready: false };
let taj = null, simple = null, starts, pageLines;
const grab = async (f, j) => { const r = await fetch(new URL('../data/' + f, import.meta.url)); if (!r.ok) throw new Error(f); return j ? r.json() : r.text(); };

export async function loadQuran() {
  const [m, t] = await Promise.all([grab('meta.json', 1), grab('quran.txt')]);
  Q.text = t.trimEnd().split('\n'); Q.meta = m; Q.pages = m.pages; Q.juz = m.juz; Q.w = m.w; Q.marks = m.marks;
  if (Q.text.length !== 6236) throw new Error('quran.txt');
  starts = m.surahs.map(s => s[3]);
  pageLines = m.pages.map((p, i) => { let s = 0; for (let k = p; k < (m.pages[i + 1] ?? 6236); k++) s += m.w[k]; return s; });
  Q.ready = true;
}
export const loadTajweed = async () => (taj ||= await grab('tajweed.json', 1));
const last = (arr, i) => { let lo = 0, hi = arr.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (arr[m] <= i) lo = m; else hi = m - 1; } return lo; };
export const count = s => Q.meta.surahs[s - 1][2];
export const idx = (s, a) => starts[s - 1] + a - 1;
export const sa = i => { const s = last(starts, i); return [s + 1, i - starts[s] + 1]; };
export const pageOf = i => last(Q.pages, i) + 1;
export const juzOf = i => last(Q.juz, i) + 1;
export const pageRange = p => [Q.pages[p - 1], (Q.pages[p] ?? 6236) - 1];
export const sName = s => L(Q.meta.surahs[s - 1][1], Q.meta.surahs[s - 1][0]);
export const sNameAr = s => Q.meta.surahs[s - 1][0];
export const refTxt = (s, a) => `${sName(s)} ${a}`;
export const words = i => Q.text[i].split(' ');
export const quranUrl = (s, a) => `https://quran.com/${s}/${a}`;

/* A range is [surah, ayah] to [surah, ayah]. Going up from the short surahs
   (An-Nas to Al-Falaq ...) is also a normal way to memorize, so "to" may come
   before "from": then every surah is read forward and the surahs go backward. */
export function segs(f, e) {
  if (f[0] < e[0]) return [[idx(...f), idx(...e)]];
  if (f[0] === e[0]) return [[idx(f[0], Math.min(f[1], e[1])), idx(e[0], Math.max(f[1], e[1]))]];
  const r = []; for (let s = f[0]; s >= e[0]; s--) r.push([idx(s, s === f[0] ? f[1] : 1), idx(s, s === e[0] ? e[1] : count(s))]);
  return r;
}
/* Pages are measured in printed lines, so half a page counts as 0.5. */
export function fills(f, e) {
  const m = new Map();
  for (const [a, b] of segs(f, e)) for (let i = a; i <= b; i++) { const p = pageOf(i); m.set(p, (m.get(p) || 0) + Q.w[i]); }
  return [...m].sort((x, y) => x[0] - y[0]).map(([p, w]) => {
    let before = 0; for (let k = Q.pages[p - 1]; ; k++) { if (segs(f, e).some(([a, b]) => k >= a && k <= b)) break; before += Q.w[k]; }
    return { p, at: before / pageLines[p - 1], n: w / pageLines[p - 1] };
  });
}
export const countPages = (f, e) => Math.max(0.1, Math.round(fills(f, e).reduce((s, x) => s + x.n, 0) * 10) / 10);
export const inRange = (ent, i) => ent.f && segs(ent.f, ent.e).some(([a, b]) => i >= a && i <= b);
export function rangeText(f, e) {
  if (f[0] === e[0]) return f[1] === 1 && e[1] === count(f[0]) ? L(`${sName(f[0])} (whole)`, `${sName(f[0])} كاملة`) : f[1] === e[1] ? refTxt(...f) : `${sName(f[0])} ${f[1]}-${e[1]}`;
  return L(`${refTxt(...f)} to ${refTxt(...e)}`, `من ${refTxt(...f)} إلى ${refTxt(...e)}`);
}
export const pagesText = n => L(`${n} ${n === 1 ? 'page' : 'pages'}`, n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتان' : Number.isInteger(n) && n >= 3 && n <= 10 ? `${n} صفحات` : `${n} صفحة`);
export function nextAfter(ent, down) {
  const [s, a] = ent.e; const desc = ent.f[0] > ent.e[0] || down;
  if (a < count(s)) return [s, a + 1];
  return desc ? (s > 1 ? [s - 1, 1] : [1, 1]) : (s < 114 ? [s + 1, 1] : [1, 1]);
}

/* ---------- search ---------- */
export const plain = s => s.normalize('NFC').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
const latin = s => s.toLowerCase().replace(/[^a-z]/g, '').replace(/^(al|an|as|ar|at|az|ad|ash|adh)(?=.{3})/, '').replace(/(.)\1+/g, '$1').replace(/h$/, '');
export const surahMatch = (n, q) => {
  const t = q.trim(); if (!t) return true;
  if (/^\d+$/.test(t)) return String(n) === t;
  const [ar, en] = Q.meta.surahs[n - 1];
  const a = plain(t).replace(/^سوره /, '');
  if (/[\u0600-\u06ff]/.test(t)) return plain(ar).includes(a) || plain(ar).replace(/^ال/, '').startsWith(a);
  return latin(en).includes(latin(t)) || en.toLowerCase().includes(t.toLowerCase());
};
export async function search(q) {
  simple ||= (await grab('search.txt')).trimEnd().split('\n').map(plain);
  const out = { surahs: [], ayat: [], total: 0 }; const t = q.trim(); if (!t) return out;
  const m = t.match(/^(\d+)\s*[:/ ]\s*(\d+)$/);
  if (m && +m[1] >= 1 && +m[1] <= 114 && +m[2] >= 1 && +m[2] <= count(+m[1])) { out.ayat.push(idx(+m[1], +m[2])); out.total = 1; return out; }
  if (/^\d+$/.test(t) && +t >= 1 && +t <= 604) out.page = +t;
  for (let s = 1; s <= 114; s++) if (surahMatch(s, t)) out.surahs.push(s);
  if (/[\u0600-\u06ff]/.test(t) && plain(t).length > 1) { const k = plain(t); simple.forEach((x, i) => { if (x.includes(k)) { out.total++; if (out.ayat.length < 60) out.ayat.push(i); } }); }
  return out;
}

/* ---------- tajweed ---------- */
export const RULES = {
  silent: { c: 'silent', en: 'Silent letter', ar: 'حرف لا يُنطق' }, hamzat_wasl: { c: 'silent', en: 'Hamzat al-wasl', ar: 'همزة وصل' }, lam_shamsiyyah: { c: 'silent', en: 'Lam shamsiyyah', ar: 'لام شمسية' },
  ghunnah: { c: 'ghunnah', en: 'Ghunnah', ar: 'غنّة' },
  ikhfa: { c: 'ikhfa', en: 'Ikhfa', ar: 'إخفاء' }, ikhfa_shafawi: { c: 'ikhfa', en: 'Ikhfa shafawi', ar: 'إخفاء شفوي' }, iqlab: { c: 'iqlab', en: 'Iqlab', ar: 'إقلاب' },
  idghaam_ghunnah: { c: 'idgham', en: 'Idgham with ghunnah', ar: 'إدغام بغنّة' }, idghaam_shafawi: { c: 'idgham', en: 'Idgham shafawi', ar: 'إدغام شفوي' },
  idghaam_no_ghunnah: { c: 'idgham2', en: 'Idgham without ghunnah', ar: 'إدغام بغير غنّة' }, idghaam_mutajanisayn: { c: 'idgham2', en: 'Idgham mutajanisayn', ar: 'إدغام متجانسين' }, idghaam_mutaqaribayn: { c: 'idgham2', en: 'Idgham mutaqaribayn', ar: 'إدغام متقاربين' },
  qalqalah: { c: 'qalqalah', en: 'Qalqalah', ar: 'قلقلة' },
  madd_2: { c: '', en: 'Natural madd (2)', ar: 'مد طبيعي (حركتان)' }, madd_246: { c: 'madd', en: 'Madd when stopping (2, 4 or 6)', ar: 'مد عارض للسكون أو لين (2 أو 4 أو 6)' },
  madd_munfasil: { c: 'madd4', en: 'Madd munfasil (4 or 5)', ar: 'مد جائز منفصل (4 أو 5)' }, madd_muttasil: { c: 'madd4', en: 'Madd muttasil (4 or 5)', ar: 'مد واجب متصل (4 أو 5)' }, madd_6: { c: 'madd6', en: 'Madd lazim (6)', ar: 'مد لازم (6 حركات)' },
};
export const TCLASS = ['silent', 'ghunnah', 'ikhfa', 'iqlab', 'idgham', 'idgham2', 'qalqalah', 'madd', 'madd4', 'madd6'];
export const TNAME = c => ({ silent: L('Not pronounced', 'لا يُنطق'), ghunnah: L('Ghunnah', 'غنّة'), ikhfa: L('Ikhfa', 'إخفاء'), iqlab: L('Iqlab', 'إقلاب'), idgham: L('Idgham with ghunnah', 'إدغام بغنّة'), idgham2: L('Idgham without ghunnah', 'إدغام بغير غنّة'), qalqalah: L('Qalqalah', 'قلقلة'), madd: L('Madd 2, 4 or 6', 'مد 2 أو 4 أو 6'), madd4: L('Madd 4 or 5', 'مد 4 أو 5'), madd6: L('Madd 6', 'مد 6 لازم') })[c];
export function rulesOf(i) { if (!taj) return []; const a = taj.a[i], r = []; for (let k = 0; k < a.length; k += 3) r.push({ rule: taj.rules[a[k]], at: a[k + 1], n: a[k + 2] }); return r; }
export function wordRules(i, w) {
  const ws = words(i); let p = 0; for (let k = 0; k < w; k++) p += ws[k].length + 1;
  const e = p + ws[w].length;
  return [...new Set(rulesOf(i).filter(r => r.at < e && r.at + r.n > p).map(r => r.rule))];
}
