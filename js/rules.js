/* THE ONE LIST OF FOOD SAFETY FIGURES.
   Every number the lesson shows, tests against or prints comes from here, in English and in French.
   Change a figure once and the lesson, captions, manual page, quiz, simulator line and cooling log all follow.
   A voice clip that says a figure is tied to it in text.js, so the "Change a rule" page can say which clips to record again. */
(function (root) {
  "use strict";
  var EDITIONS = {
    on: { name: { en: "Ontario", fr: "Ontario" }, t1: 20 },
    qc: { name: { en: "Quebec", fr: "Québec" }, t1: 21 }
  };
  var BASE = {
    d0: 4,       // cold holding, °C. O. Reg. 493/17, s. 27
    d1: 60,      // hot holding, °C. O. Reg. 493/17, s. 27
    t1: 20,      // first cooling step, °C. Ontario Ministry of Health, Food Premises Reference Document (2019), p. 24
    h1: 2,       // hours allowed for the first step. Same page
    h2: 4,       // more hours allowed for the second step. Same page
    depth: 7,    // deepest pan, cm. Food Safety: A Guide for Ontario's Food Handlers (2018), p. 51
    re: 74       // reheating, °C. Reference Document, pp. 23-24
  };
  function load() {
    var r = Object.assign({}, BASE), q = {}, saved = {};
    try { location.search.slice(1).split("&").forEach(function (p) { var kv = p.split("="); if (kv[0]) q[kv[0]] = decodeURIComponent(kv[1] || ""); }); } catch (e) { }
    try { saved = JSON.parse(sessionStorage.getItem("bigpot.rules") || "{}"); } catch (e) { }
    if (q.edition && EDITIONS[q.edition]) r.t1 = EDITIONS[q.edition].t1;
    Object.keys(BASE).forEach(function (k) { if (typeof saved[k] === "number") r[k] = saved[k]; });
    if (+q.t1 === EDITIONS.on.t1 || +q.t1 === EDITIONS.qc.t1) r.t1 = +q.t1;   // only a published guide can be played. Other figures are a text preview on change.html
    return r;
  }
  root.Rules = { base: BASE, editions: EDITIONS, load: load, now: null };
  root.Rules.now = load();
})(typeof window === "undefined" ? globalThis : window);
