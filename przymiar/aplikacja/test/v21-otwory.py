# -*- coding: utf-8 -*-
"""Otwory przyrządu v21 w aplikacji wobec kart i modelu v21 – python przymiar/aplikacja/test/v21-otwory.py   (playwright, Chrome)
Trzy niezależne źródła: rysunek karty (kontury, nie tabela), siatka modelu v21 i bryły naprawdę wyświetlane w aplikacji (promienie przez otwór i tuż obok).
Kod wyjścia 1, gdy choć jeden otwór się nie zgadza."""
import asyncio, base64, functools, http.server, json, os, re, sys, threading
import numpy as np
from playwright.async_api import async_playwright
KAT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NOWY = os.path.join(KAT, "nowy")
czyt = lambda f: open(os.path.join(NOWY, f), encoding="utf-8").read()
lb = lambda t: float(str(t).replace(",", ".").replace("Ø", "").replace("−", "-"))


def karta(n):
    s = czyt(f"karta-{n}.html"); m = re.search(r"(?:const|var|let)\s+D\s*=\s*", s)
    return json.JSONDecoder().raw_decode(s[m.end():])[0]


class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


JS = r"""() => {
  const V = PRZYMIAR_V21, R = new THREE.Raycaster();
  const siatki = g => { g.updateWorldMatrix(true, true); const l = []; g.traverse(m => { if (m.isMesh && m.geometry.type === "ExtrudeGeometry") l.push(m); }); return l; };
  Object.values(V.MAT).forEach(m => { if (m.isMeshStandardMaterial) m.side = THREE.DoubleSide; });
  const pusty = (l, x, y) => { R.set(new THREE.Vector3(x, y, 100), new THREE.Vector3(0, 0, -1)); return R.intersectObjects(l, false).length === 0; };
  const K = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * Math.PI / 4 + 0.2), Math.sin(i * Math.PI / 4 + 0.2)]);
  // otwór przelotowy w (x, y): środek i pierścień r−0,3 puste, pierścień r+0,3 pełny
  const otwor = (l, x, y, r) => ({ srodek: pusty(l, x, y), wew: K.filter(([a, b]) => pusty(l, x + a * (r - .3), y + b * (r - .3))).length, zew: K.filter(([a, b]) => !pusty(l, x + a * (r + .3), y + b * (r + .3))).length });
  const listwy = {}; ["L", "P"].forEach(s => { const l = siatki(V.listwa(s)); listwy[s] = (x, y, r) => otwor(l, x, y, r); });
  window.__o = listwy;
  const nl = siatki(V.czesc("N")); window.__n = (x, y, r) => otwor(nl, x, y, r); window.__pusty = (x, y) => pusty(nl, x, y);
  // nakładka w zestawie: V.otworNak musi wskazać prawdziwy otwór w bryle przy każdej nastawie i po obrocie
  const zle = []; let n = 0;
  [66, 54].forEach(baza => { const z = V.zakres(baza); [z.min, 0, 21, z.max].forEach(setv => [0, 1].forEach(obr => {
    const Z = V.zestaw(); Z.ustaw({ setv, obr, baza }); Z.g.position.x = 200; Z.g.updateMatrixWorld(true); const l = siatki(Z.nak);
    V.NR.forEach(h => V.RZEDY.forEach(r => { const q = V.otworNak(h, r, { s: 200, setv, obr, baza }), o = otwor(l, q.x, q.y, q.r); n++; if (!o.srodek || o.wew < 8 || o.zew < 8) zle.push([baza, setv, obr, h, r, q, o]); }));
  })); });
  return { otwory: V.otwory, nr: V.NR, rzedy: V.RZEDY, zestaw: { n, zle } };
}"""


async def main():
    razem = zle = 0
    def licz(ok, opis):
        nonlocal razem, zle
        razem += 1
        if not ok: zle += 1; print("  BŁĄD", opis)
    A = json.loads(czyt("model-v21.html").split('id="assets"')[1].split(">", 1)[1].split("</script>")[0])
    siatka = lambda i: np.frombuffer(base64.b64decode(A[i][0]), "<f4").reshape(-1, 3)
    http.server.ThreadingHTTPServer.request_queue_size = 200
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=KAT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome"); pg = await br.new_page()
        await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/aplikacja/index.html"); await pg.wait_for_function("window.PRZYMIAR_V21 && window.SILNIK")
        w = await pg.evaluate(JS)
        for s, n, od, cX, nr in (("L", "listwa-1l", 0, 126, 0), ("P", "listwa-1p", 325, -199, 1)):
            d = karta(n); kola = [q["c"] for q in d["shapes"] if "c" in q]; v = siatka(nr); X, Y = cX - v[:, 1], v[:, 0] - 66
            kody = [r for r in d["table"] if re.fullmatch(r"(O|U|UB)\d+", r[0])]; ile = 0
            for r in kody:
                kod, x, y, pr = r[0], lb(r[3]), lb(r[4]), lb(r[2]) / 2; q = w["otwory"].get(f"{s}:{kod}"); z0 = zle
                licz(q and abs(q["x"] - od - x) < .01 and abs(q["y"] + y) < .01 and abs(q["r"] - pr) < .01, f"{s}:{kod} współrzędne {q} / karta {x},{y}")
                licz(any(abs(c[0] - x) < .01 and abs(c[1] - y) < .01 and abs(c[2] - pr) < .01 for c in kola), f"{s}:{kod} brak na rysunku karty")
                licz((abs(np.hypot(X - x, Y + y) - pr) < .06).sum() >= 8, f"{s}:{kod} brak w siatce modelu v21")
                b = await pg.evaluate(f"__o.{s}({x},{-y},{pr})"); licz(b["srodek"] and b["wew"] == 8 and b["zew"] == 8, f"{s}:{kod} bryła w aplikacji {b}")
                ile += zle == z0
            print(f"Listwa 1{s}: otwory O, U, UB zgodne {ile} z {len(kody)}")
            licz(len([k for k in w["otwory"] if re.fullmatch(s + r":(O|U|UB)\d+", k)]) == len(kody), f"liczba otworów 1{s}")
            romby = [r for r in d["table"] if r[1].startswith("romb")]; ile = 0
            for r in romby:
                x, y, k = lb(r[3]), lb(r[4]), lb(r[2]) / 2; z0 = zle
                b = await pg.evaluate(f"__o.{s}({x},{-y},1)"); licz(b["srodek"] and b["wew"] == 8, f"romb {s} {x},{y} {b}")
                licz(all([(np.hypot(X - x - a, Y + y - c) < .15).any() for a, c in ((k, 0), (-k, 0), (0, k), (0, -k))]), f"romb {s} {x},{y} model v21"); ile += zle == z0
            print(f"Listwa 1{s}: romby zgodne {ile} z {len(romby)}")
        d = karta("nakladka"); kola = [q["c"] for q in d["shapes"] if "c" in q]; ile = n = 0
        for r in [r for r in d["table"] if re.fullmatch(r"O\d+", r[0])]:
            for y in (lb(k) for k in r[4].split("/")):
                x, n, z0 = lb(r[3]), n + 1, zle
                licz(int(x) in w["nr"] and y - 26 in w["rzedy"], f"nakładka {r[0]} {y}"); licz([x, y, 2] in kola, f"nakładka {r[0]} {y} rysunek"); ile += zle == z0
        print(f"Nakładka: otwory zgodne z kartą {ile} z {n}")
        z = w["zestaw"]; razem += z["n"]; zle += len(z["zle"]); print(f"Nakładka w zestawie (nastawy, obrót, baza 66 i 54): trafione {z['n'] - len(z['zle'])} z {z['n']}"); print(*z["zle"][:5], sep="\n")
        await br.close()
    srv.shutdown(); print(f"RAZEM: zgodne {razem - zle} z {razem}"); sys.exit(1 if zle else 0)
asyncio.run(main())
