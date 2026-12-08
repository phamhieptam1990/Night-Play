/* IELTS 5: Writing Task 2, bài luận nêu ý kiến (opinion essay) */
const { L, mc, fill, order, listen, unit, TASK_WRITE, AI_WORK } = require("../prep/h");
module.exports = unit(5, {
  title: L("Writing Task 2: bài luận nêu ý kiến", "Writing Task 2: opinion essay"),
  cando: {
    vi: ["Viết luận đề rõ ràng (thesis) ở mở bài", "Triển khai mỗi đoạn thân: ý chính, giải thích, ví dụ", "Viết kết luận nhắc lại quan điểm"],
    en: ["I can write a clear thesis in the introduction", "I can build body paragraphs: main idea, explanation, example", "I can write a conclusion restating my view"],
  },
  vocab: {
    title: L("Từ vựng: cụm viết luận", "Vocabulary: essay phrases"),
    words: [
      { t: "it is widely believed that", vi: "nhiều người tin rằng", ex: "It is widely believed that exams cause stress.", exVi: "Nhiều người tin rằng thi cử gây căng thẳng." },
      { t: "I strongly agree that", vi: "tôi hoàn toàn đồng ý rằng", ex: "I strongly agree that schools should teach money skills.", exVi: "Tôi hoàn toàn đồng ý trường nên dạy kỹ năng về tiền." },
      { t: "firstly", vi: "thứ nhất", ex: "Firstly, it saves time and money.", exVi: "Thứ nhất, nó tiết kiệm thời gian và tiền." },
      { t: "a further reason is that", vi: "một lý do nữa là", ex: "A further reason is that children learn by doing.", exVi: "Một lý do nữa là trẻ học qua làm." },
      { t: "for instance", vi: "chẳng hạn", ex: "For instance, many cities have built new bike lanes.", exVi: "Chẳng hạn nhiều thành phố đã làm thêm làn xe đạp." },
      { t: "as a result", vi: "kết quả là", ex: "As a result, traffic has decreased.", exVi: "Kết quả là giao thông đã giảm." },
      { t: "it can be argued that", vi: "có thể lập luận rằng", ex: "It can be argued that technology brings people closer.", exVi: "Có thể lập luận rằng công nghệ kéo mọi người lại gần." },
      { t: "this would help to", vi: "điều này sẽ giúp", ex: "This would help to reduce pollution.", exVi: "Điều này sẽ giúp giảm ô nhiễm." },
      { t: "in conclusion", vi: "kết luận", ex: "In conclusion, I believe the benefits outweigh the costs.", exVi: "Kết luận, tôi tin lợi ích lớn hơn cái giá phải trả." },
      { t: "outweigh", vi: "lớn hơn, nặng hơn", ex: "The advantages outweigh the disadvantages.", exVi: "Ưu điểm lớn hơn nhược điểm." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: bố cục 4 đoạn", "Structure: a four-paragraph plan"),
    body: {
      point: L("Mở bài - 2 đoạn thân - kết luận, câu chủ đề rõ", "Introduction - two body paragraphs - conclusion, with clear topic sentences"),
      rule: L(
        "Task 2 cần ít nhất 250 từ trong khoảng 40 phút. Mở bài: paraphrase đề + quan điểm (I strongly agree that...). Mỗi đoạn thân: câu chủ đề, giải thích, ví dụ (for instance). Kết luận: nhắc lại quan điểm bằng từ khác, không thêm ý mới. Dùng từ nối vừa đủ (firstly, as a result); đừng lạm dụng. Văn viết tránh viết tắt (don't → do not).",
        "Task 2 needs at least 250 words in about 40 minutes. Introduction: paraphrase the question + your view (I strongly agree that...). Each body paragraph: topic sentence, explanation, example (for instance). Conclusion: restate your view in different words, add no new ideas. Use linkers in moderation (firstly, as a result). In formal writing avoid contractions (don't → do not)."),
      examples: [
        { t: "Some people think that homework should be banned. I disagree with this view.", vi: "Có người cho rằng nên cấm bài tập về nhà. Tôi không đồng ý." },
        { t: "Firstly, homework helps students review what they have learned.", vi: "Thứ nhất, bài tập giúp học sinh ôn lại điều đã học." },
        { t: "For instance, short daily exercises improve memory.", vi: "Chẳng hạn, bài tập ngắn mỗi ngày cải thiện trí nhớ." },
        { t: "As a result, students perform better in tests.", vi: "Kết quả là học sinh làm bài kiểm tra tốt hơn." },
        { t: "In conclusion, homework should be kept, but in moderate amounts.", vi: "Kết luận, nên giữ bài tập nhưng với lượng vừa phải." },
      ],
      quiz: [
        mc(["Kết luận nên làm gì?", "What should a conclusion do?"], ["Nhắc lại quan điểm", "Thêm ý mới", "Hỏi người đọc"], 0),
        fill("In ___, the benefits outweigh the risks.", "conclusion"),
        mc(["Văn viết học thuật nên tránh gì?", "What should formal writing avoid?"], ["Viết tắt như don't", "Từ nối", "Ví dụ"], 0),
        fill("___ instance, many schools now use tablets.", "For"),
      ],
    },
  },
  listen: {
    title: L("Nghe: góp ý cho bài luận", "Listening: feedback on an essay"),
    body: {
      dialog: [
        { who: "A", t: "I read your essay on working from home. The introduction is clear.", vi: "Tôi đã đọc bài luận về làm việc tại nhà. Mở bài rõ ràng." },
        { who: "B", t: "Thanks. I wrote, I strongly agree that it improves productivity.", vi: "Cảm ơn. Tôi viết: tôi hoàn toàn đồng ý rằng nó tăng năng suất." },
        { who: "A", t: "Good. In the first body paragraph, add an example, for instance a company that tried it.", vi: "Tốt. Ở đoạn thân đầu, hãy thêm ví dụ, chẳng hạn một công ty đã thử." },
        { who: "B", t: "I see. Should I write firstly and secondly?", vi: "Tôi hiểu. Tôi có nên viết firstly và secondly không?" },
        { who: "A", t: "Yes, but don't overuse linkers. Also, avoid contractions such as don't.", vi: "Có, nhưng đừng lạm dụng từ nối. Cũng tránh viết tắt như don't." },
        { who: "B", t: "OK, I will write do not instead.", vi: "Được, tôi sẽ viết do not thay vào đó." },
        { who: "A", t: "And in conclusion, restate your view without adding new ideas.", vi: "Và ở kết luận, nhắc lại quan điểm mà không thêm ý mới." },
        { who: "B", t: "Understood. Thank you for the advice.", vi: "Đã hiểu. Cảm ơn vì lời khuyên." },
      ],
      quiz: [
        mc(["Chủ đề bài luận?", "What is the essay about?"], ["Working from home", "Travel", "Sport"], 0),
        mc(["Giáo viên khuyên thêm gì ở đoạn thân đầu?", "What does the teacher advise adding to the first body paragraph?"], ["An example", "A question", "A picture"], 0),
        mc(["Giáo viên khuyên tránh gì?", "What should the student avoid?"], ["Contractions", "Examples", "A conclusion"], 0),
        listen("Restate your view without adding new ideas.", ["Restate your view without adding new ideas.", "Restate your view without adding new idols.", "Rebate your view without adding new ideas."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bảo vệ quan điểm", "Talk to an AI teacher: defend your view"),
    body: {
      goal: L("Nêu quan điểm về một đề luận (có nên cấm điện thoại ở lớp?) và đưa lý do + ví dụ bằng miệng.", "State your view on an essay question (should phones be banned in class?) with reasons and examples aloud."),
      mustUse: ["I strongly agree that", "firstly", "for instance", "in conclusion"],
      opener: { t: "Here is an essay question: Mobile phones should be banned in classrooms. Do you agree or disagree?", vi: "Đề luận: Nên cấm điện thoại trong lớp học. Bạn đồng ý hay không?" },
      sit: "teacher",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài viết: luận 250 từ (nêu ý kiến)", "Writing: a 250-word opinion essay"),
    body: {
      kind: "write",
      prompt: L("Đề: Some people believe that everyone should learn a second language at school. Do you agree or disagree? Viết 4 đoạn, khoảng 250 từ, không dùng viết tắt.", "Question: Some people believe that everyone should learn a second language at school. Do you agree or disagree? Write four paragraphs, about 250 words, with no contractions."),
      model: { t: "Many people believe that all students should learn a second language. I strongly agree with this view. Firstly, it improves job opportunities. For instance, graduates who speak English can work for international companies. A further reason is that it develops the brain. As a result, students often perform better in other subjects. In conclusion, schools should teach a second language to every student.", vi: "Nhiều người tin rằng mọi học sinh nên học ngoại ngữ thứ hai. Tôi hoàn toàn đồng ý. Thứ nhất, nó mở rộng cơ hội việc làm. Chẳng hạn người nói tiếng Anh có thể làm cho công ty quốc tế. Một lý do nữa là nó phát triển trí não. Kết quả là học sinh thường học tốt các môn khác. Kết luận, trường nên dạy ngoại ngữ cho mọi học sinh." },
      rubric: TASK_WRITE,
    },
  },
  test: [
    mc(["Mở bài nên làm gì?", "What should the introduction do?"], ["Diễn đạt lại đề và nêu quan điểm", "Kể chuyện cá nhân", "Chép nguyên đề"], 0),
    mc(["\"Kết quả là\" là gì?", "What is \"kết quả là\"?"], ["as a result", "firstly", "for instance"], 0),
    mc(["Cụm nào đưa ví dụ?", "Which phrase gives an example?"], ["for instance", "in conclusion", "outweigh"], 0),
    mc(["Mỗi đoạn thân cần gì?", "What does each body paragraph need?"], ["Câu chủ đề, giải thích, ví dụ", "Chỉ liệt kê", "Chỉ ví dụ"], 0),
    mc(["Từ \"outweigh\" nghĩa là gì?", "What does \"outweigh\" mean?"], ["Lớn hơn, nặng hơn", "Cân đo", "Nhẹ hơn"], 0),
    fill("It is widely ___ that exams cause stress.", "believed"),
    fill("___, it saves time and money.", "Firstly"),
    fill("In ___, I strongly agree with this statement.", "conclusion"),
    order(["I", "strongly", "agree", "with", "this", "view."]),
    order(["As", "a", "result,", "traffic", "decreased."]),
    listen("It can be argued that technology brings people closer.", ["It can be argued that technology brings people closer.", "It can be angry that technology brings people closer.", "It can be argued that technology brings people clothes."], 0),
    listen("The advantages outweigh the disadvantages.", ["The advantages outweigh the disadvantages.", "The advantages outweigh the disadvantage.", "The advantages overweight the disadvantages."], 0),
  ],
}, "ielts", "en");
