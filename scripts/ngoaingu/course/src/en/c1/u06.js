/* Chương 6: Truyền thông và báo chí (mệnh đề phân từ và rút gọn) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(6, {
  title: L("Truyền thông và báo chí", "Media and journalism"),
  cando: {
    vi: ["Dùng mệnh đề phân từ (Having finished…, Not knowing…) để nối ý gọn gàng", "Rút gọn mệnh đề quan hệ (the man standing there, a report written by…)", "Nói về tin giả, nguồn tin và đạo đức báo chí"],
    en: ["I can use participle clauses (Having finished…, Not knowing…) to link ideas concisely", "I can reduce relative clauses (the man standing there, a report written by…)", "I can discuss fake news, sources and journalistic ethics"],
  },
  vocab: {
    title: L("Từ vựng: báo chí và truyền thông", "Vocabulary: journalism and the media"),
    words: [
      { t: "sensationalism", vi: "lối giật gân", ipa: "sɛnˈseɪʃənəˌlɪzəm", ex: "Critics blame sensationalism for the public's mistrust of the press.", exVi: "Giới phê bình đổ lỗi cho lối giật gân khiến công chúng mất lòng tin vào báo chí." },
      { t: "scoop", vi: "tin độc quyền, tin nóng đăng trước", ipa: "skup", ex: "The reporter got a major scoop on the scandal.", exVi: "Phóng viên có được tin độc quyền lớn về vụ bê bối." },
      { t: "paywall", vi: "rào chắn thu phí để đọc báo", ipa: "ˈpeɪˌwɔl", ex: "Most of the newspaper is now behind a paywall.", exVi: "Phần lớn tờ báo giờ nằm sau rào chắn thu phí." },
      { t: "editorial", vi: "bài xã luận", ipa: "ˌɛdəˈtɔriəl", ex: "The editorial argued for stricter media laws.", exVi: "Bài xã luận ủng hộ luật truyền thông nghiêm ngặt hơn." },
      { t: "disinformation", vi: "thông tin sai lệch có chủ đích", ipa: "dɪsˌɪnfərˈmeɪʃən", ex: "Disinformation spreads faster than corrections.", exVi: "Thông tin sai lệch có chủ đích lan nhanh hơn lời đính chính." },
      { t: "go viral", vi: "lan truyền chóng mặt", ipa: "goʊ ˈvaɪrəl", ex: "Her video managed to go viral within hours.", exVi: "Video của cô ấy lan truyền chóng mặt chỉ trong vài giờ." },
      { t: "clickbait", vi: "tiêu đề giật tít câu lượt bấm", ipa: "ˈklɪkˌbeɪt", ex: "Avoid clickbait if you want readers to trust you.", exVi: "Hãy tránh giật tít câu click nếu bạn muốn người đọc tin mình." },
      { t: "off the record", vi: "không được đăng, nói riêng", ipa: "ɔf ðə ˈrɛkərd", ex: "The minister spoke off the record about the plan.", exVi: "Bộ trưởng nói riêng, không được đăng, về kế hoạch đó." },
      { t: "whistleblower", vi: "người tố giác", ipa: "ˈwɪsəlˌbloʊər", ex: "The whistleblower gave the journalist secret documents.", exVi: "Người tố giác đã đưa cho nhà báo những tài liệu mật." },
      { t: "tabloid", vi: "báo lá cải", ipa: "ˈtæbˌlɔɪd", ex: "The tabloid printed a rumour without checking the facts.", exVi: "Tờ báo lá cải đăng một tin đồn mà không kiểm chứng sự việc." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: mệnh đề phân từ và mệnh đề rút gọn", "Grammar: participle clauses and reduced clauses"),
    body: {
      point: L("Rút gọn mệnh đề bằng V-ing, V3 hoặc Having + V3 khi hai mệnh đề có cùng chủ ngữ", "Shortening clauses with -ing, past participle or Having + past participle when both clauses share a subject"),
      rule: L(
        "Khi hai hành động có cùng chủ ngữ, có thể bỏ chủ ngữ và liên từ ở mệnh đề phụ. V-ing: chủ động, đồng thời hoặc nguyên nhân (Walking home, I heard the news). Having + V3: hành động đã xong trước (Having read the report, she called the editor). " +
        "Phủ định đặt Not trước: Not knowing the source, he did not publish. V3 (hoặc Being + V3): nghĩa bị động (Born in Hue, she moved to London. Written in a hurry, the article had many errors). " +
        "Mệnh đề quan hệ cũng rút gọn được: the man who is standing there thành the man standing there; a report which was written by experts thành a report written by experts. " +
        "Quan trọng: chủ ngữ của mệnh đề phân từ phải cũng là chủ ngữ của mệnh đề chính, nếu không câu sai (lỗi dangling). Mệnh đề tuyệt đối có chủ ngữ riêng: The story having broken, reporters rushed to the scene.",
        "When two actions share a subject, you can drop the subject and conjunction in the subordinate clause. -ing: active, simultaneous or causal (Walking home, I heard the news). Having + past participle: an earlier completed action (Having read the report, she called the editor). " +
        "Negatives put Not first: Not knowing the source, he did not publish. Past participle (or Being + past participle): passive meaning (Born in Hue, she moved to London. Written in a hurry, the article had many errors). " +
        "Relative clauses can be reduced too: the man who is standing there becomes the man standing there; a report which was written by experts becomes a report written by experts. " +
        "Key point: the subject of the participle clause must also be the subject of the main clause, or the sentence is wrong (a dangling participle). An absolute clause has its own subject: The story having broken, reporters rushed to the scene."
      ),
      examples: [
        { t: "Having checked three sources, the journalist published the story.", vi: "Sau khi kiểm tra ba nguồn, nhà báo đã đăng bài." },
        { t: "Not wanting to reveal his name, the whistleblower spoke by phone.", vi: "Vì không muốn tiết lộ tên, người tố giác nói chuyện qua điện thoại." },
        { t: "Written in a hurry, the article contained several errors.", vi: "Vì viết vội, bài báo có vài lỗi." },
        { t: "The man standing by the door is the new editor.", vi: "Người đàn ông đứng cạnh cửa là biên tập viên mới." },
        { t: "Faced with falling sales, the paper introduced a paywall.", vi: "Đứng trước doanh số giảm, tờ báo áp dụng rào chắn thu phí." },
        { t: "The deadline being close, we worked all night.", vi: "Vì hạn chót đã gần, chúng tôi làm việc suốt đêm." },
      ],
      quiz: [
        fill("___ finished the interview, she wrote the article. (have)", "Having", ["Hành động xong trước dùng Having + V3.", "An earlier completed action uses Having + past participle."]),
        fill("___ knowing the facts, he refused to comment. (not)", "Not", ["Phủ định đặt Not trước phân từ.", "Put Not before the participle."]),
        mc(["Chọn câu đúng (chủ ngữ hợp lý).", "Choose the correct sentence (logical subject)."], ["Born in Hue, her accent is soft.", "Born in Hue, she has a soft accent.", "Being born in Hue, a soft accent she has."], 1, ["Người sinh ra ở Huế là she, không phải accent.", "The person born in Hue is she, not her accent."]),
        order(["Having", "read", "the", "report,", "she", "called", "the", "editor."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: phòng tin tức buổi sáng", "Listening: a morning in the newsroom"),
    body: {
      dialog: [
        { who: "A", t: "Have you seen the tabloid this morning? They ran a story about the mayor.", vi: "Bạn đã xem tờ báo lá cải sáng nay chưa? Họ đăng một bài về ông thị trưởng." },
        { who: "B", t: "I have. Not bothering to check the facts, they just printed a rumour.", vi: "Rồi. Vì chẳng buồn kiểm chứng sự việc, họ chỉ đăng một tin đồn." },
        { who: "A", t: "Typical sensationalism. Our editor wants a proper scoop instead.", vi: "Đúng kiểu giật gân. Biên tập viên của ta muốn một tin độc quyền đàng hoàng hơn." },
        { who: "B", t: "Having spoken to a whistleblower last night, I might have one.", vi: "Tối qua mình đã nói chuyện với một người tố giác nên có thể mình có một tin như vậy." },
        { who: "A", t: "Really? Did he speak on the record?", vi: "Thật sao? Anh ấy nói công khai à?" },
        { who: "B", t: "No, it was off the record. Worried about his job, he asked me not to use his name.", vi: "Không, là nói riêng, không đăng. Lo cho công việc nên anh ấy nhờ mình đừng dùng tên." },
        { who: "A", t: "Then we need documents. Without evidence, the story won't survive the lawyers.", vi: "Vậy ta cần tài liệu. Không có bằng chứng thì bài sẽ không qua nổi bộ phận pháp lý." },
        { who: "B", t: "He promised to send some tonight. If they arrive, the story could go online tomorrow behind the paywall.", vi: "Anh ấy hứa gửi vài tài liệu tối nay. Nếu có, bài có thể lên mạng ngày mai, sau rào chắn thu phí." },
        { who: "A", t: "Just make sure the headline isn't clickbait. Our readers deserve better.", vi: "Chỉ cần chắc là tít không giật câu click. Độc giả của ta xứng đáng được tốt hơn." },
      ],
      quiz: [
        mc(["Tờ báo lá cải đã làm gì sai?", "What did the tabloid do wrong?"], ["Printed a rumour without checking", "Missed the deadline", "Published a private letter"], 0),
        mc(["Vì sao người tố giác nói riêng?", "Why did the whistleblower speak off the record?"], ["He worried about his job", "He was on holiday", "He disliked the editor"], 0),
        mc(["Bài có thể lên mạng khi nào?", "When could the story go online?"], ["If the documents arrive", "Next month", "After the election"], 0),
        listen("Having spoken to a whistleblower last night, I might have a scoop.", ["Having spoken to a whistleblower last night, I might have a scoop.", "I spoke to a whistleblower last night, so I will have a scoop.", "Speaking to a whistleblower tonight, I might have a scoop."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: buổi họp ban biên tập", "Talk to the AI teacher: an editorial meeting"),
    body: {
      goal: L("Đề xuất một đề tài bài báo trong buổi họp, dùng mệnh đề phân từ để giải thích nguồn tin và lý do.", "Pitch a news story in an editorial meeting, using participle clauses to explain your sources and reasons."),
      mustUse: ["having", "not knowing", "written by", "go viral", "off the record"],
      opener: { t: "Good morning, everyone. We have ten minutes. Who has a story to pitch, and how reliable is your source?", vi: "Chào buổi sáng mọi người. Chúng ta có mười phút. Ai có đề tài muốn đề xuất, và nguồn tin đáng tin đến đâu?" },
      persona: "new-friend",
      sit: "meeting",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về tin giả", "Task: speak about fake news"),
    body: {
      kind: "speak",
      prompt: L("Nói 6 đến 8 câu về cách bạn kiểm tra một tin trên mạng trước khi chia sẻ. Dùng ít nhất ba mệnh đề phân từ (Having…, Not…, V3…) và một mệnh đề quan hệ rút gọn.", "Speak for 6 to 8 sentences about how you check a story online before sharing it. Use at least three participle clauses (Having…, Not…, past participle…) and one reduced relative clause."),
      model: { t: "Having seen so much disinformation, I now check every story before sharing it. Not trusting a single source, I look for two or three. Shocked by a headline, I stop and ask who wrote it. Articles written by anonymous authors make me suspicious. Having compared the sources, I decide whether the story is true. Faced with clickbait, I simply close the page.", vi: "Vì đã thấy quá nhiều thông tin sai lệch, giờ mình kiểm tra mọi tin trước khi chia sẻ. Không tin một nguồn duy nhất, mình tìm hai hoặc ba nguồn. Khi sốc vì một tiêu đề, mình dừng lại và hỏi ai là người viết. Những bài do tác giả ẩn danh viết khiến mình nghi ngờ. Sau khi so sánh các nguồn, mình quyết định tin đó có thật không. Gặp tít giật câu click, mình chỉ việc đóng trang." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Người tố giác\" tiếng Anh là gì?", "Which word means \"người tố giác\"?"], ["Whistleblower", "Tabloid", "Editorial"], 0),
    mc(["\"Báo lá cải\" tiếng Anh là gì?", "Which word means \"báo lá cải\"?"], ["Paywall", "Scoop", "Tabloid"], 2),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Walking to work, the rain started.", "Walking to work, I got caught in the rain.", "Walked to work, I got the rain."], 1, ["Chủ ngữ của Walking phải là I.", "The subject of Walking must be I."]),
    mc(["Rút gọn: \"the report which was published last week\".", "Reduce: \"the report which was published last week\"."], ["the report publishing last week", "the report published last week", "the report was published last week"], 1),
    fill("___ finished the draft, he sent it to the editor. (have)", "Having"),
    fill("___ wanting to be named, she asked to stay anonymous. (not)", "Not"),
    fill("Her video managed to go ___ in a few hours.", "viral"),
    fill("Written in a hurry, the article ___ several errors. (contain)", "contained"),
    order(["Not", "knowing", "the", "source,", "he", "did", "not", "publish."]),
    order(["The", "man", "standing", "by", "the", "door", "is", "the", "editor."]),
    listen("The minister spoke off the record about the plan.", ["The minister spoke on the record about the plan.", "The minister spoke off the record about the plan.", "The minister spoke of the record about the plan."], 1),
    listen("Disinformation spreads faster than corrections.", ["Disinformation spreads faster than corrections.", "Information spreads faster than corrections.", "Disinformation spread faster than connections."], 0),
  ],
}, "c1");
