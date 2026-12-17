// Audyt ścieżki „Szuflady” (15.12, wzór: test/audyt-zawiasy.js) – uruchamiany w przeglądarce na index.html (test/audyt-szuflady.py).
// Przechodzi drzewo pytań kreatora szuflad na prawdziwej logice (js/app.js, js/szafka.js, js/szuflady.js, js/szuflady-plaskownik.js):
// producenci, systemy, zewnętrzna / wewnętrzna / za frontem, ilość, rodzaj szafki, wymiary, szczelina, długość prowadnicy,
// mocowanie (Prowadnica: każdy możliwy sposób ustawienia · Front: każdy wariant). Na ekranach-kategoriach – wszystkie kafelki,
// na ekranach z wymiarem – jedna wartość na ścieżkę (na zmianę, ziarno = inny dobór). Każdą scenę ładuje do silnika i porównuje:
//  punkty punktaka = osie prowadnic z wyniku × otwory 37 / środek (± cofnięcie), na obu bokach; piny w otworach listwy U9–U11;
//  element uzupełniający oparty o wieniec; bolec na górze korpusu; listwa równo ze spodem; nic poza korpusem (wieńce);
//  fronty: suma ze szczelinami = wymiar, bez ujemnych, górny nie za mały; pełne mm; bez skrótów i notatek; tekst kroku = 3D.
window.AUDYT_SZUFLADY = async function (opcje) {
  opcje = Object.assign({ seed: 0, max: 40000 }, opcje || {});
  const UI = window.KREATOR_SZUFLAD_UI, A0 = window.APLIKACJA, E = window.SILNIK, TOL = 0.5;
  const P = UI.P, DANE = UI.dane();
  await UI.wczytajFronty();
  if (!document.getElementById("c3d").dataset.audyt) { E.init(document.getElementById("c3d"), document.getElementById("etykiety")); document.getElementById("c3d").dataset.audyt = 1; }
  const FS = window.FRONTY_SILNIK;
  if (FS && !document.querySelector('canvas[data-silnik="FRONTY_SILNIK"]')) FS.init(document.getElementById("scena"));
  const W = DANE.wspolne, wien = W.gruboscWienca.mm, JOIN = window.PRZYMIAR_D.JOIN;
  const BAZY_LF = window.PRZYMIAR_D.BASES.map(b => b.x);
  const kodBazy = Object.fromEntries(W.bazy.lista.map(b => [b.kod, b.s]));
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
  const tekstEkr = () => { const e = document.getElementById("ekr-pytanie"); return e ? e.innerText : ""; };
  // pełne mm: żadnych dziesiątych (poza oznaczeniami katalogowymi: Ø, wkręty 3,5 × 15, nośność)
  const KAT = /Ø\s?\d+(,\d)?(\s?×\s?\d+)?|\d+,\d+\s?×\s?\d+|\d+,\d+\s?\/\s?−\d+,\d+|\+\d+,\d\/−\d+,\d/g;
  const dzies = t => (tekst(t).replace(KAT, "").match(/\b\d+[,.]\d+\b/g) || []).filter(x => !/^\d+,5$/.test(x));      // 17.12 (główny nadzór): dokładność 0,5 mm – dozwolone „,5”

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
      return [{ nazwa: w == null ? "domyślnie" : `${w} mm`, f: () => { if (w != null) s.polozenie.ustaw(w); s.dalej(); } }];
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
  function dfs(sciezka, ekran) {
    if (kombinacje.length >= opcje.max) return;
    if (wynik) { const w = wynik; wynik = null; sprawdz(w, sciezka); return; }
    if (!spec) return;
    if (sciezka.length > 30) { blad("kreator: pętla – ekran wraca w kółko", sciezka.slice(-4).join(" › "), sciezka); return; }
    sprawdzZakaz(`ekran „${spec.tytul}”`, tekstEkr(), sciezka);
    zbierz("ekran", spec.tytul + "|" + tekstEkr(), tekstEkr(), sciezka);
    dzies(tekstEkr()).forEach(x => blad("pełne mm: liczba z przecinkiem na ekranie", `„${spec.tytul}”: ${x}`, sciezka));
    // 15.12 (nadzór): kafelki układów frontów – każdy obrazek inny (render w rozmiarach układu)
    if (spec.tytul === "Jakie wysokości frontów?" && spec.guziki && spec.guziki.length > 1) {
      const im = spec.guziki.map(g => g.img || "");
      if (im.every(Boolean) && new Set(im).size !== im.length) blad("obrazek: kafelki układów frontów mają ten sam obrazek", spec.guziki.map(g => g.t).join(" / "), sciezka);
      if (!im.every(Boolean)) uwaga("kafelki układów frontów bez obrazka 3D (brak WebGL)");
    }
    licznik++;
    const odp0 = JSON.stringify(UI.odp()), sz0 = stanSzafki(), n = galezie(spec).length;
    if (!n) {                                        // ekran bez dalszych wyborów (np. wynik frontu bez animacji)
      if (spec.tytul === "Jak ustawić przyrząd?" && UI.odp().szczelinaDol != null && UI.ostrzPolozenia(UI.odp().szczelinaDol)) uwaga("brak sposobu ustawienia – ostrzeżenie już na ekranie położenia frontu");
      else if (spec.tytul === "Jak ustawić przyrząd?") blad("brak możliwego sposobu ustawienia", sciezka.join(" › ").slice(-160), sciezka);
      else { kombinacje.push(sciezka.join(" › ")); uwaga(`liść bez wyniku: ${spec.tytul}`); }
      return;
    }
    const nowyEkran = () => { UI.ustaw(JSON.parse(odp0)); const s = JSON.parse(sz0); if (s) window.SZAFKA.ustaw(s); spec = null; wynik = null; ostatniEkran = ekran; ekran(); return spec; };
    for (const i of opcje.los ? [Math.floor(los() * n)] : Array.from({ length: n }, (_, j) => j)) {      // los: jedna losowa gałąź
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
    const f = odp.fronty || [], n = odp.n, s = W.szczelina.mm, sd = odp.szczelinaDol != null ? odp.szczelinaDol : s, sz = odp.szafka || { typ: "klas" };
    if (f.length !== n) { blad("fronty: liczba frontów ≠ ilość szuflad", `${f.length} ≠ ${n}`, sciezka); return; }
    f.forEach((x, i) => { if (!(x > 0)) blad("fronty: front zerowy albo ujemny", `front ${i + 1}: ${x}`, sciezka); if (Math.abs(x - Math.round(x)) > 1e-9) blad("fronty: wysokość frontu nie w pełnych mm", `front ${i + 1}: ${x}`, sciezka); });
    const suma = f.reduce((a, b) => a + b, 0) + (n - 1) * s, wewn = odp.rodzaj !== "zew", d0 = (wewn ? wien : 0) + sd;
    if (sz.typ === "slup") {        // słupek: szuflady na dole – oś szuflady 2, 3, 4 = dół jej frontu + 57 = 346, 632, 918 (co 286 jak piny przyrządu)
      if (!odp.frontyReczne && f.some((x, i) => i > 0 && Math.abs(d0 + f.slice(0, i).reduce((a, b) => a + b + s, 0) + 57 - (60 + 286 * i)) > 0.01)) blad("fronty: słupek – osie szuflad nie na pinach", f.join(" + "), sciezka);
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
    const odp = UI.odp();
    kombinacje.push(sciezka.join(" › "));
    sprawdzZakaz("wynik", w.html, sciezka);
    { const d = document.createElement("div"); d.innerHTML = String(w.html).replace(/<(br|\/p|\/div|\/li|\/h\d|\/summary|\/a)\b[^>]*>/gi, m => m + "\n"); d.querySelectorAll("svg").forEach(x => x.remove()); const t = d.textContent.split("\n").map(x => x.trim()).filter(Boolean).join("\n"); zbierz("wynik", t, t, sciezka); }
    (w.scenariusze && w.scenariusze.length ? w.scenariusze.map(x => x.sc) : w.scen ? [w.scen] : []).forEach(sc => { const t = sc.kroki.map((k, i) => `${i + 1}. ${tekst(k.tekst)}`).join("\n"); zbierz("kroki", t, t, sciezka); });
    dzies(w.html).forEach(x => blad("pełne mm: liczba z przecinkiem w wyniku", x, sciezka));
    sprawdzFronty(odp, sciezka);
    if (w.typ === "front") { sprawdzFront(w, odp, sciezka); return; }
    const scen = w.scen;
    if (!scen) { blad("wynik bez scenariusza", "", sciezka); return; }
    scen.kroki.forEach((k, i) => { sprawdzZakaz(`krok ${i + 1}`, k.tekst, sciezka); dzies(k.tekst).forEach(x => blad("pełne mm: liczba z przecinkiem w kroku animacji", `krok ${i + 1}: ${x}`, sciezka)); });
    const wy = scen.wynik, H = odp.H, cof = odp.rodzaj !== "zew" ? (odp.cofniecie || 0) : 0;
    E.zaladuj(scen); const a = E.audyt();
    // oczekiwane punkty: każda szuflada × 2 otwory × 2 boki
    const glab = scen.dwa.map(x => x.d + cof), osie = wy.szuflady.map(d => d.h);
    const ocz = [];
    [1, 2].forEach(b => osie.forEach(h => glab.forEach(d => ocz.push({ b, h, d }))));
    const pkt = [].concat(...a.kroki.map(k => k.punch));
    // 15.12 (nadzór): komplet krok po kroku – najpierw listwy, potem płaskowniki, potem elementy uzupełniające
    if (wy.komplet && scen.kroki.some(k => /który był u góry/.test(k.tekst))) {
      if (!/^Listwę lewą i prawą połączyć/.test(scen.kroki[0].tekst)) blad("animacja: komplet nie zaczyna się od połączenia listew", scen.kroki[0].tekst.slice(0, 80), sciezka);
      const iPl = scen.kroki.findIndex(k => /^Płaskownik szuflady/.test(k.tekst)), iEl = scen.kroki.findIndex(k => /lement uzupełniający przyłożyć/.test(k.tekst)), iPrz = scen.kroki.findIndex(k => /^Przyrząd przyłożyć/.test(k.tekst));
      if (!(iPl > 0 && iEl > iPl && iPrz > iEl)) blad("animacja: komplet – kolejność listwy › płaskowniki › elementy › przyłożenie", `${iPl}/${iEl}/${iPrz}`, sciezka);
    }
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
    // regresja D3: Blum / GTV, zewnętrzne, 3 szuflady na pinach → 60 / 346 / 632
    if (odp.metoda === "piny" && odp.n === 3) { const o = osie.map(fmt).join("/"); if (o !== "60/346/632") blad("regresja D3: piny 60 / 346 / 632", o, sciezka); }
    // oś szuflady w obrębie jej frontu (zewnętrzne), oś nie nad wieńcem górnym
    if (odp.fronty && !w.html.includes("nie wypada w jej froncie")) {
      let d = (odp.rodzaj === "zew" ? 0 : wien) + (odp.szczelinaDol != null ? odp.szczelinaDol : W.szczelina.mm), szm = odp.szczMiedzy != null ? odp.szczMiedzy : W.szczelina.mm;
      odp.fronty.forEach((f, k) => { const h = osie[k]; if (h != null && (h < d || h > d + f)) blad("prowadnica: oś szuflady poza jej frontem", `szuflada ${k + 1}: oś ${fmt(h)}, front ${fmt(d)}–${fmt(d + f)}`, sciezka); d += f + szm; });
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
      // nic nie wystaje poza korpus: płaskowniki z elementem uzupełniającym między wieńcami
      if (k.naBoku) k.plyty.forEach(pl => {
        if (pl.lo < wien - TOL || pl.hi > H - wien + TOL) blad("bok: płaskownik / element uzupełniający wchodzi w wieniec", `${gdzie}: płaskownik ${pl.j + 1} ${fmt(pl.lo)}–${fmt(pl.hi)} (wieńce ${wien} / ${H - wien})`, sciezka);
      });
      // piny tylko w otworach listwy U9–U11
      k.plyty.filter(pl => pl.pin).forEach(pl => { if (!BAZY_LF.some(x => Math.abs(x - pl.s) < 0.01)) blad("krok: pin poza otworem listwy", `${gdzie}: płaskownik na ${pl.s}`, sciezka); });
      const pm = /do otworu (U9|U10|U11)\b/.exec(t);
      if (pm && !/wyjmuje się pin z otworu|pin wyjmuje się z otworu|[wW]yjmij pin z otworu/.test(t.slice(0, pm.index + 12)) && !k.plyty.some(pl => pl.pin && Math.abs(pl.s - kodBazy[pm[1]]) < 0.01)) blad("krok: pin z tekstu nie siedzi w otworze listwy", `${gdzie}: ${pm[1]}`, sciezka);
      // odczyt na podziałce = płaskownik w 3D
      if (k.odczyt) { const pl = k.plyty.find(x => x.j === k.odczyt.plk); if (!pl || fmt(pl.s) !== String(k.odczyt.s)) blad("krok: odczyt ≠ położenie płaskownika w 3D", `${gdzie}: odczyt ${k.odczyt.s}, płaskownik ${pl ? fmt(pl.s) : "brak"}`, sciezka);
        const mt = /przy wartości (\d+)/.exec(t); if (mt && mt[1] !== String(k.odczyt.s)) blad("krok: liczba w tekście ≠ odczyt", `${gdzie}: ${mt[1]} / ${k.odczyt.s}`, sciezka); }
      // bolec
      const bm = /Bolec włożyć w otwór (U\d+)/.exec(t);
      if (bm) { const b = DANE.bolec.find(x => x.kod === bm[1]); if (!k.bolec || !b || Math.abs(k.bolec.x - b.x) > 0.01) blad("krok: bolec w innym otworze niż w tekście", `${gdzie}: ${bm[1]}`, sciezka); }
      if (/bolec oprzeć o górną krawędź boku/.test(t) && (!k.bolec || Math.abs(k.bolec.h - (H + 2.5)) > TOL)) blad("krok: bolec nie opiera się o górę korpusu", `${gdzie}: bolec ${k.bolec ? fmt(k.bolec.h) : "brak"}, H ${H}`, sciezka);
      if (/wyrównać ze spodem boku/.test(t) && Math.abs(k.x0 - (k.listwa.bok === 2 ? JOIN : 0)) > TOL) blad("krok: listwa nie jest równo ze spodem", `${gdzie}: ${fmt(k.x0)}`, sciezka);
      if (/oprzeć na wieńcu dolnym|leży na wieńcu dolnym/.test(t) && k.naBoku) {
        const dol = Math.min(...k.plyty.map(pl => pl.lo));
        if (Math.abs(dol - wien) > TOL) blad("krok: przyrząd nie opiera się na wieńcu dolnym", `${gdzie}: najniżej ${fmt(dol)} mm, wieniec ${wien}`, sciezka);
      }
    });
  }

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
    (w.scenariusze && w.scenariusze.length ? w.scenariusze.map(x => x.sc) : [w.scen]).forEach(sc => sprawdzFrontScen(sc, odp, sciezka));
  }
  function sprawdzFrontScen(scen, odp, sciezka) {
    scen.kroki.forEach((k, i) => { sprawdzZakaz(`krok ${i + 1}`, k.tekst, sciezka); dzies(k.tekst).forEach(x => blad("pełne mm: liczba z przecinkiem w kroku animacji", `krok ${i + 1}: ${x}`, sciezka)); });
    const ocz = (scen.wynik && scen.wynik.punkty) || [];
    FS.zaladuj(scen); const a = FS.audyt();
    const pkt = [].concat(...a.kroki.map(k => k.punch));
    const bl = (p, o) => Math.abs(p.u - o.u) <= TOL && Math.abs(p.v - o.v) <= TOL;
    ocz.forEach(o => { if (!pkt.some(p => bl(p, o))) blad("front: brak punktu otworu z wyniku", `u ${fmt(o.u)} v ${fmt(o.v)}; punkty ${pkt.map(p => fmt(p.u) + "/" + fmt(p.v)).join(" ")}`, sciezka); });
    pkt.forEach(p => { if (!ocz.some(o => bl(p, o))) blad("front: punkt poza otworami z wyniku", `u ${fmt(p.u)} v ${fmt(p.v)}`, sciezka); });
    pkt.forEach(p => { if (p.u < -TOL || p.u > a.H + TOL || p.v < -TOL || p.v > a.W + TOL) blad("front: punkt poza frontem", `u ${fmt(p.u)} v ${fmt(p.v)}`, sciezka); });
    a.kroki.forEach((k, i) => {
      if (/[Pp]unktakiem zaznaczyć/.test(k.tekst) !== k.punch.length > 0) blad("front: tekst „Punktuje się” ≠ punkty w 3D", `krok ${i + 1}`, sciezka);
      if (!k.punch.length) return;
      // bolec oparty o krawędź frontu (dolną): środek bolca 2,5 mm za krawędzią
      if (!k.bolce.length || !k.bolce.some(b => Math.abs(Math.abs(b.u - (scen.wynik.uDol != null ? scen.wynik.uDol : 0)) - 2.5) <= TOL)) blad("front: bolec nie opiera się o dolną krawędź frontu", `krok ${i + 1}: ${k.bolce.map(b => fmt(b.u)).join(",")}`, sciezka);
      // punkt przez otwór elementu uzupełniającego, który w tym kroku leży na froncie
      k.punch.forEach(p => { if (!k.plyty.some(pl => Object.values(pl.otw).some(o => bl(o, p)))) blad("front: punkt nie w otworze przymiaru", `krok ${i + 1}: u ${fmt(p.u)} v ${fmt(p.v)}`, sciezka); });
    });
  }

  // ---------- start ----------
  UI.ustaw({}); spec = null; wynik = null;
  window.APLIKACJA.idzDo(P.producent);
  if (opcje.los) for (let k = 0; k < opcje.los; k++) { UI.ustaw({}); spec = null; wynik = null; licznik = Math.floor(los() * 1000); window.APLIKACJA.idzDo(P.producent); dfs([], P.producent); }
  else dfs([], P.producent);
  window.APLIKACJA = A0;
  return { kombinacje: kombinacje.length, bledy, typy, uwagi, przyklad: kombinacje.slice(0, 3), teksty, zmienne };
};
