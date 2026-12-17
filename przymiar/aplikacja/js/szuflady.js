// Kreator szuflad: odpowiedzi → obliczenia → lista kroków dla silnika.
// Konfiguracja: dwa listwy kątowe skręcone w listwę + 1, 2 albo 3 płaskowniki, wszystkie szuflady naraz.
(function () {
  "use strict";
  const D = window.PRZYMIAR_D;
  const JOIN = D.JOIN;
  // dozwolone osie płaskownika: obie śruby (±11) muszą trafić w szczelinę listwy kątowej
  const SLOTS = D.L.SX.concat(D.P.SX.map(([a, b]) => [a + D.SHIFT, b + D.SHIFT]));
  const okS = s => SLOTS.some(([a, b]) => s >= a + 11 - 1e-6 && s <= b - 11 + 1e-6);
  // boki: patrząc na szafkę od przodu; praca zaczyna się od prawego boku
  const BOKU = { 1: "prawego boku", 2: "lewego boku" };
  const fmt = v => { const n = Math.round(v * 2) / 2; return isNaN(n) ? String(v) : String(n || 0).replace(".", ","); };      // 17.12 (główny nadzór): dokładność 0,5 mm
  //     // v72 (Pan Adam): w meblarstwie pełne mm – bez połówek i dziesiątych (geometria bez zmian)

  function system(dane, o) {
    const prod = dane.producenci.find(p => p.id === o.prod);
    return prod.systemy.find(x => x.id === o.sys) || prod.systemy[0];
  }
  const PLK_SIATKA = d => d >= 37 && d <= 261 && (d - 37) % 32 === 0;      // otwory płaskownika O7–O14
  // ustawienia przymiaru: kreska 0 na v, otwór przymiaru p → wypada na v + p (zachłannie – najmniej przestawień)
  function pokrycie(cele, PD, vmax) {
    let rest = cele.slice(); const ust = [], poza = [];
    rest = rest.filter(t => { if (PD.some(p => t - p >= 0 && t - p <= vmax)) return true; poza.push(t); return false; });
    while (rest.length) {
      let best = null;
      rest.forEach(t => PD.forEach(p => {
        const v = t - p; if (v < 0 || v > vmax) return;
        const cov = rest.filter(u => PD.some(q => Math.abs(v + q - u) < 0.01));
        const sc = cov.length * 1000 - (p === 0 ? 0 : 1) * 10 - v * 0.001;
        if (!best || sc > best.sc) best = { v, cov, sc };
      }));
      ust.push({ v: best.v, otw: best.cov.map(u => ({ t: u, p: PD.find(q => Math.abs(best.v + q - u) < 0.01) })) });
      rest = rest.filter(u => !best.cov.includes(u));
    }
    return { ust, poza };
  }

  // Pan Adam 09.12: punktujemy tylko 2 otwory na prowadnicę – pierwszy (37) i jeden mniej więcej w połowie długości.
  // Drugi = otwór z tabeli producenta najbliżej NL / 2; najpierw szukany w rzędzie płaskownika (bez przymiaru).
  function srodekNL(nl) { const v = String(nl).match(/\d+/g).map(Number); return (Math.min(...v) + Math.max(...v)) / 2; }
  function dwaOtwory(row) {
    const pierwszy = row.otwory.find(x => x.d === 37) || { d: 37, typ: "sys" };
    const PD = Object.keys((window.KREATOR_DANE || {}).kodyPrzymiaru || { 261: 1 }).map(Number);
    const pol = srodekNL(row.nl) / 2, zasieg = vmaxPrzymiaru() + Math.max(...PD);   // ostatni otwór przymiaru od kreski 0 (przymiar 276: 261)
    let inne = row.otwory.filter(x => x.d > 37 + 40 && (PLK_SIATKA(x.d) || x.d <= zasieg));
    if (!inne.length) inne = row.otwory.filter(x => x.d > 37 + 40);     // nic w zasięgu – zostaje zaznaczenie miarką
    const blisko = arr => arr.slice().sort((a, b) => Math.abs(a.d - pol) - Math.abs(b.d - pol))[0];
    const naPl = inne.filter(x => PLK_SIATKA(x.d));
    const drugi = (naPl.length && Math.abs(blisko(naPl).d - pol) <= pol * 0.6) ? blisko(naPl) : blisko(inne);
    return drugi ? [pierwszy, drugi] : [pierwszy];
  }
  // największe przesunięcie przymiaru od zera (dosunięty do oporu = kreska 0 na 0), przy którym trzymają go jeszcze 2 śruby w fasolkach
  function vmaxPrzymiaru() {
    const P = window.PRZYMIAR_D.SZ, inSl = x => P.SL_SEG.some(([a, b]) => x - 2 >= a - 1e-6 && x + 2 <= b + 1e-6);
    // przymiar 12.12: mocowanie śrubami z BOLTS_PRI (teraz 13 + 161, po jednej w każdej fasolce) – przesuw wychodzi z modelu (ok. 94,75)
    const rob = P.BOLTS_PRI || P.P_BOLTS, VMAX = P.SCALE;
    const ok = v => rob.map(b => P.B + v + 1 - P.KL + b).filter(inSl).length >= 2;
    let v = 0; while (v < VMAX && ok(v + 1)) v++;   // ostatnie całe mm, przy którym śruby są jeszcze w fasolkach
    return v;
  }
  // ---------- obliczenia ----------
  function policz(dane, o) {
    const W = dane.wspolne, H = o.H, sz = o.szczelina != null ? o.szczelina : W.szczelina.mm, sd = o.szczelinaDol != null ? o.szczelinaDol : sz, off = W.osNadDolemFrontu.mm, tol = W.tolerancjaBazy.mm;
    const bazy = W.bazy.lista, wew = o.rodzaj === "wew";
    const przOff = wew ? window.SILNIK.PRZ_OFF : 0;
    const ostrz = [], info = [];
    const sys = system(dane, o), wien = W.gruboscWienca.mm;
    // 15.12 (nadzór): front wewnętrzny mieści się między wieńcami – dół dolnego frontu = wieniec + szczelina
    const fd = wew ? wien + sd : sd;
    const hSys = sys.wysokosc && sys.wysokosc.mm ? wien + sys.wysokosc.mm : null;
    // osie prowadnic
    let dol = fd; const sz_ = []; let komplet = null;      // S4: szczelina pod dolnym frontem
    if (o.tryb === "piny") {
      // wariant standardowy: szuflady na pinach przyrządu 60 / 346 / 632 – oba boki symetrycznie, bez mierzenia
      // Pan Adam 09.12: komplet – na dole płaskownik z elementem uzupełniającym (szuflada 1 zawsze na pinie, przymiar oparty o wieniec),
      // w środku sam płaskownik, u góry płaskownik z elementem uzupełniającym. Środkowy i górny ustawia się z wysokości frontów.
      // Po obróceniu na drugi bok górny przymiar jest na dole i znowu opiera się o wieniec – bez przekładania.
      const n = o.fronty.length, maFronty = o.fronty.every(f => f > 0);
      if (n > bazy.length) throw new Error("listwa ma piny najwyżej dla " + bazy.length + " szuflad");
      const row = sys.prowadnice.find(p => p.nl === o.nl) || sys.prowadnice[0];
      // Pan Adam 09.12 (ostatnia wersja): „przyrząd gotowy do pracy bez zmiany wymiaru” – płaskowniki zawsze na pinach
      // 60 / 346 / 632 (przy 2 szufladach 60 i 632). Fronty tylko sprawdzają, czy każda oś wypada w swoim froncie.
      const hs = n === 2 ? [bazy[0].s, bazy[2].s] : o.fronty.map((f, k) => bazy[k].s);
      if (maFronty) { let d = fd; o.fronty.forEach((f, k) => {
        if (hs[k] < d + 20 || hs[k] > d + f - 40) ostrz.push(`Szuflada ${k + 1}: pin ${fmt(hs[k])} mm nie wypada w jej froncie (front od ${fmt(d)} do ${fmt(d + f)} mm).`);
        d += f + sz; }); }
      const kompletOk = n >= 2 && !wew && dwaOtwory(row).every(x => PLK_SIATKA(x.d));
      hs.forEach((h, k) => { const b = bazy.find(x => Math.abs(x.s - h) < 0.01); sz_.push({ k, front: o.fronty[k] || 0, h, baza: b || null }); });
      if (kompletOk) {
        komplet = { dx: hs[n - 1] + hs[0] - JOIN };
        const gora = hs[n - 1] + window.SILNIK.PRZ_KRAWEDZ, sufit = H - W.gruboscWienca.mm;
        if (gora > sufit + 0.01) ostrz.push(`Górny element uzupełniający sięga ${fmt(gora)} mm od spodu, a wieniec górny zaczyna się na ${fmt(sufit)} mm – nie zmieści się. Górny płaskownik może być najwyżej na ${fmt(sufit - window.SILNIK.PRZ_KRAWEDZ)} mm.`);
      }
      if (hSys && bazy[0].s > hSys + 0.5)
        info.push(`Szuflada 1 jest ${fmt(bazy[0].s - hSys)} mm wyżej niż w katalogu ${sys.nazwa} (${fmt(sys.wysokosc.mm)} mm nad wieńcem = ${fmt(hSys)} mm od spodu). Front jedzie razem z szufladą – otwory we froncie wyznacza pomiar w części „Front”.`);
      if (hSys && bazy[0].s < hSys - 0.5)
        ostrz.push(`${sys.nazwa} wymaga osi co najmniej ${fmt(hSys)} mm od spodu, a pin szuflady 1 jest na ${bazy[0].s} mm. W takim przypadku wybrać sposób „Listwa z podziałką”.`);
      dol = 0;
    } else {
      // wariant według producenta: szuflada 1 na wysokości z katalogu, kolejne o tyle samo nad dolną krawędzią swojego frontu
      const h1 = hSys || dol + off;
      const odFrontu = h1 - dol;
      o.fronty.forEach((f, k) => {
        const h = dol + odFrontu;
        const baza = bazy.find(b => Math.abs(b.s - h) < 0.5);
        sz_.push({ k, front: f, dolFrontu: dol, h, baza: baza || null });
        dol += f + sz;
      });
      info.push(`Oś szuflady 1: ${fmt(h1)} mm od spodu${hSys ? ` (${sys.nazwa}: ${fmt(sys.wysokosc.mm)} mm nad wieńcem ${wien} mm)` : ` (${sys.nazwa}: katalog nie podaje wysokości od wieńca – przyjęto dół frontu + ${off} mm)`}. Każda kolejna szuflada ${fmt(odFrontu)} mm nad dolną krawędzią swojego frontu.`);
    }
    if (o.tryb !== "piny" && wew && dol - sz > H - wien) ostrz.push(`Fronty razem ze szczelinami sięgają ${fmt(dol - sz)} mm od spodu, a wieniec górny zaczyna się na ${fmt(H - wien)} mm. Zmniejszyć wysokości frontów.`);
    if (o.tryb !== "piny" && !wew && !(o.szafka && o.szafka.typ === "poch") && dol - sz > H) ostrz.push(`Fronty razem ze szczelinami (${fmt(dol)} mm) są wyższe niż korpus (${H} mm).`);
    // 15.12 (audyt): płaskownik (przy szufladach wewnętrznych stoi przOff nad osią) musi zmieścić się pod wieńcem górnym
    { const pol = window.PRZYMIAR_D.SZ.W / 2;
      sz_.forEach(d => { if (d.h + przOff + pol > H - wien + 0.01) ostrz.push(`Szuflada ${d.k + 1}: oś ${fmt(d.h)} mm jest za blisko wieńca górnego (${fmt(H - wien)} mm od spodu) – płaskownik się nie zmieści. Zmienić wysokości frontów.`);
        if (d.h + przOff - pol < wien - 0.01) ostrz.push(`Szuflada ${d.k + 1}: oś ${fmt(d.h)} mm jest za blisko wieńca dolnego (${fmt(wien)} mm od spodu) – płaskownik się nie zmieści. Podnieść dolny front.`); }); }
    // ustawienia na każdym boku: najpierw od spodu (pin albo odczyt), potem od góry z bolcem
    const Xh = { 1: { dol: h => h, b1: h => JOIN - 10 - (H - h), b2: h => JOIN - 50 - (H - h) },
                 2: { dol: h => JOIN - h, b1: h => 10 + (H - h), b2: h => 50 + (H - h) } };
    const boki = {};
    // śruby płaskownika (±11 od otworu pomiarowego) muszą trafić w szczeliny listwy – także po przestawieniu o PRZ_OFF, gdy otwory
    // zaznacza się przez element uzupełniający; gdzie nie trafiają, zostaje sposób bez listwy: kreska ołówkiem (js/szuflady-plaskownik.js)
    const rzad = dwaOtwory(sys.prowadnice.find(p => p.nl === o.nl) || sys.prowadnice[0]).every(x => PLK_SIATKA(x.d)), OFF_ = window.SILNIK.PRZ_OFF;
    const okPrzest = (s, bok) => wew || rzad || okS(s + (bok === 1 ? 1 : -1) * OFF_);
    [1, 2].forEach(bok => {
      boki[bok] = sz_.map(d => {
        for (const odn of ["dol", "b1", "b2"]) {
          if (odn !== "dol" && H < JOIN - 40) continue;
          // 12.12: na drugim boku listwa jest obrócona – przymiar zakładamy jako „B” (otwory znowu pod osią płaskownika),
          // więc płaskownik stoi zawsze NAD osią szuflady i nie wchodzi w wieniec dolny (zgłoszenie Pana Adama)
          const s = Xh[bok][odn](d.h) + (bok === 2 ? -przOff : przOff);
          const pin = !wew && odn === "dol" && d.baza ? bazy.find(b => Math.abs(b.s - s) < 0.01) : null;
          if ((pin || okS(s)) && okPrzest(s, bok)) return { k: d.k, odn, s, pin: pin ? pin.kod : null };
        }
        ostrz.push(`Szuflada ${d.k + 1} przy ${bok === 1 ? "prawym" : "lewym"} boku: śruby płaskownika nie trafiają w szczeliny listwy. Wysokość zaznaczyć kreską ołówkiem.`);
        return { k: d.k, odn: null, s: null };
      });
    });
    if (komplet) {      // komplet: te same odczyty na listwie; na drugim boku szuflada k leży na płaskowniku n−1−k
      const n = sz_.length, u = (k, d) => ({ k, odn: "dol", s: d.h, pin: d.baza ? d.baza.kod : null });
      boki[1] = sz_.map(d => u(d.k, d)); boki[2] = sz_.map(d => u(d.k, sz_[n - 1 - d.k]));
      for (let i = ostrz.length - 1; i >= 0; i--) if (/nie trafiają w szczeliny listwy/.test(ostrz[i])) ostrz.splice(i, 1);
      sz_.forEach(d => { if (!d.baza && !okS(d.h)) ostrz.push(`Szuflada ${d.k + 1}: odczyt ${fmt(d.h)} wypada między szczelinami listwy – śruby płaskownika nie trafiają w szczeliny listwy. Wysokość zaznaczyć kreską ołówkiem.`); });
    }
    // 17.12 (plan „fronty z pomiaru”, pkt 2): przy obniżonym albo podniesionym froncie oś prowadnicy może wyjść poza front – prowadnica nie wychodzi
    if (o.fronty && o.fronty.length) { let d = (wew ? wien : 0) + sd;
      o.fronty.forEach((f, k) => { const x = sz_[k]; if (x && (x.h < d || x.h > d + f) && !ostrz.some(t => t.startsWith(`Szuflada ${k + 1}: pin`))) ostrz.push(`Szuflada ${k + 1}: oś prowadnicy ${fmt(x.h)} mm nie wypada w jej froncie (front od ${fmt(d)} do ${fmt(d + f)} mm) – przy tym położeniu frontu prowadnica nie wychodzi.`); d += f + sz; }); }
    return { szuflady: sz_, boki, ostrz, info, wew, przOff, sys, komplet };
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

  // ---------- kroki (teksty bezosobowe, wzór: instrukcje zawiasów) ----------
  const TX_LISTWA = "Listwę lewą i prawą połączyć w jedną listwę kątową dwiema śrubami złącza.";
  const txUstaw = (nm, s) => `${nm} przykręcić do listwy i ustawić tak, aby otwór pomiarowy znalazł się przy wartości ${fmt(s)} na podziałce listwy. Następnie dokręcić śruby motylkowe.`;
  function kroki(dane, o, wynik) {
    const prod = dane.producenci.find(p => p.id === o.prod), W = dane.wspolne, sys = wynik.sys;
    const n = o.fronty.length, wew = wynik.wew;
    const nl = (sys.prowadnice.find(p => p.nl === o.nl) || sys.prowadnice[0]);
    const PD = Object.keys(dane.kodyPrzymiaru).map(Number).sort((a, b) => a - b);
    const otwory = dwaOtwory(nl).map(x => ({ d: x.d, typ: x.typ, t: x.d + (wew ? o.cofniecie : 0) }));
    const siatka = wew ? [] : otwory.filter(x => PLK_SIATKA(x.t));
    const resztaT = otwory.filter(x => !siatka.includes(x)).map(x => x.t);
    const pk = pokrycie(resztaT, PD, vmaxPrzymiaru());
    const OFF = window.SILNIK.PRZ_OFF;
    const typOtw = t => { const x = otwory.find(y => Math.abs(y.t - t) < 0.01); return x && x.typ === "opc" ? " – opcjonalny" : x && x.typ === "b" ? " – pod wkręt do płyty" : ""; };
    const K = [];
    const phys = Array.from({ length: n }, () => ({ on: 0, s: 0, pin: null, k: null, prz: 0 }));
    const nazwa = k => n === 1 ? "płaskownik" : `płaskownik szuflady ${k + 1}`;
    const plkSt = () => phys.map(f => ({ on: f.on, s: f.s, prz: f.prz, setv: f.prz ? f.setv : 0 }));
    const pinSt = () => phys.map(f => ({ on: f.pin ? 1 : 0 }));
    let listwa = { bok: 1, odn: "dol", stol: 1 }, bolecOn = false;
    if (wynik.komplet && !pk.ust.length) return krokiKomplet();
    function krokiKomplet() {
      const hs = wynik.szuflady.map(d => d.h), dx = wynik.komplet.dx;
      const st = hs.map((h, j) => ({ on: 1, s: h, prz: j === 0 ? "A" : j === n - 1 ? "B" : 0, setv: 0 }));
      const pins = wynik.szuflady.map(d => ({ on: d.baza ? 1 : 0 }));
      const kody = siatka.map(x => ({ kod: dane.kodyPlaskownika[x.t], d: x.t, typ: typOtw(x.t) }));
      const opis = kody.map(x => `${x.kod} (${fmt(x.d)} mm${x.typ})`).join(" i ");
      const wszystkie = `w płaskownikach szuflad ${hs.map((_, k) => k + 1).slice(0, -1).join(", ")} i ${n}`;
      const pkt = () => [].concat(...hs.map((_, j) => kody.map(k => ({ plk: j, d: k.d, kod: k.kod }))));
      const K2 = [];
      // 15.12 (nadzór): krok po kroku jak w zawiasach – najpierw listwy, potem każdy płaskownik osobno, potem elementy uzupełniające;
      // napis pojawia się tylko w kroku, w którym rusza się jego element
      K2.push({ tekst: TX_LISTWA,
        stan: { zlacze: 1 }, podswietl: ["P"], widok: { odl: 1200 },
        napisy: [{ t: "koniec L", lf: [0, -60, 0] }, { t: "koniec P", lf: [JOIN, -60, 0] }] });
      const stP = hs.map(h => ({ on: 0, s: h, prz: 0, setv: 0 })), pinP = hs.map(() => ({ on: 0 }));
      wynik.szuflady.forEach((d, j) => {
        stP[j] = { on: 1, s: d.h, prz: 0, setv: 0 }; if (d.baza) pinP[j] = { on: 1 };
        const st_ = { plk: stP.map(x => Object.assign({}, x)), pin: pinP.map(x => Object.assign({}, x)) };
        if (d.baza) K2.push({ tekst: `Płaskownik szuflady ${d.k + 1} przyłożyć do listwy. Pin przełożyć przez otwór U16 płaskownika do otworu ${d.baza.kod} listwy. Następnie dokręcić śruby motylkowe.`,
          stan: st_, podswietl: ["plk" + j, "pin" + j], otwory: [{ lf: [d.h, D.END + 6, 18], kod: `${d.baza.kod} · ${fmt(d.h)} mm`, duzy: true }], widok: { plk: j, odl: 420 } });
        else K2.push({ tekst: txUstaw(`Płaskownik szuflady ${d.k + 1}`, d.h),
          stan: st_, podswietl: ["plk" + j], odczyt: { plk: j, s: fmt(d.h) }, widok: { plk: j, odl: 230 } });
      });
      const naPrz = (j, v) => { stP[j] = Object.assign({}, stP[j], { prz: v }); return { plk: stP.map(x => Object.assign({}, x)) }; };
      K2.push({ tekst: "Element uzupełniający przyłożyć do dolnego płaskownika (szuflada 1) od strony spodu szafki. Kreskę 0 elementu ustawić na 0 mm na podziałce płaskownika. Następnie dokręcić śruby motylkowe.",
        stan: naPrz(0, "A"), podswietl: ["prz0"], widok: { plk: 0, odl: 420 },
        napisy: [{ t: "kreska 0 na 0 mm", lf: [hs[0] - 30, 70, 18], cls: "odczyt" }] });
      K2.push({ tekst: `Drugi element uzupełniający przyłożyć do górnego płaskownika (szuflada ${n}) od strony góry szafki. Kreskę 0 elementu ustawić na 0 mm. Następnie dokręcić śruby motylkowe. Przy lewym boku ten element będzie na dole.`,
        stan: naPrz(n - 1, "B"), podswietl: ["prz" + (n - 1)], widok: { plk: n - 1, odl: 420 },
        napisy: [{ t: "kreska 0 na 0 mm", lf: [hs[n - 1] + 30, 70, 18], cls: "odczyt" }] });
      K2.push({ tekst: "Przyrząd przyłożyć do prawego boku szafki. Cienkie ramię listwy docisnąć do przedniej krawędzi boku, a dolny element uzupełniający oprzeć na wieńcu dolnym.",
        stan: { listwa: { bok: 1, odn: "dol", stol: 0 } }, podswietl: ["prz0"], widok: { cel: "korpus", odl: 1700 }, czas: 2000 });
      K2.push({ tekst: `Prawy bok: punktakiem zaznaczyć otwory ${opis} ${wszystkie}.`, punktuj: pkt(), widok: { odl: 1000, przod: 0.45 } });
      K2.push({ tekst: "Przyrząd obrócić i przyłożyć do lewego boku szafki. Cienkie ramię listwy docisnąć do przedniej krawędzi boku. Element uzupełniający, który był u góry, oprzeć na wieńcu dolnym.",
        stan: { listwa: { bok: 2, odn: "dol", stol: 0, dx } }, podswietl: ["prz" + (n - 1)], widok: { cel: "korpus", odl: 1700 }, czas: 3200 });
      K2.push({ tekst: `Lewy bok: punktakiem zaznaczyć otwory ${opis} ${wszystkie}.`, punktuj: pkt(), widok: { odl: 1000, przod: 0.45 } });
      K2.push({ tekst: "Przyrząd zdjąć. Miejsca otworów prowadnic są zaznaczone na obu bokach.", stan: { listwa: { bok: 2, odn: "dol", stol: 1, dx, ukryta: 1 }, oba: 1 }, widok: { cel: "korpus", odl: 1450, przod: 3, gora: 0.45, sg: 0.3 } });
      return K2;
    }

    K.push({ tekst: TX_LISTWA,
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
        K.push({ tekst: `Listwę zdjąć z ${BOKU[prev.bok]} szafki i położyć na stole.`, stan: { listwa }, widok: { odl: 1500 } });
      }
      if (listwa.bok !== pr.bok) {
        listwa = { bok: pr.bok, odn: listwa.odn, stol: 1 };
        K.push({ tekst: "Listwę obrócić tak, aby koniec P był na dole. W tym położeniu pasuje do lewego boku szafki.",
          stan: { listwa }, podswietl: ["listwa"], widok: { odl: 1500 }, czas: 2200 });
      }
      // bolec
      if (pr.odn === "dol" && bolecOn) {
        bolecOn = false; K.push({ tekst: "Bolec wyjąć z listwy.", stan: { bolec: { on: 0 } }, widok: { odl: 700 } });
      }
      if (pr.odn !== "dol") {
        const koniec = pr.bok === 1 ? "P" : "L";
        const b = dane.bolec.find(x => x.koniec === koniec && (pr.odn === "b1") === (x.x === 7.5 || x.x === 678.5));
        bolecOn = true;
        K.push({ tekst: `Bolec włożyć w otwór ${b.kod} przy końcu ${koniec} listwy, od wewnętrznej strony kąta.`,
          stan: { bolec: { on: 1, x: b.x } }, podswietl: ["bolec"], widok: { lf: [b.x, 0, 0], odl: 380 },
          otwory: [{ lf: [b.x, -4, 3], kod: b.kod, duzy: true }], _bolec: b.x });
      }
      // przydział płaskowników
      const m = przydziel(phys, pr.cele);
      const uzyte = new Set(m);
      // płaskowniki, które przeszkadzają – zdejmij
      phys.forEach((f, j) => {
        if (uzyte.has(j) || !f.on) return;
        // 12.12: także gdy w tym położeniu listwy wszedłby w wieniec dolny albo górny
        const H = o.H, wien = dane.wspolne.gruboscWienca.mm, pol = window.PRZYMIAR_D.SZ.W / 2;
        const fiz = pr.bok === 1 ? f.s + (pr.odn === "b1" ? H + 10 - JOIN : pr.odn === "b2" ? H + 50 - JOIN : 0)
                                 : (pr.odn === "b1" ? H + 10 : pr.odn === "b2" ? H + 50 : JOIN) - f.s;
        const kolizja = pr.cele.some(c => Math.abs(c.s - f.s) < 42) || fiz - pol < wien - 0.01 || fiz + pol > H - wien + 0.01;
        if (kolizja) { f.on = 0; f.pin = null;
          K.push({ tekst: `Płaskownik z odczytu ${fmt(f.s)} mm odkręcić i odłożyć. Przy tym ustawieniu nie mieści się na boku.`, stan: { plk: plkSt(), pin: pinSt() }, widok: { odl: 1100 } }); }
      });
      pr.cele.forEach((c, i) => {
        const j = m[i], f = phys[j], nm = nazwa(c.k), Nm = nm[0].toUpperCase() + nm.slice(1), wasOn = f.on, wasPin = f.pin;
        if (wasOn && Math.abs(f.s - c.s) < 0.01 && f.pin === c.pin) { f.k = c.k; return; }
        const old = f.s;
        f.on = 1; f.s = c.s; f.pin = c.pin; f.k = c.k;
        const st = { plk: plkSt(), pin: pinSt() };
        const pinLf = [c.s, D.END + 6, 18];
        if (!wasOn) {
          if (c.pin) K.push({ tekst: `${Nm} przyłożyć do listwy. Pin przełożyć przez otwór U16 płaskownika do otworu ${c.pin} listwy. Następnie dokręcić śruby motylkowe.`,
            stan: st, podswietl: ["plk" + j, "pin" + j], otwory: [{ lf: pinLf, kod: "U16 → " + c.pin, duzy: true }], widok: { plk: j, odl: 420 } });
          else K.push({ tekst: txUstaw(Nm, c.s),
            stan: st, podswietl: ["plk" + j], odczyt: { plk: j, s: fmt(c.s) }, widok: { plk: j, odl: 230 } });
        } else {
          let t = `Śruby motylkowe płaskownika z odczytu ${fmt(old)} mm poluzować`;
          if (wasPin) t += `, a pin wyjąć z otworu ${wasPin}`;
          const teraz = n === 1 ? "" : ` To teraz ${nm}.`;
          t += (c.pin ? `. Płaskownik przesunąć i przełożyć pin do otworu ${c.pin}. Następnie dokręcić śruby.`
                     : `. Płaskownik przesunąć tak, aby otwór pomiarowy znalazł się przy wartości ${fmt(c.s)} na podziałce listwy. Następnie dokręcić śruby.`) + teraz;
          K.push({ tekst: t, stan: st, podswietl: ["plk" + j].concat(c.pin ? ["pin" + j] : []),
            otwory: c.pin ? [{ lf: pinLf, kod: "U16 → " + c.pin, duzy: true }] : [], odczyt: c.pin ? null : { plk: j, s: fmt(c.s) },
            widok: { plk: j, odl: c.pin ? 420 : 230 }, czas: 2000 });
        }
      });
      // pierwsza szuflada na pinie: element uzupełniający od strony spodu opiera się na wieńcu dolnym – dystans od dołu bez mierzenia
      // (Pan Adam 09.12). Z modelu: dolna krawędź przymiaru jest PRZ_KRAWEDZ (42) pod osią płaskownika → 60 − 42 = 18 = wieniec.
      let oparcie = false;
      const c1 = pr.cele.findIndex(c => c.k === 0 && c.pin);
      const bazaDol = dane.wspolne.bazy.lista[0].s, wien = dane.wspolne.gruboscWienca.mm;
      if (o.tryb === "piny" && pr.odn === "dol" && c1 >= 0 && !pk.ust.length && Math.abs(bazaDol - window.SILNIK.PRZ_KRAWEDZ - wien) < 0.5) {
        const j1 = m[c1], bylo = phys.findIndex(f => f.prz);
        phys.forEach(f => { f.prz = 0; });
        phys[j1].prz = pr.bok === 1 ? "A" : "B"; phys[j1].setv = Math.min(pr.bok === 1 ? 120 : 100, vmaxPrzymiaru());   // nie dalej niż pozwalają fasolki
        K.push({ tekst: bylo >= 0
            ? `Element uzupełniający przełożyć na płaskownik z pinem w otworze ${pr.cele[c1].pin}, od strony spodu szafki. Następnie dokręcić śruby motylkowe.`
            : `Element uzupełniający przykręcić do płaskownika szuflady 1 od strony spodu szafki. Następnie dokręcić śruby motylkowe. Element ustala odległość od wieńca dolnego.`,
          stan: { plk: plkSt() }, podswietl: ["prz" + j1], widok: { plk: j1, d: 200, odl: 420 } });
        oparcie = true;
      }
      // przyłożenie do boku
      listwa = { bok: pr.bok, odn: pr.odn, stol: 0 };
      const tekstPrzyloz = oparcie
        ? `Listwę przyłożyć do ${BOKU[pr.bok]} szafki. Cienkie ramię docisnąć do przedniej krawędzi boku, a element uzupełniający oprzeć na wieńcu dolnym.`
        : pr.odn === "dol"
        ? `Listwę przyłożyć do ${BOKU[pr.bok]} szafki. Cienkie ramię docisnąć do przedniej krawędzi boku, a koniec ${pr.bok === 1 ? "L" : "P"} wyrównać ze spodem boku.`
        : `Listwę przyłożyć do ${BOKU[pr.bok]} szafki. Cienkie ramię docisnąć do przedniej krawędzi boku, a bolec oprzeć o górną krawędź boku.`;
      K.push({ tekst: tekstPrzyloz, stan: { listwa }, podswietl: ["listwa"], widok: { cel: "korpus", odl: 1700 }, czas: 2000 });
      if (oparcie) { const j1 = m[c1];
        K.push({ tekst: "Sprawdzić, czy element uzupełniający leży na wieńcu dolnym na całej długości, bez szczeliny.", podswietl: ["prz" + j1],
          widok: { plk: j1, d: 160, odl: 700, przod: 0.5, gora: 0.05 } }); }
      // punktowanie: najpierw otwory płaskownika, potem przez przymiar
      const akt = pr.cele.map((c, i) => ({ c, j: m[i] })), BokD = pr.bok === 1 ? "Prawy bok" : "Lewy bok";
      const lista = akt.map(x => x.c.k + 1).sort();
      const ktore = n === 1 ? "w płaskowniku" : lista.length === 1 ? `w płaskowniku szuflady ${lista[0]}` : `w płaskownikach szuflad ${lista.slice(0, -1).join(", ")} i ${lista[lista.length - 1]}`;
      const naPl = n === 1 ? "na płaskownik" : lista.length === 1 ? `na płaskownik szuflady ${lista[0]}` : "na płaskowniki";
      const opisOtw = (arr, prz) => arr.map(x => `${x.kod} (${prz ? (x.d ? fmt(x.d) + " mm od kreski 0" : "przy kresce 0") : fmt(x.d) + " mm"}${x.typ || ""})`).join(", ").replace(/, ([^,]*)$/, " i $1");
      if (siatka.length) {
        const kody = siatka.map(x => ({ kod: dane.kodyPlaskownika[x.t], d: x.t, typ: typOtw(x.t) }));
        K.push({ tekst: `${BokD}: punktakiem zaznaczyć ${kody.length === 1 ? "otwór" : "otwory"} ${opisOtw(kody)} ${ktore}.`,
          punktuj: [].concat(...akt.map(x => kody.map(k => ({ plk: x.j, d: k.d, kod: k.kod })))), widok: { odl: 1000, przod: 0.45 } });
      }
      if (pk.ust.length) {
        if (Math.abs(OFF) > 0.01 && !wew) {      // otwory przymiaru leżą poza osią rzędu płaskownika – przestaw płaskowniki
          akt.forEach(x => {
            const sg = pr.bok === 1 ? 1 : -1;      // bok 2: listwa obrócona – przesunięcie w górę to −OFF na podziałce, przymiar „B”
            const f = phys[x.j], s2 = f.s + sg * OFF;
            const wasPin = f.pin; f.s = s2; f.pin = null;
            const ktory = n === 1 ? "Płaskownik" : `Płaskownik szuflady ${x.c.k + 1}`;
            const pierwszy = !akt.some(y => y.przes); x.przes = true;
            K.push({ tekst: `${pierwszy ? `Otwory elementu uzupełniającego leżą ${fmt(Math.abs(OFF))} mm niżej niż rząd otworów płaskownika. ` : ""}${wasPin ? `Pin wyjąć z otworu ${wasPin}. ` : ""}${ktory} przesunąć o ${fmt(Math.abs(OFF))} mm w górę – otwór pomiarowy przy wartości ${fmt(s2)} na podziałce listwy. Następnie dokręcić śruby.`,
              stan: { plk: plkSt(), pin: pinSt() }, podswietl: ["plk" + x.j], odczyt: { plk: x.j, s: fmt(s2) }, widok: { plk: x.j, odl: 260 } });
          });
        }
        const ak2 = akt;
        pk.ust.forEach((u, ui) => {
          ak2.forEach(x => { phys[x.j].prz = pr.bok === 2 ? "B" : "A"; phys[x.j].setv = u.v; });
          K.push({ tekst: ui === 0 ? `${ak2.length === 1 ? "Element uzupełniający" : "Elementy uzupełniające"} założyć ${naPl}. Kreskę 0 ustawić na ${fmt(u.v)} mm na podziałce płaskownika. Następnie dokręcić śruby motylkowe.`
                                   : `${ak2.length === 1 ? "Element uzupełniający" : "Elementy uzupełniające"} przesunąć tak, aby kreska 0 znalazła się przy ${fmt(u.v)} mm na podziałce płaskownika. Następnie dokręcić śruby.`,
            stan: { plk: plkSt() }, podswietl: ak2.map(x => "prz" + x.j), widok: { plk: ak2[0] ? ak2[0].j : 0, d: u.v + 60, odl: 360 } });
          const kody = u.otw.map(z => ({ kod: dane.kodyPrzymiaru[z.p], d: z.p, typ: typOtw(z.t), t: z.t }));
          K.push({ tekst: `${BokD}: punktakiem zaznaczyć ${kody.length === 1 ? "otwór" : "otwory"} elementu uzupełniającego ${opisOtw(kody, true)} ${ktore}. ${kody.length === 1 ? "Wypada" : "Wypadają"} na ${kody.map(k => fmt(k.t)).join(" i ")} mm od przedniej krawędzi.`,
            punktuj: [].concat(...ak2.map(x => kody.map(k => ({ plk: x.j, d: k.d, kod: k.kod, prz: 1 })))), widok: { odl: 1000, przod: 0.45 } });
        });
        ak2.forEach(x => { phys[x.j].prz = 0; });
        K.push({ tekst: ak2.length === 1 ? "Element uzupełniający zdjąć z płaskownika." : "Elementy uzupełniające zdjąć z płaskowników.", stan: { plk: plkSt() }, widok: { odl: 1000 } });
      }
      if (pk.poza.length && pr === przebiegi[0])
        K.push({ tekst: `${pk.poza.length === 1 ? "Otwór" : "Otwory"} ${pk.poza.map(fmt).join(" i ")} mm od przedniej krawędzi zaznaczyć miarką na obu bokach – poza zasięgiem przyrządu.`, widok: { odl: 1000 } });
    });

    listwa = Object.assign({}, listwa, { stol: 1 });
    K.push({ tekst: "Przyrząd zdjąć. Miejsca otworów prowadnic są zaznaczone na obu bokach.", stan: { listwa: Object.assign({}, listwa, { ukryta: 1 }), oba: 1 }, widok: { cel: "korpus", odl: 1450, przod: 3, gora: 0.45, sg: 0.3 } });
    return K;
  }

  function scenariusz(dane, o) {
    const w = policz(dane, o);
    const sys = w.sys, nl = sys.prowadnice.find(p => p.nl === o.nl) || sys.prowadnice[0];
    return { korpus: { H: o.H, Dg: dane.wspolne.glebokoscBoku }, plaskowniki: o.fronty.length, kroki: kroki(dane, o, w), wynik: w, dwa: dwaOtwory(nl) , koniec: "Miejsca otworów są zaznaczone. Nawiercić otwory i przykręcić prowadnice według instrukcji producenta." };
  }
  window.KREATOR_SZUFLAD = { policz, scenariusz, okS, dwaOtwory, PLK_SIATKA, pokrycie, vmaxPrzymiaru };   // dwaOtwory, PLK_SIATKA – też dla szuflady-plaskownik.js
})();
