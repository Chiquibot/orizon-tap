// ORIZON TAP spike service worker (generated site template, filled in by build-spike-site.mjs).
// It keeps only the shell files so the page can cold-start offline. It never caches anything else:
// POSTs (the /exec calls), cross-origin requests and non-GET requests are left to the network.
const CACHE_VERSION = 'e7bcc36-20261211133943';
const CACHE_NAME = 'orizon-spike-' + CACHE_VERSION;
const SHELL = ['./', 'index.html', 'config.js', 'preact.js', 'spike-core.js', 'base.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys
          .filter(function (k) { return k.indexOf('orizon-spike-') === 0 && k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || fetch(req); })
  );
});
