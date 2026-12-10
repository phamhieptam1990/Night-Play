/* Trình duyệt chặn tự phát tiếng (vd. sau nút Back của Safari): hiện lại MÀN BẬT LOA (#spkGate) của bài học / bài kiểm tra; cú chạm nút loa tự đọc lại câu hiện tại.
   learn/voice.js bắn sự kiện "voice:blocked" và giữ câu chờ; ở đây bỏ câu chờ vì nút loa của trang sẽ đọc lại (tránh đọc hai lần). Nạp sau voice.js. */
(function (root) {
  "use strict";
  root.addEventListener("voice:blocked", function () {
    var g = document.getElementById("spkGate"); if (!g || !g.hidden) return;
    try { if (localStorage.getItem("learn:auto") === "0") return; } catch (e) {}
    g.hidden = false; if (root.Voice && root.Voice.clearBlocked) root.Voice.clearBlocked();
  });
})(window);
