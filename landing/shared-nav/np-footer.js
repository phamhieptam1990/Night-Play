/* Chân trang chung: gập/mở cột trên điện thoại (<=600px), công tắc sáng/tối. HTML do scripts/build-footer.js sinh (liên kết có sẵn cho SEO, không cần JS). */
(function () {
  "use strict";
  var ft = document.getElementById("npFooter"); if (!ft) return;
  var R = document.documentElement, mq = matchMedia("(max-width: 600px)"), tgs = [].slice.call(ft.querySelectorAll(".np-ft-tg"));
  function layout() {
    ft.classList.add("np-ft-js");
    tgs.forEach(function (b) { b.closest(".np-ft-col").classList.toggle("np-shut", mq.matches); b.setAttribute("aria-expanded", mq.matches ? "false" : "true"); b.tabIndex = mq.matches ? 0 : -1; if (mq.matches) b.removeAttribute("aria-disabled"); else b.setAttribute("aria-disabled", "true"); });
  }
  tgs.forEach(function (b) { b.addEventListener("click", function () { if (!mq.matches) return; var open = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(open)); b.closest(".np-ft-col").classList.toggle("np-shut", !open); }); });
  layout(); mq.addEventListener ? mq.addEventListener("change", layout) : mq.addListener(layout);
  var lg = ft.querySelector(".np-ft-legal"); if (lg) { var lq = matchMedia("(max-width: 1199px)"), lay = function () { lg.open = !lq.matches; }; lay(); lq.addEventListener ? lq.addEventListener("change", lay) : lq.addListener(lay); }
  var th = ft.querySelector(".np-ft-th"); if (!th) return;   // công tắc 2 trạng thái đã bỏ (giao diện có 3 kiểu: chọn ở thanh đỉnh)
  function dark() { var d = R.dataset.theme; return d ? d !== "light" : matchMedia("(prefers-color-scheme: dark)").matches; }
  function paint() { th.setAttribute("aria-checked", String(dark())); }
  th.addEventListener("click", function () {
    var to = dark() ? "light" : "dark";
    if (window.npNav && window.npNav.setTheme) window.npNav.setTheme(to); else { try { localStorage.setItem("theme", to); } catch (e) {} R.dataset.theme = to; }
    paint();
  });
  new MutationObserver(paint).observe(R, { attributes: true, attributeFilter: ["data-theme"] }); paint();
})();

;(function () { if (/^\/(en\/)?(vu-tru|titanic|rubik)\//.test(location.pathname) && !window.__trArea) { window.__trArea = 1; var s = document.createElement("script"); s.src = "/shared/track-area.js"; document.head.appendChild(s); } })();   // đếm lượt trang hướng dẫn SEO (ẩn danh)
