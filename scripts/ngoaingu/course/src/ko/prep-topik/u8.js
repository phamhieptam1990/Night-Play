/* TOPIK 8: TOPIK II 쓰기 문항 54 (đề tự soạn): bài nghị luận nêu ý kiến 600–700 chữ bằng 한다체 */
const { L, mc, fill, order, listen, unit, R_ASK, R_WRITE } = require("./k");
module.exports = unit(8, {
  title: L("TOPIK II 쓰기 54: bài nghị luận 600–700 chữ (chờ người bản ngữ duyệt)", "TOPIK II writing 54: opinion essay, 600-700 characters (awaiting native-speaker review)"),
  cando: {
    vi: ["Chia bài thành mở bài, thân bài (2–3 ý), kết bài", "Dùng từ nối trình tự và đối lập: 우선, 또한, 그러나, 결론적으로", "Viết ý kiến có lý lẽ và ví dụ bằng 한다체, đủ 600–700 chữ"],
    en: ["I can structure an essay: introduction, body (2-3 points), conclusion", "I can use sequence and contrast connectors: 우선, 또한, 그러나, 결론적으로", "I can write a reasoned opinion with examples in 한다체, 600-700 characters"],
  },
  vocab: {
    title: L("Từ vựng: viết nghị luận", "Vocabulary: argumentative writing"),
    words: [
      { t: "우선", vi: "trước hết", ipa: "useon", ex: "우선 시간과 비용을 줄일 수 있다.", exVi: "Trước hết có thể giảm thời gian và chi phí." },
      { t: "또한", vi: "hơn nữa, ngoài ra", ipa: "ttohan", ex: "또한 환경 보호에도 도움이 된다.", exVi: "Ngoài ra còn giúp bảo vệ môi trường." },
      { t: "이처럼", vi: "như vậy, như thế", ipa: "icheoreom", ex: "이처럼 작은 실천이 큰 변화를 만든다.", exVi: "Như vậy hành động nhỏ tạo ra thay đổi lớn." },
      { t: "결론적으로", vi: "tóm lại, kết luận", ipa: "gyeollonjeogeuro", ex: "결론적으로 이 제도는 필요하다고 생각한다.", exVi: "Tóm lại tôi cho rằng chế độ này cần thiết." },
      { t: "바람직하다", vi: "đáng mong muốn", ipa: "baramjikhada", ex: "이 방향으로 나아가는 것이 바람직하다.", exVi: "Tiến theo hướng này là điều đáng mong muốn." },
      { t: "장점", vi: "ưu điểm", ipa: "jangjeom", ex: "이 방법의 가장 큰 장점은 편리함이다.", exVi: "Ưu điểm lớn nhất của cách này là tiện lợi." },
      { t: "단점", vi: "khuyết điểm", ipa: "danjeom", ex: "그러나 비용이 많이 드는 단점도 있다.", exVi: "Nhưng cũng có khuyết điểm là tốn kém." },
      { t: "영향", vi: "ảnh hưởng", ipa: "yeonghyang", ex: "기술은 우리 생활에 큰 영향을 준다.", exVi: "Công nghệ ảnh hưởng lớn đến đời sống." },
      { t: "해결", vi: "giải quyết", ipa: "haegyeol", ex: "이 문제는 노력하면 충분히 해결할 수 있다.", exVi: "Vấn đề này nếu nỗ lực hoàn toàn có thể giải quyết." },
      { t: "주장", vi: "chủ trương, khẳng định", ipa: "jujang", ex: "자신의 주장에는 근거가 필요하다.", exVi: "Khẳng định của mình cần có căn cứ." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: dàn bài 54 (서론–본론–결론)", "Structure: the item 54 outline (intro-body-conclusion)"),
    body: {
      point: L("Dàn bài 4 đoạn bằng 한다체: nêu vấn đề, hai lý do, phản biện, kết luận", "A 4-paragraph outline in 한다체: issue, two reasons, a counterpoint, conclusion"),
      rule: L(
        "Đề 54 thường cho một đề tài và 2–3 câu hỏi gợi ý; bài viết 600–700 chữ (tính cả dấu cách) bằng 한다체, không dùng ~요 hay ~ㅂ니다. " +
        "Dàn bài: (1) Mở bài: nêu vấn đề + lập trường (~다고 생각한다); (2) Lý do 1: 우선 ... + ví dụ; (3) Lý do 2: 또한 ... ; (4) Nhìn nhận mặt trái rồi phản biện: 물론 ~(으)ㄴ/는 단점도 있다. 그러나 ~(으)면 해결할 수 있다; (5) Kết bài: 결론적으로 ~아/어야 한다. " +
        "Nên dùng ~기 마련이다, ~(으)ㄹ 수 있다, ~(으)ㄹ 필요가 있다, ~(으)로 인해 để đa dạng. Tránh văn nói (그래서요, 진짜), tránh câu quá dài, và kiểm tra lại đuôi câu cuối cùng.",
        "Item 54 usually gives a topic and 2-3 guiding questions; write 600-700 characters (spaces included) in 한다체, no ~요 or ~ㅂ니다. " +
        "Outline: (1) Introduction: the issue + your stance (~다고 생각한다); (2) Reason 1: 우선 ... + example; (3) Reason 2: 또한 ...; (4) Acknowledge the downside then rebut: 물론 ~(으)ㄴ/는 단점도 있다. 그러나 ~(으)면 해결할 수 있다; (5) Conclusion: 결론적으로 ~아/어야 한다. " +
        "Vary with ~기 마련이다, ~(으)ㄹ 수 있다, ~(으)ㄹ 필요가 있다, ~(으)로 인해. Avoid spoken style (그래서요, 진짜), over-long sentences, and re-check the final endings."
      ),
      examples: [
        { t: "나는 재택근무를 확대하는 것이 바람직하다고 생각한다.", vi: "Tôi cho rằng mở rộng làm việc tại nhà là điều đáng mong muốn." },
        { t: "우선 출퇴근 시간과 비용을 줄일 수 있다.", vi: "Trước hết có thể giảm thời gian và chi phí đi lại." },
        { t: "물론 동료와 소통이 부족해지는 단점도 있다.", vi: "Dĩ nhiên cũng có khuyết điểm là thiếu giao tiếp với đồng nghiệp." },
        { t: "그러나 정기적인 화상 회의를 하면 충분히 해결할 수 있다.", vi: "Nhưng nếu họp video định kỳ thì hoàn toàn giải quyết được." },
        { t: "결론적으로 재택근무는 앞으로 더 늘어나야 한다.", vi: "Tóm lại làm việc tại nhà cần được mở rộng hơn nữa." },
      ],
      quiz: [
        mc(["Bài 54 nên viết đoạn nào để thừa nhận mặt trái rồi phản biện?", "Which part concedes the downside and then rebuts it?"], ["물론 ~ 단점도 있다. 그러나 ~", "우선 ~", "결론적으로 ~"], 0),
        fill("___ 이 제도는 필요하다고 생각한다. (kết luận)", "결론적으로", ["결론적으로", "우선", "물론"], ["Câu kết bài dùng 결론적으로.", "Closing sentences use 결론적으로."]),
        mc(["Văn phong đúng cho bài 54?", "Which register fits item 54?"], ["한다체 (~ㄴ/는다, ~다)", "해요체 (~아/어요)", "합쇼체 (~ㅂ니다)"], 0),
        order(["우선", "시간과", "비용을", "줄일", "수", "있다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn dàn ý bài viết", "Listening: planning an essay outline"),
    body: {
      dialog: [
        { who: "A", t: "쓰기 연습 주제가 재택근무에 대한 의견이야.", vi: "Đề luyện viết là ý kiến về làm việc tại nhà." },
        { who: "B", t: "나는 찬성하는 쪽으로 쓰려고 해. 너는?", vi: "Mình định viết theo hướng tán thành. Còn bạn?" },
        { who: "A", t: "나도 찬성이야. 우선 출퇴근 시간이 줄어든다는 점을 쓰고 싶어.", vi: "Mình cũng tán thành. Trước hết mình muốn viết là thời gian đi lại giảm." },
        { who: "B", t: "좋은 생각이야. 또한 교통 혼잡이 줄어든다는 것도 쓸 수 있어.", vi: "Ý hay. Ngoài ra có thể viết là giảm tắc đường." },
        { who: "A", t: "단점도 써야 하지 않을까?", vi: "Có nên viết cả khuyết điểm không nhỉ?" },
        { who: "B", t: "응, 소통이 부족하다는 단점을 쓰고 화상 회의로 해결할 수 있다고 쓰자.", vi: "Ừ, viết khuyết điểm là thiếu giao tiếp rồi viết là giải quyết được bằng họp video." },
        { who: "A", t: "마지막에는 결론적으로 확대해야 한다고 쓰면 되겠다.", vi: "Cuối bài viết tóm lại là nên mở rộng." },
        { who: "B", t: "맞아. 육백 자가 넘는지 꼭 세어 보자.", vi: "Đúng. Nhớ đếm xem có hơn sáu trăm chữ chưa." },
      ],
      quiz: [
        mc(["Hai người tán thành hay phản đối làm việc tại nhà?", "Do they support or oppose working from home?"], ["Tán thành", "Phản đối", "Chưa quyết"], 0),
        mc(["Khuyết điểm họ định viết là gì?", "What downside do they plan to mention?"], ["Thiếu giao tiếp", "Tốn kém", "Mệt mỏi"], 0),
        mc(["Họ giải quyết khuyết điểm bằng cách nào?", "How do they solve the downside?"], ["Họp video", "Đi làm lại", "Tăng lương"], 0),
        listen("우선 출퇴근 시간이 줄어든다는 점을 쓰고 싶어.", ["우선 출퇴근 시간이 줄어든다는 점을 쓰고 싶어.", "또한 출퇴근 시간이 늘어난다는 점을 쓰고 싶어.", "우선 교통 혼잡이 줄어든다는 점을 쓰자."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: trình bày dàn ý bài 54", "Talk to the AI teacher: present your item 54 outline"),
    body: {
      goal: L("Nói trước dàn ý bài nghị luận: lập trường, hai lý do với 우선 / 또한, một khuyết điểm rồi phản biện, kết luận.", "Present an essay outline aloud: stance, two reasons with 우선 / 또한, a downside and rebuttal, conclusion."),
      mustUse: ["우선", "또한", "그러나", "결론적으로"],
      opener: { t: "오늘의 주제는 \"재택근무를 확대해야 한다\"예요. 어느 쪽 의견이에요? 이유를 말해 주세요.", vi: "Chủ đề hôm nay là \"nên mở rộng làm việc tại nhà\". Bạn đứng về phía nào? Hãy nói lý do." },
      persona: "new-friend",
      sit: "interview",
      rubric: R_ASK(["Dàn ý có lập trường, lý do, phản biện, kết luận", "Outline has a stance, reasons, a rebuttal and a conclusion"]),
    },
  },
  task: {
    title: L("Bài viết: bài nghị luận dạng 54 (600–700 chữ)", "Writing: an item 54 essay (600-700 characters)"),
    body: {
      kind: "write",
      prompt: L(
        "Đề tự soạn: \"Nhiều công ty đang mở rộng làm việc tại nhà. Hãy nêu ý kiến của em, theo ba gợi ý: (1) Làm việc tại nhà có ưu điểm gì? (2) Có khuyết điểm gì và giải quyết thế nào? (3) Em đánh giá thế nào về việc mở rộng nó?\" Viết 600–700 chữ bằng 한다체; đừng chép lại câu đề.",
        "Self-written prompt: \"Many companies are expanding working from home. Give your opinion using three hints: (1) What are its advantages? (2) What are its downsides and how can they be solved? (3) What is your view on expanding it?\" Write 600-700 characters in 한다체; do not copy the prompt."),
      model: {
        t: "최근 재택근무를 도입하는 회사가 늘어나면서 이에 대한 찬반 의견이 나뉘고 있다. 나는 재택근무를 확대하는 것이 바람직하다고 생각한다.\n\n우선 재택근무는 시간과 비용을 줄여 준다. 매일 출퇴근에 두세 시간을 쓰던 직장인은 그 시간에 가족과 함께 지내거나 자기 계발을 할 수 있다. 또한 교통비와 점심값 같은 생활비도 아낄 수 있다. 이처럼 개인에게 여유가 생기면 일에 대한 만족도도 높아져 업무 효율이 좋아지기 마련이다. 실제로 한 조사에서는 재택근무를 하는 직원의 절반 이상이 업무 집중도가 높아졌다고 답했다. 회사도 사무실 임대료를 아낄 수 있어 양쪽 모두에게 이익이 된다.\n\n또한 재택근무는 사회 전체에도 도움이 된다. 출퇴근하는 사람이 줄면 교통 혼잡과 대기 오염이 감소한다. 실제로 재택근무를 시행한 도시에서는 출퇴근 시간대의 차량이 눈에 띄게 줄었다고 한다. 따라서 재택근무는 환경을 보호하는 데에도 기여한다고 볼 수 있다.\n\n물론 재택근무에는 단점도 있다. 동료와 직접 만나지 못해 소통이 부족해지고 일과 생활의 구분이 어려워질 수 있다. 그러나 이런 문제는 정기적인 화상 회의를 하고 근무 시간에 대한 규칙을 정하면 충분히 해결할 수 있다.\n\n결론적으로 재택근무는 개인의 삶의 질을 높이고 사회적 비용을 줄이는 방법이므로 앞으로 더 확대되어야 한다고 생각한다.",
        vi: "Bài mẫu: mở bài nêu vấn đề và lập trường tán thành; thân bài lần lượt trình bày hai lợi ích (tiết kiệm thời gian, chi phí; giảm kẹt xe và ô nhiễm), rồi nêu khuyết điểm (thiếu giao tiếp, khó tách việc và đời sống) cùng cách giải quyết (họp video định kỳ, quy tắc giờ làm); kết bài khẳng định cần mở rộng làm việc tại nhà." },
      rubric: R_WRITE,
    },
  },
  test: [
    mc(["\"장점\" trái nghĩa với từ nào?", "Which word is the opposite of 장점?"], ["단점", "영향", "주장"], 0),
    mc(["\"결론적으로\" dùng ở đâu trong bài?", "Where do you use 결론적으로?"], ["Kết bài", "Mở bài", "Giữa đoạn"], 0),
    mc(["\"바람직하다\" nghĩa là gì?", "What does 바람직하다 mean?"], ["Đáng mong muốn", "Nguy hiểm", "Bất tiện"], 0),
    mc(["Từ nối nào mở ra lý do thứ nhất?", "Which connector opens the first reason?"], ["우선", "결론적으로", "물론"], 0),
    mc(["Đoạn nào là phản biện?", "Which is a rebuttal?"], ["그러나 화상 회의를 하면 해결할 수 있다.", "우선 시간을 줄일 수 있다.", "결론적으로 확대해야 한다."], 0),
    mc(["Câu nào sai văn phong 54?", "Which sentence breaks the 54 register?"], ["나는 이것이 좋다고 생각해요.", "나는 이것이 좋다고 생각한다.", "이것은 큰 장점이다."], 0),
    fill("나는 이 제도가 ___ 생각한다.", "필요하다고", ["필요하다고", "필요해요", "필요합니다"]),
    fill("출퇴근 시간이 줄어든다. ___ 교통비도 아낄 수 있다.", "또한", ["또한", "결론적으로", "그러나"]),
    fill("물론 단점도 있다. ___ 충분히 해결할 수 있다.", "그러나", ["그러나", "우선", "이처럼"]),
    order(["결론적으로", "확대되어야", "한다고", "생각한다."]),
    listen("자신의 주장에는 근거가 필요하다.", ["자신의 주장에는 근거가 필요하다.", "자신의 장점에는 근거가 필요하다.", "상대의 주장에는 근거가 없다."], 0),
    listen("기술은 우리 생활에 큰 영향을 준다.", ["기술은 우리 생활에 큰 영향을 준다.", "기술은 우리 생활에 큰 도움이 없다.", "기술은 우리 일에 큰 영향을 받는다."], 0),
  ],
});
