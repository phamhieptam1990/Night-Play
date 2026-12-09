/* Chương 10: Diễn giải và tóm lược (paraphrase, précis) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(10, {
  title: L("Diễn giải và tóm lược", "Paraphrase and précis"),
  cando: {
    vi: ["Diễn giải lại văn bản dài bằng từ và cấu trúc khác mà giữ nguyên ý", "Tóm lược gọn, đủ ý chính", "Dùng động từ tường thuật chính xác để thuật lại lập luận người khác"],
    en: ["I can restate a long text in different words and structures without losing meaning", "I can summarise concisely and keep the key points", "I can use precise reporting verbs to relay others' arguments"],
  },
  vocab: {
    title: L("Từ vựng: diễn giải và tóm lược", "Vocabulary: paraphrasing and summarising"),
    words: [
      { t: "paraphrase", vi: "diễn giải lại bằng lời khác", ipa: "ˈpærəˌfreɪz", ex: "Please paraphrase the paragraph in your own words.", exVi: "Hãy diễn giải đoạn văn bằng lời của bạn." },
      { t: "précis", vi: "bản tóm lược", ipa: "ˈpreɪsi", ex: "Write a précis of the article in 80 words.", exVi: "Hãy viết bản tóm lược bài báo trong 80 từ." },
      { t: "distil", vi: "chắt lọc", ipa: "dɪˈstɪl", ex: "The report distils twenty pages into one clear message.", exVi: "Báo cáo chắt lọc hai mươi trang thành một thông điệp rõ ràng." },
      { t: "gist", vi: "ý chính", ipa: "dʒɪst", ex: "Can you give me the gist of the argument?", exVi: "Bạn cho tôi biết ý chính của lập luận được không?" },
      { t: "reiterate", vi: "nhắc lại (để nhấn mạnh)", ipa: "riˈɪtəˌreɪt", ex: "Let me reiterate our main concern.", exVi: "Để tôi nhắc lại mối quan ngại chính của chúng tôi." },
      { t: "allude to", vi: "ám chỉ, nhắc gián tiếp", ipa: "əˈlud tu", ex: "She chose to allude to the problem without naming it.", exVi: "Cô ấy chọn nhắc gián tiếp đến vấn đề mà không nêu tên." },
      { t: "assert", vi: "khẳng định mạnh mẽ", ipa: "əˈsɜrt", ex: "The author asserts that growth is slowing.", exVi: "Tác giả khẳng định tăng trưởng đang chậm lại." },
      { t: "contend", vi: "cho rằng, lập luận", ipa: "kənˈtɛnd", ex: "Critics contend that the tax is unfair.", exVi: "Giới phê bình cho rằng thuế này không công bằng." },
      { t: "concisely", vi: "một cách ngắn gọn", ipa: "kənˈsaɪsli", ex: "She summarised the debate concisely.", exVi: "Cô ấy tóm tắt cuộc tranh luận một cách ngắn gọn." },
      { t: "in other words", vi: "nói cách khác", ipa: "ɪn ˈʌðər wɜrdz", ex: "In other words, the plan was too costly.", exVi: "Nói cách khác, kế hoạch quá tốn kém." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: diễn giải và động từ tường thuật", "Grammar: paraphrasing and reporting verbs"),
    body: {
      point: L("Diễn giải tốt đổi cả từ vựng lẫn cấu trúc; động từ tường thuật chọn đúng thể hiện thái độ của người viết", "Good paraphrase changes both vocabulary and structure; the right reporting verb shows the writer's stance"),
      rule: L(
        "Bốn kỹ thuật diễn giải: (1) đồng nghĩa (big increase → sharp rise); (2) đổi từ loại (decide → decision, quick → quickly); (3) đổi cấu trúc (chủ động ↔ bị động, mệnh đề ↔ cụm danh từ); (4) đổi trật tự ý. Không chỉ thay từ vì sẽ giữ nguyên khung gốc và dễ bị coi là sao chép. " +
        "Tóm lược: bỏ ví dụ, số liệu phụ, lặp ý; giữ luận điểm và kết luận; thường ngắn bằng một phần ba đến một nửa. " +
        "Động từ tường thuật mang thái độ: claim (nghi ngờ), assert (chắc chắn), contend (lập luận), allude to (gián tiếp), concede (nhượng bộ), maintain (giữ quan điểm). Dùng cấu trúc: The author asserts that…, It is claimed that… và đổi thì lùi một bậc khi thuật lại.",
        "Four paraphrase techniques: (1) synonyms (big increase → sharp rise); (2) word class change (decide → decision, quick → quickly); (3) structure change (active ↔ passive, clause ↔ noun phrase); (4) reordering of ideas. Swapping words alone keeps the original frame and may count as copying. " +
        "A précis drops examples, minor figures and repetition; it keeps the thesis and conclusion; typically one third to one half of the length. " +
        "Reporting verbs carry stance: claim (doubt), assert (certainty), contend (argue), allude to (indirectly), concede (grant), maintain (hold a view). Patterns: The author asserts that…, It is claimed that…, and shift tenses back when reporting."
      ),
      examples: [
        { t: "There was a big increase in prices. → Prices rose sharply.", vi: "Giá tăng mạnh. (đổi từ loại và cấu trúc)" },
        { t: "The author contends that wages must rise.", vi: "Tác giả cho rằng lương phải tăng." },
        { t: "It is claimed that the system is flawless, but the evidence is thin.", vi: "Người ta nói hệ thống hoàn hảo, nhưng bằng chứng mỏng." },
        { t: "She alluded to earlier failures without naming them.", vi: "Cô ấy nhắc gián tiếp những thất bại trước mà không nêu tên." },
        { t: "In other words, the scheme saved money, albeit only briefly.", vi: "Nói cách khác, chương trình tiết kiệm tiền, dù chỉ trong thời gian ngắn." },
      ],
      quiz: [
        mc(["Cách diễn giải nào tốt hơn cho 'Many people left the city'?", "Which is the better paraphrase of 'Many people left the city'?"], ["Numerous residents moved out of the city.", "Many people went the city.", "Many persons left the town."], 0),
        mc(["Động từ nào thể hiện sự nghi ngờ?", "Which verb signals doubt?"], ["assert", "claim", "prove"], 1),
        fill("She ___ to earlier failures without naming them. (alluded)", "alluded"),
        order(["Critics", "contend", "that", "the", "tax", "is", "unfair."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tóm tắt một bài giảng", "Listening: summarising a lecture"),
    body: {
      dialog: [
        { who: "A", t: "Could you give me the gist of the lecture? I missed the second half.", vi: "Bạn cho tôi ý chính bài giảng được không? Tôi bỏ lỡ nửa sau." },
        { who: "B", t: "The professor contends that urban green spaces improve public health.", vi: "Giáo sư cho rằng không gian xanh đô thị cải thiện sức khoẻ cộng đồng." },
        { who: "A", t: "And what evidence did she cite?", vi: "Cô ấy dẫn bằng chứng gì?" },
        { who: "B", t: "Several studies. She also alluded to a failed project in Leeds without naming the cause.", vi: "Vài nghiên cứu. Cô ấy cũng nhắc gián tiếp một dự án thất bại ở Leeds mà không nêu nguyên nhân." },
        { who: "A", t: "I see. In other words, the case is strong but not airtight.", vi: "Tôi hiểu. Nói cách khác, lập luận mạnh nhưng chưa kín kẽ." },
        { who: "B", t: "Exactly. She reiterated that more research is needed.", vi: "Đúng. Cô ấy nhắc lại rằng cần thêm nghiên cứu." },
        { who: "A", t: "Good. I will write a précis and distil the main points into one page.", vi: "Tốt. Tôi sẽ viết bản tóm lược và chắt lọc ý chính vào một trang." },
      ],
      quiz: [
        mc(["Giáo sư cho rằng điều gì?", "What does the professor contend?"], ["Green spaces improve health", "Cities should shrink", "Parks cost too much"], 0),
        mc(["Cô ấy nhắc gián tiếp điều gì?", "What did she allude to?"], ["A failed project", "A famous book", "Her salary"], 0),
        mc(["A sẽ làm gì?", "What will A do?"], ["Write a précis", "Skip the class", "Call the professor"], 0),
        listen("In other words, the case is strong but not airtight.", ["In other words, the case is strong but not airtight.", "The case is weak and wrong.", "The words are in a case."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tóm lược lại bài nghe", "Talk to the AI teacher: restating what you heard"),
    body: {
      goal: L("Nghe giáo viên AI kể một đoạn ý kiến, rồi tóm lược bằng lời khác trong 3 đến 4 câu, dùng động từ tường thuật phù hợp thái độ.", "Listen to the AI teacher describe an opinion, then summarise it in your own words in 3 to 4 sentences using reporting verbs that match the stance."),
      mustUse: ["contend", "in other words", "the gist", "allude to"],
      opener: { t: "Here is a view: cities should ban private cars from their centres because pollution harms children, although shops fear losing business. Give me the gist in your own words.", vi: "Đây là một quan điểm: thành phố nên cấm xe cá nhân ở trung tâm vì ô nhiễm hại trẻ em, dù các cửa hàng sợ mất khách. Hãy nêu ý chính bằng lời của bạn." },
      persona: "new-friend",
      sit: "studygroup",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết bản tóm lược", "Task: write a précis"),
    body: {
      kind: "write",
      prompt: L("Viết bản tóm lược 5 đến 7 câu cho một bài báo bạn đã đọc (hoặc tự chọn chủ đề). Diễn giải, không sao chép, dùng ít nhất hai động từ tường thuật và hai từ trong bài.", "Write a 5 to 7 sentence précis of an article you read (or any topic). Paraphrase, do not copy, and use at least two reporting verbs and two words from the lesson."),
      model: { t: "The article contends that remote work has reshaped city life. In other words, fewer commuters have left central shops without customers. The author asserts that firms should redesign offices instead of closing them, and alludes to a pilot in Dublin that attracted staff back. The gist is that flexibility works best when paired with good spaces. The writer reiterates that more data is required before drawing firm conclusions.", vi: "Bài báo cho rằng làm việc từ xa đã định hình lại đời sống thành phố. Nói cách khác, ít người đi làm hơn khiến các cửa hàng trung tâm vắng khách. Tác giả khẳng định các công ty nên thiết kế lại văn phòng thay vì đóng cửa, và nhắc gián tiếp một dự án thí điểm ở Dublin đã thu hút nhân viên quay lại. Ý chính là sự linh hoạt hiệu quả nhất khi đi cùng không gian tốt. Tác giả nhắc lại rằng cần thêm dữ liệu trước khi kết luận chắc chắn." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Diễn giải lại\" là gì?", "Which word means \"diễn giải lại\"?"], ["Paraphrase", "Reiterate", "Contend"], 0),
    mc(["\"Ý chính\" là gì?", "Which word means \"ý chính\"?"], ["Gist", "Précis", "Distil"], 0),
    mc(["Động từ nào thể hiện sự chắc chắn?", "Which verb signals certainty?"], ["claim", "assert", "allude"], 1),
    mc(["Cách diễn giải nào đổi cấu trúc?", "Which paraphrase changes the structure?"], ["Prices rose sharply. / There was a sharp rise in prices.", "Prices rose. / Prices rose.", "Costs went. / Costs went."], 0),
    fill("Critics ___ that the tax is unfair. (contend)", "contend"),
    fill("Let me ___ our main concern. (reiterate)", "reiterate"),
    fill("She summarised the debate ___. (concisely)", "concisely"),
    fill("The report ___ twenty pages into one message. (distils)", "distils"),
    order(["In", "other", "words,", "the", "plan", "was", "too", "costly."]),
    order(["Please", "paraphrase", "the", "paragraph", "in", "your", "own", "words."]),
    listen("Can you give me the gist of the argument?", ["Can you give me the gist of the argument?", "Can you argue with me?", "The gist is a long argument."], 0),
    listen("She chose to allude to the problem without naming it.", ["She named the problem loudly.", "She alluded to the problem without naming it.", "She never saw the problem."], 1),
  ],
}, "c2");
