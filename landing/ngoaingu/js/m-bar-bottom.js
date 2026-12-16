/* Thanh đáy (css/m-bar-bottom.css): đưa nút 🌐 .m-lang-btn của màn chủ đề (do js/m-lang.js tạo trong hàng .vt-bar) vào .m-fs-bar, ngay trước ⋯, để chỉ còn MỘT hàng ‹ · tiêu đề · 🌐 · ⋯.
   Nút được DỜI (không nhân bản) nên sheet ngôn ngữ vẫn chạy; nút mồ côi (nhóm gốc đã bị vẽ lại) bị xoá. Chỉ ≤600px. */
(function () {
  "use strict";
  var d = document, mq = matchMedia("(max-width: 600px)"), t = 0;
  function sync() {
    t = 0;
    if (!mq.matches) return;
    [].forEach.call(d.querySelectorAll(".m-fs"), function (fs) {
      var bar = fs.querySelector(":scope > .m-fs-bar");
      if (!bar) return;
      [].forEach.call(bar.querySelectorAll(".m-lang-btn"), function (b) { if (b.mGroup && !b.mGroup.isConnected) b.remove(); });
      var src = fs.querySelector(".m-fs-body .vt-bar .m-lang-btn");
      if (!src || bar.querySelector(".m-lang-btn")) return;
      var more = bar.querySelector(".vfs-more, .m-fs-more");
      bar.insertBefore(src, more);
    });
  }
  function sched() { sync(); } /* đồng bộ trong microtask của MutationObserver: chạy trước khi vẽ, nút không kịp hiện ở hàng trên */
  function boot() { sync(); new MutationObserver(sched).observe(d.body, { childList: true, subtree: true }); }
  if (d.body) boot(); else d.addEventListener("DOMContentLoaded", boot);
})();
