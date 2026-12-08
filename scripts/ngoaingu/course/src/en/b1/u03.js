/* Chương 3: Môi trường (bị động hiện tại và quá khứ) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(3, {
  title: L("Môi trường", "The environment"),
  cando: {
    vi: ["Nói về các vấn đề môi trường quen thuộc", "Dùng câu bị động ở hiện tại và quá khứ", "Nói cách bảo vệ môi trường"],
    en: ["I can talk about common environmental problems", "I can use the passive in the present and the past", "I can say how to protect the environment"],
  },
  vocab: {
    title: L("Từ vựng: môi trường", "Vocabulary: the environment"),
    words: [
      { t: "pollution", vi: "sự ô nhiễm", ipa: "pəˈluʃən", ex: "Pollution is a big problem in many cities.", exVi: "Ô nhiễm là vấn đề lớn ở nhiều thành phố." },
      { t: "recycle", vi: "tái chế", ipa: "riˈsaɪkəl", ex: "We recycle paper and glass at home.", exVi: "Ở nhà chúng mình tái chế giấy và thủy tinh." },
      { t: "plastic", vi: "nhựa", ipa: "ˈplæstɪk", ex: "Plastic bags are not good for the sea.", exVi: "Túi nhựa không tốt cho biển." },
      { t: "waste", vi: "rác thải, lãng phí", ipa: "weɪst", ex: "Don't waste water when you brush your teeth.", exVi: "Đừng lãng phí nước khi đánh răng." },
      { t: "energy", vi: "năng lượng", ipa: "ˈɛnərdʒi", ex: "Solar energy comes from the sun.", exVi: "Năng lượng mặt trời đến từ mặt trời." },
      { t: "climate", vi: "khí hậu", ipa: "ˈklaɪmət", ex: "The climate is getting warmer.", exVi: "Khí hậu đang ấm lên." },
      { t: "forest", vi: "rừng", ipa: "ˈfɔrəst", ex: "Many animals live in the forest.", exVi: "Nhiều loài động vật sống trong rừng." },
      { t: "species", vi: "loài (sinh vật)", ipa: "ˈspiʃiz", ex: "This species of bird is very rare.", exVi: "Loài chim này rất hiếm." },
      { t: "protect", vi: "bảo vệ", ipa: "prəˈtɛkt", ex: "We must protect our rivers.", exVi: "Chúng ta phải bảo vệ các dòng sông." },
      { t: "damage", vi: "làm hư hại", ipa: "ˈdæmɪdʒ", ex: "The storm damaged many trees.", exVi: "Cơn bão đã làm hư hại nhiều cây." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: câu bị động", "Grammar: the passive"),
    body: {
      point: L("Nói về việc được làm, khi người làm không quan trọng", "Talking about what is done when the doer is not important"),
      rule: L(
        "Bị động hiện tại: am/is/are + quá khứ phân từ (Paper is recycled). Bị động quá khứ: was/were + quá khứ phân từ (The forest was damaged). " +
        "Tân ngữ của câu chủ động trở thành chủ ngữ của câu bị động. Muốn nêu người làm thì thêm by (The beach was cleaned by students). " +
        "Phủ định: isn't/wasn't + quá khứ phân từ. Câu hỏi: Is/Was + chủ ngữ + quá khứ phân từ? Chú ý quá khứ phân từ bất quy tắc: make → made, build → built, write → written.",
        "Present passive: am/is/are + past participle (Paper is recycled). Past passive: was/were + past participle (The forest was damaged). " +
        "The object of an active sentence becomes the subject of the passive one. To name the doer, add by (The beach was cleaned by students). " +
        "Negative: isn't/wasn't + past participle. Question: Is/Was + subject + past participle? Watch irregular participles: make → made, build → built, write → written."
      ),
      examples: [
        { t: "Plastic bottles are recycled in this city.", vi: "Chai nhựa được tái chế ở thành phố này." },
        { t: "Energy is wasted when lights stay on.", vi: "Năng lượng bị lãng phí khi đèn cứ bật." },
        { t: "The forest was damaged by the storm.", vi: "Khu rừng đã bị bão làm hư hại." },
        { t: "The beach was cleaned last Sunday.", vi: "Bãi biển đã được dọn vào Chủ nhật tuần trước." },
        { t: "Many species are protected by law.", vi: "Nhiều loài được pháp luật bảo vệ." },
        { t: "Was this rubbish thrown away yesterday?", vi: "Đống rác này có bị vứt đi hôm qua không?" },
      ],
      quiz: [
        fill("Glass ___ recycled in our town. (is/are)", "is", ["Glass là danh từ không đếm được nên dùng is.", "Glass is uncountable, so use is."]),
        fill("The river ___ polluted by the factory last year. (was/were)", "was"),
        mc(["Chọn câu bị động đúng.", "Choose the correct passive sentence."], ["The park cleaned by us.", "The park is cleaned by us.", "The park is clean by us."], 1, ["Bị động = be + quá khứ phân từ.", "Passive = be + past participle."]),
        order(["The", "forest", "was", "damaged", "by", "the", "fire."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: dọn dẹp bãi biển", "Listening: cleaning the beach"),
    body: {
      dialog: [
        { who: "A", t: "Hi Tuan! Why are you so dirty?", vi: "Chào Tuấn! Sao bạn lấm lem thế?" },
        { who: "B", t: "Our class cleaned the beach today. A lot of plastic was found there.", vi: "Hôm nay lớp mình dọn bãi biển. Chúng mình thấy rất nhiều nhựa ở đó." },
        { who: "A", t: "Was it thrown away?", vi: "Nó có bị vứt đi không?" },
        { who: "B", t: "No, most of it is recycled in a factory nearby.", vi: "Không, phần lớn được tái chế ở một nhà máy gần đó." },
        { who: "A", t: "That's good. Pollution damages the sea so much.", vi: "Tốt quá. Ô nhiễm làm hại biển nhiều lắm." },
        { who: "B", t: "Yes. Many species are protected there, like sea turtles.", vi: "Đúng vậy. Nhiều loài được bảo vệ ở đó, như rùa biển." },
        { who: "A", t: "Can I join you next time?", vi: "Lần sau mình tham gia với được không?" },
        { who: "B", t: "Of course! The beach is cleaned every month.", vi: "Dĩ nhiên rồi! Bãi biển được dọn mỗi tháng." },
      ],
      quiz: [
        mc(["Lớp của Tuấn đã làm gì?", "What did Tuan's class do?"], ["Planted trees", "Cleaned the beach", "Recycled paper"], 1),
        mc(["Rác nhựa được xử lý thế nào?", "What happens to most of the plastic?"], ["It is thrown away", "It is burned", "It is recycled"], 2),
        mc(["Bãi biển được dọn khi nào?", "How often is the beach cleaned?"], ["Every week", "Every month", "Every year"], 1),
        listen("Many species are protected there.", ["Many species are protected there.", "Many species were protected there.", "Many species protect them there."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bảo vệ môi trường", "Talk to the AI teacher: protecting the environment"),
    body: {
      goal: L("Nói về một vấn đề môi trường nơi bạn sống và những việc được làm để bảo vệ nơi đó.", "Talk about an environmental problem where you live and what is done to protect it."),
      mustUse: ["is recycled", "are protected", "was damaged", "We must", "pollution"],
      opener: { t: "Hi! What is the biggest environmental problem in your city? What is done about it?", vi: "Chào bạn! Vấn đề môi trường lớn nhất ở thành phố của bạn là gì? Người ta làm gì để giải quyết?" },
      persona: "lost-toy",
      sit: "neighbor",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về môi trường quanh bạn", "Task: write about the environment around you"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu bị động về môi trường ở trường hoặc khu phố của bạn (ví dụ: rác được tái chế, cây được trồng).", "Write 4 to 5 passive sentences about the environment at your school or in your area (for example: waste is recycled, trees are planted)."),
      model: { t: "Paper is recycled at my school. Plastic bottles are collected every Friday. Last month a small forest was planted near the playground. The river was cleaned by students. We must protect our climate.", vi: "Giấy được tái chế ở trường mình. Chai nhựa được thu gom mỗi thứ Sáu. Tháng trước một khu rừng nhỏ được trồng gần sân chơi. Dòng sông được học sinh dọn sạch. Chúng ta phải bảo vệ khí hậu." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Tái chế\" tiếng Anh là gì?", "Which word means \"tái chế\"?"], ["Protect", "Recycle", "Damage"], 1),
    mc(["\"Khí hậu\" tiếng Anh là gì?", "What is \"khí hậu\" in English?"], ["Climate", "Energy", "Forest"], 0),
    mc(["Chọn câu bị động đúng.", "Choose the correct passive sentence."], ["English is speak here.", "English is spoken here.", "English speaks here."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["The window was broken yesterday.", "The window were broken yesterday.", "The window is broke yesterday."], 0),
    fill("Rubbish ___ collected every morning. (is/are)", "is"),
    fill("These trees ___ planted in 2020. (was/were)", "were"),
    fill("The bridge was ___ in 1990. (build)", "built"),
    fill("Many animals are ___ by the new law. (protect)", "protected"),
    order(["Plastic", "is", "recycled", "in", "our", "school."]),
    order(["The", "beach", "was", "cleaned", "by", "students."]),
    listen("The forest was damaged by the storm.", ["The forest was damaged by the storm.", "The forest is damaged by the storm.", "The storm damaged the forest."], 0),
    listen("Glass is recycled every week.", ["Glass was recycled every week.", "Glass is recycled every week.", "Glass is recycled every day."], 1),
  ],
}, "b1");
