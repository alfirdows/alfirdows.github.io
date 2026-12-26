// The daily log: copy, edit by hand, and see what changed and when.
import { html, useState, useEffect, useStore, L, cm, all, get, recBox, save, remove, today, students, classes, fmtTime, shortDate } from './core.js';
import { rangeText, pagesText, Q } from './quran.js';
import { logText, logTable, logId, dayRows, ST, KIND, gradeText, isHeld } from './log.js';
import { Icon, Btn, IconBtn, Seg, copy, toast, DateNav, Empty, ask } from './ui.js';
import { pickClass, ClassTabs } from './today.js';

const val = (t, o) => {
  if (!o) return ''; if (t === 'exc') return `${shortDate(o.from)}${o.to !== o.from ? ` - ${shortDate(o.to)}` : ''}${o.reason ? `${cm()}${o.reason}` : ''}`; if (t === 'off') return o.reason || L('No class', 'لا توجد حلقة'); if (t === 'logt') return '';
  return [KIND(o.kind), o.f && rangeText(o.f, o.e), o.f && pagesText(o.pages), o.grade != null && `${L('score', 'الدرجة')} ${o.grade}`, o.note].filter(Boolean).join(cm());
};
const what = h => { const k = { ent: L('Reading', 'قراءة'), exc: L('Excuse', 'عذر'), off: L('No class', 'إلغاء الحلقة'), logt: L('Log text', 'نص السجل') }[h.rt]; return `${k}: ${!h.a ? L('added', 'إضافة') : !h.b ? L('removed', 'حذف') : L('changed', 'تعديل')}`; };
export const History = ({ list }) => html`<ul class="hist">${list.map(h => html`<li key=${h.id}><b>${recBox(h.stu)?.name || ''}</b> <span>${what(h)}</span><small>${fmtTime(h.u)}${cm()}${h.by}</small>${h.a && val(h.rt, h.a) && html`<p class="was"><span>${L('Before', 'قبل')}:</span> ${val(h.rt, h.a)}</p>`}${h.b && val(h.rt, h.b) && html`<p><span>${h.a ? L('Now', 'بعد') : ''}${h.a ? ': ' : ''}</span>${val(h.rt, h.b)}</p>`}${h.rt === 'logt' && h.a && html`<details><summary>${L('See the earlier text', 'عرض النص السابق')}</summary><p class="pre">${h.a.text}</p></details>`}</li>`)}</ul>`;

export function Logs({ go, record }) {
  useStore(); const [date, setDate] = useState(today()); const [cid, setCid] = useState(() => pickClass(today())); const [mode, setM] = useState('text'); const [ed, setEd] = useState(null); const [n, setN] = useState(15);
  const cls = get(cid) || classes()[0]; useEffect(() => { setEd(null); setN(15); }, [date, cid]);
  if (!cls) return html`<${Empty} title=${L('Your daily log appears here', 'يظهر هنا السجل اليومي')} text=${L('Add a class first. The log then writes itself.', 'أضف حلقة أولاً، ثم يُكتب السجل تلقائياً.')}><${Btn} kind="main" onClick=${() => go('today')}>${L('Go to Today', 'الذهاب إلى اليوم')}<//><//>`;
  const auto = logText(cls, date), saved = get(logId(cls.id, date)); const text = mode === 'table' ? logTable(cls, date) : saved?.text ?? auto; const stale = saved && saved.base !== auto;
  const rows = dayRows(cls, date); const ids = new Set(rows.map(r => r.s.id));
  const hist = all('his').filter(h => (h.cls ? h.cls === cls.id : ids.has(h.stu)) && (h.rt === 'exc' ? [h.a, h.b].some(x => x && x.from <= date && x.to >= date) : h.date === date)).sort((a, b) => b.u - a.u);
  const table = text.split('\n').map(r => r.split('\t'));
  return html`<div class="logp"><${DateNav} date=${date} set=${setDate} max=${today()} /><${ClassTabs} date=${date} value=${cls.id} set=${setCid} />
  <div class="lgrid"><section class="paper"><div class="sh"><${Seg} label=${L('Format', 'الصيغة')} value=${mode} options=${[['text', L('Message', 'رسالة')], ['table', L('Table', 'جدول')]]} onChange=${m => { setM(m); setEd(null); }} />${mode === 'text' && ed == null && html`<button type="button" class="tlink" onClick=${() => setEd(text)}>${L('Edit text', 'تعديل النص')}</button>`}</div>
    ${stale && mode === 'text' && ed == null && html`<div class="info"><span>${L('You edited this text by hand, and the records changed after that.', 'عدّلت هذا النص يدوياً ثم تغيّرت السجلات.')}</span><button type="button" class="tlink" onClick=${() => remove(saved)}>${L('Write it again from the records', 'إعادة كتابته من السجلات')}</button></div>`}
    ${ed != null ? html`<textarea class="inp" rows="16" dir="auto" aria-label=${L('Log text', 'نص السجل')} value=${ed} onInput=${e => setEd(e.target.value)}></textarea><div class="two"><${Btn} onClick=${() => setEd(null)}>${L('Cancel', 'إلغاء')}<//><${Btn} kind="main" onClick=${() => { save({ id: logId(cls.id, date), t: 'logt', cls: cls.id, date, text: ed, base: auto }); setEd(null); toast(L('Log saved', 'تم حفظ السجل')); }}>${L('Save text', 'حفظ النص')}<//></div>`
      : html`${mode === 'table' ? html`<div class="scroll"><table><thead><tr>${table[0].map((c, i) => html`<th key=${i}>${c}</th>`)}</tr></thead><tbody>${table.slice(1).map((r, j) => html`<tr key=${j}>${r.map((c, i) => html`<td key=${i}>${c}</td>`)}</tr>`)}</tbody></table></div><p class="hint">${L('Paste it into Excel, Google Sheets or a portal table.', 'الصقه في إكسل أو جداول جوجل أو جدول البوابة.')}</p>` : html`<p class="pre logtext" dir="auto">${text}</p>`}<${Btn} kind="main" icon="copy" onClick=${() => copy(text, L('Copied. Paste it in your portal.', 'تم النسخ. الصقه في بوابة المدرسة.'))}>${mode === 'table' ? L('Copy table', 'نسخ الجدول') : L('Copy log', 'نسخ السجل')}<//>`}</section>
  <div><section><h2>${L('Correct a record', 'تصحيح سجل')}</h2><ul class="people">${rows.map(r => html`<li key=${r.s.id}><button type="button" class="row" onClick=${() => record(r.es.length === 1 ? { edit: r.es[0].id } : { stu: r.s.id, cls: cls.id, date })}><span class="nm"><b>${r.s.name}</b><small class=${'st-' + r.st}>${ST(r.st) === '-' ? L('No class day', 'ليس يوم حلقة') : ST(r.st)}</small></span><strong>${r.es.map(gradeText).filter(Boolean).join(cm())}</strong></button></li>`)}</ul></section>
  <section><h2>${L('What changed', 'سجل التغييرات')} <span class="n">${hist.length}</span></h2>${hist.length ? html`<${History} list=${hist.slice(0, n)} />` : html`<p class="quiet">${L('No changes on this day yet.', 'لا توجد تغييرات في هذا اليوم.')}</p>`}${hist.length > n && html`<${Btn} onClick=${() => setN(n + 30)}>${L('Show older', 'عرض الأقدم')}<//>`}</section></div></div></div>`;
}
