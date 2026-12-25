// Day / Night: the whole horizon around Zadar (N-E-S-W-N) as one window. Sun, Moon, planets and stars stand where they really are;
// moving the mouse (or a finger) from left to right travels through the next 24 hours. Data: #dnx-d (daynight.py) + /sky/stars.json
(function () {
  var box = document.getElementById("daynight"), c = box && box.querySelector("canvas"), B = {}; if (!c || !c.getContext) return;
  try { B = JSON.parse(document.getElementById("dnx-d").textContent); } catch (e) { }
  if (!B.b) { c.remove(); return; }
  var g = c.getContext("2d"), D = Math.PI / 180, sL = Math.sin(B.lat * D), cL = Math.cos(B.lat * D), S = null, W = 0, H = 0, hz = 0, shift = 0, want = 0, seen = false;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, MONO = '"Fira Code", monospace';
  function lst(ms) { return (280.46061837 + 360.98564736629 * (ms / 86400000 + 2440587.5 - 2451545) + B.lon) % 360; }
  function aa(ra, dec, L) {
    var h = (L - ra) * D, d = dec * D, sd = Math.sin(d), cd = Math.cos(d);
    return [Math.asin(sL * sd + cL * cd * Math.cos(h)) / D, (Math.atan2(-Math.sin(h) * cd, cL * sd - sL * cd * Math.cos(h)) / D + 360) % 360];
  }
  function at(b, ms) {
    var p = (ms / 1000 - B.t0) / B.step, i = Math.max(0, Math.min(b.ra.length - 2, Math.floor(p))), f = p - i, d = b.ra[i + 1] - b.ra[i];
    if (d > 180) d -= 360; if (d < -180) d += 360; return [b.ra[i] + d * f, b.dec[i] + (b.dec[i + 1] - b.dec[i]) * f];
  }
  function X(az) { return az / 360 * W; }
  function Y(alt) { return alt >= 0 ? hz - alt / 90 * (hz - 8) : hz - alt / 60 * (H - hz); }
  function mix(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  function rgb(a, o) { return "rgba(" + a + "," + (o == null ? 1 : o) + ")"; }
  function step(x, a, b) { return Math.max(0, Math.min(1, (x - a) / (b - a))); }
  function text(s, x, y, col, al) { g.font = "10px " + MONO; g.textAlign = al || "center"; g.fillStyle = col; g.fillText(s, x, y); }
  function size() {
    var r = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; hz = Math.round(H * 0.78);
    c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
  }
  function draw() {
    var now = Date.now(), ms = now + shift, L = lst(ms), sun = B.b[0], p = at(sun, ms), s = aa(p[0], p[1], L), day = step(s[0], -6, 12), dusk = step(s[0], -16, -2) * (1 - step(s[0], 6, 24)), dark = 1 - step(s[0], -12, -3), i, q, x, y;
    g.clearRect(0, 0, W, H);
    // sky: night -> deep cyan day, with a glow where the Sun is
    var sk = g.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, rgb(mix([7, 8, 12], [6, 48, 66], day))); sk.addColorStop(1, rgb(mix([10, 18, 26], [22, 112, 132], day))); g.fillStyle = sk; g.fillRect(0, 0, W, hz);
    [-W, 0, W].forEach(function (o) {
      var gl = g.createRadialGradient(X(s[1]) + o, hz, 0, X(s[1]) + o, hz, W * 0.3);
      gl.addColorStop(0, rgb([255, 96, 60], 0.55 * dusk)); gl.addColorStop(0.35, rgb([255, 0, 92], 0.22 * dusk)); gl.addColorStop(1, rgb([255, 0, 92], 0)); g.fillStyle = gl; g.fillRect(0, 0, W, hz);
    });
    // stars and constellation lines
    if (S && dark > 0) {
      g.strokeStyle = rgb([0, 240, 255], 0.16 * dark); g.lineWidth = 1; g.beginPath();
      S.l.forEach(function (l) {
        var o = null; l.forEach(function (r) {
          var a = aa(r[0], r[1], L), n = a[0] > 0 ? [X(a[1]), Y(a[0])] : null;
          if (n && o && Math.abs(n[0] - o[0]) < W / 4) { g.moveTo(o[0], o[1]); g.lineTo(n[0], n[1]); } o = n;
        });
      }); g.stroke();
      for (i = 0; i < S.s.length; i++) {
        q = S.s[i]; if (q[2] > 4.6) break; var a = aa(q[0], q[1], L); if (a[0] <= 0.3) continue;
        var tw = calm || q[2] > 2 ? 1 : 0.75 + 0.25 * Math.sin(now / 420 + i * 2.1);
        g.fillStyle = rgb([226, 240, 247], dark * tw * Math.max(0.22, Math.min(1, 1.05 - q[2] * 0.17))); g.beginPath(); g.arc(X(a[1]), Y(a[0]), Math.max(0.5, 1.9 - q[2] * 0.33), 0, 7); g.fill();
      }
    }
    // the way of the Sun, one full day around now
    g.lineWidth = 1.2; var o = null;
    for (i = 0; i <= 144; i++) {
      var tm = ms + (i - 72) * 600000; q = aa(p[0], p[1], lst(tm)); var n = [X(q[1]), Y(q[0]), q[0]];
      if (o && Math.abs(n[0] - o[0]) < W / 4 && i % 2) { g.strokeStyle = n[2] > 0 ? "rgba(252,238,10,.5)" : "rgba(0,240,255,.10)"; g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(n[0], n[1]); g.stroke(); } o = n;
    }
    // sea: height of the waves = the real one
    var amp = Math.min(7, 0.8 + (B.wave || 0) * 3.4), ph = calm ? 0 : now / 900, k;
    for (k = 0; k < 4; k++) {
      var y0 = hz + k * (H - hz) / 4; g.beginPath(); g.moveTo(0, H); for (x = 0; x <= W + 6; x += 6) g.lineTo(x, y0 + amp * (0.35 + k * 0.25) * Math.sin(x / (26 + k * 13) + ph * (k % 2 ? -1 : 1) + k)); g.lineTo(W, H); g.closePath();
      g.fillStyle = rgb(mix([5, 20, 28], [6, 66, 84], day * (1 - k * 0.15)), k ? 0.55 : 1); g.fill(); g.strokeStyle = rgb([0, 240, 255], 0.34 - k * 0.07); g.lineWidth = 1; g.stroke();
    }
    function shine(px, col, f) {                              // light on the water under the Sun or the Moon
      for (var j = 0; j < 9; j++) { var yy = hz + 4 + j * (H - hz - 6) / 9, w = (5 + j * 2.2) * (calm ? 1 : 0.7 + 0.3 * Math.sin(now / 300 + j * 1.7)); g.strokeStyle = rgb(col, f * (0.75 - j * 0.07)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(px - w, yy); g.lineTo(px + w, yy); g.stroke(); }
    }
    // planets, Moon, Sun
    B.b.forEach(function (b) {
      q = at(b, ms); var a = aa(q[0], q[1], L); x = X(a[1]); y = Y(a[0]);
      if (b.n === "Sun") {
        if (a[0] > -0.8) { shine(x, [252, 238, 10], 0.9); var u = g.createRadialGradient(x, y, 0, x, y, 46); u.addColorStop(0, "rgba(252,238,10,.6)"); u.addColorStop(1, "rgba(252,238,10,0)"); g.fillStyle = u; g.fillRect(x - 46, y - 46, 92, 92); g.fillStyle = "#fcee0a"; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
        else { g.strokeStyle = "rgba(252,238,10,.45)"; g.lineWidth = 1.2; g.setLineDash([2, 3]); g.beginPath(); g.arc(x, Math.min(H - 8, y), 6, 0, 7); g.stroke(); g.setLineDash([]); }
        return;
      }
      if (a[0] <= 0) return;
      if (b.n === "Moon") {
        var f = b.ill[Math.max(0, Math.min(b.ill.length - 1, Math.round((ms / 1000 - B.t0) / B.step)))], vis = 1 - day * 0.55; shine(x, [214, 232, 240], 0.65 * f * (1 - day));
        var mg = g.createRadialGradient(x, y, 0, x, y, 34); mg.addColorStop(0, rgb([214, 232, 240], 0.3 * f * (1 - day))); mg.addColorStop(1, rgb([214, 232, 240], 0)); g.fillStyle = mg; g.fillRect(x - 34, y - 34, 68, 68);
        g.fillStyle = "rgba(60,76,86,.9)"; g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.fill();
        g.fillStyle = rgb([232, 242, 247], vis); g.beginPath(); g.arc(x, y, 7.5, -Math.PI / 2, Math.PI / 2, !B.wax); g.ellipse(x, y, Math.abs(1 - 2 * f) * 7.5, 7.5, 0, Math.PI / 2, -Math.PI / 2, f > 0.5 ? !B.wax : B.wax); g.fill();
        text("Moon", x, y - 13, rgb([200, 214, 222], vis)); return;
      }
      if (dark <= 0) return; g.fillStyle = rgb([252, 238, 10], dark); g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill(); text(b.n, x, y - 8, rgb([252, 238, 10], 0.9 * dark));
    });
    // compass on the horizon + the time you are looking at
    ["N", "E", "S", "W", "N"].forEach(function (t, j) { text(t, j === 0 ? 8 : j === 4 ? W - 8 : X(j * 90), hz + 15, "rgba(140,165,178,.9)"); });
    g.font = "500 13px " + MONO; g.textAlign = "left"; g.fillStyle = shift ? "#fcee0a" : "#00f0ff";
    g.fillText(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit" }).format(ms).replace(",", ""), 14, 22);
    if (shift) { g.fillStyle = "rgba(252,238,10,.8)"; g.fillRect(0, H - 2, shift / 86400000 * W, 2); }
  }
  var last = 0; function loop(t) {
    if (!seen) return; requestAnimationFrame(loop); var move = Math.abs(want - shift) > 20000;
    if (t - last < (move ? 15 : calm ? 1000 : 60)) return; last = t; shift = move ? shift + (want - shift) * (calm ? 1 : 0.14) : want; draw();
  }
  function go(e) { var r = c.getBoundingClientRect(); want = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 86400000; }
  c.addEventListener("pointermove", go); c.addEventListener("pointerdown", go);
  ["pointerleave", "pointerup", "pointercancel"].forEach(function (n) { c.addEventListener(n, function (e) { if (n !== "pointerup" || e.pointerType !== "mouse") want = 0; }); });
  function fit() { if (c.clientWidth && (c.clientWidth !== W || c.clientHeight !== H)) { size(); draw(); } }
  window.addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(c); fit();   // Safari may run this before the styles are in
  new IntersectionObserver(function (en) {
    var v = en[en.length - 1].isIntersecting; if (v && !S) { S = { s: [], l: [] }; fetch("/sky/stars.json").then(function (r) { return r.json(); }).then(function (j) { S = j; draw(); }).catch(function () { }); }
    if (v && !seen) { seen = true; requestAnimationFrame(loop); } else if (!v) seen = false;
  }, { rootMargin: "100px" }).observe(c);
})();
