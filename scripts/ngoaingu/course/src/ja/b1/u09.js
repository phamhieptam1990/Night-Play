/* Chương 9: Kính ngữ ở cửa hàng và công ty (いらっしゃる, 申します, お〜します) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(9, {
  title: L("Kính ngữ ở cửa hàng và văn phòng", "Polite language at a shop and office"),
  cando: {
    vi: ["Phân biệt tôn kính ngữ (nâng người khác) và khiêm nhường ngữ (hạ mình)", "Dùng いらっしゃる, 申します, お〜します, お〜ください", "Tiếp khách và tự giới thiệu lịch sự ở cửa hàng, văn phòng"],
    en: ["I can tell honorific (raising others) from humble (lowering oneself) speech", "I can use いらっしゃる, 申します, お〜します, お〜ください", "I can greet customers and introduce myself politely in a shop or office"],
  },
  vocab: {
    title: L("Từ vựng: cửa hàng và công ty", "Vocabulary: shop and company"),
    words: [
      W("お客様", "okyakusama · おきゃくさま", "quý khách", "お客様、こちらへどうぞ。", "Thưa quý khách, mời đi lối này."),
      W("店員", "ten'in · てんいん", "nhân viên cửa hàng", "店員が笑顔で迎えてくれました。", "Nhân viên cửa hàng đã đón mình bằng nụ cười."),
      W("注文", "chūmon · ちゅうもん", "gọi món, đặt hàng", "ご注文はお決まりですか。", "Quý khách đã chọn xong món chưa ạ?"),
      W("少々", "shōshō · しょうしょう", "một chút (lịch sự)", "少々お待ちください。", "Xin quý khách đợi một chút."),
      W("担当", "tantō · たんとう", "người phụ trách", "担当は田中です。", "Người phụ trách là anh Tanaka."),
      W("会議", "kaigi · かいぎ", "cuộc họp", "午後二時から会議があります。", "Từ 2 giờ chiều có cuộc họp."),
      W("資料", "shiryō · しりょう", "tài liệu", "会議の資料をお送りします。", "Tôi sẽ gửi tài liệu cho cuộc họp."),
      W("名刺", "meishi · めいし", "danh thiếp", "名刺をお渡しします。", "Tôi xin gửi danh thiếp."),
      W("確認します", "kakunin shimasu · かくにんします", "xác nhận, kiểm tra lại", "予約をもう一度確認します。", "Tôi sẽ kiểm tra lại việc đặt chỗ một lần nữa."),
      W("伺います", "ukagaimasu · うかがいます", "đến thăm / hỏi (khiêm nhường)", "明日、会社に伺います。", "Ngày mai tôi xin đến công ty."),
      W("失礼します", "shitsurei shimasu · しつれいします", "xin phép, xin lỗi vì làm phiền", "失礼します。ありがとうございました。", "Xin phép tôi về. Cảm ơn anh chị."),
      W("申し訳ありません", "mōshiwake arimasen · もうしわけありません", "xin lỗi (rất lịch sự)", "遅れて、申し訳ありません。", "Thành thật xin lỗi vì đã đến trễ."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: kính ngữ cơ bản", "Grammar: basic keigo"),
    body: {
      point: L("Nâng người khác lên, hạ mình xuống", "Raising the other person, lowering yourself"),
      rule: L(
        "Tôn kính ngữ (nâng người đối diện): いらっしゃる (行く/来る/いる), おっしゃる (言う), 召し上がる (食べる/飲む), なさる (する); お + gốc động từ + ください (お待ちください). " +
        "Khiêm nhường ngữ (hạ mình): 申します (言う), 参ります (行く/来る), いたします (する), 伺います (行く/聞く); お + gốc động từ + します (お持ちします, お送りします). " +
        "Không dùng tôn kính ngữ cho người trong nhóm mình (đồng nghiệp của mình) khi nói với khách.",
        "Honorific (raises the listener): いらっしゃる (go/come/be), おっしゃる (say), 召し上がる (eat/drink), なさる (do); お + verb stem + ください (お待ちください). " +
        "Humble (lowers yourself): 申します (say), 参ります (go/come), いたします (do), 伺います (go/ask); お + verb stem + します (お持ちします, お送りします). " +
        "Do not use honorifics for people in your own group (your own colleagues) when talking to a customer."
      ),
      examples: [
        E("田中さんは、いらっしゃいますか。", "Anh Tanaka có ở đó không ạ?"),
        E("少々お待ちください。", "Xin quý khách vui lòng đợi một chút."),
        E("私は山田と申します。", "Tôi tên là Yamada."),
        E("重い荷物は、私がお持ちします。", "Hành lý nặng để tôi mang giúp ạ."),
        E("明日、会社に伺います。", "Ngày mai tôi xin đến công ty."),
        E("社長は今、会議室にいらっしゃいます。", "Giám đốc hiện đang ở phòng họp ạ."),
      ],
      quiz: [
        mc(["Muốn nói tôn kính về người khác \"đang ở / đến\", dùng từ nào?", "Which word is the honorific for another person \"being / coming\"?"], ["いらっしゃる", "申す", "いたす"], 0),
        fill("私は田中と___ます。", "申し", ["申し", "おっしゃい", "なさい"], ["Giới thiệu tên mình dùng 申します.", "To state your own name, use 申します."]),
        mc(["「お持ちします」 là kiểu nói nào?", "What kind of speech is 「お持ちします」?"], ["Khiêm nhường: mình làm giúp", "Tôn kính: người khác làm", "Thân mật với bạn bè"], 0),
        order(["少々", "お待ち", "ください。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tiếp khách ở văn phòng", "Listening: receiving a visitor"),
    body: {
      dialog: [
        D("A", "いらっしゃいませ。ご予約のお客様ですか。", "Xin chào quý khách. Quý khách đã đặt lịch hẹn phải không ạ?"),
        D("B", "はい、山田と申します。三時に予約しました。", "Vâng, tôi tên Yamada. Tôi đã hẹn lúc 3 giờ."),
        D("A", "山田様ですね。確認します。少々お待ちください。", "Anh Yamada nhỉ. Tôi xin kiểm tra. Anh vui lòng đợi một chút."),
        D("B", "はい。この資料も、持って来ました。", "Vâng. Tôi cũng đã mang theo tài liệu này."),
        D("A", "ありがとうございます。重い荷物は、私がお持ちします。", "Cảm ơn anh. Hành lý nặng để tôi mang giúp ạ."),
        D("B", "ありがとうございます。担当の方は、いらっしゃいますか。", "Cảm ơn. Người phụ trách có ở đó không ạ?"),
        D("A", "はい。会議室で、田中がお待ちしています。こちらへどうぞ。", "Có ạ. Anh Tanaka đang đợi ở phòng họp. Mời anh đi lối này."),
        D("B", "失礼します。", "Xin phép."),
      ],
      quiz: [
        mc(["Vị khách tên gì?", "What is the visitor's name?"], ["Tanaka", "Yamada", "Suzuki"], 1),
        mc(["Đã hẹn lúc mấy giờ?", "What time was the appointment?"], ["2 giờ", "3 giờ", "4 giờ"], 1),
        listen("山田と申します。", ["山田と申します。", "山田といいます。", "山田がいらっしゃいます。"], 0),
        mc(["Anh Tanaka đang ở đâu?", "Where is Mr. Tanaka?"], ["Ở phòng họp", "Ở cửa hàng", "Ở nhà ga"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nói chuyện lịch sự", "Talk to the AI teacher: polite speech"),
    body: {
      goal: L("Giới thiệu tên mình và tiếp khách lịch sự bằng 申します, お〜ください, お〜します.", "Introduce yourself and receive a visitor politely with 申します, お〜ください, お〜します."),
      mustUse: ["もうします", "おまちください", "いらっしゃいます", "おねがいします"],
      opener: { t: "いらっしゃいませ。お名前をお願いします。", vi: "Xin chào quý khách. Xin cho tôi biết tên của quý khách." },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng 申します, お〜ください, お〜します", "Uses 申します, お〜ください, お〜します correctly"], ["Phân biệt tôn kính và khiêm nhường", "Tells honorific from humble"], ["Nói rõ, lịch sự", "Clear and polite speech"]),
    },
  },
  task: {
    title: L("Bài tập: tiếp khách ở quầy lễ tân", "Task: welcoming a guest at reception"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu như nhân viên lễ tân: chào khách, hỏi tên, nhờ khách đợi và nói sẽ giúp mang hành lý.", "Say 3 to 4 sentences as a receptionist: greet the guest, ask their name, ask them to wait and offer to carry their bag."),
      model: { t: "いらっしゃいませ。お名前をお願いします。少々お待ちください。重い荷物は、私がお持ちします。", vi: "Xin chào quý khách. Xin cho biết tên của quý khách. Xin vui lòng đợi một chút. Hành lý nặng để tôi mang giúp ạ." },
      rubric: R(["Dùng お〜ください và お〜します", "Uses お〜ください and お〜します"], ["Dùng kính ngữ đúng, không lẫn lộn", "Uses keigo correctly without mixing"], ["Nói rõ, lịch sự", "Clear and polite speech"]),
    },
  },
  test: [
    mc(["\"注文\" nghĩa là gì?", "What does 注文 mean?"], ["Gọi món, đặt hàng", "Cuộc họp", "Danh thiếp"], 0),
    mc(["\"担当\" nghĩa là gì?", "What does 担当 mean?"], ["Tài liệu", "Người phụ trách", "Quý khách"], 1),
    mc(["\"申し訳ありません\" nghĩa là gì?", "What does 申し訳ありません mean?"], ["Cảm ơn", "Mời vào", "Xin lỗi (rất lịch sự)"], 2),
    mc(["Dạng khiêm nhường của 「言います」(tên mình) là gì?", "What is the humble form for saying your own name?"], ["申します", "おっしゃいます", "いらっしゃいます"], 0),
    mc(["Dạng tôn kính của 「食べる」là gì?", "What is the honorific form of 「食べる」?"], ["いたす", "召し上がる", "参る"], 1),
    fill("少々お待ち___。", "ください", ["ください", "します", "いたします"]),
    fill("私がお持ち___。(tôi xin mang giúp)", "します", ["します", "ください", "になります"]),
    fill("明日、会社に___ます。(tôi xin đến)", "伺い", ["伺い", "おっしゃい", "召し上がり"]),
    order(["私は", "山田と", "申します。"]),
    order(["資料を", "お送り", "します。"]),
    listen("少々お待ちください。", ["少々お待ちください。", "少々お持ちします。", "少々お待ちします。"], 0),
    listen("担当の方は、いらっしゃいますか。", ["担当の方は、いらっしゃいますか。", "担当の方は、申しますか。", "担当の方は、伺いますか。"], 0),
  ],
});
