/* Chân trang trên điện thoại: gom các liên kết (Play Hub, Giọng đọc, Nguồn dữ liệu, Chính sách, Điều khoản, Liên hệ) vào MỘT nút menu. Từ 600px trở lên nút ẩn và liên kết hiện như cũ (CSS). */
(function () {
  var d = document,
    nav = d.querySelector(".foot .flinks"),
    fr = nav && nav.parentNode;
  if (!nav || !fr || d.querySelector(".foot-menu")) return;
  if (!d.getElementById("foot-menu-css")) {
    var l = d.createElement("link");
    l.id = "foot-menu-css";
    l.rel = "stylesheet";
    l.href = "/ngoaingu/css/foot-menu.css";
    d.head.appendChild(l);
  }
  var label = nav.getAttribute("aria-label") || "Menu",
    btn = d.createElement("button");
  btn.type = "button";
  btn.className = "foot-menu";
  btn.setAttribute("aria-label", label);
  btn.setAttribute("aria-expanded", "false");
  nav.id = nav.id || "footNav";
  btn.setAttribute("aria-controls", nav.id);
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
  fr.insertBefore(btn, nav);
  var set = function (o) {
    nav.classList.toggle("open", o);
    btn.setAttribute("aria-expanded", o ? "true" : "false");
  };
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    set(!nav.classList.contains("open"));
  });
  d.addEventListener("click", function (e) {
    if (nav.classList.contains("open") && !nav.contains(e.target)) set(false);
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      set(false);
      btn.focus();
    }
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) set(false);
  });
})();
