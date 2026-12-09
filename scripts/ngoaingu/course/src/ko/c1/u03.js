/* Chương 3: Bài nghị luận và chuyên mục (~(으)ㄹ지라도, ~는 반면, ~(으)ㄴ/는 만큼: lập luận văn viết) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(3, {
  title: L("Bài nghị luận và chuyên mục", "Essays and opinion columns"),
  cando: {
    vi: ["Nhượng bộ rồi phản biện bằng ~(으)ㄹ지라도", "Đối chiếu hai mặt bằng ~는 반면", "Nêu lý do và hệ quả bằng ~(으)ㄴ/는 만큼 trong bài nghị luận"],
    en: ["I can concede and rebut with ~(으)ㄹ지라도", "I can contrast two sides with ~는 반면", "I can give grounds and consequences with ~(으)ㄴ/는 만큼 in an essay"],
  },
  vocab: {
    title: L("Từ vựng: nghị luận và chuyên mục", "Vocabulary: essays and columns"),
    words: [
      { t: "주장", vi: "luận điểm, lập trường", ipa: "jujang", ex: "글쓴이의 주장이 분명하게 드러나 있습니다.", exVi: "Luận điểm của người viết được thể hiện rõ ràng." },
      { t: "근거", vi: "căn cứ, luận cứ", ipa: "geungeo", ex: "주장을 뒷받침할 근거가 부족합니다.", exVi: "Còn thiếu luận cứ để hỗ trợ cho luận điểm." },
      { t: "반론", vi: "phản biện", ipa: "ballon", ex: "예상되는 반론에 미리 답해 두어야 합니다.", exVi: "Cần trả lời trước những phản biện có thể xảy ra." },
      { t: "시사점", vi: "gợi ý rút ra, hàm ý", ipa: "sisajeom", ex: "이 연구는 교육 정책에 중요한 시사점을 준다.", exVi: "Nghiên cứu này mang lại hàm ý quan trọng cho chính sách giáo dục." },
      { t: "양극화", vi: "phân cực", ipa: "yanggeukwa", ex: "소득 양극화가 갈수록 심해지고 있다.", exVi: "Sự phân cực thu nhập ngày càng nghiêm trọng." },
      { t: "우려", vi: "mối lo ngại", ipa: "uryeo", ex: "전문가들은 부작용에 대한 우려를 나타냈다.", exVi: "Các chuyên gia bày tỏ lo ngại về tác dụng phụ." },
      { t: "바람직하다", vi: "đáng mong muốn, nên làm", ipa: "baramjikada", ex: "정책을 정하기 전에 의견을 모으는 것이 바람직하다.", exVi: "Trước khi quyết định chính sách thì nên lấy ý kiến." },
      { t: "책임을 지다", vi: "chịu trách nhiệm", ipa: "chaegimeul jida", ex: "결과에 대해서는 결정한 사람이 책임을 져야 한다.", exVi: "Người quyết định phải chịu trách nhiệm về kết quả." },
      { t: "촉구하다", vi: "kêu gọi, thúc giục", ipa: "chokguhada", ex: "시민 단체는 정부의 대책 마련을 촉구했다.", exVi: "Tổ chức dân sự kêu gọi chính phủ đưa ra đối sách." },
      { t: "역설적", vi: "nghịch lý", ipa: "yeokseoljeok", ex: "편리해질수록 사람들이 더 바빠지는 것은 역설적이다.", exVi: "Càng tiện lợi thì con người càng bận rộn hơn, thật nghịch lý." },
      { t: "비판하다", vi: "phê phán", ipa: "bipanhada", ex: "일부 언론은 이번 결정을 강하게 비판했다.", exVi: "Một số báo phê phán mạnh quyết định lần này." },
      { t: "균형", vi: "cân bằng", ipa: "gyunhyeong", ex: "성장과 환경 사이에서 균형을 찾아야 한다.", exVi: "Phải tìm sự cân bằng giữa tăng trưởng và môi trường." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ지라도 / ~는 반면 / ~(으)ㄴ/는 만큼", "Grammar: ~(으)ㄹ지라도 / ~는 반면 / ~(으)ㄴ/는 만큼"),
    body: {
      point: L("Ba mẫu lập luận trong văn viết: nhượng bộ, đối chiếu và nguyên nhân tương xứng", "Three argument patterns in writing: concession, contrast and proportionate cause"),
      rule: L(
        "~(으)ㄹ지라도: \"dù có ~ đi nữa\", nhượng bộ một giả định rồi khẳng định điều ngược lại, vế sau không dùng thì quá khứ: 비용이 많이 들지라도 이 사업은 필요하다. " +
        "~는 반면(에) (V), ~(으)ㄴ 반면(에) (A): \"mặt khác, trái lại\", đối chiếu hai mặt: 편리한 반면 위험도 크다. " +
        "~(으)ㄴ/는 만큼: \"vì ~ nên (tương xứng)\" hoặc \"tương xứng với ~\": 책임이 큰 만큼 신중해야 한다. Dạng 만큼 chỉ mức độ tương xứng, trang trọng hơn ~기 때문에; N + 만큼 nghĩa là \"bằng như N\".",
        "~(으)ㄹ지라도: \"even if ~\", concedes a supposition and asserts the opposite; the main clause does not take the past: 비용이 많이 들지라도 이 사업은 필요하다. " +
        "~는 반면(에) (V), ~(으)ㄴ 반면(에) (A): \"on the other hand\", contrasts two sides. " +
        "~(으)ㄴ/는 만큼: \"since ~, (and accordingly)\" or \"in proportion to ~\": 책임이 큰 만큼 신중해야 한다. More formal than ~기 때문에; N + 만큼 means \"as much as N\"."
      ),
      examples: [
        { t: "결과가 좋지 않을지라도 이 시도는 의미가 있다.", vi: "Dù kết quả không tốt đi nữa thì lần thử này vẫn có ý nghĩa." },
        { t: "기술은 삶을 편리하게 하는 반면 사람 사이의 거리를 멀어지게 한다.", vi: "Công nghệ làm cuộc sống tiện lợi, mặt khác lại làm khoảng cách giữa con người xa hơn." },
        { t: "영향이 큰 만큼 정책은 신중하게 결정해야 한다.", vi: "Vì ảnh hưởng lớn nên chính sách phải được quyết định thận trọng." },
        { t: "일자리는 늘어난 반면 임금은 거의 오르지 않았다.", vi: "Việc làm tăng, nhưng ngược lại lương hầu như không tăng." },
        { t: "비판을 받을지라도 원칙은 지켜야 한다.", vi: "Dù có bị phê phán thì vẫn phải giữ nguyên tắc." },
      ],
      quiz: [
        fill("반대가 ___ 이 정책은 필요하다.", "있을지라도", ["있을지라도", "있어서", "있으니까"], ["~(으)ㄹ지라도: dù có ~ đi nữa.", "~(으)ㄹ지라도: even if ~."]),
        fill("이 제도는 효과가 큰 ___ 비용도 많이 든다.", "반면", ["반면", "만큼", "때문"]),
        mc(["Chọn câu có nghĩa \"vì trách nhiệm lớn nên phải thận trọng\".", "Choose: \"since the responsibility is great, one must be careful\"."], ["책임이 큰 만큼 신중해야 한다.", "책임이 큰 반면 신중해야 한다.", "책임이 클지라도 신중했다."], 0),
        order(["실패할지라도", "도전할", "가치는", "충분하다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: thảo luận về một bài chuyên mục", "Listening: discussing an opinion column"),
    body: {
      dialog: [
        { who: "A", t: "오늘 신문 칼럼 읽어 보셨어요? 원격 근무에 대한 글이었어요.", vi: "Bạn đã đọc chuyên mục báo hôm nay chưa? Là bài về làm việc từ xa." },
        { who: "B", t: "네, 필자는 효율이 오르는 반면 소통이 줄어든다고 주장하더군요.", vi: "Có, tác giả khẳng định hiệu quả tăng nhưng giao tiếp lại giảm." },
        { who: "A", t: "저도 그 점에는 동의해요. 그런데 근거가 좀 약하지 않았어요?", vi: "Mình cũng đồng ý điểm đó. Nhưng luận cứ có hơi yếu không?" },
        { who: "B", t: "그렇긴 해도, 필자는 한계가 있을지라도 제도를 유지해야 한다고 했어요.", vi: "Đúng là vậy, nhưng tác giả nói dù có hạn chế vẫn nên duy trì chế độ này." },
        { who: "A", t: "저는 직원들이 불안해하는 만큼 회사가 대책을 마련해야 한다고 봐요.", vi: "Mình thấy vì nhân viên lo lắng nên công ty phải đưa ra đối sách." },
        { who: "B", t: "맞아요. 균형을 찾는 게 바람직하다는 결론이 인상적이었어요.", vi: "Đúng vậy. Kết luận rằng nên tìm sự cân bằng thật ấn tượng." },
        { who: "A", t: "다음에는 반론도 같이 소개했으면 좋겠어요.", vi: "Lần sau mình mong tác giả giới thiệu cả phản biện." },
        { who: "B", t: "저도 그렇게 생각해요.", vi: "Mình cũng nghĩ vậy." },
      ],
      quiz: [
        mc(["Bài chuyên mục nói về chủ đề gì?", "What is the column about?"], ["Làm việc từ xa", "Giáo dục đại học", "Giá nhà"], 0),
        mc(["Theo tác giả, làm việc từ xa có mặt trái nào?", "What downside does the author mention?"], ["Giao tiếp giảm", "Lương giảm", "Thời gian tăng ca"], 0),
        listen("필자는 한계가 있을지라도 제도를 유지해야 한다고 했어요.", ["필자는 한계가 있을지라도 제도를 유지해야 한다고 했어요.", "필자는 한계가 있어서 제도를 없애야 한다고 했어요.", "필자는 효과가 있을지라도 제도를 바꿔야 한다고 했어요."], 0),
        mc(["Người A mong điều gì ở lần sau?", "What does A hope for next time?"], ["Giới thiệu cả phản biện", "Bài ngắn hơn", "Nhiều ảnh hơn"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về một vấn đề xã hội", "Talk to the AI teacher: discuss a social issue"),
    body: {
      goal: L("Nêu ý kiến về một vấn đề xã hội, nhượng bộ và đối chiếu bằng ~(으)ㄹ지라도 và ~는 반면.", "Give your view on a social issue, conceding and contrasting with ~(으)ㄹ지라도 and ~는 반면."),
      mustUse: ["을지라도", "는 반면", "만큼", "바람직"],
      opener: { t: "안녕하세요. 요즘 원격 근무가 늘고 있는데, 어떻게 생각하세요?", vi: "Xin chào. Dạo này làm việc từ xa ngày càng nhiều, bạn nghĩ sao?" },
      persona: "new-friend",
      sit: "debate",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Lập luận có nhượng bộ và đối chiếu", "Argues with concession and contrast"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn nghị luận ngắn", "Task: write a short argumentative paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu nghị luận về một vấn đề em chọn: dùng ~(으)ㄹ지라도, ~는 반면 và ~(으)ㄴ/는 만큼, kết bằng ~는 것이 바람직하다.", "Write 4 to 5 sentences arguing a topic of your choice: use ~(으)ㄹ지라도, ~는 반면 and ~(으)ㄴ/는 만큼, ending with ~는 것이 바람직하다."),
      model: { t: "원격 근무는 업무 효율을 높이는 반면 직원 사이의 소통을 줄인다. 한계가 있을지라도 이 제도는 이미 일상이 된 만큼 쉽게 없앨 수 없다. 따라서 회사는 소통을 늘릴 방법을 함께 마련하는 것이 바람직하다.", vi: "Làm việc từ xa nâng hiệu quả công việc nhưng lại giảm giao tiếp giữa nhân viên. Dù có hạn chế thì chế độ này đã thành thường nhật nên khó bỏ ngay. Vì vậy công ty nên cùng lúc đưa ra cách tăng giao tiếp." },
      rubric: R(["Lập luận mạch lạc, văn phong viết", "Coherent argument in written style"], ["Dùng ~(으)ㄹ지라도/~는 반면/~(으)ㄴ/는 만큼 đúng", "Uses the three patterns correctly"]),
    },
  },
  test: [
    mc(["\"반론\" nghĩa là gì?", "What does 반론 mean?"], ["Phản biện", "Luận cứ", "Mối lo ngại"], 0),
    mc(["\"우려\" nghĩa là gì?", "What does 우려 mean?"], ["Mối lo ngại", "Cân bằng", "Phê phán"], 0),
    mc(["\"촉구하다\" nghĩa là gì?", "What does 촉구하다 mean?"], ["Kêu gọi, thúc giục", "Công bố", "Chịu trách nhiệm"], 0),
    mc(["\"역설적\" nghĩa là gì?", "What does 역설적 mean?"], ["Nghịch lý", "Đáng mong muốn", "Phân cực"], 0),
    fill("힘들___ 포기해서는 안 된다.", "지라도", ["지라도", "으니까", "기 때문에"], ["~(으)ㄹ지라도: dù ~ đi nữa.", "~(으)ㄹ지라도: even if ~."]),
    fill("그는 말은 많은 ___ 행동은 느리다.", "반면", ["반면", "만큼", "대신에는"]),
    fill("영향이 큰 ___ 신중해야 한다.", "만큼", ["만큼", "지라도", "반면"]),
    fill("이 정책은 효과가 ___ 반면 비용이 많이 든다.", "큰", ["큰", "크는", "클"], ["Tính từ + ㄴ 반면: 큰 반면.", "Adjective + ㄴ 반면: 큰 반면."]),
    order(["어렵더라도", "끝까지", "해야", "한다."]),
    order(["성장과", "환경의", "균형을", "찾는", "것이", "바람직하다."]),
    listen("소득 양극화가 갈수록 심해지고 있다.", ["소득 양극화가 갈수록 심해지고 있다.", "소득 양극화가 갈수록 줄어들고 있다.", "소득 격차가 갈수록 심해지고 있다."], 0),
    listen("시민 단체는 정부의 대책 마련을 촉구했다.", ["시민 단체는 정부의 대책 마련을 촉구했다.", "시민 단체는 정부의 대책 마련을 비판했다.", "정부는 시민 단체의 대책 마련을 촉구했다."], 0),
  ],
});
