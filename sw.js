// Offline play for Mah Jongg. Keep this file in the same folder as the game's HTML file.
// The game always loads fresh from the internet when it can, and uses the saved copy when it can't.
const CACHE = 'mahjong-offline';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') { const page = await cache.match(req.url.split('#')[0], { ignoreSearch: true }); if (page) return page; }
      throw err;
    }
  })());
});
