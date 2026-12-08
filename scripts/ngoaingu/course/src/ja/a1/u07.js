/* Chương 7: Địa điểm và hỏi đường (どこ, に・で, があります) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(7, {
  title: L("Địa điểm và hỏi đường", "Places and directions"),
  cando: {
    vi: ["Hỏi một nơi ở đâu (どこですか)", "Chỉ đường đơn giản: thẳng, phải, trái", "Phân biệt に (có ở đâu) và で (làm gì ở đâu)"],
    en: ["I can ask where a place is (どこですか)", "I can give simple directions: straight, right, left", "I can tell に (exists at) from で (does something at)"],
  },
  vocab: {
    title: L("Từ vựng: nơi chốn và phương hướng", "Vocabulary: places and directions"),
    words: [
      { t: "どこ", vi: "ở đâu", ipa: "doko", ex: "えきはどこですか。", exVi: "Nhà ga ở đâu vậy?" },
      { t: "ここ", vi: "ở đây", ipa: "koko", ex: "ここはこうえんです。", exVi: "Đây là công viên." },
      { t: "あそこ", vi: "ở đằng kia", ipa: "asoko", ex: "あそこにスーパーがあります。", exVi: "Đằng kia có siêu thị." },
      { t: "えき", vi: "nhà ga", ipa: "eki · 駅", ex: "えきはあそこです。", exVi: "Nhà ga ở đằng kia." },
      { t: "こうえん", vi: "công viên", ipa: "kōen · 公園", ex: "こうえんであそびます。", exVi: "Mình chơi ở công viên." },
      { t: "スーパー", vi: "siêu thị", ipa: "sūpā", ex: "スーパーはどこですか。", exVi: "Siêu thị ở đâu vậy?" },
      { t: "としょかん", vi: "thư viện", ipa: "toshokan · 図書館", ex: "としょかんでべんきょうします。", exVi: "Mình học ở thư viện." },
      { t: "みぎ", vi: "bên phải", ipa: "migi · 右", ex: "えきはみぎです。", exVi: "Nhà ga ở bên phải." },
      { t: "ひだり", vi: "bên trái", ipa: "hidari · 左", ex: "スーパーはひだりです。", exVi: "Siêu thị ở bên trái." },
      { t: "まっすぐ", vi: "thẳng", ipa: "massugu", ex: "まっすぐいきます。", exVi: "Mình đi thẳng." },
      { t: "あります", vi: "có (đồ vật, nơi chốn)", ipa: "arimasu · あります", ex: "ここにこうえんがあります。", exVi: "Ở đây có công viên." },
      { t: "あるきます", vi: "đi bộ", ipa: "arukimasu · 歩きます", ex: "こうえんをあるきます。", exVi: "Mình đi bộ trong công viên." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: どこ, に/で, があります", "Grammar: doko, ni/de, ga arimasu"),
    body: {
      point: L("Hỏi nơi chốn; に và で", "Asking about places; に and で"),
      rule: L(
        "Hỏi nơi chốn: N はどこですか. Trả lời: N は ここ/あそこ/みぎ/ひだり です. Có cái gì ở đâu: Nơi chốn に N が あります (ここにこうえんがあります). " +
        "Làm gì ở đâu: Nơi chốn で + động từ (こうえんであそびます). Nhớ: に = nơi có/đích đến, で = nơi diễn ra hành động.",
        "Ask about a place: N はどこですか. Answer: N は ここ/あそこ/みぎ/ひだり です. Something exists somewhere: place に N が あります (ここにこうえんがあります). " +
        "Doing something somewhere: place で + verb (こうえんであそびます). Remember: に = where something is/goes, で = where an action happens."
      ),
      examples: [
        { t: "えきはどこですか。", vi: "Nhà ga ở đâu vậy?" },
        { t: "えきはあそこです。", vi: "Nhà ga ở đằng kia." },
        { t: "ここにこうえんがあります。", vi: "Ở đây có công viên." },
        { t: "こうえんであそびます。", vi: "Mình chơi ở công viên." },
        { t: "としょかんでべんきょうします。", vi: "Mình học ở thư viện." },
        { t: "スーパーはみぎです。", vi: "Siêu thị ở bên phải." },
      ],
      quiz: [
        fill("こうえん___あそびます。", "で", ["で", "を", "は"], ["Nơi diễn ra hành động dùng で.", "The place where an action happens takes で."]),
        mc(["Muốn hỏi nhà ga ở đâu, nói gì?", "How do you ask where the station is?"], ["えきはどこですか。", "えきはだれですか。", "えきはなんさいですか。"], 0),
        fill("ここにスーパー___あります。", "が", ["が", "で", "を"], ["Có cái gì: が + あります.", "There is something: が + あります."]),
        order(["えきは", "あそこ", "です。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi đường", "Listening: asking the way"),
    body: {
      dialog: [
        { who: "A", t: "すみません、えきはどこですか。", vi: "Xin lỗi, nhà ga ở đâu vậy ạ?" },
        { who: "B", t: "えきはあそこです。まっすぐいきます。", vi: "Nhà ga ở đằng kia. Bạn đi thẳng." },
        { who: "A", t: "まっすぐですね。", vi: "Đi thẳng đúng không ạ." },
        { who: "B", t: "はい。そして、みぎです。", vi: "Vâng. Rồi ở bên phải." },
        { who: "A", t: "スーパーはどこですか。", vi: "Còn siêu thị thì ở đâu ạ?" },
        { who: "B", t: "スーパーはひだりです。", vi: "Siêu thị ở bên trái." },
        { who: "A", t: "ありがとうございます。", vi: "Cảm ơn bạn nhiều." },
        { who: "B", t: "どういたしまして。", vi: "Không có gì." },
      ],
      quiz: [
        mc(["Đến nhà ga phải đi thế nào trước?", "How do you start going to the station?"], ["Đi thẳng", "Rẽ trái", "Đi bộ về nhà"], 0),
        mc(["Siêu thị ở đâu?", "Where is the supermarket?"], ["Bên phải", "Bên trái", "Đằng kia"], 1),
        listen("スーパーはひだりです。", ["スーパーはみぎです。", "スーパーはひだりです。", "えきはひだりです。"], 1),
        mc(["Nhà ga ở phía nào sau khi đi thẳng?", "Where is the station after going straight?"], ["Bên phải", "Bên trái", "Ngay đây"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi đường", "Talk to the AI teacher: asking the way"),
    body: {
      goal: L("Hỏi một nơi ở đâu, nghe chỉ đường (thẳng, phải, trái) và nói em làm gì ở đó bằng で.", "Ask where a place is, follow directions (straight, right, left) and say what you do there with で."),
      mustUse: ["どこ", "まっすぐ", "みぎ", "ひだり", "あります"],
      opener: { t: "こんにちは。どこにいきますか。", vi: "Xin chào. Bạn đang đi đâu vậy?" },
      persona: "ask-way",
      sit: "walk",
      rubric: [
        { k: "phrases", vi: "Dùng どこ và từ chỉ phương hướng", en: "Uses どこ and direction words" },
        { k: "sentences", vi: "Hỏi và trả lời thành câu đầy đủ", en: "Asks and answers in full sentences" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: chỉ đường", "Task: give directions"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 câu: hỏi thư viện ở đâu, nói ở đây có công viên, nói siêu thị ở bên phải.", "Say 3 sentences: ask where the library is, say there is a park here and say the supermarket is on the right."),
      model: { t: "すみません、としょかんはどこですか。ここにこうえんがあります。スーパーはみぎです。", vi: "Xin lỗi, thư viện ở đâu ạ? Ở đây có công viên. Siêu thị ở bên phải." },
      rubric: [
        { k: "phrases", vi: "Có どこ, があります và phương hướng", en: "Includes どこ, があります and a direction" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"どこ\" nghĩa là gì?", "What does どこ mean?"], ["Ở đâu", "Ai", "Mấy giờ"], 0),
    mc(["\"みぎ\" nghĩa là gì?", "What does みぎ mean?"], ["Bên trái", "Bên phải", "Thẳng"], 1),
    mc(["\"あそこ\" nghĩa là gì?", "What does あそこ mean?"], ["Ở đây", "Đằng kia", "Bên phải"], 1),
    mc(["Muốn hỏi thư viện ở đâu, nói gì?", "How do you ask where the library is?"], ["としょかんはどこですか。", "としょかんはだれですか。", "としょかんはいちです。"], 0),
    fill("えきは___ですか。", "どこ", ["どこ", "だれ", "なんさい"]),
    fill("こうえん___あそびます。", "で", ["で", "が", "か"]),
    fill("ここにスーパー___あります。", "が", ["が", "で", "を"]),
    fill("スーパーは___です。（bên trái）", "ひだり", ["みぎ", "ひだり", "まっすぐ"]),
    order(["えきは", "あそこ", "です。"]),
    order(["スーパーは", "どこ", "ですか。"]),
    listen("えきはあそこです。", ["えきはあそこです。", "えきはここです。", "えきはどこですか。"], 0),
    listen("こうえんであそびます。", ["としょかんであそびます。", "こうえんにいきます。", "こうえんであそびます。"], 2),
  ],
});
