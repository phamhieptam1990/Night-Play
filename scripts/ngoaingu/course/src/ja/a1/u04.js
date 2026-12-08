/* Chương 4: Giờ giấc và các thứ trong tuần (なんじですか, 〜ようび) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(4, {
  title: L("Giờ giấc và các thứ trong tuần", "Time and days of the week"),
  cando: {
    vi: ["Hỏi và nói giờ (〜じ, 〜じはん)", "Phân biệt buổi sáng và buổi chiều (ごぜん, ごご)", "Nói và hỏi hôm nay, ngày mai là thứ mấy"],
    en: ["I can ask and tell the time (〜じ, 〜じはん)", "I can tell morning from afternoon (ごぜん, ごご)", "I can say and ask what day today and tomorrow are"],
  },
  vocab: {
    title: L("Từ vựng: giờ và thứ", "Vocabulary: time and days"),
    words: [
      { t: "いま", vi: "bây giờ", ipa: "ima · 今", ex: "いまはさんじです。", exVi: "Bây giờ là 3 giờ." },
      { t: "なんじ", vi: "mấy giờ", ipa: "nanji · 何時", ex: "いまはなんじですか。", exVi: "Bây giờ là mấy giờ?" },
      { t: "じ", vi: "giờ (đứng sau số)", ipa: "ji · 時", ex: "いまはごじです。", exVi: "Bây giờ là 5 giờ." },
      { t: "はん", vi: "rưỡi (30 phút)", ipa: "han · 半", ex: "いまはろくじはんです。", exVi: "Bây giờ là 6 giờ rưỡi." },
      { t: "ごぜん", vi: "buổi sáng (trước 12 giờ trưa)", ipa: "gozen · 午前", ex: "ごぜんはちじにがっこうです。", exVi: "8 giờ sáng là giờ đi học." },
      { t: "ごご", vi: "buổi chiều (sau 12 giờ trưa)", ipa: "gogo · 午後", ex: "いまはごごさんじです。", exVi: "Bây giờ là 3 giờ chiều." },
      { t: "きょう", vi: "hôm nay", ipa: "kyō · 今日", ex: "きょうはどようびです。", exVi: "Hôm nay là thứ Bảy." },
      { t: "あした", vi: "ngày mai", ipa: "ashita · 明日", ex: "あしたはにちようびです。", exVi: "Ngày mai là Chủ nhật." },
      { t: "げつようび", vi: "thứ Hai", ipa: "getsuyōbi · 月曜日", ex: "きょうはげつようびです。", exVi: "Hôm nay là thứ Hai." },
      { t: "どようび", vi: "thứ Bảy", ipa: "doyōbi · 土曜日", ex: "あしたはどようびです。", exVi: "Ngày mai là thứ Bảy." },
      { t: "にちようび", vi: "Chủ nhật", ipa: "nichiyōbi · 日曜日", ex: "にちようびはやすみです。", exVi: "Chủ nhật là ngày nghỉ." },
      { t: "なんようび", vi: "thứ mấy", ipa: "nanyōbi · 何曜日", ex: "きょうはなんようびですか。", exVi: "Hôm nay là thứ mấy?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜じです, なんじですか, 〜ようび", "Grammar: ~ji desu, nanji desu ka, ~yōbi"),
    body: {
      point: L("Nói giờ và thứ trong tuần", "Telling the time and the day"),
      rule: L(
        "Giờ = số + じ: さんじ (3 giờ), ごじ (5 giờ). Đặc biệt: 4 giờ = よじ, 7 giờ = しちじ, 9 giờ = くじ. Rưỡi: thêm はん (ろくじはん = 6 giờ rưỡi). " +
        "Sáng/chiều đặt TRƯỚC giờ: ごぜんはちじ, ごごさんじ. Thứ: げつ (Hai), か (Ba), すい (Tư), もく (Năm), きん (Sáu), ど (Bảy), にち (Chủ nhật) + ようび. " +
        "Hỏi: なんじですか (mấy giờ?), なんようびですか (thứ mấy?).",
        "Hour = number + じ: さんじ (3 o'clock), ごじ (5). Special: 4 = よじ, 7 = しちじ, 9 = くじ. Half past: add はん (ろくじはん = 6:30). " +
        "AM/PM goes BEFORE the hour: ごぜんはちじ, ごごさんじ. Days: げつ (Mon), か (Tue), すい (Wed), もく (Thu), きん (Fri), ど (Sat), にち (Sun) + ようび. " +
        "Ask: なんじですか (what time?), なんようびですか (what day?)."
      ),
      examples: [
        { t: "いまはさんじです。", vi: "Bây giờ là 3 giờ." },
        { t: "いまはなんじですか。", vi: "Bây giờ là mấy giờ?" },
        { t: "いまはごぜんはちじはんです。", vi: "Bây giờ là 8 giờ rưỡi sáng." },
        { t: "きょうはげつようびです。", vi: "Hôm nay là thứ Hai." },
        { t: "あしたはなんようびですか。", vi: "Ngày mai là thứ mấy?" },
        { t: "あしたはどようびです。", vi: "Ngày mai là thứ Bảy." },
      ],
      quiz: [
        fill("いまはさん___です。", "じ", ["じ", "さい", "にん"], ["Giờ = số + じ.", "Hour = number + じ."]),
        mc(["\"ごごさんじはん\" là mấy giờ?", "What time is ごごさんじはん?"], ["3 giờ rưỡi chiều", "3 giờ sáng", "8 giờ rưỡi chiều"], 0),
        order(["きょうは", "なんようび", "ですか。"]),
        mc(["\"にちようび\" là thứ mấy?", "Which day is にちようび?"], ["Thứ Bảy", "Chủ nhật", "Thứ Hai"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi giờ và hỏi thứ", "Listening: asking the time and the day"),
    body: {
      dialog: [
        { who: "A", t: "すみません、いまなんじですか。", vi: "Xin lỗi, bây giờ là mấy giờ ạ?" },
        { who: "B", t: "いまはごごさんじはんです。", vi: "Bây giờ là 3 giờ rưỡi chiều." },
        { who: "A", t: "ありがとう。きょうはなんようびですか。", vi: "Cảm ơn. Hôm nay là thứ mấy vậy?" },
        { who: "B", t: "きょうはどようびです。", vi: "Hôm nay là thứ Bảy." },
        { who: "A", t: "じゃあ、あしたはにちようびですね。", vi: "Vậy ngày mai là Chủ nhật nhỉ." },
        { who: "B", t: "はい、あしたはにちようびです。", vi: "Vâng, ngày mai là Chủ nhật." },
        { who: "A", t: "わかりました。ありがとうございます。", vi: "Mình hiểu rồi. Cảm ơn bạn nhiều." },
        { who: "B", t: "どういたしまして。", vi: "Không có gì." },
      ],
      quiz: [
        mc(["Bây giờ là mấy giờ?", "What time is it now?"], ["3 giờ rưỡi chiều", "3 giờ sáng", "5 giờ chiều"], 0),
        mc(["Hôm nay là thứ mấy?", "What day is today?"], ["Thứ Hai", "Thứ Bảy", "Chủ nhật"], 1),
        listen("あしたはにちようびです。", ["あしたはどようびです。", "あしたはにちようびです。", "きょうはにちようびです。"], 1),
        mc(["\"どういたしまして\" dùng khi nào?", "When do you say どういたしまして?"], ["Đáp lại lời cảm ơn", "Khi chào buổi sáng", "Khi tạm biệt"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giờ và thứ", "Talk to the AI teacher: time and days"),
    body: {
      goal: L("Hỏi bây giờ là mấy giờ, hôm nay là thứ mấy, và trả lời câu hỏi giờ của bạn kia.", "Ask what time it is and what day it is, and answer the friend's time question."),
      mustUse: ["いま", "なんじ", "じ", "ようび", "ですか"],
      opener: { t: "こんにちは。すみません、きょうはなんようびですか。", vi: "Xin chào. Xin lỗi, hôm nay là thứ mấy vậy?" },
      persona: "buddy",
      sit: "textmeet",
      rubric: [
        { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
        { k: "sentences", vi: "Nói giờ bằng câu đầy đủ", en: "Tells the time in full sentences" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: hôm nay là thứ mấy?", "Task: what day is it?"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 câu: bây giờ là mấy giờ, hôm nay là thứ mấy, ngày mai là thứ mấy.", "Say 3 sentences: what time it is now, what day it is today and what day it is tomorrow."),
      model: { t: "いまはごごさんじです。きょうはげつようびです。あしたはかようびです。", vi: "Bây giờ là 3 giờ chiều. Hôm nay là thứ Hai. Ngày mai là thứ Ba." },
      rubric: [
        { k: "phrases", vi: "Có giờ (〜じ) và thứ (〜ようび)", en: "Includes a time (〜じ) and a day (〜ようび)" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"なんじですか\" nghĩa là gì?", "What does なんじですか mean?"], ["Mấy giờ?", "Mấy tuổi?", "Ai vậy?"], 0),
    mc(["\"ごぜん\" nghĩa là gì?", "What does ごぜん mean?"], ["Buổi chiều", "Buổi sáng", "Buổi tối"], 1),
    mc(["\"どようび\" là thứ mấy?", "Which day is どようび?"], ["Thứ Hai", "Thứ Bảy", "Chủ nhật"], 1),
    mc(["\"ろくじはん\" là mấy giờ?", "What time is ろくじはん?"], ["6 giờ", "6 giờ rưỡi", "8 giờ"], 1),
    fill("いまはさん___です。", "じ", ["じ", "ふん", "にん"]),
    fill("きょうはなん___ですか。", "ようび", ["ようび", "じ", "さい"]),
    fill("いまは___さんじです。（3 giờ chiều）", "ごご", ["ごぜん", "ごご", "はん"]),
    fill("ろくじ___です。（6 giờ rưỡi）", "はん", ["はん", "じ", "ごご"]),
    order(["いまは", "さんじ", "です。"]),
    order(["きょうは", "なんようび", "ですか。"]),
    listen("いまはろくじです。", ["いまははちじです。", "いまはごじです。", "いまはろくじです。"], 2),
    listen("あしたはどようびです。", ["あしたはどようびです。", "あしたはにちようびです。", "あしたはげつようびです。"], 0),
  ],
});
