# Wszystkie teksty ścieżki „Szuflady” do przeglądu (ChatGPT) – python przymiar/aplikacja/test/teksty-szuflady.py [plik.md]
# Przechodzi drzewo kreatora (test/audyt-szuflady.js z opcją teksty) i zapisuje każdy ekran, wynik i instrukcję raz,
# w kolejności klikania od kafelka „Szuflady”, z pierwszą ścieżką kliknięć. Ekrany różniące się tylko liczbami – raz.
import asyncio, sys, threading, http.server, functools, os, datetime
from playwright.async_api import async_playwright
KAT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))      # …/przymiar
URL = "https://zandersatelier.com/przymiar/aplikacja/"
class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    cel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(KAT, "aplikacja", "test", "teksty-szuflady.md")
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=KAT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    js = open(os.path.join(KAT, "aplikacja", "test", "audyt-szuflady.js"), encoding="utf8").read()
    teksty = []
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome")
        for z in (0, 1, 2):       # trzy ziarna – różne wartości na ekranach z wymiarem, więcej ścieżek
            pg = await br.new_page(viewport={"width": 375, "height": 812})
            await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/aplikacja/index.html"); await pg.wait_for_function("window.KREATOR_SZUFLAD_UI && window.KREATOR_SZUFLAD_UI.dane() && window.SILNIK"); await pg.wait_for_timeout(800)
            await pg.add_script_tag(content=js)
            r = await pg.evaluate(f"window.AUDYT_SZUFLADY({{ seed: {z}, max: 6000, teksty: true }})")
            teksty += r["teksty"]; await pg.close()
        await br.close()
    srv.shutdown()
    import re
    widz, lista = set(), []
    for t in teksty:
        k = t["rodzaj"] + "|" + re.sub(r"\d+", "#", t["tresc"])
        if k not in widz: widz.add(k); lista.append(t)
    naz = {"ekran": "Ekran", "wynik": "Wynik", "kroki": "Instrukcja krok po kroku (animacja)"}
    out = ["# SZUFLADY – wszystkie teksty (do ChatGPT)", "",
           f"Wygenerowane skryptem `przymiar/aplikacja/test/teksty-szuflady.py` ({datetime.date.today().isoformat()}). Kolejność = kolejność klikania od kafelka „Szuflady”. Każdy ekran raz – ekrany, które różnią się tylko liczbami, pokazane są na pierwszym przykładzie. Link: {URL} → kafelek „Szuflady”, dalej kliknięcia ze ścieżki.", "",
           f"Razem: {sum(1 for x in lista if x['rodzaj'] == 'ekran')} ekranów, {sum(1 for x in lista if x['rodzaj'] == 'wynik')} wyników, {sum(1 for x in lista if x['rodzaj'] == 'kroki')} instrukcji.", ""]
    for i, t in enumerate(lista, 1):
        sc = " › ".join(["Szuflady"] + t["sciezka"])
        tr = "\n".join(l.rstrip() for l in t["tresc"].replace("\r", "").split("\n") if l.strip())
        out += [f"## {i}. {naz[t['rodzaj']]}", "", f"Ścieżka: {sc}  ", f"Link: {URL}", "", "```text", tr, "```", ""]
    open(cel, "w", encoding="utf8").write("\n".join(out))
    print(f"{len(lista)} tekstów → {cel}")
asyncio.run(main())
