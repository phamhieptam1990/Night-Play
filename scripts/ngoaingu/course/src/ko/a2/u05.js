/* Chương 5: Trải nghiệm và du lịch (아/어 봤어요: đã từng thử, 아/어 보세요: hãy thử) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(5, {
  title: L("Trải nghiệm và du lịch", "Experiences and travel"),
  cando: {
    vi: ["Nói mình đã từng làm gì bằng ~아/어 봤어요", "Khuyên bạn thử một việc bằng ~아/어 보세요", "Kể ngắn về một chuyến đi"],
    en: ["I can say what I have tried with ~아/어 봤어요", "I can suggest trying something with ~아/어 보세요", "I can tell a short story about a trip"],
  },
  vocab: {
    title: L("Từ vựng: du lịch", "Vocabulary: travel"),
    words: [
      { t: "여행", vi: "chuyến du lịch, đi du lịch", ipa: "yeohaeng", ex: "여름에 가족하고 여행을 가요.", exVi: "Mùa hè mình đi du lịch với gia đình." },
      { t: "비행기", vi: "máy bay", ipa: "bihaenggi", ex: "비행기를 타 봤어요.", exVi: "Mình đã từng đi máy bay." },
      { t: "사진", vi: "ảnh", ipa: "sajin", ex: "사진을 많이 찍었어요.", exVi: "Mình đã chụp rất nhiều ảnh." },
      { t: "기념품", vi: "quà lưu niệm", ipa: "ginyeompum", ex: "엄마한테 줄 기념품을 샀어요.", exVi: "Mình đã mua quà lưu niệm cho mẹ." },
      { t: "박물관", vi: "bảo tàng", ipa: "bangmulgwan", ex: "박물관에 가 봤어요.", exVi: "Mình đã từng đi bảo tàng." },
      { t: "제주도", vi: "đảo Jeju", ipa: "jejudo", ex: "제주도는 한국의 섬이에요.", exVi: "Jeju là một hòn đảo của Hàn Quốc." },
      { t: "한복", vi: "hanbok, trang phục truyền thống Hàn Quốc", ipa: "hanbok", ex: "한복을 입어 봤어요.", exVi: "Mình đã từng mặc hanbok." },
      { t: "구경해요", vi: "ngắm, tham quan", ipa: "gugyeonghaeyo", ex: "박물관을 구경해요.", exVi: "Mình tham quan bảo tàng." },
      { t: "찍어요", vi: "chụp (ảnh)", ipa: "jjigeoyo", ex: "친구하고 사진을 찍어요.", exVi: "Mình chụp ảnh với bạn." },
      { t: "입어요", vi: "mặc", ipa: "ibeoyo", ex: "저는 한복을 입어요.", exVi: "Mình mặc hanbok." },
      { t: "한번", vi: "một lần, thử một lần", ipa: "hanbeon", ex: "한번 먹어 보세요.", exVi: "Bạn ăn thử một lần xem." },
      { t: "아직", vi: "vẫn chưa, còn chưa", ipa: "ajik", ex: "저는 아직 비행기를 안 타 봤어요.", exVi: "Mình vẫn chưa đi máy bay bao giờ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~아/어 봤어요, ~아/어 보세요", "Grammar: ~a/eo bwasseoyo, ~a/eo boseyo"),
    body: {
      point: L("Nói \"đã từng thử\" và \"hãy thử\" bằng 보다", "Saying \"have tried\" and \"please try\" with 보다"),
      rule: L(
        "~아/어 봤어요 = đã từng làm thử: gốc kết thúc bằng ㅏ/ㅗ thì thêm 아 봤어요 (가 봤어요), nguyên âm khác thì thêm 어 봤어요 (먹어 봤어요), 하다 thành 해 봤어요. " +
        "Hỏi: 가 봤어요? Trả lời: 네, 가 봤어요 / 아니요, 안 가 봤어요. Khuyên thử: ~아/어 보세요 (먹어 보세요 = bạn ăn thử đi).",
        "~아/어 봤어요 = have tried/been: add 아 봤어요 after a stem ending in ㅏ/ㅗ (가 봤어요), 어 봤어요 after other vowels (먹어 봤어요); 하다 becomes 해 봤어요. " +
        "Ask: 가 봤어요? Answer: 네, 가 봤어요 / 아니요, 안 가 봤어요. Suggest trying: ~아/어 보세요 (먹어 보세요 = try eating it)."
      ),
      examples: [
        { t: "비행기를 타 봤어요.", vi: "Mình đã từng đi máy bay." },
        { t: "한복을 입어 봤어요.", vi: "Mình đã từng mặc hanbok." },
        { t: "제주도에 가 봤어요?", vi: "Bạn đã từng đi Jeju chưa?" },
        { t: "아니요, 안 가 봤어요.", vi: "Chưa, mình chưa từng đi." },
        { t: "한번 먹어 보세요.", vi: "Bạn ăn thử xem." },
        { t: "사진을 찍어 봤어요?", vi: "Bạn đã từng chụp ảnh thử chưa?" },
      ],
      quiz: [
        fill("한복을 입어 ___.", "봤어요", ["봤어요", "볼까요", "보고 싶어요"], ["Kinh nghiệm đã có: 봤어요.", "A past experience: 봤어요."]),
        mc(["Câu nào nghĩa là \"Bạn đã từng đi Jeju chưa?\"?", "Which means \"Have you been to Jeju?\""], ["제주도에 가 봤어요?", "제주도에 갈까요?", "제주도에 가고 싶어요?"], 0),
        order(["한번", "먹어", "보세요."]),
        mc(["Câu nào nghĩa là \"Hãy ăn thử xem\"?", "Which means \"Please try eating it\"?"], ["먹어 보세요", "먹어 봤어요", "먹고 싶어요"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuyến đi Jeju", "Listening: a trip to Jeju"),
    body: {
      dialog: [
        { who: "A", t: "지우 씨, 제주도에 가 봤어요?", vi: "Ji-u, bạn đã từng đi Jeju chưa?" },
        { who: "B", t: "네, 가 봤어요. 작년에 비행기를 타고 갔어요.", vi: "Rồi, mình từng đi. Năm ngoái mình đi bằng máy bay." },
        { who: "A", t: "와, 뭐 했어요?", vi: "Ôi, bạn đã làm gì?" },
        { who: "B", t: "한복을 입어 봤어요. 사진도 많이 찍었어요.", vi: "Mình đã mặc thử hanbok. Mình cũng chụp rất nhiều ảnh." },
        { who: "A", t: "기념품도 샀어요?", vi: "Bạn cũng mua quà lưu niệm chứ?" },
        { who: "B", t: "네, 엄마 기념품을 샀어요.", vi: "Có, mình mua quà lưu niệm cho mẹ." },
        { who: "A", t: "저는 아직 제주도에 안 갔어요. 가 보고 싶어요.", vi: "Mình vẫn chưa đi Jeju. Mình muốn đi thử." },
        { who: "B", t: "꼭 한번 가 보세요!", vi: "Nhất định bạn hãy đi thử một lần nhé!" },
      ],
      quiz: [
        mc(["Ji-u đi Jeju bằng gì?", "How did Ji-u get to Jeju?"], ["Máy bay", "Xe buýt", "Tàu thuỷ"], 0),
        mc(["Ji-u đã làm gì ở đó?", "What did Ji-u do there?"], ["Mặc hanbok và chụp ảnh", "Đi bơi", "Leo núi"], 0),
        mc(["Ai chưa đi Jeju?", "Who has not been to Jeju?"], ["Người hỏi", "Ji-u", "Cả hai đã đi"], 0),
        listen("꼭 한번 가 보세요!", ["꼭 한번 가 보세요!", "꼭 한번 먹어 보세요!", "꼭 한번 가 봤어요!"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: chuyến đi của em", "Talk to the AI teacher: your trip"),
    body: {
      goal: L("Kể một nơi em đã từng đến, em đã làm thử gì và khuyên bạn thử.", "Tell about a place you have been, what you tried there and suggest your friend tries it."),
      mustUse: ["가 봤어요", "여행", "사진", "보세요"],
      opener: { t: "안녕하세요! 여행을 좋아해요? 어디에 가 봤어요?", vi: "Xin chào! Bạn thích đi du lịch không? Bạn đã từng đến đâu?" },
      persona: "new-friend",
      sit: "flight",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~아/어 봤어요 và ~아/어 보세요 đúng", "Uses ~아/어 봤어요 and ~아/어 보세요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: kể một chuyến đi", "Task: tell about a trip"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em đã từng đi đâu, em đã thử làm gì ở đó và khuyên bạn thử một việc.", "Say 3 to 4 sentences: where you have been, what you tried there and suggest your friend tries something."),
      model: { t: "저는 제주도에 가 봤어요. 한복을 입어 봤어요. 사진도 많이 찍었어요. 꼭 한번 가 보세요.", vi: "Mình đã từng đi Jeju. Mình đã mặc thử hanbok. Mình cũng chụp nhiều ảnh. Bạn nhất định hãy đi thử một lần nhé." },
      rubric: R(["Có nơi đã đến, việc đã thử và lời khuyên", "Includes a place, something tried and a suggestion"], ["Dùng ~아/어 봤어요 hoặc ~아/어 보세요 đúng", "Uses ~아/어 봤어요 or ~아/어 보세요 correctly"]),
    },
  },
  test: [
    mc(["\"비행기\" nghĩa là gì?", "What does 비행기 mean?"], ["Máy bay", "Xe buýt", "Tàu điện"], 0),
    mc(["\"기념품\" nghĩa là gì?", "What does 기념품 mean?"], ["Quà lưu niệm", "Ảnh", "Bảo tàng"], 0),
    mc(["\"한번\" nghĩa là gì?", "What does 한번 mean?"], ["Một lần, thử một lần", "Mỗi ngày", "Mãi mãi"], 0),
    mc(["\"아직 안 가 봤어요\" nghĩa là gì?", "What does 아직 안 가 봤어요 mean?"], ["Vẫn chưa từng đi", "Đã đi rồi", "Muốn đi"], 0),
    fill("한복을 입어 ___.", "봤어요", ["봤어요", "줄까요", "있어요"]),
    fill("한번 먹어 ___.", "보세요", ["보세요", "봤어요", "주세요"]),
    fill("박물관에 가 ___?", "봤어요", ["봤어요", "있어요", "싶어요"]),
    fill("사진을 ___.", "찍어요", ["찍어요", "입어요", "내려요"]),
    order(["비행기를", "타", "봤어요."]),
    order(["제주도에", "가", "봤어요?"]),
    listen("한복을 입어 봤어요.", ["한복을 입어 봤어요.", "한복을 입어 보세요.", "한복을 사 봤어요."], 0),
    listen("저는 아직 제주도에 안 갔어요.", ["저는 아직 제주도에 안 갔어요.", "저는 제주도에 가 봤어요.", "저는 아직 박물관에 안 갔어요."], 0),
  ],
});
