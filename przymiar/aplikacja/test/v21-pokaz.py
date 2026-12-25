# -*- coding: utf-8 -*-
"""Zrzuty nowych ruchów v21 (test/v21-pokaz.js) – python przymiar/aplikacja/test/v21-pokaz.py <folder na zrzuty>
Wypisuje błędy konsoli; kod wyjścia 1 przy błędzie."""
import asyncio, functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.async_api import async_playwright
KAT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = sys.argv[1]; bledy = []
class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer.request_queue_size = 200
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=KAT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
async def przebieg(br, W, H, scen, sil, q):
    pg = await br.new_page(viewport={"width": W, "height": H}); n = f"{scen}-{W}"
    pg.on("pageerror", lambda e: bledy.append(f"{n}: {str(e)[:300]}")); pg.on("console", lambda m: bledy.append(f"{n}: {m.text[:300]}") if m.type == "error" else None)
    await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/aplikacja/index.html?{q}"); await pg.wait_for_timeout(2500)
    await pg.add_script_tag(path=os.path.join(KAT, "aplikacja", "test", "v21-pokaz.js"))
    ile = await pg.evaluate(f"{sil}.zaladuj(V21_POKAZ.{scen}), V21_POKAZ.{scen}.kroki.length"); zr = []
    for i in range(ile):
        p = await pg.evaluate(f"{sil}.idz({i}), (V21_POKAZ.{scen}.kroki[{i}].punktuj || []).length"); await pg.wait_for_timeout(2600 + 1200 * p)
        zr.append(Image.open(io.BytesIO(await pg.locator("#scena").screenshot())).convert("RGB"))
    await pg.close(); w = 480 if W > 600 else 300; h = int(zr[0].height * w / zr[0].width); k = 4 if W > 600 else 6
    M = Image.new("RGB", (w * min(k, ile), h * ((ile + k - 1) // k)), "white")
    for i, z in enumerate(zr): M.paste(z.resize((w, h)), (i % k * w, i // k * h))
    M.save(os.path.join(OUT, f"pokaz-{n}.png")); print(n, ile, "kroków", flush=True)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome")
        await asyncio.gather(*[przebieg(br, W, H, *s) for W, H in ((1024, 768), (375, 812)) for s in (("szuflady", "SILNIK", "demo"), ("bezListwy", "SILNIK", "demo"), ("front", "FRONTY_SILNIK", "front=listwa"))])
        await br.close()
    print("błędy:", bledy or "brak"); srv.shutdown(); sys.exit(1 if bledy else 0)
asyncio.run(main())
