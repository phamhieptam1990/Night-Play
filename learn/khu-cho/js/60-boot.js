/* Khởi động Khu chợ: dựng cảnh + HUD; xoá khoá from=market (bé đã về chợ); làm mới khi quay lại tab (đã học/nhận xu ở nơi khác). */
(function () {
  "use strict";
  try { sessionStorage.removeItem("learn:from"); } catch (e) {}
  KC.hud(); KC.shopHud(); setTimeout(() => KC.genFill(), 1500);   /* nạp sẵn kho câu hỏi */
  LearnGradeBar.mount({ subject: "tanh", get: KC.curGrade, icon: g => "../quan-kem/art/g" + g + "/chu-quan.svg", onChange: () => { KC.build(); KC.hudSync(); } });
  KC.build();   /* dựng cảnh SAU HUD + thanh lớp để chừa đúng vùng an toàn */
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { KC.build(); KC.hudSync(); LearnGradeBar.sync(KC.curGrade()); } });
  addEventListener("pageshow", e => { if (e.persisted) KC.build(); });
})();
