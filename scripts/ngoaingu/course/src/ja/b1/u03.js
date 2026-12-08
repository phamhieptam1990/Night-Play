/* Chương 3: Môi trường (〜ために / 〜ように) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(3, {
  title: L("Bảo vệ môi trường", "Protecting the environment"),
  cando: {
    vi: ["Nói mục đích của việc mình làm bằng 〜ために", "Nói \"để cho được ...\" bằng 〜ように", "Chia sẻ việc nhỏ mình làm để bảo vệ môi trường"],
    en: ["I can state my purpose with 〜ために", "I can say \"so that ...\" with 〜ように", "I can share small things I do to protect the environment"],
  },
  vocab: {
    title: L("Từ vựng: môi trường", "Vocabulary: the environment"),
    words: [
      W("環境", "kankyō · かんきょう", "môi trường", "環境を守るために、できることをします。", "Mình làm những việc có thể để bảo vệ môi trường."),
      W("地球", "chikyū · ちきゅう", "Trái Đất", "地球は一つしかありません。", "Trái Đất chỉ có một."),
      W("温暖化", "ondanka · おんだんか", "sự nóng lên (toàn cầu)", "地球の温暖化が心配です。", "Mình lo lắng về sự nóng lên của Trái Đất."),
      W("資源", "shigen · しげん", "tài nguyên", "資源は大切に使います。", "Mình dùng tài nguyên một cách quý trọng."),
      W("空気", "kūki · くうき", "không khí", "山の空気はきれいです。", "Không khí trên núi rất trong lành."),
      W("汚れます", "yogoremasu · よごれます", "bị bẩn, ô nhiễm", "川の水が汚れています。", "Nước sông đang bị ô nhiễm."),
      W("守ります", "mamorimasu · まもります", "bảo vệ, giữ gìn", "みんなで自然を守ります。", "Mọi người cùng bảo vệ thiên nhiên."),
      W("節約します", "setsuyaku shimasu · せつやくします", "tiết kiệm", "電気を節約します。", "Mình tiết kiệm điện."),
      W("減らします", "herashimasu · へらします", "giảm bớt", "ごみを減らします。", "Mình giảm lượng rác."),
      W("捨てます", "sutemasu · すてます", "vứt bỏ", "道にごみを捨てないでください。", "Xin đừng vứt rác ra đường."),
      W("リサイクル", "risaikuru", "tái chế", "古い服をリサイクルします。", "Mình tái chế quần áo cũ."),
      W("ペットボトル", "pettobotoru", "chai nhựa", "ペットボトルを分けて出します。", "Mình phân loại chai nhựa rồi mới bỏ."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜ために / 〜ように", "Grammar: 〜ために / 〜ように"),
    body: {
      point: L("Nói mục đích: \"để (làm gì)\" và \"để cho (được ...)\"", "Stating a purpose: \"in order to\" and \"so that\""),
      rule: L(
        "〜ために: động từ thể từ điển hoặc danh từ + の + ために, dùng khi mình chủ động làm một việc để đạt mục đích (cùng chủ ngữ): 環境を守るために、歩きます. 家族のために働きます. " +
        "〜ように: dùng với động từ khả năng, dạng ない hoặc trạng thái không điều khiển được trực tiếp: 忘れないように、メモします. 話せるように、練習します.",
        "〜ために: dictionary-form verb or noun + の + ために, when you actively do something to reach a goal (same subject): 環境を守るために、歩きます. 家族のために働きます. " +
        "〜ように: with potential verbs, ない-forms or states you cannot control directly: 忘れないように、メモします. 話せるように、練習します."
      ),
      examples: [
        E("環境を守るために、マイバッグを使います。", "Để bảo vệ môi trường, mình dùng túi cá nhân."),
        E("地球のために、電気を節約します。", "Vì Trái Đất, mình tiết kiệm điện."),
        E("遅れないように、早く家を出ます。", "Để không bị trễ, mình ra khỏi nhà sớm."),
        E("忘れないように、メモをします。", "Để không quên, mình ghi chú lại."),
        E("日本語が話せるように、毎日練習しています。", "Để nói được tiếng Nhật, mình luyện tập mỗi ngày."),
        E("子どもが読めるように、ふりがなをつけます。", "Để trẻ em đọc được, mình ghi thêm furigana."),
      ],
      quiz: [
        fill("環境を守る___、自転車で学校へ行きます。", "ために", ["ために", "ように", "ながら"], ["Mình chủ động làm việc để đạt mục đích: 〜ために.", "You act on purpose to reach a goal: 〜ために."]),
        fill("忘れない___、メモをします。", "ように", ["ように", "ために", "そうに"], ["Dạng ない đi với 〜ように.", "A ない-form goes with 〜ように."]),
        mc(["Câu nào đúng?", "Which sentence is correct?"], ["日本語が話せるように、練習します。", "日本語が話せるために、練習します。", "日本語が話せるながら、練習します。"], 0),
        order(["遅れない", "ように", "早く", "出ます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bạn học cùng nói về môi trường", "Listening: classmates talk about the environment"),
    body: {
      dialog: [
        D("A", "今日の授業で、環境について話しましたね。", "Trong tiết học hôm nay, chúng ta đã nói về môi trường nhỉ."),
        D("B", "はい。私は地球を守るために、ごみを減らしています。", "Ừ. Mình giảm lượng rác để bảo vệ Trái Đất."),
        D("A", "たとえば、どんなことをしていますか。", "Ví dụ bạn làm những việc gì?"),
        D("B", "ペットボトルを買わないように、水筒を持って行きます。", "Mình mang bình giữ nhiệt đi để không phải mua chai nhựa."),
        D("A", "いいですね。私は電気を節約するために、使わない部屋の電気を消しています。", "Hay quá. Mình thì tắt đèn phòng không dùng để tiết kiệm điện."),
        D("B", "私たちにもできることがたくさんありますね。", "Chúng ta cũng làm được nhiều việc nhỉ."),
        D("A", "ええ。みんなが続けられるように、小さいことから始めましょう。", "Ừ. Để ai cũng duy trì được, hãy bắt đầu từ việc nhỏ nhé."),
        D("B", "そうですね。今日から始めます。", "Đúng vậy. Từ hôm nay mình sẽ bắt đầu."),
      ],
      quiz: [
        mc(["Bạn B đang giảm cái gì?", "What is speaker B reducing?"], ["Rác", "Điện", "Giấy"], 0),
        mc(["Bạn B mang theo gì để khỏi mua chai nhựa?", "What does B carry to avoid buying plastic bottles?"], ["Túi vải", "Bình giữ nhiệt", "Hộp cơm"], 1),
        listen("ペットボトルを買わないように、水筒を持って行きます。", ["ペットボトルを買わないように、水筒を持って行きます。", "ペットボトルを買うために、水筒を持って行きます。", "ペットボトルを捨てないように、袋を持って行きます。"], 0),
        mc(["Bạn A tắt gì để tiết kiệm điện?", "What does A turn off to save electricity?"], ["Ti vi", "Đèn phòng không dùng", "Máy lạnh"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: việc nhỏ cho môi trường", "Talk to the AI teacher: small steps for the environment"),
    body: {
      goal: L("Kể mình làm gì để bảo vệ môi trường, dùng 〜ために và 〜ように.", "Say what you do to protect the environment, using 〜ために and 〜ように."),
      mustUse: ["ために", "ように", "かんきょう", "まもります"],
      opener: { t: "こんにちは。環境のために、何かしていますか。", vi: "Xin chào. Bạn có làm gì để bảo vệ môi trường không?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng đúng 〜ために và 〜ように", "Uses 〜ために and 〜ように correctly"], ["Nói rõ việc làm và mục đích", "States the action and the purpose clearly"], ["Nói rõ, trôi chảy", "Clear and fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: việc mình làm cho môi trường", "Task: what I do for the environment"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu về những việc em làm cho môi trường. Dùng 〜ために một lần và 〜ように một lần.", "Write 3 to 4 sentences about what you do for the environment. Use 〜ために once and 〜ように once."),
      model: { t: "私は地球を守るために、ごみを減らしています。ペットボトルを買わないように、水筒を持って行きます。毎日、電気も節約しています。", vi: "Mình giảm rác để bảo vệ Trái Đất. Để không mua chai nhựa, mình mang theo bình giữ nhiệt. Mỗi ngày mình cũng tiết kiệm điện." },
      rubric: R(["Có việc làm cụ thể", "Names concrete actions"], ["Dùng đúng 〜ために và 〜ように", "Uses 〜ために and 〜ように correctly"], ["Câu văn tự nhiên", "Natural sentences"]),
    },
  },
  test: [
    mc(["\"地球\" nghĩa là gì?", "What does 地球 mean?"], ["Trái Đất", "Không khí", "Tài nguyên"], 0),
    mc(["\"節約します\" nghĩa là gì?", "What does 節約します mean?"], ["Vứt bỏ", "Tiết kiệm", "Bảo vệ"], 1),
    mc(["\"リサイクル\" nghĩa là gì?", "What does リサイクル mean?"], ["Chai nhựa", "Sự nóng lên", "Tái chế"], 2),
    mc(["\"汚れます\" nghĩa là gì?", "What does 汚れます mean?"], ["Bị bẩn, ô nhiễm", "Giảm bớt", "Giữ gìn"], 0),
    fill("家族の___、働きます。", "ために", ["ために", "ように", "ながら"]),
    fill("風邪を引かない___、手を洗います。", "ように", ["ように", "ために", "そうに"]),
    fill("日本へ行く___、お金を貯めています。", "ために", ["ために", "ように", "ばかり"]),
    fill("よく聞こえる___、大きい声で話します。", "ように", ["ように", "ために", "ながら"]),
    order(["環境を", "守る", "ために", "歩きます。"]),
    order(["忘れない", "ように", "メモを", "します。"]),
    listen("ごみを減らすために、買い物の袋を持って行きます。", ["ごみを減らすために、買い物の袋を持って行きます。", "ごみを捨てるために、買い物の袋を持って行きます。", "ごみを減らすように、買い物の袋を使います。"], 0),
    listen("電気を節約しています。", ["電気を節約しています。", "電気を消しています。", "電気を使っています。"], 0),
  ],
});
