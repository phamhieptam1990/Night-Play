/* JLPT N4 2: 文法 (〜ようにする / 〜ようになる / 〜ことにする, thể ★) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
module.exports = unit(5, {
  title: L("N4 文法: ようにする・ようになる・ことにする (cố gắng, thay đổi, quyết định)", "N4 Grammar: ようにする, ようになる, ことにする"),
  cando: {
    vi: ["Phân biệt 〜ようにする (cố gắng), 〜ようになる (trở nên) và 〜ことにする (quyết định)", "Làm dạng bài sắp xếp câu có ★", "Điền đúng dạng động từ trước 〜ように・〜ことに"],
    en: ["I can tell 〜ようにする (try to), 〜ようになる (come to) and 〜ことにする (decide to) apart", "I can solve ★ sentence-order questions", "I can fill the right verb form before 〜ように and 〜ことに"],
  },
  vocab: {
    title: L("Từ vựng: phó từ và từ nối N4", "Vocabulary: N4 adverbs and connectors"),
    words: [
      W("最近", "saikin · さいきん", "gần đây", "最近、夜早く寝るようにしています。", "Gần đây mình cố gắng đi ngủ sớm."),
      W("毎晩", "maiban · まいばん", "mỗi tối", "毎晩、三十分歩きます。", "Mỗi tối mình đi bộ 30 phút."),
      W("必ず", "kanarazu · かならず", "nhất định, chắc chắn", "必ず朝ごはんを食べるようにします。", "Mình nhất định cố gắng ăn sáng."),
      W("特に", "toku ni · とくに", "đặc biệt là", "特に野菜をたくさん食べます。", "Mình ăn đặc biệt nhiều rau."),
      W("例えば", "tatoeba · たとえば", "ví dụ như", "例えば、毎日一駅分歩きます。", "Ví dụ, mỗi ngày mình đi bộ một ga."),
      W("結局", "kekkyoku · けっきょく", "rốt cuộc", "結局、車を買わないことにしました。", "Rốt cuộc mình quyết định không mua xe."),
      W("急に", "kyū ni · きゅうに", "đột ngột", "急に雨がふってきました。", "Trời đột nhiên đổ mưa."),
      W("だんだん", "dandan · だんだん", "dần dần", "だんだん日本語が話せるようになりました。", "Dần dần mình đã nói được tiếng Nhật."),
      W("無理", "muri · むり", "quá sức, không thể", "一日で全部読むのは無理です。", "Đọc hết trong một ngày thì không thể."),
      W("十分", "jūbun · じゅうぶん", "đủ", "時間は十分あります。", "Thời gian thì đủ."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ように・ように・ことに", "Grammar: ようにする / ようになる / ことにする"),
    body: {
      point: L("Cố gắng, trở nên, quyết định", "Try to, come to, decide to"),
      rule: L(
        "V辞書形・V-ない形+ようにする: cố gắng làm thành thói quen, không phải quyết định một lần (毎日野菜を食べるようにしています). V辞書形・V可能形+ようになる: thay đổi, trở nên làm được/hay làm (泳げるようになりました). V辞書形・V-ない形+ことにする: tự mình quyết định (毎朝走ることにしました). Thể ★: tìm cụm có thể đứng trước ことにした/ようになった rồi ghép từng cụm.",
        "V-dictionary or V-nai + ようにする: try to make it a habit (毎日野菜を食べるようにしています). V-dictionary or V-potential + ようになる: a change, come to be able to or to do (泳げるようになりました). V-dictionary or V-nai + ことにする: a decision you make yourself (毎朝走ることにしました). ★ questions: find the chunk that can precede ことにした or ようになった, then build the sentence piece by piece."),
      examples: [
        E("毎日、日本語で日記を書くようにしています。", "Mình cố gắng viết nhật ký bằng tiếng Nhật mỗi ngày."),
        E("夜はコーヒーを飲まないようにしています。", "Buổi tối mình cố gắng không uống cà phê."),
        E("やっと自転車に乗れるようになりました。", "Cuối cùng mình đã biết đi xe đạp."),
        E("来月から、ジムに通うことにしました。", "Từ tháng sau mình quyết định đi tập gym."),
        E("お酒は飲まないことにしています。", "Mình có nguyên tắc là không uống rượu."),
      ],
      quiz: [
        mc(["「毎日、野菜を食べる___しています」。Từ nào đúng?", "Which fits 「毎日、野菜を食べる___しています」?"], ["ように", "ことに", "ために"], 0, ["Cố gắng thành thói quen: ようにしている.", "Trying to make a habit: ようにしている."]),
        fill("練習したので、泳げる___なりました。", "ように", ["ように", "ことに", "そうに"]),
        fill("来年、留学する___しました。(quyết định)", "ことに", ["ことに", "ように", "ところに"]),
        order(["毎晩", "日本語を", "勉強する", "ようにしています。"], ["★ thứ ba: 勉強する đứng trước ようにしています.", "The third piece is 勉強する, right before ようにしています."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: thói quen mới", "Listening: new habits"),
    body: {
      dialog: [
        D("A", "最近、元気ですね。何かありましたか。", "Dạo này bạn khoẻ nhỉ. Có chuyện gì à?"),
        D("B", "実は、毎朝走ることにしたんです。", "Thật ra mình quyết định chạy bộ mỗi sáng."),
        D("A", "えっ、すごいですね。つづいていますか。", "Ôi, giỏi quá. Bạn duy trì được không?"),
        D("B", "はい。最初は十分で苦しかったけど、今は三十分走れるようになりました。", "Có. Lúc đầu 10 phút đã mệt, nhưng giờ mình chạy được 30 phút."),
        D("A", "食べ物も気をつけていますか。", "Bạn cũng chú ý đồ ăn chứ?"),
        D("B", "ええ、夜は甘い物を食べないようにしています。", "Ừ, buổi tối mình cố gắng không ăn đồ ngọt."),
        D("A", "わたしも、あしたから走ってみます。", "Mình cũng thử chạy từ ngày mai."),
        D("B", "いっしょにやりましょう。", "Cùng làm nhé."),
      ],
      quiz: [
        mc(["Người B quyết định gì?", "What did B decide?"], ["Chạy bộ mỗi sáng", "Đi bơi mỗi tối", "Không ăn sáng"], 0),
        mc(["Bây giờ B chạy được bao lâu?", "How long can B run now?"], ["10 phút", "30 phút", "60 phút"], 1),
        mc(["Buổi tối B cố gắng không làm gì?", "What does B try not to do in the evening?"], ["Ăn đồ ngọt", "Uống nước", "Xem ti vi"], 0),
        listen("毎朝走ることにしました。", ["毎朝走ることにしました。", "毎朝走るようにしました。", "毎晩走ることにしました。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thói quen mới", "Talk to the AI teacher: new habits"),
    body: {
      goal: L("Kể một thói quen mới: bạn đã quyết định gì (ことにした), đang cố gắng gì (ようにしている) và đã làm được gì (ようになった).", "Tell about a new habit: what you decided (ことにした), what you try to do (ようにしている) and what you can now do (ようになった)."),
      mustUse: ["ことに", "ように", "ようになりました", "さいきん"],
      opener: { t: "最近、何か新しく始めたことはありますか。", vi: "Dạo này bạn có bắt đầu điều gì mới không?" },
      persona: "buddy",
      sit: "colleague",
      rubric: R(["Dùng đúng cả ことに・ように・ようになる", "Uses ことに, ように and ようになる correctly"], ["Nói rõ thói quen và lý do", "States the habit and the reason clearly"], ["Nói trôi chảy", "Fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: mục tiêu của tháng này", "Task: this month's goal"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 câu về mục tiêu tháng này: 1 câu ことにした, 1 câu ようにしている, 1 câu ようになった.", "Say 4 sentences about this month's goal: one with ことにした, one with ようにしている, one with ようになった."),
      model: { t: "今月から、毎朝六時に起きることにしました。夜はスマホを見ないようにしています。だんだん早く起きられるようになりました。", vi: "Từ tháng này mình quyết định dậy lúc 6 giờ mỗi sáng. Buổi tối mình cố gắng không xem điện thoại. Dần dần mình đã dậy sớm được." },
      rubric: R(["Dùng đủ ba mẫu câu", "Uses all three patterns"], ["Chia động từ trước mẫu câu đúng", "Verb forms before each pattern are correct"], ["Nói tự nhiên", "Natural speech"]),
    },
  },
  test: [
    mc(["「結局」の意味は？ (nghĩa)", "What does 「結局」 mean?"], ["Rốt cuộc", "Hơn nữa", "Chẳng hạn"], 0),
    mc(["「必ず」の読み方は？ (cách đọc)", "How do you read 「必ず」?"], ["かならず", "ひっず", "かならづ"], 0),
    mc(["「最近」の読み方は？ (cách đọc)", "How do you read 「最近」?"], ["さいきん", "さいちか", "もちか"], 0),
    mc(["「十分」(đủ) の読み方は？ (cách đọc)", "How do you read 「十分」 (enough)?"], ["じゅうぶん", "じゅっぷん", "とうぶん"], 0),
    mc(["Chọn từ đúng: 「だんだん日本語が話せる___なりました」", "Which fits 「だんだん日本語が話せる___なりました」?"], ["ように", "ことに", "ために"], 0),
    fill("健康のために、毎日歩く___にしています。", "よう", ["よう", "こと", "ため"]),
    fill("来月、引っ越す___にしました。", "こと", ["こと", "よう", "はず"]),
    fill("夜遅くは食べない___にしています。", "よう", ["よう", "こと", "ほう"]),
    order(["毎朝", "新聞を", "読む", "ようにしています。"]),
    order(["旅行に", "行く", "ことに", "しました。"]),
    listen("毎日、日記を書くようにしています。", ["毎日、日記を書くようにしています。", "毎日、日記を書くことにしました。", "毎日、日記を書けるようになりました。"], 0),
    listen("やっと泳げるようになりました。", ["やっと泳げるようになりました。", "やっと泳ぐようにしました。", "やっと泳ぐことにしました。"], 0),
  ],
});
