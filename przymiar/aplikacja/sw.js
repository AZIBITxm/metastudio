// Tryb offline: wszystkie pliki aplikacji w pamięci telefonu. Po zmianie plików podbić WERSJA.
const WERSJA = "przymiar-app-129";
const PLIKI = ["./", "index.html", "app.css", "manifest.webmanifest", "lib/three.min.js", "lib/OrbitControls.js",
  "js/szafki-modele.js", "js/szafki-3d.js", "js/modele.js", "js/silnik.js", "js/obrazki.js", "js/szuflady-obrazki.js", "js/szuflady.js", "js/szuflady-plaskownik.js", "js/szafka.js", "js/app.js", "js/fronty-silnik.js", "js/szuflady-front.js", "js/fronty.js", "js/slupki-3d.js", "js/slupki.js", "js/zawiasy.js", "js/legenda.js", "dane/szuflady.json", "dane/szuflady-fronty.json", "dane/fronty.json", "dane/zawiasy.json",
  "ikony/logo.png", "ikony/zanders-napis-400.webp", "ikony/zanders-napis-800.webp", "ikony/ikona-192.png", "ikony/ikona-512.png", "ikony/v21-pelny.webp", "ikony/v21-plaskownik.webp", "ikony/v21-opis.webp", "ikony/v21-odczyt.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(WERSJA).then(c => c.addAll(PLIKI.map(u => new Request(u, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== WERSJA).map(x => caches.delete(x))))); self.clients.claim(); });
// sieć najpierw (żeby po aktualizacji były nowe dane), przy braku internetu – pamięć
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // cache: "no-cache" – zawsze pytaj serwer (strona ma max-age 600), żeby nowa wersja była od razu
  // v112: nawigacja (index.html) – żądania „navigate” nie da się przebudować z opcjami (wyjątek → stara kopia z pamięci), więc pobieramy po adresie
  const zad = e.request.mode === "navigate" ? new Request(e.request.url, { cache: "no-cache", credentials: "same-origin" }) : new Request(e.request, { cache: "no-cache" });
  e.respondWith(fetch(zad).then(r => { const k = r.clone(); caches.open(WERSJA).then(c => c.put(e.request, k)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
