/* The explainer: "the bean in the middle". One bean stays on screen while everything else changes around it.
   Like the story film, every frame is a function of one number, the time. Words and figures are drawn live from text.js and rules.js. */
(function () {
  "use strict";
  var P = window.Paint, C = P.C, clamp = P.clamp, lerp = P.lerp, prog = P.prog, rnd = P.rnd, txt = P.txt, round = P.round;
  var IMG = {}; ["pot", "chili", "chili_d", "bean", "night_b", "night_f", "cooler"].forEach(function (n) { var i = new Image(); i.src = "assets/img/" + n + ".webp"; IMG[n] = i; });
  var ok = function (i) { return i.complete && i.naturalWidth > 0; };
  /* lines, lead-in, tail, gap */
  var SHOTS = [
    { id: "look", lines: ["x01"], lead: 1.3, tail: .5 },
    { id: "bean", lines: ["x02"], lead: .5, tail: .6 },
    { id: "steel", lines: ["x03"], lead: .9, tail: 1.5 },
    { id: "grow", lines: ["x04"], lead: 1.5, tail: .7 },
    { id: "cross", lines: ["x05", "x06", "x07", "x11"], lead: .9, tail: 1.7, gap: .75 },
    { id: "spread", lines: ["x08"], lead: .9, tail: 1.1 },
    { id: "air", lines: ["x09"], lead: .3, tail: 1.3 },
    { id: "probe", lines: ["x10"], lead: .4, tail: 2.6 },
    { id: "back", lines: ["f21"], lead: 1.9, tail: 1.1 }
  ];
  var out = function (k) { k = clamp(k, 0, 1); return k === 1 ? 1 : 1 - Math.pow(2, -10 * k); }, seg = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
  var io = function (k) { k = clamp(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };

  /* ---- heat, worked out once ---- */
  var SIM = null;
  function run(o, n, secs) { var s = Heat.make(o), a = [Float32Array.from(s.T)], m = [s.max()], e = [s.at(.04, .5)]; for (var i = 0; i < n; i++) { s.step(secs); a.push(Float32Array.from(s.T)); m.push(s.max()); e.push(s.at(.04, .5)); } return { nx: s.nx, ny: s.ny, a: a, m: m, e: e, n: n }; }
  function sims() {
    if (SIM) return SIM; var po = Heat.pot(20, 88); po.stir = 3; var sh = Heat.pan(3, "loose", true); sh.dx = .003;
    SIM = { pot: run(po, 90, 600), deep: run(Heat.pan(20, "loose", true), 24, 300), thin: run(sh, 72, 300) };
    for (var i = 0; SIM.pot.m[i] > 60; i++); SIM.pot.i60 = i; return SIM;
  }
  function val(l, k) { k = clamp(k, 0, l.length - 1); var i = Math.min(l.length - 2, Math.floor(k)); return lerp(l[i], l[i + 1], k - i); }

  /* ---- food: the painted chili, with the heat laid over it ---- */
  function food(c, S, k, x, y, w, h, heat, sc) {
    var im = IMG.chili, iw = w * (sc || 1), r = Math.max(iw / 1600, h / 904 / (sc && sc > 1 ? 1 : 1)), sw = Math.min(1600, w / r), sh = Math.min(904, h / r), sx = (1600 - sw) / 2, sy = (904 - sh) / 2;
    if (ok(im)) c.drawImage(im, sx, sy, sw, sh, x, y, w, h); else { c.fillStyle = "#93301f"; c.fillRect(x, y, w, h); }
    if (heat <= .01) return; k = clamp(k, 0, S.n); var i = Math.min(S.n - 1, Math.floor(k)), a0 = c.globalAlpha;
    c.globalAlpha = a0 * heat * .9; P.heat(c, S.a[i], S.nx, S.ny, x, y, w, h, S.a[i + 1], k - i);
    if (ok(IMG.chili_d)) { c.globalAlpha = a0 * heat * .85; c.globalCompositeOperation = "overlay"; c.drawImage(IMG.chili_d, sx, sy, sw, sh, x, y, w, h); c.globalCompositeOperation = "source-over"; } c.globalAlpha = a0;
  }
  function bean(c, x, y, w, T, a, lit) {
    if (a <= 0) return; var q = P.colour(clamp(T, 4, 88)), g; c.save(); c.globalAlpha *= a;
    if (lit > 0) { g = c.createRadialGradient(x, y, w * .2, x, y, w * 1.25); g.addColorStop(0, "rgba(255,226,150," + .85 * lit + ")"); g.addColorStop(.45, "rgba(255,190,90," + .3 * lit + ")"); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, w * 1.25, 0, 7); c.fill(); }
    c.translate(x, y); c.rotate(-.13); c.shadowColor = "rgba(20,8,14,.7)"; c.shadowBlur = w * .09; c.shadowOffsetY = w * .035; if (ok(IMG.bean)) c.drawImage(IMG.bean, -w / 2, -w * .281, w, w * .5625); c.restore();
  }
  function glowline(c, pts, col, w, a) { c.save(); c.lineCap = c.lineJoin = "round"; c.globalAlpha *= a; [[4.2, .16], [2.3, .3], [1, 1]].forEach(function (q) { c.strokeStyle = col; c.lineWidth = w * q[0]; var g = c.globalAlpha; c.globalAlpha = g * q[1]; c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); c.globalAlpha = g; }); c.restore(); }
  function label(c, s, x, y, z, col, al, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.lineJoin = "round"; c.font = "600 " + z + "px 'Barlow Condensed', sans-serif"; c.textAlign = al || "left"; c.strokeStyle = "rgba(12,24,48,.62)"; c.lineWidth = z * .13; c.strokeText(s, x, y); txt(c, s, x, y, z, col, al); c.restore(); }
  function tick(c, x, y, r, good, k) {
    if (k <= 0) return; var s = 1 + .35 * Math.sin(Math.min(1, k) * Math.PI) * (1 - k); c.save(); c.translate(x, y); c.scale(s * Math.min(1, k * 2), s * Math.min(1, k * 2)); c.fillStyle = good ? C.green : "#ff7d63"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = C.ink; c.lineWidth = r * .26; c.lineCap = c.lineJoin = "round"; c.beginPath();
    if (good) { c.moveTo(-r * .42, r * .02); c.lineTo(-r * .1, r * .36); c.lineTo(r * .46, -r * .34); } else { c.moveTo(-r * .34, -r * .34); c.lineTo(r * .34, r * .34); c.moveTo(r * .34, -r * .34); c.lineTo(-r * .34, r * .34); } c.stroke(); c.restore();
  }

  /* ---- bacteria: each one stretches and splits, and the group pushes itself apart ---- */
  var COL = null;
  function colony() {
    if (COL) return COL; COL = [[[0, 0]]]; for (var g = 1; g < 8; g++) {
      var p = COL[g - 1], q = p.map(function (v, i) { var a = rnd(i + g * 31) * 6.28; return [v[0] - Math.cos(a) * .5, v[1] - Math.sin(a) * .5]; }).concat(p.map(function (v, i) { var a = rnd(i + g * 31) * 6.28; return [v[0] + Math.cos(a) * .5, v[1] + Math.sin(a) * .5]; }));
      for (var n = 0; n < 60; n++) for (var i = 0; i < q.length; i++) for (var j = 0; j < i; j++) { var dx = q[i][0] - q[j][0], dy = q[i][1] - q[j][1], d = Math.hypot(dx, dy) || .01, m = 1.72; if (d < m) { var f = (m - d) / d * .27; q[i][0] += dx * f; q[i][1] += dy * f; q[j][0] -= dx * f; q[j][1] -= dy * f; } }
      COL.push(q);
    } return COL;
  }
  function germ(c, x, y, r, ang, st, a) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); var L = r * (1.12 + st * .75), w = r * (.74 - st * .1); c.fillStyle = "#173c25"; round(c, -L - r * .1, -w - r * .1, 2 * L + r * .2, 2 * w + r * .2, w + r * .1); c.fill(); c.fillStyle = "#a9dc8b"; round(c, -L, -w, 2 * L, 2 * w, w); c.fill(); c.fillStyle = "rgba(240,255,220,.65)"; round(c, -L * .72, -w * .68, L * 1.25, w * .42, w * .21); c.fill(); c.fillStyle = "rgba(38,92,52,.55)"; c.beginPath(); c.ellipse(-st * L * .42, w * .16, L * .3, w * .3, 0, 0, 7); c.fill(); if (st > .05) { c.beginPath(); c.ellipse(st * L * .42, w * .16, L * .3, w * .3, 0, 0, 7); c.fill(); } c.restore(); }
  function drawColony(c, x, y, s, g, t) {
    var G = colony(), i0 = clamp(Math.floor(g), 0, 6), f = g - i0, a = G[i0], b = G[i0 + 1], n = a.length, sp = prog(f, .35, .95);
    for (var i = 0; i < n; i++) { var A = a[i], B1 = b[i], B2 = b[i + n], ang = Math.atan2(B2[1] - B1[1], B2[0] - B1[0]), mx = (B1[0] + B2[0]) / 2, my = (B1[1] + B2[1]) / 2, k = prog(f, .1, .8), cx = lerp(A[0], mx, k), cy = lerp(A[1], my, k), w = Math.sin(t * 1.7 + i * 2.1) * .07;
      if (sp <= .02) germ(c, x + (cx + w) * s, y + (cy - w) * s, s * .74, ang + w, prog(f, 0, .4) * .8, 1);
      else [B1, B2].forEach(function (B, j) { germ(c, x + (lerp(cx + (j ? .3 : -.3) * Math.cos(ang), B[0], sp) + w) * s, y + (lerp(cy + (j ? .3 : -.3) * Math.sin(ang), B[1], sp) - w) * s, s * .74, ang + (rnd(i + j * 50 + i0) - .5) * 1.6 * sp + w, .8 * (1 - sp), 1); });
    }
  }

  function Explain(root) {
    var self = this, cv = document.createElement("canvas"), ctx = cv.getContext("2d"), grain; this.t = 0; this.playing = false; this.song = "music2"; this.canvas = cv; cv.className = "how"; root.appendChild(cv);
    this.build = function () {
      var t = 0; self.line = []; self.at = SHOTS.map(function (s) { var o = { s: s, a: t, L: [], D: [], S: [] }, x = s.lead; s.lines.forEach(function (id, i) { if (i) x += s.gap || .5; var n = Voice.info(Text.lang, id); o.L.push(x); o.D.push(n.d); o.S.push(n.s.map(function (q) { return x + q; })); self.line.push({ id: id, a: t + x, b: t + x + n.d }); x += n.d; }); o.len = x + s.tail; t += o.len; o.b = t; return o; }); self.len = t;
      var A = {}; self.at.forEach(function (o) { A[o.s.id] = o; }); self.A = A; var c = A.cross;
      A.m = { open: A.look.a + (A.look.S[0][1] || A.look.L[0] + 2), g1: c.a + c.L[1] + c.D[1] - .15, g2: c.a + c.L[2] + c.D[2] - .1, p1: A.probe.a + (A.probe.S[0][1] || 3) + 1.9, p2: A.probe.a + A.probe.L[0] + A.probe.D[0] + .75 };
      self.cues = [{ t: A.m.open, fx: "sweep", v: .4 }, { t: A.steel.a + .05, fx: "sweep", v: .4 }, { t: A.steel.b - 1.15, fx: "sweep", v: .35 }, { t: A.grow.a - .1, fx: "dive", v: .5 }, { t: A.m.g1, fx: "click", v: .7 }, { t: A.m.g2, fx: "click", v: .7 }, { t: A.air.a + .3, fx: "air", v: .8 }, { t: A.m.p1 + .35, fx: "beep", v: .3 }, { t: A.m.p2 + .35, fx: "beep", v: .3 }];
    };
    this.size = function () { var r = root.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); self.W = r.width; self.H = r.height; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    this.captionAt = function (t) { for (var i = 0; i < self.line.length; i++) { var l = self.line[i]; if (t >= l.a - .05 && t < l.b + .25) return { who: Text.VO[l.id][0], text: Voice.caption(l.id, t - l.a), id: l.id }; } return null; };
    function paper(W, H) { if (!grain) { grain = document.createElement("canvas"); grain.width = grain.height = 256; var g = grain.getContext("2d"), d = g.createImageData(256, 256); for (var i = 0; i < 65536; i++) { var v = rnd(i) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 20; } g.putImageData(d, 0, 0); } ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = ctx.createPattern(grain, "repeat"); ctx.fillRect(0, 0, W, H); ctx.restore(); }

    /* 1. The pot: closed steel, and a band of window light that shows what's inside */
    var POT = { x0: .3545, x1: .6515, y0: .412, y1: .884, sag: .014, bx: .503, by: .652 };
    function pot(c, W, H, t, A) {
      var S = sims().pot, iw = Math.max(W, H * 16 / 9), ih = iw * 9 / 16, d = t - A.grow.a, z = lerp(1.03, 1.1, seg(t, 0, A.look.b)); z = lerp(z, W < 560 ? 1.35 : 1.62, io(seg(t, A.bean.a - .2, A.bean.a + 3.2))); z = lerp(z, W < 560 ? 1.12 : 1.2, io(seg(t, A.steel.a, A.steel.a + 1.6)));
      if (d > -.25) z *= Math.pow(13, Math.pow(seg(d, -.25, 1.75), 1.7)); var m = clamp((z - 1.1) / .5, 0, 1), nx = (W - iw) / 2 + POT.bx * iw, ny = (H - ih) * .66 + POT.by * ih, fx = lerp(nx, W / 2, m), fy = lerp(ny, H * .52, m), w = iw * z, h = ih * z, X = fx - POT.bx * w, Y = fy - POT.by * h;
      if (ok(IMG.pot)) c.drawImage(IMG.pot, X, Y, w, h);
      if (z < 3) { c.save(); c.beginPath(); c.rect(X + .398 * w, Y + .085 * h, .385 * w, .25 * h); c.clip(); c.fillStyle = "#dcebff"; for (var i = 0; i < 46; i++) { var q = .5 + rnd(i) * .9; c.globalAlpha = .25 + .45 * rnd(i + 9); c.beginPath(); c.arc(X + (.4 + ((rnd(i + 40) + Math.sin(t * .5 + i) * .015) % 1) * .38) * w, Y + (.085 + ((rnd(i + 80) + t * .055 * q) % 1) * .25) * h, q * 1.5 * z, 0, 7); c.fill(); } c.restore(); }
      var o = A.m.open, hw = lerp(0, .085, out(seg(t, o, o + .9))); hw = lerp(hw, .53, io(seg(t, o + .8, o + 2.5))); hw *= 1 - io(seg(t, A.steel.a, A.steel.a + 1.1)); hw = lerp(hw, .53, io(seg(t, A.steel.b - 1.2, A.steel.b - .05))); var a = .5 - hw, b = .5 + hw;
      var hr = lerp(.2, .8, seg(t, o, A.bean.a)) + Math.max(0, S.i60 / 6 + .15 - .8) * prog(t, A.bean.a + A.bean.S[0][1], A.bean.b - .3), k = hr * 6, px = X + POT.x0 * w, pw = (POT.x1 - POT.x0) * w, py = Y + POT.y0 * h, ph = (POT.y1 - POT.y0) * h, sag = POT.sag * h;
      if (hw > .001) {
        c.save(); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + pw / 2, py + sag, px + pw, py); c.lineTo(px + pw * .985, py + ph - sag); c.quadraticCurveTo(px + pw / 2, py + ph + sag * 1.4, px + pw * .015, py + ph - sag); c.closePath(); c.clip();
        c.beginPath(); c.rect(px + a * pw, py - 9, (b - a) * pw, ph + 60); c.save(); c.clip();
        food(c, S, k, px, py - 6, pw, ph + sag + 12, 1, .55);
        var cool = clamp((88 - val(S.e, k)) / 48, 0, 1), rg = c.createRadialGradient(fx, fy, pw * .08, fx, fy, pw * .74); rg.addColorStop(0, "rgba(255,176,84," + .5 * cool + ")"); rg.addColorStop(.45, "rgba(255,120,40,0)"); rg.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = rg; c.fillRect(px, py - 10, pw, ph + 60);
        rg = c.createRadialGradient(fx, fy, pw * .26, fx, fy, pw * .72); rg.addColorStop(0, "rgba(28,38,84,0)"); rg.addColorStop(1, "rgba(28,38,84," + .68 * cool + ")"); c.fillStyle = rg; c.fillRect(px, py - 10, pw, ph + 60);
        var sw = prog(t, A.bean.a + (A.bean.S[0][2] || 5) - .2, A.bean.a + (A.bean.S[0][2] || 5) + .6) * (1 - prog(t, A.grow.a, A.grow.a + .6)); if (sw > 0) sparks(c, px, py, pw, ph, t - A.bean.a, sw, z, .16);
        c.globalCompositeOperation = "soft-light"; c.globalAlpha = .55; if (ok(IMG.pot)) c.drawImage(IMG.pot, X, Y, w, h); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
        var lit = prog(t, A.bean.a + .35, A.bean.a + 1.1), sel = lit * (1 - prog(t, A.bean.a + A.bean.S[0][1] - .2, A.bean.a + A.bean.S[0][1] + 1) * .55), bw = .05 * w;
        self.pb = [fx, fy, bw]; if (t < A.grow.a + 1.1) bean(c, fx, fy, bw, 60, prog(t, o + 1.2, o + 2.2), .25 + .75 * sel); c.restore();
        if (hw < .525) [[a, 1], [b, -1]].forEach(function (e) { var X0 = px + e[0] * pw, q = e[1], g = c.createLinearGradient(X0, 0, X0 + q * 30 * z, 0); g.addColorStop(0, "rgba(10,14,28,.75)"); g.addColorStop(1, "rgba(10,14,28,0)"); c.fillStyle = g; c.fillRect(Math.min(X0, X0 + q * 30 * z), py - 10, 30 * z, ph + 60); g = c.createLinearGradient(X0 - q * 9 * z, 0, X0 + q * 2 * z, 0); g.addColorStop(0, "rgba(120,140,164,0)"); g.addColorStop(.35, "#8297ae"); g.addColorStop(.75, "#eef5fb"); g.addColorStop(1, "#5b6d84"); c.fillStyle = g; c.fillRect(Math.min(X0 - q * 9 * z, X0 + q * 2 * z), py - 10, 11 * z, ph + 60); }); c.restore();
      }
      /* what the middle and the edge read */
      var tall = W < 560, v = tall ? W / 560 : Math.min(W / 1280, H / 560), la = (1 - prog(t, A.steel.a - .3, A.steel.a + .2)), p1 = prog(t, A.bean.a + A.bean.S[0][1] + .1, A.bean.a + A.bean.S[0][1] + .7) * la, p2 = prog(t, A.bean.a + A.bean.S[0][2] + .1, A.bean.a + A.bean.S[0][2] + .7) * la;
      if (p1 > 0) { tag(c, px + pw * .035, fy + (tall ? .24 : .1) * ph, tall ? 12 * v : px - 206 * v, fy + (tall ? .24 : .1) * ph, Text.t("c_out"), S.e, k, v, p1); label(c, P.clock(21 + hr), tall ? 22 * v : px - 300 * v, tall ? 74 * v : H * .2, 72 * v, C.cream, "left", p1); }
      if (p2 > 0) tag(c, fx + .03 * w, fy, tall ? W - 146 * v : px + pw + 72 * v, tall ? fy - .22 * ph : fy, Text.t("c_mid"), S.m, k, v, p2);
    }
    function tag(c, x, y, X, Y, name, l, k, v, a) {
      var T = val(l, k), w = 134 * v, h = 64 * v, right = X > x, ex = right ? X : X + w; c.save(); c.globalAlpha = a; c.strokeStyle = "#fff"; c.lineWidth = 3 * v; c.beginPath(); c.moveTo(x, y); c.lineTo(lerp(x, ex, a), lerp(y, Y, a)); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 7 * v, 0, 7); c.fill();
      round(c, X, Y - h / 2, w, h, 12 * v); c.fillStyle = C.ink; c.fill(); c.strokeStyle = T <= Rules.now.d1 ? C.amber : "#fff"; c.stroke(); txt(c, Text.deg(T), X + w / 2, Y + 17 * v, 48 * v, T <= Rules.now.d1 ? C.amber : C.cream, "center"); c.restore(); label(c, name, X + w / 2, Y - h / 2 - 12 * v, 32 * v, C.cream, "center", a);
    }
    /* Little sparks of heat. They start everywhere in the food and walk to the outside. The further they have to go, the longer they take. */
    function sparks(c, x, y, w, h, t, a, z, sp, vert) {
      c.save(); c.lineCap = "round"; for (var i = 0; i < 90; i++) {
        var fx = .06 + rnd(i + 5) * .88, fy = .08 + rnd(i + 205) * .84, X = x + fx * w, Y = y + fy * h, dx = vert ? (rnd(i + 9) - .5) * .5 : fx - .5 + (rnd(i) - .5) * .2, dy = vert ? (fy < .5 ? -1 : 1) : (fy - .5 + (rnd(i + 3) - .5) * .2) * h / w, m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
        var tx = dx > 0 ? (x + w - X) / dx : dx < 0 ? (x - X) / dx : 1e9, ty = dy > 0 ? (y + h - Y) / dy : dy < 0 ? (y - Y) / dy : 1e9, D = Math.min(tx, ty) + (vert ? 46 * z : 0), v = sp * 150 * z * (.7 + rnd(i + 60) * .6), s = (t * v + rnd(i + 70) * D) % D, k = s / D, wob = Math.sin(t * 3 + i) * 3 * z, X1 = X + dx * s - dy * wob, Y1 = Y + dy * s + dx * wob, L = (6 + v * .07), al = a * Math.sin(Math.min(1, k * 1.02) * Math.PI) * (.55 + .45 * rnd(i + 80));
        c.globalAlpha = al * .3; c.strokeStyle = "#ffd27a"; c.lineWidth = 7 * z; c.beginPath(); c.moveTo(X1 - dx * L, Y1 - dy * L); c.lineTo(X1, Y1); c.stroke(); c.globalAlpha = al; c.strokeStyle = "#fff0c4"; c.lineWidth = 2.6 * z; c.stroke();
      } c.restore();
    }

    /* 2. Close to the bean: a lens opens on its skin, and bacteria double inside it */
    var soft = null;
    function macro(c, W, H, t, A) {
      var g = A.grow, d = t - g.a, S = g.S[0], tall = W < H * 1.05, a = prog(d, 1.15, 1.8), e = seg(d, 1.1, g.len + .5); if (!soft && ok(IMG.chili)) { soft = document.createElement("canvas"); soft.width = 400; soft.height = 226; var x = soft.getContext("2d"); x.filter = "blur(5px)"; x.drawImage(IMG.chili, 260, 160, 1080, 610, -10, -10, 420, 246); }
      var fine = prog(d, (S[3] || 7) - .2, (S[3] || 7) + .8); c.save(); c.globalAlpha = a; var zz = 1.12 + e * .1, iw = Math.max(W, H * 1.77) * zz, ih = iw / 1.77; if (soft) c.drawImage(soft, (W - iw) / 2, (H - ih) / 2, iw, ih); if (fine > 0 && ok(IMG.chili)) { c.globalAlpha = a * fine; c.drawImage(IMG.chili, (W - iw) / 2, (H - ih) / 2, iw, ih); } c.globalAlpha = a * .5 * (1 - fine); c.fillStyle = "#e5702f"; c.fillRect(0, 0, W, H); c.globalAlpha = a;
      var bx = lerp(W / 2, tall ? W * .5 : W * .29, io(seg(d, 1.5, 2.7))), by = lerp(H * .52, tall ? H * .27 : H * .54, io(seg(d, 1.5, 2.7))), bw = lerp((tall ? .5 : .36) * W, (tall ? .52 : .31) * W, seg(d, 1.3, 3)), v = tall ? W / 560 : Math.min(W / 1280, H / 560); if (W < 560) v = Math.max(v, W / 700);
      var q = c.createRadialGradient(bx, by, bw * .3, bx, by, Math.max(W, H) * .75); q.addColorStop(0, "rgba(255,196,110,.3)"); q.addColorStop(.5, "rgba(40,12,16,.12)"); q.addColorStop(1, "rgba(14,10,26,.72)"); c.fillStyle = q; c.fillRect(0, 0, W, H);
      /* the lens */
      var grow = io(seg(d, g.len - .75, g.len + .35)), open = out(seg(d, 1.9, 3)), lx = tall ? W * .5 : W < 560 ? W * .725 : W * .665, ly = tall ? H * .685 : H * .5, r0 = tall ? Math.min(W * .37, H * .27) : Math.min(H * .39, W * .23), rz = 1 + .13 * io(seg(d, (S[2] || 4) - .5, (S[2] || 4) + 1.4)) - .33 * io(seg(d, (S[3] || 7) - .3, (S[3] || 7) + 1)), r = r0 * open * lerp(rz, Math.hypot(W, H) / r0, grow); lx = lerp(lx, W / 2, grow); ly = lerp(ly, H / 2, grow); var sx = bx + bw * (tall ? .3 : .36), sy = by + bw * (tall ? .3 : .34);
      if (open > .01) {
        if (grow < .05) { c.strokeStyle = "rgba(248,236,212,.75)"; c.lineWidth = 2.5 * v; [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(sx, sy); tall ? c.lineTo(lx + s * r * .93, ly - r * .36) : c.lineTo(lx - r * .36, ly + s * r * .93); c.stroke(); }); c.fillStyle = C.cream; c.beginPath(); c.arc(sx, sy, 6 * v, 0, 7); c.fill(); }
        c.save(); c.beginPath(); c.arc(lx, ly, r, 0, 7); c.clip(); q = c.createRadialGradient(lx - r * .3, ly - r * .3, r * .1, lx, ly, r); q.addColorStop(0, "#f0914a"); q.addColorStop(1, "#b9482b"); c.fillStyle = q; c.fillRect(lx - r, ly - r, r * 2, r * 2); for (var i = 0; i < 26; i++) { c.globalAlpha = a * .2; c.fillStyle = i % 2 ? "#ffd08a" : "#7d2418"; c.beginPath(); c.ellipse(lx + (rnd(i) - .5) * r0 * 2.2, ly + (rnd(i + 30) - .5) * r0 * 2.2, r0 * (.08 + rnd(i + 60) * .16), r0 * (.05 + rnd(i + 90) * .1), rnd(i + 4) * 3, 0, 7); c.fill(); } c.globalAlpha = a;
        var s1 = S[2] || 4, G = d < s1 + .1 ? .3 * prog(d, s1 - .8, s1 + .1) : 0; if (d >= s1 + .1) G = lerp(.3, 1, seg(d, s1 + .1, s1 + 1.0)) + seg(d, s1 + 1.35, s1 + 2.5) + 3.4 * Math.pow(seg(d, s1 + 2.6, g.len + .2), 1.1); var ss = r0 * lerp(rz, 1.1, grow) * lerp(.27, .118, prog(G, .6, 5));
        drawColony(c, lx, ly, ss, Math.min(G, 6.9), t); c.restore(); c.strokeStyle = C.cream; c.lineWidth = 7 * v; c.beginPath(); c.arc(lx, ly, r, 0, 7); c.stroke(); c.strokeStyle = "rgba(12,24,48,.5)"; c.lineWidth = 2 * v; c.beginPath(); c.arc(lx, ly, Math.max(0, r - 5 * v), 0, 7); c.stroke();
      }
      if (a < 1 && self.pb) { var pb = self.pb; c.save(); c.globalAlpha = 1; bean(c, lerp(pb[0], bx, a), lerp(pb[1], by, a), lerp(pb[2], bw, a), 58, 1, .32); c.restore(); } else bean(c, bx, by, bw, 58, 1, .32 * (1 - fine));
      var R = Rules.now, la = prog(d, S[0] + .1, S[0] + .6) * (1 - prog(d, g.len - .7, g.len - .3)), nz = prog(d, S[1] - .1, S[1] + .5) * la, z1 = (tall ? 44 : 50) * v, lxx = tall ? W / 2 : W * .29, lyy = tall ? H * .085 : H * .17; label(c, Text.deg(R.d0) + "  –  " + Text.deg(R.d1), lxx, lyy, z1, C.cream, "center", la); label(c, Text.t("c_zone"), lxx, lyy + z1 * .98, z1 * .92, C.amber, "center", nz); c.restore();
    }

    /* 3. The zone as a place to get through, with two posts in time */
    function cross(c, W, H, t, A) {
      var o = A.cross, d = t - o.a, R = Rules.now, tall = W < H * 1.05, v = tall ? Math.min(W / 560, H / 560) : W < 560 ? W / 760 : Math.min(W / 1280, H / 560), sm = tall || W < 560, x0 = sm ? 128 * v : W * .14, x1 = sm ? W - 40 * v : W * .93, y60 = tall ? H * .25 : W < 560 ? H * .3 : H * .27, y4 = tall ? H * .82 : H * .83, end2 = sm ? .82 : .9, tot = R.h1 + R.h2, X = function (h) { return lerp(x0, x1, h / tot); }, Y = function (T) { return y60 + (R.d1 - T) / (R.d1 - R.d0) * (y4 - y60); };
      var leave = prog(d, o.len - .5, o.len + .5), g = c.createLinearGradient(0, 0, 0, H), i; [[0, "#6d2a24"], [y60 / H, "#b8421f"], [lerp(y60, y4, .45) / H, "#d9772b"], [y4 / H - .001, "#d9ab5e"], [y4 / H, "#2f7299"], [1, "#1f5276"]].forEach(function (q) { g.addColorStop(q[0], q[1]); });
      c.save(); c.globalAlpha = 1 - leave; c.fillStyle = g; c.fillRect(0, 0, W, H); if (ok(IMG.chili_d)) { c.globalCompositeOperation = "overlay"; c.globalAlpha = .3 * (1 - leave); var iw = Math.max(W, H * 1.77) * 1.05, ih = iw / 1.77; c.drawImage(IMG.chili_d, (W - iw) / 2, (H - ih) / 2, iw, ih); c.globalCompositeOperation = "source-over"; } c.globalAlpha = 1 - leave;
      c.fillStyle = "rgba(12,24,48,.5)"; c.fillRect(0, 0, W, y60); c.fillStyle = "rgba(12,24,48,.12)"; c.fillRect(0, y60, W, y4 - y60);
      var ln = out(seg(d, .35, 1.3)); [[R.d1, y60], [R.d0, y4]].forEach(function (p) { c.fillStyle = C.cream; c.fillRect(0, p[1] - 1.5 * v, W * ln, 3 * v); label(c, Text.deg(p[0]), sm ? 14 * v : x0 - 62 * v, p[1] + (p[0] === R.d1 ? -14 : 42) * v, 44 * v, C.cream, sm ? "left" : "right", ln); });
      /* where the bean is */
      var L = o.L, D = o.D, s1 = seg(d, L[1] + .1, A.m.g1 - o.a), s2 = seg(d, A.m.g1 - o.a + .35, A.m.g2 - o.a), end = .92, hb = s2 > 0 ? lerp(R.h1 * end, R.h1 + R.h2 * end2, P.ease(s2)) : R.h1 * end * P.ease(s1), TT = function (h) { var e1 = R.h1 * end, e2 = R.h1 + R.h2 * end2; function f(s) { return (1 - Math.exp(-2.1 * s)) / (1 - Math.exp(-2.1)); } return h <= e1 ? R.d1 + (R.t1 - R.d1) * f(h / e1) : R.t1 + (R.d0 - R.t1) * f((h - e1) / (e2 - e1)); };
      var post = out(seg(d, L[0] + (o.S[0][1] - o.S[0][0] || 3) - .1, L[0] + (o.S[0][1] - o.S[0][0] || 3) + .9)), miss = A.m.g2 - o.a + .55, bad = seg(d, miss, miss + 1.6), S = sims().pot, zn = prog(d, .7, 1.4); label(c, Text.t("c_zone"), lerp(X(R.h1), x1, .5), Y(sm ? 26 : 44), (sm ? 50 : 62) * v, C.cream, "center", zn * lerp(1, .0, prog(d, miss - .3, miss + .1)));
      [[R.h1, 0, C.amber, "c_hours", R.h1, L[1]], [tot, R.h1, "#c6e8f7", "c_more", R.h2, L[2]]].forEach(function (p, n) { var x = Math.min(X(p[0]), W - 6 * v), xa = X(p[1]), k = post, on = prog(d, p[5] - .2, p[5] + .3), top = y60 - (tall ? 62 : 66) * v; c.save(); c.globalAlpha *= k; c.fillStyle = p[2]; round(c, x - 5 * v, lerp(y4, top, k), 10 * v, (y4 - top) * k, 5 * v); c.fill(); c.globalAlpha = (1 - leave) * k * lerp(.45, 1, on); c.strokeStyle = p[2]; c.lineWidth = 4 * v; var yy = top + 12 * v; c.beginPath(); c.moveTo(xa + 12 * v, yy); c.lineTo(lerp(xa + 12 * v, x - 12 * v, k), yy); c.stroke(); c.restore(); var str = Text.t(p[3], { n: p[4] }), z = (tall ? 34 : 44) * v; label(c, str, (xa + x) / 2, top - 6 * v, z, p[2], "center", k * lerp(.5, 1, on)); });
      if (bad > 0) { c.fillStyle = "rgba(20,12,26," + .42 * prog(d, miss - .1, miss + .6) + ")"; c.fillRect(0, y60, W, y4 - y60); }
      /* where "the big pot" goes: over its own line, with room below the words */
      var bt = Text.t(sm ? "c_big_s" : "c_big"), bs = (tall ? 38 : sm ? 40 : 48) * v, bw = bt.length * bs * .285, bh = Math.min(R.h1 + R.h2 * .72, tot - (bw + 34 * v) / (X(1) - X(0))), bx = X(bh), bl = Math.max(.2, bh - bw / (X(1) - X(0))), by = Y(val(S.m, S.i60 + bl * 6)) - (sm ? 22 : 30) * v, hx = X(R.h1) + 34 * v, hw = Text.t("c_hot").length * (tall ? 30 : 42) * v * .57, hy = Y(R.t1) - 46 * v;
      /* bacteria: few on the fast path, many on the slow one */
      for (i = 0; i < 150; i++) { var h = .1 + rnd(i + 11) * tot * .97, slow = i > 16, Tm = val(S.m, S.i60 + h * 6), Tg = slow ? lerp(Tm - 7, Tm + 7, rnd(i + 71)) : TT(h) + 8 + rnd(i + 31) * 8, born = slow ? seg(bad * tot * 1.04, h, h + .7) : seg(hb, h, h + .4) * .85; if (slow && rnd(i + 5) > .1 + .42 * h / tot || born <= 0 || Tg > 57 || Tg < 8) continue; if (slow && Math.abs(X(h) - bx) < bw + 20 * v && Y(Tg) > by - bs - 12 * v && Y(Tg) < by + 24 * v) continue; if (sm && X(h) > hx - 6 * v && X(h) < hx + hw + 18 * v && Y(Tg) > hy - 52 * v && Y(Tg) < hy + 24 * v) continue; germ(c, X(h) + (rnd(i + 91) - .5) * 14 * v, Y(Tg) + Math.sin(t * 1.4 + i) * 2 * v, (tall ? 8 : 10) * v * born, rnd(i) * 6.3 + Math.sin(t + i) * .1, 0, .95); }
      /* the trail */
      if (s1 > 0) { var n = Math.ceil(hb * 14) + 1, pts = []; for (i = 0; i <= n; i++) { h = hb * i / n; pts.push([X(h), Y(TT(h))]); } glowline(c, pts, C.cream, 8 * v, 1); }
      var t1k = prog(d, L[1] + .2, L[1] + .7); c.save(); c.globalAlpha *= t1k; c.strokeStyle = C.cream; c.lineWidth = 3 * v; c.setLineDash([9 * v, 9 * v]); c.beginPath(); c.moveTo(0, Y(R.t1)); c.lineTo(X(R.h1), Y(R.t1)); c.stroke(); c.restore(); label(c, Text.deg(R.t1), sm ? 14 * v : x0 - 62 * v, Y(R.t1) - 13 * v, 44 * v, C.amber, sm ? "left" : "right", t1k);
      label(c, Text.t("c_centre"), x0 + 54 * v, y60 + 62 * v, (sm ? 40 : 46) * v, C.cream, "left", prog(d, 1.6, 2.1) * (1 - Math.min(1, post * 3)));
      /* the big pot from the story */
      if (bad > 0) { pts = []; for (i = 0; i <= 40; i++) { h = tot * bad * i / 40; pts.push([X(h), Y(val(S.m, S.i60 + h * 6))]); } c.save(); c.strokeStyle = C.ink; c.lineWidth = 15 * v; c.lineCap = "round"; c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); c.strokeStyle = "#ff7d63"; c.lineWidth = 8 * v; c.stroke(); c.restore(); label(c, bt, bx, by, bs, "#ffd9cf", "center", prog(d, miss + .5, miss + 1));
        label(c, Text.t("c_safe"), X(R.h1 + R.h2 * (sm ? .36 : .3)), y4 + (sm ? 40 : 44) * v, (tall ? 34 : 42) * v, "#d5f0c4", "center", prog(d, miss + .2, miss + .7));
        [[R.h1, R.t1, 1, miss + .75], [tot, R.d0, -1, miss + 1.65]].forEach(function (q) { var k = out(seg(d, q[3], q[3] + .7)), X0 = Math.min(X(q[0]), W - 26 * v) + q[2] * 26 * v, y0 = Y(val(S.m, S.i60 + q[0] * 6)) + 24 * v, y1 = Y(q[1]) - 30 * v; if (k <= 0 || (sm && q[2] < 0)) return; c.save(); c.globalAlpha *= k; c.strokeStyle = "#ff9b84"; c.lineWidth = 5 * v; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(X0 - q[2] * 9 * v, y0); c.lineTo(X0, y0); c.lineTo(X0, lerp(y0, y1, k)); c.lineTo(X0 - q[2] * 9 * v, lerp(y0, y1, k)); c.stroke(); c.restore(); label(c, Text.t("c_hot"), X0 + q[2] * 15 * v, sm ? hy : (y0 + y1) / 2 + (q[2] > 0 ? 0 : -14 * v) + 12 * v, (tall ? 30 : 42) * v, "#ffd9cf", q[2] > 0 ? "left" : "right", prog(k, .3, .9)); }); tick(c, X(R.h1), Y(val(S.m, S.i60 + R.h1 * 6)), 21 * v, false, seg(d, miss + .6, miss + .95)); tick(c, Math.min(X(tot), W - 26 * v), Y(val(S.m, S.i60 + tot * 6)), 21 * v, false, seg(d, miss + 1.5, miss + 1.85)); }
      tick(c, X(R.h1), Y(R.t1), 23 * v, true, seg(d, A.m.g1 - o.a, A.m.g1 - o.a + .4)); tick(c, Math.min(X(tot), W - 28 * v), Y(R.d0), 23 * v, true, seg(d, A.m.g2 - o.a, A.m.g2 - o.a + .4)); c.restore();
      var k = out(seg(d, .1, 1.5)), bx = lerp(tall ? W * .5 : W * .29, X(hb), k), by = lerp(tall ? H * .27 : H * .54, Y(TT(hb)), k), bw = lerp((tall ? .52 : .31) * W, (sm ? 74 : 92) * v, k); return [bx, by, bw, TT(hb), 1 - leave];
    }

    var room = null;
    /* 4 to 6. The same amount of food in two shapes, then cold air, then the thermometer */
    function shape(c, W, H, t, A, from) {
      var S = A.spread, d = t - S.a, D = sims().deep, N = sims().thin, R = Rules.now, tall = W < 560 || W < H * 1.05, v = tall ? W / 560 : Math.min(W / 1280, H / 560), a = prog(t, S.a - .5, S.a + .5), da = t - A.air.a, dp = t - A.probe.a, s1 = S.S[0][1] || 5;
      c.save(); c.globalAlpha = a; var g = c.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, Math.max(W, H) * .7); g.addColorStop(0, "rgba(28,58,112,.5)"); g.addColorStop(.6, "rgba(16,32,66,.7)"); g.addColorStop(1, "rgba(9,18,38,.92)"); if (!room && ok(IMG.cooler)) { room = document.createElement("canvas"); room.width = 480; room.height = 270; var rx2 = room.getContext("2d"); rx2.filter = "blur(2.4px)"; rx2.drawImage(IMG.cooler, -12, -7, 504, 284); } c.fillStyle = "#14264a"; c.fillRect(0, 0, W, H); if (room) { var rw = Math.max(W, H * 1.78) * lerp(1.16, 1.04, seg(t, S.a, A.back.a)), rh = rw / 1.78; c.drawImage(room, (W - rw) / 2, (H - rh) / 2, rw, rh); } c.fillStyle = g; c.fillRect(0, 0, W, H);
      var grow = out(seg(d, -.1, 1.2)), sp = io(seg(d, s1 - .55, s1 + .75)), jo = io(seg(da, -.35, .95)), z2 = lerp(1, tall ? .62 : .72, sp * (1 - jo)), bs = (tall ? 212 : 330) * v, sw = (tall ? 470 : 960) * v, w = lerp(bs, sw, sp) * z2, h = bs * bs * z2 * z2 / w, cyA = H * (tall ? .53 : .55), cy = cyA, r = 9 * v;
      var cd = tall ? W * .165 : W / 2 - 425 * v, cx = lerp(W / 2, tall ? W * .665 : W / 2 + 185 * v, sp * (1 - jo)); w *= grow; h *= grow; var x = cx - w / 2, y = cy - h / 2, bot = cyA + bs * z2 / 2;
      if (sp > 0) { cy = lerp(cyA, bot - h / 2, sp * (1 - jo)); y = cy - h / 2; }
      var t0 = s1 + .85, run2 = 1.0 * prog(d, t0, S.len - .15) + .95 * prog(da, 1.1, A.air.len - .1), h1 = A.m.p1 - A.probe.a, h2 = A.m.p2 - A.probe.a; if (dp > 0) run2 = lerp(1.95, 5.9, prog(dp, h1 + 1.15, h2 - .1));
      var heat = lerp(1, .42, prog(run2, .95, 1.9)), shut = P.ease(seg(dp, .15, 1.45)), hz = (1 - prog(da, .9, 2.2)) * prog(d, t0 - .1, t0 + 1.2), hot = val(N.m, run2 * 12), slow = clamp(run2, 0, 1), dl = (1 - io(seg(da, -.5, .45))) * prog(d, s1 - .55, s1 - .35), dx = lerp(W / 2, cd, sp) - (1 - dl) * prog(da, -.5, .45) * 120 * v, dw = bs * z2;
      if (hz > .01 && heat > .5) { var push = Math.pow(seg(da, .7, 2.2), 2), dpr = cv.width / W; for (var i = 0; i < 3; i++) { c.save(); c.shadowColor = "rgba(255,158,66," + [.75, .6, .4][i] * hz + ")"; c.shadowBlur = [34, 80, 150][i] * v * z2 * dpr; c.shadowOffsetX = (5000 + push * (160 + i * 130) * v) * dpr; c.shadowOffsetY = (-8 - i * 7 + Math.sin(t * .9 + i * 2) * 4) * v * dpr; c.fillStyle = "#000"; round(c, x - 5000 + push * w * .12, y - i * 5 * v, w, h + i * 6 * v, r * 1.6); c.fill(); c.restore(); } }
      if (dl > .01) { c.save(); c.globalAlpha *= dl; tub(c, dx - dw / 2, cyA - dw / 2, dw, dw, v, z2, function () { food(c, D, slow * 12, dx - dw / 2, cyA - dw / 2, dw, dw, 1, 1.3); }); sparks(c, dx - dw / 2, cyA - dw / 2, dw, dw, t, prog(d, t0 - .2, t0 + .5) * .9, v, .3, true); bean(c, dx, cyA, 118 * v * z2, 60, 1, .35); c.restore(); }
      tub(c, x, y, w, h, v, z2, function () { if (sp < 1) food(c, D, 0, x, y, w, h, heat, 1.3); if (sp > 0) { c.save(); c.globalAlpha *= sp; food(c, N, run2 * 12, x, y, w, h, heat, 1.3); c.restore(); } }, shut);
      var sa = prog(d, .8, 1.5) * (1 - prog(da, 1.6, 2.6)) * lerp(1, .5, slow) * (1 - Math.sin(Math.PI * sp) * .7); if (sa > .01) sparks(c, x, y, w, h, t, sa, v, .3, true);
      /* the way out: from the bean to the nearest side */
      [[cx, y, prog(d, 1.3, 1.9) * (1 - prog(da, -.3, .2)), cy], [dx, cyA - dw / 2, dl * prog(d, s1 - .5, s1), cyA]].forEach(function (q) { if (q[2] <= 0) return; var top = q[1] - 26 * v * z2, from = q[3] - 40 * v * z2, ln = from - top; if (ln < 14 * v) { from = q[3] - 20 * v * z2; ln = from - top; } c.save(); c.globalAlpha *= q[2]; c.lineCap = "round"; c.lineJoin = "round"; [["rgba(60,16,14,.7)", 11], ["#fff4d6", 5.5]].forEach(function (p) { c.strokeStyle = p[0]; c.lineWidth = p[1] * v; c.setLineDash([1, 14 * v]); c.lineDashOffset = -((t * 34 * v) % (14 * v)) * -1; c.beginPath(); c.moveTo(q[0], from); c.lineTo(q[0], top + 10 * v); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(q[0] - 12 * v, top + 12 * v); c.lineTo(q[0], top); c.lineTo(q[0] + 12 * v, top + 12 * v); c.stroke(); }); c.restore(); });
      if (da > .2 && dp < 1.2) airflow(c, W, H, x - 12 * v, y - 6 * v, w + 24 * v, h + 16 * v, da, v, 1 - prog(dp, .2, 1.1));
      /* one clock for both, and what each middle reads */
      var ca = prog(d, t0 - .35, t0 + .1) * (1 - prog(dp, .1, .6)); if (ca > 0) { var yy = tall ? H * .1 : H * .13, m = Math.round(run2 * 12) * 5, hh = Math.floor(m / 60), s = (hh ? hh + " h" + (m % 60 ? " " : "") : "") + (m % 60 || !hh ? m % 60 + " min" : ""), kx = W / 2 - 34 * v; c.save(); c.globalAlpha *= ca; c.strokeStyle = C.cream; c.lineWidth = 4 * v; c.beginPath(); c.arc(kx - 66 * v, yy, 22 * v, 0, 7); c.stroke(); c.lineCap = "round"; c.beginPath(); c.moveTo(kx - 66 * v, yy); c.lineTo(kx - 66 * v + 15 * v * Math.sin(run2 * 6.283), yy - 15 * v * Math.cos(run2 * 6.283)); c.stroke(); c.restore(); label(c, s, kx - 30 * v, yy + 18 * v, 54 * v, C.cream, "left", ca); }
      label(c, Text.t("c_same"), W / 2, (tall ? H * .1 : H * .13) + 68 * v, (tall ? 32 : 36) * v, "#c6e8f7", "center", prog(d, s1 + .3, s1 + .8) * dl);
      [[dx, bot, val(D.m, slow * 12), ca * dl], [cx, lerp(bot, y + h, jo), hot, ca]].forEach(function (q) { if (q[3] <= 0) return; var tw = 112 * v, th = 54 * v, ty = q[1] + (tall ? 28 : 40) * v; c.save(); c.globalAlpha *= q[3]; round(c, q[0] - tw / 2, ty, tw, th, 11 * v); c.fillStyle = C.ink; c.fill(); c.strokeStyle = q[2] <= R.d1 ? C.amber : "#fff"; c.lineWidth = 3 * v; c.stroke(); txt(c, Text.deg(q[2]), q[0], ty + 41 * v, 42 * v, q[2] <= R.d1 ? C.amber : C.cream, "center"); c.restore(); });
      /* the thermometer goes to the middle, twice */
      if (dp > .2) {
        var u1 = seg(dp, h1 - .95, h1), l1 = seg(dp, h1 + 1.0, h1 + 1.5), u2 = seg(dp, h2 - .6, h2), dn = Math.max(P.ease(u1) * (1 - P.ease(l1)), P.ease(u2)), rr = (tall ? 70 : 84) * v, o1 = out(seg(dp, h1 - .05, h1 + .6)) * (1 - prog(dp, h1 + 1.0, h1 + 1.4)), o2 = out(seg(dp, h2 - .05, h2 + .5)), op = Math.max(o1, o2);
        if (op > .01) { c.save(); c.beginPath(); c.arc(cx, cy, rr * op, 0, 7); c.clip(); c.fillStyle = "#14264a"; c.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); c.beginPath(); c.rect(x, y, w, h); c.clip(); food(c, N, run2 * 12, x, y, w, h, .5, 1.3); bean(c, cx, cy, 92 * v, hot, 1, .4); c.restore(); c.strokeStyle = "#fff"; c.lineWidth = 5 * v; c.beginPath(); c.arc(cx, cy, rr * op, 0, 7); c.stroke(); }
        if (dn > .001) { var L = (tall ? 98 : 138) * v, ang = .345, ty = lerp(-L * 1.5 - 260 * v, cy, dn), tx = cx + (cy - ty) * Math.tan(ang), hx = tx + Math.sin(ang) * L, hy = ty - Math.cos(ang) * L, z = (tall ? 1.08 : 1.42) * v, rd = u2 > .98 ? h2 : h1, read = dp > rd + .3 ? Math.round(val(N.m, run2 * 12)) : null; if (u2 <= 0 && l1 > 0) read = Math.round(val(N.m, 1.95 * 12)); thermo(c, tx, ty, hx, hy, ang, z, v, read === null ? null : Text.deg(read).replace(/\s?C$/, "")); }
        /* the two time limits again, under the food */
        var lx = tall ? W * .1 : cx - 330 * v, rx = tall ? W * .9 : cx + 330 * v, ly = tall ? H * .82 : H * .86, tot = R.h1 + R.h2, la = prog(dp, h1 - 1.1, h1 - .5), now = dp < h1 + 1.1 ? R.h1 * lerp(.0, .97, prog(dp, h1 - .9, h1 + .1)) : lerp(R.h1 * .97, tot * .985, prog(dp, h1 + 1.15, h2 - .1)); c.save(); c.globalAlpha *= la; c.lineCap = "round"; c.strokeStyle = "rgba(248,236,212,.25)"; c.lineWidth = 12 * v; c.beginPath(); c.moveTo(lx, ly); c.lineTo(rx, ly); c.stroke(); var gx = lerp(lx, rx, R.h1 / tot), nx = lerp(lx, rx, now / tot); c.strokeStyle = C.amber; c.beginPath(); c.moveTo(lx, ly); c.lineTo(Math.min(nx, gx), ly); c.stroke(); if (nx > gx) { c.strokeStyle = C.ice; c.beginPath(); c.moveTo(gx, ly); c.lineTo(nx, ly); c.stroke(); } [gx, rx].forEach(function (p, i) { c.fillStyle = i ? C.ice : C.amber; round(c, p - 4 * v, ly - 24 * v, 8 * v, 48 * v, 4 * v); c.fill(); }); c.restore();
        label(c, Text.t("c_hours", { n: R.h1 }), (lx + gx) / 2, ly - 22 * v, 34 * v, C.amber, "center", la); label(c, Text.t("c_more", { n: R.h2 }), (gx + rx) / 2, ly - 22 * v, 34 * v, "#c6e8f7", "center", la); tick(c, gx, ly, 21 * v, true, seg(dp, h1 + .5, h1 + .9)); tick(c, rx, ly, 21 * v, true, seg(dp, h2 + .5, h2 + .9));
      }
      c.restore(); var mv = io(seg(d, -.55, .8)); return [lerp(from[0], cx, mv), lerp(from[1], cy, mv), lerp(from[2], lerp(118, tall ? 84 : 100, sp) * v * lerp(1, z2, .7), mv), hot, 1 - prog(dp, .95, 1.3), cx, cy];
    }
    function thermo(c, tx, ty, hx, hy, ang, z, v, read) { c.save(); c.lineCap = "round"; c.strokeStyle = "#0b1630"; c.lineWidth = 11 * v; c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy); c.stroke(); c.strokeStyle = "#f3f5f8"; c.lineWidth = 6 * v; c.stroke(); c.translate(hx, hy); c.rotate(ang); c.save(); c.shadowColor = "rgba(4,9,22,.6)"; c.shadowBlur = 22 * v; c.shadowOffsetY = 10 * v; var gb = c.createLinearGradient(-36 * z, 0, 36 * z, 0); gb.addColorStop(0, "#c98613"); gb.addColorStop(.18, "#ffd474"); gb.addColorStop(.6, "#f4b43a"); gb.addColorStop(1, "#b8760c"); c.fillStyle = gb; round(c, -36 * z, -112 * z, 72 * z, 112 * z, 18 * z); c.fill(); c.restore(); c.fillStyle = "#8d98a8"; round(c, -9 * z, -3 * z, 18 * z, 13 * z, 4 * z); c.fill(); c.fillStyle = "#0f1f3f"; round(c, -30 * z, -105 * z, 60 * z, 62 * z, 11 * z); c.fill(); var gl = c.createLinearGradient(0, -98 * z, 0, -52 * z); gl.addColorStop(0, "#eef6dc"); gl.addColorStop(1, "#c6dba8"); c.fillStyle = gl; round(c, -25 * z, -99 * z, 50 * z, 49 * z, 6 * z); c.fill(); if (read !== null) txt(c, read, 2 * z, -61 * z, 41 * z, "#13240c", "center"); else txt(c, "- -", 0, -63 * z, 36 * z, "#6f8d62", "center"); c.fillStyle = "#0f1f3f"; c.beginPath(); c.arc(0, -23 * z, 11 * z, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.arc(-3 * z, -26 * z, 4 * z, 0, 7); c.fill(); c.restore(); }
    function tub(c, x, y, w, h, v, z, fill, shut) {
      var e = 9 * v, up = 16 * v * z, lip = 17 * v, r = Math.min(16 * v, h * .3), g = c.createLinearGradient(x - e, 0, x + w + e, 0); [[0, "#7f93a9"], [.04, "#eef4f9"], [.12, "#8ea1b6"], [.45, "#c3d0dc"], [.62, "#eef4f9"], [.8, "#93a6ba"], [.97, "#dfe8f0"], [1, "#6b7f96"]].forEach(function (q) { g.addColorStop(q[0], q[1]); });
      c.save(); c.shadowColor = "rgba(4,9,22,.65)"; c.shadowBlur = 34 * v; c.shadowOffsetY = 16 * v; c.fillStyle = g; c.beginPath(); c.moveTo(x - e, y - up); c.lineTo(x - e, y + h + e - r); c.quadraticCurveTo(x - e, y + h + e, x - e + r, y + h + e); c.lineTo(x + w + e - r, y + h + e); c.quadraticCurveTo(x + w + e, y + h + e, x + w + e, y + h + e - r); c.lineTo(x + w + e, y - up); c.lineTo(x + w, y - up); c.lineTo(x + w, y); c.lineTo(x, y); c.lineTo(x, y - up); c.closePath(); c.fill(); c.restore();
      c.save(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - r * .7); c.quadraticCurveTo(x + w, y + h, x + w - r * .7, y + h); c.lineTo(x + r * .7, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r * .7); c.closePath(); c.fillStyle = "#7a2418"; c.fill(); c.clip(); fill(); g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(255,240,214,.28)"); g.addColorStop(Math.min(.5, 6 * v / h), "rgba(255,240,214,0)"); g.addColorStop(.8, "rgba(30,8,10,0)"); g.addColorStop(1, "rgba(30,8,10,.3)"); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
      if (shut > 0) {   /* the front of the pan closes: this is all you see in the kitchen */
        [-1, 1].forEach(function (q) { var pw = (w / 2 + e) * shut + (shut >= 1 ? .5 : 0), X0 = q < 0 ? x - e : x + w + e - pw; c.save(); c.beginPath(); c.rect(X0, y - up, pw, h + up + e); c.clip(); c.beginPath(); c.roundRect(x - e, y - up, w + 2 * e, h + up + e, [0, 0, r, r]); c.clip(); var f = c.createLinearGradient(0, y - up, 0, y + h + e); [[0, "#c9d5e0"], [.1, "#9fb0c2"], [.42, "#b9c6d3"], [.7, "#8597ab"], [1, "#57697f"]].forEach(function (k) { f.addColorStop(k[0], k[1]); }); c.fillStyle = f; c.fillRect(X0, y - up, pw + 1, h + up + e); f = c.createLinearGradient(x, 0, x + w, 0); [[0, .0], [.1, .34], [.2, .04], [.42, .0], [.55, .3], [.66, .05], [.9, .22], [1, 0]].forEach(function (k) { f.addColorStop(k[0], "rgba(255,255,255," + k[1] + ")"); }); c.fillStyle = f; c.fillRect(X0, y - up, pw + 1, h + up + e); c.strokeStyle = "rgba(60,78,100,.10)"; c.lineWidth = 1; for (var i = 0; i < 26; i++) { var yy = y - up + (h + up + e) * rnd(i + 7); c.beginPath(); c.moveTo(x - e, yy); c.lineTo(x + w + e, yy); c.stroke(); } if (shut < 1) { c.fillStyle = "#eef5fb"; c.fillRect(q < 0 ? X0 + pw - 3 * v : X0, y - up, 3 * v, h + up + e); } c.restore(); });
      }
      [[x - e, -1], [x + w + e, 1]].forEach(function (q) { c.fillStyle = "#e6edf4"; round(c, q[1] < 0 ? q[0] - lip : q[0] - e, y - up - 5 * v, lip + e, 9 * v, 4.5 * v); c.fill(); c.fillStyle = "rgba(70,88,110,.6)"; round(c, q[1] < 0 ? q[0] - lip : q[0] - e, y - up, lip + e, 4 * v, 2 * v); c.fill(); });
    }
    function airflow(c, W, H, x, y, w, h, d, v, a) {
      c.save(); for (var i = 0; i < 30; i++) {
        if (i > (W < 560 ? 13 : 23)) break;
        var up = i % 2 ? 1 : -1, row = i >> 1, off = (9 + row * 12 + rnd(i) * 6) * v, near = clamp(1 - off / (150 * v), 0, 1), len = (420 + rnd(i + 8) * 420) * v, hd = (d - .15 - rnd(i + 3) * .8) * (1.15 + rnd(i + 20) * .45) * Math.max(W, 700 * v) * .82 - len * .1, loop = W + len * 1.5; if (hd <= 0) continue; hd = hd % loop;
        var Yp = function (X) { var into = P.ease(clamp((X - x + 190 * v) / (250 * v), 0, 1)) * P.ease(clamp((x + w + 190 * v - X) / (250 * v), 0, 1)); return (up < 0 ? y : y + h) + up * lerp(off * 1.35 + 34 * v, off, into) + Math.sin(X * .009 / v + i * 1.3 + d * 1.1) * 5 * v; }, n = 26, wd = lerp(5, 17, near) * v, g = c.createLinearGradient(hd - len, 0, hd, 0);
        for (var j = 0; j <= 6; j++) { var X = hd - len + len * j / 6, warm = clamp((X - x - w * .1) / (w * .75), 0, 1) * Math.pow(near, .8); g.addColorStop(j / 6, "rgba(" + [lerp(196, 255, warm), lerp(232, 178, warm), lerp(250, 92, warm)].map(Math.round).join(",") + "," + (Math.sin(Math.PI * Math.pow(j / 6, 1.6)) * lerp(.5, 1, near)).toFixed(3) + ")"); }
        c.globalAlpha = a; c.fillStyle = g; c.beginPath(); for (j = 0; j <= n; j++) { X = hd - len + len * j / n; c.lineTo(X, Yp(X) - wd / 2 * Math.sin(Math.PI * Math.pow(j / n, 1.4))); } for (j = n; j >= 0; j--) { X = hd - len + len * j / n; c.lineTo(X, Yp(X) + wd / 2 * Math.sin(Math.PI * Math.pow(j / n, 1.4))); } c.fill();
      } c.restore();
    }

    /* 7. The ring opens onto Friday night, and the clock runs back */
    function back(c, W, H, t, A, cx, cy) {
      var o = A.back, d = t - o.a; if (d < -.35) return; var k = io(seg(d, -.35, .95)), R = 74 * Math.min(W / 1280, H / 560) + k * Math.hypot(W, H) * .75; c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); var e = seg(d, -.3, o.len), iw = Math.max(W, H * 16 / 9), z = lerp(1.03, 1.12, e), w = iw * z, h = w * 9 / 16, fx = .46, X = (W - iw) * fx - (w - iw) * fx - e * .012 * W, Y = (H - iw * 9 / 16) * .1 - (h - iw * 9 / 16) * .5 * .4; if (ok(IMG.night_b)) c.drawImage(IMG.night_b, X, Y, w, h);
      steam(c, X + .22 * w, Y + .47 * h, .1 * w, t); var g = 1.02 + e * .03; if (ok(IMG.night_f)) c.drawImage(IMG.night_f, X - (g - 1) * w * .5 - e * .01 * W, Y - (g - 1) * h * .5, w * g, h * g); var q = 1 - prog(d, 2.9, 3.5);
      if (q > 0) { var hh = lerp(24 * 4 + 9, 24 + 21, P.ease(seg(d, .05, 1.35))), n = ["", "c_night", "c_sat", "c_sun", "c_mon"][clamp(Math.floor(hh / 24), 1, 4)]; c.fillStyle = "rgba(12,24,48," + .62 * q + ")"; c.fillRect(0, 0, W, H); label(c, Text.t(n).split(/[, ]/)[0] + "  " + P.clock(hh), W / 2, H * .54, Math.min(W * .1, 96), C.cream, "center", q); } c.restore();
      if (k < 1) { c.strokeStyle = "#fff"; c.lineWidth = 5; c.globalAlpha = 1 - k; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); c.globalAlpha = 1; }
    }
    function steam(c, x, y, w, t) { for (var i = 0; i < 16; i++) { var k = (t * .16 + rnd(i)) % 1, X = x + (rnd(i + 20) - .5) * w + Math.sin(t * .9 + i * 2 + k * 4) * w * .16, Y = y - k * w * 1.9, r = w * (.12 + k * .3), g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, "rgba(255,246,226," + .16 * Math.sin(k * 3.14) + ")"); g.addColorStop(1, "rgba(255,246,226,0)"); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); } }

    this.render = function (t) {
      if (!self.W || !self.H) self.size(); var W = self.W, H = self.H, A = self.A, c = ctx, B, F; self.t = t = clamp(t, 0, self.len - .001); if (!W || !H) return; c.save(); c.globalAlpha = 1; c.fillStyle = C.ink; c.fillRect(0, 0, W, H);
      if (t < A.grow.a + 1.9) pot(c, W, H, t, A);
      if (t > A.grow.a + 1.1 && t < A.grow.b + .5) macro(c, W, H, t, A);
      if (t >= A.grow.b - .02 && t < A.spread.a + .6) { var k = prog(t, A.grow.b - .02, A.grow.b + .45); c.save(); if (k < 1) { c.globalAlpha = k; } var L = null; if (k < 1) { L = layer(W, H, function (x) { B = cross(x, W, H, t, A); }); c.drawImage(L, 0, 0, W, H); } else B = cross(c, W, H, t, A); c.restore(); }
      if (t > A.spread.a - .5 && t < A.back.a + 1) { F = shape(c, W, H, t, A, B || [W / 2, H / 2, 90, 4]); B = F; }
      if (B && t > A.grow.b - .02 && B[4] >= 0) { var al = F ? F[4] : 1; bean(c, B[0], B[1], B[2], B[3], al, .62 * clamp((B[3] - 8) / 40, 0, 1)); }
      if (t > A.back.a - .4) back(c, W, H, t, A, W / 2, H * (W < 560 || W < H * 1.05 ? .53 : .55));
      paper(W, H); var a = 1 - prog(t, 0, .7); if (a > 0) { c.globalAlpha = a; c.fillStyle = C.ink; c.fillRect(0, 0, W, H); } c.restore();
    };
    var lc = document.createElement("canvas"), lx = lc.getContext("2d");
    function layer(W, H, fn) { var d = cv.width / W; if (lc.width !== cv.width || lc.height !== cv.height) { lc.width = cv.width; lc.height = cv.height; } lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.clearRect(0, 0, lc.width, lc.height); lx.setTransform(d, 0, 0, d, 0, 0); fn(lx); return lc; }
    /* work the heat out and draw every scene once, small, before anyone presses play, so nothing stutters later */
    this.warm = function () {
      if (self.warmed) return; self.warmed = 1; sims(); colony(); self.line.forEach(function (l) { var f = Voice.info(Text.lang, l.id).f; if (f) Voice.el(Text.lang, f); }); self.cues.forEach(function (c) { Voice.ready(c.fx); });
      var t = self.t, i = 0, N = 9, all = self.at.length * N; (function next() { if (self.begun) return; if (i >= all) { self.render(t); return; } if (self.hold && self.hold()) { setTimeout(next, 700); return; } var o = self.at[i / N | 0]; self.render(o.a + o.len * (i % N + .5) / N); i++; setTimeout(next, 16); })();
    };
    window.Playable(self); this.build();
    /* the activities draw with the same tools, so the kitchen looks like the explainer */
    Explain.kit = { IMG: IMG, food: food, bean: bean, tub: tub, thermo: thermo, sparks: sparks, label: label, tick: tick, glowline: glowline, germ: germ, big: function (h) { var S = sims().pot; return val(S.m, S.i60 + h * 6); } };
    this.relang = function () { var o = self.at.filter(function (q) { return self.t >= q.a && self.t < q.b; })[0] || self.at[0], k = self.at.indexOf(o), p = (self.t - o.a) / o.len, was = self.playing; self.quiet(); self.build(); self.t = self.at[k].a + p * self.at[k].len; self.to = self.len; self.render(self.t); if (was) self.play(self.t); };
    /* keep each painting as a ready-made canvas: a zoom then never waits for the browser to decode it again */
    this.ready = Promise.all(Object.keys(IMG).map(function (n) { var i = IMG[n]; if (!i.decode) return null; return i.decode().then(function () { var c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext("2d").drawImage(i, 0, 0); c.complete = true; c.naturalWidth = c.width; IMG[n] = c; }).catch(function () { }); }));
  }
  window.Explain = Explain;
})();
