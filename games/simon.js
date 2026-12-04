/* Signal Repeat - memory sequence game with four pads and Web Audio tones (no sound files). */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, W, sndBtn = document.getElementById("sound");
  var PADS = [{ c: "#00f0ff", f: 392 }, { c: "#fcee0a", f: 329.63 }, { c: "#00ff66", f: 261.63 }, { c: "#ff003c", f: 196 }];
  var seq, pos, lit = -1, phase = "idle", sound = true, ac = null, round = 0, timers = [];
  function size() { var avail = Math.min(440, document.querySelector(".gm-stage").clientWidth - 2); W = avail; cx = GM.fit(cv, W, W); }
  function tone(f, ms, type) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(); o.type = type || "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + ms / 1000);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000 + 0.05);
    } catch (e) {}
  }
  function rect(i) { var h = W / 2, g = W * .03; return [(i % 2) * h + g, Math.floor(i / 2) * h + g, h - 2 * g, h - 2 * g]; }
  function draw() {
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, W);
    for (var i = 0; i < 4; i++) {
      var r = rect(i), on = i === lit;
      cx.globalAlpha = on ? 1 : 0.22; cx.fillStyle = PADS[i].c; cx.fillRect(r[0], r[1], r[2], r[3]);
      cx.globalAlpha = 1; cx.strokeStyle = PADS[i].c; cx.lineWidth = 2; cx.strokeRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2); cx.lineWidth = 1;
      cx.fillStyle = on ? C.bg : PADS[i].c; cx.font = "700 " + Math.round(W * .05) + "px " + C.mono; cx.textAlign = "center"; cx.textBaseline = "middle";
      cx.fillText(i + 1, r[0] + r[2] / 2, r[1] + r[3] / 2);
    }
    cx.fillStyle = C.bg; cx.beginPath(); cx.arc(W / 2, W / 2, W * .16, 0, 7); cx.fill();
    cx.strokeStyle = C.lineS; cx.beginPath(); cx.arc(W / 2, W / 2, W * .16, 0, 7); cx.stroke();
    cx.fillStyle = phase === "input" ? C.cyan : C.muted; cx.font = "700 " + Math.round(W * .075) + "px " + C.head; cx.fillText(round || "", W / 2, W / 2 - W * .02);
    cx.font = "400 " + Math.round(W * .028) + "px " + C.mono; cx.fillText(phase === "input" ? "YOUR TURN" : phase === "show" ? "WATCH" : "", W / 2, W / 2 + W * .06);
  }
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function start() { GM.hide(); clear(); seq = []; round = 0; GM.setBest("simon"); next(); }
  function next() {
    seq.push(GM.rnd(4)); round = seq.length; document.getElementById("round").textContent = round;
    phase = "show"; draw(); var gap = Math.max(260, 560 - round * 22), t = 600;
    seq.forEach(function (p) {
      later(function () { lit = p; tone(PADS[p].f, gap * .8); draw(); }, t);
      later(function () { lit = -1; draw(); }, t + gap * .75); t += gap;
    });
    later(function () { phase = "input"; pos = 0; draw(); }, t);
  }
  function hit(i) {
    if (phase !== "input") return;
    lit = i; tone(PADS[i].f, 260); draw(); later(function () { if (lit === i) { lit = -1; draw(); } }, 220);
    if (i !== seq[pos]) {
      phase = "idle"; clear(); tone(110, 600, "sawtooth"); lit = -1; draw();
      var score = round - 1, nw = GM.record("simon", score); GM.setBest("simon");
      later(function () { GM.over("Signal broken", "You repeated " + score + (score === 1 ? " round" : " rounds") + " correctly.", "Try again", start, nw && score > 0); }, 500);
      return;
    }
    pos++;
    if (pos === seq.length) { phase = "wait"; later(next, 700); }
  }
  cv.addEventListener("pointerdown", function (e) {
    var p = GM.pos(cv, e, W, W);
    if (Math.hypot(p[0] - W / 2, p[1] - W / 2) < W * .16) return;
    hit((p[0] > W / 2 ? 1 : 0) + (p[1] > W / 2 ? 2 : 0));
  });
  GM.keys({ "1": function () { hit(0); }, "2": function () { hit(1); }, "3": function () { hit(2); }, "4": function () { hit(3); } });
  sndBtn.addEventListener("click", function () { sound = !sound; sndBtn.textContent = sound ? "sound: on" : "sound: off"; });
  document.getElementById("new").addEventListener("click", start);
  window.GAME = { start: start, hit: hit, st: function () { return { seq: seq, phase: phase, round: round }; } };
  size(); draw(); GM.setBest("simon");
  GM.over("Signal Repeat", "Watch the pads light up, then repeat the sequence. One more step every round.", "Start", start);
})();
