/* Alfirdows home page. */
(function () {
  "use strict";
  var OWNER = window.ALF_OWNER, HUB = OWNER + ".github.io";
  var T = window.ALF_T, LANGS = window.ALF_LANGS, RTL = window.ALF_RTL, SITES = window.ALF_SITES;
  var IDEAS_URL = "https://xnxqibdjjrgjqpszvdbe.supabase.co/rest/v1/alf_ideas";
  var IDEAS_KEY = "sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId"; /* public key: it can only add ideas, never read them */
  var CACHE = "alfirdows-sites-v3";
  var ORDER = window.ALF_ORDER;
  var FALLBACK = ORDER.slice().map(function (k) { return { name: k }; });

  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pretty(n) { return n.replace(/[-_]+/g, " ").trim().replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function siteUrl(r) { return (r.homepage && /^https:\/\//.test(r.homepage)) ? r.homepage : "https://" + HUB + "/" + r.name + "/"; }
  function icon(p) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }

  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang"); if (q && T[q]) return q;
    try { var s = localStorage.getItem("alfirdows-lang"); if (s && T[s]) return s; } catch (e) {}
    var n = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < n.length; i++) { var k = String(n[i]).slice(0, 2).toLowerCase(); if (T[k]) return k; }
    return "en";
  }
  var lang = pickLang(), repos = FALLBACK;

  function info(r) {
    var key = r.name.toLowerCase(), s = SITES[key] || {}, t = T[lang];
    var tx = t.s[key] || T.en.s[key] || [t.newSite, r.description || ""];
    return { key: key, title: s.title || pretty(r.name), short: s.short || s.title || pretty(r.name), ar: s.ar || "", meaning: s.meaning || "", kicker: tx[0], desc: tx[1], url: siteUrl(r), icon: s.icon || window.ALF_DEFAULT_ICON };
  }

  function render() {
    var t = T[lang], html = document.documentElement;
    html.lang = lang; html.dir = RTL[lang] ? "rtl" : "ltr";
    document.querySelectorAll("[data-t]").forEach(function (e) { var v = t[e.getAttribute("data-t")]; if (v != null) e.textContent = v; });
    $("#body").placeholder = t.msgPh;
    $("#langCur").textContent = LANGS.filter(function (l) { return l[0] === lang; })[0][1];
    document.querySelectorAll("#langList button").forEach(function (b) { b.setAttribute("aria-current", b.dataset.l === lang ? "true" : "false"); });

    var list = repos.map(info);
    $("#count").textContent = t.count.replace("{n}", list.length);
    $("#tabs").innerHTML = list.map(function (s) { return '<a class="tab" href="' + esc(s.url) + '" aria-label="' + esc(s.title) + '"><span class="ti">' + icon(s.icon) + "</span><span dir=\"auto\">" + esc(s.short) + "</span></a>"; }).join("");
    $("#footNav").innerHTML = list.map(function (s) { return '<a href="' + esc(s.url) + '">' + esc(s.title) + "</a>"; }).join("");
    $("#sites").innerHTML = list.map(function (s, i) {
      return '<a class="card" style="--i:' + i + '" href="' + esc(s.url) + '">' +
        '<span class="em">' + icon(s.icon) + "</span><span>" +
        '<span class="k">' + esc(s.kicker) + "</span><h3>" + esc(s.title) + "</h3>" +
        (s.ar ? '<div class="nm"><span class="ar" lang="ar" dir="rtl">' + esc(s.ar) + "</span>" + (lang === "en" && s.meaning ? "“" + esc(s.meaning) + "”" : "") + "</div>" : "") +
        "<p>" + esc(s.desc) + '</p><span class="go">' + esc(t.open) + " " + esc(s.title) + '<svg aria-hidden="true"><use href="#arrow"/></svg></span></span></a>';
    }).join("");

    var sel = $("#siteSel"), keep = sel.value;
    sel.innerHTML = '<option value="">' + esc(t.anySite) + "</option>" +
      list.map(function (s) { return '<option value="' + esc(s.key) + '">' + esc(s.title) + "</option>"; }).join("");
    if (window.ALF_TODAY) window.ALF_TODAY(lang);
    sel.value = keep || "";
    if (sel.selectedIndex < 0) sel.selectedIndex = 0;
  }

  function rank(r) { var i = ORDER.indexOf(r.name.toLowerCase()); return i < 0 ? ORDER.length : i; }
  function useList(all) {
    var s = all.filter(function (r) {
      return r.has_pages && !r.archived && !r.fork && !r.private && r.name.toLowerCase() !== HUB && (r.topics || []).indexOf("alfirdows-hidden") < 0;
    }).sort(function (a, b) { return rank(a) - rank(b) || (b.created_at || "").localeCompare(a.created_at || ""); }); /* our order (sites.js), then newest first */
    if (!s.length) return false;
    repos = s; render(); return true;
  }

  /* Language menu */
  function setupLang() {
    var box = $("#langBox"), ll = $("#langList");
    ll.innerHTML = LANGS.map(function (l) { return '<li><button type="button" data-l="' + l[0] + '" lang="' + l[0] + '">' + l[1] + "</button></li>"; }).join("");
    ll.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      lang = b.dataset.l; try { localStorage.setItem("alfirdows-lang", lang); } catch (x) {}
      box.open = false; render();
    });
    document.addEventListener("click", function (e) { if (box.open && !box.contains(e.target)) box.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.open) { box.open = false; box.querySelector("summary").focus(); } });
  }

  /* Share your idea: one message box, an optional topic, an optional screenshot */
  var shot = null; /* data:image/jpeg;base64,... */
  function toast(msg) {
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t); requestAnimationFrame(function () { t.classList.add("on"); });
    setTimeout(function () { t.classList.remove("on"); setTimeout(function () { t.remove(); }, 300); }, 4200);
  }
  /* shrink any picture to a light JPEG (max 900px wide) so it stays well inside the free storage */
  function toJpeg(src, done) {
    var img = new Image();
    img.onload = function () {
      var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 900 / w);
      if (h * k > 2400) k = 2400 / h;
      var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      var q = 0.72, out = c.toDataURL("image/jpeg", q);
      while (out.length > 550000 && q > 0.35) { q -= 0.12; out = c.toDataURL("image/jpeg", q); }
      done(out.length <= 590000 ? out : null);
    };
    img.onerror = function () { done(null); };
    img.src = src;
  }
  function setShot(dataUrl) {
    shot = dataUrl || null;
    $("#shotPrev").hidden = !shot; $("#shotAdd").hidden = !!shot;
    if (shot) $("#shotImg").src = shot; else $("#shotImg").removeAttribute("src");
  }
  function setupForm() {
    var f = $("#ideaForm"), msg = $("#formMsg"), btn = $("#sendBtn");
    $("#shotFile").addEventListener("change", function () {
      var file = this.files && this.files[0]; this.value = ""; if (!file || !/^image\//.test(file.type)) return;
      var r = new FileReader(); r.onload = function () { toJpeg(r.result, setShot); }; r.readAsDataURL(file);
    });
    $("#shotRm").addEventListener("click", function () { setShot(null); $("#shotFile").focus(); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = T[lang], body = f.body.value.trim();
      msg.textContent = "";
      if (f.website.value) return; /* bots fill the hidden field */
      if (body.length < 5) { msg.textContent = t.short; f.body.focus(); return; }
      var site = f.site.value || null;
      var data = { kind: site ? "feedback" : "idea", site: site, body: body, lang: lang,
        name: f.name.value.trim() || null, contact: f.contact.value.trim() || null, shot: shot,
        page: (location.pathname + location.hash).slice(0, 200) };
      btn.disabled = true; f.classList.add("busy"); btn.querySelector("[data-t]").textContent = t.sending;
      fetch(IDEAS_URL, { method: "POST", headers: { "apikey": IDEAS_KEY, "Content-Type": "application/json", "Prefer": "return=minimal" }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.classList.add("sent"); $("#againBtn").focus(); })
        .catch(function () { msg.textContent = t.err; })
        .then(function () { btn.disabled = false; f.classList.remove("busy"); btn.querySelector("[data-t]").textContent = T[lang].send; });
    });
    $("#againBtn").addEventListener("click", function () { f.reset(); setShot(null); f.classList.remove("sent"); f.body.focus(); });
    var burst = f.querySelector(".burst");
    for (var i = 0; i < 10; i++) { var r = document.createElement("i"); r.className = "ray"; r.style.setProperty("--a", (i * 36) + "deg"); burst.appendChild(r); }
  }

  /* Shake to report (phones): picture of the screen, then straight to the form */
  var H2C = null;
  function h2c() {
    if (window.html2canvas) return Promise.resolve();
    if (!H2C) H2C = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "assets/vendor/h2c.min.js"; s.onload = ok; s.onerror = function () { H2C = null; no(); }; document.head.appendChild(s); });
    return H2C;
  }
  function snap() {
    return h2c().then(function () {
      var W = innerWidth, H = innerHeight;
      return window.html2canvas(document.body, { x: scrollX, y: scrollY, width: W, height: H, windowWidth: W, windowHeight: H,
        scale: Math.min(2, devicePixelRatio || 1), useCORS: true, logging: false, backgroundColor: "#ffffff",
        ignoreElements: function (el) { return el.classList && (el.classList.contains("toast") || el.classList.contains("flash")); } });
    }).then(function (c) { return new Promise(function (ok) { toJpeg(c.toDataURL("image/jpeg", 0.9), ok); }); });
  }
  var busySnap = false;
  function shakeReport() {
    if (busySnap || $("#ideaForm").classList.contains("sent")) return; busySnap = true;
    snap().catch(function () { return null; }).then(function (img) {
      var fl = document.createElement("div"); fl.className = "flash"; document.body.appendChild(fl); setTimeout(function () { fl.remove(); }, 600);
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
      if (img) setShot(img);
      $("#idea").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () { $("#body").focus({ preventScroll: true }); }, 600);
      if (img) toast(T[lang].shaken);
      busySnap = false;
    });
  }
  function setupShake() {
    var touch = matchMedia("(pointer:coarse)").matches && typeof DeviceMotionEvent !== "undefined";
    if (!touch) return;
    var needAsk = typeof DeviceMotionEvent.requestPermission === "function", armed = false, n = 0, t = 0, last = 0;
    function onMotion(e) {
      var now = Date.now(), f = 0, l = e.acceleration;
      if (l && (l.x != null || l.y != null)) f = Math.hypot(l.x || 0, l.y || 0, l.z || 0);
      else { var a = e.accelerationIncludingGravity; if (!a) return; f = Math.abs(Math.hypot(a.x || 0, a.y || 0, a.z || 0) - 9.81); }
      if (f > 11 && now - t > 120) { if (now - t > 1000) n = 0; n++; t = now; if (n >= 3 && now - last > 4000) { last = now; n = 0; shakeReport(); } }
    }
    function arm() { if (!armed) { addEventListener("devicemotion", onMotion); armed = true; } }
    $("#shakeHint").hidden = false;
    if (!needAsk) { arm(); return; }
    /* iPhone asks permission once, from a tap */
    var b = $("#shakeOn"); b.hidden = false;
    b.addEventListener("click", function () {
      DeviceMotionEvent.requestPermission().then(function (r) { if (r === "granted") { arm(); b.hidden = true; try { localStorage.setItem("alfirdows-shake", "1"); } catch (e) {} } }).catch(function () {});
    });
    try { if (localStorage.getItem("alfirdows-shake") === "1") document.addEventListener("click", function once() {
      document.removeEventListener("click", once, true);
      DeviceMotionEvent.requestPermission().then(function (r) { if (r === "granted") { arm(); b.hidden = true; } }).catch(function () {});
    }, true); } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupLang(); setupForm(); setupShake();
    var top = $("#top");
    addEventListener("scroll", function () { top.classList.toggle("scrolled", scrollY > 8); }, { passive: true });
    var c = null; try { c = JSON.parse(localStorage.getItem(CACHE) || "null"); } catch (e) {}
    if (!(c && useList(c))) render();
    fetch("https://api.github.com/users/" + OWNER + "/repos?per_page=100&type=owner")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (l) {
        var s = l.map(function (r) { return { name: r.name, has_pages: r.has_pages, archived: r.archived, fork: r.fork, private: r.private, homepage: r.homepage, description: r.description, created_at: r.created_at, topics: r.topics }; });
        if (useList(s)) { try { localStorage.setItem(CACHE, JSON.stringify(s)); } catch (e) {} }
      }).catch(function () {});
  });
})();
