// Obrazki kafelków szafek z modeli 3D Pana Adama (PRO100 → OBJ → js/szafki-modele.js, wyciagnij_szafki.py) – 14.12, wersja 59 (v60: modele korpus / otwarty front / zawias równoległy).
// Kolory (Pan Adam): korpus szary, front biały, wyróżnione (miejsce pracy przyrządu, wskazany element) pomarańczowe.
// Bez napisów na obrazkach. Warianty, których nie ma wprost w modelach (podział frontów, front wysunięty, drzwi otwarte,
// klapa, przezroczysty front, uchwyt kreską), są przerabiane z nazwanych części modelu.
// Rysowanie: three.js (jest w aplikacji) do obrazka PNG w <svg class="mini ax">; bez WebGL – null, wtedy zostaje stary rysunek.
(function () {
  "use strict";
  const KOL = { korpus: [0xbd, 0xbd, 0xbd], front: [0xff, 0xff, 0xff], noga: [0x55, 0x55, 0x55], okucie: [0x80, 0x80, 0x80],
    szuflada: [0xe2, 0xe2, 0xe2], hl: [0xe8, 0x76, 0x1b], uchwyt: [0x33, 0x33, 0x33] };
  const OBROT = { "szafk wisząca jamnik": 1, "szafka 60 plycinowy 860": 1, "szafka wisząca pojedyńcza korpus": 1, "szafka wisząca pojedyńcza otwarta": 1,
    "szafka wisząca pojedyńcza front wpuszczany": 1, "szafka wisząca wnękowa zawias równoległy": 1, "szafka wisząca wnękowa zawias równoległy korpus": 1, "szafka wisząca wnękowa zawias równoległy otwarta": 1 };      // front w modelu na osi +x – obrót, żeby był z przodu (+z)
  const PX = [320, 272];                       // rozmiar obrazka (2 × kafelek), proporcje 80 × 68 jak dotychczasowe rysunki

  function rola(n) {
    if (/^front|lakier/.test(n)) return "front";
    if (/noga/.test(n)) return "noga";
    if (/szuflad|panel wewn|reling/.test(n) && !/mocowanie/.test(n)) return "szuflada";
    if (/zawias|prowadnik|HKS|zawieszk|mocowanie/.test(n)) return "okucie";
    return "korpus";
  }

  // ---------- części modelu (kopie, po obrocie) ----------
  function czesci(nazwa) {
    const M = window.SZAFKI_MODELE && window.SZAFKI_MODELE[nazwa];
    if (!M) return null;
    let L = M.map(c => c.length === 7 ? { n: c[0], b: c.slice(1) } : { n: c[0], y: [c[1], c[2]], w: c[3].map(p => p.slice()) });
    if (OBROT[nazwa]) {                         // (x, z) → (Zmax − z, x)
      const zm = Math.max(...L.map(c => c.b ? c.b[5] : Math.max(...c.w.map(p => p[1]))));
      L = L.map(c => c.b ? { n: c.n, b: [zm - c.b[5], c.b[1], c.b[0], zm - c.b[2], c.b[4], c.b[3]] } : { n: c.n, y: c.y, w: c.w.map(([x, z]) => [zm - z, x]) });
    }
    L.forEach(c => { c.r = rola(c.n); });
    return L;
  }
  const frontyPo = L => L.filter(c => c.r === "front" && c.b).sort((a, b) => a.b[1] - b.b[1] || a.b[0] - b.b[0]);

  // ---------- wielokąty części ----------
  function sciany(c) {
    if (c.w) {                                   // graniastosłup (wieniec narożny)
      const [y0, y1] = c.y, g = c.w.map(([x, z]) => [x, y1, z]), d = c.w.map(([x, z]) => [x, y0, z]).reverse();
      const s = [g, d];
      c.w.forEach((p, i) => { const q = c.w[(i + 1) % c.w.length]; s.push([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]]); });
      return s;
    }
    const [x0, y0, z0, x1, y1, z1] = c.b;
    if (c.r === "noga") {                       // walec w obrysie nogi
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rr = Math.min(x1 - x0, z1 - z0) / 2, N = 12, k = [];
      for (let i = 0; i < N; i++) k.push([cx + rr * Math.cos(i * 2 * Math.PI / N), cz + rr * Math.sin(i * 2 * Math.PI / N)]);
      return sciany({ y: [y0, y1], w: k, walec: 1 });
    }
    return [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]],
      [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
      [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]];
  }
  // obrót wokół osi pionowej (y) w punkcie (cx, cz) albo poziomej (x) w punkcie (cy, cz); kąt w stopniach
  const obrY = (p, cx, cz, a) => { const s = Math.sin(a * Math.PI / 180), k = Math.cos(a * Math.PI / 180), dx = p[0] - cx, dz = p[2] - cz; return [cx + dx * k + dz * s, p[1], cz - dx * s + dz * k]; };
  const obrX = (p, cy, cz, a) => { const s = Math.sin(a * Math.PI / 180), k = Math.cos(a * Math.PI / 180), dy = p[1] - cy, dz = p[2] - cz; return [p[0], cy + dy * k - dz * s, cz + dy * s + dz * k]; };

  // ---------- warianty ----------
  // o: bez (RegExp nazw do usunięcia), fronty (wagi od dołu – nowy podział frontów), wysun {dy} (fronty w pionie),
  //    skalaY {od, k}, otworz {kat} (drzwi na zawiasach po prawej), klapa {typ, kat}, chowane, lustro,
  //    hl (RegExp nazw | lista indeksów frontów od dołu | funkcja), hlBok ("l" | "p" – bok korpusu), przezr (front przezroczysty),
  //    uchwyt ("poziomy" | "pionowy"), hlUchwyt
  function zbuduj(nazwa, o) {
    let L = czesci(nazwa); if (!L) return null;
    o = o || {};
    if (o.bez) L = L.filter(c => !o.bez.test(c.n));
    if (o.ukryj) L = L.filter(c => !o.ukryj(c));
    if (o.stos > 1) {                            // cała szafka powielona jedna nad drugą (słupek), wyższe kopie bez nóg
      const ys = c => c.b ? [c.b[1], c.b[4]] : c.y, bez = L.filter(c => c.r !== "noga");
      const dy = Math.max(...L.map(c => ys(c)[1])) - Math.min(...bez.map(c => ys(c)[0]));
      for (let k = 1; k < o.stos; k++) bez.forEach(c => L.push(c.b ? { n: c.n, r: c.r, b: [c.b[0], c.b[1] + dy * k, c.b[2], c.b[3], c.b[4] + dy * k, c.b[5]] }
        : { n: c.n, r: c.r, y: [c.y[0] + dy * k, c.y[1] + dy * k], w: c.w.map(q => q.slice()) }));
    }
    const W = Math.max(...L.map(c => c.b ? c.b[3] : 0)), H = Math.max(...L.map(c => c.b ? c.b[4] : 0));
    if (o.skalaY) L.forEach(c => { const f = y => y <= o.skalaY.od ? y : o.skalaY.od + (y - o.skalaY.od) * o.skalaY.k; if (c.b) { c.b[1] = f(c.b[1]); c.b[4] = f(c.b[4]); } else c.y = c.y.map(f); });
    if (o.fronty) {
      const F = frontyPo(L); if (F.length) {
        const y0 = Math.min(...F.map(f => f.b[1])), y1 = Math.max(...F.map(f => f.b[4])), b = F[0].b, g = 3;
        const suma = o.fronty.reduce((a, v) => a + v, 0), dost = y1 - y0 - g * (o.fronty.length - 1);
        L = L.filter(c => c.r !== "front"); let y = y0;
        o.fronty.forEach(v => { const h = dost * v / suma; L.push({ n: "front", r: "front", b: [b[0], y, b[2], b[3], y + h, b[5]] }); y += h + g; });
      }
    }
    // v117 (pkt 2): front otwarty o 90° na zawiasach po lewej – płyta równoległa do lewego boku (punkty jak w modelu „z otwartym frontem”)
    if (o.frontOtw) L.forEach(c => { if (c.r === "front" && c.b) { const [x0, y0, z0, x1, y1, z1] = c.b, g = z1 - z0; c.y = [y0, y1]; c.w = [[x0, z0], [x0, z0 + x1 - x0], [x0 + g, z0 + x1 - x0], [x0 + g, z0]]; delete c.b; } });
    const F = frontyPo(L); F.forEach((f, i) => { f.fi = i; });
    if (o.wysun) F.filter(f => !o.wysun.f || o.wysun.f(f)).forEach(f => { f.b[1] += o.wysun.dy; f.b[4] += o.wysun.dy; });     // v97: wysun.f – tylko wybrane fronty
    if (o.uchwyt) F.filter(f => o.uchwytFi == null || f.fi === o.uchwytFi).forEach(f => {
      const [x0, y0, , x1, y1, z1] = f.b, wl = (x1 - x0), hh = y1 - y0;
      const u = o.uchwyt === "poziomy" ? [x0 + wl * 0.32, y1 - Math.min(45, hh * 0.25) - 12, z1, x1 - wl * 0.32, y1 - Math.min(45, hh * 0.25), z1 + 22]
        : [x0 + 35, y0 + hh * 0.55, z1, x0 + 47, y0 + hh * 0.55 + Math.min(220, hh * 0.3), z1 + 22];
      L.push({ n: "uchwyt", r: "uchwyt", b: u, hl: o.hlUchwyt, fiU: f.fi });
    });
    // v62: płytki prowadnika na lewym boku od wewnątrz – położenie prowadników z modelu „szafka 60” (tam po prawej), przeniesione na lewy bok
    // v99: narożna – prowadniki zawiasu uzupełniającego na wewnętrznej stronie pierwszego frontu, przy krawędzi od drugiego frontu
    // v103: położenia liczone z modelu (szafki stojące, wiszące, słupki)
    if (o.prowF1) { const f1 = F.find(f => f.b[5] - f.b[2] < 30) || F[0]; if (f1) { const [x0, y0, , , y1, z1] = f1.b; [y0 + 100, y1 - 135].forEach(y => L.push({ n: "prowadnik", r: "okucie", b: [x0 + 4, y, z1, x0 + 38, y + 45, z1 + 12], hl: true })); } }
    // v104 (pkt 7c): krzyżyki na zewnętrznej stronie pierwszego frontu – tam, gdzie po drugiej stronie są prowadniki
    const poSc = [];
    if (o.krzyzF1) { const f1 = F.find(f => f.b[5] - f.b[2] < 30) || F[0]; if (f1) { const [x0, y0, , , y1, z1] = f1.b, a = 26, g = 6, z = z1 + 3;
      [y0 + 122, y1 - 113].forEach(yc => { const xc = x0 + 21; [1, -1].forEach(q => poSc.push({ n: "krzyzyk", r: "okucie", hl: true,
        s: [[[xc - a - q * g, yc - q * a + g, z], [xc - a + q * g, yc - q * a - g, z], [xc + a + q * g, yc + q * a - g, z], [xc + a - q * g, yc + q * a + g, z]]] }))}); } }
    if (o.plytki) { const bl = L.filter(c => c.r === "korpus" && c.b && c.b[4] - c.b[1] > H * 0.6 && c.b[3] - c.b[0] < 30).sort((a, b) => a.b[0] - b.b[0])[0];
      if (bl) { const [, y0, , x1, y1, z1] = bl.b; [y0 + 100, y1 - 135].forEach(y => L.push({ n: "prowadnik", r: "okucie", b: [x1, y, z1 - 50, x1 + 8, y + 35, z1 - 20], hl: true })); } }
    // wyróżnienia
    L.forEach(c => {
      if (o.hl instanceof RegExp && o.hl.test(c.n)) c.hl = true;
      if (Array.isArray(o.hl) && c.fi != null && o.hl.includes(c.fi)) c.hl = true;
      if (typeof o.hl === "function" && o.hl(c)) c.hl = true;
      if (o.hlBok && c.r === "korpus" && c.b && c.b[4] - c.b[1] > H * 0.6 / (o.stos || 1) && (c.b[3] - c.b[0]) < 30 && (o.hlBok === "l" ? c.b[0] < W / 2 : c.b[0] > W / 2)) c.hl = true;
      if (o.przezr && c.r === "front" && (typeof o.przezr !== "function" || o.przezr(c))) c.prz = true;     // v99: przezr może wskazać jeden front
    });
    // drobne okucia wyróżnione – powiększone w obrysie szafki, żeby były widoczne na małym obrazku
    L.forEach(c => { if (c.hl && c.r === "okucie" && c.b && c.b[4] - c.b[1] < 60) { c.b[1] -= 20; c.b[4] += 20; c.b[2] -= 12; if (c.b[0] > W / 2) c.b[0] -= 10; else c.b[3] += 10; } });
    // geometria: wielokąty, potem ruchy frontów
    L.forEach(c => { c.s = sciany(c); }); L.push(...poSc);
    // v62: puszki zawiasu (kółka) na wewnętrznej stronie frontu – 100 mm od góry i od dołu, środek 22,5 mm od krawędzi po stronie zawiasu
    if (o.puszki) {
      const f = L.find(c => c.r === "front" && (!o.puszki.f || o.puszki.f(c))); if (f) {
        let p0, u, n, y0, y1;
        if (f.w) {                    // front otwarty (obrócony): krawędź przy zawiasie – punkt w[3], wewnętrzna płaszczyzna w[3] → w[2]
          const [a, , c2, d] = f.w, dl = Math.hypot(c2[0] - d[0], c2[1] - d[1]), dn = Math.hypot(d[0] - a[0], d[1] - a[1]);
          p0 = [d[0], d[1]]; u = [(c2[0] - d[0]) / dl, (c2[1] - d[1]) / dl]; n = [(d[0] - a[0]) / dn, (d[1] - a[1]) / dn]; [y0, y1] = f.y;
        } else if (f.b[5] - f.b[2] >= 30) { p0 = [f.b[3], f.b[2]]; u = [0, 1]; n = [1, 0]; y0 = f.b[1]; y1 = f.b[4]; }   // v104: front bokiem (narożna, drugi front) – zawiasy przy tylnej krawędzi
        else { p0 = [f.b[3], f.b[5]]; u = [-1, 0]; n = [0, 1]; y0 = f.b[1]; y1 = f.b[4]; }   // płaski front: zawiasy po prawej, widok od strony puszek   // płaski front: zawiasy po prawej, widok od strony puszek
        const r = o.puszki.r || 26, od = o.puszki.od || 22.5, N = 20;   // od – środek kółka od krawędzi (na małym obrazku można odsunąć, żeby było widać)
        [y0 + 100, y1 - 100].forEach(yc => {
          const cx = p0[0] + u[0] * od + n[0] * 4, cz = p0[1] + u[1] * od + n[1] * 4, k = [];
          for (let i = 0; i < N; i++) { const t = i * 2 * Math.PI / N, a = Math.cos(t) * r; k.push([cx + u[0] * a, yc + Math.sin(t) * r, cz + u[1] * a]); }
          L.push({ n: "puszka", r: "okucie", hl: true, s: [k] });
        });
      }
    }
    const ruch = (c, f) => { c.s = c.s.map(sc => sc.map(f)); };
    if (o.otworz) {
      const f0 = F[o.otworz.fi != null ? o.otworz.fi : F.length - 1]; if (f0) {
        const cx = f0.b[3], cz = f0.b[2];
        L.filter(c => c === f0 || (F.length === 1 && c.r === "front") || /^zawias(?! równ)/.test(c.n) || c.r === "uchwyt").forEach(c => ruch(c, p => obrY(p, cx, cz, -o.otworz.kat)));
        if (o.chowane) {             // drzwi wsunięte w bok szafki – z przodu zostaje tylko krawędź do chwytania
          const mv = L.filter(c => c.r === "front" || c.r === "uchwyt"), zmin = Math.min(...mv.map(c => Math.min(...c.s.flat().map(p => p[2]))));
          mv.forEach(c => ruch(c, p => [p[0] - 40, p[1], p[2] + 20 - zmin]));
        }
      }
    }
    if (o.klapa) {
      const f0 = F[F.length - 1]; if (f0) {
        const [x0, y0, z0, x1, y1, z1] = f0.b, t = o.klapa.typ, mv = L.filter(c => c.r === "front" || c.r === "uchwyt");
        if (t === "uchyl") mv.forEach(c => ruch(c, p => obrX(p, y1, z0, -o.klapa.kat)));
        else if (t === "pion") mv.forEach(c => ruch(c, p => [p[0], p[1] + (y1 - y0) * 0.85, p[2] + 40]));
        else if (t === "uchylPion") mv.forEach(c => ruch(c, p => { const q = obrX(p, y1, z0, -25); return [q[0], q[1] + (y1 - y0) * 0.7, q[2] + 30]; }));
        else if (t === "skladana") {
          const ys = (y0 + y1) / 2; L = L.filter(c => c !== f0);
          const gora = { n: "front", r: "front", b: [x0, ys + 1.5, z0, x1, y1, z1], hl: f0.hl }, dol = { n: "front", r: "front", b: [x0, y0, z0, x1, ys - 1.5, z1], hl: f0.hl };
          [gora, dol].forEach(c => { c.s = sciany(c); L.push(c); });
          const a = o.klapa.kat, P = obrX([0, ys, z0], y1, z0, -a);
          ruch(gora, p => obrX(p, y1, z0, -a));
          ruch(dol, p => { const q = obrX(p, ys, z0, a); return [q[0], q[1] + (P[1] - ys), q[2] + (P[2] - z0)]; });
        }
      }
    }
    if (o.lustro) L.forEach(c => { ruch(c, p => [W - p[0], p[1], p[2]]); c.s.forEach(sc => sc.reverse()); });
    if (o.przesun) L.forEach(c => ruch(c, p => p.map((v, k) => v + o.przesun[k])));
    return L;
  }

  // ---------- rysowanie ----------
  let R = null, brak = false;
  const pamiec = new Map();
  function rysownik() {
    if (R || brak) return R;
    try {
      if (!window.THREE) throw 0;
      const cv = document.createElement("canvas"); cv.width = PX[0]; cv.height = PX[1];
      R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
      R.setPixelRatio(1); R.setSize(PX[0], PX[1], false); R.setClearColor(0x000000, 0);
    } catch (e) { brak = true; R = null; }
    return R;
  }
  function normalna(sc) {
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < sc.length; i++) { const a = sc[i], b = sc[(i + 1) % sc.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
    const d = Math.hypot(nx, ny, nz) || 1; return [nx / d, ny / d, nz / d];
  }
  // opt (słupki, js/slupki-3d.js): px – rozmiar obrazka, okno {c, h, fx, fy} – wycinek (punkt c w miejscu fx, fy obrazka, h – wysokość wycinka w mm),
  // pkt – punkty do przeliczenia na piksele (wymiary rysowane na obrazku); wtedy wynik to {u, p}
  function obraz(L, kadr, dir, opt) {
    const r = rysownik(); if (!r) return null;
    const RP = (opt && opt.px) || PX;
    const S = new THREE.Scene(), DIR = new THREE.Vector3(...(dir || [0.62, 0.5, 1])).normalize();
    const pos = { o: [], p: [] }, kol = { o: [], p: [] }, kr = [];
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    L.forEach(c => {
      const baza = KOL[c.hl ? "hl" : c.r] || KOL.korpus, g = c.prz ? "p" : "o";
      c.s.forEach((sc, si) => {
        let n = normalna(sc); if (n[0] * DIR.x + n[1] * DIR.y + n[2] * DIR.z < 0) n = n.map(x => -x);   // ściana zwrócona do patrzącego
        const sh = Math.max(0.5, Math.min(1, 0.74 + 0.26 * n[2] + 0.18 * n[1] + 0.04 * n[0]));
        // trójkąty: wielokąt wklęsły (wieniec L szafki narożnej) – triangulacja three.js, inaczej wachlarz wystaje poza obrys (v62)
        let tri = [];
        if (sc.length > 4 && THREE.ShapeUtils) {
          const ax = Math.abs(n[0]) > Math.abs(n[1]) ? (Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2) : (Math.abs(n[1]) > Math.abs(n[2]) ? 1 : 2), [i0, i1] = [0, 1, 2].filter(k => k !== ax);
          tri = THREE.ShapeUtils.triangulateShape(sc.map(p => new THREE.Vector2(p[i0], p[i1])), []).map(t => t.map(i => sc[i]));
        } else for (let i = 1; i < sc.length - 1; i++) tri.push([sc[0], sc[i], sc[i + 1]]);
        tri.forEach(t => t.forEach(p => { pos[g].push(p[0], p[1], p[2]); kol[g].push(baza[0] / 255 * sh, baza[1] / 255 * sh, baza[2] / 255 * sh); }));
        const walec = c.r === "noga" && si > 1;
        if (!walec) sc.forEach((p, i) => { const q = sc[(i + 1) % sc.length]; kr.push(p[0], p[1], p[2], q[0], q[1], q[2]); });
        sc.forEach(p => { for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } });
      });
    });
    const siatka = (g, mat) => { const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(pos[g], 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(kol[g], 3)); return new THREE.Mesh(G, mat); };
    const mo = siatka("o", new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    S.add(mo);
    const GL = new THREE.BufferGeometry(); GL.setAttribute("position", new THREE.Float32BufferAttribute(kr, 3));
    const lin = new THREE.LineSegments(GL, new THREE.LineBasicMaterial({ color: 0x333333 })); lin.renderOrder = 1; S.add(lin);
    if (pos.p.length) { const mp = siatka("p", new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false })); mp.renderOrder = 2; S.add(mp); }
    // kamera prostokątna z przodu, z prawej, z góry – kadr dopasowany do obrysu
    if (kadr) { mn = kadr.slice(0, 3); mx = kadr.slice(3); }
    const c0 = new THREE.Vector3((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2), D = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, D * 6);
    cam.position.copy(c0).addScaledVector(DIR, D * 2); cam.up.set(0, 1, 0); cam.lookAt(c0); cam.updateMatrixWorld(true);
    const inv = cam.matrixWorldInverse, v = new THREE.Vector3(); let a = [1e9, 1e9, -1e9, -1e9];
    const pk = kadr ? [0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [i & 1 ? kadr[3] : kadr[0], i & 2 ? kadr[4] : kadr[1], i & 4 ? kadr[5] : kadr[2]]) : null;
    for (let i = 0; i < (pk ? pk.length : pos.o.length + pos.p.length); i += 3) {
      const arr = pk || (i < pos.o.length ? pos.o : pos.p), j = pk ? i : i < pos.o.length ? i : i - pos.o.length;
      v.set(arr[j], arr[j + 1], arr[j + 2]).applyMatrix4(inv); a = [Math.min(a[0], v.x), Math.min(a[1], v.y), Math.max(a[2], v.x), Math.max(a[3], v.y)];
    }
    let w = a[2] - a[0], h = a[3] - a[1], cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2; const asp = RP[0] / RP[1];
    if (w / h > asp) h = w / asp; else w = h * asp;
    w *= 1.08; h *= 1.08;
    if (opt && opt.okno) { const q = opt.okno; h = q.h; w = h * asp; v.set(...q.c).applyMatrix4(inv); cx = v.x + (0.5 - q.fx) * w; cy = v.y - (0.5 - q.fy) * h; }
    Object.assign(cam, { left: cx - w / 2, right: cx + w / 2, top: cy + h / 2, bottom: cy - h / 2 }); cam.updateProjectionMatrix();
    if (RP !== PX) r.setSize(RP[0], RP[1], false);
    r.render(S, cam);
    const url = r.domElement.toDataURL("image/png");
    if (RP !== PX) r.setSize(PX[0], PX[1], false);
    const pp = opt && (opt.pkt || []).map(q => { v.set(...q).applyMatrix4(inv); return [(v.x - cam.left) / (cam.right - cam.left) * RP[0], (cam.top - v.y) / (cam.top - cam.bottom) * RP[1]]; });
    S.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); });
    return opt ? { u: url, p: pp } : url;
  }

  // svg(model, opcje, klasa) → <svg class="mini ax"> z obrazkiem albo null (brak WebGL / modelu)
  function svg(nazwa, o, cls) {
    if (K.log) K.log.push({ nazwa, o: o ? Object.keys(o).filter(k => k !== "klucz").map(k => k + (typeof o[k] === "boolean" || typeof o[k] === "number" || typeof o[k] === "string" ? "=" + o[k] : "")).join(" ") : "" });     // v113: inwentarz obrazków (test/inwentarz-obrazki.js)
    const kl = JSON.stringify([nazwa, o, cls], (k, v) => v instanceof RegExp ? String(v) : typeof v === "function" ? String(v) : v);
    if (pamiec.has(kl)) return pamiec.get(kl);
    let s = null;
    try { const L = zbuduj(nazwa, o); const u = L && obraz(L, o && o.kadr); if (u) s = `<svg class="${cls || "mini ax"} k3d" viewBox="0 0 80 68" aria-hidden="true"><image href="${u}" width="80" height="68"/></svg>`; }
    catch (e) { s = null; }
    pamiec.set(kl, s);
    return s;
  }

  // ---------- szuflady w rozmiarach układu (15.12, nadzór): szafka budowana w mm z wysokości frontów ----------
  // f – wysokości frontów od dołu [mm] (albo proporcje < 30), o: typ "zew" | "wew" | "dwa", szafka ("klas" | "uch" | "poch" | "slup"), H, sd (szczelina pod dolnym frontem), hl (indeksy frontów)
  function budujSzuflady(f, o) {
    const H = o.H || 720, NOGA = 100, WI = 18, G = 3, GM = o.sz != null ? o.sz : G, GK = i => o.szczeliny && o.szczeliny[i] != null ? o.szczeliny[i] : GM, sd = o.sd != null ? o.sd : 3, D = 510, Wd = 600, wew = o.typ !== "zew", slup = o.szafka === "slup", n = f.length;
    if (f.every(v => v < 30)) {             // proporcje → mm (ekran „Ile szuflad?”)
      const dost = slup ? 283 * n : (wew ? H - 2 * WI - sd - G : o.razem ? o.razem : H - sd - G) - (n - 1) * GM, s = f.reduce((a, v) => a + v, 0);
      f = f.map(v => slup ? 283 : Math.floor(dost * v / s));
    }
    const L = [], box = (n_, r, b, x) => L.push(Object.assign({ n: n_, r, b }, x || {}));
    const y0 = NOGA;
    [[64, 443], [526, 443], [64, 53], [526, 53]].forEach(([x, z]) => box("noga", "noga", [x, 0, z, x + 30, NOGA, z + 30]));
    box("korpus bok", "korpus", [0, y0, 3, WI, y0 + H, D]); box("korpus bok", "korpus", [Wd - WI, y0, 3, Wd, y0 + H, D]);
    box("korpus wieniec", "korpus", [WI, y0, 3, Wd - WI, y0 + WI, D]); box("korpus wieniec", "korpus", [WI, y0 + H - WI, 3, Wd - WI, y0 + H, D]);
    box("plecy", "korpus", [3, y0 + 2, 0, Wd - 3, y0 + H - 3, 3]);
    // 17.12 (pkt 8): z pochwytem – listwa nad korpusem jak w modelu „szafka szuflady 3 sztuki +”; górny front (albo drzwi) ją zasłania
    const wyst = o.szafka === "poch" && o.razem ? Math.max(0, (o.sd0 != null ? o.sd0 : sd) + o.razem - H) : 0;
    if (o.szafka === "poch") { const hp = Math.max(70, wyst + 32);
      box("korpus listwa", "korpus", [0, y0 + H, D - 38, Wd, y0 + H + 18, D]); box("korpus listwa", "korpus", [0, y0 + H + 18, D - 38, Wd, y0 + H + hp, D - 20]); }
    if (o.hlBoki) L.forEach(c => { if (c.n === "korpus bok") c.hl = true; });
    let y = y0 + (wew ? WI : 0) + sd; const fr = [];
    f.forEach((h, i) => {
      const b = wew ? [WI + 3, y, D - 19 - (o.typ === "dwa" ? 22 : 0), Wd - WI - 3, y + h, D - (o.typ === "dwa" ? 22 : 0)] : [2, y, D, Wd - 2, y + h, D + 19];
      fr.push({ b, i });
      if (o.prowadnice) {         // Mocowanie › Prowadnica: szafka bez szuflad, pomarańczowe prowadnice na bokach (oś 57 mm nad dołem frontu)
        const os = y + 57, zp = D - 2 - (o.cof || 0);
        [[WI, WI + 12], [Wd - WI - 12, Wd - WI]].forEach(([a, c]) => box("prowadnica", "okucie2", [a, os - 24, 60, c, os + 24, zp], { hl: true }));
        y += h + GK(i); return;
      }
      // szuflada za frontem: boki, tył i dno (prosta skrzynka)
      const sy0 = y + 12, sy1 = Math.max(sy0 + 40, Math.min(y + h - 25, sy0 + 230)), zf = b[2] - 2, zt = 40;
      box("szuflada", "szuflada", [WI + 12, sy0, zt, WI + 28, sy1, zf]); box("szuflada", "szuflada", [Wd - WI - 28, sy0, zt, Wd - WI - 12, sy1, zf]);
      box("szuflada", "szuflada", [WI + 28, sy0, zt, Wd - WI - 28, sy1, zt + 16]); box("szuflada", "szuflada", [WI + 28, sy0, zt + 16, Wd - WI - 28, sy0 + 16, zf]);
      y += h + GK(i);
    });
    const hl = o.hl || [];
    if (!o.prowadnice) fr.forEach(({ b, i }) => box("front", "front", b, { hl: hl.includes(i), fi: i }));
    if (slup) {          // drzwi nad szufladami (przy szufladach wewnętrznych nad nimi półka)
      if (wew) box("korpus półka", "korpus", [WI, y - G, 3, Wd - WI, y - G + WI, D - 30]);
      const yb = y + (wew ? WI : 0);
      if (y0 + H - 2 - yb > 60 && o.typ !== "dwa") box("front drzwi", "front", [2, yb, D, Wd - 2, y0 + H - 2, D + 19]);
    }
    if (o.typ === "dwa") box("front drzwi", "front", [2, y0 + 2, D, 21, y0 + H - 2 + (wyst ? wyst + 2 : 0), D + 596]);      // drzwi otwarte – widać szuflady za nimi
    return L;
  }
  const DIR_SZ = [0.4, 0.2, 1];
  function svgSzuflady(f, o) {
    const kl = JSON.stringify(["sz", f, o]);
    if (pamiec.has(kl)) return pamiec.get(kl);
    let s = null;
    try { const L = budujSzuflady(f.slice(), o); L.forEach(c => { c.s = sciany(c); }); const u = obraz(L, o.kadr || null, DIR_SZ);
      if (u) s = `<svg class="mini ax k3d sz3d" viewBox="0 0 80 68" aria-hidden="true"><image href="${u}" width="80" height="68"/></svg>`; } catch (e) { s = null; }
    pamiec.set(kl, s); return s;
  }

  // ---------- gotowe obrazki kafelków ----------
  const SZ = /szuflad|mocowanie|panel wewn|reling/;
  // modele Pana Adama do ścieżki zawiasów (v60): sam korpus, otwarty front, 2 fronty na zawiasie równoległym
  const KORPUS = "szafka korpus", OTWARTY = "szafka 60 z otwartym frontem", ROWN = "szafka zawias równoległy front do drontu";
  const waski = c => c.r === "front" && c.b && c.b[3] - c.b[0] < 300, szeroki = c => c.r === "front" && c.b && c.b[3] - c.b[0] >= 300;
  const F1 = c => c.r === "front" && c.b && c.b[5] - c.b[2] < 30, F2 = c => c.r === "front" && c.b && c.b[5] - c.b[2] >= 30;     // narożna: pierwszy front (przodem), drugi (bokiem)
  // v103 (pkt 1): obrazki zawiasów wg rodzaju szafki – stojąca (dolna), wisząca (gorna), słupek; rodzaj podaje kreator (K.zrodloTypu)
  const typ = () => (K.zrodloTypu && K.zrodloTypu()) || "dolna";
  const MOD = {
    klas: { dolna: "szafka 60", gorna: "szafka wisząca pionowa", slupek: "szafka słupek" },
    korpus: { dolna: KORPUS, gorna: "szafka wisząca pojedyńcza korpus", slupek: "szafka regał z półkami" },
    otwarty: { dolna: OTWARTY, gorna: "szafka wisząca pojedyńcza otwarta", slupek: "szafka słupek" },
    wpusz: { dolna: "szafka 60 front wewnętrzny", gorna: "szafka wisząca pojedyńcza front wpuszczany", slupek: "szafka słupek" },
    nar: { dolna: "szafka narożnikowa", gorna: "szafka wisząca narożna", slupek: "szafka narożnikowa" },
    narKorpus: { dolna: "szafka narożnikowa", gorna: "szafka wisząca narożna korpus", slupek: "szafka narożnikowa" },
    rown: { dolna: ROWN, gorna: "szafka wisząca wnękowa zawias równoległy", slupek: ROWN },
  };
  // słupek narożny / równoległy – ta sama szafka powielona 3 razy jedna nad drugą
  // v113 (nadzór, pkt 1 i 4): na ścieżce narożnej / wnękowej każdy obrazek szafki prostej zamieniany na tę odmianę (podświetlony front: pierwszy /
  // drugi front narożnej, front obok blendy); po wyborze „Zawiasy po lewej” / „Skrzydło lewe” wszystkie obrazki lustrzanie (K.zrodloOdmiany – kreator)
  const ODM = { narozna: { klas: "nar", korpus: "narKorpus", otwarty: "nar", wpusz: "nar" }, wneka: { klas: "rown", korpus: "rown", otwarty: "rown", wpusz: "rown" } };
  const odmZ = () => (K.zrodloOdmiany && K.zrodloOdmiany()) || {};
  // lustro całego obrazka (jak widok z lewej strony): bok z zawiasami nadal widoczny; obrazki z własnym o.lustro (przyciski strony) bez zmian
  const lusS = (w, o) => {
    if (!w || (o && o.lustro !== undefined) || !!odmZ().lewa === !!(o && o.bazaL)) return w;     // v117 (pkt 1): o.bazaL – w modelu zawiasy są po lewej, więc lustro przy prawych
    if (K.log && K.log.length) K.log[K.log.length - 1].o += " lustro=true";
    return w.replace("<svg ", '<svg style="transform:scaleX(-1)" ');
  };
  // v114 (nadzór): słupek narożny / wnękowy z jednym frontem – model rozciągnięty w pionie (nogi bez skali); kilka frontów – 3 szafki jedna na drugiej
  const wysoki = nazwa => { const L = czesci(nazwa) || [], ys = L.filter(c => c.r === "noga").map(c => c.b ? c.b[4] : c.y[1]); return { skalaY: { od: ys.length ? Math.max(...ys) : 0, k: 2.8 } }; };
  const sv = (rola, o) => {
    const t = typ(), z = odmZ(), zam = ODM[z.odm] && ODM[z.odm][rola]; o = o || {};
    if (zam) { rola = zam; if (Array.isArray(o.hl) || o.hlFront) o = Object.assign({}, o, { hl: z.odm === "narozna" ? (z.etap === 2 ? F2 : F1) : szeroki });
      if (o.hlBok && z.odm === "wneka") o = Object.assign({}, o, { hlBok: undefined, hl: waski }); }     // wnękowa: prowadnik na blendzie
    const nazwa = MOD[rola][t] || MOD[rola].dolna;
    return lusS(svg(nazwa, Object.assign({}, o, t === "slupek" && (rola === "nar" || rola === "narKorpus" || rola === "rown") ? (z.kilka ? { stos: 3 } : wysoki(nazwa)) : {})), o);
  };
  const zwykla = () => !ODM[odmZ().odm];     // v117: szafka prosta (klasyczna)
  const XL = () => typ() === "gorna" ? 310 : 510, XP = () => typ() === "gorna" ? 450 : 700;     // narożna: x łącznikowych prowadników / prowadników przy boku
  const K = {
    // zawiasy
    // rodzaj szafki: dolna (na nogach), górna (wisząca, bez nóg), słupek
    szafka: typ => typ === "gorna" ? svg("szafka wisząca pionowa") : typ === "slupek" ? svg("szafka słupek") : svg("szafka 60"),
    // etap 1 – front przodem (na korpusie, zawias 155°), etap 2 – front bokiem (na froncie 1, zawias uzupełniający)
    narozna: e => sv("nar", { klucz: e, hl: c => (c.r === "front" && c.b && ((c.b[5] - c.b[2] < 30) === (e === 1))) || (e === 1 ? /^zawias narożnikowy$/ : /łącznikowy/).test(c.n) }),
    // prowadnik na froncie obok: narożna – prowadnik na pierwszym froncie; równoległy – wąski front obok drzwi
    prowadnikFront: odm => { const xl = XL(); if (odm === "zwykla") return sv("rown", { klucz: "pfz", hl: waski });     // v113: klasyczna – front obok frontu (model „front do frontu”), sąsiedni front pomarańczowy
      return odm === "odmiana" ? sv("nar", { bez: /zawias|prowadnik/ }) : odm === "wneka" ? sv("rown", { klucz: "pf", hl: waski }) : sv("nar", { klucz: "pf" + xl, hl: new Function("c", `return (c.r === "front" && c.b && c.b[5] - c.b[2] < 30) || (/prowadnik/.test(c.n) && c.b && c.b[0] < ${xl})`) }); },
    wneka: () => sv("rown", { klucz: "bl", hl: waski }),           // grubość blendy – blenda (wąski front) pomarańczowa
    wnekaOdmiana: () => sv("rown"),
    rownObok: () => sv("rown", { klucz: "ob", hl: szeroki }),       // drzwi na równo z frontem obok
    // v97 (Pan Adam): położenie frontu względem blendy / drugiego frontu względem pierwszego – front przesunięty o dy (na żywo, + w górę)
    rownPrzes: (dy, lustro) => sv("rown", { klucz: "rp", wysun: { dy, f: szeroki }, hl: szeroki, lustro }),
    // v99 (Pan Adam): położenie frontu względem dolnej krawędzi szafki – front przesunięty o dy (klasyczna, górna, słupek, narożna – pierwszy front)
    frontPrzes: (dy, odp) => {
      const odm = odp && odp.odmiana, sz = odp && odp.szafka;
      if (odm === "narozna") return sv("nar", { klucz: "fp", wysun: { dy, f: F1 }, hl: F1 });
      if (odm === "wneka") return sv("rown", { klucz: "fp", wysun: { dy, f: szeroki }, hl: szeroki });
      return sv("klas", { klucz: "fp", wysun: { dy }, hl: c => c.r === "front", bez: /^(zawias|prowadnik)/ });
    },
    // v99 (Pan Adam): narożna – 4 przyciski Mocowania na tej samej szafce narożnej (lustro przy zawiasach po lewej)
    // v104 (pkt 7): a) korpus narożnej (bez frontów) z płytkami prowadnika na boku, b) same otwory puszek w pierwszym froncie,
    // c) pierwszy front przezroczysty z krzyżykami w miejscach prowadników po drugiej stronie, d) otwory puszek w drugim froncie
    narMoc: m => m === "korpus" ? sv("nar", { klucz: "m1" + XP(), bez: /^(front|zawias)/, hl: new Function("c", `return /^prowadnik/.test(c.n) && c.b && c.b[0] > ${XP()}`), ukryj: new Function("c", `return /^prowadnik/.test(c.n) && c.b && c.b[0] < ${XL()}`) })
      : m === "zawias-korpus" ? sv("nar", { klucz: "m2", bez: /^(zawias|prowadnik)/, puszki: { r: 30, f: F1 } })
      : m === "front" ? sv("nar", { klucz: "m3", przezr: F1, krzyzF1: 1, bez: /^(zawias|prowadnik)/ })
      : sv("nar", { klucz: "m4", bez: /^(zawias|prowadnik)/, puszki: { r: 30, f: F2 } }),
    narPrzes: dy => sv("nar", { klucz: "np", wysun: { dy, f: c => c.b[5] - c.b[2] >= 30 }, hl: c => c.r === "front" && c.b && c.b[5] - c.b[2] >= 30 }),
    // v60: kroki po wyborze szafki narożnej / na zawiasie równoległym – obrazek tej szafki (null → obrazek zwykłej szafki)
    wgOdmiany: (klucz, arg, odp) => {
      const odm = odp && odp.odmiana, et = (odp && odp.etap) || 1, hlF = c => c.r === "front";
      if (odm === "narozna") {
        if (klucz === "front" || klucz === "zawias") return K.narozna(et);
        if (klucz === "strona") return sv("nar", { przezr: 1, hl: /^zawias/, lustro: arg === "lewe" });
        if (klucz === "uklad") return arg === "gora" ? (typ() === "dolna" ? lusS(svg("szafka narożnikowa +", { hl: hlF }), {}) : sv("nar", { wysun: { dy: 60 }, hl: hlF })) : arg === "dol" ? sv("nar", { wysun: { dy: -60 }, hl: hlF }) : sv("nar", { hl: et === 2 ? F2 : F1 });
      }
      if (odm === "wneka") {
        if (klucz === "front" || klucz === "zawias") return sv("rown", { klucz: "ob", hl: szeroki });
        if (klucz === "strona") return sv("rown", { uchwyt: "pionowy", uchwytFi: 0, lustro: arg === "lewe" });
        if (klucz === "uklad") return arg === "gora" || arg === "dol" ? sv("rown", { wysun: { dy: arg === "gora" ? 60 : -60 }, hl: szeroki }) : sv("rown", { hl: szeroki });
      }
      return null;
    },
    kat: () => typ() === "slupek" && !ODM[odmZ().odm] ? lusS(svg("szafka słupek", { otworz: { kat: 110 }, hl: /^(zawias|prowadnik)/ }), {}) : sv("otwarty", { plytki: 1, puszki: { r: 28, od: 70 }, bazaL: zwykla() }),       // zawias pomarańczowy: puszka we froncie, płytka na boku
    katRown: () => sv("rown"),
    // v117 (pkt 3, Pan Adam): ekran „Rodzaj frontu” – zawsze to samo zbliżenie na prawy górny róg zwykłej szafki
    frontRog: t => svg(t === "wpuszczany" ? "szafka 60 front wewnętrzny" : "szafka 60", { klucz: "rog", hl: [0], bez: /^(zawias|prowadnik|noga)/, kadr: [440, 690, 440, 600, 820, 522] }),
    front: t => sv(t === "wpuszczany" ? "wpusz" : "klas", { hl: [0] }),
    strona: s => sv("klas", { przezr: 1, hl: /^zawias/, uchwyt: "pionowy", lustro: s === "lewe" }),
    // przyrząd przy boku korpusu (od wewnątrz) – bok pomarańczowy; "plytki" (mocowanie) – pomarańczowe tylko płytki prowadnika
    prowadnik: x => x === "plytki" ? sv("korpus", { plytki: 1, bazaL: zwykla() }) : sv("korpus", { hlBok: "p" }),     // v113: bok po stronie zawiasów (po prawej; przy lewej – lustro obrazka)
    // front – otwory pod puszkę: sama formatka frontu, 2 pomarańczowe kółka puszek; v117 (pkt 2, Pan Adam): front ustawiony jak otwarty –
    // równolegle do boku z prowadnikami, puszki przy krawędzi położonej głębiej (przy szafce)
    zawias: () => sv("klas", { bez: /^(zawias|prowadnik)/, puszki: { r: typ() === "slupek" ? 45 : 26, od: typ() === "slupek" ? 60 : 42 }, frontOtw: 1, bazaL: zwykla() }),
    uklad: u => u === "gora" ? (typ() === "dolna" && !ODM[odmZ().odm] ? lusS(svg("szafka 60 +", { hl: [0] }), {}) : sv("klas", { wysun: { dy: 60 }, hl: [0] })) : u === "dol" ? sv("klas", { wysun: { dy: -60 }, hl: [0] }) : sv("klas"),
    // słupek: klasyczny – model słupka z podziałem frontów; narożny / równoległy – ta szafka powielona n razy jedna nad drugą
    slupekFronty: (n, odm) => odm === "wneka" || odm === "narozna" ? lusS(svg(odm === "wneka" ? ROWN : "szafka narożnikowa", n > 1 ? { stos: n } : wysoki(odm === "wneka" ? ROWN : "szafka narożnikowa")), {})
      : n > 1 ? lusS(svg("szafka słupek", { fronty: Array(n).fill(1), bez: /^(zawias|prowadnik)/ }), {}) : lusS(svg("szafka słupek", {}), {}),
    // szuflady
    rodzaj: typ => typ === "dwa" ? svg("szafka szuflady wewnętrzne", { przezr: 1, hl: c => c.r === "szuflada" })
      : typ === "wew" ? svg("szafka szuflady front wewnętrzny") : svg("szafka szuflady 3 szt"),
    // szuflady (15.12): wagi = wysokości frontów od dołu [mm] albo proporcje; o.typ "wew" – fronty w korpusie, "dwa" – za drzwiami (front przezroczysty);
    // o.slup – słupek: szuflady na dole, nad nimi drzwi (reszta wysokości o.H); o.hl – podświetlony front (od dołu)
    szuflady: (wagi, o) => {
      o = o || {}; const hl = o.hl != null ? [o.hl] : undefined;
      if (o.H) return svgSzuflady(wagi, { typ: o.typ || "zew", szafka: o.szafka || (o.slup ? "slup" : "klas"), H: o.H, razem: o.razem, sd: o.sd, sz: o.sz, szczeliny: o.szczeliny, sd0: o.sd0, hl: hl || [] });
      if (o.slup) {
        const H = o.H || 2000, f = wagi.map(v => v < 30 ? 283 : v), suma = f.reduce((a, v) => a + v, 0);
        return svg("szafka słupek", { bez: /^(zawias|prowadnik)/, fronty: [...f, Math.max(200, H - suma - 3 * f.length)], hl: hl || f.map((_, i) => i), przezr: o.typ === "dwa" ? 1 : undefined });
      }
      if (o.typ === "dwa") return svg("szafka szuflady wewnętrzne", { przezr: 1, hl: c => c.r === "szuflada" });
      if (o.typ === "wew") return svg("szafka szuflady front wewnętrzny", { fronty: wagi, hl });
      return svg("szafka szuflady 3 szt", { bez: SZ, fronty: wagi, hl });
    },
    // 17.12 (pkt 8): Mocowanie na wybranym meblu (f – fronty albo proporcje, o – mebel z js/app.js)
    mocProwadnica: (f, o) => o ? svgSzuflady(f, { typ: o.typ, szafka: o.szafka, H: o.H, razem: o.razem, sd: o.sd, sz: o.sz, szczeliny: o.szczeliny, cof: o.cof, prowadnice: 1 }) : svg("szafka szuflady 3 szt", { bez: new RegExp(SZ.source + "|^front"), hlBok: "l" }),
    mocFront: (f, o) => o ? svgSzuflady(f, { typ: o.typ, szafka: o.szafka, H: o.H, razem: o.razem, sd: o.sd, sz: o.sz, szczeliny: o.szczeliny, hl: f.map((_, i) => i) }) : svg("szafka szuflady 3 szt", { bez: SZ, hl: [1] }),
    // „Jaka to szafka?” w dziale Szuflady – z wybranym rodzajem szuflady; ten sam kadr, żeby było widać różnicę wysokości (słupek osobno)
    szafkaSzuflad: (typ, rodzaj) => { const H = { klas: 720, uch: 780, poch: 720, slup: 2000 }[typ], z = rodzaj !== "zew";
      const f = typ === "slup" ? [283, 283, 283] : [2, 2, 1];
      return svgSzuflady(f, { typ: rodzaj, szafka: typ, H, razem: typ === "poch" ? 755 : null, sd: 3, hl: typ === "slup" ? [0, 1, 2] : typ === "poch" && !z ? [2] : [], hlBoki: typ === "uch", kadr: typ === "slup" ? null : [0, 0, 0, 600, 890, rodzaj === "dwa" ? 1106 : 529] }); },
    // rodzaj szafki (szafka.js)
    szafkaRodzaj: typ => typ === "slup" ? svg("szafka słupek", { bez: /^(zawias|prowadnik)/, fronty: [283, 283, 283, 1100], hl: [0, 1, 2] })
      : typ === "poch" ? svg("szafka szuflady 3 sztuki +", { bez: SZ, hl: [2] })
      : typ === "uch" ? svg("szafka szuflady 3 szt", { bez: SZ, skalaY: { od: 100, k: 780 / 720 }, uchwyt: "poziomy", hlUchwyt: 1 }) : svg("szafka szuflady 3 szt", { bez: SZ }),
    // AVENTOS (szafka wisząca z podnośnikiem HKS)
    aventos: id => svg("szafk wisząca jamnik", { hl: /HKS/, klapa: id === "hl" ? { typ: "pion" } : id === "hs" ? { typ: "uchylPion" } : id === "hf" ? { typ: "skladana", kat: 55 } : { typ: "uchyl", kat: 65 } }),
    podnosnik: () => svg("szafk wisząca jamnik", { bez: /^front/, hl: /HKS/ }),
    aventosFront: () => svg("szafk wisząca jamnik", { klapa: { typ: "uchyl", kat: 65 }, hl: c => c.r === "front" }),
    // rodzaje okuć (index.html)
    okucia: {
      szuflady: () => svg("szafka szuflady 3 szt", { bez: SZ }),
      zawiasy: () => svg("szafka 60", { przezr: 1, hl: /^zawias/ }),
      podnosniki: () => K.aventos("hks"),
      chowane: () => svg("szafka 60", { otworz: { kat: 90 }, chowane: 1, hl: c => c.r === "front" }),
      uchwyty: () => svg("szafka 60", { uchwyt: "pionowy", hlUchwyt: 1 }),
      polki: () => svg("szafka regał z półkami", { hl: c => c.r === "korpus" && c.b && c.b[4] - c.b[1] < 30 && c.b[1] > 150 && c.b[4] < 1850 }),
    },
  };
  K.svg = svg; K.czesci = czesci; K.sciany = sciany; K.obraz = obraz; K.KOL = KOL;      // słupki: js/slupki-3d.js
  K.zbuduj = zbuduj;
  window.SZAFKI_3D = K;

  // kafelki „Rodzaje okuć” (statyczne w index.html) – podmiana rysunku, gdy model się narysuje
  function okucia() {
    const kw = [...document.querySelectorAll("#ekr-okucia .kw")];
    const ktory = b => { const t = (b.querySelector("b") || {}).textContent || ""; return b.dataset.grupa || (/chowane/i.test(t) ? "chowane" : /Uchwyty/.test(t) ? "uchwyty" : /Półki/.test(t) ? "polki" : ""); };
    kw.forEach(b => { const k = ktory(b), f = K.okucia[k], s0 = b.querySelector("svg"); if (!f || !s0) return; const s = f(); if (s) s0.outerHTML = s.replace('class="mini ax k3d"', 'class="k3d"'); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", okucia); else okucia();
})();
