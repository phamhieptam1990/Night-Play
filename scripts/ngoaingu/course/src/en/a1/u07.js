/* Chương 7: Mua sắm và giá cả */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu hỏi giá (How much...)", en: "Uses price phrases (How much...)" },
  { k: "sentences", vi: "Nói thành câu đầy đủ, lịch sự", en: "Complete, polite sentences" },
  { k: "fluency", vi: "Đọc giá tiền rõ ràng, trôi chảy", en: "Says prices clearly and fluently" },
];
module.exports = unit(7, {
  title: L("Mua sắm và giá cả", "Shopping and prices"),
  cando: {
    vi: ["Hỏi giá một món đồ", "Nói món đồ rẻ hay đắt", "Chọn cỡ và trả tiền"],
    en: ["I can ask the price of something", "I can say if something is cheap or expensive", "I can choose a size and pay"],
  },
  vocab: {
    title: L("Từ vựng: mua sắm", "Vocabulary: shopping"),
    words: [
      { t: "buy", vi: "mua", ipa: "baɪ", ex: "I want to buy a gift.", exVi: "Mình muốn mua một món quà." },
      { t: "pay", vi: "trả tiền", ipa: "peɪ", ex: "You can pay here.", exVi: "Bạn có thể trả tiền ở đây." },
      { t: "price", vi: "giá", ipa: "praɪs", ex: "The price is on the box.", exVi: "Giá ghi trên cái hộp." },
      { t: "cheap", vi: "rẻ", ipa: "tʃip", ex: "These pens are cheap.", exVi: "Những cây bút này rẻ." },
      { t: "expensive", vi: "đắt", ipa: "ɪkˈspɛnsɪv", ex: "That bike is expensive.", exVi: "Chiếc xe đạp đó đắt." },
      { t: "dollar", vi: "đô la", ipa: "ˈdɑlər", ex: "It costs five dollars.", exVi: "Cái này giá năm đô la." },
      { t: "size", vi: "cỡ, kích cỡ", ipa: "saɪz", ex: "What size do you need?", exVi: "Bạn cần cỡ nào?" },
      { t: "small", vi: "nhỏ", ipa: "smɔl", ex: "I need a small bag.", exVi: "Mình cần một cái túi nhỏ." },
      { t: "large", vi: "lớn", ipa: "lɑrdʒ", ex: "A large pizza, please.", exVi: "Cho mình một cái pizza cỡ lớn." },
      { t: "bag", vi: "túi, cặp", ipa: "bæɡ", ex: "Do you need a bag?", exVi: "Bạn có cần túi không?" },
      { t: "cash", vi: "tiền mặt", ipa: "kæʃ", ex: "I pay in cash.", exVi: "Mình trả bằng tiền mặt." },
      { t: "change", vi: "tiền thừa", ipa: "tʃeɪndʒ", ex: "Here is your change.", exVi: "Đây là tiền thừa của bạn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: How much...? và this/that", "Grammar: How much...? and this/that"),
    body: {
      point: L("Hỏi giá với How much, chỉ đồ vật với this/that/these/those", "Asking prices with How much, pointing with this/that/these/those"),
      rule: L(
        "Hỏi giá: \"How much is this bag?\" (một món) và \"How much are these shoes?\" (nhiều món). This/these chỉ vật ở gần, that/those chỉ vật ở xa. " +
        "Số ít dùng this/that, số nhiều dùng these/those. Trả lời: \"It's ten dollars.\" / \"They're twenty dollars.\" Muốn mua: \"I'll take it.\"",
        "Ask the price: \"How much is this bag?\" (one item) and \"How much are these shoes?\" (many). This/these are for things near you, that/those for things far from you. " +
        "Singular uses this/that, plural uses these/those. Answer: \"It's ten dollars.\" / \"They're twenty dollars.\" To buy: \"I'll take it.\""
      ),
      examples: [
        { t: "How much is this bag?", vi: "Cái túi này bao nhiêu tiền?" },
        { t: "It's twelve dollars.", vi: "Nó giá mười hai đô la." },
        { t: "How much are those shoes?", vi: "Đôi giày kia bao nhiêu tiền?" },
        { t: "They're thirty dollars.", vi: "Chúng giá ba mươi đô la." },
        { t: "That's too expensive.", vi: "Cái đó đắt quá." },
        { t: "OK, I'll take it.", vi: "Được, mình lấy nó." },
      ],
      quiz: [
        fill("How much ___ these pens? (is/are)", "are", ["These là số nhiều nên dùng are.", "These is plural, so use are."]),
        mc(["Vật ở xa, số ít. Dùng từ nào?", "A thing far away, singular. Which word?"], ["This", "That", "These"], 1),
        fill("___ is five dollars. (a book next to you)", "This"),
        order(["How", "much", "is", "this", "bag?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: mua một chiếc balo", "Listening: buying a backpack"),
    body: {
      dialog: [
        { who: "A", t: "Hi! Can I help you?", vi: "Chào bạn! Mình giúp gì được không?" },
        { who: "B", t: "Yes. How much is that blue bag?", vi: "Có. Cái túi xanh kia giá bao nhiêu?" },
        { who: "A", t: "It's fifteen dollars.", vi: "Giá mười lăm đô la." },
        { who: "B", t: "Hmm, that's a little expensive. Is there a cheaper one?", vi: "Ừm, hơi đắt. Có cái nào rẻ hơn không?" },
        { who: "A", t: "This small one is eight dollars.", vi: "Cái nhỏ này tám đô la." },
        { who: "B", t: "Great! I'll take it. Here is ten dollars.", vi: "Tuyệt! Mình lấy cái này. Đây là mười đô la." },
        { who: "A", t: "Here is your change. Two dollars.", vi: "Tiền thừa của bạn đây. Hai đô la." },
        { who: "B", t: "Thank you. Bye!", vi: "Cảm ơn bạn. Tạm biệt!" },
      ],
      quiz: [
        mc(["Cái túi xanh giá bao nhiêu?", "How much is the blue bag?"], ["Eight dollars", "Fifteen dollars", "Fifty dollars"], 1),
        mc(["Khách mua cái nào?", "Which bag does B buy?"], ["The blue one", "The small one", "None"], 1),
        mc(["Tiền thừa là bao nhiêu?", "How much change does B get?"], ["Two dollars", "Eight dollars", "Ten dollars"], 0),
        listen("It's fifteen dollars.", ["It's fifty dollars.", "It's fifteen dollars.", "It's five dollars."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mua quà", "Talk to the AI teacher: buy a gift"),
    body: {
      goal: L("Hỏi giá hai món, nói cái nào rẻ hoặc đắt và chọn một món để mua.", "Ask the price of two items, say which is cheap or expensive and pick one to buy."),
      mustUse: ["How much is", "How much are", "It's", "too expensive", "I'll take"],
      opener: { t: "Welcome to our shop! Are you looking for a gift?", vi: "Chào mừng đến cửa hàng! Bạn đang tìm quà phải không?" },
      persona: "shop-clothes",
      sit: "gift",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói chuyện ở cửa hàng", "Task: talk in a shop"),
    body: {
      kind: "speak",
      prompt: L("Đóng vai khách hàng. Nói 3 đến 4 câu: hỏi giá một món, nhận xét giá và quyết định mua hay không.", "Play a customer. Say 3 to 4 sentences: ask a price, comment on it and decide whether to buy."),
      model: { t: "Excuse me. How much is this bag? It's twelve dollars? That's cheap. I'll take it, please.", vi: "Xin lỗi. Cái túi này bao nhiêu? Mười hai đô la ạ? Rẻ thật. Mình lấy nó nhé." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Đắt\" tiếng Anh là gì?", "What is \"đắt\" in English?"], ["Cheap", "Expensive", "Small"], 1),
    mc(["Trái nghĩa với small là gì?", "What is the opposite of small?"], ["Large", "Cheap", "Near"], 0),
    mc(["Bạn muốn biết giá một đôi giày (số nhiều). Hỏi thế nào?", "Ask the price of shoes (plural)."], ["How much is these shoes?", "How much are these shoes?", "How many are these shoes?"], 1),
    mc(["Bạn nhận lại gì sau khi trả quá tiền?", "What do you get back if you pay too much?"], ["Change", "Size", "Bag"], 0),
    fill("How ___ is this hat?", "much"),
    fill("___ shoes are very cheap. (near you, plural)", "These"),
    fill("That ___ too expensive. (is/are)", "is"),
    fill("OK, I'll ___ it.", "take"),
    order(["How", "much", "are", "those", "shoes?"]),
    order(["I", "pay", "in", "cash."]),
    listen("It's twelve dollars.", ["It's twenty dollars.", "It's twelve dollars.", "It's two dollars."], 1),
    listen("This bag is cheap.", ["This bag is cheap.", "This bag is large.", "That bag is cheap."], 0),
  ],
});
