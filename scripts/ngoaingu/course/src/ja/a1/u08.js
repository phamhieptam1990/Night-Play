/* Chương 8: Mua sắm và giá tiền (これ/それ/あれ, いくら, 〜えん) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(8, {
  title: L("Mua sắm và giá tiền", "Shopping and prices"),
  cando: {
    vi: ["Chỉ đồ vật bằng これ, それ, あれ", "Hỏi giá bằng いくらですか", "Nói giá tiền và nói rẻ/đắt"],
    en: ["I can point to things with これ, それ, あれ", "I can ask the price with いくらですか", "I can say prices and say cheap/expensive"],
  },
  vocab: {
    title: L("Từ vựng: mua sắm", "Vocabulary: shopping"),
    words: [
      { t: "いくら", vi: "bao nhiêu tiền", ipa: "ikura", ex: "このノートはいくらですか。", exVi: "Quyển vở này bao nhiêu tiền?" },
      { t: "えん", vi: "yên (tiền Nhật)", ipa: "en · 円", ex: "ノートはごひゃくえんです。", exVi: "Quyển vở giá 500 yên." },
      { t: "これ", vi: "cái này", ipa: "kore", ex: "これはノートです。", exVi: "Đây là quyển vở." },
      { t: "それ", vi: "cái đó", ipa: "sore", ex: "それはえんぴつです。", exVi: "Đó là cái bút chì." },
      { t: "あれ", vi: "cái kia (xa)", ipa: "are", ex: "あれはかばんです。", exVi: "Kia là cái cặp." },
      { t: "たかい", vi: "đắt, cao", ipa: "takai · 高い", ex: "このかばんはたかいです。", exVi: "Cái cặp này đắt." },
      { t: "やすい", vi: "rẻ", ipa: "yasui · 安い", ex: "このえんぴつはやすいです。", exVi: "Cái bút chì này rẻ." },
      { t: "ノート", vi: "quyển vở", ipa: "nōto", ex: "ノートをください。", exVi: "Cho mình quyển vở." },
      { t: "えんぴつ", vi: "bút chì", ipa: "enpitsu · 鉛筆", ex: "えんぴつはひゃくえんです。", exVi: "Bút chì giá 100 yên." },
      { t: "かばん", vi: "cặp, túi xách", ipa: "kaban", ex: "かばんはごせんえんです。", exVi: "Cái cặp giá 5000 yên." },
      { t: "ほん", vi: "sách", ipa: "hon · 本", ex: "これはほんです。", exVi: "Đây là quyển sách." },
      { t: "ひゃく", vi: "một trăm (100)", ipa: "hyaku · 百", ex: "えんぴつはひゃくえんです。", exVi: "Bút chì giá 100 yên." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: これ/それ/あれ, いくら, 〜えん", "Grammar: kore/sore/are, ikura, ~en"),
    body: {
      point: L("Chỉ đồ vật và hỏi giá", "Pointing to things and asking the price"),
      rule: L(
        "これ = cái này (gần người nói), それ = cái đó (gần người nghe), あれ = cái kia (xa cả hai). Trước danh từ dùng この, その, あの: このノート (quyển vở này). " +
        "Hỏi giá: N はいくらですか. Trả lời: số + えん: ひゃくえん (100), にひゃくえん (200), ごひゃくえん (500), せんえん (1000), ごせんえん (5000). " +
        "Nói rẻ/đắt: やすい / たかい + です. Số 300, 600, 800 đổi âm (さんびゃく, ろっぴゃく, はっぴゃく).",
        "これ = this (near me), それ = that (near you), あれ = that over there. Before a noun use この, その, あの: このノート. " +
        "Ask the price: N はいくらですか. Answer: number + えん: ひゃくえん (100), にひゃくえん (200), ごひゃくえん (500), せんえん (1,000), ごせんえん (5,000). " +
        "Cheap/expensive: やすい / たかい + です. 300, 600 and 800 change sound (さんびゃく, ろっぴゃく, はっぴゃく)."
      ),
      examples: [
        { t: "これはノートです。", vi: "Đây là quyển vở." },
        { t: "それはえんぴつです。", vi: "Đó là cái bút chì." },
        { t: "このノートはいくらですか。", vi: "Quyển vở này bao nhiêu tiền?" },
        { t: "ごひゃくえんです。", vi: "500 yên." },
        { t: "このかばんはたかいです。", vi: "Cái cặp này đắt." },
        { t: "えんぴつをふたつください。", vi: "Cho mình hai cái bút chì." },
      ],
      quiz: [
        fill("このノートは___ですか。（giá bao nhiêu）", "いくら", ["いくら", "だれ", "どこ"], ["いくら = bao nhiêu tiền.", "いくら = how much."]),
        mc(["\"ごひゃくえん\" là bao nhiêu?", "How much is ごひゃくえん?"], ["50 yên", "500 yên", "5000 yên"], 1),
        mc(["Vật ở xa cả hai người, dùng từ nào?", "Which word is for something far from both people?"], ["これ", "それ", "あれ"], 2),
        order(["このノートは", "いくら", "ですか。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: mua đồ ở cửa hàng", "Listening: buying things at a shop"),
    body: {
      dialog: [
        { who: "A", t: "いらっしゃいませ。", vi: "Xin chào quý khách." },
        { who: "B", t: "すみません、このノートはいくらですか。", vi: "Xin lỗi, quyển vở này bao nhiêu tiền ạ?" },
        { who: "A", t: "ひゃくえんです。", vi: "100 yên ạ." },
        { who: "B", t: "やすいですね。えんぴつもください。", vi: "Rẻ nhỉ. Cho mình cả bút chì nữa." },
        { who: "A", t: "えんぴつもひゃくえんです。", vi: "Bút chì cũng 100 yên." },
        { who: "B", t: "じゃあ、ノートとえんぴつをください。", vi: "Vậy cho mình vở và bút chì." },
        { who: "A", t: "はい、にひゃくえんです。", vi: "Vâng, tổng cộng 200 yên." },
        { who: "B", t: "はい、どうぞ。ありがとう。", vi: "Vâng, của bạn đây. Cảm ơn." },
      ],
      quiz: [
        mc(["Quyển vở giá bao nhiêu?", "How much is the notebook?"], ["100 yên", "200 yên", "500 yên"], 0),
        mc(["Bạn khách mua gì?", "What does the customer buy?"], ["Vở và bút chì", "Cặp và sách", "Chỉ có vở"], 0),
        listen("ノートはひゃくえんです。", ["ノートはごひゃくえんです。", "ノートはひゃくえんです。", "ノートはにひゃくえんです。"], 1),
        mc(["Tổng cộng bao nhiêu tiền?", "How much is the total?"], ["100 yên", "200 yên", "1000 yên"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mua sắm", "Talk to the AI teacher: shopping"),
    body: {
      goal: L("Hỏi giá hai món đồ bằng いくらですか, nói rẻ hay đắt và mua một món bằng をください.", "Ask the price of two items with いくらですか, say cheap or expensive and buy one with をください."),
      mustUse: ["いくら", "これ", "ください", "えん"],
      opener: { t: "いらっしゃいませ。なにをさがしますか。", vi: "Xin chào quý khách. Bạn đang tìm gì ạ?" },
      persona: "shop-clothes",
      sit: "gift",
      rubric: [
        { k: "phrases", vi: "Dùng いくら, これ và をください", en: "Uses いくら, これ and をください" },
        { k: "sentences", vi: "Hỏi và nói giá thành câu đầy đủ", en: "Asks and says prices in full sentences" },
        { k: "fluency", vi: "Phát âm rõ số tiền", en: "Clear pronunciation of prices" },
      ],
    },
  },
  task: {
    title: L("Bài tập: hỏi giá", "Task: ask the price"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: hỏi giá cái cặp, nói giá (5000 yên), nói đắt, rồi mua quyển vở.", "Say 3 to 4 sentences: ask the price of the bag, say the price (5,000 yen), say it is expensive, then buy a notebook."),
      model: { t: "すみません、このかばんはいくらですか。ごせんえんです。たかいですね。ノートをください。", vi: "Xin lỗi, cái cặp này bao nhiêu tiền? 5000 yên. Đắt nhỉ. Cho mình quyển vở." },
      rubric: [
        { k: "phrases", vi: "Có いくら, えん và をください", en: "Includes いくら, えん and をください" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"いくら\" nghĩa là gì?", "What does いくら mean?"], ["Bao nhiêu tiền", "Ở đâu", "Mấy giờ"], 0),
    mc(["\"たかい\" (nói về giá) nghĩa là gì?", "What does たかい mean (about a price)?"], ["Rẻ", "Đắt", "Ngon"], 1),
    mc(["\"ごひゃくえん\" là bao nhiêu?", "How much is ごひゃくえん?"], ["50 yên", "500 yên", "5000 yên"], 1),
    mc(["\"あれ\" nghĩa là gì?", "What does あれ mean?"], ["Cái này", "Cái đó", "Cái kia (xa)"], 2),
    fill("これ___ノートです。", "は", ["は", "を", "で"]),
    fill("このノートは___ですか。", "いくら", ["いくら", "だれ", "どこ"]),
    fill("ノートはひゃく___です。", "えん", ["えん", "さい", "じ"]),
    fill("このかばんは___です。（đắt）", "たかい", ["たかい", "やすい", "おいしい"]),
    order(["これは", "ノート", "です。"]),
    order(["えんぴつを", "ください。"]),
    listen("ごひゃくえんです。", ["ひゃくえんです。", "にひゃくえんです。", "ごひゃくえんです。"], 2),
    listen("あれはかばんです。", ["これはかばんです。", "あれはかばんです。", "あれはほんです。"], 1),
  ],
});
