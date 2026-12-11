/* Thanh đầu trang tự ẩn: cuộn xuống thì trượt lên ẩn đi (nhiều chỗ cho nội dung), cuộn lên thì hiện lại. Luôn hiện khi ở đầu trang,
   khi menu ☰ đang mở hoặc tiêu điểm bàn phím nằm trong thanh. Đặt biến --ng-hdr (56px/0px) cho các thanh dính bên dưới. */
(function () {
  var d = document,
    h = d.querySelector("header.top");
  if (!h || matchMedia("(max-width: 600px)").matches) return; /* mobile: thanh đáy bằng css/m-bar-bottom.css */
  if (!d.getElementById("header-hide-css")) {
    var l = d.createElement("link");
    l.id = "header-hide-css";
    l.rel = "stylesheet";
    l.href = "/ngoaingu/css/header-hide.css";
    d.head.appendChild(l);
  }
  var root = d.documentElement,
    last = window.scrollY,
    ticking = false,
    hidden = false;
  var lock = function () {
    return !!h.querySelector(".ng-links.open") || h.contains(d.activeElement);
  };
  var set = function (hide) {
    if (hide === hidden) return;
    hidden = hide;
    root.classList.toggle("hdr-hide", hide);
    root.style.setProperty("--ng-hdr", hide ? "0px" : "56px");
  };
  var tick = function () {
    ticking = false;
    var y = window.scrollY,
      dy = y - last;
    if (y < 80 || lock()) set(false);
    else if (dy > 8) set(true);
    else if (dy < -8) set(false);
    if (Math.abs(dy) > 8 || y < 80) last = y;
  };
  addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(tick);
      }
    },
    { passive: true },
  );
  h.addEventListener("focusin", function () {
    set(false);
  });
})();
