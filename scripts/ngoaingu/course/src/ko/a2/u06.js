/* Chương 6: Quà tặng và ngày lễ (설날, 추석; định ngữ của động từ: -(으)ㄴ, -는, -(으)ㄹ) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(6, {
  title: L("Quà tặng và ngày lễ", "Gifts and holidays"),
  cando: {
    vi: ["Nói về Tết Seollal và Chuseok", "Bổ nghĩa cho danh từ bằng động từ (받은 선물, 먹는 음식)", "Nói về món quà mình nhận hoặc sẽ tặng"],
    en: ["I can talk about Seollal and Chuseok", "I can describe a noun with a verb (받은 선물, 먹는 음식)", "I can talk about gifts I received or will give"],
  },
  vocab: {
    title: L("Từ vựng: ngày lễ và quà", "Vocabulary: holidays and gifts"),
    words: [
      { t: "설날", vi: "Tết Seollal (Tết âm lịch)", ipa: "seollal", ex: "설날에 떡국을 먹어요.", exVi: "Ngày Tết mình ăn canh bánh gạo." },
      { t: "추석", vi: "Tết Trung thu Chuseok", ipa: "chuseok", ex: "추석에는 가족이 모여요.", exVi: "Dịp Chuseok cả gia đình quây quần." },
      { t: "선물", vi: "quà tặng", ipa: "seonmul", ex: "친구에게 선물을 줘요.", exVi: "Mình tặng bạn một món quà." },
      { t: "세뱃돈", vi: "tiền lì xì ngày Tết", ipa: "sebaetdon", ex: "할아버지가 세뱃돈을 주세요.", exVi: "Ông cho mình tiền lì xì." },
      { t: "떡국", vi: "canh bánh gạo", ipa: "tteokguk", ex: "엄마가 떡국을 만들어요.", exVi: "Mẹ nấu canh bánh gạo." },
      { t: "송편", vi: "bánh songpyeon", ipa: "songpyeon", ex: "추석에 송편을 먹어요.", exVi: "Dịp Chuseok mình ăn bánh songpyeon." },
      { t: "보름달", vi: "trăng tròn", ipa: "boreumdal", ex: "추석에는 보름달이 떠요.", exVi: "Dịp Chuseok trăng tròn lên cao." },
      { t: "카드", vi: "thiệp", ipa: "kadeu", ex: "생일 카드를 써요.", exVi: "Mình viết thiệp sinh nhật." },
      { t: "세배", vi: "lạy chúc Tết", ipa: "sebae", ex: "할머니께 세배를 해요.", exVi: "Mình lạy chúc Tết bà." },
      { t: "받아요", vi: "nhận", ipa: "badayo", ex: "세뱃돈을 받아요.", exVi: "Mình nhận tiền lì xì." },
      { t: "드려요", vi: "biếu, tặng (người lớn)", ipa: "deuryeoyo", ex: "할머니께 선물을 드려요.", exVi: "Mình biếu bà một món quà." },
      { t: "포장해요", vi: "gói (quà)", ipa: "pojanghaeyo", ex: "선물을 예쁘게 포장해요.", exVi: "Mình gói quà thật đẹp." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: động từ bổ nghĩa cho danh từ (-(으)ㄴ, -는, -(으)ㄹ)", "Grammar: verbs describing nouns (-(eu)n, -neun, -(eu)l)"),
    body: {
      point: L("Dùng động từ đứng trước danh từ để nói rõ đó là cái gì", "Putting a verb before a noun to say which one it is"),
      rule: L(
        "Động từ + danh từ: quá khứ -(으)ㄴ (không có phụ âm cuối: 본 영화; có: 받은 선물), hiện tại -는 (먹는 음식, 읽는 책), tương lai hoặc dự định -(으)ㄹ (không có: 갈 곳; có: 먹을 음식). " +
        "Gốc có ㄹ thì bỏ ㄹ trước ㄴ và 는 (만들다 → 만든, 만드는) nhưng giữ ở -(으)ㄹ (만들 음식). 드리다 → 드릴 선물 (món quà sẽ biếu).",
        "Verb + noun: past -(으)ㄴ (no final consonant: 본 영화; final consonant: 받은 선물), present -는 (먹는 음식, 읽는 책), future or plan -(으)ㄹ (no final consonant: 갈 곳; final consonant: 먹을 음식). " +
        "A stem ending in ㄹ drops it before ㄴ and 는 (만들다 → 만든, 만드는) but keeps it in -(으)ㄹ (만들 음식). 드리다 → 드릴 선물 (a gift I will give)."
      ),
      examples: [
        { t: "제가 받은 선물이에요.", vi: "Đây là món quà mình đã nhận." },
        { t: "설날에 먹는 음식은 떡국이에요.", vi: "Món ăn ngày Tết là canh bánh gạo." },
        { t: "지금 읽는 책이 재미있어요.", vi: "Quyển sách mình đang đọc rất hay." },
        { t: "어제 본 영화가 좋았어요.", vi: "Bộ phim mình xem hôm qua rất hay." },
        { t: "내일 먹을 음식을 사요.", vi: "Mình mua món sẽ ăn ngày mai." },
        { t: "할머니께 드릴 선물이에요.", vi: "Đây là món quà mình sẽ biếu bà." },
      ],
      quiz: [
        fill("어제 받___ 선물이에요.", "은", ["은", "는", "을"], ["Quá khứ + phụ âm cuối (받): 은.", "Past + final consonant (받): 은."]),
        fill("지금 먹___ 음식이 맛있어요.", "는", ["은", "는", "을"], ["Đang xảy ra: 는.", "Happening now: 는."]),
        mc(["\"먹을 음식\" nghĩa là gì?", "What does 먹을 음식 mean?"], ["Món sẽ ăn", "Món đã ăn", "Món đang ăn"], 0),
        order(["설날에", "먹는", "음식은", "떡국이에요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuẩn bị đón Tết", "Listening: getting ready for the new year"),
    body: {
      dialog: [
        { who: "A", t: "지우 씨, 곧 설날이에요.", vi: "Ji-u, sắp đến Tết rồi." },
        { who: "B", t: "네! 설날에는 한복을 입고 세배를 해요.", vi: "Ừ! Ngày Tết mình mặc hanbok và lạy chúc Tết." },
        { who: "A", t: "세배를 하면 세뱃돈을 받아요?", vi: "Lạy chúc Tết thì được nhận tiền lì xì à?" },
        { who: "B", t: "네, 받아요. 그리고 떡국을 먹어요.", vi: "Ừ, được nhận. Rồi ăn canh bánh gạo nữa." },
        { who: "A", t: "떡국은 설날에 먹는 음식이에요?", vi: "Canh bánh gạo là món ăn ngày Tết à?" },
        { who: "B", t: "네, 맞아요. 추석에는 송편을 먹어요.", vi: "Đúng vậy. Dịp Chuseok thì ăn bánh songpyeon." },
        { who: "A", t: "저도 송편을 먹고 싶어요.", vi: "Mình cũng muốn ăn bánh songpyeon." },
        { who: "B", t: "추석에는 보름달도 볼 수 있어요.", vi: "Dịp Chuseok còn ngắm được trăng tròn nữa." },
      ],
      quiz: [
        mc(["Ngày Tết người ta ăn món gì?", "What do people eat at Seollal?"], ["Canh bánh gạo", "Bánh songpyeon", "Kimbap"], 0),
        mc(["Dịp Chuseok ăn món gì?", "What do people eat at Chuseok?"], ["Bánh songpyeon", "Canh bánh gạo", "Mì"], 0),
        mc(["Lạy chúc Tết xong nhận gì?", "What do you get after the new-year bow?"], ["Tiền lì xì", "Thiệp", "Hanbok"], 0),
        listen("추석에는 보름달도 볼 수 있어요.", ["추석에는 보름달도 볼 수 있어요.", "설날에는 보름달도 볼 수 있어요.", "추석에는 송편도 먹을 수 있어요."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: ngày lễ và quà", "Talk to the AI teacher: holidays and gifts"),
    body: {
      goal: L("Kể về một ngày lễ của em, món ăn ngày đó và món quà em đã nhận hoặc sẽ tặng.", "Tell about a holiday, its food and a gift you received or will give."),
      mustUse: ["설날", "선물", "받은", "먹는"],
      opener: { t: "안녕하세요! 설날에 뭐 해요? 선물도 받아요?", vi: "Xin chào! Ngày Tết bạn làm gì? Bạn có nhận quà không?" },
      persona: "new-friend",
      sit: "gift",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng định ngữ -(으)ㄴ/-는/-(으)ㄹ đúng", "Uses -(으)ㄴ/-는/-(으)ㄹ before nouns correctly"]),
    },
  },
  task: {
    title: L("Bài tập: một ngày lễ của em", "Task: a holiday of yours"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: ngày lễ em thích, món ăn ngày đó và món quà em đã nhận hoặc sẽ tặng.", "Say 3 to 4 sentences: a holiday you like, its food and a gift you received or will give."),
      model: { t: "저는 설날을 좋아해요. 설날에 먹는 음식은 떡국이에요. 할머니한테 받은 선물이 있어요. 내일 드릴 카드도 써요.", vi: "Mình thích Tết. Món ăn ngày Tết là canh bánh gạo. Mình có món quà nhận từ bà. Mình cũng viết thiệp để mai biếu bà." },
      rubric: R(["Nói được ngày lễ, món ăn và quà", "Says a holiday, its food and a gift"], ["Dùng -(으)ㄴ/-는/-(으)ㄹ trước danh từ đúng", "Uses -(으)ㄴ/-는/-(으)ㄹ before nouns correctly"]),
    },
  },
  test: [
    mc(["\"설날\" nghĩa là gì?", "What does 설날 mean?"], ["Tết Seollal", "Sinh nhật", "Giáng sinh"], 0),
    mc(["\"세뱃돈\" nghĩa là gì?", "What does 세뱃돈 mean?"], ["Tiền lì xì", "Tiền tiêu vặt", "Tiền học"], 0),
    mc(["\"보름달\" nghĩa là gì?", "What does 보름달 mean?"], ["Trăng tròn", "Mặt trời", "Ngôi sao"], 0),
    mc(["\"포장해요\" nghĩa là gì?", "What does 포장해요 mean?"], ["Gói (quà)", "Nhận", "Biếu"], 0),
    fill("친구한테 받___ 선물이에요.", "은", ["은", "는", "을"]),
    fill("지금 읽___ 책이 재미있어요.", "는", ["는", "은", "을"]),
    fill("내일 먹___ 음식을 사요.", "을", ["을", "는", "은"], ["Việc sắp làm + phụ âm cuối: 을.", "A future act + final consonant: 을."]),
    fill("할머니께 선물을 ___.", "드려요", ["드려요", "받아요", "찍어요"]),
    order(["추석에", "송편을", "먹어요."]),
    order(["제가", "받은", "선물이에요."]),
    listen("설날에 먹는 음식은 떡국이에요.", ["설날에 먹는 음식은 떡국이에요.", "추석에 먹는 음식은 송편이에요.", "설날에 먹을 음식은 떡국이에요."], 0),
    listen("할머니께 세배를 해요.", ["할머니께 세배를 해요.", "할머니께 선물을 드려요.", "할머니께 세뱃돈을 받아요."], 0),
  ],
});
