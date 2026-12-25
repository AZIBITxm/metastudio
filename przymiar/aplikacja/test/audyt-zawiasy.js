// Audyt animacji ścieżki „Zawiasy” (v78, Pan Adam 15.12) – uruchamiany w przeglądarce na index.html (patrz test/audyt.py).
// Przechodzi drzewo pytań kreatora (prawdziwa logika js/zawiasy.js): wszystkie kafelki na ekranach-kategoriach
// (rodzaj szafki, odmiana, zawias, front, strona, liczba zawiasów, mocowanie, prowadnik …), a na ekranach z wymiarami
// po kolei różne wartości (kafelki + własne: front poniżej/powyżej krawędzi, górne 900, słupek 1990 …).
// Dla każdego wyniku z animacją ładuje scenę do silnika i porównuje pozycje 3D (tolerancja 0,5 mm) z obliczeniami:
//  front: punkty punktaka puszek = nawiercone otwory = puszki zawiasów = pozycje z wyniku; wkręty w punktach;
//  korpus: otwory przymiaru (model płaskownika w danym stanie) = punkty punktaka = osie prowadników z wyniku,
//  bok zgodny ze stroną zawiasów, kreska na czole w wierzchołku rombu, liczba w tekście = kreska od spodu, trzpienie w U17/U18.
window.AUDYT_ZAWIASY = async function (opcje) {
  opcje = Object.assign({ seed: 0, max: 30000 }, opcje || {});
  const KZ = window.KREATOR_ZAWIASOW, A0 = window.APLIKACJA, E = window.FRONTY_SILNIK, TOL = 0.5;
  if (!document.querySelector('canvas[data-silnik="FRONTY_SILNIK"]')) E.init(document.getElementById("scena"));
  await KZ.wczytaj();
  let spec = null, wynik = null, licznik = opcje.seed;
  window.APLIKACJA = Object.assign({}, A0, {
    pytanie: o => { spec = o; A0.pytanie(o); }, idzDo: k => { spec = null; k(); },
    pokazWynik: o => { wynik = o; }, pokazAnimacje: () => {}, resetHistorii: () => {} });
  const bledy = [], typy = {}, kombinacje = [];
  const blad = (typ, opis, sciezka) => { typy[typ] = (typy[typ] || 0) + 1; if (bledy.length < 400) bledy.push({ typ, opis, sciezka: sciezka.join(" › ") }); };
  const blisko = (a, b) => Math.abs(a.u - b.u) <= TOL && Math.abs(a.v - b.v) <= TOL;
  const fmt = v => String(Math.round(v));
  const zaokr = {}, ROZ = [], BOLEC_R = opcje.bolecR != null ? opcje.bolecR : 2.5;     // promień bolca – bolec przy krawędzi: środek o R od krawędzi

  // ---------- wymiary: kafelki na zmianę + wartości własne ----------
  const WLASNE = {
    "Wysokość boku szafki": [900, 1990],
    "Odległość dolnego zawiasu od dolnej krawędzi frontu": [120],
    "Odległość górnego zawiasu od górnej krawędzi frontu": [120],
  };
  const KATEG = /^(Rodzaj szafki|Odmiana szafki|Rodzaj zawiasu|Rodzaj frontu|Grubość frontu|Po której stronie są zawiasy\?|Ile zawiasów zamontować\?|Mocowanie|Prowadnik|Czy górna i dolna krawędź drugiego frontu mają być wyrównane z pierwszym frontem\?|Czy górna i dolna krawędź frontu mają być wyrównane z sąsiednim frontem\?|Zawias równoległy – producent|Do którego elementu przykręcisz prowadnik\?|Grubość blendy|Ile frontów\?)$/;
  // v81: na ekranie żadnych skrótów roboczych (Pakiet, MD, ZUP, 37/32, TB 3–8, zerowy uskok) ani notatek
  const ZAKAZ = /\bPakiet\b|\bMD\b|\bZUP\b|37\/32|TB\s?3|zerowy uskok|w przygotowaniu|front(?:u)? obok/i;
  const tekstEkr = () => { const g = document.getElementById("p-guziki"), e = g && (g.closest(".ekran") || g.parentNode); return e ? e.innerText : ""; };
  const sprawdzZakaz = (gdzie, t, sciezka) => { const m = ZAKAZ.exec(String(t || "").replace(/<[^>]+>/g, " ")); if (m) blad("tekst: zakazany skrót / notatka robocza na ekranie", `${gdzie}: „${m[0]}”`, sciezka); };
  // v81: podsumowanie wyniku (pierwsza karta) – każda liczba z „mm” (wyjątki: Ø, stopnie, 79T8500, etap, liczba zawiasów / frontów)
  const bezMm = html => { const d = document.createElement("div"); d.innerHTML = html; const k = d.querySelector(".karta"); if (!k) return [];
    const t = k.innerHTML.replace(/<[^>]+>/g, " ").replace(/\d+(?:\s*·\s*\d+)*\s*mm\b/g, "").replace(/Ø\d+|\d+°|79T8500|etap \d|\d+ (?:zawias|front)\w*/g, "");
    return t.match(/\d+/g) || []; };

  function galezie(s) {
    const opc = (s.guziki || []).filter(g => !g.wyl);
    const zapiszPola = () => { if (!s.pola) return true; const v = s.pola.wartosci(); if (!v || v.some(x => x == null || isNaN(x))) return false; s.pola.zapisz(v); return true; };
    // ekran „front względem krawędzi” (odl1Kier) – pola w DOM pod kafelkami
    const inpK = [...document.querySelectorAll("#p-guziki input")];
    if (inpK.length === 2 && opc.length === 2) {
      return [[0, 3], [0, 0], [1, 20]].map(([i, x]) => ({ nazwa: `${opc[i].t} ${x}`, f: () => { opc[i].ust(); inpK[i].value = String(x); s.dalej(); } }));
    }
    if (KATEG.test(s.tytul) || !s.pola) {
      return opc.map(g => ({ nazwa: g.t, f: () => { g.ust(); if (s.natychmiast === false || s.pola) { if (!zapiszPola()) return; } s.dalej(); } }));
    }
    // ekran z wymiarem: jedna wartość na ścieżkę (na zmianę), kafelki + własne
    const war = opc.map(g => ({ nazwa: g.t, f: () => { g.ust(); zapiszPola(); s.dalej(); } }));
    // wysokość frontu tylko sensowna dla boku (front nie dłuższy niż bok + 60 – wystaje najwyżej trochę); plus „dopasowany” bok − 7
    let wl = WLASNE[s.tytul] || [];
    if (s.tytul === "Wysokość frontu") {
      const bok = KZ.odp().bok || 720, wpu = KZ.odp().frontTyp === "wpuszczany";
      const ok = h => wpu ? h <= bok - 36 - 4 : h <= bok + 60;
      for (let i = war.length - 1; i >= 0; i--) { const h = parseFloat(opc[i].t); if (!ok(h)) war.splice(i, 1); }
      wl = [wpu ? bok - 42 : bok - 7].filter(ok);
    }
    wl.forEach(x => { if (s.pola && x >= s.pola.min && x <= s.pola.max) war.push({ nazwa: `${x} mm`, f: () => { s.pola.zapisz([x].concat((s.pola.wartosci() || []).slice(1))); s.dalej(); } }); });
    if (!war.length) war.push({ nazwa: "domyślnie", f: () => { if (zapiszPola()) s.dalej(); } });
    return [war[licznik % war.length]];
  }

  // DFS: przed każdą gałęzią ekran rysuje się od nowa (świeże pola w DOM, odp z chwili wejścia na ekran)
  let ostatniEkran = null;
  const idzDoS = window.APLIKACJA.idzDo;
  window.APLIKACJA.idzDo = k => { ostatniEkran = k; idzDoS(k); };
  function dfs(sciezka, ekran) {
    if (kombinacje.length >= opcje.max) return;
    if (wynik) { const w = wynik; wynik = null; sprawdz(w, sciezka); return; }
    if (!spec) return;
    sprawdzZakaz(`ekran „${spec.tytul}”`, tekstEkr(), sciezka);
    licznik++;
    const odp0 = JSON.stringify(KZ.odp()), n = galezie(spec).length;
    const nowyEkran = () => { KZ.ustaw(JSON.parse(odp0)); spec = null; wynik = null; ostatniEkran = ekran; ekran(); return spec; };
    for (let i = 0; i < n; i++) {
      const s = nowyEkran(); if (!s) break;
      const gs = galezie(s), g = gs[Math.min(i, gs.length - 1)];
      spec = null; wynik = null; ostatniEkran = null;
      try { g.f(); } catch (e) { blad("wyjątek w kreatorze", `${s.tytul} → ${g.nazwa}: ${String(e).slice(0, 140)}`, sciezka); continue; }
      dfs(sciezka.concat(`${s.tytul}: ${g.nazwa}`), ostatniEkran);
    }
  }

  // v21: kroki puszek – numery, bolce, nazwy; H – front z tego kroku (słupek: kilka frontów w jednym filmie)
  function krokiPuszek(a, w, odp, kolki, sciezka) {
      // v21 (24.12): numery z graweru, bolce POM przy bocznej krawędzi, żaden bolec nad licem frontu (wystaje 8 mm pod listwę), stare nazwy
      const VO = window.PRZYMIAR_V21.otwory, krawV = v => (odp.strona === "lewe" ? a.W - v : v);
      const STARE = /kątow|ramieniem|(?:grub|cienk)\S* rami|trzpie|motylk|przymiar|element uzupełniający|W[1-4]\b|listw\S* (lewą|prawą|L|P)\b/i, bezTagow = h => String(h || "").replace(/<[^>]+>/g, " ");
      a.kroki.forEach((k, i) => { const m = STARE.exec(k.tekst); if (m) blad("v21: stara nazwa w kroku puszek", `krok ${i + 1}: „${m[0]}”`, sciezka); });
      { const m = STARE.exec(bezTagow(w.html)); if (m) blad("v21: stara nazwa w wyniku puszek", `„${m[0]}”`, sciezka); }
      const wText = t => { const o = new Set(); (String(t).match(/\b(UB|U|O)\d+\b/g) || []).forEach(x => o.add(x)); return o; };
      a.kroki.forEach((k, i) => {
        const T = wText(k.tekst), Z = new Set(), H = k.plyta.H;
        k.znaki.forEach(z => { const id = Object.keys(VO).find(q => Math.abs(VO[q].x - z.x) < 0.1 && Math.abs(VO[q].y + 44 - z.y) < 0.1), n = id && id.slice(2);
          if (!id) return blad("v21: oznaczenie poza otworem listwy", `krok ${i + 1}: ${z.kod} ${z.x}/${z.y}`, sciezka);
          if (z.kod !== n) blad("v21: numer przy otworze ≠ grawer listwy", `krok ${i + 1}: „${z.kod}”, grawer ${n}`, sciezka);
          Z.add(n); if (!T.has(n)) blad("v21: podświetlony otwór nie wymieniony w tekście", `krok ${i + 1}: ${n}; ${k.tekst.slice(0, 80)}`, sciezka);
          const l = [...new Set(k.tekst.match(/\b1[LP]\b/g) || [])];
          if (l.length === 1 && /Punktakiem|włożyć/.test(k.tekst) && l[0] !== "1" + id[0]) blad("v21: listwa w tekście ≠ listwa w 3D", `krok ${i + 1}: ${l[0]}, otwór ${id}`, sciezka); });
        if (k.punch.length) T.forEach(n => { if (!Z.has(n)) blad("v21: otwór z tekstu nie jest zaznaczany w 3D", `krok ${i + 1}: ${n}`, sciezka); });
        const naFroncie = k.kat.on && !k.kat.obok && k.kat.czesc !== "brak"; if (!naFroncie) return;
        const wsz = k.bolce.concat(k.ub), kr = wsz.filter(b => Math.abs(krawV(b.v) + BOLEC_R) <= 0.1 && b.u >= 0 && b.u <= H);
        if (kr.length < 2) blad("v21: mniej niż 2 bolce przy bocznej krawędzi", `krok ${i + 1}: ${kr.length}`, sciezka);
        wsz.forEach(b => { if (b.u > -BOLEC_R + 0.2 && b.u < H + BOLEC_R - 0.2 && krawV(b.v) > -BOLEC_R + 0.2) blad("v21: bolec wchodzi w płytę frontu", `krok ${i + 1}: u ${fmt(b.u)} v ${fmt(krawV(b.v))}`, sciezka); });
        if (kolki && k.ub.length) blad("v21: bolce UB przy Ø26 / 79T8500", `krok ${i + 1}`, sciezka);
        const lby = wsz.map(b => b); lby.forEach((b, x) => lby.slice(x + 1).forEach(c => { if (Math.hypot(b.u - c.u, b.v - c.v) < 20) blad("v21: łby bolców zachodzą na siebie", `krok ${i + 1}`, sciezka); }));
        k.punch.forEach(p => wsz.forEach(b => { if (Math.hypot(b.u - p.u, b.v - p.v) < 15) blad("v21: łeb bolca zasłania punktowany otwór (punktak Ø10)", `krok ${i + 1} ${p.kod}`, sciezka); }));
      });
  }
  // v21: kroki przy boku (blendzie, pierwszym froncie) – liczby w tekście = 3D = ekran wyniku, uchwyty, bolec, nakładka; Hb – element z tego kroku
  function krokiBoku(a, w, x, B) {
      const { odw, WI } = x, bezT = h => String(h || "").replace(/<[^>]+>/g, " "), kr = p => `krok ${p + 1}`;
      a.kroki.forEach((k, i) => {
        const T = k.tekst, Hb = k.plyta.Hb, na = k.kat.on && !k.kat.obok, zest = k.plyty.filter(p => p.nazwa === "plk" || p.nazwa === "plk2");
        const xs = k.bezListwy ? [] : zest.map(p => p.x).concat(k.plk3 ? [k.plk3.x] : []).filter(x => x > 0 && x < 686);
        xs.forEach((x, n) => { if (x < 25.9 || x > 660.1) B("uchwyt poza listwą", `${kr(i)}: ${x}`); xs.slice(n + 1).forEach(y => { if (Math.abs(x - y) < 51.9) B("uchwyty zachodzą na siebie", `${kr(i)}: ${x} i ${y}`); }); });
        // liczby w tekście = położenie w 3D
        const mR = /wskazywał (\d+) na podziałce listwy (1[LP])/.exec(T); if (mR) { const p = k.plyty.find(q => q.nazwa === k.odczyt); if (!p || Math.abs(p.x - mR[1]) > 0.05 || (p.x < 325 ? "1L" : "1P") !== mR[2]) B("odczyt rombu w tekście ≠ 3D", `${kr(i)}: ${mR[0]}, 3D ${p && p.x}`); if (bezT(w.html).indexOf(mR[1] + " na podziałce listwy " + mR[2]) < 0 && bezT(w.html).replace(/\s+/g, " ").indexOf(`${mR[1]} na podziałce listwy ${mR[2]}`) < 0) B("odczyt z filmu ≠ ekran wyniku", mR[0]); }
        const mN = /na (\d+) na podziałce (L[12])/.exec(T); if (mN) { zest.forEach(p => { if (Math.abs(p.setv - mN[1]) > 0.05 || p.baza !== (mN[2] === "L1" ? 66 : 54)) B("nastawa nakładki w tekście ≠ 3D", `${kr(i)}: ${mN[0]}, 3D ${p.setv} / ${p.baza}`); }); if (!bezT(w.html).replace(/\s+/g, " ").includes(mN[0])) B("nastawa z filmu ≠ ekran wyniku", mN[0]); }
        // bolec bez łba: gniazdo z tekstu, przy boku oparty o właściwą krawędź; bolców z łbem brak
        const mB = /(?:w gniazdo|do gniazda) (U1[24]) na końcu listwy (1[LP])/.exec(T); if (mB && ((mB[1] === "U12") !== (mB[2] === "1L") || !k.podswietl.includes(mB[1] === "U12" ? "bolecPlk" : "bolec2"))) B("gniazdo w tekście ≠ 3D", `${kr(i)}: ${mB[0]}`);
        if (k.ub.length || k.bolce.some(b => !b.id)) B("bolec z łbem przy boku", kr(i));
        if (na && !k.bezListwy) {
          if (k.bolce.length !== 1) B("listwa przy boku bez jednego bolca", `${kr(i)}: ${k.bolce.length}`);
          else { const b = k.bolce[0], g0 = Math.abs(b.u + b.r) < 0.05, d0 = Math.abs(b.u - Hb - b.r) < 0.05; if (!g0 && !d0) B("bolec nie dotyka krawędzi boku", `${kr(i)}: u ${b.u}`);
            if (/oprzeć o górną/.test(T) && !(odw ? d0 : g0) || /oprzeć o spód/.test(T) && !(odw ? g0 : d0)) B("bolec przy innej krawędzi niż w tekście", kr(i)); }
          // niski bok: listwa (676 od bolca do końca) wystaje poza bok – film i wynik mają to powiedzieć
          if (x.wyst && /^Bolec oprzeć/.test(T) && Hb < 666) { const m = /wystaje (\d+) mm (poniżej|powyżej) (?:boku|blendy)/.exec(T), g = /oprzeć o górną/.test(T);
            if (!m || +m[1] !== Math.round(676 - Hb) || (m[2] === "poniżej") !== g) B("brak zdania o wystającej listwie", `${kr(i)}: bok ${Hb}`);
            if (!bezT(w.html).replace(/\s+/g, " ").includes(`${g ? "Pod" : "Nad"} ${x.podCzym || "szafką"} zostawić ${Math.round(676 - Hb)} mm`)) B("brak zdania o wystającej listwie w wyniku", `bok ${Hb}`); }
          // uchwyty (52 szer.) nie wchodzą w wieńce ani poza bok (nakładka 26 od osi)
          zest.concat(k.plk3 ? [{ romb: { u: k.plk3.u }, nazwa: "środkowy" }] : []).forEach(p => { const u = p.romb.u; if (u < 0 || u > Hb) return B("uchwyt poza bokiem", `${kr(i)} ${p.nazwa}: u ${fmt(u)}, bok ${Hb}`); if (u - 26 < WI[0] - 0.05 || u + 26 > Hb - WI[1] + 0.05) B("nakładka wchodzi w wieniec", `${kr(i)} ${p.nazwa}: u ${fmt(u)}, bok ${Hb}`); });
        }
        // punktowanie: otwór nakładki widocznego uchwytu, przechodzi na wylot, numer zgodny z tekstem
        if (k.punch.length) {
          if (!na) B("punktowanie bez przyłożonego przyrządu", kr(i));
          if (k.nak.length !== k.punch.length) B("punkt nie przez nakładkę", kr(i));
          k.nak.forEach((h, n) => { const p = zest.find(q => q.nazwa === h.plk), o = p && p.nak[h.nak.join("/")]; if (!o || !blisko(o, k.punch[n])) return B("punkt nie w otworze widocznej nakładki", kr(i)); if (!o.wolny) B("otwór nakładki zasłonięty płaskownikiem", `${kr(i)}: ${h.nak}`);
            const t = h.nak[1] ? `w kolumnie ${h.nak[0]}, w rzędach −16 i +16` : "w rzędzie 0: 5 i 37"; if (!T.includes(t)) B("numery otworów w tekście ≠ 3D", `${kr(i)}: ${h.nak}`); if (!bezT(w.html).replace(/\s+/g, " ").includes(t)) B("numery otworów z filmu ≠ ekran wyniku", t); });
          if (!x.kto(T, k.punch.reduce((s, p) => s + p.u, 0) / k.punch.length, k)) B("górny / dolny zawias w tekście ≠ 3D", kr(i));
        }
        k.linie.forEach(l => { const od = odw ? l.u : Hb - l.u, n = a.kroki[i + 1], p = n && n.plyty.find(q => q.nazwa === "plk"); if (!T.includes(`kreskę ${Math.round(od)} mm`) || Math.abs(od - Math.round(od)) > 0.05) B("liczba kreski w tekście ≠ 3D", `${kr(i)}: ${od}`);
          if (!p || !n.bezListwy || Math.abs(p.romb.u - l.u) > 0.05) B("romb nie na kresce", kr(i + 1)); else if (p.setv < 12) B("nakładka zasłania romb", kr(i + 1)); });
      });
  }
  // ---------- sprawdzanie jednej kombinacji ----------
  function sprawdz(w, sciezka) {
    if (window.WYNIK_FILM) window.WYNIK_FILM(w).forEach(e => blad(`rysunek wyniku ≠ film: ${e.typ}`, e.opis, sciezka));
    const odp = KZ.odp(), ob = KZ.oblicz(), scen = w.scen;
    kombinacje.push(sciezka.join(" › "));
    sprawdzZakaz("wynik", w.html, sciezka);
    // v81: kolejność – żadne pytanie dwa razy na jednej ścieżce; narożna: rodzaj frontu przed etapem (wspólny dla obu etapów)
    const tyt = sciezka.map(x => x.slice(0, x.indexOf(": ")));
    tyt.forEach((t, i) => { if (tyt.indexOf(t) !== i) blad("kolejność: to samo pytanie dwa razy", t, sciezka); });
    // v83: narożna – rodzaj frontu → strona → wymiary raz → drugi front → mocowanie (etap 1 / 2); bez ekranu etapu na początku
    if (odp.odmiana === "narozna") {
      const ix = x => tyt.indexOf(x), kol = ["Rodzaj frontu", "Po której stronie są zawiasy?", "Wysokość boku szafki", "Czy górna i dolna krawędź drugiego frontu mają być wyrównane z pierwszym frontem?", "Mocowanie"];
      if (kol.some(x => ix(x) < 0) || kol.some((x, i) => i && ix(x) < ix(kol[i - 1]))) blad("kolejność: narożna – oczekiwane: rodzaj frontu › strona › wymiary › drugi front › mocowanie", tyt.join(" › "), sciezka);
      const n1 = odp.nar1;
      if (odp.etap === 2 && n1 && (odp.bok !== n1.H || (odp.nar2Rowno !== false && odp.H !== n1.H))) blad("narożna: etap 2 nie z danych etapu 1", `bok ${odp.bok} ≠ front 1 ${n1.H} albo front 2 ${odp.H}`, sciezka);
    }
    // v81: przeliczenia – wymiary niezgodne tylko z ostrzeżeniem; słupek z kilkoma frontami: fronty + szczeliny + wieńce = bok, zawiasy w swoich frontach
    const w2 = odp.frontTyp === "wpuszczany" && odp.el !== "front" ? ["wienG", "wienD"].reduce((a, k) => a + (odp[k] != null ? odp[k] : odp.wien != null ? odp.wien : 18), 0) : 0;
    if (ob.kilka) {
      const suma = r1(odp.od + odp.fr.reduce((a, b) => a + b, 0) + (odp.fr.length - 1) * odp.przerwa + odp.odG + w2);
      if (odp.fr.concat(odp.odG).some(v => Math.abs(v - Math.round(v)) > 0.05)) blad("słupek: wysokość frontu / szczelina nie w pełnych mm", `${odp.fr.join(", ")}; od góry ${odp.odG}`, sciezka);
      if (Math.abs(suma - odp.bok) > 0.6 || odp.odG < 0) blad("słupek: fronty nie mieszczą się na boku", `suma ${suma}, bok ${odp.bok}, od góry ${odp.odG}`, sciezka);
      let b0 = odp.od + w2 / 2; const zak = odp.fr.map(f => { const z = [b0, b0 + f]; b0 += f + odp.przerwa; return z; });
      ob.kilka.forEach(x => { if (!zak.some(([a, b]) => x > a && x < b)) blad("słupek: zawias poza frontem", `oś ${x} od dołu; fronty ${zak.map(z => z.map(fmt).join("–")).join(", ")}`, sciezka); });
    } else if (odp.el !== "front" && odp.od != null && odp.odG != null && Math.abs((odp.bok || 720) - odp.H - odp.od - odp.odG - w2) > 0.6 && !/Wymiar się nie zgadza/.test(w.html))
      blad("wymiary: niezgodne bez ostrzeżenia", `bok ${odp.bok}, front ${odp.H}, od ${odp.od}, odG ${odp.odG}`, sciezka);
    bezMm(w.html).forEach(x => blad("podsumowanie: liczba bez „mm”", x, sciezka));
    if (w.scen) { w.scen.kroki.forEach((k, i) => sprawdzZakaz(`krok ${i + 1}`, k.tekst, sciezka)); sprawdzZakaz("koniec", w.scen.koniec, sciezka); }
    // wymiary: front wpuszczany bez ujemnej szczeliny, front nie wyższy od boku (podpowiedzi kreatora)
    if (odp.frontTyp === "wpuszczany" && odp.el !== "front" && (odp.od < 0 || odp.odG < 0)) blad("wymiary: ujemna szczelina frontu wpuszczanego", `od ${odp.od}, odG ${odp.odG}, H ${odp.H}, bok ${odp.bok}`, sciezka);
    if (odp.el !== "front" && odp.H > (odp.bok || 720) + 100) blad("wymiary: front wyższy od boku o ponad 100 mm", `H ${odp.H}, bok ${odp.bok}`, sciezka);
    // pełne mm: w wyniku i w tekstach kroków żadnych dziesiątych (poza oznaczeniami katalogowymi: Ø4,5, wkręty 3,5 × 17, Ø2,5)
    const KAT = /Ø\s?\d+,\d|3,5 × 17|\d+,\d+\s?×/g;
    const dzies = t => (String(t || "").replace(/<[^>]+>/g, " ").replace(KAT, "").match(/\b\d+,\d+\b/g) || []);
    dzies(w.html).forEach(x => blad("pełne mm: liczba z przecinkiem w wyniku", x, sciezka));
    if (w.scen) w.scen.kroki.forEach((k, i) => dzies(k.tekst).forEach(x => blad("pełne mm: liczba z przecinkiem w kroku animacji", `krok ${i + 1}: ${x}`, sciezka)));
    if (!scen) return;                          // bez animacji (np. trzpienie zawiasu uzupełniającego, front obok)
    E.zaladuj(scen); const a = E.audyt();
    const pkt = [].concat(...a.kroki.map(k => k.punch));
    // nic w powietrzu: punkty, nawiercenia, wkręty, puszki – na płycie (front albo bok)
    const P = a.stoi ? { u0: 0, u1: a.Hb, v0: -a.BOKX, v1: -a.BOKX + (scen.bok ? scen.bok.G : 1e9), n: "bok" } : { u0: 0, u1: a.H, v0: 0, v1: a.W, n: "front" };
    const naPlycie = p => p.u >= P.u0 - TOL && p.u <= P.u1 + TOL && p.v >= P.v0 - TOL && p.v <= P.v1 + TOL;
    a.kroki.forEach((k, i) => [].concat(k.punch, k.frez, k.wiertlo).forEach(p => { if (!naPlycie(p)) blad(`${P.n}: punkt / otwór poza płytą (w powietrzu)`, `krok ${i + 1}: u ${fmt(p.u)} v ${fmt(p.v)}`, sciezka); }));
    if (!a.stoi) a.zawiasy.forEach(z => { if (!naPlycie(z)) blad("front: zawias poza frontem", `u ${fmt(z.u)}`, sciezka); });
    // przyrząd na listwie: przy punktowaniu bolec oparty o krawędź płyty (górną albo dolną)
    a.kroki.forEach((k, i) => {
      if (!k.punch.length || !k.kat || !k.kat.on || k.kat.obok || k.kat.czesc === "brak" || k.punch.every(p => !/^O\d/.test(p.kod || "")) ) return;
      if (k.punch.some(p => /^\d+$/.test(p.kod || ""))) return;       // punkty odmierzane na liniach (GTV) – bez przyrządu
      const bk = a.stoi ? k.bolce : k.bolce.filter(b => Math.abs(b.v + BOLEC_R) > TOL && Math.abs(b.v - a.W - BOLEC_R) > TOL);   // trzpienie Ø5 (o boczną krawędź) – osobny test
      const d = bk.map(b => Math.min(Math.abs(b.u - P.u0), Math.abs(b.u - P.u1)));
      ROZ.push(...d.map(x => Math.round(x * 10) / 10));
      if (!bk.length) { if (!/kresce|kreska|kreskę/.test((a.kroki[i - 1] || {}).tekst || "")) blad("przyrząd: punktowanie przez listwę bez bolca i bez kreski", `krok ${i + 1}`, sciezka); }
      else if (!d.some(x => Math.abs(x - BOLEC_R) <= TOL)) blad("przyrząd: bolec nie opiera się o krawędź płyty", `krok ${i + 1}: odległość bolca od krawędzi ${d.map(fmt).join(",")}`, sciezka);
    });
    if (!a.stoi) {      // ---------- front: otwory pod puszkę ----------
      krokiPuszek(a, w, odp, ob.kolki, sciezka);
      const zl = odp.zaw && odp.zaw.length > 2 ? odp.zaw : [odp.odlD, a.H - odp.odlG];
      const ocz = zl.map(z => ({ u: a.H - z })).sort((x, y) => x.u - y.u);
      const frez = [].concat(...a.kroki.map(k => k.frez)), wier = [].concat(...a.kroki.map(k => k.wiertlo));
      const cv = ob.q.cupG.v;
      const srodki = pkt.filter(p => Math.abs(p.v - cv) <= TOL);
      ocz.forEach(o => { if (!srodki.some(p => Math.abs(p.u - o.u) <= TOL)) blad("front: brak punktu środka puszki na wysokości z wyniku", `oczekiwane u ${fmt(o.u)} (od góry frontu), punkty: ${srodki.map(p => fmt(p.u)).join(",")}`, sciezka); });
      if (srodki.length !== ocz.length) blad("front: liczba punktów środka puszki ≠ liczba zawiasów", `${srodki.length} ≠ ${ocz.length}`, sciezka);
      frez.forEach(f => { if (!srodki.some(p => blisko(p, f))) blad("front: nawiercony otwór puszki nie w zaznaczonym środku", `frez u ${fmt(f.u)} v ${fmt(f.v)}`, sciezka); });
      if (frez.length !== ocz.length) blad("front: liczba nawierconych puszek ≠ liczba zawiasów", `${frez.length} ≠ ${ocz.length}`, sciezka);
      wier.forEach(f => { if (!pkt.some(p => blisko(p, f))) blad("front: otwór wkrętu nie w zaznaczonym punkcie", `u ${fmt(f.u)} v ${fmt(f.v)}`, sciezka); });
      if (wier.length !== 2 * ocz.length) blad("front: liczba otworów wkrętów ≠ 2 × zawiasy", `${wier.length}`, sciezka);
      a.zawiasy.forEach(z => { if (!frez.some(f => blisko(f, z))) blad("front: puszka zawiasu nie w nawierconym otworze", `zawias u ${fmt(z.u)} v ${fmt(z.v)}; frez ${frez.map(f => fmt(f.u)).join(",")}`, sciezka); });
      if (a.zawiasy.length !== ocz.length) blad("front: liczba zawiasów w animacji ≠ wynik", `${a.zawiasy.length} ≠ ${ocz.length}`, sciezka);
      // v82: strona – puszki przy krawędzi zawiasów (prawe: v = 0, lewe: v = W); odległość osi puszki od krawędzi:
      // zwykły Ø35 22,5; Ø26 (O2, trzpienie U3 U4, listwa +12) 17,5; 79T8500 (O1, trzpienie U1 U2, listwa +10) 12,5 – z modelu listwy
      const lw = odp.strona === "lewe", odK = v => lw ? a.W - v : v;
      const oczD = odp.kat === "mini" ? 17.5 : odp.kat === "uzup" ? 12.5 : 22.5;
      a.zawiasy.forEach(z => { if (Math.abs(odK(z.v) - oczD) > TOL) blad("front: puszka nie przy krawędzi zawiasów (strona / odległość)", `strona ${odp.strona}, oś ${fmt(odK(z.v) * 10) / 10} mm od krawędzi, oczekiwane ${oczD}`, sciezka); });
      if (ob.kolki) a.kroki.forEach((k, i) => {     // przy punktowaniu przez listwę trzpienie oparte o boczną krawędź (środek 2,5 mm poza frontem)
        if (!k.punch.length || !k.kat || !k.kat.on || k.kat.obok) return;
        const tz = k.bolce.filter(b => Math.abs(odK(b.v) + BOLEC_R) <= TOL);
        if (tz.length < 2) blad("front: trzpienie U1 U2 / U3 U4 nie oparte o boczną krawędź", `krok ${i + 1}: ${k.bolce.map(b => fmt(odK(b.v))).join(",")}`, sciezka);
      });
      return;
    }
    // ---------- v21 (25.12): prowadniki na boku, blendzie, pierwszym froncie ----------
    function prowV21() {
      const Hb = a.Hb, pf = ob.pf, sz = ob.sz, odw = odp.strona !== "lewe", vB = x => -a.BOKX + x, bezT = h => String(h || "").replace(/<[^>]+>/g, " "), kr = p => `krok ${p + 1}`;
      const B = (typ, opis) => blad("v21 bok: " + typ, opis, sciezka);
      const STARE = /kątow|(?:grub|cienk)\S* rami|trzpie|motylk|element\S* uzupełniaj|otw\S* pomiarow|O\d+\b|U(?:9|1[01356789])\b|listw\S* (?:lewą|prawą|[LP])\b|końc\S* [LP]\b/i;
      a.kroki.forEach((k, i) => { const m = STARE.exec(k.tekst); if (m) B("stara nazwa w kroku", `${kr(i)}: ${m[0]}`); }); { const m = STARE.exec(bezT(w.html)); if (m) B("stara nazwa w wyniku", m[0]); }
      if (!/zsunięte przy puszkach/.test(a.kroki.map(k => k.tekst).join(" ")) && a.kroki.some(k => k.kat.on && !k.bezListwy)) B("brak zdania o wsunięciu uchwytów po puszkach", "");
      // suma na boku: prowadnik na wysokości puszki, pełne mm. Jedyny wyjątek (Pan Adam 25.12): luz 4 mm u góry liczy się jak 3 mm – górny prowadnik 1 mm wyżej.
      // Znane odstępstwo krzyżowego i GTV (gotowe ustawienia ±1 mm, także przy luzie 2 mm) liczone osobno w „zaokr”, nie jako błąd
      const os = [], gora = r1(odp.odlG - sz.gora), dol = r1(odp.odlD + sz.dol), luz4 = sz.gora === -4 && [100, 142, 200].includes(odp.odlG), ef = o => { const u = ob.ustaw(o, pf.prosty); return Math.round(pf.prosty ? u.wyl : u.os); };
      const skr = (o, wyj) => { const d = Math.round(o) - (wyj ? 1 : 0), e = pf.prosty ? d : ef(o); if (e !== d) zaokr[`${pf.prosty ? "prosty" : "krzyżowy"} ${Math.round(o)} → ${e}`] = (zaokr[`${pf.prosty ? "prosty" : "krzyżowy"} ${Math.round(o)} → ${e}`] || 0) + 1; return e; };
      const oG = Hb - skr(gora, luz4), oD = skr(dol, false); os.push([oG, oG], [oD, oD]); (odp.zaw && odp.zaw.length > 2 ? odp.zaw.slice(1, -1) : []).forEach(z => os.push([Math.round(z + sz.dol), Math.round(z + sz.dol)]));
      let zuzyte = 0;
      os.forEach(([d1, d2]) => { const ok = [d1, d2].some(d => { const u = odw ? d : Hb - d; const cel = pf.prosty ? [[u, pf.A], [u, pf.A + 32]] : [[u - 16, pf.gtv ? pf.A : pf.M], [u + 16, pf.gtv ? pf.A : pf.M]]; return cel.every(([x, v]) => pkt.some(p => Math.abs(p.u - x) <= TOL + 0.01 && Math.abs(p.v - vB(v)) <= 0.05)); }); if (ok) zuzyte++; else B("brak otworów prowadnika na osi z wyniku", `oś ${fmt(d1)} od spodu; punkty ${pkt.map(p => fmt(p.u) + "/" + fmt(p.v)).join(" ")}`); });
      (scen.plyty || []).forEach(p => { const x1 = p.x0 + p.W; if (x1 > -a.BOKX - 85) B("przyrząd wchodzi we front obok blendy", `krawędź frontu ${fmt(-a.BOKX - x1)} mm od blendy, potrzeba 85`); });
      if (pkt.length !== 2 * os.length) B("liczba punktów ≠ 2 × zawiasy", `${pkt.length} ≠ ${2 * os.length}`);
      const plyta = scen.bok.plyta, wi = plyta ? [0, 0] : scen.bok.wien || [18, 18], WI = odw ? [wi[1], wi[0]] : wi;
      krokiBoku(a, w, { odw, WI, wyst: !(odp.odmiana === "narozna" && odp.etap === 2), kto: (T, sr) => { if (!/górnego|dolnego/.test(T)) return true; const wys = odw ? sr : Hb - sr; return /górnego/.test(T) === Math.abs(wys - (Hb - gora)) < Math.abs(wys - dol); } }, B);
    }
    // ---------- korpus: prowadniki ----------
    const Hb = a.Hb, pf = ob.pf, sz = ob.sz, md = ob.md, odw = odp.strona !== "lewe";
    if (a.odw !== odw) blad("korpus: bok w animacji niezgodny ze stroną zawiasów", `strona ${odp.strona}, scena ${a.odw ? "prawy" : "lewy"} bok`, sciezka);
    if (scen.v21) return prowV21();
    // osie w układzie sceny (u od góry geometrii; przy prawych zawiasach scena obrócona): ustawienie płaskownika jak w aplikacji
    // (oś dopasowana do tabeli listwy do 1 mm; prosty – rząd O15–O28 19,5 mm od środka płaskownika)
    const ef = (os, pr) => { const u = ob.ustaw(os, pr); return pr ? u.os - 19.5 : u.os; };
    const uGeo = [];
    if (ob.kilka || (odp.zaw && odp.zaw.length > 2)) {
      const srodek = ob.kilka ? ob.kilka : odp.zaw.slice(1, -1).map(z => r1(z + sz.dol));
      srodek.forEach(d => uGeo.push(ef(odw ? d : r1(Hb - d), pf.prosty)));
    }
    if (!ob.kilka) {
      const top = ef(r1(odp.odlG - sz.gora + md), pf.prosty), bot = ef(r1(odp.odlD + sz.dol + md), pf.prosty);
      uGeo.push(odw ? Hb - top : top, odw ? bot : Hb - bot);
    }
    const vB = x => -a.BOKX + x;
    const ocz = [];
    uGeo.forEach(u => {
      if (pf.prosty) ocz.push({ u, v: vB(pf.A) }, { u, v: vB(pf.A + 32) });
      else if (pf.znacznik) ocz.push({ u: u - 16, v: vB(pf.A) }, { u: u + 16, v: vB(pf.A) }, { u: u - 16, v: vB(pf.M) }, { u: u + 16, v: vB(pf.M) });
      else ocz.push({ u: u - 16, v: vB(pf.M) }, { u: u + 16, v: vB(pf.M) }); });
    ocz.forEach(o => { if (!pkt.some(p => blisko(p, o))) blad("korpus: brak punktu otworu prowadnika na osi z wyniku", `u ${fmt(o.u)} v ${fmt(o.v)}; punkty: ${pkt.map(p => fmt(p.u) + "/" + fmt(p.v)).join(" ")}`, sciezka); });
    pkt.forEach(p => { if (!ocz.some(o => blisko(p, o))) blad("korpus: punkt poza otworami prowadnika z wyniku", `u ${fmt(p.u)} v ${fmt(p.v)} (${p.kod || ""})`, sciezka); });
    a.kroki.forEach((k, i) => {
      // punkty przez otwory przymiaru: w otworze widocznego płaskownika (model w tym stanie)
      k.punch.filter(p => /^O(29|30|15|16|17|18)$/.test(p.kod || "")).forEach(p => {
        if (!k.plyty.some(pl => pl.otw[p.kod] && blisko(pl.otw[p.kod], p))) blad("korpus: punkt nie w otworze widocznego przymiaru", `krok ${i + 1} ${p.kod} u ${fmt(p.u)}; płaskowniki: ${k.plyty.map(pl => pl.nazwa + " " + fmt(pl.otw[p.kod] ? pl.otw[p.kod].u : NaN)).join(", ")}`, sciezka);
      });
      // kreska na czole → w następnym kroku wierzchołek rombu na kresce, trzpienie w U17/U18; liczba w tekście = kreska od spodu
      k.linie.filter(l => l.czolo).forEach(l => {
        const nast = a.kroki[i + 1], pl = nast && nast.plyty.find(x => x.kolki);
        if (!pl) blad("korpus: przyłożenie bez trzpieni U17/U18", `krok ${i + 2}`, sciezka);
        else if (Math.abs(pl.romb.u - l.u) > TOL) blad("korpus: kreska nie w wierzchołku rombu", `kreska u ${fmt(l.u)}, romb ${fmt(pl.romb.u)}`, sciezka);
        const odSpodu = odw ? l.u : Hb - l.u;
        if (!new RegExp(`kreskę ${fmt(odSpodu)} mm`).test(k.tekst)) blad("korpus: liczba kreski w tekście ≠ kreska w 3D", `3D ${fmt(odSpodu)}; tekst: ${k.tekst.slice(0, 90)}`, sciezka);
      });
    });
  }
  const r1 = v => Math.round(v * 10) / 10;

  KZ.ustaw({ co: "zawiasy" }); spec = null; wynik = null; KZ.P.szafka();
  dfs([], KZ.P.szafka);
  // v21: przegląd wysokości boku (także niskie, których nie ma na kafelkach) – prowadniki; w każdym ziarnie co trzecia kombinacja
  { let nr = 0;
    const jeden = (bok, strona, pr, H, zaw) => { const wpu = pr === "wp";
      KZ.ustaw({ co: "zawiasy", kat: pr === "gtv" ? "rown" : "std", prod: pr === "gtv" ? "gtv" : undefined, odmiana: pr === "gtv" ? "wneka" : "zwykla", szafka: bok === 900 ? "gorna" : "dolna", el: "korpus", strona, bok, H, od: 3, odG: wpu ? 3 : 4, odlG: H - zaw[zaw.length - 1], odlD: zaw[0], zaw, n: zaw.length, frontTyp: wpu ? "wpuszczany" : "nakladany", gr: 18, pol: wpu ? "wp" : "rowno", moc: "prowadnik", prow: pr === "prosty" ? "prosty" : "krzyz" });
      wynik = null; KZ.P.wynik(); if (wynik) { const w = wynik; wynik = null; sprawdz(w, [`przegląd: bok ${bok}, ${strona}, ${pr}, zawiasy ${zaw.join("/")}`]); } };
    for (const bok of [300, 360, 450, 540, 580, 610, 640, 665, 666, 700, 720, 780, 900, 1400, 2100]) for (const strona of ["lewe", "prawe"]) for (const pr of ["krzyz", "prosty", "gtv", "wp"]) for (const od of [100, 142, 200]) for (const n of [2, 3, 4]) {
      if (nr++ % 3 !== opcje.seed % 3) continue;
      const wpu = pr === "wp", H = wpu ? bok - 42 : bok - 7; if (n > 2 && (H - 2 * od) / (n - 1) < 90) continue; if (H - 2 * od < 60) continue;
      const zaw = Array.from({ length: n }, (_, i) => Math.round(od + i * (H - 2 * od) / (n - 1)));
      jeden(bok, strona, pr, H, zaw); }
    // niski bok, zawiasy bliżej niż dwa uchwyty (52 mm): na listwie zostaje jeden uchwyt
    for (const bok of [300, 360, 450, 540, 600]) for (const strona of ["lewe", "prawe"]) for (const pr of ["krzyz", "prosty", "gtv", "wp"]) for (const gdzie of [0, 1, 2]) {
      if (nr++ % 3 !== opcje.seed % 3) continue;
      const H = pr === "wp" ? bok - 42 : bok - 7, z = [80, Math.round(H / 2 - 20), H - 120][gdzie]; jeden(bok, strona, pr, H, [z, z + 40]); } }
  // ---------- słupki (część 3, 25.12): oba filmy (puszki i prowadniki) tego samego słupka; suma na boku – prowadnik na wysokości puszki ----------
  const slupki = { razem: 0, pominiete: 0, frontow: 0, jedenMm: 0, trzy: 0, dwa: 0, jeden: 0, zawiasy: 0, kreski: 0 };
  function slupek(o, opis) {
    const sc = [opis], B = (t, x) => blad("słupek: " + t, x || "", sc), e2s = o.odmiana === "narozna" ? [false, true] : [false], rown = o.odmiana === "wneka", odw = o.strona !== "lewe";
    const nowe = m => { KZ.ustaw(JSON.parse(JSON.stringify(Object.assign({}, o, m)))); wynik = null; KZ.P.wynik(); const w = wynik; wynik = null; if (window.WYNIK_FILM) window.WYNIK_FILM(w).forEach(e => blad(`rysunek wyniku ≠ film: ${e.typ}`, e.opis, sc.concat(JSON.stringify(m)))); return w; };
    KZ.ustaw(JSON.parse(JSON.stringify(o))); if (KZ.slupek.dane().bledy.length || KZ.slupek.dane().fronty.some(q => [q.z, q.z2 || []].some(l => l.some((x, j) => j && x - l[j - 1] < 50)))) { slupki.pominiete++; return; }      // wymiary, które aplikacja sama odrzuca ostrzeżeniem
    slupki.razem++; kombinacje.push(opis);
    e2s.forEach(e2 => {
      const elMoc = e2 || rown ? "front" : "korpus";
      // 1) puszki z filmu: wysokość środka od dołu frontu
      const wz = nowe({ moc: "zawias", elMoc }), F = KZ.slupek.dane().fronty; E.zaladuj(wz.scen); const az = E.audyt(), seg = {};
      const ko = o.kat === "mini" || e2; krokiPuszek(az, { html: wz.html.replace(/sam przymiar bez listwy/g, "") }, KZ.odp(), ko, sc);
      const lw = !odw, cv = ko ? (e2 ? 12.5 : 17.5) : 22.5, mie = v => Math.abs((lw ? az.W - v : v) - cv) <= TOL;
      az.kroki.forEach((k, i) => k.punch.filter(p => mie(p.v)).forEach(p => { const g = seg[k.plyta.od] = seg[k.plyta.od] || { H: k.plyta.H, z: [], t: "" }; g.z.push(k.plyta.H - p.u); }));
      az.kroki.forEach(k => { if (seg[k.plyta.od]) seg[k.plyta.od].t += " " + k.tekst; });
      // bolce przy bocznej krawędzi: między frontami zostają, wkładane raz
      if (az.kroki.filter(k => /^Bolce POM włożyć w otwory (UB|U[1-4]\b)/.test(k.tekst)).length !== 1) B("bolce przy krawędzi wkładane więcej niż raz");
      const pusz = F.map(q => { const H = e2 ? q.H2 : q.H, z = (e2 ? q.z2 : q.z), S = Object.values(seg).filter(g => Math.abs(g.H - H) < 0.05 && (F.length < 2 || new RegExp(`front\\S*(?: przy fron\\S*)? (?:\\d+(?:, | i ))*${q.i + 1}\\b`).test(g.t)));
        if (S.length !== 1) { B("front bez swoich puszek w filmie", `front ${q.i + 1}, etap ${e2 ? 2 : 1}: ${S.length}`); return []; }
        const zz = S[0].z.slice().sort((x, y) => x - y); if (zz.length !== q.nz || zz.some((x, i) => Math.abs(x - z[i]) > TOL)) B("puszki w filmie ≠ rozpiska", `front ${q.i + 1}: ${zz.map(fmt)} / ${z.map(fmt)}`); return zz; });
      // 2) prowadniki z filmu
      const w = nowe({ moc: "prowadnik", elMoc }), D = KZ.slupek.dane(), pf = D.plansze.pf; E.zaladuj(w.scen); const a = E.audyt(), bezT = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), kr = i => `krok ${i + 1}`;
      const Bb = (t, x) => blad("v21 bok: " + t, x, sc), STARE = /kątow|(?:grub|cienk)\S* rami|trzpie|motylk|element\S* uzupełniaj|otw\S* pomiarow|O\d+\b|U(?:9|1[01356789])\b|listw\S* (?:lewą|prawą|[LP])\b|końc\S* [LP]\b|szczelin\S* na śrub/i;
      a.kroki.concat({ tekst: "wynik " + bezT(w.html).replace(/otworu O[12]|szczelina/g, "") }).forEach((k, i) => { const m = STARE.exec(k.tekst); if (m) B("stara nazwa", `${kr(i)}: ${m[0]}`); if (elMoc === "front" && /\bbok(?:u|iem|i)?\b/.test(k.tekst.replace(/boku słupka|bokiem słupka/g, ""))) B("„bok” w tekście blendy / pierwszego frontu", `${kr(i)}: ${k.tekst.slice(0, 90)}`); });
      a.kroki.forEach((k, i) => { if (/\d,\d/.test(k.tekst)) B("liczba z przecinkiem", `${kr(i)}: ${k.tekst.slice(0, 80)}`); sprawdzZakaz(kr(i), k.tekst, sc); });
      const el = {};      // elementy z filmu: wysokość środków par otworów od spodu elementu, z podpisem z tekstu
      const cel = pf.prosty ? [pf.A, pf.A + 32] : [pf.gtv ? pf.A : pf.M];
      a.kroki.forEach((k, i) => { if (!k.punch.length) return; const Hb = k.plyta.Hb, u = k.punch.reduce((x, p) => x + p.u, 0) / k.punch.length, v = k.punch.map(p => p.v + a.BOKX), g = el[k.plyta.od] = el[k.plyta.od] || { Hb, y: [] };
        if (k.punch.length !== 2 || (pf.prosty ? cel.some((x, n) => Math.abs(v.slice().sort((p, q) => p - q)[n] - x) > 0.05) || Math.abs(k.punch[0].u - k.punch[1].u) > 0.05 : v.some(x => Math.abs(x - cel[0]) > 0.05) || Math.abs(Math.abs(k.punch[0].u - k.punch[1].u) - 32) > 0.05)) B("para otworów w złym miejscu", `${kr(i)}: ${JSON.stringify(k.punch)}`);
        let t = (/\(((?:front \d+, )?zawias \d+)\)/.exec(k.tekst) || [])[1]; for (let j = i; k.bezListwy && !t && j >= 0; j--) t = (/kreskę \d+ mm[^(]*\(((?:front \d+, )?zawias \d+)\)/.exec(a.kroki[j].tekst) || [])[1]; if (!t) t = "?";
        g.y.push({ y: odw ? u : Hb - u, t, kreska: k.bezListwy, i }); });
      const els = Object.values(el), uzyte = new Set();
      F.forEach(q => { const oB = e2 ? q.od : q.oB, H = e2 ? q.H : q.hB, stare = els.filter(g => Math.abs(g.Hb - H) < 0.05 && (els.length < 2 || g.y.length === q.nz)), dol = e2 ? q.od2 : r1(q.od - oB), HF = e2 ? q.H2 : q.H, luz = r1(H - dol - HF);
        const probuj = g => pusz[q.i].map((z, j) => { const cy = dol + z, gorny = j === q.nz - 1 && luz === 4 && [100, 142, 200].includes(e2 ? q.odlG2 : q.odlG);
          return g.y.find(p => { const d = p.y - cy, okT = p.t === "?" || !p.t || els.length > 1 || [`front ${q.i + 1}, zawias ${j + 1}`, `zawias ${j + 1}`].includes(p.t); return okT && (Math.abs(d) <= TOL || (gorny && !p.kreska && Math.abs(d - 1) <= 0.1)); }); });
        const traf = stare.map(probuj).find(t => t.every(Boolean) && t.length);
        if (!traf) return B("prowadnik nie na wysokości puszki", `front ${q.i + 1} etap ${e2 ? 2 : 1}: puszki ${pusz[q.i].map(z => fmt(dol + z))}; prowadniki ${stare.map(g => g.y.map(p => fmt(p.y) + " " + p.t).join(", ")).join(" | ")}`);
        traf.forEach((p, j) => { uzyte.add(p); slupki.zawiasy++; if (p.kreska) slupki.kreski++; if (Math.abs(p.y - dol - pusz[q.i][j]) > TOL) slupki.jedenMm++; }); });
      els.forEach(g => { g.y.forEach(p => { if (!uzyte.has(p)) B("punkt bez zawiasu", `${fmt(p.y)}`); });
        const li = g.y.filter(p => !p.kreska).map(p => p.y), ks = g.y.filter(p => p.kreska).map(p => p.y); [li, ks].forEach(x => { if (x.some((v, n) => n && v < x[n - 1])) B("kolejność nie od dołu", x.map(fmt).join(", ")); }); });
      if ((bezT(w.html).match(/wsunąć z powrotem na listwę/g) || []).length !== a.kroki.filter(k => /uchwyt wsunąć z powrotem|^Uchwyt wsunąć z powrotem/.test(k.tekst)).length) B("powrót uchwytu na listwę: film ≠ ekran wyniku");
      slupki.frontow += F.length;
      // 3) kroki: 3D = tekst = ekran wyniku
      const plyta = elMoc === "front", wi = plyta ? [0, 0] : o.frontTyp === "wpuszczany" ? [o.wienG != null ? o.wienG : 18, o.wienD != null ? o.wienD : 18] : [18, 18];
      krokiBoku(a, w, { odw, WI: odw ? [wi[1], wi[0]] : wi, wyst: !e2, podCzym: o.blendy > 1 ? "blendą" : "szafką", kto: () => true }, Bb);
      // odsunięcie uchwytów: liczba w tekście = ruch w 3D, pracujący uchwyt stoi, po ruchu miejsce na nastawę; film = ekran wyniku
      a.kroki.forEach((k, i) => { if (!/odsunąć, żeby nie przeszkadza/.test(k.tekst)) return; const p = a.kroki[i - 1], X = q => q.plyty.map(z => z.x).concat(q.plk3 ? [q.plk3.x] : []), A1 = X(p), B1 = X(k), rusz = B1.filter((x, j) => Math.abs(x - A1[j]) > 0.05).length, t = /Dwa pozostałe/.test(k.tekst) ? 2 : 1;
        if (rusz !== t || (/Drugi/.test(k.tekst) && B1.length !== 2)) B("odsunięte uchwyty: tekst ≠ film", `${kr(i)}: ${k.tekst} ruszone ${rusz} z ${B1.length}`); slupki.odsuniete = (slupki.odsuniete || 0) + 1; if (!/wierzchołek rombu wskazywał/.test((a.kroki[i + 1] || {}).tekst)) slupki.odsunietePo = (slupki.odsunietePo || 0) + 1; });
      if (a.kroki.filter(k => /odsunąć, żeby nie przeszkadza/.test(k.tekst)).length !== (bezT(w.html).match(/odsunąć, żeby nie przeszkadza/g) || []).length) B("odsunięcie uchwytów: film ≠ ekran wyniku");
      const ust = {}; let nak = null, bol = null, ile = 0;      // co pracownik naprawdę ustawił: uchwyt, nakładka i bolec przed użyciem opisane w kroku
      a.kroki.forEach((k, i) => { const T = k.tekst, mR = /wskazywał (\d+) na podziałce/.exec(T), mN = /na (\d+) na podziałce (L[12])/.exec(T), mB = /(?:w gniazdo|do gniazda) (U1[24])/.exec(T);
        if (/^Uchwyty z płaskownikami/.test(T)) { ile = k.plyty.length + (k.plk3 ? 1 : 0); const t = /wszystkie trzy/.test(T) ? 3 : /tylko dwa/.test(T) ? 2 : 1; if (t !== ile) B("liczba uchwytów w tekście ≠ 3D", `${kr(i)}: ${t} / ${ile}`); slupki[{ 3: "trzy", 2: "dwa", 1: "jeden" }[ile]]++; }
        if (/zsunąć/.test(T)) { delete ust.plk; delete ust.plk2; bol = null; Object.keys(ust).forEach(x => delete ust[x]); a.kroki.slice(0, i).reverse().some(x => { x.plyty.forEach(p => { if (p.nazwa === "plk2") ust.plk2 = p.x; }); return true; }); }
        if (mR) ust[k.odczyt] = +mR[1]; if (mN) nak = mN[1] + mN[2]; if (mB) bol = mB[1];
        if (k.punch.length && !k.bezListwy) { k.nak.forEach(h => { const p = k.plyty.find(q => q.nazwa === h.plk); if (!p || ust[h.plk] !== p.x) B("uchwyt pracuje bez nastawy z tekstu", `${kr(i)}: ${h.plk} ${p && p.x}, ustawiony ${ust[h.plk]}`); });
          if (!k.bolce[0] || k.bolce[0].id !== bol) B("bolec w innym gnieździe niż w tekście", kr(i)); if (!/L1$/.test(nak || "")) B("nakładka nie na L1 przy listwie", kr(i)); }
        if (k.punch.length && k.bezListwy && !/L2$/.test(nak || "")) B("nakładka nie na L2 przy samym przymiarze", kr(i));
        if (ile && !k.bezListwy && k.kat.on && k.plyty.length > 1 && k.plk3) { const x = k.plyty.map(p => p.x); if (!(k.plk3.x > Math.min(...x) && k.plk3.x < Math.max(...x))) B("środkowy uchwyt nie między skrajnymi", kr(i)); }
        const Hx = k.plyta.Hb; [].concat(k.punch).forEach(p => { if (p.u < -TOL || p.u > Hx + TOL) B("punkt poza elementem", kr(i)); }); });
    });
  }
  { let los = 7919 * (opcje.seed + 1); const r = n => { los = (los * 1103515245 + 12345) % 2147483648; return Math.floor(los / 65536) % n; }, z = l => l[r(l.length)];
    for (let i = 0; i < (opcje.slupki || 700); i++) {
      const odmiana = z(["zwykla", "zwykla", "zwykla", "narozna", "wneka"]), rown = odmiana === "wneka", wpu = !rown && r(4) === 0, bok = z([600, 640, 666, 700, 760, 1000, 1400, 1990, 2000, 2000, 2100, 2200, 2400]);
      let nF = bok < 1000 ? 1 + r(2) : 1 + r(4); const blendy = rown && r(2) ? nF : 1, blendaH = rown && blendy === 1 ? z([bok, bok - 100]) : null, n = z([null, null, 3]);
      const baza = blendaH || bok, dziura = bok >= 1990 && nF > 1 && !r(3) ? 1 + r(nF - 1) : 0, sr = (baza - (dziura ? 600 : 0)) / nF;
      const fr = Array.from({ length: nF }, (_, j) => ({ H: j === nF - 1 && !dziura ? null : z([null, null, 713, 296, 355, Math.round(sr * 0.7), Math.round(sr) - 20, Math.round(sr) - 40]), ref: "front", v: j ? (j === dziura ? 600 : 3) : bok >= 1990 && nF === 1 && !r(3) ? 1200 : !rown && !wpu && !r(6) ? -50 : null, n: z([n, null]), odlG: z([null, 100, 142, 200]), odlD: z([null, 100, 142, 200]), sr: null, H2: null, od2: 0 }));
      if (odmiana === "narozna") fr.forEach(f => { if (!r(4)) { f.od2 = z([-10, 12]); } });
      const prod = rown ? z(["gtv", "blum"]) : undefined, prow = prod === "gtv" ? "krzyz" : z(["krzyz", "prosty"]);
      const o = { co: "zawiasy", szafka: "slupek", odmiana, strona: z(["lewe", "prawe"]), bok, nF, frontow: nF > 1 ? "kilka" : "jeden", blendy, blendaH, blendaB: bok, fr, prow, prod, kat: odmiana === "narozna" ? "155" : rown ? "rown" : z(["std", "std", "mini"]), etap: odmiana === "narozna" ? 1 : undefined, el: rown ? "front" : "korpus", pol: rown ? "obok" : undefined, frontTyp: wpu ? "wpuszczany" : "nakladany", gr: 18 };
      if (wpu && r(2)) Object.assign(o, { wienG: 28, wienD: 16, szcz: 2 });
      try { slupek(o, `słupek ${opcje.seed}/${i}: ${JSON.stringify(Object.assign({}, o, { fr: fr.map(f => [f.H, f.v, f.n, f.odlG, f.odlD, f.od2].join("/")) }))}`); } catch (e) { blad("słupek: wyjątek", String(e.stack).slice(0, 300), [`${opcje.seed}/${i} ${JSON.stringify(o)}`]); }
    } }
  window.APLIKACJA = A0;
  const hist = {}; ROZ.forEach(x => hist[x] = (hist[x] || 0) + 1);
  return { slupki, zaokr, hist, kombinacje: kombinacje.length, bledy: bledy.length ? bledy : [], typy, przyklad: kombinacje.slice(0, 3) };
};
