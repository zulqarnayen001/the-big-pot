/* The explainer's graph, for the kitchen. The danger zone is the warm band, the two posts are the two time limits,
   and the bean rides down the line of whatever the learner is cooling. */
(function () {
  "use strict";
  var P = window.Paint, C = P.C, clamp = P.clamp, lerp = P.lerp, prog = P.prog;
  /* o: start (clock hour), line(h) -> degrees, now (hours drawn so far), big (0..1 of the big pot's line), dots [[h, T, good]],
        ask (h of a missing check), hideLast (don't show the second clock time), round (corner radius) */
  function limits(c, W, H, o) {
    var K = Explain.kit, R = Rules.now, t = performance.now() / 1000, sm = W < 520, v = clamp(Math.min(W / 760, H / 270), .56, 1.25), z = Math.max(25 * v, 17), tot = R.h1 + R.h2;
    var x0 = z * 2.7, x1 = W - 30 * v, y60 = z * 2 + 12 * v, y4 = H - z * 2.05, X = function (h) { return lerp(x0, x1, h / tot); }, Y = function (T) { return y60 + (R.d1 - T) / (R.d1 - R.d0) * (y4 - y60); }, i, g, pts;
    c.save(); P.round(c, 0, 0, W, H, o.round === undefined ? 10 : o.round); c.clip();
    g = c.createLinearGradient(0, 0, 0, H); [[0, "#33222f"], [y60 / H - .001, "#5b2a2b"], [y60 / H, "#b8421f"], [lerp(y60, y4, .45) / H, "#d9772b"], [y4 / H - .001, "#d9ab5e"], [y4 / H, "#2f7299"], [1, "#1f5276"]].forEach(function (q) { g.addColorStop(clamp(q[0], 0, 1), q[1]); }); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (K.IMG.chili_d.complete) { c.globalCompositeOperation = "overlay"; c.globalAlpha = .26; var iw = Math.max(W, H * 1.77), ih = iw / 1.77; c.drawImage(K.IMG.chili_d, (W - iw) / 2, (H - ih) / 2, iw, ih); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; }
    if (o.big > 0) { c.fillStyle = "rgba(20,12,26," + .38 * Math.min(1, o.big * 4) + ")"; c.fillRect(0, y60, W, y4 - y60); }
    /* the edges of the zone, and the first limit's temperature */
    [[R.d1, 1], [R.d0, 1], [R.t1, 0]].forEach(function (q) { var y = Y(q[0]); c.strokeStyle = C.cream; c.globalAlpha = q[1] ? .9 : .7; c.lineWidth = 2.4 * v; if (!q[1]) c.setLineDash([7 * v, 7 * v]); c.beginPath(); c.moveTo(q[1] ? 0 : x0, y); c.lineTo(q[1] ? W : X(R.h1), y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; K.label(c, Text.deg(q[0]), 10 * v, y + (q[0] === R.d1 ? z * .95 : q[0] === R.d0 ? z * 1.0 : z * .34), z, q[1] ? C.cream : "#ffe3a3", "left", 1); });
    /* two posts: the two time limits */
    [[R.h1, 0, C.amber, "c_hours", R.h1], [tot, R.h1, "#c6e8f7", "c_more", R.h2]].forEach(function (p, n) {
      var x = X(p[0]), xa = X(p[1]), top = y60 - 18 * v; c.fillStyle = p[2]; P.round(c, x - 4 * v, top, 8 * v, y4 - top, 4 * v); c.fill();
      K.label(c, Text.t(p[3], { n: p[4] }), (xa + x) / 2, z * 1.12, z, p[2], "center", 1); c.strokeStyle = p[2]; c.lineWidth = 3 * v; c.beginPath(); c.moveTo(xa + 10 * v, z * 1.5); c.lineTo(x - 2 * v, z * 1.5); c.moveTo(x, z * 1.5 - 6 * v); c.lineTo(x, top + 4 * v); c.stroke();
      K.label(c, n && o.hideLast ? "?" : P.clock((o.start + p[0]) % 24), n ? W - 8 * v : x, H - .42 * z, z * (n && o.hideLast ? 1.25 : .92), C.cream, n ? "right" : "center", 1);
    }); K.label(c, P.clock(o.start), x0 - z * .2, H - .42 * z, z * .92, C.cream, "left", 1);
    /* the big pot from the story */
    if (o.big > 0) { pts = []; for (i = 0; i <= 40; i++) pts.push([X(tot * o.big * i / 40), Y(K.big(tot * o.big * i / 40))]); c.lineCap = c.lineJoin = "round"; [[C.ink, 11], ["#ff7d63", 6]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1] * v; c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); });
      K.label(c, Text.t(W < 520 ? "c_big" : "c_big2"), X(R.h1 + R.h2 * .5), Y(K.big(R.h1 + R.h2 * .3)) - Math.max(12 * v, z * .42), z * 1.05, "#ffd9cf", "center", prog(o.big, .5, .75)); [R.h1, tot].forEach(function (h) { K.tick(c, X(h) - (h === tot ? 4 * v : 0), Y(K.big(h)), 13 * v, false, clamp((o.big * tot - h + .01) * 1.6, 0, 1)); }); }
    /* time is passing, and nobody has taken a reading yet */
    if (o.wait) { var wx = X(o.now), wy = lerp(y60, y4, .5); g = c.createLinearGradient(wx - 90 * v, 0, wx, 0); g.addColorStop(0, "rgba(255,240,210,0)"); g.addColorStop(1, "rgba(255,240,210,.4)"); c.fillStyle = g; c.fillRect(Math.max(x0, wx - 90 * v), y60, Math.min(90 * v, wx - x0), y4 - y60); c.fillStyle = C.cream; c.fillRect(wx - 2 * v, y60, 4 * v, y4 - y60); c.beginPath(); c.arc(wx, wy, z * .72, 0, 7); c.fill(); P.txt(c, "?", wx, wy + z * .42, z * 1.2, C.ink, "center"); }
    /* the learner's food */
    if (o.line) { var n = Math.max(2, Math.ceil(o.now * 14)), seg = []; pts = []; for (i = 0; i <= n; i++) { var h = o.now * i / n; pts.push([X(h), Y(Math.max(R.d0, o.line(h)))]); } if (o.ask) { c.save(); c.setLineDash([3 * v, 13 * v]); c.lineCap = "round"; c.strokeStyle = C.cream; c.lineWidth = 6 * v; c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); c.restore(); } else K.glowline(c, pts, C.cream, 6 * v, 1);
      if (!o.nobean) { var e = pts[pts.length - 1]; K.bean(c, e[0], e[1], (sm ? 62 : 58) * v, clamp(o.line(o.now), 4, 60), 1, .7); }
      (o.dots || []).forEach(function (q) { if (o.now >= q[0] - .2) { var a = clamp((o.now - q[0] + .2) * 5, 0, 1), up = q[0] === tot ? 34 * v : 0; c.fillStyle = C.cream; c.beginPath(); c.arc(X(q[0]), Y(q[1]), 6 * v, 0, 7); c.fill(); if (q[2] !== undefined) K.tick(c, X(q[0]) - (up ? 2 * v : 0), Y(q[1]) - up, 15 * v, q[2], a); if (q[3]) K.label(c, Text.deg(q[1]), X(q[0]) + (up ? -26 : 24) * v, Y(q[1]) - up + (up ? z * .36 : -14 * v), z * 1.1, q[2] === false ? "#ffd9cf" : "#fff", q[0] > R.h1 ? "right" : "left", a); } });
      if (o.ask && o.now >= o.ask) { var k = clamp((o.now - o.ask) * 2, 0, 1), qx = X(o.ask), qy = Y(lerp(R.d1, R.d0, .5)); c.save(); c.globalAlpha = k; c.fillStyle = "#ff7d63"; c.beginPath(); c.arc(qx, qy, 22 * v, 0, 7); c.fill(); c.restore(); P.txt(c, "?", qx, qy + 12 * v, 36 * v, C.ink, "center"); }
    }
    c.restore();
  }
  window.Limits = limits;
})();
