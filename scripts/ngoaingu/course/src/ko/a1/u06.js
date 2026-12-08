/* Chương 6: Ăn uống và gọi món (주세요, 하고, 개) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(6, {
  title: L("Ăn uống và gọi món", "Food and ordering"),
  cando: {
    vi: ["Gọi món ăn và đồ uống bằng ~ 주세요", "Nối hai món bằng 하고 và đếm bằng 개", "Nói món ăn ngon hay mình đói"],
    en: ["I can order food and drinks with ~ 주세요", "I can join two items with 하고 and count with 개", "I can say food is delicious or that I am hungry"],
  },
  vocab: {
    title: L("Từ vựng: đồ ăn thức uống", "Vocabulary: food and drinks"),
    words: [
      { t: "밥", vi: "cơm", ipa: "bap", ex: "밥 주세요.", exVi: "Cho mình cơm." },
      { t: "물", vi: "nước", ipa: "mul", ex: "물 주세요.", exVi: "Cho mình nước." },
      { t: "김밥", vi: "gimbap (cơm cuộn rong biển)", ipa: "gimbap", ex: "김밥 하나 주세요.", exVi: "Cho mình một cuộn gimbap." },
      { t: "비빔밥", vi: "bibimbap (cơm trộn)", ipa: "bibimbap", ex: "비빔밥이 맛있어요.", exVi: "Bibimbap ngon." },
      { t: "라면", vi: "mì gói, mì ăn liền", ipa: "ramyeon", ex: "라면 두 개 주세요.", exVi: "Cho mình hai gói mì." },
      { t: "우유", vi: "sữa", ipa: "uyu", ex: "우유 하나 주세요.", exVi: "Cho mình một hộp sữa." },
      { t: "주스", vi: "nước ép", ipa: "juseu", ex: "주스도 주세요.", exVi: "Cho mình cả nước ép nữa." },
      { t: "빵", vi: "bánh mì", ipa: "ppang", ex: "빵 하나 주세요.", exVi: "Cho mình một cái bánh mì." },
      { t: "메뉴", vi: "thực đơn", ipa: "menyu", ex: "메뉴 좀 주세요.", exVi: "Cho mình xem thực đơn." },
      { t: "맛있어요", vi: "ngon", ipa: "masisseoyo", ex: "김밥이 정말 맛있어요.", exVi: "Gimbap ngon thật." },
      { t: "주세요", vi: "xin hãy cho tôi", ipa: "juseyo", ex: "물 주세요.", exVi: "Cho mình nước." },
      { t: "배고파요", vi: "đói bụng", ipa: "baegopayo", ex: "저는 배고파요.", exVi: "Mình đói." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: N 주세요, 하고, 개", "Grammar: N 주세요, 하고, 개"),
    body: {
      point: L("Gọi món bằng ~ 주세요", "Ordering with ~ 주세요"),
      rule: L(
        "Xin món: N + 주세요 = cho tôi N (물 주세요). Thêm số lượng: N + số thuần Hàn + 개 (cái, món): 한 개, 두 개, 세 개; với món ăn cũng có thể nói 김밥 하나 주세요. " +
        "Nối hai món: N하고 N (비빔밥하고 물). 좀 đặt trước 주세요 để lịch sự hơn (메뉴 좀 주세요). Khen món ăn: N이/가 맛있어요 (김밥이 맛있어요, 라면이 맛있어요). " +
        "이 sau phụ âm, 가 sau nguyên âm.",
        "Ask for something: N + 주세요 = please give me N (물 주세요). Add a quantity: N + native number + 개 (items): 한 개, 두 개, 세 개; for food you can also say 김밥 하나 주세요. " +
        "Join two items: N하고 N (비빔밥하고 물). 좀 before 주세요 is politer (메뉴 좀 주세요). Praise food: N이/가 맛있어요 (김밥이 맛있어요, 라면이 맛있어요). " +
        "이 after a consonant, 가 after a vowel."
      ),
      examples: [
        { t: "물 주세요.", vi: "Cho mình nước." },
        { t: "김밥 하나 주세요.", vi: "Cho mình một cuộn gimbap." },
        { t: "비빔밥하고 물 주세요.", vi: "Cho mình bibimbap và nước." },
        { t: "라면 두 개 주세요.", vi: "Cho mình hai gói mì." },
        { t: "메뉴 좀 주세요.", vi: "Cho mình xem thực đơn với." },
        { t: "비빔밥이 맛있어요.", vi: "Bibimbap ngon." },
      ],
      quiz: [
        fill("비빔밥___ 물 주세요.", "하고", ["하고", "에서", "을"], ["하고 nối hai danh từ (và).", "하고 joins two nouns (and)."]),
        mc(["Gọi hai gói mì, bạn nói gì?", "How do you order two packs of ramyeon?"], ["라면 두 개 주세요.", "라면 둘 개 주세요.", "라면 이 개 주세요."], 0),
        order(["김밥", "하나", "주세요."]),
        mc(["\"맛있어요\" nghĩa là gì?", "What does 맛있어요 mean?"], ["Ngon", "Đói", "Đắt"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở quán ăn", "Listening: at a restaurant"),
    body: {
      dialog: [
        { who: "A", t: "어서 오세요. 메뉴 여기 있어요.", vi: "Mời quý khách vào. Thực đơn đây ạ." },
        { who: "B", t: "감사합니다. 비빔밥 하나 주세요.", vi: "Cảm ơn. Cho mình một bibimbap." },
        { who: "A", t: "음료는요?", vi: "Còn đồ uống ạ?" },
        { who: "B", t: "물 주세요.", vi: "Cho mình nước." },
        { who: "A", t: "김밥도 드릴까요?", vi: "Bạn có dùng thêm gimbap không ạ?" },
        { who: "B", t: "아니요, 괜찮아요. 배고파요!", vi: "Không, không cần đâu. Mình đói quá!" },
        { who: "A", t: "네, 잠시만 기다리세요.", vi: "Vâng, xin chờ một chút ạ." },
        { who: "B", t: "와, 비빔밥이 정말 맛있어요!", vi: "Ồ, bibimbap ngon thật!" },
      ],
      quiz: [
        mc(["B gọi món gì?", "What does B order?"], ["Bibimbap và nước", "Gimbap và nước", "Mì và sữa"], 0),
        mc(["B có gọi thêm gimbap không?", "Does B order gimbap too?"], ["Không", "Có", "Gọi hai cuộn"], 0),
        listen("물 주세요.", ["물 주세요.", "밥 주세요.", "우유 주세요."], 0),
        mc(["Cuối bài B nói gì?", "What does B say at the end?"], ["Bibimbap ngon thật", "Bibimbap đắt quá", "Mình no rồi"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: gọi món", "Talk to the AI teacher: ordering"),
    body: {
      goal: L("Gọi một món ăn và một đồ uống, nói số lượng, rồi khen món ăn.", "Order a dish and a drink, give a quantity, then praise the food."),
      mustUse: ["주세요", "하나", "하고", "맛있어요"],
      opener: { t: "어서 오세요. 메뉴 여기 있어요. 뭐 드릴까요?", vi: "Mời quý khách vào. Thực đơn đây ạ. Bạn dùng gì ạ?" },
      persona: "cafe-order",
      sit: "restaurant",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Gọi món bằng ~ 주세요 đúng", "Orders correctly with ~ 주세요"]),
    },
  },
  task: {
    title: L("Bài tập: gọi món", "Task: place an order"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: gọi một món ăn, một đồ uống, và nói em đói hoặc món ăn ngon.", "Say 3 to 4 sentences: order a dish and a drink, and say you are hungry or the food is good."),
      model: { t: "김밥 하나 주세요. 우유도 주세요. 저는 배고파요. 김밥이 맛있어요.", vi: "Cho mình một cuộn gimbap. Cho mình cả sữa nữa. Mình đói. Gimbap ngon." },
      rubric: R(["Có món ăn, đồ uống và 주세요", "Includes a dish, a drink and 주세요"], ["Mỗi ý là một câu đầy đủ", "Each idea is a full sentence"]),
    },
  },
  test: [
    mc(["\"물\" nghĩa là gì?", "What does 물 mean?"], ["Nước", "Cơm", "Sữa"], 0),
    mc(["\"주세요\" nghĩa là gì?", "What does 주세요 mean?"], ["Xin hãy cho tôi", "Cảm ơn", "Tạm biệt"], 0),
    mc(["\"맛있어요\" nghĩa là gì?", "What does 맛있어요 mean?"], ["Ngon", "Đắt", "Đói"], 0),
    mc(["Muốn xem thực đơn, bạn nói gì?", "You want to see the menu. What do you say?"], ["메뉴 좀 주세요.", "메뉴가 배고파요.", "메뉴를 가요."], 0),
    fill("김밥 하나 ___.", "주세요", ["주세요", "맛있어요", "배고파요"]),
    fill("비빔밥___ 물 주세요.", "하고", ["하고", "에서", "가"]),
    fill("김밥이 ___.", "맛있어요", ["맛있어요", "주세요", "배고파요"]),
    fill("라면 두 ___ 주세요.", "개", ["개", "살", "명"]),
    order(["비빔밥하고", "물", "주세요."]),
    order(["빵", "두", "개", "주세요."]),
    listen("라면 하나 주세요.", ["라면 하나 주세요.", "라면 두 개 주세요.", "밥 하나 주세요."], 0),
    listen("저는 배고파요.", ["저는 배고파요.", "저는 맛있어요.", "저는 학생이에요."], 0),
  ],
});
