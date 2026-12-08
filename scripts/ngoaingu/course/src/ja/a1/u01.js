/* Chương 1: Chào hỏi và giới thiệu bản thân (AはBです) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(1, {
  title: L("Chào hỏi và giới thiệu bản thân", "Greetings and introductions"),
  cando: {
    vi: ["Chào và cảm ơn người khác bằng tiếng Nhật", "Giới thiệu tên và nghề (học sinh, giáo viên)", "Hỏi và trả lời câu hỏi đúng/sai đơn giản"],
    en: ["I can greet and thank people in Japanese", "I can say my name and who I am (student, teacher)", "I can ask and answer simple yes/no questions"],
  },
  vocab: {
    title: L("Từ vựng: chào hỏi", "Vocabulary: greetings"),
    words: [
      { t: "こんにちは", vi: "xin chào (ban ngày)", ipa: "konnichiwa", ex: "こんにちは、たなかさん。", exVi: "Xin chào, bạn Tanaka." },
      { t: "おはよう", vi: "chào buổi sáng", ipa: "ohayō", ex: "おはよう、ラン！", exVi: "Chào buổi sáng, Lan!" },
      { t: "こんばんは", vi: "chào buổi tối", ipa: "konbanwa", ex: "こんばんは、せんせい。", exVi: "Chào buổi tối, thầy cô." },
      { t: "さようなら", vi: "tạm biệt", ipa: "sayōnara", ex: "さようなら、またあした。", exVi: "Tạm biệt, mai gặp lại nhé." },
      { t: "ありがとう", vi: "cảm ơn", ipa: "arigatō", ex: "ありがとう、ともだち。", exVi: "Cảm ơn bạn nhé." },
      { t: "すみません", vi: "xin lỗi, xin phép", ipa: "sumimasen", ex: "すみません、おそくなりました。", exVi: "Xin lỗi, mình đến muộn." },
      { t: "はじめまして", vi: "rất vui được gặp (lần đầu)", ipa: "hajimemashite", ex: "はじめまして、ランです。", exVi: "Rất vui được gặp, mình là Lan." },
      { t: "わたし", vi: "tôi, mình", ipa: "watashi · 私", ex: "わたしはがくせいです。", exVi: "Mình là học sinh." },
      { t: "なまえ", vi: "tên", ipa: "namae · 名前", ex: "わたしのなまえはランです。", exVi: "Tên mình là Lan." },
      { t: "ともだち", vi: "bạn bè", ipa: "tomodachi · 友達", ex: "ユキさんはわたしのともだちです。", exVi: "Yuki là bạn của mình." },
      { t: "せんせい", vi: "thầy cô giáo", ipa: "sensei · 先生", ex: "たなかさんはせんせいです。", exVi: "Cô Tanaka là giáo viên." },
      { t: "がくせい", vi: "học sinh, sinh viên", ipa: "gakusei · 学生", ex: "ランさんはがくせいです。", exVi: "Lan là học sinh." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: AはBです", "Grammar: A wa B desu"),
    body: {
      point: L("Nói \"A là B\" với は và です", "Saying \"A is B\" with は and です"),
      rule: L(
        "Mẫu câu: A は B です = A là B. Trợ từ は viết là \"ha\" nhưng đọc là \"wa\". Phủ định: A は B じゃありません (A không phải B). " +
        "Câu hỏi: thêm か ở cuối: A は B ですか。Trả lời: はい (vâng) hoặc いいえ (không). Tiếng Nhật không đặt dấu cách giữa các từ.",
        "Pattern: A は B です = A is B. The particle は is written \"ha\" but read \"wa\". Negative: A は B じゃありません. " +
        "Question: add か at the end: A は B ですか。Answer with はい (yes) or いいえ (no). Japanese has no spaces between words."
      ),
      examples: [
        { t: "わたしはランです。", vi: "Mình là Lan." },
        { t: "たなかさんはせんせいです。", vi: "Cô Tanaka là giáo viên." },
        { t: "わたしはがくせいじゃありません。", vi: "Mình không phải là học sinh." },
        { t: "あなたはがくせいですか。", vi: "Bạn là học sinh à?" },
        { t: "はい、がくせいです。", vi: "Vâng, mình là học sinh." },
        { t: "いいえ、せんせいです。", vi: "Không, mình là giáo viên." },
      ],
      quiz: [
        fill("わたし___ランです。", "は", ["を", "は", "に"], ["は là trợ từ chủ đề (đọc là wa).", "は is the topic particle (read wa)."]),
        mc(["Chọn câu phủ định đúng.", "Choose the correct negative sentence."], ["がくせいじゃありません。", "がくせいじゃです。", "がくせいませんです。"], 0, ["Phủ định của です là じゃありません.", "The negative of です is じゃありません."]),
        order(["あなたは", "がくせい", "ですか。"]),
        mc(["Muốn hỏi \"Cô là giáo viên à?\" thì nói gì?", "How do you ask \"Are you a teacher?\""], ["せんせいですか。", "せんせいです。", "せんせいじゃありません。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: làm quen ngày đầu", "Listening: meeting for the first time"),
    body: {
      dialog: [
        { who: "A", t: "こんにちは。はじめまして。わたしはランです。", vi: "Xin chào. Rất vui được gặp. Mình là Lan." },
        { who: "B", t: "はじめまして。わたしはたなかです。", vi: "Rất vui được gặp. Mình là Tanaka." },
        { who: "A", t: "たなかさんはせんせいですか。", vi: "Bạn Tanaka là giáo viên à?" },
        { who: "B", t: "いいえ、せんせいじゃありません。がくせいです。", vi: "Không, mình không phải giáo viên. Mình là học sinh." },
        { who: "A", t: "そうですか。ユキさんもがくせいですか。", vi: "Vậy à. Yuki cũng là học sinh à?" },
        { who: "B", t: "はい、ユキさんもがくせいです。わたしのともだちです。", vi: "Vâng, Yuki cũng là học sinh. Bạn ấy là bạn của mình." },
        { who: "A", t: "よろしくおねがいします。", vi: "Mong được giúp đỡ nhé." },
        { who: "B", t: "こちらこそ、よろしくおねがいします。", vi: "Mình cũng mong được giúp đỡ nhé." },
      ],
      quiz: [
        mc(["Tanaka là ai?", "Who is Tanaka?"], ["Giáo viên", "Học sinh", "Bố của Lan"], 1),
        mc(["Yuki là gì của Tanaka?", "Who is Yuki to Tanaka?"], ["Bạn", "Cô giáo", "Chị gái"], 0),
        listen("いいえ、せんせいじゃありません。", ["いいえ、せんせいじゃありません。", "はい、せんせいです。", "いいえ、がくせいです。"], 0),
        mc(["Lan nói gì ở cuối hội thoại?", "What does Lan say at the end?"], ["Tạm biệt", "Mong được giúp đỡ", "Cảm ơn"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: làm quen", "Talk to the AI teacher: meet someone new"),
    body: {
      goal: L("Chào, nói tên mình, hỏi bạn mới có phải là học sinh không.", "Say hello, give your name and ask if the new friend is a student."),
      mustUse: ["こんにちは", "はじめまして", "です", "ですか", "よろしく"],
      opener: { t: "こんにちは。はじめまして。わたしはクインです。", vi: "Xin chào. Rất vui được gặp. Mình là Quinn." },
      persona: "new-friend",
      sit: "event",
      rubric: [
        { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
        { k: "sentences", vi: "Nói thành câu đầy đủ (〜です)", en: "Speaks in complete sentences (〜です)" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: giới thiệu bản thân", "Task: introduce yourself"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: chào, nói tên, nói mình là học sinh, rồi chào tạm biệt.", "Say 3 to 4 sentences: greet, say your name, say you are a student, then say goodbye."),
      model: { t: "こんにちは。はじめまして。わたしはランです。がくせいです。", vi: "Xin chào. Rất vui được gặp. Mình là Lan. Mình là học sinh." },
      rubric: [
        { k: "phrases", vi: "Có chào, nói tên và nói nghề", en: "Includes greeting, name and who you are" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"Cảm ơn\" nói thế nào?", "How do you say \"thank you\"?"], ["ありがとう", "さようなら", "おはよう"], 0),
    mc(["Buổi sáng gặp cô giáo, bạn nói gì?", "You meet your teacher in the morning. What do you say?"], ["こんばんは", "おはようございます", "さようなら"], 1),
    mc(["\"せんせい\" nghĩa là gì?", "What does せんせい mean?"], ["Học sinh", "Bạn bè", "Thầy cô giáo"], 2),
    mc(["Lần đầu gặp người mới, nói gì?", "You meet someone for the first time. What do you say?"], ["はじめまして", "すみません", "さようなら"], 0),
    fill("わたし___がくせいです。", "は", ["は", "を", "で"]),
    fill("ユキさん___がくせいです。", "も", ["を", "も", "か"], ["も nghĩa là \"cũng\".", "も means \"also\"."]),
    fill("わたしはせんせい___ありません。", "じゃ", ["じゃ", "が", "も"]),
    fill("あなたはがくせいです___。", "か", ["よ", "ね", "か"]),
    order(["わたしは", "ランです。"]),
    order(["たなかさんは", "せんせい", "です。"]),
    listen("はじめまして。", ["はじめまして。", "ありがとう。", "さようなら。"], 0),
    listen("ともだちはがくせいです。", ["ともだちはせんせいです。", "ともだちはがくせいです。", "わたしはがくせいです。"], 1),
  ],
});
