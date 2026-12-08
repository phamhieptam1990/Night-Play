/* Chương 10: Thuyết trình (thể sai khiến bị động 〜させられる) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(10, {
  title: L("Thuyết trình", "Giving a presentation"),
  cando: {
    vi: ["Chia thể sai khiến bị động (〜させられる) và hiểu nghĩa \"bị bắt phải làm\"", "Dùng 〜させられる để nói cảm xúc \"khiến mình phải suy nghĩ\"", "Mở bài, nêu ý chính và kết thúc một bài thuyết trình ngắn"],
    en: ["I can form the causative-passive (〜させられる) and understand \"was made to do\"", "I can use 〜させられる for feelings such as \"it made me think\"", "I can open, state the main points and close a short presentation"],
  },
  vocab: {
    title: L("Từ vựng: thuyết trình", "Vocabulary: presentations"),
    words: [
      W("構成", "kōsei · こうせい", "cấu trúc, bố cục", "発表の構成を考えます。", "Mình nghĩ bố cục cho bài thuyết trình."),
      W("要点", "yōten · ようてん", "ý chính", "要点を三つにまとめました。", "Mình đã gom ý chính thành ba điểm."),
      W("具体例", "gutairei · ぐたいれい", "ví dụ cụ thể", "具体例を入れると、分かりやすくなります。", "Thêm ví dụ cụ thể thì sẽ dễ hiểu hơn."),
      W("質疑応答", "shitsugi ōtō · しつぎおうとう", "phần hỏi đáp", "発表のあとに質疑応答があります。", "Sau bài thuyết trình có phần hỏi đáp."),
      W("聴衆", "chōshū · ちょうしゅう", "thính giả", "聴衆の顔を見ながら話します。", "Mình vừa nhìn mặt thính giả vừa nói."),
      W("原稿", "genkō · げんこう", "bản thảo", "原稿を見ないで話す練習をします。", "Mình luyện nói mà không nhìn bản thảo."),
      W("強調します", "kyōchō shimasu · きょうちょうします", "nhấn mạnh", "大切なところを強調します。", "Mình nhấn mạnh những chỗ quan trọng."),
      W("説得力", "settokuryoku · せっとくりょく", "sức thuyết phục", "数字を使うと、説得力が増します。", "Dùng số liệu thì sức thuyết phục tăng lên."),
      W("指摘", "shiteki · してき", "chỉ ra, nhận xét", "先生に間違いを指摘されました。", "Mình bị thầy chỉ ra lỗi sai."),
      W("反省", "hansei · はんせい", "tự kiểm điểm, rút kinh nghiệm", "発表のあとで、反省点をノートに書きました。", "Sau bài thuyết trình, mình ghi những điểm cần rút kinh nghiệm vào vở."),
      W("感想", "kansō · かんそう", "cảm tưởng", "発表を聞いた感想を教えてください。", "Hãy cho mình biết cảm tưởng sau khi nghe thuyết trình."),
      W("流れ", "nagare · ながれ", "mạch, dòng chảy", "話の流れが自然だと聞きやすいです。", "Mạch câu chuyện tự nhiên thì dễ nghe."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜させられる (sai khiến bị động)", "Grammar: 〜させられる (causative-passive)"),
    body: {
      point: L("\"Bị bắt phải làm\" hoặc \"bị khiến cho (suy nghĩ, cảm động)\"", "\"Was made to do\" or \"was made to (think, feel)\""),
      rule: L(
        "Cách chia = thể sai khiến + thể bị động. Nhóm 1: 書く→書かせる→書かせられる (rút gọn thường gặp: 書かされる); 話す→話させられる. Nhóm 2: 食べる→食べさせる→食べさせられる. Bất quy tắc: する→させられる, 来る→来させられる. " +
        "Nghĩa: người nói bị ép làm điều mình không muốn: 先生に発表させられた. Người ép đi sau に. Cũng dùng với động từ cảm xúc/tư duy ở nghĩa tích cực: 映画を見て、考えさせられた = bộ phim khiến mình phải suy nghĩ. Chủ ngữ của câu là người bị bắt (thường là \"tôi\").",
        "Formation = causative + passive. Group 1: 書く→書かせる→書かせられる (common contraction: 書かされる); 話す→話させられる. Group 2: 食べる→食べさせる→食べさせられる. Irregular: する→させられる, 来る→来させられる. " +
        "Meaning: the speaker is forced to do something unwanted: 先生に発表させられた. The one forcing takes に. It is also used with thinking/feeling verbs, positively: 映画を見て、考えさせられた = the film made me think. The subject is the person made to do it (often \"I\")."
      ),
      examples: [
        E("先生に、みんなの前で発表させられました。", "Mình bị thầy bắt phải thuyết trình trước mọi người."),
        E("子どものころ、ピーマンを食べさせられた。", "Hồi nhỏ mình bị bắt ăn ớt chuông."),
        E("部活で、毎日走らされる。", "Ở câu lạc bộ, ngày nào mình cũng bị bắt chạy."),
        E("上司に、残業をさせられました。", "Mình bị cấp trên bắt làm thêm giờ."),
        E("この映画を見て、いろいろ考えさせられました。", "Xem bộ phim này, mình đã phải suy nghĩ rất nhiều."),
        E("原稿を何度も書き直させられた。", "Mình bị bắt viết lại bản thảo nhiều lần."),
      ],
      quiz: [
        fill("先生に作文を書か___ました。", "され", ["され", "せ", "れ"], ["Nhóm 1: 書く→書かされる (rút gọn của 書かせられる).", "Group 1: 書く→書かされる (contraction of 書かせられる)."]),
        mc(["Thể sai khiến bị động của 食べる là gì?", "What is the causative-passive of 食べる?"], ["食べさせられる", "食べられさせる", "食べされる"], 0),
        order(["先生に", "発表", "させられました。"]),
        mc(["\"この本に考えさせられた\" nghĩa là gì?", "What does この本に考えさせられた mean?"], ["Cuốn sách này khiến mình phải suy nghĩ", "Mình bắt người khác suy nghĩ", "Mình không suy nghĩ"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: sau bài thuyết trình", "Listening: after the presentation"),
    body: {
      dialog: [
        D("A", "昨日の発表、お疲れさま。緊張した？", "Bài thuyết trình hôm qua vất vả rồi. Cậu có hồi hộp không?"),
        D("B", "うん。先生に急に、みんなの前で話させられたんだ。", "Có chứ. Thầy bất ngờ bắt mình nói trước mọi người."),
        D("A", "え、準備していなかったの。", "Hả, cậu chưa chuẩn bị à?"),
        D("B", "原稿はあったけど、何度も書き直させられたよ。", "Có bản thảo, nhưng mình bị bắt viết lại nhiều lần."),
        D("A", "大変だったね。でも、具体例が多くて、説得力があったよ。", "Vất vả nhỉ. Nhưng bài có nhiều ví dụ cụ thể nên rất thuyết phục."),
        D("B", "ありがとう。質疑応答で、難しい質問をされて困ったけどね。", "Cảm ơn nhé. Có điều phần hỏi đáp bị hỏi câu khó nên mình lúng túng."),
        D("A", "あの指摘には、私も考えさせられたよ。", "Nhận xét đó cũng khiến mình phải suy nghĩ đấy."),
        D("B", "次はもっと準備して、要点を分かりやすく話したい。", "Lần sau mình muốn chuẩn bị kỹ hơn và nói ý chính dễ hiểu hơn."),
      ],
      quiz: [
        mc(["Vì sao B phải nói trước mọi người?", "Why did B have to speak before everyone?"], ["Thầy bắt đột xuất", "B tự xin", "Bạn bè nhờ"], 0),
        mc(["A khen điều gì ở bài thuyết trình?", "What did A praise about the talk?"], ["Giọng nói to", "Có nhiều ví dụ cụ thể, thuyết phục", "Bài ngắn"], 1),
        listen("何度も書き直させられたよ。", ["何度も書き直させられたよ。", "何度も書き直したよ。", "何度も書き直させたよ。"], 0),
        mc(["Lần sau B muốn làm gì?", "What does B want to do next time?"], ["Chuẩn bị kỹ hơn", "Không thuyết trình", "Đọc bản thảo"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thuyết trình", "Talk to the AI teacher: presenting"),
    body: {
      goal: L("Kể về một lần thuyết trình: nói điều em bị bắt làm (〜させられました), cảm nhận và điều rút ra.", "Talk about a presentation: say what you were made to do (〜させられました), how you felt and what you learned."),
      mustUse: ["させられました", "はっぴょう", "れんしゅう", "ありがとうございました"],
      opener: { t: "最近、人の前で発表したことはありますか。どうでしたか。", vi: "Gần đây em có thuyết trình trước người khác không? Cảm giác thế nào?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜させられました", "Uses 〜させられました correctly"], ["Kể rõ diễn biến và cảm nhận", "Tells what happened and how you felt"], ["Nói tự nhiên, ít ngắt quãng", "Natural speech, few pauses"]),
    },
  },
  task: {
    title: L("Bài tập: thuyết trình ngắn", "Task: a short presentation"),
    body: {
      kind: "speak",
      prompt: L("Nói 5 câu như đang thuyết trình ngắn: chào, nêu chủ đề, hai ý chính, một điều em bị bắt làm hoặc phải suy nghĩ (〜させられた), và lời cảm ơn.", "Say 5 sentences as a short presentation: greet, state the topic, two main points, one thing you were made to do or think about (〜させられた), and thank the audience."),
      model: { t: "皆さん、こんにちは。今日は、環境問題について発表します。要点は二つあります。この調査を通して、私は多くのことを考えさせられました。ご清聴ありがとうございました。", vi: "Xin chào mọi người. Hôm nay mình sẽ thuyết trình về vấn đề môi trường. Có hai ý chính. Qua cuộc khảo sát này, mình đã phải suy nghĩ rất nhiều. Xin cảm ơn mọi người đã lắng nghe." },
      rubric: R(["Có mở bài, ý chính, kết thúc", "Has an opening, main points and a closing"], ["Dùng 〜させられた đúng", "Uses 〜させられた correctly"], ["Nói rõ, tự tin", "Clear and confident"]),
    },
  },
  test: [
    mc(["\"原稿\" nghĩa là gì?", "What does 原稿 mean?"], ["Bản thảo", "Ý chính", "Hỏi đáp"], 0),
    mc(["\"質疑応答\" nghĩa là gì?", "What does 質疑応答 mean?"], ["Chào hỏi", "Phần hỏi đáp", "Kết luận"], 1),
    mc(["\"説得力\" nghĩa là gì?", "What does 説得力 mean?"], ["Sức thuyết phục", "Sức khoẻ", "Sức mạnh"], 0),
    mc(["\"走らされた\" nghĩa là gì?", "What does 走らされた mean?"], ["Đã chạy theo ý mình", "Bị bắt chạy", "Bắt người khác chạy"], 1),
    fill("上司に残業を___。", "させられた", ["させられた", "された", "させた"], ["する→させられる (bị bắt).", "する→させられる (was made to)."]),
    fill("先生に漢字を書か___。", "された", ["された", "れた", "せた"]),
    fill("この本を読んで、いろいろ考え___ました。", "させられ", ["させられ", "され", "させ"]),
    fill("毎日、走ら___。(bị bắt chạy)", "される", ["される", "せる", "れる"]),
    order(["先生に", "歌を", "歌わされた。"]),
    order(["要点を", "強調", "します。"]),
    listen("先生に間違いを指摘されました。", ["先生に間違いを指摘されました。", "先生に間違いを指摘しました。", "先生に間違いを教えました。"], 0),
    listen("数字を使うと、説得力が増します。", ["数字を使うと、説得力が増します。", "数字を使うと、説得力が減ります。", "写真を使うと、説得力が増します。"], 0),
  ],
});
