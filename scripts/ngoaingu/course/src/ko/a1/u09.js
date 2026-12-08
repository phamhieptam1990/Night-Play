/* Chương 9: Sở thích (좋아해요/싫어해요, 을/를) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(9, {
  title: L("Sở thích", "Likes and dislikes"),
  cando: {
    vi: ["Nói mình thích hoặc không thích gì bằng 좋아해요/싫어해요", "Dùng đúng trợ từ tân ngữ 을/를", "Hỏi bạn có thích điều gì không"],
    en: ["I can say what I like or dislike with 좋아해요/싫어해요", "I can use the object particle 을/를 correctly", "I can ask a friend what they like"],
  },
  vocab: {
    title: L("Từ vựng: sở thích", "Vocabulary: likes"),
    words: [
      { t: "좋아해요", vi: "thích", ipa: "joahaeyo", ex: "저는 개를 좋아해요.", exVi: "Mình thích chó." },
      { t: "싫어해요", vi: "không thích, ghét", ipa: "sireohaeyo", ex: "저는 사과를 싫어해요.", exVi: "Mình không thích táo." },
      { t: "개", vi: "con chó", ipa: "gae", ex: "우리 집에 개가 있어요.", exVi: "Nhà mình có một con chó." },
      { t: "고양이", vi: "con mèo", ipa: "goyangi", ex: "저는 고양이를 좋아해요.", exVi: "Mình thích mèo." },
      { t: "동물", vi: "động vật", ipa: "dongmul", ex: "란 씨는 동물을 좋아해요?", exVi: "Lan có thích động vật không?" },
      { t: "축구", vi: "bóng đá", ipa: "chukgu", ex: "저는 축구를 좋아해요.", exVi: "Mình thích bóng đá." },
      { t: "음악", vi: "âm nhạc", ipa: "eumak", ex: "음악도 좋아해요.", exVi: "Mình cũng thích âm nhạc." },
      { t: "영화", vi: "phim", ipa: "yeonghwa", ex: "저는 영화를 좋아해요.", exVi: "Mình thích xem phim." },
      { t: "책", vi: "sách", ipa: "chaek", ex: "저는 책을 제일 좋아해요.", exVi: "Mình thích sách nhất." },
      { t: "사과", vi: "quả táo", ipa: "sagwa", ex: "사과를 먹어요.", exVi: "Mình ăn táo." },
      { t: "정말", vi: "thật sự, rất", ipa: "jeongmal", ex: "축구를 정말 좋아해요.", exVi: "Mình rất thích bóng đá." },
      { t: "제일", vi: "nhất", ipa: "jeil", ex: "고양이를 제일 좋아해요.", exVi: "Mình thích mèo nhất." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: N을/를 좋아해요 / 싫어해요", "Grammar: N을/를 좋아해요 / 싫어해요"),
    body: {
      point: L("Nói điều mình thích hoặc không thích", "Saying what you like or dislike"),
      rule: L(
        "Mẫu câu: N을/를 좋아해요 = thích N; N을/를 싫어해요 = không thích N. Trợ từ tân ngữ: 을 sau phụ âm (음악을, 책을), 를 sau nguyên âm (개를, 축구를, 사과를). " +
        "Thêm 정말 (rất) hoặc 제일 (nhất) trước 좋아해요: 정말 좋아해요, 제일 좋아해요. 도 = cũng (음악도 좋아해요). " +
        "Hỏi: N을/를 좋아해요? Trả lời: 네, 좋아해요 / 아니요, 싫어해요.",
        "Pattern: N을/를 좋아해요 = like N; N을/를 싫어해요 = dislike N. Object particle: 을 after a consonant (음악을, 책을), 를 after a vowel (개를, 축구를, 사과를). " +
        "Add 정말 (really) or 제일 (the most) before 좋아해요: 정말 좋아해요, 제일 좋아해요. 도 = also (음악도 좋아해요). " +
        "Ask: N을/를 좋아해요? Answer: 네, 좋아해요 / 아니요, 싫어해요."
      ),
      examples: [
        { t: "저는 개를 좋아해요.", vi: "Mình thích chó." },
        { t: "저는 사과를 싫어해요.", vi: "Mình không thích táo." },
        { t: "란 씨는 축구를 좋아해요?", vi: "Lan có thích bóng đá không?" },
        { t: "네, 축구를 정말 좋아해요.", vi: "Có, mình rất thích bóng đá." },
        { t: "음악도 좋아해요.", vi: "Mình cũng thích âm nhạc." },
        { t: "저는 책을 제일 좋아해요.", vi: "Mình thích sách nhất." },
      ],
      quiz: [
        fill("저는 개___ 좋아해요.", "를", ["를", "을", "가"], ["개 kết thúc bằng nguyên âm nên dùng 를.", "개 ends in a vowel, so use 를."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["음악을 좋아해요.", "음악를 좋아해요.", "음악은 좋아요해요."], 0, ["음악 có phụ âm cuối nên dùng 을.", "음악 has a final consonant, so use 을."]),
        order(["저는", "고양이를", "좋아해요."]),
        mc(["\"싫어해요\" nghĩa là gì?", "What does 싫어해요 mean?"], ["Không thích", "Rất thích", "Đói"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói chuyện về thú cưng", "Listening: talking about pets"),
    body: {
      dialog: [
        { who: "A", t: "란 씨는 동물을 좋아해요?", vi: "Lan có thích động vật không?" },
        { who: "B", t: "네, 정말 좋아해요!", vi: "Có, mình rất thích!" },
        { who: "A", t: "개를 좋아해요? 고양이를 좋아해요?", vi: "Bạn thích chó hay mèo?" },
        { who: "B", t: "저는 고양이를 제일 좋아해요.", vi: "Mình thích mèo nhất." },
        { who: "A", t: "저는 고양이를 싫어해요. 개를 좋아해요.", vi: "Mình không thích mèo. Mình thích chó." },
        { who: "B", t: "그래요? 개도 귀여워요.", vi: "Vậy à? Chó cũng dễ thương mà." },
        { who: "A", t: "네! 우리 집에 개가 있어요.", vi: "Ừ! Nhà mình có một con chó." },
        { who: "B", t: "와, 좋아요!", vi: "Ồ, thích quá!" },
      ],
      quiz: [
        mc(["Lan thích con vật nào nhất?", "Which animal does Lan like most?"], ["Mèo", "Chó", "Chim"], 0),
        mc(["Bạn của Lan không thích con vật nào?", "Which animal does Lan's friend dislike?"], ["Mèo", "Chó", "Cả hai"], 0),
        listen("저는 축구를 좋아해요.", ["저는 축구를 좋아해요.", "저는 축구를 싫어해요.", "저는 영화를 좋아해요."], 0),
        mc(["Nhà bạn của Lan có gì?", "What does Lan's friend have at home?"], ["Một con chó", "Một con mèo", "Không có gì"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thích gì?", "Talk to the AI teacher: what do you like?"),
    body: {
      goal: L("Nói em thích và không thích gì, rồi hỏi người kia.", "Say what you like and dislike, then ask the other person."),
      mustUse: ["좋아해요", "싫어해요", "를", "정말"],
      opener: { t: "안녕하세요! 어서 오세요. 동물을 좋아해요?", vi: "Xin chào! Mời bạn vào. Bạn có thích động vật không?" },
      persona: "pet-shop",
      sit: "invite",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng 을/를 trước 좋아해요/싫어해요", "Uses 을/를 before 좋아해요/싫어해요"]),
    },
  },
  task: {
    title: L("Bài tập: em thích gì?", "Task: what do you like?"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: một thứ em thích nhất, một thứ em cũng thích, một thứ em không thích.", "Say 3 to 4 sentences: something you like most, something you also like and something you dislike."),
      model: { t: "저는 고양이를 제일 좋아해요. 축구도 좋아해요. 사과를 싫어해요.", vi: "Mình thích mèo nhất. Mình cũng thích bóng đá. Mình không thích táo." },
      rubric: R(["Có điều thích và không thích", "Includes a like and a dislike"], ["Dùng 을/를 đúng", "Uses 을/를 correctly"]),
    },
  },
  test: [
    mc(["\"좋아해요\" nghĩa là gì?", "What does 좋아해요 mean?"], ["Thích", "Không thích", "Ăn"], 0),
    mc(["\"싫어해요\" nghĩa là gì?", "What does 싫어해요 mean?"], ["Không thích", "Thích", "Xem"], 0),
    mc(["\"개\" là con vật nào?", "Which animal is 개?"], ["Chó", "Mèo", "Gà"], 0),
    mc(["\"영화\" nghĩa là gì?", "What does 영화 mean?"], ["Phim", "Sách", "Nhạc"], 0),
    fill("저는 영화___ 좋아해요.", "를", ["를", "을", "가"]),
    fill("저는 책___ 좋아해요.", "을", ["를", "을", "가"], ["책 có phụ âm cuối nên dùng 을.", "책 has a final consonant, so use 을."]),
    fill("저는 고양이를 ___.", "싫어해요", ["싫어해요", "주세요", "있어요"]),
    fill("음악___ 좋아해요. (cũng)", "도", ["도", "에", "가"]),
    order(["저는", "축구를", "좋아해요."]),
    order(["저는", "사과를", "싫어해요."]),
    listen("저는 개를 좋아해요.", ["저는 개를 좋아해요.", "저는 개를 싫어해요.", "저는 고양이를 좋아해요."], 0),
    listen("고양이를 싫어해요.", ["고양이를 좋아해요.", "고양이를 싫어해요.", "개를 싫어해요."], 1),
  ],
});
