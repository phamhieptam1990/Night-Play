/* Chương 6: Du học (더라고요: kể điều mình tự thấy; 던: định ngữ hồi tưởng) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(6, {
  title: L("Du học", "Studying abroad"),
  cando: {
    vi: ["Kể điều mình tự thấy, tự trải nghiệm bằng ~더라고요", "Nhắc lại nơi chốn, đồ vật quen thuộc trong quá khứ bằng ~던", "Nói về du học, học bổng và thích nghi với môi trường mới"],
    en: ["I can tell what I saw and experienced with ~더라고요", "I can recall familiar places and things with ~던", "I can talk about studying abroad, scholarships and adapting"],
  },
  vocab: {
    title: L("Từ vựng: đi du học", "Vocabulary: studying abroad"),
    words: [
      { t: "유학", vi: "du học", ipa: "yuhak", ex: "저는 내년에 한국으로 유학을 가요.", exVi: "Năm sau mình đi du học Hàn Quốc." },
      { t: "장학금", vi: "học bổng", ipa: "janghakgeum", ex: "성적이 좋아서 장학금을 받았어요.", exVi: "Điểm tốt nên mình nhận được học bổng." },
      { t: "기숙사", vi: "ký túc xá", ipa: "gisuksa", ex: "기숙사에서 친구와 같이 살아요.", exVi: "Mình sống cùng bạn trong ký túc xá." },
      { t: "비자", vi: "thị thực, visa", ipa: "bija", ex: "유학 비자를 신청했어요.", exVi: "Mình đã đăng ký visa du học." },
      { t: "어학연수", vi: "khoá học ngoại ngữ ở nước ngoài", ipa: "eohangnyeonsu", ex: "방학에 어학연수를 가려고 해요.", exVi: "Kỳ nghỉ mình định đi học ngoại ngữ ở nước ngoài." },
      { t: "입학해요", vi: "nhập học", ipa: "ipakaeyo", ex: "삼월에 대학교에 입학해요.", exVi: "Tháng ba mình nhập học đại học." },
      { t: "졸업해요", vi: "tốt nghiệp", ipa: "joreopaeyo", ex: "내년에 고등학교를 졸업해요.", exVi: "Năm sau mình tốt nghiệp cấp ba." },
      { t: "학비", vi: "học phí", ipa: "hakbi", ex: "학비가 비싸서 걱정이에요.", exVi: "Học phí đắt nên mình lo lắng." },
      { t: "적응해요", vi: "thích nghi", ipa: "jeogeunghaeyo", ex: "새로운 환경에 빨리 적응해요.", exVi: "Mình thích nghi nhanh với môi trường mới." },
      { t: "외로워요", vi: "cô đơn", ipa: "oeroweoyo", ex: "혼자 있으면 가끔 외로워요.", exVi: "Ở một mình thì đôi khi mình thấy cô đơn." },
      { t: "향수병", vi: "bệnh nhớ nhà", ipa: "hyangsubyeong", ex: "한 달이 지나니까 향수병이 생겼어요.", exVi: "Qua một tháng thì mình bị nhớ nhà." },
      { t: "교환 학생", vi: "sinh viên trao đổi", ipa: "gyohwan haksaeng", ex: "저는 교환 학생으로 일본에 갔어요.", exVi: "Mình sang Nhật làm sinh viên trao đổi." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~더라고요, ~던", "Grammar: ~더라고요, ~던"),
    body: {
      point: L("Kể điều mình tự thấy và nhắc lại chuyện đã qua", "Telling what you saw yourself and recalling the past"),
      rule: L(
        "~더라고요 = kể lại điều mình TỰ THẤY, TỰ NGHE, TỰ TRẢI NGHIỆM trong quá khứ (\"hoá ra là…\", \"mình thấy là…\"). Động từ/tính từ + 더라고요 (춥더라고요, 공부하더라고요); danh từ + (이)더라고요. " +
        "Chủ ngữ thường là người khác hoặc sự vật; với ngôi thứ nhất chỉ dùng cho điều mình mới nhận ra hoặc cảm giác. " +
        "~던 = định ngữ hồi tưởng: động từ + 던 (살던 집 = nhà từng ở; 읽던 책 = cuốn đang đọc dở), tính từ + 던 (작던 아이).",
        "~더라고요 = tell what you YOURSELF saw, heard or experienced in the past (\"it turned out…\"). Verb/adjective + 더라고요; noun + (이)더라고요. " +
        "The subject is usually someone or something else; with \"I\" it only expresses a realization or feeling. " +
        "~던 = retrospective modifier: verb + 던 (살던 집 = the house I used to live in; 읽던 책 = the book I was reading), adjective + 던."
      ),
      examples: [
        { t: "기숙사 방이 생각보다 작더라고요.", vi: "Phòng ký túc xá nhỏ hơn mình nghĩ đấy." },
        { t: "한국 학생들은 도서관에서 밤늦게까지 공부하더라고요.", vi: "Mình thấy sinh viên Hàn học ở thư viện đến tận khuya." },
        { t: "처음에는 정말 외롭더라고요.", vi: "Lúc đầu mình thấy cô đơn thật." },
        { t: "장학금을 받은 친구가 정말 기뻐하더라고요.", vi: "Người bạn nhận học bổng vui lắm, mình thấy vậy." },
        { t: "어릴 때 살던 집이 그리워요.", vi: "Mình nhớ ngôi nhà từng sống hồi nhỏ." },
        { t: "제가 읽던 책을 친구한테 줬어요.", vi: "Mình đã cho bạn cuốn sách mình đang đọc dở." },
      ],
      quiz: [
        fill("한국 학생들은 밤늦게까지 공부하___ 라고요.", "더", ["더", "는", "던"]),
        fill("어릴 때 살___ 집이 그리워요.", "던", ["던", "는", "은"]),
        mc(["Chọn câu đúng khi kể điều mình tự thấy.", "Choose the correct sentence for something you saw yourself."], ["기숙사 방이 작더라고요.", "기숙사 방이 작더요.", "기숙사 방이 작던요."], 0),
        order(["제가", "읽던", "책을", "친구한테", "줬어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: cuộc sống sinh viên trao đổi", "Listening: life as an exchange student"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 교환 학생 생활은 어때요?", vi: "Lan, cuộc sống sinh viên trao đổi thế nào?" },
        { who: "B", t: "처음에는 외롭더라고요. 향수병도 생겼어요.", vi: "Lúc đầu mình thấy cô đơn lắm. Mình còn bị nhớ nhà nữa." },
        { who: "A", t: "기숙사는 괜찮아요?", vi: "Ký túc xá có ổn không?" },
        { who: "B", t: "생각보다 작더라고요. 그래도 친구가 많아서 좋아요.", vi: "Nhỏ hơn mình nghĩ. Nhưng có nhiều bạn nên mình thấy vui." },
        { who: "A", t: "한국 학생들은 어때요?", vi: "Còn các bạn sinh viên Hàn thì sao?" },
        { who: "B", t: "도서관에서 밤늦게까지 공부하더라고요. 저도 열심히 해야겠어요.", vi: "Họ học ở thư viện đến tận khuya. Mình cũng phải cố gắng hơn." },
        { who: "A", t: "장학금도 받았다고 들었어요.", vi: "Nghe nói bạn còn nhận được học bổng." },
        { who: "B", t: "네, 덕분에 학비 걱정이 줄었어요. 이제 잘 적응하고 있어요.", vi: "Vâng, nhờ vậy nỗi lo học phí giảm bớt. Giờ mình đang thích nghi tốt." },
      ],
      quiz: [
        mc(["Lúc đầu Lan cảm thấy thế nào?", "How did Lan feel at first?"], ["Cô đơn", "Rất vui", "Tức giận"], 0),
        mc(["Ký túc xá thế nào?", "What was the dormitory like?"], ["Nhỏ hơn dự đoán", "Rất lớn", "Rất bẩn"], 0),
        listen("도서관에서 밤늦게까지 공부하더라고요.", ["도서관에서 밤늦게까지 공부하더라고요.", "도서관에서 밤늦게까지 공부하려고요.", "도서관에서 일찍까지 공부하더라고요."], 0),
        mc(["Nhờ đâu mà nỗi lo học phí giảm?", "What reduced the worry about tuition?"], ["Học bổng", "Làm thêm", "Bố mẹ gửi tiền"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: điều em thấy ở nơi mới", "Talk to the AI teacher: what you noticed in a new place"),
    body: {
      goal: L("Kể điều em tự thấy khi sống ở nơi mới bằng ~더라고요 và nhắc một kỷ niệm bằng ~던.", "Tell what you saw yourself in a new place with ~더라고요 and recall a memory with ~던."),
      mustUse: ["더라고요", "던", "유학", "적응"],
      opener: { t: "유학 생활은 어땠어요? 가서 뭘 보고 놀랐어요?", vi: "Cuộc sống du học thế nào? Đến đó bạn thấy gì mà ngạc nhiên?" },
      persona: "new-friend",
      sit: "course",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~더라고요 và ~던 đúng", "Uses ~더라고요 and ~던 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kể về nơi mới", "Task: tell about a new place"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: điều em tự thấy ở một nơi mới (~더라고요) và một kỷ niệm về nơi cũ (~던).", "Say 3 to 4 sentences: what you saw yourself in a new place (~더라고요) and a memory of the old place (~던)."),
      model: { t: "기숙사 방이 생각보다 작더라고요. 한국 학생들은 밤늦게까지 공부하더라고요. 그래도 저는 어릴 때 살던 집이 가끔 그리워요.", vi: "Phòng ký túc xá nhỏ hơn mình nghĩ. Mình thấy sinh viên Hàn học đến tận khuya. Nhưng thỉnh thoảng mình vẫn nhớ ngôi nhà từng sống hồi nhỏ." },
      rubric: R(["Kể được điều tự thấy và một kỷ niệm", "Tells what you saw and a memory"], ["Dùng ~더라고요 và ~던 đúng", "Uses ~더라고요 and ~던 correctly"]),
    },
  },
  test: [
    mc(["\"유학\" nghĩa là gì?", "What does 유학 mean?"], ["Du học", "Nhập học", "Tốt nghiệp"], 0),
    mc(["\"장학금\" nghĩa là gì?", "What does 장학금 mean?"], ["Học bổng", "Học phí", "Tiền thuê"], 0),
    mc(["\"적응해요\" nghĩa là gì?", "What does 적응해요 mean?"], ["Thích nghi", "Tốt nghiệp", "Đăng ký"], 0),
    mc(["\"향수병\" nghĩa là gì?", "What does 향수병 mean?"], ["Bệnh nhớ nhà", "Cô đơn", "Ký túc xá"], 0),
    fill("날씨가 정말 춥___ 라고요.", "더", ["더", "는", "던"]),
    fill("친구가 먹___ 빵을 저한테 줬어요.", "던", ["던", "더", "는"]),
    fill("제가 어릴 때 다니___ 학교는 지금 없어요.", "던", ["던", "는", "은"]),
    fill("그 식당은 사람이 정말 많___ 라고요.", "더", ["더", "던", "는"]),
    order(["기숙사", "방이", "생각보다", "작더라고요."]),
    order(["제가", "살던", "집이", "그리워요."]),
    listen("처음에는 정말 외롭더라고요.", ["처음에는 정말 외롭더라고요.", "처음에는 정말 외롭대요.", "처음에는 정말 외롭겠어요."], 0),
    listen("장학금을 받은 친구가 정말 기뻐하더라고요.", ["장학금을 받은 친구가 정말 기뻐하려고요.", "장학금을 받은 친구가 정말 기뻐하더라고요.", "장학금을 받은 친구가 정말 기뻐한대요."], 1),
  ],
});
