/* JLPT N5 1: 文字・語彙 (đọc chữ Hán, chọn từ, đếm vật) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("../prep/j");
module.exports = unit(1, {
  title: L("N5 文字・語彙: đọc chữ Hán và đếm vật", "N5 Characters & Vocabulary: kanji readings and counters"),
  cando: {
    vi: ["Đọc đúng cách đọc kana của các từ chữ Hán N5 thường gặp", "Chọn đúng từ hợp ngữ cảnh trong câu", "Dùng đúng đơn vị đếm 人・本・枚・冊・台"],
    en: ["I can read common N5 kanji words in kana", "I can pick the word that fits a sentence", "I can use the counters 人, 本, 枚, 冊 and 台 correctly"],
  },
  vocab: {
    title: L("Từ vựng: từ chữ Hán N5", "Vocabulary: N5 kanji words"),
    words: [
      W("電話", "denwa · でんわ", "điện thoại, cuộc gọi", "友だちに電話をかけます。", "Mình gọi điện cho bạn."),
      W("食堂", "shokudō · しょくどう", "nhà ăn, quán ăn", "学校の食堂でひるごはんを食べます。", "Mình ăn trưa ở nhà ăn của trường."),
      W("会社員", "kaishain · かいしゃいん", "nhân viên công ty", "父は会社員です。", "Bố mình là nhân viên công ty."),
      W("病気", "byōki · びょうき", "bệnh, ốm", "病気で学校を休みました。", "Mình nghỉ học vì ốm."),
      W("質問", "shitsumon · しつもん", "câu hỏi", "先生に質問があります。", "Mình có câu hỏi cho thầy cô."),
      W("辞書", "jisho · じしょ", "từ điển", "辞書でことばを調べます。", "Mình tra từ trong từ điển."),
      W("牛乳", "gyūnyū · ぎゅうにゅう", "sữa bò", "毎朝、牛乳をのみます。", "Sáng nào mình cũng uống sữa."),
      W("切手", "kitte · きって", "tem thư", "手紙に切手をはります。", "Mình dán tem lên thư."),
      W("地図", "chizu · ちず", "bản đồ", "地図を見て駅へ行きます。", "Mình xem bản đồ rồi đi đến ga."),
      W("時計", "tokei · とけい", "đồng hồ", "新しい時計を買いました。", "Mình đã mua một chiếc đồng hồ mới."),
    ],
  },
  grammar: {
    title: L("Cấu trúc: đơn vị đếm", "Structure: counters"),
    body: {
      point: L("Đếm người và vật bằng số + đơn vị đếm", "Counting people and things with number + counter"),
      rule: L(
        "Câu hỏi 文字・語彙 hay hỏi cách đọc số đếm. 人: 一人 (ひとり), 二人 (ふたり), 三人 (さんにん). 本 (vật dài như bút, chai): 一本 (いっぽん), 二本 (にほん), 三本 (さんぼん). 枚 (vật mỏng như giấy, áo): 一枚 (いちまい). 冊 (sách, vở): 一冊 (いっさつ). 台 (máy móc, xe): 一台 (いちだい). Số đếm đứng sau danh từ + trợ từ: 本を二冊買います。",
        "Vocabulary questions often ask how to read a counter. 人: 一人 (ひとり), 二人 (ふたり), 三人 (さんにん). 本 (long thin things such as pens or bottles): 一本 (いっぽん), 二本 (にほん), 三本 (さんぼん). 枚 (flat things such as paper or shirts): 一枚 (いちまい). 冊 (books, notebooks): 一冊 (いっさつ). 台 (machines, vehicles): 一台 (いちだい). The counter goes after the noun and particle: 本を二冊買います。"),
      examples: [
        E("きょうしつに学生が三人います。", "Trong lớp có ba học sinh."),
        E("ペンを二本かしてください。", "Cho mình mượn hai cây bút."),
        E("紙を五枚ください。", "Cho mình năm tờ giấy."),
        E("図書館で本を三冊かりました。", "Mình đã mượn ba quyển sách ở thư viện."),
        E("うちにテレビが一台あります。", "Nhà mình có một cái ti vi."),
      ],
      quiz: [
        mc(["「三本」の読み方はどれ? (cách đọc đúng)", "Which is the correct reading of 「三本」?"], ["さんぼん", "さんほん", "みほん"], 0),
        fill("本を二___かりました。(sách)", "冊", ["冊", "枚", "台"]),
        mc(["Đơn vị đếm nào dùng cho giấy?", "Which counter is used for paper?"], ["枚", "冊", "台"], 0),
        order(["コーヒーを", "二杯", "ください。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: mua đồ ở cửa hàng nhỏ", "Listening: shopping at a small shop"),
    body: {
      dialog: [
        D("A", "いらっしゃいませ。", "Xin chào quý khách."),
        D("B", "すみません、切手を五枚ください。", "Cho tôi năm con tem ạ."),
        D("A", "はい。ほかにありますか。", "Vâng. Quý khách cần gì nữa không?"),
        D("B", "ノートを二冊と、ペンを三本ください。", "Cho tôi hai quyển vở và ba cây bút."),
        D("A", "ペンは赤と青があります。どちらにしますか。", "Bút có màu đỏ và xanh, quý khách lấy màu nào?"),
        D("B", "青を三本おねがいします。", "Cho tôi ba cây màu xanh."),
        D("A", "ぜんぶで八百円です。", "Tổng cộng là 800 yên."),
        D("B", "はい、どうぞ。", "Vâng, của bạn đây."),
      ],
      quiz: [
        mc(["Người khách mua mấy con tem?", "How many stamps does the customer buy?"], ["3 con", "5 con", "8 con"], 1),
        mc(["Người khách mua mấy quyển vở?", "How many notebooks?"], ["2 quyển", "3 quyển", "5 quyển"], 0),
        mc(["Bút người khách lấy màu gì?", "What colour are the pens?"], ["Đỏ", "Xanh", "Đen"], 1),
        listen("ぜんぶで八百円です。", ["ぜんぶで八百円です。", "ぜんぶで六百円です。", "ぜんぶで九百円です。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mua đồ", "Talk to the AI teacher: buying things"),
    body: {
      goal: L("Mua vài món ở cửa hàng, nói rõ số lượng bằng đơn vị đếm đúng.", "Buy a few things at a shop, stating each quantity with the right counter."),
      mustUse: ["ください", "さつ", "ほん", "まい"],
      opener: { t: "いらっしゃいませ。何をさがしていますか。", vi: "Xin chào quý khách. Quý khách đang tìm gì ạ?" },
      persona: "buddy",
      sit: "gift",
      rubric: R(["Dùng đúng đơn vị đếm (冊・本・枚)", "Uses the right counters (冊, 本, 枚)"], ["Câu trọn vẹn: món đồ + số lượng + ください", "Complete sentences: item + quantity + ください"], ["Nói rõ, lịch sự", "Clear, polite speech"]),
    },
  },
  task: {
    title: L("Bài tập: mua đồ dùng học tập", "Task: buying school supplies"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 câu: bạn muốn mua gì ở cửa hàng, mỗi món bao nhiêu (dùng ít nhất hai đơn vị đếm khác nhau).", "Say 3 sentences: what you want to buy and how many of each (use at least two different counters)."),
      model: { t: "ノートを三冊ください。ペンを二本ください。切手も五枚おねがいします。", vi: "Cho mình ba quyển vở. Cho mình hai cây bút. Và năm con tem nữa." },
      rubric: R(["Dùng ít nhất hai đơn vị đếm", "Uses at least two counters"], ["Đọc đúng cách đọc số đếm (三本=さんぼん)", "Reads counters correctly (三本 = さんぼん)"], ["Nói tự tin, rõ ràng", "Confident, clear speech"]),
    },
  },
  test: [
    mc(["「食堂」の読み方は？ (cách đọc)", "How do you read 「食堂」?"], ["しょくどう", "しょくとう", "じきどう"], 0),
    mc(["「質問」の読み方は？ (cách đọc)", "How do you read 「質問」?"], ["しつもん", "しちもん", "ひつもん"], 0),
    mc(["「牛乳」の読み方は？ (cách đọc)", "How do you read 「牛乳」?"], ["ぎゅうにゅう", "ぎゅうにゅ", "ぎゅにゅう"], 0),
    mc(["「___でことばを調べます」。Từ nào hợp?", "Which word fits 「___でことばを調べます」?"], ["辞書", "切手", "牛乳"], 0),
    mc(["「手紙に___をはります」。Từ nào hợp?", "Which word fits 「手紙に___をはります」?"], ["時計", "切手", "地図"], 1),
    fill("きのう、友だちに___をかけました。(gọi điện)", "電話", ["電話", "地図", "病気"]),
    fill("ペンを三___かりました。", "本", ["本", "枚", "冊"]),
    fill("紙を四___ください。", "枚", ["枚", "台", "人"]),
    order(["えんぴつを", "二本", "かしてください。"]),
    order(["この", "地図を", "見てください。"]),
    listen("先生に質問があります。", ["先生に質問があります。", "先生に電話があります。", "友だちに質問があります。"], 0),
    listen("父は会社員です。", ["父は会社員です。", "父は先生です。", "母は会社員です。"], 0),
  ],
});
