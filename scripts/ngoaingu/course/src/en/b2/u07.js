/* Chương 7: Thuyết phục và tranh luận (từ nối: although, despite, whereas, however) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(7, {
  title: L("Thuyết phục và tranh luận", "Persuasion and debate"),
  cando: {
    vi: ["Nối các ý trái ngược bằng although, despite, whereas, however", "Nêu lập luận, phản biện và kết luận", "Tham gia một cuộc tranh luận ngắn một cách lịch sự"],
    en: ["I can link contrasting ideas with although, despite, whereas, however", "I can give arguments, counter-arguments and conclusions", "I can take part in a short debate politely"],
  },
  vocab: {
    title: L("Từ vựng: thuyết phục và tranh luận", "Vocabulary: persuasion and debate"),
    words: [
      { t: "claim", vi: "tuyên bố, luận điểm", ipa: "kleɪm", ex: "His claim was not supported by any facts.", exVi: "Luận điểm của cậu ấy không có sự thật nào hỗ trợ." },
      { t: "statistics", vi: "số liệu thống kê", ipa: "stəˈtɪstɪks", ex: "The statistics show that most students agree.", exVi: "Số liệu thống kê cho thấy hầu hết học sinh đồng ý." },
      { t: "persuade", vi: "thuyết phục", ipa: "pərˈsweɪd", ex: "I tried to persuade my parents to let me go.", exVi: "Mình đã cố thuyết phục bố mẹ cho mình đi." },
      { t: "convincing", vi: "có sức thuyết phục", ipa: "kənˈvɪnsɪŋ", ex: "The speaker gave a convincing example.", exVi: "Diễn giả đưa ra một ví dụ có sức thuyết phục." },
      { t: "oppose", vi: "phản đối", ipa: "əˈpoʊz", ex: "Many residents oppose the new road.", exVi: "Nhiều cư dân phản đối con đường mới." },
      { t: "rebuttal", vi: "lời phản bác", ipa: "rɪˈbʌtəl", ex: "He prepared a short rebuttal for the debate.", exVi: "Cậu ấy chuẩn bị một lời phản bác ngắn cho cuộc tranh luận." },
      { t: "moderator", vi: "người điều phối", ipa: "ˈmɑdəˌreɪtər", ex: "The moderator asked both teams to stay calm.", exVi: "Người điều phối yêu cầu cả hai đội giữ bình tĩnh." },
      { t: "bias", vi: "định kiến, thiên vị", ipa: "ˈbaɪəs", ex: "A good journalist avoids bias.", exVi: "Một nhà báo giỏi tránh thiên vị." },
      { t: "controversial", vi: "gây tranh cãi", ipa: "ˌkɑntrəˈvɜrʃəl", ex: "It is a controversial topic in many schools.", exVi: "Đó là chủ đề gây tranh cãi ở nhiều trường." },
      { t: "conclude", vi: "kết luận", ipa: "kənˈklud", ex: "I conclude that homework should be shorter.", exVi: "Mình kết luận rằng bài tập về nhà nên ngắn hơn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: từ nối chỉ sự tương phản", "Grammar: linking words of contrast"),
    body: {
      point: L("Nối hai ý trái ngược một cách rõ ràng và lịch sự", "Linking two contrasting ideas clearly and politely"),
      rule: L(
        "Although/though/even though + mệnh đề (Although it was late, we kept talking). Despite/in spite of + danh từ hoặc V-ing (Despite the rain / Despite being tired). " +
        "Không dùng although cùng but ở một câu. Whereas/while nối hai vế đối lập (Tom likes debates, whereas Anna prefers writing). " +
        "However đứng đầu câu mới, có dấu phẩy: The idea is popular. However, it is expensive. Cũng có thể dùng nevertheless, on the other hand, in contrast.",
        "Although/though/even though + clause (Although it was late, we kept talking). Despite/in spite of + noun or -ing (Despite the rain / Despite being tired). " +
        "Do not use although and but in the same sentence. Whereas/while link two opposite halves (Tom likes debates, whereas Anna prefers writing). " +
        "However starts a new sentence and takes a comma: The idea is popular. However, it is expensive. You can also use nevertheless, on the other hand, in contrast."
      ),
      examples: [
        { t: "Although the topic was difficult, she spoke confidently.", vi: "Mặc dù chủ đề khó, cô ấy vẫn nói rất tự tin." },
        { t: "Despite the noise, he finished his speech.", vi: "Bất chấp tiếng ồn, anh ấy vẫn nói xong bài phát biểu." },
        { t: "In spite of being nervous, I answered every question.", vi: "Dù hồi hộp, mình vẫn trả lời mọi câu hỏi." },
        { t: "My team supports the plan, whereas theirs opposes it.", vi: "Đội mình ủng hộ kế hoạch, trong khi đội họ phản đối." },
        { t: "The evidence is strong. However, some people disagree.", vi: "Bằng chứng rất mạnh. Tuy nhiên, vẫn có người không đồng ý." },
        { t: "Even though he lost, he thanked the moderator.", vi: "Dù thua, cậu ấy vẫn cảm ơn người điều phối." },
      ],
      quiz: [
        fill("___ the rain, we went to the debate.", "Despite", ["Despite + danh từ.", "Despite + noun."]),
        fill("___ he was tired, he finished the speech.", "Although", ["Although + mệnh đề.", "Although + clause."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Although it was late, but we stayed.", "Although it was late, we stayed.", "Despite it was late, we stayed."], 1, ["Không dùng although cùng but; despite không đi với mệnh đề.", "Do not use although with but; despite does not take a clause."]),
        order(["The", "idea", "is", "good.", "However,", "it", "is", "costly."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một buổi tranh luận ở lớp", "Listening: a class debate"),
    body: {
      dialog: [
        { who: "A", t: "Today's topic is school uniforms. Linh, please start.", vi: "Chủ đề hôm nay là đồng phục. Linh, mời bạn bắt đầu." },
        { who: "B", t: "Although uniforms look smart, they limit our freedom.", vi: "Mặc dù đồng phục trông gọn gàng, chúng hạn chế sự tự do của chúng ta." },
        { who: "A", t: "Interesting. Minh, do you oppose that argument?", vi: "Thú vị. Minh, bạn có phản đối lập luận đó không?" },
        { who: "B", t: "Yes. Despite losing some choice, students feel more equal.", vi: "Có. Dù mất bớt lựa chọn, học sinh cảm thấy bình đẳng hơn." },
        { who: "A", t: "Do you have any evidence?", vi: "Bạn có bằng chứng nào không?" },
        { who: "B", t: "A survey says 60 percent of students agree. However, it was a small survey.", vi: "Một khảo sát cho biết 60 phần trăm học sinh đồng ý. Tuy nhiên, đó là một khảo sát nhỏ." },
        { who: "A", t: "Good point. Linh prefers freedom, whereas Minh prefers equality.", vi: "Ý hay. Linh thích tự do, trong khi Minh thích sự bình đẳng." },
        { who: "B", t: "To conclude, both sides have convincing reasons.", vi: "Để kết luận, cả hai bên đều có lý lẽ thuyết phục." },
      ],
      quiz: [
        mc(["Chủ đề tranh luận là gì?", "What is the debate topic?"], ["School uniforms", "Homework", "School lunch"], 0),
        mc(["Linh ưu tiên điều gì?", "What does Linh prefer?"], ["Freedom", "Equality", "Cheap clothes"], 0),
        mc(["Khảo sát có vấn đề gì?", "What was the problem with the survey?"], ["It was small", "It was old", "It was secret"], 0),
        listen("Although uniforms look smart, they limit our freedom.", ["Although uniforms look smart, they limit our freedom.", "Although uniforms look smart, but they limit our freedom.", "Despite uniforms look smart, they limit our freedom."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận một chủ đề", "Talk to the AI teacher: debate a topic"),
    body: {
      goal: L("Chọn một ý kiến, đưa lý do, thừa nhận ý kiến ngược lại bằng although, despite, however, whereas và kết luận.", "Choose a view, give reasons, admit the opposing view with although, despite, however, whereas and conclude."),
      mustUse: ["Although", "Despite", "However,", "whereas", "To conclude"],
      opener: { t: "Let's debate! Should students use phones in class? Give me your opinion and one reason.", vi: "Cùng tranh luận nhé! Học sinh có nên dùng điện thoại trong lớp không? Hãy nêu ý kiến và một lý do." },
      persona: "new-friend",
      sit: "meeting",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về hai mặt của một vấn đề", "Task: talk about both sides of an issue"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu về ưu và nhược điểm của việc học trực tuyến. Dùng although, despite, however hoặc whereas.", "Say 4 to 5 sentences about the pros and cons of online learning. Use although, despite, however or whereas."),
      model: { t: "Although online learning is flexible, it can feel lonely. Despite having many videos, some students lose focus. In class, students talk to each other, whereas online they often stay silent. However, online lessons save travel time. To conclude, a mix of both is the best choice.", vi: "Mặc dù học trực tuyến linh hoạt, nó có thể gây cảm giác cô đơn. Dù có nhiều video, một số học sinh mất tập trung. Trong lớp, học sinh nói chuyện với nhau, trong khi trực tuyến họ thường im lặng. Tuy nhiên, học trực tuyến tiết kiệm thời gian đi lại. Kết luận, kết hợp cả hai là lựa chọn tốt nhất." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Bằng chứng\" tiếng Anh là gì?", "Which word means \"bằng chứng\"?"], ["Bias", "Rebuttal", "Evidence"], 2),
    mc(["\"Gây tranh cãi\" tiếng Anh là gì?", "What is \"gây tranh cãi\" in English?"], ["Controversial", "Convincing", "Authentic"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Despite he was ill, he came.", "Despite being ill, he came.", "Although being ill, but he came."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She likes tea, whereas he likes coffee.", "She likes tea, however he likes coffee.", "She likes tea, despite he likes coffee."], 0, ["Whereas nối hai vế đối lập trong cùng một câu.", "Whereas links two opposite halves in one sentence."]),
    fill("___ the cold, they played outside.", "Despite"),
    fill("___ she was nervous, she smiled.", "Although"),
    fill("The plan is cheap. ___, it is slow.", "However"),
    fill("In spite ___ the problems, we finished.", "of"),
    order(["Although", "it", "was", "late,", "we", "kept", "talking."]),
    order(["Despite", "being", "tired,", "she", "won."]),
    listen("The evidence is strong. However, some people disagree.", ["The evidence is strong. Because some people disagree.", "The evidence is strong. However, some people disagree.", "The evidence is weak. However, nobody disagrees."], 1),
    listen("My team supports the plan, whereas theirs opposes it.", ["My team supports the plan, whereas theirs opposes it.", "My team supports the plan, despite theirs opposes it.", "My team opposes the plan, whereas theirs supports it."], 0),
  ],
}, "b2");
