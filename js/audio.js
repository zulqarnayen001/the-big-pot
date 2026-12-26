/* Voices, music and small sounds. A line keeps its own clock, so captions and pictures move at the right speed even with the sound off. */
(function () {
  "use strict";
  var cache = {}, cur = null, muted = false, music = null, songs = {}, unlocked = false;
  function file(lang, id) {                       // the clip for this line, or null when its figure has no recording yet
    var R = Rules.now, B = Rules.base, says = Text.says(id), odd = says.filter(function (k) { return R[k] !== B[k]; });
    if (!odd.length) return id;
    if (odd.length === 1 && odd[0] === "t1" && R.t1 === 21 && Clips[lang][id + "@21"]) return id + "@21";
    return null;
  }
  function info(lang, id) {
    var f = file(lang, id), c = f && Clips[lang][f];
    if (c) return { f: f.replace("@", "_"), d: c[0], s: c[1] };
    var ref = Clips[lang][id]; if (ref) return { f: null, d: ref[0], s: ref[1] };
    var n = Text.line(id).split(/\s+/).length; return { f: null, d: Math.max(1.4, n / 2.6), s: [0] };
  }
  function el(lang, f) { var k = lang + "/" + f; if (!cache[k]) { cache[k] = new Audio("assets/audio/" + k + ".mp3"); cache[k].preload = "auto"; } return cache[k]; }
  function sentences(t) { return t.match(/[^.?!]+[.?!]+["»]?\s*|[^.?!]+$/g).map(function (x) { return x.trim(); }); }
  /* The words on screen at second t of a line. Short lines show whole; long ones change with the voice. */
  function caption(id, t) {
    var L = Text.lang, all = Text.line(id), i = info(L, id), p = sentences(all);
    if (all.length < 118 || p.length !== i.s.length) return all;
    var g = [], a = "", st = 0;
    p.forEach(function (x, k) { if (a && (a + " " + x).length > 112) { g.push([st, a]); a = ""; st = i.s[k]; } a = a ? a + " " + x : x; });
    g.push([st, a]); var out = g[0][1]; g.forEach(function (q) { if (t >= q[0] - .08) out = q[1]; }); return out;
  }
  function stop() { if (cur) { var c = cur; cur = null; cancelAnimationFrame(c.raf); clearInterval(c.iv); if (c.a) { try { c.a.pause(); } catch (e) { } } c.done(false); } }
  /* Say a line. onTick(seconds) runs while it plays. Resolves true at the end, false if something cut it off. */
  function say(id, onTick) {
    stop();
    return new Promise(function (res) {
      var L = Text.lang, i = info(L, id), a = i.f ? el(L, i.f) : null, t0 = performance.now(), me = { a: a, done: res, id: id }; cur = me;
      if (a) { a.currentTime = 0; a.muted = muted; var p = a.play(); if (p) p.then(function () { unlocked = true; }).catch(function () { }); }
      function tick() {
        if (cur !== me) return; var t = (performance.now() - t0) / 1000;
        if (a && !a.paused && a.currentTime > 0) { t = a.currentTime; t0 = performance.now() - t * 1000; }
        onTick && onTick(t, i.d); if (t >= i.d - .02) { cancelAnimationFrame(me.raf); clearInterval(me.iv); cur = null; res(true); }
      }
      me.iv = setInterval(tick, 60); tick();
    });
  }
  function song(on, vol, name) {                  // the story and the explainer each have their own music
    if (on || !music) { var k = name || "music"; if (!songs[k]) { songs[k] = new Audio("assets/audio/" + k + ".mp3"); songs[k].preload = "auto"; songs[k].volume = 0; } if (music && music !== songs[k]) { clearInterval(music._iv); music.pause(); music.volume = 0; } music = songs[k]; }
    music.muted = muted; music._to = on ? (vol || .2) : 0; if (on && music.paused) music.play().catch(function () { });
    clearInterval(music._iv); music._iv = setInterval(function () { var d = music._to - music.volume; if (Math.abs(d) < .012) { music.volume = music._to; clearInterval(music._iv); if (!music._to) music.pause(); } else music.volume = Math.max(0, Math.min(1, music.volume + d * .18)); }, 60);
    return music;
  }
  var pool = {};                                  // small sounds are loaded once, then reused
  function ready(n) { if (!pool[n]) { pool[n] = new Audio("assets/audio/fx/" + n + ".mp3"); pool[n].preload = "auto"; } return pool[n]; }
  function fx(n, v) { if (muted) return; var a = ready(n); if (!a.paused && !a.ended) a = a.cloneNode(); a.volume = v === undefined ? .5 : v; try { a.currentTime = 0; } catch (e) { } a.play().catch(function () { }); return a; }
  window.Voice = {
    say: say, stop: stop, info: info, file: file, el: el, caption: caption, song: song, fx: fx, ready: ready, get current() { return cur && cur.id; },
    get muted() { return muted; }, set muted(v) { muted = !!v; if (cur && cur.a) cur.a.muted = muted; if (music) music.muted = muted; Object.keys(cache).forEach(function (k) { cache[k].muted = muted; }); }
  };
})();
