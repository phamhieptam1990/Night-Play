/* Widget "bits": 8 công tắc bit. Bật/tắt → hiện số thập phân và tổng các lũy thừa của 2; hoặc nhập số 0–255 → công tắc tự bật/tắt. params: { bits: 8, start: 0 } */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("bits", function (host, p, ctx) {
    var emit = (ctx && ctx.emit) || function () {};
    var n = p.bits || 8,
      val = p.start || 0,
      max = Math.pow(2, n) - 1,
      sw = [];
    var row = h("div", { class: "bt-row", role: "group", "aria-label": "Các bit, từ trái (cao nhất) sang phải (thấp nhất)" });
    var sum = h("div", { class: "thw-read bt-sum", role: "status", "aria-live": "polite" }),
      dec = h("div", { class: "thw-big" });
    var inp = h("input", {
      type: "number",
      min: 0,
      max: max,
      value: val,
      inputmode: "numeric",
      "aria-label": "Nhập số thập phân từ 0 đến " + max,
      on: {
        input: function () {
          var v = Math.max(0, Math.min(max, parseInt(inp.value, 10) || 0));
          val = v;
          draw(true);
        },
      },
    });
    for (var i = n - 1; i >= 0; i--)
      (function (k) {
        var w = Math.pow(2, k),
          b = h(
            "button",
            {
              class: "thw-sw bt-sw",
              type: "button",
              role: "switch",
              "aria-checked": "false",
              "aria-label": "Bit " + k + ", giá trị " + w,
              on: {
                click: function () {
                  var was = val;
                  val ^= w;
                  draw(true, was);
                  if (val & w) flyNum(b, w);
                  emit("toggle", { bit: k, on: !!(val & w), v: val });
                },
              },
            },
            h("i", { class: "bt-led" }),
            h("b", { class: "bt-d", text: "0" }),
            h("span", { class: "bt-w", text: w }),
          );
        sw.push({ k: k, w: w, b: b });
        row.append(b);
      })(i);
    host.append(
      h(
        "div",
        { class: "thw" },
        row,
        h("div", { class: "thw-box bt-box" }, h("div", { class: "thw-lab", text: "Số thập phân" }), dec, sum),
        h(
          "div",
          { class: "thw-row bt-ctl" },
          h("label", { class: "thw-field" }, h("span", { text: "Nhập số:" }), inp),
          h(
            "button",
            {
              class: "th-btn sec",
              type: "button",
              on: {
                click: function () {
                  val = 0;
                  draw(true);
                },
              },
            },
            T.icon("reset", 18),
            "Tắt hết",
          ),
        ),
      ),
    );
    function flyNum(b, w) {
      if (!T.motion.full()) return;
      var f = h("b", { class: "bt-fly", text: "+" + w }),
        r = b.getBoundingClientRect(),
        d = dec.getBoundingClientRect();
      T.fx.fly(document.querySelector(".th-play") || host, f, r, d, 450).then(function () {
        f.remove();
      });
    }
    function draw(setInp, was) {
      var parts = [];
      sw.forEach(function (s) {
        var on = !!(val & s.w);
        s.b.setAttribute("aria-checked", String(on));
        s.b.querySelector(".bt-d").textContent = on ? "1" : "0";
        if (on) parts.push("2" + sup(s.k));
      });
      T.motion.count(dec, was == null ? val : was, val);
      sum.textContent = val
        ? val +
          " = " +
          sw
            .filter(function (s) {
              return val & s.w;
            })
            .map(function (s) {
              return s.w;
            })
            .join(" + ")
        : "Chưa bật bit nào: giá trị là 0.";
      if (setInp) inp.value = val;
      emit("value", { v: val });
    }
    function sup(k) {
      return String(k).replace(/\d/g, function (d) {
        return "⁰¹²³⁴⁵⁶⁷⁸⁹"[d];
      });
    }
    draw(true);
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();
