/* TOEIC 4: Talks, bài nói ngắn như thông báo, bản tin, điện thoại tự động (Part 4) */
const { L, mc, fill, order, listen, unit, AI_WORK, TASK_SPEAK } = require("../prep/h");
module.exports = unit(4, {
  title: L("Bài nói ngắn (Talks)", "Short talks"),
  cando: {
    vi: ["Nhận ra thể loại: thông báo, voicemail, quảng cáo, hướng dẫn", "Nắm mục đích và việc người nghe cần làm", "Bắt chi tiết giờ giấc và địa điểm"],
    en: ["I can recognise the type: announcement, voicemail, advertisement, instructions", "I can get the purpose and what the listener must do", "I can catch times and places"],
  },
  vocab: {
    title: L("Từ vựng: thông báo và tin nhắn", "Vocabulary: announcements and messages"),
    words: [
      { t: "attention, passengers", vi: "xin quý hành khách chú ý", ex: "Attention, passengers: the train to Boston is delayed.", exVi: "Xin quý hành khách chú ý: chuyến tàu đi Boston bị hoãn." },
      { t: "I'm calling to confirm", vi: "tôi gọi để xác nhận", ex: "I'm calling to confirm your appointment tomorrow.", exVi: "Tôi gọi để xác nhận cuộc hẹn của bạn ngày mai." },
      { t: "please leave a message", vi: "xin để lại tin nhắn", ex: "Please leave a message after the tone.", exVi: "Xin để lại tin nhắn sau tiếng bíp." },
      { t: "for a limited time", vi: "trong thời gian có hạn", ex: "For a limited time, all items are half price.", exVi: "Trong thời gian có hạn, mọi mặt hàng giảm nửa giá." },
      { t: "be advised that", vi: "xin lưu ý rằng", ex: "Be advised that the parking lot will close at six.", exVi: "Xin lưu ý bãi đậu xe đóng lúc sáu giờ." },
      { t: "effective immediately", vi: "có hiệu lực ngay", ex: "The new policy is effective immediately.", exVi: "Chính sách mới có hiệu lực ngay." },
      { t: "due to", vi: "do, vì", ex: "The event is postponed due to heavy rain.", exVi: "Sự kiện hoãn do mưa lớn." },
      { t: "feel free to", vi: "cứ thoải mái", ex: "Feel free to ask questions at the end.", exVi: "Cứ thoải mái hỏi ở cuối buổi." },
      { t: "head to", vi: "đi đến", ex: "Please head to gate twelve.", exVi: "Xin đi đến cổng mười hai." },
      { t: "keep in mind", vi: "nhớ rằng", ex: "Keep in mind that seats are limited.", exVi: "Nhớ rằng số chỗ có hạn." },
    ],
  },
  grammar: {
    title: L("Chiến lược: mục đích và việc cần làm", "Strategy: purpose and required action"),
    body: {
      point: L("Câu đầu nêu mục đích; câu cuối nêu việc cần làm", "The first sentence gives the purpose; the last gives the action"),
      rule: L(
        "Bài nói 30–40 giây có 3 câu hỏi. Câu đầu thường nêu người nói là ai và vì sao nói (I'm calling to..., I'd like to announce...). Câu cuối thường là yêu cầu: please..., be sure to..., make sure you... Chú ý lý do thay đổi (due to, because of). Dạng câu hỏi có đồ thị/bảng: nhìn trước để biết sẽ nghe con số nào.",
        "A 30-40 second talk has 3 questions. The opening usually says who is speaking and why (I'm calling to..., I'd like to announce...). The ending usually asks for action: please..., be sure to..., make sure you... Note reasons for changes (due to, because of). For questions with a chart or table, look first to know which numbers to expect."),
      examples: [
        { t: "I'm calling to confirm your reservation for Friday.", vi: "Tôi gọi để xác nhận đặt chỗ của bạn vào thứ Sáu." },
        { t: "The flight is delayed due to bad weather.", vi: "Chuyến bay hoãn do thời tiết xấu." },
        { t: "Please bring your ID to the front desk.", vi: "Hãy mang giấy tờ tuỳ thân đến quầy lễ tân." },
        { t: "Be sure to turn off your computers before you leave.", vi: "Nhớ tắt máy tính trước khi về." },
        { t: "Make sure you sign in at the entrance.", vi: "Hãy đăng ký ở lối vào." },
      ],
      quiz: [
        mc(["Mục đích thường nằm ở đâu?", "Where is the purpose usually found?"], ["Câu đầu", "Câu giữa", "Không có"], 0),
        fill("The flight is delayed ___ to bad weather.", "due"),
        mc(["\"Be sure to...\" báo hiệu…", "\"Be sure to...\" signals…"], ["Một yêu cầu", "Một câu hỏi", "Một lời cảm ơn"], 0),
        fill("Feel ___ to ask questions.", "free"),
      ],
    },
  },
  listen: {
    title: L("Nghe: thông báo ở sân bay", "Listening: an airport announcement"),
    body: {
      dialog: [
        { who: "A", t: "Attention, passengers on flight 208 to Seattle.", vi: "Xin quý hành khách chuyến bay 208 đi Seattle chú ý." },
        { who: "A", t: "Due to heavy fog, the flight is delayed by one hour.", vi: "Do sương mù dày, chuyến bay bị hoãn một giờ." },
        { who: "A", t: "The new departure time is four thirty.", vi: "Giờ khởi hành mới là bốn giờ ba mươi." },
        { who: "A", t: "Please head to gate fifteen after the boarding call.", vi: "Xin đi đến cổng mười lăm sau thông báo lên máy bay." },
        { who: "A", t: "Keep in mind that meal coupons are available at the service desk.", vi: "Nhớ rằng phiếu ăn có tại quầy dịch vụ." },
        { who: "A", t: "We apologize for the inconvenience.", vi: "Chúng tôi xin lỗi vì sự bất tiện." },
      ],
      quiz: [
        mc(["Vì sao chuyến bay hoãn?", "Why is the flight delayed?"], ["Heavy fog", "Engine problems", "Strike"], 0),
        mc(["Giờ khởi hành mới?", "What is the new departure time?"], ["4:30", "3:30", "5:30"], 0),
        mc(["Hành khách nên làm gì?", "What should passengers do?"], ["Head to gate fifteen after the boarding call", "Go home", "Call the airline"], 0),
        listen("The new departure time is four thirty.", ["The new departure time is four thirty.", "The new departure time is four thirteen.", "The new departure time is for thirty."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với AI: để lại tin nhắn thoại", "Talk to AI: leave a voicemail"),
    body: {
      goal: L("Nói một tin nhắn thoại ngắn để xác nhận cuộc hẹn, nêu thời gian và đề nghị gọi lại.", "Say a short voicemail to confirm an appointment, give the time, and ask for a call back."),
      mustUse: ["I'm calling to confirm", "due to", "feel free to", "keep in mind"],
      opener: { t: "You've reached the front desk of Harbor Dental. Please tell me why you are calling.", vi: "Bạn đã gọi đến quầy lễ tân Harbor Dental. Xin cho biết lý do bạn gọi." },
      sit: "support",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài tập: đọc một thông báo", "Task: give an announcement"),
    body: {
      kind: "speak",
      prompt: L("Nói một thông báo 5 câu cho nhân viên: chuyện thay đổi, lý do, thời gian mới, việc cần làm.", "Give a 5-sentence announcement to staff: the change, the reason, the new time, and what to do."),
      model: { t: "Attention, everyone. The staff meeting is moved to three o'clock due to a client visit. Please head to room two. Be sure to bring your reports. Feel free to send questions by email.", vi: "Xin mọi người chú ý. Cuộc họp nhân viên dời sang ba giờ do khách đến thăm. Xin đến phòng hai. Nhớ mang báo cáo. Cứ gửi câu hỏi qua email." },
      rubric: TASK_SPEAK,
    },
  },
  test: [
    mc(["Câu đầu của bài nói thường cho biết…", "The first line of a talk usually tells…"], ["Mục đích", "Đáp án", "Kết quả thi"], 0),
    mc(["\"due to\" nghĩa?", "What does \"due to\" mean?"], ["do, vì", "để mà", "mặc dù"], 0),
    mc(["\"effective immediately\" nghĩa?", "What does \"effective immediately\" mean?"], ["Có hiệu lực ngay", "Rất hiệu quả", "Sẽ hết hạn"], 0),
    mc(["\"Please leave a message\" xuất hiện ở…", "\"Please leave a message\" appears in…"], ["Tin nhắn thoại", "Bản tin thể thao", "Hợp đồng"], 0),
    mc(["Nên làm gì với biểu đồ trong đề?", "What to do with a chart in the question?"], ["Xem trước", "Bỏ qua", "Chỉ xem sau"], 0),
    fill("Attention, ___: the train is delayed.", "passengers"),
    fill("I'm calling to ___ your appointment.", "confirm"),
    order(["Please", "head", "to", "gate", "twelve."]),
    listen("The event is postponed due to heavy rain.", ["The event is postponed due to heavy rain.", "The event is postponed due to heavy train.", "The event is poster due to heavy rain."], 0),
    listen("Please leave a message after the tone.", ["Please leave a message after the tone.", "Please leave a message after the town.", "Please live a message after the tone."], 0),
    listen("For a limited time, all items are half price.", ["For a limited time, all items are half price.", "For a limited time, all items are half prize.", "For a limited time, all items are half rice."], 0),
    listen("Be advised that the parking lot will close at six.", ["Be advised that the parking lot will close at six.", "Be advised that the parking lot will close at sixes.", "Be advice that the parking lot will close at six."], 0),
  ],
}, "toeic", "en");
