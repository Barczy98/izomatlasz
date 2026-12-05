// Offline gyorsítótár: első megnyitáskor mindent elment, utána internet nélkül is indul.
// Az oldalt és az adatfájlokat mindig előbb a netről kéri (így a frissítés azonnal látszik),
// és csak internet nélkül használja a mentett példányt. A nagy, ritkán változó fájlokat
// (3D modellek, three.js, ikonok) a gyorsítótárból adja.
// Ha a modellek vagy a könyvtárak változnak, növeld a VERSION számot, így a gépek újra letöltik őket.
const VERSION = 'izomatlasz-v18';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'lib/three.min.js', 'lib/OrbitControls.js', 'lib/GLTFLoader.js', 'lib/meshopt_decoder.js',
  'lib/RoomEnvironment.js', 'lib/data.js', 'lib/data-ro.js', 'lib/bones.js', 'lib/layers.js', 'lib/atlas-layers.js', 'lib/organs.js',
  'models/ecorche.glb', 'models/atlas-extra.glb', 'models/anatomy.glb', 'models/skeleton.glb', 'models/sacrum.glb', 'models/organs.glb',
  'icons/icon-192.png', 'icons/icon-512.png'
];
const STATIC = /\.(glb|png)$|\/lib\/(three\.min|OrbitControls|GLTFLoader|meshopt_decoder|RoomEnvironment)\.js$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = (req, res) => {
  if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
  return res;
};
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = /fonts\.(googleapis|gstatic)\.com/.test(url.host);
  if (url.origin !== location.origin && !fonts) return;

  // nagy fájlok és betűtípusok: előbb a gyorsítótár
  if (fonts || STATIC.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => save(req, res))));
    return;
  }
  // oldal és adatfájlok: előbb a net, internet nélkül a mentett példány
  e.respondWith(fetch(req).then(res => save(req, res)).catch(() => caches.match(req, {ignoreSearch: true})));
});
