/* Chương 4: Công nghệ và điện thoại (thể thường nói thân mật + 〜ながら) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(4, {
  title: L("Công nghệ và điện thoại", "Technology and phones"),
  cando: {
    vi: ["Nói chuyện thân mật với bạn bằng thể thường (行く, 行かない, 行った)", "Nói hai việc diễn ra cùng lúc bằng 〜ながら", "Hiểu và dùng các từ quen thuộc về điện thoại, ứng dụng"],
    en: ["I can talk casually with friends using the plain form (行く, 行かない, 行った)", "I can say two simultaneous actions with 〜ながら", "I can use common words about phones and apps"],
  },
  vocab: {
    title: L("Từ vựng: điện thoại và ứng dụng", "Vocabulary: phones and apps"),
    words: [
      W("スマホ", "sumaho", "điện thoại thông minh", "スマホを家に忘れた。", "Mình để quên điện thoại ở nhà."),
      W("充電", "jūden · じゅうでん", "sạc pin", "寝る前にスマホを充電する。", "Trước khi ngủ mình sạc điện thoại."),
      W("画面", "gamen · がめん", "màn hình", "画面が暗くて見えない。", "Màn hình tối quá, không nhìn thấy."),
      W("電源", "dengen · でんげん", "nguồn điện, nút nguồn", "電源を切ってください。", "Hãy tắt nguồn."),
      W("アプリ", "apuri", "ứng dụng", "新しいアプリを入れた。", "Mình đã cài ứng dụng mới."),
      W("通知", "tsūchi · つうち", "thông báo", "アプリの通知がたくさん来る。", "Thông báo ứng dụng đến rất nhiều."),
      W("設定", "settei · せってい", "cài đặt", "音の設定を変える。", "Mình đổi cài đặt âm thanh."),
      W("検索します", "kensaku shimasu · けんさくします", "tìm kiếm", "駅への行き方を検索します。", "Mình tìm cách đi đến nhà ga."),
      W("動画", "dōga · どうが", "video", "友達と動画を見た。", "Mình đã xem video cùng bạn."),
      W("返信します", "henshin shimasu · へんしんします", "trả lời (tin nhắn)", "すぐにメールに返信します。", "Mình trả lời email ngay."),
      W("接続します", "setsuzoku shimasu · せつぞくします", "kết nối", "Wi-Fiに接続します。", "Mình kết nối Wi-Fi."),
      W("パスワード", "pasuwādo", "mật khẩu", "パスワードを忘れた。", "Mình quên mật khẩu rồi."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: thể thường và 〜ながら", "Grammar: the plain form and 〜ながら"),
    body: {
      point: L("Nói thân mật với bạn bè và làm hai việc cùng lúc", "Casual talk with friends and doing two things at once"),
      rule: L(
        "Thể thường (普通形) dùng với bạn bè, người thân: 食べる / 食べない / 食べた / 食べなかった; 高い / 高くない; 暇だ→暇 / 暇じゃない / 暇だった. " +
        "Câu hỏi thường chỉ lên giọng: 行く? Thêm ね, よ để thân mật. 〜ながら: bỏ ます + ながら, hai việc cùng lúc, việc chính đặt sau: 音楽を聞きながら、勉強する.",
        "The plain form (普通形) is for friends and family: 食べる / 食べない / 食べた / 食べなかった; 高い / 高くない; 暇だ→暇 / 暇じゃない / 暇だった. " +
        "Questions often just rise in tone: 行く? Add ね, よ for a friendly feel. 〜ながら: drop ます + ながら for two simultaneous actions, the main one last: 音楽を聞きながら、勉強する."
      ),
      examples: [
        E("今日、学校に行く? ううん、行かない。", "Hôm nay cậu đi học không? Không, mình không đi."),
        E("昨日のドラマ、見た?", "Cậu xem phim hôm qua chưa?"),
        E("そのアプリ、便利だね。", "Ứng dụng đó tiện nhỉ."),
        E("この動画、おもしろくなかった。", "Video này không thú vị."),
        E("音楽を聞きながら、勉強する。", "Mình vừa nghe nhạc vừa học."),
        E("歩きながらスマホを見るのは危ないよ。", "Vừa đi bộ vừa xem điện thoại là nguy hiểm đó."),
      ],
      quiz: [
        mc(["Dạng thân mật của 「行きませんでした」 là gì?", "What is the plain form of 「行きませんでした」?"], ["行かなかった", "行きなかった", "行かない"], 0),
        fill("音楽を聞き___、宿題をする。", "ながら", ["ながら", "ために", "ように"], ["〜ながら = vừa ... vừa ...", "〜ながら = while doing ..."]),
        fill("明日、暇? ううん、暇___。", "じゃない", ["じゃない", "じゃなかった", "だった"]),
        order(["動画を", "見ながら", "ご飯を", "食べる。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hai người bạn nhắn tin", "Listening: two friends and a message"),
    body: {
      dialog: [
        D("A", "ねえ、昨日のメッセージ、見た?", "Này, cậu xem tin nhắn hôm qua chưa?"),
        D("B", "ごめん、見なかった。スマホの充電が切れちゃった。", "Xin lỗi, mình chưa xem. Điện thoại hết pin mất rồi."),
        D("A", "そっか。もう充電した?", "Vậy à. Cậu sạc rồi chứ?"),
        D("B", "うん、した。今は大丈夫だよ。", "Ừ, sạc rồi. Giờ ổn rồi."),
        D("A", "明日の約束は、十時だよね。", "Hẹn ngày mai là 10 giờ nhỉ."),
        D("B", "うん、十時。駅で待つよ。", "Ừ, 10 giờ. Mình đợi ở ga nhé."),
        D("A", "地図のアプリを見ながら行くから、大丈夫。", "Mình vừa xem ứng dụng bản đồ vừa đi nên không sao."),
        D("B", "わかった。気をつけてね。", "Ừ. Đi cẩn thận nhé."),
      ],
      quiz: [
        mc(["Vì sao B không xem tin nhắn?", "Why didn't B see the message?"], ["Điện thoại hết pin", "Quên mật khẩu", "Mất điện thoại"], 0),
        mc(["Ngày mai hẹn lúc mấy giờ?", "What time is the plan tomorrow?"], ["9 giờ", "10 giờ", "11 giờ"], 1),
        listen("ごめん、見なかった。", ["ごめん、見た。", "ごめん、見なかった。", "ごめん、見ない。"], 1),
        mc(["A vừa đi vừa xem gì?", "What will A look at while going?"], ["Video", "Ứng dụng bản đồ", "Tin nhắn"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nói chuyện thân mật", "Talk to the AI teacher: casual chat"),
    body: {
      goal: L("Nói chuyện thân mật như với bạn về điện thoại, dùng thể thường và 〜ながら.", "Chat casually like with a friend about phones, using the plain form and 〜ながら."),
      mustUse: ["ながら", "だよね", "じゃない", "ごめん"],
      opener: { t: "ねえ、最近スマホで何をしてる?", vi: "Này, dạo này cậu hay làm gì trên điện thoại?" },
      persona: "buddy",
      sit: "textmeet",
      rubric: R(["Dùng thể thường tự nhiên", "Uses the plain form naturally"], ["Dùng đúng 〜ながら", "Uses 〜ながら correctly"], ["Nói rõ, tự nhiên như với bạn", "Clear and natural, like talking to a friend"]),
    },
  },
  task: {
    title: L("Bài tập: nói với bạn về điện thoại", "Task: talking to a friend about your phone"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu thân mật với bạn: em hay làm gì trên điện thoại và có làm hai việc cùng lúc không (dùng 〜ながら).", "Say 3 to 4 casual sentences to a friend: what you do on your phone and whether you do two things at once (use 〜ながら)."),
      model: { t: "私はよく動画を見る。ご飯を食べながら、動画を見るよ。でも、歩きながらスマホは見ない。危ないからね。", vi: "Mình hay xem video. Mình vừa ăn cơm vừa xem video đó. Nhưng mình không vừa đi bộ vừa xem điện thoại. Vì nguy hiểm mà." },
      rubric: R(["Dùng thể thường (không dùng です/ます)", "Uses the plain form (no です/ます)"], ["Dùng đúng 〜ながら", "Uses 〜ながら correctly"], ["Nói rõ, tự nhiên", "Clear and natural"]),
    },
  },
  test: [
    mc(["\"通知\" nghĩa là gì?", "What does 通知 mean?"], ["Thông báo", "Cài đặt", "Mật khẩu"], 0),
    mc(["\"検索します\" nghĩa là gì?", "What does 検索します mean?"], ["Kết nối", "Tìm kiếm", "Trả lời"], 1),
    mc(["\"画面\" nghĩa là gì?", "What does 画面 mean?"], ["Nguồn điện", "Video", "Màn hình"], 2),
    mc(["Thể thường của 「食べました」 là gì?", "What is the plain form of 「食べました」?"], ["食べた", "食べる", "食べない"], 0),
    mc(["Thể thường của 「高くないです」 là gì?", "What is the plain form of 「高くないです」?"], ["高いじゃない", "高くない", "高くなかった"], 1),
    fill("ご飯を食べ___、ニュースを見る。", "ながら", ["ながら", "ために", "ように"]),
    fill("昨日は雨じゃ___。(không mưa, thân mật)", "なかった", ["なかった", "ません", "ないです"]),
    fill("パスワードを忘れ___。(đã quên, thân mật)", "た", ["た", "ました", "ている"]),
    order(["歩きながら", "スマホを", "見ない。"]),
    order(["昨日の", "動画", "見た?"]),
    listen("音楽を聞きながら、勉強する。", ["音楽を聞きながら、勉強する。", "音楽を聞くために、勉強する。", "音楽を聞いたら、勉強する。"], 0),
    listen("このアプリ、便利だね。", ["このアプリ、便利だね。", "このアプリ、便利じゃない。", "このアプリ、使ったよ。"], 0),
  ],
});
