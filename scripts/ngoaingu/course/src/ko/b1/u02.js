/* Chương 2: Sự cố khi đi du lịch ((으)ㄹ 때: khi…; 거든요: giải thích lý do) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(2, {
  title: L("Sự cố khi đi du lịch", "Travel problems"),
  cando: {
    vi: ["Nói \"khi làm gì thì…\" bằng ~(으)ㄹ 때", "Giải thích lý do bằng ~거든요", "Nhờ giúp khi bị lạc đồ, trễ chuyến hoặc hỏng đồ"],
    en: ["I can say \"when I do…\" with ~(으)ㄹ 때", "I can explain a reason with ~거든요", "I can ask for help when I lose things, miss a trip or something breaks"],
  },
  vocab: {
    title: L("Từ vựng: du lịch gặp sự cố", "Vocabulary: travel trouble"),
    words: [
      { t: "여권", vi: "hộ chiếu", ipa: "yeogwon", ex: "공항에서 여권을 보여 줘요.", exVi: "Ở sân bay mình đưa hộ chiếu ra." },
      { t: "짐", vi: "hành lý", ipa: "jim", ex: "짐이 너무 무거워요.", exVi: "Hành lý nặng quá." },
      { t: "예약", vi: "đặt trước", ipa: "yeyak", ex: "숙소 예약을 확인해요.", exVi: "Mình kiểm tra việc đặt chỗ ở." },
      { t: "숙소", vi: "chỗ ở, nơi nghỉ", ipa: "sukso", ex: "숙소는 역에서 가까워요.", exVi: "Chỗ ở gần ga." },
      { t: "공항", vi: "sân bay", ipa: "gonghang", ex: "공항까지 한 시간 걸려요.", exVi: "Đến sân bay mất một tiếng." },
      { t: "출발해요", vi: "khởi hành, xuất phát", ipa: "chulbalhaeyo", ex: "기차가 아침에 출발해요.", exVi: "Tàu khởi hành vào buổi sáng." },
      { t: "도착해요", vi: "đến nơi", ipa: "dochakhaeyo", ex: "저녁에 호텔에 도착해요.", exVi: "Buổi tối mình đến khách sạn." },
      { t: "잃어버려요", vi: "làm mất", ipa: "ireobeoryeoyo", ex: "지갑을 잃어버려요.", exVi: "Mình làm mất ví." },
      { t: "놓쳐요", vi: "lỡ (xe, tàu)", ipa: "nochyeoyo", ex: "늦으면 기차를 놓쳐요.", exVi: "Nếu trễ thì sẽ lỡ tàu." },
      { t: "고장 나요", vi: "bị hỏng", ipa: "gojang nayo", ex: "에어컨이 고장 나요.", exVi: "Máy lạnh bị hỏng." },
      { t: "취소돼요", vi: "bị hủy", ipa: "chwisodwaeyo", ex: "비행기가 취소돼요.", exVi: "Chuyến bay bị hủy." },
      { t: "늦어요", vi: "trễ, muộn", ipa: "neujeoyo", ex: "버스가 자주 늦어요.", exVi: "Xe buýt thường đến trễ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 때, ~거든요", "Grammar: ~(eu)l ttae, ~geodeunyo"),
    body: {
      point: L("Nói \"khi…\" bằng ~(으)ㄹ 때 và giải thích bằng ~거든요", "Saying \"when…\" with ~(으)ㄹ 때 and explaining with ~거든요"),
      rule: L(
        "~(으)ㄹ 때 = khi: không có phụ âm cuối thì ㄹ 때 (갈 때), có phụ âm cuối thì 을 때 (먹을 때); gốc ㄹ bỏ ㄹ: 놀 때. Quá khứ: 았/었을 때 (도착했을 때 = khi đã đến). " +
        "~거든요 gắn sau gốc động/tính từ, dùng khi giải thích lý do hoặc thông tin mà người nghe chưa biết: 늦었어요. 버스가 안 왔거든요. (Mình trễ. Vì xe buýt không đến.) Giọng nói chuyện thân mật.",
        "~(으)ㄹ 때 = when: no final consonant → ㄹ 때 (갈 때), final consonant → 을 때 (먹을 때); ㄹ stems drop ㄹ: 놀 때. Past: 았/었을 때 (when I had arrived). " +
        "~거든요 attaches to the stem and gives a reason or background the listener does not know: 늦었어요. 버스가 안 왔거든요. (I'm late. The bus didn't come.) A friendly conversational tone."
      ),
      examples: [
        { t: "여행을 갈 때 짐이 많아요.", vi: "Khi đi du lịch, hành lý của mình nhiều." },
        { t: "공항에 도착했을 때 비가 왔어요.", vi: "Khi đến sân bay thì trời mưa." },
        { t: "길을 잃어버렸을 때 경찰한테 물어요.", vi: "Khi bị lạc đường, mình hỏi cảnh sát." },
        { t: "저는 늦었어요. 버스가 안 왔거든요.", vi: "Mình đến trễ. Vì xe buýt không đến." },
        { t: "숙소를 바꿨어요. 에어컨이 고장 났거든요.", vi: "Mình đổi chỗ ở. Vì máy lạnh bị hỏng." },
      ],
      quiz: [
        fill("여행을 ___ 때 여권을 챙겨요.", "갈", ["갈", "간", "가는"], ["가다 không có phụ âm cuối: 갈 때.", "가다 has no final consonant: 갈 때."]),
        mc(["Câu nào dùng 을 때 đúng?", "Which sentence uses 을 때 correctly?"], ["밥을 먹을 때 TV를 안 봐요.", "밥을 먹ㄹ 때 TV를 안 봐요.", "밥을 먹는 때 TV를 안 봐요."], 0),
        fill("저는 배가 고파요. 아침을 안 먹었___.", "거든요", ["거든요", "으면", "지만"], ["Giải thích lý do: ~거든요.", "Explaining a reason: ~거든요."]),
        order(["짐을", "잃어버렸을", "때", "도와주세요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở sân bay", "Listening: at the airport"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 큰일 났어요. 여권을 잃어버렸어요!", vi: "Lan ơi, nguy rồi. Mình làm mất hộ chiếu!" },
        { who: "B", t: "정말요? 마지막으로 언제 봤어요?", vi: "Thật à? Lần cuối bạn thấy nó là khi nào?" },
        { who: "A", t: "공항에 도착했을 때는 가방에 있었거든요.", vi: "Lúc đến sân bay thì nó vẫn ở trong túi mà." },
        { who: "B", t: "그럼 안내 데스크에 가서 물어봐요.", vi: "Vậy mình đến quầy hướng dẫn hỏi nhé." },
        { who: "A", t: "그런데 비행기가 한 시간 후에 출발해요.", vi: "Nhưng một tiếng nữa máy bay khởi hành rồi." },
        { who: "B", t: "걱정하지 마세요. 아직 시간이 있어요.", vi: "Đừng lo. Vẫn còn thời gian mà." },
        { who: "A", t: "찾았어요! 짐 속에 있었어요.", vi: "Tìm thấy rồi! Nó nằm trong hành lý." },
        { who: "B", t: "다행이에요. 여행할 때는 잘 챙겨요.", vi: "May quá. Khi đi du lịch nhớ giữ cẩn thận nhé." },
      ],
      quiz: [
        mc(["Min-su làm mất gì?", "What did Min-su lose?"], ["Hộ chiếu", "Ví", "Vé tàu"], 0),
        mc(["Họ đến đâu để hỏi?", "Where do they go to ask?"], ["Quầy hướng dẫn", "Nhà ga", "Khách sạn"], 0),
        listen("공항에 도착했을 때는 가방에 있었거든요.", ["공항에 도착했을 때는 가방에 있었거든요.", "공항에 도착하면 가방을 열어요.", "공항에 도착해서 여권을 샀어요."], 0),
        mc(["Cuối cùng hộ chiếu ở đâu?", "Where was the passport in the end?"], ["Trong hành lý", "Ở khách sạn", "Ở nhà"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nhờ giúp khi gặp sự cố", "Talk to the AI teacher: ask for help with a problem"),
    body: {
      goal: L("Kể một sự cố khi đi du lịch và giải thích lý do bằng ~(으)ㄹ 때 và ~거든요.", "Describe a travel problem and explain the reason with ~(으)ㄹ 때 and ~거든요."),
      mustUse: ["때", "거든요", "예약", "도와"],
      opener: { t: "안녕하세요. 무슨 일이에요? 도와드릴까요?", vi: "Xin chào. Có chuyện gì vậy? Mình giúp được gì không?" },
      persona: "ask-way",
      sit: "lostbag",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㄹ 때, ~거든요 đúng", "Uses ~(으)ㄹ 때 and ~거든요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kể một sự cố khi đi chơi", "Task: a mishap on a trip"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu: một lần em gặp sự cố khi đi chơi, chuyện xảy ra khi nào và vì sao.", "Write 3 to 4 sentences about a mishap on a trip: when it happened and why."),
      model: { t: "제주도에 도착했을 때 짐이 없었어요. 저는 많이 놀랐어요. 비행기가 늦게 출발했거든요. 공항 직원이 짐을 찾아 줬어요.", vi: "Khi đến đảo Jeju thì hành lý không có. Mình rất hoảng. Vì máy bay xuất phát trễ. Nhân viên sân bay đã tìm giúp hành lý." },
      rubric: R(["Kể được sự cố và thời điểm", "Tells the mishap and when"], ["Dùng ~(으)ㄹ 때, ~거든요 đúng", "Uses ~(으)ㄹ 때 and ~거든요 correctly"]),
    },
  },
  test: [
    mc(["\"여권\" nghĩa là gì?", "What does 여권 mean?"], ["Hộ chiếu", "Hành lý", "Vé"], 0),
    mc(["\"놓쳐요\" nghĩa là gì?", "What does 놓쳐요 mean?"], ["Lỡ (tàu, xe)", "Đến nơi", "Đặt trước"], 0),
    mc(["\"취소돼요\" nghĩa là gì?", "What does 취소돼요 mean?"], ["Bị hủy", "Bị trễ", "Bị mất"], 0),
    mc(["\"숙소\" nghĩa là gì?", "What does 숙소 mean?"], ["Chỗ ở", "Sân bay", "Hộ chiếu"], 0),
    fill("집에 올 ___ 우유를 사 왔어요.", "때", ["때", "데", "고"]),
    fill("밥을 먹___ 때 손을 씻어요.", "을", ["을", "ㄹ", "는"], ["먹다 có phụ âm cuối: 먹을 때.", "먹다 has a final consonant: 먹을 때."]),
    fill("우산을 가져왔어요. 비가 온다고 했___.", "거든요", ["거든요", "으면", "지만"]),
    fill("공항에 도착했___ 때 전화했어요.", "을", ["을", "는", "ㄹ"]),
    order(["여행을", "갈", "때", "짐이", "많아요."]),
    order(["기차를", "놓쳤어요.", "너무", "늦었거든요."]),
    listen("비행기가 취소됐어요.", ["비행기가 취소됐어요.", "비행기가 출발했어요.", "비행기가 도착했어요."], 0),
    listen("지갑을 잃어버렸을 때 경찰한테 갔어요.", ["지갑을 잃어버렸을 때 경찰한테 갔어요.", "지갑을 샀을 때 가게에 갔어요.", "여권을 잃어버렸을 때 집에 갔어요."], 0),
  ],
});
