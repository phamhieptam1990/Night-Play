/* Thành phần dùng chung 2: thanh sao/chuỗi, bóng số, thẻ phụ huynh, màn kêu gọi cuối. */
(function () {
  var V = VID, E = V.E, A = V.anim, P = V.pop;
  /* HUD: sao đếm theo mốc thời gian; streak hiện từ mốc đầu */
  V.hud = function (root, base, starTimes, a, b) {
    var h = E(root, "hud", "<span></span><span></span>", { top: "34px" });
    A(h, [[a - .001, { o: 0, y: -40 }], [a + .3, { o: 1, y: 0 }, "out"], [b, { o: 1 }], [b + .25, { o: 0 }]]);
    var s1 = h.children[0], s2 = h.children[1];
    V.tick(function (t) {
      var n = starTimes.filter(function (x) { return t >= x; }).length;
      s1.textContent = "⭐ " + (base + n); s2.textContent = n >= 2 ? "🔥 x" + n : "🔥 0";
    });
  };
  /* bóng số: spawn lúc a; chạm sai lúc wrong (rung + vòng đỏ); gộp về (mx,my) rồi nổ lúc pop */
  V.bubble = function (root, n, cx, cy, d, color, o) {
    var e = E(root, "bub", "<span style='font-size:" + (d * .5) + "px'>" + n + "</span>", { left: (cx - d / 2) + "px", top: (cy - d / 2) + "px", width: d + "px", height: d + "px", background: color });
    var k = [[o.spawn - .001, { o: 0, s: .2 }], [o.spawn + .4, { o: 1, s: 1 }, "back"]];
    if (o.wrong) k.push([o.wrong, { x: 0 }], [o.wrong + .06, { x: -16 }], [o.wrong + .14, { x: 16 }], [o.wrong + .22, { x: -12 }], [o.wrong + .3, { x: 0 }]);
    if (o.pop) {
      var dx = o.mx - cx, dy = o.my - cy;
      k.push([o.pop - .5, { x: 0, y: 0, s: 1.12 }], [o.pop, { x: dx, y: dy, s: 1.25 }, "io"], [o.pop + .2, { s: 1.6, o: 0 }, "out"]);
    }
    A(e, k, { bob: [9, 2 + (n % 3) * .4, n] });
    if (o.wrong) {
      var r = E(root, "ring", "", { left: (cx - d / 2) + "px", top: (cy - d / 2) + "px", width: d + "px", height: d + "px" });
      A(r, [[o.wrong - .001, { o: 0 }], [o.wrong, { o: 1 }], [o.wrong + .9, { o: 0 }]], { bob: [9, 2 + (n % 3) * .4, n] });
    }
    return e;
  };
  /* thẻ phụ huynh trượt lên: L = {t:tiêu đề, p:HTML nội dung, bars:[[nhãn,%]]} */
  V.parent = function (root, L, y, a, b) {
    var bars = L.bars.map(function (x) { return "<div class='bar'>" + x[0] + "<i><b></b></i></div>"; }).join("");
    var c = E(root, "pc", "<h4>" + L.t + "</h4><p>" + L.p + "</p>" + bars, { top: y + "px" });
    A(c, [[a - .001, { o: 0, y: 700 }], [a + .55, { o: 1, y: 0 }, "back"], [b, { o: 1, y: 0 }], [b + .3, { o: 0, y: 60 }]]);
    var fills = c.querySelectorAll(".bar b");
    V.tick(function (t) {
      L.bars.forEach(function (x, i) { fills[i].style.width = (x[1] * V.clamp((t - a - .9 - i * .35) / .7) * 100).toFixed(1) + "%"; });
    });
    V.S(a, "whoosh");
  };
  /* màn cuối: linh vật reo + câu chốt + nút + địa chỉ. mas = [thư mục, kiểu] */
  V.cta = function (root, L, mas, a) {
    if (mas) V.mas(root, mas[0], mas[1] || "cheer", 190, 170, 340, [[a - .001, { o: 0, s: .3, y: 80 }], [a + .5, { o: 1, s: 1, y: 0 }, "back"]]);
    V.big(root, L.head, 66, 560, a + .25, 0);
    var b = E(root, "btn", L.btn, { top: "900px" });
    A(b, [[a + .6, { o: 0, s: .5 }], [a + 1, { o: 1, s: 1 }, "back"], [a + 1.6, { s: 1.06 }], [a + 2.1, { s: 1 }], [a + 2.6, { s: 1.06 }], [a + 3.1, { s: 1 }]]);
    A(E(root, "url", L.url, { top: "1070px" }), [[a + 1, { o: 0 }], [a + 1.5, { o: .85 }]]);
    if (L.note) A(E(root, "url", L.note, { top: "1140px", fontSize: "28px" }), [[a + 1.3, { o: 0 }], [a + 1.8, { o: .7 }]]);
    V.S(a + .3, "cheer");
  };
})();
