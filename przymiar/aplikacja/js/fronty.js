// Kreator FRONTÓW: zawiasy Blum CLIP top i mocowanie frontu AVENTOS (HK-S, HK top, HK-XS, HL, HS, HF).
// Dane: dane/fronty.json (tylko tabela ustawień i źródła Blum). Pozycje otworów i bolców liczone z modelu kątownika
// (FRONTY_SILNIK.otwor → js/modele.js). Silnik 3D: js/fronty-silnik.js. Ekrany i odtwarzacz: js/app.js (window.APLIKACJA).
(function () {
  "use strict";
  const fmt = v => (Math.round(v * 10) / 10).toString().replace(".", ",");
  let NAG = "Zawiasy";       // etykieta działu nad tytułem: „Zawiasy” albo „Systemy podnośników” (szkielet 13.12)
  let DF = null, odp = {};

  // ---------- rysunki (SVG, ten sam styl co js/obrazki.js) ----------
  const OR = "#e8761b", ORJ = "#fff1e4", CZ = "#1a1a1a", SZ = "#8a837c", DREWNO = "#f6efe6", ALU = "#e3e6ea";
  const svg = (w, h, body, cls) => `<svg class="${cls || "mini"}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const r = (x, y, w, h, f, s, sw, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${rx ? ` rx="${rx}"` : ""}/>`;
  const l = (x1, y1, x2, y2, s, sw, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const c = (x, y, rr, f, s, sw) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.4}"/>`;
  const t = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,Arial" font-size="${(o && o.fs) || 11}" font-weight="${(o && o.fw) || 600}" fill="${(o && o.c) || CZ}" text-anchor="${(o && o.a) || "middle"}">${s}</text>`;
  const strz = (x, y1, y2, s) => { const k = s || OR; return l(x, y1, x, y2, k, 1.3) + `<path d="M${x - 3} ${y1 + 5} L${x} ${y1} L${x + 3} ${y1 + 5} M${x - 3} ${y2 - 5} L${x} ${y2} L${x + 3} ${y2 - 5}" fill="none" stroke="${k}" stroke-width="1.3"/>`; };

  const IMG = {
    zawias() {     // front od wewnątrz z dwoma puszkami
      let b = r(30, 6, 44, 84, DREWNO, CZ, 1.8, 2);
      [24, 72].forEach(y => { b += c(40, y, 7, "#fff", OR, 2.2) + c(49, y - 7, 1.6, OR, OR) + c(49, y + 7, 1.6, OR, OR) + r(16, y - 3, 22, 6, ALU, CZ, 1.2, 1.5); });
      return svg(100, 96, b);
    },
    aventos(typ) { // bok szafki z klapą i kierunkiem otwierania
      let b = r(20, 30, 60, 60, DREWNO, CZ, 1.6) + l(20, 30, 80, 30, CZ, 2);
      const arc = (d) => `<path d="${d}" fill="none" stroke="${OR}" stroke-width="2" stroke-dasharray="4 3"/>`;
      if (typ === "plk") b += r(82, 4, 6, 56, ORJ, OR, 2.2) + arc("M86 60 Q 96 34 86 8");
      else b += r(82, 30, 6, 56, ORJ, OR, 2.2) + arc("M86 86 Q 110 40 50 10") + r(30, 4, 56, 6, "#fafafa", SZ, 1, 1);
      return svg(110, 96, b);
    },
    kat(st) {      // kąt otwarcia: korpus z góry + drzwi otwarte o st stopni
      const cx = 30, cy = 70, L = 52, a = (180 - st) * Math.PI / 180;
      let b = r(8, 70, 22, 22, DREWNO, CZ, 1.4) + r(30, 70, 62, 4, DREWNO, SZ, 1);
      b += l(cx, cy, cx + L, cy, SZ, 1, "3 3");
      b += l(cx, cy, cx + L * Math.cos(Math.PI - a), cy - L * Math.sin(Math.PI - a), OR, 4);
      b += `<path d="M${cx + 22} ${cy} A 22 22 0 ${st > 180 ? 1 : 0} 0 ${cx + 22 * Math.cos(Math.PI - a)} ${cy - 22 * Math.sin(Math.PI - a)}" fill="none" stroke="${OR}" stroke-width="1.4"/>`;
      b += t(76, 26, st + "°", { fs: 16, fw: 800, c: OR });
      return svg(100, 96, b);
    },
    strona(s) {    // drzwi od przodu, zawiasy po lewej albo po prawej
      let b = r(26, 6, 48, 84, DREWNO, CZ, 1.8, 2);
      const x = s === "prawe" ? 68 : 32;
      [20, 76].forEach(y => b += r(x - 3, y - 6, 6, 12, OR, OR, 1, 1.5));
      b += l(s === "prawe" ? 34 : 66, 40, s === "prawe" ? 34 : 66, 56, SZ, 3);
      b += t(50, 98, "widok z przodu", { fs: 9, c: SZ, fw: 500 });
      return svg(100, 102, b);
    },
    odleglosc(mm) { // narożnik frontu z wymiarem do osi puszki
      let b = r(30, 10, 60, 84, DREWNO, CZ, 1.6);
      const y = 10 + mm * 0.28;
      b += c(46, y, 7, "#fff", OR, 2.2) + l(20, y, 40, y, SZ, 0.8, "2 2") + strz(22, 10, y);
      b += t(64, y + 4, mm, { fs: 13, fw: 800, c: OR, a: "start" });
      return svg(100, 96, b);
    },
    przyrzad(typ) { // kątownik pojedynczy albo listwa na froncie
      let b = r(34, 4, 40, 90, DREWNO, CZ, 1.4, 2);
      if (typ === "listwa") b += r(22, 0, 14, 96, ALU, CZ, 1.4) + l(22, 48, 36, 48, CZ, 1.2) + c(29, 6, 2.6, OR, OR) + c(29, 90, 2.6, OR, OR);
      else b += r(22, 0, 14, 50, ALU, CZ, 1.4) + c(29, 6, 2.6, OR, OR);
      b += t(64, 98, typ === "listwa" ? "dwa kątowniki" : "jeden kątownik", { fs: 9, c: SZ, fw: 500 });
      return svg(100, 102, b);
    },
    // wynik – front z zaznaczonymi otworami i wymiarami (rysunek do podsumowania)
    wynikZawiasy(w) {
      const PX = Math.min(0.42, 300 / w.H), Wd = 160, x0 = 120, y0 = 24, H = w.H * PX;
      const hx = w.hak ? x0 + Wd : x0, sg = w.hak ? -1 : 1;
      let b = r(x0, y0, Wd, H, DREWNO, CZ, 1.6, 2) + t(x0 + Wd / 2, y0 - 8, "front od wewnątrz", { fs: 11, c: SZ, fw: 500 });
      w.zaw.forEach((z, i) => {
        const y = y0 + z.u * PX, x = hx + sg * 22.5 * PX * 2.2;
        b += c(x, y, 35 / 2 * PX * 2.2, "#fff", OR, 2.2) + c(hx + sg * 32 * PX * 2.2, y - 22.5 * PX * 1.6, 1.8, OR, OR) + c(hx + sg * 32 * PX * 2.2, y + 22.5 * PX * 1.6, 1.8, OR, OR);
        const dx = w.hak ? x0 + Wd + 26 : x0 - 26;
        b += l(w.hak ? x0 + Wd : dx, y, w.hak ? dx : x0, y, SZ, 0.8, "3 2");
        b += strz(dx, i === 0 ? y0 : y, i === 0 ? y : y0 + H);
        b += t(dx + (w.hak ? 8 : -8), (i === 0 ? (y0 + y) / 2 : (y + y0 + H) / 2) + 4, fmt(i === 0 ? z.u : w.H - z.u), { fs: 13, fw: 800, c: OR, a: w.hak ? "start" : "end" });
      });
      b += t(x0 + Wd / 2, y0 + H + 18, `wysokość frontu ${fmt(w.H)} mm`, { fs: 11, c: SZ, fw: 500 });
      return svg(400, H + 50, b, "rysunek");
    },
    wynikAventos(w) {
      const PX = 0.42, Wd = 250, x0 = 75, y0 = 24, H = 300 * PX + 30;
      let b = r(x0, y0, Wd, H, DREWNO, CZ, 1.6, 2) + t(x0 + Wd / 2, y0 - 8, "front klapy od wewnątrz – górna krawędź u góry", { fs: 11, c: SZ, fw: 500 });
      if (w.punkty) [0, 1].forEach(sd => {
        const hx = sd ? x0 + Wd : x0, sg = sd ? -1 : 1, x = hx + sg * w.odBoku * PX * 1.6;
        w.punkty.forEach((u, i) => { const y = y0 + u * PX; b += c(x, y, 3, OR, OR); if (sd === 0) b += t(x + 10, y + 4, fmt(u), { fs: 11, fw: 800, c: OR, a: "start" }); });
        b += t(x, y0 + H - 6, fmt(w.odBoku) + " od boku", { fs: 9.5, c: SZ, fw: 500 });
      });
      else { b += l(x0, y0 + w.wymiar * PX, x0 + Wd, y0 + w.wymiar * PX, OR, 1.6, "5 3"); b += t(x0 + Wd / 2, y0 + w.wymiar * PX - 6, `${fmt(w.wymiar)} mm od górnej krawędzi – otwory ⚠`, { fs: 11, fw: 700, c: OR }); }
      return svg(400, H + 36, b, "rysunek");
    },
  };

  // ---------- pomocnicze ----------
  const S = () => window.FRONTY_SILNIK;
  const A = () => window.APLIKACJA;
  function pyt(o) { A().pytanie(Object.assign({ naglowek: NAG }, o)); }
  const ostrz = s => `<div class="ostrz">⚠ ${s}</div>`;
  const info = s => `<div class="ostrz">ℹ ${s}</div>`;
  const maleLit = s => s.charAt(0).toLowerCase() + s.slice(1);

  // ułożenie kątownika na krawędzi frontu dla otworu bolca (koniec L albo P listwy)
  // gora: true – bolec o górną krawędź; hak: 0 – krawędź v = 0 (zawiasy po prawej, patrząc z przodu), 1 – krawędź v = W
  function ulozenie(czesc, kod, H, gora, hak) {
    // front leży po stronie rosnącego x listwy, gdy (krawędź górna i hak 0) albo (dolna i hak 1) – wtedy krawędź frontu = oś bolca + promień
    const k = S().otwor(kod, czesc)[0], plus = gora === !hak, e = plus ? k.x + k.r : k.x - k.r;
    return { kat: { tryb: "kat", hak, x0: e, u0: gora ? 0 : H }, bolec: { x: k.x, y: k.y } };
  }
  // który koniec przyrządu pracuje: przy krawędzi v = 0 górny zawias robi L, dolny P; przy v = W odwrotnie (lustro)
  const koniecDla = (gora, hak) => (gora ? !hak : !!hak) ? "L" : "P";
  function uFF(kat, x) { return kat.hak ? kat.u0 - (x - kat.x0) : x - kat.x0 + kat.u0; }

  // ---------- scenariusz: zawiasy ----------
  function scenZawiasy() {
    const Z = DF.zawiasy, hak = odp.strona === "lewe" ? 1 : 0, H = odp.H, W = DF.wspolne.frontDrzwi.W, d = odp.odl;
    const kod = Z.odleglosci.find(o => o.mm === d).kod, listwa = odp.przyrzad === "listwa";
    const gor = ulozenie(koniecDla(true, hak), kod, H, true, hak), dol = ulozenie(koniecDla(false, hak), kod, H, false, hak);
    const cz = { g: koniecDla(true, hak), d: koniecDla(false, hak) };
    const otw = (cze) => [S().otwor("A", cze)[0]].concat(S().otwor("B", cze)).map((h, i) => ({ x: h.x, y: h.y, kod: i ? "O1 wkręt" : "O1 puszka" }));
    const pG = otw(cz.g), pD = otw(cz.d);
    const vOf = y => hak ? W - y : y;
    const cupG = { u: uFF(gor.kat, pG[0].x), v: vOf(pG[0].y) }, cupD = { u: uFF(dol.kat, pD[0].x), v: vOf(pD[0].y) };
    const wkr = (kat, p) => p.slice(1).map(h => ({ u: uFF(kat, h.x), v: vOf(h.y) }));
    const jednym = listwa && Math.abs((dol.kat.x0 - gor.kat.x0) * (hak ? -1 : 1) - H) < 0.6;   // listwa: oba bolce naraz
    const bolce = [gor.bolec, dol.bolec];
    const nazwa = listwa ? "listwę" : `kątownik ${cz.g}`;
    const czesc = listwa ? "listwa" : cz.g;
    const strTxt = hak ? "lewej" : "prawej";
    const kroki = [];
    const K = (o) => kroki.push(o);
    const kat0 = Object.assign({ czesc, on: 0, obok: 1 }, gor.kat);
    K({ tekst: listwa ? "Weź listwę – dwa kątowniki skręcone razem." : `Weź kątownik ${cz.g}. Górny zawias drzwi z zawiasami po ${strTxt} stronie robi kątownik ${cz.g}.`,
      stan: { kat: kat0 }, podswietl: [listwa ? "listwa" : cz.g], widok: { kf: [gor.bolec.x, 20], odl: 700 } });
    if (jednym) {
      K({ tekst: `Włóż bolce w otwory ${kod} na obu końcach listwy. To odległość ${d} mm od górnej i od dolnej krawędzi frontu.`,
        stan: { bolce: [{ on: 1 }, { on: 1 }] }, otwory: bolce.map(b => ({ x: b.x, y: b.y, kod, duzy: true })), podswietl: ["bolec0", "bolec1"], widok: { kf: [gor.bolec.x, 20], odl: 900 } });
      K({ tekst: "Połóż listwę na froncie: grube ramię dociśnij do bocznej krawędzi frontu, bolce do górnej i dolnej krawędzi.",
        stan: { kat: { on: 1, obok: 0 } }, podswietl: ["listwa"], widok: {} });
      K({ tekst: "Punktakiem zaznacz otwory O1 przy obu końcach listwy: środek puszki i dwa otwory na wkręty – górny i dolny zawias naraz.",
        punktuj: pG.concat(pD), widok: {}, czas: 700 });
    } else {
      K({ tekst: `Włóż bolec w otwór ${kod}. To odległość ${d} mm od górnej krawędzi frontu do środka puszki zawiasu.`,
        stan: { bolce: [{ on: 1 }] }, otwory: [{ x: gor.bolec.x, y: gor.bolec.y, kod, duzy: true }], podswietl: ["bolec0"], widok: { kf: [gor.bolec.x, 20], odl: 420 } });
      K({ tekst: `Przyłóż ${nazwa} do frontu: grube ramię dociśnij do bocznej krawędzi frontu, a bolec do górnej krawędzi.`,
        stan: { kat: { on: 1, obok: 0 } }, podswietl: [czesc], widok: { u: cupG.u * 0.6, v: hak ? W - 60 : 60, odl: 520 },
        napisy: [{ t: "bolec o górną krawędź", u: 0, v: vOf(gor.bolec.y), w: 12 }] });
      K({ tekst: "Punktakiem zaznacz trzy otwory O1: środek puszki i dwa otwory na wkręty.", punktuj: pG, widok: { u: cupG.u, v: cupG.v, odl: 360 } });
      if (listwa) {
        K({ tekst: `Podnieś listwę. Wyjmij bolec i włóż go w otwór ${kod} na drugim końcu listwy.`,
          stan: { kat: { on: 0 }, bolce: [{ on: 0 }, { on: 1 }] }, otwory: [{ x: dol.bolec.x, y: dol.bolec.y, kod, duzy: true }], podswietl: ["bolec1"], widok: { kf: [dol.bolec.x, 20], odl: 520 } });
        K({ tekst: "Przesuń listwę w dół wzdłuż tej samej krawędzi i dosuń bolec do dolnej krawędzi frontu.",
          stan: { kat: Object.assign({ on: 1 }, dol.kat) }, podswietl: ["listwa"], widok: { u: H - 120, v: hak ? W - 60 : 60, odl: 620 },
          napisy: [{ t: "bolec o dolną krawędź", u: H, v: vOf(dol.bolec.y), w: 12 }] });
      } else {
        K({ tekst: `Zdejmij kątownik ${cz.g}. Dolny zawias robi kątownik ${cz.d} – włóż w niego bolec, w otwór ${kod}.`,
          stan: { kat: Object.assign({ czesc: cz.d, on: 0, obok: 1 }, dol.kat), bolce: [{ on: 0 }, { on: 1 }] }, otwory: [{ x: dol.bolec.x, y: dol.bolec.y, kod, duzy: true }],
          podswietl: [cz.d, "bolec1"], widok: { kf: [dol.bolec.x, 20], odl: 520 } });
        K({ tekst: `Przyłóż kątownik ${cz.d} do tej samej krawędzi frontu, bolcem do dolnej krawędzi.`,
          stan: { kat: { on: 1, obok: 0 } }, podswietl: [cz.d], widok: { u: H - 120, v: hak ? W - 60 : 60, odl: 620 },
          napisy: [{ t: "bolec o dolną krawędź", u: H, v: vOf(dol.bolec.y), w: 12 }] });
      }
      K({ tekst: "Zaznacz punktakiem trzy otwory O1 dolnego zawiasu.", punktuj: pD, widok: { u: cupD.u, v: cupD.v, odl: 360 } });
    }
    K({ tekst: "Zdejmij przyrząd i wyjmij bolce. Na froncie są zaznaczone wszystkie otwory.", stan: { kat: { on: 0, obok: 1 }, bolce: [{ on: 0 }, { on: 0 }] }, widok: {} });
    K({ tekst: `Frezem puszkowym Ø35 wywierć otwory na puszki w zaznaczonych środkach. Głębokość od ${fmt(Z.puszka.glebMin)} do ${fmt(Z.puszka.glebMax)} mm – nie głębiej niż ${fmt(Z.puszka.glebMax)} mm.`,
      frez: [cupG, cupD], widok: { u: cupG.u, v: cupG.v, odl: 520 }, napisy: [{ t: `Ø35 · do ${fmt(Z.puszka.glebMax)} mm`, u: cupG.u - 30, v: cupG.v }] });
    K({ tekst: `Nawierć cienkim wiertłem otwory na wkręty ${Z.wkrety.opis.replace("wkręty ", "")} w zaznaczonych punktach.`, wiertlo: wkr(gor.kat, pG).concat(wkr(dol.kat, pD)),
      widok: { u: cupG.u, v: cupG.v, odl: 360 }, uwaga: "Średnica wiertła pod wkręty – do potwierdzenia w karcie Blum." });
    K({ tekst: "Włóż zawiasy: puszka w otwór, ramię zawiasu prostopadle do krawędzi frontu. Przykręć wkrętami.", stan: { zawiasy: [0, 1] }, widok: { u: H / 2, v: hak ? W - 120 : 120, odl: Math.max(900, H * 1.5) } });
    // --- 12.12: płytka montażowa (prowadnik krzyżowy) w boku szafki – płaskownik 6 mm, czarny przymiar z zębem, O29 + O30 naraz ---
    const PY = Z.plytka, us = PY.ustawienia.find(x => x.mm === d), pf = PY.przymiar[odp.frontTyp || "nakladany"];
    const BX = S().BOKX, katB = { czesc: "L", tryb: "plk", bok: 1, hak: 0, x0: 10, u0: 0 };
    const pPrz = ["O29", "O30"].map(kd => ({ kod: kd, kf3: S().otworPrzymiara(kd, us.odczytL, pf.kreska) }));
    const uP = pPrz.map(h => h.kf3[0] - katB.x0).sort((a, b) => a - b), vB = v => -BX + v;
    K({ tekst: `Teraz bok szafki po stronie zawiasów – płytka montażowa zawiasu. Weź kątownik L, płaskownik i czarny przymiar.`,
      stan: { kat: Object.assign({ on: 0, obok: 1 }, katB), bolce: [{ on: 0 }, { on: 0 }] }, podswietl: ["bok", "L"], widok: { u: 200, v: vB(120), odl: 1100 } });
    K({ tekst: "Włóż bolec w otwór bolca na końcu L – od wewnątrz kąta, przez cienkie ramię.", stan: { bolecPlk: { on: 1 } }, podswietl: ["bolecPlk"], widok: { u: 0, v: vB(0), odl: 360 } });
    K({ tekst: "Przyłóż kątownik cienkim ramieniem do przedniej krawędzi boku. Bolec oprzyj o górną krawędź boku.",
      stan: { kat: { on: 1, obok: 0 } }, podswietl: ["L"], widok: { u: 60, v: vB(30), odl: 520 }, napisy: [{ t: "bolec o górną krawędź boku", u: 0, v: vB(3), w: 10 }] });
    K({ tekst: `Załóż płaskownik i przesuń go, aż romb wskaże na podziałce kątownika ${fmt(us.odczytL)}. Romb stoi wtedy ${fmt(us.romb)} mm od górnej krawędzi boku. Dokręć motylki.`,
      stan: { plk: { on: 1, s: us.odczytL } }, podswietl: ["plk"], odczyt: fmt(us.odczytL), widok: { u: us.romb, v: vB(60), odl: 520 } });
    K({ tekst: `Przykręć czarny przymiar do płaskownika od strony góry boku i przesuń go na kreskę ${fmt(pf.kreska)} (${maleLit(pf.t)}). Ząb przymiara schodzi do dolnej krawędzi płaskownika.`,
      stan: { prz: { on: 1, setv: pf.kreska } }, podswietl: ["plk"], widok: { u: us.romb - 10, v: vB(pf.odPrzodu + 20), odl: 380 } });
    K({ tekst: `Zaznacz punktakiem oba otwory płytki naraz: O29 w zębie przymiara i O30 – 32 mm wyżej. To ${fmt(pf.odPrzodu)} mm od przedniej krawędzi boku, ${fmt(uP[0])} i ${fmt(uP[1])} mm od górnej krawędzi (oś płytki ${fmt(us.os)}).`,
      punktuj: pPrz, widok: { u: us.os, v: vB(pf.odPrzodu), odl: 300 }, czas: 700 });
    K({ tekst: "Zdejmij przyrząd. Otwory płytki górnego zawiasu są zaznaczone.", stan: { kat: { on: 0, obok: 1 }, plk: { on: 0 }, prz: { on: 0 }, bolecPlk: { on: 0 } },
      widok: { u: 200, v: vB(120), odl: 900 }, uwaga: PY.uwagaDolna });
    const wynik = { hak, H, zaw: [cupG, cupD], kod, d, jednym, cz, listwa, plytka: { us, pf, uP } };
    return { silnik: "FRONTY_SILNIK", front: { H, W }, bok: PY.bok, plaskownik: true, bolce, zawiasy: [{ u: cupG.u, v: cupG.v, hak }, { u: cupD.u, v: cupD.v, hak }], kroki, wynik,
      film: { url: Z.film.url, spr: Z.film.spr, opis: "film Blum – w przygotowaniu" },
      koniec: "Otwory pod puszki i wkręty oraz otwory płytki w boku są gotowe. Zamontuj zawiasy i prowadniki według instrukcji Blum." };
  }

  // ---------- scenariusz: AVENTOS HK-S / HK top / HK-XS (otwory na kątowniku) ----------
  function scenAventosKat(sys) {
    const H = DF.wspolne.frontKlapa.H, W = DF.wspolne.frontKlapa.W, listwa = odp.przyrzad === "listwa";
    // strona 1: koniec L przy krawędzi v = W (hak 1), strona 2: koniec P przy krawędzi v = 0 (hak 0)
    const s1 = ulozenie("L", sys.kolki, H, true, 1), s2 = ulozenie("P", sys.kolki, H, true, 0);
    const kody = sys.punkty === "HK" ? ["O6", "O5"] : ["O4", "O3"];
    const pts = cz => S().otwor(sys.punkty, cz).sort((a, b) => cz === "L" ? a.x - b.x : b.x - a.x).map((h, i) => ({ x: h.x, y: h.y, kod: kody[i] }));
    const p1 = pts("L"), p2 = pts("P");
    const u = p1.map(h => uFF(s1.kat, h.x)).sort((a, b) => a - b);
    const kroki = [], K = o => kroki.push(o);
    const nazwa1 = listwa ? "listwę" : "kątownik L";
    K({ tekst: listwa ? "Weź listwę – dwa kątowniki skręcone razem." : "Weź kątownik L. Pierwszą stronę frontu robi kątownik L, drugą – kątownik P.",
      stan: { kat: Object.assign({ czesc: listwa ? "listwa" : "L", on: 0, obok: 1 }, s1.kat) }, podswietl: [listwa ? "listwa" : "L"], widok: { kf: [s1.bolec.x, 20], odl: 600 } });
    K({ tekst: `Włóż bolec w otwór ${sys.kolki}.`, stan: { bolce: [{ on: 1 }] }, otwory: [{ x: s1.bolec.x, y: s1.bolec.y, kod: sys.kolki, duzy: true }], podswietl: ["bolec0"], widok: { kf: [s1.bolec.x, 20], odl: 420 } });
    K({ tekst: `Przyłóż ${nazwa1} do frontu klapy: grube ramię do bocznej krawędzi, bolec do górnej krawędzi frontu.`,
      stan: { kat: { on: 1, obok: 0 } }, podswietl: [listwa ? "listwa" : "L"], widok: { u: 120, v: W - 70, odl: 560 }, napisy: [{ t: "bolec o górną krawędź", u: 0, v: W - s1.bolec.y, w: 12 }] });
    K({ tekst: `Zaznacz punktakiem dwa otwory ${kody.join(" i ")}${sys.id === "hkxs" ? " pod podnośnik AVENTOS HK-XS (nie zawias do drzwi)" : ""}: ${fmt(u[0])} i ${fmt(u[1])} mm od górnej krawędzi, ${fmt(sys.odBoku)} mm od boku frontu.`, punktuj: p1, widok: { u: u[0] + 16, v: W - 40, odl: 380 } });
    if (listwa) {
      K({ tekst: `Podnieś listwę i obróć ją. Przełóż bolec w otwór ${sys.kolki} na drugim końcu.`, stan: { kat: Object.assign({ on: 0 }, s2.kat), bolce: [{ on: 0 }, { on: 1 }] },
        otwory: [{ x: s2.bolec.x, y: s2.bolec.y, kod: sys.kolki, duzy: true }], podswietl: ["bolec1"], widok: { kf: [s2.bolec.x, 20], odl: 520 } });
    } else {
      K({ tekst: `Zdejmij kątownik L. Weź kątownik P i włóż bolec w otwór ${sys.kolki}.`, stan: { kat: Object.assign({ czesc: "P", on: 0, obok: 1 }, s2.kat), bolce: [{ on: 0 }, { on: 1 }] },
        otwory: [{ x: s2.bolec.x, y: s2.bolec.y, kod: sys.kolki, duzy: true }], podswietl: ["P", "bolec1"], widok: { kf: [s2.bolec.x, 20], odl: 520 } });
    }
    K({ tekst: `Przyłóż ${listwa ? "listwę" : "kątownik P"} do drugiej bocznej krawędzi frontu, bolcem do górnej krawędzi.`, stan: { kat: { on: 1, obok: 0 } },
      podswietl: [listwa ? "listwa" : "P"], widok: { u: 120, v: 70, odl: 560 }, napisy: [{ t: "bolec o górną krawędź", u: 0, v: s2.bolec.y, w: 12 }] });
    K({ tekst: `Zaznacz punktakiem dwa otwory ${kody.join(" i ")} po drugiej stronie – symetrycznie.`, punktuj: p2, widok: { u: u[0] + 16, v: 40, odl: 380 } });
    K({ tekst: `Zdejmij przyrząd. Cztery punkty mocowania frontu ${sys.nazwa} są zaznaczone – po dwa z każdej strony.`, stan: { kat: { on: 0, obok: 1 }, bolce: [{ on: 0 }, { on: 0 }] }, widok: {} });
    return { silnik: "FRONTY_SILNIK", front: { H, W }, bolce: [s1.bolec, s2.bolec], kroki, wynik: { punkty: u, odBoku: sys.odBoku },
      film: { url: DF.film.url, spr: DF.film.spr, opis: "film Blum – w przygotowaniu" },
      koniec: `Punkty mocowania frontu są zaznaczone. Przykręć mocowanie frontu ${sys.nazwa} według instrukcji Blum.` };
  }

  // ---------- scenariusz: AVENTOS HL / HS / HF (kątownik + płaskownik, odczyt z tabeli) ----------
  function scenAventosPlk(sys, war) {
    const H = DF.wspolne.frontKlapa.H, W = DF.wspolne.frontKlapa.W;
    const kat = { czesc: "L", tryb: "plk", hak: 0, x0: 10, u0: 0 };
    const kroki = [], K = o => kroki.push(o);
    K({ tekst: "Weź kątownik L i płaskownik.", stan: { kat: Object.assign({ on: 0, obok: 1 }, kat) }, podswietl: ["L"], widok: { kf: [60, 20], odl: 700 } });
    K({ tekst: "Włóż bolec w otwór bolca na końcu L – od wewnątrz kąta, przez cienkie ramię.", stan: { bolecPlk: { on: 1 } }, podswietl: ["bolecPlk"], widok: { kf: [10, 0], odl: 360 } });
    K({ tekst: "Przyłóż kątownik cienkim ramieniem do bocznej krawędzi frontu. Bolec oprzyj o górną krawędź frontu – to jest zero.",
      stan: { kat: { on: 1, obok: 0 } }, podswietl: ["L"], widok: { u: 60, v: 30, odl: 520 }, napisy: [{ t: "bolec o górną krawędź", u: 0, v: 3, w: 10 }] });
    K({ tekst: `Załóż płaskownik i przesuń go tak, żeby romb wskazywał na podziałce kątownika odczyt ${fmt(war.odczyt)}. Dokręć motylki.`,
      stan: { plk: { on: 1, s: war.odczyt } }, podswietl: ["plk"], odczyt: fmt(war.odczyt), widok: { u: war.wymiar, v: 60, odl: 520 } });
    K({ tekst: `Płaskownik leży teraz ${fmt(war.wymiar)} mm od górnej krawędzi frontu – tyle podaje Blum dla ${sys.nazwa}${war.t.startsWith("Ramię") ? ", " + maleLit(war.t) : ""}.`,
      podswietl: ["plk"], widok: { u: war.wymiar, v: 120, odl: 640 }, uwaga: DF.uwagaPlk });
    return { silnik: "FRONTY_SILNIK", front: { H, W }, bolce: [], plaskownik: true, kroki, wynik: { wymiar: war.wymiar },
      film: { url: DF.film.url, spr: DF.film.spr, opis: "film Blum – w przygotowaniu" },
      koniec: "Przyrząd jest ustawiony na wysokość z katalogu Blum. Które otwory punktować – do potwierdzenia." };
  }

  // ---------- pytania ----------
  const P = {
    co() {
      pyt({ tytul: "Co mocujemy na froncie?", wybrany: odp.co, guziki: [
        { t: "Zawiasy Blum CLIP top", s: "zawiasy do drzwi – otwory pod puszkę Ø35 i wkręty", img: IMG.zawias(), v: "zawiasy", ust: () => { odp.co = "zawiasy"; } },
        { t: "Podnośnik AVENTOS", s: "otwory mocowania frontu klapy", img: IMG.aventos("kat"), v: "aventos", ust: () => { odp.co = "aventos"; } }],
        dalej: () => A().idzDo(odp.co === "zawiasy" ? P.kat : P.aventos) });
    },
    // --- zawiasy ---
    kat() {
      pyt({ tytul: "Kąt otwarcia zawiasu", wybrany: odp.kat,
        guziki: DF.zawiasy.katy.map(k => ({ t: k.t, s: k.s + (k.spr ? "" : " – wiercenie do potwierdzenia"), img: IMG.kat(k.kat), v: k.kat, ust: () => { odp.kat = k.kat; } })),
        dalej: () => A().idzDo(P.strona) });
    },
    strona() {
      pyt({ tytul: "Po której stronie drzwi są zawiasy?", opis: "Patrząc na zamknięte drzwi od przodu.", wybrany: odp.strona, guziki: [
        { t: "Zawiasy po lewej", s: "drzwi otwierają się w lewo", img: IMG.strona("lewe"), v: "lewe", ust: () => { odp.strona = "lewe"; } },
        { t: "Zawiasy po prawej", s: "drzwi otwierają się w prawo", img: IMG.strona("prawe"), v: "prawe", ust: () => { odp.strona = "prawe"; } }],
        dalej: () => A().idzDo(P.wysokosc) });
    },
    wysokosc() {
      const Hs = DF.wspolne.frontDrzwi.H;
      pyt({ tytul: "Wysokość frontu", opis: "Wysokość drzwi od górnej do dolnej krawędzi.", wybrany: odp.H === Hs ? Hs : undefined,
        guziki: [{ t: `${Hs} mm`, s: "drzwi szafki dolnej (korpus 720)", img: IMG.strona(odp.strona || "prawe"), v: Hs, ust: () => { odp.H = Hs; } }],
        pola: { naglowek: "Albo wpisz wysokość frontu:", etykiety: ["Wysokość frontu (mm):"], min: 250, max: 2500, wartosci: () => [odp.H], zapisz: v => { odp.H = v[0]; } },
        dalej: () => A().idzDo(P.odleglosc) });
      if (odp.H && odp.H !== Hs) { const i = document.querySelector("#p-wpisz input"); if (i) { i.value = fmt(odp.H); document.getElementById("p-dalej").disabled = false; } }
    },
    odleglosc() {
      pyt({ tytul: "Odległość zawiasu od góry i od dołu", opis: "Od krawędzi frontu do środka puszki. Przyrząd ma trzy stałe ustawienia – bolec w otworze U6, U7 albo U8.", wybrany: odp.odl,
        guziki: DF.zawiasy.odleglosci.map(o => ({ t: o.t, s: `${o.s} – bolec w ${o.kod}`, img: IMG.odleglosc(o.mm), v: o.mm, ust: () => { odp.odl = o.mm; } })),
        dalej: () => {
          if (odp.H - 2 * odp.odl < 50) { alert(`Front ${fmt(odp.H)} mm jest za niski na dwa zawiasy ${odp.odl} mm od góry i od dołu. Proszę wybrać mniejszą odległość.`); return; }
          A().idzDo(P.frontTyp);
        } });
    },
    frontTyp() {     // 12.12: przymiar na kreskę 10,5 (nakładany) albo 28,5 (wpuszczany) – płytka w boku
      const PR = DF.zawiasy.plytka.przymiar;
      pyt({ tytul: "Jaki to front?", opis: "Od tego zależy, jak daleko od przedniej krawędzi boku wypadną otwory płytki zawiasu.", wybrany: odp.frontTyp,
        guziki: Object.keys(PR).map(k => ({ t: PR[k].t, s: `${PR[k].s} – otwory płytki ${PR[k].odPrzodu} mm od przodu${PR[k].spr ? "" : " (do potwierdzenia)"}`, img: IMG.strona(odp.strona || "prawe"), v: k, ust: () => { odp.frontTyp = k; } })),
        dalej: () => A().idzDo(P.przyrzad) });
    },
    przyrzad() {
      pyt({ tytul: "Czym pracujemy?", wybrany: odp.przyrzad, guziki: [
        { t: "Kątownik pojedynczy", s: odp.co === "zawiasy" ? "górny zawias jednym kątownikiem, dolny drugim (lustrzanym)" : "jedna strona frontu kątownikiem L, druga kątownikiem P", img: IMG.przyrzad("jeden"), v: "jeden", ust: () => { odp.przyrzad = "jeden"; } },
        { t: "Dwa kątowniki skręcone", s: odp.co === "zawiasy" ? "listwa 686 – bolce na obu końcach, przesuwana wzdłuż krawędzi" : "listwa 686 – obie strony frontu tym samym przyrządem, symetrycznie", img: IMG.przyrzad("listwa"), v: "listwa", ust: () => { odp.przyrzad = "listwa"; } }],
        dalej: () => A().idzDo(P.wynik) });
    },
    // --- AVENTOS ---
    aventos() {
      pyt({ tytul: "Który podnośnik AVENTOS?", wybrany: odp.av,
        guziki: DF.aventos.map(a => ({ t: a.nazwa, s: a.s + (a.typ === "plk" ? " – ustawienie wysokości (otwory do potwierdzenia)" : ""), img: IMG.aventos(a.typ), v: a.id, ust: () => { if (odp.av !== a.id) delete odp.war; odp.av = a.id; } })),
        dalej: () => { const a = DF.aventos.find(x => x.id === odp.av); A().idzDo(a.typ === "plk" ? (a.warianty.length > 1 ? P.wariant : (odp.war = a.warianty[0].id, P.wynik)) : P.przyrzad); } });
    },
    wariant() {
      const a = DF.aventos.find(x => x.id === odp.av);
      pyt({ tytul: a.pytanie, wybrany: odp.war, guziki: a.warianty.map(w => ({ t: w.t, s: `${fmt(w.wymiar)} mm od górnej krawędzi frontu`, img: IMG.aventos("plk"), v: w.id, ust: () => { odp.war = w.id; } })),
        dalej: () => A().idzDo(P.wynik) });
    },
    // --- wynik ---
    wynik() {
      let scen, h = "";
      if (odp.co === "zawiasy") {
        const Z = DF.zawiasy;
        scen = scenZawiasy(); const w = scen.wynik, k = Z.katy.find(x => x.kat === odp.kat);
        h += `<div class="rys">${IMG.wynikZawiasy(w)}<p class="podpis">Pomarańczowe kółka to puszki Ø35 i otwory na wkręty. Front leży licem wewnętrznym do góry.</p></div>`;
        h += `<div class="karta"><b>${Z.nazwa} ${k.t}</b> · zawiasy po ${odp.strona === "lewe" ? "lewej" : "prawej"} stronie · front ${fmt(odp.H)} mm · zawiasy ${odp.odl} mm od góry i od dołu · ${maleLit(DF.zawiasy.plytka.przymiar[odp.frontTyp || "nakladany"].t)} · ${w.listwa ? "dwa kątowniki skręcone (listwa 686)" : "kątownik pojedynczy"}</div>`;
        if (w.listwa && w.jednym) h += `<div class="karta"><h2>Oba zawiasy jednym przyłożeniem</h2>Bolce w otworach ${w.kod} na obu końcach listwy, opierają się o górną i dolną krawędź frontu. Punktować otwory O1 przy obu końcach.</div>`;
        else {
          h += `<div class="karta"><h2>Górny zawias</h2>${w.listwa ? "Listwa, koniec " + w.cz.g : "Kątownik " + w.cz.g}, bolec w otworze <b>${w.kod}</b>, oparty o górną krawędź frontu. Punktować otwory <b>O1</b>: środek puszki i dwa wkręty.</div>`;
          h += `<div class="karta"><h2>Dolny zawias</h2>${w.listwa ? "Ta sama listwa przesunięta w dół wzdłuż krawędzi. Bolec przełożony na koniec " + w.cz.d + ", w otwór" : "Kątownik " + w.cz.d + ", bolec w otworze"} <b>${w.kod}</b>, oparty o dolną krawędź frontu. Punktować otwory <b>O1</b>.</div>`;
        }
        { const p = w.plytka, PY = Z.plytka;
          h += `<div class="karta"><h2>Płytka montażowa w boku szafki</h2>Kątownik L cienkim ramieniem do przedniej krawędzi boku, bolec o górną krawędź boku. Romb płaskownika na odczycie <b>${fmt(p.us.odczytL)}</b> (koniec L u góry; koniec P u góry – <b>${fmt(p.us.odczytP)}</b>), czyli ${fmt(p.us.romb)} mm od górnej krawędzi boku. Czarny przymiar na kreskę <b>${fmt(p.pf.kreska)}</b> (${maleLit(p.pf.t)}). Punktować <b>O29 i O30</b> naraz: ${fmt(p.pf.odPrzodu)} mm od przedniej krawędzi boku, ${fmt(p.uP[0])} i ${fmt(p.uP[1])} mm od górnej krawędzi (oś płytki ${fmt(p.us.os)}). Gdy przymiar jest obrócony – O31 i O32.<br><small>Źródło: ${PY.skad}.</small></div>`;
          if (!p.pf.spr) h += ostrz(PY.uwagaWpuszczany);
          h += ostrz(PY.uwagaDolna); }
        h += `<div class="karta"><h2>Wiercenie</h2>Puszka Ø35, głębokość od ${fmt(Z.puszka.glebMin)} do ${fmt(Z.puszka.glebMax)} mm. Środek puszki ${fmt(Z.puszka.odKrawedzi)} mm od krawędzi frontu – przy prowadniku 0 mm daje to nałożenie 16 mm. Wkręty 3,5 × 17 w rozstawie ${Z.wkrety.rozstaw} mm, ${fmt(Z.wkrety.odPuszki)} mm za środkiem puszki.<br><small>Źródło: ${Z.puszka.skad}; ${Z.nalozenieTB5.skad}.</small></div>`;
        h += info(Z.liczbaZawiasow.uwaga);
        if (!k.spr) h += ostrz(Z.uwagaKat);
        h += ostrz("Średnica wiertła pod wkręty 3,5 × 17 – do potwierdzenia w karcie Blum.");
        if (w.listwa && !w.jednym) h += info(`Listwa robi oba zawiasy jednym przyłożeniem tylko przy froncie ${fmt(Math.abs(scen.bolce[1].x - scen.bolce[0].x) - 2 * 2.5)} mm (przy odległości ${w.d} mm). Przy innej wysokości listwę przesuwa się wzdłuż krawędzi.`);
      } else {
        const a = DF.aventos.find(x => x.id === odp.av);
        if (a.typ === "kat") {
          scen = scenAventosKat(a); const w = scen.wynik;
          h += `<div class="rys">${IMG.wynikAventos(w)}<p class="podpis">Pomarańczowe kropki to punkty mocowania frontu – po dwa z każdej strony, symetrycznie.</p></div>`;
          h += `<div class="karta"><b>${a.nazwa}</b> · mocowanie frontu · ${odp.przyrzad === "listwa" ? "dwa kątowniki skręcone (listwa 686)" : "kątownik pojedynczy (L i P)"}</div>`;
          h += `<div class="karta"><h2>Pierwsza strona frontu</h2>${odp.przyrzad === "listwa" ? "Listwa, koniec L" : "Kątownik L"}, bolec w otworze <b>${a.kolki}</b> oparty o górną krawędź frontu. Punktować <b>${a.punkty === "HK" ? "O6 i O5" : "O4 i O3"}</b>: ${fmt(w.punkty[0])} i ${fmt(w.punkty[1])} mm od górnej krawędzi, ${fmt(a.odBoku)} mm od boku.</div>`;
          h += `<div class="karta"><h2>Druga strona frontu</h2>${odp.przyrzad === "listwa" ? "Ta sama listwa obrócona, koniec P" : "Kątownik P"}, bolec w otworze <b>${a.kolki}</b>. Te same otwory – symetrycznie.<br><small>Źródło: ${a.skad}.</small></div>`;
          if (a.wyjasnienie) h = info(a.wyjasnienie) + h;
          if (a.uwaga) h += ostrz(a.uwaga);
        } else {
          const war = a.warianty.find(x => x.id === odp.war);
          scen = scenAventosPlk(a, war);
          h += `<div class="rys">${IMG.wynikAventos(scen.wynik)}</div>`;
          h += `<div class="karta"><b>${a.nazwa}</b>${war.t.startsWith("Ramię") || war.t.startsWith("Korpus") ? " · " + maleLit(war.t) : ""} · mocowanie frontu</div>`;
          h += `<div class="karta"><h2>Ustawienie</h2>Kątownik L cienkim ramieniem do bocznej krawędzi frontu, bolec ${war.bolec} oparty o górną krawędź frontu. Płaskownik na odczycie <b>${fmt(war.odczyt)}</b> – to ${fmt(war.wymiar)} mm od górnej krawędzi.<br><small>Źródło: ${a.skad}; odczyt według tabeli ustawień (koniec L do góry).</small></div>`;
          h += ostrz(DF.uwagaPlk);
        }
      }
      A().pokazWynik({ naglowek: NAG, html: h, scen });
    },
  };

  // ---------- start z ekranu głównego ----------
  function wczytaj() { return DF ? Promise.resolve(DF) : fetch("dane/fronty.json", { cache: "no-cache" }).then(r => r.json()).then(d => (DF = d)); }
  // szkielet 13.12: osobne kafelki „Zawiasy” i „Systemy podnośników” na ekranie „Rodzaje okuć” – pytanie „Co mocujemy?” odpada
  function start(co) { wczytaj().then(() => { odp = { co }; NAG = co === "zawiasy" ? "Zawiasy" : "Systemy podnośników"; A().resetHistorii(); A().idzDo(co === "zawiasy" ? P.kat : P.aventos); }); }
  const kZaw = document.querySelector('[data-grupa="zawiasy"]'), kPod = document.querySelector('[data-grupa="podnosniki"]');
  if (kZaw) kZaw.onclick = () => start("zawiasy");
  if (kPod) kPod.onclick = () => start("aventos");

  // ?front=zawiasy | listwa | listwa-jednym | hks | hktop | hkxs | hl | hs | hf  – od razu animacja (zrzuty, sprawdzanie); &wynik – tylko podsumowanie
  const m = /[?&]front=([\w-]+)/.exec(location.search);
  if (m) wczytaj().then(() => {
    const typ = m[1];
    if (typ.startsWith("zawias") || typ.startsWith("listwa")) odp = { co: "zawiasy", kat: 110, strona: "prawe", H: typ === "listwa-jednym" ? 406 : 713, odl: 100, frontTyp: /[?&]wpuszczany/.test(location.search) ? "wpuszczany" : "nakladany", przyrzad: typ.startsWith("listwa") ? "listwa" : "jeden" };
    else { const a = DF.aventos.find(x => x.id === typ) || DF.aventos[0]; odp = { co: "aventos", av: a.id, war: a.warianty ? a.warianty[0].id : undefined, przyrzad: /[?&]listwa/.test(location.search) ? "listwa" : "jeden" }; }
    NAG = odp.co === "aventos" ? "Systemy podnośników" : "Zawiasy";
    A().resetHistorii(); A().idzDo(P.wynik);
    if (!/[?&]wynik/.test(location.search)) A().pokazAnimacje();
  });
  window.KREATOR_FRONTOW = { P, scenZawiasy, odp: () => odp };
  // odświeżenie strony wraca na ten sam ekran kreatora (js/app.js, sessionStorage)
  if (window.APLIKACJA && window.APLIKACJA.kreator) window.APLIKACJA.kreator("fronty", { P, odp: () => odp, ustaw: o => { odp = o; NAG = o.co === "aventos" ? "Systemy podnośników" : "Zawiasy"; }, wczytaj });
})();
