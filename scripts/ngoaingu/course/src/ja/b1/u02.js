/* Chương 2: Sự cố khi đi du lịch (〜てしまう) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(2, {
  title: L("Sự cố khi đi du lịch", "Trouble while travelling"),
  cando: {
    vi: ["Kể lại sự cố (làm mất đồ, lạc đường, đi trễ) bằng 〜てしまう", "Nhờ nhân viên nhà ga hoặc cảnh sát giúp đỡ", "Nhận ra dạng nói thân mật 〜ちゃう/〜じゃう"],
    en: ["I can report a problem (lost item, lost way, delay) with 〜てしまう", "I can ask station staff or the police for help", "I can recognise the casual 〜ちゃう/〜じゃう"],
  },
  vocab: {
    title: L("Từ vựng: khi gặp sự cố", "Vocabulary: when something goes wrong"),
    words: [
      W("財布", "saifu · さいふ", "ví tiền", "電車に財布を忘れました。", "Mình để quên ví trên tàu."),
      W("パスポート", "pasupōto", "hộ chiếu", "ホテルでパスポートを見せます。", "Mình đưa hộ chiếu ở khách sạn."),
      W("荷物", "nimotsu · にもつ", "hành lý", "荷物が重くて、疲れました。", "Hành lý nặng nên mình mệt."),
      W("予約します", "yoyaku shimasu · よやくします", "đặt trước", "ホテルを予約しました。", "Mình đã đặt phòng khách sạn."),
      W("乗り換えます", "norikaemasu · のりかえます", "đổi tàu, chuyển tuyến", "次の駅で電車を乗り換えます。", "Ở ga sau mình đổi tàu."),
      W("遅れます", "okuremasu · おくれます", "bị trễ, muộn", "雪で電車が遅れました。", "Vì tuyết nên tàu bị trễ."),
      W("忘れます", "wasuremasu · わすれます", "quên", "かさを忘れました。", "Mình quên mang ô."),
      W("落とします", "otoshimasu · おとします", "làm rơi, đánh rơi", "駅で切符を落としました。", "Mình làm rơi vé ở nhà ga."),
      W("迷います", "mayoimasu · まよいます", "lạc (đường)", "京都で道に迷いました。", "Mình bị lạc đường ở Kyoto."),
      W("故障", "koshō · こしょう", "hỏng, trục trặc", "電車が故障して、止まりました。", "Tàu bị hỏng nên đã dừng lại."),
      W("案内します", "annai shimasu · あんないします", "hướng dẫn, dẫn đường", "駅員さんが道を案内してくれました。", "Nhân viên nhà ga đã chỉ đường cho mình."),
      W("警察", "keisatsu · けいさつ", "cảnh sát", "警察に電話しました。", "Mình đã gọi cho cảnh sát."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜てしまう", "Grammar: 〜てしまう"),
    body: {
      point: L("Diễn tả \"lỡ làm mất rồi\" (tiếc nuối) hoặc \"làm xong hẳn\"", "Expressing \"ended up doing\" (regret) or \"finished completely\""),
      rule: L(
        "Dạng て + しまう. Thường diễn tả điều lỡ xảy ra ngoài ý muốn, kèm cảm giác tiếc, bối rối: 財布を忘れてしまいました. " +
        "Cũng có thể nghĩa là làm xong hoàn toàn: 宿題を全部してしまいました. Khi nói thân mật: 〜てしまう→〜ちゃう, 〜でしまう→〜じゃう (忘れちゃった, 飲んじゃった).",
        "て-form + しまう. Often shows something that happened by accident, with regret: 財布を忘れてしまいました. " +
        "It can also mean finishing something completely: 宿題を全部してしまいました. Casually: 〜てしまう→〜ちゃう, 〜でしまう→〜じゃう (忘れちゃった, 飲んじゃった)."
      ),
      examples: [
        E("電車に財布を忘れてしまいました。", "Mình lỡ để quên ví trên tàu."),
        E("道に迷ってしまいました。", "Mình lỡ bị lạc đường."),
        E("パスポートを落としてしまいました。", "Mình lỡ làm rơi hộ chiếu."),
        E("バスに乗り遅れてしまいました。", "Mình lỡ trễ chuyến xe buýt."),
        E("宿題を全部してしまいました。", "Mình đã làm xong hết bài tập."),
        E("あ、かぎを忘れちゃった。", "Ôi, mình lỡ quên chìa khoá rồi."),
      ],
      quiz: [
        fill("傘を電車に忘れて___ました。", "しまい", ["しまい", "おき", "あり"], ["〜てしまいました diễn tả điều lỡ xảy ra.", "〜てしまいました expresses something that happened by accident."]),
        mc(["「忘れちゃった」là dạng nói thân mật của câu nào?", "「忘れちゃった」is the casual form of which sentence?"], ["忘れてしまった", "忘れておいた", "忘れている"], 0),
        mc(["〜てしまいました thường mang cảm giác nào?", "What feeling does 〜てしまいました often carry?"], ["Tiếc nuối vì lỡ làm", "Mong chờ vui vẻ", "Rủ ai đó cùng làm"], 0),
        order(["財布を", "落として", "しまいました。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở nhà ga", "Listening: at the station"),
    body: {
      dialog: [
        D("A", "どうしましたか。", "Bạn bị làm sao vậy?"),
        D("B", "すみません、電車に財布を忘れてしまいました。", "Xin lỗi, tôi lỡ để quên ví trên tàu."),
        D("A", "どんな財布ですか。", "Ví như thế nào?"),
        D("B", "黒くて、小さい財布です。", "Ví nhỏ, màu đen."),
        D("A", "電車は何時ごろに着きましたか。", "Tàu đến lúc mấy giờ?"),
        D("B", "三時ごろです。パスポートも入っていました。", "Khoảng 3 giờ. Trong đó còn có cả hộ chiếu."),
        D("A", "それは大変ですね。今、電話で聞きますから、ここで待ってください。", "Thế thì nghiêm trọng quá. Tôi sẽ gọi hỏi ngay, bạn đợi ở đây nhé."),
        D("B", "ありがとうございます。よろしくお願いします。", "Cảm ơn anh. Nhờ anh giúp ạ."),
      ],
      quiz: [
        mc(["Người này để quên gì trên tàu?", "What did this person leave on the train?"], ["Cái ô", "Cái ví", "Hành lý"], 1),
        mc(["Ví có màu gì?", "What colour is the wallet?"], ["Màu đen", "Màu đỏ", "Màu nâu"], 0),
        listen("パスポートも入っていました。", ["パスポートも入っていました。", "パスポートを忘れました。", "パスポートを見せました。"], 0),
        mc(["Nhân viên bảo người này làm gì?", "What does the staff member tell the person to do?"], ["Đi về nhà", "Đợi ở đó", "Gọi cảnh sát"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể sự cố", "Talk to the AI teacher: reporting a problem"),
    body: {
      goal: L("Kể với nhân viên một sự cố khi đi du lịch bằng 〜てしまいました và nhờ họ giúp.", "Tell a staff member about a travel problem with 〜てしまいました and ask for help."),
      mustUse: ["てしまいました", "ちゃった", "おねがいします", "すみません"],
      opener: { t: "どうしましたか。何か困っていますか。", vi: "Bạn bị làm sao vậy? Bạn có gặp khó khăn gì không?" },
      persona: "buddy",
      sit: "lostbag",
      rubric: R(["Dùng đúng 〜てしまいました", "Uses 〜てしまいました correctly"], ["Kể rõ chuyện gì đã xảy ra và nhờ giúp", "Explains what happened and asks for help"], ["Nói rõ, lịch sự", "Clear and polite speech"]),
    },
  },
  task: {
    title: L("Bài tập: viết nhật ký chuyến đi", "Task: writing a travel diary"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu về một sự cố trong chuyến đi (làm mất đồ, lạc đường, trễ tàu). Dùng 〜てしまいました ít nhất hai lần.", "Write 3 to 4 sentences about a problem on a trip (lost item, lost way, delayed train). Use 〜てしまいました at least twice."),
      model: { t: "きのう、京都で道に迷ってしまいました。そして、駅で財布を落としてしまいました。駅員さんが警察に連絡してくれました。", vi: "Hôm qua mình lỡ bị lạc đường ở Kyoto. Rồi mình lại lỡ làm rơi ví ở nhà ga. Nhân viên nhà ga đã liên lạc giúp với cảnh sát." },
      rubric: R(["Kể rõ sự cố", "Describes the problem clearly"], ["Dùng đúng 〜てしまいました ít nhất hai lần", "Uses 〜てしまいました correctly at least twice"], ["Câu văn tự nhiên, dễ đọc", "Natural, easy-to-read sentences"]),
    },
  },
  test: [
    mc(["\"荷物\" nghĩa là gì?", "What does 荷物 mean?"], ["Hành lý", "Hộ chiếu", "Cảnh sát"], 0),
    mc(["\"迷います\" nghĩa là gì?", "What does 迷います mean?"], ["Đặt trước", "Lạc đường", "Đổi tàu"], 1),
    mc(["\"故障\" nghĩa là gì?", "What does 故障 mean?"], ["Hướng dẫn", "Bị trễ", "Hỏng, trục trặc"], 2),
    mc(["Nói \"lỡ quên mất\" thì dùng câu nào?", "Which sentence means \"I ended up forgetting\"?"], ["忘れてしまいました", "忘れしまいました", "忘れてしまうました"], 0),
    mc(["Dạng thân mật của 飲んでしまった là gì?", "What is the casual form of 飲んでしまった?"], ["飲んじゃった", "飲んちゃった", "飲みちゃった"], 0),
    fill("財布を落とし___しまいました。", "て", ["て", "で", "た"]),
    fill("バスに乗り遅れて___。(đã lỡ)", "しまいました", ["しまいました", "おきました", "いました"]),
    fill("宿題を全部し___しまいました。", "て", ["て", "って", "んで"]),
    order(["道に", "迷って", "しまいました。"]),
    order(["電車に", "傘を", "忘れて", "しまいました。"]),
    listen("財布を落としてしまいました。", ["財布を落としてしまいました。", "財布を忘れてしまいました。", "財布を買ってしまいました。"], 0),
    listen("電車が遅れました。", ["電車が遅れました。", "電車が故障しました。", "電車に乗りました。"], 0),
  ],
});
