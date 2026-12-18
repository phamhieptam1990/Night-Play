/* Widget "maze": rô-bốt trong mê cung. Xếp dãy lệnh bằng nút mũi tên (hoặc phím mũi tên) rồi bấm Chạy: rô-bốt đi từng bước.
   params: { grid:["S..#","..#G","*..."], limit?: số lệnh tối đa, direct?: true (đi ngay khi bấm, không xếp lệnh) }
   Ký hiệu: S xuất phát, G đích, # tường, * sao (nhặt thêm), . đường đi. Sự kiện: cmd {n}, bump, done {steps, stars}, value {v: số lệnh}. */
(function () {
  var T = window.TH,
    h = T.h;
  var D = { U: [0, -1, "Lên"], D: [0, 1, "Xuống"], L: [-1, 0, "Trái"], R: [1, 0, "Phải"] };
  var ARR = { U: "M12 19V5M5 12l7-7 7 7", D: "M12 5v14M5 12l7 7 7-7", L: "M19 12H5M12 5l-7 7 7 7", R: "M5 12h14M12 5l7 7-7 7" };
  function arrow(k, s) {
    return T.svg("svg", { viewBox: "0 0 24 24", width: s, height: s, fill: "none", stroke: "currentColor", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, T.svg("path", { d: ARR[k] }));
  }
  T.widget("maze", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      g = p.grid && p.grid.length ? p.grid : ["S.#", "..#", "..G"],
      rows = g.length,
      cols = g[0].length,
      limit = p.limit || 16,
      direct = !!p.direct,
      cells = [],
      stars = {},
      prog = [],
      st = null,
      run = 0,
      busy = false,
      timers = [];
    var board = h("div", { class: "thw-box mz-board", role: "img", style: { "--c": cols, "--r": rows } }),
      bot = h("div", { class: "mz-bot", "aria-hidden": "true" }, T.icon("cube", 22)),
      strip = h("div", { class: "thw-box dash mz-prog", role: "list", "aria-label": "Dãy lệnh" }),
      stat = h("div", { class: "thw-read mz-stat", role: "status", "aria-live": "polite" }),
      pad = h("div", { class: "mz-pad", role: "group", "aria-label": "Nút mũi tên" }),
      runB = h("button", { class: "th-btn pri", type: "button", on: { click: go } }, T.icon("play", 18), "Chạy"),
      undoB = h("button", { class: "th-btn sec", type: "button", "aria-label": "Xóa lệnh cuối", on: { click: undo } }, T.icon("back", 18), h("span", { class: "mz-t", text: "Xóa" })),
      rstB = h("button", { class: "th-btn sec", type: "button", "aria-label": "Làm lại", on: { click: reset } }, T.icon("reset", 18), h("span", { class: "mz-t", text: "Làm lại" })),
      root = h("div", { class: "thw mz", tabindex: "-1", on: { keydown: onKey } });
    g.forEach(function (ln, y) {
      ln.split("").forEach(function (c, x) {
        var el = h("i", { class: "mz-c" + (c === "#" ? " w" : c === "G" ? " g" : "") });
        if (c === "S") st = { x: x, y: y };
        if (c === "*") { el.classList.add("s"); stars[x + "," + y] = el; }
        if (c === "G") el.append(T.icon("check", 20));
        if (c === "#") el.append(h("b", { class: "mz-wall", "aria-hidden": "true" }));
        if (c === "*") el.append(h("b", { class: "mz-star", "aria-hidden": "true", text: "★" }));
        cells.push(el);
        board.append(el);
      });
    });
    st = st || { x: 0, y: 0 };
    board.append(bot);
    ["U", "L", "D", "R"].forEach(function (k) {
      pad.append(h("button", { class: "thw-key mz-ab", type: "button", "data-k": k, "aria-label": D[k][2], on: { click: function () { add(k); } } }, arrow(k, 22)));
    });
    var ctl = h("div", { class: "thw-btns mz-ctl" }, direct ? null : runB, direct ? null : undoB, rstB);
    root.append(h("div", { class: "mz-top" }, board, h("div", { class: "mz-side" }, pad, direct ? null : strip, ctl)), stat);
    host.append(root);
    var cur;
    reset();
    function place(animated) {
      bot.style.transform = "translate(" + cur.x * 100 + "%," + cur.y * 100 + "%)";
      bot.classList.toggle("still", !animated);
    }
    function reset() {
      run++;
      busy = false;
      cur = { x: st.x, y: st.y, got: 0 };
      Object.keys(stars).forEach(function (k) { stars[k].classList.remove("got"); });
      if (direct) prog = [];
      place(false);
      board.setAttribute("aria-label", "Mê cung " + cols + " cột " + rows + " hàng, rô-bốt ở hàng " + (cur.y + 1) + " cột " + (cur.x + 1));
      stat.textContent = direct ? "Bấm mũi tên để điều khiển rô-bốt tới ô đích." : "Xếp lệnh mũi tên rồi bấm Chạy.";
      root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0");
      drawProg();
    }
    function drawProg() {
      strip.textContent = "";
      prog.forEach(function (k, i) { strip.append(h("span", { class: "mz-chip", role: "listitem", "data-i": i }, arrow(k, 14), h("span", { class: "mz-sr", text: D[k][2] }))); });
      if (!prog.length) strip.append(h("span", { class: "mz-empty", text: "Chưa có lệnh" }));
      runB.disabled = !prog.length || busy;
      undoB.disabled = !prog.length || busy;
    }
    function add(k) {
      if (busy) return;
      if (direct) return step(k, true);
      if (prog.length >= limit) { stat.textContent = "Tối đa " + limit + " lệnh. Hãy xóa bớt."; if (api.no) api.no(); return; }
      prog.push(k);
      emit("cmd", { n: prog.length });
      emit("value", { v: prog.length });
      stat.textContent = "Đã có " + prog.length + " lệnh.";
      drawProg();
    }
    function undo() { if (!busy && prog.length) { prog.pop(); emit("value", { v: prog.length }); stat.textContent = "Đã xóa lệnh cuối."; drawProg(); } }
    function open(x, y) { return x >= 0 && y >= 0 && x < cols && y < rows && g[y][x] !== "#"; }
    /* đi một bước; trả về false nếu dừng (đâm tường hoặc tới đích) */
    function step(k, live) {
      var nx = cur.x + D[k][0], ny = cur.y + D[k][1];
      if (!open(nx, ny)) {
        bot.classList.add("bump");
        timers.push(setTimeout(function () { bot.classList.remove("bump"); }, 350));
        stat.textContent = "Rô-bốt đâm vào " + (nx < 0 || ny < 0 || nx >= cols || ny >= rows ? "mép bảng" : "tường") + "! Hãy đổi lệnh.";
        if (api.no) api.no();
        emit("bump", {});
        return false;
      }
      cur.x = nx;
      cur.y = ny;
      place(true);
      var sk = nx + "," + ny;
      if (stars[sk] && !stars[sk].classList.contains("got")) { stars[sk].classList.add("got"); cur.got++; if (api.sfx) api.sfx("tick"); }
      if (g[ny][nx] === "G") { win(); return false; }
      return true;
    }
    function win() {
      var steps = prog.length;
      stat.textContent = "Tới đích rồi! " + (cur.got ? "Nhặt được " + cur.got + " sao. " : "") + (direct ? "" : "Dùng " + steps + " lệnh.");
      if (api.ok) api.ok();
      if (api.say) api.say("Rô-bốt đã tới đích!");
      emit("done", { steps: steps, stars: cur.got });
      busy = false;
      drawProg();
    }
    function go() {
      if (busy || !prog.length) return;
      var my = ++run,
        i = 0,
        fast = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      cur = { x: st.x, y: st.y, got: 0 };
      Object.keys(stars).forEach(function (k) { stars[k].classList.remove("got"); });
      place(false);
      busy = true;
      drawProg();
      (function tick() {
        if (my !== run) return;
        if (i >= prog.length) {
          busy = false;
          stat.textContent = "Rô-bốt chưa tới đích. Sửa dãy lệnh rồi chạy lại.";
          if (api.no) api.no();
          return timers.push(setTimeout(function () { if (my === run) { cur = { x: st.x, y: st.y, got: 0 }; place(false); drawProg(); } }, 900));
        }
        strip.querySelectorAll(".mz-chip").forEach(function (c, j) { c.classList.toggle("cur", j === i); });
        var more = step(prog[i++]);
        if (more) timers.push(setTimeout(tick, fast ? 80 : 420));
        else { busy = false; drawProg(); }
      })();
    }
    function onKey(e) {
      var m = { ArrowUp: "U", ArrowDown: "D", ArrowLeft: "L", ArrowRight: "R" }[e.key];
      if (!m) return;
      e.preventDefault();
      add(m);
    }
    return {
      destroy: function () {
        run++;
        timers.forEach(clearTimeout);
        host.textContent = "";
      },
    };
  });
})();
