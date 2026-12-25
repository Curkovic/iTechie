// Launches + people in orbit: a dotted world with the real day and night on it, launch pads, and the ISS and Tiangong flying live with their crews.
// Data: #orb-d (orbit.py). Orbits: two-line elements with the Earth's flattening (J2), good to a fraction of a degree for days. Land: Natural Earth, 1.5 degree dots.
(function () {
  var box = document.querySelector(".orb"), c = box && box.querySelector("canvas"), O = {}; if (!c || !c.getContext) return;
  try { O = JSON.parse(document.getElementById("orb-d").textContent); } catch (e) { } if (!O.s) { c.remove(); return; }
  var HEX = "0000000000e00007e03fffffffe00000700000000000000c00000000000000000000003d8e31c000ffffffe0000000000001e00003fff0000f0000000000000007c0000000003fffffc000000000000e00003fff8000000000000000000007bac6cfc0001fffff800000000000180303fffffffc04000000c0010000023fc0cfff0007ffff8000000000000c077ffffffffefff80000001fffc0fa3ffbc107e00fffff00000007fc0000877fffffffffffffc07c807ffffffff0c379c1e007fff80000003fffc637fbbfffffffffffffffffec0fffffffffffff81fe0fff800000007fffe3ffff7fffffffffffffffff187ffffffffffffd0fe407f8007e0000fc7e1fffffffffffffffffffffff0007fffffffffff360f807f800300003f9fffffffffffffffffffffffffe003fffffffffffc08e3001f00000000ff3fffffffffffffffffffffffffc003ffbffffffff800fc000600000001ff3ffffffffffffffffffffff0fc0000f801fffffff800fcc00000000000ff0ffffffffffffffffffff26180000014001ffffffc007fe000000000800e0fffffffffffffffffff800700000060000fffffffc07fe000000000c06e3fffffffffffffffffff000f800002000007fffffff9fffc0000000160207ffffffffffffffffffc000f000000000013fffffff9fffe0000000371ffffffffffffffffffffffe00e000000000001fffffffdfffc0000000079fffffffffffffffffffffff008000000000003fffffffffff000000000c7ffffffffffffffffffffffd000000000000000fffffffffd87000000007fffffffffffffffffffffff80000000000000007fffffffff81800000003fffffffffffffffffffffff80000000000000007ffffffffff0000000001fffff27ffffffffffffffff00000000000000007ffffffffe80000000001ff3fe03fffffffffffffffe30000000000000007ffffffff80000000003fc18fc00fffffffffffffff070000000000000007ffffffff00000000003f8067e79ffffffffffffffc000000000000000007fffffffe00000000003f00263fffffffffffffff58060000000000000003fffffffc00000000003f00233ffffffffffffffe1c040000000000000001fffffff800000000000e2e003fffffffffffffff8c1c0000000000000001fffffff800000000000ffe0082ffffffffffffff0cfc00000000000000007ffffff000000000001ffe0000ffffffffffffff01e000000000000000003fffffc000000000003fffc601ffffffffffffff8100000000000000000007ffffc000000000007ffff7ffffffffffffffff8000000000000000000017ff904000000000007fffffffff3fffffffffff800000000000000000000bfe00400000000001fffffffcff9fffffffffff8000000000000000000005fe00680000000003fffffffeffc7ffffffffff0000000000000000000004fe00000000000003fffffffe7fcc07fffffffe00000000000000000000027e00000000000007ffffffff3ffe03fffffffc80000000000000000000003e00180000000007ffffffffbfff03ffe7ffe000000000000000000000003e0c0c0000000007ffffffff9ffe007fc3fe0000000000000000000000001f1c00c000000007ffffffff9ffc007f01fec0000000000000000000000007f8000000000007ffffffffcff8007e01fe00c000000000000000000000013f000000000007ffffffffcfe0007c007f008000000000000000000000001f000000000007fffffffff7800038007f8080000000000000000000000003000000000007fffffffffc00003c003f8020000000000000000000000001014000000003fffffffff8c0003800070040000000000000000000000001837e00000001ffffffffffc0001c000200000000000000000000000000006fff00000001ffffffffff800014006000300000000000000000000000000fff80000000ffffffffff800004003000100000000000000000000000000ffff80000003f1fffffff0000000198060000000000000000000000000007fffc0000000003ffffff00000000d80c000000000000000000000000000ffffc0000000003fffffe00000000683e000000000000000000000000001ffffe0000000003fffff800000000387ee40000000000000000000000003fffff8000000003fffff000000000187c008000000000000000000000003fffffc000000003ffffe0000000001c7d80d800000000000000000000003ffffffc00000001ffffe0000000000e0c48ff00000000000000000000003fffffff00000000ffffc0000000000600400f80000000000000000000003fffffff80000000ffffc0000000000320004fc0000000000000000000001fffffff800000007fffc0000000000038800f60200000000000000000000fffffff000000007fffe0000000000000200030000000000000000000000ffffffe000000007fffe00000000000000080000000000000000000000007fffffe000000007fffe000000000000001e3000000000000000000000007fffffc00000000ffffe08000000000000be3000000000000000000000003fffffc00000000ffffe1c000000000001fe3800000000000000000000000fffffc00000000ffffc78000000000003ffb8000000000000000000000007ffffc00000000ffff078000000000007fffc000000000000000000000007ffff8000000007ffe03000000000001ffffe004000000000000000000007ffff8000000007fff07000000000007fffff002000000000000000000007fffe0000000003fff0700000000000ffffff800000000000000000000007fff00000000003ffe0600000000000ffffffc00000000000000000000007fff00000000003ffc0000000000000ffffffc00000000000000000000007fff00000000003ffc0000000000000ffffffc0000000000000000000000fffe00000000001ff800000000000007fffffc0000000000000000000000fffc00000000000ff000000000000007fffffc0000000000000000000000fff800000000000fe000000000000007f87ffc0000000000000000000000fff000000000000f8000000000000007e02ff80000000000000000000000ffc00000000000000000000000000000000ff00010000000000000000001ffc000000000000000000000000000000007f00008000000000000000001ff800000000000000000000000000000000340000e000000000000000001fe000000000000000000000000000000000000000c000000000000000001f80000000000000000000000000000000000600008000000000000000003f80000000000000000000000000000000000600030000000000000000003f000000000000000000000000000000000000000c0000000000000000003e000000000000000000000000000000000000001c0000000000000000003f00000000000000000000000000000000000000000000000000000000003e00000000000000000000000000000000000000000000000000000000003c00000000000000000000000000000000000000000000000000000000003c18000000000000000000000000000000000000000000000000000000003e00000000000000000000000000000000000000000", g = c.getContext("2d"), D = Math.PI / 180, COL = 240, ROW = 88, TOP = 78, BOT = -54, W = 0, H = 0, land = [], base = null, baseAt = 0, seen = false, pick = -1, mono = '"Fira Code", monospace';
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (var r = 0; r < ROW; r++) for (var q = 0; q < COL; q++) { var k = r * COL + q; if (parseInt(HEX[k >> 2], 16) >> (3 - (k & 3)) & 1) land.push([-180 + (q + 0.5) * 1.5, TOP - (r + 0.5) * 1.5]); }
  function X(lo) { return (lo + 180) / 360 * W; }
  function Y(la) { return (TOP - la) / (TOP - BOT) * H; }
  function gmst(ms) { return (280.46061837 + 360.98564736629 * (ms / 86400000 + 2440587.5 - 2451545)) % 360; }
  function wrap(a) { return ((a + 180) % 360 + 360) % 360 - 180; }
  function sun(ms) {
    var n = ms / 86400000 + 2440587.5 - 2451545, m = (357.528 + 0.9856003 * n) * D, l = (280.46 + 0.9856474 * n + 1.915 * Math.sin(m) + 0.02 * Math.sin(2 * m)) * D, ob = 23.439 * D;
    return [wrap(Math.atan2(Math.cos(ob) * Math.sin(l), Math.cos(l)) / D - gmst(ms)), Math.asin(Math.sin(ob) * Math.sin(l)) / D];
  }
  function sat(o, ms) {                                   // o = epoch, inclination, node, eccentricity, perigee, mean anomaly, revs per day, drag
    var t = ms / 1000 - o[0], d = t / 86400, n = o[6] * 2 * Math.PI / 86400, a = Math.pow(398600.4418 / (n * n), 1 / 3), i = o[1] * D, f = 1.5 * 0.00108262668 * Math.pow(6378.137 / a, 2) * n;
    var node = o[2] * D - f * Math.cos(i) * t, peri = o[4] * D + f * (2 - 2.5 * Math.sin(i) * Math.sin(i)) * t, M = o[5] * D + n * t + 2 * Math.PI * o[7] * d * d, v = M + 2 * o[3] * Math.sin(M), u = peri + v;
    return [wrap((node + Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u))) / D - gmst(ms)), Math.asin(Math.sin(i) * Math.sin(u)) / D];
  }
  window.orbSat = sat;
  function rgb(a, o) { return "rgba(" + a + "," + o + ")"; }
  function dpr() { return Math.min(2, window.devicePixelRatio || 1); }
  function size() { var p = dpr(); W = c.clientWidth; H = c.clientHeight; c.width = W * p; c.height = H * p; g.setTransform(p, 0, 0, p, 0, 0); base = null; }
  function world(ms) {                                    // the dots change slowly, so they are painted once a minute
    var p = dpr(), b = document.createElement("canvas"), z = b.getContext("2d"), s = sun(ms), sd = Math.sin(s[1] * D), cd = Math.cos(s[1] * D), R = Math.max(0.55, W / COL * 0.36);
    b.width = W * p; b.height = H * p; z.setTransform(p, 0, 0, p, 0, 0);
    land.forEach(function (l) {
      var h = Math.asin(Math.sin(l[1] * D) * sd + Math.cos(l[1] * D) * cd * Math.cos((l[0] - s[0]) * D)) / D, t = Math.max(0, Math.min(1, (h + 7) / 14)), edge = Math.exp(-h * h / 14);
      z.fillStyle = rgb([Math.round(20 + 170 * edge), Math.round(92 + 148 * t - 60 * edge), Math.round(112 + 143 * t - 20 * edge)], (0.42 + 0.42 * t).toFixed(2)); z.beginPath(); z.arc(X(l[0]), Y(l[1]), R, 0, 7); z.fill();
    });
    base = b; baseAt = ms;
  }
  function text(s, x, y, col, size) { g.font = (size || 10) + "px " + mono; var w = g.measureText(s).width; x = Math.max(4, Math.min(W - w - 4, x)); g.fillStyle = "rgba(9,12,16,.8)"; g.fillRect(x - 3, y - 9, w + 6, 13); g.fillStyle = col; g.fillText(s, x, y); }
  function man(x, y, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y - 3.4, 1.9, 0, 7); g.fill(); g.beginPath(); g.arc(x, y + 1.6, 2.6, Math.PI, 0); g.fill(); }
  function draw() {
    var ms = Date.now(), t = calm ? 0 : ms / 1000, i, j; if (!base || ms - baseAt > 60000) world(ms);
    g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0, W, H); g.textAlign = "left";
    // pads: the next launch is red, the others cyan
    for (i = O.p.length - 1; i >= 0; i--) {
      var p = O.p[i], x = X(p[0]), y = Y(p[1]), col = i ? [0, 240, 255] : [255, 0, 60], on = i === (pick < 0 ? 0 : pick), f = (t * (on ? 0.7 : 0.35) + i * 0.37) % 1;
      g.strokeStyle = rgb(col, (1 - f) * (on ? 0.9 : 0.5)); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 3 + f * (on ? 16 : 8), 0, 7); g.stroke();
      g.fillStyle = rgb(col, 1); g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 3.4, y + 3); g.lineTo(x - 3.4, y + 3); g.closePath(); g.fill();
    }
    var h = O.p[pick < 0 ? 0 : pick]; if (h) text(h[2], X(h[0]) + 12, Y(h[1]) - 8, pick > 0 ? "#00f0ff" : "#ff4d73");
    g.fillStyle = "#fcee0a"; g.beginPath(); g.arc(X(15.23), Y(44.12), 2, 0, 7); g.fill();                        // Zadar
    // stations: where they were (45 min), where they go next (one round), and the crew on board
    O.s.forEach(function (s) {
      var a, b = null; g.lineWidth = 1.1;
      for (j = -45; j <= 92; j++) {
        a = sat(s.o, ms + j * 60000); if (b && Math.abs(a[0] - b[0]) < 180) { g.strokeStyle = j <= 0 ? rgb([252, 238, 10], 0.65 * (1 + j / 46)) : rgb([252, 238, 10], j % 2 ? 0.26 : 0); g.beginPath(); g.moveTo(X(b[0]), Y(b[1])); g.lineTo(X(a[0]), Y(a[1])); g.stroke(); } b = a;
      }
      a = sat(s.o, ms); var x = X(a[0]), y = Y(a[1]), w = s.c * 7 + 2, gl = g.createRadialGradient(x, y, 0, x, y, 20); gl.addColorStop(0, "rgba(252,238,10,.45)"); gl.addColorStop(1, "rgba(252,238,10,0)"); g.fillStyle = gl; g.fillRect(x - 20, y - 20, 40, 40);
      g.fillStyle = "#fcee0a"; g.fillRect(x - 2.5, y - 1.5, 5, 3); g.fillRect(x - 9, y - 3.5, 5, 7); g.fillRect(x + 4, y - 3.5, 5, 7);
      var lx = Math.max(6, Math.min(W - w - 6, x - w / 2)), ly = y > 48 ? y - 16 : y + 28;
      g.fillStyle = "rgba(9,12,16,.8)"; g.fillRect(lx - 3, ly - 7, w + 5, 12); for (i = 0; i < s.c; i++) man(lx + 4 + i * 7, ly + 1 + (calm ? 0 : Math.sin(t * 1.3 + i * 1.9) * 1.1), "#f2f7fa");
      text(s.n, x - s.n.length * 3, y > 48 ? ly - 11 : ly + 17, "#fcee0a");
    });
  }
  function fit() { if (c.clientWidth && (c.clientWidth !== W || c.clientHeight !== H)) { size(); draw(); } }
  window.addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(c); fit();
  [].forEach.call(box.querySelectorAll("[data-i]"), function (li) {                                                 // point at a launch: its pad lights up on the map
    li.addEventListener("pointerenter", function () { pick = +li.getAttribute("data-i"); draw(); }); li.addEventListener("pointerleave", function () { pick = -1; });
  });
  var last = 0; function loop(t) { if (!seen) return; requestAnimationFrame(loop); if (t - last < (calm ? 1000 : 50)) return; last = t; draw(); }
  new IntersectionObserver(function (en) { var v = en[en.length - 1].isIntersecting; if (v && !seen) { seen = true; requestAnimationFrame(loop); } else if (!v) seen = false; }, { rootMargin: "80px" }).observe(c);
})();
