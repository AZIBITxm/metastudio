// Opis przyrządu (14.12 rano, L1–L4 – Pan Adam): otwiera się w „Pełny przyrząd”, nie na stronie startowej.
// Każda część w 3D – listwy kątowe L / P i przymiar (płaskownik + element uzupełniający) z modeli aplikacji (js/modele.js,
// wygenerowane z tych samych plików CAD co STL), element prowadzący z pliku STL „3D 18 WKLADKA PROWADNIKA” (dane/wkladka18.bin).
// Model można obracać; klik w część albo w pin / otwór pokazuje opis: do czego służy, co się wkłada, jak wygląda.
(function () {
  "use strict";
  const A = () => window.APLIKACJA, D = () => window.PRZYMIAR_D;
  const OR = 0xe8761b;

  // ---------- opisy pinów i otworów ----------
  // p: punkty w układzie części [x, y] na wierzchu; r: 1 – w ścianie grubego ramienia listwy (oś 38 pod górną krawędzią)
  // typ: kolek | bolec | pin | sruba – model wkładany w otwór po kliknięciu; otwor | okno – bez modelu
  const JAK = {
    kolek: "Kołek stalowy Ø5 z kołnierzem – wkładasz od góry, kołnierz opiera się o wierzch, trzpień wystaje pod spód.",
    bolec: "Bolec – stalowa podpórka półki Ø5 z kołnierzem. Wkładasz go od góry, kołnierz zostaje na wierzchu.",
    pin: "Pin Ø5 – krótki stalowy trzpień bez kołnierza, wchodzi w otwór na wcisk.",
    otwor: "Otwór Ø4 – nic się w niego nie wkłada, przez otwór punktujesz punktakiem.",
    sruba: "Śruba M4 z motylkiem albo z gałką – dokręcasz ręką, bez narzędzi.",
  };
  function LISTWA(P) {
    // P = true – listwa prawa (położenie otworów z modelu listwy P)
    const k = P
      ? { U1: [103.5, 7.5], U2: [148.5, 7.5], U3: [113.5, 9.5], U4: [138.5, 9.5], O1: [126, 22.5], W1: [[103.5, 32], [148.5, 32]], O2: [126, 29.5], W3: [[107, 37], [145, 37]],
          U5: [194.5, 20], U6: [228.5, 20], U7: [270.5, 20], U8: [328.5, 20], O3: [292.5, 31.5], O4: [324.5, 31.5], O5: [307, 28.5], O6: [339, 28.5], KE: [359, 5], KE2: [318.5, 5], J: [[10, -4], [30, -4]] }
      : { U1: [262.5, 7.5], U2: [217.5, 7.5], U3: [252.5, 9.5], U4: [227.5, 9.5], O1: [240, 22.5], W1: [[217.5, 32], [262.5, 32]], O2: [240, 29.5], W3: [[221, 37], [259, 37]],
          U5: [171.5, 20], U6: [137.5, 20], U7: [95.5, 20], U8: [37.5, 20], O3: [73.5, 31.5], O4: [41.5, 31.5], O5: [59, 28.5], O6: [27, 28.5], KE: [7, 5], KE2: [47.5, 5], J: [[330, -4], [350, -4]] };
    const piny = P ? [{ k: "U10", x: 26, h: 346 }, { k: "U11", x: 312, h: 632 }] : [{ k: "U9", x: 60, h: 60 }];
    return [
      { k: "U1, U2", typ: "kolek", p: [k.U1, k.U2], l: ["U1", "U2"], d: "Zawias uzupełniający (szafka narożna, etap 2) – kołki ustawiają listwę na froncie odsuniętym o 10 mm.",
        w: "Dwa kołki Ø5 – po jednym w U1 i U2." },
      { k: "U3, U4", typ: "kolek", p: [k.U3, k.U4], l: ["U3", "U4"], d: "Zawias mini Ø26 – kołki opierają listwę o krawędź frontu, front odsunięty o 12 mm.", w: "Dwa kołki Ø5 – w U3 i U4." },
      { k: "U5", typ: "kolek", p: [k.U5], d: "AVENTOS – kołek opiera się o górną krawędź frontu; potem punktujesz O5 i O6 albo O3 i O4.", w: "Jeden kołek Ø5." },
      { k: "U6 · U7 · U8", typ: "bolec", p: [k.U6, k.U7, k.U8], l: ["U6 = 100", "U7 = 142", "U8 = 200"],
        d: "Zawias – bolec opiera się o górną (albo dolną) krawędź frontu. Otwór wybierasz według odległości zawiasu od krawędzi: U6 = 100 mm, U7 = 142 mm, U8 = 200 mm.",
        w: "Bolec – w jeden z otworów U6, U7 albo U8. Przy zawiasach bolce wkładasz w obie listwy naraz: tyle na górę, tyle na dół." },
      { k: P ? "U14, U15" : "U12, U13", typ: "bolec", p: [k.KE, k.KE2], l: P ? ["U14", "U15"] : ["U12", "U13"],
        d: `Prowadnik zawiasu na boku szafki – bolec opiera się o górną krawędź boku (albo o spód, gdy przyrząd jest obrócony). Dwa otwory przy końcu ${P ? "P" : "L"} listwy: ${P ? "U14" : "U12"} – 7,5 mm od końca, ${P ? "U15" : "U13"} – 47,5 mm od końca (bolec dalej od krawędzi, gdy przy końcu coś przeszkadza).`,
        w: `Bolec – od wewnątrz kąta, przez cienkie ramię, w ${P ? "U14 albo U15" : "U12 albo U13"}.` },
      { k: piny.map(x => x.k).join(", "), typ: "pin", r: 1, p: piny.map(x => [x.x, 38]), l: piny.map(x => `${x.k} = ${x.h}`),
        d: `Szuflady – tu wchodzi pin płaskownika (U16). Płaskownik staje na wysokości ${piny.map(x => x.h).join(" / ")} mm od dołu szafki.`,
        w: "Pin Ø5 płaskownika (U16) – w otwór w ściance grubego ramienia, 38 mm pod górną krawędzią." },
      { k: "O1", typ: "otwor", p: [k.O1].concat(k.W1), l: ["O1 puszka", "wkręt", "wkręt"], d: "Zawias Ø35 – środek puszki i dwa otwory na wkręty (45 / 9,5).", w: "Nic – przez O1 punktujesz środek puszki i oba wkręty." },
      { k: "O2", typ: "otwor", p: [k.O2].concat(k.W3), l: ["O2 puszka", "wkręt", "wkręt"], d: "Zawias mini Ø26 – środek puszki i dwa otwory na wkręty.", w: "Nic – punktujesz przez O2." },
      { k: "O3, O4", typ: "otwor", p: [k.O3, k.O4], l: ["O3", "O4"], d: "AVENTOS HK-XS – punkty mocowania na froncie.", w: "Nic – punktujesz." },
      { k: "O5, O6", typ: "otwor", p: [k.O5, k.O6], l: ["O5", "O6"], d: "AVENTOS HK-S i HK top – punkty mocowania na froncie.", w: "Nic – punktujesz." },
      { k: "Łączenie L + P", typ: "sruba", p: k.J, d: "Dwa otwory w grubym ramieniu – tu skręcasz listwę lewą z prawą (razem 686 mm).", w: "Dwie śruby łączące." },
    ];
  }
  function PLK() {
    const S = D().SZ;
    return [
      { k: "O7 – O14", typ: "otwor", p: S.HOLES_LIN.map(x => [x, S.YC]), l: S.HOLES_LIN.map((x, i) => `O${7 + i}`),
        d: "Rząd otworów co 32 mm: 37 · 69 · 101 · 133 · 165 · 197 · 229 · 261 mm od przedniej krawędzi boku – szuflady i prowadnice.", w: "Nic – punktujesz przez otwór." },
      { k: "Romb", typ: "okno", p: [[36, 17]], d: "Okienko w kształcie rombu – czytasz w nim ustawienie na podziałce listwy kątowej (np. 118,5).", w: "Nic – przez romb widać podziałkę." },
      { k: "U16", typ: "pin", p: [S.PIN_BAZA], d: "Pin płaskownika – wchodzi w U9, U10 albo U11 w listwie kątowej (szuflady 60 / 346 / 632).", w: "Pin Ø5 – na stałe w płaskowniku." },
      { k: "U17, U18", typ: "kolek", p: S.KOLKI, l: ["U17", "U18"], d: "Kołki oparcia – przymiar bez listwy kątowej: kołki opierasz o przednią krawędź boku (środkowe prowadniki, słupek z kilkoma frontami).", w: "Dwa kołki Ø5 z kołnierzem." },
      { k: "U19, U20", typ: "pin", p: S.ST_PINS, l: ["U19", "U20"], d: "Otwory na kołki stopki – płaskownik na stopce (szuflady).", w: "Kołki stopki Ø5." },
      { k: "Mocowanie stopki", typ: "sruba", p: S.MNT, d: "Dwa otwory Ø4,5 z pogłębieniem – trzpień z gałką skręca płaskownik ze stopką.", w: "Trzpień M4 z gałką gwiaździstą." },
      { k: "Szczeliny", typ: "sruba", p: [[116, S.YS[0]], [243, S.YS[1]]], d: "Dwie podłużne szczeliny – w nich przesuwasz śruby motylkowe elementu uzupełniającego.", w: "Śruby M4 z motylkiem (łeb w kanale od spodu)." },
    ];
  }
  function PRZ() {
    const S = D().SZ, kody = ["O15", "O16", "O17", "O18", "O19", "O20", "O21", "O22", "O23", "O27", "O28"], wym = [5, 16, 37, 69, 101, 133, 165, 197, 229, 250, 261];
    return [
      { k: "O29, O30", typ: "otwor", p: [S.TAB_HOLES[0], S.TAB_HOLES[1]], l: ["O29", "O30"],
        d: "Prowadnik zawiasu – w zębie elementu. Prowadnik krzyżowy: O29 i O30 punktujesz naraz (32 mm). Prowadnik prosty i GTV: O29 to znacznik osi na 37 mm.", w: "Nic – punktujesz." },
      { k: "O31, O32", typ: "otwor", p: [S.TAB_HOLES[2], S.TAB_HOLES[3]], l: ["O31", "O32"], d: "Drugi ząb – to samo co O29 i O30, gdy element jest obrócony.", w: "Nic – punktujesz." },
      { k: "O15 – O28", typ: "otwor", p: S.P_HOLES.map(x => [x, S.P_YH]), l: kody.map((c, i) => `${c} · ${wym[i]}`),
        d: "Otwory z wymiarem od krawędzi (5 · 16 · 37 · 69 … 261) – cały rząd bez przesuwania elementu.", w: "Nic – punktujesz." },
      { k: "Śruby motylkowe", typ: "sruba", p: [[13, S.P_YB], [161, S.P_YB]], d: "Element przesuwasz po płaskowniku i dokręcasz motylki. Kreska elementu (np. 10,5) staje na podziałce płaskownika.", w: "Dwie śruby M4 z motylkiem." },
    ];
  }
  const PROW = [
    { k: "Prowadnik", typ: "otwor", p: [[81, 41], [81, 25], [81, 9]], l: ["oś + 16", "oś", "oś − 16"], d: "Trzy otwory Ø4 na prowadnik: oś i 16 mm nad nią i pod nią, 37 mm od przedniej krawędzi boku.", w: "Nic – punktujesz." },
    { k: "Mocowanie", typ: "sruba", p: [[14, 14], [14, 36]], d: "Dwa otwory Ø4,5 z pogłębieniem – mocowanie elementu, tak samo jak płaskownika.", w: "Trzpień M4 z gałką." },
    { k: "Kołki", typ: "pin", p: [[22, 14], [22, 36]], d: "Dwa otwory Ø5 na kołki – element staje w tym samym miejscu co płaskownik.", w: "Dwa kołki Ø5." },
  ];

  const CZESCI = [
    { id: "L", t: "Listwa kątowa lewa", s: "360 mm · aluminium", o: "Listwa kątowa lewa (L): cienkie ramię z otworami i podziałką, grube ramię opiera się o krawędź frontu albo boku. Skręcona z prawą daje 686 mm.", kody: () => LISTWA(false) },
    { id: "P", t: "Listwa kątowa prawa", s: "366 mm · aluminium", o: "Listwa kątowa prawa (P) – lustrzane odbicie lewej, z zakładką do skręcenia. Na niej piny szuflad U10 i U11.", kody: () => LISTWA(true) },
    { id: "przymiar", t: "Przymiar", s: "płaskownik + element uzupełniający", o: "Przymiar to płaskownik z elementem uzupełniającym (czarny), skręcone śrubami motylkowymi. W komplecie są 4 przymiary.",
      kody: () => PLK().filter(x => /Romb|U16|U17/.test(x.k)).map(x => Object.assign({ plk: 1 }, x)).concat(PRZ()) },
    { id: "plk", t: "Płaskownik", s: "322 × 34 · aluminium 6 mm", o: "Płaskownik – aluminium 6 mm, z rombem do odczytu, rzędem otworów O7–O14 i pinem U16.", kody: PLK },
    { id: "prz", t: "Element uzupełniający", s: "276 × 40 · czarny plastik", o: "Element uzupełniający – czarny plastik z grawerem, przesuwany po płaskowniku. W zębach otwory prowadnika O29 i O30.", kody: PRZ },
    { id: "prow", t: "Element prowadzący", s: "100 × 50 · plastik", o: "Element prowadzący (wkładka prowadnika 18) – zakładany zamiast płaskownika, z otworami pod prowadnik.", kody: () => PROW },
  ];

  // ---------- scena ----------
  let R, S, cam, ctl, canvas, lab, kontener, czesc = null, kod = null, grp = null, znaczniki = [], etykiety = [], wkladka = null, biegnie = false;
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

  function ladujWkladke() {
    if (wkladka) return Promise.resolve(wkladka);
    return fetch("dane/wkladka18.bin").then(r => r.arrayBuffer()).then(b => {
      const h = new Uint32Array(b, 0, 2), nv = h[0], ni = h[1], q = new Int16Array(b, 8, nv * 3), ix = new Uint16Array(b, 8 + nv * 6, ni);
      const pos = new Float32Array(nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = q[i] / 200;
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1));
      wkladka = g; return g;
    });
  }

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
    if (id === "prow") {
      G.add(naGore(new THREE.Mesh(wkladka, new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6, flatShading: true }))));
      return { g: G, pt: p => V(p[0], 10.4, -p[1]) };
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
    else if (typ === "kolek") { cyl(2.5, 18, -3); cyl(4, 2, 7); }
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
      if (j === 0 && /kolek|bolec|pin|sruba/.test(it.typ)) {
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
    if (def.id === "prow" && !wkladka) ladujWkladke().then(dalej); else dalej();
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
      ? `<h2>${it.k}</h2><p><b>Do czego:</b> ${it.d}</p><p><b>Co się wkłada:</b> ${it.w}</p>${JAK[it.typ] ? `<p><b>Jak wygląda:</b> ${JAK[it.typ]}</p>` : ""}`
      : `<h2>${def.t}</h2><p>${def.o}</p><p class="op-pod">Kliknij pin albo otwór – na modelu (szare kropki) albo na liście. Model obracasz palcem.</p>`;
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
  window.OPIS_PRZYRZADU = { P, CZESCI };
})();
