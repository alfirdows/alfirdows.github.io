// Shared basics: language, dates, saved records and their change history.
import { h, html, render, useState, useEffect, useRef, useMemo, useLayoutEffect } from './preact-htm.js';
export { h, html, render, useState, useEffect, useRef, useMemo, useLayoutEffect };

/* ---------- language ---------- */
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
export const prefs = ls;
export const S = { lang: ls.get('hq-lang') || (/^ar/i.test(navigator.language || '') ? 'ar' : 'en'), ready: false, me: null };
export const L = (en, ar) => (S.lang === 'ar' ? ar : en);
export const cm = () => L(', ', '، ');
export function setLang(l) { S.lang = l; ls.set('hq-lang', l); applyLang(); emit(); }
export function applyLang() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.title = L('Halaqa', 'حلقة');
}

/* ---------- redraw ---------- */
const subs = new Set();
export const emit = () => subs.forEach(f => f());
export function useStore() { const [, set] = useState(0); useEffect(() => { const f = () => set(n => n + 1); subs.add(f); return () => subs.delete(f); }, []); }

/* ---------- dates (always the local calendar day) ---------- */
const p2 = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const today = () => ymd(new Date());
export const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return ymd(d); };
export const weekday = s => toDate(s).getDay();
const loc = () => (S.lang === 'ar' ? 'ar-u-nu-latn-ca-gregory' : 'en-GB');
export const fmtDate = (s, o = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(loc(), o).format(toDate(s));
export const shortDate = s => fmtDate(s, { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtTime = ms => new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
export const dayName = (i, w = 'short') => new Intl.DateTimeFormat(loc(), { weekday: w }).format(new Date(2026, 1, 1 + i, 12)); // 1 Feb 2026 is a Sunday

/* ---------- storage ---------- */
let idb = null;
const boxes = new Map();            // id -> { id, rec, seq, dirty }
export const uid = () => [...crypto.getRandomValues(new Uint8Array(9))].map(b => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4);
const open = () => new Promise((ok, no) => {
  const r = indexedDB.open('halaqa', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('recs', { keyPath: 'id' }); r.result.createObjectStore('meta'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const bc = 'BroadcastChannel' in self ? new BroadcastChannel('halaqa') : null;
if (bc) bc.onmessage = async e => {
  if (e.data === 'reload') return location.reload();
  for (const id of e.data) { const b = await req(idb.transaction('recs').objectStore('recs').get(id)); if (b) boxes.set(id, b); }
  emit();
};
export const store = { fail: null };
export async function loadStore() {
  try {
    idb = await open();
    for (const b of await req(idb.transaction('recs').objectStore('recs').getAll())) boxes.set(b.id, b);
  } catch (e) { store.fail = e; }
  S.ready = true;
}
export const meta = {
  get: async k => (idb ? req(idb.transaction('meta').objectStore('meta').get(k)) : undefined),
  set: async (k, v) => { if (idb) await req(idb.transaction('meta', 'readwrite').objectStore('meta').put(v, k)); },
};
function write(list) {
  if (!idb) return Promise.resolve();
  const tx = idb.transaction('recs', 'readwrite'); const s = tx.objectStore('recs');
  list.forEach(b => s.put(b));
  return new Promise(ok => { tx.oncomplete = () => { bc?.postMessage(list.map(b => b.id)); ok(); }; tx.onerror = tx.onabort = () => { store.fail = tx.error || new Error('full'); emit(); ok(); }; });
}
export async function eraseLocal() {
  boxes.clear();
  if (idb) { const tx = idb.transaction(['recs', 'meta'], 'readwrite'); tx.objectStore('recs').clear(); tx.objectStore('meta').clear(); await new Promise(ok => { tx.oncomplete = ok; tx.onerror = ok; }); }
  bc?.postMessage('reload');
}

/* ---------- records ----------
   t: cfg, cls, stu, ent, exc, mis, pn (page note), q (queue), off (no class), logt (edited log), his (history) */
export const get = id => { const b = boxes.get(id); return b && !b.rec.d ? b.rec : null; };
export const all = t => { const r = []; for (const b of boxes.values()) if (b.rec.t === t && !b.rec.d) r.push(b.rec); return r; };
export const box = id => boxes.get(id);
export const dirtyBoxes = () => [...boxes.values()].filter(b => b.dirty);
export const onSave = { fn: null };
const TRACK = { ent: ['kind', 'f', 'e', 'pages', 'grade', 'note', 'date'], exc: ['from', 'to', 'reason'], off: ['reason'], logt: ['text'] };
export const recBox = id => boxes.get(id)?.rec;
const pick = (r, k) => { const o = {}; k.forEach(x => { if (r && r[x] != null && r[x] !== '') o[x] = r[x]; }); return o; };
export const me = () => S.me?.name || cfg().name || L('Teacher', 'المعلم');

export function save(...recs) {
  const now = Date.now(); const out = [];
  for (const r of recs) {
    const old = boxes.get(r.id); const was = old && !old.rec.d ? old.rec : null;
    const rec = { ...r, u: Math.max(now, (old?.rec.u || 0) + 1), by: me() };
    if (!rec.c) rec.c = was?.c || now;
    const tr = TRACK[rec.t];
    if (tr) {
      const a = pick(was, tr), b = rec.d ? {} : pick(rec, tr);
      if (JSON.stringify(a) !== JSON.stringify(b)) {
        const hid = 'h' + uid();
        const hr = { id: hid, t: 'his', rt: rec.t, ref: rec.id, stu: rec.stu || '', cls: rec.cls || '', date: rec.date || rec.from || '', a: was ? a : null, b: rec.d ? null : b, u: now, c: now, by: me() };
        out.push({ id: hid, rec: hr, seq: 0, dirty: 1 });
      }
    }
    out.push({ id: rec.id, rec, seq: old?.seq || 0, dirty: 1 });
  }
  out.forEach(b => boxes.set(b.id, b));
  emit(); onSave.fn?.();
  return write(out);
}
export const remove = (...recs) => save(...recs.map(r => ({ ...r, d: 1 })));
export function applyRemote(list) {        // [{id, seq, rec}]
  const out = [];
  for (const x of list) {
    const b = boxes.get(x.id);
    if (b && b.dirty && b.rec.u >= x.rec.u) { b.seq = x.seq; out.push(b); } else { const n = { id: x.id, rec: x.rec, seq: x.seq, dirty: 0 }; boxes.set(x.id, n); out.push(n); }
  }
  if (out.length) { emit(); return write(out); }
}
export function markClean(pairs, sent) {   // [[id, seq]]
  const out = [];
  for (const [id, seq] of pairs) { const b = boxes.get(id); if (!b) continue; b.seq = seq; if (b.rec.u === sent.get(id)) b.dirty = 0; out.push(b); }
  return write(out);
}
export const markAllDirty = () => { boxes.forEach(b => { b.dirty = 1; b.seq = 0; }); return write([...boxes.values()]); };

/* ---------- settings ---------- */
const CFG = { id: 'cfg', t: 'cfg', name: '', max: 10, ded: { h: 1, t: 0.5, k: 0.5 } };
export const cfg = () => ({ ...CFG, ...(get('cfg') || {}) });

/* ---------- classes and students ---------- */
export const classes = () => all('cls').sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || a.c - b.c);
export const classDays = (c, date) => { let d = c.sched[0]?.days || []; for (const s of c.sched) if (s.from <= date) d = s.days; return d; };
export const students = clsId => all('stu').filter(s => !clsId || s.cls.includes(clsId)).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
export const normName = s => s.normalize('NFD').replace(/[\u064B-\u065F\u0670\u0300-\u036f\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
export const matchName = (name, q) => { const n = ' ' + normName(name); return normName(q).split(' ').every(w => n.includes(' ' + w)); };
