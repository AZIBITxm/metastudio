# Przymiar – ustawienia (aplikacja, pilot: kreator szuflad)

Strona: https://zandersatelier.com/przymiar/aplikacja/ · przebieg pilota od razu: `?demo` (GTV, 3 szuflady zewnętrzne, równe fronty).

## Pliki
- `index.html`, `app.css`, `js/app.js` – ekrany, duże guziki, odtwarzacz (Dalej / Wstecz / Powtórz).
- `js/silnik.js` – jeden silnik 3D dla wszystkich scenariuszy. Krok = zmiana STANU (listwa: stół / bok I / bok II; uchwyty: odczyt na podziałce; nakładki: nastawa; bolce) + EFEKTY (podświetlenie, migające otwory z kodem, odczyt, punktak, ślady na boku).
- `js/modele.js` – **wygenerowane** z kart i modelu v21 (`../nowy`) skryptem `zbuduj_v21.py` (kod brył: `modele-v21.szablon.js`; dane, z których liczą jeszcze stare kreatory: `modele-stare-dane.json`). Sprawdzenie otworów: `test/v21-otwory.py`, oglądanie ruchów: `test/v21-pokaz.py`, miniatury: `obrazki-v21.py`. `wyciagnij_modele.py` (stary przyrząd) jest zablokowany.
- `js/szuflady.js` – kreator szuflad: odpowiedzi → obliczenia (liczone od dołu szafki: wysokości otworów, odczyty uchwytów, nastawa i rząd nakładki) → lista kroków.
- `dane/szuflady.json` – producenci → systemy → długości (NL) → otwory od przodu (z `DANE - szuflady wszystkich producentów.md`, tylko systemy ✅); otwory spoza 37 + 32n – inna nastawa nakładki; pola `"spr": false` to założenia.
- `js/fronty.js`, `js/fronty-silnik.js`, `dane/fronty.json` – kreator frontów (mocowanie frontu AVENTOS HK-S / HK top / HK-XS / HL / HS / HF – podnośniki pokazują jeszcze stary przyrząd, część 6). Własny silnik sceny frontu, te same modele z `js/modele.js`. Podgląd od razu: `?front=zawiasy`, `?front=listwa`, `?front=listwa-jednym`, `?front=hks`, `?front=hktop`, `?front=hkxs`, `?front=hl`, `?front=hs`, `?front=hf` (`&listwa` – listwa przy AVENTOS, `&wynik` – samo podsumowanie). Scenariusz z innym silnikiem podaje `scen.silnik`; `app.js` udostępnia `window.APLIKACJA` (pytanie, wynik, animacja).
- `manifest.webmanifest`, `sw.js`, `ikony/` – PWA, działa bez internetu (three.js lokalnie w `lib/`).

## Nowy scenariusz (dla kolejnych wątków)
Napisać funkcję, która zwraca `{korpus, plaskowniki, kroki}`; krok: `{tekst, stan, podswietl, otwory, odczyt, punktuj, widok, uwaga}` – przykład w `js/szuflady.js`. Silnika nie zmieniać bez uzgodnienia.

## Przymiar v21
Układ (`window.PRZYMIAR_V21` = `V`): x 0…686 wzdłuż listwy (0 = koniec 1L, 1P zaczyna się na 325), y 0 = krawędź listwy z liniałem = krawędź boku (listwa ma y −55…0), z 0 = lico boku.
- Otwory listwy: `V.otwor("L:O1")`, `"P:UB3"` …; nakładki: `V.otworNak(h, rzad, {s, setv, obr, baza})`, h = 5, 16, 37 … 261, rzad = −16 | 0 | 16; `V.wolny(…)` – czy punktak przejdzie na wylot; `V.zakres(baza)` – nastawy od–do.
- Stan szuflad: `plk[j] = {on, s, setv, obr, nak}` (s – odczyt przez romb, setv – nastawa nakładki, obr 1 – obrócona o 180°, nak 0 – bez nakładki), `ub: {"L:UB4": 1}` – bolec włożony; scenariusz z `bezListwy: 1` – zestaw bez listwy (górny liniał).
- Stan frontów: `kat` (`tryb: "plk"` – listwa na boku, `"kat"` – listwa na froncie, oparta o bolce UB), `plk`, `prz = {on, setv, obr}`, `ub`.
- Otwory w kroku (`otwory`, `punktuj`): `{v21: "L:O1"}` albo `{plk: 0, nak: [37, 16]}` (we frontach `plk: "plk" | "plk2"`).
- Odczyty: `odczyt: {plk, s}` (obwódka rombu, kamera sama patrzy na wprost), `odczytNak: {plk}`. Podświetlenia: `listwa`, `L`, `P`, `plk0`, `nak0`, `uchwyt0`, `ub:L:UB4`.
- Przykład wszystkich ruchów: `test/v21-pokaz.js`.
- Puszki (`scenZawias`, część 1 z 24.12): listwa leży na froncie bez uchwytów (blaszka uchwytu jest 3 mm niżej niż spód listwy); bok trzymają bolce UB1 (gdy któryś wypada poza front – także UB2), przy Ø26 U3 U4, przy 79T8500 U1 U2. Bolec wystaje 8 mm pod listwę, dlatego U6 / U7 / U8 jest przekładany z listwy na listwę, chyba że jedno przyłożenie obejmuje oba zawiasy. Reguły pilnuje `test/audyt-zawiasy.js` (`python test/audyt.py 0 1 2`).
- Prowadniki (`scenProwadnik`, część 2 z 25.12): listwa przed krawędzią boku, bolec bez łba w U12 (1L) albo U14 (1P) – `stan.bolecPlk` / `bolec2`; uchwyty `plk` (od 1L), `plk2` (od 1P), `plk3` (środkowy, tylko stoi). Odczyt rombu: 1L = oś + 10, 1P = 676 − oś. Bok od 666 mm: dwa przyłożenia, niższy: jedno. Sam przymiar bez listwy (`czesc: "brak"`) ma zero o 12 mm dalej (podziałka L2). Słupki liczą tak samo (`js/slupki.js scenProw`, część 3). `widok.cala: [x od, x do, y do]` – cała listwa w kadrze.
- Szuflady na listwie (`js/szuflady.js`, część 4 z 25.12): liczone od dołu – pierwsza szuflada wieniec + 42 (METABOX + 54, Nova Pro Scala + 52), następne o front i szczelinę wyżej. Rzędy: pierwsza górny, środkowe środkowy (gdy zasłonięty – górny), ostatnia dolny. `policz` zwraca przebiegi (`{bok, odn: "wieniec" | "spod" | "gora", dx, cele, P, kto, ruchy}`), `rozstaw` dobiera trzy uchwyty tak, żeby było jak najmniej przestawiania (odstęp co najmniej 52, odczyt 26…660). `listwa.dx` < 0 – listwa wystaje pod spód szafki.
- Rząd nakładki: na prawym boku górny = −16, na lewym (przyrząd obrócony) górny = +16 (`KREATOR_SZUFLAD.rzadNak`). W tekstach tylko „górny / środkowy / dolny rząd”; pasek na nakładce: `krok.rzedy: [{plk, r}]` (oba silniki).
- Bez listwy (`js/szuflady-plaskownik.js`): podziałka L2, nastawa co najmniej 12 (niżej nakładka zakrywa romb); kreski ołówkiem `stan.kreski: [{bok, h}]` = wysokość otworów − 16.
- Front szuflady (`js/szuflady-front.js`, decyzja z 25.12): listwa wzdłuż DOLNEJ krawędzi frontu, poza frontem (`tryb: "spod"`, `x0` punkt listwy leżący na `v0`), bez obracania. Bolec bez łba: U12 i lewa krawędź, potem U14 i prawa; krawędź frontu 10 mm od końca listwy. Odczyt = c + 26 (rząd +16) i 660 − c (rząd −16), wysokość = nastawa na L1 + numer otworu. Rozstaw 16 i 20 – druga nastawa nakładki, otwór powyżej 449 mm – miarka. Szerokość frontu nie zmienia nastaw (link: `&szer=`).
- Opis przyrządu (`js/legenda.js`, część 5 z 25.12): opisy części i otworów według filmów z części 1–4, wykaz części (`WYKAZ`, `WYKAZ_STALE`) według kart produkcyjnych (karta elementów z 24.12: 102 sztuki). Małe obrazki `ikony/cz-*.webp` robi `obrazki-v21.py`.
- Rysunek na ekranie wyniku = film: `test/wynik-film.js` czyta liczby z gotowego rysunku i porównuje je z ustawieniami w krokach; działa w obu audytach, dla każdej kombinacji.
- Audyt szuflad: `python test/audyt-szuflady.py 0 1 2` (jedno ziarno ok. 1,5 min); tabela otworów 133 pozycji: `test/szuflady-otwory.json`.

## Capacitor (Android / iOS)
`npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios`, `npx cap init "Przymiar" pl.zandersatelier.przymiar --web-dir przymiar/aplikacja`, `npx cap add android` / `ios`. Konta w sklepach zakłada Pan Adam.
