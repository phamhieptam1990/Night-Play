/* Chương 5: Tranh luận và phản bác (~다고 해서 ~는 것은 아니다: không phải cứ… là…) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(5, {
  title: L("Tranh luận và phản bác", "Debate and rebuttal"),
  cando: {
    vi: ["Phản bác lịch sự mà chắc chắn bằng ~다고 해서 ~는 것은 아니다", "Chỉ ra tiền đề sai, lập luận nhảy cóc hay mâu thuẫn", "Đồng ý một phần rồi đưa ra ý kiến của mình"],
    en: ["I can rebut politely but firmly with ~다고 해서 ~는 것은 아니다", "I can point out a false premise, a leap in logic or a contradiction", "I can concede a point and then give my own view"],
  },
  vocab: {
    title: L("Từ vựng: tranh luận", "Vocabulary: debate"),
    words: [
      { t: "반박", vi: "phản bác", ipa: "banbak", ex: "상대의 주장을 논리적으로 반박했다.", exVi: "Tôi đã phản bác lập luận của đối phương một cách logic." },
      { t: "논거", vi: "luận cứ", ipa: "nongeo", ex: "주장을 뒷받침할 논거가 부족하다.", exVi: "Thiếu luận cứ để chống đỡ cho lập luận." },
      { t: "전제", vi: "tiền đề", ipa: "jeonje", ex: "그 주장은 전제부터 잘못되었다.", exVi: "Lập luận đó sai ngay từ tiền đề." },
      { t: "비약", vi: "bước nhảy (trong lập luận)", ipa: "biyak", ex: "원인에서 결론으로 넘어가는 과정에 비약이 있다.", exVi: "Có bước nhảy cóc trong quá trình đi từ nguyên nhân tới kết luận." },
      { t: "모순", vi: "mâu thuẫn", ipa: "monsun", ex: "앞뒤 말이 모순되지 않도록 주의하세요.", exVi: "Hãy chú ý để lời nói trước sau không mâu thuẫn." },
      { t: "반증", vi: "phản chứng", ipa: "banjeung", ex: "이 통계는 그 가설에 대한 반증이 된다.", exVi: "Thống kê này là phản chứng cho giả thuyết đó." },
      { t: "일리가 있다", vi: "có lý, có phần đúng", ipa: "iriga itda", ex: "그 말도 일리가 있다고 생각합니다.", exVi: "Tôi cho rằng lời đó cũng có phần đúng." },
      { t: "절충", vi: "dung hoà, thoả hiệp", ipa: "jeolchung", ex: "두 의견을 절충한 방안을 제안합니다.", exVi: "Tôi đề xuất phương án dung hoà hai ý kiến." },
      { t: "동의하기 어렵다", vi: "khó đồng tình", ipa: "donguihagi eoryeopda", ex: "그 점에는 동의하기 어렵습니다.", exVi: "Về điểm đó tôi khó đồng tình." },
      { t: "단정", vi: "khẳng định chắc nịch", ipa: "danjeong", ex: "근거 없이 단정 짓는 것은 위험하다.", exVi: "Khẳng định chắc nịch mà không có căn cứ là nguy hiểm." },
      { t: "이견", vi: "ý kiến bất đồng", ipa: "igyeon", ex: "두 사람은 이 문제에 이견을 보였다.", exVi: "Hai người có ý kiến bất đồng về vấn đề này." },
      { t: "쟁론", vi: "tranh biện gay gắt", ipa: "jaengnon", ex: "두 사람은 오랜 쟁론 끝에 합의했다.", exVi: "Hai người đồng thuận sau cuộc tranh biện kéo dài." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~다고 해서 ~는 것은 아니다", "Grammar: ~다고 해서 ~는 것은 아니다"),
    body: {
      point: L("Phản bác kiểu \"không phải cứ… là…\": ~다고 해서 ~는 것은 아니다", "Rebutting with \"just because… doesn't mean…\": ~다고 해서 ~는 것은 아니다"),
      rule: L(
        "V + ㄴ/는다고 해서, A + 다고 해서, N + (이)라고 해서 + ~(으)ㄴ/는 것은 아니다 (~는 것이 아니다, ~는 건 아니다 khi nói). Vế đầu nêu một tiền đề được thừa nhận, vế sau phủ nhận kết luận hiển nhiên mà người ta rút ra từ đó. " +
        "Đây là công cụ phản bác điển hình: 돈이 많다고 해서 행복한 것은 아니다. Thường đi cùng ~(이)라고 해서 모두 ~는 것은 아니다 (không phải tất cả).",
        "V + ㄴ/는다고 해서, A + 다고 해서, N + (이)라고 해서 + ~(으)ㄴ/는 것은 아니다 (spoken: ~는 건 아니다). The first clause grants a premise; the second denies the conclusion people draw from it. " +
        "A classic rebuttal: 돈이 많다고 해서 행복한 것은 아니다."
      ),
      examples: [
        { t: "돈이 많다고 해서 반드시 행복한 것은 아니다.", vi: "Không phải cứ có nhiều tiền là nhất định hạnh phúc." },
        { t: "전문가라고 해서 모든 문제를 아는 것은 아니다.", vi: "Không phải cứ là chuyên gia thì biết hết mọi vấn đề." },
        { t: "다수가 찬성한다고 해서 그 의견이 옳은 것은 아니다.", vi: "Không phải số đông tán thành thì ý kiến đó đúng." },
        { t: "상관관계가 있다고 해서 인과관계가 성립하는 것은 아니다.", vi: "Có tương quan không có nghĩa là thiết lập được quan hệ nhân quả." },
        { t: "비싸다고 해서 품질이 좋은 것은 아니다.", vi: "Đắt không có nghĩa là chất lượng tốt." },
      ],
      quiz: [
        fill("돈이 많다___ 해서 행복한 것은 아니다.", "고", ["고", "는", "서"], ["Tính từ + 다고 해서: 많다고 해서.", "Adjective + 다고 해서: 많다고 해서."]),
        fill("다수가 찬성한다고 해서 옳은 것은 ___.", "아니다", ["아니다", "않다", "없다"]),
        mc(["\"비싸다고 해서 품질이 좋은 것은 아니다\" có nghĩa là gì?", "What does the sentence mean?"], ["Giá cao chưa chắc là chất lượng tốt", "Giá cao thì chất lượng chắc chắn tốt", "Chất lượng tốt nên giá cao"], 0),
        order(["전문가라고", "해서", "모든 것을", "아는", "것은", "아니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một cuộc tranh luận", "Listening: a debate"),
    body: {
      dialog: [
        { who: "A", t: "저는 온라인 수업이 대면 수업보다 효율적이라고 생각합니다.", vi: "Tôi cho rằng lớp học trực tuyến hiệu quả hơn lớp học trực tiếp." },
        { who: "B", t: "일리가 있는 말씀입니다. 하지만 편리하다고 해서 효과적인 것은 아니라고 봅니다.", vi: "Điều anh nói có lý. Nhưng tôi cho rằng tiện lợi không có nghĩa là hiệu quả." },
        { who: "A", t: "성적이 오른 학생이 많다는 통계가 있는데요.", vi: "Có thống kê cho thấy nhiều học sinh tăng điểm." },
        { who: "B", t: "그 통계는 표본이 작아서 단정하기 어렵습니다. 전제 자체에 동의하기 어렵습니다.", vi: "Thống kê đó mẫu nhỏ nên khó khẳng định. Chính tiền đề tôi cũng khó đồng tình." },
        { who: "A", t: "그렇다면 두 방식을 절충하는 건 어떨까요?", vi: "Vậy dung hoà hai cách thì sao?" },
        { who: "B", t: "그 점에는 동의합니다. 병행 수업이 현실적인 대안이겠죠.", vi: "Điểm đó tôi tán thành. Học kết hợp có lẽ là phương án thực tế." },
        { who: "A", t: "좋습니다. 그럼 이 방향으로 정리하겠습니다.", vi: "Tốt. Vậy tôi sẽ tổng kết theo hướng này." },
        { who: "B", t: "감사합니다.", vi: "Cảm ơn anh." },
      ],
      quiz: [
        mc(["B phản bác điều gì?", "What does B rebut?"], ["Tiện lợi nghĩa là hiệu quả", "Học trực tuyến rất rẻ", "Giáo viên chưa đủ giỏi"], 0),
        mc(["B vì sao khó đồng tình với thống kê?", "Why does B find the statistic hard to accept?"], ["Mẫu nhỏ", "Số liệu cũ", "Không có biểu đồ"], 0),
        listen("편리하다고 해서 효과적인 것은 아니라고 봅니다.", ["편리하다고 해서 효과적인 것은 아니라고 봅니다.", "편리하기 때문에 효과적이라고 봅니다.", "편리하다고 해서 효과적인 것이라고 봅니다."], 0),
        mc(["Hai người cuối cùng thống nhất điều gì?", "What do they finally agree on?"], ["Dung hoà hai cách", "Chỉ học trực tuyến", "Chỉ học trực tiếp"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận một đề tài", "Talk to the AI teacher: debate a topic"),
    body: {
      goal: L("Tranh luận với giáo viên AI về một đề tài: đồng ý một phần, rồi phản bác bằng ~다고 해서 ~는 것은 아니다.", "Debate a topic with the AI teacher: concede a point, then rebut with ~다고 해서 ~는 것은 아니다."),
      mustUse: ["다고 해서", "것은 아니다", "일리가 있", "동의하기 어렵"],
      opener: { t: "안녕하세요. 오늘은 토론을 해 봐요. \"유명한 사람의 말은 대체로 옳다\"는 주장에 대해 어떻게 생각하세요?", vi: "Xin chào. Hôm nay mình tranh luận nhé. Bạn nghĩ sao về nhận định \"lời của người nổi tiếng nhìn chung là đúng\"?" },
      persona: "teacher",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Phản bác lịch sự, có lý lẽ", "Polite rebuttal with reasons"]),
    },
  },
  task: {
    title: L("Bài tập: viết một đoạn phản bác", "Task: write a rebuttal paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu phản bác một nhận định phổ biến: thừa nhận phần đúng, rồi dùng ~다고 해서 ~는 것은 아니다.", "Write 4 to 5 sentences rebutting a common claim: grant what is right, then use ~다고 해서 ~는 것은 아니다."),
      model: { t: "많은 사람이 일찍 일어나는 습관이 성공을 가져온다고 주장한다. 그 말에도 일리가 있지만 일찍 일어난다고 해서 누구나 성공하는 것은 아니다. 이 주장은 상관관계를 인과관계로 단정하는 비약이 있다. 따라서 습관의 효과는 개인의 상황에 따라 다르다고 보아야 한다.", vi: "Nhiều người cho rằng thói quen dậy sớm mang lại thành công. Lời đó cũng có phần đúng, nhưng dậy sớm không có nghĩa ai cũng thành công. Lập luận này có bước nhảy khi khẳng định tương quan là nhân quả. Vì vậy phải xem hiệu quả của thói quen tuỳ hoàn cảnh từng người." },
      rubric: R(["Dùng đúng ~다고 해서 ~는 것은 아니다", "Uses ~다고 해서 ~는 것은 아니다 correctly"], ["Lập luận mạch lạc, lịch sự", "Coherent and polite argument"]),
    },
  },
  test: [
    mc(["\"반박\" nghĩa là gì?", "What does 반박 mean?"], ["Phản bác", "Tán thành", "Tóm tắt"], 0),
    mc(["\"전제\" nghĩa là gì?", "What does 전제 mean?"], ["Tiền đề", "Kết luận", "Ví dụ"], 0),
    mc(["\"일리가 있다\" nghĩa là gì?", "What does 일리가 있다 mean?"], ["Có phần đúng", "Hoàn toàn sai", "Rất thú vị"], 0),
    mc(["\"비약\" trong lập luận là gì?", "What is a 비약 in an argument?"], ["Bước nhảy thiếu căn cứ", "Dẫn chứng đầy đủ", "Kết luận cuối"], 0),
    fill("전문가라___ 해서 다 아는 것은 아니다.", "고", ["고", "서", "는"], ["Danh từ + (이)라고 해서: 전문가라고.", "Noun + (이)라고 해서: 전문가라고."]),
    fill("싸다고 해서 품질이 나쁜 것은 ___.", "아니다", ["아니다", "않다", "없다"]),
    fill("그 점에는 동의하기 ___.", "어렵다", ["어렵다", "어렵고", "어려워"], ["Câu kết thúc trang trọng: 어렵다.", "A formal ending: 어렵다."]),
    fill("두 의견을 ___ 방안을 찾아야 한다.", "절충한", ["절충한", "절충해", "절충하면"]),
    order(["비싸다고", "해서", "품질이", "좋은", "것은", "아니다."]),
    order(["그 주장은", "전제부터", "잘못되었다."]),
    listen("다수가 찬성한다고 해서 옳은 것은 아니다.", ["다수가 찬성한다고 해서 옳은 것은 아니다.", "다수가 찬성하기 때문에 옳은 것이다.", "소수가 찬성한다고 해서 옳은 것은 아니다."], 0),
    listen("그 통계는 표본이 작아서 단정하기 어렵다.", ["그 통계는 표본이 작아서 단정하기 어렵다.", "그 통계는 표본이 커서 단정하기 쉽다.", "그 통계는 표본이 작아서 단정하기 쉽다."], 0),
  ],
});
