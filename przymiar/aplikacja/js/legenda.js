// Opis przyrządu (14.12 rano, L1–L4 – Pan Adam): otwiera się w „Pełny przyrząd”, nie na stronie startowej.
// Każda część w 3D z modelu przymiaru aktualnego v21 (js/modele.js – window.PRZYMIAR_V21, te same dane co karty produkcyjne).
// Model można obracać; klik w otwór pokazuje opis: przeznaczenie, co się wkłada, jak wygląda. Położenia otworów są brane z modelu, nie wpisane tutaj.
(function () {
  "use strict";
  const A = () => window.APLIKACJA, V = () => window.PRZYMIAR_V21;
  const OR = 0xe8761b;

  // ---------- opisy części i otworów (układ zatwierdzony przez Pana Adama w v58; treść zgodna z v21 i z filmami, 25.12) ----------
  // p: kody otworów (listwa) albo punkty [x, y] w układzie części; typ: bolec – model wkładany w otwór po kliknięciu; gniazdo – to samo z bolcem bez łba (z – wysokość punktu); otwor | okno | sruba | opor – bez modelu
  // d – „Przeznaczenie”; x – akapit bez etykiety; w – pole z etykietą wn; j – pole z etykietą jn
  const PRZELOT = "Otwory są przelotowe i mają średnicę 4 mm. Przez nie zaznacza się punkty punktakiem; nie wkłada się w nie elementów.";
  const JB = "Bolec z czarnego tworzywa POM. Czop ma średnicę 5 mm, a łeb 20 mm. Wkłada się go od góry: łeb opiera się o powierzchnię listwy, a czop wystaje 8 mm od spodu i opiera się o krawędź płyty.";
  const WB = "W otwór wkłada się", JW = "Jak wygląda";
  // położenie otworu listwy w układzie części (x od końca części, y od krawędzi z liniałem)
  function LISTWA(P) {
    const s = P ? "P" : "L", od = V().OD[s], o = k => { const q = V().otwor(s + ":" + k); return [q.x - od, q.y]; };
    const romby = V().DANE.listwy[s].romby.map(r => [r[0], -r[1]]), dl = V().DANE.listwy[s].dl;
    return [
      { k: "UB1, UB2, UB3, UB4", typ: "bolec", p: ["UB1", "UB2", "UB3", "UB4"].map(o), l: ["UB1", "UB2", "UB3", "UB4"],
        d: "Otwory UB służą do ustawienia listwy przy punktowaniu puszek zawiasów Ø35. Bolce w UB1 na obu listwach opierają się o boczną krawędź frontu. Gdy UB1 wypada poza front, bolec wkłada się w UB2. Otworów UB3 i UB4 instrukcje w aplikacji nie używają. Po dosunięciu bolców krawędź frontu znajduje się 44 mm od krawędzi listwy z podziałką.",
        wn: WB, w: "Jeden bolec z łbem na każdej listwie.", jn: JW, j: JB },
      { k: "U1, U2", typ: "bolec", p: [o("U1"), o("U2")], l: ["U1", "U2"],
        d: "Otwory U1 i U2 służą do ustawienia listwy przy punktowaniu puszek w drugim froncie szafki narożnikowej, na zawiasie uzupełniającym Blum 79T8500. Bolce opierają się o boczną krawędź frontu.",
        wn: "W otwory wkłada się", w: "Dwa bolce z łbem na listwie 1L i dwa na listwie 1P.", jn: JW, j: JB },
      { k: "U3, U4", typ: "bolec", p: [o("U3"), o("U4")], l: ["U3", "U4"],
        d: "Otwory U3 i U4 służą do ustawienia listwy przy punktowaniu zawiasu z puszką Ø26. Bolce opierają się o boczną krawędź frontu.",
        wn: "W otwory wkłada się", w: "Dwa bolce z łbem na listwie 1L i dwa na listwie 1P.", jn: JW, j: JB },
      { k: "U5", typ: "bolec", p: [o("U5")],
        d: "Otwór U5 służy do ustawienia listwy przy montażu podnośnika AVENTOS. Bolec opiera się o górną krawędź frontu. Po ustawieniu listwy punktuje się otwory O5 i O6 albo O3 i O4.",
        wn: WB, w: "Jeden bolec z łbem.", jn: JW, j: JB },
      { k: "U6, U7, U8", typ: "bolec", p: [o("U6"), o("U7"), o("U8")], l: ["U6 = 100", "U7 = 142", "U8 = 200"],
        d: "Otwory U6, U7 i U8 służą do ustawienia listwy przy punktowaniu puszek zawiasów. Bolec opiera się o górną albo dolną krawędź frontu. Otwór zależy od odległości tej krawędzi od osi puszki: U6 dla 100 mm, U7 dla 142 mm, U8 dla 200 mm. Po górnym zawiasie bolec przekłada się z jednej listwy na drugą. Na krótkim froncie, gdy jedno przyłożenie obejmuje oba zawiasy, bolce są od razu na obu listwach.",
        wn: WB, w: "Jeden bolec z łbem.", jn: JW, j: JB },
      { k: P ? "U14" : "U12", typ: "gniazdo", z: V().GN.z, p: [[P ? dl - V().GN.x : V().GN.x, 0]],
        d: `Gniazdo ${P ? "U14" : "U12"} jest w krawędzi z podziałką, na końcu listwy ${P ? "1P" : "1L"}. Przy prowadnikach zawiasów bolec opiera się o górną krawędź albo o spód boku szafki. Przy froncie szuflady listwa leży wzdłuż dolnej krawędzi frontu, a bolec opiera się o jego ${P ? "prawą" : "lewą"} krawędź.`,
        wn: "W gniazdo wkłada się", w: `Bolec bez łba. Jest jeden na cały przyrząd i przekłada się go między gniazdami U12 na listwie 1L i U14 na listwie 1P.` },
      { k: "O1, O7, O8", typ: "otwor", p: [o("O1"), o("O7"), o("O8")], l: ["O1 puszka", "O7", "O8"],
        d: "Otwór O1 służy do punktowania środka otworu pod puszkę zawiasu Ø35, a otwory O7 i O8 – położeń dwóch otworów pod wkręty mocujące. Otwory pod wkręty mają rozstaw 45 mm.", x: PRZELOT },
      { k: "O2, O9, O10", typ: "otwor", p: [o("O2"), o("O9"), o("O10")], l: ["O2 puszka", "O9", "O10"],
        d: "Otwór O2 służy do punktowania środka otworu pod puszkę zawiasu Ø26, a otwory O9 i O10 – położeń dwóch otworów pod wkręty mocujące.", x: PRZELOT },
      { k: "O3, O4", typ: "otwor", p: [o("O3"), o("O4")], l: ["O3", "O4"],
        d: "Otwory O3 i O4 służą do zaznaczania na froncie punktów mocowania podnośnika AVENTOS HK-XS.", x: PRZELOT },
      { k: "O5, O6", typ: "otwor", p: [o("O5"), o("O6")], l: ["O5", "O6"],
        d: "Otwory O5 i O6 służą do zaznaczania na froncie punktów mocowania podnośników AVENTOS HK-S i HK top.", x: PRZELOT },
      { k: "Romby", typ: "okno", p: romby,
        d: "Przez romby widać kreskę narysowaną ołówkiem na płycie. Wierzchołek rombu leży w osi otworu, przy którym znajduje się romb. Przy środkowym zawiasie naprowadza się tak otwór O1 na kreskę.", jn: "Jak wyglądają", j: "Pięć przelotowych otworów w kształcie rombu. Na wprost każdego jest małe nacięcie w krawędzi z podziałką." },
      { k: "Łączenie listew", typ: "sruba", p: [o("M4"), o("M4B")],
        d: `Dwie śruby na zakładce łączą listwę ${P ? "1P z listwą 1L" : "1L z listwą 1P"}. Cztery okrągłe wypustki na listwie 1L wchodzą w otwory listwy 1P i ustawiają obie części w jednej linii. Listwa główna ma po skręceniu długość 686 mm.`, wn: "Wyposażenie", w: "Dwie śruby M4 × 8 z łbem stożkowym." },
      { k: "Podziałka", typ: "opor", p: [[dl * 0.25, -3], [dl * 0.75, -3]], l: ["", ""],
        d: "Podziałka co 1 mm biegnie wzdłuż krawędzi listwy. Liczby rosną od początku listwy 1L do końca listwy 1P. Uchwyt stoi na tej liczbie, którą pokazuje wierzchołek rombu w płaskowniku. Przy boku szafki i przy froncie szuflady ta krawędź dotyka krawędzi płyty." },
    ];
  }
  const PLK = () => [
    { k: "Romb", typ: "okno", p: [[60, 0]],
      d: "Przez romb widać podziałkę listwy. Wierzchołek rombu wskazuje liczbę, na której stoi uchwyt. Przy pracy bez listwy wierzchołek rombu naprowadza się na kreskę narysowaną ołówkiem na boku szafki.", jn: JW, j: "Otwór w kształcie wydłużonego rombu, 12 × 8 mm." },
    { k: "Szczeliny", typ: "okno", p: [[110, 0], [265, 0]], l: ["", ""],
      d: "Przez szczeliny przechodzi punktak, gdy punktuje się środkowy rząd otworów nakładki. Między szczelinami jest łącznik szerokości 4 mm, w odległości od 191 do 195 mm od tylnego końca płaskownika." },
    { k: "Podziałka L1", typ: "opor", p: [[66, -9]], l: ["L1: 0"],
      d: "Podziałka L1 służy do pracy z listwą. Jej zero leży przy krawędzi listwy, czyli w linii krawędzi płyty. Początek nakładki wskazuje nastawę." },
    { k: "Podziałka L2", typ: "opor", p: [[54, 9]], l: ["L2: 0"],
      d: "Podziałka L2 służy do pracy bez listwy. Jej zero leży przy czole uchwytu, które opiera się o krawędź boku. Początek nakładki wskazuje nastawę." },
    { k: "Mocowanie w uchwycie", typ: "sruba", p: [[17, 0], [37, 0]], l: ["", ""],
      d: "Dwie śruby mocują płaskownik w uchwycie na stałe." },
  ];
  const UCH = () => [
    { k: "Pokrętło", typ: "opor", p: [[-12, 0]], z: -6.5, d: "Pokrętło z tyłu dociska uchwyt do listwy. Po poluzowaniu uchwyt przesuwa się wzdłuż listwy.", wn: "Wyposażenie", w: "Śruba nylonowa M5 z pomarańczowym pokrętłem." },
    { k: "Blaszka z wypustkiem", typ: "opor", p: [[37.5, -26], [37.5, 26]], z: -8, l: ["", ""], d: "Wypustek blaszki wchodzi w rowek od spodu listwy i prowadzi uchwyt prostopadle do niej.", jn: JW, j: "Aluminiowa część pod uchwytem, przykręcona dwiema śrubami M4." },
    { k: "Czoło uchwytu", typ: "opor", p: [[54, -18], [54, 18]], z: -11, l: ["", ""], d: "Przy pracy bez listwy czoło uchwytu opiera się o przednią krawędź boku szafki." },
  ];
  const NAK = () => {
    const n = V(), rz = r => n.NR.map(h => [h, r]);
    return [
      { k: "Rząd środkowy 0", typ: "otwor", p: rz(0), l: n.NR.map(String),
        d: "Jedenaście otworów w osi płaskownika. Numer otworu to odległość od początku nakładki w milimetrach: 5, 16, 37, 69, 101, 133, 165, 197, 229, 250 i 261. Odległość od krawędzi płyty to nastawa nakładki i numer otworu dodane do siebie. W tym rzędzie punktuje się prowadnik prosty i część prowadnic szuflad.", x: PRZELOT },
      { k: "Rząd +16", typ: "otwor", p: rz(16), l: n.NR.map(String), d: "Jedenaście otworów w odległości 16 mm od osi płaskownika, w tych samych odległościach od początku nakładki co w rzędzie środkowym. Punktuje się w nim prowadnik krzyżowy, prowadnice szuflad i lewą stronę frontu szuflady.", x: PRZELOT },
      { k: "Rząd −16", typ: "otwor", p: rz(-16), l: n.NR.map(String), d: "Jedenaście otworów w odległości 16 mm od osi płaskownika, po drugiej stronie niż rząd +16. Oba rzędy dzieli 32 mm. Punktuje się w nim prowadnik krzyżowy, prowadnice szuflad i prawą stronę frontu szuflady.", x: PRZELOT },
      { k: "Prowadnik krzyżowy", typ: "otwor", p: [[37, 16], [37, -16], [229, 16], [229, -16]], l: ["37", "37", "229", "229"],
        d: "Otwory w kolorze miętowym służą do punktowania prowadnika krzyżowego. Punktuje się dwa otwory przy tym samym numerze, w rzędach −16 i +16, w rozstawie 32 mm. Instrukcje używają pary przy numerze 37, a przy pracy bez listwy pary przy numerze 5. Para przy numerze 229 leży 37 mm od drugiego końca nakładki.", x: PRZELOT },
      { k: "Dociski", typ: "sruba", p: n.DANE.nakl.dociski.map(d => [d[0], d[1] - 26]), l: ["", "", "", ""],
        d: "Cztery dociski unieruchamiają nakładkę na płaskowniku. Po poluzowaniu nakładka przesuwa się wzdłuż płaskownika.", wn: "Wyposażenie", w: "Cztery śruby M4 z pomarańczowymi pokrętłami." },
    ];
  };
  const zPrz = (f, prz) => f().map(x => Object.assign({}, x, { cz: prz }));
  const CZESCI = [
    { id: "L", t: "Listwa 1L (lewa)", s: "360 × 55 × 10 mm, aluminium", o: "Listwa 1L to lewa część listwy głównej. Ma podziałkę wzdłuż jednej krawędzi, otwory do punktowania i otwory na bolce. Od spodu biegnie rowek, który prowadzi uchwyt płaskownika. Po skręceniu z listwą 1P listwa główna ma długość 686 mm.", kody: () => LISTWA(false) },
    { id: "P", t: "Listwa 1P (prawa)", s: "361 × 55 × 10 mm, aluminium", o: "Listwa 1P to prawa część listwy głównej. Ma te same otwory do punktowania i na bolce co listwa 1L, w odbiciu lustrzanym. Zakładka na początku listwy służy do skręcenia obu części.", kody: () => LISTWA(true) },
    { id: "przymiar", t: "Płaskownik z nakładką", s: "uchwyt, płaskownik T i nakładka", o: "W komplecie są trzy takie zestawy. Płaskownik jest przykręcony do uchwytu na stałe. Uchwyt przesuwa się po listwie, a nakładka po płaskowniku. Jeden zestaw może też pracować bez listwy.",
      kody: () => zPrz(UCH, "U").slice(0, 1).concat(zPrz(PLK, "T").slice(0, 1), zPrz(NAK, "N")) },
    { id: "plk", t: "Płaskownik T", s: "341 × 24 × 6 mm, aluminium", o: "Płaskownik ma przekrój w kształcie litery T, dwie podziałki, romb do odczytu i dwie szczeliny dla punktaka.", kody: PLK },
    { id: "uchwyt", t: "Uchwyt płaskownika", s: "60 × 52 × 28 mm, czarny POM", o: "Uchwyt trzyma płaskownik prostopadle do listwy. Od spodu ma aluminiową blaszkę z wypustkiem, a z tyłu jedno pokrętło.", kody: UCH },
    { id: "nak", t: "Nakładka czarna", s: "266 × 52 × 15 mm, czarny POM", o: "Nakładka przesuwa się po płaskowniku. Ma trzy rzędy po jedenaście otworów do punktowania i cztery dociski. W instrukcjach szuflad rzędy nazywają się górny, środkowy i dolny, tak jak leżą na boku szafki.", kody: NAK },
    { id: "bolec", t: "Bolec z łbem", s: "Ø5, łeb Ø20, czarny POM", o: "W komplecie jest sześć bolców z łbem. Służą do punktowania puszek zawiasów. Wkłada się je od góry w otwory UB1 i UB2 oraz w otwory oznaczone literą U. Łeb opiera się o wierzch listwy, a czop wystaje 8 mm od spodu i opiera się o krawędź frontu. Zanim uchwyty wjadą na listwę, wszystkie bolce z łbem trzeba wyjąć.", kody: () => [] },
    { id: "bolecBez", t: "Bolec bez łba", s: "kołek pod półkę, Ø5 z obu stron", o: "To zwykły kołek pod półkę. Z obu stron ma Ø5, a w środku kołnierz. W komplecie jest jeden. Wkłada się go w gniazdo U12 na końcu listwy 1L albo w gniazdo U14 na końcu listwy 1P. Opiera się o górną krawędź lub spód boku szafki, a przy froncie szuflady o jego boczną krawędź.", kody: () => [] },
  ];

  // ---------- wykaz części całego przyrządu (karty produkcyjne v21: części oraz „Karta elementów”, 24.12) ----------
  // [obrazek, nazwa, sztuki, do czego służy]; obrazki: obrazki-v21.py
  const WYKAZ = [
    ["1l", "Listwa 1L", 1, "lewa część listwy głównej"],
    ["1p", "Listwa 1P", 1, "prawa część listwy głównej"],
    ["sruba-m4x8", "Śruba złącza M4 × 8", 2, "łączy listwy 1L i 1P"],
    ["uchwyt", "Uchwyt", 3, "trzyma płaskownik prostopadle do listwy"],
    ["blaszka", "Blaszka z wypustkiem", 3, "prowadzi uchwyt w rowku listwy"],
    ["pokretlo-uchwytu", "Pokrętło uchwytu M5 × 20", 3, "dociska uchwyt do listwy"],
    ["plaskownik", "Płaskownik T", 3, "prowadzi nakładkę, ma podziałki L1 i L2"],
    ["nakladka", "Nakładka", 3, "ma otwory do punktowania"],
    ["pokretlo-nakladki", "Pokrętło nakładki M4 × 16", 12, "po 4 na nakładkę, dociskają ją do płaskownika"],
    ["bolec", "Bolec z łbem", 6, "do otworów UB i U"],
    ["bolec-bez-lba", "Bolec bez łba", 1, "kołek pod półkę, do gniazda U12 albo U14"],
  ], WYKAZ_STALE = [
    ["sruba-m4x16", "Śruba M4 × 16", 6, "płaskownik w uchwycie"],
    ["mufa-m4-uchwyt", "Mufa M4, większa", 6, "w uchwycie"],
    ["sruba-m4x30", "Śruba M4 × 30", 6, "blaszka z wypustkiem w uchwycie"],
    ["blaszka-nakladki", "Blaszka nakładki", 6, "po 2 od spodu nakładki"],
    ["sruba-m3x16", "Śruba M3 × 16", 24, "blaszki w nakładce"],
    ["mufa-m3-nakladka", "Mufa M3", 24, "w nakładce, na śruby blaszek"],
    ["mufa-m4-nakladka", "Mufa M4, mniejsza", 12, "w nakładce, na pokrętła"],
  ];
  const wiersze = w => `<ul class="op-wykaz">${w.map(([i, n, ile, d]) => `<li><img src="ikony/cz-${i}.webp" alt="" width="104" height="74"><span><b>${n}</b><small>${d}</small></span><em>${ile} szt.</em></li>`).join("")}</ul>`;
  const wykaz = () => `<div class="karta" id="op-wykaz"><h2>Wykaz części</h2><p>Cały przyrząd z trzema płaskownikami.</p>${wiersze(WYKAZ)}<h2>Elementy zamontowane na stałe</h2>${wiersze(WYKAZ_STALE)}</div>`;

  // ---------- scena ----------
  let R, S, cam, ctl, canvas, lab, kontener, czesc = null, kod = null, grp = null, znaczniki = [], etykiety = [], biegnie = false;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  function scena() {
    if (R) return;
    canvas = document.createElement("canvas"); canvas.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
    lab = document.createElement("div"); lab.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
    R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    S = new THREE.Scene();
    S.add(new THREE.HemisphereLight(0xffffff, 0x9a9088, 0.8));
    const s1 = new THREE.DirectionalLight(0xffffff, 0.6); s1.position.set(-300, 500, 400); S.add(s1);
    const s2 = new THREE.DirectionalLight(0xffffff, 0.3); s2.position.set(300, 200, -400); S.add(s2);
    cam = new THREE.PerspectiveCamera(30, 1, 1, 6000);
    ctl = new THREE.OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = 0.12; ctl.enablePan = false;
    let d0 = null;
    canvas.addEventListener("pointerdown", e => { d0 = [e.clientX, e.clientY]; });
    canvas.addEventListener("pointerup", e => { if (d0 && Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) < 6) klik(e); d0 = null; });
  }
  function rozmiar() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }

  // budowa części – { g: grupa (wierzch = +y), pt(p, it) → punkt w układzie grupy }
  function buduj(id) {
    const G = new THREE.Group(), W = new THREE.Group(), v = V(); W.rotation.x = -Math.PI / 2; G.add(W);      // układ „z do góry” → „y do góry”
    const na = z => p => V3(p[0], z + 0.4, -p[1]);
    if (id === "L" || id === "P") { W.add(v.listwa(id)); return { g: G, pt: (p, it) => na(it.z || 0)(p) }; }
    if (id === "bolec") { W.add(v.bolec()); return { g: G, pt: na(8) }; }
    if (id === "bolecBez") { W.add(v.bolecBez()); return { g: G, pt: na(3) }; }
    const cz = { plk: "T", uchwyt: "U", nak: "N" }[id], H = { T: 6, U: 18, N: 18 };
    if (cz) { W.add(v.czesc(cz)); return { g: G, pt: (p, it) => na(it.z != null ? it.z : H[cz])(p) }; }
    const n = v.czesc("N"); n.position.x = 66; W.add(v.czesc("T")); W.add(v.czesc("U")); W.add(n);      // zestaw: nakładka na nastawie 0
    return { g: G, pt: (p, it) => na(it.z != null ? it.z : H[it.cz])([p[0] + (it.cz === "N" ? 66 : 0), p[1]]) };
  }
  function mPin(bez) { const g = bez ? V().bolecBez() : V().bolec(), w = new THREE.Group(); g.rotation.x = -Math.PI / 2; w.add(g); return w; }

  function wyczysc() { znaczniki.forEach(z => z.parent && z.parent.remove(z)); znaczniki = []; etykiety.forEach(e => { e.el.remove(); e.kr.remove(); }); etykiety = []; }
  function etykieta(t, pos) {
    const el = document.createElement("div"); el.textContent = t;
    el.style.cssText = "position:absolute;white-space:nowrap;z-index:1;font:700 13px system-ui,Segoe UI,Arial;padding:2px 7px;border-radius:8px;background:#e8761b;color:#fff";
    const kr = document.createElement("div"); kr.style.cssText = "position:absolute;width:2px;margin-left:-1px;background:#e8761b;opacity:.55";      // kreska od etykiety do punktu
    lab.appendChild(kr); lab.appendChild(el); etykiety.push({ el, kr, pos, w: el.offsetWidth, h: el.offsetHeight });
  }
  function rysujZnaczniki() {
    wyczysc(); if (!czesc || !grp) return;
    czesc.def.kody().forEach((it, i) => it.p.forEach((p, j) => {
      const sel = kod === i, w = grp.pt(p, it);
      const m = new THREE.Mesh(new THREE.SphereGeometry(sel ? 3.2 : 2.4, 18, 12), new THREE.MeshBasicMaterial({ color: sel ? OR : 0x6f6962, depthTest: false, transparent: true, opacity: sel ? 1 : 0.75 }));
      m.position.copy(w); m.renderOrder = sel ? 3 : 2; m.userData.kod = i; grp.g.add(m); znaczniki.push(m);
      if (!sel) return;
      if (it.typ !== "opor" && it.typ !== "gniazdo") { const r = new THREE.Mesh(new THREE.RingGeometry(5, 7, 32), new THREE.MeshBasicMaterial({ color: OR, side: THREE.DoubleSide, depthTest: false, transparent: true }));
      r.position.copy(w); r.rotation.x = -Math.PI / 2; r.renderOrder = 4; grp.g.add(r); znaczniki.push(r); }
      const tx = it.l ? it.l[j] : j ? "" : it.k; if (tx) etykieta(tx, w);
      if (it.typ === "gniazdo") { const pm = mPin(1); pm.position.copy(w); pm.position.y -= 0.4; grp.g.add(pm); znaczniki.push(pm); }
      if (it.typ === "bolec" && (j === 0 || /^U[13],/.test(it.k))) {
        const pm = mPin(); pm.position.copy(w); pm.position.y -= 0.4;
        grp.g.add(pm); znaczniki.push(pm);
      }
    }));
  }

  function pokazCzesc(def, el) {
    kontener = el; scena(); czesc = { def }; kod = null;
    if (canvas.parentNode !== el) { el.innerHTML = ""; el.appendChild(canvas); el.appendChild(lab); }
    rozmiar();
    const dalej = () => {
      if (czesc.def !== def) return;
      if (grp) S.remove(grp.g);
      wyczysc(); grp = buduj(def.id); S.add(grp.g);
      const bb = widoczne(grp.g), c = bb.getCenter(V3(0, 0, 0)), sz = bb.getSize(V3(0, 0, 0));
      grp.g.position.sub(c); grp.g.updateMatrixWorld(true);
      const pol = Math.min(Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), cam.fov * Math.PI / 360);
      const d = 1.08 * Math.max(sz.length() / 2, 45) / Math.sin(pol), kier = V3(-0.12, 0.72, 0.68).normalize();
      ctl.target.set(0, 0, 0); cam.position.copy(kier.multiplyScalar(d)); ctl.minDistance = d * 0.3; ctl.maxDistance = d * 1.6; ctl.enableDamping = false; ctl.update(); ctl.enableDamping = true;   // bez rozpędu z poprzedniego obrotu
      rysujZnaczniki(); opis(); petla();
    };
    dalej();
  }

  function widoczne(o) {        // ramka tylko z widocznych brył (bez części ukrytych)
    const bb = new THREE.Box3(); o.updateMatrixWorld(true);
    o.traverse(x => { let v = true; for (let y = x; y; y = y.parent) if (!y.visible) { v = false; break; }
      if (v && x.isMesh && x.geometry) { x.geometry.computeBoundingBox(); bb.union(x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld)); } });
    return bb;
  }
  function klik(e) {
    const b = canvas.getBoundingClientRect(), mx = ((e.clientX - b.left) / b.width) * 2 - 1, my = -((e.clientY - b.top) / b.height) * 2 + 1;
    let best = null, bd = 24;     // najbliższy znacznik w promieniu 24 px
    znaczniki.forEach(z => { if (z.userData.kod == null) return; const p = z.getWorldPosition(V3(0, 0, 0)).project(cam);
      const d = Math.hypot((p.x - mx) * b.width / 2, (p.y - my) * b.height / 2); if (d < bd) { bd = d; best = z.userData.kod; } });
    if (best != null) wybierzKod(best);
  }
  function wybierzKod(i) {
    kod = kod === i ? null : i; rysujZnaczniki(); opis();
    document.querySelectorAll("#op-kody button").forEach((b, j) => b.classList.toggle("wyb", j === kod));
  }
  function opis() {
    const o = document.getElementById("op-opis"); if (!o || !czesc) return;
    const def = czesc.def, it = kod != null ? def.kody()[kod] : null;
    o.innerHTML = it
      ? `<h2>${it.k}</h2><p><b>Przeznaczenie:</b> ${it.d}</p>${it.x ? `<p>${it.x}</p>` : ""}${it.w ? `<p><b>${it.wn}:</b> ${it.w}</p>` : ""}${it.j ? `<p><b>${it.jn}:</b> ${it.j}</p>` : ""}`
      : `<h2>${def.t}</h2><p>${def.o}</p><p class="op-pod">${def.kody().length ? "Opis otworu wyświetla się po kliknięciu punktu na modelu albo przycisku na liście. " : ""}Model obraca się przesunięciem palca.</p>`;
  }
  function petla() {
    if (biegnie) return; biegnie = true;
    const krok = () => {
      if (!kontener || !document.body.contains(canvas)) { biegnie = false; return; }
      if (canvas.clientWidth && R.domElement.width !== Math.round(canvas.clientWidth * R.getPixelRatio())) rozmiar();
      ctl.update(); R.render(S, cam);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const ust = [];      // etykiety nie zakrywają się: następna staje wyżej, kreska prowadzi do punktu
      etykiety.map(e => { const p = grp.g.localToWorld(e.pos.clone()).project(cam); return { e, x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, ok: p.z < 1 }; }).sort((a, b) => a.x - b.x).forEach(({ e, x, y, ok }) => {
        e.el.style.display = e.kr.style.display = ok ? "" : "none"; if (!ok) return;
        const l = Math.max(2, Math.min(w - e.w - 2, x - e.w / 2)); let t = y - e.h - 9, z;
        while ((z = ust.find(u => l < u.l + u.w + 2 && l + e.w + 2 > u.l && t < u.t + u.h + 2 && t + e.h + 2 > u.t))) t = z.t - e.h - 2.5;
        ust.push({ l, t, w: e.w, h: e.h }); e.el.style.left = l + "px"; e.el.style.top = t + "px";
        e.kr.style.left = x + "px"; e.kr.style.top = (t + e.h) + "px"; e.kr.style.height = Math.max(0, y - t - e.h) + "px";
      });
      requestAnimationFrame(krok);
    };
    requestAnimationFrame(krok);
  }

  // ---------- ekran ----------
  function html() {
    return `<div class="op-czesci" id="op-czesci">${CZESCI.map((c, i) => `<button type="button" data-i="${i}"><b>${c.t}</b><small>${c.s}</small></button>`).join("")}</div>`
      + `<div class="op-3d" id="op-3d"></div><div class="op-kody" id="op-kody"></div><div class="karta op-opis" id="op-opis"></div>` + wykaz();
  }
  function ustawCzesc(i) {
    const def = CZESCI[i];
    document.querySelectorAll("#op-czesci button").forEach((b, j) => b.classList.toggle("wyb", j === i));
    document.getElementById("op-kody").innerHTML = def.kody().map((k, j) => `<button type="button" data-j="${j}">${k.k}</button>`).join("");
    document.querySelectorAll("#op-kody button").forEach(b => { b.onclick = () => wybierzKod(+b.dataset.j); });
    pokazCzesc(def, document.getElementById("op-3d"));
    try { sessionStorage.setItem("przymiar-opis", i); } catch (e) { /* bez pamięci */ }
  }
  const P = {
    opis() {
      A().pytanie({ naglowek: "Opis przyrządu", tytul: "Opis przyrządu", opis: html(), guziki: [], dalej: () => {} });
      document.querySelectorAll("#op-czesci button").forEach(b => { b.onclick = () => ustawCzesc(+b.dataset.i); });
      let i = 0; try { i = +(sessionStorage.getItem("przymiar-opis") || 0) || 0; } catch (e) { /* */ }
      ustawCzesc(Math.min(i, CZESCI.length - 1));
    },
  };
  P.legenda = P.opis;     // stare odświeżenie strony (kreator „legenda”)
  const b = document.getElementById("s-opis");
  if (b) b.onclick = () => A().idzDo(P.opis);
  if (A() && A().kreator) A().kreator("legenda", { P, odp: () => ({}), ustaw: () => {} });
  // bezpośredni link: ?opis (&czesc=lewa|prawa|przymiar|plaskownik|uchwyt|nakladka|bolec|bezlba) – Wstecz wraca do „Pełny przyrząd”
  if (/[?&]opis(?:[=&]|$)/.test(location.search) && A()) {
    const NZ = { lewa: "L", prawa: "P", przymiar: "przymiar", plaskownik: "plk", uchwyt: "uchwyt", nakladka: "nak", bolec: "bolec", bezlba: "bolecBez", uzupelniajacy: "nak", prowadzacy: "uchwyt" };
    const c = /[?&]czesc=(\w+)/.exec(location.search), i = c ? CZESCI.findIndex(x => x.id === NZ[c[1].toLowerCase()]) : -1;
    try { sessionStorage.setItem("przymiar-opis", Math.max(i, 0)); } catch (e) { /* bez pamięci */ }
    A().resetHistorii(); A().idzDo(P.opis);
  }
  window.OPIS_PRZYRZADU = { P, CZESCI, WYKAZ, WYKAZ_STALE };
})();
