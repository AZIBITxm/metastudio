# Wszystkie teksty ścieżki „Szuflady” do przeglądu (ChatGPT) – python przymiar/aplikacja/test/teksty-szuflady.py [plik.md] [los=N]
# 17.12: losowe ścieżki kreatora (test/audyt-szuflady.js z opcją teksty), każdy tekst raz, zmienne w znakach ⟦ ⟧.
# Zmienną jest ta liczba, która w tym samym zdaniu przyjmuje różne wartości (liczone z przejść), a także nazwa producenta i systemu.
import asyncio, sys, threading, http.server, functools, os, datetime, re, json
from playwright.async_api import async_playwright
KAT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))      # …/przymiar
URL = "https://zandersatelier.com/przymiar/aplikacja/"
http.server.ThreadingHTTPServer.request_queue_size = 200
LICZBA = re.compile(r"\d+(?:,\d+)?")
ZDANIE = re.compile(r"(?<=[^\d\s][.!?])\s*(?=[A-ZĄĆĘŁŃÓŚŹŻℹ⚠])")
# liczby zmienne zawsze, nawet gdy w przejściach wypadła jedna wartość: położenie frontu, numer szuflady, rozstawy otworów, długości
WYMUS = re.compile(r"\d+(?= mm (?:powyżej|poniżej|nad wieńcem))|(?<=szczelina )\d+|(?<=[Ss]zczelina na dole )\d+|^\d+(?= mm$)|(?<=^[+−-])\d+(?= mm$)|(?<=Szuflada )\d+|(?<=szuflady )\d+|(?<=szuflada )\d+|(?<=cofnięte o )\d+|(?<=· słupek )\d+|(?<=· korpus )\d+|(?<=wypada )\d+(?= mm (?:od|poniżej))")
LISTA = re.compile(r"^otwory: |^\d[\d –/]*(?:\([^)]*\) )?mm$")
class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def main():
    arg = [a for a in sys.argv[1:] if not a.startswith("los=")]; los = ([int(a[4:]) for a in sys.argv[1:] if a.startswith("los=")] or [1200])[0]
    cel = arg[0] if arg else os.path.join(KAT, "aplikacja", "test", "teksty-szuflady.md")
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=KAT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    js = open(os.path.join(KAT, "aplikacja", "test", "audyt-szuflady.js"), encoding="utf8").read()
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome")
        async def jeden(z):
            pg = await br.new_page(viewport={"width": 375, "height": 812}, service_workers="block")
            await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/aplikacja/index.html"); await pg.wait_for_function("window.KREATOR_SZUFLAD_UI && window.KREATOR_SZUFLAD_UI.dane() && window.SILNIK", timeout=60000); await pg.wait_for_timeout(800)
            await pg.add_script_tag(content=js)
            return json.loads(await pg.evaluate(f"(async () => {{ const r = await window.AUDYT_SZUFLADY({{ seed: {z}, max: 99999, los: {los}, teksty: true }}); return JSON.stringify({{ teksty: r.teksty, zmienne: r.zmienne }}); }})()"))
        wyn = await asyncio.gather(*[jeden(z) for z in (21, 22, 23)]); await br.close()
    srv.shutdown()
    zm = {}
    for r in wyn:
        for k, v in r["zmienne"].items():
            o = zm.setdefault(k, {"n": 0, "w": [[] for _ in v["w"]]}); o["n"] += v["n"]
            for a, b in zip(o["w"], v["w"]): a += [x for x in b if x not in a]
    teksty = sorted((t for r in wyn for t in r["teksty"]), key=lambda t: len(t["sciezka"]))       # kolejność klikania = głębokość ścieżki
    dane = json.load(open(os.path.join(KAT, "aplikacja", "dane", "szuflady.json"), encoding="utf8"))
    surowe = os.environ.get("SUROWE")
    if surowe: json.dump({"teksty": teksty, "zmienne": zm}, open(surowe, "w", encoding="utf8"), ensure_ascii=False)
    open(cel, "w", encoding="utf8").write(zloz(teksty, zm, nazwy(dane)))
    print(f"{len(teksty)} tekstów → {cel} ({os.path.getsize(cel) / 1024:.0f} KB)")

def nazwy(dane):
    pr = dane["producenci"]; pr = pr.values() if isinstance(pr, dict) else pr
    o = set()
    for p in pr:
        o.add(p["nazwa"]); s = p["systemy"]
        for y in (s.values() if isinstance(s, dict) else s): o |= {y["nazwa"], p["nazwa"] + " " + y["nazwa"]}
    return sorted(o, key=len, reverse=True)

def zloz(teksty, zm, nz):
    reg = re.compile(r"(?<![\w⟦])(?:" + "|".join(map(re.escape, nz)) + r")(?!\w)")
    bez = lambda l: re.sub(r"^\d+\.\s*", "", l.strip())
    def ozn(l, nazw):
        l = bez(l); k = LICZBA.sub("#", l); o = zm.get(k); i = -1
        wym = {m.start() for m in WYMUS.finditer(l)}; cala = bool(LISTA.search(l)); pr = l.find("· prowadnice ")
        def f(m):
            nonlocal i; i += 1
            if cala or m.start() in wym or 0 <= pr < m.start(): return f"⟦{m.group()}⟧"
            po = l[m.end():m.end() + 3]
            zmienna = len(o["w"][i]) > 1 if o and i < len(o["w"]) else False
            if o and o["n"] < 4 and po.startswith(" mm") : zmienna = True       # rzadkie zdanie – za mało przejść, żeby uznać wymiar za stały
            return f"⟦{m.group()}⟧" if zmienna else m.group()
        nz_ = []
        if nazw: l2 = reg.sub(lambda m: nz_.append(m.group()) or f"\x00{chr(0xE000 + len(nz_) - 1)}", l)
        # liczby liczone na pełnym zdaniu, nazwy podstawiane na końcu (nazwa systemu może mieć w sobie cyfrę)
        w = LICZBA.sub(f, l)
        if nazw:
            for n in sorted(set(nz_), key=len, reverse=True):
                w = re.sub(r"(?<![\w⟦])" + "".join((r"⟦?" + re.escape(c) if c.isdigit() else r"⟧?" + re.escape(c)) for c in n) + r"⟧?(?!\w)", f"⟦{n}⟧", w, count=1)
        return w
    # wzór do porównania: zmienne → #, wyliczenia „1, 2 i 3” → jedno #
    def wzor(w):
        w = re.sub(r"(· prowadnice ).*$", r"\1", w)
        w = re.sub(r"⟦[^⟧]*⟧", "#", w); w = LICZBA.sub("#", w)
        w = re.sub(r"([OUT]?#(?: mm)?(?: \([^)]*\))?)(?:(?:, | i | \+ | · )[OUT]?#(?: mm)?(?: \([^)]*\))?)+", "#*", w)
        return re.sub(r"\s+", " ", re.sub(r"#(?: mm)?(?: \([^)]*\))?", "#", w).replace("#*", "#").replace("płaskownikach szuflad", "płaskowniku szuflady").replace("Otwory", "Otwór").replace("otwory", "otwór"))
    widz, ekr, wyn, ins = set(), {}, [], []
    for t in teksty:
        linie = [z for l in t["tresc"].replace("\r", "").split("\n") for z in ZDANIE.split(l) if z.strip()]
        l = [ozn(x, t["rodzaj"] != "ekran") for x in linie]; l = [x for x in l if re.search(r"\w", x) and x != "mm"]
        if not l: continue
        nowe = []
        for x in l:
            k = wzor(x)
            if k not in widz: widz.add(k); nowe.append(x)
        if not nowe: continue
        if t["rodzaj"] == "ekran":
            k = wzor(l[0]); ekr.setdefault(k, (l[0], t["sciezka"], []))[2].extend(nowe)
        else: (wyn if t["rodzaj"] == "wynik" else ins).append((t["sciezka"], nowe))
    sc = lambda s: " › ".join(["Szuflady"] + [x.split("?: ", 1)[-1] for x in s])
    out = ["# SZUFLADY – wszystkie teksty (do ChatGPT)", "",
           f"Stan z {datetime.date.today().strftime('%d.%m.%Y')}. Aplikacja: {URL} → kafelek „Szuflady”. Plik robi skrypt `przymiar/aplikacja/test/teksty-szuflady.py`.", "",
           "- Każdy tekst jest tu tylko raz. Kolejność jest taka jak przy klikaniu.",
           "- W znakach ⟦ ⟧ są zmienne: liczba, numer otworu albo nazwa, którą wstawia aplikacja. W środku jest przykład. Znaków ⟦ ⟧ nie usuwać i nie zmieniać tego, co jest w środku.",
           "- Liczby bez znaków ⟦ ⟧ są stałe – też ich nie zmieniać.",
           "- Przy wynikach i instrukcjach pierwszy wariant jest pełny, a kolejne pokazują tylko zdania, których wcześniej nie było.", "",
           "Styl: zdania bezosobowe, najpierw przedmiot, potem czynność („Listwę przyłożyć do boku”). Bez słów „ustaw” i „należy”.", "", "## A. Ekrany", ""]
    for i, (tyt, s, l) in enumerate(ekr.values(), 1): out += [f"### A{i}. {tyt}", f"Ścieżka: {sc(s)}", "", *[f"- {x}" for x in l if x != tyt], ""]
    for lit, nag, zb in (("B", "Wynik (ustawienia przyrządu)", wyn), ("C", "Instrukcja interaktywna (kroki animacji)", ins)):
        out += [f"## {lit}. {nag}", ""]
        for i, (s, l) in enumerate(zb, 1): out += [f"### {lit}{i}", f"Ścieżka: {sc(s)}", "", *[f"- {x}" for x in l], ""]
    return "\n".join(out)

if __name__ == "__main__":
    if len(sys.argv) > 3 and sys.argv[1] == "--z-json":       # --z-json surowe.json plik.md: samo składanie
        d = json.load(open(sys.argv[2], encoding="utf8")); dn = json.load(open(os.path.join(KAT, "aplikacja", "dane", "szuflady.json"), encoding="utf8"))
        open(sys.argv[3], "w", encoding="utf8").write(zloz(d["teksty"], d["zmienne"], nazwy(dn))); print(os.path.getsize(sys.argv[3]) // 1024, "KB")
    else: asyncio.run(main())
