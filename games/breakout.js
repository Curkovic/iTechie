/* Brick Breaker - paddle + ball + walls of bricks. Hit position on the paddle sets the bounce angle.
   Each wall adds speed; from wall 2 some bricks need two hits. Frame-rate independent, sub-stepped collisions. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), W = 480, H = 600, cx;
  var ROWC = ["#ff003c", "#ff8a3d", "#fcee0a", "#00ff66", "#00f0ff", "#4d7dff", "#c76bff", "#f2f7fa"];
  var pad, ball, bricks, score, lives, wall, run = false, stuck = true, keys = {}, last = 0, raf, parts = [];
  function size() { var avail = Math.min(520, document.querySelector(".gm-stage").clientWidth - 2); cx = GM.fit(cv, W, H); cv.style.width = avail + "px"; }
  function build() {
    bricks = []; var rows = Math.min(8, 4 + wall), cols = 10, bw = (W - 20) / cols, bh = 20;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var hard = wall >= 2 && (r === 0 || (wall >= 3 && r % 3 === 0));
      bricks.push({ x: 10 + c * bw + 2, y: 70 + r * (bh + 4), w: bw - 4, h: bh, col: ROWC[r % ROWC.length], hp: hard ? 2 : 1, pts: (rows - r) * 10 });
    }
  }
  function serve() { stuck = true; ball = { x: pad.x, y: pad.y - 10, r: 7, vx: 0, vy: 0, sp: 5.2 + wall * 0.55 }; }
  function reset() { pad = { x: W / 2, y: H - 34, w: 90, h: 12 }; score = 0; lives = 3; wall = 1; build(); serve(); stat(); GM.setBest("breakout"); }
  function stat() { document.getElementById("score").textContent = score; document.getElementById("lives").textContent = lives; document.getElementById("wall").textContent = wall; }
  function start() { GM.hide(); reset(); run = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function launch() { if (!run) { if (!GM.shown()) start(); return; } if (!stuck) return; stuck = false; var a = (-90 + (Math.random() * 30 - 15)) * Math.PI / 180; ball.vx = Math.cos(a) * ball.sp; ball.vy = Math.sin(a) * ball.sp; }
  function burst(x, y, col) { for (var i = 0; i < 8; i++) parts.push({ x: x, y: y, vx: (Math.random() - .5) * 5, vy: (Math.random() - .5) * 5, l: 24, col: col }); }
  function loop(t) {
    var dt = last ? Math.min(2.5, (t - last) / 16.67) : 1; last = t;
    if (keys.L) pad.x -= 9 * dt; if (keys.R) pad.x += 9 * dt;
    pad.x = Math.max(pad.w / 2, Math.min(W - pad.w / 2, pad.x));
    if (stuck) { ball.x = pad.x; ball.y = pad.y - pad.h / 2 - ball.r - 1; }
    else {
      var sp = Math.hypot(ball.vx, ball.vy), n = Math.ceil(sp * dt / 3);
      for (var i = 0; i < n && run; i++) sub(dt / n);
    }
    parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }); parts = parts.filter(function (p) { return p.l > 0; });
    draw();
    if (run) raf = requestAnimationFrame(loop);
  }
  function sub(k) {
    ball.x += ball.vx * k; ball.y += ball.vy * k;
    if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
    if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y < ball.r + 30) { ball.y = ball.r + 30; ball.vy = Math.abs(ball.vy); }
    if (ball.vy > 0 && ball.y + ball.r >= pad.y - pad.h / 2 && ball.y < pad.y + pad.h / 2 && Math.abs(ball.x - pad.x) <= pad.w / 2 + ball.r) {
      var hit = Math.max(-1, Math.min(1, (ball.x - pad.x) / (pad.w / 2))), a = (-90 + hit * 62) * Math.PI / 180, s = Math.hypot(ball.vx, ball.vy);
      ball.vx = Math.cos(a) * s; ball.vy = Math.sin(a) * s; ball.y = pad.y - pad.h / 2 - ball.r;
    }
    if (ball.y > H + 20) { lives--; stat(); if (lives <= 0) return lose(); serve(); return; }
    for (var j = 0; j < bricks.length; j++) {
      var b = bricks[j], nx = Math.max(b.x, Math.min(ball.x, b.x + b.w)), ny = Math.max(b.y, Math.min(ball.y, b.y + b.h)), dx = ball.x - nx, dy = ball.y - ny;
      if (dx * dx + dy * dy > ball.r * ball.r) continue;
      var ox = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r)), oy = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
      if (ox < oy) ball.vx = ball.x < b.x + b.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx); else ball.vy = ball.y < b.y + b.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
      b.hp--; if (b.hp <= 0) { score += b.pts; burst(b.x + b.w / 2, b.y + b.h / 2, b.col); bricks.splice(j, 1); } else score += 5;
      var s2 = Math.hypot(ball.vx, ball.vy) * 1.004; var an = Math.atan2(ball.vy, ball.vx); ball.vx = Math.cos(an) * s2; ball.vy = Math.sin(an) * s2;
      stat();
      if (!bricks.length) { wall++; build(); serve(); stat(); }
      break;
    }
  }
  function lose() {
    run = false; draw();
    var nw = GM.record("breakout", score); GM.setBest("breakout");
    GM.over("Out of balls", "Score " + score + " \u00b7 reached wall " + wall + ".", "Play again", start, nw && score > 0);
  }
  function draw() {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
    cx.fillStyle = "rgba(0,240,255,0.06)"; cx.fillRect(0, 0, W, 30);
    cx.fillStyle = C.muted; cx.font = "400 12px " + C.mono; cx.textAlign = "left"; cx.fillText("SCORE " + score, 10, 19); cx.textAlign = "right";
    var lv = ""; for (var i = 0; i < lives; i++) lv += "\u25cf "; cx.fillText("WALL " + wall + "   " + lv, W - 10, 19);
    bricks.forEach(function (b) {
      cx.fillStyle = b.col; cx.globalAlpha = b.hp > 1 ? 1 : .85; cx.fillRect(b.x, b.y, b.w, b.h);
      cx.globalAlpha = 1; cx.fillStyle = "rgba(255,255,255,.25)"; cx.fillRect(b.x, b.y, b.w, 3);
      if (b.hp > 1) { cx.strokeStyle = "#ffffff"; cx.lineWidth = 2; cx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4); cx.lineWidth = 1; }
    });
    parts.forEach(function (p) { cx.globalAlpha = p.l / 24; cx.fillStyle = p.col; cx.fillRect(p.x, p.y, 3, 3); }); cx.globalAlpha = 1;
    cx.fillStyle = C.cyan; cx.fillRect(pad.x - pad.w / 2, pad.y - pad.h / 2, pad.w, pad.h);
    cx.fillStyle = C.bright; cx.fillRect(pad.x - pad.w / 2, pad.y - pad.h / 2, pad.w, 3);
    cx.fillStyle = C.bright; cx.beginPath(); cx.arc(ball.x, ball.y, ball.r, 0, 7); cx.fill();
    if (stuck && run) { cx.fillStyle = C.muted; cx.textAlign = "center"; cx.font = "400 13px " + C.mono; cx.fillText("click, tap or Space to launch", W / 2, H - 70); }
  }
  function follow(e) { var p = GM.pos(cv, e, W, H); pad.x = p[0]; if (!run) draw(); }
  cv.addEventListener("pointermove", follow);
  cv.addEventListener("pointerdown", function (e) { follow(e); launch(); });
  GM.keys({ " ": launch, ArrowLeft: function () { keys.L = 1; }, ArrowRight: function () { keys.R = 1; }, a: function () { keys.L = 1; }, d: function () { keys.R = 1; } });
  window.addEventListener("keyup", function (e) { if (e.key === "ArrowLeft" || e.key === "a") keys.L = 0; if (e.key === "ArrowRight" || e.key === "d") keys.R = 0; });
  document.getElementById("new").addEventListener("click", start);
  size(); reset(); draw();
  GM.over("Brick Breaker", "Move with mouse, finger or arrow keys. Launch with a click, tap or Space.", "Start", start);
  window.GAME = { start: start, launch: launch, st: function () { return { score: score, lives: lives, bricks: bricks.length, ball: ball, run: run }; }, pad: function (x) { pad.x = x; } };
})();
