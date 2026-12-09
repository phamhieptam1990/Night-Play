/* Chương 6: Ẩn dụ, cường điệu và giảm nhẹ */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(6, {
  title: L("Ẩn dụ, cường điệu và nói giảm", "Metaphor, hyperbole and understatement"),
  cando: {
    vi: ["Dùng ẩn dụ, cường điệu và nói giảm có chủ ý", "Nhận ra mỉa mai và hài hước kiểu Anh", "Dùng phép phủ định kép (litotes) để nói giảm"],
    en: ["I can use metaphor, hyperbole and understatement on purpose", "I can recognise irony and British-style humour", "I can use litotes (double negatives) to soften a claim"],
  },
  vocab: {
    title: L("Từ vựng: thủ pháp tu từ", "Vocabulary: rhetorical devices"),
    words: [
      { t: "hyperbole", vi: "phép cường điệu", ipa: "haɪˈpɜrbəli", ex: "'I've told you a million times' is classic hyperbole.", exVi: "'Tôi đã nói cả triệu lần rồi' là cường điệu điển hình." },
      { t: "understatement", vi: "lối nói giảm", ipa: "ˈʌndərˌsteɪtmənt", ex: "Calling the storm 'a bit breezy' was quite an understatement.", exVi: "Gọi cơn bão là 'hơi có gió' là nói giảm khá nhiều." },
      { t: "litotes", vi: "phép phủ định kép để nói giảm", ipa: "ˈlaɪtəˌtiz", ex: "'Not bad at all' is a typical use of litotes.", exVi: "'Không tệ chút nào' là cách dùng litotes điển hình." },
      { t: "irony", vi: "sự mỉa mai, trớ trêu", ipa: "ˈaɪrəni", ex: "The irony is that the fire station burned down.", exVi: "Điều trớ trêu là trạm cứu hỏa lại bị cháy." },
      { t: "sarcasm", vi: "lời châm biếm", ipa: "ˈsɑrˌkæzəm", ex: "His sarcasm was lost on the new staff.", exVi: "Lời châm biếm của anh ấy khiến nhân viên mới không hiểu." },
      { t: "metaphor", vi: "ẩn dụ", ipa: "ˈmɛtəˌfɔr", ex: "Time is money is a familiar metaphor.", exVi: "Thời gian là tiền bạc là một ẩn dụ quen thuộc." },
      { t: "figure of speech", vi: "biện pháp tu từ", ipa: "ˈfɪɡjər ʌv spitʃ", ex: "Do not take this figure of speech literally.", exVi: "Đừng hiểu biện pháp tu từ này theo nghĩa đen." },
      { t: "tongue-in-cheek", vi: "nói đùa nửa thật nửa giỡn", ipa: "ˌtʌŋ ɪn ˈtʃik", ex: "It was a tongue-in-cheek remark, not a real complaint.", exVi: "Đó là lời nói đùa nửa thật, không phải phàn nàn thật." },
      { t: "dry wit", vi: "óc hài hước khô khan", ipa: "draɪ wɪt", ex: "British humour often relies on dry wit.", exVi: "Hài hước Anh thường dựa vào óc hài khô khan." },
      { t: "overblown", vi: "thổi phồng, quá đà", ipa: "ˌoʊvərˈbloʊn", ex: "The press coverage was overblown and misleading.", exVi: "Tin tức báo chí bị thổi phồng và gây hiểu lầm." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: phủ định kép và so sánh bóng bẩy", "Grammar: litotes and figurative comparison"),
    body: {
      point: L("Nói giảm bằng phủ định kép (not unlike, no small…), nói quá bằng so sánh tuyệt đối, và ẩn dụ giữ nhất quán", "Understate with double negatives (not unlike, no small…), overstate with extreme comparison, and keep metaphors consistent"),
      rule: L(
        "Litotes: phủ định điều ngược lại để nói giảm: not unlike (khá giống), no mean feat (không phải thành tích nhỏ), not a little worried (khá lo), hardly unexpected (khá dễ đoán). " +
        "Cường điệu dùng mức cực đoan: I'm starving; This bag weighs a ton; the experience was beyond words. Dùng vừa phải, tránh trong văn bản khoa học. " +
        "Ẩn dụ cần nhất quán: đừng trộn 'We must nip this problem in the bud before it sinks the ship'. Mỉa mai thường nói điều ngược lại với ý thật, kèm ngữ điệu: Oh, brilliant, another delay. Khi viết, nó dễ bị hiểu nhầm nên cần ngữ cảnh rõ.",
        "Litotes denies the opposite to soften a claim: not unlike (fairly similar), no mean feat (a real achievement), not a little worried (quite worried), hardly unexpected (rather predictable). " +
        "Hyperbole uses extremes: I'm starving; This bag weighs a ton; the experience was beyond words. Use it sparingly and not in scientific text. " +
        "Keep metaphors consistent: avoid mixing 'We must nip this problem in the bud before it sinks the ship'. Irony often says the opposite of what is meant, with intonation: Oh, brilliant, another delay. In writing it is easily misread, so context must be clear."
      ),
      examples: [
        { t: "Finishing the marathon in that heat was no mean feat.", vi: "Chạy xong marathon trong cái nóng đó không phải thành tích nhỏ." },
        { t: "Her style is not unlike that of her mentor.", vi: "Phong cách của cô ấy khá giống người thầy." },
        { t: "I was not a little annoyed by the delay.", vi: "Tôi khá bực vì sự chậm trễ." },
        { t: "The queue was a mile long, and I waited an eternity.", vi: "Hàng dài cả dặm và tôi đợi cả thế kỷ." },
        { t: "Oh, wonderful, the train is cancelled again.", vi: "Ôi tuyệt, chuyến tàu lại bị huỷ (mỉa mai)." },
      ],
      quiz: [
        mc(["'No mean feat' nghĩa là gì?", "What does 'no mean feat' mean?"], ["A bad result", "A real achievement", "A small task"], 1),
        mc(["Câu nào là nói giảm (litotes)?", "Which sentence is litotes?"], ["It was a disaster.", "It was not unimpressive.", "It was the worst ever."], 1),
        fill("Her style is not ___ that of her mentor. (unlike)", "unlike"),
        order(["Finishing", "that", "race", "was", "no", "mean", "feat."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kiểu hài hước khô khan", "Listening: dry humour"),
    body: {
      dialog: [
        { who: "A", t: "How was the flight? I heard there was a storm.", vi: "Chuyến bay thế nào? Nghe nói có bão." },
        { who: "B", t: "A bit bumpy, which is quite an understatement. I thought we were all doomed.", vi: "Hơi xóc, nói thế là nói giảm khá nhiều. Tôi tưởng ai cũng chết chắc." },
        { who: "A", t: "That sounds like hyperbole. Surely it was not that bad.", vi: "Nghe như cường điệu. Chắc không tệ đến thế." },
        { who: "B", t: "Fine, tongue-in-cheek aside, it was not a little frightening.", vi: "Được rồi, đùa sang bên, nó khá đáng sợ." },
        { who: "A", t: "And the airline lost your bag? The irony is, you had insured it yesterday.", vi: "Và hãng làm mất hành lý? Trớ trêu là hôm qua bạn vừa mua bảo hiểm." },
        { who: "B", t: "Oh, brilliant. I do admire your dry wit.", vi: "Ôi tuyệt. Tôi phải khen óc hài khô khan của bạn." },
        { who: "A", t: "No mean feat, given the situation. Shall we get coffee?", vi: "Không phải thành tích nhỏ trong tình huống này. Đi uống cà phê chứ?" },
      ],
      quiz: [
        mc(["Chuyến bay thật sự thế nào?", "How was the flight really?"], ["Frightening", "Perfect", "Boring"], 0),
        mc(["Điều trớ trêu là gì?", "What is the irony?"], ["Bag lost after buying insurance", "The flight was early", "The coffee was cold"], 0),
        mc(["A khen B điều gì?", "What does B admire in A?"], ["Dry wit", "Punctuality", "Honesty"], 0),
        listen("A bit bumpy is quite an understatement.", ["A bit bumpy is quite an understatement.", "The flight was perfectly smooth.", "Understatements are bumpy."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể chuyện có ẩn dụ", "Talk to the AI teacher: a story with figures of speech"),
    body: {
      goal: L("Kể một câu chuyện ngắn có cường điệu, nói giảm và ít nhất một ẩn dụ nhất quán; sau đó giải thích bạn dùng thủ pháp nào.", "Tell a short story with hyperbole, understatement and at least one consistent metaphor, then explain which device you used."),
      mustUse: ["understatement", "no mean feat", "not unlike", "figure of speech"],
      opener: { t: "Tell me about the most chaotic day you have had recently, and make it vivid.", vi: "Hãy kể về ngày hỗn loạn nhất gần đây của bạn và làm cho nó sinh động." },
      persona: "new-friend",
      sit: "studygroup",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn có thủ pháp tu từ", "Task: write a paragraph with rhetorical devices"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu miêu tả một ngày bận rộn. Dùng ít nhất một cường điệu, một nói giảm (litotes) và hai từ trong bài.", "Write 6 to 8 sentences describing a busy day. Use at least one hyperbole, one understatement (litotes) and two words from the lesson."),
      model: { t: "My Monday was a marathon with no finish line. I had a million emails, and the first meeting was not unlike a court trial. Getting the report done by noon was no mean feat, and I was not a little relieved. The irony is that the coffee machine broke just when I needed it most. Calling it a busy day is quite an understatement, but I survived with my dry wit intact.", vi: "Thứ Hai của tôi là cuộc chạy marathon không có vạch đích. Tôi có cả triệu email, và cuộc họp đầu tiên khá giống một phiên toà. Xong báo cáo trước trưa không phải thành tích nhỏ, và tôi khá nhẹ nhõm. Điều trớ trêu là máy pha cà phê hỏng đúng lúc tôi cần nhất. Gọi đó là ngày bận rộn là nói giảm khá nhiều, nhưng tôi vẫn sống sót với óc hài khô khan." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Phép cường điệu\" là gì?", "Which word means \"cường điệu\"?"], ["Hyperbole", "Litotes", "Irony"], 0),
    mc(["\"Lối nói giảm\" là gì?", "Which word means \"nói giảm\"?"], ["Metaphor", "Understatement", "Sarcasm"], 1),
    mc(["Câu nào là mỉa mai?", "Which sentence is ironic?"], ["Oh great, another delay.", "The train is late.", "I like trains."], 0),
    mc(["'Not a little worried' nghĩa là?", "'Not a little worried' means?"], ["Slightly calm", "Quite worried", "Not worried"], 1),
    fill("Her style is not ___ her mentor's. (unlike)", "unlike"),
    fill("It was no ___ feat to finish in that heat. (mean)", "mean"),
    fill("The press coverage was ___ and misleading. (overblown)", "overblown"),
    fill("It was a ___ remark, not a real complaint. (tongue-in-cheek)", "tongue-in-cheek"),
    order(["The", "irony", "is", "that", "the", "station", "burned", "down."]),
    order(["Calling", "it", "windy", "is", "quite", "an", "understatement."]),
    listen("His sarcasm was lost on the new staff.", ["His sarcasm was lost on the new staff.", "His staff lost the sarcasm.", "The new staff loved sarcasm."], 0),
    listen("British humour often relies on dry wit.", ["British humour often relies on dry wit.", "British wit is always wet.", "Humour never relies on wit."], 0),
  ],
}, "c2");
