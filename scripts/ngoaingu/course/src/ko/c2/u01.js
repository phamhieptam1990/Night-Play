/* Chương 1: Quán dụng ngữ và tục ngữ (~다더니: nghe nói/dự đoán rồi quả đúng như vậy) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(1, {
  title: L("Quán dụng ngữ và tục ngữ", "Idioms and proverbs"),
  cando: {
    vi: ["Hiểu và dùng quán dụng ngữ, tục ngữ phổ biến đúng sắc thái", "Dùng ~다더니 để nói điều đã nghe hay dự đoán nay đã được chứng thực", "Trích tục ngữ để kết luận một câu chuyện"],
    en: ["I can understand and use common idioms and proverbs with the right nuance", "I can use ~다더니 for something heard or predicted that turned out true", "I can quote a proverb to round off a story"],
  },
  vocab: {
    title: L("Từ vựng: quán dụng ngữ và tục ngữ", "Vocabulary: idioms and proverbs"),
    words: [
      { t: "발이 넓다", vi: "quen biết rộng", ipa: "bari neolbda", ex: "우리 부장님은 발이 넓어서 모르는 사람이 없어요.", exVi: "Trưởng phòng của chúng tôi quen biết rộng nên không ai là không biết." },
      { t: "귀가 얇다", vi: "cả tin, hay nghe theo người khác", ipa: "gwiga yalbda", ex: "귀가 얇은 사람은 광고에 쉽게 넘어가요.", exVi: "Người cả tin dễ bị quảng cáo dụ." },
      { t: "입이 무겁다", vi: "kín miệng", ipa: "ibi mugeopda", ex: "입이 무거운 친구에게 비밀을 말했어요.", exVi: "Mình đã kể bí mật với một người bạn kín miệng." },
      { t: "손이 크다", vi: "hào phóng, làm việc gì cũng nhiều", ipa: "soni keuda", ex: "어머니는 손이 커서 음식을 항상 많이 만드세요.", exVi: "Mẹ rộng tay nên lúc nào cũng nấu thật nhiều món." },
      { t: "시치미를 떼다", vi: "giả vờ không biết", ipa: "sichimireul tteda", ex: "그는 모든 걸 알면서도 시치미를 뗐어요.", exVi: "Anh ta biết hết mà vẫn giả vờ không biết." },
      { t: "식은 죽 먹기", vi: "dễ như ăn cháo", ipa: "sigeun juk meokgi", ex: "그 사람에게 이 정도 계산은 식은 죽 먹기예요.", exVi: "Với người đó, phép tính cỡ này dễ như ăn cháo." },
      { t: "하늘의 별 따기", vi: "khó như hái sao trên trời", ipa: "haneurui byeol ttagi", ex: "요즘 서울에서 집을 구하는 것은 하늘의 별 따기예요.", exVi: "Dạo này tìm nhà ở Seoul khó như hái sao trên trời." },
      { t: "우물 안 개구리", vi: "ếch ngồi đáy giếng", ipa: "umul an gaeguri", ex: "넓은 세상을 보지 못하면 우물 안 개구리가 된다.", exVi: "Nếu không nhìn thấy thế giới rộng lớn thì sẽ thành ếch ngồi đáy giếng." },
      { t: "소 잃고 외양간 고친다", vi: "mất bò mới lo làm chuồng", ipa: "so ilkko oeyanggan gochinda", ex: "소 잃고 외양간 고친다더니 사고가 난 뒤에야 점검했어요.", exVi: "Đúng là mất bò mới lo làm chuồng, tai nạn xảy ra rồi mới kiểm tra." },
      { t: "티끌 모아 태산", vi: "tích tiểu thành đại", ipa: "tikkeul moa taesan", ex: "티끌 모아 태산이니까 매달 조금씩 저금해요.", exVi: "Tích tiểu thành đại nên tháng nào mình cũng gửi tiết kiệm một ít." },
      { t: "발 없는 말이 천 리 간다", vi: "lời nói không chân mà đi ngàn dặm", ipa: "bal eopneun mari cheon ri ganda", ex: "발 없는 말이 천 리 가니까 말조심하세요.", exVi: "Lời nói đi ngàn dặm nên hãy cẩn thận lời ăn tiếng nói." },
      { t: "낮말은 새가 듣고 밤말은 쥐가 듣는다", vi: "tai vách mạch rừng", ipa: "nanmareun saega deutgo bammareun jwiga deunneunda", ex: "낮말은 새가 듣고 밤말은 쥐가 듣는다니 조심해야 해요.", exVi: "Tai vách mạch rừng nên phải cẩn thận." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~다더니", "Grammar: ~다더니"),
    body: {
      point: L("Điều đã nghe hay dự đoán, nay quả đúng như vậy: ~다더니", "What was said or predicted turned out true: ~다더니"),
      rule: L(
        "V + ㄴ/는다더니, A + 다더니, N + (이)라더니(rút gọn của ~다고 하더니). Vế đầu là điều mình từng nghe hoặc người khác từng nói, vế sau là kết quả mình thấy tận mắt, thường khớp với lời đó (비가 온다더니 정말 쏟아지네요) hoặc đôi khi trái ngược (괜찮다더니 많이 아팠나 봐요). " +
        "Chủ ngữ của hai vế thường giống nhau. Không dùng cho điều chưa thấy kết quả. Khi nói tục ngữ: 소 잃고 외양간 고친다더니 ... rất tự nhiên để nhấn mạnh rằng điều tục ngữ nói đã ứng nghiệm.",
        "V + ㄴ/는다더니, A + 다더니, N + (이)라더니 (short for ~다고 하더니). The first clause is what you heard or what someone said; the second is the result you have now seen, usually matching it (비가 온다더니 정말 쏟아지네요) and sometimes contradicting it. " +
        "The subject is normally the same in both clauses. Do not use it when the result is not yet known. It is a natural way to say that a proverb has proved right."
      ),
      examples: [
        { t: "일기예보에서 비가 온다더니 정말 하루 종일 쏟아지네요.", vi: "Dự báo bảo có mưa, quả nhiên mưa suốt cả ngày." },
        { t: "시험이 식은 죽 먹기라더니 문제가 정말 쉬웠어요.", vi: "Người ta nói bài thi dễ như ăn cháo, đề đúng là rất dễ." },
        { t: "발이 넓다더니 가는 곳마다 아는 사람이 있네요.", vi: "Nghe nói anh ấy quen biết rộng, đi đâu cũng gặp người quen." },
        { t: "입이 무겁다더니 지은 씨는 비밀을 끝까지 지켰어요.", vi: "Nghe nói Ji-eun kín miệng, đúng là cô ấy giữ bí mật đến cùng." },
        { t: "소 잃고 외양간 고친다더니 사고가 난 뒤에야 안전 점검을 시작했어요.", vi: "Đúng là mất bò mới lo làm chuồng, tai nạn xảy ra rồi mới bắt đầu kiểm tra an toàn." },
      ],
      quiz: [
        fill("비가 ___ 정말 쏟아지네요.", "온다더니", ["온다더니", "오다더니", "오는다더니"], ["Động từ 오다 + ㄴ다더니: 온다더니.", "Verb 오다 + ㄴ다더니: 온다더니."]),
        fill("하늘의 별 따기___ 정말 표를 못 구했어요.", "라더니", ["라더니", "이더니", "다더니"], ["Danh từ kết thúc bằng nguyên âm + 라더니.", "Noun ending in a vowel + 라더니."]),
        mc(["\"우물 안 개구리\" chỉ người như thế nào?", "What kind of person is an \"우물 안 개구리\"?"], ["Người hiểu biết hạn hẹp", "Người rất hào phóng", "Người rất kín miệng"], 0),
        order(["입이", "무겁다더니", "지은 씨는", "비밀을", "지켰어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói chuyện bằng tục ngữ", "Listening: talking in proverbs"),
    body: {
      dialog: [
        { who: "A", t: "지은 씨, 새 아파트를 구했다면서요? 축하해요.", vi: "Ji-eun, nghe nói bạn đã tìm được căn hộ mới? Chúc mừng nhé." },
        { who: "B", t: "고마워요. 요즘 집 구하기가 하늘의 별 따기라더니 정말 힘들었어요.", vi: "Cảm ơn bạn. Người ta nói dạo này tìm nhà khó như hái sao, đúng là vất vả thật." },
        { who: "A", t: "어떻게 구했어요?", vi: "Bạn tìm bằng cách nào?" },
        { who: "B", t: "발이 넓은 선배가 소개해 줬어요.", vi: "Một đàn anh quen biết rộng đã giới thiệu cho mình." },
        { who: "A", t: "역시 발이 넓다더니 도움이 되네요.", vi: "Đúng như lời đồn là anh ấy quen biết rộng, giúp được nhiều thật." },
        { who: "B", t: "맞아요. 그런데 계약 전에 소문이 났어요. 발 없는 말이 천 리 간다더니.", vi: "Đúng vậy. Nhưng trước khi ký hợp đồng thì tin đã lan ra. Đúng là lời nói không chân đi ngàn dặm." },
        { who: "A", t: "저는 입이 무거우니까 걱정하지 마세요.", vi: "Mình kín miệng nên bạn đừng lo." },
        { who: "B", t: "알아요. 그래서 믿고 말한 거예요.", vi: "Mình biết. Vì vậy mình mới tin tưởng mà nói." },
      ],
      quiz: [
        mc(["Ji-eun thấy việc tìm nhà thế nào?", "How did Ji-eun find house hunting?"], ["Rất khó", "Rất dễ", "Khá nhàm chán"], 0),
        mc(["Ai đã giúp cô ấy tìm được nhà?", "Who helped her find the house?"], ["Một đàn anh quen biết rộng", "Công ty môi giới", "Cô giáo"], 0),
        listen("발 없는 말이 천 리 간다더니 소문이 벌써 났어요.", ["발 없는 말이 천 리 간다더니 소문이 벌써 났어요.", "발 없는 말이 천 리 간다더니 소문이 아직 없어요.", "손이 큰 사람이 천 리 간다더니 소문이 났어요."], 0),
        mc(["Vì sao Ji-eun tin nói chuyện với người bạn?", "Why does Ji-eun trust her friend?"], ["Bạn ấy kín miệng", "Bạn ấy hào phóng", "Bạn ấy cả tin"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể chuyện bằng tục ngữ", "Talk to the AI teacher: tell a story with proverbs"),
    body: {
      goal: L("Kể một chuyện thật của mình và kết luận bằng một tục ngữ hoặc quán dụng ngữ, dùng ~다더니.", "Tell a true story and round it off with a proverb or idiom, using ~다더니."),
      mustUse: ["다더니", "속담", "발이 넓", "입이 무겁"],
      opener: { t: "안녕하세요. 오늘은 속담과 관용어로 이야기해 봐요. 최근에 속담이 딱 맞았던 경험이 있어요?", vi: "Xin chào. Hôm nay mình nói chuyện bằng tục ngữ và quán dụng ngữ nhé. Gần đây bạn có trải nghiệm nào mà tục ngữ đúng chăng?" },
      persona: "new-friend",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~다더니 và tục ngữ đúng sắc thái", "Uses ~다더니 and proverbs with the right nuance"]),
    },
  },
  task: {
    title: L("Bài tập: một câu chuyện có tục ngữ", "Task: a story with a proverb"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu kể một chuyện nhỏ, dùng ít nhất hai quán dụng ngữ hoặc tục ngữ và ~다더니.", "Write 4 to 5 sentences about a small event, using at least two idioms or proverbs and ~다더니."),
      model: { t: "친구가 발이 넓다더니 정말 도움이 많이 됐어요. 집을 구하기가 하늘의 별 따기였는데 친구 덕분에 금방 구했어요. 그 친구는 입도 무거워서 비밀도 잘 지켜 줘요. 티끌 모아 태산이라더니 작은 도움이 쌓여서 큰 힘이 됐어요.", vi: "Nghe nói bạn mình quen biết rộng, đúng là giúp được rất nhiều. Tìm nhà khó như hái sao nhưng nhờ bạn mà mình tìm được nhanh. Bạn ấy còn kín miệng nên giữ bí mật rất tốt. Đúng là tích tiểu thành đại, những giúp đỡ nhỏ góp lại thành sức mạnh lớn." },
      rubric: R(["Dùng đúng quán dụng ngữ và tục ngữ", "Uses idioms and proverbs correctly"], ["Dùng ~다더니 đúng", "Uses ~다더니 correctly"]),
    },
  },
  test: [
    mc(["\"귀가 얇다\" nghĩa là gì?", "What does 귀가 얇다 mean?"], ["Cả tin", "Kín miệng", "Quen biết rộng"], 0),
    mc(["\"식은 죽 먹기\" nghĩa là gì?", "What does 식은 죽 먹기 mean?"], ["Dễ như ăn cháo", "Khó như hái sao", "Ăn rất nhiều"], 0),
    mc(["\"시치미를 떼다\" nghĩa là gì?", "What does 시치미를 떼다 mean?"], ["Giả vờ không biết", "Nói thật", "Nổi giận"], 0),
    mc(["\"티끌 모아 태산\" nghĩa là gì?", "What does 티끌 모아 태산 mean?"], ["Tích tiểu thành đại", "Mất bò mới lo làm chuồng", "Tai vách mạch rừng"], 0),
    fill("일기예보에서 눈이 ___ 정말 많이 왔어요.", "온다더니", ["온다더니", "오다더니", "오는다더니"]),
    fill("그 사람은 입이 무겁___ 비밀을 끝까지 지켰어요.", "다더니", ["다더니", "라더니", "ㄴ다더니"], ["Tính từ + 다더니: 무겁다더니.", "Adjective + 다더니: 무겁다더니."]),
    fill("시험이 식은 죽 먹기___ 정말 쉬웠어요.", "라더니", ["라더니", "다더니", "이더니"]),
    fill("지은 씨가 발이 넓___ 정말 아는 사람이 많네요.", "다더니", ["다더니", "라더니", "는다더니"]),
    order(["소 잃고", "외양간", "고친다더니", "점검을", "시작했어요."]),
    order(["귀가", "얇다더니", "광고에", "또", "속았어요."]),
    listen("시험이 식은 죽 먹기라더니 정말 쉬웠어요.", ["시험이 식은 죽 먹기라더니 정말 쉬웠어요.", "시험이 하늘의 별 따기라더니 정말 어려웠어요.", "시험이 식은 죽 먹기라서 정말 어려웠어요."], 0),
    listen("낮말은 새가 듣고 밤말은 쥐가 듣는다니 조심해야 해요.", ["낮말은 새가 듣고 밤말은 쥐가 듣는다니 조심해야 해요.", "낮말은 쥐가 듣고 밤말은 새가 듣는다니 조심해야 해요.", "낮말은 새가 듣고 밤말은 쥐가 듣는다니 신나야 해요."], 0),
  ],
});
