/* Report a problem + shake to report, shared by Alfirdows websites (c) Alfirdows, all rights reserved.
 * bar.js loads it on the sites that do not have their own report form; the main site loads it itself.
 *   - a gentle shake of the phone, the flag button, or "Report a problem" at the bottom opens one small sheet
 *   - a picture of the screen is added for the visitor, who can see it and take it off before sending
 *   - iPhone only allows motion after a tap, so a small one-time note offers a "Turn on" button.
 *     Once allowed it counts for every Alfirdows website on that phone.
 * Reports go to the same free inbox as the "Share your idea" form (it can only be added to, never read by visitors).
 */
(function () {
  "use strict";
  if (window.ALF_REPORT) return;
  var HUB = "https://alfirdows.github.io/";
  var URL_ = "https://xnxqibdjjrgjqpszvdbe.supabase.co/rest/v1/alf_ideas";
  var KEY = "sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId"; /* public key: it can only add, never read */
  var OK = "alfirdows-shake", SEEN = "alfirdows-shake-note";
  /* title, what happened, picture, remove, send, sending, sent, failed, too short, close, note, turn on, is on, not allowed, privacy */
  var W = {
    en: ["Report a problem", "What went wrong?", "Picture of your screen", "Remove", "Send", "Sending…", "Sent. Thank you!", "It did not send. Check your connection and try again.", "Please write a little more.", "Close", "See a problem? Shake your phone to report it.", "Turn on", "Shake to report is on.", "Motion was not allowed. Close this page fully, open it again, then tap Turn on.", "We receive your words, this picture and the page address."],
    ar: ["الإبلاغ عن مشكلة", "ما المشكلة؟", "صورة شاشتك", "إزالة", "إرسال", "جارٍ الإرسال…", "أُرسلت. شكراً لك!", "لم تُرسل. تحقق من الاتصال وحاول مجدداً.", "اكتب المزيد من فضلك.", "إغلاق", "رأيت مشكلة؟ هزّ هاتفك للإبلاغ عنها.", "تفعيل", "تم تفعيل الهزّ للإبلاغ.", "لم يُسمح بالحركة. أغلق الصفحة تماماً وافتحها من جديد ثم اضغط تفعيل.", "يصلنا ما كتبته وهذه الصورة وعنوان الصفحة."],
    ur: ["مسئلہ بتائیں", "کیا مسئلہ ہوا؟", "آپ کی اسکرین کی تصویر", "ہٹائیں", "بھیجیں", "بھیجا جا رہا ہے…", "بھیج دیا گیا۔ شکریہ!", "نہیں بھیجا جا سکا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔", "براہِ کرم تھوڑا اور لکھیں۔", "بند کریں", "کوئی مسئلہ نظر آیا؟ بتانے کے لیے فون ہلائیں۔", "آن کریں", "ہلا کر بتانا آن ہے۔", "حرکت کی اجازت نہیں ملی۔ صفحہ مکمل بند کر کے دوبارہ کھولیں، پھر آن کریں دبائیں۔", "ہمیں آپ کے الفاظ، یہ تصویر اور صفحے کا پتہ ملتا ہے۔"],
    fr: ["Signaler un problème", "Que s’est-il passé ?", "Image de votre écran", "Retirer", "Envoyer", "Envoi…", "Envoyé. Merci !", "L’envoi a échoué. Vérifiez la connexion et réessayez.", "Écrivez un peu plus, s’il vous plaît.", "Fermer", "Un problème ? Secouez le téléphone pour le signaler.", "Activer", "« Secouer pour signaler » est activé.", "Mouvement non autorisé. Fermez complètement la page, rouvrez-la, puis touchez Activer.", "Nous recevons votre message, cette image et l’adresse de la page."],
    id: ["Laporkan masalah", "Apa yang terjadi?", "Gambar layar Anda", "Hapus", "Kirim", "Mengirim…", "Terkirim. Terima kasih!", "Gagal terkirim. Periksa koneksi lalu coba lagi.", "Tolong tulis sedikit lagi.", "Tutup", "Ada masalah? Goyangkan ponsel untuk melaporkannya.", "Aktifkan", "Goyang untuk melapor sudah aktif.", "Gerakan tidak diizinkan. Tutup halaman ini sepenuhnya, buka lagi, lalu ketuk Aktifkan.", "Kami menerima tulisan Anda, gambar ini, dan alamat halaman."],
    tr: ["Sorun bildir", "Ne oldu?", "Ekranınızın görüntüsü", "Kaldır", "Gönder", "Gönderiliyor…", "Gönderildi. Teşekkürler!", "Gönderilemedi. Bağlantını kontrol edip tekrar dene.", "Lütfen biraz daha yaz.", "Kapat", "Bir sorun mu var? Bildirmek için telefonunu salla.", "Aç", "Sallayarak bildirme açık.", "Harekete izin verilmedi. Sayfayı tamamen kapatıp yeniden aç, sonra Aç’a dokun.", "Bize yazdıkların, bu görüntü ve sayfa adresi ulaşır."],
    bn: ["সমস্যা জানান", "কী সমস্যা হয়েছে?", "আপনার স্ক্রিনের ছবি", "সরান", "পাঠান", "পাঠানো হচ্ছে…", "পাঠানো হয়েছে। ধন্যবাদ!", "পাঠানো যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।", "আরেকটু লিখুন।", "বন্ধ করুন", "সমস্যা দেখছেন? জানাতে ফোন ঝাঁকান।", "চালু করুন", "ঝাঁকিয়ে জানানো চালু হয়েছে।", "মোশনের অনুমতি মেলেনি। পেজটি পুরো বন্ধ করে আবার খুলে চালু করুন চাপুন।", "আমরা আপনার লেখা, এই ছবি ও পেজের ঠিকানা পাই।"],
    ms: ["Laporkan masalah", "Apa yang berlaku?", "Gambar skrin anda", "Buang", "Hantar", "Menghantar…", "Dihantar. Terima kasih!", "Tidak dapat dihantar. Semak sambungan dan cuba lagi.", "Sila tulis sedikit lagi.", "Tutup", "Ada masalah? Goncang telefon untuk melaporkannya.", "Hidupkan", "Goncang untuk melapor telah dihidupkan.", "Gerakan tidak dibenarkan. Tutup halaman ini sepenuhnya, buka semula, kemudian ketik Hidupkan.", "Kami menerima tulisan anda, gambar ini dan alamat halaman."],
    fa: ["گزارش مشکل", "چه مشکلی پیش آمد؟", "تصویر صفحه شما", "حذف", "ارسال", "در حال ارسال…", "ارسال شد. سپاسگزاریم!", "ارسال نشد. اتصال را بررسی و دوباره تلاش کنید.", "لطفاً کمی بیشتر بنویسید.", "بستن", "مشکلی دیدید؟ برای گزارش، گوشی را تکان دهید.", "روشن کردن", "گزارش با تکان دادن روشن است.", "اجازه حرکت داده نشد. صفحه را کامل ببندید، دوباره باز کنید و روشن کردن را بزنید.", "نوشته شما، این تصویر و نشانی صفحه به ما می‌رسد."],
    es: ["Informar de un problema", "¿Qué ha pasado?", "Imagen de tu pantalla", "Quitar", "Enviar", "Enviando…", "Enviado. ¡Gracias!", "No se envió. Revisa la conexión e inténtalo de nuevo.", "Escribe un poco más, por favor.", "Cerrar", "¿Ves un problema? Agita el móvil para informarnos.", "Activar", "Agitar para informar está activado.", "No se permitió el movimiento. Cierra del todo la página, ábrela de nuevo y toca Activar.", "Recibimos tus palabras, esta imagen y la dirección de la página."],
    sw: ["Ripoti tatizo", "Nini kimetokea?", "Picha ya skrini yako", "Ondoa", "Tuma", "Inatuma…", "Imetumwa. Asante!", "Haikutumwa. Angalia mtandao kisha ujaribu tena.", "Tafadhali andika zaidi kidogo.", "Funga", "Umeona tatizo? Itikise simu yako kuripoti.", "Washa", "Kutikisa kuripoti kumewashwa.", "Mwendo haukuruhusiwa. Funga ukurasa kabisa, ufungue tena, kisha uguse Washa.", "Tunapokea maneno yako, picha hii na anwani ya ukurasa."]
  };
  var FLAG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4h13l-2.5 4.5L18 13H5"/></svg>';
  var CLOSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function lang() { return (document.documentElement.lang || "en").slice(0, 2); }
  function w(i) { return (W[lang()] || W.en)[i]; }
  function rtl() { return /^(ar|ur|fa)$/.test(lang()); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function site() { return location.pathname.split("/")[1] || ""; }

  /* Everything lives in its own shadow root, so a site's styles and ours never touch */
  var host, root;
  var CSS = ':host{all:initial}*{box-sizing:border-box}button,textarea{font:inherit;color:inherit}' +
    '.w{font:400 16px/1.5 Manrope,Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0F2A20;-webkit-font-smoothing:antialiased}' +
    '.ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(15,42,32,.38);animation:f .2s ease-out}' +
    '.sh{width:100%;max-width:480px;max-height:92vh;overflow:auto;background:#fff;border-radius:24px 24px 0 0;padding:16px 20px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px -20px rgba(15,42,32,.4);animation:u .28s cubic-bezier(.2,.8,.2,1)}' +
    '@media(min-width:620px){.ov{align-items:center}.sh{border-radius:24px}}' +
    '.hd{display:flex;align-items:center;justify-content:space-between;gap:12px}.hd b{font-size:19px;font-weight:800;letter-spacing:-.02em}' +
    '.x{width:44px;height:44px;margin-inline-end:-10px;border:0;border-radius:50%;background:none;display:grid;place-items:center;cursor:pointer}.x:hover{background:#F5F8F6}' +
    'label{display:block;font-weight:700;font-size:14px;margin:8px 0 6px}' +
    'textarea{display:block;width:100%;min-height:104px;border:1px solid #D5DED9;border-radius:14px;padding:12px 14px;font-size:16px;background:#fff;resize:vertical}textarea:focus{outline:0;border-color:#8C6B1F;box-shadow:0 0 0 4px rgba(140,107,31,.14)}' +
    '.pic{display:flex;align-items:center;gap:14px;margin-top:14px;padding:10px;border-radius:14px;background:#F5F8F6;font-size:14px;font-weight:600;min-height:92px}.pic img{height:72px;width:auto;max-width:110px;border-radius:8px;border:1px solid #D5DED9;display:block}' +
    '.pic span{flex:1}.pic button{border:0;background:none;padding:10px;font-weight:700;font-size:14px;color:#8C6B1F;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.sp{width:20px;height:20px;border-radius:50%;border:2.5px solid #D5DED9;border-top-color:#8C6B1F;animation:s .7s linear infinite;margin:0 14px}' +
    '.go{width:100%;min-height:50px;margin-top:16px;border:0;border-radius:999px;background:#1B4D3A;color:#fff;font-weight:700;cursor:pointer}.go:disabled{opacity:.6}' +
    '.er{color:#B42318;font-size:14px;margin:10px 0 0;min-height:0}.pv{color:#5D7168;font-size:13px;margin:12px 0 0;text-align:center}' +
    '.on{display:flex;align-items:center;gap:12px;margin-top:12px;padding:8px 8px 8px 14px;border-radius:14px;background:#FBF5E6;font-size:14px;font-weight:600}.on span{flex:1}' +
    '.tn{flex:none;min-height:40px;padding:0 16px;border:0;border-radius:999px;background:#1B4D3A;color:#fff;font-weight:700;font-size:14px;cursor:pointer}' +
    '.nt{position:fixed;z-index:2147482000;left:12px;right:12px;bottom:calc(92px + env(safe-area-inset-bottom));max-width:440px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:10px;padding-inline:16px 6px;background:#fff;border:1px solid #EADCB5;border-radius:18px;box-shadow:0 18px 44px -16px rgba(15,42,32,.45);font-size:14px;font-weight:600;line-height:1.4;animation:u .3s cubic-bezier(.2,.8,.2,1)}.nt span{flex:1}.nt .x{margin:0;width:40px;height:40px;flex:none}' +
    '.ts{position:fixed;z-index:2147483001;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:88vw;padding:12px 18px;border-radius:14px;background:#0F2A20;color:#fff;font-size:14.5px;font-weight:600;text-align:center;animation:f .2s}' +
    'button:focus-visible{outline:2.5px solid #8C6B1F;outline-offset:2px}' +
    '@keyframes f{from{opacity:0}}@keyframes u{from{transform:translateY(24px);opacity:0}}@keyframes s{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important}}';
  function mount() {
    if (host) return;
    host = document.createElement("div"); host.id = "alfirdows-report";
    root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<style>" + CSS + '</style><div class="w"></div>';
    document.body.appendChild(host);
  }
  function add(cls, html) {
    mount(); var box = root.querySelector(".w"); box.dir = rtl() ? "rtl" : "ltr";
    var e = document.createElement("div"); e.className = cls; e.innerHTML = html; box.appendChild(e); return e;
  }
  function toast(msg) { var e = add("ts", ""); e.setAttribute("role", "status"); e.textContent = msg; setTimeout(function () { e.remove(); }, 4200); }

  /* Picture of what is on the screen now, as a light JPEG */
  var lib = null;
  function load() {
    if (window.html2canvas) return Promise.resolve();
    if (!lib) lib = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = HUB + "assets/vendor/h2c.min.js";
      s.onload = ok; s.onerror = function () { lib = null; no(new Error("picture tool")); }; document.head.appendChild(s);
    });
    return lib;
  }
  function picture() {
    return load().then(function () {
      return window.html2canvas(document.body, { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight,
        scale: Math.min(2, devicePixelRatio || 1), useCORS: true, logging: false, backgroundColor: "#ffffff", ignoreElements: function (e) { return e === host; } });
    }).then(function (c) {
      var k = Math.min(1, 900 / c.width), o = document.createElement("canvas");
      o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); o.getContext("2d").drawImage(c, 0, 0, o.width, o.height);
      var q = 0.72, d = o.toDataURL("image/jpeg", q);
      while (d.length > 550000 && q > 0.35) { q -= 0.12; d = o.toDataURL("image/jpeg", q); }
      return d.length <= 590000 ? d : null;
    });
  }

  var sheet = null, back = null;
  function close() { if (!sheet) return; sheet.remove(); sheet = null; document.removeEventListener("keydown", esc); if (back && back.focus) back.focus(); }
  function esc(e) { if (e.key === "Escape") close(); }
  function open() {
    if (sheet) return;
    if (note) { note.remove(); note = null; }
    root && root.querySelectorAll(".ts").forEach(function (e) { e.remove(); });
    back = document.activeElement;
    var shot = null;
    sheet = add("ov", '<form class="sh" role="dialog" aria-modal="true" novalidate><div class="hd"><b></b><button type="button" class="x">' + CLOSE + '</button></div><label for="m"></label><textarea id="m" maxlength="2000"></textarea><div class="pic"><i class="sp"></i><span></span></div><p class="er" role="alert"></p><button class="go" type="submit"></button><p class="pv"></p></form>');
    var q = function (s) { return sheet.querySelector(s); }, mine = sheet, form = q("form"), pic = q(".pic"), go = q(".go"), er = q(".er"), m = q("textarea");
    form.setAttribute("aria-label", w(0)); q(".hd b").textContent = w(0); q(".x").setAttribute("aria-label", w(9));
    q("label").textContent = w(1); pic.querySelector("span").textContent = w(2); go.textContent = w(4); q(".pv").textContent = w(14);
    q(".x").onclick = close; sheet.onclick = function (e) { if (e.target === mine) close(); };
    document.addEventListener("keydown", esc);
    if (matchMedia("(pointer:fine)").matches) m.focus();
    if (canAsk && !live) { /* iPhone, not turned on yet */
      var on = document.createElement("div"); on.className = "on"; on.innerHTML = '<span></span><button type="button" class="tn"></button>';
      on.firstChild.textContent = w(10); on.lastChild.textContent = w(11); on.lastChild.onclick = function () { turnOn(function (ok) { if (ok) on.remove(); }); };
      pic.insertAdjacentElement("afterend", on);
    }
    setTimeout(function () { /* let the sheet appear first */
      picture().then(function (d) {
        if (sheet !== mine) return; if (!d) return pic.remove();
        shot = d; pic.innerHTML = '<img alt=""><span></span><button type="button"></button>';
        pic.querySelector("img").src = d; pic.querySelector("span").textContent = w(2);
        var r = pic.querySelector("button"); r.textContent = w(3); r.onclick = function () { shot = null; pic.remove(); };
      }).catch(function () { if (sheet === mine) pic.remove(); });
    }, 60);
    form.onsubmit = function (e) {
      e.preventDefault(); er.textContent = "";
      var body = m.value.trim(); if (body.length < 5) { er.textContent = w(8); m.focus(); return; }
      go.disabled = true; go.textContent = w(5);
      fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ kind: "feedback", site: site().slice(0, 60) || null, body: body, lang: lang(), shot: shot, page: (location.pathname + location.hash).slice(0, 200) }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); if (sheet === mine) close(); if (navigator.vibrate) navigator.vibrate(20); toast(w(6)); })
        .catch(function () { er.textContent = w(7); go.disabled = false; go.textContent = w(4); });
    };
  }

  /* Shake: two quick moves within about a second */
  var canAsk = typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function";
  var live = false, n = 0, t = 0, last = 0, note = null;
  function onMotion(e) {
    if (!live) { live = true; setTimeout(function () { load().catch(function () {}); }, 1500); }
    var l = e.acceleration, f, now = Date.now();
    if (l && (l.x != null || l.y != null)) f = Math.hypot(l.x || 0, l.y || 0, l.z || 0);
    else { var a = e.accelerationIncludingGravity; if (!a || a.x == null) { live = false; return; } f = Math.abs(Math.hypot(a.x, a.y || 0, a.z || 0) - 9.81); }
    if (f <= 6 || now - t < 110) return;
    if (now - t > 1100) n = 0;
    n++; t = now;
    if (n >= 2 && now - last > 4000) { last = now; n = 0; if (!sheet) { if (navigator.vibrate) navigator.vibrate(20); open(); } }
  }
  addEventListener("devicemotion", onMotion);
  function turnOn(done) { /* must run inside a tap */
    if (!canAsk) return;
    var p; try { p = DeviceMotionEvent.requestPermission(); } catch (e) { p = Promise.reject(e); }
    p.then(function (r) { return r === "granted"; }, function () { return false; }).then(function (ok) {
      if (ok) set(OK, "1"); toast(ok ? w(12) : w(13)); if (done) done(ok);
    });
  }
  /* Allowed before: iPhone still wants a tap on every new page, but asks nothing. A scroll is not a tap, so keep trying. */
  if (canAsk && get(OK)) {
    var busy = false, stop = function () { removeEventListener("touchend", again, true); removeEventListener("click", again, true); };
    var again = function (e) {
      if (busy || e.isTrusted === false) return; if (live) return stop();
      var p; try { p = DeviceMotionEvent.requestPermission(); } catch (x) { return; }
      busy = true; p.then(stop, function () {}).then(function () { busy = false; });
    };
    addEventListener("touchend", again, true); addEventListener("click", again, true);
  } else if (canAsk && !get(SEEN)) setTimeout(function () {
    if (live || sheet) return;
    note = add("nt", '<span></span><button type="button" class="tn"></button><button type="button" class="x">' + CLOSE + "</button>");
    var b = note.querySelectorAll("button"); note.firstChild.textContent = w(10); b[0].textContent = w(11); b[1].setAttribute("aria-label", w(9));
    var end = function () { set(SEEN, "1"); if (note) { note.remove(); note = null; } };
    b[0].onclick = function () { turnOn(); end(); }; b[1].onclick = end;
  }, 5000);

  /* A flag button beside the site's own header buttons */
  var SPOTS = [["header.top .hdr2 .hctl", "in"], ["header.top > #openSettings", "before"], ["#top #langBox", "before"]]; /* Tuhfa, JustVocal, main site */
  function flag() {
    if (document.getElementById("alf-flag")) { var o = document.getElementById("alf-flag"); if (o.title !== w(0)) { o.title = w(0); o.setAttribute("aria-label", w(0)); } return; }
    for (var i = 0; i < SPOTS.length; i++) {
      var el = document.querySelector(SPOTS[i][0]); if (!el) continue;
      var b = document.createElement("button"); b.type = "button"; b.id = "alf-flag"; b.innerHTML = FLAG; b.title = w(0); b.setAttribute("aria-label", w(0));
      b.style.cssText = "display:inline-grid;place-items:center;flex:none;width:40px;height:40px;padding:0;margin:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;" + (SPOTS[i][1] === "before" ? "margin-inline-start:auto;" : "");
      b.onclick = open;
      if (SPOTS[i][1] === "in") el.appendChild(b); else el.parentNode.insertBefore(b, el);
      return;
    }
  }
  window.ALF_REPORT = { open: open, turnOn: turnOn, flag: flag, title: function () { return w(0); }, canAsk: canAsk };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", flag); else flag();
  new MutationObserver(flag).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
