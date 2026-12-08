/* TOPIK 2: TOPIK I 읽기 (đề tự soạn): đọc thông báo, quảng cáo, tin nhắn ngắn */
const { L, mc, fill, order, listen, unit, R_ASK } = require("./k");
module.exports = unit(2, {
  title: L("TOPIK I 읽기: thông báo và quảng cáo (chờ người bản ngữ duyệt)", "TOPIK I reading: notices and ads (awaiting native-speaker review)"),
  cando: {
    vi: ["Đọc thông báo ngắn và tìm thông tin về ngày giờ, nơi chốn, giá", "Chọn câu đúng với nội dung bài đọc", "Hiểu lối nói trang trọng ~ㅂ/습니다, ~(으)시기 바랍니다"],
    en: ["I can find dates, places and prices in a short notice", "I can choose the sentence that matches the text", "I can read formal endings ~ㅂ/습니다 and ~(으)시기 바랍니다"],
  },
  vocab: {
    title: L("Từ vựng: thông báo, quảng cáo", "Vocabulary: notices and ads"),
    words: [
      { t: "안내", vi: "thông báo, hướng dẫn", ipa: "annae", ex: "도서관 이용 안내를 읽으세요.", exVi: "Hãy đọc hướng dẫn sử dụng thư viện." },
      { t: "모집", vi: "tuyển, chiêu mộ", ipa: "mojip", ex: "한국어 수업 학생을 모집합니다.", exVi: "Tuyển học viên lớp tiếng Hàn." },
      { t: "신청", vi: "đăng ký, nộp đơn", ipa: "sincheong", ex: "인터넷으로 신청할 수 있습니다.", exVi: "Có thể đăng ký qua mạng." },
      { t: "문의", vi: "hỏi, thắc mắc", ipa: "munui", ex: "궁금한 점은 문의해 주세요.", exVi: "Có thắc mắc xin hãy hỏi." },
      { t: "무료", vi: "miễn phí", ipa: "muryo", ex: "입장료는 무료입니다.", exVi: "Vé vào cửa miễn phí." },
      { t: "휴관", vi: "đóng cửa nghỉ (thư viện, bảo tàng)", ipa: "hyugwan", ex: "월요일은 휴관입니다.", exVi: "Thứ hai nghỉ." },
      { t: "운영", vi: "vận hành, mở cửa", ipa: "unyeong", ex: "매일 아홉 시부터 운영합니다.", exVi: "Mở cửa mỗi ngày từ chín giờ." },
      { t: "접수", vi: "tiếp nhận (hồ sơ)", ipa: "jeopsu", ex: "접수는 이 층에서 합니다.", exVi: "Tiếp nhận ở tầng hai." },
      { t: "마감", vi: "hết hạn, chốt", ipa: "magam", ex: "신청 마감은 금요일입니다.", exVi: "Hạn đăng ký là thứ sáu." },
      { t: "참가", vi: "tham gia", ipa: "chamga", ex: "누구나 참가할 수 있습니다.", exVi: "Ai cũng có thể tham gia." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: văn thông báo ~(으)시기 바랍니다", "Grammar: notice style ~(으)시기 바랍니다"),
    body: {
      point: L("Đọc thông báo: ~ㅂ/습니다, ~(으)ㄹ 수 있습니다, ~(으)시기 바랍니다", "Reading notices: ~ㅂ/습니다, ~(으)ㄹ 수 있습니다, ~(으)시기 바랍니다"),
      rule: L(
        "Thông báo dùng 합쇼체: ~ㅂ/습니다 (có phụ âm cuối: 습니다; không: ㅂ니다). ~(으)ㄹ 수 있습니다 = có thể; ~(으)시기 바랍니다 = xin vui lòng (yêu cầu lịch sự). " +
        "Mốc thời gian: ~부터 ~까지 (từ ... đến ...), ~에 (vào lúc). Khi làm bài đọc: gạch dưới ngày, giờ, nơi, giá rồi đối chiếu với từng đáp án.",
        "Notices use the formal style ~ㅂ/습니다 (final consonant: 습니다; none: ㅂ니다). ~(으)ㄹ 수 있습니다 = can; ~(으)시기 바랍니다 = please (polite request). " +
        "Time markers: ~부터 ~까지 (from ... to ...), ~에 (at). In reading items, underline dates, times, places and prices, then check each option."
      ),
      examples: [
        { t: "도서관은 오전 아홉 시부터 오후 여섯 시까지 운영합니다.", vi: "Thư viện mở từ chín giờ sáng đến sáu giờ chiều." },
        { t: "신청은 인터넷으로 할 수 있습니다.", vi: "Có thể đăng ký qua mạng." },
        { t: "입구에서 번호표를 받으시기 바랍니다.", vi: "Xin vui lòng nhận số thứ tự ở lối vào." },
        { t: "이 행사는 누구나 무료로 참가합니다.", vi: "Sự kiện này ai cũng được tham gia miễn phí." },
        { t: "문의는 사무실로 전화하시기 바랍니다.", vi: "Thắc mắc xin vui lòng gọi văn phòng." },
      ],
      quiz: [
        mc(["~(으)시기 바랍니다 có nghĩa gì?", "What does ~(으)시기 바랍니다 mean?"], ["Xin vui lòng (làm gì)", "Đã làm xong", "Không được làm"], 0),
        fill("수업은 월요일___ 금요일까지입니다.", "부터", ["부터", "에서", "에게"], ["~부터 ~까지 = từ ... đến ...", "~부터 ~까지 = from ... to ..."]),
        fill("지금 인터넷으로 신청할 수 ___.", "있습니다", ["있습니다", "없어요", "있습니까"]),
        order(["안내를", "잘", "읽으시기", "바랍니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi quầy thông tin", "Listening: asking at the information desk"),
    body: {
      dialog: [
        { who: "A", t: "안녕하세요. 한국어 수업을 신청하고 싶은데요.", vi: "Xin chào. Tôi muốn đăng ký lớp tiếng Hàn." },
        { who: "B", t: "네, 신청은 이번 금요일까지입니다.", vi: "Vâng, hạn đăng ký là thứ sáu này." },
        { who: "A", t: "인터넷으로도 신청할 수 있어요?", vi: "Đăng ký qua mạng cũng được không?" },
        { who: "B", t: "네, 홈페이지에서 할 수 있습니다. 수업료는 무료예요.", vi: "Được, làm trên trang web. Học phí miễn phí." },
        { who: "A", t: "수업은 몇 시부터예요?", vi: "Lớp học bắt đầu lúc mấy giờ?" },
        { who: "B", t: "저녁 일곱 시부터 아홉 시까지입니다.", vi: "Từ bảy giờ đến chín giờ tối." },
        { who: "A", t: "그럼 오늘 접수하고 갈게요.", vi: "Vậy hôm nay tôi nộp đơn luôn." },
        { who: "B", t: "이 종이에 이름과 전화번호를 써 주세요.", vi: "Xin hãy viết tên và số điện thoại vào tờ giấy này." },
      ],
      quiz: [
        mc(["Hạn đăng ký là khi nào?", "When is the deadline?"], ["Thứ sáu này", "Thứ hai tuần sau", "Hôm nay"], 0),
        mc(["Học phí thế nào?", "What about the fee?"], ["Miễn phí", "Mười nghìn won", "Chưa biết"], 0),
        mc(["Lớp học bắt đầu lúc nào?", "When does class start?"], ["Bảy giờ tối", "Chín giờ sáng", "Sáu giờ chiều"], 0),
        listen("신청은 이번 금요일까지입니다.", ["신청은 이번 금요일까지입니다.", "신청은 이번 월요일부터입니다.", "접수는 이번 금요일까지예요."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi về lớp học", "Talk to the AI teacher: asking about a class"),
    body: {
      goal: L("Hỏi về một lớp học: hạn đăng ký, giờ học, học phí; dùng cách nói lịch sự và nhắc lại thông tin đã nghe.", "Ask about a class: deadline, hours, fee; use polite speech and repeat the information you heard."),
      mustUse: ["신청", "문의", "무료", "까지"],
      opener: { t: "안녕하세요. 한국어 수업 안내 센터입니다. 무엇을 도와 드릴까요?", vi: "Xin chào. Đây là trung tâm hướng dẫn lớp tiếng Hàn. Tôi có thể giúp gì ạ?" },
      persona: "new-friend",
      sit: "course",
      rubric: R_ASK(["Hỏi đủ hạn, giờ, phí và nhắc lại đúng", "Asks deadline, hours and fee and repeats them correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kể lại thông báo", "Task: report what the notice says"),
    body: {
      kind: "speak",
      prompt: L("Em đọc một thông báo lớp học: thứ sáu hết hạn, học từ 7 đến 9 giờ tối, miễn phí. Nói 3 đến 4 câu kể lại cho bạn.", "You read a class notice: deadline Friday, class 7 to 9 pm, free. Tell a friend in 3 to 4 sentences."),
      model: { t: "한국어 수업을 모집해요. 신청은 금요일까지 할 수 있어요. 수업은 저녁 일곱 시부터 아홉 시까지예요. 수업료는 무료예요.", vi: "Họ tuyển lớp tiếng Hàn. Có thể đăng ký đến thứ sáu. Lớp từ bảy giờ đến chín giờ tối. Học phí miễn phí." },
      rubric: R_ASK(["Nêu đúng hạn, giờ, phí", "States deadline, hours and fee correctly"]),
    },
  },
  test: [
    mc(["\"마감\" nghĩa là gì?", "What does 마감 mean?"], ["Hết hạn, chốt", "Mở đầu", "Miễn phí"], 0),
    mc(["\"휴관\" nghĩa là gì?", "What does 휴관 mean?"], ["Đóng cửa nghỉ", "Tuyển người", "Hỏi thông tin"], 0),
    mc(["\"모집\" gần nghĩa với việc nào?", "What does 모집 describe?"], ["Tuyển người tham gia", "Trả tiền", "Đóng cửa"], 0),
    mc(["Thông báo: \"월요일은 휴관입니다.\" Thứ hai thì sao?", "Notice: \"월요일은 휴관입니다.\" What about Monday?"], ["Nghỉ", "Mở cả ngày", "Giảm giá"], 0),
    mc(["Thông báo: \"참가비 무료, 접수 5월 3일까지.\" Điều nào đúng?", "Notice: \"참가비 무료, 접수 5월 3일까지.\" Which is true?"], ["Tham gia miễn phí", "Phải trả phí", "Đã hết hạn từ 5/1"], 0),
    mc(["~(으)ㄹ 수 있습니다 diễn đạt điều gì?", "What does ~(으)ㄹ 수 있습니다 express?"], ["Khả năng, có thể", "Lời cấm", "Quá khứ"], 0),
    fill("이 책은 학교 도서관에서 ___ 수 있습니다.", "빌릴", ["빌릴", "빌린", "빌려요"]),
    fill("도서관은 아홉 시___ 여섯 시까지 합니다.", "부터", ["부터", "까지", "에게"]),
    fill("누구나 ___ 참가할 수 있습니다.", "무료로", ["무료로", "휴관을", "마감이"]),
    order(["신청은", "금요일까지", "할", "수", "있습니다."]),
    listen("매일 아홉 시부터 운영합니다.", ["매일 아홉 시부터 운영합니다.", "매일 아홉 시까지 운영합니다.", "매주 아홉 시부터 운영합니다."], 0),
    listen("궁금한 점은 문의해 주세요.", ["궁금한 점은 문의해 주세요.", "궁금한 점은 신청해 주세요.", "궁금한 것은 문의했어요."], 0),
  ],
});
