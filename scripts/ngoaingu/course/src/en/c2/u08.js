/* Chương 8: Viết luận và bài báo cao cấp */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(8, {
  title: L("Viết luận và bài báo cao cấp", "Advanced essays and articles"),
  cando: {
    vi: ["Viết luận mạch lạc, có cấu trúc, văn phong khách quan", "Dùng danh hoá, đảo cụm và liên kết tinh vi", "Viết bài báo có giọng riêng, sắc bén"],
    en: ["I can write coherent, well-structured essays in an objective style", "I can use nominalisation, fronting and subtle cohesion", "I can write articles with a distinct, incisive voice"],
  },
  vocab: {
    title: L("Từ vựng: luận và bài báo", "Vocabulary: essays and articles"),
    words: [
      { t: "juxtapose", vi: "đặt cạnh nhau để đối chiếu", ipa: "ˈdʒʌkstəˌpoʊz", ex: "The author juxtaposes wealth and poverty in one scene.", exVi: "Tác giả đặt cạnh nhau giàu và nghèo trong một cảnh." },
      { t: "underpin", vi: "làm nền tảng cho", ipa: "ˌʌndərˈpɪn", ex: "Trust underpins every successful partnership.", exVi: "Niềm tin là nền tảng của mọi quan hệ đối tác thành công." },
      { t: "exacerbate", vi: "làm trầm trọng thêm", ipa: "ɪɡˈzæsərˌbeɪt", ex: "Cuts to services exacerbate inequality.", exVi: "Cắt giảm dịch vụ làm bất bình đẳng trầm trọng thêm." },
      { t: "ostensibly", vi: "bề ngoài là, tuyên bố là", ipa: "ɑˈstɛnsɪbli", ex: "The law was ostensibly meant to protect workers.", exVi: "Đạo luật bề ngoài nhằm bảo vệ người lao động." },
      { t: "pervasive", vi: "lan rộng khắp nơi", ipa: "pərˈveɪsɪv", ex: "Social media has a pervasive influence on teenagers.", exVi: "Mạng xã hội có ảnh hưởng lan rộng với thanh thiếu niên." },
      { t: "paradigm", vi: "mô hình, khuôn mẫu tư duy", ipa: "ˈpærəˌdaɪm", ex: "The discovery triggered a paradigm shift in physics.", exVi: "Khám phá đó gây ra thay đổi mô hình tư duy trong vật lý." },
      { t: "salient", vi: "nổi bật, đáng chú ý", ipa: "ˈseɪliənt", ex: "The most salient point is that costs are rising.", exVi: "Điểm nổi bật nhất là chi phí đang tăng." },
      { t: "elucidate", vi: "làm sáng tỏ", ipa: "ɪˈlusɪˌdeɪt", ex: "Her essay elucidates a very complex theory.", exVi: "Bài luận của cô ấy làm sáng tỏ một lý thuyết rất phức tạp." },
      { t: "in a nutshell", vi: "tóm lại ngắn gọn", ipa: "ɪn ə ˈnʌtˌʃɛl", ex: "In a nutshell, the policy failed.", exVi: "Tóm lại ngắn gọn, chính sách đã thất bại." },
      { t: "lede", vi: "đoạn mở đầu bài báo", ipa: "lid", ex: "A strong lede hooks the reader at once.", exVi: "Một đoạn mở đầu mạnh thu hút người đọc ngay." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: danh hoá, đảo cụm và liên kết", "Grammar: nominalisation, fronting and cohesion"),
    body: {
      point: L("Bài viết cao cấp nén thông tin bằng danh từ trừu tượng, đảo cụm lên đầu câu và nối ý bằng từ liên kết đa dạng", "Advanced writing compresses information in abstract nouns, fronts elements and links ideas with varied cohesion"),
      rule: L(
        "Danh hoá: 'People are using more energy, so costs rise' thành 'Rising energy consumption drives up costs'. Hạn chế lạm dụng vì làm câu nặng. " +
        "Đảo cụm: đặt thông tin quan trọng hoặc đối lập lên đầu: Of greater concern is the lack of data; Central to the argument is the claim that…; Less obvious is the effect on wages. " +
        "Liên kết cao cấp: whereas, whilst, by contrast, in this respect, to that end, hence, thereby (+ V-ing: The firm cut costs, thereby raising profits). Mỗi đoạn nên có câu chủ đề, bằng chứng, nhận định và câu chuyển. Giữ giọng khách quan, tránh 'I think' khi không cần.",
        "Nominalisation: 'People are using more energy, so costs rise' becomes 'Rising energy consumption drives up costs'. Avoid overuse, which makes sentences heavy. " +
        "Fronting: put key or contrasting information first: Of greater concern is the lack of data; Central to the argument is the claim that…; Less obvious is the effect on wages. " +
        "Advanced cohesion: whereas, whilst, by contrast, in this respect, to that end, hence, thereby (+ V-ing: The firm cut costs, thereby raising profits). Each paragraph needs a topic sentence, evidence, comment and a bridge. Keep an objective voice and avoid 'I think' where unnecessary."
      ),
      examples: [
        { t: "Rising energy consumption drives up costs.", vi: "Tiêu thụ năng lượng tăng đẩy chi phí lên." },
        { t: "Of greater concern is the lack of reliable data.", vi: "Đáng lo hơn là việc thiếu dữ liệu đáng tin cậy." },
        { t: "The firm cut costs, thereby raising its profits.", vi: "Công ty cắt giảm chi phí, qua đó tăng lợi nhuận." },
        { t: "Whereas urban areas gained jobs, rural regions lost them.", vi: "Trong khi các vùng đô thị có thêm việc làm, các vùng nông thôn mất việc." },
        { t: "To that end, the council has launched a pilot scheme.", vi: "Vì mục đích đó, hội đồng đã khởi động một chương trình thí điểm." },
      ],
      quiz: [
        mc(["Danh hoá nào hợp với 'Prices rise because demand grows'?", "Which nominalisation fits 'Prices rise because demand grows'?"], ["Growing demand pushes prices up.", "Prices are growing demand.", "Demand price grows up."], 0),
        fill("The firm cut costs, ___ raising profits. (thereby)", "thereby"),
        mc(["Chọn câu có đảo cụm.", "Choose the sentence with fronting."], ["The lack of data is more worrying.", "Of greater concern is the lack of data.", "I am worried about lack of data."], 1),
        order(["Central", "to", "the", "argument", "is", "the", "role", "of", "trust."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: biên tập viên góp ý bài báo", "Listening: an editor reviews a draft"),
    body: {
      dialog: [
        { who: "A", t: "Your lede is strong, but the middle feels loose. What is your salient point?", vi: "Đoạn mở đầu của bạn mạnh, nhưng phần giữa lỏng lẻo. Điểm nổi bật của bạn là gì?" },
        { who: "B", t: "In a nutshell, social media exacerbates anxiety among teenagers.", vi: "Tóm lại, mạng xã hội làm lo âu của thanh thiếu niên trầm trọng thêm." },
        { who: "A", t: "Then juxtapose two studies, one supportive, one critical, to elucidate the debate.", vi: "Vậy hãy đặt cạnh nhau hai nghiên cứu, một ủng hộ, một phản biện, để làm sáng tỏ cuộc tranh luận." },
        { who: "B", t: "Good idea. Of greater concern is that the influence is pervasive.", vi: "Ý hay. Đáng lo hơn là ảnh hưởng này lan rộng khắp nơi." },
        { who: "A", t: "Yes, though the claim is ostensibly about teens, it really concerns parents too.", vi: "Vâng, nhưng bề ngoài nói về thanh thiếu niên, thực ra nó liên quan cả cha mẹ." },
        { who: "B", t: "I will restructure, thereby tightening the argument.", vi: "Tôi sẽ cấu trúc lại, qua đó siết chặt lập luận." },
        { who: "A", t: "Do. The paradigm you propose underpins the whole piece, so state it early.", vi: "Hãy làm vậy. Mô hình bạn đề xuất làm nền cho cả bài, nên hãy nêu sớm." },
      ],
      quiz: [
        mc(["Điểm tốt của bài là gì?", "What is strong about the draft?"], ["The lede", "The ending", "The title"], 0),
        mc(["Biên tập viên khuyên làm gì?", "What does the editor advise?"], ["Juxtapose two studies", "Cut the paper", "Add pictures"], 0),
        mc(["Cần nêu sớm điều gì?", "What should be stated early?"], ["The paradigm", "The date", "The author's age"], 0),
        listen("In a nutshell, social media exacerbates anxiety.", ["In a nutshell, social media exacerbates anxiety.", "Social media cures anxiety.", "A nutshell is anxious."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về dàn ý luận", "Talk to the AI teacher: planning an essay"),
    body: {
      goal: L("Trình bày dàn ý một bài luận về chủ đề tuỳ chọn: luận điểm, hai đoạn thân bài, một phản biện, và dùng từ liên kết cao cấp.", "Outline an essay on a topic of your choice: thesis, two body paragraphs, one counter-argument, using advanced cohesive devices."),
      mustUse: ["in a nutshell", "whereas", "thereby", "of greater concern"],
      opener: { t: "Choose any topic and pitch me the thesis of an essay you would write about it. Why does it matter?", vi: "Chọn một chủ đề bất kỳ và trình bày luận điểm bài luận bạn sẽ viết. Vì sao nó quan trọng?" },
      persona: "new-friend",
      sit: "course",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn luận cao cấp", "Task: write an advanced essay paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu của một đoạn luận có câu chủ đề, bằng chứng, một danh hoá, một đảo cụm và ít nhất hai từ trong bài.", "Write 6 to 8 sentences of an essay paragraph with a topic sentence, evidence, one nominalisation, one fronted structure and at least two words from the lesson."),
      model: { t: "Remote work has become pervasive in modern offices. Rising flexibility has improved satisfaction, whereas weaker contact has made some teams less cohesive. Of greater concern is the effect on junior staff, who learn less informally. Companies that offer mentoring, thereby compensating for lost contact, report better results. In a nutshell, the model works, provided that organisations plan for its weaknesses.", vi: "Làm việc từ xa đã trở nên lan rộng ở văn phòng hiện đại. Sự linh hoạt tăng đã cải thiện mức hài lòng, trong khi sự tiếp xúc yếu đi khiến vài nhóm kém gắn kết. Đáng lo hơn là tác động với nhân viên trẻ, những người học được ít hơn qua giao tiếp không chính thức. Các công ty có hướng dẫn, qua đó bù lại phần mất tiếp xúc, báo cáo kết quả tốt hơn. Tóm lại, mô hình này hiệu quả, miễn là tổ chức lập kế hoạch cho điểm yếu của nó." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Làm trầm trọng thêm\" là gì?", "Which word means \"làm trầm trọng thêm\"?"], ["Exacerbate", "Elucidate", "Underpin"], 0),
    mc(["\"Làm nền tảng cho\" là gì?", "Which word means \"làm nền tảng\"?"], ["Juxtapose", "Underpin", "Salient"], 1),
    mc(["'Ostensibly' nghĩa là?", "'Ostensibly' means?"], ["Apparently, on the surface", "Secretly", "Certainly"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Less obvious is the effect on wages.", "Less is obvious the effect on wages.", "Less obvious the effect is on wages."], 0),
    fill("The author ___ wealth and poverty in one scene. (juxtaposes)", "juxtaposes"),
    fill("Social media has a ___ influence on teenagers. (pervasive)", "pervasive"),
    fill("The discovery triggered a ___ shift in physics. (paradigm)", "paradigm"),
    fill("In a ___, the policy failed. (nutshell)", "nutshell"),
    order(["The", "firm", "cut", "costs,", "thereby", "raising", "its", "profits."]),
    order(["Of", "greater", "concern", "is", "the", "lack", "of", "data."]),
    listen("Cuts to services exacerbate inequality.", ["Cuts to services exacerbate inequality.", "Services cut inequality.", "Inequality is a service."], 0),
    listen("A strong lede hooks the reader at once.", ["A strong lede hooks the reader at once.", "A lede is a weak title.", "The reader hooks the lede."], 0),
  ],
}, "c2");
