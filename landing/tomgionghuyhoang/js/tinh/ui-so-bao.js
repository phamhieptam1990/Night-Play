/* Công cụ "Chở mấy bao" dùng chung cho trang chủ và trang Vận chuyển: dựng vào [data-tinh="so-bao"].
   Công thức ở tinh/so-bao.js, lời và khoảng chỉnh ở tinh-nhanh/viec.js, đống bao ở bao-dong.js, tay chỉnh ở tay-chinh.js. */
(function () {
  "use strict";
  var VIEC = window.TomViec.VIEC["so-bao"], so = window.TomViec.so;
  document.querySelectorAll('[data-tinh="so-bao"]').forEach(function (goc, k) {
    var gon = goc.hasAttribute("data-gon"), v = {};
    VIEC.luong.forEach(function (l) { v[l.id] = String(l.val); });
    goc.classList.remove("cl-kinh");
    goc.innerHTML = '<div class="sb"><div class="sb-san"><p class="kq" role="status" aria-live="polite"></p><p class="sb-them"></p><div class="sb-hinh" aria-hidden="true"><div></div></div></div>' +
      '<div class="sb-phai"><p class="kem"></p><form class="sb-tay" novalidate>' + VIEC.luong.map(function (l) { return window.TomTay.hang(l, v[l.id], "sb" + k); }).join("") + "</form>" +
      '<div class="sb-duoi"><a class="nut nut-chinh gui" target="_blank" rel="noopener" href="https://zalo.me/0376337151">Gửi trại qua Zalo</a>' +
      (gon ? '<a class="sb-them-link" href="/tomgionghuyhoang/van-chuyen/">Cách đóng bao và giữ mát</a>' : "") + '</div><p class="da-chep" role="status"></p></div></div>';
    var q = function (s) { return goc.querySelector(s); };
    var kq = q(".kq"), them = q(".sb-them"), hinh = q(".sb-hinh > div"), kem = q(".kem"), form = q("form"), gui = q(".gui"), tin = "";
    function tinh() {
      var r = VIEC.tinh(v);
      goc.classList.toggle("co-loi", !!r.loi);
      gui.hidden = !!r.loi;
      q(".da-chep").textContent = "";
      window.TomTay.ghi(form, r.ghi);
      window.TomBao.ve(hinh, r.loi ? null : r.r, v.gio);
      if (r.loi) { kq.textContent = r.loi; them.textContent = ""; kem.textContent = ""; return; }
      kq.innerHTML = "<b></b> bao";
      var b = kq.querySelector("b"), chu = window.TomViec.khoang(r.so);
      b.textContent = chu;
      kq.style.setProperty("--dai", Math.max(3, chu.length));
      var du = r.r.nhieuNhat - r.r.itNhat;
      them.textContent = du > 0 ? "Chắc chắn " + so(r.r.itNhat) + " bao, có thể thêm " + so(du) + " bao" : "";
      kem.textContent = "Bao 45×80 cm, 8 lít: 2.000–3.000 con (theo FAO)." + (r.r.quaXa ? " Đi trên 16 giờ là quá mức tài liệu ghi, gọi trại hỏi trước." : "");
      tin = "Chào trại, " + r.tin.charAt(0).toLowerCase() + r.tin.slice(1);
    }
    window.TomTay.gan(form, { luong: function () { return VIEC.luong; }, giaTri: function () { return v; }, doi: tinh });
    gui.addEventListener("click", function () { window.TomChep(tin, q(".da-chep")); });
    tinh();
  });
})();
