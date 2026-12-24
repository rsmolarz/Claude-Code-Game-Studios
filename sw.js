// PROTOTYPE - NOT FOR PRODUCTION
// Offline cache for OCTOMON 3D, so it plays from the iPad home screen with no internet.
// Bump VERSION whenever a cached file changes; the old cache is deleted on activate.
const VERSION = 'octomon-3d-v25';   // bumped: no zooming on iPad
const FILES = [
  './',
  './index.html',
  './config.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './vendor/three.module.js',
  './vendor/three.core.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first, so a new version shows up the next time the game is opened online; the cache
// is only the fallback for playing with no internet. (Cache first kept the iPad on an old version.)
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    // no-cache: ask the server every time, so the browser's own 10-minute cache can't hand back an old game
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) =>
      hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
