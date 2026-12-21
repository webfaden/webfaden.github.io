// Only the project overview belongs in this cache. Other Pages projects may
// share this origin, so leave unlisted URLs and unrelated caches alone.
const prefix = 'webfaden-overview-';
const cacheName = prefix + '58bb376c8318e80e';
const checksums = {
  "/releases.json": "5cfedb53d89a6d6c7c354fc10457a6618016207b4096cb80a69e952413cb7850",
  "/releases/haushalt.json": "906b2b6828254509a9946f69bd4957e2584686483f196b124dd199f15cd69b6c",
  "/releases/bildwerk.json": "caf19fa80192924f5310b3b5bb0565d12910a226e7a6178a11165fa8d761f2a0",
  "/releases/intervalltimer.json": "8e031041e2176fceeb1e908c4f5023451d3f222465b059a21adff6af50fca1bf",
  "/releases/klarzeigen.json": "ba17d14b4befef030a0b79a979a491e4c503fdb23821bc86e65066eeb2da6ac0",
  "/releases/merkwerk.json": "036cba549e24c268b5c0d0921d21745ea5fc1dc032aa206525aafe4c37890418",
  "/releases/schnipsel.json": "59fe2671e22021d1749caeda1578908598579351eef238628dd76a80c05ce145"
};
const files = [
  "/",
  "/release-data.js",
  "/releases.json",
  "/manifest.webmanifest",
  "/icons/apple-touch-icon.png",
  "/faden.svg",
  "/style.css",
  "/theme.js",
  "/pwa.js",
  "/directory.js",
  "/haushalt.svg",
  "/bildwerk.svg",
  "/intervalltimer.svg",
  "/klarzeigen.svg",
  "/merkwerk.svg",
  "/schnipsel.svg",
  "/releases/haushalt.json",
  "/releases/bildwerk.json",
  "/releases/intervalltimer.json",
  "/releases/klarzeigen.json",
  "/releases/merkwerk.json",
  "/releases/schnipsel.json",
  "/icons/app-192.png",
  "/icons/app-512.png",
  "/icons/maskable.png"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll(files.map(path => new Request(new URL(path, self.location.origin), { cache: 'reload', redirect: 'error' })));
      // Some hosts serve an error document with status 200.
      for (const [path,expected] of Object.entries(checksums)) {
        const response = await cache.match(path);
        const digest = await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
        const actual = Array.from(new Uint8Array(digest),n => n.toString(16).padStart(2,'0')).join('');
        if (actual !== expected) throw Error('Unvollständige Versionsdaten');
      }
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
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

// The complete bundle changes together when the new worker activates.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!files.includes(path)) return;
  event.respondWith(caches.match(new URL(path, url.origin).href, {cacheName})
    .then(stored => stored || fetch(request)));
});

// Only an explicit request from the network-only update page may activate early.
self.addEventListener('message', event => {
  const updatePage = new URL('aktualisieren/',self.registration.scope);
  if (event.data === 'activate-directory' && event.source?.url === updatePage.href) {
    event.waitUntil(self.skipWaiting());
  }
});
