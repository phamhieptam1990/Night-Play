/* Thẻ thông tin huy hiệu (ruy-băng) 2-3 thẻ hiện lần lượt dưới khung sân chơi; chạm thẻ thì bộ phận widget tương ứng sáng lên và Cyber Fox nói lời giải thích.
   Dữ liệu: tabs[i].info = [{ t: "tiêu đề ngắn", x: "một hai câu", sel: ".bộ-phận-widget" }]. TH.infos.make(def, hosts, speak) → { el, show(i) }. */
(function () {
  var T = window.TH,
    h = T.h;
  T.infos = {
    make: function (def, hosts, speak) {
      var el = h("div", { class: "th-infos", role: "group", "aria-label": "Thẻ gợi ý, chạm để xem bộ phận" }),
        timers = [];
      function spot(i, sel) {
        [].forEach.call(hosts[i].querySelectorAll(sel), function (n) {
          n.classList.remove("th-spot");
          void n.offsetWidth;
          n.classList.add("th-spot");
          setTimeout(function () {
            n.classList.remove("th-spot");
          }, 1500);
        });
      }
      function big() {
        var pl = el.closest(".th-play") || el.parentNode; /* khung bài (thẻ có thể nằm trong popover .th-pop trên điện thoại) */
        var on = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1) >= 1.3 || (pl && pl.clientWidth < 300);
        if (pl) pl.classList.toggle("th-scroll", on);
        el.classList.toggle("th-big", on);
      }
      window.addEventListener("resize", big);
      new MutationObserver(big).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-ng-fs"] }); /* cỡ chữ áp sau lần dựng đầu → tính lại, không kẹt ở bố cục chữ lớn */
      setTimeout(big, 300);
      setTimeout(big, 1200);
      return {
        el: el,
        show: function (i) {
          big();
          timers.forEach(clearTimeout);
          el.textContent = "";
          var list = ((def.tabs[i] || {}).info || []).slice(0, 3);
          list.forEach(function (c, k) {
            var b = h(
              "button",
              {
                class: "th-icard th-glass",
                type: "button",
                "aria-label": c.t + ". " + c.x,
                on: {
                  click: function () {
                    b.classList.add("seen");
                    b.setAttribute("aria-label", c.t + ". " + c.x + " (đã xem)");
                    spot(i, c.sel);
                    speak(c.x);
                    if (T.sfx) T.sfx("ok");
                    T.fx.pop(b);
                  },
                },
              },
              h("span", { class: "th-ibadge" }, T.icon("book", 16), h("span", { class: "th-seen" }, T.icon("check", 10))),
              h("b", { text: c.t }),
            );
            b.hidden = true;
            el.append(b);
            timers.push(
              setTimeout(
                function () {
                  b.hidden = false;
                  T.fx.run(b, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 320, fill: "none" });
                  if (T.sfx) T.sfx("flip");
                },
                T.fx.reduced() ? 0 : 500 + k * 450,
              ),
            );
          });
        },
      };
    },
  };
})();
