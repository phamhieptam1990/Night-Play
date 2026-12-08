/* Chương 9: Kính ngữ ở nơi làm việc và với người lớn ((으)시, 께서, 께, 드리다, 합쇼체) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(9, {
  title: L("Kính ngữ ở nơi làm việc và với người lớn", "Honorifics at work and with elders"),
  cando: {
    vi: ["Dùng ~(으)시, ~께서, ~께, 드리다 để nói lịch sự với người lớn", "Dùng 합쇼체 (~ㅂ/습니다) trong tình huống trang trọng", "Nói chuyện lịch sự với thầy cô, ông bà và cấp trên"],
    en: ["I can use ~(으)시, ~께서, ~께 and 드리다 to be polite to elders", "I can use 합쇼체 (~ㅂ/습니다) in formal settings", "I can speak politely to teachers, grandparents and bosses"],
  },
  vocab: {
    title: L("Từ vựng: kính ngữ và công sở", "Vocabulary: honorifics and the workplace"),
    words: [
      { t: "어르신", vi: "người cao tuổi (kính trọng)", ipa: "eoreusin", ex: "어르신께 자리를 양보해요.", exVi: "Mình nhường chỗ cho cụ." },
      { t: "연세", vi: "tuổi (của người lớn)", ipa: "yeonse", ex: "할아버지는 연세가 많으세요.", exVi: "Ông đã cao tuổi." },
      { t: "성함", vi: "họ tên (kính ngữ)", ipa: "seongham", ex: "성함이 어떻게 되세요?", exVi: "Quý danh của bác là gì ạ?" },
      { t: "댁", vi: "nhà (của người lớn)", ipa: "daek", ex: "선생님 댁에 가요.", exVi: "Mình đến nhà thầy." },
      { t: "진지", vi: "bữa cơm (kính ngữ)", ipa: "jinji", ex: "할머니, 진지 드세요.", exVi: "Bà ơi, mời bà dùng cơm." },
      { t: "말씀", vi: "lời nói (kính ngữ)", ipa: "malsseum", ex: "선생님 말씀을 잘 들어요.", exVi: "Mình nghe kỹ lời thầy cô." },
      { t: "계세요", vi: "đang ở (kính ngữ của 있어요)", ipa: "gyeseyo", ex: "할머니는 집에 계세요.", exVi: "Bà đang ở nhà." },
      { t: "주무세요", vi: "ngủ (kính ngữ)", ipa: "jumuseyo", ex: "할아버지는 지금 주무세요.", exVi: "Ông đang ngủ." },
      { t: "출근해요", vi: "đi làm", ipa: "chulgeunhaeyo", ex: "아빠는 아침 여덟 시에 출근해요.", exVi: "Bố đi làm lúc tám giờ sáng." },
      { t: "퇴근해요", vi: "tan làm", ipa: "toegeunhaeyo", ex: "저녁 여섯 시에 퇴근해요.", exVi: "Sáu giờ chiều mình tan làm." },
      { t: "회의", vi: "cuộc họp", ipa: "hoeui", ex: "오후에 회의가 있어요.", exVi: "Buổi chiều có cuộc họp." },
      { t: "부탁드려요", vi: "nhờ (kính ngữ)", ipa: "butakdeuryeoyo", ex: "잘 부탁드려요.", exVi: "Mong được giúp đỡ ạ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: kính ngữ và 합쇼체", "Grammar: honorifics and hapsyoche"),
    body: {
      point: L("Nói lịch sự với người lớn bằng ~(으)시, ~께서, ~께, 드리다 và 합쇼체", "Speaking politely with ~(으)시, ~께서, ~께, 드리다 and 합쇼체"),
      rule: L(
        "Đuôi kính ngữ: không có phụ âm cuối + 세요 (가세요), có phụ âm cuối + 으세요 (읽으세요). Quá khứ: 셨어요 (가셨어요). Chủ ngữ kính: 께서 (thay 이/가), \"đến ai\": 께 (thay 한테). " +
        "드리다 = đưa/biếu (khiêm nhường): 선물을 드려요. Từ riêng: 먹다 → 드세요, 자다 → 주무세요, 있다 → 계세요. 합쇼체 trang trọng (họp, thuyết trình, tin tức): ㅂ니다/습니다 (갑니다, 먹습니다), hỏi ㅂ니까/습니까 (가십니까?).",
        "Honorific ending: no final consonant + 세요 (가세요), final consonant + 으세요 (읽으세요). Past: 셨어요 (가셨어요). Honorific subject: 께서 (instead of 이/가); \"to someone\": 께 (instead of 한테). " +
        "드리다 = give (humble): 선물을 드려요. Special verbs: 먹다 → 드세요, 자다 → 주무세요, 있다 → 계세요. 합쇼체 is formal (meetings, speeches, news): ㅂ니다/습니다 (갑니다, 먹습니다), questions ㅂ니까/습니까 (가십니까?)."
      ),
      examples: [
        { t: "할머니께서 집에 계세요.", vi: "Bà đang ở nhà." },
        { t: "선생님께서 우리한테 말씀하셨어요.", vi: "Thầy cô đã nói với chúng em." },
        { t: "저는 할아버지께 선물을 드렸어요.", vi: "Mình đã biếu ông một món quà." },
        { t: "할머니께서는 진지를 드세요.", vi: "Bà đang dùng cơm." },
        { t: "부장님께서 회의를 시작하십니다.", vi: "Trưởng phòng bắt đầu cuộc họp." },
        { t: "저는 내일 일찍 출근하겠습니다.", vi: "Ngày mai tôi sẽ đi làm sớm." },
      ],
      quiz: [
        fill("할머니께서 신문을 읽___.", "으세요", ["으세요", "세요", "어요"], ["읽다 có phụ âm cuối: 읽으세요.", "읽다 has a final consonant: 읽으세요."]),
        fill("저는 할아버지___ 선물을 드렸어요.", "께", ["께", "한테", "에게서"]),
        mc(["Kính ngữ của \"먹다\" là gì?", "What is the honorific of 먹다?"], ["드세요", "먹어요", "먹으세요"], 0),
        order(["할머니께서", "집에", "계세요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: buổi họp ở công ty", "Listening: a meeting at the office"),
    body: {
      dialog: [
        { who: "A", t: "안녕하십니까? 민수 씨, 오늘 회의는 세 시에 시작합니다.", vi: "Xin chào. Min-su, hôm nay cuộc họp bắt đầu lúc ba giờ." },
        { who: "B", t: "네, 알겠습니다. 부장님께서도 참석하십니까?", vi: "Vâng, tôi hiểu rồi. Trưởng phòng cũng tham dự ạ?" },
        { who: "A", t: "네, 부장님께서 직접 말씀하실 겁니다.", vi: "Vâng, đích thân trưởng phòng sẽ phát biểu." },
        { who: "B", t: "그럼 제가 자료를 준비하겠습니다.", vi: "Vậy tôi sẽ chuẩn bị tài liệu." },
        { who: "A", t: "고맙습니다. 부장님 댁은 이 근처에 계세요?", vi: "Cảm ơn. Nhà trưởng phòng có ở gần đây không?" },
        { who: "B", t: "아니요, 멀리 계십니다. 매일 한 시간 걸려서 출근하십니다.", vi: "Không, ở xa. Mỗi ngày ông ấy mất một tiếng để đi làm." },
        { who: "A", t: "그렇군요. 오늘 퇴근은 여섯 시입니다.", vi: "Ra vậy. Hôm nay tan làm lúc sáu giờ." },
        { who: "B", t: "네, 잘 부탁드립니다.", vi: "Vâng, mong anh giúp đỡ." },
      ],
      quiz: [
        mc(["Cuộc họp bắt đầu lúc mấy giờ?", "When does the meeting start?"], ["Ba giờ", "Sáu giờ", "Chín giờ"], 0),
        mc(["Ai sẽ phát biểu?", "Who will speak?"], ["Trưởng phòng", "Min-su", "Lan"], 0),
        listen("부장님께서 회의를 시작하십니다.", ["부장님께서 회의를 시작하십니다.", "부장님께서 회의를 끝내십니다.", "부장님은 회의에 안 오십니다."], 0),
        mc(["Min-su sẽ chuẩn bị gì?", "What will Min-su prepare?"], ["Tài liệu", "Bữa trưa", "Quà"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nói chuyện lịch sự", "Talk to the AI teacher: speaking politely"),
    body: {
      goal: L("Nói với một người lớn hoặc cấp trên thật lịch sự: dùng ~(으)세요, ~께서, 드리다 và 합쇼체.", "Speak politely to an elder or a boss: use ~(으)세요, ~께서, 드리다 and 합쇼체."),
      mustUse: ["세요", "께서", "드리", "습니다"],
      opener: { t: "안녕하십니까? 저는 부장입니다. 회의 전에 하실 말씀이 있습니까?", vi: "Xin chào. Tôi là trưởng phòng. Trước cuộc họp bạn có điều gì muốn nói không?" },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng kính ngữ và 합쇼체 đúng", "Uses honorifics and 합쇼체 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: lời chào ông bà và cấp trên", "Task: greeting grandparents and a boss"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu: một câu hỏi thăm ông bà bằng kính ngữ và hai câu nói với cấp trên bằng 합쇼체.", "Write 3 to 4 sentences: a polite greeting to grandparents and two formal sentences to a boss."),
      model: { t: "할머니, 진지 드셨어요? 할아버지께서는 지금 주무세요. 부장님, 저는 내일 일찍 출근하겠습니다. 잘 부탁드립니다.", vi: "Bà ơi, bà dùng cơm chưa ạ? Ông đang ngủ. Thưa trưởng phòng, ngày mai tôi sẽ đi làm sớm. Mong được giúp đỡ." },
      rubric: R(["Dùng đúng từ kính ngữ", "Uses honorific words correctly"], ["Dùng ~(으)시, 합쇼체 đúng", "Uses ~(으)시 and 합쇼체 correctly"]),
    },
  },
  test: [
    mc(["\"계세요\" nghĩa là gì?", "What does 계세요 mean?"], ["Đang ở (kính ngữ)", "Đang ngủ", "Đang ăn"], 0),
    mc(["\"주무세요\" nghĩa là gì?", "What does 주무세요 mean?"], ["Ngủ (kính ngữ)", "Ăn (kính ngữ)", "Đi làm"], 0),
    mc(["\"퇴근해요\" nghĩa là gì?", "What does 퇴근해요 mean?"], ["Tan làm", "Đi làm", "Họp"], 0),
    mc(["\"연세\" nghĩa là gì?", "What does 연세 mean?"], ["Tuổi (của người lớn)", "Họ tên", "Nhà"], 0),
    fill("선생님께서 오___.", "세요", ["세요", "으세요", "어요"], ["오다 không có phụ âm cuối: 오세요.", "오다 has no final consonant: 오세요."]),
    fill("선생님___ 질문을 드렸어요.", "께", ["께", "한테", "에게서"]),
    fill("할아버지는 지금 ___ 있어요.", "주무시고", ["주무시고", "자고", "먹고"]),
    fill("저는 내일 회의에 참석하___.", "겠습니다", ["겠습니다", "겠어요", "한다"]),
    order(["할머니께서", "진지를", "드세요."]),
    order(["부장님께서", "말씀하십니다."]),
    listen("할머니께서 집에 계세요.", ["할머니께서 집에 계세요.", "할머니께서 집에 가세요.", "할머니는 집에 없어요."], 0),
    listen("저는 내일 일찍 출근하겠습니다.", ["저는 내일 일찍 출근하겠습니다.", "저는 오늘 일찍 퇴근했어요.", "저는 내일 회의가 있어요."], 0),
  ],
});
