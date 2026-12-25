// SŁUPKI (dział Zawiasy) – lista zmian Pana Adama 16.12, wersja 4: słupek klasyczny, narożnikowy (front łamany) i równoległy z blendą,
// z jednym frontem albo z kilkoma. Ekrany, obliczenia, rozpiska i instrukcje 3D. Wywoływane z js/zawiasy.js (c – jego funkcje).
//
// Ścieżka: wysokość słupka → [równoległy: liczba i wysokość blend] → liczba frontów → [rodzaj zawiasu, frontu] → każdy front: wysokość, położenie
// → każdy front: liczba zawiasów, odległości → [narożnikowy: drugi front względem pierwszego] → Mocowanie i strona → prowadnik → wynik.
//
// Wszystkie wysokości liczone od dolnej krawędzi słupka (bez nóżek) w górę. odp.fr[i] = { H | null – wysokość dobrana przez aplikację,
//   ref: "front" (od poprzedniego frontu) | "dol" (od dolnej krawędzi słupka), v – wpisana wartość, n – liczba zawiasów, odlG, odlD, sr – środkowe, H2, od2 }
window.SLUPKI = function (c) {
  "use strict";
  const { fmt, fmtU, r1, mm: _mm, pyt, ostrz, info, duza, ol, maleLit, rozlozH, ilePodp, kodOdl, zOdp, IMG, P, V21: V } = c;
  const MAX = 8, NOGI = 100, LUZ = 3, GORA = 4, G3 = window.SLUPKI_3D || { kafel: () => null, rysuj: () => null, OR: "#e2761b", CZ: "#1a1a1a", ZLE: "#c62828" };
  const o = () => c.odp();
  const A = () => window.APLIKACJA, SI = () => window.FRONTY_SILNIK;
  const nar = () => o().odmiana === "narozna", rown = () => o().odmiana === "wneka", lewa = () => o().strona === "lewe";
  const wielBl = () => rown() && (o().blendy || 1) > 1;                 // tyle samo blend co frontów – te same wysokości
  const wp = () => !rown() && o().frontTyp === "wpuszczany";
  // 17.12 (Pan Adam): osobno wieniec górny, wieniec dolny i szczelina – ekran „Wieńce i szczelina” w js/zawiasy.js; front nakładany: wieńce 18 mm
  const wieniec = k => (wp() ? (o()[k] != null ? o()[k] : o().wien != null ? o().wien : 18) : 18), wG = () => wieniec("wienG"), wD = () => wieniec("wienD"), szcz = () => (o().szcz != null ? o().szcz : LUZ), f1 = v => (wp() ? fmtU(v) : fmt(v));
  const nF = () => (wielBl() ? o().blendy : o().nF || 1);
  const baza = () => (rown() && !wielBl() ? o().blendaH || o().bok : o().bok);      // element, od którego dolnej krawędzi liczy się położenie frontów
  const zawN = n => `${n} zawias${n < 5 ? "y" : "ów"}`;
  const lista = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " i " + a[a.length - 1];
  const fr = () => { const q = o(); if (!Array.isArray(q.fr) || typeof q.fr[0] === "number") q.fr = []; while (q.fr.length < nF()) q.fr.push({ H: null, ref: "front", v: null }); return q.fr; };

  // ---------- obliczenia ----------
  const dolStart = () => (rown() ? 0 : wp() ? r1(wD() + szcz()) : LUZ);
  const goraKoniec = () => (rown() ? baza() : baza() - (wp() ? wG() + szcz() : GORA));
  const zDolu = (f, i) => i === 0 && (f.v == null || f.v === f.vAuto);      // front 1 w położeniu domyślnym – idzie za zmianą wieńca i szczeliny
  // podpowiedź odległości zawiasu (jak w szafkach): front wystaje poza element z prowadnikiem o co najmniej 20 mm → dalszy otwór bolca
  function podp(wyst) {
    if (!(wyst >= 20)) return 100;
    const L = c.DF().zawiasy.odleglosci.map(x => x.mm).sort((a, b) => a - b);
    return L.find(d => d > 100 && d - wyst >= 97) || L[L.length - 1];
  }
  // fronty od dołu: H, od (dolna krawędź nad dolną krawędzią słupka), top, zawiasy z (od dołu frontu); hB, oB – element z prowadnikiem
  function fronty() {
    const F = fr(), n = nF(), out = [];
    for (let i = 0; i < n; i++) {
      const f = F[i], pop = out[i - 1], zost = n - i, start = pop ? pop.top : 0;
      const v = zDolu(f, i) ? dolStart() : f.v != null ? f.v : LUZ, od = r1(f.ref === "dol" || !pop ? v : start + v);
      let rowne = (goraKoniec() - od - (zost - 1) * LUZ) / zost; rowne = Math.floor(rowne + 1e-6); if (pop && pop.auto && rowne >= pop.H && rowne - pop.H < n) rowne = pop.H;      // reszta z dzielenia zostaje u góry
      const H = f.H != null ? f.H : Math.max(100, rowne);
      const oB = wielBl() ? od : 0, hB = wielBl() ? H : baza(), top = r1(od + H);
      const pG = podp(top - (oB + hB)), pD = podp(oB - od), odlG = f.odlG || pG, odlD = f.odlD || pD, nz0 = ilePodp(H), nz = f.n || nz0;
      const rz = rozlozH(H, nz, odlD, odlG), z = f.sr && f.sr.length === nz - 2 ? [rz[0]].concat(f.sr, [rz[nz - 1]]) : rz;
      const q = { i, f, H, od, top, v, rowne, auto: f.H == null, przerwa: pop ? r1(od - pop.top) : null, oB, hB, pG, pD, odlG, odlD, nz, nz0, z, t: n > 1 ? `front ${i + 1}` : "" };
      if (nar()) {          // drugi front – tylko względem pierwszego; tyle samo zawiasów
        q.H2 = f.H2 != null ? f.H2 : H; q.od2 = f.od2 || 0; q.top2 = r1(q.od2 + q.H2);
        q.odlG2 = Math.max(odlG, podp(q.top2 - H)); q.odlD2 = Math.max(odlD, podp(-q.od2));
        q.z2 = q.H2 === H && !q.od2 ? z.slice() : rozlozH(q.H2, nz, q.odlD2, q.odlG2);
      }
      out.push(q);
    }
    return out;
  }
  const etap2 = () => nar() && o().elMoc === "front";
  // ustawienia kreatora zawiasów dla jednego frontu (policz, scenZawias, pfAkt…)
  const dlaFrontu = (q, e2, fn) => zOdp(e2
    ? { etap: 2, kat: "uzup", el: "front", pol: "obok", bok: q.H, H: q.H2, od: q.od2, odG: r1(q.H - q.top2), odlG: q.odlG2, odlD: q.odlD2, n: q.nz, zaw: q.nz > 2 ? q.z2 : undefined }
    : { etap: 1, kat: nar() ? "155" : rown() ? "rown" : o().kat || "std", el: rown() ? "front" : "korpus", pol: rown() ? "obok" : "rowno", bok: q.hB, H: q.H, od: r1(q.od - q.oB), odG: r1(q.oB + q.hB - q.top), odlG: q.odlG, odlD: q.odlD, n: q.nz, zaw: q.nz > 2 ? q.z : undefined }, fn);

  // elementy z prowadnikami: bok słupka, blenda (blendy) albo pierwsze fronty (narożnikowy, etap 2); zawiasy m od góry
  function plansze(e2) {
    const F = fronty(), zb = [], dod = (b, q, j, n, z, od0) => {
      const y = r1(od0 + z);
      b.m.push({ q, j, n, z, y, t: (q.t ? q.t + ", " : "") + `zawias ${j + 1}` });
    };
    if (e2) F.forEach(q => { const b = { H: q.H, F: [q], oB: q.od, rola: "front1", m: [] }; q.z2.forEach((z, j) => dod(b, q, j, q.nz, z, q.od2)); zb.push(b); });
    else if (wielBl()) F.forEach(q => { const b = { H: q.H, F: [q], oB: q.od, rola: "blenda", m: [] }; q.z.forEach((z, j) => dod(b, q, j, q.nz, z, 0)); zb.push(b); });
    else { const b = { H: baza(), F, oB: 0, rola: rown() ? "blenda" : "bok", m: [] }; F.forEach(q => q.z.forEach((z, j) => dod(b, q, j, q.nz, z, q.od))); zb.push(b); }
    const pf = dlaFrontu(F[0], e2, c.pfAkt);
    zb.forEach(b => {
      b.m.sort((a, d) => d.y - a.y);
      b.m.forEach(m => {
        // wysokość prowadnika = wysokość puszki, pełne mm. Jedyny wyjątek (Pan Adam 25.12, „liczymy od dołu”): górny zawias z otworem bolca i luzem 4 mm
        // u góry – luz liczy się jak 3 mm, ta sama nastawa z góry i z dołu (zawias 100 → 103)
        const gorny = m.j === m.n - 1 && r1(b.H - (e2 ? m.q.top2 : m.q.top - b.oB)) === GORA && !!kodOdl(e2 ? m.q.odlG2 : m.q.odlG);
        m.yp = Math.round(m.y) + (gorny ? 1 : 0);
        m.zle = m.y < 0 || m.y > b.H ? "poza" : b.rola === "bok" && (m.y - 20 < wD() || m.y + 20 > b.H - wG()) ? "wieniec" : m.y < 20 || m.y > b.H - 20 ? "poza" : "";
      });
      b.F.forEach(q => przydziel(b, b.m.filter(m => m.q === q)));
      b.klucz = b.H + "|" + b.m.map(m => [m.y, m.yp, m.sp].join(":")).join(",");
    });
    return { zb, pf };
  }
  const wielka = t => t.replace(/^./, x => x.toUpperCase());
  const ELD = { bok: "boku", blenda: "blendy", front1: "pierwszego frontu" }, ELM = { bok: "bok", blenda: "blenda", front1: "pierwszy front" };

  // ostrzeżenia: {t – tekst, f – numery frontów, f2 – drugie fronty, m – prowadniki "front|zawias"}; do = ile frontów już wpisanych
  function bledy(ile, bezZaw) {
    const F = fronty().slice(0, ile == null ? MAX : ile), B = [], H = o().bok, N = q => F.length > 1 || nF() > 1 ? `Front ${q.i + 1}` : "Front", dod = (t, x) => B.push(Object.assign({ t, f: [], f2: [], m: [] }, x));
    const co = rown() && !wielBl() ? "blendy" : "słupka";
    F.forEach((q, i) => {
      F.slice(0, i).forEach(p => {
        const z = r1(Math.min(p.top, q.top) - Math.max(p.od, q.od));
        if (z > 0) dod(`Fronty ${p.i + 1} i ${q.i + 1} nachodzą na siebie o <b>${fmt(z)} mm</b>.`, { f: [p.i, q.i] });
        if (nar() && !bezZaw) { const z2 = r1(Math.min(p.od + p.top2, q.od + q.top2) - Math.max(p.od + p.od2, q.od + q.od2)); if (z2 > 0) dod(`Drugie fronty przy frontach ${p.i + 1} i ${q.i + 1} nachodzą na siebie o <b>${fmt(z2)} mm</b>.`, { f2: [p.i, q.i] }); }
      });
      if (q.top > H) dod(`${N(q)} wystaje <b>${fmt(q.top - H)} mm</b> ponad słupek.`, { f: [i] });
      if (q.od < -NOGI) dod(`${N(q)} schodzi <b>${fmt(-q.od)} mm</b> poniżej dolnej krawędzi słupka – niżej niż nóżki (${NOGI} mm).`, { f: [i] });
      if (wp() && (q.od < wD() || (q.top > r1(H - wG()) && q.top <= H))) dod(`${N(q)} wpuszczany zachodzi na wieniec ${q.od < wD() ? "dolny" : "górny"} o <b>${f1(r1(q.od < wD() ? wD() - q.od : q.top - H + wG()))} mm</b>.`, { f: [i] });
      if (bezZaw) return;
      if (nar()) {
        if (q.od + q.top2 > H) dod(`Drugi front${F.length > 1 ? ` przy froncie ${i + 1}` : ""} wystaje <b>${fmt(q.od + q.top2 - H)} mm</b> ponad słupek.`, { f2: [i] });
        if (q.od + q.od2 < -NOGI) dod(`Drugi front${F.length > 1 ? ` przy froncie ${i + 1}` : ""} schodzi <b>${fmt(-q.od - q.od2)} mm</b> poniżej dolnej krawędzi słupka – niżej niż nóżki (${NOGI} mm).`, { f2: [i] });
      }
    });
    if (!bezZaw) [false].concat(nar() ? [true] : []).forEach(e2 => plansze(e2).zb.forEach(b => b.m.forEach(m => {
      if (!m.zle || m.q.i >= F.length) return;
      const gdzie = m.y < 0 ? `${fmt(-m.y)} mm poniżej dolnej krawędzi` : m.y > b.H ? `${fmt(m.y - b.H)} mm ponad górną krawędź` : m.y < b.H / 2 ? `${fmt(m.y)} mm od dolnej krawędzi` : `${fmt(b.H - m.y)} mm od górnej krawędzi`;
      const kto = `Prowadnik (${m.t}${e2 ? ", drugi front" : ""})`;
      dod(m.zle === "wieniec" ? `${kto} wypada na wieńcu ${m.y < b.H / 2 ? "dolnym" : "górnym"}: ${gdzie} ${ELD[b.rola]}.` : `${kto} wypada poza ${{ bok: "bokiem", blenda: "blendą", front1: "pierwszym frontem" }[b.rola]}${m.y >= 0 && m.y <= b.H ? " (za blisko krawędzi)" : ""}: ${gdzie} ${ELD[b.rola]}.`, e2 ? { m2: [m.q.i + "|" + m.j] } : { m: [m.q.i + "|" + m.j] });
    })));
    return B;
  }
  const ostrzezenia = B => B.map(b => ostrz(b.t)).join("");

  // ---------- obrazki: słupek składany z każdym krokiem ----------
  // ile – ile frontów już stoi, akt – ustawiany (pomarańczowy), x – nadpisania
  function scena(ile, akt, x) {
    x = x || {};
    const F = fronty().slice(0, ile), B = x.czyste ? [] : bledy(ile, x.bezZaw), zf = new Set([].concat(...B.map(b => b.f))), zf2 = new Set([].concat(...B.map(b => b.f2))), zm = new Set([].concat(...B.map(b => b.m)));
    const bl = !rown() ? null : wielBl() ? F.map(q => ({ od: q.od, H: q.H, hl: x.hlBl && q.i === akt })) : [{ od: 0, H: baza(), hl: x.hlBl }];
    return Object.assign({ odm: o().odmiana || "zwykla", wp: wp(), wien: wp() ? [wG(), wD()] : undefined, bok: o().bok || 2000, lewa: lewa(), blendy: bl,
      fronty: F.map(q => ({ od: q.od, H: q.H, hl: q.i === akt && !x.drugi, zle: zf.has(q.i), z: x.bezZaw ? [] : q.z, zleZ: q.z.map((_, j) => zm.has(q.i + "|" + j)),
        H2: nar() && !x.bezDrugich ? q.H2 : 0, od2: q.od2, z2: x.bezZaw ? [] : q.z2, hl2: q.i === akt && x.drugi, zle2: zf2.has(q.i) })) }, x.o);
  }
  const DOL = () => rown() && !wielBl() ? ["dolna", "krawędź", "blendy"] : ["dolna", "krawędź", "słupka"];
  const ramka = s => `<div id="sl-obr" style="margin:10px 0 4px">${s || ""}</div><div id="sl-ostrz"></div>`;
  const obr = s => { const e = document.getElementById("sl-obr"); if (e) e.innerHTML = s || ""; };
  const pokazB = B => { const e = document.getElementById("sl-ostrz"); if (e) e.innerHTML = ostrzezenia(B); };
  const rys = x => G3.rysuj(Object.assign({ duze: 1.8 }, x)) || "";

  // ---------- ekrany ----------
  const PS = {}, idz = k => A().idzDo(k);
  const kolejny = i => (i + 1 < nF() ? P["slH" + (i + 2)] : P.slZaw1);
  const naGore = () => { const e = document.querySelector("main"); if (e) e.scrollTop = 0; window.scrollTo(0, 0); };
  // ekran wysokości: kafelki, pole i obrazek, który zmienia się przy wpisywaniu
  function ekranH(x) {
    const jest = x.lista.find(w => w[0] === x.v);
    pyt({ tytul: x.tytul, opis: (x.opis || "") + ramka(), wybrany: jest ? x.v : undefined,
      guziki: x.lista.map(([w, s, z]) => ({ t: `${fmt(w)} mm`, s, v: w, ust: () => x.zapisz(w, z) })),
      pola: { naglowek: "Inna wartość:", etykiety: [x.et], min: x.min, max: x.max, blad: x.blad, wartosci: () => [x.akt()], zapisz: w => { if (w[0] !== x.akt() || !jest) x.zapisz(r1(w[0])); } },
      dalej: () => x.dalej() });
    const i = document.querySelector("#p-wpisz input"); if (i && !jest && x.v != null) { i.value = fmt(x.v); document.getElementById("p-dalej").disabled = false; }
    x.rysuj();
    if (i) i.addEventListener("input", () => { const w = parseFloat(String(i.value).replace(",", ".")); if (w >= x.min && w <= x.max) { x.zapisz(r1(w)); x.rysuj(); } });
    naGore();
  }

  PS.slWys = () => {
    const q = o(); if (q.bok == null) q.bok = 2000;
    ekranH({ tytul: "Wysokość słupka", opis: "Wysokość samego słupka, bez nóżek – od dolnej do górnej krawędzi boku.", v: q.bok, akt: () => o().bok, min: 600, max: 2800, et: "Wysokość słupka bez nóżek (mm):",
      lista: [[2000, "słupek 2000 mm"], [2100, "słupek 2100 mm"], [2200, "słupek 2200 mm"]], zapisz: w => { o().bok = w; },
      rysuj: () => obr(rys({ odm: q.odmiana || "zwykla", bok: o().bok, lewa: lewa(), hlBok: true, h: 280, wym: [{ y0: 0, y1: o().bok, t: ["wysokość słupka", `${fmt(o().bok)} mm`, "bez nóżek"], k: 0 }], blendy: rown() ? [{ od: 0, H: o().bok }] : null })),
      dalej: () => idz(rown() ? P.slBlendy : P.slIle) });
  };
  const kafel = (n, x) => { const z = { nF: n, fr: [], blendy: 1 }; return zOdp(Object.assign(z, x && x.odp), () => G3.kafel(scena(n, -1, x))); };
  PS.slBlendy = () => {
    const q = o();
    pyt({ tytul: "Liczba blend", opis: "Blenda to wąski pas płyty przy szafce, do którego przykręca się prowadniki zawiasów.", wybrany: q.blendy,
      guziki: [1, 2, 3, 4].map(n => ({ t: n === 1 ? "Jedna duża blenda" : `${n} blendy`, s: n === 1 ? "Obok jednej blendy może być jeden front albo kilka." : `Obok każdej blendy jeden front tej samej wysokości (${n} fronty).`, v: n, img: kafel(n === 1 ? 2 : n, { hlBl: n === 1, odp: { blendy: n, blendaH: null }, o: { blendy: undefined } }) || IMG.wneka(), ust: () => { o().blendy = n; } })),
      pola: { naglowek: "Inna wartość:", etykiety: ["Liczba blend:"], min: 1, max: MAX, blad: `Liczba blend: od 1 do ${MAX}.`, wartosci: () => [o().blendy], zapisz: x => { o().blendy = Math.round(x[0]); } },
      dalej: () => { if (wielBl()) o().nF = o().blendy; idz(wielBl() ? P.prodRown : P.slBlendaH); } });
  };
  PS.slBlendaH = () => {
    const q = o(); if (q.blendaH == null || q.blendaB !== q.bok) q.blendaH = q.bok; q.blendaB = q.bok;
    ekranH({ tytul: "Wysokość blendy", opis: "Dolna krawędź blendy na równi z dolną krawędzią słupka.", v: q.blendaH, akt: () => o().blendaH, min: 200, max: 2800, et: "Wysokość blendy (mm):",
      lista: [[q.bok, "taka sama jak słupek"]], zapisz: w => { o().blendaH = w; },
      rysuj: () => obr(rys({ odm: "wneka", bok: o().bok, lewa: lewa(), h: 280, blendy: [{ od: 0, H: o().blendaH, hl: true, prz: false }], wym: [{ y0: 0, y1: o().blendaH, t: ["blenda", `${fmt(o().blendaH)} mm`], k: 0 }] })),
      dalej: () => idz(P.slIle) });
  };
  PS.slIle = () => {
    const q = o();
    pyt({ tytul: "Liczba frontów", opis: "Fronty na zawiasach, jeden nad drugim. Szuflad i sprzętu (na przykład piekarnika) między frontami nie liczyć – to będzie przerwa.", wybrany: q.nF,
      guziki: [1, 2, 3, 4].map(n => ({ t: n === 1 ? "Jeden duży front" : `${n} fronty`, v: n, img: kafel(n) || IMG.slupekFronty(n), ust: () => { o().nF = n; } })),
      pola: { naglowek: "Inna wartość:", etykiety: ["Liczba frontów:"], min: 1, max: MAX, blad: `Liczba frontów: od 1 do ${MAX}.`, wartosci: () => [o().nF], zapisz: x => { o().nF = Math.round(x[0]); } },
      dalej: () => { o().frontow = nF() > 1 ? "kilka" : "jeden"; idz(P.poOdmianie()); } });
  };
  const ktory = i => nF() < 2 ? "" : i === 0 ? " (najniższy)" : i === nF() - 1 ? " (najwyższy)" : "";
  const co = () => (wielBl() ? "blenda i front" : "front"), coD = () => (wielBl() ? "blendy i frontu" : "frontu"), numer = i => (nF() > 1 ? ` ${i + 1}` : "");
  const wymFrontu = q => ({ y0: q.od, y1: q.top, t: [`${co()}${numer(q.i)}`, `${fmt(q.H)} mm`], k: 0 });

  function ekrH(i) {
    const q = fronty()[i], n = nF(), zost = n - i, L = [];
    const dobr = zOdp({ fr: fr().map((f, j) => j === i ? Object.assign({}, f, { H: null }) : f) }, () => fronty()[i].H);
    L.push([dobr, zost === 1 ? (rown() ? `do górnej krawędzi ${wielBl() ? "słupka" : "blendy"}` : wp() ? `do wieńca górnego, szczelina ${f1(szcz())} mm` : `do górnej krawędzi słupka, ${GORA} mm luzu`) : `wszystkie pozostałe fronty równe (${zost} × ${fmt(dobr)} mm)`, "auto"]);
    if (i > 0 && q.f.H !== fronty()[i - 1].H && fronty()[i - 1].H !== dobr) L.push([fronty()[i - 1].H, `taka sama jak front ${i}`]);
    if (n > 1 && i === 0 && dobr !== 713) L.push([713, "jak front szafki dolnej 720 mm"]);
    ekranH({ tytul: `Wysokość ${coD()}${numer(i)}${ktory(i)}`, opis: i ? `Front ustawiany jest na pomarańczowo. Fronty numerowane od dołu.` : n > 1 ? "Najniższy front, na pomarańczowo. Fronty numerowane od dołu." : "Wysokość od dolnej do górnej krawędzi frontu.", v: q.H, akt: () => fronty()[i].H, min: 100, max: 2800, et: `Wysokość ${coD()}${numer(i)} (mm):`,
      lista: L, zapisz: (w, z) => { fr()[i].H = z === "auto" ? null : w; },
      rysuj: () => { const f = fronty()[i]; obr(rys(scena(i + 1, i, { bezZaw: true, bezDrugich: true, o: { h: 290, wym: [wymFrontu(f)], alt: `słupek, front ${i + 1}` } }))); pokazB(bledy(i + 1, true).filter(b => b.f.includes(i))); },
      dalej: () => idz(P["slPol" + (i + 1)]) });
  }
  // położenie: − / + i pole; kolejny front – od poprzedniego frontu (przerwa) albo od dolnej krawędzi słupka
  function ekrPol(i) {
    const f = fr()[i]; if (zDolu(f, i)) f.v = f.vAuto = dolStart(); else if (f.v == null) f.v = LUZ;
    const CO = rown() && !wielBl() ? "blendy" : "słupka", minV = -500;
    pyt({ tytul: `Położenie ${coD()}${numer(i)}`, guziki: [], natychmiast: false, dalej: () => idz(kolejny(i)),
      opis: i ? "Położenie od poprzedniego frontu (przerwa) albo od dolnej krawędzi " + CO + ". Przerwa może być duża, na przykład na piekarnik albo szuflady." : `Wymiar od dolnej krawędzi ${CO}, nie od nóżek. Plus – front wyżej, minus – front niżej niż dolna krawędź ${CO}.${wp() ? ` Front wpuszczany leży nad wieńcem dolnym: wieniec ${f1(wD())} mm + szczelina ${f1(szcz())} mm = ${f1(dolStart())} mm.` : ""}` });
    const g = document.getElementById("p-guziki"), bt = "width:64px;min-height:56px;flex:none;justify-content:center;display:flex;align-items:center";
    g.innerHTML = `<div style="text-align:center;grid-column:1/-1">
      ${i ? `<div class="sekcja przel-strony" id="sl-ref"><span>Wymiar liczony od:</span><button type="button" data-v="front">poprzedniego frontu</button><button type="button" data-v="dol">dolnej krawędzi ${CO}</button></div>` : ""}
      <div id="sl-obr" style="display:flex;gap:6px;justify-content:center;align-items:stretch;margin:6px 0"></div>
      <div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:8px">
        <button type="button" class="duzy" id="pr-minus" style="${bt}" aria-label="minus 1 mm"><b style="font-size:1.7em">−</b></button>
        <label style="display:flex;align-items:center;gap:6px;font-weight:700"><input id="pr-v" type="text" inputmode="text" aria-label="położenie w milimetrach" style="width:96px;font-size:1.3em;text-align:center"> mm</label>
        <button type="button" class="duzy" id="pr-plus" style="${bt}" aria-label="plus 1 mm"><b style="font-size:1.7em">+</b></button></div>
      <p id="pr-tx" class="opis" style="margin-top:8px;font-weight:600"></p><div id="sl-ostrz" style="text-align:left"></div></div>`;
    const inp = document.getElementById("pr-v"), dal = document.getElementById("p-dalej");
    const odsw = wpis => {
      const F = fronty(), q = F[i], pop = F[i - 1], odF = i && f.ref !== "dol", v = f.v;
      if (wpis !== false) inp.value = (v > 0 && !odF ? "+" : "") + f1(v);
      const nad = x => x === 0 ? `na równi z dolną krawędzią ${CO}` : `${f1(Math.abs(x))} mm ${x > 0 ? "powyżej" : "poniżej"} dolnej krawędzi ${CO}`;
      const prz = pop && (q.przerwa >= 0 ? `przerwa między frontami ${i} i ${i + 1}: ${fmt(q.przerwa)} mm` : `front ${i + 1} nachodzi na front ${i} o ${fmt(-q.przerwa)} mm`);
      document.getElementById("pr-tx").textContent = !i ? `${co()}${numer(i)} – ${nad(q.od)}` : odF ? `${prz}; dolna krawędź frontu ${nad(q.od)}` : `front ${i + 1} – ${nad(q.od)}; ${prz}`;
      const sc = scena(i + 1, i, { bezZaw: true, bezDrugich: true }), y0 = odF ? pop.top : 0, d = Math.abs(q.od - y0), lin = [{ y: 0, t: i && odF ? null : DOL(), gruba: 1, kol: G3.CZ, k: 0, fs: 12.5 }];
      const wym = odF ? [{ y0: pop.top, y1: q.od, t: [q.przerwa < 0 ? "nachodzi" : "przerwa", `${fmt(Math.abs(q.przerwa))} mm`], k: 0, kol: q.przerwa < 0 ? G3.ZLE : G3.OR }] : [{ y0: 0, y1: q.od, t: [`${q.od > 0 ? "+" : ""}${f1(q.od)} mm`], k: 0, tk: i ? 2 : 0 }];
      const wymC = wym.concat(i && !odF ? [{ y0: pop.top, y1: q.od, t: ["przerwa", `${fmt(q.przerwa)} mm`], k: 2, kol: "#6b5a45" }] : []);
      const H = 250, ok = { y: (y0 + q.od) / 2, h: Math.max(odF ? 120 : 270, d * 2.4) };
      // duża różnica – wystarczy cały słupek z wymiarami; mała – przybliżenie krawędzi i obok cały słupek
      obr(d > 450 ? rys(Object.assign({}, sc, { h: 300, wym: wymC, poziomy: lin }))
        : `<div style="flex:1 1 66%;max-width:260px">${rys(Object.assign({}, sc, { w: 226, h: H, aw: 102, okno: Object.assign({ fx: 0.78, fy: 0.5 }, ok), wym, poziomy: lin }))}</div><div style="flex:1 1 33%;max-width:130px">${rys(Object.assign({}, sc, { w: 113, h: H, aw: 113, poziomy: [{ y: 0, gruba: 1, k: 0 }] }))}</div>`);
      pokazB(bledy(i + 1, true).filter(b => b.f.includes(i)));
      g.querySelectorAll("#sl-ref button").forEach(b => { const w = (f.ref === "dol" ? "dol" : "front") === b.dataset.v; b.classList.toggle("wyb", w); b.setAttribute("aria-pressed", w); });
      dal.disabled = false;
    };
    const ust = x => { f.v = Math.max(minV, Math.min(2800, r1(x))); odsw(); };
    document.getElementById("pr-minus").onclick = () => ust(f.v - 1);
    document.getElementById("pr-plus").onclick = () => ust(f.v + 1);
    inp.oninput = () => { const x = parseFloat(String(inp.value).trim().replace(/^\+/, "").replace(/[−–]/, "-").replace(",", ".")); if (x >= minV && x <= 2800) { f.v = wp() ? r1(x) : Math.round(x); odsw(false); } else dal.disabled = true; };
    g.querySelectorAll("#sl-ref button").forEach(b => { b.onclick = () => { const q = fronty()[i], pop = fronty()[i - 1]; f.ref = b.dataset.v; f.v = f.ref === "dol" ? q.od : r1(q.od - pop.top); odsw(); }; });      // zmiana odniesienia nie rusza frontu
    dal.hidden = false; odsw(); naGore();
  }
  function ekrZaw(i) {
    const q = fronty()[i], n0 = q.nz0;
    const img = n => zOdp({ fr: fr().map((f, j) => j === i ? Object.assign({}, f, { n, sr: null }) : f) }, () => G3.kafel(scena(nF(), i, { czyste: true, bezDrugich: true })));
    pyt({ tytul: `Liczba zawiasów – front${numer(i)}`, opis: `Dla frontu o wysokości ${fmt(q.H)} mm tabela Blum zaleca <b>${zawN(n0)}</b>. Ciężki front, na przykład szklany lub z lustrem, albo szerszy niż 600 mm może wymagać jednego zawiasu więcej.`, wybrany: q.nz,
      guziki: [2, 3, 4, 5].map(n => ({ t: zawN(n), polecany: n === n0 ? "podpowiedź" : "", img: img(n) || IMG.zawiasyN(n), v: n, ust: () => { const f = fr()[i]; if ((f.n || n0) !== n) f.sr = null; f.n = n === n0 ? null : n; } })),
      pola: { naglowek: "Inna wartość:", etykiety: ["Liczba zawiasów:"], min: 2, max: 8, blad: "Liczba zawiasów: od 2 do 8.", wartosci: () => [fronty()[i].nz], zapisz: x => { const f = fr()[i], n = Math.round(x[0]); if ((f.n || n0) !== n) f.sr = null; f.n = n === n0 ? null : n; } },
      dalej: () => idz(P["slOdl" + (i + 1)]) });
    naGore();
  }
  // odległości: górny i dolny zawias – otwory bolca 100 / 142 / 200 (puszki zawsze przyrządem), środkowe – kreska od dołu frontu
  function ekrOdl(i) {
    const f = fr()[i], ODL = c.DF().zawiasy.odleglosci;
    const dalej = () => {
      const q = fronty()[i], zle = q.z.some((z, j) => j && z - q.z[j - 1] < 50);
      if (zle) { pokazB([{ t: `Zawiasy we froncie ${fmt(q.H)} mm wypadają za blisko siebie. Odległości muszą rosnąć od dołu co najmniej o 50 mm.` }]); return; }
      idz(i + 1 < nF() ? P["slZaw" + (i + 2)] : nar() ? P.slDrugi1 : P.mocowanie);
    };
    pyt({ tytul: `Odległości zawiasów – front${numer(i)}`, guziki: [], natychmiast: false, dalej, opis: "Od krawędzi frontu do osi puszki. 100, 142 i 200 mm – bolec listwy oparty o krawędź frontu." });
    const g = document.getElementById("p-guziki");
    const rzad = (kl, t) => `<div class="sekcja przel-strony" data-k="${kl}"><span>${t}</span>${ODL.map(x => `<button type="button" data-v="${x.mm}">${x.mm} mm</button>`).join("")}</div>`;
    const nz = fronty()[i].nz;
    g.innerHTML = `<div style="grid-column:1/-1"><div id="sl-podp"></div><div id="sl-obr" style="margin:6px 0"></div>${rzad("odlG", "Górny zawias – od górnej krawędzi frontu:")}${rzad("odlD", "Dolny zawias – od dolnej krawędzi frontu:")}
      ${nz > 2 ? `<div class="wpisz" style="margin-top:6px"><p class="opis">Środkowe zawiasy – od dolnej krawędzi frontu (kreska ołówkiem):</p>${Array.from({ length: nz - 2 }, (_, j) => `<label><span>Zawias ${j + 2} (mm):</span><input type="text" inputmode="decimal" data-j="${j}"></label>`).join("")}</div>` : ""}<div id="sl-ostrz"></div></div>`;
    const ins = [...g.querySelectorAll("input[data-j]")], dal = document.getElementById("p-dalej");
    const odsw = wpis => {
      const q = fronty()[i], el = ELD[rown() ? "blenda" : "bok"], dG = r1(q.top - q.oB - q.hB), dD = r1(q.oB - q.od);
      g.querySelectorAll("[data-k] button").forEach(b => { const k = b.parentNode.dataset.k, w = +b.dataset.v === q[k], p = +b.dataset.v === (k === "odlG" ? q.pG : q.pD) && (k === "odlG" ? dG : dD) >= 20; b.classList.toggle("wyb", w); b.setAttribute("aria-pressed", w); b.textContent = b.dataset.v + " mm" + (p ? " – podpowiedź" : ""); });
      if (wpis !== false) ins.forEach((x, j) => { x.value = fmt(q.z[j + 1]); });
      const P_ = [];
      if (dD >= 20) P_.push(`Front wystaje ${fmt(dD)} mm poniżej ${el}. Zawias ${fmt(q.odlD)} mm od dołu frontu → prowadnik <b>${fmt(q.odlD - dD)} mm</b> od dołu ${el}.${q.odlD !== q.pD ? ` Podpowiedź: <b>${q.pD} mm</b>.` : ""}`);
      if (dG >= 20) P_.push(`Front wystaje ${fmt(dG)} mm ponad górną krawędź ${el}. Zawias ${fmt(q.odlG)} mm od góry frontu → prowadnik <b>${fmt(q.odlG - dG)} mm</b> od góry ${el}.${q.odlG !== q.pG ? ` Podpowiedź: <b>${q.pG} mm</b>.` : ""}`);
      document.getElementById("sl-podp").innerHTML = P_.map(info).join("");
      const sr = q.z.slice(1, -1).map((z, j) => ({ y0: q.od, y1: q.od + z, t: [`${fmt(z)} mm`], k: 2 + j, tk: nz - 1, kol: "#6b5a45" }));
      obr(rys(scena(nF(), i, { bezDrugich: true, o: { h: 300, wym: [{ y0: q.top - q.odlG, y1: q.top, t: [`${fmt(q.odlG)} mm`], k: 0, tk: nz > 2 ? nz - 1 : 0 }, { y0: q.od, y1: q.od + q.odlD, t: [`${fmt(q.odlD)} mm`], k: 0, tk: nz > 2 ? nz - 1 : 0 }].concat(sr) } })));
      const B = bledy(); pokazB(B.filter(b => b.f.includes(i) || b.m.some(m => m.startsWith(i + "|"))));
    };
    g.querySelectorAll("[data-k] button").forEach(b => { b.onclick = () => { const k = b.parentNode.dataset.k, q = fronty()[i], v = +b.dataset.v; f[k] = v === (k === "odlG" ? q.pG : q.pD) ? null : v; odsw(); }; });
    ins.forEach(x => { x.oninput = () => { const v = ins.map(y => parseFloat(String(y.value).replace(",", "."))); dal.disabled = !v.every(z => z > 0); if (!dal.disabled) { f.sr = v.map(r1); odsw(false); } }; });
    dal.hidden = false; dal.disabled = false; odsw(); naGore();
  }
  // narożnikowy: drugi front (zawias uzupełniający) – tylko względem pierwszego
  function ekrDrugi(i) {
    const f = fr()[i], q0 = fronty()[i]; if (f.od2 == null) f.od2 = 0;
    pyt({ tytul: `Drugi front${nF() > 1 ? ` – przy froncie ${i + 1}` : ""}`, guziki: [], natychmiast: false, opis: `Drugi front łączy się z pierwszym zawiasem uzupełniającym Blum 79T8500. Położenie liczy się tylko od dolnej krawędzi pierwszego frontu (${fmt(q0.H)} mm): 0 – na równi, plus – wyżej, minus – niżej.`,
      dalej: () => idz(i + 1 < nF() ? P["slDrugi" + (i + 2)] : P.mocowanie) });
    const g = document.getElementById("p-guziki"), bt = "width:64px;min-height:56px;flex:none;justify-content:center;display:flex;align-items:center";
    g.innerHTML = `<div style="grid-column:1/-1"><div id="sl-obr" style="margin:6px 0"></div><div class="wpisz"><label><span>Wysokość drugiego frontu (mm):</span><input type="text" inputmode="decimal" id="sl-h2"></label></div>
      <p class="opis" style="margin-top:10px">Dolna krawędź drugiego frontu względem pierwszego:</p>
      <div style="display:flex;gap:10px;justify-content:center;align-items:center">
        <button type="button" class="duzy" id="pr-minus" style="${bt}" aria-label="minus 1 mm"><b style="font-size:1.7em">−</b></button>
        <label style="display:flex;align-items:center;gap:6px;font-weight:700"><input id="pr-v" type="text" inputmode="text" aria-label="położenie w milimetrach" style="width:96px;font-size:1.3em;text-align:center"> mm</label>
        <button type="button" class="duzy" id="pr-plus" style="${bt}" aria-label="plus 1 mm"><b style="font-size:1.7em">+</b></button></div>
      <p id="pr-tx" class="opis" style="margin-top:8px;font-weight:600;text-align:center"></p><div id="sl-ostrz"></div></div>`;
    const inp = document.getElementById("pr-v"), h2 = document.getElementById("sl-h2"), dal = document.getElementById("p-dalej");
    h2.value = fmt(q0.H2);
    const odsw = wpis => {
      const q = fronty()[i]; if (wpis !== false) inp.value = (q.od2 > 0 ? "+" : "") + fmt(q.od2);
      document.getElementById("pr-tx").textContent = (q.od2 === 0 ? "dolne krawędzie na równi" : `drugi front ${fmt(Math.abs(q.od2))} mm ${q.od2 > 0 ? "wyżej" : "niżej"} niż pierwszy`) + ` · zawiasy od dołu drugiego frontu: ${q.z2.map(fmt).join(" · ")} mm`;
      obr(rys(scena(nF(), i, { drugi: true, o: { h: 300, aw: 225, wym: [{ y0: q.od + q.od2, y1: q.od + q.top2, t: ["drugi front", `${fmt(q.H2)} mm`], k: 0, tk: q.od2 ? 2 : 0 }].concat(q.od2 ? [{ y0: q.od, y1: q.od + q.od2, t: [`${q.od2 > 0 ? "+" : ""}${fmt(q.od2)} mm`], k: 2 }] : []) } })));
      pokazB(bledy().filter(b => b.f2.includes(i) || (b.m2 || []).some(m => m.startsWith(i + "|")))); dal.disabled = false;
    };
    const ust = x => { f.od2 = Math.max(-300, Math.min(300, r1(x))); odsw(); };
    document.getElementById("pr-minus").onclick = () => ust(f.od2 - 1);
    document.getElementById("pr-plus").onclick = () => ust(f.od2 + 1);
    inp.oninput = () => { const x = parseFloat(String(inp.value).trim().replace(/^\+/, "").replace(/[−–]/, "-").replace(",", ".")); if (Math.abs(x) <= 300) { f.od2 = Math.round(x); odsw(false); } else dal.disabled = true; };
    h2.oninput = () => { const x = parseFloat(String(h2.value).replace(",", ".")); if (x >= 100 && x <= 2800) { f.H2 = r1(x) === fronty()[i].H ? null : r1(x); odsw(false); } else dal.disabled = true; };
    dal.hidden = false; odsw(); naGore();
  }
  for (let i = 0; i < MAX; i++) { PS["slH" + (i + 1)] = () => ekrH(i); PS["slPol" + (i + 1)] = () => ekrPol(i); PS["slZaw" + (i + 1)] = () => ekrZaw(i); PS["slOdl" + (i + 1)] = () => ekrOdl(i); PS["slDrugi" + (i + 1)] = () => ekrDrugi(i); }

  // ---------- Mocowanie i strona ----------
  const czesci = () => nar() ? [["prowadnik", "korpus"], ["zawias", "korpus"], ["prowadnik", "front"], ["zawias", "front"]] : rown() ? [["prowadnik", "front"], ["zawias", "front"]] : [["prowadnik", "korpus"], ["zawias", "korpus"]];
  function mocowanie() {
    const q = o(), n = nF(), T = { "prowadnik|korpus": ["Prowadniki na boku słupka", "Otwory pod prowadniki wszystkich zawiasów."], "zawias|korpus": [nar() ? "Puszki w pierwszych frontach" : n > 1 ? "Puszki we frontach" : "Puszki we froncie", "Otwory pod puszki zawiasów i wkręty."],
      "prowadnik|front": nar() ? ["Prowadniki na pierwszych frontach", "Prowadniki zawiasów uzupełniających Blum 79T8500."] : [wielBl() ? "Prowadniki na blendach" : "Prowadniki na blendzie", "Otwory pod prowadniki wszystkich zawiasów."], "zawias|front": [nar() ? "Puszki w drugich frontach" : n > 1 ? "Puszki we frontach" : "Puszki we froncie", "Otwory pod puszki zawiasów i wkręty."] };
    if (nar() && n < 2) { T["zawias|korpus"][0] = "Puszki w pierwszym froncie"; T["prowadnik|front"][0] = "Prowadniki na pierwszym froncie"; T["zawias|front"][0] = "Puszki w drugim froncie"; }
    const sc = (m, e) => G3.kafel(scena(n, -1, { czyste: true, o: m === "prowadnik" ? { puszki: false, puszki2: false, prow: nar() && e === "front" ? false : "hl", prow1: e === "front" ? "hl" : false } : { prow: false, prow1: false, puszki: nar() && e === "front" ? false : "hl", puszki2: e === "front" ? "hl" : false } }));
    pyt({ tytul: "Mocowanie", opis: ostrzezenia(bledy()), wybrany: q.moc && czesci().some(x => x[0] === q.moc && x[1] === q.elMoc) ? q.moc + "|" + q.elMoc : undefined,
      guziki: czesci().map(([m, e]) => ({ t: T[m + "|" + e][0], s: T[m + "|" + e][1], img: sc(m, e) || (m === "prowadnik" ? IMG.prowadnik("plytki") : IMG.zawias()), v: m + "|" + e, ust: () => { o().moc = m; o().elMoc = e; } })),
      dalej: () => idz(P.rodzajProw) });
    c.przelStrony(P.mocowanie);
    if (nar()) {
      const b = [...document.querySelectorAll("#p-guziki .duzy")], sek = (e, t) => { if (!e) return; const d = document.createElement("div"); d.className = "sekcja"; d.textContent = t; e.before(d); };
      document.getElementById("p-guziki").classList.add("etapy");
      sek(b[0], "Etap 1 – pierwszy front: zawias Blum 155° między bokiem słupka a pierwszym frontem.");
      sek(b[2], "Etap 2 – drugi front: zawias uzupełniający Blum 79T8500 między pierwszym a drugim frontem.");
    }
    naGore();
  }
  const nastepna = () => { const L = czesci(), i = L.findIndex(([m, e]) => m === o().moc && e === o().elMoc), nx = L[i + 1]; return () => { if (nx) { o().moc = nx[0]; o().elMoc = nx[1]; } idz(P.mocowanie); }; };

  // ---------- instrukcja: puszki ----------
  // jednakowe fronty razem; dla każdej grupy kroki z js/zawiasy.js (scenZawias), między nimi krok zmiany frontu
  function grupyFrontow(e2) {
    const G = [];
    fronty().forEach(q => { const k = e2 ? [q.H2, q.z2, r1(q.H - q.top2), q.H] : [q.H, q.z, rown() ? [r1(q.oB + q.hB - q.top), q.hB] : 0], kl = JSON.stringify(k), g = G.find(x => x.kl === kl); if (g) g.q.push(q); else G.push({ kl, q: [q] }); });
    return G;
  }
  const nazwyF = (Q, e2) => { const d = e2 ? "drugi front przy froncie " : "front ", dw = e2 ? "drugie fronty przy frontach " : "fronty "; return Q.length > 1 ? dw + lista(Q.map(q => q.i + 1)) : d + (Q[0].i + 1); };
  function scenPuszki() {
    const e2 = etap2(), G = grupyFrontow(e2), policz = () => G.map(g => dlaFrontu(g.q[0], e2, c.scenZawias)); let S = policz();
    if (S.some(s => /UB2/.test(s.wynik.geo.boczne))) S = zOdp({ ub2: true }, policz);      // jeden krótki front – te same bolce przy krawędzi we wszystkich, bez przekładania
    S.forEach((s, gi) => { s.grupa = G[gi]; });
    // trzpienie i bolce na obu końcach listwy: zbliżenie na jeden koniec, potem cała listwa – podpisy obu końców w kadrze
    S.forEach(s => s.kroki.forEach(k => {
      const o = (k.otwory || []).filter(h => h.duzy && h.kod); if (o.length < 2 || !k.zblizenie || !k.widok.kf) return;
      k.widok = { kf: [(o[0].x + o[o.length - 1].x) / 2, (o[0].y + o[o.length - 1].y) / 2], odl: 1000 };
    }));
    if (nF() < 2) return S;
    const ozn = g => `${nazwyF(g.q, e2)} (${g.q.length > 1 ? "po " : ""}${fmt(e2 ? g.q[0].H2 : g.q[0].H)} mm${g.q.length > 1 ? ", wszystkie tak samo" : ""})`;
    const W = Object.assign({}, S[0], { bolce: [], kroki: [], zawiasy: S[S.length - 1].zawiasy });
    S.forEach((s, gi) => {
      const p = W.bolce.length, ost = gi === S.length - 1; W.bolce = W.bolce.concat(s.bolce);
      const nr = s.kroki.findIndex(k => /^Listwy 1L i 1P połączyć/.test(k.tekst)), kr = s.kroki.slice(gi ? nr : 0, ost ? undefined : s.kroki.findIndex(k => k.frez));
      kr.forEach((k, ki) => {
        k = Object.assign({}, k);
        if (k.stan && k.stan.bolce) k.stan = Object.assign({}, k.stan, { bolce: Array(p).fill(null).concat(k.stan.bolce) });
        if (k.podswietl) k.podswietl = k.podswietl.map(x => x.replace(/^bolec(\d+)$/, (_, n) => "bolec" + (+n + p)));
        if (!ost && /^Listwę zdjąć, a wszystkie bolce wyjąć/.test(k.tekst)) {      // bolce przy bocznej krawędzi zostają na następny front
          const w = s.wynik, u = s.kroki.some(x => (x.linie || []).length) ? [] : w.jednym ? [...new Set([w.kodG, w.kodD])] : [w.kodD], st = Object.assign({}, k.stan); delete st.ub;
          st.bolce = Array(p).fill(null).concat([{ on: 0 }, { on: 0 }]);
          k.stan = st; k.tekst = `Listwę zdjąć. ${u.length ? `${w.jednym ? "Bolce" : "Bolec"} z ${u.join(" i ")} wyjąć, a bolce` : "Bolce"} w ${w.geo.boczne} zostawić. Miejsca pod zawiasy tego frontu są zaznaczone.`;
        }
        if (gi && ki === 1) return;      // bolce przy krawędzi już są w listwie
        if (gi && !ki) { const n = s.bolce.length - 2; k.stan = Object.assign({}, k.stan, { bolce: Array(p).fill({ on: 0 }).concat([{ on: 0 }, { on: 0 }], Array(n).fill({ on: 1 })) });
          k.scena = { front: s.front, bok: null, plyty: s.plyty, puszki: [] }; k.tekst = `Wyznaczony front odłożyć. Następny front położyć stroną wewnętrzną do góry: ${ozn(s.grupa)}. Listwa i bolce w ${s.wynik.geo.boczne} pozostają bez zmian.`; k.podswietl = ["front"]; }
        else if (!gi && k.tekst.startsWith("Listwy 1L i 1P połączyć")) k.tekst += ` Na początek: ${ozn(s.grupa)}.`;
        if (ost && k.frez && S.length > 1) k.tekst += " Tak samo w pozostałych frontach.";
        W.kroki.push(k);
      });
    });
    return [W].concat(S);
  }

  // ---------- instrukcja: prowadniki (v21, część 3, 25.12) ----------
  // Zasady wspólne z szafkami (js/zawiasy.js, scenProwadnik): listwa leży przed krawędzią boku, bolec bez łba w U12 / U14, trzy uchwyty, pracują dwa skrajne.
  // Kolejność od dołu: fronty po kolei. Skrajne uchwyty ustawia się raz na front: górny i dolny zawias tego frontu; środkowe zawiasy i te, do których
  // listwa nie sięga – kreska. t – miejsce na listwie od jej górnego końca: oś od góry + 10 albo 676 − oś od dołu (lewy bok: t = odczyt, prawy: 686 − odczyt).
  const ZT = V.ODST, naT = t => t >= 26 && t <= 660, xT = t => lewa() ? t : 686 - t;
  const tz = (b, m, kr) => kr === "g" ? b.H - m.yp + 10 : 676 - m.yp;
  // jeden front: które zawiasy na listwie i od której krawędzi; m.sp: g | d (krawędź z bolcem) | k (kreska)
  function przydziel(b, M) {
    const D = M.find(m => m.j === 0), U = M.find(m => m.j === m.n - 1), g = m => naT(tz(b, m, "g")), d = m => naT(tz(b, m, "d"));
    const bliz = m => m.zle ? null : g(m) && (b.H - m.yp < m.yp || !d(m)) ? "g" : d(m) ? "d" : null, para = kr => (kr === "g" ? g(U) && g(D) : d(U) && d(D)) && tz(b, D, kr) - tz(b, U, kr) >= ZT;
    // jeden zawias frontu na listwie: za uchwytem, który pracuje, muszą się jeszcze zmieścić dwa pozostałe (środkowy i drugi skrajny) – inaczej kreska,
    // żeby nie zsuwać uchwytów w połowie pracy. Dotyczy tylko zawiasów dalej niż 546 mm od krawędzi z bolcem.
    const sam = (m, kr) => { const t = tz(b, m, kr); if (m === D ? t >= 26 + 2 * ZT : t <= 660 - 2 * ZT) m.sp = kr; };
    M.forEach(m => { m.sp = "k"; }); const eU = bliz(U), eD = bliz(D);
    if (eU && eD) {
      if (eU !== eD && b.H >= V.PELNA && tz(b, D, "d") - tz(b, U, "g") >= ZT) { U.sp = "g"; D.sp = "d"; }
      else { const kr = eU === eD ? [eU] : ["g", "d"], k = kr.find(para); if (k) U.sp = D.sp = k; else if (eD === "d") sam(D, "d"); else sam(U, "g"); }
    } else if (eU) sam(U, eU); else if (eD) sam(D, eD);
    M.forEach(m => { m.tl = m.sp === "k" ? null : tz(b, m, m.sp); m.x = m.tl == null ? null : xT(m.tl); m.kr = Math.round(m.y); });
  }
  // cała praca przy prowadnikach: elementy (jednakowe razem), w każdym fronty od dołu, przyłożenia listwy i położenia trzech uchwytów – z tego robi się film i ekran wyniku
  function planProw(e2) {
    const { zb, pf } = plansze(e2), grupy = [];
    zb.forEach(b => { const g = grupy.find(x => x.klucz === b.klucz); if (g) g.razem.push(b.F[0]); else { b.razem = [b.F[0]]; grupy.push(b); } });
    grupy.forEach(b => {
      if (b.razem.length > 1) b.m.forEach(m => { m.t = `zawias ${m.j + 1}`; });      // jednakowe elementy – ten sam krok dotyczy kilku frontów
      b.KR = b.m.filter(m => m.sp === "k").sort((p, r) => p.y - r.y);
      b.fr = b.F.map(q => { const M = b.m.filter(m => m.q === q), D = M.find(m => m.j === 0 && m.sp !== "k"), U = M.find(m => m.j === m.n - 1 && m.sp !== "k");
        return { q, D, U, przyl: ["d", "g"].map(kr => ({ kr, z: [D, U].filter(m => m && m.sp === kr) })).filter(p => p.z.length) }; }).filter(f => f.przyl.length);
    });
    const wsz = [].concat(...grupy.map(b => b.fr.map(f => ({ b, f })))), role = ["D", "U"].filter(r => wsz.some(({ f }) => f[r])), dwa = role.length === 2;
    const trzy = dwa && wsz.every(({ f }) => !f.D || !f.U || f.D.tl - f.U.tl >= 2 * ZT), OD = trzy ? 2 * ZT : ZT;
    // uchwyt, który przy tym froncie nie pracuje: nie może wejść w wieniec ani wystawać poza element
    const wolne = (b, t, kr) => { const od = kr === "g" ? t - 10 : 676 - t, W = b.rola === "bok" ? [wG(), wD()] : [0, 0], [bl, dal] = kr === "g" ? W : [W[1], W[0]]; return od - 26 >= bl && b.H - od - 26 >= dal; };
    const P = { U: null, D: null, M: null }, ustawiony = {};      // ustawiony – uchwyt nastawiony już według podziałki (nie tylko odstawiony)
    const srodek = () => { if (trzy && !(P.M != null && P.M - P.U >= ZT && P.D - P.M >= ZT)) P.M = Math.round((P.U + P.D) / 2); };
    wsz.forEach(({ b, f }, i) => {
      const N = { U: f.U ? f.U.tl : null, D: f.D ? f.D.tl : null };
      f.obok = false;
      // po kreskach na poprzednim elemencie zsunięty uchwyt wraca na listwę – trzeba go ustawić od nowa, nawet gdy liczba jest ta sama
      const pop = wsz[i - 1], wraca = pop && pop.b !== b && grupy.slice(grupy.indexOf(pop.b), grupy.indexOf(b)).some(g => g.KR.length) ? (dwa ? (lewa() ? "U" : "D") : role[0]) : null;
      f.przed = Object.assign({}, P);
      if (dwa) [["U", "D", -1], ["D", "U", 1]].forEach(([r, p, zn]) => { if (N[r] != null) return;
        const ok = t => t != null && naT(t) && (t - N[p]) * zn >= OD && f.przyl.every(x => wolne(b, t, x.kr)), t = [P[r]].concat(N[p] + zn * 300, N[p] + zn * 200, N[p] + zn * OD).find(ok);
        N[r] = t != null ? t : N[p] + zn * OD; f.obok = P[r] != null && P[r] !== N[r]; });
      const pierwszy = !i, ruch = [], kol = pierwszy || (dwa && N.D - P.U >= OD) ? ["D", "U"] : ["U", "D"];
      if (pierwszy) { P.U = N.U; P.D = N.D; srodek(); f.start = Object.assign({}, P); }
      // jeden uchwyt pracuje, reszta przeszkadza: najpierw odsunąć pozostałe, potem ustawić pracujący – inaczej nie ma dla niego miejsca (nadzór 25.12)
      if (f.obok) {
        const pr = f.U ? "U" : "D", bez = pr === "U" ? "D" : "U", C = Object.assign({}, N, { M: P.M });
        if (trzy && !(C.M - C.U >= ZT && C.D - C.M >= ZT)) C.M = Math.round((C.U + C.D) / 2);
        const moze = X => { const l = [X.U, trzy ? X.M : null, X.D].filter(x => x != null); return l.every((x, j) => !j || x - l[j - 1] >= ZT); }, przed = Object.assign({}, C, { [pr]: P[pr] }), po = Object.assign({}, P, { [pr]: N[pr] });
        const ods = { odsun: 1, ile: 1 + (trzy && C.M !== P.M ? 1 : 0), bez, P: przed }, najpierw = moze(przed) || !moze(po);
        const zm = P[pr] !== N[pr] || pr === wraca || !ustawiony[pr], ust = { r: pr, m: f[pr], P: najpierw ? C : po };
        if (najpierw) ruch.push(ods); if (zm) ruch.push(ust); if (!najpierw) ruch.push(Object.assign(ods, { P: C }));
        ustawiony[bez] = false; ustawiony[pr] = true; Object.assign(P, C);
      } else kol.filter(r => role.includes(r)).forEach(r => { const zm = P[r] !== N[r] || r === wraca || (f[r] && !ustawiony[r]); P[r] = N[r]; if (zm) ustawiony[r] = !!f[r]; if (zm) srodek(); if (f[r] && zm) ruch.push({ r, m: f[r], P: Object.assign({}, P) }); });
      if (ruch.length) ruch[ruch.length - 1].P = Object.assign({}, P);
      f.ruch = ruch; f.P = Object.assign({}, P);
    });
    return { grupy, pf, role, dwa, trzy, rola: zb[0].rola, N: V.otw21(pf), NS: V.otw21(pf, true) };
  }
  const nazwaEl = (b, rola) => rola !== "bok" && nF() > 1 && !(rola === "blenda" && !wielBl()) ? `${rola === "blenda" ? (b.razem.length > 1 ? "blendy " : "blenda ") + lista(b.razem.map(q => q.i + 1)) : (b.razem.length > 1 ? "pierwsze fronty " : "pierwszy front ") + lista(b.razem.map(q => q.i + 1))} (${b.razem.length > 1 ? "po " : ""}${fmt(b.H)} mm${b.razem.length > 1 ? ", wszystkie tak samo" : ""})` : "";
  // ile uchwytów naprawdę trzeba odsunąć: „drugi” tylko wtedy, gdy na listwie są dwa
  const odsTxt = (k, trzy) => !trzy ? "Drugi uchwyt odsunąć, żeby nie przeszkadzał." : k.ile > 1 ? "Dwa pozostałe uchwyty odsunąć, żeby nie przeszkadzały." : `${k.bez === "U" ? "Górny" : "Dolny"} uchwyt odsunąć, żeby nie przeszkadzał.`;
  const GD = m => m.j ? "górnego" : "dolnego", KRG = kr => lewa() === (kr === "g") ? "L" : "P";      // KRG – listwa z bolcem przy tej krawędzi

  function scenProw() {
    const e2 = etap2(), PL = planProw(e2), { grupy, pf, role, dwa, trzy, rola, N, NS } = PL, S = SI(), BX = S.BOKX, JOIN = S.JOIN, vB = v => -BX + v, kroki = [], K = k => kroki.push(k);
    const L = lewa(), odw = !L, katB = { czesc: "listwa", tryb: "plk", bok: 1, hak: 0, x0: 10, u0: 0 }, W = c.DF().wspolne.frontDrzwi.W, bokN = L ? "lewy bok" : "prawy bok", A1 = pf.A;
    const daleki = E => E === "P", lez = Object.assign({ on: 0, obok: 1 }, katB);
    const naListwie = (x, odl) => ({ kf: [x, 30], odl: odl || 520 }), ogolL = Object.assign(naListwie(JOIN / 2, 650), { kier: [-1.0, 0.9, -1.3], cala: [0, JOIN, 275] });
    const zBolca = E => ({ kf: [daleki(E) ? JOIN - 12 : 12, 0], odl: 190, kier: [0.75, 1.0, daleki(E) ? 0.5 : -0.5] });
    const bolecSt = E => ({ bolecPlk: { on: E === "L" ? 1 : 0 }, bolec2: { on: E === "P" ? 1 : 0 } }), bezBolca = { bolecPlk: { on: 0 }, bolec2: { on: 0 } }, bolecId = E => E === "L" ? "bolecPlk" : "bolec2";
    // uchwyty w silniku: plk – bliżej końca 1L (s = odczyt), plk2 – bliżej końca 1P (s = 686 − odczyt), plk3 – środkowy
    const UCH = r => { const dr = (r === "U") !== L; return dr ? { dr, plk: "plk2", nak: "nak2", o: "odczyt2" } : { dr, plk: "plk", nak: "nak", o: "odczyt" }; };
    const stU = (P, dod) => { const s = {}; role.forEach(r => { const u = UCH(r), x = xT(P[r]); s[u.plk] = Object.assign({ on: 1, s: u.dr ? JOIN - x : x, wsun: 0 }, dod); }); if (trzy) s.plk3 = Object.assign({ on: 1, s: xT(P.M), setv: N.sv, wsun: 0 }, dod); return s; };
    const tag = m => nF() > 1 || m.n > 2 ? ` (${m.t})` : "";
    const katPl = role.map(r => UCH(r)).find(u => !u.dr) || UCH(role[0] || "U");      // na kreskach pracuje uchwyt od końca 1L (w silniku plk)
    let gn = null, zMom = false, sam = false, przygot = false;      // gn – w którym końcu listwy jest bolec; zMom – przyrząd leży na elemencie; sam – uchwyt zsunięty, praca na kreskach
    const zdjac = () => { const t = zMom ? "Przyrząd zdjąć. " : ""; zMom = false; return t; };

    grupy.forEach((b, bi) => {
      const Hb = b.H, KR = b.KR, kr0 = kroki.length, u0D = r1(Hb + 20 - JOIN), u0 = E => daleki(E) ? u0D : 0, plyta = rola !== "bok", narPl = rola === "front1", Gb = plyta ? (narPl ? W : 150) : c.DF().zawiasy.plytka.bok.G;
      const cel = narPl ? { u: Hb / 2, v: vB(Gb / 2), odl: Math.max(1500, Hb * 2.2) } : { u: Hb / 2, v: vB(250), odl: Math.max(2300, Hb * 2.6), gora: 1.8, przod: 0.35, bok: -0.25 };
      const sc = { front: { H: b.F[0].H, W }, bok: { H: Hb, G: Gb, plyta: plyta ? 1 : undefined, slupek: plyta || nar() ? undefined : 1, wien: !plyta && wp() ? [wG(), wD()] : undefined, model: !plyta && nar() ? "szafka narożnikowa" : undefined },
        plyty: rola === "blenda" ? b.F.map(q => ({ x0: r1(-BX - 110 - W), z0: r1(odw ? q.od - b.oB : Hb - (q.top - b.oB)), W, H: q.H })) : null,      // front z zawiasami odsunięty, przy krawędzi leży listwa z uchwytem
        puszki: narPl ? b.F[0].z.map(z => ({ u: odw ? z : r1(Hb - z), v: vB(Gb - 22.5) })) : [] };
      const tyt = nazwaEl(b, rola);
      if (bi) K({ tekst: `Wyznaczony element odłożyć. Teraz: ${tyt}.`, scena: sc, stan: { korpus: { on: 1 }, kat: { on: 0, obok: 1 } }, podswietl: ["bok"], widok: cel });
      else if (narPl) K({ tekst: `Pierwszy front położyć płasko, stroną wewnętrzną do góry – tak jak przy wierceniu puszek. Są już w nim otwory pod puszki z etapu 1. Otwory pod prowadniki zaznaczyć przy drugiej krawędzi, którą pierwszy front łączy się z drugim.${tyt ? ` Na początek: ${tyt}.` : ""}`, stan: { kat: { czesc: "listwa", on: 0, obok: 1 } }, widok: cel });
      zMom = false;
      const przylozK = () => K({ tekst: `Od wewnętrznej strony korpusu przyłożyć przyrząd do boku, do którego będą mocowane prowadniki (${bokN}). Listwa 1${KRG("g")} jest wtedy u góry, a napisy są na wierzchu. Do ${odw ? "lewego" : "prawego"} boku służy ten sam przyrząd, obrócony o 180° na płasko.${rola === "blenda" ? " Front z zawiasami odsunąć, bo listwa leży w jego miejscu." : ""}`, stan: { korpus: { on: 1 } }, podswietl: ["bok"], widok: cel });

      // ---------- listwa: fronty od dołu ----------
      b.fr.forEach((f, fi) => {
        if (!przygot) {
          przygot = true;
          const wst = N.sv < 30 ? N.sv + 40 : N.sv - 30, st0 = { korpus: { on: 0 }, kat: lez, plk: { on: 0, s: -70 }, plk2: { on: 0, s: -70 }, plk3: { on: 0, s: JOIN + 190 }, prz: { on: 1, setv: wst }, prz2: { on: 1, setv: wst } };      // na początku nakładki stoją gdzie indziej, żeby było widać ruch
          K({ tekst: `Listwy 1L i 1P połączyć w jedną listwę główną. Wszystkie bolce z łbem wyjąć.${tyt && !narPl ? ` Na początek: ${tyt}.` : ""}`, stan: st0, podswietl: ["listwa"], widok: Object.assign({}, ogolL, { cala: [0, JOIN, 0] }) });
          const P0 = Object.assign({}, f.start); if (!dwa || P0.D - P0.U >= 2 * ZT + 2 * 45) { if (P0.U != null) P0.U += dwa || P0.U < 343 ? 45 : -45; if (P0.D != null) P0.D += dwa || P0.D > 343 ? -45 : 45; }
          K({ tekst: trzy ? "Uchwyty z płaskownikami, zsunięte przy puszkach, wsunąć z powrotem na listwę – wszystkie trzy. Pracują dwa skrajne. Środkowy stoi między nimi i nie przeszkadza."
            : dwa ? "Uchwyty z płaskownikami, zsunięte przy puszkach, wsunąć z powrotem na listwę. Tym razem tylko dwa, bo zawiasy jednego z frontów są blisko siebie i trzeci uchwyt się między nimi nie mieści." : "Uchwyty z płaskownikami zostały zsunięte przy puszkach. Na listwę wsunąć z powrotem tylko jeden.",
            stan: stU(P0, { wsun: 1 }), podswietl: role.map(r => UCH(r).plk).concat(trzy ? ["plk3"] : []), widok: ogolL });
        } else if (sam) {
          sam = false;
          K({ tekst: `${dwa ? "Skrajny uchwyt" : "Uchwyt"} wsunąć z powrotem na listwę. Nakładkę przesunąć na ${N.sv} na podziałce L1, czyli tej z zerem przy krawędzi listwy. Dokręcić 4 pokrętła.`,
            stan: Object.assign({ korpus: { on: 0 }, kat: lez, prz: { on: 1, setv: N.sv }, prz2: { on: 1, setv: N.sv } }, stU(f.przed)), podswietl: [katPl.plk], widok: ogolL });
        }
        f.ruch.forEach((k, i) => {
          if (k.odsun) return K({ tekst: `${zdjac()}${odsTxt(k, trzy)}`, stan: Object.assign({ korpus: { on: 0 }, kat: lez }, stU(k.P)), podswietl: [UCH(k.bez).plk].concat(k.ile > 1 ? ["plk3"] : []), widok: ogolL });
          const u = UCH(k.r), x = k.m.x, ost = i === f.ruch.length - 1;
          K({ tekst: `${zdjac()}Uchwyt ${GD(k.m)} zawiasu przesunąć tak, aby wierzchołek rombu wskazywał ${x} na podziałce listwy ${V.liX(x)}${tag(k.m)}. Dokręcić pokrętło z tyłu uchwytu.${trzy && ost && !f.start && !f.obok ? " Środkowy uchwyt zostaje między skrajnymi." : ""}`,
            stan: Object.assign({ korpus: { on: 0 }, kat: lez }, stU(k.P)), podswietl: [u.plk], [u.o]: { html: `uchwyt <b>${x}</b>` }, widok: naListwie(x) }); });
        if (f.start) { const r = f.D ? "D" : "U", u = UCH(r);
          K({ tekst: `${dwa ? "Nakładki na obu skrajnych płaskownikach" : "Nakładkę na płaskowniku"} przesunąć na ${N.sv} na podziałce L1, czyli tej z zerem przy krawędzi listwy (${V.opisN(pf)}). Dokręcić ${dwa ? "po " : ""}4 pokrętła${dwa ? " na każdej" : ""}.`,
            stan: { prz: { on: 1, setv: N.sv }, prz2: { on: 1, setv: N.sv } }, podswietl: role.map(q => UCH(q).nak), [u.o]: { html: `nakładka <b>${N.sv}</b>` }, widok: naListwie(xT(f.P[r]), 420) }); }
        f.przyl.forEach((p, pi) => {
          const E = KRG(p.kr), gora = p.kr === "g", dal = daleki(E), U = x => dal ? Hb - x : x, Pk = dal ? -0.8 : 0.8;
          if (gn !== E) {
            const zd = pi && gn ? "Listwę zdjąć, a bolec" : zdjac() + "Bolec"; zMom = false;
            K({ tekst: gn ? `${zd} przełożyć z gniazda ${V.gn(gn)} na końcu listwy 1${gn} do gniazda ${V.gn(E)} na końcu listwy 1${E}. Uchwyty i nakładki zostają bez zmian.` : `Bolec bez łba włożyć w gniazdo ${V.gn(E)} na końcu listwy 1${E}, w krawędzi z podziałką.`,
              stan: Object.assign({ korpus: { on: 0 }, kat: Object.assign({}, lez, { u0: u0(E) }) }, bolecSt(E)), podswietl: [bolecId(E)], zblizenie: zBolca(E), widok: ogolL });
            gn = E;
          }
          if (!fi && !pi) przylozK();
          const wyst = !narPl && Hb < V.PELNA ? ` Drugi koniec listwy wystaje ${Math.round(676 - Hb)} mm ${gora ? "poniżej" : "powyżej"} boku. ${wielBl() ? "Zostawić tam wolne miejsce." : `Tyle wolnego miejsca zostawić ${gora ? "pod" : "nad"} szafką.`}` : "";
          K({ tekst: gora ? `Bolec oprzeć o górną krawędź boku (${fmt(Hb)} mm). Krawędź listwy z podziałką docisnąć do przedniej krawędzi boku.${wyst}` : `Bolec oprzeć o spód boku. Krawędź listwy z podziałką docisnąć do przedniej krawędzi boku.${wyst}`,
            stan: { kat: { on: 1, obok: 0, u0: u0(E) }, korpus: { on: 1 } }, podswietl: ["listwa"], widok: { u: U(200), v: vB(60), odl: nar() && !narPl ? 740 : 900, przod: Pk }, napisy: [{ t: gora ? "bolec o górną krawędź" : "bolec o spód boku", u: U(0), v: vB(3), w: 30, nad: narPl ? (gora ? 1 : -1) : 0 }] });
          p.z.forEach((m, i) => { const uc = UCH(m === f.U ? "U" : "D");
            K({ tekst: `Punktakiem zaznaczyć na boku oba otwory nakładki ${GD(m)} zawiasu${tag(m)} ${N.t}.${pf.prosty ? ` Są to otwory pod prowadnik prosty, ${fmt(A1)} i ${fmt(A1 + 32)} mm od przedniej krawędzi boku.` : ` Są to otwory ${fmt(pf.gtv ? A1 : pf.M)} mm od przedniej krawędzi boku.`}${i ? " Listwy nie przesuwać." : ""}`,
              punktuj: N.h.map(h => ({ plk: uc.plk, nak: h, kod: V.kodN(h) })), widok: { u: m.x - 10 + u0(E), v: vB(pf.prosty ? A1 + 16 : pf.odPrzodu), odl: 320, przod: Pk }, czas: 700 }); });
          zMom = true;
        });
      });

      // ---------- kreski ołówkiem od dołu, sam przymiar ----------
      if (KR.length) {
        const uG = m => odw ? m.kr : r1(Hb - m.kr), kz = odw ? -1 : 1, naKr = (u, odl) => ({ u, v: vB(20), odl: odl || 300, kier: [-0.75, 1.0, -0.3 * kz] }), katS = Object.assign({}, katB, { czesc: "brak", on: 1, obok: 0, u0: 0 });
        if (!sam) {
          const razem = b.fr.length ? (KR.length > 1 ? "Pozostałe zawiasy będą zaznaczane" : "Pozostały zawias będzie zaznaczany") + " samym tym przymiarem, bez listwy." : "Zawiasy tego elementu będą zaznaczane samym tym przymiarem, bez listwy.";
          if (przygot) K({ tekst: `Przyrząd zdjąć z boku i wyjąć bolec. Z listwy zsunąć ${dwa ? "skrajny uchwyt" : "uchwyt"} z płaskownikiem i nakładką. ${razem}`,
            stan: Object.assign({ korpus: { on: 0 }, kat: Object.assign({}, lez, { u0: 0 }), [katPl.plk]: { on: 1, s: -75, wsun: 0 } }, bezBolca), podswietl: [katPl.plk], widok: Object.assign({}, ogolL, { cala: [katPl.dr ? 0 : -105, katPl.dr ? JOIN + 105 : JOIN, 275] }) });
          K({ tekst: `${przygot ? "Nakładkę" : "Uchwyt z płaskownikiem i nakładką pracuje tu sam, bez listwy. Nakładkę"} przesunąć na ${NS.sv} na podziałce L2, czyli tej z zerem przy uchwycie. Dokręcić 4 pokrętła.${NS.zm ? " Romb jest wtedy odsłonięty, a otwory w kolumnie 5 wypadają 37 mm od krawędzi." : ""}`,
            stan: Object.assign({ korpus: { on: 0 }, kat: katS, plk: { on: 1, s: uG(KR[0]) + 10 }, prz: { on: 1, setv: NS.sv }, plk2: { on: 0 }, prz2: { on: 0 }, plk3: { on: 0 } }, bezBolca), podswietl: ["nak"], odczyt: { html: `nakładka <b>${NS.sv}</b>` }, widok: naKr(uG(KR[0]), 420) });
          sam = true; gn = null; zMom = false;
        }
        KR.forEach((m, i) => { const u = uG(m);
          K({ tekst: `${i ? "Przymiar odsunąć. " : ""}Na wewnętrznej stronie boku, przy przedniej krawędzi, zaznaczyć ołówkiem kreskę ${m.kr} mm od spodu boku (${m.t}).`,
            stan: { korpus: { on: 1 }, kat: Object.assign({}, katS, { on: 0, obok: 1 }), plk: { on: 0 } }, linie: [{ u, v0: vB(0), v1: vB(22), brzeg: 0 }], napisy: [{ t: `kreska ${m.kr} mm`, u, v: vB(11), nad: 1 }], podswietl: ["bok"], widok: Object.assign(naKr(u, 300), { kierP: [-0.8, 0.9, 0.7] }) });
          K({ tekst: `Przymiar przyłożyć do boku tak, aby czoło uchwytu opierało się o przednią krawędź. Romb naprowadzić na kreskę ${m.kr} mm: jego wierzchołek przy krawędzi ma wypaść na kresce.`, odczyt: { html: `romb na kresce <b>${m.kr}</b>` },
            stan: { kat: { on: 1, obok: 0 }, plk: { on: 1, s: u + 10 } }, podswietl: ["uchwyt"], widok: naKr(u, 210) });
          K({ tekst: `Punktakiem zaznaczyć na boku oba otwory nakładki ${NS.t}.`, punktuj: NS.h.map(h => ({ plk: "plk", nak: h, kod: V.kodN(h) })), widok: { u, v: vB(pf.prosty ? A1 + 16 : pf.odPrzodu - 8), odl: 370, kier: [-0.9, 1.0, -0.3 * kz] }, czas: 700 });
        });
      }
      if (!bi) b.sc0 = sc;
    });
    const Ho = grupy[grupy.length - 1].H;
    K({ tekst: "Przyrząd zdjąć. Otwory pod prowadniki są zaznaczone.", stan: Object.assign({ korpus: { on: 1 }, kat: { czesc: sam ? "brak" : "listwa", on: 0, obok: 1 } }, sam ? { plk: { on: 0 } } : {}, bezBolca), widok: { u: Ho / 2, v: vB(250), odl: Math.max(2300, Ho * 2.6) } });
    if (rola !== "bok") kroki.forEach(k => { k.tekst = naEl(k.tekst, rola); (k.napisy || []).forEach(x => { if (typeof x.t === "string") x.t = x.t.replace(/boku/g, ELD[rola]); }); });
    return dlaFrontu(fronty()[0], e2, () => c.scenaBaza(c.policz(), kroki, Object.assign({}, grupy[0].sc0, { v21: 1, stoi: rola !== "front1", bezFrontu: rola === "front1", znakiZPlyta: true, plk2: true, plk3: true, odwroc: odw, otworyPrzymiara: true, zawiasy: [],
      koniec: "Otwory pod prowadniki są gotowe. Przykręcić prowadniki zgodnie z instrukcją producenta." })));
  }
  // teksty z „bokiem” → blenda albo pierwszy front (te same zamiany co w szafkach)
  function naEl(t, rola) {
    return rola === "front1" ? c.naPierwszyFront(t) : c.naBlende(t).replace(/blendy lub sąsiedniego frontu/g, "blendy").replace(/blendzie lub sąsiednim froncie/g, "blendzie").replace(/pierwszy front/g, "blendę");
  }

  // ---------- wynik ----------
  const opisProw = (m, rola) => m.sp === "k" ? `kreska ołówkiem ${duza(m.kr + " mm")} od dołu ${ELD[rola]}, sam przymiar bez listwy` : `bolec o ${m.sp === "g" ? "górną krawędź" : "spód"} ${ELD[rola]}, uchwyt na ${duza(m.x)} na listwie ${V.liX(m.x)}`;
  function rozpiska(e2) {
    const F = fronty(), M = {}; plansze(e2).zb.forEach(b => b.m.forEach(m => { M[m.q.i + "|" + m.j] = [m, b.rola]; }));
    const ko = zOdp(e2 ? { kat: "uzup" } : {}, c.kolki), O = ko ? ko.O : "O1";
    return F.map(q => {
      const H = e2 ? q.H2 : q.H, z = e2 ? q.z2 : q.z, G = e2 ? q.odlG2 : q.odlG, D = e2 ? q.odlD2 : q.odlD;
      const gdzie = e2 ? (q.od2 ? `${fmt(Math.abs(q.od2))} mm ${q.od2 > 0 ? "wyżej" : "niżej"} niż pierwszy front` : "na równi z pierwszym frontem") : q.od === 0 ? "dolna krawędź na równi ze słupkiem" : `dolna krawędź ${f1(Math.abs(q.od))} mm ${q.od > 0 ? "powyżej" : "poniżej"} dolnej krawędzi ${rown() && !wielBl() ? "blendy" : "słupka"}`;
      const naz = e2 ? (nF() > 1 ? `Drugi front przy froncie ${q.i + 1}` : "Drugi front") : (nF() > 1 ? `Front ${q.i + 1}` : nar() ? "Pierwszy front" : "Front");
      const prz = !e2 && q.i > 0 && q.przerwa > 10 ? `<div style="color:#6b5a45;padding:4px 0"><small>przerwa między frontami ${q.i} i ${q.i + 1}: <b>${fmt(q.przerwa)} mm</b></small></div>` : "";
      return prz + `<div class="sl-front" style="border-top:2px solid #e2d6c8;margin-top:10px;padding-top:8px"><b style="font-size:1.1em">${naz} · ${fmt(H)} mm</b><br><small>${gdzie} · ${zawN(q.nz)}</small>`
        + z.map((zz, j) => {
          const kod = j === q.nz - 1 ? kodOdl(G) : j === 0 ? kodOdl(D) : null, [m, rola] = M[q.i + "|" + j];
          const pu = kod ? `bolec w <b>${kod}</b> o ${j ? "górną" : "dolną"} krawędź frontu (${fmt(j ? G : D)} mm)` : `kreska ołówkiem ${duza(fmt(zz) + " mm")} od dołu frontu, środek otworu ${O} na kresce`;
          return `<div style="padding:7px 0 7px 10px;border-left:4px solid ${m.zle ? "#c62828" : "#e2761b"};margin:8px 0"><b>Zawias ${j + 1}${j === q.nz - 1 ? " (górny)" : j === 0 ? " (dolny)" : ""}</b><br>Puszka: ${pu}<br>Prowadnik: ${opisProw(m, rola)}${m.zle ? `<br><b style="color:#c62828">${m.zle === "wieniec" ? "Prowadnik na wieńcu!" : "Prowadnik poza elementem!"}</b>` : ""}</div>`; }).join("") + "</div>";
    }).join("");
  }
  function wynik() {
    const q = o(), F = fronty(), Z = c.DF().zawiasy, e2 = etap2(), n = nF(); if (!q.moc || !czesci().some(x => x[0] === q.moc && x[1] === q.elMoc)) { [q.moc, q.elMoc] = czesci()[0]; }
    const { zb, pf } = plansze(e2), rola = zb[0].rola, ko = zOdp(e2 ? { kat: "uzup" } : nar() ? { kat: "155" } : rown() ? { kat: "rown" } : {}, c.kolki), kat = Z.katy.find(x => x.kat === (e2 ? "uzup" : nar() ? "155" : rown() ? "rown" : q.kat)) || Z.katy[0];
    const prow = q.moc === "prowadnik";
    let h = ostrzezenia(bledy());
    h += `<div class="karta"><h2>Słupek ${nar() ? "narożnikowy " : rown() ? "z blendą " : ""}${fmt(q.bok)} mm · ${n === 1 ? "jeden front" : n + (n < 5 ? " fronty" : " frontów")} · zawiasy po ${lewa() ? "lewej" : "prawej"}</h2>${wielBl() ? `${n} blendy – te same wysokości co fronty · ` : rown() ? `blenda ${fmt(baza())} mm · ` : ""}${maleLit(kat.t)}${rown() ? "" : ` · ${maleLit(dlaFrontu(F[0], false, c.pfAkt).t)}`} · <b>prowadnik ${pf.gtv ? "krzyżowy GTV 20/32" : pf.prosty ? "prosty" : "krzyżowy"}</b><br><small>Wysokość słupka bez nóżek.</small></div>`;
    const sc = scena(n, -1, {}), R = rys(Object.assign({}, sc, { h: 330, wym: F.map(f => ({ y0: f.od, y1: f.top, t: [`${n > 1 ? `front ${f.i + 1}: ` : ""}${fmt(f.H)} mm`], k: 0, fs: 12.5 })), poziomy: [{ y: 0, gruba: 1, k: 1 }] }));
    if (R) h += `<div class="rys">${R}</div>`;
    h += `<div class="karta"><h2>Rozpiska – od dołu słupka</h2><small>${nar() ? (e2 ? "Etap 2: puszki w drugich frontach, prowadniki na pierwszych frontach." : "Etap 1: puszki w pierwszych frontach, prowadniki na boku słupka.") : `Puszki we frontach, prowadniki na ${rola === "bok" ? "boku słupka" : "blendzie"}.`} Nakładka stoi tak samo przy wszystkich prowadnikach.</small>${rozpiska(e2)}</div>`;
    let scen = null;
    if (prow) {
      scen = scenProw();
      const PL = planProw(e2), { grupy, N, role, dwa, trzy } = PL, elD = ELD[rola], kraw = c.ELEMENT[elD].k; let gn = null, pierwszy = true, poKr = false;
      if (role.length) h += `<div class="karta"><h2>Przygotowanie</h2>${ol(["Listwy 1L i 1P połączyć w jedną listwę główną i wyjąć wszystkie bolce z łbem.",
        trzy ? "Wsunąć na listwę trzy uchwyty z płaskownikami. Pracują dwa skrajne." : dwa ? "Wsunąć na listwę dwa uchwyty z płaskownikami. Trzeci nie mieści się między zawiasami jednego z frontów." : "Wsunąć na listwę jeden uchwyt z płaskownikiem.",
        `${dwa ? "Nakładki na skrajnych płaskownikach" : "Nakładkę"} przesunąć na ${duza(N.sv)} na podziałce L1, czyli tej z zerem przy krawędzi listwy. Dokręcić ${dwa ? "po 4 pokrętła na każdej" : "4 pokrętła"}.`])}</div>`;
      const rysP = m => m.sp !== "k" && (m.sp === "g" ? m.tl - 10 : 676 - m.tl) < 260 ? `<div class="rys">${IMG.wynikProwadnik21({ os: m.sp === "g" ? m.tl - 10 : 676 - m.tl, x: m.x, dol: m.sp === "d", prawa: !lewa(), pf, N, gn: V.gn(KRG(m.sp)), bolec: true })}<p class="podpis">${m.sp === "g" ? "Górny" : "Dolny"} przedni narożnik ${elD} od wewnątrz. Listwa leży przed krawędzią i dotyka jej podziałką.</p></div>` : "";
      grupy.forEach(b => {
        const el = nazwaEl(b, rola);
        b.fr.forEach(f => {
          const li = [], ust = f.ruch.filter(k => !k.odsun).map(k => `na ${duza(k.m.x)} na podziałce listwy ${V.liX(k.m.x)} (${GD(k.m).replace("ego", "y")} zawias)`);
          if (poKr) li.push(`${dwa ? "Skrajny uchwyt" : "Uchwyt"} wsunąć z powrotem na listwę, a nakładkę przesunąć na ${duza(N.sv)} na podziałce L1. Dokręcić 4 pokrętła.`); poKr = false;
          if (f.obok && f.ruch[0].odsun) li.push(odsTxt(f.ruch[0], trzy));
          if (ust.length) li.push(`Wierzchołek rombu ustawić ${ust.join(" i ")}. Dokręcić pokrętło z tyłu uchwytu.`);
          if (f.obok && f.ruch[f.ruch.length - 1].odsun) li.push(odsTxt(f.ruch[f.ruch.length - 1], trzy));
          f.przyl.forEach(p => { const E = KRG(p.kr), gora = p.kr === "g";
            if (gn !== E) li.push(`Bolec bez łba ${gn ? "przełożyć do gniazda" : "włożyć w gniazdo"} <b>${V.gn(E)}</b> na końcu listwy 1${E}.`); gn = E;
            li.push(`Bolec oprzeć o ${gora ? `górną krawędź ${elD} (${fmt(b.H)} mm)` : `spód ${elD}`}, a krawędź listwy z podziałką docisnąć do ${kraw}.${rola !== "front1" && b.H < V.PELNA ? ` ${gora ? "Pod" : "Nad"} ${wielBl() ? "blendą" : "szafką"} zostawić ${Math.round(676 - b.H)} mm wolnego miejsca na drugi koniec listwy.` : ""}`);
            li.push(`Punktakiem zaznaczyć oba otwory nakładki <b>${N.t}</b>${p.z.length > 1 ? " na obu skrajnych płaskownikach" : ` (${GD(p.z[0]).replace("ego", "y")} zawias)`}${pf.prosty ? `, ${fmt(pf.A)} i ${fmt(pf.A + 32)} mm` : `, ${fmt(pf.gtv ? pf.A : pf.M)} mm`} od ${kraw}.`); });
          const Z = [f.D, f.U].filter(Boolean), kt = wielBl() || rola === "front1" ? el || ELM[rola] : n > 1 ? `front ${f.q.i + 1}` : ELM[rola];
          h += `<div class="karta"><h2>${wielka(kt)} – ${Z.length > 1 ? `zawiasy ${lista(Z.map(m => m.j + 1))}` : `zawias ${Z[0].j + 1}`}</h2>${ol(li)}</div>` + (pierwszy ? rysP(Z[0]) : "") + (Z[1] && Z[1].sp !== Z[0].sp ? rysP(Z[1]) : !pierwszy && Z[Z.length - 1].sp === "g" ? rysP(Z[Z.length - 1]) : ""); pierwszy = false;
        });
        if (b.KR.length) { h += c.kreski21(b.KR.map(m => ({ od: m.kr, t: m.t })), pf, elD, false).replace("<h2>Kreski ołówkiem –", `<h2>${el ? wielka(el) + ": kreski" : "Kreski"} ołówkiem –`); gn = null; poKr = true; }
      });
      if (!lewa() && role.length) h += info("Zawiasy po prawej: przyrząd leży obrócony o 180° na płasko, u góry jest listwa 1P.");
    } else {
      const S = scenPuszki(); scen = S[0];
      const oN = ko ? ko.O : "O1";
      (n < 2 ? S : S.slice(1)).forEach(s => {
        const w = s.wynik, Q = s.grupa.q, sr = (e2 ? Q[0].z2 : Q[0].z).slice(1, -1), b = w.geo.boczne, tenSam = w.kodG === w.kodD, pkt = `Punktakiem zaznaczyć otwory <b>${oN}</b> (środek puszki) oraz <b>${w.geo.WK}</b> (wkręty)`;
        h += `<div class="karta"><h2>${n > 1 ? wielka(nazwyF(Q, e2)) : e2 ? "Drugi front" : "Front"} · ${fmt(w.H)} mm</h2>${ol([`Bolce POM w otworach <b>${b}</b> na listwach 1L i 1P oprzeć o boczną krawędź frontu.`]
          .concat(w.jednym ? [`Bolce w otworach ${tenSam ? `<b>${w.kodG}</b>` : `<b>${w.kodG}</b> i <b>${w.kodD}</b>`} oprzeć o górną i dolną krawędź frontu. ${pkt} na obu listwach.`]
            : [`Bolec w otworze <b>${w.kodG}</b> na listwie 1${w.cz.g} oprzeć o górną krawędź frontu. ${pkt}.`, `Bolec przełożyć do otworu <b>${w.kodD}</b> na listwie 1${w.cz.d} i oprzeć o dolną krawędź frontu. ${pkt}.`],
          sr.length ? [`${sr.length > 1 ? "Środkowe zawiasy: kreski" : "Środkowy zawias: kreska"} ołówkiem ${sr.map(z => duza(fmt(z) + " mm")).join(", ")} od dołu frontu. ${w.jednym ? "Bolce" : "Bolec"} z ${w.jednym && !tenSam ? `${w.kodG} i ${w.kodD}` : w.kodD} wyjąć, a środek otworu <b>${oN}</b> naprowadzić na kreskę. ${pkt}.`] : []))}</div>`
          + `<div class="rys">${IMG.wynikFront(w2(w, sr))}</div>`;
      });
      h += c.wiercenie(ko && ko.O === "O2" ? 26 : 35, nar() && !e2 ? 12 : Z.puszka.glebMin);
    }
    if (kat.uwaga) h += info(kat.uwaga);
    if (rown() && q.prod === "blum") h += info(`Blum – zawias do ślepego narożnika: prowadnik krzyżowy zamontować 37 mm od przedniej krawędzi blendy.`);
    A().pokazWynik({ naglowek: "Zawiasy", html: h, scen, nastepny: nastepna(), dalejZawsze: true });
    const f = document.getElementById("w-film"); if (f) f.hidden = true;
  }
  const w2 = (w, sr) => Object.assign({}, w, { srodek: sr });

  // ---------- linki (sprawdzanie) ----------
  // ?front=zawiasy|zawiasy-prowadnik&szafka=slupek&odmiana=zwykla|narozna|wneka&bok=2000&fr=713,900 (wysokości od dołu)
  //  &od=-100 (front 1) &przerwa=3 | &przerwy=3,600 | &pozycje=0,1000 (od dolnej krawędzi słupka) &ile=2,3 (zawiasy) &ogory=100,200 &odolu=200,100 &sr=500;300,600
  //  &h2= &od2= (narożny, drugi front) &etap=2 &blendy=1|3 &blendaH= &rown=gtv|blum &prosty &mini &wpuszczany (&wienG= &wienD= &szcz=; &wien= – oba wieńce) &lewe &ekran=slH2 &krok=N &wynik
  function zLinku(s) {
    const q = o(), t = k => { const x = new RegExp(`[?&]${k}=([-\\d.,;]+)`).exec(s); return x ? x[1] : null; }, l = k => { const x = t(k); return x == null ? null : x.split(",").map(y => y === "" ? null : parseFloat(y)); }, l1 = k => { const x = l(k); return x ? x[0] : null; };
    q.szafka = "slupek"; q.bok = l1("bok") || 2000; delete q.od; delete q.odG; delete q.zaw; delete q.n; delete q.H; delete q.odlG; delete q.odlD;
    const H = l("fr") || l("H") || [null], poz = l("pozycje"), prz = l("przerwy") || [], p1 = l1("przerwa"), ile = l("ile") || l("n") || [], gr = l("ogory") || l("gora") || [], dl = l("odolu") || l("dol") || [], h2 = l("h2") || [], od2 = l("od2") || [], sr = (t("sr") || "").split(";").map(x => x ? x.split(",").map(Number) : null);
    q.blendy = l1("blendy") || 1; if (rown() && q.blendy > 1) while (H.length < q.blendy) H.push(null);
    q.nF = l1("frontow") || H.length; q.blendaH = l1("blendaH"); q.blendaB = q.bok; q.frontow = q.nF > 1 ? "kilka" : "jeden";
    q.fr = Array.from({ length: q.nF }, (_, i) => ({ H: H[i] || null, ref: poz && i ? "dol" : "front", v: poz ? poz[i] : i ? (prz[i - 1] != null ? prz[i - 1] : p1) : l1("od"), n: ile[i] || null, odlG: gr[i] || null, odlD: dl[i] || null, sr: sr[i], H2: h2[i] || null, od2: od2[i] || 0 }));
    if (nar()) { q.etap = 1; q.kat = "155"; q.el = "korpus"; if (/[?&]etap=2/.test(s)) q.elMoc = "front"; else q.elMoc = "korpus"; } else q.elMoc = rown() ? "front" : "korpus";
    if (rown()) { q.kat = "rown"; q.frontTyp = "nakladany"; q.blenda = 18; q.el = "front"; q.pol = "obok"; if (q.prod === "gtv") q.prow = "krzyz"; }
  }

  // obrazki ekranów wspólnych z szafkami (rodzaj zawiasu, frontu, grubość, producent) – słupek z drzwiami przy boku z prowadnikami
  function obrazek(nazwa, a) {
    const n = nF(), x = { czyste: true, o: {} };
    if (nazwa === "kat") return G3.kafel(scena(n, -1, Object.assign(x, { o: { wszystkie: 1 } })));
    if (nazwa === "odstep") a = "wpuszczany";      // front między wieńcami
    if (nazwa === "front" || nazwa === "odstep") return zOdp({ frontTyp: a, fr: [] }, () => G3.kafel(Object.assign(scena(n, -1, { czyste: true, bezZaw: true, bezDrugich: true }), { fronty: scena(n, -1, { czyste: true, bezZaw: true, bezDrugich: true }).fronty.map(q => Object.assign(q, { hl: true })) })));
    return null;
  }
  return { P: PS, mocowanie, wynik, zLinku, obrazek, dane: () => ({ fronty: fronty(), plansze: plansze(etap2()), plan: planProw(etap2()), bledy: bledy() }) };
};
