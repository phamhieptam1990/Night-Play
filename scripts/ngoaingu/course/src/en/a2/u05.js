/* Chương 5: Miêu tả người và nơi chốn (so sánh nhất) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(5, {
  title: L("Miêu tả người và nơi chốn", "Describing people and places"),
  cando: {
    vi: ["Miêu tả ngoại hình và tính cách của một người", "Miêu tả một nơi chốn mình biết", "Dùng so sánh nhất để nói ai hoặc cái gì nổi bật nhất"],
    en: ["I can describe how a person looks and what they are like", "I can describe a place I know", "I can use superlatives to say who or what is the most special"],
  },
  vocab: {
    title: L("Từ vựng: tính từ miêu tả", "Vocabulary: describing words"),
    words: [
      { t: "tall", vi: "cao", ipa: "tɔl", ex: "My brother is the tallest in the class.", exVi: "Anh trai mình cao nhất lớp." },
      { t: "slim", vi: "mảnh mai, gầy gọn", ipa: "slɪm", ex: "She is slim and has long hair.", exVi: "Cô ấy dong dỏng và có mái tóc dài." },
      { t: "friendly", vi: "thân thiện", ipa: "ˈfrɛndli", ex: "Our teacher is very friendly.", exVi: "Cô giáo của chúng mình rất thân thiện." },
      { t: "shy", vi: "nhút nhát, hay ngại", ipa: "ʃaɪ", ex: "He is shy with new people.", exVi: "Cậu ấy hay ngại khi gặp người mới." },
      { t: "polite", vi: "lịch sự", ipa: "pəˈlaɪt", ex: "A polite child says thank you.", exVi: "Một đứa trẻ lịch sự biết nói cảm ơn." },
      { t: "noisy", vi: "ồn ào", ipa: "ˈnɔɪzi", ex: "The market is noisy in the morning.", exVi: "Buổi sáng chợ rất ồn ào." },
      { t: "quiet", vi: "yên tĩnh", ipa: "ˈkwaɪət", ex: "My street is quiet at night.", exVi: "Đường nhà mình yên tĩnh vào ban đêm." },
      { t: "beautiful", vi: "đẹp", ipa: "ˈbjutəfəl", ex: "Ha Long Bay is beautiful.", exVi: "Vịnh Hạ Long rất đẹp." },
      { t: "modern", vi: "hiện đại", ipa: "ˈmɑdərn", ex: "The new library is very modern.", exVi: "Thư viện mới rất hiện đại." },
      { t: "clever", vi: "thông minh, lanh lợi", ipa: "ˈklɛvər", ex: "My cousin is clever at maths.", exVi: "Em họ mình học toán rất giỏi." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: so sánh nhất", "Grammar: superlatives"),
    body: {
      point: L("Nói ai hoặc cái gì nhất trong nhóm: the adj-est / the most adj", "Saying who or what is the most in a group: the adj-est / the most adj"),
      rule: L(
        "So sánh nhất dùng the. Tính từ ngắn thêm -est: tall → the tallest, quiet → the quietest. Tận cùng -e thêm -st: nice → the nicest. Gấp đôi phụ âm: big → the biggest. " +
        "Tận cùng phụ âm + y đổi thành -iest: easy → the easiest. Tính từ dài dùng the most: the most beautiful, the most modern. Bất quy tắc: good → the best, bad → the worst. " +
        "Thường đi với in (nơi chốn, nhóm) hoặc of (số nhiều): the tallest in my class, the best of all.",
        "Superlatives use the. Short adjectives add -est: tall → the tallest, quiet → the quietest. Ending in -e add -st: nice → the nicest. Double the consonant: big → the biggest. " +
        "Consonant + y changes to -iest: easy → the easiest. Long adjectives use the most: the most beautiful, the most modern. Irregular: good → the best, bad → the worst. " +
        "Often used with in (places, groups) or of (plural): the tallest in my class, the best of all."
      ),
      examples: [
        { t: "Nam is the tallest boy in our class.", vi: "Nam là bạn nam cao nhất lớp mình." },
        { t: "This is the quietest street in town.", vi: "Đây là con đường yên tĩnh nhất trong thị trấn." },
        { t: "She is the cleverest student.", vi: "Cô ấy là học sinh lanh lợi nhất." },
        { t: "That is the most modern building.", vi: "Đó là tòa nhà hiện đại nhất." },
        { t: "He is the most polite of all my friends.", vi: "Cậu ấy là người lịch sự nhất trong các bạn của mình." },
        { t: "This is the best day of my life.", vi: "Đây là ngày tuyệt vời nhất đời mình." },
      ],
      quiz: [
        fill("Anna is the ___ girl in the class. (tall)", "tallest", ["Tính từ ngắn thêm -est.", "Short adjectives add -est."]),
        fill("This is the ___ beautiful beach in Vietnam.", "most"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He is the most tall boy.", "He is the tallest boy.", "He is the tallest of boy."], 1),
        order(["She", "is", "the", "friendliest", "person", "I", "know."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: miêu tả một người bạn", "Listening: describing a friend"),
    body: {
      dialog: [
        { who: "A", t: "Who is your best friend, Mai?", vi: "Bạn thân nhất của bạn là ai, Mai?" },
        { who: "B", t: "It's Linh. She is the friendliest girl in our class.", vi: "Là Linh. Bạn ấy là bạn nữ thân thiện nhất lớp mình." },
        { who: "A", t: "What does she look like?", vi: "Bạn ấy trông thế nào?" },
        { who: "B", t: "She is tall and slim with long black hair.", vi: "Bạn ấy cao, dong dỏng và có mái tóc đen dài." },
        { who: "A", t: "Is she shy?", vi: "Bạn ấy có hay ngại không?" },
        { who: "B", t: "No, she isn't. She is clever and very funny.", vi: "Không đâu. Bạn ấy lanh lợi và rất vui tính." },
        { who: "A", t: "Where does she live?", vi: "Bạn ấy sống ở đâu?" },
        { who: "B", t: "In a modern flat in the quietest street in town.", vi: "Trong một căn hộ hiện đại ở con đường yên tĩnh nhất thị trấn." },
      ],
      quiz: [
        mc(["Linh trông thế nào?", "What does Linh look like?"], ["Short with short hair", "Tall and slim with long hair", "Tall with short hair"], 1),
        mc(["Linh có nhút nhát không?", "Is Linh shy?"], ["Yes", "No", "A little"], 1),
        mc(["Nhà Linh ở đâu?", "Where is Linh's flat?"], ["In the noisiest street", "In the quietest street", "At the mall"], 1),
        listen("She is the friendliest girl in our class.", ["She is the friendliest girl in our class.", "She is the tallest girl in our class.", "She is friendlier than my class."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tả người bạn quý", "Talk to the AI teacher: describing someone you like"),
    body: {
      goal: L("Tả một người bạn hoặc người thân (ngoại hình, tính cách) và một nơi bạn thích ở quê hoặc thành phố.", "Describe a friend or relative (looks, personality) and a place you like in your town."),
      mustUse: ["tall", "friendly", "the most", "the best", "He is"],
      opener: { t: "Hi! Tell me about your best friend. What is he or she like?", vi: "Chào bạn! Kể mình nghe về người bạn thân nhất của bạn nhé. Bạn ấy như thế nào?" },
      persona: "new-friend",
      sit: "event",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: tả người bạn thân", "Task: describe your best friend"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu tả một người bạn: ngoại hình, tính cách và vì sao bạn ấy là người bạn tốt nhất.", "Write 4 to 5 sentences about a friend: looks, personality and why they are the best friend."),
      model: { t: "My best friend is Minh. He is tall and clever. He is the most polite boy in our class. He is very friendly, so everyone likes him. He is the best friend in the world.", vi: "Bạn thân nhất của mình là Minh. Bạn ấy cao và lanh lợi. Bạn ấy là bạn nam lịch sự nhất lớp. Bạn ấy rất thân thiện nên ai cũng quý. Bạn ấy là người bạn tốt nhất trên đời." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Yên tĩnh\" tiếng Anh là gì?", "What is \"yên tĩnh\" in English?"], ["Noisy", "Quiet", "Shy"], 1),
    mc(["\"Lịch sự\" tiếng Anh là gì?", "Which word means \"lịch sự\"?"], ["Polite", "Modern", "Clever"], 0),
    mc(["So sánh nhất của bad là gì?", "What is the superlative of bad?"], ["the baddest", "the worst", "the most bad"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["It is the most big city.", "It is the biggest city.", "It is the bigest city."], 1),
    fill("Lan is the ___ girl in the class. (clever)", "cleverest"),
    fill("This is the ___ modern building in town.", "most"),
    fill("He is the ___ boy in our team. (tall)", "tallest"),
    fill("This is the ___ day of my life. (good)", "best"),
    order(["She", "is", "the", "friendliest", "girl", "here."]),
    order(["This", "is", "the", "quietest", "street", "in", "town."]),
    listen("He is shy, but he is very polite.", ["He is shy, but he is very polite.", "He is noisy, but he is very polite.", "He is shy, but he is very clever."], 0),
    listen("This is the most beautiful beach in Vietnam.", ["This is the biggest beach in Vietnam.", "This is the most beautiful beach in Vietnam.", "This is the most modern beach in Vietnam."], 1),
  ],
}, "a2");
