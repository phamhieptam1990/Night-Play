/* Chương 5: Thói quen lành mạnh ((으)려고 하다: định làm; 기로 하다: quyết định làm) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(5, {
  title: L("Thói quen lành mạnh", "Healthy habits"),
  cando: {
    vi: ["Nói mình định làm gì bằng ~(으)려고 해요", "Nói mình đã quyết định làm gì bằng ~기로 했어요", "Nói về ăn uống, vận động và giảm căng thẳng"],
    en: ["I can say what I intend to do with ~(으)려고 해요", "I can say what I have decided with ~기로 했어요", "I can talk about eating, exercise and relieving stress"],
  },
  vocab: {
    title: L("Từ vựng: sức khoẻ và thói quen", "Vocabulary: health and habits"),
    words: [
      { t: "건강", vi: "sức khoẻ", ipa: "geongang", ex: "건강이 제일 중요해요.", exVi: "Sức khoẻ là quan trọng nhất." },
      { t: "습관", vi: "thói quen", ipa: "seupgwan", ex: "좋은 습관을 만들어요.", exVi: "Mình tạo thói quen tốt." },
      { t: "운동해요", vi: "tập thể dục", ipa: "undonghaeyo", ex: "매일 아침 운동해요.", exVi: "Mỗi sáng mình tập thể dục." },
      { t: "스트레칭", vi: "giãn cơ", ipa: "seuteureching", ex: "자기 전에 스트레칭을 해요.", exVi: "Trước khi ngủ mình giãn cơ." },
      { t: "줄넘기", vi: "nhảy dây", ipa: "julleomgi", ex: "운동장에서 줄넘기를 해요.", exVi: "Mình nhảy dây ở sân vận động." },
      { t: "채소", vi: "rau", ipa: "chaeso", ex: "채소를 많이 먹어야 해요.", exVi: "Cần ăn nhiều rau." },
      { t: "과일", vi: "trái cây", ipa: "gwail", ex: "후식으로 과일을 먹어요.", exVi: "Tráng miệng mình ăn trái cây." },
      { t: "비타민", vi: "vitamin", ipa: "bitamin", ex: "귤에는 비타민이 많아요.", exVi: "Trong quýt có nhiều vitamin." },
      { t: "간식", vi: "đồ ăn vặt", ipa: "gansik", ex: "간식을 너무 많이 먹지 마세요.", exVi: "Đừng ăn vặt quá nhiều." },
      { t: "계단", vi: "cầu thang", ipa: "gyedan", ex: "엘리베이터 대신 계단으로 가요.", exVi: "Thay vì thang máy, mình đi cầu thang bộ." },
      { t: "스트레스", vi: "căng thẳng", ipa: "seuteureseu", ex: "시험 때문에 스트레스를 받아요.", exVi: "Vì kỳ thi mà mình bị căng thẳng." },
      { t: "규칙적으로", vi: "đều đặn, có quy củ", ipa: "gyuchikjeogeuro", ex: "규칙적으로 자고 일어나요.", exVi: "Mình ngủ và dậy đều đặn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)려고 하다, ~기로 하다", "Grammar: ~(eu)ryeogo hada, ~giro hada"),
    body: {
      point: L("Nói điều định làm bằng ~(으)려고 하다 và điều đã quyết bằng ~기로 하다", "Intending with ~(으)려고 하다 and deciding with ~기로 하다"),
      rule: L(
        "~(으)려고 하다 = định làm: gốc động từ không có phụ âm cuối hoặc kết thúc ㄹ thì 려고 (운동하려고 해요), có phụ âm cuối thì 으려고 (먹으려고 해요). Quá khứ ~려고 했어요 = đã định (nhưng có thể chưa làm được). " +
        "~기로 하다 = quyết định, hẹn, hứa làm: gắn thẳng vào gốc động từ, không đổi theo phụ âm: 줄이기로 했어요. Thường dùng quá khứ ~기로 했어요 khi đã quyết (cùng ai đó) rồi.",
        "~(으)려고 하다 = intend to: stems with no final consonant or ending in ㄹ take 려고 (운동하려고 해요), stems with a final consonant take 으려고 (먹으려고 해요). Past ~려고 했어요 = had intended (maybe didn't). " +
        "~기로 하다 = decide/promise to do: attaches straight to the stem, no change: 줄이기로 했어요. Usually past ~기로 했어요 once decided (often with someone)."
      ),
      examples: [
        { t: "저는 내일부터 줄넘기를 하려고 해요.", vi: "Từ ngày mai mình định nhảy dây." },
        { t: "채소를 많이 먹으려고 해요.", vi: "Mình định ăn nhiều rau." },
        { t: "일찍 자려고 했는데 못 잤어요.", vi: "Mình đã định ngủ sớm nhưng không ngủ được." },
        { t: "친구하고 매일 운동하기로 했어요.", vi: "Mình đã hẹn với bạn tập thể dục mỗi ngày." },
        { t: "간식을 줄이기로 했어요.", vi: "Mình đã quyết định giảm đồ ăn vặt." },
      ],
      quiz: [
        fill("저는 채소를 먹___ 해요.", "으려고", ["으려고", "려고", "기로"], ["먹다 có phụ âm cuối: 먹으려고 해요.", "먹다 has a final consonant: 먹으려고 해요."]),
        mc(["Câu nào nghĩa là \"đã quyết định tập thể dục mỗi ngày\"?", "Which means \"decided to exercise every day\"?"], ["매일 운동하기로 했어요.", "매일 운동하려고 했어요.", "매일 운동하고 있어요."], 0),
        fill("친구하고 같이 걷___ 했어요. (đã hẹn)", "기로", ["기로", "려고", "는데"]),
        order(["내일부터", "일찍", "자려고", "해요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kế hoạch giữ gìn sức khoẻ", "Listening: a healthy plan"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 요즘 스트레스를 많이 받아요.", vi: "Lan ơi, dạo này mình bị căng thẳng nhiều." },
        { who: "B", t: "그래요? 저도 그래서 운동을 시작하려고 해요.", vi: "Vậy à? Mình cũng vì thế mà định bắt đầu tập thể dục." },
        { who: "A", t: "어떤 운동이에요?", vi: "Tập môn gì vậy?" },
        { who: "B", t: "아침마다 줄넘기를 하기로 했어요. 지은 씨하고 같이요.", vi: "Mình đã hẹn mỗi sáng nhảy dây, cùng với Ji-eun." },
        { who: "A", t: "좋네요. 저도 같이 하고 싶어요.", vi: "Hay quá. Mình cũng muốn tập cùng." },
        { who: "B", t: "그럼 내일 아침 일곱 시에 학교 운동장에서 만나요.", vi: "Vậy sáng mai bảy giờ gặp ở sân vận động trường nhé." },
        { who: "A", t: "저는 간식도 줄이려고 해요. 채소를 먹으려고요.", vi: "Mình cũng định bớt ăn vặt, ăn rau nhiều hơn." },
        { who: "B", t: "와, 건강한 습관이에요!", vi: "Chà, thói quen lành mạnh đó!" },
      ],
      quiz: [
        mc(["Vì sao Min-su muốn tập thể dục?", "Why does Min-su want to exercise?"], ["Vì bị căng thẳng", "Vì bị đau", "Vì thi xong"], 0),
        mc(["Họ sẽ tập môn gì mỗi sáng?", "What will they do every morning?"], ["Nhảy dây", "Bơi", "Chạy bộ"], 0),
        listen("아침마다 줄넘기를 하기로 했어요.", ["아침마다 줄넘기를 하기로 했어요.", "아침마다 줄넘기를 하려고 했어요.", "저녁마다 수영을 하기로 했어요."], 0),
        mc(["Họ gặp nhau ở đâu?", "Where will they meet?"], ["Sân vận động trường", "Công viên", "Thư viện"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch lành mạnh", "Talk to the AI teacher: a healthy plan"),
    body: {
      goal: L("Nói em định thay đổi thói quen nào và đã quyết định làm gì bằng ~(으)려고 해요 và ~기로 했어요.", "Say which habit you plan to change and what you decided, using ~(으)려고 해요 and ~기로 했어요."),
      mustUse: ["려고", "기로", "운동", "습관"],
      opener: { t: "안녕하세요! 건강을 위해서 어떤 습관을 바꾸려고 해요?", vi: "Xin chào! Để khoẻ mạnh, bạn định thay đổi thói quen nào?" },
      persona: "school-lunch",
      sit: "doctor",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)려고 하다, ~기로 하다 đúng", "Uses ~(으)려고 하다 and ~기로 하다 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kế hoạch sống khoẻ của em", "Task: your healthy-living plan"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em định thay đổi thói quen nào và em đã quyết định làm gì cùng bạn.", "Say 3 to 4 sentences: which habit you intend to change and what you decided to do with a friend."),
      model: { t: "저는 간식을 줄이려고 해요. 채소와 과일을 많이 먹으려고 해요. 그리고 지은 씨하고 매일 아침 줄넘기를 하기로 했어요.", vi: "Mình định giảm đồ ăn vặt. Mình định ăn nhiều rau và trái cây. Và mình đã hẹn với Ji-eun mỗi sáng nhảy dây." },
      rubric: R(["Nói được thói quen và kế hoạch", "Says the habit and the plan"], ["Dùng ~(으)려고 하다, ~기로 하다 đúng", "Uses ~(으)려고 하다 and ~기로 하다 correctly"]),
    },
  },
  test: [
    mc(["\"습관\" nghĩa là gì?", "What does 습관 mean?"], ["Thói quen", "Sức khoẻ", "Căng thẳng"], 0),
    mc(["\"계단\" nghĩa là gì?", "What does 계단 mean?"], ["Cầu thang", "Sân vận động", "Thang máy"], 0),
    mc(["\"간식\" nghĩa là gì?", "What does 간식 mean?"], ["Đồ ăn vặt", "Bữa tối", "Trái cây"], 0),
    mc(["\"규칙적으로\" nghĩa là gì?", "What does 규칙적으로 mean?"], ["Đều đặn", "Thỉnh thoảng", "Một mình"], 0),
    fill("저는 내일부터 운동하___ 해요.", "려고", ["려고", "으려고", "기로"]),
    fill("저는 밥을 많이 먹___ 해요.", "으려고", ["으려고", "려고", "기로"]),
    fill("우리는 매일 걷___ 했어요. (đã hẹn nhau)", "기로", ["기로", "려고", "는데"]),
    fill("일찍 자___ 했는데 숙제가 많았어요.", "려고", ["려고", "기로", "으려고"]),
    order(["채소를", "많이", "먹으려고", "해요."]),
    order(["친구하고", "운동하기로", "했어요."]),
    listen("내일부터 줄넘기를 하려고 해요.", ["내일부터 줄넘기를 하려고 해요.", "내일부터 줄넘기를 하기로 했어요.", "어제부터 줄넘기를 했어요."], 0),
    listen("간식을 줄이기로 했어요.", ["간식을 줄이기로 했어요.", "간식을 많이 먹으려고 해요.", "채소를 줄이기로 했어요."], 0),
  ],
});
