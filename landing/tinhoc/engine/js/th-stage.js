/* Sân chơi toàn màn hình (css/th-stage.css). TH.stage.attach(playEl, sayEl, infos):
   1) Chế độ TẬP TRUNG: nút ⛶ cho vùng widget phủ cả màn hình, ẩn mọi thứ khác (chỉ còn dải nhiệm vụ 1 dòng + nút Thu nhỏ). Esc / nút Thu nhỏ / rời bài thì thoát.
   2) Điện thoại (<=600px): câu của Bit là toast tự tắt; nút ⋯ mở popover gom nhạc + thẻ chú thích để nhường chỗ cho widget. */
(function () {
  var T = window.TH,
    h = T.h,
    root = document.documentElement;
  T.stage = {
    attach: function (el, say, infos) {
      var mq = window.matchMedia("(max-width: 600px)"),
        t = 0,
        music = el.querySelector(".th-music"),
        mHome = music && music.parentNode,
        mNext = music && music.nextSibling;
      var fsb = h("button", { class: "th-hintb th-fsb", type: "button", "aria-label": "Toàn màn hình vùng thao tác", title: "Toàn màn hình", on: { click: function () { focus(true); } } }, T.icon("focus", 22)),
        more = h("button", { class: "th-hintb th-infob", type: "button", "aria-label": "Nhạc và chú thích bộ phận", "aria-expanded": "false", title: "Thêm", on: { click: toggle } }, T.icon("dots", 22)),
        fs2 = h("button", { class: "th-hintb th-fs2", type: "button", "aria-label": "Toàn màn hình vùng thao tác", title: "Toàn màn hình", on: { click: function () { close(); focus(true); } } }, T.icon("focus", 22)),
        tools = h("div", { class: "th-poptools" }, fs2),
        pop = h("div", { class: "th-pop" }, tools),
        ftext = h("span", { class: "th-ftext" }),
        fbadge = h("span", { class: "th-fbadge", "aria-hidden": "true" }),
        fx = h("button", { class: "th-fx-exit", type: "button", "aria-label": "Thoát toàn màn hình", title: "Thu nhỏ", on: { click: function () { focus(false); } } }, T.icon("cross", 20), h("span", { class: "th-lbl", text: "Thu nhỏ" })),
        strip = h("div", { class: "th-fstrip", hidden: true }, fbadge, ftext, fx);
      el.querySelector(".th-phead").insertBefore(fsb, el.querySelector(".th-hintb"));
      el.append(more, strip);
      function focus(on) {
        el.classList.toggle("th-focus", on);
        strip.hidden = !on;
        if (on) root.setAttribute("data-th-focus", "");
        else root.removeAttribute("data-th-focus");
        if (on) syncText();
        window.dispatchEvent(new Event("resize")); /* widget tự đo lại khung */
        if (!on) fsb.focus({ preventScroll: true });
      }
      function syncText() {
        var m = el.querySelector(".th-mtext"),
          r = (m ? m.textContent : "").match(/^\s*Nhiệm vụ\s*(\d+\/\d+)\s*:\s*([\s\S]*)$/);
        fbadge.textContent = r ? r[1] : "";
        fbadge.hidden = !r;
        ftext.textContent = r ? r[2] : m ? m.textContent : "";
      }
      var mt = el.querySelector(".th-mtext");
      if (mt) new MutationObserver(syncText).observe(mt, { childList: true, characterData: true, subtree: true });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && el.classList.contains("th-focus")) focus(false);
      });
      window.addEventListener("hashchange", function () { focus(false); });
      function close() {
        el.classList.remove("th-info-open");
        more.setAttribute("aria-expanded", "false");
      }
      function toggle() {
        var o = !el.classList.contains("th-info-open");
        el.classList.toggle("th-info-open", o);
        more.setAttribute("aria-expanded", String(o));
      }
      function layout() {
        if (mq.matches) {
          el.insertBefore(pop, infos.el);
          pop.append(infos.el);
          if (music) tools.append(music);
        } else {
          el.append(infos.el);
          pop.remove();
          if (music) mHome.insertBefore(music, mNext);
          close();
        }
      }
      (mq.addEventListener ? mq.addEventListener("change", layout) : mq.addListener(layout));
      layout();
      infos.el.addEventListener("click", function (e) {
        if (e.target.closest(".th-icard")) setTimeout(close, 60); /* chạm thẻ: bộ phận sáng lên → đóng popover để thấy widget */
      });
      el.addEventListener("pointerdown", function (e) {
        clearTimeout(t);
        el.classList.remove("th-say-on"); /* chạm vào đâu thì toast tắt ngay, không che widget */
        if (el.classList.contains("th-info-open") && !e.target.closest(".th-pop, .th-infob")) close();
      }, true);
      new MutationObserver(function () {
        clearTimeout(t);
        if (!say.textContent) return el.classList.remove("th-say-on");
        el.classList.add("th-say-on");
        t = setTimeout(function () { el.classList.remove("th-say-on"); }, 4200);
      }).observe(say, { childList: true, characterData: true, subtree: true });
    },
  };
})();
