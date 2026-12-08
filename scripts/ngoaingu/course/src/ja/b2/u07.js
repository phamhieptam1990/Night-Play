/* Chương 7: Khác biệt văn hoá (〜にとって / 〜に対して / 〜によって) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(7, {
  title: L("Khác biệt văn hoá", "Cultural differences"),
  cando: {
    vi: ["Nói \"đối với…\" bằng 〜にとって, \"đối với/trái lại\" bằng 〜に対して, \"tuỳ theo\" bằng 〜によって", "Mô tả và so sánh phong tục, cách nghĩ giữa các nước", "Giải thích hiểu lầm văn hoá một cách tôn trọng"],
    en: ["I can say \"for…\" with 〜にとって, \"toward/in contrast to\" with 〜に対して and \"depending on\" with 〜によって", "I can describe and compare customs and ways of thinking between countries", "I can explain a cultural misunderstanding respectfully"],
  },
  vocab: {
    title: L("Từ vựng: văn hoá và giá trị", "Vocabulary: culture and values"),
    words: [
      W("価値観", "kachikan · かちかん", "giá trị quan, cách nhìn nhận", "人によって価値観は違います。", "Mỗi người có một giá trị quan khác nhau."),
      W("常識", "jōshiki · じょうしき", "lẽ thường, kiến thức thông thường", "国によって常識が違うことがあります。", "Lẽ thường có thể khác nhau tuỳ từng nước."),
      W("偏見", "henken · へんけん", "định kiến", "外国人に対する偏見をなくしたいです。", "Mình muốn xoá bỏ định kiến đối với người nước ngoài."),
      W("誤解", "gokai · ごかい", "hiểu lầm", "言葉の違いで、誤解が生まれました。", "Vì khác biệt ngôn ngữ nên đã nảy sinh hiểu lầm."),
      W("多様", "tayō · たよう", "đa dạng", "この町には多様な文化があります。", "Thị trấn này có nhiều nền văn hoá đa dạng."),
      W("異文化", "ibunka · いぶんか", "văn hoá khác", "異文化を理解するのは楽しいです。", "Tìm hiểu văn hoá khác thật thú vị."),
      W("宗教", "shūkyō · しゅうきょう", "tôn giáo", "宗教によって、食べない物があります。", "Tuỳ tôn giáo mà có những món không ăn."),
      W("尊重します", "sonchō shimasu · そんちょうします", "tôn trọng", "相手の考えを尊重します。", "Mình tôn trọng suy nghĩ của đối phương."),
      W("共通", "kyōtsū · きょうつう", "điểm chung", "二つの国には共通点があります。", "Hai nước có điểm chung."),
      W("地域", "chiiki · ちいき", "khu vực, vùng", "地域によって、方言が違います。", "Tuỳ vùng mà phương ngữ khác nhau."),
      W("個人", "kojin · こじん", "cá nhân", "個人の自由を大切にする国もあります。", "Có nước coi trọng tự do cá nhân."),
      W("集団", "shūdan · しゅうだん", "tập thể, nhóm", "日本では集団の和が大切にされます。", "Ở Nhật, sự hoà hợp của tập thể được coi trọng."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜にとって, 〜に対して, 〜によって", "Grammar: 〜にとって, 〜に対して, 〜によって"),
    body: {
      point: L("Đứng từ lập trường của ai (にとって), hướng tới đối tượng (に対して), tuỳ theo (によって)", "From someone's standpoint (にとって), toward a target (に対して), depending on (によって)"),
      rule: L(
        "N+にとって(は/も) = \"đối với N (xét từ góc nhìn, lợi hại của N)\", sau đó là phán đoán/đánh giá: 私にとって大切な物. Không dùng với hành động ý chí. " +
        "N+に対して = \"đối với/hướng tới N\" (thái độ, hành động nhắm vào đối tượng) hoặc \"trái lại với N\" (so sánh tương phản): 目上の人に対して丁寧に話す; 兄は社交的なのに対して、弟は内気だ. " +
        "N+によって = \"tuỳ theo N\" (kết quả khác nhau): 国によって違う; cũng có nghĩa \"bởi N\" (bị động): この絵は有名な画家によって描かれた.",
        "N+にとって(は/も) = \"for N (from N's viewpoint or interests)\", followed by a judgement: 私にとって大切な物. Not used with volitional actions. " +
        "N+に対して = \"toward N\" (attitude or action aimed at N) or \"in contrast to N\": 目上の人に対して丁寧に話す; 兄は社交的なのに対して、弟は内気だ. " +
        "N+によって = \"depending on N\" (results vary): 国によって違う; also \"by N\" (passive agent): この絵は有名な画家によって描かれた."
      ),
      examples: [
        E("私にとって、家族は一番大切です。", "Đối với mình, gia đình là quan trọng nhất."),
        E("日本人にとっては普通のことでも、外国人にとっては不思議なことがあります。", "Có những điều với người Nhật là bình thường nhưng với người nước ngoài thì lạ."),
        E("目上の人に対して、丁寧な言葉を使います。", "Với người bề trên, mình dùng lời lẽ lịch sự."),
        E("兄は社交的なのに対して、弟は内気です。", "Anh trai thì hướng ngoại, còn em trai thì nhút nhát."),
        E("国によって、挨拶の仕方が違います。", "Tuỳ nước mà cách chào hỏi khác nhau."),
        E("人によって、考え方は違います。", "Tuỳ người mà cách nghĩ khác nhau."),
      ],
      quiz: [
        fill("お年寄り___対して、席をゆずる。", "に", ["に", "で", "と"], ["Mẫu: 〜に対して.", "Pattern: 〜に対して."]),
        mc(["\"国によって違う\" nghĩa là gì?", "What does 国によって違う mean?"], ["Khác nhau tuỳ nước", "Giống nhau ở mọi nước", "Chỉ khác ở một nước"], 0),
        order(["私に", "とって、", "家族は大切です。"]),
        mc(["Câu nào nói về \"thái độ hướng tới đối tượng\"?", "Which sentence shows an attitude toward a target?"], ["客に対して、笑顔で話す。", "私にとって、仕事は大切だ。", "地域によって、料理が違う。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuyện văn hoá khác nhau", "Listening: talking about cultural differences"),
    body: {
      dialog: [
        D("A", "日本に来て、一番驚いたことは何ですか。", "Từ khi đến Nhật, điều làm bạn ngạc nhiên nhất là gì?"),
        D("B", "電車の中がとても静かなことです。私にとっては、新しい経験でした。", "Là trong tàu rất yên tĩnh. Với mình đó là một trải nghiệm mới."),
        D("A", "ベトナムでは違うんですか。", "Ở Việt Nam thì khác sao?"),
        D("B", "はい。人によって違いますが、電話で話す人も多いです。", "Vâng. Tuỳ người, nhưng nhiều người nói chuyện điện thoại."),
        D("A", "日本では、周りの人に対して迷惑をかけないことが大切なんです。", "Ở Nhật, việc không làm phiền người xung quanh rất quan trọng."),
        D("B", "分かってきました。国によって、常識が違いますね。", "Mình hiểu dần rồi. Tuỳ nước mà lẽ thường khác nhau nhỉ."),
        D("A", "そうですね。お互いを尊重することが大切だと思います。", "Đúng vậy. Mình nghĩ tôn trọng lẫn nhau là điều quan trọng."),
        D("B", "はい。違いを知るのは、とても面白いです。", "Vâng. Biết được những điểm khác biệt thật thú vị."),
      ],
      quiz: [
        mc(["B ngạc nhiên nhất về điều gì?", "What surprised B most?"], ["Tàu điện rất yên tĩnh", "Đồ ăn rất cay", "Mọi người nói rất nhanh"], 0),
        mc(["Ở Nhật điều gì được coi trọng?", "What is valued in Japan?"], ["Nói chuyện điện thoại trên tàu", "Không làm phiền người xung quanh", "Nói to"], 1),
        listen("国によって、常識が違いますね。", ["国によって、常識が違いますね。", "国によって、言葉が違いますね。", "人によって、常識が違いますね。"], 0),
        mc(["A nghĩ điều gì là quan trọng?", "What does A think is important?"], ["Tôn trọng lẫn nhau", "Học thật nhiều", "Đi du lịch"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: khác biệt văn hoá", "Talk to the AI teacher: cultural differences"),
    body: {
      goal: L("So sánh văn hoá Việt Nam và Nhật Bản: dùng 〜にとって, 〜に対して, 〜によって.", "Compare Vietnamese and Japanese culture using 〜にとって, 〜に対して and 〜によって."),
      mustUse: ["にとって", "にたいして", "によって", "ぶんか"],
      opener: { t: "日本とあなたの国では、文化が違うところがありますか。例を教えてください。", vi: "Văn hoá Nhật Bản và nước em có chỗ nào khác không? Em hãy kể ví dụ." },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng đúng 〜にとって, 〜に対して, 〜によって", "Uses 〜にとって, 〜に対して and 〜によって correctly"], ["So sánh có ví dụ cụ thể", "Compares with concrete examples"], ["Giọng nói tôn trọng, rõ ràng", "Respectful, clear delivery"]),
    },
  },
  task: {
    title: L("Bài tập: nói về một khác biệt văn hoá", "Task: speaking about a cultural difference"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: nêu một khác biệt văn hoá em biết, nói điều đó có ý nghĩa gì với em (〜にとって), thái độ với người khác (〜に対して) và vì sao nó khác nhau (〜によって).", "Say 4 to 5 sentences: describe a cultural difference you know, what it means to you (〜にとって), the attitude toward others (〜に対して) and why it varies (〜によって)."),
      model: { t: "国によって、挨拶の仕方が違います。日本人は目上の人に対してお辞儀をします。私にとって、握手は自然ですが、お辞儀は新しい文化です。", vi: "Tuỳ nước mà cách chào khác nhau. Người Nhật cúi chào người bề trên. Với mình, bắt tay là điều tự nhiên, còn cúi chào là văn hoá mới." },
      rubric: R(["Dùng đủ ba mẫu câu", "Uses all three patterns"], ["Ví dụ rõ ràng, tôn trọng", "Clear, respectful example"], ["Nói tự nhiên", "Natural delivery"]),
    },
  },
  test: [
    mc(["\"価値観\" nghĩa là gì?", "What does 価値観 mean?"], ["Giá trị quan", "Hiểu lầm", "Tôn giáo"], 0),
    mc(["\"偏見\" nghĩa là gì?", "What does 偏見 mean?"], ["Sự đa dạng", "Định kiến", "Điểm chung"], 1),
    mc(["\"尊重します\" nghĩa là gì?", "What does 尊重します mean?"], ["Tôn trọng", "Hiểu lầm", "Ganh tị"], 0),
    mc(["\"私にとって大切\" nghĩa là gì?", "What does 私にとって大切 mean?"], ["Mình làm cho quan trọng", "Quan trọng đối với mình", "Quan trọng hơn mình"], 1),
    fill("地域___よって、料理が違います。", "に", ["に", "で", "を"]),
    fill("先生___対して、丁寧に話します。", "に", ["に", "で", "を"]),
    fill("日本人___とって、普通のことです。", "に", ["に", "で", "を"]),
    fill("兄は活発なの___対して、弟は静かです。", "に", ["に", "で", "を"]),
    order(["人に", "よって", "考え方が違います。"]),
    order(["異文化を", "理解する", "ことは大切です。"]),
    listen("相手の考えを尊重します。", ["相手の考えを尊重します。", "相手の考えを無視します。", "相手の国を尊重します。"], 0),
    listen("言葉の違いで、誤解が生まれました。", ["言葉の違いで、誤解が生まれました。", "言葉の違いで、友達が増えました。", "文化の違いで、誤解が生まれました。"], 0),
  ],
});
