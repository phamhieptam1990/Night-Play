/* TOPIK 5: TOPIK II 읽기 (đề tự soạn): ý chính, từ nối, suy luận từ bài đọc */
const { L, mc, fill, order, listen, unit, R_ASK } = require("./k");
module.exports = unit(5, {
  title: L("TOPIK II 읽기: ý chính và suy luận (chờ người bản ngữ duyệt)", "TOPIK II reading: main idea and inference (awaiting native-speaker review)"),
  cando: {
    vi: ["Tìm ý chính của đoạn văn, bỏ qua chi tiết phụ", "Chọn từ nối đúng cho chỗ trống (따라서, 그러나, 반면에...)", "Suy ra điều bài đọc không nói thẳng bằng ~는 것으로 보이다"],
    en: ["I can find the main idea and skip minor details", "I can choose the right connector for a blank (따라서, 그러나, 반면에...)", "I can infer unstated points with ~는 것으로 보이다"],
  },
  vocab: {
    title: L("Từ vựng: từ nối và từ chỉ lập luận", "Vocabulary: connectors and argument words"),
    words: [
      { t: "따라서", vi: "do đó, vì vậy", ipa: "ttaraseo", ex: "비용이 크게 올랐다. 따라서 가격을 높일 수밖에 없다.", exVi: "Chi phí tăng mạnh. Do đó buộc phải tăng giá." },
      { t: "그러나", vi: "tuy nhiên", ipa: "geureona", ex: "계획은 좋았다. 그러나 실행이 어려웠다.", exVi: "Kế hoạch tốt. Tuy nhiên thực hiện khó." },
      { t: "반면에", vi: "mặt khác, ngược lại", ipa: "banmyeone", ex: "도시는 시끄럽다. 반면에 시골은 조용하다.", exVi: "Thành phố ồn. Ngược lại nông thôn yên tĩnh." },
      { t: "오히려", vi: "trái lại, thay vào đó", ipa: "ohiryeo", ex: "약을 먹었는데 오히려 더 아팠다.", exVi: "Uống thuốc rồi mà trái lại còn đau hơn." },
      { t: "결국", vi: "rốt cuộc", ipa: "gyeolguk", ex: "오래 고민했지만 결국 포기했다.", exVi: "Đã suy nghĩ lâu nhưng cuối cùng bỏ cuộc." },
      { t: "즉", vi: "tức là", ipa: "jeuk", ex: "그는 삼촌, 즉 아버지의 동생이다.", exVi: "Ông ấy là chú, tức là em của bố." },
      { t: "게다가", vi: "hơn nữa", ipa: "gedaga", ex: "방이 넓다. 게다가 가격도 싸다.", exVi: "Phòng rộng. Hơn nữa giá cũng rẻ." },
      { t: "예를 들어", vi: "ví dụ", ipa: "yereul deureo", ex: "예를 들어 사과나 배는 가을에 많이 나온다.", exVi: "Ví dụ táo hay lê ra nhiều vào mùa thu." },
      { t: "비록", vi: "mặc dù (đi với ~지만, ~더라도)", ipa: "birok", ex: "비록 작지만 이 방법은 효과가 있다.", exVi: "Tuy nhỏ nhưng cách này có hiệu quả." },
      { t: "원인", vi: "nguyên nhân", ipa: "wonin", ex: "사고의 원인을 조사하고 있다.", exVi: "Đang điều tra nguyên nhân tai nạn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: nêu nguyên nhân và suy luận", "Grammar: causes and inference"),
    body: {
      point: L("Nêu nguyên nhân và suy luận: ~기 때문이다, ~는 것으로 보인다, ~(으)ㄹ 수밖에 없다", "Causes and inference: ~기 때문이다, ~는 것으로 보인다, ~(으)ㄹ 수밖에 없다"),
      rule: L(
        "Bài đọc TOPIK II dùng văn viết (한다체). ~기 때문이다 = \"là vì\" (kết quả đứng trước, nguyên nhân sau: 늦었다. 길이 막혔기 때문이다). " +
        "~는 것으로 보인다 / ~(으)ㄴ 것 같다 = có vẻ là (tác giả suy đoán, không khẳng định). ~(으)ㄹ 수밖에 없다 = chỉ còn cách / không thể khác. " +
        "Cách làm ý chính: đọc câu đầu và câu cuối đoạn, tìm câu có ~는 것이 중요하다 / ~어야 한다; đáp án đúng thường khái quát hơn ví dụ.",
        "TOPIK II reading uses written style (한다체). ~기 때문이다 = \"it is because\" (result first, cause after: 늦었다. 길이 막혔기 때문이다). " +
        "~는 것으로 보인다 / ~(으)ㄴ 것 같다 = it seems (the writer infers, not asserts). ~(으)ㄹ 수밖에 없다 = no choice but to. " +
        "For main ideas: read the first and last sentence, look for ~는 것이 중요하다 / ~어야 한다; the right option is usually broader than the examples."
      ),
      examples: [
        { t: "사람들이 줄었다. 가격이 올랐기 때문이다.", vi: "Người ít đi. Là vì giá tăng." },
        { t: "이번 정책은 효과가 있는 것으로 보인다.", vi: "Chính sách lần này có vẻ có hiệu quả." },
        { t: "비가 계속 오니 행사를 미룰 수밖에 없다.", vi: "Mưa mãi nên chỉ còn cách hoãn sự kiện." },
        { t: "원인을 모르기 때문에 해결하기 어렵다.", vi: "Vì chưa biết nguyên nhân nên khó giải quyết." },
        { t: "사용자가 늘어난 것으로 보아 인기가 많은 듯하다.", vi: "Nhìn người dùng tăng thì có vẻ được ưa chuộng." },
      ],
      quiz: [
        fill("약속에 늦었다. 길이 막혔기 ___.", "때문이다", ["때문이다", "때문에", "수밖에"], ["Câu kết luận bằng ~기 때문이다.", "The sentence ends with ~기 때문이다."]),
        mc(["Tác giả nói \"~는 것으로 보인다\" nghĩa là gì?", "What does the writer mean by \"~는 것으로 보인다\"?"], ["Suy đoán, chưa chắc chắn", "Khẳng định tuyệt đối", "Phủ nhận"], 0),
        fill("시간이 없어서 포기할 ___ 없다.", "수밖에", ["수밖에", "것으로", "때문에"]),
        order(["가격이", "올랐기", "때문이다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về một bài báo", "Listening: discussing a newspaper article"),
    body: {
      dialog: [
        { who: "A", t: "어제 신문에서 읽었는데 요즘 책을 읽는 사람이 줄었대요.", vi: "Hôm qua mình đọc báo thấy dạo này người đọc sách giảm." },
        { who: "B", t: "그래요? 원인이 뭐라고 해요?", vi: "Vậy à? Báo nói nguyên nhân là gì?" },
        { who: "A", t: "스마트폰으로 영상을 보는 시간이 늘었기 때문이라고 해요.", vi: "Họ nói vì thời gian xem video trên điện thoại tăng." },
        { who: "B", t: "그러나 전자책을 읽는 사람은 오히려 늘었대요.", vi: "Nhưng nghe nói số người đọc sách điện tử trái lại còn tăng." },
        { who: "A", t: "맞아요. 즉 책을 읽는 방법이 바뀐 것으로 보인다고 했어요.", vi: "Đúng. Tức là cách đọc sách đã thay đổi, báo nói vậy." },
        { who: "B", t: "그럼 도서관도 달라질 수밖에 없겠네요.", vi: "Vậy thư viện cũng buộc phải thay đổi nhỉ." },
        { who: "A", t: "게다가 새로 생기는 도서관은 영상 자료도 빌려준대요.", vi: "Hơn nữa thư viện mới còn cho mượn cả tư liệu video." },
        { who: "B", t: "저도 이번 주말에 한번 가 봐야겠어요.", vi: "Cuối tuần này mình cũng phải đến thử." },
      ],
      quiz: [
        mc(["Bài báo nói người đọc sách giảm vì sao?", "Why did book reading drop, according to the article?"], ["Xem video trên điện thoại nhiều hơn", "Sách đắt lên", "Thư viện đóng cửa"], 0),
        mc(["Điều gì đã tăng?", "What increased?"], ["Số người đọc sách điện tử", "Số hiệu sách", "Giá sách"], 0),
        mc(["Ý chính của bài báo?", "Main idea of the article?"], ["Cách đọc sách đang thay đổi", "Không ai đọc sách nữa", "Sách giấy sẽ rẻ hơn"], 0),
        listen("오히려 전자책을 읽는 사람이 늘었어요.", ["오히려 전자책을 읽는 사람이 늘었어요.", "오히려 전자책을 읽는 사람이 줄었어요.", "결국 전자책을 읽는 사람이 늘었어요."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về một bài báo", "Talk to the AI teacher: discuss an article"),
    body: {
      goal: L("Kể ý chính một bài viết quen thuộc: nêu nguyên nhân bằng ~기 때문이다, suy đoán bằng ~는 것으로 보인다, nối ý bằng 그러나 / 따라서.", "Retell the main idea of a familiar article: cause with ~기 때문이다, inference with ~는 것으로 보인다, linking with 그러나 / 따라서."),
      mustUse: ["때문", "그러나", "따라서", "보인다"],
      opener: { t: "요즘 읽은 기사나 글이 있어요? 어떤 내용이었는지 말해 주세요.", vi: "Dạo này bạn có đọc bài báo hay bài viết nào không? Hãy kể nội dung." },
      persona: "new-friend",
      sit: "colleague",
      rubric: R_ASK(["Nêu rõ ý chính, nguyên nhân và suy luận", "States the main idea, the cause and an inference clearly"]),
    },
  },
  task: {
    title: L("Bài tập: tóm tắt ý chính trong ba câu", "Task: summarise the main idea in three sentences"),
    body: {
      kind: "speak",
      prompt: L("Em đọc đoạn: \"Ngày càng nhiều người đi làm bằng xe đạp. Vì xe đạp rẻ, tốt cho sức khoẻ và không gây khói bụi. Tuy nhiên đường dành cho xe đạp còn ít.\" Nói 3 câu tóm tắt ý chính.", "You read: \"More people commute by bike. It is cheap, healthy and clean. However there are few bike lanes.\" Say a 3-sentence summary of the main idea."),
      model: { t: "요즘 자전거로 출근하는 사람이 늘었어요. 자전거는 싸고 건강에 좋기 때문이에요. 그러나 자전거 길이 부족하니까 앞으로 더 만들어야 하는 것으로 보여요.", vi: "Dạo này người đi làm bằng xe đạp tăng. Vì xe đạp rẻ và tốt cho sức khoẻ. Tuy nhiên làn xe đạp thiếu nên có vẻ cần làm thêm." },
      rubric: R_ASK(["Nêu đúng ý chính, không sa vào chi tiết", "States the main idea without drifting into details"]),
    },
  },
  test: [
    mc(["\"따라서\" gần nghĩa với từ nào?", "Which is closest to 따라서?"], ["그러므로 (do đó)", "그러나", "반면에"], 0),
    mc(["\"반면에\" dùng khi nào?", "When do you use 반면에?"], ["So sánh hai điều trái ngược", "Nêu nguyên nhân", "Đưa ví dụ"], 0),
    mc(["\"즉\" nghĩa là gì?", "What does 즉 mean?"], ["Tức là", "Mặc dù", "Cuối cùng"], 0),
    mc(["Điền từ nối: \"가격이 싸다. ___ 품질도 좋다.\"", "Choose the connector: \"가격이 싸다. ___ 품질도 좋다.\""], ["게다가", "그러나", "비록"], 0),
    mc(["Điền từ nối: \"열심히 준비했다. ___ 결과는 좋지 않았다.\"", "Choose the connector: \"열심히 준비했다. ___ 결과는 좋지 않았다.\""], ["그러나", "따라서", "즉"], 0),
    mc(["Đoạn: \"책값이 올랐다. 사람들이 책을 덜 산다.\" Câu nào là ý chính?", "Text: \"책값이 올랐다. 사람들이 책을 덜 산다.\" Main idea?"], ["Giá sách tăng làm người mua sách giảm", "Sách đang rẻ đi", "Mọi người thích đọc sách"], 0),
    fill("길이 막혀서 늦었다. 사고가 났기 ___.", "때문이다", ["때문이다", "수밖에", "것으로"]),
    fill("이 방법은 효과가 있는 ___ 보인다.", "것으로", ["것으로", "수밖에", "때문에"]),
    fill("날씨가 나빠서 취소할 ___ 없었다.", "수밖에", ["수밖에", "것으로", "때문이"]),
    order(["도시는", "시끄럽다.", "반면에", "시골은", "조용하다."]),
    listen("사고의 원인을 조사하고 있다.", ["사고의 원인을 조사하고 있다.", "사고의 결과를 발표하고 있다.", "사고의 원인을 지적하고 있다."], 0),
    listen("계획은 좋았다. 그러나 실행이 어려웠다.", ["계획은 좋았다. 그러나 실행이 어려웠다.", "계획은 어려웠다. 따라서 실행이 좋았다.", "계획은 좋았다. 게다가 실행도 쉬웠다."], 0),
  ],
});
