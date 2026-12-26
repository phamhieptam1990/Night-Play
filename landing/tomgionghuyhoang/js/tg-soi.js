/* Tôm giống: thau xoáy chỉ chạy khi bước "Lội ngược dòng" đang hiện; máy bật giảm chuyển động thì giữ ảnh chờ. */
(function () {
  "use strict";
  var v = document.querySelector(".tg-loi video");
  if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var canh = v.closest(".cm-canh"), thay = false;
  function dat() {
    var chay = thay && !document.hidden && !canh.classList.contains("tat");
    if (chay && v.paused) { var h = v.play(); if (h) h.catch(function () {}); }
    else if (!chay && !v.paused) v.pause();
  }
  /* tải trước khi còn cách khoảng một màn, tới nơi là phát được ngay */
  var gan = new IntersectionObserver(function (ds) {
    if (!ds[ds.length - 1].isIntersecting) return;
    gan.disconnect();
    v.preload = "auto"; v.load();
    dat();
  }, { rootMargin: "100% 0px" });
  gan.observe(v);
  new IntersectionObserver(function (ds) { thay = ds[ds.length - 1].isIntersecting; dat(); }).observe(v);
  addEventListener("scroll", dat, { passive: true });
  document.addEventListener("visibilitychange", dat);
})();
