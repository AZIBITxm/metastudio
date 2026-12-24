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
  const rys = async (g, dir, cel, zoom) => {
    const S = new THREE.Scene(); S.add(new THREE.HemisphereLight(0xffffff, 0xb9b2a8, 0.95)); const d = new THREE.DirectionalLight(0xffffff, 0.55); d.position.set(-200, 400, 600); S.add(d); S.add(g); g.updateMatrixWorld(true);
    for (let i = 0; i < 80 && !V.odslonMaty(); i++) await new Promise(r => setTimeout(r, 50));
    const b = new THREE.Box3().setFromObject(g), c = cel ? new THREE.Vector3(...cel) : b.getCenter(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(20, W / H, 1, 9000);
    const k = new THREE.Vector3(...dir).normalize(), ustaw = o => { cam.position.copy(c).addScaledVector(k, o); cam.lookAt(c); cam.updateMatrixWorld(true); };
    if (zoom) ustaw(zoom); else { let o = 300; const r = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); for (; o < 8000; o += 20) { ustaw(o); if (r.every(q => { const p = q.clone().project(cam); return Math.abs(p.x) < .97 && Math.abs(p.y) < .97; })) break; } }
    R.render(S, cam); R.render(S, cam); return R.domElement.toDataURL("image/webp", 0.88);
  };
  const jeden = new THREE.Group(); zes(jeden, 0, { baza: 54 });
  jeden.rotation.z = Math.PI / 2;
  const opis = listwa(); zes(opis, 200); opis.children[1].visible = false; opis.remove(opis.children[1]);
  return { "v21-pelny": await rys(pelny([70, 250, 436, 616]), [-0.25, 0.12, 1]), "v21-plaskownik": await rys(jeden, [-0.3, -0.45, 1]),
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
