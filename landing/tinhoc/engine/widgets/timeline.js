/* Widget "timeline": dòng thời gian chạm xem; chế độ guess: đoán năm trước khi xem. Phát "view" {i, seen, need}, "all".
   params: { prompt?, events: [{ y: "1957", t: "Tên mốc", x: "Mô tả" }], guess?: false, need? } */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("timeline", function (host, p, api) {
    var ev = p.events || [],
      need = Math.min(p.need || ev.length, ev.length),
      seen = {},
      cnt = 0,
      cur = -1,
      fired = false,
      solved = {},
      wrong = {},
      nodes = [];
    var track = h("div", { class: "tl-track", role: "radiogroup", "aria-label": p.prompt || "Dòng thời gian, chạm một mốc để xem" });
    var det = h("div", { class: "thw-box tl-det", role: "status", "aria-live": "polite" });
    var meter = h("div", { class: "thw-lab" });
    ev.forEach(function (e, i) {
      var b = h(
        "button",
        {
          class: "tl-nd",
          type: "button",
          role: "radio",
          "aria-checked": "false",
          "aria-label": (p.guess ? "Mốc " + (i + 1) + ": " + e.t : e.y + ": " + e.t),
          on: {
            click: function () {
              pick(i);
            },
          },
        },
        h("i", { class: "tl-dot", "aria-hidden": "true" }, T.icon("check", 14)),
        h("b", { class: "tl-y", text: p.guess ? "?" : e.y }),
        h("span", { class: "tl-t", text: e.t }),
      );
      nodes.push(b);
      track.append(b);
    });
    host.append(h("div", { class: "thw tl" }, p.prompt ? h("div", { class: "thw-read" }, p.prompt) : null, track, det, meter));
    function layout() {
      var w = host.clientWidth || 300,
        big = (api.fs ? api.fs() : 1) >= 1.3;
      var tight = ev.length * 56 > w;
      track.classList.toggle("tl-v", big || tight);
      track.classList.toggle("tl-h", !big && tight); /* chật mà cỡ chữ thường: một hàng chip cuộn ngang (vừa 1 màn), có mờ dần ở mép còn chip */
      edge();
    }
    function edge() {
      var h2 = track.classList.contains("tl-h");
      track.classList.toggle("fade-l", h2 && track.scrollLeft > 2);
      track.classList.toggle("fade-r", h2 && track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
    }
    track.addEventListener("scroll", edge, { passive: true });
    var ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(host);
    layout();
    function reveal(i) {
      if (seen[i]) return;
      seen[i] = 1;
      cnt++;
      nodes[i].classList.add("seen");
      api.emit("view", { i: i, seen: cnt, need: need });
      if (!fired && cnt >= need) {
        fired = true;
        api.ok && api.ok();
        api.emit("all", { seen: cnt });
      }
    }
    function pick(i) {
      cur = i;
      nodes.forEach(function (b, k) {
        b.setAttribute("aria-checked", String(k === i));
      });
      if (!p.guess) reveal(i);
      api.sfx && api.sfx("tap");
      draw();
    }
    function years(i) {
      var c = String(ev[i].y),
        pool = [];
      ev.forEach(function (e, k) {
        if (k !== i && String(e.y) !== c && pool.indexOf(String(e.y)) < 0) pool.push(String(e.y));
      });
      var n = parseInt(c, 10);
      if (!isNaN(n)) [n + 7, n - 11, n + 15, n - 4].forEach(function (v) { if (pool.length < 4 && pool.indexOf(String(v)) < 0) pool.push(String(v)); });
      pool = pool.slice(0, 2).concat([c]);
      return pool.sort(function (a, b) { return (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0); });
    }
    function draw() {
      det.textContent = "";
      var e = ev[cur];
      meter.textContent = "Đã xem " + cnt + "/" + need + (cnt >= need ? " ✓ xem đủ" : "");
      if (!e) {
        det.append(h("p", { class: "rv-dx", text: "Chạm một mốc trên dòng thời gian." }));
        return;
      }
      if (p.guess && !solved[cur]) {
        det.append(h("b", { class: "rv-dt", text: e.t }), h("p", { class: "rv-dx", text: "Mốc này xảy ra vào năm nào? Đoán trước khi xem." }));
        var row = h("div", { class: "thw-btns" });
        years(cur).forEach(function (y) {
          var bad = (wrong[cur] || {})[y];
          row.append(
            h("button", {
              class: "th-btn sec",
              type: "button",
              disabled: bad ? "" : null,
              text: y + (bad ? " ✗" : ""),
              on: {
                click: function () {
                  if (y === String(e.y)) {
                    solved[cur] = 1;
                    nodes[cur].querySelector(".tl-y").textContent = e.y;
                    api.ok && api.ok();
                    reveal(cur);
                    draw();
                  } else {
                    (wrong[cur] = wrong[cur] || {})[y] = 1;
                    api.no && api.no();
                    draw();
                  }
                },
              },
            }),
          );
        });
        det.append(row);
        return;
      }
      det.append(h("b", { class: "rv-dt", text: e.y + " · " + e.t }), h("p", { class: "rv-dx", text: e.x || "" }));
    }
    draw();
    return {
      destroy: function () {
        if (ro) ro.disconnect();
        host.textContent = "";
      },
    };
  });
})();
