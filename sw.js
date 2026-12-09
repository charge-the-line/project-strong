// Project Strong — offline cache. Bump VERSION whenever files change.
const VERSION = 'ps-v1';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png',
  'js/app.js', 'js/ui.js', 'js/lib.js', 'js/engine.js', 'js/store.js', 'js/figure.js', 'js/bodymap.js', 'js/run.js', 'js/views.js', 'js/wellness.js', 'js/profile.js', 'js/health.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first so updates show up; cache when offline.
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)).catch(() => {}); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
