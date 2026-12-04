/* Four in a Row vs computer - 7x6, negamax alpha-beta with window heuristic, centre-first ordering.
   Levels search 2 / 5 / 7 plies. Starting player alternates each game. Best = total wins (per level). */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, CO = 7, RO = 6, Q = 70, W, H, lvlSel = document.getElementById("lvl"), status = document.getElementById("status");
  var b, turn, over, youStart = true, drop = null, winLine = null, hover = -1, busy = false;
  var ORDER = [3, 2, 4, 1, 5, 0, 6];
  function size() { var avail = Math.min(560, document.querySelector(".gm-stage").clientWidth - 2); Q = Math.floor(avail / CO); W = Q * CO; H = Q * (RO + 1); cx = GM.fit(cv, W, H); }
  function start() {
    GM.hide(); b = []; for (var r = 0; r < RO; r++) b.push(new Array(CO).fill(0)); over = false; winLine = null; drop = null; busy = false;
    turn = youStart ? 1 : 2; GM.setBest("four-" + lvlSel.value, function (v) { return v + (v === 1 ? " win" : " wins"); }); draw();
    if (turn === 2) aiMove(); else status.textContent = "your turn (yellow)";
  }
  function rowFor(c) { for (var r = RO - 1; r >= 0; r--) if (!b[r][c]) return r; return -1; }
  function wins(p) {
    var D = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < RO; r++) for (var c = 0; c < CO; c++) for (var k = 0; k < 4; k++) {
      var cells = [], ok = true;
      for (var i = 0; i < 4; i++) { var rr = r + D[k][0] * i, cc = c + D[k][1] * i; if (rr < 0 || rr >= RO || cc < 0 || cc >= CO || b[rr][cc] !== p) { ok = false; break; } cells.push([rr, cc]); }
      if (ok) return cells;
    }
    return null;
  }
  function full() { return b[0].every(Boolean); }
  function scoreWin(w, p) { var o = 3 - p, mine = 0, theirs = 0, emp = 0; w.forEach(function (v) { if (v === p) mine++; else if (v === o) theirs++; else emp++; }); if (mine === 4) return 1000; if (mine === 3 && emp === 1) return 6; if (mine === 2 && emp === 2) return 2; if (theirs === 3 && emp === 1) return -5; return 0; }
  function heur(p) {
    var s = 0, r, c;
    for (r = 0; r < RO; r++) if (b[r][3] === p) s += 4; else if (b[r][3] === 3 - p) s -= 4;
    for (r = 0; r < RO; r++) for (c = 0; c < CO - 3; c++) s += scoreWin([b[r][c], b[r][c + 1], b[r][c + 2], b[r][c + 3]], p);
    for (c = 0; c < CO; c++) for (r = 0; r < RO - 3; r++) s += scoreWin([b[r][c], b[r + 1][c], b[r + 2][c], b[r + 3][c]], p);
    for (r = 0; r < RO - 3; r++) for (c = 0; c < CO - 3; c++) { s += scoreWin([b[r][c], b[r + 1][c + 1], b[r + 2][c + 2], b[r + 3][c + 3]], p); s += scoreWin([b[r + 3][c], b[r + 2][c + 1], b[r + 1][c + 2], b[r][c + 3]], p); }
    return s;
  }
  function negamax(depth, alpha, beta, p, ply) {
    if (wins(3 - p)) return -100000 + ply;
    if (full()) return 0;
    if (!depth) return heur(p);
    for (var i = 0; i < 7; i++) {
      var c = ORDER[i], r = rowFor(c); if (r < 0) continue;
      b[r][c] = p; var sc = -negamax(depth - 1, -beta, -alpha, 3 - p, ply + 1); b[r][c] = 0;
      if (sc >= beta) return sc; if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function best(depth) {
    var bs = -Infinity, bc = 3, cand = [];
    for (var i = 0; i < 7; i++) {
      var c = ORDER[i], r = rowFor(c); if (r < 0) continue;
      b[r][c] = 2; var sc = -negamax(depth - 1, -Infinity, Infinity, 1, 1); b[r][c] = 0;
      if (depth <= 2) sc += Math.random() * 6;
      if (sc > bs) { bs = sc; bc = c; }
    }
    return bc;
  }
  function place(c, p, then) {
    var r = rowFor(c); if (r < 0) return;
    busy = true; drop = { c: c, r: r, p: p, y: -Q / 2 }; var v = 0;
    function fall() {
      v += 2.2; drop.y += v; var target = (r + 1) * Q + Q / 2;
      if (drop.y >= target) { b[r][c] = p; drop = null; busy = false; draw(); then(); return; }
      draw(); requestAnimationFrame(fall);
    }
    requestAnimationFrame(fall);
  }
  function check(p) {
    var w = wins(p);
    if (w) { winLine = w; over = true; draw(); finish(p === 1 ? "win" : "loss"); return true; }
    if (full()) { over = true; finish("draw"); return true; }
    return false;
  }
  function finish(res) {
    youStart = !youStart;
    var nw = false;
    if (res === "win") { var n = (GM.best("four-" + lvlSel.value) || 0) + 1; nw = GM.record("four-" + lvlSel.value, n); GM.setBest("four-" + lvlSel.value, function (v) { return v + (v === 1 ? " win" : " wins"); }); }
    else GM.record("four-" + lvlSel.value + "-plays", 0);
    status.textContent = res === "win" ? "you win!" : res === "loss" ? "computer wins" : "draw";
    setTimeout(function () { GM.over(res === "win" ? "Four in a row!" : res === "loss" ? "Computer wins" : "Board full: draw", res === "win" ? "Nicely done." : res === "loss" ? "It connected four first. Next game it's your turn second." : "Nobody connected four.", "Next game", start, nw && res === "win"); }, 900);
  }
  function aiMove() {
    status.textContent = "computer is thinking\u2026"; busy = true;
    setTimeout(function () {
      var c = best(+lvlSel.value);
      place(c, 2, function () { if (!check(2)) { turn = 1; status.textContent = "your turn (yellow)"; } });
    }, 250);
  }
  function play(c) {
    if (over || busy || turn !== 1 || rowFor(c) < 0) return;
    turn = 2;
    place(c, 1, function () { if (!check(1)) aiMove(); });
  }
  function disc(x, y, p, a) {
    cx.globalAlpha = a || 1;
    cx.fillStyle = p === 1 ? C.yellow : C.red; cx.beginPath(); cx.arc(x, y, Q * .38, 0, 7); cx.fill();
    cx.strokeStyle = "rgba(0,0,0,.35)"; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, Q * .26, 0, 7); cx.stroke(); cx.lineWidth = 1;
    cx.globalAlpha = 1;
  }
  function draw() {
    cx.clearRect(0, 0, W, H);
    if (hover >= 0 && !over && !busy && turn === 1) disc(hover * Q + Q / 2, Q / 2, 1, .55);
    if (drop) disc(drop.c * Q + Q / 2, drop.y, drop.p);
    cx.fillStyle = "#0e2a44"; cx.beginPath(); cx.rect(0, Q, W, H - Q);
    for (var r = 0; r < RO; r++) for (var c = 0; c < CO; c++) { cx.moveTo(c * Q + Q / 2 + Q * .4, (r + 1) * Q + Q / 2); cx.arc(c * Q + Q / 2, (r + 1) * Q + Q / 2, Q * .4, 0, Math.PI * 2, true); }
    cx.fill("evenodd");
    cx.strokeStyle = C.lineS; cx.strokeRect(.5, Q + .5, W - 1, H - Q - 1);
    for (r = 0; r < RO; r++) for (c = 0; c < CO; c++) if (b[r][c]) disc(c * Q + Q / 2, (r + 1) * Q + Q / 2, b[r][c]);
    if (winLine) { cx.strokeStyle = C.bright; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(winLine[0][1] * Q + Q / 2, (winLine[0][0] + 1) * Q + Q / 2); cx.lineTo(winLine[3][1] * Q + Q / 2, (winLine[3][0] + 1) * Q + Q / 2); cx.stroke(); cx.lineWidth = 1; }
  }
  cv.addEventListener("pointermove", function (e) { var c = Math.floor(GM.pos(cv, e, W, H)[0] / Q); if (c !== hover) { hover = c; if (!busy) draw(); } });
  cv.addEventListener("pointerleave", function () { hover = -1; if (!busy) draw(); });
  cv.addEventListener("pointerdown", function (e) { var c = Math.floor(GM.pos(cv, e, W, H)[0] / Q); if (c >= 0 && c < CO) play(c); });
  GM.keys({ "1": function () { play(0); }, "2": function () { play(1); }, "3": function () { play(2); }, "4": function () { play(3); }, "5": function () { play(4); }, "6": function () { play(5); }, "7": function () { play(6); } });
  document.getElementById("new").addEventListener("click", start);
  lvlSel.addEventListener("change", function () { GM.setBest("four-" + lvlSel.value, function (v) { return v + (v === 1 ? " win" : " wins"); }); });
  lvlSel.value = "5";
  window.GAME = { start: start, play: play, best: best, board: function () { return b; }, st: function () { return { over: over, turn: turn, busy: busy }; } };
  size(); start();
})();
