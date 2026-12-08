/* Chương 10: Thuyết trình (합쇼체 trang trọng: ~ㅂ/습니다, ~ㅂ/습니까, ~겠습니다, ~(으)십시오) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(10, {
  title: L("Thuyết trình", "Giving presentations"),
  cando: {
    vi: ["Mở đầu, chuyển ý và kết thúc bài thuyết trình bằng 합쇼체", "Dùng ~겠습니다 để thông báo việc mình sắp làm", "Giải thích biểu đồ và tóm tắt nội dung"],
    en: ["I can open, transition and close a presentation in 합쇼체", "I can announce what I will do with ~겠습니다", "I can explain a graph and summarize"],
  },
  vocab: {
    title: L("Từ vựng: thuyết trình", "Vocabulary: presentations"),
    words: [
      { t: "청중", vi: "thính giả, người nghe", ipa: "cheongjung", ex: "청중이 발표를 열심히 들었어요.", exVi: "Người nghe chăm chú nghe bài thuyết trình." },
      { t: "슬라이드", vi: "trang trình chiếu", ipa: "seullaideu", ex: "슬라이드를 열 장 만들었어요.", exVi: "Mình đã làm mười trang trình chiếu." },
      { t: "주제", vi: "chủ đề", ipa: "juje", ex: "발표 주제를 정했어요.", exVi: "Mình đã chọn chủ đề thuyết trình." },
      { t: "목차", vi: "mục lục", ipa: "mokcha", ex: "목차를 먼저 보여 줘요.", exVi: "Mình cho xem mục lục trước." },
      { t: "자료", vi: "tài liệu, dữ liệu tham khảo", ipa: "jaryo", ex: "발표 자료를 준비했어요.", exVi: "Mình đã chuẩn bị tài liệu thuyết trình." },
      { t: "요약해요", vi: "tóm tắt", ipa: "yoyakaeyo", ex: "마지막에 내용을 요약해요.", exVi: "Cuối bài mình tóm tắt nội dung." },
      { t: "강조해요", vi: "nhấn mạnh", ipa: "gangjohaeyo", ex: "중요한 부분을 강조해요.", exVi: "Mình nhấn mạnh phần quan trọng." },
      { t: "설명해요", vi: "giải thích", ipa: "seolmyeonghaeyo", ex: "그래프를 천천히 설명해요.", exVi: "Mình giải thích biểu đồ thật chậm." },
      { t: "질의응답", vi: "phần hỏi đáp", ipa: "jiruieungdap", ex: "발표 후에 질의응답 시간이 있어요.", exVi: "Sau bài thuyết trình có phần hỏi đáp." },
      { t: "마무리", vi: "phần kết thúc", ipa: "mamuri", ex: "인사로 발표를 마무리해요.", exVi: "Mình kết thúc bài bằng lời chào." },
      { t: "조사해요", vi: "điều tra, tìm hiểu", ipa: "josahaeyo", ex: "인터넷으로 자료를 조사해요.", exVi: "Mình tìm hiểu tài liệu trên mạng." },
      { t: "그래프", vi: "biểu đồ", ipa: "geuraepeu", ex: "그래프를 보면 쉽게 알 수 있어요.", exVi: "Nhìn biểu đồ thì dễ hiểu." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 합쇼체 và ~겠습니다", "Grammar: 합쇼체 and ~겠습니다"),
    body: {
      point: L("Cách nói trang trọng khi thuyết trình", "Formal speech for presentations"),
      rule: L(
        "합쇼체 dùng khi thuyết trình, họp, bản tin. Hiện tại: nguyên âm + ㅂ니다 (갑니다), phụ âm + 습니다 (먹습니다), gốc ㄹ bỏ ㄹ (압니다); danh từ + 입니다. Câu hỏi: ~ㅂ니까/습니까. Quá khứ: 았/었습니다; phủ định: 지 않습니다. " +
        "~겠습니다 = nói việc mình sắp làm hoặc quyết tâm một cách trang trọng (시작하겠습니다, 설명하겠습니다). Yêu cầu lịch sự: ~(으)십시오 (보십시오). 한다체 để viết, 해요체 để nói thân mật, 합쇼체 để nói trang trọng.",
        "합쇼체 is used in presentations, meetings and news. Present: vowel + ㅂ니다, consonant + 습니다, ㄹ-stems drop ㄹ; noun + 입니다. Questions: ~ㅂ니까/습니까. Past: 았/었습니다; negative: 지 않습니다. " +
        "~겠습니다 = formally announce what you are about to do, or your resolve. Polite requests: ~(으)십시오. 한다체 is for writing, 해요체 for casual speech, 합쇼체 for formal speech."
      ),
      examples: [
        { t: "지금부터 발표를 시작하겠습니다.", vi: "Bây giờ tôi xin bắt đầu bài thuyết trình." },
        { t: "오늘의 주제는 인공지능입니다.", vi: "Chủ đề hôm nay là trí tuệ nhân tạo." },
        { t: "이 그래프를 보십시오.", vi: "Xin mời quý vị xem biểu đồ này." },
        { t: "저는 환경에 대해 조사했습니다.", vi: "Tôi đã tìm hiểu về môi trường." },
        { t: "먼저 목차를 설명하겠습니다.", vi: "Trước hết tôi xin giải thích mục lục." },
        { t: "질문이 있으십니까?", vi: "Quý vị có câu hỏi nào không ạ?" },
      ],
      quiz: [
        fill("지금부터 발표를 시작하___.", "겠습니다", ["겠습니다", "겠어요", "ㅂ니다"]),
        fill("오늘의 주제는 환경___.", "입니다", ["입니다", "이에요", "이다"]),
        mc(["Chọn lời cảm ơn trang trọng khi kết thúc bài thuyết trình.", "Choose the formal thanks to end a presentation."], ["감사합니다.", "고마워요.", "고마워."], 0),
        order(["먼저", "목차를", "설명하겠습니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tập thuyết trình", "Listening: rehearsing a presentation"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 발표 연습을 시작해 볼까요?", vi: "Ji-eun, mình bắt đầu tập thuyết trình nhé?" },
        { who: "B", t: "네. 안녕하십니까? 저는 지은입니다. 지금부터 발표를 시작하겠습니다.", vi: "Vâng. Xin chào quý vị. Tôi là Ji-eun. Bây giờ tôi xin bắt đầu bài thuyết trình." },
        { who: "A", t: "좋아요. 주제를 소개해 주세요.", vi: "Tốt. Hãy giới thiệu chủ đề." },
        { who: "B", t: "오늘의 주제는 인공지능입니다. 먼저 목차를 설명하겠습니다.", vi: "Chủ đề hôm nay là trí tuệ nhân tạo. Trước hết tôi xin giải thích mục lục." },
        { who: "A", t: "그래프를 설명할 때는 천천히 하세요.", vi: "Khi giải thích biểu đồ thì hãy nói thật chậm." },
        { who: "B", t: "네, 이 그래프를 보십시오. 지난 오 년 동안 사용자가 늘었습니다.", vi: "Vâng, xin mời xem biểu đồ này. Năm năm qua số người dùng đã tăng." },
        { who: "A", t: "마지막에는 내용을 요약하고 강조하세요.", vi: "Cuối bài hãy tóm tắt và nhấn mạnh nội dung." },
        { who: "B", t: "알겠습니다. 이상으로 발표를 마치겠습니다. 감사합니다.", vi: "Tôi hiểu rồi. Bài thuyết trình của tôi đến đây là hết. Xin cảm ơn." },
      ],
      quiz: [
        mc(["Chủ đề của Ji-eun là gì?", "What is Ji-eun's topic?"], ["Trí tuệ nhân tạo", "Môi trường", "Du học"], 0),
        mc(["Khi giải thích biểu đồ nên làm gì?", "What should she do when explaining the graph?"], ["Nói chậm", "Nói nhanh", "Không nói gì"], 0),
        listen("지금부터 발표를 시작하겠습니다.", ["지금부터 발표를 시작하겠습니다.", "지금부터 발표를 시작했습니다.", "지금부터 발표를 마치겠습니다."], 0),
        mc(["Cuối bài cần làm gì?", "What should she do at the end?"], ["Tóm tắt và nhấn mạnh", "Thêm biểu đồ", "Hỏi giáo viên"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mở đầu và kết thúc bài thuyết trình", "Talk to the AI teacher: open and close a presentation"),
    body: {
      goal: L("Chào khán giả, giới thiệu chủ đề và kết thúc bài bằng 합쇼체: ~입니다, ~겠습니다, 감사합니다.", "Greet the audience, introduce the topic and close in 합쇼체: ~입니다, ~겠습니다, 감사합니다."),
      mustUse: ["겠습니다", "입니다", "주제", "감사합니다"],
      opener: { t: "발표 연습을 해 볼까요? 청중에게 인사하고 주제를 소개해 주세요.", vi: "Mình tập thuyết trình nhé? Hãy chào khán giả và giới thiệu chủ đề." },
      persona: "new-friend",
      sit: "askhelp",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng 합쇼체 đúng và nhất quán", "Uses 합쇼체 correctly and consistently"]),
    },
  },
  task: {
    title: L("Bài tập: bài thuyết trình ngắn", "Task: a short presentation"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu bằng 합쇼체: chào, giới thiệu chủ đề, nêu việc sắp làm (~겠습니다), kết thúc và cảm ơn.", "Say 4 to 5 sentences in 합쇼체: greet, introduce the topic, say what you will do (~겠습니다), close and thank."),
      model: { t: "안녕하십니까? 저는 지우입니다. 지금부터 발표를 시작하겠습니다. 오늘의 주제는 환경입니다. 먼저 그래프를 설명하겠습니다. 이상으로 발표를 마치겠습니다. 감사합니다.", vi: "Xin chào quý vị. Tôi là Ji-u. Bây giờ tôi xin bắt đầu thuyết trình. Chủ đề hôm nay là môi trường. Trước hết tôi xin giải thích biểu đồ. Bài thuyết trình đến đây là hết. Xin cảm ơn." },
      rubric: R(["Có mở đầu, nội dung và kết thúc", "Has an opening, content and closing"], ["Dùng 합쇼체 và ~겠습니다 đúng", "Uses 합쇼체 and ~겠습니다 correctly"]),
    },
  },
  test: [
    mc(["\"청중\" nghĩa là gì?", "What does 청중 mean?"], ["Người nghe", "Chủ đề", "Biểu đồ"], 0),
    mc(["\"목차\" nghĩa là gì?", "What does 목차 mean?"], ["Mục lục", "Tóm tắt", "Phần kết"], 0),
    mc(["\"요약해요\" nghĩa là gì?", "What does 요약해요 mean?"], ["Tóm tắt", "Nhấn mạnh", "Giải thích"], 0),
    mc(["\"질의응답\" nghĩa là gì?", "What does 질의응답 mean?"], ["Phần hỏi đáp", "Tài liệu", "Trang trình chiếu"], 0),
    fill("지금부터 설명을 시작하___.", "겠습니다", ["겠습니다", "겠어요", "ㅂ니다"]),
    fill("저는 지우___.", "입니다", ["입니다", "이에요", "이다"]),
    fill("어제 자료를 조사___.", "했습니다", ["했습니다", "했어요", "했다"]),
    fill("질문이 있으십___?", "니까", ["니까", "습니까", "어요"]),
    order(["오늘의", "주제는", "인공지능입니다."]),
    order(["이", "그래프를", "보십시오."]),
    listen("이상으로 발표를 마치겠습니다.", ["이상으로 발표를 마치겠습니다.", "이상으로 발표를 시작하겠습니다.", "이상으로 발표를 마쳤습니다."], 0),
    listen("저는 환경에 대해 조사했습니다.", ["저는 환경에 대해 조사하겠습니다.", "저는 환경에 대해 조사했습니다.", "저는 환경에 대해 조사합니다."], 1),
  ],
});
