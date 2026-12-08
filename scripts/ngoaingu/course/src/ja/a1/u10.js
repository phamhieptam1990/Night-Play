/* Chương 10: Kế hoạch cuối tuần (〜たいです, 〜ませんか, 〜ましょう) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(10, {
  title: L("Kế hoạch cuối tuần", "Weekend plans"),
  cando: {
    vi: ["Nói mình muốn làm gì (〜たいです)", "Rủ bạn cùng đi (〜ませんか) và đáp lại (〜ましょう)", "Nói đi bằng phương tiện nào (で)"],
    en: ["I can say what I want to do (〜たいです)", "I can invite a friend (〜ませんか) and accept (〜ましょう)", "I can say how I travel with で"],
  },
  vocab: {
    title: L("Từ vựng: cuối tuần và vui chơi", "Vocabulary: weekend and fun"),
    words: [
      { t: "しゅうまつ", vi: "cuối tuần", ipa: "shūmatsu · 週末", ex: "しゅうまつはなにをしますか。", exVi: "Cuối tuần bạn làm gì?" },
      { t: "いっしょに", vi: "cùng nhau", ipa: "issho ni · 一緒に", ex: "いっしょにいきましょう。", exVi: "Cùng đi nhé." },
      { t: "えいが", vi: "phim", ipa: "eiga · 映画", ex: "えいがをみます。", exVi: "Mình xem phim." },
      { t: "かいもの", vi: "mua sắm", ipa: "kaimono · 買い物", ex: "かいものにいきます。", exVi: "Mình đi mua sắm." },
      { t: "うみ", vi: "biển", ipa: "umi · 海", ex: "うみでおよぎます。", exVi: "Mình bơi ở biển." },
      { t: "でんしゃ", vi: "tàu điện", ipa: "densha · 電車", ex: "でんしゃでうみにいきます。", exVi: "Mình đi biển bằng tàu điện." },
      { t: "たのしい", vi: "vui", ipa: "tanoshii · 楽しい", ex: "えいがはたのしいです。", exVi: "Xem phim vui lắm." },
      { t: "あいます", vi: "gặp", ipa: "aimasu · 会います", ex: "えきでともだちにあいます。", exVi: "Mình gặp bạn ở nhà ga." },
      { t: "およぎます", vi: "bơi", ipa: "oyogimasu · 泳ぎます", ex: "うみでおよぎます。", exVi: "Mình bơi ở biển." },
      { t: "つくります", vi: "làm, nấu (món ăn)", ipa: "tsukurimasu · 作ります", ex: "にちようびにりょうりをつくります。", exVi: "Chủ nhật mình nấu ăn." },
      { t: "りょうり", vi: "món ăn, nấu ăn", ipa: "ryōri · 料理", ex: "おかあさんのりょうりはおいしいです。", exVi: "Món mẹ nấu rất ngon." },
      { t: "したい", vi: "muốn (làm)", ipa: "shitai · したい", ex: "なにをしたいですか。", exVi: "Bạn muốn làm gì?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜たいです, 〜ませんか, 〜ましょう", "Grammar: ~tai desu, ~masen ka, ~mashō"),
    body: {
      point: L("Nói mong muốn, rủ rê và nhận lời", "Wishes, invitations and acceptance"),
      rule: L(
        "Muốn làm gì: bỏ ます, thêm たいです: いきます → いきたいです (muốn đi); みます → みたいです. Không muốn: いきたくないです. " +
        "Rủ bạn: bỏ ます, thêm ませんか: いっしょにいきませんか (bạn cùng đi không?). Nhận lời / đề nghị: bỏ ます, thêm ましょう: いきましょう (cùng đi nào). " +
        "Phương tiện + で: でんしゃでいきます (đi bằng tàu điện). Hỏi: なにをしますか (làm gì?).",
        "Want to: drop ます, add たいです: いきます → いきたいです (want to go); みます → みたいです. Don't want to: いきたくないです. " +
        "Invite: drop ます, add ませんか: いっしょにいきませんか (won't you come?). Accept / suggest: drop ます, add ましょう: いきましょう (let's go). " +
        "Vehicle + で: でんしゃでいきます (go by train). Ask: なにをしますか (what do you do?)."
      ),
      examples: [
        { t: "うみにいきたいです。", vi: "Mình muốn đi biển." },
        { t: "えいがをみたいです。", vi: "Mình muốn xem phim." },
        { t: "いっしょにかいものにいきませんか。", vi: "Bạn cùng đi mua sắm với mình không?" },
        { t: "はい、いきましょう。", vi: "Vâng, cùng đi nào." },
        { t: "でんしゃでうみにいきます。", vi: "Mình đi biển bằng tàu điện." },
        { t: "うみでおよぎたいです。", vi: "Mình muốn bơi ở biển." },
      ],
      quiz: [
        fill("うみにいき___です。", "たい", ["たい", "ます", "ました"], ["Muốn làm gì: bỏ ます + たい.", "Want to: drop ます + たい."]),
        mc(["\"いきましょう\" nghĩa là gì?", "What does いきましょう mean?"], ["Cùng đi nào", "Mình không đi", "Mình đã đi"], 0),
        mc(["Muốn rủ bạn xem phim cùng, nói gì?", "How do you invite a friend to watch a movie?"], ["いっしょにえいがをみませんか。", "えいがをみました。", "えいがはたのしいです。"], 0),
        order(["いっしょに", "いきましょう。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hẹn đi biển", "Listening: planning a trip to the sea"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、しゅうまつはなにをしますか。", vi: "Yuki, cuối tuần bạn làm gì?" },
        { who: "B", t: "にちようびにうみにいきたいです。", vi: "Chủ nhật mình muốn đi biển." },
        { who: "A", t: "いいですね。たのしいですね。", vi: "Hay quá. Chắc vui lắm." },
        { who: "B", t: "ランさんもいっしょにいきませんか。", vi: "Lan cũng đi cùng mình không?" },
        { who: "A", t: "はい、いきましょう！なんじにあいますか。", vi: "Vâng, đi nào! Mình gặp nhau lúc mấy giờ?" },
        { who: "B", t: "ごぜんくじにえきであいましょう。", vi: "Gặp nhau lúc 9 giờ sáng ở nhà ga nhé." },
        { who: "A", t: "わかりました。でんしゃでいきますか。", vi: "Mình hiểu rồi. Mình đi bằng tàu điện à?" },
        { who: "B", t: "はい、でんしゃでいきます。", vi: "Ừ, mình đi bằng tàu điện." },
      ],
      quiz: [
        mc(["Yuki muốn làm gì vào Chủ nhật?", "What does Yuki want to do on Sunday?"], ["Đi biển", "Xem phim", "Đi mua sắm"], 0),
        mc(["Họ gặp nhau ở đâu?", "Where do they meet?"], ["Ở biển", "Ở nhà ga", "Ở trường"], 1),
        listen("ごぜんくじにえきであいましょう。", ["ごぜんくじにえきであいましょう。", "ごごくじにえきであいましょう。", "ごぜんくじにうみであいましょう。"], 0),
        mc(["Họ đi bằng gì?", "How do they go?"], ["Tàu điện", "Đi bộ", "Xe buýt"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: cuối tuần", "Talk to the AI teacher: the weekend"),
    body: {
      goal: L("Nói cuối tuần em muốn làm gì bằng 〜たいです, rủ bạn đi cùng bằng 〜ませんか và hẹn giờ bằng 〜ましょう.", "Say what you want to do this weekend with 〜たいです, invite the friend with 〜ませんか and set a time with 〜ましょう."),
      mustUse: ["しゅうまつ", "たい", "ませんか", "ましょう"],
      opener: { t: "こんにちは。しゅうまつはなにをしますか。", vi: "Xin chào. Cuối tuần bạn làm gì?" },
      persona: "new-friend",
      sit: "weekend",
      rubric: [
        { k: "phrases", vi: "Dùng 〜たい, 〜ませんか, 〜ましょう", en: "Uses 〜たい, 〜ませんか, 〜ましょう" },
        { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: kế hoạch cuối tuần", "Task: my weekend plan"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: cuối tuần em muốn đi đâu, rủ bạn đi cùng, hẹn giờ và nơi gặp.", "Say 3 to 4 sentences: where you want to go this weekend, invite a friend, then set the time and place to meet."),
      model: { t: "しゅうまつ、うみにいきたいです。いっしょにいきませんか。ごぜんくじにえきであいましょう。", vi: "Cuối tuần mình muốn đi biển. Bạn cùng đi không? Gặp nhau lúc 9 giờ sáng ở nhà ga nhé." },
      rubric: [
        { k: "phrases", vi: "Có 〜たい, 〜ませんか và 〜ましょう", en: "Includes 〜たい, 〜ませんか and 〜ましょう" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"たのしい\" nghĩa là gì?", "What does たのしい mean?"], ["Vui", "Đắt", "Ngon"], 0),
    mc(["\"でんしゃ\" nghĩa là gì?", "What does でんしゃ mean?"], ["Xe buýt", "Tàu điện", "Máy bay"], 1),
    mc(["\"いきたいです\" nghĩa là gì?", "What does いきたいです mean?"], ["Mình muốn đi", "Mình đã đi", "Mình không đi"], 0),
    mc(["Rủ bạn cùng đi, nói gì?", "How do you invite a friend to go together?"], ["いっしょにいきませんか。", "いきました。", "いきません。"], 0),
    fill("えいがをみ___です。（muốn xem）", "たい", ["たい", "ます", "ました"]),
    fill("いっしょにいきません___。", "か", ["か", "よ", "ね"]),
    fill("いっしょにいき___。（Cùng đi nào）", "ましょう", ["ましょう", "ません", "ました"]),
    fill("でんしゃ___うみにいきます。", "で", ["で", "を", "は"]),
    order(["うみに", "いきたいです。"]),
    order(["いっしょに", "いきませんか。"]),
    listen("うみにいきたいです。", ["うみにいきます。", "うみにいきたいです。", "えいがをみたいです。"], 1),
    listen("いっしょにいきましょう。", ["いっしょにいきましょう。", "いっしょにいきませんか。", "いっしょにいきたいです。"], 0),
  ],
});
