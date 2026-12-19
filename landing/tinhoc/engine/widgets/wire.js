/* Widget "wire": nối dây ghép cặp. Chạm một ô bên này rồi một ô bên kia (hoặc ngược lại): đúng thì dây cong nối + đèn LED đầu dây sáng + ✓;
   sai thì dây đứt rung + ✗. Hẹp/cỡ chữ lớn: bố cục dọc (thẻ + ô ghép + khay đáp án), không vẽ dây.
   params: { prompt, cols? (vd "3fr 2fr": tỉ lệ hai cột), left:[{id,label,sub?,icon?,glyph?,img?,alt?}], right:[…], pairs:[[idL,idR]…], hint? }
     icon = tên icon TH.icon; glyph = chữ/số ngắn trong huy hiệu; img = đường dẫn hình nhỏ (alt cho trợ năng).
   Sự kiện: pair {l,r,ok}, value {v,total}, done {mistakes}. CSS: th-w-wire.css (lớp wi-*). */
(function () {
  var T = window.TH,
    h = T.h,
    NS = "http://www.w3.org/2000/svg";
  T.widget("wire", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      left = p.left || [],
      right = p.right || [],
      pairs = p.pairs || [],
      want = {},
      done = {},
      usedR = {},
      n = 0,
      mistakes = 0,
      sel = null,
      mode = "",
      timers = [],
      els = { l: {}, r: {}, slot: {} },
      alive = true,
      ro = null;
    pairs.forEach(function (q) { want[q[0]] = q[1]; });
    var total = pairs.length;
    var root = h("div", { class: "thw wi" });
    var prompt = h("div", { class: "wi-prompt" }, T.kw(p.prompt || "Nối mỗi ô bên trái với ô phù hợp bên phải."));
    var board = h("div", { class: "wi-board" });
    if (p.cols) board.style.setProperty("--wi-cols", p.cols);
    var leds = h("span", { class: "wi-leds", "aria-hidden": "true" });
    var stat = h("span", { class: "wi-stat", role: "status", "aria-live": "polite" });
    var rst = h("button", { class: "th-btn sec th-ib wi-rst", type: "button", "aria-label": "Nối lại từ đầu", title: "Nối lại", on: { click: reset } },
      T.icon("reset", 18), h("span", { class: "th-lbl", text: "Nối lại" }));
    rst.hidden = true;
    root.append(prompt, board, h("div", { class: "wi-foot" }, leds, stat, rst));
    host.append(root);
    for (var i = 0; i < total; i++) leds.append(h("i", { class: "wi-led" }));
    say("Chạm một ô, rồi chạm ô cần nối.");
    layout();
    if (window.ResizeObserver) { ro = new ResizeObserver(layout); ro.observe(root); }
    else window.addEventListener("resize", layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (alive) lines(); });

    function near(e) {
      if (!e || !e.scrollIntoView) return;
      timers.push(setTimeout(function () { e.scrollIntoView({ block: "nearest", behavior: T.fx && T.fx.reduced && T.fx.reduced() ? "auto" : "smooth" }); }, 80));
    }
    function say(t) { stat.textContent = t; }
    function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
    function wide() { return fs() < 1.3 && root.clientWidth >= 300; }
    function layout() {
      var m = wide() ? "lines" : "stack";
      root.setAttribute("data-mode", m);
      if (m !== mode) { mode = m; render(); }
      lines();
    }
    function glyphOf(it, side) {
      if (it.img) return h("img", { class: "wi-img", src: it.img, alt: "", width: 44, height: 32, draggable: "false" });
      if (it.glyph) return h("span", { class: "wi-gl", text: it.glyph });
      if (it.icon) return h("span", { class: "wi-ic" }, T.icon(it.icon, 22));
      return null;
    }
    function label(it) {
      if (it.img && !it.label) return null;
      return h("span", { class: "wi-tx" }, h("span", { class: "wi-lb" }, T.kw(it.label || "")), it.sub ? h("span", { class: "wi-sub", text: it.sub }) : null);
    }
    function item(it, side) {
      var b = h("button", { class: "thw-key wi-it wi-" + side, type: "button", "data-id": it.id, "aria-label": (it.label || it.alt || it.id), title: it.img && !it.label ? null : it.label || "",
        on: { click: function () { pick(side, it.id); } } }, glyphOf(it, side), label(it));
      els[side][it.id] = b;
      return b;
    }
    function render() {
      board.textContent = "";
      els = { l: {}, r: {}, slot: {} };
      sel = null;
      if (mode === "lines") {
        var cl = h("div", { class: "wi-col" }), cr = h("div", { class: "wi-col" });
        left.forEach(function (it) { cl.append(item(it, "l")); });
        right.forEach(function (it) { cr.append(item(it, "r")); });
        board.append(T.svg("svg", { class: "wi-svg", "aria-hidden": "true", focusable: "false" }), cl, cr);
      } else {
        left.forEach(function (it) {
          var sl = h("button", { class: "thw-slot wi-slot", type: "button", "aria-label": "Ô ghép của " + it.label, on: { click: function () { pick("l", it.id); } } }, T.icon("link", 18));
          els.slot[it.id] = sl;
          board.append(h("div", { class: "wi-row" }, item(it, "l"), sl));
        });
        var dock = h("div", { class: "thw-dock wi-dock" });
        right.forEach(function (it) { dock.append(item(it, "r")); });
        board.append(dock);
      }
      Object.keys(done).forEach(function (l) { mark(l, done[l]); });
    }
    function mark(l, r) {
      [els.l[l], els.r[r]].forEach(function (b) {
        if (!b) return;
        b.classList.add("wi-ok");
        b.setAttribute("aria-disabled", "true");
        b.removeAttribute("aria-current");
      });
      var s = els.slot[l], ri = find(right, r);
      if (s && ri) {
        s.textContent = "";
        s.classList.add("ok");
        s.append(glyphOf(ri, "r"), label(ri));
        if (ri.img) s.setAttribute("aria-label", "Đã nối: " + (ri.alt || ""));
      }
      if (mode === "stack" && els.r[r]) els.r[r].hidden = true;
    }
    function setSel(side, id) {
      sel = side ? { side: side, id: id } : null;
      ["l", "r"].forEach(function (s) {
        Object.keys(els[s]).forEach(function (k) {
          var b = els[s][k];
          if (sel && sel.side === s && sel.id === k) b.setAttribute("aria-current", "true");
          else b.removeAttribute("aria-current");
        });
      });
    }
    function pick(side, id) {
      var b = els[side][id];
      if (!b || b.getAttribute("aria-disabled") === "true" || (side === "l" && done[id] !== undefined) || (side === "r" && usedR[id])) return;
      if (!sel || sel.side === side) {
        if (sel && sel.id === id) { setSel(null); say("Chạm một ô, rồi chạm ô cần nối."); return; }
        setSel(side, id);
        if (mode === "stack") near(board.querySelector(".wi-dock"));
        say(side === "l" ? "Đã chọn. Giờ chạm ô bên phải." : "Đã chọn. Giờ chạm ô bên trái.");
        return;
      }
      var l = side === "l" ? id : sel.id, r = side === "r" ? id : sel.id;
      setSel(null);
      try_(l, r);
    }
    function try_(l, r) {
      var ok = want[l] === r;
      emit("pair", { l: l, r: r, ok: ok });
      if (!ok) {
        mistakes++;
        if (api.no) api.no();
        say(p.hint ? "Chưa khớp. " + p.hint : "Chưa khớp. Thử cặp khác nhé.");
        [els.l[l], els.r[r], els.slot[l]].forEach(function (b) {
          if (!b) return;
          b.classList.add("bad");
          timers.push(setTimeout(function () { b.classList.remove("bad"); }, 600));
        });
        snap(l, r, false);
        return;
      }
      done[l] = r;
      usedR[r] = true;
      n++;
      mark(l, r);
      snap(l, r, true);
      if (mode === "stack") near(board.querySelector(".wi-it.wi-l:not(.wi-ok)"));
      leds.children[n - 1].classList.add("on");
      if (api.ok) api.ok();
      emit("value", { v: n, total: total });
      if (n === total) {
        say("Nối xong! " + (mistakes ? "Em đã nối nhầm " + mistakes + " lần." : "Không nối nhầm lần nào."));
        rst.hidden = false;
        emit("done", { mistakes: mistakes });
        if (api.say) api.say("Em nối đúng hết rồi!");
      } else say("Đúng rồi! Còn " + (total - n) + " cặp.");
    }
    function reset() {
      done = {}; usedR = {}; n = 0; mistakes = 0;
      [].forEach.call(leds.children, function (e) { e.classList.remove("on"); });
      rst.hidden = true;
      say("Chạm một ô, rồi chạm ô cần nối.");
      render();
      lines();
    }
    /* ---- dây (chế độ lines) ---- */
    function pt(b, side) {
      var a = board.getBoundingClientRect(), r = b.getBoundingClientRect();
      return { x: (side === "l" ? r.right : r.left) - a.left, y: r.top + r.height / 2 - a.top };
    }
    function svgEl(tag, attrs) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      return e;
    }
    function lines() {
      var s = board.querySelector(".wi-svg");
      if (!s || mode !== "lines") return;
      [].slice.call(s.querySelectorAll(".wi-keep")).forEach(function (e) { e.remove(); });
      s.setAttribute("width", board.clientWidth);
      s.setAttribute("height", board.clientHeight);
      Object.keys(done).forEach(function (l) { wire(s, l, done[l], true, true); });
    }
    function wire(s, l, r, ok, keep) {
      var a = pt(els.l[l], "l"), b = pt(els.r[r], "r"), m = (a.x + b.x) / 2, g = svgEl("g", { class: (keep ? "wi-keep " : "") + (ok ? "wi-w" : "wi-x") });
      if (ok) {
        g.append(svgEl("path", { class: "wi-wire", d: "M" + a.x + "," + a.y + "C" + m + "," + a.y + " " + m + "," + b.y + " " + b.x + "," + b.y, pathLength: 1 }),
          svgEl("circle", { class: "wi-plug", cx: a.x, cy: a.y, r: 5 }), svgEl("circle", { class: "wi-plug", cx: b.x, cy: b.y, r: 5 }));
      } else {
        var qx = a.x + (b.x - a.x) * 0.4, rx = a.x + (b.x - a.x) * 0.6, cy = (a.y + b.y) / 2;
        g.append(svgEl("path", { class: "wi-wire", d: "M" + a.x + "," + a.y + "Q" + qx + "," + a.y + " " + qx + "," + (a.y + (cy - a.y) * 0.6) }),
          svgEl("path", { class: "wi-wire", d: "M" + b.x + "," + b.y + "Q" + rx + "," + b.y + " " + rx + "," + (b.y + (cy - b.y) * 0.6) }),
          svgEl("circle", { class: "wi-bad", cx: (qx + rx) / 2, cy: cy, r: 11 }),
          svgEl("path", { class: "wi-cross", d: "M" + ((qx + rx) / 2 - 4) + "," + (cy - 4) + "l8,8m0,-8l-8,8" }));
      }
      s.append(g);
      return g;
    }
    function snap(l, r, ok) {
      var s = board.querySelector(".wi-svg");
      if (!s || mode !== "lines") return;
      if (ok) { wire(s, l, r, true, true); return; }
      var g = wire(s, l, r, false, false);
      timers.push(setTimeout(function () { if (g.parentNode) g.remove(); }, 700));
    }
    return {
      destroy: function () {
        alive = false;
        timers.forEach(clearTimeout);
        if (ro) ro.disconnect(); else window.removeEventListener("resize", layout);
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  });
})();
