/* Chương 1: Cuộc sống ở trường (Vてください) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(1, {
  title: L("Cuộc sống ở trường", "School life"),
  cando: {
    vi: ["Nhờ bạn hoặc thầy cô làm việc gì đó bằng 〜てください", "Hiểu các chỉ dẫn quen thuộc trong lớp", "Chia động từ sang dạng て"],
    en: ["I can ask someone to do something with 〜てください", "I can follow common instructions in class", "I can form the て-form of verbs"],
  },
  vocab: {
    title: L("Từ vựng: lớp học", "Vocabulary: the classroom"),
    words: [
      { t: "きょうしつ", vi: "phòng học, lớp học", ipa: "kyōshitsu · 教室", ex: "きょうしつにはいります。", exVi: "Mình vào lớp học." },
      { t: "しゅくだい", vi: "bài tập về nhà", ipa: "shukudai · 宿題", ex: "しゅくだいをだします。", exVi: "Mình nộp bài tập về nhà." },
      { t: "じゅぎょう", vi: "tiết học", ipa: "jugyō · 授業", ex: "じゅぎょうはくじからです。", exVi: "Tiết học bắt đầu từ 9 giờ." },
      { t: "しけん", vi: "bài kiểm tra", ipa: "shiken · 試験", ex: "あしたはしけんです。", exVi: "Ngày mai có bài kiểm tra." },
      { t: "ひらきます", vi: "mở (sách)", ipa: "hirakimasu · 開きます", ex: "ほんをひらきます。", exVi: "Mình mở sách ra." },
      { t: "よみます", vi: "đọc", ipa: "yomimasu · 読みます", ex: "こえにだしてよみます。", exVi: "Mình đọc thành tiếng." },
      { t: "かきます", vi: "viết", ipa: "kakimasu · 書きます", ex: "ノートになまえをかきます。", exVi: "Mình viết tên vào vở." },
      { t: "ききます", vi: "nghe, hỏi", ipa: "kikimasu · 聞きます", ex: "せんせいのはなしをききます。", exVi: "Mình nghe thầy cô nói." },
      { t: "はなします", vi: "nói, nói chuyện", ipa: "hanashimasu · 話します", ex: "ともだちとにほんごではなします。", exVi: "Mình nói chuyện với bạn bằng tiếng Nhật." },
      { t: "たちます", vi: "đứng dậy", ipa: "tachimasu · 立ちます", ex: "せんせいがきたら、たちます。", exVi: "Khi thầy cô đến thì cả lớp đứng dậy." },
      { t: "すわります", vi: "ngồi xuống", ipa: "suwarimasu · 座ります", ex: "いすにすわります。", exVi: "Mình ngồi xuống ghế." },
      { t: "まちます", vi: "đợi, chờ", ipa: "machimasu · 待ちます", ex: "ここでともだちをまちます。", exVi: "Mình đợi bạn ở đây." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: Vてください", "Grammar: V-te kudasai"),
    body: {
      point: L("Nhờ ai làm gì với dạng て + ください", "Asking someone to do something: て-form + ください"),
      rule: L(
        "Dạng て + ください = \"hãy ... giúp mình\". Cách chia từ dạng ます: 〜きます→〜いて (かきます→かいて), 〜みます/〜びます→〜んで (よみます→よんで), " +
        "〜ちます/〜ります/〜います→〜って (まちます→まって), 〜します→〜して (はなします→はなして). Nhóm bỏ ます thêm て: たべます→たべて, みます→みて. " +
        "Bất quy tắc: します→して, きます→きて. Ngoại lệ: いきます→いって.",
        "て-form + ください = \"please do ...\". From the ます-form: 〜きます→〜いて (かきます→かいて), 〜みます/〜びます→〜んで (よみます→よんで), " +
        "〜ちます/〜ります/〜います→〜って (まちます→まって), 〜します→〜して (はなします→はなして). Drop ます and add て for たべます→たべて, みます→みて. " +
        "Irregular: します→して, きます→きて. Exception: いきます→いって."
      ),
      examples: [
        { t: "ここになまえをかいてください。", vi: "Hãy viết tên vào đây." },
        { t: "ほんをひらいてください。", vi: "Hãy mở sách ra." },
        { t: "ここにすわってください。", vi: "Mời bạn ngồi ở đây." },
        { t: "ちょっとまってください。", vi: "Xin hãy đợi một chút." },
        { t: "せんせいのはなしをきいてください。", vi: "Hãy nghe thầy cô nói." },
        { t: "もういちどよんでください。", vi: "Hãy đọc lại một lần nữa." },
      ],
      quiz: [
        fill("ここになまえを___ください。", "かいて", ["かいて", "かいで", "かって"], ["Đuôi 〜きます đổi thành 〜いて: かきます→かいて.", "〜きます becomes 〜いて: かきます→かいて."]),
        mc(["Dạng て của よみます là gì?", "What is the て-form of よみます?"], ["よんで", "よいて", "よって"], 0, ["〜みます→〜んで.", "〜みます→〜んで."]),
        order(["ほんを", "ひらいて", "ください。"]),
        mc(["Muốn nhờ bạn đợi một chút thì nói gì?", "How do you ask someone to wait a moment?"], ["ちょっとまってください。", "ちょっとまちます。", "ちょっとまちましたか。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: trong giờ học", "Listening: in class"),
    body: {
      dialog: [
        { who: "A", t: "みなさん、おはよう。ほんをひらいてください。", vi: "Các em, chào buổi sáng. Hãy mở sách ra." },
        { who: "B", t: "せんせい、なんページですか。", vi: "Cô ơi, trang mấy ạ?" },
        { who: "A", t: "じゅうページです。このところをよんでください。", vi: "Trang 10. Hãy đọc phần này." },
        { who: "B", t: "すみません、もういちどはなしてください。", vi: "Xin lỗi, cô nói lại một lần nữa ạ." },
        { who: "A", t: "いいですよ。じゅうページです。", vi: "Được chứ. Trang 10." },
        { who: "B", t: "わかりました。ありがとうございます。", vi: "Em hiểu rồi ạ. Em cảm ơn cô." },
        { who: "A", t: "それから、しゅくだいにはなまえをかいてください。", vi: "Còn nữa, hãy ghi tên vào bài tập về nhà." },
        { who: "B", t: "はい、かきます。", vi: "Vâng, em sẽ ghi." },
      ],
      quiz: [
        mc(["Cô giáo bảo mở sách trang mấy?", "Which page does the teacher say?"], ["Trang 5", "Trang 10", "Trang 20"], 1),
        mc(["Học sinh xin cô làm gì?", "What does the student ask the teacher to do?"], ["Nói lại một lần nữa", "Cho nghỉ", "Cho ngồi xuống"], 0),
        listen("もういちどはなしてください。", ["もういちどはなしてください。", "ここにすわってください。", "ちょっとまってください。"], 0),
        mc(["Cuối cùng cô dặn gì?", "What does the teacher say at the end?"], ["Ghi tên vào bài tập", "Làm bài kiểm tra", "Đóng sách lại"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: trong lớp", "Talk to the AI teacher: in class"),
    body: {
      goal: L("Nhờ thầy cô hoặc bạn làm việc gì đó bằng 〜てください (mở sách, nói lại, đợi một chút).", "Ask the teacher or a classmate to do things with 〜てください (open the book, say it again, wait)."),
      mustUse: ["てください", "ひらいて", "まって", "すみません"],
      opener: { t: "みなさん、おはよう。きょうのじゅぎょうをはじめます。", vi: "Chào các em. Chúng ta bắt đầu tiết học hôm nay." },
      persona: "buddy",
      sit: "teacher",
      rubric: [
        { k: "phrases", vi: "Dùng đúng dạng 〜てください", en: "Uses 〜てください correctly" },
        { k: "sentences", vi: "Chia động từ sang dạng て đúng", en: "Forms the て-form correctly" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: nhờ bạn trong lớp", "Task: asking a classmate for help"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu nhờ bạn cùng lớp: nhờ đợi một chút, nhờ nói lại, nhờ mở sách.", "Say 3 to 4 sentences asking a classmate: wait a moment, say it again, open the book."),
      model: { t: "すみません、ちょっとまってください。もういちどはなしてください。ほんをひらいてください。", vi: "Xin lỗi, hãy đợi một chút. Hãy nói lại một lần nữa. Hãy mở sách ra." },
      rubric: [
        { k: "phrases", vi: "Dùng 〜てください ít nhất hai lần", en: "Uses 〜てください at least twice" },
        { k: "sentences", vi: "Dạng て chia đúng", en: "て-forms are correct" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"しゅくだい\" nghĩa là gì?", "What does しゅくだい mean?"], ["Bài tập về nhà", "Bài kiểm tra", "Phòng học"], 0),
    mc(["Dạng て của すわります là gì?", "What is the て-form of すわります?"], ["すわって", "すわいて", "すわんで"], 0),
    mc(["Dạng て của たべます là gì?", "What is the て-form of たべます?"], ["たべって", "たべて", "たべんで"], 1),
    mc(["Muốn nhờ \"hãy đọc\" thì nói gì?", "How do you say \"please read\"?"], ["よんでください。", "よみてください。", "よってください。"], 0),
    fill("ここにすわって___。", "ください", ["ください", "います", "ですか"]),
    fill("ほんをひらい___ください。", "て", ["て", "で", "た"]),
    fill("ちょっとま___ください。", "って", ["って", "いて", "んで"]),
    fill("もういちどはなし___ください。", "て", ["て", "って", "んで"]),
    order(["ここに", "なまえを", "かいて", "ください。"]),
    order(["せんせいの", "はなしを", "きいて", "ください。"]),
    listen("ほんをひらいてください。", ["ほんをよんでください。", "ほんをひらいてください。", "ほんをかいてください。"], 1),
    listen("ここにすわってください。", ["ここにすわってください。", "ここでまってください。", "ここにたってください。"], 0),
  ],
});
