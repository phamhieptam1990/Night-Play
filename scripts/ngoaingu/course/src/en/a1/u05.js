/* Chương 5: Đồ ăn và gọi món */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu gọi món (I'd like, Can I have)", en: "Uses ordering phrases (I'd like, Can I have)" },
  { k: "sentences", vi: "Nói thành câu đầy đủ, lịch sự", en: "Complete, polite sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(5, {
  title: L("Đồ ăn và gọi món", "Food and ordering"),
  cando: {
    vi: ["Gọi món ăn và đồ uống đơn giản", "Nói mình thích hoặc đói, khát", "Hỏi và trả lời lịch sự khi gọi món"],
    en: ["I can order simple food and drinks", "I can say I am hungry or thirsty", "I can ask and answer politely when ordering"],
  },
  vocab: {
    title: L("Từ vựng: đồ ăn thức uống", "Vocabulary: food and drink"),
    words: [
      { t: "rice", vi: "cơm, gạo", ipa: "raɪs", ex: "We have rice for dinner.", exVi: "Chúng mình ăn cơm vào bữa tối." },
      { t: "bread", vi: "bánh mì", ipa: "brɛd", ex: "I eat bread with eggs.", exVi: "Mình ăn bánh mì với trứng." },
      { t: "egg", vi: "trứng", ipa: "ɛɡ", ex: "She wants an egg.", exVi: "Cô ấy muốn một quả trứng." },
      { t: "fish", vi: "cá", ipa: "fɪʃ", ex: "The fish is fresh.", exVi: "Cá này tươi." },
      { t: "chicken", vi: "thịt gà", ipa: "ˈtʃɪkən", ex: "Fried chicken is my favorite.", exVi: "Gà rán là món mình thích nhất." },
      { t: "soup", vi: "súp, canh", ipa: "sup", ex: "The soup is hot.", exVi: "Súp còn nóng." },
      { t: "fruit", vi: "trái cây", ipa: "frut", ex: "Apples are my favorite fruit.", exVi: "Táo là loại trái cây mình thích nhất." },
      { t: "milk", vi: "sữa", ipa: "mɪlk", ex: "A glass of milk, please.", exVi: "Cho mình một ly sữa." },
      { t: "juice", vi: "nước ép", ipa: "dʒus", ex: "Orange juice, please.", exVi: "Cho mình nước cam ép." },
      { t: "menu", vi: "thực đơn", ipa: "ˈmɛnju", ex: "Can I see the menu?", exVi: "Cho mình xem thực đơn được không?" },
      { t: "hungry", vi: "đói", ipa: "ˈhʌŋɡri", ex: "I'm very hungry.", exVi: "Mình đói lắm." },
      { t: "thirsty", vi: "khát", ipa: "ˈθɜrsti", ex: "Are you thirsty?", exVi: "Bạn khát không?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: I'd like và Can I have", "Grammar: I'd like and Can I have"),
    body: {
      point: L("Gọi món lịch sự: I'd like..., Can I have...?", "Ordering politely: I'd like..., Can I have...?"),
      rule: L(
        "\"I'd like ...\" (= I would like) là cách nói lịch sự khi muốn món gì: I'd like some soup. \"Can I have ...?\" dùng khi hỏi xin. " +
        "Dùng a/an với danh từ đếm được số ít (an egg), dùng some với món không đếm được (some rice, some milk). Hỏi lại: \"Would you like some water?\" Trả lời: " +
        "\"Yes, please.\" / \"No, thank you.\"",
        "\"I'd like ...\" (= I would like) is the polite way to ask for something: I'd like some soup. \"Can I have ...?\" is for asking. " +
        "Use a/an with singular countable nouns (an egg) and some with uncountable food (some rice, some milk). Offer: \"Would you like some water?\" Reply: " +
        "\"Yes, please.\" / \"No, thank you.\""
      ),
      examples: [
        { t: "I'd like some soup, please.", vi: "Cho mình một ít súp." },
        { t: "Can I have an egg and some bread?", vi: "Cho mình một quả trứng và ít bánh mì được không?" },
        { t: "Would you like some juice?", vi: "Bạn có muốn uống nước ép không?" },
        { t: "Yes, please.", vi: "Có, cảm ơn." },
        { t: "No, thank you. I'm not hungry.", vi: "Không, cảm ơn. Mình không đói." },
        { t: "I'm thirsty. Can I have some water?", vi: "Mình khát. Cho mình ít nước được không?" },
      ],
      quiz: [
        fill("I'd ___ some rice, please.", "like"),
        fill("Can I have ___ egg?", "an", ["Egg bắt đầu bằng âm nguyên âm nên dùng an.", "Egg starts with a vowel sound, so use an."]),
        mc(["Cách nào lịch sự khi gọi món?", "Which is the polite way to order?"], ["Give me chicken.", "I'd like chicken, please.", "Chicken now."], 1),
        order(["Would", "you", "like", "some", "milk?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: gọi món ở quán", "Listening: ordering at a café"),
    body: {
      dialog: [
        { who: "A", t: "Hello! Here is the menu. What would you like?", vi: "Xin chào! Thực đơn đây ạ. Bạn muốn dùng gì?" },
        { who: "B", t: "I'd like chicken soup, please.", vi: "Cho mình súp gà." },
        { who: "A", t: "Sure. Would you like some bread with it?", vi: "Vâng. Bạn có muốn dùng kèm bánh mì không?" },
        { who: "B", t: "Yes, please. And a glass of milk.", vi: "Có ạ. Và một ly sữa nữa." },
        { who: "A", t: "Anything else?", vi: "Còn gì nữa không ạ?" },
        { who: "B", t: "No, thank you. I'm really hungry!", vi: "Không, cảm ơn. Mình đói lắm!" },
        { who: "A", t: "It will be ready in five minutes.", vi: "Năm phút nữa sẽ xong ạ." },
        { who: "B", t: "Great, thank you!", vi: "Tuyệt, cảm ơn bạn!" },
      ],
      quiz: [
        mc(["Khách gọi món chính gì?", "What main dish does the customer order?"], ["Fish", "Chicken soup", "Rice"], 1),
        mc(["Khách uống gì?", "What does the customer drink?"], ["Milk", "Juice", "Tea"], 0),
        mc(["Khách cảm thấy thế nào?", "How does the customer feel?"], ["Thirsty", "Tired", "Hungry"], 2),
        listen("I'd like some rice, please.", ["I'd like some rice, please.", "I'd like some ice, please.", "I like some rice, please."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: gọi món", "Talk to the AI teacher: order food"),
    body: {
      goal: L("Gọi một món chính, một đồ uống và trả lời câu hỏi của người phục vụ.", "Order a main dish and a drink and answer the waiter's questions."),
      mustUse: ["I'd like", "Can I have", "please", "Thank you"],
      opener: { t: "Hi there! Welcome. What would you like today?", vi: "Chào bạn! Hoan nghênh. Hôm nay bạn muốn dùng gì?" },
      persona: "cafe-order",
      sit: "restaurant",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói bữa ăn yêu thích", "Task: say your favorite meal"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: bạn gọi món gì và uống gì, rồi nói bạn có đói không.", "Say 3 to 4 sentences: what you order, what you drink, and whether you are hungry."),
      model: { t: "Hello. I'd like some chicken and rice, please. Can I have a glass of juice? I'm very hungry. Thank you!", vi: "Xin chào. Cho mình gà và cơm. Cho mình một ly nước ép nữa được không? Mình đói lắm. Cảm ơn!" },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Thực đơn\" tiếng Anh là gì?", "What is \"thực đơn\" in English?"], ["Menu", "Milk", "Meal"], 0),
    mc(["Bạn muốn uống nước. Bạn nói gì?", "You want a drink. What do you say?"], ["I'm hungry.", "I'm thirsty.", "I'm tired."], 1),
    mc(["Câu nào lịch sự nhất?", "Which is the most polite?"], ["I want soup.", "Soup!", "I'd like some soup, please."], 2),
    mc(["Từ nào không phải đồ uống?", "Which word is not a drink?"], ["Milk", "Juice", "Bread"], 2),
    fill("I'd like ___ rice, please.", "some"),
    fill("Can I have ___ egg?", "an"),
    fill("Would you ___ some milk?", "like"),
    fill("No, ___ you. I'm full.", "thank"),
    order(["Can", "I", "have", "some", "water?"]),
    order(["I'd", "like", "fish", "and", "rice."]),
    listen("I'm very hungry.", ["I'm very hungry.", "I'm very angry.", "I'm very thirsty."], 0),
    listen("Can I see the menu, please?", ["Can I see the money, please?", "Can I see the menu, please?", "Can I have the menu, please?"], 1),
  ],
});
