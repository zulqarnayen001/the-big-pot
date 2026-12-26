/* The lesson: start, film, activities, ending, quiz, finish. One question on each screen. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var P = Paint, C = P.C, R = Rules.now, T = Text.t, lab = $("#lab"), filmEl = $("#film"), sayEl = $("#say"), man = $("#man"), startEl = $("#start");
  var saved = Track.load() || {}, st = { step: saved.step || "watch", n: saved.n >= 6 && saved.n <= 8 ? saved.n : 7, first: saved.first || {}, keep: saved.keep || {}, lang: saved.lang || "en" };
  var q = {}; location.search.slice(1).split("&").forEach(function (p) { var k = p.split("="); q[k[0]] = k[1]; });
  Text.lang = q.lang === "fr" || q.lang === "en" ? q.lang : st.lang;
  var ORDER = ["watch", "fill", "load", "lid", "check", "walt", "decide", "soup", "rice", "gravy", "end", "q1", "q2", "q3", "done"];
  var GROUPS = [["s_watch", ["watch"]], ["s_fill", ["fill"]], ["s_load", ["load", "lid"]], ["s_check", ["check", "walt"]], ["s_decide", ["decide"]], ["s_morning", ["soup", "rice", "gravy", "end"]], ["s_quiz", ["q1", "q2", "q3"]]];
  var SCORED = ["fill", "load", "lid", "check", "walt", "decide", "soup", "rice", "gravy", "q1", "q2", "q3"];
  var tok = 0, film, frameFn = null, lastSaid = null, held = false;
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
    lab.innerHTML = '<img class="bg soft" alt="" src="assets/img/' + (o.bg || "kitchen") + '.webp"><div class="cast"></div><div class="work">' + html + "</div>"; if (f) { $(".cast", lab).dataset.f = f; $(".cast", lab).innerHTML = '<img alt="" style="animation:none" src="assets/img/' + f + '.webp">'; } labCtl(); return $(".work", lab);
  }
  function nextBtn(w, key) { var r = $(".row.end", w) || w.appendChild(Object.assign(document.createElement("div"), { className: "row end" })); r.innerHTML = '<button class="go" id="nx">' + L(key || "next") + "</button>"; var b = $("#nx", r); b.onclick = function () { go(ORDER[ORDER.indexOf(st.step) + 1]); }; b.focus({ preventScroll: true }); b.scrollIntoView({ block: "nearest" }); return b; }
  function mark(ok) { if (st.first[st.step] === undefined) st.first[st.step] = ok ? 1 : 0; save(); }
  function canvas(w, sel, ratio) {
    var c = $(sel || "canvas", w), x = c.getContext("2d"), o = { c: c, x: x }; o.fit = function () { var W = c.clientWidth || 600, H = ratio ? W * (typeof ratio === "function" ? ratio(W) : ratio) : c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (Math.abs(o.W - W) < 1 && Math.abs(o.H - H) < 1) return; o.W = W; o.H = H; c.width = W * d; c.height = H * d; if (ratio) c.style.height = H + "px"; x.setTransform(d, 0, 0, d, 0, 0); }; o.fit(); return o;
  }
  function anim(ms, fn) { var my = tok; return new Promise(function (r) { var t0 = performance.now(); (function f() { if (my !== tok) return r(false); var k = Math.min(1, (performance.now() - t0) / ms); fn(k); k < 1 ? requestAnimationFrame(f) : r(true); })(); }); }

  /* drawing a pan from the side */
  function steel(c, x, y, w, h, u) { var g = c.createLinearGradient(x - 8 * u, 0, x + w + 8 * u, 0);[[0, "#77828f"], [.1, "#d9dfe6"], [.26, "#a4aebc"], [.45, "#eceff3"], [.62, "#8f9aa9"], [.84, "#cdd4dc"], [1, "#727d8b"]].forEach(function (s) { g.addColorStop(s[0], s[1]); }); c.fillStyle = g; P.round(c, x - 9 * u, y, w + 18 * u, h + 10 * u, [2, 2, 9 * u, 9 * u]); c.fill(); }
  function rim(c, x, y, w, u) { c.fillStyle = "#eef1f4"; P.round(c, x - 20 * u, y - 5 * u, w + 40 * u, 9 * u, 4 * u); c.fill(); c.fillStyle = "#8995a5"; c.fillRect(x - 17 * u, y + 2 * u, w + 34 * u, 2 * u); }
  function chili(c, x, y, w, h, u, seed) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = "#93301f"; c.fillRect(x, y, w, h); for (var i = 0; i < w * h / (190 * u * u); i++) { var a = P.rnd(i + seed), b = P.rnd(i + seed + 333), k = P.rnd(i + seed + 77); c.fillStyle = k < .4 ? "#5e1b14" : k < .62 ? "#c04a28" : k < .8 ? "#7a2318" : k < .9 ? "#d8893c" : "#4f7a37"; c.beginPath(); c.ellipse(x + a * w, y + b * h, (4 + k * 6) * u, (3 + k * 2.6) * u, P.rnd(i * 3 + seed + 51) * 3.1, 0, 7); c.fill(); } c.fillStyle = "rgba(255,190,120,.35)"; c.fillRect(x, y, w, 3 * u); c.restore(); }
  function frames(o, steps, secs) { var s = Heat.make(o), a = [Float32Array.from(s.T)], m = [s.max()]; for (var i = 0; i < steps; i++) { s.step(secs); a.push(Float32Array.from(s.T)); m.push(s.max()); } return { s: s, a: a, m: m, nx: s.nx, ny: s.ny }; }

  var S = {};
  /* ---------- film ---------- */
  S.watch = function () {
    lab.hidden = true; filmEl.hidden = false; filmEl.className = ""; document.body.classList.add("showing"); film.size(); bar(); film.onend = function () { if (st.step === "watch") go("fill"); }; film.play(0);
  };
  function bar() {
    if (!$("#bar")) { var b = document.createElement("button"); b.id = "bar"; b.setAttribute("aria-label", T("s_watch")); b.innerHTML = "<b></b>"; $("#stage").appendChild(b); b.onclick = function (e) { var r = b.getBoundingClientRect(), a = film.from || 0; if (film.over) return; film.seek((e.clientX - r.left) / r.width * film.len); }; }
    film.ontime = function (t) { var b = $("#bar b"); if (b) b.style.width = t / film.len * 100 + "%"; var c = film.captionAt(t); if (c) speaker(c.who, c.text); else { sayEl.classList.remove("talk"); if (!film.playing) speaker("renee", ""); } };
    film.onstate = function () { ctl('<button class="tb" id="pp" aria-label="' + T(film.playing ? "pause" : "play") + '">' + icon(film.playing ? "pause" : "play") + "</button>" + (film.over ? "" : '<button class="tb" id="sk">' + L("skip") + "</button>")); $("#pp").onclick = function () { film.playing ? film.pause() : film.play(undefined, film.to); }; if ($("#sk")) $("#sk").onclick = function () { film.pause(); go("fill"); }; };
  }
  /* show one part of the film over a question, then come back */
  function clip(id) {
    var o = film.shot(id); Voice.stop(); film.over = true; filmEl.hidden = false; filmEl.className = "over"; film.size(); bar();
    var b = document.createElement("div"); b.className = "endcap clip"; b.innerHTML = '<button class="go">' + L("back") + "</button>"; $("#stage").appendChild(b);
    function end() { film.pause(); film.over = false; film.onend = null; filmEl.hidden = true; filmEl.className = ""; b.remove(); $("#bar") && $("#bar").remove(); labCtl(); speaker("renee", ""); sayEl.classList.remove("talk"); }
    b.firstChild.onclick = end; film.onend = function () { }; film.play(id === "rule" ? o.a + o.L[1] - .5 : o.a + .3, o.b - .3); clip.end = end;
  }

  /* ---------- fill ---------- */
  S.fill = function () {
    var w = work(L("fill_p", null, "h2") + '<canvas></canvas><div class="read"></div><div class="row"><div class="step"><button id="less" aria-label="' + T("fewer") + '">−</button><b></b><button id="more" aria-label="' + T("more") + '">+</button><span></span></div><button class="go" id="pour">' + L("fill_go") + '</button><span class="row end" style="margin:0"></span></div>');
    var n = 3, cv = canvas(w, "canvas", function (W) { return W < 520 ? .62 : .335; }), level = 0, F = null, k = 0, busy = false, shown = null;
    function depth() { return 20 / n; }
    function draw() {
      var c = cv.x, W = cv.W, H = cv.H, rows = n > 4 ? 2 : 1, m1 = rows === 2 ? Math.ceil(n / 2) : n, cols = Math.max(n === 1 ? 2 : 2.35, m1 * 1.06 + .1), u = W / 760, pw = Math.min(W / cols * .78, rows === 2 ? W * .22 : W), cm = pw / 30; c.clearRect(0, 0, W, H);
      var per = rows === 2 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n], i = 0;
      per.forEach(function (m, r) { var y1 = rows === 2 ? H * (r ? .92 : .45) : Math.min(H * .9, H * .5 + depth() * cm * .5 + 26 * u); c.fillStyle = "#2b4375"; P.round(c, W * .02, y1 + 1 * u, W * .96, 9 * u, 4 * u); c.fill(); for (var j = 0; j < m; j++, i++) { var h = depth() * cm, x = W / 2 + (j - (m - 1) / 2) * (W / cols) - pw / 2, y = y1 - h - 8 * u; steel(c, x, y - 6 * u, pw, h + 6 * u, u); c.fillStyle = "#26334c"; c.fillRect(x, y, pw, h); var lh = h * level; if (level > 0) { if (F) { var a = Math.floor(k * 24), b = Math.min(24, a + 1); c.save(); c.beginPath(); c.rect(x, y1 - 8 * u - lh, pw, lh); c.clip(); P.heat(c, F.a[a], F.nx, F.ny, x, y1 - 8 * u - lh, pw, lh, F.a[b], k * 24 - a); c.restore(); } else chili(c, x, y1 - 8 * u - lh, pw, lh, u * .8, i * 9); } rim(c, x, y - 6 * u, pw, u); if (!i) { var bx = x + pw * .5; c.strokeStyle = C.amber; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(bx - 9 * u, y + 2 * u); c.lineTo(bx + 9 * u, y + 2 * u); c.moveTo(bx, y + 2 * u); c.lineTo(bx, y1 - 9 * u); c.moveTo(bx - 9 * u, y1 - 9 * u); c.lineTo(bx + 9 * u, y1 - 9 * u); c.stroke(); } } });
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
    S.fill.re = label; label(); draw(); frameFn = function () { cv.fit(); draw(); }; say("fill_q");
  };

  /* ---------- load ---------- */
  var SH = [.232, .428], SX = [.075, .29, .505, .72], SW = .205;
  S.load = function () {
    var w = work(L("load_p", null, "h2") + '<div class="scene"><img alt="" src="assets/img/cooler.webp"><div class="box" style="left:9%;width:23%;top:51%;height:10.500%;background:linear-gradient(#5d87b0,#3e6592)"></div><div class="box" style="left:35%;width:27%;top:49%;height:12.500%;background:linear-gradient(#d9a24a,#b77c2c)"></div><div class="box" style="left:66%;width:24%;top:52.500%;height:9%;background:linear-gradient(#6f9d7c,#4c7a5b)"></div><canvas></canvas></div><div class="row"><button class="go" id="door">' + L("load_go") + "</button></div>");
    var sc = $(".scene", w), n = st.n, at = [], sel = null, slots = [], pans = [], cv = canvas(sc), done = false, hp = Math.max(.042, .185 / n), wp = .165;
    for (var i = 0; i < 8; i++) { var b = document.createElement("button"); b.className = "slot"; b.style.left = SX[i % 4] * 100 + "%"; b.style.width = SW * 100 + "%"; b.style.top = (SH[i / 4 | 0] - (i < 4 ? .10 : .165)) * 100 + "%"; b.style.height = (i < 4 ? 10 : 16.5) + "%"; b.setAttribute("aria-label", (i < 4 ? 1 : 2) + "-" + (i % 4 + 1)); b.dataset.i = i; b.onclick = function () { if (sel !== null) { put(sel, +this.dataset.i); pick(null); } }; sc.appendChild(b); slots.push(b); }
    for (i = 0; i < n; i++) (function (i) {
      at[i] = i < n - 4 ? i : 5; var p = document.createElement("button"); p.className = "pan"; p.style.width = wp * 100 + "%"; p.style.height = hp * 100 + "%"; p.setAttribute("aria-label", (Text.lang === "fr" ? "Bac " : "Pan ") + (i + 1)); sc.appendChild(p); pans.push(p); var d = null;
      p.onpointerdown = function (e) { if (done) return; p.setPointerCapture(e.pointerId); var r = p.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, m: false }; };
      p.onpointermove = function (e) { if (!d) return; if (!d.m && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return; d.m = true; p.classList.add("drag"); sc.classList.add("dragging"); var r = sc.getBoundingClientRect(); p.style.left = (e.clientX - r.left - d.dx) / r.width * 100 + "%"; p.style.top = (e.clientY - r.top - d.dy) / r.height * 100 + "%"; };
      p.onpointerup = p.onpointercancel = function (e) { if (!d) return; var m = d.m; d = null; p.classList.remove("drag"); sc.classList.remove("dragging"); if (!m) { p._tap = true; if (sel !== null && sel !== i && at[sel] !== at[i]) { put(sel, at[i]); pick(null); } else pick(sel === i ? null : i); return; } var r = sc.getBoundingClientRect(), a = p.getBoundingClientRect(), x = (a.left + a.width / 2 - r.left) / r.width, y = (a.bottom - r.top) / r.height, best = 0, bd = 9; for (var s = 0; s < 8; s++) { var D = Math.hypot(SX[s % 4] + SW / 2 - x, (SH[s / 4 | 0] - y) * 1.2); if (D < bd) { bd = D; best = s; } } put(i, best); };
      p.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(sel === i ? null : i); } };
    })(i);
    function pick(i) { sel = i; pans.forEach(function (p, k) { p.classList.toggle("sel", k === i); }); sc.classList.toggle("picking", i !== null); }
    function put(i, s) { at[i] = -1; at[i] = s; Voice.fx("pan", .3); lay(); ask("load_q"); }
    function lay() { var c = [0, 0, 0, 0, 0, 0, 0, 0]; pans.forEach(function (p, i) { var s = at[i]; p.classList.remove("hot"); p.style.left = (SX[s % 4] + (SW - wp) / 2) * 100 + "%"; p.style.top = (SH[s / 4 | 0] - hp * (c[s] + 1)) * 100 + "%"; p.style.zIndex = 3 + c[s]; c[s]++; }); }
    lay(); var t0 = performance.now(), my = tok; (function air() { if (my !== tok) return; cv.fit(); var c = cv.x, W = cv.W, H = cv.H, t = (performance.now() - t0) / 1000; c.clearRect(0, 0, W, H); c.lineCap = "round"; for (var i = 0; i < 34; i++) { var a = (t * (.13 + P.rnd(i) * .1) * (done ? 1.8 : 1) + P.rnd(i + 5)) % 1, sx = (P.rnd(i + 9) - .5), x = W * (.5 + sx * (.3 + a * .75)), y = H * (.12 + a * .55), l = W * .03; c.strokeStyle = "rgba(225,244,255," + .55 * Math.sin(a * 3.14) + ")"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sx * l * 2, y + l * .5, x + sx * l * 3 + Math.sin(t + i) * 4, y + l); c.stroke(); } requestAnimationFrame(air); })();
    $("#door", w).onclick = function () { pick(null); var c = {}, bad = false; at.forEach(function (s) { c[s] = (c[s] || 0) + 1; }); pans.forEach(function (p, i) { if (c[at[i]] > 1) { bad = true; p.classList.add("hot"); } }); if (bad) { mark(false); say("load_bad", "again"); return; } mark(true); done = true; Voice.fx("door", .5); $("#door", w).parentNode.remove(); say("load_ok", "good"); nextBtn(w); };
    say("load_q");
  };

  /* ---------- cover ---------- */
  function panSvg(k) {
    var lid = k === "t" ? '<rect x="18" y="34" width="164" height="11" rx="4" fill="#e9edf1"/><rect x="84" y="26" width="32" height="8" rx="4" fill="#aeb8c5"/>' : k === "l" ? '<g transform="rotate(-9 24 40)"><rect x="20" y="30" width="164" height="10" rx="4" fill="#e9edf1"/><rect x="86" y="22" width="32" height="8" rx="4" fill="#aeb8c5"/></g>' : "";
    var heat = k === "t" ? '<g stroke="#ff9a55" stroke-width="4" fill="none" opacity=".9"><path d="M60 84q8-9 0-18M100 84q8-9 0-18M140 84q8-9 0-18"/></g>' : k === "l" ? '<g stroke="#ff9a55" stroke-width="4" fill="none"><path d="M150 38q8-9 0-18q-8-8 0-16M172 40q8-9 0-18q-8-8 0-14"/></g>' : '<g stroke="#ff9a55" stroke-width="4" fill="none"><path d="M60 38q8-9 0-18q-8-8 0-16M100 38q8-9 0-18q-8-8 0-16M140 38q8-9 0-18q-8-8 0-16"/></g>';
    return '<svg viewBox="0 0 200 104" aria-hidden="true"><path d="M24 48h152l-6 44a8 8 0 0 1-8 6H38a8 8 0 0 1-8-6z" fill="#9aa6b5"/><path d="M34 54h132l-5 33H39z" fill="#93301f"/><g fill="#5e1b14"><circle cx="52" cy="66" r="5"/><circle cx="88" cy="76" r="5"/><circle cx="126" cy="64" r="5"/><circle cx="148" cy="78" r="4"/></g><g fill="#d8893c"><circle cx="70" cy="70" r="3.500"/><circle cx="108" cy="66" r="3.500"/><circle cx="138" cy="72" r="3"/></g><rect x="18" y="45" width="164" height="6" rx="3" fill="#cfd6de"/>' + heat + lid + "</svg>";
  }
  function choices(w, opts, right, on) {        // opts: [[key, html], ...]. Wrong ones stay marked, and the learner tries again.
    var box = $(".opts", w); box.innerHTML = opts.map(function (o) { return '<button class="opt" data-k="' + o[0] + '"><i></i>' + (o[2] || "") + o[1] + "</button>"; }).join("");
    $$(".opt", box).forEach(function (b) { b.onclick = function () { var ok = b.dataset.k === right; b.classList.add(ok ? "yes" : "no"); $("i", b).textContent = ok ? "✓" : "✕"; b.disabled = true; mark(ok); if (ok) $$(".opt", box).forEach(function (o) { o.disabled = true; if (o !== b) o.classList.add("off"); }); on(b.dataset.k, ok); }; });
  }
  S.lid = function () {
    var w = work(L("lid_p", null, "h2") + '<div class="opts three"></div><div class="read"></div>');
    choices(w, [["t", L("lid_t"), panSvg("t")], ["l", L("lid_l"), panSvg("l")], ["o", L("lid_o"), panSvg("o")]], "l", function (k, ok) {
      var v = Heat.curve(Heat.pan(20 / st.n, { t: "tight", l: "loose", o: "open" }[k], true), R.h1 * 60)[R.h1 * 60]; S.lid.re = function () { $(".read", w).innerHTML = L("fill_after") + '<b class="' + (v > R.t1 ? "bad" : ok ? "good" : "") + '">' + Text.deg(v) + "</b><small>" + T("limit") + "</small>"; }; S.lid.re();
      say({ t: "lid_tight", l: "lid_ok", o: "lid_open" }[k], ok ? "good" : "again"); if (ok) nextBtn(w);
    }); S.lid.re = null; say("lid_q");
  };

  /* ---------- probe ---------- */
  function probeScreen(w, depth, o) {
    var cv = canvas(w, "canvas", function (W) { return W < 520 ? .66 : Math.min(.46, ($("#stage").clientHeight - 262) / W); }), sim = null, cover = o.cover, tip = { x: .16, y: -.5 }, val = null, tgt = null, reveal = 0, live = false, wiping = -1, held0 = 0, k = 0, F = frames(Heat.pan(depth, "loose", true), 24, R.h1 * 3600 / 24); sim = F.s;
    function geo() { var W = cv.W, H = cv.H, pw = Math.min(W * (W < 520 ? .78 : .66), H * 1.7), cm = pw / 30, h = Math.max(depth, 4.6) * cm, x = (W - pw) / 2, y = H * .93 - h; return { x: x, y: y, w: pw, h: h, cm: cm, u: W / 760 }; }
    function where() { var g = geo(), px = tip.x * cv.W, py = tip.y * cv.H; tip.fx = (px - g.x) / g.w; tip.fy = (py - g.y) / g.h; var inn = tip.fx > -.01 && tip.fx < 1.01 && tip.fy > .02 && tip.fy < 1.02, ex = .5 * g.cm / g.w, ey = .5 / depth; return !inn ? "out" : (tip.fy > 1 - ey || tip.fx < ex || tip.fx > 1 - ex) ? "metal" : "in"; }
    function draw() {
      var c = cv.x, W = cv.W, H = cv.H, g = geo(), u = g.u, a = Math.min(23, Math.floor(k * 24)); c.clearRect(0, 0, W, H); c.fillStyle = "#1b2f57"; P.round(c, 0, 0, W, H, 10); c.fill(); c.fillStyle = "#101e3c"; c.fillRect(0, g.y + g.h + 8 * u, W, H);
      steel(c, g.x, g.y - 12 * u, g.w, g.h + 12 * u, u * 1.1); c.fillStyle = "#26334c"; c.fillRect(g.x, g.y - 12 * u, g.w, g.h + 12 * u); chili(c, g.x, g.y, g.w, g.h, u * 1.15, 4); if (reveal) { c.save(); c.globalAlpha = reveal * .88; P.heat(c, F.a[a], F.nx, F.ny, g.x, g.y, g.w, g.h, F.a[a + 1], k * 24 - a); c.restore(); }
      rim(c, g.x, g.y - 12 * u, g.w, u * 1.1); if (!live && wiping < 0) { c.save(); c.translate(g.x - 14 * u, g.y - 14 * u); c.rotate(-.05); c.fillStyle = "#e4e9ee"; P.round(c, 0, -12 * u, g.w + 30 * u, 11 * u, 5 * u); c.fill(); c.fillStyle = "#a4afbd"; P.round(c, g.w / 2 - 20 * u, -22 * u, 60 * u, 10 * u, 5 * u); c.fill(); c.restore(); return; }
      var x = tip.x * W, y = tip.y * H, L = P.clamp((y - 112 * Math.max(u, .72)) / .94, 26 * u, Math.max(150 * u, H * .42)), X = x + L * .34, Y = y - L * .94; c.lineCap = "round"; c.strokeStyle = "#0b1630"; c.lineWidth = 9 * Math.max(u, .7); c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); c.strokeStyle = "#f3f5f8"; c.lineWidth = 5 * Math.max(u, .7); c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke();
      var z = Math.max(u, .72); c.save(); c.translate(X, Y); c.rotate(.345); c.fillStyle = C.amber; P.round(c, -34 * z, -104 * z, 68 * z, 108 * z, 16 * z); c.fill(); c.fillStyle = "#dcebc8"; P.round(c, -27 * z, -94 * z, 54 * z, 40 * z, 6 * z); c.fill(); if (val !== null) P.txt(c, Text.deg(val).replace(/\s?C$/, ""), 0, -64 * z, 31 * z, "#17270f", "center"); c.fillStyle = "#b97d14"; c.beginPath(); c.arc(0, -28 * z, 9 * z, 0, 7); c.fill(); c.restore(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 5 * z, 0, 7); c.fill(); if (wiping < 0) { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 15 * z, 0, 7); c.stroke(); } else { var q2 = Math.abs(1 - (wiping * 2) % 2), wx = P.lerp(x, X, q2 * .8), wy = P.lerp(y, Y, q2 * .8); c.save(); c.translate(wx, wy); c.rotate(.345); c.fillStyle = "#dff1f7"; P.round(c, -24 * z, -17 * z, 48 * z, 34 * z, 9 * z); c.fill(); c.strokeStyle = "#8fc3d6"; c.lineWidth = 2.5 * z; c.beginPath(); c.moveTo(-16 * z, -6 * z); c.lineTo(15 * z, -3 * z); c.moveTo(-15 * z, 6 * z); c.lineTo(16 * z, 8 * z); c.stroke(); c.restore(); }
    }
    function read() { var e = $(".read", w), s = where(); if (!live) return; if (s === "out") e.innerHTML = "<span>" + T("probe_none") + "</span>"; else e.innerHTML = "<b>" + Text.deg(val) + "</b>" + (!settled() ? "<small>" + T("probe_wait", { n: secs() }) + "</small>" : "<small>" + T("limit") + "</small>"); var bu = $("#use", w); if (bu) bu.disabled = s === "out" || !settled(); }
    /* a real probe needs about 15 seconds. The lesson runs that clock six times faster. */
    function secs() { return Math.min(15, Math.floor((performance.now() - held0) * .006)); }
    function settled() { return secs() >= 15 && Math.abs(val - tgt) < .6; }
    function move(e) { held0 = performance.now(); var r = cv.c.getBoundingClientRect(); tip.x = P.clamp((e.clientX - r.left) / r.width, .04, .94); tip.y = P.clamp((e.clientY - r.top - (e.pointerType === "touch" ? 26 : 0)) / r.height, .05, .97); }
    var my = tok, down = false, last = performance.now(); (function loop() { if (my !== tok) return; cv.fit(); var n = performance.now(), d = (n - last) / 1000; last = n; if (live) { var s = where(); if (s === "out") { val = 21; tgt = 21; } else { tgt = s === "metal" ? sim.at(tip.fx, .97) * .4 + 2 * .6 : sim.at(tip.fx, tip.fy); val = val === null ? 21 : val + (tgt - val) * (1 - Math.exp(-d * 3.2)); } read(); } draw(); requestAnimationFrame(loop); })();
    cv.c.tabIndex = 0; cv.c.onpointerdown = function (e) { if (!live) return; if (lastSaid && lastSaid.cls === "again" && !Voice.current) ask(o.ask); down = true; cv.c.setPointerCapture(e.pointerId); move(e); }; cv.c.onpointermove = function (e) { if (down) move(e); }; cv.c.onpointerup = cv.c.onpointercancel = function () { down = false; };
    cv.c.onkeydown = function (e) { var m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (m && live) { e.preventDefault(); held0 = performance.now(); tip.x = P.clamp(tip.x + m[0], .04, .94); tip.y = P.clamp(tip.y + m[1], .05, .97); } };
    return { run: async function (ms) { var ok = await anim(ms, function (t) { k = t * .9999; o.tick && o.tick(t); }); return ok; }, start: function () { k = .9999; live = true; wiping = -1; held0 = performance.now(); tip.x = cv.W < 520 ? .06 : .09; tip.y = .66; }, wipe: async function () { k = .9999; val = null; tip.x = cv.W < 520 ? .06 : .09; tip.y = .66; wiping = 0; $(".read", w).innerHTML = "<span>" + T("probe_wipe") + "</span>"; var ok = await anim(2000, function (t) { wiping = t * 2; }); return ok; }, show: function () { return anim(700, function (t) { reveal = Math.max(reveal, t); }); }, judge: function () { var s = where(); return s === "metal" ? "metal" : sim.at(tip.fx, tip.fy) > sim.max() - Math.max(1.2, sim.max() * .09) ? "ok" : "edge"; }, value: function () { return sim.max(); }, stop: function () { live = "still"; } };
  }
  S.check = function () {
    var w = work('<h2>' + L("run_p") + '</h2><canvas></canvas><div class="read"><b>' + P.clock(21) + '</b></div><div class="row"><button class="go" id="run">' + L("run_go") + "</button></div>");
    var pr = probeScreen(w, 20 / st.n, { cover: true, ask: "probe_q", tick: function (t) { $(".read", w).innerHTML = "<b>" + P.clock(21 + t * R.h1) + "</b>"; } });
    say("run_q"); $("#run", w).onclick = async function () {
      Voice.stop(); $(".row", w).innerHTML = ""; var my = tok; await pr.run(3600); if (my !== tok) return; Voice.fx("ding", .5); await pr.wipe(); if (my !== tok) return; $("h2", w).innerHTML = L("probe_p"); $(".row", w).innerHTML = '<button class="go" id="use">' + L("probe_go") + "</button>"; pr.start(); say("probe_q");
      $("#use", w).onclick = function () { Voice.fx("beep", .35); var j = pr.judge(); if (j !== "ok") { mark(false); if (j === "edge") pr.show(); say(j === "metal" ? "probe_metal" : "probe_edge", "again"); return; } mark(true); pr.show(); $("#use", w).parentNode.remove(); say("probe_ok", "good"); nextBtn(w); };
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
    function use() { $("#use", w).onclick = function () { Voice.fx("beep", .35); var j = pr.judge(); if (j !== "ok") { mark(false); say(j === "metal" ? "probe_metal" : "probe_edge", "again"); return; } mark(true); pr.show(); st.hot = Math.round(pr.value()); save(); $("#use", w).parentNode.remove(); nextBtn(w); say("walt_hot"); }; }
  };

  /* ---------- decide ---------- */
  S.decide = function () {
    var hot = Math.round(Heat.curve(Heat.pan(12, "loose", true), R.h1 * 60)[R.h1 * 60]), got = false, w = work(L("dec_p", { deg: hot, x: Text.deg(hot) }, "h2") + '<div class="opts"></div><div class="row"><button class="alt" id="dm">' + L("dec_open") + "</button></div>");
    $("#dm", w).onclick = function () { manual("missed"); };
    choices(w, [["b", L("dec_b")], ["c", L("dec_c")], ["a", L("dec_a")]], "c", function (k, ok) { if (!ok) { say(k === "a" ? "dec_heat" : "dec_ice", "again").then(function (r) { if (r && !got && st.step === "decide" && !man.classList.contains("open")) manual("missed"); }); return; } got = true; closeMan(); $("#dm", w) && $("#dm", w).parentNode.remove(); nextBtn(w); var my = tok; say("dec_ok", "good").then(function (r) { if (r && my === tok) say("dec_walt"); }); });
    say("walt_pity");
  };

  /* ---------- next day ---------- */
  var DISH = { soup: { pos: "4% 62%", rows: [[14, 60], [16, 17], [20, 4]], safe: true }, rice: { pos: "50% 62%", rows: [[14, 60], [16, 24], [20, 4]], safe: false }, gravy: { pos: "97% 36%", rows: [[14, "hot"], [16, null], [20, 4]], safe: false } };
  function logRows(d) { return d.rows.map(function (r) { return "<tr><td>" + P.clock(r[0]) + "</td><td" + (r[1] === null ? ' class="blank"' : "") + ">" + (r[1] === null ? T("log_blank") : r[1] === "hot" ? T("log_hot") : Text.deg(r[1])) + "</td></tr>"; }).join(""); }
  function dish(id) {
    S[id] = function () {
      var d = DISH[id], w = work('<div class="two"><div class="dish" style="--x:' + d.pos.split(" ")[0] + ";--y:" + d.pos.split(" ")[1] + '"></div><div class="paper"><h3>' + L(id) + "</h3>" + L("log_d") + "<table><thead><tr><th>" + L("log_time") + "</th><th>" + L("log_temp") + '</th></tr></thead><tbody></tbody></table></div></div><div class="row"><button class="alt" id="kp">' + L("keep") + '</button><button class="alt" id="ts">' + L("toss") + "</button></div>");
      S[id].re = function () { $("tbody", w).innerHTML = logRows(d); }; S[id].re();
      function ans(keep) { var ok = keep === d.safe; mark(ok); st.keep[id] = keep; save(); $("#kp", w).disabled = $("#ts", w).disabled = true; $(keep ? "#kp" : "#ts", w).style.cssText = "opacity:1;background:" + (ok ? "#1d4a44;border-color:#7cc48a" : "#472c3c;border-color:#e8795f"); say(id + (ok ? "_ok" : "_no"), ok ? "good" : "again"); if (st.redo) { delete st.redo; var b = nextBtn(w, "see_end"); b.onclick = function () { go("end"); }; } else nextBtn(w, id === "gravy" ? "see_end" : "next"); }
      $("#kp", w).onclick = function () { ans(true); }; $("#ts", w).onclick = function () { ans(false); };
      var my = tok; if (id === "soup" && !st.redo) say("morn_in").then(function (r) { if (r && my === tok) say("soup_q"); }); else say(id + "_q");
    };
  }
  dish("soup"); dish("rice"); dish("gravy");

  S.end = function () {
    var bad = ["rice", "gravy"].filter(function (k) { return st.keep[k]; }), ok = !bad.length; lab.hidden = false; filmEl.hidden = true; $("#bar") && $("#bar").remove(); lab.className = "wide";
    lab.innerHTML = '<img class="bg pan-in" alt="" src="assets/img/' + (ok ? "good" : "phone_b") + '.webp">' + (ok ? "" : '<img class="bg pan-in" alt="" src="assets/img/phone_f.webp" style="object-position:76% 50%">') + '<div class="endcap"></div>'; $$(".bg", lab).forEach(function (b) { b.style.objectPosition = ok ? "42% 4%" : "76% 20%"; b.style.transformOrigin = "50% 0"; b.animate([{ transform: "scale(1.03)" }, { transform: "scale(1.1)" }], { duration: 14000, fill: "forwards", easing: "ease-out" }); }); labCtl();
    if (ok) Voice.song(true, .2); else Voice.fx("buzz", .5); var c = $(".endcap", lab); c.innerHTML = '<button class="go">' + L(ok ? "next" : "fix") + "</button>"; c.firstChild.onclick = function () { Voice.song(false); if (ok) go("q1"); else { st.redo = 1; go(bad[0]); } };
    say(ok ? "end_good" : "end_bad", ok ? "good" : "again");
  };

  /* ---------- quiz ---------- */
  function quiz(id, n, opts, right, no, back) {
    S[id] = function () {
      var w = work('<div style="font:600 21px/1 var(--head);color:var(--amber);margin-bottom:8px">' + L("q_n", { n: n }) + '</div><h2 class="vq"></h2><div class="opts"></div><div class="row"></div>'); S[id].re = function () { $(".vq", w).textContent = Text.line(id + "_q"); }; S[id].re();
      choices(w, opts.map(function (k) { return [k, L(k, id === "q2" ? { hr: 14 + R.h1, clock: P.clock(14 + R.h1) } : null)]; }), right, function (k, ok) {
        var r = $(".row", w); if (ok) { r.remove(); say(id + "_ok", "good"); nextBtn(w); return; } r.innerHTML = '<button class="alt">' + L(back[0] === "film" ? "showfilm" : "showman") + "</button>"; r.firstChild.onclick = function () { back[0] === "film" ? clip(back[1]) : manual(back[1]); }; say(no, "again");
      });
      var my = tok; if (n === 1) say("quiz_in").then(function (r) { if (r && my === tok) say("q1_q"); }); else say(id + "_q");
    };
  }
  quiz("q1", 1, ["q1_b", "q1_a", "q1_c"], "q1_a", "f07", ["film", "cut"]);
  quiz("q2", 2, ["q2_c", "q2_b", "q2_a"], "q2_a", "f18", ["film", "rule"]);
  quiz("q3", 3, ["q3_b", "q3_a", "q3_c"], "q3_b", "q3_no", ["man", "pans"]);

  S.done = function () {
    var a = SCORED.filter(function (k) { return st.first[k] === 1; }).length, b = SCORED.length; Track.done(Math.round(a / b * 100));
    var w = work('<div class="center">' + L(a >= b * .7 ? "done_t" : "done_low", null, "h1").replace("<h1", '<h1 class="big"') + "<p>" + L("done_s", { a: a, b: b }) + '</p><div class="dots">' + SCORED.map(function (k) { return "<i" + (st.first[k] === 1 ? ' class="a"' : "") + ' title="' + T(st.first[k] === 1 ? "first" : "tried") + '"></i>'; }).join("") + '</div><div class="row"><button class="go" id="pl">' + L("printlog") + '</button><button class="alt" id="om">' + L("openman") + '</button></div><div class="row"><button class="alt" id="rf">' + L("replayfilm") + '</button><button class="alt" id="ov">' + L("again") + "</button></div></div>", {});
    $("#pl", w).onclick = function () { window.open("log.html?lang=" + Text.lang + (R.t1 !== Rules.base.t1 ? "&t1=" + R.t1 : ""), "_blank"); }; $("#om", w).onclick = function () { manual("steps"); }; $("#rf", w).onclick = function () { Voice.stop(); filmOver(); }; $("#ov", w).onclick = function () { st.first = {}; st.keep = {}; delete st.redo; go("watch"); };
    say("done", "good");
  };
  function filmOver() { film.over = false; filmEl.hidden = false; filmEl.className = "over"; film.size(); bar(); film.onend = function () { filmEl.hidden = true; filmEl.className = ""; $("#bar") && $("#bar").remove(); labCtl(); }; film.play(0); var sk = $("#sk"); film.onstate(); $("#sk").onclick = function () { film.pause(); film.onend(); }; }

  /* ---------- manual ---------- */
  function manHtml(id) { return "<h1>" + Text.pick(Text.M.title) + "</h1>" + Text.M.parts.map(function (p) { return '<section id="m-' + p.id + '"' + (p.id === id ? ' class="hit"' : "") + "><h2>" + Text.pick(p.h) + "</h2>" + p.p.map(function (x) { return "<p>" + Text.pick(x) + "</p>"; }).join("") + "</section>"; }).join(""); }
  function manual(id) { man.dataset.id = id || ""; $("#manb").innerHTML = manHtml(id); man.classList.add("open"); lab.classList.add("shift"); var e = id && $("#m-" + id); setTimeout(function () { if (e) $("#manb").scrollTop = e.offsetTop - $("#manb").offsetTop - 12; $("#manx").focus({ preventScroll: true }); }, 60); if (film.playing) { film.pause(); held = true; } }
  function closeMan(e) { man.classList.remove("open"); lab.classList.remove("shift"); if (e && held && !filmEl.hidden) film.play(undefined, film.to); held = false; }
  var HINT = { fill: "pans", load: "pans", lid: "pans", check: "probe", walt: "probe", decide: "missed", soup: "steps", rice: "missed", gravy: "missed", q1: "zone", q2: "steps", q3: "pans" };

  /* ---------- moving on ---------- */
  function go(step) { tok++; held = false; Voice.stop(); Voice.song(false); if (clip.end && film.over) clip.end(); film.playing && film.pause(); closeMan(); startEl.hidden = true; startEl.innerHTML = ""; document.body.classList.remove("starting"); sayEl.style.display = ""; document.body.classList.toggle("showing", step === "watch"); st.step = step; save(); tracker(); speaker("renee", ""); sayEl.classList.remove("talk"); lastSaid = null; S[step](); }
  function setLang(l) {
    if (Text.lang === l) return; Text.lang = l; document.documentElement.lang = l; save(); $$("#langs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === l); }); document.title = T("title"); tracker(); relabel(document);
    if (!startEl.hidden) { start(); return; } var f = S[st.step]; if (f && f.re) f.re(); if (man.classList.contains("open")) manual(man.dataset.id);
    if (!filmEl.hidden) { var over = film.over, id; film.relang(); if (over) film.to = film.at.filter(function (o) { return film.t >= o.a && film.t < o.b; })[0].b - .3; film.ontime(film.t); film.onstate(); } else { film.relang(); if (lastSaid) { var x = lastSaid; if (Voice.current) say(x.id, x.cls); else speaker(Text.VO[x.id][0], Text.line(x.id), x.cls); sayEl.classList.toggle("talk", !!Voice.current); } labCtl(); }
  }
  function start() {
    var mid = saved.step && saved.step !== "watch" && saved.step !== "done"; film.render(1.2); document.body.classList.add("starting"); startEl.hidden = false; startEl.innerHTML = '<div class="in"><h1>' + T("title") + '</h1><p class="sub">' + T("sub") + '</p><div class="row" style="justify-content:flex-start"><button class="go" id="s1">' + T(mid ? "resume" : "start") + "</button>" + (mid ? '<button class="alt" id="s2">' + T("again") + "</button>" : "") + "</div><small>" + T("about") + "<br>" + T("label") + " " + T("simnote") + (Text.lang === "fr" ? "<br>" + T("draftfr") : "") + "</small></div>";
    $("#s1").onclick = function () { if (!mid) { st.first = {}; st.keep = {}; } go(mid ? saved.step : "watch"); }; if (mid) $("#s2").onclick = function () { st.first = {}; st.keep = {}; go("watch"); }; sayEl.style.display = "none"; film.size(); film.render(1.2); speaker("renee", ""); sayEl.classList.remove("talk"); ctl("");
  }
  film = new Film(filmEl); film.size(); film.ontime = null;
  $("#bman").onclick = function () { man.classList.contains("open") ? closeMan(1) : manual(HINT[st.step]); }; $("#manx").onclick = function () { closeMan(1); };
  $("#bsnd").onclick = function () { Voice.muted = !Voice.muted; this.setAttribute("aria-pressed", !Voice.muted); $(".w", this).toggleAttribute("hidden", Voice.muted); $(".x", this).toggleAttribute("hidden", !Voice.muted); }; $("#bsnd").setAttribute("aria-label", T("sound"));
  $("#bcc").onclick = function () { var off = document.body.classList.toggle("nocc"); this.setAttribute("aria-pressed", !off); this.style.opacity = off ? .5 : 1; }; $$("#langs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === Text.lang); b.onclick = function () { setLang(b.dataset.l); }; });
  addEventListener("keydown", function (e) { if (e.key === "Escape") closeMan(1); if (e.key === " " && !filmEl.hidden && startEl.hidden && !/BUTTON|INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); $("#pp") && $("#pp").click(); } });
  addEventListener("resize", function () { film.size(); if (!filmEl.hidden) film.render(film.t); frameFn && frameFn(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && film.playing) film.pause(); });
  document.documentElement.lang = Text.lang; document.title = T("title"); relabel(document); tracker();
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 40px 'Barlow Condensed'"), document.fonts.load("20px 'Source Sans 3'")]) : Promise.resolve()).then(function () { start(); if (q.go && S[q.go]) { st.first = {}; go(q.go); } });
  window.Lesson = { film: film, state: st, go: go, lang: setLang, manual: manual, manHtml: manHtml };
})();
