/* Thanh menu máy tính: đốm ánh nước trượt theo mục đang rê (chuột hoặc bàn phím), bảng Kỹ thuật tự mở khi rê và đóng trễ 120ms khi rời.
   Bấm, bàn phím, Esc vẫn theo <details> và js/chung.js. */
(function () {
  "use strict";
  var dau = document.querySelector(".dau");
  if (!dau) return;
  var chuot = matchMedia("(hover: hover) and (pointer: fine)");

  function dom(khung, chon, choX) {
    var d = document.createElement("span"), dang = false;
    d.className = "anh-dom";
    d.setAttribute("aria-hidden", "true");
    khung.appendChild(d);
    function toi(m) {
      var k = khung.getBoundingClientRect(), r = m.getBoundingClientRect();
      /* lần đầu hiện thì đứng ngay tại mục, chỉ trượt khi đang sáng */
      d.classList.toggle("dat", !dang);
      d.style.setProperty("--dx", Math.round(choX ? r.left - k.left + r.width / 2 : k.width / 2) + "px");
      d.style.setProperty("--dy", Math.round(r.top - k.top + r.height / 2 + khung.scrollTop) + "px");
      void d.offsetWidth;
      d.classList.add("hien");
      dang = true;
    }
    function tat() { d.classList.remove("hien"); dang = false; }
    function xem(e) {
      var m = e.target.closest(chon);
      if (m && khung.contains(m) && (e.type === "focusin" ? m.matches(":focus-visible") : chuot.matches)) toi(m);
    }
    khung.addEventListener("pointerover", xem);
    khung.addEventListener("focusin", xem);
    khung.addEventListener("pointerleave", tat);
    khung.addEventListener("focusout", function (e) { if (!khung.contains(e.relatedTarget)) tat(); });
  }
  var nav = dau.querySelector("nav"), bang = dau.querySelector(".bang-kt"), kt = dau.querySelector(".kt");
  /* mục trên thanh; dòng trong bảng có đốm riêng */
  dom(nav, "nav > ul > li > a, .kt > summary", true);
  if (bang) dom(bang, "li a", false);
  if (!kt) return;

  var hen = 0, doRe = false, li = kt.parentNode;
  li.addEventListener("pointerenter", function (e) {
    if (e.pointerType !== "mouse" || !chuot.matches) return;
    clearTimeout(hen);
    if (!kt.open) { kt.open = true; doRe = true; }
  });
  li.addEventListener("pointerleave", function (e) {
    if (e.pointerType !== "mouse" || !doRe) return;
    hen = setTimeout(function () { kt.open = false; doRe = false; }, 120);
  });
  /* đang mở do rê mà bấm vào chữ: giữ mở (ghim), không đóng ngược */
  kt.querySelector("summary").addEventListener("click", function (e) {
    clearTimeout(hen);
    if (doRe && kt.open) { e.preventDefault(); doRe = false; }
  });
  kt.addEventListener("toggle", function () { if (!kt.open) doRe = false; });
})();
