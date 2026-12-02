/* Video Toán (Mochi): ghép bóng tổng 10 → gợi ý khi sai → báo cáo phụ huynh → mời học. 20 giây. */
(function () {
  var V = VID, A = V.anim, P = V.pop, S = V.S;
  var T = {
    vi: { h1: ["Con bạn", "<em>ghét Toán?</em> 😩"], h2: ["Thử cách này", "<em>👇</em>"], q: "Ghép 2 bóng có tổng bằng 10",
      c1: "Chạm 2 bóng có <b>tổng bằng 10</b>", c2: "Ghép đúng là có <b>sao ⭐</b>", c3: "Sai? Mochi <b>gợi ý</b>, không đưa đáp án", hint: "9 cần thêm mấy để đủ 10 nhỉ?",
      combo: "COMBO x3 🔥", c4: "Bố mẹ thấy con <b>yếu ở đâu</b>", pt: "📊 Trang phụ huynh", pp: "Hôm nay bé học <b>18 phút</b>.<br>Cần luyện thêm: <b>cộng có nhớ</b>.",
      bars: [["Cộng trong 10", .9], ["Cộng có nhớ", .45], ["Xem đồng hồ", .7]],
      cta: { head: ["Toán lớp 1–5,", "<em>học như chơi game</em>"], btn: "Vào học thử →", url: "nightplay.vn/hoc/toan", note: "Không quảng cáo · Có gợi ý từng bước" } },
    en: { h1: ["Does your kid", "<em>hate math?</em> 😩"], h2: ["Try this", "<em>👇</em>"], q: "Pop two bubbles that add up to 10",
      c1: "Tap 2 bubbles that <b>add up to 10</b>", c2: "Right pair = a <b>star ⭐</b>", c3: "Wrong? Mochi <b>hints</b>, never gives the answer", hint: "How much does 9 need to make 10?",
      combo: "COMBO x3 🔥", c4: "Parents see <b>where kids struggle</b>", pt: "📊 Parent page", pp: "Today: <b>18 minutes</b> of learning.<br>Practice more: <b>carrying</b>.",
      bars: [["Add within 10", .9], ["Carrying", .45], ["Reading clocks", .7]],
      cta: { head: ["Grades 1–5 math,", "<em>learn like a game</em>"], btn: "Try it free →", url: "nightplay.vn/en/hoc/toan", note: "No ads · Step-by-step hints" } }
  };
  function build(root, L) {
    V.bg(root);
    /* 1) móc câu */
    V.mas(root, "math", "base", 190, 760, 340, [[0, { o: 0, s: .5 }], [.5, { o: 1, s: 1, r: -8 }, "back"], [2.3, { o: 1, r: -8 }], [2.6, { o: 0, y: 60 }]]);
    V.big(root, L.h1, 96, 250, .15, 2.35); S(.2, "whoosh"); S(1.1, "boop");
    V.big(root, L.h2, 90, 560, 2.5, 3.0); S(2.5, "ding");
    /* 3) phụ huynh */
    V.big(root, [L.c4], 48, 150, 12.5, 16.4); 
    V.parent(root, { t: L.pt, p: L.pp, bars: L.bars.map(function (b) { return [b[0], b[1]]; }) }, 330, 12.7, 16.4);
    /* 4) mời học */
    V.cta(root, L.cta, ["math", "cheer"], 16.7);
  }
  V.scenes.toan = { dur: 20, T: T, build: build };
})();
