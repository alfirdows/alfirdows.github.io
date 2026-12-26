// The Quran pages: tajweed colours, search, marking words, notes, practice.
import { html, useState, useEffect, useRef, useLayoutEffect, useStore, L, cm, S, prefs, all, get, save, remove, uid, today, students, cfg, matchName, normName } from './core.js';
import { Q, words, idx, sa, pageOf, juzOf, pageRange, sName, sNameAr, count, search, loadTajweed, rulesOf, wordRules, RULES, TCLASS, TNAME, quranUrl, refTxt, inRange } from './quran.js';
import { MK, KIND, misWords, correctionsText, entriesOf, grade, gradeText, mistakesOf } from './log.js';
import { Icon, Btn, IconBtn, Seg, Sheet, openSheet, toast, ShareRow, Field, ask } from './ui.js';

const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const HL = 'highlights' in (self.CSS || {}) && 'Highlight' in self;
const BASM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

/* One page. Words stay whole so letters join correctly; colours are painted over them. */
export function QuranPage({ page, marks = [], onWord, tajweed, hide, size, focus }) {
  const ref = useRef(); const [shown, setShown] = useState(() => new Set()); const [ok, setOk] = useState(false);
  useEffect(() => { if (tajweed) loadTajweed().then(() => setOk(true)).catch(() => toast(L('Tajweed colours could not load.', 'تعذّر تحميل ألوان التجويد.'))); }, [tajweed]);
  useEffect(() => setShown(new Set()), [page, hide]);
  const [a, b] = pageRange(page); const mk = new Map();
  marks.forEach(m => { const i = idx(m.s, m.a); for (let k = 0; k < (m.n || 1); k++) mk.set(i + ':' + (m.w + k), m); });
  useLayoutEffect(() => {
    if (!HL) return; const names = TCLASS.map(c => 'tj-' + c); names.forEach(n => CSS.highlights.delete(n)); if (!tajweed || !ok) return;
    const sets = {};
    for (let i = a; i <= b; i++) {
      const els = ref.current.querySelectorAll(`[data-i="${i}"]`); const ws = words(i); let p = 0; const at = ws.map(w => { const s = p; p += w.length + 1; return s; });
      for (const r of rulesOf(i)) { const c = RULES[r.rule].c; if (!c) continue; ws.forEach((w, k) => { if (hide && !shown.has(i + ':' + k)) return; const s = Math.max(0, r.at - at[k]), e = Math.min(w.length, r.at + r.n - at[k]); if (s < e && els[k]?.firstChild) { let e2 = e; while (e2 < w.length && /[\u064B-\u065F\u06D6-\u06ED]/.test(w[e2]) && c !== 'silent') e2++; const g = document.createRange(); g.setStart(els[k].firstChild, s); g.setEnd(els[k].firstChild, e2); (sets[c] ||= []).push(g); } }); }
    }
    for (const c in sets) CSS.highlights.set('tj-' + c, new Highlight(...sets[c]));
    return () => names.forEach(n => CSS.highlights.delete(n));
  }, [page, tajweed, ok, hide, shown]);
  useEffect(() => { if (focus != null) ref.current.querySelector('.foc')?.scrollIntoView({ block: 'center' }); }, [focus, page]);
  const tap = (i, k) => { const id = i + ':' + k; if (hide && !shown.has(id)) { const n = new Set(shown); n.add(id); setShown(n); } else onWord?.(i, k); };
  const out = [];
  for (let i = a; i <= b; i++) {
    const [s, y] = sa(i); const sg = Q.marks[i] || [];
    if (y === 1) out.push(html`<div class="shead" key=${'h' + s}><span>سورة ${sNameAr(s)}</span></div>`, s !== 1 && s !== 9 && html`<div class="basm" key=${'b' + s}>${BASM}</div>`);
    out.push(html`<span class=${'ay' + (focus === i ? ' foc' : '')} key=${i}>${words(i).map((w, k) => {
      const m = mk.get(i + ':' + k), sig = sg.filter(x => x[0] === k); const pre = sig.find(x => x[1] === '۞');
      return html`${pre && html`<span class="rub" key=${'r' + k}>۞ </span>`}<span key=${k} data-i=${i} role=${onWord || hide ? 'button' : null} class=${'w' + (m ? ' m-' + m.k + (m.fixed ? ' fixed' : '') : '') + (hide && !shown.has(i + ':' + k) ? ' hid' : '')} onClick=${() => tap(i, k)}>${w}</span>${sig.filter(x => x[1] !== '۞').map(x => html`<span class="waqf">${x[1]}</span>`)} `;
    })}<a class="num" href=${quranUrl(s, y)} target="_blank" rel="noopener" aria-label=${L(`Ayah ${y} on Quran.com`, `الآية ${y} على Quran.com`)}>۝${ar(y)}</a> </span>`);
  }
  return html`<div class="qpage" lang="ar" dir="rtl" ref=${ref} style=${`--qs:${size}px`}>${out}</div>`;
}

/* ---------- finder ---------- */
const Finder = ({ close }) => {
  const [q, setQ] = useState(''), [r, setR] = useState(null);
  useEffect(() => { let on = true; const t = setTimeout(() => search(q).then(x => on && setR(x)).catch(() => on && setR({ surahs: [], ayat: [], total: 0 })), 120); return () => { on = false; clearTimeout(t); }; }, [q]);
  const list = q.trim() ? r?.surahs || [] : Array.from({ length: 114 }, (_, i) => i + 1);
  return html`<${Sheet} title=${L('Find in the Quran', 'بحث في القرآن')} close=${close}><input class="inp" type="search" autofocus placeholder=${L('Surah, page, 2:255, or Arabic words', 'سورة، صفحة، 2:255، أو كلمات من آية')} aria-label=${L('Search the Quran', 'بحث في القرآن')} value=${q} onInput=${e => setQ(e.target.value)} />
  <div class="slist">${q.trim() && r?.page && html`<button type="button" onClick=${() => close({ page: r.page })}><i><${Icon} n="quran" s=${18} /></i><span>${L('Page', 'صفحة')} ${r.page}</span></button>`}
  ${list.map(n => html`<button type="button" key=${n} onClick=${() => close({ page: pageOf(idx(n, 1)) })}><i>${n}</i><span>${sName(n)}</span><small>${L('page', 'صفحة')} ${pageOf(idx(n, 1))}</small></button>`)}
  ${q.trim() && r?.ayat.length > 0 && html`<p class="quiet">${L(`${r.total} ${r.total === 1 ? 'ayah' : 'ayat'}`, `عدد الآيات: ${r.total}`)}</p>${r.ayat.map(i => { const [s, y] = sa(i); return html`<button type="button" class="ares" key=${'a' + i} onClick=${() => close({ page: pageOf(i), focus: i })}><span lang="ar" dir="rtl" class="qt">${Q.text[i]}</span><small>${refTxt(s, y)}${cm()}${L('page', 'صفحة')} ${pageOf(i)}</small></button>`; })}`}
  ${q.trim() && r && !r.page && !list.length && !r.ayat.length && html`<p class="quiet">${L('Nothing found. Try fewer words, without harakat.', 'لا توجد نتائج. جرّب كلمات أقل وبدون تشكيل.')}</p>`}</div><//>`;
};
export const StudentPicker = ({ close }) => { const [q, setQ] = useState(''); const l = students().filter(s => matchName(s.name, q)); return html`<${Sheet} title=${L('Whose page is this?', 'لمن هذه الصفحة؟')} close=${close}><input class="inp" type="search" autofocus placeholder=${L('Search by name', 'بحث بالاسم')} aria-label=${L('Search by name', 'بحث بالاسم')} value=${q} onInput=${e => setQ(e.target.value)} /><div class="slist">${l.map(s => html`<button type="button" key=${s.id} onClick=${() => close(s.id)}><span>${s.name}</span><small>${s.cls.map(c => get(c)?.name).filter(Boolean).join(cm())}</small></button>`)}${!l.length && html`<p class="quiet">${L('No student with this name.', 'لا يوجد طالب بهذا الاسم.')}</p>`}</div><//>`; };

/* ---------- one marked word ---------- */
const WordSheet = ({ close, id }) => {
  useStore(); const m = get(id); const [note, setNote] = useState(m?.note || ''); if (!m) return null;
  const i = idx(m.s, m.a), left = words(i).length - m.w; const rules = [...new Set(Array.from({ length: m.n || 1 }, (_, k) => wordRules(i, m.w + k)).flat())];
  const done = () => { if (note.trim() !== (m.note || '')) save({ ...m, note: note.trim() }); close(); };
  return html`<${Sheet} title=${`${sName(m.s)} ${m.a}`} close=${done} foot=${html`<${Btn} icon="trash" onClick=${() => { remove(m); close(); toast(L('Mark removed', 'تم حذف العلامة'), { label: L('Undo', 'تراجع'), fn: () => save({ ...m, d: undefined }) }); }}>${L('Remove', 'حذف')}<//><${Btn} kind="main" onClick=${done}>${L('Save', 'حفظ')}<//>`}>
  <p class="bigword" lang="ar" dir="rtl">${misWords(m)}</p>
  <${Seg} label=${L('Kind of mistake', 'نوع الخطأ')} value=${m.k} options=${['h', 't', 'k'].map(k => [k, MK(k)])} onChange=${k => { prefs.set('hq-kind', k); save({ ...m, note: note.trim(), k }); }} />
  ${left > 1 && html`<div class="rrow"><span>${L('Words marked', 'عدد الكلمات')}</span><div class="step"><${IconBtn} icon="minus" label=${L('One word less', 'كلمة أقل')} disabled=${(m.n || 1) <= 1} onClick=${() => save({ ...m, note: note.trim(), n: (m.n || 1) - 1 })} /><b>${m.n || 1}</b><${IconBtn} icon="plus" label=${L('One word more', 'كلمة أكثر')} disabled=${(m.n || 1) >= left} onClick=${() => save({ ...m, note: note.trim(), n: (m.n || 1) + 1 })} /></div></div>`}
  <${Field} label=${L('Correct ruling or note', 'الحكم الصحيح أو ملاحظة')}><textarea class="inp" rows="5" dir="auto" value=${note} onInput=${e => setNote(e.target.value)}></textarea><//>
  ${rules.length > 0 && html`<div class="chips"><span class="hint">${L('Rules in this word. Tap to add:', 'أحكام هذه الكلمة. اضغط للإضافة:')}</span>${rules.map(r => html`<button type="button" class="chip" key=${r} onClick=${() => setNote(n => (n.trim() ? n.trim() + '\n' : '') + L(RULES[r].en, RULES[r].ar))}>${L(RULES[r].en, RULES[r].ar)}</button>`)}</div>`}
  <label class="tick"><input type="checkbox" checked=${!!m.fixed} onChange=${e => save({ ...m, note: note.trim(), fixed: e.target.checked ? 1 : 0 })} /><span>${L('Corrected now', 'تم تصحيحه')}</span></label><//>`;
};
const ReadMark = ({ close, m }) => html`<${Sheet} title=${`${sName(m.s)} ${m.a}`} close=${close}><p class="bigword" lang="ar" dir="rtl">${misWords(m)}</p><p><b class=${'tag t-' + m.k}>${MK(m.k)}</b></p>${m.note ? html`<p class="pre" dir="auto">${m.note}</p>` : html`<p class="quiet">${L('No note was written for this word.', 'لا توجد ملاحظة على هذه الكلمة.')}</p>`}<//>`;
const WordInfo = ({ close, i, k }) => { const r = wordRules(i, k); const [s, a] = sa(i); return html`<${Sheet} title=${refTxt(s, a)} close=${close}><p class="bigword" lang="ar" dir="rtl">${words(i)[k]}</p>${r.length ? html`<ul class="plain">${r.map(x => html`<li key=${x}><span class=${'dot c-' + (RULES[x].c || 'none')}></span>${L(RULES[x].en, RULES[x].ar)}</li>`)}</ul>` : html`<p class="quiet">${L('No tajweed rule is marked on this word.', 'لا يوجد حكم تجويد محدد على هذه الكلمة.')}</p>`}<a class="btn" href=${quranUrl(s, a)} target="_blank" rel="noopener"><${Icon} n="link" s=${20} /><span>${L('Open on Quran.com', 'فتح على Quran.com')}</span></a><//>`; };

const ViewSheet = ({ close, get: g, set }) => { const [, r] = useState(0); const v = g(); const up = o => { set(o); r(n => n + 1); }; return html`<${Sheet} title=${L('Reading options', 'خيارات القراءة')} close=${close}>
  <div class="rrow"><span>${L('Text size', 'حجم الخط')}</span><div class="step"><${IconBtn} icon="minus" label=${L('Smaller', 'أصغر')} disabled=${v.size <= 20} onClick=${() => up({ size: v.size - 2 })} /><b>${v.size}</b><${IconBtn} icon="plus" label=${L('Larger', 'أكبر')} disabled=${v.size >= 46} onClick=${() => up({ size: v.size + 2 })} /></div></div>
  <label class="tick"><input type="checkbox" checked=${v.taj} onChange=${e => up({ taj: e.target.checked })} /><span>${L('Tajweed colours', 'ألوان التجويد')}</span></label>
  ${v.taj && html`<ul class="legend">${TCLASS.map(c => html`<li key=${c}><span class=${'dot c-' + c}></span>${TNAME(c)}</li>`)}</ul>`}
  ${v.taj && !HL && html`<p class="quiet">${L('This browser is too old to show tajweed colours. Update it to see them.', 'هذا المتصفح قديم ولا يعرض ألوان التجويد. حدّثه لتظهر.')}</p>`}
  <p class="quiet">${L('Pages start and end where the 604-page Madinah print does. Lines break to fit your screen.', 'تبدأ الصفحات وتنتهي كما في طبعة المدينة ذات 604 صفحات، وتلتف الأسطر حسب شاشتك.')}</p><//>`; };
const Listen = ({ close, s }) => html`<${Sheet} title=${L('Listen', 'استماع')} close=${close}><p>${L('Sheikh Ibrahim Al-Akhdar recites the whole Quran on this outside website. It opens in a new tab and needs internet.', 'تلاوة الشيخ إبراهيم الأخضر للقرآن كاملاً على هذا الموقع الخارجي. يفتح في نافذة جديدة ويحتاج إلى إنترنت.')}</p><p class="quiet">${L('This app does not hold the recordings, because their owner has not given written permission yet.', 'لا يحتوي التطبيق على التسجيلات لأن صاحب الحقوق لم يعطِ إذناً مكتوباً بعد.')}</p><a class="btn main" target="_blank" rel="noopener" href="https://www.assabile.com/ibrahim-al-akhdar-16/ibrahim-al-akhdar.htm"><${Icon} n="sound" s=${20} /><span>${L('Open the recitation', 'فتح التلاوة')}</span></a><a class="btn" target="_blank" rel="noopener" href=${`https://quran.com/${s}`}><span>${L(`${sName(s)} on Quran.com`, `${sName(s)} على Quran.com`)}</span></a><//>`;
export const SendSheet = ({ close, stu, list, notes }) => { const [t, setT] = useState(() => correctionsText(stu.name, list, notes)); return html`<${Sheet} title=${L('Send corrections', 'إرسال التصحيحات')} close=${close} wide foot=${html`<${ShareRow} text=${t} />`}><${Field} label=${L('You can edit this before sending', 'يمكنك التعديل قبل الإرسال')}><textarea class="inp" rows="13" dir="auto" value=${t} onInput=${e => setT(e.target.value)}></textarea><//><//>`; };

/* ---------- the screen ---------- */
export function Mushaf({ go, arg, record, own }) {
  useStore();
  const [page, setPage] = useState(() => arg?.page || +prefs.get('hq-page') || 1); const [focus, setFocus] = useState(arg?.focus ?? null);
  const [stu, setStu] = useState(arg?.stu || null); const [hide, setHide] = useState(false); const [v, setV] = useState({ size: +prefs.get('hq-size') || (innerWidth < 500 ? 27 : 32), taj: prefs.get('hq-taj') !== '0' });
  const V = useRef(v); V.current = v;
  useEffect(() => { if (arg) { if (arg.page) setPage(arg.page); setFocus(arg.focus ?? null); if ('stu' in arg) setStu(arg.stu); } }, [arg]);
  useEffect(() => { prefs.set('hq-page', page); }, [page]);
  const turn = n => { const p = Math.min(604, Math.max(1, page + n)); if (p !== page) { setPage(p); setFocus(null); scrollTo(0, 0); } };
  const T = useRef(turn); T.current = turn;
  useEffect(() => { const k = e => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('.sheet')) return; if (e.key === 'ArrowLeft') T.current(1); if (e.key === 'ArrowRight') T.current(-1); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const tch = useRef(null); const S1 = stu && get(stu); const [a, b] = pageRange(page); const [sn] = sa(a);
  const marks = own ? own.mis.filter(m => !m.fixed) : S1 ? all('mis').filter(m => m.stu === stu) : [];
  const here = marks.filter(m => { const i = idx(m.s, m.a); return i >= a && i <= b; }).sort((x, y) => idx(x.s, x.a) - idx(y.s, y.a) || x.w - y.w);
  const noteId = `pn:${stu}:${page}`; const pn = S1 && get(noteId); const [txt, setTxt] = useState(''); useEffect(() => setTxt(pn?.text || ''), [noteId, pn?.text]);
  const ent = S1 && entriesOf(stu, today()).filter(e => e.f).reverse().find(e => { for (let i = a; i <= b; i++) if (inRange(e, i)) return true; return false; });
  const onWord = (i, k) => {
    const [s, y] = sa(i);
    if (own) { const m = here.find(m => m.s === s && m.a === y && k >= m.w && k < m.w + (m.n || 1)); return openSheet(m ? ReadMark : WordInfo, m ? { m } : { i, k }); }
    if (!S1) return openSheet(WordInfo, { i, k });
    let m = here.find(m => m.s === s && m.a === y && k >= m.w && k < m.w + (m.n || 1));
    if (!m) { m = { id: 'm' + uid(), t: 'mis', stu, date: today(), s, a: y, w: k, n: 1, k: prefs.get('hq-kind') || 'h', note: '', fixed: 0 }; save(m); }
    openSheet(WordSheet, { id: m.id });
  };
  const send = () => { const open = marks.filter(m => !m.fixed); const td = open.filter(m => m.date === today()); const list = td.length ? td : open; openSheet(SendSheet, { stu: S1, list, notes: all('pn').filter(n => n.stu === stu && (!td.length || n.date === today() || n.page === page)) }); };
  const kindBtn = k => record({ stu, kind: k, f: sa(a), e: sa(b), m: 'p' });
  return html`<div class="mush"><div class="mtop"><button type="button" class="where" onClick=${async () => { const r = await openSheet(Finder); if (r) { setPage(r.page); setFocus(r.focus ?? null); scrollTo(0, 0); } }}><${Icon} n="search" s=${20} /><span><b>${sName(sn)}</b><small>${L('Page', 'صفحة')} ${page}${cm()}${L('juz', 'جزء')} ${juzOf(a)}</small></span></button>
    <${IconBtn} icon="sound" label=${L('Listen', 'استماع')} onClick=${() => openSheet(Listen, { s: sn })} /><${IconBtn} icon="eye" label=${L('Practice: hide the words', 'مراجعة: إخفاء الكلمات')} aria-pressed=${hide} onClick=${() => { setHide(!hide); if (!hide) toast(L('Words are hidden. Recite, then tap a word to check it.', 'أُخفيت الكلمات. اقرأ ثم اضغط الكلمة للتحقق.')); }} /><${IconBtn} icon="text" label=${L('Reading options', 'خيارات القراءة')} onClick=${() => openSheet(ViewSheet, { get: () => V.current, set: o => { const n = { ...V.current, ...o }; V.current = n; setV(n); prefs.set('hq-size', n.size); prefs.set('hq-taj', n.taj ? '1' : '0'); } })} /></div>
  ${!own && html`<div class="whose">${S1 ? html`<span>${L('Marking for', 'التصحيح لـ')} <b>${S1.name}</b></span><button type="button" class="tlink" onClick=${() => setStu(null)}>${L('Stop', 'إنهاء')}</button>` : html`<button type="button" class="tlink" onClick=${async () => { const id = await openSheet(StudentPicker); if (id) setStu(id); }}>${L('Choose a student to mark mistakes', 'اختر طالباً لتحديد الأخطاء')}</button>`}</div>`}
  <div class="mgrid"><div onTouchStart=${e => { tch.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }} onTouchEnd=${e => { if (!tch.current) return; const dx = e.changedTouches[0].clientX - tch.current[0], dy = e.changedTouches[0].clientY - tch.current[1]; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) turn(dx > 0 ? 1 : -1); }}>
    <${QuranPage} page=${page} marks=${here} onWord=${onWord} tajweed=${v.taj} hide=${hide} size=${v.size} focus=${focus} />
    <nav class="turn" dir="rtl" aria-label=${L('Turn the page', 'تقليب الصفحات')}><${Btn} icon="next" onClick=${() => turn(-1)} disabled=${page <= 1}>${L('Previous', 'السابقة')}<//><span>${page}</span><${Btn} icon="prev" class="rev" onClick=${() => turn(1)} disabled=${page >= 604}>${L('Next', 'التالية')}<//></nav></div>
  ${(S1 || (own && (here.length || own.pn.some(n => n.page === page)))) && html`<aside class="side">
    ${S1 && html`<div class="scorebox">${ent ? html`<div><small>${KIND(ent.kind)}${cm()}${L('today', 'اليوم')}</small><strong>${gradeText(ent) || L('No score yet', 'لا توجد درجة')}</strong></div><${Btn} onClick=${() => record({ edit: ent.id })}>${L('Edit', 'تعديل')}<//>` : html`<div><small>${L('Save this page as', 'سجّل هذه الصفحة')}</small></div><div class="two"><${Btn} onClick=${() => kindBtn('hifz')}>${KIND('hifz')}<//><${Btn} onClick=${() => kindBtn('review')}>${KIND('review')}<//></div>`}</div>`}
    <h3>${L('Mistakes on this page', 'أخطاء هذه الصفحة')} <span class="n">${here.filter(m => !m.fixed).length}</span></h3>
    ${here.length ? html`<ul class="mlist">${here.map(m => html`<li key=${m.id}><button type="button" onClick=${() => (own ? openSheet(ReadMark, { m }) : openSheet(WordSheet, { id: m.id }))}><b class=${'tag t-' + m.k}>${MK(m.k)}</b><span class="qt" lang="ar" dir="rtl">${misWords(m)}</span>${m.fixed ? html`<small>${L('Corrected', 'تم تصحيحه')}</small>` : ''}${m.note && html`<em dir="auto">${m.note}</em>`}</button></li>`)}</ul>` : html`<p class="quiet">${L('Tap a word to mark it.', 'اضغط على الكلمة لتحديدها.')}</p>`}
    ${S1 ? html`<${Field} label=${L('Notes and rulings for this page', 'ملاحظات وأحكام هذه الصفحة')}><textarea class="inp" rows="6" dir="auto" value=${txt} onInput=${e => setTxt(e.target.value)} onBlur=${() => { if (txt.trim() !== (pn?.text || '')) save({ id: noteId, t: 'pn', stu, page, text: txt.trim(), date: today() }); }}></textarea><//>
    <${Btn} kind="main" icon="send" onClick=${send} disabled=${!marks.some(m => !m.fixed) && !all('pn').some(n => n.stu === stu && n.text)}>${L('Send corrections', 'إرسال التصحيحات')}<//>` : own.pn.filter(n => n.page === page).map(n => html`<p class="pre note" dir="auto">${n.text}</p>`)}</aside>`}
  </div></div>`;
}
