/* Chương 8: Từ vựng chuyên ngành (~에 의거하여 / ~에 비추어 / ~에 한하여: căn cứ vào, soi theo, chỉ giới hạn ở) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(8, {
  title: L("Từ vựng chuyên ngành", "Specialist vocabulary"),
  cando: {
    vi: ["Dùng từ vựng luật, y, kinh tế, công nghệ trong văn bản và hội thoại chuyên môn", "Dùng ~에 의거하여, ~에 비추어, ~에 한하여 trong văn bản trang trọng", "Giải thích một khái niệm chuyên ngành cho người ngoài ngành"],
    en: ["I can use legal, medical, economic and technical vocabulary in professional texts and talk", "I can use ~에 의거하여, ~에 비추어 and ~에 한하여 in formal writing", "I can explain a specialist concept to a non-specialist"],
  },
  vocab: {
    title: L("Từ vựng: luật, y, kinh tế, công nghệ", "Vocabulary: law, medicine, economics, technology"),
    words: [
      { t: "판결", vi: "phán quyết, bản án", ipa: "pangyeol", ex: "법원은 원고에게 유리한 판결을 내렸다.", exVi: "Toà án đã đưa ra phán quyết có lợi cho nguyên đơn." },
      { t: "소송", vi: "kiện tụng, vụ kiện", ipa: "songsong", ex: "두 회사는 특허를 둘러싸고 소송을 벌였다.", exVi: "Hai công ty kiện nhau xung quanh bằng sáng chế." },
      { t: "계약서", vi: "bản hợp đồng", ipa: "gyeyakseo", ex: "서명하기 전에 계약서를 꼼꼼히 읽어야 한다.", exVi: "Trước khi ký phải đọc kỹ bản hợp đồng." },
      { t: "진단", vi: "chẩn đoán", ipa: "jindan", ex: "의사는 정밀 검사 후에야 정확한 진단을 내릴 수 있다고 했다.", exVi: "Bác sĩ nói chỉ sau khi xét nghiệm kỹ mới có thể chẩn đoán chính xác." },
      { t: "처방", vi: "kê đơn, đơn thuốc", ipa: "cheobang", ex: "약은 의사의 처방이 있어야 살 수 있다.", exVi: "Thuốc này phải có đơn của bác sĩ mới mua được." },
      { t: "증상", vi: "triệu chứng", ipa: "jeungsang", ex: "증상이 심해지면 바로 병원에 가세요.", exVi: "Nếu triệu chứng nặng hơn thì hãy đến bệnh viện ngay." },
      { t: "금리", vi: "lãi suất", ipa: "geumni", ex: "중앙은행이 금리를 올리자 대출 이자 부담이 커졌다.", exVi: "Khi ngân hàng trung ương tăng lãi suất, gánh nặng lãi vay lớn thêm." },
      { t: "물가", vi: "vật giá", ipa: "mulga", ex: "물가가 오르면서 서민들의 생활이 어려워졌다.", exVi: "Vật giá tăng khiến đời sống của người dân khó khăn hơn." },
      { t: "예산", vi: "ngân sách, dự toán", ipa: "yesan", ex: "내년 예산안은 국회에서 심의를 받는다.", exVi: "Dự thảo ngân sách năm sau sẽ được Quốc hội thẩm định." },
      { t: "알고리즘", vi: "thuật toán", ipa: "algorijeum", ex: "추천 알고리즘이 사용자의 취향을 분석한다.", exVi: "Thuật toán gợi ý phân tích sở thích của người dùng." },
      { t: "특허", vi: "bằng sáng chế", ipa: "teukheo", ex: "그 기술은 이미 특허를 받았다.", exVi: "Công nghệ đó đã được cấp bằng sáng chế." },
      { t: "임상시험", vi: "thử nghiệm lâm sàng", ipa: "imsangsiheom", ex: "신약은 임상시험을 통과해야 판매할 수 있다.", exVi: "Thuốc mới phải vượt qua thử nghiệm lâm sàng mới được bán." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~에 의거하여, ~에 비추어, ~에 한하여", "Grammar: ~에 의거하여, ~에 비추어, ~에 한하여"),
    body: {
      point: L("Căn cứ vào, soi theo, chỉ giới hạn ở", "On the basis of, in light of, limited to"),
      rule: L(
        "N + 에 의거하여 (의거해): 'căn cứ vào, theo', dùng với luật, quy định, tài liệu: 법에 의거하여 처리하다. Dạng định ngữ: 에 의거한 + N. " +
        "N + 에 비추어 (비추어 보면): 'soi theo, xét trong ánh sáng của', đem sự việc đối chiếu với tiêu chuẩn, tiền lệ hay kinh nghiệm: 판례에 비추어 판단하다. " +
        "N + 에 한하여 (한해): 'chỉ giới hạn ở, chỉ áp dụng cho', nêu phạm vi: 미성년자에 한하여 허용한다. Dạng định ngữ: 에 한한 + N. " +
        "Cả ba là văn viết, văn bản pháp luật hay hành chính, không dùng trong hội thoại thân mật.",
        "N + 에 의거하여: 'on the basis of, in accordance with', used with laws, rules, documents: 법에 의거하여 처리하다. Modifier: 에 의거한 + N. " +
        "N + 에 비추어: 'in light of', checking a matter against a standard, precedent or experience: 판례에 비추어 판단하다. " +
        "N + 에 한하여: 'limited to, applies only to', stating scope: 미성년자에 한하여 허용한다. Modifier: 에 한한 + N. " +
        "All three are written, legal or administrative style, not casual speech."
      ),
      examples: [
        { t: "이 사건은 형법 제250조에 의거하여 처리되었다.", vi: "Vụ việc này đã được xử lý căn cứ theo Điều 250 Bộ luật Hình sự." },
        { t: "과거의 판례에 비추어 보면 원고의 주장은 받아들여지기 어렵다.", vi: "Soi theo các án lệ trước đây, lời khẳng định của nguyên đơn khó được chấp nhận." },
        { t: "이 약은 의사의 처방을 받은 환자에 한하여 구입할 수 있다.", vi: "Thuốc này chỉ những bệnh nhân có đơn của bác sĩ mới mua được." },
        { t: "계약서에 명시된 조건에 의거하여 위약금이 부과된다.", vi: "Tiền phạt vi phạm được tính căn cứ theo các điều kiện ghi trong hợp đồng." },
        { t: "현재의 물가 상승률에 비추어 금리 인상은 불가피해 보인다.", vi: "Xét theo mức tăng vật giá hiện nay, việc tăng lãi suất có vẻ không tránh khỏi." },
      ],
      quiz: [
        fill("이 사건은 관련 법규___ 처리되었다.", "에 의거하여", ["에 의거하여", "에 한하여", "에 비추어서만"], ["Căn cứ vào luật: 법규에 의거하여.", "Based on the regulations: 법규에 의거하여."]),
        fill("이 혜택은 만 65세 이상 노인___ 제공됩니다.", "에 한하여", ["에 한하여", "에 의거하여", "에 비추어"], ["Nêu phạm vi chỉ áp dụng: 에 한하여.", "Stating a limited scope: 에 한하여."]),
        mc(["Cách nói nào dùng để 'đối chiếu với tiền lệ'?", "Which expression is used to 'weigh something against precedent'?"], ["판례에 비추어", "판례에 한하여", "판례를 위하여"], 0),
        order(["규정에", "의거하여", "환불", "절차를", "진행합니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tư vấn pháp lý và y tế", "Listening: legal and medical consultation"),
    body: {
      dialog: [
        { who: "A", t: "변호사님, 이번 소송에서 이길 수 있을까요?", vi: "Luật sư, vụ kiện lần này liệu tôi có thắng được không?" },
        { who: "B", t: "계약서에 의거하여 보면 귀사에 유리합니다. 다만 과거 판례에 비추어 보면 안심할 수는 없어요.", vi: "Nếu xét theo hợp đồng thì có lợi cho quý công ty. Có điều soi theo các án lệ trước đây thì chưa thể yên tâm." },
        { who: "A", t: "특허 문제도 걸려 있는데요.", vi: "Còn vấn đề bằng sáng chế cũng liên quan nữa." },
        { who: "B", t: "그 부분은 등록된 항목에 한하여 보호받습니다.", vi: "Phần đó chỉ được bảo hộ đối với những hạng mục đã đăng ký." },
        { who: "A", t: "알겠습니다. 그럼 판결은 언제쯤 나오나요?", vi: "Tôi hiểu rồi. Vậy khi nào có phán quyết?" },
        { who: "B", t: "보통 석 달 정도 걸립니다. 증거 자료를 서둘러 준비해 주세요.", vi: "Thường mất khoảng ba tháng. Xin hãy chuẩn bị tài liệu chứng cứ sớm." },
        { who: "A", t: "네, 이번 주 안에 보내 드리겠습니다.", vi: "Vâng, trong tuần này tôi sẽ gửi cho luật sư." },
        { who: "B", t: "좋습니다. 그럼 그때 다시 상의하죠.", vi: "Tốt. Vậy khi đó chúng ta bàn lại." },
      ],
      quiz: [
        mc(["Theo hợp đồng thì ai có lợi?", "According to the contract, who is better off?"], ["Công ty của người hỏi", "Phía đối phương", "Không bên nào"], 0),
        mc(["Bằng sáng chế được bảo hộ ở phạm vi nào?", "What scope of the patent is protected?"], ["Chỉ các hạng mục đã đăng ký", "Mọi hạng mục", "Không hạng mục nào"], 0),
        listen("과거 판례에 비추어 보면 안심할 수는 없어요.", ["과거 판례에 비추어 보면 안심할 수는 없어요.", "과거 판례에 비추어 보면 안심해도 좋아요.", "미래 판례에 비추어 보면 안심할 수는 없어요."], 0),
        mc(["Người hỏi cần làm gì trong tuần này?", "What must the client do this week?"], ["Gửi tài liệu chứng cứ", "Ký hợp đồng mới", "Đến toà án"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giải thích một khái niệm chuyên ngành", "Talk to the AI teacher: explaining a specialist concept"),
    body: {
      goal: L("Giải thích một khái niệm trong ngành bạn quan tâm (luật, y, kinh tế, công nghệ) cho người ngoài ngành, dùng ~에 의거하여, ~에 비추어, ~에 한하여.", "Explain a concept from a field you care about (law, medicine, economics, tech) to a non-specialist, using ~에 의거하여, ~에 비추어, ~에 한하여."),
      mustUse: ["에 의거하여", "에 비추어", "에 한하여", "금리"],
      opener: { t: "안녕하세요. 오늘은 전문 분야의 용어를 쉽게 설명해 보는 연습을 해요. 어떤 분야의 개념을 설명해 볼래요?", vi: "Xin chào. Hôm nay mình luyện giải thích thuật ngữ chuyên ngành một cách dễ hiểu nhé. Bạn muốn giải thích khái niệm của lĩnh vực nào?" },
      persona: "new-friend",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~에 의거하여, ~에 비추어, ~에 한하여 đúng văn phong", "Uses ~에 의거하여, ~에 비추어, ~에 한하여 in the right register"]),
    },
  },
  task: {
    title: L("Bài tập: một thông báo hay nhận định chuyên ngành", "Task: a specialist notice or assessment"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu như một thông báo hoặc nhận định chuyên môn (luật, y tế hay kinh tế), dùng ~에 의거하여, ~에 비추어, ~에 한하여.", "Write 4 to 5 sentences like a professional notice or assessment (law, medicine or economics), using ~에 의거하여, ~에 비추어, ~에 한하여."),
      model: { t: "본 계약은 관련 법령에 의거하여 체결되었습니다. 위약금은 계약서에 명시된 경우에 한하여 부과됩니다. 최근의 물가 상승률에 비추어 보면 금리 인상은 불가피합니다. 이에 따라 대출 이자 부담도 한동안 커질 것으로 예상됩니다.", vi: "Hợp đồng này được ký kết căn cứ theo pháp luật liên quan. Tiền phạt vi phạm chỉ được áp dụng trong những trường hợp ghi rõ trong hợp đồng. Soi theo mức tăng vật giá gần đây thì việc tăng lãi suất là không tránh khỏi. Vì vậy dự kiến gánh nặng lãi vay cũng sẽ lớn thêm một thời gian." },
      rubric: R(["Dùng đúng từ vựng chuyên ngành", "Uses specialist vocabulary correctly"], ["Dùng ~에 의거하여, ~에 비추어, ~에 한하여 đúng", "Uses ~에 의거하여, ~에 비추어, ~에 한하여 correctly"]),
    },
  },
  test: [
    mc(["\"처방\" nghĩa là gì?", "What does 처방 mean?"], ["Kê đơn, đơn thuốc", "Phán quyết", "Lãi suất"], 0),
    mc(["\"금리\" nghĩa là gì?", "What does 금리 mean?"], ["Lãi suất", "Vật giá", "Ngân sách"], 0),
    mc(["\"임상시험\" nghĩa là gì?", "What does 임상시험 mean?"], ["Thử nghiệm lâm sàng", "Bằng sáng chế", "Triệu chứng"], 0),
    mc(["\"특허\" nghĩa là gì?", "What does 특허 mean?"], ["Bằng sáng chế", "Bản hợp đồng", "Thuật toán"], 0),
    fill("이 사건은 민법 제10조___ 처리되었다.", "에 의거하여", ["에 의거하여", "에 한하여", "에 반하여"]),
    fill("이 혜택은 신청자___ 제공됩니다.", "에 한하여", ["에 한하여", "에 의거하여", "에 비추어"]),
    fill("과거의 사례___ 보면 이번 결정은 타당하다.", "에 비추어", ["에 비추어", "에 한하여", "에 의거하여"]),
    fill("법에 ___ 절차를 진행합니다.", "의거하여", ["의거하여", "반하여", "한하여"]),
    order(["판례에", "비추어", "원고의", "주장은", "받아들여지기 어렵다."]),
    order(["처방을", "받은", "환자에", "한하여", "구입할 수 있다."]),
    listen("계약서에 의거하여 위약금이 부과된다.", ["계약서에 의거하여 위약금이 부과된다.", "계약서에 한하여 위약금이 면제된다.", "계약서에 의거하여 위약금이 면제된다."], 0),
    listen("현재의 물가에 비추어 금리 인상은 불가피하다.", ["현재의 물가에 비추어 금리 인상은 불가피하다.", "현재의 물가에 비추어 금리 인하는 불가피하다.", "현재의 물가에 한하여 금리 인상은 불가피하다."], 0),
  ],
});
