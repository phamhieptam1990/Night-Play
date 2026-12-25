/* Dùng chung mọi trang: tấm trượt Kỹ thuật, thanh đáy chật thì chỉ còn icon, thanh đầu trang và bảng Kỹ thuật, chép để gửi Zalo, giống đang có (giá do trại nhập). */
(function () {
  "use strict";
  var day = document.querySelector(".day"), tam = document.getElementById("tam");

  function vua() {
    if (!day.offsetWidth) return;
    day.classList.remove("chi-icon");
    var chat = [].some.call(day.querySelectorAll("a span"), function (s) { return s.scrollWidth > s.parentNode.clientWidth - 6; });
    if (chat || day.scrollWidth > day.clientWidth + 1) day.classList.add("chi-icon");
  }
  vua();
  addEventListener("resize", vua);
  if (document.fonts) document.fonts.ready.then(vua);

  /* tấm trượt Kỹ thuật: bấm nền, vuốt xuống, Esc (có sẵn của dialog) đều đóng */
  if (tam && tam.showModal) {
    day.querySelector("[data-mo-tam]").addEventListener("click", function (e) { e.preventDefault(); tam.showModal(); });
    tam.addEventListener("click", function (e) { if (e.target === tam || e.target.closest("[data-dong]")) tam.close(); });
    addEventListener("resize", function () { if (tam.open && !day.offsetWidth) tam.close(); });
    var y0 = null, keo = 0;
    tam.addEventListener("touchstart", function (e) { y0 = tam.scrollTop <= 0 ? e.touches[0].clientY : null; keo = 0; }, { passive: true });
    tam.addEventListener("touchmove", function (e) {
      if (y0 === null) return;
      keo = Math.max(0, e.touches[0].clientY - y0);
      tam.style.transform = keo ? "translateY(" + keo + "px)" : "";
    }, { passive: true });
    tam.addEventListener("touchend", function () { tam.style.transform = ""; if (keo > 70) tam.close(); y0 = null; });
  }

  /* thanh đầu trang: trong suốt ở đầu trang, cuộn xuống thì có nền và thấp lại */
  var dau = document.querySelector(".dau"), kt = dau.querySelector(".kt");
  function cuon() { dau.classList.toggle("cuon", scrollY > 24); }
  cuon();
  addEventListener("scroll", cuon, { passive: true });
  /* bảng Kỹ thuật: <details> lo chuột, bàn phím, chạm; thêm Esc, bấm ra ngoài, rời bằng phím Tab */
  addEventListener("keydown", function (e) { if (e.key === "Escape" && kt.open) { kt.open = false; kt.querySelector("summary").focus(); } });
  addEventListener("click", function (e) { if (kt.open && !kt.contains(e.target)) kt.open = false; });
  kt.addEventListener("focusout", function (e) { if (e.relatedTarget && !kt.contains(e.relatedTarget)) kt.open = false; });

  /* Zalo không nhận nội dung soạn sẵn qua link: chép trước, liên kết tự mở Zalo */
  function chepCu(s) {
    var t = document.createElement("textarea");
    t.value = s; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    t.remove(); return ok;
  }
  window.TomChep = function (s, bao) {
    var xong = function (ok) { bao.textContent = ok ? "Đã chép, dán vào khung chat Zalo." : "Chưa chép được. Bà con đọc số cho trại nghe: 0376 337 151."; };
    if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { xong(true); }, function () { xong(chepCu(s)); });
    else xong(chepCu(s));
  };

  /* Giống đang có và giá do trại nhập ở du-lieu/giong.json; trống thì giữ câu "Gọi để hỏi" có sẵn trong trang */
  var o = document.querySelector("[data-giong]");
  if (o) fetch("/tomgionghuyhoang/du-lieu/giong.json").then(function (r) { return r.json(); }).then(function (d) {
    if (!d.giong || !d.giong.length) return;
    var ul = document.createElement("ul");
    d.giong.forEach(function (g) { var li = document.createElement("li"); li.textContent = [g.ten, g.co, g.gia].filter(Boolean).join(" · "); ul.appendChild(li); });
    o.replaceChildren(ul);
  }).catch(function () {});
})();
/* Máy tính: quầng sáng trên bảng kính lớn nghiêng nhẹ theo chuột (css/chat-lieu.css) */
(function () {
  "use strict";
  if (!matchMedia("(hover: hover) and (min-width: 68em)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var cho = false;
  addEventListener("pointermove", function (e) {
    var k = e.target.closest && e.target.closest(".cl-kinh, .bang-kt");
    if (!k || cho) return;
    cho = true;
    requestAnimationFrame(function () {
      var r = k.getBoundingClientRect();
      k.style.setProperty("--cl-x", Math.round((e.clientX - r.left) / r.width * 100) + "%");
      k.style.setProperty("--cl-y", Math.round((e.clientY - r.top) / r.height * 40) + "%");
      cho = false;
    });
  }, { passive: true });
})();
