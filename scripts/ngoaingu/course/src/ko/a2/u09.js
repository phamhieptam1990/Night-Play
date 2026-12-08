/* Chương 9: Tả người (보다 더: hơn, 제일: nhất, tính từ bổ nghĩa danh từ -(으)ㄴ) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(9, {
  title: L("Tả người", "Describing people"),
  cando: {
    vi: ["Tả ngoại hình và tính cách một người", "So sánh hơn bằng ~보다 더 và nhất bằng 제일", "Dùng tính từ bổ nghĩa cho danh từ (키가 큰 사람)"],
    en: ["I can describe someone's looks and personality", "I can compare with ~보다 더 and say \"the most\" with 제일", "I can use an adjective before a noun (키가 큰 사람)"],
  },
  vocab: {
    title: L("Từ vựng: ngoại hình và tính cách", "Vocabulary: looks and personality"),
    words: [
      { t: "키", vi: "chiều cao", ipa: "ki", ex: "민수 씨는 키가 커요.", exVi: "Min-su cao." },
      { t: "머리카락", vi: "tóc", ipa: "meorikarak", ex: "제 머리카락은 짧아요.", exVi: "Tóc của mình ngắn." },
      { t: "얼굴", vi: "khuôn mặt", ipa: "eolgul", ex: "지은 씨는 얼굴이 작아요.", exVi: "Ji-eun có khuôn mặt nhỏ." },
      { t: "안경", vi: "kính (đeo mắt)", ipa: "angyeong", ex: "아빠는 안경을 써요.", exVi: "Bố mình đeo kính." },
      { t: "커요", vi: "to, lớn, cao", ipa: "keoyo", ex: "형은 키가 커요.", exVi: "Anh trai mình cao." },
      { t: "작아요", vi: "nhỏ, bé, thấp", ipa: "jagayo", ex: "동생은 키가 작아요.", exVi: "Em mình thấp." },
      { t: "길어요", vi: "dài", ipa: "gireoyo", ex: "언니는 머리가 길어요.", exVi: "Chị gái mình tóc dài." },
      { t: "짧아요", vi: "ngắn", ipa: "jjalbayo", ex: "제 머리는 짧아요.", exVi: "Tóc mình ngắn." },
      { t: "예뻐요", vi: "xinh, đẹp", ipa: "yeppeoyo", ex: "지은 씨는 정말 예뻐요.", exVi: "Ji-eun thật là xinh." },
      { t: "멋있어요", vi: "phong độ, bảnh bao", ipa: "meosisseoyo", ex: "민수 씨는 멋있어요.", exVi: "Min-su rất phong độ." },
      { t: "친절해요", vi: "tốt bụng, thân thiện", ipa: "chinjeolhaeyo", ex: "선생님은 친절해요.", exVi: "Cô giáo rất thân thiện." },
      { t: "착해요", vi: "hiền, tốt tính", ipa: "chakhaeyo", ex: "지우는 착해요.", exVi: "Ji-u hiền lắm." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~보다 더, 제일, tính từ + -(으)ㄴ", "Grammar: ~boda deo, jeil, adjective + -(eu)n"),
    body: {
      point: L("So sánh hơn, nói \"nhất\" và tả người bằng tính từ", "Comparing, saying \"the most\" and describing a person with adjectives"),
      rule: L(
        "A은/는 B보다 더 + tính từ = A ... hơn B (저보다 키가 더 커요). 제일 + tính từ = nhất (우리 반에서 지우가 제일 착해요); 에서 chỉ phạm vi so sánh. " +
        "Tính từ đứng trước danh từ: bỏ 다, thêm ㄴ nếu không có phụ âm cuối (큰, 예쁜, 친절한 = 친절하다), thêm 은 nếu có (작은, 짧은); ㄹ rơi trước ㄴ (길다 → 긴).",
        "A은/는 B보다 더 + adjective = A is more ... than B (저보다 키가 더 커요). 제일 + adjective = the most (우리 반에서 지우가 제일 착해요); 에서 marks the group compared. " +
        "An adjective before a noun: drop 다, add ㄴ after a vowel (큰, 예쁜, 친절한 from 친절하다), 은 after a final consonant (작은, 짧은); ㄹ drops before ㄴ (길다 → 긴)."
      ),
      examples: [
        { t: "민수 씨는 저보다 키가 더 커요.", vi: "Min-su cao hơn mình." },
        { t: "지은 씨는 란 씨보다 머리가 더 길어요.", vi: "Ji-eun tóc dài hơn Lan." },
        { t: "우리 반에서 지우가 제일 착해요.", vi: "Trong lớp mình, Ji-u hiền nhất." },
        { t: "키가 큰 사람이 민수 씨예요.", vi: "Người cao là Min-su." },
        { t: "머리가 짧은 사람이 저예요.", vi: "Người tóc ngắn là mình." },
        { t: "안경을 쓴 사람이 선생님이에요.", vi: "Người đeo kính là cô giáo." },
      ],
      quiz: [
        fill("동생은 저___ 키가 더 작아요.", "보다", ["보다", "에서", "하고"]),
        fill("우리 반에서 지우가 ___ 착해요.", "제일", ["제일", "보다", "많이"], ["Nhất lớp: 제일.", "Best in the class: 제일."]),
        mc(["Câu nào nghĩa là \"Người tóc dài là Ji-eun\"?", "Which means \"The person with long hair is Ji-eun\"?"], ["머리가 긴 사람이 지은 씨예요.", "머리가 길은 사람이 지은 씨예요.", "머리가 길는 사람이 지은 씨예요."], 0, ["길다 bỏ ㄹ trước ㄴ: 긴.", "길다 drops ㄹ before ㄴ: 긴."]),
        order(["민수", "씨는", "저보다", "키가", "더", "커요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tìm bạn trong đám đông", "Listening: finding a friend in a crowd"),
    body: {
      dialog: [
        { who: "A", t: "지우 씨는 어떤 사람이에요?", vi: "Ji-u là người như thế nào?" },
        { who: "B", t: "키가 크고 안경을 쓴 사람이에요.", vi: "Là người cao và đeo kính." },
        { who: "A", t: "머리는 길어요?", vi: "Bạn ấy có tóc dài không?" },
        { who: "B", t: "아니요, 짧아요. 저보다 머리가 더 짧아요.", vi: "Không, tóc ngắn. Tóc bạn ấy còn ngắn hơn tóc mình." },
        { who: "A", t: "아, 저기 안경을 쓴 사람이에요?", vi: "À, người đeo kính đằng kia phải không?" },
        { who: "B", t: "네, 맞아요. 우리 반에서 제일 친절해요.", vi: "Ừ, đúng rồi. Bạn ấy thân thiện nhất lớp mình." },
        { who: "A", t: "정말 멋있어요!", vi: "Thật là phong độ!" },
        { who: "B", t: "네, 착하고 친절한 사람이에요.", vi: "Ừ, bạn ấy là người hiền và thân thiện." },
      ],
      quiz: [
        mc(["Ji-u trông thế nào?", "What does Ji-u look like?"], ["Cao, đeo kính", "Thấp, tóc dài", "Gầy, đội mũ"], 0),
        mc(["Tóc của Ji-u thế nào?", "What is Ji-u's hair like?"], ["Ngắn", "Dài", "Xoăn"], 0),
        listen("우리 반에서 제일 친절해요.", ["우리 반에서 제일 친절해요.", "우리 반에서 제일 키가 커요.", "저보다 더 친절해요."], 0),
        mc(["Ji-u là người thế nào?", "What kind of person is Ji-u?"], ["Hiền và thân thiện", "Hay giận", "Rất nhút nhát"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tả một người bạn", "Talk to the AI teacher: describing a friend"),
    body: {
      goal: L("Tả ngoại hình và tính cách một người bạn, so sánh bạn đó với em.", "Describe a friend's looks and personality and compare them with yourself."),
      mustUse: ["키", "보다 더", "제일", "친절해요"],
      opener: { t: "안녕하세요! 친구는 어떤 사람이에요?", vi: "Xin chào! Bạn của em là người như thế nào?" },
      persona: "buddy",
      sit: "event",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~보다 더, 제일 và tính từ + -(으)ㄴ đúng", "Uses ~보다 더, 제일 and adjective + -(으)ㄴ correctly"]),
    },
  },
  task: {
    title: L("Bài tập: tả một người bạn", "Task: describe a friend"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: tả ngoại hình một người bạn, so sánh với em và nói tính cách bạn ấy.", "Say 3 to 4 sentences: describe a friend's looks, compare them with yourself and say their personality."),
      model: { t: "제 친구 민수 씨는 키가 큰 사람이에요. 저보다 키가 더 커요. 안경을 써요. 우리 반에서 제일 친절해요.", vi: "Bạn mình Min-su là người cao. Bạn ấy cao hơn mình. Bạn ấy đeo kính. Bạn ấy thân thiện nhất lớp mình." },
      rubric: R(["Tả được ngoại hình, so sánh và tính cách", "Describes looks, a comparison and personality"], ["Dùng ~보다 더 hoặc 제일 đúng", "Uses ~보다 더 or 제일 correctly"]),
    },
  },
  test: [
    mc(["\"키\" nghĩa là gì?", "What does 키 mean?"], ["Chiều cao", "Khuôn mặt", "Tóc"], 0),
    mc(["\"짧아요\" nghĩa là gì?", "What does 짧아요 mean?"], ["Ngắn", "Dài", "Nhỏ"], 0),
    mc(["\"친절해요\" nghĩa là gì?", "What does 친절해요 mean?"], ["Thân thiện", "Phong độ", "Cao"], 0),
    mc(["\"안경\" nghĩa là gì?", "What does 안경 mean?"], ["Kính", "Mũ", "Tóc"], 0),
    fill("란 씨는 저___ 머리가 더 길어요.", "보다", ["보다", "에서", "도"]),
    fill("우리 반에서 지은 씨가 ___ 예뻐요.", "제일", ["제일", "보다", "하고"]),
    fill("키가 ___ 사람이 민수 씨예요.", "큰", ["큰", "크는", "클"], ["크다 + ㄴ = 큰.", "크다 + ㄴ = 큰."]),
    fill("머리가 ___ 사람이 저예요.", "짧은", ["짧은", "짧는", "짧을"]),
    order(["지우는", "제일", "착해요."]),
    order(["안경을", "쓴", "사람이", "선생님이에요."]),
    listen("동생은 키가 작아요.", ["동생은 키가 작아요.", "동생은 키가 커요.", "언니는 머리가 길어요."], 0),
    listen("저보다 키가 더 커요.", ["저보다 키가 더 커요.", "저보다 키가 더 작아요.", "제일 키가 커요."], 0),
  ],
});
