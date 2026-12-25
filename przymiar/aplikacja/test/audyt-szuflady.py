# Audyt ścieżki „Szuflady” – python przymiar/aplikacja/test/audyt-szuflady.py [ziarna…] [los=N – N losowych ścieżek zamiast całego drzewa]   (wymaga: pip install playwright, Chrome)
# Drzewo dzieli się na 8 części (co ósmy system) sprawdzane równolegle; czesci=N zmienia podział. Na końcu: czy sprawdzono wszystkie 133 pozycje tabeli T6.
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
    arg = [x for x in sys.argv[1:] if not x.startswith(("max=", "los=", "czesci="))]; los = ([int(x[4:]) for x in sys.argv[1:] if x.startswith("los=")] or [0])[0]; mx = [int(x[4:]) for x in sys.argv[1:] if x.startswith("max=")]
    ziarna = [int(x) for x in arg] or [0, 1, 2]; mx = mx[0] if mx else 40000
    cz = ([int(x[7:]) for x in sys.argv[1:] if x.startswith("czesci=")] or [8])[0]; t6 = json.load(open(os.path.join(KAT, "aplikacja", "test", "szuflady-otwory.json"), encoding="utf8")); poz = set(); ile = {}; sysF = set()
    srv = serwer(); port = srv.server_address[1]; razem = 0; typy = {}; uwagi = {}; bledy = []; rysunki = {}
    js = open(os.path.join(KAT, "aplikacja", "test", "audyt-szuflady.js"), encoding="utf8").read()
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome")
        sem = asyncio.Semaphore(6)
        async def czesc(z, i):
            async with sem:
                pg = await br.new_page(viewport={"width": 375, "height": 812})
                pg.on("pageerror", lambda e: print("BŁĄD STRONY", str(e)[:300]))
                await pg.goto(f"http://127.0.0.1:{port}/aplikacja/index.html"); await pg.wait_for_function("window.KREATOR_SZUFLAD_UI && window.KREATOR_SZUFLAD_UI.dane() && window.SILNIK && window.FRONTY_SILNIK && window.KREATOR_FRONTU_SZUFLADY && !!window.KREATOR_PLASKOWNIK && typeof window.SLUPKI === \"function\""); await pg.wait_for_timeout(1000)
                await pg.add_script_tag(path=os.path.join(KAT, "aplikacja", "test", "wynik-film.js")); await pg.add_script_tag(content=js)
                r = await pg.evaluate("o => window.AUDYT_SZUFLADY(o)", {"seed": z, "max": mx, "los": los, "czesc": None if los else [i, cz], "t6": t6, "uklady": 300})
                for k, v in (await pg.evaluate("WYNIK_FILM.ile")).items(): rysunki[k] = rysunki.get(k, 0) + v
                await pg.close(); return z, r
        wyn = await asyncio.gather(*[czesc(z, i) for z in ziarna for i in range(1 if los else cz)])
        for z in ziarna:
            rs = [r for x, r in wyn if x == z]; print(f"ziarno {z}: {sum(r['kombinacje'] for r in rs)} kombinacji, błędów {sum(sum(r['typy'].values()) for r in rs)}")
        for _, r in wyn:
            razem += r["kombinacje"]; bledy += r["bledy"]; poz |= set(r["pozycje"]); sysF |= set(r["systemy"])
            for k, v in r["typy"].items(): typy[k] = typy.get(k, 0) + v
            for k, v in r["uwagi"].items(): uwagi[k] = uwagi.get(k, 0) + v
            for k, v in r["ile"].items(): ile[k] = ile.get(k, 0) + v
        await br.close()
    print(f"RAZEM: {razem} kombinacji, błędów {sum(typy.values())}")
    if not los and len(poz) != len(t6): typy["pozycje tabeli T6 nie sprawdzone"] = len(t6) - len(poz)
    print(f"sprawdzono: {len(poz)} z {len(t6)} pozycji prowadnic, {ile['losowych']} losowych układów (odmów na listwie: {ile['odmow']}), {ile['punktow']} punktów, {ile['uchwytow']} położeń uchwytów, {ile['nastaw']} nastaw nakładek, {ile['wystaje']} razy listwa pod spodem szafki")
    print("rysunek wyniku = film, porównane rysunki:", {k: v for k, v in rysunki.items() if v})
    print(f"fronty: {ile['frontow']} instrukcji ({len(sysF)} odmian systemów w losowych), jednym przyłożeniem na stronę {ile['jednym']}, z przesunięciem nakładki {ile['zPrzesun']}, z miarką {ile['zMiarka']}, {ile['kolizji']} sprawdzeń kolizji, odmów {ile['odmowF']}")
    for k, v in sorted(typy.items(), key=lambda x: -x[1]): print(f"  {v:5d} × {k}")
    if uwagi: print("uwagi (nie błędy):")
    for k, v in sorted(uwagi.items(), key=lambda x: -x[1]): print(f"  {v:5d} × {k}")
    json.dump(bledy, open(os.path.join(KAT, "aplikacja", "test", "audyt-szuflady-ostatni.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    srv.shutdown(); sys.exit(1 if typy else 0)
asyncio.run(main())
