/* Chương 8: Tin tức và tin đồn (~대요/래요: truyền lại lời người khác) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(8, {
  title: L("Tin tức và tin đồn", "News and rumors"),
  cando: {
    vi: ["Truyền lại điều mình nghe được bằng ~대요/래요", "Nói về tin tức, tin đồn và việc có đáng tin không", "Hỏi lại xem một tin có thật không"],
    en: ["I can pass on what I heard with ~대요/래요", "I can talk about news, rumors and whether they are true", "I can ask whether a piece of news is real"],
  },
  vocab: {
    title: L("Từ vựng: tin tức", "Vocabulary: news"),
    words: [
      { t: "뉴스", vi: "bản tin, tin tức", ipa: "nyuseu", ex: "저녁에 뉴스를 봐요.", exVi: "Buổi tối mình xem tin tức." },
      { t: "소문", vi: "tin đồn", ipa: "somun", ex: "소문이 빨리 퍼져요.", exVi: "Tin đồn lan nhanh." },
      { t: "기사", vi: "bài báo", ipa: "gisa", ex: "인터넷 기사를 읽어요.", exVi: "Mình đọc bài báo trên mạng." },
      { t: "사실", vi: "sự thật", ipa: "sasil", ex: "그 말은 사실이에요.", exVi: "Điều đó là sự thật." },
      { t: "거짓말", vi: "lời nói dối", ipa: "geojitmal", ex: "거짓말을 하면 안 돼요.", exVi: "Không được nói dối." },
      { t: "소식", vi: "tin, tin tức (về ai đó)", ipa: "sosik", ex: "좋은 소식이 있어요.", exVi: "Mình có tin vui." },
      { t: "태풍", vi: "bão", ipa: "taepung", ex: "내일 태풍이 와요.", exVi: "Ngày mai có bão tới." },
      { t: "전학", vi: "chuyển trường", ipa: "jeonhak", ex: "친구가 전학을 가요.", exVi: "Bạn mình chuyển trường." },
      { t: "믿어요", vi: "tin, tin tưởng", ipa: "mideoyo", ex: "저는 친구를 믿어요.", exVi: "Mình tin bạn." },
      { t: "퍼져요", vi: "lan ra", ipa: "peojyeoyo", ex: "소문이 학교 전체에 퍼져요.", exVi: "Tin đồn lan khắp trường." },
      { t: "유명해요", vi: "nổi tiếng", ipa: "yumyeonghaeyo", ex: "그 가수는 아주 유명해요.", exVi: "Ca sĩ đó rất nổi tiếng." },
      { t: "발표", vi: "thông báo, công bố", ipa: "balpyo", ex: "시험 결과 발표는 금요일이에요.", exVi: "Kết quả thi sẽ được công bố vào thứ sáu." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~대요/래요", "Grammar: ~daeyo / raeyo"),
    body: {
      point: L("Truyền lại lời người khác bằng ~대요/래요 (rút từ ~다고 해요)", "Reporting what someone said with ~대요/래요 (from ~다고 해요)"),
      rule: L(
        "Động từ: không có phụ âm cuối + ㄴ대요 (간대요), có phụ âm cuối + 는대요 (먹는대요). Tính từ: giữ nguyên + 대요 (좋대요, 맛있대요). Quá khứ: 았/었대요 (왔대요). Tương lai: ㄹ 거래요 (올 거래요). " +
        "Danh từ + (이)래요: 학생이래요, 의사래요. Nghĩa: \"nghe nói là…, họ bảo là…\", dùng khi kể lại tin tức hoặc tin đồn. Dạng đầy đủ: ~다고 해요.",
        "Verb: no final consonant + ㄴ대요 (간대요), final consonant + 는대요 (먹는대요). Adjective: stem + 대요 (좋대요, 맛있대요). Past: 았/었대요 (왔대요). Future: ㄹ 거래요 (올 거래요). " +
        "Noun + (이)래요: 학생이래요, 의사래요. Meaning: \"I heard that…, they say that…\" for passing on news or rumors. Full form: ~다고 해요."
      ),
      examples: [
        { t: "지은 씨가 전학 간대요.", vi: "Nghe nói Ji-eun sẽ chuyển trường." },
        { t: "내일 태풍이 온대요.", vi: "Nghe nói ngày mai có bão." },
        { t: "그 식당이 정말 맛있대요.", vi: "Nghe nói quán đó ngon thật." },
        { t: "란 씨 동생은 학생이래요.", vi: "Nghe nói em của Lan là học sinh." },
        { t: "어제 눈이 많이 왔대요.", vi: "Nghe nói hôm qua tuyết rơi nhiều." },
        { t: "발표는 금요일이래요.", vi: "Họ bảo thông báo sẽ có vào thứ sáu." },
      ],
      quiz: [
        fill("민수 씨가 내일 이사 간___.", "대요", ["대요", "래요", "데요"], ["Rút gọn từ 간다고 해요 thành 간대요 (nghe nói là đi).", "Shortened from 간다고 해요 to 간대요."]),
        fill("그 영화가 정말 재미있___.", "대요", ["대요", "래요", "데요"]),
        fill("란 씨 동생은 학생___.", "이래요", ["이래요", "이대요", "대요"]),
        mc(["~대요/래요 dùng khi nào?", "When do you use ~대요/래요?"], ["Khi kể lại điều nghe người khác nói", "Khi tự đoán", "Khi nhờ vả"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: tin đồn ở trường", "Listening: a rumor at school"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 그 소식 들었어요? 지은 씨가 전학 간대요.", vi: "Lan ơi, bạn nghe tin chưa? Nghe nói Ji-eun sắp chuyển trường." },
        { who: "B", t: "정말요? 그 소문은 사실이 아닌 것 같아요.", vi: "Thật hả? Mình nghĩ tin đồn đó không đúng đâu." },
        { who: "A", t: "민수 씨가 그러는데 다음 달에 간대요.", vi: "Min-su bảo là tháng sau bạn ấy đi." },
        { who: "B", t: "저는 직접 들은 것이 아니라서 못 믿겠어요.", vi: "Mình không trực tiếp nghe nên khó tin quá." },
        { who: "A", t: "그럼 지은 씨한테 물어봐요.", vi: "Vậy mình hỏi thẳng Ji-eun đi." },
        { who: "B", t: "지은 씨, 전학 가요? 소문이 퍼졌어요.", vi: "Ji-eun ơi, bạn chuyển trường à? Tin đồn lan ra rồi đó." },
        { who: "A", t: "아니에요! 저는 안 가요. 이사만 한대요.", vi: "Không! Mình không đi. Chỉ là cả nhà chuyển nhà thôi." },
        { who: "B", t: "다행이에요. 소문은 믿으면 안 되겠어요.", vi: "May quá. Đúng là không nên tin tin đồn." },
      ],
      quiz: [
        mc(["Tin đồn nói gì?", "What does the rumor say?"], ["Ji-eun chuyển trường", "Ji-eun nghỉ học", "Ji-eun thi trượt"], 0),
        mc(["Ai kể tin đó?", "Who told them?"], ["Min-su", "Cô giáo", "Mẹ của Lan"], 0),
        listen("지은 씨가 전학 간대요.", ["지은 씨가 전학 간대요.", "지은 씨가 전학 갔어요.", "지은 씨가 전학 가고 싶어요."], 0),
        mc(["Sự thật là gì?", "What is the truth?"], ["Cả nhà chuyển nhà", "Ji-eun chuyển trường", "Ji-eun đi du học"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể lại tin nghe được", "Talk to the AI teacher: passing on news"),
    body: {
      goal: L("Kể lại một tin em nghe được (tin đồn, thời tiết, bạn bè) bằng ~대요/래요 và hỏi lại xem có đúng không.", "Pass on something you heard (a rumor, weather, a friend's news) with ~대요/래요 and ask if it is true."),
      mustUse: ["대요", "래요", "소문", "사실"],
      opener: { t: "안녕하세요! 요즘 학교에서 재미있는 소식이나 소문 들었어요?", vi: "Xin chào! Dạo này bạn có nghe tin thú vị hay tin đồn nào ở trường không?" },
      persona: "buddy",
      sit: "invite",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~대요/래요 đúng", "Uses ~대요/래요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kể lại tin em vừa nghe", "Task: report the news you heard"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: kể lại ba điều em nghe được (một bạn, một sự kiện, thời tiết) bằng ~대요/래요.", "Say 3 to 4 sentences passing on three things you heard (about a friend, an event, the weather) with ~대요/래요."),
      model: { t: "내일 태풍이 온대요. 그래서 학교 축제가 취소된대요. 민수 씨는 그 소식이 사실이래요.", vi: "Nghe nói ngày mai có bão. Vì thế lễ hội trường bị hủy. Min-su bảo tin đó là sự thật." },
      rubric: R(["Kể lại được các tin nghe được", "Passes on the news you heard"], ["Dùng ~대요/래요 đúng", "Uses ~대요/래요 correctly"]),
    },
  },
  test: [
    mc(["\"소문\" nghĩa là gì?", "What does 소문 mean?"], ["Tin đồn", "Bài báo", "Bão"], 0),
    mc(["\"거짓말\" nghĩa là gì?", "What does 거짓말 mean?"], ["Lời nói dối", "Sự thật", "Thông báo"], 0),
    mc(["\"퍼져요\" nghĩa là gì?", "What does 퍼져요 mean?"], ["Lan ra", "Tin tưởng", "Nổi tiếng"], 0),
    mc(["\"태풍\" nghĩa là gì?", "What does 태풍 mean?"], ["Bão", "Mưa", "Gió"], 0),
    fill("내일 비가 온___.", "대요", ["대요", "래요", "데요"]),
    fill("그 가수는 정말 유명___.", "하대요", ["하대요", "한대요", "해대요"]),
    fill("저분은 선생님___.", "이래요", ["이래요", "이대요", "대요"]),
    fill("어제 시험이 어려웠___.", "대요", ["대요", "래요", "데요"]),
    order(["친구가", "전학", "간대요."]),
    order(["내일", "태풍이", "온대요."]),
    listen("그 식당이 맛있대요.", ["그 식당이 맛있대요.", "그 식당이 맛없대요.", "그 가게가 맛있대요."], 0),
    listen("소문은 사실이 아니래요.", ["소문은 사실이 아니래요.", "소문은 사실이래요.", "소식은 사실이 아니래요."], 0),
  ],
});
