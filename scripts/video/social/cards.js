/* Cảnh của sân khấu social dựng bằng engine.js: VID.cards.open (thẻ móc câu), end (thẻ kết), cap (một phụ đề, nền trong), bg (nền), mask (mặt nạ bo góc clip).
   Dữ liệu d = { theme, hook, hint, title, mascot, url, note, text }. Toàn bộ chữ nằm trong vùng an toàn (xem theme.js). */
(function () {
  var V = VID, E = V.E, A = V.anim, P = V.pop;
  function bg(root) {
    E(root, "bg");
    [[-200, 200, 640], [560, 900, 700], [100, 1400, 560]].forEach(function (b, i) {
      A(E(root, "blob", "", { width: b[2] + "px", height: b[2] + "px", left: b[0] + "px", top: b[1] + "px" }), [[0, { o: .5 }]], { bob: [40, .9 + i * .3, i * 2] });
    });
    for (var i = 0; i < 18; i++) {
      var sp = E(root, "spark", "", { left: (60 + (i * 157) % 840) + "px", top: (200 + (i * 241) % 1300) + "px" });
      A(sp, [[0, { o: .15 + (i % 3) * .12, s: .6 + (i % 4) * .3 }]], { bob: [16, 1.3 + (i % 5) * .2, i] });
    }
  }
  function img(root, src, x, y, s) {
    var w = E(root, "", "", { left: x + "px", top: y + "px", width: s + "px", height: s + "px" }), im = document.createElement("img");
    im.src = src; im.style.width = s + "px"; im.style.height = s + "px"; w.appendChild(im); return w;
  }
  V.cards = {
    bg: function (root) { bg(root); },
    mask: function (root) { E(root, "mask", "", { left: "0", top: "0" }); document.body.style.background = "#000"; },
    /* phụ đề động (d.dur giây): pop 0,2s (hơi nảy) → đứng yên → trượt lên mờ dần 0,15s cuối. Vùng 780×270, chữ ở y=40 chừa chỗ trượt lên */
    cap: function (root, d) {
      var e = E(root, "cap", "<span>" + d.text + "</span>", { left: "0", top: "40px" }); root.style.width = "780px"; root.style.height = "270px";
      var D = d.dur || 0;
      if (D) A(e, [[0, { o: 0, s: .85 }], [.2, { o: 1, s: 1 }, "back"], [Math.max(.21, D - .15), { o: 1, y: 0 }, "lin"], [Math.max(.3, D), { o: 0, y: -34 }, "out"]]);
    },
    /* thẻ mở đầu ~1,5s: vào lần lượt cách 0,08s — linh vật nảy xuống, câu móc pop (to, đọc được ngay), rồi phóng nhẹ */
    open: function (root, d) {
      bg(root);
      if (d.mascot) A(img(root, d.mascot, 340, 1010, 400), [[0, { o: 0, s: .6, y: -260 }], [.4, { o: 1, s: 1, y: 0 }, "back"]], { bob: [8, 4, 0] });
      var h = E(root, "hook", d.hook, { top: "520px" });
      A(h, [[0, { o: 0, s: .8 }], [.08, { o: 0, s: .8 }], [.33, { o: 1, s: 1 }, "back"], [1.5, { s: 1.05 }, "lin"]]);
      V.S(.05, "pop");
    },
    /* bìa .jpg: câu móc to + linh vật lớn bên dưới (đẹp khi thu nhỏ trên lưới profile) */
    cover: function (root, d) {
      bg(root);
      E(root, "hook", d.hook, { top: "330px" });
      img(root, d.mascot, 290, 960, 500);
    },
    /* thẻ kết ~2,5s: vào lần lượt cách 0,08s — linh vật nảy xuống (rồi thở nhẹ), pill nightplay.vn trượt lên, chữ pop */
    end: function (root, d) {
      bg(root);
      var m = img(root, d.mascot, 340, 300, 400), im = m.firstChild;
      A(m, [[0, { o: 0, s: .5, y: -220 }], [.5, { o: 1, s: 1, y: 0 }, "back"]], { bob: [8, 3, 0] });
      V.tick(function (t) { im.style.transform = "scale(" + (1 + .03 * Math.sin(t * 3.2)).toFixed(4) + ")"; });
      var pl = E(root, "pill", d.big, { top: "790px" });
      A(pl, [[0, { o: 0, y: 90 }], [.08, { o: 0, y: 90 }], [.45, { o: 1, y: 0 }, "out"]]);
      P(E(root, "ttl", d.find, { top: "980px" }), .24);
      P(E(root, "note", d.bio + "<br>" + d.note, { top: "1230px" }), .4);
      V.S(.3, "star");
    }
  };
})();
