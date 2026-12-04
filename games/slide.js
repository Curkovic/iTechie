/* Slide 15 - sliding tile puzzle, 3x3 / 4x4 / 5x5. Shuffled by random legal moves from the solved state, so it is
   always solvable. Tap any tile in the gap's row or column to slide the whole run. Best = fewest moves per size. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, W, Q, n = 4, sizeSel = document.getElementById("size");
  var b, gap, moves, t0, tick, done, anim = null;
  function size() { var avail = Math.min(460, document.querySelector(".gm-stage").clientWidth - 2); Q = Math.floor(avail / n); W = Q * n; cx = GM.fit(cv, W, W); }
  function solved() { for (var i = 0; i < n * n - 1; i++) if (b[i] !== i + 1) return false; return true; }
  function nbrs(g) { var r = Math.floor(g / n), c = g % n, o = []; if (r > 0) o.push(g - n); if (r < n - 1) o.push(g + n); if (c > 0) o.push(g - 1); if (c < n - 1) o.push(g + 1); return o; }
  function start() {
    n = +sizeSel.value; size(); GM.hide();
    b = []; for (var i = 1; i < n * n; i++) b.push(i); b.push(0); gap = n * n - 1;
    var prev = -1, k = n * n * 40;
    while (k-- > 0 || solved()) { var o = nbrs(gap).filter(function (x) { return x !== prev; }), p = o[GM.rnd(o.length)]; b[gap] = b[p]; b[p] = 0; prev = gap; gap = p; }
    moves = 0; done = false; clearInterval(tick); t0 = 0; stat(); GM.setBest("slide-" + n, function (v) { return v + " moves"; }); draw();
  }
  function stat() { document.getElementById("moves").textContent = moves; document.getElementById("time").textContent = GM.time(t0 ? (Date.now() - t0) / 1000 : 0); }
  function tileXY(i) { return [(i % n) * Q, Math.floor(i / n) * Q]; }
  function drawTile(v, x, y) {
    var p = Q * .04, s = Q - 2 * p, home = v - 1, okPos = false;
    for (var i = 0; i < n * n; i++) if (b[i] === v) okPos = i === home;
    cx.fillStyle = okPos ? "#0f2b30" : "#16212b"; cx.fillRect(x + p, y + p, s, s);
    cx.strokeStyle = okPos ? "rgba(0,240,255,.7)" : "rgba(0,240,255,.25)"; cx.strokeRect(x + p + .5, y + p + .5, s - 1, s - 1);
    cx.fillStyle = okPos ? C.cyan : C.bright; cx.font = "700 " + Math.round(Q * .36) + "px " + C.head; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(v, x + Q / 2, y + Q / 2 + 2);
  }
  function draw() {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, W);
    for (var i = 0; i < n * n; i++) {
      if (!b[i]) continue;
      var p = tileXY(i);
      if (anim && anim.tiles[b[i]]) { var a = anim.tiles[b[i]], k = anim.k; p = [a[0] + (p[0] - a[0]) * k, a[1] + (p[1] - a[1]) * k]; }
      drawTile(b[i], p[0], p[1]);
    }
  }
  function slideFrom(i) {
    if (done || i === gap) return false;
    var r = Math.floor(i / n), c = i % n, gr = Math.floor(gap / n), gc = gap % n, step;
    if (r === gr) step = c < gc ? -1 : 1; else if (c === gc) step = r < gr ? -n : n; else return false;
    if (!t0) { t0 = Date.now(); tick = setInterval(stat, 500); }
    var tiles = {};
    while (gap !== i) { var src = gap + step; tiles[b[src]] = tileXY(src); b[gap] = b[src]; b[src] = 0; gap = src; moves++; }
    stat(); run(tiles);
    if (solved()) {
      done = true; clearInterval(tick); var secs = Math.round((Date.now() - t0) / 1000);
      var nw = GM.record("slide-" + n, moves, true); GM.setBest("slide-" + n, function (v) { return v + " moves"; });
      setTimeout(function () { GM.over("In order", moves + " moves in " + GM.time(secs) + ".", "Shuffle again", start, nw); }, 250);
    }
    return true;
  }
  function run(tiles) {
    var t1 = performance.now(), me = { tiles: tiles, k: 0 }; anim = me;
    function f(now) { if (anim !== me) return; me.k = Math.min(1, (now - t1) / 90); draw(); if (me.k < 1) requestAnimationFrame(f); else { anim = null; draw(); } }
    requestAnimationFrame(f);
  }
  cv.addEventListener("pointerdown", function (e) { var p = GM.pos(cv, e, W, W), c = Math.floor(p[0] / Q), r = Math.floor(p[1] / Q); if (r >= 0 && r < n && c >= 0 && c < n) slideFrom(r * n + c); });
  function key(dr, dc) { return function () { var gr = Math.floor(gap / n) + dr, gc = gap % n + dc; if (gr >= 0 && gr < n && gc >= 0 && gc < n) slideFrom(gr * n + gc); }; }
  GM.keys({ ArrowLeft: key(0, 1), ArrowRight: key(0, -1), ArrowUp: key(1, 0), ArrowDown: key(-1, 0) });
  document.getElementById("new").addEventListener("click", start);
  sizeSel.addEventListener("change", start);
  window.GAME = { start: start, slide: slideFrom, st: function () { return { b: b, gap: gap, n: n, moves: moves }; } };
  start();
})();
