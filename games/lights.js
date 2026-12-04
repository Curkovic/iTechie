/* Lights Out - pressing a light toggles it and its 4 neighbours. Puzzles are made by random presses from all-dark,
   so every one is solvable. "Par" = the true minimum, found by Gaussian elimination over GF(2) + trying every
   null-space combination. Hint = one press from that minimal solution for the current board. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, W, Q, n = 5, sizeSel = document.getElementById("size");
  var on, moves, par, hint = -1, done, flashT = 0;
  function size() { var avail = Math.min(440, document.querySelector(".gm-stage").clientWidth - 2); Q = Math.floor(avail / n); W = Q * n; cx = GM.fit(cv, W, W); }
  function press(a, i) { var r = Math.floor(i / n), c = i % n; a[i] ^= 1; if (r > 0) a[i - n] ^= 1; if (r < n - 1) a[i + n] ^= 1; if (c > 0) a[i - 1] ^= 1; if (c < n - 1) a[i + 1] ^= 1; }
  function solve(state) {             // minimal set of presses that turns `state` dark, or null
    var N = n * n, M = [], i, j, r;
    for (i = 0; i < N; i++) { var row = new Array(N + 1).fill(0), e = new Array(N).fill(0); press(e, i); for (j = 0; j < N; j++) row[j] = e[j]; M.push(row); }
    // column j of the system = effect of press j; equation i: sum_j effect(j on i) x_j = state_i (effect is symmetric)
    for (i = 0; i < N; i++) M[i][N] = state[i];
    var piv = [], rank = 0, where = new Array(N).fill(-1);
    for (var col = 0; col < N && rank < N; col++) {
      var sel = -1; for (r = rank; r < N; r++) if (M[r][col]) { sel = r; break; }
      if (sel < 0) continue;
      var tmp = M[sel]; M[sel] = M[rank]; M[rank] = tmp;
      for (r = 0; r < N; r++) if (r !== rank && M[r][col]) for (j = col; j <= N; j++) M[r][j] ^= M[rank][j];
      where[col] = rank; piv.push(col); rank++;
    }
    for (r = rank; r < N; r++) if (M[r][N]) return null;
    var free = []; for (j = 0; j < N; j++) if (where[j] < 0) free.push(j);
    var best = null, bw = Infinity;
    for (var mask = 0; mask < (1 << free.length); mask++) {
      var x = new Array(N).fill(0);
      free.forEach(function (f, k) { x[f] = (mask >> k) & 1; });
      for (j = 0; j < N; j++) if (where[j] >= 0) { var rr = M[where[j]], v = rr[N]; free.forEach(function (f) { if (rr[f]) v ^= x[f]; }); x[j] = v; }
      var w = x.reduce(function (a, b) { return a + b; }, 0);
      if (w < bw) { bw = w; best = x; }
    }
    return best;
  }
  function start() {
    n = +sizeSel.value; size(); GM.hide(); done = false; moves = 0; hint = -1;
    do {
      on = new Array(n * n).fill(0);
      for (var i = 0; i < n * n; i++) if (Math.random() < 0.5) press(on, i);
    } while (on.every(function (v) { return !v; }) || solve(on).reduce(function (a, b) { return a + b; }, 0) < Math.min(6, n + 1));
    par = solve(on).reduce(function (a, b) { return a + b; }, 0);
    stat(); GM.setBest("lights-" + n, function (v) { return v + " moves"; }); draw();
  }
  function stat() { document.getElementById("moves").textContent = moves; document.getElementById("par").textContent = par; }
  function draw() {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, W);
    for (var i = 0; i < n * n; i++) {
      var x = (i % n) * Q, y = Math.floor(i / n) * Q, p = Q * .08, s = Q - 2 * p;
      if (on[i]) {
        var g = cx.createRadialGradient(x + Q / 2, y + Q / 2, 2, x + Q / 2, y + Q / 2, s * .75); g.addColorStop(0, "#fffbb0"); g.addColorStop(.55, C.yellow); g.addColorStop(1, "#b8a800");
        cx.fillStyle = g; cx.fillRect(x + p, y + p, s, s);
      } else { cx.fillStyle = "#0f161d"; cx.fillRect(x + p, y + p, s, s); cx.strokeStyle = "rgba(0,240,255,0.18)"; cx.strokeRect(x + p + .5, y + p + .5, s - 1, s - 1); }
      if (i === hint) { cx.strokeStyle = C.cyan; cx.lineWidth = 3; cx.strokeRect(x + p + 2, y + p + 2, s - 4, s - 4); cx.lineWidth = 1; }
    }
  }
  function tap(i) {
    if (done) return; press(on, i); moves++; hint = -1; stat(); draw();
    if (on.every(function (v) { return !v; })) {
      done = true; var nw = GM.record("lights-" + n, moves, true); GM.setBest("lights-" + n, function (v) { return v + " moves"; });
      setTimeout(function () { GM.over("Lights out", moves === par ? "Solved in " + moves + " moves: that's par, the minimum possible." : "Solved in " + moves + " moves. Par was " + par + ".", "Next puzzle", start, nw); }, 250);
    }
  }
  cv.addEventListener("pointerdown", function (e) { var p = GM.pos(cv, e, W, W), c = Math.floor(p[0] / Q), r = Math.floor(p[1] / Q); if (r >= 0 && r < n && c >= 0 && c < n) tap(r * n + c); });
  document.getElementById("hint").addEventListener("click", function () { if (done) return; var s = solve(on); if (!s) return; var k = s.indexOf(1); hint = k; draw(); });
  document.getElementById("new").addEventListener("click", start);
  sizeSel.addEventListener("change", start);
  window.GAME = { start: start, tap: tap, solve: solve, st: function () { return { on: on, par: par, n: n, moves: moves }; } };
  start();
})();
