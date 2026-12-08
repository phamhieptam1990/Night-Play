/* Chương 7: Phong tục văn hoá (thể bị động 〜られる) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(7, {
  title: L("Phong tục văn hoá Nhật Bản", "Cultural customs in Japan"),
  cando: {
    vi: ["Chia thể bị động của động từ và dùng 〜に〜られる", "Nói về lễ hội, phong tục bằng câu bị động (行われる, 言われている)", "Hỏi và kể về phong tục của hai nước"],
    en: ["I can form the passive and use 〜に〜られる", "I can talk about festivals and customs with passive sentences (行われる, 言われている)", "I can ask and tell about customs in two countries"],
  },
  vocab: {
    title: L("Từ vựng: truyền thống và lễ hội", "Vocabulary: traditions and festivals"),
    words: [
      W("伝統", "dentō · でんとう", "truyền thống", "日本には古い伝統があります。", "Nhật Bản có những truyền thống lâu đời."),
      W("行事", "gyōji · ぎょうじ", "sự kiện, lễ hội theo mùa", "春と秋に、いろいろな行事があります。", "Mùa xuân và mùa thu có nhiều sự kiện khác nhau."),
      W("お正月", "oshōgatsu · おしょうがつ", "Tết dương lịch (Nhật)", "お正月に、家族でおせちを食べます。", "Dịp Tết, cả nhà ăn món osechi."),
      W("神社", "jinja · じんじゃ", "đền thờ Thần đạo", "お正月に神社へ行きます。", "Dịp Tết mình đến đền."),
      W("お寺", "otera · おてら", "chùa", "お寺で大きな鐘を聞きます。", "Mình nghe tiếng chuông lớn ở chùa."),
      W("着物", "kimono · きもの", "kimono", "着物を着て、写真をとります。", "Mình mặc kimono rồi chụp ảnh."),
      W("祝います", "iwaimasu · いわいます", "chúc mừng, ăn mừng", "みんなで新しい年を祝います。", "Mọi người cùng chào đón năm mới."),
      W("迎えます", "mukaemasu · むかえます", "đón, chào đón", "家族で新しい年を迎えます。", "Cả nhà đón năm mới."),
      W("礼儀", "reigi · れいぎ", "lễ nghi, phép lịch sự", "日本では礼儀が大切です。", "Ở Nhật, phép lịch sự rất quan trọng."),
      W("お辞儀", "ojigi · おじぎ", "cúi chào", "会ったとき、お辞儀をします。", "Khi gặp nhau, mình cúi chào."),
      W("飾ります", "kazarimasu · かざります", "trang trí", "家の前に門松を飾ります。", "Mình trang trí kadomatsu trước cửa nhà."),
      W("習います", "naraimasu · ならいます", "học (từ ai đó)", "学校で茶道を習います。", "Mình học trà đạo ở trường."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: thể bị động", "Grammar: the passive form"),
    body: {
      point: L("Nói \"bị / được ai làm gì\" và \"người ta làm ...\"", "Saying \"be done to\" and \"is done (by people)\""),
      rule: L(
        "Nhóm 1: đổi đuôi sang hàng あ + れる (書く→書かれる, 読む→読まれる, 呼ぶ→呼ばれる, 言う→言われる). Nhóm 2: bỏ る thêm られる (見る→見られる). する→される, 来る→来られる. " +
        "Người làm hành động đi với に: 先生にほめられました. Cũng dùng khi không nói người làm, nhất là với lễ hội, phong tục: 行われます, 言われています. Có thể mang sắc thái \"bị làm phiền\": 弟に本を汚されました.",
        "Group 1: change the ending to the あ-row + れる (書く→書かれる, 読む→読まれる, 呼ぶ→呼ばれる, 言う→言われる). Group 2: drop る, add られる (見る→見られる). する→される, 来る→来られる. " +
        "The doer takes に: 先生にほめられました. It is also used with no doer, especially for festivals and customs: 行われます, 言われています. It can carry a sense of being bothered: 弟に本を汚されました."
      ),
      examples: [
        E("先生にほめられました。", "Mình được thầy cô khen."),
        E("弟に大事な本を汚されました。", "Mình bị em trai làm bẩn cuốn sách quý."),
        E("この祭りは、毎年八月に行われます。", "Lễ hội này được tổ chức vào tháng Tám hằng năm."),
        E("お正月には、おせち料理が食べられています。", "Dịp Tết, người ta ăn món osechi."),
        E("日本では、お辞儀が礼儀として大切にされています。", "Ở Nhật, cúi chào được coi trọng như một phép lịch sự."),
        E("友達に誕生日パーティーに呼ばれました。", "Mình được bạn mời đến tiệc sinh nhật."),
      ],
      quiz: [
        mc(["Thể bị động của 呼ぶ là gì?", "What is the passive form of 呼ぶ?"], ["呼ばれる", "呼ぶられる", "呼べる"], 0),
        fill("友達に写真を見___ました。", "られ", ["られ", "れ", "させ"], ["見る là nhóm 2: 見られる.", "見る is group 2: 見られる."]),
        mc(["「先生にほめられました」nghĩa là gì?", "What does 「先生にほめられました」 mean?"], ["Mình được thầy cô khen", "Mình khen thầy cô", "Thầy cô được bạn khen"], 0),
        order(["この祭りは", "毎年", "八月に", "行われます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi về Tết ở Nhật", "Listening: asking about New Year in Japan"),
    body: {
      dialog: [
        D("A", "日本のお正月は、どんな行事がありますか。", "Tết ở Nhật có những hoạt động nào?"),
        D("B", "家族で神社へ行きます。着物を着る人もいます。", "Cả nhà đi đền. Cũng có người mặc kimono."),
        D("A", "おせち料理も食べますか。", "Mọi người cũng ăn osechi chứ?"),
        D("B", "はい。おせちは、新しい年を祝う料理だと言われています。", "Vâng. Người ta nói osechi là món ăn để chúc mừng năm mới."),
        D("A", "初めて聞きました。神社では何をしますか。", "Lần đầu mình nghe đó. Ở đền thì làm gì?"),
        D("B", "お辞儀をして、お願いをします。", "Cúi chào rồi cầu nguyện."),
        D("A", "日本では礼儀が大切にされていますね。", "Ở Nhật, phép lịch sự được coi trọng nhỉ."),
        D("B", "そうですね。あなたの国の習慣も教えてください。", "Đúng vậy. Hãy kể cho mình về phong tục nước bạn nữa nhé."),
      ],
      quiz: [
        mc(["Dịp Tết, cả nhà đi đâu?", "Where does the family go at New Year?"], ["Đền", "Trường học", "Công viên"], 0),
        mc(["Người ta nói osechi là món ăn như thế nào?", "What is osechi said to be?"], ["Món ăn đãi khách", "Món ăn chúc mừng năm mới", "Món ăn mùa hè"], 1),
        listen("おせちは、新しい年を祝う料理だと言われています。", ["おせちは、新しい年を祝う料理だと言われています。", "おせちは、新しい年を祝う料理だと思います。", "おせちは、新しい年を祝う料理を食べます。"], 0),
        mc(["Bạn A nhận xét điều gì về Nhật Bản?", "What does A say about Japan?"], ["Đồ ăn rất ngon", "Phép lịch sự được coi trọng", "Thời tiết rất lạnh"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phong tục", "Talk to the AI teacher: customs"),
    body: {
      goal: L("Kể về một phong tục hoặc lễ hội ở Nhật hoặc ở nước em bằng câu bị động.", "Describe a custom or festival in Japan or your country using passive sentences."),
      mustUse: ["れています", "られました", "でんとう", "ぎょうじ"],
      opener: { t: "こんにちは。あなたの国には、どんな伝統的な行事がありますか。", vi: "Xin chào. Ở nước bạn có những lễ hội truyền thống nào?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng đúng câu bị động (〜れています, 〜られました)", "Uses passive sentences correctly (〜れています, 〜られました)"], ["Nói rõ về phong tục hoặc lễ hội", "Describes a custom or festival clearly"], ["Nói rõ, trôi chảy", "Clear and fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: giới thiệu một lễ hội", "Task: introducing a festival"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu giới thiệu một lễ hội ở nước em. Dùng ít nhất hai câu bị động (行われます, 食べられています ...).", "Write 3 to 4 sentences introducing a festival in your country. Use at least two passive sentences (行われます, 食べられています ...)."),
      model: { t: "ベトナムのテトは、一月か二月に行われます。家の前に花が飾られます。みんなでおいしい料理が食べられています。", vi: "Tết ở Việt Nam được tổ chức vào tháng Một hoặc tháng Hai. Trước nhà người ta trang trí hoa. Mọi người cùng ăn những món ngon." },
      rubric: R(["Giới thiệu rõ lễ hội", "Introduces the festival clearly"], ["Dùng đúng câu bị động ít nhất hai lần", "Uses the passive correctly at least twice"], ["Câu văn tự nhiên", "Natural sentences"]),
    },
  },
  test: [
    mc(["\"伝統\" nghĩa là gì?", "What does 伝統 mean?"], ["Truyền thống", "Chùa", "Cúi chào"], 0),
    mc(["\"神社\" nghĩa là gì?", "What does 神社 mean?"], ["Chùa", "Đền thờ Thần đạo", "Kimono"], 1),
    mc(["\"礼儀\" nghĩa là gì?", "What does 礼儀 mean?"], ["Sự kiện", "Trang trí", "Phép lịch sự"], 2),
    mc(["Thể bị động của 書く là gì?", "What is the passive form of 書く?"], ["書かれる", "書ける", "書かせる"], 0),
    mc(["Thể bị động của 言う là gì?", "What is the passive form of 言う?"], ["言えられる", "言われる", "言いれる"], 1),
    fill("先生___ほめられました。", "に", ["に", "を", "が"], ["Người làm hành động đi với に.", "The doer takes に."]),
    fill("この祭りは八月に行わ___ます。", "れ", ["れ", "られ", "せ"]),
    fill("弟に本を汚さ___ました。", "れ", ["れ", "られ", "せ"]),
    order(["先生に", "ほめられました。"]),
    order(["友達に", "呼ばれました。"]),
    listen("お正月には、おせち料理が食べられています。", ["お正月には、おせち料理が食べられています。", "お正月には、おせち料理を食べたいです。", "お正月には、おせち料理を作りました。"], 0),
    listen("この祭りは毎年行われます。", ["この祭りは毎年行われます。", "この祭りは毎年行きます。", "この祭りは毎年見ます。"], 0),
  ],
});
