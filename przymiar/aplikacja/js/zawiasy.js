// Dział ZAWIASY (wątek 01b): zawiasy Blum CLIP top na froncie i płytka montażowa (prowadnik krzyżowy) w boku szafki.
// Ścieżka (karta 01b, szkic v2 zaakceptowany 13.12): rodzaj zawiasu → rodzaj frontu → strona zawiasów → wysokość boku
// → wysokość frontu → odległość frontu od dolnej krawędzi szafki → górny zawias → dolny zawias → „Mocowanie”: Prowadnik / Zawias
// → wynik: Przyrząd 1 (od góry) i Przyrząd 2 (od dołu) – tylko nastawy + „Instrukcja interaktywna”.
// Pełny przyrząd = zawsze dwie listwy kątowe skręcone razem (686) – pytanie „Czym pracujemy?” odpadło.
// Dane: dane/zawiasy.json. Silnik 3D: js/fronty-silnik.js (wspólny z podnośnikami). Ekrany i odtwarzacz: js/app.js.
(function () {
  "use strict";
  const fmt = v => { const n = Math.round(v); return (isNaN(n) ? String(v) : String(n || 0)).replace("-", "−"); };     // v72 (Pan Adam): pełne mm (geometria bez zmian)
  const NAG = "Zawiasy";
  let DF = null, odp = {};

  // ---------- rysunki (SVG) ----------
  const OR = "#e8761b", ORJ = "#fff1e4", CZ = "#1a1a1a", SZ = "#8a837c", DREWNO = "#f6efe6", FR = "#f3e6d6", ALU = "#d9dde2", K3 = "#333";
  const svg = (vb, body, cls) => `<svg class="${cls || "mini zaw"}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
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
    kat(st, mini) {
      const a = st * Math.PI / 180, dx = 40 * Math.cos(a) - 19 * Math.sin(a), dy = 13 * Math.sin(a);
      let b = SZAFKA + pg("20,18 32,10 32,52 20,60", "#efe3d3");
      b += pg(`20,18 20,60 ${20 + dx},${60 + dy} ${20 + dx},${18 + dy}`, FR, K3, 1.3, 0.92);
      const rp = mini ? 1.7 : 2.6;
      b += c(20.5, 25, rp, OR, OR, 1) + c(20.5, 53, rp, OR, OR, 1);
      if (mini) b += t(48, 58, "Ø26", { fs: 10, fw: 800, c: OR });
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

    // rodzaj szafki: dolna (stojąca, nóżki), górna (wisząca, ściana i listwa), słupek (wysoka)
    szafka(typ) {
      if (typ === "slupek") {
        let b = pg("24,10 32,4 58,4 50,10", "#f6efe6") + pg("50,10 58,4 58,62 50,68", "#e3d3bf") + r(24, 10, 26, 58, FR, K3, 1.3);
        b += l(27, 39, 47, 39, K3, 0.8) + l(46, 22, 46, 30, K3, 1.6) + l(46, 46, 46, 54, K3, 1.6);
        return svg("0 0 80 72", b);
      }
      if (typ === "gorna") {
        let b = r(4, 2, 72, 4, "#ece6df", "none", 0) + l(4, 6, 76, 6, SZ, 1) + pg("18,16 28,10 64,10 54,16", "#f6efe6") + pg("54,16 64,10 64,46 54,52", "#e3d3bf") + r(18, 16, 36, 36, FR, K3, 1.3);
        b += l(48, 40, 48, 47, K3, 1.8);
        return svg("0 0 80 72", b);
      }
      return svg(AX, SZAFKA + r(21, 20, 37, 38.5, FR, K3, 1.3) + l(52, 24, 52, 31, K3, 1.8));
    },
    // odstęp frontu od krawędzi szafki (góra albo dół), wystaje – front poza obrysem
    odstep(gdzie, wystaje) {
      const g = gdzie === "gora", d = wystaje ? 9 : 4;
      const yf1 = g ? (wystaje ? 16 - d : 16 + d) : 16, yf2 = g ? 68 : (wystaje ? 68 + d : 68 - d);
      let b = r(30, 16, 34, 52, "#f6efe6", K3, 1.2) + r(22, yf1, 34, yf2 - yf1, FR, K3, 1.4);
      const yk = g ? 16 : 68, yfk = g ? yf1 : yf2;
      b += l(56, yk, 74, yk, OR, 1) + l(56, yfk, 74, yfk, OR, 1) + strz(70, Math.min(yk, yfk), 70, Math.max(yk, yfk));
      b += t(46, g ? 12 : 82, "szafka", { fs: 8, fw: 600, c: SZ }) + t(38, 44, "front", { fs: 9, fw: 700, c: K3 });
      return svg("0 0 86 86", b);
    },
    // liczba zawiasów: front z zawiasami
    zawiasyN(n) {
      let b = r(30, 4, 30, 88, FR, K3, 1.4, 1.5);
      for (let i = 0; i < n; i++) b += c(38, 14 + i * 68 / (n - 1), 4.2, ORJ, OR, 1.8);
      return svg("0 0 90 96", b);
    },
    // zawiasy 3+: front i wymiary od dolnej krawędzi do każdej puszki
    zawiasyOdDolu(n) {
      let b = r(120, 8, 60, 150, FR, K3, 1.4, 1.5);
      for (let i = 0; i < n; i++) {
        const y = 146 - i * 128 / (n - 1), x = 104 - i * 14;
        b += c(134, y, 5.5, ORJ, OR, 2) + l(x, y, 128, y, SZ, 0.8, "3 2") + strz(x, y, x, 158) + t(x - 4, y + (i ? 12 : -4), String(i + 1), { fs: 11, fw: 800, c: OR, a: "end" });
      }
      b += l(40, 158, 120, 158, SZ, 0.8, "3 2") + t(186, 160, "dół frontu", { fs: 10, fw: 600, c: SZ, a: "start" });
      return svg("0 0 280 168", b, "rysunek");
    },
    // mocowanie na froncie obok (szafka narożnikowa): dwa fronty pod kątem, prowadnik na sąsiednim froncie
    prowadnikFront() {
      let b = pg("10,16 40,10 40,60 10,66", FR) + pg("40,10 70,16 70,66 40,60", "#ead9c2");
      b += pg("43,22 50,23.5 50,30 43,28.5", OR, OR, 1) + pg("43,44 50,45.5 50,52 43,50.5", OR, OR, 1);
      return svg(AX, b);
    },

    // wnękowa / zawias równoległy: szafka w obrysie ścian (wnęka), front między ścianami
    wneka() {
      let b = r(6, 6, 68, 62, "#ece6df", "none", 0) + r(14, 12, 52, 54, "#f6efe6", K3, 1.2) + r(18, 16, 44, 46, FR, K3, 1.3);
      b += c(24, 24, 3.4, "none", OR, 1.4, "2.2 1.6") + c(24, 54, 3.4, "none", OR, 1.4, "2.2 1.6") + t(40, 76, "wnęka", { fs: 9, fw: 600, c: SZ });
      return svg("0 0 80 80", b);
    },
    // odmiana „wnękowa lub drzwi na zawiasie równoległym” (P5): dwa fronty obok siebie w jednej płaszczyźnie,
    // na lewym zaznaczony prowadnik (pomarańczowe płytki przy krawędzi), na prawym puszki zawiasu (kółka)
    wnekaOdmiana() {
      let b = r(4, 6, 72, 64, "#ece6df", "none", 0) + r(8, 10, 31, 56, FR, K3, 1.3) + r(41, 10, 31, 56, FR, K3, 1.3);
      b += r(32, 18, 5, 8, OR, OR, 1) + r(32, 50, 5, 8, OR, OR, 1);
      b += c(48, 22, 3.6, ORJ, OR, 1.6) + c(48, 54, 3.6, ORJ, OR, 1.6);
      return svg("0 0 80 76", b);
    },
    // słupek z frontami: n = 1 – jeden duży front, więcej – fronty z przerwami
    slupekFronty(n) {
      let b = pg("24,10 32,4 58,4 50,10", "#f6efe6") + pg("50,10 58,4 58,62 50,68", "#e3d3bf") + r(24, 10, 26, 58, "#f6efe6", K3, 1.2);
      const h = (56 - (n - 1) * 2) / n;
      for (let i = 0; i < n; i++) { const y = 11 + i * (h + 2); b += r(25, y, 24, h, FR, K3, 1.1) + c(28, y + 4, 1.6, OR, OR, 1) + c(28, y + h - 4, 1.6, OR, OR, 1); }
      return svg("0 0 80 72", b);
    },
    // narożnikowa (widok z góry): etap 1 – front 1 na korpusie, etap 2 – front 2 na froncie 1 (zawias uzupełniający)
    narozna(e) {
      let b = pg("8,8 70,8 70,70 40,70 40,38 8,38", "#f6efe6", K3, 1.2);
      b += r(8, 38, 32, 4, e === 1 ? OR : FR, K3, 1) + r(40, 40, 4, 30, e === 2 ? OR : FR, K3, 1);
      b += c(e === 1 ? 10 : 42, e === 1 ? 40 : 42, 3, ORJ, OR, 1.6) + t(24, 52, "1", { fs: 11, fw: 800, c: e === 1 ? OR : SZ }) + t(54, 58, "2", { fs: 11, fw: 800, c: e === 2 ? OR : SZ });
      return svg("0 0 80 78", b);
    },
    // prowadnik krzyżowy (otwory jeden nad drugim) i prosty (otwory obok siebie na osi)
    prowadnikTyp(typ) {
      let b = r(6, 8, 70, 56, "#f6efe6", K3, 1) + l(6, 8, 6, 64, K3, 2.4) + l(6, 36, 76, 36, SZ, 0.8, "3 2");
      if (typ === "prosty") b += r(14, 30, 34, 12, ALU, "#8f969e", 1, 2) + c(19, 36, 3, ORJ, OR, 1.6) + c(39, 36, 3, ORJ, OR, 1.6) + t(19, 56, "20", { fs: 9, fw: 800, c: OR }) + t(39, 56, "52", { fs: 9, fw: 800, c: OR });
      else b += pg("20,20 34,20 34,52 20,52", ALU, "#8f969e", 1) + c(27, 24, 3, ORJ, OR, 1.6) + c(27, 48, 3, ORJ, OR, 1.6) + t(48, 28, "37", { fs: 9, fw: 800, c: OR });
      return svg("0 0 82 70", b);
    },

    // ---------- wynik: rysunki z pinami ----------
    // front od wewnątrz, listwa przy krawędzi zawiasów, bolce (czarne) oparte o krawędź, otwory (pomarańczowe)
    wynikFront(w) {
      const PX = Math.min(0.42, 330 / w.H), Wd = Math.round(446 * PX), H = w.H * PX, y0 = 34;
      const lewa = !w.hak, x0 = lewa ? 130 : 400 - 130 - Wd;            // od wewnątrz: zawiasy „po prawej” leżą po lewej
      const kr = lewa ? x0 : x0 + Wd, sg = lewa ? 1 : -1;            // krawędź frontu po stronie zawiasów; sg – w głąb frontu
      const k = PX * 1.15, LW = 55 * k, LL = Math.min(686 * PX, H + 10);                  // listwa v21: 55 mm, 11 mm wystaje poza boczną krawędź frontu
      const G = w.geo || { cup: 22.5, wkrY: 32, wkrX: 22.5, fi: 35, trz: [], dv: 0, bolD: 24 }, dvR = G.dv + 11;      // v82: Ø26 / 79T8500 – listwa przesunięta na trzpieniach
      const lx = (lewa ? kr : kr - LW) - sg * dvR * k, bx = kr + sg * G.bolD * k;
      let b = r(x0, y0, Wd, H, DREWNO, CZ, 1.6, 2) + t(x0 + Wd / 2, y0 + H + 38, `front od wewnątrz · ${fmt(w.H)} mm`, { fs: 11, c: SZ, fw: 500 });
      if (!w.jednym) b += at(r(lx, y0 + H + 5 - LL, LW, LL, "none", "#8f969e", 1.2, 2), `stroke-dasharray="5 3"`);
      b += at(r(lx, y0 - 5, LW, LL, ALU, "#8f969e", 1.2, 2), `fill-opacity=".6"`);
      const os = w.zaw.map(z => z.u).concat((w.srodek || []).map(z => w.H - z)).map(u => u * PX).sort((p, q) => p - q), prz = os.slice(1).map((y, i) => [y - os[i], (y + os[i]) / 2]).filter(g => g[1] < LL - 25).sort((p, q) => q[0] - p[0])[0];      // napis w największej przerwie między zawiasami
      if (prz && prz[0] > 60) b += t(bx + 4, y0 + prz[1], "listwa", { fs: 10, c: "#5b6168", fw: 700, rot: -90 });
      [y0 - 4, y0 + H + 4].forEach((by, i) => {
        b += bolecZn(bx, by);
        b += t(bx - sg * 9, by + (i ? 16 : -6), `bolec ${i ? w.kodD : w.kodG}`, { fs: 12, fw: 800, a: lewa ? "end" : "start" });
      });
      w.zaw.forEach((z, i) => {
        const y = y0 + z.u * PX, x = kr + sg * G.cup * k, dw = G.wkrY - G.cup;
        b += c(x, y, G.fi / 2 * k, ORJ, OR, 2.2) + c(x + sg * dw * k, y - G.wkrX * k, 2, OR, OR) + c(x + sg * dw * k, y + G.wkrX * k, 2, OR, OR);
        b += t(x + sg * 26 * k + sg * 6, y + 5, w.otw || "O1", { fs: 13, fw: 800, c: OR, a: lewa ? "start" : "end" });
      });
      (w.srodek || []).forEach(zd => {                     // środkowe zawiasy – przerywaną linią (bez pinów), wymiar od dołu frontu
        const u = w.H - zd, y = y0 + u * PX, x = kr + sg * G.cup * k, dx = lewa ? x0 + Wd + 22 : x0 - 22;
        b += c(x, y, G.fi / 2 * k, ORJ, OR, 2, "4 3") + l(x, y, dx, y, SZ, 0.8, "3 2");
        b += t(dx + (lewa ? 7 : -7), y + 5, `${fmt(zd)} mm od dołu`, { fs: 12, fw: 700, c: OR, a: lewa ? "start" : "end" });
      });
      G.trz.forEach((tz, i) => {     // v82 / v21: bolce oparte o boczną krawędź frontu
        const y = y0 + tz.u * PX, x = kr + sg * tz.d * k;
        b += c(x, y, 3.2, CZ, CZ, 1) + (!tz.t ? "" : t(x - sg * 8, y + 4, tz.t, { fs: 10, fw: 800, a: lewa ? "end" : "start" }));
      });
      const sz = (w.srodek || []).length ? 50 : 0;      // v21: miejsce na wymiar środkowego zawiasu (był ucięty)
      return svg(`${lewa ? 0 : -sz} 0 ${400 + sz} ${Math.round(H + 78)}`, b, "rysunek");
    },
    // bok szafki od wewnątrz (przód po lewej): listwa kątowa przy przedniej krawędzi, bolec o górę boku,
    // płaskownik z elementem uzupełniającym, otwory płytki O29 i O30 (pomarańczowe)
    // v21: narożnik boku od wewnątrz – listwa przed krawędzią, uchwyt na nastawie, nakładka i dwa zaznaczane otwory
    wynikProwadnik21(p) {
      const k = Math.min(1.1, 200 / (p.os + 42)), x0 = 158, BW = 250, BH = Math.max(150, (p.os + 56) * k), W = 420, y0 = 42, H = y0 + BH + 16;
      const X = v => p.prawa ? W - x0 - v * k : x0 + v * k, Y = u => p.dol ? H - y0 - u * k : y0 + u * k, an = a => !p.prawa || a === "middle" ? a : a === "start" ? "end" : "start";
      const R_ = (v, u, w, h, ...o) => r(Math.min(X(v), X(v + w)), Math.min(Y(u), Y(u + h)), w * k, h * k, ...o);
      let b = R_(0, 0, BW / k, BH / k, DREWNO, "none", 0) + l(X(0), Y(0), X(BW / k), Y(0), CZ, 1.6) + l(X(0), Y(0), X(0), Y(BH / k), CZ, 1.6);
      b += R_(-55, -10, 55, BH / k + 6, ALU, "#8f969e", 1.2, 1.5) + R_(-66, p.os - 26, 54, 52, "#2b2b2b", CZ, 1, 2);
      b += R_(-12, p.os - 12, 260, 24, ALU, "#8f969e", 1.2, 1) + R_(p.N.sv, p.os - 26, (BW - 14) / k - p.N.sv, 52, "#2b2b2b", CZ, 1, 2);
      b += `<polygon points="${X(0)},${Y(p.os)} ${X(-4)},${Y(p.os) - 4 * k} ${X(-8)},${Y(p.os) - 4 * k} ${X(-12)},${Y(p.os)} ${X(-8)},${Y(p.os) + 4 * k} ${X(-4)},${Y(p.os) + 4 * k}" fill="${OR}"/>`;
      if (p.bolec) b += R_(0, -6, 10, 6, CZ, CZ, 1) + t(X(14), p.dol ? Y(0) + 17 : Y(0) - 7, `bolec w ${p.gn}`, { fs: 13, fw: 800, a: an("start") });
      b += t(X(-66) + (p.prawa ? 8 : -8), Y(p.os) - 12, "uchwyt", { fs: 14, fw: 700, c: OR, a: an("end") }) + t(X(-66) + (p.prawa ? 8 : -8), Y(p.os) + 10, String(p.x), { fs: 21, fw: 800, c: OR, a: an("end") });
      const yN = Math.max(Y(p.os - 26), Y(p.os + 26)), yA = Math.min(Y(p.os - 26), Y(p.os + 26));
      b += t(X(p.N.sv + 90), p.dol ? yA - 10 : yN + 20, `nakładka na ${p.N.sv}`, { fs: 15, fw: 800, c: OR, a: "middle" });
      p.N.h.forEach(([h, rz]) => { const y = Y(p.os) + (p.prawa ? rz : -rz) * k, x = X(p.N.sv + h); b += c(x, y, 5, ORJ, OR, 2.4);
        b += rz ? t(x + (p.prawa ? -12 : 12), y + 5, `${h} / ${rz < 0 ? "−" : "+"}16`, { fs: 12.5, fw: 800, c: "#fff", a: an("start") }) : t(x, y - 10, String(h), { fs: 12.5, fw: 800, c: "#fff", a: "middle" }); });
      return svg(`0 0 ${W} ${H}`, b, "rysunek");
    },
    wynikProwadnik(p) {
      // p.lewa – lustro: przód po prawej, u góry koniec P listwy (v117: prawy bok, drzwi prawe); p.dol – płytka dolna: przyrząd obrócony, bolec o spód boku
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
      // 1. listwa kątowa: otwór pomiarowy płaskownika na podziałce listwy kątowej; 2. płaskownik: element uzupełniający na wartość (10 mm / 30 mm); 3. otwory O29 / O30 – tylko oznaczenie
      b += L_(x0 - 12, U(rb), x0 - 30, U(rb), OR, 1.6) + `<polygon points="${fx(x0 - 9)},${fy(U(rb))} ${fx(x0 - 16)},${fy(U(rb) - 4)} ${fx(x0 - 16)},${fy(U(rb) + 4)}" fill="${OR}"/>`;
      const ka = p.dol ? [U(rb) + 13, U(rb) - 8] : [U(rb) - 4, U(rb) + 17];   // przy obróconym – podpis nadal nad liczbą
      b += T_(x0 - 32, ka[0], "listwa kątowa", { fs: 14, fw: 700, c: OR, a: "end", dy: 8 }) + T_(x0 - 32, ka[1], fmt((p.dol ? !p.lewa : p.lewa) ? p.us.odczytP : p.us.odczytL), { fs: 21, fw: 800, c: OR, a: "end", dy: 8 });
      const ypl = U(rb + 17) + 18;
      const pa = p.dol ? [ypl + 27, ypl + 4] : [ypl, ypl + 23];
      b += T_(x0 + 128, pa[0], p.pf.gtv ? "element – kreska O17 na:" : "element uzupełniający:", { fs: 14, fw: 700, c: OR, dy: 12 }) + T_(x0 + 128, pa[1], p.pf.gtv ? "30" : elemV(p.pf), { fs: 21, fw: 800, c: OR, dy: 12 });
      const ys = p.uP.map(U);
      if (p.pf.prosty) ys.forEach((y, i) => { const x = x0 + (p.pf.A + 32 * i) * PX; b += C_(x, y, 5.5, ORJ, OR, 2.6); b += T_(x, y - 9, i ? "O17" : "O15", { fs: 12.5, fw: 800, c: CZ, a: "middle", dy: 9 }); });     // v79: prosty – O15 i O17 czarnego elementu, w jednej linii
      else ys.forEach((y, i) => { b += C_(xo, y, 5.5, ORJ, OR, 2.6); b += T_(xo + 12, y + 4.5, i ? "O29" : "O30", { fs: 12.5, fw: 800, c: i ? CZ : "#fff", a: "start", dy: 9 }); });
      return svg(`${p.lewa ? 0 : -36} 0 436 ${HT + DH}`, b, "rysunek");     // v117: 36 więcej na napis „listwa kątowa”
    },
  };
  // 14.12 (v59): obrazki szafek z modeli 3D Pana Adama (js/szafki-3d.js); bez WebGL – dotychczasowe rysunki
  const S3D = window.SZAFKI_3D;
  if (S3D) S3D.zrodloTypu = () => odp.szafka;
  if (S3D) S3D.zrodloOdmiany = () => ({ odm: odp.odmiana, etap: odp.etap || 1, lewa: odp.strona === "lewe", kilka: odp.frontow === "kilka" });     // v113: obrazki wg odmiany i strony (lustro po lewej)      // v103 (pkt 1): obrazki wg rodzaju szafki (stojąca / wisząca / słupek)
  // v60: obrazki zależne od wybranej odmiany (narożna / równoległy) – odp czytane przy rysowaniu kroku
  const wgO = (k, f) => a => S3D.wgOdmiany(k, a, odp) || f(a);
  if (S3D) [["kat", st => st === 95 ? S3D.katRown(95) : S3D.kat(st)], ["front", S3D.front], ["strona", wgO("strona", S3D.strona)],
    ["uklad", u => u === "inaczej" ? null : wgO("uklad", S3D.uklad)(u)], ["prowadnik", S3D.prowadnik], ["zawias", wgO("zawias", S3D.zawias)], ["szafka", S3D.szafka], ["prowadnikFront", odm => S3D.prowadnikFront(odm || odp.odmiana)], ["wneka", S3D.wneka],
    ["wnekaOdmiana", S3D.wnekaOdmiana], ["slupekFronty", n => S3D.slupekFronty(n, odp.odmiana)],
    ["narozna", e => e === 2 && odp.odmiana === "wneka" ? S3D.rownObok() : S3D.narozna(e)]]
    .forEach(([n, f]) => { const stary = IMG[n]; IMG[n] = (...a) => f(...a) || stary(...a); });

  // v86 (nadzór): wnękowa – na ekranie strony te same obrazki 3D co w klasycznej (przezroczysty front, widoczne zawiasy)
  const stronaImg = st => (odp.odmiana === "wneka" && S3D && S3D.strona(st)) || IMG.strona(st);
  // v93 (nadzór): wnękowa – zawiasy po lewej: obrazek z blendą lustrzanie (blenda po stronie zawiasów)
  const lustroL = img => odp.odmiana === "wneka" && odp.strona === "lewe" && img && !/k3d/.test(img) ? img.replace("<svg ", '<svg style="transform:scaleX(-1)" ') : img;
  // ---------- pomocnicze ----------
  const S = () => window.FRONTY_SILNIK;
  const A = () => window.APLIKACJA;
  function pyt(o) { A().pytanie(Object.assign({ naglowek: NAG }, o)); }
  const ostrz = s => `<div class="ostrz">⚠ ${s}</div>`;
  const info = s => `<div class="ostrz">ℹ ${s}</div>`;
  // ekran wymiaru: kafelki z wartościami (kliknięcie = dalej) + pole do wpisania z ręki
  function mm(o) {
    if (odp[o.klucz] == null && o.domysl != null) odp[o.klucz] = o.domysl;      // wartość domyślna – od razu zaznaczona
    const v = odp[o.klucz], jest = o.lista.some(x => x[0] === v);
    pyt({ tytul: o.tytul, opis: o.opis, wybrany: jest ? v : undefined,
      guziki: o.lista.map(([w, s, tt, im]) => ({ t: tt || `${fmt(w)} mm`, s, img: im || (o.odl ? IMG.odleglosc(w, o.odl) : o.img), v: w, polecany: o.polecany === w ? "podpowiedź" : "", ust: () => { odp[o.klucz] = w; }, wyl: o.max != null && w > o.max, powod: o.blad })),
      pola: { naglowek: "Inna wartość:", etykiety: [o.et], min: o.min, max: o.max, blad: o.blad, wartosci: () => [odp[o.klucz]], zapisz: x => { odp[o.klucz] = x[0]; } },
      dalej: o.dalej });
    if (o.min < 0) { const i = document.querySelector("#p-wpisz input"); if (i) i.inputMode = "text"; }   // klawiatura „decimal” w telefonie nie ma minusa
    if (v != null && !jest) { const i = document.querySelector("#p-wpisz input"); if (i) { i.value = String(v).replace(".", ","); document.getElementById("p-dalej").disabled = false; } }
  }
  const maleLit = s => s.charAt(0).toLowerCase() + s.slice(1);
  const mini = () => odp.kat === "mini";
  // ilość zawiasów według wysokości frontu (tabela Blum, dane/zawiasy.json) i środki puszek liczone od górnej krawędzi
  // środkowe zawiasy (3+): od dolnej krawędzi frontu, z ekranu „Zawiasy – od dołu frontu”
  const srodkowe = () => (odp.zaw && odp.zaw.length > 2 ? odp.zaw.slice(1, -1) : []);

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
    const Hb = odp.bok || 720, dol = r1((odp.od != null ? odp.od : 3) + wD());
    const gora = odp.odG != null ? r1(-(odp.odG + wG())) : r1(dol + odp.H - Hb);      // plan v5: liczymy z wpisanych odległości
    return { Hb, dol, odG: -gora, gora };
  }
  function policzH() { odp.H = r1((odp.bok || 720) - (odp.od != null ? odp.od : 3) - (odp.odG != null ? odp.odG : 4)); }
  const kodOdl = mm => (DF.zawiasy.odleglosci.find(o => o.mm === mm) || {}).kod;
  // ustawienie płytki dla wyliczonej osi: istniejące (100 / 142 / 200), gdy różnica do 1 mm; inaczej podziałka z wyliczonej osi
  // prosty (v73): rząd O15–O28 czarnego elementu ma wypaść na osi – płaskownik 19,5 mm w drugą stronę niż O29
  // 17.12: dokl – inne wieńce albo szczelina niż 18 / 18 / 3 mm: dokładnie wyliczona oś, bez zaokrąglania o 1 mm do gotowego ustawienia
  function ustawPlytki(os, prosty, dokl) {
    if (dokl == null) dokl = wp() && !obok() && !(wG() === 18 && wD() === 18 && szcz() === 3);
    if (prosty) { const u = Object.assign({}, ustawPlytki(r1(os + 19.5), false, dokl)); u.stale = false; u.wyl = os; u.prosty = true; return u; }     // v73: rząd O15–O28 na osi (19,5 od środka O29/O30)
    const n = DF.zawiasy.plytka.ustawienia.find(x => Math.abs(x.os - os) <= (dokl ? 0.01 : 1));
    if (n) return Object.assign({ wyl: os, stale: true }, n);
    const u = { wyl: os, stale: false, os, romb: os + 5.5, odczytL: os + 15.5, odczytP: 670.5 - os };
    return u;
  }
  // wspólne wyliczenia (front i płytka)
  // v21: numer otworu z graweru listwy dla otworu {x, y} silnika (y – od krawędzi frontu, liniał listwy na 44)
  const kodV = h => { const V = window.PRZYMIAR_V21.otwory, id = Object.keys(V).find(k => Math.abs(V[k].x - h.x) < 0.1 && Math.abs(V[k].y + 44 - h.y) < 0.1); return id ? id.slice(2) : ""; };
  function policz() {
    const Z = DF.zawiasy, hak = odp.strona === "lewe" ? 1 : 0, H = odp.H, W = DF.wspolne.frontDrzwi.W, dG = odp.odlG, dD = odp.odlD;
    const kodG = kodOdl(dG) || "U6", kodD = kodOdl(dD) || "U6", kod = kodG;   // front (Zawias) – tylko odległości z otworem bolca w listwie
    const gor = ulozenie(koniecDla(true, hak), kodG, H, true, hak), dol = ulozenie(koniecDla(false, hak), kodD, H, false, hak);
    const cz = { g: koniecDla(true, hak), d: koniecDla(false, hak) };
    // v82: Ø26 – otwory O2 + W3 W4, listwa na trzpieniach U3 U4 (12 mm od krawędzi); 79T8500 – O1 + W1 W2 na trzpieniach U1 U2 (10 mm)
    const KO = kolki(), oP = mini() ? ["O2", "W34"] : ["A", "B"], oN = mini() ? "O2" : "O1", dv = KO ? KO.s : 0;
    const otw = cze => [S().otwor(oP[0], cze)[0]].concat(S().otwor(oP[1], cze)).map((h, i) => ({ x: h.x, y: h.y, kod: kodV(h) }));     // v21: O1 + O7 O8 albo O2 + O9 O10
    if (dv) { gor.kat.dv = dv; dol.kat.dv = dv; }
    const pG = otw(cz.g), pD = otw(cz.d), vOf = y => hak ? W - (y - dv) : y - dv;
    const cupG = { u: uFF(gor.kat, pG[0].x), v: vOf(pG[0].y) }, cupD = { u: uFF(dol.kat, pD[0].x), v: vOf(pD[0].y) };
    const jednym = Math.abs((dol.kat.x0 - gor.kat.x0) * (hak ? -1 : 1) - H) < 0.6;    // oba bolce naraz
    const PY = Z.plytka, sz = szafka(), pf = pfAkt(), us = ustawPlytki(r1(dG - sz.gora), pf.prosty), usD = ustawPlytki(r1(dD + sz.dol), pf.prosty);
    const katB = { czesc: "L", tryb: "plk", bok: 1, hak: 0, x0: 10, u0: 0 };
    const pPrz = ["O29", "O30"].map(kd => ({ kod: kd, kf3: S().otworPrzymiara(kd, us.odczytL, pf.kreska) }));
    const uP = pPrz.map(h => h.kf3[0] - katB.x0).sort((a, b) => a - b);
    const pPrzD = ["O29", "O30"].map(kd => ({ kod: kd, kf3: S().otworPrzymiara(kd, usD.odczytL, pf.kreska) }));
    const uPD = pPrzD.map(h => h.kf3[0] - katB.x0).sort((a, b) => a - b);
    return { Z, hak, H, W, dG, dD, kod, kodG, kodD, gor, dol, cz, pG, pD, vOf, cupG, cupD, jednym, PY, sz, us, usD, pf, katB, pPrz, uP, pPrzD, uPD, KO, oN, dv };
  }
  function scenaBaza(q, kroki, extra) {
    return Object.assign({ silnik: "FRONTY_SILNIK", wyjdz: true, kadr: true, front: { H: q.H, W: q.W, przezr: odp.odmiana === "wneka" ? 1 : 0 }, bok: { H: q.sz.Hb, G: q.PY.bok.G }, plaskownik: true, bolce: [q.gor.bolec, q.dol.bolec].concat(q.trz || []),
      zawiasy: [{ u: q.cupG.u, v: q.cupG.v, hak: q.hak }, { u: q.cupD.u, v: q.cupD.v, hak: q.hak }], kroki,
      film: { url: q.Z.film.url, spr: q.Z.film.spr, opis: "film Blum – w przygotowaniu" } }, extra);
  }

  // ---------- scenariusz: Zawias (otwory we froncie) – 2 listwy kątowe skręcone razem (14.12 rano: Z6, Z9, Z10) ----------
  // Górny i dolny zawias: oba bolce od razu (tyle na górę, tyle na dół), najpierw góra, potem dół. Środkowe zawiasy
  // i odległości bez otworu bolca – kreski ołówkiem na krawędzi frontu, listwa bez bolców, środek O1 na kresce.
  function scenZawias() {
    const q = policz(), { Z, hak, H, W, gor, dol, pG, pD, vOf, cupG, cupD, jednym, KO, oN, dv } = q;
    // v82: Ø26 i 79T8500 – trzpienie Ø5 na obu końcach listwy (U3 U4 / U1 U2), oparte o boczną krawędź frontu
    const trzH = KO ? [q.cz.g, q.cz.d].map(c => S().otwor(mini() ? "U34" : "U12", c)).reduce((a, b) => a.concat(b), []) : [];
    q.trz = trzH.map(h => ({ x: h.x, y: h.y }));
    const tOn = v => [null, null].concat(trzH.map(() => ({ on: v })));
    const fi = mini() ? 26 : 35, gl = [odp.kat === "155" ? 12 : Z.puszka.glebMin, Z.puszka.glebMax];     // v82: 155° – od 12 do 13 mm
    const wkr = (kat, p) => p.slice(1).map(h => ({ u: uFF(kat, h.x), v: vOf(h.y) }));
    const kG = kodOdl(odp.odlG), kD = kodOdl(odp.odlD);
    const zl = (odp.zaw && odp.zaw.length > 2 ? odp.zaw : [odp.odlD, r1(H - odp.odlG)]).slice();        // od dołu frontu
    const kreski = zl.map((z, i) => ({ z, u: r1(H - z), bolec: (i === zl.length - 1 && kG) || (i === 0 && kD) ? true : false })).filter(x => !x.bolec);
    const wn = odp.odmiana === "wneka", kroki = [], K = o => kroki.push(o), cel = wn ? { u: H / 2, v: vOf(30), odl: Math.max(1700, H * 2.3) } : { u: H / 2, v: W / 2 - 110, odl: Math.max(1900, H * 2.5) };     // v90: wnękowa – kamera na przymiarze
    // v95 (nadzór): listwa odłożona obok frontu – kamera na listwie, etykiety bolców i trzpieni w kadrze przy 375 px
    // v97 (Pan Adam): przy wkładaniu bolca / trzpienia – zbliżenie na otwór listwy, potem widok ogólny
    const zbl = h => ({ kf: [h.x, h.y], odl: 240 });
    const zblT = i => ({ kf: [(q.trz[i].x + q.trz[i + 1].x) / 2, q.trz[i].y], odl: 230 });     // v120 (B9, B14): trzpienie – zbliżenie na jeden, potem na drugi koniec listwy
    const celO = KO ? { u: H / 2, v: vOf(22) + (hak ? 140 : -140), odl: cel.odl } : cel;
    if (odp.odmiana === "narozna" && odp.etap === 2) K({ tekst: "Etap 2, część 3 – puszki w drugim froncie. Prowadniki na pierwszym froncie są już zaznaczone. Drugi front (front łamany) położyć płasko, stroną wewnętrzną do góry. Otwory pod puszki zaznaczyć przy krawędzi, którą drugi front łączy się z pierwszym.",
      stan: { kat: Object.assign({ czesc: "listwa", on: 0, obok: 1 }, gor.kat) }, widok: cel });
    // v21: krawędź frontu trzymają bolce POM: zwykły zawias – UB1 na 1L i 1P (gdy któryś wypada poza front – także UB2), Ø26 – U3 U4, 79T8500 – U1 U2.
    // Bolec wystaje 8 mm pod listwę, dlatego bolec U6 / U7 / U8 z drugiego końca listwy uderzyłby w lico frontu – jest przekładany, nie wkładany naraz.
    const katK = x => Object.assign({}, gor.kat, { czesc: "listwa", on: 1, obok: 0, u0: r1(gor.kat.u0 + (x.u - cupG.u)) });
    const naKraw = k => ["L", "P"].filter(c => { const u = uFF(k, S().otwor("UB1", c)[0].x); return u >= 5 && u <= H - 5; }).length;
    const ub2 = !KO && [].concat(kG ? gor.kat : [], kD ? dol.kat : [], kreski.map(katK)).some(k => naKraw(k) < 2);
    const UBN = KO ? [] : ub2 ? ["UB1", "UB2"] : ["UB1"], boczne = KO ? KO.U : UBN.join(" i "), ubId = [].concat(...UBN.map(k => ["L:" + k, "P:" + k]));
    const ubOn = v => ubId.reduce((a, k) => { a[k] = v; return a; }, {}), WK = KO ? KO.W : "O7 i O8", cG = "1" + q.cz.g, cD = "1" + q.cz.d;
    const punkty = `${oN} (środek puszki) oraz ${WK} (wkręty)`;
    K({ tekst: "Listwy 1L i 1P połączyć w jedną listwę główną. Uchwyty z płaskownikami zsunąć z listwy, aby mogła leżeć płasko na froncie.", stan: { kat: Object.assign({ czesc: "listwa", on: 0, obok: 1 }, gor.kat) }, podswietl: ["listwa"], widok: celO });
    if (KO) K({ tekst: `Bolce POM włożyć w otwory ${KO.U} na obu listwach. Po oparciu o boczną krawędź frontu ustalają położenie listwy tak, aby oś puszki wypadała ${fmt(KO.os)} mm od ${mini() ? "krawędzi. Puszkę Ø26 mm zaznaczyć przez otwór O2" : "bocznej krawędzi frontu"}.`,
      stan: { bolce: tOn(1) }, otwory: q.trz.map(t => ({ x: t.x, y: t.y, kod: kodV(t), duzy: true })), podswietl: q.trz.map((_, i) => "bolec" + (i + 2)), widok: zblT(2), zblizenie: zblT(0) });
    else { const o = ubId.map(id => Object.assign({ kod: id.slice(2), duzy: true }, (h => ({ x: h.x, y: h.y }))(S().otwor(id.slice(2), id[0])[0])));
      K({ tekst: `Bolce POM włożyć w otwory ${boczne} na obu listwach. Będą opierać się o boczną krawędź frontu.${ub2 ? " Pracuje zawsze para bolców na listwie, na której zaznaczany jest zawias." : ""}`, stan: { ub: ubOn(1) }, otwory: o, podswietl: ubId.map(id => "ub:" + id), widok: { kf: [S().JOIN / 2, 12], odl: ub2 ? 620 : 480 } }); }
    const katyMarks = [], tG = `górny zawias ${fmt(odp.odlG)} mm od krawędzi frontu`, tD = `dolny zawias ${fmt(odp.odlD)} mm od krawędzi frontu`;
    if (jednym) {
      K({ tekst: kG === kD ? `Bolce POM włożyć w otwory ${kG} na obu listwach – górny i dolny zawias ${fmt(odp.odlG)} mm od krawędzi frontu.` : `Bolce POM włożyć w otwór ${kG} na listwie ${cG} (${tG}) i w otwór ${kD} na listwie ${cD} (${tD}).`,
        stan: { bolce: [{ on: 1 }, { on: 1 }] }, otwory: [[gor.bolec, kG], [dol.bolec, kD]].map(([b, kod]) => ({ x: b.x, y: b.y, kod, duzy: true })), podswietl: ["bolec0", "bolec1"], widok: KO ? zbl(dol.bolec) : celO, zblizenie: zbl(gor.bolec) });
      K({ tekst: `Listwę położyć na froncie. Bolce w ${boczne} oprzeć o boczną krawędź, a bolce w ${kG === kD ? kG : `${kG} i ${kD}`} – o górną i dolną krawędź frontu.`, stan: { kat: { on: 1, obok: 0 } }, podswietl: ["listwa"], widok: cel });
      [[pG, cupG, cG, "górnego"], [pD, cupD, cD, "dolnego"]].forEach(([p, cp, c, t]) => K({ tekst: `Punktakiem zaznaczyć na listwie ${c} otwory ${t} zawiasu: ${punkty}.${t === "dolnego" ? " Listwy nie przesuwać." : ""}`, punktuj: p, widok: { u: cp.u, v: cp.v, odl: 420 } }));
      katyMarks.push([gor.kat, pG], [dol.kat, pD]);
    } else {
      if (kG) {
        K({ tekst: `Bolec POM włożyć w otwór ${kG} na listwie ${cG} – ${tG}.`, stan: { bolce: [{ on: 1 }, { on: 0 }] }, otwory: [{ x: gor.bolec.x, y: gor.bolec.y, kod: kG, duzy: true }], podswietl: ["bolec0"], widok: celO, zblizenie: zbl(gor.bolec) });
        K({ tekst: `Listwę położyć na froncie. Bolce w ${boczne} oprzeć o boczną krawędź frontu, a bolec w ${kG} – o górną.`, stan: { kat: Object.assign({ on: 1, obok: 0 }, gor.kat) }, podswietl: ["listwa"],
          widok: KO || wn ? { u: 230, v: vOf(22), odl: 1550 } : { u: 270, v: W / 2, odl: 1350 }, napisy: [{ t: "bolec o górną krawędź", u: 0, v: vOf(gor.bolec.y), w: 12, nad: 1 }] });
        K({ tekst: `Punktakiem zaznaczyć na listwie ${cG} otwory górnego zawiasu: ${punkty}.`, punktuj: pG, widok: { u: cupG.u, v: cupG.v, odl: 420 } });
        katyMarks.push([gor.kat, pG]);
      }
      if (kD) {
        K({ tekst: `${kG ? `Listwę zdjąć z frontu. Bolec przełożyć z otworu ${kG} na listwie ${cG} do otworu ${kD} na listwie ${cD}` : `Bolec POM włożyć w otwór ${kD} na listwie ${cD}`} – ${tD}.${kG ? ` Bolce w ${boczne} zostają.` : ""}`,
          stan: { kat: Object.assign({}, gor.kat, { on: 0, obok: 1 }), bolce: [{ on: 0 }, { on: 1 }] }, otwory: [{ x: dol.bolec.x, y: dol.bolec.y, kod: kD, duzy: true }], podswietl: ["bolec1"], widok: celO, zblizenie: zbl(dol.bolec) });
        K({ tekst: `Listwę położyć ${kG ? "przy tej samej" : "przy"} bocznej krawędzi frontu${kG ? ", bliżej dołu" : ""}. Bolce w ${boczne} trzymać przy krawędzi, a bolec w ${kD} oprzeć o dolną krawędź frontu.`, stan: { kat: Object.assign({ on: 1, obok: 0 }, dol.kat) }, podswietl: ["listwa"],
          widok: KO || wn ? { u: H - 250, v: vOf(22), odl: 1500 } : { u: H - 190, v: W / 2 + (hak ? 60 : -60), odl: 1350 }, napisy: [{ t: "bolec o dolną krawędź", u: H, v: vOf(dol.bolec.y), w: 12, nad: -1, bok: hak ? -1 : 1 }] });
        K({ tekst: `Punktakiem zaznaczyć na listwie ${cD} otwory dolnego zawiasu: ${punkty}.`, punktuj: pD, widok: { u: cupD.u, v: cupD.v, odl: 420 } });
        katyMarks.push([dol.kat, pD]);
      }
    }
    const vK = d => hak ? W - d : d;      // v21: kreska liczona od samej krawędzi frontu (vOf przy Ø26 i 79T8500 ma przesunięcie listwy)
    const DLK = 80, bokK = hak ? 0.7 : -0.7;     // v120 (B10): kreska dłuższa niż szerokość listwy (widać ją obok), także na brzegu frontu; kamera od strony tego brzegu
    if (kreski.length) {
      const zost = jednym ? (kG === kD ? [kG] : [kG, kD]) : [kD || kG].filter(Boolean);
      if (zost.length) K({ tekst: `Listwę zdjąć. ${jednym ? "Bolce" : "Bolec"} z ${zost.join(" i ")} wyjąć, a bolce w ${boczne} zostawić.`, stan: { kat: { on: 0, obok: 1 }, bolce: [{ on: 0 }, { on: 0 }] }, podswietl: ["listwa"], widok: celO });
      K({ tekst: `Na bocznej krawędzi frontu zaznaczyć ołówkiem ${kreski.length > 1 ? "kreski" : "kreskę"} ${listaMm(kreski.map(x => x.z))} od dolnej krawędzi frontu – ${kreski.length > 1 ? "do środków puszek zawiasów" : "do środka puszki środkowego zawiasu"}.`,
        stan: { kat: { czesc: "brak", on: 0, obok: 1 }, bolce: [{ on: 0 }, { on: 0 }] }, linie: kreski.map(x => ({ u: x.u, v0: vK(0), v1: vK(DLK), brzeg: hak ? 1 : 0 })),
        napisy: kreski.map(x => ({ t: `${fmt(x.z)} mm od dołu`, u: x.u, v: vK(DLK), bok: hak ? -1 : 1 })), widok: { u: (kreski[0].u + kreski[kreski.length - 1].u) / 2, v: vOf(35), odl: 300 + 2.1 * Math.abs(kreski[0].u - kreski[kreski.length - 1].u), bok: bokK, gora: 1.2 } });
      kreski.forEach((x, i) => {
        const kat = katK(x);
        K({ tekst: `Listwę ${i ? "przesunąć wzdłuż bocznej krawędzi frontu" : "położyć na froncie"}. Bolce w ${boczne} ${i ? "trzymać przy krawędzi" : "oprzeć o boczną krawędź"}, a środek otworu ${oN} na listwie ${cG} naprowadzić na kreskę ${fmt(x.z)} mm.`,
          stan: { kat }, podswietl: ["listwa"], otwory: [{ x: pG[0].x, y: pG[0].y, kod: oN }], napisy: [{ t: `kreska ${fmt(x.z)} mm`, u: x.u, v: vK(DLK), bok: hak ? -1 : 1 }], widok: { u: x.u, v: vOf(40), odl: 300 } });
        K({ tekst: `Punktakiem zaznaczyć na listwie ${cG} otwory ${punkty}.`, punktuj: pG, omijaj: [50, 60, 70, 80].map(d => ({ u: x.u, v: vK(d) })), widok: { u: x.u, v: cupG.v, odl: 420 } });
        katyMarks.push([kat, pG]);
      });
    }
    if (wn) kroki[0].stan = Object.assign({ korpus: { on: 0 } }, kroki[0].stan);     // v120 (B16): blenda obok frontu dopiero po zdjęciu listwy – przy przyłożeniu i punktowaniu front leży osobno
    // v77: każda puszka w swoim otworze – wzór otworów tego przyłożenia (dolny zawias: drugi koniec listwy, pD), nie zawsze górny
    const cups = katyMarks.map(([k, p]) => ({ u: uFF(k, p[0].x), v: cupG.v, r: fi / 2 }));
    K({ tekst: "Listwę zdjąć, a wszystkie bolce wyjąć. Miejsca pod wszystkie zawiasy są zaznaczone.", stan: { kat: { on: 0, obok: 1 }, ub: ubOn(0), bolce: [{ on: 0 }, { on: 0 }].concat(trzH.map(() => ({ on: 0 }))) }, widok: cel });
    K({ tekst: `W zaznaczonych środkach wywiercić otwory pod puszki zawiasów frezem Ø${fi} mm, na głębokość od ${fmt(gl[0])} do ${fmt(gl[1])} mm. Nie przewiercać frontu na wylot.${odp.kat === "uzup" ? " Przy tym zawiasie otwór jest otwarty od bocznej krawędzi frontu." : ""}`,
      stan: wn ? { korpus: { on: 1 }, kat: { czesc: "brak" } } : {}, frez: cups, widok: { u: cups[0].u, v: cups[0].v, odl: 560 }, napisy: [{ t: `Ø${fi} · do ${fmt(gl[1])} mm`, u: cups[0].u, v: cups[0].v + (hak ? -24 : 24), bok: hak ? -1 : 1 }] });
    K({ tekst: gtvZaw() ? "Otwory pod wkręty przygotować w zaznaczonych punktach, według instrukcji producenta zawiasów." : `Otwory pod wkręty przygotować w zaznaczonych punktach. Do zawiasów Blum użyć wkrętów ${Z.wkrety.opis.replace("wkręty Blum ", "")} mm. Jeśli potrzebne są otwory pilotujące, wiercić je wiertłem Ø2,5 mm.`,
      wiertlo: [].concat(...katyMarks.map(([k, p]) => wkr(k, p))), widok: { u: cups[0].u, v: cups[0].v, odl: 420 } });
    K({ tekst: "Puszkę zawiasu włożyć do otworu. Ramię zawiasu ustawić prostopadle do bocznej krawędzi frontu i przykręcić zawias.", stan: { zawiasy: cups.map((_, i) => i) }, widok: cel });
    // v82: rysunek wyniku – puszka, wkręty i trzpienie z modelu listwy (odległość od krawędzi frontu: y − dv)
    const katT = [gor.kat, dol.kat], uT = trzH.map((h, i) => uFF(katT[i < trzH.length / 2 ? 0 : 1], h.x));
    const geo = { cup: pG[0].y - dv, wkrY: pG[1].y - dv, wkrX: Math.abs(pG[1].x - pG[0].x), fi, dv, bolD: gor.bolec.y - dv, boczne, WK,
      trz: KO ? trzH.map((h, i) => ({ u: uT[i], d: h.y - dv, t: i % 2 ? "" : KO.U.replace(" i ", "/") }))
        : [].concat(...[[gor.kat, q.cz.g], [dol.kat, q.cz.d]].map(([k, c]) => UBN.map(n => { const h = S().otwor(n, c)[0]; return { u: uFF(k, h.x), d: h.y, t: n }; }))) };
    const Gb = Math.min(W, 150);     // v106 (pkt 9): wnękowa – blenda lub sąsiedni front obok krawędzi z zawiasami
    return scenaBaza(q, kroki, { bok: null, plyty: wn ? [{ x0: hak ? W + 3 : -3 - Gb, z0: r1(-(odp.odG || 0)), W: Gb, H: odp.bok || H }] : null, zawiasy: cups.map(c => ({ u: c.u, v: c.v, hak, r: c.r })), wynik: { hak, H, zaw: [cupG, cupD], kodG: kG || "U6", kodD: kD || "U6", jednym, cz: q.cz, srodek: srodkowe(), otw: oN, geo },
      koniec: "Otwory pod puszki i wkręty są gotowe. Zamontować zawiasy zgodnie z instrukcją producenta." });
  }

  // v120 (B7): szafka w animacji jak wybrana – ten sam model Pana Adama co na obrazkach (słupki bez zmian: zwykły korpus)
  const modelAnim = () => odp.szafka === "slupek" ? undefined : odp.odmiana === "narozna" ? (odp.szafka === "gorna" ? "szafka wisząca narożna korpus" : "szafka narożnikowa") : odp.szafka === "gorna" ? "szafka wisząca pojedyńcza korpus" : undefined;

  // ---------- scenariusz: Prowadnik w skręconym korpusie (14.12 rano: Z7, Z8, Z9, Z10, Z11) ----------
  // Szafka skręcona leży na boku z zawiasami. 2 listwy kątowe skręcone razem; przyrząd 1 od góry, przyrząd 2 obrócony – od spodu.
  // GTV 20/32 (v117, Pan Adam – wariant A): śruby elementu o jeden otwór dalej, kreska otworu O17 na 30 – O29 i O30 od razu 20 mm od krawędzi, bez linii i mierzenia.
  // Środkowe prowadniki (3+ zawiasy): sam przymiar z kołkami U17 U18 na kreskach ołówkiem.
  // ---------- v21: przyrząd przy boku szafki (część 2, 25.12) ----------
  // Listwa leży PRZED przednią krawędzią boku i dotyka jej krawędzią z podziałką; bolce z łbem wyjęte, bolec bez łba w gnieździe na końcu
  // (U12 na 1L, U14 na 1P; krawędź bolca 10 mm od końca). Odczyt romba od końca 1L = oś + 10, od końca 1P = 676 − oś.
  // Dwa skrajne uchwyty ustawia się raz: górny i dolny zawias. Bok od 666 mm: dwa przyłożenia (bolec przechodzi na drugi koniec listwy);
  // niższy: jedno, bo drugi uchwyt wszedłby w wieniec albo wypadł poza bok. Najmniejszy odstęp uchwytów 52, zasięg na listwie 26…660.
  const PELNA = 666, ODST = 52, naLi = x => x >= 26 && x <= 660;
  const os21 = u => Math.round(u.prosty ? u.wyl : u.os);      // oś w pełnych mm – to samo w 3D i w tekście
  function przyrzad21(us, usD, Hb) {
    const lewa = odp.strona === "lewe", g = os21(us), d = os21(usD), jednym = Hb < PELNA && Hb - g - d >= ODST;
    const xG = lewa ? g + 10 : 676 - g, xD = jednym ? (lewa ? 10 + Hb - d : 676 - Hb + d) : lewa ? 676 - d : d + 10;
    const gOk = naLi(xG) && g <= Hb, dOk = naLi(xD) && d <= Hb && (!gOk || (Hb >= PELNA ? Math.abs(xG - xD) >= ODST : jednym));
    const s3 = Math.round((xG + xD) / 2);
    return { lewa, g, d, xG, xD, jednym: jednym && gOk && dOk, gOk, dOk, s3: gOk && dOk && Math.abs(xG - xD) >= 2 * ODST ? s3 : null, E1: lewa ? "L" : "P", E2: lewa ? "P" : "L" };
  }
  const gn = E => E === "L" ? "U12" : "U14", liX = x => x < 325 ? "1L" : "1P";
  // otwory i nastawa nakładki; sam przymiar bez listwy: romb musi być odsłonięty (nakładka od 12 mm), dlatego przy 0 kolumna 5 zamiast 37
  function otw21(pf, sam) {
    const sv = Math.round(pf.prosty || pf.gtv ? pf.A - 5 : pf.M - 37);
    if (pf.prosty) return { sv, h: [[5, 0], [37, 0]], t: "w rzędzie 0: 5 i 37", k: "" };
    const kol = pf.gtv ? 5 : 37, zm = sam && sv < 12 && kol === 37, h = zm ? 5 : kol;
    return { sv: zm ? sv + 32 : sv, zm, h: [[h, -16], [h, 16]], t: `w kolumnie ${h}, w rzędach −16 i +16`, k: h };
  }
  const kodN = ([h, r]) => r ? `${h} / ${r < 0 ? "−" : "+"}16` : `${h} / 0`;
  const opisN = pf => odp.odmiana === "wneka" ? (pf.gtv ? "prowadnik GTV" : pf.prosty ? "prowadnik prosty" : "prowadnik krzyżowy") : (pf.prosty ? "prowadnik prosty, " : "") + maleLit(pf.t);

  // ---------- scenariusz: Prowadnik (otwory w boku szafki, blendzie albo pierwszym froncie) ----------
  function scenProwadnik() {
    const q = policz(), { us, usD, pf, sz } = q, BX = S().BOKX, JOIN = S().JOIN, vB = v => -BX + v, Hb = sz.Hb;
    const Q = przyrzad21(us, usD, Hb), { lewa, gOk, dOk, E1, E2 } = Q, obaOk = gOk && dOk, odw = !lewa, bokN = lewa ? "lewy bok" : "prawy bok";
    const N = otw21(pf), NS = otw21(pf, true), A = pf.A;
    const kroki = [], K = o => kroki.push(o), cel = { u: Hb / 2, v: vB(250), odl: Math.max(2300, Hb * 2.6), gora: 1.8, przod: 0.35, bok: -0.25 };
    const katB = { czesc: "listwa", tryb: "plk", bok: 1, hak: 0, x0: 10, u0: 0 }, lez = Object.assign({ on: 0, obok: 1 }, katB);
    // v99 (Pan Adam): narożna etap 2 – pierwszy front leży płasko jak przy wierceniu puszek, z wywierconymi puszkami z etapu 1
    const narPl = odp.odmiana === "narozna" && odp.etap === 2, Gpl = q.W;
    const puszki = narPl ? (() => { const n1 = odp.nar1 || {}, H1 = Hb, zl = n1.zaw && n1.zaw.length > 2 ? n1.zaw : !odp.nar1 && odp.zaw && odp.zaw.length > 2 ? odp.zaw : [odp.odlD, r1(H1 - odp.odlG)];
      return zl.map(z => ({ u: odw ? z : r1(H1 - z), v: vB(Gpl - 22.5) })); })() : [];
    const nZ = puszki.length;
    if (narPl) K({ tekst: `Etap 2 składa się z trzech części: 1) pierwszy front, 2) prowadniki zawiasu uzupełniającego na pierwszym froncie, 3) puszki w drugim froncie. Pierwszy front położyć płasko, stroną wewnętrzną do góry – tak jak przy wierceniu puszek. ${nZ < 5 ? "Są" : "Jest"} już w nim ${nZ} otwor${nZ < 5 ? "y" : "ów"} pod puszki z etapu 1, w układzie pokazanym w wyniku. Otwory pod prowadniki zaznaczyć przy drugiej krawędzi, którą pierwszy front łączy się z drugim.`,
      stan: { kat: { czesc: "listwa", on: 0, obok: 1 } }, widok: { u: Hb / 2, v: vB(Gpl / 2), odl: Math.max(1500, Hb * 2.2) } });
    // uchwyty w silniku: plk – bliżej końca 1L (s = odczyt), plk2 – bliżej końca 1P (s = 686 − odczyt); prawy bok = scena odwrócona
    const zest = (x, gora) => { const dr = gora === odw; return { x, dr, gora, plk: dr ? "plk2" : "plk", prz: dr ? "prz2" : "prz", nak: dr ? "nak2" : "nak", o: dr ? "odczyt2" : "odczyt", s: dr ? JOIN - x : x }; };
    const G = gOk ? zest(Q.xG, true) : null, D = dOk ? zest(Q.xD, false) : null, praca = [G, D].filter(Boolean);
    const u0D = r1(Hb + 2 * katB.x0 - JOIN), daleki = E => E === "P", u0 = E => daleki(E) ? u0D : 0;       // koniec listwy z bolcem: bliższy początku sceny (1L) albo dalszy (1P)
    const naListwie = (x, odl) => ({ kf: [x, 30], odl: odl || 520 }), ogolL = Object.assign(naListwie(JOIN / 2, 650), { kier: [-1.0, 0.9, -1.3], cala: [0, JOIN, 275] });
    const zBolca = E => ({ kf: [daleki(E) ? JOIN - 12 : 12, 0], odl: 190, kier: [0.75, 1.0, daleki(E) ? 0.5 : -0.5] });      // od strony krawędzi z podziałką
    const bolecSt = E => ({ bolecPlk: { on: E === "L" ? 1 : 0 }, bolec2: { on: E === "P" ? 1 : 0 } }), bezBolca = { bolecPlk: { on: 0 }, bolec2: { on: 0 } }, bolecId = E => E === "L" ? "bolecPlk" : "bolec2";
    const narSz = !narPl && /narożn/.test(modelAnim() || ""), ogolP = narSz ? Object.assign({}, ogolL, { kf: [JOIN / 2 - 45, 30], odl: 930 }) : ogolL;      // v124 (B20)
    const zaw = z => z.gora ? "górnego" : "dolnego";
    if (praca.length) {
      // na początku nakładki stoją gdzie indziej, żeby było widać ruch na nastawę
      const wst = N.sv < 30 ? N.sv + 40 : N.sv - 30, st0 = { korpus: { on: 0 }, kat: lez, plk: { on: 0, s: -70 }, plk2: { on: 0, s: -70 }, plk3: { on: 0, s: JOIN + 190 }, prz: { on: 1, setv: wst }, prz2: { on: 1, setv: wst } };
      K({ tekst: `${narPl ? "Do pracy potrzebna jest listwa główna. " : ""}Listwy 1L i 1P połączyć w jedną listwę główną. Wszystkie bolce z łbem wyjąć.`, stan: st0, podswietl: ["listwa"], widok: Object.assign({}, ogolL, { cala: [0, JOIN, 0] }) });
      const krok3 = Q.s3 != null, bliz = z => clamp21(z.x + (z.x < JOIN / 2 ? 45 : -45), z, praca), wsun = {}; praca.forEach(z => { const x = bliz(z); wsun[z.plk] = { on: 1, s: z.dr ? JOIN - x : x, wsun: 1 }; });
      if (krok3) wsun.plk3 = { on: 1, s: Q.s3, setv: N.sv, wsun: 1 };
      K({ tekst: krok3 ? "Uchwyty z płaskownikami, zsunięte przy puszkach, wsunąć z powrotem na listwę – wszystkie trzy. Pracują dwa skrajne. Środkowy stoi między nimi i nie przeszkadza."
        : praca.length === 2 ? "Uchwyty z płaskownikami, zsunięte przy puszkach, wsunąć z powrotem na listwę. Tym razem tylko dwa, bo przy tej wysokości trzeci się między nimi nie mieści."
        : "Uchwyty z płaskownikami zostały zsunięte przy puszkach. Na listwę wsunąć z powrotem tylko jeden.",
        stan: wsun, podswietl: praca.map(z => z.plk).concat(krok3 ? ["plk3"] : []), widok: ogolL });
      praca.forEach(z => K({ tekst: `Uchwyt ${zaw(z)} zawiasu przesunąć tak, aby wierzchołek rombu wskazywał ${z.x} na podziałce listwy ${liX(z.x)}. Dokręcić pokrętło z tyłu uchwytu.`,
        stan: { [z.plk]: { on: 1, s: z.s, wsun: 0 }, plk3: { wsun: 0 } }, podswietl: [z.plk], [z.o]: { html: `uchwyt <b>${z.x}</b>` }, widok: naListwie(z.x) }));
      const dwa = praca.length === 2, z1 = praca[0];
      K({ tekst: `${dwa ? "Nakładki na obu skrajnych płaskownikach" : "Nakładkę na płaskowniku"} przesunąć na ${N.sv} na podziałce L1, czyli tej z zerem przy krawędzi listwy (${opisN(pf)}). Dokręcić ${dwa ? "po " : ""}4 pokrętła${dwa ? " na każdej" : ""}.`,
        stan: { prz: { on: 1, setv: N.sv }, prz2: { on: 1, setv: N.sv } }, podswietl: praca.map(z => z.nak), [z1.o]: { html: `nakładka <b>${N.sv}</b>` }, widok: naListwie(z1.x, 420) });
      const bolecK = E => K({ tekst: `Bolec bez łba włożyć w gniazdo ${gn(E)} na końcu listwy 1${E}, w krawędzi z podziałką.`, stan: Object.assign({ korpus: { on: 0 }, kat: Object.assign({}, lez, { u0: u0(E) }) }, bolecSt(E)), podswietl: [bolecId(E)], zblizenie: zBolca(E), widok: ogolL });
      const przylozK = () => {
        K({ tekst: `Od wewnętrznej strony korpusu przyłożyć przyrząd do boku, do którego będą mocowane prowadniki (${bokN}). Listwa 1${E1} jest wtedy u góry, a napisy są na wierzchu. Do ${odw ? "lewego" : "prawego"} boku służy ten sam przyrząd, obrócony o 180° na płasko.${odp.odmiana === "wneka" ? " Front z zawiasami odsunąć, bo listwa leży w jego miejscu." : ""}`,
          stan: { korpus: { on: 1 } }, podswietl: ["bok"], widok: cel }); };
      const wystaje = gora => !narPl && Hb < PELNA ? ` Drugi koniec listwy wystaje ${Math.round(676 - Hb)} mm ${gora ? "poniżej" : "powyżej"} boku. Tyle wolnego miejsca zostawić ${gora ? "pod" : "nad"} szafką.` : "";      // niski bok, jedno przyłożenie (także z jednym uchwytem)
      const oprzyj = (E, st) => { const gora = E === E1, dal = daleki(E), U = x => dal ? Hb - x : x, P = dal ? -0.8 : 0.8;
        K({ tekst: gora ? `Bolec oprzeć o górną krawędź boku (${fmt(Hb)} mm). Krawędź listwy z podziałką docisnąć do przedniej krawędzi boku.${wystaje(true)}` : `Bolec oprzeć o spód boku. Krawędź listwy z podziałką docisnąć do przedniej krawędzi boku.${wystaje(false)}`,
          stan: Object.assign({ kat: { on: 1, obok: 0, u0: u0(E) }, korpus: { on: 1 } }, st), podswietl: ["listwa"], widok: { u: U(200), v: vB(60), odl: narSz ? 740 : 900, przod: P },
          napisy: [{ t: gora ? "bolec o górną krawędź" : "bolec o spód boku", u: U(0), v: vB(3), w: 30, nad: narPl ? (gora ? 1 : -1) : 0 }] }); };
      const punktuj = (z, E, dop) => { const u = z.x - 10 + u0(E), P = daleki(E) ? -0.8 : 0.8;
        K({ tekst: `Punktakiem zaznaczyć na boku oba otwory nakładki ${zaw(z)} zawiasu ${N.t}.${pf.prosty ? ` Są to otwory pod prowadnik prosty, ${fmt(A)} i ${fmt(A + 32)} mm od przedniej krawędzi boku.` : ` Są to otwory ${fmt(pf.gtv ? A : pf.M)} mm od przedniej krawędzi boku.`}${dop || ""}`,
          punktuj: N.h.map(h => ({ plk: z.plk, nak: h, kod: kodN(h) })), widok: { u, v: vB(pf.prosty ? A + 16 : pf.odPrzodu), odl: 320, przod: P }, czas: 700 }); };
      if (Q.jednym) { bolecK(E1); przylozK(); oprzyj(E1); punktuj(G, E1); punktuj(D, E1, " Listwy nie przesuwać."); }
      else if (obaOk) {
        bolecK(E1); przylozK(); oprzyj(E1); punktuj(G, E1);
        K({ tekst: `Listwę zdjąć, a bolec przełożyć z gniazda ${gn(E1)} na końcu listwy 1${E1} do gniazda ${gn(E2)} na końcu listwy 1${E2}. Uchwyty i nakładki zostają bez zmian.`,
          stan: Object.assign({ kat: Object.assign({}, lez, { u0: u0(E2) }) }, bolecSt(E2), narSz ? { korpus: { on: 0 } } : {}), podswietl: [bolecId(E2)], zblizenie: zBolca(E2), widok: ogolP });
        oprzyj(E2); punktuj(D, E2);
      } else { const E = gOk ? E1 : E2; bolecK(E); przylozK(); oprzyj(E); punktuj(praca[0], E); }
    }
    // środkowe zawiasy (i te, do których uchwyt nie mieści się na listwie) – kreska ołówkiem i sam przymiar, bez listwy.
    // Środkowego uchwytu nie da się zsunąć, dopóki skrajny jest na listwie, dlatego schodzi skrajny.
    const marks = (odp.zaw && odp.zaw.length > 2 ? odp.zaw.slice(1, -1) : []).map((z, i) => ({ od: Math.round(z + sz.dol), t: `zawias ${i + 2}` }));
    if (!gOk) marks.push({ od: Math.round(Hb - us.wyl), t: `zawias ${odp.n || 2}` });
    if (!dOk) marks.push({ od: Math.round(usD.wyl), t: "zawias 1" });
    marks.sort((a, b) => b.od - a.od);      // od góry
    const solo = marks.length > 0;
    if (solo) {
      const uG = m => odw ? m.od : r1(Hb - m.od), kz = odw ? -1 : 1, sP = m => uG(m) + 10;
      const naKr = (u, odl) => ({ u, v: vB(20), odl: odl || 300, kier: [-0.75, 1.0, -0.3 * kz] }), wNak = praca.length ? N.sv + 12 : NS.sv + 40;      // 12 – różnica zer podziałek L1 i L2
      const katS = Object.assign({}, katB, { czesc: "brak", on: 1, obok: 0, u0: 0 });
      const zost = marks.length > 1 ? "Pozostałe zawiasy będą zaznaczane" : "Pozostały zawias będzie zaznaczany", sr = obaOk ? (marks.length > 1 ? "Środkowe zawiasy będą zaznaczane" : "Środkowy zawias będzie zaznaczany") : zost;
      const zs = G && !G.dr ? G : D && !D.dr ? D : praca[0];      // schodzi uchwyt przy końcu 1L (w silniku plk – nim pracują kreski)
      if (praca.length) K({ tekst: `Przyrząd zdjąć z boku i wyjąć bolec. Z listwy zsunąć ${praca.length > 1 ? "skrajny uchwyt" : "uchwyt"} z płaskownikiem i nakładką. ${sr} samym tym przymiarem, bez listwy.`,
        stan: Object.assign({ korpus: { on: 0 }, kat: Object.assign({}, lez, { u0: 0 }), [zs.plk]: { on: 1, s: -75, wsun: 0 } }, bezBolca), podswietl: [zs.plk], widok: Object.assign({}, ogolL, { cala: [zs.dr ? 0 : -105, zs.dr ? JOIN + 105 : JOIN, 275] }) });
      K({ tekst: `${praca.length ? "Nakładkę" : "Uchwyt z płaskownikiem i nakładką pracuje tu sam, bez listwy. Nakładkę"} przesunąć na ${NS.sv} na podziałce L2, czyli tej z zerem przy uchwycie. Dokręcić 4 pokrętła.${NS.zm ? " Romb jest wtedy odsłonięty, a otwory w kolumnie 5 wypadają 37 mm od krawędzi." : ""}`,
        stan: Object.assign({ korpus: { on: 0 }, kat: katS, plk: { on: 1, s: sP(marks[0]) }, prz: { on: 1, setv: NS.sv }, plk2: { on: 0 }, prz2: { on: 0 }, plk3: { on: 0 } }, bezBolca), podswietl: ["nak"], odczyt: { html: `nakładka <b>${NS.sv}</b>` }, widok: naKr(uG(marks[0]), 420) });
      marks.forEach((m, i) => { const u = uG(m);
        K({ tekst: `${i ? "Przymiar odsunąć. " : ""}Na wewnętrznej stronie boku, przy przedniej krawędzi, zaznaczyć ołówkiem kreskę ${m.od} mm od spodu boku (${m.t}).`,
          stan: { korpus: { on: 1 }, kat: { on: 0, obok: 1 }, plk: { on: 0 } }, linie: [{ u, v0: vB(0), v1: vB(22), brzeg: 0 }], napisy: [{ t: `kreska ${m.od} mm`, u, v: vB(11), nad: 1 }], podswietl: ["bok"], widok: Object.assign(naKr(u, 300), { kierP: [-0.8, 0.9, 0.7] }) });
        K({ tekst: `Przymiar przyłożyć do boku tak, aby czoło uchwytu opierało się o przednią krawędź. Romb naprowadzić na kreskę ${m.od} mm: jego wierzchołek przy krawędzi ma wypaść na kresce.`, odczyt: { html: `romb na kresce <b>${m.od}</b>` },
          stan: { kat: { on: 1, obok: 0 }, plk: { on: 1, s: u + 10 } }, podswietl: ["uchwyt"], widok: naKr(u, 210) });
        K({ tekst: `Punktakiem zaznaczyć na boku oba otwory nakładki ${NS.t}.`, punktuj: NS.h.map(h => ({ plk: "plk", nak: h, kod: kodN(h) })), widok: { u, v: vB(pf.prosty ? A + 16 : pf.odPrzodu - 8), odl: 370, kier: [-0.9, 1.0, -0.3 * kz] }, czas: 700 });
      });
    }
    K({ tekst: narPl ? "Przyrząd zdjąć. Otwory pod prowadniki zawiasu uzupełniającego na pierwszym froncie są zaznaczone. W części 3 przyłożyć przyrząd do drugiego frontu i wywiercić otwory pod puszki (karta, następnie „Dalej”)." : "Przyrząd zdjąć. Otwory pod prowadniki są zaznaczone.",
      stan: Object.assign({ kat: { czesc: solo ? "brak" : "listwa", on: 0, obok: 1 } }, solo ? { plk: { on: 0 } } : {}, bezBolca), widok: cel });
    return scenaBaza(q, kroki, { v21: 1, bok: nar2S() ? { H: Hb, G: odp.odmiana === "wneka" ? Math.min(q.W, 150) : q.W, plyta: 1 } : { H: Hb, G: odp.szafka === "gorna" ? 300 : q.PY.bok.G, model: modelAnim(), wien: wp() ? [wG(), wD()] : undefined }, stoi: !narPl, bezFrontu: narPl, puszki, plk2: true, plk3: true,
      plyty: odp.odmiana === "wneka" ? [{ x0: r1(-BX - 110 - q.W), z0: r1(odw ? (odp.od || 0) : (odp.odG || 0)), W: q.W, H: odp.H || q.H }] : null,     // v106 (pkt 9): front z zawiasami obok blendy; v21: odsunięty o 110 mm, bo przy krawędzi leży listwa z uchwytem
      odwroc: odw, otworyPrzymiara: true, zawiasy: [],
      wynik: { us, usD, pf, sz, lewa },
      koniec: "Otwory pod prowadniki są gotowe. Przykręcić prowadniki zgodnie z instrukcją producenta." });
  }
  // karty wyniku (v21) – te same liczby i zdania co na filmie
  function przygotuj21(Q, pf) {
    const N = otw21(pf), dwa = Q.gOk && Q.dOk, li = x => `${duza(x)} na podziałce listwy 1${x < 325 ? "L" : "P"}`;
    return ["Listwy 1L i 1P połączyć w jedną listwę główną i wyjąć wszystkie bolce z łbem.",
      Q.s3 != null ? "Wsunąć na listwę trzy uchwyty z płaskownikami. Pracują dwa skrajne." : dwa ? "Wsunąć na listwę dwa uchwyty z płaskownikami. Trzeci się tu nie mieści." : "Wsunąć na listwę jeden uchwyt z płaskownikiem.",
      `Wierzchołek rombu ustawić ${[Q.gOk ? `na ${li(Q.xG)} (górny zawias)` : "", Q.dOk ? `na ${li(Q.xD)} (dolny zawias)` : ""].filter(Boolean).join(" i ")}. Dokręcić pokrętło z tyłu uchwytu.`,
      `Nakładkę przesunąć na ${duza(N.sv)} na podziałce L1, czyli tej z zerem przy krawędzi listwy. Dokręcić 4 pokrętła.`];
  }
  function praca21(Q, gora, elD, Hb, pf) {
    const N = otw21(pf), E = gora ? Q.E1 : Q.E2, kraw = ELEMENT[elD].k, sam = gora || !Q.gOk;
    const opr = gora ? `górną krawędź ${elD} (${fmt(Hb)} mm)` : `spód ${elD}`;
    return (!gora && Q.jednym ? ["Listwy nie przesuwać."] : [`Bolec bez łba ${sam ? "włożyć w gniazdo" : "przełożyć do gniazda"} <b>${gn(E)}</b> na końcu listwy 1${E}.${sam ? "" : " Uchwyty zostają bez zmian."}`,
      `Bolec oprzeć o ${opr}, a krawędź listwy z podziałką docisnąć do ${kraw}.${elD !== "pierwszego frontu" && Hb < PELNA ? ` ${gora ? "Pod" : "Nad"} szafką zostawić ${Math.round(676 - Hb)} mm wolnego miejsca na drugi koniec listwy.` : ""}`])
      .concat([`Punktakiem zaznaczyć oba otwory nakładki <b>${N.t}</b>${pf.prosty ? `, ${fmt(pf.A)} i ${fmt(pf.A + 32)} mm` : `, ${fmt(pf.gtv ? pf.A : pf.M)} mm`} od ${kraw}.`]);
  }
  function kreski21(ws, pf, elD, brak) {
    const N = otw21(pf, true), na = elD === "boku" ? "Na wewnętrznej stronie boku, przy przedniej krawędzi," : ELEMENT[elD].na;
    return `<div class="karta"><h2>Kreski ołówkiem – od dołu ${elD}</h2>${brak ? "Przy tej wysokości uchwyt nie mieści się na listwie we właściwym miejscu, dlatego kreska.<br>" : ""}Odległość od spodu do kreski (oś prowadnika):<ul style="list-style:none;margin:6px 0;padding:0">`
      + ws.map(w => `<li style="padding:4px 0;border-bottom:1px solid #eee"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" style="width:22px;height:22px"> <b style="font-size:1.25em;color:#c0601a">${w.od} mm</b> <small>${w.t.replace(/^./, x => x.toUpperCase())}</small></label></li>`).join("")
      + `</ul>${ol([`${na} zaznaczyć ołówkiem kreskę na każdej z podanych wysokości.`, "Z listwy zsunąć skrajny uchwyt. Dalej pracuje sam przymiar, bez listwy.", `Nakładkę przesunąć na ${duza(N.sv)} na podziałce L2, czyli tej z zerem przy uchwycie. Dokręcić 4 pokrętła.`,
        `Czoło uchwytu oprzeć o krawędź, a wierzchołek rombu naprowadzić na kreskę.`, `Punktakiem zaznaczyć oba otwory nakładki <b>${N.t}</b>.`])}</div>`;
  }
  // położenie uchwytu po wsunięciu (przed nastawą): blisko celu, bez najeżdżania na drugi
  function clamp21(x, z, praca) { const dr = praca.find(p => p !== z); return naLi(x) && (!dr || Math.abs(x - dr.x) >= 2 * ODST + 45 + 60) ? x : z.x; }

  // ---------- pytania (plan zawiasów v5, Pan Adam 14.12) ----------
  // rodzaj szafki → odmiana (zwykła / narożnikowa / wnękowa) → [słupek: ile frontów] → [narożna: etap 1 / 2; wnękowa: producent]
  // → rodzaj zawiasu → front (wpuszczany: grubość) → strona → [wnękowa: gdzie prowadnik] → położenie frontu → wymiary
  // → ile zawiasów → odległości zawiasów → mocowanie → prowadnik krzyżowy / prosty → wynik
  const POL = {     // położenie frontu: pierwsza odległość i druga (wyliczana) – klucz w odp, nazwa pola, znak (wystaje = ujemny margines)
    rowno: [["od", "Odległość frontu od dolnej krawędzi szafki", 1], ["odG", "Odległość frontu od górnej krawędzi szafki", 1]],
    gora: [["od", "Odległość frontu od dolnej krawędzi szafki", 1], ["odG", "O ile front wystaje ponad górną krawędź szafki", -1]],
    dol: [["odG", "Odległość frontu od górnej krawędzi szafki", 1], ["od", "O ile front wystaje poniżej dolnej krawędzi szafki", -1]],
    obok: [["od", "Dolna krawędź względem sąsiedniego frontu", 1], ["odG", "Górna krawędź względem sąsiedniego frontu", 1]],
    // v62 (Pan Adam): bez ekranu „Położenie frontu” – szafka górna: najpierw od góry, druga odległość wyliczona (dodatnio, opisowo)
    odGory: [["odG", "Odległość frontu od górnej krawędzi szafki", 1], ["od", "Odległość frontu od dolnej krawędzi szafki", 1]],
  };
  // podpowiedzi (zawsze do zmiany): górna z frontem wystającym na dole – 3 od góry, 18 na dole; dolna z frontem wystającym u góry – 3 od dołu, np. 38 u góry
  const PODP = { rowno: [[3], [3, 4]], gora: [[3], [38]], dol: [[3], [18]], obok: [[0, 3], [0, 3]], odGory: [[3], [3]] };
  // v62: położenie frontu bez osobnego ekranu – wynika z wysokości frontu i odległości (front wpuszczany – szczeliny)
  const autoPol = () => { if (!obok()) odp.pol = wp() ? "wp" : odp.szafka === "gorna" ? "odGory" : "rowno"; };
  const wp = () => odp.frontTyp === "wpuszczany";
  const obok = () => odp.el === "front";
  // front wpuszczany: między wieńcami; 17.12 – osobno górny, dolny i szczelina (odp.wien – stare linki: oba wieńce)
  const wieniecMm = k => (wp() && !obok() ? (odp[k] != null ? odp[k] : odp.wien != null ? odp.wien : 18) : 0), wG = () => wieniecMm("wienG"), wD = () => wieniecMm("wienD"), wien = () => r1(wG() + wD());
  const szcz = () => (odp.szcz != null ? odp.szcz : 3);
  const fmtU = v => Number.isInteger(r1(v)) ? fmt(v) : String(r1(v)).replace(".", ",").replace("-", "−");      // wieńce i szczeliny: z ułamkiem (1,5 mm); reszta w pełnych mm
  const drugaWyl = () => { const [p1, p2] = POL[odp.pol], v1 = odp[p1[0]]; return r1(((odp.bok || 720) - odp.H - v1 - wien()) * p2[2]); };
  function niezgodne() {          // różnica w mm: bok − (front + odległości z marginesami); 0 – wymiary się zgadzają
    if (odp.od == null || odp.odG == null || !odp.H) return 0;
    return r1((odp.bok || 720) - odp.H - odp.od - odp.odG - wien());
  }
  const tekstNiezgodne = d => `Wymiar się nie zgadza: ${obok() ? "sąsiedni front" : "bok"} ${fmt(odp.bok)} mm ≠ front ${fmt(odp.H)} mm + odległość od dołu ${fmt(odp.od)} mm + odległość od góry ${fmt(odp.odG)} mm${wien() ? ` + wieniec górny ${fmt(wG())} mm + wieniec dolny ${fmt(wD())} mm` : ""} – różnica <b>${fmt(Math.abs(d))} mm</b>.`;
  function ilePodp(H) { const T = DF.zawiasy.liczbaZawiasow.podpowiedz; return (T.find(x => H <= x.doH) || T[T.length - 1]).n; }
  function rozlozH(H, n, a, b) { a = a || 100; b = H - (b || 100); const o = []; for (let i = 0; i < n; i++) o.push(Math.round(a + i * (b - a) / (n - 1))); return o; }     // v79: pełne mm – front i korpus z tej samej wartości
  const rozloz = n => rozlozH(odp.H, n);
  const kilka = () => false;      // karty wspólne z main (v120): słupek nazywa przymiar tak samo jak szafka (górny / dolny)
  const slup = () => odp.szafka === "slupek";      // słupki (16.12): własne ekrany, obliczenia i instrukcje – js/slupki.js
  // v121 (Pan Adam): oś prowadnika = odległość zawiasu na froncie + szczelina (front wpuszczany: + wieniec), od góry i od dołu – bez żadnych dodatków, także Blum do ślepego narożnika
  // prowadnik: odległość pierwszego otworu od przedniej krawędzi (front wpuszczany: + grubość frontu + 1 – GTV / plan v5)
  // krzyżowy: 37/32 (dwa otwory jeden nad drugim); prosty Blum: 20/32 na osi (20 i 52); równoległy GTV: 20/32 krzyżowy
  function pfAkt() {
    const g = wp() && !obok() ? (odp.gr || 18) + 1 : 0, prosty = odp.prow === "prosty", gtv = odp.kat === "rown" && odp.prod === "gtv";
    const A = (prosty || gtv ? 20 : 37) + g, M = gtv ? A : 37 + g;          // M – otwory O29/O30 (37 + g; GTV v117: od razu 20); A – pierwszy otwór prowadnika
    return { t: wp() ? `Front wpuszczany ${fmt(odp.gr || 18)} mm` : "Front nakładany", A, M, prosty, gtv, odPrzodu: prosty ? A : M,
      // v73 (Pan Adam): prosty – otwory O15 (5) i O17 (37) czarnego elementu, rozstaw 32: element na A − 5 → O15 na A, O17 na A + 32; płaskownik tak, że rząd O15–O28 jest na osi
      kreska: prosty ? A - 5 : r1(M - 26.5), elem: gtv ? 30 : prosty ? A - 5 : g ? (odp.gr || 18) + 12 : 10, spr: true };   // v68: kreska – geometria (bez zmian); elem – wartość podawana (nakładany 10, wpuszczany grubość + 1 + 11; GTV v117: kreska otworu O17 na 30, geometria −6,5)
  }

  // v63 (Pan Adam): pierwsza odległość z wyborem kierunku – front powyżej / poniżej dolnej krawędzi szafki
  // (szafka wisząca: ten sam ekran dla górnej krawędzi – front poniżej / wystaje ponad). Bez minusów: wystawanie wpisuje się dodatnio.
  function odl1Kier(k, et) {
    // v66 (Pan Adam): każdy kafelek ma pod sobą własne pole; między opcjami kreska. Kafelek albo wpis wybiera opcję.
    if (odp[k] == null && odp.kier1 !== "wyst") odp[k] = 3;                       // domyślnie front 3 mm w obrysie
    const dol = k === "od", v0 = odp[k];
    let kier = v0 != null ? (v0 < 0 ? "wyst" : "w") : (odp.kier1 || "w");
    const nazwa = dol ? "dolnej" : "górnej", nazwaB = dol ? "dolną" : "górną";
    const T = { w: dol ? "Front powyżej dolnej krawędzi szafki" : "Front poniżej górnej krawędzi szafki", wyst: dol ? "Front poniżej dolnej krawędzi szafki" : "Front powyżej górnej krawędzi szafki" };
    const ET = { w: `Odległość od ${nazwa} krawędzi (mm):`, wyst: `O ile front wystaje poza ${nazwaB} krawędź (mm):` };
    const pola = {}, liczba = x => parseFloat(String(x.value).replace(",", "."));
    const wybierz = (x, podpowiedz) => {
      kier = x; odp.kier1 = x;
      document.querySelectorAll("#p-guziki .duzy").forEach((b, i) => b.classList.toggle("wybrany", ["w", "wyst"][i] === x));
      Object.keys(pola).forEach(y => { pola[y].parentNode.style.opacity = y === x ? "" : "0.45"; });   // pole drugiej opcji przygaszone
      if (podpowiedz && x === "w" && pola.w.value.trim() === "") pola.w.value = "3";
      const err = document.getElementById("z-blad1"); if (err) err.textContent = "";
      document.getElementById("p-dalej").disabled = !(liczba(pola[x]) >= 0);
    };
    pyt({ tytul: `Jak front ma być ustawiony przy ${nazwa} krawędzi szafki?`, opis: `Podać odległość ${nazwa} krawędzi frontu od ${nazwa} krawędzi boku. Wpisać 0 mm, jeśli krawędzie mają się pokrywać. Jeśli front ma wystawać ${dol ? "poniżej boku" : "ponad bok"}, podać wielkość tego wysunięcia.`, wybrany: kier, natychmiast: false,
      guziki: [
        { t: T.w, s: "zwykle 3 mm; 0 mm – krawędzie się pokrywają", img: IMG.odstep(dol ? "dol" : "gora", false), v: "w", ust: () => wybierz("w", true) },
        { t: T.wyst, s: `wpisać, o ile front wystaje poza ${nazwaB} krawędź`, img: IMG.odstep(dol ? "dol" : "gora", true), v: "wyst", ust: () => wybierz("wyst", true) }],
      dalej: () => {
        const x = liczba(pola[kier]), err = document.getElementById("z-blad1");
        if (!(x >= 0 && x <= 300)) { err.textContent = "Dopuszczalny wymiar: od 0 do 300 mm."; return; }
        odp[k] = kier === "w" ? x : -x;
        const [k2, , zn] = POL[odp.pol][1], w = drugaWyl();
        odp[k2] = w * zn;
        A().idzDo(P.odl2);
      } });
    const g = document.getElementById("p-guziki"), przyciski = g.querySelectorAll(".duzy");
    ["w", "wyst"].forEach((x, i) => {
      const box = document.createElement("div"); box.className = "wpisz"; box.style.marginTop = "6px";
      const lb = document.createElement("label"); lb.innerHTML = `<span>${ET[x]}</span>`;
      const inp = document.createElement("input"); inp.type = "text"; inp.inputMode = "decimal";
      inp.value = kier === x && v0 != null ? fmt(Math.abs(v0)) : "";
      inp.oninput = () => wybierz(x, false);
      lb.appendChild(inp); box.appendChild(lb); pola[x] = inp;
      przyciski[i].after(box);
      if (i === 0) { const hr = document.createElement("hr"); hr.style.cssText = "border:0;border-top:2px solid #d9cfc4;margin:18px 0 10px"; box.after(hr); }
    });
    const err = document.createElement("div"); err.className = "blad"; err.id = "z-blad1"; err.style.cssText = "color:#b3261e;font-size:17px"; g.appendChild(err);
    Object.keys(pola).forEach(y => { pola[y].parentNode.style.opacity = y === kier ? "" : "0.45"; });
    const dal = document.getElementById("p-dalej"); dal.hidden = false; dal.disabled = !(liczba(pola[kier]) >= 0);
  }
  // v90: dolna krawędź względem drugiego frontu – powyżej / na równo / poniżej (o ile mm); pole pod kafelkiem
  // v97 (Pan Adam): położenie frontu względem blendy / drugiego frontu względem pierwszego – jedna liczba ±mm (0 = dolne krawędzie
  // na równo, plus – front wyżej, minus – niżej), przyciski „−” i „+” (co 1 mm) i pole; obrazek z przesuniętym frontem na żywo
  // v110 (pkt 6): przybliżenie na krawędź frontu przy elemencie odniesienia – strzałka i wymiar zmieniają się na żywo
  // 17.12: wieńce i szczelina z boku – wieniec górny, szczelina, front, szczelina, wieniec dolny; podpisy takie jak pola na ekranie
  function wienceRys(ET, [g, d, s]) {
    const OR = "#e2761b", gr = v => v && Math.max(6, v * 1.7), sz = s && Math.max(5, Math.min(44, s * 4)), X = 12, FR = 22, Y0 = 8, HF = 112;
    const yF = Y0 + gr(g) + sz, yD = yF + HF, yW = yD + sz, H = Math.max(yW + gr(d) + 10, yW + 40), q = [];
    const r = (x, y, w, h, f, k) => h ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${k}" stroke-width="2"/>` : "";
    const podpis = (y, t, v, kol) => { const w = t.split(" "), l = [""]; w.forEach(z => { if ((l[l.length - 1] + " " + z).trim().length > 20) l.push(z); else l[l.length - 1] = (l[l.length - 1] + " " + z).trim(); });
      if (v != null) l.push(`${fmtU(v)} mm`); q.push({ y, l, kol, v: v != null }); };
    podpis(Y0 + gr(g) / 2, ET[0], g, "#5b4a36"); podpis(yF - sz / 2, ET[2], s, OR); podpis(yF + HF / 2, "Front", null, "#5b4a36"); podpis(yD + sz / 2, ET[2], s, OR); podpis(yW + gr(d) / 2, ET[1], d, "#5b4a36");
    // podpisy w kolumnie po prawej: po kolei, bez nachodzenia; linia prowadzi do elementu
    const W = 17; let y = 0, b = r(X, Y0, 104, gr(g), "#e9e2d8", "#8a7a66") + r(X, yF, FR, HF, "#f6e3c8", OR) + r(X, yW, 104, gr(d), "#e9e2d8", "#8a7a66");
    q.forEach(p => { const h = p.l.length * W; p.t = Math.max(y, p.y - h / 2); y = p.t + h + 7; });
    const dno = Math.max(H, y);
    q.forEach((p, i) => { const x0 = i === 2 ? X + FR : i % 2 ? X + FR + 4 : X + 104, ys = p.t + p.l.length * W / 2;
      if (i % 2) b += `<line x1="${X}" y1="${p.y}" x2="${x0}" y2="${p.y}" stroke="${OR}" stroke-width="2.6"/>`;
      b += `<polyline points="${x0},${p.y} 128,${p.y} 146,${ys}" fill="none" stroke="${p.kol}" stroke-width="1.3" stroke-dasharray="4 3"/>`
        + p.l.map((t, j) => `<text x="150" y="${p.t + 13 + j * W}" font-family="system-ui,Segoe UI,Arial" font-size="${p.v && j === p.l.length - 1 ? 16 : 14.5}" font-weight="${p.v && j === p.l.length - 1 ? 800 : 600}" fill="${p.kol}">${t}</text>`).join(""); });
    return `<svg viewBox="0 0 320 ${Math.ceil(dno + 4)}" style="width:100%;height:auto;display:block" role="img" aria-label="wieńce, szczeliny i front z boku">${b}</svg>`;
  }
  // s.typ: "przes" – front obok elementu (bok, blenda, pierwszy front), dolne krawędzie; "przerwa" – front nad frontem
  function schemat(v, s) {
    const Yb = 100, d = v === 0 ? 0 : Math.sign(v) * Math.min(40, 6 + Math.abs(v) * 2.2), OR = "#e2761b", tx = (x, y, t, st) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" ${st || 'font-size="13" font-weight="700" fill="#5b4a36"'}>${t}</text>`;
    const wier = (x, y, t) => { const w = [], sl = String(t).split(" "); sl.forEach(z => { if (w.length && (w[w.length - 1] + " " + z).length <= 14) w[w.length - 1] += " " + z; else w.push(z); });
      return `<text x="${x}" y="${y - (w.length - 1) * 8}" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="#5b4a36">${w.map((z, i) => `<tspan x="${x}" dy="${i ? 16 : 0}">${z}</tspan>`).join("")}</text>`; };
    const rect = (x, y, w, h, f, k) => `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, h)}" fill="${f}" stroke="${k}" stroke-width="2"/>`;
    const kr = (y, x0, x1) => `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${OR}" stroke-width="1.4" stroke-dasharray="5 4"/>`;
    const strz = (x, ya, yb) => Math.abs(ya - yb) < 1 ? "" : `<line x1="${x}" y1="${ya}" x2="${x}" y2="${yb}" stroke="${OR}" stroke-width="2.4"/>` + [[ya, yb], [yb, ya]].map(([p, q]) => { const k = q > p ? 1 : -1; return `<polygon points="${x},${p} ${x - 6},${p + 10 * k} ${x + 6},${p + 10 * k}" fill="${OR}"/>`; }).join("");
    let b = "";
    if (s.typ === "przerwa") {
      const g = Math.abs(d);
      b += rect(24, Yb, 252, 42, "#f6e3c8", OR) + wier(150, Yb + 26, s.ref);
      b += rect(24, -4, 252, Yb - g + 4, "#f6e3c8", OR) + wier(150, 40, s.co || "front");
      b += kr(Yb, 276, 300) + kr(Yb - g, 276, 300) + strz(292, Yb - g, Yb);
    } else {
      b += rect(20, -4, 118, Yb + 4, "#e9e2d8", "#8a7a66") + wier(79, 40, s.ref);
      b += rect(144, -4, 118, Yb - d + 4, "#f6e3c8", OR) + wier(203, 40, s.co || "front");
      b += kr(Yb, 138, 300) + kr(Yb - d, 262, 300) + strz(288, Yb - d, Yb);
    }
    b += tx(150, 172, `${s.napis || ""}${v > 0 && s.typ === "przes" ? "+" : ""}${fmt(v)} mm`, `font-size="24" font-weight="800" fill="${OR}"`);
    return `<svg viewBox="0 0 300 180" style="width:min(320px,calc(100% - 108px));height:auto;background:#fffaf3;border-radius:12px" aria-hidden="true">${b}</svg>`;
  }
  function przesun(o) {
    let v = odp[o.klucz] != null ? r1(odp[o.klucz]) : (o.domysl || 0);
    const mn = o.min != null ? o.min : -300, sch = Object.assign({ typ: "przes", ref: o.czego || "bok szafki", co: o.co || "front" }, o.schemat || {});
    const licz = t => parseFloat(String(t).trim().replace(/^\+/, "").replace(/[−–]/, "-").replace(",", "."));
    pyt({ tytul: o.tytul, opis: o.opis, guziki: [], natychmiast: false, dalej: () => { odp[o.klucz] = v; o.dalej(); } });
    const g = document.getElementById("p-guziki"), bt = "width:64px;min-height:56px;flex:none;justify-content:center;display:flex;align-items:center";
    g.innerHTML = `<div style="text-align:center;grid-column:1/-1"><div id="pr-obr" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center"></div>
      <div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:8px">
        <button type="button" class="duzy" id="pr-minus" style="${bt}" aria-label="minus 1 mm"><b style="font-size:1.7em">−</b></button>
        <label style="display:flex;align-items:center;gap:6px;font-weight:700"><input id="pr-v" type="text" inputmode="text" style="width:86px;font-size:1.3em;text-align:center"> mm</label>
        <button type="button" class="duzy" id="pr-plus" style="${bt}" aria-label="plus 1 mm"><b style="font-size:1.7em">+</b></button></div>
      <p id="pr-tx" class="opis" style="margin-top:8px;font-weight:600"></p></div>`;
    const inp = document.getElementById("pr-v"), dal = document.getElementById("p-dalej");
    const obraz = () => { const dy = v === 0 ? 0 : Math.sign(v) * Math.min(150, 25 + Math.abs(v) * 2.5), im = o.obraz(Math.round(dy));
      document.getElementById("pr-obr").innerHTML = schemat(v, sch) + (im ? im.replace(/<svg /, '<svg style="width:100px;height:86px" ') : ""); };
    const odsw = wpis => {
      if (wpis !== false) inp.value = (v > 0 && mn < 0 ? "+" : "") + fmt(v);
      document.getElementById("pr-tx").textContent = o.tekst ? o.tekst(v) : v === 0 ? `0 mm – dolne krawędzie na równi` : `${o.co} ${fmt(Math.abs(v))} mm ${v > 0 ? "wyżej" : "niżej"} niż ${o.czego} (dolne krawędzie)`;
      obraz(); dal.disabled = false; };
    document.getElementById("pr-minus").onclick = () => { v = Math.max(mn, r1(v - 1)); odsw(); };
    document.getElementById("pr-plus").onclick = () => { v = Math.min(300, r1(v + 1)); odsw(); };
    inp.oninput = () => { const x = licz(inp.value); if (x === x && Math.abs(x) <= 300 && x >= mn) { v = Math.round(x); odsw(false); dal.disabled = false; } else dal.disabled = true; };
    dal.hidden = false; odsw();
  }
  function kier3(o) {
    const v0 = odp[o.klucz], liczba = x => parseFloat(String(x.value).replace(",", "."));
    let kier = v0 == null ? "rowno" : v0 > 0 ? "wyzej" : v0 < 0 ? "nizej" : "rowno";
    const T = { wyzej: ["Powyżej", `dolna krawędź frontu wyżej niż ${o.czego}`], rowno: ["Na równo", "dolne krawędzie na tej samej wysokości (0 mm)"], nizej: ["Poniżej", `dolna krawędź frontu niżej niż ${o.czego}`] };
    const pola = {};
    const odsw = () => { document.querySelectorAll("#p-guziki .duzy").forEach((b, i) => b.classList.toggle("wybrany", ["wyzej", "rowno", "nizej"][i] === kier));
      Object.keys(pola).forEach(y => { pola[y].parentNode.style.opacity = y === kier ? "" : "0.45"; });
      document.getElementById("p-dalej").disabled = !(kier === "rowno" || liczba(pola[kier]) > 0); };
    pyt({ tytul: o.tytul, opis: o.opis, wybrany: kier, natychmiast: false,
      guziki: ["wyzej", "rowno", "nizej"].map(x => ({ t: T[x][0], s: T[x][1], img: o.img, v: x, ust: () => { kier = x; setTimeout(odsw); } })),
      dalej: () => { if (kier !== "rowno" && !(liczba(pola[kier]) > 0 && liczba(pola[kier]) <= 300)) return; odp[o.klucz] = kier === "rowno" ? 0 : (kier === "wyzej" ? 1 : -1) * liczba(pola[kier]); o.dalej(); } });
    const przyciski = document.querySelectorAll("#p-guziki .duzy");
    [["wyzej", 0], ["nizej", 2]].forEach(([x, i]) => {
      const box = document.createElement("div"); box.className = "wpisz kier1"; box.style.marginTop = "6px";
      const lb = document.createElement("label"); lb.innerHTML = `<span>O ile mm ${x === "wyzej" ? "wyżej" : "niżej"}:</span>`;
      const inp = document.createElement("input"); inp.type = "text"; inp.inputMode = "decimal"; inp.value = kier === x && v0 ? fmt(Math.abs(v0)) : "";
      inp.oninput = () => { kier = x; odsw(); };
      lb.appendChild(inp); box.appendChild(lb); pola[x] = inp; przyciski[i].after(box);
    });
    const dal = document.getElementById("p-dalej"); dal.hidden = false; odsw();
  }
  // v63 (Pan Adam): podpowiedź otworu bolca (U6 100 / U7 142 / U8 200) – gdy front wystaje poza korpus na danym końcu, oś puszki
  // ma wypaść na korpusie co najmniej 97 mm od jego krawędzi (jak 100 − 3 w standardzie); każdy koniec osobno
  function podpOtworu(gora) {
    const L = DF.zawiasy.odleglosci.map(o => o.mm).sort((a, b) => a - b);
    const sz = szafka(), wyst = gora ? Math.max(0, sz.gora) : Math.max(0, -sz.dol);
    if (!(wyst >= 20)) return { w: null };          // Pan Adam 14.12: poniżej 20 mm wystawania zostaje 100 bez podpowiedzi
    const w = L.find(d => d > 100 && d - wyst >= 97) || L[L.length - 1], os = r1(w - wyst);
    const kon = gora ? "ponad korpus" : "poniżej korpusu";
    const tx = os >= 97 ? `Front wystaje ${fmt(wyst)} mm ${kon}. Przy wymiarze 100 mm oś puszki znalazłaby się ${fmt(r1(100 - wyst))} mm od krawędzi korpusu. Zalecana wartość: <b>${fmt(w)} mm</b>.`
      : `Front wystaje ${fmt(wyst)} mm ${kon} – nawet przy ${fmt(w)} mm oś puszki wypada tylko ${fmt(os)} mm od krawędzi korpusu (zwykle co najmniej 97 mm).`;
    return { w, tx, ostrz: os < 97 };
  }

  // v83: narożna – dane etapu 1 (bok korpusu, front 1) zapamiętane w odp.nar1; etap 2 liczony z nich (prowadnik na froncie 1)
  function narEtap1() {
    if (odp.odmiana !== "narozna") return;
    if (odp.etap === 2 && odp.nar1) Object.assign(odp, odp.nar1);
    odp.etap = 1; odp.kat = "155"; odp.el = "korpus";
    odp.nar1 = { bok: odp.bok, H: odp.H, od: odp.od, odG: odp.odG, pol: odp.pol, zaw: odp.zaw };
  }
  // v86 (nadzór): narożna – po animacji jednej części „Dalej” od razu do następnej: prowadnik w korpusie → puszki w pierwszym
  // froncie → prowadnik na pierwszym froncie → puszki w drugim froncie (bez wracania do mocowania); po ostatniej – brak
  function narNastepna() {
    if (odp.odmiana !== "narozna") return null;
    const cz = [[1, "prowadnik"], [1, "zawias"], [2, "prowadnik"], [2, "zawias"]].filter(([, m]) => m === "prowadnik" || (kodOdl(odp.odlG) && kodOdl(odp.odlD)));
    const i = cz.findIndex(([e, m]) => e === (odp.etap === 2 ? 2 : 1) && m === odp.moc), nx = cz[i + 1];
    if (i < 0 || !nx) return null;
    return () => {
      if (nx[0] === 2) narEtap2(); else narEtap1();
      odp.moc = nx[1]; odp.elMoc = nx[0] === 2 ? "front" : "korpus"; if (!odp.prow) odp.prow = "krzyz";
      A().idzDo(P.wynik);
    };
  }
  // v101 (pkt 8): Mocowanie – które części są na ekranie; „Dalej” na karcie wyniku wraca do Mocowania z zaznaczoną następną częścią
  function mocPakiety() {
    const nar = odp.odmiana === "narozna", elOd = nar ? null : odp.odmiana === "wneka" ? (odp.el || "korpus") : null;   // narzucone wcześniej
    return { p1: nar || !elOd || elOd === "korpus", p2: nar || elOd === "front" };       // v62: klasyczna – tylko Pakiet 1
  }
  function mocUstaw(moc, el) { if (odp.odmiana === "narozna") { if (el === "front") narEtap2(); else narEtap1(); } odp.moc = moc; odp.elMoc = el; }
  function mocNastepna() {
    const { p1, p2 } = mocPakiety(), puszki = kodOdl(odp.odlG) && kodOdl(odp.odlD), cz = [];
    if (p1) cz.push(["prowadnik", "korpus"], ["zawias", "korpus"]);
    if (p2) cz.push(["prowadnik", "front"], ["zawias", "front"]);
    const l = cz.filter(([m]) => m === "prowadnik" || puszki), i = l.findIndex(([m, e]) => m === odp.moc && e === (odp.elMoc || "korpus")), nx = l[i + 1];
    const skr = odp.odmiana === "zwykla" && odp.szafka !== "slupek" && !obok();     // v109 (pkt 5): po ostatniej części skrzydła – drugie skrzydło od początku
    return () => { if (nx) mocUstaw(nx[0], nx[1]); else if (skr && l.length) { odp.strona = odp.strona === "lewe" ? "prawe" : "lewe"; mocUstaw(l[0][0], l[0][1]); } A().idzDo(P.mocowanie); };
  }
  // v108 (pkt 4): strona zawiasów wybierana na końcu – przełącznik na ekranie Mocowanie (słupek z kilkoma frontami: na ekranie Prowadnik);
  // ekran „Po której stronie są zawiasy?” pominięty, do tego miejsca obrazki w wersji prawej (strona wpływa tylko na wynik i animację)
  function poStronie() {
    if (!odp.strona) odp.strona = "prawe";
    if (slup()) { const r = odp.odmiana === "wneka"; odp.el = r ? "front" : "korpus"; if (r) odp.pol = "obok"; return !r && wp() ? P.wieniec : P.slH1; }
    if (odp.odmiana === "wneka") { odp.el = "front"; odp.pol = "obok"; return P.wysokosc; }
    if (obok()) return P.polozenie;
    autoPol(); return P.bok;
  }
  function przelStrony(ekran) {
    const g = document.getElementById("p-guziki"); if (!g) return;
    if (!odp.strona) odp.strona = "prawe";
    const d = document.createElement("div"); d.className = "sekcja przel-strony";
    const skr = odp.odmiana === "zwykla" && odp.szafka !== "slupek";     // v109 (pkt 5): klasyczna jedno- lub dwuskrzydłowa
    const nazwy = skr ? [["lewe", "Skrzydło lewe"], ["prawe", "Skrzydło prawe"]] : [["lewe", "Zawiasy po lewej"], ["prawe", "Zawiasy po prawej"]];
    d.innerHTML = `<span>${skr ? "Które skrzydło jest ustawiane? Skrzydło lewe ma zawiasy po lewej stronie, a prawe – po prawej, patrząc na zamknięte fronty od przodu. Przy dwóch skrzydłach oba ustawić kolejno." : odp.odmiana === "narozna" && !slup() ? "Położenie zawiasów, patrząc na zamknięty front od przodu:" : "Strona zawiasów, patrząc na zamknięty front od przodu:"}</span>` + nazwy.map(([v, t]) => `<button type="button" data-v="${v}" class="${odp.strona === v ? "wyb" : ""}" aria-pressed="${odp.strona === v}">${t}</button>`).join("");
    d.querySelectorAll("button").forEach(b => { b.onclick = () => { if (odp.strona === b.dataset.v) return; odp.strona = b.dataset.v; ekran(); }; });
    g.prepend(d);
  }
  const nar2S = () => (odp.odmiana === "narozna" && odp.etap === 2) || odp.odmiana === "wneka";     // v97: wnękowa – płyta blendy lub sąsiedniego frontu
  // v97 (Pan Adam): wnękowa – teksty kroków prowadnika na blendzie lub sąsiednim froncie (jak narożna, etap 2)
  const naBlende = t => naPierwszyFront(t)
    .replace(/(Na krawędzi pierwszego frontu) (od strony drugiego frontu) zaznaczyć/g, "$1, $2, zaznaczyć").replace(/(mm od krawędzi pierwszego frontu) (od strony drugiego frontu)/g, "$1, $2")
    .replace(/, a cienkie ramię listwy docisnąć do krawędzi od strony/g, ". Cienkie ramię listwy docisnąć do krawędzi od strony")
    .replace(/od strony drugiego frontu/g, "od strony frontu z zawiasami").replace(/pierwszym froncie/g, "blendzie lub sąsiednim froncie").replace(/pierwszego frontu/g, "blendy lub sąsiedniego frontu");
  // v97: wnękowa – po animacji prowadnika „Dalej” do otworów pod puszki we froncie (gdy odległości mają otwór bolca)
  function wnNastepna() {
    if (odp.odmiana !== "wneka" || odp.moc !== "prowadnik" || !(kodOdl(odp.odlG) && kodOdl(odp.odlD))) return null;
    return () => { odp.moc = "zawias"; odp.elMoc = "front"; A().idzDo(P.wynik); };
  }     // v90: scena prowadnika – płyta pierwszego frontu zamiast korpusu
  // v88: teksty kroków prowadnika przy narożnej, etap 2 – prowadnik na pierwszym froncie (krawędź od strony drugiego frontu)
  const naPierwszyFront = t => t
    .replace(/Od wewnętrznej strony korpusu przyłożyć przyrząd do boku, do którego będą mocowane prowadniki \([^)]*\)/, "Przyrząd przyłożyć od wewnętrznej strony pierwszego frontu, przy krawędzi od strony drugiego frontu")
    .replace(/Przyrząd zdjąć z boku/g, "Przyrząd zdjąć z pierwszego frontu")
    .replace(/czole boku, czyli jego przedniej krawędzi,/g, "krawędzi pierwszego frontu od strony drugiego frontu")
    .replace(/docisnąć do jego przedniej krawędzi/g, "docisnąć do krawędzi od strony drugiego frontu")
    .replace(/przedniej krawędzi boku/g, "krawędzi pierwszego frontu od strony drugiego frontu")
    .replace(/górną krawędź boku/g, "górną krawędź pierwszego frontu").replace(/spód boku/g, "dolną krawędź pierwszego frontu").replace(/spodu boku/g, "dolnej krawędzi pierwszego frontu")
    .replace(/opierały się o przednią krawędź/g, "opierały się o tę krawędź").replace(/(poniżej|powyżej) boku/g, "$1 pierwszego frontu").replace(/opierało się o przednią krawędź/g, "opierało się o tę krawędź")
    .replace(/wewnętrznej stronie boku, przy przedniej krawędzi,/g, "krawędzi pierwszego frontu od strony drugiego frontu")      // v21
    .replace(/Do (lewego|prawego) boku służy/g, "Przy zawiasach po drugiej stronie służy")
    .replace(/na boku/g, "na pierwszym froncie").replace(/do boku/g, "do pierwszego frontu");
  function narEtap2() {
    if (odp.etap !== 2) narEtap1();
    const n1 = odp.nar1, H2 = odp.nar2Rowno === false && odp.H2 ? odp.H2 : n1.H, od2 = odp.nar2Rowno === false ? (odp.od2 || 0) : 0;
    Object.assign(odp, { etap: 2, kat: "uzup", el: "front", bok: n1.H, H: H2, od: od2, odG: r1(n1.H - H2 - od2), pol: "obok", rownoObok: odp.nar2Rowno !== false });
    odp.zaw = n1.zaw && n1.zaw.length > 2 ? (H2 === n1.H ? n1.zaw : rozlozH(H2, n1.zaw.length, odp.odlD, odp.odlG)) : n1.zaw;
  }

  // v117 (pkt 4, Pan Adam): karta = rodzaj szafki + odmiana (słupek: także jeden front / kilka frontów). Każda karta pamięta tylko swoje
  // odpowiedzi (odp.karty), nowa zaczyna od domyślnych – żaden wymiar nie przechodzi z innej karty.
  function karta(szafka, odmiana, frontow) {
    const klucz = [szafka, odmiana, frontow].filter(Boolean).join("|"), akt = odp.karta || "";
    if (akt !== klucz && !(odmiana && akt.startsWith(klucz + "|"))) {
      const karty = odp.karty || {}, stara = Object.assign({}, odp); delete stara.karty;
      if (odp.odmiana && akt) karty[akt] = stara;
      odp = Object.assign({ co: "zawiasy" }, karty[klucz], { karty, karta: klucz, szafka });
      if (odmiana) odp.odmiana = odmiana;
      if (frontow) odp.frontow = frontow;
    }
    if (odmiana === "zwykla") { if (["155", "uzup", "rown"].includes(odp.kat)) delete odp.kat; odp.el = "korpus"; odp.poMoc = false; delete odp.korpusWym; }
    else if (odmiana === "narozna") { if (odp.etap === 2 && odp.nar1) Object.assign(odp, odp.nar1); odp.etap = 1; odp.kat = "155"; odp.el = "korpus"; odp.poMoc = false; delete odp.nar1; }
    else if (odmiana === "wneka") odp.kat = "rown";
  }

  const P = {
    // krok 1: rodzaj szafki (podział dolne / górne zostaje – ludzie łatwiej klikną)
    szafka() {
      const ust = s => () => { if (odp.szafka !== s) karta(s); };     // v117 (pkt 4): każda karta ma swoje wartości
      pyt({ tytul: "Rodzaj szafki", wybrany: odp.szafka, guziki: [
        { t: "Szafki dolne", s: "Zawiasy w szafkach montowanych pod blatem.", img: IMG.szafka("dolna"), v: "dolna", ust: ust("dolna") },
        { t: "Szafki górne", s: "Zawiasy w szafkach montowanych nad blatem.", img: IMG.szafka("gorna"), v: "gorna", ust: ust("gorna") },
        { t: "Słupki", s: "Zawiasy w wysokich szafkach; można wybrać jeden front albo kilka frontów ustawionych jeden nad drugim.", img: IMG.szafka("slupek"), v: "slupek", ust: ust("slupek") }],
        dalej: () => A().idzDo(P.odmiana) });
    },
    // krok 2: odmiana – też w słupku
    odmiana() {
      pyt({ tytul: "Odmiana szafki", wybrany: odp.odmiana, guziki: [
        { t: "Klasyczna, jedno- lub dwuskrzydłowa", s: "Ustawiany jest jeden front; drugie skrzydło wybiera się na końcu.", img: IMG.szafka(odp.szafka || "dolna"), v: "zwykla", ust: () => karta(odp.szafka, "zwykla") },
        { t: "Narożnikowa – front łamany", s: "Pierwszy front mocuje się do korpusu, a drugi, łamany front łączy się z pierwszym zawiasem uzupełniającym.", img: IMG.prowadnikFront("odmiana"), v: "narozna", ust: () => karta(odp.szafka, "narozna") },
        { t: "Wnękowa lub z frontem na zawiasie równoległym", s: "Front znajduje się we wnęce albo jest połączony z sąsiednim frontem zawiasem równoległym.", img: IMG.wnekaOdmiana(), v: "wneka", ust: () => karta(odp.szafka, "wneka") }],
        dalej: () => A().idzDo(slup() ? P.slWys : P.poOdmianie()) });
      document.getElementById("p-guziki").classList.add("odmiany");      // v123 (S2): szersze kafelki – „dwuskrzydłowa” mieści się w ramce
    },
    // v81 (Pan Adam): narożna – najpierw rodzaj frontu (wspólny dla obu etapów), potem etap
    poOdmianie() { return odp.odmiana === "narozna" ? P.frontTyp : odp.odmiana === "wneka" ? P.prodRown : P.kat; },
    poFroncie() { return poStronie(); },      // v83 (nadzór): narożna – etap dopiero przy mocowaniu
    // v83 (nadzór): narożna – wymiary raz (bok, front 1, ustawienie, zawiasy), potem drugi front: wyrównany z pierwszym albo
    // własna wysokość i dolna krawędź względem pierwszego. Etap wybiera się na ekranie mocowania (te same dane dla obu etapów).
    // v97 (Pan Adam): drugi front – wysokość (domyślnie jak pierwszy), potem położenie względem pierwszego ±mm (0 = dolne krawędzie na równo)
    narDrugi() {
      narEtap1();
      if (odp.H2 == null || odp.H2H !== odp.H) odp.H2 = odp.H;
      odp.H2H = odp.H;
      mm({ tytul: "Wysokość drugiego frontu", opis: `Drugi front łączy się z pierwszym za pomocą zawiasu uzupełniającego Blum 79T8500. Wpisana wartość odpowiada wysokości pierwszego frontu (${fmt(odp.H)} mm); zmienić ją, jeśli drugi front ma inną wysokość.`,
        klucz: "H2", min: 100, max: r1(odp.H + 100), et: "Wysokość drugiego frontu (mm):", img: IMG.narozna(2),
        lista: [[odp.H, "wysokość taka sama jak pierwszego frontu"]], dalej: () => A().idzDo(P.narOd2) });
    },
    narH2() { A().idzDo(P.narDrugi); },
    narOd2() {
      narEtap1();
      przesun({ tytul: "Położenie drugiego frontu względem pierwszego", opis: "Określić różnicę między dolną krawędzią drugiego frontu a dolną krawędzią pierwszego. 0 mm oznacza dolne krawędzie na równi; wartość dodatnia oznacza drugi front położony wyżej, a ujemna – niżej.",
        klucz: "od2", co: "drugi front", czego: "pierwszy front", obraz: dy => (S3D && S3D.narPrzes(dy)) || IMG.narozna(2),
        dalej: () => {
          const g = r1(odp.H - odp.H2 - odp.od2);
          if (g < 0 && !confirm(`Drugi front wystaje ${fmt(-g)} mm ponad pierwszy. Liczyć dalej?`)) return;
          odp.nar2Rowno = odp.H2 === odp.H && odp.od2 === 0;
          A().idzDo(P.mocowanie);
        } });
    },
    // wnękowa / zawias równoległy: producent – GTV ma prowadnik 20 od krawędzi, Blum 37 (wysokość prowadnika wg blendy)
    prodRown() {
      pyt({ tytul: "Zawias równoległy – producent", wybrany: odp.prod, guziki: [
        { t: "Prowadnik 20 mm – GTV 20/32", s: "Otwory prowadnika znajdują się 20 mm od przedniej krawędzi blendy lub sąsiedniego frontu.", img: IMG.kat(95), v: "gtv", ust: () => { odp.prod = "gtv"; odp.kat = "rown"; } },
        { t: "Prowadnik 37 mm – Blum do ślepego narożnika", s: "Oś prowadnika znajduje się 37 mm od przedniej krawędzi blendy lub sąsiedniego frontu (płyta 18 mm).", img: IMG.kat(95), v: "blum", ust: () => { odp.prod = "blum"; odp.kat = "rown"; } }],
        // v90 (Pan Adam): wnękowa – bez grubości blendy (płyta 18 mm), bez rodzaju frontu, prowadnik zawsze na blendzie lub sąsiednim froncie
        dalej: () => { odp.blenda = 18; odp.frontTyp = "nakladany"; odp.el = "front"; odp.poMoc = false; A().idzDo(poStronie()); } });
    },
    // krok 4: rodzaj zawiasu – zwykły Ø35 (100°–175°) albo mini Ø26
    kat() {
      pyt({ tytul: "Rodzaj zawiasu", wybrany: odp.kat,
        guziki: DF.zawiasy.katy.filter(k => !k.osobno).map(k => ({ t: k.t, s: k.s, img: IMG.kat(k.img || 110, k.mini), v: k.kat, ust: () => { odp.kat = k.kat; } })),
        dalej: () => A().idzDo(P.frontTyp) });
    },
    frontTyp() {
      const PR = DF.zawiasy.plytka.przymiar;
      pyt({ tytul: "Rodzaj frontu", wybrany: odp.frontTyp,
        guziki: Object.keys(PR).map(k => ({ t: PR[k].t, s: PR[k].s, img: (S3D && S3D.frontRog(k)) || IMG.front(k), v: k, ust: () => { if (odp.frontTyp !== k) { delete odp.od; delete odp.odG; delete odp.pol; } odp.frontTyp = k; } })),
        dalej: () => A().idzDo(wp() ? P.grubosc : P.poFroncie()) });
    },
    // front wpuszczany: grubość frontu – prowadnik 37 + grubość + 1 od przedniej krawędzi (luz 1 mm)
    grubosc() {
      mm({ tytul: "Grubość frontu", opis: "Przy froncie wpuszczanym odległość prowadnika od krawędzi boku wynosi 37 mm + grubość frontu + 1 mm luzu od przedniej krawędzi boku.", klucz: "gr", min: 10, max: 40, domysl: 18, et: "Grubość frontu (mm):", img: IMG.front("wpuszczany"),
        lista: [[16, "prowadnik 54 mm od krawędzi"], [18, "domyślnie, prowadnik 56 mm od krawędzi"], [19, "prowadnik 57 mm od krawędzi"]], dalej: () => A().idzDo(P.poFroncie()) });
    },
    strona() {
      pyt({ tytul: "Po której stronie są zawiasy?", opis: "Wybrać stronę, po której znajduje się zawias, patrząc na zamknięty front od przodu.", wybrany: odp.strona, guziki: [
        { t: "Lewa strona", s: "front otwiera się w lewo", img: odp.odmiana === "narozna" ? IMG.strona("prawe").replace("<svg ", '<svg style="transform:scaleX(-1)" ') : stronaImg("lewe"), v: "lewe", ust: () => { odp.strona = "lewe"; } },
        { t: "Prawa strona", s: "front otwiera się w prawo", img: stronaImg("prawe"), v: "prawe", ust: () => { odp.strona = "prawe"; } }],
        dalej: () => { if (odp.odmiana === "wneka") { odp.el = "front"; odp.pol = "obok"; return A().idzDo(P.wysokosc); } if (obok()) return A().idzDo(P.polozenie); autoPol(); A().idzDo(P.bok); } });
    },
    // równoległy: gdzie idzie prowadnik – na korpus czy na front obok (tak jak przy uzupełniającym)
    gdzieProw() {
      pyt({ tytul: "Do którego elementu będzie przykręcony prowadnik?", wybrany: odp.el, guziki: [
        { t: "Do boku szafki, blendy albo sąsiedniego boku", s: "prowadnik przykręcony do boku korpusu, do blendy (wąskiego pasa płyty przy szafce) albo do boku sąsiedniej szafki", img: IMG.prowadnik(), v: "korpus", ust: () => { odp.el = "korpus"; } },
        { t: "Do sąsiedniego frontu", s: "prowadnik przykręcony do drugiego frontu", img: IMG.prowadnikFront(), v: "front", ust: () => { odp.el = "front"; } }],
        dalej: () => { if (obok()) return A().idzDo(P.polozenie); autoPol(); A().idzDo(P.bok); } });
    },
    // krok 7: położenie frontu na obrazkach (front wpuszczany – zawsze w obrysie: szczeliny; front obok – na równo albo odległości)
    polozenie() {
      if (obok()) {
        pyt({ tytul: "Czy górna i dolna krawędź frontu mają być wyrównane z sąsiednim frontem?", opis: "Prowadnik jest na sąsiednim froncie, dlatego wymiary liczy się od jego krawędzi.", wybrany: odp.pol === "obok" && odp.od === 0 && odp.odG === 0 ? "rowno" : odp.pol === "obok" ? "inaczej" : undefined, guziki: [
          { t: "Tak, górne i dolne krawędzie na równi", s: "bez odległości u góry i na dole", img: IMG.narozna(2), v: "rowno", ust: () => { odp.pol = "obok"; odp.od = 0; odp.odG = 0; odp.rownoObok = true; if (odp.poMoc) odp.bok = odp.H; } },
          { t: "Nie, położenie obu krawędzi do wpisania", s: "odległości od krawędzi sąsiedniego frontu wpisuje się ręcznie", img: IMG.uklad("klas"), v: "inaczej", ust: () => { odp.pol = "obok"; odp.rownoObok = false; } }],
          dalej: () => A().idzDo(odp.poMoc && odp.rownoObok ? P.rodzajProw : P.bok) });
        return;
      }
      // v62: ekran „Położenie frontu” usunięty (Pan Adam) – położenie wynika z wysokości frontu i odległości
      autoPol(); A().idzDo(P.bok);
    },
    // krok 8: wymiary – od elementu, na którym jest prowadnik (bok korpusu albo front obok)
    bok() {
      if (odp.odmiana === "wneka") {      // v97 (Pan Adam): po wysokości frontu – blenda lub sąsiedni front, domyślnie tej samej wysokości
        if (odp.bok == null || odp.bokH !== odp.H) odp.bok = odp.H;
        odp.bokH = odp.H;
        mm({ tytul: "Wysokość blendy lub sąsiedniego frontu", opis: "Podać wysokość blendy lub sąsiedniego frontu, do którego zostanie przykręcony prowadnik (element zaznaczony na pomarańczowo na ilustracji). Domyślnie wpisana jest wysokość frontu; zmienić ją, jeśli blenda lub sąsiedni front ma inną wysokość.",
          klucz: "bok", min: 100, max: 2800, et: "Wysokość blendy lub sąsiedniego frontu (mm):", img: lustroL(IMG.wneka()), lista: [[odp.H, "wysokość taka sama jak frontu"]], dalej: () => A().idzDo(P.przesWneka) });
        return;
      }
      if (obok()) {
        mm({ tytul: "Wysokość sąsiedniego frontu", opis: "Podać wysokość frontu, do którego zostanie przykręcony prowadnik.", klucz: "bok", min: 100, max: 2500, et: "Wysokość sąsiedniego frontu (mm):", img: lustroL(IMG.prowadnikFront()),
          lista: odp.szafka === "gorna" ? [[713, ""], [893, ""]] : [[713, ""], [755, ""], [773, ""]], dalej: () => {
            if (odp.rownoObok) { odp.H = odp.bok; odp.od = 0; odp.odG = 0; A().idzDo(P.ile); } else A().idzDo(odp.poMoc ? P.odl1 : P.wysokosc);
          } });
        return;
      }
      const sl = odp.szafka === "slupek";
      mm({ tytul: "Wysokość boku szafki", opis: "Zmierzyć bok, do którego będą przykręcone prowadniki zawiasów. Pomiar wykonać od dolnej do górnej krawędzi. Jeśli nad bokiem znajduje się listwa, uwzględnić ją w wymiarze, na przykład bok 720 mm + listwa 18 mm = 738 mm.",
        klucz: "bok", min: 200, max: 2800, et: "Wysokość boku (mm):", img: IMG.prowadnik(),
        lista: sl ? [[2000, "słupek"], [2100, "słupek"], [2200, "słupek"]] : odp.szafka === "gorna" ? [[720, "szafka wisząca 720 mm"], [900, "szafka wisząca 900 mm"]] : [[720, "szafka 720 mm"], [780, "wyższa szafka, pod blat na wysokości 90 cm"]], dalej: () => A().idzDo(wp() ? P.wieniec : P.wysokosc) });
    },
    wysokosc() {
      const sl = odp.szafka === "slupek";
      if (odp.odmiana === "wneka") {     // v97 (Pan Adam): wnękowa – najpierw wysokość frontu (front na pomarańczowo), potem blendy
        mm({ tytul: "Wysokość frontu", opis: "Podać wysokość frontu montowanego na zawiasach (zaznaczonego na pomarańczowo na ilustracji).", klucz: "H", min: 100, max: 2800, et: "Wysokość frontu (mm):", img: lustroL(IMG.narozna(2)),
          lista: sl ? [[1990, ""], [2090, ""], [2190, ""]] : odp.szafka === "gorna" ? [[713, "szafka wisząca 720 mm"], [893, "szafka wisząca 900 mm"]] : [[713, "szafka 720 mm"], [755, "front z pochwytem"], [773, "szafka 780 mm"]], dalej: () => A().idzDo(P.bok) });
        return;
      }
      // v78 (Pan Adam): front nie może być dużo wyższy od boku – zawias wypadłby poza bokiem
      const wpu = wp() && !obok(), hW = wpu ? Math.floor(r1((odp.bok || 720) - wien() - 2 * szcz())) : 0;       // 17.12: front między wieńcami ze szczeliną u góry i na dole, pełne mm
      if (wpu) { if (odp.H != null && odp.H === odp.hWien) odp.H = hW; odp.hWien = hW; }          // wybrana podpowiedź idzie za zmianą wieńców i szczeliny
      const hMax = r1(wpu ? Math.max((odp.bok || 720) - 30, (odp.bok || 720) - wien()) : (odp.bok || 720) + 100);
      mm({ tytul: "Wysokość frontu", opis: obok() ? "Podać wysokość frontu montowanego na zawiasach." : "Podać wysokość frontu, mierzoną od jego dolnej do górnej krawędzi. Jeśli żadna podpowiedź nie pasuje, wpisać własny wymiar w milimetrach.", klucz: "H", min: 100, max: hMax, blad: wp() && !obok() ? `Front wpuszczany mieści się między wieńcami: najwyżej ${fmt(hMax)} mm przy boku ${fmt(odp.bok)} mm.` : `Front za wysoki dla boku ${fmt(odp.bok)} mm; maksymalna wysokość ${fmt(hMax)} mm (zawias znalazłby się poza bokiem).`, et: "Wysokość frontu (mm):", img: obok() && odp.odmiana === "wneka" ? lustroL(IMG.narozna(2)) : IMG.uklad(odp.pol === "gora" ? "gora" : odp.pol === "dol" ? "dol" : "klas"),
        lista: wp() && !obok() ? [[hW, `między wieńcami ${wG() === wD() ? fmtU(wG()) : `${fmtU(wG())} mm i ${fmtU(wD())}`} mm, szczeliny ${fmtU(szcz())} mm`]] : sl ? [[odp.bok - 7, "front dopasowany do boku: 3 mm od dołu i 4 mm od góry"]] : odp.szafka === "gorna" ? [[713, "front dopasowany do szafki 720 mm"], [893, "front dopasowany do szafki 900 mm"]] : [[713, "front dopasowany do szafki 720 mm"], [755, "front z pochwytem"], [773, "szafka 780 mm"]],
        dalej: () => {
          if (!wpu) return A().idzDo(P.odl1);
          odp.pol = "wp"; odp.od = szcz(); odp.odG = r1(odp.bok - odp.H - odp.od - wien()); A().idzDo(P.ile);      // 17.12: szczelina na dole z ekranu „Wieńce i szczelina”, u góry wyliczona
        } });
    },
    // 17.12 (Pan Adam): front wpuszczany – osobno wieniec górny, wieniec dolny i szczelina (nie zawsze 3 mm); przed wysokością frontu
    wieniec() {
      const O = () => [wG(), wD(), szcz()], ET = ["Wieniec górny – grubość", "Wieniec dolny – grubość", "Szczelina między frontem a wieńcem"];
      pyt({ tytul: "Wieńce i szczelina", opis: `Front wpuszczany jest między wieńcem górnym i dolnym. Grubości wieńców mogą być różne, szczelina może wynosić 0 mm.<div id="w-rys" class="rys" style="margin:10px 0 0;max-width:520px"></div>`,
        guziki: [], pola: { etykiety: ET.map(t => t + " (mm):"), min: 0, max: 40, blad: "Grubość wieńca i szczelina: od 0 do 40 mm.", wypelnij: true, wartosci: O,
          zapisz: x => { [odp.wienG, odp.wienD, odp.szcz] = x.map(r1); delete odp.wien; } },
        dalej: () => A().idzDo(slup() ? P.slH1 : P.wysokosc) });
      const p = [...document.querySelectorAll("#p-wpisz input")], rys = () => { document.getElementById("w-rys").innerHTML = wienceRys(ET, p.map((x, i) => { const v = parseFloat(String(x.value).replace(",", ".")); return v >= 0 && v <= 40 ? r1(v) : O()[i]; })); };
      p.forEach((x, i) => { x.value = fmtU(O()[i]); x.addEventListener("input", rys); }); rys();
    },
    // v97 (Pan Adam): wnękowa – położenie frontu względem blendy lub sąsiedniego frontu (dolne krawędzie, ±mm); górna wyliczona
    przesWneka() {
      przesun({ tytul: "Położenie frontu względem blendy", opis: "Określić różnicę między dolną krawędzią frontu a dolną krawędzią blendy lub sąsiedniego frontu. 0 mm oznacza dolne krawędzie na równi; wartość dodatnia oznacza front położony wyżej, a ujemna – niżej.",
        klucz: "od", co: "front", czego: "blenda lub sąsiedni front", obraz: dy => (S3D && S3D.rownPrzes(dy, odp.strona === "lewe")) || lustroL(IMG.uklad("klas")),
        dalej: () => { odp.pol = "obok"; odp.odG = r1(odp.bok - odp.H - odp.od); odp.rownoObok = odp.od === 0 && odp.odG === 0; A().idzDo(P.ile); } });
    },
    odl1() {
      if (wp() && !obok()) return P.wysokosc();      // 17.12: szczelina jest na ekranie „Wieńce i szczelina”
      const [k, et] = POL[odp.pol][0];
      // v99 (Pan Adam): jeden ekran – położenie frontu względem dolnej krawędzi szafki (±mm, domyślnie 3); od góry wyliczone, pokazane w wyniku
      if (odp.pol === "rowno" || odp.pol === "odGory") {
        odp.pol = "rowno";
        return przesun({ tytul: "Położenie frontu względem dolnej krawędzi szafki", opis: "Określić położenie dolnej krawędzi frontu względem dolnej krawędzi boku szafki. 0 oznacza krawędzie na równi; wartość dodatnia oznacza front położony wyżej, a ujemna – niżej.",
          klucz: "od", domysl: 3, duzy: true, tekst: v => v === 0 ? "0 mm – front na równi z dolną krawędzią szafki" : `front ${fmt(Math.abs(v))} mm ${v > 0 ? "powyżej" : "poniżej"} dolnej krawędzi szafki`,
          obraz: dy => (S3D && S3D.frontPrzes && S3D.frontPrzes(dy, odp)) || IMG.uklad("klas"),
          dalej: () => { odp.odG = r1((odp.bok || 720) - odp.H - odp.od); A().idzDo(odp.poMoc ? P.rodzajProw : P.ile); } });
      }
      // v110 (pkt 6): pozostałe położenia (front obok sąsiedniego frontu) – też −/+; druga odległość wyliczona
      const ob = odp.pol === "obok", pd = PODP[odp.pol] ? PODP[odp.pol][0][0] : 3;
      return przesun({ tytul: ob ? "Położenie frontu względem sąsiedniego frontu" : et,
        opis: ob ? "Określić położenie dolnej krawędzi frontu względem dolnej krawędzi sąsiedniego frontu. 0 oznacza krawędzie na równi; wartość dodatnia oznacza front położony wyżej, a ujemna – niżej." : "Podać odległość; druga zostanie obliczona na podstawie wysokości boku i frontu.",
        klucz: k, domysl: ob ? 0 : pd, min: -300, co: "front", czego: ob ? "sąsiedni front" : "bok szafki",
        schemat: { typ: "przes", ref: ob ? "sąsiedni front" : "bok szafki" },
        tekst: ob ? (v => v === 0 ? "0 mm – dolne krawędzie na równi z sąsiednim frontem" : `front ${fmt(Math.abs(v))} mm ${v > 0 ? "wyżej" : "niżej"} niż sąsiedni front (dolne krawędzie)`) : null,
        obraz: dy => (S3D && S3D.frontPrzes && S3D.frontPrzes(dy, odp)) || IMG.uklad("klas"),
        dalej: () => {
          const [k2, , zn] = POL[odp.pol][1]; odp[k2] = r1(drugaWyl() * zn);
          if (ob) odp.rownoObok = odp.od === 0 && odp.odG === 0;
          A().idzDo(odp.poMoc ? P.rodzajProw : P.ile);
        } });
    },
    // druga odległość: wyliczona z boku, frontu i pierwszej odległości; po zmianie – „wymiar się nie zgadza” z różnicą
    odl2() {
      let [k, et, zn] = POL[odp.pol][1], wyl = drugaWyl();
      // v62 (Pan Adam): bez minusów – front wystający poza korpus opisany słownie, wartość dodatnia
      const auto = odp.pol === "rowno" || odp.pol === "odGory", gorna = k === "odG";
      if (auto && wyl < 0) { zn = -zn; wyl = -wyl; }
      const wyst = auto && zn < 0, opisW = v => wyst ? (gorna ? `front wystaje ${fmt(v)} mm ponad korpus` : `front wystaje ${fmt(v)} mm poniżej korpusu`)
        : auto ? (gorna ? `front ${fmt(v)} mm poniżej górnej krawędzi korpusu` : `front ${fmt(v)} mm powyżej dolnej krawędzi korpusu`) : "";
      if (auto) et = wyst ? (gorna ? "O ile front wystaje ponad górną krawędź szafki" : "O ile front wystaje poniżej dolnej krawędzi szafki") : et;
      const wpis = r1(odp[k] * zn);
      // v82 (nadzór): tylko wartość wyliczona – podpowiedź tylko, gdy wyliczona jest ujemna (front się nie mieści), z wyjaśnieniem
      const lista = [[wyl, auto ? opisW(wyl) + " – wyliczone" : "wyliczone", `${fmt(wyl)} mm`]].concat(wyst || wyl >= 0 ? [] : PODP[odp.pol][1].filter(v => v !== wyl).map(v => [v, `podpowiedź – wyliczona wartość jest ujemna; przy ${fmt(v)} mm zmienić wysokość frontu`]));
      const zapis = v => { odp[k] = v * zn; };
      const k1 = POL[odp.pol][0][0], v1 = odp[k1], o1 = v1 < 0 ? `${k1 === "od" ? "na dole" : "u góry"} front wystaje ${fmt(-v1)} mm` : `odstęp ${k1 === "od" ? "przy dole" : "przy górze"} ${fmt(v1)} mm`;
      const n1 = obok() ? (k1 === "od" ? "różnica przy dolnej krawędzi" : "różnica przy górnej krawędzi") : wp() ? (k1 === "od" ? "szczelina na dole" : "szczelina u góry") : (k1 === "od" ? "odstęp przy dole" : "odstęp przy górze");
      const wylOpis = auto ? `Aplikacja wylicza położenie drugiej krawędzi frontu z wysokości boku, wysokości frontu i pierwszej odległości: bok ${fmt(odp.bok)} mm, front ${fmt(odp.H)} mm, ${o1} → <b>${opisW(wyl)}</b>`
        : `Wyliczone: ${obok() ? "sąsiedni front" : "bok"} ${fmt(odp.bok)} mm − front ${fmt(odp.H)} mm − ${n1} ${fmt(odp[k1])} mm${wien() ? ` − wieniec górny ${fmt(wG())} mm − wieniec dolny ${fmt(wD())} mm` : ""} = <b>${fmt(wyl)} mm</b>`;
      pyt({ tytul: et, opis: `${wylOpis}. Można zmienić wyliczony wymiar.<div id="z-niezg"></div>`,
        wybrany: lista.some(x => x[0] === wpis) ? wpis : undefined,
        guziki: lista.map(([w, s, tt]) => ({ t: tt || `${fmt(w)} mm`, s, img: IMG.odstep(k === "od" ? "dol" : "gora", zn < 0), v: w, ust: () => zapis(w) })),
        pola: { naglowek: "Inna wartość:", etykiety: [et + " (mm):"], min: auto ? 0 : -300, max: 300, wypelnij: true, wartosci: () => [wpis], zapisz: x => zapis(x[0]) },
        dalej: () => {
          const d = niezgodne();
          if (d && !confirm(`Wymiar się nie zgadza – różnica ${fmt(Math.abs(d))} mm. Liczyć dalej z wpisanymi odległościami?`)) return;
          A().idzDo(odp.poMoc ? P.rodzajProw : P.ile);
        } });
      const i = document.querySelector("#p-wpisz input"), z = document.getElementById("z-niezg");
      const pokazN = () => { const v = parseFloat(String(i.value).replace(",", ".")); if (!(v === v)) { z.innerHTML = ""; return; }
        const stare = odp[k]; odp[k] = v * zn; const d = niezgodne(), tx = d ? tekstNiezgodne(d) : ""; odp[k] = stare; z.innerHTML = d ? ostrz(tx) : ""; };
      if (i) { i.addEventListener("input", pokazN); pokazN(); }
    },
    // krok 9: najpierw liczba zawiasów (podpowiedź z wysokości frontu, tabela Bluma), potem odległości
    ile() {
      const n0 = ilePodp(odp.H), v = odp.n || n0;
      pyt({ tytul: "Ile zawiasów zamontować?", opis: `Dla frontu o wysokości ${fmt(odp.H)} mm tabela Blum zaleca <b>${n0}</b> ${n0 < 5 ? "zawiasy" : "zawiasów"}. Ciężki front, na przykład szklany lub z lustrem, albo front o większej szerokości może wymagać jednego zawiasu więcej.`,
        wybrany: [2, 3, 4, 5].includes(v) ? v : undefined,
        guziki: [2, 3, 4, 5].map(n => ({ t: `${n} zawias${n < 5 ? "y" : "ów"}`, polecany: n === n0 ? "podpowiedź" : "", img: IMG.zawiasyN(n), v: n, ust: () => { if (odp.n !== n) delete odp.zaw; odp.n = n; } })),
        pola: { naglowek: "Inna wartość:", etykiety: ["Liczba zawiasów:"], min: 2, max: 8, blad: "Liczba zawiasów: od 2 do 8.", wartosci: () => [odp.n || n0], zapisz: x => { const n = Math.round(x[0]); if (odp.n !== n) delete odp.zaw; odp.n = n; } },
        dalej: () => A().idzDo(odp.n > 2 ? P.zawiasyOdDolu : P.gorny) });
    },
    gorny() {
      const pg = podpOtworu(true); if (odp.odlG == null || odp.odlG === odp.podpG) odp.odlG = pg.w || (odp.podpG ? null : odp.odlG); odp.podpG = pg.w;   // podpowiedź odświeżana, dopóki jej nie zmieniono z ręki
      mm({ tytul: "Odległość górnego zawiasu od górnej krawędzi frontu", opis: `Wymiar oznacza odległość od krawędzi frontu do osi puszki zawiasu. Wybrać 100 mm, 142 mm albo 200 mm. <small>Wysokość frontu: ${fmt(odp.H)} mm.</small>${pg.tx ? (pg.ostrz ? ostrz(pg.tx) : info(pg.tx)) : ""}`, klucz: "odlG", min: 40, max: 1200, et: "Górny zawias (mm):", odl: "g", polecany: pg.w,
        lista: DF.zawiasy.odleglosci.map(o => [o.mm, `bolec listwy w otworze ${o.kod}`]), dalej: () => A().idzDo(P.dolny) });
    },
    dolny() {
      const pd = podpOtworu(false); if (odp.odlD == null || odp.odlD === odp.podpD) odp.odlD = pd.w || (odp.podpD ? null : odp.odlD); odp.podpD = pd.w;   // podpowiedź odświeżana, dopóki jej nie zmieniono z ręki
      mm({ tytul: "Odległość dolnego zawiasu od dolnej krawędzi frontu", opis: `Wymiar oznacza odległość od krawędzi frontu do osi puszki zawiasu. Wybrać 100 mm, 142 mm albo 200 mm.${pd.tx ? (pd.ostrz ? ostrz(pd.tx) : info(pd.tx)) : ""}`, klucz: "odlD", min: 40, max: 1200, et: "Dolny zawias (mm):", odl: "d", polecany: pd.w,
        lista: DF.zawiasy.odleglosci.map(o => [o.mm, `bolec listwy w otworze ${o.kod}`]), dalej: () => {
          if (odp.H - odp.odlG - odp.odlD < 50) { alert(`Front ${fmt(odp.H)} mm jest za niski na zawiasy ${fmt(odp.odlG)} mm od góry i ${fmt(odp.odlD)} mm od dołu. Odległości muszą być mniejsze.`); return; }
          delete odp.zaw; A().idzDo(odp.odmiana === "narozna" ? P.narDrugi : P.mocowanie);
        } });
    },
    // 3 i więcej zawiasów: każdy od dołu frontu do środka puszki
    zawiasyOdDolu() {
      const n = odp.n, z0 = odp.zaw && odp.zaw.length === n ? odp.zaw : rozloz(n);
      const ust = z => { odp.zaw = z; odp.odlD = z[0]; odp.odlG = r1(odp.H - z[n - 1]); };
      pyt({ tytul: "Zawiasy – od dołu frontu", opis: `Wymiary od dolnej krawędzi frontu do środka każdej puszki. <small>Wysokość frontu: ${fmt(odp.H)} mm.</small>${IMG.zawiasyOdDolu(n)}`,
        wybrany: odp.zaw && JSON.stringify(odp.zaw) === JSON.stringify(rozloz(n)) ? "rowno" : undefined,
        guziki: [{ t: "Równo rozłożone", s: `100 mm od dołu i od góry: ${rozloz(n).map(fmt).join(" · ")} mm`, img: IMG.zawiasyN(n), v: "rowno", ust: () => ust(rozloz(n)) }],
        pola: { naglowek: "Inna wartość:", etykiety: z0.map((_, i) => `Zawias ${i + 1}${i === 0 ? " (najniższy)" : i === n - 1 ? " (najwyższy)" : ""} – od dołu (mm):`), min: 20, max: 2800, wypelnij: true,
          wartosci: () => z0, zapisz: x => ust(x.map(r1)) },
        dalej: () => {
          const z = odp.zaw, zle = z.some((v, i) => i && v <= z[i - 1]) || z[n - 1] > odp.H - 20;
          if (zle) { alert(`Odległości muszą rosnąć od dołu i być mniejsze od wysokości frontu (${fmt(odp.H)} mm).`); return; }
          A().idzDo(odp.odmiana === "narozna" ? P.narDrugi : P.mocowanie);
        } });
    },
    // krok 10: mocowanie – zmiana prowadnika (korpus ↔ front obok) wraca do wymiarów, bo liczymy od innego elementu
    // Z2: dwa pakiety – 1) korpus: prowadnik w korpusie + otwory we froncie; 2) front obok (drzwi na zawiasie równoległym, narożna):
    // prowadnik na froncie obok + otwory we froncie. Z4: po mocowaniu zawsze krzyżowy / prosty → wynik (front obok – tylko
    // jego położenie, gdy wcześniej nie było pytań o front obok).
    mocowanie() {
      if (slup()) return SL.mocowanie();
      const nar = odp.odmiana === "narozna";
      // v83 (nadzór): narożna – oba etapy na jednym ekranie; po etapie 1 „Dalej” od razu prowadzi do etapu 2 (te same wymiary)
      const { p1, p2 } = mocPakiety();
      const ust = (moc, el) => () => mocUstaw(moc, el);
      const g = [];
      if (p1) g.push({ t: "Prowadnik zawiasu mocowany do korpusu", img: IMG.prowadnik("plytki"), v: "korpus", ust: ust("prowadnik", "korpus") },
        { t: nar ? "Otwory pod puszkę zawiasu w pierwszym froncie" : "Otwory pod puszkę zawiasu we froncie", img: IMG.zawias(), v: "zawias-korpus", ust: ust("zawias", "korpus") });
      if (p2) g.push({ t: nar ? "Prowadnik na pierwszym froncie" : odp.odmiana === "wneka" ? "Prowadnik na blendzie lub sąsiednim froncie" : "Prowadnik na sąsiednim froncie", s: nar ? "otwory pod prowadnik są zaznaczane na pierwszym froncie" : odp.odmiana === "wneka" ? "otwory pod prowadnik są zaznaczane na blendzie lub sąsiednim froncie" : "otwory pod prowadnik są zaznaczane na sąsiednim froncie", img: IMG.prowadnikFront(), v: "front", ust: ust("prowadnik", "front") },
        { t: nar ? "Otwory pod puszkę zawiasu w drugim froncie" : "Otwory pod puszkę zawiasu we froncie", s: "puszka i 2 wkręty", img: IMG.zawias(), v: "zawias-front", ust: ust("zawias", "front") });
      if (nar && S3D && S3D.narMoc) g.forEach(x => { const im = S3D.narMoc(x.v); if (im) x.img = im; });     // v113: lustro przy lewej – w szafki-3d.js (sv)     // v99: ta sama szafka narożna we wszystkich 4
      const wyb = odp.moc ? (odp.moc === "prowadnik" ? (odp.elMoc === "front" ? "front" : "korpus") : "zawias-" + (odp.elMoc || "korpus")) : undefined;
      pyt({ tytul: "Mocowanie", wybrany: wyb, guziki: g,
        dalej: () => {
          if (nar) {
            if (odp.moc === "zawias" && !(kodOdl(odp.odlG) && kodOdl(odp.odlD))) { alert(`Otwory we froncie: listwa ma otwory bolca tylko dla ${DF.zawiasy.odleglosci.map(o => o.mm + " mm").join(" / ")} od krawędzi. Wybrać prowadnik albo jedną z tych odległości dla górnego i dolnego zawiasu.`); return; }
            return A().idzDo(odp.moc === "prowadnik" ? P.rodzajProw : P.wynik);
          }
          if (odp.moc === "zawias" && !(kodOdl(odp.odlG) && kodOdl(odp.odlD))) { alert(`Otwory we froncie: listwa ma otwory bolca tylko dla ${DF.zawiasy.odleglosci.map(o => o.mm + " mm").join(" / ")} od krawędzi. Wybrać prowadnik albo jedną z tych odległości dla górnego i dolnego zawiasu.`); return; }
          const elNowy = odp.elMoc || "korpus";
          if (odp.moc === "prowadnik" && elNowy === "front" && !obok()) {          // zwykła szafka → pakiet 2: zapamiętaj wymiary korpusu, zapytaj o front obok
            odp.korpusWym = { bok: odp.bok, od: odp.od, odG: odp.odG, pol: odp.pol }; odp.el = "front"; odp.poMoc = true;
            A().idzDo(odp.moc === "prowadnik" ? P.polozenie : P.wynik); return;
          }
          if ((elNowy === "korpus" || odp.moc === "zawias") && obok() && odp.korpusWym) { Object.assign(odp, odp.korpusWym); odp.el = "korpus"; delete odp.korpusWym; odp.poMoc = false; }
          A().idzDo(odp.moc === "prowadnik" ? P.rodzajProw : P.wynik);
        } });
      przelStrony(P.mocowanie);
      const bt = [...document.querySelectorAll("#p-guziki .duzy")];
      const sek = (przed, tx) => { const h = document.createElement("div"); h.className = "sekcja"; h.textContent = tx; przed.before(h); };
      // v81 (teksty ChatGPT): bez „Pakiet 1 / 2” – opis miejsca mocowania
      const rown = odp.odmiana === "wneka";
      if (nar) {
        if (bt[0]) sek(bt[0], "Etap 1 – pierwszy front. Pierwszy front mocuje się do boku szafki zawiasem Blum 155°. Otwory pod prowadnik są zaznaczane na boku szafki, a otwory pod puszkę zawiasu – na pierwszym froncie.");
        document.getElementById("p-guziki").classList.add("etapy");      // v99: tablet – tekst etapu na całą szerokość, pod nim 2 przyciski
        if (bt[2]) sek(bt[2], "Etap 2 – drugi front (front łamany). Drugi front łączy się z pierwszym zawiasem uzupełniającym Blum 79T8500. Prowadnik jest przykręcany do pierwszego frontu, a otwory pod puszkę są zaznaczane na drugim froncie.");
        return;
      }
      if (p1 && bt[0]) sek(bt[0], rown ? "Zawias równoległy, prowadnik na korpusie lub blendzie – otwory pod prowadnik są zaznaczane na boku szafki albo na blendzie, a otwory pod puszkę zawiasu – na froncie." : "Prowadnik mocowany do korpusu – otwory pod prowadnik są zaznaczane na boku szafki, a otwory pod puszkę zawiasu – na froncie.");
      if (p2 && bt[p1 ? 2 : 0]) sek(bt[p1 ? 2 : 0], rown ? "Zawias równoległy, prowadnik na blendzie lub sąsiednim froncie – prowadnik zostanie przykręcony do blendy lub sąsiedniego frontu, a otwory pod puszkę będą zaznaczane na froncie." : "Zawias uzupełniający, prowadnik na pierwszym froncie – prowadnik zostanie przykręcony do pierwszego frontu, a otwory pod puszkę będą zaznaczane na drugim froncie.");
    },
    // krok 11: prowadnik krzyżowy (37/32, otwory jeden nad drugim) albo prosty (Blum 20/32, otwory obok siebie na osi)
    rodzajProw() {
      if (odp.kat === "rown" && odp.prod === "gtv") { odp.prow = "krzyz"; A().idzDo(P.wynik); return; }
      pyt({ tytul: "Prowadnik", wybrany: odp.prow, guziki: [
        { t: "Krzyżowy", s: "dwa otwory jeden nad drugim, 37 mm od krawędzi", img: IMG.prowadnikTyp("krzyz"), v: "krzyz", ust: () => { odp.prow = "krzyz"; } },
        { t: "Prosty", s: "dwa otwory w jednej linii, 20 i 52 mm od krawędzi", img: IMG.prowadnikTyp("prosty"), v: "prosty", ust: () => { odp.prow = "prosty"; } }],
        dalej: () => A().idzDo(P.wynik) });
    },
    // --- wynik: tylko nastawy (listwa kątowa, element uzupełniający, które otwory) + „Instrukcja interaktywna”, gdy jest scenariusz 3D ---
    wynik() {
      if (slup()) return SL.wynik();
      if (odp.odmiana === "narozna" && odp.etap !== 2) odp.nar1Gotowy = true;
      const Z = DF.zawiasy, k = Z.katy.find(x => x.kat === odp.kat) || Z.katy[0], pf = pfAkt();
      const n = odp.n || 2, sr = srodkowe(), LZ = Z.liczbaZawiasow, n0 = ilePodp(odp.H), zaw = odp.zaw && odp.zaw.length === n ? odp.zaw : null, dN = niezgodne();
      const nar2 = odp.odmiana === "narozna" && odp.etap === 2, wn = odp.odmiana === "wneka", sz = szafka();
      const el = nar2 ? "pierwszy front" : wn ? "blenda lub sąsiedni front" : obok() ? "sąsiedni front" : "bok", elD = nar2 ? "pierwszego frontu" : wn ? "blendy lub sąsiedniego frontu" : obok() ? "sąsiedniego frontu" : "boku";
      const dT = wp() && !obok() ? `szczelina na dole ${fmtU(odp.od)} mm, wieniec dolny ${fmtU(wD())} mm` : sz.dol < 0 ? `front wystaje ${fmt(-sz.dol)} mm poniżej szafki` : `od dołu ${fmt(sz.dol)} mm`;
      const gT = wp() && !obok() ? `szczelina u góry ${fmtU(odp.odG)} mm, wieniec górny ${fmtU(wG())} mm` : sz.gora > 0 ? `front wystaje ${fmt(sz.gora)} mm ponad szafkę` : `od góry ${fmt(-sz.gora)} mm`;
      // v98 (nadzór): wnękowa – położenie względem blendy lub sąsiedniego frontu (bez odniesienia do szafki), bez rodzaju frontu
      const polWn = odp.od > 0 ? `front ${fmt(odp.od)} mm wyżej niż blenda lub sąsiedni front` : odp.od < 0 ? `front ${fmt(-odp.od)} mm niżej niż blenda lub sąsiedni front` : "dolne krawędzie na równi z blendą lub sąsiednim frontem";
      const szN = ({ dolna: "Szafka dolna", gorna: "Szafka górna", slupek: "Słupek" }[odp.szafka] || "Szafka") + ({ narozna: ` narożnikowa – etap ${odp.etap || 1}`, wneka: " wnękowa" }[odp.odmiana] || "");
      const zawT = zaw ? `zawiasy od dołu frontu: ${zaw.map(fmt).join(" · ")} mm` : `górny zawias ${fmt(odp.odlG)} mm · dolny zawias ${fmt(odp.odlD)} mm`;
      const opis = `<div class="karta"><h2>${szN} · ${el} ${fmt(sz.Hb)} mm · ${nar2 ? "drugi front" : "front"} ${fmt(odp.H)} mm · ${zawT}</h2>${wn ? polWn : `${dT} · ${gT}`} · ${maleLit(k.t)}${wn ? "" : ` · ${maleLit(pf.t)}`} · zawiasy po ${odp.strona === "lewe" ? "lewej" : "prawej"} · <b>${n} zawias${n < 5 ? "y" : "ów"}</b>${odp.moc === "prowadnik" ? ` · <b>prowadnik ${odp.prow === "prosty" ? "prosty" : "krzyżowy"}</b>` : ""}</div>`
        + (dN ? ostrz(tekstNiezgodne(dN) + " Wynik liczony z wpisanych odległości od dołu i od góry.") : "");
      const kartaIlosc = `<div class="karta"><h2>Liczba zawiasów: ${n}</h2>Podpowiedź na podstawie tabeli Blum dla frontu ${fmt(odp.H)} mm: ${n0} zawias${n0 < 5 ? "y" : "ów"} (do 900 mm – 2 zawiasy, do 1600 mm – 3, do 2000 mm – 4, do 2400 mm – 5). Ciężki front, na przykład szklany lub z lustrem, albo front o większej szerokości może wymagać jednego zawiasu więcej.`
        + (sr.length ? `<br>${sr.length > 1 ? "Środkowe zawiasy" : "Środkowy zawias"}: <b>${listaMm(sr)}</b> od dolnej krawędzi frontu do środka puszki.` : "") + `</div>`;
      const uwagi = () => (k.uwaga ? info(k.uwaga) : "") + (odp.kat === "rown" && odp.prod === "blum" ? info(`Blum – zawias do ślepego narożnika: prowadnik krzyżowy zamontować 37 mm od przedniej krawędzi blendy lub sąsiedniego frontu.`) : "");
      let scen = null, h = opis;
      // v79 (Pan Adam): front wyższy od światła (wpuszczany – ujemna szczelina) albo od boku
      if (wp() && !obok() && (odp.od < 0 || odp.odG < 0)) h += ostrz(`Front wpuszczany jest wyższy od światła między wieńcami (szczelina ${fmtU(odp.od)} mm na dole, ${fmtU(odp.odG)} mm u góry). Sprawdzić wysokość frontu.`);
      else if (!obok() && odp.H > sz.Hb + 40) h += ostrz(`Front (${fmt(odp.H)} mm) jest wyższy od boku (${fmt(sz.Hb)} mm) o ${fmt(odp.H - sz.Hb)} mm. Sprawdzić wymiary.`);     // pochwyt (755 na 720) – bez ostrzeżenia
      if (odp.moc === "prowadnik") {
        const lewa = odp.strona === "lewe", prawa = !lewa, bokN = lewa ? "lewy" : "prawy";     // v117: prawy bok – u góry koniec P listwy (przyrząd do góry nogami), rysunek karty z przodem po prawej
        const osG = r1(odp.odlG - sz.gora), osD = r1(odp.odlD + sz.dol);
        const us = ustawPlytki(osG, pf.prosty), usD = ustawPlytki(osD, pf.prosty), Q = przyrzad21(us, usD, sz.Hb);
        if (!obok() && (osG < 20 || osG > sz.Hb - 20 || osD < 20 || osD > sz.Hb - 20)) h += ostrz(`Zawias wypada poza bokiem (oś ${fmt(osG)} mm od góry, ${fmt(osD)} mm od spodu boku ${fmt(sz.Hb)}). Sprawdzić wysokość frontu i odległości zawiasów.`);
        const { gOk, dOk } = Q, obaOk = gOk && dOk, poza = (!gOk && (osG < 0 || osG > sz.Hb)) || (!dOk && (osD < 0 || osD > sz.Hb));      // 17.12: bez szczeliny na śrubę – kreska
        if (poza && obok()) h += ostrz("Prowadnik poza elementem!");
        if ((!obok() || nar2 || wn) && !poza) scen = scenProwadnik();
        if ((nar2 || wn) && scen) scen.kroki.forEach(k => { k.tekst = (wn ? naBlende : naPierwszyFront)(k.tekst);      // v97: napisy w scenie – krótko (blenda / pierwszy front)
          (k.napisy || []).forEach(x => { if (typeof x.t === "string") x.t = x.t.replace(/spód boku/g, wn ? "spód blendy" : "spód pierwszego frontu").replace(/boku/g, wn ? "blendy" : "pierwszego frontu"); }); });      // v88 (nadzór): prowadnik na pierwszym froncie
        const rysP = gora => `<div class="rys">${IMG.wynikProwadnik21({ os: gora ? Q.g : Q.d, x: gora ? Q.xG : Q.xD, dol: !gora, prawa, pf, N: otw21(pf), gn: gora ? gn(Q.E1) : gn(Q.E2), bolec: gora || !Q.jednym })}<p class="podpis">${gora ? "Górny" : "Dolny"} przedni narożnik ${elD} od wewnątrz. Listwa leży przed krawędzią i dotyka jej podziałką.</p></div>`;
        if (gOk || dOk) h += `<div class="karta"><h2>Przygotowanie</h2>${ol(przygotuj21(Q, pf))}</div>`;
        if (gOk) h += `<div class="karta"><h2>Górny zawias${nar2 ? ", pierwszy front" : obok() ? "" : `, ${bokN} bok`}</h2>${ol(praca21(Q, true, elD, sz.Hb, pf))}</div>` + rysP(true);
        if (dOk) h += `<div class="karta"><h2>Dolny zawias${Q.jednym ? ", to samo przyłożenie" : ""}</h2>${ol(praca21(Q, false, elD, sz.Hb, pf))}</div>` + rysP(false);
        const kr = (!gOk ? [{ od: Math.round(sz.Hb - osG), t: `zawias ${n} (górny)` }] : []).concat(sr.map((x, i) => ({ od: Math.round(x + sz.dol), t: `zawias ${i + 2}` })).reverse(), !dOk ? [{ od: Math.round(osD), t: "zawias 1 (dolny)" }] : []);
        if (kr.length && !poza) h += kreski21(kr, pf, elD, !obaOk);
        h += uwagi() + kartaIlosc;
      } else {
        const sc = scenZawias(), w = sc.wynik, kody = w.kodG === w.kodD ? `<b>${w.kodG}</b>` : `<b>${w.kodG}</b> (góra) i <b>${w.kodD}</b> (dół)`;
        const ko = kolki(); scen = sc;      // v82: Ø26 i 79T8500 też z animacją
        const oN = ko ? ko.O : "O1", b = w.geo.boczne, pkt = `Punktakiem zaznaczyć otwory <b>${oN}</b> (środek puszki) oraz <b>${w.geo.WK}</b> (wkręty)`, tenSam = w.kodG === w.kodD;
        h += `<div class="rys">${IMG.wynikFront(w)}<p class="podpis">Bolce w otworach ${b} oprzeć o boczną krawędź frontu, a ${tenSam ? `bolec w otworze ${kody}` : `bolce w otworach ${kody}`} – o górną i dolną. ${pkt}.</p></div>`;
        if (ko) h += `<div class="karta"><h2>${ko.t}</h2>${ko.wst || ""}<ol style="margin:4px 0 6px 18px;padding:0"><li>Bolce POM włożyć w otwory <b>${ko.U}</b> na listwach 1L i 1P i oprzeć o boczną krawędź frontu. Oś puszki wypadnie wtedy ${fmt(ko.os)} mm od tej krawędzi.</li><li>${w.jednym ? `Bolce w otworach ${kody} oprzeć o górną i dolną krawędź frontu.` : `Bolec w otworze <b>${w.kodG}</b> na listwie 1${w.cz.g} oprzeć o górną krawędź frontu. Do dolnego zawiasu przełożyć go do otworu <b>${w.kodD}</b> na listwie 1${w.cz.d} i oprzeć o dolną krawędź.`}</li><li>${pkt}.</li><li>Otwory pod puszki wywiercić frezem Ø${mini() ? "26" : "35"} mm, a następnie zamontować zawiasy zgodnie z instrukcją producenta.</li></ol></div>`;
        else if (w.jednym) h += `<div class="karta"><h2>Oba zawiasy jednym przyłożeniem</h2>Bolce POM w otworach <b>${b}</b> na listwach 1L i 1P oprzeć o boczną krawędź frontu, a bolce w otworach ${kody} – o górną i dolną krawędź. ${pkt} na obu listwach.</div>`;
        else {
          h += `<div class="karta"><h2>Górny zawias ${fmt(odp.odlG)} mm</h2>Bolce POM w otworach <b>${b}</b> na listwach 1L i 1P oprzeć o boczną krawędź frontu, a bolec w otworze <b>${w.kodG}</b> na listwie 1${w.cz.g} – o górną krawędź. ${pkt} na listwie 1${w.cz.g}.</div>`;
          h += `<div class="karta"><h2>Dolny zawias ${fmt(odp.odlD)} mm</h2>Listwę zdjąć, a bolec przełożyć do otworu <b>${w.kodD}</b> na listwie 1${w.cz.d}. Bolce w otworach <b>${b}</b> oprzeć o tę samą boczną krawędź frontu, a bolec w otworze <b>${w.kodD}</b> – o dolną krawędź. ${pkt} na listwie 1${w.cz.d}.</div>`;
        }
        if (sr.length) h += `<div class="karta"><h2>${sr.length > 1 ? "Środkowe zawiasy" : "Środkowy zawias"}</h2>Na bocznej krawędzi frontu zaznaczyć ołówkiem ${sr.length > 1 ? "kreski" : "kreskę"} <b>${listaMm(sr)}</b> od dolnej krawędzi. Bolec z otworu <b>${w.kodD}</b> wyjąć. Bolce w otworach <b>${b}</b> oprzeć o boczną krawędź frontu, a środek otworu <b>${oN}</b> na listwie 1${w.cz.g} naprowadzić na kreskę. ${pkt}.</div>`;
        h += wiercenie(mini() ? 26 : 35, odp.kat === "155" ? 12 : Z.puszka.glebMin) + (ko ? "" : uwagi()) + kartaIlosc;   // P1: karta trzpieni już opisuje zawias uzupełniający / mini
      }
      A().pokazWynik({ naglowek: NAG, html: h, scen, nastepny: mocNastepna(), dalejZawsze: true });
      if (!scen) { const f = document.getElementById("w-film"); if (f) f.hidden = true; }     // v81: bez filmu Blum (Ø26, 79T8500 – bez animacji)
    },
  };

  // ---------- wynik: nastawy przyrządu (wspólne dla szafki, frontu obok i słupka) ----------
  const duza = v => `<b style="font-size:1.35em;color:#c0601a">${v}</b>`;
  // v67/v68 (Pan Adam 14.12): element uzupełniający bez połówek – nakładany 10 mm, wpuszczany grubość frontu + 12 (element przeprojektowany, otwory bez zmian)
  const SRUBY_GTV = "obie przełożone o jeden otwór dalej od listwy kątowej";      // v117: 13 → 37 i 161 → 185
  const elemV = pf => fmt(pf.elem) + " mm";
  const elemNa = (pf, d) => `ustawić na ${(d || (x => x))(elemV(pf))}`;
  const ol = li => `<ol style="margin:4px 0 6px 18px;padding:0">${li.map(x => `<li>${x}</li>`).join("")}</ol>`;
  const listaMm = l => { const t = l.map(x => fmt(x) + " mm"); return t.length < 2 ? t.join("") : t.slice(0, -1).join(", ") + " i " + t[t.length - 1]; };      // „243 mm, 387 mm i 530 mm”
  const gtvZaw = () => odp.odmiana === "wneka" && odp.prod === "gtv";      // zawias GTV: bez wymiarów wkrętów Blum
  const wiercenie = (fi, glMin) => `<div class="karta"><h2>Wiercenie</h2>Puszkę wyfrezować frezem Ø${fi} mm na głębokość od ${fmt(glMin)} do ${fmt(DF.zawiasy.puszka.glebMax)} mm. ${gtvZaw() ? "Otwory pod wkręty przygotować według instrukcji producenta." : `Do wkrętów ${DF.zawiasy.wkrety.opis.replace("wkręty ", "")} mm wywiercić otwory pilotujące wiertłem Ø2,5 mm.`} Nie przewiercać frontu na wylot.</div>`;
  // element, do którego przykłada się przyrząd (dopełniacz): k – krawędź przy zawiasach, na – gdzie zaznacza się kreskę
  const ELEMENT = {
    "boku": { k: "przedniej krawędzi boku", na: "Na czole boku, czyli na obrzeżu," },
    "pierwszego frontu": { k: "krawędzi pierwszego frontu od strony drugiego frontu", na: "Na pierwszym froncie" },
    "blendy lub sąsiedniego frontu": { k: "krawędzi blendy lub sąsiedniego frontu od strony zawiasu", na: "Na blendzie lub sąsiednim froncie" },
    "blendy": { k: "krawędzi blendy od strony frontu", na: "Na blendzie" },
    "sąsiedniego frontu": { k: "krawędzi sąsiedniego frontu od strony zawiasu", na: "Na sąsiednim froncie" },
  };
  // otwory punktowane przez element uzupełniający: krzyżowy – O29 + O30 naraz; prosty – O15 i O17;
  // GTV 20 (v117) – śruby o jeden otwór dalej, kreska otworu O17 na 30, O29 + O30 od razu 20 mm od krawędzi
  function otworyLi(pf, elD) {
    const kraw = ELEMENT[elD].k;
    if (pf.prosty) return [`<b>Element uzupełniający:</b> ${elemNa(pf, duza)}.`, `Punktakiem zaznaczyć otwory <b>O15 i O17</b> czarnego elementu. Są to otwory pod prowadnik prosty, położone ${fmt(pf.A)} i ${fmt(pf.A + 32)} mm od ${kraw}.`];
    if (pf.gtv) return [`<b>Śruby motylkowe elementu uzupełniającego:</b> ${SRUBY_GTV}.`, `<b>Element uzupełniający:</b> kreska otworu O17 przy ${duza(fmt(pf.elem))} na podziałce płaskownika.`,
      `Punktakiem jednocześnie zaznaczyć otwory <b>O29 i O30</b>. Są to otwory pod prowadnik GTV 20/32, położone ${fmt(pf.A)} mm od ${kraw}.`];
    return [`<b>Element uzupełniający:</b> ${elemNa(pf, duza)}.`, `Punktakiem jednocześnie zaznaczyć otwory <b>O29 i O30</b>.`];
  }
  // sam przymiar na kresce; kt – „Górny przymiar” / „Dolny przymiar” (v119, B1: kreski liczone dla jednego z nich)
  const naKresce = (kt, pf, elD) => `${kt} przyłożyć do ${ELEMENT[elD].k}. Trzpienie Ø5 w otworach U17 i U18 powinny opierać się o krawędź, a kreska powinna znaleźć się w wierzchołku rombu, czyli w otworze pomiarowym płaskownika. Wtedy ${pf.prosty ? "rząd otworów O15–O28" : "środek między O29 i O30"} wypada na osi prowadnika.`;
  function nastawa(u, gora, elD, Hb, lewa, pf) {     // lewa – przymiar przy końcu P listwy (v117: prawy bok u góry, lewy bok na dole)
    return ol([`<b>Listwa kątowa:</b> otwór pomiarowy płaskownika ustawić przy wartości ${duza(fmt(lewa ? u.odczytP : u.odczytL))} na podziałce. Bolec (koniec ${lewa ? "P" : "L"}) oprzeć o ${gora ? `górną krawędź ${elD} (${fmt(Hb)} mm)` : `spód ${elD}`}, a cienkie ramię listwy docisnąć do ${ELEMENT[elD].k}.`].concat(otworyLi(pf, elD)));
  }
  // lista kresek ołówkiem (wiele zawiasów, słupek) – do odhaczenia
  function listaKresek(ws, tyt, pf, elD) {
    // v72 (Pan Adam, romb): kreska tak, żeby była w wierzchołku rombu, a O29/O30 na osi – krzyżowy ∓5,5, prosty ±10,5 (płaskownik 16 mm wyżej);
    // przy zawiasach po prawej przyrząd odwrócony – przesunięcie w drugą stronę. Pełne mm.
    const zn = odp.strona === "lewe" ? 1 : -1, kr = w => r1(w.os - zn * (pf.prosty ? 25 : 5.5));     // v73 prosty: romb 25 mm nad osią (płaskownik 19,5 + 5,5)
    return `<div class="karta"><h2>${tyt}</h2>Odległość od spodu do kreski ołówkowej:<ul style="list-style:none;margin:6px 0;padding:0">`
      + ws.map(w => `<li style="padding:4px 0;border-bottom:1px solid #eee"><label style="display:flex;gap:10px;align-items:center"><input type="checkbox" style="width:22px;height:22px"> <b style="font-size:1.25em;color:#c0601a">${fmt(kr(w))} mm</b> <small>${w.t.replace(/^./, x => x.toUpperCase())}</small></label>${w.brak ? `<small>${w.brak}</small>` : ""}</li>`).join("")
      + `</ul>${ol([`${ELEMENT[elD].na} zaznaczyć ołówkiem kreskę na każdej z podanych wysokości.`, naKresce(zn > 0 ? "Górny przymiar" : "Dolny przymiar", pf, elD)].concat(otworyLi(pf, elD)).concat(["Prowadnik przykręcić w zaznaczonych punktach."]))}</div>`;
  }
  // kołki boczne: mini Ø26 – U3 U4 (front +12, puszka O2, wkręty W3 W4); uzupełniający – U1 U2 (front +10, O1, W1 W2)
  function kolki() {
    if (mini()) return { t: "Zawias z puszką Ø26 mm", U: "U3 i U4", s: 12, os: 17.5, O: "O2", W: "O9 i O10" };      // v81: „+12” – przesunięcie osi puszki przez trzpienie U3 U4 (nie odsunięcie frontu)
    if (odp.kat === "uzup") return { t: "Zawias uzupełniający Blum 79T8500 – drugi front", U: "U1 i U2", s: 10, os: 12.5, O: "O1", W: "O7 i O8",
      wst: "Drugi front łączy się z pierwszym za pomocą zawiasu uzupełniającego. Jego prowadnik przykręcić do pierwszego frontu, a nie do korpusu. Otworów U1 i U2 używa się tylko przy wierceniu drugiego frontu." };
    return null;
  }
  // położenie otworów O29/O30 dla rysunku wyniku (jak w policz())
  function uOtw(u, pf) { const k = pf.prosty ? ["O15", "O17"].map(kd => S().otworRzedu(kd, u.odczytL, pf.kreska)) : ["O29", "O30"].map(kd => S().otworPrzymiara(kd, u.odczytL, pf.kreska)); return k.map(h => h[0] - 10).sort((a, b) => a - b); }

  // ---------- słupki (js/slupki.js) ----------
  const zOdp = (zm, fn) => { const st = odp; odp = Object.assign({}, st, zm); try { return fn(); } finally { odp = st; } };      // obliczenia dla jednego frontu słupka
  const SL = window.SLUPKI({ odp: () => odp, zOdp, DF: () => DF, P, IMG, pyt, mm, fmt, fmtU, r1, ostrz, info, duza, ol, maleLit, rozlozH, ilePodp, kodOdl, ustawPlytki, pfAkt, elemV, kolki, policz, scenaBaza, scenZawias, uOtw, nastawa, listaKresek, wiercenie, przelStrony, naPierwszyFront, naBlende });
  Object.assign(P, SL.P);
  ["kat", "front", "odstep"].forEach(n => { const st = IMG[n]; IMG[n] = (...a) => (slup() && SL.obrazek(n, ...a)) || st(...a); });

  // ---------- start z ekranu „Rodzaje okuć” ----------
  function wczytaj() { return DF ? Promise.resolve(DF) : fetch("dane/zawiasy.json", { cache: "no-cache" }).then(r => r.json()).then(d => (DF = d)); }
  function start() { wczytaj().then(() => { odp = { co: "zawiasy" }; A().resetHistorii(); A().idzDo(P.szafka); }); }
  const kZaw = document.querySelector('[data-grupa="zawiasy"]');
  if (kZaw) kZaw.onclick = start;

  // ?front=zawiasy | zawiasy-prowadnik | listwa-jednym (&wpuszczany, &lewe, &wynik) – od razu animacja (zrzuty, sprawdzanie)
  // stare: &pochwyt (720, front 755), &listwa (bok 738, front 755), &uch (780, front 773) – zawiasy 142
  // nowe (szkic v2): &bok=738&front=755&od=3&gora=142&dol=100 (front= z liczbą albo H=); &odg= – odległość od góry (minus = wystaje)
  const m = /[?&]front=(zawias[\w-]*|listwa[\w-]*)/.exec(location.search);
  if (m) wczytaj().then(() => {
    const typ = m[1], q = location.search, lp = k => { const x = new RegExp(`[?&](?:${k})=(-?\\d+(?:[.,]\\d+)?)`).exec(q); return x ? parseFloat(x[1].replace(",", ".")) : null; };
    odp = { co: "zawiasy", kat: "std", strona: /[?&]lewe/.test(q) ? "lewe" : "prawe", bok: 720, H: typ === "listwa-jednym" ? 406 : 713, od: 3, odlG: 100, odlD: 100,
      frontTyp: /[?&]wpuszczany/.test(q) ? "wpuszczany" : "nakladany", moc: /prowadnik/.test(typ) ? "prowadnik" : "zawias" };
    if (/[?&]pochwyt/.test(q)) Object.assign(odp, { H: 755, odlG: 142, odlD: 142 });
    else if (/[?&]listwa(?!-)/.test(q)) Object.assign(odp, { bok: 738, H: 755, odlG: 142, odlD: 142 });
    else if (/[?&]uch/.test(q)) Object.assign(odp, { bok: 780, H: 773, odlG: 142, odlD: 142 });
    [["bok", "bok"], ["H", "front|H"], ["od", "od"], ["odG", "odg"], ["odlG", "gora"], ["odlD", "dol"]].forEach(([kl, nz]) => { const v = lp(nz); if (v != null) odp[kl] = v; });
    { const m = /[?&]zaw=([\d.,;]+)/.exec(q); if (m) { odp.zaw = m[1].split(/[;,]/).map(Number); odp.n = odp.zaw.length; } }     // v77: &zaw=100;350;677 – zawiasy od dołu frontu (sprawdzanie)
    if (odp.odG == null) odp.odG = r1(odp.bok - odp.od - odp.H); else if (lp("front|H") == null) policzH();   // stare linki z &front= – margines od góry z wysokości frontu
    // plan v5: &szafka=dolna|gorna &pol=rowno|gora|dol &mini &n=3&z=100,500,900 (zawiasy od dołu frontu)
    const sp = k => { const x = new RegExp(`[?&]${k}=([\\w,.]+)`).exec(q); return x ? x[1] : null; };
    odp.szafka = sp("szafka") || (/[?&]gorna/.test(q) ? "gorna" : "dolna");
    odp.pol = sp("pol") || (odp.odG < 0 ? "gora" : odp.od < 0 ? "dol" : "rowno");
    if (/[?&]mini/.test(q)) odp.kat = "mini";
    const zs = sp("z"); if (zs) { odp.zaw = zs.split(",").map(Number).filter(v => v > 0); odp.n = odp.zaw.length; odp.odlD = odp.zaw[0]; odp.odlG = r1(odp.H - odp.zaw[odp.n - 1]); }
    else odp.n = lp("n") || (odp.zaw || []).length || 2;
    // etapy 3–6: &gr= &wienG= &wienD= &szcz= (wpuszczany; &wien= – oba wieńce, &od= – szczelina), &odmiana=narozna&etap=2 | &odmiana=wneka&rown=gtv|blum, &el=front, &prosty, słupek: &fr=600,600,800&przerwa=3
    odp.odmiana = sp("odmiana") || "zwykla"; odp.el = sp("el") || "korpus"; odp.prow = /[?&]prosty/.test(q) ? "prosty" : "krzyz";
    if (lp("gr") != null) odp.gr = lp("gr"); ["wien", "wienG", "wienD", "szcz"].forEach(k => { if (lp(k) != null) odp[k] = lp(k); });
    if (odp.odmiana === "narozna") { odp.etap = lp("etap") || 1; odp.kat = odp.etap === 2 ? "uzup" : "155"; if (odp.etap === 2) { odp.el = "front"; if (lp("bok") == null) { odp.bok = odp.H; if (lp("od") == null) odp.od = 0; odp.odG = r1(odp.bok - odp.H - odp.od); odp.pol = "obok"; } } }     // v111: link etapu 2 – pierwszy front = H
    if (odp.odmiana === "wneka") { odp.kat = "rown"; odp.prod = sp("rown") || "gtv"; if (lp("blenda") != null) odp.blenda = lp("blenda"); }
    if (odp.frontTyp === "wpuszczany" && odp.el !== "front") { odp.pol = "wp"; if (lp("od") == null) odp.od = szcz(); else if (lp("szcz") == null && !slup()) odp.szcz = odp.od; if (lp("odg") == null) odp.odG = r1(odp.bok - odp.H - odp.od - wien()); }
    if (sp("fr") || slup()) SL.zLinku(q);      // słupki: js/slupki.js
    const ek0 = (/[?&]ekran=([\w-]+)/.exec(q) || [])[1], ek = { "rodzaj-frontu": "frontTyp", zawias: odp.odmiana === "wneka" ? "prodRown" : "kat" }[ek0] || ek0;       // v117: &ekran=mocowanie | frontTyp | prodRown | szafka… – od razu dany ekran (sprawdzanie)
    A().resetHistorii(); A().idzDo(ek && typeof P[ek] === "function" ? P[ek] : P.wynik);
    if (!/[?&]wynik/.test(q) && !ek) A().pokazAnimacje((lp("krok") || 1) - 1);       // v118: &krok=N – od razu dany krok instrukcji
  });
  window.KREATOR_ZAWIASOW = { P, slupek: SL, scenZawias, scenProwadnik, odp: () => odp, ustaw: o => { odp = o; }, wczytaj, oblicz: () => {
    return { sz: szafka(), pf: pfAkt(), md: 0, q: policz(), slupek: slup() ? SL.dane() : null, kolki: !!kolki(), obok: obok(), ustaw: (os, pr) => ustawPlytki(os, pr) };
  } };     // v78: test/audyt-zawiasy.js
  // odświeżenie strony wraca na ten sam ekran (js/app.js, sessionStorage)
  if (window.APLIKACJA && window.APLIKACJA.kreator) window.APLIKACJA.kreator("zawiasy", { P, odp: () => odp, ustaw: o => { odp = o; }, wczytaj });
})();
