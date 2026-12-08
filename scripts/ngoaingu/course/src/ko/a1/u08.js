/* Chương 8: Mua sắm và giá tiền (얼마예요, 이/그/저, 원) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(8, {
  title: L("Mua sắm và giá tiền", "Shopping and prices"),
  cando: {
    vi: ["Hỏi giá bằng 얼마예요?", "Chỉ đồ vật gần/xa bằng 이, 그, 저", "Nói giá tiền bằng số Hán-Hàn + 원"],
    en: ["I can ask the price with 얼마예요?", "I can point to things near and far with 이, 그, 저", "I can say prices with Sino-Korean numbers + 원"],
  },
  vocab: {
    title: L("Từ vựng: mua sắm", "Vocabulary: shopping"),
    words: [
      { t: "얼마", vi: "bao nhiêu (tiền)", ipa: "eolma", ex: "이것은 얼마예요?", exVi: "Cái này bao nhiêu tiền?" },
      { t: "원", vi: "won (tiền Hàn Quốc)", ipa: "won", ex: "이 공책은 오백 원이에요.", exVi: "Quyển vở này 500 won." },
      { t: "이것", vi: "cái này", ipa: "igeot", ex: "이것은 연필이에요.", exVi: "Đây là cái bút chì." },
      { t: "그것", vi: "cái đó (gần người nghe)", ipa: "geugeot", ex: "그것은 가방이에요.", exVi: "Đó là cái cặp." },
      { t: "저것", vi: "cái kia (xa cả hai)", ipa: "jeogeot", ex: "저것은 모자예요.", exVi: "Kia là cái mũ." },
      { t: "비싸요", vi: "đắt", ipa: "bissayo", ex: "저 모자는 비싸요.", exVi: "Cái mũ kia đắt." },
      { t: "싸요", vi: "rẻ", ipa: "ssayo", ex: "연필은 싸요.", exVi: "Bút chì rẻ." },
      { t: "가게", vi: "cửa hàng", ipa: "gage", ex: "가게에서 공책을 사요.", exVi: "Mình mua vở ở cửa hàng." },
      { t: "공책", vi: "quyển vở", ipa: "gongchaek", ex: "이 공책은 천 원이에요.", exVi: "Quyển vở này 1.000 won." },
      { t: "연필", vi: "bút chì", ipa: "yeonpil", ex: "연필 두 개 주세요.", exVi: "Cho mình hai cây bút chì." },
      { t: "가방", vi: "cái cặp, túi", ipa: "gabang", ex: "이 가방은 비싸요.", exVi: "Cái cặp này đắt." },
      { t: "모자", vi: "cái mũ", ipa: "moja", ex: "저 모자는 얼마예요?", exVi: "Cái mũ kia bao nhiêu tiền?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 이/그/저, 얼마예요?, 원", "Grammar: 이/그/저, 얼마예요?, 원"),
    body: {
      point: L("Hỏi giá và chỉ đồ vật bằng 이/그/저", "Asking prices and pointing with 이/그/저"),
      rule: L(
        "이 = gần người nói, 그 = gần người nghe, 저 = xa cả hai. Đứng một mình: 이것, 그것, 저것; trước danh từ: 이 가방, 그 모자, 저 공책. " +
        "Hỏi giá: 이것은 얼마예요? Trả lời bằng số Hán-Hàn + 원: 백 원 (100), 천 원 (1.000), 오천 원 (5.000), 만 원 (10.000). Trước 원 không đổi dạng số. " +
        "Nhận xét giá: 비싸요 (đắt), 싸요 (rẻ).",
        "이 = near the speaker, 그 = near the listener, 저 = far from both. Alone: 이것, 그것, 저것; before a noun: 이 가방, 그 모자, 저 공책. " +
        "Ask the price: 이것은 얼마예요? Answer with a Sino-Korean number + 원: 백 원 (100), 천 원 (1,000), 오천 원 (5,000), 만 원 (10,000). " +
        "Comment on price: 비싸요 (expensive), 싸요 (cheap)."
      ),
      examples: [
        { t: "이것은 얼마예요?", vi: "Cái này bao nhiêu tiền?" },
        { t: "그것은 천 원이에요.", vi: "Cái đó 1.000 won." },
        { t: "저 가방은 얼마예요?", vi: "Cái cặp kia bao nhiêu tiền?" },
        { t: "이 공책은 오백 원이에요.", vi: "Quyển vở này 500 won." },
        { t: "연필은 싸요.", vi: "Bút chì rẻ." },
        { t: "모자는 비싸요.", vi: "Cái mũ đắt." },
      ],
      quiz: [
        fill("이 공책은 오백 ___이에요.", "원", ["원", "살", "개"], ["Tiền Hàn Quốc là 원.", "Korean money is 원."]),
        mc(["Vật ở xa cả hai người thì dùng từ nào?", "Which word is for something far from both people?"], ["저", "이", "그"], 0),
        order(["이", "가방은", "얼마예요?"]),
        mc(["\"천 원\" là bao nhiêu?", "How much is 천 원?"], ["1.000 won", "100 won", "10.000 won"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: mua một cái mũ", "Listening: buying a hat"),
    body: {
      dialog: [
        { who: "A", t: "어서 오세요.", vi: "Mời bạn vào." },
        { who: "B", t: "저 모자는 얼마예요?", vi: "Cái mũ kia bao nhiêu tiền ạ?" },
        { who: "A", t: "저 모자는 만 원이에요.", vi: "Cái mũ kia 10.000 won." },
        { who: "B", t: "비싸요! 이 모자는 얼마예요?", vi: "Đắt quá! Cái mũ này bao nhiêu ạ?" },
        { who: "A", t: "그 모자는 오천 원이에요.", vi: "Cái mũ đó 5.000 won." },
        { who: "B", t: "싸요! 그럼 이 모자 주세요.", vi: "Rẻ! Vậy cho mình cái mũ này." },
        { who: "A", t: "네, 감사합니다.", vi: "Vâng, cảm ơn bạn." },
        { who: "B", t: "감사합니다. 안녕히 계세요.", vi: "Cảm ơn. Tạm biệt ạ." },
      ],
      quiz: [
        mc(["Cái mũ ở xa giá bao nhiêu?", "How much is the far hat?"], ["10.000 won", "5.000 won", "1.000 won"], 0),
        mc(["Cái mũ gần B giá bao nhiêu?", "How much is the hat near B?"], ["10.000 won", "5.000 won", "500 won"], 1),
        listen("이것은 얼마예요?", ["이것은 얼마예요?", "저것은 얼마예요?", "이것은 어디예요?"], 0),
        mc(["B mua cái mũ nào?", "Which hat does B buy?"], ["Cái rẻ hơn", "Cái đắt hơn", "Không mua"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mua đồ", "Talk to the AI teacher: shopping"),
    body: {
      goal: L("Hỏi giá hai món đồ, nhận xét đắt hay rẻ rồi chọn mua một món.", "Ask the price of two items, say if they are expensive or cheap, then choose one."),
      mustUse: ["얼마예요", "이것", "원", "주세요"],
      opener: { t: "어서 오세요. 뭐 찾으세요?", vi: "Mời bạn vào. Bạn tìm gì ạ?" },
      persona: "shop-clothes",
      sit: "gift",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Hỏi giá bằng 얼마예요? và dùng 이/저", "Asks the price with 얼마예요? and uses 이/저"]),
    },
  },
  task: {
    title: L("Bài tập: hỏi giá", "Task: ask prices"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: hỏi giá một món đồ, nói giá, nhận xét đắt hay rẻ, rồi xin mua.", "Say 3 to 4 sentences: ask the price of an item, state a price, say expensive or cheap, then ask for it."),
      model: { t: "이 가방은 얼마예요? 오천 원이에요. 싸요! 이 가방 주세요.", vi: "Cái cặp này bao nhiêu tiền? 5.000 won. Rẻ quá! Cho mình cái cặp này." },
      rubric: R(["Có hỏi giá, giá tiền và 주세요", "Includes asking the price, a price and 주세요"], ["Dùng 이/그/저 và 원 đúng", "Uses 이/그/저 and 원 correctly"]),
    },
  },
  test: [
    mc(["\"얼마예요?\" hỏi gì?", "What does 얼마예요? ask?"], ["Bao nhiêu tiền", "Ở đâu", "Mấy giờ"], 0),
    mc(["\"비싸요\" nghĩa là gì?", "What does 비싸요 mean?"], ["Đắt", "Rẻ", "Ngon"], 0),
    mc(["\"싸요\" nghĩa là gì?", "What does 싸요 mean?"], ["Rẻ", "Đắt", "Đói"], 0),
    mc(["\"천 원\" là bao nhiêu?", "How much is 천 원?"], ["1.000 won", "100 won", "10.000 won"], 0),
    fill("저 모자는 ___예요?", "얼마", ["얼마", "어디", "몇"]),
    fill("이 공책은 천 ___이에요.", "원", ["원", "살", "개"]),
    fill("___ 가방은 비싸요. (đằng kia)", "저", ["저", "이", "그"]),
    fill("연필은 ___.", "싸요", ["싸요", "주세요", "어디예요"]),
    order(["이것은", "얼마예요?"]),
    order(["그", "모자는", "오천", "원이에요."]),
    listen("이 가방은 비싸요.", ["이 가방은 비싸요.", "이 가방은 싸요.", "저 가방은 비싸요."], 0),
    listen("공책은 오백 원이에요.", ["공책은 천 원이에요.", "공책은 오백 원이에요.", "연필은 오백 원이에요."], 1),
  ],
});
