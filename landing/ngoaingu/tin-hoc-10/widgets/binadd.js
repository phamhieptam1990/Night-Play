/* Widget "binadd": cộng hai số nhị phân theo cột, từ phải sang trái; dấu "nhớ 1" bay sang cột bên. params: { pairs: [{ a: "1011", b: "110" }] } */
(function () {
  var T = window.TH10,
    h = T.h;
  T.widget("binadd", function (host, p, ctx) {
    var emit = (ctx && ctx.emit) || function () {};
    var pairs = p.pairs || [{ a: "1011", b: "110" }],
      cur = 0,
      col,
      A,
      B,
      C,
      R,
      L,
      grid,
      say,
      my = 0;
    var tabs = h("div", { class: "thw-row", role: "radiogroup", "aria-label": "Chọn phép cộng" });
    var step = h("button", { class: "th-btn pri", type: "button", on: { click: next } }, T.icon("step", 18), "Bước tiếp");
    var rst = h(
      "button",
      {
        class: "th-btn sec",
        type: "button",
        on: {
          click: function () {
            setup(cur);
          },
        },
      },
      T.icon("reset", 18),
      "Làm lại",
    );
    var box = h("div", { class: "thw-box" });
    say = h("div", { class: "thw-read", role: "status", "aria-live": "polite" });
    host.append(h("div", { class: "thw" }, tabs, box, h("div", { class: "thw-btns" }, step, rst), say));
    pairs.forEach(function (q, i) {
      tabs.append(
        h(
          "button",
          {
            class: "thw-tab",
            type: "button",
            role: "radio",
            "aria-checked": "false",
            on: {
              click: function () {
                setup(i);
              },
            },
          },
          q.a + " + " + q.b,
        ),
      );
    });
    function cell(cls, t) {
      return h("span", { class: "ba-c " + cls, text: t == null ? "" : t });
    }
    function setup(i) {
      my++;
      cur = i;
      var q = pairs[i];
      L = Math.max(q.a.length, q.b.length) + 1;
      A = ("0".repeat(L) + q.a).slice(-L).split("");
      B = ("0".repeat(L) + q.b).slice(-L).split("");
      C = new Array(L).fill("0");
      R = new Array(L).fill("");
      col = L - 1;
      [].forEach.call(tabs.children, function (b, k) {
        b.setAttribute("aria-checked", k === i ? "true" : "false");
      });
      step.disabled = false;
      draw(-1);
      say.textContent = "Cộng từng cột từ phải sang trái. Nhớ nghĩa là 1 + 1 = 10: viết 0, nhớ 1 sang cột bên trái.";
    }
    function draw(pulse) {
      grid = h("div", { class: "ba-grid", style: { "--cols": L }, role: "table", "aria-label": "Phép cộng nhị phân" });
      var rowsD = [
        ["nhớ", C, "carry"],
        ["", A, ""],
        ["+", B, ""],
        ["", R, "res"],
      ];
      rowsD.forEach(function (r, ri) {
        if (ri === 3) grid.append(h("i", { class: "ba-line" }));
        grid.append(h("span", { class: "lab", text: r[0] }));
        for (var i = 0; i < L; i++) {
          var t = r[1][i],
            c = cell(
              r[2] + (i === col ? " cur" : "") + (r[2] === "carry" && t === "1" ? " has" : ""),
              r[2] === "carry" && t === "0" ? "" : r[2] === "" && ri === 1 && i === 0 && t === "0" ? "" : t,
            );
          if (pulse === i && r[2] === "carry")
            T.fx.run(
              c,
              [
                { transform: "translate(36px,26px) scale(.6)", opacity: 0 },
                { transform: "none", opacity: 1 },
              ],
              { duration: 520, fill: "none" },
            );
          grid.append(c);
        }
      });
      box.textContent = "";
      box.append(grid);
    }
    function next() {
      if (col < 0) return;
      var a = +A[col],
        b = +B[col],
        c = +C[col],
        s = a + b + c,
        bit = s % 2,
        out = s >= 2 ? 1 : 0,
        was = col;
      R[col] = String(bit);
      var msg =
        "Cột " +
        (L - col) +
        ": " +
        a +
        " + " +
        b +
        (c ? " + nhớ 1" : "") +
        " = " +
        s +
        (s >= 2 ? " (viết " + bit + ", nhớ 1)" : ", viết " + bit) +
        ".";
      col--;
      if (out && col >= 0) C[col] = "1";
      else if (out) {
        R.unshift("1");
      }
      draw(out ? col : -1);
      say.textContent = msg;
      if (col < 0 || (out && col < 0)) finish();
    }
    function finish() {
      step.disabled = true;
      var q = pairs[cur],
        r = R.join("").replace(/^0+(?=.)/, ""),
        d = parseInt(q.a, 2),
        e = parseInt(q.b, 2);
      say.textContent = q.a + "₂ + " + q.b + "₂ = " + r + "₂. Kiểm tra: " + d + " + " + e + " = " + (d + e) + ".";
      emit("done", { i: cur, a: q.a, b: q.b });
    }
    setup(0);
    return {
      destroy: function () {
        my++;
      },
    };
  });
})();
