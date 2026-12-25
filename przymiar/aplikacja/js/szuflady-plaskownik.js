// Kreator szuflad – sposób „Bez listwy” na przymiarze v21: jeden uchwyt z płaskownikiem i nakładką zsunięty z listwy (tabela T2, 24.12).
//  – czoło uchwytu opiera się o przednią krawędź boku, nakładka stoi na podziałce L2 (zero przy uchwycie);
//  – pierwsza szuflada od dołu: nakładka leży na wieńcu dolnym, otwory w górnym rzędzie (wieniec + 42);
//  – następne (i pierwsza w METABOX i Nova Pro Scala): kreska ołówkiem 16 mm niżej niż otwory, wierzchołek rombu na kresce, też górny rząd;
//  – najpierw prawy bok od dołu, potem lewy bok od dołu. Kreski na obu bokach są na tych samych wysokościach.
// Nakładka na 0 podziałki L2 zakrywa romb (model v21: romb 54–66, nakładka od 54), dlatego nastawa jest zawsze od 12 w górę.
(function () {
  "use strict";
  const V = window.PRZYMIAR_V21, KS = window.KREATOR_SZUFLAD, JOIN = V.JOIN, VMIN = 12;
  const BOKU = { 1: "prawego boku", 2: "lewego boku" };
  const fmt = v => String(Math.round(v) || 0);

  function policz(dane, o) {
    const w = KS.wysokosci(dane, o), dwa = KS.dwaOtwory(KS.prowadnica(w.sys, o)).map(x => ({ d: x.d, typ: x.typ, t: x.d + w.cof }));
    const naL = KS.pokrycie(dwa.map(x => x.t)), pk = KS.pokrycie(dwa.map(x => x.t).filter(t => !naL.poza.includes(t)), VMIN); pk.poza = naL.poza;      // zasięg ten sam co na listwie
    if (pk.poza.length) w.info.push(KS.txMiarka(pk.poza));
    const szuflady = w.hs.map((h, k) => ({ k, h, a: h - 16, front: o.fronty[k] || 0, m: k === 0 && w.naWiencu ? "wieniec" : "kreska" }));
    const boki = {}; [1, 2].forEach(b => { boki[b] = szuflady.map(d => ({ k: d.k, a: d.a, q: 16, opis: d.m === "wieniec" ? "nakładka na wieńcu dolnym, górny rząd" : `kreska ${fmt(d.a)} mm od spodu, górny rząd` })); });
    return Object.assign({}, w, { szuflady, dwa, pk, boki, plaskownik: true, wystaje: 0, nadSpodem: 0 });
  }

  function kroki(dane, o, w) {
    const K = [], n = w.szuflady.length, ust = w.pk.ust; let sv = ust[0].v, kreski = [];
    const st = (bok, d) => ({ plk: [{ on: 1, s: bok === 1 ? d.a : JOIN - d.a, setv: sv }] }), r = bok => KS.rzadNak(16, bok);
    const naN = v => `na ${fmt(v)} na podziałce L2, czyli tej z zerem przy uchwycie. Dokręcić 4 pokrętła.`;
    const d0 = w.szuflady[0], leza = (bok, stol) => ({ listwa: { bok, odn: "dol", stol } });
    const start = sv < 60 ? sv + 40 : sv - 30;
    K.push({ tekst: "Jeden uchwyt z płaskownikiem i nakładką zsunąć z listwy. Listwa nie będzie potrzebna.", stan: Object.assign({ plk: [{ on: 1, s: d0.a, setv: start }] }, leza(1, 1)), podswietl: ["plk0"], widok: { plk: 0, d: 130, odl: 700, przod: 0.6 } });
    K.push({ tekst: `Nakładkę przesunąć ${naN(sv)} Romb jest wtedy odsłonięty.`, stan: st(1, d0), podswietl: ["nak0"], odczytNak: { plk: 0 }, widok: { plk: 0, d: 60, odl: 420, przod: 0.4 } });
    [1, 2].forEach(bok => {
      if (bok === 2) K.push({ tekst: "Przymiar zdjąć i obrócić o 180° na płasko. Teraz pasuje do lewego boku szafki. Wysokości są takie same jak na prawym boku.", stan: Object.assign(st(2, d0), leza(2, 1)), podswietl: ["plk0"], widok: { cel: "korpus", odl: 1700 }, czas: 2400 });
      w.szuflady.forEach((d, i) => {
        const nr = n === 1 ? "szuflady" : `szuflady ${d.k + 1}`, bokTxt = `${n === 1 ? "" : `szuflada ${d.k + 1}, `}${bok === 1 ? "prawy" : "lewy"} bok`, wyp = ` Otwory ${nr} wypadają ${fmt(d.h)} mm od spodu szafki.`;
        if (d.m === "wieniec") {
          K.push({ tekst: `Przymiar przyłożyć do ${BOKU[bok]} szafki, od wewnątrz. Czoło uchwytu oprzeć o przednią krawędź boku, a nakładkę oprzeć na wieńcu dolnym.${wyp}`, stan: Object.assign(st(bok, d), leza(bok, 0)), podswietl: ["nak0"], widok: { plk: 0, d: 100, odl: 800, przod: 0.5, gora: 0.05 }, czas: 2000 });
        } else {
          const z = bok === 1 ? 8 : 8 + 564, blisko = { cf: [d.a, 20, z], odl: 420, przod: 0.9, gora: 0.15 };
          kreski = kreski.concat([{ bok, h: d.a }]);
          K.push({ tekst: `${i ? "Przymiar odłożyć. " : ""}Na wewnętrznej stronie ${BOKU[bok]}, przy przedniej krawędzi, zaznaczyć ołówkiem kreskę ${fmt(d.a)} mm od spodu boku${n === 1 ? "" : ` (szuflada ${d.k + 1})`}.`,
            stan: Object.assign(st(bok, d), leza(bok, 1), { kreski: kreski.slice() }), widok: blisko, napisy: [{ t: `kreska ${fmt(d.a)} mm`, cf: [d.a + 12, 20, z], cls: "odczyt" }], czas: 1800 });
          K.push({ tekst: `Przymiar przyłożyć do ${BOKU[bok]} szafki tak, aby czoło uchwytu opierało się o przednią krawędź. Romb naprowadzić na kreskę ${fmt(d.a)} mm: jego wierzchołek przy krawędzi ma wypaść na kresce.${wyp}`,
            stan: leza(bok, 0), podswietl: ["uchwyt0"], widok: { plk: 0, d: 6, odl: 230, przod: 0.35, gora: 0.05 }, czas: 2000 });
        }
        const i0 = Math.max(0, ust.findIndex(u => u.v === sv));
        ust.slice(i0).concat(ust.slice(0, i0)).forEach((u, ui) => {
          if (ui) { sv = u.v; K.push({ tekst: `Przymiar zostaje przy boku. Nakładkę przesunąć ${naN(sv)}`, stan: st(bok, d), podswietl: ["nak0"], odczytNak: { plk: 0 }, widok: { plk: 0, d: sv + 60, odl: 420, przod: 0.5 } }); }
          K.push({ tekst: `Punktakiem zaznaczyć ${KS.txOtw(u.otw)} w górnym rzędzie nakładki (${bokTxt}).${KS.txWypada(u.otw)}`, rzedy: [{ plk: 0, r: r(bok) }],
            punktuj: u.otw.map(z => ({ plk: 0, nak: [z.p, r(bok)], kod: String(z.p) })), widok: Object.assign({ plk: 0, d: 130 + sv / 2, odl: 650 + sv * 2, przod: 0.45 }, d.a > o.H - 180 ? { gora: -0.12 } : {}) });      // pod wieńcem górnym – kamera lekko od dołu
        });
      });
    });
    if (w.pk.poza.length) K.push({ tekst: KS.txMiarka(w.pk.poza), widok: { cel: "korpus", odl: 1700 } });
    K.push({ tekst: "Przymiar zdjąć. Miejsca otworów prowadnic są zaznaczone na obu bokach.", stan: { listwa: { bok: 2, odn: "dol", stol: 1, ukryta: 1 }, oba: 1 }, widok: { cel: "korpus", odl: 1450, przod: 3, gora: 0.45, sg: 0.3 } });
    return K;
  }

  function scenariusz(dane, o) {
    const w = policz(dane, o);
    return { korpus: { H: o.H, Dg: dane.wspolne.glebokoscBoku, wien: w.wien }, plaskowniki: 1, bezListwy: true, kroki: kroki(dane, o, w), wynik: w, dwa: w.dwa.map(x => ({ d: x.d, typ: x.typ })), koniec: KS.txKoniec };
  }
  // miniatura kafelka: sam płaskownik z uchwytem i nakładką – render z modelu
  const obrazek = () => `<img class="mini" src="ikony/v21-plaskownik.webp" alt="">`;
  window.KREATOR_PLASKOWNIK = { policz, scenariusz, obrazek };
})();
