// Only the project overview belongs in this cache. Other Pages projects may
// share this origin, so leave unlisted URLs and unrelated caches alone.
const prefix = 'webfaden-overview-';
const cacheName = prefix + 'v2';
const files = [
  '/', '/manifest.webmanifest', '/style.css', '/theme.js', '/pwa.js', '/thread.js',
  '/faden.svg', '/haushalt.svg', '/bildwerk.svg', '/intervalltimer.svg', '/klarzeigen.svg',
  '/icons/app-192.png', '/icons/app-512.png', '/icons/maskable.png', '/icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(path => new Request(new URL(path, self.location.origin), { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function load(request, key) {
  let response;
  try {
    response = await fetch(request, { cache: 'no-cache' });
  } catch {
    // Serve the last good copy when the network is unavailable.
  }
  if (response && response.ok) {
    if (response.status === 200 && !response.redirected && request.url === key) {
      try {
        const cache = await caches.open(cacheName);
        await cache.put(key, response.clone());
      } catch {
        // Storage limits must not prevent online navigation.
      }
    }
    return response;
  }
  if (response && response.status < 500) return response;
  const cached = await caches.match(key, { cacheName });
  return cached || response || Response.error();
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!files.includes(path)) return;
  event.respondWith(load(request, new URL(path, url.origin).href));
});
