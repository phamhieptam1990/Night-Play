/* Chương 10: Cuối tuần vừa rồi (quá khứ đơn cơ bản) */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng động từ quá khứ (was, went, watched...)", en: "Uses past verbs (was, went, watched...)" },
  { k: "sentences", vi: "Nói/viết thành câu đầy đủ ở quá khứ", en: "Complete sentences in the past" },
  { k: "fluency", vi: "Rõ ràng, kể theo thứ tự thời gian", en: "Clear, in time order" },
];
module.exports = unit(10, {
  title: L("Cuối tuần vừa rồi", "Last weekend"),
  cando: {
    vi: ["Kể về điều đã làm cuối tuần vừa rồi", "Dùng yesterday, last, ago", "Hỏi bạn đã làm gì bằng Did you...?"],
    en: ["I can tell what I did last weekend", "I can use yesterday, last and ago", "I can ask a friend what they did with Did you...?"],
  },
  vocab: {
    title: L("Từ vựng: kể chuyện đã qua", "Vocabulary: talking about the past"),
    words: [
      { t: "yesterday", vi: "hôm qua", ipa: "ˈjɛstərˌdeɪ", ex: "Yesterday I was at home.", exVi: "Hôm qua mình ở nhà." },
      { t: "weekend", vi: "cuối tuần", ipa: "ˈwikˌɛnd", ex: "I love the weekend.", exVi: "Mình yêu cuối tuần." },
      { t: "last", vi: "trước, vừa rồi", ipa: "læst", ex: "Last Sunday was fun.", exVi: "Chủ nhật vừa rồi rất vui." },
      { t: "ago", vi: "cách đây", ipa: "əˈɡoʊ", ex: "I saw him two days ago.", exVi: "Mình gặp cậu ấy cách đây hai ngày." },
      { t: "visit", vi: "thăm", ipa: "ˈvɪzɪt", ex: "We visited my grandparents.", exVi: "Chúng mình đã thăm ông bà." },
      { t: "watch", vi: "xem", ipa: "wɑtʃ", ex: "I watched a funny film.", exVi: "Mình đã xem một bộ phim hài." },
      { t: "play", vi: "chơi", ipa: "pleɪ", ex: "They played football.", exVi: "Họ đã chơi bóng đá." },
      { t: "stay", vi: "ở lại", ipa: "steɪ", ex: "She stayed at home.", exVi: "Cô ấy đã ở nhà." },
      { t: "go", vi: "đi", ipa: "ɡoʊ", ex: "We went to the beach.", exVi: "Chúng mình đã đi biển." },
      { t: "see", vi: "nhìn thấy, gặp", ipa: "si", ex: "I saw a big whale.", exVi: "Mình đã nhìn thấy một con cá voi lớn." },
      { t: "enjoy", vi: "thích thú, tận hưởng", ipa: "ɛnˈdʒɔɪ", ex: "We enjoyed the trip.", exVi: "Chúng mình đã rất thích chuyến đi." },
      { t: "tired", vi: "mệt", ipa: "ˈtaɪərd", ex: "I was tired after the game.", exVi: "Mình mệt sau trận đấu." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: quá khứ đơn cơ bản", "Grammar: basic simple past"),
    body: {
      point: L("Kể việc đã xảy ra: was/were, động từ thêm -ed và vài động từ bất quy tắc", "Telling what happened: was/were, verbs with -ed and a few irregular verbs"),
      rule: L(
        "Quá khứ của am/is là was, của are là were: I was tired. They were happy. Động từ thường thêm -ed: watch → watched, play → played, visit → visited. Một số động từ đổi dạng: " +
        "go → went, see → saw, eat → ate, have → had. Phủ định và nghi vấn dùng did + động từ nguyên mẫu: I didn't go. Did you go? Dấu hiệu: yesterday, last weekend, two days ago.",
        "The past of am/is is was, and of are is were: I was tired. They were happy. Regular verbs add -ed: watch → watched, play → played, visit → visited. Some verbs change: " +
        "go → went, see → saw, eat → ate, have → had. Negatives and questions use did + base verb: I didn't go. Did you go? Clues: yesterday, last weekend, two days ago."
      ),
      examples: [
        { t: "I was at home yesterday.", vi: "Hôm qua mình ở nhà." },
        { t: "We watched a movie last night.", vi: "Tối qua chúng mình đã xem phim." },
        { t: "She went to the beach.", vi: "Cô ấy đã đi biển." },
        { t: "I didn't play football.", vi: "Mình đã không chơi bóng đá." },
        { t: "Did you visit your uncle?", vi: "Bạn có đi thăm chú bạn không?" },
        { t: "Yes, I did. We had a great time.", vi: "Có. Chúng mình đã có khoảng thời gian tuyệt vời." },
      ],
      quiz: [
        fill("Yesterday I ___ tired. (am/was)", "was"),
        fill("We ___ to the park last Sunday. (go)", "went", ["Go là động từ bất quy tắc: go → went.", "Go is irregular: go → went."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I didn't went home.", "I didn't go home.", "I didn't goed home."], 1, ["Sau didn't dùng động từ nguyên mẫu.", "After didn't use the base verb."]),
        order(["Did", "you", "watch", "a", "movie?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kể chuyện cuối tuần", "Listening: telling about the weekend"),
    body: {
      dialog: [
        { who: "A", t: "Hi Tom! How was your weekend?", vi: "Chào Tom! Cuối tuần của bạn thế nào?" },
        { who: "B", t: "It was great! I went to the beach on Saturday.", vi: "Tuyệt lắm! Thứ Bảy mình đã đi biển." },
        { who: "A", t: "Wow! Did you swim?", vi: "Chà! Bạn có bơi không?" },
        { who: "B", t: "Yes, I did. And I played football with my cousins.", vi: "Có. Mình còn chơi bóng đá với các anh em họ." },
        { who: "A", t: "That sounds fun. What did you do on Sunday?", vi: "Nghe vui đấy. Chủ nhật bạn đã làm gì?" },
        { who: "B", t: "I stayed at home. I was tired.", vi: "Mình ở nhà. Mình mệt." },
        { who: "A", t: "Did you watch TV?", vi: "Bạn có xem tivi không?" },
        { who: "B", t: "Yes, I watched a cartoon. How about you?", vi: "Có, mình xem một bộ phim hoạt hình. Còn bạn thì sao?" },
      ],
      quiz: [
        mc(["Tom đã đi đâu hôm thứ Bảy?", "Where did Tom go on Saturday?"], ["The park", "The beach", "The market"], 1),
        mc(["Tom đã chơi gì với anh em họ?", "What did Tom play with his cousins?"], ["Football", "Chess", "Cards"], 0),
        mc(["Chủ nhật Tom cảm thấy thế nào?", "How did Tom feel on Sunday?"], ["Happy", "Tired", "Hungry"], 1),
        listen("I watched a cartoon.", ["I watched a cartoon.", "I washed a cartoon.", "I watch a cartoon."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: cuối tuần của bạn", "Talk to the AI teacher: your weekend"),
    body: {
      goal: L("Kể 3 việc bạn đã làm cuối tuần vừa rồi và hỏi lại người kia.", "Tell three things you did last weekend and ask the other person."),
      mustUse: ["I went", "I watched", "I was", "Did you", "last weekend"],
      opener: { t: "Hi! How was your weekend? What did you do?", vi: "Chào! Cuối tuần của bạn thế nào? Bạn đã làm gì?" },
      persona: "new-friend",
      sit: "weekend",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết nhật ký cuối tuần", "Task: write a weekend diary"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về cuối tuần vừa rồi. Dùng ít nhất một động từ bất quy tắc và một câu với was/were.", "Write 4 to 5 sentences about last weekend. Use at least one irregular verb and one sentence with was/were."),
      model: { t: "Last weekend I went to my grandparents' house. We cooked dinner together. I watched a movie with my grandfather. It was a great weekend. I was very happy.", vi: "Cuối tuần vừa rồi mình đã đến nhà ông bà. Chúng mình cùng nấu bữa tối. Mình đã xem phim với ông. Đó là một cuối tuần tuyệt vời. Mình rất vui." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Hôm qua\" tiếng Anh là gì?", "What is \"hôm qua\" in English?"], ["Tomorrow", "Yesterday", "Today"], 1),
    mc(["Quá khứ của go là gì?", "What is the past of go?"], ["Goed", "Went", "Gone"], 1),
    mc(["Quá khứ của see là gì?", "What is the past of see?"], ["Saw", "Seed", "Sees"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I watch TV yesterday.", "I watched TV yesterday.", "I watching TV yesterday."], 1),
    fill("We ___ the museum last week. (visit)", "visited"),
    fill("She ___ tired yesterday. (is)", "was"),
    fill("I ___ play football last Sunday. (negative)", "didn't"),
    fill("Did you ___ the beach? (enjoy/go to)", "enjoy", ["Điền động từ nguyên mẫu sau did.", "Use a base verb after did."]),
    order(["I", "went", "to", "the", "beach", "yesterday."]),
    order(["Did", "you", "stay", "at", "home?"]),
    listen("We visited my grandmother.", ["We visited my grandmother.", "We visit my grandmother.", "We visited my grandfather."], 0),
    listen("I saw him two days ago.", ["I saw him two days ago.", "I saw him two weeks ago.", "I see him two days ago."], 0),
  ],
});
