/* JLPT N3 2: 文法 (〜わけではない, 〜に違いない, 〜ということだ, kèm đoạn văn ngắn) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
const P2 = "新しい店は人気があるに違いない。毎日、店の前に長い列ができているからだ。しかし、味がいいとは限らない。わたしは、人気があるから行くわけではない。";
module.exports = unit(8, {
  title: L("N3 文法: わけではない・に違いない・ということだ (phủ định một phần, suy đoán)", "N3 Grammar: わけではない, に違いない, ということだ"),
  cando: {
    vi: ["Dùng 〜わけではない để phủ định một phần", "Dùng 〜に違いない để khẳng định mạnh theo suy đoán", "Dùng 〜ということだ để nói điều nghe được và 〜とは限らない"],
    en: ["I can partly deny with 〜わけではない", "I can make a strong inference with 〜に違いない", "I can report hearsay with 〜ということだ and say 〜とは限らない"],
  },
  vocab: {
    title: L("Từ vựng: từ nối ý và lập luận N3", "Vocabulary: N3 words for reasoning"),
    words: [
      W("実は", "jitsu wa · じつは", "thật ra", "実は、先月会社をやめました。", "Thật ra tháng trước mình đã nghỉ việc."),
      W("確かに", "tashika ni · たしかに", "đúng là, quả thật", "確かに、この店は安いです。", "Đúng là quán này rẻ."),
      W("当然", "tōzen · とうぜん", "đương nhiên", "毎日練習したから、上手になって当然です。", "Luyện tập mỗi ngày nên giỏi lên là đương nhiên."),
      W("一方", "ippō · いっぽう", "mặt khác", "便利になった一方、問題も増えた。", "Tiện lợi hơn, nhưng mặt khác vấn đề cũng nhiều hơn."),
      W("全体", "zentai · ぜんたい", "toàn thể, nhìn chung", "全体として、結果はよかったです。", "Nhìn chung kết quả tốt."),
      W("特別", "tokubetsu · とくべつ", "đặc biệt", "今日は特別な日です。", "Hôm nay là ngày đặc biệt."),
      W("基本", "kihon · きほん", "cơ bản", "基本を大切にして練習します。", "Mình coi trọng điều cơ bản khi luyện tập."),
      W("条件", "jōken · じょうけん", "điều kiện", "この仕事は条件がよいです。", "Công việc này điều kiện tốt."),
      W("結果", "kekka · けっか", "kết quả", "試験の結果は来週わかります。", "Tuần sau sẽ biết kết quả kỳ thi."),
      W("原因", "gen'in · げんいん", "nguyên nhân", "事故の原因を調べています。", "Họ đang tìm nguyên nhân vụ tai nạn."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: phủ định một phần và suy đoán", "Grammar: partial denial and inference"),
    body: {
      point: L("Mẫu câu: 〜わけではない / 〜に違いない / 〜ということだ / 〜とは限らない", "Patterns: 〜わけではない / 〜に違いない / 〜ということだ / 〜とは限らない"),
      rule: L(
        "〜わけではない: \"không hẳn là\" (phủ định một phần, thường sau một lý do): 嫌いなわけではありません. 〜に違いない: chắc chắn là (suy đoán dựa trên căn cứ): 電気がついているから、彼はいるに違いない. 〜とは限らない: không phải lúc nào cũng: 高いから、いいとは限らない. 〜ということだ: nghe nói (truyền đạt): 来週から値上げするということだ. Câu hỏi 文法 thường cho cả bốn đáp án này, hãy đọc nghĩa cả câu.",
        "〜わけではない: \"it's not that...\" (partial denial, often after a reason): 嫌いなわけではありません. 〜に違いない: must be (inference with evidence): 電気がついているから、彼はいるに違いない. 〜とは限らない: not always: 高いから、いいとは限らない. 〜ということだ: I hear that (reported): 来週から値上げするということだ. Grammar questions often offer all four as options, so read the meaning of the whole sentence."),
      examples: [
        E("甘い物が嫌いなわけではありませんが、あまり食べません。", "Không phải mình ghét đồ ngọt, chỉ là không hay ăn."),
        E("電気がついているから、彼は家にいるに違いない。", "Đèn đang sáng nên chắc chắn anh ấy ở nhà."),
        E("高い物がいいとは限りません。", "Đồ đắt không phải lúc nào cũng tốt."),
        E("来月から電車の料金が上がるということです。", "Nghe nói từ tháng sau giá vé tàu sẽ tăng."),
        E("忙しいわけではないが、今日は行けない。", "Không phải bận, nhưng hôm nay mình không đi được."),
      ],
      quiz: [
        mc(["Chọn mẫu đúng: 「彼は寝ているから、電話に出ない___」", "Which fits 「彼は寝ているから、電話に出ない___」?"], ["に違いない", "わけではない", "とは限らない"], 0),
        fill("日本語が嫌いな___ではありませんが、難しいです。", "わけ", ["わけ", "こと", "もの"]),
        mc(["Đọc: 「" + P2 + "」 Tác giả nghĩ gì?", "Read: 「" + P2 + "」 What does the writer think?"], ["Quán đông chưa chắc ngon", "Quán chắc chắn ngon", "Quán không có khách"], 0),
        order(["高い", "からといって、", "いいとは", "限りません。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về một quán mới", "Listening: discussing a new restaurant"),
    body: {
      dialog: [
        D("A", "駅前に新しいラーメン屋ができましたね。", "Trước ga mới mở quán ramen nhỉ."),
        D("B", "ええ。いつも行列ができているから、おいしいに違いないですよ。", "Ừ. Lúc nào cũng xếp hàng dài nên chắc chắn là ngon."),
        D("A", "でも、人が多いからおいしいとは限らないでしょう。", "Nhưng đông người chưa chắc đã ngon đâu."),
        D("B", "確かにそうですね。友だちは普通だと言っていました。", "Đúng thế nhỉ. Bạn mình nói là bình thường."),
        D("A", "わたしはラーメンが嫌いなわけではないけど、並ぶのは苦手です。", "Mình không ghét ramen, nhưng mình ngại xếp hàng."),
        D("B", "じゃあ、来月、空いてから行きましょう。", "Vậy tháng sau khi vắng rồi mình đi nhé."),
        D("A", "来月から割引があるということですよ。", "Nghe nói từ tháng sau có giảm giá đấy."),
        D("B", "それなら、ちょうどいいですね。", "Vậy thì vừa đúng lúc nhỉ."),
      ],
      quiz: [
        mc(["Vì sao người B nghĩ quán ngon?", "Why does B think the restaurant is good?"], ["Luôn có hàng dài", "Có giảm giá", "Bạn giới thiệu"], 0),
        mc(["Người bạn của B nói quán thế nào?", "What did B's friend say about it?"], ["Bình thường", "Rất ngon", "Rất dở"], 0),
        mc(["Họ định đi khi nào?", "When do they plan to go?"], ["Tháng sau", "Hôm nay", "Tuần trước"], 0),
        listen("おいしいとは限らないでしょう。", ["おいしいとは限らないでしょう。", "おいしいに違いないでしょう。", "おいしいわけではないでしょう。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nêu ý kiến thận trọng", "Talk to the AI teacher: giving a careful opinion"),
    body: {
      goal: L("Bàn về một cửa hàng hoặc sản phẩm nổi tiếng: nêu suy đoán (に違いない), phủ định một phần (わけではない) và nói lại điều nghe được (ということだ).", "Discuss a popular shop or product: infer (に違いない), partly deny (わけではない) and report hearsay (ということだ)."),
      mustUse: ["にちがいない", "わけではない", "ということ", "とはかぎらない"],
      opener: { t: "駅前の新しい店、とても人気がありますね。どう思いますか。", vi: "Quán mới trước ga rất nổi tiếng nhỉ. Bạn nghĩ sao?" },
      persona: "buddy",
      sit: "complaint",
      rubric: R(["Dùng đúng các mẫu câu suy đoán / phủ định một phần", "Uses the inference and partial-denial patterns correctly"], ["Nêu ý kiến có lý do", "Gives an opinion with a reason"], ["Nói tự nhiên, mạch lạc", "Natural, coherent speech"]),
    },
  },
  task: {
    title: L("Bài tập: một lời nhận xét", "Task: a short opinion"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 câu về một thứ nổi tiếng: 1 câu に違いない, 1 câu とは限らない, 1 câu わけではない, 1 câu ということだ.", "Say 4 sentences about something popular: one each with に違いない, とは限らない, わけではない and ということだ."),
      model: { t: "この店は人気があるに違いありません。でも、人気があるからおいしいとは限りません。わたしは行きたくないわけではありません。来月、安くなるということです。", vi: "Quán này chắc chắn nổi tiếng. Nhưng nổi tiếng chưa chắc đã ngon. Không phải mình không muốn đi. Nghe nói tháng sau sẽ rẻ hơn." },
      rubric: R(["Dùng đủ bốn mẫu câu", "Uses all four patterns"], ["Nghĩa của từng mẫu câu đúng", "Each pattern is used with the right meaning"], ["Nói trôi chảy", "Fluent speech"]),
    },
  },
  test: [
    mc(["「確かに」の意味は？ (nghĩa)", "What does 「確かに」 mean?"], ["Đúng là", "Hình như", "Chắc là không"], 0),
    mc(["「原因」の読み方は？ (cách đọc)", "How do you read 「原因」?"], ["げんいん", "げんいい", "はらいん"], 0),
    mc(["「条件」の読み方は？ (cách đọc)", "How do you read 「条件」?"], ["じょうけん", "じょうげん", "ちょうけん"], 0),
    mc(["「結果」の読み方は？ (cách đọc)", "How do you read 「結果」?"], ["けっか", "けつか", "けっき"], 0),
    mc(["Chọn mẫu đúng: 「雨がふっているから、試合は中止に___」", "Which fits 「雨がふっているから、試合は中止に___」?"], ["違いない", "限らない", "ことではない"], 0),
    mc(["Chọn mẫu đúng: 「値段が高い___、品質がいいとは限らない」", "Which fits 「値段が高い___、品質がいいとは限らない」?"], ["からといって", "ように", "ために"], 0),
    fill("彼は嫌いな___ではありませんが、苦手です。", "わけ", ["わけ", "こと", "ほう"]),
    fill("ニュースによると、来年、料金が上がる___です。", "ということ", ["ということ", "ようなこと", "わけ"]),
    mc(["Đọc: 「" + P2 + "」 Vì sao người viết nghĩ quán nổi tiếng?", "Read: 「" + P2 + "」 Why does the writer think the shop is popular?"], ["Vì lúc nào cũng có hàng dài", "Vì giá rẻ", "Vì ở gần ga"], 0),
    order(["彼は", "病気の", "わけでは", "ありません。"]),
    listen("来月から割引があるということです。", ["来月から割引があるということです。", "来月から割引があるに違いありません。", "来月から割引があるとは限りません。"], 0),
    listen("人が多いからおいしいとは限りません。", ["人が多いからおいしいとは限りません。", "人が多いからおいしいに違いありません。", "人が多いのでおいしいわけです。"], 0),
  ],
});
