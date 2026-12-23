/* Trang chủ v2 (vi + en): video hero (câm, lặp; giảm chuyển động / tiết kiệm dữ liệu / mạng 2g-3g => KHÔNG tải video, chỉ poster),
   hiện dần khi cuộn, đếm số 1 lần, thông tin chủ site, nút "Chơi tiếp". Không nạp Three.js. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (id) { return d.getElementById(id); };
  var en = root.lang === "en", reduce = false, weak = false;
  try {
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var c = navigator.connection;
    weak = !!(c && (c.saveData || /(^|-)[23]g$/.test(c.effectiveType || "")));
  } catch (e) {}
  root.classList.add("rv-ok");   // JS chạy được: huỷ lưới an toàn của hiện-dần (xem home-base.css)

  /* video hero: HTML để preload=none (không tải gì); chỉ khi đủ điều kiện mới nạp sau lúc rảnh, để poster (LCP) về trước */
  var v = $("heroVid");
  if (v && (reduce || weak || matchMedia("(max-width:1199px)").matches)) v.remove();   // điện thoại + iPad: màn đầu là thẻ Vũ Trụ (ảnh), không video
  else if (v) {
    var start = function () {
      v.preload = "auto"; v.muted = true; v.load();
      v.addEventListener("playing", function () { v.classList.add("on"); }, { once: true });
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (e) { if (e[0].isIntersecting && !d.hidden) v.play().catch(function () {}); else v.pause(); }).observe(v);
      }
      d.addEventListener("visibilitychange", function () { if (d.hidden) v.pause(); else v.play().catch(function () {}); });
    };
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 600);
  }

  /* hiện dần + trượt nhẹ (chỉ transform/opacity); số liệu đếm lên đúng 1 lần */
  function count(el) {
    var to = +el.getAttribute("data-count"), t0 = 0, dur = 1100;
    (function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  var on = root.classList.contains("js-reveal") && "IntersectionObserver" in window;
  if (on) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add("in"); io.unobserve(x.target);
        [].forEach.call(x.target.querySelectorAll("[data-count]"), count);
        if (x.target.hasAttribute("data-count")) count(x.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    [].forEach.call(d.querySelectorAll(".rv"), function (el) { io.observe(el); });
  } else root.classList.remove("js-reveal");

  /* người đã từng chơi: Chơi ngay -> Chơi tiếp (chỉ ĐỌC khoá localStorage có sẵn, không ghi, không gửi đi) */
  try {
    var played = 0, i, k;
    for (i = 0; i < localStorage.length; i++) {
      k = localStorage.key(i) || "";
      if (/^np-resume:/.test(k) || /^np-hi-/.test(k) || k === "np-rails-played" || /^[a-z]{2}-save$/.test(k)) played = 1;
    }
    if (played) [].forEach.call(d.querySelectorAll("[data-play]"), function (a) { a.textContent = en ? "Continue playing" : "Chơi tiếp"; });
  } catch (e) {}

  /* thông tin chủ site từ shared/site.js; dòng nào còn "[CẦN ĐIỀN" thì ẩn */
  var S = window.SITE, L = window.LANDING_OP, ob = $("operator");
  if (S && L && ob) {
    ["operator", "address", "taxId", "license"].forEach(function (key) {
      var val = S[key]; if (!val || /\[CẦN/.test(val)) return;
      var p = d.createElement("p"); p.textContent = L[key] + ": " + val; ob.appendChild(p);
    });
    if (ob.firstChild) ob.hidden = false;
  }
  /* hàng "Góp ý" (mobile): mở hộp phản hồi chung của shared/feedback.js */
  var fr = d.querySelector("button.m-fbrow");
  if (fr) fr.addEventListener("click", function () { var b = $("np-fb-btn"); if (b) b.click(); });
  var y = $("yr"); if (y) y.textContent = new Date().getFullYear();
  if (window.Track) Track.view("home");
})();
