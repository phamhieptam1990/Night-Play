/* Chương 4: Cấu trúc câu nâng cao (đảo ngữ hiếm, mệnh đề rút gọn, thức giả định cổ) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(4, {
  title: L("Cấu trúc câu nâng cao", "Advanced sentence structures"),
  cando: {
    vi: ["Dùng đảo ngữ hiếm như Such was…, So great was…, Be that as it may", "Rút gọn mệnh đề bằng phân từ và cấu trúc tuyệt đối", "Dùng các cụm giả định cổ trong văn phong trang trọng"],
    en: ["I can use rare inversions such as Such was…, So great was… and Be that as it may", "I can reduce clauses with participles and absolute constructions", "I can use archaic subjunctive set phrases in formal writing"],
  },
  vocab: {
    title: L("Từ vựng: cụm cố định văn phong cao", "Vocabulary: set phrases of elevated style"),
    words: [
      { t: "be that as it may", vi: "dù vậy đi nữa", ipa: "bi ðæt æz ɪt meɪ", ex: "Be that as it may, we must still finish on time.", exVi: "Dù vậy đi nữa, chúng ta vẫn phải hoàn thành đúng hạn." },
      { t: "come what may", vi: "dù chuyện gì xảy ra", ipa: "kʌm wʌt meɪ", ex: "I will support you, come what may.", exVi: "Tôi sẽ ủng hộ bạn, dù chuyện gì xảy ra." },
      { t: "suffice it to say", vi: "chỉ cần nói rằng", ipa: "səˈfaɪs ɪt tu seɪ", ex: "Suffice it to say, the trip was a disaster.", exVi: "Chỉ cần nói rằng chuyến đi là một thảm hoạ." },
      { t: "far be it from me", vi: "tôi nào dám (mở lời)", ipa: "fɑr bi ɪt frʌm mi", ex: "Far be it from me to criticise, but the data look wrong.", exVi: "Tôi nào dám chỉ trích, nhưng dữ liệu có vẻ sai." },
      { t: "so be it", vi: "vậy thì cứ thế", ipa: "soʊ bi ɪt", ex: "If they refuse, so be it.", exVi: "Nếu họ từ chối thì cứ thế vậy." },
      { t: "inasmuch as", vi: "xét ở chỗ, vì rằng", ipa: "ˌɪnəzˈmʌtʃ æz", ex: "The idea is sound inasmuch as it is cheap.", exVi: "Ý tưởng hợp lý ở chỗ nó rẻ." },
      { t: "heaven forbid", vi: "trời cấm", ipa: "ˈhɛvən fərˈbɪd", ex: "Heaven forbid that the plan should fail.", exVi: "Trời cấm kế hoạch có thể thất bại." },
      { t: "long live", vi: "muôn năm, mong tồn tại lâu dài", ipa: "lɔŋ lɪv", ex: "Long live the spirit of free enquiry!", exVi: "Tinh thần tự do tìm hiểu muôn năm!" },
      { t: "all things considered", vi: "xét mọi mặt", ipa: "ɔl θɪŋz kənˈsɪdərd", ex: "All things considered, the project was a success.", exVi: "Xét mọi mặt, dự án là một thành công." },
      { t: "to all intents and purposes", vi: "trên thực tế, về cơ bản", ipa: "tu ɔl ɪnˈtɛnts ænd ˈpɜrpəsɪz", ex: "To all intents and purposes, the war was over.", exVi: "Trên thực tế, cuộc chiến đã kết thúc." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: đảo ngữ hiếm, mệnh đề rút gọn, giả định cổ", "Grammar: rare inversion, reduced clauses, archaic subjunctive"),
    body: {
      point: L("Ba nhóm cấu trúc giúp câu gọn, trang trọng và có nhịp điệu: đảo ngữ với Such/So, phân từ tuyệt đối, cụm giả định cố định", "Three groups make a sentence compact, formal and rhythmic: Such/So inversion, absolute participles, fixed subjunctive phrases"),
      rule: L(
        "Đảo ngữ với Such/So: Such was the noise that nobody slept; So great was the demand that stocks ran out (tính từ/danh từ + was/is + chủ ngữ + that). Cũng đảo sau Only + trạng ngữ: Only then did she realise; Only by working together can we succeed. " +
        "Cấu trúc phân từ tuyệt đối có chủ ngữ riêng: The work finished, we went home; Weather permitting, the match will go ahead. " +
        "Cụm giả định cổ giữ động từ nguyên mẫu không chia: Be that as it may, Come what may, Suffice it to say, So be it, Long live the queen. Chúng là cụm cố định, không chia theo ngôi.",
        "Such/So inversion: Such was the noise that nobody slept; So great was the demand that stocks ran out (adjective/noun + was/is + subject + that). Inversion also follows Only + adverbial: Only then did she realise; Only by working together can we succeed. " +
        "Absolute participle clauses have their own subject: The work finished, we went home; Weather permitting, the match will go ahead. " +
        "Archaic subjunctive set phrases keep the bare verb: Be that as it may, Come what may, Suffice it to say, So be it, Long live the queen. They are fixed and do not change with person."
      ),
      examples: [
        { t: "Such was the pressure that she resigned within a week.", vi: "Áp lực lớn đến mức cô ấy từ chức trong vòng một tuần." },
        { t: "So great was the demand that the site crashed.", vi: "Nhu cầu lớn đến mức trang web bị sập." },
        { t: "Only by acting now can we avoid disaster.", vi: "Chỉ bằng cách hành động ngay bây giờ chúng ta mới tránh được thảm hoạ." },
        { t: "Weather permitting, the ceremony will take place outdoors.", vi: "Nếu thời tiết cho phép, buổi lễ sẽ diễn ra ngoài trời." },
        { t: "The vote counted, the chairman announced the result.", vi: "Phiếu bầu được kiểm xong, chủ tịch công bố kết quả." },
      ],
      quiz: [
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Such the noise was that nobody slept.", "Such was the noise that nobody slept.", "Such noise was that nobody slept."], 1),
        fill("Only then ___ she realise the danger. (did)", "did"),
        mc(["Cụm nào đúng?", "Which phrase is correct?"], ["Be that as it is", "Be that as it may", "Being that as it may"], 1, ["Cụm cố định giữ nguyên mẫu be.", "A fixed phrase keeping the bare verb be."]),
        order(["Weather", "permitting,", "we", "shall", "leave", "at", "dawn."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bài phát biểu đầy cấu trúc cao", "Listening: a speech of elevated structures"),
    body: {
      dialog: [
        { who: "A", t: "Did you hear the director's speech? Such was her confidence that nobody dared interrupt.", vi: "Cậu nghe bài phát biểu của giám đốc chưa? Cô ấy tự tin đến mức không ai dám ngắt lời." },
        { who: "B", t: "Yes. She said that, come what may, the plant will stay open.", vi: "Có. Cô ấy nói dù chuyện gì xảy ra nhà máy vẫn mở cửa." },
        { who: "A", t: "Be that as it may, the finances look grim. Suffice it to say, we are overstretched.", vi: "Dù vậy đi nữa, tài chính trông ảm đạm. Chỉ cần nói rằng chúng ta đang quá sức." },
        { who: "B", t: "Far be it from me to doubt her, but only by cutting costs can we survive.", vi: "Tôi nào dám nghi ngờ cô ấy, nhưng chỉ bằng cắt giảm chi phí chúng ta mới tồn tại." },
        { who: "A", t: "All things considered, though, she has handled the crisis well.", vi: "Nhưng xét mọi mặt, cô ấy đã xử lý khủng hoảng tốt." },
        { who: "B", t: "Agreed. The decision made, the board will vote on Friday.", vi: "Đồng ý. Quyết định đã có, hội đồng sẽ bỏ phiếu vào thứ Sáu." },
        { who: "A", t: "If they refuse, so be it.", vi: "Nếu họ từ chối thì cứ thế vậy." },
      ],
      quiz: [
        mc(["Giám đốc hứa điều gì?", "What does the director promise?"], ["The plant will stay open", "The plant will close", "Wages will double"], 0),
        mc(["B nói làm gì mới giúp tồn tại?", "What does B say will help survival?"], ["Cutting costs", "Hiring staff", "Raising prices"], 0),
        mc(["Khi nào hội đồng bỏ phiếu?", "When will the board vote?"], ["Friday", "Monday", "Sunday"], 0),
        listen("Such was her confidence that nobody dared interrupt.", ["Such was her confidence that nobody dared interrupt.", "Nobody had confidence in her.", "She interrupted everyone."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phát biểu trước ban giám đốc", "Talk to the AI teacher: addressing the board"),
    body: {
      goal: L("Phát biểu ngắn trước ban giám đốc về một quyết định khó, dùng ít nhất hai đảo ngữ (Such was…, Only by…) và một cụm giả định cố định.", "Give a short speech to a board about a hard decision, using at least two inversions (Such was…, Only by…) and one fixed subjunctive phrase."),
      mustUse: ["Such was", "Only by", "come what may", "all things considered"],
      opener: { t: "The floor is yours. Please explain to the board why we should accept this difficult plan.", vi: "Mời bạn phát biểu. Hãy giải thích với hội đồng vì sao nên chấp nhận kế hoạch khó khăn này." },
      persona: "new-friend",
      sit: "event",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết lời phát biểu trang trọng", "Task: write a formal address"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu phát biểu kết thúc một dự án khó. Dùng ít nhất hai đảo ngữ, một phân từ tuyệt đối và một cụm từ trong bài.", "Write 6 to 8 sentences of a closing address on a difficult project. Use at least two inversions, one absolute participle and one phrase from the lesson."),
      model: { t: "Ladies and gentlemen, such was the scale of this project that few believed we would finish. Only by working together did we succeed. Funding secured, we began in March, and so great was the team's commitment that we finished early. Be that as it may, challenges remain. All things considered, I am proud of what we achieved, and come what may, I will remember this team. Thank you.", vi: "Thưa quý vị, quy mô dự án lớn đến mức ít ai tin chúng ta hoàn thành. Chỉ nhờ cùng nhau làm việc chúng ta mới thành công. Có kinh phí rồi, chúng ta bắt đầu từ tháng Ba, và sự tận tâm của nhóm lớn đến mức chúng ta xong sớm. Dù vậy đi nữa, thách thức vẫn còn. Xét mọi mặt, tôi tự hào về những gì đạt được, và dù chuyện gì xảy ra, tôi sẽ nhớ nhóm này. Xin cảm ơn." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Dù chuyện gì xảy ra\" là gì?", "Which phrase means \"dù chuyện gì xảy ra\"?"], ["Come what may", "So be it", "Long live"], 0),
    mc(["\"Chỉ cần nói rằng\" là gì?", "Which phrase means \"chỉ cần nói rằng\"?"], ["Heaven forbid", "Suffice it to say", "Far be it from me"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["So great the demand was that stocks ran out.", "So great was the demand that stocks ran out.", "So great was demand that ran out stocks."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Only by acting now we can win.", "Only by acting now can we win.", "Only by acting now we win can."], 1),
    fill("Only then ___ he understand the risk. (did)", "did"),
    fill("___ permitting, the match will go ahead. (Weather)", "Weather"),
    fill("If they refuse, so be ___. (it)", "it"),
    fill("To all intents and ___, the war was over. (purposes)", "purposes"),
    order(["Such", "was", "the", "noise", "that", "nobody", "slept."]),
    order(["Come", "what", "may,", "I", "will", "support", "you."]),
    listen("Be that as it may, we must finish on time.", ["Be that as it may, we must finish on time.", "We may finish on time.", "That may be time to finish."], 0),
    listen("So great was the demand that the site crashed.", ["The site crashed after demand.", "So great was the demand that the site crashed.", "The demand was great and the site was fine."], 1),
  ],
}, "c2");
