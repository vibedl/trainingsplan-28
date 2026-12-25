const CACHE = "tp28-20261225141000";
const DATEIEN = ["./", "index.html", "stil.css", "app.js", "plan.js", "lernen.js", "stimme.js", "verlauf.js", "uebungen.js", "animation.js", "manifest.webmanifest", "icon.svg", "schrift/BarlowSemiCondensed-SemiBold.ttf", "schrift/BarlowCondensed-SemiBold.ttf"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      const kopie = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, kopie));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
