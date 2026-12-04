/* Chạy trước khi vẽ (không nháy màu): bật giao diện Night Pass (shared/nightpass-ui.css) + theme sáng/tối theo lựa chọn đã lưu hoặc theo máy. */
(function () {
  var t = null;
  try {
    t = localStorage.getItem("theme");
  } catch (e) {}
  var d = document.documentElement;
  d.dataset.app = "cozyplay";
  d.dataset.np = "";
  d.dataset.theme = t === "light" || t === "dark" ? t : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
})();
