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
  }
  function idzDo(krok) { historia.push(krok); krok(); }
  $("wstecz").onclick = () => {
    historia.pop();
    const k = historia[historia.length - 1];
    if (k) k(); else { historia = []; pokaz("ekr-start"); }
  };

  // ---------- pytanie z guzikami ----------
  function pytanie({ tytul, opis, guziki, wpisz, klucz }) {
    pokaz("ekr-pytanie", "Kreator szuflad");
    $("p-tytul").textContent = tytul;
    $("p-opis").innerHTML = opis || ""; $("p-opis").hidden = !opis;
    const g = $("p-guziki"); g.innerHTML = "";
    guziki.forEach(b => {
      const e = document.createElement("button"); e.className = "duzy" + (b.glowny ? " glowny" : "") + (klucz && JSON.stringify(odp[klucz]) === JSON.stringify(b.v) ? " wybrany" : "");
      e.innerHTML = `<b>${b.t}</b>${b.s ? `<small>${b.s}</small>` : ""}`;
      if (b.wyl) e.disabled = true; else e.onclick = b.akcja; g.appendChild(e);
    });
    const w = $("p-wpisz"); w.hidden = !wpisz; w.innerHTML = "";
    if (wpisz) wpisz(w);
  }
  function pola(w, etykiety, wartosci, min, max, dalej) {
    const inp = etykiety.map((t, i) => {
      const l = document.createElement("label"); l.innerHTML = `<span>${t}</span>`;
      const x = document.createElement("input"); x.type = "number"; x.inputMode = "decimal"; x.min = min; x.max = max; x.value = wartosci[i] || "";
      l.appendChild(x); w.appendChild(l); return x;
    });
    const err = document.createElement("div"); err.className = "blad"; w.appendChild(err);
    const b = document.createElement("button"); b.className = "duzy glowny"; b.innerHTML = "<b>Dalej</b>"; w.appendChild(b);
    b.onclick = () => {
      const v = inp.map(x => parseFloat(String(x.value).replace(",", ".")));
      if (v.some(x => !(x >= min && x <= max))) { err.textContent = `Proszę wpisać wymiar od ${min} do ${max} mm.`; return; }
      dalej(v);
    };
  }

  // ---------- kreator szuflad ----------
  const P = {
    producent() {
      pytanie({ tytul: "Producent szuflad", klucz: "prod", guziki: DANE.producenci.map(p => ({ t: p.nazwa, s: p.systemy.map(x => x.nazwa).filter((v, i, a) => a.indexOf(v) === i).join(", "), v: p.id, akcja: () => { odp.prod = p.id; idzDo(P.system); } }))
          .concat(DANE.wPrzygotowaniu.map(n => ({ t: n, s: "dane w przygotowaniu", wyl: true }))) });
    },
    system() {
      const prod = DANE.producenci.find(p => p.id === odp.prod);
      pytanie({ tytul: `Który system ${prod.nazwa}?`, klucz: "sys", guziki: prod.systemy.map(x => ({ t: x.nazwa, s: x.opis, v: x.id, akcja: () => { odp.sys = x.id; idzDo(P.rodzaj); } }))
          .concat((prod.wPrzygotowaniu || []).map(n => ({ t: n, s: "dane w przygotowaniu", wyl: true }))) });
    },
    rodzaj() {
      pytanie({ tytul: "Jaki front szuflady?", klucz: "rodzaj", guziki: [
        { t: "Szuflada zewnętrzna", s: "front nakładany na korpus", v: "zew", akcja: () => { odp.rodzaj = "zew"; idzDo(P.liczba); } },
        { t: "Szuflada wewnętrzna", s: "front schowany w korpusie (wersja robocza)", v: "wew", akcja: () => { odp.rodzaj = "wew"; idzDo(P.cofniecie); } }] });
    },
    cofniecie() {
      pytanie({ tytul: "O ile cofnięta jest szuflada?", opis: "Zwykle o grubość frontu. Na tyle ustawimy kreskę 0 przymiaru.", guziki: [
        { t: `${DANE.wspolne.gruboscFrontu} mm`, s: "typowa grubość frontu", akcja: () => { odp.cofniecie = DANE.wspolne.gruboscFrontu; idzDo(P.liczba); } }],
        wpisz: w => pola(w, ["Inny wymiar (mm):"], [odp.cofniecie], 1, 150, v => { odp.cofniecie = v[0]; idzDo(P.liczba); }) });
    },
    liczba() {
      pytanie({ tytul: "Ile szuflad w szafce?", klucz: "n", guziki: [1, 2, 3].map(n => ({ t: n === 1 ? "1 szuflada" : `${n} szuflady`, s: `${n} ${n === 1 ? "płaskownik" : "płaskowniki"} na listwie`, v: n, akcja: () => { odp.n = n; idzDo(P.tryb); } })) });
    },
    tryb() {
      const b = DANE.wspolne.bazy.lista.slice(0, odp.n).map(x => x.s).join(" / ");
      pytanie({ tytul: "Jak ustawić wysokość szuflad?", klucz: "tryb", guziki: [
        { t: "Komplet z czarnymi przymiarami", s: `szuflada 1 zawsze na pinie ${DANE.wspolne.bazy.lista[0].s} mm, czarny przymiar oparty o dół; pozostałe z wysokości frontów. Jeden bok, obrót, drugi bok – bez przekładania.`, v: "piny", akcja: () => { odp.tryb = "piny"; idzDo(P.korpus); } },
        { t: "Dokładnie według producenta", s: "wysokość z katalogu i z wysokości frontów – ustawienie na podziałce", v: "producent", akcja: () => { odp.tryb = "producent"; idzDo(P.korpus); } }] });
    },
    korpus() {
      const H = DANE.wspolne.wysokoscKorpusu;
      pytanie({ tytul: "Wysokość korpusu", opis: "Od spodu do góry boku szafki.", guziki: [{ t: `${H} mm`, s: "wymiar standardowy (szafka kuchenna dolna)", akcja: () => { odp.H = H; idzDo(P.fronty); } }],
        wpisz: w => pola(w, ["Inna wysokość (mm):"], [odp.H !== H ? odp.H : ""], 300, 1200, v => { odp.H = v[0]; idzDo(P.fronty); }) });
    },
    fronty() {
      const n = odp.n, H = odp.H, s = DANE.wspolne.szczelina.mm, dost = H - (n + 1) * s;
      const podzial = wagi => { const suma = wagi.reduce((a, b) => a + b, 0); const f = wagi.map(w => Math.floor(dost * w / suma)); f[f.length - 1] += dost - f.reduce((a, b) => a + b, 0); return f; };
      const opcje = n === 1 ? [{ t: "Jeden front na całą wysokość", f: podzial([1]) }]
        : n === 2 ? [{ t: "Dwa równe fronty", f: podzial([1, 1]) }, { t: "Duży na dole, mały u góry", f: podzial([2, 1]) }]
        : [{ t: "Trzy równe fronty", f: podzial([1, 1, 1]) }, { t: "Dwa duże i mały u góry", f: podzial([2, 2, 1]) }, { t: "Duży na dole i dwa mniejsze", f: podzial([2, 1, 1]) }];
      pytanie({ tytul: "Wysokości frontów", opis: `Liczone od dołu, szczeliny po ${s} mm.`, guziki: opcje.map(o => ({ t: o.t, s: o.f.map(fmt).join(" + ") + " mm", akcja: () => { odp.fronty = o.f; idzDo(P.nl); } })),
        wpisz: w => { const h = document.createElement("p"); h.className = "opis"; h.textContent = "Albo wpisz wysokości frontów od dołu:"; w.appendChild(h);
          pola(w, Array.from({ length: n }, (_, i) => `Front ${i + 1} (mm):`), odp.fronty && odp.fronty.length === n ? odp.fronty : [], 60, 1000, v => { odp.fronty = v; idzDo(P.nl); }); } });
    },
    nl() {
      const sys = DANE.producenci.find(p => p.id === odp.prod).systemy.find(x => x.id === odp.sys);
      pytanie({ tytul: "Długość prowadnicy", klucz: "nl", opis: "Długość nominalna (NL) z opakowania prowadnicy.", guziki: sys.prowadnice.map(p => ({ t: `${p.nl} mm`, v: p.nl, s: "otwory: " + p.otwory.map(x => fmt(x.d)).join(" · "), akcja: () => { odp.nl = p.nl; idzDo(P.wynik); } })) });
    },
    wynik() {
      pokaz("ekr-wynik", "Kreator szuflad");
      scen = window.KREATOR_SZUFLAD.scenariusz(DANE, odp);
      const w = scen.wynik, prod = DANE.producenci.find(p => p.id === odp.prod), sys = w.sys;
      const nl = sys.prowadnice.find(p => p.nl === odp.nl);
      const opisU = u => !u.odn ? "⚠ brak ustawienia" : u.pin ? `pin w otworze ${u.pin}` : (u.odn === "dol" ? "" : `bolec, `) + `odczyt ${fmt(u.s)}`;
      let h = `<div class="karta"><b>${prod.nazwa} ${sys.nazwa}</b> (${sys.opis}) · ${odp.rodzaj === "wew" ? `szuflady wewnętrzne, cofnięte o ${fmt(odp.cofniecie)} mm` : "szuflady zewnętrzne"} · korpus ${fmt(odp.H)} mm · prowadnice ${odp.nl} mm<br>Punktujemy 2 otwory od przedniej krawędzi: <b>${scen.dwa.map(x => fmt(x.d)).join(" i ")} mm</b> (pierwszy i mniej więcej w połowie prowadnicy – pozostałe wkręty montażysta przykręca sam)${odp.rodzaj === "wew" ? ` – przesunięte o ${fmt(odp.cofniecie)} mm` : ""}.<br><small>Źródło: ${sys.skad}.${sys.uwaga ? " " + sys.uwaga : ""}</small></div>`;
      w.info.forEach(o => h += `<div class="ostrz">ℹ ${o}</div>`);
      w.ostrz.forEach(o => h += `<div class="ostrz">⚠ ${o}</div>`);
      w.szuflady.slice().reverse().forEach(sz => {
        h += `<div class="karta"><h2>Szuflada ${sz.k + 1}</h2>${sz.front ? `Front ${fmt(sz.front)} mm, o` : "O"}ś prowadnicy ${fmt(sz.h)} mm od spodu korpusu.
          <div class="bok"><b>Pierwszy bok:</b> <span>${opisU(w.boki[1][sz.k])}</span></div>
          <div class="bok"><b>Drugi bok:</b> <span>${opisU(w.boki[2][sz.k])}</span></div></div>`;
      });
      h += `<div class="karta"><b>${odp.tryb === "piny" ? (w.komplet ? "Wariant: komplet z czarnymi przymiarami" : "Wariant: na pinach przyrządu (symetrycznie)") : "Wariant: dokładnie według producenta"}</b>${odp.tryb === "piny" ? (w.komplet ? " – komplet przykłada się do pierwszego boku, punktuje, obraca na drugi bok i punktuje; czarny przymiar zawsze opiera się o wieniec dolny." : " – lewy i prawy bok ustawia się tymi samymi pinami, listwę tylko się obraca.") : " – płaskowniki ustawia się na podziałce listwy."}</div>`;
      $("w-tresc").innerHTML = h;
    },
  };
  $("w-start").onclick = () => idzDo(gracz);

  // ---------- odtwarzacz ----------
  let n = 0;
  function gracz() {
    pokaz("ekr-gracz", "Animacja");
    if (!gotowy3D) { try { window.SILNIK.init($("c3d"), $("etykiety")); gotowy3D = true; } catch (e) { $("blad").hidden = false; return; } }
    requestAnimationFrame(() => { n = window.SILNIK.zaladuj(scen); krok(0); });
  }
  function krok(i) {
    if (i >= n) { koniec(); return; }
    i = window.SILNIK.idz(i);
    const k = scen.kroki[i];
    $("g-tekst").textContent = k.tekst;
    $("g-uwaga").hidden = !k.uwaga; $("g-uwaga").textContent = k.uwaga || "";
    $("licznik").textContent = `Krok ${i + 1} z ${n}`;
    $("g-wstecz").disabled = i === 0;
    $("g-dalej").textContent = i === n - 1 ? "Koniec ▶" : "Dalej ▶";
  }
  $("g-dalej").onclick = () => krok(window.SILNIK.biezacy() + 1);
  $("g-wstecz").onclick = () => krok(window.SILNIK.biezacy() - 1);
  $("g-powtorz").onclick = () => window.SILNIK.powtorz();
  function koniec() {
    pokaz("ekr-koniec", "Gotowe");
    const prod = DANE.producenci.find(p => p.id === odp.prod);
    $("k-film").href = prod.film.url;
    $("k-film-opis").textContent = `film ${prod.nazwa} na YouTube` + (prod.film.spr ? "" : " (link tymczasowy)");
  }
  $("k-znowu").onclick = () => { pokaz("ekr-gracz", "Animacja"); krok(0); };
  $("k-nowe").onclick = () => { historia = []; odp = {}; pokaz("ekr-start"); };

  document.querySelector('[data-grupa="szuflady"]').onclick = () => { historia = []; idzDo(P.producent); };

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
        : { prod: "gtv", sys: "axispro", rodzaj: "zew", tryb: typ === "piny" ? "piny" : "producent", n: 3, H, fronty: [f, f, H - 4 * s - 2 * f], nl: "450–550" };
    historia = []; idzDo(P.wynik); idzDo(gracz);
  }

})();
