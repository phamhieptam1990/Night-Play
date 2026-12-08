/* TOEIC 6: Reading Comprehension, đọc email, thông báo, bài báo (Part 7) */
const { L, mc, fill, order, listen, unit, AI_WORK, TASK_WRITE } = require("../prep/h");
module.exports = unit(6, {
  title: L("Đọc hiểu (Reading Passages)", "Reading passages"),
  cando: {
    vi: ["Quét tìm thông tin cụ thể trong email và thông báo", "Hiểu từ trong ngữ cảnh và ý gián tiếp", "Trả lời câu hỏi \"điều nào không đúng\""],
    en: ["I can scan emails and notices for details", "I can understand words in context and implied meaning", "I can answer \"NOT true\" questions"],
  },
  vocab: {
    title: L("Từ vựng: email và thông báo", "Vocabulary: emails and notices"),
    words: [
      { t: "attached please find", vi: "đính kèm là", ex: "Attached please find the updated schedule.", exVi: "Đính kèm là lịch trình đã cập nhật." },
      { t: "with regard to", vi: "về việc", ex: "With regard to your inquiry, we can offer a discount.", exVi: "Về yêu cầu của bạn, chúng tôi có thể giảm giá." },
      { t: "we regret to inform you", vi: "chúng tôi rất tiếc báo", ex: "We regret to inform you that the position has been filled.", exVi: "Chúng tôi rất tiếc báo vị trí đã có người." },
      { t: "at your earliest convenience", vi: "khi bạn thuận tiện sớm nhất", ex: "Please reply at your earliest convenience.", exVi: "Xin trả lời khi bạn thuận tiện sớm nhất." },
      { t: "enclosed", vi: "kèm theo (thư giấy)", ex: "A copy of the invoice is enclosed.", exVi: "Bản sao hoá đơn được kèm theo." },
      { t: "RSVP by", vi: "xác nhận tham dự trước", ex: "Please RSVP by Friday.", exVi: "Xin xác nhận tham dự trước thứ Sáu." },
      { t: "the following", vi: "những điều sau", ex: "Please bring the following items.", exVi: "Hãy mang những thứ sau." },
      { t: "state-of-the-art", vi: "hiện đại nhất", ex: "The lab uses state-of-the-art equipment.", exVi: "Phòng thí nghiệm dùng thiết bị hiện đại nhất." },
      { t: "subject to change", vi: "có thể thay đổi", ex: "The schedule is subject to change.", exVi: "Lịch có thể thay đổi." },
      { t: "inconvenience", vi: "sự bất tiện", ex: "We apologize for any inconvenience.", exVi: "Chúng tôi xin lỗi vì bất tiện." },
    ],
  },
  grammar: {
    title: L("Chiến lược: quét tìm trước khi đọc kỹ", "Strategy: scan before you read closely"),
    body: {
      point: L("Đọc câu hỏi trước, quét từ khoá trong văn bản", "Read the questions first, scan the text for keywords"),
      rule: L(
        "Phần 7 có đoạn đơn, đôi và ba. Với mỗi câu hỏi, gạch từ khoá (tên, ngày, số) rồi quét văn bản; đừng đọc kỹ từng chữ. Câu \"What is the purpose of the email?\" xem đoạn đầu; \"What is indicated about...?\" cần ghép thông tin; \"The word X in line 3 is closest in meaning to...\" xem ngữ cảnh. Câu \"NOT\" hỏi điều không được nêu: loại từng đáp án có trong bài. Với đoạn đôi, một thông tin thường nằm ở bài thứ nhất, thông tin còn lại ở bài thứ hai.",
        "Part 7 has single, double and triple passages. For each question, mark keywords (names, dates, numbers) and scan; do not read every word. \"What is the purpose of the email?\" points to the opening; \"What is indicated about...?\" needs matching details; \"The word X in line 3 is closest in meaning to...\" depends on context. \"NOT\" questions ask for what is not mentioned: remove each choice that appears in the text. In double passages one piece of information is often in the first text, the other in the second."),
      examples: [
        { t: "Dear Ms. Reyes, I am writing with regard to your recent order.", vi: "Kính gửi cô Reyes, tôi viết về đơn hàng gần đây của cô." },
        { t: "Attached please find the invoice for March.", vi: "Đính kèm là hoá đơn tháng Ba." },
        { t: "We regret to inform you that the workshop has been cancelled.", vi: "Chúng tôi rất tiếc báo hội thảo đã bị huỷ." },
        { t: "Please RSVP by June 5 to reserve a seat.", vi: "Xin xác nhận trước ngày 5 tháng Sáu để giữ chỗ." },
        { t: "The schedule is subject to change without notice.", vi: "Lịch có thể thay đổi mà không báo trước." },
      ],
      quiz: [
        mc(["Câu \"What is the purpose of the email?\" xem ở đâu?", "Where do you look for the purpose of an email?"], ["Đoạn đầu", "Chữ ký", "Địa chỉ"], 0),
        mc(["Câu hỏi \"NOT\" nên làm gì?", "What to do for a \"NOT\" question?"], ["Loại đáp án có trong bài", "Chọn đáp án dài nhất", "Chọn ngẫu nhiên"], 0),
        fill("Please RSVP ___ Friday.", "by"),
        fill("The schedule is subject to ___.", "change"),
      ],
    },
  },
  listen: {
    title: L("Nghe: đọc to một email", "Listening: an email read aloud"),
    body: {
      dialog: [
        { who: "A", t: "Dear Mr. Lopez, with regard to your inquiry, we can reserve the conference room.", vi: "Kính gửi ông Lopez, về yêu cầu của ông, chúng tôi có thể đặt phòng hội nghị." },
        { who: "A", t: "The room holds forty people and has state-of-the-art equipment.", vi: "Phòng chứa bốn mươi người và có thiết bị hiện đại nhất." },
        { who: "A", t: "The booking fee is two hundred dollars per day.", vi: "Phí đặt phòng là hai trăm đô la mỗi ngày." },
        { who: "A", t: "Attached please find the floor plan and the price list.", vi: "Đính kèm là sơ đồ tầng và bảng giá." },
        { who: "A", t: "Please confirm at your earliest convenience.", vi: "Xin xác nhận khi ông thuận tiện sớm nhất." },
        { who: "A", t: "Best regards, Alice Moore, Events Manager.", vi: "Trân trọng, Alice Moore, Quản lý sự kiện." },
      ],
      quiz: [
        mc(["Mục đích của email?", "What is the purpose of the email?"], ["Offer a room booking", "Cancel an event", "Ask for a refund"], 0),
        mc(["Phòng chứa bao nhiêu người?", "How many people does the room hold?"], ["40", "14", "400"], 0),
        mc(["Điều nào KHÔNG được nêu?", "What is NOT mentioned?"], ["Parking", "Price", "Floor plan"], 0),
        listen("Please confirm at your earliest convenience.", ["Please confirm at your earliest convenience.", "Please confirm at your earliest convenient.", "Please conform at your earliest convenience."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với AI: tóm tắt email", "Talk to AI: summarise an email"),
    body: {
      goal: L("Tóm tắt miệng một email về đặt phòng hội nghị: mục đích, giá, việc cần làm.", "Summarise aloud an email about booking a conference room: purpose, price, action needed."),
      mustUse: ["with regard to", "attached please find", "at your earliest convenience", "subject to change"],
      opener: { t: "I got an email about booking a conference room, but I haven't read it. Can you tell me the main points?", vi: "Tôi nhận email về đặt phòng hội nghị mà chưa đọc. Bạn tóm tắt ý chính được không?" },
      sit: "colleague",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài viết: trả lời email", "Writing: reply to an email"),
    body: {
      kind: "write",
      prompt: L("Viết thư trả lời khoảng 80 từ: cảm ơn thông tin đặt phòng, xác nhận ngày 12 tháng Ba, hỏi về máy chiếu, đề nghị phản hồi sớm.", "Write a reply of about 80 words: thank them for the booking details, confirm March 12, ask about a projector, and ask for a quick answer."),
      model: { t: "Dear Ms. Moore, thank you for your email with regard to the conference room. I would like to confirm the booking for March 12. Could you please tell me whether a projector is included? Please reply at your earliest convenience. Best regards, Mr. Lopez", vi: "Kính gửi cô Moore, cảm ơn email của cô về phòng hội nghị. Tôi xin xác nhận đặt ngày 12 tháng Ba. Cô cho biết có kèm máy chiếu không? Xin trả lời khi thuận tiện sớm nhất. Trân trọng, ông Lopez" },
      rubric: TASK_WRITE,
    },
  },
  test: [
    mc(["\"attached please find\" nghĩa?", "What does \"attached please find\" mean?"], ["Đính kèm là", "Xin tìm giúp", "Đã mất"], 0),
    mc(["\"RSVP\" dùng để…", "\"RSVP\" is used to…"], ["Xác nhận tham dự", "Huỷ vé", "Báo giá"], 0),
    mc(["Mục đích email thường ở…", "The purpose of an email is usually in…"], ["Đoạn đầu", "Tiêu đề thư khác", "Cuối thư"], 0),
    mc(["\"subject to change\" nghĩa?", "What does \"subject to change\" mean?"], ["Có thể thay đổi", "Chủ đề mới", "Không đổi"], 0),
    mc(["Câu hỏi \"NOT\" hỏi…", "A \"NOT\" question asks…"], ["Điều không được nêu", "Điều quan trọng nhất", "Ngày tháng"], 0),
    fill("We ___ to inform you that the event is cancelled.", "regret"),
    fill("Please reply at your earliest ___.", "convenience"),
    order(["Attached", "please", "find", "the", "invoice."]),
    listen("We regret to inform you that the position has been filled.", ["We regret to inform you that the position has been filled.", "We regret to inform you that the position has been fired.", "We regret to inform you that the portion has been filled."], 0),
    listen("The lab uses state-of-the-art equipment.", ["The lab uses state-of-the-art equipment.", "The lab uses state-of-the-art equipments.", "The lab uses stay-of-the-art equipment."], 0),
    listen("We apologize for any inconvenience.", ["We apologize for any inconvenience.", "We apologize for any convenience.", "We apologize for many inconvenience."], 0),
    listen("The schedule is subject to change.", ["The schedule is subject to change.", "The schedule is subject to chain.", "The schedule is object to change."], 0),
  ],
}, "toeic", "en");
