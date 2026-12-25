// Silnik 3D aplikacji „Przymiar – ustawienia”.
// Jeden silnik dla wszystkich scenariuszy: scenariusz to lista kroków (dane), każdy krok zmienia STAN
// (pozycja listwy, płaskowniki, piny, bolec, przymiar) i ma EFEKTY (podświetlenie, migające otwory, punktak).
// Modele przyrządu pochodzą z js/modele.js (wygenerowane ze strony złożenia – nie rysujemy ich od nowa).
//
// Układy współrzędnych:
//  LF – układ listwy (jak w zlozenie.html): X wzdłuż listwy (0 = koniec L, 686 = koniec P),
//       Y = głębokość (0 = przednia krawędź boku, + w głąb szafki), Z prostopadle do boku (lico boku Z = 8).
//  CF – układ szafki: X = wysokość od spodu korpusu, Y = głębokość, Z = szerokość (bok I: Z −10…8, bok II po drugiej stronie).
//  root (three.js) obraca CF tak, żeby wysokość była „w górę”.
(function () {
  "use strict";
  const D = window.PRZYMIAR_D, SZ = D.SZ;
  const JOIN = D.JOIN;                       // 686 – długość złożonej listwy
  const FACE_Z = -D.FACE;                    // 8 – lico boku w układzie listwy
  const PLK_TOP = FACE_Z + SZ.T;             // 18 – wierzch płaskownika
  const ORANGE = 0xf07a1a;

  const E = {};
  let R, S, cam, ctl, root, LG, gL, gP, cab = {}, marksG, labelsEl;
  let plk = [], pins = [], bolec, punch, rings = [];
  let K = { H: 720, Dg: 510, Wi: 564 };     // korpus: wysokość, głębokość boku, światło między bokami
  let steps = [], states = [], cur = -1, anim = null, hl = new Set(), labels = [], camTw = null;
  let clock0 = performance.now();

  // ---------- materiały ----------
  const WOOD = new THREE.MeshStandardMaterial({ color: 0xe9d7b8, roughness: 0.85, metalness: 0 });
  const WOOD_EDGE = new THREE.MeshStandardMaterial({ color: 0xd2b98f, roughness: 0.9 });
  const WOOD_FADE = new THREE.MeshStandardMaterial({ color: 0xe9d7b8, roughness: 0.85, transparent: true, opacity: 0.18, depthWrite: false });
  const STEEL = new THREE.MeshStandardMaterial({ color: 0xb9bec5, metalness: 0.75, roughness: 0.3 });
  const PIN_M = new THREE.MeshStandardMaterial({ color: 0xb08d3a, metalness: 0.5, roughness: 0.35 });
  const RING_M = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.95, depthTest: false });
  const MARK_M = new THREE.MeshBasicMaterial({ color: 0x222222 });
  const MARK_R = new THREE.MeshBasicMaterial({ color: ORANGE });

  // ---------- pomocnicze ----------
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clone = o => JSON.parse(JSON.stringify(o));
  function merge(a, b) {                    // głębokie łączenie stanu (tablice po indeksach)
    if (b === undefined) return a;
    if (Array.isArray(b)) { const r = Array.isArray(a) ? a.slice() : []; b.forEach((v, i) => { if (v !== null && v !== undefined) r[i] = merge(r[i], v); }); return r; }
    if (b && typeof b === "object") { const r = Object.assign({}, a || {}); Object.keys(b).forEach(k => r[k] = merge(r[k], b[k])); return r; }
    return b;
  }

  // ---------- części kupne (z zlozenie.html: śruba M4 z nakrętką motylkową, pin bazy) ----------
  function mScrew() {
    const g = new THREE.Group(), zt = PLK_TOP;
    const cz = (geo, z, mat) => { const m = new THREE.Mesh(geo, mat || STEEL); m.rotation.x = Math.PI / 2; m.position.z = z; g.add(m); return m; };
    cz(new THREE.CylinderGeometry(3.95, 2, 2.2, 32), zt - 1.05);
    cz(new THREE.CylinderGeometry(1.95, 1.95, 27.8, 20), zt - 2.2 - 13.9);
    cz(new THREE.CylinderGeometry(4.5, 4.5, 0.8, 28), -0.4);
    cz(new THREE.CylinderGeometry(3.4, 4.0, 5.5, 24), -0.8 - 2.75);
    [-1, 1].forEach(sg => {
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(5.5, 0); sh.quadraticCurveTo(8.5, 0.5, 8.2, 4.5); sh.quadraticCurveTo(7.8, 8.6, 4.8, 8.2); sh.lineTo(0, 5.5); sh.lineTo(0, 0);
      const ge = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false, curveSegments: 10 }); ge.translate(0, 0, -0.8);
      const w = new THREE.Mesh(ge, STEEL); w.scale.x = sg; w.position.set(sg * 2.6, 0, -0.8); w.rotation.set(-Math.PI / 2, 0, 0); g.add(w);
    });
    g.position.y = D.END + 14; return g;
  }
  function mPin() {
    const g = new THREE.Group();
    const cz = (r, z0, z1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1 - z0, 28), PIN_M); m.rotation.x = Math.PI / 2; m.position.z = (z0 + z1) / 2; g.add(m); };
    cz(2.45, -2, PLK_TOP); cz(4, PLK_TOP, PLK_TOP + 10);
    return g;
  }
  // bolec – stalowa podpórka Ø5 z kołnierzykiem, wkładana od środka kąta w cienkie ramię (oś wzdłuż Y)
  // ⚠ otworów bolca (U12–U15) nie ma jeszcze w modelu listwy kątowej – bolec rysowany osobno w miejscu z tabeli ustawień.
  function mBolec() {
    const g = new THREE.Group();
    const c = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 16, 24), STEEL); c.position.y = 2; g.add(c);
    const k = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 1.2, 24), STEEL); k.position.y = -6; g.add(k);
    return g;
  }
  function mPunch() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 100, 24), new THREE.MeshStandardMaterial({ color: 0x5c6168, metalness: 0.6, roughness: 0.35 }));
    body.rotation.x = Math.PI / 2; body.position.z = 18 + 50; g.add(body);
    const knurl = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 40, 12), new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.6 }));
    knurl.rotation.x = Math.PI / 2; knurl.position.z = 18 + 50; g.add(knurl);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 18, 24), STEEL); cone.rotation.x = -Math.PI / 2; cone.position.z = 9; g.add(cone);
    return g;   // czubek w z = 0
  }

  // ---------- szafka ----------
  function boxCF(x0, y0, z0, x1, y1, z1, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0xa88f66, transparent: true, opacity: 0.8 }));
    m.add(e); return m;
  }
  function buildCabinet() {
    if (cab.g) root.remove(cab.g);
    const g = new THREE.Group(), { H, Dg, Wi } = K, z1 = FACE_Z, z2 = FACE_Z + Wi;
    cab.s1 = boxCF(0, 0, z1 - 18, H, Dg, z1, WOOD);
    cab.s2 = boxCF(0, 0, z2, H, Dg, z2 + 18, WOOD);
    cab.bot = boxCF(0, 0, z1, 18, Dg, z2, WOOD_EDGE);
    cab.top = boxCF(H - 18, 0, z1, H, Dg, z2, WOOD_EDGE);
    [cab.s1, cab.s2, cab.bot, cab.top].forEach(m => g.add(m));
    buildMebel(g);
    cab.g = g; root.add(g);
  }
  // 17.12 (szuflady, pkt 8): wybrany mebel – nóżki, listwa pochwytu, słupek (drzwi nad szufladami, półka), fronty szuflad i drzwi.
  // K.mebel (js/app.js): {typ: "zew" | "wew" | "dwa", szafka: "klas" | "uch" | "poch" | "slup", H, razem, sd, cof, fronty}; bez K.mebel – sam korpus
  const DUCH = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.4, depthWrite: false });
  const NOGA = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.7 });
  function buildMebel(g) {
    cab.fr = null; const M = K.mebel; if (!M) return;
    const { H, Dg, Wi } = K, z0 = FACE_Z - 18, z3 = FACE_Z + Wi + 18, G = M.sz != null ? M.sz : 3, GF = 18, wew = M.typ !== "zew";
    [[40, z0 + 45], [40, z3 - 75], [Dg - 70, z0 + 45], [Dg - 70, z3 - 75]].forEach(([y, z]) => g.add(boxCF(-100, y, z, 0, y + 30, z + 30, NOGA)));
    const wyst = M.szafka === "poch" && M.razem ? Math.max(0, M.sd + M.razem - H) : 0;
    if (M.szafka === "poch") { const hp = Math.max(70, wyst + 32); g.add(boxCF(H, 0, z0, H + 18, 38, z3, WOOD_EDGE)); g.add(boxCF(H + 18, 20, z0, H + hp, 38, z3, WOOD_EDGE)); }
    const fr = new THREE.Group(), panel = (x0, x1, y0, a, b) => fr.add(boxCF(x0, y0, a, x1, y0 + GF, b, DUCH));
    let x = (wew ? 18 : 0) + M.sd; const cof = wew ? Math.max(0, (M.cof || 0) - GF) : 0;
    (M.fronty || []).forEach((h, k) => { if (wew) panel(x, x + h, cof, FACE_Z + 3, FACE_Z + Wi - 3); else panel(x, x + h, -GF - 1, z0 + 2, z3 - 2); x += h + (M.szczeliny && M.szczeliny[k] != null ? M.szczeliny[k] : G); });
    if (M.szafka === "slup") {
      if (wew) g.add(boxCF(x - G, 30, FACE_Z, x - G + 18, Dg, FACE_Z + Wi, WOOD_EDGE));
      if (M.typ !== "dwa" && H - 2 - x > 60) panel(x + (wew ? 18 : 0), H - 2, -GF - 1, z0 + 2, z3 - 2);
    }
    if (M.typ === "dwa") fr.add(boxCF(2, -598, z3 - 20, wyst ? H + wyst : H - 2, -1, z3 - 2, DUCH));      // drzwi otwarte, zawiasy po lewej
    cab.fr = fr; fr.visible = false; g.add(fr);
  }
  function fadeSide(bok) {    // bok, przy którym pracujemy – pełny; drugi przezroczysty, żeby nie zasłaniał
    cab.s1.material = bok === 2 ? WOOD_FADE : WOOD;
    cab.s2.material = bok === 1 ? WOOD_FADE : WOOD;
    cab.top.material = cab.bot.material = WOOD_EDGE;
  }

  // ---------- płaskownik z modelu ----------
  function mkPlk() {
    const DR = makeDrawerRuler(SZ, R), g = new THREE.Group(), inner = new THREE.Group();
    inner.matrixAutoUpdate = false;
    inner.matrix.set(0, -1, 0, SZ.W / 2, 1, 0, 0, D.END, 0, 0, 1, -D.FACE, 0, 0, 0, 1);
    inner.add(DR.W); g.add(inner);
    [-11, 11].forEach(dx => { const s = mScrew(); s.position.x = dx; g.add(s); });
    DR.place("A", 0, false);
    return { g, DR, inner };
  }
  // położenie otworu w układzie listwy: d = wymiar od przedniej krawędzi boku
  function holeLF(s, d, prz) {
    if (prz) {   // przez przymiar (wariant A): otwór przymiaru w osi P_YH, przesunięty od osi płaskownika
      const y = SZ.EDGE_A + SZ.P_YH, sg = prz.v === "B" ? -1 : 1;     // przymiar „B” (obrócony) – otwory po drugiej stronie osi
      return new THREE.Vector3(s + sg * (SZ.W / 2 - y), prz.setv + d, FACE_Z + SZ.PH);
    }
    return new THREE.Vector3(s, d, PLK_TOP);
  }
  E.PRZ_OFF = (SZ.EDGE_A + SZ.P_YH) - SZ.W / 2;
  E.PRZ_KRAWEDZ = SZ.EDGE_A + SZ.PW - SZ.W / 2;   // od osi płaskownika do dalszej krawędzi przymiaru (z modelu: 42)   // o ile niżej od osi płaskownika wypadają otwory przymiaru (z modelu)

  // ---------- pozycja listwy ----------
  // stan.listwa = {bok: 0 (stół) | 1 | 2, odn: "dol" | "b1" | "b2", stol: 0..1 (odsunięcie od boku)}
  function poseOf(L) {
    const { H, Wi } = K, flip = L.bok === 2;
    let x;
    if (!flip) x = L.odn === "b1" ? H + 10 - JOIN : L.odn === "b2" ? H + 50 - JOIN : 0;
    else x = L.odn === "b1" ? H + 10 : L.odn === "b2" ? H + 50 : JOIN;
    x += L.dx || 0;     // przesunięcie w pionie (komplet na drugim boku opiera się przymiarem, nie końcem listwy)
    return { rot: flip ? Math.PI : 0, x, y: -(L.stol || 0) * 330, z: flip ? 2 * FACE_Z + Wi : 0 };
  }
  function lfToCf(L, p) {
    const q = poseOf(L), c = Math.cos(q.rot), s = Math.sin(q.rot);
    return new THREE.Vector3(c * p.x + s * p.z + q.x, p.y + q.y, -s * p.x + c * p.z + q.z);
  }
  function applyPose(q) { LG.rotation.set(0, q.rot, 0); LG.position.set(q.x, q.y, q.z); }

  // ---------- stan ----------
  function emptyState(n) {
    return {
      listwa: { bok: 1, odn: "dol", stol: 1 }, zlacze: 0,
      plk: Array.from({ length: n }, (_, j) => ({ on: 0, s: 60 + j * 200, prz: 0, setv: 0 })),
      pin: Array.from({ length: n }, () => ({ on: 0 })),
      bolec: { on: 0, x: 7.5 }, widok: null,
    };
  }
  function pinX(st, j) { return st.plk[j].s; }

  function applyState(a, b, t) {            // a → b, t 0..1 (już po wygładzeniu)
    // listwa: obrót + przesunięcie; przy zmianie boku łuk od szafki
    const qa = poseOf(a.listwa), qb = poseOf(b.listwa);
    const arc = (a.listwa.bok !== b.listwa.bok) ? Math.sin(Math.PI * t) * 260 : 0;
    applyPose({ rot: lerp(qa.rot, qb.rot, t), x: lerp(qa.x, qb.x, t), y: lerp(qa.y, qb.y, t) - arc, z: lerp(qa.z, qb.z, t) });
    LG.visible = !(b.listwa.ukryta && t >= 0.98) && !(a.listwa.ukryta && t < 0.02);
    if (cab.fr) cab.fr.visible = !!b.oba;      // fronty i drzwi na ostatnim obrazie (przyrząd zdjęty) – w trakcie pracy zasłaniałyby przyrząd
    fadeSide(b.oba ? 0 : t < 0.5 ? (a.listwa.bok || 1) : (b.listwa.bok || 1));
    gP.position.x = D.SHIFT + lerp(1 - a.zlacze, 1 - b.zlacze, t) * 140;
    gP.position.z = lerp(1 - a.zlacze, 1 - b.zlacze, t) * 60;
    const t1 = clamp(t / 0.5, 0, 1), t2 = clamp((t - 0.4) / 0.6, 0, 1);
    plk.forEach((o, j) => {
      const pa = a.plk[j], pb = b.plk[j];
      const lift = lerp(1 - pa.on, 1 - pb.on, pb.on > pa.on ? ease(t1) : ease(t2));
      o.g.visible = lift < 0.999;
      const slide = (!pa.on && pb.on && !b.pin[j].on) ? 45 * (1 - ease(t2)) : 0;    // nowy płaskownik dojeżdża do odczytu
      const s = (pa.on && pb.on) ? lerp(pa.s, pb.s, ease(t2)) : pb.on ? pb.s - slide : pa.s;
      o.g.position.set(s, 0, lift * 140);
      const prz = pb.prz || pa.prz, setv = lerp(pa.setv || 0, pb.setv || 0, ease(t2));
      o.DR.place(prz === "B" ? "B" : "A", setv, !!prz && (pb.prz ? t > 0.15 : t < 0.85));
      const ia = a.pin[j], ib = b.pin[j], pl = lerp(1 - ia.on, 1 - ib.on, ib.on > ia.on ? ease(t2) : ease(t1));
      pins[j].visible = pl < 0.999 && o.g.visible;
      pins[j].position.set(s, D.END + 6, lift * 140 + pl * 70);
    });
    const ba = a.bolec, bb = b.bolec, bl = lerp(1 - ba.on, 1 - bb.on, t);
    bolec.visible = bl < 0.999;
    bolec.position.set(bb.on ? bb.x : ba.x, -4 - bl * 60, FACE_Z - 5);
  }

  // ---------- podświetlenie ----------
  const hlCache = new Map();
  function hlMat(m) {
    if (!m || !m.isMeshStandardMaterial) return m;
    if (!hlCache.has(m.uuid)) { const c = m.clone(); c.emissive = new THREE.Color(ORANGE); c.emissiveIntensity = 0.4; c.userData.hl = true; hlCache.set(m.uuid, c); }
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
    if (id === "bolec") return bolec; if (id === "bok1") return cab.s1; if (id === "bok2") return cab.s2;
    let m = /^plk(\d)$/.exec(id); if (m) return plk[+m[1]].g;
    m = /^prz(\d)$/.exec(id); if (m) return plk[+m[1]].DR.W.children[0] ? plk[+m[1]].inner : null;
    m = /^pin(\d)$/.exec(id); if (m) return pins[+m[1]];
    return null;
  }
  function setHighlights(ids) {
    hl.forEach(o => setHL(o, false)); hl.clear();
    (ids || []).forEach(id => { const o = objById(id); if (o && o !== cab.s1 && o !== cab.s2) { setHL(o, true); hl.add(o); } });
  }

  // ---------- etykiety HTML i pierścienie ----------
  function clearFx() {
    rings.forEach(r => LG.remove(r)); rings = [];
    labels.forEach(l => l.el.remove()); labels = [];
  }
  function addRing(pLF, big) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(big ? 7 : 4.6, big ? 1.4 : 1.1, 10, 32), RING_M);
    r.position.copy(pLF); r.position.z += 0.6; r.renderOrder = 10; LG.add(r); rings.push(r); return r;
  }
  function addLabel(text, getPos, cls) {
    const el = document.createElement("div"); el.className = "lbl " + (cls || ""); el.innerHTML = text; labelsEl.appendChild(el);
    const l = { el, getPos }; labels.push(l); return l;
  }
  const v3 = new THREE.Vector3();
  function placeLabels() {
    const w = R.domElement.clientWidth, h = R.domElement.clientHeight;
    labels.forEach(l => {
      const p = l.getPos(); if (!p) { l.el.style.display = "none"; return; }
      v3.copy(p).project(cam);
      if (v3.z > 1) { l.el.style.display = "none"; return; }
      l.el.style.display = ""; l.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * w}px, ${(-v3.y * 0.5 + 0.5) * h}px)`;
    });
  }
  const worldOfLF = p => LG.localToWorld(p.clone());

  // ---------- ślady punktaka na boku ----------
  function addMark(pCF, bok) {
    const z = bok === 2 ? FACE_Z + K.Wi - 0.3 : FACE_Z + 0.3;
    const g = new THREE.Group();
    const d = new THREE.Mesh(new THREE.CircleGeometry(2.4, 20), MARK_M);
    const r = new THREE.Mesh(new THREE.RingGeometry(5, 7.5, 32), MARK_R);
    [d, r].forEach(m => { if (bok === 2) m.rotation.y = Math.PI; g.add(m); });
    g.position.set(pCF.x, pCF.y, z); marksG.add(g);
  }
  function holesOfStep(st, k) {         // otwory do punktowania w kroku (w układzie listwy i szafki)
    return (k.punktuj || []).map(h => {
      const p = st.plk[h.plk], lf = holeLF(p.s, h.d, h.prz ? { setv: p.setv, v: p.prz } : null);
      return { lf, cf: lfToCf(st.listwa, new THREE.Vector3(lf.x, lf.y, FACE_Z)), bok: st.listwa.bok, kod: h.kod };
    });
  }
  function rebuildMarks(upto) {
    while (marksG.children.length) marksG.remove(marksG.children[0]);
    for (let i = 0; i < upto; i++) holesOfStep(states[i], steps[i]).forEach(h => addMark(h.cf, h.bok));
  }

  // ---------- kamera ----------
  function viewFor(st, w) {
    w = w || {};
    const bok = st.listwa.bok;
    let tgt, dist, min = 0;                                     // min: odległość, przy której cała listwa / szafka mieści się w kadrze w pionie
    if (w.plk !== undefined) {
      const p = st.plk[w.plk];
      tgt = lfToCf(st.listwa, new THREE.Vector3(p.s, w.d !== undefined ? w.d : -10, PLK_TOP));
      dist = w.odl || 190;
    } else if (w.lf) {
      tgt = lfToCf(st.listwa, new THREE.Vector3(...w.lf)); dist = w.odl || 400;
    } else if (w.cf) {
      tgt = new THREE.Vector3(...w.cf); dist = w.odl || 500;
    } else if (w.cel === "korpus") {
      // 15.12: słupek (wysoki korpus) – kamera na dolną część, gdzie są szuflady (jak przy szafce 720 mm)
      const hk = K.H > 1000 && !st.oba ? Math.min(K.H, JOIN + 60) : K.H;
      tgt = new THREE.Vector3(hk / 2, K.Dg / 2 - 60, FACE_Z + K.Wi / 2); dist = (w.odl || 1900) * (st.oba && K.H > 1000 ? K.H / 800 : 1); if (st.oba) min = K.H * 2.45;
    } else {
      tgt = lfToCf(st.listwa, new THREE.Vector3(JOIN / 2, 70, FACE_Z)); dist = w.odl || 1250; if (dist >= 1000) min = 1500;
    }
    const sg = w.sg !== undefined ? w.sg : bok === 2 ? -1 : 1;
    dist = Math.max(dist * Math.max(1, 1.15 / (cam.aspect || 1)), min);             // telefon pionowo – oddal
    const dir = new THREE.Vector3(w.gora !== undefined ? w.gora : 0.28, w.przod !== undefined ? -w.przod : -0.75, sg).normalize();
    const pos = tgt.clone().addScaledVector(dir, dist);
    return { tgt: root.localToWorld(tgt), pos: root.localToWorld(pos) };
  }
  function flyTo(v, dur) {
    camTw = { t0: performance.now(), dur: dur || 1400, p0: cam.position.clone(), q0: ctl.target.clone(), p1: v.pos, q1: v.tgt };
  }

  // ---------- odtwarzanie kroku ----------
  E.zaladuj = function (scen) {
    K = Object.assign(K, { mebel: null }, scen.korpus || {});
    buildCabinet();
    plk.forEach(o => LG.remove(o.g)); pins.forEach(p => LG.remove(p));
    plk = []; pins = [];
    for (let j = 0; j < scen.plaskowniki; j++) { const o = mkPlk(); LG.add(o.g); plk.push(o); const p = mPin(); LG.add(p); pins.push(p); }
    steps = scen.kroki; states = [];
    let st = emptyState(scen.plaskowniki);
    const st0 = clone(st);
    steps.forEach(k => { st = merge(st, k.stan || {}); states.push(clone(st)); });
    E.st0 = st0; cur = -1;
    applyState(st0, st0, 1); rebuildMarks(0); clearFx(); setHighlights([]);
    const v = viewFor(st0, { cel: "listwa", odl: 1400 }); cam.position.copy(v.pos); ctl.target.copy(v.tgt);
    return steps.length;
  };

  E.idz = function (i) {
    i = clamp(i, 0, steps.length - 1); cur = i;
    const a = i ? states[i - 1] : E.st0, b = states[i], k = steps[i];
    rebuildMarks(i); clearFx(); setHighlights([]);
    applyState(a, a, 1);
    const holes = holesOfStep(b, k);
    anim = { t0: performance.now(), dur: k.czas || 1700, a, b, k, holes, phase: 0, hIdx: 0, done: false };
    flyTo(viewFor(b, k.widok), 1300);
    return i;
  };
  E.powtorz = () => E.idz(cur);
  E.biezacy = () => cur;

  function startEffects(an) {
    const { b, k } = an;
    setHighlights(k.podswietl);
    (k.otwory || []).forEach(h => {     // migające miejsca U / otwory O z kodem
      const p = h.plk !== undefined ? b.plk[h.plk] : null;
      const lf = h.lf ? new THREE.Vector3(...h.lf) : holeLF(p.s, h.d, h.prz ? { setv: p.setv, v: p.prz } : null);
      addRing(lf, h.duzy); addLabel(h.kod, () => worldOfLF(lf), "kod");
    });
    if (k.odczyt) {
      const p = b.plk[k.odczyt.plk];
      const lf = new THREE.Vector3(p.s, -8, PLK_TOP);
      addLabel("odczyt <b>" + k.odczyt.s + "</b>", () => worldOfLF(lf), "odczyt");
    }
    (k.napisy || []).forEach(n => addLabel(n.t, () => n.cf ? root.localToWorld(new THREE.Vector3(...n.cf)) : worldOfLF(new THREE.Vector3(...n.lf)), n.cls || "napis"));
  }

  function stepAnim(now) {
    const an = anim; if (!an || an.done) return;
    const t = clamp((now - an.t0) / an.dur, 0, 1);
    if (an.phase === 0) {
      applyState(an.a, an.b, ease(t));
      if (t >= 1) { an.phase = 1; startEffects(an); an.t1 = now; an.holes.forEach(h => { addRing(h.lf); addLabel(h.kod, () => worldOfLF(h.lf), "kod"); }); }
      return;
    }
    // faza 2: punktak po kolei w każdy otwór
    if (an.hIdx >= an.holes.length) { punch.visible = false; an.done = true; return; }
    const h = an.holes[an.hIdx], T = 1100, u = clamp((now - an.t1) / T, 0, 1);
    punch.visible = true;
    const z = u < 0.45 ? lerp(120, 0, ease(u / 0.45)) : u < 0.55 ? 0 : lerp(0, 120, ease((u - 0.55) / 0.45));
    punch.position.set(h.lf.x, h.lf.y, h.lf.z + z);
    if (u >= 0.5 && !h.hit) { h.hit = true; addMark(h.cf, h.bok); }
    if (u >= 1) { an.hIdx++; an.t1 = now; }
  }

  // ---------- start ----------
  E.init = function (canvas, lbl) {
    labelsEl = lbl;
    R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    S = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(32, 1, 2, 12000);
    S.add(new THREE.HemisphereLight(0xffffff, 0x9a9088, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.7); sun.position.set(-400, 900, 700); S.add(sun);
    const sun2 = new THREE.DirectionalLight(0xffffff, 0.35); sun2.position.set(500, -300, -600); S.add(sun2);
    root = new THREE.Group(); root.rotation.z = Math.PI / 2; root.position.y = -360; S.add(root);
    LG = new THREE.Group(); root.add(LG);
    const mat = new THREE.MeshStandardMaterial({ color: 0xd4d8dd, metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide });
    const edge = new THREE.LineBasicMaterial({ color: 0x30343a });
    gL = makePiece(D.L, R, mat, edge); gP = makePiece(D.P, R, mat, edge.clone());
    gP.position.x = D.SHIFT; LG.add(gL); LG.add(gP);
    bolec = mBolec(); LG.add(bolec); bolec.visible = false;
    punch = mPunch(); LG.add(punch); punch.visible = false;
    marksG = new THREE.Group(); root.add(marksG);
    ctl = new THREE.OrbitControls(cam, canvas);
    ctl.enableDamping = true; ctl.dampingFactor = 0.12; ctl.minDistance = 40; ctl.maxDistance = 5000;
    ctl.addEventListener("start", () => { camTw = null; });
    function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    new ResizeObserver(size).observe(canvas); size();
    buildCabinet();
    (function loop(now) {
      requestAnimationFrame(loop);
      if (!canvas.offsetParent) return;      // ekran instrukcji schowany – nie rysujemy (bateria telefonu, szkielet 13.12)
      if (camTw) {
        const u = ease(clamp((now - camTw.t0) / camTw.dur, 0, 1));
        cam.position.lerpVectors(camTw.p0, camTw.p1, u); ctl.target.lerpVectors(camTw.q0, camTw.q1, u);
        if (u >= 1) camTw = null;
      }
      stepAnim(now);
      const pulse = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin((now - clock0) / 180));
      hlCache.forEach(m => m.emissiveIntensity = pulse);
      RING_M.opacity = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin((now - clock0) / 140));
      ctl.update(); R.render(S, cam); placeLabels();
    })(performance.now());
  };
  E.stanKroku = i => { applyState(states[i], states[i], 1); LG.updateMatrixWorld(true); };   // do automatycznych sprawdzeń (kolizje)
  E.debug = () => ({ R, S, cam, ctl, root, LG, gL, gP, plk, pins, cab, states, steps });
  // 15.12 (audyt szuflad, test/audyt-szuflady.js): położenia z modelu w układzie szafki CF (x = wysokość od spodu, y = głębokość)
  // dla każdego kroku – punkty punktaka, osie i zasięg płaskowników (z elementem uzupełniającym), piny, bolec, położenie listwy.
  E.audyt = function () {
    const cf = (L, x, y) => lfToCf(L, new THREE.Vector3(x, y || 0, FACE_Z));
    return { H: K.H, Dg: K.Dg, kroki: steps.map((k, i) => {
      const st = states[i], L = st.listwa, kier = L.bok === 2 ? -1 : 1;
      const plyty = st.plk.map((p, j) => {
        if (!p.on) return null;
        const os = cf(L, p.s).x; let lo = os - SZ.W / 2, hi = os + SZ.W / 2;
        if (p.prz) { const e = os + kier * (p.prz === "B" ? 1 : -1) * E.PRZ_KRAWEDZ; lo = Math.min(lo, e); hi = Math.max(hi, e); }
        return { j, s: p.s, os, lo, hi, prz: p.prz || 0, setv: p.setv || 0, pin: !!(st.pin[j] && st.pin[j].on) };
      }).filter(Boolean);
      return { i, tekst: k.tekst, listwa: L, naBoku: !L.stol && !L.ukryta, x0: poseOf(L).x, plyty,
        punch: holesOfStep(st, k).map(h => ({ h: h.cf.x, d: h.cf.y, bok: h.bok, kod: h.kod })),
        bolec: st.bolec && st.bolec.on ? { x: st.bolec.x, h: cf(L, st.bolec.x).x } : null, odczyt: k.odczyt || null, stan: k.stan || null };
    }) };
  };
  window.SILNIK = E;
})();
