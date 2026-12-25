// Przymiar AKTUALNY v21: listwa 1L + 1P, uchwyt z blaszką i pokrętłem, płaskownik T, nakładka czarna, bolce POM.
//
// UKŁAD PRZYRZĄDU (wszystkie współrzędne otworów poniżej):
//   x – wzdłuż listwy, 0 = koniec 1L, 686 = koniec 1P; y – 0 = krawędź listwy z liniałem (ZERO 1, krawędź boku),
//   listwa ma y −55…0, płaskownik wychodzi na y > 0; z – 0 = wierzch listwy (lico boku), w górę.
// Karty produkcyjne: y listwy = −(wymiar od liniału), x listwy 1P = 325 + X karty.
window.PRZYMIAR_V21 = (function () {
  "use strict";
  const G = /*DANE*/;
  const V = { DANE: G, GN: { x: 7, z: -5, r: 3 }, JOIN: 686, X_BOK: 66, Z: { nak: 18, plk: 6, listwa: 0 }, OD: { L: G.listwy.L.od, P: G.listwy.P.od } };

  // ---------- otwory listwy: "L:O1", "P:UB3" … → {x, y, z, r} ----------
  V.otwory = {};
  ["L", "P"].forEach(s => G.listwy[s].otwory.forEach(([k, x, y, r]) => { if (r > 0) V.otwory[s + ":" + k] = { x: x + V.OD[s], y: -y, z: 0, r }; }));
  V.otwor = id => V.otwory[id] || null;

  // ---------- otwory nakładki ----------
  // h – numer z graweru (5, 16, 37 … 261), rzad – −16 | 0 | 16; p = {s, setv, obr, baza}
  //   s – położenie osi płaskownika na listwie (odczyt przez romb), setv – nastawa nakładki na liniale płaskownika
  //   (0 = początek nakładki w linii krawędzi boku), obr – nakładka obrócona o 180°, baza – 66 z listwą, 54 bez listwy.
  V.NR = G.nakl.h; V.RZEDY = G.nakl.y.map(y => y - G.nakl.sz / 2); V.POL_NAK = G.nakl.sz / 2; V.DL_NAK = G.nakl.dl;
  V.otworNak = function (h, rzad, p) {
    if (V.NR.indexOf(h) < 0 || V.RZEDY.indexOf(rzad) < 0) return null;
    const o = p.obr ? -1 : 1;
    return { x: (p.s || 0) - o * rzad, y: (p.setv || 0) + (p.obr ? V.DL_NAK - h : h), z: V.Z.nak, r: G.nakl.r };
  };
  V.zakres = baza => ({ min: 54 - (baza || 66), max: 254 - (baza || 66) });      // nastawy nakładki od–do
  // czy punktak przejdzie na wylot: rząd 0 – przez romb i szczeliny płaskownika (przerwa 191–195), rzędy ±16 – obok płaskownika, nie nad listwą
  V.wolny = function (h, rzad, p) {
    const q = V.otworNak(h, rzad, p); if (!q) return false;
    const X = (p.baza || 66) + q.y, r = 2;
    if (rzad !== 0) return X - r >= (p.baza === 54 ? 54 : 66);
    return G.plask.okna.some(k => { const xs = k.map(a => a[0]), a = Math.min(...xs), b = Math.max(...xs), zapas = b - a < 20 ? 2 : 0; return X - r >= a + zapas - 0.01 && X + r <= b - zapas + 0.01; });
  };

  // ---------- materiały (wspólne dla obu silników i opisu) ----------
  const std = (c, m, r) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
  const M = {
    alu: std(0xd4d8dd, 0.3, 0.5), alu2: std(0xb9bfc6, 0.35, 0.45), pom: std(0x34352f, 0, 0.58), pomarancz: std(0xff8227, 0, 0.5),
    stal: std(0x8b929a, 0.7, 0.35), mosiadz: std(0xc9a350, 0.6, 0.38), nikiel: std(0xc4c8ce, 0.6, 0.35),
    kr: new THREE.LineBasicMaterial({ color: 0x30343a }), krPom: new THREE.LineBasicMaterial({ color: 0x5d5f57 }),
  };
  V.MAT = M;

  // ---------- pomocnicze: bryły z konturów ----------
  const N = 14;       // odcinków na okrąg otworu Ø4–5 (na telefonie gładko, a lekko)
  const wiel = pts => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s; };
  const pr = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const kolo = (x, y, r) => { const p = new THREE.Path(); for (let i = 0; i <= N; i++) { const a = -2 * Math.PI * i / N, c = 1 / Math.cos(Math.PI / N) * 0.5 + 0.5; const X = x + r * c * Math.cos(a), Y = y + r * c * Math.sin(a); i ? p.lineTo(X, Y) : p.moveTo(X, Y); } return p; };
  const okno = pts => { const p = new THREE.Path(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
  // warstwa: kontur z otworami od z0 do z1; kraw – [dół, góra] rysowane krawędzie
  function warstwa(grp, pts, otw, z0, z1, mat, linie, kraw) {
    const sh = wiel(pts); otw.forEach(o => sh.holes.push(o));
    const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false, curveSegments: N }); g.translate(0, 0, z0);
    grp.add(new THREE.Mesh(g, mat));
    if (!linie) return;
    const v = [], k = kraw || [1, 1], c = [pts].concat(otw.map(o => o.getPoints().slice(0, -1).map(p => [p.x, p.y])));
    c.forEach((q, n) => q.forEach((a, i) => { const b = q[(i + 1) % q.length];
      if (k[0] && !n) v.push(a[0], a[1], z0, b[0], b[1], z0);
      if (k[1]) v.push(a[0], a[1], z1, b[0], b[1], z1);
      if (!n && q.length <= 8) v.push(a[0], a[1], z0, a[0], a[1], z1); }));
    const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); grp.add(new THREE.LineSegments(e, linie));
  }
  // walec wzdłuż z (os "z") albo wzdłuż x (os "x")
  function walec(grp, r0, r1, a, b, p, q, mat, os, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, b - a, seg || 24), mat);
    if (os === "x") { m.rotation.z = -Math.PI / 2; m.position.set((a + b) / 2, p, q); } else { m.rotation.x = Math.PI / 2; m.position.set(p, q, (a + b) / 2); }
    grp.add(m); return m;
  }
  const pamiec = {}, raz = (k, f) => pamiec[k] || (pamiec[k] = f());
  function naklejka(grp, x0, y0, w, h, z, mat) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x0 + w / 2, y0 + h / 2, z); m.renderOrder = 2; grp.add(m); return m;
  }
  const matGr = o => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, o));

  // ---------- LISTWA 1L / 1P (55 × 10, rowek 6 × 5 od spodu, zakładka) ----------
  V.listwa = function (strona) {
    const L = G.listwy[strona], grp = new THREE.Group(), lewa = strona === "L", dl = L.dl;
    const kontur = (a, b) => { const p = [[a, -55], [b, -55], [b, 0]]; L.nac.filter(x => x > a && x < b).sort((x, y) => y - x).forEach(x => p.push([x + 1, 0], [x, -1], [x - 1, 0])); p.push([a, 0]); return p; };
    const dz = (a, b, y0, y1) => L.otwory.filter(([, x, y, r]) => r > 0 && x > a && x < b && y > y0 && y < y1).map(([, x, y, r]) => kolo(x, -y, r))
      .concat(L.romby.filter(([x, y]) => x > a && x < b && y > y0 && y < y1).map(([x, y, p]) => okno([[x - p, -y], [x, -y + p], [x + p, -y], [x, -y - p]])));
    const d0 = lewa ? 0 : 35, g1 = lewa ? 325 : dl;                                   // zakładka: 1L ma dół do końca, 1P ma górę od początku
    const pas = kontur(d0, dl).filter(p => p[1] > -55);                                // pas przy liniale z nacięciami
    warstwa(grp, [[d0, -25], [dl, -25]].concat(pas), dz(d0, dl, 0, 25), -10, -5, M.alu, M.kr, [1, 0]);
    warstwa(grp, pr(d0, -55, dl, -31), dz(d0, dl, 31, 55), -10, -5, M.alu, M.kr, [1, 0]);
    warstwa(grp, kontur(d0, dl), dz(d0, dl, 0, 55), -5, -4, M.alu, M.kr, [0, lewa ? 1 : 0]);
    warstwa(grp, kontur(0, g1), dz(0, g1, 0, 55), -4, 0, M.alu, M.kr, [lewa ? 0 : 1, 1]);
    L.otwory.filter(o => o[3] < 0).forEach(([, x, y, r]) => walec(grp, -r, -r, -4, 0, x, -y, M.alu, "z", 18));      // wypustki zakładki
    // gniazdo bolca bez łba (U12 na 1L, U14 na 1P): w krawędzi z podziałką, 7 mm od końca, na środku grubości listwy (5 pod wierzchem), Ø5,1 z pogłębieniem Ø7,2
    [[3.6, 0.03, M.gn1 || (M.gn1 = new THREE.MeshBasicMaterial({ color: 0x8d949b }))], [2.55, 0.05, M.gn2 || (M.gn2 = new THREE.MeshBasicMaterial({ color: 0x24282d }))]].forEach(([r, y, mt]) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), mt); m.rotation.x = -Math.PI / 2; m.position.set(lewa ? V.GN.x : dl - V.GN.x, y, V.GN.z); grp.add(m); });
    const s = new THREE.Group(); grp.add(s); grp.userData.sruby = s;
    if (!lewa) L.otwory.filter(o => /^M4/.test(o[0])).forEach(([, x, y]) => { walec(s, 4.45, 4.45, -0.3, 0.02, x, -y, M.stal, "z", 24); walec(s, 1.5, 1.5, 0.02, 0.05, x, -y, M.kr2 || (M.kr2 = new THREE.MeshBasicMaterial({ color: 0x24282d })), "z", 6); });
    // grawer: maska wyrysowana z graweru modelu v21 (zbuduj_v21.py)
    const mt = raz("gr" + strona, () => { const t = new THREE.Texture(), im = new Image(); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
      const m = matGr({ color: 0x0f1b25, alphaMap: t, visible: false }); im.onload = () => { t.image = im; t.needsUpdate = true; m.visible = true; m.needsUpdate = true; }; im.src = G.grawer[strona]; return m; });
    naklejka(grp, 0, -55, dl, 55, 0.03, mt);
    return grp;
  };
  V.odslonMaty = () => ["grL", "grP"].every(k => pamiec[k] && pamiec[k].visible);

  // ---------- grawer płaskownika, uchwytu i nakładki (rysowany jak w modelu v21) ----------
  function tabliczka(x, y, w, h, px, rys) {
    const c = document.createElement("canvas"); c.width = Math.round(w * px); c.height = Math.round(h * px);
    const g = c.getContext("2d"), a = c.width, b = c.height; g.setTransform(a / w, 0, 0, -b / h, -x * a / w, b + y * b / h);
    const napis = (t, u, v, size, kol) => { g.save(); g.translate(u, v); g.scale(1, -1); g.font = "bold " + size + "px Arial"; g.fillStyle = kol; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 0, 0); g.restore(); };
    const linia = (x0, y0, x1, y1, gr, kol) => { g.strokeStyle = kol; g.lineWidth = gr; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    rys(g, napis, linia); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return matGr({ map: t });
  }
  const CIEMNY = "#122b3b", JASNY = "#f7fcff", MIETA = "#61e1c4", KRZ = [37, 229];
  const grT = () => raz("T", () => tabliczka(0, -12, 341, 24, 11, (g, napis, linia) => {
    for (let d = 0; d <= 260; d++) { const t = d % 10 === 0 ? 4.6 : d % 5 === 0 ? 3.3 : 1.9, w = d % 5 ? 0.15 : 0.26;
      linia(66 + d, -12, 66 + d, -12 + t, w, CIEMNY); linia(54 + d, 12, 54 + d, 12 - t, w, CIEMNY);
      if (!(d % 10)) { napis(d, 66 + d, -5.7, 2.7, CIEMNY); napis(d, 54 + d, 5.7, 2.7, CIEMNY); } }
    napis("03   /   T", 12, 7, 3, CIEMNY); }));
  const grU = () => raz("U", () => tabliczka(-6, -26, 60, 52, 9, (g, napis) => { napis("04   /   V21", 33, 19.5, 4.4, JASNY); napis("POM", 33, -19.5, 3.6, JASNY); }));
  const grN = () => raz("N", () => tabliczka(0, -26, 266, 52, 11, (g, napis, linia) => {
    V.NR.forEach(d => { const k = KRZ.indexOf(d) >= 0; napis(d, d, 22.35, 3.65, k ? MIETA : JASNY);
      V.RZEDY.forEach(r => { const a = k && r !== 0; g.beginPath(); g.arc(d, r, 2.8, 0, 2 * Math.PI); g.lineWidth = a ? 0.55 : 0.23; g.strokeStyle = a ? MIETA : "#b2c4cd"; g.stroke(); }); });
    V.RZEDY.forEach(r => napis(r === 0 ? "0" : r < 0 ? "−16" : "+16", 53, r, 3.25, JASNY));
    KRZ.forEach(d => { [-16, 16].forEach(r => linia(d, r * 0.75, d, r * 0.32, 0.28, MIETA)); napis("PROWADNIK KRZYŻOWY", d, -22, 2.55, MIETA); });
    napis("13    /    52 × 15", 133, -22, 3.3, JASNY); }));

  // ---------- części zestawu na płaskowniku – układ modelu v21: X w głąb boku, Y wzdłuż listwy (odwrotnie do x), Z w górę ----------
  function plaskownikT() {
    const g = new THREE.Group(), P = G.plask, o = () => P.kola.map(([x, y, r]) => kolo(x, y - 12, r)).concat(P.okna.map(k => okno(k.map(q => [q[0], q[1] - 12]))));
    warstwa(g, [[0, -12], [69, -12], [69, -9], [341, -9], [341, 9], [69, 9], [69, 12], [0, 12]], o(), 0, 3, M.alu, M.kr, [1, 0]);
    warstwa(g, pr(0, -12, 341, 12), o(), 3, 6, M.alu, M.kr);
    naklejka(g, 0, -12, 341, 24, 6.03, grT()); return g;
  }
  function uchwyt() {
    const g = new THREE.Group(), L = M.krPom, zn = () => [kolo(27, 0, 2.25)];
    warstwa(g, pr(-1, -26, 11, 26), [], -10, -3, M.pom, L); warstwa(g, pr(-6, -26, 11, 26), [], -3, 0, M.pom, L);
    warstwa(g, [[-6, -26], [54, -26], [54, -12], [0, -12], [0, 12], [54, 12], [54, 26], [-6, 26]], [], 0, 6, M.pom, L);
    warstwa(g, pr(-6, -26, 54, 26), zn(), 6, 18, M.pom, L);
    warstwa(g, pr(-6, -26, 54, 26), [], -13, -10, M.alu2, M.kr); warstwa(g, pr(-6, -26, -1, 26), [], -10, -3, M.alu2, M.kr);      // blaszka: podstawa, ścianka, wypustek w rowek
    warstwa(g, pr(35, -26, 40, 26), [], -10, -5.5, M.alu2, M.kr);
    [17, 37].forEach(x => walec(g, 4, 4, 17.7, 18.02, x, 0, M.stal));
    [-18, 18].forEach(y => { walec(g, 5, 5, 18, 19, 5, y, M.nikiel); walec(g, 2, 2, 19, 19.03, 5, y, M.kr2 || (M.kr2 = new THREE.MeshBasicMaterial({ color: 0x24282d })), "z", 16); });
    const p = new THREE.Group(); walec(p, 6, 6, -15, -9, 0, -6.5, M.pomarancz, "x", 20); walec(p, 2.5, 2.5, -9, 11, 0, -6.5, M.pomarancz, "x", 16); g.add(p); g.userData.pokretlo = p;
    naklejka(g, -6, -26, 60, 52, 18.03, grU()); return g;
  }
  function nakladka() {        // X 0…266 od przodu nakładki
    const g = new THREE.Group(), L = M.krPom, NK = G.nakl, rz = f => { const o = []; V.NR.forEach(h => V.RZEDY.forEach(r => { if (f(r)) o.push(kolo(h, r, NK.r)); })); return o; };
    warstwa(g, pr(0, -26, 266, -12.1), rz(r => r < 0), 3, 6.2, M.pom, L, [1, 0]); warstwa(g, pr(0, 12.1, 266, 26), rz(r => r > 0), 3, 6.2, M.pom, L, [1, 0]);
    warstwa(g, pr(0, -26, 266, 26), rz(() => 1), 6.2, 18, M.pom, L);
    const bl = f => V.NR.filter(h => h > 18 && h < 260).map(h => kolo(h, f, 2));
    // blaszki 246 × 16,5 × 2; otwory 16 i 261 wypadają na ich końcach – tam półokrągłe wycięcia
    const luk = (cx, cy, x, znak) => { const c = Math.acos((x - cx) / 2 * znak), o = []; for (let i = 0; i <= 10; i++) { const t = c + (2 * Math.PI - 2 * c) * i / 10; o.push([cx + znak * 2 * Math.cos(t), cy + znak * 2 * Math.sin(t)]); } return o; };
    [[-26, -9.5, -16], [9.5, 26, 16]].forEach(([y0, y1, f]) => warstwa(g, [[16, y0], [262, y0]].concat(luk(261, f, 262, 1).reverse(), [[262, y1], [16, y1]], luk(16, f, 16, -1).reverse()), bl(f), 1, 3, M.alu2, M.kr));
    NK.mufy.forEach(([x, y]) => { walec(g, 2.75, 2.75, 18, 18.58, x, y - 26, M.mosiadz, "z", 18); walec(g, 1.5, 1.5, 18.58, 18.61, x, y - 26, M.stal, "z", 12); });
    const d = new THREE.Group(); NK.dociski.forEach(([x, y]) => { walec(d, 3.55, 3.55, 18, 18.3, x, y - 26, M.mosiadz, "z", 18); walec(d, 2, 2, 18.3, 22, x, y - 26, M.pomarancz, "z", 14); walec(d, 6, 6, 22, 25.5, x, y - 26, M.pomarancz, "z", 20); });
    g.add(d); g.userData.dociski = d;
    naklejka(g, 0, -26, 266, 52, 18.03, grN()); return g;
  }
  // bolec POM: czop Ø5 × 18 (8 mm pod spodem listwy), łeb Ø20 × 8; oś z, z = 0 na wierzchu listwy
  // bolec bez łba = kołek pod półkę (Pan Adam 25.12): Ø5 z obu stron, w środku kołnierz Ø7 × 2 schowany w wejściu gniazda; wystaje 10; oś y (w głąb boku), y = 0 na krawędzi z podziałką
  V.bolecBez = function () { const g = new THREE.Group(), w = (r0, r1, a, b) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, b - a, 24), M.stal); m.position.y = (a + b) / 2; g.add(m); };
    w(2, 2.5, -11, -10.5); w(2.5, 2.5, -10.5, -2); w(3.5, 3.5, -2, 0); w(2.5, 2.5, 0, 9.5); w(2.5, 2, 9.5, 10); return g; };
  V.bolec = function () { const g = new THREE.Group(); walec(g, 2.5, 2.5, -18, 0, 0, 0, M.pom, "z", 18); walec(g, 10, 10, 0, 7, 0, 0, M.pom, "z", 32); walec(g, 10, 9, 7, 8, 0, 0, M.pom, "z", 32); return g; };

  // ---------- zestaw: uchwyt + płaskownik T + nakładka; początek układu na osi płaskownika, y = 0 na krawędzi boku, z = 0 na licu boku ----------
  // klon – ta sama geometria w każdym zestawie (jedna w pamięci); materiał podświetlenia zakładany osobno na siatkach klona
  V.zestaw = function () {
    const g = new THREE.Group(), w = new THREE.Group(); w.matrixAutoUpdate = false; w.matrix.set(0, -1, 0, 0, 1, 0, 0, -66, 0, 0, 1, 0, 0, 0, 0, 1); g.add(w);
    const kop = (k, f) => { const o = raz("cz" + k, f).clone(true); w.add(o); return o; };
    const plk = kop("T", plaskownikT), uch = kop("U", uchwyt), nak = new THREE.Group(), nk = raz("czN", nakladka).clone(true);
    nk.position.x = -133; nak.add(nk); w.add(nak);
    const Z = { g, w, plk, uch, nak, stan: null };
    // {setv, obr (0…1), baza (66 | 54), nak: czy nakładka widoczna, uchwyt: czy uchwyt widoczny}
    Z.ustaw = function (o) {
      const baza = o.baza || 66, X0 = baza + (o.setv || 0); Z.stan = Object.assign({}, o, { baza, X0 });
      w.matrix.elements[13] = -baza; w.matrixWorldNeedsUpdate = true;
      nak.position.set(X0 + 133, 0, Math.sin(Math.PI * (o.obr || 0)) * 40); nak.rotation.z = Math.PI * (o.obr || 0);
      nak.visible = o.nak !== false && o.nak !== 0; uch.visible = o.uchwyt !== false && o.uchwyt !== 0;
    };
    Z.ustaw({}); return Z;
  };
  // części pojedyncze do opisu przyrządu (układ modelu v21; nakładka od X 0)
  V.czesc = k => ({ T: plaskownikT, U: uchwyt, N: nakladka }[k])();
  return V;
})();
