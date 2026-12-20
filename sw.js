// Only the project overview belongs in this cache. Other Pages projects may
// share this origin, so leave unlisted URLs and unrelated caches alone.
const prefix = 'webfaden-overview-';
const cacheName = prefix + '315e1d35c651e9d2';
const checksums = {
  "/releases/haushalt.json": "c89a6d154012fe0f4ddf8c690a99c935ca5e994a58beb94ba6fa53ee50f5f6ea",
  "/releases/bildwerk.json": "15848020d69fde5893a6650ad6490fd1813eca6e464fea9aa28b86bf73932da2",
  "/releases/intervalltimer.json": "cb5c174b39b73083f43c48f77bf3154ee354150aef6010fd48f40f9590168359",
  "/releases/klarzeigen.json": "daf5ce355dbea505f4a2a6be1d05e0d1c0b413904f128316c9ae9d3d979982b1",
  "/releases/merkwerk.json": "949d45752abc4b3f07c0514a044c92563ca4d34400dc4b603388b155f9f84b7e",
  "/releases/schnipsel.json": "e3f81d3b3f5ba4eecf3061848f1cdc68393e71d712671db3e9eb826bb03bdb64"
};
const files = [
  "/",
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
