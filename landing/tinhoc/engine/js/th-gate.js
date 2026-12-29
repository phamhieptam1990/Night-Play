/* Cổng chọn lớp Tin học /tinhoc/: thẻ lớn cho lớp đang mở/học gần nhất (th-gate-feat.css), các ô còn lại nhóm Tiểu học / THCS / THPT, mỗi lớp một màu --ca + vật 3D + gợi mở chủ đề;
   lớp chưa có bài READY = huy hiệu "Sắp có" nhưng vẫn bấm được. Cỡ chữ lớn / khung hẹp: danh sách dọc (.th-glist). Dữ liệu từ TH.classes. TH.gate.start(). */
(function () {
  var T = window.TH,
    h = T.h,
    GROUPS = [
      { t: "Tiểu học", g: [1, 3, 4, 5], c: "#FBBF24", r: "1, 3–5" },
      { t: "THCS", g: [6, 7, 8, 9], c: "#34D399" },
      { t: "THPT", g: [10, 11, 12], c: "#A78BFA" },
    ],
    /* màu nhấn + vật 3D + gợi mở chủ đề của từng lớp (gợi mở, không phải mục lục chính thức) */
    INFO = {
      1: ["#FF8A5B", "chip", "Nhà của Bit"],
      3: ["#FBBF24", "chip", "Làm quen máy tính"], 4: ["#FB7185", "palette", "Soạn thảo và vẽ"], 5: ["#A3E635", "terminal", "Lập trình kéo\u2060-\u2060thả"],
      6: ["#34D399", "router", "Mạng và Internet"], 7: ["#2DD4BF", "shield", "An toàn mạng"], 8: ["#60A5FA", "palette", "Đồ họa"], 9: ["#A78BFA", "terminal", "Python cơ bản"],
      10: ["#22D3EE", "chip", "Máy tính, Python, Đồ họa"], 11: ["#F472B6", "router", "Dữ liệu và mạng"], 12: ["#FB923C", "compass", "Hướng nghiệp"],
    };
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
  function art(g) {
    return h("span", { class: "th-gart", "aria-hidden": "true" }, h("img", { class: "th-gimg", src: T.objSrc(INFO[g][1]), alt: "", width: 64, height: 64, draggable: "false" }));
  }
  function cls(g) {
    return T.classes["lop-" + g] || { id: "lop-" + g, name: "Tin học " + g, topics: [], READY: [] };
  }
  function cell(g) {
    var c = cls(g),
      s = stats(c),
      soon = !s.ready,
      tag = soon ? "Sắp có" : s.ready + (s.total > s.ready ? "/" + s.total : "") + " bài";
    return h(
      "a",
      {
        class: "th-gcell" + (soon ? " soon" : ""),
        href: "/tinhoc/lop-" + g + "/",
        style: { "--ca": INFO[g][0] },
        "aria-label": c.name + ", " + INFO[g][2] + ", " + (soon ? "sắp có, xem trước" : s.ready + " bài có sẵn, đã xong " + s.done),
      },
      h("span", { class: "th-gnum", "aria-hidden": "true", text: g }),
      art(g),
      h("span", { class: "th-gtx" }, h("span", { class: "th-gname", text: "Lớp " + g }), h("span", { class: "th-ghint", text: INFO[g][2] })),
      h("span", { class: "th-gtag", text: tag }),
    );
  }
  /* lớp nổi bật: lớp học gần nhất (nếu đã có bài) hoặc lớp đầu tiên có bài */
  function pick() {
    var l = T.progress.last(),
      c = l && T.classes[l.cls];
    if (c && (c.READY || []).length) return { c: c, n: l.n };
    /* lớp 1 xét sau cùng: người mới vẫn thấy lớp nổi bật như trước */
    for (var i = 0, order = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]; i < order.length; i++) if ((cls(order[i]).READY || []).length) return { c: cls(order[i]), n: 0 };
    return null;
  }
  function feat(p) {
    var c = p.c,
      g = +c.id.replace(/\D/g, ""),
      s = stats(c),
      pc = Math.round((100 * s.done) / s.ready),
      go = p.n ? "Tiếp tục bài " + p.n : "Vào học";
    return h(
      "a",
      { class: "th-gfeat", href: "/tinhoc/" + c.id + "/" + (p.n ? "#" + T.lid(p.n) : ""), style: { "--ca": INFO[g][0] }, "aria-label": c.name + ", " + s.done + "/" + s.ready + " bài đã xong. " + go },
      art(g),
      h(
        "span",
        { class: "th-gftx" },
        h("span", { class: "th-gtag", text: "Đang mở · " + (g >= 10 ? "THPT" : g >= 6 ? "THCS" : "Tiểu học") }),
        h("span", { class: "th-gfn", text: c.name }),
        h("span", { class: "th-gfs", text: INFO[g][2] }),
        h("span", { class: "th-gbar", "aria-hidden": "true" }, h("i", { style: { width: Math.max(pc, 4) + "%" } })),
        h("span", { class: "th-gfp", text: s.done + "/" + s.ready + " bài đã học" }),
      ),
      h("span", { class: "th-gbtn" }, h("span", { text: go }), T.icon("next", 20)),
    );
  }
  function fx() {
    var el = h("div", { class: "th-gfx", "aria-hidden": "true" }),
      ch = ["0", "1", "{ }", "</>", "01", "1", "0", "#"];
    ch.forEach(function (t, i) {
      el.append(h("i", { text: t, style: { "--x": 6 + i * 12 + "%", "--s": 12 + (i % 3) * 4 + "px", "--d": 13 + (i % 4) * 3 + "s", "--w": -i * 2.3 + "s" } }));
    });
    return el;
  }
  function build() {
    var p = pick(),
      fg = p ? +p.c.id.replace(/\D/g, "") : 0,
      body = h("div", { class: "th-gbody" });
    GROUPS.forEach(function (gr, gi) {
      var gs = gr.g.filter(function (g) { return g !== fg; });
      if (!gs.length) return;
      var last = gi === GROUPS.length - 1;
      body.append(
        h(
          "section",
          { class: "th-ggrp", "aria-label": gr.t, style: { "--ga": gr.c } },
          h("h3", { class: "th-glbl" }, h("span", { text: gr.t }), h("small", { text: "lớp " + (gr.r || gr.g[0] + "–" + gr.g[gr.g.length - 1]) })),
          h("div", { class: "th-grow", style: { "--n": last ? Math.max(gs.length, 3) : gs.length } }, gs.map(cell)),
        ),
      );
    });
    var el = h(
      "div",
      { class: "th-gate" },
      fx(),
      h("div", { class: "th-ghead" }, h("h2", { class: "th-t2" }, h("span", { text: "Tin học:" }), h("em", { text: " chọn lớp của em" }))),
      p ? feat(p) : null,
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
