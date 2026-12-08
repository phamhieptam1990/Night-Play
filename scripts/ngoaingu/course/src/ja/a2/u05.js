/* Chương 5: Sở thích và trải nghiệm (Vたことがあります) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(5, {
  title: L("Sở thích và trải nghiệm", "Hobbies and experiences"),
  cando: {
    vi: ["Nói về sở thích của mình", "Chia động từ sang dạng た", "Nói mình đã từng (hoặc chưa từng) làm gì bằng 〜たことがあります"],
    en: ["I can talk about my hobbies", "I can form the た-form of verbs", "I can say I have (or have not) done something with 〜たことがあります"],
  },
  vocab: {
    title: L("Từ vựng: sở thích", "Vocabulary: hobbies"),
    words: [
      { t: "しゅみ", vi: "sở thích", ipa: "shumi · 趣味", ex: "わたしのしゅみはしゃしんです。", exVi: "Sở thích của mình là chụp ảnh." },
      { t: "え", vi: "bức tranh", ipa: "e · 絵", ex: "ともだちのえはじょうずです。", exVi: "Tranh của bạn mình vẽ giỏi lắm." },
      { t: "ピアノ", vi: "đàn piano", ipa: "piano", ex: "ピアノはむずかしいです。", exVi: "Đàn piano khó." },
      { t: "ギター", vi: "đàn ghi-ta", ipa: "gitā", ex: "ギターがだいすきです。", exVi: "Mình rất thích đàn ghi-ta." },
      { t: "しゃしん", vi: "bức ảnh", ipa: "shashin · 写真", ex: "このしゃしんはきれいです。", exVi: "Bức ảnh này đẹp." },
      { t: "やま", vi: "núi", ipa: "yama · 山", ex: "やまはたかいです。", exVi: "Núi thì cao." },
      { t: "ふじさん", vi: "núi Phú Sĩ", ipa: "Fuji-san · 富士山", ex: "ふじさんはにほんでいちばんたかいです。", exVi: "Núi Phú Sĩ cao nhất Nhật Bản." },
      { t: "ひきます", vi: "chơi (đàn), kéo", ipa: "hikimasu · 弾きます", ex: "まいにちピアノをひきます。", exVi: "Ngày nào mình cũng chơi piano." },
      { t: "とります", vi: "chụp (ảnh), lấy", ipa: "torimasu · 撮ります", ex: "やまでしゃしんをとります。", exVi: "Mình chụp ảnh ở trên núi." },
      { t: "のぼります", vi: "leo, trèo lên", ipa: "noborimasu · 登ります", ex: "やまにのぼります。", exVi: "Mình leo núi." },
      { t: "いちど", vi: "một lần", ipa: "ichido · 一度", ex: "いちどだけいきました。", exVi: "Mình chỉ đi một lần thôi." },
      { t: "まだ", vi: "vẫn chưa", ipa: "mada", ex: "まだいったことがありません。", exVi: "Mình vẫn chưa từng đi." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: Vたことがあります", "Grammar: V-ta koto ga arimasu"),
    body: {
      point: L("Nói về trải nghiệm đã từng có", "Talking about experiences you have had"),
      rule: L(
        "Dạng た chia giống dạng て, chỉ đổi て→た, で→だ: かいた, よんだ, まった, はなした, たべた, した, きた, いった. " +
        "Vた + ことがあります = đã từng ...: ふじさんにのぼったことがあります。 Phủ định: 〜たことがありません (chưa từng). " +
        "Hỏi: 〜たことがありますか。Trả lời: はい、いちどあります。 / いいえ、まだありません。",
        "The た-form is made like the て-form, with て→た and で→だ: かいた, よんだ, まった, はなした, たべた, した, きた, いった. " +
        "Vた + ことがあります = have done ...: ふじさんにのぼったことがあります。 Negative: 〜たことがありません (never). " +
        "Ask: 〜たことがありますか。Answer: はい、いちどあります。 / いいえ、まだありません。"
      ),
      examples: [
        { t: "ふじさんにのぼったことがあります。", vi: "Mình đã từng leo núi Phú Sĩ." },
        { t: "ピアノをひいたことがありません。", vi: "Mình chưa từng chơi piano." },
        { t: "にほんへいったことがありますか。", vi: "Bạn đã từng đến Nhật Bản chưa?" },
        { t: "はい、いちどあります。", vi: "Rồi, mình đi một lần." },
        { t: "いいえ、まだありません。", vi: "Chưa, mình vẫn chưa đi." },
        { t: "すしをたべたことがあります。", vi: "Mình đã từng ăn sushi." },
      ],
      quiz: [
        fill("ふじさんにのぼった___があります。", "こと", ["こと", "もの", "ところ"], ["Mẫu câu là 〜たことがあります.", "The pattern is 〜たことがあります."]),
        mc(["Dạng た của よみます là gì?", "What is the た-form of よみます?"], ["よんだ", "よんで", "よった"], 0, ["〜みます→〜んだ.", "〜みます→〜んだ."]),
        mc(["Chọn câu \"Mình chưa từng chụp ảnh ở đó\".", "Choose \"I have never taken photos there\"."], ["そこでしゃしんをとったことがありません。", "そこでしゃしんをとることがありません。", "そこでしゃしんをとったことがあります。"], 0),
        order(["ギターを", "ひいた", "ことが", "あります。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về sở thích", "Listening: talking about hobbies"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、しゅみはなんですか。", vi: "Yuki, sở thích của bạn là gì?" },
        { who: "B", t: "しゅみはしゃしんです。やまのしゃしんをとります。", vi: "Sở thích của mình là chụp ảnh. Mình chụp ảnh núi." },
        { who: "A", t: "ふじさんにのぼったことがありますか。", vi: "Bạn đã từng leo núi Phú Sĩ chưa?" },
        { who: "B", t: "はい、いちどあります。とてもたかかったです。", vi: "Rồi, mình đi một lần. Cao lắm." },
        { who: "B", t: "ランさんはのぼったことがありますか。", vi: "Lan đã từng leo chưa?" },
        { who: "A", t: "わたしはまだありません。でも、のぼりたいです。", vi: "Mình vẫn chưa. Nhưng mình muốn leo." },
        { who: "A", t: "ゆきさんはピアノをひいたことがありますか。", vi: "Yuki đã từng chơi piano chưa?" },
        { who: "B", t: "はい、ありますよ。ギターもひきます。", vi: "Rồi chứ. Mình cũng chơi ghi-ta nữa." },
      ],
      quiz: [
        mc(["Sở thích của Yuki là gì?", "What is Yuki's hobby?"], ["Chụp ảnh", "Vẽ tranh", "Chơi đàn"], 0),
        mc(["Yuki đã leo núi Phú Sĩ chưa?", "Has Yuki climbed Mt. Fuji?"], ["Rồi, một lần", "Chưa", "Rồi, hai lần"], 0),
        mc(["Lan đã leo núi Phú Sĩ chưa?", "Has Lan climbed Mt. Fuji?"], ["Rồi", "Chưa, nhưng muốn leo", "Không muốn leo"], 1),
        listen("ふじさんにのぼったことがありますか。", ["ふじさんにのぼったことがありますか。", "ふじさんにのぼりたいですか。", "ふじさんはたかいですか。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: sở thích", "Talk to the AI teacher: hobbies"),
    body: {
      goal: L("Nói sở thích của em và hỏi/kể những điều đã từng làm bằng 〜たことがあります.", "Say your hobby and ask or tell about things you have done with 〜たことがあります."),
      mustUse: ["しゅみ", "たことがあります", "いちど", "まだ"],
      opener: { t: "こんにちは。しゅみはなんですか。ふじさんにのぼったことがありますか。", vi: "Xin chào. Sở thích của bạn là gì? Bạn đã từng leo núi Phú Sĩ chưa?" },
      persona: "new-friend",
      sit: "weekend",
      rubric: [
        { k: "phrases", vi: "Dùng 〜たことがあります", en: "Uses 〜たことがあります" },
        { k: "sentences", vi: "Chia dạng た đúng", en: "Forms the た-form correctly" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: kể về trải nghiệm", "Task: tell about your experiences"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: sở thích của em, một điều em đã từng làm, một điều em chưa từng làm.", "Say 3 to 4 sentences: your hobby, something you have done and something you have never done."),
      model: { t: "わたしのしゅみはしゃしんです。ふじさんにのぼったことがあります。ピアノをひいたことはまだありません。", vi: "Sở thích của mình là chụp ảnh. Mình đã từng leo núi Phú Sĩ. Mình vẫn chưa từng chơi piano." },
      rubric: [
        { k: "phrases", vi: "Có sở thích và hai trải nghiệm", en: "Includes a hobby and two experiences" },
        { k: "sentences", vi: "Dùng đúng 〜たことがあります/ありません", en: "Uses 〜たことがあります/ありません correctly" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"しゅみ\" nghĩa là gì?", "What does しゅみ mean?"], ["Sở thích", "Bức ảnh", "Một lần"], 0),
    mc(["\"やま\" nghĩa là gì?", "What does やま mean?"], ["Biển", "Núi", "Sông"], 1),
    mc(["Dạng た của たべます là gì?", "What is the た-form of たべます?"], ["たべた", "たべだ", "たべって"], 0),
    mc(["Dạng た của かきます là gì?", "What is the た-form of かきます?"], ["かった", "かいた", "かんだ"], 1),
    fill("ふじさんにのぼった___があります。", "こと", ["こと", "もの", "ため"]),
    fill("ピアノをひいたことが___。", "ありません", ["ありません", "います", "できません"]),
    fill("にほんへいったことがありますか。いいえ、___ありません。", "まだ", ["まだ", "もう", "いつも"]),
    fill("やまでしゃしんを___ます。", "とり", ["とり", "とっ", "とる"]),
    order(["すしを", "たべた", "ことが", "あります。"]),
    order(["ギターを", "ひいた", "ことが", "ありません。"]),
    listen("いちどだけあります。", ["いちどだけあります。", "まだありません。", "いつもあります。"], 0),
    listen("しゅみはしゃしんです。", ["しゅみはえです。", "しゅみはしゃしんです。", "しゅみはピアノです。"], 1),
  ],
});
