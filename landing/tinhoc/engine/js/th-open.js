/* Màn mở đầu chủ đề (chia đôi mặt sáng / mặt tối): TH.lab.buildOpen(topic, { onStart, onBack }). Dữ liệu ở lop-N/intro.js; kéo thanh chia hoặc chạm một nửa để xem hai mặt. */
(function () {
  var T = window.TH, h = T.h;
  T.lab.buildOpen = function (tp, o) {
    var I = (T.cls.intro || {})[tp.n] || { t: [tp.short, ""], sub: tp.t, l: ["Mặt sáng", ""], r: ["Mặt tối", ""] }, src = T.objSrc(tp.obj), el;
    var range = h("input", { class: "th-split", type: "range", min: 10, max: 90, value: 50, "aria-label": "Kéo để xem hai mặt: bên trái " + I.l[0] + ", bên phải " + I.r[0] });
    function set(v) { range.value = v; el.style.setProperty("--split", v + "%"); }
    range.addEventListener("input", function () { set(range.value); });
    function cap(side, d, v) {
      return h("button", { class: "th-ocap", type: "button", "aria-label": d[0] + ". " + d[1], on: { click: function () { set(v); T.fx.pop(el.querySelector(".th-ocard")); } } }, h("b", { text: d[0] }), h("span", { text: d[1] }));
    }
    el = h("div", { class: "th-open" },
      h("div", { class: "th-side th-lit" }, h("img", { class: "th-oimg", src: src, alt: "", width: 256, height: 256 }), cap("l", I.l, 80)),
      h("div", { class: "th-edge", "aria-hidden": "true" }),
      h("div", { class: "th-side th-dim" }, h("img", { class: "th-oimg", src: src, alt: "", width: 256, height: 256 }), cap("r", I.r, 20)),
      h("button", { class: "th-back th-oback", type: "button", "aria-label": "Về phòng Lab", on: { click: o.onBack } }, T.icon("back", 22)),
      h("div", { class: "th-ocard th-glass" }, h("h2", { class: "th-t2" }, h("span", { text: I.t[0] }), h("em", { text: I.t[1] })), h("p", { class: "th-sub", text: I.sub }),
        h("button", { class: "th-btn pri", type: "button", on: { click: o.onStart } }, "Vào bàn chủ đề", T.icon("next", 18))),
      range);
    function sync() {
      el.classList.toggle("th-big", (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1) >= 1.4);
    }
    sync();
    window.addEventListener("resize", sync);
    return el;
  };
})();
