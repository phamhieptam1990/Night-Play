/* Trang SEO nội dung: nút đổi giao diện sáng/tối (cùng khoá "theme" với landing). */
(function () {
  var b = document.getElementById("themeBtn");
  if (!b) return;
  b.addEventListener("click", function () {
    var d = document.documentElement, n = d.dataset.theme === "dark" ? "light" : "dark";
    d.dataset.theme = n;
    try { localStorage.setItem("theme", n); } catch (e) {}
  });
})();
