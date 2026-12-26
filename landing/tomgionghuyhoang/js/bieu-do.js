/* Biểu đồ dùng chung (PLAN §17b): dải nhiệt độ có điểm trượt, vòng cung thông số, đường cong thức ăn 28 ngày.
   HTML dựng sẵn lúc build (scripts/tomgiong/bieu-do.js), không JS vẫn đọc được. Trang tự đổi số thì gọi TomBieuDo.an(el, kg). */
(function (goc) {
  "use strict";
  /* đường cong mượt (Catmull-Rom) qua 28 số kg, khung 1000×400; trả toạ độ từng điểm và path */
  function duong(kg) {
    var max = Math.max.apply(null, kg) || 1, n = kg.length;
    var d = kg.map(function (v, i) { return [i / (n - 1) * 1000, 372 - v / max * 300]; });
    var f = function (x) { return Math.round(x * 10) / 10; };
    var net = "M" + f(d[0][0]) + " " + f(d[0][1]);
    for (var i = 0; i < n - 1; i++) {
      var a = d[i - 1] || d[i], b = d[i], c = d[i + 1], e = d[i + 2] || c;
      net += "C" + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f).join(" ");
    }
    return { diem: d, net: net, vung: net + "V400H0Z" };
  }
  var so = function (x) { return x.toLocaleString("vi-VN", { maximumFractionDigits: x < 100 ? 1 : 0 }); };
  if (typeof module !== "undefined" && module.exports) { module.exports = { duong: duong, so: so }; return; }

  var $ = function (g, s) { return g.querySelector(s); };
  function veAn(g) {
    var kg = g.bdKg, i = Number($(g, "input").value) - 1, p = duong(kg).diem[i];
    $(g, ".bd-so b").textContent = so(kg[i]);
    $(g, ".bd-so small").textContent = "Ngày " + (i + 1);
    g.style.setProperty("--x", p[0] / 10 + "%");
    g.style.setProperty("--y", p[1] / 4 + "%");
    g.style.setProperty("--k", (0.55 + 0.6 * i / (kg.length - 1)).toFixed(3));
    $(g, "input").setAttribute("aria-valuetext", "Ngày " + (i + 1) + ": " + so(kg[i]) + " kg");
  }
  function an(g, kg) {
    g.bdKg = kg;
    var d = duong(kg);
    $(g, ".bd-net").setAttribute("d", d.net);
    $(g, ".bd-vung-nuoc").setAttribute("d", d.vung);
    veAn(g);
  }
  function nhiet(g) {
    var o = $(g, "input"), so_ = $(g, ".bd-so b"), loi = $(g, ".bd-so small"), nut = [].slice.call(g.querySelectorAll(".bd-chon button"));
    var lo = +o.min, hi = +o.max, tu, den;
    var tri = function (x) { return (x - lo) / (hi - lo) * 100; };
    var chu = (g.dataset.chu || "Vừa đúng|Lạnh hơn mức|Nóng hơn mức").split("|");
    function diem(v) {
      g.style.setProperty("--p", tri(v) + "%");
      so_.textContent = so(v);
      loi.textContent = v < tu ? chu[1] : v > den ? chu[2] : chu[0];
      g.classList.toggle("lech", v < tu || v > den);
    }
    function vung(v) {
      var x = v.split("-").map(Number);
      tu = x[0]; den = x[1];
      g.style.setProperty("--a", tri(tu) + "%");
      g.style.setProperty("--b", tri(den) + "%");
      o.value = (tu + den) / 2;
      g.style.setProperty("--p", tri((tu + den) / 2) + "%");
      so_.textContent = so(tu) + "–" + so(den);
      loi.textContent = chu[0];
      g.classList.remove("lech");
    }
    nut.forEach(function (b) {
      b.addEventListener("click", function () {
        nut.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        vung(b.dataset.vung);
      });
    });
    o.addEventListener("input", function () { diem(Number(o.value)); });
    vung(g.dataset.vung);
  }

  var giam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var xem = !giam && "IntersectionObserver" in window && new IntersectionObserver(function (ds) {
    ds.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove("bd-cho"); xem.unobserve(x.target); } });
  }, { threshold: 0.35 });
  [].forEach.call(document.querySelectorAll("[data-bd]"), function (g) {
    var loai = g.dataset.bd;
    if (loai === "nhiet") nhiet(g);
    if (loai === "an") {
      g.bdKg = g.dataset.kg.split(",").map(Number);
      $(g, "input").addEventListener("input", function () { veAn(g); });
      veAn(g);
    }
    if (xem) { g.classList.add("bd-cho"); xem.observe(g); }
  });
  goc.TomBieuDo = { an: an, duong: duong };
})(typeof window !== "undefined" ? window : this);
