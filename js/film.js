/* The film. Every frame is a function of one number, the time, so it can pause, jump, change language and be saved as a video.
   No words or figures are painted into the pictures. Labels are drawn here, from text.js and rules.js. */
(function () {
  "use strict";
  var C = { ink: "#0c1830", navy: "#14264a", cream: "#f8ecd4", amber: "#f4b43a", orange: "#e8792b", brick: "#b8432f", ice: "#a9d8ee", green: "#7cc48a" };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, prog = function (t, a, b) { return ease((t - a) / (b - a)); };
  function rnd(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  /* b: back picture, f: front layer. fx, fy: the point that must stay in view on narrow screens.
     from/to: [scale, x%, y%] for the back; the front layer moves a little more, which gives the depth. */
  var SHOTS = [
    { id: "club", fy: 0.55, b: "club", lines: ["f01"], lead: 1.4, tail: .7, fx: .56, from: [1.02, 0, 0], to: [1.14, -1.6, -2.2] },
    { id: "night", fy: 0.1, b: "night_b", f: "night_f", lines: ["f02"], lead: .5, tail: .6, fx: .42, from: [1.05, 1.2, 0], to: [1.09, -.8, 0], steam: [.17, .47, .10] },
    { id: "leave", fy: 0.06, b: "leave_b", f: "leave_f", lines: ["f03", "f04", "f05"], lead: .3, tail: .7, gap: .45, fx: .5, from: [1.05, .8, 0], to: [1.12, -1.6, .4], steam: [.18, .5, .09] },
    { id: "pot", fy: 0.7, b: "pot", lines: ["f06"], lead: .8, tail: .5, fx: .5, from: [1.03, 0, 0], to: [1.2, 0, -2.4], label: "c_night" },
    { id: "cut", b: "pot", fy: .7, lines: ["f07", "f08"], lead: .8, tail: 1.0, gap: .7, fx: .5, from: [1.2, 0, -2.4], to: [1.2, 0, -2.4], draw: cut },
    { id: "dawn", fy: 0.1, b: "dawn_b", f: "dawn_f", lines: ["f09"], lead: .7, tail: .6, fx: .52, from: [1.05, -.8, 0], to: [1.11, 1, 0], label: "c_sat", steam: [.57, .61, .08] },
    { id: "supper", fy: 0.55, b: "supper_b", f: "supper_f", lines: ["f10"], lead: .7, tail: .9, fx: .46, from: [1.04, 0, 0], to: [1.13, .4, -1.8], label: "c_supper" },
    { id: "phone", fy: 0.2, b: "phone_b", f: "phone_f", lines: ["f11", "f12"], lead: 1.1, tail: .6, gap: .5, fx: .74, from: [1.04, 1, 0], to: [1.12, -1.8, .5], label: "c_sun", draw: ring },
    { id: "ellie", fy: 0.12, b: "ellie", lines: ["f13"], lead: .5, tail: .9, fx: .42, from: [1.04, 0, 0], to: [1.14, 1.4, .8] },
    { id: "inspect", fy: 0.15, b: "inspect", lines: ["f14", "f15", "f16"], lead: .7, tail: 1.3, gap: .65, fx: .6, from: [1.04, -1, 0], to: [1.13, -2.2, -.4], label: "c_mon" },
    { id: "rule", b: "kitchen", dim: .86, lines: ["f17", "f18", "f19", "f20"], lead: .6, tail: 1.0, gap: .55, fx: .5, from: [1.12, 0, 0], to: [1.14, 0, 0], draw: rule },
    { id: "back", fy: 0.1, b: "night_b", f: "night_f", lines: ["f21"], lead: 2.0, tail: 1.2, fx: .46, from: [1.03, 0, 0], to: [1.13, -1.6, .3], steam: [.17, .47, .10], draw: rewind }
  ];
  var FADE = .7, H_POT = null;

  function potFrames() {                         // the pot from 9 pm to 7 am, one frame every ten minutes
    if (H_POT) return H_POT; var s = Heat.make(Heat.pot(20, 88)), a = [Float32Array.from(s.T)];
    for (var i = 0; i < 60; i++) { s.step(600); a.push(Float32Array.from(s.T)); }
    H_POT = { nx: s.nx, ny: s.ny, a: a }; return H_POT;
  }
  function heatColour(T) {                       // cold blue, danger amber and orange, hot cream-red. Shared with the activities.
    var S = [[2, 96, 170, 214], [12, 128, 178, 190], [22, 206, 178, 112], [36, 236, 152, 60], [52, 224, 104, 46], [66, 196, 62, 46], [90, 150, 34, 40]], i = 1;
    while (i < S.length - 1 && T > S[i][0]) i++; var a = S[i - 1], b = S[i], t = clamp((T - a[0]) / (b[0] - a[0]), 0, 1);
    return [lerp(a[1], b[1], t) | 0, lerp(a[2], b[2], t) | 0, lerp(a[3], b[3], t) | 0];
  }
  var tmp = document.createElement("canvas"), tctx = tmp.getContext("2d");
  function heatImage(ctx, T, nx, ny, x, y, w, h, T2, k) {
    tmp.width = nx; tmp.height = ny; var im = tctx.createImageData(nx, ny), d = im.data;
    for (var i = 0; i < nx * ny; i++) { var c = heatColour(T2 ? lerp(T[i], T2[i], k) : T[i]); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
    tctx.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(tmp, .5, .5, nx - 1, ny - 1, x, y, w, h);
  }
  function txt(c, s, x, y, size, col, al, wt) { c.font = (wt || 600) + " " + size + "px " + (wt === 0 ? "'Source Sans 3'" : "'Barlow Condensed'") + ", sans-serif"; c.fillStyle = col; c.textAlign = al || "left"; c.fillText(s, x, y); }
  function round(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function clock(h) { h = ((h % 24) + 24) % 24; var m = Math.floor(h % 1 * 6) * 10, H = Math.floor(h), mm = (m < 10 ? "0" : "") + m; return Text.lang === "fr" ? H + "\u00a0h" + (m ? "\u00a0" + mm : "") : (H % 12 || 12) + ":" + mm + (H < 12 ? " am" : " pm"); }

  /* A look inside the pot overnight: a window opens in the painted pot from the shot before. */
  function cut(c, W, H, t, L, S, D, at) {
    var P = potFrames(), k = clamp(prog(t, .6, L - 1.2) * 60, 0, 59.99), i = Math.floor(k), f = k - i, a = P.a[i], b = P.a[Math.min(60, i + 1)], open = prog(t, .1, 1.1), A = at(.367, .455), B = at(.637, .865), px = A[0], py = A[1], pw = B[0] - A[0], ph = Math.min(B[1], H - 26) - A[1], u = pw / 380, tall = W < 560;
    c.fillStyle = "rgba(8,16,36," + .5 * open + ")"; c.beginPath(); c.rect(0, 0, W, H); c.fill();
    c.save(); c.globalAlpha = open; c.save(); round(c, px, py, pw, ph, 20 * u); c.clip(); heatImage(c, a, P.nx, P.ny, px, py, pw, ph, b, f);
    for (var g = 0; g < 130; g++) { c.globalAlpha = open * .3; c.fillStyle = g % 3 ? "#5b1512" : "#f2b35c"; c.beginPath(); c.ellipse(px + rnd(g) * pw, py + rnd(g + 90) * ph, (5 + rnd(g + 40) * 8) * u, (4 + rnd(g + 41) * 4) * u, rnd(g + 7) * 3, 0, 7); c.fill(); }
    var show = prog(t, S[0] + .4, S[0] + 1.4);      // germs appear where the food has dropped into the danger zone, and they keep doubling
    for (var n = 0; n < 340 && show; n++) {
      var gx = rnd(n + 300), gy = rnd(n + 700), ix = clamp(Math.floor(gx * P.nx), 0, P.nx - 1), iy = clamp(Math.floor(gy * P.ny), 0, P.ny - 1), T = lerp(a[iy * P.nx + ix], b[iy * P.nx + ix], f); if (T > Rules.now.d1) continue;
      var born = Math.pow(n / 340, .55) * 60, age = k - born; if (age < 0) continue; var r = (3.4 + rnd(n) * 3.4) * u * clamp(age / 3, 0, 1) * (1 + .12 * Math.sin(t * 4 + n)), X = px + gx * pw + Math.sin(t * .8 + n) * 3 * u, Y = py + gy * ph + Math.cos(t * .7 + n * 2) * 3 * u;
      c.globalAlpha = show; c.fillStyle = "#12331f"; c.beginPath(); c.arc(X, Y, r + 1.6 * u, 0, 7); c.arc(X + r * 1.2, Y - r * .3, r * .72 + 1.6 * u, 0, 7); c.fill(); c.fillStyle = "#c3ef9f"; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.beginPath(); c.arc(X + r * 1.2, Y - r * .3, r * .72, 0, 7); c.fill();
    }
    c.restore(); c.globalAlpha = open; c.strokeStyle = "rgba(230,238,250,.85)"; c.lineWidth = 5 * u; round(c, px, py, pw, ph, 20 * u); c.stroke();
    var v = tall ? W / 620 : Math.min(W / 1280, H / 560), th = Math.min(H * .74, 440 * v), ty = (H - th) / 2 + 6 * v, tx = tall ? W - 104 * v : Math.max(px + pw + 180 * v, W * .75), y = function (T) { return ty + th * (1 - T / 100); }, R = Rules.now, z = prog(t, S[0] - .1, S[0] + .8), bw = tall ? 112 * v : 122 * v, bx = tx - bw - (tall ? 18 : 28) * v, w2 = tall ? 0 : Math.min(230 * v, W - tx - 14 * v);
    c.fillStyle = "rgba(248,236,212,.3)"; round(c, tx - 11 * v, ty, 22 * v, th, 11 * v); c.fill();
    c.globalAlpha = open * z; c.fillStyle = "rgba(232,121,43,.3)"; if (w2) c.fillRect(tx, y(R.d1), w2, y(R.d0) - y(R.d1)); c.fillStyle = C.orange; c.fillRect(tx - 11 * v, y(R.d1), 22 * v, y(R.d0) - y(R.d1));
    txt(c, Text.deg(R.d1), tx + 20 * v, y(R.d1) - (tall ? 2 : 12) * v, 36 * v, C.cream); txt(c, Text.deg(R.d0), tx + 20 * v, y(R.d0) + (tall ? 14 : 38) * v, 36 * v, C.cream);
    if (!tall) txt(c, Text.t("c_zone"), tx + 24 * v, (y(R.d1) + y(R.d0)) / 2 + 12 * v, Text.lang === "fr" ? 31 * v : 38 * v, C.amber);
    c.globalAlpha = open; var mid = 0; for (var q = 0; q < a.length; q++) mid = Math.max(mid, lerp(a[q], b[q], f)); var ym = y(mid), mx = px + pw * .5, my = py + ph * .5;
    c.strokeStyle = "#fff"; c.lineWidth = 3 * v; c.beginPath(); c.moveTo(mx, my); c.lineTo(bx - 10 * v, ym); c.lineTo(tx - 12 * v, ym); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(mx, my, 9 * v, 0, 7); c.fill();
    round(c, bx, ym - 31 * v, bw, 62 * v, 11 * v); c.fillStyle = C.ink; c.fill(); c.strokeStyle = mid < R.d1 ? C.amber : "#fff"; c.stroke(); txt(c, Text.deg(mid), bx + bw / 2, ym + 16 * v, tall ? 38 * v : 46 * v, mid < R.d1 ? C.amber : C.cream, "center"); c.save(); c.shadowColor = "#0c1830"; c.shadowBlur = 8; for (var sh = 0; sh < 3; sh++) txt(c, Text.t("c_mid"), bx + bw / 2, ym - 42 * v, 30 * v, C.cream, "center"); c.restore();
    var e0 = Math.floor(P.ny / 2) * P.nx, edge = lerp(a[e0], b[e0], f), ey = py + ph * (tall ? .5 : .66), ew = tall ? 118 * v : 130 * v, ex = tall ? 12 * v : px - 215 * v, ec = edge < R.d1 ? C.amber : C.cream; c.strokeStyle = "#fff"; c.lineWidth = 3 * v; c.beginPath(); c.moveTo(px + pw * .03, ey); c.lineTo(ex + ew, ey); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px + pw * .03, ey, 9 * v, 0, 7); c.fill();
    round(c, ex, ey - 31 * v, ew, 62 * v, 11 * v); c.fillStyle = C.ink; c.fill(); c.strokeStyle = ec === C.amber ? C.amber : "#fff"; c.stroke(); txt(c, Text.deg(edge), ex + ew / 2, ey + 16 * v, tall ? 38 * v : 46 * v, ec, "center"); txt(c, Text.t("c_out"), ex + ew / 2, ey - 42 * v, 30 * v, C.cream, "center");
    var cs = tall ? 58 * v : 64 * v; txt(c, clock(21 + k / 6), tall ? 22 * v : px - 60 * v, tall ? 66 * v : H * .3, cs, C.cream, tall ? "left" : "right"); c.restore();
  }

  /* The two steps as a line on a clock. */
  function graph(c, W, H, o) {
    var R = Rules.now, tall = o.tall || W < 560, u = tall ? Math.min(W / 640, H / 460) : Math.min(W / 1280, H / 560), x0 = W * .5 - 440 * u, x1 = W * .5 + 420 * u; if (tall) { x0 = 92 * u; x1 = W - 30 * u; }
    var y0 = tall ? H - 58 * u : H * .5 + 190 * u, y1 = tall ? 44 * u : H * .5 - 170 * u, tot = R.h1 + R.h2, X = function (h) { return lerp(x0, x1, h / (tot + .35)); }, Y = function (T) { return lerp(y0, y1, T / 66); };
    c.save(); c.globalAlpha = o.a; c.strokeStyle = "rgba(248,236,212,.35)"; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(x0, y1); c.lineTo(x0, y0); c.lineTo(x1, y0); c.stroke();
    for (var h = 0; h <= tot; h++) { c.beginPath(); c.moveTo(X(h), y0); c.lineTo(X(h), y0 + 8 * u); c.stroke(); txt(c, h + (Text.lang === "fr" ? " h" : " h"), X(h), y0 + 36 * u, 26 * u, "rgba(248,236,212,.75)", "center"); }
    txt(c, Text.deg(R.d1), x0 - 12 * u, Y(R.d1) + 9 * u, 32 * u, C.cream, "right"); c.fillStyle = C.cream; c.beginPath(); c.arc(X(0), Y(R.d1), 8 * u, 0, 7); c.fill();
    function band(a, b, p, col) { if (p <= 0) return; c.save(); c.globalAlpha = o.a * .22 * p; c.fillStyle = col; c.fillRect(X(a), y1 - 16 * u, X(b) - X(a), y0 - y1 + 16 * u); c.restore(); }
    band(0, R.h1, o.p1, C.orange); band(R.h1, tot, o.p2, C.ice);
    function pts(a, b, Ta, Tb, p, col) { if (p <= 0) return; c.strokeStyle = col; c.lineWidth = 9 * u; c.lineCap = "round"; c.beginPath(); for (var i = 0; i <= 40 * p; i++) { var s = i / 40, T = Ta + (Tb - Ta) * (1 - Math.exp(-2.2 * s)) / (1 - Math.exp(-2.2)); i ? c.lineTo(X(lerp(a, b, s)), Y(T)) : c.moveTo(X(a), Y(Ta)); } c.stroke(); }
    if (o.pre > 0) { c.save(); c.globalAlpha = o.a * .32; c.setLineDash([3 * u, 15 * u]); pts(0, R.h1, R.d1, R.t1, clamp(o.pre * 2, 0, 1), C.cream); pts(R.h1, tot, R.t1, R.d0, clamp(o.pre * 2 - 1, 0, 1), C.cream); c.restore(); } pts(0, R.h1, R.d1, R.t1, o.p1, C.orange); pts(R.h1, tot, R.t1, R.d0, o.p2, C.ice);
    function gate(h, T, p, a, b, col) { if (p <= 0) return; var x = X(h), y = Y(T), s = ease(p); c.save(); c.globalAlpha = o.a * s; c.strokeStyle = col; c.lineWidth = 4 * u; c.setLineDash([10 * u, 8 * u]); c.beginPath(); c.moveTo(x, y1 - 16 * u); c.lineTo(x, y - 20 * u); c.stroke(); c.setLineDash([]); c.fillStyle = C.ink; c.beginPath(); c.arc(x, y, 19 * u * s, 0, 7); c.fill(); c.lineWidth = 5 * u; c.stroke(); c.strokeStyle = C.cream; c.lineWidth = 5 * u; c.beginPath(); c.moveTo(x - 8 * u, y); c.lineTo(x - 2 * u, y + 7 * u); c.lineTo(x + 9 * u, y - 7 * u); c.stroke();
      txt(c, a, x - 14 * u, y1 + 14 * u, 30 * u, col, "right"); txt(c, b, x - 14 * u, y1 + 48 * u, 30 * u, C.cream, "right"); txt(c, Text.deg(T), x + (h === R.h1 ? 28 : -30) * u, y - (h === R.h1 ? 14 : 24) * u, 52 * u, C.cream, h === R.h1 ? "left" : "right"); c.restore(); }
    gate(R.h1, R.t1, o.g1, Text.t("c_step1"), Text.t("c_hours", { n: R.h1 }), C.amber); gate(tot, R.d0, o.g2, Text.t("c_step2"), Text.t("c_more", { n: R.h2 }), C.ice);
    if (o.miss > 0) { c.strokeStyle = "#ff7d63"; c.lineWidth = 7 * u; c.setLineDash([2 * u, 14 * u]); c.beginPath(); for (var i = 0; i <= 40 * o.miss; i++) { var s = i / 40, hx = s * R.h1 * 1.12, T = R.d1 - 23 * s; i ? c.lineTo(X(hx), Y(T)) : c.moveTo(X(0), Y(R.d1)); } c.stroke(); c.setLineDash([]);
      if (o.miss > .98) { var bx = X(R.h1 * 1.12) + 34 * u, by = Y(R.d1 - 23) + 2 * u; c.fillStyle = "#ff7d63"; round(c, bx - 17 * u, by - 14 * u, 34 * u, 40 * u, 5 * u); c.fill(); round(c, bx - 22 * u, by - 24 * u, 44 * u, 7 * u, 3 * u); c.fill(); round(c, bx - 7 * u, by - 31 * u, 14 * u, 8 * u, 3 * u); c.fill(); c.fillStyle = C.ink; [-8, 0, 8].forEach(function (d) { c.fillRect(bx + d * u - 1.5 * u, by - 6 * u, 3 * u, 25 * u); }); } }
    c.restore();
  }
  function rule(c, W, H, t, L, S, D) {
    graph(c, W, H, { a: prog(t, 0, .8), pre: prog(t, S[0] + .3, S[0] + D[0] - .4), p1: prog(t, S[1] + .2, S[1] + D[1] - .3), g1: prog(t, S[1] + D[1] - .6, S[1] + D[1]), p2: prog(t, S[2] + .2, S[2] + D[2] - .3), g2: prog(t, S[2] + D[2] - .6, S[2] + D[2]), miss: prog(t, S[3] + .1, S[3] + 1.5) });
  }
  function ring(c, W, H, t, L, S, D, at) {
    var p = at(.70, .24); for (var i = 0; i < 3; i++) { var a = (t * 1.1 + i / 3) % 1, on = t < S[0] + D[0] ? 1 : 0; if (!on) return; c.strokeStyle = "rgba(244,180,58," + (.8 * (1 - a) * (Math.sin(t * 5) > -.3 ? 1 : 0)) + ")"; c.lineWidth = 5; c.beginPath(); c.arc(p[0], p[1], 26 + a * 46, 2.3, 4.1); c.stroke(); }
  }
  function rewind(c, W, H, t) {
    if (t > 2) return; var k = prog(t, .1, 1.7), h = lerp(24 * 4 + 9, 24 + 21, k), d = ["", "c_night", "c_sat", "c_sun", "c_mon"][clamp(Math.floor(h / 24), 1, 4)], day = Text.t(d).split(/[, ]/)[0], a = 1 - prog(t, 1.75, 2);
    c.fillStyle = "rgba(12,24,48," + (.45 * a) + ")"; c.fillRect(0, 0, W, H); c.globalAlpha = a; txt(c, day + "  " + clock(h), W / 2, H * .54, Math.min(W * .1, 96), C.cream, "center"); c.globalAlpha = 1;
  }

  function Film(root) {
    var self = this, els = [], cv = document.createElement("canvas"), ctx = cv.getContext("2d"), stage = root; this.t = 0; this.playing = false;
    SHOTS.forEach(function (s) { var d = document.createElement("div"); d.className = "shot"; d.innerHTML = '<img class="b" alt="" src="assets/img/' + s.b + '.webp">' + (s.dim ? '<i style="opacity:' + s.dim + '"></i>' : "") + (s.f ? '<img class="f" alt="" src="assets/img/' + s.f + '.webp">' : ""); d.querySelectorAll("img").forEach(function (m) { m.style.objectPosition = s.fx * 100 + "% " + (s.fy === undefined ? .5 : s.fy) * 100 + "%"; m.style.transformOrigin = s.fx * 100 + "% 60%"; }); stage.appendChild(d); els.push(d); });
    stage.appendChild(cv);
    this.build = function () {
      var t = 0; self.line = []; self.at = SHOTS.map(function (s) { var o = { s: s, a: t, L: [], D: [] }, x = s.lead; s.lines.forEach(function (id, i) { if (i) x += s.gap || .5; var d = Voice.info(Text.lang, id).d; o.L.push(x); o.D.push(d); self.line.push({ id: id, a: t + x, b: t + x + d }); x += d; }); o.len = x + s.tail; t += o.len; o.b = t; return o; }); self.len = t;
    };
    this.build();
    this.size = function () { var r = stage.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); self.W = r.width; self.H = r.height; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    this.captionAt = function (t) { for (var i = 0; i < self.line.length; i++) { var l = self.line[i]; if (t >= l.a - .05 && t < l.b + .25) return { who: Text.VO[l.id][0], text: Voice.caption(l.id, t - l.a), id: l.id }; } return null; };
    this.render = function (t) {
      self.t = t = clamp(t, 0, self.len - .001); var W = self.W, H = self.H; if (!W || !H) { self.size(); W = self.W; H = self.H; } ctx.clearRect(0, 0, W, H);
      self.at.forEach(function (o, i) {
        var s = o.s, inn = i ? prog(t, o.a - FADE / 2, o.a + FADE / 2) : 1, vis = t < o.b + FADE / 2 && inn > 0, d = els[i], lt = t - o.a, flash = false;
        if (self.at[11] === o && lt < 1.9 && lt > 0) inn = prog(lt, 1.5, 1.9);
        if (i > 3 && i < 11 && t > self.at[11].a) { var q = Math.floor((t - self.at[11].a) / .24), order = [9, 8, 7, 6, 5, 4]; flash = order[q] === i; if (flash) { inn = 1; vis = true; } }
        d.style.display = vis ? "block" : "none"; if (!vis) return; d.style.opacity = inn; d.style.filter = flash ? "saturate(.35) brightness(.8)" : "";
        var p = clamp((lt + FADE / 2) / (o.len + FADE), 0, 1), e = p * p * (3 - 2 * p) * .5 + p * .5, sc = lerp(s.from[0], s.to[0], e), x = lerp(s.from[1], s.to[1], e), y = lerp(s.from[2], s.to[2], e), m = d.children;
        m[0].style.transform = "translate(" + x + "%," + y + "%) scale(" + sc + ")"; if (s.f) { var g = 1 + (sc - 1) * 1.32; m[m.length - 1].style.transform = "translate(" + x * 1.75 + "%," + (y * 1.2 + Math.sin(t * 1.5) * .1) + "%) scale(" + g + ") rotate(" + Math.sin(t * .8 + i) * .22 + "deg)"; }
        if (flash || (inn < .02 && s.id !== "back")) return; ctx.save(); ctx.globalAlpha = 1;
        var at = function (u, v) { var iw = Math.max(W, H * 16 / 9), ih = iw * 9 / 16, ox = (W - iw) * s.fx, oy = (H - ih) * (s.fy === undefined ? .5 : s.fy), X = ox + u * iw, Y = oy + v * ih, cx = W * s.fx, cy = H * .6; return [cx + (X - cx) * sc + x / 100 * W, cy + (Y - cy) * sc + y / 100 * H]; };
        if (s.id === "club") snow(W, H, t, 1 - prog(lt, o.len - .4, o.len + .3));
        if (s.steam) steam(at(s.steam[0], s.steam[1]), s.steam[2] * Math.max(W, H * 1.77), t, inn * (1 - prog(lt, o.len - .3, o.len + .3)));
        var out = 1 - prog(lt, o.len - .35, o.len + .3);
        if (s.draw) { var c2 = ctx; c2.save(); if (s.dim) { layer(W, H, function (c) { s.draw(c, W, H, lt, o.len, o.L, o.D, at); }, Math.min(inn, out)); } else s.draw(c2, W, H, lt, o.len, o.L, o.D, at); c2.restore(); }
        if (s.label) { var a = prog(lt, .3, .9) * (1 - prog(lt, o.len - .5, o.len)); if (a > 0) { var z = clamp(W * .034, 24, 40), str = Text.t(s.label); ctx.globalAlpha = a; ctx.font = "600 " + z + "px 'Barlow Condensed', sans-serif"; var w = ctx.measureText(str).width; ctx.fillStyle = "rgba(12,24,48,.82)"; var ly = H - 34 - z * 1.65; round(ctx, 20, ly, w + z * 1.1, z * 1.65, 9); ctx.fill(); txt(ctx, str, 20 + z * .55, ly + z * 1.14, z, C.cream); } }
        ctx.restore();
      });
    };
    var lc = document.createElement("canvas"), lx = lc.getContext("2d");
    function layer(W, H, fn, a) { var d = cv.width / W; if (lc.width !== cv.width || lc.height !== cv.height) { lc.width = cv.width; lc.height = cv.height; } lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, lc.width, lc.height); lx.setTransform(d, 0, 0, d, 0, 0); lx.globalAlpha = 1; fn(lx); ctx.globalAlpha = a; ctx.drawImage(lc, 0, 0, W, H); ctx.globalAlpha = 1; }
    function snow(W, H, t, a) { ctx.fillStyle = "#f4f7ff"; for (var i = 0; i < 130; i++) { var z = .4 + rnd(i) * 1.1, x = ((rnd(i + 50) * W + Math.sin(t * .6 + i) * 18 - t * 12 * z) % W + W) % W, y = (rnd(i + 99) * H + t * 46 * z) % H; ctx.globalAlpha = a * (.35 + .5 * rnd(i + 3)); ctx.beginPath(); ctx.arc(x, y, 1.1 + z * 1.7, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    function steam(p, w, t, a) { for (var i = 0; i < 16; i++) { var k = (t * .16 + rnd(i)) % 1, x = p[0] + (rnd(i + 20) - .5) * w + Math.sin(t * .9 + i * 2 + k * 4) * w * .16, y = p[1] - k * w * 1.9, r = w * (.12 + k * .3), g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,246,226," + .16 * a * Math.sin(k * 3.14) + ")"); g.addColorStop(1, "rgba(255,246,226,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }

    /* playing */
    var raf, last, live = null, fxDone = {};
    function sync() {
      var l = null; self.line.forEach(function (q) { if (self.t >= q.a && self.t < q.b) l = q; });
      if (l !== live) { if (live && live.el) live.el.pause(); live = l; if (l) { var i = Voice.info(Text.lang, l.id); l.el = i.f ? Voice.el(Text.lang, i.f) : null; if (l.el) { l.el.muted = Voice.muted; l.el.currentTime = Math.max(0, self.t - l.a); if (self.playing) l.el.play().catch(function () { }); } } }
      else if (l && l.el && self.playing) { if (l.el.paused && !l.el.ended) l.el.play().catch(function () { }); if (!l.el.paused && l.el.currentTime > 0 && Math.abs(l.el.currentTime - (self.t - l.a)) > .28) self.t = l.a + l.el.currentTime; }
      var ph = self.at[7]; if (self.playing && self.t > ph.a + .15 && self.t < ph.a + .6 && !fxDone.buzz) { fxDone.buzz = 1; Voice.fx("buzz", .5); } if (self.t < ph.a) fxDone.buzz = 0;
    }
    function frame(n) { if (!self.playing) return; var d = Math.min(.1, (n - last) / 1000); last = n; self.t += d; if (self.t >= self.to - .02) { self.t = self.to; self.pause(); self.render(self.to - .01); self.onend && self.onend(); return; } sync(); self.render(self.t); self.ontime && self.ontime(self.t); raf = requestAnimationFrame(frame); }
    this.to = 0;
    this.play = function (a, b) { if (a !== undefined) self.t = a; self.to = b || self.len; self.playing = true; last = performance.now(); live = null; Voice.stop(); Voice.song(true, .2); sync(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); self.onstate && self.onstate(); };
    this.pause = function () { self.playing = false; cancelAnimationFrame(raf); if (live && live.el) live.el.pause(); live = null; Voice.song(false); self.onstate && self.onstate(); };
    this.seek = function (t) { self.t = clamp(t, 0, self.len - .05); if (live && live.el) live.el.pause(); live = null; self.render(self.t); self.ontime && self.ontime(self.t); };
    this.shot = function (id) { return self.at.filter(function (o) { return o.s.id === id; })[0]; };
    this.relang = function () { var o = self.at.filter(function (q) { return self.t >= q.a && self.t < q.b; })[0] || self.at[0], k = self.at.indexOf(o), p = (self.t - o.a) / o.len, was = self.playing; if (live && live.el) live.el.pause(); live = null; self.build(); self.t = self.at[k].a + p * self.at[k].len; self.to = self.len; self.render(self.t); if (was) self.play(self.t); };
  }
  window.Film = Film; window.Paint = { C: C, heat: heatImage, colour: heatColour, txt: txt, round: round, clock: clock, graph: graph, ease: ease, prog: prog, clamp: clamp, lerp: lerp, rnd: rnd };
})();
