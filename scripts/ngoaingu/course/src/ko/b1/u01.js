/* Chương 1: Việc làm thêm ((으)ㄴ/는데: nêu bối cảnh, đối lập nhẹ) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(1, {
  title: L("Việc làm thêm", "Part-time jobs"),
  cando: {
    vi: ["Nêu bối cảnh rồi nói tiếp bằng ~(으)ㄴ/는데", "Nói về công việc làm thêm, tiền công và phỏng vấn", "Kể một trải nghiệm làm việc ngắn"],
    en: ["I can give background and continue with ~(으)ㄴ/는데", "I can talk about part-time work, pay and interviews", "I can tell a short work story"],
  },
  vocab: {
    title: L("Từ vựng: việc làm thêm", "Vocabulary: part-time jobs"),
    words: [
      { t: "아르바이트", vi: "việc làm thêm", ipa: "areubaiteu", ex: "저는 주말에 아르바이트를 해요.", exVi: "Cuối tuần mình đi làm thêm." },
      { t: "사장님", vi: "ông chủ, bà chủ", ipa: "sajangnim", ex: "사장님은 아주 친절해요.", exVi: "Bà chủ rất thân thiện." },
      { t: "시급", vi: "tiền công theo giờ", ipa: "sigeup", ex: "시급이 만 원이에요.", exVi: "Tiền công là mười nghìn won một giờ." },
      { t: "월급", vi: "lương tháng", ipa: "wolgeup", ex: "월급을 받으면 선물을 사요.", exVi: "Nhận lương xong mình mua quà." },
      { t: "손님", vi: "khách hàng", ipa: "sonnim", ex: "오늘은 손님이 많이 와요.", exVi: "Hôm nay khách đến rất đông." },
      { t: "면접", vi: "buổi phỏng vấn", ipa: "myeonjeop", ex: "내일 오후에 면접이 있어요.", exVi: "Chiều mai có buổi phỏng vấn." },
      { t: "지원해요", vi: "nộp đơn, ứng tuyển", ipa: "jiwonhaeyo", ex: "저는 서점에 지원해요.", exVi: "Mình nộp đơn vào hiệu sách." },
      { t: "구해요", vi: "tìm (việc, người)", ipa: "guhaeyo", ex: "저는 일자리를 구해요.", exVi: "Mình đang tìm việc." },
      { t: "일해요", vi: "làm việc", ipa: "ilhaeyo", ex: "엄마는 병원에서 일해요.", exVi: "Mẹ làm việc ở bệnh viện." },
      { t: "힘들어요", vi: "vất vả, mệt", ipa: "himdeureoyo", ex: "서서 일하면 힘들어요.", exVi: "Đứng làm việc thì mệt." },
      { t: "경험", vi: "kinh nghiệm, trải nghiệm", ipa: "gyeongheom", ex: "이 일은 좋은 경험이에요.", exVi: "Công việc này là một trải nghiệm tốt." },
      { t: "그만둬요", vi: "nghỉ việc, bỏ", ipa: "geumandwoyo", ex: "시험 때문에 일을 그만둬요.", exVi: "Vì kỳ thi nên mình nghỉ việc." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄴ/는데", "Grammar: ~(eu)n/neunde"),
    body: {
      point: L("Nêu bối cảnh hoặc đối lập nhẹ bằng ~(으)ㄴ/는데", "Giving background or mild contrast with ~(으)ㄴ/는데"),
      rule: L(
        "Động từ + 는데: 일하는데, 먹는데. Tính từ + (으)ㄴ데: có phụ âm cuối thì 은데 (높은데), không có thì ㄴ데 (비싼데). 있다/없다 + 는데. Danh từ + 인데. " +
        "Quá khứ: 았/었는데 (했는데). Nghĩa: nêu bối cảnh để người nghe hiểu câu sau (\"mình làm ở quán, và…\"), hoặc đối lập nhẹ (\"tuy… nhưng\").",
        "Verb + 는데: 일하는데, 먹는데. Adjective + (으)ㄴ데: final consonant → 은데 (높은데), none → ㄴ데 (비싼데). 있다/없다 + 는데. Noun + 인데. " +
        "Past: 았/었는데 (했는데). Meaning: sets the background for the next clause, or a mild contrast (\"although…\")."
      ),
      examples: [
        { t: "저는 카페에서 일하는데 재미있어요.", vi: "Mình làm ở quán cà phê, và thấy thú vị." },
        { t: "시급은 높은데 일이 힘들어요.", vi: "Tiền công cao nhưng công việc vất vả." },
        { t: "면접을 봤는데 사장님이 친절했어요.", vi: "Mình đi phỏng vấn, bà chủ rất thân thiện." },
        { t: "저는 학생인데 아르바이트를 구해요.", vi: "Mình là học sinh và đang tìm việc làm thêm." },
        { t: "지금 손님이 없는데 같이 쉬어요.", vi: "Bây giờ không có khách, mình cùng nghỉ nhé." },
      ],
      quiz: [
        fill("시급이 높___ 일이 힘들어요.", "은데", ["은데", "는데", "인데"], ["높다 có phụ âm cuối: 높은데.", "높다 has a final consonant: 높은데."]),
        mc(["Câu nào đúng?", "Which sentence is correct?"], ["카페에서 일하는데 재미있어요.", "카페에서 일한데 재미있어요.", "카페에서 일하은데 재미있어요."], 0),
        order(["저는", "주말에", "일하는데", "힘들어요."]),
        mc(["~(으)ㄴ/는데 dùng để làm gì?", "What is ~(으)ㄴ/는데 used for?"], ["Nêu bối cảnh hoặc đối lập nhẹ", "Nói việc đã xong", "Nói ý muốn"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: tìm việc làm thêm", "Listening: looking for a part-time job"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 아르바이트를 구하는데 같이 찾아 줄래요?", vi: "Lan ơi, mình đang tìm việc làm thêm, bạn tìm giúp mình nhé?" },
        { who: "B", t: "그래요. 민수 씨는 어떤 일을 하고 싶어요?", vi: "Được. Min-su muốn làm công việc gì?" },
        { who: "A", t: "카페에서 일하고 싶은데 경험이 없어요.", vi: "Mình muốn làm ở quán cà phê nhưng chưa có kinh nghiệm." },
        { who: "B", t: "저는 서점에서 일하는데 시급이 높지 않아요.", vi: "Mình làm ở hiệu sách, tiền công không cao." },
        { who: "A", t: "그래도 사장님이 친절하죠?", vi: "Dù vậy bà chủ cũng thân thiện chứ?" },
        { who: "B", t: "네, 친절한데 손님이 많은 날은 힘들어요.", vi: "Vâng, thân thiện, nhưng ngày đông khách thì vất vả." },
        { who: "A", t: "저도 지원해 볼게요. 면접은 언제예요?", vi: "Mình cũng sẽ thử nộp đơn. Phỏng vấn khi nào vậy?" },
        { who: "B", t: "다음 주 월요일인데 오후 세 시예요.", vi: "Thứ hai tuần sau, lúc ba giờ chiều." },
      ],
      quiz: [
        mc(["Min-su đang tìm gì?", "What is Min-su looking for?"], ["Một việc làm thêm", "Một cuốn sách", "Một quán cà phê"], 0),
        mc(["Lan làm ở đâu?", "Where does Lan work?"], ["Quán cà phê", "Hiệu sách", "Bệnh viện"], 1),
        listen("카페에서 일하고 싶은데 경험이 없어요.", ["카페에서 일하고 싶은데 경험이 없어요.", "카페에서 일하는데 경험이 많아요.", "서점에서 일하고 싶은데 시급이 낮아요."], 0),
        mc(["Phỏng vấn lúc mấy giờ?", "What time is the interview?"], ["Hai giờ", "Ba giờ chiều", "Chín giờ sáng"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phỏng vấn làm thêm", "Talk to the AI teacher: a part-time interview"),
    body: {
      goal: L("Trả lời buổi phỏng vấn: nói bạn muốn làm gì, có kinh nghiệm gì, bằng ~(으)ㄴ/는데.", "Answer a short interview: say what job you want and your experience with ~(으)ㄴ/는데."),
      mustUse: ["는데", "아르바이트", "경험", "지원"],
      opener: { t: "안녕하세요. 면접을 시작할게요. 왜 이 아르바이트에 지원했어요?", vi: "Xin chào. Mình bắt đầu buổi phỏng vấn nhé. Vì sao bạn nộp đơn vào việc làm thêm này?" },
      persona: "new-friend",
      sit: "interview",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㄴ/는데 đúng", "Uses ~(으)ㄴ/는데 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: giới thiệu bản thân khi xin việc", "Task: introduce yourself for a job"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em muốn làm việc gì, em có kinh nghiệm hay không, vì sao em phù hợp.", "Say 3 to 4 sentences: what job you want, whether you have experience and why you suit it."),
      model: { t: "저는 서점에서 일하고 싶은데 경험은 없어요. 책을 좋아하는데 손님한테 친절하게 말할 수 있어요. 열심히 일할게요.", vi: "Mình muốn làm ở hiệu sách nhưng chưa có kinh nghiệm. Mình thích sách và có thể nói chuyện thân thiện với khách. Mình sẽ làm việc chăm chỉ." },
      rubric: R(["Nói được công việc và kinh nghiệm", "Says the job and experience"], ["Dùng ~(으)ㄴ/는데 đúng", "Uses ~(으)ㄴ/는데 correctly"]),
    },
  },
  test: [
    mc(["\"시급\" nghĩa là gì?", "What does 시급 mean?"], ["Tiền công theo giờ", "Lương tháng", "Khách hàng"], 0),
    mc(["\"면접\" nghĩa là gì?", "What does 면접 mean?"], ["Buổi phỏng vấn", "Việc làm thêm", "Kinh nghiệm"], 0),
    mc(["\"그만둬요\" nghĩa là gì?", "What does 그만둬요 mean?"], ["Nghỉ việc", "Nộp đơn", "Tìm việc"], 0),
    mc(["\"구해요\" nghĩa là gì?", "What does 구해요 mean?"], ["Tìm (việc)", "Làm việc", "Nghỉ ngơi"], 0),
    fill("이 가방은 비싼___ 디자인이 예뻐요.", "데", ["데", "는데", "은데"], ["비싸다 không có phụ âm cuối: 비싼데.", "비싸다 has no final consonant: 비싼데."]),
    fill("저는 카페에서 일하___ 재미있어요.", "는데", ["는데", "은데", "인데"]),
    fill("저는 학생___ 아르바이트를 해요.", "인데", ["인데", "는데", "은데"]),
    fill("어제 면접을 ___ 사장님이 친절했어요.", "봤는데", ["봤는데", "보는데", "본데"]),
    order(["시급은", "높은데", "일이", "힘들어요."]),
    order(["면접을", "봤는데", "긴장했어요."]),
    listen("시급은 높은데 일이 힘들어요.", ["시급은 높은데 일이 힘들어요.", "시급은 낮은데 일이 쉬워요.", "월급은 많은데 손님이 없어요."], 0),
    listen("저는 학생인데 아르바이트를 구해요.", ["저는 선생님인데 아르바이트를 해요.", "저는 학생인데 아르바이트를 구해요.", "저는 학생인데 면접을 봤어요."], 1),
  ],
});
