/* Chương 1: Sắc thái và ngụ ý (nghĩa ngầm, đồng nghĩa tinh tế) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(1, {
  title: L("Sắc thái và ngụ ý", "Nuance and implication"),
  cando: {
    vi: ["Phân biệt các từ đồng nghĩa theo sắc thái tích cực, tiêu cực, trung tính", "Hiểu và tạo ra ý ngầm mà không nói thẳng", "Chọn từ chính xác đến từng sắc thái"],
    en: ["I can tell near-synonyms apart by positive, negative or neutral shade", "I can read and create implied meaning without stating it", "I can choose words with fine precision"],
  },
  vocab: {
    title: L("Từ vựng: sắc thái và ngụ ý", "Vocabulary: nuance and implication"),
    words: [
      { t: "connotation", vi: "nghĩa hàm ý, sắc thái ngầm", ipa: "ˌkɑnəˈteɪʃən", ex: "The word 'cheap' has a negative connotation, unlike 'affordable'.", exVi: "Từ 'cheap' mang sắc thái tiêu cực, khác với 'affordable'." },
      { t: "insinuate", vi: "ám chỉ (thường là xấu)", ipa: "ɪnˈsɪnjuˌeɪt", ex: "Are you insinuating that I made a mistake?", exVi: "Anh đang ám chỉ là tôi đã sai sao?" },
      { t: "euphemism", vi: "cách nói giảm nói tránh", ipa: "ˈjufəˌmɪzəm", ex: "'Passed away' is a gentle euphemism for 'died'.", exVi: "'Passed away' là cách nói giảm nói tránh nhẹ nhàng cho 'died'." },
      { t: "pejorative", vi: "mang nghĩa xúc phạm, miệt thị", ipa: "pɪˈdʒɔrətɪv", ex: "He used the term in a pejorative sense.", exVi: "Ông ấy dùng thuật ngữ đó với nghĩa miệt thị." },
      { t: "undertone", vi: "hàm ý ngầm, sắc thái phía sau", ipa: "ˈʌndərˌtoʊn", ex: "There was an undertone of anger in her polite reply.", exVi: "Có một hàm ý giận dữ trong câu trả lời lịch sự của cô ấy." },
      { t: "ambiguity", vi: "sự mơ hồ, nhiều nghĩa", ipa: "ˌæmbɪˈɡjuəti", ex: "The ambiguity of the contract caused a long dispute.", exVi: "Sự mơ hồ của hợp đồng gây ra một vụ tranh chấp kéo dài." },
      { t: "read between the lines", vi: "hiểu điều không nói ra", ipa: "rid bɪˈtwin ðə laɪnz", ex: "You have to read between the lines to see what he really wants.", exVi: "Bạn phải hiểu điều không nói ra mới thấy anh ấy thực sự muốn gì." },
      { t: "tactful", vi: "khéo léo, tế nhị", ipa: "ˈtæktfəl", ex: "She gave a tactful answer that avoided offence.", exVi: "Cô ấy đưa ra câu trả lời tế nhị để tránh làm phật lòng." },
      { t: "loaded", vi: "đầy thiên kiến (từ, câu hỏi)", ipa: "ˈloʊdɪd", ex: "That is a loaded question and I will not answer it.", exVi: "Đó là một câu hỏi đầy thiên kiến và tôi sẽ không trả lời." },
      { t: "subtle", vi: "tinh tế, khó nhận ra", ipa: "ˈsʌtəl", ex: "There is a subtle difference between 'thrifty' and 'stingy'.", exVi: "Có một khác biệt tinh tế giữa 'thrifty' và 'stingy'." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: từ đồng nghĩa khác sắc thái và ý ngầm", "Grammar: near-synonyms and implicature"),
    body: {
      point: L("Cùng một ý nhưng mỗi từ mang một thái độ khác; người nghe còn hiểu thêm điều không nói ra", "The same idea in different words carries different attitudes, and listeners infer what is left unsaid"),
      rule: L(
        "Nhiều từ cùng nghĩa cơ bản nhưng khác sắc thái: slim (khen), skinny (hơi chê), slender (thanh tao); determined (khen) và stubborn (chê); curious và nosy. Hãy chọn từ theo thái độ muốn truyền đạt. " +
        "Ý ngầm (implicature) sinh ra khi người nói cố ý nói ít hơn hoặc khác đi: 'Some of the staff were helpful' ngầm báo rằng không phải tất cả; 'It's not bad' thường ngầm chỉ 'ở mức chấp nhận được'. " +
        "Trong C2, cần để ý ba tín hiệu: trạng từ làm mềm (rather, somewhat, hardly), câu hỏi tu từ, và sự im lặng có chủ ý (He is punctual, I'll give him that). Đừng trả lời theo nghĩa đen khi người nói đang ám chỉ.",
        "Many words share a core meaning but differ in shade: slim (praise), skinny (mild criticism), slender (graceful); determined (praise) versus stubborn (criticism); curious versus nosy. Choose the word that carries the attitude you intend. " +
        "Implicature arises when a speaker says less, or something different, on purpose: 'Some of the staff were helpful' implies that not all were; 'It's not bad' often implies only 'acceptable'. " +
        "At C2, watch three signals: softening adverbs (rather, somewhat, hardly), rhetorical questions, and deliberate omission (He is punctual, I'll give him that). Do not answer literally when the speaker is hinting."
      ),
      examples: [
        { t: "She is assertive, whereas her predecessor was merely aggressive.", vi: "Cô ấy quyết đoán, còn người tiền nhiệm chỉ đơn thuần là hung hăng." },
        { t: "The proposal is, shall we say, ambitious.", vi: "Đề xuất này, có thể nói là, đầy tham vọng (ngầm: khó thực hiện)." },
        { t: "He was economical with the truth.", vi: "Ông ấy tiết kiệm sự thật (ngầm: nói không đầy đủ, gần như nói dối)." },
        { t: "I would hardly call that a success.", vi: "Tôi khó mà gọi đó là một thành công." },
        { t: "Some of the results were encouraging.", vi: "Một số kết quả là đáng khích lệ (ngầm: số còn lại thì không)." },
      ],
      quiz: [
        mc(["Từ nào chê nhẹ, nghĩa 'gầy'?", "Which word is mildly critical and means 'thin'?"], ["slender", "skinny", "slim"], 1, ["Skinny hàm ý gầy quá mức.", "Skinny suggests too thin."]),
        mc(["'Some of the guests complained' ngầm báo điều gì?", "What does 'Some of the guests complained' imply?"], ["All guests complained", "Not every guest complained", "No one complained"], 1),
        fill("He is ___ with the truth. (economical)", "economical", ["Cách nói nhẹ cho việc nói không đủ sự thật.", "A mild way of saying he does not tell the whole truth."]),
        order(["I", "would", "hardly", "call", "that", "a", "triumph."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: lời nhận xét không nói thẳng", "Listening: a review that never says it outright"),
    body: {
      dialog: [
        { who: "A", t: "So, what did you make of the new manager's presentation?", vi: "Vậy bạn nghĩ gì về bài thuyết trình của quản lý mới?" },
        { who: "B", t: "Well, it was certainly ambitious, and she spoke with great confidence.", vi: "Ừm, nó chắc chắn đầy tham vọng, và cô ấy nói rất tự tin." },
        { who: "A", t: "I sense an undertone there. Are you insinuating it lacked substance?", vi: "Tôi cảm thấy có hàm ý ở đây. Bạn đang ám chỉ nó thiếu nội dung à?" },
        { who: "B", t: "I would not put it that way. Let us say the slides were more polished than the figures.", vi: "Tôi sẽ không nói thế. Cứ cho là các slide bóng bẩy hơn các con số." },
        { who: "A", t: "Ah, I see. You are being tactful, but I can read between the lines.", vi: "À, tôi hiểu. Bạn đang tế nhị, nhưng tôi hiểu điều không nói ra." },
        { who: "B", t: "Some of her ideas were genuinely subtle, I will give her that.", vi: "Một vài ý tưởng của cô ấy thực sự tinh tế, tôi công nhận điều đó." },
        { who: "A", t: "Some, but not all. Shall I raise it with her gently?", vi: "Một vài, chứ không phải tất cả. Tôi nên nói với cô ấy nhẹ nhàng nhé?" },
        { who: "B", t: "Please do, and avoid anything loaded. A neutral tone will go down better.", vi: "Làm ơn, và tránh những điều thiên kiến. Giọng trung tính sẽ dễ nghe hơn." },
      ],
      quiz: [
        mc(["B thực sự nghĩ gì về bài thuyết trình?", "What does B really think of the presentation?"], ["It was flawless", "The content was weaker than the style", "It was too short"], 1),
        mc(["B nói gì về một vài ý tưởng?", "What does B say about some of the ideas?"], ["They were subtle", "They were copied", "They were offensive"], 0),
        mc(["A nên dùng giọng thế nào khi góp ý?", "What tone should A use?"], ["Neutral", "Angry", "Joking"], 0),
        listen("I can read between the lines.", ["I can read between the lines.", "I cannot read the lines.", "I read the lines twice."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: góp ý tế nhị", "Talk to the AI teacher: tactful feedback"),
    body: {
      goal: L("Nhận xét một kế hoạch có điểm yếu mà không nói thẳng: dùng từ sắc thái, ý ngầm và ít nhất một cách nói giảm nói tránh.", "Comment on a flawed plan without saying so outright: use shaded words, implication and at least one euphemism."),
      mustUse: ["shall we say", "I would hardly call", "tactful", "read between the lines"],
      opener: { t: "I have drafted a plan to double our output in a month. Be honest, what do you make of it?", vi: "Tôi đã soạn kế hoạch tăng gấp đôi sản lượng trong một tháng. Hãy nói thật, bạn nghĩ sao?" },
      persona: "new-friend",
      sit: "meeting",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết thư góp ý tinh tế", "Task: write a tactful reply"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu trả lời đồng nghiệp đã gửi bản nháp yếu. Phê bình mà không xúc phạm: dùng ít nhất hai cách nói tế nhị và hai từ trong bài.", "Write 6 to 8 sentences replying to a colleague whose draft is weak. Criticise without offence: use at least two tactful phrasings and two words from the lesson."),
      model: { t: "Dear Mark, thank you for the draft. It is certainly ambitious, and some of your examples are genuinely subtle. I would hardly call the structure finished, though, and a few claims could be read as loaded. Shall we say it needs one more pass? I do not want to insinuate that the work is poor, because the core idea is strong. If you tighten the argument, the connotation of the title will also change for the better. Kind regards, Linh", vi: "Chào Mark, cảm ơn bạn về bản nháp. Nó chắc chắn đầy tham vọng, và một số ví dụ thực sự tinh tế. Tuy vậy tôi khó mà gọi cấu trúc là hoàn chỉnh, và vài nhận định có thể bị hiểu là thiên kiến. Có thể nói nó cần thêm một lượt chỉnh sửa nữa không? Tôi không muốn ám chỉ công việc kém, vì ý tưởng cốt lõi rất mạnh. Nếu bạn siết lại lập luận, sắc thái của tiêu đề cũng sẽ tốt hơn. Trân trọng, Linh" },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Nghĩa hàm ý\" tiếng Anh là gì?", "Which word means \"nghĩa hàm ý\"?"], ["Connotation", "Ambiguity", "Undertone"], 0),
    mc(["\"Cách nói giảm nói tránh\" là gì?", "What is \"nói giảm nói tránh\"?"], ["Pejorative", "Euphemism", "Insinuate"], 1),
    mc(["Từ nào mang sắc thái KHEN?", "Which word is complimentary?"], ["stubborn", "nosy", "determined"], 2, ["Determined là khen, stubborn là chê.", "Determined praises; stubborn criticises."]),
    mc(["'It's not bad' thường ngầm nghĩa là gì?", "What does 'It's not bad' usually imply?"], ["It is brilliant", "It is acceptable", "It is terrible"], 1),
    fill("Are you ___ that I forgot? (insinuating)", "insinuating"),
    fill("You have to read between the ___ to see what she means. (lines)", "lines"),
    fill("That is a ___ question, so I will not reply. (loaded)", "loaded"),
    fill("She gave a very ___ answer that avoided any offence. (tactful)", "tactful"),
    order(["I", "would", "hardly", "call", "it", "a", "victory."]),
    order(["There", "was", "an", "undertone", "of", "anger", "in", "his", "reply."]),
    listen("The proposal is, shall we say, ambitious.", ["The proposal is, shall we say, ambitious.", "The proposal is very short.", "We shall not say the proposal."], 0),
    listen("Some of the results were encouraging.", ["All the results were encouraging.", "Some of the results were encouraging.", "None of the results were good."], 1),
  ],
}, "c2");
