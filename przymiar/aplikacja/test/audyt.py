# Audyt animacji „Zawiasy” – python przymiar/aplikacja/test/audyt.py [ziarna…]   (wymaga: pip install playwright, Chrome)
# Sam stawia serwer http na katalogu przymiar/, otwiera aplikację, odpala test/audyt-zawiasy.js. Kod wyjścia 1 przy błędach.
import asyncio, sys, json, threading, http.server, functools, os, socketserver
from playwright.async_api import async_playwright
KAT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))      # …/przymiar
class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serwer():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=KAT)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
http.server.ThreadingHTTPServer.request_queue_size = 200
async def main():
    ziarna = [int(x) for x in sys.argv[1:]] or [0, 1, 2]
    srv = serwer(); port = srv.server_address[1]; razem = 0; typy = {}; bledy = []; zaokr = {}; slupki = {}; rysunki = {}
    js = open(os.path.join(KAT, "aplikacja", "test", "audyt-zawiasy.js"), encoding="utf8").read()
    async with async_playwright() as p:
        async def jedno(z):
            nonlocal razem, bledy
            br = await p.chromium.launch(channel="chrome")      # osobna przeglądarka na ziarno – w jednej karty blokują się nawzajem
            pg = await br.new_page(viewport={"width": 375, "height": 812})
            pg.on("pageerror", lambda e: print("BŁĄD STRONY", str(e)[:200]))
            await pg.goto(f"http://127.0.0.1:{port}/aplikacja/index.html"); await pg.wait_for_function("window.APLIKACJA && window.KREATOR_ZAWIASOW && window.FRONTY_SILNIK"); await pg.wait_for_timeout(1500)
            await pg.add_script_tag(path=os.path.join(KAT, "aplikacja", "test", "wynik-film.js")); await pg.add_script_tag(content=js)
            r = await pg.evaluate(f"window.AUDYT_ZAWIASY({{ seed: {z} }})")
            razem += r["kombinacje"]; bledy += r["bledy"]
            for k, v in (await pg.evaluate("WYNIK_FILM.ile")).items(): rysunki[k] = rysunki.get(k, 0) + v
            for k, v in r.get("slupki", {}).items(): slupki[k] = slupki.get(k, 0) + v
            for k, v in r.get("zaokr", {}).items(): zaokr[k] = zaokr.get(k, 0) + v
            for k, v in r["typy"].items(): typy[k] = typy.get(k, 0) + v
            print(f"ziarno {z}: {r['kombinacje']} kombinacji, błędów {sum(r['typy'].values())}")
            if "-v" in os.environ.get("AUDYT", ""): print("  odległości bolca od krawędzi:", sorted(r["hist"].items(), key=lambda x: -x[1])[:12])
            await br.close()
        await asyncio.gather(*[jedno(z) for z in ziarna])      # równolegle
    print(f"RAZEM: {razem} kombinacji, błędów {sum(typy.values())}")
    for k, v in sorted(typy.items(), key=lambda x: -x[1]): print(f"  {v:5d} × {k}")
    print("W tym słupki:", slupki)
    print("rysunek wyniku = film, porównane rysunki:", {k: v for k, v in rysunki.items() if v})
    if zaokr: print("Znane zaokrąglenie do gotowych ustawień:", zaokr)
    json.dump(bledy, open(os.path.join(KAT, "aplikacja", "test", "audyt-ostatni.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    srv.shutdown(); sys.exit(1 if typy else 0)
asyncio.run(main())
