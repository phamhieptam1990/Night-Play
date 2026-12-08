/* Chương 1: Cuộc sống ở trường (고 있어요: đang làm gì) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(1, {
  title: L("Cuộc sống ở trường", "School life"),
  cando: {
    vi: ["Nói mình hoặc bạn đang làm gì bằng ~고 있어요", "Nói về lớp học, bài tập và kiểm tra", "Hỏi bạn đang làm gì lúc này"],
    en: ["I can say what I or a friend is doing with ~고 있어요", "I can talk about class, homework and tests", "I can ask a friend what they are doing now"],
  },
  vocab: {
    title: L("Từ vựng: trường học", "Vocabulary: school"),
    words: [
      { t: "교실", vi: "lớp học, phòng học", ipa: "gyosil", ex: "교실에 학생이 많아요.", exVi: "Trong lớp học có nhiều học sinh." },
      { t: "숙제", vi: "bài tập về nhà", ipa: "sukje", ex: "저는 숙제를 해요.", exVi: "Mình làm bài tập về nhà." },
      { t: "시험", vi: "bài kiểm tra, kỳ thi", ipa: "siheom", ex: "내일 시험이 있어요.", exVi: "Ngày mai có bài kiểm tra." },
      { t: "수업", vi: "tiết học, giờ học", ipa: "sueop", ex: "수업이 아홉 시에 시작해요.", exVi: "Tiết học bắt đầu lúc chín giờ." },
      { t: "쉬는 시간", vi: "giờ ra chơi, giờ nghỉ", ipa: "swineun sigan", ex: "쉬는 시간에 친구하고 놀아요.", exVi: "Giờ ra chơi mình chơi với bạn." },
      { t: "칠판", vi: "cái bảng", ipa: "chilpan", ex: "선생님이 칠판을 지워요.", exVi: "Cô giáo lau bảng." },
      { t: "가르쳐요", vi: "dạy", ipa: "gareuchyeoyo", ex: "선생님이 한국어를 가르쳐요.", exVi: "Cô giáo dạy tiếng Hàn." },
      { t: "배워요", vi: "học (một môn, một kỹ năng)", ipa: "baewoyo", ex: "저는 한국어를 배워요.", exVi: "Mình học tiếng Hàn." },
      { t: "읽어요", vi: "đọc", ipa: "ilgeoyo", ex: "저는 매일 책을 읽어요.", exVi: "Ngày nào mình cũng đọc sách." },
      { t: "써요", vi: "viết", ipa: "sseoyo", ex: "공책에 이름을 써요.", exVi: "Mình viết tên vào vở." },
      { t: "들어요", vi: "nghe", ipa: "deureoyo", ex: "선생님 말씀을 잘 들어요.", exVi: "Mình nghe lời cô giáo nói rất kỹ." },
      { t: "질문", vi: "câu hỏi", ipa: "jilmun", ex: "선생님, 질문이 있어요.", exVi: "Cô ơi, em có câu hỏi ạ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~고 있어요", "Grammar: ~go isseoyo"),
    body: {
      point: L("Nói việc đang diễn ra bằng ~고 있어요", "Saying what is happening now with ~고 있어요"),
      rule: L(
        "Mẫu câu: động từ (bỏ 다) + 고 있어요 = đang làm gì. Không đổi theo phụ âm cuối: 하고 있어요, 읽고 있어요, 듣고 있어요. " +
        "Hỏi: 지금 뭐 하고 있어요? (Bạn đang làm gì?). Thường đi với 지금 (bây giờ). Quá khứ: 고 있었어요 (đã đang làm).",
        "Pattern: verb stem + 고 있어요 = is doing. The ending does not change with a final consonant: 하고 있어요, 읽고 있어요, 듣고 있어요. " +
        "Ask: 지금 뭐 하고 있어요? (What are you doing?). Often used with 지금 (now). Past: 고 있었어요 (was doing)."
      ),
      examples: [
        { t: "저는 숙제를 하고 있어요.", vi: "Mình đang làm bài tập." },
        { t: "지은 씨는 책을 읽고 있어요.", vi: "Ji-eun đang đọc sách." },
        { t: "민수 씨는 음악을 듣고 있어요.", vi: "Min-su đang nghe nhạc." },
        { t: "선생님이 한국어를 가르치고 있어요.", vi: "Cô giáo đang dạy tiếng Hàn." },
        { t: "지금 뭐 하고 있어요?", vi: "Bây giờ bạn đang làm gì?" },
        { t: "저는 수업을 듣고 있어요.", vi: "Mình đang nghe giảng." },
      ],
      quiz: [
        fill("저는 지금 숙제를 하___ 있어요.", "고", ["고", "서", "면"], ["Đang làm gì: động từ + 고 있어요.", "Doing now: verb + 고 있어요."]),
        mc(["Câu nào nghĩa là \"Mình đang đọc sách\"?", "Which sentence means \"I am reading a book\"?"], ["책을 읽고 있어요.", "책을 읽고 싶어요.", "책을 읽을까요?"], 0),
        order(["지금", "뭐", "하고", "있어요?"]),
        mc(["\"듣고 있어요\" nghĩa là gì?", "What does 듣고 있어요 mean?"], ["Đang nghe", "Đã nghe", "Muốn nghe"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: giờ ra chơi", "Listening: break time"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 지금 뭐 하고 있어요?", vi: "Lan, bây giờ bạn đang làm gì?" },
        { who: "B", t: "숙제를 하고 있어요. 민수 씨는요?", vi: "Mình đang làm bài tập. Còn Min-su?" },
        { who: "A", t: "저는 책을 읽고 있어요. 지은 씨는 뭐 해요?", vi: "Mình đang đọc sách. Ji-eun làm gì vậy?" },
        { who: "B", t: "지은 씨는 선생님한테 질문하고 있어요.", vi: "Ji-eun đang hỏi cô giáo." },
        { who: "A", t: "아, 그래요? 지금 쉬는 시간이에요.", vi: "À, vậy à? Bây giờ là giờ ra chơi mà." },
        { who: "B", t: "그럼 같이 놀아요!", vi: "Vậy thì mình cùng chơi nhé!" },
        { who: "A", t: "네, 좋아요. 숙제는 이따가 해요.", vi: "Ừ, được. Bài tập để lát nữa làm." },
        { who: "B", t: "좋아요! 교실 앞에서 만나요.", vi: "Được! Mình gặp nhau trước lớp học nhé." },
      ],
      quiz: [
        mc(["Lan đang làm gì?", "What is Lan doing?"], ["Làm bài tập", "Đọc sách", "Hỏi cô giáo"], 0),
        mc(["Ji-eun đang làm gì?", "What is Ji-eun doing?"], ["Đọc sách", "Hỏi cô giáo", "Nghe nhạc"], 1),
        listen("저는 책을 읽고 있어요.", ["저는 책을 읽고 있어요.", "저는 숙제를 하고 있어요.", "저는 음악을 듣고 있어요."], 0),
        mc(["Họ hẹn gặp ở đâu?", "Where do they agree to meet?"], ["Trước lớp học", "Ở thư viện", "Ở sân trường"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bạn đang làm gì?", "Talk to the AI teacher: what are you doing?"),
    body: {
      goal: L("Nói em đang làm gì ở trường và hỏi bạn đang làm gì.", "Say what you are doing at school and ask what your friend is doing."),
      mustUse: ["고 있어요", "숙제", "수업", "지금"],
      opener: { t: "안녕하세요! 지금 뭐 하고 있어요?", vi: "Xin chào! Bây giờ bạn đang làm gì?" },
      persona: "school-lunch",
      sit: "teacher",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~고 있어요 đúng", "Uses ~고 있어요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: mọi người đang làm gì", "Task: what is everyone doing"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em đang làm gì trong lớp, hai bạn của em đang làm gì.", "Say 3 to 4 sentences: what you are doing in class and what two friends are doing."),
      model: { t: "저는 교실에서 숙제를 하고 있어요. 지은 씨는 책을 읽고 있어요. 민수 씨는 질문하고 있어요.", vi: "Mình đang làm bài tập trong lớp. Ji-eun đang đọc sách. Min-su đang đặt câu hỏi." },
      rubric: R(["Nói được việc mình và bạn đang làm", "Says what you and friends are doing"], ["Dùng ~고 있어요 đúng", "Uses ~고 있어요 correctly"]),
    },
  },
  test: [
    mc(["\"숙제\" nghĩa là gì?", "What does 숙제 mean?"], ["Bài tập về nhà", "Bài kiểm tra", "Cái bảng"], 0),
    mc(["\"시험\" nghĩa là gì?", "What does 시험 mean?"], ["Bài kiểm tra", "Lớp học", "Câu hỏi"], 0),
    mc(["\"쉬는 시간\" nghĩa là gì?", "What does 쉬는 시간 mean?"], ["Giờ ra chơi", "Giờ học", "Giờ ăn"], 0),
    mc(["\"가르쳐요\" nghĩa là gì?", "What does 가르쳐요 mean?"], ["Dạy", "Học", "Đọc"], 0),
    fill("저는 지금 책을 읽___ 있어요.", "고", ["고", "서", "면"]),
    fill("선생님이 칠판에 글씨를 ___ 있어요.", "쓰고", ["쓰고", "쓰서", "쓰면"], ["쓰다 + 고 있어요 = đang viết.", "쓰다 + 고 있어요 = is writing."]),
    fill("지금 뭐 하고 ___?", "있어요", ["있어요", "싶어요", "주세요"]),
    fill("선생님, ___이 있어요.", "질문", ["질문", "칠판", "교실"]),
    order(["숙제를", "하고", "있어요."]),
    order(["민수", "씨는", "음악을", "듣고", "있어요."]),
    listen("지금 쉬는 시간이에요.", ["지금 쉬는 시간이에요.", "지금 수업 시간이에요.", "내일 시험이에요."], 0),
    listen("선생님이 한국어를 가르치고 있어요.", ["선생님이 한국어를 배우고 있어요.", "선생님이 한국어를 가르치고 있어요.", "선생님이 칠판을 보고 있어요."], 1),
  ],
});
