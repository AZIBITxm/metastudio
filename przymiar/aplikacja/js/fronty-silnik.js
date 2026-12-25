// Silnik 3D – FRONTY (zawiasy CLIP top, mocowanie frontu AVENTOS).
// Osobny od js/silnik.js (szuflady w korpusie), ale ten sam styl i te same modele przyrządu z js/modele.js
// (window.PRZYMIAR_V21 – przymiar aktualny v21: listwa 1L + 1P, uchwyt, płaskownik T, nakładka, bolce POM).
//
// Układy:
//  FF – układ frontu (świat three.js): X = v (szerokość frontu, 0 = krawędź po stronie zawiasów), Y = w (w górę, lico frontu w = 0),
//       Z = u (od górnej krawędzi frontu w dół). Front leży płasko licem wewnętrznym do góry.
//  KF – układ listwy (jak w zlozenie.html): X wzdłuż (0 = koniec L, 686 = koniec P), płyta ramienia 4 w y −4…0,
//       otwory ramienia 4 w z = −(odległość od ściany ramienia 10), ramię 10 w z 0…10.
//  v21: listwa jest płaska – w ułożeniu „kat” leży na licu frontu (krawędź frontu 44 mm od liniału, przy bolcach UB), w „plk” przed krawędzią boku.
//  Ułożenie „kat” (zawiasy, HK): ramię 4 leży na licu frontu, ramię 10 przy bocznej krawędzi, bolec w otworze U oparty o krawędź frontu.
//  Ułożenie „plk” (HL / HS / HF): jak w korpusie – ramię 4 przy bocznej krawędzi, płaskownik na licu, bolec o górną krawędź.
(function () {
  "use strict";
  const D = window.PRZYMIAR_D, SZ = D.SZ, JOIN = D.JOIN, V = window.PRZYMIAR_V21;
  const ORANGE = 0xf07a1a;
  const E = {};
  let WR, LI, ub = {}, STOI = false, ODW = false, korpus3d = null, plk2 = null, plk3 = null, bolec2 = null;   // v67: drugi przymiar na drugim końcu listwy (lustro x → JOIN − x)      // WR – cała scena w układzie FF; 14.12 v63: szafka stojąca (obrót WR)
  let R, S, cam, ctl, LG, gL, gP, front, ground, toolsG, fxG, canvasEl, labelsEl;
  let bolce = [], plk = null, bolecPlk, punch, frez, wiertlo, zawiasy = [], rings = [], labels = [], bok = null, LGW, HM = 720;   // LGW – lustro: przyrząd obrócony (od dołu)
  const BOKX = 700;      // 12.12: bok szafki (płytka zawiasu) leży obok frontu – przednia krawędź boku w X = −BOKX
  let F = { H: 713, W: 446 };
  let V21B = false;       // v21: scena przy boku – otwory i puszki znikają razem z płytą
  let puszkiStale = []; let plytyDod = null;
  let PLASKO = false, OBR = false, NAR = false, ZNAKI = false;      // ZNAKI – słupki (S3): znaki punktaka znikają razem z płytą; v120 (B12): płyta leżąca (narożna etap 2) – kamera zawsze od dołu frontu (góra u góry); OBR – zawiasy po prawej: płyta obrócona w swojej płaszczyźnie
  let otwEkr = [];      // v120 (B4, B5, B9): otwory z pierścieniem – oznaczenia ich nie zakrywają
  let KADR = false, kadrAkt = null;      // v117 (pkt 5): zawiasy – kadr kroku z dymkiem (listwa przy boku ekranu, dymek nad przymiarem)
  let steps = [], states = [], cur = -1, anim = null, hl = new Set(), camTw = null;
  const clock0 = performance.now();

  // ---------- materiały ----------
  const WOOD = new THREE.MeshStandardMaterial({ color: 0xcaa878, roughness: 0.9 });
  const WOOD_EDGE = new THREE.MeshStandardMaterial({ color: 0xd2b98f, roughness: 0.9 });
  const STEEL = new THREE.MeshStandardMaterial({ color: 0xb9bec5, metalness: 0.75, roughness: 0.3 });
  const BOLEC_M = new THREE.MeshStandardMaterial({ color: 0x9aa1aa, metalness: 0.35, roughness: 0.4 });
  const NICKEL = new THREE.MeshStandardMaterial({ color: 0xc4c8ce, metalness: 0.3, roughness: 0.35 });
  const DARK = new THREE.MeshBasicMaterial({ color: 0x2a2622 });
  const CUP_IN = new THREE.MeshStandardMaterial({ color: 0xc8b48f, roughness: 0.95, side: THREE.BackSide });
  const RING_M = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.95, depthTest: false });
  const MARK_R = new THREE.MeshBasicMaterial({ color: ORANGE });

  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clone = o => JSON.parse(JSON.stringify(o));
  function merge(a, b) {
    if (b === undefined) return a;
    if (Array.isArray(b)) { const r = Array.isArray(a) ? a.slice() : []; b.forEach((v, i) => { if (v !== null && v !== undefined) r[i] = merge(r[i], v); }); return r; }
    if (b && typeof b === "object") { const r = Object.assign({}, a || {}); Object.keys(b).forEach(k => r[k] = merge(r[k], b[k])); return r; }
    return b;
  }

  // ---------- położenie listwy ----------
  // kat = {czesc: "L" | "P" | "listwa", tryb: "kat" | "plk", hak: 0 | 1 (krawędź v = 0 albo v = W), x0, u0, on}
  //  tryb "kat": hak 0 → x listwy rośnie w dół frontu (u = x − x0 + u0), hak 1 → maleje (u = u0 − (x − x0)).
  //  tryb "plk": krawędź v = 0, x rośnie w dół; punkt (x0, 0, 8) układu listwy trafia w (0, 0, u0).
  const Q_HAK0 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
  const Q_HAK1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const Q_PLK = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1));
  // tryb "spod" (25.12, front szuflady): listwa wzdłuż dolnej krawędzi frontu (u = H), krawędzią z podziałką do niej, x rośnie w prawo;
  //  punkt x0 listwy trafia w v = v0, nigdy nie jest obracana (napisy na nakładce mają stałe położenie)
  const Q_SPOD = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  const Q_PLK1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI).multiply(Q_PLK);
  function poseOf(k) {
    let q, p0, t;
    // 15.12 (szuflady, front): „plk” z hak 1 – listwa obrócona o 180° w płaszczyźnie frontu, ramię przy krawędzi v = W, x maleje w dół (u = u0 − (x − x0))
    if (k.tryb === "plk") { q = k.hak ? Q_PLK1 : Q_PLK; p0 = new THREE.Vector3(k.x0, 0, -D.FACE); t = new THREE.Vector3(k.hak ? F.W : 0, 0, k.u0); }
    else if (k.tryb === "spod") { q = Q_SPOD; p0 = new THREE.Vector3(k.x0, 0, -D.FACE); t = new THREE.Vector3(k.v0 || 0, 0, F.H); }
    else { q = k.hak ? Q_HAK1 : Q_HAK0; p0 = new THREE.Vector3(k.x0, -4, 0); t = new THREE.Vector3(k.hak ? F.W : 0, 0, k.u0); }
    const pos = t.sub(p0.applyQuaternion(q.clone()));
    if (k.dv) pos.x += k.hak ? k.dv : -k.dv;         // v82: listwa na trzpieniach U1 U2 / U3 U4 (oparte o boczną krawędź) – przesunięta o dv od krawędzi
    if (k.bok) pos.x -= BOKX;                       // ułożenie na boku szafki (obok frontu)
    if (!k.on) pos.y += 160;                        // zdjęty: nad frontem
    if (k.obok) { if (k.tryb === "spod") pos.z += 140 * k.obok; else pos.x += k.hak ? 140 : -140; }        // odłożony obok frontu
    return { q, pos };
  }
  // kat.dol = 1 – przyrząd obrócony: lustro u → HM − u (bolec o spód boku), 14.12 poprawka Z8
  function kfToFf(k, p, jakJest) { const o = poseOf(jakJest ? k : Object.assign({}, k, { on: 1, obok: 0 })); const w = p.clone().applyQuaternion(o.q).add(o.pos); if (k.dol) w.z = HM - w.z; return w; }

  // ---------- modele kupne i narzędzia ----------
  function mPunch() {      // punktak, czubek w y = 0, oś pionowa
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 100, 24), new THREE.MeshStandardMaterial({ color: 0x5c6168, metalness: 0.6, roughness: 0.35 }));
    body.position.y = 18 + 50; g.add(body);
    const knurl = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 40, 12), new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.6 }));
    knurl.position.y = 18 + 50; g.add(knurl);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 18, 24), STEEL); cone.rotation.x = Math.PI; cone.position.y = 9; g.add(cone);
    return g;
  }
  function mFrez() {       // frez puszkowy Ø35 (wiertło Forstnera) – dół w y = 0
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17.5, 12, 40), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.8, roughness: 0.3 }));
    head.position.y = 6; g.add(head);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(2, 4, 12), STEEL); tip.rotation.x = Math.PI; tip.position.y = -1.5; g.add(tip);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(5, 8, 10, 24), STEEL); neck.position.y = 17; g.add(neck);
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 70, 20), STEEL); shank.position.y = 57; g.add(shank);
    const chuck = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 40, 24), new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.5 })); chuck.position.y = 110; g.add(chuck);
    return g;
  }
  function mWiertlo() {    // cienkie wiertło pod wkręty
    const g = new THREE.Group();
    const bit = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 50, 12), STEEL); bit.position.y = 25; g.add(bit);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3, 12), STEEL); tip.rotation.x = Math.PI; tip.position.y = -1.5; g.add(tip);
    const chuck = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 40, 24), new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.5 })); chuck.position.y = 70; g.add(chuck);
    return g;
  }
  // zawias CLIP top (uproszczony): puszka Ø35 w otworze, skrzydełka z wkrętami 45 / 9,5, ramię w stronę krawędzi frontu
  function mZawias() {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17, 11.5, 40, 1, true), NICKEL); cup.position.y = -5.75; g.add(cup);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(17, 32), NICKEL); bottom.rotation.x = -Math.PI / 2; bottom.position.y = -11.5; g.add(bottom);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 1.4, 40), NICKEL); flange.position.y = 0.7; g.add(flange);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(14, 1.6, 58), NICKEL); wing.position.set(9.5, 0.8, 0); g.add(wing);   // skrzydełka (wzdłuż u)
    [-22.5, 22.5].forEach(du => {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 1.4, 16), new THREE.MeshStandardMaterial({ color: 0x9a7b3c, metalness: 0.6, roughness: 0.35 }));
      sc.position.set(9.5, 2.2, du); g.add(sc);
    });
    const arm = new THREE.Mesh(new THREE.BoxGeometry(70, 9, 17), NICKEL); arm.position.set(-24, 5.5, 0); g.add(arm);          // ramię w stronę krawędzi (−v)
    const knuckle = new THREE.Mesh(new THREE.BoxGeometry(14, 12, 20), STEEL); knuckle.position.set(-6, 4, 0); g.add(knuckle);
    return g;       // środek puszki w (0,0,0), wkręty po stronie +v
  }

  // ---------- front ----------
  function buildFront() {
    if (front) WR.remove(front);
    const g = new THREE.Group();
    const mt = [WOOD_EDGE, WOOD_EDGE, WOOD, WOOD_EDGE, WOOD_EDGE, WOOD_EDGE].map(x => F.przezr ? Object.assign(x.clone(), { transparent: true, opacity: 0.45, depthWrite: false }) : x);
    const m = new THREE.Mesh(new THREE.BoxGeometry(F.W, 18, F.H), mt);      // v90: front półprzezroczysty (wnękowa) – przymiar widoczny z każdej strony
    m.position.set(F.W / 2, -9, F.H / 2); g.add(m);
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xa88f66 }));
    ed.position.copy(m.position); g.add(ed);
    front = g; WR.add(g);
    if (ground) WR.remove(ground);
    ground = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshStandardMaterial({ color: 0xe6dfd6, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(F.W / 2, -70, F.H / 2); WR.add(ground);
  }

  // ---------- bok szafki (płytka montażowa zawiasu): lico wewnętrzne do góry, v = od przedniej krawędzi boku, u = od górnej ----------
  function buildBok(B) {
    if (bok) { WR.remove(bok); bok = null; }
    if (!B) return;
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(B.G, 18, B.H), [WOOD_EDGE, WOOD_EDGE, WOOD, WOOD_EDGE, WOOD_EDGE, WOOD_EDGE]);
    m.position.set(-BOKX + B.G / 2, -9, B.H / 2); g.add(m);
    const ed = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xa88f66 }));
    ed.position.copy(m.position); g.add(ed);
    // 14.12 poprawka Z7: korpus skręcony, położony na boku z zawiasami – wieńce nakładane na boki (krawędź boku = lico wieńca),
    // drugi bok i plecy półprzezroczyste, żeby było widać przyrząd w środku
    if (B.korpus) {
      const Wk = B.korpus.W || 564, G = B.G, x0 = -BOKX + G / 2;
      const SZK = new THREE.MeshStandardMaterial({ color: 0xcaa878, roughness: 0.9, transparent: true, opacity: 0.22, depthWrite: false });
      const box = (sx, sy, sz, x, y, z, mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); b.position.set(x, y, z); g.add(b);
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: 0xa88f66, transparent: true, opacity: mat === SZK ? 0.5 : 1 })); e.position.copy(b.position); g.add(e); };
      box(G, Wk + 36, 18, x0, Wk / 2, -9, WOOD);               // wieniec górny (nakładany)
      box(G, Wk + 36, 18, x0, Wk / 2, B.H + 9, WOOD);          // wieniec dolny
      box(G, 18, B.H, x0, Wk + 9, B.H / 2, SZK);               // drugi bok
      box(4, Wk, B.H, -BOKX + G - 2, Wk / 2, B.H / 2, SZK);    // plecy
    }
    bok = g; WR.add(g);
  }

  // ---------- 14.12 v63 (Pan Adam): szafka z modelu „szafka korpus” (Pan Adam, OBJ z PRO100), stojąca ----------
  // Bok z prowadnikami (lewy bok modelu) = płyta boku z buildBok; reszta modelu bez zmian geometrii, przeliczona do układu FF:
  //  model x (szerokość, lico wewnętrzne boku x = 18) → FF y = x − 18;  model y (wysokość, góra boku 820) → FF z = u od góry boku;
  //  model z (głębokość, przednia krawędź 503) → FF x = −BOKX + (503 − z). Potem cała scena (WR) obracana, żeby szafka stała.
  const KORP_M = new THREE.MeshStandardMaterial({ color: 0xc9c9c9, roughness: 0.85 });
  const NOGA_M = new THREE.MeshStandardMaterial({ color: 0x3c3c3c, roughness: 0.6 });
  // v120 (B7): dol – spód korpusu w modelu, przod / gl – przednia krawędź i głębokość boku z zawiasami, lico – wewnętrzne lico tego boku (po prawej), obrot – front na osi +x
  const MODELE = { "szafka narożnikowa": { dol: 100, przod: 503, gl: 500, lico: 832, nar: 1 }, "szafka wisząca narożna korpus": { dol: 0, przod: 300, gl: 300, lico: 582, nar: 1 },
    "szafka wisząca pojedyńcza korpus": { dol: 0, przod: 300, gl: 300, lico: 282, obrot: 1 } };
  function buildKorpus(B) {
    if (B && B.slupek) return buildSlupek(B);
    if (korpus3d) { WR.remove(korpus3d); korpus3d = null; }
    const MD = B && B.model && MODELE[B.model], M = window.SZAFKI_MODELE && window.SZAFKI_MODELE[MD ? B.model : "szafka korpus"];
    if (!B || !M || B.plyta) return;      // v90: sama płyta (narożna etap 2 – pierwszy front) – bez modelu korpusu
    const g = new THREE.Group(), sy = B.H / 720, sg = B.G / 500;
    // 17.12: front wpuszczany – wieńce w swojej grubości (B.wien: górny, dolny); dol – spód korpusu w modelu, wysokość modelu 720
    const zWien = (y, dol) => { const [wg, wd] = B.wien, h = y - dol; return h < 0 ? B.H - h : h <= 18 ? B.H - h * wd / 18 : h >= 702 ? (720 - h) * wg / 18 : wg + (702 - h) * (B.H - wg - wd) / 684; };
    const zU = y => B.wien ? zWien(y, 100) : y >= 100 ? (820 - y) * sy : B.H + (100 - y);
    if (MD) {      // v120 (B7): inny model – płyta z zawiasami to bok z buildBok, reszta przeliczona (g – głębokość od przodu, s – szerokość od lica tej płyty)
      const uY = y => B.wien ? zWien(y, MD.dol) : y >= MD.dol ? (MD.dol + 720 - y) * sy : B.H + (MD.dol - y), sk = B.G / MD.gl;
      const pkt = (x, z) => { const g = MD.obrot ? x : z, s = MD.obrot ? z : x; return [-BOKX + (MD.przod - g) * (g > MD.przod ? 1 : sk), MD.lico - s]; };
      M.forEach(c => {
        const n = c[0], wiel = Array.isArray(c[3]), y0 = wiel ? c[1] : c[2], y1 = wiel ? c[2] : c[5];
        if (/^(front|zawias|prowadnik)/.test(n) || (n !== "noga" && y1 - y0 < 20 && y0 > MD.dol + 20 && y1 < MD.dol + 700)) return;      // bez frontów i półek (zasłaniają przyrząd)
        const P = wiel ? c[3].map(p => pkt(p[0], p[1])) : [pkt(c[1], c[3]), pkt(c[4], c[3]), pkt(c[4], c[6]), pkt(c[1], c[6])];
        if (!wiel && P.every(p => p[1] < 0.5 && p[0] < -BOKX + B.G + 1) && y1 - y0 > 600) return;      // płyta z zawiasami
        if (uY(y0) - uY(y1) < 0.5) return;      // wieniec 0 mm
        const sh = new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1]))), geo = new THREE.ExtrudeGeometry(sh, { depth: uY(y0) - uY(y1), bevelEnabled: false });
        const b = new THREE.Mesh(geo, n === "noga" ? NOGA_M : /^zawieszka/.test(n) ? NICKEL : KORP_M); b.position.z = uY(y1); g.add(b);
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x8a8a8a })); e.position.copy(b.position); g.add(e);
      });
    } else M.forEach(([n, x0, y0, z0, x1, y1, z1]) => {
      if (n === "korpus" && x0 < 1 && x1 < 19) return;                 // lewy bok modelu – to płyta boku z buildBok
      const X0 = -BOKX + (503 - z1) * sg, X1 = -BOKX + (503 - z0) * sg, Y0 = x0 - 18, Y1 = x1 - 18, Z0 = zU(y1), Z1 = zU(y0); if (Z1 - Z0 < 0.5) return;
      const b = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, Y1 - Y0, Z1 - Z0), n === "noga" ? NOGA_M : KORP_M);
      b.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, (Z0 + Z1) / 2); g.add(b);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: 0x8a8a8a })); e.position.copy(b.position); g.add(e);
    });
    // v72 (Pan Adam): zawiasy po prawej – przyrząd do góry nogami na prawym boku. Cała scena WR obrócona o 180° wokół osi głębokości
    // (y → −18 − y, u → H − u); szafka odbita w pionie, żeby po obrocie stała i miała bok z zawiasami po prawej.
    if (ODW) { g.scale.z = -1; g.position.z = B.H; }
    korpus3d = g; WR.add(g);
  }
  // słupki (16.12): model „szafka słupek” Pana Adama bez frontu, zawiasów i półki; wieńce zostają 18 mm (front wpuszczany: B.wien), rozciąga się tylko środek
  function buildSlupek(B) {
    if (korpus3d) { WR.remove(korpus3d); korpus3d = null; }
    const M = window.SZAFKI_MODELE && window.SZAFKI_MODELE["szafka słupek"]; if (!M) return;
    const g = new THREE.Group(), sg = B.G / 575, [wg, wd] = B.wien || [18, 18], zU = y => y < 100 ? B.H + (100 - y) : y <= 118 ? B.H - (y - 100) * wd / 18 : y >= 1982 ? (2000 - y) * wg / 18 : wg + (1982 - y) * (B.H - wg - wd) / 1864;
    M.forEach(([n, x0, y0, z0, x1, y1, z1]) => {
      if (/^(front|zawias|prowadnik)/.test(n) || (n === "korpus" && (y0 === 1041 || (x0 < 1 && x1 < 19)))) return;
      const X0 = -BOKX + (578 - z1) * sg, X1 = -BOKX + (578 - z0) * sg, Z0 = zU(y1), Z1 = zU(y0); if (Z1 - Z0 < 0.5) return;
      const b = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, x1 - x0, Z1 - Z0), n === "noga" ? NOGA_M : KORP_M);
      b.position.set((X0 + X1) / 2, (x0 + x1) / 2 - 18, (Z0 + Z1) / 2); g.add(b);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: 0x8a8a8a })); e.position.copy(b.position); g.add(e);
    });
    if (ODW) { g.scale.z = -1; g.position.z = B.H; }
    korpus3d = g; WR.add(g);
  }
  // obrót sceny: FF −z (góra boku) → w górę, FF +y (wnętrze szafki) → +x, FF +x (w głąb szafki) → −z (szafka przodem do kamery)
  const Q_STOI = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, -1, 0, -1, 0, 0, 0, 0, 0, 0, 1));
  function ustawStoi(on, B, odw) {
    STOI = !!on; ODW = !!(on && odw && B); OBR = !!(!on && odw && B);
    WR.quaternion.copy(on ? Q_STOI : new THREE.Quaternion()); WR.position.set(0, 0, 0);
    if (ODW) {        // M: p → (x, −y − 18, H − z), potem obrót do stania
      WR.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI));
      WR.position.copy(new THREE.Vector3(0, -18, B.H).applyQuaternion(Q_STOI));
    }
    if (OBR) { WR.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI); WR.position.set(-2 * BOKX + B.G, 0, B.H); }      // v120 (B12): góra frontu u góry, przyrząd przy prawej krawędzi
    WR.updateMatrixWorld(true);
    if (front) front.visible = !on; if (ground) ground.visible = !on;
    if (bok && bok.children[0]) bok.children[0].material = on ? [KORP_M, KORP_M, KORP_M, KORP_M, KORP_M, KORP_M] : bok.children[0].material;
    if (on) buildKorpus(B); else if (korpus3d) { WR.remove(korpus3d); korpus3d = null; }
  }

  // ---------- płaskownik (ułożenie „plk”), tak samo jak js/silnik.js ----------
  function mkPlk() { const g = new THREE.Group(), DR = V.zestaw(); DR.g.position.z = -D.FACE; g.add(DR.g); return { g, DR }; }
  // bez listwy (kat.czesc „brak”) zestaw opiera się o krawędź boku czołem uchwytu – baza 54, górny liniał płaskownika
  const bazaPlk = (st, p) => (p && p.baza) || (st.kat.czesc === "brak" ? 54 : 66);
  // listwa względem układu KF: „plk” – wierzchem równo z licem boku, „kat” – leży na licu frontu (lico w y = −4)
  const LI_PLK = { q: new THREE.Quaternion(), p: new THREE.Vector3(0, 0, -D.FACE) };
  const LI_KAT = { q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), p: new THREE.Vector3(0, 6, -44) };
  const liPose = k => k.tryb === "plk" || k.tryb === "spod" ? LI_PLK : LI_KAT;
  // otwór v21 w układzie KF: {v21: "L:O1"} – listwa; {plk: "plk" | "plk2", nak: [h, rzad]} – nakładka
  function otwKF(st, h) {
    if (h.v21) { const o = V.otwor(h.v21), P = liPose(st.kat); return new THREE.Vector3(o.x, o.y, o.z).applyQuaternion(P.q).add(P.p); }
    const dr = h.plk === "plk2", p = st[dr ? "plk2" : "plk"], z = st[dr ? "prz2" : "prz"] || {};
    const o = V.otworNak(h.nak[0], h.nak[1], { s: dr ? JOIN - p.s : p.s, setv: z.setv, obr: z.obr, baza: bazaPlk(st, p) });
    return new THREE.Vector3(o.x, o.y, o.z - D.FACE);
  }

  // ---------- stan ----------
  function emptyState(nb) {
    return { kat: { on: 0, obok: 1, czesc: "L", tryb: "kat", hak: 0, x0: 140, u0: 0 }, bolce: Array.from({ length: nb }, () => ({ on: 0 })), plk: { on: 0, s: 60 }, prz: { on: 0, setv: 0 }, bolecPlk: { on: 0 }, plk2: { on: 0, s: 60 }, prz2: { on: 0, setv: 0 }, bolec2: { on: 0 }, ub: {}, korpus: { on: 1 }, zawiasy: [] };
  }
  function ustawBolce(a, b, t) {      // bolce POM w otworach listwy: stan.ub = {"L:UB4": 1, …}
    a = a || {}; b = b || {};
    new Set(Object.keys(a).concat(Object.keys(b), Object.keys(ub))).forEach(id => {
      const o = V.otwor(id); if (!o) return;
      if (!ub[id]) { ub[id] = V.bolec(); LI.add(ub[id]); }
      const l = lerp(a[id] ? 0 : 1, b[id] ? 0 : 1, t);
      ub[id].visible = l < 0.999; ub[id].position.set(o.x, o.y, l * 70);
    });
  }
  function applyState(a, b, t) {
    const pa = poseOf(a.kat), pb = poseOf(b.kat);
    const q = pa.q.clone().slerp(pb.q, t);
    const arc = (a.kat.hak !== b.kat.hak || a.kat.tryb !== b.kat.tryb) ? Math.sin(Math.PI * t) * 220 : 0;
    LG.quaternion.copy(q); LG.position.lerpVectors(pa.pos, pb.pos, t); LG.position.y += arc;
    const mir = !!(t < 0.5 ? a.kat.dol : b.kat.dol);
    if (a.kat.dol !== b.kat.dol) LG.position.y += Math.sin(Math.PI * t) * 260;      // obrót przyrządu – w górę i z powrotem
    LGW.scale.z = mir ? -1 : 1; LGW.position.z = mir ? HM : 0;
    const cz = t < 0.5 ? a.kat.czesc : b.kat.czesc;
    gL.visible = cz !== "P" && cz !== "brak"; gP.visible = cz !== "L" && cz !== "brak"; gP.userData.sruby.visible = gL.visible;
    const la0 = liPose(a.kat), lb0 = liPose(b.kat); LI.quaternion.copy(la0.q).slerp(lb0.q, t); LI.position.lerpVectors(la0.p, lb0.p, t);
    ustawBolce(a.ub, b.ub, t);
    Object.keys(ub).forEach(id => { if (!(id[0] === "L" ? gL : gP).visible) ub[id].visible = false; });
    bolce.forEach((o, j) => {
      const ia = a.bolce[j] || {}, ib = b.bolce[j] || {}, l = lerp(1 - (ia.on || 0), 1 - (ib.on || 0), t);
      o.g.visible = l < 0.999; o.g.position.set(o.x, o.y - 44, l * 70);
    });
    // bolec bez łba w gnieździe na końcu listwy (U12 / U14); x podane – dawny otwór 48 mm od końca, w v21 go nie ma
    [[bolecPlk, a.bolecPlk, b.bolecPlk, V.GN.x], [bolec2, a.bolec2, b.bolec2, JOIN - V.GN.x]].forEach(([o, p, r, x]) => { if (!o) return;
      p = p || {}; r = r || {}; const l = lerp(1 - (p.on || 0), 1 - (r.on || 0), t), kz = t < 0.5 ? p : r;
      o.visible = l < 0.999 && cz !== "brak" && !(kz.x > 10); o.position.set(x, l * 60, V.GN.z - D.FACE); });
    if (plk) {
      const la = 1 - a.plk.on, lb = 1 - b.plk.on, l = lerp(la, lb, t);
      plk.g.visible = l < 0.999;
      const s = a.plk.on && b.plk.on ? lerp(a.plk.s, b.plk.s, ease(t)) : b.plk.on ? b.plk.s : a.plk.s;
      if (a.plk.on !== b.plk.on && b.plk.wsun) plk.g.position.set(lerp(a.plk.s, b.plk.s, ease(t)), 0, 0);      // v21: uchwyt wsuwany na listwę od końca
      else plk.g.position.set(s, 0, l * 140);
      const pa = a.prz || {}, pb = b.prz || {}, sv = pa.on && pb.on ? lerp(pa.setv, pb.setv, ease(t)) : pb.on ? pb.setv : (pa.setv || 0);
      plk.DR.ustaw({ setv: sv, obr: lerp(pa.obr || 0, pb.obr || 0, ease(t)), baza: t < 0.5 ? bazaPlk(a, a.plk) : bazaPlk(b, b.plk), nak: !!(t < 0.5 ? pa.on : pb.on) });
    }
    if (plk2) {         // v67: drugi przymiar i drugi bolec w grupie G2 (lustro wzdłuż listwy)
      const A2 = a.plk2 || {}, B2 = b.plk2 || {}, l = lerp(1 - (A2.on || 0), 1 - (B2.on || 0), t);
      plk2.g.visible = l < 0.999;
      const s2 = A2.on && B2.on ? lerp(A2.s, B2.s, ease(t)) : B2.on ? B2.s : A2.s;
      if (A2.on !== B2.on && B2.wsun) plk2.g.position.set(JOIN - lerp(A2.s, B2.s, ease(t)), 0, 0); else
      plk2.g.position.set(JOIN - s2, 0, l * 140);      // v21: zestaw jest symetryczny – stoi wprost na JOIN − s, grawer nieodbity
      const pa2 = a.prz2 || {}, pb2 = b.prz2 || {}, sv2 = pa2.on && pb2.on ? lerp(pa2.setv, pb2.setv, ease(t)) : pb2.on ? pb2.setv : (pa2.setv || 0);
      plk2.DR.ustaw({ setv: sv2, obr: lerp(pa2.obr || 0, pb2.obr || 0, ease(t)), baza: t < 0.5 ? bazaPlk(a, a.plk2) : bazaPlk(b, b.plk2), nak: !!(t < 0.5 ? pa2.on : pb2.on) });
    }
    if (plk3) {         // v21: trzeci, środkowy uchwyt – tylko stoi na listwie; s – odczyt wprost
      const A3 = a.plk3 || {}, B3 = b.plk3 || {}, l = lerp(1 - (A3.on || 0), 1 - (B3.on || 0), t), ws = A3.on !== B3.on && B3.wsun;
      plk3.g.visible = l < 0.999 && cz !== "brak"; plk3.g.position.set(ws || (A3.on && B3.on) ? lerp(A3.s, B3.s, ease(t)) : B3.on ? B3.s : A3.s || 0, 0, ws ? 0 : l * 140);
      plk3.DR.ustaw({ setv: lerp(A3.setv || 0, B3.setv || 0, ease(t)), nak: true });
    }
    const kOn = !!((t < 0.5 ? a.korpus : b.korpus) || { on: 1 }).on;
    if (bok) bok.visible = kOn; if (korpus3d) korpus3d.visible = kOn; if (plytyDod) plytyDod.visible = kOn; if (toolsG) toolsG.visible = kOn || !(NAR || ZNAKI || V21B);     // v117: front obok blendy znika razem z blendą (ustawianie przyrządu)
    zawiasy.forEach((z, i) => {
      const inA = a.zawiasy.includes(i), inB = b.zawiasy.includes(i);
      const k = inB && !inA ? 1 - ease(t) : !inB && inA ? ease(t) : 0;
      z.g.visible = (inA || inB) && !(!inB && t >= 0.98);
      z.g.position.set(z.v, k * 80, z.u);
    });
  }

  // ---------- podświetlenie ----------
  const hlCache = new Map();
  function hlMat(m) {
    if (!m || !m.isMeshStandardMaterial) return m;
    if (!hlCache.has(m.uuid)) { const c = m.clone(); c.emissive = new THREE.Color(ORANGE); c.emissiveIntensity = 0.4; c.userData.hl = m === V.MAT.pom ? 0.4 : 1; hlCache.set(m.uuid, c); }
    return hlCache.get(m.uuid);
  }
  function setHL(obj, on) {
    obj.traverse(o => {
      if (!o.isMesh) return;
      if (on) { if (!o.userData.mat0) o.userData.mat0 = o.material; o.material = Array.isArray(o.userData.mat0) ? o.userData.mat0.map(hlMat) : hlMat(o.userData.mat0); }
      else if (o.userData.mat0) { o.material = o.userData.mat0; delete o.userData.mat0; }
    });
  }
  function objById(id) {
    if (id === "listwa") return LG; if (id === "L") return gL; if (id === "P") return gP;
    if (id === "front") return front; if (id === "bok") return bok; if (id === "plk") return plk && plk.g; if (id === "bolecPlk") return bolecPlk; if (id === "plk2") return plk2 && plk2.g; if (id === "plk3") return plk3 && plk3.g; if (id === "bolec2") return bolec2;
    let m = /^bolec(\d+)$/.exec(id); if (m) return bolce[+m[1]] && bolce[+m[1]].g;
    m = /^(nak|uchwyt)(2?)$/.exec(id); if (m) { const o = m[2] ? plk2 : plk; return o && (m[1] === "nak" ? o.DR.nak : o.DR.uch); }
    m = /^ub:(.+)$/.exec(id); if (m) return ub[m[1]] || null;
    return null;
  }
  function setHighlights(ids) {
    hl.forEach(o => setHL(o, false)); hl.clear();
    (ids || []).forEach(id => { const o = objById(id); if (o) { setHL(o, true); hl.add(o); } });
  }

  // ---------- etykiety i pierścienie ----------
  function clearFx() { rings.forEach(r => r.parent && r.parent.remove(r)); rings = []; labels.forEach(l => l.el.remove()); labels = []; otwEkr = []; }
  function addRingKF(x, y, big) {        // pierścień na otworze listwy kątowej (w układzie listwy, na wierzchu płyty)
    const r = new THREE.Mesh(new THREE.TorusGeometry(big ? 7 : 4.8, big ? 1.4 : 1.1, 10, 32), RING_M);
    r.rotation.x = Math.PI / 2; r.position.set(x, 6.8, -y); r.renderOrder = 10; LG.add(r); rings.push(r); otwEkr.push(Object.assign(() => worldKF(x, y), { r: big ? 18 : 9 })); return r;
  }
  function addRomb(s, baza) {      // obwódka rombu 12 × 8 płaskownika T – wierzchołki wskazują odczyt na liniale listwy
    const k = a => [[0, 6 + a], [4 + a, 2 + a / 2], [4 + a, -2 - a / 2], [0, -6 - a], [-4 - a, -2 - a / 2], [-4 - a, 2 + a / 2]].map(q => new THREE.Vector2(q[0], q[1]));
    const sh = new THREE.Shape(k(1.6)); sh.holes.push(new THREE.Path(k(0.3)));
    const r = new THREE.Mesh(new THREE.ShapeGeometry(sh), RING_M); r.position.set(s, 60 - (baza || 66), -D.FACE + V.Z.plk + 0.3); r.renderOrder = 10; LG.add(r); rings.push(r); return r;
  }
  // rząd nakładki, przez który idą otwory w tym kroku: k.rzedy = [{plk: "plk" | "plk2", r}] (jak w js/silnik.js)
  function addRzad(st, q) {
    const p = otwKF(st, { plk: q.plk, nak: [5, q.r] }), z = otwKF(st, { plk: q.plk, nak: [261, q.r] }), a = 5.2, y0 = Math.min(p.y, z.y) - 9, y1 = Math.max(p.y, z.y) + 4;
    const k = c => [[-c, y0 + a - c], [c, y0 + a - c], [c, y1 - a + c], [-c, y1 - a + c]].map(t => new THREE.Vector2(t[0], t[1])), sh = new THREE.Shape(k(a)); sh.holes.push(new THREE.Path(k(a - 1.5)));
    const r = new THREE.Mesh(new THREE.ShapeGeometry(sh), RING_M); r.position.set(p.x, 0, p.z + 0.4); r.renderOrder = 9; LG.add(r); rings.push(r);
  }
  function addRingFF(u, v, rad, w) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(rad || 6, 1.3, 10, 40), RING_M);
    r.rotation.x = Math.PI / 2; r.position.set(v, w || 0.8, u); r.renderOrder = 10; fxG.add(r); rings.push(r); otwEkr.push(() => WR.localToWorld(new THREE.Vector3(v, w || 0.8, u))); return r;
  }
  function addLabel(text, getPos, cls) {
    const el = document.createElement("div"); el.className = "lbl " + (cls || ""); el.innerHTML = text; labelsEl.appendChild(el);
    const l = { el, getPos }; labels.push(l); return l;
  }
  const v3 = new THREE.Vector3();
  function placeLabels() {
    const w = R.domElement.clientWidth, h = R.domElement.clientHeight, zaj = [], ekr = f => { v3.copy(f()).project(cam); return [(v3.x * 0.5 + 0.5) * w, (-v3.y * 0.5 + 0.5) * h, f.r || 9]; };
    const otw = KADR ? otwEkr.map(ekr) : [], gO = document.getElementById("g-otwory"), gx = gO && gO.offsetWidth ? w - gO.offsetWidth - 14 : w;      // gx – lewy brzeg przycisku „Otwory przymiaru”
    const wsp = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    (KADR ? labels.slice().sort((a, b) => a.el.classList.contains("kod") - b.el.classList.contains("kod")) : labels).forEach(l => {
      if (l.nad) {            // v117 (pkt 5): dymek nad przymiarem, obok listwy, cały na ekranie
        const a = obrys(l.nad.prz, cam, w, h), b = l.nad.lis.length ? obrys(l.nad.lis, cam, w, h) : null;
        if (b) { const wolne = Math.round((b[0] + b[2] > a[0] + a[2] ? b[0] : w - b[2]) - 12); l.el.style.maxWidth = wolne > 170 ? wolne + "px" : "none"; }      // wąski ekran: dłuższy dymek łamie się, zamiast wchodzić na listwę
        const lw = l.el.offsetWidth, lh = l.el.offsetHeight;
        let x0 = 6, x1 = w - lw - 6; if (b) { if (b[0] + b[2] > a[0] + a[2]) x1 = Math.min(x1, Math.max(x0, b[0] - lw - 6)); else x0 = Math.max(x0, Math.min(x1, b[2] + 6)); }
        l.el.style.display = a[2] < 0 || a[0] > w || a[3] < 0 || a[1] > h ? "none" : "";
        l.el.style.transform = `translate(${clamp((a[0] + a[2] - lw) / 2, x0, x1)}px, ${clamp(a[1] - lh - 10, 6, Math.max(6, h - lh - 6))}px)`; return;
      }
      const p = l.getPos(); if (!p) { l.el.style.display = "none"; return; }
      v3.copy(p).project(cam);
      if (v3.z > 1) { l.el.style.display = "none"; return; }
      let x = (v3.x * 0.5 + 0.5) * w, y = (-v3.y * 0.5 + 0.5) * h; l.el.style.display = "";
      if (KADR && l.poz && x > -40 && x < w + 40 && y > -40 && y < h + 40) {      // v120 (B10, B13): napis nad wskazanym miejscem (albo pod nim / obok), nigdy na nim
        l.el.style.maxWidth = Math.min(250, w - 12) + "px";
        const lw = l.el.offsetWidth, lh = l.el.offsetHeight, X = v => clamp(v, 6, Math.max(6, w - lw - 6)); let tx, ty;
        if (l.poz === "nad") { tx = X(x - lw / 2); ty = y - lh - 26; if (ty < 60 && tx + lw > gx) tx = Math.max(6, gx - lw - 6); if (ty < 8 || (ty < 56 && tx + lw > gx)) ty = 60 + lh < y - 4 ? 60 : y + 26; }
        else if (l.poz === "pod") { tx = X(l.bok ? (l.bok > 0 ? x + 24 : x - lw - 24) : x - lw / 2); ty = y + 26; if (ty + lh > h - 6) ty = y - lh - 26; }
        else { tx = X(l.poz > 0 ? x + 10 : x - lw - 10); ty = clamp(y - lh / 2, 62, h - lh - 6); }
        zaj.push([tx, ty, tx + lw, ty + lh]); l.el.style.transform = `translate(${tx + 30}px, ${ty + 14}px)`; return;
      }
      if (l.strona) {      // 25.12 (front szuflady): numer otworu obok nakładki, na wysokości swojego otworu
        const lw = l.el.offsetWidth; x = l.strona < 0 ? x - lw - 14 : x + 14; l.el.style.transform = `translate(${clamp(x, 4, Math.max(4, w - lw - 4)) - 10}px, ${y - l.el.offsetHeight / 2 + 44}px)`; return;
      }
      if (KADR && x > 0 && x < w && y > 0 && y < h && l.el.classList.contains("kod")) {      // v120 (B4, B5, B9): oznaczenia nie zachodzą na siebie ani na otwory
        const lw = l.el.offsetWidth, lh = l.el.offsetHeight, bt = [gx, 0, w, 56];
        const K = [[10, -44], [-lw - 10, -44], [20, -lh / 2], [-lw - 20, -lh / 2], [10, 18], [-lw - 10, 18], [10, -48 - lh], [-lw - 10, -48 - lh], [10, 22 + lh], [-lw - 10, 22 + lh]];
        let naj = null;
        K.forEach(([dx, dy], i) => { if (naj && naj.k === 0) return; const a = [x + dx, y + dy, x + dx + lw, y + dy + lh];
          const poza = Math.max(0, 4 - a[0]) + Math.max(0, a[2] - w + 4) + Math.max(0, 4 - a[1]) + Math.max(0, a[3] - h + 4);
          let k = poza * 60 + wsp(a, bt) + zaj.reduce((s, b) => s + 4 * wsp(a, b), 0) + otw.reduce((s, o) => s + 3 * wsp(a, [o[0] - o[2], o[1] - o[2], o[0] + o[2], o[1] + o[2]]), 0);
          const od = o => Math.hypot(Math.max(a[0] - o[0], 0, o[0] - a[2]), Math.max(a[1] - o[1], 0, o[1] - a[3])), sw = Math.hypot(Math.max(a[0] - x, 0, x - a[2]), Math.max(a[1] - y, 0, y - a[3]));
          if (otw.some(o => Math.hypot(o[0] - x, o[1] - y) > 6 && od(o) < sw)) k += 900;      // v21: podpis bliżej cudzego otworu niż swojego – myli
          if (!naj || k < naj.k) naj = { a, k: k < 1 ? 0 : k + i }; });
        const tx = clamp(naj.a[0], 4, Math.max(4, w - lw - 4)), ty = clamp(naj.a[1], 4, Math.max(4, h - lh - 4));
        zaj.push([tx, ty, tx + lw, ty + lh]); l.el.style.transform = `translate(${tx - 10}px, ${ty + 44}px)`; return;
      }
      if (KADR && x > 0 && x < w && y > 0 && y < h + 60 && l.el.classList.contains("napis")) { const m = 30, lw = l.el.offsetWidth; x = clamp(x, m + 6, Math.max(m + 6, w - lw + m - 6)); y = clamp(y, 70, Math.max(70, h - l.el.offsetHeight + 8)); }      // v117: napis cały na ekranie (margines −30 z app.css)
      if (KADR && x > 0 && x < w && l.el.classList.contains("kod")) x = Math.max(0, Math.min(x, w - l.el.offsetWidth - 14));      // v117: oznaczenie otworu też (margines 10)
      l.el.style.transform = `translate(${x}px, ${y}px)`;
    });
  }
  const worldKF = (x, y, z) => LG.localToWorld(new THREE.Vector3(x, z === undefined ? 7 : z, -y));

  // ---------- ślady na froncie: punktak, frez, wiertło ----------
  function addMark(u, v) {
    const g = new THREE.Group();
    const d = new THREE.Mesh(new THREE.CircleGeometry(1.8, 20), DARK); d.rotation.x = -Math.PI / 2; g.add(d);
    const r = new THREE.Mesh(new THREE.RingGeometry(4, 5.5, 32), MARK_R); r.rotation.x = -Math.PI / 2; g.add(r);
    g.position.set(v, 0.15, u); toolsG.add(g);
  }
  // v21: r – promień puszki (Ø26: 13); krążek ucięty na bocznej krawędzi frontu (79T8500: oś 12,5 mm od krawędzi)
  function addCup(u, v, r) {               // otwór puszki Ø35 (lico frontu jest pełne, więc rysujemy ciemniejszy krążek z obwódką)
    const g = new THREE.Group();
    const lid = new THREE.Mesh(new THREE.CircleGeometry(17.5, 48), new THREE.MeshStandardMaterial({ color: 0x9c8664, roughness: 1 })); lid.rotation.x = -Math.PI / 2; lid.position.y = 0.12; g.add(lid);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(12, 40), new THREE.MeshStandardMaterial({ color: 0x8a7452, roughness: 1 })); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.14; g.add(inner);
    const rim = new THREE.Mesh(new THREE.RingGeometry(17.5, 18.6, 48), DARK); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.2; g.add(rim);
    const s = (r || 17.5) / 17.5;
    [lid, inner, rim].forEach(m => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i) * s; if (v >= 0 && v <= F.W) x = clamp(x, -v, F.W - v); p.setXY(i, x, p.getY(i) * s); } p.needsUpdate = true; });
    g.position.set(v, 0, u); toolsG.add(g);
  }
  function addPilot(u, v) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(1.6, 16), DARK); d.rotation.x = -Math.PI / 2; d.position.set(v, 0.25, u); toolsG.add(d);
  }
  function holesOfStep(st, k) {          // otwory do punktowania – z układu listwy na front
    return (k.punktuj || []).map(h => {
      if (h.uv) return { u: h.uv[0], v: h.uv[1], kod: h.kod, ff: true };     // punkt wprost na boku / froncie (u, v)
      if (h.v21 || h.nak) { const p = kfToFf(st.kat, otwKF(st, h)); return { u: p.z, v: p.x, w: p.y, kod: h.kod || (h.v21 ? h.v21.slice(2) : String(h.nak[0])), ff: true, strona: h.strona }; }
      const p = kfToFf(st.kat, h.kf3 ? new THREE.Vector3(h.kf3[0], h.kf3[1], h.kf3[2]) : new THREE.Vector3(h.x, -4, -h.y));
      if (h.kf3) return { u: p.z, v: p.x, w: p.y, kod: h.kod, ff: true };     // v69: w – wysokość otworu przymiaru nad bokiem (pierścień na otworze, nie pod nim)
      return { x: h.x, y: h.y, u: p.z, v: p.x, kod: h.kod };
    });
  }
  function rebuildMarks(upto) {
    while (toolsG.children.length) toolsG.remove(toolsG.children[0]);
    puszkiStale.forEach(p => { addCup(p.u, p.v); (p.wkr || []).forEach(w => addPilot(w.u, w.v)); });
    for (let i = upto < steps.length && odPlyty[upto] || 0; i < upto; i++) {      // słupki: ślady tylko z tej samej płyty
      const k = steps[i];
      holesOfStep(states[i], k).forEach(h => addMark(h.u, h.v));
      (k.frez || []).forEach(p => addCup(p.u, p.v, p.r));
      (k.wiertlo || []).forEach(p => addPilot(p.u, p.v));
      (k.linie || []).forEach(addLinia);
    }
  }
  // kreska ołówkiem: {u, v0, v1} – pozioma linia na boku / froncie (14.12: znacznik wysokości, kreski przy wielu frontach)
  const OLOWEK = new THREE.MeshBasicMaterial({ color: 0x3a3a3a });
  function addLinia(l) {
    if (l.czolo) {      // v70: kreska na czole (przedniej krawędzi) boku – przez całą grubość płyty, widoczna przy wierzchołku rombu
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 18.6), OLOWEK); m.rotation.y = -Math.PI / 2; m.position.set(-BOKX - 0.25, -9, l.u); toolsG.add(m); return;
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(l.v1 - l.v0), 1.4), OLOWEK); m.rotation.x = -Math.PI / 2; m.position.set((l.v0 + l.v1) / 2, 0.18, l.u); toolsG.add(m);
    if (l.brzeg !== undefined) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 18), OLOWEK); b.rotation.y = l.brzeg ? Math.PI / 2 : -Math.PI / 2; b.position.set(l.v0 + (l.brzeg ? 0.25 : -0.25), -9, l.u); toolsG.add(b); }      // v120 (B10): kreska także na brzegu frontu
  }

  // ---------- kamera ----------
  function viewFor(st, w, ust) {      // ust – krok z ustawianiem wymiaru (v123, B19: narożna jak zwykła szafka, także na wąskim ekranie)
    w = w || {};
    let tgt, dist;
    if (w.u !== undefined) { tgt = new THREE.Vector3(w.v !== undefined ? w.v : 40, 0, w.u); dist = w.odl || 380; }
    else if (w.kf) { tgt = kfToFf(st.kat, new THREE.Vector3(w.kf[0], -4, -(w.kf[1] || 20)), true); dist = w.odl || 420; }
    else { tgt = new THREE.Vector3(F.W / 2, 0, F.H / 2); dist = w.odl || Math.max(F.H, F.W) * 1.9 + 300; }
    dist *= Math.max(1, 1.15 / (cam.aspect || 1));
    if (STOI && NAR && w.kier && (w.odl || 380) <= 400) dist = Math.min(dist, 540);      // v21: narożna, zbliżenie na wąskim telefonie – dalej kamera wychodzi za drugie ramię szafki i ścianka zasłania przyrząd
    let dir = new THREE.Vector3(w.bok !== undefined ? w.bok : 0.3, w.gora !== undefined ? w.gora : 1.5, w.przod !== undefined ? w.przod : 0.8).normalize();
    if (PLASKO) { if (w.kierP) dir.set(w.kierP[0], w.kierP[1], w.kierP[2]).normalize(); else dir.x *= 0.4; dir.z = Math.abs(dir.z) * (OBR ? -1 : 1); }
    // szafka stojąca: patrzymy od przodu szafki (FF −x) na bok od wewnątrz, lekko z góry albo z dołu jak w scenariuszu
    if (STOI && w.kier) dir = new THREE.Vector3(w.kier[0], w.kier[1], w.kier[2]).normalize();
    else if (STOI) dir = new THREE.Vector3(-1.25, 0.8, dist > 1400 ? (ODW ? 0.45 : -0.45) : (w.przod || 0) < 0 ? -0.35 : 0.35).normalize();     // ODW: widok ogólny dalej z góry
    if (STOI && NAR && !w.kier && !ust && dist > 600) { dir = new THREE.Vector3(-1.25, 0.42, (ODW ? 1 : -1) * 0.62).normalize(); if (dist > 1400) { tgt.y = 300; dist *= 1.3; } }      // v120 (B7): narożna – bardziej od przodu, drugie ramię szafki nie zasłania boku z przyrządem
    const pos = tgt.clone().addScaledVector(dir, dist);
    return { tgt: WR.localToWorld(tgt), pos: WR.localToWorld(pos) };
  }
  // v117 (pkt 5, Pan Adam): krok z ustawianiem wymiaru – kamera z tego samego kierunku, ale listwa kątowa przy boku ekranu (lewy bok – lewy brzeg,
  // prawy bok w lustrze – prawy), cały przymiar w kadrze, nad nim miejsce na dymek. Punkty: prz – płaskownik z elementem, lis – listwa przy nim.
  function punktyKadru(st, k) {
    const dr = !!(k.odczyt2 && plk2), p = dr ? st.plk2 : st.plk, z = (dr ? st.prz2 : st.prz) || {}, bezL = st.kat.czesc === "brak";
    const baza = bazaPlk(st, p), dl = bezL ? 150 : Math.max(341 - baza, (z.setv || 0) + V.DL_NAK), g0 = -V.POL_NAK, g1 = V.POL_NAK, X = x => dr ? JOIN - x : x;
    const box = (x0, x1, y0, y1, z0, z1) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => WR.localToWorld(kfToFf(st.kat, new THREE.Vector3(X(i & 1 ? x1 : x0), i & 2 ? y1 : y0, i & 4 ? z1 : z0), true)));
    return { prz: box(p.s + g0, p.s + g1, -baza - 18, dl, -D.FACE - 22, -D.FACE + 26), lis: bezL ? [] : box(p.s - 90, p.s + 90, -55, 0, -2, 8) };
  }
  const obrys = (pkt, c, w, h) => { let a = [1e9, 1e9, -1e9, -1e9]; const v = new THREE.Vector3(); pkt.forEach(p => { v.copy(p).project(c); const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h; a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; }); return a; };
  function kadruj(st, k, v) {
    const w = canvasEl.clientWidth, h = canvasEl.clientHeight; if (!w || !h) return v;
    const P = punktyKadru(st, k), c = cam.clone(), tgt = v.tgt.clone(), dir = v.pos.clone().sub(v.tgt), min = dir.length() * (w < h * 1.1 ? 0.5 : 0.8);
    const waski = w < h * 1.1, mx = waski ? 10 : w * 0.12, gora = 48 + (/<br>/.test(k.odczyt2 ? k.odczyt2.html : k.odczyt.html) ? (waski ? 88 : 74) : 46) + 12, dol = 14;
    c.aspect = w / h; c.updateProjectionMatrix();
    for (let i = 0; i < 10; i++) {
      c.position.copy(tgt).add(dir); c.lookAt(tgt); c.updateMatrixWorld(true);
      const a = obrys(P.prz, c, w, h), b = obrys(P.prz.concat(P.lis), c, w, h), l = P.lis.length ? obrys(P.lis, c, w, h) : [a[0], 0, a[0], 0];
      const s = Math.max((b[2] - b[0]) / (w - 2 * mx), (a[3] - a[1]) / (h - gora - dol)), d0 = dir.length();
      dir.setLength(Math.max(min, d0 * clamp(s, 0.7, 1.5)));
      const praw = l[0] + l[2] > a[0] + a[2], px = d0 * 2 * Math.tan(cam.fov * Math.PI / 360) / h;       // praw – listwa po prawej
      const dx = praw ? b[2] - (w - mx) : b[0] - mx, dy = a[1] - (gora + Math.max(0, h - gora - dol - (a[3] - a[1])) / 2);
      tgt.addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(c.quaternion), dx * px).addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(c.quaternion), -dy * px);
    }
    return { tgt, pos: tgt.clone().add(dir) };
  }
  // v21 (część 2): cała listwa z uchwytami w kadrze, na komputerze i telefonie; cala – [x od, x do, y do] w układzie listwy
  function kadrCaly(st, k, v) {
    const w = canvasEl.clientWidth, h = canvasEl.clientHeight; if (!w || !h) return v;
    const [x0, x1, y1] = k.widok.cala, P = [0, 1, 2, 3, 4, 5, 6, 7].map(i => WR.localToWorld(kfToFf(st.kat, new THREE.Vector3(i & 1 ? x1 : x0, i & 2 ? y1 : y1 ? -84 : -56, i & 4 ? 26 - D.FACE : -22 - D.FACE), true)));
    const c = cam.clone(), tgt = v.tgt.clone(), dir = v.pos.clone().sub(v.tgt), gora = 52; c.aspect = w / h; c.updateProjectionMatrix();
    for (let i = 0; i < 12; i++) {
      c.position.copy(tgt).add(dir); c.lookAt(tgt); c.updateMatrixWorld(true);
      const a = obrys(P, c, w, h), d0 = dir.length(), px = d0 * 2 * Math.tan(cam.fov * Math.PI / 360) / h;
      dir.setLength(d0 * clamp(Math.max((a[2] - a[0]) / (w - 24), (a[3] - a[1]) / (h - gora - 14)), 0.7, 1.5));
      tgt.addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(c.quaternion), ((a[0] + a[2]) / 2 - w / 2) * px).addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(c.quaternion), -((a[1] + a[3]) / 2 - (gora + h - 14) / 2) * px);
    }
    return { tgt, pos: tgt.clone().add(dir) };
  }
  const widokKroku = (st, k) => { if (k.widok && k.widok.cala) return kadrCaly(st, k, viewFor(st, k.widok)); const ust = KADR && !!(k.odczyt || k.odczyt2), v = viewFor(st, k.widok, ust); return ust ? kadruj(st, k, v) : v; };
  function flyTo(v, dur) { camTw = { t0: performance.now(), dur: dur || 1400, p0: cam.position.clone(), q0: ctl.target.clone(), p1: v.pos, q1: v.tgt }; }

  // ---------- odtwarzanie ----------
  // słupki (16.12): krok może zmienić płytę na następną (k.scena: {front, bok, plyty, puszki}) – kolejny front, blenda albo pierwszy front narożnej
  let plytyKroku = [], odPlyty = [], plytaAkt = null;
  function ulozPlyty(scen) {
    plytaAkt = scen; setHighlights([]);
    F = Object.assign({}, F, { przezr: 0 }, scen.front || {});
    HM = scen.bok ? scen.bok.H : F.H;
    NAR = !!(scen.stoi && scen.bok && (MODELE[scen.bok.model] || {}).nar); ZNAKI = !!scen.znakiZPlyta;
    PLASKO = !scen.stoi && !!scen.bezFrontu;
    buildFront(); buildBok(scen.bok); ustawStoi(scen.stoi, scen.bok, scen.odwroc);
    // v99 (Pan Adam): narożna etap 2 – sama płyta pierwszego frontu leży płasko (bez frontu obok), z wywierconymi puszkami z etapu 1
    if (front && scen.bezFrontu) front.visible = false;
    // v106 (pkt 9): wnękowa – druga płyta w tej samej płaszczyźnie (front obok blendy przy prowadniku, blenda obok frontu przy puszkach)
    if (plytyDod) { WR.remove(plytyDod); plytyDod = null; }
    if (scen.plyty && scen.plyty.length) {
      plytyDod = new THREE.Group();
      scen.plyty.forEach(p => { const mt = [WOOD_EDGE, WOOD_EDGE, WOOD, WOOD_EDGE, WOOD_EDGE, WOOD_EDGE].map(x => Object.assign(x.clone(), { transparent: true, opacity: p.prz || 0.5, depthWrite: false }));
        const m = new THREE.Mesh(new THREE.BoxGeometry(p.W, 18, p.H), mt); m.position.set(p.x0 + p.W / 2, -9, p.z0 + p.H / 2); plytyDod.add(m);
        const ed = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xa88f66 })); ed.position.copy(m.position); plytyDod.add(ed); });
      WR.add(plytyDod);
    }
    puszkiStale = (scen.puszki || []).slice(); V21B = !!scen.v21;
  }
  E.zaladuj = function (scen) {
    pokazCanvas(true); KADR = !!scen.kadr; kadrAkt = null;
    plytyKroku = []; odPlyty = [];
    { let p = scen, od = 0; scen.kroki.forEach((k, i) => { if (k.scena) { p = Object.assign({}, scen, k.scena); od = i; } plytyKroku.push(p); odPlyty.push(od); }); }
    ulozPlyty(scen);
    bolce.forEach(o => LI.remove(o.g)); bolce = []; Object.keys(ub).forEach(id => LI.remove(ub[id])); ub = {};
    (scen.bolce || []).forEach(b => { const g = V.bolec(); LI.add(g); bolce.push({ g, x: b.x, y: b.y }); });
    zawiasy.forEach(z => WR.remove(z.g)); zawiasy = [];
    (scen.zawiasy || []).forEach(z => { const g = mZawias(); if (z.r) g.children.slice(0, 3).forEach((m, i) => { const f = z.r / 17.5; if (i === 1) m.scale.set(f, f, 1); else m.scale.set(f, 1, f); }); if (z.hak) g.rotation.y = Math.PI; WR.add(g); zawiasy.push({ g, u: z.u, v: z.v }); });
    if (plk) { LG.remove(plk.g); plk = null; }
    if (scen.plaskownik) { plk = mkPlk(); LG.add(plk.g); }
    if (plk2) { LG.remove(plk2.g); LG.remove(bolec2); plk2 = bolec2 = null; }
    if (scen.plk2) { plk2 = mkPlk(); LG.add(plk2.g); bolec2 = V.bolecBez(); bolec2.visible = false; LG.add(bolec2); }
    if (plk3) { LG.remove(plk3.g); plk3 = null; }
    if (scen.plk3) { plk3 = mkPlk(); LG.add(plk3.g); }
    steps = scen.kroki; states = [];
    let st = emptyState((scen.bolce || []).length);
    const st0 = clone(st);
    steps.forEach(k => { st = merge(st, k.stan || {}); if (k.stan && k.stan.zawiasy) st.zawiasy = k.stan.zawiasy.slice(); states.push(clone(st)); });
    E.st0 = st0; cur = -1;
    applyState(st0, st0, 1); rebuildMarks(0); clearFx(); setHighlights([]);
    const v = viewFor(st0, {}); cam.position.copy(v.pos); ctl.target.copy(v.tgt);
    return steps.length;
  };
  E.idz = function (i) {
    i = clamp(i, 0, steps.length - 1); cur = i;
    const a = i ? states[i - 1] : E.st0, b = states[i], k = steps[i];
    if (plytyKroku[i] !== plytaAkt) ulozPlyty(plytyKroku[i]);
    rebuildMarks(i); clearFx(); setHighlights([]);
    applyState(a, a, 1);
    const tools = [];
    holesOfStep(b, k).forEach(h => tools.push({ typ: "punch", u: h.u, v: h.v, h }));
    (k.frez || []).forEach(p => tools.push({ typ: "frez", u: p.u, v: p.v, r: p.r }));
    (k.wiertlo || []).forEach(p => tools.push({ typ: "wiertlo", u: p.u, v: p.v }));
    anim = { t0: performance.now(), dur: k.czas || 1600, a, b, k, tools, phase: 0, idx: 0, done: false };
    // v97 (Pan Adam): krok z bolcem / pinem / trzpieniem – najpierw zbliżenie na otwór listwy (k.zblizenie), potem widok ogólny (k.widok)
    if (k.zblizenie) { flyTo(viewFor(b, k.zblizenie), 1100); anim.powrot = { t: performance.now() + 1100 + (k.zblizenie.trzymaj || 1800), v: widokKroku(b, k) }; }
    else flyTo(widokKroku(b, k), 1300);
    kadrAkt = KADR && (k.odczyt || k.odczyt2) ? { b, k } : null;
    return i;
  };
  E.powtorz = () => E.idz(cur);
  E.biezacy = () => cur;

  function startEffects(an) {
    const { b, k } = an;
    setHighlights(k.podswietl); (k.rzedy || []).forEach(q => addRzad(b, q));
    (k.omijaj || []).forEach(p => otwEkr.push(Object.assign(() => WR.localToWorld(new THREE.Vector3(p.v, 0.5, p.u)), { r: 10 })));      // v21: miejsca (np. kreska ołówkiem), których podpisy nie zakrywają
    (k.otwory || []).forEach(h => {
      if (h.v21 || h.nak) { const p = kfToFf(b.kat, otwKF(b, h)); addRingFF(p.z, p.x, h.duzy ? 7 : 4.8, p.y + 0.6); addLabel(h.kod || (h.v21 ? h.v21.slice(2) : String(h.nak[0])), () => WR.localToWorld(p.clone()), "kod"); return; }
      if (h.u !== undefined) { addRingFF(h.u, h.v, h.r); if (h.kod) addLabel(h.kod, () => WR.localToWorld(new THREE.Vector3(h.v, 1, h.u)), "kod"); return; }
      addRingKF(h.x, h.y, h.duzy); if (h.kod) addLabel(h.kod, () => worldKF(h.x, h.y), "kod");
    });
    an.tools.filter(t => t.typ === "punch" && t.h.ff).forEach(t => { addRingFF(t.u, t.v, 4.8, t.h.w > 1 ? t.h.w + 0.3 : 0); if (t.h.kod) addLabel(t.h.kod, () => WR.localToWorld(new THREE.Vector3(t.v, Math.max(12, (t.h.w || 0) + 3), t.u)), "kod").strona = t.h.strona; });
    an.tools.filter(t => t.typ === "punch" && !t.h.ff).forEach(t => { addRingKF(t.h.x, t.h.y); if (t.h.kod) addLabel(t.h.kod, () => worldKF(t.h.x, t.h.y), "kod"); });
    [[k.odczyt && plk, b.plk.s], [k.odczyt2 && plk2, JOIN - ((b.plk2 || {}).s || 0)]].forEach(([on, s]) => { if (on) addRomb(s, bazaPlk(b, b.plk)); });
    const lab = v => typeof v === "object" ? v.html : "odczyt <b>" + v + "</b>";     // v73: dymek może pokazać obie nastawy (płaskownik + element)
    if (k.odczyt2 && plk2) addLabel(lab(k.odczyt2), () => LG.localToWorld(new THREE.Vector3(JOIN - b.plk2.s, -8, -D.FACE + SZ.T)), "odczyt");
    if (k.odczyt && plk) addLabel(lab(k.odczyt), () => LG.localToWorld(new THREE.Vector3(b.plk.s, -8, -D.FACE + SZ.T)), "odczyt");
    if (KADR && (k.odczyt || k.odczyt2)) labels.forEach(l => { if (l.el.classList.contains("odczyt")) { l.nad = punktyKadru(b, k); l.el.classList.add("nad"); } });
    (k.napisy || []).forEach(n => { const et = addLabel(n.t, () => n.kf ? worldKF(n.kf[0], n.kf[1]) : WR.localToWorld(new THREE.Vector3(n.v, n.w || 2, n.u)), n.cls || "napis"); et.poz = n.nad ? (n.nad < 0 ? "pod" : "nad") : n.bok || 0; et.bok = n.bok; });
    (k.linie || []).forEach(addLinia);
  }
  function stepAnim(now) {
    const an = anim; if (!an) return;
    if (an.powrot && now >= an.powrot.t) { flyTo(an.powrot.v, 1300); an.powrot = null; }
    if (an.done) return;
    const t = clamp((now - an.t0) / an.dur, 0, 1);
    if (an.phase === 0) {
      applyState(an.a, an.b, ease(t));
      if (t >= 1) { an.phase = 1; startEffects(an); an.t1 = now; }
      return;
    }
    if (an.idx >= an.tools.length) { punch.visible = frez.visible = wiertlo.visible = false; an.done = true; return; }
    const tl = an.tools[an.idx], T = tl.typ === "punch" ? 1000 : 1700, u = clamp((now - an.t1) / T, 0, 1);
    const obj = tl.typ === "punch" ? punch : tl.typ === "frez" ? frez : wiertlo;
    punch.visible = frez.visible = wiertlo.visible = false; obj.visible = true;
    const deep = tl.typ === "punch" ? 0 : tl.typ === "frez" ? -13 : -10;
    const y = u < 0.4 ? lerp(140, 0, ease(u / 0.4)) : u < 0.6 ? lerp(0, deep, (u - 0.4) / 0.2) : lerp(deep, 140, ease((u - 0.6) / 0.4));
    obj.position.set(tl.v, y, tl.u);
    if (tl.typ === "frez") { const f = (tl.r || 17.5) / 17.5; obj.children[0].scale.set(f, 1, f); }
    if (tl.typ !== "punch") obj.rotation.y = now / 40;
    if (u >= 0.5 && !tl.hit) {
      tl.hit = true;
      if (tl.typ === "punch") addMark(tl.u, tl.v); else if (tl.typ === "frez") addCup(tl.u, tl.v, tl.r); else addPilot(tl.u, tl.v);
    }
    if (u >= 1) { an.idx++; an.t1 = now; }
  }

  // ---------- start ----------
  function pokazCanvas(on) { if (canvasEl) canvasEl.style.display = on ? "" : "none"; if (labelsEl) labelsEl.style.display = on ? "" : "none"; }
  E.init = function (scena) {
    canvasEl = document.createElement("canvas"); canvasEl.dataset.silnik = "FRONTY_SILNIK";
    canvasEl.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block";
    labelsEl = document.createElement("div"); labelsEl.dataset.silnik = "FRONTY_SILNIK";
    labelsEl.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
    scena.appendChild(canvasEl); scena.appendChild(labelsEl);
    R = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    S = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(32, 1, 2, 14000);
    S.add(new THREE.HemisphereLight(0xffffff, 0x9a9088, 0.75));
    const sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(-700, 600, 900); S.add(sun);
    const sun2 = new THREE.DirectionalLight(0xffffff, 0.3); sun2.position.set(600, 300, -500); S.add(sun2);
    WR = new THREE.Group(); S.add(WR);
    LGW = new THREE.Group(); WR.add(LGW); LG = new THREE.Group(); LGW.add(LG);
    LI = new THREE.Group(); LG.add(LI); gL = V.listwa("L"); gP = V.listwa("P"); gP.position.x = V.OD.P; LI.add(gL); LI.add(gP);
    bolecPlk = V.bolecBez(); bolecPlk.visible = false; LG.add(bolecPlk);
    toolsG = new THREE.Group(); WR.add(toolsG); fxG = new THREE.Group(); WR.add(fxG);
    punch = mPunch(); frez = mFrez(); wiertlo = mWiertlo();
    [punch, frez, wiertlo].forEach(o => { o.visible = false; WR.add(o); });
    ctl = new THREE.OrbitControls(cam, canvasEl);
    ctl.enableDamping = true; ctl.dampingFactor = 0.12; ctl.minDistance = 40; ctl.maxDistance = 6000;
    ctl.addEventListener("start", () => { camTw = null; kadrAkt = null; if (anim) anim.powrot = null; });
    function size() { const w = canvasEl.clientWidth, h = canvasEl.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      if (kadrAkt) flyTo(widokKroku(kadrAkt.b, kadrAkt.k), 500); }       // v117: po zmianie wysokości okna (dłuższy tekst kroku) kadr liczony na nowo
    new ResizeObserver(size).observe(canvasEl); size();
    buildFront();
    (function loop(now) {
      requestAnimationFrame(loop);
      if (canvasEl.style.display === "none" || !canvasEl.clientWidth) return;
      if (camTw) {
        const u = ease(clamp((now - camTw.t0) / camTw.dur, 0, 1));
        cam.position.lerpVectors(camTw.p0, camTw.p1, u); ctl.target.lerpVectors(camTw.q0, camTw.q1, u);
        if (u >= 1) camTw = null;
      }
      stepAnim(now);
      const pulse = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin((now - clock0) / 180));
      hlCache.forEach(m => m.emissiveIntensity = pulse * m.userData.hl);
      RING_M.opacity = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin((now - clock0) / 140));
      ctl.update(); R.render(S, cam); placeLabels();
    })(performance.now());
  };
  E.pokaz = pokazCanvas;
  E.V21 = V;
  E.debug = () => ({ ub, LI, labels, obrys, plk, plk2, R, S, cam, ctl, LG, gL, gP, states, steps, F, zawiasy });
  // v78: audyt (test/audyt-zawiasy.js) – dla każdego kroku pozycje w układzie FF (u, v): punktowanie, frez, wiertło, kreski,
  // płaskowniki (romb, otwory przymiaru z modelu przy aktualnym stanie), stan trzpieni; plus strona sceny i zawiasy
  E.audyt = function () {
    const ff = (kat, x, y, z) => { const p = kfToFf(kat, new THREE.Vector3(x, y, z), true); return { u: p.z, v: p.x }; };
    const bolceFF = st => {      // widoczne bolce (listwa przy froncie: otwory U; przymiar: bolec na końcu listwy) w FF
      const out = [];
      if (!st.kat || !st.kat.on || st.kat.obok || st.kat.czesc === "brak") return out;
      bolce.forEach((b, i) => { if (st.bolce[i] && st.bolce[i].on) out.push(ff(st.kat, b.x, 0, -b.y)); });
      if (st.bolecPlk && st.bolecPlk.on) out.push(Object.assign(ff(st.kat, st.bolecPlk.x || V.GN.x, 5, -D.FACE - 4), st.bolecPlk.x ? {} : { r: V.GN.r, id: "U12" }));
      if (st.bolec2 && st.bolec2.on) out.push(Object.assign(ff(st.kat, JOIN - V.GN.x, 5, -D.FACE - 4), { r: V.GN.r, id: "U14" }));
      return out;
    };
    const plyty = st => {
      const out = [];
      [["plk", "prz", false], ["plk2", "prz2", true]].forEach(([pk, zk, lu]) => {
        const p = st[pk], z = st[zk] || {}; if (!p || !p.on || (pk === "plk2" && !plk2) || (pk === "plk" && !plk)) return;
        const X = x => lu ? JOIN - x : x, otw = {};
        ["O29", "O30"].forEach(kd => { const h = E.otworPrzymiara(kd, p.s, z.setv || 0); otw[kd] = ff(st.kat, X(h[0]), h[1], h[2]); });
        ["O15", "O16", "O17", "O18"].forEach(kd => { const h = E.otworRzedu(kd, p.s, z.setv || 0); otw[kd] = ff(st.kat, X(h[0]), h[1], h[2]); });
        const nak = {}; V.NR.slice(0, 4).forEach(h => V.RZEDY.forEach(r => { const w = kfToFf(st.kat, otwKF(st, { plk: pk, nak: [h, r] }), true); nak[h + "/" + r] = { u: w.z, v: w.x, wolny: V.wolny(h, r, { s: 0, setv: z.setv, baza: bazaPlk(st, p) }) }; }));
        out.push({ x: X(p.s), baza: bazaPlk(st, p), nak,
          nazwa: pk, s: p.s, setv: z.setv, kolki: !!p.kolki, romb: ff(st.kat, X(p.s), 0, 0), otw });
      });
      return out;
    };
    return { stoi: STOI, odw: ODW, H: F.H, W: F.W, Hb: HM, BOKX, zawiasy: zawiasy.map(z => ({ u: z.u, v: z.v })),
      kroki: steps.map((k, i) => ({ i, tekst: k.tekst, kat: states[i].kat, plyta: { H: (plytyKroku[i].front || F).H, Hb: plytyKroku[i].bok ? plytyKroku[i].bok.H : null, od: odPlyty[i] },
        punch: holesOfStep(states[i], k).map(h => ({ u: h.u, v: h.v, kod: h.kod })),
        frez: (k.frez || []).map(p => ({ u: p.u, v: p.v })), wiertlo: (k.wiertlo || []).map(p => ({ u: p.u, v: p.v })),
        linie: (k.linie || []).map(l => ({ u: l.u, czolo: !!l.czolo })), plyty: plyty(states[i]), plk3: plk3 && states[i].plk3 && states[i].plk3.on ? { x: states[i].plk3.s, u: ff(states[i].kat, states[i].plk3.s, 0, 0).u } : null, bolce: bolceFF(states[i]), bezListwy: states[i].kat.czesc === "brak", odczyt: k.odczyt ? "plk" : k.odczyt2 ? "plk2" : "", rzedy: k.rzedy || [], nak: (k.punktuj || []).filter(h => h.nak).map(h => ({ plk: h.plk, nak: h.nak })),
        // v21: bolce wkładane przez stan.ub (UB1 / UB2) na froncie oraz oznaczenia otworów listwy z tego kroku (x, y – układ listwy, y od krawędzi frontu)
        ub: states[i].kat.on && !states[i].kat.obok && states[i].kat.czesc !== "brak" ? Object.keys(states[i].ub || {}).filter(id => states[i].ub[id]).map(id => { const p = kfToFf(states[i].kat, otwKF(states[i], { v21: id }), true); return { id, u: p.z, v: p.x }; }) : [],
        znaki: (k.otwory || []).concat(k.punktuj || []).filter(h => h.x !== undefined && !h.kf3).map(h => ({ x: h.x, y: h.y, kod: h.kod || "" })), podswietl: k.podswietl || [] })) };
  };

  // ---------- pozycje otworów listwy kątowej z modelu (w układzie listwy) ----------
  // Na L: nazwy otworów z modelu. P jest lustrem L względem środka listwy: x_P = JOIN − x_L.
  const LH = D.L.holes;
  const byName = n => LH.filter(h => h.n === n).sort((a, b) => a.x - b.x);
  const L = {
    A: byName("A")[0], B: byName("B"),
    U6: byName("K100")[0], U7: byName("K142")[0], U8: byName("K200")[0], U5: byName("T-HK")[0], U2: byName("PL")[0],
    HK: byName("HK"), XS: byName("XS"),
    UB1: byName("UB").slice(-1)[0], UB2: byName("UB")[2], UB3: byName("UB")[1], UB4: byName("UB")[0], O2: byName("AM")[0], W34: byName("M"), U12: byName("PL"), U34: byName("PM"),     // v82: zawias Ø26 (O2, W3 W4, trzpienie U3 U4) i 79T8500 (trzpienie U1 U2)
  };
  E.otwor = function (nazwa, czesc) {      // → [{x, y, r}] w układzie listwy dla końca L albo P
    const src = L[nazwa]; if (!src) return [];
    const arr = Array.isArray(src) ? src : [src];
    return arr.map(h => ({ x: czesc === "P" ? JOIN - h.x : h.x, y: h.y, r: h.r }));
  };
  E.JOIN = JOIN; E.BOKX = BOKX;
  // 12.12: otwór elementu uzupełniającego (ząb prowadnika krzyżowego) w układzie listwy, gdy romb płaskownika stoi na s, a przymiar (wariant A) na kresce setv
  E.otworPrzymiara = function (kod, s, setv) {
    const i = SZ.TAB_TXT.findIndex(t => t[0] === kod); if (i < 0) return null;
    const h = SZ.TAB_HOLES[{ O29: 0, O30: 1, O31: 2, O32: 3 }[kod]];
    const X = SZ.B + setv - SZ.KL + h[0], Y = SZ.EDGE_A + h[1];
    return [s + SZ.W / 2 - Y, X + D.END, -D.FACE + SZ.T + SZ.PT];
  };
  // v73: otwór z rzędu O15–O28 czarnego elementu (wymiar d od krawędzi przy elemencie na 0: 5, 16, 37, 69 …) – prowadnik prosty
  E.otworRzedu = function (kod, s, setv) {
    const i = ["O15", "O16", "O17", "O18", "O19", "O20", "O21", "O22", "O23", "O27", "O28"].indexOf(kod); if (i < 0) return null;
    const X = SZ.B + setv - SZ.KL + SZ.P_HOLES[i], Y = SZ.EDGE_A + SZ.P_YH;
    return [s + SZ.W / 2 - Y, X + D.END, -D.FACE + SZ.T + SZ.PT];
  };
  window.FRONTY_SILNIK = E;
})();
