/* Alfirdows bar: a slim "Alfirdows · All websites" link at the top of every Alfirdows website.
 * Add this one line before </body> on any site:
 *   <script src="https://alfirdows.github.io/bar.js" defer></script>
 * Changing this file updates the bar on every site at once.
 */
(function () {
  if (window.__alfBar || location.hostname !== "alfirdows.github.io" && !/[?&]alfbar/.test(location.search) && location.protocol !== "file:") return;
  window.__alfBar = 1;
  var L = { en: "All websites", ar: "كل المواقع", ur: "تمام ویب سائٹس", fr: "Tous les sites", id: "Semua situs", tr: "Tüm siteler", bn: "সব ওয়েবসাইট" };
  function lang() {
    var l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    try { var s = localStorage.getItem("alfirdows-lang"); if (!document.documentElement.lang && s) l = s; } catch (e) {}
    return L[l] ? l : "en";
  }
  function build() {
    if (document.getElementById("alfirdows-bar")) return;
    var host = document.createElement("div");
    host.id = "alfirdows-bar";
    host.className = "alfirdows-home";
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var l = lang(), rtl = l === "ar" || l === "ur";
    root.innerHTML =
      '<style>:host{all:initial;display:block}' +
      '.b{display:flex;align-items:center;justify-content:space-between;gap:12px;height:36px;padding:0 max(16px,env(safe-area-inset-left));background:#fff;border-bottom:1px solid #E6E8EE;font:600 13px/1 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;color:#141B34;-webkit-font-smoothing:antialiased}' +
      'a{color:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:7px;padding:6px 8px;margin:0 -8px;border-radius:999px;transition:background .2s}' +
      'a:hover{background:#F5F6F8}a:focus-visible{outline:2px solid #C46A12;outline-offset:1px}' +
      '.n{font-weight:800;letter-spacing:-.01em;font-size:14px}.all{color:#454E6B}' +
      'svg{flex:none}' +
      '@media print{.b{display:none}}</style>' +
      '<div class="b" dir="' + (rtl ? "rtl" : "ltr") + '">' +
      '<a href="https://alfirdows.github.io/" aria-label="Alfirdows"><svg width="18" height="18" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="g" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#FFE3A1"/><stop offset=".55" stop-color="#F2A33A"/><stop offset="1" stop-color="#D9731C"/></radialGradient></defs><circle cx="32" cy="34" r="17" fill="url(#g)"/><path d="M10 48h44" stroke="#141B34" stroke-width="5" stroke-linecap="round"/></svg><span class="n">Alfirdows</span></a>' +
      '<a class="all" href="https://alfirdows.github.io/#websites">' + L[l] +
      '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"' + (rtl ? ' style="transform:scaleX(-1)"' : "") + '><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>' +
      "</div>";
    document.body.insertBefore(host, document.body.firstChild);
  }
  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();
