/* iTechie arcade - shared helpers for every game page.
   GM.best(id)                -> saved best (number) or null
   GM.record(id, v, lower)    -> true when v is a new best (lower = smaller is better, e.g. times)
   GM.over(title, text, btn, cb, isNew)  overlay inside .gm-stage;  GM.hide()
   GM.setBest(id, fmt, lower) writes "best: X" into #gm-best
   GM.swipe(el, cb)           cb("up"|"down"|"left"|"right")
   Scores stay in this browser only (localStorage "itg-best"). */
(function () {
  "use strict";
  var KEY = "itg-best";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var GM = window.GM = {};
  GM.best = function (id) { var b = load()[id]; return b && typeof b.v === "number" ? b.v : null; };
  GM.record = function (id, v, lower) {
    var all = load(), cur = all[id] && all[id].v;
    var better = typeof cur !== "number" || (lower ? v < cur : v > cur);
    all[id] = { v: better ? v : cur, plays: ((all[id] && all[id].plays) || 0) + 1, at: Date.now() };
    save(all); return better;
  };
  GM.setBest = function (id, fmt) {
    var el = document.getElementById("gm-best"), b = GM.best(id);
    if (el) el.innerHTML = "best: <b>" + (b === null ? "&mdash;" : (fmt ? fmt(b) : b)) + "</b>";
  };
  GM.time = function (s) { s = Math.round(s); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); };
  var ov = null;
  function overlay() {
    if (ov) return ov;
    var st = document.querySelector(".gm-stage");
    ov = document.createElement("div"); ov.className = "gm-over";
    st.appendChild(ov); return ov;
  }
  GM.over = function (title, text, btn, cb, isNew) {
    var o = overlay();
    o.innerHTML = "<h2></h2>" + (text ? "<p></p>" : "") + (isNew ? '<p class="gm-new">New best score!</p>' : "") + (btn ? '<button class="gm-btn" type="button"></button>' : "");
    o.querySelector("h2").textContent = title;
    if (text) o.querySelector("p").textContent = text;
    if (btn) { var b = o.querySelector("button"); b.textContent = btn; b.onclick = function (e) { e.stopPropagation(); GM.hide(); if (cb) cb(); }; setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (x) {} }, 30); }
    o.classList.add("on");
  };
  GM.hide = function () { if (ov) ov.classList.remove("on"); };
  window.addEventListener("keydown", function (e) {   // Space / Enter press the overlay button (start, play again...)
    if (!GM.shown() || (e.key !== " " && e.key !== "Enter")) return;
    var b = ov.querySelector("button"); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); b.click();
  }, true);
  GM.shown = function () { return !!(ov && ov.classList.contains("on")); };
  GM.swipe = function (el, cb) {
    var sx = 0, sy = 0, on = false;
    el.addEventListener("touchstart", function (e) { var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; on = true; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (!on) return; on = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    }, { passive: true });
  };
  GM.keys = function (map) {      // map: { "ArrowUp": fn, ... }; prevents page scroll for handled keys
    window.addEventListener("keydown", function (e) {
      var f = map[e.key] || map[e.key.toLowerCase()]; if (!f) return;
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      e.preventDefault(); f(e);
    });
  };
  GM.fit = function (cv, w, h) {  // crisp canvas at logical size w x h, scaled by CSS to fit
    var r = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * r); cv.height = Math.round(h * r);
    cv.style.width = w + "px"; cv.style.aspectRatio = w + " / " + h;
    var cx = cv.getContext("2d"); cx.setTransform(r, 0, 0, r, 0, 0); return cx;
  };
  GM.pos = function (cv, e, w, h) {  // pointer position in logical canvas units
    var b = cv.getBoundingClientRect();
    return [(e.clientX - b.left) * w / b.width, (e.clientY - b.top) * h / b.height];
  };
  GM.rnd = function (n) { return Math.floor(Math.random() * n); };
  GM.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  GM.C = { bg: "#04060a", panel: "#0d1014", line: "rgba(0,240,255,0.16)", lineS: "rgba(0,240,255,0.45)", text: "#d5e1e8", bright: "#f2f7fa", muted: "#7d8c97", cyan: "#00f0ff", yellow: "#fcee0a", red: "#ff003c", green: "#00ff66", mono: '"Fira Code", ui-monospace, monospace', head: '"Orbitron", "Rajdhani", sans-serif' };
})();
