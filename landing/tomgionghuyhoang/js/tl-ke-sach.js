// Kệ sách trang Tài liệu: xếp năm ấn phẩm (hình kết xuất, hai tư thế) lên kệ. Mỗi cuốn là liên kết tới bản gốc, bấm một lần là mở.
// Rê chuột, Tab, phím mũi tên hoặc vuốt thì cuốn đó được chọn (nhô ra, chữ đổi theo). Vùng bấm đứng yên, chỉ hình bên trong đổi.
(function () {
  "use strict";
  var ke = document.querySelector(".tl-ke");
  if (!ke) return;
  var KIT = "/tomgionghuyhoang/img/kit/sach-";
  // khổ khung từ r-sach.js: [bề ngang theo đơn vị, rộng tệp nhỏ, rộng tệp lớn] cho tư thế đứng kệ và tư thế được chọn
  var KHO = [
    [[2.707, 273, 541], [2.687, 292, 578]], [[2.62, 265, 524], [2.633, 266, 566]], [[2.627, 307, 565], [2.727, 368, 586]],
    [[2.44, 285, 525], [2.567, 322, 552]], [[2.627, 265, 565], [2.907, 316, 625]]
  ];
  var khung = ke.closest(".tl-sach"), li = [].slice.call(khung.querySelectorAll(".tl-ds > li")), sach = [], hinh = [];
  var giam = matchMedia("(prefers-reduced-motion: reduce)"), chuotDung = false;

  function chon(i) {
    sach.forEach(function (b, j) { if (j === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    li.forEach(function (x, j) { x.classList.toggle("chon", j === i); });
  }
  function anh(ten, k, lop) {
    var e = new Image();
    e.alt = "";
    e.decoding = "async";
    // khổ khai trước để không nhảy khi ảnh về
    if (lop) e.className = lop;
    else { e.width = Math.round(k[0] * 100); e.height = 390; }
    hinh.push([e, ten, k]);
    return e;
  }
  function vat(ten, k) {
    var e = anh(ten, k, "tl-vat " + ten);
    e.setAttribute("aria-hidden", "true");
    return e;
  }
  // chọn cỡ tệp theo bề ngang thật đang hiện (đơn vị --u đổi theo màn)
  function napHinh() {
    var u = sach[0].offsetHeight / 3.9;
    if (!u) return;
    hinh.forEach(function (h) {
      var k = h[2];
      h[0].sizes = Math.ceil(u * k[0]) + "px";
      h[0].srcset = KIT + h[1] + "-s.webp " + k[1] + "w, " + KIT + h[1] + ".webp " + k[2] + "w";
    });
  }
  function giua(i, em) {
    var b = sach[i].parentNode;
    ke.scrollTo({ left: b.offsetLeft - (ke.clientWidth - b.offsetWidth) / 2, behavior: em && !giam.matches ? "smooth" : "auto" });
  }

  ke.appendChild(vat("tom", [1.75, 297, 473]));
  li.forEach(function (x, i) {
    var o = document.createElement("span"), b = document.createElement("a"), nhan = document.createElement("span"), khoi = document.createElement("span"), n = i + 1;
    o.className = "sach-o";
    var mo = x.querySelector("a.tl-mo");
    b.href = mo.getAttribute("href");
    b.target = "_blank";
    b.rel = "noopener";
    b.className = "sach";
    nhan.className = "sach-nhan";
    nhan.setAttribute("aria-hidden", "true");
    nhan.textContent = mo.textContent;
    b.appendChild(nhan);
    b.setAttribute("aria-label", x.querySelector("h3").textContent + ". " + x.querySelector(".tl-ghi").textContent);
    khoi.className = "sach-hinh";
    khoi.appendChild(anh(n + "-dung", KHO[i][0]));
    khoi.appendChild(anh(n + "-mo", KHO[i][1]));
    o.appendChild(khoi);
    o.appendChild(b);
    // chuột phải ngừng lại một nhịp mới đổi cuốn: lia ngang qua để tới nút thì cuốn đang chọn vẫn giữ
    var doi, lau;
    function thoi() { clearTimeout(doi); clearTimeout(lau); lau = 0; }
    b.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || b.hasAttribute("aria-current")) return;
      clearTimeout(doi);
      doi = setTimeout(function () { chon(i); }, 90);
      if (!lau) lau = setTimeout(function () { chon(i); }, 450);
    });
    b.addEventListener("pointerleave", thoi);
    b.addEventListener("focus", function () { chon(i); });
    sach.push(b);
    ke.appendChild(o);
  });
  ke.appendChild(vat("hu", [1.52, 165, 263]));

  ke.addEventListener("keydown", function (e) {
    var i = sach.indexOf(document.activeElement), den = i;
    if (i < 0) return;
    if (e.key === "ArrowRight") den = (i + 1) % sach.length;
    else if (e.key === "ArrowLeft") den = (i + sach.length - 1) % sach.length;
    else if (e.key === "Home") den = 0;
    else if (e.key === "End") den = sach.length - 1;
    else return;
    e.preventDefault();
    sach[den].focus({ preventScroll: true });
    giua(den, true);
  });
  // vuốt kệ trên điện thoại: cuốn nằm giữa là cuốn được chọn
  var hen;
  ke.addEventListener("touchstart", function () { chuotDung = true; }, { passive: true });
  ke.addEventListener("scroll", function () {
    clearTimeout(hen);
    if (!chuotDung) return;
    hen = setTimeout(function () {
      var tam = ke.scrollLeft + ke.clientWidth / 2, gan = 0, cach = Infinity;
      sach.forEach(function (b, i) {
        var o = b.parentNode, d = Math.abs(o.offsetLeft + o.offsetWidth / 2 - tam);
        if (d < cach) { cach = d; gan = i; }
      });
      chon(gan);
    }, 120);
  }, { passive: true });

  khung.classList.add("co-ke");
  chon(0);
  function xep() {
    napHinh();
    var i = sach.findIndex(function (b) { return b.hasAttribute("aria-current"); });
    if (ke.scrollWidth > ke.clientWidth) giua(i < 0 ? 0 : i, false);
  }
  var w = innerWidth;
  addEventListener("resize", function () { if (innerWidth !== w) { w = innerWidth; xep(); } });
  xep();
})();
