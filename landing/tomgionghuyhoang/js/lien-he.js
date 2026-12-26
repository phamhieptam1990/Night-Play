/* Trang Liên hệ: soạn tin hỏi giống, chép vào bộ nhớ tạm, liên kết tự mở Zalo. */
(function () {
  "use strict";
  var f = document.getElementById("hoi-giong");
  if (!f) return;
  var gui = document.getElementById("hg-gui");
  f.addEventListener("submit", function (e) { e.preventDefault(); });
  gui.addEventListener("click", function () {
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var tin = "Chào trại, tôi muốn hỏi giống tôm càng xanh toàn đực.";
    if (v("hg-con")) tin += " Cần khoảng " + v("hg-con") + " con.";
    if (v("hg-ngay")) tin += " Định lấy: " + v("hg-ngay") + ".";
    if (v("hg-noi")) tin += " Ao ở: " + v("hg-noi") + ".";
    window.TomChep(tin, f.querySelector(".da-chep"));
  });
})();
