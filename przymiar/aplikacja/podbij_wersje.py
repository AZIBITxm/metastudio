# -*- coding: utf-8 -*-
"""Podbija wersję aplikacji w jednym kroku: sw.js (WERSJA) i index.html (?v= przy skryptach i stylach).

    python przymiar/aplikacja/podbij_wersje.py

Telefon po otwarciu aplikacji porównuje swoją wersję (?v= skryptu app.js) z sw.js na serwerze
i sam się przeładowuje, gdy na serwerze jest nowsza – nie trzeba czyścić pamięci przeglądarki.
"""
import os, re
TU = os.path.dirname(os.path.abspath(__file__))
sw = os.path.join(TU, "sw.js"); ix = os.path.join(TU, "index.html")
s = open(sw, encoding="utf-8").read()
n = int(re.search(r"przymiar-app-(\d+)", s).group(1)) + 1
s = re.sub(r"przymiar-app-\d+", f"przymiar-app-{n}", s)
open(sw, "w", encoding="utf-8", newline="\n").write(s)
h = open(ix, encoding="utf-8").read()
h = re.sub(r'((?:src|href)="(?:js/[\w-]+\.js|app\.css))(?:\?v=\d+)?"', rf'\1?v={n}"', h)
open(ix, "w", encoding="utf-8", newline="\n").write(h)
print("wersja", n)
