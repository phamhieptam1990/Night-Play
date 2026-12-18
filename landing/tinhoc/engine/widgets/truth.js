/* Widget "truth": bảng chân trị, cổng lôgic, mạch công tắc (nối tiếp/song song), AND/OR/XOR trên 8 bit, vùng tô p/q. Phát "value" {mode, p, q, op, out}, "predict" {ok}.
   params: { modes?: ["table","gate","circuit","bits","region"] 
    (một chế độ thì không hiện ô chọn dạng), start?, ops?: ["AND","OR","XOR","NOT"], predict?: false (đố đoán kết quả), bitsA?, bitsB? }
   Cần js/th-truth-draw.js (build nạp tự động). Thân thiện một tay: công tắc >= 48px, chọn dạng bằng ô chọn gốc của điện thoại, phép toán bằng thanh liền. */
(function () {
  var T = window.TH,
    h = T.h;
  var OPS = {
    AND: function (p, q) {
      return p & q;
    },
    OR: function (p, q) {
      return p | q;
    },
    XOR: function (p, q) {
      return p ^ q;
    },
    NOT: function (p) {
      return p ? 0 : 1;
    },
    ANDNOT: function (p, q) {
      return p & (q ? 0 : 1);
    },
  };
  var NAME = { AND: "p AND q", OR: "p OR q", XOR: "p XOR q", NOT: "NOT p", ANDNOT: "p AND NOT q" };
  var SHORT = { AND: "AND", OR: "OR", XOR: "XOR", NOT: "NOT", ANDNOT: "AND NOT" };
  var LABEL = {
    table: "Bảng chân trị",
    gate: "Cổng lôgic",
    bits: "AND/OR/XOR trên 8 bit",
    region: "Vùng tô trên mặt phẳng",
    series: "Mạch nối tiếp (AND)",
    parallel: "Mạch song song (OR)",
  };
  T.widget("truth", function (host, p, api) {
    var views = [];
    (p.modes || ["table", "gate", "circuit"]).forEach(function (m) {
      if (m === "circuit") {
        views.push("series");
        views.push("parallel");
      } else views.push(m);
    });
    var view = views.indexOf(p.start) >= 0 ? p.start : p.start === "circuit" ? "series" : views[0],
      ops = p.ops || ["AND", "OR", "XOR", "NOT"],
      op = ops[0],
      P = 1,
      Q = 0,
      guess = null,
      A = (p.bitsA != null ? p.bitsA : 202) & 255,
      B = (p.bitsB != null ? p.bitsB : 108) & 255,
      bop = "AND",
      nib = 0;
    var sel = h("select", {
      class: "tt-sel",
      "aria-label": "Chọn dạng xem",
      on: {
        change: function () {
          view = sel.value;
          guess = null;
          draw();
        },
      },
    });
    views.forEach(function (v) {
      sel.append(h("option", { value: v, text: LABEL[v] }));
    });
    var body = h("div", { class: "tt-body" });
    host.append(h("div", { class: "thw tt" }, views.length > 1 ? sel : null, body));
    function out() {
      return OPS[op](P, Q);
    }
    function seg(list, cur, fn, label) {
      var r = h("div", { class: "thw-seg", role: "radiogroup", "aria-label": label });
      list.forEach(function (o) {
        r.append(
          h("button", {
            class: "thw-key",
            type: "button",
            role: "radio",
            "aria-checked": String(o === cur),
            text: SHORT[o] || o,
            on: {
              click: function () {
                fn(o);
              },
            },
          }),
        );
      });
      return r;
    }
    function sw(name, v, fn, onTxt, offTxt) {
      return h(
        "button",
        {
          class: "thw-key tt-sw",
          type: "button",
          role: "switch",
          "aria-checked": String(!!v),
          "aria-label": name + " = " + v + (onTxt ? (v ? " (" + onTxt + ")" : " (" + offTxt + ")") : ""),
          on: { click: fn },
        },
        h("i", { class: "thw-led", "aria-hidden": "true" }),
        h("span", { class: "tt-sn", text: name }),
        h("b", { class: "tt-sv", text: v }),
        onTxt ? h("span", { class: "tt-sx", text: v ? onTxt : offTxt }) : null,
      );
    }
    function flip(w) {
      if (w === "p") P ^= 1;
      else Q ^= 1;
      guess = null;
      api.sfx && api.sfx("tap");
      draw();
    }
    function pq() {
      var c = h(
        "div",
        { class: "tt-pq" },
        sw("p", P, function () {
          flip("p");
        }),
      );
      if (op !== "NOT")
        c.append(
          sw("q", Q, function () {
            flip("q");
          }),
        );
      return c;
    }
    function table() {
      var two = op !== "NOT",
        rows = two
          ? [
              [1, 1],
              [1, 0],
              [0, 1],
              [0, 0],
            ]
          : [
              [1, 0],
              [0, 0],
            ],
        hid = p.predict && guess == null,
        tb = h("table", { class: "tt-tb", "aria-label": "Bảng chân trị " + NAME[op] });
      tb.append(
        h(
          "tr",
          {},
          h("th", { "aria-label": "hàng đang chọn" }),
          h("th", { text: "p" }),
          two ? h("th", { text: "q" }) : null,
          h("th", { text: SHORT[op] }),
        ),
      );
      rows.forEach(function (r) {
        var cur = r[0] === P && (!two || r[1] === Q);
        tb.append(
          h(
            "tr",
            { class: cur ? "on" : "" },
            h("td", { class: "tt-mk", text: cur ? "▶" : "" }),
            h("td", { text: r[0] }),
            two ? h("td", { text: r[1] }) : null,
            h("td", { class: "tt-r", text: cur && hid ? "?" : OPS[op](r[0], r[1]) }),
          ),
        );
      });
      var k = [
        seg(
          ops,
          op,
          function (o) {
            op = o;
            guess = null;
            draw();
          },
          "Phép toán",
        ),
        h("div", { class: "tt-two" }, pq(), tb),
      ];
      if (hid)
        k.push(
          h(
            "div",
            { class: "tt-guess", role: "group", "aria-label": "Đoán kết quả" },
            h("span", { class: "thw-lab", text: NAME[op] + " = ?" }),
            [0, 1].map(function (g) {
              return h("button", {
                class: "th-btn sec",
                type: "button",
                text: String(g),
                on: {
                  click: function () {
                    guess = g;
                    var ok = g === out();
                    if (ok) api.ok && api.ok();
                    else api.no && api.no();
                    api.emit("predict", { ok: ok });
                    draw();
                  },
                },
              });
            }),
          ),
        );
      else if (p.predict)
        k.push(h("div", { class: "thw-lab", role: "status", text: (guess === out() ? "Đúng rồi! " : "Chưa đúng. ") + NAME[op] + " = " + out() }));
      return k;
    }
    function gate() {
      return [
        seg(
          ops,
          op,
          function (o) {
            op = o;
            draw();
          },
          "Cổng",
        ),
        h("div", { class: "tt-two" }, pq(), h("div", { class: "tt-fig" }, T.truthDraw.gate(op, P, Q, out()))),
        h("div", {
          class: "thw-lab",
          role: "status",
          "aria-live": "polite",
          text: NAME[op] + " = " + out() + (out() ? " (đèn sáng)" : " (đèn tắt)"),
        }),
      ];
    }
    function circuit() {
      var ser = view === "series",
        lit = ser ? P & Q : P | Q;
      return [
        h(
          "div",
          { class: "tt-pq tt-row" },
          sw(
            "K1",
            P,
            function () {
              flip("p");
            },
            "đóng",
            "mở",
          ),
          sw(
            "K2",
            Q,
            function () {
              flip("q");
            },
            "đóng",
            "mở",
          ),
        ),
        h("div", { class: "tt-fig" }, T.truthDraw.circuit(ser ? "series" : "parallel", P, Q, lit)),
        h("div", {
          class: "thw-lab",
          role: "status",
          "aria-live": "polite",
          text: "Đèn " + (lit ? "SÁNG" : "TẮT") + ": " + P + (ser ? " AND " : " OR ") + Q + " = " + lit,
        }),
      ];
    }
    function bitRow(label, v, fn, hi, lo) {
      var r = h("div", { class: "tt-br" + (hi - lo === 3 ? " tt-br4" : "") }, h("span", { class: "tt-bl", text: label }));
      for (var k = hi; k >= lo; k--)
        (function (k) {
          var on = (v >> k) & 1;
          r.append(
            fn
              ? h("button", {
                  class: "thw-key tt-bit",
                  type: "button",
                  role: "switch",
                  "aria-checked": String(!!on),
                  "aria-label": label + " bit " + k + " = " + on,
                  text: on,
                  on: {
                    click: function () {
                      fn(k);
                    },
                  },
                })
              : h("span", { class: "tt-bit ro" + (on ? " on" : ""), text: on }),
          );
        })(k);
      return r;
    }
    function bits() {
      var f = OPS[bop],
        res = 0;
      for (var k = 0; k < 8; k++) res |= f((A >> k) & 1, (B >> k) & 1) << k;
      api.emit("value", { mode: "bits", a: A, b: B, op: bop, out: res });
      var wide = host.clientWidth >= 420,
        hi = wide ? 7 : nib ? 3 : 7,
        lo = wide ? 0 : nib ? 0 : 4,
        ops3 = seg(
          ["AND", "OR", "XOR"],
          bop,
          function (o) {
            bop = o;
            draw();
          },
          "Phép toán trên bit",
        ),
        half = h("div", { class: "thw-seg", role: "radiogroup", "aria-label": "Nửa byte đang sửa" });
      [["Cao", "4 bit cao, bit 7 đến 4", 0], ["Thấp", "4 bit thấp, bit 3 đến 0", 1]].forEach(function (n) {
        half.append(
          h("button", {
            class: "thw-key",
            type: "button",
            role: "radio",
            "aria-checked": String(nib === n[2]),
            "aria-label": n[1],
            text: n[0],
            on: {
              click: function () {
                nib = n[2];
                draw();
              },
            },
          }),
        );
      });
      return [
        wide ? ops3 : h("div", { class: "tt-bar" }, ops3, half),
        h(
          "div",
          { class: "tt-blk" },
          bitRow("A", A, function (k) {
            A ^= 1 << k;
            draw();
          }, hi, lo),
          bitRow("B", B, function (k) {
            B ^= 1 << k;
            draw();
          }, hi, lo),
          bitRow("=", res, null, hi, lo),
        ),
        h("div", { class: "thw-lab", role: "status", "aria-live": "polite", text: "A = " + A + ", B = " + B + ", A " + bop + " B = " + res }),
      ];
    }
    function region() {
      var f = OPS[op],
        list = ["AND", "OR", "XOR", "NOT", "ANDNOT"],
        svg = T.svg("svg", {
          viewBox: "0 0 120 120",
          class: "tr-svg tt-reg",
          role: "img",
          "aria-label": "Mặt phẳng tọa độ, vùng tô là " + NAME[op] + ", p là |x| ≤ 1, q là |y| ≤ 1",
        });
      for (var i = 0; i < 12; i++)
        for (var j = 0; j < 12; j++) {
          var a = Math.abs(-2.75 + i * 0.5) <= 1 ? 1 : 0,
            b = Math.abs(2.75 - j * 0.5) <= 1 ? 1 : 0;
          svg.append(T.svg("rect", { x: 10 * i, y: 10 * j, width: 10, height: 10, class: "tr-cell" + (f(a, b) ? " on" : "") }));
        }
      svg.append(
        T.svg("path", { d: "M0 60H120M60 0V120", class: "tr-axis" }),
        T.svg("path", { d: "M40 0V120M80 0V120M0 40H120M0 80H120", class: "tr-dash" }),
      );
      return [
        seg(
          list,
          op,
          function (o) {
            op = o;
            draw();
          },
          "Phép toán",
        ),
        h(
          "div",
          { class: "tt-two tt-rg" },
          h("div", { class: "tt-fig" }, svg),
          h("div", {
            class: "thw-read",
            role: "status",
            "aria-live": "polite",
            text: "p: |x| ≤ 1 (dải dọc). q: |y| ≤ 1 (dải ngang). Đang tô: " + NAME[op] + ".",
          }),
        ),
      ];
    }
    function draw() {
      sel.value = view;
      if ((view === "table" || view === "bits") && op === "ANDNOT") op = ops[0];
      if (view === "region" && ops.indexOf(op) < 0 && op !== "ANDNOT") op = ops[0];
      var kids = view === "table" ? table() : view === "gate" ? gate() : view === "bits" ? bits() : view === "region" ? region() : circuit();
      body.textContent = "";
      kids.forEach(function (k) {
        if (k) body.append(k);
      });
      if (view !== "bits") api.emit("value", { mode: view, p: P, q: Q, op: op, out: out() });
    }
    draw();
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();
