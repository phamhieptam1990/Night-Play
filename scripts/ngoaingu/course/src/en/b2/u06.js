/* Chương 6: Du lịch và văn hóa (động từ khuyết thiếu trong quá khứ) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(6, {
  title: L("Du lịch và văn hóa", "Travel and cultures"),
  cando: {
    vi: ["Suy đoán về quá khứ với must have, might have, can't have", "Nói về điều lẽ ra nên hoặc không nên làm với should have", "Kể về những khác biệt văn hóa khi đi du lịch"],
    en: ["I can speculate about the past with must have, might have, can't have", "I can say what should or shouldn't have been done", "I can describe cultural differences when travelling"],
  },
  vocab: {
    title: L("Từ vựng: du lịch và văn hóa", "Vocabulary: travel and cultures"),
    words: [
      { t: "landmark", vi: "địa danh nổi tiếng", ipa: "ˈlændˌmɑrk", ex: "The tower is the best-known landmark in the city.", exVi: "Tòa tháp là địa danh nổi tiếng nhất thành phố." },
      { t: "folklore", vi: "văn hóa dân gian", ipa: "ˈfoʊkˌlɔr", ex: "The village is rich in folklore and old songs.", exVi: "Ngôi làng giàu văn hóa dân gian và những bài hát cũ." },
      { t: "monument", vi: "đài tưởng niệm, di tích", ipa: "ˈmɑnjəmənt", ex: "We visited a monument built in the twelfth century.", exVi: "Chúng mình đến thăm một di tích xây từ thế kỷ mười hai." },
      { t: "customs", vi: "hải quan", ipa: "ˈkʌstəmz", ex: "We waited in line at customs for an hour.", exVi: "Chúng mình xếp hàng ở hải quan cả tiếng." },
      { t: "itinerary", vi: "lịch trình", ipa: "aɪˈtɪnəˌrɛri", ex: "Our itinerary includes three cities in five days.", exVi: "Lịch trình của chúng mình gồm ba thành phố trong năm ngày." },
      { t: "sightseeing", vi: "tham quan", ipa: "ˈsaɪtˌsiɪŋ", ex: "We spent the morning sightseeing in the old quarter.", exVi: "Chúng mình dành buổi sáng tham quan khu phố cổ." },
      { t: "etiquette", vi: "phép lịch sự, nghi thức", ipa: "ˈɛtɪkɪt", ex: "Table etiquette is different in each country.", exVi: "Phép lịch sự khi ăn uống khác nhau ở mỗi nước." },
      { t: "misunderstanding", vi: "sự hiểu lầm", ipa: "ˌmɪsʌndərˈstændɪŋ", ex: "There was a small misunderstanding about the price.", exVi: "Đã có một sự hiểu lầm nhỏ về giá." },
      { t: "authentic", vi: "chính gốc, đích thực", ipa: "ɔˈθɛntɪk", ex: "We ate authentic street food in the market.", exVi: "Chúng mình đã ăn đồ ăn vỉa hè chính gốc ở chợ." },
      { t: "backpacker", vi: "người đi du lịch bụi", ipa: "ˈbækˌpækər", ex: "The backpacker slept in a hostel near the beach.", exVi: "Người đi du lịch bụi ngủ ở nhà trọ gần bãi biển." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: động từ khuyết thiếu trong quá khứ", "Grammar: modals in the past"),
    body: {
      point: L("Suy đoán và nhận xét về những việc đã xảy ra", "Speculating and commenting on things that have already happened"),
      rule: L(
        "Cấu trúc: modal + have + V3. Must have = chắc chắn đã xảy ra (He must have missed the bus). " +
        "Might/may/could have = có thể đã xảy ra (They might have lost their way). Can't/couldn't have = chắc chắn không xảy ra (She can't have left; her bag is here). " +
        "Should have = lẽ ra nên làm (You should have booked a hotel). Shouldn't have = lẽ ra không nên (We shouldn't have stayed so late). " +
        "Needn't have = đã làm nhưng không cần thiết (I needn't have brought a coat).",
        "Form: modal + have + past participle. Must have = sure it happened (He must have missed the bus). " +
        "Might/may/could have = it was possible (They might have lost their way). Can't/couldn't have = sure it did not happen (She can't have left; her bag is here). " +
        "Should have = it was the right thing to do (You should have booked a hotel). Shouldn't have = it was wrong (We shouldn't have stayed so late). " +
        "Needn't have = we did it but it was not necessary (I needn't have brought a coat)."
      ),
      examples: [
        { t: "He must have missed the flight; he isn't here.", vi: "Chắc anh ấy đã lỡ chuyến bay; anh ấy không có ở đây." },
        { t: "They might have lost their passports.", vi: "Có thể họ đã làm mất hộ chiếu." },
        { t: "She can't have forgotten the tickets; I saw them in her bag.", vi: "Cô ấy không thể đã quên vé; mình thấy chúng trong túi cô ấy." },
        { t: "You should have learned a few local words.", vi: "Lẽ ra bạn nên học vài từ địa phương." },
        { t: "We shouldn't have touched the sacred statue.", vi: "Lẽ ra chúng mình không nên chạm vào bức tượng thiêng." },
        { t: "I needn't have rushed; the tour started late.", vi: "Lẽ ra mình không cần vội; chuyến tham quan bắt đầu trễ." },
      ],
      quiz: [
        fill("He is very late. He must ___ missed the train. (have)", "have", ["Modal quá khứ: modal + have + V3.", "Past modal: modal + have + past participle."]),
        fill("You should have ___ about the custom first. (ask)", "asked", ["Sau have dùng V3.", "After have use the past participle."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She can't have gone; her coat is here.", "She can't had gone; her coat is here.", "She can't go; her coat was here."], 0, ["Dùng can't have + V3 để nói chắc chắn không xảy ra.", "Use can't have + past participle for something impossible."]),
        order(["We", "should", "have", "booked", "a", "hotel."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một chuyến đi nhiều chuyện", "Listening: a trip full of surprises"),
    body: {
      dialog: [
        { who: "A", t: "How was your trip to Japan, Nam?", vi: "Chuyến đi Nhật của bạn thế nào, Nam?" },
        { who: "B", t: "Wonderful, but I made some mistakes with etiquette.", vi: "Tuyệt vời, nhưng mình đã mắc vài lỗi về phép lịch sự." },
        { who: "A", t: "Like what?", vi: "Ví dụ như gì?" },
        { who: "B", t: "I should have taken off my shoes at the restaurant. People must have thought I was rude.", vi: "Lẽ ra mình nên cởi giày ở nhà hàng. Chắc mọi người đã nghĩ mình thô lỗ." },
        { who: "A", t: "I'm sure they understood. You were a tourist!", vi: "Mình chắc họ hiểu. Bạn là khách du lịch mà!" },
        { who: "B", t: "Maybe. Also, I lost my wallet. It might have fallen out on the train.", vi: "Có thể. Ngoài ra mình làm mất ví. Có thể nó rơi ra trên tàu." },
        { who: "A", t: "Did you find it at customs?", vi: "Bạn có tìm lại được ở hải quan không?" },
        { who: "B", t: "No, but a kind stranger returned it. I needn't have worried so much.", vi: "Không, nhưng một người lạ tốt bụng đã trả lại. Lẽ ra mình không cần lo nhiều như vậy." },
      ],
      quiz: [
        mc(["Nam đã mắc lỗi gì?", "What mistake did Nam make?"], ["He kept his shoes on", "He was late", "He lost his phone"], 0),
        mc(["Nam nghĩ ví rơi ở đâu?", "Where does Nam think his wallet fell?"], ["On the train", "At the hotel", "At the airport"], 0),
        mc(["Ai trả lại ví cho Nam?", "Who returned the wallet?"], ["A stranger", "A police officer", "His teacher"], 0),
        listen("I should have taken off my shoes.", ["I should have taken off my shoes.", "I should take off my shoes.", "I should took off my shoes."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: một chuyến đi của bạn", "Talk to the AI teacher: one of your trips"),
    body: {
      goal: L("Kể về một chuyến đi, nói điều lẽ ra nên làm khác và đoán điều đã xảy ra với dạng modal quá khứ.", "Tell about a trip, say what you should have done differently and guess what happened using past modals."),
      mustUse: ["I should have", "must have", "might have", "can't have", "I needn't have"],
      opener: { t: "Welcome! Tell me about a trip where something went wrong. What should you have done?", vi: "Chào bạn! Kể mình nghe về một chuyến đi có chuyện không suôn sẻ. Lẽ ra bạn nên làm gì?" },
      persona: "ask-way",
      sit: "immigration",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về một chuyến đi", "Task: write about a trip"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một chuyến đi. Dùng should have, must have hoặc might have.", "Write 4 to 5 sentences about a trip. Use should have, must have or might have."),
      model: { t: "Last summer we visited Da Nang. We should have booked our hotel earlier because it was full. The guide must have been tired, as he talked all day. I might have left my hat at the beach. We needn't have taken so many clothes. It was still the best trip of my year.", vi: "Hè năm ngoái chúng mình đi Đà Nẵng. Lẽ ra chúng mình nên đặt khách sạn sớm hơn vì nó đã hết phòng. Hướng dẫn viên chắc đã mệt, vì anh ấy nói cả ngày. Có thể mình đã bỏ quên mũ ở bãi biển. Lẽ ra chúng mình không cần mang nhiều quần áo vậy. Dù sao đó vẫn là chuyến đi hay nhất trong năm." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Phong tục\" tiếng Anh là gì?", "Which word means \"phong tục\"?"], ["Custom", "Souvenir", "Itinerary"], 0),
    mc(["\"Chính gốc, đích thực\" tiếng Anh là gì?", "What is \"chính gốc\" in English?"], ["Compulsory", "Sustainable", "Authentic"], 2),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He must have forgot the key.", "He must forgot the key.", "He must have forgotten the key."], 2),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["You should have asked first.", "You should asked first.", "You should have ask first."], 0, ["Dùng should have + V3.", "Use should have + past participle."]),
    fill("They might ___ taken the wrong bus. (have)", "have"),
    fill("She can't have ___ the news. (hear)", "heard"),
    fill("We ___ have stayed longer, but it was too late. (could)", "could"),
    fill("I needn't have ___ a taxi. (take)", "taken"),
    order(["You", "should", "have", "learned", "the", "customs."]),
    order(["He", "must", "have", "lost", "his", "way."]),
    listen("They might have missed the last bus.", ["They might miss the last bus.", "They might have missed the last bus.", "They might had missed the last bus."], 1),
    listen("We shouldn't have touched the statue.", ["We shouldn't have touched the statue.", "We shouldn't touch the statue.", "We couldn't touch the statue."], 0),
  ],
}, "b2");
