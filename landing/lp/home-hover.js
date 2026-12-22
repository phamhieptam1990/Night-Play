/* Đèn rọi theo con trỏ trên thẻ (đặt --mx/--my). Một listener, chỉ khi có chuột và không giảm chuyển động. */
(function () {
  "use strict";
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var SEL = ".world, .vt-shot, .gcard, .stat", cur = null, raf = 0, x = 0, y = 0;
  function paint() {
    raf = 0; if (!cur) return;
    var r = cur.getBoundingClientRect();
    cur.style.setProperty("--mx", Math.round(x - r.left) + "px"); cur.style.setProperty("--my", Math.round(y - r.top) + "px");
  }
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    cur = e.target.closest ? e.target.closest(SEL) : null; if (!cur) return;
    x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(paint);
  }, { passive: true });
})();
