/* Chương 10: Đọc tổng hợp và tóm tắt (-는 것으로 나타났다 / -는 것으로 보인다: kết quả, nhận định) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(10, {
  title: L("Đọc tổng hợp và tóm tắt", "Reading comprehension and summarising"),
  cando: {
    vi: ["Báo cáo kết quả điều tra, nhận định bằng ~는 것으로 나타났다 / ~는 것으로 보인다", "Đọc văn bản dài, tìm ý chính và tóm tắt", "Dùng từ nối trang trọng để tổng hợp thông tin"],
    en: ["I can report survey results and assessments with ~는 것으로 나타났다 / ~는 것으로 보인다", "I can read long texts, find the main idea and summarise", "I can use formal connectives to synthesise information"],
  },
  vocab: {
    title: L("Từ vựng: tóm tắt và số liệu", "Vocabulary: summarising and data"),
    words: [
      { t: "요약", vi: "tóm tắt", ipa: "yoyak", ex: "글의 내용을 세 문장으로 요약하십시오.", exVi: "Hãy tóm tắt nội dung bài trong ba câu." },
      { t: "핵심", vi: "cốt lõi, trọng tâm", ipa: "haeksim", ex: "이 글의 핵심은 균형 있는 태도이다.", exVi: "Cốt lõi của bài là thái độ cân bằng." },
      { t: "주장", vi: "luận điểm, khẳng định", ipa: "jujang", ex: "필자는 교육 개혁이 필요하다고 주장한다.", exVi: "Tác giả cho rằng cần cải cách giáo dục." },
      { t: "근거", vi: "căn cứ, luận cứ", ipa: "geungeo", ex: "주장에는 구체적인 근거가 있어야 한다.", exVi: "Luận điểm phải có căn cứ cụ thể." },
      { t: "응답자", vi: "người trả lời khảo sát", ipa: "eungdapja", ex: "응답자의 육십 퍼센트가 찬성했다.", exVi: "Sáu mươi phần trăm người trả lời tán thành." },
      { t: "조사", vi: "điều tra, khảo sát", ipa: "josa", ex: "조사 결과가 오늘 발표되었다.", exVi: "Kết quả khảo sát được công bố hôm nay." },
      { t: "분석", vi: "phân tích", ipa: "bunseok", ex: "자료를 분석한 결과 증가세가 뚜렷했다.", exVi: "Phân tích số liệu thì thấy xu hướng tăng rõ." },
      { t: "추세", vi: "xu hướng", ipa: "chuse", ex: "출생률은 감소 추세에 있다.", exVi: "Tỉ lệ sinh đang có xu hướng giảm." },
      { t: "종합하다", vi: "tổng hợp", ipa: "jonghaphada", ex: "여러 의견을 종합하면 찬성이 많다.", exVi: "Tổng hợp nhiều ý kiến thì tán thành chiếm nhiều." },
      { t: "결론", vi: "kết luận", ipa: "gyeolron", ex: "결론부터 말씀드리겠습니다.", exVi: "Tôi xin nói kết luận trước." },
      { t: "전망", vi: "triển vọng, dự báo", ipa: "jeonmang", ex: "내년 경제 전망은 밝지 않다.", exVi: "Dự báo kinh tế năm sau không sáng sủa." },
      { t: "시사하다", vi: "gợi ý, hàm ý", ipa: "sisahada", ex: "이 결과는 정책 변화의 필요성을 시사한다.", exVi: "Kết quả này gợi ý sự cần thiết thay đổi chính sách." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~는 것으로 나타났다 / ~는 것으로 보인다", "Grammar: ~는 것으로 나타났다 / ~는 것으로 보인다"),
    body: {
      point: L("Báo cáo kết quả và nhận định: ~(으)ㄴ/는 것으로", "Reporting results and assessments: ~(으)ㄴ/는 것으로"),
      rule: L(
        "Dùng trong báo chí, báo cáo. ~는 것으로 나타났다 / 조사되었다: 'kết quả cho thấy' (dựa trên điều tra, số liệu). ~는 것으로 보인다 / 판단된다: 'có vẻ là, được nhận định là'. " +
        "Hình thức: động từ ~는 것으로 (hiện tại), ~(으)ㄴ 것으로 (quá khứ), tính từ ~(으)ㄴ 것으로, danh từ ~인 것으로. Không dùng 나타내었다 (ngoại động từ); đúng là 나타났다 (tự động từ).",
        "Used in news and reports. ~는 것으로 나타났다/조사되었다: 'results show that' (based on data). ~는 것으로 보인다: 'it appears that'. " +
        "Forms: verb ~는 것으로, past ~(으)ㄴ 것으로, adjective ~(으)ㄴ 것으로, noun ~인 것으로. Use 나타났다 (intransitive), not 나타냈다."
      ),
      examples: [
        { t: "조사 결과 청소년의 절반이 휴대폰을 세 시간 이상 사용하는 것으로 나타났다.", vi: "Khảo sát cho thấy một nửa thanh thiếu niên dùng điện thoại từ ba giờ trở lên." },
        { t: "새 정책은 효과가 있는 것으로 보인다.", vi: "Chính sách mới có vẻ có hiệu quả." },
        { t: "응답자의 육십 퍼센트가 찬성한 것으로 조사되었다.", vi: "Điều tra cho thấy 60% người trả lời tán thành." },
        { t: "분석 결과 출생률은 감소 추세인 것으로 나타났다.", vi: "Phân tích cho thấy tỉ lệ sinh đang có xu hướng giảm." },
        { t: "내년에는 경기가 회복될 것으로 전망된다.", vi: "Dự báo năm sau kinh tế sẽ phục hồi." },
      ],
      quiz: [
        fill("조사 결과 응답자의 절반이 찬성하는 것으로 ___.", "나타났다", ["나타났다", "나타냈다", "나타내었다"], ["나타나다 là tự động từ: 나타났다.", "나타나다 is intransitive: 나타났다."]),
        fill("이 방법은 효과적인 것으로 ___.", "보인다", ["보인다", "보이다", "보이는다"]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["응답자의 육십 퍼센트가 찬성한 것으로 조사되었다.", "응답자의 육십 퍼센트가 찬성하는 것으로 조사했다.", "응답자의 육십 퍼센트가 찬성한 것으로 조사되어라."], 0),
        order(["조사", "결과", "절반이", "찬성하는", "것으로", "나타났다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kết quả khảo sát", "Listening: survey results"),
    body: {
      dialog: [
        { who: "A", t: "이번 조사 결과를 한번 요약해 주시겠습니까?", vi: "Anh/chị tóm tắt giúp kết quả khảo sát lần này được không?" },
        { who: "B", t: "응답자의 육십 퍼센트가 새 정책에 찬성하는 것으로 나타났습니다.", vi: "Kết quả cho thấy 60% người trả lời tán thành chính sách mới." },
        { who: "A", t: "반대 의견은 어떻습니까?", vi: "Còn ý kiến phản đối thì sao?" },
        { who: "B", t: "삼십 퍼센트 정도이고, 나머지는 판단을 유보했습니다.", vi: "Khoảng 30%, phần còn lại chưa quyết." },
        { who: "A", t: "추세를 보면 앞으로 찬성이 더 늘어날까요?", vi: "Nhìn xu hướng thì tán thành sẽ tăng thêm không?" },
        { who: "B", t: "그럴 것으로 보입니다. 다만 근거가 더 필요합니다.", vi: "Có vẻ sẽ vậy. Tuy nhiên cần thêm căn cứ." },
        { who: "A", t: "그럼 결론은 어떻게 정리할까요?", vi: "Vậy kết luận ta chốt thế nào?" },
        { who: "B", t: "종합하면, 정책은 대체로 지지를 받는 것으로 판단됩니다.", vi: "Tổng hợp lại, chính sách nhìn chung được ủng hộ." },
      ],
      quiz: [
        mc(["Bao nhiêu phần trăm tán thành?", "What percentage agreed?"], ["60%", "30%", "90%"], 0),
        mc(["Cần thêm điều gì?", "What is still needed?"], ["Căn cứ", "Tiền", "Người"], 0),
        listen("응답자의 육십 퍼센트가 새 정책에 찬성하는 것으로 나타났습니다.", ["응답자의 육십 퍼센트가 새 정책에 찬성하는 것으로 나타났습니다.", "응답자의 삼십 퍼센트가 새 정책에 반대하는 것으로 나타났습니다.", "응답자의 육십 퍼센트가 새 정책을 모르는 것으로 나타났습니다."], 0),
        mc(["Kết luận chung là gì?", "What is the overall conclusion?"], ["Chính sách nhìn chung được ủng hộ", "Chính sách bị bác bỏ", "Chưa ai biết"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tóm tắt một bài đọc", "Talk to the AI teacher: summarise a text"),
    body: {
      goal: L("Tóm tắt một bài báo hoặc khảo sát, báo cáo kết quả bằng ~는 것으로 나타났다.", "Summarise an article or survey and report results with ~는 것으로 나타났다."),
      mustUse: ["것으로 나타났다", "요약", "결론", "종합"],
      opener: { t: "안녕하세요. 최근에 읽은 기사나 조사 결과가 있으면 간단히 요약해 주시겠습니까?", vi: "Xin chào. Nếu gần đây bạn đọc một bài báo hay khảo sát, hãy tóm tắt ngắn gọn nhé." },
      persona: "new-friend",
      sit: "debate",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~는 것으로 나타났다 đúng", "Uses ~는 것으로 나타났다 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: tóm tắt kết quả khảo sát", "Task: summarise survey results"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu bằng thể 한다체: tóm tắt một kết quả khảo sát tự nghĩ ra, dùng ~는 것으로 나타났다 và ~는 것으로 보인다, kết bằng một câu kết luận.", "Write 4 to 5 sentences in 한다체 summarising an invented survey, using ~는 것으로 나타났다 and ~는 것으로 보인다, ending with a conclusion."),
      model: { t: "조사 결과 대학생의 칠십 퍼센트가 하루 두 시간 이상 SNS를 사용하는 것으로 나타났다. 이용 시간은 해마다 늘어나는 추세인 것으로 보인다. 종합하면 SNS 이용을 돕는 교육이 필요하다.", vi: "Khảo sát cho thấy 70% sinh viên dùng SNS từ hai giờ mỗi ngày. Thời gian sử dụng có vẻ tăng mỗi năm. Tóm lại cần giáo dục hỗ trợ việc dùng SNS." },
      rubric: R(["Tóm tắt có cấu trúc, có kết luận", "Structured summary with a conclusion"], ["Dùng ~는 것으로 나타났다 đúng", "Uses ~는 것으로 나타났다 correctly"]),
    },
  },
  test: [
    mc(["\"요약\" nghĩa là gì?", "What does 요약 mean?"], ["Tóm tắt", "Dịch", "Sao chép"], 0),
    mc(["\"근거\" nghĩa là gì?", "What does 근거 mean?"], ["Căn cứ", "Kết quả", "Câu hỏi"], 0),
    mc(["\"추세\" nghĩa là gì?", "What does 추세 mean?"], ["Xu hướng", "Trình tự", "Lý do"], 0),
    mc(["\"종합하다\" nghĩa là gì?", "What does 종합하다 mean?"], ["Tổng hợp", "Phân tán", "Bỏ qua"], 0),
    fill("조사 결과 절반이 찬성하는 것으로 ___.", "나타났다", ["나타났다", "나타냈다", "나타내었다"]),
    fill("새 정책은 효과가 있는 것으로 ___.", "보인다", ["보인다", "보이다", "보이는다"]),
    fill("이 문제는 심각___ 것으로 보인다.", "한", ["한", "하는", "할"]),
    fill("내년에는 경기가 회복될 것으로 ___.", "전망된다", ["전망된다", "전망되다", "전망되는다"]),
    order(["분석", "결과", "증가", "추세인", "것으로", "나타났다."]),
    order(["종합하면", "정책은", "지지를", "받는", "것으로", "판단된다."]),
    listen("출생률은 감소 추세에 있다.", ["출생률은 감소 추세에 있다.", "출생률은 증가 추세에 있다.", "사망률은 감소 추세에 있다."], 0),
    listen("이 결과는 정책 변화의 필요성을 시사한다.", ["이 결과는 정책 변화의 필요성을 시사한다.", "이 결과는 정책 변화의 불필요성을 시사한다.", "이 결과는 정책 변화의 어려움을 설명한다."], 0),
  ],
});
