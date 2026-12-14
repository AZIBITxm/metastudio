// Dział ZAWIASY (wątek 01b): zawiasy Blum CLIP top na froncie i płytka montażowa (prowadnik krzyżowy) w boku szafki.
// Ścieżka (karta 01b, szkic v2 zaakceptowany 13.12): rodzaj zawiasu → rodzaj frontu → strona zawiasów → wysokość boku
// → wysokość frontu → odległość frontu od dolnej krawędzi szafki → górny zawias → dolny zawias → „Mocowanie”: Prowadnik / Zawias
// → wynik: Przyrząd 1 (od góry) i Przyrząd 2 (od dołu) – tylko nastawy + „Instrukcja interaktywna”.
// Pełny przyrząd = zawsze dwie listwy kątowe skręcone razem (686) – pytanie „Czym pracujemy?” odpadło.
// Dane: dane/zawiasy.json. Silnik 3D: js/fronty-silnik.js (wspólny z podnośnikami). Ekrany i odtwarzacz: js/app.js.
(function () {
  "use strict";
  const fmt = v => (Math.round(v * 10) / 10).toString().replace(".", ",").replace("-", "−");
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
      // nakładany: płyta na całym przodzie szafki (w obrysie), widoczna grubość – górna i boczna krawędź płyty
      let b = SZAFKA + (wp ? r(23, 20.5, 34, 37.5, FR, K3, 1.2)
        : pg("17,20 20,18 60,18 57,20", "#e6d3bb") + pg("57,20 60,18 60,60 57,62", "#d8c2a6") + r(17, 20, 40, 42, FR, K3, 1.3));
      b += c(wp ? 28 : 22, 27, 3.6, "none", OR, 1.4, "2.2 1.6") + c(wp ? 28 : 22, 52, 3.6, "none", OR, 1.4, "2.2 1.6");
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
    // kt: "g" – tylko górny zawias, "d" – tylko dolny (szkic v2: osobno), brak – oba
    odleglosc(mm, kt) {
      const y = 6 + Math.min(mm, 300) * 0.12, yd = 96 - y, g = kt !== "d", d = kt !== "g";
      let b = r(30, 6, 40, 84, FR, K3, 1.4, 1.5);
      b += (g ? c(40, y, 5.5, ORJ, OR, 2) + strz(22, 6, 22, y) : c(40, 6 + 100 * 0.12, 5.5, "none", SZ, 1.2, "2 2"))
        + (d ? c(40, yd, 5.5, ORJ, OR, 2) + strz(22, yd, 22, 90) : c(40, 90 - 100 * 0.12, 5.5, "none", SZ, 1.2, "2 2"));
      b += t(76, (g ? y : yd) + 4, mm, { fs: 13, fw: 800, c: OR, a: "start" });
      return svg("0 0 110 96", b);
    },
    // układ frontu: klasycznie (w obrysie), wystaje z dołu, wystaje z góry, inaczej (marginesy ręcznie)
    uklad(u) {
      const y1 = u === "gora" ? 12 : 20, y2 = u === "dol" ? 68 : 62;
      let b = SZAFKA + pg(`17,${y1} 20,${y1 - 2} 60,${y1 - 2} 57,${y1}`, "#e6d3bb") + pg(`57,${y1} 60,${y1 - 2} 60,${y2 - 2} 57,${y2}`, "#d8c2a6") + r(17, y1, 40, y2 - y1, FR, K3, 1.3);
      if (u === "dol") b += l(60, 60, 68, 60, OR, 1) + l(57, 68, 68, 68, OR, 1) + l(66, 60, 66, 68, OR, 1.2) + t(74, 67, "18", { fs: 9, fw: 800, c: OR });
      if (u === "gora") b += l(60, 18, 68, 18, OR, 1) + l(57, 12, 68, 12, OR, 1) + l(66, 12, 66, 18, OR, 1.2) + t(74, 18, "38", { fs: 9, fw: 800, c: OR });
      if (u === "inaczej") b += t(37, 47, "?", { fs: 20, fw: 800, c: OR });
      return svg("0 2 86 72", b);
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
        b += t(bx - sg * 9, by + (i ? 16 : -6), `bolec ${i ? w.kodD : w.kodG}`, { fs: 12, fw: 800, a: lewa ? "end" : "start" });
      });
      w.zaw.forEach((z, i) => {
        const y = y0 + z.u * PX, x = kr + sg * 22.5 * k;
        b += c(x, y, 17.5 * k, ORJ, OR, 2.2) + c(x + sg * 9.5 * k, y - 22.5 * k, 2, OR, OR) + c(x + sg * 9.5 * k, y + 22.5 * k, 2, OR, OR);
        b += t(x + sg * 26 * k + sg * 6, y + 5, "O1", { fs: 13, fw: 800, c: OR, a: lewa ? "start" : "end" });
      });
      (w.srodek || []).forEach(u => {                      // środkowe zawiasy – przerywaną linią (bez pinów)
        const y = y0 + u * PX, x = kr + sg * 22.5 * k, dx = lewa ? x0 + Wd + 22 : x0 - 22;
        b += c(x, y, 17.5 * k, ORJ, OR, 2, "4 3") + l(x, y, dx, y, SZ, 0.8, "3 2");
        b += t(dx + (lewa ? 7 : -7), y + 5, `${fmt(u)} od góry`, { fs: 12, fw: 700, c: OR, a: lewa ? "start" : "end" });
      });
      return svg(`0 0 400 ${Math.round(H + 78)}`, b, "rysunek");
    },
    // bok szafki od wewnątrz (przód po lewej): listwa kątowa przy przedniej krawędzi, bolec o górę boku,
    // płaskownik z elementem uzupełniającym, otwory płytki O29 i O30 (pomarańczowe)
    wynikProwadnik(p) {
      // p.lewa – lewy bok (drzwi lewe): lustro, przód po prawej; p.dol – płytka dolna: przyrząd obrócony, bolec o spód boku
      const PX = 1.1, x0 = 92, y0 = 34, BW = 290, U = u => y0 + u * PX, yd0 = U(p.us.romb + 17) + 50;  // yd0 – pod podpisem płaskownika
      const BH = Math.max(180, yd0 + 26 - y0), HT = y0 + BH + 4, DH = p.dol ? 26 : 0;
      const fx = x => p.lewa ? 400 - x : x, fy = y => p.dol ? HT + DH - y : y, an = a => !p.lewa || a === "middle" ? a : a === "start" ? "end" : "start";
      const R_ = (x, y, w, h, ...o) => r(Math.min(fx(x), fx(x + w)), Math.min(fy(y), fy(y + h)), w, h, ...o);
      const L_ = (x1, y1, x2, y2, ...o) => l(fx(x1), fy(y1), fx(x2), fy(y2), ...o);
      const C_ = (x, y, ...o) => c(fx(x), fy(y), ...o);
      const T_ = (x, y, str, o) => t(fx(x), fy(y) + (p.dol && o && o.dy ? o.dy : 0), str, Object.assign({}, o, { a: an((o && o.a) || "middle") }));
      const S_ = (x1, y1, x2, y2) => { const a1 = [fx(x1), fy(y1)], a2 = [fx(x2), fy(y2)]; return x1 === x2 ? strz(a1[0], Math.min(a1[1], a2[1]), a2[0], Math.max(a1[1], a2[1])) : strz(Math.min(a1[0], a2[0]), a1[1], Math.max(a1[0], a2[0]), a2[1]); };
      const kraw = p.dol ? "spód" : p.L ? "górę listwy" : "górną krawędź";
      let b = R_(x0, y0, BW, BH, DREWNO, "none", 0) + L_(x0, y0, x0 + BW, y0, CZ, 1.6) + L_(x0, y0, x0, y0 + BH, CZ, 1.6);
      if (p.L) b += R_(x0, y0, BW, p.L * PX, "#d9c6a8", CZ, 1) + T_(x0 + BW - 6, y0 + p.L * PX / 2 + 4, `listwa ${fmt(p.L)}`, { fs: 11, fw: 700, a: "end" });
      b += R_(x0 - 7, y0 - 4, 14, BH - 30, ALU, "#8f969e", 1.2, 1.5);
      b += bolecZn(fx(x0), fy(y0 - 4)) + T_(x0 + 10, y0 - 9, `bolec o ${kraw}`, { fs: 12, fw: 800, a: "start", dy: 12 });
      const rb = p.us.romb, xo = x0 + p.pf.odPrzodu * PX;
      b += at(R_(x0 - 7, U(rb - 17), 260, 34 * PX, ALU, "#8f969e", 1.2, 1.5), `fill-opacity=".95"`);
      b += at(R_(x0 + 12, U(rb - 34), 236, 32 * PX, "#2b2b2b", CZ, 1, 2), `fill-opacity=".92"`);
      b += at(R_(xo - 9, U(rb - 6), 18, 23 * PX, "#2b2b2b", CZ, 1, 2), `fill-opacity=".92"`);
      b += `<polygon points="${fx(x0 + 7)},${fy(U(rb))} ${fx(x0 + 16)},${fy(U(rb) - 5)} ${fx(x0 + 16)},${fy(U(rb) + 5)}" fill="${CZ}"/>`;
      // 1. listwa kątowa: romb płaskownika na podziałce listwy kątowej; 2. płaskownik: element uzupełniający na kreskę; 3. otwory O29 / O30 – tylko oznaczenie
      b += L_(x0 - 12, U(rb), x0 - 30, U(rb), OR, 1.6) + `<polygon points="${fx(x0 - 9)},${fy(U(rb))} ${fx(x0 - 16)},${fy(U(rb) - 4)} ${fx(x0 - 16)},${fy(U(rb) + 4)}" fill="${OR}"/>`;
      const ka = p.dol ? [U(rb) + 13, U(rb) - 8] : [U(rb) - 4, U(rb) + 17];   // przy obróconym – podpis nadal nad liczbą
      b += T_(x0 - 32, ka[0], "listwa kątowa", { fs: 14, fw: 700, c: OR, a: "end", dy: 8 }) + T_(x0 - 32, ka[1], fmt(p.lewa ? p.us.odczytP : p.us.odczytL), { fs: 21, fw: 800, c: OR, a: "end", dy: 8 });
      const ypl = U(rb + 17) + 18;
      const pa = p.dol ? [ypl + 27, ypl + 4] : [ypl, ypl + 23];
      b += T_(x0 + 128, pa[0], "element uzupełniający:", { fs: 14, fw: 700, c: OR, dy: 12 }) + T_(x0 + 128, pa[1], `kreska ${fmt(p.pf.kreska)}`, { fs: 21, fw: 800, c: OR, dy: 12 });
      const ys = p.uP.map(U);
      ys.forEach((y, i) => { b += C_(xo, y, 5.5, ORJ, OR, 2.6); b += T_(xo + 12, y + 4.5, i ? "O29" : "O30", { fs: 12.5, fw: 800, c: i ? CZ : "#fff", a: "start", dy: 9 }); });
      return svg(`0 0 400 ${HT + DH}`, b, "rysunek");
    },
  };

  // ---------- pomocnicze ----------
  const S = () => window.FRONTY_SILNIK;
  const A = () => window.APLIKACJA;
  function pyt(o) { A().pytanie(Object.assign({ naglowek: NAG }, o)); }
  const ostrz = s => `<div class="ostrz">⚠ ${s}</div>`;
  const info = s => `<div class="ostrz">ℹ ${s}</div>`;
  // ekran wymiaru: kafelki z wartościami (kliknięcie = dalej) + pole do wpisania z ręki
  function mm(o) {
    const v = odp[o.klucz], jest = o.lista.some(x => x[0] === v);
    pyt({ tytul: o.tytul, opis: o.opis, wybrany: jest ? v : undefined,
      guziki: o.lista.map(([w, s, tt, im]) => ({ t: tt || `${fmt(w)} mm`, s, img: im || (o.odl ? IMG.odleglosc(w, o.odl) : o.img), v: w, ust: () => { odp[o.klucz] = w; } })),
      pola: { naglowek: "Albo wpisz:", etykiety: [o.et], min: o.min, max: o.max, wartosci: () => [odp[o.klucz]], zapisz: x => { odp[o.klucz] = x[0]; } },
      dalej: o.dalej });
    if (o.min < 0) { const i = document.querySelector("#p-wpisz input"); if (i) i.inputMode = "text"; }   // klawiatura „decimal” w telefonie nie ma minusa
    if (v != null && !jest) { const i = document.querySelector("#p-wpisz input"); if (i) { i.value = String(v).replace(".", ","); document.getElementById("p-dalej").disabled = false; } }
  }
  const maleLit = s => s.charAt(0).toLowerCase() + s.slice(1);
  // ilość zawiasów według wysokości frontu (tabela Blum, dane/zawiasy.json) i środki puszek liczone od górnej krawędzi
  function ileZawiasow(H) { const T = DF.zawiasy.liczbaZawiasow.tabela; return (T.find(x => H <= x.doH) || T[T.length - 1]).n; }
  function srodkowe(H, dG, dD) { const n = ileZawiasow(H), o = []; for (let i = 1; i < n - 1; i++) o.push(dG + i * (H - dG - dD) / (n - 1)); return o; }

  // ułożenie listwy kątowej na krawędzi frontu dla otworu bolca (koniec L albo P listwy)
  // gora: true – bolec o górną krawędź; hak: 0 – krawędź v = 0 (zawiasy po prawej, patrząc z przodu), 1 – krawędź v = W
  function ulozenie(czesc, kod, H, gora, hak) {
    const k = S().otwor(kod, czesc)[0], plus = gora === !hak, e = plus ? k.x + k.r : k.x - k.r;
    return { kat: { tryb: "kat", hak, x0: e, u0: gora ? 0 : H }, bolec: { x: k.x, y: k.y } };
  }
  // który koniec listwy pracuje: przy krawędzi v = 0 górny zawias robi L, dolny P; przy v = W odwrotnie (lustro)
  const koniecDla = (gora, hak) => (gora ? !hak : !!hak) ? "L" : "P";
  function uFF(kat, x) { return kat.hak ? kat.u0 - (x - kat.x0) : x - kat.x0 + kat.u0; }

  // szafka z ekranów (szkic v2): wysokość boku (z listwą – razem z listwą), front, odległość frontu od dolnej krawędzi szafki
  // gora – o ile góra frontu wystaje ponad bok (minus – front niżej niż góra boku)
  const r1 = v => Math.round(v * 10) / 10;
  function szafka() {
    const Hb = odp.bok || 720, dol = odp.od != null ? odp.od : 3;
    return { Hb, dol, odG: r1(Hb - dol - odp.H), gora: r1(dol + odp.H - Hb) };
  }
  function policzH() { odp.H = r1((odp.bok || 720) - (odp.od != null ? odp.od : 3) - (odp.odG != null ? odp.odG : 4)); }
  const kodOdl = mm => (DF.zawiasy.odleglosci.find(o => o.mm === mm) || {}).kod;
  // ustawienie płytki dla wyliczonej osi: istniejące (100 / 142 / 200), gdy różnica do 1 mm; inaczej podziałka z wyliczonej osi
  // podziałka listwy kątowej: listewka L odczyt 0–320, P 320–686 (pliki laser podziałki, przymiar/index.html) – poza nią „bez listwy”
  const PODZ = [0, 686];
  function ustawPlytki(os) {
    const n = DF.zawiasy.plytka.ustawienia.find(x => Math.abs(x.os - os) <= 1);
    if (n) return Object.assign({ wyl: os, stale: true }, n);
    const u = { wyl: os, stale: false, os, romb: os + 5.5, odczytL: os + 15.5, odczytP: 670.5 - os };
    u.bezListwy = u.odczytL < PODZ[0] || u.odczytL > PODZ[1] || u.odczytP < PODZ[0] || u.odczytP > PODZ[1];
    return u;
  }
  // wspólne wyliczenia (front i płytka)
  function policz() {
    const Z = DF.zawiasy, hak = odp.strona === "lewe" ? 1 : 0, H = odp.H, W = DF.wspolne.frontDrzwi.W, dG = odp.odlG, dD = odp.odlD;
    const kodG = kodOdl(dG) || "U6", kodD = kodOdl(dD) || "U6", kod = kodG;   // front (Zawias) – tylko odległości z otworem bolca w listwie
    const gor = ulozenie(koniecDla(true, hak), kodG, H, true, hak), dol = ulozenie(koniecDla(false, hak), kodD, H, false, hak);
    const cz = { g: koniecDla(true, hak), d: koniecDla(false, hak) };
    const otw = cze => [S().otwor("A", cze)[0]].concat(S().otwor("B", cze)).map((h, i) => ({ x: h.x, y: h.y, kod: i ? "O1 wkręt" : "O1 puszka" }));
    const pG = otw(cz.g), pD = otw(cz.d), vOf = y => hak ? W - y : y;
    const cupG = { u: uFF(gor.kat, pG[0].x), v: vOf(pG[0].y) }, cupD = { u: uFF(dol.kat, pD[0].x), v: vOf(pD[0].y) };
    const jednym = Math.abs((dol.kat.x0 - gor.kat.x0) * (hak ? -1 : 1) - H) < 0.6;    // oba bolce naraz
    const PY = Z.plytka, sz = szafka(), us = ustawPlytki(r1(dG - sz.gora)), usD = ustawPlytki(r1(dD + sz.dol)), pf = PY.przymiar[odp.frontTyp || "nakladany"];
    const katB = { czesc: "L", tryb: "plk", bok: 1, hak: 0, x0: 10, u0: 0 };
    const pPrz = ["O29", "O30"].map(kd => ({ kod: kd, kf3: S().otworPrzymiara(kd, us.odczytL, pf.kreska) }));
    const uP = pPrz.map(h => h.kf3[0] - katB.x0).sort((a, b) => a - b);
    const pPrzD = ["O29", "O30"].map(kd => ({ kod: kd, kf3: S().otworPrzymiara(kd, usD.odczytL, pf.kreska) }));
    const uPD = pPrzD.map(h => h.kf3[0] - katB.x0).sort((a, b) => a - b);
    return { Z, hak, H, W, dG, dD, kod, kodG, kodD, gor, dol, cz, pG, pD, vOf, cupG, cupD, jednym, PY, sz, us, usD, pf, katB, pPrz, uP, pPrzD, uPD };
  }
  function scenaBaza(q, kroki, extra) {
    return Object.assign({ silnik: "FRONTY_SILNIK", front: { H: q.H, W: q.W }, bok: { H: q.sz.Hb, G: q.PY.bok.G }, plaskownik: true, bolce: [q.gor.bolec, q.dol.bolec],
      zawiasy: [{ u: q.cupG.u, v: q.cupG.v, hak: q.hak }, { u: q.cupD.u, v: q.cupD.v, hak: q.hak }], kroki,
      film: { url: q.Z.film.url, spr: q.Z.film.spr, opis: "film Blum – w przygotowaniu" } }, extra);
  }

  // ---------- scenariusz: Zawias (otwory we froncie) – listwa 686, bolce w otworach U ----------
  function scenZawias() {
    const q = policz(), { Z, hak, H, W, dG, kodG, kodD, gor, dol, pG, pD, vOf, cupG, cupD, jednym } = q;
    const wkr = (kat, p) => p.slice(1).map(h => ({ u: uFF(kat, h.x), v: vOf(h.y) }));
    const kroki = [], K = o => kroki.push(o);
    K({ tekst: "Weź obie listwy kątowe skręcone razem.", stan: { kat: Object.assign({ czesc: "listwa", on: 0, obok: 1 }, gor.kat) }, podswietl: ["listwa"], widok: { kf: [gor.bolec.x, 20], odl: 700 } });
    if (jednym) {
      K({ tekst: kodG === kodD ? `Włóż bolce w otwory ${kodG} na obu końcach listwy.` : `Włóż bolce: ${kodG} na górnym końcu, ${kodD} na dolnym końcu listwy.`,
        stan: { bolce: [{ on: 1 }, { on: 1 }] }, otwory: [[gor.bolec, kodG], [dol.bolec, kodD]].map(([b, kod]) => ({ x: b.x, y: b.y, kod, duzy: true })), podswietl: ["bolec0", "bolec1"], widok: { kf: [gor.bolec.x, 20], odl: 900 } });
      K({ tekst: "Połóż listwę na froncie: grube ramię dociśnij do bocznej krawędzi frontu, bolce do górnej i dolnej krawędzi.", stan: { kat: { on: 1, obok: 0 } }, podswietl: ["listwa"], widok: {} });
      K({ tekst: "Punktakiem zaznacz otwory O1 przy obu końcach listwy: środek puszki i dwa otwory na wkręty – górny i dolny zawias naraz.", punktuj: pG.concat(pD), widok: {}, czas: 700 });
    } else {
      K({ tekst: `Włóż bolec w otwór ${kodG} (górny zawias ${dG} mm od krawędzi).`,
        stan: { bolce: [{ on: 1 }] }, otwory: [{ x: gor.bolec.x, y: gor.bolec.y, kod: kodG, duzy: true }], podswietl: ["bolec0"], widok: { kf: [gor.bolec.x, 20], odl: 420 } });
      K({ tekst: "Przyłóż listwę do frontu: grube ramię dociśnij do bocznej krawędzi frontu, a bolec do górnej krawędzi.",
        stan: { kat: { on: 1, obok: 0 } }, podswietl: ["listwa"], widok: { u: cupG.u * 0.6, v: hak ? W - 60 : 60, odl: 520 },
        napisy: [{ t: "bolec o górną krawędź", u: 0, v: vOf(gor.bolec.y), w: 12 }] });
      K({ tekst: "Punktakiem zaznacz trzy otwory O1: środek puszki i dwa otwory na wkręty.", punktuj: pG, widok: { u: cupG.u, v: cupG.v, odl: 360 } });
      K({ tekst: `Podnieś listwę. Wyjmij bolec i włóż go w otwór ${kodD} na drugim końcu listwy (dolny zawias ${odp.odlD} mm).`,
        stan: { kat: { on: 0 }, bolce: [{ on: 0 }, { on: 1 }] }, otwory: [{ x: dol.bolec.x, y: dol.bolec.y, kod: kodD, duzy: true }], podswietl: ["bolec1"], widok: { kf: [dol.bolec.x, 20], odl: 520 } });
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
    return scenaBaza(q, kroki, { wynik: { hak, H, zaw: [cupG, cupD], kodG, kodD, jednym, cz: q.cz, srodek: srodkowe(H, dG, odp.odlD) },
      koniec: "Otwory pod puszki i wkręty są gotowe. Zamontuj zawiasy według instrukcji Blum." });
  }

  // ---------- scenariusz: Prowadnik (płytka montażowa w boku szafki) – listwa kątowa L, płaskownik, ząb elementu uzupełniającego ----------
  function scenProwadnik() {
    const q = policz(), { us, usD, pf, katB, pPrz, uP, pPrzD, uPD, sz } = q, BX = S().BOKX, vB = v => -BX + v;
    const lewa = odp.strona === "lewe", bokN = lewa ? "Lewy bok" : "Prawy bok", od = u => fmt(lewa ? u.odczytP : u.odczytL);
    const kroki = [], K = o => kroki.push(o);
    K({ tekst: `${bokN} szafki (po stronie zawiasów) – płytki montażowe zawiasów. Weź listwę kątową i przymiar (płaskownik z elementem uzupełniającym). Najpierw przyrząd 1 – od góry.` + (lewa ? " Lewy bok – wszystko lustrzanie: u góry koniec P listwy kątowej." : ""),
      stan: { kat: Object.assign({ on: 0, obok: 1 }, katB) }, podswietl: ["bok", "L"], widok: { u: 200, v: vB(120), odl: 1100 } });
    const plytka = (u, pP, uu, dolna) => {
      const kr = dolna ? "spód boku" : `górną krawędź boku (${fmt(sz.Hb)} mm, z listwą – o listwę)`;
      if (dolna) K({ tekst: "Przyrząd 2 – od dołu (płytka dolnego zawiasu): obróć przyrząd. Teraz bolec opiera się o spód boku, a wymiary liczą się od spodu.", stan: { kat: { on: 0, obok: 1 }, plk: { on: 0 }, prz: { on: 0 }, bolecPlk: { on: 0 } }, widok: { u: 200, v: vB(120), odl: 900 } });
      K({ tekst: `Włóż bolec w otwór bolca na końcu ${lewa ? "P" : "L"} – od wewnątrz kąta, przez cienkie ramię.`, stan: { bolecPlk: { on: 1 } }, podswietl: ["bolecPlk"], widok: { u: 0, v: vB(0), odl: 360 } });
      K({ tekst: `Przyłóż listwę kątową cienkim ramieniem do przedniej krawędzi boku. Bolec oprzyj o ${kr}.`,
        stan: { kat: { on: 1, obok: 0 } }, podswietl: ["L"], widok: { u: 60, v: vB(30), odl: 520 }, napisy: [{ t: `bolec o ${kr}`, u: 0, v: vB(3), w: 10 }] });
      K({ tekst: `Załóż płaskownik i przesuń go, aż romb wskaże na podziałce listwy kątowej ${od(u)}. Dokręć motylki.`,
        stan: { plk: { on: 1, s: u.odczytL } }, podswietl: ["plk"], odczyt: od(u), widok: { u: u.romb, v: vB(60), odl: 520 } });
      K({ tekst: `Przykręć element uzupełniający do płaskownika i przesuń go na kreskę ${fmt(pf.kreska)} (${maleLit(pf.t)}). Ząb elementu uzupełniającego schodzi do dolnej krawędzi płaskownika.`,
        stan: { prz: { on: 1, setv: pf.kreska } }, podswietl: ["plk"], widok: { u: u.romb - 10, v: vB(pf.odPrzodu + 20), odl: 380 } });
      K({ tekst: `Zaznacz punktakiem oba otwory płytki naraz: O29 w zębie elementu uzupełniającego i O30 obok.`,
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
        guziki: DF.zawiasy.katy.map(k => ({ t: k.t, s: k.s + (k.spr ? "" : " – wiercenie do potwierdzenia"), img: IMG.kat(k.img || 110), v: k.kat, ust: () => { odp.kat = k.kat; } })),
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
        dalej: () => A().idzDo(P.uklad) });
    },
    // układ frontu (Pan Adam 14.12): dolna czy górna szafka nie ma znaczenia – liczą się marginesy frontu od dołu i od góry
    // (ujemny = front wystaje poza obrys szafki). Wysokość frontu = bok − od dołu − od góry, aplikacja tylko ją pokazuje.
    uklad() {
      const ust = u => () => { if (odp.uklad !== u) { delete odp.od; delete odp.odG; } odp.uklad = u; };
      pyt({ tytul: "Układ frontu", wybrany: odp.uklad, guziki: [
        { t: "Klasycznie", s: "front w obrysie szafki · 3 od dołu, 4 od góry", img: IMG.uklad("klas"), v: "klas", ust: ust("klas") },
        { t: "Wystaje z dołu", s: "np. szafka górna z frontem opuszczonym o 18", img: IMG.uklad("dol"), v: "dol", ust: ust("dol") },
        { t: "Wystaje z góry", s: "np. szafka z pochwytem – front 38 ponad bokiem", img: IMG.uklad("gora"), v: "gora", ust: ust("gora") },
        { t: "Inaczej", s: "marginesy wpisane ręcznie", img: IMG.uklad("inaczej"), v: "inaczej", ust: ust("inaczej") }],
        dalej: () => {
          if (odp.uklad === "klas") { Object.assign(odp, { bok: 720, od: 3, odG: 4 }); policzH(); A().idzDo(P.gorny); return; }
          A().idzDo(P.bok);
        } });
    },
    bok() {
      mm({ tytul: "Wysokość boku", opis: "Od spodu do góry boku. Z listwą na boku – razem z listwą (np. 720 + 18 = 738).",
        klucz: "bok", min: 200, max: 2500, et: "Wysokość boku (mm):", img: IMG.prowadnik(),
        lista: [[720, "szafka 720"], [780, "szafka wyższa pod blat 90"]], dalej: () => A().idzDo(P.odDolu) });
    },
    odDolu() {
      const d = odp.uklad === "dol";
      mm({ tytul: "Odległość frontu od dolnej krawędzi szafki", opis: "Front wystaje poniżej szafki – z minusem (np. −18).",
        klucz: "od", min: -300, max: 300, et: "Od dołu (mm, wystaje – z minusem):", img: IMG.uklad("klas"),
        lista: (d ? [[-18, "front wystaje 18 mm w dół", "−18 mm", IMG.uklad("dol")]] : []).concat([[3, "zwykle"], [0, "równo ze spodem boku"]]).concat(d ? [] : [[-18, "front wystaje 18 mm w dół", "−18 mm", IMG.uklad("dol")]]),
        dalej: () => A().idzDo(P.odGory) });
    },
    odGory() {
      const g = odp.uklad === "gora";
      mm({ tytul: "Odległość frontu od górnej krawędzi szafki", opis: "Front wystaje ponad szafkę – z minusem (np. −38 przy pochwycie).",
        klucz: "odG", min: -300, max: 300, et: "Od góry (mm, wystaje – z minusem):", img: IMG.uklad("klas"),
        lista: g ? [[-38, "front wystaje 38 mm w górę (pochwyt)", "−38 mm", IMG.uklad("gora")], [3, "zwykle"]] : [[3, "zwykle"]],
        dalej: () => {
          policzH();
          if (odp.H < 150) { alert(`Front wychodzi ${fmt(odp.H)} mm (bok ${fmt(odp.bok)}, od dołu ${fmt(odp.od)}, od góry ${fmt(odp.odG)}). Proszę sprawdzić marginesy.`); return; }
          A().idzDo(P.gorny);
        } });
    },
    gorny() {
      mm({ tytul: "Górny zawias", opis: `Od górnej krawędzi frontu do środka puszki.<br><b>Front: ${fmt(odp.H)} mm</b> <small>(bok ${fmt(odp.bok)}, od dołu ${fmt(odp.od)}, od góry ${fmt(odp.odG)})</small>`, klucz: "odlG", min: 40, max: 1200, et: "Górny zawias (mm):", odl: "g",
        lista: DF.zawiasy.odleglosci.map(o => [o.mm, `bolec w otworze ${o.kod}`]), dalej: () => A().idzDo(P.dolny) });
    },
    dolny() {
      mm({ tytul: "Dolny zawias", opis: "Od dolnej krawędzi frontu do środka puszki.", klucz: "odlD", min: 40, max: 1200, et: "Dolny zawias (mm):", odl: "d",
        lista: DF.zawiasy.odleglosci.map(o => [o.mm, `bolec w otworze ${o.kod}`]), dalej: () => {
          if (odp.H - odp.odlG - odp.odlD < 50) { alert(`Front ${fmt(odp.H)} mm jest za niski na zawiasy ${fmt(odp.odlG)} mm od góry i ${fmt(odp.odlD)} mm od dołu. Proszę wpisać mniejsze odległości.`); return; }
          A().idzDo(P.mocowanie);
        } });
    },
    mocowanie() {
      pyt({ tytul: "Mocowanie", wybrany: odp.moc, guziki: [
        { t: "Prowadnik", s: "płytka montażowa w boku szafki", img: IMG.prowadnik(), v: "prowadnik", ust: () => { odp.moc = "prowadnik"; } },
        { t: "Zawias", s: "puszki i wkręty we froncie", img: IMG.zawias(), v: "zawias", ust: () => { odp.moc = "zawias"; } }],
        dalej: () => {
          if (odp.moc === "zawias" && !(kodOdl(odp.odlG) && kodOdl(odp.odlD))) { alert(`Otwory we froncie: listwa ma otwory bolca tylko dla ${DF.zawiasy.odleglosci.map(o => o.mm).join(" / ")} mm. Proszę wybrać Prowadnik albo jedną z tych odległości.`); return; }
          A().idzDo(P.wynik);
        } });
    },
    // --- wynik: rysunek z pinami + „Instrukcja interaktywna” (przycisk w js/app.js) ---
    wynik() {
      const Z = DF.zawiasy, k = Z.katy.find(x => x.kat === odp.kat) || Z.katy[0], pf = Z.plytka.przymiar[odp.frontTyp || "nakladany"];
      const n = ileZawiasow(odp.H), sr = srodkowe(odp.H, odp.odlG, odp.odlD), LZ = Z.liczbaZawiasow, wr = LZ.tabela.find(x => x.n === n);
      const sz = szafka(), dT = sz.dol < 0 ? `front wystaje ${fmt(-sz.dol)} mm poniżej szafki` : `od dołu ${fmt(sz.dol)} mm`, gT = sz.gora > 0 ? `front wystaje ${fmt(sz.gora)} mm ponad szafkę` : `od góry ${fmt(-sz.gora)} mm`;
      const opis = `<div class="karta"><h2>Bok ${fmt(sz.Hb)} · front ${fmt(odp.H)} · górny zawias ${fmt(odp.odlG)} · dolny ${fmt(odp.odlD)}</h2>${dT} · ${gT} · ${maleLit(k.t)} · ${maleLit(pf.t)} · zawiasy po ${odp.strona === "lewe" ? "lewej" : "prawej"} · <b>${n} zawias${n < 5 ? "y" : "ów"}</b></div>`;
      const kartaIlosc = `<div class="karta"><h2>Ilość zawiasów: ${n}</h2>Front do ${wr.doH} mm wysokości i do ${wr.kg.split("–")[1]} kg wagi – ${n} zawias${n < 5 ? "y" : "ów"}. ${LZ.uwaga}`
        + (sr.length ? `<br>Środkowe zawiasy: <b>${sr.map(fmt).join(" mm, ")} mm</b> od górnej krawędzi frontu do środka puszki. ${LZ.uwagaSrodek}` : "") + `<br><small>Źródło: ${LZ.skad}.</small></div>`;
      let scen, h = "";
      if (odp.moc === "prowadnik") {
        scen = scenProwadnik(); const p = scen.wynik, PY = Z.plytka, lewa = p.lewa, bokN = lewa ? "lewy" : "prawy";
        // tylko nastawy: 1. listwa kątowa (romb płaskownika), 2. płaskownik (element uzupełniający), 3. który otwór punktować
        const kroki = (u, kraw) => `<ol style="margin:4px 0 6px 18px;padding:0"><li><b>Listwa kątowa:</b> bolec o ${kraw}, cienkie ramię do przedniej krawędzi boku (koniec ${lewa ? "P" : "L"} przy bolcu). Romb płaskownika na <b style="font-size:1.35em;color:#c0601a">${fmt(lewa ? u.odczytP : u.odczytL)}</b></li>`
          + `<li><b>Element uzupełniający:</b> na kreskę <b style="font-size:1.35em;color:#c0601a">${fmt(p.pf.kreska)}</b></li><li><b>Przebić:</b> otwory <b>O29 i O30</b> naraz</li></ol>`;
        const kontr = (u, wzor, gdzie) => `<small>kontrolnie: oś płytki ${wzor} = ${fmt(u.wyl)} mm od ${gdzie}${u.stale && Math.abs(u.wyl - u.os) > 0.05 ? ` – ustawienie ${fmt(u.os)} (1 mm wyrównuje regulacja zawiasu)` : ""}${u.stale ? "" : u.bezListwy ? " – poza podziałką" : " – podziałka (poza stałymi ustawieniami)"}</small>`;
        const zn = v => v < 0 ? `+ ${fmt(-v)}` : `− ${fmt(v)}`;
        // poza podziałką (Pan Adam 14.12): bez listwy – zawias we froncie normalnie, na boku kreska na wymiarze, przymiar do kreski, dziubnąć, przykręcić prowadnik
        const bez = (u, gdzie) => `<p><b>Bez listwy</b> – nastawa wychodzi poza podziałkę listwy kątowej (odczyt ${fmt(lewa ? u.odczytP : u.odczytL)}).</p><ol style="margin:4px 0 6px 18px;padding:0"><li>Zawias we froncie wierć normalnie.</li><li>Na boku narysuj kreskę <b style="font-size:1.35em;color:#c0601a">${fmt(u.wyl)} mm</b> od ${gdzie} – oś prowadnika.</li><li>Przyłóż przymiar do kreski (element uzupełniający na <b>${fmt(p.pf.kreska)}</b>), dziubnij <b>O29 i O30</b> i przykręć prowadnik.</li></ol>`;
        h += opis;
        h += `<div class="karta"><h2>Przyrząd 1 – od góry (płytka górna, ${bokN} bok)</h2>${p.us.bezListwy ? bez(p.us, "góry boku") : kroki(p.us, `górę boku (${fmt(sz.Hb)})`)}${kontr(p.us, `${fmt(odp.odlG)} ${zn(sz.gora)}`, "góry boku")}</div>`;
        if (!p.us.bezListwy) h += `<div class="rys">${IMG.wynikProwadnik({ us: p.us, pf: p.pf, uP: p.uP, lewa })}<p class="podpis">Górny przedni róg boku od wewnątrz. Czarne kółko – bolec oparty o górę boku.</p></div>`;
        h += `<div class="karta"><h2>Przyrząd 2 – od dołu (płytka dolna${p.usD.bezListwy ? "" : ", przyrząd obrócony"})</h2>${p.usD.bezListwy ? bez(p.usD, "spodu boku") : kroki(p.usD, "spód boku")}${kontr(p.usD, `${fmt(odp.odlD)} ${sz.dol < 0 ? "− " + fmt(-sz.dol) : "+ " + fmt(sz.dol)}`, "spodu boku")}</div>`;
        if (!p.usD.bezListwy) h += `<div class="rys">${IMG.wynikProwadnik({ us: p.usD, pf: p.pf, uP: p.uPD, lewa, dol: true })}<p class="podpis">Dolny przedni róg boku od wewnątrz. Czarne kółko – bolec oparty o spód boku.</p></div>`;
        h += kartaIlosc + `<div class="karta"><small>Źródło: ${PY.skad}; ${PY.skadSzafka}.</small></div>`;
        if (lewa) h += info("Drzwi lewe: płytki w lewym boku, ustawienie lustrzane – u góry koniec P listwy kątowej. Animacja 3D pokazuje prawy bok, wymiary są te same.");
        h += info("Romb na podziałce i kreska elementu uzupełniającego to ustawienie tymczasowe. Gdy przyrząd dostanie piny pod płytkę zawiasu, aplikacja przejdzie na piny.");
        if (!p.pf.spr) h += ostrz(PY.uwagaWpuszczany);
      } else {
        scen = scenZawias(); const w = scen.wynik, kody = w.kodG === w.kodD ? `<b>${w.kodG}</b>` : `<b>${w.kodG}</b> (góra) i <b>${w.kodD}</b> (dół)`;
        h += opis + `<div class="rys">${IMG.wynikFront(w)}<p class="podpis">Bolce w otworach ${kody} listwy, oparte o krawędź frontu. Przebić otwory <b>O1</b> (puszka i dwa wkręty).</p></div>`;
        if (w.jednym) h += `<div class="karta"><h2>Oba zawiasy jednym przyłożeniem</h2>Bolce w otworach ${kody} na obu końcach listwy, oparte o górną i dolną krawędź frontu. Przebić otwory <b>O1</b> przy obu końcach.</div>`;
        else {
          h += `<div class="karta"><h2>Górny zawias ${fmt(odp.odlG)}</h2>Listwa grubym ramieniem przy krawędzi zawiasów, bolec w otworze <b>${w.kodG}</b> (koniec ${w.cz.g}) oparty o górną krawędź frontu. Przebić otwory <b>O1</b>: środek puszki i dwa wkręty.</div>`;
          h += `<div class="karta"><h2>Dolny zawias ${fmt(odp.odlD)}</h2>Bolec w otworze <b>${w.kodD}</b> na końcu ${w.cz.d}, listwa przesunięta w dół i oparta bolcem o dolną krawędź frontu. Przebić otwory <b>O1</b>.</div>`;
        }
        h += `<div class="karta"><h2>Wiercenie</h2>Puszka: frez Ø35, głębokość od ${fmt(Z.puszka.glebMin)} do ${fmt(Z.puszka.glebMax)} mm. Wkręty ${Z.wkrety.opis.replace("wkręty ", "")}.<br><small>Źródło: ${Z.puszka.skad}; ${Z.nalozenieTB5.skad}.</small></div>` + kartaIlosc;
        if (!k.spr) h += ostrz(Z.uwagaKat);
        h += ostrz("Średnica wiertła pod wkręty 3,5 × 17 – do potwierdzenia w karcie Blum.");
      }
      A().pokazWynik({ naglowek: NAG, html: h, scen });
    },
  };

  // ---------- start z ekranu „Rodzaje okuć” ----------
  function wczytaj() { return DF ? Promise.resolve(DF) : fetch("dane/zawiasy.json", { cache: "no-cache" }).then(r => r.json()).then(d => (DF = d)); }
  function start() { wczytaj().then(() => { odp = { co: "zawiasy" }; A().resetHistorii(); A().idzDo(P.kat); }); }
  const kZaw = document.querySelector('[data-grupa="zawiasy"]');
  if (kZaw) kZaw.onclick = start;

  // ?front=zawiasy | zawiasy-prowadnik | listwa-jednym (&wpuszczany, &lewe, &wynik) – od razu animacja (zrzuty, sprawdzanie)
  // stare: &pochwyt (720, front 755), &listwa (bok 738, front 755), &uch (780, front 773) – zawiasy 142
  // nowe (szkic v2): &bok=738&front=755&od=3&gora=142&dol=100 (front= z liczbą albo H=)
  const m = /[?&]front=(zawias[\w-]*|listwa[\w-]*)/.exec(location.search);
  if (m) wczytaj().then(() => {
    const typ = m[1], q = location.search, lp = k => { const x = new RegExp(`[?&](?:${k})=(-?\\d+(?:[.,]\\d+)?)`).exec(q); return x ? parseFloat(x[1].replace(",", ".")) : null; };
    odp = { co: "zawiasy", kat: "std", strona: /[?&]lewe/.test(q) ? "lewe" : "prawe", bok: 720, H: typ === "listwa-jednym" ? 406 : 713, od: 3, odlG: 100, odlD: 100,
      frontTyp: /[?&]wpuszczany/.test(q) ? "wpuszczany" : "nakladany", moc: /prowadnik/.test(typ) ? "prowadnik" : "zawias" };
    if (/[?&]pochwyt/.test(q)) Object.assign(odp, { H: 755, odlG: 142, odlD: 142 });
    else if (/[?&]listwa(?!-)/.test(q)) Object.assign(odp, { bok: 738, H: 755, odlG: 142, odlD: 142 });
    else if (/[?&]uch/.test(q)) Object.assign(odp, { bok: 780, H: 773, odlG: 142, odlD: 142 });
    [["bok", "bok"], ["H", "front|H"], ["od", "od"], ["odG", "odg"], ["odlG", "gora"], ["odlD", "dol"]].forEach(([kl, nz]) => { const v = lp(nz); if (v != null) odp[kl] = v; });
    if (odp.odG == null) odp.odG = r1(odp.bok - odp.od - odp.H); else policzH();     // stare linki z &front= – margines od góry z wysokości frontu
    A().resetHistorii(); A().idzDo(P.wynik);
    if (!/[?&]wynik/.test(q)) A().pokazAnimacje();
  });
  window.KREATOR_ZAWIASOW = { P, scenZawias, scenProwadnik, odp: () => odp };
  // odświeżenie strony wraca na ten sam ekran (js/app.js, sessionStorage)
  if (window.APLIKACJA && window.APLIKACJA.kreator) window.APLIKACJA.kreator("zawiasy", { P, odp: () => odp, ustaw: o => { odp = o; }, wczytaj });
})();
