/* Bàn phím ảo che ô nhập: đo phần bị bàn phím che bằng visualViewport rồi đặt biến CSS trên <html> cho css/kbd-inset.css.
   --kb  = chiều cao bàn phím (px)    --vvh = chiều cao phần nhìn thấy (px)    class html.kb-open khi bàn phím đang mở.
   iOS và Chrome Android (mặc định) KHÔNG co khung trang khi bàn phím hiện, nên lớp neo đáy (ngăn Hội thoại, hộp nhập mã…) nằm sau bàn phím.
   Chỉ chạy khi đang gõ vào ô nhập trên máy cảm ứng; phóng to bằng hai ngón (scale ≠ 1) không bị tính là bàn phím. */
(function () {
  var vv = window.visualViewport;
  if (!vv || !matchMedia("(pointer:coarse)").matches) return;
  var r = document.documentElement,
    open = false,
    t = 0;
  var typing = function () {
    var a = document.activeElement;
    return !!a && !!a.matches && !a.closest(".m-dk") && a.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]),textarea,[contenteditable=true]");
  };
  var set = function (kb, h) {
    r.style.setProperty("--kb", kb + "px");
    r.style.setProperty("--vvh", h + "px");
  };
  var update = function () {
    var kb = typing() && Math.abs(vv.scale - 1) < 0.02 ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0,
      on = kb > 80;
    if (!on) kb = 0;
    if (on !== open) {
      open = on;
      r.classList.toggle("kb-open", on);
    }
    set(kb, Math.round(vv.height));
  };
  var later = function () {
    clearTimeout(t);
    t = setTimeout(update, 60);
  };
  vv.addEventListener("resize", update);
  vv.addEventListener("scroll", update);
  document.addEventListener("focusin", later);
  document.addEventListener("focusout", later); /* chuyển ô nhập: focusout rồi focusin, đợi một nhịp để không nháy */
  update();
})();
