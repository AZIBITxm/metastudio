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
    $("dol").classList.toggle("gracz", id === "ekr-gracz");      // v115 (Pan Adam 16.12): w animacji „Powtórz ruch” i „Wyjdź” w jednym rzędzie z dolną nawigacją
    if (id === "ekr-pytanie") { d.disabled = $("p-dalej").disabled; t.textContent = "Dalej"; }
    else if (id === "ekr-wynik" && (poKoncu || dalejZawsze) && nastepnyWynik) { d.disabled = false; t.textContent = "Dalej"; }       // v86: po animacji – następna część (zawiasy, narożna)
    else if (id === "ekr-wynik") { d.disabled = $("w-start").hidden; t.textContent = "Instrukcja"; }
    else if (id === "ekr-gracz") { d.disabled = false; t.textContent = $("g-dalej").textContent.startsWith("Zakończ") ? "Zakończ" : "Dalej"; }
    else { d.disabled = true; t.textContent = "Dalej"; }
  }
  new MutationObserver(odswiezDol).observe($("p-dalej"), { attributes: true, attributeFilter: ["disabled", "hidden"] });
  $("dalej").onclick = () => {
    const id = widoczny();
    if (id === "ekr-pytanie") $("p-dalej").click();
    else if (id === "ekr-wynik" && (poKoncu || dalejZawsze) && nastepnyWynik) nastepnyWynik();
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
    const g = $("p-guziki"); g.innerHTML = ""; g.classList.remove("etapy", "odmiany");      // v99: układ etapów (narożna, Mocowanie) tylko na swoim ekranie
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
  // 15.12 (DECYZJE - szuflady S1-S5): wspólne dane raz, przed wyborami zależnymi –
  // producent → system → rodzaj szuflady → rodzaj szafki (+ wymiary) → ilość → szczelina pod dolnym frontem → wysokości frontów
  // → [wewnętrzne: cofnięcie] → Mocowanie: Prowadnica (długość prowadnicy → wynik) / Front (bok szuflady → nałożenie → wynik).
  let MOC_FRONTU = null;                                      // dane/szuflady-fronty.json – wczytywane przy pierwszym wejściu w „Front”
  const O = window.OBRAZKI, OS = window.OBRAZKI_SZUFLADY;     // OS – obrazki działu Szuflady (js/szuflady-obrazki.js, karta 01a)
  // pytania i przejścia przez window.APLIKACJA – audyt (test/audyt-szuflady.js) podmienia je i przechodzi całe drzewo
  const pyt = o => window.APLIKACJA.pytanie(o), idz = k => window.APLIKACJA.idzDo(k);
  const SZC = () => DANE.wspolne.szczelina.mm;                                     // szczelina między frontami i nad górnym frontem (3 mm)
  const sDol = () => odp.szczelinaDol != null ? odp.szczelinaDol : SZC();          // S4: szczelina pod dolnym frontem
  const mm = v => `${fmt(v)} mm`;
  const wew = () => odp.rodzaj !== "zew";
  const sysAkt = () => { const p = DANE.producenci.find(x => x.id === odp.prod); return p && p.systemy.find(x => x.id === odp.sys); };
  const P = {
    producent() {
      pyt({ tytul: "Jakiego producenta są szuflady?", opis: "Wybierz producenta systemu szuflad. Nazwa jest na prowadnicy i na opakowaniu.", wybrany: odp.prod,
        guziki: DANE.producenci.map(p => ({ t: p.nazwa, s: (n => n.length > 3 ? n.slice(0, 3).join(", ") + ` i ${n.length - 3} ${n.length - 3 === 1 ? "inny" : n.length - 3 < 5 ? "inne" : "innych"}` : n.join(", "))(p.systemy.map(x => x.nazwa).filter((v, i, a) => a.indexOf(v) === i)), img: O.logo(p.nazwa), v: p.id, ust: () => { if (odp.prod !== p.id) delete odp.sys; odp.prod = p.id; } })),
        dalej: () => idz(P.system) });
    },
    system() {
      const prod = DANE.producenci.find(p => p.id === odp.prod);
      pyt({ tytul: `Który system ${prod.nazwa}?`, opis: "Wybierz system szuflad albo prowadnic.", wybrany: odp.sys,
        guziki: prod.systemy.map(x => ({ t: x.nazwa, s: x.opis, v: x.id, ust: () => { if (odp.sys !== x.id) { delete odp.nl; delete odp.war; } odp.sys = x.id; } })),
        dalej: () => idz(P.rodzaj) });
    },
    rodzaj() {
      pyt({ tytul: "Jaka to szuflada?", wybrany: odp.rodzaj, guziki: [
        { t: "Szuflada zewnętrzna", s: "Front zakrywa przednią krawędź korpusu.", img: OS.rodzaj("zew"), v: "zew", ust: () => { odp.rodzaj = "zew"; delete odp.cofniecie; } },
        { t: "Szuflada wewnętrzna", s: "Front mieści się między bokami korpusu.", img: OS.rodzaj("wew"), v: "wew", ust: () => { if (odp.rodzaj !== "wew") odp.cofniecie = DANE.wspolne.gruboscFrontu; odp.rodzaj = "wew"; } },
        { t: "Szuflada za drzwiami", s: "Szuflada wewnętrzna schowana za drzwiami szafki.", img: OS.rodzaj("dwa"), v: "dwa", ust: () => { if (odp.rodzaj !== "dwa") odp.cofniecie = DANE.wspolne.cofnieciePodwojne.mm; odp.rodzaj = "dwa"; } }],
        dalej: () => idz(P.szafka) });
    },
    liczba() {
      const slup = (odp.szafka || {}).typ === "slup", wz = { 1: [1], 2: [1, 1], 3: [1, 1, 1], 4: [1, 1, 1, 1] };
      pyt({ tytul: "Ile szuflad?", opis: slup ? "Szuflady w słupku są zawsze na dole, jedna nad drugą. Nad nimi są drzwi." : "Szuflady liczy się od dołu.", wybrany: odp.n,
        guziki: [1, 2, 3, 4].map(n => ({ t: n === 1 ? "1 szuflada" : `${n} szuflady`, s: n === 1 ? "Jeden duży front, np. na kosz na śmieci." : `${n} fronty jeden nad drugim.`, img: OS.szuflady(wz[n], { typ: odp.rodzaj, slup, H: odp.H, szafka: (odp.szafka || {}).typ, sd: sDol() }), v: n,
          ust: () => { if (odp.n !== n) delete odp.fronty; odp.n = n; } })),
        dalej: () => idz(P.szczelina) });
    },
    // S4: szczelina pod dolnym frontem – na prowadnicę wpływa mało, na front dużo (otwory frontu)
    szczelina() {
      const S = [3, 0];
      pyt({ tytul: "Jaka szczelina pod dolnym frontem?", opis: wew() ? "Odstęp między dolną krawędzią dolnego frontu a wieńcem dolnym. Wpisz 0 mm, jeśli front ma stać na wieńcu." : "Odstęp między dolną krawędzią dolnego frontu a spodem korpusu. Wpisz 0 mm, jeśli krawędzie mają się pokrywać.",
        wybrany: S.includes(sDol()) ? sDol() : undefined,
        guziki: S.map(v => ({ t: mm(v), s: v ? "Najczęściej spotykana szczelina." : wew() ? "Front stoi na wieńcu dolnym." : "Front równo ze spodem korpusu.", v, ust: () => { if (odp.szczelinaDol !== v) delete odp.fronty; odp.szczelinaDol = v; } })),
        pola: { naglowek: "Inna szczelina:", etykiety: ["Szczelina pod dolnym frontem (mm):"], min: 0, max: 60, wartosci: () => [sDol()], zapisz: v => { if (odp.szczelinaDol !== Math.round(v[0])) delete odp.fronty; odp.szczelinaDol = Math.round(v[0]); } },
        natychmiast: false, dalej: () => idz(P.fronty) });
    },
    fronty() {
      const n = odp.n, s = SZC(), sz = odp.szafka, slup = sz.typ === "slup", opcje = opcjeFrontow();
      const zgodne = odp.fronty && odp.fronty.length === n ? opcje.find(o => JSON.stringify(o.f) === JSON.stringify(odp.fronty)) : null;
      const wym = wew() ? `światło między wieńcami ${mm(swiatlo())} (${slup ? "słupek" : "korpus"} ${mm(odp.H)} − 2 × ${mm(WIEN())}), od dołu ${mm(sDol())}, u góry ${mm(s)}${slup ? ", nad szufladami drzwi" : ""}`
        : sz.typ === "poch" ? `fronty razem ${mm(sz.razem)}, korpus ${mm(odp.H)}` : slup ? `słupek ${mm(odp.H)}, nad szufladami drzwi` : `korpus ${mm(odp.H)}, od dołu ${mm(sDol())}, u góry ${mm(s)}`;
      const dost = dostFrontow();
      pyt({ tytul: "Jakie wysokości frontów?", opis: `Fronty liczy się od dołu, szczeliny między nimi po ${mm(s)}. Wymiar: ${wym}.`,
        wybrany: zgodne ? zgodne.f : undefined,
        guziki: opcje.map(o => ({ t: o.t, s: o.f.map(mm).join(" + "), img: OS.szuflady(o.f, { typ: odp.rodzaj, slup, H: odp.H, szafka: (odp.szafka || {}).typ, sd: sDol() }), v: o.f, polecany: o.pol || "", ust: () => { odp.fronty = o.f.slice(); odp.frontyReczne = false; } })),
        pola: { naglowek: "Inne wysokości frontów:", etykiety: Array.from({ length: n }, (_, i) => `Front ${i + 1}${n === 1 ? "" : i === 0 ? " (dolny)" : i === n - 1 ? " (górny)" : " (środkowy)"} (mm):`),
          img: i => OS.szuflady(Array(n).fill(1), { hl: i, typ: odp.rodzaj, slup, H: odp.H, szafka: (odp.szafka || {}).typ, sd: sDol() }), min: 60, max: 1500, wartosci: () => odp.fronty && odp.fronty.length === n ? odp.fronty : null,
          zapisz: v => { odp.fronty = v.map(x => Math.round(x)); odp.frontyReczne = !opcje.some(o => JSON.stringify(o.f) === JSON.stringify(odp.fronty)); },
          wypelnij: true,
          // górny front wychodzi z wymiaru, ale zawsze można go wpisać z ręki – nic nie blokuje (Pan Adam 13.12)
          podpowiedz: n > 1 && !slup ? { i: n - 1, f: v => Math.round(dost - v.slice(0, n - 1).reduce((a, b) => a + b, 0)),
            tekst: (sg, w) => sg <= 0 ? `dolne fronty przekraczają wymiar o ${mm(-sg)}; wpisz górny front`
              : w == null || Math.abs(w - sg) < 0.5 ? `do wymiaru zostaje ${mm(sg)}; można wpisać inną wartość`
              : `do wymiaru zostaje ${mm(sg)}, wpisano ${mm(w)} – o ${mm(Math.abs(w - sg))} ${w > sg ? "więcej" : "mniej"}` } : null },
        natychmiast: false, dalej: () => idz(wew() ? P.cofniecie : P.mocowanie) });
    },
    cofniecie() {
      const dwa = odp.rodzaj === "dwa", typ = dwa ? DANE.wspolne.cofnieciePodwojne.mm : DANE.wspolne.gruboscFrontu;
      pyt({ tytul: "O ile cofnąć otwory prowadnic?", opis: dwa ? "Szuflada stoi za drzwiami. Otwory prowadnic cofnij w głąb boku o tę wartość." : "Front mieści się w korpusie, więc otwory prowadnic cofa się w głąb boku – zwykle o grubość frontu.",
        wybrany: odp.cofniecie === typ ? typ : undefined,
        guziki: [{ t: mm(typ), s: dwa ? "Odstęp szuflady od drzwi." : "Grubość frontu.", v: typ, ust: () => { odp.cofniecie = typ; } }],
        pola: { naglowek: "Inna wartość:", etykiety: ["Cofnięcie otworów (mm):"], min: 1, max: 150, wartosci: () => [odp.cofniecie], zapisz: v => { odp.cofniecie = Math.round(v[0]); } },
        natychmiast: false, dalej: () => idz(P.mocowanie) });
    },
    // Mocowanie (Pan Adam 13.12): dwa kafelki „Prowadnica” i „Front”; pomarańczowe = to, co montujemy
    mocowanie() {
      pyt({ tytul: "Co montujesz?", wybrany: odp.moc, guziki: [
        { t: "Prowadnica", s: "Otwory prowadnic na bokach szafki.", img: OS.mocProwadnica(), v: "prowadnica", ust: () => { odp.moc = "prowadnica"; } },
        { t: "Front", s: "Otwory mocowania frontu szuflady.", img: OS.mocFront(), v: "front", ust: () => { odp.moc = "front"; } }],
        dalej: () => idz(odp.moc === "front" ? P.frontBok : P.nl) });
      $("p-guziki").querySelectorAll(".duzy").forEach(e => e.classList.add("kafel"));    // dwa kafelki obok siebie (app.css, dział Szuflady)
    },
    nl() {
      const sys = sysAkt();
      pyt({ tytul: "Jaka jest długość prowadnicy?", opis: `${OS.prowadnica()}<span>Długość prowadnicy jest podana na prowadnicy i na opakowaniu.</span>`, wybrany: odp.nl,
        guziki: sys.prowadnice.map(p => ({ t: /mm/.test(p.nl) ? p.nl : `${p.nl} mm`, v: p.nl, s: "otwory: " + p.otwory.map(x => mm(x.d)).join(" · "), ust: () => { odp.nl = p.nl; } })),
        dalej: () => {
          // na pinach jako pierwsza odpowiedź; gdy piny nie pasują – najszybszy możliwy sposób (zmiana małym linkiem na wyniku)
          const m = metody().filter(x => x.ok), w = m.find(x => x.id === "piny") || m[0];
          if (!w) { idz(P.metoda); return; }
          odp.metoda = w.id; Object.assign(odp, w.odp); idz(P.wynik);
        } });
    },
    // Sposób ustawienia (Pan Adam 09.12): aplikacja sprawdza, co się da, i podświetla najszybsze.
    metoda() {
      const m = metody();
      const kroki = x => { try { const o = Object.assign({}, opcjeScen(), x.odp);
        return (x.odp.sposob === "plaskownik" ? window.KREATOR_PLASKOWNIK : window.KREATOR_SZUFLAD).scenariusz(DANE, o).kroki.length; } catch (e) { return 1e9; } };
      const naj = m.filter(x => x.ok).map(x => ({ x, k: kroki(x) })).sort((a, b) => a.k - b.k)[0];
      const obr = { piny: O.przyrzad("piny"), wymiary: O.przyrzad("podzialka"), przymiar: window.KREATOR_PLASKOWNIK ? window.KREATOR_PLASKOWNIK.obrazek() : "" };
      pyt({ tytul: "Jak ustawić przyrząd?", opis: m.some(x => x.ok) ? "Aplikacja sprawdziła wymiary. Najszybszy sposób jest zaznaczony." : "Przy tych wymiarach przyrząd nie ma ustawienia. Zmień wysokości frontów.",
        guziki: m.map(x => ({ t: x.t, s: x.s, img: obr[x.id], v: x.id, wyl: !x.ok, powod: x.powod, polecany: naj && x === naj.x ? "Najszybciej" : "", ust: () => { odp.metoda = x.id; Object.assign(odp, x.odp); } })),
        dalej: () => idz(P.wynik) });
    },
    wynik() {
      nastepnyWynik = null; poKoncu = false; dalejZawsze = false;      // v116: „Dalej” po zawiasach nie prowadzi do ekranu zawiasów
      pokaz("ekr-wynik", "Szuflady"); $("w-koniec").hidden = true; $("w-start").hidden = false;
      scen = (odp.sposob === "plaskownik" ? window.KREATOR_PLASKOWNIK : window.KREATOR_SZUFLAD).scenariusz(DANE, opcjeScen());
      const w = scen.wynik, prod = DANE.producenci.find(p => p.id === odp.prod), sys = w.sys;
      const opisU = u => u.opis ? u.opis : !u.odn ? "brak ustawienia" : u.pin ? `pin w otworze ${u.pin}` : (u.odn === "dol" ? "" : `bolec, `) + `odczyt ${mm(u.s)}`;
      const rodzajTxt = odp.rodzaj === "zew" ? "szuflady zewnętrzne" : odp.rodzaj === "dwa" ? `szuflady za drzwiami, otwory cofnięte o ${mm(odp.cofniecie)}` : `szuflady wewnętrzne, otwory cofnięte o ${mm(odp.cofniecie)}`;
      const tryb = { piny: "Listwa na pinach", wymiary: "Listwa z podziałką", przymiar: "Przymiar bez listwy" }[odp.metoda] || "Listwa z podziałką";
      let h = `<div class="rys">${w.rysunek || O.wynik(w, odp.H, !!w.komplet)}<p class="podpis">${w.podpis ? w.podpis : w.komplet ? "Dolny i górny płaskownik mają element uzupełniający na zerach. Dolny opiera się o wieniec – to ustawia szufladę 1. Po obróceniu na drugi bok górny płaskownik jest na dole." : "Pomarańczowe kółko – pin w otworze listwy. Wymiary od spodu korpusu do osi prowadnicy."}</p></div>`;
      h += `<p class="sz-inny"><a href="#" id="sz-inny">Inny sposób ustawienia</a> · <a href="#" id="sz-wymiar">Inny wymiar</a></p>`;
      h += `<div class="karta"><b>${prod.nazwa} ${sys.nazwa}</b> · ${rodzajTxt} · ${(odp.szafka || {}).typ === "slup" ? "słupek" : "korpus"} ${mm(odp.H)} · prowadnice ${/mm/.test(odp.nl) ? odp.nl : odp.nl + " mm"}<br>Zaznacz 2 otwory od przedniej krawędzi boku: <b>${scen.dwa.map(x => mm(x.d + (wew() ? odp.cofniecie : 0))).join(" i ")}</b> – pierwszy i mniej więcej w połowie prowadnicy. Pozostałe wkręty przykręć bez zaznaczania.</div>`;
      w.ostrz.forEach(o => h += `<div class="ostrz">⚠ ${o}</div>`);
      const szf = odp.szafka || { typ: "klas" }, gorna = w.szuflady[w.szuflady.length - 1];
      if (wystawanie() > 0) h += `<div class="ostrz">ℹ Górny front wystaje ${mm(wystawanie())} poza korpus ${mm(odp.H)}.</div>`;
      if (gorna && szf.typ !== "slup") {
        const wolne = Math.round(odp.H - DANE.wspolne.gruboscWienca.mm - gorna.h);
        h += `<div class="ostrz">ℹ Nad osią szuflady ${gorna.k + 1} do wieńca górnego zostaje ${mm(wolne)} – ${wolne < 100 ? "zmieści się tylko niska szuflada" : "zmieści się wyższa szuflada"}.</div>`;
      }
      h += `<details class="sz-szczegoly"><summary>Szczegóły</summary><div class="karta">${tryb}${w.plaskownik ? " – płaskownik z elementem uzupełniającym, bez listwy" : ""}. Fronty: ${(odp.fronty || []).map(mm).join(" + ")}, szczelina pod dolnym frontem ${mm(sDol())}.</div>`;
      w.info.forEach(o => h += `<div class="ostrz">ℹ ${o}</div>`);
      w.szuflady.slice().reverse().forEach(sz => {
        h += `<div class="karta"><h2>Szuflada ${sz.k + 1}</h2>${sz.front ? `Front ${mm(sz.front)}, o` : "O"}ś prowadnicy ${mm(sz.h)} od spodu korpusu.
          <div class="bok"><b>Pierwszy bok:</b> <span>${opisU(w.boki[1][sz.k])}</span></div>
          <div class="bok"><b>Drugi bok:</b> <span>${opisU(w.boki[2][sz.k])}</span></div></div>`;
      });
      h += `</details>`;
      $("w-tresc").innerHTML = h;
      $("sz-inny").onclick = e => { e.preventDefault(); idz(P.metoda); };
      $("sz-wymiar").onclick = e => { e.preventDefault(); idz(P.szafka); };
      ustawFilm($("w-film"), $("w-film-opis"));
    },
    // ---------- Front (S2): otwory mocowania frontu, instrukcja na silniku frontów ----------
    frontBok() {
      const d = daneFrontu();
      if (!MOC_FRONTU) { window.KREATOR_SZUFLAD_UI.wczytajFronty().then(() => P.frontBok()); return; }
      if (!d || d.warianty.length < 2) { odp.war = 0; idz(P.frontNal); return; }
      pyt({ tytul: "Jaka jest wysokość boku szuflady?", opis: "Od wysokości boku szuflady zależy liczba otworów mocowania frontu.", wybrany: odp.war,
        guziki: d.warianty.map((w, i) => ({ t: w.nazwa, s: w.dol != null ? `otwory: ${otworyWar(w).map(mm).join(" · ")} od dołu frontu` : "otwory według położenia frontu", v: i, ust: () => { odp.war = i; } })),
        dalej: () => idz(P.frontNal) });
    },
    frontNal() {
      const d = daneFrontu(), w = d && d.warianty[odp.war || 0], bm = w && (w.bokMm != null ? w.bokMm : d.bokMm);
      if (bm == null || w.dol == null) { idz(P.frontWynik); return; }      // bez wymiaru od boku – wynik bez instrukcji
      const zew = odp.rodzaj === "zew", S = zew ? [16, 17] : [2, 3];
      pyt({ tytul: zew ? "Ile front zachodzi na bok korpusu?" : "Jaka szczelina między frontem a bokiem korpusu?",
        opis: zew ? "Front szuflady zewnętrznej zakrywa część przedniej krawędzi boku. Przy boku 18 mm i szczelinie 2 mm między sąsiednimi frontami to 16 mm." : "Front szuflady wewnętrznej mieści się między bokami korpusu. Podaj szczelinę z jednej strony.",
        wybrany: S.includes(odp.nal) ? odp.nal : undefined,
        guziki: S.map(v => ({ t: mm(v), s: zew ? (v === 16 ? "Najczęściej spotykane." : "Szczelina 1 mm między frontami.") : (v === 2 ? "Najczęściej spotykana." : ""), v, ust: () => { odp.nal = v; } })),
        pola: { naglowek: "Inna wartość:", etykiety: [zew ? "Front zachodzi na bok (mm):" : "Szczelina z boku (mm):"], min: 0, max: 40, wartosci: () => [odp.nal], zapisz: v => { odp.nal = Math.round(v[0]); } },
        natychmiast: false, dalej: () => idz(P.frontWynik) });
    },
    frontWynik() {
      const d = daneFrontu(), prod = DANE.producenci.find(p => p.id === odp.prod), sys = sysAkt(), W0 = 596;
      const fr = frontyInfo(), naz = k => odp.n === 1 ? "" : `${k + 1}${k === 0 ? " (dolny)" : k === odp.n - 1 ? " (górny)" : ""}`;
      let h = `<span class="sz-front">${OS.mocFront()}<b>${prod.nazwa} ${sys.nazwa}</b><br>Fronty: ${(odp.fronty || []).map(mm).join(" + ")}, szczelina pod dolnym frontem ${mm(sDol())}.</span>`;
      const scenariusze = [];
      if (!d) {
        h += `<div class="ostrz">ℹ Wymiary otworów mocowania frontu systemu ${prod.nazwa} ${sys.nazwa} podaje instrukcja producenta dołączona do szuflady.</div>`;
      } else {
        const w = d.warianty[odp.war || 0], bm = w.bokMm != null ? w.bokMm : d.bokMm;
        const c = bm != null ? Math.round(bm + (odp.rodzaj === "zew" ? (odp.nal != null ? odp.nal : 16) : -(odp.nal != null ? odp.nal : 2))) : null;
        h += `<div class="karta"><b>Mocowanie:</b> ${d.mocowanie}<br><b>Otwór:</b> ${czysc(d.otwor)}<br><b>Od bocznej krawędzi frontu:</b> ${c != null ? mm(c) : "według instrukcji producenta"}${w.nazwa ? `<br><b>Bok szuflady:</b> ${w.nazwa}` : ""}</div>`;
        if (w.dol == null) h += `<div class="ostrz">ℹ Wysokość otworów zależy od położenia frontu względem szuflady. Pierwszy otwór ${czysc(w.dolTekst)}, kolejne co ${w.rozstaw.map(mm).join(" · ")}.</div>`;
        fr.forEach((f, k) => {
          if (w.dol == null) return;
          const hs = otworyWar(w).map(x => Math.round(x + f.przes));
          f.hs = hs;
          if (Math.min(...hs) < 10) { f.zaWysoko = true; h += `<div class="ostrz">⚠ Front${naz(k) ? " " + naz(k) : ""} jest ${mm(-f.przes)} wyżej niż w katalogu – dolny otwór wypada ${mm(Math.min(...hs))} od krawędzi. Sprawdź położenie frontu w instrukcji producenta.</div>`; return; }
          if (Math.max(...hs) > f.h - 10) { f.zaWysoko = true; h += `<div class="ostrz">⚠ Front${naz(k) ? " " + naz(k) : ""} ma ${mm(f.h)}, a górny otwór wypada ${mm(Math.max(...hs))} od jego dolnej krawędzi. Wybierz niższy bok szuflady albo wyższy front.</div>`; return; }
          h += `<div class="karta sz-blok"><b>Front${naz(k) ? " " + naz(k) : ""}: ${mm(f.h)}</b><br>Otwory od dolnej krawędzi frontu: <b>${hs.map(mm).join(" · ")}</b>${c != null ? `, ${mm(c)} od bocznych krawędzi` : ""}.${f.przes > 0 ? `<br><small>Front jest ${mm(f.przes)} niżej niż w katalogu, dlatego otwory są o tyle wyżej.</small>` : f.przes < 0 ? `<br><small>Front jest ${mm(-f.przes)} wyżej niż w katalogu, dlatego otwory są o tyle niżej.</small>` : ""}</div>`;
        });
        const fr0 = fr.find(f => f.hs && !f.zaWysoko);
        if (w.dol != null && fr0) h += `<span class="sz-blok sz-rys">${OS.frontOtwory(fr0.hs, c != null ? fmt(c) : null)}</span>`;
        if (d.uwaga && d.spr !== false) h += `<div class="ostrz">ℹ ${czysc(d.uwaga)}</div>`;
        if (c != null && w.dol != null && window.KREATOR_FRONTU_SZUFLADY) {
          const grupy = [];
          fr.forEach((f, k) => { if (f.zaWysoko || !f.hs) return; const g = grupy.find(x => JSON.stringify(x.hs) === JSON.stringify(f.hs) && x.hf === f.h); if (g) g.k.push(k); else grupy.push({ hs: f.hs, hf: f.h, k: [k] }); });
          grupy.forEach(g => {
            const nazwa = odp.n === 1 ? "" : g.k.map(k => k + 1).join(" i ");
            const reszta = g.k.slice(1).map(k => k + 1), inne = reszta.length ? (reszta.length > 1 ? "frontach " : "froncie ") + reszta.join(" i ") : "";
            const sc = window.KREATOR_FRONTU_SZUFLADY.scenariusz({ hf: g.hf, W: W0, hs: g.hs, c, nazwa: odp.n === 1 ? "front" : `front ${g.k[0] + 1}`, inne });
            if (sc) scenariusze.push({ sc, opis: odp.n === 1 ? "Instrukcja – front" : g.k.length === odp.n ? "Instrukcja – każdy front" : `Instrukcja – ${g.k.length > 1 ? "fronty" : "front"} ${nazwa}` });
            else h += `<div class="ostrz">⚠ ${window.KREATOR_FRONTU_SZUFLADY.ustawienia(g.hs, c).powod} Otwory zaznacz miarką.</div>`;
          });
        }
      }
      h += `<p class="sz-inny"><a href="#" id="sz-wymiar">Inny wymiar korpusu albo frontów</a></p>`;
      window.APLIKACJA.pokazWynik({ naglowek: "Szuflady", html: h, scen: scenariusze.length ? scenariusze[0].sc : null, scenariusze });
      const lw = $("sz-wymiar"); if (lw) lw.onclick = e => { e.preventDefault(); idz(P.szafka); };
      if (scenariusze.length > 1) {
        const box = document.createElement("p"); box.className = "sz-inny";
        scenariusze.forEach((x, i) => { const a = document.createElement("a"); a.href = "#"; a.textContent = x.opis; a.onclick = e => { e.preventDefault(); scen = x.sc; idzDo(gracz); }; if (i) box.append(" · "); box.append(a); });
        $("w-tresc").appendChild(box);
      }
    },
  };
  // Rodzaj szafki (wspólny ekran, js/szafka.js) – potem ilość szuflad
  window.SZAFKA.kroki(P, { naglowek: "Szuflady", dalej: () => {
    const st = window.SZAFKA.stan(), klucz = `${st.typ}|${st.H}|${st.razem || ""}`;
    odp.szafka = st; odp.H = st.H;
    if (odp.frontyDla !== klucz) { delete odp.fronty; odp.frontyDla = klucz; }
    idz(P.liczba);
  } });
  const wystawanie = () => { const sz = odp.szafka || {}; return sz.typ === "poch" ? Math.max(0, Math.round(sDol() + sz.razem - odp.H)) : 0; };
  // miejsce na fronty: klasyczna i wyższa – korpus minus szczelina pod dolnym frontem i nad górnym; z pochwytem – fronty razem
  // minus szczeliny między nimi (bez szczelin: razem − (n − 1) × 3); słupek – nie dotyczy (nad szufladami drzwi)
  // 15.12 (nadzór): szuflada wewnętrzna i za drzwiami – front między wieńcami: światło = korpus − 2 × wieniec
  const WIEN = () => DANE.wspolne.gruboscWienca.mm;
  const swiatlo = () => odp.H - 2 * WIEN();
  const dolFrontu1 = () => (wew() ? WIEN() : 0) + sDol();          // dół dolnego frontu od spodu korpusu
  function dostFrontow() {
    const s = SZC(), sz = odp.szafka || { typ: "klas" };
    if (wew()) return swiatlo() - sDol() - s - (odp.n - 1) * s;
    return sz.typ === "poch" ? sz.razem - (odp.n - 1) * s : odp.H - sDol() - s - (odp.n - 1) * s;
  }
  // dolne fronty pod piny 60 / 346 / 632 (oś = dół frontu + 57, przy szczelinie 3 mm 283 + 283); górny – reszta
  function frontyNaPinach() {
    const s = SZC(), b = DANE.wspolne.bazy.lista.map(x => x.s), off = DANE.wspolne.osNadDolemFrontu.mm, sd = sDol();
    const dol = odp.n === 2 ? [b[2] - off - s - sd] : [b[1] - off - s - sd, b[2] - b[1] - s];
    if ((odp.szafka || {}).typ === "slup") { const f = [b[1] - off - s - dolFrontu1()]; while (f.length < odp.n) f.push(b[1] - b[0] - s); return f; }
    return dol.concat([dostFrontow() - dol.reduce((a, c) => a + c, 0)]);
  }
  function podzial(wagi) {
    const dost = dostFrontow(), suma = wagi.reduce((a, b) => a + b, 0);
    const f = wagi.map(w => Math.floor(dost * w / suma)); f[f.length - 1] += dost - f.reduce((a, b) => a + b, 0); return f;
  }
  // układy frontów (S3): „Dwa duże i mały u góry” = dolne pod piny; „Duży na dole i dwa mniejsze”; równe; słupek – rozmieszczenie automatyczne
  const PIN_ETYK_ = () => ({ 1: "pasuje do pinu U9 listwy", 2: "pasuje do pinów U9 i U11 listwy", 3: "pasuje do pinów U9, U10 i U11 listwy" })[odp.n] || "";
  function opcjeFrontow() {
    const PIN_ETYK = PIN_ETYK_(), n = odp.n, sz = odp.szafka || { typ: "klas" };
    if (sz.typ === "slup") return [{ t: "Rozmieść automatycznie", f: frontyNaPinach(), pol: n <= 3 && !wew() ? PIN_ETYK : "" }];
    const pin = (n === 2 || n === 3) && !wew() ? frontyNaPinach() : null;     // piny tylko przy szufladach zewnętrznych
    let o = n === 1 ? [{ t: "Jeden front na całą wysokość", f: podzial([1]) }]
      : n === 2 ? [pin ? { t: "Duży na dole, mały u góry", f: pin, pol: PIN_ETYK } : { t: "Duży na dole, mały u góry", f: podzial([2, 1]) }, { t: "Dwa równe fronty", f: podzial([1, 1]) }]
      : n === 3 ? [pin ? { t: "Dwa duże i mały u góry", f: pin, pol: PIN_ETYK } : { t: "Dwa duże i mały u góry", f: podzial([2, 2, 1]) }, { t: "Trzy równe fronty", f: podzial([1, 1, 1]) }, { t: "Duży na dole i dwa mniejsze", f: podzial([5, 2, 2]) }]
      : [{ t: "Cztery równe fronty", f: podzial([1, 1, 1, 1]) }, { t: "Duży na dole i trzy mniejsze", f: podzial([2, 1, 1, 1]) }];
    o = o.filter(x => x.f && x.f.every(v => v >= 80));
    return o.filter((x, i) => o.findIndex(y => JSON.stringify(y.f) === JSON.stringify(x.f)) === i);
  }
  // odpowiedzi dla obliczeń prowadnic (js/szuflady.js, js/szuflady-plaskownik.js)
  const opcjeScen = () => Object.assign({}, odp, { rodzaj: odp.rodzaj === "dwa" ? "wew" : odp.rodzaj, szczelinaDol: sDol() });
  // które sposoby ustawienia są możliwe przy tych wymiarach (liczone tym samym kodem co animacja)
  function metody() {
    const o2 = opcjeScen();
    const JOIN = window.PRZYMIAR_D.JOIN, pol = window.PRZYMIAR_D.SZ.W / 2;
    const sprawdz = (kreator, o) => {
      try {
        const w = kreator.policz(DANE, o);
        if (w.ostrz.length) return w.ostrz[0];
        const poza = [1, 2].some(b => (w.boki[b] || []).some(u => u.s != null && (u.s - pol < 0 || u.s + pol > JOIN)));
        if (poza) return `Przy korpusie ${mm(odp.H)} płaskownik nie mieści się na listwie.`;
        if (w.komplet && w.szuflady[w.szuflady.length - 1].h + pol > JOIN) return `Górny płaskownik wypada poza listwą.`;
        return null;
      } catch (e) { return "Ten wariant nie ma ustawienia dla tych wymiarów."; }
    };
    const blumGtv = odp.prod === "blum" || odp.prod === "gtv", zew = odp.rodzaj === "zew";
    const oPiny = Object.assign({}, o2, { tryb: "piny" }), oWym = Object.assign({}, o2, { tryb: "producent" });
    let pPiny = !blumGtv ? "Tylko szuflady Blum i GTV." : !zew ? "Tylko szuflady zewnętrzne." : odp.n > 3 ? "Listwa ma piny U9, U10 i U11 – najwyżej dla 3 szuflad." : sprawdz(window.KREATOR_SZUFLAD, oPiny);
    if (pPiny && blumGtv && zew && odp.n <= 3) pPiny = `Nie pasuje do pinów przyrządu. ${pPiny}`;
    let pWym = sprawdz(window.KREATOR_SZUFLAD, oWym);
    if (pWym) pWym = `Przy ${(odp.szafka || {}).typ === "slup" ? "słupku" : "szafce"} ${mm(odp.H)} listwa nie obejmie wszystkich szuflad.`;
    let pPrz = null;     // przymiar możliwy zawsze (Pan Adam 09.12)
    const oPrz = Object.assign({}, o2, { tryb: "piny", sposob: "plaskownik" });
    try { const w = window.KREATOR_PLASKOWNIK.policz(DANE, oPrz); if (w.ostrz.length) pPrz = w.ostrz[0]; } catch (e) { pPrz = "Ten wariant nie ma ustawienia dla tych wymiarów."; }
    return [
      { id: "piny", t: "Listwa na pinach", s: "Przyrząd gotowy bez mierzenia – od razu oba boki.", ok: !pPiny, powod: pPiny, odp: { tryb: "piny", sposob: "listwa" } },
      { id: "wymiary", t: "Listwa z podziałką", s: "Płaskowniki ustawione na podziałce listwy – każda szuflada osobno.", ok: !pWym, powod: pWym, odp: { tryb: "producent", sposob: "listwa" } },
      { id: "przymiar", t: "Przymiar bez listwy", s: "Płaskownik ze stopką albo przy kresce – szuflada po szufladzie.", ok: !pPrz, powod: pPrz, odp: { tryb: "piny", sposob: "plaskownik" } }];
  }
  // ---------- front szuflady: dane i położenie każdego frontu względem jego szuflady ----------
  function daneFrontu() { if (!MOC_FRONTU) return null; let d = MOC_FRONTU.systemy[odp.sys]; if (d && d.jak) d = MOC_FRONTU.systemy[d.jak]; return d || null; }
  const otworyWar = w => w.rozstaw.reduce((a, r) => (a.push(a[a.length - 1] + r), a), [w.dol]).map(x => Math.round(x));
  const czysc = t => String(t || "").replace(/\bFST \+ ([\d,]+)/g, "$1 mm nad poziomem podanym w katalogu Grass").replace(/\s*\((?:[^()]*FA[^()]*)\)/g, "").replace(/\b(FAS?|NF)\b/g, "nałożenie frontu").replace(/(\d+),(\d)/g, (m, a, b) => String(Math.round(parseFloat(a + "." + b))));
  // S4: oś szuflady k z ustawienia prowadnic (sposób domyślny); położenie standardowe frontu: dół = oś − (oś szuflady 1 − 3 mm)
  function frontyInfo() {
    const f = odp.fronty || [], s = SZC();
    let osie = null;
    // osie szuflad, które idą dokładnie za frontami (ustawienie według katalogu – listwa z podziałką); na pinach osie są te same, gdy fronty są „na pinach”
    try { osie = window.KREATOR_SZUFLAD.policz(DANE, Object.assign(opcjeScen(), { tryb: "producent", sposob: "listwa" })).szuflady.map(d => d.h); } catch (e) { osie = null; }
    let d = dolFrontu1();
    return f.map((h, k) => {
      const dol = d; d += h + s;
      if (!osie || osie[k] == null) return { h, przes: 0 };
      const std = osie[k] - (osie[0] - (wew() ? WIEN() : 0) - SZC()), r = Math.round(std - dol);
      return { h, przes: r };      // + front niżej niż spód szuflady → otwory wyżej; − front wyżej → otwory niżej
    });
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
    if (!prod) { a.classList.add("wyl"); a.hidden = true; a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); opis.textContent = "film – w przygotowaniu"; return; }   // wynik bez scenariusza (np. zawiasy)
    const ok = prod.film && prod.film.spr;
    a.classList.toggle("wyl", !ok); a.hidden = !ok;     // 15.12 (nadzór): jak w zawiasach – karta filmu ukryta, dopóki filmu nie ma
    if (ok) { a.href = prod.film.url; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
    opis.textContent = ok ? `film ${prod.nazwa} – oficjalny kanał producenta` : `film ${prod.nazwa} – w przygotowaniu`;
  }
  $("w-start").onclick = () => idzDo(gracz);
  let nastepnyWynik = null, poKoncu = false, dalejZawsze = false;     // v101 (zawiasy, pkt 8): „Dalej” na karcie zawsze do następnej części      // v86: wynik może podać następną część (po „Zakończ” dolny „Dalej”)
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
    requestAnimationFrame(() => { n = SIL.zaladuj(scen); krok(Math.min(w0, n - 1)); });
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
  $("g-wyjdz").onclick = () => koniec(true);
  // v69 (Pan Adam 14.12): „Otwory przymiaru” – opis przyrządu (przymiar z numerami otworów), Wstecz wraca do tego samego kroku
  let wznow = 0;
  $("g-otwory").onclick = () => {
    const O = window.OPIS_PRZYRZADU; if (!O) return;
    wznow = SIL.biezacy();
    try { sessionStorage.setItem("przymiar-opis", Math.max(0, O.CZESCI.findIndex(c => c.id === "przymiar"))); } catch (e) { /* */ }
    idzDo(O.P.opis);
  };
  function koniec(wyj) {      // wracamy tam, gdzie kliknięto „Pokaż animację”
    if (historia[historia.length - 1] === gracz) { historia.pop(); zapisz(); if (wpisy > 0) { ignoruj = true; history.back(); } }
    const p = powrot || { id: "ekr-wynik", naglowek: "Szuflady" };
    pokaz(p.id, p.naglowek);
    const k = $("w-koniec");
    if (p.id === "ekr-wynik") { poKoncu = true; odswiezDol(); }
    if (k && p.id === "ekr-wynik" && !wyj) { k.textContent = "✓ " + (scen.koniec || "Miejsca otworów są zaznaczone. Następnie nawierca się otwory i montuje okucia według instrukcji producenta."); k.hidden = false; }
  }

  document.querySelector('[data-grupa="szuflady"]').onclick = () => { historia = [okucia]; idzDo(P.producent); };
  KREATORY.szuflady = { P, odp: () => odp, ustaw: o => { odp = o; } };
  window.KREATOR_SZUFLAD_UI = { P, odp: () => odp, ustaw: o => { odp = o; }, scen: () => scen, dane: () => DANE,
    wczytajFronty: () => MOC_FRONTU ? Promise.resolve(MOC_FRONTU) : fetch("dane/szuflady-fronty.json", { cache: "no-cache" }).then(r => r.json()).then(d => (MOC_FRONTU = d)) };

  // ---------- wspólne ekrany dla innych kreatorów (js/fronty.js) ----------
  window.APLIKACJA = {
    pytanie, idzDo, pokaz,
    kreator: (nazwa, d) => { KREATORY[nazwa] = d; },
    resetHistorii: () => { historia = [okucia]; },      // kreatory startują z ekranu „Rodzaje okuć”
    pokazWynik({ naglowek, html, scen: s, nastepny, dalejZawsze: dz }) {
      nastepnyWynik = nastepny || null; poKoncu = !s; dalejZawsze = !!dz;      // bez animacji – „Dalej” od razu
      scen = s; $("w-start").hidden = !s;      // bez scenariusza (np. zawias mini) – bez instrukcji 3D
      pokaz("ekr-wynik", naglowek); if ($("w-koniec")) $("w-koniec").hidden = true;
      $("w-tresc").innerHTML = html;
      ustawFilm($("w-film"), $("w-film-opis"));
    },
    pokazAnimacje: od => { if (od > 0) wznow = od; idzDo(gracz); },      // v118: od – numer kroku od zera (link &krok=)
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
