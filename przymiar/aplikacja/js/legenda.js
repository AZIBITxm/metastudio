// Opis przyrządu (14.12 rano, L1–L4 – Pan Adam): otwiera się w „Pełny przyrząd”, nie na stronie startowej.
// Każda część w 3D z modelu przymiaru aktualnego v21 (js/modele.js – window.PRZYMIAR_V21, te same dane co karty produkcyjne).
// Model można obracać; klik w otwór pokazuje opis: przeznaczenie, co się wkłada, jak wygląda. Położenia otworów są brane z modelu, nie wpisane tutaj.
(function () {
  "use strict";
  const A = () => window.APLIKACJA, V = () => window.PRZYMIAR_V21;
  const OR = 0xe8761b;

  // ---------- opisy pinów i otworów (v58: teksty zatwierdzone przez Pana Adama, plik „Opisy przyrządu – do aplikacji – uzupełnione”) ----------
  // p: kody otworów (listwa) albo punkty [x, y] w układzie części; typ: bolec – model wkładany w otwór po kliknięciu; otwor | okno | sruba | opor – bez modelu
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
        d: "Otwory UB służą do osadzenia bolców, które opierają listwę o krawędź płyty. Po dosunięciu bolców krawędź płyty znajduje się 44 mm od krawędzi listwy z podziałką.",
        wn: "W otwory wkłada się", w: "Bolce ustalające Ø5.", jn: JW, j: JB },
      { k: "U1, U2", typ: "bolec", p: [o("U1"), o("U2")], l: ["U1", "U2"],
        d: "Otwory U1 i U2 służą do ustawienia listwy przy montażu drugiego frontu szafki narożnikowej na zawiasie uzupełniającym Blum 79T8500. Bolce opierają się o boczną krawędź frontu.",
        wn: "W otwory wkłada się", w: "Dwa bolce Ø5, po jednym w każdy otwór.", jn: JW, j: JB },
      { k: "U3, U4", typ: "bolec", p: [o("U3"), o("U4")], l: ["U3", "U4"],
        d: "Otwory U3 i U4 służą do ustawienia listwy przy zawiasie mini z puszką Ø26. Bolce opierają się o boczną krawędź frontu.",
        wn: "W otwory wkłada się", w: "Dwa bolce Ø5, po jednym w każdy otwór.", jn: JW, j: JB },
      { k: "U5", typ: "bolec", p: [o("U5")],
        d: "Otwór U5 służy do ustawienia listwy przy montażu podnośnika AVENTOS. Bolec opiera się o górną krawędź frontu. Po ustawieniu listwy punktuje się otwory O5 i O6 albo O3 i O4.",
        wn: WB, w: "Jeden bolec Ø5.", jn: JW, j: JB },
      { k: "U6, U7, U8", typ: "bolec", p: [o("U6"), o("U7"), o("U8")], l: ["U6 = 100", "U7 = 142", "U8 = 200"],
        d: "Otwory U6, U7 i U8 służą do osadzenia bolca podczas punktowania zawiasów na froncie. Bolec opiera się o górną albo dolną krawędź frontu. Otwór dobiera się według odległości od tej krawędzi do osi puszki zawiasu: U6 dla 100 mm, U7 dla 142 mm, U8 dla 200 mm.",
        wn: WB, w: "Jeden bolec Ø5, do wybranego otworu U6, U7 albo U8.", jn: JW, j: JB },
      { k: "O1, O7, O8", typ: "otwor", p: [o("O1"), o("O7"), o("O8")], l: ["O1 puszka", "O7", "O8"],
        d: "Otwór O1 służy do punktowania środka otworu pod puszkę zawiasu Ø35, a otwory O7 i O8 – położeń dwóch otworów pod wkręty mocujące. Otwory pod wkręty mają rozstaw 45 mm.", x: PRZELOT },
      { k: "O2, O9, O10", typ: "otwor", p: [o("O2"), o("O9"), o("O10")], l: ["O2 puszka", "O9", "O10"],
        d: "Otwór O2 służy do punktowania środka otworu pod puszkę zawiasu mini Ø26, a otwory O9 i O10 – położeń dwóch otworów pod wkręty mocujące.", x: PRZELOT },
      { k: "O3, O4", typ: "otwor", p: [o("O3"), o("O4")], l: ["O3", "O4"],
        d: "Otwory O3 i O4 służą do zaznaczania na froncie punktów mocowania podnośnika AVENTOS HK-XS.", x: PRZELOT },
      { k: "O5, O6", typ: "otwor", p: [o("O5"), o("O6")], l: ["O5", "O6"],
        d: "Otwory O5 i O6 służą do zaznaczania na froncie punktów mocowania podnośników AVENTOS HK-S i HK top.", x: PRZELOT },
      { k: "Romby", typ: "okno", p: romby,
        d: "Przez romby widać kreskę narysowaną ołówkiem na płycie. Wierzchołek rombu leży w osi otworu, przy którym znajduje się romb.", jn: "Jak wyglądają", j: "Pięć otworów w kształcie rombu, przelotowych." },
      { k: "Łączenie listew", typ: "sruba", p: [o("M4"), o("M4B")],
        d: `Dwie śruby na zakładce łączą listwę ${P ? "prawą z lewą" : "lewą z prawą"}. Po skręceniu przyrząd ma długość 686 mm.`, wn: "Wyposażenie", w: "Dwie śruby M4 × 8 z łbem stożkowym." },
      { k: "Podziałka", typ: "opor", p: [[dl * 0.25, -3], [dl * 0.75, -3]], l: ["", ""],
        d: "Podziałka co 1 mm biegnie wzdłuż krawędzi listwy. Pokazuje położenie płaskownika od końca listwy lewej. Odczytuje się ją przez romb w płaskowniku." },
    ];
  }
  const PLK = () => [
    { k: "Romb", typ: "okno", p: [[60, 0]],
      d: "Przez romb widać podziałkę listwy. Wierzchołki rombu wskazują położenie osi płaskownika.", jn: JW, j: "Otwór w kształcie wydłużonego rombu, 12 × 8 mm." },
    { k: "Szczeliny", typ: "okno", p: [[110, 0], [265, 0]], l: ["", ""],
      d: "Przez szczeliny przechodzi punktak, gdy punktuje się środkowy rząd otworów nakładki. Między szczelinami jest łącznik szerokości 4 mm, w odległości od 191 do 195 mm od tylnego końca płaskownika." },
    { k: "Dolna podziałka", typ: "opor", p: [[66, -9]], l: ["0"],
      d: "Podziałka do pracy z listwą. Zero leży w linii krawędzi boku. Początek nakładki wskazuje jej nastawę." },
    { k: "Górna podziałka", typ: "opor", p: [[54, 9]], l: ["0"],
      d: "Podziałka do pracy bez listwy. Zero leży w linii czoła uchwytu, które opiera się o krawędź boku." },
    { k: "Mocowanie w uchwycie", typ: "sruba", p: [[17, 0], [37, 0]], l: ["", ""],
      d: "Dwie śruby mocują płaskownik w uchwycie na stałe." },
  ];
  const UCH = () => [
    { k: "Pokrętło", typ: "opor", p: [[-12, 0]], z: -6.5, d: "Pokrętło z tyłu dociska uchwyt do listwy. Po poluzowaniu uchwyt przesuwa się wzdłuż listwy.", wn: "Wyposażenie", w: "Śruba M5 z pomarańczowym pokrętłem." },
    { k: "Blaszka z wypustkiem", typ: "opor", p: [[37.5, -26], [37.5, 26]], z: -8, l: ["", ""], d: "Wypustek blaszki wchodzi w rowek od spodu listwy i prowadzi uchwyt prostopadle do niej.", jn: JW, j: "Aluminiowa część pod uchwytem, przykręcona dwiema śrubami." },
    { k: "Czoło uchwytu", typ: "opor", p: [[54, -18], [54, 18]], z: -11, l: ["", ""], d: "Czoło opiera się o krawędź boku, gdy pracuje się bez listwy." },
  ];
  const NAK = () => {
    const n = V(), rz = r => n.NR.map(h => [h, r]);
    return [
      { k: "Rząd środkowy 0", typ: "otwor", p: rz(0), l: n.NR.map(String),
        d: "Jedenaście otworów w osi płaskownika. Numer otworu to odległość od początku nakładki w milimetrach: 5, 16, 37, 69, 101, 133, 165, 197, 229, 250 i 261. Przy nastawie 0 jest to odległość od krawędzi boku.", x: PRZELOT },
      { k: "Rząd +16", typ: "otwor", p: rz(16), l: n.NR.map(String), d: "Jedenaście otworów w odległości 16 mm od osi płaskownika, w tych samych odległościach od początku nakładki co w rzędzie środkowym.", x: PRZELOT },
      { k: "Rząd −16", typ: "otwor", p: rz(-16), l: n.NR.map(String), d: "Jedenaście otworów w odległości 16 mm od osi płaskownika, po drugiej stronie niż rząd +16. Oba rzędy dzieli 32 mm.", x: PRZELOT },
      { k: "Prowadnik krzyżowy", typ: "otwor", p: [[37, 16], [37, -16], [229, 16], [229, -16]], l: ["37", "37", "229", "229"],
        d: "Cztery otwory zaznaczone kolorem miętowym służą do punktowania prowadnika krzyżowego. Punktuje się dwa otwory przy tym samym numerze, w rozstawie 32 mm.", x: PRZELOT },
      { k: "Dociski", typ: "sruba", p: n.DANE.nakl.dociski.map(d => [d[0], d[1] - 26]), l: ["", "", "", ""],
        d: "Cztery dociski unieruchamiają nakładkę na płaskowniku. Po poluzowaniu nakładka przesuwa się wzdłuż płaskownika.", wn: "Wyposażenie", w: "Cztery śruby M4 z pomarańczowymi pokrętłami." },
    ];
  };
  const zPrz = (f, prz) => f().map(x => Object.assign({}, x, { cz: prz }));
  const CZESCI = [
    { id: "L", t: "Listwa lewa 1L", s: "360 × 55 × 10 mm, aluminium", o: "Listwa lewa jest płaska i wykonana z aluminium. Ma podziałkę wzdłuż jednej krawędzi, otwory do punktowania i otwory na bolce. Od spodu biegnie rowek, który prowadzi uchwyt płaskownika. Po skręceniu z listwą prawą przyrząd ma długość 686 mm.", kody: () => LISTWA(false) },
    { id: "P", t: "Listwa prawa 1P", s: "361 × 55 × 10 mm, aluminium", o: "Listwa prawa jest płaska i wykonana z aluminium. Ma te same otwory co listwa lewa, w odbiciu lustrzanym, oraz zakładkę do skręcenia obu listew.", kody: () => LISTWA(true) },
    { id: "przymiar", t: "Płaskownik z nakładką", s: "uchwyt, płaskownik T i nakładka", o: "Płaskownik jest przykręcony do uchwytu na stałe. Uchwyt przesuwa się po listwie, a nakładka po płaskowniku.",
      kody: () => zPrz(UCH, "U").slice(0, 1).concat(zPrz(PLK, "T").slice(0, 1), zPrz(NAK, "N")) },
    { id: "plk", t: "Płaskownik T", s: "341 × 24 × 6 mm, aluminium", o: "Płaskownik ma przekrój w kształcie litery T, dwie podziałki, romb do odczytu i dwie szczeliny dla punktaka.", kody: PLK },
    { id: "uchwyt", t: "Uchwyt płaskownika", s: "60 × 52 × 28 mm, czarny POM", o: "Uchwyt trzyma płaskownik prostopadle do listwy. Od spodu ma aluminiową blaszkę z wypustkiem, a z tyłu jedno pokrętło.", kody: UCH },
    { id: "nak", t: "Nakładka czarna", s: "266 × 52 × 15 mm, czarny POM", o: "Nakładka przesuwa się po płaskowniku. Ma trzy rzędy po jedenaście otworów do punktowania i cztery dociski.", kody: NAK },
    { id: "bolec", t: "Bolec ustalający", s: "Ø5, łeb Ø20, czarny POM", o: "W komplecie są trzy bolce. Wkłada się je w otwory UB i U listwy. Łeb opiera się o wierzch listwy, a czop wystaje 8 mm od spodu i opiera się o krawędź płyty.", kody: () => [] },
  ];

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
    if (id === "L" || id === "P") { W.add(v.listwa(id)); return { g: G, pt: na(0) }; }
    if (id === "bolec") { W.add(v.bolec()); return { g: G, pt: na(8) }; }
    const cz = { plk: "T", uchwyt: "U", nak: "N" }[id], H = { T: 6, U: 18, N: 18 };
    if (cz) { W.add(v.czesc(cz)); return { g: G, pt: (p, it) => na(it.z != null ? it.z : H[cz])(p) }; }
    const n = v.czesc("N"); n.position.x = 66; W.add(v.czesc("T")); W.add(v.czesc("U")); W.add(n);      // zestaw: nakładka na nastawie 0
    return { g: G, pt: (p, it) => na(it.z != null ? it.z : H[it.cz])([p[0] + (it.cz === "N" ? 66 : 0), p[1]]) };
  }
  function mPin() { const g = V().bolec(), w = new THREE.Group(); g.rotation.x = -Math.PI / 2; w.add(g); return w; }

  function wyczysc() { znaczniki.forEach(z => z.parent && z.parent.remove(z)); znaczniki = []; etykiety.forEach(e => e.el.remove()); etykiety = []; }
  function etykieta(t, pos) {
    const el = document.createElement("div"); el.textContent = t;
    el.style.cssText = "position:absolute;transform:translate(-50%,-135%);white-space:nowrap;font:700 13px system-ui,Segoe UI,Arial;padding:2px 7px;border-radius:8px;background:#e8761b;color:#fff";
    lab.appendChild(el); etykiety.push({ el, pos });
  }
  function rysujZnaczniki() {
    wyczysc(); if (!czesc || !grp) return;
    czesc.def.kody().forEach((it, i) => it.p.forEach((p, j) => {
      const sel = kod === i, w = grp.pt(p, it);
      const m = new THREE.Mesh(new THREE.SphereGeometry(sel ? 3.2 : 2.4, 18, 12), new THREE.MeshBasicMaterial({ color: sel ? OR : 0x6f6962, depthTest: false, transparent: true, opacity: sel ? 1 : 0.75 }));
      m.position.copy(w); m.renderOrder = sel ? 3 : 2; m.userData.kod = i; grp.g.add(m); znaczniki.push(m);
      if (!sel) return;
      if (it.typ !== "opor") { const r = new THREE.Mesh(new THREE.RingGeometry(5, 7, 32), new THREE.MeshBasicMaterial({ color: OR, side: THREE.DoubleSide, depthTest: false, transparent: true }));
      r.position.copy(w); r.rotation.x = -Math.PI / 2; r.renderOrder = 4; grp.g.add(r); znaczniki.push(r); }
      const tx = it.l ? it.l[j] : it.k; if (tx) etykieta(tx, w);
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
      etykiety.forEach(({ el, pos }) => { const p = grp.g.localToWorld(pos.clone()).project(cam); el.style.left = ((p.x + 1) / 2 * w) + "px"; el.style.top = ((1 - p.y) / 2 * h) + "px"; el.style.display = p.z < 1 ? "" : "none"; });
      requestAnimationFrame(krok);
    };
    requestAnimationFrame(krok);
  }

  // ---------- ekran ----------
  function html() {
    return `<div class="op-czesci" id="op-czesci">${CZESCI.map((c, i) => `<button type="button" data-i="${i}"><b>${c.t}</b><small>${c.s}</small></button>`).join("")}</div>`
      + `<div class="op-3d" id="op-3d"></div><div class="op-kody" id="op-kody"></div><div class="karta op-opis" id="op-opis"></div>`;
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
  // bezpośredni link: ?opis (&czesc=lewa|prawa|przymiar|plaskownik|uchwyt|nakladka|bolec) – Wstecz wraca do „Pełny przyrząd”
  if (/[?&]opis(?:[=&]|$)/.test(location.search) && A()) {
    const NZ = { lewa: "L", prawa: "P", przymiar: "przymiar", plaskownik: "plk", uchwyt: "uchwyt", nakladka: "nak", bolec: "bolec", uzupelniajacy: "nak", prowadzacy: "uchwyt" };
    const c = /[?&]czesc=(\w+)/.exec(location.search), i = c ? CZESCI.findIndex(x => x.id === NZ[c[1].toLowerCase()]) : -1;
    try { sessionStorage.setItem("przymiar-opis", Math.max(i, 0)); } catch (e) { /* bez pamięci */ }
    A().resetHistorii(); A().idzDo(P.opis);
  }
  window.OPIS_PRZYRZADU = { P, CZESCI };
})();
