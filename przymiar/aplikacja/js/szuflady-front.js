// Dział „Szuflady” – instrukcja interaktywna montażu FRONTU szuflady na przymiarze v21 (tabela T3, 24.12).
// Silnik frontów (js/fronty-silnik.js), ułożenie „plk”: front leży licem do dołu, listwa z uchwytami leży obok niego, krawędzią
// z podziałką przy bocznej krawędzi frontu, bolce wyjęte. Na froncie z uchwytami leżeć nie może: blaszka uchwytu jest 3 mm niżej niż spód listwy.
//  – wierzchołek rombu na podziałce listwy = środek nakładki od dolnej krawędzi frontu; koniec listwy równo z tą krawędzią;
//  – otwory co 32 mm: dolny i górny rząd nakładki, co 16 mm: środkowy i górny, pojedynczy: dolny;
//  – otwór 16 (albo 5) nakładki wypada w odległości otworów od bocznej krawędzi frontu;
//  – najpierw prawa krawędź, potem przyrząd obrócony o 180° na płasko do lewej; na to czeka drugi uchwyt (odczyt 686 − pierwszy).
// Wszystkie liczby w pełnych mm.
(function () {
  "use strict";
  const V = window.PRZYMIAR_V21, KS = window.KREATOR_SZUFLAD, JOIN = V.JOIN, fmt = v => String(Math.round(v) || 0), duza = t => t[0].toUpperCase() + t.slice(1);
  const POPR = { "-16": 0, 0: 1, 16: 2 };      // kolejność rzędów od dołu
  // nakładka: otwór 16 albo 5 na odległość c od bocznej krawędzi
  function element(c) { const p = [16, 5].find(x => c - x >= 0 && c - x <= KS.VMAX); return p ? { p, setv: c - p } : null; }
  // ustawienia uchwytu od dołu: {a – środek nakładki od dolnej krawędzi, otw: [{h, o}]}; o – o ile mm nad środkiem
  function polozenia(hs) {
    let rest = hs.slice().sort((a, b) => a - b); const w = [], ok = a => a >= KS.AMIN && a <= KS.AMAX;
    while (rest.length) {
      const h = rest[0], opc = [h + 16, h, h - 16].filter(ok).map((a, i) => ({ a, i, otw: rest.filter(x => Math.abs(x - a) === 16 || x === a).map(x => ({ h: x, o: x - a })) }));
      if (!opc.length) return null;
      const m = Math.max(...opc.map(x => x.otw.length)), dobre = opc.filter(x => x.otw.length === m);
      const b = m === 2 && dobre.find(x => x.a === h) || dobre[0];      // co 16 mm – środkowy i górny rząd (T3)
      w.push(b); rest = rest.filter(x => !b.otw.some(z => z.h === x));
    }
    return w;
  }
  // hs – wysokości otworów od dołu frontu (pełne mm), c – od bocznej krawędzi
  function ustawienia(hs, c) {
    const el = element(c), pol = polozenia(hs);
    let pr = null;
    if (el && pol) { const st = { lo: KS.AMIN, hi: KS.AMAX };
      const cele = [1, 2].map(nr => pol.map((x, k) => Object.assign({ nr, x, cele: [{ k, a: nr === 1 ? x.a : JOIN - x.a }] }, st)));
      pr = [].concat(...cele); const r = KS.rozstaw(pr, [0, 2]); if (r) pr.forEach((p, i) => Object.assign(p, r[i])); else pr = null; }
    const powod = !el ? `Odległość ${fmt(c)} mm od bocznej krawędzi jest poza zasięgiem nakładki.` : !pol || !pr ? "Ta wysokość otworu jest poza zasięgiem listwy." : null;
    return { el, pol, pr, powod };
  }

  function scenariusz({ hf, W, hs, c, nazwa, inne }) {      // nazwa: „front 1”; inne: „froncie 2” (ten sam układ otworów)
    const U = ustawienia(hs, c); if (U.powod) return null;
    const el = U.el, PR = U.pr, K = [], k = o => K.push(o), ID = ["plk", "plk3", "plk2"], NAK = ["nak", null, "nak2"];
    let P = PR[0].P.slice();
    const kat = (nr, on) => ({ czesc: "listwa", tryb: "plk", hak: nr === 2 ? 1 : 0, x0: nr === 2 ? JOIN : 0, u0: 0, on: on ? 1 : 0, obok: on ? 0 : 1 });
    const S = (j, x) => j === 2 ? JOIN - x : x, uch = (j, x, dod) => ({ [ID[j]]: Object.assign(x == null ? { on: 0 } : { on: 1, s: S(j, x), wsun: 0 }, j === 1 ? { setv: el.setv } : {}, dod || {}) });
    const start = el.setv < 30 ? el.setv + 40 : el.setv - 30, naL = (x, odl) => ({ kf: [x, 30], odl: odl || 520 });
    const od = (j, nr) => nr === 1 ? P[j] : JOIN - P[j];
    const ktory = (j, nr) => { const l = [0, 1, 2].filter(i => P[i] != null).sort((a, b) => od(a, nr) - od(b, nr)), i = l.indexOf(j); return l.length === 1 ? 0 : i === 0 ? 1 : i === l.length - 1 ? 3 : 2; };
    const NAKL = ["W nakładce", "W nakładce bliższej dolnej krawędzi frontu", "W środkowej nakładce", "W nakładce dalszej od dolnej krawędzi frontu"], UCHW = ["Uchwyt", "Uchwyt bliższy dolnej krawędzi frontu", "Środkowy uchwyt", "Uchwyt dalszy od dolnej krawędzi frontu"];
    const wid = (nr, u) => ({ u, v: nr === 1 ? c + 40 : W - c - 40, odl: 560 }), calyF = nr => ({ u: Math.max(hf, 560) / 2, v: W / 2 + (nr === 2 ? 110 : -110), odl: 1950 });      // front i listwa obok niego, także na telefonie
    const st0 = { kat: kat(1, 0), plk: { on: 0, s: 60 }, plk2: { on: 0, s: 60 }, plk3: { on: 0, s: JOIN / 2 }, prz: { on: 1, setv: start }, prz2: { on: 1, setv: start } };
    k({ tekst: `${duza(nazwa || "front")} położyć licem do dołu. ${KS.TX_LISTWA}${inne ? ` Te same punkty zaznaczyć potem na ${inne}.` : ""}`, stan: st0, podswietl: ["listwa"], widok: calyF(1) });
    const p1 = PR[0].kto[0], p2 = [0, 2].find(j => j !== p1 && P[j] != null), druga = p2 != null && PR.find(p => p.nr === 2 && p.kto[0] === p2);
    [0, 1, 2].filter(j => P[j] != null).forEach(j => { const x = P[j], opis = `nasunąć na listwę tak, aby wierzchołek rombu wskazywał ${fmt(x)} na podziałce listwy ${KS.liX(x)}. ${KS.TX_POKR}`, ws = uch(j, x, { wsun: 1 });
      if (j === p1 || (j === p2 && druga)) k({ tekst: `Uchwyt z płaskownikiem do ${j === p1 ? "prawej" : "lewej"} krawędzi frontu ${opis}`, stan: ws, podswietl: [ID[j]], [j ? "odczyt2" : "odczyt"]: fmt(x), widok: naL(x) });
      else k({ tekst: `Uchwyt, który nie pracuje, nasunąć na listwę i zostawić ${P[0] != null && P[2] != null ? "między pozostałymi" : "z boku, żeby nie przeszkadzał"}. ${KS.TX_POKR}`, stan: ws, podswietl: [ID[j]], widok: Object.assign(naL(JOIN / 2, 650), { cala: [0, JOIN, 275] }) }); });
    const ile = [0, 2].filter(j => P[j] != null).length;
    k({ tekst: `${ile > 1 ? "Nakładki na obu pracujących płaskownikach" : "Nakładkę na pracującym płaskowniku"} przesunąć na ${fmt(el.setv)} na podziałce L1, czyli tej z zerem przy krawędzi listwy. Dokręcić ${ile > 1 ? "po 4 pokrętła na każdej" : "4 pokrętła"}. Otwór ${el.p} wypadnie ${fmt(c)} mm od bocznej krawędzi frontu.`,
      stan: { prz: { on: 1, setv: el.setv }, prz2: { on: 1, setv: el.setv } }, podswietl: NAK.filter((x, j) => x && P[j] != null), [p1 ? "odczyt2" : "odczyt"]: { html: `nakładka <b>${fmt(el.setv)}</b>` }, widok: naL(P[p1], 420) });
    PR.forEach((p, i) => {
      const nr = p.nr, pop = PR[i - 1], nowa = !pop || pop.nr !== nr, kr = nr === 1 ? "prawej" : "lewej", j = p.kto[0];
      if (nowa && nr === 2) k({ tekst: `Przyrząd zdjąć z frontu i obrócić o 180° na płasko. Koniec listwy 1P jest wtedy przy dolnej krawędzi frontu.${p.ruchy.length ? "" : " Uchwytów nie trzeba przestawiać."}`, stan: { kat: kat(2, 0) }, podswietl: ["listwa"], widok: calyF(2), czas: 2200 });
      p.ruchy.forEach((r, ri) => { const nm = UCHW[ktory(r.j, nr)], cz = nowa || ri ? "" : "Przyrząd zostaje przy froncie. "; P = P.slice(); P[r.j] = r.a;
        if (r.a == null) k({ tekst: `${cz}${nm} zsunąć z listwy. Nie jest już potrzebny.`, stan: uch(r.j, null), podswietl: [ID[r.j]], widok: calyF(nr) });
        else if (!r.cel) k({ tekst: `${cz}${nm} odsunąć, żeby nie przeszkadzał. ${KS.TX_POKR}`, stan: uch(r.j, r.a), podswietl: [ID[r.j]], widok: naL(r.a) });
        else k({ tekst: `${cz}${nm} przesunąć z ${fmt(r.z)} na ${fmt(r.a)}: wierzchołek rombu ma wskazywać ${fmt(r.a)} na podziałce listwy ${KS.liX(r.a)}. ${KS.TX_POKR}`, stan: uch(r.j, r.a), podswietl: [ID[r.j]], [r.j ? "odczyt2" : "odczyt"]: fmt(r.a), widok: naL(r.a) }); });
      if (nowa) k({ tekst: `Listwę położyć obok frontu, przy ${kr} bocznej krawędzi. Krawędź listwy z podziałką docisnąć do tej krawędzi, a koniec listwy 1${nr === 1 ? "L" : "P"} wyrównać z dolną krawędzią frontu.`,
        stan: { kat: kat(nr, 1) }, podswietl: ["listwa"], widok: { u: Math.min(hf / 2, 200), v: nr === 1 ? 120 : W - 120, odl: 900 }, czas: 2000, napisy: [{ t: "dolna krawędź frontu", u: 0, v: nr === 1 ? 170 : W - 170, w: 2 }] });
      const o = p.x.otw, rz = o.map(z => KS.WRZEDZIE[z.o]), r = z => KS.rzadNak(z.o, nr);
      k({ tekst: `${NAKL[ktory(j, nr)]} punktakiem zaznaczyć otwór ${el.p} w ${rz.join(" i w ")} rzędzie. ${o.length > 1 ? "Punkty wypadają" : "Punkt wypada"} ${o.map(z => fmt(z.h)).join(" i ")} mm od dolnej krawędzi frontu, ${fmt(c)} mm od ${kr} krawędzi.`,
        rzedy: o.map(z => ({ plk: ID[j], r: r(z) })), punktuj: o.map(z => ({ plk: ID[j], nak: [el.p, r(z)], kod: String(el.p) })), widok: wid(nr, p.x.a) });
    });
    k({ tekst: `Przyrząd zdjąć. Punkty mocowania frontu są zaznaczone: po ${hs.length} z każdej strony.`, stan: { kat: { on: 0, obok: 1 } }, widok: calyF(2) });
    const punkty = [].concat(...hs.map(h => [{ u: h, v: c }, { u: h, v: W - c }]));
    return { silnik: "FRONTY_SILNIK", front: { H: hf, W }, bolce: [], plaskownik: true, plk2: true, plk3: true, kroki: K, wynik: { punkty, uDol: 0, ustawienia: U },
      koniec: "Punkty mocowania frontu są zaznaczone. Nawiercić otwory i przykręcić mocowanie frontu według instrukcji producenta." };
  }
  window.KREATOR_FRONTU_SZUFLADY = { ustawienia, scenariusz, element };
})();
