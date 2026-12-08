/* Chương 2: Thời tiết và bốn mùa (tính từ thì quá khứ và phủ định) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(2, {
  title: L("Thời tiết và bốn mùa", "Weather and seasons"),
  cando: {
    vi: ["Nói về thời tiết và bốn mùa", "Nói hôm qua trời thế nào (thì quá khứ)", "Dùng dạng phủ định của tính từ và danh từ"],
    en: ["I can talk about the weather and the four seasons", "I can say what the weather was like yesterday", "I can use the negative of adjectives and nouns"],
  },
  vocab: {
    title: L("Từ vựng: thời tiết và mùa", "Vocabulary: weather and seasons"),
    words: [
      { t: "てんき", vi: "thời tiết", ipa: "tenki · 天気", ex: "きょうはいいてんきです。", exVi: "Hôm nay thời tiết đẹp." },
      { t: "はる", vi: "mùa xuân", ipa: "haru · 春", ex: "はるはあたたかいです。", exVi: "Mùa xuân thì ấm áp." },
      { t: "なつ", vi: "mùa hè", ipa: "natsu · 夏", ex: "なつはうみにいきます。", exVi: "Mùa hè mình đi biển." },
      { t: "あき", vi: "mùa thu", ipa: "aki · 秋", ex: "あきはすずしいです。", exVi: "Mùa thu thì mát mẻ." },
      { t: "ふゆ", vi: "mùa đông", ipa: "fuyu · 冬", ex: "ふゆはさむいです。", exVi: "Mùa đông thì lạnh." },
      { t: "あつい", vi: "nóng", ipa: "atsui · 暑い", ex: "このへやはあついです。", exVi: "Căn phòng này nóng." },
      { t: "さむい", vi: "lạnh", ipa: "samui · 寒い", ex: "けさはとてもさむいです。", exVi: "Sáng nay rất lạnh." },
      { t: "すずしい", vi: "mát mẻ", ipa: "suzushii · 涼しい", ex: "よるはすずしいです。", exVi: "Buổi tối thì mát." },
      { t: "あたたかい", vi: "ấm áp", ipa: "atatakai · 暖かい", ex: "きょうはあたたかいです。", exVi: "Hôm nay ấm áp." },
      { t: "あめ", vi: "mưa", ipa: "ame · 雨", ex: "あしたはあめです。", exVi: "Ngày mai trời mưa." },
      { t: "ゆき", vi: "tuyết", ipa: "yuki · 雪", ex: "ふゆはゆきがふります。", exVi: "Mùa đông có tuyết rơi." },
      { t: "はれ", vi: "trời nắng", ipa: "hare · 晴れ", ex: "あしたははれです。", exVi: "Ngày mai trời nắng." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: thì quá khứ và phủ định", "Grammar: past tense and negatives"),
    body: {
      point: L("Tính từ い và danh từ ở thì quá khứ", "Past tense of い-adjectives and nouns"),
      rule: L(
        "Tính từ い: bỏ い thêm かったです (あつい→あつかったです = đã nóng). Phủ định: 〜くないです (あつくないです); quá khứ phủ định: 〜くなかったです (あつくなかったです). " +
        "Danh từ và tính từ な: 〜でした (あめでした = đã mưa); phủ định quá khứ: 〜じゃありませんでした. Ngoại lệ: いい→よかったです (đã tốt), いい→よくないです.",
        "い-adjectives: drop い and add かったです (あつい→あつかったです = was hot). Negative: 〜くないです; past negative: 〜くなかったです. " +
        "Nouns and な-adjectives: 〜でした (あめでした = it rained); past negative: 〜じゃありませんでした. Exception: いい→よかったです (was good), いい→よくないです."
      ),
      examples: [
        { t: "きのうはあつかったです。", vi: "Hôm qua trời nóng." },
        { t: "きょうはあつくないです。", vi: "Hôm nay trời không nóng." },
        { t: "きのうはさむくなかったです。", vi: "Hôm qua trời không lạnh." },
        { t: "きのうはあめでした。", vi: "Hôm qua trời mưa." },
        { t: "きのうははれじゃありませんでした。", vi: "Hôm qua trời không nắng." },
        { t: "きのうはてんきがよかったです。", vi: "Hôm qua thời tiết đẹp." },
      ],
      quiz: [
        fill("きのうはさむ___です。", "かった", ["かった", "くない", "でした"], ["Quá khứ của tính từ い: bỏ い thêm かったです.", "Past of an い-adjective: drop い, add かったです."]),
        mc(["Chọn câu \"hôm qua không nóng\".", "Choose \"it wasn't hot yesterday\"."], ["きのうはあつくなかったです。", "きのうはあつかったくないです。", "きのうはあつじゃなかったです。"], 0, ["Quá khứ phủ định: 〜くなかったです.", "Past negative: 〜くなかったです."]),
        order(["きのうは", "あめ", "でした。"]),
        mc(["Quá khứ của いいです là gì?", "What is the past of いいです?"], ["よかったです", "いかったです", "いいでした"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: hôm qua trời thế nào", "Listening: how was the weather yesterday"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、きのうのてんきはどうでしたか。", vi: "Yuki, hôm qua thời tiết thế nào?" },
        { who: "B", t: "あめでした。とてもさむかったです。", vi: "Trời mưa. Lạnh lắm." },
        { who: "A", t: "そうですか。きょうははれですね。", vi: "Vậy à. Hôm nay trời nắng nhỉ." },
        { who: "B", t: "はい、きょうはあたたかいです。きのうはあたたかくなかったです。", vi: "Vâng, hôm nay ấm. Hôm qua thì không ấm." },
        { who: "A", t: "はるはすきですか。", vi: "Bạn có thích mùa xuân không?" },
        { who: "B", t: "はい、あたたかいはるがだいすきです。", vi: "Có, mình rất thích mùa xuân ấm áp." },
        { who: "A", t: "わたしはなつがすきです。きょねんのなつはあつかったです。", vi: "Mình thì thích mùa hè. Mùa hè năm ngoái nóng lắm." },
        { who: "B", t: "でも、たのしかったですね。", vi: "Nhưng mà vui nhỉ." },
      ],
      quiz: [
        mc(["Hôm qua thời tiết thế nào?", "What was the weather yesterday?"], ["Mưa", "Nắng", "Tuyết"], 0),
        mc(["Hôm nay thời tiết thế nào?", "What is the weather today?"], ["Mưa", "Nắng và ấm", "Lạnh"], 1),
        listen("きのうはあたたかくなかったです。", ["きのうはあたたかくなかったです。", "きのうはあたたかかったです。", "きょうはあたたかくないです。"], 0),
        mc(["Lan thích mùa nào?", "Which season does Lan like?"], ["Mùa hè", "Mùa xuân", "Mùa đông"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thời tiết", "Talk to the AI teacher: the weather"),
    body: {
      goal: L("Kể hôm qua và hôm nay trời thế nào, nói mùa em thích bằng thì quá khứ và phủ định.", "Say what the weather was like yesterday and today, and your favourite season, using past and negative forms."),
      mustUse: ["でした", "かったです", "くなかった", "すき"],
      opener: { t: "こんにちは。きのうはあめでしたね。きょうのてんきはどうですか。", vi: "Xin chào. Hôm qua trời mưa nhỉ. Hôm nay thời tiết thế nào?" },
      persona: "rainy-day",
      sit: "walk",
      rubric: [
        { k: "phrases", vi: "Dùng thì quá khứ của tính từ và danh từ", en: "Uses the past tense of adjectives and nouns" },
        { k: "sentences", vi: "Dùng được dạng phủ định (〜くなかった)", en: "Uses negative forms (〜くなかった)" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: viết về thời tiết", "Task: write about the weather"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu bằng tiếng Nhật: hôm qua trời thế nào, hôm nay trời thế nào, và em thích mùa nào.", "Write 3 to 4 sentences in Japanese: the weather yesterday, the weather today, and your favourite season."),
      model: { t: "きのうはあめでした。さむかったです。きょうははれです。わたしはなつがすきです。", vi: "Hôm qua trời mưa. Trời lạnh. Hôm nay trời nắng. Mình thích mùa hè." },
      rubric: [
        { k: "phrases", vi: "Có thời tiết hôm qua và hôm nay", en: "Covers yesterday and today" },
        { k: "sentences", vi: "Dùng đúng thì quá khứ (〜かったです / 〜でした)", en: "Uses the past tense correctly" },
        { k: "fluency", vi: "Câu rõ ràng, dễ hiểu", en: "Clear, easy to understand" },
      ],
    },
  },
  test: [
    mc(["\"ふゆ\" nghĩa là gì?", "What does ふゆ mean?"], ["Mùa đông", "Mùa hè", "Mùa thu"], 0),
    mc(["\"すずしい\" nghĩa là gì?", "What does すずしい mean?"], ["Nóng", "Mát mẻ", "Ấm áp"], 1),
    mc(["Ngày mai trời nắng, nói thế nào?", "Tomorrow will be sunny. How do you say it?"], ["あしたははれです。", "あしたはゆきです。", "あしたはさむいです。"], 0),
    mc(["Quá khứ của さむいです là gì?", "What is the past of さむいです?"], ["さむいでした", "さむかったです", "さむくなかったです"], 1),
    fill("きのうはあつ___です。", "かった", ["かった", "くない", "かっ"]),
    fill("きのうはさむ___なかったです。", "く", ["く", "か", "い"]),
    fill("きのうはあめ___。", "でした", ["でした", "かったです", "です"]),
    fill("きのうははれじゃありません___。", "でした", ["でした", "です", "ます"]),
    order(["きのうは", "さむかった", "です。"]),
    order(["きょうは", "あつく", "ないです。"]),
    listen("きのうはあめでした。", ["きのうはあめでした。", "きょうはあめです。", "きのうははれでした。"], 0),
    listen("ふゆはさむいです。", ["なつはあついです。", "ふゆはさむいです。", "あきはすずしいです。"], 1),
  ],
});
