/* Trang nội dung (bài viết, sản phẩm, góp ý): hiện dần khi cuộn (tắt khi giảm chuyển động), mục lục bài viết đánh dấu mục đang đọc. Không thư viện. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, all = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  root.classList.add("rv-ok");
  var rv = all(".rv");
  if (root.classList.contains("js-reveal") && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    rv.forEach(function (el) { io.observe(el); });
  } else root.classList.remove("js-reveal");

  /* hub Tìm hiểu: lọc thẻ theo tiêu đề (không dấu), ẩn nhóm rỗng */
  var q = d.getElementById("hubQ");
  if (q) {
    var fold = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); };
    var cards = all("#hubList .world"), grps = all("#hubList .grp"), none = d.querySelector(".hub-none");
    q.addEventListener("input", function () {
      var v = fold(q.value.trim()), n = 0;
      cards.forEach(function (c) { var ok = !v || fold(c.textContent).indexOf(v) >= 0; c.hidden = !ok; if (ok) n++; });
      grps.forEach(function (g) { g.hidden = !g.querySelector(".world:not([hidden])"); });
      if (none) none.hidden = n > 0;
    });
  }
  var links = all(".toc a[href^='#']");
  if (!links.length || !("IntersectionObserver" in window)) return;
  var map = {}, cur = null;
  links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
  var so = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      var a = map[x.target.id]; if (!a || a === cur) return;
      if (cur) cur.removeAttribute("aria-current");
      a.setAttribute("aria-current", "true"); cur = a;
    });
  }, { rootMargin: "-10% 0px -75% 0px" });
  Object.keys(map).forEach(function (id) { var h = d.getElementById(id); if (h) so.observe(h); });
})();
