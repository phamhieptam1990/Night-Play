/* Chương 7: Làm thêm và giúp việc nhà (Vています) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(7, {
  title: L("Làm thêm và giúp việc nhà", "Part-time work and helping at home"),
  cando: {
    vi: ["Nói về việc nhà và việc làm thêm", "Nói đang làm gì bằng 〜ています", "Nói về nơi ở và nơi làm việc"],
    en: ["I can talk about chores and part-time jobs", "I can say what I am doing with 〜ています", "I can say where I live and work"],
  },
  vocab: {
    title: L("Từ vựng: việc nhà và việc làm", "Vocabulary: chores and work"),
    words: [
      { t: "アルバイト", vi: "việc làm thêm", ipa: "arubaito", ex: "にちようびにアルバイトをします。", exVi: "Chủ nhật mình đi làm thêm." },
      { t: "しごと", vi: "công việc", ipa: "shigoto · 仕事", ex: "おとうさんのしごとはいしゃです。", exVi: "Công việc của bố là bác sĩ." },
      { t: "みせ", vi: "cửa hàng, tiệm", ipa: "mise · 店", ex: "このみせはおおきいです。", exVi: "Cửa hàng này to." },
      { t: "そうじ", vi: "dọn dẹp", ipa: "sōji · 掃除", ex: "へやのそうじをします。", exVi: "Mình dọn phòng." },
      { t: "せんたく", vi: "giặt giũ", ipa: "sentaku · 洗濯", ex: "おかあさんはせんたくをします。", exVi: "Mẹ giặt quần áo." },
      { t: "おさら", vi: "cái đĩa, bát đĩa", ipa: "osara · お皿", ex: "テーブルにおさらがたくさんあります。", exVi: "Trên bàn có nhiều đĩa." },
      { t: "ごみ", vi: "rác", ipa: "gomi", ex: "ごみはあそこです。", exVi: "Rác ở đằng kia." },
      { t: "てつだいます", vi: "giúp đỡ", ipa: "tetsudaimasu · 手伝います", ex: "おかあさんをてつだいます。", exVi: "Mình giúp mẹ." },
      { t: "あらいます", vi: "rửa, giặt", ipa: "araimasu · 洗います", ex: "おさらをあらいます。", exVi: "Mình rửa bát đĩa." },
      { t: "はこびます", vi: "mang, vận chuyển", ipa: "hakobimasu · 運びます", ex: "にもつをはこびます。", exVi: "Mình mang hành lý." },
      { t: "はたらきます", vi: "làm việc", ipa: "hatarakimasu · 働きます", ex: "みせではたらきます。", exVi: "Mình làm việc ở cửa hàng." },
      { t: "だします", vi: "đem ra, nộp, đổ (rác)", ipa: "dashimasu · 出します", ex: "あさ、ごみをだします。", exVi: "Buổi sáng mình đổ rác." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: Vています", "Grammar: V-te imasu"),
    body: {
      point: L("Đang làm gì và trạng thái kéo dài", "What you are doing and ongoing states"),
      rule: L(
        "Dạng て + います có hai nghĩa chính. (1) Đang làm: いま、そうじをしています = bây giờ mình đang dọn dẹp. " +
        "(2) Trạng thái hoặc thói quen: みせではたらいています (đang làm ở cửa hàng), とうきょうにすんでいます (sống ở Tokyo). " +
        "Phủ định: 〜ていません (không đang làm / chưa làm). Hỏi: 〜ていますか。",
        "て-form + います has two main meanings. (1) Doing right now: いま、そうじをしています = I am cleaning now. " +
        "(2) A state or habit: みせではたらいています (works at a shop), とうきょうにすんでいます (lives in Tokyo). " +
        "Negative: 〜ていません (is not doing / has not yet). Ask: 〜ていますか。"
      ),
      examples: [
        { t: "いま、へやをそうじしています。", vi: "Bây giờ mình đang dọn phòng." },
        { t: "おかあさんはせんたくをしています。", vi: "Mẹ đang giặt quần áo." },
        { t: "わたしはみせではたらいています。", vi: "Mình đang làm việc ở một cửa hàng." },
        { t: "ゆきさんはとうきょうにすんでいます。", vi: "Yuki sống ở Tokyo." },
        { t: "おさらをあらっていますか。", vi: "Bạn đang rửa bát đĩa à?" },
        { t: "いいえ、まだあらっていません。", vi: "Không, mình vẫn chưa rửa." },
      ],
      quiz: [
        fill("いま、そうじを___います。", "して", ["して", "した", "する"], ["Đang làm: dạng て + います.", "Doing now: て-form + います."]),
        mc(["Dạng て của はたらきます là gì?", "What is the て-form of はたらきます?"], ["はたらいて", "はたらって", "はたらんで"], 0),
        mc(["Chọn câu \"Mẹ đang giặt quần áo\".", "Choose \"Mother is doing the laundry\"."], ["おかあさんはせんたくをしています。", "おかあさんはせんたくをしました。", "おかあさんはせんたくをします。"], 0),
        order(["いま", "ごみを", "だして", "います。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: gọi điện hỏi thăm", "Listening: a phone call"),
    body: {
      dialog: [
        { who: "A", t: "もしもし、ゆきさん。いまなにをしていますか。", vi: "A lô, Yuki. Bây giờ bạn đang làm gì thế?" },
        { who: "B", t: "おさらをあらっています。", vi: "Mình đang rửa bát đĩa." },
        { who: "A", t: "おかあさんをてつだっていますか。", vi: "Bạn đang giúp mẹ à?" },
        { who: "B", t: "はい。それから、ごみもだします。", vi: "Ừ. Rồi mình còn đi đổ rác nữa." },
        { who: "A", t: "えらいですね。わたしはみせではたらいています。", vi: "Giỏi quá. Mình thì đang làm ở một cửa hàng." },
        { who: "B", t: "アルバイトですか。なんのみせですか。", vi: "Làm thêm à? Cửa hàng gì thế?" },
        { who: "A", t: "パンのみせです。にもつもはこびます。", vi: "Tiệm bánh mì. Mình còn mang hàng nữa." },
        { who: "B", t: "たいへんですね。がんばってください。", vi: "Vất vả nhỉ. Cố lên nhé." },
      ],
      quiz: [
        mc(["Yuki đang làm gì?", "What is Yuki doing?"], ["Rửa bát đĩa", "Giặt quần áo", "Dọn phòng"], 0),
        mc(["Lan làm việc ở đâu?", "Where does Lan work?"], ["Tiệm bánh mì", "Siêu thị", "Thư viện"], 0),
        mc(["Ngoài rửa bát, Yuki còn làm gì?", "What else does Yuki do?"], ["Đổ rác", "Nấu ăn", "Mua sắm"], 0),
        listen("おさらをあらっています。", ["おさらをあらっています。", "おさらをあらいました。", "おかあさんをてつだっています。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: việc nhà", "Talk to the AI teacher: chores"),
    body: {
      goal: L("Nói bây giờ em đang làm gì, em giúp việc nhà gì và nơi em sống.", "Say what you are doing now, which chores you help with and where you live."),
      mustUse: ["ています", "てつだい", "そうじ", "アルバイト"],
      opener: { t: "もしもし。いまなにをしていますか。", vi: "A lô. Bây giờ bạn đang làm gì thế?" },
      persona: "buddy",
      sit: "colleague",
      rubric: [
        { k: "phrases", vi: "Dùng 〜ています cho việc đang làm", en: "Uses 〜ています for what you are doing" },
        { k: "sentences", vi: "Chia dạng て đúng", en: "Forms the て-form correctly" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: giúp việc nhà", "Task: helping at home"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em đang làm gì, em giúp bố mẹ việc gì, và bố mẹ em làm nghề gì.", "Say 3 to 4 sentences: what you are doing, how you help your parents and what they do for work."),
      model: { t: "いま、へやをそうじしています。まいにちおさらをあらいます。おとうさんはみせではたらいています。", vi: "Bây giờ mình đang dọn phòng. Ngày nào mình cũng rửa bát đĩa. Bố mình làm việc ở một cửa hàng." },
      rubric: [
        { k: "phrases", vi: "Dùng 〜ています ít nhất hai lần", en: "Uses 〜ています at least twice" },
        { k: "sentences", vi: "Dạng て chia đúng", en: "て-forms are correct" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"そうじ\" nghĩa là gì?", "What does そうじ mean?"], ["Dọn dẹp", "Giặt giũ", "Làm thêm"], 0),
    mc(["\"はたらきます\" nghĩa là gì?", "What does はたらきます mean?"], ["Nghỉ ngơi", "Làm việc", "Giúp đỡ"], 1),
    mc(["Dạng て của あらいます là gì?", "What is the て-form of あらいます?"], ["あらって", "あらいて", "あらんで"], 0),
    mc(["\"Đang rửa bát\" nói thế nào?", "How do you say \"I am washing the dishes\"?"], ["おさらをあらっています。", "おさらをあらいます。", "おさらをあらいました。"], 0),
    fill("いま、おさらをあらって___。", "います", ["います", "ください", "ありません"]),
    fill("おかあさんは、せんたくを___います。", "して", ["して", "した", "しない"]),
    fill("ゆきさんはとうきょうに___います。", "すんで", ["すんで", "すんだ", "すって"]),
    fill("まだあらって___。", "いません", ["いません", "ください", "います"]),
    order(["みせで", "はたらいて", "います。"]),
    order(["いま", "そうじを", "して", "います。"]),
    listen("ごみをだします。", ["ごみをだします。", "おさらをあらいます。", "せんたくをします。"], 0),
    listen("みせではたらいています。", ["みせではたらいています。", "いえをそうじしています。", "みせでおかしをかいます。"], 0),
  ],
});
