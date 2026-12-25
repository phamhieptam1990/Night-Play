/* Trang con kiểu mới: đoạn dính màn [data-ghim]. Mỗi .cm-canh nhận --o (hình), --oc (chữ), --t (tiến độ 0..1 trong bước).
   Chỉ đổi opacity/transform. Giảm chuyển động, không JS hoặc màn quá thấp: các cảnh xếp dọc như thường. */
(function () {
  "use strict";
  var giam = matchMedia("(prefers-reduced-motion: reduce)");
  var ds = [].map.call(document.querySelectorAll("[data-ghim]"), function (el) {
    return { el: el, san: el.querySelector(".cm-san"), canh: [].slice.call(el.querySelectorAll(".cm-canh")), vach: [].slice.call(el.querySelectorAll(".cm-vach i")), truot: el.classList.contains("cm-truot") };
  });
  var kep = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, hen = 0;

  function ve() {
    hen = 0;
    ds.forEach(function (g) {
      if (!g.el.classList.contains("dinh")) return;
      var r = g.el.getBoundingClientRect(), du = r.height - g.san.offsetHeight, n = g.canh.length;
      if (r.bottom < 0 || r.top > innerHeight) return;
      var p = kep(-r.top / du) * n;
      /* q: bước đang xem, đứng yên giữa bước và chuyển mềm quanh ranh giới (chữ cũ đi, chữ mới vào cùng lúc) */
      var k = Math.floor(p), le = p - k, q = Math.min(k, n - 1);
      var mem = function (t) { return t * t * (3 - 2 * t); };
      if (le > .8 && k < n - 1) q = k + mem((le - .8) / .4);
      else if (le < .2 && k > 0 && k < n) q = k - 1 + mem((le + .2) / .4);
      g.san.style.setProperty("--q", q.toFixed(3));
      g.canh.forEach(function (c, i) {
        var dau = i === 0, cuoi = i === n - 1;
        var o = Math.min(dau ? 1 : kep((p - i + .12) / .24), cuoi ? 1 : kep((i + 1.12 - p) / .24));
        var oc = Math.min(dau ? 1 : kep((p - i) / .12), cuoi ? 1 : kep((i + 1 - p) / .12));
        c.style.setProperty("--o", o.toFixed(3));
        c.style.setProperty("--oc", oc.toFixed(3));
        c.style.setProperty("--t", kep(p - i).toFixed(3));
        var x = Math.max(-1, Math.min(1, i - q));
        c.style.setProperty("--x", x.toFixed(3));
        c.style.setProperty("--ax", Math.abs(x).toFixed(3));
        c.classList.toggle("tat", g.truot ? Math.abs(x) >= 1 : o === 0);
      });
      g.vach.forEach(function (v, i) { v.style.transform = "scaleX(" + kep(p - i).toFixed(3) + ")"; });
      g.el.dispatchEvent(new CustomEvent("ghim", { detail: { p: p, q: q, n: n } }));
    });
  }
  function xin() { if (!hen) hen = requestAnimationFrame(ve); }
  function xep() {
    var dinh = !giam.matches && innerHeight >= 340;
    ds.forEach(function (g) {
      g.el.classList.toggle("dinh", dinh);
      g.el.style.setProperty("--n", g.canh.length);
      if (!dinh) g.canh.forEach(function (c) { c.removeAttribute("style"); c.classList.remove("tat"); });
    });
    xin();
  }
  xep();
  addEventListener("scroll", xin, { passive: true });
  addEventListener("resize", xep);
  if (giam.addEventListener) giam.addEventListener("change", xep);

  /* bấm số nguồn: mở khối nguồn đang thu gọn */
  addEventListener("click", function (e) {
    if (e.target.closest('a[href="#nguon"]')) { var d = document.querySelector("#nguon details"); if (d) d.open = true; }
  });
})();
