/* Chương 7: Phong tục Hàn Quốc (는 것 같다 / (으)ㄴ 것 같다 / (으)ㄹ 것 같다: có vẻ, mình nghĩ là) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(7, {
  title: L("Phong tục Hàn Quốc", "Korean customs"),
  cando: {
    vi: ["Đoán hoặc nói nhẹ ý kiến bằng ~(으)ㄴ/는/ㄹ 것 같아요", "Nói về phép lịch sự với người lớn", "Kể về phong tục ăn uống và nhà cửa Hàn Quốc"],
    en: ["I can guess or soften an opinion with ~(으)ㄴ/는/ㄹ 것 같아요", "I can talk about manners with elders", "I can describe Korean food and home customs"],
  },
  vocab: {
    title: L("Từ vựng: phong tục", "Vocabulary: customs"),
    words: [
      { t: "풍습", vi: "phong tục", ipa: "pungseup", ex: "한국의 풍습이 재미있어요.", exVi: "Phong tục Hàn Quốc rất thú vị." },
      { t: "예절", vi: "phép lịch sự", ipa: "yejeol", ex: "식사 예절을 배워요.", exVi: "Mình học phép lịch sự khi ăn." },
      { t: "신발", vi: "giày dép", ipa: "sinbal", ex: "신발을 현관에 놓아요.", exVi: "Mình để giày ở lối vào nhà." },
      { t: "벗어요", vi: "cởi (giày, áo)", ipa: "beoseoyo", ex: "집에 들어가면 신발을 벗어요.", exVi: "Vào nhà thì mình cởi giày." },
      { t: "어른", vi: "người lớn tuổi", ipa: "eoreun", ex: "어른께 먼저 인사해요.", exVi: "Mình chào người lớn trước." },
      { t: "두 손", vi: "hai tay", ipa: "du son", ex: "두 손으로 물건을 드려요.", exVi: "Mình đưa đồ bằng hai tay." },
      { t: "숟가락", vi: "cái thìa", ipa: "sutgarak", ex: "어른이 먼저 숟가락을 들어요.", exVi: "Người lớn cầm thìa trước." },
      { t: "젓가락", vi: "đôi đũa", ipa: "jeotgarak", ex: "젓가락을 밥에 꽂으면 안 돼요.", exVi: "Không được cắm đũa vào bát cơm." },
      { t: "숙여요", vi: "cúi (đầu)", ipa: "sugyeoyo", ex: "인사할 때 고개를 숙여요.", exVi: "Khi chào mình cúi đầu." },
      { t: "미역국", vi: "canh rong biển", ipa: "miyeokguk", ex: "생일에는 미역국을 먹어요.", exVi: "Sinh nhật thì ăn canh rong biển." },
      { t: "온돌", vi: "sàn sưởi ondol", ipa: "ondol", ex: "겨울에는 온돌이 따뜻해요.", exVi: "Mùa đông sàn ondol rất ấm." },
      { t: "명절", vi: "ngày lễ truyền thống", ipa: "myeongjeol", ex: "명절에는 가족이 모여요.", exVi: "Vào lễ truyền thống, cả nhà sum họp." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄴ/는/ㄹ 것 같다", "Grammar: ~(eu)n/neun/l geot gatda"),
    body: {
      point: L("Đoán hoặc nói nhẹ ý kiến bằng ~것 같다", "Guessing or softening an opinion with ~것 같다"),
      rule: L(
        "Hiện tại: động từ + 는 것 같아요 (먹는 것 같아요), tính từ + (으)ㄴ 것 같아요 (어려운 것 같아요), 이다 → 인 것 같아요. Quá khứ: động từ + (으)ㄴ 것 같아요 (간 것 같아요). Tương lai/đoán: (으)ㄹ 것 같아요 (올 것 같아요). " +
        "Nghĩa: \"hình như, có vẻ\" khi đoán từ điều mình thấy hoặc nghe; cũng dùng để nói ý kiến một cách nhẹ nhàng, lịch sự: 이 음식이 맛있는 것 같아요 (mình thấy món này ngon).",
        "Present: verb + 는 것 같아요 (먹는 것 같아요), adjective + (으)ㄴ 것 같아요 (어려운 것 같아요), 이다 → 인 것 같아요. Past: verb + (으)ㄴ 것 같아요 (간 것 같아요). Future/guess: (으)ㄹ 것 같아요 (올 것 같아요). " +
        "Meaning: \"it seems, I think\" — a guess from what you see or hear, or a softer, politer way to give an opinion."
      ),
      examples: [
        { t: "한국 사람들은 집에서 신발을 벗는 것 같아요.", vi: "Hình như người Hàn cởi giày khi ở nhà." },
        { t: "이 예절은 조금 어려운 것 같아요.", vi: "Mình thấy phép lịch sự này hơi khó." },
        { t: "지은 씨가 벌써 간 것 같아요.", vi: "Hình như Ji-eun đã về rồi." },
        { t: "내일은 명절이라서 사람이 많을 것 같아요.", vi: "Mai là ngày lễ nên chắc sẽ đông người." },
        { t: "저분은 한국 사람인 것 같아요.", vi: "Người kia có vẻ là người Hàn." },
      ],
      quiz: [
        fill("지금 밖에 비가 오___ 것 같아요.", "는", ["는", "은", "을"]),
        fill("이 예절은 어려___ 것 같아요.", "운", ["운", "는", "을"], ["어렵다 là tính từ: 어려운 것 같아요.", "어렵다 is an adjective: 어려운 것 같아요."]),
        mc(["~것 같아요 thường mang nghĩa gì?", "What does ~것 같아요 usually mean?"], ["Hình như, có vẻ", "Chắc chắn 100%", "Xin phép"], 0),
        order(["내일은", "비가", "올", "것", "같아요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ăn cơm với ông bà", "Listening: dinner with grandparents"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 우리 할아버지 댁에서 식사할 때 예절이 있어요.", vi: "Lan này, khi ăn ở nhà ông mình có một vài phép lịch sự đó." },
        { who: "B", t: "어려운 것 같아요. 어떻게 해야 해요?", vi: "Nghe có vẻ khó. Mình phải làm sao?" },
        { who: "A", t: "먼저 신발을 벗어요. 그리고 어른이 숟가락을 들면 먹어요.", vi: "Trước hết cởi giày. Rồi người lớn cầm thìa thì mình mới ăn." },
        { who: "B", t: "아, 그렇군요. 인사는 어떻게 해요?", vi: "À, ra vậy. Còn chào hỏi thế nào?" },
        { who: "A", t: "고개를 숙이고 두 손으로 물을 드려요.", vi: "Cúi đầu và đưa nước bằng hai tay." },
        { who: "B", t: "생각보다 어렵지 않은 것 같아요.", vi: "Mình thấy không khó như mình nghĩ." },
        { who: "A", t: "오늘 저녁에는 미역국이 나올 것 같아요.", vi: "Tối nay chắc sẽ có canh rong biển." },
        { who: "B", t: "맛있을 것 같아요. 빨리 먹고 싶어요!", vi: "Chắc sẽ ngon. Mình muốn ăn quá!" },
      ],
      quiz: [
        mc(["Họ đến nhà ai ăn cơm?", "Whose home do they eat at?"], ["Nhà ông", "Nhà bạn", "Nhà hàng"], 0),
        mc(["Khi nào mình mới ăn?", "When do you start eating?"], ["Khi người lớn cầm thìa", "Khi cơm nguội", "Khi trời tối"], 0),
        listen("오늘 저녁에는 미역국이 나올 것 같아요.", ["오늘 저녁에는 미역국이 나올 것 같아요.", "오늘 저녁에는 미역국이 나왔어요.", "내일 아침에는 미역국을 먹어요."], 0),
        mc(["Họ đưa nước bằng gì?", "How do they hand over the water?"], ["Hai tay", "Một tay", "Cái khay"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phong tục", "Talk to the AI teacher: customs"),
    body: {
      goal: L("Nói ý kiến về phong tục Hàn Quốc bằng ~것 같아요: đoán và nói nhẹ nhàng.", "Share your view of Korean customs with ~것 같아요 to guess and soften."),
      mustUse: ["것 같아요", "예절", "신발", "어른"],
      opener: { t: "안녕하세요! 한국의 풍습 중에서 어떤 것이 재미있는 것 같아요?", vi: "Xin chào! Trong các phong tục Hàn Quốc, bạn thấy điều nào thú vị?" },
      persona: "new-friend",
      sit: "neighbor",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~것 같아요 đúng", "Uses ~것 같아요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: phong tục em thấy thú vị", "Task: a custom you find interesting"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu: một phong tục Hàn Quốc hoặc Việt Nam em biết, nói ý kiến bằng ~것 같아요.", "Write 3 to 4 sentences about a Korean or Vietnamese custom, giving your opinion with ~것 같아요."),
      model: { t: "한국 사람들은 집에 들어갈 때 신발을 벗는 것 같아요. 어른께 두 손으로 물건을 드리는 것도 좋은 예절인 것 같아요. 저는 미역국을 먹는 풍습이 재미있는 것 같아요.", vi: "Hình như người Hàn cởi giày khi vào nhà. Đưa đồ cho người lớn bằng hai tay cũng là phép lịch sự hay. Mình thấy phong tục ăn canh rong biển rất thú vị." },
      rubric: R(["Nói được phong tục và ý kiến", "Describes a custom and an opinion"], ["Dùng ~것 같아요 đúng", "Uses ~것 같아요 correctly"]),
    },
  },
  test: [
    mc(["\"예절\" nghĩa là gì?", "What does 예절 mean?"], ["Phép lịch sự", "Phong tục", "Người lớn"], 0),
    mc(["\"젓가락\" nghĩa là gì?", "What does 젓가락 mean?"], ["Đôi đũa", "Cái thìa", "Bát cơm"], 0),
    mc(["\"벗어요\" nghĩa là gì?", "What does 벗어요 mean?"], ["Cởi (giày)", "Đi giày", "Cúi đầu"], 0),
    mc(["\"온돌\" nghĩa là gì?", "What does 온돌 mean?"], ["Sàn sưởi ondol", "Canh rong biển", "Ngày lễ"], 0),
    fill("지금 사람들이 밥을 먹___ 것 같아요.", "는", ["는", "은", "을"]),
    fill("이 온돌방은 작___ 것 같아요.", "은", ["은", "는", "을"], ["작다 là tính từ có phụ âm cuối: 작은 것 같아요.", "작다 is an adjective with a final consonant: 작은 것 같아요."]),
    fill("내일은 날씨가 좋을 ___ 같아요.", "것", ["것", "게", "수"]),
    fill("민수 씨는 벌써 집에 간 것 ___요.", "같아", ["같아", "같은", "같고"]),
    order(["신발을", "벗는", "것", "같아요."]),
    order(["두", "손으로", "드리는", "것이", "예절이에요."]),
    listen("이 예절은 어려운 것 같아요.", ["이 예절은 어려운 것 같아요.", "이 예절은 쉬운 것 같아요.", "이 풍습은 어려운 것 같아요."], 0),
    listen("내일은 비가 올 것 같아요.", ["내일은 비가 올 것 같아요.", "오늘은 비가 오는 것 같아요.", "내일은 눈이 올 것 같아요."], 0),
  ],
});
