// Rysunek na ekranie wyniku = film (część 5, 25.12). Wczytywane przez test/audyt.py i test/audyt-szuflady.py; oba audyty wołają WYNIK_FILM
// dla każdej kombinacji. Liczby i nazwy są czytane z gotowego rysunku (SVG w treści wyniku), a ustawienia z kolejnych kroków filmu:
//  puszki – bolce, otwory i wysokość każdej puszki; prowadniki – uchwyt, nakładka, otwory, gniazdo bolca, kreski ołówkiem;
//  szuflady – wysokość otworów, uchwyt albo kreska i rząd; front szuflady – wysokości, odległość od boku, uchwyty, nakładka.
window.WYNIK_FILM = (function () {
  "use strict";
  const V = window.PRZYMIAR_V21, JOIN = V.JOIN, ile = { puszki: 0, prowadniki: 0, kreski: 0, szuflady: 0, bezListwy: 0, fronty: 0 };
  const lz = s => { const m = /[−-]?\d+/.exec(s); return m ? +m[0].replace("−", "-") : NaN; }, zb = a => [...new Set(a)].sort().join(" ");
  const kodL = b => { const id = Object.keys(V.otwory).find(k => Math.abs(V.otwory[k].x - b.x) < 0.1 && Math.abs(V.otwory[k].y + 44 - b.y) < 0.1); return id ? id.slice(2) : "?"; };
  const nak = q => q.nak[1] ? `${q.nak[0]} / ${q.nak[1] < 0 ? "−" : "+"}16` : String(q.nak[0]);

  // kroki z punktakiem razem z pełnym stanem przyrządu w tym kroku
  function punkty(sc) {
    const st = {}, out = []; let front = sc.front && sc.front.H, nr = 0, Hb = sc.bok && sc.bok.H;
    sc.kroki.forEach((k, i) => {
      if (k.scena && k.scena.front) { front = k.scena.front.H; nr++; }
      if (k.scena && k.scena.bok) Hb = k.scena.bok.H;
      Object.entries(k.stan || {}).forEach(([kl, w]) => {
        if (Array.isArray(w) && kl === "bolce") { st.bolce = st.bolce || []; w.forEach((b, j) => { if (b) st.bolce[j] = Object.assign({}, st.bolce[j], b); }); }
        else if (w && typeof w === "object" && !Array.isArray(w)) st[kl] = Object.assign({}, st[kl], w); else st[kl] = w;
      });
      if (k.punktuj && k.punktuj.length) out.push({ i: i + 1, p: k.punktuj, st: JSON.parse(JSON.stringify(st)), H: front, Hb, nr, tekst: k.tekst });
    });
    return out;
  }

  return Object.assign(function (w) {
    const zle = [], z = (typ, opis) => zle.push({ typ, opis }), d = document.createElement("div"); d.innerHTML = w.html || ""; d.querySelectorAll("b,li,br,h2").forEach(e => e.after(" "));
    const sc = w.scen; if (!sc || !sc.kroki) return zle;
    const P = punkty(sc), txt = s => [...s.querySelectorAll("text")].map(t => t.textContent), rys = [...d.querySelectorAll("svg.rysunek")], tresc = d.textContent.replace(/\s+/g, " ");

    // ---------- puszki ----------
    const front = rys.filter(s => txt(s).some(t => /^front od wewnątrz · /.test(t))), pus = P.filter(x => x.st.kat && x.st.kat.tryb === "kat" && x.p.some(q => /^O[12]$/.test(q.kod)));
    if (pus.length && !front.length) z("puszki", "brak rysunku");
    front.forEach((s, g) => {
      ile.puszki++; const T = txt(s), H = lz(T.find(t => /^front od wewn/.test(t)).split("·")[1]), PX = Math.min(0.42, 330 / H), f = pus.filter(x => x.nr === g);
      if (!f.length) { z("puszki", `rysunek ${g + 1} bez kroku w filmie`); return; }
      if (Math.abs(f[0].H - H) > 0.5) z("puszki", `wysokość frontu ${H}, w filmie ${f[0].H}`);
      const bol = r => zb(f.flatMap(x => (x.st.bolce || []).map((b, j) => b && b.on && j % 2 === r ? kodL(sc.bolce[j]) : null).filter(k => /^U[678]$/.test(k))));
      const rb = T.filter(t => /^bolec /.test(t)).map(t => t.slice(6));
      if (bol(0) !== rb[0] || bol(1) !== rb[1]) z("puszki", `bolce na rysunku ${rb.join(" i ")}, w filmie ${bol(0)} i ${bol(1)}`);
      const ub = zb(f.flatMap(x => Object.keys(x.st.ub || {}).filter(k => x.st.ub[k]).map(k => k.slice(2)).concat((x.st.bolce || []).map((b, j) => b && b.on ? kodL(sc.bolce[j]) : "").filter(k => /^U[1-4]$/.test(k))))), ur = zb(T.filter(t => /^U(B|\d)/.test(t)).flatMap(t => t.split("/")));
      if (ub !== ur) z("puszki", `boczne bolce na rysunku ${ur}, w filmie ${ub}`);
      const of = zb(f.flatMap(x => x.p.map(q => q.kod)).filter(k => /^O[12]$/.test(k))), or = zb(T.filter(t => /^O\d+$/.test(t)));
      if (of !== or) z("puszki", `otwór na rysunku ${or}, w filmie ${of}`);
      const uf = f.flatMap(x => x.p.filter(q => /^O[12]$/.test(q.kod)).map(q => x.st.kat.hak ? x.st.kat.u0 - (q.x - x.st.kat.x0) : q.x - x.st.kat.x0 + x.st.kat.u0)).sort((a, b) => a - b);
      const ur2 = [...s.querySelectorAll("circle")].filter(c => c.getAttribute("fill") === "#fff1e4").map(c => (+c.getAttribute("cy") - 34) / PX).sort((a, b) => a - b);
      if (uf.length !== ur2.length || uf.some((u, i) => Math.abs(u - ur2[i]) > 0.6)) z("puszki", `środki puszek od góry: rysunek ${ur2.map(Math.round)}, film ${uf.map(Math.round)}`);
      T.filter(t => / mm od dołu$/.test(t)).forEach(t => { if (!uf.some(u => Math.abs(H - u - lz(t)) < 0.6)) z("puszki", `${t} – tej puszki nie ma w filmie`); });
    });

    // ---------- prowadniki ----------
    const wpis = x => ["plk", "plk2"].map(k => { const q = x.p.filter(y => y.plk === k); if (!q.length) return null; const s = x.st[k].s, pr = x.st[k === "plk" ? "prz" : "prz2"];
      return { x: Math.round(k === "plk" ? s : JOIN - s), li: (k === "plk" ? s : JOIN - s) >= 325 ? "1P" : "1L", sv: Math.round(pr.setv), h: zb(q.map(nak)), gn: x.st.bolecPlk && x.st.bolecPlk.on ? "U12" : x.st.bolec2 && x.st.bolec2.on ? "U14" : "", kr: Math.round(sc.odwroc ? s - 10 : x.Hb - (s - 10)) }; }).filter(Boolean);
    const pro = P.filter(x => x.st.kat && x.st.kat.tryb === "plk" && x.p[0].plk), naL = pro.filter(x => x.st.kat.czesc !== "brak").flatMap(wpis), bez = pro.filter(x => x.st.kat.czesc === "brak").flatMap(wpis);
    const slup = /Rozpiska – od dołu słupka/.test(tresc) || /^Front \d/.test(tresc), rp = rys.filter(s => txt(s).includes("uchwyt"));
    const opis = e => `uchwyt ${e.x}, nakładka ${e.sv}, otwory ${e.h}, bolec ${e.gn}`, uzyte = new Set();
    rp.forEach(s => { ile.prowadniki++; const T = txt(s), bg = T.find(t => /^bolec w /.test(t)), r = { x: lz(T[T.indexOf("uchwyt") + 1]), sv: lz(T.find(t => /^nakładka na/.test(t))), h: zb(T.filter(t => /^\d+( \/ [−+]16)?$/.test(t) && t !== T[T.indexOf("uchwyt") + 1])), gn: bg ? bg.slice(8) : "" };
      const j = naL.findIndex(e => e.x === r.x && e.sv === r.sv && e.h === r.h && (!r.gn || e.gn === r.gn)); if (j < 0) z("prowadniki", `rysunek: ${opis(r)}; film: ${naL.map(opis).join(" | ") || "brak"}`); else uzyte.add(naL[j].x); });
    if (rp.length && !slup) naL.forEach(e => { if (!uzyte.has(e.x)) z("prowadniki", `film: ${opis(e)} – nie ma takiego rysunku`); });
    if (pro.length) {
      const t = [...tresc.matchAll(/na (\d+) na podziałce listwy (1[LP])/g)].map(m => m[1] + " " + m[2]), f = naL.map(e => `${e.x} ${e.li}`);
      if (zb(t) !== zb(f)) z("prowadniki", `odczyty w opisie ${zb(t)}, w filmie ${zb(f)}`);
      const kk = [...d.querySelectorAll(".karta")].filter(k => /^[^.]*[Kk]reski ołówkiem – /.test(k.textContent)), kr = kk.flatMap(k => [...k.querySelectorAll("label b")].map(b => lz(b.textContent))), kf = bez.map(e => e.kr); ile.kreski += kr.length;
      if (zb(kr) !== zb(kf)) z("kreski", `na ekranie ${zb(kr)}, w filmie ${zb(kf)}`);
      kk.forEach(k => { const m = /Nakładkę przesunąć na (\d+)/.exec(k.textContent.replace(/\s+/g, " ")); if (bez.length && (!m || bez.some(e => e.sv !== +m[1]))) z("kreski", `nakładka na ekranie ${m && m[1]}, w filmie ${zb(bez.map(e => e.sv))}`); });
    }

    // ---------- szuflady (rysunek prawego boku) ----------
    const sz = rys.find(s => txt(s).some(t => /^Szuflada \d+: /.test(t)));
    if (sz) {
      const T = txt(sz), n = T.filter(t => /^Szuflada \d+: /.test(t)).length, H = sc.korpus.H, el = [...sz.children], pasy = el.filter(e => e.tagName === "rect" && e.getAttribute("fill") === "#34352f");
      const rz = pasy.map(r => { const os = +r.getAttribute("y") + 13; let e = r.nextElementSibling, q = null; for (let i = 0; i < 3; i++, e = e.nextElementSibling) if (e.getAttribute("stroke-width") === "2.6") q = Math.round((os - +e.getAttribute("y1")) / 0.5); return q; });
      const f = P.filter(x => x.st.listwa && x.st.listwa.bok === 1).flatMap(x => [...new Set(x.p.map(q => q.plk))].map(j => { const q = x.p.filter(y => y.plk === j), r = q[0].nak[1], u = x.st.plk[j], os = x.st.listwa.odn === "gora" ? H - JOIN + u.s : u.s + (x.st.listwa.dx || 0);
        if (q.some(y => y.nak[1] !== r)) z("szuflady", `krok ${x.i}: dwa rzędy jednej nakładki`); return { os, h: Math.round(os - r), s: Math.round(u.s), q: -r || 0, i: x.i }; }));
      for (let k = 0; k < n; k++) {
        ile[sc.bezListwy ? "bezListwy" : "szuflady"]++; const i = T.findIndex(t => t.startsWith(`Szuflada ${k + 1}: `)), h = lz(T[i].split(": ")[1]), o = T[i + 1] || "", e = f.filter(x => x.h === h);
        if (!e.length) { z("szuflady", `szuflada ${k + 1}: rysunek ${h} mm, w filmie ${f.map(x => x.h)}`); continue; }
        if (!e.some(x => x.q === rz[k])) z("szuflady", `szuflada ${k + 1}: rząd na rysunku ${rz[k]}, w filmie ${e.map(x => x.q)}`);
        const nz = { 16: "górny", 0: "środkowy", "-16": "dolny" }[rz[k]]; if (/rząd/.test(o) && !o.includes(nz)) z("szuflady", `szuflada ${k + 1}: napis „${o}”, rząd ${nz}`);
        const u = /uchwyt na (\d+)/.exec(o), kr = /kreska (\d+)/.exec(o);
        if (u && !e.some(x => x.s === +u[1])) z("szuflady", `szuflada ${k + 1}: „${o}”, w filmie ${e.map(x => x.s)}`);
        if (kr && !e.some(x => Math.round(x.os) === +kr[1])) z("szuflady", `szuflada ${k + 1}: „${o}”, w filmie ${e.map(x => Math.round(x.os))}`);
        if (!u && !kr && !/nakładka na wieńcu/.test(o)) z("szuflady", `szuflada ${k + 1}: brak ustawienia przy rysunku („${o}”)`);
      }
      if (new Set(f.map(x => x.h)).size !== n) z("szuflady", `szuflad na rysunku ${n}, wysokości w filmie ${zb(f.map(x => x.h))}`);
    }

    // ---------- front szuflady ----------
    const fs = d.querySelector("svg.sz-rys-front");
    if (fs && P.some(x => x.st.kat && x.st.kat.tryb === "spod")) {
      ile.fronty++; const T = txt(fs), wys = T.filter(t => /^\d+$/.test(t)).map(Number).sort((a, b) => a - b), c = lz(T.find(t => / od boku$/.test(t)) || "");
      ["plk", "plk2"].forEach((k, n) => {
        const f = P.flatMap(x => x.p.filter(q => q.plk === k).map(q => ({ h: Math.round(x.st[n ? "prz2" : "prz"].setv + q.nak[0]), r: q.nak[1], s: x.st[k].s, gn: x.st.bolecPlk && x.st.bolecPlk.on ? "U12" : "U14" }))), hf = zb(f.map(e => e.h));
        const poza = wys.filter(h => !f.some(e => e.h === h)); if (poza.some(h => !sc.kroki.some(q => q.tekst.includes(`${h} mm`))) || f.some(e => !wys.includes(e.h))) z("front szuflady", `wysokości na rysunku ${wys}, w filmie ${hf}`);
        if (f.some(e => Math.round(e.s) !== c + 26)) z("front szuflady", `od boku na rysunku ${c}, w filmie ${f.map(e => e.s - 26)}`);
        const nap = T.find(t => t.startsWith(n ? "Potem prawa" : "Najpierw lewa")) || ""; if (f.some(e => !nap.includes(e.gn) || !nap.includes(e.r > 0 ? "+16" : "−16"))) z("front szuflady", `„${nap}”, w filmie ${f[0] && f[0].gn} rząd ${f[0] && f[0].r}`);
        const m = /Uchwyty na podziałce listwy: (\d+) \(lewy\) i (\d+) \(prawy\)/.exec(tresc); if (f.length && (!m || +m[n + 1] !== Math.round(n ? JOIN - f[0].s : f[0].s))) z("front szuflady", `uchwyt w opisie ${m && m[n + 1]}, w filmie ${f[0].s}`);
      });
    }
    return zle;
  }, { ile });
})();
