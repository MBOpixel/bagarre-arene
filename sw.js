// Garde tout le jeu sur le téléphone pour jouer sans Internet.
// Change VERSION à chaque mise à jour du jeu.
const VERSION = 'bagarre-v1';
const FILES = [
  './', 'index.html', 'game.js', 'manifest.webmanifest',
  'kenji.json', 'sniper.json', 'house.json',
  'lib/three.module.min.js',
  'lib/addons/loaders/GLTFLoader.js',
  'lib/addons/utils/BufferGeometryUtils.js',
  'lib/addons/utils/SkeletonUtils.js',
  'fonts/cinzel-latin-700-normal.woff2', 'fonts/cinzel-latin-900-normal.woff2',
  'fonts/lilita-one-latin-400-normal.woff2',
  'fonts/nunito-latin-600-normal.woff2', 'fonts/nunito-latin-800-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
