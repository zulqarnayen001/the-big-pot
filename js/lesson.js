/* The lesson: start, film, activities, ending, quiz, finish. One question on each screen. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var P = Paint, C = P.C, R = Rules.now, T = Text.t, lab = $("#lab"), filmEl = $("#film"), sayEl = $("#say"), man = $("#man"), startEl = $("#start");
  var saved = Track.load() || {}, st = { step: saved.step || "watch", n: saved.n >= 6 && saved.n <= 8 ? saved.n : 7, first: saved.first || {}, keep: saved.keep || {}, lang: saved.lang || "en" };
  var q = {}; location.search.slice(1).split("&").forEach(function (p) { var k = p.split("="); q[k[0]] = k[1]; });
  Text.lang = q.lang === "fr" || q.lang === "en" ? q.lang : st.lang;
  var ORDER = ["watch", "how", "fill", "load", "lid", "check", "walt", "decide", "night", "soup", "rice", "gravy", "call", "q1", "q2", "q3", "end", "done"];
  var GROUPS = [["s_watch", ["watch", "how"]], ["s_fill", ["fill"]], ["s_load", ["load", "lid"]], ["s_check", ["check", "walt"]], ["s_decide", ["decide", "night"]], ["s_morning", ["soup", "rice", "gravy", "call"]], ["s_quiz", ["q1", "q2", "q3", "end"]]];
  var SCORED = ["fill", "load", "lid", "check", "walt", "decide", "night", "soup", "rice", "gravy", "q1", "q2", "q3"];
  var tok = 0, film, story, how, frameFn = null, lastSaid = null, held = false;
  var FACE = { renee: ["renee", "42% 2%"], nadia: ["nadia_ok", "44% 3%"], walt: ["walt", "40% 2%"] };

  /* words that can change language in place */
  function L(k, x, tag) { return "<" + (tag || "span") + ' data-t="' + k + '"' + (x ? " data-x='" + JSON.stringify(x).replace(/'/g, "&#39;") + "'" : "") + ">" + T(k, x) + "</" + (tag || "span") + ">"; }
  function relabel(r) { $$("[data-t]", r).forEach(function (e) { var x = e.dataset.x ? JSON.parse(e.dataset.x) : null; if (x && x.deg !== undefined) x.x = Text.deg(x.deg); if (x && x.hr !== undefined) x.clock = P.clock(x.hr); e.innerHTML = e.dataset.t === "tag" ? Text.pick(Text.M.tag) : T(e.dataset.t, x); }); }
  function save() { st.lang = Text.lang; Track.save(st); }
  function tracker() {
    $("#trk").innerHTML = GROUPS.map(function (g) { var on = g[1].indexOf(st.step) >= 0, past = ORDER.indexOf(st.step) > ORDER.indexOf(g[1][g[1].length - 1]), sc = g[1].filter(function (s) { return SCORED.indexOf(s) >= 0; }), cl = on ? "on" : past ? (sc.every(function (s) { return st.first[s] !== 0; }) ? "ok" : "so") : ""; return '<li class="' + cl + '"' + (on ? ' aria-current="step"' : "") + "><i></i><span>" + T(g[0]) + "</span></li>"; }).join("");
  }
  function speaker(who, text, cls) {
    sayEl.className = (cls || "") + (text ? " talk" : ""); var f = $(".face", sayEl);
    if (who) { f.style.backgroundImage = "url(assets/img/" + FACE[who][0] + ".webp)"; f.style.backgroundPosition = FACE[who][1]; $(".who", sayEl).textContent = innerWidth < 900 ? T(who).split(",")[0] : T(who); } if (text !== undefined) { var p = $("p", sayEl); if (p.textContent !== text) p.textContent = text; }
  }
  /* say a line: voice, caption, and the person on the left */
  function say(id, cls) {
    lastSaid = { id: id, cls: cls }; var who = Text.VO[id][0]; cast(who, cls);
    return Voice.say(id, function (t) { speaker(who, Voice.caption(id, t), cls); }).then(function (ok) { if (ok) sayEl.classList.remove("talk"); return ok; });
  }
  function cast(who, cls) { var c = $(".cast", lab); if (!c) return; var f = who === "nadia" ? (cls === "good" ? "nadia_ok" : cls === "again" ? "nadia_worry" : "nadia_ask") : who; if (c.dataset.f === f) return; c.dataset.f = f; c.innerHTML = '<img alt="" src="assets/img/' + f + '.webp">'; }
  /* the learner has moved on: take the old feedback down and show the question again */
  function ask(id) { if (!lastSaid || lastSaid.id === id) return; Voice.stop(); lastSaid = { id: id }; var who = Text.VO[id][0]; cast(who); speaker(who, Text.line(id)); sayEl.classList.remove("talk"); }
  function ctl(h) { $("#say .ctl").innerHTML = h; }
  var IC = { play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>', again: '<path d="M5 12a7 7 0 1 0 2.500-5.300M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.200"/>' };
  function icon(n) { return '<svg viewBox="0 0 24 24">' + IC[n] + "</svg>"; }
  function labCtl() { ctl('<button class="tb" id="rep" title="' + T("replay") + '" aria-label="' + T("replay") + '">' + icon("again") + "</button>"); $("#rep").onclick = function () { if (lastSaid) say(lastSaid.id, lastSaid.cls); }; }

  function work(html, o) {
    o = o || {}; filmEl.hidden = true; $("#bar") && $("#bar").remove(); lab.hidden = false; frameFn = null; var keep = $(".cast", lab), f = keep && keep.dataset.f; lab.className = man.classList.contains("open") ? "shift" : "";
    lab.innerHTML = '<img class="bg soft" alt="" src="assets/img/' + (o.bg || "kitchen") + '.webp"><div class="cast"></div><div class="work">' + html + "</div>"; if (f) { $(".cast", lab).dataset.f = f; $(".cast", lab).innerHTML = '<img alt="" style="animation:none" src="assets/img/' + f + '.webp">'; } labCtl(); var wk = $(".work", lab); if (keepGo) { keepGo.disconnect(); keepGo.observe(sayEl); keepGo.observe(wk); setTimeout(function () { [].forEach.call(wk.children, function (n) { keepGo.observe(n); }); }); } return wk;
  }
  function nextBtn(w, key) { var r = $(".row.end", w) || w.appendChild(Object.assign(document.createElement("div"), { className: "row end" })); r.innerHTML = '<button class="go" id="nx">' + L(key || "next") + "</button>"; var b = $("#nx", r); b.onclick = function () { go(ORDER[ORDER.indexOf(st.step) + 1]); }; b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); return b; }
  /* a longer line or a new result pushes the main button down: keep it in view */
  var keepGo = window.ResizeObserver && new ResizeObserver(function () { var g = document.querySelectorAll("#lab .work .go"), b = $("#nx") || g[g.length - 1]; if (b) b.scrollIntoView({ block: "nearest" }); $("#stage").scrollTop = 0; });
  function mark(ok) { if (st.first[st.step] === undefined) st.first[st.step] = ok ? 1 : 0; save(); }
  function canvas(w, sel, ratio) {
    var c = $(sel || "canvas", w), x = c.getContext("2d"), o = { c: c, x: x }; o.fit = function () { var W = c.clientWidth || 600, H = ratio ? W * (typeof ratio === "function" ? ratio(W) : ratio) : c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (Math.abs(o.W - W) < 1 && Math.abs(o.H - H) < 1) return; o.W = W; o.H = H; c.width = W * d; c.height = H * d; if (ratio) c.style.height = H + "px"; x.setTransform(d, 0, 0, d, 0, 0); }; o.fit(); return o;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function anim(ms, fn) { var my = tok; return new Promise(function (r) { var t0 = performance.now(); (function f() { if (my !== tok) return r(false); var k = Math.min(1, (performance.now() - t0) / ms); fn(k); k < 1 ? requestAnimationFrame(f) : r(true); })(); }); }

  /* the kitchen is drawn with the explainer's own tools: the same steel, the same painted chili, the same bean */
  var kit = null; function K() { return kit || (kit = Explain.kit); }
  function frames(o, steps, secs) { var s = Heat.make(o), a = [Float32Array.from(s.T)], m = [s.max()]; for (var i = 0; i < steps; i++) { s.step(secs); a.push(Float32Array.from(s.T)); m.push(s.max()); } return { s: s, a: a, m: m, nx: s.nx, ny: s.ny, n: steps }; }

  /* little waves of heat rising from the food */
  function wisps(c, x, y, w, h, t, n, u, a) { c.save(); c.lineCap = "round"; for (var i = 0; i < n; i++) { var k = (t * .42 + i / n + P.rnd(i) * .3) % 1, X = x + w * (n === 1 ? .5 : i / (n - 1)), Y = y - k * h, L = h * .62; c.globalAlpha = a * Math.sin(k * Math.PI); [["rgba(255,196,110,.35)", 9], ["#ffd99a", 3.4]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = q[1] * u; c.beginPath(); for (var j = 0; j <= 8; j++) { var yy = Y - L * j / 8; c.lineTo(X + Math.sin(yy * .09 / u + i * 2 + t * 1.6) * 5 * u, yy); } c.stroke(); }); } c.restore(); }
  /* the way out for the heat, from the bean up to the air */
  function wayOut(c, x, from, top, u, t, a) { if (a <= 0 || from - top < 30 * u) return; c.save(); c.globalAlpha = a; c.lineCap = c.lineJoin = "round"; [["rgba(60,16,14,.7)", 9], ["#fff4d6", 4.6]].forEach(function (p) { c.strokeStyle = p[0]; c.lineWidth = p[1] * u; c.setLineDash([1, 12 * u]); c.lineDashOffset = (t * 30 * u) % (12 * u); c.beginPath(); c.moveTo(x, from); c.lineTo(x, top + 9 * u); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(x - 10 * u, top + 10 * u); c.lineTo(x, top); c.lineTo(x + 10 * u, top + 10 * u); c.stroke(); }); c.restore(); }
  /* a picture that keeps moving while its screen is up */
  function live(cv, fn) { var my = tok, t0 = performance.now(); (function f() { if (my !== tok || !cv.c.isConnected) return; cv.fit(); fn((performance.now() - t0) / 1000); requestAnimationFrame(f); })(); }
  /* the picture that was on the screen melts into the next one */
  function dissolve(ms) { if (filmEl.hidden || !film.canvas) return; var a = film.canvas, d = document.createElement("canvas"); d.width = a.width; d.height = a.height; d.getContext("2d").drawImage(a, 0, 0); d.className = "melt"; $("#stage").appendChild(d); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).onfinish = function () { d.remove(); }; }

  var S = {};
  /* ---------- film ---------- */
  S.watch = function () {
    lab.hidden = true; filmEl.hidden = false; filmEl.className = ""; document.body.classList.add("showing"); use(story); bar(); film.onend = function () { if (st.step === "watch") go("how"); }; film.play(0);
  };
  /* the explainer: what was going on inside the pot */
  S.how = function () {
    lab.hidden = true; filmEl.hidden = false; filmEl.className = ""; document.body.classList.add("showing"); use(how); bar(); film.onend = function () { if (st.step === "how") { dissolve(1100); go("fill"); } }; film.play(0);
  };
  /* one screen, two videos: the story and the explainer */
  function use(f) { film = f; story.box.hidden = f !== story; how.box.hidden = f !== how; f.size(); }
  function bar() {
    if (!$("#bar")) { var b = document.createElement("button"); b.id = "bar"; b.setAttribute("aria-label", T("s_watch")); b.innerHTML = "<b></b>"; $("#stage").appendChild(b); b.onclick = function (e) { var r = b.getBoundingClientRect(), a = film.from || 0; if (film.over) return; film.seek((e.clientX - r.left) / r.width * film.len); }; }
    film.ontime = function (t) { var b = $("#bar b"); if (b) b.style.width = t / film.len * 100 + "%"; var c = film.captionAt(t); if (c) speaker(c.who, c.text); else { sayEl.classList.remove("talk"); if (!film.playing) speaker("renee", ""); } };
    film.onstate = function () { ctl('<button class="tb" id="pp" aria-label="' + T(film.playing ? "pause" : "play") + '">' + icon(film.playing ? "pause" : "play") + "</button>" + (film.over ? "" : '<button class="tb" id="sk">' + L("skip") + "</button>")); $("#pp").onclick = function () { film.playing ? film.pause() : film.play(undefined, film.to); }; if ($("#sk")) $("#sk").onclick = function () { film.pause(); go(st.step === "watch" ? "how" : "fill"); }; };
  }
  /* show one part of the film over a question, then come back */
  function clip(id) {
    use(how); var o = film.shot(id); Voice.stop(); film.over = true; filmEl.hidden = false; filmEl.className = "over"; film.size(); bar();
    var b = document.createElement("div"); b.className = "endcap clip"; b.innerHTML = '<button class="go">' + L("back") + "</button>"; $("#stage").appendChild(b);
    function end() { film.pause(); film.over = false; film.onend = null; filmEl.hidden = true; filmEl.className = ""; b.remove(); $("#bar") && $("#bar").remove(); labCtl(); speaker("renee", ""); sayEl.classList.remove("talk"); }
    b.firstChild.onclick = end; film.onend = function () { }; var from = id === "cross" ? o.a + o.L[0] - .3 : o.a + .4; film.play(from, o.b - .4); clip.end = end;
  }

  /* ---------- fill ---------- */
  var EMPTY = { n: 1, a: [], nx: 1, ny: 1 };
  S.fill = function () {
    var w = work(L("fill_p", null, "h2") + '<canvas></canvas><div class="read"></div><div class="row"><div class="step"><button id="less" aria-label="' + T("fewer") + '">−</button><b></b><button id="more" aria-label="' + T("more") + '">+</button><span></span></div><button class="go" id="pour">' + L("fill_go") + '</button><span class="row end" style="margin:0"></span></div>');
    var n = 3, cv = canvas(w, "canvas", function (W) { return W < 520 ? .62 : .335; }), level = 0, F = null, k = 0, busy = false, shown = null;
    function depth() { return 20 / n; }
    var BR = performance.now();
    function draw() {
      var c = cv.x, W = cv.W, H = cv.H, k0 = K(), rows = n > 4 ? 2 : 1, m1 = rows === 2 ? Math.ceil(n / 2) : n, cols = Math.max(n === 1 ? 2 : 2.35, m1), u = W / 760, z = Math.max(u, .62), pw = Math.min(W / cols * .8, rows === 2 ? W * .222 : W), cm = pw / 30, t = (performance.now() - BR) / 1000; c.clearRect(0, 0, W, H);
      var per = rows === 2 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n], i = 0, h = depth() * cm, tw = P.lerp(.55, .85, P.clamp(h / (90 * u), 0, 1)) * u;
      per.forEach(function (m, r) {
        var y1 = rows === 2 ? H * (r ? .93 : .47) : Math.min(H * .9, H * .53 + h * .5); c.fillStyle = "#2b4375"; P.round(c, W * .01, y1 + 1 * u, W * .98, 8 * u, 4 * u); c.fill();
        for (var j = 0; j < m; j++, i++) (function (i) {
          var x = W / 2 + (j - (m - 1) / 2) * (W / cols) - pw / 2, y = y1 - h - 8 * u, lh = h * level, fy = y + h - lh, b = Math.min(pw * .3, Math.max(h * 1.25, 30 * u), 84 * u);
          k0.tub(c, x, y, pw, h, tw, 1, function () { c.fillStyle = "#1b2b4a"; c.fillRect(x, y - 2, pw, h + 4); if (level > 0) { c.save(); c.beginPath(); c.rect(x, fy, pw, lh + 2); c.clip(); k0.food(c, F || EMPTY, F ? k * 24 : 0, x, y, pw, h, F ? P.lerp(.95, .55, k) : 0, 1.3); c.restore(); } }, 0);
          if (F && k < .99) wisps(c, x + pw * .2, y + 2 * u, pw * .6, Math.min(70 * u, H * .2), t * 1.5, rows === 2 ? 3 : 4, .8 * z, Math.min(1, k * 8) * (1 - k) * (n > 4 ? 1 : .8));
          if (level > .02) { var by = y + h - lh / 2; wayOut(c, x + pw / 2, by - b * .3, y - 20 * u, z, t, F ? .95 : 0); k0.bean(c, x + pw / 2, by, b, F ? P.lerp(60, F.m[Math.round(k * 24)], 1) : 60, Math.min(1, level * 1.6), F ? P.clamp((F.m[Math.round(k * 24)] - 14) / 46, .12, 1) * .8 : .3); }
          if (!i) { var bx = x + pw * .1; c.strokeStyle = C.amber; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(bx - 8 * u, y); c.lineTo(bx + 8 * u, y); c.moveTo(bx, y); c.lineTo(bx, y + h); c.moveTo(bx - 8 * u, y + h); c.lineTo(bx + 8 * u, y + h); c.stroke(); }
        })(i);
      });
    }
    function label() { $(".step b", w).textContent = n === 1 ? T("fill_n1") : T("fill_n", { n: n }); $(".step span", w).textContent = T("fill_d", { d: (Math.round(depth() * 10) / 10).toString().replace(".", Text.lang === "fr" ? "," : ".") }); $("#less", w).disabled = busy || n <= 1; $("#more", w).disabled = busy || n >= 10; if (shown !== null) read(); }
    function read() { var ok = shown <= R.t1; $(".read", w).innerHTML = L("fill_after") + '<b class="' + (ok ? "good" : "bad") + '">' + Text.deg(shown) + "</b><small>" + T("limit") + "</small>"; }
    function set(d) { if (busy) return; ask("fill_q"); n = P.clamp(n + d, 1, 10); level = 0; F = null; shown = null; $(".read", w).innerHTML = ""; $(".row.end", w).innerHTML = ""; $("#pour", w).hidden = false; label(); draw(); }
    $("#less", w).onclick = function () { set(-1); }; $("#more", w).onclick = function () { set(1); };
    $("#pour", w).onclick = async function () {
      if (busy) return; busy = true; Voice.stop(); label(); $("#pour", w).disabled = true; Voice.fx("pour", .55); var my = tok; await anim(1500, function (t) { level = P.ease(t); draw(); });
      F = frames(Heat.pan(depth(), "loose", true), 24, R.h1 * 3600 / 24); await anim(2400, function (t) { k = t * .9999; draw(); shown = F.m[Math.round(t * 24)]; read(); }); if (my !== tok) return; busy = false; $("#pour", w).disabled = false; label();
      if (n > 8) { mark(false); say("fill_many", "again"); return; } if (shown > R.t1) { mark(false); say(depth() <= R.depth ? "fill_edge" : "fill_deep", "again"); return; }
      mark(true); st.n = n; save(); $("#pour", w).hidden = true; $("#less", w).disabled = $("#more", w).disabled = true; say("fill_ok", "good"); nextBtn(w);
    };
    S.fill.re = label; label(); live(cv, draw); frameFn = function () { cv.fit(); draw(); }; say("fill_q");
  };

  /* ---------- load ---------- */
  var SH = [.232, .428], SX = [.075, .29, .505, .72], SW = .205;
  S.load = function () {
    var w = work(L("load_p", null, "h2") + '<div class="scene"><img alt="" src="assets/img/cooler.webp"><div class="box" style="left:9%;width:23%;top:51%;height:10.500%;background:linear-gradient(#5d87b0,#3e6592)"></div><div class="box" style="left:35%;width:27%;top:49%;height:12.500%;background:linear-gradient(#d9a24a,#b77c2c)"></div><div class="box" style="left:66%;width:24%;top:52.500%;height:9%;background:linear-gradient(#6f9d7c,#4c7a5b)"></div><canvas></canvas></div><div class="row"><button class="go" id="door">' + L("load_go") + "</button></div>");
    var sc = $(".scene", w), n = st.n, at = [], sel = null, slots = [], pans = [], cv = canvas(sc), done = false, bad = false, hp = Math.max(.042, .185 / n), wp = .165;
    for (var i = 0; i < 8; i++) { var b = document.createElement("button"); b.className = "slot"; b.style.left = SX[i % 4] * 100 + "%"; b.style.width = SW * 100 + "%"; b.style.top = (SH[i / 4 | 0] - (i < 4 ? .10 : .165)) * 100 + "%"; b.style.height = (i < 4 ? 10 : 16.5) + "%"; b.setAttribute("aria-label", (i < 4 ? 1 : 2) + "-" + (i % 4 + 1)); b.dataset.i = i; b.onclick = function () { if (sel !== null) { put(sel, +this.dataset.i); pick(null); } }; sc.appendChild(b); slots.push(b); }
    for (i = 0; i < n; i++) (function (i) {
      at[i] = i < n - 4 ? i : 5; var p = document.createElement("button"); p.className = "pan"; p.style.width = wp * 100 + "%"; p.style.height = hp * 100 + "%"; p.setAttribute("aria-label", (Text.lang === "fr" ? "Bac " : "Pan ") + (i + 1)); sc.appendChild(p); pans.push(p); var d = null;
      p.onpointerdown = function (e) { if (done) return; p.setPointerCapture(e.pointerId); var r = p.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, m: false }; };
      p.onpointermove = function (e) { if (!d) return; if (!d.m && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return; d.m = true; p.classList.add("drag"); sc.classList.add("dragging"); var r = sc.getBoundingClientRect(); p.style.left = (e.clientX - r.left - d.dx) / r.width * 100 + "%"; p.style.top = (e.clientY - r.top - d.dy) / r.height * 100 + "%"; };
      p.onpointerup = p.onpointercancel = function (e) { if (!d) return; var m = d.m; d = null; p.classList.remove("drag"); sc.classList.remove("dragging"); if (!m) { p._tap = true; if (sel !== null && sel !== i && at[sel] !== at[i]) { put(sel, at[i]); pick(null); } else pick(sel === i ? null : i); return; } var r = sc.getBoundingClientRect(), a = p.getBoundingClientRect(), x = (a.left + a.width / 2 - r.left) / r.width, y = (a.bottom - r.top) / r.height, best = 0, bd = 9; for (var s = 0; s < 8; s++) { var D = Math.hypot(SX[s % 4] + SW / 2 - x, (SH[s / 4 | 0] - y) * 1.2); if (D < bd) { bd = D; best = s; } } put(i, best); };
      p.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(sel === i ? null : i); } };
    })(i);
    function pick(i) { sel = i; pans.forEach(function (p, k) { p.classList.toggle("sel", k === i); }); sc.classList.toggle("picking", i !== null); }
    function put(i, s) { bad = false; at[i] = s; Voice.fx("pan", .3); lay(); ask("load_q"); }
    function lay() { var c = [0, 0, 0, 0, 0, 0, 0, 0]; pans.forEach(function (p, i) { var s = at[i]; p.classList.remove("hot"); p.style.left = (SX[s % 4] + (SW - wp) / 2) * 100 + "%"; p.style.top = (SH[s / 4 | 0] - hp * (c[s] + 1)) * 100 + "%"; p.style.zIndex = 3 + c[s]; c[s]++; }); }
    lay(); var flow = 0, gone = 0, last = 0;
    /* the explainer's cold air: ribbons that slide over and under each pan, and warm up as they carry the heat off */
    live(cv, function (t) {
      var c = cv.x, W = cv.W, H = cv.H, dt = Math.min(.05, t - last), cnt = [0, 0, 0, 0, 0, 0, 0, 0]; last = t; c.clearRect(0, 0, W, H); at.forEach(function (s) { cnt[s]++; }); flow = Math.min(1, flow + dt * (done || bad ? 1.6 : .5)); if (done) gone = Math.min(1, gone + dt * .3); var u = W / 760, amp = (done || bad ? 1 : .5) * flow;
      pans.forEach(function (p, i) { var s = at[i], q = done ? 1 - P.ease(gone) : 1, X = (SX[s % 4] + SW / 2) * W, hh = hp * H * cnt[s], Y = SH[s / 4 | 0] * H - hh / 2, g = c.createRadialGradient(X, Y, 0, X, Y, wp * W * .72); g.addColorStop(0, "rgba(255,150,60," + .5 * q + ")"); g.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = g; c.save(); c.translate(0, Y); c.scale(1, .62); c.translate(0, -Y); c.fillRect(X - wp * W, Y - wp * W, wp * W * 2, wp * W * 2); c.restore(); });
      c.save(); c.beginPath(); c.rect(W * .065, H * .06, W * .87, H * .9); c.clip();
      for (var i = 0; i < 18; i++) {
        var sh = i % 2, lane = (i >> 1) % 3, under = lane === 2, len = W * (.3 + P.rnd(i + 8) * .22), hd = ((t * (.26 + P.rnd(i + 20) * .1) + P.rnd(i + 3)) % 1) * (W + len * 1.6), n = 22, base = SH[sh] * H, wd = (lane === 1 ? 4 : 7) * u, near = lane === 1 ? .45 : 1;
        var lift = function (X) { var m = 0; for (var s = 0; s < 4; s++) { var k = cnt[sh * 4 + s], cx = (SX[s] + SW / 2) * W, d = Math.abs(X - cx) / W; if (k) m = Math.max(m, k * hp * H * (1 - P.ease(P.clamp((d - .07) / .06, 0, 1)))); } return m; };
        var Yp = function (X) { return (under ? base + 13 * u : base - lift(X) - (lane ? 24 : 10) * u) + Math.sin(X * .02 / u + i * 1.7 + t) * 2.4 * u; }, g = c.createLinearGradient(hd - len, 0, hd, 0);
        for (var j = 0; j <= 6; j++) { var X = hd - len + len * j / 6, w1 = 0; for (var s = 0; s < 4; s++) if (cnt[sh * 4 + s] === 1 && X > SX[s] * W) w1 += .24; w1 = Math.min(1, w1) * near * (1 - gone * .8) * (done || bad ? 1 : .3); g.addColorStop(j / 6, "rgba(" + [P.lerp(214, 255, w1), P.lerp(240, 178, w1), P.lerp(255, 92, w1)].map(Math.round).join(",") + "," + (Math.sin(Math.PI * Math.pow(j / 6, 1.6)) * .85 * amp).toFixed(3) + ")"); }
        c.fillStyle = g; c.beginPath(); for (j = 0; j <= n; j++) { X = hd - len + len * j / n; c.lineTo(X, Yp(X) - wd / 2 * Math.sin(Math.PI * Math.pow(j / n, 1.4))); } for (j = n; j >= 0; j--) { X = hd - len + len * j / n; c.lineTo(X, Yp(X) + wd / 2 * Math.sin(Math.PI * Math.pow(j / n, 1.4))); } c.fill();
      } c.restore();
    });
    $("#door", w).onclick = function () { pick(null); var c = {}; bad = false; at.forEach(function (s) { c[s] = (c[s] || 0) + 1; }); pans.forEach(function (p, i) { if (c[at[i]] > 1) { bad = true; p.classList.add("hot"); } }); if (bad) { mark(false); say("load_bad", "again"); return; } mark(true); done = true; Voice.fx("door", .5); $("#door", w).parentNode.remove(); say("load_ok", "good"); nextBtn(w); };
    say("load_q");
  };

  /* ---------- cover ---------- */
  function lidArt(cvs) {      // the same pan three times: heat trapped, heat let out, and nothing in the way
    cvs.forEach(function (c0) {
      var k = c0.dataset.k, cv = canvas(c0.parentNode, "canvas", .5); live(cv, function (t) {
        var c = cv.x, W = cv.W, H = cv.H, u = W / 230, x = W * .14, w = W * .72, h = 46 * u, y = H * .92 - h, top = y - 13 * u; c.clearRect(0, 0, W, H);
        K().tub(c, x, y, w, h, .62 * u, 1, function () { K().food(c, EMPTY, 0, x, y, w, h, 0, 1.2); if (k === "t") { c.fillStyle = "rgba(255,150,60,.3)"; c.fillRect(x, y, w, h); } }, 0); K().bean(c, x + w / 2, y + h / 2, 40 * u, 60, 1, k === "t" ? 1 : .35);
        if (k === "t") { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); wisps(c, x + 16 * u, y + h * .98, w - 32 * u, h * .8, t, 6, .8 * u, .95); c.restore(); }
        if (k === "o") { wisps(c, x + 14 * u, top + 6 * u, w - 28 * u, 46 * u, t, 5, .9 * u, .95); var d = (t * .55) % 1, dy = P.lerp(-8 * u, y + 5 * u, Math.min(1, d * d * 1.5)); if (d < .82) { c.fillStyle = "#bfe3f5"; c.beginPath(); c.arc(x + w * .27, dy, 4 * u, 0, 7); c.moveTo(x + w * .27 - 3.6 * u, dy - 1.6 * u); c.lineTo(x + w * .27, dy - 10 * u); c.lineTo(x + w * .27 + 3.6 * u, dy - 1.6 * u); c.fill(); } }
        if (k === "l") wisps(c, x + w * .78, top + 2 * u, w * .22, 44 * u, t, 3, .9 * u, .95);
        if (k !== "o") { c.save(); c.translate(x - 12 * u, top + 2 * u); if (k === "l") c.rotate(-.14); var L = w + 24 * u, g = c.createLinearGradient(0, 0, L, 0); [[0, "#8ea1b6"], [.15, "#eef4f9"], [.4, "#b4c2cf"], [.62, "#f2f6fa"], [1, "#8a9db2"]].forEach(function (q) { g.addColorStop(q[0], q[1]); }); c.fillStyle = g; P.round(c, 0, -10 * u, L, 10 * u, 4 * u); c.fill(); P.round(c, L / 2 - 17 * u, -18 * u, 34 * u, 8 * u, 4 * u); c.fill(); c.restore(); }
      });
    });
  }
  function choices(w, opts, right, on) {        // opts: [[key, html], ...]. Wrong ones stay marked, and the learner tries again.
    var box = $(".opts", w); box.innerHTML = opts.map(function (o) { return '<button class="opt" data-k="' + o[0] + '"><i></i>' + (o[2] || "") + o[1] + "</button>"; }).join("");
    $$(".opt", box).forEach(function (b) { b.onclick = function () { var ok = b.dataset.k === right; b.classList.add(ok ? "yes" : "no"); $("i", b).textContent = ok ? "✓" : "✕"; b.disabled = true; mark(ok); if (ok) $$(".opt", box).forEach(function (o) { o.disabled = true; if (o !== b) o.classList.add("off"); }); on(b.dataset.k, ok); }; });
  }
  function ART(k) { return '<span class="art"><canvas data-k="' + k + '"></canvas></span>'; }
  S.lid = function () {
    var w = work(L("lid_p", null, "h2") + '<div class="opts three"></div><div class="read"></div>');
    choices(w, [["t", L("lid_t"), ART("t")], ["l", L("lid_l"), ART("l")], ["o", L("lid_o"), ART("o")]], "l", function (k, ok) {
      var v = Heat.curve(Heat.pan(20 / st.n, { t: "tight", l: "loose", o: "open" }[k], true), R.h1 * 60)[R.h1 * 60]; S.lid.re = function () { $(".read", w).innerHTML = L("fill_after") + '<b class="' + (v > R.t1 ? "bad" : ok ? "good" : "") + '">' + Text.deg(v) + "</b><small>" + T("limit") + "</small>"; }; S.lid.re();
      say({ t: "lid_tight", l: "lid_ok", o: "lid_open" }[k], ok ? "good" : "again"); if (ok) nextBtn(w);
    }); S.lid.re = null; lidArt($$(".art canvas", w)); say("lid_q");
  };

  /* ---------- probe ---------- */
  function probeScreen(w, depth, o) {
    var cv = canvas(w, "canvas", function (W) { return W < 520 ? .66 : Math.min(.46, ($("#stage").clientHeight - 262) / W); }), sim = null, cover = o.cover, tip = { x: .16, y: -.5 }, val = null, tgt = null, reveal = 0, live = false, wiping = -1, held0 = 0, G = 0, gk = 0, k = 0, F = frames(Heat.pan(depth, "loose", true), 24, R.h1 * 3600 / 24); sim = F.s;
    function geo() { var W = cv.W, H = cv.H, pw = Math.min(W * (W < 520 ? .78 : .66), H * 1.7), cm = pw / 30, h = Math.max(depth, 4.6) * cm, x = (W - pw) / 2, y = H * .93 - h; return { x: x, y: y, w: pw, h: h, cm: cm, u: W / 760 }; }
    function where() { var g = geo(), px = tip.x * cv.W, py = tip.y * cv.H; tip.fx = (px - g.x) / g.w; tip.fy = (py - g.y) / g.h; var inn = tip.fx > -.01 && tip.fx < 1.01 && tip.fy > .02 && tip.fy < 1.02, ex = .5 * g.cm / g.w, ey = .5 / depth; return !inn ? "out" : (tip.fy > 1 - ey || tip.fx < ex || tip.fx > 1 - ex) ? "metal" : "in"; }
    function draw() {
      var c = cv.x, W = cv.W, H = cv.H, g = geo(), u = g.u, a = Math.min(23, Math.floor(k * 24)); c.clearRect(0, 0, W, H); c.fillStyle = "#1b2f57"; P.round(c, 0, 0, W, H, 10); c.fill(); c.fillStyle = "#101e3c"; c.fillRect(0, g.y + g.h + 8 * u, W, H);
      if (o.graph && !live && wiping < 0) Limits(c, W, g.y - 62 * u, { start: 21, now: k * R.h1, wait: true, round: 10 });
      var z = Math.max(u, .72); K().tub(c, g.x, g.y, g.w, g.h, u * .95, 1, function () { K().food(c, F, k * 24, g.x, g.y, g.w, g.h, reveal * P.lerp(.95, .55, P.clamp((40 - F.m[a + 1]) / 20, 0, 1)), 1.25); }, 0);
      if (reveal) K().bean(c, g.x + g.w / 2, g.y + g.h / 2, Math.min(74 * z, g.h * 1.25), F.m[a + 1], reveal, .8 * reveal);
      if (!live && wiping < 0) { c.save(); c.translate(g.x - 16 * u, g.y - 13 * u); c.rotate(-.045); var ln = g.w + 32 * u, lg = c.createLinearGradient(0, 0, ln, 0); [[0, "#8ea1b6"], [.15, "#eef4f9"], [.4, "#b4c2cf"], [.62, "#f2f6fa"], [1, "#8a9db2"]].forEach(function (q) { lg.addColorStop(q[0], q[1]); }); c.fillStyle = lg; P.round(c, 0, -11 * u, ln, 10 * u, 5 * u); c.fill(); P.round(c, ln / 2 - 28 * u, -19 * u, 56 * u, 8 * u, 4 * u); c.fill(); c.restore(); return; }
      var x = tip.x * W, y = tip.y * H, L = P.clamp((y - 112 * z) / .94, 26 * u, Math.max(150 * u, H * .42)), X = x + L * .34, Y = y - L * .94;
      if (G) { var up = P.ease(G) * (Y + 40 * z); y -= up; Y -= up; } if (G < 1) K().thermo(c, x, y, X, Y, .345, z, z * .85, val === null ? null : Text.deg(val).replace(/\s?C$/, ""));
      if (G) { c.save(); c.beginPath(); c.rect(0, 0, W, (g.y - 34 * u) * P.ease(G)); c.clip(); Limits(c, W, g.y - 34 * u, { start: 21, now: Math.max(.02, gk) * R.h1, line: o.graph, dots: [[R.h1, o.graph(R.h1), gk >= 1 ? true : undefined, 1]], round: 10 }); c.restore(); return; }
      c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 5 * z, 0, 7); c.fill(); if (wiping < 0) { c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 15 * z, 0, 7); c.stroke(); } else { var q2 = Math.abs(1 - (wiping * 2) % 2), wx = P.lerp(x, X, q2 * .8), wy = P.lerp(y, Y, q2 * .8); c.save(); c.translate(wx, wy); c.rotate(.345); c.fillStyle = "#dff1f7"; P.round(c, -24 * z, -17 * z, 48 * z, 34 * z, 9 * z); c.fill(); c.strokeStyle = "#8fc3d6"; c.lineWidth = 2.5 * z; c.beginPath(); c.moveTo(-16 * z, -6 * z); c.lineTo(15 * z, -3 * z); c.moveTo(-15 * z, 6 * z); c.lineTo(16 * z, 8 * z); c.stroke(); c.restore(); }
    }
    function read() { var e = $(".read", w), s = where(); if (!live) return; if (s === "out") e.innerHTML = "<span>" + T("probe_none") + "</span>"; else e.innerHTML = "<b>" + Text.deg(val) + "</b>" + (!settled() ? "<small>" + T("probe_wait", { n: secs() }) + "</small>" : "<small>" + T("limit") + "</small>"); var bu = $("#use", w); if (bu) bu.disabled = s === "out" || !settled(); }
    /* a real probe needs about 15 seconds. The lesson runs that clock six times faster. */
    function secs() { return Math.min(15, Math.floor((performance.now() - held0) * .006)); }
    function settled() { return secs() >= 15 && Math.abs(val - tgt) < .6; }
    function move(e) { held0 = performance.now(); var r = cv.c.getBoundingClientRect(); tip.x = P.clamp((e.clientX - r.left) / r.width, .04, .94); tip.y = P.clamp((e.clientY - r.top - (e.pointerType === "touch" ? 26 : 0)) / r.height, .05, .97); }
    var my = tok, down = false, last = performance.now(); (function loop() { if (my !== tok) return; cv.fit(); var n = performance.now(), d = (n - last) / 1000; last = n; if (live === true) { var s = where(); if (s === "out") { val = 21; tgt = 21; } else { tgt = s === "metal" ? sim.at(tip.fx, .97) * .4 + 2 * .6 : sim.at(tip.fx, tip.fy); val = val === null ? 21 : val + (tgt - val) * (1 - Math.exp(-d * 3.2)); } read(); } draw(); requestAnimationFrame(loop); })();
    cv.c.tabIndex = 0; cv.c.onpointerdown = function (e) { if (!live) return; if (lastSaid && lastSaid.cls === "again" && !Voice.current) ask(o.ask); down = true; cv.c.setPointerCapture(e.pointerId); move(e); }; cv.c.onpointermove = function (e) { if (down) move(e); }; cv.c.onpointerup = cv.c.onpointercancel = function () { down = false; };
    cv.c.onkeydown = function (e) { var m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (m && live) { e.preventDefault(); held0 = performance.now(); tip.x = P.clamp(tip.x + m[0], .04, .94); tip.y = P.clamp(tip.y + m[1], .05, .97); } };
    return { run: async function (ms) { var ok = await anim(ms, function (t) { k = t * .9999; o.tick && o.tick(t); }); return ok; }, start: function () { k = .9999; live = true; wiping = -1; held0 = performance.now(); tip.x = cv.W < 520 ? .06 : .09; tip.y = .66; }, wipe: async function () { k = .9999; val = null; tip.x = cv.W < 520 ? .06 : .09; tip.y = .66; wiping = 0; $(".read", w).innerHTML = "<span>" + T("probe_wipe") + "</span>"; var ok = await anim(2000, function (t) { wiping = t * 2; }); return ok; }, show: function () { return anim(700, function (t) { reveal = Math.max(reveal, t); }); }, judge: function () { var s = where(); return s === "metal" ? "metal" : sim.at(tip.fx, tip.fy) > sim.max() - Math.max(1.2, sim.max() * .09) ? "ok" : "edge"; }, settle: function (keep) { if (keep) tgt = val; else val = tgt = sim.max(); read(); live = "still"; }, plot: async function () { await wait(1500); if (!await anim(700, function (t) { G = t; })) return; if (await anim(1700, function (t) { gk = P.ease(t); })) { gk = 1; Voice.fx("click", .6); } }, now: function () { return val; }, value: function () { return sim.max(); }, stop: function () { live = "still"; } };
  }
  /* the learner's own chili, hour by hour */
  function mine() { var c = Heat.curve(Heat.pan(20 / st.n, "loose", true), (R.h1 + R.h2) * 60); return function (h) { var i = P.clamp(h * 60, 0, c.length - 1.001), a = Math.floor(i); return P.lerp(c[a], c[a + 1], i - a); }; }
  S.check = function () {
    var w = work('<h2>' + L("run_p") + '</h2><canvas></canvas><div class="read"><b>' + P.clock(21) + '</b></div><div class="row"><button class="go" id="run">' + L("run_go") + "</button></div>");
    var pr = probeScreen(w, 20 / st.n, { cover: true, ask: "probe_q", graph: mine(), tick: function (t) { $(".read", w).innerHTML = "<b>" + P.clock(21 + t * R.h1) + "</b>"; } });
    say("run_q"); $("#run", w).onclick = async function () {
      Voice.stop(); $(".row", w).innerHTML = ""; var my = tok; await pr.run(4600); if (my !== tok) return; Voice.fx("ding", .5); await wait(900); if (my !== tok) return; await pr.wipe(); if (my !== tok) return; $("h2", w).innerHTML = L("probe_p"); $(".row", w).innerHTML = '<button class="go" id="use">' + L("probe_go") + "</button>"; pr.start(); say("probe_q");
      $("#use", w).onclick = function () { Voice.fx("beep", .35); var j = pr.judge(); if (j !== "ok") { mark(false); if (j === "edge") pr.show(); say(j === "metal" ? "probe_metal" : "probe_edge", "again"); return; } mark(true); pr.settle(); pr.show(); pr.plot(); $("#use", w).parentNode.remove(); say("probe_ok", "good"); nextBtn(w); };
    };
  };
  S.walt = function () {
    /* first the habit: the probe was just in another pan. Not scored. */
    var w = work('<h2>' + L("first_p") + '</h2><canvas></canvas><div class="read"></div><div class="row"><button class="alt" id="fa">' + L("first_a") + '</button><button class="alt" id="fb">' + L("first_b") + "</button></div>"), pr = probeScreen(w, 12, { ask: "walt_q" }), my = tok; say("walt_q");
    $("#fa", w).onclick = function () { this.disabled = true; say("probe_dirty", "again"); };
    $("#fb", w).onclick = async function () {
      $(".row", w).innerHTML = ""; say("probe_clean", "good"); await pr.wipe(); if (my !== tok) return;
      $("h2", w).innerHTML = L("walt_p"); $(".row", w).innerHTML = '<button class="go" id="use">' + L("probe_go") + "</button>"; pr.start(); use();
    };
    function use() { $("#use", w).onclick = function () { Voice.fx("beep", .35); var j = pr.judge(); if (j !== "ok") { mark(false); say(j === "metal" ? "probe_metal" : "probe_edge", "again"); return; } mark(true); pr.settle(true); pr.show(); st.hot = Math.round(pr.now()); save(); $("#use", w).parentNode.remove(); nextBtn(w); say("walt_hot"); }; }
  };

  /* ---------- decide ---------- */
  S.decide = function () {
    var hot = Math.round(Heat.curve(Heat.pan(12, "loose", true), R.h1 * 60)[R.h1 * 60]), got = false; if (st.hot && Math.abs(st.hot - hot) < 6) hot = st.hot; var w = work(L("dec_p", { deg: hot, x: Text.deg(hot) }, "h2") + '<div class="opts"></div><div class="row"><button class="alt" id="dm">' + L("dec_open") + "</button></div>");
    $("#dm", w).onclick = function () { manual("missed"); };
    choices(w, [["b", L("dec_b")], ["c", L("dec_c")], ["a", L("dec_a")]], "c", function (k, ok) { if (!ok) { say(k === "a" ? "dec_heat" : "dec_ice", "again").then(function (r) { if (r && !got && st.step === "decide" && !man.classList.contains("open")) manual("missed"); }); return; } got = true; closeMan(); $("#dm", w) && $("#dm", w).parentNode.remove(); nextBtn(w); var my = tok; say("dec_ok", "good").then(function (r) { if (r && my === tok) say("dec_walt"); }); });
    say("walt_pity");
  };

  /* ---------- the second time limit: the graph from the explainer, with the learner's own line on it ---------- */
  S.night = function () {
    var w = work(L("night_p", null, "h2") + '<canvas></canvas><div class="opts three plain"></div>'), line = mine(), tot = R.h1 + R.h2, cv = canvas(w, "canvas", function (W) { return W < 520 ? .7 : Math.min(.37, ($("#stage").clientHeight - 250) / W); }), now = R.h1, big = 0, open = true, t4 = R.h1; while (t4 < tot && line(t4) > R.d0) t4 += 1 / 60;
    live(cv, function () { var c = cv.x; c.clearRect(0, 0, cv.W, cv.H); Limits(c, cv.W, cv.H, { start: 21, now: now, line: line, hideLast: open, big: big, dots: [[R.h1, line(R.h1), true], [t4, R.d0, true]] }); });
    choices(w, [25, 27, 29].map(function (h) { return ["h" + h, L("clock", { hr: h, clock: P.clock(h) })]; }), "h27", function (k, ok) {
      if (!ok) { say("night_no", "again"); return; } open = false; nextBtn(w); say("night_ok", "good"); var my = tok, hit = 0;
      (async function () { await wait(900); await anim(2600, function (t) { now = P.lerp(R.h1, tot, P.ease(t)); if (!hit && now >= t4) { hit = 1; Voice.fx("click", .6); } }); if (my !== tok) return; await wait(300); if (my !== tok) return; await anim(2400, function (t) { big = P.ease(t); }); })();
    }); say("night_q");
  };

  /* ---------- next day ---------- */
  var DISH = { soup: { pos: "4% 62%", rows: [[14, 60], [16, 17], [20, 4]], safe: true }, rice: { pos: "50% 62%", rows: [[14, 60], [16, 24], [20, 4]], safe: false }, gravy: { pos: "97% 36%", rows: [[14, "hot"], [16, null], [20, 4]], safe: false } };
  function logRows(d) { return d.rows.map(function (r) { return "<tr><td>" + P.clock(r[0]) + "</td><td" + (r[1] === null ? ' class="blank"' : "") + ">" + (r[1] === null ? T("log_blank") : r[1] === "hot" ? T("log_hot") : Text.deg(r[1])) + "</td></tr>"; }).join(""); }
  function dish(id) {
    S[id] = function () {
      var d = DISH[id], w = work('<div class="two"><div class="dish" style="--x:' + d.pos.split(" ")[0] + ";--y:" + d.pos.split(" ")[1] + '"></div><div class="paper"><h3>' + L(id) + "</h3>" + L("log_d") + "<table><thead><tr><th>" + L("log_time") + "</th><th>" + L("log_temp") + '</th></tr></thead><tbody></tbody></table></div></div><div class="row"><button class="alt" id="kp">' + L("keep") + '</button><button class="alt" id="ts">' + L("toss") + "</button></div>", { bg: "dawn_b" });
      S[id].re = function () { $("tbody", w).innerHTML = logRows(d); }; S[id].re();
      /* the log becomes the graph: does this food's line get past both posts in time? */
      function chart() {
        var a = d.rows, y0 = a[0][1] === "hot" ? R.d1 : a[0][1], y1 = a[1][1], y2 = a[2][1], ln = y1 === null ? function (h) { return P.lerp(y0, y2, h / 6); } : function (h) { var f = function (s) { return (1 - Math.exp(-2.1 * s)) / (1 - Math.exp(-2.1)); }; return h <= R.h1 ? P.lerp(y0, y1, f(h / R.h1)) : P.lerp(y1, y2, f((h - R.h1) / R.h2)); }, now = 0, el = $(".dish", w), c0 = document.createElement("canvas"); el.appendChild(c0); el.classList.add("lit");
        var cv = canvas(el), dots = y1 === null ? [[R.h1 + R.h2, y2, undefined, 1]] : [[R.h1, y1, y1 <= R.t1, 1], [R.h1 + R.h2, y2, true, 1]]; live(cv, function () { cv.x.clearRect(0, 0, cv.W, cv.H); Limits(cv.x, cv.W, cv.H, { start: a[0][0], now: now, line: ln, dots: dots, ask: y1 === null ? R.h1 : 0, round: 12 }); }); (async function () { await wait(500); await anim(2800, function (t) { now = P.ease(t) * (R.h1 + R.h2); }); })();
      }
      function ans(keep) { var ok = keep === d.safe; mark(ok); st.keep[id] = keep; save(); $("#kp", w).disabled = $("#ts", w).disabled = true; $(keep ? "#kp" : "#ts", w).style.cssText = "opacity:1;background:" + (ok ? "#1d4a44;border-color:#7cc48a" : "#472c3c;border-color:#e8795f"); say(id + (ok ? "_ok" : "_no"), ok ? "good" : "again"); var re = st.redo, b; delete st.redo; save(); chart(); if (!re && id !== "gravy") { nextBtn(w); return; } var out = ["rice", "gravy"].some(function (k) { return st.keep[k]; }); b = nextBtn(w, out && !re ? "see_end" : "next"); b.onclick = function () { go(out ? "call" : "q1"); }; }
      $("#kp", w).onclick = function () { ans(true); }; $("#ts", w).onclick = function () { ans(false); };
      var my = tok; if (id === "soup" && !st.redo) say("morn_in").then(function (r) { if (r && my === tok) say("soup_q"); }); else say(id + "_q");
    };
  }
  dish("soup"); dish("rice"); dish("gravy");

  S.end = function () {
    var bad = ["rice", "gravy"].filter(function (k) { return st.keep[k]; }), ok = !bad.length; lab.hidden = false; filmEl.hidden = true; $("#bar") && $("#bar").remove(); lab.className = "wide";
    lab.innerHTML = '<img class="bg pan-in" alt="" src="assets/img/' + (ok ? "good" : "phone_b") + '.webp">' + (ok ? "" : '<img class="bg pan-in" alt="" src="assets/img/phone_f.webp" style="object-position:76% 50%">') + '<div class="endcap"></div>'; $$(".bg", lab).forEach(function (b) { b.style.objectPosition = ok ? "42% 4%" : "76% 20%"; b.style.transformOrigin = "50% 0"; b.animate([{ transform: "scale(1.03)" }, { transform: "scale(1.1)" }], { duration: 14000, fill: "forwards", easing: "ease-out" }); }); labCtl();
    if (ok) Voice.song(true, .2); else Voice.fx("buzz", .5); var c = $(".endcap", lab); c.innerHTML = '<button class="go">' + L(ok ? "next" : "fix") + "</button>"; c.firstChild.onclick = function () { Voice.song(false); if (ok) go("done"); else { st.redo = 1; go(bad[0]); } };
    say(ok ? "end_good" : "end_bad", ok ? "good" : "again");
  };

  S.call = S.end;      // a dish that should have been thrown out went to supper: the phone rings again

  /* ---------- quiz ---------- */
  function quiz(id, n, opts, right, no, back) {
    S[id] = function () {
      var w = work('<div style="font:600 21px/1 var(--head);color:var(--amber);margin-bottom:8px">' + L("q_n", { n: n }) + '</div><h2 class="vq"></h2><div class="opts"></div><div class="row"></div>', { bg: "dawn_b" }); S[id].re = function () { $(".vq", w).textContent = Text.line(id + "_q"); }; S[id].re();
      choices(w, opts.map(function (k) { return [k, L(k, id === "q2" ? { hr: 14 + R.h1, clock: P.clock(14 + R.h1) } : null)]; }), right, function (k, ok) {
        var r = $(".row", w); if (ok) { r.remove(); say(id + "_ok", "good"); nextBtn(w, id === "q3" ? "see_end" : "next"); return; } r.innerHTML = '<button class="alt">' + L(back[0] === "film" ? "showfilm" : "showman") + "</button>"; r.firstChild.onclick = function () { back[0] === "film" ? clip(back[1]) : manual(back[1]); }; say(typeof no === "string" ? no : no[k], "again");
      });
      var my = tok; if (n === 1) say("quiz_in").then(function (r) { if (r && my === tok) say("q1_q"); }); else say(id + "_q");
    };
  }
  quiz("q1", 1, ["q1_b", "q1_a", "q1_c"], "q1_a", { q1_b: "q1_cold", q1_c: "q1_hot" }, ["film", "grow"]);
  quiz("q2", 2, ["q2_c", "q2_b", "q2_a"], "q2_a", { q2_c: "q2_low", q2_b: "q2_mid" }, ["film", "cross"]);
  quiz("q3", 3, ["q3_b", "q3_a", "q3_c"], "q3_b", "q3_no", ["man", "pans"]);

  S.done = function () {
    var a = SCORED.filter(function (k) { return st.first[k] === 1; }).length, b = SCORED.length; Track.done(Math.round(a / b * 100));
    var w = work('<div class="center">' + L(a >= b * .7 ? "done_t" : "done_low", null, "h1").replace("<h1", '<h1 class="big"') + "<p>" + L("done_s", { a: a, b: b }) + '</p><div class="dots">' + SCORED.map(function (k) { return "<i" + (st.first[k] === 1 ? ' class="a"' : "") + ' title="' + T(st.first[k] === 1 ? "first" : "tried") + '"></i>'; }).join("") + '</div><div class="row"><button class="go" id="pl">' + L("printlog") + '</button><button class="alt" id="om">' + L("openman") + '</button></div><div class="row"><button class="alt" id="rf">' + L("replayfilm") + '</button><button class="alt" id="ov">' + L("again") + "</button></div></div>", { bg: "supper_b" });
    $("#pl", w).onclick = function () { window.open("log.html?lang=" + Text.lang + (R.t1 !== Rules.base.t1 ? "&t1=" + R.t1 : ""), "_blank"); }; $("#om", w).onclick = function () { manual("steps"); }; $("#rf", w).onclick = function () { Voice.stop(); filmOver(); }; $("#ov", w).onclick = function () { st.first = {}; st.keep = {}; delete st.redo; go("watch"); };
    say("done", "good");
  };
  function filmOver() { film.over = false; filmEl.hidden = false; filmEl.className = "over"; use(story); var end = function () { filmEl.hidden = true; filmEl.className = ""; $("#bar") && $("#bar").remove(); labCtl(); }; function run(f, then) { use(f); bar(); film.onend = then; var on = film.onstate; film.onstate = function () { on(); $("#sk").onclick = function () { film.pause(); then(); }; }; film.play(0); } run(story, function () { run(how, end); }); }

  /* ---------- manual ---------- */
  function manHtml(id) { return "<h1>" + Text.pick(Text.M.title) + "</h1>" + Text.M.parts.map(function (p) { return '<section id="m-' + p.id + '"' + (p.id === id ? ' class="hit"' : "") + "><h2>" + Text.pick(p.h) + "</h2>" + p.p.map(function (x) { return "<p>" + Text.pick(x) + "</p>"; }).join("") + "</section>"; }).join(""); }
  function manual(id) { man.dataset.id = id || ""; $("#manb").innerHTML = manHtml(id); man.classList.add("open"); lab.classList.add("shift"); var e = id && $("#m-" + id); setTimeout(function () { if (e) $("#manb").scrollTop = e.offsetTop - $("#manb").offsetTop - 12; $("#manx").focus({ preventScroll: true }); }, 60); if (film.playing) { film.pause(); held = true; } }
  function closeMan(e) { man.classList.remove("open"); lab.classList.remove("shift"); if (e && held && !filmEl.hidden) film.play(undefined, film.to); held = false; }
  var HINT = { fill: "pans", load: "pans", lid: "pans", check: "probe", walt: "probe", decide: "missed", night: "steps", soup: "steps", rice: "missed", gravy: "missed", q1: "zone", q2: "steps", q3: "pans" };

  /* ---------- moving on ---------- */
  function go(step) { tok++; held = false; Voice.stop(); Voice.song(false); if (clip.end && film.over) clip.end(); film.playing && film.pause(); closeMan(); startEl.hidden = true; startEl.innerHTML = ""; document.body.classList.remove("starting"); sayEl.style.display = ""; document.body.classList.toggle("showing", step === "watch" || step === "how"); st.step = step; save(); tracker(); speaker("renee", ""); sayEl.classList.remove("talk"); lastSaid = null; S[step](); }
  function setLang(l) {
    if (Text.lang === l) return; Text.lang = l; document.documentElement.lang = l; save(); $$("#langs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === l); }); document.title = T("title"); tracker(); relabel(document);
    if (!startEl.hidden) { start(); return; } var f = S[st.step]; if (f && f.re) f.re(); if (man.classList.contains("open")) manual(man.dataset.id);
    [story, how].forEach(function (f) { if (f !== film || filmEl.hidden) { f.relang(); } });
    if (!filmEl.hidden) { var over = film.over, id; film.relang(); if (over) film.to = film.at.filter(function (o) { return film.t >= o.a && film.t < o.b; })[0].b - .4; film.ontime(film.t); film.onstate(); } else { if (lastSaid) { var x = lastSaid; if (Voice.current) say(x.id, x.cls); else speaker(Text.VO[x.id][0], Text.line(x.id), x.cls); sayEl.classList.toggle("talk", !!Voice.current); } labCtl(); }
  }
  function start() {
    var mid = saved.step && saved.step !== "watch" && saved.step !== "done"; use(story); film.render(1.2); document.body.classList.add("starting"); startEl.hidden = false; startEl.innerHTML = '<div class="in"><h1>' + T("title") + '</h1><p class="sub">' + T("sub") + '</p><div class="row" style="justify-content:flex-start"><button class="go" id="s1">' + T(mid ? "resume" : "start") + "</button>" + (mid ? '<button class="alt" id="s2">' + T("again") + "</button>" : "") + "</div><small>" + T("about") + "<br>" + T("label") + " " + T("simnote") + (Text.lang === "fr" ? "<br>" + T("draftfr") : "") + "</small></div>";
    $("#s1").onclick = function () { if (!mid) { st.first = {}; st.keep = {}; } go(mid ? saved.step : "watch"); }; if (mid) $("#s2").onclick = function () { st.first = {}; st.keep = {}; go("watch"); }; sayEl.style.display = "none"; film.size(); film.render(1.2); speaker("renee", ""); sayEl.classList.remove("talk"); ctl("");
  }
  function box(F) { var d = document.createElement("div"); d.className = "reel"; filmEl.appendChild(d); var f = new F(d); f.box = d; f.size(); f.ontime = null; return f; }
  how = box(Explain); story = box(Film); use(story); how.hold = function () { return story.playing; }; how.ready.then(function () { setTimeout(how.warm, 250); });
  $("#bman").onclick = function () { man.classList.contains("open") ? closeMan(1) : manual(HINT[st.step]); }; $("#manx").onclick = function () { closeMan(1); };
  $("#bsnd").onclick = function () { Voice.muted = !Voice.muted; this.setAttribute("aria-pressed", !Voice.muted); $(".w", this).toggleAttribute("hidden", Voice.muted); $(".x", this).toggleAttribute("hidden", !Voice.muted); }; $("#bsnd").setAttribute("aria-label", T("sound"));
  $("#bcc").onclick = function () { var off = document.body.classList.toggle("nocc"); this.setAttribute("aria-pressed", !off); this.style.opacity = off ? .5 : 1; }; $$("#langs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === Text.lang); b.onclick = function () { setLang(b.dataset.l); }; });
  addEventListener("keydown", function (e) { if (e.key === "Escape") closeMan(1); if (e.key === " " && !filmEl.hidden && startEl.hidden && !/BUTTON|INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); $("#pp") && $("#pp").click(); } });
  addEventListener("resize", function () { film.size(); if (!filmEl.hidden) film.render(film.t); frameFn && frameFn(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && film.playing) film.pause(); });
  document.documentElement.lang = Text.lang; document.title = T("title"); relabel(document); tracker();
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 40px 'Barlow Condensed'"), document.fonts.load("20px 'Source Sans 3'")]) : Promise.resolve()).then(function () { start(); if (q.go && S[q.go]) { st.first = {}; go(q.go); } });
  window.Lesson = { get film() { return film; }, story: story, how: how, use: use, state: st, go: go, lang: setLang, manual: manual, manHtml: manHtml };
})();
