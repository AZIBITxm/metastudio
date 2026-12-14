// Opis przyrządu (14.12 rano, L1–L4 – Pan Adam): otwiera się w „Pełny przyrząd”, nie na stronie startowej.
// Każda część w 3D – listwy kątowe L / P i przymiar (płaskownik + element uzupełniający) z modeli aplikacji (js/modele.js,
// wygenerowane z tych samych plików CAD co STL). 14.12 po południu (P2): element prowadzący – blok z tworzywa pod płaskownikiem
// (płaskownik przykręcany do niego, gdy nie używa się listwy kątowej), model budowany z wymiarów; wkładka prowadnika 18 usunięta.
// Model można obracać; klik w pin / otwór pokazuje opis: przeznaczenie, co się wkłada (wyposażenie), jak wygląda.
(function () {
  "use strict";
  const A = () => window.APLIKACJA, D = () => window.PRZYMIAR_D;
  const OR = 0xe8761b;

  // ---------- opisy pinów i otworów (14.12, Pan Adam: krótko, bez opisywania tego, co widać na modelu 3D) ----------
  // p: punkty w układzie części [x, y] na wierzchu; r: 1 – w ścianie grubego ramienia listwy (oś 38 pod górną krawędzią)
  // typ: trzpien | bolec | pin | sruba | mufa – model wkładany w otwór po kliknięciu; otwor | okno | opor – bez modelu
  // d – „Przeznaczenie” (1 zdanie); w – „W otwory wkłada się” (albo „Wyposażenie”, gdy wy: 1), tylko gdy coś się wkłada;
  // „Jak wygląda” – tylko przy elementach wkładanych (JAK)
  const JAK = {
    trzpien: "Trzpień Ø5 z główką; trzpień wystaje od spodu i tworzy bazę oporową.",
    bolec: "Trzpień Ø5 z cienkim kołnierzem; trzpień wystaje od spodu i opiera się o krawędź płyty.",
    pin: "Pin Ø5 bez kołnierza, osadzony na wcisk.",
    sruba: "Śruba M4 dokręcana ręcznie, bez narzędzi.",
  };
  function LISTWA(P) {
    // P = true – listwa prawa (położenie otworów z modelu listwy P)
    const k = P
      ? { U1: [103.5, 7.5], U2: [148.5, 7.5], U3: [113.5, 9.5], U4: [138.5, 9.5], O1: [126, 22.5], W1: [[103.5, 32], [148.5, 32]], O2: [126, 29.5], W3: [[107, 37], [145, 37]],
          U5: [194.5, 20], U6: [228.5, 20], U7: [270.5, 20], U8: [328.5, 20], O3: [292.5, 31.5], O4: [324.5, 31.5], O5: [307, 28.5], O6: [339, 28.5], KE: [359, 5], KE2: [318.5, 5], J: [[10, -4], [30, -4]] }
      : { U1: [262.5, 7.5], U2: [217.5, 7.5], U3: [252.5, 9.5], U4: [227.5, 9.5], O1: [240, 22.5], W1: [[217.5, 32], [262.5, 32]], O2: [240, 29.5], W3: [[221, 37], [259, 37]],
          U5: [171.5, 20], U6: [137.5, 20], U7: [95.5, 20], U8: [37.5, 20], O3: [73.5, 31.5], O4: [41.5, 31.5], O5: [59, 28.5], O6: [27, 28.5], KE: [7, 5], KE2: [47.5, 5], J: [[330, -4], [350, -4]] };
    const piny = P ? [{ k: "U10", x: 26, h: 346 }, { k: "U11", x: 312, h: 632 }] : [{ k: "U9", x: 60, h: 60 }];
    const kE = P ? ["U14", "U15"] : ["U12", "U13"];
    return [
      { k: "U1, U2", typ: "trzpien", p: [k.U1, k.U2], l: ["U1", "U2"],
        d: "Otwory ustalające listwę przy zawiasie uzupełniającym (szafka narożnikowa, etap 2), z odsunięciem frontu o 10 mm.",
        w: "2 trzpienie Ø5 z główką; trzpienie opierają się o boczną krawędź frontu." },
      { k: "U3, U4", typ: "trzpien", p: [k.U3, k.U4], l: ["U3", "U4"],
        d: "Otwory ustalające listwę przy zawiasie mini Ø26, z odsunięciem frontu o 12 mm.",
        w: "2 trzpienie Ø5 z główką; trzpienie opierają się o boczną krawędź frontu." },
      { k: "U5", typ: "trzpien", p: [k.U5],
        d: "Otwór ustalający listwę przy podnośniku AVENTOS.",
        w: "1 trzpień Ø5 z główką; trzpień opiera się o górną krawędź frontu." },
      { k: "U6, U7, U8", typ: "bolec", p: [k.U6, k.U7, k.U8], l: ["U6 = 100", "U7 = 142", "U8 = 200"],
        d: "Otwory bolca przy punktowaniu zawiasów: U6 dla zawiasu 100 mm, U7 dla 142 mm, U8 dla 200 mm od krawędzi frontu.",
        w: "Bolec oporowy; bolec opiera się o górną albo dolną krawędź frontu." },
      { k: kE.join(", "), typ: "bolec", p: [k.KE, k.KE2], l: kE,
        d: `Otwory bolca przy punktowaniu prowadnika zawiasu na boku szafki; otworu ${kE[1]} używa się, gdy przy krawędzi boku jest przeszkoda.`,
        w: "Bolec oporowy, od wewnętrznej strony kąta; bolec opiera się o górną albo dolną krawędź boku." },
      { k: piny.map(x => x.k).join(", "), typ: "pin", r: 1, p: piny.map(x => [x.x, 38]), l: piny.map(x => `${x.k} = ${x.h}`),
        d: `${piny.length > 1 ? "Otwory" : "Otwór"} pinu płaskownika przy szufladach, na wysokości ${piny.map(x => x.h).join(" albo ")} mm od dołu szafki.`,
        w: "Pin ustalający U16 płaskownika." },
      { k: "O1", typ: "otwor", p: [k.O1].concat(k.W1), l: ["O1 puszka", "wkręt", "wkręt"], wl: 1,
        d: "Otwory do punktowania zawiasu Ø35: środek puszki i 2 wkręty w rozstawie 45 mm." },
      { k: "O2", typ: "otwor", p: [k.O2].concat(k.W3), l: ["O2 puszka", "wkręt", "wkręt"], wl: 1,
        d: "Otwory do punktowania zawiasu mini Ø26: środek puszki i 2 wkręty." },
      { k: "O3, O4", typ: "otwor", p: [k.O3, k.O4], l: ["O3", "O4"], wl: 1, d: "Otwory do punktowania mocowania podnośnika AVENTOS HK-XS na froncie." },
      { k: "O5, O6", typ: "otwor", p: [k.O5, k.O6], l: ["O5", "O6"], wl: 1, d: "Otwory do punktowania mocowania podnośników AVENTOS HK-S i HK top na froncie." },
      { k: "Otwory łączące", typ: "sruba", p: k.J, wl: 1,
        d: "Otwory do skręcenia listwy lewej z prawą; po skręceniu przyrząd ma 686 mm.", w: "2 śruby łączące." },
    ];
  }
  function PLK() {
    const S = D().SZ;
    return [
      { k: "O7 do O14", typ: "otwor", p: S.HOLES_LIN.map(x => [x, S.YC]), l: S.HOLES_LIN.map((x, i) => `O${7 + i}`), wl: 1,
        d: "Otwory do punktowania szuflad i prowadnic w rozstawie 32 mm, od 37 do 261 mm od przedniej krawędzi boku." },
      { k: "Otwór pomiarowy", typ: "okno", p: [[36, 17]], wl: 1,
        d: "Odczyt położenia płaskownika na podziałce listwy kątowej (na przykład 118,5)." },
      { k: "U16", typ: "pin", p: [S.PIN_BAZA], wl: 1, wy: 1,
        d: "Pin ustalający płaskownik w otworze U9, U10 albo U11 listwy, na wysokości 60, 346 albo 632 mm od dołu szafki." },
      { k: "U17, U18", typ: "trzpien", p: S.KOLKI, l: ["U17", "U18"],
        d: "Otwory ustalające pozycję przymiaru przy pracy bez listwy kątowej.",
        w: "2 trzpienie Ø5 z główką; przedmiot dosuwa się do trzpieni, co daje bazę wymiarową." },
      { k: "U19, U20", typ: "pin", p: S.ST_PINS, l: ["U19", "U20"],
        d: "Otwory ustalające płaskownik na stopce C albo na elemencie prowadzącym.",
        w: "Trzpienie Ø5 stopki C albo elementu prowadzącego." },
      { k: "Otwory mocujące", typ: "sruba", p: S.MNT, wl: 1,
        d: "Otwory do przykręcenia płaskownika do stopki C albo do elementu prowadzącego.",
        w: "Trzpień M4 z gałką gwiaździstą." },
      { k: "Szczeliny", typ: "sruba", p: [[116, S.YS[0]], [243, S.YS[1]]], wl: 1,
        d: "Prowadzenie śrub motylkowych przy ustawianiu elementu uzupełniającego na kresce.",
        w: "Śruby M4 z łbem motylkowym; łeb śruby znajduje się w kanale od spodu płaskownika." },
    ];
  }
  function PRZ() {
    const S = D().SZ, kody = ["O15", "O16", "O17", "O18", "O19", "O20", "O21", "O22", "O23", "O27", "O28"], wym = [5, 16, 37, 69, 101, 133, 165, 197, 229, 250, 261];
    return [
      { k: "O29, O30", typ: "otwor", p: [S.TAB_HOLES[0], S.TAB_HOLES[1]], l: ["O29", "O30"], wl: 1,
        d: "Otwory do punktowania prowadnika zawiasu: przy prowadniku krzyżowym oba naraz, przy prostym i GTV otwór O29 jako znacznik osi na 37 mm." },
      { k: "O31, O32", typ: "otwor", p: [S.TAB_HOLES[2], S.TAB_HOLES[3]], l: ["O31", "O32"], wl: 1,
        d: "Otwory o tej samej funkcji co O29 i O30, po obróceniu elementu o 180°." },
      { k: "O15 do O28", typ: "otwor", p: S.P_HOLES.map(x => [x, S.P_YH]), l: kody.map((c, i) => `${c} · ${wym[i]}`), wl: 1,
        d: "Otwory do punktowania z wymiarem od krawędzi, od 5 do 261 mm, bez przesuwania elementu." },
      { k: "Śruby motylkowe", typ: "sruba", p: [[13, S.P_YB], [161, S.P_YB]], wl: 1, wy: 1,
        d: "Mocowanie elementu uzupełniającego do płaskownika na wybranej kresce.",
        w: "2 śruby M4 z łbem motylkowym." },
    ];
  }
  // Element prowadzący (P2): blok z tworzywa 44 × 100 × 15 pod końcem płaskownika (x 0…44 jak stopka C), powierzchnia oporowa x = 44
  // w linii trzpieni U17 U18 (baza przedniej krawędzi boku); płaskownik przykręcany przez otwory mocujące (tuleje M4), ustalany trzpieniami w U19 U20
  const EP = { X: [0, 44], Y: [-33, 67], H: 15 };
  const PROW = () => [
    { k: "Otwory mocujące", typ: "mufa", p: D().SZ.MNT, wl: 1,
      d: "Otwory z tuleją gwintowaną M4 do przykręcenia płaskownika.",
      w: "Trzpień M4 z gałką gwiaździstą." },
    { k: "Trzpienie ustalające", typ: "pin", p: D().SZ.ST_PINS, wl: 1, wy: 1,
      d: "Ustalenie płaskownika na elemencie prowadzącym przez otwory U19 i U20." },
    { k: "Powierzchnia oporowa", typ: "opor", p: [[EP.X[1], EP.Y[0] + 10], [EP.X[1], 17], [EP.X[1], EP.Y[1] - 10]], wl: 1, wy: 1,
      d: "Baza wymiarowa: element dosuwa się nią do krawędzi płyty, na przykład do przedniej krawędzi boku." },
  ];

  const CZESCI = [
    { id: "L", t: "Listwa kątowa lewa", s: "długość 360 mm, aluminium", o: "Długość 360 mm, aluminium. Po skręceniu z listwą prawą przyrząd ma długość 686 mm.", kody: () => LISTWA(false) },
    { id: "P", t: "Listwa kątowa prawa", s: "długość 366 mm, aluminium", o: "Długość 366 mm, aluminium. W ściance grubego ramienia są otwory pinu U10 i U11 dla szuflad.", kody: () => LISTWA(true) },
    { id: "przymiar", t: "Przymiar", s: "płaskownik i element uzupełniający", o: "Płaskownik i element uzupełniający skręcone śrubami motylkowymi. Komplet zawiera 4 przymiary.",
      kody: () => PLK().filter(x => /Otwór pomiarowy|U16|U17/.test(x.k)).map(x => Object.assign({ plk: 1 }, x)).concat(PRZ()) },
    { id: "plk", t: "Płaskownik", s: "322 × 34 mm, aluminium 6 mm", o: "Wymiary 322 × 34 mm, aluminium o grubości 6 mm.", kody: PLK },
    { id: "prz", t: "Element uzupełniający", s: "276 × 40 mm, tworzywo", o: "Wymiary 276 × 40 mm, tworzywo; element przesuwa się po płaskowniku i ma grawerowaną podziałkę.", kody: PRZ },
    { id: "prow", t: "Element prowadzący", s: "44 × 100 × 15 mm, tworzywo POM", o: "Element do pracy przymiarem bez listwy kątowej. Wymiary 44 × 100 × 15 mm, tworzywo POM.", kody: PROW },
  ];

  // ---------- scena ----------
  let R, S, cam, ctl, canvas, lab, kontener, czesc = null, kod = null, grp = null, znaczniki = [], etykiety = [], biegnie = false;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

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
    const G = new THREE.Group();
    const naGore = o => { o.rotation.x = -Math.PI / 2; return o; };     // układ „z do góry” (płaskownik, element, STL) → „y do góry”
    const zg = v => V(v.x, v.z, -v.y);
    if (id === "L" || id === "P") {
      const mat = new THREE.MeshStandardMaterial({ color: 0xd4d8dd, metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide });
      G.add(makePiece(id === "L" ? D().L : D().P, R, mat, new THREE.LineBasicMaterial({ color: 0x30343a })));
      const ciemny = new THREE.MeshBasicMaterial({ color: 0x1b1d20, side: THREE.DoubleSide });
      [0.06, -4.06].forEach(y => { const o = new THREE.Mesh(new THREE.CircleGeometry(2.5, 28), ciemny); o.rotation.x = -Math.PI / 2; o.position.set(id === "L" ? 47.5 : 318.5, y, -5); G.add(o); });
      return { g: G, pt: (p, it) => it.r ? V(p[0], -p[1], 5) : V(p[0], 0.4, -p[1]) };
    }
    if (id === "prow") {           // blok 44 × 100 × 15 (z −15…0), otwory tulei M4 i trzpieni ustalających, ścianka oporowa x = 44
      const SZ = D().SZ, W = new THREE.Group(), sh = new THREE.Shape();
      sh.moveTo(EP.X[0], EP.Y[0]); sh.lineTo(EP.X[1], EP.Y[0]); sh.lineTo(EP.X[1], EP.Y[1]); sh.lineTo(EP.X[0], EP.Y[1]); sh.lineTo(EP.X[0], EP.Y[0]);
      SZ.MNT.concat(SZ.ST_PINS).forEach(([x, y]) => { const h = new THREE.Path(); h.absarc(x, y, 2.75, 0, Math.PI * 2, true); sh.holes.push(h); });
      const geo = new THREE.ExtrudeGeometry(sh, { depth: EP.H, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.6, bevelSegments: 2, curveSegments: 24 });
      geo.translate(0, 0, -EP.H);
      W.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6 })));
      const cyl = (r, z0, z1, x, y, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1 - z0, 24), m); c.rotation.x = Math.PI / 2; c.position.set(x, y, (z0 + z1) / 2); W.add(c); };
      const mos = new THREE.MeshStandardMaterial({ color: 0xb59a4a, metalness: 0.7, roughness: 0.35 }), st = new THREE.MeshStandardMaterial({ color: 0xb9bec5, metalness: 0.75, roughness: 0.3 });
      SZ.MNT.forEach(([x, y]) => cyl(2.75, -EP.H + 1, 0.3, x, y, mos));
      SZ.ST_PINS.forEach(([x, y]) => cyl(2.5, -EP.H + 2, SZ.PIN_UP, x, y, st));
      const pas = new THREE.Mesh(new THREE.PlaneGeometry(EP.Y[1] - EP.Y[0] - 4, EP.H - 3), new THREE.MeshBasicMaterial({ color: OR, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
      pas.rotation.y = Math.PI / 2; pas.rotation.x = Math.PI / 2; pas.position.set(EP.X[1] + 0.7, (EP.Y[0] + EP.Y[1]) / 2, -EP.H / 2); W.add(pas);
      naGore(W); G.add(W);
      return { g: G, pt: (p, it) => it.typ === "opor" ? V(p[0] + 0.8, -EP.H / 2, -p[1]) : V(p[0], 0.4, -p[1]) };
    }
    const SZ = D().SZ, DR = makeDrawerRuler(SZ, R), W = DR.W; naGore(W); G.add(W);
    const LST = W.children[0], PR = W.children[1];
    const przPt = p => { PR.updateMatrix(); return zg(V(p[0], p[1], SZ.PH + 0.4).applyMatrix4(PR.matrix)); };
    if (id === "plk") { DR.place("A", 0, false); return { g: G, pt: p => V(p[0], SZ.T + 0.4, -p[1]) }; }
    if (id === "prz") { LST.visible = false; DR.place("A", 0, true); W.children.slice(2).forEach(o => { o.visible = false; }); return { g: G, pt: przPt }; }
    DR.place("A", 30, true);   // przymiar: element na kresce 30, skręcony z płaskownikiem
    return { g: G, pt: (p, it) => it.plk ? V(p[0], SZ.T + 0.4, -p[1]) : przPt(p) };
  }

  function mPin(typ) {
    const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0xb9bec5, metalness: 0.75, roughness: 0.3 });
    const cyl = (r, h, y, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), m || st); c.position.y = y; g.add(c); };
    if (typ === "bolec") { cyl(2.5, 16, -2); cyl(4, 1.4, 6.7); }
    else if (typ === "trzpien") { cyl(2.5, 18, -3); cyl(4.5, 4, 8); }      // trzpień Ø5 z grubszą główką
    else if (typ === "mufa") { cyl(2, 18, -2); const n = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.45 }); cyl(6, 7, 10.5, n);
      for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5, c = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 7, 20), n); c.position.set(8 * Math.cos(a), 10.5, 8 * Math.sin(a)); g.add(c); } }
    else if (typ === "pin") cyl(2.5, 12, 0);
    else if (typ === "sruba") { cyl(2, 16, 0); const n = new THREE.MeshStandardMaterial({ color: 0xf1eee2, roughness: 0.6 }); cyl(4, 5, 10, n);
      [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.BoxGeometry(7, 5, 1.6), n); w.position.set(s * 6, 11, 0); g.add(w); }); }
    return g;
  }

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
      const r = new THREE.Mesh(new THREE.RingGeometry(5, 7, 32), new THREE.MeshBasicMaterial({ color: OR, side: THREE.DoubleSide, depthTest: false, transparent: true }));
      r.position.copy(w); if (!it.r) r.rotation.x = -Math.PI / 2; r.renderOrder = 4; grp.g.add(r); znaczniki.push(r);
      etykieta(it.l ? it.l[j] : it.k, w);
      if (j === 0 && /trzpien|bolec|pin|sruba|mufa/.test(it.typ) && !(czesc.def.id === "prow" && it.typ === "pin")) {
        const pm = mPin(it.typ); pm.position.copy(w);
        if (it.r) { pm.rotation.x = Math.PI / 2; pm.position.z += 9; } else pm.position.y += 7;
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
      const bb = widoczne(grp.g), c = bb.getCenter(V(0, 0, 0)), sz = bb.getSize(V(0, 0, 0));
      grp.g.position.sub(c); grp.g.updateMatrixWorld(true);
      const pol = Math.min(Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), cam.fov * Math.PI / 360);
      const d = 1.08 * Math.max(sz.length() / 2, 45) / Math.sin(pol), kier = V(-0.12, 0.72, 0.68).normalize();
      ctl.target.set(0, 0, 0); cam.position.copy(kier.multiplyScalar(d)); ctl.minDistance = d * 0.3; ctl.maxDistance = d * 1.6; ctl.enableDamping = false; ctl.update(); ctl.enableDamping = true;   // bez rozpędu z poprzedniego obrotu
      rysujZnaczniki(); opis(); petla();
    };
    dalej();
  }

  function widoczne(o) {        // ramka tylko z widocznych brył (stopka w modelu płaskownika jest ukryta)
    const bb = new THREE.Box3(); o.updateMatrixWorld(true);
    o.traverse(x => { let v = true; for (let y = x; y; y = y.parent) if (!y.visible) { v = false; break; }
      if (v && x.isMesh && x.geometry) { x.geometry.computeBoundingBox(); bb.union(x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld)); } });
    return bb;
  }
  function klik(e) {
    const b = canvas.getBoundingClientRect(), mx = ((e.clientX - b.left) / b.width) * 2 - 1, my = -((e.clientY - b.top) / b.height) * 2 + 1;
    let best = null, bd = 24;     // najbliższy znacznik w promieniu 24 px
    znaczniki.forEach(z => { if (z.userData.kod == null) return; const p = z.getWorldPosition(V(0, 0, 0)).project(cam);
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
      ? `<h2>${it.k}</h2><p><b>Przeznaczenie:</b> ${it.d}</p>${it.w ? `<p><b>${it.wy ? "Wyposażenie" : "W otwory wkłada się"}:</b> ${it.w}</p>` : ""}${JAK[it.typ] ? `<p><b>Jak wygląda:</b> ${JAK[it.typ]}</p>` : ""}`
      : `<h2>${def.t}</h2><p>${def.o}</p><p class="op-pod">Opis pinu albo otworu wyświetla się po kliknięciu punktu na modelu albo przycisku na liście. Model obraca się przesunięciem palca.</p>`;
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
  // bezpośredni link: ?opis (&czesc=lewa|prawa|przymiar|plaskownik|uzupelniajacy|prowadzacy) – Wstecz wraca do „Pełny przyrząd”
  if (/[?&]opis(?:[=&]|$)/.test(location.search) && A()) {
    const NZ = { lewa: "L", prawa: "P", przymiar: "przymiar", plaskownik: "plk", uzupelniajacy: "prz", prowadzacy: "prow" };
    const c = /[?&]czesc=(\w+)/.exec(location.search), i = c ? CZESCI.findIndex(x => x.id === NZ[c[1].toLowerCase()]) : -1;
    try { sessionStorage.setItem("przymiar-opis", Math.max(i, 0)); } catch (e) { /* bez pamięci */ }
    A().resetHistorii(); A().idzDo(P.opis);
  }
  window.OPIS_PRZYRZADU = { P, CZESCI };
})();
