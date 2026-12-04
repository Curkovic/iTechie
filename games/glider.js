/* Bura Glider - a Zadar seagull flaps between masts over the evening Adriatic. Bura gusts push it down now and then.
   Frame-rate independent physics; one point per gap. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), W = 420, H = 600, cx, SEA = 540;
  var bird, poles, score, run = false, dead = false, last = 0, raf, t = 0, gust = 0, nextGust, streaks = [], skyline = [];
  function size() { cx = GM.fit(cv, W, H); cv.style.width = Math.min(460, document.querySelector(".gm-stage").clientWidth - 2) + "px"; }
  (function () { var x = 0; while (x < W * 2) { var w = 18 + Math.random() * 40, h = 14 + Math.random() * 34; skyline.push([x, w, h]); x += w + 2; } skyline.push([150, 12, 78]); skyline.push([300, 26, 40]); })();
  function reset() { bird = { x: 110, y: 260, v: 0, r: 12 }; poles = []; score = 0; t = 0; gust = 0; nextGust = 300 + Math.random() * 200; streaks = []; dead = false; document.getElementById("score").textContent = 0; GM.setBest("glider"); }
  function start() { GM.hide(); reset(); run = true; last = 0; cancelAnimationFrame(raf); flap(); raf = requestAnimationFrame(loop); }
  function flap() { if (!run) { if (!GM.shown()) start(); return; } if (!dead) bird.v = -6.6; }
  function speed() { return 2.4 + Math.min(1.6, score * 0.04); }
  function gap() { return Math.max(128, 168 - score * 1.5); }
  function loop(now) {
    var dt = last ? Math.min(2.5, (now - last) / 16.67) : 1; last = now; t += dt;
    var g = 0.36 + (gust > 0 ? 0.22 : 0);
    bird.v = Math.min(9, bird.v + g * dt); bird.y += bird.v * dt;
    if (!dead) {
      poles.forEach(function (p) { p.x -= speed() * dt; if (!p.done && p.x + 30 < bird.x) { p.done = true; score++; document.getElementById("score").textContent = score; } });
      poles = poles.filter(function (p) { return p.x > -80; });
      var lastX = poles.length ? poles[poles.length - 1].x : 0;
      if (!poles.length || lastX < W - 210) { var gp = gap(), top = 70 + Math.random() * (SEA - 70 - gp - 60); poles.push({ x: W + 20, top: top, gap: gp, done: false }); }
      nextGust -= dt; if (nextGust <= 0) { gust = 70; nextGust = 340 + Math.random() * 260; }
      if (gust > 0) { gust -= dt; if (Math.random() < 0.6) streaks.push({ x: W + 10, y: Math.random() * SEA, l: 30 + Math.random() * 50 }); }
      if (bird.y - bird.r < 0) { bird.y = bird.r; bird.v = 0; }
      if (bird.y + bird.r > SEA) return die();
      for (var i = 0; i < poles.length; i++) { var p = poles[i]; if (bird.x + bird.r - 4 > p.x && bird.x - bird.r + 4 < p.x + 30 && (bird.y - bird.r + 4 < p.top || bird.y + bird.r - 4 > p.top + p.gap)) return die(); }
    }
    streaks.forEach(function (s) { s.x -= 14 * dt; }); streaks = streaks.filter(function (s) { return s.x + s.l > 0; });
    draw();
    if (run) raf = requestAnimationFrame(loop);
  }
  function die() {
    dead = true; run = false; draw();
    var nw = GM.record("glider", score); GM.setBest("glider");
    GM.over("Splash", "The seagull made it through " + score + (score === 1 ? " gap." : " gaps."), "Fly again", start, nw && score > 0);
  }
  function draw() {
    var sky = cx.createLinearGradient(0, 0, 0, SEA); sky.addColorStop(0, "#060a1a"); sky.addColorStop(.65, "#1b1640"); sky.addColorStop(1, "#5a2140");
    cx.fillStyle = sky; cx.fillRect(0, 0, W, SEA);
    cx.fillStyle = "rgba(255,200,120,0.55)"; cx.beginPath(); cx.arc(W * .78, SEA - 8, 34, Math.PI, 0); cx.fill();
    var off = (t * 0.3) % (W * 2);
    cx.fillStyle = "#0b0d1c";
    skyline.forEach(function (b) { var x = b[0] - off; if (x < -60) x += W * 2; cx.fillRect(x, SEA - b[2], b[1], b[2]); });
    var sea = cx.createLinearGradient(0, SEA, 0, H); sea.addColorStop(0, "#0b2a3f"); sea.addColorStop(1, "#04101a"); cx.fillStyle = sea; cx.fillRect(0, SEA, W, H - SEA);
    cx.strokeStyle = "rgba(0,240,255,0.25)"; for (var k = 0; k < 4; k++) { cx.beginPath(); for (var x = 0; x <= W; x += 10) { var y = SEA + 10 + k * 13 + Math.sin(x * .05 + t * .08 + k) * 2.5; if (x) cx.lineTo(x, y); else cx.moveTo(x, y); } cx.stroke(); }
    poles.forEach(function (p) {
      [[0, p.top], [p.top + p.gap, SEA - p.top - p.gap]].forEach(function (seg, i) {
        var g = cx.createLinearGradient(p.x, 0, p.x + 30, 0); g.addColorStop(0, "#1a2733"); g.addColorStop(.5, "#3a5266"); g.addColorStop(1, "#141e27");
        cx.fillStyle = g; cx.fillRect(p.x + 8, seg[0], 14, seg[1]);
        cx.fillStyle = "#00f0ff"; cx.fillRect(p.x, i ? seg[0] : seg[0] + seg[1] - 8, 30, 8);
        cx.strokeStyle = "rgba(200,220,235,0.25)"; cx.beginPath();
        if (i) { cx.moveTo(p.x + 15, seg[0] + 8); cx.lineTo(p.x - 18, SEA); cx.moveTo(p.x + 15, seg[0] + 8); cx.lineTo(p.x + 48, SEA); }
        cx.stroke();
      });
    });
    cx.strokeStyle = "rgba(213,225,232,0.5)"; streaks.forEach(function (s) { cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x + s.l, s.y + 6); cx.stroke(); });
    if (gust > 0) { cx.fillStyle = "rgba(213,225,232," + Math.min(.8, gust / 40) + ")"; cx.font = "700 16px " + C.head; cx.textAlign = "right"; cx.fillText("BURA \u2198", W - 14, 28); }
    cx.save(); cx.translate(bird.x, bird.y); cx.scale(1.35, 1.35); cx.rotate(Math.max(-.5, Math.min(.9, bird.v * .07)));
    var wing = Math.sin(t * (dead ? 0 : .5)) * 9;
    cx.strokeStyle = "#e9eef2"; cx.lineWidth = 3; cx.lineCap = "round";
    cx.beginPath(); cx.moveTo(-14, -2 - wing); cx.quadraticCurveTo(-6, -10 - wing * .5, 0, -2); cx.quadraticCurveTo(6, -10 - wing * .5, 14, -2 - wing); cx.stroke();
    cx.fillStyle = "#f2f7fa"; cx.beginPath(); cx.ellipse(0, 2, 12, 6.5, 0, 0, 7); cx.fill();
    cx.fillStyle = "#7d8c97"; cx.beginPath(); cx.moveTo(-12, 2); cx.lineTo(-19, -1); cx.lineTo(-18, 6); cx.fill();
    cx.fillStyle = "#ffb000"; cx.beginPath(); cx.moveTo(11, 0); cx.lineTo(19, 2); cx.lineTo(11, 4); cx.fill();
    cx.fillStyle = "#04060a"; cx.beginPath(); cx.arc(7, 0, 1.6, 0, 7); cx.fill();
    cx.restore(); cx.lineWidth = 1;
    cx.fillStyle = C.bright; cx.font = "900 34px " + C.head; cx.textAlign = "center"; if (run || dead) cx.fillText(score, W / 2, 60);
  }
  cv.addEventListener("pointerdown", function (e) { e.preventDefault(); flap(); });
  GM.keys({ " ": flap, ArrowUp: flap, w: flap });
  document.getElementById("new").addEventListener("click", start);
  size(); reset(); draw();
  GM.over("Bura Glider", "Click, tap or Space to flap. Fly through the gaps between the masts; watch out for bura gusts.", "Fly", start);
  window.GAME = { start: start, flap: flap, st: function () { return { bird: bird, poles: poles, score: score, run: run }; } };
})();
