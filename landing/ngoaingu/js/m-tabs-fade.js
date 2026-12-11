/* Thanh tab cuộn ngang của khung m-app (.m-tabs): đặt can-l / can-r để CSS làm mờ mép báo còn cuộn được. Dùng ở trang Nguồn dữ liệu. */
(function () {
  function wire(tabs) {
    if (tabs.mFade) return;
    tabs.mFade = 1;
    var upd = function () {
      var max = tabs.scrollWidth - tabs.clientWidth;
      tabs.classList.toggle("can-l", tabs.scrollLeft > 4);
      tabs.classList.toggle("can-r", max > 4 && tabs.scrollLeft < max - 4);
    };
    tabs.addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    requestAnimationFrame(upd);
  }
  function go() { [].forEach.call(document.querySelectorAll(".m-tabs"), wire); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(go, 0); }); else setTimeout(go, 0);
})();
