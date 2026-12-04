/* Pong - you (left) vs computer (right), first to 7. Ball speeds up on each paddle hit; the computer's reaction
   speed depends on the level and creeps up as you lead. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), W = 640, H = 400, cx, lvlSel = document.getElementById("lvl");
  var you, cpu, ball, sy, sc, run = false, serveT = 0, last = 0, raf, keys = {}, trail = [];
  function size() { cx = GM.fit(cv, W, H); cv.style.width = Math.min(760, document.querySelector(".gm-stage").clientWidth - 2) + "px"; }
  function reset() { you = { y: H / 2, h: 70 }; cpu = { y: H / 2, h: 70 }; sy = 0; sc = 0; serve(1); stat(); GM.setBest("pong-" + lvlSel.value, function (v) { return v + (v === 1 ? " win" : " wins"); }); }
  function serve(dir) { ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 7, dir: dir }; serveT = 50; trail = []; }
  function stat() { document.getElementById("you").textContent = sy; document.getElementById("cpu").textContent = sc; }
  function start() { GM.hide(); reset(); run = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function loop(t) {
    var dt = last ? Math.min(2.5, (t - last) / 16.67) : 1; last = t;
    if (keys.U) you.y -= 7.5 * dt; if (keys.D) you.y += 7.5 * dt;
    you.y = Math.max(you.h / 2, Math.min(H - you.h / 2, you.y));
    var lv = +lvlSel.value, cmax = (lv === 0 ? 3.4 : lv === 2 ? 6.2 : 4.6) + Math.max(0, sy - sc) * 0.25;
    var aim = ball.vx > 0 ? ball.y + (lv === 0 ? Math.sin(t / 400) * 30 : 0) : H / 2;
    var d = aim - cpu.y; cpu.y += Math.max(-cmax * dt, Math.min(cmax * dt, d * 0.18 * dt * 2));
    cpu.y = Math.max(cpu.h / 2, Math.min(H - cpu.h / 2, cpu.y));
    if (serveT > 0) { serveT -= dt; if (serveT <= 0) { var a = (Math.random() * 50 - 25) * Math.PI / 180, s = 5.2; ball.vx = Math.cos(a) * s * ball.dir; ball.vy = Math.sin(a) * s; } }
    else { var n = Math.ceil(Math.hypot(ball.vx, ball.vy) * dt / 4); for (var i = 0; i < n; i++) if (!sub(dt / n)) break; }
    trail.push([ball.x, ball.y]); if (trail.length > 10) trail.shift();
    draw();
    if (run) raf = requestAnimationFrame(loop);
  }
  function paddleHit(p, side) {
    var off = Math.max(-1, Math.min(1, (ball.y - p.y) / (p.h / 2))), a = off * 55 * Math.PI / 180, s = Math.min(13, Math.hypot(ball.vx, ball.vy) * 1.06);
    ball.vx = Math.cos(a) * s * side; ball.vy = Math.sin(a) * s;
  }
  function sub(k) {
    ball.x += ball.vx * k; ball.y += ball.vy * k;
    if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
    if (ball.y > H - ball.r) { ball.y = H - ball.r; ball.vy = -Math.abs(ball.vy); }
    if (ball.vx < 0 && ball.x - ball.r <= 30 && ball.x - ball.r >= 18 && Math.abs(ball.y - you.y) <= you.h / 2 + ball.r) { ball.x = 30 + ball.r; paddleHit(you, 1); }
    if (ball.vx > 0 && ball.x + ball.r >= W - 30 && ball.x + ball.r <= W - 18 && Math.abs(ball.y - cpu.y) <= cpu.h / 2 + ball.r) { ball.x = W - 30 - ball.r; paddleHit(cpu, -1); }
    if (ball.x < -20) { sc++; stat(); return point(1); }
    if (ball.x > W + 20) { sy++; stat(); return point(-1); }
    return true;
  }
  function point(dir) {
    if (sy >= 7 || sc >= 7) {
      run = false; draw(); var win = sy > sc, nw = false;
      if (win) { var n = (GM.best("pong-" + lvlSel.value) || 0) + 1; nw = GM.record("pong-" + lvlSel.value, n); } else GM.record("pong-" + lvlSel.value + "-plays", 0);
      GM.setBest("pong-" + lvlSel.value, function (v) { return v + (v === 1 ? " win" : " wins"); });
      GM.over(win ? "You win" : "Computer wins", sy + " : " + sc, "Rematch", start, nw && win);
      return false;
    }
    serve(dir); return false;
  }
  function draw() {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
    cx.strokeStyle = "rgba(0,240,255,0.25)"; cx.setLineDash([8, 10]); cx.beginPath(); cx.moveTo(W / 2, 0); cx.lineTo(W / 2, H); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = "rgba(0,240,255,0.18)"; cx.font = "900 64px " + C.head; cx.textAlign = "center"; cx.fillText(sy, W / 2 - 80, 80); cx.fillText(sc, W / 2 + 80, 80);
    cx.fillStyle = C.cyan; cx.fillRect(18, you.y - you.h / 2, 12, you.h);
    cx.fillStyle = C.red; cx.fillRect(W - 30, cpu.y - cpu.h / 2, 12, cpu.h);
    trail.forEach(function (p, i) { cx.globalAlpha = i / trail.length * .35; cx.fillStyle = C.yellow; cx.beginPath(); cx.arc(p[0], p[1], ball.r * .8, 0, 7); cx.fill(); });
    cx.globalAlpha = 1; cx.fillStyle = C.yellow; cx.beginPath(); cx.arc(ball.x, ball.y, ball.r, 0, 7); cx.fill();
  }
  function follow(e) { you.y = GM.pos(cv, e, W, H)[1]; }
  cv.addEventListener("pointermove", follow); cv.addEventListener("pointerdown", follow);
  GM.keys({ ArrowUp: function () { keys.U = 1; }, ArrowDown: function () { keys.D = 1; }, w: function () { keys.U = 1; }, s: function () { keys.D = 1; } });
  window.addEventListener("keyup", function (e) { if (e.key === "ArrowUp" || e.key === "w") keys.U = 0; if (e.key === "ArrowDown" || e.key === "s") keys.D = 0; });
  document.getElementById("new").addEventListener("click", start);
  lvlSel.addEventListener("change", function () { GM.setBest("pong-" + lvlSel.value, function (v) { return v + (v === 1 ? " win" : " wins"); }); });
  size(); reset(); draw();
  GM.over("Pong", "Mouse, finger or W / S moves your paddle on the left. First to 7.", "Start", start);
  window.GAME = { start: start, st: function () { return { sy: sy, sc: sc, ball: ball, run: run, you: you }; }, you: function (y) { you.y = y; } };
})();
