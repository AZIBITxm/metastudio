// Interfejs aplikacji: ekrany, pytania kreatora (duże guziki), podsumowanie, odtwarzacz kroków.
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const WERSJA_STRONY = document.currentScript && new URL(document.currentScript.src).searchParams.get("v");
  const fmt = v => { const n = Math.round(v); return isNaN(n) ? String(v) : String(n || 0); };     // v72 (Pan Adam): w meblarstwie pełne mm – bez połówek i dziesiątych (geometria bez zmian)
  let DANE = null, odp = {}, historia = [], scen = null, gotowy3D = false;

  // ---------- ekrany ----------
  function pokaz(id, naglowek) {
    document.querySelectorAll(".ekran").forEach(e => e.hidden = e.id !== id);
    $("naglowek").textContent = id === "ekr-start" ? "" : (naglowek && naglowek !== "Przymiar – ustawienia" ? naglowek : "");   // Pan Adam 14.12: na starcie tylko „Sposób montażu”
    $("licznik").textContent = "";
    $("wstecz").disabled = id === "ekr-start";
    $("dom").disabled = id === "ekr-start";
    if (id === "ekr-start") { historia = []; if (poStarcie) zapisz(); }
    odswiezDol();
  }
  // v72 (Pan Adam): żadnych źródeł, numerów wersji ani notatek roboczych na ekranie – sito na wszystkie ekrany (także moduły szuflad i frontów)
  const ROBOCZE = /Źródło|źródło:|Pan(a|u)? Adam|do potwierdzenia|Placeholder|TERAZ W PRACY|\bwątek\b|\bplan (zawiasów )?v\d|\bquiz\b|\bskad\b|\bwersj[aie] \d/i;
  function sito(root) {
    (root || document).querySelectorAll(".ostrz, .info, small, .sz-male, .sz-blok, #g-uwaga, .uwaga").forEach(e => {
      if (e.children.length > 3) return;                    // tylko liście z notatką, nie całe karty
      if (!ROBOCZE.test(e.textContent)) return;
      if (e.id) { e.hidden = true; e.textContent = ""; } else e.remove();     // stałe elementy (np. #g-uwaga) tylko ukryte
    });
  }
  new MutationObserver(() => sito(document.querySelector("main"))).observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
  window.SITO_ROBOCZE = ROBOCZE;
  // ---------- szkielet 13.12: rodzaje okuć i dolna nawigacja (Wstecz · Strona główna · Dalej) ----------
  function okucia() { pokaz("ekr-okucia", "Pełny przyrząd"); }
  $("s-pelny").onclick = () => idzDo(okucia);
  const widoczny = () => { const e = [...document.querySelectorAll(".ekran")].find(x => !x.hidden); return e ? e.id : ""; };
  // „Dalej” na dole: na pytaniu = „Dalej” kreatora, na wyniku = start instrukcji, w instrukcji = następny krok
  function odswiezDol() {
    const id = widoczny(), d = $("dalej"), t = d.querySelector("i");
    if (id === "ekr-pytanie") { d.disabled = $("p-dalej").disabled; t.textContent = "Dalej"; }
    else if (id === "ekr-wynik" && poKoncu && nastepnyWynik) { d.disabled = false; t.textContent = "Dalej"; }       // v86: po animacji – następna część (zawiasy, narożna)
    else if (id === "ekr-wynik") { d.disabled = $("w-start").hidden; t.textContent = "Instrukcja"; }
    else if (id === "ekr-gracz") { d.disabled = false; t.textContent = $("g-dalej").textContent.startsWith("Zakończ") ? "Zakończ" : "Dalej"; }
    else { d.disabled = true; t.textContent = "Dalej"; }
  }
  new MutationObserver(odswiezDol).observe($("p-dalej"), { attributes: true, attributeFilter: ["disabled", "hidden"] });
  $("dalej").onclick = () => {
    const id = widoczny();
    if (id === "ekr-pytanie") $("p-dalej").click();
    else if (id === "ekr-wynik" && poKoncu && nastepnyWynik) nastepnyWynik();
    else if (id === "ekr-wynik") $("w-start").click();
    else if (id === "ekr-gracz") $("g-dalej").click();
  };
  function idzDo(krok) { historia.push(krok); wejdz(); krok(); zapisz(); }
  function wsteczApp() {
    historia.pop();
    const k = historia[historia.length - 1];
    if (k) { k(); zapisz(); } else pokaz("ekr-start");
  }
  $("dom").onclick = () => { const n = wpisy; wznow = 0; pokaz("ekr-start"); if (n > 0) { ignoruj = true; history.go(-n); } };
  // w instrukcji „Wstecz” cofa o krok animacji; na pierwszym kroku wraca do wyniku; poza tym – krok wstecz przez historię przeglądarki
  $("wstecz").onclick = () => { if (widoczny() === "ekr-gracz" && !$("g-wstecz").disabled) $("g-wstecz").click(); else if (wpisy > 0) history.back(); else wsteczApp(); };

  // ---------- wstecz telefonu / przeglądarki i odświeżenie (Pan Adam 12.12: nie wyrzucać z aplikacji) ----------
  // Poprawka Z5 (Pan Adam 14.12): każdy ekran kreatora to osobny wpis historii, dodany przy kliknięciu (Chrome pomija wpisy
  // dodane bez gestu). Gest „wstecz” = jeden ekran wstecz; dopiero na ekranie startowym „wstecz” wychodzi z aplikacji.
  let wpisy = (history.state && history.state.przymiar) || 0, ignoruj = false, poStarcie = false;
  function wejdz() { wpisy++; history.pushState({ przymiar: wpisy }, ""); }
  addEventListener("popstate", e => {
    wpisy = (e.state && e.state.przymiar) || 0;
    if (ignoruj) { ignoruj = false; return; }
    if (document.querySelector(".menu-dropdown.active")) { zamknijMenu(); wejdz(); return; }
    wsteczApp();
  });
  // Odświeżenie: bieżąca ścieżka kreatora (nazwy kroków) i odpowiedzi w sessionStorage, po przeładowaniu ten sam ekran.
  // Kreatory zgłaszają się przez APLIKACJA.kreator(nazwa, {P, odp(), ustaw(o), wczytaj()}).
  const KREATORY = {};
  const KLUCZ = "przymiar-stan";
  function nazwaKroku(k) {
    if (k === gracz) return ["", "gracz"];
    if (k === okucia) return ["", "okucia"];
    for (const [kr, d] of Object.entries(KREATORY)) for (const [nz, f] of Object.entries(d.P)) if (f === k) return [kr, nz];
    return null;
  }
  function zapisz() {
    try {
      if (!historia.length) { sessionStorage.removeItem(KLUCZ); return; }
      const nz = historia.map(nazwaKroku);
      if (nz.some(x => !x)) return;            // krok spoza rejestru – nie zapisujemy
      const kr = (nz.find(x => x[0]) || [""])[0];
      if (!kr) { if (nz.length === 1 && nz[0][1] === "okucia") sessionStorage.setItem(KLUCZ, JSON.stringify({ kr: "", kroki: ["okucia"] })); return; }
      sessionStorage.setItem(KLUCZ, JSON.stringify({ kr, kroki: nz.map(x => x[1]), odp: KREATORY[kr].odp() }));
    } catch (e) { /* prywatny tryb – bez zapisu */ }
  }
  function przywroc() {
    poStarcie = true;
    let st = null; try { st = JSON.parse(sessionStorage.getItem(KLUCZ) || "null"); } catch (e) { }
    if (st && st.kr === "" && st.kroki[0] === "okucia") { historia = [okucia]; okucia(); return; }
    const d = st && KREATORY[st.kr];
    if (!d || !st.kroki.length) return;
    (d.wczytaj ? d.wczytaj() : Promise.resolve()).then(() => {
      d.ustaw(st.odp || {});
      const kroki = st.kroki.filter(n => n !== "gracz").map(n => n === "okucia" ? okucia : d.P[n]);   // po odświeżeniu animacji – ekran wyniku
      if (!kroki.length || kroki.some(f => typeof f !== "function")) return;
      historia = kroki;
      try { kroki[kroki.length - 1](); zapisz(); } catch (e) { historia = []; pokaz("ekr-start"); }
    });
  }

  // ---------- menu strony (hamburger) ----------
  const menuIk = document.querySelector(".menu-icon"), menuDr = document.querySelector(".menu-dropdown");
  function zamknijMenu() { menuIk.classList.remove("active"); menuDr.classList.remove("active"); menuIk.setAttribute("aria-expanded", "false"); }
  menuIk.onclick = e => { e.stopPropagation(); const a = !menuDr.classList.contains("active"); menuIk.classList.toggle("active", a); menuDr.classList.toggle("active", a); menuIk.setAttribute("aria-expanded", String(a)); };
  document.addEventListener("click", e => { if (!e.target.closest(".menu-container")) zamknijMenu(); });
  menuDr.querySelector(".tu").onclick = e => { e.preventDefault(); zamknijMenu(); $("dom").onclick(); };

  // ---------- pytanie: kafelki z obrazkami → wybór → „Dalej” ----------
  // Nic nie jest wybrane domyślnie: dopiero kafelek albo wpis uzupełnia pola i włącza „Dalej” (Pan Adam 09.12).
  // guziki: {t, s, img, v, ust()}  · pola: {etykiety, min, max, img(i), wartosci() , zapisz(v)} · dalej()
  // Kafelek od razu przechodzi dalej (Pan Adam 09.12); wyjątek natychmiast:false (wysokości frontów) – tam wybór + „Dalej”.
  function pytanie({ tytul, opis, guziki, pola, dalej, wybrany, naglowek, natychmiast }) {
    natychmiast = natychmiast !== false;
    pokaz("ekr-pytanie", naglowek || "Szuflady");
    $("p-tytul").textContent = tytul;
    $("p-opis").innerHTML = opis || ""; $("p-opis").hidden = !opis;
    const g = $("p-guziki"); g.innerHTML = "";
    const w = $("p-wpisz"); w.innerHTML = ""; w.hidden = !pola;
    const dal = $("p-dalej"); dal.disabled = true; dal.hidden = natychmiast && !pola;
    let inp = [], err = null;
    const wlacz = () => { dal.disabled = false; };
    const zaznacz = e => { g.querySelectorAll(".duzy").forEach(x => x.classList.toggle("wybrany", x === e)); };
    guziki.forEach(bt => {
      const e = document.createElement("button");
      e.className = "duzy" + (bt.img ? " zobr" : "") + (bt.polecany ? " polecany" : "");
      e.innerHTML = (bt.img || "") + `<span class="txt">${bt.polecany ? `<em class="znaczek">${bt.polecany}</em>` : ""}<b>${bt.t}</b>${bt.s ? `<small>${bt.s}</small>` : ""}${bt.wyl && bt.powod ? `<small class="powod">${bt.powod}</small>` : ""}</span>`;
      if (bt.wyl) e.disabled = true;
      else e.onclick = () => { bt.ust(); zaznacz(e); if (natychmiast) { dalej(); return; } if (pola) wypelnij(); wlacz(); };
      if (!bt.wyl && wybrany !== undefined && JSON.stringify(wybrany) === JSON.stringify(bt.v)) { e.classList.add("wybrany"); wlacz(); }
      g.appendChild(e);
    });
    function wypelnij() { const v = pola.wartosci(); inp.forEach((x, i) => x.value = v && v[i] != null ? fmt(v[i]) : ""); if (err) err.textContent = "";
      const PO = pola.podpowiedz; if (PO && inp[PO.i]) { inp[PO.i].dataset.recznie = ""; const sg = podp(); if (sg != null && inp[PO.i].value !== "" && inp[PO.i].value !== fmt(sg)) inp[PO.i].dataset.recznie = "1"; sprawdz(); } }
    // pola.podpowiedz = {i, f(wartości), tekst(podpowiedź, wpisane)} – pole podpowiadane, zawsze można wpisać z ręki (Pan Adam 13.12)
    function podp() { const PO = pola.podpowiedz, inne = inp.filter((x, i) => i !== PO.i); return inne.every(x => liczba(x) > 0) ? PO.f(inp.map(liczba)) : null; }
    const liczba = x => parseFloat(String(x.value).replace(",", "."));
    function sprawdz() {      // po wpisie: wylicz pole automatyczne, włącz „Dalej”, gdy wszystko wpisane i poprawne
      const WY = pola.wylicz;
      if (WY) {
        const inne = inp.filter((x, i) => i !== WY.i);
        if (inne.every(x => liczba(x) > 0)) {
          const v = WY.f(inp.map(liczba)); inp[WY.i].value = fmt(v);
          if (v < WY.min) { err.textContent = WY.za_malo(v); dal.disabled = true; return; }
        } else inp[WY.i].value = "";
      }
      const PO = pola.podpowiedz;
      if (PO) {
        const x = inp[PO.i], sg = podp();
        if (!x.dataset.recznie) x.value = sg != null && sg > 0 ? fmt(sg) : "";
        x.parentNode.querySelector(".pp").textContent = sg == null ? "" : PO.tekst(sg, x.value.trim() === "" ? null : liczba(x));
      }
      err.textContent = "";
      dal.disabled = !inp.every(y => String(y.value).trim() !== "");
    }
    if (pola) {
      if (pola.naglowek) { const h = document.createElement("p"); h.className = "opis"; h.textContent = pola.naglowek; w.appendChild(h); }
      // pola.wylicz = {i, f(wartości), min, za_malo(v)} – to pole liczy się samo z pozostałych (Pan Adam 12.12: górny front)
      const WY = pola.wylicz;
      inp = pola.etykiety.map((et, i) => {
        const lb = document.createElement("label");
        const auto = WY && WY.i === i, pp = pola.podpowiedz && pola.podpowiedz.i === i;
        lb.innerHTML = (pola.img ? pola.img(i) : "") + `<span>${et}${auto ? `<small class="auto">wyliczone automatycznie</small>` : ""}${pp ? `<small class="auto pp"></small>` : ""}</span>`;
        const x = document.createElement("input"); x.type = "text"; x.inputMode = "decimal"; x.value = "";
        if (auto) { x.readOnly = true; x.tabIndex = -1; x.className = "auto"; lb.classList.add("auto"); }
        else x.oninput = () => { if (pp) x.dataset.recznie = x.value.trim() ? "1" : ""; zaznacz(null); sprawdz(); };
        lb.appendChild(x); w.appendChild(lb); return x;
      });
      err = document.createElement("div"); err.className = "blad"; w.appendChild(err);
      if (wybrany !== undefined || (pola.wypelnij && pola.wartosci())) { wypelnij(); if (wybrany === undefined) sprawdz(); }
    }
    dal.onclick = () => {
      if (pola) {
        const v = inp.map(x => parseFloat(String(x.value).replace(",", ".")));
        if (v.some(x => !(x >= pola.min && x <= pola.max))) { err.textContent = pola.blad || `Dopuszczalny wymiar: od ${pola.min} do ${pola.max} mm.`; return; }
        pola.zapisz(v);
      }
      dalej();
    };
  }

  // ---------- kreator szuflad ----------
  let MOC_FRONTU = null;                                      // dane/szuflady-fronty.json – wczytywane przy pierwszym wejściu w „Front”
  const O = window.OBRAZKI, OS = window.OBRAZKI_SZUFLADY;     // OS – obrazki działu Szuflady (js/szuflady-obrazki.js, karta 01a)
  const P = {
    producent() {
      pytanie({ tytul: "Producent szuflad", wybrany: odp.prod,
        guziki: DANE.producenci.map(p => ({ t: p.nazwa, s: (n => n.length > 3 ? n.slice(0, 3).join(", ") + ` i ${n.length - 3} ${n.length - 3 === 1 ? "inny" : n.length - 3 < 5 ? "inne" : "innych"}` : n.join(", "))(p.systemy.map(x => x.nazwa).filter((v, i, a) => a.indexOf(v) === i)), img: O.logo(p.nazwa), v: p.id, ust: () => { if (odp.prod !== p.id) delete odp.sys; odp.prod = p.id; } }))
          .concat(DANE.wPrzygotowaniu.map(n => ({ t: n, s: "dane w przygotowaniu", img: O.logo(n), wyl: true }))),
        dalej: () => idzDo(P.system) });
    },
    system() {
      const prod = DANE.producenci.find(p => p.id === odp.prod);
      pytanie({ tytul: `System ${prod.nazwa}`, wybrany: odp.sys,
        guziki: prod.systemy.map(x => ({ t: x.nazwa, s: x.opis, v: x.id, ust: () => { if (odp.sys !== x.id) delete odp.nl; odp.sys = x.id; } }))
          .concat((prod.wPrzygotowaniu || []).map(n => ({ t: n, s: "dane w przygotowaniu", wyl: true }))),
        dalej: () => idzDo(P.rodzaj) });
    },
    rodzaj() {
      pytanie({ tytul: "Rodzaj szuflady", wybrany: odp.rodzaj, guziki: [
        { t: "Szuflada zewnętrzna", s: "front nachodzi na krawędź korpusu", img: OS.rodzaj("zew"), v: "zew", ust: () => { odp.rodzaj = "zew"; } },
        { t: "Szuflada wewnętrzna", s: "front schowany w korpusie", img: OS.rodzaj("wew"), v: "wew", ust: () => { odp.rodzaj = "wew"; odp.podwojny = false; odp.cofniecie = DANE.wspolne.gruboscFrontu; } },
        { t: "Szuflada za frontem", s: "szuflada schowana za dodatkowym dużym frontem – otwory cofnięte ok. 5 mm w głąb (do potwierdzenia)", img: OS.rodzaj("dwa"), v: "dwa", ust: () => { odp.rodzaj = "dwa"; odp.cofniecie = DANE.wspolne.cofnieciePodwojne.mm; } }],
        dalej: () => idzDo(P.liczba) });      // cofnięcie domyślne; inne – linkiem „Inny wymiar” na wyniku
    },
    cofniecie() {
      const dwa = odp.rodzaj === "dwa", typ = dwa ? DANE.wspolne.cofnieciePodwojne : { mm: DANE.wspolne.gruboscFrontu, spr: true };
      pytanie({ tytul: "Cofnięcie otworów", opis: dwa ? "Szuflada stoi za dodatkowym frontem. O tę wartość cofa się otwory w głąb korpusu." : "Zwykle o grubość frontu. O tę wartość cofa się otwory w głąb korpusu.",
        wybrany: odp.cofniecie === typ.mm ? typ.mm : undefined,
        guziki: [{ t: `${typ.mm} mm`, s: dwa ? "wartość robocza – do potwierdzenia" : "typowa grubość frontu", v: typ.mm, ust: () => { odp.cofniecie = typ.mm; } }],
        pola: { naglowek: "Inny wymiar:", etykiety: ["Cofnięcie (mm):"], min: 1, max: 150, wartosci: () => [odp.cofniecie], zapisz: v => { odp.cofniecie = v[0]; } },
        dalej: () => idzDo(P.mocowanie) });
    },
    liczba() {
      const wz = { 1: [1], 2: [1, 1], 3: [1, 1, 1] };
      pytanie({ tytul: "Ilość szuflad", wybrany: odp.n, guziki: [
        { t: "1 szuflada", s: "jeden duży front – np. kosz na śmieci", img: OS.szuflady(wz[1]), v: 1 },
        { t: "2 szuflady", s: "dwa fronty", img: OS.szuflady(wz[2]), v: 2 },
        { t: "3 szuflady", s: "trzy fronty", img: OS.szuflady(wz[3]), v: 3 }].map(b => Object.assign(b, { ust: () => { if (odp.n !== b.v) delete odp.fronty; odp.n = b.v; } })),
        dalej: () => { odp.innyWymiar = false; idzDo(P.szafka); } });
    },
    korpus() {
      const H = DANE.wspolne.wysokoscKorpusu;
      pytanie({ tytul: "Wysokość korpusu", opis: `${OS.korpus()}<span>Wymiar zewnętrzny boku: od spodu korpusu do góry boku (bez nóżek).</span>`,
        wybrany: odp.H === H ? H : odp.H ? "inna" : undefined,
        guziki: [{ t: `${H} mm`, s: "wymiar standardowy – szafka kuchenna dolna", v: H, ust: () => { if (odp.H !== H) delete odp.fronty; odp.H = H; window.SZAFKA.ustaw({ typ: "klas", H }); odp.szafka = window.SZAFKA.stan(); } }],
        pola: { naglowek: "Inna wysokość:", etykiety: ["Wysokość korpusu (mm):"], min: 300, max: 1200, wartosci: () => [odp.H], zapisz: v => { if (v[0] !== odp.H) delete odp.fronty; odp.H = v[0]; window.SZAFKA.ustaw({ typ: "klas", H: v[0] }); odp.szafka = window.SZAFKA.stan(); } },
        dalej: () => idzDo(P.fronty) });
    },
    fronty() {
      const n = odp.n, s = DANE.wspolne.szczelina.mm, dost = dostFrontow(), H = odp.H, sz = odp.szafka || { typ: "klas" };
      const podzial = wagi => { const suma = wagi.reduce((a, b) => a + b, 0); const f = wagi.map(w => Math.floor(dost * w / suma)); f[f.length - 1] += dost - f.reduce((a, b) => a + b, 0); return f; };
      const maly = 142, dwaDuze = [(dost - maly) / 2, (dost - maly) / 2, maly].map(Math.floor);
      dwaDuze[1] = dost - maly - dwaDuze[0];
      let opcje = n === 1 ? [{ t: "Jeden front na całą wysokość", f: [dost] }]
        : n === 2 ? [{ t: "Dwa równe fronty", f: podzial([1, 1]) }, { t: "Duży na dole, mały u góry", f: [dost - maly, maly] }]
        : [{ t: "Trzy równe fronty", f: podzial([1, 1, 1]) }, { t: "Dwa duże i mały u góry", f: dwaDuze }, { t: "Duży na dole i dwa mniejsze", f: podzial([5, 2, 2]) }];
      // szafka z pochwytem / wyższa: dolne fronty pod piny (283 + 283), górny wychodzi (Pan Adam 13.12)
      if (sz.typ !== "klas" && n > 1) {
        const pf = frontyNaPinach();
        opcje = [{ t: n === 2 ? "Dolny front pod piny, górny wychodzi" : "Dwa dolne pod piny, górny wychodzi", f: pf, pol: "Na pinach" }].concat(opcje.filter(o => JSON.stringify(o.f) !== JSON.stringify(pf)));
      }
      const zgodne = odp.fronty && odp.fronty.length === n ? opcje.find(o => JSON.stringify(o.f) === JSON.stringify(odp.fronty)) : null;
      const wym = sz.typ === "poch" ? `fronty razem ${fmt(sz.razem)} mm (korpus ${fmt(H)} mm, górny front wystaje ponad korpus)` : `korpus ${fmt(H)} mm`;
      pytanie({ tytul: "Wysokości frontów", opis: `Liczone od dołu, szczeliny po ${s} mm. Wymiar: ${wym}.`,
        wybrany: zgodne ? zgodne.f : undefined,
        guziki: opcje.map(o => ({ t: o.t, s: o.f.map(fmt).join(" + ") + " mm", img: OS.szuflady(o.f), v: o.f, polecany: o.pol || "", ust: () => { odp.fronty = o.f.slice(); } })),
        pola: { naglowek: "Inne wysokości frontów:", etykiety: Array.from({ length: n }, (_, i) => `Front ${i + 1}${i === 0 ? " (dolny)" : i === n - 1 ? " (górny)" : " (środkowy)"} – mm:`),
          img: i => OS.szuflady(Array(n).fill(1), { hl: i }), min: 30, max: 1500, wartosci: () => odp.fronty && odp.fronty.length === n ? odp.fronty : null, zapisz: v => { odp.fronty = v; },
          wypelnij: true,
          // górny front wychodzi z wymiaru, ale zawsze można go wpisać z ręki – nic nie blokuje (Pan Adam 13.12)
          podpowiedz: n > 1 ? { i: n - 1, f: v => Math.round((dost - v.slice(0, n - 1).reduce((a, b) => a + b, 0)) * 10) / 10,
            tekst: (sg, w) => sg <= 0 ? `dolne fronty przekraczają wymiar o ${fmt(-sg)} mm; wymiar górnego frontu podaje się ręcznie`
              : w == null || Math.abs(w - sg) < 0.05 ? `do wymiaru zostaje ${fmt(sg)} mm; dopuszczalna jest inna wartość`
              : `do wymiaru zostaje ${fmt(sg)} mm, wpisane ${fmt(w)} – o ${fmt(Math.abs(w - sg))} mm ${w > sg ? "więcej" : "mniej"}` } : null },
        natychmiast: false, dalej: () => idzDo(!odp.innyWymiar ? P.nl : odp.rodzaj === "zew" ? P.mocowanie : P.cofniecie) });
    },
    nl() {
      const sys = DANE.producenci.find(p => p.id === odp.prod).systemy.find(x => x.id === odp.sys);
      pytanie({ tytul: "Długość prowadnicy", opis: `${OS.prowadnica()}<span>Długość nominalna (NL) – jest na opakowaniu prowadnicy.</span>`, wybrany: odp.nl,
        guziki: sys.prowadnice.map(p => ({ t: `${p.nl} mm`, v: p.nl, s: "otwory: " + p.otwory.map(x => fmt(x.d)).join(" · "), ust: () => { odp.nl = p.nl; } })),
        dalej: () => idzDo(P.mocowanie) });
    },
    // Mocowanie na końcu ścieżki (Pan Adam 13.12): dwa kafelki „Prowadnica” i „Front”; pomarańczowe = to, co montujemy
    mocowanie() {
      pytanie({ tytul: "Mocowanie", wybrany: odp.moc, guziki: [
        { t: "Prowadnica", s: "otwory w boku korpusu – przyrząd na pinach", img: OS.mocProwadnica(), v: "prowadnica", ust: () => { odp.moc = "prowadnica"; } },
        { t: "Front", s: "otwory mocowania frontu szuflady", img: OS.mocFront(), v: "front", ust: () => { odp.moc = "front"; } }],
        dalej: () => {
          if (odp.moc === "front") { idzDo(P.front); return; }
          // na pinach jako pierwsza odpowiedź; gdy piny nie pasują – najszybszy możliwy sposób (zmiana małym linkiem na wyniku)
          const m = metody().filter(x => x.ok), w = m.find(x => x.id === "piny") || m[0];
          if (!w) { idzDo(P.metoda); return; }
          odp.metoda = w.id; Object.assign(odp, w.odp); idzDo(P.wynik);
        } });
      $("p-guziki").querySelectorAll(".duzy").forEach(e => e.classList.add("kafel"));    // dwa kafelki obok siebie (app.css, dział Szuflady)
    },
    // Mocowanie frontu szuflady: otwory we froncie z dane/szuflady-fronty.json (rozdział 8 danych, wątek 06).
    // System bez danych – „wymiary w przygotowaniu” (nie zgadujemy).
    front() {
      const prod = DANE.producenci.find(p => p.id === odp.prod), sys = prod.systemy.find(x => x.id === odp.sys);
      const pokazFront = MF => {
        let d = MF && MF.systemy[odp.sys]; if (d && d.jak) d = MF.systemy[d.jak];
        const fr = (odp.fronty || []).map((v, i, a) => `<li>Szuflada ${i + 1}${i === 0 ? " (dolna)" : i === a.length - 1 ? " (górna)" : ""}: front ${fmt(v)} mm</li>`).reverse().join("");
        let h = `<span class="sz-front">${OS.mocFront()}<b>${prod.nazwa} ${sys.nazwa}</b><br>Fronty: ${(odp.fronty || []).map(fmt).join(" + ")} mm, szczeliny po ${fmt(DANE.wspolne.szczelina.mm)} mm.</span>`;
        if (!d) {
          h += `<span class="ostrz sz-blok">ℹ Wymiary otworów mocowania frontu dla systemu ${prod.nazwa} ${sys.nazwa} są w przygotowaniu i pochodzą z oficjalnych katalogów producenta. Do tego czasu front mocuje się według instrukcji producenta.</span>`;
        } else {
          const ot = w => w.dol == null ? null : w.rozstaw.reduce((a, r) => (a.push(Math.round((a[a.length - 1] + r) * 10) / 10), a), [w.dol]);
          const w0 = d.warianty[0];
          h += `<span class="sz-blok sz-rys">${OS.frontOtwory(ot(w0), d.bok ? d.bok.split(" (")[0] : null, w0.dolTekst)}</span>`;
          h += `<span class="karta sz-blok"><b>Mocowanie:</b> ${d.mocowanie}<br><b>Otwór:</b> ${d.otwor}<br><b>Od boku:</b> ${d.bok ? `${d.bok} – ${d.bokOd}` : "w przygotowaniu"}</span>`;
          d.warianty.forEach(w => {
            const o = ot(w);
            h += `<span class="karta sz-blok"><b>${w.nazwa}</b><br>Otwory od dołu frontu: <b>${o ? o.map(fmt).join(" · ") + " mm" : `${w.dolTekst}, potem co ${w.rozstaw.map(fmt).join(" · ")} mm`}</b>`
              + `${o && w.dol ? `<br><small>pierwszy otwór ${fmt(w.dol)} mm nad dolną krawędzią frontu (najmniej), potem w górę ${w.rozstaw.map(r => "+" + fmt(r)).join(" ")}</small>` : ""}</span>`;
          });
          h += `<span class="sz-blok sz-male">Gdy front schodzi niżej niż spód szuflady, wszystkie otwory przesuwa się w górę o tę samą wartość.${d.skroty ? "" : ""}${/FA|NF|FAS/.test(d.bok || "") ? " FA / NF / FAS – nałożenie frontu na bok korpusu." : ""}${/FST/.test(JSON.stringify(d.warianty)) ? " FST – wymiar z katalogu Grass." : ""}</span>`;
          if (d.uwaga) h += `<span class="ostrz sz-blok">${d.spr === false ? "⚠" : "ℹ"} ${d.uwaga}</span>`;
        }
        if (fr) h += `<ul class="sz-lista">${fr}</ul>`;
        h += `<span class="sz-blok sz-inny"><a href="#" id="sz-wymiar">Inny wymiar korpusu lub frontów</a></span>`;
        pytanie({ tytul: "Mocowanie frontu", naglowek: "Szuflady", guziki: [], dalej: () => {}, opis: h });
        $("sz-wymiar").onclick = e => { e.preventDefault(); odp.innyWymiar = true; idzDo(P.szafka); };
      };
      if (MOC_FRONTU) { pokazFront(MOC_FRONTU); return; }
      pokazFront(null);      // od razu ekran, dane dochodzą po chwili
      fetch("dane/szuflady-fronty.json", { cache: "no-cache" }).then(r => r.json()).then(d => { MOC_FRONTU = d; if ($("p-tytul").textContent === "Mocowanie frontu") pokazFront(d); }).catch(() => {});
    },
    // Sposób ustawienia NA KOŃCU, po wszystkich wymiarach (Pan Adam 09.12): aplikacja sprawdza, co się da, i podświetla najszybsze.
    metoda() {
      const m = metody();
      // najszybszy = najmniej kroków animacji (przy remisie kolejność: piny, wymiary, przymiar)
      const kroki = x => { try { const o = Object.assign({}, odp, x.odp, { rodzaj: odp.rodzaj === "dwa" ? "wew" : odp.rodzaj });
        return (x.odp.sposob === "plaskownik" ? window.KREATOR_PLASKOWNIK : window.KREATOR_SZUFLAD).scenariusz(DANE, o).kroki.length; } catch (e) { return 1e9; } };
      const naj = m.filter(x => x.ok).map(x => ({ x, k: kroki(x) })).sort((a, b) => a.k - b.k)[0];
      const obr = { piny: O.przyrzad("piny"), wymiary: O.przyrzad("podzialka"), przymiar: window.KREATOR_PLASKOWNIK ? window.KREATOR_PLASKOWNIK.obrazek() : "" };
      pytanie({ tytul: "Sposób ustawienia", opis: "Aplikacja sprawdziła wymiary. Najszybszy możliwy sposób jest zaznaczony.",
        wybrany: undefined,
        guziki: m.map(x => ({ t: x.t, s: x.s, img: obr[x.id], v: x.id, wyl: !x.ok, powod: x.powod, polecany: naj && x === naj.x ? "Najszybciej" : "", ust: () => { odp.metoda = x.id; Object.assign(odp, x.odp); } })),
        dalej: () => idzDo(P.wynik) });
    },
    wynik() {
      pokaz("ekr-wynik", "Szuflady"); $("w-koniec").hidden = true;
      const o2 = Object.assign({}, odp, { rodzaj: odp.rodzaj === "dwa" ? "wew" : odp.rodzaj });
      scen = (odp.sposob === "plaskownik" ? window.KREATOR_PLASKOWNIK : window.KREATOR_SZUFLAD).scenariusz(DANE, o2);
      const w = scen.wynik, prod = DANE.producenci.find(p => p.id === odp.prod), sys = w.sys;
      const opisU = u => u.opis ? u.opis : !u.odn ? "⚠ brak ustawienia" : u.pin ? `pin w otworze ${u.pin}` : (u.odn === "dol" ? "" : `bolec, `) + `odczyt ${fmt(u.s)}`;
      const rodzajTxt = odp.rodzaj === "zew" ? "szuflady zewnętrzne" : odp.rodzaj === "dwa" ? `szuflady wewnętrzne z frontem podwójnym, otwory cofnięte o ${fmt(odp.cofniecie)} mm (do potwierdzenia)` : `szuflady wewnętrzne, cofnięte o ${fmt(odp.cofniecie)} mm`;
      const tryb = { piny: "Listwa na pinach (obie strony)", wymiary: "Listwa z wymiarami", przymiar: "Przymiar (płaskownik + stopka C)" }[odp.metoda] || (odp.tryb === "piny" ? "Listwa na pinach" : "Listwa z wymiarami");
      let h = `<div class="rys">${w.rysunek || O.wynik(w, odp.H, !!w.komplet)}<p class="podpis">${w.podpis ? w.podpis : w.komplet ? "Dolny i górny płaskownik mają element uzupełniający na zerach. Dolny opiera się o wieniec – to ustawia szufladę 1. Po obróceniu na drugi bok górny przymiar jest na dole." : "Pomarańczowe kółko = pin w otworze listwy. Wymiary od spodu korpusu do osi prowadnicy."}</p></div>`;
      h += `<p class="sz-inny"><a href="#" id="sz-inny">Inny sposób ustawienia (podziałka, przymiar)</a> · <a href="#" id="sz-wymiar">Inny wymiar</a></p>`;
      h += `<div class="karta"><b>${prod.nazwa} ${sys.nazwa}</b> · ${rodzajTxt} · korpus ${fmt(odp.H)} mm · prowadnice ${odp.nl} mm<br>Punktuje się 2 otwory od przedniej krawędzi: <b>${scen.dwa.map(x => fmt(x.d + (odp.rodzaj !== "zew" ? odp.cofniecie : 0))).join(" i ")} mm</b> (pierwszy i mniej więcej w połowie prowadnicy – pozostałe wkręty montażysta przykręca sam).</div>`;
      w.ostrz.forEach(o => h += `<div class="ostrz">⚠ ${o}</div>`);
      // szafka z pochwytem / wyższa (Pan Adam 13.12): szuflady od dołu, zmienia się tylko miejsce nad górną szufladą
      const szf = odp.szafka || { typ: "klas" }, gorna = w.szuflady[w.szuflady.length - 1];
      if (szf.wystawanie > 0) h += `<div class="ostrz">ℹ Górny front wystaje ${fmt(szf.wystawanie)} mm ponad korpus ${fmt(odp.H)} mm.</div>`;
      if (gorna && odp.n > 1) {
        const wolne = Math.round((odp.H - DANE.wspolne.gruboscWienca.mm - gorna.h) * 10) / 10;
        h += `<div class="ostrz">ℹ Nad osią szuflady ${gorna.k + 1} do wieńca górnego zostaje ok. ${fmt(wolne)} mm – ${wolne < 100 ? "zmieści się tylko niska szuflada" : "zmieści się wyższa szuflada"}. Ustawienia przyrządu to nie zmienia.</div>`;
      }
      // szczegóły techniczne schowane (przegląd 13.12: wynik = rysunek z pinami + Instrukcja interaktywna)
      h += `<details class="sz-szczegoly"><summary>Szczegóły</summary><div class="karta">${tryb}${w.plaskownik ? " · na płaskowniku z elementem uzupełniającym, bez listwy" : ""}. Fronty: ${(odp.fronty || []).map(fmt).join(" + ")} mm.${sys.uwaga ? "<br><small>" + sys.uwaga + "</small>" : ""}</div>`;
      w.info.forEach(o => h += `<div class="ostrz">ℹ ${o}</div>`);
      w.szuflady.slice().reverse().forEach(sz => {
        h += `<div class="karta"><h2>Szuflada ${sz.k + 1}</h2>${sz.front ? `Front ${fmt(sz.front)} mm, o` : "O"}ś prowadnicy ${fmt(sz.h)} mm od spodu korpusu.
          <div class="bok"><b>Pierwszy bok:</b> <span>${opisU(w.boki[1][sz.k])}</span></div>
          <div class="bok"><b>Drugi bok:</b> <span>${opisU(w.boki[2][sz.k])}</span></div></div>`;
      });
      h += `</details>`;
      $("w-tresc").innerHTML = h;
      $("sz-inny").onclick = e => { e.preventDefault(); idzDo(P.metoda); };
      $("sz-wymiar").onclick = e => { e.preventDefault(); odp.innyWymiar = true; idzDo(P.szafka); };
      ustawFilm($("w-film"), $("w-film-opis"));
    },
  };
  // Rodzaj szafki (wspólny ekran, js/szafka.js): klasyczna – jak dotąd; z pochwytem / wyższa – ekran frontów (dolne pod piny)
  window.SZAFKA.kroki(P, { naglowek: "Szuflady", dalej: typ => {
    const st = window.SZAFKA.stan(), klucz = `${st.typ}|${st.H}|${st.razem || ""}|${odp.n}`;
    odp.szafka = st; odp.H = st.H;
    if (odp.frontyDla !== klucz) { delete odp.fronty; odp.frontyDla = klucz; }
    if (typ === "klas") { if (odp.innyWymiar) { idzDo(P.korpus); return; } domyslne(); idzDo(P.nl); return; }
    if (!odp.fronty || odp.fronty.length !== odp.n) odp.fronty = odp.n > 1 ? frontyNaPinach() : [dostFrontow()];
    idzDo(P.fronty);
  } });
  // miejsce na fronty: klasyczna i wyższa – korpus minus szczeliny (pod dolnym i nad górnym); z pochwytem – fronty razem minus szczeliny między nimi
  function dostFrontow() {
    const s = DANE.wspolne.szczelina.mm, sz = odp.szafka;
    return sz && sz.typ === "poch" ? sz.razem - (odp.n - 1) * s : odp.H - (odp.n + 1) * s;
  }
  // dolne fronty pod piny 60 / 346 / 632 (oś = dół frontu + 57): 3 szuflady 283 + 283, 2 szuflady 569; górny – reszta
  function frontyNaPinach() {
    const s = DANE.wspolne.szczelina.mm, b = DANE.wspolne.bazy.lista.map(x => x.s), dost = dostFrontow();
    const dol = odp.n === 2 ? [b[2] - b[0] - s] : [b[1] - b[0] - s, b[2] - b[1] - s];
    return dol.concat([Math.round((dost - dol.reduce((a, c) => a + c, 0)) * 10) / 10]);
  }
  // korpus 720 i równe fronty bez pytania (przegląd 13.12, karta 01a) – inne wymiary linkiem „Inny wymiar”
  function domyslne() {
    if (!odp.H) odp.H = DANE.wspolne.wysokoscKorpusu;
    if (!odp.szafka) odp.szafka = { typ: "klas", H: odp.H, wystawanie: 0 };
    if (!odp.fronty || odp.fronty.length !== odp.n) {
      const dost = odp.H - (odp.n + 1) * DANE.wspolne.szczelina.mm, f = Array(odp.n).fill(Math.floor(dost / odp.n));
      f[f.length - 1] += dost - f.reduce((a, b) => a + b, 0); odp.fronty = f;
    }
  }
  // które sposoby ustawienia są możliwe przy tych wymiarach (liczone tym samym kodem co animacja)
  function metody() {
    const o2 = Object.assign({}, odp, { rodzaj: odp.rodzaj === "dwa" ? "wew" : odp.rodzaj });
    const JOIN = window.PRZYMIAR_D.JOIN, pol = window.PRZYMIAR_D.SZ.W / 2;
    const sprawdz = (kreator, o) => {
      try {
        const w = kreator.policz(DANE, o);
        if (w.ostrz.length) return w.ostrz[0];
        const poza = [1, 2].some(b => (w.boki[b] || []).some(u => u.s != null && (u.s - pol < 0 || u.s + pol > JOIN)));
        if (poza) return `Przy korpusie ${fmt(odp.H)} mm płaskownik nie mieści się na listwie.`;
        if (w.komplet && w.szuflady[w.szuflady.length - 1].h + pol > JOIN) return `Górny płaskownik wypada poza listwą.`;
        return null;
      } catch (e) { return "Ten wariant nie jest jeszcze gotowy dla tych wymiarów."; }
    };
    const blumGtv = odp.prod === "blum" || odp.prod === "gtv", zew = odp.rodzaj === "zew";
    const oPiny = Object.assign({}, o2, { tryb: "piny" }), oWym = Object.assign({}, o2, { tryb: "producent" });
    let pPiny = !blumGtv ? "Tylko szuflady Blum i GTV." : !zew ? "Tylko szuflady zewnętrzne." : sprawdz(window.KREATOR_SZUFLAD, oPiny);
    if (pPiny && blumGtv && zew) pPiny = `Nie pasuje do pinów przyrządu. ${pPiny}`;
    let pWym = sprawdz(window.KREATOR_SZUFLAD, oWym);
    if (pWym) pWym = `Przy szafce ${fmt(odp.H)} mm listwa nie obejmie wszystkich szuflad.`;
    let pPrz = !window.KREATOR_PLASKOWNIK ? "W przygotowaniu." : null;     // przymiar możliwy zawsze (Pan Adam 09.12)
    const oPrz = Object.assign({}, o2, { tryb: "piny", sposob: "plaskownik" });
    if (!pPrz) { try { window.KREATOR_PLASKOWNIK.scenariusz(DANE, oPrz); } catch (e) { pPrz = "Ten wariant nie jest jeszcze gotowy dla tych wymiarów."; } }
    return [
      { id: "piny", t: "Listwa na pinach (obie strony)", s: "przyrząd gotowy bez zmiany wymiaru – od razu oba boki", ok: !pPiny, powod: pPiny, odp: { tryb: "piny", sposob: "listwa" } },
      { id: "wymiary", t: "Listwa z wymiarami", s: "płaskowniki ustawione na podziałce listwy – każda szuflada osobno", ok: !pWym, powod: pWym, odp: { tryb: "producent", sposob: "listwa" } },
      { id: "przymiar", t: "Przymiar (płaskownik + stopka C)", s: "bez listwy – szuflada po szufladzie", ok: !pPrz, powod: pPrz, odp: { tryb: "piny", sposob: "plaskownik" } }];
  }
  function ustawFilm(a, opis) {
    a.hidden = false;
    if (scen && scen.film) {     // scenariusze z innych kreatorów (np. js/fronty.js) podają własny link
      const f = scen.film, ok = !!(f.spr && f.url);
      a.classList.toggle("wyl", !ok); a.hidden = !ok;     // v81 (zawiasy, AVENTOS): karta filmu ukryta, dopóki filmu nie ma
      if (ok) { a.href = f.url; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
      opis.textContent = ok ? (f.opis || "film producenta") : (f.opis || "film – w przygotowaniu"); return;
    }
    const prod = DANE.producenci.find(p => p.id === odp.prod);
    if (!prod) { a.classList.add("wyl"); a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); opis.textContent = "film – w przygotowaniu"; return; }   // wynik bez scenariusza (np. zawiasy)
    const ok = prod.film && prod.film.spr;
    a.classList.toggle("wyl", !ok);
    if (ok) { a.href = prod.film.url; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
    opis.textContent = ok ? `film ${prod.nazwa} – oficjalny kanał producenta` : `film ${prod.nazwa} – w przygotowaniu`;
  }
  $("w-start").onclick = () => idzDo(gracz);
  let nastepnyWynik = null, poKoncu = false;      // v86: wynik może podać następną część (po „Zakończ” dolny „Dalej”)
  let powrot = null;    // ekran, z którego uruchomiono animację: {id, naglowek}

  // ---------- odtwarzacz ----------
  // scen.silnik – nazwa innego silnika (np. "FRONTY_SILNIK" z js/fronty-silnik.js); domyślnie silnik szuflad
  let n = 0, SIL = window.SILNIK;
  const gotowe = {};
  function gracz() {
    if (!scen) return;
    const wid = [...document.querySelectorAll(".ekran")].find(e => !e.hidden);
    if (wid && wid.id !== "ekr-gracz" && !wznow) powrot = { id: wid.id, naglowek: $("naglowek").textContent };
    pokaz("ekr-gracz", "Instrukcja interaktywna");
    const nazwa = scen.silnik || "SILNIK";
    SIL = window[nazwa];
    document.querySelectorAll("#scena > canvas, #scena > div").forEach(e => { e.style.display = (e.dataset.silnik || "SILNIK") === nazwa ? "" : "none"; });
    if (!gotowe[nazwa]) {
      try { if (nazwa === "SILNIK") window.SILNIK.init($("c3d"), $("etykiety")); else SIL.init($("scena")); gotowe[nazwa] = true; gotowy3D = true; }
      catch (e) { $("blad").hidden = false; return; }
    }
    $("g-otwory").hidden = !(scen.otworyPrzymiara && window.OPIS_PRZYRZADU);
    const w0 = wznow; wznow = 0;
    requestAnimationFrame(() => { n = SIL.zaladuj(scen); krok(w0); });
  }
  function krok(i) {
    if (i >= n) { koniec(); return; }
    i = SIL.idz(i);
    const k = scen.kroki[i];
    $("g-tekst").textContent = k.tekst;
    $("g-uwaga").hidden = !k.uwaga; $("g-uwaga").textContent = k.uwaga || "";
    $("naglowek").textContent = "Instrukcja interaktywna"; $("licznik").textContent = `krok ${i + 1} z ${n}`;
    $("g-wstecz").disabled = i === 0;
    $("g-dalej").textContent = i === n - 1 ? "Zakończ ✓" : "Dalej ▶";
    odswiezDol();
  }
  $("g-dalej").onclick = () => krok(SIL.biezacy() + 1);
  $("g-wstecz").onclick = () => krok(SIL.biezacy() - 1);
  $("g-powtorz").onclick = () => SIL.powtorz();
  // v69 (Pan Adam 14.12): „Otwory przymiaru” – opis przyrządu (przymiar z numerami otworów), Wstecz wraca do tego samego kroku
  let wznow = 0;
  $("g-otwory").onclick = () => {
    const O = window.OPIS_PRZYRZADU; if (!O) return;
    wznow = SIL.biezacy();
    try { sessionStorage.setItem("przymiar-opis", Math.max(0, O.CZESCI.findIndex(c => c.id === "przymiar"))); } catch (e) { /* */ }
    idzDo(O.P.opis);
  };
  function koniec() {      // wracamy tam, gdzie kliknięto „Pokaż animację”
    if (historia[historia.length - 1] === gracz) { historia.pop(); zapisz(); if (wpisy > 0) { ignoruj = true; history.back(); } }
    const p = powrot || { id: "ekr-wynik", naglowek: "Szuflady" };
    pokaz(p.id, p.naglowek);
    const k = $("w-koniec");
    if (p.id === "ekr-wynik") { poKoncu = true; odswiezDol(); }
    if (k && p.id === "ekr-wynik") { k.textContent = "✓ " + (scen.koniec || "Miejsca otworów są zaznaczone. Następnie nawierca się otwory i montuje okucia według instrukcji producenta."); k.hidden = false; }
  }

  document.querySelector('[data-grupa="szuflady"]').onclick = () => { historia = [okucia]; idzDo(P.producent); };
  KREATORY.szuflady = { P, odp: () => odp, ustaw: o => { odp = o; } };

  // ---------- wspólne ekrany dla innych kreatorów (js/fronty.js) ----------
  window.APLIKACJA = {
    pytanie, idzDo, pokaz,
    kreator: (nazwa, d) => { KREATORY[nazwa] = d; },
    resetHistorii: () => { historia = [okucia]; },      // kreatory startują z ekranu „Rodzaje okuć”
    pokazWynik({ naglowek, html, scen: s, nastepny }) {
      nastepnyWynik = nastepny || null; poKoncu = !s;      // bez animacji – „Dalej” od razu
      scen = s; $("w-start").hidden = !s;      // bez scenariusza (np. zawias mini) – bez instrukcji 3D
      pokaz("ekr-wynik", naglowek); if ($("w-koniec")) $("w-koniec").hidden = true;
      $("w-tresc").innerHTML = html;
      ustawFilm($("w-film"), $("w-film-opis"));
    },
    pokazAnimacje: () => idzDo(gracz),
  };

  // ---------- dane i tryb offline ----------
  fetch("dane/szuflady.json", { cache: "no-cache" }).then(r => r.json()).then(d => { DANE = d; window.KREATOR_DANE = d; if (!zDemo()) przywroc(); poStarcie = true; }).catch(() => { poStarcie = true; $("blad").textContent = "Nie udało się wczytać danych aplikacji."; $("blad").hidden = false; });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  // 12.12: telefon potrafi pokazać starą wersję z pamięci (np. karta przywrócona po czasie). Porównujemy wersję strony
  // (?v= tego skryptu, podbija podbij_wersje.py) z sw.js na serwerze – jeśli serwer ma nowszą, przeładowanie (stan ekranu
  // wraca z sessionStorage). Sprawdzamy przy starcie i przy każdym powrocie do karty.
  function sprawdzWersje() {
    if (!location.protocol.startsWith("http") || !WERSJA_STRONY) return;
    fetch("sw.js", { cache: "no-store" }).then(r => r.text()).then(t => {
      const m = /przymiar-app-(\d+)/.exec(t); if (!m || m[1] === WERSJA_STRONY) return;
      const k = "przymiar-przeladowano-" + m[1];
      if (sessionStorage.getItem(k)) return;          // raz na wersję – bez pętli przeładowań
      sessionStorage.setItem(k, "1");
      Promise.resolve(navigator.serviceWorker && navigator.serviceWorker.getRegistration()).then(g => g && g.update()).catch(() => {})
        .then(() => location.reload());
    }).catch(() => {});
  }
  sprawdzWersje();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sprawdzWersje(); });
  pokaz("ekr-start");

  // ?demo – od razu przebieg pilota: GTV, 3 szuflady zewnętrzne, równe fronty
  // ?demo – od razu animacja pilota: GTV AXIS PRO, 3 szuflady zewnętrzne, równe fronty, według producenta
  // ?demo=piny – to samo na pinach 60 / 346 / 632; ?demo=legrabox – Blum LEGRABOX na pinach (otwory przez przymiar)
  function zDemo() {
    const m = /[?&]demo(?:=(\w+))?/.exec(location.search); if (!m) return /[?&](?:front=|opis(?:[=&]|$))/.test(location.search);
    const s = DANE.wspolne.szczelina.mm, H = DANE.wspolne.wysokoscKorpusu, f = Math.floor((H - 4 * s) / 3);
    const typ = m[1] || "";
    odp = typ === "legrabox" ? { prod: "blum", sys: "legrabox750", rodzaj: "zew", tryb: "piny", n: 3, H, fronty: [0, 0, 0], nl: "400–500" }
        : typ === "plaskownik" ? { prod: "gtv", sys: "axispro", rodzaj: "zew", metoda: "przymiar", sposob: "plaskownik", tryb: "producent", n: 3, H, fronty: [283, 283, 142], nl: "450–550" }
        : { prod: "gtv", sys: "axispro", rodzaj: "zew", metoda: typ === "piny" ? "piny" : "wymiary", sposob: "listwa", tryb: typ === "piny" ? "piny" : "producent", n: 3, H, fronty: [f, f, H - 4 * s - 2 * f], nl: "450–550" };
    historia = []; idzDo(P.wynik); if (!/[?&]wynik/.test(location.search)) idzDo(gracz);
    return true;
  }

})();
