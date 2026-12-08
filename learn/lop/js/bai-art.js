/* Hình minh hoạ (s.art) của màn bài học: emoji (to), câu chữ (.txt), hoặc PHÉP TÍNH (.math, vd "1/5 + 1/15\n= 3/15 + 1/15 = 4/15").
   Phép tính KHÔNG tự xuống dòng giữa biểu thức (chỉ xuống ở \n soạn sẵn) và tự CO CHỮ cho vừa khung — trước đây dùng cỡ chữ của emoji
   (tới 190px trên iPad) nên vỡ thành 4–5 dòng. */
(function () {
  var MATH = /\d[^\n]*[+\-−×x÷:=\/<>]|[+\-−×÷=\/<>][^\n]*\d/;
  function fit(a) {
    if (!a.isConnected) return;
    a.style.fontSize = "";
    var fs = parseFloat(getComputedStyle(a).fontSize) || 40, n = 0;
    while (a.scrollWidth > a.clientWidth + 1 && fs > 18 && n++ < 40) { fs *= 0.92; a.style.fontSize = fs + "px"; }
  }
  var live = [];
  addEventListener("resize", function () { live = live.filter(function (a) { return a.isConnected; }); live.forEach(fit); });
  window.BaiArt = {
    el: function (art) {
      var a = document.createElement("div"), s = String(art);
      a.className = /[A-Za-zÀ-ỹ]{2}/.test(s) ? "art txt" : MATH.test(s) ? "art math" : "art";
      a.textContent = s;
      if (a.classList.contains("math")) { live.push(a); requestAnimationFrame(function () { fit(a); }); }
      return a;
    },
    fit: fit,
  };
})();
