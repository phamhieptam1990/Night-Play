/* TOEIC 2: Question-Response, nghe câu hỏi và chọn đáp lại phù hợp (Part 2) */
const { L, mc, fill, order, listen, unit, AI_WORK, TASK_SPEAK } = require("../prep/h");
module.exports = unit(2, {
  title: L("Hỏi - đáp ngắn (Question-Response)", "Question-Response"),
  cando: {
    vi: ["Nhận ra loại câu hỏi từ từ để hỏi (who, when, where...)", "Chọn câu đáp gián tiếp hợp lý", "Tránh bẫy từ phát âm gần giống"],
    en: ["I can tell question types from the question word", "I can choose a logical indirect reply", "I can avoid similar-sound traps"],
  },
  vocab: {
    title: L("Từ vựng: câu hỏi và câu đáp thường gặp", "Vocabulary: common questions and replies"),
    words: [
      { t: "would you mind", vi: "bạn có phiền không", ex: "Would you mind closing the window?", exVi: "Bạn có phiền đóng cửa sổ không?" },
      { t: "how about", vi: "hay là, còn... thì sao", ex: "How about meeting on Thursday?", exVi: "Hay là gặp vào thứ Năm?" },
      { t: "I'm afraid not", vi: "e là không", ex: "I'm afraid not, the store is closed.", exVi: "E là không, cửa hàng đóng rồi." },
      { t: "not that I know of", vi: "theo tôi biết thì không", ex: "Not that I know of, but I'll check.", exVi: "Theo tôi biết thì không, nhưng tôi sẽ kiểm tra." },
      { t: "I'll look into it", vi: "tôi sẽ xem xét", ex: "I'll look into it this afternoon.", exVi: "Chiều nay tôi sẽ xem xét." },
      { t: "it's up to you", vi: "tuỳ bạn", ex: "It's up to you, both options are fine.", exVi: "Tuỳ bạn, cả hai đều được." },
      { t: "as soon as possible", vi: "càng sớm càng tốt", ex: "Please send the file as soon as possible.", exVi: "Hãy gửi tệp càng sớm càng tốt." },
      { t: "the day after tomorrow", vi: "ngày mốt", ex: "The deadline is the day after tomorrow.", exVi: "Hạn chót là ngày mốt." },
      { t: "I haven't decided yet", vi: "tôi chưa quyết định", ex: "I haven't decided yet, I need more time.", exVi: "Tôi chưa quyết định, cần thêm thời gian." },
      { t: "you'd better ask", vi: "bạn nên hỏi", ex: "You'd better ask the manager.", exVi: "Bạn nên hỏi quản lý." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: từ để hỏi và câu đáp", "Grammar: question words and replies"),
    body: {
      point: L("Who → người; When → thời gian; Where → nơi; Why → lý do (Because/To...)", "Who → a person; When → a time; Where → a place; Why → a reason (Because/To...)"),
      rule: L(
        "Đáp án đúng phải trả lời đúng LOẠI thông tin. Câu hỏi Yes/No thường có đáp án gián tiếp (\"I'll look into it\"). Câu hỏi đuôi và lựa chọn (A or B?) có thể đáp bằng một lựa chọn hoặc \"either\". Bẫy hay gặp: đáp án lặp lại từ trong câu hỏi nhưng nghĩa khác (\"copy\" → \"copier\"), hoặc từ phát âm gần giống (\"weather\" - \"whether\"). Nghe từ để hỏi trước tiên.",
        "A correct reply must give the right TYPE of information. Yes/No questions often get indirect replies (\"I'll look into it\"). Tag questions and choice questions (A or B?) can be answered with one choice or \"either\". Common traps: an answer that repeats a word from the question with a different meaning (\"copy\" → \"copier\"), or similar sounds (\"weather\" - \"whether\"). Listen for the question word first."),
      examples: [
        { t: "Who is in charge of the schedule? — Ms. Park is.", vi: "Ai phụ trách lịch? — Cô Park." },
        { t: "When is the report due? — By the end of the week.", vi: "Khi nào hạn báo cáo? — Trước cuối tuần." },
        { t: "Where can I find the forms? — They're in the top drawer.", vi: "Tôi tìm mẫu đơn ở đâu? — Trong ngăn kéo trên." },
        { t: "Why was the meeting cancelled? — The manager is out of town.", vi: "Sao hủy cuộc họp? — Quản lý đi công tác." },
        { t: "Should I call or email? — Either is fine.", vi: "Tôi gọi hay gửi mail? — Cái nào cũng được." },
      ],
      quiz: [
        mc(["\"When is the deadline?\" Đáp nào hợp?", "\"When is the deadline?\" Which reply fits?"], ["Next Friday.", "In the office.", "Ms. Lee."], 0),
        mc(["\"Who ordered the supplies?\" Đáp nào hợp?", "\"Who ordered the supplies?\" Which reply fits?"], ["The new assistant did.", "On the shelf.", "At noon."], 0),
        mc(["\"Should we meet today or tomorrow?\" Đáp nào hợp?", "\"Should we meet today or tomorrow?\" Which reply fits?"], ["Tomorrow works better.", "Yes, we should.", "In room 5."], 0),
        fill("Where can I find the forms? — They're ___ the drawer.", "in"),
      ],
    },
  },
  listen: {
    title: L("Nghe: ba cặp hỏi - đáp", "Listening: three question-answer pairs"),
    body: {
      dialog: [
        { who: "A", t: "Where is the copy machine?", vi: "Máy photocopy ở đâu?" },
        { who: "B", t: "It's down the hall, next to the kitchen.", vi: "Ở cuối hành lang, cạnh bếp." },
        { who: "A", t: "Would you mind sending the invoice as soon as possible?", vi: "Bạn gửi hoá đơn càng sớm càng tốt được không?" },
        { who: "B", t: "Not at all, I'll do it right now.", vi: "Được chứ, tôi làm ngay." },
        { who: "A", t: "Has the delivery arrived yet?", vi: "Hàng đã đến chưa?" },
        { who: "B", t: "Not that I know of, but I'll look into it.", vi: "Theo tôi biết thì chưa, nhưng tôi sẽ xem." },
      ],
      quiz: [
        mc(["Máy photocopy ở đâu?", "Where is the copy machine?"], ["Next to the kitchen", "In the lobby", "Upstairs"], 0),
        mc(["Người B làm gì với hoá đơn?", "What will speaker B do with the invoice?"], ["Send it right now", "Throw it away", "Wait a week"], 0),
        mc(["Hàng đã tới chưa?", "Has the delivery arrived?"], ["Not as far as B knows", "Yes", "It was cancelled"], 0),
        listen("Not that I know of, but I'll look into it.", ["Not that I know of, but I'll look into it.", "Not that I know of, but I'll look in to it.", "Not what I know of, but I'll look into it."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với AI: hỏi - đáp văn phòng", "Talk to AI: office questions and answers"),
    body: {
      goal: L("Trả lời nhanh các câu hỏi ở văn phòng bằng đáp án gián tiếp tự nhiên.", "Answer quick office questions with natural indirect replies."),
      mustUse: ["I'll look into it", "as soon as possible", "I'm afraid not", "it's up to you"],
      opener: { t: "Hi, do you have a minute? Has the report been sent to the client yet?", vi: "Chào, bạn có rảnh không? Báo cáo đã gửi khách chưa?" },
      sit: "colleague",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài tập: tự đặt hỏi - đáp", "Task: make your own Q and A"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 cặp hỏi - đáp văn phòng (6 câu): một câu Where, một câu When, một câu Yes/No với đáp gián tiếp.", "Say three office question-answer pairs (6 sentences): one Where, one When, one Yes/No with an indirect reply."),
      model: { t: "Where is the meeting room? It's on the second floor. When is the deadline? By Friday afternoon. Did you finish the budget? Not yet, I'll look into it today.", vi: "Phòng họp ở đâu? Ở tầng hai. Khi nào hạn chót? Trước chiều thứ Sáu. Bạn xong ngân sách chưa? Chưa, hôm nay tôi sẽ làm." },
      rubric: TASK_SPEAK,
    },
  },
  test: [
    mc(["\"Where is the file?\" Đáp nào hợp?", "\"Where is the file?\" Which fits?"], ["On my desk.", "Yesterday.", "Mr. Kim."], 0),
    mc(["\"Why is the store closed?\" Đáp nào hợp?", "\"Why is the store closed?\" Which fits?"], ["Because of a holiday.", "At six.", "Two blocks away."], 0),
    mc(["\"Would you mind closing the door?\" Đáp nào hợp?", "Which reply fits?"], ["Not at all.", "Yes, a door.", "At the door."], 0),
    mc(["Bẫy nào hay gặp ở Part 2?", "A common Part 2 trap is…"], ["Từ phát âm gần giống", "Câu quá ngắn", "Không có bẫy"], 0),
    mc(["\"it's up to you\" nghĩa?", "What does \"it's up to you\" mean?"], ["Tuỳ bạn", "Lên lầu", "Đến lượt bạn"], 0),
    fill("Please call me as soon as ___.", "possible"),
    fill("Should we meet today ___ tomorrow?", "or"),
    order(["I'll", "look", "into", "it", "today."]),
    listen("Would you mind closing the window?", ["Would you mind closing the window?", "Would you mind closing the widow?", "Could you mind closing the window?"], 0),
    listen("The deadline is the day after tomorrow.", ["The deadline is the day after tomorrow.", "The deadline is the day before tomorrow.", "The deadline is the date after tomorrow."], 0),
    listen("I haven't decided yet.", ["I haven't decided yet.", "I haven't divided yet.", "I haven't decided it."], 0),
    listen("You'd better ask the manager.", ["You'd better ask the manager.", "You'd better ask the manner.", "You better asked the manager."], 0),
  ],
}, "toeic", "en");
