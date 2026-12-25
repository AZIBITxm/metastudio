# -*- coding: utf-8 -*-
"""Miniatury przyrządu renderowane z modelu 3D aplikacji (js/modele.js) → ikony/v21-*.webp.   python przymiar/aplikacja/obrazki-v21.py"""
import asyncio, base64, functools, http.server, os, threading
from playwright.async_api import async_playwright
TU = os.path.dirname(os.path.abspath(__file__))
JS = r"""async () => {
  const V = PRZYMIAR_V21, W = 420, H = 372, R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(W, H); R.setClearColor(0, 0);
  const listwa = () => { const g = new THREE.Group(), l = V.listwa("L"), p = V.listwa("P"); p.position.x = V.OD.P; g.add(l, p); return g; };
  const zes = (g, s, o) => { const z = V.zestaw(); z.ustaw(o || {}); z.g.position.x = s; g.add(z.g); };
  const pelny = n => { const g = listwa(); n.forEach(s => zes(g, s)); g.rotation.z = Math.PI / 2; return g; };      // listwa pionowo, płaskowniki w lewo – jak na prawym boku
  const rys = async (g, dir, cel, zoom, od) => {
    const S = new THREE.Scene(); S.add(new THREE.HemisphereLight(0xffffff, 0xb9b2a8, 0.95)); const d = new THREE.DirectionalLight(0xffffff, 0.55); d.position.set(-200, 400, 600); S.add(d); S.add(g); g.updateMatrixWorld(true);
    for (let i = 0; i < 80 && !V.odslonMaty(); i++) await new Promise(r => setTimeout(r, 50));
    const b = new THREE.Box3().setFromObject(g), c = cel ? new THREE.Vector3(...cel) : b.getCenter(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(20, W / H, 1, 9000);
    const k = new THREE.Vector3(...dir).normalize(), ustaw = o => { cam.position.copy(c).addScaledVector(k, o); cam.lookAt(c); cam.updateMatrixWorld(true); };
    if (zoom) ustaw(zoom); else { let o = od || 300; const r = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); for (; o < 8000; o += od ? 3 : 20) { ustaw(o); if (r.every(q => { const p = q.clone().project(cam); return Math.abs(p.x) < .97 && Math.abs(p.y) < .97; })) break; } }
    R.render(S, cam); R.render(S, cam); return R.domElement.toDataURL("image/webp", 0.88);
  };
  const jeden = new THREE.Group(); zes(jeden, 0, { baza: 54 });
  jeden.rotation.z = Math.PI / 2;
  const opis = listwa(); zes(opis, 200); opis.children[1].visible = false; opis.remove(opis.children[1]);
  // ---------- małe obrazki do wykazu części (js/legenda.js, WYKAZ) ----------
  const mat = c => new THREE.MeshStandardMaterial({ color: c, metalness: 0.15, roughness: 0.5 }), MT = Object.assign({}, V.MAT, { stal: mat(0xa9b0b7), nikiel: mat(0xc4c8ce), mosiadz: mat(0xd0a94e) }), KR = new THREE.LineBasicMaterial({ color: 0x3a3e44 }), pom = g => { const o = new THREE.Group(); o.add(...g); return o; };
  const wal = (r0, r1, a, b, m, s) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, b - a, s || 40), m); x.rotation.x = Math.PI / 2; x.position.z = (a + b) / 2;      // oś z
    if (!s || s < 12) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(x.geometry, 40), KR); x.add(e); } return x; };
  const ciemny = new THREE.MeshBasicMaterial({ color: 0x24282d });
  const gwint = (r, a, b, m) => { const o = [wal(r * .86, r * .86, a, b, m)]; for (let z = a + .4; z < b - .3; z += .8) o.push(wal(r, r * .86, z, z + .4, m, 32)); return o; };
  const stozk = (r, dl, rl, krzyz) => pom([wal(r, rl, -(rl - r), 0, MT.stal), ...(krzyz ? [0, 1].map(i => { const q = new THREE.Mesh(new THREE.BoxGeometry(rl * 1.1, rl * .26, .1), ciemny); q.rotation.z = i * Math.PI / 2 + .5; q.position.z = .05; return q; }) : [wal(r * .62, r * .62, 0, .05, ciemny, 6)]), ...gwint(r, -dl, -(rl - r), MT.stal)]);
  const pokr = (r, dl, rl, h, sz) => { const o = [...gwint(r, -dl, 0, MT.pomarancz), wal(rl, rl, sz, sz + h, MT.pomarancz)]; if (sz) o.push(wal(r, r, 0, sz, MT.pomarancz)); for (let i = 0; i < 24; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, h), MT.pomarancz); q.position.set(rl * Math.cos(i * Math.PI / 12), rl * Math.sin(i * Math.PI / 12), sz + h / 2); q.rotation.z = i * Math.PI / 12; o.push(q); } return pom(o); };
  const mufa = (r, dl, rk, k, m) => pom([...gwint(r, -dl, 0, m), wal(rk, rk, 0, k, m), wal(r * .52, r * .52, k, k + .05, ciemny)]);
  const tylko = (g, mat, tak, max) => { const o = new THREE.Group(), d = g.children.slice(); let n = 0; d.forEach((c, i) => { if (!c.isMesh || (c.material === mat) !== tak || (max && n >= max)) return; n++; const l = d[i + 1]; o.add(c); if (l && l.isLineSegments) o.add(l); }); return o; };      // sama blaszka albo sama część bez blaszki
  const bezBl = k => { const o = tylko(V.czesc(k), MT.alu2, false); return o; };
  const bb = V.bolecBez(); bb.rotation.x = Math.PI / 2; const bbg = pom([bb]), uk = [-0.55, -1, 0.75], sr = [-0.8, -1, 0.9];
  const maly = { "cz-1l": [V.listwa("L"), uk], "cz-1p": [V.listwa("P"), uk], "cz-uchwyt": [bezBl("U"), [0.8, -1, 0.9]], "cz-blaszka": [tylko(V.czesc("U"), MT.alu2, true), [0.8, -1, 0.9]], "cz-plaskownik": [V.czesc("T"), uk],
    "cz-nakladka": [V.czesc("N"), uk], "cz-blaszka-nakladki": [tylko(V.czesc("N"), MT.alu2, true, 1), uk], "cz-bolec": [V.bolec(), [-0.8, -1, 0.35]], "cz-bolec-bez-lba": [bbg, [-0.8, -1, 0.5]],
    "cz-pokretlo-uchwytu": [pokr(2.5, 20, 6, 6, 0), sr], "cz-pokretlo-nakladki": [pokr(2, 16, 6, 3.5, 3.7), sr], "cz-sruba-m4x8": [stozk(2, 8, 4), sr], "cz-sruba-m4x16": [stozk(2, 16, 4, 1), sr], "cz-sruba-m4x30": [stozk(2, 30, 4), sr],
    "cz-sruba-m3x16": [stozk(1.5, 16, 2.8, 1), sr], "cz-mufa-m4-uchwyt": [mufa(4, 9, 5, 1, MT.nikiel), sr], "cz-mufa-m4-nakladka": [mufa(2.8, 7.5, 3.55, .6, MT.mosiadz), sr], "cz-mufa-m3-nakladka": [mufa(2, 5.1, 2.75, .6, MT.mosiadz), sr] };
  const cz = {}; R.setSize(208, 148); for (const k in maly) cz[k] = await rys(maly[k][0], maly[k][1], null, 0, 30); R.setSize(W, H);
  return { ...cz, "v21-pelny": await rys(pelny([70, 343, 616]), [-0.25, 0.12, 1]), "v21-plaskownik": await rys(jeden, [-0.3, -0.45, 1]),
    "v21-opis": await rys(opis, [-0.35, -0.9, 1]), "v21-odczyt": await rys(pelny([100]), [0.02, 0.1, 1], [0, 100, 0], 430) };
}"""
class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    http.server.ThreadingHTTPServer.request_queue_size = 200
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=TU)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome"); pg = await br.new_page()
        await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html"); await pg.wait_for_function("window.PRZYMIAR_V21")
        for n, d in (await pg.evaluate(JS)).items():
            b = base64.b64decode(d.split(",")[1]); open(os.path.join(TU, "ikony", n + ".webp"), "wb").write(b); print(n, len(b) // 1024, "KB")
        await br.close()
    srv.shutdown()
asyncio.run(main())
