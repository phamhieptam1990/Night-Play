/* Cổng chọn lớp /tinhoc/: lưới 10 ô (lớp 3-12) chia 3 nhóm; lớp chưa có bài READY hiện "Sắp có" nhưng vẫn bấm được. Dữ liệu từ TH.classes (lop-N/config.js).
   Cỡ chữ lớn / khung hẹp: đổi sang DANH SÁCH dọc (.th-glist). Lớp học gần nhất (th-last) nổi lên đầu thành thẻ "Tiếp tục". TH.gate.start(). */
(function () {
  var T = window.TH,
    h = T.h,
    GROUPS = [
      { t: "Tiểu học", g: [3, 4, 5] },
      { t: "THCS", g: [6, 7, 8, 9] },
      { t: "THPT", g: [10, 11, 12] },
    ],
    OBJ = { 3: "chip", 4: "palette", 5: "terminal", 6: "router", 7: "shield", 8: "palette", 9: "router", 10: "chip", 11: "terminal", 12: "compass" };
  function stats(c) {
    var total = 0,
      done = 0,
      pr = T.progress.forClass(c.id);
    c.topics.forEach(function (t) {
      total += t.lessons.length;
    });
    (c.READY || []).forEach(function (n) {
      if ((pr[T.lid(n)] || {}).done) done++;
    });
    return { total: total, ready: (c.READY || []).length, done: done };
  }
  function cell(g) {
    var c = T.classes["lop-" + g] || { id: "lop-" + g, name: "Tin học " + g, topics: [], READY: [] },
      s = stats(c),
      soon = !s.ready,
      p = s.ready ? Math.round((100 * s.done) / s.ready) : 0,
      sub = soon ? "Sắp có" : s.ready + (s.total ? "/" + s.total : "") + " bài";
    return h(
      "a",
      {
        class: "th-gcell" + (soon ? " soon" : ""),
        href: "/tinhoc/lop-" + g + "/",
        "aria-label": c.name + ", " + (soon ? "sắp có, xem trước" : s.ready + " bài có sẵn, đã xong " + s.done),
      },
      h("span", { class: "th-gring", style: { "--p": p }, "aria-hidden": "true" }, h("b", { text: g })),
      h("img", { class: "th-gimg", src: T.objSrc(OBJ[g]), alt: "", width: 64, height: 64, draggable: "false" }),
      h("span", { class: "th-gname", text: c.name }),
      h("span", { class: "th-gsub", text: sub }),
    );
  }
  function resume() {
    var l = T.progress.last(),
      c = l && T.classes[l.cls];
    if (!c || !(c.READY || []).length) return null;
    return h(
      "a",
      { class: "th-gnext th-glass", href: "/tinhoc/" + c.id + "/#" + T.lid(l.n), "aria-label": "Tiếp tục " + c.name + ", bài " + l.n },
      h("span", { class: "th-gnt" }, h("b", { text: "Tiếp tục" }), h("span", { text: c.name + " · Bài " + l.n })),
      T.icon("next", 20),
    );
  }
  function build() {
    var body = h("div", { class: "th-gbody" });
    GROUPS.forEach(function (gr) {
      body.append(
        h(
          "section",
          { class: "th-ggrp", "aria-label": gr.t },
          h("h3", { class: "th-glbl", text: gr.t + " (lớp " + gr.g[0] + "–" + gr.g[gr.g.length - 1] + ")" }),
          h("div", { class: "th-grow", style: { "--n": gr.g.length } }, gr.g.map(cell)),
        ),
      );
    });
    var el = h(
      "div",
      { class: "th-gate" },
      h("div", { class: "th-ghead" }, h("h2", { class: "th-t2" }, h("span", { text: "Tin học:" }), h("em", { text: " chọn lớp của em" }))),
      resume(),
      body,
    );
    function fit() {
      var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1;
      el.classList.toggle("th-glist", v >= 1.15 || (el.clientWidth > 0 && el.clientWidth < 300));
    }
    fit();
    window.addEventListener("resize", fit);
    document.addEventListener("ng-fs", fit);
    return el;
  }
  T.gate = {
    start: function () {
      var host = document.getElementById("thApp");
      host.textContent = "";
      host.append(build());
    },
  };
})();
