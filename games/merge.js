/* Merge 2048 - slide & merge tiles on a 4x4 grid. Animated slides, one-step undo, keep playing past 2048. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, W, T, G = 10, N = 4;
  var grid, score, prev, won, busy = false, pops = {};
  var PAL = { 2: ["#16222c", "#d5e1e8"], 4: ["#1e3242", "#d5e1e8"], 8: ["#00525a", "#f2f7fa"], 16: ["#007680", "#f2f7fa"], 32: ["#00a0ae", "#04060a"], 64: ["#00f0ff", "#04060a"],
    128: ["#b9d400", "#04060a"], 256: ["#fcee0a", "#04060a"], 512: ["#ffb000", "#04060a"], 1024: ["#ff6a00", "#04060a"], 2048: ["#ff003c", "#f2f7fa"] };
  function pal(v) { return PAL[v] || ["#c76bff", "#04060a"]; }
  function size() { var avail = Math.min(480, document.querySelector(".gm-stage").clientWidth - 2); W = avail; T = (W - G * (N + 1)) / N; cx = GM.fit(cv, W, W); }
  function empty() { var e = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!grid[r][c]) e.push([r, c]); return e; }
  function spawn() { var e = empty(); if (!e.length) return; var p = e[GM.rnd(e.length)]; grid[p[0]][p[1]] = Math.random() < 0.9 ? 2 : 4; pops[p[0] + "," + p[1]] = "new"; }
  function start() { grid = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; score = 0; prev = null; won = false; pops = {}; GM.hide(); spawn(); spawn(); stat(); anim([], 0); }
  function stat() { document.getElementById("score").textContent = score; GM.setBest("merge"); }
  function xy(r, c) { return [G + c * (T + G), G + r * (T + G)]; }
  function tile(x, y, v, s) {
    var p = pal(v), w = T * s, o = (T - w) / 2;
    cx.fillStyle = p[0]; cx.fillRect(x + o, y + o, w, w);
    if (v >= 8) { cx.strokeStyle = "rgba(255,255,255,0.18)"; cx.strokeRect(x + o + .5, y + o + .5, w - 1, w - 1); }
    cx.fillStyle = p[1]; cx.textAlign = "center"; cx.textBaseline = "middle";
    var fs = v < 100 ? .46 : v < 1000 ? .38 : v < 10000 ? .3 : .24;
    cx.font = "700 " + Math.round(T * fs * s) + "px " + C.head; cx.fillText(v, x + T / 2, y + T / 2 + 2);
  }
  function base() {
    cx.fillStyle = "#0a1016"; cx.fillRect(0, 0, W, W);
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var p = xy(r, c); cx.fillStyle = "#101921"; cx.fillRect(p[0], p[1], T, T); }
  }
  function anim(moves, dur) {      // moves: [{fr:[r,c], to:[r,c], v}] slide first, then pop new/merged tiles
    busy = true; var t0 = performance.now();
    function frame(now) {
      var k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      base();
      if (k < 1) moves.forEach(function (m) { var a = xy(m.fr[0], m.fr[1]), b = xy(m.to[0], m.to[1]); tile(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, m.v, 1); });
      else return popPhase();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function popPhase() {
    var t0 = performance.now(), P = pops; pops = {};
    function frame(now) {
      var k = Math.min(1, (now - t0) / 120); base();
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (grid[r][c]) {
        var p = xy(r, c), kind = P[r + "," + c], s = kind === "new" ? .3 + .7 * k : kind === "merged" ? 1 + .12 * Math.sin(k * Math.PI) : 1;
        tile(p[0], p[1], grid[r][c], s);
      }
      if (k < 1) requestAnimationFrame(frame); else { busy = false; after(); }
    }
    requestAnimationFrame(frame);
  }
  var pending = null;
  function after() {
    if (pending) { var f = pending; pending = null; f(); }
  }
  function line(d, i) { var L = []; for (var j = 0; j < N; j++) L.push(d === "left" ? [i, j] : d === "right" ? [i, N - 1 - j] : d === "up" ? [j, i] : [N - 1 - j, i]); return L; }
  function move(d) {
    if (busy) { pending = function () { move(d); }; return; }
    if (GM.shown()) return;
    var ng = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], moves = [], moved = false, gain = 0, merged = {};
    for (var i = 0; i < N; i++) {
      var cells = line(d, i), out = [];
      cells.forEach(function (rc) {
        var v = grid[rc[0]][rc[1]]; if (!v) return;
        var last = out[out.length - 1];
        if (last && last.v === v && !last.m) { last.v *= 2; last.m = true; gain += last.v; moves.push({ fr: rc, to: cells[out.length - 1], v: v }); }
        else { out.push({ v: v, m: false }); moves.push({ fr: rc, to: cells[out.length - 1], v: v }); }
      });
      out.forEach(function (t, k) { var rc = cells[k]; ng[rc[0]][rc[1]] = t.v; if (t.m) merged[rc[0] + "," + rc[1]] = "merged"; });
    }
    moves.forEach(function (m) { if (m.fr[0] !== m.to[0] || m.fr[1] !== m.to[1]) moved = true; });
    if (!moved) return;
    prev = { g: grid.map(function (r) { return r.slice(); }), s: score };
    grid = ng; score += gain; pops = merged; spawn(); stat();
    anim(moves, 110);
    var top = Math.max.apply(null, grid.map(function (r) { return Math.max.apply(null, r); }));
    pending = function () {
      if (!won && top >= 2048) { won = true; var nw = GM.record("merge", score); GM.over("2048!", "You made the 2048 tile. Keep going for a bigger one?", "Keep going", null, nw); return; }
      if (stuck()) { var nw2 = GM.record("merge", score); stat(); GM.over("No moves left", "Final score " + score + ". Biggest tile: " + top + ".", "New game", start, nw2 && score > 0); }
    };
  }
  function stuck() {
    if (empty().length) return false;
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var v = grid[r][c]; if ((c < N - 1 && grid[r][c + 1] === v) || (r < N - 1 && grid[r + 1][c] === v)) return false; }
    return true;
  }
  document.getElementById("undo").addEventListener("click", function () { if (!prev || busy) return; grid = prev.g; score = prev.s; prev = null; GM.hide(); stat(); anim([], 0); });
  document.getElementById("new").addEventListener("click", start);
  GM.keys({ ArrowUp: function () { move("up"); }, ArrowDown: function () { move("down"); }, ArrowLeft: function () { move("left"); }, ArrowRight: function () { move("right"); },
    w: function () { move("up"); }, s: function () { move("down"); }, a: function () { move("left"); }, d: function () { move("right"); } });
  GM.swipe(document.querySelector(".gm-stage"), move);
  window.GAME = { start: start, move: move, set: function (g) { grid = g; anim([], 0); }, st: function () { return { grid: grid, score: score, busy: busy }; } };
  size(); start();
})();
