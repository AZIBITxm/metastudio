// Audyt ścieżki „Szuflady” (15.12, wzór: test/audyt-zawiasy.js) – uruchamiany w przeglądarce na index.html (test/audyt-szuflady.py).
// Przechodzi drzewo pytań kreatora szuflad na prawdziwej logice (js/app.js, js/szafka.js, js/szuflady.js, js/szuflady-plaskownik.js):
// producenci, systemy, zewnętrzna / wewnętrzna / za frontem, ilość, rodzaj szafki, wymiary, szczelina, długość prowadnicy,
// mocowanie (Prowadnica: każdy możliwy sposób ustawienia · Front: każdy wariant). Na ekranach-kategoriach – wszystkie kafelki,
// na ekranach z wymiarem – jedna wartość na ścieżkę (na zmianę, ziarno = inny dobór). Każdą scenę ładuje do silnika i porównuje:
//  v21 (25.12): wysokości otworów liczone od nowa z odpowiedzi (wieniec + 42 / 54 / 52 + fronty), otwory prowadnic z tabeli T6
//  (test/szuflady-otwory.json), otwór nakładki i rząd z położenia uchwytu w 3D; uchwyty co najmniej 52 mm od siebie i między wieńcami;
//  tekst kroku (odczyt, nastawa, rząd, „listwa wystaje”) = 3D; uchwyt nie przesuwa się bez kroku; fronty: suma, pełne mm; stare nazwy.
window.AUDYT_SZUFLADY = async function (opcje) {
  opcje = Object.assign({ seed: 0, max: 40000 }, opcje || {});
  const UI = window.KREATOR_SZUFLAD_UI, A0 = window.APLIKACJA, E = window.SILNIK, TOL = 0.5;
  const P = UI.P, DANE = UI.dane();
  const MOC = (await UI.wczytajFronty()).systemy;
  if (!document.getElementById("c3d").dataset.audyt) { E.init(document.getElementById("c3d"), document.getElementById("etykiety")); document.getElementById("c3d").dataset.audyt = 1; }
  const FS = window.FRONTY_SILNIK;
  if (FS && !document.querySelector('canvas[data-silnik="FRONTY_SILNIK"]')) FS.init(document.getElementById("scena"));
  const W = DANE.wspolne, V = window.PRZYMIAR_V21, JOIN = V.JOIN, T6 = opcje.t6 || {};
  let wien = 18; const nowyWien = () => { const o = UI.odp(); wien = o.wieniec != null ? o.wieniec : 18; };
  let spec = null, wynik = null, licznik = opcje.seed;
  const bledy = [], typy = {}, kombinacje = [], uwagi = {};
  // teksty do przeglądu (test/teksty-szuflady.py): każdy ekran, wynik i krok raz – z pierwszą ścieżką kliknięć, w kolejności przejścia
  const teksty = [], widziane = new Set();
  // które liczby w zdaniu się zmieniają (do znaków ⟦ ⟧): wzór zdania → liczba wystąpień i wartości na każdej pozycji
  const zmienne = {};
  const liczby = t => t.replace(/\r/g, "").split("\n").flatMap(l => l.split(/(?<=[^\d\s][.!?])\s*(?=[A-ZĄĆĘŁŃÓŚŹŻℹ⚠])/)).forEach(l => {
    l = l.trim().replace(/^\d+\.\s*/, ""); const w = l.match(/\d+(?:,\d+)?/g); if (!w) return;
    const k = l.replace(/\d+(?:,\d+)?/g, "#"), z = zmienne[k] = zmienne[k] || { n: 0, w: w.map(() => []) }; z.n++;
    w.forEach((x, i) => { if (z.w[i].length < 2 && !z.w[i].includes(x)) z.w[i].push(x); });
  });
  const zbierz = (rodzaj, klucz, tresc, sciezka) => { if (opcje.teksty) liczby(tresc); const k = rodzaj + "|" + klucz.replace(/\d+/g, "#"); if (!opcje.teksty || widziane.has(k)) return; widziane.add(k); teksty.push({ rodzaj, tresc, sciezka: sciezka.slice() }); };
  const blad = (typ, opis, sciezka) => { typy[typ] = (typy[typ] || 0) + 1; if (bledy.length < 600) bledy.push({ typ, opis, sciezka: sciezka.join(" › ") }); };
  const uwaga = typ => { uwagi[typ] = (uwagi[typ] || 0) + 1; };
  const fmt = v => String(Math.round(v));
  const tekst = h => { const d = document.createElement("div"); d.innerHTML = String(h || ""); return d.textContent; };

  // ---------- teksty ----------
  // żadnych skrótów roboczych ani notatek: „do potwierdzenia”, „w przygotowaniu”, skróty katalogowe FA / NF / FAS / FST, „podpiny”, „wychodzi”
  const ZAKAZ = /do potwierdzenia|w przygotowaniu|wartość robocza|Pan(a|u)? Adam|\bwątek|TERAZ W PRACY|Placeholder|\bFAS?\b|\bNF\b|\bFST\b|podpin|górny wychodzi|\bel\. |film Blum|automatyczn\w* przyrząd|\bNL\b|[Nn]a pinach|⚠ brak|undefined|NaN|\bnull\b/;
  // 17.12: teksty bezosobowe, bez trybu rozkazującego, bez „ustaw” i „należy”
  const ROZKAZ = /(^|[^a-ząćęłńóśźż])(ustaw|należy|przygotuj|połącz|załóż|włóż|wyjmij|zdejmij|przyłóż|przykręć|dokręć|odkręć|poluzuj|przesuń|odsuń|dosuń|obróć|oprzyj|opuść|zaznacz|sprawdź|wybierz|wpisz|podaj|cofnij|zmierz|mierz|zmniejsz|zmień|nawierć|przełóż|przejdź|wsuń|skręć|połóż|podnieś|ustawisz|zaznaczysz|montujesz|możesz)(?![a-ząćęłńóśźż])/i;
  const sprawdzZakaz = (gdzie, t, sciezka) => { const r = ROZKAZ.exec(tekst(t)); if (r) blad("tekst: tryb rozkazujący albo „należy”", `${gdzie}: „${r[2]}” – ${tekst(t).slice(Math.max(0, r.index - 30), r.index + 50)}`, sciezka); const m = ZAKAZ.exec(tekst(t)); if (m) blad("tekst: zakazany skrót / notatka robocza na ekranie", `${gdzie}: „${m[0]}” – ${tekst(t).slice(Math.max(0, m.index - 40), m.index + 40)}`, sciezka); };
  // nazwy z poprzedniego przyrządu (v21 ich nie ma)
  const STARE = /\bU\d+\b|motylk|\bpin(y|ie|em|ów|ami)?\b|stopk|trzpie|element(y|u)? uzupełniając|otw(ó|o)r(em)? pomiarow|\bO\d+\b|\bO1\d\b|kątow|ramię|docisk(i|ów|ami)\b|ostry koniec|kreskę 0/i;
  const sprawdzStare = (gdzie, t, sciezka) => { const m = STARE.exec(tekst(t)); if (m) blad("tekst: nazwa z poprzedniego przyrządu", `${gdzie}: „${m[0]}”`, sciezka); };
  const tekstEkr = () => { const e = document.getElementById("ekr-pytanie"); return e ? e.innerText : ""; };
  // pełne mm: żadnych dziesiątych (poza oznaczeniami katalogowymi: Ø, wkręty 3,5 × 15, nośność)
  const KAT = /Ø\s?\d+(,\d)?(\s?×\s?\d+)?|\d+,\d+\s?×\s?\d+|\d+,\d+\s?\/\s?−\d+,\d+|\+\d+,\d\/−\d+,\d/g;
  const dzies = t => (tekst(t).replace(KAT, "").match(/\b\d+[,.]\d+\b/g) || []);

  // ---------- gałęzie ekranu ----------
  const KATEG = /^(Jakiego producenta są szuflady\?|Który system .*|Jaka to szuflada\?|Ile szuflad\?|Jaka to szafka\?|Jaka jest długość prowadnicy\?|Mocowanie|Jak ustawić przyrząd\?|Jaka jest wysokość boku szuflady\?)$/;
  const WLASNE = {          // wartości wpisywane z ręki (pola) – na zmianę z kafelkami
    "Jaka jest wysokość korpusu?": [[650], [800], [900]],
    "Jakie wymiary szafki z pochwytem?": [[720, 760], [780, 815]],
    "Jaka jest wysokość słupka?": [[1950], [2250]],
    "Ile front zachodzi na bok korpusu?": [[18]],
    "Jaka szczelina między frontem a bokiem korpusu?": [[4]],
  };
  function galezie(s) {
    if (s.tytul === "Pomiar do otworów mocowania frontu") {      // 17.12: pomiar – wartości szacowane z katalogu (wynik musi się zgadzać z dawnym), na zmianę od dołu i po kolei
      const tr = licznik % 2 && s.guziki.length > 1 ? "kolejno" : "dol";
      return [{ nazwa: `pomiar ${tr}`, f: () => { UI.odp().pomTryb = tr; s.pola.zapisz(UI.pomiarSzac()); s.dalej(); } }];
    }
    if (s.polozenie) {       // 17.12: położenie frontu −/+ – na zmianę domyślne 3 mm i skrajne wartości
      const w = [null, 0, s.polozenie.min, 5, 30][licznik % 5];
      return [{ nazwa: w == null ? "domyślnie" : `${w} mm`, f: () => { if (w != null) s.polozenie.ustaw(w); s.polozenie.wieniec([18, 18, 16, 18, 22, 19][licznik % 6]); s.dalej(); } }];
    }
    const opc = (s.guziki || []).filter(g => !g.wyl);
    const zapiszPola = () => { if (!s.pola) return true; const v = s.pola.wartosci(); if (!v || v.some(x => x == null || isNaN(x))) return false; s.pola.zapisz(v); return true; };
    if (KATEG.test(s.tytul) || !s.pola) {
      const g = opc.map(b => ({ nazwa: b.t, f: () => { b.ust(); if (s.natychmiast === false || s.pola) { if (!zapiszPola()) return; } s.dalej(); } }));
      return g;
    }
    const war = opc.map(b => ({ nazwa: b.t, kafel: true, f: () => { b.ust(); if (s.natychmiast === false && s.pola) zapiszPola(); s.dalej(); } }));
    (WLASNE[s.tytul] || []).forEach(x => war.push({ nazwa: `${x.join(" / ")} mm`, f: () => { s.pola.zapisz(x.concat((s.pola.wartosci() || []).slice(x.length))); s.dalej(); } }));
    if (s.tytul === "Jakie wysokości frontów?" && s.pola && s.pola.podpowiedz) {     // górny front wpisany z ręki – o 10 mm niższy od podpowiedzi
      war.push({ nazwa: "górny front z ręki (−10)", reczne: true, f: () => { const v = (s.pola.wartosci() || []).slice(); if (!v.length || v.some(x => !(x > 0))) return; v[v.length - 1] -= 10; s.pola.zapisz(v); UI.odp().frontyReczne = true; s.dalej(); } });
    }
    if (!war.length) war.push({ nazwa: "domyślnie", f: () => { if (zapiszPola()) s.dalej(); } });
    return [war[licznik % war.length]];
  }

  // ---------- przejście drzewa ----------
  let ostatniEkran = null, biez = null;      // biez – tytuł ekranu, z którego kliknięto wybór
  window.APLIKACJA = Object.assign({}, A0, {
    pytanie: o => { spec = o; A0.pytanie(o); },
    idzDo: k => {
      if (k === P.wynik) {
        if (biez === "Jak ustawić przyrząd?") { biez = null; spec = null; P.wynik(); wynik = { html: document.getElementById("w-tresc").innerHTML, scen: UI.scen(), typ: "prowadnica" }; return; }
        spec = null; ostatniEkran = P.metoda; P.metoda(); return;      // wszystkie możliwe sposoby ustawienia
      }
      spec = null; ostatniEkran = k; k();
    },
    pokazWynik: o => { wynik = Object.assign({ typ: "front" }, o, { html: o.html }); },
    pokazAnimacje: () => {}, resetHistorii: () => {} });
  const stanSzafki = () => JSON.stringify(window.SZAFKA.stan());
  let ziarno = opcje.seed * 7919 + 17; const los = () => { ziarno = (ziarno * 1103515245 + 12345) % 2147483648; return ziarno / 2147483648; };
  let nrSys = 0;      // podział na części: opcje.czesc = [i, k] – co k-ty system
  function dfs(sciezka, ekran) {
    if (kombinacje.length >= opcje.max) return;
    if (wynik) { const w = wynik; wynik = null; sprawdz(w, sciezka); return; }
    if (!spec) return;
    if (sciezka.length > 30) { blad("kreator: pętla – ekran wraca w kółko", sciezka.slice(-4).join(" › "), sciezka); return; }
    sprawdzZakaz(`ekran „${spec.tytul}”`, tekstEkr(), sciezka); sprawdzStare(`ekran „${spec.tytul}”`, tekstEkr(), sciezka);
    zbierz("ekran", spec.tytul + "|" + tekstEkr(), tekstEkr(), sciezka);
    dzies(tekstEkr()).forEach(x => blad("pełne mm: liczba z przecinkiem na ekranie", `„${spec.tytul}”: ${x}`, sciezka));
    // 15.12 (nadzór): kafelki układów frontów – każdy obrazek inny (render w rozmiarach układu)
    if (spec.tytul === "Jakie wysokości frontów?" && spec.guziki && spec.guziki.length > 1) {
      const im = spec.guziki.map(g => g.img || "");
      if (im.every(Boolean) && new Set(im).size !== im.length) blad("obrazek: kafelki układów frontów mają ten sam obrazek", spec.guziki.map(g => g.t).join(" / "), sciezka);
      if (!im.every(Boolean)) uwaga("kafelki układów frontów bez obrazka 3D (brak WebGL)");
    }
    licznik++;
    const odp0 = JSON.stringify(UI.odp()), sz0 = stanSzafki(), tyt = spec.tytul, n = galezie(spec).length;
    if (!n) {                                        // ekran bez dalszych wyborów (np. wynik frontu bez animacji)
      if (spec.tytul === "Jak ustawić przyrząd?" && UI.odp().szczelinaDol != null && UI.ostrzPolozenia(UI.odp().szczelinaDol)) uwaga("brak sposobu ustawienia – ostrzeżenie już na ekranie położenia frontu");
      else if (spec.tytul === "Jak ustawić przyrząd?") blad("brak możliwego sposobu ustawienia", sciezka.join(" › ").slice(-160), sciezka);
      else { kombinacje.push(sciezka.join(" › ")); uwaga(`liść bez wyniku: ${spec.tytul}`); }
      return;
    }
    const nowyEkran = () => { UI.ustaw(JSON.parse(odp0)); const s = JSON.parse(sz0); if (s) window.SZAFKA.ustaw(s); spec = null; wynik = null; ostatniEkran = ekran; ekran(); return spec; };
    for (const i of opcje.los ? [Math.floor(los() * n)] : Array.from({ length: n }, (_, j) => j)) {      // los: jedna losowa gałąź
      if (opcje.czesc && /^Który system/.test(tyt) && nrSys++ % opcje.czesc[1] !== opcje.czesc[0]) continue;
      const s = nowyEkran(); if (!s) break;
      const gs = galezie(s), g = gs[Math.min(i, gs.length - 1)];
      if (!g) { blad("audyt: ekran zmienił liczbę wyborów", s.tytul, sciezka); continue; }
      spec = null; wynik = null; ostatniEkran = null; biez = s.tytul;
      try { g.f(); } catch (e) { blad("wyjątek w kreatorze", `${s.tytul} → ${g.nazwa}: ${String(e && e.stack || e).slice(0, 220)}`, sciezka); continue; }
      dfs(sciezka.concat(`${s.tytul}: ${g.nazwa}`), ostatniEkran);
    }
  }

  // ---------- fronty (suma, szczeliny) ----------
  function sprawdzFronty(odp, sciezka) {
    nowyWien();
    const f = odp.fronty || [], n = odp.n, s = W.szczelina.mm, sd = odp.szczelinaDol != null ? odp.szczelinaDol : s, sz = odp.szafka || { typ: "klas" };
    if (f.length !== n) { blad("fronty: liczba frontów ≠ ilość szuflad", `${f.length} ≠ ${n}`, sciezka); return; }
    f.forEach((x, i) => { if (!(x > 0)) blad("fronty: front zerowy albo ujemny", `front ${i + 1}: ${x}`, sciezka); if (Math.abs(x - Math.round(x)) > 1e-9) blad("fronty: wysokość frontu nie w pełnych mm", `front ${i + 1}: ${x}`, sciezka); });
    const suma = f.reduce((a, b) => a + b, 0) + (n - 1) * s, wewn = odp.rodzaj !== "zew", d0 = (wewn ? wien : 0) + sd;
    if (sz.typ === "slup") {        // słupek: szuflady na dole, fronty jednakowe (na lewym boku nic się nie przestawia)
      if (!odp.frontyReczne && new Set(f).size > 1) blad("fronty: słupek – fronty niejednakowe", f.join(" + "), sciezka);
      if (f.reduce((a, b) => a + b + s, d0) > odp.H - 200) blad("fronty: słupek – szuflady wyżej niż korpus", f.join(" + "), sciezka);
      return;
    }
    // 15.12 (nadzór): szuflada wewnętrzna / za drzwiami – front między wieńcami: światło = korpus − 2 × wieniec
    const cel = wewn ? odp.H - 2 * wien - sd - s : sz.typ === "poch" ? sz.razem : odp.H - sd - s;     // klasyczna / wyższa: od spodu sd, u góry 3; z pochwytem: fronty razem (ze szczelinami między)
    if (!odp.frontyReczne && Math.abs(suma - cel) > 0.01) blad("fronty: suma frontów ze szczelinami ≠ wymiar", `${f.join(" + ")} + szczeliny = ${suma}, wymiar ${cel} (${sz.typ}, H ${odp.H}, od dołu ${sd})`, sciezka);
    const g = f[n - 1];
    if (n > 1 && g < 80) blad("fronty: górny front za mały", `${g} mm`, sciezka);
    if (n > 1 && g > Math.max(...f.slice(0, -1)) + 200) uwaga("górny front dużo wyższy od dolnych");
  }

  // ---------- sprawdzanie jednej kombinacji ----------
  function sprawdz(w, sciezka) {
    if (window.WYNIK_FILM) window.WYNIK_FILM(w).forEach(e => blad(`rysunek wyniku ≠ film: ${e.typ}`, e.opis, sciezka));
    const odp = UI.odp();
    if (w.losowy) losowych++; else kombinacje.push(sciezka.join(" › "));
    nowyWien(); sprawdzZakaz("wynik", w.html, sciezka); sprawdzStare("wynik", w.typ === "front" ? w.html.replace(/bolec U1[24]\b/g, "") : w.html, sciezka);
    { const d = document.createElement("div"); d.innerHTML = String(w.html).replace(/<(br|\/p|\/div|\/li|\/h\d|\/summary|\/a)\b[^>]*>/gi, m => m + "\n"); d.querySelectorAll("svg").forEach(x => x.remove()); const t = d.textContent.split("\n").map(x => x.trim()).filter(Boolean).join("\n"); zbierz("wynik", t, t, sciezka); }
    (w.scenariusze && w.scenariusze.length ? w.scenariusze.map(x => x.sc) : w.scen ? [w.scen] : []).forEach(sc => { const t = sc.kroki.map((k, i) => `${i + 1}. ${tekst(k.tekst)}`).join("\n"); zbierz("kroki", t, t, sciezka); });
    dzies(w.html).forEach(x => blad("pełne mm: liczba z przecinkiem w wyniku", x, sciezka));
    if (!w.losowy) sprawdzFronty(odp, sciezka);
    if (w.typ === "front") { sprawdzFront(w, odp, sciezka); return; }
    const scen = w.scen;
    if (!scen) { blad("wynik bez scenariusza", "", sciezka); return; }
    scen.kroki.forEach((k, i) => { sprawdzZakaz(`krok ${i + 1}`, k.tekst, sciezka); sprawdzStare(`krok ${i + 1}`, k.tekst, sciezka); dzies(k.tekst).forEach(x => blad("pełne mm: liczba z przecinkiem w kroku animacji", `krok ${i + 1}: ${x}`, sciezka)); });
    const wy = scen.wynik, H = odp.H, cof = odp.rodzaj !== "zew" ? (odp.cofniecie || 0) : 0;
    E.zaladuj(scen); const a = E.audyt();
    // oczekiwane punkty liczone niezależnie od aplikacji: wysokości z odpowiedzi, otwory z tabeli T6
    const wzor = T6[`${odp.prod}|${odp.sys}|${odp.nl}`]; if (!wzor) { blad("prowadnica: pozycji nie ma w tabeli T6", `${odp.prod}|${odp.sys}|${odp.nl}`, sciezka); return; }
    pozycje.add(`${odp.prod}|${odp.sys}|${odp.nl}`);
    const NADW = { metabox320: 54, novaproscala: 52 }[odp.sys] || 42, szm = k => odp.szczeliny && odp.szczeliny[k] != null ? odp.szczeliny[k] : W.szczelina.mm;
    const osie = []; { let h = wien + NADW; odp.fronty.forEach((f, k) => { osie.push(h); h += f + szm(k); }); }
    wy.szuflady.forEach((d, k) => { if (Math.abs(d.h - osie[k]) > 0.01) blad("wynik: wysokość otworów ≠ liczona od dołu", `szuflada ${k + 1}: ${d.h} / ${osie[k]}`, sciezka); });
    if (!w.losowy) { const wh = [...tekst(w.html).matchAll(/tworzy? (\d+) mm od spodu szafki|twory (\d+) mm od spodu szafki/g)].map(m => +(m[1] || m[2])); if (wh.join() !== osie.join()) blad("wynik: karty szuflad nie idą od dołu albo zła wysokość", `${wh.join()} / ${osie.join()}`, sciezka); }
    const glab = wzor.d.map(x => x + cof), ocz = [];
    if (scen.dwa.map(x => x.d).join() !== wzor.d.join()) blad("prowadnica: inne otwory niż w tabeli T6", `${scen.dwa.map(x => x.d)} / ${wzor.d}`, sciezka);
    [1, 2].forEach(b => osie.forEach(h => glab.forEach(d => ocz.push({ b, h, d }))));
    const pkt = [].concat(...a.kroki.map(k => k.punch)), naL = !scen.bezListwy;
    if (naL && !cof) { const p = new Set(pkt.map(x => `${x.nak[0]}/${Math.round(x.d) - x.nak[0]}`)), t = new Set(wzor.n.map(x => x.join("/"))); if ([...p].sort().join() !== [...t].sort().join()) blad("prowadnica: otwór nakładki albo nastawa inna niż w T6", `${[...p]} / ${[...t]}`, sciezka); }
    const miarka = scen.kroki.filter(k => /miarką/.test(k.tekst)).map(k => k.tekst).join(" ");
    ocz.forEach(o => {
      if (pkt.some(p => p.bok === o.b && Math.abs(p.h - o.h) <= TOL && Math.abs(p.d - o.d) <= TOL)) return;
      if (new RegExp(`\\b${fmt(o.d)}\\b[^.]*miarką|miarką[^.]*\\b${fmt(o.d)}\\b`).test(miarka)) { uwaga("otwór poza zasięgiem – zaznaczany miarką"); return; }
      blad("bok: brak punktu otworu prowadnicy z wyniku", `bok ${o.b}: oś ${fmt(o.h)}, ${fmt(o.d)} mm od przodu; punkty: ${pkt.filter(p => p.bok === o.b).map(p => fmt(p.h) + "/" + fmt(p.d)).join(" ")}`, sciezka);
    });
    pkt.forEach(p => { if (!ocz.some(o => o.b === p.bok && Math.abs(p.h - o.h) <= TOL && Math.abs(p.d - o.d) <= TOL)) blad("bok: punkt poza otworami z wyniku", `bok ${p.bok}: ${fmt(p.h)} / ${fmt(p.d)} (${p.kod || ""}); osie ${osie.map(fmt).join(",")}, otwory ${glab.map(fmt).join(",")}`, sciezka); });
    // ten sam punkt dwa razy (na tym samym boku) – punktowanie podwójne
    const kl = pkt.map(p => `${p.bok}|${fmt(p.h)}|${fmt(p.d)}`); if (new Set(kl).size !== kl.length) blad("bok: ten sam otwór punktowany dwa razy", kl.filter((x, i) => kl.indexOf(x) !== i).join(" "), sciezka);
    // pierwszy otwór 37 mm (+ cofnięcie)
    if (!glab.some(d => Math.abs(d - (37 + cof)) < 0.01)) blad("prowadnica: brak otworu 37 mm od przodu", glab.join(","), sciezka);
    // oś szuflady w obrębie jej frontu (zewnętrzne), oś nie nad wieńcem górnym
    if (odp.fronty && !w.losowy && !w.html.includes("nie wypada w jej froncie")) {
      let d = (odp.rodzaj === "zew" ? 0 : wien) + (odp.szczelinaDol != null ? odp.szczelinaDol : W.szczelina.mm);
      odp.fronty.forEach((f, k) => { const h = osie[k]; if (h != null && (h < d || h > d + f)) blad("prowadnica: oś szuflady poza jej frontem", `szuflada ${k + 1}: oś ${fmt(h)}, front ${fmt(d)}–${fmt(d + f)}`, sciezka); d += f + szm(k); });
    }
    osie.forEach((h, k) => { if (h < wien + 10 || h > H - wien - 10) blad("prowadnica: oś w wieńcu albo poza korpusem", `szuflada ${k + 1}: ${fmt(h)} (H ${H})`, sciezka); });
    // kroki: 3D zgodne z tekstem
    a.kroki.forEach((k, i) => {
      const t = k.tekst, gdzie = `krok ${i + 1}`;
      if (/[Pp]unktakiem zaznaczyć/.test(t) !== k.punch.length > 0) blad("krok: tekst „Punktuje się” ≠ punkty w 3D", `${gdzie}: ${t.slice(0, 80)} (punkty: ${k.punch.length})`, sciezka);
      k.punch.forEach(p => {
        if (!k.naBoku || p.bok !== k.listwa.bok) blad("krok: punktowanie bez przyrządu przyłożonego do boku", gdzie, sciezka);
        if (p.h < -TOL || p.h > H + TOL || p.d < -TOL || p.d > a.Dg + TOL) blad("bok: punkt poza bokiem (w powietrzu)", `${gdzie}: ${fmt(p.h)}/${fmt(p.d)}`, sciezka);
      });
      { const b = k.naBoku && (/(?:Prawy bok:|do prawego boku|prawy bok\))/.test(t) ? 1 : /(?:Lewy bok:|do lewego boku|lewy bok\))/.test(t) ? 2 : 0); if (b && b !== k.listwa.bok) blad("krok: prawy / lewy bok w tekście ≠ 3D", `${gdzie}: ${t.slice(0, 60)}`, sciezka); }
      const m = /na (\d+)(?: i (\d+))? mm od przedniej/.exec(t);
      if (m && k.punch.length) { const l = [m[1], m[2]].filter(Boolean).map(Number); if (l.some(x => !k.punch.some(p => fmt(p.d) === fmt(x)))) blad("krok: wymiar w tekście ≠ punkty w 3D", `${gdzie}: ${l.join(", ")} / ${[...new Set(k.punch.map(p => fmt(p.d)))].join(", ")}`, sciezka); }
      sprawdzUchwyty(k, a.kroki[i - 1], { gdzie, naL, H, osie, odp }, sciezka);
    });
  }

  // ---------- uchwyty, nakładki i rzędy w jednym kroku (v21) ----------
  const pozycje = new Set(), RZ = { górn: 16, środkow: 0, doln: -16 };
  function sprawdzUchwyty(k, pop, { gdzie, naL, H, osie, odp }, sciezka) {
    const t = k.tekst, bl = (typ, opis) => blad(typ, `${gdzie}: ${opis}`, sciezka), P = k.plyty, L = k.listwa, b = L.bok, eq = (x, y) => Math.abs(x - y) <= 0.01;
    uchwytow += P.length;
    // położenia: pełne mm, na listwie 26…660, odstęp osi co najmniej 52, przy boku między wieńcami
    P.forEach(p => { if (!eq(p.s, Math.round(p.s)) || !eq(p.setv, Math.round(p.setv))) bl("uchwyt: położenie nie w pełnych mm", `${p.s} / ${p.setv}`);
      if (naL && (p.s < 26 || p.s > 660)) bl("uchwyt: poza listwą", p.s); if (p.setv < 0 || p.setv > 188) bl("nakładka: nastawa poza zakresem 0–188", p.setv);
      if (k.naBoku && (p.lo < wien - TOL || p.hi > H - wien + TOL)) bl("bok: nakładka wchodzi w wieniec", `uchwyt ${p.j + 1}: ${fmt(p.lo)}–${fmt(p.hi)} (wieńce ${wien} / ${H - wien})`); });
    P.slice().sort((x, y) => x.s - y.s).forEach((p, i, l) => { if (i && p.s - l[i - 1].s < 52) bl("uchwyty zachodzą na siebie", `${l[i - 1].s} i ${p.s}`); });
    // uchwyt i nakładka nie zmieniają położenia bez polecenia w tekście; na listwie nie przeskakują przez siebie
    if (naL && pop) { const ruch = P.filter(p => { const q = pop.plyty.find(x => x.j === p.j); return !q || !eq(q.s, p.s); });
      if (ruch.length > 1) bl("krok: naraz przesuwa się kilka uchwytów", ruch.map(p => p.s).join());
      ruch.forEach(p => { const q = pop.plyty.find(x => x.j === p.j), m = /przesunąć (?:z (\d+) )?na (\d+): wierzchołek rombu ma wskazywać (\d+)|wskazywał (\d+)/.exec(t);
        if (m ? !eq(+(m[3] || m[4]), p.s) || (m[3] && m[2] !== m[3]) || (m[1] && (!q || !eq(+m[1], q.s))) : !/odsunąć, żeby nie przeszkadzał|Uchwyt, który nie pracuje, nasunąć/.test(t)) bl("krok: ruch uchwytu ≠ tekst", `${q ? q.s : "–"} → ${p.s}: ${t.slice(0, 90)}`);
        const lx = /podziałce listwy 1([LP])/.exec(t); if (lx && (lx[1] === "L") !== p.s < 325) bl("krok: zła listwa przy odczycie", `${p.s}: 1${lx[1]}`);
        if (q) pop.plyty.forEach(r => { if (r.j !== p.j && (r.s - q.s) * (r.s - p.s) < 0) bl("krok: uchwyt przeskakuje przez drugi", `${q.s} → ${p.s} nad ${r.s}`); }); });
      if (pop.plyty.length > P.length && !/zsunąć z listwy/.test(t)) bl("krok: uchwyt znika bez tekstu", t.slice(0, 80));
      const mN = P.some(p => { const q = pop.plyty.find(x => x.j === p.j); return q && !eq(q.setv, p.setv); }); if (mN && !/akładk[^.]* przesunąć na \d+/.test(t)) bl("krok: nakładka przesuwa się bez tekstu", t.slice(0, 80)); }
    { const m = /akładk[^.]* przesunąć na (\d+) na podziałce (L[12])/.exec(t); if (m) { nastaw++; if (P.some(p => !eq(p.setv, +m[1]))) bl("krok: nastawa nakładki w tekście ≠ 3D", `${m[1]} / ${P.map(p => p.setv)}`); if ((m[2] === "L1") !== naL) bl("krok: zła podziałka nakładki", m[2]); } }
    if (k.odczyt) { const p = P.find(x => x.j === k.odczyt.plk); if (!p || fmt(p.s) !== String(k.odczyt.s)) bl("krok: odczyt ≠ położenie uchwytu w 3D", `${k.odczyt.s} / ${p ? fmt(p.s) : "brak"}`); }
    // oparcie
    const poz = k.naBoku && !(pop && pop.naBoku);
    if (/oprzeć na wieńcu dolnym|leży na wieńcu dolnym/.test(t) && !eq(Math.min(...P.map(p => p.lo)), wien)) bl("krok: nakładka nie leży na wieńcu dolnym", fmt(Math.min(...P.map(p => p.lo))));
    if (/wyrównać ze spodem boku/.test(t) && !eq(k.spod, 0)) bl("krok: listwa nie jest równo ze spodem", fmt(k.spod));
    if (/wyrównać z górną krawędzią boku/.test(t) && !eq(k.gora, H)) bl("krok: listwa nie jest równo z górą boku", fmt(k.gora));
    { const m = /koniec listwy 1([LP]) wyrównać (ze spodem|z górną)/.exec(t); if (m && ((b === 1) === (m[1] === "L")) !== (m[2] === "ze spodem")) bl("krok: zły koniec listwy w tekście", m[0]); }
    if (naL && poz) { const pod = Math.round(-k.spod), m = /[Ll]istwa wystaje (\d+) mm pod spód/.exec(t), n = /Koniec listwy jest (\d+) mm nad spodem/.exec(t);
      if ((m ? +m[1] : 0) !== Math.max(0, pod)) bl("krok: „listwa wystaje pod spód” ≠ 3D", `${m ? m[1] : "brak"} / ${pod}`); if (pod > 0) wystaje++;
      if (/oprzeć na wieńcu/.test(t) && (n ? +n[1] : 0) !== Math.max(0, -pod)) bl("krok: „koniec listwy nad spodem” ≠ 3D", `${n ? n[1] : "brak"} / ${-pod}`); }
    if (!naL && poz && !/oprzeć na wieńcu/.test(t)) { const kr = k.kreski.filter(x => x.bok === b).pop(), m = /na kreskę (\d+) mm/.exec(t); if (!kr || !m || !eq(kr.h, +m[1]) || !eq(P[0].os, kr.h)) bl("krok: romb nie jest na kresce", `${kr && kr.h} / ${m && m[1]} / ${P[0].os}`); }
    { const m = /ołówkiem kreskę (\d+) mm od spodu/.exec(t); if (m && !k.kreski.some(x => x.bok === b && eq(x.h, +m[1]))) bl("krok: kreska w tekście ≠ 3D", m[1]); }
    { const m = /Otwory szuflady(?: (\d))? wypadają (\d+) mm/.exec(t); if (m && +m[2] !== osie[(+m[1] || 1) - 1]) bl("krok: wysokość otworów w tekście ≠ wynik", m[0]); }
    // punkty: otwór nakładki i rząd policzone z położenia uchwytu
    if (!k.punch.length) return;
    const jakie = {};
    k.punch.forEach(q => { const p = P.find(x => x.j === q.plk), o = q.nak && (b === 1 ? -q.nak[1] : q.nak[1]); punktow++;
      if (!p || !q.nak) { bl("punkt: bez uchwytu albo bez otworu nakładki", q.kod); return; }
      if (Math.abs(p.os + o - q.h) > TOL || Math.abs(p.setv + q.nak[0] - q.d) > TOL || p.baza !== (naL ? 66 : 54)) bl("punkt: nie w otworze nakładki", `${q.nak} przy ${p.os}/${p.setv}: ${fmt(q.h)}/${fmt(q.d)}`);
      if (!V.wolny(q.nak[0], q.nak[1], { s: 0, setv: p.setv, baza: p.baza })) bl("punkt: otwór zasłonięty płaskownikiem", `${q.nak} przy nakładce na ${p.setv}`);
      const sz = osie.findIndex(h => eq(h, q.h)) + 1; (jakie[sz] = jakie[sz] || new Set()).add(o); });
    if (k.rzedy.length !== Object.keys(jakie).length || k.rzedy.some(r => !osie.some(h => eq(h, r.h)))) bl("krok: podświetlony rząd ≠ punkty", k.rzedy.map(r => r.h).join());
    const ws = [...t.matchAll(/zuflada (\d) – (górn|środkow|doln)y rząd/g)], je = /w (górn|środkow|doln)ym rzędzie/.exec(t);
    if (ws.length ? ws.length !== Object.keys(jakie).length || ws.some(m => !jakie[m[1]] || jakie[m[1]].size !== 1 || !jakie[m[1]].has(RZ[m[2]])) : !je || Object.values(jakie).some(x => x.size !== 1 || !x.has(RZ[je[1]]))) bl("krok: rząd w tekście ≠ punkty", t.slice(0, 160));
    if (ws.some((m, i) => i && +m[1] <= +ws[i - 1][1])) bl("krok: szuflady nie od dołu", t.slice(0, 120));
    { const m = /otw(?:ór|ory) (\d+)(?: i (\d+))?/.exec(t), n = new Set(k.punch.map(q => q.nak[0])); if (!m || [m[1], m[2]].filter(Boolean).some(x => !n.has(+x)) || n.size !== (m[2] ? 2 : 1)) bl("krok: numer otworu w tekście ≠ punkty", t.slice(0, 90)); }
    { const m = /[Ww]ypada(?:ją)? (\d+)(?: i (\d+))? mm od przedniej/.exec(t), n = new Set(k.punch.map(q => fmt(q.d))); if (m ? [m[1], m[2]].filter(Boolean).some(x => !n.has(x)) : k.punch.some(q => fmt(q.d) !== String(q.nak[0]))) bl("krok: odległość od przodu w tekście ≠ punkty", t.slice(0, 160)); }
  }
  // losowe układy frontów (także ciasne, których nie ma na kafelkach): tylko obliczenie, kroki i 3D
  function losowe(ile) {
    const poz = Object.keys(T6);
    for (let i = 0; i < ile; i++) {
      const [prod, sys, nl] = poz[Math.floor(los() * poz.length)].split("|"), n = 1 + Math.floor(los() * 4), rodzaj = los() < 0.7 ? "zew" : "wew", fr = Array.from({ length: n }, () => 45 + Math.floor(los() * (los() < 0.5 ? 60 : 300)));
      const suma = fr.reduce((a, b) => a + b + 3, 0), H = Math.max(300, suma + Math.floor(los() * (los() < 0.5 ? 60 : 500))), wieniec = [16, 18, 18, 22, 25][Math.floor(los() * 5)], cofniecie = [5, 8, 12, 15, 18][Math.floor(los() * 5)];
      const o = { prod, sys, nl, n, rodzaj, H, fronty: fr, wieniec, szczelina: 3, szczelinaDol: 3, cofniecie: rodzaj === "zew" ? 0 : cofniecie }; UI.ustaw(o);
      const sc = [["na listwie", window.KREATOR_SZUFLAD], ["bez listwy", window.KREATOR_PLASKOWNIK]].map(([t, k]) => { try { return [t, k.scenariusz(DANE, o)]; } catch (e) { blad("wyjątek w obliczeniu", String(e && e.stack || e).slice(0, 200), [JSON.stringify(o)]); return null; } });
      sc.forEach(x => { if (x && !x[1].wynik.ostrz.length) sprawdz({ typ: "prowadnica", html: "", scen: x[1], losowy: 1 }, [`losowy, ${x[0]}: ${JSON.stringify(o)}`]); });
      // gdy listwa odmawia, a bez listwy się da – powód musi być prawdziwy: za ciasno (odstęp 52, dwa rzędy to najwyżej 32 mm zysku) albo szuflada wyżej niż listwa
      if (sc[0] && sc[1] && sc[0][1].wynik.ostrz.length && !sc[1][1].wynik.ostrz.length) { odmow++; const h = sc[1][1].wynik.szuflady.map(d => d.h); if (!h.some((x, k) => k && x - h[k - 1] < 84) && h[n - 1] <= 644 && h[n - 1] + 26 <= H - wieniec && h[n - 1] >= 0 && !(cofniecie >= 8 && cofniecie <= 15 && rodzaj !== "zew")) blad("listwa: odmowa bez powodu", sc[0][1].wynik.ostrz[0], [JSON.stringify(o)]); }
    }
  }
  let losowych = 0, odmow = 0, uchwytow = 0, punktow = 0, nastaw = 0, wystaje = 0;

  // ---------- front szuflady (instrukcja na silniku frontów) ----------
  function sprawdzFront(w, odp, sciezka) {
    if (!w.scen) {        // bez instrukcji tylko z podanego powodu (widocznego na ekranie)
      const t = tekst(w.html);
      if (/podaje instrukcja producenta/.test(t)) uwaga("front bez animacji: brak wymiarów w katalogu");
      else if (/Wysokość otworów zależy od położenia frontu/.test(t)) uwaga("front bez animacji: otwory według położenia frontu");
      else if (/górny otwór wypada|dolny otwór wypada/.test(t)) uwaga("front bez animacji: front za niski na bok szuflady");
      else if (/zaznaczyć na froncie kreską ołówkiem/.test(t)) uwaga("front bez animacji: przyrząd bez ustawienia – miarka");
      else blad("front: brak instrukcji bez podanego powodu", t.slice(0, 160), sciezka);
      return;
    }
    // oczekiwane otwory liczone niezależnie: pomiar − dół frontu + rozstaw z danych; od boku – wymiar z danych i nałożenie
    const sc = w.scenariusze && w.scenariusze.length ? w.scenariusze.map(x => x.sc) : [w.scen], q = oczFront(odp);
    if (sc.length !== q.length) blad("front: liczba instrukcji ≠ liczba różnych frontów", `${sc.length} / ${q.length}`, sciezka);
    q.forEach((o, i) => { if (sc[i]) sprawdzFrontScen(sc[i], o, sciezka); });
    // ekran wyniku: nastawy, rzędy i otwory przy każdym froncie; rysunek z listwą, bolcem i rzędami
    const t = tekst(w.html); [/rzędzie \+16, po prawej w rzędzie −16/, /bolec U12 przy lewej krawędzi, rząd \+16/, /bolec U14 przy prawej krawędzi, rząd −16/, /listwa/].forEach(r => { if (!r.test(t)) blad("front: na ekranie wyniku brakuje rzędu albo rysunku", String(r), sciezka); });
    q.forEach(o => { const m = new RegExp(`Otwory od dolnej krawędzi frontu: ${o.hs.map(h => h + " mm").join(" · ")}, ${o.c} mm od bocznych krawędzi\\.Uchwyty na podziałce listwy: (\\d+) \\(lewy\\) i (\\d+) \\(prawy\\)\\.([^]*?)Po lewej`).exec(t.replace(/\u00a0/g, " "));
      if (!m) { blad("front: na ekranie wyniku brak nastaw frontu", o.hs.join(), sciezka); return; }
      if (+m[1] !== o.c + 26 || +m[2] !== 660 - o.c) blad("front: zły odczyt uchwytu na ekranie wyniku", `${m[1]} / ${m[2]} przy ${o.c} mm`, sciezka);
      const z = []; [...m[3].matchAll(/akładki na (\d+) na podziałce L1: otw(?:ór|ory) ([\d, i]+) \(([\d, i]+) mm/g)].forEach(x => { const n = x[2].match(/\d+/g).map(Number), h = x[3].match(/\d+/g).map(Number); n.forEach((p, i) => { if (+x[1] + p !== h[i]) blad("front: nastawa + otwór ≠ wysokość na ekranie wyniku", x[0], sciezka); z.push(h[i]); }); });
      if (z.sort((x, y) => x - y).join() !== o.hs.filter(siega).join()) blad("front: na ekranie wyniku inne otwory niż w pomiarze", `${z} / ${o.hs}`, sciezka); });
  }
  const danFront = o => { const d0 = MOC[o.sys], d = d0 && d0.jak ? MOC[d0.jak] : d0, w = d.warianty[o.war || 0]; return { r: w.rozstaw, b: w.bokMm != null ? w.bokMm : d.bokMm }; };
  const siega = h => V.NR.some(p => h - p >= 0 && h - p <= 188);
  function oczFront(odp) {
    const { r, b } = danFront(odp), s0 = W.szczelina.mm, gap = k => odp.szczeliny && odp.szczeliny[k] != null ? odp.szczeliny[k] : odp.szczMiedzy != null ? odp.szczMiedzy : s0, z = odp.rodzaj === "zew";
    const c = Math.round(z ? b + (odp.nal != null ? odp.nal : 16) : b - (odp.nal != null ? odp.nal : 2)), l = []; let d = (z ? 0 : wien) + (odp.szczelinaDol != null ? odp.szczelinaDol : s0);
    odp.fronty.forEach((hf, k) => { let h = odp.pomTryb === "kolejno" && k ? odp.pomiar[k] - gap(k - 1) : odp.pomiar[k] - d; const hs = [Math.round(h)]; r.forEach(x => { h += x; hs.push(Math.round(h)); }); d += hf + gap(k);
      if (hs[0] >= 10 && hs[hs.length - 1] <= hf - 10 && !l.some(x => x.hf === hf && x.hs.join() === hs.join())) l.push({ hf, hs, c }); });
    return l;
  }
  // najmniejsza liczba nastaw nakładki, przelicznik niezależny od aplikacji
  const minNastaw = hs => { const m = []; for (let v = 0; v <= 188; v++) { const s = hs.reduce((a, h, i) => a + (V.NR.includes(h - v) ? 1 << i : 0), 0); if (s && !m.includes(s)) m.push(s); }
    const cel = (1 << hs.length) - 1; let akt = new Set([0]); for (let n = 0; n <= hs.length; n++) { if (akt.has(cel)) return n; const d = new Set(); akt.forEach(a => m.forEach(s => d.add(a | s))); akt = d; } return 99; };
  // bryły części w układzie przyrządu (x wzdłuż listwy, y w górę frontu, z od lica frontu): czy nic nie wchodzi we front ani w bolec
  const bryly = g => { g.updateMatrixWorld(true); const l = []; g.traverse(m => { if (m.isMesh && m.visible) { const b = new THREE.Box3().setFromObject(m); if (Math.min(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) > 0.3) l.push([b.min.x, b.max.x, b.min.y, b.max.y, b.min.z, b.max.z]); } }); return l; };
  const LISTWA_B = (() => { const g = new THREE.Group(), p = V.listwa("P"); p.position.x = V.OD.P; g.add(V.listwa("L")); g.add(p); return bryly(g); })();
  const zestawy = {}, zestawB = v => zestawy[v] || (zestawy[v] = (() => { const z = V.zestaw(); z.ustaw({ setv: v }); return bryly(z.g); })());
  const zderz = (a, b) => a[0] < b[1] - 0.05 && b[0] < a[1] - 0.05 && a[2] < b[3] - 0.05 && b[2] < a[3] - 0.05 && a[4] < b[5] - 0.05 && b[4] < a[5] - 0.05;
  const roznice = (o, n) => Object.keys(n).filter(k => o[k] !== n[k]);
  function sprawdzFrontScen(scen, o, sciezka) {
    scen.kroki.forEach((k, i) => { sprawdzZakaz(`krok ${i + 1}`, k.tekst, sciezka); sprawdzStare(`krok ${i + 1}`, k.tekst.replace(/gniazd(o|a) U1[24]\b/g, ""), sciezka); dzies(k.tekst).forEach(x => blad("pełne mm: liczba z przecinkiem w kroku animacji", `krok ${i + 1}: ${x}`, sciezka)); });
    const { hf, hs, c } = o, B = scen.front.W, eq = (x, y) => Math.abs(x - y) <= 0.01, lista = s => (s.match(/\d+/g) || []).map(Number);
    FS.zaladuj(scen); const a = FS.audyt(); frontow++;
    if (a.H !== hf) blad("front: zła wysokość frontu w 3D", `${a.H} / ${hf}`, sciezka);
    const ocz = [].concat(...hs.map(h => [{ h, v: c }, { h, v: B - c }])), pkt = [].concat(...a.kroki.map(k => k.punch.map(p => ({ h: hf - p.u, v: p.v })))), bl2 = (p, q) => Math.abs(p.h - q.h) <= TOL && Math.abs(p.v - q.v) <= TOL;
    ocz.forEach(q => { const n = pkt.filter(p => bl2(p, q)).length; if (n !== 1) blad(n ? "front: ten sam otwór punktowany dwa razy" : "front: brak punktu otworu", `${q.h} od dołu, ${q.v} od lewej; punkty ${pkt.map(p => fmt(p.h) + "/" + fmt(p.v)).join(" ")}`, sciezka); });
    pkt.forEach(p => { if (!ocz.some(q => bl2(p, q))) blad("front: punkt poza otworami", `${fmt(p.h)} od dołu, ${fmt(p.v)} od lewej`, sciezka); });
    const wZas = hs.filter(siega), nast = a.kroki.filter(k => k.nak.length).length, mini = minNastaw(wZas) * 2; if (nast !== mini) blad("front: więcej przyłożeń nakładki, niż trzeba", `${nast} / ${mini} dla ${hs}`, sciezka);
    if (wZas.length < hs.length) zMiarka++; else if (mini === 2) jednym++; else zPrzesun++;
    a.kroki.forEach((k, i) => {
      const t = k.tekst, bl = (typ, x) => blad(typ, `krok ${i + 1}: ${x}`, sciezka), pop = a.kroki[i - 1], st = k.kat;
      if (/[Pp]unktakiem zaznaczyć/.test(t) !== k.punch.length > 0) bl("front: tekst „punktakiem zaznaczyć” ≠ punkty w 3D", t.slice(0, 60));
      if (st.tryb !== "spod" || st.dol) bl("front: przyrząd obrócony albo nie przy dolnej krawędzi", st.tryb);
      const lewy = k.plyty.find(p => p.nazwa === "plk"), prawy = k.plyty.find(p => p.nazwa === "plk2"), X = [lewy && lewy.x, k.plk3 && k.plk3.x, prawy && prawy.x].filter(x => x != null);
      X.forEach((x, n) => { if (x < 26 || x > 660 || !eq(x, Math.round(x))) bl("front: uchwyt poza listwą albo nie w pełnych mm", x); if (n && x - X[n - 1] < 52) bl("front: uchwyty zachodzą na siebie", `${X[n - 1]} i ${x}`); });
      k.plyty.forEach(p => { if (!eq(p.setv, Math.round(p.setv)) || p.setv < 0 || p.setv > 188) bl("front: nastawa nakładki poza zakresem", p.setv); });
      // ruch uchwytu, nakładki i bolca tylko z polecenia w tekście
      if (pop) { const q = n => pop.plyty.find(p => p.nazwa === n);
        [lewy, prawy].forEach(p => { if (!p) return; const s = q(p.nazwa), m = /wskazywał (\d+) na podziałce listwy 1([LP])/.exec(t);
          if (!s ? !m || +m[1] !== p.x || (m[2] === "L") !== p.x < 325 || !(p === lewy ? /do lewej krawędzi/ : /do prawej krawędzi/).test(t) : !eq(s.x, p.x)) bl("front: odczyt w tekście ≠ uchwyt w 3D", `${p.x}: ${t.slice(0, 120)}`);
          if (s && !eq(s.setv, p.setv)) { const n = /akładk[^.]* przesunąć (?:z (\d+) )?na (\d+) na podziałce L1/.exec(t); nastaw++; if (!n || +n[2] !== p.setv || (n[1] && +n[1] !== s.setv) || (n[1] && !(p === lewy ? /przy lewej/ : /przy prawej/).test(t))) bl("front: nastawa w tekście ≠ 3D", `${s.setv} → ${p.setv}: ${t.slice(0, 90)}`); } });
        if (/akładk[^.]* przesunąć/.test(t) && ![lewy, prawy].some(p => p && q(p.nazwa) && !eq(q(p.nazwa).setv, p.setv))) bl("front: nakładka w tekście przesuwana, w 3D stoi", t.slice(0, 80)); }
      const oS = states(i), oP = i ? states(i - 1) : { a: 0, b: 0 }; if (oS.a !== oP.a || oS.b !== oP.b) { const w = /gniazd[oa] (U1[24]) na końcu listwy (1[LP])/g, l = [...t.matchAll(w)].map(x => x[1] + x[2]).join(), cel = /^Przyrząd zdjąć/.test(t) ? "" : oS.a ? "U121L" : "U121L,U141P"; if (l !== cel) bl("front: bolec w tekście ≠ 3D", `${l} / ${cel}`); }
      if (oS.a && oS.b) bl("front: dwa bolce naraz", "");
      if (k.ub.length) bl("front: bolec z łbem w listwie", k.ub.map(b => b.id).join());
      if (!st.on) { if (k.nak.length) bl("front: punktowanie bez przyłożonego przyrządu", ""); return; }
      // oparcie: krawędź listwy przy dolnej krawędzi frontu, bolec przy bocznej, 10 mm od końca listwy
      const L = oS.a === 1, bo = k.bolce[0]; if (k.bolce.length !== 1) { bl("front: przyłożenie bez bolca", k.bolce.length); return; }
      if (!eq(bo.v, L ? -3 : B + 3) || bo.id !== (L ? "U12" : "U14")) bl("front: bolec nie dotyka bocznej krawędzi", `${bo.id} ${bo.v}`);
      const x0 = L ? 10 : 676 - B, plyta = [x0, x0 + B, 0, hf, -18, 0], bolB = L ? [4, 10, -11, 10, -7, -1] : [676, 682, -11, 10, -7, -1];
      k.plyty.forEach(p => { if (!eq(p.romb.u, hf) || !eq(p.romb.v, p.x - x0)) bl("front: listwa nie leży wzdłuż dolnej krawędzi", `${p.romb.u} / ${p.romb.v}`); });
      LISTWA_B.forEach(b => { if (zderz(b, plyta)) bl("front: listwa wchodzi we front", b.map(fmt).join()); });
      if (zderz(bolB, plyta)) bl("front: bolec wchodzi we front", "");
      k.plyty.map(p => [p.x, p.setv]).concat(k.plk3 ? [[k.plk3.x, scen.kroki.reduce((v, z) => z.stan && z.stan.plk3 && z.stan.plk3.setv != null ? z.stan.plk3.setv : v, 0)]] : []).forEach(([x, v]) => zestawB(v).forEach(b => { const d = [b[0] + x, b[1] + x, b[2], b[3], b[4], b[5]]; kolizji++;
        if (zderz(d, plyta)) bl("front: uchwyt albo nakładka wchodzi we front", `${x}/${v}: ${d.map(fmt)}`); if (zderz(d, bolB)) bl("front: uchwyt albo nakładka zahacza o bolec", `${x}/${v}: ${d.map(fmt)}`); }));
      if (/^Listwę położyć/.test(t)) { if (!(L ? /lewą krawędź/ : /prawą krawędź/).test(t)) bl("front: zła krawędź przy bolcu w tekście", t.slice(-60)); }
      if (!k.nak.length) return;
      // punkty: otwór i rząd z nastaw, liczone od nowa
      const pl = L ? lewy : prawy; k.punch.forEach((p, n) => { const z = k.nak[n]; punktow++;
        if (!pl || z.plk !== pl.nazwa) { bl("front: punktuje zły uchwyt", z.plk); return; }
        if (Math.abs(pl.setv + z.nak[0] - (hf - p.u)) > TOL || Math.abs(pl.x - z.nak[1] - x0 - p.v) > TOL) bl("front: punkt nie w otworze nakładki", `${z.nak} ${fmt(hf - p.u)}/${fmt(p.v)}`);
        if (!V.wolny(z.nak[0], z.nak[1], { s: 0, setv: pl.setv, baza: pl.baza })) bl("front: otwór zasłonięty płaskownikiem", z.nak.join()); });
      const r = L ? 16 : -16, m = /^(Lewa|Prawa) strona frontu: punktakiem zaznaczyć otw(?:ór|ory) ([\d, i]+) w rzędzie ([+−]\d+), tym bliżej (lewej|prawej) krawędzi frontu\. Punkty? wypada(?:ją)? ([\d, i]+) mm od dolnej krawędzi i (\d+) mm od (lewej|prawej) krawędzi\.$/.exec(t);
      if (!m) { bl("front: krok nie podaje rzędu i otworów", t); return; }
      if (m[1] !== (L ? "Lewa" : "Prawa") || m[4] !== m[7] || m[4] !== (L ? "lewej" : "prawej")) bl("front: zła strona w tekście", t);
      if (+m[3].replace("−", "-") !== r || k.nak.some(z => z.nak[1] !== r) || k.rzedy.length !== 1 || k.rzedy[0].r !== r || k.rzedy[0].plk !== pl.nazwa) bl("front: rząd w tekście ≠ punkty albo podświetlenie", `${m[3]} / ${k.nak.map(z => z.nak[1])}`);
      if (lista(m[2]).join() !== k.nak.map(z => z.nak[0]).join()) bl("front: otwory w tekście ≠ punkty", m[2]);
      if (lista(m[5]).join() !== k.punch.map(p => fmt(hf - p.u)).join() || +m[6] !== c) bl("front: wysokość w tekście ≠ punkty", m[5]);
    });
    { const m = scen.kroki.filter(k => /według miarki/.test(k.tekst)).map(k => k.tekst).join(" "), poza = hs.filter(h => !siega(h)); if (!!m !== !!poza.length || poza.some(h => !new RegExp(`\\b${h}\\b`).test(m))) blad("front: otwory na miarkę ≠ poza zasięgiem nakładki", `${poza} / ${m}`, sciezka); }
    function states(i) { const s = FS.debug().states[i]; return { a: s.bolecPlk.on ? 1 : 0, b: s.bolec2.on ? 1 : 0 }; }
  }
  // losowe fronty: każdy system i wariant z danych, różne pomiary, wysokości i szerokości frontu (także wąskie)
  function losoweFronty(ile) {
    const KF = window.KREATOR_FRONTU_SZUFLADY, war = []; Object.keys(MOC).forEach(s => { const d = MOC[s].jak ? MOC[MOC[s].jak] : MOC[s]; d.warianty.forEach((w, i) => { if (w.rozstaw) war.push([s, i]); }); });
    for (let i = 0; i < ile; i++) {
      const [sys, wi] = war[i % war.length], { r, b } = danFront({ sys, war: wi }), sum = r.reduce((x, y) => x + y, 0), h1 = 10 + Math.floor(los() * (los() < 0.7 ? 110 : 480)), hs = [h1]; r.forEach(x => hs.push(hs[hs.length - 1] + x));
      const hf = h1 + sum + 10 + Math.floor(los() * (los() < 0.4 ? 30 : 400)), c = Math.round((b != null ? b : 15.5) + Math.floor(los() * 24) - 3), W0 = [120, 150, 200, 296, 396, 496, 596, 666, 676, 686, 896, 1196][Math.floor(los() * 12)];
      systemy.add(`${sys}|${wi}`); const p = `losowy front: ${sys}, bok ${wi + 1}, otwory ${hs}, ${c} od boku, front ${hf} × ${W0}`; let sc;
      try { sc = KF.scenariusz({ hf, W: W0, hs, c, nazwa: "front" }); } catch (e) { blad("wyjątek w obliczeniu", String(e && e.stack || e).slice(0, 200), [p]); continue; }
      if (!sc) { if (hs.some(siega)) blad("front: odmowa bez powodu", KF.ustawienia(hs, c).powod, [p]); else odmowF++; continue; }
      sprawdzFrontScen(sc, { hf, hs, c }, [p]);
    }
  }
  const systemy = new Set(); let frontow = 0, jednym = 0, zPrzesun = 0, zMiarka = 0, kolizji = 0, odmowF = 0;

  // ---------- start ----------
  UI.ustaw({}); spec = null; wynik = null;
  window.APLIKACJA.idzDo(P.producent);
  if (opcje.los) for (let k = 0; k < opcje.los; k++) { UI.ustaw({}); spec = null; wynik = null; licznik = Math.floor(los() * 1000); window.APLIKACJA.idzDo(P.producent); dfs([], P.producent); }
  else dfs([], P.producent);
  if (opcje.uklady) { losowe(opcje.uklady); losoweFronty(opcje.uklady); }
  window.APLIKACJA = A0;
  return { kombinacje: kombinacje.length, bledy, typy, uwagi, przyklad: kombinacje.slice(0, 3), teksty, zmienne, pozycje: [...pozycje], ile: { losowych, odmow, uchwytow, punktow, nastaw, wystaje, frontow, jednym, zPrzesun, zMiarka, kolizji, odmowF }, systemy: [...systemy] };
};
