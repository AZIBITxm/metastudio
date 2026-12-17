// Dział „Szuflady” – instrukcja interaktywna montażu FRONTU szuflady (S2, 15.12; decyzje: TERAZ W PRACY\DECYZJE - szuflady S1-S5…).
// Silnik frontów (js/fronty-silnik.js), ułożenie „plk”: front leży licem do dołu; listwy kątowe skręcone w jedną listwę leżą
// grubym ramieniem przy bocznej krawędzi frontu, bolec przy końcu listwy opiera się o DOLNĄ krawędź frontu (u = 0 – dolna krawędź).
//  – płaskownik na podziałce listwy wyznacza wysokość otworu od dołu frontu (rząd elementu uzupełniającego leży 25 mm pod osią płaskownika);
//  – element uzupełniający odsunięty na podziałce płaskownika: skrajny otwór O16 (16 mm od kreski 0) albo O15 (5 mm) wypada
//    w odległości otworów od bocznej krawędzi frontu;
//  – najpierw prawa krawędź (bolec U12 albo U13 przy końcu L), potem listwa obrócona do lewej krawędzi (bolec U14 albo U15 przy końcu P).
// Wszystkie liczby w pełnych mm.
(function () {
  "use strict";
  const fmt = v => String(Math.round(v * 2) / 2).replace(".", ",");      // 17.12 (główny nadzór): dokładność 0,5 mm
  const OFF = 25;                         // rząd O15–O28 elementu uzupełniającego od osi płaskownika (SILNIK.PRZ_OFF)
  const BOLCE = { 1: [{ kod: "U12", x: 7.5 }, { kod: "U13", x: 47.5 }], 2: [{ kod: "U14", x: 678.5 }, { kod: "U15", x: 638.5 }] };
  const duza = t => t[0].toUpperCase() + t.slice(1);
  const KS = () => window.KREATOR_SZUFLAD;
  // odczyt płaskownika dla wysokości h (od dołu frontu) i bolca b: strona 1 – u = x − (xb + 2,5); strona 2 (obrót) – u = (xb − 2,5) − x
  const x0 = (strona, b) => strona === 1 ? b.x + 2.5 : b.x - 2.5;
  const odczyt = (strona, b, h) => strona === 1 ? h + OFF + x0(1, b) : x0(2, b) + OFF - h;
  // jedna nastawa bolca na całą stronę, jeśli się da; inaczej osobno dla wysokości (pierwszy pasujący otwór)
  function strona(nr, hs) {
    const ok = (b, h) => KS().okS(odczyt(nr, b, h));
    const caly = BOLCE[nr].find(b => hs.every(h => ok(b, h)));
    return hs.map(h => { const b = caly || BOLCE[nr].find(x => ok(x, h)); return b ? { h, b, s: odczyt(nr, b, h) } : null; });
  }
  // element uzupełniający: otwór O16 (16) albo O15 (5) na odległość c od bocznej krawędzi
  function element(c) {
    const vmax = KS().vmaxPrzymiaru();
    const o = [{ kod: "O16", p: 16 }, { kod: "O15", p: 5 }].find(x => c - x.p >= 0 && c - x.p <= vmax);
    return o ? Object.assign({ setv: c - o.p }, o) : null;
  }
  // hs – wysokości otworów od dołu frontu (pełne mm), c – od bocznej krawędzi, hf – wysokość frontu
  function ustawienia(hs, c) {
    const el = element(c), s1 = strona(1, hs), s2 = strona(2, hs);
    const powod = !el ? `Odległość ${fmt(c)} mm od bocznej krawędzi jest poza zasięgiem elementu uzupełniającego.`
      : s1.concat(s2).some(x => !x) ? "Ta wysokość otworu wypada w przerwie szczeliny listwy." : null;
    return { el, s1, s2, powod };
  }

  function scenariusz({ hf, W, hs, c, nazwa, inne }) {      // nazwa: „front 1”; inne: „froncie 2” (ten sam układ otworów)
    const FS = window.FRONTY_SILNIK, U = ustawienia(hs, c);
    if (U.powod) return null;
    const el = U.el, K = [], k = o => K.push(o);
    const kat = (nr, b, on) => ({ czesc: "listwa", tryb: "plk", hak: nr === 2 ? 1 : 0, x0: x0(nr, b), u0: 0, on: on ? 1 : 0, obok: on ? 0 : 1 });
    const pkt = (s, h) => ({ kf3: FS.otworRzedu(el.kod, s, el.setv), kod: el.kod });
    const wid = (nr, h) => ({ u: h, v: nr === 1 ? c + 40 : W - c - 40, odl: 520 });
    const pierwszy = U.s1[0];
    k({ tekst: `${duza(nazwa || "front")} położyć licem do dołu. Listwę lewą i prawą połączyć w jedną listwę kątową.${inne ? ` Te same punkty zaznaczyć potem na ${inne}.` : ""}`,
      stan: { kat: kat(1, pierwszy.b, 0) }, podswietl: ["L", "P"], widok: { u: hf / 2, v: W / 2, odl: 1700 } });
    k({ tekst: `Bolec włożyć w otwór ${pierwszy.b.kod} przy końcu L listwy, od wewnętrznej strony kąta.`, stan: { bolecPlk: { on: 1, x: pierwszy.b.x } }, podswietl: ["bolecPlk"], widok: { kf: [pierwszy.b.x, 0], odl: 380 } });
    k({ tekst: `Płaskownik przykręcić do listwy i ustawić tak, aby otwór pomiarowy znalazł się przy wartości ${fmt(pierwszy.s)} na podziałce listwy. Następnie dokręcić śruby motylkowe.`,
      stan: { plk: { on: 1, s: pierwszy.s } }, podswietl: ["plk"], odczyt: fmt(pierwszy.s), widok: { kf: [pierwszy.s, 20], odl: 420 } });
    k({ tekst: `Kreskę 0 elementu uzupełniającego ustawić na ${fmt(el.setv)} mm na podziałce płaskownika i dokręcić śruby. Otwór ${el.kod} wypadnie ${fmt(c)} mm od bocznej krawędzi frontu.`,
      stan: { prz: { on: 1, setv: el.setv } }, podswietl: ["plk"], widok: { kf: [pierwszy.s, 40], odl: 380 } });
    let bol = pierwszy.b, naFr = false;
    [1, 2].forEach(nr => {
      const L = nr === 1 ? U.s1 : U.s2, kr = nr === 1 ? "prawej" : "lewej";
      L.forEach((x, i) => {
        if (nr === 2 && i === 0) {
          k({ tekst: `Listwę zdjąć z frontu i obrócić. Bolec przełożyć do otworu ${x.b.kod} przy końcu P listwy.`, stan: { kat: kat(2, x.b, 0), bolecPlk: { x: x.b.x } }, podswietl: ["bolecPlk"], widok: { u: hf / 2, v: W / 2, odl: 1700 }, czas: 2200 });
          bol = x.b; naFr = false;
        } else if (x.b !== bol) {
          k({ tekst: `Listwę zdjąć z frontu. Bolec przełożyć do otworu ${x.b.kod}.`, stan: { kat: kat(nr, x.b, 0), bolecPlk: { x: x.b.x } }, podswietl: ["bolecPlk"], widok: { u: hf / 2, v: W / 2, odl: 1700 } });
          bol = x.b; naFr = false;
        }
        if (i > 0 || nr === 2)
          k({ tekst: `Płaskownik przesunąć tak, aby otwór pomiarowy znalazł się przy wartości ${fmt(x.s)} na podziałce listwy. Następnie dokręcić śruby motylkowe.`,
            stan: { plk: { s: x.s } }, podswietl: ["plk"], odczyt: fmt(x.s), widok: naFr ? wid(nr, x.h) : { kf: [x.s, 20], odl: 420 } });
        if (!naFr) {
          k({ tekst: `Grube ramię listwy przyłożyć do ${kr} bocznej krawędzi frontu. Bolec oprzeć o dolną krawędź frontu.`,
            stan: { kat: kat(nr, x.b, 1) }, podswietl: ["L", "P"], widok: wid(nr, x.h + 60), czas: 2000,
            napisy: [{ t: "bolec", u: -6, v: nr === 1 ? 8 : W - 8, w: 12 }] });
          naFr = true;
        }
        k({ tekst: `Punktakiem zaznaczyć otwór ${el.kod}: ${fmt(x.h)} mm od dolnej krawędzi frontu, ${fmt(c)} mm od ${kr} krawędzi.`,
          punktuj: [pkt(x.s, x.h)], widok: wid(nr, x.h) });
      });
    });
    k({ tekst: `Przyrząd zdjąć. Punkty mocowania frontu są zaznaczone: po ${hs.length} z każdej strony.`, stan: { kat: { on: 0, obok: 1 }, bolecPlk: { on: 0 } }, widok: { u: hf / 2, v: W / 2, odl: 1700 } });
    const punkty = [].concat(...hs.map(h => [{ u: h, v: c }, { u: h, v: W - c }]));
    return { silnik: "FRONTY_SILNIK", front: { H: hf, W }, bolce: [], plaskownik: true, kroki: K, wynik: { punkty, uDol: 0 },
      koniec: "Punkty mocowania frontu są zaznaczone. Nawiercić otwory i przykręcić mocowanie frontu według instrukcji producenta." };
  }
  window.KREATOR_FRONTU_SZUFLADY = { ustawienia, scenariusz, element };
})();
