/* Chương 2: Số đếm 1–10 và tuổi (〜さいです / なんさいですか) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(2, {
  title: L("Số đếm và tuổi", "Numbers and age"),
  cando: {
    vi: ["Đếm từ 1 đến 10 bằng tiếng Nhật", "Nói tuổi của mình và của bạn", "Hỏi bạn mấy tuổi"],
    en: ["I can count from 1 to 10 in Japanese", "I can say my age and a friend's age", "I can ask how old someone is"],
  },
  vocab: {
    title: L("Từ vựng: số 1–10 và tuổi", "Vocabulary: numbers 1–10 and age"),
    words: [
      { t: "いち", vi: "một (1)", ipa: "ichi · 一", ex: "いち、に、さん、よん、ご！", exVi: "Một, hai, ba, bốn, năm!" },
      { t: "に", vi: "hai (2)", ipa: "ni · 二", ex: "に、さん、よん、ご、ろく！", exVi: "Hai, ba, bốn, năm, sáu!" },
      { t: "さん", vi: "ba (3)", ipa: "san · 三", ex: "さん、に、いち、スタート！", exVi: "Ba, hai, một, bắt đầu!" },
      { t: "よん", vi: "bốn (4)", ipa: "yon · 四", ex: "ご、よん、さん、に、いち！", exVi: "Năm, bốn, ba, hai, một!" },
      { t: "ご", vi: "năm (5)", ipa: "go · 五", ex: "ともだちはごさいです。", exVi: "Bạn mình 5 tuổi." },
      { t: "ろく", vi: "sáu (6)", ipa: "roku · 六", ex: "わたしはろくさいです。", exVi: "Mình 6 tuổi." },
      { t: "なな", vi: "bảy (7)", ipa: "nana · 七", ex: "ゆきさんはななさいです。", exVi: "Yuki 7 tuổi." },
      { t: "はち", vi: "tám (8)", ipa: "hachi · 八", ex: "なな、はち、きゅう、じゅう！", exVi: "Bảy, tám, chín, mười!" },
      { t: "きゅう", vi: "chín (9)", ipa: "kyū · 九", ex: "わたしはきゅうさいです。", exVi: "Mình 9 tuổi." },
      { t: "じゅう", vi: "mười (10)", ipa: "jū · 十", ex: "いちからじゅうまでいいます。", exVi: "Mình đếm từ một đến mười." },
      { t: "さい", vi: "tuổi", ipa: "sai · 歳", ex: "ともだちはななさいです。", exVi: "Bạn mình 7 tuổi." },
      { t: "なんさい", vi: "mấy tuổi", ipa: "nansai · 何歳", ex: "あなたはなんさいですか。", exVi: "Bạn mấy tuổi?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: số + さい, なんさいですか", "Grammar: number + sai, nansai desu ka"),
    body: {
      point: L("Nói tuổi và hỏi tuổi", "Saying and asking age"),
      rule: L(
        "Tuổi = số + さい: ろくさい (6 tuổi). Hỏi tuổi: なんさいですか (mấy tuổi?). Số 4, 7, 9 có hai cách đọc; khi nói tuổi hay dùng よん, なな, きゅう. " +
        "Chú ý âm đổi: 1 tuổi = いっさい, 8 tuổi = はっさい, 10 tuổi = じゅっさい. Mẫu câu vẫn là AはBです.",
        "Age = number + さい: ろくさい (6 years old). Ask: なんさいですか (how old?). 4, 7 and 9 have two readings; for age people usually say よん, なな, きゅう. " +
        "Watch the sound changes: 1 = いっさい, 8 = はっさい, 10 = じゅっさい. The pattern is still AはBです."
      ),
      examples: [
        { t: "わたしはきゅうさいです。", vi: "Mình 9 tuổi." },
        { t: "ともだちはななさいです。", vi: "Bạn mình 7 tuổi." },
        { t: "あなたはなんさいですか。", vi: "Bạn mấy tuổi?" },
        { t: "わたしはろくさいじゃありません。", vi: "Mình không phải 6 tuổi." },
        { t: "いち、に、さん、よん、ご。", vi: "Một, hai, ba, bốn, năm." },
        { t: "ゆきさんはごさいです。", vi: "Yuki 5 tuổi." },
      ],
      quiz: [
        fill("わたしは___さいです。（7）", "なな", ["ろく", "なな", "はち"], ["7 đọc là なな (hoặc しち).", "7 is なな (or しち)."]),
        mc(["Hỏi tuổi bạn, nói gì?", "How do you ask someone's age?"], ["なんさいですか。", "ありがとう。", "はじめまして。"], 0),
        order(["ともだちは", "ななさい", "です。"]),
        mc(["\"ご\" là số mấy?", "Which number is ご?"], ["3", "5", "9"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi tuổi nhau", "Listening: asking each other's age"),
    body: {
      dialog: [
        { who: "A", t: "ランさんはなんさいですか。", vi: "Lan mấy tuổi vậy?" },
        { who: "B", t: "わたしはきゅうさいです。ゆきさんは？", vi: "Mình 9 tuổi. Còn Yuki?" },
        { who: "A", t: "わたしはななさいです。", vi: "Mình 7 tuổi." },
        { who: "B", t: "けんさんもななさいですか。", vi: "Ken cũng 7 tuổi à?" },
        { who: "A", t: "いいえ、けんさんはろくさいです。", vi: "Không, Ken 6 tuổi." },
        { who: "B", t: "そうですか。わたしのともだちはごさいです。", vi: "Vậy à. Bạn của mình 5 tuổi." },
        { who: "A", t: "ごさいですか。", vi: "5 tuổi à?" },
        { who: "B", t: "はい、ごさいです。", vi: "Vâng, 5 tuổi." },
      ],
      quiz: [
        mc(["Lan mấy tuổi?", "How old is Lan?"], ["7", "9", "6"], 1),
        mc(["Ken mấy tuổi?", "How old is Ken?"], ["6", "7", "5"], 0),
        listen("わたしはななさいです。", ["わたしはななさいです。", "わたしはごさいです。", "わたしはきゅうさいです。"], 0),
        mc(["Bạn của Lan mấy tuổi?", "How old is Lan's friend?"], ["5", "6", "9"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi tuổi", "Talk to the AI teacher: asking age"),
    body: {
      goal: L("Nói tuổi của mình, hỏi bạn mới mấy tuổi và đếm vài số.", "Say your age, ask the new friend how old they are and count a few numbers."),
      mustUse: ["さい", "なんさい", "です", "ですか"],
      opener: { t: "こんにちは。わたしはクインです。あなたはなんさいですか。", vi: "Xin chào. Mình là Quinn. Bạn mấy tuổi?" },
      persona: "new-friend",
      sit: "textmeet",
      rubric: [
        { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
        { k: "sentences", vi: "Nói tuổi bằng câu đầy đủ", en: "Says age in complete sentences" },
        { k: "fluency", vi: "Phát âm rõ số đếm", en: "Clear pronunciation of numbers" },
      ],
    },
  },
  task: {
    title: L("Bài tập: tuổi của em", "Task: my age"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 câu: tuổi của em, tuổi của một người bạn, rồi hỏi người nghe mấy tuổi.", "Say 3 sentences: your age, a friend's age, then ask the listener's age."),
      model: { t: "わたしはきゅうさいです。ともだちはななさいです。あなたはなんさいですか。", vi: "Mình 9 tuổi. Bạn mình 7 tuổi. Bạn mấy tuổi?" },
      rubric: [
        { k: "phrases", vi: "Có số, さい và なんさい", en: "Includes a number, さい and なんさい" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"さん\" là số mấy?", "Which number is さん?"], ["2", "3", "4"], 1),
    mc(["Số 9 đọc là gì khi nói tuổi?", "How do you read 9 when saying age?"], ["きゅう", "ろく", "はち"], 0),
    mc(["Muốn hỏi tuổi bạn, nói gì?", "How do you ask someone's age?"], ["なんさいですか。", "ありがとう。", "さようなら。"], 0),
    mc(["\"じゅう\" là số mấy?", "Which number is じゅう?"], ["8", "9", "10"], 2),
    fill("わたしはきゅう___です。", "さい", ["さい", "じゅう", "ろく"]),
    fill("あなたは___さいですか。", "なん", ["なん", "なに", "だれ"]),
    fill("ともだちは___さいです。（5）", "ご", ["ご", "ろく", "なな"]),
    fill("いち、に、___、よん、ご。", "さん", ["さん", "ろく", "きゅう"]),
    order(["わたしは", "ろくさい", "です。"]),
    order(["あなたは", "なんさい", "ですか。"]),
    listen("わたしはきゅうさいです。", ["わたしはななさいです。", "わたしはきゅうさいです。", "わたしはごさいです。"], 1),
    listen("ともだちはろくさいです。", ["ともだちはろくさいです。", "ともだちはごさいです。", "ともだちはななさいです。"], 0),
  ],
});
