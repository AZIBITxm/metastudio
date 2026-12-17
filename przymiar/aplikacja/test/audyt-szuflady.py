# Audyt ścieżki „Szuflady” – python przymiar/aplikacja/test/audyt-szuflady.py [ziarna…] [los=N – N losowych ścieżek zamiast całego drzewa]   (wymaga: pip install playwright, Chrome)
# Sam stawia serwer http na katalogu przymiar/, otwiera aplikację, odpala test/audyt-szuflady.js. Kod wyjścia 1 przy błędach.
# Szczegóły ostatniego przebiegu: test/audyt-szuflady-ostatni.json
import asyncio, sys, json, threading, http.server, functools, os
from playwright.async_api import async_playwright
KAT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))      # …/przymiar
class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serwer():
    http.server.ThreadingHTTPServer.request_queue_size = 200      # 17.12: domyślna kolejka 5 gubiła skrypty (np. js/fronty-silnik.js) przy wielu stronach naraz
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=KAT)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
async def main():
    arg = [x for x in sys.argv[1:] if not x.startswith(("max=", "los="))]; los = ([int(x[4:]) for x in sys.argv[1:] if x.startswith("los=")] or [0])[0]; mx = [int(x[4:]) for x in sys.argv[1:] if x.startswith("max=")]
    ziarna = [int(x) for x in arg] or [0, 1, 2]; mx = mx[0] if mx else 40000
    srv = serwer(); port = srv.server_address[1]; razem = 0; typy = {}; uwagi = {}; bledy = []
    js = open(os.path.join(KAT, "aplikacja", "test", "audyt-szuflady.js"), encoding="utf8").read()
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome")
        for z in ziarna:
            pg = await br.new_page(viewport={"width": 375, "height": 812})
            pg.on("pageerror", lambda e: print("BŁĄD STRONY", str(e)[:300]))
            await pg.goto(f"http://127.0.0.1:{port}/aplikacja/index.html"); await pg.wait_for_function("window.KREATOR_SZUFLAD_UI && window.KREATOR_SZUFLAD_UI.dane() && window.SILNIK && window.FRONTY_SILNIK && window.KREATOR_FRONTU_SZUFLADY && !!window.KREATOR_PLASKOWNIK && typeof window.SLUPKI === \"function\""); await pg.wait_for_timeout(1000)
            await pg.add_script_tag(content=js)
            r = await pg.evaluate(f"window.AUDYT_SZUFLADY({{ seed: {z}, max: {mx}, los: {los} }})")
            razem += r["kombinacje"]; bledy += r["bledy"]
            for k, v in r["typy"].items(): typy[k] = typy.get(k, 0) + v
            for k, v in r["uwagi"].items(): uwagi[k] = uwagi.get(k, 0) + v
            print(f"ziarno {z}: {r['kombinacje']} kombinacji, błędów {sum(r['typy'].values())}")
            await pg.close()
        await br.close()
    print(f"RAZEM: {razem} kombinacji, błędów {sum(typy.values())}")
    for k, v in sorted(typy.items(), key=lambda x: -x[1]): print(f"  {v:5d} × {k}")
    if uwagi: print("uwagi (nie błędy):")
    for k, v in sorted(uwagi.items(), key=lambda x: -x[1]): print(f"  {v:5d} × {k}")
    json.dump(bledy, open(os.path.join(KAT, "aplikacja", "test", "audyt-szuflady-ostatni.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    srv.shutdown(); sys.exit(1 if typy else 0)
asyncio.run(main())
