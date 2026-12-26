// The sheet where a student's reading is entered, plus excuses.
import { html, useState, useStore, L, cm, S, all, get, save, remove, uid, today, cfg, classes, students, classDays, weekday, shortDate } from './core.js';
import { Q, idx, sName, rangeText, pagesText, countPages, sa, pageOf, count, juzOf } from './quran.js';
import { KIND, entriesOf, nextPortion, lastEntry, grade, gradeText, autoGrade, mistakesOf, finished, queueId, excuseFor } from './log.js';
import { Icon, Btn, IconBtn, Seg, Sheet, openSheet, toast, Field, RangePicker, PageGlyphs, celebrate, ask } from './ui.js';

const num = x => { const n = parseFloat(String(x).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,،٫]/g, '.')); return Number.isFinite(n) ? n : null; };
const plan = (stu, kind) => {
  if (kind === 'hifz') { const n = nextPortion(stu); const f = n || [114, 1]; return { f, e: [f[0], Math.min(count(f[0]), f[1] + 9)] }; }
  const r = lastEntry(stu, 'review'), hz = lastEntry(stu, 'hifz'); const f = r ? (r.e[1] < count(r.e[0]) ? [r.e[0], r.e[1] + 1] : r.f[0] > r.e[0] ? [Math.max(1, r.e[0] - 1), 1] : [Math.min(114, r.e[0] + 1), 1]) : hz ? [hz.f[0], 1] : [114, 1];
  return { f, e: [f[0], count(f[0])] };
};

/* o: { stu, cls, date, kind?, f?, e?, m?, edit? } */
export const RecordSheet = ({ close, go, ...o }) => {
  useStore();
  const old = o.edit && get(o.edit); const stu = get(old?.stu || o.stu), date = old?.date || o.date || today();
  const mine = classes().filter(c => stu.cls.includes(c.id));
  const guess = old?.cls || o.cls || (mine.find(c => classDays(c, date).includes(weekday(date))) || mine[0])?.id;
  const [cls, setCls] = useState(guess); const [id, setId] = useState(old?.id || null);
  const init = k => (o.f && k === (o.kind || 'hifz') ? { m: o.m || 'a', f: o.f, e: o.e } : { m: 'a', ...plan(stu.id, k) });
  const [kind, setKind] = useState(old?.kind || o.kind || 'hifz'); const [r, setR] = useState(old?.f ? { m: old.m || 'a', f: old.f, e: old.e } : init(old?.kind || o.kind || 'hifz'));
  const [g, setG] = useState(old?.grade ?? null); const [note, setNote] = useState(old?.note || ''); const [err, setErr] = useState('');
  const day = entriesOf(stu.id, date).filter(e => e.id !== id); const max = cfg().max;
  const probe = kind === 'here' ? { kind } : { stu: stu.id, date, kind, f: r.f, e: r.e }; const auto = probe.f ? autoGrade(probe) : null; const nm = probe.f ? mistakesOf(probe).length : 0;
  const commit = async () => {
    if (g != null && (g < 0 || g > max)) { setErr(L(`The score must be between 0 and ${max}.`, `يجب أن تكون الدرجة بين 0 و ${max}.`)); return null; }
    const e = { ...(id ? get(id) : { id: 'e' + uid(), t: 'ent', stu: stu.id, date }), cls, kind, note: note.trim(), grade: g };
    if (kind === 'here') { delete e.f; delete e.e; delete e.m; e.pages = 0; e.grade = null; } else Object.assign(e, { f: r.f, e: r.e, m: r.m, pages: countPages(r.f, r.e) });
    if (kind !== 'here') entriesOf(stu.id, date, cls).filter(x => x.kind === 'here' && x.id !== e.id).forEach(x => remove(x));
    const q = get(queueId(cls, date)); if (date === today() && !q?.items?.includes(stu.id)) save({ id: queueId(cls, date), t: 'q', items: [...(q?.items || []), stu.id] });
    save(e); setId(e.id);
    if (!old && navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    return e;
  };
  const doneMsg = e => { const f = old ? [] : finished(e); if (f.length) celebrate(L(`${stu.name} finished ${f.map(sName).join(', ')}`, `${stu.name}: ختم ${f.map(sName).join(cm())}`), L('May Allah accept it', 'تقبّل الله')); else toast(L(`Saved for ${stu.name}`, `تم الحفظ: ${stu.name}`)); };
  const saveIt = async () => { const e = await commit(); if (e) { doneMsg(e); close(e); } };
  const more = async () => { const e = await commit(); if (!e) return; doneMsg(e); const k = kind === 'hifz' ? 'review' : 'hifz'; setId(null); setKind(k); setR({ m: 'a', ...plan(stu.id, k) }); setG(null); setNote(''); };
  const mark = async () => { const e = await commit(); if (e) { close(e); go('mushaf', { page: pageOf(idx(...e.f)), stu: stu.id }); } };
  const x = excuseFor(stu.id, date);
  return html`<${Sheet} title=${stu.name} close=${close} foot=${html`${id && html`<${Btn} icon="trash" onClick=${() => { const e = get(id); remove(e); close(); toast(L('Entry removed', 'تم حذف السجل'), { label: L('Undo', 'تراجع'), fn: () => save({ ...e, d: undefined }) }); }}>${L('Remove', 'حذف')}<//>`}<${Btn} kind="main" onClick=${saveIt}>${L('Save', 'حفظ')}<//>`}>
    <p class="quiet">${shortDate(date)}${mine.length > 1 ? '' : cm() + (get(cls)?.name || '')}</p>
    ${mine.length > 1 && html`<${Seg} label=${L('Class', 'الحلقة')} value=${cls} options=${mine.map(c => [c.id, c.name])} onChange=${setCls} />`}
    ${x && html`<p class="info">${L('There is an excuse for this day. Saving a reading counts as present.', 'يوجد عذر لهذا اليوم. حفظ القراءة يحتسب حضوراً.')}</p>`}
    ${day.length > 0 && html`<ul class="had">${day.map(e => html`<li key=${e.id}><b>${KIND(e.kind)}</b> ${e.f ? `${rangeText(e.f, e.e)}${cm()}${pagesText(e.pages)}` : ''} ${gradeText(e)}<button type="button" class="tlink" onClick=${() => { close(); openSheet(RecordSheet, { edit: e.id, go }); }}>${L('Edit', 'تعديل')}</button></li>`)}</ul>`}
    <${Seg} label=${L('What was read', 'نوع القراءة')} value=${kind} options=${['hifz', 'review', 'here'].map(k => [k, KIND(k)])} onChange=${k => { if (k === kind) return; setKind(k); if (k !== 'here' && !id) setR(init(k)); }} />
    ${kind !== 'here' && html`<${RangePicker} v=${r} set=${setR} />
    <div class="rrow score"><span>${L('Score', 'الدرجة')} <small>${L(`out of ${max}`, `من ${max}`)}</small></span><div class="step"><${IconBtn} icon="minus" label=${L('Lower', 'أقل')} onClick=${() => setG(Math.max(0, (g ?? auto ?? max) - .5))} /><input class="inp num" inputmode="decimal" aria-label=${L('Score', 'الدرجة')} placeholder=${auto ?? '-'} value=${g ?? ''} onInput=${e => { setErr(''); setG(e.target.value.trim() === '' ? null : num(e.target.value)); }} /><${IconBtn} icon="plus" label=${L('Higher', 'أعلى')} onClick=${() => setG(Math.min(max, g == null && auto == null ? max : (g ?? auto) + .5))} /></div></div>
    <p class="hint">${nm ? L(`${nm} marked ${nm === 1 ? 'mistake' : 'mistakes'} today. Leave the score empty to count it automatically (${auto}/${max}).`, `عدد الأخطاء المحددة اليوم: ${nm}. اترك الدرجة فارغة لتُحسب تلقائياً (${auto}/${max}).`) : L('Optional. Mark mistakes on the page and it is counted for you.', 'اختياري. حدّد الأخطاء على الصفحة وستُحسب لك.')}</p>`}
    ${err && html`<p class="err" role="alert">${err}</p>`}
    <${Field} label=${L('Note', 'ملاحظة')}><textarea class="inp" rows="2" dir="auto" value=${note} onInput=${e => setNote(e.target.value)}></textarea><//>
    ${kind !== 'here' && html`<div class="two"><${Btn} icon="quran" onClick=${mark}>${L('Mark mistakes', 'تحديد الأخطاء')}<//>${!old && html`<${Btn} icon="plus" onClick=${more}>${kind === 'hifz' ? L('Add review', 'إضافة مراجعة') : L('Add hifz', 'إضافة حفظ')}<//>`}</div>`}<//>`;
};

export const ExcuseSheet = ({ close, stu, id, date }) => {
  const old = id && get(id); const s = get(old?.stu || stu); const [a, setA] = useState(old?.from || date || today()), [b, setB] = useState(old?.to || date || today()), [t, setT] = useState(old?.reason || '');
  const quick = [L('Sick', 'مرض'), L('Travel', 'سفر'), L('Exams', 'اختبارات'), L('Family', 'ظرف عائلي')];
  return html`<${Sheet} title=${L(`Excuse for ${s.name}`, `عذر: ${s.name}`)} close=${close} foot=${html`${old && html`<${Btn} icon="trash" onClick=${() => { remove(old); close(); toast(L('Excuse removed', 'تم حذف العذر'), { label: L('Undo', 'تراجع'), fn: () => save({ ...old, d: undefined }) }); }}>${L('Remove', 'حذف')}<//>`}<${Btn} kind="main" onClick=${() => { save({ ...(old || { id: 'x' + uid(), t: 'exc', stu: s.id }), from: a, to: b < a ? a : b, reason: t.trim() }); toast(L('Excuse saved', 'تم حفظ العذر')); close(true); }}>${L('Save excuse', 'حفظ العذر')}<//>`}>
    <div class="two"><${Field} label=${L('First day', 'أول يوم')}><input class="inp" type="date" value=${a} onChange=${e => { if (e.target.value) { setA(e.target.value); if (b < e.target.value) setB(e.target.value); } }} /><//><${Field} label=${L('Last day', 'آخر يوم')}><input class="inp" type="date" min=${a} value=${b} onChange=${e => e.target.value && setB(e.target.value)} /><//></div>
    <${Field} label=${L('Reason', 'السبب')}><input class="inp" dir="auto" value=${t} onInput=${e => setT(e.target.value)} /><//>
    <div class="chips">${quick.map(q => html`<button type="button" class="chip" key=${q} onClick=${() => setT(q)}>${q}</button>`)}</div><//>`;
};
