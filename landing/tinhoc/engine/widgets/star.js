/* Widget "star": ngôi sao/đa giác có ba thanh trượt Corners (số đỉnh), Rounded (độ bo), Spoke ratio (tỉ lệ bán kính trong/ngoài). params: { corners, rounded, ratio } */
(function () {
  var T = window.TH,
    h = T.h,
    S = T.svg;
  var PRE = [
    ["Sao 5 cánh", 5, 0, 0.5],
    ["Sao bo tròn", 5, 0.8, 0.5],
    ["Bông hoa", 8, 1, 0.6],
    ["Lục giác", 6, 0, 1],
  ];
  T.widget("star", function (host, p, ctx) {
    var emit = (ctx && ctx.emit) || function () {};
    var v = { n: p.corners || 5, r: p.rounded || 0, k: p.ratio != null ? p.ratio : 0.5 },
      path = S("path", { style: { fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": 2.5, "stroke-linejoin": "round" } });
    var svg = S(
      "svg",
      { class: "st-svg", viewBox: "-100 -100 200 200", role: "img", "aria-label": "Ngôi sao có thể chỉnh số đỉnh, độ bo và tỉ lệ bán kính" },
      path,
    );
    var out = {},
      ctl = h("div", { class: "st-ctl" });
    function slider(key, label, min, max, step) {
      var o = h("b", { class: "st-val" }),
        inp = h("input", {
          class: "thw-range",
          type: "range",
          min: min,
          max: max,
          step: step,
          value: v[key],
          "aria-label": label,
          on: {
            input: function () {
              v[key] = parseFloat(inp.value);
              draw();
              emit("change", { key: key, n: v.n, r: v.r, k: v.k });
            },
          },
        });
      out[key] = { o: o, i: inp };
      ctl.append(h("label", { class: "st-lab" }, h("span", { class: "thw-lab", text: label }), o, inp));
    }
    slider("n", "Corners (số đỉnh)", 3, 12, 1);
    slider("r", "Rounded (độ bo)", 0, 1, 0.05);
    slider("k", "Spoke ratio (tỉ lệ)", 0.2, 1, 0.05);
    var pres = h("div", { class: "thw-row", role: "group", "aria-label": "Mẫu có sẵn" });
    PRE.forEach(function (q) {
      pres.append(
        h(
          "button",
          {
            class: "thw-tab",
            type: "button",
            on: {
              click: function () {
                v.n = q[1];
                v.r = q[2];
                v.k = q[3];
                sync();
                draw();
                T.fx.pop(svg);
                emit("change", { key: "preset", n: v.n, r: v.r, k: v.k });
              },
            },
          },
          q[0],
        ),
      );
    });
    host.append(h("div", { class: "thw" }, svg, ctl, pres));
    function sync() {
      for (var k in out) out[k].i.value = v[k];
    }
    function draw() {
      var n = v.n,
        P = [],
        i;
      for (i = 0; i < n * 2; i++) {
        var a = -Math.PI / 2 + (i * Math.PI) / n,
          r = i % 2 ? 90 * v.k : 90;
        P.push([r * Math.cos(a), r * Math.sin(a)]);
      }
      var t = v.r * 0.5,
        d = "",
        m = P.length;
      P.forEach(function (q, j) {
        var a = P[(j + m - 1) % m],
          b = P[(j + 1) % m],
          p1 = [q[0] + (a[0] - q[0]) * t, q[1] + (a[1] - q[1]) * t],
          p2 = [q[0] + (b[0] - q[0]) * t, q[1] + (b[1] - q[1]) * t];
        d += (j ? "L" : "M") + f(p1) + "Q" + f(q) + " " + f(p2);
      });
      path.setAttribute("d", d + "Z");
      out.n.o.textContent = v.n;
      out.r.o.textContent = Math.round(v.r * 100) + "%";
      out.k.o.textContent = v.k.toFixed(2).replace(".", ",");
    }
    function f(q) {
      return q[0].toFixed(1) + " " + q[1].toFixed(1);
    }
    draw();
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();
