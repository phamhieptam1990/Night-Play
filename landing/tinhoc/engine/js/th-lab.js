/* Phòng Lab (trang chủ) và bàn chủ đề. Lab: 6 vật thể, mỗi vật một chủ đề, đèn nhỏ dưới vật = các bài (tắt = sắp có, nhấp nháy = đang chờ, sáng đặc = đã xong). Chạm vật → bàn chủ đề:
   vật phóng to ở giữa, các bài là bộ phận quanh vật (chạm là vào). TH.lab.buildLab({ onTopic(n, el) }), TH.lab.buildBench(topic, { onLesson(n, el), onBack }). Dữ liệu: th-data.js. */
(function () {
  var T = window.TH,
    h = T.h;
  var STT = { done: "đã xong", open: "đang chờ em", lock: "sắp có" };
  function nextLesson() {
    for (var i = 0; i < T.TOPICS.length; i++)
      for (var j = 0; j < T.TOPICS[i].lessons.length; j++) {
        var l = T.TOPICS[i].lessons[j];
        if (T.progress.status(l.n) === "open") return { t: T.TOPICS[i], l: l };
      }
    return null;
  }
  function counts(tp) {
    var c = { done: 0, open: 0, lock: 0 };
    tp.lessons.forEach(function (l) {
      c[T.progress.status(l.n)]++;
    });
    return c;
  }
  function fxBtn() {
    var b = h("button", { class: "th-foxbtn th-fxbtn", type: "button", on: { click: tog } }, T.icon("cube", 22));
    function lab() {
      var on = T.motion.mode() === "full";
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", "Hiệu ứng chuyển động: " + (on ? "đầy đủ" : "giảm") + ". Bấm để đổi.");
      b.classList.toggle("off", !on);
      b.replaceChildren(T.icon(on ? "cube" : "cubeoff", 22));
    }
    function tog() {
      T.motion.set(T.motion.mode() === "full" ? "reduced" : "full");
      lab();
    }
    lab();
    return b;
  }
  function sfxBtn() {
    var b = h("button", { class: "th-foxbtn th-fxbtn", type: "button", on: { click: tog } }, T.icon("vol", 22));
    function lab() {
      var on = T.sfx.enabled();
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", "Âm thanh hiệu ứng: " + (on ? "bật" : "tắt") + ". Bấm để đổi.");
      b.classList.toggle("off", !on);
      b.replaceChildren(T.icon(on ? "vol" : "voloff", 22));
    }
    function tog() {
      T.sfx.set(!T.sfx.enabled());
      lab();
    }
    lab();
    return b;
  }
  function strip(say) {
    var d = 0,
      n = 0;
    T.TOPICS.forEach(function (tp) {
      tp.lessons.forEach(function (l) {
        n++;
        if (T.progress.status(l.n) === "done") d++;
      });
    });
    var big = function () {
      el.classList.toggle("th-big", (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1) >= 1.3);
    };
    var el = h(
      "div",
      { class: "th-lstrip th-glass" },
      h("div", { class: "th-lrow" }, h("b", { text: "Đã học " + d + "/" + n + " bài" }), h("span", { class: "th-lbar" }, h("i", { style: { width: Math.round((100 * d) / n) + "%" } }))),
      say,
    );
    big();
    window.addEventListener("resize", big);
    return el;
  }
  function buildLab(o) {
    var nx = nextLesson(),
      say = h("p", { class: "th-sub", role: "status", "aria-live": "polite" });
    var floor = h("div", { class: "th-floor" + (T.TOPICS.length >= 6 ? " th-many" : "") + (T.TOPICS.length >= 7 ? " th-wide" : "") }),
      tiles = {};
    function hint() {
      var done = T.TOPICS.every(function (tp) {
        return counts(tp).open === 0;
      });
      say.textContent = nx
        ? "Mình gợi ý Bài " + nx.l.n + ": " + nx.l.t + " (vật đang nhấp sáng)."
        : done
          ? "Em đã mở hết các bài có sẵn. Mình sẽ có thêm bài mới sớm thôi!"
          : "Chạm một vật để vào chủ đề.";
      Object.keys(tiles).forEach(function (k) {
        tiles[k].classList.toggle("sg", !!nx && nx.t.n === +k);
      });
    }
    var fox = h(
      "button",
      {
        class: "th-foxbtn",
        type: "button",
        "aria-label": "Gợi ý bài nên học tiếp",
        on: {
          click: function () {
            hint();
            T.fx.pop(fox);
          },
        },
      },
      T.icon("bulb", 22),
    );
    var POS = T.labPos(T.TOPICS.length);
    T.TOPICS.forEach(function (tp, ti) {
      var c = counts(tp),
        lights = h("span", { class: "th-lights", "aria-hidden": "true" });
      if (tp.lessons.length > 8)
        lights = h(
          "span",
          { class: "th-lprog", "aria-hidden": "true" },
          h("b", { text: c.done + "/" + tp.lessons.length }),
          h("span", { class: "th-lbar" }, h("i", { style: { width: Math.round((100 * c.done) / tp.lessons.length) + "%" } })),
        );
      else
        tp.lessons.forEach(function (l) {
          lights.append(h("i", { class: "lt-" + T.progress.status(l.n) }));
        });
      var b = h(
        "button",
        {
          class: "th-obj" + (c.open ? " has-open" : ""),
          type: "button",
          "data-n": tp.n,
          "aria-label": "Chủ đề " + tp.n + ": " + tp.t + ". " + c.done + " bài đã xong, " + c.open + " bài đang chờ, " + c.lock + " bài sắp có.",
          on: {
            click: function () {
              T.motion.spin(b, floor).then(function () {
                o.onTopic(tp.n, b);
              });
            },
          },
        },
        T.objects[tp.obj](),
        h("span", { class: "th-oname", text: tp.short }),
        lights,
      );
      var ps = POS[ti] || [50, 0];
      b.style.setProperty("--x", ps[0]);
      b.style.setProperty("--r", ps[1] / 3);
      b.style.zIndex = 2 + Math.round(ps[1]);
      tiles[tp.n] = b;
      floor.append(b);
    });
    floor.append(h("i", { class: "th-slab", "aria-hidden": "true" }));
    function iso() {
      var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1,
        narrow = floor.clientWidth && floor.clientWidth < 300;
      var lim = T.age && T.age.get() === "kid" ? 1.05 : 1.15;
      floor.classList.toggle("th-iso", v < lim && !narrow);
      floor.classList.toggle("th-list", v >= Math.max(1.3, lim) || !!narrow);
    }
    iso();
    window.addEventListener("resize", iso);
    var el = h(
      "div",
      { class: "th-lab" },
      h("div", { class: "th-lhead" }, h("div", {}, h("h2", { class: "th-t2" }, h("span", { text: "Phòng Lab:" }), h("em", { text: " chạm vật để học" }))), fxBtn(), sfxBtn(), fox),
      floor,
      strip(say),
    );
    T.motion.tilt(floor, el);
    requestAnimationFrame(function () {
      T.motion.particles(el, 24);
    });
    hint();
    say.textContent = "Vật nhấp sáng là có bài chờ em.";
    return el;
  }
  function buildBench(tp, o) {
    var cap = h("p", { class: "th-cap", role: "status", "aria-live": "polite", text: "Chạm một bộ phận đang sáng để vào bài." });
    var box = h("div", { class: "th-bbox" }),
      N = tp.lessons.length;
    var big = T.objects[tp.obj]();
    big.classList.add("th-bigob");
    box.append(big);
    tp.lessons.forEach(function (l, i) {
      var st = T.progress.status(l.n),
        a = -Math.PI / 2 + (i * 2 * Math.PI) / N,
        name = "Bài " + l.n + ": " + l.t;
      var b = h(
        "button",
        {
          class: "th-part pt-" + st,
          type: "button",
          "aria-label": name + ", " + STT[st] + (st === "done" ? ", " + (T.progress.get(T.lid(l.n)).stars || 0) + " sao" : ""),
          style: { left: 50 + 41 * Math.cos(a) + "%", top: 50 + 40 * Math.sin(a) + "%" },
          on: {
            click: function () {
              st === "lock" ? ((cap.textContent = name + " — sắp có, em thử bộ phận đang sáng nhé."), T.fx.shake(b)) : o.onLesson(l.n, b);
            },
            pointerenter: function () {
              cap.textContent = name + " (" + STT[st] + ")";
            },
            focus: function () {
              cap.textContent = name + " (" + STT[st] + ")";
            },
          },
        },
        h("span", { class: "pt-n", text: l.n }),
        st === "done" ? T.icon("check", 14) : null,
      );
      box.append(b);
    });
    return h(
      "div",
      { class: "th-bench" },
      h(
        "div",
        { class: "th-bhead" },
        h("button", { class: "th-back", type: "button", "aria-label": "Về phòng Lab", on: { click: o.onBack } }, T.icon("back", 22)),
        h("h2", { class: "th-btitle", text: tp.t }),
      ),
      box,
      cap,
    );
  }
  T.lab = { buildLab: buildLab, buildBench: buildBench, nextLesson: nextLesson };
})();
