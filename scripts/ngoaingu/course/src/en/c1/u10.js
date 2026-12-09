/* Chương 10: Công nghệ, AI và thuyết trình (cụm động từ nâng cao, văn phong trang trọng/thân mật) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(10, {
  title: L("Công nghệ, AI và thuyết trình", "Technology, AI and presentations"),
  cando: {
    vi: ["Dùng cụm động từ nâng cao và chọn văn phong trang trọng hay thân mật phù hợp", "Trình bày lập luận có cấu trúc kiểu IELTS 7+ và thuyết trình công việc", "Tổng hợp ngữ pháp C1: đảo ngữ, điều kiện đảo, hedging, nhấn mạnh"],
    en: ["I can use advanced phrasal verbs and choose a formal or informal register", "I can give a structured IELTS 7+ style argument and a work presentation", "I can combine C1 grammar: inversion, inverted conditionals, hedging, emphasis"],
  },
  vocab: {
    title: L("Từ vựng: công nghệ, AI và thuyết trình", "Vocabulary: technology, AI and presentations"),
    words: [
      { t: "roll out", vi: "triển khai, tung ra", ipa: "roʊl aʊt", ex: "The company will roll out the new app in May.", exVi: "Công ty sẽ triển khai ứng dụng mới vào tháng Năm." },
      { t: "ramp up", vi: "tăng cường, đẩy mạnh (sản xuất, hoạt động)", ipa: "ræmp ʌp", ex: "We must ramp up testing before the launch.", exVi: "Chúng ta phải đẩy mạnh việc kiểm thử trước khi ra mắt." },
      { t: "flag up", vi: "nêu ra, đánh dấu để mọi người chú ý", ipa: "flæɡ ʌp", ex: "I'd like to flag up a concern about privacy.", exVi: "Mình muốn nêu ra một mối lo về quyền riêng tư." },
      { t: "iron out", vi: "giải quyết (các trục trặc nhỏ)", ipa: "ˈaɪərn aʊt", ex: "We still need to iron out a few technical issues.", exVi: "Chúng ta vẫn cần giải quyết vài trục trặc kỹ thuật." },
      { t: "scale up", vi: "mở rộng quy mô", ipa: "skeɪl ʌp", ex: "The startup plans to scale up next year.", exVi: "Công ty khởi nghiệp dự định mở rộng quy mô vào năm tới." },
      { t: "cutting-edge", vi: "tiên tiến nhất", ipa: "ˈkʌtɪŋ ˈɛdʒ", ex: "The lab uses cutting-edge equipment.", exVi: "Phòng thí nghiệm dùng thiết bị tiên tiến nhất." },
      { t: "disruptive", vi: "mang tính đột phá, gây xáo trộn", ipa: "dɪsˈrʌptɪv", ex: "Disruptive technology can change whole industries.", exVi: "Công nghệ đột phá có thể thay đổi cả ngành." },
      { t: "algorithmic bias", vi: "thiên kiến của thuật toán", ipa: "ˌælɡəˈrɪðmɪk ˈbaɪəs", ex: "Algorithmic bias can lead to unfair decisions.", exVi: "Thiên kiến của thuật toán có thể dẫn đến quyết định bất công." },
      { t: "to sum up", vi: "tóm lại", ipa: "tu sʌm ʌp", ex: "To sum up, the benefits outweigh the risks.", exVi: "Tóm lại, lợi ích lớn hơn rủi ro." },
      { t: "corroborate", vi: "củng cố, xác nhận bằng bằng chứng", ipa: "kəˈrɑbəˌreɪt", ex: "Can you corroborate that claim with data?", exVi: "Bạn có thể chứng minh nhận định đó bằng số liệu không?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: văn phong trang trọng, thân mật và cụm động từ", "Grammar: formal and informal register and phrasal verbs"),
    body: {
      point: L("Chọn từ và cấu trúc đúng văn phong; cụm động từ thường thân mật, từ gốc Latin trang trọng hơn", "Choosing words and structures to suit the register; phrasal verbs are usually informal, Latinate verbs more formal"),
      rule: L(
        "Văn viết trang trọng thường dùng động từ đơn (postpone, investigate, request); lời nói thân mật dùng cụm động từ (put off, look into, ask for). Cụm động từ có tân ngữ thường tách được: iron the problems out; nhưng tân ngữ là đại từ thì bắt buộc tách: iron them out. " +
        "Trang trọng: bị động, danh hoá, đảo ngữ (Not only is it fast, but it is also secure). Thân mật: viết tắt, từ cảm thán. Khi thuyết trình: mở bài (I'd like to begin by…), chuyển ý (Turning to…), kết luận (To sum up…). Kết hợp hedging: It would seem that…, This may suggest…",
        "Formal writing prefers single verbs (postpone, investigate, request); informal speech uses phrasal verbs (put off, look into, ask for). Phrasal verbs with an object are often separable: iron the problems out; but with a pronoun they must be separated: iron them out. " +
        "Formal: passives, nominalisation, inversion (Not only is it fast, but it is also secure). Informal: contractions and exclamations. In presentations: opening (I'd like to begin by…), moving on (Turning to…), closing (To sum up…). Add hedging: It would seem that…, This may suggest…"
      ),
      examples: [
        { t: "We need to iron them out before the launch.", vi: "Chúng ta cần giải quyết chúng trước khi ra mắt." },
        { t: "The firm intends to postpone the launch. (formal) / They're putting it off. (informal)", vi: "Công ty dự định hoãn việc ra mắt. (trang trọng) / Họ đang hoãn lại. (thân mật)" },
        { t: "Not only is the system fast, but it is also remarkably secure.", vi: "Hệ thống không chỉ nhanh mà còn bảo mật đáng kể." },
        { t: "Turning to costs, it would seem that savings are likely.", vi: "Chuyển sang chi phí, có vẻ như sẽ tiết kiệm được." },
        { t: "Had we rolled it out sooner, we would be leading the market now.", vi: "Nếu chúng ta triển khai sớm hơn thì giờ đây chúng ta đã dẫn đầu thị trường." },
        { t: "What matters most is that users can access their data at any time.", vi: "Điều quan trọng nhất là người dùng có thể sao lưu dữ liệu." },
      ],
      quiz: [
        fill("We should iron ___ out before Friday. (the problems → pronoun)", "them", ["Đại từ phải đứng giữa cụm động từ.", "A pronoun must go between the verb and the particle."]),
        fill("Not only ___ the app free, but it is also fast. (be)", "is", ["Not only + trợ động từ + chủ ngữ.", "Not only + auxiliary + subject."]),
        mc(["Câu nào trang trọng nhất?", "Which sentence is the most formal?"], ["We request that you submit the report.", "Can you send the report in?", "Hand the report in, ok?"], 0),
        order(["Turning", "to", "risks,", "it", "would", "seem", "they", "are", "small."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: buổi họp về ứng dụng AI mới", "Listening: a meeting about a new AI app"),
    body: {
      dialog: [
        { who: "A", t: "Thanks for joining. I'd like to begin by outlining the plan to roll out our new assistant.", vi: "Cảm ơn mọi người đã tham dự. Tôi muốn bắt đầu bằng việc nêu kế hoạch triển khai trợ lý mới của chúng ta." },
        { who: "B", t: "Before we go on, can I flag up the issue of algorithmic bias?", vi: "Trước khi tiếp tục, tôi có thể nêu vấn đề thiên kiến thuật toán không?" },
        { who: "A", t: "Of course. It would seem that early tests showed some uneven results.", vi: "Tất nhiên. Có vẻ các bài kiểm tra đầu cho thấy kết quả chưa đồng đều." },
        { who: "B", t: "Exactly. Had we tested with more diverse data, we would have caught it earlier.", vi: "Đúng vậy. Nếu ta kiểm thử với dữ liệu đa dạng hơn thì đã phát hiện sớm." },
        { who: "A", t: "Agreed. The team has come up with a new testing plan, and we will iron out the remaining problems by June.", vi: "Đồng ý. Nhóm đã nghĩ ra kế hoạch kiểm thử mới, và chúng ta sẽ giải quyết các vấn đề còn lại trước tháng Sáu." },
        { who: "B", t: "Not only is it cutting-edge, but it also needs to be fair. Can you corroborate that with data?", vi: "Nó không chỉ phải tiên tiến mà còn phải công bằng. Bạn có chứng minh được bằng số liệu không?" },
        { who: "A", t: "Yes. Turning to the next slide, you can see the improved results.", vi: "Được. Chuyển sang trang tiếp, các bạn thấy kết quả được cải thiện." },
        { who: "B", t: "Impressive. Should the results hold, will you scale up immediately?", vi: "Ấn tượng. Nếu kết quả giữ vững, bạn sẽ mở rộng ngay chứ?" },
        { who: "A", t: "Not immediately. To sum up, we will pilot first and scale up in the autumn.", vi: "Chưa ngay. Tóm lại, chúng tôi sẽ chạy thử trước rồi mở rộng vào mùa thu." },
      ],
      quiz: [
        mc(["Người B nêu vấn đề gì?", "What issue does Speaker B raise?"], ["Algorithmic bias", "High cost", "A late deadline"], 0),
        mc(["Khi nào các vấn đề còn lại sẽ được giải quyết?", "When will the remaining problems be solved?"], ["By June", "By Friday", "In the autumn"], 0),
        mc(["Kế hoạch mở rộng quy mô như thế nào?", "What is the plan for scaling up?"], ["Pilot first, then scale up in autumn", "Scale up at once", "Cancel the project"], 0),
        listen("Had we tested with more diverse data, we would have caught it earlier.", ["Had we tested with more diverse data, we would have caught it earlier.", "If we have tested more diverse data, we caught it early.", "Had we test with diverse data, we would catch it earlier."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thuyết trình ngắn về công nghệ", "Talk to the AI teacher: a short talk on technology"),
    body: {
      goal: L("Thuyết trình ngắn về một công nghệ mới: mở bài, nêu lợi ích và rủi ro bằng hedging, rồi tóm lại.", "Give a short talk on a new technology: open, state benefits and risks with hedging, then sum up."),
      mustUse: ["I'd like to begin by", "it would seem that", "not only", "corroborate", "to sum up"],
      opener: { t: "Please present your view on whether AI will improve education. You have two minutes.", vi: "Xin hãy trình bày quan điểm của bạn về việc AI có cải thiện giáo dục không. Bạn có hai phút." },
      persona: "new-friend",
      sit: "meeting",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: bài luận lập luận kiểu IELTS 7+", "Task: an IELTS 7+ style argument essay"),
    body: {
      kind: "write",
      prompt: L("Viết bài luận 8 đến 10 câu: AI mang lại nhiều lợi ích hơn rủi ro cho xã hội? Nêu mở bài, hai luận điểm có dẫn chứng, một ý nhượng bộ và kết luận. Dùng ít nhất hai cấu trúc C1 (đảo ngữ, điều kiện đảo, hedging, từ nối diễn ngôn).", "Write an 8 to 10 sentence essay: does AI bring more benefits than risks to society? Include an introduction, two supported arguments, one concession and a conclusion. Use at least two C1 structures (inversion, inverted conditional, hedging, discourse markers)."),
      model: { t: "It is often claimed that AI will transform society. I would argue that, on balance, its benefits outweigh its risks. Not only does it speed up medical research, but it also helps farmers scale up production. Studies support this view: hospitals using AI have detected diseases earlier. Admittedly, algorithmic bias is a serious concern. That said, it can be reduced if companies test their systems on diverse data. Had regulators acted sooner, many problems would have been avoided. It would seem, therefore, that careful regulation is the key. To sum up, AI is a powerful tool whose value depends on how responsibly it is rolled out.", vi: "Người ta thường nói AI sẽ biến đổi xã hội. Tôi cho rằng xét tổng thể, lợi ích của nó lớn hơn rủi ro. AI không chỉ đẩy nhanh nghiên cứu y học mà còn giúp nông dân mở rộng sản xuất. Các nghiên cứu ủng hộ quan điểm này: bệnh viện dùng AI đã phát hiện bệnh sớm hơn. Thừa nhận là thiên kiến thuật toán là mối lo nghiêm trọng. Dù vậy, có thể giảm nó nếu các công ty kiểm thử hệ thống với dữ liệu đa dạng. Nếu các cơ quan quản lý hành động sớm hơn thì nhiều vấn đề đã được tránh. Vì vậy có vẻ như quản lý cẩn thận là chìa khoá. Tóm lại, AI là công cụ mạnh mà giá trị phụ thuộc vào việc nó được triển khai có trách nhiệm đến đâu." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Triển khai, tung ra\" tiếng Anh là gì?", "Which phrasal verb means \"triển khai\"?"], ["Roll out", "Flag up", "Iron out"], 0),
    mc(["\"Tiên tiến nhất\" tiếng Anh là gì?", "Which word means \"tiên tiến nhất\"?"], ["Cutting-edge", "Disruptive", "Sedentary"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Not only is it cheap, but it is also reliable.", "Not only it is cheap, but it is also reliable.", "Not only is it cheap, but is also reliable it."], 0, ["Đảo trợ động từ sau Not only.", "Invert the auxiliary after Not only."]),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Please iron them out.", "Please iron out them.", "Please out iron them."], 0, ["Đại từ phải tách cụm động từ.", "A pronoun must split the phrasal verb."]),
    fill("Can you ___ that claim with evidence? (corroborate, infinitive)", "corroborate"),
    fill("We will ___ out the remaining problems this week.", "iron"),
    fill("___ we known the risks, we would have waited. (have)", "Had"),
    fill("To ___ up, the plan is both practical and affordable.", "sum"),
    order(["It", "would", "seem", "that", "the", "risks", "are", "small."]),
    order(["Not", "only", "is", "it", "fast,", "but", "it", "is", "secure."]),
    listen("We plan to scale up in the autumn.", ["We plan to scale up in the autumn.", "We planned scaling up in autumn.", "We plan to scale it up the autumn."], 0),
    listen("I'd like to flag up a concern about privacy.", ["I'd like to flag up a concern about privacy.", "I like to flagged up concerns of privacy.", "I'd like flag a concern up privacy."], 0),
  ],
}, "c1");
