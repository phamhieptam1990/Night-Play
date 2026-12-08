/* Chương 1: Xin việc và phỏng vấn (다고 하다: dẫn lời gián tiếp, câu kể) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(1, {
  title: L("Xin việc và phỏng vấn", "Job hunting and interviews"),
  cando: {
    vi: ["Thuật lại lời người khác bằng ~다고 하다", "Nói về hồ sơ, điểm mạnh, điểm yếu và kết quả tuyển dụng", "Kể lại một buổi phỏng vấn"],
    en: ["I can report what others said with ~다고 하다", "I can talk about CVs, strengths, weaknesses and hiring results", "I can retell an interview"],
  },
  vocab: {
    title: L("Từ vựng: tìm việc", "Vocabulary: job hunting"),
    words: [
      { t: "이력서", vi: "sơ yếu lý lịch, CV", ipa: "ireokseo", ex: "이력서에 사진을 붙여요.", exVi: "Mình dán ảnh vào sơ yếu lý lịch." },
      { t: "자기소개서", vi: "bản tự giới thiệu (khi xin việc)", ipa: "jagisogaeseo", ex: "자기소개서를 세 번 고쳐 썼어요.", exVi: "Mình đã sửa bản tự giới thiệu ba lần." },
      { t: "자격증", vi: "chứng chỉ", ipa: "jagyeokjeung", ex: "저는 영어 자격증이 있어요.", exVi: "Mình có chứng chỉ tiếng Anh." },
      { t: "채용", vi: "tuyển dụng", ipa: "chaeyong", ex: "이 회사는 올해 사람을 채용해요.", exVi: "Công ty này năm nay tuyển người." },
      { t: "신입 사원", vi: "nhân viên mới", ipa: "sinip sawon", ex: "신입 사원은 일을 많이 배워요.", exVi: "Nhân viên mới học được nhiều việc." },
      { t: "면접관", vi: "người phỏng vấn", ipa: "myeonjeopgwan", ex: "면접관이 질문을 세 개 했어요.", exVi: "Người phỏng vấn đã hỏi ba câu." },
      { t: "장점", vi: "điểm mạnh", ipa: "jangjeom", ex: "제 장점은 성실한 거예요.", exVi: "Điểm mạnh của mình là chăm chỉ." },
      { t: "단점", vi: "điểm yếu", ipa: "danjeom", ex: "제 단점은 너무 긴장하는 거예요.", exVi: "Điểm yếu của mình là hay quá hồi hộp." },
      { t: "합격해요", vi: "đỗ, trúng tuyển", ipa: "hapgyeokaeyo", ex: "열심히 준비하면 합격해요.", exVi: "Chuẩn bị chăm chỉ thì sẽ đỗ." },
      { t: "인턴", vi: "thực tập sinh", ipa: "inteon", ex: "방학에 회사에서 인턴을 해요.", exVi: "Kỳ nghỉ mình làm thực tập ở công ty." },
      { t: "연봉", vi: "lương năm", ipa: "yeonbong", ex: "이 회사는 연봉이 높아요.", exVi: "Công ty này lương năm cao." },
      { t: "연락해요", vi: "liên lạc", ipa: "yeollakaeyo", ex: "합격하면 회사에서 연락해요.", exVi: "Nếu đỗ thì công ty sẽ liên lạc." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~다고 하다 (câu kể)", "Grammar: ~다고 하다 (statements)"),
    body: {
      point: L("Thuật lại lời người khác: ~다고 하다", "Reporting what someone said: ~다고 하다"),
      rule: L(
        "Động từ + ㄴ/는다고 하다: 가다 → 간다고 해요, 먹다 → 먹는다고 해요. Tính từ + 다고 하다: 바쁘다 → 바쁘다고 해요. Danh từ + (이)라고 하다: 학생이라고 해요. " +
        "Quá khứ: 았/었다고 하다 (했다고 했어요). Tương lai: (으)ㄹ 거라고 하다. ~대요 (đã học ở B1) chính là dạng rút gọn của ~다고 해요; dạng đầy đủ dùng khi viết và khi nói trang trọng.",
        "Verb + ㄴ/는다고 하다: 가다 → 간다고 해요, 먹다 → 먹는다고 해요. Adjective + 다고 하다: 바쁘다 → 바쁘다고 해요. Noun + (이)라고 하다: 학생이라고 해요. " +
        "Past: 았/었다고 하다. Future: (으)ㄹ 거라고 하다. ~대요 (B1) is the contracted form of ~다고 해요; the full form is used in writing and formal speech."
      ),
      examples: [
        { t: "면접관이 저한테 성실하다고 했어요.", vi: "Người phỏng vấn nói mình chăm chỉ." },
        { t: "지은 씨는 내일 면접을 본다고 해요.", vi: "Ji-eun nói ngày mai bạn ấy đi phỏng vấn." },
        { t: "란이 이 회사에 지원했다고 했어요.", vi: "Lan nói bạn ấy đã nộp đơn vào công ty này." },
        { t: "지우 씨는 지금 인턴이라고 했어요.", vi: "Ji-u nói hiện giờ bạn ấy là thực tập sinh." },
        { t: "회사에서 다음 주에 연락할 거라고 했어요.", vi: "Công ty nói tuần sau sẽ liên lạc." },
      ],
      quiz: [
        fill("지은 씨가 내일 면접을 ___ 해요.", "본다고", ["본다고", "보다고", "봤다고"], ["Động từ 보다 + ㄴ다고: 본다고.", "Verb 보다 + ㄴ다고: 본다고."]),
        fill("민수 씨는 대학생___ 했어요.", "이라고", ["이라고", "라고", "이다고"]),
        mc(["Chọn dạng đúng của 먹다 + 다고 하다.", "Choose the correct form of 먹다 + 다고 하다."], ["먹는다고 해요", "먹다고 해요", "먹은다고 해요"], 0),
        order(["회사에서", "다음 주에", "연락할", "거라고", "했어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kết quả phỏng vấn", "Listening: after the interview"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 어제 면접은 어땠어요?", vi: "Ji-eun, phỏng vấn hôm qua thế nào?" },
        { who: "B", t: "면접관이 제 이력서가 좋다고 했어요.", vi: "Người phỏng vấn nói sơ yếu lý lịch của mình tốt." },
        { who: "A", t: "와, 잘됐네요. 자기소개서도 잘 썼다고 했어요?", vi: "Ồ, hay quá. Họ có nói bản tự giới thiệu cũng viết tốt không?" },
        { who: "B", t: "네, 하지만 경험이 적다고 했어요.", vi: "Có, nhưng họ nói kinh nghiệm còn ít." },
        { who: "A", t: "그럼 결과는 언제 알 수 있어요?", vi: "Vậy khi nào biết kết quả?" },
        { who: "B", t: "회사에서 다음 주에 연락할 거라고 했어요.", vi: "Công ty nói tuần sau sẽ liên lạc." },
        { who: "A", t: "연봉도 알려 줬어요?", vi: "Họ có cho biết cả lương năm không?" },
        { who: "B", t: "네, 신입 사원은 연봉이 삼천만 원이라고 해요.", vi: "Có, họ nói nhân viên mới lương năm ba mươi triệu won." },
      ],
      quiz: [
        mc(["Người phỏng vấn nhận xét gì về sơ yếu lý lịch?", "What did the interviewer say about the CV?"], ["Tốt", "Quá dài", "Thiếu ảnh"], 0),
        mc(["Công ty nói khi nào sẽ liên lạc?", "When will the company contact her?"], ["Tuần sau", "Ngày mai", "Tháng sau"], 0),
        listen("회사에서 다음 주에 연락할 거라고 했어요.", ["회사에서 다음 주에 연락할 거라고 했어요.", "회사에서 내일 연락한다고 했어요.", "회사에서 다음 달에 연락했다고 했어요."], 0),
        mc(["Lương năm của nhân viên mới là bao nhiêu?", "What is the yearly salary of a new employee?"], ["Ba mươi triệu won", "Ba triệu won", "Ba trăm triệu won"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể lại buổi phỏng vấn", "Talk to the AI teacher: retell an interview"),
    body: {
      goal: L("Kể lại cho giáo viên nghe người phỏng vấn đã nói gì, bằng ~다고 했어요.", "Tell the teacher what the interviewer said, using ~다고 했어요."),
      mustUse: ["다고 했어요", "면접", "이력서", "합격"],
      opener: { t: "안녕하세요. 어제 면접을 봤다고 들었어요. 면접관이 뭐라고 했어요?", vi: "Xin chào. Mình nghe nói hôm qua bạn đi phỏng vấn. Người phỏng vấn đã nói gì?" },
      persona: "new-friend",
      sit: "interview",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~다고 하다 đúng", "Uses ~다고 하다 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: thuật lại lời người phỏng vấn", "Task: report the interviewer's words"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: người phỏng vấn (hoặc một người bạn) đã nói gì với em, dùng ~다고 했어요 và ~(이)라고 했어요.", "Say 3 to 4 sentences: what the interviewer (or a friend) told you, using ~다고 했어요 and ~(이)라고 했어요."),
      model: { t: "면접관이 제 이력서가 좋다고 했어요. 그리고 신입 사원은 연봉이 삼천만 원이라고 했어요. 회사에서 다음 주에 연락할 거라고 했어요.", vi: "Người phỏng vấn nói sơ yếu lý lịch của mình tốt. Họ còn nói nhân viên mới lương năm ba mươi triệu won. Công ty nói tuần sau sẽ liên lạc." },
      rubric: R(["Thuật lại được lời người khác", "Reports what others said"], ["Dùng ~다고 하다 đúng", "Uses ~다고 하다 correctly"]),
    },
  },
  test: [
    mc(["\"이력서\" nghĩa là gì?", "What does 이력서 mean?"], ["Sơ yếu lý lịch", "Chứng chỉ", "Lương năm"], 0),
    mc(["\"단점\" nghĩa là gì?", "What does 단점 mean?"], ["Điểm yếu", "Điểm mạnh", "Người phỏng vấn"], 0),
    mc(["\"채용\" nghĩa là gì?", "What does 채용 mean?"], ["Tuyển dụng", "Thực tập", "Liên lạc"], 0),
    mc(["\"합격해요\" nghĩa là gì?", "What does 합격해요 mean?"], ["Đỗ, trúng tuyển", "Nộp đơn", "Nghỉ việc"], 0),
    fill("저는 대학생___ 했어요.", "이라고", ["이라고", "라고", "다고"]),
    fill("민수 씨는 내일 면접을 ___ 해요.", "본다고", ["본다고", "보다고", "봤다고"]),
    fill("지은 씨가 바쁘___ 했어요.", "다고", ["다고", "ㄴ다고", "는다고"], ["Tính từ + 다고: 바쁘다고.", "Adjective + 다고: 바쁘다고."]),
    fill("지우 씨는 어제 면접을 ___ 했어요.", "봤다고", ["봤다고", "본다고", "보다고"]),
    order(["면접관이", "장점이", "많다고", "했어요."]),
    order(["지은 씨는", "합격했다고", "해요."]),
    listen("면접관이 저한테 성실하다고 했어요.", ["면접관이 저한테 성실하다고 했어요.", "면접관이 저한테 연락한다고 했어요.", "사장님이 저한테 친절하다고 했어요."], 0),
    listen("지우 씨는 지금 인턴이라고 했어요.", ["지우 씨는 지금 학생이라고 했어요.", "지우 씨는 지금 인턴이라고 했어요.", "지우 씨는 내일 인턴이라고 했어요."], 1),
  ],
});
