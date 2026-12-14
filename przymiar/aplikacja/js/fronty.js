// Dział SYSTEMY PODNOŚNIKÓW (wątek 01c): AVENTOS HK-S, HK top, HK-XS, HL top, HS top, HF top. Zawiasy od 13.12 w js/zawiasy.js.
// Ścieżka (karta 01c, 13.12): system → (ramię HL / wysokość korpusu HF) → „Mocowanie”: Podnośnik / Front
// → wynik: rysunek z pinami + „Instrukcja interaktywna”; „Inny wymiar” (podziałka) tylko małym linkiem.
// Pełny przyrząd = zawsze listwa 686 – pytanie „Czym pracujemy?” odpadło.
// Dane: dane/fronty.json (tylko tabela ustawień i źródła Blum). Pozycje otworów i bolców liczone z modelu listwy kątowej
// (FRONTY_SILNIK.otwor → js/modele.js). Silnik 3D: js/fronty-silnik.js. Ekrany i odtwarzacz: js/app.js (window.APLIKACJA).
(function () {
  "use strict";
  const fmt = v => { const n = Math.round(v); return isNaN(n) ? String(v) : String(n || 0); };     // v72 (Pan Adam): w meblarstwie pełne mm – bez połówek i dziesiątych (geometria bez zmian)
  const NAG = "Systemy podnośników";
  let DF = null, odp = {};

  // ---------- rysunki (SVG, ten sam styl co js/obrazki.js) ----------
  const OR = "#e8761b", ORJ = "#fff1e4", CZ = "#1a1a1a", SZ = "#8a837c", DREWNO = "#f6efe6", ALU = "#e3e6ea";
  const svg = (w, h, body, cls) => `<svg class="${cls || "mini"}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const svgV = (vb, body, cls) => `<svg class="${cls || "mini"}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  // płaskownik: rząd otworów O7–O14 = 37 + 32n od bazy (karta 03)
  const kodO = mm => "O" + (7 + Math.round((mm - 37) / 32));
  const r = (x, y, w, h, f, s, sw, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${rx ? ` rx="${rx}"` : ""}/>`;
  const l = (x1, y1, x2, y2, s, sw, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const c = (x, y, rr, f, s, sw) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.4}"/>`;
  const t = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,Arial" font-size="${(o && o.fs) || 11}" font-weight="${(o && o.fw) || 600}" fill="${(o && o.c) || CZ}" text-anchor="${(o && o.a) || "middle"}">${s}</text>`;
  const strz = (x, y1, y2, s) => { const k = s || OR; return l(x, y1, x, y2, k, 1.3) + `<path d="M${x - 3} ${y1 + 5} L${x} ${y1} L${x + 3} ${y1 + 5} M${x - 3} ${y2 - 5} L${x} ${y2} L${x + 3} ${y2 - 5}" fill="none" stroke="${k}" stroke-width="1.3"/>`; };


  const K3 = "#333", FR = "#f3e6d6", WN = "#e8dccb";
  const pg = (pts, f, st, sw, extra) => `<polygon points="${pts}" fill="${f}" stroke="${st || K3}" stroke-width="${sw || 1.3}"${extra ? " " + extra : ""}/>`;
  const AX = "0 0 80 68";
  // szafka wisząca bez nóżek w lekkiej aksonometrii (jak kafelek „Systemy podnośników” w index.html), wnętrze widoczne
  const WISZACA = pg("20,22 32,14 76,14 64,22", DREWNO) + pg("64,22 76,14 76,42 64,50", "#e3d3bf") + r(20, 22, 44, 28, WN, K3, 1.3);
  // podnośnik na prawym boku: przerywana linia (kafelki systemów) albo pełny pomarańczowy (Mocowanie – Podnośnik)
  const mech = (duzy, pelny) => duzy
    ? pg("65.5,24.5 73,19.5 73,30 65.5,35", pelny ? OR : "none", OR, 1.4, pelny ? "" : `stroke-dasharray="2.2 1.6"`)
    : pg("65.5,24.5 70.5,21.2 70.5,27.5 65.5,30.8", pelny ? OR : "none", OR, 1.4, pelny ? "" : `stroke-dasharray="2.2 1.6"`);
  const ramie = (x, y) => `<path d="M67 29 L${x} ${y}" stroke="${OR}" stroke-width="2.4" stroke-linecap="round"/>`;
  const uchwyt = (x1, x2, y) => `<path d="M${x1} ${y}h${x2 - x1}" stroke="${K3}" stroke-width="2"/>`;

  const IMG = {
    // ekran 1: szafka wisząca przodem, front lekko uchylony w ruchu danego systemu, podnośnik przerywaną linią na prawym boku
    sys(id) {
      let b = WISZACA, vb = AX;
      if (id === "hks" || id === "hktop" || id === "hkxs") {          // uchylna do góry (oś u góry frontu)
        b += mech(id === "hktop", false) + ramie(55, 31) + pg("20,22 64,22 46,40 2,40", FR) + uchwyt(18, 29, 36);
        if (id === "hkxs") b += c(28, 23.5, 1.8, OR, OR, 1) + c(56, 23.5, 1.8, OR, OR, 1);   // zawiasy klapy
      } else if (id === "hl") {                                       // podnoszona do góry, równolegle
        vb = "0 -16 80 84"; b += mech(true, false) + ramie(54, 6) + pg("16,-10 60,-10 60,16 16,16", FR) + uchwyt(32, 44, 12);
      } else if (id === "hs") {                                       // uchylno-podnoszona: w górę i lekko odchylona
        vb = "0 -16 80 84"; b += mech(true, false) + ramie(52, 8) + pg("18,-6 62,-6 52,16 8,16", FR) + uchwyt(24, 36, 13);
      } else if (id === "hf") {                                       // składana na pół
        b += mech(true, false) + ramie(54, 30) + pg("20,22 64,22 50,32 6,32", FR) + pg("6,32 50,32 58,46 14,46", FR) + uchwyt(14, 26, 43);
      }
      return svgV(vb, b);
    },
    // ekran „Mocowanie” – Podnośnik: otwarta szafka bez frontu, na prawym boku pomarańczowy mechanizm
    podnosnik() {
      let b = pg("20,22 32,14 76,14 64,22", DREWNO) + pg("64,22 76,14 76,42 64,50", "#e3d3bf") + r(20, 22, 44, 28, "#f8f2ea", K3, 1.3);
      b += pg("20,22 30,16 30,44 20,50", "#efe3d3", K3, 0.8) + pg("30,16 64,16 64,44 30,44", "#f3ebe0", K3, 0.6);
      b += mech(true, true) + ramie(54, 34);
      return svgV(AX, b);
    },
    // ekran „Mocowanie” – Front: front od wewnątrz, pomarańczowe punkty w górnych rogach
    front() {
      let b = pg("12,14 62,8 70,52 20,60", FR, K3, 1.4);
      [[19, 19.5], [55, 15]].forEach(([x, y]) => { b += c(x, y, 2.4, OR, OR) + c(x, y + 5.5, 2.4, OR, OR); });
      return svgV(AX, b);
    },
    // wynik „Podnośnik”: prawy bok korpusu od wewnątrz (przód po prawej), rzędy otworów od górnej krawędzi, kody O | wymiar
    wynikBok(bok) {
      const PX = 0.95, Wd = 300, x0 = 20, y0 = 34, maxY = Math.max(...bok.rzedy.map(q => q.odGory)), H = Math.max(150, maxY * PX + 50);
      const xp = x0 + Wd;                     // przednia krawędź boku
      let b = r(x0, y0, Wd, H, DREWNO, CZ, 1.6, 2);
      b += t(x0 + Wd / 2, y0 - 20, bok.odWienca ? "prawy bok od wewnątrz – wymiary od spodu wieńca górnego" : "prawy bok od wewnątrz – wymiary od górnej krawędzi", { fs: 11, c: SZ, fw: 500 });
      b += t(xp - 2, y0 + H + 14, "przednia krawędź →", { fs: 10, c: SZ, fw: 500, a: "end" });
      bok.rzedy.forEach((q, i) => {
        const y = y0 + q.odGory * PX;
        b += l(x0 + 4, y, xp, y, SZ, 0.8, "3 3");
        if (i === 0 || !bok.pion) b += strz(x0 + 14 + i * 46, y0, y, SZ) + t(x0 + 19 + i * 46, y0 + (y - y0) / 2 + 4, fmt(q.odGory), { fs: 11, fw: 800, c: CZ, a: "start" });
        bok.odPrzodu.forEach(d => { const x = xp - d * PX * 0.8; b += c(x, y, 3.4, OR, OR); });
      });
      bok.odPrzodu.forEach(d => {
        const x = xp - d * PX * 0.8, y = y0 + bok.rzedy[0].odGory * PX;
        b += t(x, y - 9, bok.pion ? fmt(d) : `${kodO(d)} | ${fmt(d)}`, { fs: 10.5, fw: 800, c: OR });
      });
      return svgV(`0 0 ${Wd + 40} ${H + y0 + 22}`, b, "rysunek");
    },
    // wynik „Front”: front od wewnątrz; HK – bolec (czarny, kod U) o górną krawędź, punkty O | wymiar; HL/HS/HF – linia wysokości
    wynikAventos(w) {
      const PX = 0.42, Wd = 250, x0 = 75, y0 = 34, H = 300 * PX + 30;
      let b = r(x0, y0, Wd, H, DREWNO, CZ, 1.6, 2) + t(x0 + Wd / 2, y0 - 20, "front klapy od wewnątrz – górna krawędź u góry", { fs: 11, c: SZ, fw: 500 });
      if (w.punkty) [0, 1].forEach(sd => {
        const hx = sd ? x0 + Wd : x0, sg = sd ? -1 : 1, x = hx + sg * w.odBoku * PX * 1.6;
        b += c(x + sg * 26, y0 - 5, 5, CZ, CZ, 1) + c(x + sg * 26, y0 - 5, 1.6, "#fff", "#fff", 0.5);
        if (sd === 0) b += t(x + 26 + 9, y0 - 1, w.bolec, { fs: 11, fw: 800, a: "start" });
        w.punkty.forEach(pk => { const y = y0 + pk.u * PX; b += c(x, y, 3, OR, OR); if (sd === 0) b += t(x + 10, y + 4, `${pk.kod} | ${fmt(pk.u)}`, { fs: 11, fw: 800, c: OR, a: "start" }); });
        b += t(x, y0 + H - 6, fmt(w.odBoku) + " od boku", { fs: 9.5, c: SZ, fw: 500 });
      });
      else { b += l(x0, y0 + w.wymiar * PX, x0 + Wd, y0 + w.wymiar * PX, OR, 1.6, "5 3"); b += t(x0 + Wd / 2, y0 + w.wymiar * PX - 6, `${fmt(w.wymiar)} mm od górnej krawędzi – otwory ⚠`, { fs: 11, fw: 700, c: OR }); }
      return svg(400, H + 46, b, "rysunek");
    },
  };
  // 14.12 (v59): obrazki szafek z modeli 3D Pana Adama (js/szafki-3d.js); bez WebGL – dotychczasowe rysunki
  const S3D = window.SZAFKI_3D;
  if (S3D) [["sys", S3D.aventos], ["podnosnik", S3D.podnosnik], ["front", S3D.aventosFront]]
    .forEach(([n, f]) => { const stary = IMG[n]; IMG[n] = (...a) => f(...a) || stary(...a); });

  // ---------- pomocnicze ----------
  const S = () => window.FRONTY_SILNIK;
  const A = () => window.APLIKACJA;
  function pyt(o) { A().pytanie(Object.assign({ naglowek: NAG }, o)); }
  const ostrz = s => `<div class="ostrz">⚠ ${s}</div>`;
  const info = s => `<div class="ostrz">ℹ ${s}</div>`;
  const maleLit = s => s.charAt(0).toLowerCase() + s.slice(1);

  // ułożenie listwy kątowej na krawędzi frontu dla otworu bolca (koniec L albo P listwy)
  // gora: true – bolec o górną krawędź; hak: 0 – krawędź v = 0 (zawiasy po prawej, patrząc z przodu), 1 – krawędź v = W
  function ulozenie(czesc, kod, H, gora, hak) {
    // front leży po stronie rosnącego x listwy, gdy (krawędź górna i hak 0) albo (dolna i hak 1) – wtedy krawędź frontu = oś bolca + promień
    const k = S().otwor(kod, czesc)[0], plus = gora === !hak, e = plus ? k.x + k.r : k.x - k.r;
    return { kat: { tryb: "kat", hak, x0: e, u0: gora ? 0 : H }, bolec: { x: k.x, y: k.y } };
  }
  // który koniec przyrządu pracuje: przy krawędzi v = 0 górny zawias robi L, dolny P; przy v = W odwrotnie (lustro)
  const koniecDla = (gora, hak) => (gora ? !hak : !!hak) ? "L" : "P";
  function uFF(kat, x) { return kat.hak ? kat.u0 - (x - kat.x0) : x - kat.x0 + kat.u0; }


  // ---------- scenariusz: AVENTOS HK-S / HK top / HK-XS (otwory na listwie kątowej) ----------
  function scenAventosKat(sys) {
    const H = DF.wspolne.frontKlapa.H, W = DF.wspolne.frontKlapa.W, listwa = true;     // pełny przyrząd = zawsze listwa 686
    // strona 1: koniec L przy krawędzi v = W (hak 1), strona 2: koniec P przy krawędzi v = 0 (hak 0)
    const s1 = ulozenie("L", sys.kolki, H, true, 1), s2 = ulozenie("P", sys.kolki, H, true, 0);
    const kody = sys.punkty === "HK" ? ["O6", "O5"] : ["O4", "O3"];
    const pts = cz => S().otwor(sys.punkty, cz).sort((a, b) => cz === "L" ? a.x - b.x : b.x - a.x).map((h, i) => ({ x: h.x, y: h.y, kod: kody[i] }));
    const p1 = pts("L"), p2 = pts("P");
    const u = p1.map(h => uFF(s1.kat, h.x)).sort((a, b) => a - b);
    const kroki = [], K = o => kroki.push(o);
    const nazwa1 = listwa ? "listwy kątowe" : "listwę kątową lewą";
    K({ tekst: listwa ? "Do pracy potrzebne są obie listwy kątowe skręcone razem." : "Do pracy potrzebna jest listwa kątowa lewa. Pierwszą stronę frontu wykonuje się listwą kątową lewą, drugą listwą kątową prawą.",
      stan: { kat: Object.assign({ czesc: listwa ? "listwa" : "L", on: 0, obok: 1 }, s1.kat) }, podswietl: [listwa ? "listwa" : "L"], widok: { kf: [s1.bolec.x, 20], odl: 600 } });
    K({ tekst: `Bolec wkłada się w otwór ${sys.kolki}.`, stan: { bolce: [{ on: 1 }] }, otwory: [{ x: s1.bolec.x, y: s1.bolec.y, kod: sys.kolki, duzy: true }], podswietl: ["bolec0"], widok: { kf: [s1.bolec.x, 20], odl: 420 } });
    K({ tekst: `${nazwa1.charAt(0).toUpperCase() + nazwa1.slice(1)} przykłada się do frontu klapy grubym ramieniem do bocznej krawędzi; bolec opiera się o górną krawędź frontu.`,
      stan: { kat: { on: 1, obok: 0 } }, podswietl: [listwa ? "listwa" : "L"], widok: { u: 120, v: W - 70, odl: 560 }, napisy: [{ t: "bolec o górną krawędź", u: 0, v: W - s1.bolec.y, w: 12 }] });
    K({ tekst: `Punktakiem zaznacza się 2 otwory ${kody.join(" i ")}${sys.id === "hkxs" ? " pod podnośnik AVENTOS HK-XS (nie zawias do drzwi)" : ""}: ${fmt(u[0])} i ${fmt(u[1])} mm od górnej krawędzi, ${fmt(sys.odBoku)} mm od boku frontu.`, punktuj: p1, widok: { u: u[0] + 16, v: W - 40, odl: 380 } });
    if (listwa) {
      K({ tekst: `Listwę podnosi się i obraca. Bolec przekłada się w otwór ${sys.kolki} na drugim końcu.`, stan: { kat: Object.assign({ on: 0 }, s2.kat), bolce: [{ on: 0 }, { on: 1 }] },
        otwory: [{ x: s2.bolec.x, y: s2.bolec.y, kod: sys.kolki, duzy: true }], podswietl: ["bolec1"], widok: { kf: [s2.bolec.x, 20], odl: 520 } });
    } else {
      K({ tekst: `Listwę kątową lewą zdejmuje się. W listwę kątową prawą wkłada się bolec, w otwór ${sys.kolki}.`, stan: { kat: Object.assign({ czesc: "P", on: 0, obok: 1 }, s2.kat), bolce: [{ on: 0 }, { on: 1 }] },
        otwory: [{ x: s2.bolec.x, y: s2.bolec.y, kod: sys.kolki, duzy: true }], podswietl: ["P", "bolec1"], widok: { kf: [s2.bolec.x, 20], odl: 520 } });
    }
    K({ tekst: `${listwa ? "Listwy kątowe przykłada" : "Listwę kątową prawą przykłada"} się do drugiej bocznej krawędzi frontu, bolcem do górnej krawędzi.`, stan: { kat: { on: 1, obok: 0 } },
      podswietl: [listwa ? "listwa" : "P"], widok: { u: 120, v: 70, odl: 560 }, napisy: [{ t: "bolec o górną krawędź", u: 0, v: s2.bolec.y, w: 12 }] });
    K({ tekst: `Punktakiem zaznacza się 2 otwory ${kody.join(" i ")} po drugiej stronie, symetrycznie.`, punktuj: p2, widok: { u: u[0] + 16, v: 40, odl: 380 } });
    K({ tekst: `Przyrząd zdejmuje się. Cztery punkty mocowania frontu ${sys.nazwa} są zaznaczone, po 2 z każdej strony.`, stan: { kat: { on: 0, obok: 1 }, bolce: [{ on: 0 }, { on: 0 }] }, widok: {} });
    return { silnik: "FRONTY_SILNIK", front: { H, W }, bolce: [s1.bolec, s2.bolec], kroki, wynik: { punkty: p1.map(h => ({ u: uFF(s1.kat, h.x), kod: h.kod })).sort((a, b) => a.u - b.u), odBoku: sys.odBoku, bolec: sys.kolki },
      film: { url: DF.film.url, spr: DF.film.spr, opis: "film Blum – w przygotowaniu" },
      koniec: `Punkty mocowania frontu są zaznaczone. Mocowanie frontu ${sys.nazwa} przykręca się według instrukcji Blum.` };
  }

  // ---------- scenariusz: AVENTOS HL / HS / HF (listwa kątowa + płaskownik, odczyt z tabeli) ----------
  function scenAventosPlk(sys, war) {
    const H = DF.wspolne.frontKlapa.H, W = DF.wspolne.frontKlapa.W;
    const kat = { czesc: "L", tryb: "plk", hak: 0, x0: 10, u0: 0 };
    const kroki = [], K = o => kroki.push(o);
    K({ tekst: "Do pracy potrzebne są listwa kątowa lewa i płaskownik.", stan: { kat: Object.assign({ on: 0, obok: 1 }, kat) }, podswietl: ["L"], widok: { kf: [60, 20], odl: 700 } });
    K({ tekst: "Bolec wkłada się w otwór bolca na końcu L, od wewnętrznej strony kąta, przez cienkie ramię.", stan: { bolecPlk: { on: 1 } }, podswietl: ["bolecPlk"], widok: { kf: [10, 0], odl: 360 } });
    K({ tekst: "Listwę kątową przykłada się cienkim ramieniem do bocznej krawędzi frontu. Bolec opiera się o górną krawędź frontu; to położenie jest zerem.",
      stan: { kat: { on: 1, obok: 0 } }, podswietl: ["L"], widok: { u: 60, v: 30, odl: 520 }, napisy: [{ t: "bolec o górną krawędź", u: 0, v: 3, w: 10 }] });
    K({ tekst: `Płaskownik zakłada się i przesuwa tak, aby otwór pomiarowy wskazywał na podziałce listwy kątowej odczyt ${fmt(war.odczyt)}. Następnie dokręca się motylki.`,
      stan: { plk: { on: 1, s: war.odczyt } }, podswietl: ["plk"], odczyt: fmt(war.odczyt), widok: { u: war.wymiar, v: 60, odl: 520 } });
    K({ tekst: `Płaskownik leży teraz ${fmt(war.wymiar)} mm od górnej krawędzi frontu – tyle podaje Blum dla ${sys.nazwa}${war.t.startsWith("Ramię") ? ", " + maleLit(war.t) : ""}.`,
      podswietl: ["plk"], widok: { u: war.wymiar, v: 120, odl: 640 }, uwaga: DF.uwagaPlk });
    return { silnik: "FRONTY_SILNIK", front: { H, W }, bolce: [], plaskownik: true, kroki, wynik: { wymiar: war.wymiar },
      film: { url: DF.film.url, spr: DF.film.spr, opis: "film Blum – w przygotowaniu" },
      koniec: "Przyrząd jest ustawiony na wysokość z katalogu Blum. Które otwory punktować – do potwierdzenia." };
  }

  // ---------- pytania ----------
  const sysAkt = () => DF.aventos.find(x => x.id === odp.av);
  const warAkt = () => { const a = sysAkt(); return a.warianty ? a.warianty.find(x => x.id === odp.war) || a.warianty[0] : null; };
  const bokAkt = () => { const a = sysAkt(), w = warAkt(); return (w && w.bok) || a.bok; };
  // po podnośniku i ewentualnym wariancie: zawsze ekran „Mocowanie”
  const kafle = () => document.querySelectorAll("#p-guziki .duzy").forEach(e => e.classList.add("kafel"));   // dwa kafelki obok siebie (app.css)
  const P = {
    // --- ekran 1: system ---
    aventos() {
      pyt({ tytul: "Systemy podnośników", wybrany: odp.av,
        guziki: DF.aventos.map(a => ({ t: a.nazwa, s: a.s, img: IMG.sys(a.id), v: a.id, ust: () => { if (odp.av !== a.id) { delete odp.war; delete odp.moc; } odp.av = a.id; } })),
        dalej: () => { const a = sysAkt(); if (a.warianty && a.warianty.length > 1) A().idzDo(P.wariant); else { odp.war = a.warianty ? a.warianty[0].id : undefined; A().idzDo(P.mocowanie); } } });
    },
    // --- ekran 2: tylko HL top (ramię) i HF top (wysokość korpusu) ---
    wariant() {
      const a = sysAkt(), hf = a.id === "hf";
      pyt({ tytul: hf ? "Wysokość korpusu" : "Ramię podnośnika", opis: hf ? "Wymiar zewnętrzny boku szafki." : "Numer ramienia jest na opakowaniu podnośnika (katalog Blum).", wybrany: odp.war,
        guziki: a.warianty.map(w => ({ t: hf ? w.t.replace("Korpus ", "") : w.t.replace("Ramię ", ""), s: hf ? `front ${fmt(w.wymiar)} mm od górnej krawędzi` : `otwory frontu ${fmt(w.wymiar)} mm od górnej krawędzi`, img: IMG.sys(a.id), v: w.id, ust: () => { odp.war = w.id; } })),
        dalej: () => A().idzDo(P.mocowanie) });
    },
    // --- ekran 3: Mocowanie – Podnośnik / Front (nazwy kafelków do potwierdzenia przez Pana Adama) ---
    mocowanie() {
      pyt({ tytul: "Mocowanie", wybrany: odp.moc, guziki: [
        { t: "Podnośnik", s: "otwory w boku korpusu", img: IMG.podnosnik(), v: "podnosnik", ust: () => { odp.moc = "podnosnik"; } },
        { t: "Front", s: "otwory mocowania frontu klapy", img: IMG.front(), v: "front", ust: () => { odp.moc = "front"; } }],
        dalej: () => A().idzDo(P.wynik) });
      kafle();
    },
    // --- wyjątek: inny wymiar frontu na podziałce (mały link na wyniku) ---
    inny() {
      pyt({ tytul: "Inny wymiar", opis: "Tylko dla nietypowego frontu. Przyrząd ustawia się wtedy na podziałce, nie na pinach.", guziki: [], wybrany: odp.inny,
        pola: { etykiety: ["Od górnej krawędzi frontu do otworów (mm)"], min: 20, max: 300, wartosci: () => odp.inny != null ? [odp.inny] : null, zapisz: v => { odp.inny = v[0]; } },
        dalej: () => A().idzDo(P.wynikInny) });
    },
    wynikInny() { P.wynik(true); },
    // --- wynik: rysunek z pinami + „Instrukcja interaktywna” (przycisk w js/app.js) ---
    wynik(inny) {
      const a = sysAkt(), war = warAkt();
      let scen, h = "", bezInstr = false;
      const nazwa = `<b>${a.nazwa}</b>${war && a.warianty.length > 1 ? " · " + maleLit(war.t) : ""}`;
      const link = `<p class="sz-inny"><a href="#" id="pd-inny">Inny wymiar (podziałka)</a></p>`;
      if (odp.moc === "podnosnik") {
        const bok = bokAkt(); bezInstr = true;
        scen = { silnik: "FRONTY_SILNIK", kroki: [], film: { url: DF.film.url, spr: DF.film.spr, opis: "film Blum – w przygotowaniu" } };
        h += `<div class="rys">${IMG.wynikBok(bok)}<p class="podpis">Pomarańczowe kółka to otwory pod podnośnik. Kod O oznacza otwór płaskownika, przez który się punktuje; liczba oznacza odległość od przedniej krawędzi boku.</p></div>`;
        h += `<div class="karta">${nazwa} · podnośnik · bok korpusu</div>`;
        if (bok.pion) h += `<div class="karta"><h2>Dwa otwory jeden nad drugim</h2>${fmt(bok.odPrzodu[0])} mm od przedniej krawędzi boku: górny ${fmt(bok.rzedy[0].odGory)} mm pod wieńcem, drugi ${fmt(bok.rzedy[1].odGory - bok.rzedy[0].odGory)} mm niżej.<br><small>Źródło: ${bok.skad}.</small></div>`;
        else bok.rzedy.forEach((q, i) => {
          h += `<div class="karta"><h2>${bok.rzedy.length > 1 ? (i ? "Rząd dolny" : "Rząd górny") + " – " : ""}${fmt(q.odGory)} mm od górnej krawędzi boku</h2>Wysokość: ${q.ustal}.<br>W płaskowniku punktuje się otwory: ${bok.odPrzodu.map(d => `<b>${kodO(d)} | ${fmt(d)}</b>`).join(" · ")} od przedniej krawędzi.${i === bok.rzedy.length - 1 ? `<br><small>Źródło: ${bok.skad}.</small>` : ""}</div>`;
        });
        h += `<div class="karta"><h2>Drugi bok</h2>Te same wymiary – lustrzanie.</div>`;
        h += info(DF.uwagaBok);
        if (bok.uwaga || !bok.spr) h += ostrz(bok.uwaga || "Wymiary do potwierdzenia.");
      } else if (a.typ === "kat" && !inny) {
        scen = scenAventosKat(a); const w = scen.wynik;
        h += `<div class="rys">${IMG.wynikAventos(w)}<p class="podpis">Czarne kółko to bolec ${a.kolki} oparty o górną krawędź frontu. Pomarańczowe kropki to punkty mocowania frontu – po dwa z każdej strony, symetrycznie.</p></div>` + link;
        h += `<div class="karta">${nazwa} · mocowanie frontu · dwie listwy kątowe skręcone razem (686)</div>`;
        h += `<div class="karta"><h2>Pierwsza strona frontu</h2>Listwa koniec L; bolec w otworze <b>${a.kolki}</b> opiera się o górną krawędź frontu. Punktuje się ${w.punkty.map(pk => `<b>${pk.kod} | ${fmt(pk.u)}</b>`).join(" i ")} mm od górnej krawędzi, ${fmt(a.odBoku)} mm od boku.</div>`;
        h += `<div class="karta"><h2>Druga strona frontu</h2>Ta sama listwa obrócona, koniec P, bolec w otworze <b>${a.kolki}</b>. Te same otwory – symetrycznie.<br><small>Źródło: ${a.skad}.</small></div>`;
        if (a.wyjasnienie) h = info(a.wyjasnienie) + h;
        if (a.uwaga) h += ostrz(a.uwaga);
      } else {
        const wr = inny ? { t: "Inny wymiar", wymiar: odp.inny, bolec: 1, odczyt: odp.inny + 10 } : war;
        scen = scenAventosPlk(a, wr);
        h += `<div class="rys">${IMG.wynikAventos(scen.wynik)}</div>` + (inny ? "" : link);
        h += `<div class="karta">${nazwa} · mocowanie frontu${inny ? " · inny wymiar" : ""}</div>`;
        h += `<div class="karta"><h2>Ustawienie</h2>Listwa kątowa lewa przylega cienkim ramieniem do bocznej krawędzi frontu, bolec ${wr.bolec} opiera się o górną krawędź frontu. Płaskownik na odczycie <b>${fmt(wr.odczyt)}</b> – to ${fmt(wr.wymiar)} mm od górnej krawędzi.<br><small>${inny ? "Wymiar wpisany ręcznie – wyjątek, podziałka zamiast pinów." : `Źródło: ${a.skad}; odczyt według tabeli ustawień (koniec L do góry).`}</small></div>`;
        h += a.typ === "plk" ? ostrz(DF.uwagaPlk) : info(`Otwory frontu ${a.nazwa}: dwa w rozstawie 32 mm, ${fmt(a.odBoku)} mm od boku frontu.`);
        if (a.typ === "plk") h += info("Na froncie tych podnośników piny nie pasują – wysokości z katalogu leżą zbyt blisko siebie i innych pinów. Zostaje podziałka.");
      }
      wynikBezInstrukcji = bezInstr;
      A().pokazWynik({ naglowek: NAG, html: h, scen });
      const ln = document.getElementById("pd-inny");
      if (ln) ln.onclick = e => { e.preventDefault(); A().idzDo(P.inny); };
    },
  };

  // „Podnośnik” nie ma jeszcze instrukcji interaktywnej (przyrząd na bok czeka na akceptację) – chowamy przycisk,
  // a przy następnym pokazaniu wyniku (dowolny dział) przywracamy. Wpis w karcie 01 o opcję w APLIKACJA.pokazWynik.
  let wynikBezInstrukcji = false;
  const ekrW = document.getElementById("ekr-wynik"), wStart = document.getElementById("w-start");
  if (ekrW && wStart) new MutationObserver(() => { if (!ekrW.hidden) { wStart.disabled = wynikBezInstrukcji; wStart.style.display = wynikBezInstrukcji ? "none" : ""; wynikBezInstrukcji = false; } })
    .observe(ekrW, { attributes: true, attributeFilter: ["hidden"] });

  // ---------- start z ekranu głównego ----------
  function wczytaj() { return DF ? Promise.resolve(DF) : fetch("dane/fronty.json", { cache: "no-cache" }).then(r => r.json()).then(d => (DF = d)); }
  // szkielet 13.12: kafelek „Systemy podnośników”; zawiasy od 13.12 w js/zawiasy.js (wątek 01b)
  function start() { wczytaj().then(() => { odp = { co: "aventos" }; A().resetHistorii(); A().idzDo(P.aventos); }); }
  const kPod = document.querySelector('[data-grupa="podnosniki"]');
  if (kPod) kPod.onclick = start;

  // ?front=hks | hktop | hkxs | hl | hs | hf (&podnosnik, &wynik) – od razu wynik / animacja; ?front=zawiasy… obsługuje js/zawiasy.js
  const m = /[?&]front=([\w-]+)/.exec(location.search);
  if (m && !/^(zawias|listwa)/.test(m[1])) wczytaj().then(() => {
    const typ = m[1], q = location.search;
    const a = DF.aventos.find(x => x.id === typ) || DF.aventos[0];
    odp = { co: "aventos", av: a.id, war: a.warianty ? a.warianty[0].id : undefined, moc: /[?&]podnosnik/.test(q) ? "podnosnik" : "front" };
    A().resetHistorii(); A().idzDo(P.wynik);
    if (!/[?&](wynik|podnosnik)/.test(q)) A().pokazAnimacje();
  });
  window.KREATOR_FRONTOW = { P, odp: () => odp };
  // odświeżenie strony wraca na ten sam ekran kreatora (js/app.js, sessionStorage)
  if (window.APLIKACJA && window.APLIKACJA.kreator) window.APLIKACJA.kreator("fronty", { P, odp: () => odp, ustaw: o => { odp = o; }, wczytaj });
})();
