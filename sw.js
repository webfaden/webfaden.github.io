// Only the project overview belongs in this cache. Other Pages projects may
// share this origin, so leave unlisted URLs and unrelated caches alone.
const prefix = 'webfaden-overview-';
const cacheName = prefix + '2bb0e86ee8850984';
const checksums = {
  "/": "e46abae73446abc0f9ce2584dfbddbf5733b7746eae5e789dcfdba160a7d3d77",
  "/release-data.js": "80f2d2e05b811704cd406f486b01888b317dfa0f0956237170afb835c79d7df5",
  "/releases.json": "e69445c6529d3542731099f13fd14094425583374776afad10342600ec5dd2fc",
  "/manifest.webmanifest": "2c24e164485defdeffc616b72cf22af315ccc8f9d45dac1c98b7b180b5ff0300",
  "/icons/apple-touch-icon.png": "8caab6667480f3093a1546e8817450165d966a4c5d76906b61baaa7f5efc44a9",
  "/faden.svg": "efef3352bb7c626af29690cbe1aeff60957209daf564a13705ac905241f1e25e",
  "/style.css": "c448118ad33e4650fb0133b37d63d6b1abc983921912565dc4010fe1648bf408",
  "/theme.js": "06343d95ab1a558725aa24a0590bcafd9b95622fb09e158e39f7c7c94651e6c0",
  "/pwa.js": "fef4a8b19be92aa68a9b9a80105710572c8901ef4eb76b164ba99706929bfcba",
  "/directory.js": "0c99e1c074693f1c4bb2b61a1282b9ab67b0b39d3f91607e5e358d2ced41e6b9",
  "/haushalt.svg": "576e78d4b4f8f4fb86da2ba547235c6383026ff629c6755a8ee63bfd4e6cd079",
  "/bildwerk.svg": "9389af5375781ed6be27e799f80374ed09bcb55cf829240ead1dca5e44d36058",
  "/intervalltimer.svg": "d248223860cbaae8d695a0e1f565d93df2ff24ccd0a14c87835aeb0f239b939d",
  "/klarzeigen.svg": "67bf1333e72570e72c371eafe2ee82ae81fb2ad6a3dfffb9d8f310bb38a97729",
  "/merkwerk.svg": "e0c64d3034795164f4584d66241d80a4d002fbaa371fc0b07ccbc39c5f3afdac",
  "/schnipsel.svg": "7d16bd7fcb049cca87fc8cd7757f30b5e5fb2599b5651dfaae24c8975a2bbe05",
  "/releases/haushalt.json": "4400fb6131bfc8da6741033b702e9af66e5f387e8566109882a25b36aacce5ae",
  "/releases/bildwerk.json": "268c79f9aa55acd75e267b897bbb2e0299e9a77668a065beb2fb4e5315166991",
  "/releases/intervalltimer.json": "a29cd6b6d0ff90959d5a9c54a72df7f43fe93ed6be0e73ea3754ddd0827f0823",
  "/releases/klarzeigen.json": "6043d8374a7b53dd50757113b2e0831bb9763d75ae7997f4fd96470d745c379b",
  "/releases/merkwerk.json": "9c81f82f10ad1a0404c7761e3ac7430e0ff50cf53ed2711f33b8dccbf34a7ba3",
  "/releases/schnipsel.json": "9ac9622086cd5d14fc8ba022fe2786d107466e8bb9f466627f7e2ea205dd5dc1",
  "/icons/app-192.png": "6bcc1ab5b84c8e6d3f292e0bc1ab5a441d17216caf6ec0450d69c1a6c1cf6870",
  "/icons/app-512.png": "4fe2e892efd215d32e1cf8b8fc84570b52ec50401426fe6992ef5f584b9e00de",
  "/icons/maskable.png": "5c85ae2e4972a40a41d75725beab4e8f3d104d31fc73ee248eb517b3265bbfcb"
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
        if (actual !== expected) throw Error('Unvollständiges Offline-Paket');
      }
      // Only a fully verified directory may take over. Tabs decide when to reload.
      await self.skipWaiting();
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
