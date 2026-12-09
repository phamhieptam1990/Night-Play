/* Chương 7: Văn hoá và lịch sử (〜ものだ / 〜ことだ / 〜とされている) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(7, {
  title: L("Văn hoá và lịch sử", "Culture and history"),
  cando: {
    vi: ["Nói về lẽ thường, cảm khái bằng 〜ものだ", "Đưa lời khuyên bằng 〜ことだ", "Dẫn quan điểm chung bằng 〜とされている"],
    en: ["I can state common truths and reminisce with 〜ものだ", "I can give advice with 〜ことだ", "I can cite a general view with 〜とされている"],
  },
  vocab: {
    title: L("Từ vựng: văn hoá và lịch sử", "Vocabulary: culture and history"),
    words: [
      W("伝統", "dentō · でんとう", "truyền thống", "日本の伝統文化を次の世代に伝えたい。", "Mình muốn truyền văn hoá truyền thống của Nhật cho thế hệ sau."),
      W("文化遺産", "bunka isan · ぶんかいさん", "di sản văn hoá", "この寺は世界文化遺産に登録されている。", "Ngôi chùa này được đăng ký là di sản văn hoá thế giới."),
      W("風習", "fūshū · ふうしゅう", "phong tục", "地方ごとに独特の風習が残っている。", "Mỗi địa phương vẫn còn những phong tục độc đáo riêng."),
      W("継承", "keishō · けいしょう", "kế thừa, truyền lại", "伝統工芸の継承者が不足している。", "Đang thiếu người kế thừa nghề thủ công truyền thống."),
      W("起源", "kigen · きげん", "nguồn gốc", "この祭りの起源は千年以上前にさかのぼる。", "Nguồn gốc của lễ hội này có từ hơn nghìn năm trước."),
      W("江戸時代", "Edo jidai · えどじだい", "thời Edo", "江戸時代には、庶民の文化が大きく発展した。", "Thời Edo văn hoá của dân thường phát triển mạnh."),
      W("文化財", "bunkazai · ぶんかざい", "di vật, tài sản văn hoá", "貴重な文化財を保護する法律がある。", "Có luật bảo vệ các tài sản văn hoá quý giá."),
      W("由来", "yurai · ゆらい", "nguồn gốc, xuất xứ", "地名の由来を調べるのは面白い。", "Tìm hiểu nguồn gốc của địa danh thật thú vị."),
      W("衰退", "suitai · すいたい", "suy thoái, mai một", "過疎化によって、地域の祭りが衰退している。", "Do dân cư thưa thớt, lễ hội địa phương đang mai một."),
      W("価値観", "kachikan · かちかん", "giá trị quan", "世代によって価値観は大きく異なる。", "Giá trị quan khác nhau nhiều tuỳ thế hệ."),
      W("先人", "senjin · せんじん", "người đi trước", "先人の知恵に学ぶことは多い。", "Có nhiều điều để học từ trí tuệ của người đi trước."),
      W("守り継ぐ", "mamoritsugu · まもりつぐ", "gìn giữ và truyền lại", "祖父の代から守り継いできた味です。", "Đây là hương vị được gìn giữ từ đời ông."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜ものだ / 〜ことだ / 〜とされている", "Grammar: 〜ものだ / 〜ことだ / 〜とされている"),
    body: {
      point: L("Lẽ thường và cảm khái, lời khuyên, quan điểm chung", "Common truth and nostalgia, advice, general view"),
      rule: L(
        "V辞書形／V-ない形 + ものだ = \"vốn dĩ là…, nên…\": nói chân lý, đạo lý hoặc lẽ thường; còn V過去形 + ものだ = \"ngày xưa hay…\" (hồi tưởng, cảm khái): 子どもは遊ぶものだ／昔はよく川で泳いだものだ. " +
        "V辞書形／V-ない形 + ことだ = \"nên…, hãy…\": lời khuyên mạnh mẽ của người trên với người dưới, không dùng với người trên: 合格したければ、毎日勉強することだ. " +
        "N／普通形 + とされている = \"được coi là…, người ta cho rằng…\": dẫn quan điểm chung, kết quả nghiên cứu hay truyền thống, giọng khách quan: この祭りは千年前に始まったとされている.",
        "V-dict / V-nai + ものだ = \"it is natural that…, one should…\": common truth or moral; V-past + ものだ = \"I used to…\" (nostalgia): 子どもは遊ぶものだ／昔はよく川で泳いだものだ. " +
        "V-dict / V-nai + ことだ = \"you should…\": firm advice from a senior to a junior, not used to a superior: 合格したければ、毎日勉強することだ. " +
        "N / plain form + とされている = \"is regarded as…, is said to be…\": an objective way to cite a general view, research or tradition: この祭りは千年前に始まったとされている."
      ),
      examples: [
        E("人は年をとると、昔を懐かしく思うものだ。", "Con người khi có tuổi vốn dĩ hay nhớ về ngày xưa."),
        E("子どものころ、夏になると、毎日川で遊んだものだ。", "Hồi nhỏ cứ đến mùa hè là ngày nào mình cũng chơi ở sông."),
        E("失敗を恐れず、まず挑戦してみることだ。", "Đừng sợ thất bại, trước hết hãy thử thách bản thân."),
        E("伝統を守りたければ、若い世代に伝えることだ。", "Nếu muốn giữ gìn truyền thống thì hãy truyền lại cho thế hệ trẻ."),
        E("この神社は、平安時代に建てられたとされている。", "Ngôi đền này được cho là đã được xây vào thời Heian."),
        E("お茶は、鎌倉時代に中国から伝わったとされている。", "Trà được cho là đã truyền từ Trung Quốc sang vào thời Kamakura."),
      ],
      quiz: [
        fill("この橋は江戸時代に作られた___されている。", "と", ["と", "が", "も"], ["Mẫu đúng là 〜とされている.", "The pattern is 〜とされている."]),
        mc(["\"毎日練習することだ\" mang sắc thái nào?", "What nuance does 毎日練習することだ carry?"], ["Lời khuyên mạnh mẽ", "Lời hồi tưởng", "Lời phủ định"], 0),
        order(["昔はよく", "この川で", "泳いだ", "ものだ。"]),
        mc(["Câu nào là hồi tưởng \"hồi đó hay…\"?", "Which sentence means \"I used to…\"?"], ["学生のころは、よく徹夜したものだ。", "学生は勉強するものだ。", "学生は勉強することだ。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: hướng dẫn viên giới thiệu ngôi đền", "Listening: a guide introduces a temple"),
    body: {
      dialog: [
        D("A", "こちらの寺は、いつごろ建てられたのですか。", "Ngôi chùa này được xây vào khoảng khi nào vậy?"),
        D("B", "八世紀に建てられたとされています。", "Người ta cho rằng nó được xây vào thế kỷ thứ tám."),
        D("A", "ずいぶん古いですね。今も残っているのは驚きです。", "Cổ thật nhỉ. Việc nó còn đến nay thật đáng ngạc nhiên."),
        D("B", "ええ。先人が大切に守り継いできたからです。", "Vâng. Vì người đi trước đã giữ gìn và truyền lại cẩn thận."),
        D("A", "最近は、伝統行事に参加する若者が減っているそうですね。", "Nghe nói gần đây người trẻ tham gia các lễ hội truyền thống ít đi."),
        D("B", "そうなんです。私も子どものころは、毎年祭りに出たものです。", "Đúng vậy. Hồi nhỏ năm nào tôi cũng đi lễ hội."),
        D("A", "どうすれば、若い人が興味を持つでしょうか。", "Làm thế nào để người trẻ quan tâm đây?"),
        D("B", "まずは実際に体験してもらうことです。", "Trước hết là để họ trực tiếp trải nghiệm."),
      ],
      quiz: [
        mc(["Ngôi chùa được cho là xây vào lúc nào?", "When is the temple said to have been built?"], ["Thế kỷ thứ tám", "Thế kỷ thứ mười tám", "Thời Meiji"], 0),
        mc(["Vì sao ngôi chùa còn lại đến nay?", "Why does the temple still exist?"], ["Vì được xây lại gần đây", "Vì người đi trước giữ gìn cẩn thận", "Vì nằm trên núi"], 1),
        listen("子どものころは、毎年祭りに出たものです。", ["子どものころは、毎年祭りに出たものです。", "子どものころは、毎年祭りに出ることです。", "子どものころは、毎年祭りに出るものです。"], 0),
        mc(["B đề xuất điều gì để thu hút người trẻ?", "What does B suggest to attract young people?"], ["Quảng cáo trên mạng", "Cho họ trực tiếp trải nghiệm", "Giảm giá vé"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giới thiệu văn hoá truyền thống", "Talk to the AI teacher: introducing a tradition"),
    body: {
      goal: L("Giới thiệu một nét văn hoá hoặc lịch sử: dùng 〜とされている để nêu nguồn gốc, 〜ものだ để nói cảm khái, 〜ことだ để đưa lời khuyên.", "Introduce a cultural or historical topic: use 〜とされている for origins, 〜ものだ for reminiscing and 〜ことだ for advice."),
      mustUse: ["とされている", "ものだ", "ことだ", "でんとう"],
      opener: { t: "あなたの国の伝統行事について教えてください。いつ始まったのですか。", vi: "Hãy kể cho tôi về một lễ hội truyền thống của nước bạn. Nó bắt đầu từ khi nào?" },
      persona: "buddy",
      sit: "discussion",
      rubric: R(["Dùng đúng 〜ものだ / 〜ことだ / 〜とされている", "Uses 〜ものだ / 〜ことだ / 〜とされている correctly"], ["Giải thích nguồn gốc và ý nghĩa rõ ràng", "Explains the origin and meaning clearly"], ["Văn phong trang trọng, mạch lạc", "Formal, coherent style"]),
    },
  },
  task: {
    title: L("Bài tập: giới thiệu một lễ hội", "Task: introducing a festival"),
    body: {
      kind: "speak",
      prompt: L("Nói 5 đến 6 câu: nêu nguồn gốc (〜とされている), một kỷ niệm hồi nhỏ (〜たものだ) và lời khuyên cho người trẻ (〜ことだ).", "Say 5 to 6 sentences: state the origin (〜とされている), a childhood memory (〜たものだ) and advice for young people (〜ことだ)."),
      model: { t: "この祭りは、千年前に始まったとされています。子どものころは、毎年家族と見に行ったものです。若い人には、まず一度参加してみることだと言いたいです。", vi: "Lễ hội này được cho là đã bắt đầu từ nghìn năm trước. Hồi nhỏ năm nào tôi cũng cùng gia đình đi xem. Tôi muốn nói với người trẻ: trước hết hãy thử tham gia một lần." },
      rubric: R(["Dùng đủ ba mẫu câu đúng", "Uses all three patterns correctly"], ["Câu trang trọng, mạch lạc", "Formal, coherent sentences"], ["Nói rõ, tự nhiên", "Clear, natural delivery"]),
    },
  },
  test: [
    mc(["\"継承\" nghĩa là gì?", "What does 継承 mean?"], ["Kế thừa, truyền lại", "Suy thoái", "Nguồn gốc"], 0),
    mc(["\"衰退\" nghĩa là gì?", "What does 衰退 mean?"], ["Phát triển", "Suy thoái, mai một", "Phong tục"], 1),
    mc(["\"先人\" nghĩa là gì?", "What does 先人 mean?"], ["Người đi trước", "Trẻ em", "Khách du lịch"], 0),
    mc(["\"成功したければ、努力することだ\" mang nghĩa nào?", "What does 成功したければ、努力することだ mean?"], ["Đã từng nỗ lực", "Muốn thành công thì hãy nỗ lực", "Không cần nỗ lực"], 1),
    fill("この寺は八世紀に建てられた___されている。", "と", ["と", "に", "を"], ["Dẫn quan điểm chung: 〜とされている.", "Citing a general view: 〜とされている."]),
    fill("若いころは、よく夜遅くまで遊んだ___だ。", "もの", ["もの", "こと", "はず"]),
    fill("健康のためには、毎日歩く___だ。", "こと", ["こと", "もの", "わけ"]),
    fill("この料理は、中国から伝わった___されている。", "と", ["と", "が", "は"]),
    order(["この祭りは", "古くから", "続いている", "とされている。"]),
    order(["毎日", "日本語を", "話す", "ことだ。"]),
    listen("伝統を次の世代に守り継ぎたい。", ["伝統を次の世代に守り継ぎたい。", "伝統を次の世代に忘れさせたい。", "文化財を次の世代に守り継ぎたい。"], 0),
    listen("地方ごとに独特の風習が残っている。", ["地方ごとに独特の風習が残っている。", "地方ごとに独特の風習が消えている。", "都市ごとに独特の風習が残っている。"], 0),
  ],
});
