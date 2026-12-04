/* Block Drop - falling-block puzzle: 10x20 well, 7-bag randomizer, rotation with wall kicks, ghost piece, next preview,
   levels speed up every 10 lines. Scoring 100/300/500/800 x level, +1 per soft-drop row, +2 per hard-drop row. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, S = 28, BW = 10, BH = 20, W, H;
  var SH = { I: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], O: [[1,1],[1,1]], T: [[0,1,0],[1,1,1],[0,0,0]], S: [[0,1,1],[1,1,0],[0,0,0]], Z: [[1,1,0],[0,1,1],[0,0,0]], J: [[1,0,0],[1,1,1],[0,0,0]], L: [[0,0,1],[1,1,1],[0,0,0]] };
  var COL = { I: "#00f0ff", O: "#fcee0a", T: "#c76bff", S: "#00ff66", Z: "#ff003c", J: "#4d7dff", L: "#ff8a3d" };
  var well, cur, nxt, bag, score, lines, level, run = false, paused = false, timer, flash = null;
  function size() {
    var st = document.querySelector(".gm-stage"), aw = st.clientWidth - 2, ah = Math.max(380, window.innerHeight - 260);
    S = Math.max(16, Math.min(32, Math.floor(Math.min(aw / (BW + 6), ah / BH))));
    W = S * (BW + 6); H = S * BH; cx = GM.fit(cv, W, H);
  }
  function rot(m) { var n = m.length, o = []; for (var r = 0; r < n; r++) { o.push([]); for (var c = 0; c < n; c++) o[r].push(m[n - 1 - c][r]); } return o; }
  function next() { if (!bag || !bag.length) bag = GM.shuffle(Object.keys(SH)); return bag.pop(); }
  function piece(k) { var m = SH[k]; return { k: k, m: m, x: Math.floor((BW - m.length) / 2), y: k === "I" ? -1 : 0 }; }
  function fits(m, x, y) {
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m.length; c++) if (m[r][c]) {
      var xx = x + c, yy = y + r; if (xx < 0 || xx >= BW || yy >= BH) return false; if (yy >= 0 && well[yy][xx]) return false;
    }
    return true;
  }
  function reset() { well = []; for (var r = 0; r < BH; r++) well.push(new Array(BW).fill(0)); bag = null; score = 0; lines = 0; level = 1; cur = piece(next()); nxt = next(); stat(); }
  function start() { GM.hide(); reset(); run = true; paused = false; clearTimeout(timer); fall(); draw(); }
  function speed() { return Math.max(70, 800 - (level - 1) * 75); }
  function fall() { clearTimeout(timer); timer = setTimeout(function () { if (run && !paused && !flash) { if (!step()) lock(); draw(); } if (run) fall(); }, speed()); }
  function step() { if (fits(cur.m, cur.x, cur.y + 1)) { cur.y++; return true; } return false; }
  function lock() {
    var top = false;
    for (var r = 0; r < cur.m.length; r++) for (var c = 0; c < cur.m.length; c++) if (cur.m[r][c]) { if (cur.y + r < 0) top = true; else well[cur.y + r][cur.x + c] = cur.k; }
    if (top) return over();
    var full = []; for (r = 0; r < BH; r++) if (well[r].every(Boolean)) full.push(r);
    if (full.length) {
      flash = full; draw();
      setTimeout(function () {
        full.forEach(function (rr) { well.splice(rr, 1); well.unshift(new Array(BW).fill(0)); });
        lines += full.length; score += [0, 100, 300, 500, 800][full.length] * level; level = 1 + Math.floor(lines / 10);
        flash = null; spawnNext(); stat(); draw();
      }, 180);
    } else spawnNext();
  }
  function spawnNext() { cur = piece(nxt); nxt = next(); if (!fits(cur.m, cur.x, cur.y)) over(); }
  function over() {
    run = false; clearTimeout(timer); draw();
    var nw = GM.record("blocks", score); GM.setBest("blocks");
    GM.over("Stack overflow", "Score " + score + " \u00b7 " + lines + " lines \u00b7 level " + level + ".", "Play again", start, nw && score > 0);
  }
  function stat() { document.getElementById("score").textContent = score; document.getElementById("lines").textContent = lines; document.getElementById("level").textContent = level; GM.setBest("blocks"); }
  function move(dx) { if (fits(cur.m, cur.x + dx, cur.y)) { cur.x += dx; draw(); } }
  function rotate(dir) {
    var m = rot(cur.m); if (dir < 0) { m = rot(rot(m)); }
    var kicks = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]];
    for (var i = 0; i < kicks.length; i++) if (fits(m, cur.x + kicks[i][0], cur.y + kicks[i][1])) { cur.m = m; cur.x += kicks[i][0]; cur.y += kicks[i][1]; draw(); return; }
  }
  function soft() { if (step()) { score += 1; stat(); } else lock(); draw(); }
  function hard() { var n = 0; while (step()) n++; score += 2 * n; stat(); lock(); draw(); fall(); }
  function ghostY() { var y = cur.y; while (fits(cur.m, cur.x, y + 1)) y++; return y; }
  function cell(x, y, col, ghost) {
    if (ghost) { cx.strokeStyle = col; cx.globalAlpha = .45; cx.strokeRect(x * S + 2.5, y * S + 2.5, S - 5, S - 5); cx.globalAlpha = 1; return; }
    cx.fillStyle = col; cx.fillRect(x * S + 1, y * S + 1, S - 2, S - 2);
    cx.fillStyle = "rgba(255,255,255,0.28)"; cx.fillRect(x * S + 1, y * S + 1, S - 2, 3);
    cx.fillStyle = "rgba(0,0,0,0.28)"; cx.fillRect(x * S + 1, y * S + S - 4, S - 2, 3);
  }
  function draw() {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = "rgba(0,240,255,0.05)";
    for (var x = 1; x < BW; x++) { cx.beginPath(); cx.moveTo(x * S + .5, 0); cx.lineTo(x * S + .5, H); cx.stroke(); }
    for (var y = 1; y < BH; y++) { cx.beginPath(); cx.moveTo(0, y * S + .5); cx.lineTo(BW * S, y * S + .5); cx.stroke(); }
    for (y = 0; y < BH; y++) for (x = 0; x < BW; x++) if (well[y][x]) cell(x, y, flash && flash.indexOf(y) >= 0 ? "#ffffff" : COL[well[y][x]]);
    if (run && !flash) {
      var gy = ghostY();
      for (var r = 0; r < cur.m.length; r++) for (var c = 0; c < cur.m.length; c++) if (cur.m[r][c]) { if (gy + r >= 0) cell(cur.x + c, gy + r, COL[cur.k], true); if (cur.y + r >= 0) cell(cur.x + c, cur.y + r, COL[cur.k]); }
    }
    var px = BW * S; cx.fillStyle = "#0a1016"; cx.fillRect(px, 0, W - px, H); cx.strokeStyle = C.lineS; cx.beginPath(); cx.moveTo(px + .5, 0); cx.lineTo(px + .5, H); cx.stroke();
    cx.fillStyle = C.muted; cx.font = "400 " + Math.round(S * .45) + "px " + C.mono; cx.textAlign = "center";
    cx.fillText("NEXT", px + 3 * S, S * 1.2);
    var m = SH[nxt], off = (6 - m.length) / 2;
    for (r = 0; r < m.length; r++) for (c = 0; c < m.length; c++) if (m[r][c]) { cx.save(); cx.translate(px + off * S - 0 * S, S * 2); cell(c, r, COL[nxt]); cx.restore(); }
    cx.fillStyle = C.muted; cx.fillText("LEVEL", px + 3 * S, S * 8); cx.fillStyle = C.bright; cx.font = "700 " + Math.round(S * .8) + "px " + C.head; cx.fillText(level, px + 3 * S, S * 9.2);
    cx.fillStyle = C.muted; cx.font = "400 " + Math.round(S * .45) + "px " + C.mono; cx.fillText("LINES", px + 3 * S, S * 11); cx.fillStyle = C.bright; cx.font = "700 " + Math.round(S * .8) + "px " + C.head; cx.fillText(lines, px + 3 * S, S * 12.2);
    if (paused) { cx.fillStyle = "rgba(4,6,10,.75)"; cx.fillRect(0, 0, BW * S, H); cx.fillStyle = C.cyan; cx.font = "700 " + Math.round(S * .8) + "px " + C.head; cx.fillText("PAUSED", BW * S / 2, H / 2); }
  }
  function act(k) {
    if (!run) { if (!GM.shown()) start(); return; }
    if (k === "p") { paused = !paused; draw(); return; }
    if (paused || flash) return;
    if (k === "ArrowLeft") move(-1); else if (k === "ArrowRight") move(1); else if (k === "ArrowUp" || k === "x") rotate(1); else if (k === "z") rotate(-1); else if (k === "ArrowDown") soft(); else if (k === " ") hard();
  }
  var keys = {}; ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "x", "z", "p"].forEach(function (k) { keys[k] = function () { act(k); }; });
  GM.keys(keys);
  GM.swipe(cv, function (d) { act(d === "left" ? "ArrowLeft" : d === "right" ? "ArrowRight" : d === "down" ? " " : "ArrowUp"); });
  cv.addEventListener("click", function () { if (run) act("ArrowUp"); });
  Array.prototype.forEach.call(document.querySelectorAll("#pad button"), function (b) {
    var rep = null;
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); var k = b.getAttribute("data-k"); act(k); if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowDown") rep = setInterval(function () { act(k); }, 110); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, function () { clearInterval(rep); }); });
  });
  document.getElementById("new").addEventListener("click", start);
  window.addEventListener("blur", function () { if (run && !paused) { paused = true; draw(); } });
  size(); reset(); draw();
  GM.over("Block Drop", "Clear full rows. Arrows move and rotate, Space drops, P pauses.", "Start", start);
  window.GAME = { start: start, act: act, st: function () { return { well: well, cur: cur, score: score, lines: lines, run: run }; }, setWell: function (w) { well = w; draw(); } };
})();
