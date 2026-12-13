// Dział SYSTEMY PODNOŚNIKÓW: mocowanie frontu AVENTOS (HK-S, HK top, HK-XS, HL, HS, HF). Zawiasy od 13.12 w js/zawiasy.js.
// Dane: dane/fronty.json (tylko tabela ustawień i źródła Blum). Pozycje otworów i bolców liczone z modelu kątownika
// (FRONTY_SILNIK.otwor → js/modele.js). Silnik 3D: js/fronty-silnik.js. Ekrany i odtwarzacz: js/app.js (window.APLIKACJA).
(function () {
  "use strict";
  const fmt = v => (Math.round(v * 10) / 10).toString().replace(".", ",");
  const NAG = "Systemy podnośników";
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
    aventos(typ) { // bok szafki z klapą i kierunkiem otwierania
      let b = r(20, 30, 60, 60, DREWNO, CZ, 1.6) + l(20, 30, 80, 30, CZ, 2);
      const arc = (d) => `<path d="${d}" fill="none" stroke="${OR}" stroke-width="2" stroke-dasharray="4 3"/>`;
      if (typ === "plk") b += r(82, 4, 6, 56, ORJ, OR, 2.2) + arc("M86 60 Q 96 34 86 8");
      else b += r(82, 30, 6, 56, ORJ, OR, 2.2) + arc("M86 86 Q 110 40 50 10") + r(30, 4, 56, 6, "#fafafa", SZ, 1, 1);
      return svg(110, 96, b);
    },
    przyrzad(typ) { // kątownik pojedynczy albo listwa na froncie
      let b = r(34, 4, 40, 90, DREWNO, CZ, 1.4, 2);
      if (typ === "listwa") b += r(22, 0, 14, 96, ALU, CZ, 1.4) + l(22, 48, 36, 48, CZ, 1.2) + c(29, 6, 2.6, OR, OR) + c(29, 90, 2.6, OR, OR);
      else b += r(22, 0, 14, 50, ALU, CZ, 1.4) + c(29, 6, 2.6, OR, OR);
      b += t(64, 98, typ === "listwa" ? "dwa kątowniki" : "jeden kątownik", { fs: 9, c: SZ, fw: 500 });
      return svg(100, 102, b);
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
      {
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
  // szkielet 13.12: kafelek „Systemy podnośników”; zawiasy od 13.12 w js/zawiasy.js (wątek 01b)
  function start() { wczytaj().then(() => { odp = { co: "aventos" }; A().resetHistorii(); A().idzDo(P.aventos); }); }
  const kPod = document.querySelector('[data-grupa="podnosniki"]');
  if (kPod) kPod.onclick = start;

  // ?front=hks | hktop | hkxs | hl | hs | hf (&listwa, &wynik) – od razu animacja; ?front=zawiasy… obsługuje js/zawiasy.js
  const m = /[?&]front=([\w-]+)/.exec(location.search);
  if (m && !/^(zawias|listwa)/.test(m[1])) wczytaj().then(() => {
    const typ = m[1];
    const a = DF.aventos.find(x => x.id === typ) || DF.aventos[0]; odp = { co: "aventos", av: a.id, war: a.warianty ? a.warianty[0].id : undefined, przyrzad: /[?&]listwa/.test(location.search) ? "listwa" : "jeden" };
    A().resetHistorii(); A().idzDo(P.wynik);
    if (!/[?&]wynik/.test(location.search)) A().pokazAnimacje();
  });
  window.KREATOR_FRONTOW = { P, odp: () => odp };
  // odświeżenie strony wraca na ten sam ekran kreatora (js/app.js, sessionStorage)
  if (window.APLIKACJA && window.APLIKACJA.kreator) window.APLIKACJA.kreator("fronty", { P, odp: () => odp, ustaw: o => { odp = o; }, wczytaj });
})();
