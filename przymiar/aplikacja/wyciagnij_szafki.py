# -*- coding: utf-8 -*-
"""Modele szafek Pana Adama (eksport OBJ z PRO100) -> js/szafki-modele.js dla obrazków kafelków (js/szafki-3d.js).

Każda część z „o …” jako prostopadłościan [nazwa, x0, y0, z0, x1, y1, z1] w mm (oś y w górę, z do przodu,
początek w lewym tylnym dolnym rogu szafki razem z nogami). Części o kształcie L (np. „korpus narożnik wieńce”)
jako graniastosłup: [nazwa, y0, y1, [[x, z], …]]. Nogi – prostopadłościan obrysu (w aplikacji rysowane jako walec).

Uruchomienie (z katalogu repozytorium):  python przymiar/aplikacja/wyciagnij_szafki.py
"""
import json, os, re, sys

ZRODLO = os.path.expanduser(r"~\Desktop\Teczka\Przymiar Blum\MODELE SZAFEK (od Pana Adama)\OBJ")
CEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "js", "szafki-modele.js")


def czytaj(plik):
    V, czesci, cur = [], [], None
    with open(plik, encoding="utf-8", errors="replace") as f:
        for l in f:
            if l.startswith("v "):
                a = l.split()
                V.append((float(a[1]) * 1000, float(a[2]) * 1000, float(a[3]) * 1000))
            elif l.startswith("o "):
                cur = {"n": re.sub(r"^\d+_", "", l[2:].strip()), "f": []}
                czesci.append(cur)
            elif l.startswith("f ") and cur is not None:
                idx = []
                for s in l.split()[1:]:
                    i = int(s.split("/")[0])
                    idx.append(i - 1 if i > 0 else len(V) + i)
                cur["f"].append(idx)
    return V, czesci


def r(x):
    return round(x, 1)


def wielokat(V, cz, y1):
    """Obrys w płaszczyźnie xz z pionowych ścian (graniastosłup wzdłuż y)."""
    kr = {}
    for f in cz["f"]:
        pts = [V[i] for i in f]
        ys = [p[1] for p in pts]
        if max(ys) - min(ys) < 0.01:
            continue                         # ściana pozioma
        u = sorted({(r(p[0]), r(p[2])) for p in pts})
        if len(u) == 2:
            kr.setdefault(u[0], []).append(u[1])
            kr.setdefault(u[1], []).append(u[0])
    if not kr:
        return None
    start = min(kr)
    pts, prev, p = [start], None, start
    while True:
        nast = [q for q in kr[p] if q != prev]
        if not nast:
            break
        prev, p = p, nast[0]
        if p == start:
            break
        pts.append(p)
        if len(pts) > 64:
            break
    return [list(q) for q in pts]


def model(plik):
    V, czesci = czytaj(plik)
    wynik = []
    for cz in czesci:
        idx = sorted({i for f in cz["f"] for i in f})
        if not idx:
            continue
        pts = [V[i] for i in idx]
        b = [min(p[k] for p in pts) for k in range(3)] + [max(p[k] for p in pts) for k in range(3)]
        if len(idx) > 8 and "noga" not in cz["n"]:
            w = wielokat(V, cz, b[4])
            if w and (len(w) > 4 or len({q[0] for q in w}) > 2):   # L-kształt albo obrócona płyta (otwarty front)
                wynik.append({"n": cz["n"], "y": [b[1], b[4]], "w": w})
                continue
        wynik.append({"n": cz["n"], "b": b})
    # początek układu: lewy tylny dolny róg
    mn = [min((c["b"][k] if "b" in c else (min(q[0] for q in c["w"]) if k == 0 else c["y"][0] if k == 1 else min(q[1] for q in c["w"]))) for c in wynik) for k in range(3)]
    out = []
    for c in wynik:
        if "b" in c:
            b = c["b"]
            out.append([c["n"]] + [r(b[k] - mn[k % 3]) for k in range(6)])
        else:
            out.append([c["n"], r(c["y"][0] - mn[1]), r(c["y"][1] - mn[1]), [[r(x - mn[0]), r(z - mn[2])] for x, z in c["w"]]])
    return out


def main():
    zr = sys.argv[1] if len(sys.argv) > 1 else ZRODLO
    dane = {}
    for nz in sorted(os.listdir(zr)):
        if nz.lower().endswith(".obj"):
            dane[nz[:-4]] = model(os.path.join(zr, nz))
    js = ("// WYGENEROWANE przez wyciagnij_szafki.py z modeli OBJ Pana Adama (PRO100) – nie edytować ręcznie.\n"
          "// Części: [nazwa, x0, y0, z0, x1, y1, z1] mm (y w górę, z do przodu) albo [nazwa, y0, y1, [[x, z], …]].\n"
          "window.SZAFKI_MODELE = " + json.dumps(dane, ensure_ascii=False, separators=(",", ":")) + ";\n")
    with open(CEL, "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    print(f"{len(dane)} modeli, {len(js)} znaków -> {CEL}")


if __name__ == "__main__":
    main()
