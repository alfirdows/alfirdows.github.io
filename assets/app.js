/* Alfirdows home page. */
(function () {
  "use strict";
  var OWNER = window.ALF_OWNER, HUB = OWNER + ".github.io";
  var T = window.ALF_T, LANGS = window.ALF_LANGS, RTL = window.ALF_RTL, SITES = window.ALF_SITES;
  var IDEAS_URL = "https://xnxqibdjjrgjqpszvdbe.supabase.co/rest/v1/alf_ideas";
  var IDEAS_KEY = "sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId"; /* public key: it can only add ideas, never read them */
  var CACHE = "alfirdows-sites-v3";
  var FALLBACK = Object.keys(SITES).map(function (k) { return { name: k }; });

  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pretty(n) { return n.replace(/[-_]+/g, " ").trim().replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function siteUrl(r) { return (r.homepage && /^https:\/\//.test(r.homepage)) ? r.homepage : "https://" + HUB + "/" + r.name + "/"; }
  function icon(p) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }

  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang"); if (q && T[q]) return q;
    try { var s = localStorage.getItem("alfirdows-lang"); if (s && T[s]) return s; } catch (e) {}
    var n = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < n.length; i++) { var k = String(n[i]).slice(0, 2).toLowerCase(); if (k === "ms") k = "id"; if (T[k]) return k; }
    return "en";
  }
  var lang = pickLang(), repos = FALLBACK;

  function info(r) {
    var key = r.name.toLowerCase(), s = SITES[key] || {}, t = T[lang];
    var tx = t.s[key] || T.en.s[key] || [t.newSite, r.description || ""];
    return { key: key, title: s.title || pretty(r.name), ar: s.ar || "", meaning: s.meaning || "", kicker: tx[0], desc: tx[1], url: siteUrl(r), icon: s.icon || window.ALF_DEFAULT_ICON };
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
    $("#tabs").innerHTML = '<a class="tab" href="./" aria-current="page">' + esc(t.home) + "</a>" +
      list.map(function (s) { return '<a class="tab" href="' + esc(s.url) + '">' + esc(s.title) + "</a>"; }).join("");
    $("#footNav").innerHTML = list.map(function (s) { return '<a href="' + esc(s.url) + '">' + esc(s.title) + "</a>"; }).join("");
    $("#sites").innerHTML = list.map(function (s, i) {
      return '<a class="card" style="--i:' + i + '" href="' + esc(s.url) + '">' +
        '<span class="em">' + icon(s.icon) + "</span><span>" +
        '<span class="k">' + esc(s.kicker) + "</span><h3>" + esc(s.title) + "</h3>" +
        (s.ar ? '<div class="nm"><span class="ar" lang="ar" dir="rtl">' + esc(s.ar) + "</span>" + (lang === "en" && s.meaning ? "“" + esc(s.meaning) + "”" : "") + "</div>" : "") +
        "<p>" + esc(s.desc) + '</p><span class="go">' + esc(t.open) + " " + esc(s.title) + '<svg aria-hidden="true"><use href="#arrow"/></svg></span></span></a>';
    }).join("");

    var sel = $("#siteSel"), keep = sel.value;
    sel.innerHTML = list.map(function (s) { return '<option value="' + esc(s.key) + '">' + esc(s.title) + "</option>"; }).join("") +
      '<option value="">' + esc(t.anySite) + "</option>";
    if (keep !== undefined) sel.value = keep;
    if (sel.selectedIndex < 0) sel.selectedIndex = 0;
  }

  function useList(all) {
    var s = all.filter(function (r) {
      return r.has_pages && !r.archived && !r.fork && !r.private && r.name.toLowerCase() !== HUB && (r.topics || []).indexOf("alfirdows-hidden") < 0;
    }).sort(function (a, b) { return (b.created_at || "").localeCompare(a.created_at || ""); }); /* newest first */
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

  /* Share your idea */
  function setupForm() {
    var f = $("#ideaForm"), msg = $("#formMsg"), btn = $("#sendBtn"), siteField = $("#siteField");
    function kind() { return f.querySelector("input[name=kind]:checked").value; }
    function sync() { siteField.hidden = kind() === "idea"; }
    f.addEventListener("change", function (e) { if (e.target.name === "kind") sync(); });
    sync();
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = T[lang], body = f.body.value.trim();
      msg.textContent = "";
      if (f.website.value) return; /* bots fill the hidden field */
      if (body.length < 5) { msg.textContent = t.short; f.body.focus(); return; }
      var data = { kind: kind(), body: body, lang: lang,
        site: kind() === "idea" ? null : (f.site.value || null),
        name: f.name.value.trim() || null, contact: f.contact.value.trim() || null };
      btn.disabled = true; f.classList.add("busy"); btn.querySelector("[data-t]").textContent = t.sending;
      fetch(IDEAS_URL, { method: "POST", headers: { "apikey": IDEAS_KEY, "Content-Type": "application/json", "Prefer": "return=minimal" }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.classList.add("sent"); $("#againBtn").focus(); })
        .catch(function () { msg.textContent = t.err; })
        .then(function () { btn.disabled = false; f.classList.remove("busy"); btn.querySelector("[data-t]").textContent = T[lang].send; });
    });
    $("#againBtn").addEventListener("click", function () { f.reset(); sync(); f.classList.remove("sent"); f.body.focus(); });
    /* sparkle rays for the thank-you animation */
    var burst = f.querySelector(".burst");
    for (var i = 0; i < 10; i++) { var r = document.createElement("i"); r.className = "ray"; r.style.setProperty("--a", (i * 36) + "deg"); burst.appendChild(r); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupLang(); setupForm();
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
