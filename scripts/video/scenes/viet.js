/* Video Tiếng Việt (Mầm): nghe/nhìn hình → ghép vần thành tiếng → gợi ý khi sai → báo cáo phụ huynh → mời học. 20 giây. */
(function () {
  var V = VID, A = V.anim, P = V.pop, S = V.S, E = V.E;
  var T = {
    vi: { h1: ["Bé 6 tuổi", "<em>chưa đọc trơn?</em> 😟"], h2: ["Cho bé <em>chơi chữ</em>", "mỗi ngày 10 phút 👇"], q: "Nhìn hình, ghép thành tiếng",
      c1: "Kéo chữ vào <b>ô trống</b>", c2: "Ghép đúng: <b>chữ biết nói</b> 🔊", c3: "Chọn nhầm? Mầm <b>gợi ý nhẹ nhàng</b>", hint: "Con kiến bắt đầu bằng âm “kờ”…",
      combo: "GIỎI QUÁ! ⭐⭐⭐", c4: "Bố mẹ biết con <b>vấp ở vần nào</b>", pt: "📊 Trang phụ huynh", pp: "Tuần này bé đọc <b>6 bài</b>.<br>Cần luyện thêm: <b>vần iên – iêng</b>.",
      bars: [["Ghép tiếng", .85], ["Vần ong – ông", .7], ["Vần iên – iêng", .4]],
      cta: { head: ["Tiếng Việt lớp 1–5,", "<em>mê đọc từ hôm nay</em>"], btn: "Vào học thử →", url: "nightplay.vn/hoc/tieng-viet", note: "Không quảng cáo · Có gợi ý từng bước" } },
    en: { h1: ["Your 6-year-old", "<em>can't read yet?</em> 😟"], h2: ["Let them <em>play with letters</em>", "10 minutes a day 👇"], q: "Look, then build the word",
      c1: "Drag letters into the <b>slots</b>", c2: "Right: the word <b>speaks</b> 🔊", c3: "Mixed up? Mầm <b>hints gently</b>", hint: "Kiến (ant) starts with the “k” sound…",
      combo: "GREAT! ⭐⭐⭐", c4: "Parents see <b>which sounds are hard</b>", pt: "📊 Parent page", pp: "This week: <b>6 reading lessons</b>.<br>Practice more: <b>iên – iêng</b>.",
      bars: [["Building words", .85], ["ong – ông", .7], ["iên – iêng", .4]],
      cta: { head: ["Vietnamese, grades 1–5,", "<em>love reading</em>"], btn: "Try it free →", url: "nightplay.vn/en/hoc/tieng-viet", note: "No ads · Step-by-step hints" } }
  };
  function build(root, L) {
    V.bg(root);
    V.mas(root, "vietnamese", "base", 190, 760, 340, [[0, { o: 0, s: .5 }], [.5, { o: 1, s: 1, r: 8 }, "back"], [2.3, { o: 1 }], [2.6, { o: 0, y: 60 }]]);
    V.big(root, L.h1, 80, 250, .15, 2.35); S(.2, "whoosh"); S(1.1, "boop");
    V.big(root, L.h2, 80, 540, 2.5, 3.0); S(2.5, "ding");
    V.big(root, [L.c4], 48, 150, 12.5, 16.4);
    V.parent(root, { t: L.pt, p: L.pp, bars: L.bars }, 330, 12.7, 16.4);
    V.cta(root, L.cta, ["vietnamese", "cheer"], 16.7);
  }
  V.scenes.viet = { dur: 20, T: T, build: build };
})();
