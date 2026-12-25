/* Đường nước nối đầu mục. TomDuong(nav, chon) -> { dat(q) } ; q là chỉ số 0..n-1 (có thể lẻ), chon(i) gọi khi bấm mục i.
   nav nằm trong [data-ghim] (con-moi.js) thì tự nối: theo cuộn, bấm số là cuộn tới bước đó, đặt --ra khi đoạn đang rời màn. */
(function () {
  "use strict";
  var giam = matchMedia("(prefers-reduced-motion: reduce)");
  function TomDuong(nav, chon) {
    var nut = [].slice.call(nav.querySelectorAll("button")), dom = document.createElement("span");
    dom.className = "dn-dom";
    dom.setAttribute("aria-hidden", "true");
    nav.insertBefore(dom, nav.firstChild);
    nut.forEach(function (b, i) { b.addEventListener("click", function () { chon(i); }); });
    return {
      dat: function (q) {
        var dang = Math.round(q);
        nav.style.setProperty("--f", (q / (nut.length - 1)).toFixed(3));
        nut.forEach(function (b, i) {
          b.parentNode.classList.toggle("qua", i < dang);
          if (i === dang) b.setAttribute("aria-current", "step");
          else b.removeAttribute("aria-current");
        });
      }
    };
  }
  window.TomDuong = TomDuong;

  [].forEach.call(document.querySelectorAll("[data-ghim] .dn"), function (nav) {
    var sec = nav.closest("[data-ghim]"), san = sec.querySelector(".cm-san"), n = sec.querySelectorAll(".cm-canh").length;
    var d = TomDuong(nav, function (i) {
      var r = sec.getBoundingClientRect(), du = r.height - san.offsetHeight;
      scrollTo({ top: scrollY + r.top + du * (i + .5) / n, behavior: giam.matches ? "auto" : "smooth" });
    });
    d.dat(0);
    sec.addEventListener("ghim", function (e) { d.dat(e.detail.q); });
    function roi() {
      var day = sec.getBoundingClientRect().bottom;
      sec.style.setProperty("--ra", Math.max(0, Math.min(1, (innerHeight - day) / 90)).toFixed(3));
    }
    addEventListener("scroll", roi, { passive: true });
    roi();
  });
})();
