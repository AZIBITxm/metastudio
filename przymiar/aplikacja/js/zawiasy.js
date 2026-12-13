// Dział ZAWIASY (wątek 01b): zawiasy Blum CLIP top na froncie i płytka montażowa (prowadnik krzyżowy) w boku szafki.
// Ścieżka (karta 01b, 13.12): rodzaj zawiasu → rodzaj frontu → strona zawiasów → wysokość frontu → odległość zawiasu
// → „Mocowanie”: Prowadnik / Zawias → wynik: rysunek z pinami + „Instrukcja interaktywna”.
// Pełny przyrząd = zawsze listwa 686 (dwa kątowniki skręcone) – pytanie „Czym pracujemy?” odpadło.
// Dane: dane/zawiasy.json. Silnik 3D: js/fronty-silnik.js (wspólny z podnośnikami). Ekrany i odtwarzacz: js/app.js.
(function () {
  "use strict";
  const fmt = v => (Math.round(v * 10) / 10).toString().replace(".", ",");
  const NAG = "Zawiasy";
  let DF = null, odp = {};

  // ---------- rysunki (SVG) ----------
  const OR = "#e8761b", ORJ = "#fff1e4", CZ = "#1a1a1a", SZ = "#8a837c", DREWNO = "#f6efe6", FR = "#f3e6d6", ALU = "#d9dde2", K3 = "#333";
  const svg = (vb, body, cls) => `<svg class="${cls || "mini"}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const at = (s, a) => s.replace("/>", ` ${a}/>`);
  const r = (x, y, w, h, f, s, sw, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${rx ? ` rx="${rx}"` : ""}/>`;
  const l = (x1, y1, x2, y2, s, sw, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const c = (x, y, rr, f, s, sw, dash) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.4}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const pg = (pts, f, s, sw, op) => `<polygon points="${pts}" fill="${f}" stroke="${s || K3}" stroke-width="${sw || 1.3}"${op ? ` fill-opacity="${op}"` : ""}/>`;
  const t = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,Arial" font-size="${(o && o.fs) || 11}" font-weight="${(o && o.fw) || 600}" fill="${(o && o.c) || CZ}" text-anchor="${(o && o.a) || "middle"}"${o && o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ""}>${s}</text>`;
  const strz = (x1, y1, x2, y2, k) => {      // wymiar ze strzałkami (pionowy albo poziomy)
    k = k || OR; const pion = x1 === x2;
    const a = pion ? `M${x1 - 3} ${y1 + 5} L${x1} ${y1} L${x1 + 3} ${y1 + 5} M${x2 - 3} ${y2 - 5} L${x2} ${y2} L${x2 + 3} ${y2 - 5}`
                   : `M${x1 + 5} ${y1 - 3} L${x1} ${y1} L${x1 + 5} ${y1 + 3} M${x2 - 5} ${y2 - 3} L${x2} ${y2} L${x2 - 5} ${y2 + 3}`;
    return l(x1, y1, x2, y2, k, 1.3) + `<path d="${a}" fill="none" stroke="${k}" stroke-width="1.3"/>`;
  };
  const bolecZn = (x, y) => c(x, y, 5, CZ, CZ, 1) + c(x, y, 1.6, "#fff", "#fff", 0.5);
  // szafka w lekkiej aksonometrii (symbole #ax-szafka / #ax-nozki z index.html – ten sam styl co „Rodzaje okuć”)
  const SZAFKA = `<use href="#ax-szafka"/><use href="#ax-nozki"/>`;
  const AX = "0 0 80 68";

  const IMG = {
    // rodzaj zawiasu: otwarta szafka, drzwi otwarte o kąt st, zawiasy na pomarańczowo
    kat(st) {
      const a = st * Math.PI / 180, dx = 40 * Math.cos(a) - 19 * Math.sin(a), dy = 13 * Math.sin(a);
      let b = SZAFKA + pg("20,18 32,10 32,52 20,60", "#efe3d3");
      b += pg(`20,18 20,60 ${20 + dx},${60 + dy} ${20 + dx},${18 + dy}`, FR, K3, 1.3, 0.92);
      b += c(20.5, 25, 2.6, OR, OR, 1) + c(20.5, 53, 2.6, OR, OR, 1);
      b += t(48, 42, st + "°", { fs: 14, fw: 800, c: OR });
      return svg("-28 0 108 74", b);
    },
    // rodzaj frontu: nakładany (zakrywa krawędzie boków) albo wpuszczany (między bokami)
    front(typ) {
      const wp = typ === "wpuszczany";
      let b = SZAFKA + (wp ? r(23, 20.5, 34, 37.5, FR, K3, 1.2) : r(17, 16, 45, 46, FR, K3, 1.3));
      b += c(wp ? 28 : 24, 27, 3.6, "none", OR, 1.4, "2.2 1.6") + c(wp ? 28 : 24, 50, 3.6, "none", OR, 1.4, "2.2 1.6");
      return svg(AX, b);
    },
    // strona zawiasów: front lekko przezroczysty, zawiasy przerywaną linią po lewej albo po prawej
    strona(s) {
      const x = s === "prawe" ? 52 : 28;
      let b = SZAFKA + `<g stroke="${OR}" stroke-width="1.6" fill="none" stroke-dasharray="2.5 2"><circle cx="${x}" cy="27" r="4.5"/><circle cx="${x}" cy="51" r="4.5"/></g>`;
      b += at(r(20.5, 18.5, 39, 41, FR, K3, 1.3), `fill-opacity=".45"`);
      b += l(s === "prawe" ? 25 : 55, 33, s === "prawe" ? 25 : 55, 45, K3, 2);
      return svg(AX, b);
    },
    // odległość zawiasu: front z wymiarem do środka puszki (od góry i od dołu)
    odleglosc(mm) {
      const y = 6 + mm * 0.12;
      let b = r(30, 6, 40, 84, FR, K3, 1.4, 1.5);
      b += c(40, y, 5.5, ORJ, OR, 2) + c(40, 96 - y, 5.5, ORJ, OR, 2) + strz(22, 6, 22, y) + strz(22, 96 - y, 22, 90);
      b += t(76, y + 4, mm, { fs: 13, fw: 800, c: OR, a: "start" });
      return svg("0 0 110 96", b);
    },
    // Mocowanie – Prowadnik: otwarta szafka bez frontu, na boku pomarańczowe płytki
    prowadnik() {
      let b = SZAFKA + pg("20,18 32,10 32,52 20,60", "#efe3d3") + pg("32,10 60,10 60,52 32,52", "#f8f2ea", K3, 0.6);
      b += pg("22.5,22 29.5,17.5 29.5,24 22.5,28.5", OR, OR, 1) + pg("22.5,46 29.5,41.5 29.5,48 22.5,52.5", OR, OR, 1);
      return svg(AX, b);
    },
    // Mocowanie – Zawias: front od wewnątrz, pomarańczowe puszki
    zawias() {
      let b = pg("14,12 54,6 66,56 26,64", FR, K3, 1.4);
      [[25, 22], [32, 52]].forEach(([x, y]) => { b += `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.6" fill="${ORJ}" stroke="${OR}" stroke-width="2"/>` + c(x + 8.5, y - 3.5, 1.4, OR, OR) + c(x + 10, y + 4, 1.4, OR, OR); });
      return svg(AX, b);
    },

    // ---------- wynik: rysunki z pinami ----------
    // front od wewnątrz, listwa przy krawędzi zawiasów, bolce (czarne) oparte o krawędź, otwory (pomarańczowe)
    wynikFront(w) {
      const PX = Math.min(0.42, 330 / w.H), Wd = Math.round(446 * PX), H = w.H * PX, y0 = 34;
      const lewa = !w.hak, x0 = lewa ? 130 : 400 - 130 - Wd;            // od wewnątrz: zawiasy „po prawej” leżą po lewej
      const kr = lewa ? x0 : x0 + Wd, sg = lewa ? 1 : -1;            // krawędź frontu po stronie zawiasów; sg – w głąb frontu
      const k = PX * 1.15, LW = 44 * k, LL = Math.min(686 * PX, H + 10);                  // listwa (szerokość pogrubiona dla czytelności)
      const lx = lewa ? kr : kr - LW, bx = lx + LW / 2;
      let b = r(x0, y0, Wd, H, DREWNO, CZ, 1.6, 2) + t(x0 + Wd / 2, y0 + H + 38, `front od wewnątrz · ${fmt(w.H)} mm`, { fs: 11, c: SZ, fw: 500 });
      if (!w.jednym) b += at(r(lx, y0 + H + 5 - LL, LW, LL, "none", "#8f969e", 1.2, 2), `stroke-dasharray="5 3"`);
      b += at(r(lx, y0 - 5, LW, LL, ALU, "#8f969e", 1.2, 2), `fill-opacity=".6"`);
      b += t(bx + 4, y0 + Math.min(H, LL) * 0.3, "listwa", { fs: 10, c: "#5b6168", fw: 700, rot: -90 });
      [y0 - 4, y0 + H + 4].forEach((by, i) => {
        b += bolecZn(bx, by);
        b += t(bx - sg * 9, by + (i ? 16 : -6), `bolec ${w.kod}`, { fs: 12, fw: 800, a: lewa ? "end" : "start" });
      });
      w.zaw.forEach((z, i) => {
        const y = y0 + z.u * PX, x = kr + sg * 22.5 * k;
        b += c(x, y, 17.5 * k, ORJ, OR, 2.2) + c(x + sg * 9.5 * k, y - 22.5 * k, 2, OR, OR) + c(x + sg * 9.5 * k, y + 22.5 * k, 2, OR, OR);
        const dx = lewa ? x0 + Wd + 22 : x0 - 22;
        b += l(x, y, dx, y, SZ, 0.8, "3 2");
        b += strz(dx, i === 0 ? y0 : y, dx, i === 0 ? y : y0 + H);
        b += t(dx + (lewa ? 7 : -7), (i === 0 ? (y0 + y) / 2 : (y + y0 + H) / 2) + 5, fmt(i === 0 ? z.u : w.H - z.u), { fs: 15, fw: 800, c: OR, a: lewa ? "start" : "end" });
      });
      (w.srodek || []).forEach(u => {                      // środkowe zawiasy – przerywaną linią (bez pinów)
        const y = y0 + u * PX, x = kr + sg * 22.5 * k, dx = lewa ? x0 + Wd + 22 : x0 - 22;
        b += c(x, y, 17.5 * k, ORJ, OR, 2, "4 3") + l(x, y, dx, y, SZ, 0.8, "3 2");
        b += t(dx + (lewa ? 7 : -7), y + 5, `${fmt(u)} od góry`, { fs: 12, fw: 700, c: OR, a: lewa ? "start" : "end" });
      });
      return svg(`0 0 400 ${Math.round(H + 78)}`, b, "rysunek");
    },
    // bok szafki od wewnątrz (przód po lewej): kątownik przy przedniej krawędzi, bolec o górę boku,
    // płaskownik z czarnym przymiarem, otwory płytki O29 i O30 (pomarańczowe)
    wynikProwadnik(p) {
      // p.lewa – lewy bok (drzwi lewe): lustro, przód po prawej; p.dol – płytka dolna: przyrząd obrócony, bolec o spód boku
      const PX = 1.1, x0 = 92, y0 = 34, BW = 290, U = u => y0 + u * PX, yd0 = U(p.uP[1]) + 30;    // yd0 – linia wymiaru od przedniej krawędzi
      const BH = Math.max(180, yd0 + 26 - y0), HT = y0 + BH + 4, DH = p.dol ? 26 : 0;
      const fx = x => p.lewa ? 400 - x : x, fy = y => p.dol ? HT + DH - y : y, an = a => !p.lewa || a === "middle" ? a : a === "start" ? "end" : "start";
      const R_ = (x, y, w, h, ...o) => r(Math.min(fx(x), fx(x + w)), Math.min(fy(y), fy(y + h)), w, h, ...o);
      const L_ = (x1, y1, x2, y2, ...o) => l(fx(x1), fy(y1), fx(x2), fy(y2), ...o);
      const C_ = (x, y, ...o) => c(fx(x), fy(y), ...o);
      const T_ = (x, y, str, o) => t(fx(x), fy(y) + (p.dol && o && o.dy ? o.dy : 0), str, Object.assign({}, o, { a: an((o && o.a) || "middle") }));
      const S_ = (x1, y1, x2, y2) => { const a1 = [fx(x1), fy(y1)], a2 = [fx(x2), fy(y2)]; return x1 === x2 ? strz(a1[0], Math.min(a1[1], a2[1]), a2[0], Math.max(a1[1], a2[1])) : strz(Math.min(a1[0], a2[0]), a1[1], Math.max(a1[0], a2[0]), a2[1]); };
      const kraw = p.dol ? "spód" : "górną krawędź";
      let b = R_(x0, y0, BW, BH, DREWNO, "none", 0) + L_(x0, y0, x0 + BW, y0, CZ, 1.6) + L_(x0, y0, x0, y0 + BH, CZ, 1.6);
      b += R_(x0 - 7, y0 - 4, 14, BH - 30, ALU, "#8f969e", 1.2, 1.5);
      b += bolecZn(fx(x0), fy(y0 - 4)) + T_(x0 + 10, y0 - 9, `bolec o ${kraw}`, { fs: 12, fw: 800, a: "start", dy: 12 });
      const rb = p.us.romb, xo = x0 + p.pf.odPrzodu * PX;
      b += at(R_(x0 - 7, U(rb - 17), 260, 34 * PX, ALU, "#8f969e", 1.2, 1.5), `fill-opacity=".95"`);
      b += at(R_(x0 + 12, U(rb - 34), 236, 32 * PX, "#2b2b2b", CZ, 1, 2), `fill-opacity=".92"`);
      b += at(R_(xo - 9, U(rb - 6), 18, 23 * PX, "#2b2b2b", CZ, 1, 2), `fill-opacity=".92"`);
      b += `<polygon points="${fx(x0 + 7)},${fy(U(rb))} ${fx(x0 + 16)},${fy(U(rb) - 5)} ${fx(x0 + 16)},${fy(U(rb) + 5)}" fill="${CZ}"/>`;
      b += T_(x0 + 150, U(rb + 17) + 16, `romb na ${fmt(p.lewa ? p.us.odczytP : p.us.odczytL)} · przymiar na ${fmt(p.pf.kreska)}`, { fs: 11, fw: 700, c: "#5b6168", dy: 12 });
      const ys = p.uP.map(U);
      ys.forEach((y, i) => { b += C_(xo, y, 5.5, ORJ, OR, 2.6); b += T_(xo + 12, y + 4.5, i ? "O29" : "O30", { fs: 12.5, fw: 800, c: i ? CZ : "#fff", a: "start", dy: 9 }); });
      b += L_(x0 - 9, ys[1], x0 - 50, ys[1], SZ, 0.8, "3 2") + L_(x0 - 9, ys[0], x0 - 22, ys[0], SZ, 0.8, "3 2");
      b += S_(x0 - 50, y0, x0 - 50, ys[1]) + T_(x0 - 54, (y0 + ys[1]) / 2 + 22, fmt(p.uP[1]), { fs: 15, fw: 800, c: OR, a: "end", dy: 10 });
      b += S_(x0 - 22, y0, x0 - 22, ys[0]) + T_(x0 - 26, (y0 + ys[0]) / 2 + 5, fmt(p.uP[0]), { fs: 15, fw: 800, c: OR, a: "end", dy: 10 });
      const yd = ys[1] + 30;
      b += L_(xo, ys[1] + 7, xo, yd + 5, SZ, 0.8, "3 2") + S_(x0, yd, xo, yd) + T_((x0 + xo) / 2, yd + 17, fmt(p.pf.odPrzodu), { fs: 15, fw: 800, c: OR, dy: 0 });
      return svg(`0 0 400 ${HT + DH}`, b, "rysunek");
    },
  };

  // ---------- pomocnicze ----------
  const S = () => window.FRONTY_SILNIK;
  const A = () => window.APLIKACJA;
  function pyt(o) { A().pytanie(Object.assign({ naglowek: NAG }, o)); }
  const ostrz = s => `<div class="ostrz">⚠ ${s}</div>`;
  const info = s => `<div class="ostrz">ℹ ${s}</div>`;
  const maleLit = s => s.charAt(0).toLowerCase() + s.slice(1);
  // ilość zawiasów według wysokości frontu (tabela Blum, dane/zawiasy.json) i środki puszek liczone od górnej krawędzi
  function ileZawiasow(H) { const T = DF.zawiasy.liczbaZawiasow.tabela; return (T.find(x => H <= x.doH) || T[T.length - 1]).n; }
  function srodkowe(H, d) { const n = ileZawiasow(H), o = []; for (let i = 1; i < n - 1; i++) o.push(d + i * (H - 2 * d) / (n - 1)); return o; }

  // ułożenie kątownika na krawędzi frontu dla otworu bolca (koniec L albo P listwy)
  // gora: true – bolec o górną krawędź; hak: 0 – krawędź v = 0 (zawiasy po prawej, patrząc z przodu), 1 – krawędź v = W
  function ulozenie(czesc, kod, H, gora, hak) {
    const k = S().otwor(kod, czesc)[0], plus = gora === !hak, e = plus ? k.x + k.r : k.x - k.r;
    return { kat: { tryb: "kat", hak, x0: e, u0: gora ? 0 : H }, bolec: { x: k.x, y: k.y } };
  }
  // który koniec listwy pracuje: przy krawędzi v = 0 górny zawias robi L, dolny P; przy v = W odwrotnie (lustro)
  const koniecDla = (gora, hak) => (gora ? !hak : !!hak) ? "L" : "P";
  function uFF(kat, x) { return kat.hak ? kat.u0 - (x - kat.x0) : x - kat.x0 + kat.u0; }

  // szafka z js/szafka.js (karta 01a): góra frontu względem góry korpusu i dół frontu nad spodem boku
  function szafka() {
    const s = (window.SZAFKA && window.SZAFKA.stan()) || { typ: "klas", H: 720, wystawanie: 0 };
    const wyst = s.typ === "poch" ? s.wystawanie : -3;            // klasyczna i wyższa: front 3 mm pod górą korpusu
    return { typ: s.typ, Hk: s.H, wyst, dol: Math.round((s.H + wyst - odp.H) * 10) / 10, razem: s.razem };
  }
  // ustawienie płytki dla wyliczonej osi: istniejące (100 / 142 / 200), gdy różnica do 1 mm; inaczej podziałka z wyliczonej osi
  function ustawPlytki(os) {
    const n = DF.zawiasy.plytka.ustawienia.find(x => Math.abs(x.os - os) <= 1);
    if (n) return Object.assign({ wyl: os, stale: true }, n);
    return { wyl: os, stale: false, os, romb: os + 5.5, odczytL: os + 15.5, odczytP: 670.5 - os };
  }
  // wspólne wyliczenia (front i płytka)
  function policz() {
    const Z = DF.zawiasy, hak = odp.strona === "lewe" ? 1 : 0, H = odp.H, W = DF.wspolne.frontDrzwi.W, d = odp.odl;
    const kod = Z.odleglosci.find(o => o.mm === d).kod;
    const gor = ulozenie(koniecDla(true, hak), kod, H, true, hak), dol = ulozenie(koniecDla(false, hak), kod, H, false, hak);
    const cz = { g: koniecDla(true, hak), d: koniecDla(false, hak) };
    const otw = cze => [S().otwor("A", cze)[0]].concat(S().otwor("B", cze)).map((h, i) => ({ x: h.x, y: h.y, kod: i ? "O1 wkręt" : "O1 puszka" }));
    const pG = otw(cz.g), pD = otw(cz.d), vOf = y => hak ? W - y : y;
    const cupG = { u: uFF(gor.kat, pG[0].x), v: vOf(pG[0].y) }, cupD = { u: uFF(dol.kat, pD[0].x), v: vOf(pD[0].y) };
    const jednym = Math.abs((dol.kat.x0 - gor.kat.x0) * (hak ? -1 : 1) - H) < 0.6;    // oba bolce naraz
    const PY = Z.plytka, sz = szafka(), us = ustawPlytki(d - sz.wyst), usD = ustawPlytki(d + sz.dol), pf = PY.przymiar[odp.frontTyp || "nakladany"];
    const katB = { czesc: "L", tryb: "plk", bok: 1, hak: 0, x0: 10, u0: 0 };
    const pPrz = ["O29", "O30"].map(kd => ({ kod: kd, kf3: S().otworPrzymiara(kd, us.odczytL, pf.kreska) }));
    const uP = pPrz.map(h => h.kf3[0] - katB.x0).sort((a, b) => a - b);
    const pPrzD = ["O29", "O30"].map(kd => ({ kod: kd, kf3: S().otworPrzymiara(kd, usD.odczytL, pf.kreska) }));
    const uPD = pPrzD.map(h => h.kf3[0] - katB.x0).sort((a, b) => a - b);
    return { Z, hak, H, W, d, kod, gor, dol, cz, pG, pD, vOf, cupG, cupD, jednym, PY, sz, us, usD, pf, katB, pPrz, uP, pPrzD, uPD };
  }
  function scenaBaza(q, kroki, extra) {
    return Object.assign({ silnik: "FRONTY_SILNIK", front: { H: q.H, W: q.W }, bok: { H: q.sz.Hk, G: q.PY.bok.G }, plaskownik: true, bolce: [q.gor.bolec, q.dol.bolec],
      zawiasy: [{ u: q.cupG.u, v: q.cupG.v, hak: q.hak }, { u: q.cupD.u, v: q.cupD.v, hak: q.hak }], kroki,
      film: { url: q.Z.film.url, spr: q.Z.film.spr, opis: "film Blum – w przygotowaniu" } }, extra);
  }

  // ---------- scenariusz: Zawias (otwory we froncie) – listwa 686, bolce w otworach U ----------
  function scenZawias() {
    const q = policz(), { Z, hak, H, W, d, kod, gor, dol, pG, pD, vOf, cupG, cupD, jednym } = q;
    const wkr = (kat, p) => p.slice(1).map(h => ({ u: uFF(kat, h.x), v: vOf(h.y) }));
    const kroki = [], K = o => kroki.push(o);
    K({ tekst: "Weź listwę – dwa kątowniki skręcone razem.", stan: { kat: Object.assign({ czesc: "listwa", on: 0, obok: 1 }, gor.kat) }, podswietl: ["listwa"], widok: { kf: [gor.bolec.x, 20], odl: 700 } });
    if (jednym) {
      K({ tekst: `Włóż bolce w otwory ${kod} na obu końcach listwy. To ${d} mm od górnej i od dolnej krawędzi frontu.`,
        stan: { bolce: [{ on: 1 }, { on: 1 }] }, otwory: [gor.bolec, dol.bolec].map(b => ({ x: b.x, y: b.y, kod, duzy: true })), podswietl: ["bolec0", "bolec1"], widok: { kf: [gor.bolec.x, 20], odl: 900 } });
      K({ tekst: "Połóż listwę na froncie: grube ramię dociśnij do bocznej krawędzi frontu, bolce do górnej i dolnej krawędzi.", stan: { kat: { on: 1, obok: 0 } }, podswietl: ["listwa"], widok: {} });
      K({ tekst: "Punktakiem zaznacz otwory O1 przy obu końcach listwy: środek puszki i dwa otwory na wkręty – górny i dolny zawias naraz.", punktuj: pG.concat(pD), widok: {}, czas: 700 });
    } else {
      K({ tekst: `Włóż bolec w otwór ${kod}. To ${d} mm od górnej krawędzi frontu do środka puszki zawiasu.`,
        stan: { bolce: [{ on: 1 }] }, otwory: [{ x: gor.bolec.x, y: gor.bolec.y, kod, duzy: true }], podswietl: ["bolec0"], widok: { kf: [gor.bolec.x, 20], odl: 420 } });
      K({ tekst: "Przyłóż listwę do frontu: grube ramię dociśnij do bocznej krawędzi frontu, a bolec do górnej krawędzi.",
        stan: { kat: { on: 1, obok: 0 } }, podswietl: ["listwa"], widok: { u: cupG.u * 0.6, v: hak ? W - 60 : 60, odl: 520 },
        napisy: [{ t: "bolec o górną krawędź", u: 0, v: vOf(gor.bolec.y), w: 12 }] });
      K({ tekst: "Punktakiem zaznacz trzy otwory O1: środek puszki i dwa otwory na wkręty.", punktuj: pG, widok: { u: cupG.u, v: cupG.v, odl: 360 } });
      K({ tekst: `Podnieś listwę. Wyjmij bolec i włóż go w otwór ${kod} na drugim końcu listwy.`,
        stan: { kat: { on: 0 }, bolce: [{ on: 0 }, { on: 1 }] }, otwory: [{ x: dol.bolec.x, y: dol.bolec.y, kod, duzy: true }], podswietl: ["bolec1"], widok: { kf: [dol.bolec.x, 20], odl: 520 } });
      K({ tekst: "Przesuń listwę w dół wzdłuż tej samej krawędzi i dosuń bolec do dolnej krawędzi frontu.",
        stan: { kat: Object.assign({ on: 1 }, dol.kat) }, podswietl: ["listwa"], widok: { u: H - 120, v: hak ? W - 60 : 60, odl: 620 },
        napisy: [{ t: "bolec o dolną krawędź", u: H, v: vOf(dol.bolec.y), w: 12 }] });
      K({ tekst: "Zaznacz punktakiem trzy otwory O1 dolnego zawiasu.", punktuj: pD, widok: { u: cupD.u, v: cupD.v, odl: 360 } });
    }
    K({ tekst: "Zdejmij listwę i wyjmij bolce. Na froncie są zaznaczone wszystkie otwory.", stan: { kat: { on: 0, obok: 1 }, bolce: [{ on: 0 }, { on: 0 }] }, widok: {} });
    K({ tekst: `Frezem puszkowym Ø35 wywierć otwory na puszki w zaznaczonych środkach. Głębokość od ${fmt(Z.puszka.glebMin)} do ${fmt(Z.puszka.glebMax)} mm – nie głębiej niż ${fmt(Z.puszka.glebMax)} mm.`,
      frez: [cupG, cupD], widok: { u: cupG.u, v: cupG.v, odl: 520 }, napisy: [{ t: `Ø35 · do ${fmt(Z.puszka.glebMax)} mm`, u: cupG.u - 30, v: cupG.v }] });
    K({ tekst: `Nawierć cienkim wiertłem otwory na wkręty ${Z.wkrety.opis.replace("wkręty ", "")} w zaznaczonych punktach.`, wiertlo: wkr(gor.kat, pG).concat(wkr(dol.kat, pD)),
      widok: { u: cupG.u, v: cupG.v, odl: 360 }, uwaga: "Średnica wiertła pod wkręty – do potwierdzenia w karcie Blum." });
    K({ tekst: "Włóż zawiasy: puszka w otwór, ramię zawiasu prostopadle do krawędzi frontu. Przykręć wkrętami.", stan: { zawiasy: [0, 1] }, widok: { u: H / 2, v: hak ? W - 120 : 120, odl: Math.max(900, H * 1.5) } });
    return scenaBaza(q, kroki, { wynik: { hak, H, zaw: [cupG, cupD], kod, d, jednym, cz: q.cz, srodek: srodkowe(H, d) },
      koniec: "Otwory pod puszki i wkręty są gotowe. Zamontuj zawiasy według instrukcji Blum." });
  }

  // ---------- scenariusz: Prowadnik (płytka montażowa w boku szafki) – kątownik L, płaskownik, ząb przymiara ----------
  function scenProwadnik() {
    const q = policz(), { us, usD, pf, katB, pPrz, uP, pPrzD, uPD, sz } = q, BX = S().BOKX, vB = v => -BX + v;
    const lewa = odp.strona === "lewe", bokN = lewa ? "Lewy bok" : "Prawy bok", od = u => fmt(lewa ? u.odczytP : u.odczytL);
    const kroki = [], K = o => kroki.push(o);
    K({ tekst: `${bokN} szafki (po stronie zawiasów) – płytki montażowe zawiasów. Weź kątownik, płaskownik i czarny przymiar.` + (lewa ? " Lewy bok – wszystko lustrzanie: u góry koniec P kątownika." : ""),
      stan: { kat: Object.assign({ on: 0, obok: 1 }, katB) }, podswietl: ["bok", "L"], widok: { u: 200, v: vB(120), odl: 1100 } });
    const plytka = (u, pP, uu, dolna) => {
      const kr = dolna ? "spód boku" : "górną krawędź boku";
      if (dolna) K({ tekst: "Płytka dolnego zawiasu: obróć przyrząd. Teraz bolec opiera się o spód boku, a wymiary liczą się od spodu.", stan: { kat: { on: 0, obok: 1 }, plk: { on: 0 }, prz: { on: 0 }, bolecPlk: { on: 0 } }, widok: { u: 200, v: vB(120), odl: 900 } });
      K({ tekst: `Włóż bolec w otwór bolca na końcu ${lewa ? "P" : "L"} – od wewnątrz kąta, przez cienkie ramię.`, stan: { bolecPlk: { on: 1 } }, podswietl: ["bolecPlk"], widok: { u: 0, v: vB(0), odl: 360 } });
      K({ tekst: `Przyłóż kątownik cienkim ramieniem do przedniej krawędzi boku. Bolec oprzyj o ${kr}.`,
        stan: { kat: { on: 1, obok: 0 } }, podswietl: ["L"], widok: { u: 60, v: vB(30), odl: 520 }, napisy: [{ t: `bolec o ${kr}`, u: 0, v: vB(3), w: 10 }] });
      K({ tekst: `Załóż płaskownik i przesuń go, aż romb wskaże na podziałce kątownika ${od(u)}. Romb stoi wtedy ${fmt(u.romb)} mm od ${dolna ? "spodu" : "górnej krawędzi"} boku. Dokręć motylki.`,
        stan: { plk: { on: 1, s: u.odczytL } }, podswietl: ["plk"], odczyt: od(u), widok: { u: u.romb, v: vB(60), odl: 520 } });
      K({ tekst: `Przykręć czarny przymiar do płaskownika i przesuń go na kreskę ${fmt(pf.kreska)} (${maleLit(pf.t)}). Ząb przymiara schodzi do dolnej krawędzi płaskownika.`,
        stan: { prz: { on: 1, setv: pf.kreska } }, podswietl: ["plk"], widok: { u: u.romb - 10, v: vB(pf.odPrzodu + 20), odl: 380 } });
      K({ tekst: `Zaznacz punktakiem oba otwory płytki naraz: O29 w zębie przymiara i O30 obok. To ${fmt(pf.odPrzodu)} mm od przedniej krawędzi boku, ${fmt(uu[0])} i ${fmt(uu[1])} mm od ${dolna ? "spodu" : "górnej krawędzi"}.`,
        punktuj: pP, widok: { u: u.os, v: vB(pf.odPrzodu), odl: 300 }, czas: 700 });
    };
    plytka(us, pPrz, uP, false);
    plytka(usD, pPrzD, uPD, true);
    K({ tekst: "Zdejmij przyrząd. Otwory płytek górnego i dolnego zawiasu są zaznaczone.", stan: { kat: { on: 0, obok: 1 }, plk: { on: 0 }, prz: { on: 0 }, bolecPlk: { on: 0 } },
      widok: { u: 200, v: vB(120), odl: 900 } });
    return scenaBaza(q, kroki, { zawiasy: [], wynik: { us, usD, pf, uP, uPD, sz, lewa },
      koniec: "Otwory płytek montażowych w boku są zaznaczone. Nawierć je i przykręć prowadniki według instrukcji Blum." });
  }

  // ---------- pytania ----------
  const P = {
    kat() {
      pyt({ tytul: "Rodzaj zawiasu", wybrany: odp.kat,
        guziki: DF.zawiasy.katy.map(k => ({ t: `${DF.zawiasy.nazwa} ${k.t}`, s: k.s + (k.spr ? "" : " – wiercenie do potwierdzenia"), img: IMG.kat(k.kat), v: k.kat, ust: () => { odp.kat = k.kat; } })),
        dalej: () => A().idzDo(P.frontTyp) });
    },
    frontTyp() {
      const PR = DF.zawiasy.plytka.przymiar;
      pyt({ tytul: "Rodzaj frontu", wybrany: odp.frontTyp,
        guziki: Object.keys(PR).map(k => ({ t: PR[k].t, s: PR[k].s + (PR[k].spr ? "" : " – do potwierdzenia"), img: IMG.front(k), v: k, ust: () => { odp.frontTyp = k; } })),
        dalej: () => A().idzDo(P.strona) });
    },
    strona() {
      pyt({ tytul: "Strona zawiasów", opis: "Patrząc na zamknięte drzwi od przodu.", wybrany: odp.strona, guziki: [
        { t: "Zawiasy po lewej", s: "drzwi otwierają się w lewo", img: IMG.strona("lewe"), v: "lewe", ust: () => { odp.strona = "lewe"; } },
        { t: "Zawiasy po prawej", s: "drzwi otwierają się w prawo", img: IMG.strona("prawe"), v: "prawe", ust: () => { odp.strona = "prawe"; } }],
        dalej: () => A().idzDo(P.szafka) });
    },
    wysokosc() {
      const Hs = DF.wspolne.frontDrzwi.H;
      pyt({ tytul: "Wysokość frontu", opis: "Od górnej do dolnej krawędzi drzwi. Ilość zawiasów aplikacja dobierze sama według tabeli Blum.", wybrany: odp.H === Hs ? Hs : undefined,
        guziki: [{ t: `${Hs} mm`, s: "drzwi szafki dolnej (korpus 720 mm)", img: IMG.strona(odp.strona || "prawe"), v: Hs, ust: () => { odp.H = Hs; } }],
        pola: { naglowek: "Inna wysokość:", etykiety: ["Wysokość frontu (mm):"], min: 250, max: 2500, wartosci: () => [odp.H], zapisz: v => { odp.H = v[0]; } },
        dalej: () => A().idzDo(P.odleglosc) });
      if (odp.H && odp.H !== Hs) { const i = document.querySelector("#p-wpisz input"); if (i) { i.value = fmt(odp.H); document.getElementById("p-dalej").disabled = false; } }
    },
    odleglosc() {
      const poch = szafka().typ === "poch";
      pyt({ tytul: "Odległość zawiasu od krawędzi", opis: "Od górnej i od dolnej krawędzi frontu do środka puszki. Każda odległość ma swój otwór na bolec w listwie.", wybrany: odp.odl,
        guziki: DF.zawiasy.odleglosci.map(o => ({ t: o.t, s: `${poch && o.mm === 142 ? "zalecane przy szafce z pochwytem" : o.s} – bolec w otworze ${o.kod}`, img: IMG.odleglosc(o.mm), v: o.mm, ust: () => { odp.odl = o.mm; } })),
        dalej: () => {
          if (odp.H - 2 * odp.odl < 50) { alert(`Front ${fmt(odp.H)} mm jest za niski na dwa zawiasy ${odp.odl} mm od góry i od dołu. Proszę wybrać mniejszą odległość.`); return; }
          A().idzDo(P.mocowanie);
        } });
    },
    mocowanie() {
      pyt({ tytul: "Mocowanie", wybrany: odp.moc, guziki: [
        { t: "Prowadnik", s: "płytka montażowa w boku szafki", img: IMG.prowadnik(), v: "prowadnik", ust: () => { odp.moc = "prowadnik"; } },
        { t: "Zawias", s: "puszki i wkręty we froncie", img: IMG.zawias(), v: "zawias", ust: () => { odp.moc = "zawias"; } }],
        dalej: () => A().idzDo(P.wynik) });
    },
    // --- wynik: rysunek z pinami + „Instrukcja interaktywna” (przycisk w js/app.js) ---
    wynik() {
      const Z = DF.zawiasy, k = Z.katy.find(x => x.kat === odp.kat) || Z.katy[0], pf = Z.plytka.przymiar[odp.frontTyp || "nakladany"];
      const n = ileZawiasow(odp.H), sr = srodkowe(odp.H, odp.odl), LZ = Z.liczbaZawiasow, wr = LZ.tabela.find(x => x.n === n);
      const sz = szafka(), szT = { klas: "szafka klasyczna", poch: "szafka z pochwytem", uch: "szafka wyższa z uchwytem" }[sz.typ] || "szafka klasyczna";
      const opis = `<div class="karta"><b>${Z.nazwa} ${k.t}</b> · ${szT}, korpus ${fmt(sz.Hk)} mm${sz.wyst > 0 ? `, front wystaje ${fmt(sz.wyst)} mm` : ""} · ${maleLit(pf.t)} · zawiasy po ${odp.strona === "lewe" ? "lewej" : "prawej"} stronie · front ${fmt(odp.H)} mm · ${odp.odl} mm od góry i od dołu · <b>${n} zawias${n < 5 ? "y" : "ów"}</b></div>`;
      const kartaIlosc = `<div class="karta"><h2>Ilość zawiasów: ${n}</h2>Front do ${wr.doH} mm wysokości i do ${wr.kg.split("–")[1]} kg wagi – ${n} zawias${n < 5 ? "y" : "ów"}. ${LZ.uwaga}`
        + (sr.length ? `<br>Środkowe zawiasy: <b>${sr.map(fmt).join(" mm, ")} mm</b> od górnej krawędzi frontu do środka puszki. ${LZ.uwagaSrodek}` : "") + `<br><small>Źródło: ${LZ.skad}.</small></div>`;
      let scen, h = "";
      if (odp.moc === "prowadnik") {
        scen = scenProwadnik(); const p = scen.wynik, PY = Z.plytka, lewa = p.lewa, bokN = lewa ? "lewym" : "prawym";
        const ust = (u, gdzie) => u.stale ? (Math.abs(u.wyl - u.os) > 0.05 ? `wyliczone ${fmt(u.wyl)} mm, ustawienie <b>${fmt(u.os)}</b> od ${gdzie} (jak zawias ${u.mm}; 1 mm różnicy wyrównuje regulacja zawiasu)` : `ustawienie <b>${fmt(u.os)}</b> od ${gdzie} (jak zawias ${u.mm})`)
          : `<b>${fmt(u.os)}</b> od ${gdzie} – poza stałymi ustawieniami, według podziałki`;
        const romb = u => `Romb płaskownika na <b>${fmt(lewa ? u.odczytP : u.odczytL)}</b> (koniec ${lewa ? "P" : "L"} przy krawędzi z bolcem)`;
        h += `<div class="rys">${IMG.wynikProwadnik({ us: p.us, pf: p.pf, uP: p.uP, lewa })}<p class="podpis">Płytka górnego zawiasu – ${lewa ? "lewy" : "prawy"} bok od wewnątrz, górny przedni róg. Czarne kółko to bolec w kątowniku, oparty o górną krawędź boku. Pomarańczowe kółka to otwory płytki do punktowania.</p></div>` + opis + kartaIlosc;
        h += `<div class="karta"><h2>Płytka górna</h2>${odp.odl} mm od góry frontu${p.sz.wyst > 0 ? ` − ${fmt(p.sz.wyst)} mm wystawania frontu` : ` + ${fmt(-p.sz.wyst)} mm (front pod górą korpusu)`}: ${ust(p.us, "górnej krawędzi boku")}.<br>Kątownik cienkim ramieniem do przedniej krawędzi boku, bolec o górną krawędź boku. ${romb(p.us)}. Czarny przymiar na kreskę <b>${fmt(p.pf.kreska)}</b>.<br>Punktować <b>O29 i O30</b> naraz: ${fmt(p.pf.odPrzodu)} mm od przedniej krawędzi, ${fmt(p.uP[0])} i ${fmt(p.uP[1])} mm od górnej krawędzi.</div>`;
        h += `<div class="rys">${IMG.wynikProwadnik({ us: p.usD, pf: p.pf, uP: p.uPD, lewa, dol: true })}<p class="podpis">Płytka dolnego zawiasu – ${lewa ? "lewy" : "prawy"} bok od wewnątrz, dolny przedni róg. Przyrząd obrócony, bolec oparty o spód boku.</p></div>`;
        h += `<div class="karta"><h2>Płytka dolna</h2>${odp.odl} mm od dołu frontu + ${fmt(p.sz.dol)} mm (dół frontu nad spodem boku): ${ust(p.usD, "spodu boku")}.<br>Obróć przyrząd: bolec o spód boku. ${romb(p.usD)}. Przymiar na kreskę <b>${fmt(p.pf.kreska)}</b>. Punktować O29 i O30: ${fmt(p.uPD[0])} i ${fmt(p.uPD[1])} mm od spodu.<br><small>Źródło: ${PY.skad}; ${PY.skadSzafka}.</small></div>`;
        if (lewa) h += info("Drzwi lewe: płytki w lewym boku, ustawienie lustrzane – u góry koniec P kątownika. Animacja 3D pokazuje prawy bok, wymiary są te same.");
        h += info("Romb na podziałce i kreska przymiara to ustawienie tymczasowe. Gdy przyrząd dostanie piny pod płytkę zawiasu, aplikacja przejdzie na piny.");
        if (!p.pf.spr) h += ostrz(PY.uwagaWpuszczany);
      } else {
        scen = scenZawias(); const w = scen.wynik;
        h += `<div class="rys">${IMG.wynikFront(w)}<p class="podpis">Czarne kółka to bolce w otworach ${w.kod} listwy, oparte o krawędź frontu. Pomarańczowe – puszki Ø35 i otwory na wkręty.</p></div>` + opis + kartaIlosc;
        if (w.jednym) h += `<div class="karta"><h2>Oba zawiasy jednym przyłożeniem</h2>Bolce w otworach <b>${w.kod}</b> na obu końcach listwy, oparte o górną i dolną krawędź frontu. Punktować otwory <b>O1</b> przy obu końcach.</div>`;
        else {
          h += `<div class="karta"><h2>Górny zawias</h2>Listwa grubym ramieniem przy krawędzi zawiasów, bolec w otworze <b>${w.kod}</b> (koniec ${w.cz.g}) oparty o górną krawędź frontu. Punktować otwory <b>O1</b>: środek puszki i dwa wkręty.</div>`;
          h += `<div class="karta"><h2>Dolny zawias</h2>Bolec przełożony w otwór <b>${w.kod}</b> na końcu ${w.cz.d}, listwa przesunięta w dół i oparta bolcem o dolną krawędź frontu. Punktować otwory <b>O1</b>.</div>`;
        }
        h += `<div class="karta"><h2>Wiercenie</h2>Puszka Ø35, głębokość od ${fmt(Z.puszka.glebMin)} do ${fmt(Z.puszka.glebMax)} mm. Środek puszki ${fmt(Z.puszka.odKrawedzi)} mm od krawędzi frontu. Wkręty 3,5 × 17 w rozstawie ${Z.wkrety.rozstaw} mm, ${fmt(Z.wkrety.odPuszki)} mm za środkiem puszki.<br><small>Źródło: ${Z.puszka.skad}; ${Z.nalozenieTB5.skad}.</small></div>`;
        if (!k.spr) h += ostrz(Z.uwagaKat);
        h += ostrz("Średnica wiertła pod wkręty 3,5 × 17 – do potwierdzenia w karcie Blum.");
      }
      A().pokazWynik({ naglowek: NAG, html: h, scen });
    },
  };

  // wspólny ekran „Rodzaj szafki” (js/szafka.js, karta 01a): klasyczna – pytanie o wysokość frontu; z pochwytem i wyższa – front z wymiarów szafki
  if (window.SZAFKA) window.SZAFKA.kroki(P, { naglowek: NAG, dalej: typ => {
    const s = window.SZAFKA.stan();
    if (typ === "klas") { A().idzDo(P.wysokosc); return; }
    odp.H = typ === "poch" ? s.razem : s.H - 7;                    // wyższa: front w obrębie korpusu, szczeliny 3 + 4 jak 713 na 720
    A().idzDo(P.odleglosc);
  } });

  // ---------- start z ekranu „Rodzaje okuć” ----------
  function wczytaj() { return DF ? Promise.resolve(DF) : fetch("dane/zawiasy.json", { cache: "no-cache" }).then(r => r.json()).then(d => (DF = d)); }
  function start() { wczytaj().then(() => { odp = { co: "zawiasy" }; A().resetHistorii(); A().idzDo(P.kat); }); }
  const kZaw = document.querySelector('[data-grupa="zawiasy"]');
  if (kZaw) kZaw.onclick = start;

  // ?front=zawiasy | zawiasy-prowadnik | listwa-jednym (&wpuszczany, &lewe, &wynik) – od razu animacja (zrzuty, sprawdzanie)
  const m = /[?&]front=(zawias[\w-]*|listwa[\w-]*)/.exec(location.search);
  if (m) wczytaj().then(() => {
    const typ = m[1], q = location.search;
    odp = { co: "zawiasy", kat: 110, strona: /[?&]lewe/.test(q) ? "lewe" : "prawe", H: typ === "listwa-jednym" ? 406 : 713, odl: 100,
      frontTyp: /[?&]wpuszczany/.test(q) ? "wpuszczany" : "nakladany", moc: /prowadnik/.test(typ) ? "prowadnik" : "zawias" };
    if (window.SZAFKA) {                                             // &pochwyt – 720 + front 755; &uch – korpus 780, front 773
      if (/[?&]pochwyt/.test(q)) { window.SZAFKA.ustaw({ typ: "poch", H: 720, razem: 755 }); odp.H = 755; odp.odl = 142; }
      else if (/[?&]uch/.test(q)) { window.SZAFKA.ustaw({ typ: "uch", H: 780 }); odp.H = 773; odp.odl = 142; }
      else window.SZAFKA.ustaw({ typ: "klas", H: 720 });
    }
    A().resetHistorii(); A().idzDo(P.wynik);
    if (!/[?&]wynik/.test(q)) A().pokazAnimacje();
  });
  window.KREATOR_ZAWIASOW = { P, scenZawias, scenProwadnik, odp: () => odp };
  // odświeżenie strony wraca na ten sam ekran (js/app.js, sessionStorage)
  if (window.APLIKACJA && window.APLIKACJA.kreator) window.APLIKACJA.kreator("zawiasy", { P, odp: () => odp, ustaw: o => { odp = o; }, wczytaj });
})();
