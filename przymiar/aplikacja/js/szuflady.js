// Kreator szuflad na przymiarze v21: odpowiedzi → obliczenia → lista kroków dla silnika (js/silnik.js).
// Podstawa: „SZUFLADY v21 – lista zmian (24.12)”, tabele T1 i T1a; decyzje Pana Adama w karcie 10.
//  – liczymy od dołu: pierwsza szuflada 42 mm nad wieńcem dolnym (nakładka leży na wieńcu, górny rząd), każda następna wyżej
//    o wysokość frontu pod nią i o szczelinę. Wyjątek: METABOX i Nova Pro Scala stoją wyżej, tam koniec listwy równo ze spodem boku;
//  – trzy uchwyty z płaskownikami i nakładkami, odczyt przez wierzchołek rombu na podziałce listwy (26…660, odstęp co najmniej 52);
//  – pierwsza szuflada: górny rząd, środkowe: środkowy, ostatnia: dolny. Te same rzędy na obu bokach;
//  – lewy bok: przyrząd obrócony o 180° na płasko, nakładka z góry leży na wieńcu; listwa może wystawać pod spód szafki.
(function () {
  "use strict";
  const V = window.PRZYMIAR_V21, JOIN = V.JOIN, POL = V.POL_NAK;      // 686; 26 – od osi płaskownika do krawędzi nakładki
  const NAD = POL + 16;                                               // 42 – od wieńca do górnego rzędu nakładki, która na nim leży
  const ODST = 2 * POL, AMIN = POL, AMAX = JOIN - POL, VMAX = 188;    // 188 – dalej nakładkę trzyma mniej niż 2 pokrętła
  const BOKU = { 1: "prawego boku", 2: "lewego boku" }, BOK = { 1: "Prawy bok", 2: "Lewy bok" };
  const fmt = v => { const n = Math.round(v); return isNaN(n) ? String(v) : String(n || 0); };     // v72 (Pan Adam): w meblarstwie pełne mm
  const lista = a => a.length < 2 ? String(a[0]) : a.slice(0, -1).join(", ") + " i " + a[a.length - 1];
  const liX = x => x < 325 ? "1L" : "1P";
  const RZAD = { 16: "górny rząd", 0: "środkowy rząd", "-16": "dolny rząd" }, WRZEDZIE = { 16: "górnym", 0: "środkowym", "-16": "dolnym" };      // klucz – o ile mm nad osią płaskownika
  // rząd nakładki w modelu (napis −16 / 0 / +16) dla rzędu „o” mm nad osią: na lewym boku przyrząd jest obrócony, więc napisy się zamieniają
  const rzadNak = (o, bok) => (bok === 1 ? -o : o) || 0;

  function system(dane, o) {
    const prod = dane.producenci.find(p => p.id === o.prod);
    return prod.systemy.find(x => x.id === o.sys) || prod.systemy[0];
  }
  const prowadnica = (sys, o) => sys.prowadnice.find(p => p.nl === o.nl) || sys.prowadnice[0];

  // ---------- otwory w głąb boku ----------
  const SIATKA = d => d >= 37 && d <= 261 && (d - 37) % 32 === 0;      // otwory co 32 mm od 37
  // nastawy nakładki: początek na v, otwór p wypada na v + p (najmniej przestawień; vmin – bez listwy romb musi być odsłonięty)
  function pokrycie(cele, vmin) {
    const PD = V.NR, v0 = vmin || 0; let rest = cele.slice(); const ust = [], poza = [];
    rest = rest.filter(t => { if (PD.some(p => t - p >= v0 && t - p <= VMAX)) return true; poza.push(t); return false; });
    while (rest.length) {
      let best = null;
      rest.forEach(t => PD.forEach(p => {
        const v = t - p; if (v < v0 || v > VMAX) return;
        const cov = rest.filter(u => PD.some(q => Math.abs(v + q - u) < 0.01)), sc = cov.length * 1000 - v * 0.001;
        if (!best || sc > best.sc) best = { v, cov, sc };
      }));
      ust.push({ v: best.v, otw: best.cov.map(u => ({ t: u, p: PD.find(q => Math.abs(best.v + q - u) < 0.01) })) });
      rest = rest.filter(u => !best.cov.includes(u));
    }
    return { ust, poza };
  }
  // Pan Adam 09.12: punktujemy tylko 2 otwory na prowadnicę – pierwszy (37) i jeden mniej więcej w połowie długości.
  // Drugi = otwór z tabeli producenta najbliżej połowy długości; najpierw spośród otworów co 32 mm (wychodzą przy nakładce na 0).
  function srodekNL(nl) { const v = String(nl).match(/\d+/g).map(Number); return (Math.min(...v) + Math.max(...v)) / 2; }
  function dwaOtwory(row) {
    const pierwszy = row.otwory.find(x => x.d === 37) || { d: 37, typ: "sys" }, pol = srodekNL(row.nl) / 2;
    const inne = row.otwory.filter(x => x.d > 37 + 40);
    const blisko = arr => arr.slice().sort((a, b) => Math.abs(a.d - pol) - Math.abs(b.d - pol))[0], naSiatce = inne.filter(x => SIATKA(x.d));
    const drugi = (naSiatce.length && Math.abs(blisko(naSiatce).d - pol) <= pol * 0.6) ? blisko(naSiatce) : blisko(inne);
    return drugi ? [pierwszy, drugi] : [pierwszy];
  }

  // ---------- wysokości: zawsze od dołu ----------
  const wieniec = (dane, o) => o.wieniec != null ? o.wieniec : dane.wspolne.gruboscWienca.mm;
  function wysokosci(dane, o) {
    const W = dane.wspolne, sys = system(dane, o), wien = wieniec(dane, o), wew = o.rodzaj !== "zew";
    const sz = o.szczelina != null ? o.szczelina : W.szczelina.mm, gz = k => o.szczeliny && o.szczeliny[k] != null ? o.szczeliny[k] : sz, sd = o.szczelinaDol != null ? o.szczelinaDol : sz;
    const kat = sys.wysokosc && sys.wysokosc.mm, fd = (wew ? wien : 0) + sd;      // front wewnętrzny między wieńcami
    const h1 = o.katalog ? (kat ? wien + kat : fd + W.osNadDolemFrontu.mm) : wien + Math.max(NAD, kat || 0);      // katalog: 1 – tylko do szacowania pomiaru frontu
    const hs = []; let h = h1; o.fronty.forEach((f, k) => { hs.push(h); h += f + gz(k); });
    const ostrz = [], info = []; let dol = fd;
    o.fronty.forEach((f, k) => {
      if (hs[k] < dol || hs[k] > dol + f) ostrz.push(`Szuflada ${k + 1}: oś prowadnicy ${fmt(hs[k])} mm nie wypada w jej froncie (front od ${fmt(dol)} do ${fmt(dol + f)} mm) – przy tym położeniu frontu prowadnica nie wychodzi.`);
      dol += f + gz(k); });
    dol -= gz(o.fronty.length - 1);
    if (wew && dol > o.H - wien) ostrz.push(`Fronty razem ze szczelinami sięgają ${fmt(dol)} mm od spodu, a wieniec górny zaczyna się na ${fmt(o.H - wien)} mm. Zmniejszyć wysokości frontów.`);
    if (!wew && !(o.szafka && o.szafka.typ === "poch") && dol > o.H) ostrz.push(`Fronty razem ze szczelinami (${fmt(dol)} mm) są wyższe niż korpus (${o.H} mm).`);
    hs.forEach((x, k) => { if (x + 10 > o.H - wien) ostrz.push(`Szuflada ${k + 1}: otwory ${fmt(x)} mm od spodu są za blisko wieńca górnego (${fmt(o.H - wien)} mm od spodu) – nakładka się nie zmieści. Zmienić wysokości frontów.`); });
    if (!kat) info.push(`Katalog ${sys.nazwa} nie podaje wysokości prowadnicy nad wieńcem. Przyjęto ${NAD} mm, jak w pozostałych systemach.`);
    else if (h1 - wien > kat) info.push(`Szuflada 1 jest ${fmt(h1 - wien - kat)} mm wyżej niż w katalogu ${sys.nazwa} (${fmt(kat)} mm nad wieńcem = ${fmt(wien + kat)} mm od spodu). Front jedzie razem z szufladą – otwory we froncie wyznacza pomiar w części „Front”.`);
    info.push(`Otwory szuflady 1: ${fmt(h1)} mm od spodu, czyli ${fmt(h1 - wien)} mm nad wieńcem ${fmt(wien)} mm. Otwory każdej następnej są wyżej o wysokość frontu pod nią i o szczelinę.`);
    return { hs, h1, wien, sys, wew, naWiencu: h1 - wien === NAD, ostrz, info, cof: wew ? o.cofniecie || 0 : 0 };
  }

  // ---------- rozstawienie trzech uchwytów ----------
  // przebiegi: [{cele: [{a, …}], lo, hi}] – cele rosnąco według odczytu a; lo…hi – gdzie wolno stać uchwytowi, który nie pracuje.
  // Zwraca dla każdego przebiegu {P: [odczyt | null × 3], kto: [numer uchwytu dla celu], ruchy: [{j, z, a, cel}]} – jak najmniej przestawiania.
  function rozstaw(przebiegi, tylko) {
    const IDX = tylko || [0, 1, 2], wybory = m => { const r = []; (function f(i, w) { if (w.length === m) { r.push(w); return; } for (let q = i; q < IDX.length; q++) f(q + 1, w.concat(IDX[q])); })(0, []); return r; };
    const wolne = (P, j, pr) => {      // przedział odczytów dla uchwytu j między sąsiadami
      let lo = Math.max(AMIN, pr.lo), hi = Math.min(AMAX, pr.hi);
      for (let i = 0; i < 3; i++) if (i !== j && P[i] != null) { if (i < j) lo = Math.max(lo, P[i] + ODST); else hi = Math.min(hi, P[i] - ODST); }
      return [Math.ceil(lo), Math.floor(hi)]; };
    const przyszle = [].concat(...przebiegi.slice(1).map(p => p.cele.map(c => c.a)));
    function dalej(n, P0) {
      if (n === przebiegi.length) return { koszt: 0, l: [] };
      const pr = przebiegi[n]; let best = null;
      wybory(pr.cele.length).forEach(kto => {
        const baza = [null, null, null]; kto.forEach((j, i) => { baza[j] = pr.cele[i].a; });
        const reszta = [0, 1, 2].filter(j => !kto.includes(j));
        let stany = [baza];
        reszta.forEach(j => { const nowe = [];
          stany.forEach(P => { const Q = P.slice(); reszta.forEach(i => { if (i > j && P0 && P0[i] != null) Q[i] = P0[i]; });      // miejsce też dla kolejnych, które stoją
            const [lo, hi] = wolne(Q, j, pr), ok = x => x != null && x >= lo && x <= hi, w = [];
            if (P0) { if (P0[j] == null) w.push(null); else w.push(ok(P0[j]) ? P0[j] : lo <= hi ? Math.round((lo + hi) / 2) : null); }
            else { const sr = lo <= hi ? Math.round((lo + hi) / 2) : null; w.push(sr); przyszle.forEach(x => { if (ok(x) && !w.includes(x)) w.push(x); }); }
            w.forEach(x => { const R = P.slice(); R[j] = x; nowe.push(R); }); });
          stany = nowe; });
        stany.forEach(P => {
          const l = P.filter(x => x != null); if (l.some((x, i) => i && x - l[i - 1] < ODST)) return;
          let koszt = 0; if (P0) P.forEach((x, j) => { if (x !== P0[j]) koszt += 100 + (reszta.includes(j) ? 5 : 0) + (x == null || P0[j] == null ? 50 : 0); });
          else koszt += P.filter(x => x == null).length;
          const d = dalej(n + 1, P); if (!d) return; koszt += d.koszt;
          if (!best || koszt < best.koszt) best = { koszt, l: [{ P, kto, P0 }].concat(d.l) };
        });
      });
      return best;
    }
    const w = dalej(0, null); if (!w) return null;
    w.l.forEach((s, n) => { s.ruchy = []; if (!s.P0) return;
      // kolejność przesuwania: uchwyty nie przeskakują przez siebie, najpierw ten od niższej szuflady
      const teraz = s.P0.slice(), cel = j => przebiegi[n].cele[s.kto.indexOf(j)] || null; let zost = [0, 1, 2].filter(j => s.P[j] !== teraz[j]);
      zost.sort((a, b) => (cel(a) ? cel(a).k || 0 : 9) - (cel(b) ? cel(b).k || 0 : 9));
      while (zost.length) {
        const mozna = j => s.P[j] == null || teraz.every((x, i) => i === j || x == null || (i < j ? s.P[j] - x >= ODST : x - s.P[j] >= ODST));
        const j = zost.find(mozna); if (j == null) { s.zle = true; break; }
        s.ruchy.push({ j, z: teraz[j], a: s.P[j], cel: cel(j) }); teraz[j] = s.P[j]; zost = zost.filter(x => x !== j);
      } });
    return w.l.some(s => s.zle) ? null : w.l;
  }

  // ---------- obliczenia: przebiegi na listwie ----------
  const pasuje = (c, H, wien) => c >= AMIN && c <= AMAX && c + POL <= H - wien + 0.01 && c - POL >= wien - 0.01;
  function policz(dane, o) {
    const w = wysokosci(dane, o), { hs, wien, ostrz, info } = w, H = o.H, n = hs.length;
    const nl = prowadnica(w.sys, o), dwa = dwaOtwory(nl).map(x => ({ d: x.d, typ: x.typ, t: x.d + w.cof })), pk = pokrycie(dwa.map(x => x.t));
    const szuflady = hs.map((h, k) => ({ k, h, front: o.fronty[k] || 0 }));
    const wynik = Object.assign({}, w, { szuflady, dwa, pk, przebiegi: null, wystaje: 0, nadSpodem: 0, boki: { 1: [], 2: [] } });
    if (pk.poza.length) info.push(txMiarka(pk.poza));
    if (ostrz.length) return wynik;
    // środkowy rząd jest zasłonięty mostkiem płaskownika – wtedy środkowy uchwyt pracuje rzędem górnym
    const srodkowyOk = pk.ust.every(u => u.otw.every(z => V.wolny(z.p, 0, { s: 0, setv: u.v })));
    // ile szuflad obejmuje listwa licząc od dołu (reszta: od górnej krawędzi boku)
    let m = 0, os = null;
    for (let ile = n; ile > 0 && !os; ile--) {
      const pref = k => k === 0 ? [16] : k === ile - 1 ? [-16, 0, 16] : [0, 16, -16];
      (function f(k, l, kara) {
        if (k === ile) { if (!os || kara < os.kara) os = { l, kara }; return; }
        pref(k).forEach((q, i) => { if (q === 0 && !srodkowyOk) return; const c = hs[k] - q; if (!pasuje(c, H, wien) || (k && c - (hs[k - 1] - l[k - 1]) < ODST)) return; f(k + 1, l.concat(q), kara + i); });
      })(0, [], 0);
      if (os) { m = ile; os = os.l; }
    }
    if (!m) { ostrz.push(`Szuflada 1: nakładka się nie zmieści między wieńcami.`); return wynik; }
    const a = hs.slice(0, m).map((h, k) => h - os[k]), pr = [], strefa = (bok, dx) => bok === 1 ? { lo: wien + POL - dx, hi: H - wien - POL - dx } : { lo: JOIN + dx - (H - wien - POL), hi: JOIN + dx - (wien + POL) };
    const dodaj = (bok, odn, dx, cele) => { cele.sort((x, y) => x.a - y.a); pr.push(Object.assign({ bok, odn, dx, cele }, strefa(bok, dx))); };
    const cel = (k, x, q, rob) => ({ k, a: x, q, rob: rob !== false });
    const czesci = cele => m < 4 ? [cele] : [[0, 1, 3], [0, 2, 3]].map((g, i) => g.map(k => Object.assign({}, cele[k], { rob: i ? k > 1 : k < 2 })));      // 4 szuflady: skrajne uchwyty stoją, środkowy robi 2, potem 3
    // jedna szuflada: drugi uchwyt od razu czeka na lewy bok, żeby niczego nie przestawiać
    const aX = m > 1 ? a[m - 1] : w.naWiencu ? Math.min(JOIN - a[0], Math.floor(H - wien - POL)) : JOIN - a[0], czeka = m === 1 && aX - a[0] >= ODST && pasuje(aX, H, wien);
    czesci(a.map((x, k) => cel(k, x, os[k]))).forEach((c, i) => dodaj(1, w.naWiencu ? "wieniec" : "spod", 0, czeka ? c.concat({ k: 0, a: aX, q: os[0], rob: false, lewy: true }) : c));
    if (w.naWiencu) {      // nakładka z góry leży na wieńcu: środek uchwytu z odczytem x jest na wysokości a1 + aX − x
      const dx = a[0] + aX - JOIN, srodek = pr[pr.length - 1].cele.map(c => c.a);
      const cele = a.map((x, k) => { let q = os[k];
        const stoi = srodek.find(s => Math.abs(hs[k] - (a[0] + aX - s) - q) < 0.01 || (!srodkowyOk && k && k < m - 1 && Math.abs(hs[k] - (a[0] + aX - s) + q) < 0.01));
        if (stoi != null) q = hs[k] - (a[0] + aX - stoi);
        return cel(k, a[0] + aX - (hs[k] - q), q); });
      czesci(cele).forEach(c => dodaj(2, "wieniec", dx, c));
      wynik.wystaje = Math.max(0, -dx); wynik.nadSpodem = Math.max(0, dx);
    } else czesci(a.map((x, k) => cel(k, JOIN - x, os[k]))).forEach(c => dodaj(2, "spod", 0, c));
    // szuflady wyżej niż sięga listwa od dołu: koniec listwy równo z górną krawędzią boku
    if (m < n) {
      const dx = H - JOIN, odczyt = (bok, c) => bok === 1 ? c - dx : H - c;      // c – wysokość środka uchwytu od spodu
      const gora = bok => szuflady.slice(m).map(d => { const q = [0, 16, -16].find(x => { const c = d.h - x, a_ = odczyt(bok, c); return (x || srodkowyOk) && a_ >= AMIN && a_ <= AMAX && c + POL <= H - wien; }); return q == null ? null : cel(d.k, odczyt(bok, d.h - q), q); });
      const g1 = gora(1), g2 = gora(2);
      if (dx < 0 || g1.concat(g2).some(x => !x)) { ostrz.push(`Listwa nie obejmie szuflady ${m + 1}: otwory są ${fmt(hs[m])} mm od spodu.`); return wynik; }
      dodaj(1, "gora", dx, g1); dodaj(2, "gora", dx, g2);
    }
    const r = rozstaw(pr);
    if (!r) { ostrz.push("Trzy uchwyty nie mieszczą się na listwie przy tych wysokościach frontów."); return wynik; }
    pr.forEach((p, i) => Object.assign(p, r[i])); wynik.przebiegi = pr;
    pr.forEach((p, i) => p.cele.forEach((c, ci) => { if (!c.rob) return;
      const j = p.kto[ci], ruch = p.ruchy.find(x => x.j === j);
      wynik.boki[p.bok][c.k] = { k: c.k, odn: p.odn, a: c.a, q: c.q, przestaw: !!ruch, opis: `${ruch ? `uchwyt przesunąć z ${fmt(ruch.z)} na` : p.bok === 2 ? "bez przestawiania, uchwyt na" : "uchwyt na"} ${fmt(c.a)}, ${RZAD[c.q]}${p.odn === "gora" ? ", koniec listwy równo z górą boku" : ""}` }; }));
    if (wynik.wystaje) info.push(`Przy lewym boku listwa wystaje ${fmt(wynik.wystaje)} mm pod spód szafki. Tak ma być, bo na wieńcu opiera się nakładka, a nie listwa.`);
    if (wynik.nadSpodem) info.push(`Przy lewym boku koniec listwy jest ${fmt(wynik.nadSpodem)} mm nad spodem szafki. Tak ma być, bo na wieńcu opiera się nakładka, a nie listwa.`);
    return wynik;
  }

  // ---------- kroki (teksty bezosobowe, nazwy części jak w zawiasach) ----------
  const txMiarka = p => `${p.length === 1 ? "Otwór" : "Otwory"} ${p.map(fmt).join(" i ")} mm od przedniej krawędzi zaznaczyć miarką na obu bokach – poza zasięgiem przyrządu.`;
  const TX_LISTWA = "Listwy 1L i 1P połączyć w jedną listwę główną. Wszystkie bolce z łbem wyjąć.";
  const TX_POKR = "Dokręcić pokrętło z tyłu uchwytu.";
  const txOtw = otw => `${otw.length === 1 ? "otwór" : "otwory"} ${otw.map(z => z.p).join(" i ")}`;
  const txWypada = otw => otw.every(z => z.p === z.t) ? "" : ` ${otw.length === 1 ? "Wypada" : "Wypadają"} ${otw.map(z => fmt(z.t)).join(" i ")} mm od przedniej krawędzi boku.`;
  const txKoniec = "Miejsca otworów są zaznaczone. Nawiercić otwory i przykręcić prowadnice według instrukcji producenta.";
  function kroki(dane, o, w) {
    const K = [], n = w.szuflady.length, PR = w.przebiegi, ust = w.pk.ust, OGOL = { odl: 1000, przod: 0.45 };
    let P = PR[0].P.slice(), sv = ust[0].v, on = [0, 0, 0];
    const plk = dod => P.map((x, j) => Object.assign({ on: on[j] && x != null ? 1 : 0, setv: dod && dod.setv != null ? dod.setv : sv }, x != null ? { s: x } : {}));
    const start = sv < 30 ? sv + 40 : sv - 30;      // na początku nakładki stoją gdzie indziej, żeby było widać ruch na nastawę
    const nazwaJ = (j, bok) => { const l = [0, 1, 2].filter(i => P[i] != null), i = l.indexOf(j), z = bok === 1 ? i : l.length - 1 - i; return l.length === 1 ? "Uchwyt" : z === 0 ? "Dolny uchwyt" : z === l.length - 1 ? "Górny uchwyt" : "Środkowy uchwyt"; };
    K.push({ tekst: TX_LISTWA, stan: { zlacze: 1 }, podswietl: ["P"], widok: { odl: 1200 }, napisy: [{ t: "koniec 1L", lf: [0, -60, 0] }, { t: "koniec 1P", lf: [JOIN, -60, 0] }] });
    // uchwyty: od dołu, najpierw szuflada 1
    // uchwyt, który teraz nie pracuje, ale stoi już tam, gdzie będzie potrzebny przy następnym boku: {k, bok} – wtedy krok podaje jego odczyt
    const czeka = (od, j) => { for (let i = od; i < PR.length; i++) { if (i > od && PR[i].ruchy.some(r => r.j === j)) return null; const c = PR[i].cele[PR[i].kto.indexOf(j)]; if (c) return { k: c.k, bok: PR[i].bok }; } return null; };
    const p0 = PR[0], wolny = [0, 1, 2].filter(j => !p0.kto.includes(j)), ile = P.filter(x => x != null).length;
    p0.cele.map((c, i) => ({ c, j: p0.kto[i] })).concat(wolny.filter(j => P[j] != null).map(j => ({ c: null, j }))).sort((x, y) => x.j - y.j).forEach(({ c, j }, i) => {
      on[j] = 1; const st = plk({ setv: start }); st[j].wsun = j ? JOIN + 70 : -70;      // pierwszy wsuwany od końca 1L, następne od końca 1P
      const cz = !c && czeka(0, j);
      if (cz) { K.push({ tekst: `Uchwyt z płaskownikiem, który będzie potrzebny dopiero przy ${cz.bok === 1 ? "prawym" : "lewym"} boku (szuflada ${cz.k + 1}), nasunąć na listwę tak, aby wierzchołek rombu wskazywał ${fmt(P[j])} na podziałce listwy ${liX(P[j])}. ${TX_POKR}`,
        stan: { plk: st }, podswietl: ["plk" + j], odczyt: { plk: j, s: fmt(P[j]) }, widok: { plk: j, odl: 230 } }); return; }
      const srod = P.some((x, i) => i < j && x != null) && P.some((x, i) => i > j && x != null);
      if (!c) { K.push({ tekst: `Uchwyt, który nie pracuje, nasunąć na listwę i zostawić ${srod ? "między pozostałymi" : "z boku, żeby nie przeszkadzał"}. ${TX_POKR}`, stan: { plk: st }, podswietl: ["plk" + j], widok: { odl: 1200 } }); return; }
      K.push({ tekst: `Uchwyt z płaskownikiem ${c.lewy ? "do lewego boku" : n === 1 ? "do prawego boku" : `szuflady ${c.k + 1}`} nasunąć na listwę tak, aby wierzchołek rombu wskazywał ${fmt(c.a)} na podziałce listwy ${liX(c.a)}. ${TX_POKR}`,
        stan: { plk: st }, podswietl: ["plk" + j], odczyt: { plk: j, s: fmt(c.a) }, widok: { plk: j, odl: 230 } });
    });
    const jN = p0.kto[0], naN = v => `na ${fmt(v)} na podziałce L1, czyli tej z zerem przy krawędzi listwy. Dokręcić ${ile > 1 ? "po 4 pokrętła na każdej" : "4 pokrętła"}.`;
    K.push({ tekst: `${ile > 1 ? `Nakładki na wszystkich ${ile === 3 ? "trzech" : "dwóch"} płaskownikach` : "Nakładkę"} przesunąć ${naN(sv)}${ile < 3 ? " Trzeci uchwyt się nie mieści i nie jest potrzebny." : ""}`,
      stan: { plk: plk() }, podswietl: P.map((x, j) => x != null ? "nak" + j : null).filter(Boolean), odczytNak: { plk: jN }, widok: { plk: jN, d: 60, odl: 420 } });
    PR.forEach((pr, pi) => {
      const pop = PR[pi - 1], tenBok = pop && pop.bok === pr.bok && pop.odn === pr.odn, L = { bok: pr.bok, odn: "dol", dx: pr.dx }, kon = (pr.bok === 1) === (pr.odn === "gora") ? "1P" : "1L";
      const obrot = pop && pop.bok !== pr.bok, razem = obrot && !pr.ruchy.length;
      if (obrot && !razem) K.push({ tekst: `Przyrząd zdjąć i obrócić o 180° na płasko. Listwa ${pr.bok === 1 ? "1P" : "1L"} jest wtedy u góry i przyrząd pasuje do ${BOKU[pr.bok]} szafki.`, stan: { listwa: Object.assign({ stol: 1 }, L) }, podswietl: ["listwa"], widok: { odl: 1500 }, czas: 2400 });
      pr.ruchy.forEach((r, ri) => {
        const nm = nazwaJ(r.j, pr.bok), cz = tenBok && !ri ? "Przyrząd zostaje przy boku. " : "";
        P = P.slice(); P[r.j] = r.a; on[r.j] = r.a == null ? 0 : 1; const st = plk(); if (r.z == null) st[r.j].wsun = r.j ? JOIN + 70 : -70;
        if (r.a == null) K.push({ tekst: `${cz}${nm} zsunąć z listwy. Przy tym boku się nie mieści i nie jest potrzebny.`, stan: { plk: st }, podswietl: ["plk" + r.j], widok: { odl: 1200 } });
        else if (!r.cel && !czeka(pi, r.j)) K.push({ tekst: `${cz}${nm} odsunąć, żeby nie przeszkadzał. ${TX_POKR}`, stan: { plk: st }, podswietl: ["plk" + r.j], widok: { odl: 1200 } });
        else K.push({ tekst: `${cz}${nm} przesunąć ${r.z == null ? "" : `z ${fmt(r.z)} `}na ${fmt(r.a)}: wierzchołek rombu ma wskazywać ${fmt(r.a)} na podziałce listwy ${liX(r.a)}. ${TX_POKR}${n > 1 ? ` Teraz ten uchwyt służy do szuflady ${(r.cel || czeka(pi, r.j)).k + 1}.` : ""}`,
          stan: { plk: st }, podswietl: ["plk" + r.j], odczyt: { plk: r.j, s: fmt(r.a) }, widok: { plk: r.j, odl: 230 }, czas: 2000 });
      });
      if (!tenBok) {
        const jO = pr.kto[pr.bok === 1 ? 0 : pr.kto.length - 1], wiel = pr.bok === 1 && o.H < JOIN && pr.odn !== "gora" ? ` Drugi koniec listwy wystaje ${fmt(JOIN - o.H)} mm nad szafkę.` : "";
        const pod = pr.bok === 2 && w.wystaje && pr.odn === "wieniec" ? ` Listwa wystaje ${fmt(w.wystaje)} mm pod spód szafki: szafkę stojącą na podłodze najpierw położyć albo podnieść.` : pr.bok === 2 && w.nadSpodem && pr.odn === "wieniec" ? ` Koniec listwy jest ${fmt(w.nadSpodem)} mm nad spodem szafki i tak ma być.` : "";
        const opar = pr.odn === "wieniec" ? (pr.bok === 1 ? "a dolną nakładkę oprzeć na wieńcu dolnym." : "a nakładkę, która była u góry, oprzeć na wieńcu dolnym.") : pr.odn === "spod" ? `a koniec listwy ${kon} wyrównać ze spodem boku.` : `a koniec listwy ${kon} wyrównać z górną krawędzią boku.`;
        K.push({ tekst: `Przyrząd ${razem ? "obrócić o 180° na płasko i " : ""}przyłożyć do ${BOKU[pr.bok]} szafki, od wewnątrz. Krawędź listwy z podziałką docisnąć do przedniej krawędzi boku, ${opar}${pod}${wiel}`,
          stan: { listwa: Object.assign({ stol: 0 }, L) }, podswietl: pr.odn === "wieniec" ? ["nak" + jO] : ["listwa"], widok: { cel: "korpus", odl: pr.bok === 2 && w.wystaje > 60 ? 2000 : 1700, dol: pr.bok === 2 ? w.wystaje : 0 }, czas: razem ? 3200 : 2000 });
        if (!pi && pr.odn === "wieniec") K.push({ tekst: "Sprawdzić, czy nakładka leży na wieńcu dolnym na całej długości, bez szczeliny.", podswietl: ["nak" + jO], widok: { plk: jO, d: 160, odl: 700, przod: 0.5, gora: 0.05 } });
      }
      // punktowanie: od dołu, najpierw przy tej nastawie nakładki, na której nakładki już stoją
      const rob = pr.cele.map((c, i) => ({ c, j: pr.kto[i] })).filter(x => x.c.rob).sort((x, y) => x.c.k - y.c.k), nr = rob.map(x => x.c.k + 1);
      const i0 = Math.max(0, ust.findIndex(u => u.v === sv)), kol = ust.slice(i0).concat(ust.slice(0, i0));
      kol.forEach((u, ui) => {
        if (ui) { sv = u.v; K.push({ tekst: `Przyrząd zostaje przy boku. ${ile > 1 ? "Każdą nakładkę" : "Nakładkę"} przesunąć ${naN(sv)}`, stan: { plk: plk() }, podswietl: P.map((x, j) => x != null ? "nak" + j : null).filter(Boolean), odczytNak: { plk: rob[0].j }, widok: { plk: rob[0].j, d: sv + 60, odl: 420, przod: 0.5 } }); }
        const gdzie = rob.length === 1 ? `w ${WRZEDZIE[rob[0].c.q]} rzędzie nakładki${n > 1 ? ` szuflady ${nr[0]}` : ""}.` : `w nakładkach szuflad ${lista(nr)}. ${rob.map(x => `Szuflada ${x.c.k + 1} – ${RZAD[x.c.q]}`).join(", ").replace(/, Sz/g, ", sz")}.`;
        K.push({ tekst: `${BOK[pr.bok]}: punktakiem zaznaczyć ${txOtw(u.otw)} ${gdzie}${txWypada(u.otw)}`,
          rzedy: rob.map(x => ({ plk: x.j, r: rzadNak(x.c.q, pr.bok) })), punktuj: [].concat(...rob.map(x => u.otw.map(z => ({ plk: x.j, nak: [z.p, rzadNak(x.c.q, pr.bok)], kod: String(z.p) })))), widok: rob.length === 1 ? { plk: rob[0].j, d: 130 + sv / 2, odl: 650 + sv * 2, przod: 0.45 } : Object.assign({}, OGOL, sv > 40 ? { odl: OGOL.odl + sv * 2, sr: 70 + sv } : {}) });
      });
    });
    if (w.pk.poza.length) K.push({ tekst: txMiarka(w.pk.poza), widok: OGOL });
    const z = PR[PR.length - 1];
    K.push({ tekst: "Przyrząd zdjąć. Miejsca otworów prowadnic są zaznaczone na obu bokach.", stan: { listwa: { bok: z.bok, odn: "dol", stol: 1, dx: z.dx, ukryta: 1 }, oba: 1 }, widok: { cel: "korpus", odl: 1450, przod: 3, gora: 0.45, sg: 0.3 } });
    return K;
  }

  function scenariusz(dane, o) {
    const w = policz(dane, o);
    return { korpus: { H: o.H, Dg: dane.wspolne.glebokoscBoku, wien: w.wien }, plaskowniki: 3, kroki: w.przebiegi ? kroki(dane, o, w) : [], wynik: w, dwa: w.dwa.map(x => ({ d: x.d, typ: x.typ })), koniec: txKoniec };
  }
  window.KREATOR_SZUFLAD = { policz, scenariusz, wysokosci, wieniec, prowadnica, dwaOtwory, pokrycie, rozstaw, rzadNak, RZAD, WRZEDZIE, liX, lista, txMiarka, txOtw, txWypada, txKoniec, TX_LISTWA, TX_POKR, NAD, POL, ODST, AMIN, AMAX, VMAX };   // też dla szuflady-plaskownik.js i szuflady-front.js
})();
