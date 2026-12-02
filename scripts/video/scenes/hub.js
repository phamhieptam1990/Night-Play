/* Video tổng Học Vui (viral): móc câu → 3 môn cắt nhanh → linh vật lớn theo lớp → phụ huynh → mời học. 20 giây. */
(function () {
  var V = VID, A = V.anim, P = V.pop, S = V.S, E = V.E;
  var T = {
    vi: { h1: ["Con lướt điện thoại", "<em>cả buổi tối?</em> 📱"], h2: ["Cho con <em>HỌC</em>", "mà như <em>CHƠI</em> 🎮"],
      subs: ["Mochi · Toán", "Mầm · Tiếng Việt", "Bibi · Tiếng Anh"], grow: ["Linh vật <b>lớn lên</b> cùng bé", "Lớp 1 → Lớp 5"],
      c4: "Bố mẹ thấy <b>con tiến bộ</b>", pt: "📊 Trang phụ huynh", pp: "Tuần này bé học <b>5 ngày liền</b> 🔥<br>Gợi ý: luyện thêm <b>cộng có nhớ</b>.",
      bars: [["Toán", .8], ["Tiếng Việt", .65], ["Tiếng Anh", .7]],
      cta: { head: ["Học Vui · lớp 1–5", "<em>Vào là học liền</em>"], btn: "Vào học thử →", url: "nightplay.vn/hoc", note: "Không quảng cáo · Bám chương trình GDPT 2018" } },
    en: { h1: ["Kid glued to a screen", "<em>all evening?</em> 📱"], h2: ["Let them <em>LEARN</em>", "like they <em>PLAY</em> 🎮"],
      subs: ["Mochi · Math", "Mầm · Vietnamese", "Bibi · English"], grow: ["Mascots <b>grow up</b> with your kid", "Grade 1 → Grade 5"],
      c4: "Parents see <b>progress</b>", pt: "📊 Parent page", pp: "This week: <b>5 days in a row</b> 🔥<br>Tip: practice <b>carrying</b>.",
      bars: [["Math", .8], ["Vietnamese", .65], ["English", .7]],
      cta: { head: ["Học Vui · grades 1–5", "<em>Open and learn</em>"], btn: "Try it free →", url: "nightplay.vn/en/hoc", note: "No ads · Aligned with Vietnam's 2018 curriculum" } }
  };
  var SUB = [["math", "#0F8A66", "#3DD6A0"], ["vietnamese", "#C2410C", "#FFB020"], ["english", "#2563EB", "#60A5FA"]];
  function cut(root, i, a, label) {
    var d = SUB[i], b = a + 2.5, g = E(root, "", "", { left: "0", top: "0", width: "720px", height: "1480px" });
    A(g, [[a - .001, { o: 0, x: 500 }], [a + .35, { o: 1, x: 0 }, "out"], [b - .15, { o: 1, x: 0 }], [b + .1, { o: 0, x: -400 }, "io"]]);
    E(g, "card", "", { left: "40px", top: "150px", width: "640px", height: "1180px", background: "linear-gradient(160deg," + d[1] + "," + d[2] + ")", border: "none" });
    E(g, "big", label, { top: "180px", fontSize: "50px", textShadow: "0 4px 0 rgba(0,0,0,.2)" });
    var m = document.createElement("img"); m.src = V.art(d[0], "happy"); m.style.cssText = "width:300px;height:300px"; var mw = E(g, "", "", { left: "210px", top: "880px", width: "300px", height: "300px" }); mw.appendChild(m);
    A(mw, [[a, { s: .6, y: 40 }], [a + .5, { s: 1, y: 0 }, "back"]], { bob: [6, 3, i] });
    return { g: g, a: a };
  }
  function build(root, L) {
    V.bg(root);
    [["math", 60, 740], ["vietnamese", 250, 780], ["english", 440, 740]].forEach(function (m, i) {
      V.mas(root, m[0], "base", m[1], m[2], 230, [[0, { o: 0, s: .5 }], [.4 + i * .15, { o: 1, s: 1 }, "back"], [2.3, { o: 1 }], [2.6, { o: 0, y: 60 }]]);
    });
    V.big(root, L.h1, 70, 250, .15, 2.35); S(.2, "whoosh"); S(1.1, "boop");
    V.big(root, L.h2, 92, 500, 2.5, 3.2); S(2.5, "ding");
    /* cắt 1: Toán — hai bóng gộp thành 10 */
    var c = cut(root, 0, 3.6, L.subs[0]), t = c.a;
    [["3", 230, 520, "#FF5A7A", 1.3], ["7", 490, 520, "#FFB020", 1.3]].forEach(function (b) {
      var e = E(c.g, "bub", "<span style='font-size:90px'>" + b[0] + "</span>", { left: (b[1] - 90) + "px", top: (b[2] - 90) + "px", width: "180px", height: "180px", background: b[3] });
      A(e, [[t + .3, { o: 0, s: .3 }], [t + .7, { o: 1, s: 1 }, "back"], [t + 1.4, { x: 0 }], [t + 1.8, { x: 360 - b[1], s: 1.2 }], [t + 1.95, { o: 0, s: 1.5 }]], { bob: [8, 2, b[1]] });
    });
    A(E(c.g, "big", "= 10 ⭐", { top: "470px", fontSize: "130px", color: "#fff" }), [[t + 1.95, { o: 0, s: .3 }], [t + 2.3, { o: 1, s: 1 }, "back"]]);
    S(t + 1.8, "pop"); S(t + 1.85, "star"); V.confetti(c.g, t + 1.8, 360, 610, 18);
    /* cắt 2: Tiếng Việt — ghép "ong" */
    c = cut(root, 1, 6.1, L.subs[1]); t = c.a;
    A(E(c.g, "", "<img src='" + V.icon("bee") + "' style='width:220px;height:220px'>", { left: "250px", top: "290px", width: "220px", height: "220px" }), [[t + .3, { o: 0, s: .3 }], [t + .7, { o: 1, s: 1 }, "back"]], { bob: [6, 2.5, 1] });
    ["o", "n", "g"].forEach(function (ch, i) {
      var tl = E(c.g, "tile", ch, { left: (140 + i * 150) + "px", top: "620px" });
      A(tl, [[t + .4 + i * .1, { o: 0, s: .3, y: 150 }], [t + .8 + i * .1, { o: 1, s: 1, y: 0 }, "back"], [t + 1.2 + i * .25, { y: 0 }], [t + 1.5 + i * .25, { y: -100, s: 1.08 }, "out"]]);
      S(t + 1.5 + i * .25, "tap");
    });
    S(t + 2.2, "star"); V.confetti(c.g, t + 2.0, 360, 480, 18);
    /* cắt 3: Tiếng Anh — hình táo + từ + loa */
    c = cut(root, 2, 8.6, L.subs[2]); t = c.a;
    A(E(c.g, "", "<img src='" + V.icon("apple") + "' style='width:260px;height:260px'>", { left: "230px", top: "280px", width: "260px", height: "260px" }), [[t + .3, { o: 0, s: .3 }], [t + .7, { o: 1, s: 1 }, "back"]], { bob: [6, 2.5, 2] });
    A(E(c.g, "big", "apple 🔊", { top: "590px", fontSize: "100px" }), [[t + 1.0, { o: 0, s: .4 }], [t + 1.4, { o: 1, s: 1 }, "back"]]);
    V.say(t + 1.4, "apple"); S(t + 1.3, "ding");
    /* linh vật theo lớp */
    var gr = ["math", "vietnamese", "english"], ga = 11.2, gb = 14.0;
    V.big(root, L.grow, 52, 150, ga, gb);
    gr.forEach(function (f, r) { for (var k = 1; k <= 5; k++) {
      V.mas(root, f, "grade_" + k, 20 + (k - 1) * 135, 380 + r * 250, 145, [[ga + .2 + r * .15 + k * .1 - .001, { o: 0, s: .3 }], [ga + .6 + r * .15 + k * .1, { o: 1, s: 1 }, "back"], [gb, { o: 1 }], [gb + .25, { o: 0 }]], { bob: [5, 3, k + r] }); S(ga + .6 + r * .15 + k * .1, "tap");
    } });
    V.big(root, [L.c4], 52, 150, 14.0, 16.4);
    V.parent(root, { t: L.pt, p: L.pp, bars: L.bars }, 330, 14.1, 16.4);
    /* mời học: ba linh vật */
    [["math", 20], ["vietnamese", 250], ["english", 480]].forEach(function (m, i) { V.mas(root, m[0], "cheer", m[1], 190, 220, [[16.7 + i * .1, { o: 0, s: .3 }], [17.1 + i * .1, { o: 1, s: 1 }, "back"]]); });
    V.cta(root, L.cta, null, 16.7);
  }
  V.scenes.hub = { dur: 20, T: T, build: build };
})();
