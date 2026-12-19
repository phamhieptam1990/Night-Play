/* Bước "Học" đầu mỗi bài: 3–5 thẻ vuốt ngang (hình lớn + ý chính + ví dụ đời thường), chấm trang, Trước/Tiếp, nghe đọc, Thử ngay, Bỏ qua.
   def.learn = [{ img, t, x, ex }]. TH.learn.make(id, def, { play, speak? }) → { el, btn, open, close, auto }.
   "Đã xem" lưu localStorage th-learn-<id>; nút sách ở thanh đầu bài mở lại bất cứ lúc nào. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
  var T = window.TH,
    h = T.h;
  function key(id) {
    return "th-learn-" + id;
  }
  function seen(id) {
    try {
      return localStorage.getItem(key(id)) === "1";
    } catch (e) {
      return false;
    }
  }
  function mark(id) {
    try {
      localStorage.setItem(key(id), "1");
    } catch (e) {}
  }
  /* **từ khoá** → <strong class="th-kw"> (mỗi thẻ chỉ nên nhấn 1–2 từ) */
  function rich(text) {
    return T.kw(text);
  }
  function plain(text) {
    return String(text).replace(/\*\*/g, "");
  }
  function reduced() {
    return T.fx && T.fx.reduced && T.fx.reduced();
  }
  function make(id, def, o) {
    var L = def.learn || [],
      idx = 0,
      isOpen = false,
      prevFocus = null;
    if (!L.length) return null;
    var play = o.play;
    var track = h("div", { class: "th-lr-track", tabindex: "0", role: "group", "aria-roledescription": "băng chuyền", "aria-label": "Các thẻ bài học" });
    var count = h("span", { class: "th-lr-count", "aria-live": "polite" });
    var dots = h("div", { class: "th-lr-dots", "aria-hidden": "true" });
    var skip = h("button", { class: "th-btn sec th-ib th-lr-skip", type: "button", "aria-label": "Bỏ qua bài học", title: "Bỏ qua", on: { click: finish } }, T.icon("cross", 18), h("span", { class: "th-lbl", text: "Bỏ qua" }));
    var prev = h("button", { class: "th-btn sec th-lr-prev", type: "button", "aria-label": "Thẻ trước", title: "Trước", on: { click: function () { go(idx - 1); } } }, T.icon("back", 22));
    var next = h("button", { class: "th-btn pri th-ib th-lr-next", type: "button", on: { click: onNext } });
    var spk = T.makeMusic ? T.makeMusic() : null; /* loa = nhạc tập trung (giọng máy tiếng Việt khó nghe nên không đọc) */
    L.forEach(function (c, i) {
      track.append(
        h(
          "article",
          { class: "th-lr-card", id: "thlr-" + id + "-" + i, "aria-label": "Thẻ " + (i + 1) + " trên " + L.length + ": " + plain(c.t) },
          h("div", { class: "th-lr-pic" }, c.img ? h("img", { src: c.img, alt: c.alt || "", width: 240, height: 160, draggable: "false" }) : null),
          h(
            "div",
            { class: "th-lr-body" },
            h("h3", { class: "th-lr-t" }, rich(c.t)),
            h("p", { class: "th-lr-x" }, rich(c.x)),
            c.ex ? h("p", { class: "th-lr-ex" }, h("b", { text: "Ví dụ: " }), rich(c.ex)) : null,
          ),
        ),
      );
      dots.append(h("i", { class: "th-lr-dot" }));
    });
    var top = h("div", { class: "th-lr-top" }, h("span", { class: "th-lr-ic", "aria-hidden": "true" }, T.icon("book", 22)), h("b", { class: "th-lr-h", text: "Học" }), dots, count, skip);
    var nav = h("div", { class: "th-lr-nav" }, prev, spk, next);
    var el = h(
      "section",
      { class: "th-learn th-glass", role: "dialog", "aria-modal": "true", "aria-label": "Bài học: " + (def.title || id), hidden: true },
      top,
      track,
      nav,
    );
    var btn = h(
      "button",
      { class: "th-hintb th-learnb", type: "button", "aria-label": "Xem lại bài học", title: "Bài học", on: { click: open } },
      T.icon("book", 24),
    );
    var raf = 0;
    track.addEventListener(
      "scroll",
      function () {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          var w = step(),
            i = Math.max(0, Math.min(L.length - 1, Math.round(track.scrollLeft / w)));
          if (i !== idx) {
            idx = i;
            paint();
          }
        });
      },
      { passive: true },
    );
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight") go(idx + 1);
      else if (e.key === "ArrowLeft") go(idx - 1);
    });
    function step() {
      return L.length > 1 ? track.children[1].offsetLeft - track.children[0].offsetLeft : track.clientWidth || 1;
    }
    var shown = -1,
      callT = 0;
    /* hiệu ứng vào thẻ: đặt lớp th-on (CSS stagger), hướng trượt theo tiến/lùi, nút Tiếp "gọi chú ý" sau khi chữ hiện xong, thẻ cuối rắc sao */
    function reveal() {
      if (shown === idx) return;
      var dir = idx >= shown ? 1 : -1;
      shown = idx;
      clearTimeout(callT);
      next.classList.remove("th-lr-call");
      [].forEach.call(track.children, function (c, i) {
        c.classList.remove("th-on");
        if (i === idx) {
          c.style.setProperty("--lr-dir", dir);
          void c.offsetWidth;
          c.classList.add("th-on");
        }
      });
      if (reduced()) return;
      callT = setTimeout(function () {
        next.classList.add("th-lr-call");
      }, 1500);
      if (idx === L.length - 1) setTimeout(stars, 500);
    }
    function stars() {
      var pic = track.children[idx] && track.children[idx].querySelector(".th-lr-pic");
      if (!pic || !isOpen) return;
      for (var i = 0; i < 12; i++) {
        var s = h("i", { class: "th-lr-star", "aria-hidden": "true" }),
          a = (i / 12) * Math.PI * 2,
          r = 50 + (i % 3) * 22;
        s.style.left = "50%";
        s.style.top = "50%";
        s.style.setProperty("--c", i % 2 ? "var(--accent)" : "var(--kw, var(--accent))");
        pic.append(s);
        T.fx.run(s, [{ transform: "translate(-50%,-50%) scale(0.2)", opacity: 1 }, { transform: "translate(calc(-50% + " + Math.cos(a) * r + "px), calc(-50% + " + Math.sin(a) * r + "px)) scale(1) rotate(180deg)", opacity: 0 }], { duration: 900 + (i % 4) * 120, easing: "ease-out", fill: "none" }).then(
          (function (n) {
            return function () {
              n.remove();
            };
          })(s),
        );
      }
    }
    function paint() {
      var last = idx === L.length - 1;
      count.textContent = idx + 1 + "/" + L.length;
      prev.disabled = idx === 0;
      next.textContent = "";
      next.append(h("span", { class: "th-lbl", text: last ? "Thử ngay" : "Tiếp" }));
      next.setAttribute("aria-label", last ? "Thử ngay: vào nhiệm vụ" : "Thẻ tiếp theo");
      next.title = last ? "Thử ngay" : "Tiếp";
      next.append(T.icon(last ? "play" : "next", 20));
      [].forEach.call(dots.children, function (d, i) {
                d.classList.toggle("on", i === idx);
      });
      reveal();
    }
    function go(i) {
      i = Math.max(0, Math.min(L.length - 1, i));
      idx = i;
      paint();
      track.scrollTo({ left: i * step(), behavior: reduced() ? "auto" : "smooth" });
    }
    function onNext() {
      idx === L.length - 1 ? finish() : go(idx + 1);
    }
    function open() {
      if (isOpen) return;
      isOpen = true;
      prevFocus = document.activeElement;
      el.hidden = false;
      play.classList.add("th-learning");
      idx = 0;
      shown = -1;
      track.scrollLeft = 0;
      paint();
      if (T.fx && T.fx.pop) T.fx.pop(el);
      next.focus({ preventScroll: true });
    }
    function finish() {
      mark(id);
      close();
    }
    function close() {
      if (!isOpen) return;
      isOpen = false;
      clearTimeout(callT);
      el.hidden = true;
      play.classList.remove("th-learning");
      if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    }
    return {
      el: el,
      btn: btn,
      open: open,
      close: close,
      auto: function () {
        open();
      },
    };
  }
  T.rich = rich; /* **từ khoá** → nút nhấn, dùng chung (nhiệm vụ, thẻ kiến thức) */
  T.learn = { make: make, seen: seen };
})();
