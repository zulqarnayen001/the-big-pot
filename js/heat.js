/* The heat model behind the lesson. A small 2-D heat equation, solved for the inside of the container.
   It is a teaching model, not a tool for real kitchens: real food must be checked with a probe thermometer.
   Lengths in metres, time in seconds, temperatures in Celsius. */
(function (root) {
  "use strict";
  var K = 0.56, ALPHA = 1.45e-7;             // thick chili: close to water, and it hardly stirs itself

  /* o = {w,h: size of the food; dx; T0: start; Ta: air; top,side,bottom: W/m2K; stir: boosts mixing inside} */
  function make(o) {
    var dx = o.dx, nx = Math.max(6, Math.round(o.w / dx)), ny = Math.max(5, Math.round(o.h / dx));
    var a = ALPHA * (o.stir || 1), k = K * (o.stir || 1);
    var dt = Math.min(30, 0.2 * dx * dx / a);
    var T = new Float64Array(nx * ny).fill(o.T0), N = new Float64Array(nx * ny);
    var s = { nx: nx, ny: ny, T: T, t: 0, o: o };
    s.step = function (secs) {
      var n = Math.ceil(secs / dt), d = secs / n, r = a * d / (dx * dx);
      var bt = o.top * dx / k, bs = o.side * dx / k, bb = o.bottom * dx / k, Ta = o.Ta;
      for (var q = 0; q < n; q++) {
        T = s.T;
        for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
          var c = j * nx + i, v = T[c], f = 0;
          f += i ? T[c - 1] - v : bs * (Ta - v);
          f += i < nx - 1 ? T[c + 1] - v : bs * (Ta - v);
          f += j ? T[c - nx] - v : bt * (Ta - v);
          f += j < ny - 1 ? T[c + nx] - v : bb * (Ta - v);
          N[c] = v + r * f;
        }
        s.T = N; N = T;
      }
      s.t += secs;
    };
    s.at = function (fx, fy) { var i = Math.min(nx - 1, Math.max(0, Math.floor(fx * nx))), j = Math.min(ny - 1, Math.max(0, Math.floor(fy * ny))); return s.T[j * nx + i]; };
    s.max = function () { var m = -99; for (var i = 0; i < s.T.length; i++) if (s.T[i] > m) m = s.T[i]; return m; };
    return s;
  }
  /* A curve of the warmest spot, one point a minute. */
  function curve(o, minutes) {
    var s = make(o), c = [s.max()];
    for (var m = 0; m < minutes; m++) { s.step(60); c.push(s.max()); }
    return c;
  }
  /* depth in cm; cover: "loose" | "tight" | "open"; air: false when pans are stacked or touching.
     Fitted to measured cooling of chili in uncovered steel pans in a walk-in: Roberts et al., Food Protection Trends 33(1), 2013, Table 2.
     5.1 cm took 3:09 to 21.1 C and 9:42 to 5 C (this model: 3:10 and 9:55). 7.6 cm took 5:31 and 16:30 (this model: 5:01 and 15:13).
     A tight cover is fitted to Snyder 1997: over 10 hours from 54 to 7 C at 5.1 cm. A loose cover is an estimate between the two. */
  function pan(depthCm, cover, air) {
    var a = air ? 1 : 0.3, top = cover === "tight" ? 6 : (cover === "open" ? 18 : 14) * a;
    return { w: 0.30, h: depthCm / 100, dx: Math.min(0.006, depthCm / 100 / 8), T0: 60, Ta: 2, top: top, side: 9 * a, bottom: 9 * a, stir: 1 };
  }
  function pot(Ta, T0) { return { w: 0.34, h: 0.34, dx: 0.017, T0: T0 || 60, Ta: Ta, top: 18, side: 24, bottom: 12, stir: 6 }; }
  root.Heat = { make: make, curve: curve, pan: pan, pot: pot };
})(typeof window === "undefined" ? globalThis : window);
