/* Ẩn nút linh vật ở mọi màn tập trung (học/ôn/làm bài): phát hiện chung, không liệt kê từng màn.
   Một phần tử fixed/sticky (không phải menu/nút/pagebar) phủ >=70% khung nhìn, hoặc thanh fixed sát đáy => html.m-focus. */
(function () {
  "use strict";
  if (!matchMedia("(max-width:600px)").matches) return;
  var de = document.documentElement, t = 0;
  var SKIP = "#m-dict-btn,.m-dk,.m-dial,.m-pagebar,#np-fb-btn,.m-tabbar,.m-me,.skip,header.top,.foot";
  function focusLike(el) {
    if (el.closest(SKIP) || el.hidden) return false;
    var cs = getComputedStyle(el);
    if ((cs.position !== "fixed" && cs.position !== "sticky") || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return false;
    var r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    if (r.width < 1 || r.height < 1) return false;
    var vw = Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)), vh = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
    if (vw * vh >= 0.7 * W * H) return true;
    /* thanh điều khiển cố định ở đáy (nút ‹ › ... ) */
    return cs.position === "fixed" && vw >= 0.6 * W && vh >= 40 && vh <= 160 && r.bottom >= H - 4 && !!el.querySelector("button,a,[role=button]");
  }
  function scan() {
    t = 0;
    var on = false, all = document.body.querySelectorAll("*");
    for (var i = 0; i < all.length && !on; i++) {
      var el = all[i];
      if (el.children.length === 0 && !/^(BUTTON|A)$/.test(el.tagName)) continue;
      if (focusLike(el)) on = true;
    }
    de.classList.toggle("m-focus", on);
  }
  function sched() { if (!t) t = setTimeout(scan, 120); }
  new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden", "open"] });
  addEventListener("resize", sched); addEventListener("popstate", sched);
  sched();
})();
