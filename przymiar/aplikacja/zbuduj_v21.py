# -*- coding: utf-8 -*-
"""Buduje js/modele.js – lekki model przymiaru aktualnego v21 dla aplikacji.

Źródła (ta sama geometria, co do produkcji):
  ../nowy/karta-*.html    – tabele i kontury otworów (obiekt D każdej karty),
  ../nowy/model-v21.html  – grawer listew 1L / 1P (z generatora zlozenie_v21.py).
Kod rysujący bryły jest w modele-v21.szablon.js; tu dokładane są tylko dane.

    python przymiar/aplikacja/zbuduj_v21.py
Sprawdzenie z kartami: python przymiar/aplikacja/test/v21-otwory.py
"""
import base64, io, json, os, re
import numpy as np
from PIL import Image, ImageDraw

TU = os.path.dirname(os.path.abspath(__file__))
NOWY = os.path.join(TU, "..", "nowy")
czyt = lambda *p: open(os.path.join(*p), encoding="utf-8").read()


def karta(n):
    s = czyt(NOWY, f"karta-{n}.html")
    m = re.search(r"(?:const|var|let)\s+D\s*=\s*", s)
    return json.JSONDecoder().raw_decode(s[m.end():])[0]


liczba = lambda t: float(str(t).replace(",", ".").replace("−", "-"))

# ---------- listwy: x od końca części, y od krawędzi z liniałem ----------
OD = {"L": 0, "P": 325}          # początek części w listwie skręconej (0…686)
listwy = {}
for strona, n in (("L", "listwa-1l"), ("P", "listwa-1p")):
    d = karta(n)
    o, romby, nac = [], [], []
    for w in d["table"]:
        kod, rodzaj, wym, x, y = w[:5]
        if re.fullmatch(r"(O|U|UB)\d+", kod):
            o.append([kod, liczba(x), liczba(y), liczba(wym.strip("Ø")) / 2])
        elif rodzaj.startswith("romb"):
            romby.append([liczba(x), liczba(y), liczba(wym) / 2])
        elif rodzaj.startswith("nacięcie"):
            nac.append(liczba(x))
        elif kod in ("M4", "M4B", "G1", "G2", "G3", "G4"):
            r = re.search(r"Ø([\d,]+)", wym).group(1)
            o.append([kod, liczba(x), liczba(y), liczba(r) / 2])
        elif rodzaj == "wypustka":
            o.append([kod, liczba(x), liczba(y), -liczba(wym.strip("Ø")) / 2])      # promień ujemny – wypustka, nie otwór
    listwy[strona] = {"dl": d["size"][0], "od": OD[strona], "otwory": o, "romby": romby, "nac": nac}

# ---------- płaskownik T i nakładka ----------
t = karta("plaskownik-t")
plask = {"dl": t["size"][0], "kola": [s["c"] for s in t["shapes"] if "c" in s],
         "okna": [[[round(q, 3) for q in p] for p in s["p"]] for s in t["shapes"] if "p" in s]}
nk = karta("nakladka")
rz = [w for w in nk["table"] if re.fullmatch(r"O\d+", w[0])]
nakl = {"dl": nk["size"][0], "sz": nk["size"][1], "h": [int(liczba(w[3])) for w in rz],
        "y": [liczba(v) for v in rz[0][4].split("/")], "r": 2,
        "mufy": [s["c"] for s in nk["shapes"] if "c" in s and s["c"][1] in (9, 43)],
        "dociski": [s["c"] for s in nk["shapes"] if "c" in s and s["c"][2] == 2.8]}

# ---------- grawer listew: rysunek o rozdzielczości PX na mm (jasne = grawer) ----------
PX, SS = 11, 3
html = czyt(NOWY, "model-v21.html")
A = json.loads(html.split('id="assets"')[1].split(">", 1)[1].split("</script>")[0])
grawer = {}
for i, (strona, cX) in enumerate((("L", 126), ("P", -199))):
    q = np.frombuffer(base64.b64decode(A[i][2]), "<f4").reshape(-1, 3, 3)
    x, y = cX - q[:, :, 1], 66 - q[:, :, 0]
    W, H = listwy[strona]["dl"] * PX, 55 * PX
    im = Image.new("L", (W * SS, H * SS), 0)
    dr = ImageDraw.Draw(im)
    for a, b in zip(x * PX * SS, y * PX * SS):
        dr.polygon([(float(a[j]), float(b[j])) for j in range(3)], fill=255)
    im = im.resize((W, H), Image.LANCZOS).quantize(8)
    b = io.BytesIO()
    im.save(b, "PNG", optimize=True)
    grawer[strona] = "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

# ---------- dane starego przyrządu, z których liczą jeszcze kreatory (do czasu przezbrojenia treści) ----------
stare = json.loads(czyt(TU, "modele-stare-dane.json"))
# nazwy, po których js/fronty-silnik.js szuka otworów listwy; y = odległość od krawędzi frontu (44 − y karty)
STARE_N = {"O1": "A", "O2": "AM", "O7": "B", "O8": "B", "O9": "M", "O10": "M", "O3": "XS", "O4": "XS", "O5": "HK", "O6": "HK",
           "U1": "PL", "U2": "PL", "U3": "PM", "U4": "PM", "U5": "T-HK", "U6": "K100", "U7": "K142", "U8": "K200",
           "UB1": "UB", "UB2": "UB", "UB3": "UB", "UB4": "UB"}
# SX = szczeliny starej listwy kątowej (w v21 ich nie ma): kreatory sprawdzają nimi jeszcze, gdzie wolno przykręcić płaskownik
SX = {"L": [[12, 153], [167, 308]], "P": [[6, 173], [187, 354]]}
for s in "LP":
    stare[s] = {"SX": SX[s], "holes": [{"n": STARE_N[k], "kod": k, "x": x, "y": 44 - y, "r": r} for k, x, y, r in listwy[s]["otwory"] if k in STARE_N]}

j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
out = ("// WYGENEROWANE (zbuduj_v21.py) – nie edytować ręcznie. Kod: modele-v21.szablon.js, dane: karty i model v21 z przymiar/nowy.\n"
       + czyt(TU, "modele-v21.szablon.js").replace("/*DANE*/", j({"listwy": listwy, "plask": plask, "nakl": nakl, "grawer": grawer}))
       + "\nwindow.PRZYMIAR_D = " + j(stare) + ";\n")
p = os.path.join(TU, "js", "modele.js")
open(p, "w", encoding="utf-8", newline="\n").write(out)
print("zapisano", p, len(out) // 1024, "KB; otwory L/P:", len(listwy["L"]["otwory"]), len(listwy["P"]["otwory"]), "nakładka:", len(nakl["h"]) * 3)
