/* Chương 6: Sự kiện ở trường (thể ý chí + と思っています, 〜ておく) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(6, {
  title: L("Sự kiện ở trường", "School events"),
  cando: {
    vi: ["Nói dự định bằng thể ý chí + と思っています", "Nói việc chuẩn bị trước bằng 〜ておく", "Bàn kế hoạch cho lễ hội văn hoá, hội thao, dã ngoại"],
    en: ["I can state plans with the volitional form + と思っています", "I can talk about preparing ahead with 〜ておく", "I can plan a culture festival, sports day or field trip"],
  },
  vocab: {
    title: L("Từ vựng: sự kiện ở trường", "Vocabulary: school events"),
    words: [
      W("文化祭", "bunkasai · ぶんかさい", "lễ hội văn hoá (của trường)", "十一月に文化祭があります。", "Tháng Mười Một có lễ hội văn hoá."),
      W("体育祭", "taiikusai · たいいくさい", "hội thao", "体育祭でリレーに出ます。", "Mình tham gia chạy tiếp sức ở hội thao."),
      W("遠足", "ensoku · えんそく", "chuyến dã ngoại", "来月、遠足で山に行きます。", "Tháng sau lớp đi dã ngoại lên núi."),
      W("発表", "happyō · はっぴょう", "phát biểu, trình bày", "クラスの前で発表します。", "Mình trình bày trước lớp."),
      W("準備", "junbi · じゅんび", "chuẩn bị", "文化祭の準備を始めます。", "Chúng mình bắt đầu chuẩn bị cho lễ hội văn hoá."),
      W("参加します", "sanka shimasu · さんかします", "tham gia", "体育祭に参加します。", "Mình tham gia hội thao."),
      W("練習", "renshū · れんしゅう", "luyện tập", "毎日、練習します。", "Mỗi ngày mình luyện tập."),
      W("係", "kakari · かかり", "người phụ trách", "私は飾りの係です。", "Mình phụ trách phần trang trí."),
      W("放課後", "hōkago · ほうかご", "sau giờ học", "放課後、教室に残ります。", "Sau giờ học mình ở lại lớp."),
      W("応援します", "ōen shimasu · おうえんします", "cổ vũ, ủng hộ", "友達を大きい声で応援します。", "Mình cổ vũ bạn thật to."),
      W("優勝します", "yūshō shimasu · ゆうしょうします", "vô địch", "私たちのクラスが優勝しました。", "Lớp mình đã vô địch."),
      W("委員", "iin · いいん", "uỷ viên, cán sự", "私はクラスの委員です。", "Mình là cán sự lớp."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: thể ý chí と思っています / 〜ておく", "Grammar: volitional + と思っています / 〜ておく"),
    body: {
      point: L("Nói dự định đang nghĩ tới và việc chuẩn bị trước", "Saying what you are thinking of doing, and preparing in advance"),
      rule: L(
        "Thể ý chí: nhóm 1 đổi âm cuối sang hàng お + う (行く→行こう, 読む→読もう, 話す→話そう, 待つ→待とう); nhóm 2 bỏ る thêm よう (食べる→食べよう); する→しよう, 来る→来よう. " +
        "Thể ý chí + と思っています = \"mình đang định ...\". 〜ておく: dạng て + おく = làm sẵn từ trước để chuẩn bị (ポスターを作っておきます).",
        "Volitional form: group 1 changes the last sound to the お-row + う (行く→行こう, 読む→読もう, 話す→話そう, 待つ→待とう); group 2 drops る and adds よう (食べる→食べよう); する→しよう, 来る→来よう. " +
        "Volitional + と思っています = \"I am thinking of ...\". 〜ておく: て-form + おく = do something in advance as preparation (ポスターを作っておきます)."
      ),
      examples: [
        E("文化祭で、劇をしようと思っています。", "Mình định diễn kịch ở lễ hội văn hoá."),
        E("私はダンスに参加しようと思っています。", "Mình định tham gia phần nhảy."),
        E("放課後、毎日練習しようと思っています。", "Mình định luyện tập mỗi ngày sau giờ học."),
        E("先生に相談しようと思っています。", "Mình định hỏi ý kiến thầy cô."),
        E("準備のために、ポスターを作っておきます。", "Để chuẩn bị, mình làm sẵn áp phích."),
        E("遠足の前に、お弁当の材料を買っておきます。", "Trước buổi dã ngoại, mình mua sẵn nguyên liệu làm cơm hộp."),
      ],
      quiz: [
        mc(["Thể ý chí của 行く là gì?", "What is the volitional form of 行く?"], ["行こう", "行きよう", "行かよう"], 0),
        fill("文化祭で歌を歌お___と思っています。", "う", ["う", "よう", "ます"], ["Nhóm 1: 歌う→歌おう.", "Group 1: 歌う→歌おう."]),
        fill("遠足の前に、地図を見て___ます。", "おき", ["おき", "しまい", "あげ"], ["〜ておきます = làm sẵn từ trước.", "〜ておきます = do in advance."]),
        order(["ポスターを", "作って", "おきます。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về lễ hội văn hoá", "Listening: planning the culture festival"),
    body: {
      dialog: [
        D("A", "文化祭で、何をしようと思っていますか。", "Ở lễ hội văn hoá, cậu định làm gì?"),
        D("B", "私はクラスで劇をしようと思っています。", "Mình định cả lớp diễn kịch."),
        D("A", "いいですね。私は放課後、毎日練習しようと思っています。", "Hay đó. Mình định luyện tập mỗi ngày sau giờ học."),
        D("B", "準備は、いつ始めますか。", "Khi nào mình bắt đầu chuẩn bị?"),
        D("A", "来週から始めようと思っています。まず、ポスターを作っておきます。", "Mình định bắt đầu từ tuần sau. Trước hết mình sẽ làm sẵn áp phích."),
        D("B", "じゃあ、私は先生に体育館の予約を聞いておきます。", "Vậy mình sẽ hỏi trước thầy cô về việc đặt nhà thi đấu."),
        D("A", "ありがとう。みんなで頑張りましょう。", "Cảm ơn cậu. Cả lớp cùng cố gắng nhé."),
        D("B", "はい。楽しみですね。", "Ừ. Mong quá nhỉ."),
      ],
      quiz: [
        mc(["Lớp định làm gì ở lễ hội văn hoá?", "What does the class plan to do at the festival?"], ["Diễn kịch", "Bán đồ ăn", "Chơi bóng"], 0),
        mc(["Bạn A sẽ luyện tập khi nào?", "When does A plan to practise?"], ["Buổi sáng", "Mỗi ngày sau giờ học", "Cuối tuần"], 1),
        listen("まず、ポスターを作っておきます。", ["まず、ポスターを作っておきます。", "まず、ポスターを作ります。", "まず、ポスターを見ておきます。"], 0),
        mc(["Bạn B sẽ hỏi thầy cô về việc gì?", "What will B ask the teacher about?"], ["Về bài tập", "Việc đặt nhà thi đấu", "Giờ dã ngoại"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch sự kiện", "Talk to the AI teacher: event plans"),
    body: {
      goal: L("Nói dự định của em cho sự kiện của trường bằng 〜ようと思っています và việc chuẩn bị bằng 〜ておきます.", "Say your plans for a school event with 〜ようと思っています and your preparations with 〜ておきます."),
      mustUse: ["ようとおもっています", "ておきます", "ぶんかさい", "じゅんび"],
      opener: { t: "来月の文化祭、楽しみですね。何をしようと思っていますか。", vi: "Lễ hội văn hoá tháng sau vui nhỉ. Em định làm gì?" },
      persona: "buddy",
      sit: "event",
      rubric: R(["Dùng đúng 〜ようと思っています và 〜ておきます", "Uses 〜ようと思っています and 〜ておきます correctly"], ["Chia đúng thể ý chí", "Forms the volitional correctly"], ["Nói rõ, trôi chảy", "Clear and fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: kế hoạch cho sự kiện của lớp", "Task: a plan for a class event"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu về một sự kiện của trường: em định làm gì và sẽ chuẩn bị sẵn điều gì.", "Say 3 to 4 sentences about a school event: what you plan to do and what you will prepare in advance."),
      model: { t: "文化祭で、劇をしようと思っています。放課後、毎日練習します。ポスターを作っておきます。", vi: "Ở lễ hội văn hoá, mình định diễn kịch. Mỗi ngày sau giờ học mình sẽ luyện tập. Mình sẽ làm sẵn áp phích." },
      rubric: R(["Dùng 〜ようと思っています ít nhất một lần", "Uses 〜ようと思っています at least once"], ["Dùng đúng 〜ておきます", "Uses 〜ておきます correctly"], ["Nói rõ, không ngắt quãng nhiều", "Clear speech, few pauses"]),
    },
  },
  test: [
    mc(["\"遠足\" nghĩa là gì?", "What does 遠足 mean?"], ["Dã ngoại", "Hội thao", "Phát biểu"], 0),
    mc(["\"放課後\" nghĩa là gì?", "What does 放課後 mean?"], ["Trước giờ học", "Sau giờ học", "Giờ nghỉ trưa"], 1),
    mc(["\"応援します\" nghĩa là gì?", "What does 応援します mean?"], ["Vô địch", "Chuẩn bị", "Cổ vũ"], 2),
    mc(["Thể ý chí của 食べる là gì?", "What is the volitional form of 食べる?"], ["食べよう", "食べおう", "食べろう"], 0),
    mc(["Thể ý chí của する là gì?", "What is the volitional form of する?"], ["すよう", "しよう", "せよう"], 1),
    fill("私は日本語を勉強しよ___思っています。", "うと", ["うと", "ると", "ばと"]),
    fill("明日の準備を今日し___おきます。", "て", ["て", "で", "た"]),
    fill("来年、日本へ行こう___思っています。", "と", ["と", "に", "を"]),
    order(["劇を", "しようと", "思っています。"]),
    order(["お弁当を", "作って", "おきます。"]),
    listen("放課後、毎日練習しようと思っています。", ["放課後、毎日練習しようと思っています。", "放課後、毎日練習しておきます。", "放課後、毎日練習しています。"], 0),
    listen("ポスターを作っておきます。", ["ポスターを作っておきます。", "ポスターを作っています。", "ポスターを作りました。"], 0),
  ],
});
