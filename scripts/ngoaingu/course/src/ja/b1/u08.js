/* Chương 8: Tin tức và tin đồn (〜そうです, 〜ようです, 〜らしい) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(8, {
  title: L("Tin tức và tin đồn", "News and rumors"),
  cando: {
    vi: ["Nói \"trông có vẻ ...\" bằng 〜そうです", "Truyền đạt lại \"nghe nói ...\" bằng 〜そうです, 〜らしい", "Nói phán đoán từ điều mình quan sát bằng 〜ようです"],
    en: ["I can say \"it looks like ...\" with 〜そうです", "I can pass on \"I heard that ...\" with 〜そうです, 〜らしい", "I can state a judgment from what I observe with 〜ようです"],
  },
  vocab: {
    title: L("Từ vựng: tin tức, thời tiết, thiên tai", "Vocabulary: news, weather and disasters"),
    words: [
      W("ニュース", "nyūsu", "tin tức", "朝のニュースを見ました。", "Mình đã xem tin tức buổi sáng."),
      W("噂", "uwasa · うわさ", "tin đồn", "新しい先生が来るという噂があります。", "Có tin đồn là sắp có thầy cô mới đến."),
      W("新聞", "shinbun · しんぶん", "báo giấy", "父は毎朝、新聞を読みます。", "Bố mình đọc báo mỗi sáng."),
      W("情報", "jōhō · じょうほう", "thông tin", "ネットで情報を調べます。", "Mình tìm thông tin trên mạng."),
      W("天気予報", "tenki yohō · てんきよほう", "dự báo thời tiết", "天気予報によると、明日は雨です。", "Theo dự báo thời tiết, ngày mai có mưa."),
      W("台風", "taifū · たいふう", "bão", "台風が近づいています。", "Bão đang đến gần."),
      W("地震", "jishin · じしん", "động đất", "昨日の夜、地震がありました。", "Tối qua có động đất."),
      W("事故", "jiko · じこ", "tai nạn", "駅の前で事故がありました。", "Có tai nạn trước nhà ga."),
      W("有名", "yūmei · ゆうめい", "nổi tiếng", "この店は有名です。", "Cửa hàng này nổi tiếng."),
      W("人気", "ninki · にんき", "được ưa chuộng", "このゲームは人気があります。", "Trò chơi này đang được ưa chuộng."),
      W("発売", "hatsubai · はつばい", "bán ra, phát hành", "来週、新しい本が発売されます。", "Tuần sau cuốn sách mới sẽ được phát hành."),
      W("話題", "wadai · わだい", "chủ đề bàn tán", "今、このドラマが話題です。", "Hiện giờ bộ phim này đang là chủ đề được bàn tán."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜そうです / 〜ようです / 〜らしい", "Grammar: 〜そうです / 〜ようです / 〜らしい"),
    body: {
      point: L("Nói vẻ bề ngoài, phán đoán và tin nghe được", "Saying appearance, judgment and hearsay"),
      rule: L(
        "〜そうです (vẻ ngoài): bỏ ます / bỏ い của tính từ + そう: おいしそう, 雨が降りそう. Phủ định: おいしくなさそう, よさそう (いい→よさそう). " +
        "〜そうです (nghe nói): thể thường + そうです, hay đi với によると: 明日は雨だそうです. " +
        "〜ようです: phán đoán từ điều mình thấy, nghe: 誰かいるようです. 〜らしい: tin nghe từ người khác, mức chắc chắn thấp hơn: 人気があるらしいです.",
        "〜そうです (appearance): drop ます / the い of an adjective + そう: おいしそう, 雨が降りそう. Negative: おいしくなさそう, よさそう (いい→よさそう). " +
        "〜そうです (hearsay): plain form + そうです, often with によると: 明日は雨だそうです. " +
        "〜ようです: a judgment from what you see or hear: 誰かいるようです. 〜らしい: something heard from others, a bit less certain: 人気があるらしいです."
      ),
      examples: [
        E("このケーキは、おいしそうです。", "Chiếc bánh này trông ngon quá."),
        E("今にも雨が降りそうです。", "Trông trời sắp mưa đến nơi rồi."),
        E("天気予報によると、明日は台風が来るそうです。", "Theo dự báo thời tiết, nghe nói ngày mai có bão."),
        E("新しいスマホが来週発売されるそうです。", "Nghe nói tuần sau điện thoại mới sẽ được bán ra."),
        E("電気がついているので、まだ誰かいるようです。", "Đèn đang sáng nên có vẻ vẫn còn ai đó."),
        E("友達の話では、あの店はとても人気があるらしいです。", "Theo lời bạn mình, hình như quán đó rất được ưa chuộng."),
      ],
      quiz: [
        fill("このケーキはおいし___です。", "そう", ["そう", "よう", "らしい"], ["Vẻ ngoài: bỏ い + そう.", "Appearance: drop い + そう."]),
        mc(["Nói \"Nghe nói ngày mai mưa\" thì dùng câu nào?", "How do you say \"I heard it will rain tomorrow\"?"], ["明日は雨だそうです。", "明日は雨そうです。", "明日は雨ようです。"], 0),
        mc(["「雨が降りそうです」nghĩa là gì?", "What does 「雨が降りそうです」 mean?"], ["Trông có vẻ sắp mưa", "Nghe nói trời đã mưa", "Hôm qua trời mưa"], 0),
        order(["電気が", "ついているので", "誰か", "いるようです。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tin về cơn bão", "Listening: news about the typhoon"),
    body: {
      dialog: [
        D("A", "今朝のニュースを見ましたか。", "Sáng nay bạn xem tin tức chưa?"),
        D("B", "いいえ。何かありましたか。", "Chưa. Có chuyện gì vậy?"),
        D("A", "台風が来るそうです。明日の午後、強い風が吹くと言っていました。", "Nghe nói sắp có bão. Họ bảo chiều mai gió sẽ rất mạnh."),
        D("B", "本当ですか。明日の遠足は、どうなりますか。", "Thật à? Vậy buổi dã ngoại ngày mai sẽ thế nào?"),
        D("A", "噂では、遠足は中止になるらしいです。", "Theo tin đồn thì hình như dã ngoại sẽ bị huỷ."),
        D("B", "そうですか。残念ですね。みんな楽しみにしていました。", "Vậy à. Tiếc quá nhỉ. Ai cũng đã mong chờ."),
        D("A", "空が暗いですね。今にも雨が降りそうです。", "Bầu trời tối quá. Trông như sắp mưa đến nơi."),
        D("B", "早く帰りましょう。", "Mình về sớm thôi."),
      ],
      quiz: [
        mc(["Theo tin tức, sắp có gì?", "According to the news, what is coming?"], ["Động đất", "Bão", "Tuyết"], 1),
        mc(["Theo tin đồn, dã ngoại sẽ thế nào?", "According to the rumor, what will happen to the trip?"], ["Bị huỷ", "Đổi sang ngày khác", "Vẫn đi như cũ"], 0),
        listen("台風が来るそうです。", ["台風が来るそうです。", "台風が来そうです。", "台風が来ました。"], 0),
        mc(["Cuối cùng hai người quyết định làm gì?", "What do they decide to do at the end?"], ["Về nhà sớm", "Đi dã ngoại", "Ở lại trường"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: truyền đạt tin nghe được", "Talk to the AI teacher: passing on what you heard"),
    body: {
      goal: L("Kể lại tin tức hoặc tin đồn em nghe được, dùng 〜そうです, 〜らしい, 〜ようです.", "Tell about news or a rumor you heard, using 〜そうです, 〜らしい, 〜ようです."),
      mustUse: ["そうです", "らしい", "ようです", "によると"],
      opener: { t: "こんにちは。最近、何かおもしろいニュースを聞きましたか。", vi: "Xin chào. Dạo này bạn có nghe tin gì thú vị không?" },
      persona: "buddy",
      sit: "colleague",
      rubric: R(["Dùng đúng 〜そうです, 〜らしい, 〜ようです", "Uses 〜そうです, 〜らしい, 〜ようです correctly"], ["Phân biệt \"nghe nói\" và \"trông có vẻ\"", "Tells \"I heard\" from \"it looks like\""], ["Nói rõ, trôi chảy", "Clear and fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: kể lại một tin tức", "Task: reporting a piece of news"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: một tin tức hoặc tin đồn em nghe được (dùng によると, 〜そうです) và nhận xét của em (〜そうです / 〜ようです).", "Say 3 to 4 sentences: news or a rumor you heard (use によると, 〜そうです) and your own impression (〜そうです / 〜ようです)."),
      model: { t: "天気予報によると、明日は台風が来るそうです。空が暗いので、今にも雨が降りそうです。遠足は中止になるらしいです。", vi: "Theo dự báo thời tiết, nghe nói ngày mai có bão. Trời tối nên trông như sắp mưa. Hình như dã ngoại sẽ bị huỷ." },
      rubric: R(["Dùng によると và 〜そうです (nghe nói)", "Uses によると and 〜そうです (hearsay)"], ["Phân biệt đúng 〜そうです, 〜らしい, 〜ようです", "Distinguishes 〜そうです, 〜らしい, 〜ようです correctly"], ["Nói rõ, không ngắt quãng nhiều", "Clear speech, few pauses"]),
    },
  },
  test: [
    mc(["\"噂\" nghĩa là gì?", "What does 噂 mean?"], ["Tin đồn", "Tai nạn", "Thông tin"], 0),
    mc(["\"地震\" nghĩa là gì?", "What does 地震 mean?"], ["Bão", "Động đất", "Báo giấy"], 1),
    mc(["\"人気\" nghĩa là gì?", "What does 人気 mean?"], ["Nổi tiếng", "Chủ đề bàn tán", "Được ưa chuộng"], 2),
    mc(["「おいしそうです」nghĩa là gì?", "What does 「おいしそうです」 mean?"], ["Trông có vẻ ngon", "Nghe nói ngon", "Đã ăn rồi"], 0),
    mc(["Thể phủ định của 「おいしそう」là gì?", "What is the negative of 「おいしそう」?"], ["おいしそうじゃない", "おいしくなさそう", "おいしなそう"], 1),
    fill("ニュースによると、明日は雨だ___。", "そうです", ["そうです", "ようです", "でしょう"]),
    fill("電気がついているので、誰かいる___です。", "よう", ["よう", "そう", "ため"]),
    fill("この店は、人気があるらし___。", "いです", ["いです", "そうです", "ようです"]),
    order(["明日は", "台風が", "来るそうです。"]),
    order(["今にも", "雨が", "降りそうです。"]),
    listen("天気予報によると、明日は雨だそうです。", ["天気予報によると、明日は雨だそうです。", "天気予報によると、明日は雨そうです。", "天気予報によると、昨日は雨でした。"], 0),
    listen("この本は人気があるらしいです。", ["この本は人気があるらしいです。", "この本は人気がありそうです。", "この本は人気がありません。"], 0),
  ],
});
