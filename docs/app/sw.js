const C = 'eclore-mya6c0vw', F = ["./","app.js","app.css","app.webmanifest","icone.png","fonts/figtree-latin-wght-normal.woff2","fonts/fraunces-latin-opsz-italic.woff2","fonts/fraunces-latin-opsz-normal.woff2"];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('eclore-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./'))));
});
