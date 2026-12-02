/* Video Tiếng Anh (Bibi): nghe thật → chọn từ → gợi ý khi sai → luyện nói → báo cáo phụ huynh → mời học. 20 giây. */
(function () {
  var V = VID, A = V.anim, P = V.pop, S = V.S, E = V.E;
  var T = {
    vi: { h1: ["Học tiếng Anh 3 năm", "<em>vẫn ngại nói?</em> 😶"], h2: ["Cho bé <em>nghe thật,</em>", "<em>nói thật</em> cùng Bibi 👇"], q: "Nghe và chọn từ đúng",
      c1: "Bé <b>nghe giọng thật</b> 🔊", c2: "Chọn đúng: Bibi <b>khen ngay</b>", c3: "Chọn sai? Bibi cho <b>nghe lại</b>", hint: "Nghe lại nhé: ba-na-na 🔊",
      c5: "Rồi <b>tập nói</b> theo Bibi 🎤", c4: "Bố mẹ xem con <b>tiến bộ</b>", pt: "📊 Trang phụ huynh", pp: "Tuần này bé học <b>5 ngày</b>.<br>Cần luyện thêm: <b>âm cuối s, ed</b>.",
      bars: [["Từ vựng trái cây", .9], ["Nghe hiểu", .65], ["Phát âm", .5]],
      cta: { head: ["Tiếng Anh lớp 1–5,", "<em>nói liền, tự tin</em>"], btn: "Vào học thử →", url: "nightplay.vn/hoc/tieng-anh", note: "Không quảng cáo · Có gợi ý từng bước" } },
    en: { h1: ["3 years of English", "<em>still shy to speak?</em> 😶"], h2: ["Real listening,", "<em>real speaking</em> with Bibi 👇"], q: "Listen and pick the word",
      c1: "Kids <b>hear a real voice</b> 🔊", c2: "Right pick: Bibi <b>cheers</b>", c3: "Wrong? Bibi lets you <b>listen again</b>", hint: "Listen again: ba-na-na 🔊",
      c5: "Then <b>speak</b> with Bibi 🎤", c4: "Parents see <b>progress</b>", pt: "📊 Parent page", pp: "This week: <b>5 days</b> of learning.<br>Practice more: <b>final s, ed</b>.",
      bars: [["Fruit words", .9], ["Listening", .65], ["Pronunciation", .5]],
      cta: { head: ["English, grades 1–5,", "<em>speak up, shine</em>"], btn: "Try it free →", url: "nightplay.vn/en/hoc/tieng-anh", note: "No ads · Step-by-step hints" } }
  };
  function build(root, L) {
    V.bg(root);
    V.mas(root, "english", "base", 190, 760, 340, [[0, { o: 0, s: .5 }], [.5, { o: 1, s: 1, r: -8 }, "back"], [2.3, { o: 1 }], [2.6, { o: 0, y: 60 }]]);
    V.big(root, L.h1, 66, 250, .15, 2.35); S(.2, "whoosh"); S(1.1, "boop");
    V.big(root, L.h2, 76, 520, 2.5, 3.0); S(2.5, "ding");
    V.big(root, [L.c4], 48, 150, 12.5, 16.4);
    V.parent(root, { t: L.pt, p: L.pp, bars: L.bars }, 330, 12.7, 16.4);
    V.cta(root, L.cta, ["english", "cheer"], 16.7);
  }
  V.scenes.anh = { dur: 20, T: T, build: build };
})();
