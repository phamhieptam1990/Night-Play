/* JLPT N3 1: 文字・語彙 + 読解 (từ N3, từ nối, đoạn văn ngắn) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
const P1 = "最近、スマホを使う時間が増えている。一方で、本を読む人の割合は減っている。つまり、情報は手に入りやすくなったが、じっくり考える時間は短くなったと言える。";
module.exports = unit(7, {
  title: L("N3 文字・語彙・読解: từ N3 và đoạn văn ngắn", "N3 Vocabulary & Reading: N3 words and short passages"),
  cando: {
    vi: ["Đọc đúng và hiểu từ ghép chữ Hán N3 thường gặp", "Nhận ra từ nối しかし・つまり・一方・そのため khi đọc đoạn văn", "Trả lời câu hỏi nội dung của một đoạn văn ngắn"],
    en: ["I can read and understand common N3 kanji compounds", "I can spot connectors such as しかし, つまり, 一方 and そのため in a passage", "I can answer content questions about a short passage"],
  },
  vocab: {
    title: L("Từ vựng: từ ghép chữ Hán N3", "Vocabulary: N3 kanji compounds"),
    words: [
      W("景気", "keiki · けいき", "tình hình kinh tế", "今年は景気がよくなってきました。", "Năm nay kinh tế đã khá lên."),
      W("状況", "jōkyō · じょうきょう", "tình hình, hoàn cảnh", "状況を説明してください。", "Hãy giải thích tình hình."),
      W("関係", "kankei · かんけい", "quan hệ, liên quan", "二つの問題には関係があります。", "Hai vấn đề này có liên quan với nhau."),
      W("経済", "keizai · けいざい", "kinh tế", "経済のニュースを毎朝読みます。", "Mình đọc tin kinh tế mỗi sáng."),
      W("社会", "shakai · しゃかい", "xã hội", "社会の変化は速いです。", "Xã hội thay đổi rất nhanh."),
      W("平均", "heikin · へいきん", "trung bình", "平均で週に三回運動します。", "Trung bình mỗi tuần mình tập thể dục ba lần."),
      W("割合", "wariai · わりあい", "tỉ lệ", "女性の割合が高くなりました。", "Tỉ lệ nữ giới đã tăng lên."),
      W("比べます", "kurabemasu · くらべます", "so sánh", "二つの店の値段を比べます。", "Mình so sánh giá của hai cửa hàng."),
      W("突然", "totsuzen · とつぜん", "đột nhiên", "突然、電気が消えました。", "Đột nhiên đèn tắt."),
      W("無駄", "muda · むだ", "lãng phí, vô ích", "時間を無駄にしたくありません。", "Mình không muốn lãng phí thời gian."),
    ],
  },
  grammar: {
    title: L("Cấu trúc: từ nối trong bài đọc", "Structure: connectors in a passage"),
    body: {
      point: L("Từ nối: しかし / 一方 / つまり / そのため", "Connectors: しかし / 一方 / つまり / そのため"),
      rule: L(
        "Câu hỏi 読解 N3 hay hỏi \"vì sao\" hoặc \"tác giả muốn nói gì\". Từ nối là chỗ bám: しかし・だが (nhưng) đảo ý; 一方 (mặt khác) nêu vế đối lập; つまり (nói cách khác) thường dẫn tới kết luận; そのため・だから (vì vậy) nêu kết quả. Đọc câu đứng ngay trước và sau từ nối trước khi chọn đáp án. Ví dụ: 「景気がよくなった。しかし、物の値段も上がった。」→ ý chính là giá cả cũng tăng.",
        "N3 reading questions often ask why or what the author means. Connectors are your anchors: しかし・だが (but) reverse the idea; 一方 (on the other hand) sets up a contrast; つまり (in other words) often leads into the conclusion; そのため・だから (therefore) give a result. Read the sentences just before and after the connector before choosing an answer. Example: 「景気がよくなった。しかし、物の値段も上がった。」 → the point is that prices also rose."),
      examples: [
        E("景気がよくなった。しかし、給料はあまり上がっていない。", "Kinh tế khá lên. Nhưng lương không tăng nhiều."),
        E("東京は便利だ。一方、家賃が高い。", "Tokyo tiện lợi. Mặt khác tiền thuê nhà cao."),
        E("社会が変わった。つまり、働き方も変わった。", "Xã hội đã thay đổi. Nói cách khác, cách làm việc cũng đổi."),
        E("雨が続いた。そのため、野菜の値段が上がった。", "Mưa kéo dài. Vì vậy giá rau tăng."),
      ],
      quiz: [
        mc(["「安い。___、品質はよくない。」Từ nối nào hợp?", "Which connector fits 「安い。___、品質はよくない。」?"], ["しかし", "そのため", "つまり"], 0),
        mc(["Chọn từ nối: 「雨が続いた。___、野菜が高くなった。」", "Which fits 「雨が続いた。___、野菜が高くなった。」?"], ["そのため", "一方", "しかし"], 0),
        mc(["Đọc: 「" + P1 + "」 Tác giả nói điều gì?", "Read: 「" + P1 + "」 What is the author saying?"], ["Dễ lấy thông tin nhưng ít thời gian suy nghĩ", "Mọi người đọc sách nhiều hơn", "Điện thoại không còn tiện lợi"], 0),
        fill("本を読む人は減っている。___、スマホの時間は増えている。", "一方", ["一方", "しかし", "つまり"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về khảo sát thói quen đọc", "Listening: talking about a reading survey"),
    body: {
      dialog: [
        D("A", "この調査を見てください。若い人の読書の時間の平均が出ています。", "Hãy xem khảo sát này. Có số liệu trung bình thời gian đọc sách của người trẻ."),
        D("B", "一日に十五分ですか。去年と比べると、少し減っていますね。", "Mỗi ngày 15 phút à. So với năm ngoái thì giảm một chút nhỉ."),
        D("A", "ええ。一方で、動画を見る時間は増えています。", "Ừ. Mặt khác, thời gian xem video lại tăng."),
        D("B", "つまり、本より動画のほうが人気だということですか。", "Nói cách khác là video được ưa chuộng hơn sách phải không?"),
        D("A", "そうとも言えますが、突然変わったわけではありません。", "Có thể nói vậy, nhưng nó không thay đổi đột ngột."),
        D("B", "社会の変化とも関係がありそうですね。", "Có vẻ cũng liên quan tới sự thay đổi của xã hội nhỉ."),
        D("A", "はい。この割合の変化を、来週の会議で発表します。", "Vâng. Tuần sau tôi sẽ trình bày sự thay đổi tỉ lệ này ở cuộc họp."),
        D("B", "楽しみにしています。", "Tôi rất mong chờ."),
      ],
      quiz: [
        mc(["Thời gian đọc sách trung bình mỗi ngày là bao lâu?", "What is the average daily reading time?"], ["15 phút", "30 phút", "60 phút"], 0),
        mc(["So với năm ngoái, thời gian đọc sách thế nào?", "How does reading time compare with last year?"], ["Giảm nhẹ", "Tăng mạnh", "Không đổi"], 0),
        mc(["Người A sẽ làm gì vào tuần sau?", "What will A do next week?"], ["Trình bày ở cuộc họp", "Làm khảo sát mới", "Mua sách"], 0),
        listen("平均で一日に十五分です。", ["平均で一日に十五分です。", "平均で一日に五十分です。", "平均で一週間に十五分です。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thảo luận số liệu", "Talk to the AI teacher: discussing figures"),
    body: {
      goal: L("Nói về một thay đổi trong xã hội (ví dụ thời gian dùng điện thoại), dùng từ nối しかし・一方・つまり và 平均・割合.", "Talk about a change in society (e.g. phone use), using the connectors しかし, 一方, つまり and the words 平均, 割合."),
      mustUse: ["しかし", "いっぽう", "つまり", "へいきん"],
      opener: { t: "最近、若い人の生活が変わってきたと言われています。どう思いますか。", vi: "Người ta nói gần đây cuộc sống của người trẻ đã thay đổi. Bạn nghĩ sao?" },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng các từ nối", "Uses the connectors correctly"], ["Nêu ý kiến có lý do và số liệu", "Gives an opinion with a reason and figures"], ["Nói mạch lạc", "Coherent speech"]),
    },
  },
  task: {
    title: L("Bài tập: tóm tắt một đoạn văn", "Task: summarise a passage"),
    body: {
      kind: "speak",
      prompt: L("Đọc lại đoạn văn ở bài ngữ pháp, rồi nói 3 câu tóm tắt: dùng 一方 và つまり.", "Re-read the passage from the grammar lesson, then say a 3-sentence summary using 一方 and つまり."),
      model: { t: "スマホを使う時間は増えています。一方で、本を読む人は減っています。つまり、じっくり考える時間が短くなったということです。", vi: "Thời gian dùng điện thoại đang tăng. Mặt khác, người đọc sách đang giảm. Nói cách khác, thời gian suy nghĩ kỹ đã ngắn đi." },
      rubric: R(["Dùng 一方 và つまり đúng chỗ", "Uses 一方 and つまり in the right places"], ["Tóm tắt đúng ý chính", "Summarises the main point accurately"], ["Nói trôi chảy", "Fluent speech"]),
    },
  },
  test: [
    mc(["「景気」の読み方は？ (cách đọc)", "How do you read 「景気」?"], ["けいき", "けいぎ", "かげき"], 0),
    mc(["「状況」の読み方は？ (cách đọc)", "How do you read 「状況」?"], ["じょうきょう", "しょうきょう", "じょうけい"], 0),
    mc(["「割合」の読み方は？ (cách đọc)", "How do you read 「割合」?"], ["わりあい", "かつごう", "わりごう"], 0),
    mc(["「平均」の読み方は？ (cách đọc)", "How do you read 「平均」?"], ["へいきん", "ひらきん", "へいぎん"], 0),
    mc(["「突然」の意味は？ (nghĩa)", "What does 「突然」 mean?"], ["Đột nhiên", "Dần dần", "Thỉnh thoảng"], 0),
    mc(["二つの店の値段を___。Từ nào hợp?", "Which verb fits 「二つの店の値段を___」?"], ["比べます", "増えます", "決まります"], 0),
    fill("彼は頭がいい。___、努力もしている。(thêm một ý nữa)", "その上", ["その上", "しかし", "そのため"]),
    mc(["Đọc: 「" + P1 + "」 Câu nào đúng với đoạn văn?", "Read: 「" + P1 + "」 Which statement matches the passage?"], ["Người đọc sách đang giảm", "Người đọc sách đang tăng", "Không ai dùng điện thoại"], 0),
    fill("給料は上がった。___、物の値段も上がった。", "しかし", ["しかし", "そのため", "つまり"]),
    order(["時間を", "無駄に", "したくありません。"]),
    listen("二つの問題には関係があります。", ["二つの問題には関係があります。", "二つの問題には関係がありません。", "二つの問題を比べます。"], 0),
    listen("突然、電気が消えました。", ["突然、電気が消えました。", "突然、電気がつきました。", "だんだん電気が消えました。"], 0),
  ],
});
