/* Hình cho widget truth: ký hiệu cổng lôgic (AND/OR/XOR/NOT) và mạch công tắc nối tiếp/song song. Dùng TH.truthDraw.gate / .circuit. */
(function () {
  var T = window.TH,
    s = T.svg;
  function ln(d, on) {
    return s("path", { d: d, class: "tr-w" + (on ? " on" : "") });
  }
  function txt(x, y, t, a) {
    return s("text", { x: x, y: y, "text-anchor": a || "middle", class: "tr-tx tr-t-s" }, t);
  }
  function lamp(x, y, on) {
    var g = s("g", { class: "tr-lamp" + (on ? " on" : "") });
    g.append(s("circle", { cx: x, cy: y, r: 14, class: "tr-bulb" }));
    if (on)
      [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-0.7, -0.7],
        [0.7, -0.7],
        [-0.7, 0.7],
        [0.7, 0.7],
      ].forEach(function (d) {
        g.append(s("line", { x1: x + d[0] * 19, y1: y + d[1] * 19, x2: x + d[0] * 25, y2: y + d[1] * 25, class: "tr-ray" }));
      });
    g.append(
      s("path", {
        d: "M" + (x - 6) + " " + (y - 6) + "L" + (x + 6) + " " + (y + 6) + "M" + (x + 6) + " " + (y - 6) + "L" + (x - 6) + " " + (y + 6),
        class: "tr-x",
      }),
    );
    return g;
  }
  var SHAPE = {
    AND: "M70 20H100A30 30 0 0 1 100 80H70Z",
    OR: "M62 20Q96 20 124 50Q96 80 62 80Q80 50 62 20Z",
    XOR: "M72 20Q106 20 134 50Q106 80 72 80Q90 50 72 20Z",
    NOT: "M70 22L116 50L70 78Z",
  };
  /* gate(op, p, q, out): khung 200x100; op AND|OR|XOR|NOT|ANDNOT (ANDNOT vẽ cổng AND, nhãn riêng) */
  function gate(op, p, q, out) {
    var base = op === "ANDNOT" ? "AND" : op,
      two = op !== "NOT",
      g = s("svg", {
        viewBox: "0 0 200 100",
        class: "tr-svg",
        role: "img",
        "aria-label": "Cổng " + op + ": p = " + p + (two ? ", q = " + q : "") + ", đầu ra " + out,
      });
    g.append(ln(two ? "M10 34H66" : "M10 50H70", p));
    if (two) g.append(ln("M10 66H66", q));
    g.append(s("path", { d: SHAPE[base], class: "tr-gate" }));
    if (op === "XOR") g.append(s("path", { d: "M62 20Q80 50 62 80", class: "tr-gate-l" }));
    if (op === "NOT") g.append(s("circle", { cx: 120, cy: 50, r: 4, class: "tr-gate" }));
    g.append(ln("M" + (op === "NOT" ? 124 : base === "AND" ? 130 : 134) + " 50H160", out));
    g.append(txt(10, 26, "p=" + p, "start"));
    if (two) g.append(txt(10, 84, "q=" + q, "start"));
    g.append(lamp(176, 50, out), txt(98, 96, op === "ANDNOT" ? "p AND NOT q" : op));
    return g;
  }
  function sw(x1, x2, y, closed, name) {
    var g = s("g", {});
    g.append(s("circle", { cx: x1, cy: y, r: 3.5, class: "tr-pt" }), s("circle", { cx: x2, cy: y, r: 3.5, class: "tr-pt" }));
    g.append(s("line", closed ? { x1: x1, y1: y, x2: x2, y2: y, class: "tr-blade" } : { x1: x1, y1: y, x2: x2 - 6, y2: y - 20, class: "tr-blade" }));
    g.append(txt((x1 + x2) / 2, y + 17, name + (closed ? " đóng" : " mở")));
    return g;
  }
  /* circuit(kind, k1, k2, lit): khung 300x150; kind "series" | "parallel" */
  function circuit(kind, k1, k2, lit) {
    var par = kind === "parallel",
      g = s("svg", {
        viewBox: "0 18 300 128",
        class: "tr-svg",
        role: "img",
        "aria-label":
          "Mạch " +
          (par ? "song song" : "nối tiếp") +
          ", K1 " +
          (k1 ? "đóng" : "mở") +
          ", K2 " +
          (k2 ? "đóng" : "mở") +
          ", đèn " +
          (lit ? "sáng" : "tắt"),
      });
    g.append(ln("M272 75H290V140H20V75H36", lit), ln("M44 75H90", lit));
    g.append(
      s("line", { x1: 36, y1: 60, x2: 36, y2: 90, class: "tr-bat" }),
      s("line", { x1: 44, y1: 67, x2: 44, y2: 83, class: "tr-bat" }),
      txt(40, 108, "+ −"),
    );
    if (par) {
      g.append(ln("M90 45V105", lit), ln("M210 45V105", lit), ln("M210 75H244", lit));
      g.append(ln("M90 45H115", lit && k1), ln("M185 45H210", lit && k1), ln("M90 105H115", lit && k2), ln("M185 105H210", lit && k2));
      g.append(sw(115, 185, 45, k1, "K1"), sw(115, 185, 105, k2, "K2"));
    } else {
      g.append(ln("M90 75H100", lit), ln("M140 75H160", lit), ln("M200 75H244", lit));
      g.append(sw(100, 140, 75, k1, "K1"), sw(160, 200, 75, k2, "K2"));
    }
    g.append(lamp(258, 75, lit));
    return g;
  }
  T.truthDraw = { gate: gate, circuit: circuit };
})();
