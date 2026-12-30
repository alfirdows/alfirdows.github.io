/*! Alfirdows Account · one sign-in for every site under alfirdows.github.io
 *
 * Add to any Alfirdows site with ONE line, before </body>:
 *   <script src="https://alfirdows.github.io/account/alfirdows-account.js" defer></script>
 * Then place the account button anywhere in the page's top bar:
 *   <alf-account></alf-account>
 *
 * Why one sign-in works everywhere: every site lives on the same address (alfirdows.github.io),
 * so they share the browser's saved session. Sign in on one site and you are signed in on all.
 * It uses the same Supabase project and saved session as Fastaqim, so Fastaqim accounts already work.
 *
 * Storage rule: each site keeps its data on the person's device (localStorage).
 * Only a small copy per site (bookmarks, progress; max 100 KB) is saved to the account. Recordings never are.
 * Visitors without an account download nothing extra: the sign-in library loads only for someone who is signed in.
 *
 * API (all optional):
 *   await ALF.ready()            -> the signed-in user, or null
 *   ALF.user()                   -> the signed-in user right now, or null
 *   ALF.on(fn)                   -> fn(user) runs whenever someone signs in or out
 *   ALF.signIn()                 -> opens the shared sign-in page, then comes back here
 *   ALF.signOut()
 *   await ALF.load('itqaan')     -> {data, updated_at} or null
 *   ALF.save('itqaan', data)     -> saves a small copy to the account (waits 1.5 s, then saves once)
 *   ALF.syncOn()                 -> false if the person turned syncing off on the account page
 *   ALF.lang()                   -> the person's chosen language code
 *   ALF.name(user)               -> display name
 *   ALF.track({id, keys, empty}) -> keeps a site's localStorage progress in step with the account:
 *        id: the site's name · keys(k): true for the keys to copy · empty(copy): true when there is nothing worth keeping yet
 *        returns {sync(manual), state(), wipe()}; state() -> {on, at, email}
 */
(function () {
  'use strict';
  if (window.ALF) return;

  var CFG = {
    url: 'https://xnxqibdjjrgjqpszvdbe.supabase.co',
    key: 'sb_publishable_FEdG6lWjiGjEhwXEpUw77Q_YxFohEId', /* public by design; safe in the page */
    gcid: '877677669475-c5q3mmae9mekj60oj6igittia1gohjeu.apps.googleusercontent.com',
    origin: 'https://alfirdows.github.io',
    page: 'https://alfirdows.github.io/account/'
  };
  /* kept inside the site and pinned to one tested version, so it never changes or disappears by itself */
  var HERE = (document.currentScript && document.currentScript.src) || CFG.page;
  var SUPA_JS = new URL('supabase-2.120.0.js', HERE).href;
  var LANGS = ['en', 'ar', 'ur', 'fr', 'id', 'tr', 'bn', 'ms', 'fa', 'es', 'sw'];
  var RTL = { ar: 1, ur: 1, fa: 1 };
  var SKEY = 'sb-xnxqibdjjrgjqpszvdbe-auth-token';

  /* Same "keep me signed in" store as Fastaqim, so both share one session. */
  var REM = 'fastaqim.rem';
  var STORE = {
    getItem: function (k) { try { var v = localStorage.getItem(k); return v != null ? v : sessionStorage.getItem(k); } catch (e) { return null; } },
    setItem: function (k, v) {
      try {
        var keep = localStorage.getItem(REM) !== '0';
        (keep ? localStorage : sessionStorage).setItem(k, v);
        (keep ? sessionStorage : localStorage).removeItem(k);
      } catch (e) {}
    },
    removeItem: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
  };

  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = ok; s.onerror = function () { no(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }

  /* who is signed in, read straight from the saved session (no library, no waiting) */
  function saved() { try { var v = JSON.parse(STORE.getItem(SKEY)); return v && v.user && v.refresh_token ? v.user : null; } catch (e) { return null; } }

  /* a request that hangs is stopped after 15 s; a server that is down never signs anyone out */
  function sbFetch(u, o) {
    o = Object.assign({}, o || {}); var t = 0;
    if (!o.signal && window.AbortController) { var ac = new AbortController(); o.signal = ac.signal; t = setTimeout(function () { ac.abort(); }, 15000); }
    return fetch(u, o).then(function (r) { clearTimeout(t); if (r.status >= 500) throw new TypeError('Failed to fetch (' + r.status + ')'); return r; },
      function (e) { clearTimeout(t); throw e; });
  }

  var SB = null, USER = saved(), P = null, subs = [];
  function emit() { subs.slice().forEach(function (f) { try { f(USER); } catch (e) {} }); }

  function client() {
    if (P) return P;
    P = (async function () {
      if (window.FQA && typeof window.FQA.sb === 'function') {
        SB = await window.FQA.sb(); /* reuse Fastaqim's client on Fastaqim pages */
      } else {
        if (!window.supabase || !window.supabase.createClient) await load(SUPA_JS);
        SB = window.supabase.createClient(CFG.url, CFG.key, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: location.href.indexOf(CFG.page) === 0, flowType: 'implicit', storage: STORE },
          global: { fetch: sbFetch }
        });
      }
      try { var r = await SB.auth.getSession(); USER = r.data && r.data.session ? r.data.session.user : saved(); } catch (e) { USER = saved(); }
      SB.auth.onAuthStateChange(function (ev, ses) {
        var u = ses ? ses.user : (ev === 'SIGNED_OUT' ? null : USER);
        var changed = (u && u.id) !== (USER && USER.id) || ev === 'USER_UPDATED';
        USER = u;
        if (changed) emit();
        if (ev === 'PASSWORD_RECOVERY') document.dispatchEvent(new CustomEvent('alf:recovery'));
      });
      return SB;
    })();
    P.catch(function () { P = null; });
    return P;
  }

  /* signed in or out in another tab, or on another Alfirdows site before coming back to this one */
  function recheck() { var u = saved(); if ((u && u.id) !== (USER && USER.id)) { USER = u; emit(); } }
  window.addEventListener('storage', function (e) { if (e.key === SKEY) recheck(); });
  window.addEventListener('pageshow', recheck);

  /* Only ever return to a page on alfirdows.github.io (never an outside site). */
  function safeNext(u) {
    try { var x = new URL(u, location.href); if (x.origin === CFG.origin || x.origin === location.origin) return x.href; } catch (e) {}
    return null;
  }

  function lang() {
    var l = null;
    try { l = localStorage.getItem('alfirdows-lang'); } catch (e) {}
    if (!l && USER && USER.user_metadata) l = USER.user_metadata.lang;
    if (!l) l = (document.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase();
    return LANGS.indexOf(l) > -1 ? l : 'en';
  }

  function name(u) {
    u = u || USER; if (!u) return '';
    var m = u.user_metadata || {};
    return (m.display_name || m.full_name || m.name || (u.email || '').split('@')[0] || '').trim();
  }

  function syncOn() { try { return localStorage.getItem('alfirdows.sync') !== '0'; } catch (e) { return true; } }

  var SITE_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
  async function loadSite(site) {
    if (!SITE_RE.test(site)) throw new Error('ALF: bad site id');
    var c = await client(); if (!USER) return null;
    var r = await c.from('alf_sync').select('data,updated_at').eq('site', site).maybeSingle();
    if (r.error) throw r.error;
    return r.data || null;
  }
  var timers = {};
  function save(site, data) {
    if (!SITE_RE.test(site)) return Promise.reject(new Error('ALF: bad site id'));
    if (!syncOn()) return Promise.resolve(false);
    clearTimeout(timers[site]);
    return new Promise(function (ok, no) {
      timers[site] = setTimeout(async function () {
        try {
          var c = await client(); if (!USER) return ok(false);
          var r = await c.from('alf_sync').upsert({ user_id: USER.id, site: site, data: data }, { onConflict: 'user_id,site' });
          if (r.error) throw r.error; ok(true);
        } catch (e) { no(e); }
      }, 1500);
    });
  }

  /* ---------- keeping one site's progress in step ----------
     The phone's copy is always the working one. The account copy changes only when the phone's did, and if another
     phone changed the account copy meanwhile, the person chooses which one to keep. Nothing is ever merged by guessing. */
  function hash(o) { var s = JSON.stringify(o), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + '.' + s.length; }
  function ar() { return (document.documentElement.lang || '').slice(0, 2) === 'ar'; }
  function X(en, a) { return ar() ? a : en; }
  function when(d) { try { return new Date(d).toLocaleString(ar() ? 'ar' : 'en', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return d; } }
  var SHEET = '.b{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(15,42,32,.45);font:16px/1.6 Manrope,"IBM Plex Sans Arabic",system-ui,-apple-system,sans-serif;color:#0F2A20}'
    + '.s{box-sizing:border-box;width:100%;max-width:480px;max-height:92vh;overflow:auto;background:#fff;border-radius:24px 24px 0 0;padding:26px 20px calc(22px + env(safe-area-inset-bottom))}@media(min-width:560px){.b{align-items:center}.s{border-radius:24px;padding:28px}}'
    + 'h2{margin:0 0 6px;font-size:21px;line-height:1.35;font-weight:800}p{margin:0 0 16px;font-size:15px;color:#3D544B}'
    + 'button{display:block;box-sizing:border-box;width:100%;text-align:start;font:inherit;color:inherit;background:#fff;border:1px solid #D5DED9;border-radius:16px;padding:14px 16px;margin-top:10px;cursor:pointer}button b{display:block;font-size:16px}button small{color:#5C7068;font-size:13.5px}'
    + 'button:hover{border-color:#1B4D3A}button:focus-visible{outline:2.5px solid #8C6B1F;outline-offset:2px}.l{border:0;text-align:center;font-weight:700;padding:12px}'
    + '.t{position:fixed;z-index:2147483001;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:88vw;box-sizing:border-box;padding:12px 18px;border-radius:14px;background:#0F2A20;color:#fff;font:600 14.5px/1.5 Manrope,"IBM Plex Sans Arabic",system-ui,sans-serif;text-align:center}';
  function layer() {
    var h = document.createElement('div'); h.setAttribute('data-alf-layer', ''); h.dir = ar() ? 'rtl' : 'ltr';
    var r = h.attachShadow({ mode: 'open' }); r.innerHTML = '<style>' + SHEET + '</style>'; document.body.appendChild(h); return { h: h, r: r };
  }
  function toast(m) { var l = layer(), d = document.createElement('div'); d.className = 't'; d.setAttribute('role', 'status'); d.textContent = m; l.r.appendChild(d); setTimeout(function () { l.h.remove(); }, 3800); }

  function track(o) {
    var MK = 'alf.sync.' + o.id, OFF = 'alf.off.' + o.id, busy = false, asking = false;
    var get = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
    var put = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    function mark() { var m = get(MK); return m && USER && m.uid === USER.id ? m : null; }
    function collect() { var c = {}; Object.keys(localStorage).filter(o.keys).sort().forEach(function (k) { c[k] = localStorage.getItem(k); }); return c; }
    function apply(d) {
      Object.keys(localStorage).filter(o.keys).forEach(function (k) { localStorage.removeItem(k); });
      Object.keys(d).forEach(function (k) { if (o.keys(k) && typeof d[k] === 'string') localStorage.setItem(k, d[k]); });
    }
    function changed() { if (o.changed) try { o.changed(); } catch (e) {} }
    function done(d, at) { put(MK, { uid: USER.id, hash: hash(d), at: at }); changed(); }
    function bring(srv) { apply(srv.data); done(collect(), srv.updated_at); toast(X('Progress brought from your account.', 'جُلب تقدّمك من حسابك.')); setTimeout(function () { location.reload(); }, 900); }
    /* returns false when another phone saved in between */
    async function upload(c, local, base) {
      if (new Blob([JSON.stringify(local)]).size > 100000) { put(OFF, 'big'); toast(X('Your progress is too large to copy to the account. It stays safe on this device.', 'تقدّمك أكبر من أن يُنسخ إلى الحساب، وهو محفوظ على هذا الجهاز.')); return true; }
      var r = base ? await c.from('alf_sync').update({ data: local }).eq('user_id', USER.id).eq('site', o.id).eq('updated_at', base).select('updated_at')
        : await c.from('alf_sync').upsert({ user_id: USER.id, site: o.id, data: local }, { onConflict: 'user_id,site' }).select('updated_at');
      if (r.error) throw r.error;
      if (!r.data || !r.data.length) return false;
      done(local, r.data[0].updated_at); return true;
    }
    async function sync(manual) {
      if (manual) put(OFF, null);
      if (busy || asking || !USER || !syncOn() || get(OFF)) return;
      busy = true;
      try {
        var c = await client(); if (!USER) return;
        for (var i = 0; i < 3; i++) {
          var srv = await loadSite(o.id), local = collect(), h = hash(local), m = mark();
          var has = srv && srv.data && Object.keys(srv.data).length;
          if (!has) { if (o.empty(local)) break; if (await upload(c, local, srv && srv.updated_at)) break; continue; }
          var same = {}; Object.keys(srv.data).sort().forEach(function (k) { same[k] = srv.data[k]; });
          if (hash(same) === h) { done(local, srv.updated_at); break; }
          if (m && srv.updated_at === m.at) { if (h === m.hash || await upload(c, local, m.at)) break; continue; }
          if (o.empty(local) || (m && h === m.hash)) { bring(srv); return; }
          choose(local, srv); return;
        }
        if (manual) toast(X('Saved to your account.', 'حُفظ في حسابك.'));
      } catch (e) {
        if (manual) toast(X('We couldn’t reach your account. Your progress is safe on this device, and we will try again later.', 'تعذّر الوصول إلى حسابك. تقدّمك محفوظ على هذا الجهاز، وسنحاول مرة أخرى لاحقًا.'));
      } finally { busy = false; }
    }
    function choose(local, srv) {
      asking = true;
      var l = layer(), b = document.createElement('div'); b.className = 'b';
      b.innerHTML = '<div class="s" role="dialog" aria-modal="true" aria-labelledby="h"><h2 id="h">' + X('Which progress should we keep?', 'أي تقدّم نحتفظ به؟') + '</h2><p>'
        + X('This device and your account have different progress. Pick one, and it replaces the other.', 'على هذا الجهاز تقدّم مختلف عمّا في حسابك. اختر واحدًا ليحلّ محلّ الآخر.') + '</p>'
        + '<button data-k="srv"><b>' + X('Use my account’s progress', 'استخدام تقدّم الحساب') + '</b><small>' + X('Saved ', 'حُفظ ') + esc(when(srv.updated_at)) + '</small></button>'
        + '<button data-k="loc"><b>' + X('Keep this device’s progress', 'الاحتفاظ بتقدّم هذا الجهاز') + '</b><small>' + X('We copy it to your account', 'ننسخه إلى حسابك') + '</small></button>'
        + '<button class="l" data-k="no">' + X('Decide later', 'لاحقًا') + '</button></div>';
      l.r.appendChild(b); b.querySelector('button').focus();
      var close = function () { l.h.remove(); };
      b.querySelector('[data-k=srv]').onclick = function () { close(); asking = false; bring(srv); };
      b.querySelector('[data-k=loc]').onclick = async function () {
        close(); asking = false;
        try { if (await upload(await client(), collect(), srv.updated_at)) toast(X('Saved to your account.', 'حُفظ في حسابك.')); else sync(false); }
        catch (e) { toast(X('We couldn’t reach your account. Please try again.', 'تعذّر الوصول إلى حسابك. حاول مرة أخرى.')); }
      };
      b.querySelector('[data-k=no]').onclick = close; /* asks again on the next visit */
    }
    async function wipe() { var c = await client(), r = await c.from('alf_sync').delete().eq('user_id', USER.id).eq('site', o.id); if (r.error) throw r.error; put(MK, null); put(OFF, 1); changed(); }
    function quiet() { if (USER && !busy) { var m = mark(); if (!m || hash(collect()) !== m.hash) sync(false); } }
    setInterval(quiet, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') quiet(); else if (USER) sync(false); });
    ALF.on(function () { changed(); if (USER) sync(false); });
    if (USER) setTimeout(function () { sync(false); }, 1200);
    return { sync: sync, wipe: wipe, state: function () { var m = mark(); return { on: !!USER && syncOn() && !get(OFF), at: m && m.at, asking: asking, email: USER && USER.email || '' }; } };
  }

  /* ---------- Fastaqim's own copy ----------
     Fastaqim also keeps a copy of each person's planner in Google Firebase, with its own sign-in on this device (the same
     address, so it can be seen from here). Signing out and deleting the account must cover that copy too. */
  var FB = {
    user: 'fq.fbUser', /* set by Fastaqim while someone is signed in there */
    lib: CFG.origin + '/fastaqim/vendor/firebase-12.19.0.js',
    app: { apiKey: 'AIzaSyBbi1U99pBHCa2NRrsB1_v65nWksUqKNIo', authDomain: 'planner-site-a6f0d.firebaseapp.com', projectId: 'planner-site-a6f0d', appId: '1:118789210584:web:475f9f8a40deb19c75f2ad' } /* public by design; same as fastaqim/fq-fb.js */
  };
  function fbSaved() { try { return JSON.parse(localStorage.getItem(FB.user) || 'null'); } catch (e) { return null; } }
  /* works with no internet; Fastaqim pages open in other tabs notice by themselves */
  function fbSignOut() {
    try { Object.keys(localStorage).forEach(function (k) { if (k === FB.user || k.indexOf('firebase:authUser:') === 0) localStorage.removeItem(k); }); } catch (e) {}
    return new Promise(function (ok) {
      setTimeout(ok, 2000);
      try {
        var q = indexedDB.open('firebaseLocalStorageDb'), fresh = false;
        q.onupgradeneeded = function () { fresh = true; q.transaction.abort(); }; /* never signed in here: do not leave an empty database behind */
        q.onerror = ok;
        q.onsuccess = function () {
          var d = q.result;
          if (fresh || !d.objectStoreNames.contains('firebaseLocalStorage')) { d.close(); return ok(); }
          var x = d.transaction('firebaseLocalStorage', 'readwrite'), st = x.objectStore('firebaseLocalStorage'), a = st.getAllKeys();
          a.onsuccess = function () { a.result.forEach(function (k) { if (String(k).indexOf('firebase:authUser:') === 0) st.delete(k); }); };
          x.oncomplete = x.onerror = x.onabort = function () { d.close(); ok(); };
        };
      } catch (e) { ok(); }
    });
  }
  var FBP = null;
  function fbOpen() {
    if (FBP) return FBP;
    FBP = (async function () {
      if (!window.FBSDK) await load(FB.lib);
      var F = window.FBSDK, app = F.initializeApp(FB.app), auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] });
      var db = F.initializeFirestore(app, { localCache: F.memoryLocalCache() });
      try { if (localStorage.getItem('fq.fbEmu')) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); } } catch (e) {} /* local tests only, same switch as Fastaqim */
      var u = await new Promise(function (ok) { var off = F.onAuthStateChanged(auth, function (x) { setTimeout(function () { off(); }, 0); ok(x); }); });
      return { F: F, db: db, u: u };
    })();
    FBP.catch(function () { FBP = null; });
    return FBP;
  }
  function late(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new TypeError('Failed to fetch')); }, ms); })]); }
  /* Schedules (on = true) or cancels the deletion of the Fastaqim data, in the same way as Fastaqim's own "Delete my account".
     Resolves to true when the Firebase copy was reached, false when nobody is signed in to Fastaqim here under this account. */
  async function plannerDelete(on) {
    var c = await client(), at = Date.now(), r = await c.from('fastaqim_state').select('state').eq('user_id', USER.id).maybeSingle();
    if (r.error) throw r.error;
    function change(st) { st = Object.assign({}, st || {}); if (!on) delete st.deletedAt; else if (!st.deletedAt) st.deletedAt = at; return st; }
    if (r.data) { r = await c.from('fastaqim_state').update({ state: change(r.data.state) }).eq('user_id', USER.id); if (r.error) throw r.error; }
    if (!fbSaved()) return false;
    var f = await late(fbOpen(), 15000);
    if (!f.u || (f.u.email || '').toLowerCase() !== (USER.email || '').toLowerCase()) return false;
    var ref = f.F.doc(f.db, 'users', f.u.uid), d = await late(f.F.getDoc(ref), 15000);
    if (d.exists()) {
      var st = JSON.parse(d.data().state || '{}') || {};
      if (!!st.deletedAt !== !!on) await late(f.F.setDoc(ref, { state: JSON.stringify(change(st)), updated_at: new Date().toISOString() }, { merge: true }), 15000);
    }
    return true;
  }

  function signInUrl(next) {
    var n = safeNext(next || location.href);
    return CFG.page + (n && n.indexOf(CFG.page) !== 0 ? '?next=' + encodeURIComponent(n) : '');
  }

  var ALF = {
    config: CFG, client: client, safeNext: safeNext, lang: lang, name: name, syncOn: syncOn,
    ready: function () { return USER ? client().then(function () { return USER; }) : Promise.resolve(null); },
    user: function () { return USER; },
    on: function (f) { subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; },
    signInUrl: signInUrl,
    signIn: function (next) { location.assign(signInUrl(next)); },
    signOut: async function (all) {
      try { var c = await client(), r = await c.auth.signOut({ scope: all ? 'global' : 'local' }); if (r.error && !all) await c.auth.signOut({ scope: 'local' }); } catch (e) {}
      await fbSignOut();
      STORE.removeItem(SKEY); USER = null; emit(); /* always signs out here, even with no internet */
    },
    load: loadSite, save: save, track: track, plannerDelete: plannerDelete,
    setRemember: function (keep) { try { localStorage.setItem(REM, keep ? '1' : '0'); } catch (e) {} },
    _setPreviewUser: function (u) { USER = u; emit(); } /* used only by the account page's ?preview mode */
  };
  window.ALF = ALF;

  /* ---------- <alf-account> : the small account button for any site's top bar ---------- */
  var T = {
    signIn:  ['Sign in', 'الدخول', 'سائن اِن', 'Se connecter', 'Masuk', 'Giriş yap', 'সাইন ইন', 'Log masuk', 'ورود', 'Iniciar sesión', 'Ingia'],
    account: ['Your account', 'حسابك', 'آپ کا اکاؤنٹ', 'Votre compte', 'Akun Anda', 'Hesabınız', 'আপনার অ্যাকাউন্ট', 'Akaun anda', 'حساب شما', 'Tu cuenta', 'Akaunti yako'],
    signOut: ['Sign out', 'تسجيل الخروج', 'سائن آؤٹ', 'Se déconnecter', 'Keluar', 'Çıkış yap', 'সাইন আউট', 'Log keluar', 'خروج', 'Cerrar sesión', 'Ondoka'],
    menu:    ['Account menu', 'قائمة الحساب', 'اکاؤنٹ مینو', 'Menu du compte', 'Menu akun', 'Hesap menüsü', 'অ্যাকাউন্ট মেনু', 'Menu akaun', 'منوی حساب', 'Menú de la cuenta', 'Menyu ya akaunti']
  };
  /* the button speaks the language of the page it sits on */
  function pageLang() { var l = (document.documentElement.lang || '').slice(0, 2).toLowerCase(); return LANGS.indexOf(l) > -1 ? l : lang(); }
  function t(k) { return T[k][LANGS.indexOf(pageLang())]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) {
    var p = String(n || '').trim().split(/\s+/).filter(Boolean);
    var s = p.length > 1 ? p[0][0] + p[p.length - 1][0] : (p[0] || '?').slice(0, 2);
    return s.toUpperCase();
  }

  var CSS = ':host{display:inline-flex;vertical-align:middle;font-family:Manrope,"IBM Plex Sans Arabic","Noto Nastaliq Urdu","Hind Siliguri",system-ui,sans-serif;--ink:#0F2A20;--line:#E4EAE6;--accent:#8C6B1F}'
    + '*{box-sizing:border-box}button,a{font:inherit;-webkit-tap-highlight-color:transparent}'
    + '.in{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;transition:border-color .15s,box-shadow .15s}'
    + '.in:hover{border-color:#C9D4CE;box-shadow:0 1px 2px rgba(15,42,32,.06)}'
    + '.in:focus-visible,.av:focus-visible,.mi:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'
    + '.in svg{width:16px;height:16px;flex:none}'
    + ':host([compact]) .in{width:38px;padding:0;justify-content:center}:host([compact]) .in svg{width:18px;height:18px}:host([compact]) .in span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'
    + '@media(max-width:480px){:host([short]) .in{width:38px;padding:0;justify-content:center}:host([short]) .in svg{width:18px;height:18px}:host([short]) .in span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}'
    + '.w{position:relative}'
    + '.av{width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:#F5F8F6;color:var(--ink);font-size:13px;font-weight:700;letter-spacing:.02em;cursor:pointer;display:grid;place-items:center;padding:0}'
    + '.av:hover{border-color:#C9D4CE}'
    + '.m{position:absolute;top:calc(100% + 8px);inset-inline-end:0;min-width:240px;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 32px -8px rgba(15,42,32,.18);padding:6px;z-index:1000}'
    + '.m[hidden]{display:none}'
    + '.hd{padding:10px 12px 12px;border-bottom:1px solid var(--line);margin-bottom:6px}'
    + '.nm{font-weight:700;font-size:14px;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.em{font-size:12.5px;color:#5C7068;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:ltr;text-align:start}'
    + '.mi{display:block;width:100%;text-align:start;border:0;background:none;color:var(--ink);font-size:14px;padding:10px 12px;border-radius:9px;cursor:pointer;text-decoration:none}'
    + '.mi:hover{background:#F5F8F6}';

  var USER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8"/></svg>';

  if (window.customElements && !customElements.get('alf-account')) {
    customElements.define('alf-account', class extends HTMLElement {
      connectedCallback() {
        this._r = this.shadowRoot || this.attachShadow({ mode: 'open' });
        var self = this;
        this._off = ALF.on(function () { self.draw(); });
        this.draw();
        if (USER) client().then(function () { self.draw(); }).catch(function () {});
        this._doc = function (e) { if (!self.contains(e.target) && e.composedPath().indexOf(self) < 0) self.close(); };
        document.addEventListener('click', this._doc);
        this._mo = new MutationObserver(function () { self.draw(); }); this._mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      }
      disconnectedCallback() { if (this._off) this._off(); if (this._mo) this._mo.disconnect(); this._r = null; document.removeEventListener('click', this._doc); }
      close() { var m = this._r && this._r.querySelector('.m'); if (m) { m.hidden = true; var b = this._r.querySelector('.av'); if (b) b.setAttribute('aria-expanded', 'false'); } }
      draw() {
        var u = USER, r = this._r, l = pageLang();
        this.setAttribute('dir', RTL[l] ? 'rtl' : 'ltr');
        if (!u) {
          r.innerHTML = '<style>' + CSS + '</style><a class="in" part="button" href="' + esc(signInUrl()) + '">' + USER_ICON + '<span>' + esc(t('signIn')) + '</span></a>';
          return;
        }
        var n = name(u);
        r.innerHTML = '<style>' + CSS + '</style><div class="w">'
          + '<button class="av" part="button" aria-haspopup="menu" aria-expanded="false" aria-label="' + esc(t('menu')) + '">' + esc(initials(n)) + '</button>'
          + '<div class="m" role="menu" hidden><div class="hd"><div class="nm">' + esc(n) + '</div><div class="em">' + esc(u.email || '') + '</div></div>'
          + '<a class="mi" role="menuitem" href="' + esc(CFG.page) + '">' + esc(t('account')) + '</a>'
          + '<button class="mi" role="menuitem" data-out>' + esc(t('signOut')) + '</button></div></div>';
        var b = r.querySelector('.av'), m = r.querySelector('.m');
        b.onclick = function (e) { e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden)); };
        r.querySelector('[data-out]').onclick = function () { ALF.signOut(); };
        r.querySelector('.w').addEventListener('keydown', function (e) { if (e.key === 'Escape') { m.hidden = true; b.setAttribute('aria-expanded', 'false'); b.focus(); } });
      }
    });
  }
})();
