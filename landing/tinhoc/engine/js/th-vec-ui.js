/* Trợ giúp chung cho widget vecedit (TH.vec): thanh chọn liền, nút chạm, ô số, hình SVG. Dùng lớp chung .thw-seg .thw-key .thw-field .thw-range. */
(function () {
  var T = window.TH,
    h = T.h,
    V = (T.vec = T.vec || {});
  V.uid = 0;
  /* thanh chọn liền: items = [[id, chữ]], on(id) khi chọn; el.set(id) đổi mà không phát sự kiện */
  V.seg = function (label, items, cur, on) {
    var el = h("div", { class: "thw-seg", role: "radiogroup", "aria-label": label });
    el.set = function (id) {
      [].forEach.call(el.children, function (b) {
        b.setAttribute("aria-checked", String(b.getAttribute("data-k") === String(id)));
      });
    };
    items.forEach(function (it) {
      el.append(
        h("button", { class: "thw-key", type: "button", role: "radio", "aria-checked": String(it[0] === cur), "data-k": it[0],
          on: { click: function () { el.set(it[0]); on(it[0]); } } }, it[1]),
      );
    });
    return el;
  };
  /* nút chạm to: text hiển thị, label đọc cho trình đọc màn hình */
  V.key = function (text, label, fn, cls) {
    return h("button", { class: "thw-key " + (cls || ""), type: "button", "aria-label": label || text, on: { click: fn } }, text);
  };
  /* công tắc bật/tắt (role checkbox) */
  V.sw = function (text, label, on, init) {
    var b = h("button", { class: "thw-key tick", type: "button", role: "checkbox", "aria-checked": String(!!init), "aria-label": label || text,
      on: { click: function () { var v = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(v)); on(v); } } }, text);
    return b;
  };
  V.range = function (label, min, max, step, val, on) {
    var r = h("input", { type: "range", class: "thw-range", min: min, max: max, step: step, value: val, "aria-label": label, on: { input: function () { on(+r.value); } } });
    return r;
  };
  V.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  /* đổi toạ độ con trỏ -> toạ độ viewBox */
  V.pt = function (svg, e) {
    var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    return { x: vb.x + ((e.clientX - r.left) / r.width) * vb.width, y: vb.y + ((e.clientY - r.top) / r.height) * vb.height };
  };
})();
