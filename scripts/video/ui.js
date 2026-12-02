/* Thành phần dùng chung 1: nền, chữ lớn, phụ đề, linh vật, tay chạm, pháo giấy. Mọi hàm nhận (root, …thời gian). */
(function () {
  var V = VID, E = V.E, A = V.anim, P = V.pop;
  var ART = "../../shared/art/learn/";
  V.art = function (f, kind) { return ART + f + "/" + f + "_" + kind + ".svg"; };
  V.icon = function (n) { return ART + "icons/" + n + ".svg"; };
  V.bg = function (root) {
    E(root, "bg");
    [[-120, 120, 520], [380, 700, 560], [60, 1150, 480]].forEach(function (b, i) {
      var e = E(root, "blob", "", { width: b[2] + "px", height: b[2] + "px", left: b[0] + "px", top: b[1] + "px" });
      A(e, [[0, { o: .5 }]], { bob: [38, .9 + i * .3, i * 2] });
    });
    for (var i = 0; i < 16; i++) {
      var s = E(root, "spark", "", { left: (30 + (i * 137) % 660) + "px", top: (120 + (i * 211) % 1250) + "px" });
      A(s, [[0, { o: .15 + (i % 3) * .12, s: .6 + (i % 4) * .3 }]], { bob: [14, 1.3 + (i % 5) * .2, i] });
    }
  };
  /* chữ lớn: lines = mảng dòng (HTML), cỡ chữ px, y đầu, hiện a→b */
  V.big = function (root, lines, size, y, a, b, ex) {
    var e = E(root, "big", lines.join("<br>"), { fontSize: size + "px", top: y + "px" });
    return P(e, a, b, ex);
  };
  V.cap = function (root, html, a, b, y) { return P(E(root, "cap", html, { top: (y || 1190) + "px" }), a, b); };
  /* linh vật: kind = happy|cheer|base|head; x,y là góc trái trên; size px */
  V.mas = function (root, f, kind, x, y, size, keys, opt) {
    var e = E(root, "", "", { left: x + "px", top: y + "px", width: size + "px", height: size + "px" });
    var im = document.createElement("img"); im.src = V.art(f, kind); im.style.width = size + "px"; im.style.height = size + "px"; e.appendChild(im);
    return A(e, keys || [[0, {}]], opt || { bob: [6, 3, 0] });
  };
  /* tay chạm tại (x,y) lúc t0: bay tới, nhấn, vòng sóng */
  V.tap = function (root, x, y, t0, fromX, fromY) {
    var h = E(root, "hand", "👆", { left: (x - 30) + "px", top: (y - 6) + "px" });
    A(h, [[t0 - .5, { o: 0, x: (fromX || 140), y: (fromY || 180), s: 1 }], [t0 - .35, { o: 1 }], [t0, { x: 0, y: 0, s: 1 }, "out"],
      [t0 + .09, { s: .78, y: 10 }], [t0 + .22, { s: 1, y: 0, o: 1 }], [t0 + .5, { o: 0, x: 40, y: 60 }]]);
    var r = E(root, "tapr", "", { left: (x - 45) + "px", top: (y - 45) + "px" });
    A(r, [[t0 - .001, { o: 0, s: .3 }], [t0, { o: .9, s: .4 }, "lin"], [t0 + .45, { o: 0, s: 1.6 }, "out"]]);
    V.S(t0, "tap");
  };
  V.confetti = function (root, t0, x, y, n) {
    var cs = ["#FFD84A", "#FF5A7A", "#3DD6A0", "#6AA8FF", "#B28CFF"];
    for (var i = 0; i < (n || 16); i++) {
      var ang = i / (n || 16) * Math.PI * 2 + i * .7, d = 120 + (i % 4) * 50;
      var e = E(root, "conf", "", { left: x + "px", top: y + "px", background: cs[i % 5] });
      A(e, [[t0 - .001, { o: 0, x: 0, y: 0, s: .5, r: 0 }], [t0, { o: 1 }, "lin"],
        [t0 + .9, { x: Math.cos(ang) * d, y: Math.sin(ang) * d + 90, r: i * 80, o: 0, s: 1 }, "out"]]);
    }
  };
  /* lời thoại linh vật (bong bóng trắng) */
  V.speech = function (root, html, x, y, a, b) { return P(E(root, "say", html, { left: x + "px", top: y + "px" }), a, b); };
})();
