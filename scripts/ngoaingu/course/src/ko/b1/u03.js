/* Chương 3: Môi trường (는 것: danh từ hoá động từ; 잖아요: nhắc điều ai cũng biết) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(3, {
  title: L("Môi trường", "The environment"),
  cando: {
    vi: ["Biến một việc thành chủ đề câu bằng ~는 것", "Nhắc điều ai cũng biết bằng ~잖아요", "Nói về rác thải, tái chế và bảo vệ Trái Đất"],
    en: ["I can turn an action into a topic with ~는 것", "I can remind someone of something obvious with ~잖아요", "I can talk about waste, recycling and protecting the Earth"],
  },
  vocab: {
    title: L("Từ vựng: môi trường", "Vocabulary: the environment"),
    words: [
      { t: "환경", vi: "môi trường", ipa: "hwangyeong", ex: "우리는 환경을 지켜야 해요.", exVi: "Chúng ta phải bảo vệ môi trường." },
      { t: "지구", vi: "Trái Đất", ipa: "jigu", ex: "지구는 우리 집이에요.", exVi: "Trái Đất là ngôi nhà của chúng ta." },
      { t: "재활용", vi: "tái chế", ipa: "jaehwayong", ex: "종이는 재활용을 해요.", exVi: "Giấy thì mình đem tái chế." },
      { t: "일회용품", vi: "đồ dùng một lần", ipa: "ilhoeyongpum", ex: "일회용품을 쓰지 마세요.", exVi: "Đừng dùng đồ dùng một lần." },
      { t: "플라스틱", vi: "nhựa", ipa: "peullaseutik", ex: "플라스틱 병을 모아요.", exVi: "Mình gom các chai nhựa." },
      { t: "분리수거", vi: "phân loại rác", ipa: "bullisugeo", ex: "분리수거를 열심히 해요.", exVi: "Mình phân loại rác rất chăm chỉ." },
      { t: "절약해요", vi: "tiết kiệm", ipa: "jeoryakhaeyo", ex: "전기를 절약해요.", exVi: "Mình tiết kiệm điện." },
      { t: "줄여요", vi: "giảm bớt", ipa: "juryeoyo", ex: "쓰레기를 줄여요.", exVi: "Mình giảm bớt rác thải." },
      { t: "오염", vi: "ô nhiễm", ipa: "oyeom", ex: "바다 오염이 심해요.", exVi: "Biển bị ô nhiễm nặng." },
      { t: "공기", vi: "không khí", ipa: "gonggi", ex: "숲에는 공기가 맑아요.", exVi: "Trong rừng không khí trong lành." },
      { t: "나무", vi: "cây, gỗ", ipa: "namu", ex: "나무가 공기를 깨끗하게 해요.", exVi: "Cây làm sạch không khí." },
      { t: "심어요", vi: "trồng (cây)", ipa: "simeoyo", ex: "학교 앞에 꽃을 심어요.", exVi: "Mình trồng hoa trước cổng trường." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~는 것, ~잖아요", "Grammar: ~neun geot, ~janhayo"),
    body: {
      point: L("Biến việc thành danh từ bằng ~는 것 và nhắc bằng ~잖아요", "Making a verb a noun with ~는 것 and reminding with ~잖아요"),
      rule: L(
        "Động từ + 는 것 = việc làm gì: 줄이는 것, 심는 것. Tính từ + (으)ㄴ 것: 좋은 것. Quá khứ: (으)ㄴ 것, tương lai: (으)ㄹ 것. Dùng làm chủ ngữ hay tân ngữ: 줄이는 것이 중요해요, 심는 것을 좋아해요. " +
        "~잖아요 (rút từ ~지 않아요) = \"bạn biết mà\", dùng nhắc điều người nghe đã biết hoặc nên biết: 지구는 하나뿐이잖아요. Quá khứ: 았/었잖아요. Không dùng với người lớn tuổi khi cần lịch sự cao.",
        "Verb + 는 것 = the act of doing: 줄이는 것, 심는 것. Adjective + (으)ㄴ 것: 좋은 것. Past: (으)ㄴ 것, future: (으)ㄹ 것. Works as subject or object: 줄이는 것이 중요해요, 심는 것을 좋아해요. " +
        "~잖아요 (from ~지 않아요) = \"you know\": reminds the listener of something already known. Past: 았/었잖아요. Avoid it with elders when you need high politeness."
      ),
      examples: [
        { t: "쓰레기를 줄이는 것이 중요해요.", vi: "Giảm rác thải là việc quan trọng." },
        { t: "저는 나무를 심는 것을 좋아해요.", vi: "Mình thích trồng cây." },
        { t: "분리수거를 하는 것은 어렵지 않아요.", vi: "Phân loại rác không khó." },
        { t: "지구는 하나뿐이잖아요.", vi: "Trái Đất chỉ có một mà." },
        { t: "플라스틱 때문에 바다가 오염되잖아요.", vi: "Vì nhựa mà biển bị ô nhiễm còn gì." },
      ],
      quiz: [
        fill("쓰레기를 줄이___ 것이 중요해요.", "는", ["는", "은", "을"]),
        mc(["~는 것 gắn sau loại từ nào để tạo danh từ?", "What does ~는 것 attach to?"], ["Động từ", "Danh từ", "Số từ"], 0),
        fill("지구는 하나뿐이___. 아껴야 해요.", "잖아요", ["잖아요", "거든요", "대요"], ["Nhắc điều ai cũng biết: ~잖아요.", "Reminding of something known: ~잖아요."]),
        order(["재활용을", "하는", "것이", "중요해요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: câu lạc bộ môi trường", "Listening: the green club"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 오늘 환경 동아리 모임에 가요?", vi: "Ji-eun ơi, hôm nay bạn đi buổi họp câu lạc bộ môi trường chứ?" },
        { who: "B", t: "네, 가요. 오늘은 분리수거를 하는 날이잖아요.", vi: "Có chứ. Hôm nay là ngày phân loại rác còn gì." },
        { who: "A", t: "맞아요. 저는 플라스틱 병을 모으는 것이 재미있어요.", vi: "Đúng rồi. Mình thấy gom chai nhựa vui lắm." },
        { who: "B", t: "저는 일회용품을 줄이는 것이 더 중요하다고 생각해요.", vi: "Mình nghĩ giảm đồ dùng một lần còn quan trọng hơn." },
        { who: "A", t: "그래서 저는 텀블러를 가지고 다녀요.", vi: "Vì thế mình mang theo bình giữ nhiệt." },
        { who: "B", t: "좋아요. 다음 주에는 나무도 심어요.", vi: "Hay đấy. Tuần sau mình còn trồng cây nữa." },
        { who: "A", t: "와, 기대돼요! 지구를 위해서 열심히 해요.", vi: "Chà, mong quá! Mình cố gắng vì Trái Đất nhé." },
        { who: "B", t: "그래요. 같이 해요!", vi: "Ừ. Cùng làm nhé!" },
      ],
      quiz: [
        mc(["Hôm nay là ngày gì?", "What day is it today?"], ["Ngày phân loại rác", "Ngày trồng cây", "Ngày thi"], 0),
        mc(["Ji-eun cho rằng việc gì quan trọng hơn?", "What does Ji-eun think is more important?"], ["Giảm đồ dùng một lần", "Gom chai nhựa", "Trồng hoa"], 0),
        listen("저는 나무를 심는 것을 좋아해요.", ["저는 나무를 심는 것을 좋아해요.", "저는 나무를 보는 것을 싫어해요.", "저는 꽃을 심는 것을 좋아해요."], 0),
        mc(["Tuần sau họ sẽ làm gì?", "What will they do next week?"], ["Trồng cây", "Đi biển", "Làm bài kiểm tra"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bảo vệ môi trường", "Talk to the AI teacher: protecting the environment"),
    body: {
      goal: L("Nói ý kiến về việc bảo vệ môi trường bằng ~는 것 và nhắc người nghe bằng ~잖아요.", "Give your opinion on protecting the environment with ~는 것 and ~잖아요."),
      mustUse: ["는 것", "잖아요", "환경", "재활용"],
      opener: { t: "안녕하세요! 환경을 지키려면 어떤 것이 가장 중요하다고 생각해요?", vi: "Xin chào! Để bảo vệ môi trường, bạn nghĩ điều gì quan trọng nhất?" },
      persona: "buddy",
      sit: "studygroup",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~는 것, ~잖아요 đúng", "Uses ~는 것 and ~잖아요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: lời kêu gọi bảo vệ môi trường", "Task: a call to protect the environment"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu: em nghĩ việc gì quan trọng nhất để bảo vệ môi trường và vì sao.", "Write 3 to 4 sentences: what you think matters most for the environment and why."),
      model: { t: "저는 일회용품을 줄이는 것이 가장 중요하다고 생각해요. 플라스틱은 바다를 오염시키잖아요. 우리가 재활용을 하는 것도 필요해요.", vi: "Mình nghĩ giảm đồ dùng một lần là quan trọng nhất. Nhựa làm ô nhiễm biển còn gì. Việc tái chế của chúng ta cũng cần thiết." },
      rubric: R(["Nói được ý kiến và lý do", "States an opinion and a reason"], ["Dùng ~는 것, ~잖아요 đúng", "Uses ~는 것 and ~잖아요 correctly"]),
    },
  },
  test: [
    mc(["\"재활용\" nghĩa là gì?", "What does 재활용 mean?"], ["Tái chế", "Ô nhiễm", "Tiết kiệm"], 0),
    mc(["\"일회용품\" nghĩa là gì?", "What does 일회용품 mean?"], ["Đồ dùng một lần", "Cây cối", "Không khí"], 0),
    mc(["\"줄여요\" nghĩa là gì?", "What does 줄여요 mean?"], ["Giảm bớt", "Trồng", "Tăng thêm"], 0),
    mc(["\"오염\" nghĩa là gì?", "What does 오염 mean?"], ["Ô nhiễm", "Môi trường", "Trái Đất"], 0),
    fill("나무를 심___ 것은 즐거워요.", "는", ["는", "은", "을"]),
    fill("물을 아끼___ 것이 중요해요.", "는", ["는", "은", "을"]),
    fill("오늘은 분리수거 날이___. 잊지 마세요.", "잖아요", ["잖아요", "거든요", "대요"]),
    fill("어제 말했___. 시험이 오늘이라고요.", "잖아요", ["잖아요", "거든요", "대요"]),
    order(["플라스틱을", "줄이는", "것이", "좋아요."]),
    order(["지구는", "하나뿐이잖아요."]),
    listen("나무를 심는 것이 좋아요.", ["나무를 심는 것이 좋아요.", "나무를 보는 것이 좋아요.", "나무를 심는 것이 어려워요."], 0),
    listen("바다가 오염되잖아요.", ["바다가 오염되잖아요.", "바다가 깨끗하잖아요.", "하늘이 오염되잖아요."], 0),
  ],
});
