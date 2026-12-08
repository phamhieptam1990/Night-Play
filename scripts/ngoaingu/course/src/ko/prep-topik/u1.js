/* TOPIK 1: TOPIK I 듣기 (đề tự soạn): nghe hội thoại ngắn, chọn nơi chốn / việc sẽ làm */
const { L, mc, fill, order, listen, unit, R_ASK } = require("./k");
module.exports = unit(1, {
  title: L("TOPIK I 듣기: hội thoại ngắn (chờ người bản ngữ duyệt)", "TOPIK I listening: short dialogues (awaiting native-speaker review)"),
  cando: {
    vi: ["Nghe hội thoại ngắn và chọn nơi chốn, việc sắp làm", "Nhận ra lời rủ, lời hứa bằng ~(으)ㄹ까요? / ~(으)ㄹ게요", "Bắt đúng con số, giờ giấc và lý do trong lời thoại"],
    en: ["I can pick the place or next action from a short dialogue", "I can spot suggestions and promises with ~(으)ㄹ까요? / ~(으)ㄹ게요", "I can catch numbers, times and reasons in speech"],
  },
  vocab: {
    title: L("Từ vựng: đề nghe TOPIK I", "Vocabulary: TOPIK I listening"),
    words: [
      { t: "약속", vi: "cuộc hẹn, lời hứa", ipa: "yaksok", ex: "내일 친구하고 약속이 있어요.", exVi: "Ngày mai mình có hẹn với bạn." },
      { t: "예약", vi: "đặt trước", ipa: "yeyak", ex: "식당을 예약했어요.", exVi: "Mình đã đặt trước nhà hàng." },
      { t: "주문", vi: "gọi món, đặt hàng", ipa: "jumun", ex: "커피를 주문할까요?", exVi: "Mình gọi cà phê nhé?" },
      { t: "출발", vi: "xuất phát", ipa: "chulbal", ex: "버스는 열 시에 출발해요.", exVi: "Xe buýt xuất phát lúc mười giờ." },
      { t: "도착", vi: "đến nơi", ipa: "dochak", ex: "지금 학교에 도착했어요.", exVi: "Bây giờ mình đã đến trường." },
      { t: "영수증", vi: "hoá đơn, biên lai", ipa: "yeongsujeung", ex: "영수증을 주세요.", exVi: "Cho mình xin hoá đơn." },
      { t: "교환", vi: "đổi (hàng)", ipa: "gyohwan", ex: "작은 옷으로 교환할게요.", exVi: "Mình sẽ đổi sang áo nhỏ hơn." },
      { t: "번호", vi: "số (điện thoại, thứ tự)", ipa: "beonho", ex: "전화번호가 몇 번이에요?", exVi: "Số điện thoại là số mấy?" },
      { t: "자리", vi: "chỗ ngồi", ipa: "jari", ex: "창가 자리에 앉을까요?", exVi: "Mình ngồi chỗ cạnh cửa sổ nhé?" },
      { t: "연락", vi: "liên lạc", ipa: "yeollak", ex: "집에 도착하면 연락할게요.", exVi: "Về đến nhà mình sẽ liên lạc." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ까요? / ~(으)ㄹ게요", "Grammar: ~(으)ㄹ까요? / ~(으)ㄹ게요"),
    body: {
      point: L("Rủ nhau và hứa làm: ~(으)ㄹ까요? và ~(으)ㄹ게요", "Suggesting and promising: ~(으)ㄹ까요? and ~(으)ㄹ게요"),
      rule: L(
        "Đề nghe TOPIK I hay hỏi \"hai người sẽ làm gì\". Dấu hiệu: ~(으)ㄹ까요? = hỏi ý / rủ (\"mình ... nhé?\"); ~(으)ㄹ게요 = người nói tự hứa, quyết làm (\"để mình ...\"). " +
        "Gốc có phụ âm cuối thêm 을까요 / 을게요 (먹을까요, 먹을게요); không có thì ㄹ까요 / ㄹ게요 (갈까요, 갈게요). Chủ ngữ của ~(으)ㄹ게요 luôn là người nói.",
        "TOPIK I listening often asks what the two people will do. Clues: ~(으)ㄹ까요? = asking opinion / suggesting (\"shall we ...?\"); ~(으)ㄹ게요 = the speaker promises or decides (\"I'll ...\"). " +
        "Stem with final consonant adds 을까요 / 을게요 (먹을까요, 먹을게요); none adds ㄹ까요 / ㄹ게요 (갈까요, 갈게요). The subject of ~(으)ㄹ게요 is always the speaker."
      ),
      examples: [
        { t: "같이 점심을 먹을까요?", vi: "Mình cùng ăn trưa nhé?" },
        { t: "그럼 제가 자리를 예약할게요.", vi: "Vậy để mình đặt chỗ." },
        { t: "몇 시에 만날까요?", vi: "Mình gặp nhau lúc mấy giờ nhé?" },
        { t: "도착하면 바로 연락할게요.", vi: "Đến nơi mình sẽ liên lạc ngay." },
        { t: "영수증은 제가 가져갈게요.", vi: "Hoá đơn để mình mang đi." },
      ],
      quiz: [
        mc(["Người nói tự hứa sẽ làm gì thì dùng cuối câu nào?", "Which ending shows the speaker promising to do something?"], ["~(으)ㄹ게요", "~(으)ㄹ까요?", "~(으)세요"], 0),
        fill("내일 일찍 ___.", "올게요", ["올게요", "올까요", "오세요"], ["Hứa của người nói: 올게요.", "A promise by the speaker: 올게요."]),
        fill("우리 어디에서 ___?", "만날까요", ["만날까요", "만날게요", "만나요"]),
        order(["제가", "전화를", "할게요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hẹn gặp ở quán cà phê", "Listening: meeting at a cafe"),
    body: {
      dialog: [
        { who: "A", t: "수미 씨, 이번 토요일에 시간 있어요?", vi: "Su-mi ơi, thứ bảy này bạn có thời gian không?" },
        { who: "B", t: "네, 오후에는 괜찮아요. 왜요?", vi: "Có, buổi chiều thì được. Sao vậy?" },
        { who: "A", t: "새로 생긴 카페에 같이 갈까요?", vi: "Mình cùng đến quán cà phê mới mở nhé?" },
        { who: "B", t: "좋아요. 몇 시에 만날까요?", vi: "Được. Mình gặp lúc mấy giờ nhé?" },
        { who: "A", t: "두 시가 어때요? 제가 자리를 예약할게요.", vi: "Hai giờ thì sao? Để mình đặt chỗ." },
        { who: "B", t: "그럼 저는 두 시 십 분쯤 도착할 것 같아요.", vi: "Vậy mình chắc sẽ đến khoảng hai giờ mười." },
        { who: "A", t: "괜찮아요. 도착하면 연락해 주세요.", vi: "Không sao. Đến nơi thì liên lạc với mình nhé." },
        { who: "B", t: "알겠어요. 토요일에 봐요.", vi: "Mình biết rồi. Gặp nhau thứ bảy nhé." },
      ],
      quiz: [
        mc(["Hai người sẽ làm gì vào thứ bảy?", "What will the two people do on Saturday?"], ["Đến quán cà phê", "Đi xem phim", "Ôn bài ở nhà"], 0),
        mc(["Ai sẽ đặt chỗ?", "Who will reserve the table?"], ["Người mời (A)", "Su-mi (B)", "Không ai"], 0),
        mc(["Su-mi dự định đến lúc nào?", "When does Su-mi expect to arrive?"], ["Khoảng hai giờ mười", "Khoảng ba giờ", "Khoảng mười một giờ"], 0),
        listen("도착하면 연락해 주세요.", ["도착하면 연락해 주세요.", "출발하면 연락해 주세요.", "도착하면 전화할게요."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hẹn gặp", "Talk to the AI teacher: arranging to meet"),
    body: {
      goal: L("Cùng bàn một cuộc hẹn: rủ bằng ~(으)ㄹ까요?, chốt giờ và nơi, hứa việc mình sẽ làm bằng ~(으)ㄹ게요.", "Plan a meeting: suggest with ~(으)ㄹ까요?, settle time and place, promise what you will do with ~(으)ㄹ게요."),
      mustUse: ["ㄹ까요", "ㄹ게요", "약속", "예약"],
      opener: { t: "이번 주말에 시간 있어요? 우리 어디에서 만날까요?", vi: "Cuối tuần này bạn có thời gian không? Mình gặp nhau ở đâu nhỉ?" },
      persona: "buddy",
      sit: "appointment",
      rubric: R_ASK(["Dùng ~(으)ㄹ까요? / ~(으)ㄹ게요 đúng", "Uses ~(으)ㄹ까요? / ~(으)ㄹ게요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: nói lại nội dung cuộc hẹn", "Task: retell the plan"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em hẹn ai, gặp lúc nào, ở đâu và em sẽ chuẩn bị việc gì (dùng ~(으)ㄹ게요).", "Say 3 to 4 sentences: who you meet, when and where, and what you will prepare (use ~(으)ㄹ게요)."),
      model: { t: "저는 토요일 두 시에 친구를 만나요. 우리는 학교 앞 카페에서 만날 거예요. 제가 자리를 예약할게요. 도착하면 친구에게 연락할게요.", vi: "Thứ bảy lúc hai giờ mình gặp bạn. Bọn mình sẽ gặp ở quán cà phê trước trường. Mình sẽ đặt chỗ. Đến nơi mình sẽ liên lạc với bạn." },
      rubric: R_ASK(["Nêu đủ người, giờ, nơi", "Gives who, when and where"]),
    },
  },
  test: [
    mc(["\"예약\" nghĩa là gì?", "What does 예약 mean?"], ["Đặt trước", "Gọi món", "Đổi hàng"], 0),
    mc(["\"영수증\" nghĩa là gì?", "What does 영수증 mean?"], ["Hoá đơn", "Chỗ ngồi", "Số điện thoại"], 0),
    mc(["\"출발\" ngược nghĩa với từ nào?", "Which word is the opposite of 출발?"], ["도착", "주문", "연락"], 0),
    mc(["Cuối câu nào là lời hứa của người nói?", "Which ending is the speaker's promise?"], ["제가 먼저 갈게요.", "먼저 갈까요?", "먼저 가세요."], 0),
    mc(["Câu nào là lời rủ?", "Which sentence is a suggestion?"], ["같이 영화를 볼까요?", "영화를 볼게요.", "영화를 봤어요."], 0),
    mc(["Người nói \"창가 자리가 좋아요\" muốn gì?", "Someone says \"창가 자리가 좋아요\". What do they want?"], ["Ngồi cạnh cửa sổ", "Gọi món sớm", "Đổi hoá đơn"], 0),
    fill("제가 표를 ___.", "예약할게요", ["예약할게요", "예약할까요", "예약하세요"]),
    fill("버스가 몇 시에 ___?", "출발해요", ["출발해요", "도착할게요", "주문해요"]),
    fill("다음 주에 ___ 있어요.", "약속이", ["약속이", "영수증이", "자리를"]),
    order(["우리", "어디에서", "만날까요?"]),
    listen("커피를 주문할까요?", ["커피를 주문할까요?", "커피를 주문할게요.", "커피를 예약할까요?"], 0),
    listen("전화번호가 몇 번이에요?", ["전화번호가 몇 번이에요?", "전화번호를 알아요?", "집 번호가 몇 번이에요?"], 0),
  ],
});
