// Kreator szuflad – wariant BEZ LISTWY: sam płaskownik z elementem uzupełniającym i stopką ustalającą C (Pan Adam 09.12, odpowiedź „B”).
// Jeden płaskownik, szuflada po szufladzie, najpierw pierwszy bok, potem drugi (ustawienia te same).
// Sposoby ustawienia wysokości (oś płaskownika od spodu korpusu):
//  - „przymiar”: element uzupełniający na zerach od strony spodu, oparty na wieńcu dolnym → wieniec + PRZ_KRAWEDZ (18 + 42 = 60);
//  - „krawedz”: płaskownik dolną krawędzią na wieńcu → wieniec + 17 (INSTRUKCJA §5: „płaskownik krawędzią na wieńcu”);
//  - „stopka”: stopka C, trzpień w otworze T (36 · 63 · 74 · 90 · 116 · 127) oparty o krawędź boku → T od spodu albo H − T;
//  - „miarka”: kreska ołówkiem na przedniej krawędzi boku, czubek otworu pomiarowego płaskownika na kresce.
//    dla szuflad poza zasięgiem przymiara i stopki (środkowe) – zaakceptowane przez Pana Adama 09.12 („Kreska ołówkiem – OK”).
// Kołki oparcia R1 i R2 (Ø5, X 41,5 płaskownika) opierają płaskownik o przednią krawędź boku, gdy nie ma stopki.
// Silnika nie zmieniamy: stopka, trzpień, kołki i kreska są dorysowane tutaj (nakładka na SILNIK.zaladuj / SILNIK.idz).
(function () {
  "use strict";
  const D = window.PRZYMIAR_D, SZ = D.SZ, JOIN = D.JOIN, END = D.END, FACE_Z = -D.FACE;
  const T_STOPKI = [36, 63, 74, 90, 116, 127];            // otwory trzpienia stopki C v2 (TABELA USTAWIEŃ §5a)
  const POL_PLK = SZ.W / 2;                                // 17 – od krawędzi płaskownika do osi
  const BOKU = { 1: "prawego boku", 2: "lewego boku" };
  const fmt = v => { const n = Math.round(v); return isNaN(n) ? String(v) : String(n || 0); };     // v72 (Pan Adam): w meblarstwie pełne mm – bez połówek i dziesiątych (geometria bez zmian)
  const KS = () => window.KREATOR_SZUFLAD;

  function system(dane, o) {
    const prod = dane.producenci.find(p => p.id === o.prod);
    return prod.systemy.find(x => x.id === o.sys) || prod.systemy[0];
  }

  const txPoza = p => `${p.length === 1 ? "Otwór" : "Otwory"} ${p.map(fmt).join(" i ")} mm od przedniej krawędzi zaznaczyć miarką na obu bokach – poza zasięgiem przyrządu.`;

  // ---------- obliczenia ----------
  // zp („przez przymiar”): szuflady wewnętrzne albo otwór spoza rzędu płaskownika – wtedy WSZYSTKIE otwory punktujemy przez
  // element uzupełniający, a jego otwory leżą PRZ_OFF (25) od osi płaskownika: przymiar „od góry” → otwory 25 wyżej, „od spodu” → niżej.
  // Szuflada 1: płaskownik krawędzią na wieńcu (oś 18 + 17 = 35), przymiar od góry → otwory 35 + 25 = 60 (INSTRUKCJA §5, „oś 42”).
  // d.h = wysokość otworów (oś prowadnicy), d.a = oś płaskownika, d.side = strona przymiara ("dol" | "gora" | null).
  function policz(dane, o) {
    const W = dane.wspolne, H = o.H, sz = o.szczelina != null ? o.szczelina : W.szczelina.mm, gz = k => o.szczeliny && o.szczeliny[k] != null ? o.szczeliny[k] : sz, sd = o.szczelinaDol != null ? o.szczelinaDol : sz, off = W.osNadDolemFrontu.mm, wien = W.gruboscWienca.mm;
    const piny = o.tryb === "piny", tol = piny ? W.tolerancjaBazy.mm : 0.5;
    const sys = system(dane, o), hSys = sys.wysokosc && sys.wysokosc.mm ? wien + sys.wysokosc.mm : null;
    const KR = window.SILNIK.PRZ_KRAWEDZ, OFF = window.SILNIK.PRZ_OFF, hPrz = wien + KR, hKraw = wien + POL_PLK;
    const nl = sys.prowadnice.find(p => p.nl === o.nl) || sys.prowadnice[0];
    const wew = o.rodzaj !== "zew", cof = wew ? (o.cofniecie || 0) : 0;
    const fd = wew ? dane.wspolne.gruboscWienca.mm + sd : sd;     // 15.12: front wewnętrzny między wieńcami
    const dwa = KS().dwaOtwory(nl).map(x => ({ d: x.d, typ: x.typ, t: x.d + cof }));
    const zp = wew || dwa.some(x => !KS().PLK_SIATKA(x.t));
    const hPin = zp ? hKraw + OFF : hPrz;                 // szuflada 1 bez mierzenia (obie = 60 przy wieńcu 18)
    const n = o.fronty.length, maFronty = o.fronty.every(f => f > 0);
    const ostrz = [], info = [];
    let hs;
    if (piny) {
      if (maFronty) { let d = fd; hs = o.fronty.map((f, k) => { const h = d + off; d += f + gz(k); return h; }); }
      else hs = n === 1 ? [hPin] : n === 2 ? [hPin, H - 90] : [hPin, (hPin + H - 90) / 2, H - 90];
      hs[0] = hPin;
      if (hSys && hSys > hPin + 0.5)
        ostrz.push(`${sys.nazwa} wymaga osi co najmniej ${fmt(hSys)} mm od spodu, a ustawienie od wieńca daje ${fmt(hPin)} mm. W takim przypadku wybrać sposób „Listwa z podziałką”.`);
      if (hSys && hSys < hPin - 0.5)
        info.push(`Szuflada 1 jest ${fmt(hPin - hSys)} mm wyżej niż w katalogu ${sys.nazwa} (${fmt(hSys)} mm od spodu). Front jedzie razem z szufladą – otwory we froncie wyznacza pomiar w części „Front”.`);
    } else {
      const h1 = hSys || fd + off, odFrontu = h1 - fd;
      let d = fd; hs = o.fronty.map((f, k) => { const h = d + odFrontu; d += f + gz(k); return h; });
      if (wew && d - sz > H - wien) ostrz.push(`Fronty razem ze szczelinami sięgają ${fmt(d - sz)} mm od spodu, a wieniec górny zaczyna się na ${fmt(H - wien)} mm. Zmniejszyć wysokości frontów.`);
      else if (!wew && !(o.szafka && o.szafka.typ === "poch") && d - sz > H) ostrz.push(`Fronty razem ze szczelinami (${fmt(d)} mm) są wyższe niż korpus (${H} mm).`);
      info.push(`Oś szuflady 1: ${fmt(h1)} mm od spodu${hSys ? ` (${sys.nazwa}: ${fmt(sys.wysokosc.mm)} mm nad wieńcem ${wien} mm)` : ""}. Każda kolejna szuflada ${fmt(odFrontu)} mm nad dolną krawędzią swojego frontu.`);
    }
    // możliwe ustawienia (kolejność = pierwszeństwo przy równej odległości)
    const zP = (base, a) => zp ? [Object.assign({}, base, { a, side: "gora", h: a + OFF }), Object.assign({}, base, { a, side: "dol", h: a - OFF })]
                                : [Object.assign({}, base, { a, side: null, h: a })];
    function kandydaci(k) {
      let c = [];
      if (k === 0) {
        if (!zp) c.push({ m: "przymiar", a: hPrz, side: "dol", h: hPrz });
        c = c.concat(zp ? [{ m: "krawedz", a: hKraw, side: "gora", h: hKraw + OFF }] : []);
        T_STOPKI.forEach(T => c = c.concat(zP({ m: "stopka", od: "dol", T }, T)));
        if (!zp) c.push({ m: "krawedz", a: hKraw, side: null, h: hKraw });
      }
      T_STOPKI.forEach(T => c = c.concat(zP({ m: "stopka", od: "gora", T }, H - T)));
      return c;
    }
    // 12.12 (zgłoszenie Pana Adama): płaskownik ani element uzupełniający nie mogą wejść w wieniec dolny / górny
    const PW2 = window.PRZYMIAR_D.SZ.W / 2, sufit = H - wien;
    const miesci = c => c.a - PW2 >= wien - 0.01 && c.a + PW2 <= sufit + 0.01
      && (c.side !== "dol" || c.a - KR >= wien - 0.01) && (c.side !== "gora" || c.a + KR <= sufit + 0.01);
    const szuflady = hs.map((h, k) => {
      const ok = kandydaci(k).filter(c => Math.abs(c.h - h) <= tol + 1e-9 && miesci(c));
      ok.sort((a, b) => Math.abs(a.h - h) - Math.abs(b.h - h));
      const mk = zp ? [{ m: "miarka", h, a: h - OFF, side: "gora" }, { m: "miarka", h, a: h + OFF, side: "dol" }].find(miesci) : null;
      if (!ok[0] && !(zp ? mk : miesci({ a: h, side: null }))) ostrz.push(`Szuflada ${k + 1}: oś ${fmt(h)} mm jest za blisko wieńca – płaskownik się nie zmieści. Zmienić wysokości frontów.`);
      const u = ok[0] || mk || { m: "miarka", h, a: zp ? h - OFF : h, side: zp ? "gora" : null };
      return Object.assign(u, { k, front: o.fronty[k] || 0, baza: null });
    });
    const mk = szuflady.filter(d => d.m === "miarka"), lista = a => a.length === 1 ? a[0] : a.slice(0, -1).join(", ") + " i " + a[a.length - 1];
    if (mk.length) info.push(`${mk.length === 1 ? "Szuflada" : "Szuflady"} ${lista(mk.map(d => d.k + 1))} (${lista(mk.map(d => fmt(d.h)))} mm od spodu) ${mk.length === 1 ? "jest" : "są"} poza zasięgiem elementu uzupełniającego i stopki C. Wysokość zaznaczyć kreską ołówkiem na przedniej krawędzi boku, a kreskę ustawić w wierzchołku rombu (otworze pomiarowym płaskownika).`);
    const gora = szuflady.find(d => d.m === "stopka" && d.od === "gora");
    if (gora) info.push(`Szuflada ${gora.k + 1}: trzpień stopki opiera się o górną krawędź boku. Jeśli wieniec górny leży na bokach i zasłania ich górne krawędzie, zaznaczyć wysokość kreską ołówkiem.`);
    if (zp) info.push(`${wew ? `Szuflady wewnętrzne – otwory cofnięte o ${fmt(cof)} mm` : "Otwory spoza rzędu płaskownika"}: wszystkie otwory są zaznaczane przez element uzupełniający. Jego otwory leżą ${fmt(OFF)} mm od osi płaskownika, dlatego płaskownik stoi o tyle niżej albo wyżej niż oś szuflady.`);
    // przymiar wzdłuż głębokości: kreska 0 na v, otwór p → v + p od przedniej krawędzi
    let pk = null;
    if (zp) {
      const PD = Object.keys(dane.kodyPrzymiaru).map(Number).sort((a, b) => a - b);
      pk = KS().pokrycie(dwa.map(x => x.t), PD, KS().vmaxPrzymiaru());
      if (pk.poza.length) info.push(txPoza(pk.poza));
    }
    const strP = d => d.side ? ` Element uzupełniający od strony ${d.side === "gora" ? "góry" : "spodu"} korpusu${zp ? `, otwory ${fmt(d.h)} mm od spodu` : ""}.` : "";
    const opis = d => (d.m === "przymiar" ? `element uzupełniający na wieńcu dolnym, oś ${fmt(d.h)} mm`
      : d.m === "krawedz" ? `płaskownik krawędzią na wieńcu dolnym, oś płaskownika ${fmt(d.a)} mm`
      : d.m === "stopka" ? `stopka C, trzpień w otworze T${d.T} oparty o ${d.od === "gora" ? "górną" : "dolną"} krawędź boku`
      : `kreska ołówkiem ${fmt(d.a)} mm od spodu, w wierzchołku rombu płaskownika`) + (d.m === "przymiar" ? "" : strP(d));
    // 17.12 (plan „fronty z pomiaru”, pkt 2): oś prowadnicy poza frontem – przy tym położeniu frontu prowadnica nie wychodzi
    if (o.fronty && o.fronty.length) { let d = (wew ? wien : 0) + sd;
      o.fronty.forEach((f, k) => { const x = szuflady[k]; if (x && (x.h < d || x.h > d + f)) ostrz.push(`Szuflada ${k + 1}: oś prowadnicy ${fmt(x.h)} mm nie wypada w jej froncie (front od ${fmt(d)} do ${fmt(d + f)} mm) – przy tym położeniu frontu prowadnica nie wychodzi.`); d += f + gz(k); }); }
    const boki = { 1: szuflady.map(d => ({ k: d.k, odn: "dol", s: d.h, opis: opis(d).trim() })), 2: null };
    boki[2] = boki[1];
    return { szuflady, boki, ostrz, info, wew, zp, pk, dwa, cof, sys, komplet: null, plaskownik: true,
      podpis: "Jeden płaskownik, szuflada po szufladzie. Czarny pas – element uzupełniający, ciemny pas z białym kółkiem – stopka C z trzpieniem, pomarańczowa kreska – kreska ołówkiem. Wymiary od spodu korpusu do osi prowadnicy." };
  }

  // ---------- kroki ----------
  function kroki(dane, o, w) {
    const zp = w.zp, OFF = window.SILNIK.PRZ_OFF;
    const typOtw = x => x && x.typ === "opc" ? " – opcjonalny" : x && x.typ === "b" ? " – pod wkręt do płyty" : "";
    const kody = zp ? [] : w.dwa.map(x => ({ kod: dane.kodyPlaskownika[x.t], d: x.t, typ: typOtw(x) }));
    const opisOtw = kody.map(x => `${x.kod} (${fmt(x.d)} mm od przedniej krawędzi${x.typ})`).join(" i ");
    const ust = zp ? w.pk.ust : [];
    let curV = ust.length ? ust[0].v : 0;        // przymiar zostaje na ostatnim ustawieniu – kolejna szuflada zaczyna od niego
    const K = [], n = w.szuflady.length;
    const lf = (bok, h) => bok === 1 ? h : JOIN - h;            // oś płaskownika w układzie przyrządu
    const wariant = (bok, side) => (side === "dol") === (bok === 1) ? "A" : "B";   // „A” = otwory przymiara po stronie mniejszego X
    let kreski = [];
    const st = (bok, d, extra) => Object.assign({
      listwa: { bok, odn: "dol", stol: 1 },
      plk: [{ on: 1, s: lf(bok, d.a), prz: d.side ? wariant(bok, d.side) : 0, setv: d.m === "przymiar" ? 0 : curV }],
      kolki: d.m === "stopka" ? 0 : 1,
      stopka: d.m === "stopka" ? { on: 1, T: d.T, kier: (bok === 1 ? 1 : -1) * (d.od === "gora" ? 1 : -1) } : { on: 0 },
      kreski: kreski.slice(),
    }, extra || {});
    const wPunkt = (d, y) => Object.assign({ plk: 0, d: y, odl: 650, przod: 0.45 }, d.a > o.H - 180 ? { gora: -0.12 } : {});      // pod wieńcem górnym – kamera lekko od dołu
    const wPlk = (d, odl) => ({ plk: 0, d: 60, odl: odl || 520, przod: 0.6 });

    [1, 2].forEach(bok => {
      if (bok === 2) K.push({ tekst: w.szuflady.some(d => d.side) ? "Płaskownik obrócić do lewego boku szafki. Ustawienia są takie same, a element uzupełniający pozostaje po tej samej stronie szafki co przy prawym boku." : "Płaskownik obrócić do lewego boku szafki. Ustawienia są takie same jak przy prawym boku.",
        stan: st(2, w.szuflady[n - 1]), widok: { cel: "korpus", odl: 1700 }, czas: 2400 });
      w.szuflady.forEach((d, i) => {
        const pd = i ? w.szuflady[i - 1] : bok === 2 ? w.szuflady[n - 1] : null, prev = pd ? pd.m : null;
        const zStopki = prev === "stopka" && d.m !== "stopka" ? "Stopkę C zdjąć. " : "";
        const mialPrz = !!(pd && pd.side), mialKol = prev && prev !== "stopka";
        const nr = n === 1 ? "szuflady" : `szuflady ${d.k + 1}`;
        const zdejmijPrz = mialPrz && !d.side ? "Element uzupełniający zdjąć. " : "";
        const zalozPrz = d.side && d.m !== "przymiar"
          ? (mialPrz && pd.side === d.side ? "" : `Element uzupełniający ${mialPrz ? "przełożyć na stronę" : "przykręcić do płaskownika od strony"} ${d.side === "gora" ? "góry" : "spodu"} szafki, kreskę 0 ustawić na ${fmt(curV)} mm. `) : "";
        const otwTxt = zp ? ` Otwory wypadają ${fmt(d.h)} mm od spodu – to oś ${nr}.` : ` Oś ${nr} wypada ${fmt(d.h)} mm od spodu korpusu.`;
        const przyloz = (tekst, widok) => K.push({ tekst, stan: { listwa: { bok, odn: "dol", stol: 0 } }, podswietl: d.side ? ["prz0"] : ["plk0"], widok, czas: 2000 });
        if (d.m === "przymiar") {
          K.push({ tekst: `${zStopki}Element uzupełniający przykręcić do płaskownika od strony spodu szafki, kreskę 0 ustawić na 0 mm. Trzpienie Ø5 włożyć w otwory U17 i U18 płaskownika.`,
            stan: st(bok, d), podswietl: ["prz0"], widok: wPlk(d), czas: 1800 });
          przyloz(`Płaskownik przyłożyć do ${BOKU[bok]} szafki. Trzpienie docisnąć do przedniej krawędzi boku, a element uzupełniający oprzeć na wieńcu dolnym. Oś ${nr} wypada ${fmt(d.h)} mm od spodu korpusu.`,
            { plk: 0, d: 100, odl: 800, przod: 0.5, gora: 0.05 });
        } else if (d.m === "krawedz") {
          K.push({ tekst: `${zStopki}${zdejmijPrz}${zalozPrz}Trzpienie Ø5 włożyć w otwory U17 i U18 płaskownika.`, stan: st(bok, d), podswietl: d.side ? ["prz0"] : ["plk0"], widok: wPlk(d) });
          przyloz(`Płaskownik przyłożyć do ${BOKU[bok]} szafki. Trzpienie docisnąć do przedniej krawędzi boku, a dolną krawędź płaskownika oprzeć na wieńcu dolnym.${otwTxt}`, { plk: 0, d: 100, odl: 800, przod: 0.5, gora: 0.05 });
        } else if (d.m === "stopka") {
          const gora = d.od === "gora", kraw = gora ? "górną" : "dolną", odStr = gora ? "góry" : "spodu";
          const tx = (bok === 1 ? 1 : -1) * (gora ? 1 : -1) * (d.T + 2.5);
          K.push({ tekst: `${zdejmijPrz}${mialKol ? "Trzpienie wyjąć z otworów U17 i U18. " : ""}${prev === "stopka" ? "" : "Płaskownik włożyć w stopkę C i przykręcić. "}Trzpień włożyć w otwór T${d.T} stopki, od strony ${odStr} szafki. ${zalozPrz}`.trim(),
            stan: st(bok, d), widok: { plk: 0, d: -20, odl: 700, przod: 0.6 },
            otwory: [{ lf: [lf(bok, d.a) + tx, END - 4, 3], kod: "T" + d.T, duzy: true }], czas: 1800 });
          przyloz(`Płaskownik ze stopką przyłożyć do ${BOKU[bok]} szafki. Stopkę docisnąć do przedniej krawędzi boku, a trzpień oprzeć o ${kraw} krawędź boku.${otwTxt}`, { plk: 0, d: -10, odl: 900, przod: 0.6, gora: 0.05 });
        } else {
          kreski = kreski.concat([{ bok, h: d.a }]);
          K.push({ tekst: `${zStopki}Na przedniej krawędzi ${BOKU[bok]} zaznaczyć ołówkiem kreskę ${fmt(d.a)} mm od spodu boku. ${zdejmijPrz}${zalozPrz}${!mialKol ? "Trzpienie Ø5 włożyć w otwory U17 i U18 płaskownika." : ""}`.trim(),
            stan: st(bok, d), widok: { cf: [d.a, 20, bok === 1 ? FACE_Z : FACE_Z + 564], odl: 560, przod: 1.3, gora: 0.1 },
            napisy: [{ t: `kreska ${fmt(d.a)} mm`, cf: [d.a + 12, 20, bok === 1 ? FACE_Z : FACE_Z + 564], cls: "odczyt" }], czas: 1800 });
          przyloz(`Płaskownik przyłożyć do ${BOKU[bok]} szafki, a trzpienie docisnąć do przedniej krawędzi boku. Kreskę ustawić w wierzchołku rombu (otworze pomiarowym płaskownika).${zp ? otwTxt : ` To oś ${nr}.`}`, { plk: 0, d: -30, odl: 420, przod: 0.6, gora: 0.05 });
        }
        const bokTxt = `${n === 1 ? "" : `szuflada ${d.k + 1}, `}${bok === 1 ? "prawy" : "lewy"} bok`;
        if (kody.length) K.push({ tekst: `Punktakiem zaznaczyć ${kody.length === 1 ? "otwór" : "otwory"} ${opisOtw} (${bokTxt}).`,
          punktuj: kody.map(k => ({ plk: 0, d: k.d, kod: k.kod })), widok: wPunkt(d, 120) });
        const i0 = Math.max(0, ust.findIndex(u => Math.abs(u.v - curV) < 0.01));
        ust.slice(i0).concat(ust.slice(0, i0)).forEach((u, ui) => {
          if (ui) K.push({ tekst: `Element uzupełniający przesunąć tak, aby kreska 0 znalazła się przy ${fmt(u.v)} mm na podziałce płaskownika. Następnie dokręcić śruby.`,
            stan: { plk: [{ setv: u.v }] }, podswietl: ["prz0"], widok: { plk: 0, d: u.v + 60, odl: 420, przod: 0.5 } });
          curV = u.v;
          const kp = u.otw.map(z => ({ kod: dane.kodyPrzymiaru[z.p], p: z.p, t: z.t, typ: typOtw(w.dwa.find(x => Math.abs(x.t - z.t) < 0.01)) }));
          K.push({ tekst: `Punktakiem zaznaczyć ${kp.length === 1 ? "otwór" : "otwory"} elementu uzupełniającego ${kp.map(x => `${x.kod} (${x.p ? fmt(x.p) + " mm od kreski 0" : "przy kresce 0"}${x.typ})`).join(" i ")} (${bokTxt}). ${kp.length === 1 ? "Wypada" : "Wypadają"} na ${kp.map(x => fmt(x.t)).join(" i ")} mm od przedniej krawędzi.`,
            punktuj: kp.map(x => ({ plk: 0, d: x.p, kod: x.kod, prz: 1 })), widok: wPunkt(d, u.v + 120) });
        });
      });
    });
    if (zp && w.pk.poza.length) K.push({ tekst: txPoza(w.pk.poza), widok: { cel: "korpus", odl: 1700 } });
    K.push({ tekst: "Płaskownik zdjąć. Miejsca otworów prowadnic są zaznaczone na obu bokach.",
      stan: { listwa: { bok: 2, odn: "dol", stol: 1, ukryta: 1 }, oba: 1 }, widok: { cel: "korpus", odl: 1450, przod: 3, gora: 0.45, sg: 0.3 } });
    return K;
  }

  function scenariusz(dane, o) {
    const w = policz(dane, o);
    const kr = kroki(dane, o, w);
    w.rysunek = rysunek(w, o.H, dane.wspolne.gruboscWienca.mm);
    return { korpus: { H: o.H, Dg: dane.wspolne.glebokoscBoku }, plaskowniki: 1, bezListwy: true, kroki: kr, wynik: w, dwa: w.dwa.map(x => ({ d: x.d, typ: x.typ })) , koniec: "Miejsca otworów są zaznaczone. Nawiercić otwory i przykręcić prowadnice według instrukcji producenta." };
  }

  // ---------- rysunek wyniku (SVG) ----------
  const OR = "#e8761b", CZ = "#1a1a1a", SZR = "#8a837c", DREWNO = "#f3e3cc";
  const r = (x, y, w, h, f, s, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.4}"/>`;
  const l = (x1, y1, x2, y2, s, sw, da) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s || CZ}" stroke-width="${sw || 1.4}"${da ? ` stroke-dasharray="${da}"` : ""}/>`;
  const t = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,Arial" font-size="${(o && o.fs) || 11}" font-weight="${(o && o.fw) || 600}" fill="${(o && o.c) || CZ}" text-anchor="${(o && o.a) || "middle"}">${s}</text>`;
  function rysunek(w, H, wien) {
    const PX = 0.5, top = 20, yOf = h => top + (H - h) * PX, sx = 112, KR = window.SILNIK.PRZ_KRAWEDZ;
    let b = r(sx, top, 120, H * PX, DREWNO, CZ, 1.6) + t(sx + 60, top - 6, "bok szafki", { fs: 11, c: SZR, fw: 500 });
    b += r(sx, yOf(wien), 120, wien * PX, "#e7d2b2", SZR, 1) + t(sx + 60, yOf(4), "wieniec dolny", { fs: 9, c: SZR, fw: 500 });
    w.szuflady.forEach((d, k) => {
      const y = yOf(d.h), ya = yOf(d.a);
      if (d.m === "stopka") b += r(sx - 22, ya - 165 * PX, 22, 330 * PX, "#3a3a3a", CZ, 1) +
        `<circle cx="${sx - 4}" cy="${d.od === "gora" ? yOf(H) - 2.5 : yOf(0) + 2.5}" r="2.6" fill="#fff" stroke="${CZ}" stroke-width="1.2"/>`;
      b += r(sx - 22, ya - 17 * PX, 128, 34 * PX, "#f4f5f7", CZ, 1.3);
      if (d.side === "dol") b += r(sx + 10, ya + 17 * PX, 80, (KR - 17) * PX, "#2b2b2b", CZ, 1);
      if (d.side === "gora") b += r(sx + 10, ya - KR * PX, 80, (KR - 17) * PX, "#2b2b2b", CZ, 1);
      if (w.zp) b += l(sx + 14, y, sx + 86, y, OR, 1.6, "4 2");
      if (d.m === "miarka") b += l(sx - 8, ya, sx + 18, ya, OR, 2.4);
      b += l(sx - 50 + k * 14, y, sx - 24, y, SZR, 0.8, "3 2");
      b += l(sx - 50 + k * 14, y, sx - 50 + k * 14, yOf(0), OR, 1.4);
      b += t(sx + 128, y - 2, `Szuflada ${k + 1}`, { a: "start", fs: 12, fw: 800, c: OR });
      b += t(sx + 128, y + 12, `${fmt(d.h)} mm od spodu`, { a: "start", fs: 11 });
      b += t(sx + 128, y + 25, (d.m === "przymiar" ? "element uzupełniający na wieńcu" : d.m === "krawedz" ? "płaskownik na wieńcu" : d.m === "stopka" ? `stopka C, trzpień T${d.T}` : `kreska ołówkiem ${fmt(d.a)} mm`) + (w.zp ? ", otwory przez element" : ""), { a: "start", fs: 9.5, c: SZR, fw: 500 });
    });
    b += t(sx - 30, yOf(0) + 16, "od spodu korpusu", { fs: 10, c: SZR, fw: 500 });
    return `<svg class="rysunek" viewBox="0 0 400 ${H * PX + 50}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${b}</svg>`;
  }
  // miniatura kafelka: płaskownik z elementem uzupełniającym i stopką (bez listwy)
  function obrazek() {
    let b = r(18, 40, 70, 12, "#f1f2f4", CZ, 1.3) + r(26, 52, 44, 8, "#2b2b2b", CZ, 1);
    b += r(8, 14, 10, 64, "#3a3a3a", CZ, 1) + `<circle cx="13" cy="8" r="3" fill="#fff" stroke="${CZ}" stroke-width="1.2"/>`;
    [30, 46, 62, 78].forEach(x => b += `<circle cx="${x}" cy="46" r="2" fill="#fff" stroke="${CZ}" stroke-width="1"/>`);
    return `<svg class="mini" viewBox="0 0 100 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${b}</svg>`;
  }

  // ---------- dodatki 3D: stopka C v2, trzpień, kołki R1/R2, kreska ołówkiem ----------
  const BLK = () => new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.7 });
  const POM = () => new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.5 });
  const STL = () => new THREE.MeshStandardMaterial({ color: 0xb9bec5, metalness: 0.75, roughness: 0.3 });
  const box = (x0, y0, z0, x1, y1, z1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return o; };
  const cylY = (r_, y0, y1, x, z, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r_, r_, y1 - y0, 20), m); o.position.set(x, (y0 + y1) / 2, z); return o; };
  const cylZ = (r_, z0, z1, x, y, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r_, r_, z1 - z0, 20), m); o.rotation.x = Math.PI / 2; o.position.set(x, y, (z0 + z1) / 2); return o; };
  let X = null;   // {stopka, trzpien, kolki, kreski}
  function zbuduj() {
    const dbg = window.SILNIK.debug(), g = dbg.plk[0] && dbg.plk[0].g; if (!g) return;
    const b = BLK(), half = 165, gap = POL_PLK + 0.1;
    const stopka = new THREE.Group();
    stopka.add(box(-half, END, FACE_Z - 10, half, 0, FACE_Z, b));                        // płyta 330 × 44 × 10 przed przednią krawędzią boku
    stopka.add(box(-half, END, FACE_Z, -gap, 0, FACE_Z + 5, b));                         // ścianki korytka
    stopka.add(box(gap, END, FACE_Z, half, 0, FACE_Z + 5, b));
    const trzpien = new THREE.Group(), pm = POM();
    trzpien.add(cylY(2.45, END, 10, 0, FACE_Z - 5, pm));                                // Ø4,9, wystaje 10 za krawędź bazową, oś 5 pod licem boku
    trzpien.add(cylY(4, END - 10, END, 0, FACE_Z - 5, pm));                             // łeb Ø8 × 10 od zewnątrz
    stopka.add(trzpien);
    const kolki = new THREE.Group(), sm = STL();
    SZ.KOLKI.forEach(([xx, yy]) => kolki.add(cylZ(2.45, FACE_Z - 12, FACE_Z + SZ.T + 3, POL_PLK - yy, END + xx, sm)));
    g.add(stopka); g.add(kolki);
    const kreski = new THREE.Group(); dbg.root.add(kreski);
    X = { stopka, trzpien, kolki, kreski };
  }
  function zastosuj(st) {
    if (!X) return;
    const s = st.stopka || {};
    X.stopka.visible = !!s.on;
    if (s.on) X.trzpien.position.x = s.kier * (s.T + 2.5);
    X.kolki.visible = !!st.kolki;
    while (X.kreski.children.length) X.kreski.remove(X.kreski.children[0]);
    (st.kreski || []).forEach(k => {
      const z = k.bok === 2 ? FACE_Z + 564 - 0.3 : FACE_Z + 0.3;
      X.kreski.add(box(k.h - 0.6, 0, z - 0.1, k.h + 0.6, 40, z + 0.1, new THREE.MeshBasicMaterial({ color: 0x333333 })));
      const z0 = k.bok === 2 ? FACE_Z + 564 : FACE_Z - 18;                       // 17.12: kreska na przedniej krawędzi boku (jak w tekście), przez całą grubość
      X.kreski.add(box(k.h - 0.6, -0.4, z0, k.h + 0.6, 0.2, z0 + 18, new THREE.MeshBasicMaterial({ color: 0x333333 })));
    });
  }
  function nakladka() {
    const S = window.SILNIK; if (!S || S._plaskownik) return; S._plaskownik = true;
    const zal = S.zaladuj, idz = S.idz;
    S.zaladuj = function (scen) {
      const nk = zal.apply(S, arguments), dbg = S.debug();
      if (X) { X.kreski.parent && X.kreski.parent.remove(X.kreski); X = null; }
      dbg.gL.visible = dbg.gP.visible = !scen.bezListwy;
      if (scen.bezListwy) { zbuduj(); zastosuj({}); }
      return nk;
    };
    S.idz = function (i) {
      const r_ = idz.apply(S, arguments);
      if (X) zastosuj(S.debug().states[r_] || {});
      return r_;
    };
  }
  nakladka();

  window.KREATOR_PLASKOWNIK = { policz, scenariusz, obrazek };
})();
