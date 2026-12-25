/* Đống bao giống nổi trên mặt nước (dùng chung): bao chắc chắn cần thì rõ, bao có thể thêm thì trong hơn, đá lạnh nhiều dần theo giờ đi. */
(function () {
  "use strict";
  var KIT = "/tomgionghuyhoang/img/kit/", TOI_DA = 14;
  /* chỗ đặt theo thứ tự xếp: [ngang %, cao %, cỡ theo độ sâu]; hàng trước trước, hàng sau nhỏ và cao hơn */
  var CHO = [[50, 2, 1], [29, 3, .98], [71, 3, .98], [39, 24, .8], [61, 24, .8], [9, 6, .9], [91, 6, .9], [19, 27, .76], [81, 27, .76], [50, 40, .66], [31, 42, .62], [69, 42, .62], [7, 40, .58], [93, 40, .58]];

  function dung(el) {
    el.classList.add("dong");
    el.innerHTML = '<div class="dong-nuoc"></div><div class="dong-cum">' + CHO.map(function (c) {
      return '<img class="dong-bao" src="' + KIT + 'bao-s.webp" alt="" style="--x:' + c[0] + ";--y:" + c[1] + ";--s:" + c[2] + ";z-index:" + (60 - c[1]) + '">';
    }).join("") + '<img class="dong-da" src="' + KIT + 'da-lanh-s.webp" alt=""></div><b class="dong-them"></b>';
  }
  function ve(el, r, gio) {
    if (!el.querySelector(".dong-cum")) dung(el);
    var bao = el.querySelectorAll(".dong-bao"), n = r ? Math.min(r.nhieuNhat, TOI_DA) : 0;
    var chac = r ? Math.max(1, Math.round(n * r.itNhat / r.nhieuNhat)) : 0, tong = 0;
    [].forEach.call(bao, function (b, i) {
      b.classList.toggle("co", i < n);
      b.classList.toggle("them", i >= chac && i < n);
      if (i < n) tong += CHO[i][0];
    });
    /* ít bao thì dời cả cụm vào giữa */
    el.querySelector(".dong-cum").style.transform = "translateX(" + (n ? 50 - tong / n : 0) + "%)";
    var da = el.querySelector(".dong-da");
    da.style.transform = "translateX(-50%) scale(" + (.45 + Math.min(16, Math.max(1, Number(gio) || 1)) / 16 * .75).toFixed(2) + ")";
    da.style.opacity = r ? 1 : 0;
    el.classList.toggle("co-them", !!(r && r.nhieuNhat > TOI_DA));
    el.querySelector(".dong-them").innerHTML = r && r.nhieuNhat > TOI_DA ? "+" + (r.nhieuNhat - TOI_DA).toLocaleString("vi-VN") + " <small>bao nữa</small>" : "";
  }
  window.TomBao = { ve: ve };
})();
