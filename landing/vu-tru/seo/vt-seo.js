/* Trang SEO Vũ Trụ: hiện dần khi cuộn (chỉ khi có lớp js-reveal do script đầu trang đặt) + đèn rọi theo con trỏ trên thẻ (chỉ chuột). Không phụ thuộc gì khác. */
(function () {
  "use strict";
  var R = document.documentElement, els = [].slice.call(document.querySelectorAll(".rv"));
  R.classList.add("rv-ok");
  if (R.classList.contains("js-reveal") && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".stat, .fact, .tn, .rcard, .cty, .tcard"); if (!c) return;
      var r = c.getBoundingClientRect(); c.style.setProperty("--mx", Math.round(e.clientX - r.left) + "px"); c.style.setProperty("--my", Math.round(e.clientY - r.top) + "px");
    }, { passive: true });
  }
})();
