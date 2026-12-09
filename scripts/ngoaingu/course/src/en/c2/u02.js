/* Chương 2: Thành ngữ và cách nói bóng bẩy */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(2, {
  title: L("Thành ngữ và cách nói bóng bẩy", "Idioms and figurative language"),
  cando: {
    vi: ["Hiểu và dùng thành ngữ phổ biến đúng ngữ cảnh", "Biến đổi thành ngữ cho hợp câu (thì, đại từ, chơi chữ)", "Nhận ra khi nào thành ngữ quá sáo hoặc không hợp"],
    en: ["I can understand and use common idioms in context", "I can adapt idioms to fit a sentence (tense, pronoun, wordplay)", "I can tell when an idiom sounds clichéd or out of place"],
  },
  vocab: {
    title: L("Từ vựng: thành ngữ thường gặp", "Vocabulary: common idioms"),
    words: [
      { t: "bite the bullet", vi: "cắn răng chịu đựng, làm điều khó", ipa: "baɪt ðə ˈbʊlɪt", ex: "We will have to bite the bullet and cut the budget.", exVi: "Chúng ta sẽ phải cắn răng cắt giảm ngân sách." },
      { t: "the elephant in the room", vi: "vấn đề lớn ai cũng né nhắc", ipa: "ði ˈɛləfənt ɪn ðə rum", ex: "Nobody mentioned the elephant in the room: the debt.", exVi: "Không ai nhắc đến vấn đề lớn ai cũng né: khoản nợ." },
      { t: "a storm in a teacup", vi: "chuyện bé xé ra to", ipa: "ə stɔrm ɪn ə ˈtiˌkʌp", ex: "The row was just a storm in a teacup.", exVi: "Cuộc cãi vã chỉ là chuyện bé xé ra to." },
      { t: "move the goalposts", vi: "thay đổi luật chơi giữa chừng", ipa: "muv ðə ˈɡoʊlˌpoʊsts", ex: "The firm may move the goalposts on our targets again.", exVi: "Công ty cứ thay đổi luật chơi về chỉ tiêu của chúng tôi." },
      { t: "a red herring", vi: "chi tiết đánh lạc hướng", ipa: "ə rɛd ˈhɛrɪŋ", ex: "The second suspect turned out to be a red herring.", exVi: "Nghi phạm thứ hai hoá ra chỉ là chi tiết đánh lạc hướng." },
      { t: "a drop in the ocean", vi: "muối bỏ bể, quá nhỏ bé", ipa: "ə drɑp ɪn ði ˈoʊʃən", ex: "The donation was a drop in the ocean.", exVi: "Khoản quyên góp chỉ như muối bỏ bể." },
      { t: "hit the nail on the head", vi: "nói trúng phóc", ipa: "hɪt ðə neɪl ɑn ðə hɛd", ex: "You hit the nail on the head with that analysis.", exVi: "Bạn nói trúng phóc trong phân tích đó." },
      { t: "a blessing in disguise", vi: "trong cái rủi có cái may", ipa: "ə ˈblɛsɪŋ ɪn dɪsˈɡaɪz", ex: "Losing that job was a blessing in disguise.", exVi: "Mất công việc đó hoá ra trong cái rủi có cái may." },
      { t: "burn the midnight oil", vi: "thức khuya làm việc", ipa: "bɜrn ðə ˈmɪdˌnaɪt ɔɪl", ex: "She had to burn the midnight oil to finish the thesis.", exVi: "Cô ấy phải thức khuya để hoàn thành luận văn." },
      { t: "throw in the towel", vi: "bỏ cuộc, chịu thua", ipa: "θroʊ ɪn ðə ˈtaʊəl", ex: "After three failures, he refused to throw in the towel.", exVi: "Sau ba lần thất bại, anh ấy không chịu bỏ cuộc." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: biến đổi thành ngữ", "Grammar: adapting idioms"),
    body: {
      point: L("Thành ngữ không cố định hoàn toàn: có thể chia thì, đổi đại từ, thêm trạng từ hoặc chơi chữ", "Idioms are not fully fixed: they can change tense, pronoun, take adverbs or be played with"),
      rule: L(
        "Phần lớn thành ngữ cho phép chia thì và đổi đại từ: She bit the bullet; They are hitting the nail on the head. Một số có thể bị động hoặc tách ra: The bullet was finally bitten. " +
        "Người bản xứ hay chơi chữ với thành ngữ: Let us not beat around the bush, or rather, around the budget. Có thể thêm trạng từ nhấn: really hit the nail squarely on the head. " +
        "Nhưng không thay từ tuỳ ý: nói 'bite the bullet' đúng, 'bite the shell' vô nghĩa. Đừng dồn quá nhiều thành ngữ trong một đoạn vì sẽ nghe sáo; trong văn học thuật, hãy dùng ít và đặt đúng chỗ.",
        "Most idioms allow tense and pronoun changes: She bit the bullet; They are hitting the nail on the head. Some can be passive or split: The bullet was finally bitten. " +
        "Native speakers often play with idioms: Let us not beat around the bush, or rather, around the budget. You can add an adverb for emphasis: really hit the nail squarely on the head. " +
        "But you cannot swap words at will: 'bite the bullet' is right, 'bite the shell' means nothing. Do not stack many idioms in one paragraph, as it sounds clichéd; in academic writing, use few and place them well."
      ),
      examples: [
        { t: "By the time they threw in the towel, they had burned the midnight oil for weeks.", vi: "Đến lúc họ bỏ cuộc, họ đã thức khuya làm việc suốt nhiều tuần." },
        { t: "She has just hit the nail squarely on the head.", vi: "Cô ấy vừa nói trúng phóc luôn." },
        { t: "The elephant in the room was finally addressed.", vi: "Vấn đề lớn ai cũng né cuối cùng đã được nói đến." },
        { t: "Had they bitten the bullet earlier, the crisis would have been smaller.", vi: "Nếu họ cắn răng làm sớm hơn thì khủng hoảng đã nhỏ hơn." },
        { t: "That was a blessing in disguise, if a well-disguised one.", vi: "Đó là trong cái rủi có cái may, dù là một cái may được che giấu rất kỹ." },
      ],
      quiz: [
        mc(["Chọn dạng đúng.", "Choose the correct form."], ["He bite the bullet yesterday.", "He bit the bullet yesterday.", "He bit the shell yesterday."], 1, ["Chia thì quá khứ: bit.", "Use the past tense: bit."]),
        fill("They are ___ the nail on the head. (hitting)", "hitting"),
        mc(["Thành ngữ nào nghĩa là 'vấn đề ai cũng né'?", "Which idiom means 'a problem everyone avoids'?"], ["a red herring", "the elephant in the room", "a drop in the ocean"], 1),
        order(["The", "firm", "keeps", "moving", "the", "goalposts."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: cuộc họp đầy thành ngữ", "Listening: a meeting full of idioms"),
    body: {
      dialog: [
        { who: "A", t: "We have been burning the midnight oil for a month, and sales are still flat.", vi: "Chúng ta đã thức khuya cả tháng mà doanh số vẫn đi ngang." },
        { who: "B", t: "Let us address the elephant in the room: the product is too expensive.", vi: "Hãy nói đến vấn đề lớn ai cũng né: sản phẩm quá đắt." },
        { who: "A", t: "You hit the nail on the head. Some say the price complaints are a storm in a teacup.", vi: "Anh nói trúng phóc. Có người bảo những lời phàn nàn về giá là chuyện bé xé ra to." },
        { who: "B", t: "True, and the new competitor is only a drop in the ocean.", vi: "Đúng, và đối thủ mới chỉ là muối bỏ bể." },
        { who: "A", t: "Some say the competitor is a red herring and our real issue is the service.", vi: "Có người nói đối thủ chỉ là chi tiết đánh lạc hướng và vấn đề thật là dịch vụ." },
        { who: "B", t: "Perhaps. Whatever we decide, we should not throw in the towel yet.", vi: "Có thể. Dù quyết định thế nào, chúng ta chưa nên bỏ cuộc." },
        { who: "A", t: "Then we will have to bite the bullet and redesign the offer.", vi: "Vậy chúng ta sẽ phải cắn răng thiết kế lại ưu đãi." },
        { who: "B", t: "It may turn out to be a blessing in disguise.", vi: "Biết đâu hoá ra lại là trong cái rủi có cái may." },
      ],
      quiz: [
        mc(["Vấn đề lớn mà B nêu là gì?", "What big problem does B raise?"], ["The product is too expensive", "Staff are tired", "The office is small"], 0),
        mc(["Một số người gọi những lời phàn nàn về giá là gì?", "How do some people describe the price complaints?"], ["A storm in a teacup", "A red herring", "A blessing"], 0),
        mc(["Cuối cùng họ quyết định làm gì?", "What do they decide to do?"], ["Redesign the offer", "Quit the market", "Raise the price"], 0),
        listen("Let us address the elephant in the room.", ["Let us address the elephant in the room.", "Let us paint the room.", "The elephant is in the zoo."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể một lần thất bại", "Talk to the AI teacher: telling a setback"),
    body: {
      goal: L("Kể về một lần gặp khó khăn và cách vượt qua, dùng ít nhất ba thành ngữ đã biến đổi đúng thì, không dồn quá dày.", "Tell about a setback and how you overcame it, using at least three correctly adapted idioms without overloading."),
      mustUse: ["bite the bullet", "blessing in disguise", "hit the nail on the head", "burn the midnight oil"],
      opener: { t: "Tell me about a time when things did not go to plan. What happened, and how did you cope?", vi: "Hãy kể về một lần mọi việc không như kế hoạch. Chuyện gì xảy ra và bạn đã đối phó thế nào?" },
      persona: "new-friend",
      sit: "studygroup",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn kể có thành ngữ", "Task: write a short story with idioms"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu kể về một thất bại và bài học. Dùng ít nhất ba thành ngữ trong bài, chia thì đúng, và tránh sáo rỗng.", "Write 6 to 8 sentences about a failure and its lesson. Use at least three idioms from the lesson, in the right tense, without clichés."),
      model: { t: "Last year I burned the midnight oil for weeks on a project that nobody wanted. The elephant in the room was that I had never asked the customers. When my manager hit the nail on the head, I had to bite the bullet and start again. It felt like a disaster, yet it was a blessing in disguise, because the second version sold well. I came close to throwing in the towel, but I am glad I did not.", vi: "Năm ngoái tôi thức khuya cả tuần cho một dự án không ai cần. Vấn đề lớn ai cũng né là tôi chưa từng hỏi khách hàng. Khi quản lý nói trúng phóc, tôi phải cắn răng làm lại từ đầu. Lúc đó như thảm hoạ, nhưng lại là trong cái rủi có cái may vì bản thứ hai bán chạy. Tôi suýt bỏ cuộc, nhưng mừng là đã không bỏ." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Chuyện bé xé ra to\" là gì?", "Which idiom means \"chuyện bé xé ra to\"?"], ["a red herring", "a storm in a teacup", "a drop in the ocean"], 1),
    mc(["\"Muối bỏ bể\" là gì?", "Which idiom means \"muối bỏ bể\"?"], ["a drop in the ocean", "a blessing in disguise", "the elephant in the room"], 0),
    mc(["'Move the goalposts' nghĩa là gì?", "What does 'move the goalposts' mean?"], ["Win a game", "Change the rules midway", "Build a stadium"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She burn the midnight oil last week.", "She burned the midnight oil last week.", "She burned the midnight light last week."], 1),
    fill("Losing the contract was a blessing in ___. (disguise)", "disguise"),
    fill("The new suspect was just a red ___. (herring)", "herring"),
    fill("After the third failure he refused to throw in the ___. (towel)", "towel"),
    fill("You hit the nail on the ___. (head)", "head"),
    order(["We", "will", "have", "to", "bite", "the", "bullet."]),
    order(["Nobody", "mentioned", "the", "elephant", "in", "the", "room."]),
    listen("The row was a storm in a teacup.", ["The row was a storm in a teacup.", "The row was a serious storm.", "A teacup cannot be a row."], 0),
    listen("These complaints are only a drop in the ocean.", ["These complaints are only a drop in the ocean.", "The ocean has no complaints.", "These are all the complaints."], 0),
  ],
}, "c2");
