/* Noor Wraps Drive – keeps the drive page and viewer working offline */
var SHELL = 'nw-drive-shell-v1';
var ASSETS = ['drive', 'logo.png', 'favicon.png', 'apple-touch-icon.png',
  'pdf.min.js',
  'pdf.worker.min.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) {
    return Promise.all(ASSETS.map(function (u) { return c.add(new Request(u, { mode: u.indexOf('http') === 0 ? 'no-cors' : 'same-origin' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.hostname === 'www.googleapis.com' || url.hostname === 'drive.google.com') return; /* always live */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone(); caches.open(SHELL).then(function (c) { c.put('drive', copy); }); return r;
    }).catch(function () { return caches.match('drive'); }));
    return;
  }
  if (url.hostname === 'cdnjs.cloudflare.com' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' || url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (r) { var copy = r.clone(); caches.open(SHELL).then(function (c) { c.put(req, copy); }); return r; });
    }));
  }
});
