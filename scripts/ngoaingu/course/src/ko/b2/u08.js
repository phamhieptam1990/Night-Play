/* Chương 8: Bài luận nêu ý kiến và tranh luận (한다체: văn viết "~다", dùng trong luận văn, báo, nhật ký) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(8, {
  title: L("Bài luận và tranh luận", "Opinion essays and debate"),
  cando: {
    vi: ["Viết bài luận ngắn bằng thể 한다체 (~ㄴ/는다, ~다, ~(이)다, ~았/었다)", "Nêu lập trường, căn cứ và ví dụ khi tranh luận", "Phản bác lịch sự một ý kiến"],
    en: ["I can write a short essay in the 한다체 plain style", "I can state a position, evidence and an example in a debate", "I can politely rebut an opinion"],
  },
  vocab: {
    title: L("Từ vựng: tranh luận và viết luận", "Vocabulary: debate and essays"),
    words: [
      { t: "주장", vi: "chủ trương, quan điểm", ipa: "jujang", ex: "저는 교복이 필요하다고 주장해요.", exVi: "Mình cho rằng đồng phục là cần thiết." },
      { t: "근거", vi: "căn cứ, lý lẽ", ipa: "geungeo", ex: "주장에는 근거가 있어야 해요.", exVi: "Quan điểm cần có căn cứ." },
      { t: "찬성", vi: "tán thành", ipa: "chanseong", ex: "저는 이 의견에 찬성해요.", exVi: "Mình tán thành ý kiến này." },
      { t: "반대", vi: "phản đối", ipa: "bandae", ex: "저는 숙제를 늘리는 것에 반대해요.", exVi: "Mình phản đối việc tăng bài tập về nhà." },
      { t: "의견", vi: "ý kiến", ipa: "uigyeon", ex: "친구들의 의견을 들어 봐요.", exVi: "Hãy nghe ý kiến của các bạn." },
      { t: "토론", vi: "tranh luận, thảo luận", ipa: "toron", ex: "수업 시간에 토론을 했어요.", exVi: "Trong giờ học chúng mình đã tranh luận." },
      { t: "결론", vi: "kết luận", ipa: "gyeolron", ex: "글의 결론이 분명해야 해요.", exVi: "Phần kết luận của bài viết phải rõ ràng." },
      { t: "본론", vi: "phần thân bài", ipa: "bonnon", ex: "본론에서 근거를 말해요.", exVi: "Ở thân bài mình nêu căn cứ." },
      { t: "논리", vi: "logic, lập luận", ipa: "nolli", ex: "논리가 맞으면 사람들이 이해해요.", exVi: "Lập luận chặt chẽ thì mọi người hiểu." },
      { t: "예를 들어", vi: "ví dụ", ipa: "yereul deureo", ex: "예를 들어 설명하면 이해하기 쉬워요.", exVi: "Giải thích bằng ví dụ thì dễ hiểu." },
      { t: "반박해요", vi: "phản bác", ipa: "bambakaeyo", ex: "상대의 주장을 반박해요.", exVi: "Mình phản bác quan điểm của đối phương." },
      { t: "설득해요", vi: "thuyết phục", ipa: "seoldeukaeyo", ex: "근거를 들어서 친구를 설득해요.", exVi: "Mình đưa căn cứ để thuyết phục bạn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: văn viết 한다체", "Grammar: the written 한다체 style"),
    body: {
      point: L("Viết bài luận bằng thể 한다체 (kết thúc bằng ~다)", "Writing essays in the plain 한다체 style (ending in ~다)"),
      rule: L(
        "한다체 dùng trong bài luận, báo, nhật ký; không có 요 hay 습니다, và người viết tự xưng là 나. Động từ hiện tại: nguyên âm + ㄴ다 (가다 → 간다), phụ âm + 는다 (먹다 → 먹는다), gốc ㄹ bỏ ㄹ + ㄴ다 (살다 → 산다). " +
        "Tính từ giữ nguyên dạng từ điển (크다, 심각하다). Danh từ + (이)다 (학생이다). Quá khứ: 았/었다 (했다); tương lai/dự đoán: (으)ㄹ 것이다; phủ định: 지 않는다 (động từ), 지 않다 (tính từ).",
        "한다체 is used in essays, news and diaries: no 요 or 습니다, and the writer says 나. Present verbs: vowel + ㄴ다 (간다), consonant + 는다 (먹는다), ㄹ-stems drop ㄹ + ㄴ다 (산다). " +
        "Adjectives keep the dictionary form. Noun + (이)다. Past: 았/었다. Future/prediction: (으)ㄹ 것이다. Negative: 지 않는다 (verbs), 지 않다 (adjectives)."
      ),
      examples: [
        { t: "나는 교복이 필요하다고 생각한다.", vi: "Tôi cho rằng đồng phục là cần thiết." },
        { t: "환경 문제는 매우 심각하다.", vi: "Vấn đề môi trường rất nghiêm trọng." },
        { t: "많은 학생이 숙제 때문에 힘들어한다.", vi: "Nhiều học sinh vất vả vì bài tập về nhà." },
        { t: "나는 이 의견에 찬성하지 않는다.", vi: "Tôi không tán thành ý kiến này." },
        { t: "지난주에 학교에서 토론을 했다.", vi: "Tuần trước ở trường đã có buổi tranh luận." },
        { t: "앞으로 우리는 더 노력할 것이다.", vi: "Từ nay chúng ta sẽ cố gắng hơn." },
      ],
      quiz: [
        fill("나는 이 의견에 찬성하___.", "지 않는다", ["지 않는다", "지 않아요", "지 않습니다"]),
        fill("학생들은 매일 학교에 ___.", "간다", ["간다", "가다", "간는다"], ["가다 có nguyên âm cuối: ㄴ다 → 간다.", "가다 ends in a vowel: ㄴ다 → 간다."]),
        mc(["Chọn câu viết đúng phong cách bài luận.", "Choose the sentence in essay style."], ["나는 이 의견에 반대한다.", "저는 이 의견에 반대해요.", "저는 이 의견에 반대합니다."], 0),
        order(["환경", "문제는", "매우", "심각하다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: buổi tranh luận trên lớp", "Listening: a class debate"),
    body: {
      dialog: [
        { who: "A", t: "오늘 토론 주제는 \"학교 숙제를 줄여야 한다\"예요. 지우 씨는 찬성이에요, 반대예요?", vi: "Chủ đề hôm nay là \"nên giảm bài tập ở trường\". Ji-u tán thành hay phản đối?" },
        { who: "B", t: "저는 반대해요. 숙제는 공부 습관을 만든다고 생각해요.", vi: "Mình phản đối. Mình nghĩ bài tập tạo thói quen học." },
        { who: "A", t: "근거가 있어요?", vi: "Bạn có căn cứ không?" },
        { who: "B", t: "네, 예를 들어 매일 숙제를 하는 학생이 성적이 더 좋아요.", vi: "Có, ví dụ học sinh làm bài mỗi ngày thì điểm tốt hơn." },
        { who: "A", t: "그렇군요. 하지만 숙제가 많아서 힘들어하는 학생도 있잖아요.", vi: "Ra vậy. Nhưng cũng có học sinh vất vả vì bài nhiều mà." },
        { who: "B", t: "맞아요. 그래서 숙제의 양을 줄이는 것보다 질을 높여야 해요.", vi: "Đúng. Vì vậy cần nâng chất lượng bài tập hơn là giảm số lượng." },
        { who: "A", t: "좋은 의견이에요. 결론은 어떻게 쓸 거예요?", vi: "Ý kiến hay đấy. Bạn sẽ viết phần kết luận thế nào?" },
        { who: "B", t: "본론에서 근거를 쓰고 결론에서 다시 주장할 거예요.", vi: "Mình sẽ viết căn cứ ở thân bài rồi nêu lại quan điểm ở phần kết." },
      ],
      quiz: [
        mc(["Lập trường của Ji-u là gì?", "What is Ji-u's position?"], ["Phản đối", "Tán thành", "Không có ý kiến"], 0),
        mc(["Ji-u đưa ví dụ gì?", "What example does Ji-u give?"], ["Học sinh làm bài mỗi ngày điểm cao hơn", "Học sinh không làm bài điểm cao hơn", "Thầy cô giao ít bài"], 0),
        listen("숙제는 공부 습관을 만든다고 생각해요.", ["숙제는 공부 습관을 만든다고 생각해요.", "숙제는 공부 습관을 없앤다고 생각해요.", "숙제는 공부 습관을 만들었다고 해요."], 0),
        mc(["Ở phần kết luận Ji-u sẽ làm gì?", "What will Ji-u do in the conclusion?"], ["Nêu lại quan điểm", "Đưa ví dụ mới", "Hỏi thầy cô"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận ngắn", "Talk to the AI teacher: a short debate"),
    body: {
      goal: L("Nêu lập trường (찬성/반대), một căn cứ và một ví dụ về chuyện dùng điện thoại ở trường.", "State your position (찬성/반대), one reason and one example about phones at school."),
      mustUse: ["찬성", "반대", "근거", "예를 들어"],
      opener: { t: "학교에서 휴대폰을 쓰는 것에 찬성해요, 반대해요? 이유를 말해 보세요.", vi: "Bạn tán thành hay phản đối việc dùng điện thoại ở trường? Hãy nói lý do." },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Nêu lập trường, căn cứ và ví dụ rõ ràng", "States a position, reason and example clearly"]),
    },
  },
  task: {
    title: L("Bài tập: bài luận ngắn bằng 한다체", "Task: a short essay in 한다체"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu bằng thể 한다체 (kết thúc ~다, tự xưng 나): có nên dùng điện thoại ở trường không? Nêu quan điểm, căn cứ và một ví dụ.", "Write 4 to 5 sentences in 한다체 (ending in ~다, saying 나): should phones be used at school? Give your view, a reason and an example."),
      model: { t: "나는 학교에서 휴대폰을 사용하는 것에 반대한다. 수업 시간에 휴대폰을 보면 집중하기 어렵다. 예를 들어 게임을 하는 학생은 선생님의 말씀을 듣지 않는다. 그러므로 학교에서는 휴대폰을 사용하지 않아야 한다.", vi: "Tôi phản đối việc dùng điện thoại ở trường. Xem điện thoại trong giờ học thì khó tập trung. Ví dụ, học sinh chơi game không nghe lời thầy cô. Vì vậy ở trường không nên dùng điện thoại." },
      rubric: R(["Có lập trường, căn cứ và ví dụ", "Has a position, reason and example"], ["Dùng 한다체 đúng, không lẫn ~요", "Uses 한다체 correctly, no ~요"]),
    },
  },
  test: [
    mc(["\"주장\" nghĩa là gì?", "What does 주장 mean?"], ["Chủ trương, quan điểm", "Kết luận", "Ví dụ"], 0),
    mc(["\"근거\" nghĩa là gì?", "What does 근거 mean?"], ["Căn cứ, lý lẽ", "Ý kiến", "Tán thành"], 0),
    mc(["\"결론\" nghĩa là gì?", "What does 결론 mean?"], ["Kết luận", "Thân bài", "Tranh luận"], 0),
    mc(["\"설득해요\" nghĩa là gì?", "What does 설득해요 mean?"], ["Thuyết phục", "Phản bác", "Phản đối"], 0),
    fill("나는 매일 아침 운동을 ___.", "한다", ["한다", "하다", "해다"]),
    fill("어제 우리는 학교에서 토론을 ___.", "했다", ["했다", "한다", "하다"]),
    fill("환경 문제는 매우 심각___.", "하다", ["하다", "한다", "합니다"], ["Tính từ giữ dạng từ điển: 심각하다.", "Adjectives keep the dictionary form: 심각하다."]),
    fill("나는 학생이___.", "다", ["다", "에요", "입니다"]),
    order(["나는", "이", "의견에", "찬성한다."]),
    order(["예를 들어", "매일", "숙제를", "하는", "학생이", "많다."]),
    listen("나는 교복이 필요하다고 생각한다.", ["나는 교복이 필요하다고 생각한다.", "나는 교복이 필요하지 않다고 생각한다.", "저는 교복이 필요하다고 생각해요."], 0),
    listen("앞으로 우리는 더 노력할 것이다.", ["앞으로 우리는 더 노력했다.", "앞으로 우리는 더 노력할 것이다.", "앞으로 우리는 더 노력하지 않는다."], 1),
  ],
});
