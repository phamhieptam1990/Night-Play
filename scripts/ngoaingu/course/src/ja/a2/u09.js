/* Chương 9: Miêu tả người (から / ので, とき) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(9, {
  title: L("Miêu tả người", "Describing people"),
  cando: {
    vi: ["Miêu tả ngoại hình và tính cách một người", "Nói lý do bằng 〜ので và 〜から", "Nói \"khi ...\" bằng 〜とき"],
    en: ["I can describe a person's looks and character", "I can give reasons with 〜ので and 〜から", "I can say \"when ...\" with 〜とき"],
  },
  vocab: {
    title: L("Từ vựng: ngoại hình và tính cách", "Vocabulary: looks and character"),
    words: [
      { t: "かお", vi: "khuôn mặt", ipa: "kao · 顔", ex: "かおがまるいです。", exVi: "Khuôn mặt tròn." },
      { t: "め", vi: "mắt", ipa: "me · 目", ex: "めがおおきいです。", exVi: "Mắt to." },
      { t: "かみ", vi: "tóc", ipa: "kami · 髪", ex: "かみがくろいです。", exVi: "Tóc đen." },
      { t: "せ", vi: "chiều cao, vóc dáng", ipa: "se · 背", ex: "せがたかいです。", exVi: "Cao." },
      { t: "ながい", vi: "dài", ipa: "nagai · 長い", ex: "ゆきさんのかみはながいです。", exVi: "Tóc của Yuki dài." },
      { t: "みじかい", vi: "ngắn", ipa: "mijikai · 短い", ex: "わたしのかみはみじかいです。", exVi: "Tóc mình ngắn." },
      { t: "やさしい", vi: "hiền, tốt bụng", ipa: "yasashii · 優しい", ex: "ゆきさんはやさしいです。", exVi: "Yuki hiền lắm." },
      { t: "おもしろい", vi: "thú vị, vui tính", ipa: "omoshiroi · 面白い", ex: "おもしろいせんせいです。", exVi: "Cô giáo vui tính." },
      { t: "しんせつ", vi: "tử tế, chu đáo", ipa: "shinsetsu · 親切", ex: "しんせつなひとです。", exVi: "Là người chu đáo." },
      { t: "げんき", vi: "khoẻ mạnh, hoạt bát", ipa: "genki · 元気", ex: "げんきなこどもです。", exVi: "Là đứa trẻ hoạt bát." },
      { t: "まじめ", vi: "nghiêm túc, chăm chỉ", ipa: "majime · 真面目", ex: "まじめながくせいです。", exVi: "Là học sinh chăm chỉ." },
      { t: "おとなしい", vi: "hiền lành, trầm tính", ipa: "otonashii", ex: "おとなしいねこです。", exVi: "Là chú mèo hiền lành." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜ので / 〜から và 〜とき", "Grammar: node / kara and toki"),
    body: {
      point: L("Nói lý do và nói \"khi ...\"", "Giving reasons and saying \"when ...\""),
      rule: L(
        "Lý do: 〜ので、〜 hoặc 〜から、〜 (vì ... nên ...). Trước ので dùng dạng thường: やさしいので, しんせつなので (tính từ な và danh từ thêm な), ねつがあるので. " +
        "〜から đi sau câu lịch sự được: しけんですから、べんきょうします。 Nói \"khi ...\": 〜とき: ひまなとき (khi rảnh), さびしいとき (khi buồn), ともだちにあうとき (khi gặp bạn).",
        "Reasons: 〜ので、〜 or 〜から、〜 (because ... so ...). Before ので use the plain form: やさしいので, しんせつなので (な-adjectives and nouns take な), ねつがあるので. " +
        "〜から can follow a polite sentence: しけんですから、べんきょうします。 \"When ...\": 〜とき: ひまなとき (when free), さびしいとき (when lonely), ともだちにあうとき (when meeting a friend)."
      ),
      examples: [
        { t: "ゆきさんはやさしいので、だいすきです。", vi: "Yuki hiền nên mình rất quý." },
        { t: "せんせいはしんせつなので、みんながすきです。", vi: "Cô giáo chu đáo nên ai cũng quý." },
        { t: "あしたはしけんですから、いまべんきょうします。", vi: "Mai thi nên bây giờ mình học bài." },
        { t: "ひまなとき、えいがをみます。", vi: "Khi rảnh mình xem phim." },
        { t: "げんきなとき、サッカーをします。", vi: "Khi khoẻ mình chơi bóng đá." },
        { t: "ともだちとあそぶとき、とてもたのしいです。", vi: "Khi chơi với bạn mình rất vui." },
      ],
      quiz: [
        fill("ゆきさんはやさしい___、だいすきです。", "ので", ["ので", "のに", "のを"], ["Lý do dùng ので hoặc から.", "Reasons use ので or から."]),
        fill("しんせつ___ので、すきです。", "な", ["な", "の", "い"], ["Tính từ な + な + ので.", "な-adjective + な + ので."]),
        mc(["Chọn câu \"Mai thi nên mình học bài\".", "Choose \"I have an exam tomorrow, so I study\"."], ["あしたはしけんですから、べんきょうします。", "あしたはしけんですが、からべんきょうします。", "あしたはしけんからです、べんきょうします。"], 0),
        order(["ひまなとき、", "えいがを", "みます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: cô giáo mới", "Listening: the new teacher"),
    body: {
      dialog: [
        { who: "A", t: "あたらしいせんせいはどんなひとですか。", vi: "Cô giáo mới là người thế nào?" },
        { who: "B", t: "せがたかいです。かみはみじかいです。", vi: "Cô cao. Tóc cô ngắn." },
        { who: "A", t: "やさしいですか。", vi: "Cô có hiền không?" },
        { who: "B", t: "はい、とてもやさしいので、みんなすきです。", vi: "Có, cô rất hiền nên ai cũng quý." },
        { who: "A", t: "おもしろいですか。", vi: "Cô có vui tính không?" },
        { who: "B", t: "はい。じゅぎょうのとき、いつもおもしろいはなしをします。", vi: "Có. Trong giờ học cô luôn kể chuyện thú vị." },
        { who: "A", t: "いいですね。わたしのせんせいはまじめですから、すこしこわいです。", vi: "Thích nhỉ. Cô giáo của mình nghiêm túc nên hơi đáng sợ." },
        { who: "B", t: "でも、まじめなせんせいもいいですよ。", vi: "Nhưng cô giáo nghiêm túc cũng tốt mà." },
      ],
      quiz: [
        mc(["Cô giáo mới trông thế nào?", "What does the new teacher look like?"], ["Cao, tóc ngắn", "Thấp, tóc dài", "Cao, tóc dài"], 0),
        mc(["Vì sao ai cũng quý cô?", "Why does everyone like her?"], ["Vì rất hiền", "Vì nghiêm túc", "Vì cao"], 0),
        mc(["Cô giáo của Lan thế nào?", "What is Lan's teacher like?"], ["Nghiêm túc nên hơi đáng sợ", "Vui tính", "Rất hiền"], 0),
        listen("かみはみじかいです。", ["かみはみじかいです。", "かみはながいです。", "せがたかいです。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tả một người bạn", "Talk to the AI teacher: describing a friend"),
    body: {
      goal: L("Tả một người bạn hoặc thầy cô (ngoại hình, tính cách) và nói vì sao em quý người đó.", "Describe a friend or teacher (looks, character) and say why you like them."),
      mustUse: ["やさしい", "ので", "から", "とき"],
      opener: { t: "ゆきさんはあなたのともだちですか。どんなひとですか。", vi: "Yuki là bạn của bạn à? Bạn ấy là người thế nào?" },
      persona: "new-friend",
      sit: "textmeet",
      rubric: [
        { k: "phrases", vi: "Dùng từ tả người và 〜ので/〜から", en: "Uses words for people and 〜ので/〜から" },
        { k: "sentences", vi: "Nói được lý do rõ ràng", en: "Gives a clear reason" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: tả một người bạn", "Task: describe a friend"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: tả ngoại hình một người bạn, tính cách của bạn ấy và vì sao em quý bạn.", "Say 3 to 4 sentences: describe a friend's looks, their character and why you like them."),
      model: { t: "ゆきさんはせがたかいです。かみはながいです。やさしいので、だいすきです。", vi: "Yuki cao. Tóc bạn ấy dài. Bạn ấy hiền nên mình rất quý." },
      rubric: [
        { k: "phrases", vi: "Có ngoại hình, tính cách và lý do", en: "Includes looks, character and a reason" },
        { k: "sentences", vi: "Dùng đúng 〜ので hoặc 〜から", en: "Uses 〜ので or 〜から correctly" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"かみ\" nghĩa là gì?", "What does かみ mean?"], ["Tóc", "Mắt", "Khuôn mặt"], 0),
    mc(["\"やさしい\" nghĩa là gì?", "What does やさしい mean?"], ["Nghiêm túc", "Hiền, tốt bụng", "Cao"], 1),
    mc(["\"ながい\" trái nghĩa với từ nào?", "Which word is the opposite of ながい?"], ["みじかい", "せ", "おとなしい"], 0),
    mc(["\"Khi rảnh\" nói thế nào?", "How do you say \"when I am free\"?"], ["ひまなとき", "ひまなので", "ひまだから"], 0),
    fill("やさしい___、だいすきです。", "ので", ["ので", "とき", "でも"]),
    fill("しんせつ___ので、すきです。", "な", ["な", "の", "い"]),
    fill("あしたはしけんです___、べんきょうします。", "から", ["から", "ので", "とき"]),
    fill("ひまな___、えいがをみます。", "とき", ["とき", "ので", "から"]),
    order(["ゆきさんは", "やさしいので、", "だいすきです。"]),
    order(["げんきなとき、", "サッカーを", "します。"]),
    listen("せんせいはしんせつなので、すきです。", ["せんせいはしんせつなので、すきです。", "せんせいはまじめなので、すきです。", "せんせいはやさしいので、すきです。"], 0),
    listen("めがおおきいです。", ["めがおおきいです。", "かおがまるいです。", "かみがながいです。"], 0),
  ],
});
