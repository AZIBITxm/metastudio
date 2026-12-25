// Dział „Szuflady” – instrukcja interaktywna montażu FRONTU szuflady na przymiarze v21 (decyzja Pana Adama z 25.12, po rysunku).
// Silnik frontów (js/fronty-silnik.js), ułożenie „spod”: front leży licem do dołu, dolna krawędź bliżej patrzącego.
// Listwa z uchwytami leży wzdłuż DOLNEJ krawędzi frontu, poza frontem, krawędzią z podziałką do niej; płaskowniki idą w górę frontu.
//  – bolec bez łba w U12 (koniec 1L) opiera się o lewą krawędź frontu, potem w U14 (koniec 1P) o prawą. Przyrządu się nie obraca;
//  – krawędź frontu jest 10 mm od końca listwy, więc otwór c mm od boku, w rzędzie bliższym tej krawędzi, daje odczyt c + 26 (lewa) i 660 − c (prawa);
//  – wysokość: nastawa nakładki na L1 + numer otworu nakładki. Rozstaw 16 i 20 nie pasuje do otworów nakładki – wtedy druga nastawa;
//  – trzeci uchwyt nie pracuje i stoi w środku. Szerokość frontu nie zmienia żadnej nastawy.
// Wszystkie liczby w pełnych mm.
(function () {
  "use strict";
  const V = window.PRZYMIAR_V21, KS = window.KREATOR_SZUFLAD, JOIN = V.JOIN, fmt = v => String(Math.round(v) || 0), duza = t => t[0].toUpperCase() + t.slice(1);
  const KON = V.GN.x + V.GN.r;                 // 10 – od końca listwy do krawędzi frontu opartej o bolec
  const STR = { 1: { rzad: 16, nap: "+16", kr: "lewej", stro: "Lewa", nak: "lewej", gn: "U12", li: "1L", plk: "plk", n: "nak", prz: "prz", bol: "bolecPlk", od: "odczyt" },
    2: { rzad: -16, nap: "−16", kr: "prawej", stro: "Prawa", nak: "prawej", gn: "U14", li: "1P", plk: "plk2", n: "nak2", prz: "prz2", bol: "bolec2", od: "odczyt2" } };
  const otwory = u => `${u.otw.length > 1 ? "otwory" : "otwór"} ${KS.lista(u.otw.map(z => z.p))}`;
  const wRzedzie = s => `w rzędzie ${s.nap}, tym bliżej ${s.kr} krawędzi frontu`;
  // hs – wysokości otworów od dołu frontu, c – od bocznej krawędzi → {x: [lewy, środkowy, prawy odczyt], ust: [{v, otw: [{t, p}]}], poza: [wysokości na miarkę]}
  function ustawienia(hs, c) {
    const x = [c + KON + 16, JOIN / 2, JOIN - KON - 16 - c], pk = KS.pokrycie(hs.slice().sort((a, b) => a - b));
    pk.ust.forEach(u => u.otw.sort((a, b) => a.t - b.t)); pk.ust.sort((a, b) => a.otw[0].t - b.otw[0].t);
    const powod = x[0] < KS.AMIN || x[1] - x[0] < KS.ODST ? `Odległość ${fmt(c)} mm od bocznej krawędzi jest poza zasięgiem przyrządu.` : !pk.ust.length ? "Ta wysokość otworów jest poza zasięgiem nakładki." : null;
    return { x, ust: pk.ust, poza: pk.poza, powod };
  }
  // opis na ekran wyniku: nastawy, rzędy i otwory nakładki
  function opis(hs, c) {
    const U = ustawienia(hs, c); if (U.powod) return "";
    return `Uchwyty na podziałce listwy: <b>${fmt(U.x[0])}</b> (lewy) i <b>${fmt(U.x[2])}</b> (prawy).<br>`
      + U.ust.map((u, i) => `${i ? "Potem nakładki" : "Nakładki"} na <b>${fmt(u.v)}</b> na podziałce L1: ${otwory(u)} (${KS.lista(u.otw.map(z => fmt(z.t)))} mm od dolnej krawędzi).<br>`).join("")
      + `Po lewej stronie punktować w rzędzie <b>+16</b>, po prawej w rzędzie <b>−16</b>. To zawsze rząd bliżej bocznej krawędzi frontu.`
      + (U.poza.length ? `<br>Miarką: ${KS.lista(U.poza.map(fmt))} mm od dolnej krawędzi, poza zasięgiem nakładki.` : "");
  }

  function scenariusz({ hf, W, hs, c, nazwa, inne }) {      // nazwa: „front 1”; inne: „froncie 2” (ten sam układ otworów)
    const U = ustawienia(hs, c); if (U.powod) return null;
    const K = [], k = o => K.push(o), v0 = U.ust[0].v, start = v0 < 30 ? v0 + 40 : v0 - 30;
    const kat = (nr, on) => ({ czesc: "listwa", tryb: "spod", hak: 0, x0: nr === 2 ? JOIN - KON : KON, v0: nr === 2 ? W : 0, on: on ? 1 : 0, obok: on ? 0 : 1 });
    const naL = (x, odl) => ({ kf: [x, 30], odl: odl || 520, bok: 0 });
    // cała listwa i cały front w kadrze; nr – przy której krawędzi, ob – listwa odsunięta od frontu
    const vMax = Math.max(start, ...U.ust.map(u => u.v)), caly = (nr, ob) => { const l = nr === 1 ? KON : JOIN - KON - W; return { cala: [Math.min(0, l) - 12, Math.max(JOIN, l + W) + 12, Math.max(vMax + V.DL_NAK, (ob ? 140 : 0) + hf) + 12], bok: 0 }; };
    const stan = (j, x) => ({ [["plk", "plk3", "plk2"][j]]: Object.assign({ on: 1, s: j === 2 ? JOIN - x : x, wsun: 1 }, j === 1 ? { setv: start } : {}) });
    // dymek z nastawą nakładki obok płaskownika, żeby nie zasłaniał podziałki
    const nakN = (nr, v) => [{ t: `nakładka <b>${fmt(v)}</b>`, kf: [U.x[nr === 1 ? 0 : 2] + (v < 100 ? (nr === 1 ? 62 : -98) : nr === 1 ? 46 : -102), 0], cls: "odczyt" }];
    const wid = (nr, u) => ({ u: hf - (u.v + 128), v: nr === 1 ? c + 15 : W - c - 15, odl: 570, bok: 0 });
    const calyF = { u: hf / 2, v: W / 2, odl: Math.max(W, hf * 1.3) * 1.7 + 250, bok: 0 };
    k({ tekst: `${duza(nazwa || "front")} położyć licem do dołu, dolną krawędzią do siebie. ${KS.TX_LISTWA}${inne ? ` Te same punkty zaznaczyć potem na ${inne}.` : ""}`,
      stan: { kat: kat(1, 0), plk: { on: 0, s: -70 }, plk2: { on: 0, s: -70 }, plk3: { on: 0, s: JOIN + 70 }, prz: { on: 1, setv: start }, prz2: { on: 1, setv: start } }, podswietl: ["listwa"],
      widok: caly(1, 1), napisy: [{ t: "dolna krawędź frontu", u: hf, v: W / 2, w: 2 }] });
    [0, 1, 2].forEach(j => { const x = U.x[j], s = STR[j === 2 ? 2 : 1];
      if (j === 1) k({ tekst: `Drugi uchwyt nasunąć na listwę i zostawić w środku. Ten uchwyt nie pracuje. ${KS.TX_POKR}`, stan: stan(j, x), podswietl: ["plk3"], widok: caly(1, 1) });
      else k({ tekst: `Uchwyt z płaskownikiem do ${s.kr} krawędzi frontu nasunąć na listwę tak, aby wierzchołek rombu wskazywał ${fmt(x)} na podziałce listwy ${KS.liX(x)}. ${KS.TX_POKR}`, stan: stan(j, x), podswietl: [s.plk], [s.od]: fmt(x), widok: naL(x) }); });
    k({ tekst: `Nakładki na obu skrajnych płaskownikach przesunąć na ${fmt(v0)} na podziałce L1, czyli tej z zerem przy krawędzi listwy. Dokręcić po 4 pokrętła na każdej.`,
      stan: { prz: { on: 1, setv: v0 }, prz2: { on: 1, setv: v0 } }, podswietl: ["nak", "nak2"], napisy: nakN(1, v0), widok: naL(U.x[0], 420) });
    [1, 2].forEach(nr => { const s = STR[nr], p = STR[1], x = U.x[nr === 1 ? 0 : 2];
      k({ tekst: nr === 1 ? `Bolec bez łba włożyć w gniazdo ${s.gn} na końcu listwy ${s.li}, w krawędzi z podziałką.` : `Listwę odsunąć od frontu, ale nie obracać. Bolec przełożyć z gniazda ${p.gn} na końcu listwy ${p.li} do gniazda ${s.gn} na końcu listwy ${s.li}. Uchwyty zostają bez zmian.`,
        stan: { kat: kat(1, 0), bolecPlk: { on: nr === 1 ? 1 : 0 }, bolec2: { on: nr === 1 ? 0 : 1 } }, podswietl: [s.bol], zblizenie: { kf: [nr === 1 ? 7 : JOIN - 7, 10], odl: 300, bok: nr === 1 ? -0.35 : 0.35, przod: -0.9, gora: 0.9 }, widok: caly(1, 1) });
      k({ tekst: `Listwę położyć${nr === 2 ? ", przesuniętą w prawo," : ""} wzdłuż dolnej krawędzi frontu i docisnąć do niej krawędzią z podziałką. ${nr === 1 ? "Koniec 1L jest po lewej, płaskowniki leżą na froncie. " : ""}Bolec oprzeć o ${nr === 1 ? "lewą" : "prawą"} krawędź frontu.`,
        stan: { kat: kat(nr, 1) }, podswietl: ["listwa", s.bol], widok: { u: hf - 40, v: nr === 1 ? 130 : W - 130, odl: 760, bok: 0 }, czas: 2000, napisy: [{ t: "bolec", u: hf - 62, v: nr === 1 ? -26 : W + 34, w: 2 }] });
      U.ust.forEach((u, i) => {
        if (i) k({ tekst: `Listwa zostaje przy froncie. Nakładkę przy ${s.kr} krawędzi przesunąć z ${fmt(U.ust[i - 1].v)} na ${fmt(u.v)} na podziałce L1. Dokręcić 4 pokrętła.`,
          stan: { [s.prz]: { on: 1, setv: u.v } }, podswietl: [s.n], napisy: nakN(nr, u.v), widok: naL(x, 460) });
        const w = u.otw.length > 1;
        k({ tekst: `${s.stro} strona frontu: punktakiem zaznaczyć ${otwory(u)} ${wRzedzie(s)}. ${w ? "Punkty wypadają" : "Punkt wypada"} ${KS.lista(u.otw.map(z => fmt(z.t)))} mm od dolnej krawędzi i ${fmt(c)} mm od ${s.kr} krawędzi.`,
          rzedy: [{ plk: s.plk, r: s.rzad }], punktuj: u.otw.map(z => ({ plk: s.plk, nak: [z.p, s.rzad], kod: String(z.p), strona: nr === 1 ? -1 : 1 })), napisy: [{ t: `rząd ${s.nap}`, u: hf - (u.v + V.DL_NAK + (u.otw.some(z => z.p > 220) ? 36 : 12)), v: nr === 1 ? c : W - c, w: 20 }], widok: wid(nr, u) });
      });
    });
    k({ tekst: `Przyrząd zdjąć.${U.poza.length ? "" : ` Punkty mocowania frontu są zaznaczone: po ${hs.length} z każdej strony.`}`, stan: { kat: { on: 0, obok: 3.5 }, bolec2: { on: 0 } }, widok: calyF });
    if (U.poza.length) k({ tekst: `Z obu stron według miarki punktakiem zaznaczyć ${U.poza.length > 1 ? "otwory" : "otwór"} ${KS.lista(U.poza.map(fmt))} mm od dolnej krawędzi i ${fmt(c)} mm od bocznej krawędzi, bo nakładka tam nie sięga.`,
      punktuj: [].concat(...U.poza.map(h => [{ uv: [hf - h, c], kod: fmt(h) }, { uv: [hf - h, W - c], kod: fmt(h) }])), widok: calyF });
    const punkty = [].concat(...hs.map(h => [{ u: hf - h, v: c }, { u: hf - h, v: W - c }]));
    return { silnik: "FRONTY_SILNIK", front: { H: hf, W }, bolce: [], plaskownik: true, plk2: true, plk3: true, kroki: K, wynik: { punkty, uDol: hf, ustawienia: U },
      koniec: "Punkty mocowania frontu są zaznaczone. Nawiercić otwory i przykręcić mocowanie frontu według instrukcji producenta." };
  }
  window.KREATOR_FRONTU_SZUFLADY = { ustawienia, scenariusz, opis };
})();
