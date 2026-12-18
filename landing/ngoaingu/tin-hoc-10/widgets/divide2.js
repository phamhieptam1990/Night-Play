/* Widget "divide2": đổi thập phân → nhị phân bằng cách chia liên tiếp cho 2, chạy từng bước; cuối cùng đọc số dư từ dưới lên. params: { n: 19 } */
(function () {
  var T = window.TH10,
    h = T.h;
  T.widget("divide2", function (host, p, ctx) {
    var emit = (ctx && ctx.emit) || function () {};
    var n = p.n || 19,
      rows = [],
      k = 0,
      my = 0;
    var inp = h("input", {
      type: "number",
      min: 1,
      max: 255,
      value: n,
      inputmode: "numeric",
      "aria-label": "Số cần đổi (1 đến 255)",
      on: {
        change: function () {
          n = Math.max(1, Math.min(255, parseInt(inp.value, 10) || 1));
          inp.value = n;
          reset();
        },
      },
    });
    var tb = h("tbody"),
      res = h("div", { class: "dv-res", "aria-live": "polite" }),
      say = h("div", { class: "thw-box thw-read", role: "status", "aria-live": "polite" });
    var step = h("button", { class: "th-btn pri", type: "button", on: { click: next } }, T.icon("step", 18), "Bước tiếp");
    var all = h("button", { class: "th-btn sec", type: "button", on: { click: runAll } }, "Chạy hết");
    var rst = h("button", { class: "th-btn sec", type: "button", on: { click: reset } }, T.icon("reset", 18), "Làm lại");
    host.append(
      h(
        "div",
        { class: "thw" },
        h("label", { class: "thw-field" }, h("span", { text: "Số cần đổi:" }), inp),
        h("div", { class: "thw-btns" }, step, all, rst),
        h(
          "table",
          { class: "dv-tab" },
          h("caption", { class: "thw-lab", text: "Chia liên tiếp cho 2 đến khi thương bằng 0" }),
          h("thead", {}, h("tr", {}, h("th", { text: "Phép chia" }), h("th", { text: "Thương" }), h("th", { text: "Dư" }))),
          tb,
        ),
        say,
        res,
      ),
    );
    function reset() {
      my++;
      var a = n;
      rows = [];
      while (a > 0) {
        rows.push({ a: a, q: a >> 1, r: a & 1 });
        a >>= 1;
      }
      k = 0;
      tb.textContent = "";
      res.textContent = "";
      step.disabled = all.disabled = false;
      say.textContent = "Bấm “Bước tiếp”: mỗi bước chia số hiện tại cho 2 và ghi số dư.";
    }
    function next() {
      if (k >= rows.length) return;
      var r = rows[k++];
      var tr = h("tr", { class: "new" }, h("td", { text: r.a + " : 2" }), h("td", { text: r.q }), h("td", { text: r.r }));
      tb.append(tr);
      say.textContent = r.a + " chia 2 được " + r.q + ", dư " + r.r + ".";
      emit("step", { k: k, n: n });
      if (k === rows.length) finish();
    }
    async function finish() {
      step.disabled = all.disabled = true;
      var id = my;
      res.textContent = "";
      say.textContent = "Thương đã bằng 0. Đọc các số dư từ dưới lên trên:";
      for (var i = rows.length - 1; i >= 0; i--) {
        if (id !== my) return;
        var t = h("span", { class: "thw-tok", text: rows[i].r });
        res.append(t);
        T.fx.pop(t);
        await T.fx.sleep(260);
      }
      if (id !== my) return;
      res.append(h("span", { text: "₂" }));
      say.textContent =
        n +
        " = " +
        rows
          .map(function (r) {
            return r.r;
          })
          .reverse()
          .join("") +
        " (hệ nhị phân).";
      emit("done", {
        n: n,
        bin: rows
          .map(function (r) {
            return r.r;
          })
          .reverse()
          .join(""),
      });
    }
    async function runAll() {
      var id = my;
      while (k < rows.length && id === my) {
        next();
        await T.fx.sleep(380);
      }
    }
    reset();
    return {
      destroy: function () {
        my++;
      },
    };
  });
})();
