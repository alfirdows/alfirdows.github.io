// Online copy, helper codes and student links. Everything is encrypted on this device
// before it is sent (AES-GCM); the server only stores unreadable text.
import { S, L, meta, emit, all, box, dirtyBoxes, applyRemote, markClean, markAllDirty, onSave, save, get, today, uid } from './core.js';
import { toast } from './ui.js';
import { snapshot } from './log.js';
const API = 'https://xnxqibdjjrgjqpszvdbe.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId';   // public by design: it can only call the halaqa functions
export const C = { on: false, state: 'idle', at: 0, link: null, arrivals: {}, arrDay: '' };

const te = new TextEncoder(), td = new TextDecoder();
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = u => [...u].map(b => b.toString(16).padStart(2, '0')).join('');
const aes = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
const keys = new Map(); const keyOf = async k => { if (!keys.has(k)) keys.set(k, await aes(ub64(k))); return keys.get(k); };
export async function seal(k, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyOf(k), te.encode(JSON.stringify(obj)))); const o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); }
export async function unseal(k, s) { const u = ub64(s); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, await keyOf(k), u.subarray(12)))); }
const newKey = () => b64(crypto.getRandomValues(new Uint8Array(32)));

const ABC = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
export function newCode(n) { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 240 && s.length < n) s += ABC[b % 30]; return s; }
export const cleanCode = s => s.toUpperCase().replace(/[^0-9A-Z]/g, '');
export const showCode = s => s.match(/.{1,5}/g).join('-');
export async function derive(code) {
  const k = await crypto.subtle.importKey('raw', te.encode(cleanCode(code)), 'PBKDF2', false, ['deriveBits']);
  const u = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('halaqa-v1'), iterations: 210000 }, k, 512));
  return { token: hex(u.subarray(0, 32)), kek: b64(u.subarray(32)) };
}
export async function rpc(fn, args) {
  let r;
  try { r = await fetch(API + 'halaqa_' + fn, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(args) }); } catch { throw new Error('offline'); }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* not json */ }
  if (!r.ok) throw new Error(/halaqa_\w+/.exec(t)?.[0] || 'server ' + r.status);
  return j;
}
export const cloudError = e => (e.message === 'offline' || !navigator.onLine ? L('No internet right now. Try again when you are online.', 'لا يوجد اتصال الآن. حاول مرة أخرى عند توفر الإنترنت.')
  : e.message === 'halaqa_denied' ? L('This code is not valid, or it was turned off.', 'هذا الرمز غير صحيح أو تم إيقافه.')
  : L('The online service did not answer. Nothing was lost. Try again later.', 'لم تستجب الخدمة. لم يُفقد شيء. حاول لاحقاً.'));

/* ---------- teacher and helpers ---------- */
export async function initCloud() { C.link = (await meta.get('cloud')) || null; C.on = !!C.link; if (C.on) S.me = { name: C.link.name, role: C.link.role }; onSave.fn = () => later(1500); setInterval(() => { if (C.on && !document.hidden) sync(); }, 30000); addEventListener('online', () => sync()); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }); if (C.on) sync(); }
const keep = () => meta.set('cloud', C.link);
export async function turnOn() {
  if (C.on) return;
  const code = newCode(16), d = await derive(code), space = crypto.randomUUID(), key = newKey();
  await rpc('create', { p_space: space, p_token: d.token, p_wrapped: await seal(d.kek, { key }) });
  C.link = { role: 'teacher', code, token: d.token, space, key, since: 0 }; C.on = true; await keep(); await markAllDirty(); emit(); await sync();
}
export async function openCode(code) {
  const d = await derive(code); const r = await rpc('open', { p_token: d.token });
  const w = await unseal(d.kek, r.wrapped); return { ...r, code: cleanCode(code), token: d.token, w };
}
export async function joinSpace(o) {
  C.link = { role: o.role, code: o.code, token: o.token, space: o.space, key: o.w.key, name: o.w.name, since: 0 }; C.on = true; S.me = { name: o.w.name, role: o.role };
  await keep(); emit(); await sync();
}
export async function leave() { C.link = null; C.on = false; S.me = null; await meta.set('cloud', null); }
export async function deleteOnline() { await rpc('delete', { p_token: C.link.token }); await leave(); }

let timer = 0, busy = false, again = false;
export const later = ms => { if (!C.on) return; clearTimeout(timer); timer = setTimeout(sync, ms); };
export async function sync() {
  if (!C.on) return; if (busy) { again = true; return; } busy = true; C.state = 'busy'; emit();
  try {
    const pull = async () => { for (;;) { const rows = await rpc('pull', { p_token: C.link.token, p_since: C.link.since }); if (!rows.length) return; const list = []; for (const [id, seq, data] of rows) list.push({ id, seq, rec: await unseal(C.link.key, data) }); await applyRemote(list); C.link.since = rows[rows.length - 1][1]; await keep(); if (rows.length < 500) return; } };
    await pull();
    for (let guard = 0; guard < 400; guard++) {
      const d = dirtyBoxes().slice(0, 200); if (!d.length) break;
      const sent = new Map(d.map(b => [b.id, b.rec.u])); const rows = []; for (const b of d) rows.push([b.id, b.seq || 0, await seal(C.link.key, b.rec)]);
      const r = await rpc('push', { p_token: C.link.token, p_rows: rows }); await markClean(r.ok, sent); if (r.no.length) await pull();
    }
    await publish(); await arrivals();
    C.state = 'ok'; C.at = Date.now();
  } catch (e) {
    C.state = e.message === 'offline' ? 'offline' : 'error'; C.err = e.message;
    if (e.message === 'halaqa_denied' && C.link?.role === 'helper') { C.state = 'denied'; }
  }
  busy = false; emit(); if (again) { again = false; later(300); }
}
async function publish() {
  const done = (await meta.get('pub')) || {}; let ch = false;
  for (const s of all('stu')) if (s.sk) { const o = snapshot(s), str = JSON.stringify(o) + s.code; const hsh = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(str)))).slice(0, 24); if (done[s.id] === hsh) continue; if (await rpc('publish', { p_token: C.link.token, p_ref: s.id, p_data: await seal(s.sk, o) })) { done[s.id] = hsh; ch = true; } }
  if (ch) await meta.set('pub', done);
}
async function arrivals() {
  const day = today(); const rows = await rpc('arrivals', { p_token: C.link.token, p_day: day }); const m = {};
  for (const [ref, data, at] of rows) { const s = box(ref)?.rec; if (!s?.sk || s.d) continue; try { m[ref] = { ...(await unseal(s.sk, data)), at: Date.parse(at) }; } catch { /* old link */ } }
  C.arrivals = m; C.arrDay = day;
  const q = new Map(); // put each arrival at the end of its class's turn list, once
  for (const [ref, a] of Object.entries(m).sort((x, y) => x[1].at - y[1].at)) {
    const s = get(ref); const cls = s?.cls.includes(a.cls) ? a.cls : s?.cls[0]; if (!cls) continue;
    const id = `q:${cls}:${day}`; const r = q.get(id) || get(id) || { id, t: 'q', items: [], out: [] };
    if (!r.items.includes(ref) && !r.out?.includes(ref)) q.set(id, { ...r, items: [...r.items, ref] });
  }
  if (q.size) { await save(...q.values()); toast(L('A student is here', 'حضر أحد الطلاب')); }
}
export async function studentLink(stu) {
  if (!C.on) await turnOn();
  const code = newCode(10), d = await derive(code), sk = newKey();
  await rpc('grant', { p_token: C.link.token, p_new: d.token, p_role: 'student', p_ref: stu.id, p_wrapped: await seal(d.kek, { key: sk }) });
  await save({ ...stu, code, sk }); await sync();
}
export async function stopStudent(stu) { await rpc('revoke', { p_token: C.link.token, p_role: 'student', p_ref: stu.id }); const { code, sk, ...r } = stu; await save(r); }
export async function addHelper(name) {
  if (!C.on) await turnOn();
  const code = newCode(10), d = await derive(code), id = 'hp' + uid();
  await rpc('grant', { p_token: C.link.token, p_new: d.token, p_role: 'helper', p_ref: id, p_wrapped: await seal(d.kek, { key: C.link.key, name }) });
  await save({ id, t: 'help', name, code });
}
export async function stopHelper(x) { await rpc('revoke', { p_token: C.link.token, p_role: 'helper', p_ref: x.id }); await save({ ...x, d: 1 }); }
export const linkFor = (k, code) => `${location.origin}${location.pathname}#${k}-${code}`;

/* ---------- student ---------- */
export const P = { link: null, data: null, at: 0, state: 'idle' };
export async function initPortal() { P.link = (await meta.get('portal')) || null; if (P.link) { P.data = P.link.data; P.at = P.link.at; } return !!P.link; }
export async function openPortal(o) { P.link = { code: o.code, token: o.token, key: o.w.key, data: null, at: 0 }; await takePortal(o); }
async function takePortal(r) { if (r.data) { P.data = await unseal(P.link.key, r.data); P.at = Date.parse(r.at); P.link.data = P.data; P.link.at = P.at; } P.state = 'ok'; await meta.set('portal', P.link); emit(); }
export async function refreshPortal() { P.state = 'busy'; emit(); try { await takePortal(await rpc('open', { p_token: P.link.token })); } catch (e) { P.state = e.message === 'halaqa_denied' ? 'denied' : 'offline'; emit(); } }
export async function arrive(info) { await rpc('arrive', { p_token: P.link.token, p_day: today(), p_data: await seal(P.link.key, info) }); P.link.here = { day: today(), info }; await meta.set('portal', P.link); emit(); }
export async function leavePortal() { P.link = null; P.data = null; await meta.set('portal', null); }
