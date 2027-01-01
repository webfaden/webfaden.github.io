// Only the project overview belongs in this cache. Other Pages projects may
// share this origin, so leave unlisted URLs and unrelated caches alone.
const prefix = 'webfaden-overview-';
const cacheName = prefix + 'd29097d1a7abc738';
const checksums = {
  "/": "d6aa43fe0fe1826481f3f96e3da50d9ec37b8e9b2a2dd8fc5b288c2cd91a19ba",
  "/release-data.js": "80f2d2e05b811704cd406f486b01888b317dfa0f0956237170afb835c79d7df5",
  "/releases.json": "1a84e036c0d6bfa3fb048ddc9a2ba29329560d464ea5c68a2e94556dcb65b609",
  "/manifest.webmanifest": "2c24e164485defdeffc616b72cf22af315ccc8f9d45dac1c98b7b180b5ff0300",
  "/icons/apple-touch-icon.png": "8caab6667480f3093a1546e8817450165d966a4c5d76906b61baaa7f5efc44a9",
  "/faden.svg": "efef3352bb7c626af29690cbe1aeff60957209daf564a13705ac905241f1e25e",
  "/style.css": "73247d78a9788694a668c25db976d3cbbaac8b4457cca1bd60d3b8536d026723",
  "/theme.js": "06343d95ab1a558725aa24a0590bcafd9b95622fb09e158e39f7c7c94651e6c0",
  "/pwa.js": "fef4a8b19be92aa68a9b9a80105710572c8901ef4eb76b164ba99706929bfcba",
  "/directory.js": "0c99e1c074693f1c4bb2b61a1282b9ab67b0b39d3f91607e5e358d2ced41e6b9",
  "/haushalt.svg": "576e78d4b4f8f4fb86da2ba547235c6383026ff629c6755a8ee63bfd4e6cd079",
  "/bildwerk.svg": "9389af5375781ed6be27e799f80374ed09bcb55cf829240ead1dca5e44d36058",
  "/intervalltimer.svg": "d248223860cbaae8d695a0e1f565d93df2ff24ccd0a14c87835aeb0f239b939d",
  "/klarzeigen.svg": "67bf1333e72570e72c371eafe2ee82ae81fb2ad6a3dfffb9d8f310bb38a97729",
  "/merkwerk.svg": "e0c64d3034795164f4584d66241d80a4d002fbaa371fc0b07ccbc39c5f3afdac",
  "/schnipsel.svg": "7d16bd7fcb049cca87fc8cd7757f30b5e5fb2599b5651dfaae24c8975a2bbe05",
  "/zeitverlauf.svg": "e84098d1250d3d160f5ac0045f7d454009188f6e6ba0bde784ee07f505697924",
  "/tastenraum.svg": "0138d6db115083ec3f1852d6703e0da65bcee3aabd1653d0c01c6911d9a4706b",
  "/fitnesstests.svg": "ff54c2bae4925242ff2866ad4e1c1b8cc171be73b2b9b676839c2b0e8499349f",
  "/designsammlung.svg": "ce37cbca978da6a2d63cb9753ae100bb185deeb6c5bb34ab14e9d681df12373e",
  "/wuerfelrennen.svg": "97d08c4327ea3d37d714c088c99fcc6378801c6d3cc296c28f7442be04266eb2",
  "/minispielmix.svg": "abc70b38f5190d1b577e8cc31739ac5db8a29c400d753707eaff7e02ed06a7cf",
  "/silvesterspiel.svg": "12f5075af01388678fc29a4cd2ed6923c600bdb2490288075c77aaa9babc75cd",
  "/gewichtsreise.svg": "e738b3c35745e62a38ff37cbbc83d8184fe38fcc1ef68cbba0b6b80de6cf70d3",
  "/releases/haushalt.json": "55048c962fbae165bb860a6d202b2e9ba44c08a867dccb828b67fb3ce8dc1fa1",
  "/releases/bildwerk.json": "d049b16afcb6ae0294657e558025d446ef390669095024dc994e42b8962f16ee",
  "/releases/intervalltimer.json": "791b561b15a0352556c1fe0863f6fbb5c906211dae421ae7d07a0632739e8eb4",
  "/releases/klarzeigen.json": "6043d8374a7b53dd50757113b2e0831bb9763d75ae7997f4fd96470d745c379b",
  "/releases/merkwerk.json": "9c81f82f10ad1a0404c7761e3ac7430e0ff50cf53ed2711f33b8dccbf34a7ba3",
  "/releases/schnipsel.json": "45585d062d1a85579a903d97dadb4651f3cb5c1fbee7321a495f88f2ee14781d",
  "/releases/zeitverlauf.json": "26a3e91a61265a263ac49787b004fd5da2f9cebbc350d19df6a878404e1e8b3f",
  "/releases/tastenraum.json": "77f01e99aac82c5c2a7eacbcdfe4826429b9fd68c4691cbffa498bad2fdbd878",
  "/releases/fitnesstests.json": "064faf211bfc9d0a77f7d0333a6d5664d4204645de07b2b32cfc15f32fae62bf",
  "/releases/designsammlung.json": "0b34df7434705974a065c9e0463e4fbf7e76ee2517408f8dd12656e8e2d56997",
  "/releases/wuerfelrennen.json": "e97c6a922f581aee4fa730e648ac3e51391e9676da5192d8a09a304418061d3b",
  "/releases/minispielmix.json": "4372fe3dd2c4fb593294b78dc59fc8c8a65b19725acf39b130d9f40eaab48495",
  "/releases/silvesterspiel.json": "89f8903f9ec761b40229922587c21ccddd35f9e9c436c0b870a9fdcd35b703a6",
  "/releases/gewichtsreise.json": "63c62e50330a33910382cc35f1c6c2fcfd2a8c9b07796a6dcfb95ef07ac808c9",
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
  "/zeitverlauf.svg",
  "/tastenraum.svg",
  "/fitnesstests.svg",
  "/designsammlung.svg",
  "/wuerfelrennen.svg",
  "/minispielmix.svg",
  "/silvesterspiel.svg",
  "/gewichtsreise.svg",
  "/releases/haushalt.json",
  "/releases/bildwerk.json",
  "/releases/intervalltimer.json",
  "/releases/klarzeigen.json",
  "/releases/merkwerk.json",
  "/releases/schnipsel.json",
  "/releases/zeitverlauf.json",
  "/releases/tastenraum.json",
  "/releases/fitnesstests.json",
  "/releases/designsammlung.json",
  "/releases/wuerfelrennen.json",
  "/releases/minispielmix.json",
  "/releases/silvesterspiel.json",
  "/releases/gewichtsreise.json",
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
