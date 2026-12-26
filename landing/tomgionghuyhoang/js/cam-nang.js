/* Cẩm nang: đổi chặng bằng bấm số/tên, vuốt ngang, phím mũi tên. Không tự chạy, không giữ cuộn dọc. */
(function () {
  "use strict";
  var goc = document.getElementById("cam-nang");
  if (!goc) return;
  var muc = [].slice.call(goc.querySelectorAll(".cn-san li")), nut = [].slice.call(goc.querySelectorAll("[data-chang]"));
  var san = goc.querySelector(".cn-san"), dai = goc.querySelector(".cn-dai"), dom = goc.querySelector(".cn-dom"), sang = goc.querySelector(".cn-sang"), doc = goc.querySelector("[data-cn-doc]");
  var giam = matchMedia("(prefers-reduced-motion: reduce)");
  var dang = 0, khung = 0, x = .1;

  /* đốm sáng chảy dọc theo đường sóng (x: 0..1) */
  function datDom(v) {
    var svg = dai.querySelector("svg"), pa = svg.querySelector("path"), lo = 0, hi = pa.getTotalLength();
    for (var i = 0; i < 16; i++) { var giua = (lo + hi) / 2; if (pa.getPointAtLength(giua).x < v * 1000) lo = giua; else hi = giua; }
    dom.style.transform = "translate(" + v * svg.clientWidth + "px," + (parseFloat(getComputedStyle(svg).top) + pa.getPointAtLength(lo).y / 16 * svg.clientHeight) + "px)";
  }
  function chay(dich) {
    cancelAnimationFrame(khung);
    if (giam.matches) { x = dich; dom.style.opacity = 0; return; }
    var tu = x, t0 = performance.now();
    dom.style.opacity = 1;
    (function buoc(t) {
      var k = Math.max(0, Math.min(1, (t - t0) / 450));
      x = tu + (dich - tu) * (1 - Math.pow(1 - k, 3));
      datDom(x);
      if (k < 1) khung = requestAnimationFrame(buoc); else dom.style.opacity = 0;
    })(t0);
  }
  function mo(i, bam) {
    if (i < 0 || i >= muc.length) return;
    dang = i;
    muc.forEach(function (m, j) { m.classList.toggle("dang", j === i); m.classList.toggle("truoc", j < i); });
    nut.forEach(function (b, j) {
      if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      b.classList.toggle("qua", j < i);
    });
    var dich = .1 + .2 * i;
    sang.style.setProperty("--qua", dich * 100 + "%");
    if (bam) {
      chay(dich);
      doc.textContent = muc[i].querySelector(".cn-ten").textContent + ". " + muc[i].querySelector(".cn-mota").textContent;
    } else x = dich;
  }
  nut.forEach(function (b, j) { b.addEventListener("click", function () { mo(j, true); }); });
  dai.addEventListener("keydown", function (e) {
    var j = { ArrowLeft: dang - 1, ArrowRight: dang + 1, Home: 0, End: muc.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    j = Math.max(0, Math.min(muc.length - 1, j));
    mo(j, true);
    nut[j].focus({ preventScroll: true });
  });
  var x0 = null, y0 = 0;
  san.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  san.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) mo(dang + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
  mo(0, false);

  /* máy tính (css/cam-nang-rong.css): rê chuột hay Tab tới cột nào thì cột đó mở, rời ra thì giữ nguyên;
     mỗi dải chân cột biết vị trí của mình để đường sóng liền nhau */
  function moRong(m) { muc.forEach(function (x) { x.classList.toggle("mo", x === m); }); }
  muc.forEach(function (m) {
    m.addEventListener("mouseenter", function () { moRong(m); });
    m.addEventListener("focusin", function () { moRong(m); });
  });
  moRong(muc[0]);
  var rong = matchMedia("(min-width: 64em) and (orientation: landscape) and (min-height: 34.01em)");
  function viTri() { muc.forEach(function (m) { if (rong.matches) m.style.setProperty("--x", m.offsetLeft + "px"); else m.style.removeProperty("--x"); }); }
  if (window.ResizeObserver) { var theo = new ResizeObserver(viTri); muc.forEach(function (m) { theo.observe(m); }); }
})();
