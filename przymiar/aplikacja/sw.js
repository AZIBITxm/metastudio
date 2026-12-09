// Tryb offline: wszystkie pliki aplikacji w pamięci telefonu. Po zmianie plików podbić WERSJA.
const WERSJA = "przymiar-app-10";
const PLIKI = ["./", "index.html", "app.css", "manifest.webmanifest", "lib/three.min.js", "lib/OrbitControls.js",
  "js/modele.js", "js/silnik.js", "js/obrazki.js", "js/szuflady.js", "js/app.js", "dane/szuflady.json",
  "ikony/logo.png", "ikony/ikona-192.png", "ikony/ikona-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(WERSJA).then(c => c.addAll(PLIKI))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== WERSJA).map(x => caches.delete(x))))); self.clients.claim(); });
// sieć najpierw (żeby po aktualizacji były nowe dane), przy braku internetu – pamięć
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(WERSJA).then(c => c.put(e.request, k)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
