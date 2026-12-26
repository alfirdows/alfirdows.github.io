// Keeps the whole app on the device so it opens without internet.
// Change V with every release: the new files are fetched fully before they replace the old ones.
const V = 'halaqa-2026-12-26-1';
const FILES = ['./', 'app.css', 'manifest.webmanifest', 'LICENSES.txt', 'icons/icon.svg', 'icons/icon-192.png',
  ...['preact-htm', 'core', 'quran', 'log', 'cloud', 'ui', 'mushaf', 'record', 'today', 'students', 'logs', 'settings', 'portal', 'main'].map(f => `js/${f}.js`),
  ...['quran.txt', 'meta.json', 'search.txt', 'tajweed.json'].map(f => `data/${f}`),
  ...['amiri-quran', 'readex-pro-arabic-wght-normal', 'readex-pro-latin-wght-normal', 'readex-pro-latin-ext-wght-normal'].map(f => `fonts/${f}.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('halaqa-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
