/* Chương 6: Lễ hội trường (게 되다: rồi thành ra; 아/어지다: trở nên) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(6, {
  title: L("Lễ hội trường", "The school festival"),
  cando: {
    vi: ["Nói sự việc dẫn đến một kết quả mới bằng ~게 되다", "Nói sự thay đổi bằng ~아/어지다", "Kể chuyện chuẩn bị cho lễ hội trường"],
    en: ["I can say how a new situation came about with ~게 되다", "I can say something changes with ~아/어지다", "I can tell a story about preparing for the school festival"],
  },
  vocab: {
    title: L("Từ vựng: lễ hội trường", "Vocabulary: the school festival"),
    words: [
      { t: "축제", vi: "lễ hội", ipa: "chukje", ex: "다음 주에 학교 축제가 있어요.", exVi: "Tuần sau có lễ hội trường." },
      { t: "공연", vi: "buổi biểu diễn", ipa: "gongyeon", ex: "저녁에 공연이 시작돼요.", exVi: "Buổi biểu diễn bắt đầu vào buổi tối." },
      { t: "무대", vi: "sân khấu", ipa: "mudae", ex: "무대 위에서 노래해요.", exVi: "Mình hát trên sân khấu." },
      { t: "동아리", vi: "câu lạc bộ", ipa: "dongari", ex: "저는 춤 동아리에 있어요.", exVi: "Mình ở câu lạc bộ nhảy." },
      { t: "부스", vi: "gian hàng", ipa: "buseu", ex: "우리 부스에서 떡볶이를 팔아요.", exVi: "Gian hàng của tụi mình bán tteokbokki." },
      { t: "포스터", vi: "áp phích", ipa: "poseuteo", ex: "복도에 포스터를 붙여요.", exVi: "Mình dán áp phích ở hành lang." },
      { t: "장기자랑", vi: "tiết mục tài năng", ipa: "janggijarang", ex: "장기자랑 시간에 춤을 춰요.", exVi: "Đến giờ tiết mục tài năng, mình nhảy." },
      { t: "관객", vi: "khán giả", ipa: "gwangaek", ex: "관객이 정말 많아요.", exVi: "Khán giả đông thật." },
      { t: "박수", vi: "tiếng vỗ tay", ipa: "baksu", ex: "모두 박수를 쳐요.", exVi: "Mọi người cùng vỗ tay." },
      { t: "참가해요", vi: "tham gia", ipa: "chamgahaeyo", ex: "저는 노래 대회에 참가해요.", exVi: "Mình tham gia cuộc thi hát." },
      { t: "응원해요", vi: "cổ vũ", ipa: "eungwonhaeyo", ex: "친구를 큰 소리로 응원해요.", exVi: "Mình cổ vũ bạn thật to." },
      { t: "기대돼요", vi: "mong chờ, háo hức", ipa: "gidaedwaeyo", ex: "축제가 정말 기대돼요.", exVi: "Mình rất háo hức với lễ hội." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~게 되다, ~아/어지다", "Grammar: ~ge doeda, ~a/eojida"),
    body: {
      point: L("Nói kết quả không do mình chọn bằng ~게 되다 và sự thay đổi bằng ~아/어지다", "Outcomes with ~게 되다 and changes with ~아/어지다"),
      rule: L(
        "~게 되다 = (rồi) thành ra, được/phải…: gắn vào gốc động từ hoặc tính từ, thường quá khứ ~게 됐어요: 동아리에 들어가게 됐어요 (mình vào câu lạc bộ, do hoàn cảnh/được chọn). " +
        "~아/어지다 gắn sau tính từ = trở nên: gốc có ㅏ/ㅗ thì 아지다 (좋아지다), còn lại 어지다 (커지다, 예뻐지다), 하다 → 해지다 (따뜻해지다). Quá khứ: 좋아졌어요 = đã trở nên tốt hơn.",
        "~게 되다 = come to / end up: attaches to a verb or adjective stem, usually past ~게 됐어요: 동아리에 들어가게 됐어요 (I ended up joining the club, by circumstance/being chosen). " +
        "~아/어지다 after an adjective = become: stem with ㅏ/ㅗ takes 아지다 (좋아지다), others 어지다 (커지다, 예뻐지다), 하다 → 해지다 (따뜻해지다). Past: 좋아졌어요 = became better."
      ),
      examples: [
        { t: "저는 연극 동아리에 들어가게 됐어요.", vi: "Mình đã vào câu lạc bộ kịch." },
        { t: "지은 씨는 무대에서 노래하게 됐어요.", vi: "Ji-eun được hát trên sân khấu." },
        { t: "연습을 많이 해서 춤이 좋아졌어요.", vi: "Vì tập nhiều nên điệu nhảy đã tốt hơn." },
        { t: "축제가 다가오면 학교가 시끄러워져요.", vi: "Khi lễ hội đến gần thì trường ồn ào hơn." },
        { t: "처음에는 무서웠는데 점점 재미있어졌어요.", vi: "Lúc đầu thấy sợ, nhưng dần dần thấy vui hơn." },
      ],
      quiz: [
        fill("연습을 해서 춤이 좋아___요.", "져", ["져", "지", "게"], ["Gốc tính từ + 지다: 좋아 + 지다 → 좋아져요 (trở nên tốt).", "Adjective + 지다: 좋아 + 지다 → 좋아져요."]),
        fill("저는 동아리에 들어가___ 됐어요.", "게", ["게", "고", "지"]),
        mc(["~게 되다 thường diễn đạt điều gì?", "What does ~게 되다 usually express?"], ["Một kết quả mới do hoàn cảnh", "Một điều mình định làm", "Một điều mình thích"], 0),
        order(["축제가", "다가오면", "학교가", "시끄러워져요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuẩn bị lễ hội", "Listening: festival preparations"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 축제 준비는 잘 돼요?", vi: "Ji-eun ơi, chuẩn bị lễ hội ổn chứ?" },
        { who: "B", t: "네, 저는 장기자랑에 참가하게 됐어요.", vi: "Vâng, mình sắp tham gia tiết mục tài năng." },
        { who: "A", t: "와, 정말요? 무슨 공연이에요?", vi: "Chà, thật à? Biểu diễn gì vậy?" },
        { who: "B", t: "친구하고 같이 춤을 추기로 했어요. 연습하니까 점점 좋아져요.", vi: "Mình hẹn múa cùng bạn. Tập thì thấy tốt dần lên." },
        { who: "A", t: "저는 우리 동아리 부스를 준비해요.", vi: "Mình thì chuẩn bị gian hàng của câu lạc bộ." },
        { who: "B", t: "어떤 음식을 팔아요?", vi: "Bán món gì vậy?" },
        { who: "A", t: "떡볶이요. 포스터도 만들어서 복도가 예뻐졌어요.", vi: "Tteokbokki. Mình làm cả áp phích nên hành lang đẹp hẳn lên." },
        { who: "B", t: "축제가 정말 기대돼요!", vi: "Mình háo hức với lễ hội quá!" },
      ],
      quiz: [
        mc(["Ji-eun tham gia gì?", "What will Ji-eun take part in?"], ["Tiết mục tài năng", "Gian hàng", "Bán hàng"], 0),
        mc(["Gian hàng bán món gì?", "What does the booth sell?"], ["Tteokbokki", "Kimbap", "Mì lạnh"], 0),
        listen("저는 장기자랑에 참가하게 됐어요.", ["저는 장기자랑에 참가하게 됐어요.", "저는 장기자랑에 참가하고 싶어요.", "저는 장기자랑을 응원해요."], 0),
        mc(["Điều gì đã đẹp hơn nhờ áp phích?", "What looks nicer thanks to the posters?"], ["Hành lang", "Sân khấu", "Lớp học"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: lễ hội của em", "Talk to the AI teacher: your festival"),
    body: {
      goal: L("Kể mình sẽ làm gì ở lễ hội trường và chuyện gì đã thay đổi, bằng ~게 되다 và ~아/어지다.", "Say what you will do at the school festival and what changed, using ~게 되다 and ~아/어지다."),
      mustUse: ["게 됐어요", "졌어요", "축제", "참가"],
      opener: { t: "안녕하세요! 학교 축제에서 무엇을 하게 됐어요?", vi: "Xin chào! Ở lễ hội trường bạn sẽ làm gì?" },
      persona: "new-friend",
      sit: "event",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~게 되다, ~아/어지다 đúng", "Uses ~게 되다 and ~아/어지다 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: em ở lễ hội trường", "Task: you at the school festival"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em tham gia gì ở lễ hội và điều gì đã trở nên tốt hơn nhờ luyện tập.", "Say 3 to 4 sentences: what you take part in at the festival and what got better with practice."),
      model: { t: "저는 장기자랑에 참가하게 됐어요. 매일 연습해서 춤이 좋아졌어요. 처음에는 무서웠는데 지금은 축제가 기대돼요.", vi: "Mình sắp tham gia tiết mục tài năng. Mình tập mỗi ngày nên điệu nhảy đã tốt hơn. Lúc đầu thấy sợ nhưng bây giờ mình háo hức với lễ hội." },
      rubric: R(["Nói được việc tham gia và sự thay đổi", "Says what you join and what changed"], ["Dùng ~게 되다, ~아/어지다 đúng", "Uses ~게 되다 and ~아/어지다 correctly"]),
    },
  },
  test: [
    mc(["\"무대\" nghĩa là gì?", "What does 무대 mean?"], ["Sân khấu", "Khán giả", "Áp phích"], 0),
    mc(["\"관객\" nghĩa là gì?", "What does 관객 mean?"], ["Khán giả", "Câu lạc bộ", "Gian hàng"], 0),
    mc(["\"응원해요\" nghĩa là gì?", "What does 응원해요 mean?"], ["Cổ vũ", "Tham gia", "Chuẩn bị"], 0),
    mc(["\"동아리\" nghĩa là gì?", "What does 동아리 mean?"], ["Câu lạc bộ", "Lễ hội", "Tiếng vỗ tay"], 0),
    fill("날씨가 따뜻해___요.", "져", ["져", "지", "게"]),
    fill("저는 합창단에 들어가___ 됐어요.", "게", ["게", "고", "지"]),
    fill("방이 깨끗해___요.", "졌어", ["졌어", "됐어", "했어"]),
    fill("선생님이 저를 뽑아서 사회를 보___ 됐어요.", "게", ["게", "고", "면"]),
    order(["저는", "무대에", "서게", "됐어요."]),
    order(["연습해서", "노래가", "좋아졌어요."]),
    listen("축제가 정말 기대돼요.", ["축제가 정말 기대돼요.", "축제가 정말 재미없어요.", "공연이 정말 기대돼요."], 0),
    listen("저는 동아리에 들어가게 됐어요.", ["저는 동아리에 들어가게 됐어요.", "저는 동아리에 들어가고 싶어요.", "저는 동아리에서 나왔어요."], 0),
  ],
});
