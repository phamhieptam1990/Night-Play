/* Chương 9: Thuyết trình và tranh luận */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(9, {
  title: L("Thuyết trình và tranh luận", "Presenting and debating"),
  cando: {
    vi: ["Thuyết trình có sức thuyết phục bằng thủ pháp tu từ (bộ ba, lặp cấu trúc, câu hỏi tu từ)", "Tranh luận phản ứng nhanh, giữ bình tĩnh", "Dẫn dắt cuộc họp và xử lý câu hỏi khó"],
    en: ["I can present persuasively with rhetorical devices (tricolon, parallelism, rhetorical questions)", "I can debate with quick, calm responses", "I can chair a discussion and handle hard questions"],
  },
  vocab: {
    title: L("Từ vựng: diễn thuyết và tranh luận", "Vocabulary: public speaking and debate"),
    words: [
      { t: "rhetoric", vi: "thuật hùng biện", ipa: "ˈrɛtərɪk", ex: "Beneath the fine rhetoric, the plan has little substance.", exVi: "Dưới lời hùng biện hoa mỹ, kế hoạch ít thực chất." },
      { t: "persuasive", vi: "có sức thuyết phục", ipa: "pərˈsweɪsɪv", ex: "Her speech was persuasive and well paced.", exVi: "Bài nói của cô ấy thuyết phục và nhịp nhàng." },
      { t: "rhetorical question", vi: "câu hỏi tu từ", ipa: "rɪˈtɔrɪkəl ˈkwɛstʃən", ex: "He asked a rhetorical question and let the silence work.", exVi: "Anh ấy đặt câu hỏi tu từ rồi để sự im lặng phát huy." },
      { t: "pivotal", vi: "then chốt, mang tính bước ngoặt", ipa: "ˈpɪvətəl", ex: "This vote is pivotal for the future of the company.", exVi: "Phiếu bầu này mang tính then chốt cho tương lai công ty." },
      { t: "field a question", vi: "xử lý câu hỏi (khó)", ipa: "fild ə ˈkwɛstʃən", ex: "She had to field a question from every corner of the audience.", exVi: "Cô ấy phải xử lý câu hỏi từ mọi phía khán giả." },
      { t: "take the floor", vi: "phát biểu, được mời nói", ipa: "teɪk ðə flɔr", ex: "May I take the floor for a moment?", exVi: "Tôi xin phát biểu một lát được không?" },
      { t: "digress", vi: "lạc đề", ipa: "daɪˈɡrɛs", ex: "Forgive me if I digress, but one detail is important.", exVi: "Xin lỗi nếu tôi lạc đề, nhưng có một chi tiết quan trọng." },
      { t: "concur", vi: "đồng ý (trang trọng)", ipa: "kənˈkɜr", ex: "I concur with the previous speaker.", exVi: "Tôi đồng ý với diễn giả trước." },
      { t: "call into question", vi: "đặt nghi vấn về", ipa: "kɔl ˈɪntu ˈkwɛstʃən", ex: "These figures call into question the whole strategy.", exVi: "Các số liệu này đặt nghi vấn về toàn bộ chiến lược." },
      { t: "drive the point home", vi: "nhấn cho thật rõ", ipa: "draɪv ðə pɔɪnt hoʊm", ex: "A short story can drive the point home.", exVi: "Một câu chuyện ngắn có thể nhấn rõ ý." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: thủ pháp tu từ trong thuyết trình", "Grammar: rhetorical devices in speeches"),
    body: {
      point: L("Ba thủ pháp chính: bộ ba (tricolon), lặp cấu trúc (parallelism), và đối lập (antithesis)", "Three key devices: tricolon, parallelism and antithesis"),
      rule: L(
        "Tricolon: ba ý đi cùng nhịp, ý cuối mạnh nhất: We came, we saw, we conquered; faster, cheaper, and safer. " +
        "Parallelism: lặp cấu trúc để tạo nhịp: We will invest in schools, we will invest in hospitals, we will invest in people. Đảm bảo các thành phần song song cùng dạng ngữ pháp (to V với to V, V-ing với V-ing). " +
        "Antithesis: đặt hai ý đối lập cùng cấu trúc: Ask not what your country can do for you, but what you can do for your country. " +
        "Ngoài ra: câu hỏi tu từ (Can we afford to wait?), mở bằng con số/giai thoại, kết bằng lời kêu gọi. Mẫu dẫn dắt: Let me turn to…, Allow me to digress, What this means is… Giữ câu ngắn khi nói, dừng đúng chỗ.",
        "Tricolon: three ideas in one rhythm, the last strongest: We came, we saw, we conquered; faster, cheaper, and safer. " +
        "Parallelism: repeated structure creates rhythm: We will invest in schools, we will invest in hospitals, we will invest in people. Keep parallel items in the same form (to V with to V, V-ing with V-ing). " +
        "Antithesis: set opposites in the same structure: Ask not what your country can do for you, but what you can do for your country. " +
        "Also: rhetorical questions (Can we afford to wait?), an opening figure or anecdote, a closing call to action. Signposting: Let me turn to…, Allow me to digress, What this means is… Keep sentences short when speaking and pause in the right places."
      ),
      examples: [
        { t: "This plan is faster, cheaper, and safer.", vi: "Kế hoạch này nhanh hơn, rẻ hơn và an toàn hơn." },
        { t: "We will invest in schools, we will invest in hospitals, we will invest in people.", vi: "Chúng ta sẽ đầu tư vào trường học, vào bệnh viện, vào con người." },
        { t: "It is not a question of whether we can, but of whether we will.", vi: "Vấn đề không phải là chúng ta có thể hay không, mà là có muốn hay không." },
        { t: "Can we afford to wait another year?", vi: "Chúng ta có thể đợi thêm một năm nữa không? (tu từ)" },
        { t: "Let me turn now to the most pivotal issue: cost.", vi: "Giờ tôi xin chuyển sang vấn đề then chốt nhất: chi phí." },
      ],
      quiz: [
        mc(["Đâu là bộ ba (tricolon)?", "Which is a tricolon?"], ["Faster and cheaper", "Faster, cheaper, and safer", "The fastest of two"], 1),
        mc(["Câu nào song song đúng?", "Which sentence is correctly parallel?"], ["We like to run, swimming and to cycle.", "We like running, swimming and cycling.", "We like run, to swim and cycling."], 1),
        fill("Allow me to ___ for a moment. (digress)", "digress"),
        order(["Can", "we", "afford", "to", "wait", "another", "year?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một buổi tranh luận", "Listening: a debate session"),
    body: {
      dialog: [
        { who: "A", t: "May I take the floor? I want to talk about a pivotal issue: our energy policy.", vi: "Tôi xin phát biểu. Tôi muốn nói về một vấn đề then chốt: chính sách năng lượng." },
        { who: "B", t: "Please. But forgive me if I digress: I concur with your premise.", vi: "Mời bạn. Nhưng xin lỗi nếu tôi lạc đề: tôi đồng ý với tiền đề của bạn." },
        { who: "A", t: "Then consider this: a plan that is cleaner, cheaper, and safer. Can we afford to ignore it?", vi: "Vậy xin xét điều này: một kế hoạch sạch hơn, rẻ hơn và an toàn hơn. Ta có thể bỏ qua không?" },
        { who: "B", t: "Beautiful rhetoric, but the latest figures call into question your estimates.", vi: "Hùng biện đẹp, nhưng số liệu mới nhất đặt nghi vấn về các ước tính của bạn." },
        { who: "A", t: "A fair challenge. Let me field it with a short example to drive the point home.", vi: "Một thách thức hợp lý. Để tôi trả lời bằng ví dụ ngắn để nhấn rõ ý." },
        { who: "B", t: "Go on. I am persuadable if you are specific.", vi: "Mời tiếp. Tôi có thể bị thuyết phục nếu bạn cụ thể." },
        { who: "A", t: "In Denmark, wind power now covers half of demand. It is not a question of whether we can, but whether we will.", vi: "Ở Đan Mạch, điện gió nay cung cấp một nửa nhu cầu. Vấn đề không phải ta có thể không, mà là ta có muốn không." },
      ],
      quiz: [
        mc(["A muốn nói về vấn đề gì?", "What does A want to talk about?"], ["Energy policy", "Education", "Housing"], 0),
        mc(["B nghi ngờ điều gì?", "What does B question?"], ["A's estimates", "A's age", "The venue"], 0),
        mc(["Ví dụ của A về nước nào?", "Which country does A use as an example?"], ["Denmark", "Spain", "Japan"], 0),
        listen("It is not a question of whether we can, but whether we will.", ["It is not a question of whether we can, but whether we will.", "We can and we will not.", "Whether is not a question."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận có hùng biện", "Talk to the AI teacher: a rhetorical debate"),
    body: {
      goal: L("Phát biểu 1 phút bảo vệ một đề xuất, dùng ít nhất một bộ ba, một câu hỏi tu từ và một lần đối lập; sau đó trả lời một câu hỏi khó.", "Give a one-minute speech defending a proposal, using at least one tricolon, one rhetorical question and one antithesis; then answer a hard question."),
      mustUse: ["rhetorical question", "pivotal", "drive the point home", "take the floor"],
      opener: { t: "The floor is yours. Convince this room to adopt a four-day working week, then be ready for a tough question.", vi: "Mời bạn phát biểu. Hãy thuyết phục cả phòng áp dụng tuần làm việc bốn ngày, rồi sẵn sàng cho câu hỏi khó." },
      persona: "new-friend",
      sit: "event",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết bài phát biểu ngắn", "Task: write a short speech"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu mở đầu một bài thuyết trình thuyết phục. Dùng một bộ ba, một câu hỏi tu từ và ít nhất hai từ trong bài.", "Write 6 to 8 sentences opening a persuasive speech. Use a tricolon, a rhetorical question and at least two words from the lesson."),
      model: { t: "Good morning. Can we afford to ignore the pivotal question of how we work? Our offices are crowded, our commutes are long, and our staff are tired. Beneath the rhetoric of productivity lies a simple truth: it is not hours that matter, but results. Let me turn to the evidence, and drive the point home with a single example from a firm that cut its week and doubled its output.", vi: "Chào buổi sáng. Chúng ta có thể bỏ qua câu hỏi then chốt về cách làm việc không? Văn phòng đông đúc, quãng đường đi làm dài và nhân viên mệt mỏi. Dưới những lời hùng biện về năng suất là một sự thật đơn giản: quan trọng không phải số giờ, mà là kết quả. Để tôi chuyển sang bằng chứng, và nhấn rõ ý bằng một ví dụ về công ty rút ngắn tuần làm việc mà năng suất tăng gấp đôi." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Thuật hùng biện\" là gì?", "Which word means \"hùng biện\"?"], ["Rhetoric", "Digress", "Concur"], 0),
    mc(["\"Lạc đề\" là gì?", "Which word means \"lạc đề\"?"], ["Digress", "Persuasive", "Pivotal"], 0),
    mc(["'Call into question' nghĩa là?", "'Call into question' means?"], ["Doubt or challenge", "Telephone", "Prove"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She likes to read, writing and to paint.", "She likes reading, writing and painting.", "She likes read, write and painting."], 1),
    fill("May I take the ___? (floor)", "floor"),
    fill("I ___ with the previous speaker. (concur)", "concur"),
    fill("She calmly ___ every question. (fielded)", "fielded"),
    fill("This vote is ___ for the company's future. (pivotal)", "pivotal"),
    order(["Can", "we", "afford", "to", "ignore", "this?"]),
    order(["It", "is", "not", "whether", "we", "can,", "but", "whether", "we", "will."]),
    listen("Beneath the fine rhetoric, the plan has little substance.", ["Beneath the fine rhetoric, the plan has little substance.", "The plan has a lot of substance.", "Rhetoric has no plan."], 0),
    listen("A short story can drive the point home.", ["A short story can drive the point home.", "A story drives a car home.", "The point is not short."], 0),
  ],
}, "c2");
