// Interfejs aplikacji: ekrany, pytania kreatora (duże guziki), podsumowanie, odtwarzacz kroków.
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const fmt = v => (Math.round(v * 10) / 10).toString().replace(".", ",");
  let DANE = null, odp = {}, historia = [], scen = null, gotowy3D = false;

  // ---------- ekrany ----------
  function pokaz(id, naglowek) {
    document.querySelectorAll(".ekran").forEach(e => e.hidden = e.id !== id);
    $("naglowek").textContent = naglowek || "Przymiar – ustawienia";
    $("licznik").textContent = "";
    $("wstecz").disabled = id === "ekr-start";
    $("dom").disabled = id === "ekr-start";
  }
  function idzDo(krok) { historia.push(krok); krok(); }
  $("dom").onclick = () => { historia = []; pokaz("ekr-start"); };
  $("wstecz").onclick = () => {
    historia.pop();
    const k = historia[historia.length - 1];
    if (k) k(); else { historia = []; pokaz("ekr-start"); }
  };

  // ---------- pytanie: kafelki z obrazkami → wybór → „Dalej” ----------
  // Nic nie jest wybrane domyślnie: dopiero kafelek albo wpis uzupełnia pola i włącza „Dalej” (Pan Adam 09.12).
  // guziki: {t, s, img, v, ust()}  · pola: {etykiety, min, max, img(i), wartosci() , zapisz(v)} · dalej()
  function pytanie({ tytul, opis, guziki, pola, dalej, wybrany, naglowek }) {
    pokaz("ekr-pytanie", naglowek || "Kreator szuflad");
    $("p-tytul").textContent = tytul;
    $("p-opis").innerHTML = opis || ""; $("p-opis").hidden = !opis;
    const g = $("p-guziki"); g.innerHTML = "";
    const w = $("p-wpisz"); w.innerHTML = ""; w.hidden = !pola;
    const dal = $("p-dalej"); dal.disabled = true;
    let inp = [], err = null;
    const wlacz = () => { dal.disabled = false; };
    const zaznacz = e => { g.querySelectorAll(".duzy").forEach(x => x.classList.toggle("wybrany", x === e)); };
    guziki.forEach(bt => {
      const e = document.createElement("button");
      e.className = "duzy" + (bt.img ? " zobr" : "");
      e.innerHTML = (bt.img || "") + `<span class="txt"><b>${bt.t}</b>${bt.s ? `<small>${bt.s}</small>` : ""}</span>`;
      if (bt.wyl) e.disabled = true;
      else e.onclick = () => { bt.ust(); zaznacz(e); if (pola) wypelnij(); wlacz(); };
      if (!bt.wyl && wybrany !== undefined && JSON.stringify(wybrany) === JSON.stringify(bt.v)) { e.classList.add("wybrany"); wlacz(); }
      g.appendChild(e);
    });
    function wypelnij() { const v = pola.wartosci(); inp.forEach((x, i) => x.value = v && v[i] != null ? fmt(v[i]) : ""); }
    if (pola) {
      if (pola.naglowek) { const h = document.createElement("p"); h.className = "opis"; h.textContent = pola.naglowek; w.appendChild(h); }
      inp = pola.etykiety.map((et, i) => {
        const lb = document.createElement("label");
        lb.innerHTML = (pola.img ? pola.img(i) : "") + `<span>${et}</span>`;
        const x = document.createElement("input"); x.type = "text"; x.inputMode = "decimal"; x.value = "";
        x.oninput = () => { zaznacz(null); if (inp.every(y => String(y.value).trim() !== "")) wlacz(); else dal.disabled = true; };
        lb.appendChild(x); w.appendChild(lb); return x;
      });
      err = document.createElement("div"); err.className = "blad"; w.appendChild(err);
      if (wybrany !== undefined) wypelnij();
    }
    dal.onclick = () => {
      if (pola) {
        const v = inp.map(x => parseFloat(String(x.value).replace(",", ".")));
        if (v.some(x => !(x >= pola.min && x <= pola.max))) { err.textContent = `Proszę wpisać wymiar od ${pola.min} do ${pola.max} mm.`; return; }
        pola.zapisz(v);
      }
      dalej();
    };
  }

  // ---------- kreator szuflad ----------
  const O = window.OBRAZKI;
  const P = {
    producent() {
      pytanie({ tytul: "Producent szuflad", wybrany: odp.prod,
        guziki: DANE.producenci.map(p => ({ t: p.nazwa, s: p.systemy.map(x => x.nazwa).filter((v, i, a) => a.indexOf(v) === i).join(", "), img: O.logo(p.nazwa), v: p.id, ust: () => { if (odp.prod !== p.id) delete odp.sys; odp.prod = p.id; } }))
          .concat(DANE.wPrzygotowaniu.map(n => ({ t: n, s: "dane w przygotowaniu", img: O.logo(n), wyl: true }))),
        dalej: () => idzDo(P.system) });
    },
    system() {
      const prod = DANE.producenci.find(p => p.id === odp.prod);
      pytanie({ tytul: `Który system ${prod.nazwa}?`, wybrany: odp.sys,
        guziki: prod.systemy.map(x => ({ t: x.nazwa, s: x.opis, v: x.id, ust: () => { if (odp.sys !== x.id) delete odp.nl; odp.sys = x.id; } }))
          .concat((prod.wPrzygotowaniu || []).map(n => ({ t: n, s: "dane w przygotowaniu", wyl: true }))),
        dalej: () => idzDo(P.rodzaj) });
    },
    rodzaj() {
      pytanie({ tytul: "Jaki front szuflady?", wybrany: odp.rodzaj, guziki: [
        { t: "Szuflada zewnętrzna", s: "front nachodzi na krawędź korpusu", img: O.rodzaj("zew"), v: "zew", ust: () => { odp.rodzaj = "zew"; } },
        { t: "Szuflada wewnętrzna", s: "front schowany w korpusie", img: O.rodzaj("wew"), v: "wew", ust: () => { odp.rodzaj = "wew"; odp.podwojny = false; } },
        { t: "Wewnętrzna z frontem podwójnym", s: "szuflada za dodatkowym frontem – otwory cofnięte ok. 5 mm w głąb (do potwierdzenia)", img: O.rodzaj("dwa"), v: "dwa", ust: () => { odp.rodzaj = "dwa"; } }],
        dalej: () => idzDo(odp.rodzaj === "zew" ? P.liczba : P.cofniecie) });
    },
    cofniecie() {
      const dwa = odp.rodzaj === "dwa", typ = dwa ? DANE.wspolne.cofnieciePodwojne : { mm: DANE.wspolne.gruboscFrontu, spr: true };
      pytanie({ tytul: "O ile cofnięte są otwory?", opis: dwa ? "Szuflada stoi za dodatkowym frontem. O tyle przesuwamy czarne przymiary w głąb." : "Zwykle o grubość frontu. O tyle przesuwamy kreskę 0 przymiaru.",
        wybrany: odp.cofniecie === typ.mm ? typ.mm : undefined,
        guziki: [{ t: `${typ.mm} mm`, s: dwa ? "wartość robocza – do potwierdzenia" : "typowa grubość frontu", v: typ.mm, ust: () => { odp.cofniecie = typ.mm; } }],
        pola: { naglowek: "Albo wpisz inny wymiar:", etykiety: ["Cofnięcie (mm):"], min: 1, max: 150, wartosci: () => [odp.cofniecie], zapisz: v => { odp.cofniecie = v[0]; } },
        dalej: () => idzDo(P.liczba) });
    },
    liczba() {
      const wz = { 1: [1], 2: [1, 1], 3: [1, 1, 1] };
      pytanie({ tytul: "Ile szuflad w szafce?", wybrany: odp.n, guziki: [
        { t: "1 szuflada", s: "jeden duży front na dole – np. kosz na śmieci", img: O.szafka(wz[1]), v: 1 },
        { t: "2 szuflady", s: "dwa fronty", img: O.szafka(wz[2]), v: 2 },
        { t: "3 szuflady", s: "trzy fronty", img: O.szafka(wz[3]), v: 3 }].map(b => Object.assign(b, { ust: () => { if (odp.n !== b.v) delete odp.fronty; odp.n = b.v; } })),
        dalej: () => idzDo(P.sposob) });
    },
    sposob() {      // na listwie (dwa kątowniki) albo bez listwy: płaskownik z czarnym przymiarem i stopką C – js/szuflady-plaskownik.js
      const zew = odp.rodzaj === "zew";
      pytanie({ tytul: "Na czym ustawiamy szuflady?", wybrany: odp.sposob, guziki: [
        { t: "Na listwie (dwa kątowniki)", s: "kątowniki L i P skręcone w listwę, płaskowniki na pinach – wszystkie szuflady naraz", img: O.przyrzad("piny"), v: "listwa", ust: () => { odp.sposob = "listwa"; } },
        { t: "Na płaskowniku z czarnym przymiarem", s: zew ? "bez kątowników: płaskownik z czarnym przymiarem i stopką C, szuflada po szufladzie" : "na razie tylko dla szuflad zewnętrznych", img: window.KREATOR_PLASKOWNIK.obrazek(), v: "plaskownik", wyl: !zew, ust: () => { odp.sposob = "plaskownik"; } }],
        dalej: () => idzDo(P.tryb) });
    },
    tryb() {
      pytanie({ tytul: "Sposób ustawienia", wybrany: odp.tryb, guziki: [
        { t: "Ustawienie automatyczne na pinach", s: "przyrząd gotowy do pracy bez zmiany wymiaru, od razu dla obu boków", img: O.przyrzad("piny"), v: "piny", ust: () => { odp.tryb = "piny"; } },
        { t: "Ustawienie dokładne według producenta", s: "osobna regulacja na podziałce dla każdej szuflady", img: O.przyrzad("podzialka"), v: "producent", ust: () => { odp.tryb = "producent"; } }],
        dalej: () => idzDo(P.korpus) });
    },
    korpus() {
      const H = DANE.wspolne.wysokoscKorpusu;
      pytanie({ tytul: "Wysokość korpusu", opis: `${O.korpus()}<span>Wymiar zewnętrzny boku: od spodu korpusu do góry boku (bez nóżek).</span>`,
        wybrany: odp.H === H ? H : odp.H ? "inna" : undefined,
        guziki: [{ t: `${H} mm`, s: "wymiar standardowy – szafka kuchenna dolna", v: H, ust: () => { odp.H = H; } }],
        pola: { naglowek: "Inna wysokość:", etykiety: ["Wysokość korpusu (mm):"], min: 300, max: 1200, wartosci: () => [odp.H], zapisz: v => { if (v[0] !== odp.H) delete odp.fronty; odp.H = v[0]; } },
        dalej: () => idzDo(P.fronty) });
    },
    fronty() {
      const n = odp.n, H = odp.H, s = DANE.wspolne.szczelina.mm, dost = H - (n + 1) * s;
      const podzial = wagi => { const suma = wagi.reduce((a, b) => a + b, 0); const f = wagi.map(w => Math.floor(dost * w / suma)); f[f.length - 1] += dost - f.reduce((a, b) => a + b, 0); return f; };
      const maly = 142, dwaDuze = [(dost - maly) / 2, (dost - maly) / 2, maly].map(Math.floor);
      dwaDuze[1] = dost - maly - dwaDuze[0];
      const opcje = n === 1 ? [{ t: "Jeden front na całą wysokość", f: [dost] }]
        : n === 2 ? [{ t: "Dwa równe fronty", f: podzial([1, 1]) }, { t: "Duży na dole, mały u góry", f: [dost - maly, maly] }]
        : [{ t: "Trzy równe fronty", f: podzial([1, 1, 1]) }, { t: "Dwa duże i mały u góry", f: dwaDuze }, { t: "Duży na dole i dwa mniejsze", f: podzial([5, 2, 2]) }];
      const zgodne = odp.fronty && odp.fronty.length === n ? opcje.find(o => JSON.stringify(o.f) === JSON.stringify(odp.fronty)) : null;
      pytanie({ tytul: "Wysokości frontów", opis: `Liczone od dołu, szczeliny po ${s} mm.`,
        wybrany: zgodne ? zgodne.f : undefined,
        guziki: opcje.map(o => ({ t: o.t, s: o.f.map(fmt).join(" + ") + " mm", img: O.szafka(o.f), v: o.f, ust: () => { odp.fronty = o.f.slice(); } })),
        pola: { naglowek: "Albo wpisz wysokości frontów:", etykiety: Array.from({ length: n }, (_, i) => `Front ${i + 1}${i === 0 ? " (dolny)" : i === n - 1 ? " (górny)" : " (środkowy)"} – mm:`),
          img: i => O.szafka(Array(n).fill(1), { hl: i }), min: 60, max: 1000, wartosci: () => odp.fronty, zapisz: v => { odp.fronty = v; } },
        dalej: () => idzDo(P.nl) });
      if (odp.fronty && odp.fronty.length === n && !zgodne) { const inp = $("p-wpisz").querySelectorAll("input"); odp.fronty.forEach((v, i) => inp[i].value = fmt(v)); $("p-dalej").disabled = false; }
    },
    nl() {
      const sys = DANE.producenci.find(p => p.id === odp.prod).systemy.find(x => x.id === odp.sys);
      pytanie({ tytul: "Długość prowadnicy", opis: "Długość nominalna (NL) z opakowania prowadnicy.", wybrany: odp.nl,
        guziki: sys.prowadnice.map(p => ({ t: `${p.nl} mm`, v: p.nl, s: "otwory: " + p.otwory.map(x => fmt(x.d)).join(" · "), ust: () => { odp.nl = p.nl; } })),
        dalej: () => idzDo(P.wynik) });
    },
    wynik() {
      pokaz("ekr-wynik", "Kreator szuflad");
      const o2 = Object.assign({}, odp, { rodzaj: odp.rodzaj === "dwa" ? "wew" : odp.rodzaj });
      if (odp.rodzaj !== "zew" && odp.sposob === "plaskownik") odp.sposob = "listwa";
      scen = (odp.sposob === "plaskownik" ? window.KREATOR_PLASKOWNIK : window.KREATOR_SZUFLAD).scenariusz(DANE, o2);
      const w = scen.wynik, prod = DANE.producenci.find(p => p.id === odp.prod), sys = w.sys;
      const opisU = u => u.opis ? u.opis : !u.odn ? "⚠ brak ustawienia" : u.pin ? `pin w otworze ${u.pin}` : (u.odn === "dol" ? "" : `bolec, `) + `odczyt ${fmt(u.s)}`;
      const rodzajTxt = odp.rodzaj === "zew" ? "szuflady zewnętrzne" : odp.rodzaj === "dwa" ? `szuflady wewnętrzne z frontem podwójnym, otwory cofnięte o ${fmt(odp.cofniecie)} mm (do potwierdzenia)` : `szuflady wewnętrzne, cofnięte o ${fmt(odp.cofniecie)} mm`;
      const tryb = odp.tryb === "piny" ? "Ustawienie automatyczne na pinach" : "Ustawienie dokładne według producenta";
      let h = `<div class="rys">${w.rysunek || O.wynik(w, odp.H, !!w.komplet)}<p class="podpis">${w.podpis ? w.podpis : w.komplet ? "Dolny i górny płaskownik mają czarny przymiar na zerach. Dolny opiera się o wieniec – to ustawia szufladę 1. Po obróceniu na drugi bok górny przymiar jest na dole." : "Pomarańczowe kółko = pin w otworze listwy. Wymiary od spodu korpusu do osi prowadnicy."}</p></div>`;
      h += `<div class="karta"><b>${prod.nazwa} ${sys.nazwa}</b> · ${rodzajTxt} · korpus ${fmt(odp.H)} mm · prowadnice ${odp.nl} mm · ${tryb}${w.plaskownik ? " · na płaskowniku z czarnym przymiarem, bez listwy" : ""}<br>Punktujemy 2 otwory od przedniej krawędzi: <b>${scen.dwa.map(x => fmt(x.d + (odp.rodzaj !== "zew" ? odp.cofniecie : 0))).join(" i ")} mm</b> (pierwszy i mniej więcej w połowie prowadnicy – pozostałe wkręty montażysta przykręca sam).<br><small>Źródło: ${sys.skad}.${sys.uwaga ? " " + sys.uwaga : ""}</small></div>`;
      w.info.forEach(o => h += `<div class="ostrz">ℹ ${o}</div>`);
      w.ostrz.forEach(o => h += `<div class="ostrz">⚠ ${o}</div>`);
      w.szuflady.slice().reverse().forEach(sz => {
        h += `<div class="karta"><h2>Szuflada ${sz.k + 1}</h2>${sz.front ? `Front ${fmt(sz.front)} mm, o` : "O"}ś prowadnicy ${fmt(sz.h)} mm od spodu korpusu.
          <div class="bok"><b>Pierwszy bok:</b> <span>${opisU(w.boki[1][sz.k])}</span></div>
          <div class="bok"><b>Drugi bok:</b> <span>${opisU(w.boki[2][sz.k])}</span></div></div>`;
      });
      $("w-tresc").innerHTML = h;
      ustawFilm($("w-film"), $("w-film-opis"));
    },
  };
  function ustawFilm(a, opis) {
    if (scen && scen.film) {     // scenariusze z innych kreatorów (np. js/fronty.js) podają własny link
      const f = scen.film, ok = !!(f.spr && f.url);
      a.classList.toggle("wyl", !ok);
      if (ok) { a.href = f.url; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
      opis.textContent = ok ? (f.opis || "film producenta") : (f.opis || "film – w przygotowaniu"); return;
    }
    const prod = DANE.producenci.find(p => p.id === odp.prod);
    const ok = prod.film && prod.film.spr;
    a.classList.toggle("wyl", !ok);
    if (ok) { a.href = prod.film.url; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
    opis.textContent = ok ? `film ${prod.nazwa} – oficjalny kanał producenta` : `film ${prod.nazwa} – w przygotowaniu`;
  }
  $("w-start").onclick = () => idzDo(gracz);

  // ---------- odtwarzacz ----------
  // scen.silnik – nazwa innego silnika (np. "FRONTY_SILNIK" z js/fronty-silnik.js); domyślnie silnik szuflad
  let n = 0, SIL = window.SILNIK;
  const gotowe = {};
  function gracz() {
    pokaz("ekr-gracz", "Animacja");
    const nazwa = scen.silnik || "SILNIK";
    SIL = window[nazwa];
    document.querySelectorAll("#scena > canvas, #scena > div").forEach(e => { e.style.display = (e.dataset.silnik || "SILNIK") === nazwa ? "" : "none"; });
    if (!gotowe[nazwa]) {
      try { if (nazwa === "SILNIK") window.SILNIK.init($("c3d"), $("etykiety")); else SIL.init($("scena")); gotowe[nazwa] = true; gotowy3D = true; }
      catch (e) { $("blad").hidden = false; return; }
    }
    requestAnimationFrame(() => { n = SIL.zaladuj(scen); krok(0); });
  }
  function krok(i) {
    if (i >= n) { koniec(); return; }
    i = SIL.idz(i);
    const k = scen.kroki[i];
    $("g-tekst").textContent = k.tekst;
    $("g-uwaga").hidden = !k.uwaga; $("g-uwaga").textContent = k.uwaga || "";
    $("licznik").textContent = `Krok ${i + 1} z ${n}`;
    $("g-wstecz").disabled = i === 0;
    $("g-dalej").textContent = i === n - 1 ? "Koniec ▶" : "Dalej ▶";
  }
  $("g-dalej").onclick = () => krok(SIL.biezacy() + 1);
  $("g-wstecz").onclick = () => krok(SIL.biezacy() - 1);
  $("g-powtorz").onclick = () => SIL.powtorz();
  const koniecTxt = document.querySelector("#ekr-koniec .opis").textContent;
  function koniec() {
    pokaz("ekr-koniec", "Gotowe");
    document.querySelector("#ekr-koniec .opis").textContent = scen.koniec || koniecTxt;
    ustawFilm($("k-film"), $("k-film-opis"));
  }
  $("k-znowu").onclick = () => { pokaz("ekr-gracz", "Animacja"); krok(0); };
  $("k-nowe").onclick = () => { historia = []; odp = {}; pokaz("ekr-start"); };

  document.querySelector('[data-grupa="szuflady"]').insertAdjacentHTML("afterbegin", window.OBRAZKI.szafka([1, 1, 1]));
  document.querySelector('[data-grupa="szuflady"]').onclick = () => { historia = []; idzDo(P.producent); };

  // ---------- wspólne ekrany dla innych kreatorów (js/fronty.js) ----------
  window.APLIKACJA = {
    pytanie, idzDo, pokaz,
    resetHistorii: () => { historia = []; },
    pokazWynik({ naglowek, html, scen: s }) {
      scen = s; pokaz("ekr-wynik", naglowek);
      $("w-tresc").innerHTML = html;
      ustawFilm($("w-film"), $("w-film-opis"));
    },
    pokazAnimacje: () => idzDo(gracz),
  };

  // ---------- dane i tryb offline ----------
  fetch("dane/szuflady.json").then(r => r.json()).then(d => { DANE = d; zDemo(); }).catch(() => { $("blad").textContent = "Nie udało się wczytać danych aplikacji."; $("blad").hidden = false; });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  pokaz("ekr-start");

  // ?demo – od razu przebieg pilota: GTV, 3 szuflady zewnętrzne, równe fronty
  // ?demo – od razu animacja pilota: GTV AXIS PRO, 3 szuflady zewnętrzne, równe fronty, według producenta
  // ?demo=piny – to samo na pinach 60 / 343 / 626; ?demo=legrabox – Blum LEGRABOX na pinach (otwory przez przymiar)
  function zDemo() {
    const m = /[?&]demo(?:=(\w+))?/.exec(location.search); if (!m) return;
    const s = DANE.wspolne.szczelina.mm, H = DANE.wspolne.wysokoscKorpusu, f = Math.floor((H - 4 * s) / 3);
    const typ = m[1] || "";
    odp = typ === "legrabox" ? { prod: "blum", sys: "legrabox750", rodzaj: "zew", tryb: "piny", n: 3, H, fronty: [0, 0, 0], nl: "400–500" }
        : typ === "plaskownik" ? { prod: "gtv", sys: "axispro", rodzaj: "zew", sposob: "plaskownik", tryb: "piny", n: 3, H, fronty: [283, 283, 142], nl: "450–550" }
        : { prod: "gtv", sys: "axispro", rodzaj: "zew", tryb: typ === "piny" ? "piny" : "producent", n: 3, H, fronty: [f, f, H - 4 * s - 2 * f], nl: "450–550" };
    historia = []; idzDo(P.wynik); if (!/[?&]wynik/.test(location.search)) idzDo(gracz);
  }

})();
