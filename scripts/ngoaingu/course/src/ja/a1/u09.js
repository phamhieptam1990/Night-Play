/* Chương 9: Sở thích (〜がすきです / きらいです / だいすきです) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(9, {
  title: L("Em thích gì?", "What do you like?"),
  cando: {
    vi: ["Nói mình thích và không thích gì", "Hỏi bạn thích gì (なにがすきですか)", "Nói mức độ: とても, だいすき"],
    en: ["I can say what I like and dislike", "I can ask what a friend likes (なにがすきですか)", "I can show degree with とても and だいすき"],
  },
  vocab: {
    title: L("Từ vựng: sở thích", "Vocabulary: likes"),
    words: [
      { t: "すき", vi: "thích", ipa: "suki · 好き", ex: "わたしはねこがすきです。", exVi: "Mình thích mèo." },
      { t: "きらい", vi: "ghét, không thích", ipa: "kirai · 嫌い", ex: "わたしはさかながきらいです。", exVi: "Mình không thích cá." },
      { t: "だいすき", vi: "rất thích, yêu thích", ipa: "daisuki · 大好き", ex: "ケーキがだいすきです。", exVi: "Mình rất thích bánh ngọt." },
      { t: "なに", vi: "cái gì", ipa: "nani · 何", ex: "なにがすきですか。", exVi: "Bạn thích gì?" },
      { t: "いぬ", vi: "con chó", ipa: "inu · 犬", ex: "いぬがすきです。", exVi: "Mình thích chó." },
      { t: "ねこ", vi: "con mèo", ipa: "neko · 猫", ex: "ゆきさんはねこがすきです。", exVi: "Yuki thích mèo." },
      { t: "どうぶつ", vi: "động vật", ipa: "dōbutsu · 動物", ex: "どうぶつがすきですか。", exVi: "Bạn có thích động vật không?" },
      { t: "サッカー", vi: "bóng đá", ipa: "sakkā", ex: "サッカーがすきです。", exVi: "Mình thích bóng đá." },
      { t: "おんがく", vi: "âm nhạc", ipa: "ongaku · 音楽", ex: "おんがくがすきです。", exVi: "Mình thích âm nhạc." },
      { t: "りんご", vi: "quả táo", ipa: "ringo", ex: "りんごがすきです。", exVi: "Mình thích táo." },
      { t: "ケーキ", vi: "bánh ngọt", ipa: "kēki", ex: "ケーキがだいすきです。", exVi: "Mình rất thích bánh ngọt." },
      { t: "とても", vi: "rất", ipa: "totemo", ex: "このケーキはとてもおいしいです。", exVi: "Cái bánh này rất ngon." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: Nがすきです / きらいです", "Grammar: N ga suki desu / kirai desu"),
    body: {
      point: L("Nói điều mình thích và không thích", "Saying what you like and dislike"),
      rule: L(
        "Thứ mình thích đi với が: N がすきです (thích N), N がきらいです (không thích N), N がだいすきです (rất thích N). " +
        "Người thích đứng trước với は: わたしはいぬがすきです. Hỏi: なにがすきですか (bạn thích gì?). " +
        "とても = rất, đứng trước すき: とてもすきです. でも = nhưng, đứng đầu câu: でも、ねこはきらいです.",
        "The thing you like goes with が: N がすきです (like N), N がきらいです (dislike N), N がだいすきです (love N). " +
        "The person comes first with は: わたしはいぬがすきです. Ask: なにがすきですか (what do you like?). " +
        "とても = very, before すき: とてもすきです. でも = but, at the start of a sentence: でも、ねこはきらいです."
      ),
      examples: [
        { t: "わたしはいぬがすきです。", vi: "Mình thích chó." },
        { t: "ゆきさんはねこがすきです。", vi: "Yuki thích mèo." },
        { t: "わたしはにくがきらいです。", vi: "Mình không thích thịt." },
        { t: "あなたはなにがすきですか。", vi: "Bạn thích gì?" },
        { t: "サッカーがとてもすきです。", vi: "Mình rất thích bóng đá." },
        { t: "ケーキがだいすきです。", vi: "Mình rất yêu bánh ngọt." },
      ],
      quiz: [
        fill("いぬ___すきです。", "が", ["が", "を", "で"], ["Thứ mình thích đi với が.", "The thing you like goes with が."]),
        mc(["\"きらい\" nghĩa là gì?", "What does きらい mean?"], ["Thích", "Không thích", "Rất ngon"], 1),
        mc(["\"なにがすきですか\" nghĩa là gì?", "What does なにがすきですか mean?"], ["Bạn thích gì?", "Bạn mấy tuổi?", "Bạn ở đâu?"], 0),
        order(["わたしは", "ねこが", "すきです。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hai bạn nói về sở thích", "Listening: two friends talk about likes"),
    body: {
      dialog: [
        { who: "A", t: "ランさん、どうぶつがすきですか。", vi: "Lan, bạn có thích động vật không?" },
        { who: "B", t: "はい、だいすきです。", vi: "Có, mình rất thích." },
        { who: "A", t: "なにがすきですか。", vi: "Bạn thích con gì?" },
        { who: "B", t: "ねこがすきです。いぬもすきです。", vi: "Mình thích mèo. Mình cũng thích chó." },
        { who: "A", t: "わたしはいぬがすきです。でも、ねこはきらいです。", vi: "Mình thích chó. Nhưng mình không thích mèo." },
        { who: "B", t: "そうですか。サッカーはすきですか。", vi: "Vậy à. Bạn có thích bóng đá không?" },
        { who: "A", t: "はい、とてもすきです。", vi: "Có, mình rất thích." },
        { who: "B", t: "わたしもサッカーがすきです。", vi: "Mình cũng thích bóng đá." },
      ],
      quiz: [
        mc(["Lan thích con vật nào?", "Which animals does Lan like?"], ["Mèo và chó", "Chỉ mèo", "Không thích con nào"], 0),
        mc(["Bạn kia không thích gì?", "What does the other friend dislike?"], ["Mèo", "Chó", "Bóng đá"], 0),
        listen("ねこがすきです。", ["いぬがすきです。", "ねこがすきです。", "ねこがきらいです。"], 1),
        mc(["Cả hai bạn đều thích gì?", "What do both friends like?"], ["Bóng đá", "Bánh ngọt", "Âm nhạc"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: em thích gì", "Talk to the AI teacher: what you like"),
    body: {
      goal: L("Nói 2 điều em thích và 1 điều em không thích, rồi hỏi bạn kia thích gì.", "Say two things you like and one you dislike, then ask what the friend likes."),
      mustUse: ["すき", "きらい", "なに", "とても"],
      opener: { t: "こんにちは。ペットのおみせです。どうぶつがすきですか。", vi: "Xin chào. Đây là cửa hàng thú cưng. Bạn có thích động vật không?" },
      persona: "pet-shop",
      sit: "invite",
      rubric: [
        { k: "phrases", vi: "Dùng すき, きらい và なにがすきですか", en: "Uses すき, きらい and なにがすきですか" },
        { k: "sentences", vi: "Dùng が đúng chỗ, câu đầy đủ", en: "Uses が correctly in full sentences" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: sở thích của em", "Task: my likes"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: hai điều em thích, một điều em không thích, và hỏi bạn thích gì.", "Say 3 to 4 sentences: two things you like, one you dislike, then ask what the listener likes."),
      model: { t: "わたしはいぬがすきです。ケーキがだいすきです。にくはきらいです。あなたはなにがすきですか。", vi: "Mình thích chó. Mình rất thích bánh ngọt. Mình không thích thịt. Bạn thích gì?" },
      rubric: [
        { k: "phrases", vi: "Có すき, きらい và なにがすきですか", en: "Includes すき, きらい and なにがすきですか" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"すき\" nghĩa là gì?", "What does すき mean?"], ["Thích", "Ghét", "Đắt"], 0),
    mc(["\"だいすき\" nghĩa là gì?", "What does だいすき mean?"], ["Hơi thích", "Rất thích", "Không thích"], 1),
    mc(["Muốn nói \"Mình thích bóng đá\", nói gì?", "How do you say \"I like soccer\"?"], ["サッカーがすきです。", "サッカーをたべます。", "サッカーはきらいです。"], 0),
    mc(["\"なにがすきですか\" nghĩa là gì?", "What does なにがすきですか mean?"], ["Bạn thích gì?", "Bạn là ai?", "Bao nhiêu tiền?"], 0),
    fill("ねこ___すきです。", "が", ["が", "を", "で"]),
    fill("わたしはケーキが___です。（rất thích）", "だいすき", ["だいすき", "きらい", "おいしい"]),
    fill("あなたは___がすきですか。", "なに", ["なに", "だれ", "どこ"]),
    fill("サッカーが___すきです。（rất）", "とても", ["とても", "ください", "まっすぐ"]),
    order(["いぬが", "すきです。"]),
    order(["あなたは", "なにが", "すきですか。"]),
    listen("サッカーがだいすきです。", ["サッカーがきらいです。", "サッカーがだいすきです。", "おんがくがだいすきです。"], 1),
    listen("わたしはにくがきらいです。", ["わたしはにくがきらいです。", "わたしはにくがすきです。", "わたしはさかながきらいです。"], 0),
  ],
});
