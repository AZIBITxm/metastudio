// Miniatury i rysunki techniczne aplikacji (SVG). Proste linie, kolor Zanders – podświetlenie pomarańczowe.
// Wymiary przyrządu (pozycje otworów, nastawa nakładki) brane z modelu (js/modele.js) i z danych kreatora.
(function () {
  "use strict";
  const OR = "#e8761b", ORJ = "#fff1e4", CZ = "#1a1a1a", SZ = "#8a837c", DREWNO = "#f3e3cc";
  const fmt = v => { const n = Math.round(v); return isNaN(n) ? String(v) : String(n || 0); };     // v72 (Pan Adam): w meblarstwie pełne mm – bez połówek i dziesiątych (geometria bez zmian)
  const svg = (w, h, body, cls) => `<svg class="${cls || "mini"}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const r = (x, y, w, h, f, s, sw, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f || "none"}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${rx ? ` rx="${rx}"` : ""}/>`;
  const l = (x1, y1, x2, y2, s, sw, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s || CZ}" stroke-width="${sw || 1.6}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const t = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,Arial" font-size="${(o && o.fs) || 11}" font-weight="${(o && o.fw) || 600}" fill="${(o && o.c) || CZ}" text-anchor="${(o && o.a) || "middle"}">${s}</text>`;
  const strz = (x, y1, y2, s) => {      // strzałka wymiarowa pionowa
    const c = s || OR;
    return l(x, y1, x, y2, c, 1.4) + `<path d="M${x - 3.5} ${y1 + 6} L${x} ${y1} L${x + 3.5} ${y1 + 6} M${x - 3.5} ${y2 - 6} L${x} ${y2} L${x + 3.5} ${y2 - 6}" fill="none" stroke="${c}" stroke-width="1.4"/>`;
  };

  // szafka z frontami (widok z przodu); wagi = wysokości frontów od dołu; hl = numer podświetlonego frontu
  function szafka(wagi, o) {
    o = o || {};
    const W = 84, H = 92, x0 = 8, y0 = 4, g = 3, nogi = o.nogi ? 8 : 0;
    const suma = wagi.reduce((a, b) => a + b, 0), dost = H - 2 * g - (wagi.length - 1) * g;
    let b = r(x0, y0, W, H, "#fff", CZ, 1.8);
    let y = y0 + H - g;
    wagi.forEach((w, i) => {
      const h = dost * w / suma; y -= h;
      const on = o.hl === i;
      b += r(x0 + g, y, W - 2 * g, h, on ? ORJ : "#fafafa", on ? OR : CZ, on ? 2.4 : 1.3, 1.5);
      b += l(x0 + W / 2 - 10, y + Math.min(7, h / 3), x0 + W / 2 + 10, y + Math.min(7, h / 3), on ? OR : SZ, 2.2);
      if (o.numery) b += t(x0 + W - 12, y + h / 2 + 4, String(i + 1), { fs: 11, c: on ? OR : SZ });
      y -= g;
    });
    if (nogi) [x0 + 6, x0 + W - 12].forEach(x => b += r(x, y0 + H, 6, nogi, CZ, CZ, 1));
    return svg(100, H + y0 + nogi + 4, b);
  }

  // rodzaj frontu – rzut z góry: dwa boki, wieniec, front
  function rodzaj(typ) {
    const bok = (x) => r(x, 14, 8, 66, DREWNO, CZ, 1.4);
    let b = bok(14) + bok(78) + r(22, 74, 56, 6, DREWNO, SZ, 1);          // boki + tył
    b += r(26, 28, 48, 40, "none", SZ, 1, 2);                            // skrzynka szuflady
    if (typ === "zew") b += r(10, 6, 80, 8, ORJ, OR, 2.2);               // front nachodzi na boki
    else if (typ === "wew") b += r(22, 14, 56, 8, ORJ, OR, 2.2);          // front w korpusie, równo z krawędzią
    else {                                                                // front podwójny: panel z przodu, szuflada cofnięta
      b += r(10, 6, 80, 8, "#fafafa", CZ, 1.6);
      b += r(22, 20, 56, 7, ORJ, OR, 2.2);
      b += t(50, 93, "cofnięte ok. 5 mm", { fs: 9.5, c: OR });
    }
    b += t(50, typ === "dwa" ? 4 : 93, typ === "dwa" ? "" : "widok z góry", { fs: 9.5, c: SZ, fw: 500 });
    return svg(100, 96, b);
  }

  // korpus na nóżkach z wymiarem wysokości (od spodu do góry boku)
  function korpus() {
    let b = r(14, 6, 56, 70, "#fff", CZ, 1.8) + r(18, 10, 48, 62, "#fafafa", SZ, 1, 1.5);
    [18, 58].forEach(x => b += r(x, 76, 8, 12, CZ, CZ, 1));
    b += l(70, 6, 86, 6, SZ, 1, "2 2") + l(70, 76, 86, 76, SZ, 1, "2 2");
    b += strz(82, 6, 76) + t(92, 46, "H", { fs: 13, c: OR });
    return svg(100, 92, b);
  }

  // miniatura przyrządu v21 – render z modelu 3D (obrazki-v21.py); hl = "pelny" (cały zestaw) | "podzialka" (odczyt przez romb)
  const przyrzad = hl => `<img class="mini" src="ikony/v21-${hl === "podzialka" ? "odczyt" : "pelny"}.webp" alt="">`;

  // logo producenta – na razie znak słowny (prawdziwe logo po zgodzie)
  function logo(nazwa) {
    return svg(100, 60, r(4, 8, 92, 44, "#fff", CZ, 1.6, 8) + t(50, 37, nazwa.toUpperCase(), { fs: nazwa.length > 6 ? 15 : 20, fw: 800 }), "mini logo");
  }

  // rysunek wyniku (v21): prawy bok od wewnątrz, nakładki na swoich wysokościach, wymiary od spodu do otworów
  function wynik(w, H0) {
    // słupek – tylko dolna część boku (szuflady na dole), u góry przerwanie
    const ciety = H0 > 1000, H = ciety ? Math.min(H0, Math.max(...w.szuflady.map(d => d.h)) + 220) : H0, wien = w.wien, b1 = w.boki[1];
    const PX = 0.5, top = 20, yOf = h => top + (H - h) * PX, sx = 112;
    let b = r(sx, top, 120, H * PX, DREWNO, CZ, 1.6) + t(sx + 60, top - 6, "prawy bok szafki", { fs: 11, c: SZ, fw: 500 });
    b += r(sx, yOf(wien), 120, wien * PX, "#e7d2b2", SZ, 1) + t(sx + 60, yOf(wien / 2) + 3, "wieniec dolny", { fs: 8, c: SZ, fw: 500 });
    if (!w.plaskownik) { const g = Math.min(686, H); b += r(sx - 14, yOf(g), 14, g * PX, "#e9eaec", CZ, 1.3); }      // listwa stoi przed przednią krawędzią boku
    if (ciety) b += `<path d="M${sx - 4} ${top + 4} l12 -6 l12 6 l12 -6 l12 6 l12 -6 l12 6 l12 -6 l12 6 l12 -6 l12 6 l12 -6" fill="none" stroke="${SZ}" stroke-width="1.2"/>` + t(sx + 60, top + 18, `dalej bok do ${fmt(H0)} mm`, { fs: 9.5, c: SZ, fw: 500 });
    w.szuflady.forEach((d, k) => {
      const y = yOf(d.h), q = b1[k] ? b1[k].q : 16, os = yOf(d.h - q);
      b += r(sx - 10, os - 13, 114, 26, "#34352f", CZ, 1, 1.5);
      [-16, 0, 16].forEach(z => { b += l(sx + 14, os - z * PX, sx + 98, os - z * PX, z === q ? OR : "#6d6f66", z === q ? 2.6 : 1); });
      if (d.m === "kreska") b += l(sx - 6, os, sx + 10, os, OR, 2.4);
      b += l(sx - 62 + k * 12, y, sx - 14, y, SZ, 0.8, "3 2") + strz(sx - 62 + k * 12, y, yOf(0), OR);
      b += t(sx + 128, y - 1, `Szuflada ${k + 1}: ${fmt(d.h)} mm`, { a: "start", fs: 12, fw: 800, c: OR });
      if (b1[k]) b += t(sx + 128, y + 12, b1[k].odn === "gora" ? `uchwyt na ${fmt(b1[k].a)}, od góry boku` : b1[k].opis.replace(/^uchwyt przesunąć z \d+ na/, "potem uchwyt na").replace(" mm od spodu", " mm").replace("nakładka na wieńcu dolnym", "nakładka na wieńcu"), { a: "start", fs: 10.5, fw: 500 });
    });
    b += t(sx - 34, yOf(0) + 16, "od spodu szafki", { fs: 10, c: SZ, fw: 500 });
    return svg(424, H * PX + 50, b, "rysunek");
  }

  window.OBRAZKI = { szafka, rodzaj, korpus, przyrzad, logo, wynik };
})();
