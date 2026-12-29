/* Điện thoại ẩn thanh trên của Tin học (trang lớp) nên gắn nút ngôi nhà "Trang chủ" vào hàng đầu của nội dung (bản đồ, trang "sắp có"). CSS: css/th-home.css.
   Cổng chọn lớp /tinhoc/ có menu chung (th-gatepg) nên không cần. */
(function () {
  var d = document, host = d.getElementById("thApp");
  if (!host || d.body.classList.contains("th-gatepg")) return;
  function add() {
    if (host.querySelector(".th-home")) return;
    var at = host.querySelector(".th-lhead") || host.querySelector(".th-t2");
    if (!at || at.closest(".th-bsys, .th-schead")) return;
    var a = d.createElement("a");
    a.className = "th-home";
    a.href = "/";
    a.setAttribute("aria-label", "Trang chủ");
    a.append(window.TH.icon("home", 22));
    if (at.classList.contains("th-lhead")) at.prepend(a);
    else { at.classList.add("th-homed"); at.prepend(a); }
  }
  new MutationObserver(add).observe(host, { childList: true, subtree: true });
  add();
})();
