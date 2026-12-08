"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Nhật A1 (≈ JLPT N5 đầu). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống en-a1.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang A1.
   Văn bản tiếng Nhật viết bằng kana (không dấu cách), khớp từ vựng 10 chương scripts/ngoaingu/course/src/ja/a1. Đáp án đọc/nghe dùng số, giờ hoặc tiếng Việt cho dễ hiểu.
   Đúng/sai dùng 〇 (đúng) và × (sai). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["〇", "×"];
const QL = L("Nghe rồi chọn đáp án đúng.", "Listen and choose the correct answer.");
const TFQ = (vi, en) => L("Đúng (〇) hay sai (×): " + vi, "True (〇) or false (×): " + en);

const listening = [
  mc("l01", L("Người nói tên là gì?", "What is the speaker's name?"), ["ラン", "ゆき", "けん"], 0, { tts: "はじめまして。わたしはランです。がくせいです。" }),
  mc("l02", L("Người nói mấy tuổi?", "How old is the speaker?"), ["7", "9", "6"], 1, { tts: "わたしはきゅうさいです。ともだちはななさいです。" }),
  mc("l03", L("Người nói mấy tuổi?", "How old is the speaker?"), ["7", "5", "6"], 2, { tts: "わたしはろくさいです。ともだちはななさいです。" }),
  mc("l04", L("Người nói là ai?", "Who is the speaker?"), ["Giáo viên", "Học sinh", "Bạn của giáo viên"], 0, { tts: "わたしはせんせいです。がくせいじゃありません。" }),
  mc("l05", L("Gia đình có mấy người?", "How many people are in the family?"), ["3", "5", "4"], 1, { tts: "かぞくはごにんです。おとうさんとおかあさんとおにいさんといもうととわたしです。" }),
  mc("l06", L("Bố làm nghề gì?", "What is the father?"), ["Học sinh", "Bác sĩ", "Giáo viên"], 2, { tts: "わたしのおとうさんはせんせいです。おかあさんもせんせいです。" }),
  mc("l07", L("Bây giờ là mấy giờ?", "What time is it now?"), ["3:00", "6:00", "5:00"], 0, { tts: "いまはさんじです。" }),
  mc("l08", L("Bây giờ là mấy giờ?", "What time is it now?"), ["7:00", "8:30", "8:00"], 1, { tts: "いまはごぜんはちじはんです。" }),
  mc("l09", L("Hôm nay là thứ mấy?", "What day is it today?"), ["Chủ nhật", "Thứ Bảy", "Thứ Hai"], 2, { tts: "きょうはげつようびです。" }),
  mc("l10", L("Ngày mai là thứ mấy?", "What day is it tomorrow?"), ["Chủ nhật", "Thứ Bảy", "Thứ Hai"], 0, { tts: "あしたはにちようびです。" }),
  mc("l11", L("Người nói thức dậy lúc mấy giờ?", "What time does the speaker get up?"), ["5:00", "6:00", "7:00"], 1, { tts: "まいにちろくじにおきます。" }),
  mc("l12", L("Người nói đi học lúc mấy giờ?", "What time does the speaker go to school?"), ["7:00", "9:00", "8:00"], 2, { tts: "はちじにがっこうにいきます。" }),
  mc("l13", L("Người nói đi ngủ lúc mấy giờ?", "What time does the speaker go to bed?"), ["9:00", "10:00", "8:00"], 0, { tts: "よるくじにねます。" }),
  mc("l14", L("Hôm qua người nói đã làm gì?", "What did the speaker do yesterday?"), ["Đi học", "Xem tivi", "Học bài"], 1, { tts: "きのうはテレビをみました。" }),
  mc("l15", L("Người nói gọi món gì?", "What does the speaker order?"), ["Cá và trà", "Bánh mì và nước", "Cơm và cá"], 2, { tts: "ごはんとさかなをください。" }),
  mc("l16", L("Người nói muốn uống gì?", "What does the speaker want to drink?"), ["Trà", "Nước", "Không uống gì"], 0, { tts: "おちゃをひとつください。" }),
  mc("l17", L("Món ăn thế nào?", "How is the food?"), ["Đắt", "Ngon", "Rẻ"], 1, { tts: "このさかなはとてもおいしいです。" }),
  mc("l18", L("Nhà ga ở đâu?", "Where is the station?"), ["Bên trái", "Bên phải", "Đằng kia"], 2, { tts: "えきはあそこです。" }),
  mc("l19", L("Siêu thị ở đâu?", "Where is the supermarket?"), ["Bên trái", "Bên phải", "Đằng kia"], 0, { tts: "スーパーはひだりです。" }),
  mc("l20", L("Người nói chơi ở đâu?", "Where does the speaker play?"), ["Thư viện", "Công viên", "Nhà ga"], 1, { tts: "こうえんであそびます。" }),
  mc("l21", L("Quyển vở giá bao nhiêu?", "How much is the notebook?"), ["500 yên", "200 yên", "100 yên"], 2, { tts: "このノートはひゃくえんです。" }),
  mc("l22", L("Cái cặp thế nào?", "How is the bag?"), ["Đắt", "Rẻ", "Ngon"], 0, { tts: "このかばんはたかいです。" }),
  mc("l23", L("Người nói thích gì?", "What does the speaker like?"), ["Chó", "Mèo", "Bóng đá"], 1, { tts: "わたしはねこがすきです。" }),
  mc("l24", L("Cuối tuần người nói muốn làm gì?", "What does the speaker want to do this weekend?"), ["Xem phim", "Đi mua sắm", "Đi biển"], 2, { tts: "しゅうまつ、うみにいきたいです。" }),
];

const T_LAN = "はじめまして。わたしはランです。きゅうさいです。がくせいです。かぞくはよにんです。";
const T_FAM = "わたしのおとうさんはせんせいです。おかあさんもせんせいです。おとうとはろくさいです。";
const T_DAY = "あさろくじにおきます。はちじにがっこうにいきます。さんじにかえります。よるくじにねます。";
const T_PLAN = "きょうはどようびです。あしたはにちようびです。にちようびにともだちとうみにいきます。でんしゃでいきます。";
const T_SHOP = "ノートはひゃくえんです。えんぴつはにひゃくえんです。かばんはごせんえんです。";
const T_FOOD = "わたしはごはんとさかながすきです。にくはきらいです。まいにちおちゃをのみます。";
const T_PLACE = "えきはあそこです。えきのみぎにスーパーがあります。ひだりにこうえんがあります。";
const T_TIME = "いまはごごさんじはんです。きょうはげつようびです。ごごよじにともだちにあいます。";
const T_LIKE = "ゆきさんはいぬがだいすきです。でも、ねこはきらいです。サッカーもすきです。";
const T_WEEK = "しゅうまつ、えいがをみたいです。いっしょにいきませんか。ごぜんじゅうじにえきであいましょう。";
const T_REST = "このみせのごはんはおいしいです。さかなもおいしいです。でも、おちゃはたかいです。";
const T_SELF = "わたしはたなかです。せんせいです。まいにちがっこうにいきます。にちようびはいきません。";

const reading = [
  mc("r01", L("Lan mấy tuổi?", "How old is Lan?"), ["7", "9", "6"], 1, { text: T_LAN }),
  mc("r02", TFQ("Lan là giáo viên.", "Lan is a teacher."), TF, 1, { text: T_LAN }),
  mc("r03", L("Em trai mấy tuổi?", "How old is the younger brother?"), ["5", "6", "7"], 1, { text: T_FAM }),
  mc("r04", TFQ("Mẹ là học sinh.", "The mother is a student."), TF, 1, { text: T_FAM }),
  mc("r05", L("Người này về nhà lúc mấy giờ?", "What time does this person come home?"), ["3:00", "5:00", "8:00"], 0, { text: T_DAY }),
  mc("r06", TFQ("Người này đi ngủ lúc 9 giờ.", "This person goes to bed at 9."), TF, 0, { text: T_DAY }),
  mc("r07", L("Họ đi biển bằng gì?", "How do they go to the sea?"), ["Tàu điện", "Xe buýt", "Đi bộ"], 0, { text: T_PLAN }),
  mc("r08", TFQ("Họ đi biển vào thứ Bảy.", "They go to the sea on Saturday."), TF, 1, { text: T_PLAN }),
  mc("r09", L("Món nào đắt nhất?", "Which item is the most expensive?"), ["Vở", "Bút chì", "Cặp"], 2, { text: T_SHOP }),
  mc("r10", TFQ("Bút chì giá 100 yên.", "The pencil costs 100 yen."), TF, 1, { text: T_SHOP }),
  mc("r11", L("Người này không thích gì?", "What does this person dislike?"), ["Cá", "Thịt", "Trà"], 1, { text: T_FOOD }),
  mc("r12", TFQ("Người này uống trà mỗi ngày.", "This person drinks tea every day."), TF, 0, { text: T_FOOD }),
  mc("r13", L("Công viên ở đâu?", "Where is the park?"), ["Bên phải nhà ga", "Bên trái nhà ga", "Trước siêu thị"], 1, { text: T_PLACE }),
  mc("r14", TFQ("Siêu thị ở bên trái nhà ga.", "The supermarket is to the left of the station."), TF, 1, { text: T_PLACE }),
  mc("r15", L("Họ gặp bạn lúc mấy giờ?", "What time do they meet the friend?"), ["3:30", "4:00", "5:00"], 1, { text: T_TIME }),
  mc("r16", TFQ("Hôm nay là thứ Hai.", "Today is Monday."), TF, 0, { text: T_TIME }),
  mc("r17", L("Yuki không thích gì?", "What does Yuki dislike?"), ["Chó", "Mèo", "Bóng đá"], 1, { text: T_LIKE }),
  mc("r18", TFQ("Yuki thích bóng đá.", "Yuki likes soccer."), TF, 0, { text: T_LIKE }),
  mc("r19", L("Họ gặp nhau lúc mấy giờ?", "What time do they meet?"), ["9:00 sáng", "10:00 sáng", "10:00 tối"], 1, { text: T_WEEK }),
  mc("r20", TFQ("Người viết muốn đi biển.", "The writer wants to go to the sea."), TF, 1, { text: T_WEEK }),
  mc("r21", L("Món nào đắt?", "Which one is expensive?"), ["Cơm", "Cá", "Trà"], 2, { text: T_REST }),
  mc("r22", TFQ("Cá ngon.", "The fish is delicious."), TF, 0, { text: T_REST }),
  mc("r23", L("Người này là ai?", "Who is this person?"), ["Học sinh", "Giáo viên", "Bố của học sinh"], 1, { text: T_SELF }),
  mc("r24", TFQ("Chủ nhật người này đi học.", "This person goes to school on Sunday."), TF, 1, { text: T_SELF }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (tiếng Nhật không tách từ). */
const writing = [
  { id: "w1", min: 30, kw: ["わたし", "です", "さい", "すき", "なまえ"], prompt: L("Viết 3–5 câu bằng tiếng Nhật giới thiệu bản thân: tên, tuổi, điều em thích.", "Write 3–5 sentences in Japanese about yourself: your name, age and something you like.") },
  { id: "w2", min: 30, kw: ["かぞく", "おとうさん", "おかあさん", "ともだち", "です"], prompt: L("Viết 3–5 câu bằng tiếng Nhật về gia đình hoặc một người bạn của em.", "Write 3–5 sentences in Japanese about your family or a friend.") },
  { id: "w3", min: 30, kw: ["まいにち", "おきます", "いきます", "ねます", "に"], prompt: L("Viết 3–5 câu bằng tiếng Nhật về một ngày của em (giờ dậy, đi học, đi ngủ).", "Write 3–5 sentences in Japanese about your day (waking up, school, bedtime).") },
];
const speaking = [
  { id: "s1", min: 15, kw: ["わたし", "です", "さい", "すき"], prompt: L("Nói 3–4 câu bằng tiếng Nhật để tự giới thiệu: tên, tuổi, em thích gì.", "Say 3–4 sentences in Japanese to introduce yourself: name, age and what you like.") },
  { id: "s2", min: 15, kw: ["ください", "たべます", "のみます", "おいしい", "すき"], prompt: L("Nói bằng tiếng Nhật: gọi một món ăn và một đồ uống ở quán, hoặc nói món em thích.", "Say in Japanese: order a dish and a drink at a restaurant, or say what food you like.") },
  { id: "s3", min: 15, kw: ["しゅうまつ", "いきたい", "いきませんか", "ましょう"], prompt: L("Nói bằng tiếng Nhật về kế hoạch cuối tuần và rủ bạn đi cùng.", "Say in Japanese about your weekend plan and invite a friend.") },
];

module.exports = { lang: "ja", level: "A1", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
