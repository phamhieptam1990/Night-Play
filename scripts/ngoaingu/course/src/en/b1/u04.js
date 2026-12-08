/* Chương 4: Truyền thông và tin tức (câu tường thuật mở đầu) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(4, {
  title: L("Truyền thông và tin tức", "Media and news"),
  cando: {
    vi: ["Kể lại điều người khác đã nói", "Dùng said/told + that với lùi thì cơ bản", "Nói về báo chí, tin tức và truyền hình"],
    en: ["I can report what other people said", "I can use said/told + that with basic tense changes", "I can talk about newspapers, news and TV"],
  },
  vocab: {
    title: L("Từ vựng: truyền thông và tin tức", "Vocabulary: media and news"),
    words: [
      { t: "newspaper", vi: "tờ báo", ipa: "ˈnuzˌpeɪpər", ex: "My grandfather reads the newspaper every morning.", exVi: "Ông mình đọc báo mỗi sáng." },
      { t: "headline", vi: "tiêu đề tin", ipa: "ˈhɛdˌlaɪn", ex: "The headline was about a big storm.", exVi: "Tiêu đề tin nói về một cơn bão lớn." },
      { t: "journalist", vi: "nhà báo", ipa: "ˈdʒɜrnələst", ex: "The journalist asked the mayor three questions.", exVi: "Nhà báo đã hỏi thị trưởng ba câu." },
      { t: "article", vi: "bài báo", ipa: "ˈɑrtɪkəl", ex: "I read an article about space travel.", exVi: "Mình đã đọc một bài báo về du hành vũ trụ." },
      { t: "broadcast", vi: "phát sóng", ipa: "ˈbrɔdˌkæst", ex: "The match will be broadcast live.", exVi: "Trận đấu sẽ được phát sóng trực tiếp." },
      { t: "channel", vi: "kênh truyền hình", ipa: "ˈtʃænəl", ex: "Which channel shows cartoons?", exVi: "Kênh nào chiếu phim hoạt hình?" },
      { t: "viewer", vi: "người xem", ipa: "ˈvjuər", ex: "Millions of viewers watched the show.", exVi: "Hàng triệu người xem đã xem chương trình." },
      { t: "advertisement", vi: "quảng cáo", ipa: "ˌædvərˈtaɪzmənt", ex: "That advertisement is very funny.", exVi: "Quảng cáo đó rất vui." },
      { t: "celebrity", vi: "người nổi tiếng", ipa: "səˈlɛbrəti", ex: "The celebrity signed autographs for fans.", exVi: "Người nổi tiếng đã ký tặng người hâm mộ." },
      { t: "rumor", vi: "tin đồn", ipa: "ˈrumər", ex: "Don't believe every rumor online.", exVi: "Đừng tin mọi tin đồn trên mạng." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: câu tường thuật", "Grammar: reported speech"),
    body: {
      point: L("Kể lại lời người khác đã nói", "Reporting what other people said"),
      rule: L(
        "Dùng said (that) hoặc told + người nghe + (that). Khi kể lại, thì lùi một bậc: hiện tại đơn → quá khứ đơn (\"I am tired\" → She said she was tired); hiện tại hoàn thành → quá khứ hoàn thành; will → would; can → could. " +
        "Đại từ và từ chỉ thời gian đổi theo ngữ cảnh: I → he/she, my → his/her, today → that day, tomorrow → the next day. " +
        "Sau told phải có người nghe (He told me that...), còn said thì không (He said that...). Câu hỏi Yes/No dùng if (She asked if I was ready).",
        "Use said (that) or told + listener + (that). Backshift the tense by one step: present simple → past simple (\"I am tired\" → She said she was tired); present perfect → past perfect; will → would; can → could. " +
        "Pronouns and time words change with the situation: I → he/she, my → his/her, today → that day, tomorrow → the next day. " +
        "After told you need a listener (He told me that...), but said has none (He said that...). Yes/No questions use if (She asked if I was ready)."
      ),
      examples: [
        { t: "She said that she was tired.", vi: "Cô ấy nói rằng cô ấy mệt." },
        { t: "He told me that he liked the article.", vi: "Anh ấy nói với mình rằng anh ấy thích bài báo." },
        { t: "The journalist said the match would start at six.", vi: "Nhà báo nói trận đấu sẽ bắt đầu lúc sáu giờ." },
        { t: "They said they couldn't watch the show.", vi: "Họ nói họ không xem được chương trình." },
        { t: "My teacher said that the news was true.", vi: "Cô giáo mình nói tin đó là thật." },
        { t: "She asked if I had seen the advertisement.", vi: "Cô ấy hỏi mình đã xem quảng cáo chưa." },
      ],
      quiz: [
        fill("\"I am hungry,\" he said. → He said he ___ hungry. (is/was)", "was", ["Khi tường thuật, hiện tại đơn lùi thành quá khứ đơn.", "In reported speech the present simple becomes the past simple."]),
        fill("\"I will call you,\" Lan said. → Lan said she ___ call me. (will/would)", "would"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He said me that he was busy.", "He told me that he was busy.", "He told that he was busy."], 1, ["Told cần có người nghe ngay sau nó.", "Told needs a listener right after it."]),
        order(["She", "said", "that", "the", "news", "was", "true."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kể lại tin tức", "Listening: telling the news"),
    body: {
      dialog: [
        { who: "A", t: "Did you watch the news last night, Hoa?", vi: "Tối qua bạn có xem tin tức không, Hoa?" },
        { who: "B", t: "Yes. The journalist said that a big storm would arrive on Friday.", vi: "Có. Nhà báo nói một cơn bão lớn sẽ đến vào thứ Sáu." },
        { who: "A", t: "Really? My uncle told me that it was only a rumor.", vi: "Thật sao? Chú mình bảo đó chỉ là tin đồn." },
        { who: "B", t: "No, it was in the newspaper too. The headline was very clear.", vi: "Không, báo cũng đăng mà. Tiêu đề rất rõ." },
        { who: "A", t: "Which channel did you watch?", vi: "Bạn xem kênh nào?" },
        { who: "B", t: "Channel Five. They said the school might close.", vi: "Kênh Năm. Họ nói trường có thể đóng cửa." },
        { who: "A", t: "I hope not. I have a test on Monday.", vi: "Mong là không. Mình có bài kiểm tra thứ Hai." },
        { who: "B", t: "Don't worry. I'll tell you if I hear more.", vi: "Đừng lo. Có thêm tin mình sẽ báo bạn." },
      ],
      quiz: [
        mc(["Nhà báo nói gì?", "What did the journalist say?"], ["A storm would arrive on Friday", "The school was closed", "It was a rumor"], 0),
        mc(["Chú của bạn A nói tin đó là gì?", "What did A's uncle say about the news?"], ["It was true", "It was only a rumor", "It was old"], 1),
        mc(["Hoa xem kênh nào?", "Which channel did Hoa watch?"], ["Channel One", "Channel Three", "Channel Five"], 2),
        listen("He told me that it was only a rumor.", ["He told me that it was only a rumor.", "He said that it is only a rumor.", "He told me that it was a headline."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể lại một tin", "Talk to the AI teacher: retell a piece of news"),
    body: {
      goal: L("Kể lại một tin tức hoặc một lời ai đó đã nói với bạn bằng câu tường thuật.", "Retell a piece of news or something someone told you, using reported speech."),
      mustUse: ["said that", "told me", "asked if", "would", "I read an article"],
      opener: { t: "Hi! Did you hear any news today? What did people say about it?", vi: "Chào bạn! Hôm nay bạn có nghe tin gì không? Mọi người đã nói gì về tin đó?" },
      persona: "buddy",
      sit: "studygroup",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: kể lại lời của bạn bè", "Task: report what friends said"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu kể lại điều bạn bè hoặc người thân đã nói với bạn hôm nay (dùng said that / told me).", "Say 4 to 5 sentences reporting what friends or family said to you today (use said that / told me)."),
      model: { t: "My friend told me that he was busy. My mother said that dinner would be late. My teacher said that the test was easy. A journalist said that the match would be on Channel Five.", vi: "Bạn mình nói với mình là bạn ấy bận. Mẹ mình nói bữa tối sẽ muộn. Cô giáo mình nói bài kiểm tra dễ. Một nhà báo nói trận đấu sẽ phát trên kênh Năm." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Tiêu đề tin\" tiếng Anh là gì?", "Which word means \"tiêu đề tin\"?"], ["Headline", "Channel", "Article"], 0),
    mc(["\"Người xem\" tiếng Anh là gì?", "What is \"người xem\" in English?"], ["Journalist", "Celebrity", "Viewer"], 2),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She said me she was late.", "She told me she was late.", "She told she was late."], 1),
    mc(["Chuyển sang câu tường thuật: \"We can swim,\" they said.", "Report this: \"We can swim,\" they said."], ["they can swim.", "they could swim.", "we could swim."], 1),
    fill("\"I like this show,\" Ann said. → Ann said she ___ the show. (like)", "liked"),
    fill("\"I will help you,\" he said. → He said he ___ help me. (will)", "would"),
    fill("He ___ me that the film was boring. (said/told)", "told"),
    fill("She said that she ___ tired. (is/was)", "was"),
    order(["He", "told", "me", "that", "he", "was", "busy."]),
    order(["She", "said", "that", "she", "would", "come."]),
    listen("The journalist said the match would start at six.", ["The journalist said the match will start at six.", "The journalist said the match would start at six.", "The journalist said the match would start at sixty."], 1),
    listen("She told me that she had read the article.", ["She told me that she had read the article.", "She told me that she has read the article.", "She said me that she read the article."], 0),
  ],
}, "b1");
