// Obrazki słupków (lista zmian Pana Adama 16.12, wersja 4) – rendery z modeli Pana Adama: „szafka słupek”, „szafka narożnikowa”,
// „szafka zawias równoległy front do drontu”. Słupek składany w mm z wymiarów użytkownika: bok, fronty, blendy, prowadniki, puszki.
// Drzwi otwarte o 80° (zakres z listy: 45–90°) przy boku z prowadnikami, stykają się z szafką w osi zawiasów.
// Układ: y = 100 – dolna krawędź słupka (pod nią nóżki 100 mm), zawiasy w modelach po prawej; zawiasy lewe = prawdziwe lustro geometrii i kamery.
(function () {
  "use strict";
  const Y0 = 100, KAT = 80, FOLD = 35;      // KAT – otwarcie drzwi, FOLD – drugi front narożnej względem pierwszego (front łamany rozłożony)
  const OR = "#e2761b", CZ = "#1a1a1a", ZLE = "#c62828";
  const MODEL = { zwykla: "szafka słupek", narozna: "szafka narożnikowa", wneka: "szafka zawias równoległy front do drontu" };
  const K3 = () => window.SZAFKI_3D;
  const rad = a => a * Math.PI / 180;

  // drzwi: P – oś zawiasu (przednia krawędź boku albo blendy), L – szerokość, w – grubość względem P; d – kierunek od zawiasu, n – na zewnątrz
  function drzwi(o) {
    const a = rad(KAT), D = o.odm === "narozna" ? { P: [848, 503], L: 326, w: [0, 19] } : o.odm === "wneka" ? { P: [421, 503], L: 419, w: [0, 19] }
      : o.wp ? { P: [579, 578], L: 558, w: [-19, 0] } : { P: [598, 578], L: 596, w: [0, 19] };
    D.d = [-Math.cos(a), Math.sin(a)]; D.n = [Math.sin(a), Math.cos(a)]; return D;
  }
  function drugi(D) {      // narożna: drugi front na końcu pierwszego, zawias uzupełniający
    const f = rad(FOLD), t = D.L + 3, q = { P: [D.P[0] + t * D.d[0], D.P[1] + t * D.d[1]], L: 326, w: [0, 19] };
    q.d = [D.d[0] * Math.cos(f) + D.n[0] * Math.sin(f), D.d[1] * Math.cos(f) + D.n[1] * Math.sin(f)];
    q.n = [-D.d[0] * Math.sin(f) + D.n[0] * Math.cos(f), -D.d[1] * Math.sin(f) + D.n[1] * Math.cos(f)]; return q;
  }
  const pkt = (D, t, w) => [D.P[0] + t * D.d[0] + w * D.n[0], D.P[1] + t * D.d[1] + w * D.n[1]];
  const plyta = (D, t0, t1, w0, w1, y0, y1, x) => Object.assign({ n: "front", r: "front", y: [y0, y1], w: [pkt(D, t0, w0), pkt(D, t1, w0), pkt(D, t1, w1), pkt(D, t0, w1)] }, x);
  function kolo(D, t, y, r, x) {      // puszka na wewnętrznej stronie frontu
    const s = [], c = pkt(D, t, D.w[0] - 2);
    for (let i = 0; i < 22; i++) { const a = i * Math.PI / 11; s.push([c[0] + Math.cos(a) * r * D.d[0], y + Math.sin(a) * r, c[1] + Math.cos(a) * r * D.d[1]]); }
    return Object.assign({ n: "puszka", r: "okucie", s: [s] }, x);
  }

  // o: odm, wp, wien [górny, dolny] (wpuszczany; domyślnie 18), bok, nogi, hlBok, lewa, duze (powiększenie okuć), fronty [{od, H, z, hl, zle, zleZ, od2, H2, z2, hl2}], blendy [{od, H, hl, prz}],
  //    prow / puszki ("hl" – wszystkie wyróżnione, false – bez), prow1 / puszki2 – narożna: zawias uzupełniający
  function zbuduj(o) {
    const K = K3(), M = K && K.czesci(MODEL[o.odm] || MODEL.zwykla); if (!M) return null;
    const ysT = c => c.b ? c.b[4] : c.y[1], T = Math.max(...M.filter(c => c.r === "korpus").map(ysT)), H = o.bok || 2000, g = o.duze || 1;
    const [wg, wd] = o.wien || [18, 18], f = y => y <= Y0 ? y : y <= Y0 + 18 ? Y0 + (y - Y0) * wd / 18 : y >= T - 18 ? Y0 + H - (T - y) * wg / 18 : Y0 + wd + (y - Y0 - 18) * (H - wg - wd) / (T - Y0 - 36);
    const ZF = o.odm === "zwykla" || !o.odm ? 578 : 503, bokX = o.odm === "narozna" ? 832 : 582;
    let L = M.filter(c => !(c.r === "front" || c.r === "okucie" || (c.r === "noga" && o.nogi === false) || (c.r === "korpus" && (c.b ? c.b[1] : c.y[0]) > Y0 + 100 && ysT(c) < T - 100)));      // bez półki – podział frontów podaje użytkownik
    L.forEach(c => { if (c.r === "noga") return; if (c.b) { c.b[1] = f(c.b[1]); c.b[4] = f(c.b[4]); } else c.y = c.y.map(f); });
    L = L.filter(c => c.r === "noga" || (c.b ? c.b[4] - c.b[1] : c.y[1] - c.y[0]) > 0.5);      // wieniec 0 mm – bez płyty
    L.forEach(c => { if (o.hlBok && c.r === "korpus" && c.b && Math.abs(c.b[0] - bokX) < 2 && c.b[4] - c.b[1] > H * 0.6) c.hl = true; });
    const D = drzwi(o), D2 = drugi(D), SZARY = { kol: "okucieC" };
    (o.blendy || []).forEach(b => L.push({ n: "front blenda", r: "front", b: [424, Y0 + b.od, 503, 597, Y0 + b.od + b.H, 522], hl: b.hl, prz: b.prz !== false }));
    (o.fronty || []).forEach(q => {
      const y0 = Y0 + q.od, y1 = y0 + q.H, wyr = !!(q.hl || o.wszystkie);
      L.push(plyta(D, 0, D.L, D.w[0], D.w[1], y0, y1, { hl: q.hl && !q.zle, kol: q.zle ? "zle" : 0 }));
      (q.z || []).forEach((z, i) => {
        const y = y0 + z, zl = q.zleZ && q.zleZ[i], yp = y0 + (q.zp ? q.zp[i] : z);
        if (o.puszki !== false) L.push(kolo(D, 22.5 + (g - 1) * 24, y, 17.5 * g, o.puszki === "hl" ? { hl: true } : q.hl || q.zle ? { kol: "okucieC" } : { hl: true }));
        if (o.prow === false) return;
        const st = zl ? { kol: "zle" } : o.prow === "hl" || q.hl || !(o.fronty || []).some(x => x.hl) ? { hl: true } : SZARY, h = 17.5 * g, od = o.wp ? 41 : 22, gl = 30 * g;
        if (o.odm === "wneka") L.push(Object.assign({ n: "prowadnik", r: "okucie", b: [429, yp - h, 490, 429 + gl, yp + h, 503] }, st));
        else L.push(Object.assign({ n: "prowadnik", r: "okucie", b: [bokX - 8 - 6 * (g - 1), yp - h, ZF - od - gl, bokX, yp + h, ZF - od] }, st));
      });
      if (o.odm === "narozna" && q.H2) {
        const a0 = y0 + (q.od2 || 0), a1 = a0 + q.H2;
        L.push(plyta(D2, 0, D2.L, D2.w[0], D2.w[1], a0, a1, { hl: q.hl2 && !q.zle2, kol: q.zle2 ? "zle" : 0 }));
        (q.z2 || []).forEach(z => {
          const y = a0 + z, h = 17.5 * g, zl = y - Y0 - q.od < 0 || y > y1;
          if (o.puszki2 !== false) L.push(kolo(D2, 22.5 + (g - 1) * 24, y, 17.5 * g, o.puszki2 === "hl" ? { hl: true } : { kol: "okucieC" }));
          if (o.prow1 !== false) L.push(plyta(D, D.L - 22 - 30 * g, D.L - 22, -8 - 6 * (g - 1), 0, y - h, y + h, Object.assign({ n: "prowadnik", r: "okucie" }, zl ? { kol: "zle" } : o.prow1 === "hl" ? { hl: true } : SZARY)));
        });
      }
    });
    const K0 = K.KOL; K0.zle = [0xd9, 0x3b, 0x30]; K0.okucieC = [0x55, 0x55, 0x55];
    L.forEach(c => { if (c.kol) c.r = c.kol; if (!c.s) c.s = K.sciany(c); });
    const W = o.odm === "narozna" ? 850 : 600;
    const lus = p => o.lewa ? [W - p[0], p[1], p[2]] : p;
    if (o.lewa) L.forEach(c => { c.s = c.s.map(s => s.map(lus)); });
    return { L, W, D, ZF, lus, H };
  }
  const kier = o => [(o.lewa ? 0.8 : -0.8), 0.35, 1];

  // stały kadr całego słupka: skala nie zmienia się między krokami składania
  function kadr(o, B) {
    const ys = [Y0 + B.H, o.nogi === false ? Y0 : 0], F = (o.fronty || []).concat(o.miejsce || []);
    F.forEach(q => ys.push(Y0 + q.od, Y0 + q.od + q.H));
    const z1 = F.length ? B.D.P[1] + B.D.L + (o.odm === "narozna" ? 250 : 0) : B.ZF, x = o.odm === "narozna" ? [0, 850] : [0, 600];
    return [x[0], Math.min(...ys), 0, x[1], Math.max(...ys), z1 * 0.9];
  }

  // ---------- kafelek ----------
  const pam = new Map();
  function kafel(o) {
    const kl = JSON.stringify(o); if (pam.has(kl)) return pam.get(kl);
    let s = null;
    try {
      const B = zbuduj(Object.assign({ duze: 2.4 }, o)), vw = o.vw || 76, vh = o.vh || 100;
      const u = B && K3().obraz(B.L, null, kier(o), { px: [vw * 4, vh * 4] });
      if (u) s = `<svg class="mini ax k3d slup" viewBox="0 0 ${vw} ${vh}" aria-hidden="true"><image href="${u.u}" width="${vw}" height="${vh}"/></svg>`;
    } catch (e) { s = null; }
    pam.set(kl, s); return s;
  }

  // ---------- duży obrazek z wymiarami ----------
  // w, h – rozmiar rysunku; aw – szerokość renderu (reszta na podpisy); okno {y, h} – przybliżenie na krawędź y przy osi zawiasów
  // wym: [{y0, y1, t: [linie], kol, k}] – strzałki w kolumnie k; poziomy: [{y, t: [linie], kol, gruba}] – linie poziome (dolna krawędź słupka)
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function rysuj(o) {
    const w = o.w || 350, h = o.h || 300, aw = o.aw || Math.round(w * 0.6);
    let B, R;
    try {
      B = zbuduj(o); if (!B) return null;
      const P = B.D.P, ks = y => B.lus([P[0] + 2, Y0 + y, P[1]]), lista = [];
      const poz = (o.poziomy || []).map(q => { lista.push(ks(q.y), B.lus([o.odm === "narozna" ? 500 : 0, Y0 + q.y, B.ZF])); return lista.length - 2; });
      const wy = (o.wym || []).map(q => { lista.push(ks(q.y0), ks(q.y1)); return lista.length - 2; });
      const opt = { px: [aw * 2, h * 2], pkt: lista };
      if (o.okno) opt.okno = { c: ks(o.okno.y), h: o.okno.h, fx: o.lewa ? 1 - (o.okno.fx || 0.72) : (o.okno.fx || 0.72), fy: o.okno.fy || 0.5 };
      R = K3().obraz(B.L, o.okno ? null : kadr(o, B), kier(o), opt); if (!R) return null;
      const X = p => p[0] / 2 + (o.lewa ? w - aw : 0), Y = p => p[1] / 2, sg = o.lewa ? -1 : 1, kr = o.lewa ? w - aw : aw;
      let b = `<image href="${R.u}" x="${o.lewa ? w - aw : 0}" y="0" width="${aw}" height="${h}"/>`, zaj = [];
      const tekst = (x, y, t, kol, fs) => {      // podpis: wiersze, nie nachodzą na siebie
        const n = t.length * 15; let yy = Math.max(13, Math.min(h - n + 8, y - n / 2 + 11));
        zaj.sort((a, c) => a[0] - c[0]).forEach(([a, c]) => { if (yy - 12 < c && yy - 12 + n > a) yy = c + 13; });
        if (yy + n - 12 > h) { yy = Math.max(13, Math.min(...zaj.map(z => z[0])) - n + 10); }
        zaj.push([yy - 12, yy - 12 + n]);
        return t.map((s, i) => `<text x="${x}" y="${yy + i * 15}" text-anchor="${o.lewa ? "end" : "start"}" font-family="system-ui,Segoe UI,Arial" font-size="${fs || 13}" font-weight="${i && t[i - 1] !== "dolna" ? 600 : 800}" fill="${kol}">${esc(s)}</text>`).join("");
      };
      const kolX = k => kr + sg * (6 + (k || 0) * 18);
      let napisy = "";
      (o.poziomy || []).forEach((q, i) => {
        const a = R.p[poz[i]], c = R.p[poz[i] + 1], y = Y(a), kol = q.kol || CZ; if (y < -20 || y > h + 20) return;
        if (q.gruba) b += `<line x1="${X(c)}" y1="${Y(c)}" x2="${X(a)}" y2="${y}" stroke="${kol}" stroke-width="3.4"/>`;
        b += `<line x1="${X(a)}" y1="${y}" x2="${kolX(q.k || 2)}" y2="${y}" stroke="${kol}" stroke-width="${q.gruba ? 2.4 : 1.4}" ${q.gruba ? "" : 'stroke-dasharray="5 4"'}/>`;
        if (q.t) napisy += tekst(kolX(q.k || 2) + sg * 4, y, q.t, kol, q.fs);
      });
      (o.wym || []).forEach((q, i) => {
        const a = R.p[wy[i]], c = R.p[wy[i] + 1], x = kolX(q.k), kol = q.kol || OR, y0 = Math.max(-8, Math.min(Y(a), Y(c))), y1 = Math.min(h + 8, Math.max(Y(a), Y(c)));
        [[a, Y(a)], [c, Y(c)]].forEach(([p, y]) => { if (y > -5 && y < h + 5) b += `<line x1="${X(p)}" y1="${y}" x2="${x + sg * 5}" y2="${y}" stroke="${kol}" stroke-width="1.3" stroke-dasharray="4 3"/>`; });
        if (y1 - y0 > 1) b += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${kol}" stroke-width="2.2"/>`;
        if (y1 - y0 > 13) b += [[y0, 1], [y1, -1]].filter(([y]) => y > -5 && y < h + 5).map(([y, s]) => `<polygon points="${x},${y} ${x - 4.5},${y + 8 * s} ${x + 4.5},${y + 8 * s}" fill="${kol}"/>`).join("");
        else b += [[y0, -1], [y1, 1]].map(([y, s]) => `<polygon points="${x},${y} ${x - 4.5},${y + 8 * s} ${x + 4.5},${y + 8 * s}" fill="${kol}"/>`).join("");      // mały wymiar – strzałki z zewnątrz
        if (q.t) napisy += tekst((q.tk ? kolX(q.tk) : x) + sg * 9, (Math.max(0, y0) + Math.min(h, y1)) / 2, q.t, kol, q.fs);
      });
      return `<svg class="slup-duzy" viewBox="0 0 ${w} ${h}" style="display:block;width:100%;max-width:${o.max || w}px;height:auto;margin:0 auto;background:#fffaf3;border-radius:12px" role="img" aria-label="${esc(o.alt || "słupek")}">${b}${napisy}</svg>`;
    } catch (e) { if (window.console) console.warn("slupki-3d", e); return null; }
  }
  window.SLUPKI_3D = { kafel, rysuj, zbuduj, OR, CZ, ZLE, KAT, Y0 };
})();
