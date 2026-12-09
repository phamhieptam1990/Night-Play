/* Chương 1: Kính ngữ công việc và tiếp đối tác (お〜になる / ご〜いただく / 〜でございます) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(1, {
  title: L("Kính ngữ công việc và tiếp đối tác", "Business keigo and client relations"),
  cando: {
    vi: ["Dùng お〜になる để tôn kính hành động của đối tác", "Dùng ご〜いただく để nhờ vả và cảm ơn một cách trang trọng", "Dùng 〜でございます để giới thiệu, xác nhận với khách"],
    en: ["I can honor a client's actions with お〜になる", "I can make formal requests and thanks with ご〜いただく", "I can introduce and confirm things to clients with 〜でございます"],
  },
  vocab: {
    title: L("Từ vựng: tiếp đối tác", "Vocabulary: dealing with clients"),
    words: [
      W("御社", "onsha · おんしゃ", "quý công ty (nói)", "御社の製品を拝見しました。", "Tôi đã xem sản phẩm của quý công ty."),
      W("弊社", "heisha · へいしゃ", "công ty chúng tôi (khiêm nhường)", "弊社の担当者がご説明いたします。", "Người phụ trách của công ty chúng tôi sẽ giải thích."),
      W("貴社", "kisha · きしゃ", "quý công ty (viết)", "貴社ますますご清栄のこととお慶び申し上げます。", "Kính chúc quý công ty ngày càng thịnh vượng."),
      W("来訪", "raihō · らいほう", "sự ghé thăm", "ご来訪をお待ちしております。", "Chúng tôi xin chờ sự ghé thăm của quý vị."),
      W("折衝", "sesshō · せっしょう", "đàm phán, giao thiệp", "取引先との折衝は部長が担当します。", "Trưởng phòng phụ trách đàm phán với đối tác."),
      W("手配", "tehai · てはい", "sắp xếp, chuẩn bị", "会議室の手配はこちらで済ませました。", "Việc chuẩn bị phòng họp bên tôi đã xong."),
      W("恐縮", "kyōshuku · きょうしゅく", "ngại ngùng, mang ơn", "ご足労いただき、恐縮です。", "Quý vị đã bớt thời giờ đến, tôi rất lấy làm áy náy."),
      W("ご足労", "gosokurō · ごそくろう", "sự bớt thời giờ đến (của người khác)", "本日はご足労いただき、ありがとうございます。", "Hôm nay cảm ơn quý vị đã bớt thời giờ đến."),
      W("留守", "rusu · るす", "vắng nhà, vắng mặt", "部長は只今留守にしております。", "Trưởng phòng hiện đang ra ngoài."),
      W("承ります", "uketamawarimasu · うけたまわります", "xin nhận (nghe, tiếp nhận)", "ご注文は私が承ります。", "Đơn đặt hàng để tôi xin nhận."),
      W("見積書", "mitsumorisho · みつもりしょ", "bảng báo giá", "見積書を明日までにお送りします。", "Tôi sẽ gửi bảng báo giá trước ngày mai."),
      W("検討", "kentō · けんとう", "xem xét", "前向きにご検討いただければ幸いです。", "Rất mong quý vị xem xét một cách tích cực."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: お〜になる / ご〜いただく / 〜でございます", "Grammar: お〜になる / ご〜いただく / 〜でございます"),
    body: {
      point: L("Ba mẫu kính ngữ cốt lõi trong giao tiếp với đối tác", "Three core keigo patterns for dealing with clients"),
      rule: L(
        "お〜になる (tôn kính ngữ) dùng cho hành động của đối tác: 部長がお書きになる. Danh từ Hán thì dùng ご〜になる: ご出席になる. " +
        "お/ご〜いただく (khiêm nhường ngữ) = \"được (ai đó) làm cho\", dùng để nhờ và cảm ơn: ご説明いただく, お越しいただく. Chủ ngữ của いただく là mình, không phải đối tác. " +
        "〜でございます là thể lịch sự cao nhất của です, chỉ dùng cho việc của phía mình hoặc khi xác nhận với khách: こちらが見積書でございます. Khi nói tên mình, 田中と申します tự nhiên hơn 田中でございます.",
        "お〜になる (honorific) is for a client's actions: 部長がお書きになる. Kanji nouns take ご〜になる: ご出席になる. " +
        "お/ご〜いただく (humble) = \"to receive the favor of someone doing…\", used for requests and thanks: ご説明いただく, お越しいただく. The subject of いただく is you, not the client. " +
        "〜でございます is the highest polite form of です, for your own side or to confirm things to a guest: こちらが見積書でございます. For your own name, 田中と申します sounds more natural than 田中でございます."
      ),
      examples: [
        E("社長はもうお帰りになりました。", "Giám đốc đã về rồi ạ."),
        E("明日の会議にはご出席になりますか。", "Ngày mai ngài có tham dự cuộc họp không ạ?"),
        E("お忙しい中お越しいただき、誠にありがとうございます。", "Giữa lúc bận rộn mà quý vị vẫn đến, xin chân thành cảm ơn."),
        E("詳しい資料をご送付いただけませんでしょうか。", "Không biết quý vị có thể gửi cho chúng tôi tài liệu chi tiết được không ạ?"),
        E("こちらが新しい製品のカタログでございます。", "Đây là catalogue của sản phẩm mới ạ."),
        E("ただ今、担当の者が参りますので、少々お待ちくださいませ。", "Người phụ trách sẽ đến ngay, xin quý vị đợi một chút."),
      ],
      quiz: [
        fill("部長は新聞を___になります。", "お読み", ["お読み", "読ませて", "拝読"], ["Hành động của bộ trưởng cần tôn kính: お読みになる.", "A superior's action takes お〜になる: お読みになる."]),
        mc(["Câu nào đúng khi cảm ơn đối tác đã đến?", "Which is right for thanking a client who came?"], ["お越しいただき、ありがとうございます。", "お越しになりいただき、ありがとうございます。", "お越しして、ありがとうございます。"], 0),
        order(["こちらが", "弊社の", "ご案内図", "でございます。"]),
        mc(["\"田中でございます\" thường dùng khi nào?", "When is 田中でございます typically used?"], ["Nhận điện thoại, tự giới thiệu với khách", "Nói về giám đốc của đối tác", "Chào bạn thân"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: tiếp khách tại quầy lễ tân", "Listening: greeting a client at reception"),
    body: {
      dialog: [
        D("A", "本日はお忙しい中、ご足労いただき、誠にありがとうございます。", "Hôm nay giữa lúc bận rộn quý vị đã bớt thời giờ đến, xin chân thành cảm ơn."),
        D("B", "いえいえ。こちらこそお時間をいただき、恐縮です。", "Không có gì ạ. Chính chúng tôi mới ngại vì đã làm mất thời gian của quý vị."),
        D("A", "それでは、会議室へご案内いたします。こちらへどうぞ。", "Vậy tôi xin dẫn quý vị đến phòng họp. Mời đi lối này."),
        D("B", "ありがとうございます。部長もお越しになりますか。", "Cảm ơn. Trưởng phòng cũng sẽ đến chứ ạ?"),
        D("A", "はい、ただ今まいります。こちらが本日の資料でございます。", "Vâng, ông ấy sẽ đến ngay. Đây là tài liệu hôm nay ạ."),
        D("B", "拝見します。見積書もご用意いただいたのですね。", "Tôi xin xem. Quý vị còn chuẩn bị cả bảng báo giá nữa nhỉ."),
        D("A", "はい、念のため用意いたしました。ご検討いただければ幸いです。", "Vâng, để phòng trường hợp cần, chúng tôi đã chuẩn bị. Rất mong quý vị xem xét."),
        D("B", "承知しました。前向きに検討いたします。", "Tôi hiểu rồi. Chúng tôi sẽ xem xét một cách tích cực."),
      ],
      quiz: [
        mc(["A dẫn B đến đâu?", "Where does A take B?"], ["Phòng họp", "Phòng ăn", "Văn phòng giám đốc"], 0),
        mc(["Điều gì A đã chuẩn bị thêm?", "What extra did A prepare?"], ["Bảng báo giá", "Hợp đồng", "Danh thiếp"], 0),
        listen("こちらが本日の資料でございます。", ["こちらが本日の資料でございます。", "こちらが本日の会議でございます。", "あちらが本日の資料でございます。"], 0),
        mc(["B nói sẽ làm gì với đề xuất?", "What does B say about the proposal?"], ["Xem xét tích cực", "Từ chối ngay", "Hỏi ý kiến cấp trên rồi mới trả lời"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tiếp đối tác", "Talk to the AI teacher: receiving a client"),
    body: {
      goal: L("Đóng vai tiếp một đối tác đến thăm công ty: dùng お〜になる, ご〜いただく và 〜でございます.", "Role-play receiving a visiting client using お〜になる, ご〜いただく and 〜でございます."),
      mustUse: ["おこしになり", "いただ", "でございます", "ごそくろう"],
      opener: { t: "本日はご足労いただき、ありがとうございます。まず、どうぞお掛けください。", vi: "Hôm nay cảm ơn quý vị đã bớt thời giờ đến. Trước hết, xin mời ngồi." },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng お〜になる / ご〜いただく / 〜でございます", "Uses お〜になる / ご〜いただく / 〜でございます correctly"], ["Phân biệt đúng kính ngữ cho đối tác và khiêm nhường cho mình", "Separates honorific for the client from humble for yourself"], ["Lịch sự, trôi chảy, tự nhiên", "Polite, fluent and natural"]),
    },
  },
  task: {
    title: L("Bài tập: đón và giới thiệu với đối tác", "Task: welcoming and introducing yourself to a client"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: cảm ơn đối tác đã đến, mời họ vào phòng họp, giới thiệu tài liệu bằng 〜でございます và nhờ họ xem xét bằng ご〜いただく.", "Say 4 to 5 sentences: thank the client for coming, invite them to the meeting room, introduce a document with 〜でございます and ask them to review it with ご〜いただく."),
      model: { t: "本日はご足労いただき、ありがとうございます。こちらへどうぞ。こちらが見積書でございます。ご検討いただければ幸いです。", vi: "Hôm nay cảm ơn quý vị đã bớt thời giờ đến. Mời đi lối này. Đây là bảng báo giá ạ. Rất mong quý vị xem xét." },
      rubric: R(["Có lời cảm ơn, mời, giới thiệu, nhờ vả", "Includes thanks, invitation, introduction and a request"], ["Dùng đúng ba mẫu kính ngữ", "Uses the three keigo patterns correctly"], ["Giọng lịch sự, rõ ràng", "Polite, clear delivery"]),
    },
  },
  test: [
    mc(["\"弊社\" nghĩa là gì?", "What does 弊社 mean?"], ["Công ty chúng tôi (khiêm nhường)", "Quý công ty", "Cổ đông"], 0),
    mc(["\"見積書\" nghĩa là gì?", "What does 見積書 mean?"], ["Bảng báo giá", "Hợp đồng", "Danh thiếp"], 0),
    mc(["\"ご足労\" nghĩa là gì?", "What does ご足労 mean?"], ["Sự bớt thời giờ đến (của người khác)", "Sự vắng mặt", "Sự đàm phán"], 0),
    mc(["Câu nào tôn kính hành động của giám đốc?", "Which sentence honors the president's action?"], ["社長がお書きになりました。", "社長が書いていただきました。", "社長が書かせていただきました。"], 0),
    fill("お忙しい中、お越し___、ありがとうございます。", "いただき", ["いただき", "になり", "くださって"], ["Mình nhận ơn của đối tác: お越しいただく.", "You receive the favor: お越しいただく."]),
    fill("社長は会議にご出席___ます。", "になり", ["になり", "いただき", "いたし"]),
    fill("こちらが資料___ございます。", "で", ["で", "を", "が"]),
    fill("資料をご送付___。", "いただけませんか", ["いただけませんか", "になりませんか", "させませんか"]),
    order(["お忙しい中", "お越しいただき", "ありがとう", "ございます。"]),
    order(["こちらが", "見積書", "で", "ございます。"]),
    listen("ご注文は私が承ります。", ["ご注文は私が承ります。", "ご注文は私が確認します。", "ご注文は部長が承ります。"], 0),
    listen("前向きにご検討いただければ幸いです。", ["前向きにご検討いただければ幸いです。", "前向きにご検討になれば幸いです。", "前向きにご準備いただければ幸いです。"], 0),
  ],
});
