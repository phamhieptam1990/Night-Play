/* Chương 2: Khoa học và đổi mới (bị động nâng cao: have something done, it is said that) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(2, {
  title: L("Khoa học và đổi mới", "Science and innovation"),
  cando: {
    vi: ["Nói về việc người khác làm giúp bằng have something done", "Dùng It is said that và He is said to với thông tin chung", "Mô tả một phát minh hoặc nghiên cứu mới"],
    en: ["I can talk about services done for me with have something done", "I can use It is said that and He is said to for general reports", "I can describe a new invention or study"],
  },
  vocab: {
    title: L("Từ vựng: khoa học và đổi mới", "Vocabulary: science and innovation"),
    words: [
      { t: "breakthrough", vi: "bước đột phá", ipa: "ˈbreɪkˌθru", ex: "Doctors announced a breakthrough in cancer research.", exVi: "Các bác sĩ công bố một bước đột phá trong nghiên cứu ung thư." },
      { t: "invention", vi: "phát minh", ipa: "ɪnˈvɛnʃən", ex: "The telephone was a remarkable invention.", exVi: "Điện thoại là một phát minh đáng kinh ngạc." },
      { t: "experiment", vi: "thí nghiệm", ipa: "ɪkˈspɛrəmənt", ex: "We repeated the experiment three times.", exVi: "Chúng mình đã lặp lại thí nghiệm ba lần." },
      { t: "prototype", vi: "mẫu thử", ipa: "ˈproʊtəˌtaɪp", ex: "The team built a prototype of the new robot.", exVi: "Nhóm đã làm một mẫu thử của con robot mới." },
      { t: "researcher", vi: "nhà nghiên cứu", ipa: "ˈrisɜrtʃər", ex: "The researcher published her findings online.", exVi: "Nhà nghiên cứu đã đăng kết quả của cô ấy lên mạng." },
      { t: "laboratory", vi: "phòng thí nghiệm", ipa: "ˈlæbrəˌtɔri", ex: "Students must wear gloves in the laboratory.", exVi: "Học sinh phải đeo găng tay trong phòng thí nghiệm." },
      { t: "hypothesis", vi: "giả thuyết", ipa: "haɪˈpɑθəsɪs", ex: "Her hypothesis was proved wrong by the data.", exVi: "Giả thuyết của cô ấy bị dữ liệu chứng minh là sai." },
      { t: "renewable", vi: "có thể tái tạo", ipa: "rɪˈnuəbəl", ex: "Solar power is a renewable source of energy.", exVi: "Năng lượng mặt trời là nguồn năng lượng tái tạo." },
      { t: "innovative", vi: "sáng tạo, đổi mới", ipa: "ˈɪnəˌveɪtɪv", ex: "It is an innovative way to save water.", exVi: "Đó là một cách sáng tạo để tiết kiệm nước." },
      { t: "discover", vi: "khám phá, phát hiện", ipa: "dɪˈskʌvər", ex: "Scientists discover new species every year.", exVi: "Các nhà khoa học phát hiện loài mới mỗi năm." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: bị động nâng cao", "Grammar: advanced passives"),
    body: {
      point: L("Nói việc được người khác làm giúp và nói thông tin chung bằng bị động", "Talking about services done for you and general reports with the passive"),
      rule: L(
        "Have something done = nhờ người khác làm: have/has/had + vật + V3 (I had my laptop repaired). Không nói ai làm khi không quan trọng. " +
        "It is said that + mệnh đề = người ta nói rằng. Cũng có thể dùng chủ ngữ + is said to + V (The drug is said to be safe). " +
        "Với việc đã xảy ra, dùng is said to have + V3 (He is said to have invented it). Các động từ tương tự: believed, thought, known, reported, expected.",
        "Have something done means someone else does it for you: have/has/had + object + past participle (I had my laptop repaired). We leave out who does it when it is not important. " +
        "It is said that + clause means people say that. You can also use subject + is said to + verb (The drug is said to be safe). " +
        "For a finished action use is said to have + past participle (He is said to have invented it). Similar verbs: believed, thought, known, reported, expected."
      ),
      examples: [
        { t: "I had my phone repaired yesterday.", vi: "Hôm qua mình đã nhờ người sửa điện thoại." },
        { t: "She is having her hair cut this afternoon.", vi: "Chiều nay cô ấy đang đi cắt tóc." },
        { t: "It is said that the new battery lasts a week.", vi: "Người ta nói rằng cục pin mới dùng được một tuần." },
        { t: "The scientist is said to have found a cure.", vi: "Nhà khoa học này được cho là đã tìm ra phương thuốc." },
        { t: "The bridge is believed to be over a hundred years old.", vi: "Cây cầu được tin là đã hơn một trăm năm tuổi." },
        { t: "We are going to have the laboratory painted.", vi: "Chúng tôi sắp nhờ người sơn lại phòng thí nghiệm." },
      ],
      quiz: [
        fill("I had my bike ___ last week. (repair)", "repaired", ["Have something done dùng V3.", "Have something done uses the past participle."]),
        fill("It ___ said that the experiment was a success. (be)", "is", ["It is said that + mệnh đề.", "It is said that + clause."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He is said to have won the prize.", "He is said have won the prize.", "He said to have won the prize."], 0, ["Cần is said to have + V3.", "You need is said to have + past participle."]),
        order(["She", "had", "her", "photo", "taken", "yesterday."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tin về một phát minh", "Listening: news about an invention"),
    body: {
      dialog: [
        { who: "A", t: "Did you read about the new prototype?", vi: "Bạn đã đọc về mẫu thử mới chưa?" },
        { who: "B", t: "Yes. It is said to clean the air in a whole room.", vi: "Rồi. Nghe nói nó làm sạch không khí cả một căn phòng." },
        { who: "A", t: "Who invented it?", vi: "Ai đã phát minh ra nó?" },
        { who: "B", t: "A young researcher. She is believed to have worked on it for five years.", vi: "Một nhà nghiên cứu trẻ. Người ta tin là cô ấy đã làm việc với nó năm năm." },
        { who: "A", t: "Wow. Was the first experiment successful?", vi: "Chà. Thí nghiệm đầu tiên có thành công không?" },
        { who: "B", t: "Not at all. She had the whole machine rebuilt in the laboratory.", vi: "Hoàn toàn không. Cô ấy đã cho dựng lại cả cỗ máy trong phòng thí nghiệm." },
        { who: "A", t: "It sounds like a real breakthrough.", vi: "Nghe như một bước đột phá thật sự." },
        { who: "B", t: "It is expected to reach the shops next year.", vi: "Dự kiến nó sẽ có mặt ở cửa hàng vào năm sau." },
      ],
      quiz: [
        mc(["Chiếc máy làm gì?", "What does the machine do?"], ["Cleans the air", "Makes water", "Cooks food"], 0),
        mc(["Nhà nghiên cứu làm việc với nó bao lâu?", "How long did the researcher work on it?"], ["One year", "Five years", "Ten years"], 1),
        mc(["Khi nào máy được dự kiến bán?", "When is it expected in the shops?"], ["Next year", "Next month", "This week"], 0),
        listen("She had the whole machine rebuilt in the laboratory.", ["She rebuilt the whole machine in the laboratory.", "She had the whole machine rebuilt in the laboratory.", "She has the whole machine rebuilding in the laboratory."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: một phát minh mới", "Talk to the AI teacher: a new invention"),
    body: {
      goal: L("Giới thiệu một phát minh hoặc phát hiện khoa học, dùng bị động nâng cao để nói điều người ta tin hoặc dự kiến.", "Introduce an invention or a scientific discovery, using advanced passives for what people believe or expect."),
      mustUse: ["It is said that", "is believed to", "I had my", "is expected to", "was invented"],
      opener: { t: "Hi! Tell me about an invention you find interesting. What is it said to do?", vi: "Chào bạn! Kể mình nghe về một phát minh bạn thấy thú vị. Người ta nói nó làm được gì?" },
      persona: "buddy",
      sit: "colleague",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về một phát minh", "Task: talk about an invention"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu về một phát minh hoặc thiết bị bạn thích. Dùng It is said that hoặc is believed to.", "Say 4 to 5 sentences about an invention or gadget you like. Use It is said that or is believed to."),
      model: { t: "I would like to talk about the electric bus. It is said that it makes the city much quieter. It is believed to cost less than a diesel bus in the long run. The first model was invented by a small team of engineers. I think every big city is going to have its old buses replaced soon.", vi: "Mình muốn nói về xe buýt điện. Người ta nói nó làm thành phố yên tĩnh hơn nhiều. Nó được tin là về lâu dài rẻ hơn xe buýt chạy dầu. Mẫu đầu tiên do một nhóm kỹ sư nhỏ phát minh. Mình nghĩ mọi thành phố lớn sắp thay xe buýt cũ." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Bước đột phá\" tiếng Anh là gì?", "Which word means \"bước đột phá\"?"], ["Prototype", "Hypothesis", "Breakthrough"], 2),
    mc(["\"Có thể tái tạo\" tiếng Anh là gì?", "What is \"có thể tái tạo\" in English?"], ["Renewable", "Innovative", "Laboratory"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I have cut my hair yesterday.", "I had my hair cut yesterday.", "I had cut my hair by someone."], 1, ["Nhờ người khác làm dùng had + vật + V3.", "For a service use had + object + past participle."]),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["It says that the film is excellent.", "It is said that the film is excellent.", "It is say that the film is excellent."], 1),
    fill("We had the windows ___ last week. (clean)", "cleaned"),
    fill("He is said ___ have built the first robot.", "to"),
    fill("It is ___ that the island has no snakes. (believe)", "believed"),
    fill("She is having her room ___ today. (paint)", "painted"),
    order(["The", "prototype", "is", "said", "to", "be", "safe."]),
    order(["I", "had", "my", "laptop", "repaired", "yesterday."]),
    listen("The researcher is believed to have found a new species.", ["The researcher believes to find a new species.", "The researcher is believed to have found a new species.", "The researcher is believing a new species."], 1),
    listen("They are going to have the laboratory painted.", ["They are going to have the laboratory painted.", "They are going to paint the laboratory.", "They have gone to paint the laboratory."], 0),
  ],
}, "b2");
