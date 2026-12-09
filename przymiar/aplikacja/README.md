# Przymiar – ustawienia (aplikacja, pilot: kreator szuflad)

Strona: https://zandersatelier.com/przymiar/aplikacja/ · przebieg pilota od razu: `?demo` (GTV, 3 szuflady zewnętrzne, równe fronty).

## Pliki
- `index.html`, `app.css`, `js/app.js` – ekrany, duże guziki, odtwarzacz (Dalej / Wstecz / Powtórz).
- `js/silnik.js` – jeden silnik 3D dla wszystkich scenariuszy. Krok = zmiana STANU (listwa: stół / bok I / bok II, od spodu albo z bolcem; płaskowniki: odczyt na podziałce; piny; bolec; przymiar) + EFEKTY (podświetlenie, migające otwory O / miejsca U z kodem, odczyt, punktak, ślady na boku).
- `js/modele.js` – **wygenerowane** z `../zlozenie.html` skryptem `wyciagnij_modele.py` (kątownik L/P, płaskownik, przymiar, stopka). Po zmianie przyrządu (np. nowy przymiar 222): przegenerować `zlozenie.html`, potem `python przymiar/aplikacja/wyciagnij_modele.py` i podbić `WERSJA` w `sw.js`.
- `js/szuflady.js` – kreator szuflad: odpowiedzi → obliczenia (osie, piny 60 / 343 / 626, odczyty, bolec gdy śruba trafia w przerwę szczeliny) → lista kroków.
- `dane/szuflady.json` – producenci → systemy → długości (NL) → otwory od przodu (z `DANE - szuflady wszystkich producentów.md`, tylko systemy ✅); otwory spoza 37 + 32n przez przymiar (kreska 0 na …); pola `"spr": false` to założenia.
- `js/fronty.js`, `js/fronty-silnik.js`, `dane/fronty.json` – kreator frontów (zawiasy Blum CLIP top, mocowanie frontu AVENTOS HK-S / HK top / HK-XS / HL / HS / HF; kątownik pojedynczy albo listwa 686). Własny silnik sceny frontu, te same modele z `js/modele.js`. Podgląd od razu: `?front=zawiasy`, `?front=listwa`, `?front=listwa-jednym`, `?front=hks`, `?front=hktop`, `?front=hkxs`, `?front=hl`, `?front=hs`, `?front=hf` (`&listwa` – listwa przy AVENTOS, `&wynik` – samo podsumowanie). Scenariusz z innym silnikiem podaje `scen.silnik`; `app.js` udostępnia `window.APLIKACJA` (pytanie, wynik, animacja).
- `manifest.webmanifest`, `sw.js`, `ikony/` – PWA, działa bez internetu (three.js lokalnie w `lib/`).

## Nowy scenariusz (dla kolejnych wątków)
Napisać funkcję, która zwraca `{korpus, plaskowniki, kroki}`; krok: `{tekst, stan, podswietl, otwory, odczyt, punktuj, widok, uwaga}` – przykład w `js/szuflady.js`. Silnika nie zmieniać bez uzgodnienia.

## Capacitor (Android / iOS)
`npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios`, `npx cap init "Przymiar" pl.zandersatelier.przymiar --web-dir przymiar/aplikacja`, `npx cap add android` / `ios`. Konta w sklepach zakłada Pan Adam.
