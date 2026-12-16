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
  const { fmt, fmtU, r1, mm: _mm, pyt, ostrz, info, duza, ol, maleLit, rozlozH, ilePodp, kodOdl, ustawPlytki, zOdp, IMG, P } = c;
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

  // śruby przymiaru (±11 od otworu pomiarowego) muszą trafić w szczeliny listwy kątowej – inaczej kreska ołówkiem
  let szczeliny = null;
  function wZasiegu(s, koniec) {
    const D = window.PRZYMIAR_D, J = SI().JOIN;
    szczeliny = szczeliny || D.L.SX.concat(D.P.SX.map(([a, b]) => [a + J - 366, b + J - 366]));
    const w = koniec === "L" ? s : J - s;
    return [w - 11, w + 11].every(x => szczeliny.some(([a, b]) => x >= a - 0.01 && x <= b + 0.01));
  }
  const maxZasieg = 648;        // najdalsza oś od krawędzi, przy której obie śruby są jeszcze w listwie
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
        const osG = r1(b.H - m.y), osD = m.y, kG = lewa() ? "L" : "P", kD = lewa() ? "P" : "L", dokl = wp() && b.rola === "bok" && !(wG() === 18 && wD() === 18 && szcz() === LUZ), uG = ustawPlytki(osG, pf.prosty, dokl), uD = ustawPlytki(osD, pf.prosty, dokl);
        const zG = osG >= 0 && wZasiegu(uG.odczytL, kG), zD = osD >= 0 && wZasiegu(uD.odczytL, kD);
        m.sp = zG && (osG <= osD || !zD) ? "g" : zD ? "d" : "k";
        m.us = m.sp === "g" ? uG : m.sp === "d" ? uD : null; m.koniec = m.sp === "g" ? kG : kD;
        m.od = m.us && (m.koniec === "L" ? m.us.odczytL : m.us.odczytP);
        m.kr = r1(m.y - (lewa() ? 1 : -1) * (pf.prosty ? 25 : 5.5));        // kreska w wierzchołku rombu, od dołu elementu
        m.mostek = m.sp === "k" && Math.min(osG, osD) <= maxZasieg && Math.min(osG, osD) >= 8;
        m.zle = m.y < 0 || m.y > b.H ? "poza" : b.rola === "bok" && (m.y - 20 < wD() || m.y + 20 > b.H - wG()) ? "wieniec" : m.y < 20 || m.y > b.H - 20 ? "poza" : "";
      });
      b.klucz = b.H + "|" + b.m.map(m => [m.y, m.sp].join(":")).join(",");
    });
    return { zb, pf };
  }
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
    ekranH({ tytul: "Wysokość blendy", opis: "Dolna krawędź blendy na równo z dolną krawędzią słupka.", v: q.blendaH, akt: () => o().blendaH, min: 200, max: 2800, et: "Wysokość blendy (mm):",
      lista: [[q.bok, "taka sama jak słupek"]], zapisz: w => { o().blendaH = w; },
      rysuj: () => obr(rys({ odm: "wneka", bok: o().bok, lewa: lewa(), h: 280, blendy: [{ od: 0, H: o().blendaH, hl: true, prz: false }], wym: [{ y0: 0, y1: o().blendaH, t: ["blenda", `${fmt(o().blendaH)} mm`], k: 0 }] })),
      dalej: () => idz(P.slIle) });
  };
  PS.slIle = () => {
    const q = o();
    pyt({ tytul: "Liczba frontów", opis: "Fronty na zawiasach, jeden nad drugim. Szuflad i sprzętu (np. piekarnika) między frontami nie liczyć – to będzie przerwa.", wybrany: q.nF,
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
      opis: i ? "Położenie od poprzedniego frontu (przerwa) albo od dolnej krawędzi " + CO + ". Przerwa może być duża, np. na piekarnik albo szuflady." : `Wymiar od dolnej krawędzi ${CO}, nie od nóżek. Plus – front wyżej, minus – front niżej niż dolna krawędź ${CO}.${wp() ? ` Front wpuszczany leży nad wieńcem dolnym: wieniec ${f1(wD())} mm + szczelina ${f1(szcz())} mm = ${f1(dolStart())} mm.` : ""}` });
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
      const nad = x => x === 0 ? `na równo z dolną krawędzią ${CO}` : `${f1(Math.abs(x))} mm ${x > 0 ? "powyżej" : "poniżej"} dolnej krawędzi ${CO}`;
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
    pyt({ tytul: `Liczba zawiasów – front${numer(i)}`, opis: `Dla frontu o wysokości ${fmt(q.H)} mm tabela Blum zaleca <b>${zawN(n0)}</b>. Ciężki front, np. szklany lub z lustrem, albo szerszy niż 600 mm może wymagać jednego zawiasu więcej.`, wybrany: q.nz,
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
    pyt({ tytul: `Odległości zawiasów – front${numer(i)}`, guziki: [], natychmiast: false, dalej, opis: "Od krawędzi frontu do osi puszki. 100, 142 i 200 mm – bolec listwy kątowej oparty o krawędź frontu." });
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
    pyt({ tytul: `Drugi front${nF() > 1 ? ` – przy froncie ${i + 1}` : ""}`, guziki: [], natychmiast: false, opis: `Drugi front łączy się z pierwszym zawiasem uzupełniającym Blum 79T8500. Położenie liczy się tylko od dolnej krawędzi pierwszego frontu (${fmt(q0.H)} mm): 0 – na równo, plus – wyżej, minus – niżej.`,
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
      document.getElementById("pr-tx").textContent = (q.od2 === 0 ? "dolne krawędzie na równo" : `drugi front ${fmt(Math.abs(q.od2))} mm ${q.od2 > 0 ? "wyżej" : "niżej"} niż pierwszy`) + ` · zawiasy od dołu drugiego frontu: ${q.z2.map(fmt).join(" · ")} mm`;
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
    const e2 = etap2(), G = grupyFrontow(e2), S = G.map(g => dlaFrontu(g.q[0], e2, c.scenZawias));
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
      const nr = s.kroki.findIndex(k => /^Połącz listwę/.test(k.tekst)), kr = s.kroki.slice(gi ? nr : 0, ost ? undefined : s.kroki.findIndex(k => k.frez));
      kr.forEach((k, ki) => {
        k = Object.assign({}, k);
        if (k.stan && k.stan.bolce) k.stan = Object.assign({}, k.stan, { bolce: Array(p).fill(null).concat(k.stan.bolce) });
        if (k.podswietl) k.podswietl = k.podswietl.map(x => x.replace(/^bolec(\d+)$/, (_, n) => "bolec" + (+n + p)));
        if (gi && !ki) { k.scena = { front: s.front, bok: null, plyty: s.plyty, puszki: [] }; k.tekst = `Odłożyć wyznaczony front. Położyć następny: ${ozn(s.grupa)}, stroną wewnętrzną do góry. Dalej tą samą listwą kątową.`; k.podswietl = ["front"]; }
        else if (!gi && k.tekst.startsWith("Połącz listwę")) k.tekst += ` Pierwszy do wyznaczenia: ${ozn(s.grupa)}.`;
        if (ost && k.frez && S.length > 1) k.tekst += " Tak samo w pozostałych frontach.";
        W.kroki.push(k);
      });
    });
    return [W].concat(S);
  }

  // ---------- instrukcja: prowadniki ----------
  // bok, blendy albo pierwsze fronty; nastawy od bolca (góra, dół), reszta – kreska i sam przymiar. Teksty kroków jak w js/zawiasy.js (scenProwadnik).
  function scenProw() {
    const e2 = etap2(), { zb, pf } = plansze(e2), S = SI(), BX = S.BOKX, JOIN = S.JOIN, vB = v => -BX + v, kroki = [], K = k => kroki.push(k);
    const L = lewa(), odw = !L, E1 = L ? "L" : "P", E2 = L ? "P" : "L", katB = { czesc: "listwa", tryb: "plk", bok: 1, hak: 0, x0: 10, u0: 0 }, W = c.DF().wspolne.frontDrzwi.W;
    const grupy = []; zb.forEach(b => { const g = grupy.find(x => x.klucz === b.klucz); if (g) g.razem.push(b.F[0]); else { b.razem = [b.F[0]]; grupy.push(b); } });
    const rola = zb[0].rola, elem = c.elemV(pf), elemD = pf.gtv ? "O17 na 30" : elem, kody = pf.prosty ? "O15 i O17" : "O29 i O30", lustro = h => Object.assign({}, h, { kf3: [JOIN - h.kf3[0], h.kf3[1], h.kf3[2]] });
    const otwP = u => (pf.prosty ? ["O15", "O17"] : ["O29", "O30"]).map(kd => ({ kod: kd, kf3: (pf.prosty ? S.otworRzedu : S.otworPrzymiara)(kd, u.odczytL, pf.kreska) }));
    const naListwie = (x, odl) => ({ kf: [x, 30], odl: odl || 520 }), ogolL = Object.assign(naListwie(JOIN / 2, 650), { kier: [-1.0, 0.9, -1.3] }), ogolP = nar() && !e2 ? Object.assign({}, ogolL, { kf: [JOIN / 2 - 45, 30], odl: 930 }) : ogolL,      // przekładanie bolca w narożnym: cała listwa, jak w szafce (v124)
      zBolca = (x, dol) => ({ kf: [x, 10], odl: 170, kier: [-0.9, -1.0, dol ? 0.55 : -0.55] });
    const rodzaj = rown() ? (pf.prosty ? "prowadnik prosty" : "") : (pf.prosty ? "prowadnik prosty, " : "") + maleLit(pf.t);
    // przymiar: górny przy końcu E1, dolny przy końcu E2; przy zawiasach po prawej scena odwrócona (jak w szafkach)
    const prz = gora => { const dr = gora === odw; return { plk: dr ? "plk2" : "plk", prz: dr ? "prz2" : "prz", o: dr ? "odczyt2" : "odczyt", w: u => dr ? JOIN - u.odczytL : u.odczytL, t: gora ? "górny" : "dolny", tD: gora ? "górnego" : "dolnego", tM: gora ? "górnym" : "dolnym" }; };
    const T = { g: prz(true), d: prz(false) }, jest = { g: null, d: null, gE: false, dE: false }; let kreskaOst = false;
    const dymP = m => ({ html: `przymiar <b>${fmt(m.od)}</b>` }), dymek = m => ({ html: `przymiar <b>${fmt(m.od)}</b><br>${pf.gtv ? "element" : "element uzupełniający"}: <b>${elemD}</b>` });
    const widB = (u, v, odl, P_) => ({ u, v: vB(v), odl, przod: P_ });

    grupy.forEach((b, bi) => {
      const Hb = b.H, G = b.m.filter(m => m.sp === "g"), D = b.m.filter(m => m.sp === "d").reverse(), KR = b.m.filter(m => m.sp === "k"), kr0 = kroki.length;
      const u0D = r1(Hb + 20 - JOIN), lez = Object.assign({ on: 0, obok: 1 }, katB), u0 = gora => (gora === odw ? u0D : 0), plyta = rola !== "bok";
      const narPl = rola === "front1", Gb = rola === "bok" ? c.DF().zawiasy.plytka.bok.G : narPl ? W : 150;
      const cel = { u: Hb / 2, v: vB(narPl ? Gb / 2 : 250), odl: narPl ? Math.max(1500, Hb * 2.2) : Math.max(2300, Hb * 2.6), gora: 1.8, przod: 0.35, bok: -0.25 };
      if (narPl) { delete cel.gora; delete cel.przod; delete cel.bok; }
      const sc = { front: { H: b.F[0].H, W }, bok: { H: Hb, G: Gb, plyta: plyta ? 1 : undefined, slupek: plyta || nar() ? undefined : 1, wien: !plyta && wp() ? [wG(), wD()] : undefined, model: !plyta && nar() ? "szafka narożnikowa" : undefined },
        plyty: rola === "blenda" ? b.F.map(q => ({ x0: r1(-BX - 3 - W), z0: r1(odw ? q.od - b.oB : Hb - (q.top - b.oB)), W, H: q.H })) : null,
        puszki: narPl ? b.F[0].z.map(z => ({ u: odw ? z : r1(Hb - z), v: vB(Gb - 22.5) })) : [] };
      const tyt = plyta && nF() > 1 && !(rola === "blenda" && !wielBl()) ? `${rola === "blenda" ? (b.razem.length > 1 ? "blendy " : "blenda ") + lista(b.razem.map(q => q.i + 1)) : (b.razem.length > 1 ? "pierwsze fronty " : "pierwszy front ") + lista(b.razem.map(q => q.i + 1))} (${b.razem.length > 1 ? "po " : ""}${fmt(Hb)} mm${b.razem.length > 1 ? ", wszystkie tak samo" : ""})` : "";
      if (bi) K({ tekst: `Odłożyć wyznaczony element. Następny: ${tyt}.`, scena: sc, stan: { korpus: { on: 1 }, kat: Object.assign({}, lez, { dol: 0 }), plk: { kolki: 0 }, bolecPlk: { on: 0 }, bolec2: { on: 0 } }, podswietl: ["bok"], widok: cel });
      else if (narPl) K({ tekst: `Połóż pierwszy front płasko, stroną wewnętrzną do góry – tak jak przy wierceniu puszek. Ma już otwory pod puszki z etapu 1. Otwory pod prowadniki zaznaczysz przy drugiej krawędzi – tej, którą pierwszy front łączy się z drugim frontem.${tyt ? ` Pierwszy do wyznaczenia: ${tyt}.` : ""}`, stan: { kat: { czesc: "listwa", on: 0, obok: 1 } }, widok: cel });

      const naListwe = jest.g == null && jest.d == null, dwa = G.length < 2 && D.length < 2;
      if ((G.length || D.length) && naListwe) K({ tekst: (dwa && G.length && D.length ? `Do pracy potrzebna jest listwa kątowa z połączonymi listwami L i P. Na tej samej listwie ustaw oba przymiary: górny przy końcu ${E1}, a dolny przy końcu ${E2}.` : "Do pracy potrzebna jest listwa kątowa z połączonymi listwami L i P oraz przymiar (płaskownik z elementem uzupełniającym).") + (tyt && !bi && !narPl ? ` Pierwsza do wyznaczenia: ${tyt}.` : ""),
        stan: { korpus: { on: 0 }, kat: lez, plk: { on: 0, kolki: 0 }, plk2: { on: 0 }, prz: { on: 0 }, prz2: { on: 0 } }, podswietl: ["listwa"], widok: ogolL });
      // nastawa przymiaru na listwie
      const ustaw = (x, m, przestaw) => {
        const p = T[x]; if (jest[x] === m.od) return;
        K({ tekst: przestaw || jest[x] != null ? `${przestaw ? "Zdjąć przyrząd. " : ""}Przestawić ${p.t} przymiar – otwór pomiarowy na wartość ${fmt(m.od)} na podziałce listwy (${m.t}). Element uzupełniający i bolec bez zmian. Dokręcić śruby motylkowe.`
          : `Ustaw ${p.t} przymiar (płaskownik z elementem uzupełniającym) – otwór pomiarowy przy wartości ${fmt(m.od)} na podziałce listwy. Dokręć śruby motylkowe.`,
          stan: { korpus: { on: 0 }, kat: Object.assign({}, lez, { u0: u0(x === "g") }), [p.plk]: { on: 1, s: m.us.odczytL, kolki: 0 }, [p.prz]: jest[x + "E"] ? { on: 1 } : { on: 1, setv: 0 } }, podswietl: [p.plk], [p.o]: dymP(m), widok: naListwie(p.w(m.us)) });
        jest[x] = m.od;
        if (jest[x + "E"]) return;
        if (pf.gtv) K({ tekst: `W ${p.tM} przymiarze obie śruby motylkowe elementu uzupełniającego przełożyć o jeden otwór dalej od listwy kątowej: pierwszą z otworu 1. do 2., drugą do następnego otworu za nią. Bez tego element nie dojdzie do ustawienia na 20 mm.`,
          stan: { [p.prz]: { on: 1, setv: 0, gtv: 1 } }, podswietl: [p.plk], [p.o]: { html: "śruby motylkowe:<br><b>o 1 otwór dalej</b>" }, widok: naListwie(p.w(m.us), 420) });
        K({ tekst: pf.gtv ? `Czarny element uzupełniający ${p.tD} przymiaru ustawić tak, aby kreska otworu O17 była przy 30 na podziałce płaskownika (prowadnik GTV, 20 mm od krawędzi). Dokręcić śruby motylkowe.` : `Ustaw czarny element uzupełniający ${p.tD} przymiaru na ${elem}${rodzaj ? ` (${rodzaj})` : ""}.`,
          stan: { [p.prz]: { on: 1, setv: pf.kreska } }, podswietl: [p.plk], [p.o]: dymek(m), widok: naListwie(p.w(m.us), 420) });
        jest[x + "E"] = true;
      };
      const bolec = (gora, zamiana) => { const geoD = gora === odw;       // geoD – bolec na dalszym końcu listwy (bolec2)
        K({ tekst: zamiana ? `Zdejmij listwę. Przełóż bolec z końca ${gora ? E2 : E1} do otworu na końcu ${gora ? E1 : E2}.` : `Wsuń bolec przez cienkie ramię listwy, od wewnętrznej strony kąta, do otworu na końcu ${gora ? E1 : E2}.`,
          stan: { korpus: { on: 0 }, kat: Object.assign({}, lez, { u0: u0(gora) }), bolecPlk: { on: geoD ? 0 : 1 }, bolec2: { on: geoD ? 1 : 0 } }, podswietl: [geoD ? "bolec2" : "bolecPlk"], zblizenie: zBolca(geoD ? JOIN - 10 : 10, geoD), widok: zamiana ? ogolP : ogolL }); };
      const przyloz = gora => K({ tekst: `Od wewnętrznej strony korpusu przyłóż przyrząd do boku, do którego będą mocowane prowadniki (${L ? "lewy bok" : "prawy bok"}${odw ? ", przyrząd do góry nogami" : ""}). Zacznij od ${gora ? "górnego" : "dolnego"} przymiaru.`, stan: { korpus: { on: 1 } }, podswietl: ["bok"], widok: cel });
      const pass = (gora, m) => {
        const geoD = gora === odw, U = x => geoD ? Hb - x : x, P_ = geoD ? -0.8 : 0.8, kto = gora ? "górnego" : "dolnego", kr = gora ? `górną krawędź boku (${fmt(Hb)} mm)` : "spód boku", kt = nF() > 1 || m.n > 2 ? ` To ${m.t}.` : "";
        K({ tekst: gora ? `Oprzyj bolec górnego przymiaru o górną krawędź boku (${fmt(Hb)} mm). Dociśnij cienkie ramię listwy do przedniej krawędzi boku.` : "Oprzyj bolec dolnego przymiaru o spód boku i dociśnij cienkie ramię listwy do jego przedniej krawędzi.",
          stan: { korpus: { on: 1 }, kat: { on: 1, obok: 0, u0: u0(gora) } }, podswietl: ["listwa"], widok: widB(U(200), 60, 900, P_), napisy: [{ t: `bolec o ${kr}`, u: U(0), v: vB(3), w: 30 }] });
        const pk = otwP(m.us).map(h => geoD ? lustro(h) : h);
        K({ tekst: pf.prosty ? `Punktakiem zaznacz na boku oba otwory ${kto} przymiaru w czarnym elemencie: O15 i O17. To otwory pod prowadnik prosty – ${fmt(pf.A)} i ${fmt(pf.A + 32)} mm od przedniej krawędzi boku.${kt}` : `Punktakiem zaznacz na boku oba otwory ${kto} przymiaru: O29 i O30.${kt}`,
          punktuj: pk, widok: widB(U(pf.prosty ? m.us.wyl : m.us.os), pf.prosty ? pf.A + 16 : pf.odPrzodu, 320, P_), czas: 700 });
      };
      if (dwa && G.length && D.length) {
        ustaw("g", G[0]); ustaw("d", D[0]); bolec(true); przyloz(true); pass(true, G[0]); bolec(false, true); pass(false, D[0]);
      } else [["g", G, true], ["d", D, false]].forEach(([x, M, gora]) => {
        if (!M.length) return;
        const dr = x === "g" ? "d" : "g";
        if (jest[dr] != null) { K({ tekst: `Zdjąć przyrząd. Odkręcić ${T[dr].t} przymiar od listwy kątowej.`, stan: { korpus: { on: 0 }, kat: Object.assign({}, lez, { u0: u0(gora) }), [T[dr].plk]: { on: 0 }, [T[dr].prz]: { on: 0 } }, podswietl: ["listwa"], widok: ogolL }); jest[dr] = null; jest[dr + "E"] = false; }
        ustaw(x, M[0]); bolec(gora, x === "d" && G.length > 0);
        if (x === "g" || !G.length) przyloz(gora);
        M.forEach((m, i) => { if (i) ustaw(x, m, true); pass(gora, m); });
      });
      kreskaOst = KR.length > 0;
      if (KR.length) {
        const uG = m => odw ? m.y : r1(Hb - m.y), uu = m => ustawPlytki(uG(m), pf.prosty), uK = m => r1(uu(m).romb), kz = odw ? -1 : 1, ile = m => fmt(m.kr);
        const naCzole = (u, odl) => ({ u, v: vB(-6), odl: odl || 300, kier: [-1.0, 0.75, -0.35 * kz] });
        if (G.length || D.length) K({ tekst: `Zdjąć przyrząd z boku. Pozostałe zawiasy zaznacza się samym ${odw ? "dolnym" : "górnym"} przymiarem${jest[odw ? "d" : "g"] != null ? " – odkręcić go od listwy kątowej" : ", bez listwy kątowej"}. Na bok wejdą kreski ołówkiem.`,
          stan: { korpus: { on: 1 }, kat: { on: 1, obok: 1 }, bolecPlk: { on: 0 }, bolec2: { on: 0 }, plk: { on: 1 }, plk2: { on: 0 }, prz: { on: 1, setv: pf.kreska, gtv: pf.gtv ? 1 : 0 }, prz2: { on: 0 } }, podswietl: ["plk"], widok: cel });
        K({ tekst: `Włóż dwa trzpienie Ø5 z główką w otwory ustalające U17 i U18 płaskownika. ${pf.gtv ? "Sprawdzić, czy kreska otworu O17 jest przy 30 na podziałce płaskownika." : `Sprawdź, czy element uzupełniający jest na ${elem}.`}`,
          stan: { korpus: { on: 1 }, kat: Object.assign({}, katB, { czesc: "brak", on: 1, obok: 1, dol: 0 }), plk: { on: 1, s: uu(KR[0]).odczytL, kolki: 1 }, prz: { on: 1, setv: pf.kreska, gtv: pf.gtv ? 1 : 0 }, bolecPlk: { on: 0 }, plk2: { on: 0 }, prz2: { on: 0 }, bolec2: { on: 0 } }, podswietl: ["plk"], zblizenie: naCzole(uK(KR[0]), 190), widok: naCzole(uK(KR[0]), 520) });
        KR.forEach((m, i) => {
          const dymS = { html: `płaskownik <b>kreska ${ile(m)}</b><br>element uzupełniający <b>${elemD}</b>` };
          K({ tekst: `${i ? "Odsuń przymiar. " : ""}Na czole boku, czyli jego przedniej krawędzi, zaznacz ołówkiem kreskę ${ile(m)} mm od spodu boku (${m.t}).`,
            stan: { kat: { on: 0, obok: 1 } }, linie: [{ czolo: 1, u: uK(m) }], napisy: [rola === "front1" ? { t: `kreska ${ile(m)} mm`, u: uK(m), v: vB(0), nad: 1 } : { t: `kreska ${ile(m)} mm`, u: r1(uK(m) - 8 * kz), v: vB(0), w: -9, nad: 1 }], podswietl: ["bok"], widok: Object.assign(naCzole(uK(m), 260), { kier: [-1.0, 0.25, -0.25 * kz], bok: -0.8, gora: 0.7, przod: 0.7, kierP: [-0.8, 0.7, 0.7] }) });
          K({ tekst: `Przyłóż przymiar do boku tak, aby trzpienie U17 i U18 opierały się o jego przednią krawędź. Ustaw go tak, by kreska ${ile(m)} mm była widoczna w wierzchołku rombu (otworze pomiarowym płaskownika).`, odczyt: dymS,
            stan: { kat: { on: 1, obok: 0 }, plk: { s: uu(m).odczytL } }, podswietl: ["plk"], widok: Object.assign(naCzole(uK(m), 210), { kier: [-0.75, 1.0, -0.2 * kz] }) });
          K({ tekst: `Punktakiem zaznacz oba otwory: ${kody}.`, punktuj: otwP(uu(m)), widok: { u: uG(m), v: vB(pf.odPrzodu), odl: 320, kier: [-0.9, 1.0, -0.3 * kz] }, czas: 700 });
        });
        jest.g = jest.d = null; jest.gE = jest.dE = false;
      }
      if (!bi) b.sc0 = sc;
      kroki.slice(kr0).forEach(k => { k.rola = rola; });
    });
    K({ tekst: "Zdejmij przyrząd. Otwory pod prowadniki są zaznaczone." + (pf.gtv ? " Przed zwykłym ustawieniem (prowadnik 37 mm) śruby motylkowe przełożyć z powrotem o jeden otwór bliżej listwy kątowej." : ""), stan: Object.assign({ korpus: { on: 1 }, bolecPlk: { on: 0 }, bolec2: { on: 0 } }, kreskaOst ? { kat: { czesc: "brak", on: 0, obok: 1, dol: 0 }, plk: { on: 0 } } : { kat: { czesc: "listwa", on: 0, obok: 1, dol: 0 }, plk: { kolki: 0 } }), widok: { u: grupy[grupy.length - 1].H / 2, v: vB(250), odl: Math.max(2300, grupy[grupy.length - 1].H * 2.6) } });
    if (rola !== "bok") kroki.forEach(k => {
      k.tekst = naEl(k.tekst, rola);
      (k.napisy || []).forEach(x => { if (typeof x.t === "string") x.t = x.t.replace(/górną krawędź boku/, "górną krawędź boku").replace(/boku/g, ELD[rola]); });
    });
    return dlaFrontu(fronty()[0], e2, () => c.scenaBaza(c.policz(), kroki, Object.assign({}, grupy[0].sc0, { stoi: rola !== "front1", bezFrontu: rola === "front1", znakiZPlyta: true, plk2: true, odwroc: odw, otworyPrzymiara: true, zawiasy: [],
      koniec: "Otwory pod prowadniki są gotowe. Przykręć prowadniki zgodnie z instrukcją producenta." })));
  }
  // teksty z „bokiem” → blenda albo pierwszy front (te same zamiany co w szafkach)
  function naEl(t, rola) {
    t = t.replace(/Zdjąć przyrząd z boku/g, `Zdjąć przyrząd z ${ELD[rola]}`);
    return rola === "front1" ? c.naPierwszyFront(t) : c.naBlende(t).replace(/blendy lub sąsiedniego frontu/g, "blendy").replace(/blendzie lub sąsiednim froncie/g, "blendzie").replace(/pierwszy front/g, "blendę");
  }
  const podmien = (h, rola) => rola === "bok" ? h : h.replace(/sąsiedniego frontu \(od strony zawiasu\)/g, rola === "blenda" ? "blendy (od strony frontu)" : "pierwszego frontu od strony drugiego frontu").replace(/sąsiedniego frontu/g, ELD[rola]).replace(/sąsiednim froncie/g, rola === "blenda" ? "blendzie" : "pierwszym froncie").replace(/przedniej krawędzi boku/g, rola === "blenda" ? "krawędzi blendy" : "krawędzi pierwszego frontu od strony drugiego frontu").replace(/szafki/g, ELD[rola]);

  // ---------- wynik ----------
  const opisProw = (m, rola) => m.sp === "k" ? `kreska ołówkiem ${duza(fmt(m.kr) + " mm")} od dołu ${ELD[rola]}, sam przymiar` : `bolec o ${m.sp === "g" ? "górę" : "dół"} ${ELD[rola]}, przymiar na ${duza(fmt(m.od))} (koniec ${m.koniec})`;
  function rozpiska(e2) {
    const F = fronty(), M = {}; plansze(e2).zb.forEach(b => b.m.forEach(m => { M[m.q.i + "|" + m.j] = [m, b.rola]; }));
    const ko = zOdp(e2 ? { kat: "uzup" } : {}, c.kolki), O = ko ? ko.O : "O1";
    return F.slice().reverse().map(q => {
      const H = e2 ? q.H2 : q.H, z = e2 ? q.z2 : q.z, G = e2 ? q.odlG2 : q.odlG, D = e2 ? q.odlD2 : q.odlD;
      const gdzie = e2 ? (q.od2 ? `${fmt(Math.abs(q.od2))} mm ${q.od2 > 0 ? "wyżej" : "niżej"} niż pierwszy front` : "na równo z pierwszym frontem") : q.od === 0 ? "dolna krawędź na równo ze słupkiem" : `dolna krawędź ${f1(Math.abs(q.od))} mm ${q.od > 0 ? "powyżej" : "poniżej"} dolnej krawędzi ${rown() && !wielBl() ? "blendy" : "słupka"}`;
      const naz = e2 ? (nF() > 1 ? `Drugi front przy froncie ${q.i + 1}` : "Drugi front") : (nF() > 1 ? `Front ${q.i + 1}` : nar() ? "Pierwszy front" : "Front");
      return `<div class="sl-front" style="border-top:2px solid #e2d6c8;margin-top:10px;padding-top:8px"><b style="font-size:1.1em">${naz} · ${fmt(H)} mm</b><br><small>${gdzie} · ${zawN(q.nz)}</small>`
        + z.map((zz, j) => ({ zz, j })).reverse().map(({ zz, j }) => {
          const kod = j === q.nz - 1 ? kodOdl(G) : j === 0 ? kodOdl(D) : null, [m, rola] = M[q.i + "|" + j];
          const pu = kod ? `bolec w <b>${kod}</b> o ${j ? "górną" : "dolną"} krawędź frontu (${fmt(j ? G : D)} mm)` : `kreska ołówkiem ${duza(fmt(zz) + " mm")} od dołu frontu, środek ${O} na kresce, listwa bez bolca`;
          return `<div style="padding:7px 0 7px 10px;border-left:4px solid ${m.zle ? "#c62828" : "#e2761b"};margin:8px 0"><b>Zawias ${j + 1}${j === q.nz - 1 ? " (górny)" : j === 0 ? " (dolny)" : ""}</b><br>Puszka: ${pu}<br>Prowadnik: ${opisProw(m, rola)}${m.mostek ? `<br><small>Listwa kątowa nie ma szczeliny na śrubę przymiaru w tym miejscu, dlatego kreska.</small>` : ""}${m.zle ? `<br><b style="color:#c62828">${m.zle === "wieniec" ? "Prowadnik na wieńcu!" : "Prowadnik poza elementem!"}</b>` : ""}</div>`; }).join("") + "</div>"
        + (!e2 && q.i > 0 && q.przerwa > 10 ? `<div style="color:#6b5a45;padding:4px 0"><small>przerwa między frontami ${q.i} i ${q.i + 1}: <b>${fmt(q.przerwa)} mm</b></small></div>` : "");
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
    h += `<div class="karta"><h2>Rozpiska – od góry słupka</h2><small>${nar() ? (e2 ? "Etap 2: puszki w drugich frontach, prowadniki na pierwszych frontach." : "Etap 1: puszki w pierwszych frontach, prowadniki na boku słupka.") : `Puszki we frontach, prowadniki na ${rola === "bok" ? "boku słupka" : "blendzie"}.`} Element uzupełniający ${pf.gtv ? "– kreska otworu O17 na 30" : `na ${c.elemV(pf)}`} przy wszystkich prowadnikach.</small>${rozpiska(e2)}</div>`;
    let scen = null;
    if (prow) {
      scen = scenProw();
      const eG = rola === "bok" ? "górę boku" : "górę sąsiedniego frontu", eD = rola === "bok" ? "spód boku" : "spód sąsiedniego frontu", elD = rola === "bok" ? "boku" : "sąsiedniego frontu", widz = new Set();
      zb.forEach(b => {
        const naz = wielBl() || rola === "front1" ? `, ${rola === "blenda" ? "blenda" : "pierwszy front"}${n > 1 ? " " + (b.F[0].i + 1) : ""}` : "";
        const B = b.m.filter(m => m.sp !== "k"); B.forEach(m => {
          const kl = m.sp + m.od + "|" + (zb.length > 1 ? "" : m.t); if (zb.length > 1 && widz.has(kl)) return; widz.add(kl);
          const te = zb.length > 1 ? lista([...new Set([].concat(...zb.map(x => x.m.filter(y => y.sp === m.sp && y.od === m.od).map(y => y.t))))]) : m.t;
          h += `<div class="karta"><h2>Przymiar od ${m.sp === "g" ? "góry" : "dołu"}${zb.length > 1 ? "" : naz} – ${te}</h2>${podmien(c.nastawa(m.us, m.sp === "g" ? `${eG} (${fmt(b.H)} mm)` : eD, "", m.koniec === "P", pf), rola)}</div>`;
          const pierwszy = b.m.filter(y => y.sp === m.sp)[m.sp === "g" ? 0 : b.m.filter(y => y.sp === m.sp).length - 1] === m;
          if (pierwszy && m.us.romb < 260) h += `<div class="rys">${IMG.wynikProwadnik({ us: m.us, pf, uP: c.uOtw(m.us, pf), lewa: !lewa(), dol: m.sp === "d" })}<p class="podpis">${m.sp === "g" ? "Górny" : "Dolny"} ${rola === "bok" ? "przedni róg boku od wewnątrz" : `róg ${ELD[rola]}`}. Czarne kółko – bolec oparty o ${m.sp === "g" ? "górną krawędź" : "spód"}.</p></div>`;
        });
      });
      const kr = [].concat(...zb.map(b => b.m.filter(m => m.sp === "k").map(m => ({ os: m.y, t: m.t }))));
      if (kr.length) h += podmien(c.listaKresek(kr, `Kreski ołówkiem – od dołu ${ELD[rola]}`, pf, elD), rola);
      if (pf.gtv) h += info("Przed zwykłym ustawieniem (prowadnik 37 mm) śruby motylkowe przełożyć z powrotem o jeden otwór bliżej listwy kątowej.");
      if (!lewa()) h += info("Zawiasy po prawej: ustawienie lustrzane – u góry koniec P listwy kątowej.");
    } else {
      const S = scenPuszki(); scen = S[0];
      const oN = ko ? ko.O : "O1", trzT = ko ? ` Trzpienie Ø5 w otworach <b>${ko.U}</b> oprzeć o boczną krawędź frontu.` : "";
      (n < 2 ? S : S.slice(1)).forEach(s => {
        const w = s.wynik, Q = s.grupa.q, kody = w.kodG === w.kodD ? `<b>${w.kodG}</b>` : `<b>${w.kodG}</b> (góra) i <b>${w.kodD}</b> (dół)`, sr = (e2 ? Q[0].z2 : Q[0].z).slice(1, -1);
        h += `<div class="karta"><h2>${n > 1 ? nazwyF(Q, e2).replace(/^./, x => x.toUpperCase()) : e2 ? "Drugi front" : "Front"} · ${fmt(w.H)} mm</h2>Bolce w otworach ${kody} oprzeć o krawędzie frontu, punktakiem zaznaczyć otwory <b>${oN}</b>.${trzT}${sr.length ? ` Środkowe zawiasy: kreska ołówkiem ${sr.map(z => duza(fmt(z) + " mm")).join(", ")} od dołu frontu, listwa bez bolca, środek otworu ${oN} na kresce.` : " Bez kresek."}</div>`
          + `<div class="rys">${IMG.wynikFront(w2(w, sr))}</div>`;
      });
      h += `<div class="karta"><h2>Wiercenie</h2>Puszka: frez Ø${ko && ko.O === "O2" ? 26 : 35} mm, głębokość od ${fmt(nar() && !e2 ? 12 : Z.puszka.glebMin)} do ${fmt(Z.puszka.glebMax)} mm. Wkręty ${Z.wkrety.opis.replace("wkręty ", "")} mm, otwory pilotujące wiertłem Ø2,5 mm. Nie przewiercić frontu na wylot.</div>`;
    }
    if (kat.uwaga) h += info(kat.uwaga);
    if (rown() && q.prod === "blum") h += info(`Blum – zawias do ślepego narożnika: prowadnik krzyżowy, 37 mm od przedniej krawędzi blendy.`);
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
  return { P: PS, mocowanie, wynik, zLinku, obrazek, dane: () => ({ fronty: fronty(), plansze: plansze(etap2()), bledy: bledy() }) };
};
