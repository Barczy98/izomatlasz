// Offline gyorsítótár: első megnyitáskor mindent elment, utána internet nélkül is indul.
// Új verzió kiadásakor növeld a VERSION számot, így a gépek letöltik a frissítést.
const VERSION = 'izomatlasz-v6';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'lib/three.min.js', 'lib/OrbitControls.js', 'lib/GLTFLoader.js', 'lib/meshopt_decoder.js',
  'lib/RoomEnvironment.js', 'lib/data.js', 'lib/data-ro.js', 'lib/bones.js', 'lib/layers.js', 'lib/atlas-layers.js',
  'models/ecorche.glb', 'models/anatomy.glb', 'models/skeleton.glb',
  'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    // a webes betűtípusokat is elmentjük, ha egyszer letöltődtek
    if (res.ok && /fonts\.(googleapis|gstatic)\.com/.test(e.request.url)) {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => hit)));
});
