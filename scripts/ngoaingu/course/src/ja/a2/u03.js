/* Chương 3: Sức khoẻ và đi khám bệnh (Vてもいいですか / Vてはいけません) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(3, {
  title: L("Sức khoẻ và đi khám bệnh", "Health and visiting the doctor"),
  cando: {
    vi: ["Nói mình đau ở đâu", "Xin phép bằng 〜てもいいですか", "Hiểu lời dặn không được làm gì (〜てはいけません)"],
    en: ["I can say where it hurts", "I can ask permission with 〜てもいいですか", "I can understand prohibitions (〜てはいけません)"],
  },
  vocab: {
    title: L("Từ vựng: cơ thể và bệnh viện", "Vocabulary: the body and the hospital"),
    words: [
      { t: "びょういん", vi: "bệnh viện", ipa: "byōin · 病院", ex: "きょうびょういんにいきます。", exVi: "Hôm nay mình đi bệnh viện." },
      { t: "いしゃ", vi: "bác sĩ", ipa: "isha · 医者", ex: "いしゃはやさしいです。", exVi: "Bác sĩ hiền lắm." },
      { t: "くすり", vi: "thuốc", ipa: "kusuri · 薬", ex: "くすりをのみます。", exVi: "Mình uống thuốc." },
      { t: "ねつ", vi: "sốt, nhiệt độ cơ thể", ipa: "netsu · 熱", ex: "ねつがあります。", exVi: "Mình bị sốt." },
      { t: "あたま", vi: "đầu", ipa: "atama · 頭", ex: "あたまがいたいです。", exVi: "Mình đau đầu." },
      { t: "おなか", vi: "bụng", ipa: "onaka", ex: "おなかがすきました。", exVi: "Mình đói bụng rồi." },
      { t: "のど", vi: "cổ họng", ipa: "nodo · 喉", ex: "のどがかわきました。", exVi: "Mình khát nước." },
      { t: "かぜ", vi: "cảm cúm", ipa: "kaze · 風邪", ex: "かぜをひきました。", exVi: "Mình bị cảm rồi." },
      { t: "いたい", vi: "đau", ipa: "itai · 痛い", ex: "はがいたいです。", exVi: "Mình đau răng." },
      { t: "だいじょうぶ", vi: "ổn, không sao", ipa: "daijōbu · 大丈夫", ex: "だいじょうぶですか。", exVi: "Bạn có sao không?" },
      { t: "やすみます", vi: "nghỉ, nghỉ ngơi", ipa: "yasumimasu · 休みます", ex: "きょうはがっこうをやすみます。", exVi: "Hôm nay mình nghỉ học." },
      { t: "はいります", vi: "vào; tắm (bồn)", ipa: "hairimasu · 入ります", ex: "おふろにはいります。", exVi: "Mình đi tắm bồn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜てもいいですか / 〜てはいけません", "Grammar: 〜temo ii desu ka / 〜te wa ikemasen"),
    body: {
      point: L("Xin phép và nói điều không được làm", "Asking permission and saying what is not allowed"),
      rule: L(
        "Dạng て + もいいですか = \"... có được không?\". Trả lời đồng ý: はい、いいですよ。Từ chối: いいえ、いけません (không được). " +
        "Dạng て + はいけません = \"không được ...\" (lời cấm). Ví dụ: ここですわってもいいですか。 → はい、いいですよ。 ここでたべてはいけません。",
        "て-form + もいいですか = \"May I ...?\". Agree: はい、いいですよ。Refuse: いいえ、いけません (you may not). " +
        "て-form + はいけません = \"you must not ...\". Example: ここですわってもいいですか。→ はい、いいですよ。 ここでたべてはいけません。"
      ),
      examples: [
        { t: "ここにすわってもいいですか。", vi: "Mình ngồi ở đây có được không?" },
        { t: "はい、いいですよ。", vi: "Vâng, được chứ." },
        { t: "あたまがいたいです。やすんでもいいですか。", vi: "Em đau đầu. Em nghỉ có được không ạ?" },
        { t: "ここでたべてはいけません。", vi: "Không được ăn ở đây." },
        { t: "おふろにはいってはいけません。", vi: "Không được tắm bồn." },
        { t: "いいえ、いけません。", vi: "Không, không được." },
      ],
      quiz: [
        fill("ここにすわって___いいですか。", "も", ["も", "は", "を"], ["〜てもいいですか dùng も.", "〜てもいいですか uses も."]),
        fill("ここでたべて___いけません。", "は", ["は", "も", "が"], ["〜てはいけません là lời cấm.", "〜てはいけません is a prohibition."]),
        mc(["Xin hỏi \"Em nghỉ có được không?\" thì nói gì?", "How do you ask \"May I rest?\""], ["やすんでもいいですか。", "やすんでください。", "やすんではいけません。"], 0),
        mc(["\"〜てはいけません\" nghĩa là gì?", "What does 〜てはいけません mean?"], ["Không được làm", "Có thể làm", "Hãy làm"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở phòng khám", "Listening: at the clinic"),
    body: {
      dialog: [
        { who: "A", t: "どうしましたか。", vi: "Em bị làm sao thế?" },
        { who: "B", t: "あたまがいたいです。ねつもあります。", vi: "Em đau đầu. Em cũng bị sốt." },
        { who: "A", t: "かぜですね。くすりをのんでください。", vi: "Là cảm rồi. Hãy uống thuốc." },
        { who: "B", t: "せんせい、あしたがっこうにいってもいいですか。", vi: "Bác sĩ ơi, ngày mai em đi học có được không ạ?" },
        { who: "A", t: "いいえ、いってはいけません。いえでやすんでください。", vi: "Không, không được đi. Hãy nghỉ ở nhà." },
        { who: "B", t: "おふろにはいってもいいですか。", vi: "Em tắm bồn có được không ạ?" },
        { who: "A", t: "きょうははいってはいけません。", vi: "Hôm nay thì không được tắm." },
        { who: "B", t: "わかりました。ありがとうございました。", vi: "Em hiểu rồi ạ. Em cảm ơn bác sĩ." },
      ],
      quiz: [
        mc(["Bạn nhỏ bị sao?", "What is wrong with the child?"], ["Đau đầu và sốt", "Đau bụng", "Đau răng"], 0),
        mc(["Ngày mai đi học được không?", "Can the child go to school tomorrow?"], ["Được", "Không được", "Chỉ buổi sáng"], 1),
        listen("おふろにはいってもいいですか。", ["おふろにはいってもいいですか。", "おふろにはいってはいけません。", "くすりをのんでください。"], 0),
        mc(["Hôm nay tắm bồn được không?", "Can the child take a bath today?"], ["Được", "Không được", "Được nếu hết sốt"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: ở phòng y tế", "Talk to the AI teacher: at the school nurse"),
    body: {
      goal: L("Nói mình đau ở đâu và xin phép nghỉ hoặc làm việc gì đó bằng 〜てもいいですか.", "Say where it hurts and ask permission with 〜てもいいですか."),
      mustUse: ["いたい", "てもいいですか", "やすんで", "ねつ"],
      opener: { t: "どうしましたか。かおがあおいですね。", vi: "Em bị làm sao thế? Mặt em xanh quá." },
      persona: "buddy",
      sit: "doctor",
      rubric: [
        { k: "phrases", vi: "Nói được chỗ đau và triệu chứng", en: "Says where it hurts and the symptoms" },
        { k: "sentences", vi: "Dùng đúng 〜てもいいですか", en: "Uses 〜てもいいですか correctly" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: ở phòng y tế", "Task: at the school nurse"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em đau ở đâu, em có sốt không, và xin phép nghỉ học.", "Say 3 to 4 sentences: where it hurts, whether you have a fever, and ask to take a day off."),
      model: { t: "あたまがいたいです。ねつもあります。きょうはやすんでもいいですか。", vi: "Em đau đầu. Em cũng bị sốt. Hôm nay em nghỉ có được không ạ?" },
      rubric: [
        { k: "phrases", vi: "Nói chỗ đau và xin phép", en: "Says where it hurts and asks permission" },
        { k: "sentences", vi: "Dùng đúng 〜てもいいですか", en: "Uses 〜てもいいですか correctly" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"くすり\" nghĩa là gì?", "What does くすり mean?"], ["Thuốc", "Bác sĩ", "Bệnh viện"], 0),
    mc(["\"ねつ\" nghĩa là gì?", "What does ねつ mean?"], ["Cảm cúm", "Sốt", "Cổ họng"], 1),
    mc(["Muốn nói \"Mình đau bụng\", chọn câu nào?", "Which sentence means \"My stomach hurts\"?"], ["おなかがいたいです。", "あたまがいたいです。", "のどがいたいです。"], 0),
    mc(["\"〜てはいけません\" là gì?", "What is 〜てはいけません?"], ["Xin phép", "Lời cấm", "Lời mời"], 1),
    fill("ここにすわって___いいですか。", "も", ["も", "は", "か"]),
    fill("ここでたべて___いけません。", "は", ["は", "も", "を"]),
    fill("やすん___もいいですか。", "で", ["で", "て", "った"]),
    fill("あたま___いたいです。", "が", ["が", "を", "に"]),
    order(["やすんでも", "いいですか。"]),
    order(["ここで", "たべては", "いけません。"]),
    listen("あたまがいたいです。", ["あたまがいたいです。", "おなかがいたいです。", "のどがいたいです。"], 0),
    listen("くすりをのんでください。", ["くすりをのんでください。", "やすんでください。", "いえでまってください。"], 0),
  ],
});
