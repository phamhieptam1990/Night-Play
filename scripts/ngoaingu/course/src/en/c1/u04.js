/* Chương 4: Khoa học và nghiên cứu (hedging, ngôn ngữ thận trọng) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(4, {
  title: L("Khoa học và nghiên cứu", "Science and research"),
  cando: {
    vi: ["Dùng ngôn ngữ thận trọng (hedging) khi nêu kết luận", "Mô tả phương pháp và kết quả nghiên cứu", "Đánh giá bằng chứng một cách cân bằng"],
    en: ["I can use hedging language when stating conclusions", "I can describe research methods and results", "I can evaluate evidence in a balanced way"],
  },
  vocab: {
    title: L("Từ vựng: khoa học và nghiên cứu", "Vocabulary: science and research"),
    words: [
      { t: "empirical", vi: "dựa trên thực nghiệm", ipa: "ɛmˈpɪrɪkəl", ex: "The claim needs empirical evidence.", exVi: "Tuyên bố này cần bằng chứng thực nghiệm." },
      { t: "correlation", vi: "mối tương quan", ipa: "ˌkɔrəˈleɪʃən", ex: "There is a strong correlation between sleep and memory.", exVi: "Có mối tương quan mạnh giữa giấc ngủ và trí nhớ." },
      { t: "sample size", vi: "cỡ mẫu", ipa: "ˈsæmpəl saɪz", ex: "The sample size was too small to be reliable.", exVi: "Cỡ mẫu quá nhỏ nên không đáng tin." },
      { t: "peer-reviewed", vi: "được bình duyệt bởi giới chuyên môn", ipa: "pɪr rɪˈvjud", ex: "Only peer-reviewed studies were included.", exVi: "Chỉ những nghiên cứu được bình duyệt mới được đưa vào." },
      { t: "variable", vi: "biến số", ipa: "ˈvɛriəbəl", ex: "We changed only one variable at a time.", exVi: "Chúng tôi chỉ thay đổi một biến số mỗi lần." },
      { t: "replicate", vi: "lặp lại (thí nghiệm) để kiểm chứng", ipa: "ˈrɛpləˌkeɪt", ex: "Other labs could not replicate the results.", exVi: "Các phòng thí nghiệm khác không lặp lại được kết quả." },
      { t: "shed light on", vi: "làm sáng tỏ", ipa: "ʃɛd laɪt ɑn", ex: "The data may shed light on the cause of the disease.", exVi: "Dữ liệu có thể làm sáng tỏ nguyên nhân của căn bệnh." },
      { t: "paradigm shift", vi: "sự thay đổi mô hình tư duy", ipa: "ˈpɛrəˌdaɪm ʃɪft", ex: "The discovery caused a paradigm shift in biology.", exVi: "Phát hiện đó gây ra sự thay đổi mô hình tư duy trong sinh học." },
      { t: "inconclusive", vi: "chưa đưa ra kết luận được", ipa: "ˌɪnkənˈklusɪv", ex: "The evidence remains inconclusive.", exVi: "Bằng chứng vẫn chưa cho kết luận rõ ràng." },
      { t: "draw a conclusion", vi: "rút ra kết luận", ipa: "drɔ ə kənˈkluʒən", ex: "It is too early to draw a conclusion.", exVi: "Còn quá sớm để rút ra kết luận." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: hedging, ngôn ngữ thận trọng", "Grammar: hedging and cautious language"),
    body: {
      point: L("Làm nhẹ mức khẳng định bằng động từ, trạng từ và cụm thận trọng để câu văn chính xác và khiêm tốn", "Softening a claim with verbs, adverbs and cautious phrases to sound precise and modest"),
      rule: L(
        "Trong văn bản học thuật, ta tránh khẳng định tuyệt đối. Các cách hedging: động từ tend to, appear to, seem to, suggest, indicate; tính từ và cụm be likely to, be possible, it could be argued that; trạng từ to some extent, in many cases, generally, arguably, possibly; modal may, might, could. " +
        "So sánh: Social media causes anxiety (quá chắc) và Social media may contribute to anxiety in some teenagers (thận trọng). The findings suggest that…; The data appear to show… cho thấy bằng chứng chưa tuyệt đối. " +
        "Đừng hedging quá nhiều trong một câu: dùng một hoặc hai dấu hiệu là đủ.",
        "In academic writing we avoid absolute claims. Hedging tools: verbs such as tend to, appear to, seem to, suggest, indicate; be likely to, be possible, it could be argued that; adverbs such as to some extent, in many cases, generally, arguably, possibly; modals may, might, could. " +
        "Compare: Social media causes anxiety (too certain) and Social media may contribute to anxiety in some teenagers (cautious). The findings suggest that…; The data appear to show… signal that the evidence is not absolute. " +
        "Do not over-hedge: one or two markers per sentence are enough."
      ),
      examples: [
        { t: "The findings suggest that sleep improves memory.", vi: "Các kết quả cho thấy giấc ngủ có thể cải thiện trí nhớ." },
        { t: "Students tend to perform better after regular exercise.", vi: "Học sinh có xu hướng học tốt hơn sau khi tập thể dục đều đặn." },
        { t: "This drug appears to reduce the risk of infection.", vi: "Loại thuốc này dường như làm giảm nguy cơ nhiễm trùng." },
        { t: "It could be argued that the sample size was too small.", vi: "Có thể lập luận rằng cỡ mẫu quá nhỏ." },
        { t: "To some extent, the results support the hypothesis.", vi: "Ở một mức độ nào đó, kết quả ủng hộ giả thuyết." },
        { t: "The new method is likely to shed light on the problem.", vi: "Phương pháp mới có khả năng làm sáng tỏ vấn đề." },
      ],
      quiz: [
        fill("The results ___ to support the theory. (appear)", "appear", ["Plural subject results đi với appear.", "The plural subject results takes appear."]),
        fill("Teenagers ___ to sleep later than adults. (tend)", "tend", ["Hedging dùng tend to + động từ.", "Hedging uses tend to + verb."]),
        mc(["Câu nào thận trọng hơn?", "Which sentence is more cautious?"], ["Coffee prevents heart disease.", "Coffee may help to reduce the risk of heart disease.", "Coffee always prevents heart disease."], 1, ["May và help to làm câu bớt tuyệt đối.", "May and help to make the claim less absolute."]),
        order(["It", "could", "be", "argued", "that", "the", "data", "are", "limited."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nhóm nghiên cứu thảo luận kết quả", "Listening: a research team discusses results"),
    body: {
      dialog: [
        { who: "A", t: "So, here are the results. There is a clear correlation between sleep and test scores.", vi: "Đây là kết quả. Có mối tương quan rõ giữa giấc ngủ và điểm kiểm tra." },
        { who: "B", t: "Let us be careful. A correlation does not prove causation. The findings suggest a link, nothing more.", vi: "Hãy cẩn thận. Tương quan không chứng minh quan hệ nhân quả. Kết quả chỉ gợi ý một mối liên hệ, không hơn." },
        { who: "A", t: "Agreed. Students who sleep well tend to score higher, but other variables may play a role.", vi: "Đồng ý. Học sinh ngủ tốt có xu hướng điểm cao hơn nhưng các biến số khác có thể có vai trò." },
        { who: "B", t: "Also, the sample size was only forty students. It could be argued that this is too small to draw a conclusion.", vi: "Hơn nữa cỡ mẫu chỉ có bốn mươi học sinh. Có thể lập luận rằng như vậy quá nhỏ để rút ra kết luận." },
        { who: "A", t: "True. To some extent the data support our hypothesis, but the evidence remains inconclusive.", vi: "Đúng. Ở một mức độ nào đó dữ liệu ủng hộ giả thuyết nhưng bằng chứng vẫn chưa kết luận được." },
        { who: "B", t: "We should replicate the study with a larger group before we submit it to a peer-reviewed journal.", vi: "Chúng ta nên lặp lại nghiên cứu với nhóm lớn hơn trước khi gửi cho một tạp chí có bình duyệt." },
        { who: "A", t: "Good plan. If the pattern holds, it is likely to shed light on how schools should set start times.", vi: "Kế hoạch tốt. Nếu quy luật vẫn giữ thì nó có khả năng làm sáng tỏ việc trường nên đặt giờ vào học thế nào." },
        { who: "B", t: "Exactly. I would not call it a breakthrough yet, but it appears to be a promising start.", vi: "Chính xác. Mình chưa gọi đó là bước đột phá nhưng nó dường như là một khởi đầu đầy hứa hẹn." },
      ],
      quiz: [
        mc(["Vì sao B thận trọng với kết quả?", "Why is B cautious about the results?"], ["Correlation is not causation", "The data was lost", "The test was easy"], 0),
        mc(["Cỡ mẫu của nghiên cứu là bao nhiêu?", "How big was the sample?"], ["Forty students", "Four hundred students", "Fourteen students"], 0),
        mc(["Bước tiếp theo của nhóm là gì?", "What is the team's next step?"], ["Replicate the study with a larger group", "Stop the research", "Change the hypothesis"], 0),
        listen("The findings suggest a link, nothing more.", ["The findings suggest a link, nothing more.", "The findings prove a link completely.", "The findings show no link."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về một nghiên cứu", "Talk to the AI teacher: discussing a study"),
    body: {
      goal: L("Tóm tắt một nghiên cứu (có thật hoặc tưởng tượng) và nêu kết luận bằng ngôn ngữ thận trọng, có chỉ ra hạn chế.", "Summarise a study (real or imagined) and state conclusions in cautious language, pointing out limitations."),
      mustUse: ["The findings suggest", "tend to", "appears to", "It could be argued that", "to some extent"],
      opener: { t: "A study says that students who exercise get better grades. What do you make of it?", vi: "Một nghiên cứu nói học sinh tập thể dục có điểm cao hơn. Bạn nghĩ sao?" },
      persona: "new-friend",
      sit: "course",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn kết luận nghiên cứu", "Task: write a research conclusion"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu kết luận cho một nghiên cứu về thói quen của học sinh. Dùng ít nhất bốn dấu hiệu hedging và nêu một hạn chế.", "Write 6 to 8 sentences concluding a study on student habits. Use at least four hedging markers and mention one limitation."),
      model: { t: "The findings suggest that students who read for twenty minutes a day tend to write more accurately. To some extent, this supports our hypothesis. However, the sample size was small, and other variables, such as family background, may also play a role. It could be argued that the result is therefore inconclusive. The data appear to indicate a positive link, but we cannot draw a firm conclusion. Further research is likely to shed light on the cause.", vi: "Các kết quả gợi ý rằng học sinh đọc hai mươi phút mỗi ngày có xu hướng viết chính xác hơn. Ở một mức độ nào đó, điều này ủng hộ giả thuyết của chúng tôi. Tuy nhiên cỡ mẫu nhỏ và các biến số khác như hoàn cảnh gia đình cũng có thể có vai trò. Có thể lập luận rằng kết quả vì thế chưa kết luận được. Dữ liệu dường như cho thấy một mối liên hệ tích cực nhưng chúng tôi không thể rút ra kết luận chắc chắn. Nghiên cứu tiếp theo có khả năng làm sáng tỏ nguyên nhân." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Giả thuyết\" tiếng Anh là gì?", "Which word means \"giả thuyết\"?"], ["Hypothesis", "Variable", "Breakthrough"], 0),
    mc(["\"Lặp lại thí nghiệm\" tiếng Anh là gì?", "What is \"lặp lại thí nghiệm\" in English?"], ["Replicate", "Delegate", "Amend"], 0),
    mc(["Câu nào có hedging?", "Which sentence uses hedging?"], ["The drug cures every patient.", "The drug appears to help some patients.", "The drug is perfect."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["The results suggests a link.", "The results suggest a link.", "The results suggesting a link."], 1, ["Chủ ngữ số nhiều dùng suggest.", "A plural subject takes suggest."]),
    fill("Children ___ to learn faster through play. (tend)", "tend"),
    fill("It could be ___ that the sample was too small. (argue)", "argued"),
    fill("The evidence is ___ , so we cannot draw a conclusion. (not clear)", "inconclusive"),
    fill("To some ___ , the data support the theory.", "extent"),
    order(["The", "findings", "suggest", "that", "stress", "affects", "sleep."]),
    order(["This", "method", "is", "likely", "to", "improve", "the", "results."]),
    listen("There is a strong correlation between exercise and mood.", ["There is a strong correlation between exercise and mood.", "Exercise causes a good mood.", "There is no link between exercise and mood."], 0),
    listen("It is too early to draw a conclusion.", ["It is too late to draw a conclusion.", "It is too early to draw a conclusion.", "We have drawn a firm conclusion."], 1),
  ],
}, "c1");
