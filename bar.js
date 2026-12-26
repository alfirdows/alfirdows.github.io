/* Alfirdows link, on every Alfirdows website.
 * Add this one line before </body> on any site:
 *   <script src="https://alfirdows.github.io/bar.js" defer></script>
 * It adds, all linking to the main site:
 *   1. a small "by Alfirdows" beside or under the site's own name, seen without scrolling and taking no extra space
 *   2. "Made by Alfirdows" in the site's own menu, where it has one
 *   3. a quiet "Made by Alfirdows" line at the very bottom, never covered by a fixed tab bar
 *   4. the Alfirdows account button and progress saving, on sites listed in ACCOUNTS
 *   5. shake to report and "Report a problem" (report.js), on sites that do not have their own
 * Changing this file updates every site at once.
 */
(function () {
  if (window.__alfBar) return;
  window.__alfBar = 1;
  var HOME = "https://alfirdows.github.io/";
  var SUN = '<svg width="16" height="16" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="alfg" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#F6E6B0"/><stop offset=".55" stop-color="#D9B65E"/><stop offset="1" stop-color="#A8822E"/></radialGradient></defs><circle cx="32" cy="34" r="17" fill="url(#alfg)"/><path d="M10 48h44" stroke="#1B4D3A" stroke-width="5" stroke-linecap="round"/></svg>';
  var MARK = '<svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true" style="flex:none"><circle cx="32" cy="34" r="17" fill="#D9B65E"/><path d="M10 48h44" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
  function arabic() { return document.documentElement.lang.slice(0, 2) === "ar"; }
  function by() { return arabic() ? "إعداد <b>Alfirdows</b>" : "by <b>Alfirdows</b>"; }
  function made() { return arabic() ? "إعداد Alfirdows" : "Made by Alfirdows"; }

  /* Height of the site's fixed bottom tab bar, if any: look at what is painted along the bottom edge */
  function bottomBarHeight() {
    var vh = innerHeight, h = 0, els = document.elementsFromPoint(innerWidth / 2, vh - 14);
    for (var i = 0; i < els.length; i++) {
      for (var e = els[i]; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
        if (getComputedStyle(e).position !== "fixed") continue;
        var r = e.getBoundingClientRect();
        if (r.height < vh * 0.35 && r.width > innerWidth * 0.5) h = Math.max(h, vh - r.top);
        break;
      }
    }
    return h;
  }
  /* Bottom of the last thing a visitor can see, ignoring empty padding. Works from the end of the page and
     skips everything that ends higher up, so it stays quick on very long pages. */
  function lowest(el, host, m) {
    for (var c = el.lastElementChild; c; c = c.previousElementSibling) {
      if (c === host || c.tagName === "SCRIPT" || c.tagName === "STYLE") continue;
      var r = c.getBoundingClientRect(); if (r.height && r.bottom <= m) continue;
      var cs = getComputedStyle(c);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.position === "fixed" || cs.position === "sticky") continue;
      if (r.height && r.width) m = Math.max(m, r.bottom - (parseFloat(cs.paddingBottom) || 0) - (parseFloat(cs.borderBottomWidth) || 0));
      m = lowest(c, host, m);
    }
    return m;
  }
  function build() {
    if (document.getElementById("alfirdows-bar")) return;
    var host = document.createElement("div");
    host.id = "alfirdows-bar"; host.className = "alfirdows-home";
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML =
      '<style>:host{all:initial;display:block}' +
      '.b{display:flex;justify-content:center;padding:22px 16px 26px;font:600 13px/1 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}' +
      'a{display:inline-flex;align-items:center;gap:7px;color:#0F2A20;text-decoration:none;padding:8px 12px;border-radius:999px;opacity:.8;transition:opacity .2s,background .2s}' +
      'a:hover{opacity:1;background:rgba(15,42,32,.05)}a:focus-visible{outline:2px solid #8C6B1F;outline-offset:2px;opacity:1}' +
      '.b{flex-wrap:wrap}.r{font:inherit;color:#0F2A20;border:0;background:none;padding:8px 12px;cursor:pointer;opacity:.8;text-decoration:underline;text-underline-offset:3px}.r[hidden]{display:none}' +
      '.n{font-weight:700;letter-spacing:-.01em;font-size:13.5px}@media print{.b{display:none}}</style>' +
      '<div class="b"><a href="' + HOME + '">' + SUN + '<span class="n"></span></a><button type="button" class="r" hidden></button></div>';
    document.body.appendChild(host);
    var rep = root.querySelector(".r"); rep.onclick = function () { ALF_REPORT.open(); };
    var name = root.querySelector(".n"), timer = 0, pull = 0, pad = 0, bar = 0;
    /* Only changes the page when a number really changed, and never clears it first: clearing made the page jump while scrolling */
    function fit() {
      timer = 0;
      if (name.textContent !== made()) name.textContent = made();
      if (window.ALF_REPORT && rep.textContent !== ALF_REPORT.title()) { rep.textContent = ALF_REPORT.title(); rep.hidden = false; }
      var top = host.getBoundingClientRect().top + pull, gap = top - lowest(document.body, host, -1e9);
      var p = gap > 16 ? Math.round(gap - 8) : 0; /* sit right after the last card */
      bar = Math.max(bar, bottomBarHeight()); /* a tab bar that is hidden for a moment still needs its room */
      /* room the site left for its own bar is kept too, so the line can never end up behind it */
      var q = Math.max(bar ? Math.round(bar + 4) : 0, Math.min(p, 120));
      if (Math.abs(p - pull) > 1) { pull = p; host.style.marginTop = -p + "px"; }
      if (Math.abs(q - pad) > 1) { pad = q; host.style.paddingBottom = q + "px"; }
    }
    function later() { if (!timer) timer = setTimeout(fit, 250); }
    fit(); setTimeout(fit, 1500);
    addEventListener("resize", function () { bar = 0; later(); }); addEventListener("hashchange", later); addEventListener("popstate", later);
    document.addEventListener("click", later, true);
    if (window.ResizeObserver) new ResizeObserver(later).observe(document.body);
  }

  /* "by Alfirdows" with the site's own name. Each row: where the name is, and how the words sit with it. */
  var HEADS = [
    ["#s-home .fh .wm", "under"],            /* Fastaqim */
    ["#tab", "side"],                        /* Fastaqim on a computer: under the name in the side menu */
    ["header.top .hdr2 > .brand", "grid"],  /* The 99 Names of Allah, Tuhfat al-Atfal */
    ["header .logo [data-t=brand]", "inside"], /* Itqaan: its name is already a link */
    ["header.top > .brand", "after"]         /* JustVocal */
  ];
  var css = ".alf-by{font:500 12px/1.2 Manrope,Inter,system-ui,-apple-system,'Segoe UI',sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:inherit;opacity:.72;text-decoration:none;white-space:nowrap;cursor:pointer;flex:none}" +
    ".alf-by b{font-weight:700}.alf-by:hover{opacity:1}a.alf-by:focus-visible{outline:2px solid #8C6B1F;outline-offset:3px;border-radius:4px;opacity:1}" +
    ".alf-after{padding:8px 2px;margin-inline:6px auto}.alf-grid{grid-column:1;grid-row:1;justify-self:start;margin-inline-start:44px;padding:8px 2px}@media(max-width:760px){body:not(.athome) .alf-grid{display:none}}.alf-inside{margin-inline-start:6px}" +
    ".alf-col{display:inline-flex;flex-direction:column;align-items:flex-start;line-height:1.1}.alf-under{font-size:11.5px!important;padding:2px 0 4px}" +
    ".alf-side{display:none}@media(min-width:1100px){.alf-side{display:block;position:absolute;top:56px;inset-inline-start:60px}}" +
    "@media print{.alf-by{display:none}}";
  function goHome(e) { e.preventDefault(); e.stopPropagation(); location.href = HOME; }
  function addToHeader() {
    HEADS.forEach(function (h) {
      var el = document.querySelector(h[0]); if (!el) return;
      var scope = h[1] === "under" || h[1] === "side" ? el : el.parentNode, tag = scope.querySelector(".alf-by");
      if (!tag) {
        tag = document.createElement(h[1] === "inside" || h[1] === "side" ? "span" : "a");
        tag.className = "alf-by alf-" + h[1];
        if (tag.tagName === "SPAN") tag.addEventListener("click", goHome); else tag.href = HOME;
        if (h[1] === "under") {
          var text = el.lastChild; if (!text || text.nodeType !== 3) return;
          var col = document.createElement("span"); col.className = "alf-col";
          el.insertBefore(col, text); col.appendChild(document.createElement("span")).appendChild(text); col.appendChild(tag);
        } else if (h[1] === "side") el.appendChild(tag);
        else el.parentNode.insertBefore(tag, el.nextSibling);
      }
      if (tag.innerHTML !== by()) tag.innerHTML = by();
    });
  }

  /* "Made by Alfirdows" inside a site's own menu, where it has one */
  function addToMenus() {
    /* shared header menu (The 99 Names of Allah, Tuhfat al-Atfal) */
    var panels = document.querySelectorAll(".hdpanel");
    for (var i = 0; i < panels.length; i++) {
      var pn = panels[i]; if (pn.querySelector(".alf-menu")) continue;
      var items = pn.querySelectorAll(".hdi"); if (!items.length) continue;
      var a = document.createElement("a"); a.className = "hdi alf-menu"; a.href = HOME;
      a.innerHTML = MARK + "<span>" + made() + "</span>";
      var lastItem = items[items.length - 1]; lastItem.parentNode.insertBefore(a, lastItem.nextSibling);
    }
    /* Fastaqim's More page */
    var more = document.getElementById("s-more");
    if (more && !more.querySelector(".alf-menu")) {
      var g = document.createElement("div"); g.className = "gl alf-menu";
      g.innerHTML = '<button type="button"><span class="ic c-g">' + MARK + '</span><span style="white-space:nowrap">' + made() + '</span><em>alfirdows.github.io</em><i class="ph ph-caret-right cv flip"></i></button>';
      g.firstChild.addEventListener("click", function () { location.href = HOME; });
      var groups = more.querySelectorAll(".gl"); var after = groups[0]; /* near the top, so nobody has to scroll for it */
      if (after) after.parentNode.insertBefore(g, after.nextSibling); else more.appendChild(g);
    }
  }
  /* The Alfirdows account: a small button in the header, and the site's progress follows the person.
     The 99 Names of Allah and Tuhfat al-Atfal connect it in their own account.js; Fastaqim signs in to the same account itself. */
  var ACCOUNTS = [
    { path: /^\/itqaan\//i, id: "itqaan", before: "header .bar #langSeg",
      keys: function (k) { return k.indexOf("itqan:") === 0 && !/^itqan:(lang|zoom|snd)$/.test(k); },
      empty: function (c) {
        try { return !(JSON.parse(c["itqan:stats"] || "{}").answered) && !/[^\[\]{}]/.test((c["itqan:done"] || "") + (c["itqan:mistakes"] || "")); }
        catch (e) { return false; }
      } }
  ];
  function addAccount() {
    var site = ACCOUNTS.filter(function (a) { return a.path.test(location.pathname); })[0];
    var spot = site && document.querySelector(site.before); if (!spot) return;
    var s = document.createElement("script"); s.src = HOME + "account/alfirdows-account.js";
    s.onload = function () {
      var b = document.createElement("alf-account"); b.setAttribute("compact", "");
      spot.parentNode.insertBefore(b, spot);
      ALF.track(site);
    };
    document.head.appendChild(s);
  }
  function refresh() { addToHeader(); addToMenus(); }
  function watchMenus() {
    refresh();
    if (window.MutationObserver) { var t = 0; new MutationObserver(function () { addToHeader(); if (!t) t = setTimeout(function () { t = 0; addToMenus(); }, 60); }).observe(document.body, { childList: true, subtree: true }); }
  }
  function start() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    build(); watchMenus();
    addAccount();
    /* Fastaqim and The 99 Names of Allah have their own report form and shake */
    if (!/^\/(fastaqim|99-names-of-allah)\//i.test(location.pathname)) {
      var s = document.createElement("script"); s.src = HOME + "report.js"; document.head.appendChild(s);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
