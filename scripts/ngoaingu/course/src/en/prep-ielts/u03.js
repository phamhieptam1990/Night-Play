/* IELTS 3: Speaking Part 3, thảo luận ý kiến và so sánh */
const { L, mc, fill, order, listen, unit, AI_SPEAK, TASK_SPEAK } = require("../prep/h");
module.exports = unit(3, {
  title: L("Speaking Phần 3: thảo luận", "Speaking Part 3: discussion"),
  cando: {
    vi: ["Nêu ý kiến, giải thích và so sánh quá khứ với hiện tại", "Đưa dự đoán về tương lai một cách thận trọng", "Cho thêm thời gian suy nghĩ bằng cụm đệm"],
    en: ["I can give an opinion, explain it and compare past and present", "I can make careful predictions about the future", "I can buy thinking time with natural fillers"],
  },
  vocab: {
    title: L("Từ vựng: cụm thảo luận", "Vocabulary: discussion phrases"),
    words: [
      { t: "that's an interesting question", vi: "đó là câu hỏi thú vị", ex: "That's an interesting question, let me think.", exVi: "Câu hỏi thú vị đấy, để tôi nghĩ." },
      { t: "from my point of view", vi: "theo quan điểm của tôi", ex: "From my point of view, technology has made life easier.", exVi: "Theo tôi, công nghệ làm cuộc sống dễ hơn." },
      { t: "on the one hand", vi: "một mặt", ex: "On the one hand, online classes are flexible.", exVi: "Một mặt, lớp học trực tuyến linh hoạt." },
      { t: "on the other hand", vi: "mặt khác", ex: "On the other hand, students may feel lonely.", exVi: "Mặt khác, học sinh có thể thấy cô đơn." },
      { t: "compared to", vi: "so với", ex: "Compared to the past, people travel much more.", exVi: "So với trước đây, người ta đi lại nhiều hơn hẳn." },
      { t: "a growing number of", vi: "ngày càng nhiều", ex: "A growing number of people work from home.", exVi: "Ngày càng nhiều người làm việc tại nhà." },
      { t: "it's likely that", vi: "có khả năng là", ex: "It's likely that cities will be more crowded.", exVi: "Có khả năng các thành phố sẽ đông hơn." },
      { t: "I'm not entirely sure, but", vi: "tôi không chắc hẳn, nhưng", ex: "I'm not entirely sure, but I think prices will rise.", exVi: "Tôi không chắc hẳn, nhưng nghĩ giá sẽ tăng." },
      { t: "the main advantage is", vi: "ưu điểm chính là", ex: "The main advantage is that it saves time.", exVi: "Ưu điểm chính là tiết kiệm thời gian." },
      { t: "in the long run", vi: "về lâu dài", ex: "In the long run, saving energy is cheaper.", exVi: "Về lâu dài, tiết kiệm năng lượng rẻ hơn." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: so sánh và dự đoán", "Structure: comparing and predicting"),
    body: {
      point: L("So sánh hơn, used to, will/may/might cho dự đoán", "Comparatives, used to, and will/may/might for predictions"),
      rule: L(
        "Part 3 hỏi ý kiến trừu tượng. So sánh quá khứ với hiện tại bằng \"used to + động từ\" (People used to write letters) và so sánh hơn (cheaper, more convenient). Dự đoán tương lai dùng will, may, might: mức chắc chắn giảm dần. Nêu ý kiến + giải thích + một ví dụ chung chung.",
        "Part 3 asks about abstract ideas. Compare past and present with \"used to + verb\" (People used to write letters) and comparatives (cheaper, more convenient). Predict with will, may, might: decreasing certainty. State the opinion, explain it, and add a general example."),
      examples: [
        { t: "People used to write letters, but now they send messages.", vi: "Người ta từng viết thư, nhưng giờ họ nhắn tin." },
        { t: "Online shopping is more convenient than going to a market.", vi: "Mua sắm trực tuyến tiện hơn đi chợ." },
        { t: "In the future, more people will work from home.", vi: "Tương lai sẽ có nhiều người làm việc tại nhà hơn." },
        { t: "Cities may become greener if public transport improves.", vi: "Thành phố có thể xanh hơn nếu giao thông công cộng tốt lên." },
        { t: "It might be harder to find a job in some fields.", vi: "Có thể sẽ khó tìm việc hơn ở vài ngành." },
      ],
      quiz: [
        fill("People ___ to walk to school, but now many take the bus.", "used"),
        fill("Online lessons are ___ flexible than classroom lessons.", "more"),
        mc(["Chữ nào thể hiện chắc chắn nhất?", "Which word shows the strongest certainty?"], ["might", "may", "will"], 2),
        mc(["Cụm nào đưa mặt đối lập?", "Which phrase introduces a contrast?"], ["on the other hand", "in the long run", "a growing number of"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: mẫu trả lời Phần 3", "Listening: a model Part 3 answer"),
    body: {
      dialog: [
        { who: "A", t: "How has technology changed the way people learn?", vi: "Công nghệ đã thay đổi cách người ta học thế nào?" },
        { who: "B", t: "That's an interesting question. From my point of view, it has made learning more flexible.", vi: "Câu hỏi thú vị. Theo tôi, nó làm việc học linh hoạt hơn." },
        { who: "A", t: "Can you explain that a little?", vi: "Bạn giải thích thêm được không?" },
        { who: "B", t: "Sure. Students used to rely on textbooks, but now they can watch videos at any time.", vi: "Được. Học sinh từng chỉ dựa vào sách giáo khoa, giờ có thể xem video bất cứ lúc nào." },
        { who: "A", t: "Are there any disadvantages?", vi: "Có nhược điểm nào không?" },
        { who: "B", t: "On the other hand, it's easy to get distracted, so self-discipline matters.", vi: "Mặt khác, dễ bị xao nhãng nên kỷ luật bản thân rất quan trọng." },
        { who: "A", t: "What do you think will happen in the future?", vi: "Bạn nghĩ tương lai sẽ ra sao?" },
        { who: "B", t: "I'm not entirely sure, but I think more classes will be online.", vi: "Tôi không chắc hẳn, nhưng nghĩ sẽ có nhiều lớp trực tuyến hơn." },
      ],
      quiz: [
        mc(["Theo thí sinh, công nghệ khiến việc học thế nào?", "According to the candidate, technology made learning…"], ["More flexible", "More expensive", "Less useful"], 0),
        mc(["Nhược điểm được nêu là gì?", "What disadvantage is mentioned?"], ["Cost", "Distraction", "Noise"], 1),
        mc(["Thí sinh dự đoán điều gì?", "What does the candidate predict?"], ["More online classes", "No more books", "Shorter schools"], 0),
        listen("Students used to rely on textbooks.", ["Students used to rely on textbooks.", "Students use to rely on textbooks.", "Students used to reply on textbooks."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giám khảo AI: Part 3", "Talk to an AI examiner: Part 3"),
    body: {
      goal: L("Thảo luận về công nghệ và giáo dục: nêu ý kiến, so sánh quá khứ - hiện tại, dự đoán tương lai.", "Discuss technology and education: give opinions, compare past and present, predict the future."),
      mustUse: ["from my point of view", "on the other hand", "used to", "in the long run"],
      opener: { t: "We've been talking about learning. Now let's discuss technology. How has it changed education?", vi: "Ta vừa nói về việc học. Giờ bàn về công nghệ. Nó đã thay đổi giáo dục thế nào?" },
      sit: "interview",
      rubric: AI_SPEAK,
    },
  },
  task: {
    title: L("Bài tập: trả lời câu hỏi trừu tượng", "Task: answer an abstract question"),
    body: {
      kind: "speak",
      prompt: L("Câu hỏi: Do you think people read less than they used to? Nói 6–8 câu có ý kiến, một so sánh quá khứ - hiện tại và một dự đoán.", "Question: Do you think people read less than they used to? Speak 6-8 sentences with an opinion, a past-present comparison, and a prediction."),
      model: { t: "From my point of view, people read differently rather than less. They used to read paper books, but now they read articles on their phones. On the one hand, it is more convenient. On the other hand, it can be tiring for the eyes. In the future, I think more people will listen to audiobooks.", vi: "Theo tôi, người ta đọc khác đi chứ không phải đọc ít hơn. Họ từng đọc sách giấy, giờ đọc bài viết trên điện thoại. Một mặt tiện hơn. Mặt khác dễ mỏi mắt. Trong tương lai, tôi nghĩ nhiều người sẽ nghe sách nói." },
      rubric: TASK_SPEAK,
    },
  },
  test: [
    mc(["Cụm nào mở đầu một ý kiến cá nhân?", "Which phrase opens a personal opinion?"], ["From my point of view", "Thank you", "At that moment"], 0),
    mc(["\"Về lâu dài\" là gì?", "What is \"về lâu dài\"?"], ["in the long run", "on the one hand", "compared to"], 0),
    mc(["Câu nào nói về thói quen trong quá khứ?", "Which sentence is a past habit?"], ["I used to cycle to school.", "I cycle to school.", "I will cycle to school."], 0),
    mc(["Part 3 chủ yếu hỏi gì?", "What does Part 3 mainly ask?"], ["Ý tưởng chung, trừu tượng", "Chỉ thông tin cá nhân", "Chỉ mô tả tranh"], 0),
    mc(["Nên làm gì khi cần thêm thời gian nghĩ?", "What can you do when you need thinking time?"], ["Nói \"That's an interesting question\"", "Im lặng", "Xin đổi câu hỏi"], 0),
    fill("On the one hand it is cheap; on the ___ hand it is slow.", "other"),
    fill("Cities ___ become more crowded in the future.", "will"),
    fill("___ to the past, we travel more.", "Compared"),
    order(["A", "growing", "number", "of", "people", "work", "online."]),
    order(["It's", "likely", "that", "prices", "will", "rise."]),
    listen("On the other hand, students may feel lonely.", ["On the other hand, students may feel lonely.", "On the other hand, students may feel lovely.", "On the other hand, students must feel lonely."], 0),
    listen("The main advantage is that it saves time.", ["The main advantage is that it saves time.", "The main advantage is that it saves tame.", "The main advantages is that it saves time."], 0),
  ],
}, "ielts", "en");
