/* Trang chủ: tính p (0..6) từ vị trí cuộn, đổi ảnh tĩnh, nạp 3D sau khi chữ đã hiện, chú thích bộ phận. */
(function () {
  "use strict";
  var phim = document.getElementById("phim");
  if (!phim) return;
  var san = phim.querySelector(".san"), canvas = phim.querySelector("canvas"), chang = [].slice.call(phim.querySelectorAll(".chang"));
  var anh = phim.querySelector(".anh"), nguonAnh = phim.querySelector("picture source");
  var canh = null, p = 0, soAnh = 0, cho = false;
  var chuThich = window.TomChuThich(phim, san);

  function datAnh(n) { nguonAnh.srcset = window.TomMau.canh(n, "ngang"); anh.src = window.TomMau.canh(n, "doc"); }
  /* đổi bộ màu: ảnh tĩnh của chặng đang xem và nước trong cảnh 3D đổi theo */
  addEventListener("doi-mau", function (e) { if (anh) datAnh(soAnh); if (canh && canh.setMau) canh.setMau(e.detail); });

  function cuon() {
    cho = false;
    var tren = chang[0].getBoundingClientRect().top, goc = san.getBoundingClientRect().top;
    var moi = 0;
    for (var i = 0; i < chang.length - 1; i++) {
      var a = chang[i].getBoundingClientRect().top - goc, b = chang[i + 1].getBoundingClientRect().top - goc;
      if (a <= 0 && b > 0) { moi = i + (-a) / (b - a); break; }
      if (b <= 0) moi = i + 1;
    }
    p = tren > goc ? 0 : Math.max(0, Math.min(6, moi));
    if (canh) canh.setProgress(p);
    var n = Math.round(p);
    if (anh && n !== soAnh) {
      soAnh = n;
      datAnh(n);
    }
    phim.dataset.chang = n;
    chuThich.dong();
  }
  function hen() { if (!cho) { cho = true; requestAnimationFrame(cuon); } }
  addEventListener("scroll", hen, { passive: true });
  addEventListener("resize", function () { if (canh) canh.resize(); hen(); });
  cuon();

  function chiPhan(d) { chuThich.mo(d, canh); }

  function hong() { phim.classList.remove("co-3d"); }
  function nap() {
    if (phim.dataset["3d"] !== "1" || matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData)) return;
    import("/tomgionghuyhoang/js/tom3d/index.js").then(function (m) {
      return m.mount(canvas, { reduced: false, onPart: chiPhan, onReady: function () { phim.classList.add("co-3d"); }, onFail: hong });
    }).then(function (c) {
      if (!c) return;
      canh = c; c.setProgress(p);
      phim.tom = { canh: c, chuThich: chuThich };   /* cho bài kiểm */
      chuThich.goiY(c);
      if (c.setMau) c.setMau(document.documentElement.dataset.mau);
      phim.querySelectorAll(".nghich,.nghich-goi-y").forEach(function (e) { e.hidden = false; });
      phim.querySelector("[data-an]").addEventListener("click", function () { c.feed(Math.random() * 0.8 - 0.4, Math.random() * 0.4); });
      phim.querySelector("[data-ten-bp]").addEventListener("click", function (e) { chuThich.ban(e.currentTarget); });
      phim.querySelector("[data-bung]").addEventListener("click", function () { c.flick(); });
      new IntersectionObserver(function (e) { c.setActive(e[0].isIntersecting); }).observe(phim);
    }).catch(hong);
  }
  if (document.readyState === "complete") setTimeout(nap, 100);
  else addEventListener("load", function () { setTimeout(nap, 100); });
})();
