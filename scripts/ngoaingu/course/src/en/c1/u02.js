/* Chương 2: Kinh tế và tiêu dùng (câu chẻ) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(2, {
  title: L("Kinh tế và tiêu dùng", "Economy and consumer life"),
  cando: {
    vi: ["Dùng câu chẻ để nhấn mạnh thông tin quan trọng", "Nói về giá cả, tiêu dùng và xu hướng kinh tế", "Giải thích nguyên nhân của một thay đổi trên thị trường"],
    en: ["I can use cleft sentences to stress key information", "I can discuss prices, spending and economic trends", "I can explain the cause of a market change"],
  },
  vocab: {
    title: L("Từ vựng: kinh tế và tiêu dùng", "Vocabulary: economy and consumer life"),
    words: [
      { t: "inflation", vi: "lạm phát", ipa: "ɪnˈfleɪʃən", ex: "Inflation has pushed up the price of food.", exVi: "Lạm phát đã đẩy giá thực phẩm lên." },
      { t: "disposable income", vi: "thu nhập khả dụng", ipa: "dɪˈspoʊzəbəl ˈɪnˌkʌm", ex: "Families with low disposable income cut back on travel.", exVi: "Các gia đình có thu nhập khả dụng thấp cắt giảm việc đi du lịch." },
      { t: "haggle", vi: "mặc cả", ipa: "ˈhæɡəl", ex: "In the market you are expected to haggle over the price.", exVi: "Ở chợ người ta mong bạn mặc cả giá." },
      { t: "overpriced", vi: "bị định giá quá cao", ipa: "ˌoʊvərˈpraɪst", ex: "Most of the tickets were overpriced.", exVi: "Phần lớn vé bị định giá quá cao." },
      { t: "supply chain", vi: "chuỗi cung ứng", ipa: "səˈplaɪ tʃeɪn", ex: "The storm disrupted the global supply chain.", exVi: "Cơn bão làm gián đoạn chuỗi cung ứng toàn cầu." },
      { t: "recession", vi: "suy thoái kinh tế", ipa: "rɪˈsɛʃən", ex: "Many shops closed during the recession.", exVi: "Nhiều cửa hàng đóng cửa trong thời kỳ suy thoái." },
      { t: "impulse buying", vi: "mua sắm bốc đồng", ipa: "ˈɪmpʌls ˈbaɪɪŋ", ex: "Bright displays encourage impulse buying.", exVi: "Những quầy trưng bày sáng rực khuyến khích mua sắm bốc đồng." },
      { t: "tighten your belt", vi: "thắt lưng buộc bụng", ipa: "ˈtaɪtn jʊr bɛlt", ex: "Prices are rising, so you may need to tighten your belt.", exVi: "Giá đang tăng nên bạn có thể phải thắt lưng buộc bụng." },
      { t: "surplus", vi: "thặng dư", ipa: "ˈsɜrpləs", ex: "The farm sold its surplus of rice to the city.", exVi: "Nông trại bán phần gạo thặng dư cho thành phố." },
      { t: "boycott", vi: "tẩy chay", ipa: "ˈbɔɪˌkɑt", ex: "Customers decided to boycott the brand.", exVi: "Khách hàng quyết định tẩy chay thương hiệu đó." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: câu chẻ", "Grammar: cleft sentences"),
    body: {
      point: L("Tách câu thành hai phần để nhấn mạnh người, vật, lý do hoặc hành động quan trọng", "Splitting a sentence in two to stress the key person, thing, reason or action"),
      rule: L(
        "Có hai kiểu chính. (1) It-cleft: It + be + phần nhấn mạnh + that/who/when…: It was the high rent that closed the shop. (2) Wh-cleft: What + mệnh đề + be + phần nhấn mạnh: What I need is a clear budget. " +
        "Với hành động dùng do: What she did was (to) cut prices. Cũng có The reason why … is that …, All I want is …, The thing that … is …. Phần nhấn mạnh đứng gần động từ be. " +
        "Sau The reason why … is that dùng that, không dùng because. Câu chẻ giúp bài nói và bài viết rõ ràng, có trọng tâm.",
        "There are two main types. (1) It-cleft: It + be + stressed part + that/who/when…: It was the high rent that closed the shop. (2) Wh-cleft: What + clause + be + stressed part: What I need is a clear budget. " +
        "For actions use do: What she did was (to) cut prices. Also: The reason why … is that …, All I want is …, The thing that … is …. The stressed part sits next to the verb be. " +
        "After The reason why … is, use that, not because. Cleft sentences give speech and writing a clear focus."
      ),
      examples: [
        { t: "It was inflation that forced many families to tighten their belts.", vi: "Chính lạm phát đã buộc nhiều gia đình phải thắt lưng buộc bụng." },
        { t: "What customers want is fair prices, not endless discounts.", vi: "Điều khách hàng muốn là giá công bằng chứ không phải giảm giá liên tục." },
        { t: "It is the supply chain that we should worry about, not demand.", vi: "Chuỗi cung ứng mới là điều chúng ta nên lo, chứ không phải nhu cầu." },
        { t: "The reason why prices rose is that fuel became more expensive.", vi: "Lý do giá tăng là vì nhiên liệu trở nên đắt hơn." },
        { t: "What the company did was to cut its surplus stock.", vi: "Việc công ty đã làm là giảm lượng hàng tồn dư." },
        { t: "All I want is a product that lasts.", vi: "Tất cả những gì tôi muốn là một sản phẩm bền." },
      ],
      quiz: [
        fill("It was the new tax ___ upset the shoppers.", "that", ["It-cleft dùng that sau phần nhấn mạnh.", "The it-cleft uses that after the stressed part."]),
        fill("___ I need is a cheaper phone.", "What", ["Wh-cleft mở đầu bằng What.", "The wh-cleft starts with What."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["The reason why sales fell is because of the price.", "The reason why sales fell is that the price was too high.", "The reason why sales fell it is the price."], 1, ["Sau The reason why … is dùng that.", "After The reason why … is, use that."]),
        order(["What", "she", "did", "was", "to", "lower", "the", "price."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: vì sao giá cả tăng", "Listening: why prices are rising"),
    body: {
      dialog: [
        { who: "A", t: "Have you seen the price of groceries lately? It is almost impossible to find a bargain.", vi: "Dạo này bạn có thấy giá đồ ăn chưa? Gần như không tìm được món hời nào." },
        { who: "B", t: "I know. It is inflation that worries me most. My disposable income has barely changed.", vi: "Mình biết. Lạm phát là điều làm mình lo nhất. Thu nhập khả dụng của mình hầu như không đổi." },
        { who: "A", t: "What puzzles me is why shops keep their prices so high when wages are stuck.", vi: "Điều làm mình thắc mắc là vì sao cửa hàng cứ giữ giá cao trong khi lương không tăng." },
        { who: "B", t: "The reason why is that the supply chain is still unstable. Transport costs went up, and shops simply pass them on.", vi: "Lý do là chuỗi cung ứng vẫn chưa ổn định. Chi phí vận chuyển tăng và cửa hàng chuyển nó sang giá bán." },
        { who: "A", t: "So what should ordinary people do? Tighten our belts?", vi: "Vậy người bình thường nên làm gì? Thắt lưng buộc bụng à?" },
        { who: "B", t: "What I do is make a list before I shop. It was impulse buying that used to ruin my budget.", vi: "Mình thì lập danh sách trước khi đi mua. Mua sắm bốc đồng từng làm hỏng ngân sách của mình." },
        { who: "A", t: "Some people say we should boycott the most overpriced brands.", vi: "Có người nói chúng ta nên tẩy chay những thương hiệu đắt quá mức." },
        { who: "B", t: "Maybe, but I doubt it changes much. What would really help is more competition between shops.", vi: "Có thể, nhưng mình nghi là nó chẳng thay đổi nhiều. Điều thật sự giúp ích là nhiều cạnh tranh hơn giữa các cửa hàng." },
        { who: "A", t: "True. All I ask for is fair prices.", vi: "Đúng. Mình chỉ mong giá cả công bằng." },
      ],
      quiz: [
        mc(["Điều gì làm B lo nhất?", "What worries B most?"], ["Inflation", "Unemployment", "Taxes"], 0),
        mc(["Theo B, vì sao cửa hàng giữ giá cao?", "According to B, why do shops keep prices high?"], ["Transport costs went up", "Customers want luxury", "Wages rose quickly"], 0),
        mc(["Điều gì từng làm hỏng ngân sách của B?", "What used to ruin B's budget?"], ["Rent", "Impulse buying", "Holidays"], 1),
        listen("What would really help is more competition between shops.", ["More shops would help competition.", "What would really help is more competition between shops.", "Competition between shops would not help."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: chuyện giá cả", "Talk to the AI teacher: the cost of living"),
    body: {
      goal: L("Nói về giá cả và thói quen tiêu dùng của bạn, dùng ít nhất hai câu chẻ để nhấn mạnh ý chính.", "Talk about prices and your spending habits, using at least two cleft sentences to stress your main points."),
      mustUse: ["It was", "What I need is", "The reason why", "All I want is", "disposable income"],
      opener: { t: "Prices are going up everywhere. What is the one thing that has changed most in your spending?", vi: "Giá cả đang tăng khắp nơi. Điều gì thay đổi nhiều nhất trong chi tiêu của bạn?" },
      persona: "new-friend",
      sit: "bank",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về một xu hướng tiêu dùng", "Task: talk about a consumer trend"),
    body: {
      kind: "speak",
      prompt: L("Nói 6 đến 8 câu về một xu hướng tiêu dùng bạn thấy quanh mình. Dùng ít nhất hai câu chẻ (It was…that, What…is) và hai từ trong bài.", "Speak for 6 to 8 sentences about a consumer trend you notice around you. Use at least two cleft sentences (It was…that, What…is) and two words from the lesson."),
      model: { t: "One trend I notice is online shopping. What attracts people is the convenience, and it is impulse buying that often follows. The reason why many shops are struggling is that they cannot match online prices. It was the recession that pushed many families to look for a bargain. What I think is important is to compare prices before you buy. All I would add is that we should not forget local shops.", vi: "Một xu hướng mình thấy là mua sắm trực tuyến. Điều thu hút mọi người là sự tiện lợi, và sau đó thường là mua sắm bốc đồng. Lý do nhiều cửa hàng gặp khó là họ không cạnh tranh nổi giá trực tuyến. Chính suy thoái đã đẩy nhiều gia đình đi tìm món hời. Điều mình nghĩ quan trọng là so sánh giá trước khi mua. Mình chỉ muốn thêm rằng chúng ta không nên quên các cửa hàng địa phương." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Lạm phát\" tiếng Anh là gì?", "Which word means \"lạm phát\"?"], ["Surplus", "Inflation", "Recession"], 1),
    mc(["\"Tẩy chay\" tiếng Anh là gì?", "What is \"tẩy chay\" in English?"], ["Boycott", "Bargain", "Streamline"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["It was the price what upset me.", "It was the price that upset me.", "It the price was that upset me."], 1, ["It-cleft dùng that.", "The it-cleft uses that."]),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["What I want are a cheaper plan.", "What I want is a cheaper plan.", "What I want it is a cheaper plan."], 1),
    fill("It was the supply chain ___ caused the delay.", "that"),
    fill("___ she did was to raise the prices.", "What"),
    fill("The reason why he left is ___ the salary was low.", "that"),
    fill("The shop sold its ___ stock at half price. (extra)", "surplus"),
    order(["It", "was", "inflation", "that", "hurt", "families."]),
    order(["All", "I", "want", "is", "a", "fair", "price."]),
    listen("It was the recession that changed how people spend.", ["It was the recession that changed how people spend.", "The recession changed people who spend.", "It was a recession when people spent."], 0),
    listen("What customers want is honest advertising.", ["Customers want honest advertising now.", "What customers want is honest advertising.", "What customers want honest advertising is."], 1),
  ],
}, "c1");
