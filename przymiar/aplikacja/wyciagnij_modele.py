# -*- coding: utf-8 -*-
"""Kopiuje modele 3D przyrządu ze strony złożenia (przymiar/zlozenie.html) do aplikacji.

zlozenie.html generuje strona_zlozenie.py (ROBOCZE/pomocnicze) z tych samych danych co rysunki i DXF.
Aplikacja nie rysuje przyrządu od nowa: bierze stąd funkcje makePiece (kątownik L / P)
i makeDrawerRuler (płaskownik + przymiar + stopka) oraz dane D (wymiary, bazy, otwory).

Po każdej zmianie przyrządu: przegenerować zlozenie.html, potem
    python przymiar/aplikacja/wyciagnij_modele.py
i animacje same pokażą nowy model.
"""
import json
import os
import sys

sys.exit("Stary przyrząd. Od v21 js/modele.js buduje zbuduj_v21.py – ten skrypt nadpisałby nowy model.")

TU = os.path.dirname(os.path.abspath(__file__))
ZR = os.path.join(TU, "..", "zlozenie.html")
OUT = os.path.join(TU, "js", "modele.js")

s = open(ZR, encoding="utf-8").read()
a = s.index("function makePiece(")
b = s.index("\n{\nconst D = ")
funcs = s[a:b].rstrip()
i = s.index("const D = ", b)
j = s.index("\n", i)
D = json.loads(s[i + len("const D = "):j].rstrip().rstrip(";"))

head = ("// WYGENEROWANE – nie edytować ręcznie.\n"
        "// Źródło: przymiar/zlozenie.html (strona_zlozenie.py), skrypt: wyciagnij_modele.py.\n"
        "// makePiece – kątownik L / P, makeDrawerRuler – płaskownik 7 + przymiar 8 + stopka C.\n")
with open(OUT, "w", encoding="utf-8", newline="\n") as f:
    f.write(head)
    f.write(funcs + "\n\n")
    f.write("window.PRZYMIAR_D = " + json.dumps(D, ensure_ascii=False) + ";\n")
print("zapisano", OUT, len(funcs), "znaków funkcji")
