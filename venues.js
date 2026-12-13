/* Venues als stippel-isometrie: Oude Rechtbank, Dynamo (HAVEN) en Effenaar.
   Zelfde methode als de StippleField in de bundle: een grijstoonlaag wordt in inkt gestippeld,
   een warmtelaag in de eventkleur, en lijnen komen er scherp overheen. Getekend naar foto's van de gevels. */
(function () {
  var rng = function (seed) { var a = (seed >>> 0) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  var gray = function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return 'rgb(' + v + ',' + v + ',' + v + ')'; };
  var poly = function (ctx, pts, close) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close !== false) ctx.closePath(); };
  var cssVar = function (el, n, fb) { var v = getComputedStyle(el).getPropertyValue(n).trim(); return v || fb; };

  /* ---------- tekenset: alles wat je op een gevel of de grond zet ---------- */
  function Kit(L, iso, u) {
    var K = { iso: iso, u: u };
    /* vlak in grijstoon; wist warmte en lijnen eronder (schildersvolgorde) */
    K.fill = function (pts, v) {
      poly(L.tone, pts); L.tone.fillStyle = gray(v); L.tone.fill();
      poly(L.heat, pts); L.heat.fillStyle = '#000'; L.heat.fill();
      L.crisp.save(); L.crisp.globalCompositeOperation = 'destination-out'; poly(L.crisp, pts); L.crisp.fill(); L.crisp.restore();
    };
    /* vlak in de eventkleur (licht, publiek) */
    K.glow = function (pts, v, tone) { K.fill(pts, tone == null ? 246 : tone); poly(L.heat, pts); L.heat.fillStyle = gray(255 * (v == null ? 1 : v)); L.heat.fill(); };
    K.line = function (pts, a, w, close, col) { L.crisp.save(); L.crisp.globalAlpha = a == null ? .9 : a; L.crisp.strokeStyle = col || L.ink; L.crisp.lineWidth = w || .9; L.crisp.lineJoin = 'round'; L.crisp.lineCap = 'round'; poly(L.crisp, pts, close); L.crisp.stroke(); L.crisp.restore(); };
    K.edge = function (pts, a, w) { K.line(pts, a, w, true); };
    K.solid = function (pts, col) { L.crisp.save(); L.crisp.fillStyle = col || L.ink; poly(L.crisp, pts); L.crisp.fill(); L.crisp.restore(); };
    /* tekst op een gevel: F is een gevelfunctie, (u, v) linksonder, hoogte hh in wereldeenheden */
    K.text = function (F, str, u0, v0, hh, col, weight, track) {
      var o = F(0, 0), ax = F(1, 0), ay = F(0, 1);
      L.crisp.save();
      L.crisp.setTransform(L.dpr * (ax[0] - o[0]), L.dpr * (ax[1] - o[1]), -L.dpr * (ay[0] - o[0]), -L.dpr * (ay[1] - o[1]), L.dpr * o[0], L.dpr * o[1]);
      L.crisp.fillStyle = col || L.ink; L.crisp.font = (weight || 700) + ' 100px "JetBrains Mono", ui-monospace, monospace';
      L.crisp.textBaseline = 'alphabetic';
      var s = hh / 0.73 / 100; L.crisp.translate(u0, -v0); L.crisp.scale(s, s);
      if (track) { var x = 0; for (var i = 0; i < str.length; i++) { L.crisp.fillText(str[i], x, 0); x += L.crisp.measureText(str[i]).width + track / s; } }
      else L.crisp.fillText(str, 0, 0);
      L.crisp.restore();
    };
    K.R = function (F, a, b, w, hh, o) { return [F(a, b, o), F(a + w, b, o), F(a + w, b + hh, o), F(a, b + hh, o)]; };
    K.P = function (F, list, o) { return list.map(function (q) { return F(q[0], q[1], o); }); };
    /* blok: x, y, z, breedte (x), diepte (y), hoogte; tinten boven, links (gevel naar +y), rechts (gevel naar +x) */
    K.box = function (x, y, z, w, d, hh, s, a) {
      s = s || [236, 175, 130];
      var top = [iso(x, y, z + hh), iso(x + w, y, z + hh), iso(x + w, y + d, z + hh), iso(x, y + d, z + hh)];
      var left = [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + hh), iso(x, y + d, z + hh)];
      var right = [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + hh), iso(x + w, y, z + hh)];
      K.fill(left, s[1]); K.fill(right, s[2]); K.fill(top, s[0]);
      if (a !== 0) { K.edge(left, a); K.edge(right, a); K.edge(top, a); }
      return { top: top, left: left, right: right };
    };
    /* gevels: LF = vlak y = Y (naar de kijker links), u langs +x; RF = vlak x = X, u vanaf de voorhoek (y = Yf) naar achter */
    K.LF = function (X0, Y, Z0) { Z0 = Z0 || 0; return function (a, b, o) { return iso(X0 + a, Y + (o || 0), Z0 + b); }; };
    K.RF = function (X, Yf, Z0) { Z0 = Z0 || 0; return function (a, b, o) { return iso(X + (o || 0), Yf - a, Z0 + b); }; };
    /* een 2D-vorm op een gevel naar buiten uittrekken; side = 'L' of 'R' bepaalt welke zijkanten zichtbaar zijn */
    K.extrude = function (F, side, pts, depth, s, a) {
      s = s || { front: 160, top: 222, side: 118 };
      var area = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      var ccw = area > 0, sides = [];
      for (var j = 0; j < pts.length; j++) {
        var p1 = pts[j], p2 = pts[(j + 1) % pts.length], du = p2[0] - p1[0], dv = p2[1] - p1[1];
        var nu = ccw ? dv : -dv, nv = ccw ? -du : du, len = Math.hypot(nu, nv) || 1; nu /= len; nv /= len;
        var vis = nv > 0.02 || (side === 'L' ? nu > 0.02 : nu < -0.02);
        if (!vis) continue;
        var shade = nv > 0.35 ? s.top : s.side;
        sides.push({ q: [F(p1[0], p1[1], 0), F(p2[0], p2[1], 0), F(p2[0], p2[1], depth), F(p1[0], p1[1], depth)], v: shade, k: (p1[1] + p2[1]) });
      }
      sides.sort(function (m, n) { return m.k - n.k; });
      sides.forEach(function (sd) { K.fill(sd.q, sd.v); if (a !== 0) K.edge(sd.q, (a || .85) * .8); });
      var front = K.P(F, pts, depth); K.fill(front, s.front); if (a !== 0) K.edge(front, a || .85);
      return front;
    };
    /* publiek: korte streepjes, een deel in de eventkleur */
    K.crowd = function (cx, cy, rx, ry, n, r, hot, tall) {
      var pp = [];
      for (var i = 0; i < n; i++) { var ang = r() * Math.PI * 2, m = Math.sqrt(r()); pp.push([cx + Math.cos(ang) * rx * m, cy + Math.sin(ang) * ry * m]); }
      pp.sort(function (A, B) { return (A[0] + A[1]) - (B[0] + B[1]); });
      pp.forEach(function (p) {
        var p0 = iso(p[0], p[1], 0), p1 = iso(p[0], p[1], (tall || 1.6) * (0.75 + r() * 0.3)), isHot = r() < hot;
        var lw = Math.max(1.6, u * 0.2);
        [L.tone, L.heat].forEach(function (c, k) { c.save(); c.lineCap = 'round'; c.lineWidth = lw; c.strokeStyle = k === 0 ? gray(isHot ? 246 : 70) : (isHot ? '#fff' : '#000'); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); c.restore(); });
        L.crisp.save(); L.crisp.globalCompositeOperation = 'destination-out'; L.crisp.lineWidth = lw; L.crisp.lineCap = 'round'; L.crisp.beginPath(); L.crisp.moveTo(p0[0], p0[1]); L.crisp.lineTo(p1[0], p1[1]); L.crisp.stroke(); L.crisp.restore();
      });
    };
    /* ruitverdeling in een raam */
    /* ruitverdeling; op donker glas in papierwit, op licht glas in inkt */
    K.panes = function (F, a, b, w, hh, cols, rows, al, o, light) {
      var col = light ? L.ground : null, lw = light ? 1.1 : .7;
      for (var c = 1; c < cols; c++) K.line([F(a + w * c / cols, b, o), F(a + w * c / cols, b + hh, o)], al == null ? .7 : al, lw, false, col);
      for (var rr = 1; rr < rows; rr++) K.line([F(a, b + hh * rr / rows, o), F(a + w, b + hh * rr / rows, o)], al == null ? .7 : al, lw, false, col);
    };
    return K;
  }

  /* kader: het onderwerp (bounds) past in het vrije deel van het beeld */
  function frame(W, H, b) {
    var sx0 = (b.x0 - b.y1) * .866, sx1 = (b.x1 - b.y0) * .866, sy0 = (b.x0 + b.y0) * .5 - b.z1, sy1 = (b.x1 + b.y1) * .5;
    var wide = W > 900;
    var tx0 = W * (wide ? .05 : .04), tx1 = W * (wide ? .64 : .96), ty0 = H * (wide ? .13 : .08), ty1 = H * (wide ? .93 : .96);
    var u = Math.min((tx1 - tx0) / (sx1 - sx0), (ty1 - ty0) / (sy1 - sy0));
    var ox = (tx0 + tx1) / 2 - (sx0 + sx1) / 2 * u, oy = (ty0 + ty1) / 2 - (sy0 + sy1) / 2 * u;
    return { u: u, iso: function (x, y, z) { return [ox + (x - y) * .866 * u, oy + ((x + y) * .5 - (z || 0)) * u]; } };
  }

  /* kavel en straat: dunne omtrek op de grond, zoals een bouwtekening */
  function site(K, x0, y0, w, d, a) { K.edge([K.iso(x0, y0, 0), K.iso(x0 + w, y0, 0), K.iso(x0 + w, y0 + d, 0), K.iso(x0, y0 + d, 0)], a == null ? .35 : a, .7); }

  /* ================= Oude Rechtbank, Stratumseind ================= */
  function rechtbank(K, r) {
    var iso = K.iso, A = {};
    var Wd = 30, D = 12, Ht = 14.4;
    site(K, -12, -2, 50, 24, .3);
    /* straat: stoeprand */
    K.line([iso(-12, 16.5, 0), iso(38, 16.5, 0)], .45, .7, false);
    K.line([iso(-12, 17.1, 0), iso(38, 17.1, 0)], .25, .6, false);
    /* buurpand links, wit gestuct, afgesneden */
    K.box(-11, 0, 0, 11, D, 12.6, [246, 228, 190], .8);
    var NL = K.LF(-11, D);
    for (var i = 0; i < 3; i++) for (var f = 0; f < 3; f++) { var q = K.R(NL, 1.4 + i * 3.4, 1.4 + f * 3.9, 1.3, 2.4); K.fill(q, 70); K.edge(q, .8); K.panes(NL, 1.4 + i * 3.4, 1.4 + f * 3.9, 1.3, 2.4, 2, 2, .9, 0, true); }
    /* hoofdgebouw */
    var F = K.LF(0, D), S = K.RF(Wd, D);
    K.fill(K.R(S, 0, 0, D, Ht), 168); K.edge(K.R(S, 0, 0, D, Ht), 1);
    var roof = [iso(0, 0, Ht), iso(Wd, 0, Ht), iso(Wd, D, Ht), iso(0, D, Ht)]; K.fill(roof, 246); K.edge(roof, 1);
    K.line([iso(1, 1, Ht), iso(Wd - 1, 1, Ht), iso(Wd - 1, D - 1, Ht)], .35, .7, false);
    /* gevel: plint, rustica-onderbouw, gestucte verdiepingen */
    K.fill(K.R(F, 0, 0, Wd, Ht), 224);
    K.fill(K.R(F, 0, .9, Wd, 4.1), 200);
    K.fill(K.R(F, 0, 0, Wd, .9), 118);
    for (var z = 1.45; z < 5; z += .55) K.line([F(0, z), F(Wd, z)], .5, .6, false);
    /* lisene tussen de twee gevelhelften */
    K.fill(K.R(F, 14.7, 6.0, .6, 7.4), 205); K.edge(K.R(F, 14.7, 6.0, .6, 7.4), .6);
    var bays = 10, bw = Wd / bays, door = 7;
    for (var b = 0; b < bays; b++) {
      var cx = bw * b + bw / 2;
      if (b === door) {
        /* ingang: witte omlijsting, deur in de eventkleur (er is een avond bezig) */
        var fr = K.R(F, cx - 1.1, .9, 2.2, 3.4); K.fill(fr, 252); K.edge(fr, 1);
        var dr = K.R(F, cx - .75, .9, 1.5, 2.8); K.glow(dr, .9); K.edge(dr, 1);
        K.box(cx - 1.3, D, 0, 2.6, .5, .25, [246, 200, 150], .8); K.box(cx - 1.1, D, .25, 2.2, .25, .25, [246, 200, 150], .8);
        A.door = F(cx + 2.4, 2.6);
      } else {
        var wq = K.R(F, cx - .85, 1.3, 1.7, 2.9); K.fill(wq, 58); K.edge(wq, 1); K.panes(F, cx - .85, 1.3, 1.7, 2.9, 2, 4, .95, 0, true);
      }
      /* waaiervoegen boven de onderste ramen */
      for (var k = -3; k <= 3; k++) K.line([F(cx + k * .36, b === door ? 4.3 : 4.2), F(cx + k * .62, 5.0)], .7, .7, false);
      /* eerste verdieping: hoge ramen, rechts met kap */
      var w1 = K.R(F, cx - .72, 6.7, 1.44, 3.3); K.fill(w1, 62); K.edge(w1, 1); K.panes(F, cx - .72, 6.7, 1.44, 3.3, 2, 4, .95, 0, true);
      K.edge(K.R(F, cx - .9, 6.55, 1.8, 3.6), .5);
      if (b >= 5) K.extrude(F, 'L', [[cx - 1.0, 10.15], [cx + 1.0, 10.15], [cx + 1.0, 10.5], [cx - 1.0, 10.5]], .3, { front: 196, top: 244, side: 150 }, 1);
      /* tweede verdieping */
      var w2 = K.R(F, cx - .66, 10.95, 1.32, 2.05); K.fill(w2, 66); K.edge(w2, 1); K.panes(F, cx - .66, 10.95, 1.32, 2.05, 2, 3, .95, 0, true);
    }
    /* kroonlijst boven de onderbouw, met JUSTITIA op de fries */
    K.extrude(F, 'L', [[0, 5.0], [Wd, 5.0], [Wd, 6.0], [0, 6.0]], .4, { front: 214, top: 246, side: 150 }, 1);
    K.text(function (a, bb) { return F(a, bb, .4); }, 'JUSTITIA', 16.9, 5.2, .58, null, 800, .16);
    A.upper = F(6.5, 11.6);
    /* hoofdgestel met tandlijst */
    K.extrude(F, 'L', [[0, 13.4], [Wd, 13.4], [Wd, 14.4], [0, 14.4]], .5, { front: 214, top: 246, side: 150 }, 1);
    for (var t = .2; t < Wd; t += .32) K.line([F(t, 13.45, .5), F(t, 13.75, .5)], .8, .7, false);
    K.line([F(0, 13.8, .5), F(Wd, 13.8, .5)], .7, .7, false);
    /* zijgevel: ramen boven het buurpand */
    for (var s2 = 0; s2 < 3; s2++) { var sq = K.R(S, 2 + s2 * 3.4, 10.95, 1.2, 2.05); K.fill(sq, 60); K.edge(sq, .9); }
    /* buurpand rechts: baksteen, lager; afgesneden */
    K.box(Wd, 1, 0, 7, D - .5, 10.5, [246, 165, 150], .9);
    var NR = K.LF(Wd, D + .5);
    for (var zz = .5; zz < 10.5; zz += .5) K.line([NR(0, zz), NR(7, zz)], .3, .5, false);
    for (var i2 = 0; i2 < 2; i2++) for (var f2 = 0; f2 < 2; f2++) { var q2 = K.R(NR, 1.2 + i2 * 3.2, 2 + f2 * 4.2, 1.4, 2.6); K.fill(q2, 236); K.edge(q2, .8); var q3 = K.R(NR, 1.4 + i2 * 3.2, 2.2 + f2 * 4.2, 1.0, 2.2); K.fill(q3, 66); K.edge(q3, .7); }
    /* lichtbundel uit de deur over de stoep */
    var dc = 22.5;
    K.glow([iso(dc - .75, D + .5, 0), iso(dc + .75, D + .5, 0), iso(dc + 3.2, D + 4.8, 0), iso(dc - 3.6, D + 4.8, 0)], .3, 250);
    /* rij voor de deur en mensen op straat */
    K.crowd(dc - 4.8, D + 1.4, 5.2, .8, 64, r, .45);
    K.crowd(dc + .2, D + 2.8, 2.4, 1.5, 46, r, .7);
    K.crowd(7, D + 3.4, 5, 1.2, 32, r, .12);
    /* lantaarnpaal zoals op de foto */
    var lp = [18.4, D + 2.3];
    K.line([iso(lp[0], lp[1], 0), iso(lp[0], lp[1], 9.6)], 1, 1.8, false);
    K.line([iso(lp[0], lp[1], 9.2), iso(lp[0] + 2.2, lp[1], 9.6)], 1, 1.4, false);
    K.solid([iso(lp[0] + 1.6, lp[1] - .3, 9.65), iso(lp[0] + 2.6, lp[1] - .3, 9.65), iso(lp[0] + 2.6, lp[1] + .3, 9.55), iso(lp[0] + 1.6, lp[1] + .3, 9.55)]);
    A.street = iso(7, D + 3.4, 0);
    return A;
  }
  rechtbank.bounds = { x0: -1, x1: 31, y0: 0, y1: 17, z1: 14.4 };

  /* ================= Dynamo, Klokstraat (HAVEN) ================= */
  var PIX = {
    D: ['110', '101', '101', '101', '110'], Y: ['101', '101', '010', '010', '010'], N: ['101', '111', '111', '101', '101'],
    A: ['010', '101', '111', '101', '101'], M: ['101', '111', '111', '101', '101'], O: ['111', '101', '101', '101', '111']
  };
  function dynamo(K, r) {
    var iso = K.iso, A = {};
    var Wd = 20, D = 16, Ht = 17, nx = 14.5, ny = 11, nz = 4.4;
    site(K, -10, -12, 44, 36, .28);
    /* ronde woontoren erachter, boven het beeld uit */
    var cx = -5, cy = -9, rad = 4.6, z1 = 64;
    for (var a = -Math.PI / 4 - .02; a < Math.PI * 3 / 4; a += Math.PI / 40) {
      var a2 = a + Math.PI / 40 + .01, nxv = Math.cos(a + Math.PI / 80), nyv = Math.sin(a + Math.PI / 80);
      K.fill([iso(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 0), iso(cx + Math.cos(a2) * rad, cy + Math.sin(a2) * rad, 0), iso(cx + Math.cos(a2) * rad, cy + Math.sin(a2) * rad, z1), iso(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, z1)], 212 + 18 * (nyv - nxv) / 1.41);
    }
    for (var fz = 2.2; fz < z1; fz += 2.1) {
      var arc = []; for (var bb = -Math.PI / 4; bb <= Math.PI * 3 / 4 + .001; bb += Math.PI / 30) arc.push(iso(cx + Math.cos(bb) * (rad + .12), cy + Math.sin(bb) * (rad + .12), fz));
      K.line(arc, .75, .8, false);
    }
    [-Math.PI / 4, Math.PI * 3 / 4].forEach(function (q) { K.line([iso(cx + Math.cos(q) * rad, cy + Math.sin(q) * rad, 0), iso(cx + Math.cos(q) * rad, cy + Math.sin(q) * rad, z1)], 1, .9, false); });
    /* hoofdvolume: donkere verticale steenstrips */
    var F = K.LF(0, D), S = K.RF(Wd, D);
    var faceL = K.P(F, [[0, 0], [nx, 0], [nx, nz], [Wd, nz], [Wd, Ht], [0, Ht]]);
    var faceR = K.P(S, [[D - ny, 0], [D, 0], [D, Ht], [0, Ht], [0, nz], [D - ny, nz]]);
    K.fill(faceR, 112); K.fill(faceL, 140);
    for (var st = 0; st < Wd; st += .42) { var top = st < nx ? 0 : nz; K.fill(K.R(F, st, top, .42, Ht - top), 128 + r() * 26); }
    for (var st2 = 0; st2 < D; st2 += .42) { var top2 = st2 < D - ny ? nz : 0; K.fill(K.R(S, st2, top2, .42, Ht - top2), 102 + r() * 22); }
    for (var j = 2.8; j < Ht; j += 2.8) { K.line([F(0, j), F(j < nz ? nx : Wd, j)], .35, .6, false); K.line([S(j < nz ? D - ny : 0, j), S(D, j)], .35, .6, false); }
    var roof = [iso(0, 0, Ht), iso(Wd, 0, Ht), iso(Wd, D, Ht), iso(0, D, Ht)]; K.fill(roof, 246); K.edge(roof, 1);
    K.line([iso(.6, .6, Ht), iso(Wd - .6, .6, Ht), iso(Wd - .6, D - .6, Ht)], .35, .7, false);
    /* doorlopende raamband op tweederde hoogte, om de hoek heen */
    var band = K.R(F, 0, 9.6, Wd, 1.35); K.fill(band, 222); K.edge(band, 1);
    var bandR = K.R(S, 0, 9.6, 6.4, 1.35); K.fill(bandR, 206); K.edge(bandR, 1);
    for (var m = 1.2; m < Wd; m += 1.2) K.line([F(m, 9.6), F(m, 10.95)], .8, .7, false);
    for (var m2 = 1.15; m2 < 6.4; m2 += 1.15) K.line([S(m2, 9.6), S(m2, 10.95)], .8, .7, false);
    /* hoog raam aan de voorkant, vlak bij de hoek */
    var tw = K.R(F, 12.6, 11.4, 2.4, 5.0); K.fill(tw, 214); K.edge(tw, 1); K.line([F(13.8, 11.4), F(13.8, 16.4)], .9, .8, false);
    /* smalle sleuf met letters onderin */
    var sl = K.R(F, 1.6, 3.3, 7.4, .55); K.fill(sl, 214); K.edge(sl, 1);
    for (var g1 = 0; g1 < 7; g1++) K.line([F(2 + g1, 3.42), F(2.5 + g1, 3.42), F(2.5 + g1, 3.72)], .7, .7, false);
    /* glaswand aan de zijkant, getrapt, binnen brandt licht */
    var gl = [[6.4, 1.2], [11.4, 1.2], [11.4, 6.6], [13.8, 6.6], [13.8, 10.4], [11.4, 10.4], [11.4, 13.4], [7.6, 13.4], [7.6, 10.95], [6.4, 10.95]];
    K.glow(K.P(S, gl), .5, 196); K.edge(K.P(S, gl), 1, 1);
    for (var gx = 7.6; gx < 13.8; gx += 1.2) K.line([S(gx, gx < 11.4 ? 1.2 : 6.6), S(gx, gx < 11.4 ? 13.4 : 10.4)], .8, .7, false);
    [4.2, 7.0, 9.6].forEach(function (gz) { K.line([S(6.4, gz), S(gz > 6.6 && gz < 10.4 ? 13.8 : 11.4, gz)], .8, .7, false); });
    var lw = K.R(S, 13.6, 1.7, 1.9, .7); K.fill(lw, 214); K.edge(lw, 1);
    /* pixelletters DYNAMO bovenaan de zijgevel, elke letter een trede lager */
    var px = .5, lx = .5;
    'DYNAMO'.split('').forEach(function (ch, li) {
      var g = PIX[ch], base = 16.7 - li * .15;
      for (var row = 0; row < 5; row++) for (var col = 0; col < 3; col++) {
        if (g[row][col] !== '1') continue;
        K.extrude(S, 'R', [[lx + col * px, base - row * px - px], [lx + col * px + px, base - row * px - px], [lx + col * px + px, base - row * px], [lx + col * px, base - row * px]], .26, { front: 150, top: 236, side: 196 }, .85);
      }
      lx += 3 * px + .3;
    });
    A.letters = S(3.2, 15.6, .2);
    K.edge(faceL, 1); K.edge(faceR, 1);
    /* ingang: uitgesneden hoek, rood van binnen */
    var Fi = K.LF(nx, ny), Si = K.RF(nx, D);
    var inL = K.R(Fi, 0, 0, Wd - nx, nz), inR = K.R(Si, 0, 0, D - ny, nz);
    K.glow(inR, .95, 210); K.glow(inL, .8, 225);
    var drs = K.R(Fi, 1.0, 0, 3.2, 3.0); K.fill(drs, 52); K.edge(drs, 1); K.panes(Fi, 1.0, 0, 3.2, 3.0, 3, 1, .95, 0, true);
    K.edge(inL, 1); K.edge(inR, 1);
    var fl = [iso(nx, ny, 0), iso(Wd, ny, 0), iso(Wd, D, 0), iso(nx, D, 0)]; K.glow(fl, .3, 248);
    K.line([F(nx, nz), F(Wd, nz)], 1, 1.4, false); K.line([S(D - ny, nz), S(D, nz)], 1, 1.4, false);
    K.line([F(nx, 0), F(nx, nz)], 1, 1, false); K.line([S(D - ny, 0), S(D - ny, nz)], 1, 1, false);
    A.door = iso(Wd + 3.2, D + .6, 3.4);
    /* picknicktafels langs de voorgevel en publiek bij de ingang */
    [3.5, 6.8, 10.1].forEach(function (tx) { K.box(tx, D + .4, .4, 2.2, .3, .08, [250, 200, 160], .7); K.box(tx, D + .9, .72, 2.2, .9, .1, [250, 200, 160], .8); K.box(tx, D + 2.0, .4, 2.2, .3, .08, [250, 200, 160], .7); });
    K.crowd(Wd + 2.2, D + 1.6, 3.8, 2.6, 90, r, .62);
    K.crowd(8, D + 4.6, 6, 1.3, 28, r, .15);
    A.street = iso(5, D + 3, 0);
    return A;
  }
  dynamo.bounds = { x0: 0, x1: 24, y0: 0, y1: 20, z1: 18 };

  /* ================= Effenaar, Dommelstraat ================= */
  function effenaar(K, r) {
    var iso = K.iso, A = {};
    var Wd = 30, D = 16, Ht = 17;
    site(K, -6, -4, 44, 32, .28);
    var F = K.LF(0, D), S = K.RF(Wd, D);
    /* zijgevel: beton met kleine vierkante ramen en het café onderin */
    K.fill(K.R(S, 0, 0, D, Ht), 176);
    for (var c = 0; c < 6; c++) for (var rr = 0; rr < 2; rr++) { var q = K.R(S, 4.6 + c * 1.8, 12.6 + rr * 1.9, .9, .9); K.fill(q, 70); K.edge(q, .9); }
    var cafe = K.R(S, 1.2, 0, 8, 3.4); K.glow(cafe, .3, 150); K.edge(cafe, 1); K.panes(S, 1.2, 0, 8, 3.4, 6, 1, .95, 0, true);
    K.edge(K.R(S, 0, 0, D, Ht), 1);
    var roof = [iso(0, 0, Ht), iso(Wd, 0, Ht), iso(Wd, D, Ht), iso(0, D, Ht)]; K.fill(roof, 246); K.edge(roof, 1);
    K.line([iso(.6, .6, Ht), iso(Wd - .6, .6, Ht), iso(Wd - .6, D - .6, Ht)], .35, .7, false);
    /* trap aan de zijgevel, schuin omhoog naar achter */
    K.extrude(S, 'R', [[3.0, 0], [5.6, 0], [15.6, 13.0], [15.6, 16.4], [13.4, 16.4], [13.4, 14.9]], 1.8, { front: 140, top: 214, side: 182 }, 1);
    /* voorgevel: lichtgrijs kader */
    K.fill(K.R(F, 0, 0, Wd, Ht), 234);
    /* bovenste raamrij, blauw glas, met een geperforeerd vlak ertussen */
    [[.4, 13.2, 6.6, 3.2], [7.3, 13.2, 3.9, 3.2], [17.1, 13.2, 3.5, 3.2], [21, 13.2, 8.7, 3.2], [25.1, 11.7, 4.6, 1.5]].forEach(function (w) {
      var g = K.R(F, w[0], w[1], w[2], w[3]); K.fill(g, 118); K.edge(g, 1); K.panes(F, w[0], w[1], w[2], w[3], Math.max(2, Math.round(w[2] / 1.3)), w[3] > 2 ? 2 : 1, .95, 0, true);
    });
    var inset = K.R(F, 23.6, 14.3, 3.4, 1.0); K.fill(inset, 236); K.edge(inset, 1);
    var perf = function (a, b, w, hh) { var p = K.R(F, a, b, w, hh); K.fill(p, 200); K.edge(p, .9); for (var t = a + .25; t < a + w; t += .25) K.line([F(t, b), F(t, b + hh)], .35, .5, false); };
    perf(11.5, 13.2, 5.3, 3.2); perf(23.8, 8.9, 5.9, 2.4); perf(27.8, 5.1, 2.0, 3.6); perf(0, 0, 4.3, 10.6);
    /* het donkere, ruwe wandvlak */
    var dark = [[4.4, 4.7], [24.6, 4.7], [24.6, 8.7], [23.6, 8.7], [23.6, 13.0], [4.4, 13.0]];
    K.fill(K.P(F, dark), 80);
    for (var i = 0; i < 300; i++) { var a = 4.6 + r() * 19.6, b = 4.9 + r() * 7.9; if (a > 23.2 && b > 8.4) continue; var s = .25 + r() * .55; K.fill(K.R(F, a, b, s, s * .6), 66 + r() * 34); }
    K.edge(K.P(F, dark), 1);
    K.line([F(12, 4.7), F(15.5, 13)], .5, .7, false); K.line([F(19.5, 4.7), F(17.6, 13)], .5, .7, false);
    var lt = K.R(F, 14.2, 5.0, 10.0, 1.8); K.fill(lt, 70); K.solid(lt);
    K.text(F, 'EFFENAAR', 14.5, 5.3, 1.25, L_GROUND, 800, .06);
    /* ingangspui, het licht van de hal */
    var pui = K.R(F, 11, 0, 18.8, 4.4); K.glow(pui, .38, 140); K.edge(pui, 1);
    K.panes(F, 11, 0, 18.8, 4.4, 14, 2, .95, 0, true);
    var kassa = K.R(F, 12.1, 1.6, 2.2, 1.3); K.fill(kassa, 244); K.edge(kassa, 1, 1.6);
    A.door = F(26.5, 2.4);
    /* de twee trappen voor de gevel, zigzag van straat tot dak */
    K.extrude(F, 'L', [[15.8, 0], [10.2, 0], [2.0, 5.0], [-2.5, 5.0], [-2.5, 8.6], [-1.0, 8.6], [3.0, 14.6], [-2.5, 14.6], [-2.5, 16.6], [7.6, 16.6], [7.6, 14.2], [3.8, 7.48]], 2.4, { front: 140, top: 206, side: 110 }, 1);
    A.stairs = F(1, 8, 2.4);
    /* fietsenrekken op het plein, met een pad naar de ingang */
    for (var row = 0; row < 3; row++) for (var x = 1; x < 29; x += .7) {
      if (x > 15.5 && x < 18.5) continue;
      var y = D + 4.4 + row * 1.7, p0 = iso(x, y, 0), p1 = iso(x, y, .55), p2 = iso(x + .35, y + .2, .65);
      K.line([p0, p1, p2], .65, .8, false);
    }
    K.crowd(19, D + 1.8, 5.6, 1.3, 90, r, .55);
    K.crowd(17, D + 6, 1.4, 2.6, 22, r, .4);
    A.street = iso(8, D + 3, 0);
    return A;
  }
  effenaar.bounds = { x0: -3, x1: 32, y0: 0, y1: 21, z1: 17 };

  /* ================= Klokgebouw, Strijp-S ================= */
  function klokgebouw(K, r) {
    var iso = K.iso, A = {};
    var T = 10, Ht = 32.4;
    site(K, -18, -4, 64, 26, .28);
    var bandWing = function (F, len, hh, s0) {
      for (var z = 1.4; z < hh - 1; z += 3.6) {
        var b = K.R(F, s0 || .6, z, len - (s0 || .6) - .6, 1.7); K.fill(b, 78); K.edge(b, .8);
        K.panes(F, s0 || .6, z, len - (s0 || .6) - .6, 1.7, Math.round(len / 1.1), 2, .9, 0, true);
      }
    };
    /* lage fabrieksvleugel links, afgesneden */
    K.box(-16, 0, 0, 16, 8, 14.4, [246, 232, 196], .8);
    bandWing(K.LF(-16, 8), 16, 14.4);
    /* toren: wit gepleisterd */
    var F = K.LF(0, T), S = K.RF(T, T);
    K.fill(K.R(S, 0, 0, T, Ht), 196); K.edge(K.R(S, 0, 0, T, Ht), 1);
    K.fill(K.R(F, 0, 0, T, Ht), 232); K.edge(K.R(F, 0, 0, T, Ht), 1);
    for (var f = 0; f < 9; f++) {
      var z = 2.6 + f * 3.25;
      var mid = K.R(F, 3.1, z, 3.8, 1.75); K.fill(mid, 62); K.edge(mid, 1); K.panes(F, 3.1, z, 3.8, 1.75, 5, 2, .95, 0, true);
      [[1.0, 1.05], [8.0, 1.05]].forEach(function (w) { var q = K.R(F, w[0], z, w[1], 1.75); K.fill(q, 66); K.edge(q, .9); K.panes(F, w[0], z, w[1], 1.75, 1, 2, .9, 0, true); });
      if (f > 6) { var sq = K.R(S, 2, z, 1.1, 1.75); K.fill(sq, 66); K.edge(sq, .8); var sq2 = K.R(S, 7, z, 1.1, 1.75); K.fill(sq2, 66); K.edge(sq2, .8); }
    }
    var ing = K.R(F, 3.6, 0, 2.8, 2.2); K.glow(ing, .85); K.edge(ing, 1);
    A.door = iso(T + 2.2, T + 2.2, 2.2);
    /* plaat die rondom uitsteekt, met reling */
    var o = 1.4, slab = K.box(-o, -o, Ht, T + 2 * o, T + 2 * o, .55, [244, 200, 160], 1);
    /* de glazen kubus met de klok */
    var c0 = -.8, cw = T + 1.6, cz = Ht + .55, ch = 6.8;
    var CF = K.LF(c0, c0 + cw, cz), CS = K.RF(c0 + cw, c0 + cw, cz);
    K.glow(K.R(CS, 0, 0, cw, ch), .22, 168); K.glow(K.R(CF, 0, 0, cw, ch), .3, 196);
    for (var g = 0; g <= cw + .01; g += cw / 6) { K.line([CF(g, 0), CF(g, ch)], .8, .8, false); K.line([CS(g, 0), CS(g, ch)], .8, .8, false); }
    for (var gz = 0; gz <= ch + .01; gz += ch / 4) { K.line([CF(0, gz), CF(cw, gz)], .8, .8, false); K.line([CS(0, gz), CS(cw, gz)], .8, .8, false); }
    var ctop = [iso(c0, c0, cz + ch), iso(c0 + cw, c0, cz + ch), iso(c0 + cw, c0 + cw, cz + ch), iso(c0, c0 + cw, cz + ch)]; K.fill(ctop, 248); K.edge(ctop, 1);
    K.edge(K.R(CF, 0, 0, cw, ch), 1); K.edge(K.R(CS, 0, 0, cw, ch), 1);
    /* klok: rond, wit, twaalf stippen en twee wijzers */
    var kx = 3.0, kz = 3.4, kr = 2.6, ring = [];
    for (var a = 0; a < 64; a++) { var t = a / 64 * Math.PI * 2; ring.push(CF(kx + Math.cos(t) * kr, kz + Math.sin(t) * kr, .05)); }
    K.fill(ring, 252); K.edge(ring, 1, 1.2);
    for (var m = 0; m < 12; m++) {
      var tt = m / 12 * Math.PI * 2, dot = [];
      for (var d = 0; d < 10; d++) { var u2 = d / 10 * Math.PI * 2; dot.push(CF(kx + Math.cos(tt) * kr * .78 + Math.cos(u2) * .2, kz + Math.sin(tt) * kr * .78 + Math.sin(u2) * .2, .05)); }
      K.solid(dot);
    }
    K.line([CF(kx, kz, .05), CF(kx + .55, kz + 1.45, .05)], 1, 2.2, false);
    K.line([CF(kx, kz, .05), CF(kx - .1, kz - 1.75, .05)], 1, 1.6, false);
    A.clock = CF(kx + kr + .4, kz + kr, .05);
    var rail = function (pts) { for (var i = 0; i < pts.length - 1; i++) K.line([pts[i], pts[i + 1]], .85, .7, false); };
    var hr = Ht + .55, rh = 1.0;
    rail([iso(-o, T + o, hr + rh), iso(T + o, T + o, hr + rh), iso(T + o, -o, hr + rh)]);
    for (var p = 0; p <= T + 2 * o + .01; p += 1.2) { K.line([iso(-o + p, T + o, hr), iso(-o + p, T + o, hr + rh)], .55, .6, false); K.line([iso(T + o, T + o - p, hr), iso(T + o, T + o - p, hr + rh)], .55, .6, false); }
    /* mast op het dak */
    K.line([iso(T / 2, T / 2, cz + ch), iso(T / 2, T / 2, cz + ch + 3.2)], 1, 1, false);
    /* aanbouw rechts van de toren: kleine vierkante ramen */
    var Ax = T, Aw = 6, Ad = 9, Ah = 27.2;
    K.box(Ax, 0, 0, Aw, Ad, Ah, [246, 228, 188], 1);
    var AF = K.LF(Ax, Ad);
    for (var af = 0; af < 11; af++) for (var ac = 0; ac < 4; ac++) { var aq = K.R(AF, .7 + ac * 1.35, 2.4 + af * 2.25, .7, .7); K.fill(aq, 64); K.edge(aq, .8); }
    /* lange fabrieksvleugel rechts, met doorlopende raambanden */
    var Wx = Ax + Aw;
    K.box(Wx, 0, 0, 22, 7, 18.2, [246, 226, 196], .9);
    bandWing(K.LF(Wx, 7), 22, 18.2);
    /* publiek bij de ingang en op het plein */
    K.crowd(5.5, T + 2.4, 4.6, 1.8, 80, r, .6);
    K.crowd(19, 11.5, 5, 1.2, 26, r, .15);
    A.street = iso(-6, 14, 0);
    return A;
  }
  klokgebouw.bounds = { x0: -2, x1: 20, y0: 0, y1: 15, z1: 41.8 };

  var L_GROUND = '#ffffff';
  effenaar.bounds = { x0: -3, x1: 32, y0: 0, y1: 22, z1: 18.3 };

  var SCENES = { rechtbank: rechtbank, dynamo: dynamo, effenaar: effenaar, klokgebouw: klokgebouw };

  function render(canvas, name, seed) {
    var W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return null;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var mk = function (s) { var c = document.createElement('canvas'); c.width = Math.round(W * s); c.height = Math.round(H * s); return c; };
    var toneC = mk(1), heatC = mk(1), crispC = mk(dpr);
    var colors = { ground: cssVar(canvas, '--ground', '#ffffff'), ink: cssVar(canvas, '--ink', '#0d0d0d'), grain: cssVar(canvas, '--grain', '#8a8a8a'), heat: cssVar(canvas, '--event', '#ff4a1c') };
    L_GROUND = colors.ground;
    var L = { tone: toneC.getContext('2d', { willReadFrequently: true }), heat: heatC.getContext('2d', { willReadFrequently: true }), crisp: crispC.getContext('2d'), ink: colors.ink, ground: colors.ground, dpr: dpr };
    L.crisp.setTransform(dpr, 0, 0, dpr, 0, 0);
    L.tone.fillStyle = gray(244); L.tone.fillRect(0, 0, W, H);
    L.heat.fillStyle = '#000'; L.heat.fillRect(0, 0, W, H);
    var fn = SCENES[name] || rechtbank, fr = frame(W, H, fn.bounds), K = Kit(L, fr.iso, fr.u);
    var anchors = fn(K, rng((seed || 7) * 7919)) || {};
    var tone = L.tone.getImageData(0, 0, W, H).data, heat = L.heat.getImageData(0, 0, W, H).data;
    ctx.fillStyle = colors.ground; ctx.fillRect(0, 0, W, H);
    var step = W < 700 ? 1.6 : 2, rd = step * .42, r2 = rng((seed || 7) * 31), ink = [], grain = [], hot = [];
    for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) {
      var i = ((y | 0) * W + (x | 0)) * 4, lum = tone[i] / 255, hv = heat[i] / 255;
      var jx = x + (r2() - .5) * step, jy = y + (r2() - .5) * step;
      if (hv > .02 && r2() < hv * .78) { hot.push(jx, jy); continue; }
      var pd = Math.pow(1 - lum, 1.3) * 1.25;
      if (r2() < pd) (lum < .8 ? ink : grain).push(jx, jy);
      else if (r2() < .012) grain.push(jx, jy);
    }
    var dots = function (arr, col, rad) { ctx.fillStyle = col; ctx.beginPath(); for (var k = 0; k < arr.length; k += 2) { ctx.moveTo(arr[k] + rad, arr[k + 1]); ctx.arc(arr[k], arr[k + 1], rad, 0, 6.2832); } ctx.fill(); };
    dots(grain, colors.grain, rd * .9); dots(ink, colors.ink, rd); dots(hot, colors.heat, rd * 1.05);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(crispC, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var out = {}; Object.keys(anchors).forEach(function (k) { var p = anchors[k]; out[k] = [p[0] / W * 100, p[1] / H * 100]; });
    return out;
  }

  window.VenueStipple = render;
  window.VenueField = function (p) {
    var h = React.createElement, ref = React.useRef(null);
    React.useEffect(function () {
      var c = ref.current; if (!c) return; var lw = 0, lh = 0;
      var draw = function () {
        var w = c.clientWidth, hh = c.clientHeight; if (!w || !hh) return;
        if (Math.abs(w - lw) < 4 && Math.abs(hh - lh) < 60) return; lw = w; lh = hh;
        var an = render(c, p.scene, p.seed); if (an && p.onAnchors) p.onAnchors(an);
      };
      var go = function () { draw(); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lw = 0; go(); }); go();
      var ro = new ResizeObserver(go); ro.observe(c);
      return function () { ro.disconnect(); };
    }, [p.scene]);
    return h('canvas', { ref: ref, className: 'vcv', role: p.alt ? 'img' : undefined, 'aria-label': p.alt, 'aria-hidden': p.alt ? undefined : 'true' });
  };
})();
