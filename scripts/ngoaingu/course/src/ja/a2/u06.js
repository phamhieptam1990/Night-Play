/* Chương 6: Quà tặng và lễ hội (あげる / もらう / くれる) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(6, {
  title: L("Quà tặng và lễ hội", "Gifts and festivals"),
  cando: {
    vi: ["Nói về quà sinh nhật và lễ hội", "Phân biệt あげる, もらう, くれる", "Kể ai tặng ai cái gì"],
    en: ["I can talk about birthday gifts and festivals", "I can tell あげる, もらう and くれる apart", "I can say who gave what to whom"],
  },
  vocab: {
    title: L("Từ vựng: quà và lễ hội", "Vocabulary: gifts and festivals"),
    words: [
      { t: "プレゼント", vi: "quà tặng", ipa: "purezento", ex: "プレゼントをかいます。", exVi: "Mình mua quà tặng." },
      { t: "たんじょうび", vi: "sinh nhật", ipa: "tanjōbi · 誕生日", ex: "あしたはたんじょうびです。", exVi: "Ngày mai là sinh nhật mình." },
      { t: "おまつり", vi: "lễ hội", ipa: "omatsuri · お祭り", ex: "なつのおまつりはたのしいです。", exVi: "Lễ hội mùa hè vui lắm." },
      { t: "はなび", vi: "pháo hoa", ipa: "hanabi · 花火", ex: "はなびはきれいです。", exVi: "Pháo hoa đẹp." },
      { t: "はな", vi: "hoa", ipa: "hana · 花", ex: "このはなはきれいです。", exVi: "Bông hoa này đẹp." },
      { t: "てがみ", vi: "lá thư", ipa: "tegami · 手紙", ex: "ともだちにてがみをかきます。", exVi: "Mình viết thư cho bạn." },
      { t: "おかし", vi: "bánh kẹo", ipa: "okashi · お菓子", ex: "おかしがだいすきです。", exVi: "Mình rất thích bánh kẹo." },
      { t: "おかね", vi: "tiền", ipa: "okane · お金", ex: "おかねがありません。", exVi: "Mình không có tiền." },
      { t: "あげます", vi: "cho, tặng (người khác)", ipa: "agemasu", ex: "ともだちにはなをあげます。", exVi: "Mình tặng hoa cho bạn." },
      { t: "もらいます", vi: "nhận", ipa: "moraimasu", ex: "ともだちにほんをもらいます。", exVi: "Mình nhận sách từ bạn." },
      { t: "くれます", vi: "cho, tặng (mình)", ipa: "kuremasu", ex: "ともだちがほんをくれます。", exVi: "Bạn tặng sách cho mình." },
      { t: "おくります", vi: "gửi", ipa: "okurimasu · 送ります", ex: "いえにてがみをおくります。", exVi: "Mình gửi thư về nhà." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: あげる / もらう / くれる", "Grammar: ageru / morau / kureru"),
    body: {
      point: L("Ba động từ cho và nhận", "Three verbs of giving and receiving"),
      rule: L(
        "あげます: mình (hoặc người này) cho người khác: A は B に C を あげます。 くれます: người khác cho MÌNH: B が わたしに C を くれます。 " +
        "もらいます: nhận từ ai đó: A は B に (hoặc から) C を もらいます。 Cùng một việc, nói theo bên cho (あげます) hay bên nhận (もらいます).",
        "あげます: I (or someone) give to another person: A は B に C を あげます。 くれます: another person gives to ME: B が わたしに C を くれます。 " +
        "もらいます: receive from someone: A は B に (or から) C を もらいます。 The same event can be told from the giver (あげます) or the receiver (もらいます)."
      ),
      examples: [
        { t: "わたしはともだちにはなをあげます。", vi: "Mình tặng hoa cho bạn." },
        { t: "わたしはゆきさんにプレゼントをあげました。", vi: "Mình đã tặng quà cho Yuki." },
        { t: "わたしはおかあさんからおかしをもらいました。", vi: "Mình nhận bánh kẹo từ mẹ." },
        { t: "ゆきさんがわたしにてがみをくれました。", vi: "Yuki đã gửi thư cho mình." },
        { t: "おとうさんはわたしにほんをくれました。", vi: "Bố đã tặng sách cho mình." },
        { t: "ともだちにたんじょうびのプレゼントをもらいました。", vi: "Mình nhận quà sinh nhật từ bạn." },
      ],
      quiz: [
        fill("わたしはともだち___プレゼントをあげます。", "に", ["に", "を", "で"], ["Người nhận quà đi với に.", "The receiver takes に."]),
        fill("おかあさん___おかしをもらいました。", "から", ["から", "を", "と"], ["Nhận từ ai: から (hoặc に).", "Receive from someone: から (or に)."]),
        mc(["Chọn câu \"Yuki tặng thư cho mình\".", "Choose \"Yuki gave me a letter\"."], ["ゆきさんがわたしにてがみをくれました。", "わたしがゆきさんにてがみをくれました。", "ゆきさんにわたしがてがみをあげました。"], 0),
        order(["わたしは", "ともだちに", "はなを", "あげました。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: sinh nhật của Yuki", "Listening: Yuki's birthday"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、たんじょうびおめでとう。プレゼントをあげます。", vi: "Yuki, chúc mừng sinh nhật. Mình tặng bạn quà." },
        { who: "B", t: "ありがとう。なにですか。", vi: "Cảm ơn bạn. Là gì thế?" },
        { who: "A", t: "はなです。きれいですよ。", vi: "Là hoa. Đẹp lắm." },
        { who: "B", t: "うれしいです。わたしもランさんにおかしをあげます。", vi: "Mình vui quá. Mình cũng tặng bánh kẹo cho Lan." },
        { who: "A", t: "ありがとう。おかあさんからはなにをもらいましたか。", vi: "Cảm ơn bạn. Bạn nhận được gì từ mẹ?" },
        { who: "B", t: "おかあさんはわたしにてがみをくれました。", vi: "Mẹ đã tặng mình một lá thư." },
        { who: "A", t: "すてきですね。なつのおまつりにいきませんか。", vi: "Tuyệt quá. Mình đi lễ hội mùa hè không?" },
        { who: "B", t: "いきましょう。はなびをみたいです。", vi: "Đi nào. Mình muốn xem pháo hoa." },
      ],
      quiz: [
        mc(["Lan tặng Yuki cái gì?", "What does Lan give Yuki?"], ["Hoa", "Sách", "Bánh kẹo"], 0),
        mc(["Yuki tặng Lan cái gì?", "What does Yuki give Lan?"], ["Bánh kẹo", "Hoa", "Thư"], 0),
        mc(["Mẹ tặng Yuki cái gì?", "What did Yuki's mother give her?"], ["Một lá thư", "Một bông hoa", "Bánh kẹo"], 0),
        listen("おかあさんはわたしにてがみをくれました。", ["おかあさんはわたしにてがみをくれました。", "わたしはおかあさんにてがみをあげました。", "おかあさんからおかしをもらいました。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tặng quà", "Talk to the AI teacher: giving gifts"),
    body: {
      goal: L("Kể em đã tặng ai cái gì và nhận được gì trong ngày sinh nhật hoặc lễ hội.", "Tell what you gave to whom and what you received on a birthday or at a festival."),
      mustUse: ["あげました", "もらいました", "くれました", "おめでとう"],
      opener: { t: "たんじょうびおめでとう。プレゼントをもらいましたか。", vi: "Chúc mừng sinh nhật. Bạn nhận được quà chưa?" },
      persona: "buddy",
      sit: "gift",
      rubric: [
        { k: "phrases", vi: "Dùng あげる, もらう, くれる đúng chỗ", en: "Uses あげる, もらう and くれる correctly" },
        { k: "sentences", vi: "Dùng đúng trợ từ に / を / から", en: "Uses the particles に / を / から correctly" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: viết về quà sinh nhật", "Task: write about birthday gifts"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu bằng tiếng Nhật: em đã tặng ai cái gì, và ai đã tặng em cái gì.", "Write 3 to 4 sentences in Japanese: what you gave to someone and what someone gave you."),
      model: { t: "わたしはゆきさんにはなをあげました。ゆきさんはわたしにおかしをくれました。おかあさんからてがみをもらいました。", vi: "Mình đã tặng hoa cho Yuki. Yuki đã tặng bánh kẹo cho mình. Mình nhận một lá thư từ mẹ." },
      rubric: [
        { k: "phrases", vi: "Dùng cả あげる và もらう/くれる", en: "Uses both あげる and もらう/くれる" },
        { k: "sentences", vi: "Đúng người cho và người nhận", en: "Giver and receiver are correct" },
        { k: "fluency", vi: "Câu rõ ràng, dễ hiểu", en: "Clear, easy to understand" },
      ],
    },
  },
  test: [
    mc(["\"たんじょうび\" nghĩa là gì?", "What does たんじょうび mean?"], ["Sinh nhật", "Lễ hội", "Quà tặng"], 0),
    mc(["\"はなび\" nghĩa là gì?", "What does はなび mean?"], ["Hoa", "Pháo hoa", "Lá thư"], 1),
    mc(["Ai đó tặng MÌNH một thứ, dùng động từ nào?", "Someone gives YOU something. Which verb?"], ["くれます", "あげます", "おくります"], 0),
    mc(["\"もらいます\" nghĩa là gì?", "What does もらいます mean?"], ["Nhận", "Tặng", "Gửi"], 0),
    fill("わたしはゆきさん___はなをあげました。", "に", ["に", "が", "を"]),
    fill("ゆきさんがわたしにてがみを___。", "くれました", ["くれました", "あげました", "ありました"]),
    fill("おとうさんからほんを___。", "もらいました", ["もらいました", "あげました", "くれます"]),
    fill("ともだちにはな___あげます。", "を", ["を", "に", "は"]),
    order(["ゆきさんが", "わたしに", "おかしを", "くれました。"]),
    order(["おかあさんから", "てがみを", "もらいました。"]),
    listen("ともだちにはなをあげます。", ["ともだちにはなをあげます。", "ともだちにはなをもらいます。", "ともだちがはなをくれます。"], 0),
    listen("なつのおまつりにいきましょう。", ["なつのおまつりにいきましょう。", "はなびをみましょう。", "なつやすみにいきましょう。"], 0),
  ],
});
