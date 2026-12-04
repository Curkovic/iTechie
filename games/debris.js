/* Debris Field - vector-style shooter in low orbit: rotate, thrust, fire; big junk splits into smaller pieces.
   Screen wraps around. Each cleared wave brings more debris. Touch: hold the on-screen buttons. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), W = 640, H = 480, cx;
  var ship, shots, rocks, parts, stars, score, ships, wave, run = false, last = 0, raf, keys = {}, cool = 0, inv = 0, respawn = 0;
  function size() { cx = GM.fit(cv, W, H); cv.style.width = Math.min(760, document.querySelector(".gm-stage").clientWidth - 2) + "px"; }
  stars = []; for (var i = 0; i < 90; i++) stars.push([Math.random() * W, Math.random() * H, Math.random()]);
  function rock(x, y, s) {
    var r = s === 3 ? 42 : s === 2 ? 24 : 13, pts = [], k = 9 + GM.rnd(4);
    for (var i = 0; i < k; i++) pts.push(r * (0.72 + Math.random() * 0.38));
    var a = Math.random() * Math.PI * 2, sp = (0.6 + Math.random() * 0.9) * (4 - s) * 0.55 + wave * 0.06;
    return { x: x, y: y, s: s, r: r, pts: pts, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a: 0, va: (Math.random() - .5) * .04 };
  }
  function newWave() {
    rocks = [];
    for (var i = 0; i < 3 + wave; i++) { var x, y; do { x = Math.random() * W; y = Math.random() * H; } while (Math.hypot(x - ship.x, y - ship.y) < 160); rocks.push(rock(x, y, 3)); }
    document.getElementById("wave").textContent = wave;
  }
  function reset() { ship = { x: W / 2, y: H / 2, a: -Math.PI / 2, vx: 0, vy: 0 }; shots = []; parts = []; score = 0; ships = 3; wave = 1; inv = 120; respawn = 0; newWave(); stat(); GM.setBest("debris"); }
  function stat() { document.getElementById("score").textContent = score; document.getElementById("ships").textContent = ships; }
  function start() { GM.hide(); reset(); run = true; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  function wrap(o) { if (o.x < 0) o.x += W; if (o.x > W) o.x -= W; if (o.y < 0) o.y += H; if (o.y > H) o.y -= H; }
  function boom(x, y, n, col) { for (var i = 0; i < n; i++) { var a = Math.random() * 7, s = Math.random() * 3; parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 30 + Math.random() * 20, col: col }); } }
  function loop(t) {
    var dt = last ? Math.min(2.5, (t - last) / 16.67) : 1; last = t;
    if (respawn > 0) { respawn -= dt; if (respawn <= 0) { ship = { x: W / 2, y: H / 2, a: -Math.PI / 2, vx: 0, vy: 0 }; inv = 150; } }
    else {
      if (keys.L) ship.a -= 0.075 * dt; if (keys.R) ship.a += 0.075 * dt;
      if (keys.U) { ship.vx += Math.cos(ship.a) * 0.16 * dt; ship.vy += Math.sin(ship.a) * 0.16 * dt; if (Math.random() < .7) parts.push({ x: ship.x - Math.cos(ship.a) * 12, y: ship.y - Math.sin(ship.a) * 12, vx: -Math.cos(ship.a) * 2 + (Math.random() - .5), vy: -Math.sin(ship.a) * 2 + (Math.random() - .5), l: 14, col: C.yellow }); }
      var sp = Math.hypot(ship.vx, ship.vy); if (sp > 6.5) { ship.vx *= 6.5 / sp; ship.vy *= 6.5 / sp; }
      ship.vx *= Math.pow(0.992, dt); ship.vy *= Math.pow(0.992, dt);
      ship.x += ship.vx * dt; ship.y += ship.vy * dt; wrap(ship);
      cool -= dt; if (keys.F && cool <= 0 && shots.length < 6) { shots.push({ x: ship.x + Math.cos(ship.a) * 14, y: ship.y + Math.sin(ship.a) * 14, vx: ship.vx + Math.cos(ship.a) * 8, vy: ship.vy + Math.sin(ship.a) * 8, l: 55 }); cool = 11; }
      if (inv > 0) inv -= dt;
    }
    shots.forEach(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; wrap(s); }); shots = shots.filter(function (s) { return s.l > 0; });
    rocks.forEach(function (r) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; wrap(r); });
    parts.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }); parts = parts.filter(function (p) { return p.l > 0; });
    for (var i = rocks.length - 1; i >= 0; i--) {
      var r = rocks[i];
      for (var j = shots.length - 1; j >= 0; j--) {
        var s = shots[j]; if (Math.hypot(s.x - r.x, s.y - r.y) < r.r) {
          shots.splice(j, 1); rocks.splice(i, 1); score += r.s === 3 ? 20 : r.s === 2 ? 50 : 100; boom(r.x, r.y, 10 + r.s * 4, C.cyan);
          if (r.s > 1) { rocks.push(rock(r.x, r.y, r.s - 1)); rocks.push(rock(r.x, r.y, r.s - 1)); }
          stat(); break;
        }
      }
    }
    if (respawn <= 0 && inv <= 0) for (i = 0; i < rocks.length; i++) if (Math.hypot(rocks[i].x - ship.x, rocks[i].y - ship.y) < rocks[i].r + 9) { crash(); break; }
    if (!rocks.length && run) { wave++; newWave(); inv = Math.max(inv, 90); }
    draw();
    if (run) raf = requestAnimationFrame(loop);
  }
  function crash() {
    boom(ship.x, ship.y, 40, C.red); ships--; stat();
    if (ships <= 0) { run = false; respawn = 1e9; draw(); var nw = GM.record("debris", score); GM.setBest("debris"); GM.over("Hull breach", "Score " + score + " \u00b7 reached wave " + wave + ".", "Launch again", start, nw && score > 0); return; }
    respawn = 70;
  }
  function draw() {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
    stars.forEach(function (s) { cx.fillStyle = "rgba(213,225,232," + (0.2 + s[2] * 0.5) + ")"; cx.fillRect(s[0], s[1], 1.5, 1.5); });
    var eg = cx.createRadialGradient(W * .5, H * 1.9, H * 1.1, W * .5, H * 1.9, H * 1.5); eg.addColorStop(0, "rgba(0,120,180,0.0)"); eg.addColorStop(.75, "rgba(0,160,220,0.10)"); eg.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = eg; cx.fillRect(0, 0, W, H);
    cx.lineWidth = 1.6;
    rocks.forEach(function (r) {
      cx.strokeStyle = r.s === 3 ? "#9fb3c1" : r.s === 2 ? "#c8d6e0" : C.bright; cx.beginPath();
      r.pts.forEach(function (d, k) { var a = r.a + k / r.pts.length * Math.PI * 2, x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d; if (k) cx.lineTo(x, y); else cx.moveTo(x, y); });
      cx.closePath(); cx.stroke();
      if (r.s === 3) { cx.strokeStyle = "rgba(255,0,60,.5)"; cx.beginPath(); cx.moveTo(r.x - 6, r.y); cx.lineTo(r.x + 6, r.y); cx.stroke(); }
    });
    cx.fillStyle = C.yellow; shots.forEach(function (s) { cx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); });
    parts.forEach(function (p) { cx.globalAlpha = Math.min(1, p.l / 25); cx.fillStyle = p.col; cx.fillRect(p.x, p.y, 2, 2); }); cx.globalAlpha = 1;
    if (respawn <= 0 && (inv <= 0 || Math.floor(inv / 6) % 2 === 0)) {
      cx.save(); cx.translate(ship.x, ship.y); cx.rotate(ship.a);
      cx.strokeStyle = C.cyan; cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(-10, -9); cx.lineTo(-6, 0); cx.lineTo(-10, 9); cx.closePath(); cx.stroke();
      cx.restore();
    }
    cx.lineWidth = 1;
    cx.fillStyle = C.muted; cx.font = "400 12px " + C.mono; cx.textAlign = "left"; cx.fillText("SCORE " + score + "   WAVE " + wave, 10, 20);
  }
  var KM = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", " ": "F", a: "L", d: "R", w: "U" };
  window.addEventListener("keydown", function (e) { var k = KM[e.key]; if (!k) return; e.preventDefault(); if (!run && k === "F" && !GM.shown()) { start(); return; } keys[k] = 1; });
  window.addEventListener("keyup", function (e) { var k = KM[e.key]; if (k) keys[k] = 0; });
  Array.prototype.forEach.call(document.querySelectorAll("#pad button"), function (b) {
    var k = KM[b.getAttribute("data-k")];
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); keys[k] = 1; });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, function () { keys[k] = 0; }); });
  });
  document.getElementById("new").addEventListener("click", start);
  size(); reset(); draw();
  GM.over("Debris Field", "Left / right rotate, up thrusts, Space fires. Big chunks split into smaller, faster ones.", "Launch", start);
  window.GAME = { start: start, keys: keys, st: function () { return { score: score, ships: ships, rocks: rocks.length, wave: wave, run: run }; } };
})();
