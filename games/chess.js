/* Chess vs computer. Own engine: 0x88 board, full rules (castling, en passant, promotion, check/mate/stalemate,
   50-move rule, threefold repetition, insufficient material), negamax alpha-beta + quiescence, piece-square tables
   (Michniewski's "simplified evaluation"). Move generator verified with perft (start position + "Kiwipete"). */
(function () {
  "use strict";
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    ke: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]
  };
  var DN = [-33, -31, -18, -14, 14, 18, 31, 33], DB = [-17, -15, 15, 17], DR = [-16, -1, 1, 16], DK = [-17, -16, -15, -1, 1, 15, 16, 17];
  var MATE = 100000;

  /* ---------------- engine ---------------- */
  var E = {};
  E.load = function (fen) {
    var f = fen.split(" "), rows = f[0].split("/");
    E.bd = new Array(128).fill(0); E.king = { w: -1, b: -1 };
    for (var r = 0; r < 8; r++) { var c = 0; for (var i = 0; i < rows[r].length; i++) { var ch = rows[r][i]; if (/\d/.test(ch)) c += +ch; else { E.bd[r * 16 + c] = ch; if (ch === "K") E.king.w = r * 16 + c; if (ch === "k") E.king.b = r * 16 + c; c++; } } }
    E.side = f[1] || "w"; var cs = f[2] || "-";
    E.cast = { K: cs.indexOf("K") >= 0, Q: cs.indexOf("Q") >= 0, k: cs.indexOf("k") >= 0, q: cs.indexOf("q") >= 0 };
    E.ep = f[3] && f[3] !== "-" ? sq(f[3]) : -1; E.half = +(f[4] || 0); E.hist = [];
  };
  function sq(s) { return (8 - +s[1]) * 16 + (s.charCodeAt(0) - 97); }
  function name(s) { return String.fromCharCode(97 + (s & 7)) + (8 - (s >> 4)); }
  function col(p) { return p ? (p < "a" ? "w" : "b") : null; }
  function attacked(s, by) {          // is square s attacked by side `by`?
    var bd = E.bd, i, t, p;
    if (by === "w") { if (!((s + 15) & 0x88) && bd[s + 15] === "P") return true; if (!((s + 17) & 0x88) && bd[s + 17] === "P") return true; }
    else { if (!((s - 15) & 0x88) && bd[s - 15] === "p") return true; if (!((s - 17) & 0x88) && bd[s - 17] === "p") return true; }
    var N = by === "w" ? "N" : "n", B = by === "w" ? "B" : "b", R = by === "w" ? "R" : "r", Q = by === "w" ? "Q" : "q", K = by === "w" ? "K" : "k";
    for (i = 0; i < 8; i++) { t = s + DN[i]; if (!(t & 0x88) && bd[t] === N) return true; t = s + DK[i]; if (!(t & 0x88) && bd[t] === K) return true; }
    for (i = 0; i < 4; i++) { t = s + DB[i]; while (!(t & 0x88)) { p = bd[t]; if (p) { if (p === B || p === Q) return true; break; } t += DB[i]; } }
    for (i = 0; i < 4; i++) { t = s + DR[i]; while (!(t & 0x88)) { p = bd[t]; if (p) { if (p === R || p === Q) return true; break; } t += DR[i]; } }
    return false;
  }
  E.inCheck = function (side) { return attacked(E.king[side], side === "w" ? "b" : "w"); };
  E.gen = function (capsOnly) {       // pseudo-legal moves for side to move
    var bd = E.bd, us = E.side, them = us === "w" ? "b" : "w", mv = [], s, p, t, i, d, lo;
    function add(f, to, fl, pr) { mv.push({ f: f, t: to, p: bd[f], c: fl === "ep" ? bd[to + (us === "w" ? 16 : -16)] : bd[to], fl: fl || "", pr: pr || "" }); }
    for (s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      p = bd[s]; if (!p || col(p) !== us) continue;
      lo = p.toLowerCase();
      if (lo === "p") {
        var dir = us === "w" ? -16 : 16, start = us === "w" ? 6 : 1, last = us === "w" ? 0 : 7, Qp = us === "w" ? ["Q", "R", "B", "N"] : ["q", "r", "b", "n"];
        t = s + dir;
        if (!(t & 0x88) && !bd[t]) {
          if ((t >> 4) === last) Qp.forEach(function (q) { add(s, t, "", q); });
          else if (!capsOnly) { add(s, t); if ((s >> 4) === start && !bd[t + dir]) add(s, t + dir, "dbl"); }
        }
        [dir - 1, dir + 1].forEach(function (dd) {
          var x = s + dd; if (x & 0x88) return;
          if (bd[x] && col(bd[x]) === them) { if ((x >> 4) === last) Qp.forEach(function (q) { add(s, x, "", q); }); else add(s, x); }
          else if (x === E.ep) add(s, x, "ep");
        });
      } else if (lo === "n" || lo === "k") {
        var D = lo === "n" ? DN : DK;
        for (i = 0; i < 8; i++) { t = s + D[i]; if (t & 0x88) continue; if (!bd[t]) { if (!capsOnly) add(s, t); } else if (col(bd[t]) === them) add(s, t); }
        if (lo === "k" && !capsOnly) {
          if (us === "w" && s === 116) {
            if (E.cast.K && bd[119] === "R" && !bd[117] && !bd[118] && !attacked(116, "b") && !attacked(117, "b") && !attacked(118, "b")) add(116, 118, "OO");
            if (E.cast.Q && bd[112] === "R" && !bd[115] && !bd[114] && !bd[113] && !attacked(116, "b") && !attacked(115, "b") && !attacked(114, "b")) add(116, 114, "OOO");
          } else if (us === "b" && s === 4) {
            if (E.cast.k && bd[7] === "r" && !bd[5] && !bd[6] && !attacked(4, "w") && !attacked(5, "w") && !attacked(6, "w")) add(4, 6, "OO");
            if (E.cast.q && bd[0] === "r" && !bd[3] && !bd[2] && !bd[1] && !attacked(4, "w") && !attacked(3, "w") && !attacked(2, "w")) add(4, 2, "OOO");
          }
        }
      } else {
        var DD = lo === "b" ? DB : lo === "r" ? DR : DK;
        for (i = 0; i < DD.length; i++) { d = DD[i]; t = s + d; while (!(t & 0x88)) { if (!bd[t]) { if (!capsOnly) add(s, t); } else { if (col(bd[t]) === them) add(s, t); break; } t += d; } }
      }
    }
    return mv;
  };
  E.make = function (m) {
    var bd = E.bd, us = E.side;
    E.hist.push({ m: m, cast: { K: E.cast.K, Q: E.cast.Q, k: E.cast.k, q: E.cast.q }, ep: E.ep, half: E.half });
    bd[m.t] = m.pr || m.p; bd[m.f] = 0;
    if (m.fl === "ep") bd[m.t + (us === "w" ? 16 : -16)] = 0;
    if (m.fl === "OO") { bd[m.t - 1] = bd[m.t + 1]; bd[m.t + 1] = 0; }
    if (m.fl === "OOO") { bd[m.t + 1] = bd[m.t - 2]; bd[m.t - 2] = 0; }
    if (m.p === "K") E.king.w = m.t; if (m.p === "k") E.king.b = m.t;
    [m.f, m.t].forEach(function (x) { if (x === 116) E.cast.K = E.cast.Q = false; if (x === 119) E.cast.K = false; if (x === 112) E.cast.Q = false; if (x === 4) E.cast.k = E.cast.q = false; if (x === 7) E.cast.k = false; if (x === 0) E.cast.q = false; });
    E.ep = m.fl === "dbl" ? (m.f + m.t) / 2 : -1;
    E.half = (m.p === "P" || m.p === "p" || m.c) ? 0 : E.half + 1;
    E.side = us === "w" ? "b" : "w";
  };
  E.unmake = function () {
    var h = E.hist.pop(), m = h.m, bd = E.bd;
    E.side = E.side === "w" ? "b" : "w"; var us = E.side;
    bd[m.f] = m.p; bd[m.t] = m.fl === "ep" ? 0 : m.c;
    if (m.fl === "ep") bd[m.t + (us === "w" ? 16 : -16)] = m.c;
    if (m.fl === "OO") { bd[m.t + 1] = bd[m.t - 1]; bd[m.t - 1] = 0; }
    if (m.fl === "OOO") { bd[m.t - 2] = bd[m.t + 1]; bd[m.t + 1] = 0; }
    if (m.p === "K") E.king.w = m.f; if (m.p === "k") E.king.b = m.f;
    E.cast = h.cast; E.ep = h.ep; E.half = h.half;
  };
  E.legal = function () {
    var us = E.side, out = [];
    E.gen(false).forEach(function (m) { E.make(m); if (!E.inCheck(us)) out.push(m); E.unmake(); });
    return out;
  };
  E.perft = function (d) {
    if (!d) return 1; var n = 0, us = E.side, ms = E.gen(false);
    for (var i = 0; i < ms.length; i++) { E.make(ms[i]); if (!E.inCheck(us)) n += E.perft(d - 1); E.unmake(); }
    return n;
  };
  function evaluate() {               // from the side to move's point of view
    var bd = E.bd, s = 0, mat = 0, p, lo, idx;
    for (var x = 0; x < 128; x++) { if (x & 0x88) { x += 7; continue; } p = bd[x]; if (p && p.toLowerCase() !== "k" && p.toLowerCase() !== "p") mat += VAL[p.toLowerCase()]; }
    var endgame = mat <= 2600;
    for (x = 0; x < 128; x++) {
      if (x & 0x88) { x += 7; continue; }
      p = bd[x]; if (!p) continue; lo = p.toLowerCase();
      var r = x >> 4, f = x & 7, w = p < "a";
      idx = w ? r * 8 + f : (7 - r) * 8 + f;
      var v = VAL[lo] + (lo === "k" && endgame ? PST.ke[idx] : PST[lo][idx]);
      s += w ? v : -v;
    }
    return E.side === "w" ? s : -s;
  }
  function order(ms) { ms.forEach(function (m) { m.o = (m.c ? 10 * VAL[m.c.toLowerCase()] - VAL[m.p.toLowerCase()] / 10 + 1000 : 0) + (m.pr ? 900 : 0); }); ms.sort(function (a, b) { return b.o - a.o; }); return ms; }
  var nodes = 0;
  function quiesce(alpha, beta, qd) {
    nodes++;
    var stand = evaluate(); if (stand >= beta) return beta; if (stand > alpha) alpha = stand; if (qd > 6) return alpha;
    var us = E.side, ms = order(E.gen(true));
    for (var i = 0; i < ms.length; i++) {
      E.make(ms[i]); if (E.inCheck(us)) { E.unmake(); continue; }
      var sc = -quiesce(-beta, -alpha, qd + 1); E.unmake();
      if (sc >= beta) return beta; if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function negamax(depth, alpha, beta, ply, q) {
    nodes++;
    if (depth === 0) return q ? quiesce(alpha, beta, 0) : evaluate();
    var us = E.side, ms = order(E.gen(false)), legal = 0;
    for (var i = 0; i < ms.length; i++) {
      E.make(ms[i]); if (E.inCheck(us)) { E.unmake(); continue; }
      legal++; var sc = -negamax(depth - 1, -beta, -alpha, ply + 1, q); E.unmake();
      if (sc >= beta) return beta; if (sc > alpha) alpha = sc;
    }
    if (!legal) return E.inCheck(us) ? -MATE + ply : 0;
    return alpha;
  }
  E.best = function (level) {         // level 1 easy, 2 normal, 3 hard
    var depth = level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 3 : 4, q = level > 1, noise = level === 1 ? 90 : level === 2 ? 12 : 0;
    var us = E.side, ms = order(E.legal()), best = null, bs = -Infinity; nodes = 0;
    for (var i = 0; i < ms.length; i++) {
      E.make(ms[i]); var sc = -negamax(depth - 1, -Infinity, Infinity, 1, q) + (noise ? Math.random() * noise : 0); E.unmake();
      if (sc > bs) { bs = sc; best = ms[i]; }
    }
    return best;
  };

  /* ---------------- game + UI ---------------- */
  var cv = document.getElementById("cv"), cx, SZ = 560, Q = 70, status = document.getElementById("status");
  var lvlSel = document.getElementById("lvl"), sideSel = document.getElementById("side");
  var me = "w", sel = -1, targets = [], last = null, over = false, thinking = false, reps = {}, drag = null, legalNow = [];
  var GLY = { k: "\u265a", q: "\u265b", r: "\u265c", b: "\u265d", n: "\u265e", p: "\u265f" };
  function key() { return E.bd.join(",") + E.side + JSON.stringify(E.cast) + E.ep; }
  function lvl() { return +lvlSel.value; }
  function start() {
    E.load("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    me = sideSel.value; sel = -1; targets = []; last = null; over = false; thinking = false; reps = {}; reps[key()] = 1; GM.hide();
    var avail = Math.min(600, document.querySelector(".gm-stage").clientWidth - 2); Q = Math.floor(avail / 8); SZ = Q * 8;
    cx = GM.fit(cv, SZ, SZ); legalNow = E.legal();
    GM.setBest("chess-" + lvl(), function (v) { return v + (v === 1 ? " win" : " wins") + " on " + lvlSel.options[lvlSel.selectedIndex].text; });
    draw(); turn();
  }
  function toXY(s) { var r = s >> 4, f = s & 7; if (me === "b") { r = 7 - r; f = 7 - f; } return [f * Q, r * Q]; }
  function fromXY(x, y) { var f = Math.floor(x / Q), r = Math.floor(y / Q); if (f < 0 || f > 7 || r < 0 || r > 7) return -1; if (me === "b") { r = 7 - r; f = 7 - f; } return r * 16 + f; }
  function piece(p, x, y) {
    cx.font = Math.round(Q * 0.78) + 'px "DejaVu Sans", "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", sans-serif';
    cx.textAlign = "center"; cx.textBaseline = "middle";
    var g = GLY[p.toLowerCase()] + "\uFE0E", w = p < "a";
    cx.lineWidth = Math.max(1.5, Q / 30); cx.lineJoin = "round";
    cx.strokeStyle = w ? "#05070a" : "#9fe8f0"; cx.strokeText(g, x, y);
    cx.fillStyle = w ? "#f2f7fa" : "#0a0e13"; cx.fillText(g, x, y);
  }
  function draw() {
    var bd = E.bd, inChk = E.inCheck(E.side);
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var s = r * 16 + f, p = toXY(s), light = (r + f) % 2 === 0;
      cx.fillStyle = light ? "#2b3d4c" : "#16212b"; cx.fillRect(p[0], p[1], Q, Q);
      if (last && (s === last.f || s === last.t)) { cx.fillStyle = "rgba(252,238,10,0.16)"; cx.fillRect(p[0], p[1], Q, Q); }
      if (s === sel) { cx.fillStyle = "rgba(0,240,255,0.28)"; cx.fillRect(p[0], p[1], Q, Q); }
      if (inChk && s === E.king[E.side]) { var g = cx.createRadialGradient(p[0] + Q / 2, p[1] + Q / 2, 2, p[0] + Q / 2, p[1] + Q / 2, Q * 0.6); g.addColorStop(0, "rgba(255,0,60,0.85)"); g.addColorStop(1, "rgba(255,0,60,0)"); cx.fillStyle = g; cx.fillRect(p[0], p[1], Q, Q); }
    }
    cx.font = "400 " + Math.max(9, Math.round(Q * 0.16)) + "px " + GM.C.mono; cx.textBaseline = "alphabetic";
    for (var i = 0; i < 8; i++) {
      cx.fillStyle = "rgba(213,225,232,0.45)"; cx.textAlign = "left";
      cx.fillText(me === "w" ? 8 - i : i + 1, 3, i * Q + Math.round(Q * 0.2));
      cx.textAlign = "right"; cx.fillText(String.fromCharCode(97 + (me === "w" ? i : 7 - i)), (i + 1) * Q - 3, SZ - 3);
    }
    for (var x = 0; x < 128; x++) { if (x & 0x88) { x += 7; continue; } if (bd[x] && !(drag && drag.moved && drag.s === x)) { var q = toXY(x); piece(bd[x], q[0] + Q / 2, q[1] + Q / 2 + Q * 0.04); } }
    targets.forEach(function (m) {
      var q = toXY(m.t); cx.fillStyle = "rgba(0,240,255,0.55)"; cx.beginPath();
      if (bd[m.t] || m.fl === "ep") { cx.lineWidth = 3; cx.strokeStyle = "rgba(0,240,255,0.7)"; cx.arc(q[0] + Q / 2, q[1] + Q / 2, Q * 0.44, 0, 7); cx.stroke(); }
      else { cx.arc(q[0] + Q / 2, q[1] + Q / 2, Q * 0.13, 0, 7); cx.fill(); }
    });
    if (drag && drag.moved) piece(bd[drag.s], drag.x, drag.y);
  }
  function setStatus(t) { status.textContent = t; }
  function end(text, outcome) {
    over = true; setStatus(text);
    var nw = false;
    if (outcome === "win") { var w = (GM.best("chess-" + lvl()) || 0) + 1; nw = GM.record("chess-" + lvl(), w); GM.setBest("chess-" + lvl(), function (v) { return v + (v === 1 ? " win" : " wins") + " on " + lvlSel.options[lvlSel.selectedIndex].text; }); }
    else GM.record("chess-" + lvl() + "-plays", 0);
    setTimeout(function () { GM.over(outcome === "win" ? "Checkmate, you win" : outcome === "loss" ? "Checkmate" : "Draw", text, "New game", start, nw && outcome === "win"); }, 600);
  }
  function insufficient() {
    var minors = 0, other = 0;
    for (var x = 0; x < 128; x++) { if (x & 0x88) { x += 7; continue; } var p = E.bd[x]; if (!p) continue; var l = p.toLowerCase(); if (l === "k") continue; if (l === "n" || l === "b") minors++; else other++; }
    return !other && minors <= 1;
  }
  function turn() {
    legalNow = E.legal();
    var chk = E.inCheck(E.side);
    if (!legalNow.length) {
      if (chk) end(E.side === me ? "The computer mates you." : "Well played: the computer's king is caught.", E.side === me ? "loss" : "win");
      else end("Stalemate: no legal move, but no check either.", "draw");
      draw(); return;
    }
    if (E.half >= 100) { end("Draw by the 50-move rule.", "draw"); return; }
    if (reps[key()] >= 3) { end("Draw by threefold repetition.", "draw"); return; }
    if (insufficient()) { end("Draw: not enough material left to mate.", "draw"); return; }
    if (E.side === me) { setStatus(chk ? "check! your move" : "your move"); draw(); return; }
    thinking = true; setStatus("computer is thinking\u2026"); draw();
    setTimeout(function () {
      var m = E.best(lvl()); thinking = false; play(m);
    }, 60);
  }
  function play(m) { E.make(m); last = m; sel = -1; targets = []; var k = key(); reps[k] = (reps[k] || 0) + 1; draw(); turn(); }
  function pickMove(from, to) {
    var ms = legalNow.filter(function (m) { return m.f === from && m.t === to; });
    if (!ms.length) return null;
    return ms.filter(function (m) { return !m.pr || m.pr.toLowerCase() === "q"; })[0];
  }
  function selectSq(s) { sel = s; targets = legalNow.filter(function (m) { return m.f === s && (!m.pr || m.pr.toLowerCase() === "q"); }); }
  cv.addEventListener("pointerdown", function (e) {
    if (over || thinking || E.side !== me) return;
    var p = GM.pos(cv, e, SZ, SZ), s = fromXY(p[0], p[1]); if (s < 0) return;
    if (sel >= 0) { var m = pickMove(sel, s); if (m) { play(m); return; } }
    if (E.bd[s] && col(E.bd[s]) === me) { selectSq(s); drag = { s: s, x: p[0], y: p[1], moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
    else { sel = -1; targets = []; }
    draw();
  });
  cv.addEventListener("pointermove", function (e) { if (!drag) return; var p = GM.pos(cv, e, SZ, SZ); if (!drag.moved && Math.abs(p[0] - drag.x) + Math.abs(p[1] - drag.y) < 6) return; drag.moved = true; drag.x = p[0]; drag.y = p[1]; draw(); });
  cv.addEventListener("pointerup", function (e) {
    if (!drag) return; var d = drag; drag = null;
    if (d.moved) { var p = GM.pos(cv, e, SZ, SZ), s = fromXY(p[0], p[1]), m = s >= 0 ? pickMove(d.s, s) : null; if (m) { play(m); return; } }
    draw();
  });
  document.getElementById("undo").addEventListener("click", function () {
    if (thinking || E.hist.length === 0) return;
    var n = E.side === me ? 2 : 1; if (over) n = E.side === me ? 2 : 1;
    while (n-- > 0 && E.hist.length) { var k = key(); if (reps[k]) reps[k]--; E.unmake(); }
    if (E.side !== me && E.hist.length) { var k2 = key(); if (reps[k2]) reps[k2]--; E.unmake(); }
    over = false; GM.hide(); last = E.hist.length ? E.hist[E.hist.length - 1].m : null; sel = -1; targets = []; legalNow = E.legal();
    setStatus(E.side === me ? "your move" : ""); draw(); if (E.side !== me) turn();
  });
  document.getElementById("new").addEventListener("click", start);
  sideSel.addEventListener("change", start); lvlSel.addEventListener("change", function () { GM.setBest("chess-" + lvl(), function (v) { return v + (v === 1 ? " win" : " wins") + " on " + lvlSel.options[lvlSel.selectedIndex].text; }); });
  window.addEventListener("resize", function () { var avail = Math.min(600, document.querySelector(".gm-stage").clientWidth - 2), q = Math.floor(avail / 8); if (q !== Q) { Q = q; SZ = Q * 8; cx = GM.fit(cv, SZ, SZ); draw(); } });
  window.GAME = { E: E, start: start, name: name, sq: sq, load: function (fen) { start(); E.load(fen); reps = {}; legalNow = E.legal(); last = null; draw(); turn(); } };
  lvlSel.value = "2";
  start();
})();
