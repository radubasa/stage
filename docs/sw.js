/* Stage offline cache: the app itself works without a connection; maps, search and Wikipedia stay live */
const V = 'stage-ab5289c572', CORE = ["./","index.html","app.js","data/world.js","vendor/maplibre-gl.js","vendor/maplibre-gl.css","vendor/topojson-client.min.js","vendor/inter.woff2","manifest.webmanifest","icons/icon-192.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
