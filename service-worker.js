
// Basic service worker to cache app shell and support offline usage.
const CACHE_NAME = 'weekly50-v1';
const ASSETS = ['/', '/index.html', '/style.css', '/app.js', '/config.example.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(resp => resp || fetch(event.request))
  );
});
