/* Chương 7: Tiền bạc (câu điều kiện loại 2) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(7, {
  title: L("Tiền bạc", "Money"),
  cando: {
    vi: ["Nói về cách tiêu tiền và tiết kiệm", "Dùng câu điều kiện loại 2 cho tình huống giả định", "Hỏi và cho lời khuyên về tiền"],
    en: ["I can talk about spending and saving money", "I can use the second conditional for imaginary situations", "I can ask for and give advice about money"],
  },
  vocab: {
    title: L("Từ vựng: tiền bạc", "Vocabulary: money"),
    words: [
      { t: "budget", vi: "ngân sách", ipa: "ˈbʌdʒət", ex: "We have a small budget for the party.", exVi: "Chúng mình có ngân sách nhỏ cho bữa tiệc." },
      { t: "loan", vi: "khoản vay", ipa: "loʊn", ex: "His parents took a loan to buy a house.", exVi: "Bố mẹ cậu ấy vay tiền để mua nhà." },
      { t: "invest", vi: "đầu tư", ipa: "ɪnˈvɛst", ex: "She wants to invest in a small shop.", exVi: "Cô ấy muốn đầu tư vào một cửa hàng nhỏ." },
      { t: "debt", vi: "khoản nợ", ipa: "dɛt", ex: "He worked hard to pay his debt.", exVi: "Anh ấy làm việc chăm chỉ để trả nợ." },
      { t: "afford", vi: "đủ khả năng mua", ipa: "əˈfɔrd", ex: "I can't afford a new bike.", exVi: "Mình không đủ tiền mua xe đạp mới." },
      { t: "savings", vi: "tiền tiết kiệm", ipa: "ˈseɪvɪŋz", ex: "My savings are in a small box.", exVi: "Tiền tiết kiệm của mình để trong một cái hộp nhỏ." },
      { t: "borrow", vi: "mượn", ipa: "ˈbɑroʊ", ex: "Can I borrow some money until Friday?", exVi: "Mình mượn một ít tiền đến thứ Sáu được không?" },
      { t: "lend", vi: "cho mượn", ipa: "lɛnd", ex: "Could you lend me a pen?", exVi: "Bạn cho mình mượn cây bút được không?" },
      { t: "prize", vi: "giải thưởng", ipa: "praɪz", ex: "If I won the prize, I would travel.", exVi: "Nếu trúng giải thưởng, mình sẽ đi du lịch." },
      { t: "donate", vi: "quyên góp", ipa: "ˈdoʊˌneɪt", ex: "We donated old books to the library.", exVi: "Chúng mình đã tặng sách cũ cho thư viện." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: câu điều kiện loại 2", "Grammar: the second conditional"),
    body: {
      point: L("Nói về điều không có thật hoặc ít có khả năng ở hiện tại và tương lai", "Talking about unreal or unlikely situations in the present and future"),
      rule: L(
        "Cấu trúc: If + quá khứ đơn, would + động từ nguyên mẫu (If I had a lot of money, I would buy a house). Dùng cho điều tưởng tượng hoặc ít có khả năng xảy ra. " +
        "Với động từ be, nói If I were... cho mọi ngôi (If I were you, I would save more). Có thể đảo vế: I would travel if I won a big prize. Mệnh đề If không dùng would. " +
        "Khác với loại 1 (If + hiện tại đơn, will): điều có thể xảy ra thật. Câu hỏi: What would you do if...?",
        "Form: If + past simple, would + base verb (If I had a lot of money, I would buy a house). Use it for imaginary or unlikely situations. " +
        "With be, say If I were... for every person (If I were you, I would save more). The clauses can swap: I would travel if I won a big prize. The if-clause never takes would. " +
        "Different from the first conditional (If + present simple, will): a real possibility. Question: What would you do if...?"
      ),
      examples: [
        { t: "If I won a big prize, I would travel the world.", vi: "Nếu trúng giải lớn, mình sẽ đi vòng quanh thế giới." },
        { t: "If I had more savings, I would buy a laptop.", vi: "Nếu có nhiều tiền tiết kiệm hơn, mình sẽ mua máy tính xách tay." },
        { t: "If I were you, I wouldn't borrow money.", vi: "Nếu mình là bạn, mình sẽ không vay tiền." },
        { t: "What would you do if you had a million dollars?", vi: "Bạn sẽ làm gì nếu có một triệu đô la?" },
        { t: "She would donate half if she were rich.", vi: "Nếu giàu, cô ấy sẽ quyên góp một nửa." },
        { t: "We would invest in a farm if we had a budget.", vi: "Nếu có ngân sách, chúng mình sẽ đầu tư vào một trang trại." },
      ],
      quiz: [
        fill("If I ___ rich, I would help many people. (be)", "were", ["Dùng were cho mọi ngôi trong câu điều kiện loại 2.", "Use were for all persons in the second conditional."]),
        fill("If she had time, she ___ visit us. (will/would)", "would"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I would win, I would buy it.", "If I won, I would buy it.", "If I win, I would buy it."], 1, ["Mệnh đề If dùng quá khứ đơn, không dùng would.", "The if-clause uses the past simple, not would."]),
        order(["What", "would", "you", "do", "if", "you", "won", "a", "big", "prize?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nếu bạn có nhiều tiền", "Listening: if you had a lot of money"),
    body: {
      dialog: [
        { who: "A", t: "What would you do if you won a big prize, Nam?", vi: "Nếu trúng giải lớn, bạn sẽ làm gì, Nam?" },
        { who: "B", t: "First, I would pay my family's debt.", vi: "Trước hết, mình sẽ trả nợ cho gia đình." },
        { who: "A", t: "That's very kind. And then?", vi: "Tốt bụng quá. Rồi sao nữa?" },
        { who: "B", t: "I would invest in a small bookshop. What about you?", vi: "Mình sẽ đầu tư vào một hiệu sách nhỏ. Còn bạn?" },
        { who: "A", t: "If I had more savings, I would travel to Japan.", vi: "Nếu có nhiều tiền tiết kiệm hơn, mình sẽ đi Nhật." },
        { who: "B", t: "Could you afford it now?", vi: "Bây giờ bạn có đủ tiền không?" },
        { who: "A", t: "Not yet. If I were you, I would start a budget too.", vi: "Chưa. Nếu là bạn, mình cũng sẽ lập ngân sách." },
        { who: "B", t: "Good advice. I would also donate a little each month.", vi: "Lời khuyên hay. Mình cũng sẽ quyên góp một ít mỗi tháng." },
      ],
      quiz: [
        mc(["Nam sẽ làm gì trước tiên?", "What would Nam do first?"], ["Buy a car", "Pay his family's debt", "Travel to Japan"], 1),
        mc(["Nam sẽ đầu tư vào gì?", "What would Nam invest in?"], ["A bookshop", "A farm", "A cafe"], 0),
        mc(["Bạn A muốn đi đâu?", "Where would A like to go?"], ["Korea", "Hue", "Japan"], 2),
        listen("If I had more savings, I would travel.", ["If I have more savings, I will travel.", "If I had more savings, I would travel.", "If I had more savings, I travel."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nếu bạn có nhiều tiền", "Talk to the AI teacher: if you had a lot of money"),
    body: {
      goal: L("Nói bạn sẽ làm gì nếu có nhiều tiền và cho một lời khuyên về tiết kiệm.", "Say what you would do if you had a lot of money and give some advice about saving."),
      mustUse: ["If I had", "I would", "If I were you", "What would you do", "I can't afford"],
      opener: { t: "Hi! What would you do if you had one million dollars?", vi: "Chào bạn! Bạn sẽ làm gì nếu có một triệu đô la?" },
      persona: "shop-clothes",
      sit: "bank",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nếu mình trúng giải lớn", "Task: if I won a big prize"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu về điều bạn sẽ làm nếu trúng giải lớn hoặc có nhiều tiền (dùng If + quá khứ đơn, would).", "Say 4 to 5 sentences about what you would do if you won a big prize or had a lot of money (use If + past simple, would)."),
      model: { t: "If I won a big prize, I would buy a house for my parents. I would donate some money to a school. I would invest in a small farm. If I had more savings, I would travel to Japan.", vi: "Nếu trúng giải lớn, mình sẽ mua nhà cho bố mẹ. Mình sẽ quyên góp một ít tiền cho một trường học. Mình sẽ đầu tư vào một trang trại nhỏ. Nếu có nhiều tiền tiết kiệm hơn, mình sẽ đi Nhật." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Ngân sách\" tiếng Anh là gì?", "Which word means \"ngân sách\"?"], ["Loan", "Budget", "Debt"], 1),
    mc(["\"Cho mượn\" tiếng Anh là gì?", "What is \"cho mượn\" in English?"], ["Lend", "Borrow", "Donate"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I had a bike, I would ride it.", "If I would have a bike, I ride it.", "If I have a bike, I would ride it."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I was you, I would stay.", "If I were you, I would stay.", "If I were you, I will stay."], 1),
    fill("If I ___ a lot of money, I would invest it. (have)", "had"),
    fill("She ___ buy a car if she had more savings. (will/would)", "would"),
    fill("If he ___ rich, he would donate more. (be)", "were"),
    fill("I ___ travel if I won a big prize. (will/would)", "would"),
    order(["If", "I", "were", "you,", "I", "would", "save", "money."]),
    order(["What", "would", "you", "buy", "if", "you", "were", "rich?"]),
    listen("If I won a big prize, I would pay my debt.", ["If I win a big prize, I will pay my debt.", "If I won a big prize, I would pay my debt.", "If I won a big prize, I paid my debt."], 1),
    listen("I can't afford a new laptop.", ["I can't afford a new laptop.", "I can afford a new laptop.", "I can't borrow a new laptop."], 0),
  ],
}, "b1");
