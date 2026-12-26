/* Alfirdows "Today" panel: dates, Quran and Adhkar buttons, prayer times, ayah and hadith of the day.
   Prayer times appear ONLY after the visitor taps "Use my location" or types a city. We never guess a place. */
(function () {
  "use strict";
  var TD = window.ALF_TD, LINKS = window.ALF_LINKS || {};
  var KEY = "alfirdows-salah"; /* the chosen place, saved on this device only */
  var API = "https://api.aladhan.com/v1/";
  var QAPI = "https://api.quran.com/api/v4/verses/by_key/";
  var TR = { en: 20, ur: 234, fr: 31, id: 33, tr: 77, bn: 161, ms: 39, fa: 135, es: 83, sw: 49 }; /* Quran.com translation ids */
  var METHODS = [[3, "Muslim World League"], [2, "Islamic Society of North America (ISNA)"], [5, "Egyptian General Authority of Survey"], [4, "Umm Al-Qura University, Makkah"], [1, "University of Islamic Sciences, Karachi"], [15, "Moonsighting Committee Worldwide"], [8, "Gulf Region"], [9, "Kuwait"], [10, "Qatar"], [16, "Dubai"], [11, "Majlis Ugama Islam Singapura"], [17, "JAKIM, Malaysia"], [20, "Kementerian Agama, Indonesia"], [13, "Diyanet, Turkey"], [12, "UOIF, France"], [14, "Spiritual Administration of Muslims of Russia"], [18, "Tunisia"], [19, "Algeria"], [21, "Morocco"], [22, "Comunidade Islamica de Lisboa"], [23, "Ministry of Awqaf, Jordan"], [7, "Institute of Geophysics, University of Tehran"], [0, "Shia Ithna-Ashari, Leva Institute, Qum"]];
  var NAMES = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  /* Short ayahs for the day, in turn */
  var AYAHS = ["13:28", "2:152", "94:5", "65:3", "2:186", "39:53", "3:139", "2:286", "29:69", "20:114", "40:60", "14:7", "2:153", "57:4", "50:16", "93:5", "65:2", "16:97", "33:41", "49:13", "3:200", "7:56", "2:201", "21:87", "25:63", "3:173", "17:80", "28:24", "2:45", "55:13"];
  /* Hadith: Sahih al-Bukhari, the Prophet's words exactly as sunnah.com gives them in English */
  var HADITH = [
    ["bukhari:13", "Sahih al-Bukhari 13", "Narrated Anas", "None of you will have faith till he wishes for his (Muslim) brother what he likes for himself."],
    ["bukhari:5027", "Sahih al-Bukhari 5027", "Narrated `Uthman", "The best among you (Muslims) are those who learn the Qur'an and teach it."],
    ["bukhari:7376", "Sahih al-Bukhari 7376", "Narrated Jarir bin `Abdullah", "Allah will not be merciful to those who are not merciful to mankind."],
    ["bukhari:1417", "Sahih al-Bukhari 1417", "Narrated `Adi bin Hatim", "Save yourself from Hell-fire even by giving half a date-fruit in charity."],
    ["bukhari:6013", "Sahih al-Bukhari 6013", "Narrated Jarir bin `Abdullah", "He who is not merciful to others, will not be treated mercifully."]
  ];

  var $ = function (s) { return document.querySelector(s); };
  var lang = "en", data = null, place = null, timer = null, ayahCache = {};
  function t() { return TD[lang] || TD.en; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function loc() { return lang === "fa" ? "fa-IR" : lang === "ar" ? "ar-SA" : lang; }
  function dayNo() { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function ddmmyyyy() { var d = new Date(); return [("0" + d.getDate()).slice(-2), ("0" + (d.getMonth() + 1)).slice(-2), d.getFullYear()].join("-"); }
  function num(s) { try { return new Intl.NumberFormat(loc()).format(s); } catch (e) { return s; } }
  function hm(s) { /* "18:13" -> "6:13 PM", in the visitor's language: always 12-hour time */
    var p = s.split(":"), h = +p[0], m = +p[1];
    try { return new Intl.DateTimeFormat(loc(), { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(new Date(Date.UTC(2000, 0, 1, h, m))).replace(/\s/g, "\u00a0"); }
    catch (e) { return (h % 12 || 12) + ":" + p[1] + "\u00a0" + (h < 12 ? "AM" : "PM"); }
  }
  function save() { try { place ? localStorage.setItem(KEY, JSON.stringify(place)) : localStorage.removeItem(KEY); } catch (e) {} }

  /* Dates */
  function dates() {
    var now = new Date(), g = "", h = "";
    try { g = new Intl.DateTimeFormat(loc() + "-u-ca-gregory", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(now); } catch (e) { g = now.toDateString(); }
    try { h = new Intl.DateTimeFormat(loc() + "-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(now); } catch (e) { h = ""; }
    $("#tdHijri").textContent = h; $("#tdHijri").title = t().hijriNote; $("#tdHijriNote").textContent = t().hijriNote;
    $("#tdGreg").textContent = g;
  }

  /* Prayer times */
  function url() {
    var q = place.type === "geo" ? "timings/" + ddmmyyyy() + "?latitude=" + place.lat + "&longitude=" + place.lon : "timingsByAddress/" + ddmmyyyy() + "?address=" + encodeURIComponent(place.city);
    if (place.method != null) q += "&method=" + place.method;
    return API + q + "&school=" + (place.school || 0);
  }
  function load() {
    if (!place) return showAsk();
    setState("busy"); $("#tdBusy").textContent = t().finding;
    fetch(url()).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (!x.ok || x.j.code !== 200 || !x.j.data || !x.j.data.timings) throw new Error(place.type === "city" ? "nf" : "net");
        data = x.j.data; if (place.method == null) { place.method = data.meta.method.id; save(); }
        showTimes();
      }).catch(function (e) {
        var city = place && place.type === "city";
        place = null; save(); showAsk(city && e.message === "nf" ? t().notFound : t().netErr);
      });
  }
  function setState(s) { $("#salah").setAttribute("data-s", s); }
  function showAsk(err) {
    data = null; clearInterval(timer); setState("ask");
    $("#tdSalahBtn").classList.remove("has"); $("#tdPill").textContent = t().salah;
    var e = $("#tdErr"); e.textContent = err || ""; e.hidden = !err;
  }
  function nowIn(tz) { /* minutes since midnight in the place's own time zone */
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var hh = +p.filter(function (x) { return x.type === "hour"; })[0].value % 24, mm = +p.filter(function (x) { return x.type === "minute"; })[0].value;
      return hh * 60 + mm;
    } catch (e) { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  }
  function mins(s) { var p = s.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function showTimes() {
    var T = t(), tm = data.timings, tz = data.meta.timezone, now = nowIn(tz), next = -1;
    var list = NAMES.map(function (n) { return String(tm[n]).slice(0, 5); });
    for (var i = 0; i < 6; i++) if (i !== 1 && mins(list[i]) > now) { next = i; break; }
    var left = next < 0 ? mins(list[0]) + 1440 - now : mins(list[next]) - now; if (next < 0) next = 0;
    var dur = (left >= 60 ? num(Math.floor(left / 60)) + " " + T.h + " " : "") + num(left % 60) + " " + T.m;
    $("#tdList").innerHTML = list.map(function (v, i) {
      return '<li class="' + (i === next ? "on" : "") + (i === 1 ? " rise" : "") + '"><span class="pn">' + esc(T.p[i]) + '</span><b dir="ltr">' + esc(hm(v)) + "</b>" +
        (i === next ? '<em>' + esc(T.inT.replace("{t}", dur)) + "</em>" : "") + "</li>";
    }).join("");
    $("#tdPlace").textContent = place.type === "city" ? place.city : T.myLoc;
    $("#tdTz").textContent = tz.replace(/_/g, " ");
    var ms = $("#tdMethod"); ms.innerHTML = METHODS.map(function (m) { return '<option value="' + m[0] + '">' + esc(m[1]) + "</option>"; }).join("");
    ms.value = String(data.meta.method.id);
    if (ms.selectedIndex < 0) { ms.insertAdjacentHTML("afterbegin", '<option value="' + data.meta.method.id + '">' + esc(data.meta.method.name) + "</option>"); ms.value = String(data.meta.method.id); }
    $("#tdSchool").innerHTML = '<option value="0">' + esc(T.asrStd) + '</option><option value="1">' + esc(T.asrHan) + "</option>";
    $("#tdSchool").value = String(place.school || 0);
    setState("times");
    var pb = $("#tdSalahBtn"); pb.classList.add("has");
    $("#tdPill").innerHTML = "<b>" + esc(T.p[next]) + " <bdi>" + esc(hm(list[next])) + "</bdi></b> <i>" + esc(T.inT.replace("{t}", dur)) + "</i>";
    clearInterval(timer); timer = setInterval(function () { if (data) showTimes(); }, 30000);
  }
  function setupSalah() {
    try { place = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { place = null; }
    $("#tdGeo").addEventListener("click", function () {
      var b = this; if (!navigator.geolocation) return showAsk(t().denied);
      b.disabled = true; setState("busy"); $("#tdBusy").textContent = t().finding;
      navigator.geolocation.getCurrentPosition(function (p) {
        b.disabled = false;
        place = { type: "geo", lat: +p.coords.latitude.toFixed(4), lon: +p.coords.longitude.toFixed(4), method: null, school: 0 };
        save(); load();
      }, function () { b.disabled = false; showAsk(t().denied); $("#tdCity").focus(); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
    });
    $("#tdForm").addEventListener("submit", function (e) {
      e.preventDefault(); var c = $("#tdCity").value.trim(); if (c.length < 2) { $("#tdCity").focus(); return; }
      place = { type: "city", city: c.slice(0, 80), method: null, school: 0 }; save(); load();
    });
    $("#tdMethod").addEventListener("change", function () { place.method = +this.value; save(); load(); });
    $("#tdSchool").addEventListener("change", function () { place.school = +this.value; save(); load(); });
    $("#tdChange").addEventListener("click", function () { place = null; save(); showAsk(); $("#tdCity").focus(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && data) showTimes(); });
    if (place) load(); else showAsk();
  }

  /* Ayah of the day (Quran.com) */
  function strip(s) { return String(s || "").replace(/<sup[^>]*>.*?<\/sup>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }
  function ayah() {
    var k = AYAHS[dayNo() % AYAHS.length], tr = TR[lang], id = k + "|" + (tr || "ar");
    var a = $("#tdAyah"), link = "https://quran.com/" + k.replace(":", "/");
    $("#tdAyahRef").textContent = "Quran " + k; $("#tdAyahRef").href = link; $("#tdAyahGo").href = link;
    function put(v) {
      a.classList.remove("loading");
      $("#tdAr").textContent = v.ar || ""; $("#tdTr").textContent = v.tr || ""; $("#tdTr").hidden = !v.tr;
      $("#tdAyahErr").hidden = !!v.ar;
    }
    if (ayahCache[id]) return put(ayahCache[id]);
    try { var c = JSON.parse(localStorage.getItem("alfirdows-ayah") || "null"); if (c && c.id === id) { ayahCache[id] = c; return put(c); } } catch (e) {}
    a.classList.add("loading");
    fetch(QAPI + k + "?fields=text_uthmani" + (tr ? "&translations=" + tr : ""))
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var v = { id: id, ar: j.verse.text_uthmani, tr: tr && j.verse.translations && j.verse.translations[0] ? strip(j.verse.translations[0].text) : "" };
        ayahCache[id] = v; try { localStorage.setItem("alfirdows-ayah", JSON.stringify(v)); } catch (e) {}
        put(v);
      }).catch(function () { put({}); });
  }

  /* Hadith of the day */
  function hadith() {
    var h = HADITH[dayNo() % HADITH.length];
    $("#tdHad").textContent = "“" + h[3] + "”";
    $("#tdNarr").textContent = h[2];
    $("#tdHadRef").textContent = h[1]; $("#tdHadRef").href = $("#tdHadGo").href = "https://sunnah.com/" + h[0];
    $("#tdHadNote").textContent = t().enNote; $("#tdHadNote").hidden = !t().enNote;
  }

  function words() {
    var T = t();
    document.querySelectorAll("[data-td]").forEach(function (e) { var v = T[e.getAttribute("data-td")]; if (v != null) e.textContent = v; });
    $("#tdCity").placeholder = T.cityPh;
    $("#tdQuran").href = LINKS.quran || "https://alfirdows.github.io/fastaqim/#quran";
    $("#tdAdhkar").href = LINKS.adhkar || "https://alfirdows.github.io/fastaqim/#dhikr";
  }

  /* Small pop-overs: open over the page, so nothing below moves */
  var POPS = [["#tdSalahBtn", "#salah"], ["#tdAyahBtn", "#tdAyah"], ["#tdHadBtn", "#tdHadCard"]];
  function closeAll(except) { POPS.forEach(function (p) { if (p[1] !== except) { $(p[1]).hidden = true; $(p[0]).setAttribute("aria-expanded", "false"); } }); }
  function setupPops() {
    POPS.forEach(function (p) {
      $(p[0]).addEventListener("click", function () {
        var el = $(p[1]), open = el.hidden; closeAll(p[1]); el.hidden = !open; this.setAttribute("aria-expanded", open ? "true" : "false");
        if (open && p[1] === "#salah" && !data && !place) setTimeout(function () { $("#tdGeo").focus(); }, 30);
      });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".pop,.chip")) closeAll(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  }

  var started = false;
  window.ALF_TODAY = function (l) {
    lang = TD[l] ? l : "en";
    if (!$("#today")) return;
    words(); dates(); ayah(); hadith();
    if (!started) { started = true; setupPops(); setupSalah(); }
    else if (data) showTimes(); else { var e = $("#tdErr"); if (!e.hidden) e.hidden = true; }
  };
})();
