/* Chương 3: Gia đình (AのB, だれですか, かぞくは〜にんです) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(3, {
  title: L("Gia đình em", "My family"),
  cando: {
    vi: ["Gọi tên các thành viên trong gia đình", "Nói \"của tôi\" bằng の (わたしの〜)", "Nói gia đình có mấy người và hỏi \"ai vậy?\""],
    en: ["I can name family members", "I can say \"my ...\" with の (わたしの〜)", "I can say how many people are in my family and ask \"who is this?\""],
  },
  vocab: {
    title: L("Từ vựng: gia đình", "Vocabulary: family"),
    words: [
      { t: "かぞく", vi: "gia đình", ipa: "kazoku · 家族", ex: "かぞくはさんにんです。", exVi: "Gia đình mình có 3 người." },
      { t: "おとうさん", vi: "bố", ipa: "otōsan · お父さん", ex: "わたしのおとうさんはせんせいです。", exVi: "Bố mình là giáo viên." },
      { t: "おかあさん", vi: "mẹ", ipa: "okāsan · お母さん", ex: "おかあさんのなまえはハンです。", exVi: "Mẹ mình tên là Hằng." },
      { t: "おにいさん", vi: "anh trai", ipa: "oniisan · お兄さん", ex: "おにいさんはがくせいです。", exVi: "Anh trai mình là học sinh." },
      { t: "おねえさん", vi: "chị gái", ipa: "oneesan · お姉さん", ex: "おねえさんのなまえはユキです。", exVi: "Chị gái mình tên là Yuki." },
      { t: "おとうと", vi: "em trai", ipa: "otōto · 弟", ex: "おとうとはろくさいです。", exVi: "Em trai mình 6 tuổi." },
      { t: "いもうと", vi: "em gái", ipa: "imōto · 妹", ex: "いもうとはごさいです。", exVi: "Em gái mình 5 tuổi." },
      { t: "おじいさん", vi: "ông", ipa: "ojiisan · お祖父さん", ex: "おじいさんのなまえはたなかです。", exVi: "Ông mình tên là Tanaka." },
      { t: "おばあさん", vi: "bà", ipa: "obāsan · お祖母さん", ex: "おばあさんのなまえはハナです。", exVi: "Bà mình tên là Hana." },
      { t: "ひと", vi: "người", ipa: "hito · 人", ex: "あのひとはだれですか。", exVi: "Người kia là ai vậy?" },
      { t: "にん", vi: "người (đếm số người)", ipa: "nin · 人", ex: "かぞくはごにんです。", exVi: "Gia đình mình có 5 người." },
      { t: "だれ", vi: "ai", ipa: "dare · 誰", ex: "このひとはだれですか。", exVi: "Người này là ai vậy?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: AのB, だれ, 〜にん", "Grammar: A no B, dare, ~nin"),
    body: {
      point: L("Nói \"của\" bằng の, hỏi \"ai\" và đếm người", "Saying \"of\" with の, asking \"who\" and counting people"),
      rule: L(
        "の nối hai danh từ, nghĩa là \"của\": わたしのおとうさん (bố của mình). Hỏi ai: だれですか。 この = này, あの = kia: このひと (người này), あのひと (người kia). " +
        "Đếm người: số + にん: さんにん, ごにん. Hỏi: なんにんですか (mấy người?). Riêng 1 người = ひとり, 2 người = ふたり, 4 người = よにん. " +
        "Gọi bố mẹ, anh chị trong nhà và nói về gia đình người khác dùng お〜さん.",
        "の links two nouns and means \"'s / of\": わたしのおとうさん (my father). Ask who: だれですか。 この = this, あの = that: このひと, あのひと. " +
        "Count people: number + にん: さんにん, ごにん. Ask: なんにんですか (how many people?). Irregular: 1 person = ひとり, 2 = ふたり, 4 = よにん. " +
        "お〜さん is used for your own family at home and for other people's family."
      ),
      examples: [
        { t: "わたしのおとうさんはせんせいです。", vi: "Bố mình là giáo viên." },
        { t: "このひとはだれですか。", vi: "Người này là ai vậy?" },
        { t: "わたしのおねえさんです。", vi: "Là chị gái mình." },
        { t: "かぞくはごにんです。", vi: "Gia đình mình có 5 người." },
        { t: "かぞくはなんにんですか。", vi: "Gia đình bạn có mấy người?" },
        { t: "いもうとはごさいです。", vi: "Em gái mình 5 tuổi." },
      ],
      quiz: [
        fill("わたし___おとうさんはせんせいです。", "の", ["の", "を", "も"], ["の nối わたし và おとうさん: \"của mình\".", "の links わたし and おとうさん: \"my\"."]),
        mc(["\"だれですか\" nghĩa là gì?", "What does だれですか mean?"], ["Ai vậy?", "Mấy tuổi?", "Cái gì?"], 0),
        order(["わたしの", "おかあさんは", "せんせい", "です。"]),
        mc(["Hỏi gia đình bạn có mấy người, nói gì?", "How do you ask how many people are in someone's family?"], ["かぞくはなんにんですか。", "かぞくはなんさいですか。", "かぞくはだれですか。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: xem ảnh gia đình", "Listening: a family photo"),
    body: {
      dialog: [
        { who: "A", t: "ゆきさん、このひとはだれですか。", vi: "Yuki, người này là ai vậy?" },
        { who: "B", t: "わたしのおかあさんです。せんせいです。", vi: "Là mẹ mình. Mẹ là giáo viên." },
        { who: "A", t: "あのひともかぞくですか。", vi: "Người kia cũng là gia đình bạn à?" },
        { who: "B", t: "はい、わたしのおにいさんです。がくせいです。", vi: "Vâng, là anh trai mình. Anh là học sinh." },
        { who: "A", t: "ゆきさんのかぞくはなんにんですか。", vi: "Gia đình Yuki có mấy người?" },
        { who: "B", t: "ごにんです。おとうさん、おかあさん、おにいさん、いもうと、わたしです。", vi: "5 người. Bố, mẹ, anh trai, em gái và mình." },
        { who: "A", t: "いもうとはなんさいですか。", vi: "Em gái bạn mấy tuổi?" },
        { who: "B", t: "いもうとはごさいです。", vi: "Em gái mình 5 tuổi." },
      ],
      quiz: [
        mc(["Mẹ của Yuki làm nghề gì?", "What is Yuki's mother?"], ["Giáo viên", "Học sinh", "Bác sĩ"], 0),
        mc(["Gia đình Yuki có mấy người?", "How many people are in Yuki's family?"], ["3", "5", "7"], 1),
        listen("いもうとはごさいです。", ["いもうとはごさいです。", "おとうとはごさいです。", "いもうとはろくさいです。"], 0),
        mc(["Anh trai của Yuki làm gì?", "What is Yuki's older brother?"], ["Giáo viên", "Học sinh", "Bạn của Ken"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: gia đình em", "Talk to the AI teacher: your family"),
    body: {
      goal: L("Nói gia đình em có mấy người, kể 2 thành viên bằng わたしの〜, rồi hỏi gia đình bạn kia.", "Say how many people are in your family, name two members with わたしの〜, then ask about their family."),
      mustUse: ["かぞく", "わたしの", "にん", "です", "ですか"],
      opener: { t: "こんにちは。ゆきです。あなたのかぞくはなんにんですか。", vi: "Xin chào. Mình là Yuki. Gia đình bạn có mấy người?" },
      persona: "school-lunch",
      sit: "neighbor",
      rubric: [
        { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
        { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: giới thiệu gia đình", "Task: introduce your family"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: gia đình em có mấy người, bố/mẹ em là ai, một người mấy tuổi.", "Say 3 to 4 sentences: how many people are in your family, who your parents are, and one person's age."),
      model: { t: "わたしのかぞくはよにんです。おとうさんはせんせいです。いもうとはごさいです。", vi: "Gia đình mình có 4 người. Bố mình là giáo viên. Em gái mình 5 tuổi." },
      rubric: [
        { k: "phrases", vi: "Có かぞく, の và số người", en: "Includes かぞく, の and the number of people" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"おかあさん\" là ai?", "Who is おかあさん?"], ["Bố", "Mẹ", "Bà"], 1),
    mc(["Anh trai nói là gì?", "How do you say \"older brother\"?"], ["おとうと", "おにいさん", "おねえさん"], 1),
    mc(["\"だれ\" nghĩa là gì?", "What does だれ mean?"], ["Ai", "Ở đâu", "Mấy giờ"], 0),
    mc(["Gia đình có 5 người nói thế nào?", "How do you say \"a family of five\"?"], ["かぞくはごにんです。", "かぞくはごさいです。", "かぞくはごじゅうです。"], 0),
    fill("わたし___おとうさんはせんせいです。", "の", ["の", "を", "も"]),
    fill("かぞくはさん___です。", "にん", ["にん", "さい", "ひと"]),
    fill("あのひとは___ですか。", "だれ", ["だれ", "いち", "さい"]),
    fill("おとうと___ろくさいです。", "は", ["は", "の", "か"]),
    order(["わたしの", "おとうさんは", "せんせい", "です。"]),
    order(["かぞくは", "ごにん", "です。"]),
    listen("わたしのおかあさんはせんせいです。", ["わたしのおとうさんはせんせいです。", "わたしのおかあさんはせんせいです。", "わたしのおかあさんはがくせいです。"], 1),
    listen("かぞくはごにんです。", ["かぞくはさんにんです。", "かぞくはろくにんです。", "かぞくはごにんです。"], 2),
  ],
});
