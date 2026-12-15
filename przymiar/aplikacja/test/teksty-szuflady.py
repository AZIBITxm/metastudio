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
    import re, json
    open(cel + ".json" if not cel.endswith(".json") else cel, "w", encoding="utf8").write(json.dumps(teksty, ensure_ascii=False)) if os.environ.get("SUROWE") else None
    open(cel, "w", encoding="utf8").write(zloz(teksty))
    print(f"{len(teksty)} tekstów → {cel} ({os.path.getsize(cel) // 1024} KB)")

# 15.12 (nadzór): plik dla ChatGPT poniżej 150 KB – każdy ekran raz, każdy unikalny wiersz tekstu raz (liczby → wzór),
# wyniki i instrukcje jako szablon: pokazany jest pierwszy przykład, a dalej tylko wiersze, których jeszcze nie było
def zloz(teksty):
    import re
    norm = lambda l: re.sub(r"\d+", "#", re.sub(r"^\d+\.\s*", "", l.strip()))
    widz, ekr, wyn, ins = set(), [], [], []
    tyt = set()
    for t in teksty:
        linie = [l.rstrip() for l in t["tresc"].replace("\r", "").split("\n") if l.strip()]
        if t["rodzaj"] != "ekran":       # wynik i instrukcja: zdanie po zdaniu (każde zdanie raz)
            linie = [z for l in linie for z in re.split(r"(?<=[^\d\s][.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻℹ⚠])", l) if z.strip()]
        if not linie: continue
        if t["rodzaj"] == "ekran":
            k = norm(linie[0])
            nowe = [l for l in linie if norm(l) not in widz]
            if k in tyt and not nowe: continue
            tyt.add(k); [widz.add(norm(l)) for l in linie]
            ekr.append((t["sciezka"], linie if k not in {norm(x[1][0]) for x in ekr} else [linie[0] + " (inny wariant – tylko nowe wiersze)"] + [l for l in nowe if l != linie[0]]))
        else:
            nowe = [l for l in linie if norm(l) not in widz]
            if not nowe: continue
            [widz.add(norm(l)) for l in linie]
            (wyn if t["rodzaj"] == "wynik" else ins).append((t["sciezka"], nowe, len(nowe) == len(linie)))
    sc = lambda s: " › ".join(["Szuflady"] + [x.split("?: ", 1)[-1] for x in s])      # same odpowiedzi (kliknięte kafelki)
    out = ["# SZUFLADY – wszystkie teksty (do ChatGPT)", "",
           f"Wygenerowane skryptem `przymiar/aplikacja/test/teksty-szuflady.py` ({datetime.date.today().isoformat()}). Aplikacja: {URL} → kafelek „Szuflady”.",
           "Kolejność = kolejność klikania. Każdy ekran raz. Każdy tekst raz: liczby (mm, numery otworów, numery szuflad) zmieniają się z wymiarami – pokazany jest jeden przykład. "
           "Przy wynikach i instrukcjach pierwszy przykład jest pełny, a kolejne pokazują tylko wiersze, których wcześniej nie było (inny wariant: wewnętrzna, słupek, inny sposób ustawienia, front).", "",
           f"Razem: {len(ekr)} ekranów, {len(wyn)} wariantów wyniku, {len(ins)} wariantów instrukcji.", "", "## A. Ekrany kreatora", ""]
    for i, (s_, l) in enumerate(ekr, 1):
        out += [f"### A{i}. {l[0]}", f"Ścieżka: {sc(s_)}", "```text", *l, "```", ""]
    out += ["## B. Wynik (ustawienia przyrządu)", ""]
    for i, (s_, l, pel) in enumerate(wyn, 1):
        out += [f"### B{i}. {'Pełny przykład' if pel else 'Nowe wiersze'}", f"Ścieżka: {sc(s_)}", "```text", *l, "```", ""]
    out += ["## C. Instrukcja krok po kroku (animacja)", ""]
    for i, (s_, l, pel) in enumerate(ins, 1):
        out += [f"### C{i}. {'Pełny przykład' if pel else 'Nowe kroki'}", f"Ścieżka: {sc(s_)}", "```text", *l, "```", ""]
    return "\n".join(out)

if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[1] == "--z-json":
    import json
    print(len(zloz(json.load(open(sys.argv[2], encoding="utf8")))))
    open(sys.argv[3], "w", encoding="utf8").write(zloz(json.load(open(sys.argv[2], encoding="utf8")))); sys.exit()
asyncio.run(main())
