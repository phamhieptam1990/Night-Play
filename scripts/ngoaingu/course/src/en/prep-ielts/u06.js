/* IELTS 6: Writing Task 2, thảo luận hai quan điểm (discuss both views) */
const { L, mc, fill, order, listen, unit, TASK_WRITE, AI_WORK } = require("../prep/h");
module.exports = unit(6, {
  title: L("Writing Task 2: thảo luận hai quan điểm", "Writing Task 2: discuss both views"),
  cando: {
    vi: ["Trình bày công bằng cả hai quan điểm trong hai đoạn thân", "Nêu ý kiến riêng một cách lịch sự", "Dùng từ nối đối lập và nhượng bộ"],
    en: ["I can present both views fairly in two body paragraphs", "I can give my own opinion politely", "I can use contrast and concession linkers"],
  },
  vocab: {
    title: L("Từ vựng: cân nhắc hai phía", "Vocabulary: weighing two sides"),
    words: [
      { t: "some people argue that", vi: "một số người cho rằng", ex: "Some people argue that cities should limit cars.", exVi: "Một số người cho rằng thành phố nên hạn chế ô tô." },
      { t: "others take the view that", vi: "người khác lại cho rằng", ex: "Others take the view that people need cars for work.", exVi: "Người khác lại cho rằng người ta cần ô tô để đi làm." },
      { t: "supporters of this idea", vi: "những người ủng hộ ý này", ex: "Supporters of this idea point to cleaner air.", exVi: "Những người ủng hộ ý này nêu lên không khí sạch hơn." },
      { t: "nevertheless", vi: "tuy nhiên, dù vậy", ex: "Nevertheless, there are practical difficulties.", exVi: "Tuy vậy vẫn có khó khăn thực tế." },
      { t: "while it is true that", vi: "dù đúng là", ex: "While it is true that buses are slower, they are cheaper.", exVi: "Dù đúng là xe buýt chậm hơn, chúng rẻ hơn." },
      { t: "a major drawback", vi: "một hạn chế lớn", ex: "A major drawback is the high cost.", exVi: "Một hạn chế lớn là chi phí cao." },
      { t: "in my opinion", vi: "theo ý tôi", ex: "In my opinion, a balance is the best solution.", exVi: "Theo ý tôi, sự cân bằng là giải pháp tốt nhất." },
      { t: "this is partly because", vi: "điều này một phần vì", ex: "This is partly because young people use apps for everything.", exVi: "Điều này một phần vì giới trẻ dùng ứng dụng cho mọi thứ." },
      { t: "to a certain extent", vi: "ở một mức độ nào đó", ex: "To a certain extent, both views are valid.", exVi: "Ở một mức độ nào đó, cả hai quan điểm đều có lý." },
      { t: "on balance", vi: "xét cho cùng", ex: "On balance, I favour the second approach.", exVi: "Xét cho cùng, tôi nghiêng về cách thứ hai." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: nhượng bộ với while / although", "Structure: concession with while / although"),
    body: {
      point: L("Mệnh đề nhượng bộ và cách giữ giọng trung lập", "Concession clauses and a balanced tone"),
      rule: L(
        "Đề \"Discuss both views and give your opinion\" cần 4 đoạn: mở bài nêu hai quan điểm + ý kiến, thân 1 quan điểm A, thân 2 quan điểm B, kết luận. Dùng while / although + mệnh đề để nhượng bộ: Although public transport is cheaper, many people prefer cars. Giữ giọng trung lập khi tả mỗi phía (some people argue, others take the view). Ý kiến riêng đặt ở mở bài và kết luận.",
        "\"Discuss both views and give your opinion\" needs four paragraphs: introduction with both views and your opinion, body 1 for view A, body 2 for view B, conclusion. Concede with while / although + clause: Although public transport is cheaper, many people prefer cars. Stay neutral when describing each side (some people argue, others take the view). Put your own opinion in the introduction and the conclusion."),
      examples: [
        { t: "Although public transport is cheaper, many people prefer cars.", vi: "Dù phương tiện công cộng rẻ hơn, nhiều người vẫn thích ô tô." },
        { t: "While some people prefer to live in cities, others like the countryside.", vi: "Trong khi có người thích sống ở thành phố, người khác thích nông thôn." },
        { t: "Some people argue that tourism damages local culture.", vi: "Một số người cho rằng du lịch làm hại văn hoá địa phương." },
        { t: "Nevertheless, tourism creates many jobs.", vi: "Tuy vậy du lịch tạo ra nhiều việc làm." },
        { t: "In my opinion, a balance is needed.", vi: "Theo ý tôi cần có sự cân bằng." },
      ],
      quiz: [
        fill("___ it is true that cars are fast, they cause pollution.", "While"),
        mc(["Ý kiến riêng nên đặt ở đâu?", "Where should your own opinion go?"], ["Mở bài và kết luận", "Chỉ đoạn thân 1", "Không cần"], 0),
        mc(["Từ nào là từ nối đối lập?", "Which word signals contrast?"], ["Nevertheless", "Firstly", "Therefore"], 0),
        fill("Although it is expensive, many people ___ it.", "buy"),
      ],
    },
  },
  listen: {
    title: L("Nghe: lập dàn ý cho đề hai quan điểm", "Listening: planning a both-views essay"),
    body: {
      dialog: [
        { who: "A", t: "The question is about living in a city or in the countryside. Let's plan.", vi: "Đề hỏi sống ở thành phố hay nông thôn. Ta lập dàn ý nhé." },
        { who: "B", t: "In the first paragraph, I will write that some people argue that cities offer more jobs.", vi: "Đoạn đầu tôi sẽ viết một số người cho rằng thành phố có nhiều việc làm hơn." },
        { who: "A", t: "Good. And the second view?", vi: "Tốt. Còn quan điểm thứ hai?" },
        { who: "B", t: "Others take the view that the countryside is healthier and cheaper.", vi: "Người khác cho rằng nông thôn lành mạnh và rẻ hơn." },
        { who: "A", t: "Nevertheless, you should add a major drawback of each side.", vi: "Tuy nhiên bạn nên thêm một hạn chế lớn của mỗi phía." },
        { who: "B", t: "For cities, a drawback is high rent. For villages, fewer services.", vi: "Với thành phố là giá thuê cao. Với làng quê là ít dịch vụ." },
        { who: "A", t: "And your opinion?", vi: "Còn ý kiến bạn?" },
        { who: "B", t: "On balance, I prefer cities, but I will say both views are valid to a certain extent.", vi: "Xét cho cùng tôi thích thành phố, nhưng sẽ nói cả hai có lý ở một mức độ nào đó." },
      ],
      quiz: [
        mc(["Chủ đề của đề bài?", "What is the topic?"], ["City or countryside", "Sport", "Food"], 0),
        mc(["Hạn chế của thành phố được nêu?", "What drawback of cities is mentioned?"], ["High rent", "No jobs", "No schools"], 0),
        mc(["Ý kiến cuối của người nói?", "What is the speaker's final opinion?"], ["Prefers cities", "Prefers villages", "No opinion"], 0),
        listen("Others take the view that the countryside is healthier.", ["Others take the view that the countryside is healthier.", "Others make the view that the countryside is healthier.", "Others take the view that the country side is wealthier."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: cân nhắc hai phía", "Talk to an AI teacher: weigh both sides"),
    body: {
      goal: L("Trình bày hai quan điểm về làm việc tại nhà so với văn phòng, rồi nêu ý kiến riêng.", "Present two views on working from home vs the office, then give your own opinion."),
      mustUse: ["some people argue that", "others take the view that", "nevertheless", "in my opinion"],
      opener: { t: "The essay question is: some people prefer working from home, while others prefer an office. Discuss both views.", vi: "Đề luận: có người thích làm tại nhà, người khác thích văn phòng. Hãy bàn cả hai quan điểm." },
      sit: "teacher",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài viết: luận 250 từ (hai quan điểm)", "Writing: a 250-word both-views essay"),
    body: {
      kind: "write",
      prompt: L("Đề: Some people think children should start school early, while others believe they should start later. Discuss both views and give your opinion. Viết khoảng 250 từ.", "Question: Some people think children should start school early, while others believe they should start later. Discuss both views and give your opinion. Write about 250 words."),
      model: { t: "Some people argue that children should start school early, while others take the view that they should start later. In my opinion, both views have merits. Supporters of an early start say it builds good habits. Nevertheless, a major drawback is that young children can feel tired. On balance, I believe the best age depends on the child.", vi: "Một số người cho rằng trẻ nên đi học sớm, người khác cho rằng nên muộn hơn. Theo ý tôi cả hai đều có điểm hay. Người ủng hộ đi sớm nói nó tạo thói quen tốt. Tuy vậy một hạn chế lớn là trẻ nhỏ dễ mệt. Xét cho cùng tôi tin độ tuổi tốt nhất tuỳ từng đứa trẻ." },
      rubric: TASK_WRITE,
    },
  },
  test: [
    mc(["Đề \"discuss both views\" cần mấy đoạn?", "How many paragraphs for a \"discuss both views\" essay?"], ["4", "1", "8"], 0),
    mc(["\"Xét cho cùng\" là gì?", "What is \"xét cho cùng\"?"], ["on balance", "firstly", "nevertheless"], 0),
    mc(["\"Others take the view that\" dùng để làm gì?", "What is \"others take the view that\" for?"], ["Giới thiệu quan điểm đối lập", "Kết luận", "Đưa ví dụ"], 0),
    mc(["Giọng văn khi tả từng quan điểm?", "What tone when describing each view?"], ["Trung lập", "Giận dữ", "Rất thân mật"], 0),
    mc(["Cụm nào nghĩa \"một hạn chế lớn\"?", "Which phrase means \"một hạn chế lớn\"?"], ["a major drawback", "a growing number", "the main advantage"], 0),
    fill("___ it is true that cars are fast, they are costly.", "While"),
    fill("___ of this idea point to lower costs.", "Supporters"),
    fill("To a certain ___, both views are valid.", "extent"),
    order(["Nevertheless,", "there", "are", "practical", "problems."]),
    order(["In", "my", "opinion,", "a", "balance", "is", "needed."]),
    listen("Some people argue that cities should limit cars.", ["Some people argue that cities should limit cars.", "Some people argue that cities should limit cards.", "Some people argue that citizens should limit cars."], 0),
    listen("On balance, I favour the second approach.", ["On balance, I favour the second approach.", "On balance, I favour the second approval.", "On balance, I flavour the second approach."], 0),
  ],
}, "ielts", "en");
