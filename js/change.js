/* "What a rule change would take": reads the lesson's own word list and finds every line that uses the chosen figure. Nothing here is typed by hand. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, B = Rules.base, R = Rules.now = Object.assign({}, B), KEY = "t1";
  var F = { t1: ["First cooling target", "°C", 10, 30], h1: ["Hours to the first target", " h", 2, 4], h2: ["Hours to the second check", " h", 2, 8], d0: ["Cold food limit", "°C", 0, 8], d1: ["Hot food limit", "°C", 54, 66], depth: ["Deepest pan", " cm", 3, 10], re: ["Reheating temperature", "°C", 65, 85] };
  var NAME = { limit: "Activities: pass mark", dec_a: "Decision: an answer", q1_a: "Quiz question 1", q1_b: "Quiz question 1", q1_c: "Quiz question 1", q2_a: "Quiz question 2", q2_c: "Quiz question 2", c_hours: "Explainer video: on screen", c_more: "Explainer video: on screen" };
  var used = function (s) { return new RegExp("\\{" + KEY + "c?\\}").test(s) || (KEY === "h1" && /\{clock\}/.test(s)); }, clk = function (h, l) { return l === "fr" ? 14 + h + "\u00a0h" : 2 + h + ":00 pm"; };
  function mk(s, l) {                                  // the line with old and new figures side by side
    Text.lang = l; var deg = l === "fr" ? "\u00a0°C" : "°C", ch = R[KEY] !== B[KEY]; s = s.replace("{clock}", KEY !== "h1" ? clk(R.h1, l) : ch ? "\u0001" + clk(B.h1, l) + "\u0002" + clk(R.h1, l) + "\u0003" : "\u0004" + clk(B.h1, l) + "\u0003").replace(/\{n\}/g, "{" + (KEY === "h2" ? "h2" : "h1") + "}");
    var out = s.replace(new RegExp("\\{" + KEY + "(c?)\\}", "g"), function (m, c) { var u = c ? deg : ""; return ch ? "\u0001" + B[KEY] + u + "\u0002" + R[KEY] + u + "\u0003" : "\u0004" + B[KEY] + u + "\u0003"; });
    return Text.fill(out).replace(/\u0001/g, "<mark><s>").replace(/\u0002/g, "</s><b>").replace(/\u0004/g, "<mark><b>").replace(/\u0003/g, "</b></mark>");
  }
  function clip(id, l) { var c = Clips[l], says = Text.says(id).filter(function (k) { return R[k] !== B[k]; }); if (!says.length) return { ok: id }; if (says.length === 1 && c[id + "@" + R[says[0]]]) return { ok: id + "@" + R[says[0]], alt: 1 }; return { ok: "" }; }
  var au = null;
  function rows() {
    var h = "", places = 0, voice = 0, need = 0, chg = R[KEY] !== B[KEY];
    function row(w, a, b, x, y) { h += "<tr><td>" + w + '</td><td lang="en" data-h="English">' + a + (x || "") + '</td><td lang="fr" data-h="French (draft)">' + b + (y || "") + "</td></tr>"; }
    Object.keys(Text.VO).forEach(function (id) {
      var v = Text.VO[id]; if (!used(v[1])) return; voice++;
      var cell = ["en", "fr"].map(function (l) { var c = clip(id, l); if (!c.ok) need++; return '<div class="voice">' + (c.ok ? '<button class="alt" data-clip="' + l + "|" + c.ok + '">Hear it</button>' + (c.alt ? "<i>New recording</i>" : "") : "<em>Record this line again</em>") + "</div>"; });
      row("Voice and caption: " + (/^x/.test(id) ? "explainer video" : /^f/.test(id) ? "story" : /^q/.test(id) ? "quiz" : "activity"), mk(v[1], "en"), mk(v[2], "fr"), cell[0], cell[1]);
    });
    Object.keys(Text.T).forEach(function (k) { var t = Text.T[k]; if (k === "c_hours" ? KEY === "h1" : k === "c_more" ? KEY === "h2" : used(t[0])) { places++; row(NAME[k] || "Activity", mk(t[0], "en"), mk(t[1], "fr")); } });
    Text.M.parts.forEach(function (p) { p.p.forEach(function (x) { if (used(x[0])) { places++; row("Manual: " + p.h[0].charAt(0).toLowerCase() + p.h[0].slice(1), mk(x[0], "en"), mk(x[1], "fr")); } }); });
    if (/^(t1|h1|h2|d0|d1)$/.test(KEY)) { places++; var u = /^h/.test(KEY) ? "" : "c", L = { t1: ["First check: {t1c} or lower", "Première vérification\u00a0: {t1c} ou moins"], h1: ["within {h1} hours", "dans les {h1} heures"], h2: ["within {h2} more hours", "dans les {h2} heures qui suivent"], d0: ["Second check: {d0c} or lower", "Deuxième vérification\u00a0: {d0c} ou moins"], d1: ["Time it reached {d1c}", "Heure où l'aliment a atteint {d1c}"] }[KEY]; row("Printed cooling log", mk(L[0], "en"), mk(L[1], "fr")); }
    Text.lang = "en"; $("#tb").innerHTML = h; var tot = (places + voice) * 2;
    $("#n1").textContent = chg ? tot + " lines have to change, across two languages" : "This number shows in " + tot + " lines, in two languages";
    $("#n2").textContent = !chg ? "The explainer video, the activities, the quiz answers and the printed log all read it from the same list." : need ? "No picture has to be redrawn. " + need + " short voice clip" + (need > 1 ? "s say" : " says") + " the old number, so " + (need > 1 ? "those need" : "it needs") + " a narrator again." : voice ? "No picture has to be redrawn. I recorded the voice clips that say this number again, and the rest of the narration stayed as it was." : "No picture has to be redrawn, and no voice clip says this number.";
    document.querySelectorAll("[data-clip]").forEach(function (b) { b.onclick = function () { var c = b.dataset.clip.split("|"); if (au) au.pause(); au = new Audio("assets/audio/" + c[0] + "/" + c[1].replace("@", "_") + ".mp3"); au.play(); }; });
  }
  function draw() {
    var c = $("#g"), W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; var x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); Text.lang = "en";
    Paint.graph(x, W, H, { a: 1, p1: 1, p2: 1, g1: 1, g2: 1, miss: 0, tall: 1 });
  }
  function all() {
    var f = F[KEY]; $("#val").textContent = R[KEY] + f[1]; $("#dn").disabled = R[KEY] <= f[2]; $("#up").disabled = R[KEY] >= f[3]; $("#eds").hidden = KEY !== "t1"; document.querySelectorAll("#eds button").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.v === R.t1); });
    var play = R[KEY] === B[KEY] || (KEY === "t1" && R.t1 === Rules.editions.qc.t1); $("#go").hidden = !play; $("#pv").hidden = play; $("#go").href = "lesson.html" + (R[KEY] === B[KEY] ? "" : "?t1=" + R.t1); rows(); draw();
  }
  $("#which").innerHTML = Object.keys(F).map(function (k) { return '<option value="' + k + '">' + F[k][0] + "</option>"; }).join("");
  $("#which").onchange = function () { Object.assign(R, B); KEY = this.value; all(); };
  $("#dn").onclick = function () { R[KEY]--; all(); }; $("#up").onclick = function () { R[KEY]++; all(); };
  document.querySelectorAll("#eds button").forEach(function (b) { b.onclick = function () { R.t1 = +b.dataset.v; all(); }; });
  addEventListener("resize", draw); (document.fonts ? document.fonts.load("600 30px 'Barlow Condensed'") : Promise.resolve()).then(all); window.Change = { set: function (k, v) { KEY = k; $("#which").value = k; Object.assign(R, B); R[k] = v; all(); } };
})();
