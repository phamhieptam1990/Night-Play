/* Chương 5: Một ngày của em (động từ ます形: hiện tại, phủ định, quá khứ) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(5, {
  title: L("Một ngày của em (động từ ます)", "My day (ます verbs)"),
  cando: {
    vi: ["Kể các việc hằng ngày kèm giờ", "Dùng động từ dạng ます, ません, ました", "Dùng を (tân ngữ) và に (giờ, nơi đến)"],
    en: ["I can describe daily routines with times", "I can use the verb forms ます, ません, ました", "I can use を (object) and に (time, destination)"],
  },
  vocab: {
    title: L("Từ vựng: việc hằng ngày", "Vocabulary: daily routine"),
    words: [
      { t: "まいにち", vi: "mỗi ngày", ipa: "mainichi · 毎日", ex: "まいにちべんきょうします。", exVi: "Ngày nào mình cũng học bài." },
      { t: "あさ", vi: "buổi sáng", ipa: "asa · 朝", ex: "あさろくじにおきます。", exVi: "Buổi sáng mình dậy lúc 6 giờ." },
      { t: "よる", vi: "buổi tối, ban đêm", ipa: "yoru · 夜", ex: "よるテレビをみます。", exVi: "Buổi tối mình xem tivi." },
      { t: "おきます", vi: "thức dậy", ipa: "okimasu · 起きます", ex: "あさろくじにおきます。", exVi: "Mình thức dậy lúc 6 giờ sáng." },
      { t: "ねます", vi: "đi ngủ", ipa: "nemasu · 寝ます", ex: "よるくじにねます。", exVi: "Buổi tối mình đi ngủ lúc 9 giờ." },
      { t: "いきます", vi: "đi", ipa: "ikimasu · 行きます", ex: "がっこうにいきます。", exVi: "Mình đi đến trường." },
      { t: "かえります", vi: "về", ipa: "kaerimasu · 帰ります", ex: "さんじにかえります。", exVi: "Mình về lúc 3 giờ." },
      { t: "べんきょうします", vi: "học bài", ipa: "benkyō shimasu · 勉強します", ex: "よるべんきょうします。", exVi: "Buổi tối mình học bài." },
      { t: "あそびます", vi: "chơi", ipa: "asobimasu · 遊びます", ex: "ごごにあそびます。", exVi: "Buổi chiều mình đi chơi." },
      { t: "みます", vi: "xem, nhìn", ipa: "mimasu · 見ます", ex: "テレビをみます。", exVi: "Mình xem tivi." },
      { t: "テレビ", vi: "tivi", ipa: "terebi", ex: "よるテレビをみます。", exVi: "Buổi tối mình xem tivi." },
      { t: "がっこう", vi: "trường học", ipa: "gakkō · 学校", ex: "まいにちがっこうにいきます。", exVi: "Ngày nào mình cũng đến trường." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: động từ ます, ません, ました", "Grammar: ます, ません, ました verbs"),
    body: {
      point: L("Động từ lịch sự: hiện tại, phủ định, quá khứ", "Polite verbs: present, negative, past"),
      rule: L(
        "Động từ đứng CUỐI câu. Hiện tại/tương lai: たべます (ăn). Phủ định: たべません (không ăn). Quá khứ: たべました (đã ăn). Quá khứ phủ định: たべませんでした (đã không ăn). " +
        "Giờ + に: ろくじにおきます. Nơi đến + に: がっこうにいきます. Tân ngữ + を (đọc là o): テレビをみます. Hôm qua = きのう.",
        "The verb comes LAST. Present/future: たべます (eat). Negative: たべません. Past: たべました. Past negative: たべませんでした. " +
        "Time + に: ろくじにおきます. Destination + に: がっこうにいきます. Object + を (read o): テレビをみます. Yesterday = きのう."
      ),
      examples: [
        { t: "まいにちろくじにおきます。", vi: "Ngày nào mình cũng dậy lúc 6 giờ." },
        { t: "あさごはんをたべます。", vi: "Mình ăn sáng." },
        { t: "よるテレビをみます。", vi: "Buổi tối mình xem tivi." },
        { t: "きょうはがっこうにいきます。", vi: "Hôm nay mình đi học." },
        { t: "にちようびはがっこうにいきません。", vi: "Chủ nhật mình không đi học." },
        { t: "きのうはくじにねました。", vi: "Hôm qua mình đi ngủ lúc 9 giờ." },
      ],
      quiz: [
        fill("テレビ___みます。", "を", ["を", "は", "か"], ["を đánh dấu đối tượng của hành động.", "を marks the object of the action."]),
        mc(["Dạng quá khứ của \"たべます\" là gì?", "What is the past form of たべます?"], ["たべました", "たべません", "たべませんでした"], 0),
        mc(["\"Mình không đi học\" nói thế nào?", "How do you say \"I don't go to school\"?"], ["がっこうにいきません。", "がっこうにいきました。", "がっこうにいきます。"], 0),
        order(["まいにち", "ろくじに", "おきます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một ngày của Yuki", "Listening: Yuki's day"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、あさなんじにおきますか。", vi: "Yuki, buổi sáng bạn dậy lúc mấy giờ?" },
        { who: "B", t: "ろくじにおきます。", vi: "Mình dậy lúc 6 giờ." },
        { who: "A", t: "そうですか。なんじにがっこうにいきますか。", vi: "Vậy à. Bạn đi học lúc mấy giờ?" },
        { who: "B", t: "はちじにいきます。", vi: "Mình đi lúc 8 giờ." },
        { who: "A", t: "ごごなんじにかえりますか。", vi: "Buổi chiều bạn về lúc mấy giờ?" },
        { who: "B", t: "さんじにかえります。そして、テレビをみます。", vi: "Mình về lúc 3 giờ. Rồi mình xem tivi." },
        { who: "A", t: "よるなんじにねますか。", vi: "Buổi tối bạn đi ngủ lúc mấy giờ?" },
        { who: "B", t: "くじにねます。", vi: "Mình đi ngủ lúc 9 giờ." },
      ],
      quiz: [
        mc(["Yuki thức dậy lúc mấy giờ?", "What time does Yuki get up?"], ["6 giờ", "7 giờ", "8 giờ"], 0),
        mc(["Yuki về nhà rồi làm gì?", "What does Yuki do after coming home?"], ["Xem tivi", "Học bài", "Đi ngủ"], 0),
        listen("さんじにかえります。", ["さんじにかえります。", "くじにかえります。", "さんじにいきます。"], 0),
        mc(["Yuki đi ngủ lúc mấy giờ?", "What time does Yuki go to bed?"], ["8 giờ", "9 giờ", "10 giờ"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: một ngày của em", "Talk to the AI teacher: your day"),
    body: {
      goal: L("Kể 3 việc em làm mỗi ngày kèm giờ bằng động từ ます, kể một việc hôm qua, rồi hỏi lại bạn kia.", "Tell three things you do each day with times using ます verbs, one thing you did yesterday, then ask back."),
      mustUse: ["まいにち", "ます", "ません", "ました"],
      opener: { t: "こんにちは。まいにちなんじにおきますか。", vi: "Xin chào. Ngày nào bạn cũng dậy lúc mấy giờ?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: [
        { k: "phrases", vi: "Dùng ます, ません hoặc ました", en: "Uses ます, ません or ました" },
        { k: "sentences", vi: "Động từ ở cuối câu, có giờ + に", en: "Verb at the end, time + に" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: một ngày của em", "Task: my day"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: giờ em thức dậy, giờ em đi học, em làm gì buổi tối.", "Say 3 to 4 sentences: when you get up, when you go to school and what you do in the evening."),
      model: { t: "まいにちろくじにおきます。はちじにがっこうにいきます。よるテレビをみます。", vi: "Ngày nào mình cũng dậy lúc 6 giờ. Mình đi học lúc 8 giờ. Buổi tối mình xem tivi." },
      rubric: [
        { k: "phrases", vi: "Có giờ + に và động từ ます", en: "Includes time + に and ます verbs" },
        { k: "sentences", vi: "Động từ ở cuối mỗi câu", en: "Verb at the end of each sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"ねます\" nghĩa là gì?", "What does ねます mean?"], ["Thức dậy", "Đi ngủ", "Đi học"], 1),
    mc(["\"かえります\" nghĩa là gì?", "What does かえります mean?"], ["Về", "Đi", "Xem"], 0),
    mc(["Phủ định của \"いきます\" là gì?", "What is the negative of いきます?"], ["いきません", "いきました", "いきませんでした"], 0),
    mc(["\"Hôm qua mình đã ngủ sớm\" cần dạng nào?", "Which form means \"I slept early yesterday\"?"], ["ねます", "ねました", "ねません"], 1),
    fill("まいにちろくじ___おきます。", "に", ["に", "を", "は"]),
    fill("よるテレビ___みます。", "を", ["を", "に", "か"]),
    fill("あさごはんをたべ___。（đã ăn）", "ました", ["ます", "ました", "ません"]),
    fill("にちようびはがっこうにいき___。", "ません", ["ます", "ました", "ません"]),
    order(["まいにち", "べんきょうします。"]),
    order(["がっこうに", "いきます。"]),
    listen("あさろくじにおきます。", ["あさろくじにおきます。", "あさはちじにおきます。", "よるろくじにおきます。"], 0),
    listen("よるくじにねます。", ["よるくじにねます。", "よるくじにみます。", "あさくじにねます。"], 0),
  ],
});
