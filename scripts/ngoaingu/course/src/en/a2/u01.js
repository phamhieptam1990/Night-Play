/* Chương 1: Du lịch và kỳ nghỉ (quá khứ đơn: động từ có quy tắc và bất quy tắc) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(1, {
  title: L("Du lịch và kỳ nghỉ", "Travel and holidays"),
  cando: {
    vi: ["Kể về một chuyến đi đã qua", "Dùng quá khứ đơn với động từ có quy tắc và bất quy tắc", "Hỏi và trả lời về kỳ nghỉ của người khác"],
    en: ["I can tell about a past trip", "I can use the past simple with regular and irregular verbs", "I can ask and answer questions about someone's holiday"],
  },
  vocab: {
    title: L("Từ vựng: chuyến đi", "Vocabulary: a trip"),
    words: [
      { t: "trip", vi: "chuyến đi", ipa: "trɪp", ex: "We had a lovely trip to Hue.", exVi: "Chúng mình đã có một chuyến đi Huế rất vui." },
      { t: "ticket", vi: "vé", ipa: "ˈtɪkɪt", ex: "I bought two tickets for the train.", exVi: "Mình đã mua hai vé tàu." },
      { t: "passport", vi: "hộ chiếu", ipa: "ˈpæspɔrt", ex: "Don't forget your passport.", exVi: "Đừng quên hộ chiếu của bạn." },
      { t: "luggage", vi: "hành lý", ipa: "ˈlʌɡɪdʒ", ex: "My luggage was very heavy.", exVi: "Hành lý của mình rất nặng." },
      { t: "airport", vi: "sân bay", ipa: "ˈɛrˌpɔrt", ex: "We arrived at the airport at six.", exVi: "Chúng mình đến sân bay lúc sáu giờ." },
      { t: "hotel", vi: "khách sạn", ipa: "hoʊˈtɛl", ex: "The hotel was near the beach.", exVi: "Khách sạn ở gần bãi biển." },
      { t: "tourist", vi: "khách du lịch", ipa: "ˈtʊrɪst", ex: "Many tourists visit Ha Long Bay.", exVi: "Nhiều khách du lịch đến vịnh Hạ Long." },
      { t: "island", vi: "hòn đảo", ipa: "ˈaɪlənd", ex: "We took a boat to the island.", exVi: "Chúng mình đi thuyền ra đảo." },
      { t: "journey", vi: "hành trình, quãng đường đi", ipa: "ˈdʒɜrni", ex: "The journey took five hours.", exVi: "Hành trình mất năm tiếng." },
      { t: "souvenir", vi: "quà lưu niệm", ipa: "ˌsuvəˈnɪr", ex: "I bought a souvenir for my mother.", exVi: "Mình đã mua một món quà lưu niệm cho mẹ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: quá khứ đơn", "Grammar: the past simple"),
    body: {
      point: L("Kể về chuyến đi đã qua bằng quá khứ đơn", "Telling about a past trip with the past simple"),
      rule: L(
        "Động từ có quy tắc thêm -ed: visit → visited. Động từ tận cùng -e chỉ thêm -d: live → lived. Động từ có một nguyên âm + một phụ âm thì gấp đôi phụ âm: stop → stopped. " +
        "Tận cùng phụ âm + y thì đổi y thành -ied: study → studied. Động từ bất quy tắc phải học thuộc: take → took, buy → bought, leave → left, meet → met. " +
        "Phủ định: didn't + động từ nguyên mẫu (I didn't buy). Câu hỏi: Did + chủ ngữ + động từ nguyên mẫu? (Did you take photos?).",
        "Regular verbs add -ed: visit → visited. Verbs ending in -e add -d: live → lived. One vowel + one consonant doubles the consonant: stop → stopped. " +
        "Consonant + y changes to -ied: study → studied. Irregular verbs must be learned: take → took, buy → bought, leave → left, meet → met. " +
        "Negative: didn't + base verb (I didn't buy). Question: Did + subject + base verb? (Did you take photos?)."
      ),
      examples: [
        { t: "We stopped at a small village.", vi: "Chúng mình đã dừng lại ở một ngôi làng nhỏ." },
        { t: "She took a lot of photos.", vi: "Cô ấy đã chụp rất nhiều ảnh." },
        { t: "I bought a hat on the island.", vi: "Mình đã mua một chiếc mũ trên đảo." },
        { t: "They left the hotel at nine.", vi: "Họ rời khách sạn lúc chín giờ." },
        { t: "We didn't have much time.", vi: "Chúng mình đã không có nhiều thời gian." },
        { t: "Did you meet any tourists?", vi: "Bạn có gặp du khách nào không?" },
      ],
      quiz: [
        fill("Last year we ___ a lot of photos in Hoi An. (take)", "took", ["Take là động từ bất quy tắc: take → took.", "Take is irregular: take → took."]),
        fill("She ___ her bag at the airport. (leave)", "left"),
        mc(["Quá khứ của stop là gì?", "What is the past of stop?"], ["stoped", "stopped", "stopt"], 1, ["Một nguyên âm + một phụ âm thì gấp đôi phụ âm.", "One vowel + one consonant: double the consonant."]),
        order(["Did", "you", "take", "the", "train?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kể về kỳ nghỉ", "Listening: telling about a holiday"),
    body: {
      dialog: [
        { who: "A", t: "Hi Lan! How was your holiday?", vi: "Chào Lan! Kỳ nghỉ của bạn thế nào?" },
        { who: "B", t: "It was wonderful. We went to Phu Quoc island.", vi: "Tuyệt vời lắm. Chúng mình đã đi đảo Phú Quốc." },
        { who: "A", t: "How did you get there?", vi: "Các bạn đã đi đến đó bằng gì?" },
        { who: "B", t: "We took a plane. The journey was short.", vi: "Chúng mình đi máy bay. Hành trình rất ngắn." },
        { who: "A", t: "Did you stay in a hotel?", vi: "Các bạn có ở khách sạn không?" },
        { who: "B", t: "Yes, a small hotel near the beach.", vi: "Có, một khách sạn nhỏ gần bãi biển." },
        { who: "A", t: "Did you buy any souvenirs?", vi: "Bạn có mua quà lưu niệm nào không?" },
        { who: "B", t: "Yes! I bought a shell necklace for my sister.", vi: "Có! Mình đã mua một chiếc vòng cổ vỏ sò cho em gái." },
      ],
      quiz: [
        mc(["Lan đã đi đâu?", "Where did Lan go?"], ["Da Lat", "Phu Quoc", "Hue"], 1),
        mc(["Họ đi bằng gì?", "How did they travel?"], ["By train", "By bus", "By plane"], 2),
        mc(["Lan mua quà gì cho em gái?", "What did Lan buy for her sister?"], ["A hat", "A necklace", "A bag"], 1),
        listen("We took a plane to the island.", ["We took a boat to the island.", "We took a plane to the island.", "We took a train to the island."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: chuyến đi gần nhất", "Talk to the AI teacher: your last trip"),
    body: {
      goal: L("Kể về một chuyến đi: đi đâu, đi bằng gì, làm gì và cảm thấy thế nào.", "Tell about a trip: where you went, how you travelled, what you did and how you felt."),
      mustUse: ["I went to", "We took", "I bought", "Did you", "It was"],
      opener: { t: "Hi! Tell me about your last trip. Where did you go?", vi: "Chào bạn! Kể mình nghe chuyến đi gần nhất của bạn nhé. Bạn đã đi đâu?" },
      persona: "new-friend",
      sit: "flight",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về một chuyến đi", "Task: write about a trip"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một chuyến đi: đi đâu, đi bằng gì, ở đâu, mua gì và bạn thích gì nhất.", "Write 4 to 5 sentences about a trip: where you went, how you travelled, where you stayed, what you bought and what you liked best."),
      model: { t: "Last summer I went to Da Nang with my family. We took a train. We stayed in a small hotel near the beach. I bought a souvenir for my friend. I loved the sea.", vi: "Hè năm ngoái mình đã đi Đà Nẵng cùng gia đình. Chúng mình đi tàu. Chúng mình ở một khách sạn nhỏ gần biển. Mình đã mua một món quà lưu niệm cho bạn. Mình rất thích biển." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Hộ chiếu\" tiếng Anh là gì?", "What is \"hộ chiếu\" in English?"], ["Ticket", "Passport", "Luggage"], 1),
    mc(["\"Hòn đảo\" tiếng Anh là gì?", "Which word means \"hòn đảo\"?"], ["Island", "Airport", "Journey"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["We didn't bought tickets.", "We didn't buy tickets.", "We didn't buyed tickets."], 1, ["Sau didn't dùng động từ nguyên mẫu.", "After didn't use the base verb."]),
    mc(["Quá khứ của study là gì?", "What is the past of study?"], ["studyed", "studied", "studid"], 1),
    fill("Yesterday I ___ my luggage at the hotel. (leave)", "left"),
    fill("We ___ a boat to the island. (take)", "took"),
    fill("She ___ in Hanoi for two years. (live)", "lived"),
    fill("___ you buy a souvenir? (did/do)", "Did"),
    order(["We", "took", "a", "lot", "of", "photos."]),
    order(["Did", "you", "meet", "a", "tourist?"]),
    listen("The journey took five hours.", ["The journey took five hours.", "The journey took four hours.", "The trip took five hours."], 0),
    listen("I left my passport at the hotel.", ["I lost my passport at the hotel.", "I left my passport at the hotel.", "I left my ticket at the hotel."], 1),
  ],
}, "a2");
