/* Chương 1: Quán ngữ, tục ngữ, thành ngữ bốn chữ Hán (慣用句・ことわざ・四字熟語) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(1, {
  title: L("Quán ngữ, tục ngữ và thành ngữ bốn chữ", "Idioms, proverbs and four-character compounds"),
  cando: {
    vi: ["Hiểu và dùng quán ngữ gắn với bộ phận cơ thể (顔が広い, 頭が下がる)", "Dùng tục ngữ và thành ngữ bốn chữ (七転び八起き, 一石二鳥) đúng ngữ cảnh", "Chọn thành ngữ để diễn đạt sắc thái trong nói và viết"],
    en: ["I can understand and use body-part idioms (顔が広い, 頭が下がる)", "I can use proverbs and four-character compounds (七転び八起き, 一石二鳥) in context", "I can choose an idiom to express nuance in speech and writing"],
  },
  vocab: {
    title: L("Từ vựng: quán ngữ và thành ngữ", "Vocabulary: idioms and set phrases"),
    words: [
      W("顔が広い", "kao ga hiroi · かおがひろい", "quen biết rộng", "彼は業界で顔が広い人です。", "Anh ấy là người quen biết rộng trong ngành."),
      W("頭が下がる", "atama ga sagaru · あたまがさがる", "khâm phục, nể phục", "彼女の努力には頭が下がります。", "Tôi khâm phục sự nỗ lực của cô ấy."),
      W("耳が痛い", "mimi ga itai · みみがいたい", "nghe mà thấy chạm tự ái, đúng quá", "先生の指摘は耳が痛い。", "Lời góp ý của thầy làm tôi nghe mà thấy chạm tự ái."),
      W("七転び八起き", "nanakorobi yaoki · ななころびやおき", "ngã bảy lần đứng dậy tám lần", "七転び八起きの精神で挑戦し続けた。", "Tôi tiếp tục thử thách với tinh thần ngã bảy lần đứng dậy tám lần."),
      W("一石二鳥", "isseki nichō · いっせきにちょう", "một mũi tên trúng hai đích", "通勤中の読書は一石二鳥だ。", "Đọc sách trên đường đi làm là một mũi tên trúng hai đích."),
      W("以心伝心", "ishin denshin · いしんでんしん", "tâm đầu ý hợp, không cần nói cũng hiểu", "長年の友人とは以心伝心で通じ合える。", "Với bạn lâu năm thì không cần nói cũng hiểu nhau."),
      W("猿も木から落ちる", "saru mo ki kara ochiru · さるもきからおちる", "thánh cũng có lúc nhầm", "猿も木から落ちると言うから、気にしないで。", "Người ta nói thánh cũng có lúc nhầm, nên đừng bận tâm."),
      W("急がば回れ", "isogaba maware · いそがばまわれ", "đi đường vòng cho chắc, dục tốc bất đạt", "急がば回れで、基本から復習しよう。", "Dục tốc bất đạt, hãy ôn lại từ căn bản."),
      W("臨機応変", "rinki ōhen · りんきおうへん", "tuỳ cơ ứng biến", "状況に応じて臨機応変に対応する。", "Ứng phó tuỳ cơ ứng biến theo tình hình."),
      W("自画自賛", "jiga jisan · じがじさん", "tự khen mình", "自画自賛のようで恥ずかしいが、よくできた。", "Nghe như tự khen nên ngại, nhưng tôi làm khá tốt."),
      W("言い得て妙", "iiete myō · いいえてみょう", "nói thật chí lý", "彼の例えは言い得て妙だった。", "Cách ví von của anh ấy nói thật chí lý."),
      W("水に流す", "mizu ni nagasu · みずにながす", "bỏ qua chuyện cũ", "過去のことは水に流しましょう。", "Hãy bỏ qua chuyện cũ nhé."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: quán ngữ và 〜と言わんばかり / 〜に越したことはない", "Grammar: idioms with 〜と言わんばかり / 〜に越したことはない"),
    body: {
      point: L("Quán ngữ cố định không đổi chữ; kèm 〜に越したことはない (tốt nhất là…) và 〜と言わんばかり (như muốn nói rằng…)", "Fixed idioms do not change; plus 〜に越したことはない (nothing beats…) and 〜と言わんばかり (as if to say…)"),
      rule: L(
        "Quán ngữ và thành ngữ bốn chữ phải dùng nguyên dạng, không thay chữ: 頭が下がる (không nói 頭が下げる). Cách đọc, trợ từ đã cố định. " +
        "〜に越したことはない = \"không gì bằng là…, tốt nhất là…\" (lời khuyên chung): 早いに越したことはない. Đứng trước là thể thường; danh từ và tính từ な bỏ だ: 安全に越したことはない. " +
        "〜と言わんばかり = \"như thể muốn nói rằng…\" (nói về thái độ, vẻ mặt của người khác, thường hàm ý chê): 来るなと言わんばかりの顔.",
        "Idioms and four-character compounds must be used in their fixed form: 頭が下がる (not 頭が下げる). " +
        "〜に越したことはない = \"nothing is better than…, it is best to…\" (general advice): 早いに越したことはない. Use the plain form; nouns and な-adjectives drop だ. " +
        "〜と言わんばかり = \"as if to say…\" (describing someone's attitude, often critical): 来るなと言わんばかりの顔."
      ),
      examples: [
        E("準備は早いに越したことはありません。", "Chuẩn bị thì sớm là tốt nhất."),
        E("健康に越したことはないと、つくづく思う。", "Tôi thấm thía rằng không gì bằng sức khoẻ."),
        E("彼は出て行けと言わんばかりに、ドアを開けた。", "Anh ta mở cửa như muốn nói \"cút đi\"."),
        E("上司は自分が正しいと言わんばかりの態度だった。", "Sếp có thái độ như thể muốn nói mình mới là đúng."),
        E("ボランティアを続ける姿には、本当に頭が下がる。", "Nhìn dáng vẻ cô ấy kiên trì làm tình nguyện, tôi thật sự khâm phục."),
        E("失敗しても、七転び八起きの気持ちで進もう。", "Dù thất bại cũng hãy tiến lên với tinh thần ngã bảy đứng dậy tám."),
      ],
      quiz: [
        fill("安全は大事だ。確認するに___したことはない。", "越", ["越", "超", "勝"], ["Cố định: 〜に越したことはない (chữ 越).", "Fixed phrase: 〜に越したことはない (越)."]),
        mc(["\"顔が広い\" nghĩa là gì?", "What does 顔が広い mean?"], ["Mặt to", "Quen biết rộng", "Hay ngại ngùng"], 1),
        order(["早く", "寝るに", "越したことは", "ない。"]),
        mc(["Câu nào có nghĩa \"như muốn nói rằng đã chán rồi\"?", "Which means \"as if to say they were bored\"?"], ["退屈だと言わんばかりの顔をした。", "退屈だと言うに越したことはない。", "退屈だと言うはずがない。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói chuyện giữa đồng nghiệp", "Listening: a chat between colleagues"),
    body: {
      dialog: [
        D("A", "田中さん、新しい取引先をすぐ紹介してくれたね。", "Anh Tanaka, anh giới thiệu đối tác mới cho tôi nhanh thật đấy."),
        D("B", "ええ、この業界では顔が広い方ですから。", "Vâng, trong ngành này tôi cũng quen biết khá rộng mà."),
        D("A", "さすがだね。ところで、先週の失敗は気にしてる？", "Đúng là có khác. À mà, anh còn bận tâm chuyện thất bại tuần trước không?"),
        D("B", "少しね。でも、七転び八起きと思って頑張りますよ。", "Hơi hơi. Nhưng tôi sẽ cố với tinh thần ngã bảy đứng dậy tám."),
        D("A", "その姿勢には頭が下がるよ。", "Thái độ đó làm tôi thật khâm phục."),
        D("B", "いえいえ。部長は、君のせいだと言わんばかりの顔でしたけどね。", "Đâu có. Nhưng trưởng phòng thì mặt cứ như muốn nói là lỗi của tôi."),
        D("A", "まあ、過去のことは水に流して、次に進もう。", "Thôi, bỏ qua chuyện cũ mà tiến tiếp nào."),
        D("B", "そうですね。準備は早いに越したことはありませんし。", "Vâng. Mà chuẩn bị thì sớm vẫn là tốt nhất."),
      ],
      quiz: [
        mc(["Vì sao B giới thiệu được đối tác nhanh?", "Why could B introduce a partner quickly?"], ["Quen biết rộng trong ngành", "Là trưởng phòng", "Vừa chuyển việc"], 0),
        mc(["B quyết tâm thế nào?", "What is B's attitude?"], ["Bỏ cuộc", "Cố gắng với tinh thần ngã bảy đứng dậy tám", "Đổ lỗi cho người khác"], 1),
        listen("過去のことは水に流して、次に進もう。", ["過去のことは水に流して、次に進もう。", "過去のことは忘れずに、次に進もう。", "未来のことは水に流して、次に進もう。"], 0),
        mc(["Vẻ mặt của trưởng phòng ra sao?", "How did the manager look?"], ["Như muốn nói là lỗi của B", "Mỉm cười", "Không bận tâm"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về thành ngữ", "Talk to the AI teacher: idioms in conversation"),
    body: {
      goal: L("Trò chuyện tự nhiên, chèn ít nhất hai quán ngữ hoặc thành ngữ và dùng 〜に越したことはない.", "Chat naturally, use at least two idioms and 〜に越したことはない."),
      mustUse: ["に越したことはない", "と言わんばかり", "かおがひろい", "あたまがさがる"],
      opener: { t: "最近、頭が下がるような出来事はありましたか。", vi: "Gần đây bạn có chuyện gì làm bạn khâm phục không?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng quán ngữ và 〜に越したことはない", "Uses idioms and 〜に越したことはない correctly"], ["Chọn thành ngữ hợp ngữ cảnh", "Chooses idioms suited to the context"], ["Tự nhiên, trôi chảy", "Natural and fluent"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn có thành ngữ", "Task: write a paragraph with idioms"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một người bạn khâm phục, dùng ít nhất hai quán ngữ hoặc thành ngữ và một câu 〜に越したことはない.", "Write 4 to 5 sentences about someone you admire, using at least two idioms and one 〜に越したことはない sentence."),
      model: { t: "私の先輩は業界で顔が広く、いつも人を助けています。失敗しても七転び八起きの気持ちで挑戦する姿には頭が下がります。何事も準備は早いに越したことはないと、先輩から学びました。", vi: "Đàn anh của tôi quen biết rộng trong ngành và luôn giúp đỡ mọi người. Tôi khâm phục dáng vẻ anh thử thách với tinh thần ngã bảy đứng dậy tám dù có thất bại. Từ anh tôi học được rằng việc gì cũng nên chuẩn bị sớm." },
      rubric: R(["Dùng ít nhất hai quán ngữ đúng dạng", "Uses at least two idioms in correct form"], ["Có câu 〜に越したことはない đúng", "Has a correct 〜に越したことはない sentence"], ["Đoạn văn mạch lạc", "A coherent paragraph"]),
    },
  },
  test: [
    mc(["\"一石二鳥\" nghĩa là gì?", "What does 一石二鳥 mean?"], ["Một việc đạt hai lợi ích", "Hai người một việc", "Đá rơi trúng chim"], 0),
    mc(["\"急がば回れ\" nghĩa là gì?", "What does 急がば回れ mean?"], ["Gấp thì cứ chạy nhanh", "Dục tốc bất đạt, đi vòng cho chắc", "Chờ thì sẽ có"], 1),
    mc(["\"臨機応変\" nghĩa là gì?", "What does 臨機応変 mean?"], ["Tuỳ cơ ứng biến", "Cố chấp", "Sắp đặt trước"], 0),
    mc(["\"耳が痛い\" nghĩa là gì?", "What does 耳が痛い mean?"], ["Đau tai thật", "Nghe lời đúng mà thấy chạm tự ái", "Nghe không rõ"], 1),
    fill("彼女の努力には頭が___。", "下がる", ["下がる", "上がる", "痛い"]),
    fill("準備は早いに___したことはない。", "越", ["越", "超", "勝"]),
    fill("来るなと___ばかりの顔をした。", "言わん", ["言わん", "言う", "言った"], ["〜と言わんばかり: 言う → 言わん + ばかり.", "〜と言わんばかり: 言う becomes 言わん + ばかり."]),
    fill("過去のことは水に___。", "流す", ["流す", "洗う", "消す"]),
    order(["準備は", "早いに", "越したことは", "ない。"]),
    order(["彼の", "例えは", "言い得て", "妙だった。"]),
    listen("猿も木から落ちると言いますよ。", ["猿も木から落ちると言いますよ。", "猿も木に登ると言いますよ。", "犬も木から落ちると言いますよ。"], 0),
    listen("彼は業界で顔が広い。", ["彼は業界で顔が広い。", "彼は業界で顔が痛い。", "彼女は業界で顔が広い。"], 0),
  ],
});
