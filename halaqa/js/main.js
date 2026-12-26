import { html, render, useState, useEffect, useStore, L, S, setLang, applyLang, loadStore, store, emit, all, today, classes, eraseLocal, meta } from './core.js';
import { Q, loadQuran } from './quran.js';
import { Icon, Btn, IconBtn, Mark, Sheet, openSheet, toast, Field, ask, Empty } from './ui.js';
import { C, P, initCloud, initPortal, refreshPortal, openCode, joinSpace, openPortal, cloudError } from './cloud.js';
import { Today } from './today.js';
import { Students, Student } from './students.js';
import { Mushaf } from './mushaf.js';
import { Logs } from './logs.js';
import { Settings } from './settings.js';
import { Portal } from './portal.js';
import { RecordSheet } from './record.js';

let portal = false, arg = null, mine = false;
const go = (r, a = null) => { arg = a; const h = '#' + r + (a?.id ? '-' + a.id : ''); if (location.hash === h) emit2(); else { mine = true; location.hash = h; } scrollTo(0, 0); };
let emit2 = () => {};
const record = o => openSheet(RecordSheet, { ...o, go });

export const CodeSheet = ({ close, code: c0 }) => {
  const [c, setC] = useState(c0 || ''), [b, setB] = useState(false), [err, setE] = useState('');
  const run = async () => {
    setB(true); setE('');
    try {
      const o = await openCode(c);
      if (o.role === 'student') { if ((all('stu').length || C.on) && !(await ask(L('Show the student page here?', 'عرض صفحة الطالب هنا؟'), L('Your halaqa stays saved on this device. To come back to it, press "Remove from this device" at the end of the student page.', 'تبقى حلقتك محفوظة على هذا الجهاز. للعودة إليها اضغط «إزالة من هذا الجهاز» في آخر صفحة الطالب.'), L('Show it', 'عرض')))) { setB(false); return; } await openPortal(o); history.replaceState(null, '', location.pathname); location.reload(); return; }
      if (C.on && C.link.space === o.space) { close(); return; }
      if (all('stu').length || all('cls').length) { if (!(await ask(L('Replace what is on this device?', 'استبدال ما على هذا الجهاز؟'), C.on ? L('This device shows another halaqa. It is kept online, and you need its key to open it again.', 'يعرض هذا الجهاز حلقة أخرى. ستبقى محفوظة على الإنترنت وتحتاج إلى مفتاحها لفتحها.') : L('The classes and students on this device were never saved online. They will be deleted.', 'الحلقات والطلاب على هذا الجهاز غير محفوظين على الإنترنت، وسيتم حذفهم.'), L('Replace', 'استبدال'), 1))) { setB(false); return; } }
      await eraseLocal(); await meta.set('portal', null); await joinSpace(o); history.replaceState(null, '', location.pathname); location.reload();
    } catch (e) { setE(e.name === 'OperationError' ? L('This code is not valid.', 'هذا الرمز غير صحيح.') : cloudError(e)); }
    setB(false);
  };
  useEffect(() => { if (c0) run(); }, []);
  return html`<${Sheet} title=${L('Open with a code', 'الدخول برمز')} close=${close} foot=${html`<${Btn} kind="main" disabled=${b || c.replace(/\W/g, '').length < 10} onClick=${run}>${b ? L('Opening...', 'جارٍ الفتح...') : L('Open', 'فتح')}<//>`}><${Field} label=${L('Student, helper or teacher code', 'رمز الطالب أو المساعد أو المعلم')}><input class="inp codein" dir="ltr" autofocus autocapitalize="characters" autocomplete="off" spellcheck="false" value=${c} onInput=${e => setC(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); run(); } }} /><//>${err && html`<p class="err" role="alert">${err}</p>`}<//>`;
};
const Welcome = ({ start }) => html`<div class="welcome"><div class="wtop"><span class="brand"><${Mark} s=${34} />${L('Halaqa', 'حلقة')}</span><button type="button" class="tlink" onClick=${() => setLang(L('ar', 'en'))}>${L('العربية', 'English')}</button></div><div class="wmid"><${Mark} s=${132} /><h1>${L('Your halaqa, kept in order', 'حلقتك مرتبة كل يوم')}</h1><p>${L('Record hifz and review, and the pages, absences and daily log are done for you. Free, and it works without internet.', 'سجّل الحفظ والمراجعة، وتُحسب لك الصفحات والغياب ويُكتب السجل اليومي. مجاني ويعمل بدون إنترنت.')}</p><div class="wbtn"><${Btn} kind="main" onClick=${start}>${L('I am a teacher, start', 'أنا معلم، ابدأ')}<//><${Btn} onClick=${() => openSheet(CodeSheet)}>${L('I have a code', 'لدي رمز')}<//></div></div></div>`;

const TABS = () => (portal ? [['portal', 'log', L('My page', 'صفحتي')], ['mushaf', 'quran', L('Quran', 'المصحف')]] : [['today', 'today', L('Today', 'اليوم')], ['students', 'students', L('Students', 'الطلاب')], ['mushaf', 'quran', L('Quran', 'المصحف')], ['log', 'log', L('Log', 'السجل')]]);
function App() {
  useStore(); const [, r] = useState(0); emit2 = () => r(n => n + 1); const [started, setStarted] = useState(() => { try { return localStorage.getItem('hq-go') === '1'; } catch { return false; } });
  useEffect(() => { const f = () => { const m = location.hash.match(/^#([sht])-([\w-]{10,})$/); if (m) { history.replaceState(null, '', location.pathname); openSheet(CodeSheet, { code: m[2] }); } r(n => n + 1); }; f(); const back = () => { if (mine) mine = false; else arg = null; scrollTo(0, 0); }; addEventListener('hashchange', f); addEventListener('popstate', back); return () => { removeEventListener('hashchange', f); removeEventListener('popstate', back); }; }, []);
  const [route, id] = [location.hash.slice(1).split('-')[0], location.hash.slice(1).split('-').slice(1).join('-')]; const tabs = TABS(); const cur = tabs.some(t => t[0] === route) || (!portal && ['student', 'settings'].includes(route)) ? route : tabs[0][0];
  if (!portal && !started && !all('cls').length && !C.on) return html`<${Welcome} start=${() => { try { localStorage.setItem('hq-go', '1'); } catch { /* private mode */ } setStarted(true); }} />`;
  return html`<header class="bar"><a class="brand" href=${'#' + tabs[0][0]}><${Mark} s=${30} /><span>${L('Halaqa', 'حلقة')}</span></a><nav class="tabs" aria-label=${L('Main', 'الرئيسية')}>${tabs.map(([k, i, t]) => html`<a key=${k} href=${'#' + k} aria-current=${cur === k || (k === 'students' && cur === 'student') ? 'page' : null}><${Icon} n=${i} /><span>${t}</span></a>`)}</nav>${!portal && html`<div class="bend">${C.on && html`<span class=${'cstate ' + C.state} title=${C.state === 'ok' ? L('Saved online', 'محفوظ على الإنترنت') : C.state === 'busy' ? L('Saving', 'جارٍ الحفظ') : L('Waiting for internet', 'بانتظار الإنترنت')}><${Icon} n="cloud" s=${20} /></span>`}<a class="ibtn" href="#settings" aria-label=${L('Settings', 'الإعدادات')} title=${L('Settings', 'الإعدادات')}><${Icon} n="gear" /></a></div>`}</header>
  ${store.fail && html`<p class="err top" role="alert">${L('This browser is not saving data. Private browsing or full storage can cause it. Open the app in a normal window.', 'هذا المتصفح لا يحفظ البيانات. قد يكون السبب التصفح الخاص أو امتلاء الذاكرة. افتح التطبيق في نافذة عادية.')}</p>`}
  ${C.state === 'denied' && html`<p class="err top" role="alert">${L('The teacher stopped this helper code.', 'أوقف المعلم رمز المساعد هذا.')}</p>`}
  <main class=${'v-' + cur}>${cur === 'today' ? html`<${Today} go=${go} record=${record} />` : cur === 'students' ? html`<${Students} go=${go} />` : cur === 'student' ? html`<${Student} key=${id} id=${id} go=${go} record=${record} />` : cur === 'mushaf' ? html`<${Mushaf} go=${go} arg=${arg} record=${record} own=${portal ? P.data || { mis: [], pn: [] } : null} />` : cur === 'log' ? html`<${Logs} go=${go} record=${record} />` : cur === 'settings' ? html`<${Settings} go=${go} />` : html`<${Portal} go=${go} />`}</main>`;
}
(async () => {
  applyLang(); const root = document.getElementById('app');
  try { await Promise.all([loadStore(), loadQuran()]); } catch (e) { console.error(e); render(html`<${Empty} title=${L('The app could not load', 'تعذّر تحميل التطبيق')} text=${L('Check the internet once, then open it again. After the first time it works offline.', 'تحقق من الاتصال ثم أعد الفتح. بعد المرة الأولى يعمل بدون إنترنت.')}><${Btn} kind="main" onClick=${() => location.reload()}>${L('Try again', 'إعادة المحاولة')}<//><//>`, root); return; }
  portal = await initPortal(); if (!portal) await initCloud(); else { refreshPortal(); document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshPortal(); }); }
  root.textContent = ''; render(html`<${App} />`, root);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
