/* Chương 3: Ăn uống và nhà hàng (đếm được/không đếm được, some/any, much/many) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(3, {
  title: L("Ăn uống và nhà hàng", "Food and restaurants"),
  cando: {
    vi: ["Phân biệt danh từ đếm được và không đếm được", "Dùng some, any, much, many đúng chỗ", "Gọi món và hỏi số lượng ở nhà hàng"],
    en: ["I can tell countable and uncountable nouns apart", "I can use some, any, much and many correctly", "I can order food and ask about quantity in a restaurant"],
  },
  vocab: {
    title: L("Từ vựng: nguyên liệu và nhà hàng", "Vocabulary: ingredients and restaurants"),
    words: [
      { t: "vegetable", vi: "rau củ", ipa: "ˈvɛdʒtəbəl", ex: "I eat vegetables every day.", exVi: "Ngày nào mình cũng ăn rau." },
      { t: "sugar", vi: "đường", ipa: "ˈʃʊɡər", ex: "There is too much sugar in this tea.", exVi: "Trà này có quá nhiều đường." },
      { t: "cheese", vi: "phô mai", ipa: "tʃiz", ex: "Would you like some cheese?", exVi: "Bạn muốn ăn chút phô mai không?" },
      { t: "butter", vi: "bơ (làm từ sữa)", ipa: "ˈbʌtər", ex: "We need butter for the cake.", exVi: "Chúng ta cần bơ để làm bánh." },
      { t: "salad", vi: "món xà lách", ipa: "ˈsæləd", ex: "I'd like a salad, please.", exVi: "Cho mình một phần xà lách." },
      { t: "sauce", vi: "nước sốt", ipa: "sɔs", ex: "This sauce is spicy.", exVi: "Nước sốt này cay." },
      { t: "delicious", vi: "ngon", ipa: "dɪˈlɪʃəs", ex: "The soup was delicious.", exVi: "Món súp rất ngon." },
      { t: "recipe", vi: "công thức nấu ăn", ipa: "ˈrɛsəpi", ex: "My grandmother has a secret recipe.", exVi: "Bà mình có một công thức bí mật." },
      { t: "waiter", vi: "người phục vụ nam", ipa: "ˈweɪtər", ex: "The waiter brought our drinks.", exVi: "Người phục vụ mang đồ uống ra cho chúng mình." },
      { t: "bottle", vi: "chai", ipa: "ˈbɑtəl", ex: "Can I have a bottle of water?", exVi: "Cho mình một chai nước được không?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: some, any, much, many", "Grammar: some, any, much, many"),
    body: {
      point: L("Nói về số lượng với danh từ đếm được và không đếm được", "Talking about quantity with countable and uncountable nouns"),
      rule: L(
        "Danh từ đếm được có số nhiều (an apple, two apples). Danh từ không đếm được thì không (sugar, cheese, water). Câu khẳng định dùng some: I have some cheese. " +
        "Câu phủ định và câu hỏi dùng any: I don't have any sugar. Do you have any vegetables? Hỏi mời lịch sự vẫn dùng some: Would you like some tea? " +
        "How many + danh từ đếm được số nhiều: How many eggs? How much + danh từ không đếm được: How much sugar? Trong câu phủ định: not many (đếm được), not much (không đếm được).",
        "Countable nouns have a plural (an apple, two apples). Uncountable nouns do not (sugar, cheese, water). Use some in positive sentences: I have some cheese. " +
        "Use any in negatives and questions: I don't have any sugar. Do you have any vegetables? Offers still use some: Would you like some tea? " +
        "How many + plural countable: How many eggs? How much + uncountable: How much sugar? In negatives: not many (countable), not much (uncountable)."
      ),
      examples: [
        { t: "I'd like some salad, please.", vi: "Cho mình một ít xà lách." },
        { t: "We don't have any butter.", vi: "Nhà mình không còn chút bơ nào." },
        { t: "Is there any cheese in the fridge?", vi: "Trong tủ lạnh có phô mai không?" },
        { t: "How many bottles do you need?", vi: "Bạn cần bao nhiêu chai?" },
        { t: "How much sugar do you want?", vi: "Bạn muốn bao nhiêu đường?" },
        { t: "There aren't many vegetables today.", vi: "Hôm nay không có nhiều rau." },
      ],
      quiz: [
        fill("Do you have ___ sauce? (some/any)", "any", ["Câu hỏi dùng any.", "Use any in questions."]),
        fill("How ___ water do you drink every day?", "much"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["How much eggs do we need?", "How many eggs do we need?", "How many egg do we need?"], 1, ["Egg đếm được, số nhiều nên dùng How many.", "Eggs are countable, so use How many."]),
        order(["There", "isn't", "any", "cheese", "left."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: gọi món ở nhà hàng", "Listening: ordering in a restaurant"),
    body: {
      dialog: [
        { who: "A", t: "Good evening. Are you ready to order?", vi: "Chào buổi tối. Quý khách đã sẵn sàng gọi món chưa ạ?" },
        { who: "B", t: "Yes, please. I'd like some chicken soup and a salad.", vi: "Rồi ạ. Cho tôi một ít súp gà và một phần xà lách." },
        { who: "A", t: "Would you like any sauce with the salad?", vi: "Quý khách có muốn thêm nước sốt cho món xà lách không?" },
        { who: "B", t: "No, thanks. But can I have a bottle of water?", vi: "Không, cảm ơn. Nhưng cho tôi một chai nước nhé?" },
        { who: "A", t: "Of course. Would you like some bread too?", vi: "Dĩ nhiên rồi ạ. Quý khách có muốn thêm bánh mì không?" },
        { who: "B", t: "Yes, with a little butter, please.", vi: "Có, cho tôi chút bơ nữa nhé." },
        { who: "A", t: "How many people are you?", vi: "Quý khách đi mấy người ạ?" },
        { who: "B", t: "Just me. The food looks delicious!", vi: "Chỉ mình tôi thôi. Đồ ăn trông ngon quá!" },
      ],
      quiz: [
        mc(["Khách gọi món gì?", "What does the customer order?"], ["Fish and rice", "Chicken soup and a salad", "Pizza"], 1),
        mc(["Khách có muốn nước sốt không?", "Does the customer want sauce?"], ["Yes", "No", "Maybe"], 1),
        mc(["Khách đi mấy người?", "How many people are there?"], ["One", "Two", "Four"], 0),
        listen("Would you like some bread too?", ["Would you like any bread too?", "Would you like some bread too?", "Would you like some butter too?"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: gọi đồ ăn", "Talk to the AI teacher: ordering food"),
    body: {
      goal: L("Gọi một bữa ăn đầy đủ và hỏi người phục vụ về số lượng hoặc nguyên liệu.", "Order a full meal and ask the waiter about quantity or ingredients."),
      mustUse: ["I'd like some", "Do you have any", "How much", "How many", "Can I have"],
      opener: { t: "Good evening! Welcome to our restaurant. What would you like to order?", vi: "Chào buổi tối! Chào mừng bạn đến nhà hàng. Bạn muốn gọi món gì?" },
      persona: "cafe-order",
      sit: "delivery",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết thực đơn bữa tối", "Task: write a dinner menu"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về bữa tối bạn muốn nấu cho cả nhà: cần những nguyên liệu gì, bao nhiêu.", "Write 4 to 5 sentences about a dinner you want to cook for your family: what ingredients and how much you need."),
      model: { t: "Tonight I want to cook chicken soup. I need some vegetables and a little salt. We don't have any butter, so I need to buy some. How many bottles of water do we have? The soup will be delicious.", vi: "Tối nay mình muốn nấu súp gà. Mình cần một ít rau và chút muối. Nhà không còn bơ nên mình cần mua. Nhà mình có mấy chai nước? Món súp sẽ rất ngon." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Công thức nấu ăn\" tiếng Anh là gì?", "What is \"công thức nấu ăn\" in English?"], ["Recipe", "Sauce", "Waiter"], 0),
    mc(["\"Ngon\" tiếng Anh là gì?", "Which word means \"ngon\"?"], ["Hungry", "Delicious", "Bottle"], 1),
    mc(["Từ nào KHÔNG đếm được?", "Which word is uncountable?"], ["bottle", "sugar", "waiter"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["How much cheese do you want?", "How many cheese do you want?", "How much cheeses do you want?"], 0),
    fill("I don't have ___ vegetables today. (some/any)", "any"),
    fill("Would you like ___ tea? (some/any)", "some"),
    fill("How ___ bottles of water do we need?", "many"),
    fill("There isn't ___ sugar in the kitchen. (much/many)", "much"),
    order(["Can", "I", "have", "some", "salad?"]),
    order(["How", "much", "butter", "do", "you", "need?"]),
    listen("I'd like some chicken soup, please.", ["I'd like any chicken soup, please.", "I'd like some chicken soup, please.", "I'd like some chicken salad, please."], 1),
    listen("Do you have any cheese?", ["Do you have any cheese?", "Do you have some cheese?", "Do you have any sauce?"], 0),
  ],
}, "a2");
