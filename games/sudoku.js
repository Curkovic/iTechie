/* Sudoku - new puzzle every time: random full grid, then clues removed one by one while the solution stays unique
   (checked with a bitmask backtracking solver that stops at 2 solutions). Notes mode, mistake count, best time per level. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, W, S, padEl = document.getElementById("sdpad"), lvlSel = document.getElementById("lvl");
  var TARGET = { easy: 40, medium: 33, hard: 28, expert: 24 };
  var sol, giv, val, notes, sel = -1, mistakes, t0, tick, done, noteMode = false;
  function box(i) { return Math.floor(Math.floor(i / 9) / 3) * 3 + Math.floor((i % 9) / 3); }
  function count(g, limit) {           // number of solutions (stops at limit); g = array of 81 (0 = empty)
    var rows = new Array(9).fill(0), cols = new Array(9).fill(0), bx = new Array(9).fill(0), empty = [], n = 0, i;
    for (i = 0; i < 81; i++) { if (g[i]) { var b = 1 << g[i]; rows[Math.floor(i / 9)] |= b; cols[i % 9] |= b; bx[box(i)] |= b; } else empty.push(i); }
    function rec(k) {
      if (k === empty.length) { n++; return n >= limit; }
      var best = -1, bm = 0, bc = 10;
      for (var j = k; j < empty.length; j++) { var c = empty[j], m = ~(rows[Math.floor(c / 9)] | cols[c % 9] | bx[box(c)]) & 0x3FE, cnt = 0; for (var t = m; t; t &= t - 1) cnt++; if (cnt < bc) { bc = cnt; best = j; bm = m; if (cnt <= 1) break; } }
      if (!bc) return false;
      var tmp = empty[k]; empty[k] = empty[best]; empty[best] = tmp; var cell = empty[k], r = Math.floor(cell / 9), cc = cell % 9, bb = box(cell);
      for (var d = 1; d <= 9; d++) if (bm & (1 << d)) {
        rows[r] |= 1 << d; cols[cc] |= 1 << d; bx[bb] |= 1 << d; g[cell] = d;
        var stop = rec(k + 1);
        rows[r] &= ~(1 << d); cols[cc] &= ~(1 << d); bx[bb] &= ~(1 << d); g[cell] = 0;
        if (stop) { empty[best] = empty[k]; empty[k] = tmp; return true; }
      }
      empty[best] = empty[k]; empty[k] = tmp; return false;
    }
    rec(0); return n;
  }
  function full() {                    // random complete grid
    var g = new Array(81).fill(0);
    function ok(i, d) { var r = Math.floor(i / 9), c = i % 9; for (var k = 0; k < 9; k++) { if (g[r * 9 + k] === d || g[k * 9 + c] === d) return false; } var br = r - r % 3, bc = c - c % 3; for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) if (g[(br + a) * 9 + bc + b] === d) return false; return true; }
    function fill(i) { if (i === 81) return true; var ds = GM.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); for (var k = 0; k < 9; k++) if (ok(i, ds[k])) { g[i] = ds[k]; if (fill(i + 1)) return true; g[i] = 0; } return false; }
    fill(0); return g;
  }
  function make(level) {
    var s = full(), p = s.slice(), order = GM.shuffle(Array.from({ length: 81 }, function (_, i) { return i; })), clues = 81, target = TARGET[level];
    for (var k = 0; k < 81 && clues > target; k++) {
      var i = order[k], keep = p[i]; p[i] = 0;
      if (count(p.slice(), 2) !== 1) p[i] = keep; else clues--;
    }
    return { sol: s, puz: p };
  }
  function size() { var avail = Math.min(480, document.querySelector(".gm-stage").clientWidth - 2); S = Math.floor(avail / 9); W = S * 9; cx = GM.fit(cv, W, W); padEl.style.width = W + "px"; }
  function start() {
    GM.hide(); var m = make(lvlSel.value); sol = m.sol; giv = m.puz.map(Boolean); val = m.puz.slice(); notes = new Array(81).fill(0);
    mistakes = 0; sel = -1; done = false; clearInterval(tick); t0 = Date.now(); tick = setInterval(stat, 500);
    GM.setBest("sudoku-" + lvlSel.value, GM.time); stat(); pad(); draw();
  }
  function stat() { document.getElementById("time").textContent = GM.time((Date.now() - t0) / 1000); document.getElementById("mistakes").textContent = mistakes; }
  function pad() {
    var h = ""; for (var d = 1; d <= 9; d++) { var n = val.filter(function (v, i) { return v === d && v === sol[i]; }).length; h += '<button type="button" data-d="' + d + '"' + (n >= 9 ? ' class="dn"' : "") + ">" + d + "</button>"; }
    padEl.innerHTML = h + '<button type="button" data-d="0" title="clear">&#9003;</button>';
  }
  function draw() {
    cx.fillStyle = "#070a0e"; cx.fillRect(0, 0, W, W);
    var sr = sel >= 0 ? Math.floor(sel / 9) : -1, sc = sel % 9, sb = sel >= 0 ? box(sel) : -1, sv = sel >= 0 ? val[sel] : 0;
    for (var i = 0; i < 81; i++) {
      var r = Math.floor(i / 9), c = i % 9, x = c * S, y = r * S;
      if (sel >= 0 && (r === sr || c === sc || box(i) === sb)) { cx.fillStyle = "rgba(0,240,255,0.06)"; cx.fillRect(x, y, S, S); }
      if (sv && val[i] === sv) { cx.fillStyle = "rgba(252,238,10,0.12)"; cx.fillRect(x, y, S, S); }
      if (i === sel) { cx.fillStyle = "rgba(0,240,255,0.25)"; cx.fillRect(x, y, S, S); }
      cx.textAlign = "center"; cx.textBaseline = "middle";
      if (val[i]) {
        cx.font = (giv[i] ? "700 " : "500 ") + Math.round(S * .56) + "px " + C.mono;
        cx.fillStyle = giv[i] ? C.bright : val[i] === sol[i] ? C.cyan : C.red; cx.fillText(val[i], x + S / 2, y + S / 2 + 1);
      } else if (notes[i]) {
        cx.font = "400 " + Math.round(S * .24) + "px " + C.mono; cx.fillStyle = C.muted;
        for (var d = 1; d <= 9; d++) if (notes[i] & (1 << d)) cx.fillText(d, x + ((d - 1) % 3 + .5) * S / 3, y + (Math.floor((d - 1) / 3) + .55) * S / 3);
      }
    }
    for (var k = 0; k <= 9; k++) {
      var thick = k % 3 === 0; cx.strokeStyle = thick ? "rgba(0,240,255,0.6)" : "rgba(0,240,255,0.15)"; cx.lineWidth = thick ? 2 : 1;
      cx.beginPath(); cx.moveTo(k * S + (thick ? (k === 9 ? -1 : 1) : .5), 0); cx.lineTo(k * S + (thick ? (k === 9 ? -1 : 1) : .5), W); cx.stroke();
      cx.beginPath(); cx.moveTo(0, k * S + (thick ? (k === 9 ? -1 : 1) : .5)); cx.lineTo(W, k * S + (thick ? (k === 9 ? -1 : 1) : .5)); cx.stroke();
    }
    cx.lineWidth = 1;
  }
  function enter(d) {
    if (done || sel < 0 || giv[sel]) return;
    if (d === 0) { val[sel] = 0; notes[sel] = 0; draw(); pad(); return; }
    if (noteMode) { if (!val[sel]) notes[sel] ^= 1 << d; draw(); return; }
    if (val[sel] === d) return;
    val[sel] = d; notes[sel] = 0;
    if (d !== sol[sel]) mistakes++;
    else {          // clear this digit from notes in the same row, column and box
      for (var i = 0; i < 81; i++) if (Math.floor(i / 9) === Math.floor(sel / 9) || i % 9 === sel % 9 || box(i) === box(sel)) notes[i] &= ~(1 << d);
    }
    stat(); pad(); draw();
    if (val.every(function (v, i) { return v === sol[i]; })) win();
  }
  function win() {
    done = true; clearInterval(tick); var secs = Math.round((Date.now() - t0) / 1000);
    var nw = GM.record("sudoku-" + lvlSel.value, secs, true); GM.setBest("sudoku-" + lvlSel.value, GM.time);
    GM.over("Solved", lvlSel.value + " puzzle in " + GM.time(secs) + (mistakes ? " with " + mistakes + (mistakes === 1 ? " mistake." : " mistakes.") : ", no mistakes."), "New puzzle", start, nw);
  }
  cv.addEventListener("pointerdown", function (e) { var p = GM.pos(cv, e, W, W), c = Math.floor(p[0] / S), r = Math.floor(p[1] / S); if (r >= 0 && r < 9 && c >= 0 && c < 9) { sel = r * 9 + c; draw(); } });
  padEl.addEventListener("click", function (e) { var d = e.target.getAttribute("data-d"); if (d !== null) enter(+d); });
  var km = {};
  for (var d = 1; d <= 9; d++) (function (d) { km[String(d)] = function () { enter(d); }; })(d);
  km["0"] = km.Backspace = km.Delete = function () { enter(0); };
  km.n = function () { document.getElementById("notes").click(); };
  function mv(dr, dc) { return function () { if (sel < 0) sel = 40; else { var r = (Math.floor(sel / 9) + dr + 9) % 9, c = (sel % 9 + dc + 9) % 9; sel = r * 9 + c; } draw(); }; }
  km.ArrowUp = mv(-1, 0); km.ArrowDown = mv(1, 0); km.ArrowLeft = mv(0, -1); km.ArrowRight = mv(0, 1);
  GM.keys(km);
  document.getElementById("notes").addEventListener("click", function () { noteMode = !noteMode; this.classList.toggle("on", noteMode); this.textContent = noteMode ? "notes: on" : "notes: off"; });
  document.getElementById("new").addEventListener("click", start);
  lvlSel.addEventListener("change", start);
  window.GAME = { start: start, count: count, make: make, st: function () { return { sol: sol, val: val, giv: giv }; }, sel: function (i) { sel = i; }, enter: enter };
  size(); start();
})();
