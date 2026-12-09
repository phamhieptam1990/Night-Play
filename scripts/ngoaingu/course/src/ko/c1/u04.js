/* Chương 4: Thuyết phục và đàm phán (~(으)ㄹ 수밖에 없다, ~기 마련이다) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(4, {
  title: L("Thuyết phục và đàm phán", "Persuasion and negotiation"),
  cando: {
    vi: ["Nói điều không tránh khỏi bằng ~(으)ㄹ 수밖에 없다", "Nêu quy luật chung bằng ~기 마련이다", "Thương lượng, nhượng bộ và thuyết phục một cách lịch sự"],
    en: ["I can state what is unavoidable with ~(으)ㄹ 수밖에 없다", "I can state a general tendency with ~기 마련이다", "I can negotiate, concede and persuade politely"],
  },
  vocab: {
    title: L("Từ vựng: đàm phán", "Vocabulary: negotiation"),
    words: [
      { t: "협상", vi: "đàm phán", ipa: "hyeopsang", ex: "두 회사는 가격 협상을 시작했습니다.", exVi: "Hai công ty đã bắt đầu đàm phán về giá." },
      { t: "양보하다", vi: "nhượng bộ", ipa: "yangbohada", ex: "서로 조금씩 양보해야 합의할 수 있습니다.", exVi: "Phải nhượng bộ nhau một chút mới đạt được thoả thuận." },
      { t: "합의", vi: "thoả thuận, đồng thuận", ipa: "habui", ex: "노사는 임금 인상에 합의했습니다.", exVi: "Lao động và giới chủ đã thoả thuận về tăng lương." },
      { t: "조건", vi: "điều kiện", ipa: "jogeon", ex: "계약 조건을 다시 검토해 보겠습니다.", exVi: "Tôi sẽ xem xét lại các điều kiện hợp đồng." },
      { t: "설득하다", vi: "thuyết phục", ipa: "seoltukada", ex: "그는 논리적으로 고객을 설득했습니다.", exVi: "Anh ấy đã thuyết phục khách hàng một cách logic." },
      { t: "입장", vi: "lập trường, quan điểm", ipa: "ipjang", ex: "서로의 입장 차이가 아직 큽니다.", exVi: "Sự khác biệt lập trường giữa hai bên vẫn còn lớn." },
      { t: "수용하다", vi: "chấp nhận, tiếp thu", ipa: "suyonghada", ex: "회사는 직원들의 요구를 일부 수용했습니다.", exVi: "Công ty đã chấp nhận một phần yêu cầu của nhân viên." },
      { t: "타협", vi: "thoả hiệp", ipa: "tahyeop", ex: "원칙을 지키되 타협할 여지는 남겨 둡니다.", exVi: "Giữ nguyên tắc nhưng vẫn chừa chỗ để thoả hiệp." },
      { t: "손해", vi: "thiệt hại, thiệt thòi", ipa: "sonhae", ex: "이 조건으로는 저희가 손해를 볼 수밖에 없습니다.", exVi: "Với điều kiện này thì bên tôi buộc phải chịu thiệt." },
      { t: "이익", vi: "lợi ích, lợi nhuận", ipa: "iik", ex: "양쪽 모두에게 이익이 되는 방안을 찾아봅시다.", exVi: "Hãy tìm phương án có lợi cho cả hai bên." },
      { t: "제안하다", vi: "đề xuất", ipa: "jeanhada", ex: "저희는 납기를 일주일 늦추자고 제안했습니다.", exVi: "Chúng tôi đã đề xuất lùi thời hạn giao hàng một tuần." },
      { t: "결렬되다", vi: "đổ vỡ (đàm phán)", ipa: "gyeolleoldoeda", ex: "의견이 맞지 않아 협상이 결렬됐습니다.", exVi: "Ý kiến không khớp nên đàm phán đã đổ vỡ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 수밖에 없다 / ~기 마련이다", "Grammar: ~(으)ㄹ 수밖에 없다 / ~기 마련이다"),
    body: {
      point: L("Điều không tránh khỏi và điều đương nhiên xảy ra", "What is unavoidable and what naturally happens"),
      rule: L(
        "V/A + (으)ㄹ 수밖에 없다: \"chỉ còn cách / không thể không\", không có lựa chọn khác: 가격이 오르면 구매가 줄 수밖에 없습니다. Quá khứ: ~(으)ㄹ 수밖에 없었다. Danh từ: N일 수밖에 없다. " +
        "V/A + 기 마련이다: \"vốn dĩ sẽ, thường là\", nói quy luật hiển nhiên, đúng với mọi người: 사람은 실수하기 마련입니다. Không gắn với thì quá khứ và không dùng cho việc đã xảy ra một lần. " +
        "Khác nhau: ~(으)ㄹ 수밖에 없다 nhấn vào hoàn cảnh ép buộc, ~기 마련이다 nhấn vào quy luật tự nhiên. Trong đàm phán, dùng ~(으)ㄹ 수밖에 없다 để giải thích vì sao bên mình phải nói không một cách lịch sự.",
        "V/A + (으)ㄹ 수밖에 없다: \"have no choice but to / cannot help but\": 가격이 오르면 구매가 줄 수밖에 없습니다. Past: ~(으)ㄹ 수밖에 없었다. Noun: N일 수밖에 없다. " +
        "V/A + 기 마련이다: \"is bound to, naturally tends to\", a general truth: 사람은 실수하기 마련입니다. Not used in the past tense or for a single event. " +
        "Difference: ~(으)ㄹ 수밖에 없다 stresses forced circumstances; ~기 마련이다 stresses a natural law. In negotiation, use ~(으)ㄹ 수밖에 없다 to explain politely why you must decline."
      ),
      examples: [
        { t: "이 조건이라면 저희는 손해를 볼 수밖에 없습니다.", vi: "Với điều kiện này thì bên chúng tôi buộc phải chịu thiệt." },
        { t: "원자재 가격이 오르면 제품 가격도 오를 수밖에 없습니다.", vi: "Giá nguyên liệu tăng thì giá sản phẩm cũng không thể không tăng." },
        { t: "협상에서는 양쪽 모두 조금씩 양보하기 마련입니다.", vi: "Trong đàm phán thì hai bên vốn dĩ đều nhượng bộ một chút." },
        { t: "일이 급하면 실수가 생기기 마련입니다.", vi: "Công việc gấp thì thường sẽ có sai sót." },
        { t: "입장 차이가 크다 보니 합의가 늦어질 수밖에 없었습니다.", vi: "Vì khác biệt lập trường lớn nên việc thoả thuận buộc phải chậm lại." },
      ],
      quiz: [
        fill("조건이 나쁘면 거절할 ___ 없습니다.", "수밖에", ["수밖에", "것밖에", "줄밖에"], ["~(으)ㄹ 수밖에 없다.", "~(으)ㄹ 수밖에 없다."]),
        fill("사람은 누구나 실수하___ 마련이다.", "기", ["기", "게", "는"]),
        mc(["Chọn câu nói \"vì lợi ích tụt nên buộc phải từ chối\".", "Choose: \"profit dropped so we have no choice but to decline\"."], ["이익이 줄어서 거절할 수밖에 없었습니다.", "이익이 줄어서 거절하기 마련이었습니다.", "이익이 줄어서 거절하자고 마련했습니다."], 0),
        order(["양쪽이", "조금씩", "양보하기", "마련입니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: đàm phán với đối tác", "Listening: negotiating with a partner"),
    body: {
      dialog: [
        { who: "A", t: "저희는 납품 가격을 오 퍼센트 낮춰 주셨으면 합니다.", vi: "Chúng tôi mong quý công ty giảm giá giao hàng năm phần trăm." },
        { who: "B", t: "죄송하지만 원자재 값이 올라서 가격을 낮출 수는 없습니다.", vi: "Xin lỗi nhưng giá nguyên liệu tăng nên chúng tôi không thể giảm giá." },
        { who: "A", t: "그렇다면 저희도 다른 업체를 알아볼 수밖에 없겠네요.", vi: "Vậy thì chúng tôi cũng chỉ còn cách tìm nhà cung cấp khác." },
        { who: "B", t: "잠시만요. 협상이 결렬되는 건 양쪽 모두에게 손해입니다.", vi: "Khoan đã. Đàm phán đổ vỡ là thiệt cho cả hai bên." },
        { who: "A", t: "맞아요. 그럼 주문량을 늘리면 가격을 조정해 주실 수 있나요?", vi: "Đúng vậy. Vậy nếu tăng số lượng đặt hàng thì có điều chỉnh giá được không?" },
        { who: "B", t: "주문량이 늘면 단가는 내려가기 마련이니, 삼 퍼센트까지는 양보하겠습니다.", vi: "Số lượng tăng thì đơn giá vốn sẽ giảm, nên chúng tôi nhượng bộ đến ba phần trăm." },
        { who: "A", t: "좋습니다. 그 조건으로 합의하겠습니다.", vi: "Được. Chúng tôi sẽ thoả thuận với điều kiện đó." },
        { who: "B", t: "감사합니다. 계약서는 내일 보내 드리겠습니다.", vi: "Cảm ơn. Chúng tôi sẽ gửi hợp đồng vào ngày mai." },
      ],
      quiz: [
        mc(["Bên A ban đầu yêu cầu điều gì?", "What did A first ask for?"], ["Giảm giá năm phần trăm", "Giao hàng sớm hơn", "Tăng số lượng"], 0),
        mc(["Cuối cùng bên B nhượng bộ bao nhiêu?", "How much did B finally concede?"], ["Ba phần trăm", "Năm phần trăm", "Không nhượng bộ"], 0),
        listen("협상이 결렬되는 건 양쪽 모두에게 손해입니다.", ["협상이 결렬되는 건 양쪽 모두에게 손해입니다.", "협상이 성공하는 건 양쪽 모두에게 이익입니다.", "협상이 결렬되는 건 저희에게만 손해입니다."], 0),
        mc(["Vì sao bên B ban đầu từ chối?", "Why did B refuse at first?"], ["Giá nguyên liệu tăng", "Thiếu nhân viên", "Hợp đồng hết hạn"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: đàm phán một điều kiện", "Talk to the AI teacher: negotiate a condition"),
    body: {
      goal: L("Thương lượng một điều kiện (giá, thời hạn, lương) và giải thích lý do bằng ~(으)ㄹ 수밖에 없다, ~기 마련이다.", "Negotiate a condition (price, deadline, salary) and explain your reasons with ~(으)ㄹ 수밖에 없다 and ~기 마련이다."),
      mustUse: ["수밖에 없", "기 마련", "양보", "제안"],
      opener: { t: "안녕하세요. 오늘은 계약 조건에 대해 이야기해 볼까요? 먼저 제안해 주세요.", vi: "Xin chào. Hôm nay ta bàn về điều kiện hợp đồng nhé? Bạn đề xuất trước đi." },
      persona: "new-friend",
      sit: "meeting",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Lịch sự, nhượng bộ hợp lý, dùng đúng ~(으)ㄹ 수밖에 없다", "Polite, reasonable concessions, correct ~(으)ㄹ 수밖에 없다"]),
    },
  },
  task: {
    title: L("Bài tập: viết thư thương lượng", "Task: write a negotiation message"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu cho đối tác: nêu đề xuất, giải thích vì sao bên em buộc phải (~(으)ㄹ 수밖에 없다) và nhắc quy luật chung (~기 마련이다), rồi đề nghị nhượng bộ.", "Write 4 to 5 sentences to a partner: make a proposal, explain why you have no choice (~(으)ㄹ 수밖에 없다), cite a general rule (~기 마련이다), then offer a concession."),
      model: { t: "저희는 납기를 일주일 늦추자고 제안드립니다. 원자재 공급이 늦어져서 일정이 밀릴 수밖에 없었습니다. 큰 주문일수록 준비 기간이 길어지기 마련입니다. 대신 저희가 운송비를 부담하는 것으로 양보하겠습니다.", vi: "Chúng tôi đề xuất lùi thời hạn giao hàng một tuần. Do cung ứng nguyên liệu chậm nên tiến độ buộc phải lùi. Đơn càng lớn thì thời gian chuẩn bị vốn càng dài. Đổi lại, chúng tôi nhượng bộ bằng cách chịu phí vận chuyển." },
      rubric: R(["Văn phong lịch sự, mạch lạc", "Polite, coherent style"], ["Dùng ~(으)ㄹ 수밖에 없다 và ~기 마련이다 đúng", "Uses ~(으)ㄹ 수밖에 없다 and ~기 마련이다 correctly"]),
    },
  },
  test: [
    mc(["\"협상\" nghĩa là gì?", "What does 협상 mean?"], ["Đàm phán", "Thoả hiệp", "Thiệt hại"], 0),
    mc(["\"양보하다\" nghĩa là gì?", "What does 양보하다 mean?"], ["Nhượng bộ", "Thuyết phục", "Đề xuất"], 0),
    mc(["\"결렬되다\" nghĩa là gì?", "What does 결렬되다 mean?"], ["Đổ vỡ (đàm phán)", "Thoả thuận", "Chấp nhận"], 0),
    mc(["\"입장\" nghĩa là gì?", "What does 입장 mean?"], ["Lập trường", "Lợi ích", "Điều kiện"], 0),
    fill("비가 많이 오면 길이 막힐 ___ 없다.", "수밖에", ["수밖에", "것밖에", "줄밖에"]),
    fill("젊을 때는 누구나 고민이 많기 ___이다.", "마련", ["마련", "수밖에", "나름"]),
    fill("시간이 없어서 포기할 수밖에 ___.", "없었다", ["없었다", "있었다", "안 했다"]),
    fill("노력하면 좋은 결과가 나오___ 마련이다.", "기", ["기", "게", "는"]),
    order(["가격이", "오르면", "구매가", "줄", "수밖에", "없다."]),
    order(["욕심을", "부리면", "손해를", "보기", "마련이다."]),
    listen("이 조건이라면 저희는 손해를 볼 수밖에 없습니다.", ["이 조건이라면 저희는 손해를 볼 수밖에 없습니다.", "이 조건이라면 저희는 이익을 볼 수밖에 없습니다.", "이 조건이라도 저희는 손해를 보지 않습니다."], 0),
    listen("협상에서는 양쪽 모두 조금씩 양보하기 마련입니다.", ["협상에서는 양쪽 모두 조금씩 양보하기 마련입니다.", "협상에서는 한쪽만 모두 양보하기 마련입니다.", "협상에서는 양쪽 모두 조금씩 거절하기 마련입니다."], 0),
  ],
});
