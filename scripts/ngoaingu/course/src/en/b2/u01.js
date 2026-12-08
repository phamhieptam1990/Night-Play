/* Chương 1: Nghề nghiệp và phỏng vấn (điều kiện loại 3) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(1, {
  title: L("Nghề nghiệp và phỏng vấn", "Careers and interviews"),
  cando: {
    vi: ["Nói về điều đã không xảy ra trong quá khứ và kết quả của nó", "Dùng điều kiện loại 3 (If + quá khứ hoàn thành, would have + V3)", "Nói về điểm mạnh và kinh nghiệm trong buổi phỏng vấn"],
    en: ["I can talk about unreal past situations and their results", "I can use the third conditional", "I can describe my strengths and experience in an interview"],
  },
  vocab: {
    title: L("Từ vựng: nghề nghiệp và phỏng vấn", "Vocabulary: careers and interviews"),
    words: [
      { t: "candidate", vi: "ứng viên", ipa: "ˈkændɪˌdeɪt", ex: "The candidate answered every question calmly.", exVi: "Ứng viên đã trả lời mọi câu hỏi một cách bình tĩnh." },
      { t: "vacancy", vi: "vị trí đang tuyển", ipa: "ˈveɪkənsi", ex: "There is a vacancy in the marketing team.", exVi: "Phòng marketing đang cần tuyển một người." },
      { t: "recruiter", vi: "nhà tuyển dụng", ipa: "rɪˈkrutər", ex: "The recruiter called me on Monday morning.", exVi: "Nhà tuyển dụng đã gọi cho mình vào sáng thứ Hai." },
      { t: "reference", vi: "thư giới thiệu, người giới thiệu", ipa: "ˈrɛfrəns", ex: "My old teacher wrote me a strong reference.", exVi: "Thầy giáo cũ đã viết cho mình một thư giới thiệu rất tốt." },
      { t: "promotion", vi: "sự thăng chức", ipa: "prəˈmoʊʃən", ex: "She worked hard and got a promotion.", exVi: "Cô ấy làm việc chăm chỉ và được thăng chức." },
      { t: "strength", vi: "điểm mạnh", ipa: "strɛŋkθ", ex: "My greatest strength is solving problems.", exVi: "Điểm mạnh lớn nhất của mình là giải quyết vấn đề." },
      { t: "weakness", vi: "điểm yếu", ipa: "ˈwiknəs", ex: "Being shy was my biggest weakness.", exVi: "Tính nhút nhát là điểm yếu lớn nhất của mình." },
      { t: "negotiate", vi: "thương lượng", ipa: "nɪˈɡoʊʃiˌeɪt", ex: "You can negotiate your salary after the offer.", exVi: "Bạn có thể thương lượng mức lương sau khi nhận lời mời." },
      { t: "shortlist", vi: "danh sách rút gọn", ipa: "ˈʃɔrtˌlɪst", ex: "Five people are on the shortlist for the job.", exVi: "Có năm người trong danh sách rút gọn cho vị trí này." },
      { t: "résumé", vi: "bản lý lịch, CV", ipa: "ˈrɛzəˌmeɪ", ex: "Please send your résumé before Friday.", exVi: "Vui lòng gửi CV của bạn trước thứ Sáu." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: điều kiện loại 3", "Grammar: the third conditional"),
    body: {
      point: L("Nói về một điều không có thật trong quá khứ và kết quả tưởng tượng của nó", "Talking about an unreal past situation and its imagined result"),
      rule: L(
        "Cấu trúc: If + quá khứ hoàn thành (had + V3), would have + V3. Điều kiện đã không xảy ra, nên kết quả cũng không xảy ra: If I had prepared, I would have passed. " +
        "Có thể đảo vế: I would have passed if I had prepared (không dùng dấu phẩy). Dùng could have hoặc might have thay would have để nói khả năng yếu hơn. " +
        "Không dùng would sau if: If I had known (không phải If I would have known).",
        "Form: If + past perfect (had + past participle), would have + past participle. The condition did not happen, so the result did not happen either: If I had prepared, I would have passed. " +
        "The clauses can swap places: I would have passed if I had prepared (no comma). Use could have or might have for a weaker possibility. " +
        "Do not use would after if: If I had known (not If I would have known)."
      ),
      examples: [
        { t: "If I had prepared better, I would have got the job.", vi: "Nếu mình đã chuẩn bị tốt hơn thì mình đã có được công việc đó." },
        { t: "She would have been promoted if she had arrived on time.", vi: "Cô ấy đã được thăng chức nếu cô ấy đến đúng giờ." },
        { t: "If they had called me, I would have answered.", vi: "Nếu họ đã gọi cho mình thì mình đã trả lời." },
        { t: "We could have hired him if he had sent a reference.", vi: "Chúng tôi có thể đã tuyển anh ấy nếu anh ấy gửi thư giới thiệu." },
        { t: "If you hadn't been late, you might have met the recruiter.", vi: "Nếu bạn không đến trễ thì có thể bạn đã gặp nhà tuyển dụng." },
        { t: "What would you have done if you had lost the offer?", vi: "Bạn sẽ làm gì nếu bạn đã mất lời mời đó?" },
      ],
      quiz: [
        fill("If I ___ studied harder, I would have passed. (have)", "had", ["Mệnh đề if dùng had + V3.", "The if-clause uses had + past participle."]),
        fill("She would have called you if she ___ known your number. (have)", "had", ["Vế if của loại 3 dùng had.", "The if-clause of the third conditional uses had."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I would have known, I would have helped.", "If I had known, I would have helped.", "If I knew, I would have helped."], 1, ["Không dùng would sau if trong loại 3.", "Do not use would after if in the third conditional."]),
        order(["If", "he", "had", "applied,", "he", "would", "have", "won."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: sau buổi phỏng vấn", "Listening: after the interview"),
    body: {
      dialog: [
        { who: "A", t: "How did the interview go, Mai?", vi: "Buổi phỏng vấn thế nào, Mai?" },
        { who: "B", t: "Not great. I was nervous and forgot my best example.", vi: "Không tốt lắm. Mình căng thẳng và quên mất ví dụ hay nhất." },
        { who: "A", t: "If you had practised more, you would have felt calmer.", vi: "Nếu bạn luyện tập nhiều hơn thì bạn đã bình tĩnh hơn." },
        { who: "B", t: "I know. I should have asked a friend to help me.", vi: "Mình biết. Lẽ ra mình nên nhờ một người bạn giúp." },
        { who: "A", t: "Did the recruiter ask about your weakness?", vi: "Nhà tuyển dụng có hỏi về điểm yếu của bạn không?" },
        { who: "B", t: "Yes, and I said I worry too much. It was honest at least.", vi: "Có, và mình nói là mình lo lắng quá nhiều. Ít nhất thì cũng trung thực." },
        { who: "A", t: "Honest answers often impress people. Are you on the shortlist?", vi: "Câu trả lời trung thực thường gây ấn tượng. Bạn có trong danh sách rút gọn không?" },
        { who: "B", t: "I will know on Friday. If I get through, I will negotiate the salary.", vi: "Thứ Sáu mình sẽ biết. Nếu qua vòng này, mình sẽ thương lượng mức lương." },
      ],
      quiz: [
        mc(["Mai cảm thấy thế nào trong buổi phỏng vấn?", "How did Mai feel in the interview?"], ["Nervous", "Bored", "Angry"], 0),
        mc(["Mai nói điểm yếu của mình là gì?", "What did Mai say her weakness was?"], ["She is always late", "She worries too much", "She talks too fast"], 1),
        mc(["Khi nào Mai biết kết quả?", "When will Mai know the result?"], ["On Monday", "On Friday", "Tomorrow"], 1),
        listen("If you had practised more, you would have felt calmer.", ["If you practised more, you would feel calmer.", "If you had practised more, you would have felt calmer.", "If you practise more, you will feel calmer."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: buổi phỏng vấn của bạn", "Talk to the AI teacher: your interview"),
    body: {
      goal: L("Trả lời như trong buổi phỏng vấn: nói điểm mạnh, một sai lầm trong quá khứ và điều bạn đã có thể làm khác đi.", "Answer as in an interview: describe your strengths, a past mistake and what you could have done differently."),
      mustUse: ["If I had", "I would have", "my greatest strength", "I should have", "I am applying for"],
      opener: { t: "Welcome. Please tell me about a time you made a mistake. What would you have done differently?", vi: "Chào mừng bạn. Hãy kể về một lần bạn mắc sai lầm. Bạn đã có thể làm khác đi như thế nào?" },
      persona: "new-friend",
      sit: "interview",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về một cơ hội đã bỏ lỡ", "Task: write about a missed opportunity"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một cơ hội bạn đã bỏ lỡ. Dùng ít nhất hai câu điều kiện loại 3.", "Write 4 to 5 sentences about an opportunity you missed. Use at least two third conditional sentences."),
      model: { t: "Last year I missed a chance to join a science camp. If I had read the email earlier, I would have applied. I might have met new friends if I had gone. My teacher said I could have asked for more time. Next time, I will check my messages every day.", vi: "Năm ngoái mình đã bỏ lỡ cơ hội tham gia trại khoa học. Nếu mình đọc email sớm hơn thì mình đã đăng ký. Có thể mình đã gặp những người bạn mới nếu mình đi. Thầy nói mình có thể đã xin thêm thời gian. Lần sau mình sẽ kiểm tra tin nhắn mỗi ngày." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Điểm mạnh\" tiếng Anh là gì?", "Which word means \"điểm mạnh\"?"], ["Weakness", "Strength", "Reference"], 1),
    mc(["\"Thương lượng\" tiếng Anh là gì?", "What is \"thương lượng\" in English?"], ["Negotiate", "Shortlist", "Promote"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If she had left earlier, she would have caught the bus.", "If she would have left earlier, she would have caught the bus.", "If she had left earlier, she would catch the bus."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I would have helped if you asked.", "I would have helped if you had asked.", "I will have helped if you had asked."], 1, ["Vế if của loại 3 dùng had + V3.", "The if-clause of the third conditional uses had + past participle."]),
    fill("If we had left earlier, we ___ have caught the train.", "would"),
    fill("If he had known the answer, he would have ___ it. (say)", "said"),
    fill("They would not have got lost if they ___ taken a map. (have)", "had"),
    fill("She might have won the job if she had ___ her résumé. (send)", "sent"),
    order(["If", "I", "had", "known,", "I", "would", "have", "called."]),
    order(["She", "would", "have", "passed", "if", "she", "had", "studied."]),
    listen("The recruiter would have called if I had sent a reference.", ["The recruiter would have called if I had sent a reference.", "The recruiter will call if I send a reference.", "The recruiter called when I sent a reference."], 0),
    listen("He could have been promoted last year.", ["He could be promoted last year.", "He could have been promoted last year.", "He was promoting last year."], 1),
  ],
}, "b2");
