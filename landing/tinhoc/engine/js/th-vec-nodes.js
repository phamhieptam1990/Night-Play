/* vecedit: chế độ "nodes" (đường Bézier có điểm neo) và "textpath" (chữ chạy theo đường). Gọi từ widgets/vecedit.js: TH.vec.nodes(body, cfg, ctx), TH.vec.textpath(...).
   ctx = { emit(type, data), seg, key... } xem th-vec-ui.js. Chạm chọn điểm, nút ◀▲▼▶ di chuyển (bước 4), kéo chuột/bút/ngón tay cũng được nhưng không bắt buộc. */
(function () {
  var T = window.TH,
    h = T.h,
    S = T.svg,
    V = T.vec,
    STEP = 4;
  function auto(P, i, closed) {
    var a = P[i - 1] || (closed ? P[P.length - 1] : P[i]), b = P[i + 1] || (closed ? P[0] : P[i]), k = P[i - 1] && P[i + 1] ? 6 : 3;
    return [(b[0] - a[0]) / k, (b[1] - a[1]) / k];
  }
  function mk(pts) {
    return pts.map(function (q, i) {
      var t = auto(pts, i, false);
      return { x: q[0], y: q[1], ox: t[0], oy: t[1], ix: -t[0], iy: -t[1], s: q[2] !== 0 };
    });
  }
  function dStr(N) {
    var d = "M" + N[0].x + " " + N[0].y;
    for (var i = 1; i < N.length; i++) {
      var a = N[i - 1], b = N[i];
      d += " C" + r1(a.x + a.ox) + " " + r1(a.y + a.oy) + " " + r1(b.x + b.ix) + " " + r1(b.y + b.iy) + " " + r1(b.x) + " " + r1(b.y);
    }
    return d;
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function mid(p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
  V.nodes = function (body, cfg, ctx) {
    var N = mk(cfg.pts || [[14, 74], [40, 26], [66, 70, 0], [88, 30]]), sel = 1, tg = "pt", emit = ctx.emit;
    var svg = S("svg", { class: "ve-svg thw-svg ve-nsvg", viewBox: "0 0 100 100", role: "img", "aria-label": "Đường cong có điểm neo", tabindex: 0 });
    var grid = S("g", { class: "ve-grid" }), path = S("path", { class: "ve-path", fill: "none" }), hl = S("g", {}), nd = S("g", {});
    for (var g = 20; g < 100; g += 20) { grid.append(S("path", { d: "M" + g + " 0V100M0 " + g + "H100" })); }
    svg.append(grid, path, hl, nd);
    var lab = h("b", { class: "ve-nlab", "aria-live": "polite" }), read = h("div", { class: "thw-box thw-read ve-read", role: "status", "aria-live": "polite" });
    var tgSeg = V.seg("Phần đang chỉnh", [["pt", "Điểm"], ["out", "Tay"], ["in", "Tay vào"]], tg, function (k) { tg = k; draw(); });
    var typeKey = V.sw("Trơn", "Điểm neo trơn (bật) hoặc điểm neo góc (tắt)", function (on) { setType(on); }, true);
    function cur() { return N[sel]; }
    function setType(on) {
      var n = cur(); n.s = on;
      if (on) { n.ix = -n.ox; n.iy = -n.oy; } 
      act("type");
    }
    function move(dx, dy) {
      var n = cur();
      if (tg === "pt") { n.x = V.clamp(n.x + dx, 0, 100); n.y = V.clamp(n.y + dy, 0, 100); }
      else if (tg === "out") { n.ox = V.clamp(n.ox + dx, -60, 60); n.oy = V.clamp(n.oy + dy, -60, 60); if (n.s) { n.ix = -n.ox; n.iy = -n.oy; } }
      else { n.ix = V.clamp(n.ix + dx, -60, 60); n.iy = V.clamp(n.iy + dy, -60, 60); if (n.s) { n.ox = -n.ix; n.oy = -n.iy; } }
      act("move");
    }
    function add() {
      if (N.length >= 9) return;
      var i = N[sel + 1] ? sel : sel - 1, a = N[i], b = N[i + 1];
      var p0 = [a.x, a.y], p1 = [a.x + a.ox, a.y + a.oy], p2 = [b.x + b.ix, b.y + b.iy], p3 = [b.x, b.y];
      var q0 = mid(p0, p1), q1 = mid(p1, p2), q2 = mid(p2, p3), r0 = mid(q0, q1), r1_ = mid(q1, q2), m = mid(r0, r1_);
      a.ox = q0[0] - a.x; a.oy = q0[1] - a.y; b.ix = q2[0] - b.x; b.iy = q2[1] - b.y;
      N.splice(i + 1, 0, { x: m[0], y: m[1], ox: r1_[0] - m[0], oy: r1_[1] - m[1], ix: r0[0] - m[0], iy: r0[1] - m[1], s: true });
      sel = i + 1; tg = "pt"; act("add");
    }
    function del() {
      if (N.length <= 2) { read.textContent = "Đường cần ít nhất 2 điểm neo."; return; }
      N.splice(sel, 1); sel = Math.min(sel, N.length - 1); tg = "pt";
      act("del");
    }
    function act(a) {
      draw();
      var n = cur(), d = { act: a, i: sel, n: N.length, ntype: n.s ? "smooth" : "corner", x: Math.round(n.x), y: Math.round(n.y) };
      emit("node", d); emit("value", { tool: "nodes", n: N.length, ntype: d.ntype, act: a });
    }
    function draw() {
      var n = cur();
      path.setAttribute("d", dStr(N));
      nd.textContent = ""; hl.textContent = "";
      N.forEach(function (q, i) {
        var on = i === sel, el = q.s ? S("circle", { cx: q.x, cy: q.y, r: on ? 4.2 : 3.2 }) : S("rect", { x: q.x - 3.4, y: q.y - 3.4, width: 6.8, height: 6.8,
          transform: "rotate(45 " + q.x + " " + q.y + ")" });
        el.setAttribute("class", "ve-nd" + (on ? " on" : "")); nd.append(el);
      });
      var hs = [["out", n.x + n.ox, n.y + n.oy]]; if (!n.s || tg === "in") hs.push(["in", n.x + n.ix, n.y + n.iy]);
      hs.forEach(function (q) {
        hl.append(S("path", { class: "ve-hl", d: "M" + n.x + " " + n.y + "L" + q[1] + " " + q[2] }), S("circle", { class: "ve-hd" + (tg === q[0] ? " on" : ""), cx: q[1], cy: q[2], r: 3 }));
      });
      if (tg === "in" && n.s) tg = "out";
      tgSeg.set(tg); tgSeg.children[1].textContent = n.s ? "Tay" : "Tay ra"; tgSeg.children[2].hidden = n.s;
      typeKey.setAttribute("aria-checked", String(n.s)); typeKey.textContent = n.s ? "Trơn" : "Góc";
      lab.textContent = "Điểm " + (sel + 1) + "/" + N.length;
      read.textContent = (n.s ? "Điểm trơn: hai tay cầm thẳng hàng." : "Điểm góc: hai tay cầm độc lập, đường gập được.")
        + " Vị trí (" + Math.round(n.x) + ", " + Math.round(n.y) + ").";
    }
    /* chạm/kéo trên hình: chọn điểm hoặc tay cầm gần nhất */
    var drag = null;
    svg.addEventListener("pointerdown", function (e) {
      var p = V.pt(svg, e), best = null, n = cur(), c = [];
      N.forEach(function (q, i) { c.push({ k: "pt", i: i, x: q.x, y: q.y }); });
      c.push({ k: "out", i: sel, x: n.x + n.ox, y: n.y + n.oy }); if (!n.s) c.push({ k: "in", i: sel, x: n.x + n.ix, y: n.y + n.iy });
      c.forEach(function (q) { var d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 15 && (!best || d < best.d - 0.01 || (q.k !== "pt" && d < best.d + 2))) best = { q: q, d: d }; });
      if (!best) return;
      sel = best.q.i; tg = best.q.k; drag = { x: p.x, y: p.y }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); e.preventDefault(); act("select");
    });
    svg.addEventListener("pointermove", function (e) { if (!drag) return; var p = V.pt(svg, e); move(p.x - drag.x, p.y - drag.y); drag = { x: p.x, y: p.y }; });
    svg.addEventListener("pointerup", function () { drag = null; });
    svg.addEventListener("pointercancel", function () { drag = null; });
    svg.addEventListener("keydown", function (e) {
      var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (k) { e.preventDefault(); move(k[0] * STEP / 2, k[1] * STEP / 2); }
    });
    function go(d) { sel = (sel + d + N.length) % N.length; tg = "pt"; act("select"); }
    var dpad = h("div", { class: "ve-dpad" }, V.key("◀", "Sang trái", function () { move(-STEP, 0); }), V.key("▲", "Lên", function () { move(0, -STEP); }),
      V.key("▼", "Xuống", function () { move(0, STEP); }), V.key("▶", "Sang phải", function () { move(STEP, 0); }));
    var nav = h("div", { class: "ve-nav" }, V.key("‹", "Điểm trước", function () { go(-1); }), lab, V.key("›", "Điểm sau", function () { go(1); }));
    var ops = h("div", { class: "ve-ops" }, typeKey, V.key("+ Thêm", "Thêm điểm neo", add), V.key("Xoá", "Xoá điểm neo", del));
    body.append(h("div", { class: "ve-nbox" }, svg, h("div", { class: "ve-ctl" }, dpad, nav, tgSeg, ops)), read);
    draw();
  };
  var PATHS = { wave: ["Sóng", "M12 52 C 60 8, 105 96, 150 52 S 240 8, 288 52"], arc: ["Cung", "M20 84 Q 150 -26 280 84"], circle: ["Tròn", "M112 50 A38 38 0 1 1 188 50 A38 38 0 1 1 112 50"], line: ["Thẳng", "M15 50 L285 50"] };
  V.textpath = function (body, cfg, ctx) {
    var text = cfg.text || "Inkscape", pk = cfg.path || "wave", off = cfg.offset == null ? 0 : cfg.offset, emit = ctx.emit, id = "vetp" + ++V.uid;
    var svg = S("svg", { class: "ve-svg thw-svg ve-tsvg", viewBox: "0 0 300 100", role: "img", "aria-label": "Chữ chạy theo đường" });
    var gd = S("path", { id: id, class: "ve-guide", fill: "none" }), tx = S("text", { class: "ve-text" }), tp = S("textPath", { href: "#" + id, startOffset: "0%" });
    tx.append(tp); svg.append(gd, tx);
    var inp = h("input", { type: "text", value: text, maxlength: 16, "aria-label": "Nội dung chữ", autocomplete: "off", spellcheck: "false", on: { input: function () {
      text = inp.value; draw("text"); } } });
    var segEl = V.seg("Đường dẫn", Object.keys(PATHS).map(function (k) { return [k, PATHS[k][0]]; }), pk, function (k) { pk = k; draw("path"); });
    var rng = V.range("Dịch chữ dọc theo đường, phần trăm", 0, 100, 1, off, function (v) { off = v; draw("offset"); });
    var read = h("div", { class: "thw-read ve-tread", role: "status", "aria-live": "polite" });
    function draw(a) {
      gd.setAttribute("d", PATHS[pk][1]); tp.textContent = text; tp.setAttribute("startOffset", off + "%");
      read.textContent = "Đường: " + PATHS[pk][0] + " · Dịch " + off + "%";
      if (a) { emit("textpath", { act: a, path: pk, text: text, offset: off }); emit("value", { tool: "textpath", path: pk, offset: off }); }
    }
    body.append(svg, h("label", { class: "thw-field ve-tin" }, h("span", { text: "Chữ" }), inp), segEl, h("div", { class: "ve-off" }, h("span", { class: "thw-lab",
      text: "Dịch" }), rng, read));
    draw();
  };
})();
