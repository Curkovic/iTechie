/* Mine Sweep - classic minesweeper. First click is always safe (no mine on or around it).
   Left click / tap: open \u00b7 right click / long press / flag mode: flag \u00b7 click an open number: open its neighbours when the flags match. */
(function () {
  "use strict";
  var C = GM.C, LV = { easy: [9, 9, 10], medium: [16, 16, 40], hard: [16, 30, 99] };
  var cv = document.getElementById("cv"), cx, lvSel = document.getElementById("lv"), fBtn = document.getElementById("flagmode");
  var R, Cc, N, S, mine, open, flag, cnt, first, over, t0, tick, flagMode = false, lv = "easy";
  var NUM = ["", "#00f0ff", "#00ff66", "#fcee0a", "#ff8a3d", "#ff003c", "#c76bff", "#f2f7fa", "#7d8c97"];
  function nb(i) { var r = Math.floor(i / Cc), c = i % Cc, o = []; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; var rr = r + dr, cc = c + dc; if (rr >= 0 && rr < R && cc >= 0 && cc < Cc) o.push(rr * Cc + cc); } return o; }
  function start() {
    lv = lvSel.value; R = LV[lv][0]; Cc = LV[lv][1]; N = LV[lv][2];
    var avail = Math.max(260, document.querySelector(".gm-stage").clientWidth - 2);
    S = Math.max(24, Math.min(lv === "easy" ? 46 : 36, Math.floor(avail / Cc)));
    cx = GM.fit(cv, Cc * S, R * S);
    mine = new Array(R * Cc).fill(false); open = new Array(R * Cc).fill(false); flag = new Array(R * Cc).fill(false); cnt = new Array(R * Cc).fill(0);
    first = true; over = false; clearInterval(tick); t0 = 0; GM.hide();
    stat(); GM.setBest("sweeper-" + lv, GM.time); draw();
  }
  function plant(safe) {
    var ban = {}; ban[safe] = 1; nb(safe).forEach(function (j) { ban[j] = 1; });
    var cells = []; for (var i = 0; i < R * Cc; i++) if (!ban[i]) cells.push(i);
    GM.shuffle(cells).slice(0, N).forEach(function (i) { mine[i] = true; });
    for (i = 0; i < R * Cc; i++) cnt[i] = nb(i).filter(function (j) { return mine[j]; }).length;
    t0 = Date.now(); tick = setInterval(stat, 500);
  }
  function stat() {
    var f = flag.filter(Boolean).length;
    document.getElementById("left").textContent = N - f;
    document.getElementById("time").textContent = GM.time(t0 ? (Date.now() - t0) / 1000 : 0);
  }
  function reveal(i) {
    if (open[i] || flag[i]) return;
    if (first) { plant(i); first = false; }
    if (mine[i]) return lose(i);
    var q = [i]; open[i] = true;
    while (q.length) { var k = q.pop(); if (cnt[k]) continue; nb(k).forEach(function (j) { if (!open[j] && !flag[j] && !mine[j]) { open[j] = true; q.push(j); } }); }
    checkWin();
  }
  function chord(i) {
    if (!open[i] || !cnt[i]) return;
    var n = nb(i), f = n.filter(function (j) { return flag[j]; }).length;
    if (f !== cnt[i]) return;
    for (var k = 0; k < n.length; k++) { if (over) return; if (!open[n[k]] && !flag[n[k]]) reveal(n[k]); }
  }
  function toggle(i) { if (open[i] || over) return; flag[i] = !flag[i]; stat(); draw(); }
  function checkWin() {
    var o = open.filter(Boolean).length;
    if (o !== R * Cc - N) return;
    over = true; clearInterval(tick);
    var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
    for (var i = 0; i < R * Cc; i++) if (mine[i]) flag[i] = true;
    stat(); draw();
    var nw = GM.record("sweeper-" + lv, secs, true); GM.setBest("sweeper-" + lv, GM.time);
    GM.over("Field cleared", "All " + N + " mines found in " + GM.time(secs) + ".", "Play again", start, nw);
  }
  function lose(hit) {
    over = true; clearInterval(tick); draw(hit);
    GM.record("sweeper-" + lv + "-plays", 0);
    setTimeout(function () { GM.over("Boom", "You stepped on a mine. The rest of the field is shown.", "Try again", start); }, 700);
  }
  function draw(hit) {
    cx.clearRect(0, 0, Cc * S, R * S);
    cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = "700 " + Math.round(S * 0.55) + "px " + C.mono;
    for (var i = 0; i < R * Cc; i++) {
      var x = (i % Cc) * S, y = Math.floor(i / Cc) * S, m = S / 2;
      if (open[i] || (over && mine[i] && !flag[i])) {
        cx.fillStyle = i === hit ? "#3a0010" : "#070a0e"; cx.fillRect(x, y, S, S);
        cx.strokeStyle = "rgba(0,240,255,0.08)"; cx.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);
        if (mine[i]) { cx.fillStyle = C.red; cx.beginPath(); cx.arc(x + m, y + m, S * 0.22, 0, 7); cx.fill(); cx.strokeStyle = C.red; cx.beginPath(); for (var a = 0; a < 4; a++) { var an = a * Math.PI / 4; cx.moveTo(x + m - Math.cos(an) * S * 0.34, y + m - Math.sin(an) * S * 0.34); cx.lineTo(x + m + Math.cos(an) * S * 0.34, y + m + Math.sin(an) * S * 0.34); } cx.stroke(); }
        else if (cnt[i]) { cx.fillStyle = NUM[cnt[i]]; cx.fillText(cnt[i], x + m, y + m + 1); }
      } else {
        var g = cx.createLinearGradient(x, y, x, y + S); g.addColorStop(0, "#16202a"); g.addColorStop(1, "#0f161d");
        cx.fillStyle = g; cx.fillRect(x + 1, y + 1, S - 2, S - 2);
        cx.strokeStyle = "rgba(0,240,255,0.22)"; cx.strokeRect(x + 1.5, y + 1.5, S - 3, S - 3);
        if (flag[i]) {
          var wrong = over && !mine[i];
          cx.fillStyle = wrong ? C.muted : C.yellow; cx.beginPath(); cx.moveTo(x + S * 0.36, y + S * 0.22); cx.lineTo(x + S * 0.74, y + S * 0.38); cx.lineTo(x + S * 0.36, y + S * 0.54); cx.fill();
          cx.fillRect(x + S * 0.33, y + S * 0.22, 2, S * 0.56);
          if (wrong) { cx.strokeStyle = C.red; cx.beginPath(); cx.moveTo(x + 6, y + 6); cx.lineTo(x + S - 6, y + S - 6); cx.stroke(); }
        }
      }
    }
  }
  var press = null;
  function cell(e) { var p = GM.pos(cv, e, Cc * S, R * S), c = Math.floor(p[0] / S), r = Math.floor(p[1] / S); return r >= 0 && r < R && c >= 0 && c < Cc ? r * Cc + c : -1; }
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  cv.addEventListener("pointerdown", function (e) {
    if (over) return; var i = cell(e); if (i < 0) return;
    if (e.button === 2) { toggle(i); return; }
    press = { i: i, long: false, t: setTimeout(function () { if (press) { press.long = true; toggle(press.i); if (navigator.vibrate) navigator.vibrate(30); } }, 420) };
  });
  cv.addEventListener("pointerup", function (e) {
    if (!press) return; clearTimeout(press.t); var p = press; press = null;
    if (p.long || over || e.button === 2) return;
    if (flagMode && !open[p.i]) toggle(p.i);
    else if (open[p.i]) { chord(p.i); draw(); }
    else { reveal(p.i); draw(); }
  });
  cv.addEventListener("pointerleave", function () { if (press) { clearTimeout(press.t); press = null; } });
  fBtn.addEventListener("click", function () { flagMode = !flagMode; fBtn.classList.toggle("on", flagMode); fBtn.textContent = flagMode ? "flag mode: on" : "flag mode: off"; });
  lvSel.addEventListener("change", start);
  document.getElementById("new").addEventListener("click", start);
  window.GAME = { start: start, st: function () { return { R: R, C: Cc, N: N, mine: mine, open: open, over: over, first: first }; }, reveal: function (i) { reveal(i); draw(); } };
  start();
})();
