/* Chương 2: Email và điện thoại công việc (kính ngữ đầy đủ: 尊敬語 / 謙譲語 / 丁寧語) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(2, {
  title: L("Email và điện thoại công việc", "Business email and phone calls"),
  cando: {
    vi: ["Phân biệt tôn kính ngữ, khiêm nhường ngữ và thể lịch sự", "Nghe và nói điện thoại với đối tác bằng kính ngữ", "Viết email công việc có tiêu đề, lời chào và lời kết đúng mẫu"],
    en: ["I can tell honorific, humble and polite speech apart", "I can take and make business phone calls using keigo", "I can write a business email with a subject line, greeting and closing"],
  },
  vocab: {
    title: L("Từ vựng: email và điện thoại công việc", "Vocabulary: business email and phone"),
    words: [
      W("取引先", "torihikisaki · とりひきさき", "đối tác, khách hàng giao dịch", "取引先にメールを送ります。", "Mình gửi email cho đối tác."),
      W("件名", "kenmei · けんめい", "tiêu đề (email)", "メールの件名は短く書きます。", "Tiêu đề email thì viết ngắn gọn."),
      W("添付します", "tenpu shimasu · てんぷします", "đính kèm", "資料を添付しました。", "Mình đã đính kèm tài liệu."),
      W("折り返し", "orikaeshi · おりかえし", "gọi lại ngay", "戻りましたら、折り返しお電話します。", "Khi quay lại, tôi sẽ gọi lại ngay."),
      W("不在", "fuzai · ふざい", "vắng mặt", "担当者は本日不在です。", "Người phụ trách hôm nay vắng mặt."),
      W("伝言", "dengon · でんごん", "lời nhắn", "伝言をお願いできますか。", "Nhờ anh chị nhắn lại giúp được không ạ?"),
      W("日程", "nittei · にってい", "lịch trình, ngày giờ", "打ち合わせの日程を決めましょう。", "Hãy chốt ngày giờ cho buổi họp nhé."),
      W("都合", "tsugō · つごう", "điều kiện thuận tiện, lịch riêng", "ご都合はいかがでしょうか。", "Quý vị thấy thời gian có thuận tiện không ạ?"),
      W("打ち合わせ", "uchiawase · うちあわせ", "buổi họp bàn việc", "明日の午後に打ち合わせがあります。", "Chiều mai có buổi họp bàn việc."),
      W("承知します", "shōchi shimasu · しょうちします", "đã hiểu, xin vâng (khiêm nhường)", "はい、承知しました。", "Vâng, tôi đã hiểu rồi ạ."),
      W("恐れ入ります", "osoreirimasu · おそれいります", "xin lỗi đã làm phiền / xin cảm ơn (rất lịch sự)", "恐れ入りますが、少々お待ちください。", "Xin lỗi đã làm phiền, xin vui lòng đợi một chút."),
      W("拝見します", "haiken shimasu · はいけんします", "xem (khiêm nhường)", "お送りいただいた資料を拝見しました。", "Tôi đã xem tài liệu anh chị gửi."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: kính ngữ đầy đủ", "Grammar: full keigo"),
    body: {
      point: L("Nâng người khác (尊敬語), hạ mình (謙譲語), nói lịch sự (丁寧語)", "Raise others (尊敬語), lower yourself (謙譲語), speak politely (丁寧語)"),
      rule: L(
        "Tôn kính ngữ (hành động của đối tác, cấp trên): いる→いらっしゃる, 言う→おっしゃる, する→なさる, 見る→ご覧になる, 食べる→召し上がる; mẫu chung お/ご+V+になる (お読みになる). " +
        "Khiêm nhường ngữ (hành động của mình/phía mình): 言う→申す, 行く・来る→参る, する→いたす, 見る→拝見する, もらう→いただく, 聞く→伺う; mẫu chung お/ご+V+する/いたす (お送りします). " +
        "Thể lịch sự: です/ます, ございます (ある), おります (いる). Với người ngoài công ty, gọi người trong công ty mình không thêm さん/様: 鈴木は席を外しております.",
        "Honorific (actions of clients and superiors): いる→いらっしゃる, 言う→おっしゃる, する→なさる, 見る→ご覧になる, 食べる→召し上がる; general pattern お/ご+V+になる (お読みになる). " +
        "Humble (your own side's actions): 言う→申す, 行く/来る→参る, する→いたす, 見る→拝見する, もらう→いただく, 聞く→伺う; general pattern お/ご+V+する/いたす (お送りします). " +
        "Polite: です/ます, ございます (ある), おります (いる). To outsiders, do not add さん/様 to people in your own company: 鈴木は席を外しております."
      ),
      examples: [
        E("部長は今、会議室にいらっしゃいます。", "Trưởng phòng hiện đang ở phòng họp."),
        E("先生は「明日は休みです」とおっしゃいました。", "Thầy/cô đã nói \"ngày mai nghỉ\"."),
        E("私は山田と申します。", "Tôi tên là Yamada."),
        E("お送りした資料をご覧になりましたか。", "Quý vị đã xem tài liệu tôi gửi chưa ạ?"),
        E("明日、御社に伺います。", "Ngày mai tôi sẽ đến thăm quý công ty."),
        E("ご連絡をいただき、ありがとうございます。", "Xin cảm ơn quý vị đã liên lạc với chúng tôi."),
      ],
      quiz: [
        fill("部長が「行きます」と___ました。", "おっしゃい", ["おっしゃい", "申し", "伺い"], ["Hành động của trưởng phòng (người trên) dùng tôn kính ngữ: おっしゃる.", "The superior's action takes honorific: おっしゃる."]),
        mc(["Từ nào là khiêm nhường ngữ của 見る?", "Which is the humble form of 見る?"], ["ご覧になる", "拝見する", "見られる"], 1),
        order(["お客様が", "いらっしゃいました。"]),
        mc(["Nói với khách về chính mình, câu nào đúng?", "Speaking to a client about yourself, which is correct?"], ["私は田中とおっしゃいます。", "私は田中と申します。", "私は田中といらっしゃいます。"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: gọi điện cho đối tác", "Listening: calling a business partner"),
    body: {
      dialog: [
        D("A", "お電話ありがとうございます。山田商事でございます。", "Cảm ơn quý khách đã gọi. Đây là công ty thương mại Yamada ạ."),
        D("B", "グリーン社のミンと申します。営業部の鈴木様はいらっしゃいますか。", "Tôi là Minh của công ty Green. Anh Suzuki phòng kinh doanh có ở đó không ạ?"),
        D("A", "あいにく、鈴木は席を外しております。", "Rất tiếc, anh Suzuki đang không có ở chỗ ngồi ạ."),
        D("B", "では、伝言をお願いします。明日の打ち合わせの日程について、メールをお送りしました。", "Vậy xin nhắn lại giúp. Tôi đã gửi email về lịch họp ngày mai."),
        D("A", "承知いたしました。ご確認いただくようお伝えします。", "Tôi đã hiểu ạ. Tôi sẽ nhắn anh ấy xem lại."),
        D("B", "ありがとうございます。資料も添付しましたので、ご覧いただければ幸いです。", "Cảm ơn. Tôi cũng đã đính kèm tài liệu, mong anh ấy xem qua."),
        D("A", "かしこまりました。鈴木が戻りましたら、折り返しお電話いたします。", "Tôi hiểu rồi ạ. Khi anh Suzuki quay lại, chúng tôi sẽ gọi lại ngay."),
        D("B", "よろしくお願いいたします。失礼いたします。", "Xin nhờ anh chị. Tôi xin phép cúp máy."),
      ],
      quiz: [
        mc(["Vì sao anh Suzuki không nghe máy?", "Why can't Suzuki answer?"], ["Đang không có ở chỗ ngồi", "Đã nghỉ việc", "Đang đi nước ngoài"], 0),
        mc(["Bạn B đã gửi gì qua email?", "What did B send by email?"], ["Hoá đơn", "Lịch họp và tài liệu đính kèm", "Hợp đồng"], 1),
        listen("鈴木が戻りましたら、折り返しお電話いたします。", ["鈴木が戻りましたら、折り返しお電話いたします。", "鈴木が戻りましたら、お電話をお待ちください。", "鈴木は明日、お電話いたします。"], 0),
        mc(["Công ty Yamada sẽ làm gì khi anh Suzuki quay lại?", "What will Yamada's company do when Suzuki returns?"], ["Gửi email", "Gọi lại ngay", "Không làm gì"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: gọi điện công việc", "Talk to the AI teacher: a business call"),
    body: {
      goal: L("Gọi điện cho đối tác: xưng tên khiêm nhường, hỏi người phụ trách, nhờ nhắn lại bằng kính ngữ.", "Call a business partner: introduce yourself humbly, ask for the person in charge and leave a message using keigo."),
      mustUse: ["ございます", "いたします", "いただ", "はいけん"],
      opener: { t: "お電話ありがとうございます。山田商事でございます。", vi: "Cảm ơn quý khách đã gọi. Đây là công ty thương mại Yamada ạ." },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng kính ngữ (申します, いたします, いただく…)", "Uses keigo correctly (申します, いたします, いただく…)"], ["Phân biệt nâng người khác và hạ mình", "Separates raising others from lowering yourself"], ["Giọng lịch sự, rõ ràng", "Polite, clear delivery"]),
    },
  },
  task: {
    title: L("Bài tập: viết email công việc", "Task: writing a business email"),
    body: {
      kind: "write",
      prompt: L("Viết email 4 đến 5 câu cho đối tác: lời chào, báo đã gửi tài liệu đính kèm, hỏi lịch họp (ご都合) và lời kết. Dùng kính ngữ.", "Write a 4 to 5 sentence email to a client: greeting, say a document is attached, ask about a meeting time (ご都合) and close. Use keigo."),
      model: { t: "お世話になっております。グリーン社のミンです。資料を添付しましたので、ご覧いただければ幸いです。来週の打ち合わせのご都合はいかがでしょうか。よろしくお願いいたします。", vi: "Cảm ơn anh chị đã luôn giúp đỡ. Tôi là Minh của công ty Green. Tôi đã đính kèm tài liệu, mong anh chị xem qua. Lịch họp tuần sau anh chị thấy thời gian có thuận tiện không ạ? Xin nhờ anh chị." },
      rubric: R(["Có lời chào, nội dung, lời kết đúng mẫu", "Has a proper greeting, body and closing"], ["Dùng đúng tôn kính ngữ và khiêm nhường ngữ", "Uses honorific and humble forms correctly"], ["Câu gọn, lịch sự", "Concise, polite sentences"]),
    },
  },
  test: [
    mc(["\"不在\" nghĩa là gì?", "What does 不在 mean?"], ["Vắng mặt", "Lời nhắn", "Tiêu đề"], 0),
    mc(["\"件名\" nghĩa là gì?", "What does 件名 mean?"], ["Chữ ký", "Tiêu đề email", "Tên công ty"], 1),
    mc(["Khiêm nhường ngữ của 言う là gì?", "What is the humble form of 言う?"], ["申す", "おっしゃる", "召し上がる"], 0),
    mc(["Tôn kính ngữ của 食べる là gì?", "What is the honorific form of 食べる?"], ["いただく", "召し上がる", "拝見する"], 1),
    fill("明日、御社に___ます。(khiêm nhường: đến thăm)", "伺い", ["伺い", "いらっしゃい", "おっしゃい"], ["Đến thăm công ty đối tác là hành động của mình, nên dùng khiêm nhường ngữ 伺う.", "Visiting the partner is your own action, so use humble 伺う."]),
    fill("鈴木は席を外し___ます。", "ており", ["ており", "ていらっしゃい", "て申し"]),
    fill("私は山田___申します。", "と", ["と", "が", "を"]),
    fill("資料を___しました。(đính kèm)", "添付", ["添付", "伝言", "日程"]),
    order(["資料を", "拝見", "しました。"]),
    order(["折り返し", "お電話", "いたします。"]),
    listen("明日の打ち合わせの日程について、メールをお送りしました。", ["明日の打ち合わせの日程について、メールをお送りしました。", "明日の打ち合わせの日程について、電話をいただきました。", "今日の打ち合わせの日程を教えてください。"], 0),
    listen("ご都合はいかがでしょうか。", ["ご都合はいかがでしょうか。", "お名前はなんでしょうか。", "ご注文はお決まりでしょうか。"], 0),
  ],
});
