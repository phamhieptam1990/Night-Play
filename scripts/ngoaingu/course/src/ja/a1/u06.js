/* Chương 6: Đồ ăn thức uống và gọi món (をください, たべます/のみます, おいしい) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(6, {
  title: L("Đồ ăn và gọi món", "Food and ordering"),
  cando: {
    vi: ["Gọi tên các món ăn, đồ uống quen thuộc", "Gọi món bằng 〜をください", "Nói món nào ngon (おいしい)"],
    en: ["I can name common food and drinks", "I can order with 〜をください", "I can say that food is delicious (おいしい)"],
  },
  vocab: {
    title: L("Từ vựng: đồ ăn thức uống", "Vocabulary: food and drinks"),
    words: [
      { t: "ごはん", vi: "cơm, bữa ăn", ipa: "gohan · ご飯", ex: "あさごはんをたべます。", exVi: "Mình ăn sáng." },
      { t: "パン", vi: "bánh mì", ipa: "pan", ex: "パンをたべます。", exVi: "Mình ăn bánh mì." },
      { t: "たまご", vi: "trứng", ipa: "tamago · 卵", ex: "たまごをひとつください。", exVi: "Cho mình một quả trứng." },
      { t: "さかな", vi: "cá", ipa: "sakana · 魚", ex: "さかなをたべます。", exVi: "Mình ăn cá." },
      { t: "にく", vi: "thịt", ipa: "niku · 肉", ex: "にくをください。", exVi: "Cho mình thịt." },
      { t: "みず", vi: "nước", ipa: "mizu · 水", ex: "みずをのみます。", exVi: "Mình uống nước." },
      { t: "おちゃ", vi: "trà", ipa: "ocha · お茶", ex: "おちゃをください。", exVi: "Cho mình trà." },
      { t: "おいしい", vi: "ngon", ipa: "oishii · 美味しい", ex: "このさかなはおいしいです。", exVi: "Món cá này ngon." },
      { t: "ください", vi: "cho tôi, xin hãy", ipa: "kudasai · 下さい", ex: "みずをください。", exVi: "Cho mình nước." },
      { t: "たべます", vi: "ăn", ipa: "tabemasu · 食べます", ex: "ごはんをたべます。", exVi: "Mình ăn cơm." },
      { t: "のみます", vi: "uống", ipa: "nomimasu · 飲みます", ex: "おちゃをのみます。", exVi: "Mình uống trà." },
      { t: "ひとつ", vi: "một cái", ipa: "hitotsu · 一つ", ex: "パンをひとつください。", exVi: "Cho mình một cái bánh mì." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜をください, と, おいしい", "Grammar: ~o kudasai, to, oishii"),
    body: {
      point: L("Gọi món: Nをください", "Ordering: N o kudasai"),
      rule: L(
        "N をください = Cho tôi N. Thêm số lượng trước ください: ひとつ (1), ふたつ (2), みっつ (3): おちゃをふたつください. " +
        "と nối hai danh từ, nghĩa là \"và\": ごはんとさかなをください. Đồ ăn dùng たべます, đồ uống dùng のみます. " +
        "おいしい là tính từ \"ngon\": このさかなはおいしいです. Trước khi ăn nói いただきます, ăn xong nói ごちそうさまでした.",
        "N をください = Please give me N. Put the amount before ください: ひとつ (1), ふたつ (2), みっつ (3): おちゃをふたつください. " +
        "と joins two nouns, meaning \"and\": ごはんとさかなをください. Use たべます for food and のみます for drinks. " +
        "おいしい is the adjective \"delicious\": このさかなはおいしいです. Say いただきます before eating and ごちそうさまでした after."
      ),
      examples: [
        { t: "みずをください。", vi: "Cho mình nước." },
        { t: "おちゃをふたつください。", vi: "Cho mình hai ly trà." },
        { t: "たまごをひとつください。", vi: "Cho mình một quả trứng." },
        { t: "ごはんとさかなをください。", vi: "Cho mình cơm và cá." },
        { t: "おちゃをのみます。", vi: "Mình uống trà." },
        { t: "このさかなはおいしいです。", vi: "Món cá này ngon." },
      ],
      quiz: [
        fill("みず___ください。", "を", ["を", "は", "の"], ["Món muốn xin đi với を.", "The item you want goes with を."]),
        mc(["Muốn xin một ly trà, nói gì?", "How do you ask for a tea?"], ["おちゃをください。", "おちゃをたべます。", "おちゃはください。"], 0),
        mc(["Từ nào đi với \"のみます\" (uống)?", "Which word goes with のみます (drink)?"], ["おちゃ", "パン", "さかな"], 0),
        order(["たまごを", "ふたつ", "ください。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: gọi món ở quán", "Listening: ordering at a restaurant"),
    body: {
      dialog: [
        { who: "A", t: "いらっしゃいませ。", vi: "Xin chào quý khách." },
        { who: "B", t: "すみません、メニューをください。", vi: "Xin lỗi, cho mình xem thực đơn." },
        { who: "A", t: "はい、どうぞ。", vi: "Vâng, mời bạn." },
        { who: "B", t: "ごはんとさかなをください。", vi: "Cho mình cơm và cá." },
        { who: "A", t: "おちゃをのみますか。", vi: "Bạn có uống trà không?" },
        { who: "B", t: "はい、おちゃをひとつください。", vi: "Có, cho mình một ly trà." },
        { who: "A", t: "はい、どうぞ。", vi: "Vâng, của bạn đây." },
        { who: "B", t: "いただきます。おいしいです！", vi: "Mời mọi người ăn nhé. Ngon quá!" },
      ],
      quiz: [
        mc(["Bạn khách gọi món gì?", "What does the customer order?"], ["Cơm và cá", "Bánh mì và trứng", "Thịt và nước"], 0),
        mc(["Bạn khách uống gì?", "What does the customer drink?"], ["Nước", "Trà", "Không uống"], 1),
        listen("おちゃをひとつください。", ["おちゃをひとつください。", "みずをひとつください。", "おちゃをふたつください。"], 0),
        mc(["Trước khi ăn, bạn khách nói gì?", "What does the customer say before eating?"], ["いただきます", "さようなら", "すみません"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: gọi món", "Talk to the AI teacher: ordering"),
    body: {
      goal: L("Gọi một món ăn và một đồ uống bằng をください, nói số lượng và khen món ngon.", "Order one dish and one drink with をください, say the amount and say the food is good."),
      mustUse: ["をください", "ひとつ", "たべます", "のみます", "おいしい"],
      opener: { t: "いらっしゃいませ。なにをたべますか。", vi: "Xin chào quý khách. Bạn muốn ăn gì ạ?" },
      persona: "cafe-order",
      sit: "restaurant",
      rubric: [
        { k: "phrases", vi: "Dùng 〜をください và số lượng", en: "Uses 〜をください and an amount" },
        { k: "sentences", vi: "Gọi món lịch sự, thành câu đầy đủ", en: "Orders politely in full sentences" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: gọi món", "Task: order a meal"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 câu: gọi cơm và cá, gọi một ly trà, rồi nói món ăn ngon.", "Say 3 sentences: order rice and fish, order a tea, then say the food is delicious."),
      model: { t: "ごはんとさかなをください。おちゃをひとつください。おいしいです。", vi: "Cho mình cơm và cá. Cho mình một ly trà. Ngon quá." },
      rubric: [
        { k: "phrases", vi: "Có をください và số lượng", en: "Includes をください and an amount" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"みず\" nghĩa là gì?", "What does みず mean?"], ["Nước", "Trà", "Cơm"], 0),
    mc(["\"おいしい\" nghĩa là gì?", "What does おいしい mean?"], ["Ngon", "Nóng", "Nhiều"], 0),
    mc(["Muốn xin một cái bánh mì, nói gì?", "How do you ask for a bread roll?"], ["パンをください。", "パンをのみます。", "パンはおちゃです。"], 0),
    mc(["Câu nào đúng?", "Which sentence is correct?"], ["おちゃをのみます。", "おちゃをたべます。", "さかなをのみます。"], 0),
    fill("さかな___たべます。", "を", ["を", "に", "か"]),
    fill("おちゃをひとつ___。", "ください", ["ください", "たべます", "おいしい"]),
    fill("ごはん___さかなをください。", "と", ["と", "を", "に"]),
    fill("このパンは___です。（ngon）", "おいしい", ["おいしい", "ください", "のみます"]),
    order(["おちゃを", "ひとつ", "ください。"]),
    order(["パンを", "ください。"]),
    listen("たまごをください。", ["さかなをください。", "たまごをください。", "にくをください。"], 1),
    listen("みずをのみます。", ["おちゃをのみます。", "みずをたべます。", "みずをのみます。"], 2),
  ],
});
