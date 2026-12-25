// Wspólny ekran „Rodzaj szafki” (karta 01a, szkic v2 zaakceptowany przez Pana Adama 13.12).
// Używają go działy Szuflady (js/app.js) i Zawiasy (js/zawiasy.js, karta 01b).
//   Klasyczna – korpus 720, fronty w obrębie korpusu;
//   Z pochwytem – korpus 720 + listewka pod blatem, górny front wystaje ponad korpus;
//   Wyższa – korpus o własnej wysokości (np. 780, 800, 820), fronty w obrębie korpusu.
// Wspólna wartość dla innych działów: SZAFKA.stan() → { typ, H, razem, wystawanie }
//   typ: "klas" | "poch" | "uch"; H – wysokość korpusu (mm); razem – fronty razem ze szczelinami (tylko „poch”);
//   wystawanie – o ile górny front wystaje ponad korpus (mm), 0 gdy nie wystaje. Trzymane w sessionStorage („przymiar-szafka”).
// Użycie w kreatorze: SZAFKA.kroki(P, { naglowek: "Zawiasy", dalej: typ => APLIKACJA.idzDo(P.nastepny) })
//   dodaje do P kroki szafka / szafkaPoch / szafkaUch (nazwy potrzebne do zapisu ścieżki po odświeżeniu).
(function () {
  "use strict";
  const KLUCZ = "stary-przymiar-szafka", SZ = 3;                 // szczelina pod dolnym frontem i między frontami (dane/szuflady.json)
  const DOMYSLNE = { klas: { H: 720 }, poch: { H: 720, razem: 755 }, uch: { H: 780 }, slup: { H: 2000 } };
  const fmt = v => { const n = Math.round(v); return isNaN(n) ? String(v) : String(n || 0); };     // v72 (Pan Adam): w meblarstwie pełne mm – bez połówek i dziesiątych (geometria bez zmian)
  let stan = null;
  try { stan = JSON.parse(sessionStorage.getItem(KLUCZ) || "null"); } catch (e) { }
  function ustaw(s) {
    s.wystawanie = s.typ === "poch" ? Math.max(0, Math.round(SZ + s.razem - s.H)) : 0;
    stan = s;
    try { sessionStorage.setItem(KLUCZ, JSON.stringify(s)); } catch (e) { }
  }

  // mały obrazek w aksonometrii (pomarańczowe = to, czym się różni)
  // 14.12 (v59): obrazki szafek z modeli 3D Pana Adama (js/szafki-3d.js); bez WebGL – dotychczasowe rysunki
  function obrazek(typ) {
    const k = window.SZAFKI_3D && window.SZAFKI_3D.szafkaRodzaj(typ);   // słupek – model „szafka słupek” z szufladami na dole
    return k || obrazek2D(typ);
  }
  function obrazek2D(typ) {
    const o = "#e8761b", tk = typ === "uch" ? 14 : 26;
    let s = '<svg class="mini ax" viewBox="0 0 92 92" aria-hidden="true">';
    if (typ === "poch") s += '<polygon points="16,12 66,12 78,4 28,4" fill="#777" stroke="#333"/>'
      + `<rect x="20" y="12" width="42" height="${tk - 12}" fill="#bbb" stroke="#555"/>`;
    s += `<polygon points="20,${tk} 62,${tk} 74,${tk - 8} 32,${tk - 8}" fill="#eee" stroke="#555"/>`
      + `<polygon points="62,${tk} 74,${tk - 8} 74,80 62,88" fill="#d8d2c8" stroke="#555"/>`
      + `<rect x="20" y="${tk}" width="42" height="${88 - tk}" fill="#f4efe8" stroke="#555"/>`;
    const g = typ === "poch" ? 17 : tk + 1;
    [[64, 23], [40, 23], [g, 39 - g]].forEach(([y, h], n) => {
      const hl = n === 2 && typ === "poch";
      s += `<rect x="21" y="${y}" width="40" height="${h}" fill="#fff" stroke="${hl ? o : "#555"}" stroke-width="${hl ? 2 : 1}"/>`;
      if (typ !== "poch") s += `<rect x="34" y="${y + 4}" width="14" height="2.5" rx="1" fill="${typ === "uch" ? o : "#555"}"/>`;
    });
    return s + '<rect x="24" y="88" width="4" height="4" fill="#555"/><rect x="54" y="88" width="4" height="4" fill="#555"/></svg>';
  }

  // S1 (Pan Adam 14.12): Klasyczna – korpus 720 · Wyższa – wysokość korpusu wpisuje się samemu · Z pochwytem – front wystaje
  // poza górną krawędź szafki (także przy wyższym korpusie: uchwyt i pochwyt to dwie różne rzeczy, pochwyt = front wystaje)
  function rodzaj({ naglowek, dalej, obraz }) {      // obraz(typ) – obrazek działu (szuflady: rodzaj szuflady wybrany wcześniej)
    const A = window.APLIKACJA, obr = t => (obraz && obraz(t)) || obrazek(t);
    A.pytanie({ tytul: "Jaka to szafka?", naglowek, wybrany: stan ? stan.typ : undefined, guziki: [
      { t: "Klasyczna", s: "Korpus 720 mm.", img: obr("klas"), v: "klas" },
      { t: "Wyższa", s: "Własna wysokość korpusu, np. 780 mm.", img: obr("uch"), v: "uch" },
      { t: "Z pochwytem", s: "Front wystaje poza górną krawędź szafki.", img: obr("poch"), v: "poch" },
      { t: "Słupek", s: "Wysoka szafka, szuflady na dole, nad nimi drzwi.", img: obr("slup"), v: "slup" }]
      .map(b => Object.assign(b, { ust: () => {
        if (!stan || stan.typ !== b.v) ustaw(Object.assign({ typ: b.v }, DOMYSLNE[b.v]));
      } })),
      dalej: () => dalej(stan.typ) });
  }
  function pochwyt({ naglowek, dalej }) {
    const A = window.APLIKACJA, d = DOMYSLNE.poch, s = stan && stan.typ === "poch" ? stan : null;
    A.pytanie({ tytul: "Jakie wymiary szafki z pochwytem?", naglowek,
      opis: "Górny front wystaje poza górną krawędź szafki. Korpus może być klasyczny albo wyższy. Fronty razem zmierzyć od dołu dolnego frontu do góry górnego, ze szczelinami między frontami.",
      wybrany: s && s.H === d.H && s.razem === d.razem ? "std" : undefined,
      guziki: [{ t: `Korpus ${d.H} mm, fronty razem ${d.razem} mm`, s: `front wystaje ${fmt(SZ + d.razem - d.H)} mm poza korpus`, v: "std", ust: () => ustaw({ typ: "poch", H: d.H, razem: d.razem }) }],
      pola: { naglowek: "Inne wymiary:", etykiety: ["Wysokość korpusu (mm):", "Fronty razem ze szczelinami (mm):", "Front wystaje poza korpus (mm):"],
        min: 1, max: 1500, wartosci: () => { const t = stan && stan.typ === "poch" ? stan : null; return t ? [t.H, t.razem, SZ + t.razem - t.H] : []; },
        wylicz: { i: 2, f: v => Math.round(SZ + v[1] - v[0]), min: 1,
          za_malo: () => "Fronty nie wystają poza korpus. W takim przypadku wybiera się szafkę klasyczną albo wyższą." },
        zapisz: v => ustaw({ typ: "poch", H: Math.round(v[0]), razem: Math.round(v[1]) }) },
      natychmiast: false, dalej });
  }
  // „Wyższa”: wysokość wpisuje się samemu – pole na górze, kafelki to tylko podpowiedzi najczęstszych wymiarów
  function uchwyt({ naglowek, dalej }) {
    const A = window.APLIKACJA, s = stan && stan.typ === "uch" ? stan : null;
    A.pytanie({ tytul: "Jaka jest wysokość korpusu?", naglowek, opis: "Wpisać wysokość korpusu (wymiar boku, bez nóżek) albo wybrać jedną z najczęstszych.",
      wybrany: s && [780, 800, 820].includes(s.H) ? s.H : undefined,
      guziki: [780, 800, 820].map(H => ({ t: `${H} mm`, v: H, ust: () => ustaw({ typ: "uch", H }) })),
      pola: { naglowek: "Wysokość korpusu:", etykiety: ["Wysokość korpusu (mm):"], min: 300, max: 1500, wypelnij: true, wartosci: () => [stan && stan.typ === "uch" ? stan.H : null], zapisz: v => ustaw({ typ: "uch", H: Math.round(v[0]) }) },
      natychmiast: false, dalej });
  }

  // S5: słupek z szufladami – wysokość słupka (szuflady na dole, nad nimi drzwi)
  function slupek({ naglowek, dalej }) {
    const A = window.APLIKACJA, s = stan && stan.typ === "slup" ? stan : null;
    A.pytanie({ tytul: "Jaka jest wysokość słupka?", naglowek, opis: "Wpisać wysokość korpusu słupka (wymiar boku, bez nóżek) albo wybrać jedną z najczęstszych.",
      wybrany: s && [2000, 2100, 2200].includes(s.H) ? s.H : undefined,
      guziki: [2000, 2100, 2200].map(H => ({ t: `${H} mm`, v: H, ust: () => ustaw({ typ: "slup", H }) })),
      pola: { naglowek: "Inna wysokość:", etykiety: ["Wysokość słupka (mm):"], min: 1000, max: 2800, wypelnij: true, wartosci: () => [stan && stan.typ === "slup" ? stan.H : null], zapisz: v => ustaw({ typ: "slup", H: Math.round(v[0]) }) },
      natychmiast: false, dalej });
  }

  window.SZAFKA = {
    stan: () => stan ? Object.assign({}, stan) : null,
    ustaw: s => ustaw(Object.assign({}, s)),
    obrazek,
    kroki(P, { naglowek, dalej, obraz }) {
      const idz = k => window.APLIKACJA.idzDo(k);
      P.szafka = () => rodzaj({ naglowek, obraz, dalej: typ => typ === "klas" ? dalej("klas") : idz(typ === "poch" ? P.szafkaPoch : typ === "slup" ? P.szafkaSlup : P.szafkaUch) });
      P.szafkaSlup = () => slupek({ naglowek, dalej: () => dalej("slup") });
      P.szafkaPoch = () => pochwyt({ naglowek, dalej: () => dalej("poch") });
      P.szafkaUch = () => uchwyt({ naglowek, dalej: () => dalej("uch") });
      return P;
    },
  };
})();
