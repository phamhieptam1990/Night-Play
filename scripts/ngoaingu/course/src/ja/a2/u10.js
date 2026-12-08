/* Chương 10: Kế hoạch tương lai (つもりです / ようとおもいます) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(10, {
  title: L("Kế hoạch tương lai", "Future plans"),
  cando: {
    vi: ["Nói về kế hoạch và ước mơ của mình", "Dùng 〜つもりです để nói dự định", "Dùng 〜ようと思います để nói mình đang nghĩ sẽ làm gì"],
    en: ["I can talk about my plans and dreams", "I can say what I intend to do with 〜つもりです", "I can say what I am thinking of doing with 〜ようとおもいます"],
  },
  vocab: {
    title: L("Từ vựng: kế hoạch và ước mơ", "Vocabulary: plans and dreams"),
    words: [
      { t: "しょうらい", vi: "tương lai", ipa: "shōrai · 将来", ex: "しょうらいのゆめはなんですか。", exVi: "Ước mơ tương lai của bạn là gì?" },
      { t: "ゆめ", vi: "ước mơ, giấc mơ", ipa: "yume · 夢", ex: "わたしのゆめはパイロットです。", exVi: "Ước mơ của mình là làm phi công." },
      { t: "らいねん", vi: "năm sau", ipa: "rainen · 来年", ex: "らいねんにほんにいきます。", exVi: "Năm sau mình đi Nhật." },
      { t: "らいしゅう", vi: "tuần sau", ipa: "raishū · 来週", ex: "らいしゅうしけんがあります。", exVi: "Tuần sau có bài kiểm tra." },
      { t: "なつやすみ", vi: "kỳ nghỉ hè", ipa: "natsuyasumi · 夏休み", ex: "なつやすみにうみへいきます。", exVi: "Kỳ nghỉ hè mình đi biển." },
      { t: "だいがく", vi: "đại học", ipa: "daigaku · 大学", ex: "だいがくでべんきょうします。", exVi: "Mình sẽ học ở đại học." },
      { t: "けいかく", vi: "kế hoạch", ipa: "keikaku · 計画", ex: "なつやすみのけいかくはたのしいです。", exVi: "Kế hoạch kỳ nghỉ hè vui lắm." },
      { t: "パイロット", vi: "phi công", ipa: "pairotto", ex: "パイロットになりたいです。", exVi: "Mình muốn trở thành phi công." },
      { t: "せんしゅ", vi: "vận động viên", ipa: "senshu · 選手", ex: "サッカーのせんしゅになりたいです。", exVi: "Mình muốn làm cầu thủ bóng đá." },
      { t: "かんがえます", vi: "suy nghĩ", ipa: "kangaemasu · 考えます", ex: "ゆっくりかんがえます。", exVi: "Mình nghĩ thật kỹ." },
      { t: "きめます", vi: "quyết định", ipa: "kimemasu · 決めます", ex: "あしたのけいかくをきめます。", exVi: "Mình quyết định kế hoạch cho ngày mai." },
      { t: "がんばります", vi: "cố gắng", ipa: "ganbarimasu · 頑張ります", ex: "しけんをがんばります。", exVi: "Mình sẽ cố gắng cho kỳ thi." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜つもりです / 〜ようとおもいます", "Grammar: tsumori desu / yō to omoimasu"),
    body: {
      point: L("Nói về dự định trong tương lai", "Talking about future intentions"),
      rule: L(
        "Vる + つもりです = định làm ... (đã khá chắc chắn). Phủ định: Vない + つもりです (định không làm). " +
        "Vようとおもいます = nghĩ là sẽ ... (còn đang suy nghĩ). Dạng ý chí: nhóm 2 たべる→たべよう; nhóm 1 đổi u→o + う: いく→いこう, のむ→のもう, あう→あおう, あそぶ→あそぼう; " +
        "する→しよう, くる→こよう.",
        "Vる + つもりです = I intend to ... (fairly firm). Negative: Vない + つもりです (I intend not to). " +
        "Vようとおもいます = I am thinking of ... (still deciding). Volitional form: group 2 たべる→たべよう; group 1 changes u→o + う: いく→いこう, のむ→のもう, あう→あおう, あそぶ→あそぼう; " +
        "する→しよう, くる→こよう."
      ),
      examples: [
        { t: "らいねんにほんにいくつもりです。", vi: "Năm sau mình định đi Nhật." },
        { t: "なつやすみにうみでおよぐつもりです。", vi: "Kỳ nghỉ hè mình định bơi ở biển." },
        { t: "しょうらい、パイロットになるつもりです。", vi: "Sau này mình định làm phi công." },
        { t: "あしたはどこにもいかないつもりです。", vi: "Ngày mai mình định không đi đâu cả." },
        { t: "なつやすみにやまにのぼろうとおもいます。", vi: "Kỳ nghỉ hè mình nghĩ sẽ đi leo núi." },
        { t: "らいしゅうともだちにあおうとおもいます。", vi: "Tuần sau mình nghĩ sẽ gặp bạn." },
      ],
      quiz: [
        fill("らいねんにほんにいく___です。", "つもり", ["つもり", "ところ", "はず"], ["Vる + つもりです = định làm.", "Vる + つもりです = intend to."]),
        mc(["Dạng ý chí của いく là gì?", "What is the volitional form of いく?"], ["いこう", "いくう", "いきよう"], 0, ["Nhóm 1: đổi く→こう.", "Group 1: く→こう."]),
        mc(["Chọn câu \"Mình định không đi\".", "Choose \"I intend not to go\"."], ["いかないつもりです。", "いくないつもりです。", "いきないつもりです。"], 0),
        order(["なつやすみに", "やまに", "のぼろうと", "おもいます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kế hoạch kỳ nghỉ hè", "Listening: summer vacation plans"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、なつやすみにどこかへいきますか。", vi: "Yuki, kỳ nghỉ hè bạn có đi đâu không?" },
        { who: "B", t: "はい、うみへいくつもりです。ランさんは？", vi: "Có, mình định đi biển. Còn Lan?" },
        { who: "A", t: "わたしはおばあさんのいえにいこうとおもいます。", vi: "Mình nghĩ sẽ về nhà bà." },
        { who: "B", t: "いいですね。しょうらいのゆめはなんですか。", vi: "Thích nhỉ. Ước mơ tương lai của bạn là gì?" },
        { who: "A", t: "パイロットになるつもりです。", vi: "Mình định làm phi công." },
        { who: "B", t: "すごいですね。わたしはまだきめていません。", vi: "Giỏi quá. Mình thì vẫn chưa quyết định." },
        { who: "A", t: "ゆっくりかんがえてください。", vi: "Bạn cứ nghĩ thật kỹ nhé." },
        { who: "B", t: "ありがとう。がんばります。", vi: "Cảm ơn bạn. Mình sẽ cố gắng." },
      ],
      quiz: [
        mc(["Yuki định làm gì vào kỳ nghỉ hè?", "What does Yuki plan to do this summer?"], ["Đi biển", "Về nhà bà", "Leo núi"], 0),
        mc(["Ước mơ của Lan là gì?", "What is Lan's dream?"], ["Phi công", "Cầu thủ", "Bác sĩ"], 0),
        mc(["Yuki đã quyết định ước mơ chưa?", "Has Yuki decided on a dream?"], ["Chưa", "Rồi", "Rồi, làm cầu thủ"], 0),
        listen("しょうらい、パイロットになるつもりです。", ["しょうらい、パイロットになるつもりです。", "しょうらい、せんしゅになるつもりです。", "らいねん、パイロットになりたいです。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch của em", "Talk to the AI teacher: your plans"),
    body: {
      goal: L("Nói kế hoạch kỳ nghỉ hè, năm sau và ước mơ tương lai bằng 〜つもりです và 〜ようとおもいます.", "Talk about your summer, next year and your dream using 〜つもりです and 〜ようとおもいます."),
      mustUse: ["つもりです", "ようとおもいます", "しょうらい", "らいねん"],
      opener: { t: "なつやすみのけいかくはありますか。しょうらいのゆめはなんですか。", vi: "Bạn có kế hoạch cho kỳ nghỉ hè chưa? Ước mơ tương lai của bạn là gì?" },
      persona: "buddy",
      sit: "invite",
      rubric: [
        { k: "phrases", vi: "Dùng 〜つもりです hoặc 〜ようとおもいます", en: "Uses 〜つもりです or 〜ようとおもいます" },
        { k: "sentences", vi: "Chia dạng từ điển và dạng ý chí đúng", en: "Forms dictionary and volitional forms correctly" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: viết về kế hoạch của em", "Task: write about your plans"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu bằng tiếng Nhật: kế hoạch kỳ nghỉ hè, kế hoạch năm sau và ước mơ của em.", "Write 3 to 4 sentences in Japanese: your summer plan, a plan for next year and your dream."),
      model: { t: "なつやすみにうみへいくつもりです。らいねんにほんにいこうとおもいます。しょうらい、せんしゅになりたいです。", vi: "Kỳ nghỉ hè mình định đi biển. Năm sau mình nghĩ sẽ đi Nhật. Sau này mình muốn làm vận động viên." },
      rubric: [
        { k: "phrases", vi: "Dùng 〜つもりです và 〜ようとおもいます", en: "Uses 〜つもりです and 〜ようとおもいます" },
        { k: "sentences", vi: "Chia động từ đúng", en: "Verbs are conjugated correctly" },
        { k: "fluency", vi: "Câu rõ ràng, dễ hiểu", en: "Clear, easy to understand" },
      ],
    },
  },
  test: [
    mc(["\"しょうらい\" nghĩa là gì?", "What does しょうらい mean?"], ["Tương lai", "Ước mơ", "Kế hoạch"], 0),
    mc(["\"らいしゅう\" nghĩa là gì?", "What does らいしゅう mean?"], ["Năm sau", "Tuần sau", "Tháng sau"], 1),
    mc(["Dạng ý chí của たべる là gì?", "What is the volitional form of たべる?"], ["たべよう", "たべおう", "たべろう"], 0),
    mc(["Dạng ý chí của のむ là gì?", "What is the volitional form of のむ?"], ["のもう", "のむよう", "のみよう"], 0),
    fill("らいねんにほんにいく___です。", "つもり", ["つもり", "ところ", "ため"]),
    fill("なつやすみにうみへいこう___おもいます。", "と", ["と", "を", "に"]),
    fill("あしたはどこにもいか___つもりです。", "ない", ["ない", "ます", "た"]),
    fill("しょうらい、パイロットに___つもりです。", "なる", ["なる", "なった", "なって"]),
    order(["らいねん", "にほんに", "いく", "つもりです。"]),
    order(["ともだちに", "あおうと", "おもいます。"]),
    listen("なつやすみにうみへいくつもりです。", ["なつやすみにうみへいくつもりです。", "らいねんうみへいくつもりです。", "なつやすみにやまへいこうとおもいます。"], 0),
    listen("ゆっくりかんがえてください。", ["ゆっくりかんがえてください。", "ゆっくりきめてください。", "ゆっくりやすんでください。"], 0),
  ],
});
