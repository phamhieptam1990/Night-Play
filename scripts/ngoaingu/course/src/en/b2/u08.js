/* Chương 8: Đạo đức công nghệ (điều kiện hỗn hợp) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(8, {
  title: L("Đạo đức công nghệ", "Ethics of technology"),
  cando: {
    vi: ["Nối một điều kiện trong quá khứ với kết quả ở hiện tại và ngược lại", "Dùng điều kiện hỗn hợp (If + had V3, would + V)", "Thảo luận về quyền riêng tư, AI và trách nhiệm trên mạng"],
    en: ["I can link a past condition to a present result and the reverse", "I can use mixed conditionals (If + had V3, would + verb)", "I can discuss privacy, AI and online responsibility"],
  },
  vocab: {
    title: L("Từ vựng: đạo đức công nghệ", "Vocabulary: ethics of technology"),
    words: [
      { t: "privacy", vi: "quyền riêng tư", ipa: "ˈpraɪvəsi", ex: "Privacy matters when we share photos online.", exVi: "Quyền riêng tư rất quan trọng khi chúng ta chia sẻ ảnh trên mạng." },
      { t: "algorithm", vi: "thuật toán", ipa: "ˈælɡəˌrɪðəm", ex: "The algorithm chooses which videos you see.", exVi: "Thuật toán chọn những video bạn nhìn thấy." },
      { t: "surveillance", vi: "sự giám sát", ipa: "sərˈveɪləns", ex: "Cameras give the city constant surveillance.", exVi: "Camera giúp thành phố giám sát liên tục." },
      { t: "consent", vi: "sự đồng ý", ipa: "kənˈsɛnt", ex: "You need consent before posting someone's picture.", exVi: "Bạn cần có sự đồng ý trước khi đăng ảnh của người khác." },
      { t: "data", vi: "dữ liệu", ipa: "ˈdeɪtə", ex: "Apps collect data about what we like.", exVi: "Các ứng dụng thu thập dữ liệu về điều chúng ta thích." },
      { t: "cyberbullying", vi: "bắt nạt trên mạng", ipa: "ˈsaɪbərˌbʊliɪŋ", ex: "Cyberbullying can hurt teenagers deeply.", exVi: "Bắt nạt trên mạng có thể làm tổn thương thanh thiếu niên sâu sắc." },
      { t: "accountable", vi: "chịu trách nhiệm", ipa: "əˈkaʊntəbəl", ex: "Companies should be accountable for their products.", exVi: "Các công ty nên chịu trách nhiệm về sản phẩm của mình." },
      { t: "misinformation", vi: "thông tin sai lệch", ipa: "ˌmɪsˌɪnfərˈmeɪʃən", ex: "Misinformation spreads faster than the truth.", exVi: "Thông tin sai lệch lan nhanh hơn sự thật." },
      { t: "addictive", vi: "gây nghiện", ipa: "əˈdɪktɪv", ex: "Some games are designed to be addictive.", exVi: "Một số trò chơi được thiết kế để gây nghiện." },
      { t: "regulate", vi: "quản lý, điều chỉnh", ipa: "ˈrɛɡjəˌleɪt", ex: "Governments want to regulate artificial intelligence.", exVi: "Các chính phủ muốn quản lý trí tuệ nhân tạo." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: điều kiện hỗn hợp", "Grammar: mixed conditionals"),
    body: {
      point: L("Nối điều kiện ở một thời điểm với kết quả ở thời điểm khác", "Linking a condition in one time with a result in another"),
      rule: L(
        "Quá khứ → hiện tại: If + had + V3, would + V. Một việc đã không xảy ra trong quá khứ, nên kết quả hiện tại khác đi (If I had saved my data, I would have my project now). " +
        "Hiện tại → quá khứ: If + quá khứ đơn, would have + V3. Tình huống hiện tại vốn không đúng, nên việc trong quá khứ cũng khác (If I were more careful, I wouldn't have clicked that link). " +
        "Thường có từ chỉ thời gian: now, today, still, at the time.",
        "Past → present: If + had + past participle, would + verb. Something did not happen in the past, so the present result is different (If I had saved my data, I would have my project now). " +
        "Present → past: If + past simple, would have + past participle. A present situation is not true, so a past event would have been different (If I were more careful, I wouldn't have clicked that link). " +
        "Time words such as now, today, still, at the time often help."
      ),
      examples: [
        { t: "If I had read the terms, I wouldn't be in trouble now.", vi: "Nếu mình đã đọc điều khoản thì bây giờ mình không gặp rắc rối." },
        { t: "If she had given consent, her photo would still be online.", vi: "Nếu cô ấy đã đồng ý thì ảnh của cô ấy vẫn còn trên mạng." },
        { t: "If I were braver, I would have reported the cyberbullying.", vi: "Nếu mình dũng cảm hơn thì mình đã báo cáo vụ bắt nạt trên mạng." },
        { t: "If he weren't so careless, he wouldn't have lost his data.", vi: "Nếu cậu ấy không bất cẩn như thế thì cậu ấy đã không mất dữ liệu." },
        { t: "If they had regulated the app earlier, kids wouldn't be so addicted today.", vi: "Nếu họ đã quản lý ứng dụng sớm hơn thì giờ trẻ em đã không nghiện đến vậy." },
        { t: "If I knew more about algorithms, I would have chosen a different app.", vi: "Nếu mình hiểu nhiều hơn về thuật toán thì mình đã chọn ứng dụng khác." },
      ],
      quiz: [
        fill("If I had saved the file, I ___ have it now. (would)", "would", ["Quá khứ → hiện tại: would + V.", "Past → present: would + verb."]),
        fill("If she weren't so busy, she would have ___ us. (call)", "called", ["Hiện tại → quá khứ: would have + V3.", "Present → past: would have + past participle."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I had studied law, I would be a lawyer now.", "If I studied law, I would be a lawyer yesterday.", "If I had studied law, I would have be a lawyer now."], 0, ["Nguyên nhân quá khứ, kết quả hiện tại.", "A past cause with a present result."]),
        order(["If", "I", "had", "slept,", "I", "would", "feel", "better."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một sự cố về quyền riêng tư", "Listening: a privacy problem"),
    body: {
      dialog: [
        { who: "A", t: "Hoa, did you see the photo of you that Tom posted?", vi: "Hoa, bạn có thấy tấm ảnh của bạn mà Tom đăng không?" },
        { who: "B", t: "Yes! He didn't ask for my consent. I'm so upset.", vi: "Có! Cậu ấy không xin sự đồng ý của mình. Mình rất buồn." },
        { who: "A", t: "If he had asked you, you would have said no.", vi: "Nếu cậu ấy hỏi bạn thì bạn đã từ chối." },
        { who: "B", t: "Exactly. Now everyone has seen it, and the algorithm keeps showing it.", vi: "Đúng vậy. Giờ ai cũng đã thấy, và thuật toán cứ liên tục hiển thị nó." },
        { who: "A", t: "Have you reported it?", vi: "Bạn đã báo cáo chưa?" },
        { who: "B", t: "Yes. If the app were more careful, it wouldn't have shared it so widely.", vi: "Rồi. Nếu ứng dụng cẩn thận hơn thì nó đã không chia sẻ rộng như vậy." },
        { who: "A", t: "Companies should be accountable for that kind of data.", vi: "Các công ty nên chịu trách nhiệm về loại dữ liệu đó." },
        { who: "B", t: "I agree. Next time, I will check my privacy settings first.", vi: "Mình đồng ý. Lần sau mình sẽ kiểm tra cài đặt riêng tư trước." },
      ],
      quiz: [
        mc(["Tom đã làm gì sai?", "What did Tom do wrong?"], ["Posted a photo without consent", "Lost his phone", "Deleted an app"], 0),
        mc(["Hoa đã làm gì sau đó?", "What did Hoa do afterwards?"], ["Reported the photo", "Ignored it", "Posted another photo"], 0),
        mc(["Lần sau Hoa sẽ làm gì?", "What will Hoa do next time?"], ["Check her privacy settings", "Stop using phones", "Change school"], 0),
        listen("If he had asked you, you would have said no.", ["If he asked you, you would say no.", "If he had asked you, you would have said no.", "If he had asked you, you would say no yesterday."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: công nghệ và trách nhiệm", "Talk to the AI teacher: technology and responsibility"),
    body: {
      goal: L("Thảo luận một vấn đề đạo đức công nghệ và nói kết quả hiện tại của những lựa chọn trong quá khứ.", "Discuss a technology ethics issue and say how past choices affect the present."),
      mustUse: ["If I had", "I would", "If I were", "I would have", "privacy"],
      opener: { t: "Hi! Do you worry about your privacy online? If you had known more years ago, what would you do differently now?", vi: "Chào bạn! Bạn có lo về quyền riêng tư trên mạng không? Nếu bạn biết nhiều hơn từ mấy năm trước, giờ bạn sẽ làm khác đi điều gì?" },
      persona: "buddy",
      sit: "support",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về lựa chọn trên mạng", "Task: write about an online choice"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một lựa chọn trên mạng của bạn hoặc của người khác. Dùng ít nhất hai câu điều kiện hỗn hợp.", "Write 4 to 5 sentences about an online choice of yours or someone else's. Use at least two mixed conditionals."),
      model: { t: "If I had set a stronger password, my account wouldn't be locked now. If I were more careful online, I wouldn't have clicked that strange link. My cousin shared a false story, and misinformation spread quickly. If she had checked the data, she wouldn't be embarrassed today. I think every user should be accountable for what they post.", vi: "Nếu mình đã đặt mật khẩu mạnh hơn thì giờ tài khoản đã không bị khóa. Nếu mình cẩn thận hơn trên mạng thì mình đã không bấm vào đường link lạ đó. Em họ mình chia sẻ một câu chuyện sai và thông tin sai lệch lan rất nhanh. Nếu bạn ấy đã kiểm tra dữ liệu thì hôm nay đã không xấu hổ. Mình nghĩ mọi người dùng nên chịu trách nhiệm về điều mình đăng." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Quyền riêng tư\" tiếng Anh là gì?", "Which word means \"quyền riêng tư\"?"], ["Surveillance", "Privacy", "Consent"], 1),
    mc(["\"Thông tin sai lệch\" tiếng Anh là gì?", "What is \"thông tin sai lệch\" in English?"], ["Algorithm", "Misinformation", "Evidence"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I had eaten breakfast, I wouldn't be hungry now.", "If I ate breakfast, I wouldn't be hungry yesterday.", "If I had eaten breakfast, I wouldn't have hungry now."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I was taller, I would play basketball yesterday.", "If I were taller, I would have joined the team.", "If I were taller, I will have joined the team."], 1, ["Hiện tại không có thật → quá khứ: would have + V3.", "Unreal present → past: would have + past participle."]),
    fill("If she had slept well, she ___ be tired now. (not)", "wouldn't"),
    fill("If he were richer, he ___ have bought the house. (would)", "would"),
    fill("If we had asked for consent, we would not be in ___ now. (trouble)", "trouble"),
    fill("If I ___ read the rules, I wouldn't be confused today. (have)", "had"),
    order(["If", "I", "had", "known,", "I", "would", "be", "ready", "now."]),
    order(["If", "she", "were", "careful,", "she", "would", "have", "saved", "it."]),
    listen("If I had saved the file, I would have it now.", ["If I saved the file, I would have it now.", "If I had saved the file, I would have it now.", "If I had saved the file, I would have had it yesterday."], 1),
    listen("Companies should be accountable for our data.", ["Companies should be accountable for our data.", "Companies should be addictive for our data.", "Companies could be accountable for our date."], 0),
  ],
}, "b2");
