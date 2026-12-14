// MM PC Servis - keeps the heavy, rarely changing files (fonts, pictures, 3D library) on the visitor's device,
// so later visits start at once. Pages, styles and scripts are left to the browser, so a new version shows right away.
// To switch it off for everyone, replace this file with one that only calls self.registration.unregister().
var CACHE = 'mmpc-1';
var KEPT = /^\/(fonts|vendor|projekti)\/.+\.(woff2|js|webp|jpg|png)$/;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys()
    .then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});

// answer from the device, then refresh that copy in the background: a changed file shows on the next visit
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !KEPT.test(url.pathname)) return;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(e.request).then(function (hit) {
      var fresh = fetch(e.request).then(function (res) {
        if (res.status === 200) cache.put(e.request, res.clone());
        return res;
      });
      if (!hit) return fresh;
      e.waitUntil(fresh.catch(function () {}));
      return hit;
    });
  }));
});
