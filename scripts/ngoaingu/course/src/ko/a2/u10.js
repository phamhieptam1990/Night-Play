/* Chương 10: Kế hoạch tương lai ((으)ㄹ 거예요: sẽ, 기 전에: trước khi, (으)ㄴ 후에: sau khi) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(10, {
  title: L("Kế hoạch tương lai", "Future plans"),
  cando: {
    vi: ["Nói kế hoạch và ước mơ bằng ~(으)ㄹ 거예요", "Nói thứ tự việc bằng ~기 전에 và ~(으)ㄴ 후에", "Hỏi bạn có kế hoạch gì cho kỳ nghỉ"],
    en: ["I can talk about plans and dreams with ~(으)ㄹ 거예요", "I can say the order of things with ~기 전에 and ~(으)ㄴ 후에", "I can ask a friend about holiday plans"],
  },
  vocab: {
    title: L("Từ vựng: kế hoạch và ước mơ", "Vocabulary: plans and dreams"),
    words: [
      { t: "계획", vi: "kế hoạch", ipa: "gyehoek", ex: "방학 계획이 있어요?", exVi: "Bạn có kế hoạch cho kỳ nghỉ không?" },
      { t: "방학", vi: "kỳ nghỉ (của học sinh)", ipa: "banghak", ex: "방학에 뭐 할 거예요?", exVi: "Kỳ nghỉ bạn sẽ làm gì?" },
      { t: "내년", vi: "năm sau", ipa: "naenyeon", ex: "내년에 열 살이 돼요.", exVi: "Sang năm mình lên mười tuổi." },
      { t: "다음 주", vi: "tuần sau", ipa: "daeum ju", ex: "다음 주에 시험이 있어요.", exVi: "Tuần sau có bài kiểm tra." },
      { t: "나중에", vi: "sau này, lúc khác", ipa: "najunge", ex: "나중에 또 만나요.", exVi: "Hẹn gặp lại lần sau nhé." },
      { t: "꿈", vi: "ước mơ", ipa: "kkum", ex: "제 꿈은 가수예요.", exVi: "Ước mơ của mình là làm ca sĩ." },
      { t: "요리사", vi: "đầu bếp", ipa: "yorisa", ex: "저는 요리사가 될 거예요.", exVi: "Mình sẽ trở thành đầu bếp." },
      { t: "가수", vi: "ca sĩ", ipa: "gasu", ex: "지은 씨는 가수가 될 거예요.", exVi: "Ji-eun sẽ trở thành ca sĩ." },
      { t: "과학자", vi: "nhà khoa học", ipa: "gwahakja", ex: "과학자가 되고 싶어요.", exVi: "Mình muốn trở thành nhà khoa học." },
      { t: "준비해요", vi: "chuẩn bị", ipa: "junbihaeyo", ex: "시험을 준비해요.", exVi: "Mình chuẩn bị cho bài kiểm tra." },
      { t: "연습해요", vi: "luyện tập", ipa: "yeonseuphaeyo", ex: "매일 노래를 연습해요.", exVi: "Ngày nào mình cũng luyện hát." },
      { t: "돼요", vi: "trở thành, thành", ipa: "dwaeyo", ex: "내년에 열 살이 돼요.", exVi: "Sang năm mình thành mười tuổi." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 거예요, ~기 전에, ~(으)ㄴ 후에", "Grammar: ~(eu)l geoyeyo, ~gi jeone, ~(eu)n hue"),
    body: {
      point: L("Nói việc sẽ làm và thứ tự trước/sau", "Saying what you will do and the order of events"),
      rule: L(
        "~(으)ㄹ 거예요 = sẽ (dự định): gốc không có phụ âm cuối thì thêm ㄹ 거예요 (갈 거예요), có phụ âm cuối thì thêm 을 거예요 (먹을 거예요), gốc có ㄹ giữ nguyên (만들 거예요). " +
        "~기 전에 = trước khi (gốc + 기 전에: 자기 전에; danh từ + 전에: 식사 전에). ~(으)ㄴ 후에 = sau khi (gốc không phụ âm cuối + ㄴ 후에: 간 후에; có: 은 후에: 먹은 후에; danh từ + 후에).",
        "~(으)ㄹ 거예요 = will (a plan): add ㄹ 거예요 to a stem without a final consonant (갈 거예요), 을 거예요 with one (먹을 거예요); a stem ending in ㄹ stays (만들 거예요). " +
        "~기 전에 = before (stem + 기 전에: 자기 전에; noun + 전에: 식사 전에). ~(으)ㄴ 후에 = after (stem without final consonant + ㄴ 후에: 간 후에; with one: 은 후에: 먹은 후에; noun + 후에)."
      ),
      examples: [
        { t: "내일 친구를 만날 거예요.", vi: "Ngày mai mình sẽ gặp bạn." },
        { t: "방학에 제주도에 갈 거예요.", vi: "Kỳ nghỉ mình sẽ đi Jeju." },
        { t: "저는 가수가 될 거예요.", vi: "Mình sẽ trở thành ca sĩ." },
        { t: "자기 전에 이를 닦아요.", vi: "Trước khi ngủ mình đánh răng." },
        { t: "밥을 먹은 후에 숙제를 해요.", vi: "Sau khi ăn cơm mình làm bài tập." },
        { t: "학교에 가기 전에 아침을 먹어요.", vi: "Trước khi đến trường mình ăn sáng." },
      ],
      quiz: [
        fill("내일 친구를 만날 ___.", "거예요", ["거예요", "수 있어요", "고 있어요"]),
        fill("자기 ___ 이를 닦아요.", "전에", ["전에", "후에", "보다"], ["전에 = trước khi.", "전에 = before."]),
        mc(["Câu nào nghĩa là \"Sau khi ăn cơm thì làm bài tập\"?", "Which means \"After eating I do homework\"?"], ["밥을 먹은 후에 숙제를 해요.", "밥을 먹기 후에 숙제를 해요.", "밥을 먹는 전에 숙제를 해요."], 0),
        order(["방학에", "제주도에", "갈", "거예요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kế hoạch kỳ nghỉ", "Listening: holiday plans"),
    body: {
      dialog: [
        { who: "A", t: "방학 계획이 있어요?", vi: "Bạn có kế hoạch cho kỳ nghỉ không?" },
        { who: "B", t: "네, 다음 주에 제주도에 갈 거예요.", vi: "Có, tuần sau mình sẽ đi Jeju." },
        { who: "A", t: "와, 좋아요! 가기 전에 뭐 할 거예요?", vi: "Ôi, hay quá! Trước khi đi bạn sẽ làm gì?" },
        { who: "B", t: "여행 준비를 할 거예요.", vi: "Mình sẽ chuẩn bị cho chuyến đi." },
        { who: "A", t: "여행에서 뭐 할 거예요?", vi: "Trong chuyến đi bạn sẽ làm gì?" },
        { who: "B", t: "사진을 찍을 거예요. 바다에서 수영도 할 거예요.", vi: "Mình sẽ chụp ảnh. Mình cũng sẽ bơi ở biển." },
        { who: "A", t: "저는 방학에 노래를 연습할 거예요. 제 꿈은 가수예요.", vi: "Kỳ nghỉ mình sẽ luyện hát. Ước mơ của mình là làm ca sĩ." },
        { who: "B", t: "와, 멋있어요!", vi: "Ôi, tuyệt quá!" },
      ],
      quiz: [
        mc(["Khi nào người B đi Jeju?", "When is B going to Jeju?"], ["Tuần sau", "Năm sau", "Hôm nay"], 0),
        mc(["Trước khi đi, B làm gì?", "What will B do before going?"], ["Chuẩn bị chuyến đi", "Học bài", "Dọn phòng"], 0),
        mc(["Ước mơ của người A là gì?", "What is A's dream?"], ["Ca sĩ", "Đầu bếp", "Nhà khoa học"], 0),
        listen("사진을 찍을 거예요.", ["사진을 찍을 거예요.", "사진을 찍어 봤어요.", "사진을 찍고 있어요."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch của em", "Talk to the AI teacher: your plans"),
    body: {
      goal: L("Nói kế hoạch kỳ nghỉ, việc em làm trước hoặc sau đó và ước mơ của em.", "Tell about your holiday plans, what you do before or after, and your dream."),
      mustUse: ["거예요", "기 전에", "후에", "꿈"],
      opener: { t: "안녕하세요! 방학에 뭐 할 거예요?", vi: "Xin chào! Kỳ nghỉ bạn sẽ làm gì?" },
      persona: "buddy",
      sit: "weekend",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㄹ 거예요, ~기 전에, ~(으)ㄴ 후에 đúng", "Uses ~(으)ㄹ 거예요, ~기 전에, ~(으)ㄴ 후에 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kế hoạch và ước mơ", "Task: plans and dreams"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: kỳ nghỉ em sẽ làm gì, em làm gì trước hoặc sau đó và ước mơ của em.", "Say 3 to 4 sentences: what you will do in the holidays, what you do before or after, and your dream."),
      model: { t: "방학에 바다에 갈 거예요. 가기 전에 준비를 해요. 다녀온 후에 숙제를 할 거예요. 제 꿈은 요리사예요.", vi: "Kỳ nghỉ mình sẽ đi biển. Trước khi đi mình chuẩn bị. Sau khi về mình sẽ làm bài tập. Ước mơ của mình là làm đầu bếp." },
      rubric: R(["Có kế hoạch, thứ tự việc và ước mơ", "Includes a plan, an order of events and a dream"], ["Dùng ~(으)ㄹ 거예요 và ~기 전에/~(으)ㄴ 후에 đúng", "Uses ~(으)ㄹ 거예요 and ~기 전에/~(으)ㄴ 후에 correctly"]),
    },
  },
  test: [
    mc(["\"계획\" nghĩa là gì?", "What does 계획 mean?"], ["Kế hoạch", "Ước mơ", "Kỳ nghỉ"], 0),
    mc(["\"내년\" nghĩa là gì?", "What does 내년 mean?"], ["Năm sau", "Tuần sau", "Hôm qua"], 0),
    mc(["\"꿈\" nghĩa là gì?", "What does 꿈 mean?"], ["Ước mơ", "Kế hoạch", "Bài tập"], 0),
    mc(["\"요리사\" nghĩa là gì?", "What does 요리사 mean?"], ["Đầu bếp", "Ca sĩ", "Nhà khoa học"], 0),
    fill("방학에 제주도에 갈 ___.", "거예요", ["거예요", "봤어요", "있어요"]),
    fill("저녁을 먹을 ___?", "거예요", ["거예요", "수 있어요", "돼요"], ["먹다 có phụ âm cuối: 먹을 거예요.", "먹다 has a final consonant: 먹을 거예요."]),
    fill("학교에 가기 ___ 아침을 먹어요.", "전에", ["전에", "후에", "보다"]),
    fill("숙제를 한 ___ 놀아요.", "후에", ["후에", "전에", "보다"]),
    order(["내일", "친구를", "만날", "거예요."]),
    order(["밥을", "먹은", "후에", "숙제를", "해요."]),
    listen("내년에 열 살이 돼요.", ["내년에 열 살이 돼요.", "다음 주에 열 살이 돼요.", "내년에 아홉 살이 돼요."], 0),
    listen("자기 전에 이를 닦아요.", ["자기 전에 이를 닦아요.", "자기 전에 손을 씻어요.", "먹기 전에 이를 닦아요."], 0),
  ],
});
