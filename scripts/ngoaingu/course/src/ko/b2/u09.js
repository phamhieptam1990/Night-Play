/* Chương 9: Khoa học và đổi mới ((으)ㄹ 텐데: chắc là… nhưng; 아/어 버리다: làm xong hẳn, lỡ mất) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(9, {
  title: L("Khoa học và đổi mới", "Science and innovation"),
  cando: {
    vi: ["Nói điều mình đoán rồi nêu mối lo hoặc đề nghị bằng ~(으)ㄹ 텐데", "Nói việc đã xong hẳn hoặc lỡ làm mất bằng ~아/어 버리다", "Nói về thí nghiệm, công nghệ và phát minh"],
    en: ["I can state a guess and add a worry or suggestion with ~(으)ㄹ 텐데", "I can say something is done for good or lost with ~아/어 버리다", "I can talk about experiments, technology and inventions"],
  },
  vocab: {
    title: L("Từ vựng: khoa học và công nghệ", "Vocabulary: science and technology"),
    words: [
      { t: "연구", vi: "nghiên cứu", ipa: "yeongu", ex: "과학자들이 새 약을 연구해요.", exVi: "Các nhà khoa học nghiên cứu thuốc mới." },
      { t: "실험", vi: "thí nghiệm", ipa: "silheom", ex: "학교에서 과학 실험을 했어요.", exVi: "Ở trường mình đã làm thí nghiệm khoa học." },
      { t: "발명", vi: "phát minh", ipa: "balmyeong", ex: "발명은 생활을 편하게 해요.", exVi: "Phát minh làm cuộc sống thuận tiện hơn." },
      { t: "인공지능", vi: "trí tuệ nhân tạo", ipa: "ingongjineung", ex: "인공지능이 번역을 도와줘요.", exVi: "Trí tuệ nhân tạo giúp dịch thuật." },
      { t: "로봇", vi: "người máy, rô-bốt", ipa: "robot", ex: "로봇이 음식을 날라요.", exVi: "Rô-bốt bưng đồ ăn." },
      { t: "기술", vi: "kỹ thuật, công nghệ", ipa: "gisul", ex: "기술이 빠르게 발전해요.", exVi: "Công nghệ phát triển nhanh." },
      { t: "혁신", vi: "đổi mới", ipa: "hyeoksin", ex: "혁신은 새로운 생각에서 시작해요.", exVi: "Đổi mới bắt đầu từ ý tưởng mới." },
      { t: "개발해요", vi: "phát triển, nghiên cứu chế tạo", ipa: "gaebalhaeyo", ex: "회사가 새 앱을 개발해요.", exVi: "Công ty phát triển ứng dụng mới." },
      { t: "전기차", vi: "xe điện", ipa: "jeongicha", ex: "전기차는 소리가 조용해요.", exVi: "Xe điện chạy rất êm." },
      { t: "데이터", vi: "dữ liệu", ipa: "deiteo", ex: "데이터를 모아서 분석해요.", exVi: "Mình thu thập dữ liệu rồi phân tích." },
      { t: "가상 현실", vi: "thực tế ảo", ipa: "gasang hyeonsil", ex: "가상 현실 안경으로 게임을 해요.", exVi: "Mình chơi game bằng kính thực tế ảo." },
      { t: "우주", vi: "vũ trụ", ipa: "uju", ex: "우주에는 공기가 없어요.", exVi: "Trong vũ trụ không có không khí." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 텐데, ~아/어 버리다", "Grammar: ~(으)ㄹ 텐데, ~아/어 버리다"),
    body: {
      point: L("Điều mình đoán kèm mối lo, và việc đã xong hẳn", "A guess with a worry, and something done for good"),
      rule: L(
        "~(으)ㄹ 텐데 = chắc là… (mà/nhưng…). Động từ/tính từ có phụ âm cuối + 을 텐데 (많을 텐데), không có + ㄹ 텐데 (바쁠 텐데); danh từ + 일 텐데; quá khứ ~았/었을 텐데. Vế sau thường là câu hỏi, đề nghị, mối lo hoặc điều trái với dự đoán. " +
        "~아/어 버리다 = làm xong hẳn, làm mất đi (nhẹ nhõm hoặc tiếc nuối). Động từ + 아/어 버리다: 먹어 버렸어요 (ăn hết rồi), 지워 버렸어요 (lỡ xoá mất rồi).",
        "~(으)ㄹ 텐데 = I guess… (but/so…). After a final consonant 을 텐데, otherwise ㄹ 텐데; noun + 일 텐데; past ~았/었을 텐데. The next clause is often a question, suggestion, worry or contrast. " +
        "~아/어 버리다 = do something completely, or for good (relief or regret). Verb + 아/어 버리다: 먹어 버렸어요, 지워 버렸어요."
      ),
      examples: [
        { t: "실험은 어려울 텐데 잘할 수 있어요?", vi: "Thí nghiệm chắc là khó đấy, bạn làm tốt được không?" },
        { t: "지금쯤 로봇이 도착했을 텐데 확인해 볼까요?", vi: "Chắc giờ này rô-bốt đã đến rồi, mình kiểm tra thử nhé?" },
        { t: "우주 여행은 비쌀 텐데 갈 수 있을까요?", vi: "Du lịch vũ trụ chắc đắt lắm, đi được không nhỉ?" },
        { t: "배터리가 다 닳아 버렸어요.", vi: "Pin hết sạch mất rồi." },
        { t: "실험 자료를 지워 버렸어요.", vi: "Mình lỡ xoá mất dữ liệu thí nghiệm." },
        { t: "어려운 숙제를 다 해 버렸어요.", vi: "Mình làm xong hết bài tập khó rồi." },
      ],
      quiz: [
        fill("실험은 어려울 ___ 잘할 수 있어요?", "텐데", ["텐데", "바람에", "수록"]),
        fill("실험 자료를 지워 ___.", "버렸어요", ["버렸어요", "주었어요", "보았어요"]),
        mc(["Câu nào đúng?", "Which sentence is correct?"], ["우주 여행은 비쌀 텐데 갈 수 있을까요?", "우주 여행은 비싸을 텐데 갈 수 있을까요?", "우주 여행은 비싸는 텐데 갈 수 있을까요?"], 0, ["비싸다 không có phụ âm cuối: ㄹ 텐데 → 비쌀 텐데.", "비싸다 has no final consonant: ㄹ 텐데 → 비쌀 텐데."]),
        order(["배터리가", "다", "닳아", "버렸어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuẩn bị cho hội chợ khoa học", "Listening: getting ready for the science fair"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 내일 발표 준비는 다 했어요?", vi: "Lan, bạn chuẩn bị xong bài thuyết trình ngày mai chưa?" },
        { who: "B", t: "아니요. 실험 자료를 지워 버렸어요.", vi: "Chưa. Mình lỡ xoá mất dữ liệu thí nghiệm." },
        { who: "A", t: "정말요? 많이 힘들 텐데 어떻게 해요?", vi: "Thật sao? Chắc bạn vất vả lắm, làm sao bây giờ?" },
        { who: "B", t: "친구가 데이터를 가지고 있을 텐데 연락해 볼게요.", vi: "Chắc bạn mình đang giữ dữ liệu, mình sẽ liên lạc thử." },
        { who: "A", t: "로봇은 잘 움직여요?", vi: "Rô-bốt hoạt động tốt không?" },
        { who: "B", t: "배터리가 다 닳아 버렸어요. 지금 충전하고 있어요.", vi: "Pin hết sạch mất rồi. Mình đang sạc." },
        { who: "A", t: "인공지능 기술을 쓰면 더 좋을 텐데요.", vi: "Nếu dùng công nghệ trí tuệ nhân tạo thì chắc còn tốt hơn đấy." },
        { who: "B", t: "맞아요. 다음에는 인공지능을 개발해 볼래요?", vi: "Đúng vậy. Lần sau mình thử phát triển trí tuệ nhân tạo nhé?" },
      ],
      quiz: [
        mc(["Lan đã lỡ làm gì?", "What did Lan accidentally do?"], ["Xoá dữ liệu thí nghiệm", "Làm vỡ rô-bốt", "Quên làm bài"], 0),
        mc(["Ai có thể đang giữ dữ liệu?", "Who may have the data?"], ["Bạn của Lan", "Thầy cô giáo", "Min-su"], 0),
        listen("배터리가 다 닳아 버렸어요.", ["배터리가 다 닳아 버렸어요.", "배터리가 다 닳을 텐데요.", "배터리를 다 충전했어요."], 0),
        mc(["Lan đang làm gì với rô-bốt?", "What is Lan doing with the robot?"], ["Sạc pin", "Sửa chữa", "Bán"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thí nghiệm của em", "Talk to the AI teacher: your experiment"),
    body: {
      goal: L("Nói điều em đoán bằng ~(으)ㄹ 텐데 và kể một việc lỡ làm xong/mất bằng ~아/어 버렸어요.", "Say what you guess with ~(으)ㄹ 텐데 and tell about something done or lost with ~아/어 버렸어요."),
      mustUse: ["텐데", "버렸어요", "실험", "로봇"],
      opener: { t: "과학 발표 준비는 잘 되고 있어요? 실험에서 무슨 일이 있었어요?", vi: "Chuẩn bị thuyết trình khoa học có tốt không? Thí nghiệm đã xảy ra chuyện gì?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㄹ 텐데 và ~아/어 버리다 đúng", "Uses ~(으)ㄹ 텐데 and ~아/어 버리다 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kể chuyện thí nghiệm", "Task: an experiment story"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: điều em đoán về một thí nghiệm hay phát minh (~(으)ㄹ 텐데) và một chuyện lỡ xảy ra (~아/어 버리다).", "Say 3 to 4 sentences: a guess about an experiment or invention (~(으)ㄹ 텐데) and something that went wrong (~아/어 버리다)."),
      model: { t: "실험은 어려울 텐데 열심히 준비했어요. 그런데 자료를 지워 버렸어요. 다행히 친구가 데이터를 가지고 있을 텐데 연락해 볼 거예요.", vi: "Thí nghiệm chắc là khó nhưng mình đã chuẩn bị chăm chỉ. Thế mà mình lỡ xoá mất dữ liệu. May là chắc bạn mình đang giữ dữ liệu, mình sẽ liên lạc thử." },
      rubric: R(["Nêu được điều đoán và chuyện lỡ", "Gives a guess and a mishap"], ["Dùng ~(으)ㄹ 텐데 và ~아/어 버리다 đúng", "Uses ~(으)ㄹ 텐데 and ~아/어 버리다 correctly"]),
    },
  },
  test: [
    mc(["\"실험\" nghĩa là gì?", "What does 실험 mean?"], ["Thí nghiệm", "Nghiên cứu", "Phát minh"], 0),
    mc(["\"혁신\" nghĩa là gì?", "What does 혁신 mean?"], ["Đổi mới", "Công nghệ", "Vũ trụ"], 0),
    mc(["\"데이터\" nghĩa là gì?", "What does 데이터 mean?"], ["Dữ liệu", "Xe điện", "Rô-bốt"], 0),
    mc(["\"개발해요\" nghĩa là gì?", "What does 개발해요 mean?"], ["Phát triển, chế tạo", "Nghiên cứu", "Thuyết phục"], 0),
    fill("지금쯤 도착했을 ___ 전화해 볼까요?", "텐데", ["텐데", "바람에", "도록"]),
    fill("여름이라서 많이 더울 ___ 괜찮아요?", "텐데", ["텐데", "수록", "던데"]),
    fill("배터리가 다 닳아 ___.", "버렸어요", ["버렸어요", "주었어요", "보았어요"]),
    fill("숙제를 다 해 ___.", "버렸어요", ["버렸어요", "주었어요", "보았어요"]),
    order(["실험은", "어려울", "텐데", "잘할", "수", "있어요?"]),
    order(["제가", "자료를", "지워", "버렸어요."]),
    listen("지금쯤 로봇이 도착했을 텐데 확인해 볼까요?", ["지금쯤 로봇이 도착했을 텐데 확인해 볼까요?", "지금쯤 로봇이 도착해 버렸는데 확인해 볼까요?", "내일쯤 로봇이 도착할 텐데 확인해 볼까요?"], 0),
    listen("어려운 숙제를 다 해 버렸어요.", ["어려운 숙제를 다 못 했어요.", "어려운 숙제를 다 해 버렸어요.", "어려운 숙제를 다 할 텐데요."], 1),
  ],
});
