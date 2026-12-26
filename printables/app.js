/* Printables by Alfirdows. Original code, written for this site.
 * Everything a visitor enters is saved only in their own browser (localStorage). Nothing is sent anywhere.
 */
(function () {
  "use strict";

  /* ---------- Content ---------- */
  var EXPECTED_START = "2027-02-08"; /* 1 Ramadan 1448, astronomers' estimate. The real day depends on the moon sighting. */
  var PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

  /* Duas from the Quran. Arabic: checked letter by letter against two independent digital copies of the Quran.
     English: Marmaduke Pickthall's translation (1930), public domain in the United States. */
  var DUAS = [
    { ref: "2:201", topic: "Good in this life and the next",
      ar: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
      en: "Our Lord! Give unto us in the world that which is good and in the Hereafter that which is good, and guard us from the doom of Fire." },
    { ref: "2:286", topic: "When we forget or make mistakes",
      ar: "رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا",
      en: "Our Lord! Condemn us not if we forget, or miss the mark!" },
    { ref: "3:8", topic: "A steady heart",
      ar: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ",
      en: "Our Lord! Cause not our hearts to stray after Thou hast guided us, and bestow upon us mercy from Thy Presence. Lo! Thou, only Thou, art the Bestower." },
    { ref: "7:23", topic: "Asking forgiveness",
      ar: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
      en: "Our Lord! We have wronged ourselves. If thou forgive us not and have not mercy on us, surely we are of the lost!" },
    { ref: "14:40", topic: "Keeping up the prayer",
      ar: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
      en: "My Lord! Make me to establish proper worship, and some of my posterity (also); our Lord! and accept my prayer." },
    { ref: "14:41", topic: "Forgiveness for parents and believers",
      ar: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
      en: "Our Lord! Forgive me and my parents and believers on the day when the account is cast." },
    { ref: "17:24", topic: "Mercy for parents",
      ar: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
      en: "My Lord! Have mercy on them both as they did care for me when I was little." },
    { ref: "20:114", topic: "More knowledge",
      ar: "رَبِّ زِدْنِي عِلْمًا",
      en: "My Lord! Increase me in knowledge." },
    { ref: "21:87", topic: "In hard times",
      ar: "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
      en: "There is no Allah save Thee. Be Thou Glorified! Lo! I have been a wrong-doer." },
    { ref: "25:74", topic: "Family",
      ar: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
      en: "Our Lord! Vouchsafe us comfort of our wives and of our offspring, and make us patterns for (all) those who ward off (evil)." },
    { ref: "28:24", topic: "Asking for good",
      ar: "رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ",
      en: "My Lord! I am needy of whatever good Thou sendest down for me." }
  ];
  var SURAH = { 2: "Al-Baqarah", 3: "Al Imran", 7: "Al-A'raf", 14: "Ibrahim", 17: "Al-Isra", 20: "Ta-Ha", 21: "Al-Anbiya", 25: "Al-Furqan", 28: "Al-Qasas" };
  function quranLink(ref) { var p = ref.split(":"); return "https://quran.com/" + p[0] + "/" + p[1]; }

  /* ---------- Icons (original line icons) ---------- */
  var I = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.6 4 5.3v13c3-.7 6-.3 8 1.2 2-1.5 5-1.9 8-1.2v-13c-3-.7-6-.3-8 1.2z"/><path d="M12 6.5v13"/></svg>',
    card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 9h6M9 12.5h6M9 16h3.5"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V9M7 13.5l5-5 5 5M5 4h14"/></svg>'
  };

  /* ---------- Saved data (this device only) ---------- */
  var KEY = "alfirdows-printables-v1";
  var canSave = true;
  function blank() { return { v: 1, start: EXPECTED_START, days: {}, juz: [] }; }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && s.v === 1) return clean(s);
    } catch (e) { canSave = false; }
    return blank();
  }
  function clean(s) {
    var o = blank();
    if (typeof s.start === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.start)) o.start = s.start;
    if (s.days && typeof s.days === "object") {
      for (var k in s.days) {
        var n = +k, d = s.days[k];
        if (n >= 1 && n <= 30 && d && typeof d === "object") {
          o.days[n] = {
            fast: !!d.fast,
            p: [0, 1, 2, 3, 4].map(function (i) { return !!(d.p && d.p[i]); }),
            pages: Math.max(0, Math.min(604, Math.round(+d.pages || 0))),
            note: typeof d.note === "string" ? d.note.slice(0, 500) : ""
          };
        }
      }
    }
    if (Array.isArray(s.juz)) for (var j = 0; j < 30; j++) o.juz[j] = !!s.juz[j];
    return o;
  }
  var S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { if (canSave) { canSave = false; toast("This browser can't save. Your changes last until you close the page."); } }
  }
  function day(n) { return S.days[n] || (S.days[n] = { fast: false, p: [false, false, false, false, false], pages: 0, note: "" }); }

  /* ---------- Dates ---------- */
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function parse(iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function between(a, b) { return Math.round((midnight(b) - midnight(a)) / 864e5); }
  function longDate(d) { return MONTHS_LONG[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear(); }
  function shortDate(d) { return WD[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate(); }
  function todayNumber() { return between(parse(S.start), new Date()) + 1; } /* 1 = first day of Ramadan */

  /* ---------- Helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var toastTimer = 0;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function score(d) { if (!d) return 0; return (d.fast ? 1 : 0) + d.p.filter(Boolean).length; } /* out of 6 */
  function doneBanner(title, sub, play) {
    return '<div class="done' + (play ? " play" : "") + '" role="status"><span class="pulse"></span>' +
      '<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><path d="M12.5 20.5l5 5 10-10.5"/></svg>' +
      "<div><b>" + esc(title) + "</b><span>" + esc(sub) + "</span></div></div>";
  }

  /* ---------- Views ---------- */
  var main = $("#main");
  var selDay = null;

  function viewHome() {
    var start = parse(S.start), n = between(new Date(), start), t = todayNumber();
    var count;
    if (n > 0) count = '<div class="card count"><div class="num">' + n + '</div><p><b>' + (n === 1 ? "day" : "days") + " until Ramadan</b><br><span class=\"muted small\">Expected to begin " + esc(longDate(start)) + ". The exact day depends on the moon sighting.</span></p></div>";
    else if (t >= 1 && t <= 30) count = '<div class="card count"><div class="num">' + t + '</div><p><b>Day ' + t + " of Ramadan</b><br><span class=\"muted small\">Tap below to check off today.</span></p></div>";
    else count = "";
    return '<section class="view">' +
      '<p class="eyebrow">Ramadan ' + start.getFullYear() + "</p>" +
      "<h1>Calm pages for a focused Ramadan.</h1>" +
      '<p class="lead">Plan your fasts, track your Quran, and keep a few duas close. Free, private, and ready to print.</p>' +
      '<div class="row cta"><a class="btn btn-primary" href="#/ramadan">Open my planner</a></div>' +
      count +
      '<div class="section"><div class="cards three">' +
      tile("#/ramadan", I.cal, "Ramadan planner", "Fasts, five prayers and Quran pages, one day at a time.") +
      tile("#/quran", I.book, "Quran tracker", "Mark each juz as you finish it.") +
      tile("#/duas", I.card, "Duas from the Quran", "Eleven short duas with their meaning.") +
      "</div></div>" +
      '<div class="section card"><h3>Paper or screen, your choice</h3><p class="muted" style="margin:8px 0 16px">Every tool here prints cleanly on Letter paper, or saves as a PDF.</p><a class="btn btn-quiet" href="#/print">' + I.print + "See printables</a></div>" +
      '<ul class="list section small muted"><li>Saved only on this device. No sign-up.</li><li>No ads and no tracking.</li><li>Quran text links to Quran.com so you can check every verse.</li></ul>' +
      "</section>";
  }
  function tile(href, icon, title, text) {
    return '<a class="card tile" href="' + href + '"><span class="ic">' + icon + "</span><h3>" + esc(title) + "</h3><p>" + esc(text) + '</p><span class="go">Open</span></a>';
  }

  function viewRamadan(play) {
    var start = parse(S.start), t = todayNumber();
    if (selDay == null) selDay = t >= 1 && t <= 30 ? t : (t > 30 ? 30 : 1);
    var n = selDay, d = day(n), date = addDays(start, n - 1), full = score(d) === 6;
    var head;
    if (t < 1) head = '<p class="eyebrow">Ramadan planner</p><h1>Starts in ' + plural(1 - t, "day", "days") + ".</h1>" +
      '<p class="lead">You can try it now. Your entries stay on this device.</p>';
    else if (t > 30) head = '<p class="eyebrow">Ramadan planner</p><h1>Ramadan has ended.</h1><p class="lead">Your record is still saved here.</p>';
    else head = '<p class="eyebrow">Ramadan planner</p><h1>Day ' + t + ".</h1>";
    var prayers = PRAYERS.map(function (p, i) {
      return '<button type="button" class="prayer" data-pr="' + i + '" aria-pressed="' + d.p[i] + '"><span class="box">' + I.check + "</span>" + p + "</button>";
    }).join("");
    var grid = "";
    for (var i = 1; i <= 30; i++) {
      var sc = score(S.days[i]), cls = "cell" + (sc === 6 ? " full" : sc > 0 ? " part" : "") + (i === t ? " now" : "") + (i === n ? " sel" : "");
      grid += '<button type="button" class="' + cls + '" data-day="' + i + '" style="--p:' + Math.round(sc / 6 * 100) + '%" aria-label="Day ' + i + ", " + sc + ' of 6 done">' + i + "</button>";
    }
    return '<section class="view">' + head +
      '<div class="card section" id="dayCard">' +
      '<div class="today-head"><div><h2>Day ' + n + '</h2><p class="muted small" style="margin:4px 0 0">' + esc(shortDate(date)) + (n === t ? " · Today" : "") + "</p></div>" +
      '<div class="daynav"><button type="button" class="iconbtn" data-step="-1" aria-label="Previous day"' + (n <= 1 ? " disabled" : "") + ">" + I.left + '</button><button type="button" class="iconbtn" data-step="1" aria-label="Next day"' + (n >= 30 ? " disabled" : "") + ">" + I.right + "</button></div></div>" +
      '<div class="checks"><button type="button" class="check" id="fastBtn" aria-pressed="' + d.fast + '"><span class="box">' + I.check + "</span>I fasted today</button></div>" +
      '<p class="label">Prayers</p><div class="prayers">' + prayers + "</div>" +
      '<p class="label">Quran pages read</p><div class="stepper"><button type="button" class="iconbtn" data-pages="-1" aria-label="One page less">' + I.minus + '</button><output id="pagesOut" aria-live="polite">' + d.pages + "<small>" + (d.pages === 1 ? "page" : "pages") + '</small></output><button type="button" class="iconbtn" data-pages="1" aria-label="One page more">' + I.plus + "</button></div>" +
      '<p class="label"><label for="note">One good thing I did</label></p><textarea id="note" maxlength="500" placeholder="Optional">' + esc(d.note) + "</textarea>" +
      '<div id="doneSlot">' + (full ? doneBanner("Day " + n + " complete.", "Fast and all five prayers checked. May Allah accept it.", play) : "") + "</div>" +
      "</div>" +
      '<div class="section"><h2>All 30 days</h2><p class="muted small" style="margin:-6px 0 14px">Tap a day to open it.</p><div class="grid">' + grid + "</div>" +
      '<div class="legend"><span><i></i>Not started</span><span><i class="p"></i>Partly done</span><span><i class="f"></i>Fast and 5 prayers</span></div></div>' +
      '<div class="section card"><p class="label" style="margin-top:0"><label for="startDate">My Ramadan starts on</label></p><input type="date" id="startDate" value="' + esc(S.start) + '"><p class="muted small" style="margin:10px 0 0">Expected ' + esc(longDate(parse(EXPECTED_START))) + ". Change it to the date your community announces.</p></div>" +
      '<div class="row section"><button type="button" class="btn btn-quiet" data-print="ramadan">' + I.print + "Print a blank planner</button></div>" +
      "</section>";
  }

  function viewQuran(play) {
    var done = 0; for (var i = 0; i < 30; i++) if (S.juz[i]) done++;
    var pages = 0; for (var k in S.days) pages += S.days[k].pages || 0;
    var cells = "";
    for (var j = 1; j <= 30; j++) cells += '<button type="button" class="cell" data-juz="' + j + '" aria-pressed="' + !!S.juz[j - 1] + '" aria-label="Juz ' + j + '">' + j + "</button>";
    return '<section class="view"><p class="eyebrow">Quran tracker</p><h1>Read the whole Quran this month.</h1>' +
      '<p class="lead">About 20 pages a day finishes all 604 pages in 30 days. Tap each juz when you finish it.</p>' +
      '<div class="card section"><div class="stat"><span class="muted">Juz finished</span><b id="juzCount">' + done + ' <span class="muted" style="font:500 16px var(--sans)">of 30</span></b></div><div class="bar"><i id="juzBar" style="width:' + (done / 30 * 100) + '%"></i></div>' +
      '<div id="juzDone">' + (done === 30 ? doneBanner("You finished the whole Quran.", "All 30 juz are marked. May Allah accept it.", play) : "") + "</div>" +
      '<p class="label">Tap a juz to mark it</p><div class="grid">' + cells + "</div>" +
      '<p class="muted small" style="margin:16px 0 0">Pages logged in your Ramadan planner: <b>' + pages + "</b>.</p></div>" +
      '<div class="row section"><button type="button" class="btn btn-quiet" data-print="quran">' + I.print + 'Print the tracker</button>' +
      (done ? '<button type="button" class="btn btn-text" id="juzReset">Start over</button>' : "") + "</div>" +
      "</section>";
  }

  function viewDuas() {
    var list = DUAS.map(function (d) {
      var s = d.ref.split(":");
      return '<article class="card dua" id="dua-' + d.ref.replace(":", "-") + '"><span class="topic">' + esc(d.topic) + "</span>" +
        '<p class="ar" lang="ar" dir="rtl">' + d.ar + "</p>" +
        '<p class="en">' + esc(d.en) + "</p>" +
        '<div class="meta"><span>Quran ' + esc(d.ref) + " · " + esc(SURAH[s[0]]) + '</span><a href="' + quranLink(d.ref) + '" target="_blank" rel="noopener">Read on Quran.com</a></div></article>';
    }).join("");
    return '<section class="view"><p class="eyebrow">Duas</p><h1>Duas from the Quran.</h1>' +
      '<p class="lead">Short duas to keep close. Each one links to its verse on Quran.com.</p>' +
      '<div class="row cta"><button type="button" class="btn btn-quiet" data-print="duas">' + I.print + "Print as cards</button></div>" +
      '<div class="cards section">' + list + "</div>" +
      '<p class="muted small section">English: Marmaduke Pickthall\'s translation (1930), in the public domain in the United States. Its older wording is kept as written.</p>' +
      "</section>";
  }

  function viewPrint() {
    function item(key, title, text, pages, thumb) {
      return '<div class="card pitem"><div class="thumb" aria-hidden="true">' + thumb + "</div><div><h3>" + esc(title) + '</h3><p class="muted" style="margin:6px 0 14px">' + esc(text) + " · " + pages + '</p><button type="button" class="btn btn-primary" data-print="' + key + '">' + I.print + "Print or save as PDF</button></div></div>";
    }
    var g = ""; for (var i = 0; i < 15; i++) g += "<b></b>";
    var rows = '<i class="a"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
    return '<section class="view"><p class="eyebrow">Printables</p><h1>Ready to print.</h1>' +
      '<p class="lead">Free for personal use. Letter size. To keep a file, choose "Save as PDF" in the print window.</p>' +
      '<div class="cards section">' +
      item("ramadan", "30-day Ramadan planner", "Fasts, five prayers, Quran pages and one good thing a day", "1 page", rows) +
      item("quran", "Quran juz tracker", "Thirty boxes to mark as you finish each juz", "1 page", '<i class="a"></i><div class="g">' + g + "</div>") +
      item("duas", "Dua cards", "Eleven Quran duas with their meaning, to cut out", "2 pages", '<i class="a"></i><div class="g" style="grid-template-columns:1fr 1fr"><b style="aspect-ratio:1.1"></b><b style="aspect-ratio:1.1"></b><b style="aspect-ratio:1.1"></b><b style="aspect-ratio:1.1"></b></div>') +
      "</div></section>";
  }

  function viewAbout() {
    return '<section class="view prose"><p class="eyebrow">About</p><h1>Simple tools, kept private.</h1>' +
      '<p class="lead">Printables is a small, free set of tools for Ramadan, made by Alfirdows.</p>' +
      '<div class="card section"><h2>Your data</h2><p style="margin-top:12px">Everything you enter stays in this browser, on this device. It is never sent to us or anyone else. Clearing your browser data also clears it, so keep a backup if it matters to you.</p>' +
      '<div class="row" style="margin-top:16px"><button type="button" class="btn btn-quiet" id="backupBtn">' + I.down + 'Download a backup</button><label class="btn btn-quiet" for="restoreFile">' + I.up + 'Restore a backup</label><input type="file" id="restoreFile" accept="application/json,.json" hidden></div>' +
      '<div class="row" style="margin-top:6px"><button type="button" class="btn btn-text danger" id="wipeBtn">Delete everything on this device</button></div></div>' +
      '<div class="card section"><h2>See a problem?</h2><p style="margin-top:12px">Tap the flag at the top of any page and tell us what went wrong. We receive your words, a picture of the screen (you can remove it), and the page address.</p><button type="button" class="btn btn-quiet" id="reportBtn">Report a problem</button></div>' +
      '<div class="card section"><h2>Sources and credits</h2><ul class="list" style="margin-top:14px">' +
      "<li>Quran Arabic text: checked letter by letter against two independent digital copies. Each verse links to Quran.com.</li>" +
      "<li>English meanings: Marmaduke Pickthall, <i>The Meaning of the Glorious Koran</i> (1930), public domain in the United States.</li>" +
      "<li>Ramadan date: an astronomers' estimate. The real start depends on the moon sighting.</li>" +
      '<li>Fonts: Inter, Fraunces and Amiri, each under the <a href="fonts/inter-OFL.txt">SIL Open Font License</a>, served from this site.</li>' +
      "<li>Design, icons, text and code: original, made for this site.</li></ul></div>" +
      "</section>";
  }

  /* ---------- Print sheets ---------- */
  function sheetRamadan() {
    var start = parse(S.start), rows = "";
    for (var i = 1; i <= 30; i++) rows += '<tr><td class="d">' + i + '</td><td style="font-size:8pt">' + esc(shortDate(addDays(start, i - 1))) + "</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td class=\"note\"></td></tr>";
    return '<div class="ps"><div class="ps-head"><div><h1>Ramadan planner</h1></div><p>Name ______________________</p></div>' +
      "<table><thead><tr><th>Day</th><th>Date</th><th>Fast</th><th>Fajr</th><th>Dhuhr</th><th>Asr</th><th>Maghrib</th><th>Isha</th><th>Quran pages</th><th>One good thing</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      '<p class="foot-note">Dates assume Ramadan begins ' + esc(longDate(start)) + ". Cross out and correct them if your start day is different.</p>" +
      '<p class="brandline">Printables · alfirdows.github.io/printables</p></div>';
  }
  function sheetQuran() {
    var c = ""; for (var j = 1; j <= 30; j++) c += "<div><b>" + j + "</b><span>Juz " + j + " · Date ________</span></div>";
    return '<div class="ps"><div class="ps-head"><div><h1>Quran tracker</h1></div><p>Name ______________________</p></div>' +
      '<p style="margin:0 0 14px;font-size:10pt">Color in or check each juz when you finish it. About 20 pages a day completes all 604 pages in 30 days.</p>' +
      '<div class="juz">' + c + "</div>" +
      '<p class="brandline">Printables · alfirdows.github.io/printables</p></div>';
  }
  function sheetDuas() {
    var out = "";
    for (var p = 0; p < DUAS.length; p += 6) {
      var cards = DUAS.slice(p, p + 6).map(function (d) {
        var s = d.ref.split(":");
        return '<div class="pc"><div class="ar" lang="ar" dir="rtl">' + d.ar + '</div><div class="en">' + esc(d.en) + '</div><div class="ref">QURAN ' + esc(d.ref) + " · " + esc(SURAH[s[0]].toUpperCase()) + "</div></div>";
      }).join("");
      out += '<div class="ps"><div class="ps-head"><div><h1>Dua cards</h1></div><p>Cut along the dashed lines</p></div><div class="cards6">' + cards + '</div><p class="brandline">Printables · alfirdows.github.io/printables</p></div>';
    }
    return out;
  }
  function printSheet(kind) {
    var html = kind === "ramadan" ? sheetRamadan() : kind === "quran" ? sheetQuran() : sheetDuas();
    $("#sheet").innerHTML = html;
    var go = function () { window.print(); };
    /* wait for the Arabic font so the cards never print in a fallback font */
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('17pt "Amiri"', "ب"), document.fonts.ready]).then(go, go);
    else go();
  }

  /* ---------- Router ---------- */
  var ROUTES = { "": viewHome, ramadan: viewRamadan, quran: viewQuran, duas: viewDuas, print: viewPrint, about: viewAbout };
  var TITLES = { "": "Printables · Ramadan planner, Quran tracker and duas", ramadan: "Ramadan planner · Printables", quran: "Quran tracker · Printables", duas: "Duas from the Quran · Printables", print: "Print · Printables", about: "About · Printables" };
  var current = null;
  function route() {
    var name = (location.hash.replace(/^#\/?/, "").split(/[?#]/)[0] || "").toLowerCase();
    if (!ROUTES[name]) name = "";
    var changed = name !== current; current = name;
    main.innerHTML = ROUTES[name]();
    document.title = TITLES[name];
    $$("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === (name || "home")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (changed) { window.scrollTo(0, 0); if (route.ran) main.focus({ preventScroll: true }); }
    route.ran = true;
  }
  function rerender(play) {
    var y = window.scrollY, f = document.activeElement, fid = f && f.id, fsel = f && f.getAttribute && (f.getAttribute("data-pr") != null ? '[data-pr="' + f.getAttribute("data-pr") + '"]' : f.getAttribute("data-juz") != null ? '[data-juz="' + f.getAttribute("data-juz") + '"]' : f.getAttribute("data-step") != null ? '[data-step="' + f.getAttribute("data-step") + '"]' : f.getAttribute("data-pages") != null ? '[data-pages="' + f.getAttribute("data-pages") + '"]' : null);
    main.innerHTML = ROUTES[current](play);
    main.firstChild.style.animation = "none";
    window.scrollTo(0, y);
    var back = fid ? document.getElementById(fid) : fsel ? $(fsel, main) : null;
    if (back && !back.disabled) back.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", route);

  /* ---------- Actions ---------- */
  main.addEventListener("click", function (e) {
    var b = e.target.closest("button,label"); if (!b || !main.contains(b)) return;
    if (b.hasAttribute("data-print")) return printSheet(b.getAttribute("data-print"));
    if (current === "ramadan") {
      var d = day(selDay), before = score(d);
      if (b.id === "fastBtn") d.fast = !d.fast;
      else if (b.hasAttribute("data-pr")) { var i = +b.getAttribute("data-pr"); d.p[i] = !d.p[i]; }
      else if (b.hasAttribute("data-pages")) d.pages = Math.max(0, Math.min(604, d.pages + +b.getAttribute("data-pages")));
      else if (b.hasAttribute("data-step")) { selDay = Math.max(1, Math.min(30, selDay + +b.getAttribute("data-step"))); return rerender(); }
      else if (b.hasAttribute("data-day")) { selDay = +b.getAttribute("data-day"); rerender(); var c = $("#dayCard"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      else return;
      save(); rerender(before < 6 && score(d) === 6);
    } else if (current === "quran") {
      if (b.hasAttribute("data-juz")) {
        var j = +b.getAttribute("data-juz") - 1, was = S.juz.filter(Boolean).length;
        S.juz[j] = !S.juz[j]; save();
        rerender(was === 29 && S.juz.filter(Boolean).length === 30);
      } else if (b.id === "juzReset") {
        if (b.getAttribute("data-sure")) { S.juz = []; save(); rerender(); toast("Tracker cleared."); }
        else { b.setAttribute("data-sure", "1"); b.textContent = "Tap again to clear all juz"; b.classList.add("danger"); }
      }
    } else if (current === "about") {
      if (b.id === "backupBtn") {
        var blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "printables-backup.json";
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        toast("Backup downloaded.");
      } else if (b.id === "wipeBtn") {
        if (b.getAttribute("data-sure")) { S = blank(); selDay = null; try { localStorage.removeItem(KEY); } catch (x) {} rerender(); toast("Everything on this device was deleted."); }
        else { b.setAttribute("data-sure", "1"); b.textContent = "Tap again to delete everything"; }
      } else if (b.id === "reportBtn") openReport();
    }
  });
  var noteTimer = 0;
  main.addEventListener("input", function (e) {
    if (e.target.id === "note") { day(selDay).note = e.target.value.slice(0, 500); clearTimeout(noteTimer); noteTimer = setTimeout(save, 300); }
  });
  main.addEventListener("change", function (e) {
    if (e.target.id === "startDate") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) { S.start = e.target.value; selDay = null; save(); rerender(); toast("Start date saved."); }
    } else if (e.target.id === "restoreFile" && e.target.files[0]) {
      var r = new FileReader();
      r.onload = function () {
        try { var o = JSON.parse(r.result); if (!o || o.v !== 1) throw 0; S = clean(o); selDay = null; save(); rerender(); toast("Backup restored."); }
        catch (x) { toast("That file isn't a Printables backup."); }
      };
      r.readAsText(e.target.files[0]);
    }
  });

  /* ---------- Report a problem (shared Alfirdows report form) ---------- */
  function openReport() {
    if (window.ALF_REPORT) return window.ALF_REPORT.open();
    if (!document.querySelector('script[src*="report.js"]')) { var s = document.createElement("script"); s.src = "https://alfirdows.github.io/report.js"; document.head.appendChild(s); }
    var tries = 0, t = setInterval(function () {
      if (window.ALF_REPORT) { clearInterval(t); window.ALF_REPORT.open(); }
      else if (++tries > 40) { clearInterval(t); toast("The report form didn't load. Check your connection and try again."); }
    }, 150);
  }
  $("#flagBtn").addEventListener("click", openReport);

  route();
})();
