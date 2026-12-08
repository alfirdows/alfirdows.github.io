/* Alfirdows link: a quiet "Alfirdows" line at the very bottom of every Alfirdows website.
 * Add this one line before </body> on any site:
 *   <script src="https://alfirdows.github.io/bar.js" defer></script>
 * It also adds "Alfirdows" inside the site's own menu where it has one.
 * Changing this file updates every site at once.
 * It leaves room for a site's fixed bottom tab bar so the line is never covered.
 */
(function () {
  if (window.__alfBar) return;
  window.__alfBar = 1;
  var SUN = '<svg width="16" height="16" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="alfg" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#F6E6B0"/><stop offset=".55" stop-color="#D9B65E"/><stop offset="1" stop-color="#A8822E"/></radialGradient></defs><circle cx="32" cy="34" r="17" fill="url(#alfg)"/><path d="M10 48h44" stroke="#1B4D3A" stroke-width="5" stroke-linecap="round"/></svg>';
  function skip(el, host) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      if (e === host) return true;
      var p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") return true;
    }
    return false;
  }
  /* height of a site's fixed bottom tab bar, if any */
  function bottomBarHeight(host) {
    var h = 0, vh = innerHeight, vw = innerWidth, all = document.body.getElementsByTagName("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i]; if (el === host) continue;
      var cs = getComputedStyle(el); if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
      var r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < vh * 0.35 && r.width > vw * 0.5 && r.bottom >= vh - 40 && r.top > vh * 0.5) h = Math.max(h, vh - r.top);
    }
    return h;
  }
  /* bottom of the last thing a visitor can actually see (ignores empty padding) */
  function contentBottom(host) {
    var m = 0, all = document.body.getElementsByTagName("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el === host || el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;
      var r = el.getBoundingClientRect(); if (r.height === 0 || r.width === 0) continue;
      var cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      var b = r.bottom - (parseFloat(cs.paddingBottom) || 0) - (parseFloat(cs.borderBottomWidth) || 0);
      if (b > m && !skip(el, host)) m = b;
    }
    return m + scrollY;
  }
  function build() {
    if (document.getElementById("alfirdows-bar")) return;
    var host = document.createElement("div");
    host.id = "alfirdows-bar"; host.className = "alfirdows-home";
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    root.innerHTML =
      '<style>:host{all:initial;display:block}' +
      '.b{display:flex;justify-content:center;padding:22px 16px 26px;font:600 13px/1 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}' +
      'a{display:inline-flex;align-items:center;gap:7px;color:#0F2A20;text-decoration:none;padding:8px 12px;border-radius:999px;opacity:.72;transition:opacity .2s,background .2s}' +
      'a:hover{opacity:1;background:rgba(15,42,32,.05)}a:focus-visible{outline:2px solid #8C6B1F;outline-offset:2px;opacity:1}' +
      '.n{font-weight:800;letter-spacing:-.01em;font-size:13.5px}@media print{.b{display:none}}</style>' +
      '<div class="b"><a href="https://alfirdows.github.io/">' + SUN + '<span class="n">Alfirdows</span></a></div>';
    document.body.appendChild(host);
    var busy = false;
    function fit() {
      busy = false;
      host.style.marginTop = "0"; host.style.paddingBottom = "0";
      var top = host.getBoundingClientRect().top + scrollY, gap = top - contentBottom(host);
      if (gap > 16) host.style.marginTop = -(gap - 8) + "px"; /* sit right after the last card */
      var h = bottomBarHeight(host); host.style.paddingBottom = h ? (h + 4) + "px" : "0";
    }
    function later() { if (!busy) { busy = true; setTimeout(fit, 250); } }
    fit(); setTimeout(fit, 1500);
    addEventListener("resize", later); addEventListener("hashchange", later); addEventListener("popstate", later);
    document.addEventListener("click", function () { setTimeout(later, 50); }, true);
    if (window.ResizeObserver) new ResizeObserver(later).observe(document.body);
  }

  /* Also add "Alfirdows" inside a site's own menu, where it has one */
  var HOME = "https://alfirdows.github.io/";
  var MARK = '<svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true" style="flex:none"><circle cx="32" cy="34" r="17" fill="#D9B65E"/><path d="M10 48h44" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
  function addToMenus() {
    /* shared header menu (The 99 Names of Allah, Tuhfat al-Atfal) */
    var panels = document.querySelectorAll(".hdpanel");
    for (var i = 0; i < panels.length; i++) {
      var pn = panels[i]; if (pn.querySelector(".alf-menu")) continue;
      var items = pn.querySelectorAll(".hdi"); if (!items.length) continue;
      var a = document.createElement("a"); a.className = "hdi alf-menu"; a.href = HOME;
      a.innerHTML = MARK + "<span>Alfirdows</span>";
      var lastItem = items[items.length - 1]; lastItem.parentNode.insertBefore(a, lastItem.nextSibling);
    }
    /* Fastaqim's More page */
    var more = document.getElementById("s-more");
    if (more && !more.querySelector(".alf-menu")) {
      var g = document.createElement("div"); g.className = "gl alf-menu";
      g.innerHTML = '<button type="button"><span class="ic c-g">' + MARK + '</span><span>Alfirdows</span><em>alfirdows.github.io</em><i class="ph ph-caret-right cv flip"></i></button>';
      g.firstChild.addEventListener("click", function () { location.href = HOME; });
      var groups = more.querySelectorAll(".gl"); var after = groups.length ? groups[groups.length - 1] : null;
      if (after) after.parentNode.insertBefore(g, after.nextSibling); else more.appendChild(g);
    }
  }
  function watchMenus() {
    addToMenus();
    if (window.MutationObserver) { var t = 0; new MutationObserver(function () { if (!t) t = setTimeout(function () { t = 0; addToMenus(); }, 60); }).observe(document.body, { childList: true, subtree: true }); }
  }
  function start() { build(); watchMenus(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
