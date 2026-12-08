/* Chương 4: Mua sắm (so sánh hơn) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(4, {
  title: L("Mua sắm và so sánh", "Shopping and comparing"),
  cando: {
    vi: ["So sánh hai món đồ về giá và chất lượng", "Dùng so sánh hơn với tính từ ngắn và dài", "Hỏi giảm giá và đổi trả khi mua sắm"],
    en: ["I can compare two things by price and quality", "I can use comparatives with short and long adjectives", "I can ask about discounts and returns when shopping"],
  },
  vocab: {
    title: L("Từ vựng: đi mua sắm", "Vocabulary: going shopping"),
    words: [
      { t: "discount", vi: "giảm giá", ipa: "ˈdɪskaʊnt", ex: "This shop gives a ten percent discount.", exVi: "Cửa hàng này giảm giá mười phần trăm." },
      { t: "receipt", vi: "hóa đơn", ipa: "rɪˈsit", ex: "Keep your receipt, please.", exVi: "Bạn nhớ giữ hóa đơn nhé." },
      { t: "customer", vi: "khách hàng", ipa: "ˈkʌstəmər", ex: "The customer wants a bigger size.", exVi: "Vị khách muốn cỡ lớn hơn." },
      { t: "brand", vi: "thương hiệu", ipa: "brænd", ex: "This brand is very popular.", exVi: "Thương hiệu này rất nổi tiếng." },
      { t: "fashion", vi: "thời trang", ipa: "ˈfæʃən", ex: "She loves fashion magazines.", exVi: "Cô ấy thích tạp chí thời trang." },
      { t: "mall", vi: "trung tâm thương mại", ipa: "mɔl", ex: "We met at the mall.", exVi: "Chúng mình gặp nhau ở trung tâm thương mại." },
      { t: "queue", vi: "hàng người xếp hàng", ipa: "kju", ex: "There was a long queue at the till.", exVi: "Có một hàng dài ở quầy thanh toán." },
      { t: "bargain", vi: "món hời", ipa: "ˈbɑrɡɪn", ex: "These shoes were a real bargain.", exVi: "Đôi giày này đúng là một món hời." },
      { t: "refund", vi: "tiền hoàn lại", ipa: "ˈrifʌnd", ex: "I want a refund, please.", exVi: "Cho mình xin hoàn tiền." },
      { t: "shelf", vi: "kệ hàng", ipa: "ʃɛlf", ex: "The toys are on the top shelf.", exVi: "Đồ chơi ở trên kệ trên cùng." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: so sánh hơn", "Grammar: comparatives"),
    body: {
      point: L("So sánh hai người hoặc hai vật: adj-er than / more adj than", "Comparing two people or things: adj-er than / more adj than"),
      rule: L(
        "Tính từ ngắn thêm -er rồi dùng than: cheap → cheaper than, tall → taller than. Tận cùng -e chỉ thêm -r: nice → nicer. Một nguyên âm + một phụ âm thì gấp đôi: big → bigger. " +
        "Tận cùng phụ âm + y đổi thành -ier: easy → easier. Tính từ dài dùng more: more expensive than, more comfortable than. Bất quy tắc: good → better, bad → worse. " +
        "Nói bằng nhau: as ... as (as cheap as). Hỏi: Which is cheaper?",
        "Short adjectives add -er and use than: cheap → cheaper than, tall → taller than. Ending in -e add -r: nice → nicer. One vowel + one consonant doubles: big → bigger. " +
        "Consonant + y changes to -ier: easy → easier. Long adjectives use more: more expensive than, more comfortable than. Irregular: good → better, bad → worse. " +
        "To say equal: as ... as (as cheap as). Ask: Which is cheaper?"
      ),
      examples: [
        { t: "This bag is cheaper than that bag.", vi: "Chiếc cặp này rẻ hơn chiếc kia." },
        { t: "The mall is bigger than the market.", vi: "Trung tâm thương mại lớn hơn chợ." },
        { t: "This brand is more expensive than that one.", vi: "Thương hiệu này đắt hơn thương hiệu kia." },
        { t: "Online shopping is easier than going to the mall.", vi: "Mua sắm trực tuyến dễ hơn đi trung tâm thương mại." },
        { t: "These shoes are better than those.", vi: "Đôi giày này tốt hơn đôi kia." },
        { t: "Which one is cheaper?", vi: "Cái nào rẻ hơn?" },
      ],
      quiz: [
        fill("This jacket is ___ than that one. (cheap)", "cheaper", ["Tính từ ngắn thêm -er.", "Short adjectives add -er."]),
        fill("The mall is ___ than our market. (big)", "bigger"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["This phone is more cheap than that one.", "This phone is cheaper than that one.", "This phone is more cheaper than that one."], 1),
        order(["This", "shop", "is", "more", "expensive", "than", "that", "shop."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chọn đôi giày", "Listening: choosing a pair of shoes"),
    body: {
      dialog: [
        { who: "A", t: "Excuse me, I'm looking for some sports shoes.", vi: "Xin lỗi, mình đang tìm giày thể thao." },
        { who: "B", t: "Sure. These red shoes are very popular.", vi: "Vâng. Đôi giày đỏ này rất được ưa chuộng." },
        { who: "A", t: "How much are they?", vi: "Đôi này giá bao nhiêu?" },
        { who: "B", t: "Forty dollars. The blue ones are cheaper, only thirty.", vi: "Bốn mươi đô. Đôi màu xanh rẻ hơn, chỉ ba mươi." },
        { who: "A", t: "Are the blue ones as good as the red ones?", vi: "Đôi xanh có tốt bằng đôi đỏ không?" },
        { who: "B", t: "The red ones are lighter and more comfortable.", vi: "Đôi đỏ nhẹ hơn và thoải mái hơn." },
        { who: "A", t: "Then I'll take the red ones. Is there a discount?", vi: "Vậy mình lấy đôi đỏ. Có giảm giá không?" },
        { who: "B", t: "Yes, ten percent today. Here is your receipt.", vi: "Có, hôm nay giảm mười phần trăm. Hóa đơn của bạn đây." },
      ],
      quiz: [
        mc(["Đôi giày nào rẻ hơn?", "Which shoes are cheaper?"], ["The red ones", "The blue ones", "The black ones"], 1),
        mc(["Đôi đỏ thế nào?", "What are the red shoes like?"], ["Heavier", "Lighter and more comfortable", "Older"], 1),
        mc(["Khách mua đôi nào?", "Which shoes does the customer take?"], ["Red", "Blue", "None"], 0),
        listen("The blue ones are cheaper than the red ones.", ["The blue ones are cheaper than the red ones.", "The red ones are cheaper than the blue ones.", "The blue ones are bigger than the red ones."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: so sánh khi mua đồ", "Talk to the AI teacher: comparing things to buy"),
    body: {
      goal: L("Hỏi giá, so sánh hai món đồ và quyết định mua món nào, hỏi giảm giá.", "Ask prices, compare two items and decide which to buy; ask for a discount."),
      mustUse: ["cheaper than", "more expensive", "better than", "Which one", "Is there a discount"],
      opener: { t: "Hello! Welcome to our shop. What are you looking for today?", vi: "Xin chào! Chào mừng bạn đến cửa hàng. Hôm nay bạn muốn tìm gì?" },
      persona: "shop-clothes",
      sit: "market",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về hai món đồ", "Task: talk about two items"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu so sánh hai món đồ bạn muốn mua và nói bạn chọn món nào, vì sao.", "Say 3 to 4 sentences comparing two things you want to buy and say which one you choose and why."),
      model: { t: "I want a new bag. The red bag is cheaper than the black bag. But the black bag is bigger and better. I will buy the black bag.", vi: "Mình muốn mua cặp mới. Cặp đỏ rẻ hơn cặp đen. Nhưng cặp đen to hơn và tốt hơn. Mình sẽ mua cặp đen." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Hóa đơn\" tiếng Anh là gì?", "What is \"hóa đơn\" in English?"], ["Receipt", "Refund", "Queue"], 0),
    mc(["\"Món hời\" tiếng Anh là gì?", "Which word means \"món hời\"?"], ["Brand", "Bargain", "Shelf"], 1),
    mc(["So sánh hơn của good là gì?", "What is the comparative of good?"], ["gooder", "better", "more good"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["This shop is more big than that one.", "This shop is bigger than that one.", "This shop is more bigger than that one."], 1),
    fill("A bike is ___ than a car. (cheap)", "cheaper"),
    fill("This test is ___ than the last one. (easy)", "easier"),
    fill("The mall is ___ expensive than the market.", "more"),
    fill("My new phone is ___ than my old phone. (good)", "better"),
    order(["Which", "one", "is", "cheaper?"]),
    order(["Her", "bag", "is", "bigger", "than", "mine."]),
    listen("Is there a discount today?", ["Is there a refund today?", "Is there a discount today?", "Is there a bargain today?"], 1),
    listen("This brand is more expensive than that one.", ["This brand is cheaper than that one.", "This brand is more expensive than that one.", "This shop is more expensive than that one."], 1),
  ],
}, "a2");
