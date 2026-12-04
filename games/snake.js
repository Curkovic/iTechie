/* Signal Snake - eat packets, grow, avoid yourself (and the walls, except on slow). Keys, swipe or on-screen pad. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), N = 22, S = 24, W, cx, speedSel = document.getElementById("speed");
  var snake, dir, queue, food, bonus, score, run = false, paused = false, timer, wrap, step;
  function size() { var avail = Math.min(560, document.querySelector(".gm-stage").clientWidth - 2); S = Math.floor(avail / N); W = S * N; cx = GM.fit(cv, W, W); }
  function free() { var c; do { c = [GM.rnd(N), GM.rnd(N)]; } while (snake.some(function (s) { return s[0] === c[0] && s[1] === c[1]; }) || (food && food[0] === c[0] && food[1] === c[1])); return c; }
  function reset() {
    snake = [[11, 11], [10, 11], [9, 11]]; dir = [1, 0]; queue = []; score = 0; food = null; food = free(); bonus = null;
    wrap = speedSel.value === "0"; step = speedSel.value === "2" ? 70 : speedSel.value === "0" ? 150 : 110;
    stat(); GM.setBest("snake-" + speedSel.value); draw();
  }
  function start() { GM.hide(); reset(); run = true; paused = false; clearTimeout(timer); loop(); }
  function stat() { document.getElementById("score").textContent = score; document.getElementById("len").textContent = snake.length; }
  function loop() {
    if (!run) return;
    if (!paused) tickOnce();
    timer = setTimeout(loop, Math.max(45, step - Math.floor(score / 50) * 4));
  }
  function tickOnce() {
    if (queue.length) { var q = queue.shift(); if (q[0] !== -dir[0] || q[1] !== -dir[1]) dir = q; }
    var h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    if (wrap) { h[0] = (h[0] + N) % N; h[1] = (h[1] + N) % N; }
    var eat = h[0] === food[0] && h[1] === food[1], beat = bonus && h[0] === bonus.c[0] && h[1] === bonus.c[1];
    var body = eat ? snake : snake.slice(0, -1);
    if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || body.some(function (s) { return s[0] === h[0] && s[1] === h[1]; })) return die();
    snake.unshift(h);
    if (eat) { score += 10; food = free(); if (!bonus && Math.random() < 0.25) bonus = { c: free(), t: 40 }; }
    else snake.pop();
    if (beat) { score += 50; bonus = null; }
    if (bonus && --bonus.t <= 0) bonus = null;
    stat(); draw();
  }
  function die() {
    run = false; draw(true);
    var nw = GM.record("snake-" + speedSel.value, score); GM.setBest("snake-" + speedSel.value);
    GM.over("Signal lost", "Score " + score + ", length " + snake.length + ".", "Play again", start, nw && score > 0);
  }
  function draw(dead) {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, W);
    cx.strokeStyle = "rgba(0,240,255,0.05)"; cx.lineWidth = 1;
    for (var i = 1; i < N; i++) { cx.beginPath(); cx.moveTo(i * S + .5, 0); cx.lineTo(i * S + .5, W); cx.moveTo(0, i * S + .5); cx.lineTo(W, i * S + .5); cx.stroke(); }
    if (!wrap) { cx.strokeStyle = "rgba(255,0,60,0.5)"; cx.strokeRect(1, 1, W - 2, W - 2); }
    cx.fillStyle = C.yellow; cx.fillRect(food[0] * S + S * .25, food[1] * S + S * .25, S * .5, S * .5);
    cx.strokeStyle = C.yellow; cx.strokeRect(food[0] * S + S * .12 + .5, food[1] * S + S * .12 + .5, S * .76, S * .76);
    if (bonus) { cx.fillStyle = bonus.t % 4 < 2 ? C.red : "#ff6a8a"; cx.beginPath(); cx.arc(bonus.c[0] * S + S / 2, bonus.c[1] * S + S / 2, S * .38, 0, 7); cx.fill(); }
    snake.forEach(function (s, k) {
      var a = 1 - k / (snake.length + 6);
      cx.fillStyle = dead ? "rgba(255,0,60," + a + ")" : k ? "rgba(0,240,255," + (0.35 + a * 0.6) + ")" : C.bright;
      cx.fillRect(s[0] * S + 1.5, s[1] * S + 1.5, S - 3, S - 3);
    });
    var hd = snake[0]; cx.fillStyle = C.bg;
    var ex = hd[0] * S + S / 2 + dir[0] * S * .18, ey = hd[1] * S + S / 2 + dir[1] * S * .18;
    cx.fillRect(ex - dir[1] * S * .2 - 2, ey - dir[0] * S * .2 - 2, 4, 4); cx.fillRect(ex + dir[1] * S * .2 - 2, ey + dir[0] * S * .2 - 2, 4, 4);
    if (paused) { cx.fillStyle = "rgba(4,6,10,.7)"; cx.fillRect(0, 0, W, W); cx.fillStyle = C.cyan; cx.font = "700 22px " + C.head; cx.textAlign = "center"; cx.fillText("PAUSED", W / 2, W / 2); }
  }
  function turn(d) {
    if (!run) { if (!GM.shown()) start(); return; }
    var last = queue.length ? queue[queue.length - 1] : dir;
    if (d[0] === last[0] && d[1] === last[1]) return;
    if (queue.length < 3) queue.push(d);
  }
  var D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  GM.keys({ ArrowUp: function () { turn(D.up); }, ArrowDown: function () { turn(D.down); }, ArrowLeft: function () { turn(D.left); }, ArrowRight: function () { turn(D.right); },
    w: function () { turn(D.up); }, s: function () { turn(D.down); }, a: function () { turn(D.left); }, d: function () { turn(D.right); },
    " ": function () { if (run) { paused = !paused; draw(); } else if (!GM.shown()) start(); } });
  GM.swipe(document.querySelector(".gm-stage"), function (d) { turn(D[d]); });
  Array.prototype.forEach.call(document.querySelectorAll("#pad button"), function (b) {
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); var k = b.getAttribute("data-k"); turn(D[k.replace("Arrow", "").toLowerCase()]); });
  });
  document.getElementById("new").addEventListener("click", start);
  speedSel.addEventListener("change", function () { run = false; clearTimeout(timer); reset(); GM.over("Signal Snake", "Arrow keys, WASD or swipe to steer.", "Start", start); });
  size(); reset();
  GM.over("Signal Snake", "Arrow keys, WASD or swipe to steer. Eat the yellow packets; red ones are worth 50 but fade fast.", "Start", start);
  window.GAME = { start: start, tick: tickOnce, st: function () { return { snake: snake, food: food, score: score, run: run }; }, turn: function (d) { turn(D[d]); } };
})();
