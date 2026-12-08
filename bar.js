/* Alfirdows link: a quiet "Alfirdows" line at the very bottom of every Alfirdows website.
 * Add this one line before </body> on any site:
 *   <script src="https://alfirdows.github.io/bar.js" defer></script>
 * Changing this file updates every site at once.
 * It leaves room for a site's fixed bottom tab bar so the line is never covered.
 */
(function () {
  if (window.__alfBar) return;
  window.__alfBar = 1;
  var SUN = '<svg width="16" height="16" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="alfg" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#F6E6B0"/><stop offset=".55" stop-color="#D9B65E"/><stop offset="1" stop-color="#A8822E"/></radialGradient></defs><circle cx="32" cy="34" r="17" fill="url(#alfg)"/><path d="M10 48h44" stroke="#1B4D3A" stroke-width="5" stroke-linecap="round"/></svg>';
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
    function pad() { var h = bottomBarHeight(host); host.style.paddingBottom = h ? (h + 4) + "px" : "0"; }
    pad(); addEventListener("resize", pad); setTimeout(pad, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
