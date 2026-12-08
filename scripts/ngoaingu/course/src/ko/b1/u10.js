/* Chương 10: Ước mơ và nghề nghiệp (~았/었으면 좋겠다: mong ước) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(10, {
  title: L("Ước mơ và nghề nghiệp", "Dreams and careers"),
  cando: {
    vi: ["Nói điều mình mong ước bằng ~았/었으면 좋겠어요", "Nói về nghề nghiệp mơ ước và con đường để đạt được", "Chúc người khác và nói ước mơ của mình"],
    en: ["I can say what I wish for with ~았/었으면 좋겠어요", "I can talk about dream jobs and how to reach them", "I can wish others well and describe my own dream"],
  },
  vocab: {
    title: L("Từ vựng: nghề nghiệp và ước mơ", "Vocabulary: jobs and dreams"),
    words: [
      { t: "진로", vi: "con đường nghề nghiệp, hướng đi", ipa: "jillo", ex: "선생님과 진로를 상담해요.", exVi: "Mình trao đổi về hướng đi với cô giáo." },
      { t: "직업", vi: "nghề nghiệp", ipa: "jigeop", ex: "저는 좋은 직업을 갖고 싶어요.", exVi: "Mình muốn có một nghề tốt." },
      { t: "소방관", vi: "lính cứu hỏa", ipa: "sobanggwan", ex: "소방관은 사람을 구해요.", exVi: "Lính cứu hỏa cứu người." },
      { t: "간호사", vi: "y tá", ipa: "ganhosa", ex: "간호사가 환자를 도와줘요.", exVi: "Y tá giúp đỡ bệnh nhân." },
      { t: "경찰관", vi: "cảnh sát", ipa: "gyeongchalgwan", ex: "경찰관이 길을 알려 줘요.", exVi: "Cảnh sát chỉ đường." },
      { t: "디자이너", vi: "nhà thiết kế", ipa: "dijaineo", ex: "디자이너는 옷을 그려요.", exVi: "Nhà thiết kế vẽ quần áo." },
      { t: "작가", vi: "nhà văn, tác giả", ipa: "jakga", ex: "저는 작가가 되고 싶어요.", exVi: "Mình muốn trở thành nhà văn." },
      { t: "우주비행사", vi: "phi hành gia", ipa: "ujubihaengsa", ex: "우주비행사는 우주에 가요.", exVi: "Phi hành gia bay vào vũ trụ." },
      { t: "운동선수", vi: "vận động viên", ipa: "undongseonsu", ex: "민수 씨는 운동선수예요.", exVi: "Min-su là vận động viên." },
      { t: "이루어요", vi: "thực hiện được, đạt được", ipa: "irueoyo", ex: "열심히 하면 꿈을 이루어요.", exVi: "Cố gắng thì sẽ đạt được ước mơ." },
      { t: "노력해요", vi: "nỗ lực", ipa: "noryeokhaeyo", ex: "저는 매일 노력해요.", exVi: "Mình nỗ lực mỗi ngày." },
      { t: "도전해요", vi: "thử thách bản thân", ipa: "dojeonhaeyo", ex: "새로운 일에 도전해요.", exVi: "Mình thử sức với việc mới." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~았/었으면 좋겠다", "Grammar: ~at/eosseumyeon jotgetda"),
    body: {
      point: L("Nói điều mong ước bằng ~았/었으면 좋겠어요", "Expressing a wish with ~았/었으면 좋겠어요"),
      rule: L(
        "Gốc có ㅏ/ㅗ + 았으면 좋겠어요 (좋았으면), còn lại + 었으면 좋겠어요 (길었으면), 하다 → 했으면 좋겠어요, 되다 → 됐으면. Nghĩa: \"mong rằng…, ước gì…\", nói về điều chưa thành hay khó xảy ra. " +
        "Dùng cho mong ước của mình, của người khác hoặc cả thế giới: 비가 안 왔으면 좋겠어요, 우리 가족이 건강했으면 좋겠어요. Đừng lẫn với 고 싶어요 (muốn tự làm): ~았/었으면 좋겠어요 nhẹ nhàng, dễ nghe hơn.",
        "Stem with ㅏ/ㅗ + 았으면 좋겠어요 (좋았으면), others + 었으면 좋겠어요 (길었으면), 하다 → 했으면 좋겠어요, 되다 → 됐으면. Meaning: \"I hope…, I wish…\" for something not yet real. " +
        "Works for your own wishes, other people's or the world's: 비가 안 왔으면 좋겠어요, 우리 가족이 건강했으면 좋겠어요. Don't confuse with 고 싶어요 (want to do): ~았/었으면 좋겠어요 is softer."
      ),
      examples: [
        { t: "저는 작가가 됐으면 좋겠어요.", vi: "Mình mong được trở thành nhà văn." },
        { t: "내년에 시험에 합격했으면 좋겠어요.", vi: "Mình mong năm sau thi đỗ." },
        { t: "우리 가족이 건강했으면 좋겠어요.", vi: "Mình mong cả nhà luôn khoẻ mạnh." },
        { t: "내일은 비가 안 왔으면 좋겠어요.", vi: "Mình mong ngày mai đừng mưa." },
        { t: "방학이 더 길었으면 좋겠어요.", vi: "Ước gì kỳ nghỉ dài hơn." },
      ],
      quiz: [
        fill("저는 작가가 됐___ 좋겠어요.", "으면", ["으면", "는데", "려고"], ["~았/었 + 으면 좋겠어요 = mong ước.", "~았/었 + 으면 좋겠어요 = a wish."]),
        fill("방학이 길___ 좋겠어요.", "었으면", ["었으면", "았으면", "으면서"], ["길다 có ㅣ nên dùng 었으면.", "길다 takes 었으면."]),
        mc(["Câu nào nghĩa là \"Mong ngày mai đừng mưa\"?", "Which means \"I hope it doesn't rain tomorrow\"?"], ["내일은 비가 안 왔으면 좋겠어요.", "내일은 비가 안 와요.", "내일은 비가 안 오려고 해요."], 0),
        order(["꿈을", "이루었으면", "좋겠어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về ước mơ", "Listening: talking about dreams"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 진로를 정했어요?", vi: "Ji-eun này, bạn chọn hướng đi chưa?" },
        { who: "B", t: "아직 잘 모르겠지만 작가가 됐으면 좋겠어요.", vi: "Mình chưa rõ lắm nhưng mong trở thành nhà văn." },
        { who: "A", t: "멋있어요! 저는 소방관이 됐으면 좋겠어요.", vi: "Hay quá! Mình mong làm lính cứu hỏa." },
        { who: "B", t: "와, 힘들 것 같은데 대단해요.", vi: "Chà, nghe vất vả nhưng giỏi quá." },
        { who: "A", t: "그래서 매일 운동하고 노력해요.", vi: "Vì thế mình tập thể dục và nỗ lực mỗi ngày." },
        { who: "B", t: "란 씨는 꿈이 뭐예요?", vi: "Còn Lan, ước mơ của bạn là gì?" },
        { who: "A", t: "저는 우주비행사가 됐으면 좋겠어요. 우주에 가 보고 싶어요.", vi: "Mình mong thành phi hành gia. Mình muốn thử lên vũ trụ." },
        { who: "B", t: "우리 모두 꿈을 이루었으면 좋겠어요!", vi: "Mong rằng tất cả chúng ta đều đạt được ước mơ!" },
      ],
      quiz: [
        mc(["Ji-eun mong làm nghề gì?", "What does Ji-eun hope to become?"], ["Nhà văn", "Lính cứu hỏa", "Phi hành gia"], 0),
        mc(["Min-su làm gì mỗi ngày để theo đuổi ước mơ?", "What does Min-su do daily for the dream?"], ["Tập thể dục và nỗ lực", "Đọc sách", "Vẽ tranh"], 0),
        listen("저는 소방관이 됐으면 좋겠어요.", ["저는 소방관이 됐으면 좋겠어요.", "저는 소방관이 되고 싶지 않아요.", "저는 경찰관이 됐으면 좋겠어요."], 0),
        mc(["Lan mong làm gì?", "What does Lan hope to do?"], ["Phi hành gia", "Y tá", "Nhà thiết kế"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: ước mơ của em", "Talk to the AI teacher: your dream"),
    body: {
      goal: L("Kể ước mơ nghề nghiệp của em và điều em mong muốn bằng ~았/었으면 좋겠어요.", "Describe your dream job and what you wish for with ~았/었으면 좋겠어요."),
      mustUse: ["으면 좋겠어요", "꿈", "직업", "노력"],
      opener: { t: "안녕하세요! 앞으로 어떤 직업을 갖고 싶어요? 꿈을 이야기해 주세요.", vi: "Xin chào! Sau này bạn muốn làm nghề gì? Hãy kể về ước mơ của bạn." },
      persona: "new-friend",
      sit: "teacher",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~았/었으면 좋겠어요 đúng", "Uses ~았/었으면 좋겠어요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: ước mơ và lời chúc", "Task: your dream and your wishes"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu: ước mơ nghề nghiệp của em, điều em nỗ lực mỗi ngày và một lời chúc cho bạn.", "Write 3 to 4 sentences: your dream job, what you work on each day and a wish for a friend."),
      model: { t: "저는 디자이너가 됐으면 좋겠어요. 그래서 매일 그림을 그리고 노력해요. 지은 씨도 작가의 꿈을 이루었으면 좋겠어요.", vi: "Mình mong trở thành nhà thiết kế. Vì thế mình vẽ mỗi ngày và nỗ lực. Mình cũng mong Ji-eun đạt được ước mơ làm nhà văn." },
      rubric: R(["Nói được ước mơ và nỗ lực", "Describes a dream and effort"], ["Dùng ~았/었으면 좋겠어요 đúng", "Uses ~았/었으면 좋겠어요 correctly"]),
    },
  },
  test: [
    mc(["\"진로\" nghĩa là gì?", "What does 진로 mean?"], ["Hướng đi nghề nghiệp", "Ước mơ", "Việc nhà"], 0),
    mc(["\"우주비행사\" nghĩa là gì?", "What does 우주비행사 mean?"], ["Phi hành gia", "Cảnh sát", "Y tá"], 0),
    mc(["\"노력해요\" nghĩa là gì?", "What does 노력해요 mean?"], ["Nỗ lực", "Từ bỏ", "Nghỉ ngơi"], 0),
    mc(["\"도전해요\" nghĩa là gì?", "What does 도전해요 mean?"], ["Thử thách bản thân", "Đạt được", "Chúc mừng"], 0),
    fill("저는 시험에 합격했___ 좋겠어요.", "으면", ["으면", "는데", "려고"]),
    fill("날씨가 따뜻했___ 좋겠어요.", "으면", ["으면", "는데", "려고"]),
    fill("우리 가족이 건강했으면 좋___요.", "겠어", ["겠어", "아", "은"]),
    fill("방이 더 넓___ 좋겠어요.", "었으면", ["었으면", "았으면", "으면서"], ["넓다 có ㅓ nên dùng 었으면.", "넓다 takes 었으면."]),
    order(["가수가", "됐으면", "좋겠어요."]),
    order(["저는", "경찰관이", "됐으면", "좋겠어요."]),
    listen("내일은 비가 안 왔으면 좋겠어요.", ["내일은 비가 안 왔으면 좋겠어요.", "내일은 비가 안 와요.", "오늘은 비가 안 왔으면 좋겠어요."], 0),
    listen("저는 작가가 됐으면 좋겠어요.", ["저는 작가가 됐으면 좋겠어요.", "저는 작가가 되고 싶어요.", "저는 가수가 됐으면 좋겠어요."], 0),
  ],
});
