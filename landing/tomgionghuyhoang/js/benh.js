/* Trang Bệnh: một màn đứng yên, cuộn hoặc bấm đầu mục thì chữ trượt nối tiếp và con tôm 3D quay tới chỗ đó;
   không 3D thì đổi ảnh tĩnh đúng bộ màu. Màn không đủ chỗ (chữ rất lớn, điện thoại ngang) thì xếp dọc / hai cột. */
/* DOMContentLoaded: lúc đó duong-nuoc.js (nạp sau, trong trang) đã chạy */
document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var bn = document.querySelector(".bn");
  if (!bn) return;
  var khung = bn.querySelector(".bn-khung"), san = bn.querySelector(".bn-san"), chu = bn.querySelector(".bn-chu");
  var canvas = san.querySelector("canvas"), anh = san.querySelector(".bn-anh"), h1 = san.querySelector("h1");
  var muc = [].slice.call(bn.querySelectorAll(".bn-ds li")), ten = bn.querySelector(".bn-mh b");
  var goc = anh.getAttribute("src").replace(/benh-0\.webp.*$/, ""), giam = matchMedia("(prefers-reduced-motion: reduce)");
  var canh = null, chon = 0, hen = 0, giu = 0, hu = false;
  /* chạm vào bộ phận nào thì mở dấu hiệu nào */
  var THEO = { chuy: 5, rau: 3, cang: 2, "chan-bo": 3, "chan-boi": 5, duoi: 1, mat: 3, giap: 4 };
  if (!window.TomDuong) return;
  var duong = window.TomDuong(bn.querySelector(".dn"), function (i) { toi(i + 1); });

  function anhTinh() {
    var mau = document.documentElement.dataset.mau || "duong";
    var src = goc + (mau === "duong" ? "" : mau + "/") + "benh-" + chon + ".webp";
    if (anh.getAttribute("src") !== src) anh.src = src;
    anh.alt = "Hình minh hoạ con tôm càng xanh: " + muc[chon - 1].querySelector("h2 span").textContent;
  }
  function dat(n) {
    if (n === chon) return;
    chon = n;
    muc.forEach(function (li, i) {
      li.classList.toggle("dang", i === n - 1);
      li.style.setProperty("--x", i < n - 1 ? -1 : i > n - 1 ? 1 : 0);
    });
    duong.dat(n - 1);
    /* dòng "Hình minh hoạ" mang tên dấu hiệu đang xem (lấy từ nhãn của nút số) */
    ten.textContent = bn.querySelectorAll(".dn button")[n - 1].getAttribute("aria-label").split(": ")[1];
    if (canh) canh.soi(n);
    else anhTinh();
  }
  var dinh = function () { return bn.classList.contains("dinh"); };
  function cuon() {
    hen = 0;
    var r = bn.getBoundingClientRect(), n = 1;
    bn.style.setProperty("--ra", dinh() ? Math.max(0, Math.min(1, (innerHeight - r.bottom) / 90)).toFixed(3) : 0);
    if (Date.now() < giu) return;
    if (dinh()) n = Math.floor(-r.top / (r.height - khung.offsetHeight) * muc.length) + 1;
    else muc.forEach(function (li, i) { if (li.getBoundingClientRect().top < innerHeight * .6) n = i + 1; });
    dat(Math.max(1, Math.min(muc.length, n)));
  }
  function xin() { if (!hen) hen = requestAnimationFrame(cuon); }
  function toi(n) {
    var r = bn.getBoundingClientRect(), y;
    if (dinh()) y = scrollY + r.top + (r.height - khung.offsetHeight) * (n - .5) / muc.length;
    else y = scrollY + muc[n - 1].getBoundingClientRect().top - (bn.classList.contains("cot") ? innerHeight * .3 : 0);
    giu = Date.now() + 700;                  /* đang tự cuộn: đừng đổi qua các mục ở giữa */
    dat(n);
    scrollTo({ top: y, behavior: giam.matches ? "auto" : "smooth" });
    setTimeout(xin, 750);
  }

  /* đo phần chữ chiếm để đặt tôm vào phần trống; trả về chiều cao còn trống cho tôm */
  function do_() {
    var k = khung.getBoundingClientRect(), w = khung.clientWidth, h = khung.clientHeight, ngang = innerWidth > innerHeight;
    var t = h1.getBoundingClientRect().bottom - k.top, c = chu.getBoundingClientRect();
    var ghi = chu.querySelector(".bn-ghi");
    var d = ngang ? parseFloat(getComputedStyle(chu).bottom) || 0 : h - (c.top - k.top);
    var p = ngang ? w - (c.left - k.left) : 0, cao = h - t - d;
    canvas.dataset.tren = (t / h).toFixed(3);
    canvas.dataset.duoi = (d / h).toFixed(3);
    canvas.dataset.phai = (p / w).toFixed(3);
    khung.style.setProperty("--tren", t + "px");
    khung.style.setProperty("--cao", cao + "px");
    khung.style.setProperty("--phai", p + "px");
    khung.style.setProperty("--chu-cao", (h - (ghi.getBoundingClientRect().top - k.top)) + "px");
    if (!ngang) return cao;
    var tong = 0;
    [].forEach.call(chu.children, function (e) { if (e.offsetParent) tong += e.offsetHeight + 16; });
    return tong <= chu.clientHeight + 16 ? 999 : 0;
  }
  function xep() {
    bn.classList.remove("cot", "gon");
    bn.classList.add("dinh");
    var cao = do_(), ngang = innerWidth > innerHeight;
    if (cao < (ngang ? 100 : 150)) { bn.classList.add("gon"); cao = do_(); }
    if (cao < 80) {
      bn.classList.remove("dinh", "gon");
      if (ngang) bn.classList.add("cot");
      delete canvas.dataset.tren; delete canvas.dataset.duoi; delete canvas.dataset.phai;
    }
    if (canh) canh.resize();
    xin();
  }
  addEventListener("scroll", xin, { passive: true });
  var rong = 0, cao = 0;
  addEventListener("resize", function () {
    /* thanh địa chỉ co giãn thì chỉ đổi chiều cao chút ít: vẫn xếp lại, không sao */
    if (innerWidth === rong && innerHeight === cao) return;
    rong = innerWidth; cao = innerHeight; xep();
  });
  addEventListener("click", function (e) {
    if (e.target.closest('a[href="#nguon"]')) { var d = document.querySelector("#nguon details"); if (d) d.open = true; }
  });
  addEventListener("doi-mau", function (e) { if (canh) canh.setMau(e.detail); else anhTinh(); });
  xep();
  dat(1);
  cuon();
  if (document.fonts) document.fonts.ready.then(xep);

  function hong() {
    hu = true;                             /* không dựng được 3D: giữ ảnh tĩnh */
    san.classList.remove("co-3d");
    canh = null;
    anhTinh();
  }
  function nap() {
    if (bn.dataset["3d"] !== "1" || giam.matches || (navigator.connection && navigator.connection.saveData)) return;
    import("/tomgionghuyhoang/js/tom3d/index.js").then(function (m) {
      return m.mount(canvas, {
        soi: true,
        onPart: function (p) { if (THEO[p.id]) toi(THEO[p.id]); },
        onReady: function () { san.classList.add("co-3d"); san.parentNode.querySelector(".bn-nghich").hidden = false; xep(); },
        onFail: hong
      });
    }).then(function (c) {
      if (!c || hu) return;
      canh = c;
      window.TomBenh = c;                    /* cho bộ chụp ảnh tĩnh và bài kiểm */
      c.setMau(document.documentElement.dataset.mau);
      c.soi(chon);
      new IntersectionObserver(function (e) { c.setActive(e[0].isIntersecting); }).observe(san);
    }).catch(hong);
  }
  if (document.readyState === "complete") setTimeout(nap, 100);
  else addEventListener("load", function () { setTimeout(nap, 100); });
});
