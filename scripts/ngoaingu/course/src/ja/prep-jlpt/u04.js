/* JLPT N4 1: 文字・語彙 (tự động từ / tha động từ, từ N4) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
module.exports = unit(4, {
  title: L("N4 文字・語彙: tự động từ và tha động từ", "N4 Characters & Vocabulary: intransitive and transitive verbs"),
  cando: {
    vi: ["Phân biệt cặp động từ 開く/開ける, つく/つける, 始まる/始める", "Đọc đúng các từ chữ Hán N4 thường gặp", "Chọn đúng động từ theo ngữ cảnh (có を hay が)"],
    en: ["I can tell pairs such as 開く/開ける, つく/つける and 始まる/始める apart", "I can read common N4 kanji words", "I can choose the right verb from context (を or が)"],
  },
  vocab: {
    title: L("Từ vựng: động từ và từ N4", "Vocabulary: N4 verbs and words"),
    words: [
      W("集まります", "atsumarimasu · あつまります", "tụ họp (tự động từ)", "みんなが駅に集まりました。", "Mọi người đã tụ họp ở ga."),
      W("決まります", "kimarimasu · きまります", "được quyết định", "出発の日が決まりました。", "Ngày khởi hành đã được quyết định."),
      W("壊れます", "kowaremasu · こわれます", "bị hỏng", "パソコンが壊れました。", "Máy tính bị hỏng rồi."),
      W("並びます", "narabimasu · ならびます", "xếp hàng", "みんなが店の前に並びます。", "Mọi người xếp hàng trước cửa hàng."),
      W("届きます", "todokimasu · とどきます", "được gửi đến", "あしたには荷物が届きます。", "Ngày mai hàng sẽ được gửi đến."),
      W("見つかります", "mitsukarimasu · みつかります", "tìm thấy, được tìm ra", "なくした鍵が見つかりました。", "Chìa khoá bị mất đã được tìm thấy."),
      W("引っ越します", "hikkoshimasu · ひっこします", "chuyển nhà", "来週、新しい家へ引っ越します。", "Tuần sau mình chuyển sang nhà mới."),
      W("片付けます", "katazukemasu · かたづけます", "dọn dẹp, sắp xếp lại", "パーティーの後で部屋を片付けます。", "Sau bữa tiệc mình dọn phòng."),
      W("予定", "yotei · よてい", "kế hoạch, dự định", "週末の予定を教えてください。", "Hãy cho mình biết dự định cuối tuần."),
      W("乗り物", "norimono · のりもの", "phương tiện đi lại", "バスや電車は乗り物です。", "Xe buýt và tàu điện là phương tiện đi lại."),
    ],
  },
  grammar: {
    title: L("Cấu trúc: tự động từ và tha động từ", "Structure: intransitive and transitive verbs"),
    body: {
      point: L("Tự động từ đi với が, tha động từ đi với を", "Intransitive verbs take が, transitive verbs take を"),
      rule: L(
        "Tự động từ nói sự việc tự xảy ra, đi với が: ドアが開きます, 電気がつきます, 授業が始まります. Tha động từ nói người làm, đi với を: ドアを開けます, 電気をつけます, 授業を始めます. Dạng bài 語彙 hay cho câu thiếu động từ: nhìn trợ từ trước chỗ trống. Trạng thái còn lại dùng 自動詞+ている: 窓が開いています. Người làm có chủ ý dùng 他動詞+てある: 窓が開けてあります.",
        "An intransitive verb says that something happens by itself and takes が: ドアが開きます, 電気がつきます, 授業が始まります. A transitive verb says someone does it and takes を: ドアを開けます, 電気をつけます, 授業を始めます. Vocabulary questions often leave a verb blank: look at the particle before it. A remaining state is 自動詞+ている: 窓が開いています. A deliberate result is 他動詞+てある: 窓が開けてあります。"),
      examples: [
        E("ドアが開きます。", "Cửa mở ra."),
        E("ドアを開けてください。", "Hãy mở cửa ra."),
        E("電気がついています。", "Đèn đang sáng."),
        E("暑いので、窓を開けます。", "Nóng nên mình mở cửa sổ."),
        E("もうすぐ会議が始まります。", "Cuộc họp sắp bắt đầu."),
        E("先生が授業を始めました。", "Thầy cô đã bắt đầu tiết học."),
      ],
      quiz: [
        fill("電気が___います。(đang sáng)", "ついて", ["ついて", "つけて", "つけ"]),
        fill("暑いので、窓を___ください。(hãy mở)", "開けて", ["開けて", "開いて", "開く"]),
        mc(["「会議が___」。Động từ nào hợp?", "Which verb fits 「会議が___」?"], ["始まります", "始めます", "始めている"], 0, ["が đi với tự động từ.", "が goes with the intransitive verb."]),
        order(["ドアを", "開けて", "ください。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: dọn nhà sau bữa tiệc", "Listening: tidying after a party"),
    body: {
      dialog: [
        D("A", "パーティーが終わりましたね。部屋を片付けましょう。", "Bữa tiệc kết thúc rồi nhỉ. Mình dọn phòng nhé."),
        D("B", "はい。まず、窓を開けて空気を入れかえますか。", "Vâng. Trước hết mở cửa sổ cho thoáng nhé?"),
        D("A", "そうですね。あ、電気がついたままですよ。", "Ừ nhỉ. À, đèn vẫn còn sáng kìa."),
        D("B", "本当だ。消します。", "Đúng thật. Mình tắt nhé."),
        D("A", "お皿はテーブルに集めてください。", "Hãy gom đĩa lại trên bàn."),
        D("B", "はい。あれ、コップがひとつ壊れていますよ。", "Vâng. Ơ, có một cái cốc bị vỡ."),
        D("A", "あ、本当。あぶないから、わたしが片付けます。", "À, đúng. Nguy hiểm nên mình dọn nó."),
        D("B", "おねがいします。", "Nhờ bạn nhé."),
      ],
      quiz: [
        mc(["Việc đầu tiên hai người làm là gì?", "What do they do first?"], ["Mở cửa sổ", "Rửa đĩa", "Tắt đèn"], 0),
        mc(["Cái gì bị hỏng?", "What is broken?"], ["Cái đĩa", "Cái cốc", "Cái bàn"], 1),
        mc(["Ai sẽ dọn cái cốc vỡ?", "Who will clear the broken cup?"], ["Người B", "Người A", "Cả hai"], 1),
        listen("電気がついたままです。", ["電気がついたままです。", "電気をつけたままです。", "電気が消えたままです。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: sau bữa tiệc", "Talk to the AI teacher: after the party"),
    body: {
      goal: L("Cùng bạn dọn nhà sau bữa tiệc: nói chuyện gì đang xảy ra (が+tự động từ) và việc bạn sẽ làm (を+tha động từ).", "Tidy up with a friend after a party: say what is happening (が + intransitive) and what you will do (を + transitive)."),
      mustUse: ["あけます", "ついて", "かたづけます", "あつめます"],
      opener: { t: "パーティーが終わりましたね。いっしょに部屋を片付けませんか。", vi: "Bữa tiệc kết thúc rồi nhỉ. Mình cùng dọn phòng nhé?" },
      persona: "buddy",
      sit: "event",
      rubric: R(["Dùng đúng cặp tự động từ / tha động từ", "Uses intransitive and transitive pairs correctly"], ["Trợ từ が / を khớp với động từ", "The particle が / を matches the verb"], ["Nói rõ, tự nhiên", "Clear, natural speech"]),
    },
  },
  task: {
    title: L("Bài tập: tả căn phòng", "Task: describe a room"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 câu tả một căn phòng và việc bạn làm: 2 câu với tự động từ + ている, 2 câu với tha động từ + を.", "Say 4 sentences describing a room and what you do: two with intransitive + ている, two with transitive + を."),
      model: { t: "窓が開いています。電気がついています。わたしは窓を閉めます。それから、電気を消します。", vi: "Cửa sổ đang mở. Đèn đang sáng. Mình đóng cửa sổ. Rồi mình tắt đèn." },
      rubric: R(["Dùng đúng cả tự động từ và tha động từ", "Uses both intransitive and transitive verbs correctly"], ["Trợ từ が / を đúng", "Correct particles が / を"], ["Nói trôi chảy", "Fluent speech"]),
    },
  },
  test: [
    mc(["「集まります」の読み方は？ (cách đọc)", "How do you read 「集まります」?"], ["あつまります", "しゅうまります", "あつめます"], 0),
    mc(["「届きます」の読み方は？ (cách đọc)", "How do you read 「届きます」?"], ["とどきます", "かよきます", "とどけます"], 0),
    mc(["「予定」の読み方は？ (cách đọc)", "How do you read 「予定」?"], ["よてい", "よじょう", "よさだ"], 0),
    mc(["「みんなが店の前に___」。Từ nào hợp?", "Which verb fits 「みんなが店の前に___」?"], ["並びます", "決まります", "届けます"], 0),
    mc(["「財布が___」(đã tìm thấy). Từ nào hợp?", "Which verb fits 「財布が___」 (was found)?"], ["見つかりました", "見つけました", "見つけています"], 0),
    fill("ドアが___います。(đang mở)", "開いて", ["開いて", "開けて", "開く"]),
    fill("もうすぐ試験が___。(sắp bắt đầu)", "始まります", ["始まります", "始めます", "始めました"]),
    fill("あしたは雨なので、遠足を___。(huỷ bỏ)", "やめます", ["やめます", "やみます", "やまります"]),
    order(["電気を", "けして", "ください。"]),
    order(["パソコンが", "こわれて", "しまいました。"]),
    listen("来週、新しい家へ引っ越します。", ["来週、新しい家へ引っ越します。", "先週、新しい家へ引っ越しました。", "来週、新しい店へ行きます。"], 0),
    listen("みんなが駅に集まりました。", ["みんなが駅に集まりました。", "みんなが駅で集めました。", "みんなが駅に着きました。"], 0),
  ],
});
