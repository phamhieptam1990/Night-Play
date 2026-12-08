/* JLPT N4 3: 聴解 (〜ておく, 〜てしまう, tường thuật 〜と言っていました) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
module.exports = unit(6, {
  title: L("N4 聴解: ておく・てしまう・lời nhắn", "N4 Listening: ておく, てしまう and messages"),
  cando: {
    vi: ["Nghe và hiểu việc cần làm sẵn (〜ておく)", "Nhận ra việc lỡ làm / làm xong (〜てしまう) khi nghe", "Chuyển lời nhắn bằng 〜と言っていました"],
    en: ["I can follow what must be done in advance (〜ておく)", "I can recognise regret or completion (〜てしまう) when listening", "I can pass on a message with 〜と言っていました"],
  },
  vocab: {
    title: L("Từ vựng: từ hay gặp trong bài nghe N4", "Vocabulary: words common in N4 listening"),
    words: [
      W("用意", "yōi · ようい", "chuẩn bị sẵn", "かさの用意をしてください。", "Hãy chuẩn bị sẵn ô."),
      W("鍵", "kagi · かぎ", "chìa khoá", "出かけるとき、鍵をかけます。", "Khi ra ngoài mình khoá cửa."),
      W("傘", "kasa · かさ", "cái ô", "雨がふりそうなので、傘を持って行きます。", "Trời có vẻ mưa nên mình mang ô."),
      W("駐車場", "chūshajō · ちゅうしゃじょう", "bãi đỗ xe", "駐車場に車をとめてください。", "Hãy đỗ xe ở bãi đỗ xe."),
      W("締め切り", "shimekiri · しめきり", "hạn chót", "レポートの締め切りは金曜日です。", "Hạn nộp báo cáo là thứ Sáu."),
      W("掲示板", "keijiban · けいじばん", "bảng thông báo", "掲示板にお知らせがはってあります。", "Có thông báo dán trên bảng."),
      W("日時", "nichiji · にちじ", "ngày giờ", "会議の日時をメールで送ります。", "Mình gửi ngày giờ cuộc họp qua email."),
      W("先輩", "senpai · せんぱい", "đàn anh, đàn chị", "先輩に仕事を教えてもらいました。", "Mình được đàn anh chỉ việc."),
      W("会場", "kaijō · かいじょう", "hội trường, nơi tổ chức", "会場は駅の近くです。", "Nơi tổ chức ở gần ga."),
      W("受け取ります", "ukeorimasu · うけとります", "nhận (đồ)", "荷物は受付で受け取ります。", "Mình nhận hành lý ở quầy tiếp tân."),
    ],
  },
  grammar: {
    title: L("Cấu trúc: ておく・てしまう・と言っていました", "Structure: ておく, てしまう, と言っていました"),
    body: {
      point: L("Làm sẵn, lỡ làm / làm xong, nhắc lại lời người khác", "Doing in advance, accidental / completed, reporting speech"),
      rule: L(
        "V-ておく: làm sẵn để chuẩn bị (資料をコピーしておきます). Văn nói: V-とく. V-てしまう: (1) làm xong hẳn (宿題を全部やってしまいました), (2) lỡ làm điều đáng tiếc (かぎをなくしてしまいました); văn nói: V-ちゃう. Tường thuật: 〜と言っていました (dạng thường + と). Bài nghe hay hỏi \"trước buổi họp phải làm gì sẵn?\" hoặc \"chuyện gì đã lỡ xảy ra?\".",
        "V-ておく: do in advance to prepare (資料をコピーしておきます). Spoken: V-とく. V-てしまう: (1) finish completely (宿題を全部やってしまいました), (2) do something regrettable by mistake (かぎをなくしてしまいました); spoken: V-ちゃう. Reporting: 〜と言っていました (plain form + と). Listening questions often ask what to prepare before a meeting, or what went wrong."),
      examples: [
        E("会議の前に、資料をコピーしておきます。", "Trước cuộc họp mình photo sẵn tài liệu."),
        E("旅行の前に、ホテルを予約しておきました。", "Trước chuyến đi mình đã đặt sẵn khách sạn."),
        E("電車に傘を忘れてしまいました。", "Mình lỡ để quên ô trên tàu."),
        E("今週のしごとは、もう全部してしまいました。", "Công việc tuần này mình đã làm hết rồi."),
        E("田中さんは、あしたは休むと言っていました。", "Anh Tanaka nói ngày mai sẽ nghỉ."),
      ],
      quiz: [
        mc(["Nghĩa của 「ホテルを予約しておきました」 là gì?", "What does 「ホテルを予約しておきました」 mean?"], ["Đã đặt sẵn khách sạn", "Quên đặt khách sạn", "Huỷ khách sạn"], 0),
        fill("電車にかさを忘れて___。(lỡ quên)", "しまいました", ["しまいました", "おきました", "いました"]),
        mc(["「あしたは休むと言っていました」。Ai nói gì?", "In 「あしたは休むと言っていました」, what was said?"], ["Ngày mai sẽ nghỉ", "Hôm qua đã nghỉ", "Hôm nay đi làm"], 0),
        order(["パーティーの", "前に、", "飲み物を", "買っておきます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: để lại lời nhắn cho đồng nghiệp", "Listening: a message for a colleague"),
    body: {
      dialog: [
        D("A", "もしもし、山田です。部長はいらっしゃいますか。", "A lô, tôi là Yamada. Trưởng phòng có ở đó không ạ?"),
        D("B", "部長は会議中です。ご用件をうかがいます。", "Trưởng phòng đang họp. Tôi xin nhận lời nhắn."),
        D("A", "あしたの会議の資料を、今日中に印刷しておいてください。", "Xin hãy in sẵn tài liệu cuộc họp ngày mai trong hôm nay."),
        D("B", "はい。何部ですか。", "Vâng. Bao nhiêu bản ạ?"),
        D("A", "三十部です。会議室の鍵も受付で受け取っておいてください。", "30 bản. Cũng hãy nhận sẵn chìa khoá phòng họp ở quầy tiếp tân."),
        D("B", "わかりました。ほかにありますか。", "Tôi hiểu rồi. Còn gì nữa không ạ?"),
        D("A", "それから、さっきメールを間違って消してしまいました。もう一度送ってください。", "Ngoài ra, lúc nãy tôi lỡ xoá nhầm email. Xin hãy gửi lại lần nữa."),
        D("B", "承知しました。部長に伝えます。", "Tôi đã rõ. Tôi sẽ báo lại với trưởng phòng."),
      ],
      quiz: [
        mc(["Cần in sẵn bao nhiêu bản?", "How many copies must be printed in advance?"], ["13 bản", "30 bản", "50 bản"], 1),
        mc(["Chìa khoá nhận ở đâu?", "Where should the key be picked up?"], ["Quầy tiếp tân", "Phòng họp", "Bãi đỗ xe"], 0),
        mc(["Người A lỡ làm gì?", "What did A do by mistake?"], ["Xoá nhầm email", "Làm mất chìa khoá", "Quên ô"], 0),
        listen("資料を印刷しておいてください。", ["資料を印刷しておいてください。", "資料を印刷してしまいました。", "資料を印刷しないでください。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: chuẩn bị buổi họp", "Talk to the AI teacher: preparing for a meeting"),
    body: {
      goal: L("Trao đổi cách chuẩn bị trước buổi họp: nói việc làm sẵn (ておく), việc lỡ xảy ra (てしまう) và chuyển lời nhắn.", "Plan preparation for a meeting: say what to do in advance (ておく), what went wrong (てしまう) and pass on a message."),
      mustUse: ["ておきます", "てしまいました", "といっていました", "しめきり"],
      opener: { t: "あしたの会議の準備はどうですか。何かしておくことはありますか。", vi: "Việc chuẩn bị cho cuộc họp ngày mai thế nào rồi? Có việc gì cần làm sẵn không?" },
      persona: "buddy",
      sit: "appointment",
      rubric: R(["Dùng đúng ておく・てしまう・と言っていました", "Uses ておく, てしまう and と言っていました correctly"], ["Nói rõ việc cần chuẩn bị và hạn chót", "States what to prepare and the deadline"], ["Nói lịch sự, rõ ràng", "Polite, clear speech"]),
    },
  },
  task: {
    title: L("Bài tập: để lại lời nhắn", "Task: leave a message"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 câu như lời nhắn: nhờ làm sẵn 2 việc (ておく), nói 1 chuyện lỡ xảy ra (てしまう), và chuyển 1 lời người khác (と言っていました).", "Say 4 sentences as a message: ask for two things to be done in advance (ておく), one thing that went wrong (てしまう) and relay one remark (と言っていました)."),
      model: { t: "あしたの前に、鍵を受け取っておいてください。資料も用意しておいてください。わたしはメールを消してしまいました。部長は、遅れると言っていました。", vi: "Trước ngày mai hãy nhận sẵn chìa khoá. Cũng hãy chuẩn bị sẵn tài liệu. Tôi lỡ xoá mất email. Trưởng phòng nói là sẽ đến muộn." },
      rubric: R(["Dùng đủ ておく・てしまう・と言っていました", "Uses ておく, てしまう and と言っていました"], ["Lời nhắn rõ ràng, lịch sự", "A clear, polite message"], ["Nói trôi chảy", "Fluent speech"]),
    },
  },
  test: [
    mc(["「締め切り」の読み方は？ (cách đọc)", "How do you read 「締め切り」?"], ["しめきり", "ていきり", "しまきり"], 0),
    mc(["「掲示板」の読み方は？ (cách đọc)", "How do you read 「掲示板」?"], ["けいじばん", "けいしいた", "かかげばん"], 0),
    mc(["「駐車場」の読み方は？ (cách đọc)", "How do you read 「駐車場」?"], ["ちゅうしゃじょう", "ちゅうくるまば", "とめしゃじょう"], 0),
    mc(["「先輩」の読み方は？ (cách đọc)", "How do you read 「先輩」?"], ["せんぱい", "せんはい", "さきぱい"], 0),
    mc(["「かぎを___ください」(nhận sẵn). Mẫu nào hợp?", "Which fits 「かぎを___ください」 (collect in advance)?"], ["受け取っておいて", "受け取ってしまって", "受け取らないで"], 0),
    fill("パーティーの前に、飲み物を買って___。", "おきます", ["おきます", "しまいます", "あります"]),
    fill("大切な書類をなくして___。(lỡ làm mất)", "しまいました", ["しまいました", "おきました", "みました"]),
    fill("田中さんは、あした来る___言っていました。", "と", ["と", "を", "に"]),
    order(["旅行の", "前に、", "切符を", "買っておきます。"]),
    order(["先輩は", "あした", "休むと", "言っていました。"]),
    listen("電車に傘を忘れてしまいました。", ["電車に傘を忘れてしまいました。", "電車に傘を忘れておきました。", "電車に傘を持ってきました。"], 0),
    listen("会議の日時をメールで送ります。", ["会議の日時をメールで送ります。", "会議の日時をメールで送りました。", "会議の場所をメールで送ります。"], 0),
  ],
});
