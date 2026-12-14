// Kafelek „Legenda” na ekranie startowym (plan zawiasów v5, pkt 0a – Pan Adam 14.12): nazwy części przyrządu,
// piny (U…) i otwory (O…) z opisem, do czego służą – wszystko z rysunkiem.
// Opisy pinów i otworów: karty listewek prawa.html / lewa.html i karta płaskownika instrukcja.html.
(function () {
  "use strict";
  const OR = "#e8761b", CZ = "#1a1a1a", ALU = "#d9dde2", SZ = "#8a837c";
  const svg = (vb, b) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:340px;height:auto;display:block;margin:6px auto" aria-hidden="true">${b}</svg>`;
  const t = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="system-ui,Segoe UI,Arial" font-size="${(o && o.fs) || 11}" font-weight="${(o && o.fw) || 700}" fill="${(o && o.c) || CZ}" text-anchor="${(o && o.a) || "middle"}">${s}</text>`;
  const pin = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${CZ}"/><circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`;
  const otw = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#fff1e4" stroke="${OR}" stroke-width="1.8"/>`;

  // 1. dwie listwy kątowe (lewa 360 + prawa 366) skręcone razem – 686
  const rysListwy = svg("0 0 340 92",
    `<rect x="10" y="22" width="150" height="16" fill="${ALU}" stroke="#8f969e"/><rect x="160" y="22" width="170" height="16" fill="${ALU}" stroke="#8f969e"/>`
    + `<rect x="10" y="38" width="150" height="6" fill="#bfc5cc" stroke="#8f969e"/><rect x="160" y="38" width="170" height="6" fill="#bfc5cc" stroke="#8f969e"/>`
    + `<line x1="160" y1="16" x2="160" y2="50" stroke="${OR}" stroke-width="2" stroke-dasharray="3 2"/>`
    + t(85, 14, "listwa kątowa lewa (L)") + t(245, 14, "listwa kątowa prawa (P)") + t(170, 66, "skręcone razem: 686 mm", { c: OR })
    + pin(24, 30) + pin(316, 30) + t(170, 84, "piny (bolce) na końcach opierają się o krawędź frontu albo boku", { fs: 10, fw: 500, c: SZ }));
  // 2. przymiar = płaskownik + element uzupełniający (ząb z otworami O29 / O30)
  const rysPrzymiar = svg("0 0 340 92",
    `<rect x="20" y="24" width="250" height="20" fill="${ALU}" stroke="#8f969e" rx="2"/>` + [60, 92, 124, 156, 188, 220].map(x => otw(x, 34)).join("")
    + `<rect x="40" y="44" width="120" height="14" fill="#2b2b2b" rx="2"/><rect x="58" y="44" width="16" height="26" fill="#2b2b2b" rx="2"/>` + otw(66, 62)
    + t(145, 16, "płaskownik") + t(205, 70, "element uzupełniający", { c: OR, a: "start" }) + `<line x1="200" y1="66" x2="162" y2="54" stroke="${OR}" stroke-width="1.2"/>`
    + t(170, 88, "razem: przymiar (4 sztuki w komplecie)", { fs: 10, fw: 500, c: SZ }));
  // 3. element prowadzący – gdy nie korzystamy z listwy kątowej (do dorobienia)
  const rysProw = svg("0 0 340 80",
    `<rect x="40" y="20" width="22" height="50" fill="#2b2b2b" rx="2"/><rect x="62" y="30" width="230" height="20" fill="${ALU}" stroke="#8f969e" rx="2"/>`
    + t(51, 14, "element prowadzący", { c: OR }) + t(180, 66, "płaskownik przykręcony do elementu prowadzącego", { fs: 10, fw: 500, c: SZ }));

  const PINY = [
    ["U1, U2", "kołki ZUP – zawias uzupełniający (front odsunięty o 10)"],
    ["U3, U4", "kołki zawiasu mini Ø26 (front odsunięty o 12)"],
    ["U5", "kołek o górną krawędź frontu – AVENTOS (otwory O5, O6)"],
    ["U6, U7, U8", "bolec o górną krawędź frontu: zawias 100 / 142 / 200 mm"],
    ["U9, U10, U11", "płaskownik na wysokości szuflady (60 / 346 / 632)"],
    ["U12 – U15", "bolec o górną krawędź boku: U12, U13 na końcu L, U14, U15 na końcu P"],
    ["U16", "pin płaskownika – wchodzi w U9, U10 albo U11"],
    ["U17, U18", "kołki oparcia płaskownika o przednią krawędź boku (bez listwy kątowej)"],
    ["U19, U20", "otwory płaskownika na kołki stopki"],
    ["U21 – U26", "otwory stopki na trzpień – wysokość płaskownika od góry boku"],
  ];
  const OTWORY = [
    ["O1", "zawias Ø35 – środek puszki (wkręty W1, W2: 45 / 9,5)"],
    ["O2", "zawias mini Ø26 – środek puszki (wkręty W3, W4)"],
    ["O3, O4", "AVENTOS HK-XS – punkty mocowania"],
    ["O5, O6", "AVENTOS HK-S / HK top – punkty mocowania"],
    ["O7 – O14", "płaskownik: 37 · 69 · 101 · 133 · 165 · 197 · 229 · 261 od przedniej krawędzi boku"],
    ["O29, O30", "element uzupełniający: prowadnik zawiasu – oba otwory naraz (obrócony: O31, O32)"],
  ];
  const tabela = (lista, znak) => `<table style="width:100%;border-collapse:collapse;font-size:15px">${lista.map(([k, o]) => `<tr><td style="padding:5px 8px 5px 0;vertical-align:top;white-space:nowrap"><b style="color:${OR}">${znak} ${k}</b></td><td style="padding:5px 0;border-bottom:1px solid #eee">${o}</td></tr>`).join("")}</table>`;
  const karta = (h, tresc) => `<div class="karta" style="text-align:left"><h2>${h}</h2>${tresc}</div>`;

  function html() {
    return karta("Listwy kątowe", `Dwie listwy kątowe – <b>lewa</b> i <b>prawa</b> – skręcane razem. Na nich podziałka, piny i otwory do frontów.${rysListwy}`)
      + karta("Przymiar", `Przymiar to <b>płaskownik</b> z <b>elementem uzupełniającym</b> (czarny). W komplecie są 4 przymiary.${rysPrzymiar}`)
      + karta("Element prowadzący", `Czarny element, do którego przykręca się płaskownik, gdy nie korzystamy z listwy kątowej. <small>(do dorobienia)</small>${rysProw}`)
      + karta("Piny (U)", `<span style="display:inline-flex;align-items:center;gap:6px"><svg viewBox="0 0 10 10" width="16" height="16">${pin(5, 5)}</svg> kołki i bolce – ustawiają przyrząd</span>${tabela(PINY, "")}`)
      + karta("Otwory (O)", `<span style="display:inline-flex;align-items:center;gap:6px"><svg viewBox="0 0 10 10" width="16" height="16">${otw(5, 5)}</svg> przez nie punktujemy</span>${tabela(OTWORY, "")}`);
  }

  const P = {
    legenda() { window.APLIKACJA.pytanie({ naglowek: "Legenda", tytul: "Legenda", opis: html(), guziki: [], dalej: () => {} }); },
  };
  const b = document.getElementById("s-legenda");
  if (b) b.onclick = () => window.APLIKACJA.idzDo(P.legenda);
  if (window.APLIKACJA && window.APLIKACJA.kreator) window.APLIKACJA.kreator("legenda", { P, odp: () => ({}), ustaw: () => {} });
})();
