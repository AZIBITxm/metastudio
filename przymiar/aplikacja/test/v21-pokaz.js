// Wszystkie nowe ruchy przyrządu v21 w obu silnikach – przykład zapisu kroków i materiał do oglądania (test/v21-pokaz.py).
// W konsoli aplikacji (np. ?demo, ?front=listwa): SILNIK.zaladuj(V21_POKAZ.szuflady); SILNIK.idz(3)
window.V21_POKAZ = (function () {
  const N = [-16, 0, 16];
  const szuflady = { korpus: { H: 720, W: 600, D: 510 }, plaskowniki: 2, kroki: [
    { stan: { zlacze: 1 }, podswietl: ["L", "P"], widok: { cel: "listwa" } },
    { stan: { plk: { 0: { on: 1, s: 100 } } }, podswietl: ["plk0"], odczyt: { plk: 0, s: "100" }, widok: { plk: 0 } },
    { stan: { plk: { 0: { setv: 21 } } }, podswietl: ["nak0"], odczytNak: { plk: 0 }, widok: { plk: 0, d: 20, odl: 260, przod: 0.25 } },
    { stan: { plk: { 0: { obr: 1 } } }, podswietl: ["nak0"], widok: { plk: 0, d: 130, odl: 420 } },
    { stan: { plk: { 0: { obr: 0, setv: 0 }, 1: { on: 1, s: 420 } } }, podswietl: ["uchwyt1"], odczyt: { plk: 1, s: "420" }, widok: { plk: 1 } },
    { stan: { ub: { "L:UB4": 1, "P:UB4": 1 } }, podswietl: ["ub:L:UB4"], otwory: [{ v21: "L:UB4" }], widok: { lf: [30, -40, 8], odl: 260 } },
    { stan: { ub: { "L:UB4": 0, "P:UB4": 0 }, listwa: { bok: 1, odn: "dol", stol: 0 } }, podswietl: ["listwa"], widok: { cel: "korpus" } },
    { punktuj: [{ plk: 0, nak: [37, -16] }, { plk: 0, nak: [37, 16] }, { plk: 1, nak: [261, 0] }], widok: { plk: 0, d: 120, odl: 700 } },
    { stan: { listwa: { bok: 2, odn: "dol", stol: 1 } }, widok: { cel: "korpus" } },
    { stan: { listwa: { stol: 0 } }, podswietl: ["listwa"], widok: { cel: "korpus" } },
    { punktuj: [{ plk: 0, nak: [37, 0] }, { plk: 0, nak: [261, 0] }], odczyt: { plk: 0, s: "100" }, widok: { plk: 0, romb: 0, d: 120, odl: 520 } },
  ] };
  const bezListwy = { korpus: szuflady.korpus, plaskowniki: 1, bezListwy: 1, kroki: [{ stan: { plk: { 0: { on: 1, s: 200, setv: 0 } } }, odczytNak: { plk: 0 }, widok: { plk: 0, d: 60, odl: 420 } }] };
  const front = { front: { W: 600, H: 720, T: 18 }, kroki: [
    { stan: { kat: { czesc: "listwa", tryb: "kat", on: 0, obok: 1, x0: 0 }, ub: { "L:UB4": 1, "P:UB4": 1 } }, podswietl: ["ub:L:UB4", "ub:P:UB4"], otwory: [], widok: {} },
    { stan: { kat: { on: 1, obok: 0 } }, podswietl: ["listwa"], widok: {} },
    { punktuj: [{ v21: "L:O1" }, { v21: "L:O7" }, { v21: "L:O8" }], widok: {} },
    { stan: { kat: { on: 0, obok: 1 }, ub: { "L:UB4": 0, "P:UB4": 0 } }, widok: {} },
  ] };
  return { szuflady, bezListwy, front, N };
})();
