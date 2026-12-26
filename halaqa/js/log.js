// Attendance rules, scores, and the texts the teacher copies.
import { L, all, get, cfg, students, classDays, weekday, today, fmtDate, shortDate } from './core.js';
import { rangeText, pagesText, inRange, idx, segs, words, quranUrl, sName, pageOf, nextAfter } from './quran.js';

export const KIND = k => ({ hifz: L('Hifz', 'حفظ'), review: L('Review', 'مراجعة'), here: L('Here, did not read', 'حاضر ولم يقرأ') })[k];
export const MK = k => ({ h: L('Hifz', 'حفظ'), t: L('Tajweed', 'تجويد'), k: L('Harakah', 'تشكيل') })[k];
export const entriesOf = (stu, date, cls) => all('ent').filter(e => e.stu === stu && (!date || e.date === date) && (!cls || e.cls === cls)).sort((a, b) => a.date.localeCompare(b.date) || a.c - b.c);
export const offId = (c, d) => `off:${c}:${d}`, queueId = (c, d) => `q:${c}:${d}`, logId = (c, d) => `log:${c}:${d}`;
export const excuseFor = (stu, date) => all('exc').find(x => x.stu === stu && x.from <= date && x.to >= date);
export const isHeld = (cls, date) => !get(offId(cls.id, date)) && (classDays(cls, date).includes(weekday(date)) || all('ent').some(e => e.cls === cls.id && e.date === date) || !!get(queueId(cls.id, date))?.items?.length);
export const inQueue = (stu, cls, date) => !!get(queueId(cls, date))?.items?.includes(stu);

/* The one rule: nothing entered on a class day = absent without excuse, unless an excuse covers that day.
   Being put on the turn list counts as present, even if there was no time to read. */
export function status(stu, cls, date) {
  if (entriesOf(stu.id, date, cls.id).length) return 'here';
  if (get(offId(cls.id, date))) return 'off';
  if (inQueue(stu.id, cls.id, date)) return 'here';
  if (date < stu.since || date > today() || !isHeld(cls, date)) return 'none';
  return excuseFor(stu.id, date) ? 'excused' : 'absent';
}

/* ---------- score ---------- */
export const mistakesOf = (ent) => all('mis').filter(m => m.stu === ent.stu && m.date === ent.date && inRange(ent, idx(m.s, m.a)));
export function autoGrade(ent) {
  const ms = ent.f ? mistakesOf(ent) : []; if (!ms.length) return null;
  const c = cfg(); return Math.max(0, Math.round((c.max - ms.reduce((s, m) => s + (+c.ded[m.k] || 0), 0)) * 100) / 100);
}
export const grade = ent => (ent.grade ?? autoGrade(ent));
export const gradeText = ent => { const g = grade(ent); return g == null ? '' : `${g}/${cfg().max}`; };

/* ---------- next portion ---------- */
export function lastEntry(stu, kind) { const l = entriesOf(stu).filter(e => e.kind === kind && e.f); return l[l.length - 1]; }
export function nextPortion(stu) {
  const l = entriesOf(stu).filter(e => e.kind === 'hifz' && e.f); const e = l[l.length - 1]; if (!e) return null;
  const p = l[l.length - 2];
  return nextAfter(e, p && p.e[0] > e.e[0]);
}

/* ---------- daily log ---------- */
export function dayRows(cls, date) {
  return students(cls.id).filter(s => s.since <= date || entriesOf(s.id, date, cls.id).length).map(s => ({ s, st: status(s, cls, date), es: entriesOf(s.id, date, cls.id), x: excuseFor(s.id, date) }));
}
const range = (e) => rangeText(e.f, e.e);
export function logText(cls, date) {
  const off = get(offId(cls.id, date)); const head = `${cls.name} | ${fmtDate(date)}`;
  if (off) return `${head}\n${L('No class today', 'لا توجد حلقة اليوم')}${off.reason ? `: ${off.reason}` : ''}`;
  const rows = dayRows(cls, date); const by = st => rows.filter(r => r.st === st);
  const here = by('here'), ex = by('excused'), ab = by('absent'); const o = [head, `${L('Present', 'الحضور')}: ${here.length} | ${L('Excused', 'غياب بعذر')}: ${ex.length} | ${L('Unexcused', 'غياب بدون عذر')}: ${ab.length}`];
  if (here.length) o.push('');
  here.forEach((r, i) => {
    o.push(`${i + 1}. ${r.s.name}`); if (!r.es.length) o.push(`   ${KIND('here')}`);
    r.es.forEach(e => { o.push(e.f ? `   ${KIND(e.kind)}: ${range(e)} (${pagesText(e.pages)})${gradeText(e) ? ` - ${L('Score', 'الدرجة')} ${gradeText(e)}` : ''}` : `   ${KIND('here')}`); if (e.note) o.push(`   ${L('Note', 'ملاحظة')}: ${e.note}`); });
  });
  if (ex.length) o.push('', `${L('Absent, excused', 'غياب بعذر')}:`, ...ex.map(r => `- ${r.s.name}${r.x.reason ? ` (${r.x.reason})` : ''}`));
  if (ab.length) o.push('', `${L('Absent, unexcused', 'غياب بدون عذر')}:`, ...ab.map(r => `- ${r.s.name}`));
  return o.join('\n');
}
export const ST = s => ({ here: L('Present', 'حاضر'), excused: L('Absent, excused', 'غائب بعذر'), absent: L('Absent, unexcused', 'غائب بدون عذر'), off: L('No class', 'لا توجد حلقة'), none: '-' })[s];
export function logTable(cls, date) {
  const cell = s => String(s ?? '').replace(/[\t\n\r]+/g, ' ');
  const out = [[L('Date', 'التاريخ'), L('Class', 'الحلقة'), L('Name', 'الاسم'), L('Attendance', 'الحضور'), L('Hifz', 'الحفظ'), L('Hifz pages', 'صفحات الحفظ'), L('Review', 'المراجعة'), L('Review pages', 'صفحات المراجعة'), L('Score', 'الدرجة'), L('Notes', 'ملاحظات')]];
  dayRows(cls, date).forEach(r => {
    const k = t => r.es.filter(e => e.kind === t); const sum = l => (l.length ? Math.round(l.reduce((n, e) => n + e.pages, 0) * 10) / 10 : '');
    out.push([date, cls.name, r.s.name, ST(r.st), k('hifz').map(range).join(' + '), sum(k('hifz')), k('review').map(range).join(' + '), sum(k('review')), r.es.map(gradeText).filter(Boolean).join(' + '), [r.x && r.st === 'excused' ? r.x.reason : '', r.st === 'here' && !r.es.some(e => e.f) ? KIND('here') : '', ...r.es.map(e => e.note)].filter(Boolean).join(' / ')]);
  });
  return out.map(r => r.map(cell).join('\t')).join('\n');
}

/* ---------- corrections to send ---------- */
export const misWords = m => words(idx(m.s, m.a)).slice(m.w, m.w + (m.n || 1)).join(' ');
export function correctionsText(name, list, notes) {
  const o = [L(`Corrections for ${name}`, `تصحيحات ${name}`), shortDate(today())];
  [...list].sort((a, b) => idx(a.s, a.a) - idx(b.s, b.a) || a.w - b.w).forEach((m, i) => {
    o.push('', `${i + 1}. ${sName(m.s)} ${m.a} (${L('page', 'صفحة')} ${pageOf(idx(m.s, m.a))}) - ${MK(m.k)}`, `   ﴿${misWords(m)}﴾`);
    if (m.note) o.push(`   ${m.note}`); o.push(`   ${quranUrl(m.s, m.a)}`);
  });
  notes.filter(n => n.text).sort((a, b) => a.page - b.page).forEach(n => o.push('', `${L('Notes on page', 'ملاحظات صفحة')} ${n.page}:`, n.text));
  return o.join('\n');
}

/* ---------- finished surahs, for the celebration ---------- */
export function finished(ent) {
  if (ent.kind !== 'hifz' || !ent.f) return [];
  const prev = all('ent').filter(e => e.stu === ent.stu && e.kind === 'hifz' && e.f && e.id !== ent.id && e.date <= ent.date);
  const has = new Set(); [ent, ...prev].forEach(e => segs(e.f, e.e).forEach(([a, b]) => { for (let i = a; i <= b; i++) has.add(i); }));
  const out = []; const lo = Math.min(ent.f[0], ent.e[0]), hi = Math.max(ent.f[0], ent.e[0]);
  for (let s = lo; s <= hi; s++) { let ok = inRange(ent, idx(s, 1)) || prev.length > 0; for (let i = idx(s, 1); ok && (i === idx(s, 1) || i < (s < 114 ? idx(s + 1, 1) : 6236)); i++) ok = has.has(i); if (ok) out.push(s); }
  return out;
}

/* ---------- what a student sees ---------- */
export function snapshot(stu) {
  const cl = stu.cls.map(get).filter(Boolean);
  const att = []; const from = stu.since;
  for (const c of cl) { let d = today(); for (let i = 0; i < 90 && d >= from; i++) { const st = d === today() && status(stu, c, d) === 'absent' ? 'none' : status(stu, c, d); if (st !== 'none' && st !== 'off') att.push([d, c.id, st]); const t = new Date(d + 'T12:00'); t.setDate(t.getDate() - 1); d = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; } }
  const np = nextPortion(stu.id);
  return {
    v: 1, name: stu.name, by: cfg().name, max: cfg().max, next: np,
    cls: cl.map(c => ({ id: c.id, name: c.name, sched: c.sched, time: c.time, link: c.link })),
    ent: entriesOf(stu.id).slice(-150).map(e => ({ id: e.id, date: e.date, kind: e.kind, f: e.f, e: e.e, pages: e.pages, g: grade(e), note: e.note })),
    mis: all('mis').filter(m => m.stu === stu.id).slice(-600).map(({ id, date, s, a, w, n, k, note, fixed }) => ({ id, date, s, a, w, n, k, note, fixed })),
    pn: all('pn').filter(n => n.stu === stu.id && n.text).map(({ page, text }) => ({ page, text })), att,
  };
}
