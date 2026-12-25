// Small life in the homepage strips: On This Day timeline (slide through all events) and Word of the Day (sound wave, speaks Croatian)
(function () {
  var box = document.querySelector(".tlx"), d = document.getElementById("tlx-d");
  if (box && d) try {
    var T = JSON.parse(d.textContent), l = box.querySelector(".tlx-l"), y = box.querySelector(".odx-y"), a = box.querySelector(".odx-t"), w = box.querySelector(".tlx-w"), n = box.querySelector(".odx-n"), p = l.querySelector("b"), dots = l.querySelectorAll("i"), old = -1;
    var show = function (i) {
      if (i === old) return; if (dots[old]) dots[old].className = ""; old = i; dots[i].className = "on"; var e = T.e[i], ago = T.now - e[0];
      y.textContent = e[0]; a.textContent = e[1]; a.href = e[2]; p.style.left = e[3] + "%"; n.textContent = (i + 1) + "/" + T.e.length; w.textContent = T.day + (ago > 0 ? " · " + ago + (ago === 1 ? " year ago" : " years ago") : "");
    };
    var move = function (e) {
      var r = l.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, best = 0, i;
      for (i = 1; i < T.e.length; i++) if (Math.abs(T.e[i][3] - x) < Math.abs(T.e[best][3] - x)) best = i;
      show(best);
    };
    show(T.at); l.addEventListener("pointermove", move); l.addEventListener("pointerdown", move);
    box.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") show(T.at); });
  } catch (x) { }

  var wb = document.querySelector(".wvx"), c = wb && wb.querySelector("canvas"), b = wb && wb.querySelector("button"); if (!c || !c.getContext) return;
  var g = c.getContext("2d"), word = b.textContent.trim(), W = 0, H = 0, loud = 0, want = 0, seen = false, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function voice() { try { return speechSynthesis.getVoices().filter(function (v) { return /^hr/i.test(v.lang); })[0]; } catch (e) { return null; } }
  function env(t) { var k = t * word.length, i = Math.min(word.length - 1, Math.floor(k)), s = /[aeiou]/i.test(word[i] || "") ? 1 : /[rlmnjv]/i.test(word[i] || "") ? 0.6 : 0.32; return s * (0.45 + 0.55 * Math.sin(Math.PI * (k - i))) * Math.sin(Math.PI * Math.min(1, Math.max(0, t))); }   // vowels are loud, consonants quiet
  function draw(ms) {
    var r = Math.min(2, window.devicePixelRatio || 1); if (c.clientWidth !== W || c.clientHeight !== H) { W = c.clientWidth; H = c.clientHeight; c.width = W * r; c.height = H * r; } if (!W) return;
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); loud += (want - loud) * 0.12; var t = calm ? 0 : ms / 1000, n = Math.floor(W / 4), i, u, h;
    for (i = 0; i < n; i++) {
      u = i / (n - 1); h = env(u) * (0.7 + loud * 0.3) * (0.62 + 0.38 * Math.sin(i * 1.9 + t * (1.4 + loud * 16)) * Math.cos(i * 0.7 - t * (0.9 + loud * 9))); h = Math.max(1, h * H * 0.95);
      g.fillStyle = "rgba(252,238,10," + (0.45 + loud * 0.5) + ")"; g.fillRect(i * 4, (H - h) / 2, 2, h);
    }
  }
  function say() {
    var v = voice(); want = 1; setTimeout(function () { want = 0; }, 900 + word.length * 60); if (!v) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(word); u.voice = v; u.lang = v.lang; u.rate = 0.8; u.onend = function () { want = 0; }; speechSynthesis.speak(u); } catch (e) { }
  }
  b.addEventListener("click", say); c.addEventListener("click", say); b.addEventListener("pointerenter", function () { want = 0.5; }); b.addEventListener("pointerleave", function () { want = 0; }); try { speechSynthesis.getVoices(); } catch (e) { }
  var last = 0; function loop(t) { if (!seen) return; requestAnimationFrame(loop); if (t - last < 40) return; last = t; draw(t); } draw(0);
  new IntersectionObserver(function (en) { var v = en[en.length - 1].isIntersecting; if (v && !seen) { seen = true; requestAnimationFrame(loop); } else if (!v) seen = false; }).observe(c);
})();
