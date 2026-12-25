/* Làm ao, đoạn năm bước: đánh dấu bước đang xem (.xem) để đổi hình, đổi chữ theo thời gian chứ không theo độ cuộn,
   và đo chỗ: --dn (cao thanh năm số), --hinh (cao mảng hình ở máy dọc). Chật quá thì bỏ dính màn, xếp dọc. */
(function () {
  "use strict";
  var sec = document.querySelector(".la-ghim");
  if (!sec) return;
  var san = sec.querySelector(".cm-san"), canh = [].slice.call(sec.querySelectorAll(".cm-canh")), dn = sec.querySelector(".dn");

  /* chữ luôn một bên; chỉ màu mảng đổi: bước 1, 3, 5 màu nhấn của bộ, bước 2, 4 ngà */
  function xem(k) {
    canh.forEach(function (c, i) { c.classList.toggle("xem", i === k); });
    san.classList.toggle("tang-bo", k % 2 === 0);
    san.classList.toggle("tang-nga", k % 2 === 1);
  }
  xem(0);
  sec.addEventListener("ghim", function (e) { xem(Math.max(0, Math.min(canh.length - 1, Math.floor(e.detail.p)))); });

  function caoChu() {
    return Math.max.apply(null, canh.map(function (c) {
      var con = c.querySelector(".cm-chu").children, dau = con[0], cuoi = con[con.length - 1];
      return cuoi.offsetTop + cuoi.offsetHeight - dau.offsetTop;
    }));
  }
  function so(ten) {
    var t = document.createElement("i");
    t.style.cssText = "position:absolute;visibility:hidden;height:var(" + ten + ")";
    san.appendChild(t);
    var h = t.offsetHeight;
    t.remove();
    return h;
  }
  function vua() {
    if (!sec.classList.contains("dinh")) return;
    var cao = san.offsetHeight, rong = san.offsetWidth, day = so("--day"), dau = so("--dau-cao"), du;
    san.style.setProperty("--dn", dn.offsetHeight + "px");
    /* tựa mọi bước bắt đầu cùng một chỗ: canh giữa theo khối chữ dài nhất */
    san.style.setProperty("--lui", Math.max(0, (cao - dau - day - dn.offsetHeight - 28 - caoChu()) / 2) + "px");
    if (matchMedia("(orientation: portrait)").matches) {
      /* hình nhận hết phần còn lại (ảnh đứng ở đáy mảng, không xén bờ ao) */
      du = cao - dau - day - dn.offsetHeight - caoChu() - 28;
      san.style.setProperty("--hinh", Math.min(rong * 1.4, du) + "px");
      if (du < 130) sec.classList.remove("dinh");
    } else if (caoChu() > cao - dau - day - dn.offsetHeight - 20) sec.classList.remove("dinh");
  }
  addEventListener("resize", vua);
  vua();
  if (document.fonts) document.fonts.ready.then(vua);
})();
