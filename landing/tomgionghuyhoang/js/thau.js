/* Video thau xoay: chỉ chạy khi nằm trong màn hình; có nút dừng/chạy; giảm chuyển động thì để ảnh tĩnh. */
(function () {
  "use strict";
  var v = document.querySelector("video.thau-hinh"), nut = document.querySelector(".thau-nut");
  if (!v || !nut || matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
  var trong = false, dung = false;
  function chay() {
    if (trong && !dung) { var p = v.play(); if (p) p.catch(function () {}); }
    else v.pause();
  }
  nut.hidden = false;
  nut.addEventListener("click", function () {
    dung = !dung;
    nut.setAttribute("aria-pressed", String(dung));
    nut.querySelector("span").textContent = dung ? "Chạy hình thau" : "Dừng hình thau";
    chay();
  });
  /* tải trước khi còn cách khoảng một màn, tới nơi là phát được ngay */
  var gan = new IntersectionObserver(function (e) {
    if (!e[e.length - 1].isIntersecting) return;
    gan.disconnect();
    v.preload = "auto"; v.load();
    chay();
  }, { rootMargin: "100% 0px" });
  gan.observe(v);
  new IntersectionObserver(function (e) { trong = e[e.length - 1].isIntersecting; chay(); }, { threshold: .1 }).observe(v);
})();
