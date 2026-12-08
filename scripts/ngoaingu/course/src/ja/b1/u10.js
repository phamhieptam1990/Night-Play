/* Chương 10: Ước mơ tương lai (thể sai khiến 〜させる, nhập môn) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(10, {
  title: L("Ước mơ và con đường tương lai", "Dreams and future paths"),
  cando: {
    vi: ["Nói về mục tiêu và con đường tương lai của mình", "Dùng thể sai khiến ở mức cơ bản (〜させる, 〜させてください, 〜させてくれる)", "Kể ai đã cho phép hoặc bắt mình làm việc gì"],
    en: ["I can talk about my goals and future path", "I can use the causative at a basic level (〜させる, 〜させてください, 〜させてくれる)", "I can say who made me do something or let me do something"],
  },
  vocab: {
    title: L("Từ vựng: mục tiêu và nghề nghiệp", "Vocabulary: goals and careers"),
    words: [
      W("目標", "mokuhyō · もくひょう", "mục tiêu", "私の目標は、通訳になることです。", "Mục tiêu của mình là trở thành phiên dịch viên."),
      W("進路", "shinro · しんろ", "con đường sau này, hướng đi", "来年、進路を決めます。", "Sang năm mình sẽ quyết định hướng đi."),
      W("職業", "shokugyō · しょくぎょう", "nghề nghiệp", "将来の職業を考えます。", "Mình suy nghĩ về nghề nghiệp tương lai."),
      W("通訳", "tsūyaku · つうやく", "phiên dịch", "将来、通訳になりたいです。", "Sau này mình muốn làm phiên dịch viên."),
      W("留学します", "ryūgaku shimasu · りゅうがくします", "đi du học", "大学で日本に留学します。", "Lên đại học mình sẽ đi du học Nhật."),
      W("資格", "shikaku · しかく", "chứng chỉ, bằng cấp", "日本語の資格を取りたいです。", "Mình muốn lấy chứng chỉ tiếng Nhật."),
      W("研究", "kenkyū · けんきゅう", "nghiên cứu", "大学で環境の研究をします。", "Ở đại học mình sẽ nghiên cứu về môi trường."),
      W("技術", "gijutsu · ぎじゅつ", "kỹ thuật, công nghệ", "新しい技術を学びたいです。", "Mình muốn học công nghệ mới."),
      W("努力します", "doryoku shimasu · どりょくします", "nỗ lực, cố gắng", "目標のために努力します。", "Mình nỗ lực vì mục tiêu."),
      W("挑戦します", "chōsen shimasu · ちょうせんします", "thử thách, thử sức", "新しいことに挑戦します。", "Mình thử sức với điều mới."),
      W("成功します", "seikō shimasu · せいこうします", "thành công", "努力すれば、成功します。", "Nếu nỗ lực thì sẽ thành công."),
      W("尊敬します", "sonkei shimasu · そんけいします", "kính trọng, ngưỡng mộ", "母を尊敬しています。", "Mình rất kính trọng mẹ."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: thể sai khiến (nhập môn)", "Grammar: the causative (introduction)"),
    body: {
      point: L("Nói \"bắt / cho phép ai làm gì\"", "Saying \"make / let someone do something\""),
      rule: L(
        "Nhóm 1: đổi đuôi sang hàng あ + せる (書く→書かせる, 読む→読ませる, 行く→行かせる, 習う→習わせる). Nhóm 2: bỏ る thêm させる (食べる→食べさせる). する→させる, 来る→来させる. " +
        "Mẫu: 人は 相手に/を ...させる. 〜させてください = \"hãy cho phép tôi làm\"; 〜させてくれる = \"(ai đó) cho phép tôi làm\"; có thể nghĩa là \"bắt làm\" tuỳ ngữ cảnh.",
        "Group 1: change the ending to the あ-row + せる (書く→書かせる, 読む→読ませる, 行く→行かせる, 習う→習わせる). Group 2: drop る, add させる (食べる→食べさせる). する→させる, 来る→来させる. " +
        "Pattern: 人は 相手に/を ...させる. 〜させてください = \"please let me do\"; 〜させてくれる = \"(someone) lets me do\"; it can also mean \"make someone do\", depending on context."
      ),
      examples: [
        E("母は私にピアノを習わせました。", "Mẹ cho mình học (bắt mình học) đàn piano."),
        E("先生は生徒に作文を書かせました。", "Thầy cô cho học sinh viết văn."),
        E("両親は私を日本に留学させてくれました。", "Bố mẹ đã cho mình đi du học Nhật."),
        E("子どもに野菜を食べさせます。", "Mình cho (bắt) con ăn rau."),
        E("私にやらせてください。", "Xin hãy để tôi làm."),
        E("この仕事を担当させてください。", "Xin hãy để tôi phụ trách công việc này."),
      ],
      quiz: [
        mc(["Thể sai khiến của 食べる là gì?", "What is the causative form of 食べる?"], ["食べさせる", "食べせる", "食べられる"], 0),
        fill("母は私にピアノを習わ___ました。", "せ", ["せ", "れ", "さ"], ["習う là nhóm 1: 習わせる.", "習う is group 1: 習わせる."]),
        mc(["「先生は生徒に作文を書かせました」nghĩa là gì?", "What does 「先生は生徒に作文を書かせました」 mean?"], ["Thầy cô bắt học sinh viết văn", "Học sinh được thầy khen", "Thầy cô viết văn giúp học sinh"], 0),
        order(["私に", "やらせて", "ください。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về ước mơ", "Listening: talking about dreams"),
    body: {
      dialog: [
        D("A", "将来、何になりたいですか。", "Sau này bạn muốn làm nghề gì?"),
        D("B", "通訳になりたいです。日本に留学して、資格を取ろうと思っています。", "Mình muốn làm phiên dịch viên. Mình định đi du học Nhật và lấy chứng chỉ."),
        D("A", "すごいですね。ご両親は、何と言っていますか。", "Giỏi quá. Bố mẹ bạn nói sao?"),
        D("B", "両親は、私を留学させてくれると言っています。", "Bố mẹ nói sẽ cho mình đi du học."),
        D("A", "いいご両親ですね。", "Bố mẹ bạn tốt thật."),
        D("B", "はい。母は小さいときから、私に英語を習わせてくれました。", "Vâng. Từ nhỏ mẹ đã cho mình học tiếng Anh."),
        D("A", "それで、英語が上手なんですね。", "Thảo nào bạn giỏi tiếng Anh."),
        D("B", "まだまだです。もっと努力します。", "Còn kém lắm. Mình sẽ cố gắng hơn nữa."),
      ],
      quiz: [
        mc(["Bạn B muốn làm nghề gì?", "What job does B want?"], ["Bác sĩ", "Phiên dịch viên", "Giáo viên"], 1),
        mc(["Bố mẹ B nói sẽ làm gì?", "What do B's parents say they will do?"], ["Cho đi du học", "Mua nhà mới", "Bắt đi làm"], 0),
        listen("両親は、私を留学させてくれると言っています。", ["両親は、私を留学させてくれると言っています。", "両親は、私に留学させると言っています。", "両親は、私と留学すると言っています。"], 0),
        mc(["Từ nhỏ mẹ đã cho B học gì?", "What did B's mother have B learn from childhood?"], ["Đàn piano", "Tiếng Anh", "Bơi lội"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: ước mơ của em", "Talk to the AI teacher: my dream"),
    body: {
      goal: L("Nói về mục tiêu và nghề em muốn làm, kể bố mẹ hay thầy cô đã cho em làm gì (〜させてくれた).", "Talk about your goal and the job you want, and what your parents or teachers let you do (〜させてくれた)."),
      mustUse: ["させて", "たいです", "もくひょう", "どりょく"],
      opener: { t: "こんにちは。将来、どんな仕事をしたいですか。", vi: "Xin chào. Sau này em muốn làm nghề gì?" },
      persona: "buddy",
      sit: "interview",
      rubric: R(["Dùng đúng thể sai khiến (〜させて, 〜させてくれた)", "Uses the causative correctly (〜させて, 〜させてくれた)"], ["Nói rõ mục tiêu và lý do", "States the goal and reason clearly"], ["Nói rõ, trôi chảy", "Clear and fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: ước mơ của em", "Task: my dream"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu về nghề em muốn làm sau này và điều em đang cố gắng. Dùng thể sai khiến một lần (ví dụ 〜させてくれました).", "Write 3 to 4 sentences about the job you want and what you are working on. Use the causative once (for example 〜させてくれました)."),
      model: { t: "私の目標は、通訳になることです。両親は私を留学させてくれると言っています。目標のために、毎日日本語を勉強しています。", vi: "Mục tiêu của mình là trở thành phiên dịch viên. Bố mẹ nói sẽ cho mình đi du học. Vì mục tiêu, mỗi ngày mình học tiếng Nhật." },
      rubric: R(["Nói rõ mục tiêu", "States the goal clearly"], ["Dùng đúng thể sai khiến", "Uses the causative correctly"], ["Câu văn tự nhiên", "Natural sentences"]),
    },
  },
  test: [
    mc(["\"目標\" nghĩa là gì?", "What does 目標 mean?"], ["Mục tiêu", "Nghiên cứu", "Chứng chỉ"], 0),
    mc(["\"挑戦します\" nghĩa là gì?", "What does 挑戦します mean?"], ["Thành công", "Thử thách, thử sức", "Kính trọng"], 1),
    mc(["\"通訳\" nghĩa là gì?", "What does 通訳 mean?"], ["Nghề nghiệp", "Công nghệ", "Phiên dịch"], 2),
    mc(["Thể sai khiến của 読む là gì?", "What is the causative form of 読む?"], ["読ませる", "読まれる", "読める"], 0),
    mc(["Thể sai khiến của する là gì?", "What is the causative form of する?"], ["される", "させる", "しせる"], 1),
    fill("先生は生徒に本を読ま___ました。", "せ", ["せ", "れ", "さ"]),
    fill("私にやらせて___。(xin hãy để tôi làm)", "ください", ["ください", "います", "ました"]),
    fill("両親は私を留学さ___くれました。", "せて", ["せて", "れて", "えて"]),
    order(["母は", "私に", "ピアノを", "習わせました。"]),
    order(["両親は", "私を", "留学させて", "くれました。"]),
    listen("私にやらせてください。", ["私にやらせてください。", "私にやってください。", "私がやりました。"], 0),
    listen("子どもに野菜を食べさせます。", ["子どもに野菜を食べさせます。", "子どもが野菜を食べます。", "子どもに野菜を食べられます。"], 0),
  ],
});
