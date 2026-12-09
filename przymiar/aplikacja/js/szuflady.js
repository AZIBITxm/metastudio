// Kreator szuflad: odpowiedzi → obliczenia → lista kroków dla silnika.
// Konfiguracja: dwa kątowniki skręcone w listwę + 1, 2 albo 3 płaskowniki, wszystkie szuflady naraz.
(function () {
  "use strict";
  const D = window.PRZYMIAR_D;
  const JOIN = D.JOIN;
  // dozwolone osie płaskownika: obie śruby (±11) muszą trafić w szczelinę kątownika
  const SLOTS = D.L.SX.concat(D.P.SX.map(([a, b]) => [a + D.SHIFT, b + D.SHIFT]));
  const okS = s => SLOTS.some(([a, b]) => s >= a + 11 - 1e-6 && s <= b - 11 + 1e-6);
  const BOK = { 1: "pierwszy bok", 2: "drugi bok" };
  const BOKU = { 1: "pierwszego boku", 2: "drugiego boku" };
  const fmt = v => (Math.round(v * 10) / 10).toString().replace(".", ",");

  // ---------- obliczenia ----------
  function policz(dane, o) {
    const W = dane.wspolne, H = o.H, sz = W.szczelina.mm, off = W.osNadDolemFrontu.mm, tol = W.tolerancjaBazy.mm;
    const bazy = W.bazy.lista, wew = o.rodzaj === "wew";
    const przOff = wew ? window.SILNIK.PRZ_OFF : 0;
    const ostrz = [];
    // osie prowadnic
    let dol = sz; const sz_ = [];
    o.fronty.forEach((f, k) => {
      let h = dol + off;
      const baza = bazy.find(b => Math.abs(b.s - h) <= tol);
      if (k === 0 && !baza && h < bazy[0].s) h = bazy[0].s;      // najniższa szuflada nie niżej niż baza 60
      const b2 = bazy.find(b => Math.abs(b.s - h) <= tol);
      sz_.push({ k, front: f, dolFrontu: dol, h: b2 ? b2.s : h, baza: b2 || null });
      dol += f + sz;
    });
    if (dol - sz > H) ostrz.push(`Fronty razem ze szczelinami (${fmt(dol)} mm) są wyższe niż korpus (${H} mm).`);
    // ustawienia na każdym boku: najpierw od spodu (pin albo odczyt), potem od góry z bolcem
    const Xh = { 1: { dol: h => h, b1: h => JOIN - 10 - (H - h), b2: h => JOIN - 50 - (H - h) },
                 2: { dol: h => JOIN - h, b1: h => 10 + (H - h), b2: h => 50 + (H - h) } };
    const boki = {};
    [1, 2].forEach(bok => {
      boki[bok] = sz_.map(d => {
        for (const odn of ["dol", "b1", "b2"]) {
          if (odn !== "dol" && H < JOIN - 40) continue;
          const s = Xh[bok][odn](d.h) + przOff;
          const pin = !wew && odn === "dol" && d.baza ? bazy.find(b => Math.abs(b.s - s) < 0.01) : null;
          if (pin || okS(s)) return { k: d.k, odn, s, pin: pin ? pin.kod : null };
        }
        ostrz.push(`Szuflada ${d.k + 1} na ${BOKU[bok]}: przyrząd nie ma tu ustawienia (śruby trafiają w przerwę szczeliny).`);
        return { k: d.k, odn: null, s: null };
      });
    });
    return { szuflady: sz_, boki, ostrz, wew, przOff };
  }

  // ---------- przydział fizycznych płaskowników ----------
  function perms(a) { if (a.length <= 1) return [a]; const r = []; a.forEach((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(p => r.push([x].concat(p)))); return r; }
  function przydziel(phys, cele) {      // phys: [{on, s}], cele: [{k, s}] → mapa k → j
    const idx = phys.map((_, j) => j);
    let best = null;
    perms(idx).forEach(p => {
      const m = cele.map((c, i) => p[i]);
      let koszt = 0;
      cele.forEach((c, i) => { const f = phys[m[i]]; koszt += f.on ? Math.abs(f.s - c.s) : 400; });
      if (!best || koszt < best.koszt) best = { koszt, m };
    });
    return best.m;
  }

  // ---------- kroki ----------
  function kroki(dane, o, wynik) {
    const prod = dane.producenci.find(p => p.id === o.prod), W = dane.wspolne;
    const n = o.fronty.length, wew = wynik.wew;
    const nl = (prod.prowadnice.find(p => p.nl === o.nl) || prod.prowadnice[0]);
    const d0 = W.pierwszyOtwor.mm, kodPl = dane.kodyPlaskownika[d0], kodPrz = dane.kodyPrzymiaru[d0];
    const K = [];
    const phys = Array.from({ length: n }, () => ({ on: 0, s: 0, pin: null, k: null, prz: 0 }));
    const nazwa = k => n === 1 ? "płaskownik" : `płaskownik szuflady ${k + 1}`;
    const plkSt = () => phys.map(f => ({ on: f.on, s: f.s, prz: f.prz, setv: f.prz ? o.cofniecie : 0 }));
    const pinSt = () => phys.map(f => ({ on: f.pin ? 1 : 0 }));
    let listwa = { bok: 1, odn: "dol", stol: 1 }, bolecOn = false;

    K.push({ tekst: `Proszę przygotować kątownik L, kątownik P, ${n === 1 ? "jeden płaskownik" : n + " płaskowniki"}${wew ? ", przymiar" : ""}, piny i punktak.`,
      podswietl: ["L", "P"], widok: { odl: 1300 } });
    K.push({ tekst: "Skręć kątownik L z kątownikiem P dwiema śrubami złącza, tak żeby powstała jedna listwa.",
      stan: { zlacze: 1 }, podswietl: ["P"], widok: { odl: 1200 },
      napisy: [{ t: "koniec L", lf: [0, -60, 0] }, { t: "koniec P", lf: [JOIN, -60, 0] }] });

    // przebiegi: bok 1 / bok 2, w każdym najpierw od spodu, potem od góry z bolcem
    const przebiegi = [];
    [1, 2].forEach(bok => ["dol", "b1", "b2"].forEach(odn => {
      const c = wynik.boki[bok].filter(u => u.odn === odn);
      if (c.length) przebiegi.push({ bok, odn, cele: c });
    }));

    przebiegi.forEach((pr, pi) => {
      const prev = pi ? przebiegi[pi - 1] : null;
      // listwa na stół
      if (prev) {
        listwa = Object.assign({}, listwa, { stol: 1 });
        K.push({ tekst: `Zdejmij listwę z ${BOKU[prev.bok]} szafki i połóż ją przed sobą.`, stan: { listwa }, widok: { odl: 1500 } });
      }
      if (listwa.bok !== pr.bok) {
        listwa = { bok: pr.bok, odn: listwa.odn, stol: 1 };
        K.push({ tekst: "Obróć listwę tak, żeby koniec P był na dole – teraz ustawiamy drugi bok szafki.",
          stan: { listwa }, podswietl: ["listwa"], widok: { odl: 1500 }, czas: 2200 });
      }
      // bolec
      if (pr.odn === "dol" && bolecOn) {
        bolecOn = false; K.push({ tekst: "Wyjmij bolec z listwy.", stan: { bolec: { on: 0 } }, widok: { odl: 700 } });
      }
      if (pr.odn !== "dol") {
        const koniec = pr.bok === 1 ? "P" : "L";
        const b = dane.bolec.find(x => x.koniec === koniec && (pr.odn === "b1") === (x.x === 7.5 || x.x === 678.5));
        bolecOn = true;
        K.push({ tekst: `Włóż bolec w otwór ${b.kod} przy końcu ${koniec} listwy, od wewnętrznej strony kąta.`,
          stan: { bolec: { on: 1, x: b.x } }, podswietl: ["bolec"], widok: { lf: [b.x, 0, 0], odl: 380 },
          otwory: [{ lf: [b.x, -4, 3], kod: b.kod, duzy: true }], _bolec: b.x });
      }
      // przydział płaskowników
      const m = przydziel(phys, pr.cele);
      const uzyte = new Set(m);
      // płaskowniki, które przeszkadzają – zdejmij
      phys.forEach((f, j) => {
        if (uzyte.has(j) || !f.on) return;
        const kolizja = pr.cele.some(c => Math.abs(c.s - f.s) < 42);
        if (kolizja) { f.on = 0; f.pin = null;
          K.push({ tekst: `Odkręć płaskownik z odczytu ${fmt(f.s)} i odłóż go – w tym ustawieniu przeszkadza.`, stan: { plk: plkSt(), pin: pinSt() }, widok: { odl: 1100 } }); }
      });
      pr.cele.forEach((c, i) => {
        const j = m[i], f = phys[j], nm = nazwa(c.k), wasOn = f.on, wasPin = f.pin;
        if (wasOn && Math.abs(f.s - c.s) < 0.01 && f.pin === c.pin) { f.k = c.k; return; }
        const old = f.s;
        f.on = 1; f.s = c.s; f.pin = c.pin; f.k = c.k;
        const st = { plk: plkSt(), pin: pinSt() };
        const pinLf = [c.s, D.END + 6, 18];
        if (!wasOn) {
          if (c.pin) K.push({ tekst: `Przyłóż ${nm} do listwy tak, żeby pin przeszedł przez otwór U16 płaskownika do otworu ${c.pin} listwy, i dokręć śruby motylkowe.`,
            stan: st, podswietl: ["plk" + j, "pin" + j], otwory: [{ lf: pinLf, kod: "U16 → " + c.pin, duzy: true }], widok: { plk: j, odl: 420 } });
          else K.push({ tekst: `Przykręć ${nm} do listwy i przesuń go tak, żeby romb wskazywał ${fmt(c.s)} na podziałce listwy, potem dokręć śruby motylkowe.`,
            stan: st, podswietl: ["plk" + j], odczyt: { plk: j, s: fmt(c.s) }, widok: { plk: j, odl: 230 } });
        } else {
          let t = `Poluzuj śruby motylkowe płaskownika z odczytu ${fmt(old)}`;
          if (wasPin) t += ` i wyjmij pin z otworu ${wasPin}`;
          t += c.pin ? `, przesuń go tak, żeby pin wszedł w otwór ${c.pin} (teraz to ${nm}), i dokręć śruby.`
                     : `, przesuń go tak, żeby romb wskazywał ${fmt(c.s)} (teraz to ${nm}), i dokręć śruby.`;
          K.push({ tekst: t, stan: st, podswietl: ["plk" + j].concat(c.pin ? ["pin" + j] : []),
            otwory: c.pin ? [{ lf: pinLf, kod: "U16 → " + c.pin, duzy: true }] : [], odczyt: c.pin ? null : { plk: j, s: fmt(c.s) },
            widok: { plk: j, odl: c.pin ? 420 : 230 }, czas: 2000 });
        }
        if (wew && !f.prz) {
          f.prz = 1;
          K.push({ tekst: `Załóż przymiar na ${nm}: kreska 0 przymiaru na ${fmt(o.cofniecie)} na podziałce płaskownika, i dokręć śruby motylkowe przymiaru.`,
            stan: { plk: plkSt() }, podswietl: ["prz" + j], widok: { plk: j, d: o.cofniecie + 60, odl: 330 } });
        }
      });
      // przyłożenie do boku
      listwa = { bok: pr.bok, odn: pr.odn, stol: 0 };
      const tekstPrzyloz = pr.odn === "dol"
        ? `Przyłóż listwę do ${BOKU[pr.bok]} szafki: cienkie ramię do przedniej krawędzi boku, koniec ${pr.bok === 1 ? "L" : "P"} równo ze spodem korpusu.`
        : `Przyłóż listwę do ${BOKU[pr.bok]} szafki: cienkie ramię do przedniej krawędzi boku, i dosuń ją, aż bolec oprze się o górę korpusu.`;
      K.push({ tekst: tekstPrzyloz, stan: { listwa }, podswietl: ["listwa"], widok: { cel: "korpus", odl: 1700 }, czas: 2000 });
      // punktowanie
      const ph = pr.cele.map(c => {
        const j = m[pr.cele.indexOf(c)];
        return { plk: j, d: wew ? o.cofniecie + d0 : d0, kod: wew ? kodPrz : kodPl, k: c.k };
      });
      const lista = ph.map(h => h.k + 1).sort();
      const ktore = n === 1 ? "w płaskowniku" : lista.length === 1 ? `w płaskowniku szuflady ${lista[0]}` : `w płaskownikach szuflad ${lista.slice(0, -1).join(", ")} i ${lista[lista.length - 1]}`;
      K.push({ tekst: wew ? `Punktuj otwór ${kodPrz} przymiaru (${d0} mm od kreski 0) ${ktore}.` : `Punktuj otwór ${kodPl} (${d0} mm od przedniej krawędzi) ${ktore}.`,
        punktuj: ph, widok: { odl: 1000, przod: 0.45 },
        uwaga: nl.otwory ? null : `⚠ Dalsze otwory prowadnicy ${prod.nazwa} o długości ${nl.nl} mm: brak sprawdzonych danych (placeholder). Na razie punktujemy tylko pierwszy otwór ${d0} mm.` });
    });

    listwa = Object.assign({}, listwa, { stol: 1 });
    K.push({ tekst: "Zdejmij listwę – miejsca wszystkich otworów prowadnic są zaznaczone na obu bokach.", stan: { listwa: Object.assign({}, listwa, { ukryta: 1 }), oba: 1 }, widok: { cel: "korpus", odl: 1450, przod: 3, gora: 0.45, sg: 0.3 } });
    return K;
  }

  function scenariusz(dane, o) {
    const w = policz(dane, o);
    return { korpus: { H: o.H, Dg: dane.wspolne.glebokoscBoku }, plaskowniki: o.fronty.length, kroki: kroki(dane, o, w), wynik: w };
  }
  window.KREATOR_SZUFLAD = { policz, scenariusz, okS };
})();
