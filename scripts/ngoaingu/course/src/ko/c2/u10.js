/* Chương 10: Dịch, viết lại và tổng hợp (~다고 해도 과언이 아니다: nói là ... cũng không ngoa) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(10, {
  title: L("Dịch, viết lại và tổng hợp", "Translation, paraphrase and review"),
  cando: {
    vi: ["Phân biệt dịch sát chữ và dịch thoát ý, chọn cách dịch hợp ngữ cảnh", "Viết lại một câu bằng cách diễn đạt khác mà giữ nguyên nghĩa và sắc thái", "Dùng ~다고 해도 과언이 아니다 để khẳng định mạnh mà vẫn trang trọng"],
    en: ["I can tell literal from free translation and choose the one that suits the context", "I can rewrite a sentence in other words while keeping meaning and nuance", "I can use ~다고 해도 과언이 아니다 for a strong yet formal claim"],
  },
  vocab: {
    title: L("Từ vựng: dịch thuật và viết lại", "Vocabulary: translation and paraphrase"),
    words: [
      { t: "번역하다", vi: "dịch (văn bản)", ipa: "beonyeokada", ex: "이 소설을 베트남어로 번역하면 어떤 느낌일까요?", exVi: "Nếu dịch tiểu thuyết này sang tiếng Việt thì cảm giác sẽ thế nào?" },
      { t: "직역", vi: "dịch sát chữ", ipa: "jigyeok", ex: "속담을 직역하면 뜻이 전혀 전달되지 않는다.", exVi: "Nếu dịch sát chữ một câu tục ngữ thì ý nghĩa hoàn toàn không được truyền đạt." },
      { t: "의역", vi: "dịch thoát ý", ipa: "uiyeok", ex: "시를 옮길 때는 의역이 더 자연스러울 때가 많다.", exVi: "Khi chuyển ngữ thơ, dịch thoát ý nhiều khi tự nhiên hơn." },
      { t: "원문", vi: "nguyên văn, bản gốc", ipa: "wonmun", ex: "번역문을 읽다가 의문이 생겨 원문을 찾아보았다.", exVi: "Đọc bản dịch thấy nghi ngờ nên tôi đã tìm xem nguyên văn." },
      { t: "바꿔 쓰다", vi: "viết lại bằng cách diễn đạt khác", ipa: "bakkwo sseuda", ex: "같은 뜻을 다른 표현으로 바꿔 쓰면 문장이 풍부해진다.", exVi: "Viết lại cùng ý bằng cách diễn đạt khác thì câu văn phong phú hơn." },
      { t: "뉘앙스", vi: "sắc thái", ipa: "nwianseu", ex: "두 표현은 뜻은 같지만 뉘앙스가 미묘하게 다르다.", exVi: "Hai cách nói có nghĩa giống nhau nhưng sắc thái khác nhau một cách tinh tế." },
      { t: "문맥", vi: "ngữ cảnh, mạch văn", ipa: "munmaek", ex: "단어의 뜻은 문맥에 따라 달라진다.", exVi: "Nghĩa của từ thay đổi tùy theo ngữ cảnh." },
      { t: "요약하다", vi: "tóm tắt", ipa: "yoyakada", ex: "긴 논문을 세 문장으로 요약하는 것은 쉽지 않다.", exVi: "Tóm tắt một luận văn dài thành ba câu không dễ." },
      { t: "일맥상통하다", vi: "cùng một mạch, tương thông", ipa: "ilmaeksangtonghada", ex: "두 사람의 주장은 겉으로는 달라 보여도 일맥상통하는 데가 있다.", exVi: "Dù bề ngoài khác nhau, lập luận của hai người có chỗ tương thông." },
      { t: "간결하다", vi: "ngắn gọn, súc tích", ipa: "gangyeolhada", ex: "좋은 요약문은 간결하면서도 핵심을 놓치지 않는다.", exVi: "Một bản tóm tắt tốt vừa súc tích vừa không bỏ sót trọng tâm." },
      { t: "풀어 쓰다", vi: "diễn giải ra cho dễ hiểu", ipa: "pureo sseuda", ex: "어려운 한자어를 쉬운 말로 풀어 쓰면 독자가 이해하기 쉽다.", exVi: "Diễn giải từ Hán khó bằng lời dễ thì độc giả dễ hiểu hơn." },
      { t: "어순", vi: "trật tự từ", ipa: "eosun", ex: "한국어와 영어는 어순이 달라서 번역할 때 문장 구조를 바꿔야 한다.", exVi: "Tiếng Hàn và tiếng Anh khác trật tự từ nên khi dịch phải đổi cấu trúc câu." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~다고 해도 과언이 아니다", "Grammar: ~다고 해도 과언이 아니다"),
    body: {
      point: L("Nói là ... cũng không ngoa: ~다고 해도 과언이 아니다", "It is no exaggeration to say ...: ~다고 해도 과언이 아니다"),
      rule: L(
        "V + ㄴ/는다고, A + 다고, N + (이)라고 + 해도 과언이 아니다. Dùng để khẳng định mạnh một nhận định mà người nói cho là xác đáng, vẫn giữ giọng trang trọng nên hay gặp trong bài viết, diễn thuyết (그는 한국 문학 번역의 개척자라고 해도 과언이 아니다). " +
        "Cũng có thể nói ~다고 말해도 과언이 아니다 hoặc ~다고 할 수 있다 (nhẹ hơn). Không dùng để nói điều hiển nhiên là sai, và không dùng cho nhận định mang tính suy đoán yếu; trong văn nói thân mật ít dùng.",
        "V + ㄴ/는다고, A + 다고, N + (이)라고 + 해도 과언이 아니다. It makes a strong claim that the speaker regards as justified, in a formal register, common in writing and speeches. " +
        "You can also say ~다고 말해도 과언이 아니다, or the milder ~다고 할 수 있다. Do not use it for claims you do not really stand behind; it is rare in casual speech."
      ),
      examples: [
        { t: "그는 한국 문학 번역의 개척자라고 해도 과언이 아니다.", vi: "Nói ông ấy là người mở đường của dịch văn học Hàn cũng không ngoa." },
        { t: "번역이 문화 교류의 다리라고 해도 과언이 아니다.", vi: "Nói dịch thuật là cây cầu giao lưu văn hóa cũng không ngoa." },
        { t: "이 번역서가 독자의 삶을 바꿨다고 해도 과언이 아니다.", vi: "Nói bản dịch này đã thay đổi cuộc sống của độc giả cũng không ngoa." },
        { t: "문맥을 읽지 못하면 번역이 불가능하다고 해도 과언이 아니다.", vi: "Nói không đọc được ngữ cảnh thì không thể dịch cũng không ngoa." },
        { t: "요약은 글쓰기의 가장 어려운 기술이라고 해도 과언이 아니다.", vi: "Nói tóm tắt là kỹ thuật khó nhất của viết lách cũng không ngoa." },
      ],
      quiz: [
        fill("그는 우리 시대 최고의 번역가라고 ___ 과언이 아니다.", "해도", ["해도", "하면", "했다"], ["Cấu trúc cố định: ~다고 해도 과언이 아니다.", "Fixed pattern: ~다고 해도 과언이 아니다."]),
        fill("이 작품이 현대 문학의 출발점이라고 해도 ___.", "과언이 아니다", ["과언이 아니다", "과언이다", "과언이 없다"], ["Phủ định bằng 아니다: 과언이 아니다.", "Negation uses 아니다: 과언이 아니다."]),
        mc(["\"의역\" khác \"직역\" ở điểm nào?", "How does 의역 differ from 직역?"], ["Dịch thoát ý, không bám từng chữ", "Dịch từng chữ một", "Chỉ tóm tắt nội dung"], 0),
        order(["번역가의", "역할이", "크다고", "해도", "과언이 아니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về bản dịch", "Listening: discussing a translation"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 이번에 번역하신 소설이 호평을 받고 있다면서요?", vi: "Ji-eun, nghe nói cuốn tiểu thuyết bạn dịch lần này đang được khen nhiều?" },
        { who: "B", t: "네, 다행히 독자들이 자연스럽다고 해 주셔서 기뻐요.", vi: "Vâng, may là độc giả nói bản dịch tự nhiên nên mình rất vui." },
        { who: "A", t: "원문에 속담이 많았을 텐데 어떻게 옮기셨어요?", vi: "Nguyên văn chắc có nhiều tục ngữ, bạn đã chuyển ngữ thế nào?" },
        { who: "B", t: "직역하면 뜻이 전달되지 않아서 대부분 의역했어요.", vi: "Dịch sát chữ thì ý không truyền đạt được nên mình phần lớn dịch thoát ý." },
        { who: "A", t: "뉘앙스를 살리는 게 가장 어렵지 않나요?", vi: "Giữ được sắc thái chắc là khó nhất phải không?" },
        { who: "B", t: "맞아요. 문맥을 이해하는 것이 번역의 절반이라고 해도 과언이 아니에요.", vi: "Đúng vậy. Nói hiểu ngữ cảnh là một nửa việc dịch cũng không ngoa." },
        { who: "A", t: "다음 작품도 기대할게요.", vi: "Mình mong chờ tác phẩm tiếp theo của bạn." },
        { who: "B", t: "감사합니다. 열심히 하겠습니다.", vi: "Cảm ơn bạn. Mình sẽ cố gắng." },
      ],
      quiz: [
        mc(["Ji-eun nhận được phản hồi thế nào?", "What feedback did Ji-eun get?"], ["Bản dịch được khen là tự nhiên", "Bản dịch bị chê là cứng nhắc", "Chưa có ai đọc"], 0),
        mc(["Chị ấy dịch tục ngữ thế nào?", "How did she translate the proverbs?"], ["Phần lớn dịch thoát ý", "Dịch sát từng chữ", "Bỏ hết tục ngữ"], 0),
        listen("문맥을 이해하는 것이 번역의 절반이라고 해도 과언이 아니에요.", ["문맥을 이해하는 것이 번역의 절반이라고 해도 과언이 아니에요.", "문맥을 이해하는 것이 번역의 전부라고 해도 과언이 아니에요.", "문맥을 이해하는 것이 번역의 절반이라고 해도 과언이에요."], 0),
        mc(["Theo chị ấy, điều gì quan trọng nhất khi dịch?", "What matters most in translation, according to her?"], ["Hiểu ngữ cảnh", "Dịch thật nhanh", "Dùng từ khó"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: dịch và viết lại", "Talk to the AI teacher: translate and paraphrase"),
    body: {
      goal: L("Cùng thảo luận một câu khó: so sánh bản dịch sát chữ và thoát ý, viết lại câu đó bằng cách khác, dùng ~다고 해도 과언이 아니다.", "Discuss a tricky sentence: compare literal and free translations, rewrite it another way, using ~다고 해도 과언이 아니다."),
      mustUse: ["과언이 아니다", "의역", "뉘앙스", "문맥"],
      opener: { t: "안녕하세요. 오늘은 번역과 바꿔 쓰기를 해 봐요. 번역하기 어려웠던 표현이 있었어요?", vi: "Xin chào. Hôm nay mình luyện dịch và viết lại nhé. Bạn có biểu đạt nào từng khó dịch không?" },
      persona: "new-friend",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~다고 해도 과언이 아니다 và phân tích được sắc thái", "Uses ~다고 해도 과언이 아니다 and analyses nuance"]),
    },
  },
  task: {
    title: L("Bài tập: viết lại một đoạn văn", "Task: rewrite a passage"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu: nêu một câu khó dịch, so sánh cách dịch sát chữ và thoát ý, rồi kết luận với ~다고 해도 과언이 아니다.", "Write 4 to 5 sentences: give a hard-to-translate sentence, compare literal and free renderings, then conclude with ~다고 해도 과언이 아니다."),
      model: { t: "속담을 직역하면 뜻이 전달되지 않는 경우가 많다. 그래서 문맥에 맞게 의역해야 원문의 뉘앙스를 살릴 수 있다. 같은 내용을 다른 표현으로 바꿔 쓰는 연습도 큰 도움이 된다. 번역은 두 문화를 잇는 일이라고 해도 과언이 아니다.", vi: "Dịch sát chữ tục ngữ thì nhiều khi ý không truyền đạt được. Vì vậy phải dịch thoát ý theo ngữ cảnh mới giữ được sắc thái của nguyên văn. Luyện viết lại cùng nội dung bằng cách diễn đạt khác cũng giúp ích nhiều. Nói dịch thuật là việc nối hai nền văn hóa cũng không ngoa." },
      rubric: R(["Phân biệt dịch sát chữ và thoát ý", "Distinguishes literal and free translation"], ["Dùng ~다고 해도 과언이 아니다 đúng", "Uses ~다고 해도 과언이 아니다 correctly"]),
    },
  },
  test: [
    mc(["\"직역\" nghĩa là gì?", "What does 직역 mean?"], ["Dịch sát chữ", "Dịch thoát ý", "Tóm tắt"], 0),
    mc(["\"원문\" nghĩa là gì?", "What does 원문 mean?"], ["Nguyên văn", "Bản dịch", "Chú thích"], 0),
    mc(["\"뉘앙스\" nghĩa là gì?", "What does 뉘앙스 mean?"], ["Sắc thái", "Trật tự từ", "Nhan đề"], 0),
    mc(["\"어순\" nghĩa là gì?", "What does 어순 mean?"], ["Trật tự từ", "Ngữ cảnh", "Phát âm"], 0),
    fill("그는 이 분야의 개척자라고 ___ 과언이 아니다.", "해도", ["해도", "하면", "하고"]),
    fill("번역이 문화의 다리라고 해도 ___.", "과언이 아니다", ["과언이 아니다", "과언이다", "과언 아니다가"]),
    fill("단어의 뜻은 ___에 따라 달라진다.", "문맥", ["문맥", "원문", "어순"], ["Ngữ cảnh làm thay đổi nghĩa của từ: 문맥.", "Context changes a word's meaning: 문맥."]),
    fill("긴 글을 세 문장으로 ___ 연습을 했어요.", "요약하는", ["요약하는", "요약한다고", "요약해서도"]),
    order(["속담을", "직역하면", "뜻이", "전달되지", "않는다."]),
    order(["요약은", "가장", "어려운", "기술이라고", "해도", "과언이 아니다."]),
    listen("같은 뜻을 다른 표현으로 바꿔 쓰는 연습을 했어요.", ["같은 뜻을 다른 표현으로 바꿔 쓰는 연습을 했어요.", "같은 뜻을 다른 표현으로 번역하는 연습을 했어요.", "다른 뜻을 같은 표현으로 바꿔 쓰는 연습을 했어요."], 0),
    listen("번역가의 역할이 크다고 해도 과언이 아니다.", ["번역가의 역할이 크다고 해도 과언이 아니다.", "번역가의 역할이 작다고 해도 과언이 아니다.", "번역가의 역할이 크다고 해도 과언이다."], 0),
  ],
});
