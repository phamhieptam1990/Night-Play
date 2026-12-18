/* Widget "units": thang đơn vị lưu trữ B → KB → MB → GB → TB (×1024). Bấm bậc để chọn đơn vị, nhập số, xem quy đổi sang mọi đơn vị.
   params: { start: 2, unit: "MB" } */
(function () {
  var T = window.TH,
    h = T.h,
    U = ["B", "KB", "MB", "GB", "TB"];
  T.widget("units", function (host, p, ctx) {
    var emit = (ctx && ctx.emit) || function () {};
    var val = p.start != null ? p.start : 1,
      cur = Math.max(0, U.indexOf(p.unit || "KB"));
    var stairs = h("div", { class: "un-stairs", role: "group", "aria-label": "Chọn đơn vị" }),
      list = h("ul", { class: "un-list" });
    var rule = h("div", { class: "thw-box thw-read", role: "status", "aria-live": "polite" });
    var inp = h("input", { type: "number", min: 0, step: "any", value: val, inputmode: "decimal", "aria-label": "Số lượng", on: { input: draw } });
    U.forEach(function (u, i) {
      stairs.append(
        h(
          "button",
          {
            class: "un-step",
            type: "button",
            "aria-pressed": "false",
            style: { "min-height": 52 + i * 12 + "px" },
            "aria-label": u + (i ? ", gấp 1024 lần " + U[i - 1] : ", đơn vị cơ bản"),
            on: {
              click: function () {
                cur = i;
                draw();
                T.fx.pop(stairs.children[i]);
                emit("unit", { unit: U[i] });
              },
            },
          },
          h("span", { text: u }),
          h("small", { text: i ? "×1024" : "8 bit" }),
        ),
      );
    });
    host.append(
      h(
        "div",
        { class: "thw" },
        stairs,
        h("label", { class: "thw-field" }, h("span", { text: "Em có" }), inp, h("b", { class: "un-cur", text: "" })),
        rule,
        list,
      ),
    );
    function draw() {
      var v = parseFloat(inp.value);
      if (!isFinite(v) || v < 0) v = 0;
      emit("value", { unit: U[cur], v: v });
      [].forEach.call(stairs.children, function (b, i) {
        b.setAttribute("aria-pressed", i === cur ? "true" : "false");
      });
      host.querySelector(".un-cur").textContent = U[cur];
      rule.textContent = cur
        ? "1 " + U[cur] + " = 1024 " + U[cur - 1] + " (vì 1024 = 2¹⁰)."
        : "1 byte (B) = 8 bit. Các đơn vị lớn hơn đều gấp 1024 lần đơn vị liền trước.";
      list.textContent = "";
      U.forEach(function (u, i) {
        var x = v * Math.pow(1024, cur - i);
        list.append(h("li", { class: i === cur ? "cur" : "" }, h("span", { class: "u", text: u }), h("span", { class: "v", text: "= " + T.fmt(x) })));
      });
    }
    draw();
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();
