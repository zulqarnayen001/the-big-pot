/* SCORM 1.2 when an LMS is there, browser storage when it isn't. */
(function () {
  "use strict";
  var api = null, KEY = "bigpot.state", t0 = Date.now(), finished = false;
  function find(w) { var n = 0; try { while (w && n++ < 12) { if (w.API) return w.API; if (w === w.parent) break; w = w.parent; } } catch (e) { } return null; }
  try { api = find(window) || (window.opener ? find(window.opener) : null); } catch (e) { }
  if (api) { try { if (String(api.LMSInitialize("")) === "false") api = null; else if (/^(not attempted|)$/.test(api.LMSGetValue("cmi.core.lesson_status"))) { api.LMSSetValue("cmi.core.lesson_status", "incomplete"); api.LMSCommit(""); } } catch (e) { api = null; } }
  function time() { var s = Math.floor((Date.now() - t0) / 1000), p = function (n) { return (n < 10 ? "0" : "") + n; }; return "00" + p(Math.floor(s / 3600)).slice(-2) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(s % 60); }
  window.Track = {
    lms: !!api,
    load: function () { var s = ""; try { s = api ? api.LMSGetValue("cmi.suspend_data") : localStorage.getItem(KEY); } catch (e) { } try { return JSON.parse(s || "null"); } catch (e) { return null; } },
    save: function (st) { var s = JSON.stringify(st); try { if (api) { api.LMSSetValue("cmi.suspend_data", s); api.LMSSetValue("cmi.core.lesson_location", st.step || ""); api.LMSCommit(""); } else localStorage.setItem(KEY, s); } catch (e) { } },
    done: function (score) { if (!api) return; try { api.LMSSetValue("cmi.core.score.min", "0"); api.LMSSetValue("cmi.core.score.max", "100"); api.LMSSetValue("cmi.core.score.raw", String(score)); api.LMSSetValue("cmi.core.lesson_status", "completed"); api.LMSCommit(""); } catch (e) { } },
    clear: function () { try { api ? api.LMSSetValue("cmi.suspend_data", "") : localStorage.removeItem(KEY); } catch (e) { } }
  };
  function bye() { if (finished || !api) return; finished = true; try { api.LMSSetValue("cmi.core.session_time", time()); api.LMSSetValue("cmi.core.exit", "suspend"); api.LMSCommit(""); api.LMSFinish(""); } catch (e) { } }
  addEventListener("pagehide", bye); addEventListener("beforeunload", bye);
})();
