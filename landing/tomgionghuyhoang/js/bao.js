/* Trang Vận chuyển: bao tôm trôi xuống mặt ao ở bước 5, ba việc ở bờ ao, số trên hình tôm mẹ.
   Đoạn ghim do con-moi.js lo, ở đây nghe sự kiện "ghim" (q: bước đang xem); đường nối 1-5 do duong-nuoc.js. */
(function () {
  "use strict";
  var kep = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var giam = matchMedia("(prefers-reduced-motion: reduce)");
  var sec = document.querySelector(".vc-ghim");
  if (sec) {
    var san = sec.querySelector(".cm-san"), o = sec.querySelector(".vc-o"), dn = sec.querySelector(".dn");
    var vat = sec.querySelector(".vc-vat"), bao = sec.querySelector(".vc-lop"), ao = sec.querySelector(".vc-ao-ghim"), hinh = ao.firstElementChild;
    var chu = [].slice.call(sec.querySelectorAll(".cm-chu")), cuoi = 0;

    /* bao trôi tới đúng chỗ cái bao trong cảnh ao rồi cảnh ao hiện lên */
    var troi = function (q) {
      cuoi = q;
      var t = kep((q - 3) / .65);
      ao.style.opacity = kep((q - 3.45) / .5).toFixed(3);
      vat.style.opacity = (1 - kep((q - 3.75) / .25)).toFixed(3);
      if (!t) { bao.style.transform = ""; return; }
      /* mảng hình: rộng hơn cao thì dùng cảnh ao ngang, ngược lại cảnh dọc; bx, by, br: chỗ và cỡ cái bao trong cảnh */
      var w = o.clientWidth, h = o.clientHeight, ngang = w > h * .8, rong, cao, x, y, bx, by, br;
      ao.classList.toggle("ngang", ngang);
      if (ngang) { rong = Math.max(w * 1.11, h * 1.6); cao = rong / 1.6; bx = .726; by = .335; br = .185; }
      else { rong = Math.max(w, h * 720 / 1558); cao = rong * 1558 / 720; bx = .508; by = .199; br = .52; }
      x = Math.max(w - rong, Math.min(0, w * .5 - bx * rong));
      y = Math.max(h - cao, Math.min(0, h * .48 - by * cao));
      hinh.style.left = x + "px"; hinh.style.top = y + "px"; hinh.style.width = rong + "px"; hinh.style.height = cao + "px";
      var bw = bao.offsetWidth, tamX = vat.offsetLeft + bao.offsetLeft + .515 * bw, tamY = vat.offsetTop + bao.offsetTop + .486 * bao.offsetHeight;
      var co = br * rong / (.71 * bw), m = t * t * (3 - 2 * t);
      bao.style.transform = "translate(" + ((x + bx * rong - tamX) * m).toFixed(1) + "px," + ((y + by * cao - tamY) * m).toFixed(1) + "px) scale(" + (1 + (co - 1) * m).toFixed(3) + ")";
    };
    sec.addEventListener("ghim", function (e) {
      /* chữ luôn một bên; chỉ màu mảng đổi (lúc chữ đang tắt): bước 1, 3, 5 ngà, bước 2, 4 màu nhấn của bộ */
      var chan = Math.min(e.detail.n - 1, Math.floor(e.detail.p)) % 2 === 1;
      sec.classList.toggle("tang-bo", chan);
      sec.classList.toggle("tang-nga", !chan);
      troi(e.detail.q);
    });
    /* --dn: cao thanh năm số; --hinh (máy dọc): mảng hình lấy phần còn lại sau khối chữ dài nhất. Chật quá thì xếp dọc. */
    var lai = function () {
      var long = false;
      if (sec.classList.contains("dinh")) {
        san.style.setProperty("--dn", dn.offsetHeight + "px");
        var css = getComputedStyle(san), dau = vat.parentNode.offsetTop;
        var cao = Math.max.apply(null, chu.map(function (e) {
          var a = e.firstElementChild, b = e.lastElementChild;
          return b.offsetTop + b.offsetHeight - a.offsetTop;
        }));
        var t = document.createElement("i");
        t.style.cssText = "position:absolute;visibility:hidden;height:var(--day)";
        san.appendChild(t);
        var day = t.offsetHeight;
        t.remove();
        if (matchMedia("(orientation: portrait)").matches) {
          var du = san.offsetHeight - dau - day - dn.offsetHeight - cao - 24;
          san.style.setProperty("--hinh", Math.min(o.clientWidth * 1.3, du) + "px");
          long = du < 140;
        } else long = cao > san.offsetHeight - dau - day - dn.offsetHeight - 24;
        /* tựa mọi bước bắt đầu cùng một chỗ */
        san.style.setProperty("--lui", Math.max(0, (san.offsetHeight - dau - day - dn.offsetHeight - 28 - cao) / 2) + "px");
        if (long) sec.classList.remove("dinh");
        else troi(cuoi);
      }
      if (!sec.classList.contains("dinh")) { bao.style.transform = vat.style.opacity = ""; hinh.style.cssText = ""; }
    };
    addEventListener("resize", lai);
    if (document.fonts) document.fonts.ready.then(lai);
    lai();
  }

  /* ba việc ở bờ ao: đường nước sáng dần theo cuộn */
  var ds = document.querySelector(".tha-buoc");
  if (ds && !giam.matches) {
    var ve = function () {
      var r = ds.getBoundingClientRect();
      ds.style.setProperty("--f", kep((innerHeight * .75 - r.top) / r.height).toFixed(3));
    };
    addEventListener("scroll", ve, { passive: true });
    ve();
  }

  /* tôm mẹ: bấm số trên hình thì hiện câu tương ứng (không JS thì ba câu hiện đủ) */
  var lon = document.querySelector(".vc-lon"), so = [].slice.call(document.querySelectorAll(".vc-so"));
  if (lon && so.length) {
    var chon = function (b) {
      so.forEach(function (x) {
        x.setAttribute("aria-pressed", x === b);
        document.getElementById(x.getAttribute("aria-controls")).classList.toggle("dang", x === b);
      });
    };
    so.forEach(function (b) { b.addEventListener("click", function () { chon(b); }); });
    lon.classList.add("co-js");
    chon(so[0]);
  }
})();
