/* Chương 4: Đi lại và du lịch (so sánh: より, のほうが, いちばん) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(4, {
  title: L("Đi lại và du lịch", "Transport and travel"),
  cando: {
    vi: ["Gọi tên các phương tiện giao thông", "So sánh hai thứ bằng より và のほうが", "Nói điều nhất bằng いちばん"],
    en: ["I can name different kinds of transport", "I can compare two things with より and のほうが", "I can say the most ... with いちばん"],
  },
  vocab: {
    title: L("Từ vựng: phương tiện và du lịch", "Vocabulary: transport and travel"),
    words: [
      { t: "バス", vi: "xe buýt", ipa: "basu", ex: "バスでがっこうにいきます。", exVi: "Mình đi học bằng xe buýt." },
      { t: "ちかてつ", vi: "tàu điện ngầm", ipa: "chikatetsu · 地下鉄", ex: "ちかてつはとてもはやいです。", exVi: "Tàu điện ngầm rất nhanh." },
      { t: "ひこうき", vi: "máy bay", ipa: "hikōki · 飛行機", ex: "ひこうきでおおさかにいきます。", exVi: "Mình đi Osaka bằng máy bay." },
      { t: "じてんしゃ", vi: "xe đạp", ipa: "jitensha · 自転車", ex: "じてんしゃはやすいです。", exVi: "Xe đạp thì rẻ." },
      { t: "くるま", vi: "ô tô", ipa: "kuruma · 車", ex: "おとうさんのくるまはあたらしいです。", exVi: "Xe ô tô của bố mới." },
      { t: "しんかんせん", vi: "tàu cao tốc", ipa: "shinkansen · 新幹線", ex: "しんかんせんはとてもはやいです。", exVi: "Tàu cao tốc rất nhanh." },
      { t: "はやい", vi: "nhanh", ipa: "hayai · 速い", ex: "ひこうきははやいです。", exVi: "Máy bay thì nhanh." },
      { t: "おそい", vi: "chậm", ipa: "osoi · 遅い", ex: "バスはおそいです。", exVi: "Xe buýt thì chậm." },
      { t: "ちかい", vi: "gần", ipa: "chikai · 近い", ex: "えきはいえからちかいです。", exVi: "Nhà ga gần nhà mình." },
      { t: "とおい", vi: "xa", ipa: "tōi · 遠い", ex: "うみはとおいです。", exVi: "Biển thì xa." },
      { t: "りょこう", vi: "chuyến du lịch", ipa: "ryokō · 旅行", ex: "なつやすみにりょこうします。", exVi: "Kỳ nghỉ hè mình đi du lịch." },
      { t: "きっぷ", vi: "vé (tàu, xe)", ipa: "kippu · 切符", ex: "えきできっぷをかいます。", exVi: "Mình mua vé ở nhà ga." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: so sánh", "Grammar: comparison"),
    body: {
      point: L("So sánh hơn và so sánh nhất", "Comparing two things and saying the most"),
      rule: L(
        "A は B より 〜です = A ... hơn B. A のほうが B より 〜です cũng vậy, nhấn mạnh A. Hỏi: A と B と どちらが 〜ですか。 Trả lời: A のほうが 〜です。 " +
        "Nhất trong nhóm: 〜のなかで ... が いちばん 〜です (trong số ..., ... là nhất).",
        "A は B より 〜です = A is more ... than B. A のほうが B より 〜です says the same, stressing A. Ask: A と B と どちらが 〜ですか。 Answer: A のほうが 〜です。 " +
        "The most in a group: 〜のなかで ... が いちばん 〜です (among ..., ... is the most)."
      ),
      examples: [
        { t: "ひこうきはバスよりはやいです。", vi: "Máy bay nhanh hơn xe buýt." },
        { t: "でんしゃのほうがバスよりはやいです。", vi: "Tàu điện nhanh hơn xe buýt." },
        { t: "バスとちかてつとどちらがはやいですか。", vi: "Xe buýt và tàu điện ngầm, cái nào nhanh hơn?" },
        { t: "ちかてつのほうがはやいです。", vi: "Tàu điện ngầm nhanh hơn." },
        { t: "のりもののなかでひこうきがいちばんはやいです。", vi: "Trong các phương tiện, máy bay nhanh nhất." },
        { t: "じてんしゃはくるまよりやすいです。", vi: "Xe đạp rẻ hơn ô tô." },
      ],
      quiz: [
        fill("バスはでんしゃ___おそいです。", "より", ["より", "から", "まで"], ["より nghĩa là \"hơn\" (so với).", "より means \"than\"."]),
        fill("ひこうきの___がはやいです。", "ほう", ["ほう", "なか", "ほか"]),
        mc(["Chọn câu \"Tàu điện nhanh hơn xe buýt\".", "Choose \"The train is faster than the bus\"."], ["でんしゃはバスよりはやいです。", "でんしゃよりバスはやいです。", "バスはでんしゃよりはやいです。"], 0),
        order(["のりもののなかで", "ひこうきが", "いちばん", "はやいです。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chọn cách đi du lịch", "Listening: choosing how to travel"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、りょこうはバスでいきますか。", vi: "Yuki, chuyến du lịch bạn đi bằng xe buýt à?" },
        { who: "B", t: "いいえ、バスはおそいです。しんかんせんのほうがはやいです。", vi: "Không, xe buýt chậm. Tàu cao tốc nhanh hơn." },
        { who: "A", t: "ひこうきとしんかんせんとどちらがはやいですか。", vi: "Máy bay và tàu cao tốc thì cái nào nhanh hơn?" },
        { who: "B", t: "ひこうきのほうがはやいです。でも、しんかんせんのほうがやすいです。", vi: "Máy bay nhanh hơn. Nhưng tàu cao tốc rẻ hơn." },
        { who: "A", t: "じゃ、しんかんせんにしましょう。", vi: "Vậy mình chọn tàu cao tốc nhé." },
        { who: "B", t: "はい。えきできっぷをかいます。", vi: "Ừ. Mình mua vé ở nhà ga." },
        { who: "A", t: "えきはとおいですか。", vi: "Nhà ga có xa không?" },
        { who: "B", t: "いいえ、いえからちかいです。", vi: "Không, gần nhà mình." },
      ],
      quiz: [
        mc(["Vì sao không đi xe buýt?", "Why don't they take the bus?"], ["Vì chậm", "Vì đắt", "Vì xa"], 0),
        mc(["Cái nào nhanh hơn?", "Which is faster?"], ["Máy bay", "Tàu cao tốc", "Xe buýt"], 0),
        mc(["Họ mua vé ở đâu?", "Where do they buy tickets?"], ["Ở nhà ga", "Ở nhà", "Ở sân bay"], 0),
        listen("ひこうきのほうがはやいです。", ["ひこうきのほうがはやいです。", "しんかんせんのほうがやすいです。", "バスはおそいです。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: chọn phương tiện", "Talk to the AI teacher: choosing transport"),
    body: {
      goal: L("So sánh hai phương tiện (nhanh, rẻ, gần) và nói phương tiện nào em thích nhất.", "Compare two kinds of transport (fast, cheap, near) and say which you like best."),
      mustUse: ["より", "のほうが", "どちら", "いちばん"],
      opener: { t: "なつやすみにりょこうします。バスとでんしゃとどちらがいいですか。", vi: "Kỳ nghỉ hè mình đi du lịch. Xe buýt hay tàu điện thì tốt hơn?" },
      persona: "ask-way",
      sit: "flight",
      rubric: [
        { k: "phrases", vi: "Dùng より và のほうが", en: "Uses より and のほうが" },
        { k: "sentences", vi: "Trả lời đủ ý và có lý do", en: "Answers fully with a reason" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: so sánh phương tiện", "Task: compare transport"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu bằng tiếng Nhật so sánh hai phương tiện và nói cái nào nhanh nhất.", "Write 3 to 4 sentences in Japanese comparing two kinds of transport and saying which is the fastest."),
      model: { t: "ひこうきはバスよりはやいです。でも、バスのほうがやすいです。のりもののなかでしんかんせんがいちばんすきです。", vi: "Máy bay nhanh hơn xe buýt. Nhưng xe buýt rẻ hơn. Trong các phương tiện, mình thích tàu cao tốc nhất." },
      rubric: [
        { k: "phrases", vi: "Dùng より hoặc のほうが", en: "Uses より or のほうが" },
        { k: "sentences", vi: "So sánh đúng hai thứ", en: "Compares two things correctly" },
        { k: "fluency", vi: "Câu rõ ràng, dễ hiểu", en: "Clear, easy to understand" },
      ],
    },
  },
  test: [
    mc(["\"ひこうき\" nghĩa là gì?", "What does ひこうき mean?"], ["Máy bay", "Xe buýt", "Tàu điện"], 0),
    mc(["\"とおい\" nghĩa là gì?", "What does とおい mean?"], ["Gần", "Xa", "Chậm"], 1),
    mc(["Vé tàu gọi là gì?", "What is a train ticket called?"], ["きっぷ", "りょこう", "くるま"], 0),
    mc(["Hỏi \"cái nào nhanh hơn\" thế nào?", "How do you ask \"which is faster\"?"], ["どちらがはやいですか。", "なにがはやいですか。", "どこがはやいですか。"], 0),
    fill("バスはひこうき___おそいです。", "より", ["より", "のほう", "から"]),
    fill("ちかてつの___がはやいです。", "ほう", ["ほう", "なか", "より"]),
    fill("のりもののなかでひこうきが___はやいです。", "いちばん", ["いちばん", "すこし", "とても"]),
    fill("バスとくるまと___がはやいですか。", "どちら", ["どちら", "どこ", "だれ"]),
    order(["ひこうきは", "バスより", "はやいです。"]),
    order(["じてんしゃは", "くるまより", "やすいです。"]),
    listen("しんかんせんはとてもはやいです。", ["しんかんせんはとてもはやいです。", "バスはとてもおそいです。", "ひこうきはとてもはやいです。"], 0),
    listen("えきはいえからちかいです。", ["うみはいえからとおいです。", "えきはいえからちかいです。", "えきはあそこです。"], 1),
  ],
});
