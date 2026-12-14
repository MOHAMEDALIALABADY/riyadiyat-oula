// Offline cache: everything is local, nothing is ever fetched from another site.
const C = 'g1math-v6';
const FILES = ['./', 'index.html', 'app.js', 'math2.js', 'science.js', 'english2.js', 'kit.js', 'lughati.js', 'islamic.js', 'three.min.js', 'models3d.js', 'scenes3d.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return; // never touch other sites
  // network first (so updates arrive), cache as the offline fallback
  e.respondWith(fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
