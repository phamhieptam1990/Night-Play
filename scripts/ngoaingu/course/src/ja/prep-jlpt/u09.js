/* JLPT N3 3: 聴解 (はず, つもりだった, ところだ; nghe nắm ý chính, đổi lịch) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
module.exports = unit(9, {
  title: L("N3 聴解: nghe nắm ý và thay đổi kế hoạch", "N3 Listening: gist and changes of plan"),
  cando: {
    vi: ["Nghe nắm ý chính của cuộc hội thoại về việc đổi kế hoạch", "Phân biệt 〜はずだ, 〜つもりだった, 〜ところだ khi nghe", "Nghe lời đề nghị, nhờ vả và chọn việc sẽ làm"],
    en: ["I can catch the gist of a conversation about a change of plan", "I can tell 〜はずだ, 〜つもりだった and 〜ところだ apart when listening", "I can follow proposals and requests and pick what will be done"],
  },
  vocab: {
    title: L("Từ vựng: từ hay gặp trong bài nghe N3", "Vocabulary: words common in N3 listening"),
    words: [
      W("提案", "teian · ていあん", "đề xuất", "新しい方法を提案します。", "Mình đề xuất một phương pháp mới."),
      W("相談", "sōdan · そうだん", "bàn bạc, xin ý kiến", "先生に進路を相談しました。", "Mình đã bàn với thầy về hướng đi sau này."),
      W("連絡", "renraku · れんらく", "liên lạc", "着いたら連絡してください。", "Đến nơi hãy liên lạc nhé."),
      W("変更", "henkō · へんこう", "thay đổi", "予定の変更を知らせます。", "Mình thông báo việc thay đổi lịch."),
      W("延期", "enki · えんき", "hoãn lại", "台風で試合が延期になりました。", "Trận đấu bị hoãn vì bão."),
      W("参考", "sankō · さんこう", "tham khảo", "友だちの意見を参考にします。", "Mình tham khảo ý kiến của bạn."),
      W("欠席", "kesseki · けっせき", "vắng mặt", "かぜで授業を欠席しました。", "Mình vắng học vì cảm."),
      W("遅刻", "chikoku · ちこく", "đến muộn", "電車が止まって、遅刻しました。", "Tàu dừng nên mình đến muộn."),
      W("実際", "jissai · じっさい", "thực tế", "実際に行ってみると、思ったより近かった。", "Thực tế đi thử thì gần hơn mình nghĩ."),
      W("予想", "yosō · よそう", "dự đoán", "予想より客が多かったです。", "Khách đông hơn dự đoán."),
    ],
  },
  grammar: {
    title: L("Cấu trúc: はず・つもりだった・ところだ", "Structure: はず, つもりだった, ところだ"),
    body: {
      point: L("Dự đoán hợp lý, ý định đã không thành, thời điểm hành động", "A reasoned expectation, an intention that did not happen, the stage of an action"),
      rule: L(
        "〜はずだ: lẽ ra phải, theo lẽ thường (会議は三時のはずです). 〜はずがない: không thể nào (彼が忘れるはずがない). 〜つもりだった: đã định ... nhưng (行くつもりだったが、行けなかった). 〜ところだ: V辞書形 ところ = sắp làm; V-ている ところ = đang làm; V-た ところ = vừa mới làm. Bài nghe hay đổi kế hoạch giữa chừng: hãy nghe phần sau 〜が, 〜けど để biết kết quả thật.",
        "〜はずだ: should be, by expectation (会議は三時のはずです). 〜はずがない: cannot possibly (彼が忘れるはずがない). 〜つもりだった: I had meant to ... but (行くつもりだったが、行けなかった). 〜ところだ: V-dictionary ところ = about to; V-ている ところ = in the middle of; V-た ところ = just did. Listening items often change plan midway: listen to the part after 〜が or 〜けど to learn what really happened."),
      examples: [
        E("会議は三時からのはずです。", "Cuộc họp lẽ ra bắt đầu từ 3 giờ."),
        E("あんなに練習したから、負けるはずがない。", "Luyện tập chừng ấy rồi, không thể nào thua."),
        E("今日は早く帰るつもりだったが、残業になった。", "Hôm nay mình định về sớm nhưng phải làm thêm giờ."),
        E("今、出かけるところです。", "Mình sắp ra ngoài."),
        E("たった今、駅に着いたところです。", "Mình vừa mới tới ga."),
      ],
      quiz: [
        mc(["Chọn mẫu đúng: 「今、ご飯を食べている___です」", "Which fits 「今、ご飯を食べている___です」?"], ["ところ", "はず", "つもり"], 0),
        fill("彼は来る___がない。連絡がないから。", "はず", ["はず", "つもり", "ところ"]),
        mc(["「行くつもりだったが、行けなかった」。Kết quả?", "In 「行くつもりだったが、行けなかった」, what happened?"], ["Đã không đi", "Đã đi", "Sẽ đi ngay"], 0),
        order(["電車が", "止まって", "いるはずは", "ありません。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: đổi lịch họp", "Listening: rescheduling a meeting"),
    body: {
      dialog: [
        D("A", "もしもし、佐藤です。あしたの打ち合わせのことで連絡しました。", "A lô, tôi là Sato. Tôi liên lạc về buổi họp ngày mai."),
        D("B", "あ、三時のはずですね。何か変更がありましたか。", "À, là lúc 3 giờ đúng không? Có thay đổi gì ạ?"),
        D("A", "実は、台風が来るので、延期を提案したいんです。", "Thật ra vì bão sắp đến nên tôi muốn đề xuất hoãn."),
        D("B", "そうですか。わたしも、資料を準備するつもりでしたが、まだ終わっていません。", "Vậy à. Tôi cũng định chuẩn bị tài liệu nhưng vẫn chưa xong."),
        D("A", "今は何をしているところですか。", "Hiện giờ anh đang làm gì thế?"),
        D("B", "グラフを作っているところです。", "Tôi đang làm biểu đồ."),
        D("A", "では、金曜日の午後はどうですか。部長にも相談します。", "Vậy chiều thứ Sáu thì sao? Tôi sẽ bàn cả với trưởng phòng."),
        D("B", "はい、大丈夫です。連絡を待っています。", "Vâng, được ạ. Tôi chờ liên lạc."),
      ],
      quiz: [
        mc(["Vì sao cuộc họp bị hoãn?", "Why is the meeting being postponed?"], ["Vì bão", "Vì trưởng phòng bận", "Vì chưa có tài liệu"], 0),
        mc(["Người B đang làm gì?", "What is B doing now?"], ["Làm biểu đồ", "Gọi điện", "Đi ra ngoài"], 0),
        mc(["Họp được dời sang khi nào?", "When is the meeting moved to?"], ["Chiều thứ Sáu", "Sáng mai", "Tuần sau"], 0),
        listen("グラフを作っているところです。", ["グラフを作っているところです。", "グラフを作るところです。", "グラフを作ったところです。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: đổi lịch", "Talk to the AI teacher: changing plans"),
    body: {
      goal: L("Gọi điện báo thay đổi lịch: nói kế hoạch cũ (つもりだった), đề xuất lịch mới, nói đang làm gì (ところだ) và xin xác nhận.", "Phone to change a plan: state the old plan (つもりだった), propose a new schedule, say what you are doing (ところだ) and ask for confirmation."),
      mustUse: ["つもりでした", "ところです", "はずです", "へんこう"],
      opener: { t: "もしもし。あしたの打ち合わせのことですが、何かありましたか。", vi: "A lô. Về buổi họp ngày mai, có chuyện gì không?" },
      persona: "buddy",
      sit: "support",
      rubric: R(["Dùng đúng つもり・ところ・はず", "Uses つもり, ところ and はず correctly"], ["Nói rõ việc đổi lịch và lý do", "Explains the change and the reason"], ["Nói lịch sự, rõ ràng", "Polite, clear speech"]),
    },
  },
  task: {
    title: L("Bài tập: thông báo thay đổi", "Task: announce a change"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 câu thông báo hoãn một buổi hẹn: kế hoạch ban đầu (はずだ), điều bạn đã định (つもりだった), lý do, đang làm gì (ところだ).", "Say 4 sentences announcing a postponed appointment: the original plan (はずだ), what you had meant to do (つもりだった), the reason, what you are doing now (ところだ)."),
      model: { t: "あしたは三時から会議のはずでした。わたしは資料を送るつもりでしたが、台風で延期になりました。今、新しい日程を考えているところです。", vi: "Ngày mai lẽ ra họp từ 3 giờ. Tôi đã định gửi tài liệu, nhưng vì bão nên bị hoãn. Hiện giờ tôi đang suy nghĩ lịch mới." },
      rubric: R(["Dùng đủ はず・つもり・ところ", "Uses はず, つもり and ところ"], ["Thông báo rõ lý do và lịch mới", "States the reason and the new schedule"], ["Nói tự nhiên", "Natural speech"]),
    },
  },
  test: [
    mc(["「提案」の読み方は？ (cách đọc)", "How do you read 「提案」?"], ["ていあん", "ていあい", "ていかん"], 0),
    mc(["「延期」の読み方は？ (cách đọc)", "How do you read 「延期」?"], ["えんき", "のびき", "えんぎ"], 0),
    mc(["「欠席」の読み方は？ (cách đọc)", "How do you read 「欠席」?"], ["けっせき", "けつせき", "かんせき"], 0),
    mc(["「遅刻」の意味は？ (nghĩa)", "What does 「遅刻」 mean?"], ["Đến muộn", "Vắng mặt", "Về sớm"], 0),
    mc(["「連絡」の意味は？ (nghĩa)", "What does 「連絡」 mean?"], ["Liên lạc", "Đề xuất", "Hoãn"], 0),
    fill("彼は毎日練習したから、勝つ___だ。", "はず", ["はず", "つもり", "ところ"]),
    fill("パーティーに行く___でしたが、かぜで休みました。", "つもり", ["つもり", "はず", "ところ"]),
    fill("今、家を出る___です。(sắp ra khỏi nhà)", "ところ", ["ところ", "はず", "つもり"]),
    mc(["「たった今、駅に着いた___です」(vừa tới)", "Which fits 「たった今、駅に着いた___です」 (just arrived)?"], ["ところ", "はず", "つもり"], 0),
    order(["予想より", "客が", "多かったです。"]),
    listen("台風で試合が延期になりました。", ["台風で試合が延期になりました。", "台風で試合が中止になりました。", "台風で試合が早くなりました。"], 0),
    listen("行くつもりでしたが、行けませんでした。", ["行くつもりでしたが、行けませんでした。", "行くはずでしたが、行けませんでした。", "行くところでしたが、行けませんでした。"], 0),
  ],
});
