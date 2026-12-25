/* Tính nhanh: hình kết quả đổi theo số, dựng từ vật trong bộ kit. */
(function () {
  "use strict";
  var KIT = "/tomgionghuyhoang/img/kit/";
  var so = window.TomViec.so;
  var img = function (ten, lop, kieu) { return '<img src="' + KIT + ten + '.webp" alt=""' + (lop ? ' class="' + lop + '"' : "") + (kieu ? ' style="' + kieu + '"' : "") + ">"; };
  /* số giả ngẫu nhiên cố định theo thứ tự, để đàn tôm không nhảy chỗ khi đổi số */
  var ran = function (i, k) { var x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

  /* mỗi hàm vẽ vào khung el: (el, kết quả, giá trị đang chọn) */
  var MAT_DAY = 76.7, MAT_DINH = 21.3, BAN = function (f) { return (.68 + .12 * (.08 + 1.04 * f) / 1.3) / (.68 + .12 * 1.12 / 1.3); };
  var DAN = { uong: 40, nuoi: 26, ruong: 15 };
  /* ba lớp xa gần: [cỡ, độ rõ]; đặt con to trước, mỗi con chọn chỗ thoáng nhất trong 40 chỗ thử nên không chồng cục */
  var LOP = [[1.6, 1], [1, .9], [.64, .55]];
  function rai(n) {
    var ds = [];
    for (var i = 0; i < n; i++) {
      var l = i < Math.max(3, Math.round(n * .12)) ? 0 : i < n * .55 ? 1 : 2, co = LOP[l][0], tot = null;
      for (var k = 0; k < 40; k++) {
        var x = 8 + 4 * co + ran(i, k * 2 + 1) * (84 - 8 * co), y = 6 + 4 * co + ran(i, k * 2 + 2) * (88 - 8 * co);
        /* đàn nằm trong hình bầu dục; thân tôm dài ngang nên khoảng cách dọc tính nặng hơn */
        var ra = Math.pow((x - 50) / 46, 2) + Math.pow((y - 50) / 50, 2);
        var d = ds.reduce(function (m, c) { return Math.min(m, Math.hypot(x - c.x, (y - c.y) * 2.2) / (co + c.co)); }, 99) - (ra > 1 ? 20 : 0);
        if (!tot || d > tot.d) tot = { x: x, y: y, d: d };
      }
      ds.push({ x: tot.x, y: tot.y, co: co, ro: LOP[l][1], z: 3 - l });
    }
    return ds;
  }

  window.TomHinh = {
    "so-con": function (el, kq, v) {
      /* một đàn bơi cùng hướng: ao ương dày nhất, ruộng lúa thưa nhất */
      var n = Math.max(10, Math.min(46, Math.round(DAN[v.kieu] + (Math.log(kq.r.nhieu) / Math.LN10 - 4.5) * 4)));
      var h = rai(n).map(function (c, i) {
        return img("pl-nho-1-s", "", "left:" + c.x.toFixed(1) + "%;top:" + c.y.toFixed(1) + "%;z-index:" + c.z + ";opacity:" + c.ro + ";--c:" + c.co + ";--q:" + (ran(i, 3) * 8 - 4).toFixed(1) + "deg");
      }).join("");
      el.innerHTML = '<div class="v-dan">' + h + "</div>";
    },
    voi: function (el, kq) {
      var k = Math.max(.34, Math.min(1, Math.sqrt(kq.r.nhieu / 600))).toFixed(3);
      if (!el.querySelector(".v-voi")) el.innerHTML = '<div class="v-voi">' + img("voi-bao-s", "tui") + img("voi-cuc", "v-dong") + "</div>";
      el.firstChild.style.setProperty("--k", k);
    },
    "thuan-man": function (el, kq, v) {
      if (!el.querySelector(".v-man")) {
        var thau = function () { return '<figure class="thau-o"><div class="thau">' + img("thau-nuoc", "thau-nuoc") + img("thau-mat", "thau-mat") + img("thau-vo") + "</div><figcaption></figcaption></figure>"; };
        el.innerHTML = '<div class="v-man">' + thau() + '<p class="buoc"></p>' + thau() + "</div>";
      }
      var o = el.querySelectorAll(".thau-o");
      [["Bao", v.bao], ["Ao", v.ao]].forEach(function (c, i) {
        var m = Math.max(0, Math.min(1, Number(c[1]) / 20)), muc = .42 + .5 * m, s = o[i].style;
        s.setProperty("--m", m.toFixed(3));
        s.setProperty("--y", (MAT_DAY - (MAT_DAY - MAT_DINH) * muc).toFixed(1) + "%");
        s.setProperty("--k", BAN(muc).toFixed(3));
        o[i].querySelector("figcaption").textContent = c[0] + " " + so(Number(c[1])) + "‰";
      });
      var gio = kq.r.can ? Math.ceil(kq.r.it) : 0, buoc = "";
      for (var i = 0; i < Math.min(12, gio); i++) buoc += "<i></i>";
      el.querySelector(".buoc").innerHTML = buoc + (gio ? "<small>mỗi chấm 1 giờ</small>" : "");
    }
  };
})();
