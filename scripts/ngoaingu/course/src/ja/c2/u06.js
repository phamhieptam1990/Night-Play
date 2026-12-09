/* Chương 6: Văn học và ẩn dụ (〜かのようだ / 〜かのごとく / 〜さながら) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(6, {
  title: L("Văn học và ẩn dụ", "Literature and metaphor"),
  cando: {
    vi: ["So sánh theo lối văn học bằng 〜かのようだ, 〜かのごとく, 〜さながら", "Nhận ra và giải thích phép ẩn dụ, nhân hoá, tượng trưng trong văn bản", "Nói cảm nhận về một tác phẩm văn học một cách có chiều sâu"],
    en: ["I can make literary comparisons with 〜かのようだ, 〜かのごとく and 〜さながら", "I can recognise and explain metaphor, personification and symbolism in a text", "I can discuss my response to a literary work in depth"],
  },
  vocab: {
    title: L("Từ vựng: văn học và ẩn dụ", "Vocabulary: literature and metaphor"),
    words: [
      W("比喩", "hiyu · ひゆ", "phép ẩn dụ, so sánh", "この小説は比喩が巧みです。", "Cuốn tiểu thuyết này dùng ẩn dụ rất khéo."),
      W("隠喩", "in'yu · いんゆ", "ẩn dụ (không dùng từ so sánh)", "「人生は旅だ」は隠喩の例です。", "\"Đời là một chuyến đi\" là một ví dụ về ẩn dụ."),
      W("擬人法", "gijinhō · ぎじんほう", "phép nhân hoá", "「風が囁く」は擬人法です。", "\"Gió thì thầm\" là phép nhân hoá."),
      W("象徴", "shōchō · しょうちょう", "biểu tượng, tượng trưng", "白い鳥は自由の象徴として描かれている。", "Con chim trắng được miêu tả như biểu tượng của tự do."),
      W("情景描写", "jōkei byōsha · じょうけいびょうしゃ", "miêu tả cảnh vật", "冒頭の情景描写が印象的だ。", "Đoạn miêu tả cảnh ở phần mở đầu thật ấn tượng."),
      W("余韻", "yoin · よいん", "dư âm, dư vị", "読み終えた後も深い余韻が残った。", "Sau khi đọc xong vẫn còn đọng lại một dư âm sâu."),
      W("行間", "gyōkan · ぎょうかん", "khoảng giữa các dòng, ý ngầm", "行間を読むことが大切だ。", "Điều quan trọng là đọc được ý nằm giữa các dòng."),
      W("暗示", "anji · あんじ", "ám chỉ, gợi ý ngầm", "結末は主人公の死を暗示している。", "Phần kết ám chỉ cái chết của nhân vật chính."),
      W("風刺", "fūshi · ふうし", "châm biếm", "この作品は社会を風刺している。", "Tác phẩm này châm biếm xã hội."),
      W("文体", "buntai · ぶんたい", "văn phong", "作家ごとに独特の文体がある。", "Mỗi nhà văn có một văn phong riêng."),
      W("心情", "shinjō · しんじょう", "tâm trạng, nỗi lòng", "登場人物の心情が丁寧に描かれている。", "Tâm trạng của nhân vật được miêu tả tỉ mỉ."),
      W("読後感", "dokugokan · どくごかん", "cảm giác sau khi đọc", "読後感の爽やかな作品だ。", "Đây là tác phẩm để lại cảm giác nhẹ nhàng sau khi đọc."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜かのようだ / 〜かのごとく / 〜さながら", "Grammar: 〜かのようだ / 〜かのごとく / 〜さながら"),
    body: {
      point: L("So sánh \"như thể là…\" theo lối văn viết, văn học", "\"As if…\" comparisons in written and literary style"),
      rule: L(
        "〜かのようだ = \"như thể là…\" (thực tế không phải vậy): Vế trước là thể thường, danh từ và tính từ な bỏ だ/dùng である: 夢であるかのようだ. Văn viết cổ hơn dùng 〜かのごとく (trạng từ) / 〜かのごとき (bổ nghĩa danh từ). " +
        "さながら + danh từ + のようだ = \"hệt như…\": 嵐さながらの混乱. さながら hay đứng trước 〜のようだ/〜のごとし, mang sắc thái văn chương. Khác với 〜ようだ thường (suy đoán), かのようだ ngầm nói rằng điều đó KHÔNG có thật.",
        "〜かのようだ = \"as if…\" (it is actually not so): plain form before か; nouns and な-adjectives drop だ or use である: 夢であるかのようだ. The more literary 〜かのごとく (adverb) / 〜かのごとき (before a noun). " +
        "さながら + noun + のようだ = \"just like…\": 嵐さながらの混乱. さながら is literary and usually pairs with のようだ/のごとし. Unlike plain 〜ようだ (inference), かのようだ implies that it is NOT really so."
      ),
      examples: [
        E("彼女は何事もなかったかのように微笑んだ。", "Cô ấy mỉm cười như thể chẳng có chuyện gì xảy ra."),
        E("その知らせを聞いて、時間が止まったかのようだった。", "Nghe tin ấy, cứ như thể thời gian đã ngừng trôi."),
        E("老人は我が子を語るかのごとく、その村を愛おしそうに語った。", "Ông lão kể về ngôi làng ấy đầy trìu mến, như thể kể về chính con mình."),
        E("祭りの夜、街は昼さながらの明るさだった。", "Đêm lễ hội, phố phường sáng hệt như ban ngày."),
        E("会場は戦場さながらの緊張感に包まれていた。", "Hội trường chìm trong bầu không khí căng thẳng chẳng khác gì chiến trường."),
        E("彼は自分が主役であるかのごとく振る舞った。", "Anh ta cư xử như thể mình là nhân vật chính."),
      ],
      quiz: [
        fill("彼は全てを知っている___ように話した。", "かの", ["かの", "ばかり", "ところ"], ["Cần \"かの\": 〜かのように = như thể….", "The blank needs かの: 〜かのように = as if…."]),
        mc(["\"夢であるかのようだ\" nghĩa là gì?", "What does 夢であるかのようだ mean?"], ["Như thể là mơ (thực ra không phải)", "Chắc chắn là mơ", "Không bao giờ mơ"], 0),
        order(["街は", "昼さながらの", "明るさだった。"]),
        mc(["Chỗ trống: 嵐___の混乱 (hỗn loạn hệt như bão)", "Fill: 嵐___の混乱 (chaos just like a storm)"], ["ばかり", "さながら", "からには"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về một cuốn tiểu thuyết", "Listening: discussing a novel"),
    body: {
      dialog: [
        D("A", "昨日の読書会で扱った小説、どうでしたか。", "Cuốn tiểu thuyết hôm qua bàn ở buổi đọc sách, bạn thấy sao?"),
        D("B", "冒頭の情景描写が見事でした。霧の町が、まるで生き物であるかのようでした。", "Đoạn miêu tả cảnh mở đầu thật tuyệt. Thị trấn trong sương cứ như một sinh vật sống."),
        D("A", "ええ。あの霧は主人公の不安の象徴ではないでしょうか。", "Vâng. Làn sương ấy chẳng phải là biểu tượng cho nỗi bất an của nhân vật chính sao?"),
        D("B", "私もそう思います。結末も、はっきり書かずに暗示にとどめていますね。", "Tôi cũng nghĩ vậy. Phần kết cũng không viết rõ mà chỉ dừng ở việc gợi ý ngầm."),
        D("A", "だからこそ、読み終えた後に深い余韻が残るのでしょう。", "Chính vì thế mà sau khi đọc xong mới đọng lại dư âm sâu."),
        D("B", "行間を読む楽しさを教えてくれる作品でした。", "Đó là tác phẩm dạy cho tôi niềm vui đọc ý giữa các dòng."),
        D("A", "社会への風刺も含まれていますよね。", "Trong đó cũng có cả sự châm biếm xã hội nhỉ."),
        D("B", "ええ。さながら現代の寓話のようです。", "Vâng. Hệt như một ngụ ngôn của thời hiện đại."),
      ],
      quiz: [
        mc(["Thị trấn trong sương được ví như gì?", "What is the foggy town compared to?"], ["Một sinh vật sống", "Một giấc mơ", "Một bức tranh"], 0),
        mc(["Làn sương tượng trưng cho điều gì?", "What does the fog symbolise?"], ["Nỗi bất an của nhân vật chính", "Niềm hạnh phúc", "Mùa đông"], 0),
        listen("結末は暗示にとどめている。", ["結末は暗示にとどめている。", "結末ははっきり書かれている。", "結末は存在しない。"], 0),
        mc(["B nhận xét tác phẩm cuối cùng như thế nào?", "How does B sum up the work?"], ["Hệt như ngụ ngôn hiện đại", "Là truyện trinh thám", "Là tiểu sử"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: cảm nhận về tác phẩm", "Talk to the AI teacher: your response to a work"),
    body: {
      goal: L("Nói cảm nhận về một tác phẩm: chỉ ra ẩn dụ hoặc biểu tượng, dùng 〜かのようだ và 〜さながら.", "Discuss a work: point out a metaphor or symbol using 〜かのようだ and 〜さながら."),
      mustUse: ["かのよう", "さながら", "ひゆ", "よいん"],
      opener: { t: "最近読んだ作品について、印象に残った比喩を教えてください。", vi: "Hãy kể về phép ẩn dụ để lại ấn tượng trong tác phẩm bạn đọc gần đây." },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜かのようだ / 〜さながら", "Uses 〜かのようだ / 〜さながら correctly"], ["Giải thích được ẩn dụ hoặc biểu tượng", "Explains a metaphor or symbol"], ["Mạch lạc, có chiều sâu", "Coherent and thoughtful"]),
    },
  },
  task: {
    title: L("Bài tập: phân tích một đoạn văn", "Task: analysing a passage"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu về một tác phẩm: nêu một ẩn dụ hoặc biểu tượng, dùng 〜かのようだ và 〜さながら, và nói về dư âm của tác phẩm.", "Say 4 to 5 sentences about a work: name a metaphor or symbol, use 〜かのようだ and 〜さながら, and talk about its lingering effect."),
      model: { t: "この小説では、霧が不安の象徴として描かれています。霧の町は、生き物であるかのようでした。結末は、さながら一枚の絵のように静かで、深い余韻が残りました。", vi: "Trong tiểu thuyết này, sương mù được miêu tả như biểu tượng của bất an. Thị trấn sương cứ như một sinh vật sống. Phần kết lặng lẽ hệt như một bức tranh, để lại dư âm sâu." },
      rubric: R(["Có ẩn dụ/biểu tượng và dư âm", "Includes a metaphor/symbol and a lingering effect"], ["Dùng 〜かのようだ, 〜さながら đúng", "Uses 〜かのようだ, 〜さながら correctly"], ["Trôi chảy, giàu hình ảnh", "Fluent and vivid"]),
    },
  },
  test: [
    mc(["\"象徴\" nghĩa là gì?", "What does 象徴 mean?"], ["Biểu tượng", "Châm biếm", "Văn phong"], 0),
    mc(["\"行間を読む\" nghĩa là gì?", "What does 行間を読む mean?"], ["Đọc hiểu ý ngầm", "Đọc nhanh", "Đọc to"], 0),
    mc(["\"風刺\" nghĩa là gì?", "What does 風刺 mean?"], ["Châm biếm", "Dư âm", "Ẩn dụ"], 0),
    mc(["\"余韻\" nghĩa là gì?", "What does 余韻 mean?"], ["Dư âm, dư vị", "Cảnh vật", "Tâm trạng"], 0),
    fill("何事もなかった___ように笑った。", "かの", ["かの", "ばかり", "うちに"], ["かの ghép với ように: 〜かのように.", "かの pairs with ように: 〜かのように."]),
    fill("会場は戦場___の緊張感だった。", "さながら", ["さながら", "ばかり", "ずくめ"]),
    fill("結末は主人公の死を___している。", "暗示", ["暗示", "風刺", "文体"]),
    fill("読み終えた後も深い___が残った。", "余韻", ["余韻", "比喩", "行間"]),
    order(["時間が", "止まった", "かのようだった。"]),
    order(["老人は", "我が子を語る", "かのごとく", "話した。"]),
    listen("霧の町は生き物であるかのようだった。", ["霧の町は生き物であるかのようだった。", "霧の町は静かだった。", "霧は存在しなかった。"], 0),
    listen("行間を読むことが大切だ。", ["行間を読むことが大切だ。", "行間は読まなくてよい。", "文体を読むことが大切だ。"], 0),
  ],
});
