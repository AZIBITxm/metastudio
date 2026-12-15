// Dział „Szuflady” (karta 01a): obrazki pytań w lekkiej aksonometrii, jak kafelki „Rodzaje okuć”.
// Szafka z <defs> w index.html (#ax-szafka: przód 20..60 × 18..60, bok widoczny z prawej, #ax-nozki).
// ZASADA RYSUNKÓW (Pan Adam 13.12): pomarańczowe = to, co montujemy.
(function () {
  "use strict";
  const OR = "#e8761b", CZ = "#333", FR = "#f3e6d6", WN = "#e8dccb";
  const svg = (body, vb, cls) => `<svg class="${cls || "mini ax"}" viewBox="${vb || "0 0 80 68"}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const szafka = (nozki) => `<use href="#ax-szafka"/>${nozki === false ? "" : `<use href="#ax-nozki"/>`}`;
  const uchwyt = (x, y, w) => `<path d="M${x - w / 2} ${y}h${w}" stroke="${CZ}" stroke-width="2"/>`;

  // fronty od dołu (wagi); typ: "zew" nachodzi na krawędź korpusu, "wew" schowany w korpusie; hl – front podświetlony
  function fronty(wagi, typ, o) {
    o = o || {};
    const wew = typ === "wew", x = wew ? 23 : 20.5, w = wew ? 34 : 39, g = 1.5;
    const y0 = wew ? 21 : 18.5, y1 = wew ? 57 : 59.5, dost = y1 - y0 - (wagi.length - 1) * g;
    const suma = wagi.reduce((a, b) => a + b, 0);
    let b = wew ? `<rect x="20" y="18" width="40" height="42" fill="${WN}" stroke="${CZ}" stroke-width="1.3"/>` : "", y = y1;
    wagi.forEach((v, i) => {
      const h = dost * v / suma; y -= h;
      const on = o.hl === i;
      b += `<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" fill="${on ? "#fff1e4" : FR}" stroke="${on ? OR : CZ}" stroke-width="${on ? 1.8 : 1.2}"/>`;
      b += uchwyt(40, y + Math.min(5, h / 2), 12);
      y -= g;
    });
    return b;
  }

  // rodzaj szuflady: zewnętrzna / wewnętrzna / wewnętrzna za dodatkowym frontem (przerywana = szuflada schowana)
  function rodzaj(typ) {
    if (typ === "dwa") {
      return svg(szafka() + `<rect x="20.5" y="18.5" width="39" height="41" fill="${FR}" stroke="${CZ}" stroke-width="1.2"/>`
        + `<rect x="25" y="33" width="30" height="13" fill="none" stroke="${OR}" stroke-width="1.6" stroke-dasharray="2.5 2"/>`
        + uchwyt(40, 24, 12));
    }
    return svg(szafka() + fronty([1, 1, 1], typ));
  }

  // szafka na nóżkach z frontami szuflad zewnętrznych (ilość szuflad, wysokości frontów)
  function szuflady(wagi, o) { return svg(szafka() + fronty(wagi, "zew", o)); }

  // wysokość korpusu: wymiar od spodu korpusu do góry boku, bez nóżek
  function korpus() {
    return svg(szafka() + fronty([1, 1, 1], "zew")
      + `<path d="M6 18h12M6 60h12" stroke="#8a837c" stroke-width=".8" stroke-dasharray="2 1.5"/>`
      + `<path d="M9 18v42M6.5 22 9 18l2.5 4M6.5 56 9 60l2.5-4" fill="none" stroke="${OR}" stroke-width="1.4"/>`
      + `<text x="4" y="42" font-family="system-ui,Arial" font-size="9" font-weight="800" fill="${OR}" text-anchor="middle">H</text>`, "0 0 80 68");
  }

  // prowadnica z długością (15.12: bez skrótu „NL”)
  function prowadnica() {
    return svg(`<rect x="6" y="24" width="68" height="9" rx="1.5" fill="#fff1e4" stroke="${OR}" stroke-width="1.8"/>`
      + `<rect x="10" y="27" width="60" height="3" rx="1" fill="${OR}" opacity=".55"/>`
      + `<path d="M6 40v6M74 40v6M6 43h68M10 41l-4 2 4 2M70 41l4 2-4 2" fill="none" stroke="${CZ}" stroke-width="1.1"/>`
      + `<text x="40" y="56" font-family="system-ui,Arial" font-size="9" font-weight="800" fill="${CZ}" text-anchor="middle">długość</text>`);
  }

  // Mocowanie → „Prowadnica”: otwarta szafka bez frontu, w środku pod skosem pomarańczowa prowadnica
  function mocProwadnica() {
    return svg(szafka()
      + `<polygon points="20,18 38,18 38,48 20,60" fill="#dcc8ae"/>`                    // lewa ściana w środku
      + `<polygon points="38,18 60,18 60,48 38,48" fill="${WN}"/>`                     // plecy
      + `<polygon points="20,60 38,48 60,48 60,60" fill="#e3d3bf"/>`                   // wieniec dolny
      + `<path d="M38 18v30M38 48 20 60M38 48h22" stroke="#8a837c" stroke-width=".8"/>`
      + `<path d="M21.5 45 36.5 35" stroke="${OR}" stroke-width="3.6" stroke-linecap="round"/>`   // prowadnica pod skosem
      + `<rect x="20" y="18" width="40" height="42" fill="none" stroke="${CZ}" stroke-width="1.3"/>`, "0 0 80 68", "mini ax duzy-obr");
  }

  // Mocowanie → „Front”: front z dwiema pionowymi pomarańczowymi kreskami z lewej i prawej
  function mocFront() {
    return svg(`<polygon points="12,22 18,18 70,18 64,22" fill="#f6efe6" stroke="${CZ}" stroke-width="1.2"/>`
      + `<polygon points="64,22 70,18 70,48 64,52" fill="#e3d3bf" stroke="${CZ}" stroke-width="1.2"/>`
      + `<rect x="12" y="22" width="52" height="30" fill="${FR}" stroke="${CZ}" stroke-width="1.3"/>`
      + `<path d="M19 26v22M57 26v22" stroke="${OR}" stroke-width="3.4" stroke-linecap="round"/>`, "0 0 80 68", "mini ax duzy-obr");
  }

  // Front od tyłu (strona wewnętrzna) z otworami mocowania: wysokości od dołu frontu po lewej, odległość od boku u dołu.
  // ot – wysokości osi otworów od dołu frontu [mm] albo null (wymiar wzorem, np. FST + 22,5); bok – tekst
  function frontOtwory(ot, bok, dolTekst) {
    const W = 300, x0 = 92, fw = 190, y0 = 14, fh = 150, yb = y0 + fh;
    const max = ot ? Math.max(...ot) : 40, sk = Math.min(1.6, (fh - 22) / max);
    const ys = ot ? ot.map(v => yb - v * sk) : [yb - 40, yb - 72];
    const xl = x0 + 26, xr = x0 + fw - 26;
    const T = (x, y, t, o) => `<text x="${x}" y="${y}" font-family="system-ui,Arial" font-size="${(o && o.fs) || 12}" font-weight="${(o && o.fw) || 700}" fill="${(o && o.c) || CZ}" text-anchor="${(o && o.a) || "end"}">${t}</text>`;
    let b = `<rect x="${x0}" y="${y0}" width="${fw}" height="${fh}" fill="${FR}" stroke="${CZ}" stroke-width="1.6"/>`;
    b += T(x0 + fw / 2, y0 + 22, "front – strona wewnętrzna", { a: "middle", fs: 11, fw: 500, c: "#8a837c" });
    ys.forEach((y, i) => {
      [xl, xr].forEach(x => b += `<circle cx="${x}" cy="${y.toFixed(1)}" r="5" fill="${OR}"/>`);
      b += `<path d="M${x0 - 6} ${y.toFixed(1)}H${xl - 7}" stroke="#8a837c" stroke-width=".8" stroke-dasharray="3 2"/>`;
      b += T(x0 - 10, y + 4, ot ? String(Math.round(ot[i])) : i === 0 ? dolTekst : "+ " + "…");
    });
    b += `<path d="M${x0 - 4} ${yb}H${x0 - 60}" stroke="#8a837c" stroke-width=".8"/>` + T(x0 - 10, yb + 14, "od dołu frontu", { fs: 10, fw: 500, c: "#8a837c" });
    if (bok) {
      b += `<path d="M${x0} ${yb + 10}V${yb + 22}M${xl} ${ys[0] + 8}V${yb + 22}M${x0} ${yb + 18}H${xl}" stroke="${OR}" stroke-width="1.2"/>`;
      b += T(xl + 6, yb + 22, bok + " od boku", { a: "start", fs: 11, c: OR });
    }
    return svg(b, `0 0 ${W} ${yb + 30}`, "rysunek sz-rys-front");
  }

  // 14.12 (v59): obrazki szafek z modeli 3D Pana Adama (js/szafki-3d.js); bez WebGL – dotychczasowe rysunki
  const K3 = window.SZAFKI_3D, z3 = (f, stary) => K3 ? (...a) => f(...a) || stary(...a) : stary;
  window.OBRAZKI_SZUFLADY = { rodzaj: z3(t => K3.rodzaj(t), rodzaj), szuflady: z3((w, o) => K3.szuflady(w, o), szuflady), korpus, prowadnica,
    mocProwadnica: z3(() => K3.mocProwadnica(), mocProwadnica), mocFront: z3(() => K3.mocFront(), mocFront), frontOtwory };
})();
