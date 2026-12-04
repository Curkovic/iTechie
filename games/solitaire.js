/* Solitaire (Klondike) - draw 1 or 3, unlimited redeals. Tap a card to send it to the best legal spot
   (foundation first), or drag it. Undo, and auto-finish once every card is face up. Best = fastest win per mode. */
(function () {
  "use strict";
  var C = GM.C, cv = document.getElementById("cv"), cx, W, H, CW, CH, GAP, drawSel = document.getElementById("draw");
  var SU = ["\u2660", "\u2665", "\u2666", "\u2663"], RK = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  var stock, waste, found, tab, hist, moves, t0, tick, done, drag = null, auto = null;
  function red(c) { return c.s === 1 || c.s === 2; }
  function size() {
    var avail = Math.min(820, document.querySelector(".gm-stage").clientWidth - 2);
    GAP = Math.max(4, Math.round(avail * 0.012)); CW = Math.floor((avail - GAP * 8) / 7); CH = Math.round(CW * 1.4);
    W = CW * 7 + GAP * 8; H = Math.round(CH * 6.4); cx = GM.fit(cv, W, H);
  }
  function snap() { return JSON.stringify([stock, waste, found, tab, moves]); }
  function restore(s) { var a = JSON.parse(s); stock = a[0]; waste = a[1]; found = a[2]; tab = a[3]; moves = a[4]; }
  function deal() {
    var d = []; for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) d.push({ s: s, r: r, up: false });
    GM.shuffle(d); tab = [];
    for (var i = 0; i < 7; i++) { tab.push([]); for (var k = 0; k <= i; k++) { var c = d.pop(); c.up = k === i; tab[i].push(c); } }
    stock = d; waste = []; found = [[], [], [], []];
  }
  function start() {
    GM.hide(); clearInterval(tick); clearInterval(auto); auto = null; deal(); hist = []; moves = 0; done = false; t0 = 0; drag = null;
    stat(); GM.setBest("solitaire-" + drawSel.value, GM.time); draw();
  }
  function stat() { document.getElementById("moves").textContent = moves; document.getElementById("time").textContent = GM.time(t0 ? (Date.now() - t0) / 1000 : 0); }
  function begin() { if (!t0) { t0 = Date.now(); tick = setInterval(stat, 500); } }
  /* layout */
  function px(i) { return GAP + i * (CW + GAP); }
  var TOP = 0, TY = 0;
  function tabY(i, k) { var y = TY, p = tab[i]; for (var j = 0; j < k; j++) y += p[j].up ? Math.round(CH * .27) : Math.round(CH * .16); return y; }
  function wasteShown() { var n = drawSel.value === "3" ? 3 : 1; return waste.slice(Math.max(0, waste.length - n)); }
  /* rules */
  function canFound(c, f) { var p = found[f]; return p.length ? p[p.length - 1].s === c.s && p[p.length - 1].r === c.r - 1 : c.r === 1; }
  function canTab(c, i) { var p = tab[i]; if (!p.length) return c.r === 13; var t = p[p.length - 1]; return t.up && red(t) !== red(c) && t.r === c.r + 1; }
  function take(src) {              // remove and return the cards described by src {pile, i, k}
    if (src.pile === "waste") return [waste.pop()];
    if (src.pile === "found") return [found[src.i].pop()];
    return tab[src.i].splice(src.k);
  }
  function flipTops() { tab.forEach(function (p) { if (p.length && !p[p.length - 1].up) { p[p.length - 1].up = true; } }); }
  function moveTo(src, dst) {       // dst {pile: "found"|"tab", i}
    var before = snap(), cards = take(src);
    if (dst.pile === "found") found[dst.i].push(cards[0]); else Array.prototype.push.apply(tab[dst.i], cards);
    flipTops(); hist.push(before); moves++; begin(); stat(); draw(); check();
  }
  function cardsOf(src) { if (src.pile === "waste") return [waste[waste.length - 1]]; if (src.pile === "found") return [found[src.i][found[src.i].length - 1]]; return tab[src.i].slice(src.k); }
  function legal(src, dst) {
    var cs = cardsOf(src); if (!cs.length || !cs[0]) return false;
    if (dst.pile === "found") return cs.length === 1 && src.pile !== "found" && canFound(cs[0], dst.i);
    if (dst.pile === "tab") return !(src.pile === "tab" && src.i === dst.i) && canTab(cs[0], dst.i);
    return false;
  }
  function autoMove(src) {
    var f, i;
    if (cardsOf(src).length === 1) for (f = 0; f < 4; f++) if (legal(src, { pile: "found", i: f })) { moveTo(src, { pile: "found", i: f }); return true; }
    for (i = 0; i < 7; i++) if (tab[i].length && legal(src, { pile: "tab", i: i })) { moveTo(src, { pile: "tab", i: i }); return true; }
    for (i = 0; i < 7; i++) if (!tab[i].length && legal(src, { pile: "tab", i: i })) { if (src.pile === "tab" && src.k === 0) continue; moveTo(src, { pile: "tab", i: i }); return true; }
    return false;
  }
  function drawStock() {
    var before = snap();
    if (!stock.length) { if (!waste.length) return; stock = waste.reverse().map(function (c) { c.up = false; return c; }); waste = []; }
    else { var n = drawSel.value === "3" ? 3 : 1; for (var k = 0; k < n && stock.length; k++) { var c = stock.pop(); c.up = true; waste.push(c); } }
    hist.push(before); moves++; begin(); stat(); draw();
  }
  function check() {
    if (found.every(function (p) { return p.length === 13; })) return win();
    if (!auto && !stock.length && !waste.length && tab.every(function (p) { return p.every(function (c) { return c.up; }); })) {
      auto = setInterval(function () {
        var best = null;
        for (var i = 0; i < 7; i++) { var p = tab[i]; if (!p.length) continue; var c = p[p.length - 1]; for (var f = 0; f < 4; f++) if (canFound(c, f) && (!best || c.r < best.r)) best = { r: c.r, i: i, f: f }; }
        if (!best) { clearInterval(auto); auto = null; return; }
        tab[best.i].length && found[best.f].push(tab[best.i].pop()); moves++; stat(); draw();
        if (found.every(function (p) { return p.length === 13; })) { clearInterval(auto); auto = null; win(); }
      }, 70);
    }
  }
  function win() {
    if (done) return; done = true; clearInterval(tick); var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
    var nw = GM.record("solitaire-" + drawSel.value, secs, true); GM.setBest("solitaire-" + drawSel.value, GM.time);
    setTimeout(function () { GM.over("Solved", "All four foundations built in " + moves + " moves, " + GM.time(secs) + ".", "Deal again", start, nw); }, 300);
  }
  /* drawing */
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function slot(x, y, label) { rr(x + .5, y + .5, CW - 1, CH - 1, 5); cx.strokeStyle = "rgba(0,240,255,0.25)"; cx.setLineDash([4, 4]); cx.stroke(); cx.setLineDash([]); if (label) { cx.fillStyle = "rgba(0,240,255,0.25)"; cx.font = Math.round(CW * .4) + "px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(label, x + CW / 2, y + CH / 2); } }
  function card(c, x, y) {
    rr(x, y, CW, CH, 5);
    if (!c.up) {
      cx.fillStyle = "#0f1a24"; cx.fill(); cx.strokeStyle = "rgba(0,240,255,0.55)"; cx.stroke();
      cx.save(); cx.clip(); cx.strokeStyle = "rgba(0,240,255,0.14)"; for (var k = -CH; k < CW + CH; k += 7) { cx.beginPath(); cx.moveTo(x + k, y); cx.lineTo(x + k - CH, y + CH); cx.stroke(); } cx.restore();
      cx.strokeStyle = "rgba(0,240,255,0.5)"; cx.strokeRect(x + CW * .32, y + CH * .38, CW * .36, CH * .24); return;
    }
    cx.fillStyle = "#e9eef2"; cx.fill(); cx.strokeStyle = "#7d8c97"; cx.stroke();
    var col = red(c) ? "#d4002e" : "#0a0e13", fs = Math.max(10, Math.round(CW * .24));
    cx.fillStyle = col; cx.textAlign = "left"; cx.textBaseline = "top";
    cx.font = "700 " + fs + "px " + C.mono; cx.fillText(RK[c.r], x + CW * .07, y + CH * .04);
    var rw = cx.measureText(RK[c.r]).width;
    cx.font = Math.round(fs * .95) + 'px "DejaVu Sans", "Segoe UI Symbol", sans-serif'; cx.fillText(SU[c.s] + "\uFE0E", x + CW * .07 + rw + 2, y + CH * .04);
    cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = Math.round(CW * .5) + 'px "DejaVu Sans", "Segoe UI Symbol", sans-serif';
    cx.fillText(SU[c.s] + "\uFE0E", x + CW * .6, y + CH * .62);
  }
  function draw() {
    cx.clearRect(0, 0, W, H); TOP = GAP; TY = TOP + CH + GAP * 3;
    if (stock.length) card({ up: false }, px(0), TOP); else slot(px(0), TOP, "\u21bb");
    var ws = wasteShown(), dragging = drag && drag.moved;
    ws.forEach(function (c, k) { if (dragging && drag.src.pile === "waste" && k === ws.length - 1) return; card(c, px(1) + k * CW * .22, TOP); });
    if (!ws.length) slot(px(1), TOP);
    for (var f = 0; f < 4; f++) {
      var p = found[f], skipTop = dragging && drag.src.pile === "found" && drag.src.i === f;
      var top = p[p.length - (skipTop ? 2 : 1)];
      if (top) card(top, px(3 + f), TOP); else slot(px(3 + f), TOP, SU[f] + "\uFE0E");
    }
    for (var i = 0; i < 7; i++) {
      if (!tab[i].length) slot(px(i), TY, "K");
      for (var k = 0; k < tab[i].length; k++) { if (dragging && drag.src.pile === "tab" && drag.src.i === i && k >= drag.src.k) break; card(tab[i][k], px(i), tabY(i, k)); }
    }
    if (dragging) drag.cards.forEach(function (c, k) { card(c, drag.x - drag.ox, drag.y - drag.oy + k * Math.round(CH * .27)); });
  }
  /* input */
  function hit(x, y) {
    if (y >= TOP && y <= TOP + CH) {
      if (x >= px(0) && x <= px(0) + CW) return { pile: "stock" };
      var ws = wasteShown(); if (ws.length) { var wx = px(1) + (ws.length - 1) * CW * .22; if (x >= wx && x <= wx + CW) return { pile: "waste", x: wx, y: TOP }; }
      for (var f = 0; f < 4; f++) if (x >= px(3 + f) && x <= px(3 + f) + CW && found[f].length) return { pile: "found", i: f, x: px(3 + f), y: TOP };
      return null;
    }
    for (var i = 0; i < 7; i++) if (x >= px(i) && x <= px(i) + CW) {
      for (var k = tab[i].length - 1; k >= 0; k--) { var ty = tabY(i, k); if (y >= ty && y <= ty + CH) return tab[i][k].up ? { pile: "tab", i: i, k: k, x: px(i), y: ty } : null; }
    }
    return null;
  }
  function dropTarget(x, y) {        // pile under the dragged card's centre
    var cxp = x - drag.ox + CW / 2, cyp = y - drag.oy + CH / 2;
    if (cyp < TY - GAP) { for (var f = 0; f < 4; f++) if (cxp >= px(3 + f) - GAP && cxp <= px(3 + f) + CW + GAP) return { pile: "found", i: f }; return null; }
    for (var i = 0; i < 7; i++) if (cxp >= px(i) - GAP / 2 && cxp <= px(i) + CW + GAP / 2) return { pile: "tab", i: i };
    return null;
  }
  cv.addEventListener("pointerdown", function (e) {
    if (done || auto) return;
    var p = GM.pos(cv, e, W, H), h = hit(p[0], p[1]); if (!h) return;
    if (h.pile === "stock") { drawStock(); return; }
    drag = { src: h, cards: cardsOf(h), x: p[0], y: p[1], ox: p[0] - h.x, oy: p[1] - h.y, sx: p[0], sy: p[1], moved: false };
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener("pointermove", function (e) {
    if (!drag) return; var p = GM.pos(cv, e, W, H);
    if (!drag.moved && Math.abs(p[0] - drag.sx) + Math.abs(p[1] - drag.sy) < 6) return;
    drag.moved = true; drag.x = p[0]; drag.y = p[1]; draw();
  });
  cv.addEventListener("pointerup", function (e) {
    if (!drag) return; var d = drag; drag = null;
    if (!d.moved) { autoMove(d.src); draw(); return; }
    var p = GM.pos(cv, e, W, H); drag = d; var t = dropTarget(p[0], p[1]); drag = null;
    if (t && legal(d.src, t)) moveTo(d.src, t); else draw();
  });
  document.getElementById("undo").addEventListener("click", function () { if (!hist.length || done || auto) return; restore(hist.pop()); moves++; stat(); draw(); });
  document.getElementById("new").addEventListener("click", start);
  drawSel.addEventListener("change", start);
  window.addEventListener("resize", function () { var old = CW; size(); if (CW !== old) draw(); else draw(); });
  window.GAME = { start: start, st: function () { return { stock: stock, waste: waste, found: found, tab: tab, moves: moves, done: done }; }, autoMove: autoMove, drawStock: drawStock, legal: legal, set: function (s) { stock = s.stock; waste = s.waste; found = s.found; tab = s.tab; draw(); check(); } };
  size(); start();
})();
