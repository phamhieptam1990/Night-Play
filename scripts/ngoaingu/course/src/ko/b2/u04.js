/* Chương 4: Chính sách môi trường (는 바람에: vì… nên (kết quả xấu); 도록 하다: làm sao cho…, hãy…) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(4, {
  title: L("Chính sách môi trường", "Environmental policy"),
  cando: {
    vi: ["Nói nguyên nhân của một sự cố không mong muốn bằng ~는 바람에", "Nói về quy định và lời nhắc bằng ~도록 하다", "Nói về biến đổi khí hậu và chính sách của nhà nước"],
    en: ["I can give the cause of an unwanted event with ~는 바람에", "I can state rules and reminders with ~도록 하다", "I can talk about climate change and government policy"],
  },
  vocab: {
    title: L("Từ vựng: khí hậu và chính sách", "Vocabulary: climate and policy"),
    words: [
      { t: "기후 변화", vi: "biến đổi khí hậu", ipa: "gihu byeonhwa", ex: "기후 변화로 날씨가 이상해요.", exVi: "Vì biến đổi khí hậu nên thời tiết thất thường." },
      { t: "온실가스", vi: "khí nhà kính", ipa: "onsilgaseu", ex: "공장은 온실가스를 많이 내보내요.", exVi: "Nhà máy thải ra nhiều khí nhà kính." },
      { t: "탄소", vi: "các-bon", ipa: "tanso", ex: "나무는 탄소를 흡수해요.", exVi: "Cây hấp thụ các-bon." },
      { t: "정책", vi: "chính sách", ipa: "jeongchaek", ex: "정부가 새 환경 정책을 발표했어요.", exVi: "Chính phủ đã công bố chính sách môi trường mới." },
      { t: "규제", vi: "quy định hạn chế", ipa: "gyuje", ex: "정부가 플라스틱 규제를 강화해요.", exVi: "Chính phủ siết chặt quy định về nhựa." },
      { t: "에너지", vi: "năng lượng", ipa: "eneoji", ex: "에너지를 아끼려고 불을 꺼요.", exVi: "Mình tắt đèn để tiết kiệm năng lượng." },
      { t: "태양광", vi: "năng lượng mặt trời", ipa: "taeyanggwang", ex: "지붕에 태양광 판을 달아요.", exVi: "Người ta lắp tấm pin mặt trời lên mái nhà." },
      { t: "폭염", vi: "nắng nóng gay gắt", ipa: "pokyeom", ex: "올여름은 폭염이 길었어요.", exVi: "Mùa hè năm nay nắng nóng kéo dài." },
      { t: "홍수", vi: "lũ lụt", ipa: "hongsu", ex: "비가 많이 와서 홍수가 났어요.", exVi: "Mưa nhiều nên đã có lũ." },
      { t: "벌금", vi: "tiền phạt", ipa: "beolgeum", ex: "쓰레기를 버리면 벌금을 내요.", exVi: "Vứt rác bừa bãi thì phải nộp phạt." },
      { t: "대중교통", vi: "phương tiện công cộng", ipa: "daejunggyotong", ex: "대중교통을 타면 공기가 깨끗해져요.", exVi: "Đi phương tiện công cộng thì không khí sạch hơn." },
      { t: "배출해요", vi: "thải ra", ipa: "baechulhaeyo", ex: "공장이 연기를 배출해요.", exVi: "Nhà máy thải khói ra." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~는 바람에, ~도록 하다", "Grammar: ~는 바람에, ~도록 하다"),
    body: {
      point: L("Nguyên nhân gây kết quả xấu và quy định, lời nhắc", "A cause with a bad result, and rules or reminders"),
      rule: L(
        "~는 바람에 = vì… nên (kết quả xấu, ngoài ý muốn). Chỉ gắn vào động từ (비가 오는 바람에), cả khi đã xảy ra; vế sau không dùng mệnh lệnh hay lời rủ. " +
        "~도록 하다 = làm cho/yêu cầu (ai đó) làm gì, hoặc nhắc nhở lịch sự \"hãy…\". Động từ + 도록 하다: 줄이도록 했어요 (đã yêu cầu giảm), 이용하도록 하세요 (hãy sử dụng nhé). Hay dùng khi nêu quy định, chính sách.",
        "~는 바람에 = because… (an unwanted result). Attaches only to verbs, even for past events; the second clause cannot be an order or a suggestion. " +
        "~도록 하다 = make/require someone to do something, or a polite reminder \"please…\". Verb + 도록 하다: 줄이도록 했어요, 이용하도록 하세요. Common for rules and policies."
      ),
      examples: [
        { t: "비가 갑자기 오는 바람에 소풍이 취소됐어요.", vi: "Vì trời bất ngờ mưa nên chuyến dã ngoại bị huỷ." },
        { t: "홍수가 나는 바람에 학교가 문을 닫았어요.", vi: "Vì có lũ nên trường đã đóng cửa." },
        { t: "폭염이 계속되는 바람에 에어컨을 하루 종일 켰어요.", vi: "Vì nắng nóng kéo dài nên mình bật điều hoà cả ngày." },
        { t: "정부는 기업이 온실가스를 줄이도록 했어요.", vi: "Chính phủ yêu cầu doanh nghiệp giảm khí nhà kính." },
        { t: "내일은 대중교통을 이용하도록 하세요.", vi: "Ngày mai hãy đi bằng phương tiện công cộng nhé." },
      ],
      quiz: [
        fill("비가 갑자기 오___ 바람에 소풍이 취소됐어요.", "는", ["는", "은", "던"]),
        fill("정부는 기업이 탄소를 줄이___ 했어요.", "도록", ["도록", "려고", "는데"]),
        mc(["Câu nào sai ngữ pháp?", "Which sentence is wrong?"], ["늦게 일어나는 바람에 버스를 놓쳤어요.", "날씨가 추운 바람에 감기에 걸렸어요.", "홍수가 나는 바람에 길이 막혔어요."], 1, ["~는 바람에 chỉ dùng với động từ, không dùng với tính từ 춥다.", "~는 바람에 is used with verbs only, not with the adjective 춥다."]),
        order(["정부는", "기업이", "온실가스를", "줄이도록", "했어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: buổi họp bị huỷ", "Listening: a cancelled meeting"),
    body: {
      dialog: [
        { who: "A", t: "지우 씨, 어제 환경 동아리 모임이 왜 취소됐어요?", vi: "Ji-u, sao hôm qua buổi họp câu lạc bộ môi trường bị huỷ?" },
        { who: "B", t: "홍수가 나는 바람에 길이 막혔거든요.", vi: "Vì có lũ nên đường bị tắc đấy." },
        { who: "A", t: "요즘 기후 변화 때문에 날씨가 너무 이상해요.", vi: "Dạo này vì biến đổi khí hậu nên thời tiết thất thường quá." },
        { who: "B", t: "맞아요. 폭염이 계속되는 바람에 에어컨을 하루 종일 켰어요.", vi: "Đúng vậy. Vì nắng nóng kéo dài nên mình bật điều hoà cả ngày." },
        { who: "A", t: "에너지를 많이 쓰면 지구가 더 뜨거워지겠네요.", vi: "Dùng nhiều năng lượng thì Trái Đất sẽ nóng hơn nữa nhỉ." },
        { who: "B", t: "그래서 정부가 기업이 온실가스를 줄이도록 했대요.", vi: "Vì vậy nghe nói chính phủ đã yêu cầu doanh nghiệp giảm khí nhà kính." },
        { who: "A", t: "우리도 대중교통을 이용하도록 해요.", vi: "Chúng ta cũng nên cố gắng đi phương tiện công cộng." },
        { who: "B", t: "좋아요. 내일부터 같이 버스를 타요.", vi: "Được đấy. Từ mai mình cùng đi xe buýt nhé." },
      ],
      quiz: [
        mc(["Vì sao buổi họp bị huỷ?", "Why was the meeting cancelled?"], ["Có lũ nên đường tắc", "Trời nắng nóng", "Không ai đến"], 0),
        mc(["Chính phủ yêu cầu doanh nghiệp làm gì?", "What did the government ask companies to do?"], ["Giảm khí nhà kính", "Tăng lương", "Bán thêm xe"], 0),
        listen("홍수가 나는 바람에 길이 막혔거든요.", ["홍수가 나는 바람에 길이 막혔거든요.", "폭염이 계속되는 바람에 길이 막혔거든요.", "홍수가 나서 모임을 했거든요."], 0),
        mc(["Từ ngày mai họ sẽ làm gì?", "What will they do from tomorrow?"], ["Cùng đi xe buýt", "Cùng đi xe máy", "Ở nhà"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: sự cố vì thời tiết", "Talk to the AI teacher: trouble caused by the weather"),
    body: {
      goal: L("Kể một sự cố do thời tiết bằng ~는 바람에 và nói về một chính sách môi trường bằng ~도록 하다.", "Tell about weather trouble with ~는 바람에 and about an environmental policy with ~도록 하다."),
      mustUse: ["는 바람에", "도록", "기후 변화", "정책"],
      opener: { t: "요즘 날씨가 이상하죠? 어제 무슨 일이 있었어요?", vi: "Dạo này thời tiết thất thường nhỉ? Hôm qua đã có chuyện gì vậy?" },
      persona: "rainy-day",
      sit: "weekend",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~는 바람에 và ~도록 하다 đúng", "Uses ~는 바람에 and ~도록 하다 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kể chuyện thời tiết và chính sách", "Task: weather trouble and a policy"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: một sự cố vì thời tiết (~는 바람에) và một việc nhà nước hoặc trường yêu cầu mọi người làm (~도록 하다).", "Say 3 to 4 sentences: a weather problem (~는 바람에) and something the state or school asks people to do (~도록 하다)."),
      model: { t: "폭염이 계속되는 바람에 에어컨을 하루 종일 켰어요. 에너지를 많이 쓰는 바람에 전기 요금도 올랐어요. 정부는 사람들이 대중교통을 이용하도록 했어요.", vi: "Vì nắng nóng kéo dài nên mình bật điều hoà cả ngày. Vì dùng nhiều năng lượng nên tiền điện cũng tăng. Chính phủ yêu cầu mọi người đi phương tiện công cộng." },
      rubric: R(["Nêu được nguyên nhân và chính sách", "Gives a cause and a policy"], ["Dùng ~는 바람에 và ~도록 하다 đúng", "Uses ~는 바람에 and ~도록 하다 correctly"]),
    },
  },
  test: [
    mc(["\"기후 변화\" nghĩa là gì?", "What does 기후 변화 mean?"], ["Biến đổi khí hậu", "Khí nhà kính", "Lũ lụt"], 0),
    mc(["\"정책\" nghĩa là gì?", "What does 정책 mean?"], ["Chính sách", "Tiền phạt", "Năng lượng"], 0),
    mc(["\"벌금\" nghĩa là gì?", "What does 벌금 mean?"], ["Tiền phạt", "Lương hưu", "Quy định"], 0),
    mc(["\"배출해요\" nghĩa là gì?", "What does 배출해요 mean?"], ["Thải ra", "Tiết kiệm", "Hấp thụ"], 0),
    fill("홍수가 나___ 바람에 학교가 문을 닫았어요.", "는", ["는", "은", "ㄴ"]),
    fill("늦게 일어나는 ___ 버스를 놓쳤어요.", "바람에", ["바람에", "때문에", "덕분에"]),
    fill("선생님은 학생들이 일찍 오___ 하셨어요.", "도록", ["도록", "는데", "려고"]),
    fill("내일은 우산을 가지고 오___ 하세요.", "도록", ["도록", "는 바람에", "자고"]),
    order(["폭염이", "계속되는", "바람에", "에어컨을", "켰어요."]),
    order(["정부는", "대중교통을", "이용하도록", "했어요."]),
    listen("비가 갑자기 오는 바람에 소풍이 취소됐어요.", ["비가 갑자기 오는 바람에 소풍이 취소됐어요.", "비가 갑자기 와서 소풍을 갔어요.", "눈이 갑자기 오는 바람에 소풍이 취소됐어요."], 0),
    listen("기업이 탄소를 줄이도록 했어요.", ["기업이 탄소를 늘리도록 했어요.", "기업이 탄소를 줄이도록 했어요.", "기업이 탄소를 줄였대요."], 1),
  ],
});
