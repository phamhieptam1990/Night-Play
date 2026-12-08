/* TOEIC 3: Conversations, hội thoại ngắn tại nơi làm việc (Part 3) */
const { L, mc, fill, order, listen, unit, AI_WORK, TASK_SPEAK } = require("../prep/h");
module.exports = unit(3, {
  title: L("Hội thoại ngắn (Conversations)", "Short conversations"),
  cando: {
    vi: ["Nắm chủ đề, người nói và nơi chốn của hội thoại", "Tìm chi tiết: thời gian, con số, lý do", "Đoán ý định khi người nói nói gián tiếp"],
    en: ["I can get the topic, speakers and setting", "I can find details: times, numbers, reasons", "I can infer intent when speakers are indirect"],
  },
  vocab: {
    title: L("Từ vựng: công việc hằng ngày", "Vocabulary: everyday work"),
    words: [
      { t: "reschedule", vi: "dời lịch", ex: "Can we reschedule the interview for Monday?", exVi: "Ta dời buổi phỏng vấn sang thứ Hai được không?" },
      { t: "reserve a room", vi: "đặt phòng", ex: "I need to reserve a room for the training.", exVi: "Tôi cần đặt phòng cho buổi tập huấn." },
      { t: "out of stock", vi: "hết hàng", ex: "That model is out of stock until May.", exVi: "Mẫu đó hết hàng đến tháng Năm." },
      { t: "place an order", vi: "đặt hàng", ex: "I'd like to place an order for fifty chairs.", exVi: "Tôi muốn đặt năm mươi chiếc ghế." },
      { t: "get a refund", vi: "được hoàn tiền", ex: "You can get a refund within thirty days.", exVi: "Bạn được hoàn tiền trong ba mươi ngày." },
      { t: "in charge of", vi: "phụ trách", ex: "Who is in charge of the budget?", exVi: "Ai phụ trách ngân sách?" },
      { t: "running late", vi: "bị trễ", ex: "I'm running late because of the traffic.", exVi: "Tôi bị trễ vì kẹt xe." },
      { t: "submit a request", vi: "nộp yêu cầu", ex: "Please submit a request online.", exVi: "Hãy nộp yêu cầu trực tuyến." },
      { t: "take over", vi: "tiếp quản", ex: "Mr. Chen will take over the project.", exVi: "Ông Chen sẽ tiếp quản dự án." },
      { t: "supply closet", vi: "tủ văn phòng phẩm", ex: "There's paper in the supply closet.", exVi: "Có giấy trong tủ văn phòng phẩm." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: đọc câu hỏi trước khi nghe", "Strategy: read the questions before listening"),
    body: {
      point: L("Câu hỏi thường theo thứ tự của hội thoại", "The questions usually follow the order of the conversation"),
      rule: L(
        "Mỗi hội thoại có 3 câu hỏi. Đọc trước câu hỏi và đáp án để biết cần nghe gì (who, what, when, why, what will they do next). Câu hỏi thứ nhất thường về chủ đề/vấn đề, thứ hai về chi tiết, thứ ba về việc họ sẽ làm tiếp. Từ chỉ kế hoạch: I'll, I'm going to, why don't we, let's. Câu hỏi \"What does the woman mean when she says...\" hỏi ý gián tiếp.",
        "Each conversation has 3 questions. Read the questions and choices first to know what to listen for (who, what, when, why, what will they do next). Question 1 is often the topic/problem, 2 a detail, 3 the next step. Plan signals: I'll, I'm going to, why don't we, let's. \"What does the woman mean when she says...\" asks for an indirect meaning."),
      examples: [
        { t: "I'll call the supplier and reschedule the delivery.", vi: "Tôi sẽ gọi nhà cung cấp và dời lịch giao hàng." },
        { t: "Why don't we reserve a larger room?", vi: "Sao ta không đặt phòng lớn hơn?" },
        { t: "The printer is out of stock, so let's order it online.", vi: "Máy in hết hàng, ta đặt trực tuyến nhé." },
        { t: "I'm going to take over the project next week.", vi: "Tuần sau tôi sẽ tiếp quản dự án." },
        { t: "I'm running late, so please start without me.", vi: "Tôi bị trễ nên cứ bắt đầu không có tôi." },
      ],
      quiz: [
        mc(["Câu hỏi thứ ba thường hỏi gì?", "What does question 3 usually ask?"], ["Việc làm tiếp theo", "Tên công ty", "Thì của động từ"], 0),
        fill("Why don't we ___ a larger room?", "reserve"),
        mc(["\"I'll call the supplier\" là dấu hiệu của…", "\"I'll call the supplier\" signals…"], ["Kế hoạch", "Quá khứ", "Phàn nàn"], 0),
        fill("I'm running ___, please start without me.", "late"),
      ],
    },
  },
  listen: {
    title: L("Nghe: hoãn giao hàng", "Listening: a delayed delivery"),
    body: {
      dialog: [
        { who: "A", t: "Hi Dana, the new chairs are out of stock until next Tuesday.", vi: "Chào Dana, ghế mới hết hàng đến thứ Ba tuần sau." },
        { who: "B", t: "That's a problem. The training starts on Monday.", vi: "Vậy là rắc rối. Buổi tập huấn bắt đầu thứ Hai." },
        { who: "A", t: "Should we reschedule it?", vi: "Ta có nên dời buổi đó không?" },
        { who: "B", t: "Not necessarily. Why don't we borrow some chairs from the cafeteria?", vi: "Chưa chắc. Sao ta không mượn ghế từ căng tin?" },
        { who: "A", t: "Good idea. Who is in charge of that?", vi: "Ý hay. Ai phụ trách việc đó?" },
        { who: "B", t: "I'll ask Mr. Evans this afternoon.", vi: "Chiều nay tôi sẽ hỏi ông Evans." },
      ],
      quiz: [
        mc(["Vấn đề là gì?", "What is the problem?"], ["Chairs are out of stock", "The room is closed", "The trainer is ill"], 0),
        mc(["Họ đề xuất gì?", "What do they suggest?"], ["Borrow chairs from the cafeteria", "Cancel training", "Buy tables"], 0),
        mc(["Người phụ nữ làm gì chiều nay?", "What will the woman do this afternoon?"], ["Ask Mr. Evans", "Call a supplier", "Write a report"], 0),
        listen("Why don't we borrow some chairs from the cafeteria?", ["Why don't we borrow some chairs from the cafeteria?", "Why don't we borrow some chairs from the cafe?", "Why won't we borrow some chairs from the cafeteria?"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với AI: xử lý sự cố ở văn phòng", "Talk to AI: solve an office problem"),
    body: {
      goal: L("Cùng đồng nghiệp bàn một sự cố (hết hàng, trễ giờ) và đề xuất cách giải quyết.", "Discuss a problem with a colleague (out of stock, running late) and suggest a solution."),
      mustUse: ["out of stock", "why don't we", "I'll", "in charge of"],
      opener: { t: "Hi, I just heard the projector for tomorrow's meeting is not working. What should we do?", vi: "Chào, tôi vừa nghe máy chiếu cho buổi họp ngày mai hỏng. Ta làm sao đây?" },
      sit: "colleague",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài tập: kể lại một hội thoại", "Task: retell a conversation"),
    body: {
      kind: "speak",
      prompt: L("Kể lại hội thoại vừa nghe bằng 5 câu: vấn đề, đề xuất, ai làm gì tiếp.", "Retell the conversation you heard in 5 sentences: the problem, the suggestion, who does what next."),
      model: { t: "The chairs for Monday's training are out of stock. The woman worries about it. The man suggests borrowing chairs from the cafeteria. Mr. Evans is in charge of that. The woman will ask him this afternoon.", vi: "Ghế cho buổi tập huấn thứ Hai hết hàng. Người phụ nữ lo. Người đàn ông đề nghị mượn ghế từ căng tin. Ông Evans phụ trách việc đó. Cô sẽ hỏi ông chiều nay." },
      rubric: TASK_SPEAK,
    },
  },
  test: [
    mc(["Mỗi hội thoại có mấy câu hỏi?", "How many questions per conversation?"], ["3", "1", "10"], 0),
    mc(["\"out of stock\" nghĩa?", "What does \"out of stock\" mean?"], ["Hết hàng", "Giá rẻ", "Giao nhanh"], 0),
    mc(["\"Why don't we...?\" là…", "\"Why don't we...?\" is…"], ["Lời đề xuất", "Lời từ chối", "Lời xin lỗi"], 0),
    mc(["Nên làm gì trước khi nghe?", "What should you do before listening?"], ["Đọc câu hỏi và đáp án", "Nhắm mắt", "Dịch từng từ"], 0),
    mc(["\"be in charge of\" nghĩa?", "What does \"be in charge of\" mean?"], ["Phụ trách", "Trả tiền", "Chịu phạt"], 0),
    fill("I'd like to ___ an order for twenty desks.", "place"),
    fill("You can get a ___ within thirty days.", "refund"),
    order(["Can", "we", "reschedule", "the", "meeting?"]),
    listen("I'm running late because of the traffic.", ["I'm running late because of the traffic.", "I'm running late because of the traffic jam.", "I'm running lake because of the traffic."], 0),
    listen("Please submit a request online.", ["Please submit a request online.", "Please summit a request online.", "Please submit a quest online."], 0),
    listen("Mr. Chen will take over the project.", ["Mr. Chen will take over the project.", "Mr. Chen will take over the product.", "Mr. Chen will make over the project."], 0),
    listen("That model is out of stock until May.", ["That model is out of stock until May.", "That model is out of stuck until May.", "That model is out of stock until my."], 0),
  ],
}, "toeic", "en");
