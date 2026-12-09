/* Chương 4: Văn phong luận văn học thuật (~(으)ㄹ 것으로 사료된다 / ~에 기인하다: suy đoán thận trọng, quy nguyên nhân) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(4, {
  title: L("Văn phong luận văn học thuật", "Academic paper style"),
  cando: {
    vi: ["Đọc và viết đoạn luận văn với giọng khách quan, thận trọng", "Dùng ~(으)ㄹ 것으로 사료된다 và ~에 기인하다 để nêu nhận định và nguyên nhân", "Trình bày giả thuyết, kết quả và hạn chế của nghiên cứu"],
    en: ["I can read and write paper paragraphs in an objective, cautious voice", "I can state judgements and causes with ~(으)ㄹ 것으로 사료된다 and ~에 기인하다", "I can present hypotheses, results and limitations of a study"],
  },
  vocab: {
    title: L("Từ vựng: luận văn học thuật", "Vocabulary: academic writing"),
    words: [
      { t: "선행 연구", vi: "nghiên cứu đi trước", ipa: "seonhaeng yeongu", ex: "본 연구는 선행 연구의 한계를 보완하고자 한다.", exVi: "Nghiên cứu này nhằm bổ sung hạn chế của các nghiên cứu trước." },
      { t: "가설", vi: "giả thuyết", ipa: "gaseol", ex: "연구자는 두 변인 사이에 관계가 있다는 가설을 세웠다.", exVi: "Nhà nghiên cứu đặt giả thuyết rằng hai biến có quan hệ với nhau." },
      { t: "검증", vi: "kiểm chứng", ipa: "geomjeung", ex: "이 가설은 실험을 통해 검증되었다.", exVi: "Giả thuyết này đã được kiểm chứng qua thực nghiệm." },
      { t: "변인", vi: "biến số", ipa: "byeonin", ex: "통제해야 할 변인이 너무 많았다.", exVi: "Có quá nhiều biến số cần kiểm soát." },
      { t: "표본", vi: "mẫu (thống kê)", ipa: "pyobon", ex: "표본의 크기가 작아서 일반화하기 어렵다.", exVi: "Cỡ mẫu nhỏ nên khó khái quát hoá." },
      { t: "유의미하다", vi: "có ý nghĩa (thống kê)", ipa: "yuuimihada", ex: "두 집단의 차이는 통계적으로 유의미하다.", exVi: "Khác biệt giữa hai nhóm là có ý nghĩa thống kê." },
      { t: "도출", vi: "rút ra, suy ra", ipa: "dochul", ex: "분석 결과에서 다음과 같은 결론을 도출하였다.", exVi: "Từ kết quả phân tích đã rút ra kết luận sau." },
      { t: "함의", vi: "hàm ý", ipa: "hamui", ex: "이 연구는 정책 수립에 중요한 함의를 제공한다.", exVi: "Nghiên cứu này cung cấp hàm ý quan trọng cho việc hoạch định chính sách." },
      { t: "고찰", vi: "khảo cứu, xem xét kỹ", ipa: "gochal", ex: "결과에 대한 고찰을 4장에서 서술하였다.", exVi: "Phần xem xét kết quả được trình bày ở chương 4." },
      { t: "기인하다", vi: "bắt nguồn từ, do", ipa: "giinhada", ex: "이러한 차이는 문화적 배경에 기인하는 것이다.", exVi: "Sự khác biệt này bắt nguồn từ bối cảnh văn hoá." },
      { t: "사료되다", vi: "được cho là, có thể xét rằng (thận trọng)", ipa: "saryodoeda", ex: "추가 연구가 필요한 것으로 사료되는 바이다.", exVi: "Có thể xét rằng cần có nghiên cứu bổ sung." },
      { t: "한계점", vi: "điểm hạn chế", ipa: "hangyejeom", ex: "본 연구의 한계점은 다음과 같다.", exVi: "Các điểm hạn chế của nghiên cứu này như sau." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 것으로 사료된다 / ~에 기인하다", "Grammar: ~(으)ㄹ 것으로 사료된다 / ~에 기인하다"),
    body: {
      point: L("Nhận định thận trọng và quy nguyên nhân trong luận văn", "Cautious judgement and attributing causes in a paper"),
      rule: L(
        "V/A + (으)ㄴ/는/(으)ㄹ 것으로 사료된다: \"có thể cho rằng…\", cách nói khiêm tốn, tránh khẳng định tuyệt đối (필요한 것으로 사료된다; 증가할 것으로 사료된다). 사료되다 là bị động nên không có chủ thể \"tôi\". " +
        "N에 기인하다: \"bắt nguồn từ N\" (표본의 한계에 기인한다), có thể mở rộng thành ~에 기인하는 것으로 보인다. Văn luận văn dùng 한다체, tránh ~요 và tránh đại từ \"나\"; thường dùng 본 연구, 필자.",
        "V/A + (으)ㄴ/는/(으)ㄹ 것으로 사료된다: \"it may be considered that…\", a modest way to avoid absolute claims (필요한 것으로 사료된다). 사료되다 is passive, so there is no \"I\". " +
        "N에 기인하다: \"stems from N\", also ~에 기인하는 것으로 보인다. Papers use 한다체, avoid ~요 and the pronoun 나, and prefer 본 연구 or 필자."
      ),
      examples: [
        { t: "이러한 결과는 표본의 한계에 기인하는 것으로 사료된다.", vi: "Kết quả này có thể xét là bắt nguồn từ hạn chế của mẫu." },
        { t: "두 변인 사이에는 유의미한 관계가 있는 것으로 사료된다.", vi: "Có thể cho rằng giữa hai biến có quan hệ có ý nghĩa." },
        { t: "이 현상은 세대 간 가치관의 차이에 기인한다.", vi: "Hiện tượng này bắt nguồn từ sự khác biệt giá trị quan giữa các thế hệ." },
        { t: "향후 더 큰 표본으로 검증할 필요가 있는 것으로 사료된다.", vi: "Có thể xét rằng cần kiểm chứng thêm với mẫu lớn hơn trong tương lai." },
        { t: "본 연구는 선행 연구의 한계를 보완하는 데 목적이 있다.", vi: "Nghiên cứu này có mục đích bổ sung hạn chế của các nghiên cứu đi trước." },
      ],
      quiz: [
        fill("이러한 차이는 문화적 배경에 ___ 것으로 사료된다.", "기인하는", ["기인하는", "기인하고", "기인하며"], ["Trước 것으로 cần định ngữ: 기인하는.", "Before 것으로 we need an adnominal: 기인하는."]),
        fill("추가 연구가 필요한 것으로 ___.", "사료된다", ["사료된다", "기인한다", "불과하다"]),
        mc(["Vì sao văn luận văn dùng \"사료된다\" thay vì \"생각해요\"?", "Why do papers use 사료된다 instead of 생각해요?"], ["Khách quan, thận trọng, trang trọng", "Vì nó thân mật hơn", "Vì nó ngắn hơn"], 0),
        order(["본 연구는", "선행 연구의", "한계를", "보완하고자", "한다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: góp ý cho đoạn luận văn", "Listening: feedback on a thesis paragraph"),
    body: {
      dialog: [
        { who: "A", t: "교수님, 제 논문 초안을 읽어 보셨어요?", vi: "Thưa thầy, thầy đã đọc bản nháp luận văn của em chưa ạ?" },
        { who: "B", t: "네. 가설은 좋은데 결과 해석이 조금 단정적이에요.", vi: "Rồi. Giả thuyết hay nhưng phần giải thích kết quả hơi khẳng định cứng." },
        { who: "A", t: "그럼 어떻게 고치면 될까요?", vi: "Vậy em nên sửa thế nào ạ?" },
        { who: "B", t: "\"~이다\" 대신 \"~인 것으로 사료된다\"라고 쓰세요.", vi: "Thay vì \"~이다\" hãy viết \"~인 것으로 사료된다\"." },
        { who: "A", t: "표본이 작았던 점은 한계점에 넣을까요?", vi: "Việc cỡ mẫu nhỏ em đưa vào phần hạn chế được không ạ?" },
        { who: "B", t: "네, 결과의 차이가 표본의 크기에 기인할 수 있다고 쓰면 좋겠어요.", vi: "Được, nên viết rằng khác biệt của kết quả có thể bắt nguồn từ cỡ mẫu." },
        { who: "A", t: "그리고 \"나는\"이라는 표현도 \"본 연구는\"으로 바꿀게요.", vi: "Và em cũng sẽ đổi cách nói \"나는\" thành \"본 연구는\"." },
        { who: "B", t: "좋아요. 다음 주까지 수정해 오세요.", vi: "Tốt. Hãy sửa xong mang đến trước tuần sau." },
      ],
      quiz: [
        mc(["Giáo sư nhận xét gì về phần kết quả?", "What does the professor say about the results section?"], ["Hơi khẳng định cứng", "Quá dài", "Thiếu số liệu"], 0),
        mc(["Nên đưa việc cỡ mẫu nhỏ vào đâu?", "Where should the small sample size go?"], ["Phần hạn chế", "Phần mở đầu", "Phần tài liệu tham khảo"], 0),
        listen("이러한 차이는 표본의 크기에 기인하는 것으로 사료된다.", ["이러한 차이는 표본의 크기에 기인하는 것으로 사료된다.", "이러한 차이는 표본의 크기에 기인하지 않는 것으로 사료된다.", "이러한 차이는 표본의 색깔에 기인하는 것으로 사료된다."], 0),
        mc(["Sinh viên sẽ đổi \"나는\" thành gì?", "What will the student replace \"나는\" with?"], ["본 연구는", "저는", "우리는요"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giải thích kết quả nghiên cứu", "Talk to the AI teacher: explain research findings"),
    body: {
      goal: L("Trình bày một kết quả nghiên cứu (có thể tự nghĩ) bằng giọng luận văn, dùng ~(으)ㄹ 것으로 사료된다 và ~에 기인하다.", "Present a research finding (it may be invented) in a paper-like voice, using ~(으)ㄹ 것으로 사료된다 and ~에 기인하다."),
      mustUse: ["사료된다", "기인", "가설", "한계점"],
      opener: { t: "안녕하세요. 오늘은 학회 발표처럼 연구 결과를 설명해 봐요. 어떤 주제의 연구를 했다고 가정할까요?", vi: "Xin chào. Hôm nay mình giải thích kết quả nghiên cứu như ở buổi báo cáo hội thảo nhé. Ta giả sử bạn đã làm nghiên cứu về chủ đề nào?" },
      persona: "teacher",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Giọng khách quan, không khẳng định tuyệt đối", "Objective tone without absolute claims"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn kết luận luận văn", "Task: write a conclusion paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu kết luận cho một nghiên cứu: nêu kết quả, nguyên nhân (~에 기인하다), nhận định (~것으로 사료된다) và hạn chế (한다체).", "Write 4 to 5 sentences concluding a study: result, cause (~에 기인하다), judgement (~것으로 사료된다) and limitation (한다체)."),
      model: { t: "본 연구는 수면 시간과 학업 성취도 사이에 유의미한 관계가 있음을 확인하였다. 이러한 결과는 충분한 수면이 집중력 향상에 기여하기 때문인 것으로 사료된다. 다만 표본의 규모가 작았던 점은 본 연구의 한계점이며, 이는 연구 대상의 지역적 한계에 기인한다. 향후 더 넓은 표본으로 검증할 필요가 있다.", vi: "Nghiên cứu này đã xác nhận giữa thời gian ngủ và thành tích học tập có quan hệ có ý nghĩa. Kết quả này có thể xét là do ngủ đủ góp phần nâng cao sự tập trung. Có điều cỡ mẫu nhỏ là điểm hạn chế của nghiên cứu, bắt nguồn từ giới hạn về địa bàn đối tượng. Trong tương lai cần kiểm chứng với mẫu rộng hơn." },
      rubric: R(["Dùng đúng ~것으로 사료된다 và ~에 기인하다", "Uses ~것으로 사료된다 and ~에 기인하다 correctly"], ["Văn phong học thuật khách quan", "Objective academic style"]),
    },
  },
  test: [
    mc(["\"가설\" nghĩa là gì?", "What does 가설 mean?"], ["Giả thuyết", "Kết luận", "Tài liệu tham khảo"], 0),
    mc(["\"표본\" nghĩa là gì?", "What does 표본 mean?"], ["Mẫu (thống kê)", "Biểu đồ", "Câu hỏi khảo sát"], 0),
    mc(["\"함의\" nghĩa là gì?", "What does 함의 mean?"], ["Hàm ý", "Điểm hạn chế", "Phương pháp"], 0),
    mc(["Câu nào hợp văn luận văn nhất?", "Which sentence best fits a paper?"], ["추가 연구가 필요한 것으로 사료된다.", "추가 연구가 필요한 것 같아요.", "추가 연구가 필요하다고 생각해요."], 0),
    fill("이 현상은 사회적 요인에 ___ 것으로 보인다.", "기인하는", ["기인하는", "기인하고", "기인해서"]),
    fill("본 연구의 ___은 표본이 작다는 점이다.", "한계점", ["한계점", "가설점", "함의점"], ["Điểm hạn chế của nghiên cứu: 한계점.", "A weakness of the study: 한계점."]),
    fill("분석 결과에서 결론을 ___ 하였다.", "도출", ["도출", "도취", "도입"], ["결론을 도출하다: rút ra kết luận.", "결론을 도출하다: draw a conclusion."]),
    fill("두 집단의 차이는 통계적으로 ___ 수준이었다.", "유의미한", ["유의미한", "유익한", "유명한"]),
    order(["이러한", "결과는", "표본의 한계에", "기인하는", "것으로", "사료된다."]),
    order(["본 연구는", "가설을", "실험으로", "검증하였다."]),
    listen("추가 연구가 필요한 것으로 사료된다.", ["추가 연구가 필요한 것으로 사료된다.", "추가 연구가 필요 없는 것으로 사료된다.", "추가 연락이 필요한 것으로 사료된다."], 0),
    listen("이 연구는 중요한 함의를 제공한다.", ["이 연구는 중요한 함의를 제공한다.", "이 연구는 중요한 한계점을 제공한다.", "이 연구는 중요한 함의를 거절한다."], 0),
  ],
});
