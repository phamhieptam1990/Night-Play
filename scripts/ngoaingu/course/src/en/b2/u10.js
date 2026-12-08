/* Chương 10: Thuyết trình và viết trang trọng (đảo ngữ, câu chẻ nhấn mạnh, cụm động từ) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(10, {
  title: L("Thuyết trình và viết trang trọng", "Presenting and formal writing"),
  cando: {
    vi: ["Nhấn mạnh ý bằng đảo ngữ (Never, Rarely, Not only) và câu chẻ (It was ... that)", "Dùng các cụm động từ thường gặp khi thuyết trình", "Mở đầu, chuyển ý và kết thúc một bài thuyết trình trang trọng"],
    en: ["I can add emphasis with inversion (Never, Rarely, Not only) and cleft sentences (It was ... that)", "I can use common phrasal verbs in presentations", "I can open, link and close a formal presentation"],
  },
  vocab: {
    title: L("Từ vựng: cụm động từ khi thuyết trình", "Vocabulary: phrasal verbs for presenting"),
    words: [
      { t: "carry out", vi: "tiến hành, thực hiện", ipa: "ˈkæri ˈaʊt", ex: "We will carry out a survey next week.", exVi: "Tuần sau chúng mình sẽ tiến hành một khảo sát." },
      { t: "point out", vi: "chỉ ra", ipa: "ˈpɔɪnt ˈaʊt", ex: "I want to point out one important detail.", exVi: "Mình muốn chỉ ra một chi tiết quan trọng." },
      { t: "sum up", vi: "tóm tắt", ipa: "ˈsʌm ˈʌp", ex: "Let me sum up the main ideas.", exVi: "Để mình tóm tắt các ý chính." },
      { t: "bring up", vi: "nêu ra (một chủ đề)", ipa: "ˈbrɪŋ ˈʌp", ex: "She did not bring up the price at the meeting.", exVi: "Cô ấy đã không nêu chuyện giá cả trong cuộc họp." },
      { t: "look into", vi: "xem xét, điều tra", ipa: "ˈlʊk ˈɪntu", ex: "The committee will look into the problem.", exVi: "Ủy ban sẽ xem xét vấn đề này." },
      { t: "come up with", vi: "nghĩ ra", ipa: "ˈkʌm ˈʌp wɪð", ex: "Our team will come up with a clever solution.", exVi: "Nhóm của chúng mình đã nghĩ ra một giải pháp thông minh." },
      { t: "set out", vi: "trình bày rõ, bắt đầu", ipa: "ˈsɛt ˈaʊt", ex: "The report will set out three main recommendations.", exVi: "Bản báo cáo trình bày rõ ba đề xuất chính." },
      { t: "back up", vi: "củng cố, chứng minh", ipa: "ˈbæk ˈʌp", ex: "Use data to back up your argument.", exVi: "Hãy dùng dữ liệu để củng cố lập luận của bạn." },
      { t: "go through", vi: "xem lại, đi qua từng phần", ipa: "ˈɡoʊ ˈθru", ex: "Let's go through the slides once more.", exVi: "Chúng ta cùng xem lại các trang trình chiếu một lần nữa." },
      { t: "wrap up", vi: "kết thúc", ipa: "ˈræp ˈʌp", ex: "I will wrap up my talk in two minutes.", exVi: "Mình sẽ kết thúc bài nói trong hai phút nữa." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: đảo ngữ và câu chẻ", "Grammar: inversion and cleft sentences"),
    body: {
      point: L("Nhấn mạnh một ý trong bài nói và bài viết trang trọng", "Adding emphasis in formal speaking and writing"),
      rule: L(
        "Đảo ngữ sau trạng từ phủ định đứng đầu câu: Never, Rarely, Seldom, Not only, Hardly, No sooner, Little + trợ động từ + chủ ngữ (Never have I seen such a clear talk; Not only did she speak well, but she also answered questions). " +
        "Câu chẻ nhấn mạnh: It was + phần nhấn mạnh + that/who + mệnh đề (It was the data that convinced them). What + chủ ngữ + động từ + is/was (What I need is more time). " +
        "Dùng trong bài thuyết trình, thư và bài luận trang trọng, không lạm dụng trong hội thoại thường ngày.",
        "Inversion after a negative adverb at the start: Never, Rarely, Seldom, Not only, Hardly, No sooner, Little + auxiliary + subject (Never have I seen such a clear talk; Not only did she speak well, but she also answered questions). " +
        "Cleft sentences for emphasis: It was + the emphasised part + that/who + clause (It was the data that convinced them). What + subject + verb + is/was (What I need is more time). " +
        "Use these in presentations, letters and formal essays; do not overuse them in everyday talk."
      ),
      examples: [
        { t: "Never have I heard such a convincing speech.", vi: "Chưa bao giờ mình nghe một bài phát biểu thuyết phục như vậy." },
        { t: "Rarely does he forget to back up his claims.", vi: "Hiếm khi anh ấy quên củng cố các tuyên bố của mình." },
        { t: "Not only did she carry out the study, but she also presented it.", vi: "Cô ấy không chỉ tiến hành nghiên cứu mà còn trình bày nó." },
        { t: "No sooner had I started than the screen went black.", vi: "Mình vừa mới bắt đầu thì màn hình đã tối đen." },
        { t: "It was the final chart that impressed the audience.", vi: "Chính biểu đồ cuối cùng đã gây ấn tượng với khán giả." },
        { t: "What the team needs is a clear plan.", vi: "Điều nhóm cần là một kế hoạch rõ ràng." },
      ],
      quiz: [
        fill("Never ___ I seen such a clear report. (have)", "have", ["Đảo ngữ: Never + have + chủ ngữ + V3.", "Inversion: Never + have + subject + past participle."]),
        fill("It was the speaker ___ made everyone laugh.", "who", ["Câu chẻ về người: It was ... who.", "Cleft about a person: It was ... who."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Rarely she speaks in public.", "Rarely does she speak in public.", "Rarely does she speaks in public."], 1, ["Sau Rarely đảo trợ động từ lên trước chủ ngữ.", "After Rarely the auxiliary goes before the subject."]),
        order(["Not", "only", "did", "he", "win,", "but", "he", "also", "thanked", "everyone."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: lời mở đầu và kết thúc bài thuyết trình", "Listening: opening and closing a presentation"),
    body: {
      dialog: [
        { who: "A", t: "Good morning, everyone. Today I will carry out a short review of our project.", vi: "Chào buổi sáng mọi người. Hôm nay mình sẽ điểm lại ngắn gọn dự án của chúng ta." },
        { who: "B", t: "Could you go through the main results first?", vi: "Bạn có thể xem lại các kết quả chính trước không?" },
        { who: "A", t: "Of course. Not only did sales rise, but costs also fell.", vi: "Tất nhiên. Doanh số không chỉ tăng mà chi phí cũng giảm." },
        { who: "B", t: "Impressive. What did you base that on?", vi: "Ấn tượng đấy. Bạn dựa vào đâu để nói vậy?" },
        { who: "A", t: "It was the customer survey that backed up our idea.", vi: "Chính khảo sát khách hàng đã chứng minh ý tưởng của chúng ta." },
        { who: "B", t: "Never have we had such clear data. Should we look into a second survey?", vi: "Chúng ta chưa bao giờ có dữ liệu rõ ràng như vậy. Có nên xem xét khảo sát thứ hai không?" },
        { who: "A", t: "Yes. Let me sum up: we will repeat the study next spring.", vi: "Có. Để mình tóm tắt: chúng ta sẽ lặp lại nghiên cứu vào mùa xuân tới." },
        { who: "B", t: "Perfect. Let's wrap up here. Thank you all.", vi: "Hoàn hảo. Chúng ta kết thúc ở đây. Cảm ơn mọi người." },
      ],
      quiz: [
        mc(["Điều gì đã xảy ra với doanh số và chi phí?", "What happened to sales and costs?"], ["Sales rose and costs fell", "Both fell", "Both rose"], 0),
        mc(["Điều gì đã chứng minh ý tưởng?", "What backed up the idea?"], ["The customer survey", "A new film", "A newspaper"], 0),
        mc(["Họ sẽ lặp lại nghiên cứu khi nào?", "When will they repeat the study?"], ["Next spring", "Next week", "Tomorrow"], 0),
        listen("It was the customer survey that backed up our idea.", ["It was the customer survey that backed up our idea.", "It was the customer survey backed up our idea.", "The customer survey was that backed our idea."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bài thuyết trình ngắn", "Talk to the AI teacher: a short presentation"),
    body: {
      goal: L("Thuyết trình ngắn về một chủ đề bạn chọn: mở đầu, nêu ý chính, nhấn mạnh một điểm và kết thúc.", "Give a short presentation on a topic you choose: open, state the main points, emphasise one point and close."),
      mustUse: ["Today I will", "Not only", "It was", "Let me sum up", "Thank you for listening"],
      opener: { t: "Good afternoon! Please start your presentation. What is your topic and what is your main point?", vi: "Chào buổi chiều! Mời bạn bắt đầu bài thuyết trình. Chủ đề của bạn là gì và ý chính là gì?" },
      persona: "new-friend",
      sit: "studygroup",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn kết bài thuyết trình", "Task: write a presentation conclusion"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu kết thúc một bài thuyết trình. Dùng ít nhất một đảo ngữ, một câu chẻ và một cụm động từ.", "Write 4 to 5 sentences to close a presentation. Use at least one inversion, one cleft sentence and one phrasal verb."),
      model: { t: "To sum up, our school should reduce plastic waste. Not only does plastic harm the sea, but it also costs us money. It was the student survey that backed up this idea. What we need now is a clear plan. Never have I been more certain that small actions matter. Thank you for listening.", vi: "Tóm lại, trường chúng ta nên giảm rác thải nhựa. Nhựa không chỉ gây hại cho biển mà còn tốn tiền của chúng ta. Chính khảo sát học sinh đã chứng minh ý tưởng này. Điều chúng ta cần bây giờ là một kế hoạch rõ ràng. Chưa bao giờ mình chắc chắn hơn rằng những việc nhỏ cũng quan trọng. Cảm ơn mọi người đã lắng nghe." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Tóm tắt\" (cụm động từ) tiếng Anh là gì?", "Which phrasal verb means \"tóm tắt\"?"], ["Sum up", "Look into", "Set out"], 0),
    mc(["\"Nghĩ ra\" tiếng Anh là gì?", "What is \"nghĩ ra\" in English?"], ["Wrap up", "Come up with", "Go through"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Never I have seen it.", "Never have I seen it.", "Never I saw it."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["It was Mai who won the prize.", "It was Mai which won the prize.", "It Mai was who won the prize."], 0, ["Câu chẻ về người dùng who.", "A cleft about a person uses who."]),
    fill("Not only ___ she sing well, but she also danced. (do)", "did"),
    fill("No sooner had we arrived ___ it began to rain.", "than"),
    fill("It was the data ___ convinced them.", "that"),
    fill("Rarely ___ he arrive late. (do)", "does"),
    order(["Rarely", "does", "she", "forget", "a", "deadline."]),
    order(["It", "was", "the", "chart", "that", "impressed", "everyone."]),
    listen("Let me sum up the main ideas.", ["Let me sum up the main ideas.", "Let me set out the main ideas.", "Let me sum the main idea up."], 0),
    listen("Never have I heard such a convincing speech.", ["Never I have heard such a convincing speech.", "Never have I heard such a convincing speech.", "I never have heard such convincing speeches."], 1),
  ],
}, "b2");
