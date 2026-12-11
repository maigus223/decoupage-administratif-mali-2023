/* Garde le site sur le téléphone pour l'utiliser sans connexion.
   Changez VERSION à chaque mise à jour : les téléphones prendront la nouvelle version. */
var VERSION = "decoupage-2023-v7";
var FICHIERS = [
  "./", "index.html", "style.css", "app.js", "manifest.webmanifest",
  "data/decoupage-mali-2023.js", "data/decoupage-mali-2023.json", "data/decoupage-mali-2023.csv",
  "fonts/atkinson-hyperlegible-latin-400-normal.woff2",
  "fonts/atkinson-hyperlegible-latin-700-normal.woff2",
  "icons/icon-192.png", "icons/icon-512.png"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(function (r) {
    return r || fetch(e.request).then(function (rep) {
      // le PDF (16 Mo) n'est gardé que si on l'a ouvert une fois
      if (rep.ok && new URL(e.request.url).origin === location.origin) {
        var copie = rep.clone();
        caches.open(VERSION).then(function (c) { c.put(e.request, copie); });
      }
      return rep;
    });
  }));
});
