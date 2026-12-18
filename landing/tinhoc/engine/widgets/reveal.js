/* Widget "reveal": danh sách thẻ, chạm thẻ để xem chi tiết. Phát "view" {i, seen, need} và "all" khi đã xem đủ.
   params: { prompt?, items: [{ t: "Tiêu đề", x: "Mô tả", ex?: "Ví dụ", tag?: "nhãn nhỏ" }], need?: số thẻ cần xem (mặc định tất cả) } */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("reveal", function (host, p, api) {
    var items = p.items || [],
      need = Math.min(p.need || items.length, items.length),
      seen = {},
      cnt = 0,
      cur = -1,
      fired = false,
      btns = [];
    var list = h("div", { class: "rv-list", role: "radiogroup", "aria-label": p.prompt || "Chạm một thẻ để xem chi tiết" });
    var det = h("div", { class: "thw-box rv-det", role: "status", "aria-live": "polite" });
    var meter = h("div", { class: "thw-lab rv-meter" });
    items.forEach(function (it, i) {
      var b = h(
        "button",
        {
          class: "thw-key rv-it",
          type: "button",
          role: "radio",
          "aria-checked": "false",
          on: {
            click: function () {
              pick(i);
            },
            keydown: function (e) {
              var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              btns[(i + d + btns.length) % btns.length].focus();
            },
          },
        },
        h("span", { class: "rv-n", text: i + 1 }),
        h("span", { class: "rv-t", text: it.t }),
        h("span", { class: "rv-ck", "aria-hidden": "true" }, T.icon("check", 16)),
      );
      btns.push(b);
      list.append(b);
    });
    host.append(h("div", { class: "thw rv" }, p.prompt ? h("div", { class: "thw-read" }, p.prompt) : null, list, det));
    function pick(i) {
      var it = items[i];
      cur = i;
      if (!seen[i]) {
        seen[i] = 1;
        cnt++;
        btns[i].classList.add("seen");
        btns[i].setAttribute("aria-label", it.t + " (đã xem)");
      }
      btns.forEach(function (b, k) {
        b.setAttribute("aria-checked", String(k === i));
      });
      draw();
      api.sfx && api.sfx("tap");
      api.emit("view", { i: i, seen: cnt, need: need });
      if (!fired && cnt >= need) {
        fired = true;
        api.ok && api.ok();
        api.emit("all", { seen: cnt });
      }
    }
    /* từ rất dài (vd ZeroDivisionError) bọc span.rv-long: thu chữ nhẹ thay vì ngắt giữa từ */
    function longs(txt) {
      return String(txt).split(/(\S{12,})/).map(function (t, i) { return i % 2 ? h("span", { class: "rv-long", text: t }) : t; });
    }
    function draw() {
      det.textContent = "";
      var it = items[cur];
      if (it) {
        det.append(h("b", { class: "rv-dt" }, longs(it.t)));
        if (it.tag) det.append(h("span", { class: "rv-tag", text: it.tag }));
        det.append(h("p", { class: "rv-dx" }, longs(it.x || "")));
        if (it.ex) det.append(h("p", { class: "rv-ex" }, h("b", { text: "Ví dụ: " }), it.ex));
      } else det.append(h("p", { class: "rv-dx rv-hint", text: "Chạm một thẻ ở trên để xem chi tiết." }));
      det.append(meter);
      meter.textContent = "Đã xem " + cnt + "/" + need + (cnt >= need ? " ✓ xem đủ" : "");
    }
    draw();
    return {
      destroy: function () {
        host.textContent = "";
      },
    };
  });
})();
