/* Memory Grid - find the pairs. 16 / 24 / 36 cards, icons drawn inline (no image files). Best = fewest moves per size. */
(function () {
  "use strict";
  var P = function (d) { return '<path d="' + d + '"/>'; };
  var ICONS = [
    '<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.4" transform="rotate(-22 12 12)"/>',
    P("M15 3a9 9 0 1 0 6 13A7 7 0 0 1 15 3z"),
    P("M12 2c3 3 4.2 7 3 12H9C7.8 9 9 5 12 2z") + P("M9 14l-3 4h4M15 14l3 4h-4M11 18l1 3 1-3") + '<circle cx="12" cy="9" r="1.6"/>',
    '<polygon points="12,2.5 14.9,8.6 21.5,9.3 16.6,13.8 18,20.5 12,17.2 6,20.5 7.4,13.8 2.5,9.3 9.1,8.6"/>',
    '<circle cx="12" cy="12" r="4"/>' + P("M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"),
    P("M12 6v15M8 10h8M5 14a7 7 0 0 0 14 0") + '<circle cx="12" cy="4" r="2"/>',
    P("M3 12c4-6 11-6 15 0-4 6-11 6-15 0zM18 12l3.5-3.5v7z") + '<circle cx="8" cy="11" r="1"/>',
    P("M13.5 2L5 14h6l-1.5 8L18 10h-6z"),
    P("M12 20s-7.5-4.6-9.2-9.2A4.6 4.6 0 0 1 12 7.6a4.6 4.6 0 0 1 9.2 3.2C19.5 15.4 12 20 12 20z"),
    P("M12 3c4 5 6 8.2 6 11a6 6 0 0 1-12 0c0-2.8 2-6 6-11z"),
    '<circle cx="7.5" cy="12" r="4"/>' + P("M11.5 12H21M18 12v3.5M21 12v3"),
    P("M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21.5h4"),
    P("M7 18.5h10a4 4 0 0 0 .4-8 6 6 0 0 0-11.6 1.6A3.4 3.4 0 0 0 7 18.5z"),
    P("M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"),
    P("M4.5 19.5C4.5 10 10.5 4 20 4c0 9.5-6 15.5-15.5 15.5zM4.5 19.5l8.5-8.5"),
    P("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z") + '<circle cx="12" cy="12" r="3"/>',
    P("M9 18V5.5l11-2.5v13") + '<circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/>',
    P("M5 21.5V3.5M5 4h13l-2.5 4.5L18 13H5")
  ];
  var COLS = ["#00f0ff", "#fcee0a", "#00ff66", "#ff003c", "#c76bff", "#ff8a3d", "#7da2ff", "#f2f7fa"];
  var board = document.getElementById("board"), sizeSel = document.getElementById("size");
  var cards, first, lock, moves, found, t0, tick, n;
  function svg(i) { return '<svg viewBox="0 0 24 24" fill="none" stroke="' + COLS[i % COLS.length] + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICONS[i] + "</svg>"; }
  function stat() {
    document.getElementById("moves").textContent = moves;
    document.getElementById("pairs").textContent = found + " / " + n / 2;
    document.getElementById("time").textContent = GM.time(t0 ? (Date.now() - t0) / 1000 : 0);
  }
  function start() {
    n = Number(sizeSel.value); clearInterval(tick); t0 = 0; moves = 0; found = 0; first = null; lock = false; GM.hide();
    var ids = GM.shuffle(ICONS.map(function (_, i) { return i; })).slice(0, n / 2);
    cards = GM.shuffle(ids.concat(ids));
    board.style.gridTemplateColumns = "repeat(" + (n === 16 ? 4 : 6) + ", 1fr)";
    board.style.width = n === 16 ? "min(100%, 460px)" : "min(100%, 600px)";
    board.innerHTML = cards.map(function (c, i) { return '<button class="mm-card" type="button" data-i="' + i + '" aria-label="card"><span class="mm-in"><span class="mm-b"></span><span class="mm-f">' + svg(c) + "</span></span></button>"; }).join("");
    GM.setBest("memory-" + n, function (v) { return v + " moves"; }); stat();
  }
  board.addEventListener("click", function (e) {
    var b = e.target.closest(".mm-card"); if (!b || lock) return;
    if (b.classList.contains("up") || b.classList.contains("done")) return;
    if (!t0) { t0 = Date.now(); tick = setInterval(stat, 500); }
    b.classList.add("up");
    if (!first) { first = b; return; }
    moves++;
    var a = first; first = null;
    if (cards[a.dataset.i] === cards[b.dataset.i]) {
      a.classList.add("done"); b.classList.add("done"); found++; stat();
      if (found === n / 2) {
        clearInterval(tick); var secs = Math.round((Date.now() - t0) / 1000);
        var nw = GM.record("memory-" + n, moves, true); GM.setBest("memory-" + n, function (v) { return v + " moves"; });
        setTimeout(function () { GM.over("All pairs found", moves + " moves in " + GM.time(secs) + ". A perfect game is " + n / 2 + " moves.", "Play again", start, nw); }, 450);
      }
    } else {
      lock = true; stat();
      setTimeout(function () { a.classList.remove("up"); b.classList.remove("up"); lock = false; }, 850);
    }
  });
  sizeSel.addEventListener("change", start);
  document.getElementById("new").addEventListener("click", start);
  window.GAME = { start: start, cards: function () { return cards; } };
  start();
})();
