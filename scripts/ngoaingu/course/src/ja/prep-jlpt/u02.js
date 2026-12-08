/* JLPT N5 2: 文法 (trợ từ, thể ます, từ chỉ thời gian) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
module.exports = unit(2, {
  title: L("N5 文法: trợ từ và từ chỉ thời gian", "N5 Grammar: particles and time words"),
  cando: {
    vi: ["Chọn đúng trợ từ は・が・を・に・で・へ・と・から・まで trong câu", "Điền trợ từ vào chỗ trống như dạng bài 文法", "Nói về lịch trong tuần bằng từ chỉ thời gian"],
    en: ["I can choose the right particle: は, が, を, に, で, へ, と, から, まで", "I can fill particle blanks as in grammar questions", "I can talk about a weekly schedule with time words"],
  },
  vocab: {
    title: L("Từ vựng: từ chỉ thời gian", "Vocabulary: time words"),
    words: [
      W("去年", "kyonen · きょねん", "năm ngoái", "去年、日本へ行きました。", "Năm ngoái mình đã đi Nhật."),
      W("今朝", "kesa · けさ", "sáng nay", "今朝は六時に起きました。", "Sáng nay mình dậy lúc 6 giờ."),
      W("夕方", "yūgata · ゆうがた", "chiều tối", "夕方、友だちと散歩します。", "Chiều tối mình đi dạo với bạn."),
      W("毎週", "maishū · まいしゅう", "mỗi tuần", "毎週、日曜日に泳ぎます。", "Mỗi tuần, Chủ Nhật mình đi bơi."),
      W("今月", "kongetsu · こんげつ", "tháng này", "今月は忙しいです。", "Tháng này mình bận."),
      W("来月", "raigetsu · らいげつ", "tháng sau", "来月、国へ帰ります。", "Tháng sau mình về nước."),
      W("先月", "sengetsu · せんげつ", "tháng trước", "先月、引っこしました。", "Tháng trước mình đã chuyển nhà."),
      W("今週", "konshū · こんしゅう", "tuần này", "今週は雨の日が多いです。", "Tuần này có nhiều ngày mưa."),
      W("昼休み", "hiruyasumi · ひるやすみ", "nghỉ trưa", "昼休みは十二時からです。", "Giờ nghỉ trưa bắt đầu từ 12 giờ."),
      W("約束", "yakusoku · やくそく", "cuộc hẹn, lời hứa", "あしたは友だちと約束があります。", "Ngày mai mình có hẹn với bạn."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: trợ từ cơ bản", "Grammar: basic particles"),
    body: {
      point: L("Chọn trợ từ theo vai trò của từ trong câu", "Choosing a particle by the role of the word"),
      rule: L(
        "Dạng bài 文法 hay cho một câu thiếu trợ từ. を: tân ngữ (パンを食べます). に: thời điểm, nơi đến, nơi tồn tại (七時に起きます, 学校に行きます, 部屋に猫がいます). で: nơi diễn ra hành động, phương tiện (図書館で勉強します, バスで行きます). へ: hướng đi. と: cùng với ai. から・まで: từ đâu đến đâu, từ lúc nào đến lúc nào. が: chủ ngữ có thông tin mới hoặc sau 好き・ある・わかる.",
        "Grammar questions often give a sentence with a missing particle. を: object (パンを食べます). に: point in time, destination, place of existence (七時に起きます, 学校に行きます, 部屋に猫がいます). で: place of action, means (図書館で勉強します, バスで行きます). へ: direction. と: together with. から・まで: from-to in place or time. が: subject with new information, or after 好き, ある, わかる."),
      examples: [
        E("毎朝、七時に起きます。", "Sáng nào mình cũng dậy lúc 7 giờ."),
        E("友だちと駅で会います。", "Mình gặp bạn ở ga."),
        E("電車で会社へ行きます。", "Mình đi làm bằng tàu điện."),
        E("九時から五時まではたらきます。", "Mình làm việc từ 9 giờ đến 5 giờ."),
        E("わたしは音楽が好きです。", "Mình thích âm nhạc."),
      ],
      quiz: [
        fill("図書館___本を読みます。(nơi diễn ra hành động)", "で", ["で", "に", "を"]),
        fill("あした、友だち___映画を見ます。(cùng với)", "と", ["と", "が", "へ"]),
        mc(["「七時___起きます」。Trợ từ nào đúng?", "Which particle fits 「七時___起きます」?"], ["に", "で", "を"], 0, ["Thời điểm cụ thể đi với に.", "A specific time takes に."]),
        order(["バスで", "駅まで", "行きます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về lịch trong tuần", "Listening: talking about the week"),
    body: {
      dialog: [
        D("A", "今週の土曜日、ひまですか。", "Thứ Bảy tuần này bạn rảnh không?"),
        D("B", "土曜日は夕方から約束があります。", "Thứ Bảy mình có hẹn từ chiều tối."),
        D("A", "そうですか。じゃあ、日曜日はどうですか。", "Vậy à. Thế Chủ Nhật thì sao?"),
        D("B", "日曜日は午前中、プールで泳ぎます。", "Chủ Nhật buổi sáng mình đi bơi ở hồ bơi."),
        D("A", "午後はどうですか。", "Buổi chiều thì sao?"),
        D("B", "午後は大丈夫です。", "Buổi chiều thì được."),
        D("A", "じゃあ、二時に駅で会いましょう。", "Vậy hẹn 2 giờ gặp ở ga nhé."),
        D("B", "はい、わかりました。", "Vâng, mình hiểu rồi."),
      ],
      quiz: [
        mc(["Thứ Bảy người B bận từ lúc nào?", "From when is B busy on Saturday?"], ["Từ sáng", "Từ chiều tối", "Cả ngày"], 1),
        mc(["Chủ Nhật buổi sáng B làm gì?", "What does B do on Sunday morning?"], ["Đi bơi", "Đi làm", "Ở nhà"], 0),
        mc(["Hai người gặp nhau ở đâu?", "Where will they meet?"], ["Hồ bơi", "Nhà ga", "Công ty"], 1),
        listen("二時に駅で会いましょう。", ["二時に駅で会いましょう。", "三時に駅で会いましょう。", "二時に店で会いましょう。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hẹn gặp", "Talk to the AI teacher: making plans"),
    body: {
      goal: L("Hẹn một người bạn đi chơi cuối tuần: nói ngày, giờ, nơi gặp và làm gì, dùng đủ trợ từ.", "Make weekend plans with a friend: say the day, time, meeting place and activity, using the particles correctly."),
      mustUse: ["にちようび", "いっしょに", "えきで", "に"],
      opener: { t: "こんにちは。今週の週末、いっしょに出かけませんか。", vi: "Xin chào. Cuối tuần này mình cùng đi chơi nhé?" },
      persona: "buddy",
      sit: "weekend",
      rubric: R(["Dùng đúng trợ từ に・で・と・から", "Uses the particles に, で, と and から correctly"], ["Nói đủ ngày, giờ, nơi, việc làm", "Gives day, time, place and activity"], ["Nói rõ, lịch sự", "Clear, polite speech"]),
    },
  },
  task: {
    title: L("Bài tập: kế hoạch cuối tuần", "Task: weekend plan"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 câu về kế hoạch cuối tuần: ngày nào, mấy giờ, với ai, ở đâu, làm gì (đủ に・で・と).", "Say 4 sentences about your weekend plan: which day, what time, with whom, where, what (use に, で and と)."),
      model: { t: "日曜日の二時に、友だちと駅で会います。いっしょに映画を見ます。そのあと、カフェでお茶を飲みます。", vi: "Chủ Nhật lúc 2 giờ, mình gặp bạn ở ga. Cùng nhau xem phim. Sau đó uống trà ở quán cà phê." },
      rubric: R(["Dùng đúng に・で・と", "Uses に, で and と correctly"], ["Câu trọn vẹn có thời gian và nơi chốn", "Complete sentences with time and place"], ["Nói trôi chảy, rõ ràng", "Fluent, clear speech"]),
    },
  },
  test: [
    mc(["「去年」の読み方は？ (cách đọc)", "How do you read 「去年」?"], ["きょねん", "きょうねん", "こねん"], 0),
    mc(["「今朝」の読み方は？ (cách đọc)", "How do you read 「今朝」?"], ["けさ", "いまあさ", "こんちょう"], 0),
    mc(["「夕方」の読み方は？ (cách đọc)", "How do you read 「夕方」?"], ["ゆうがた", "ゆうほう", "せきほう"], 0),
    mc(["「来月」の意味は？ (nghĩa)", "What does 「来月」 mean?"], ["Tháng sau", "Tháng trước", "Năm sau"], 0),
    fill("毎朝、六時___起きます。", "に", ["に", "で", "を"]),
    fill("わたしは、スポーツ___好きです。", "が", ["が", "を", "と"]),
    fill("ここから駅___歩いて十分です。", "まで", ["まで", "から", "より"]),
    fill("パン___食べます。", "を", ["を", "が", "に"]),
    order(["姉と", "公園で", "さんぽします。"]),
    order(["あしたは", "友だちと", "約束があります。"]),
    listen("毎週、日曜日に泳ぎます。", ["毎週、日曜日に泳ぎます。", "毎週、月曜日に泳ぎます。", "毎月、日曜日に泳ぎます。"], 0),
    listen("昼休みは十二時からです。", ["昼休みは十二時からです。", "昼休みは十二時までです。", "昼休みは十一時からです。"], 0),
  ],
});
