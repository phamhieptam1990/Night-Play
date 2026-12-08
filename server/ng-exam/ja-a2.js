"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Nhật A2 (≈ JLPT N5 cuối → N4 đầu). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ja-a1.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang A2.
   Văn bản tiếng Nhật viết bằng kana (không dấu cách), khớp từ vựng + ngữ pháp 10 chương scripts/ngoaingu/course/src/ja/a2. Đáp án đọc/nghe dùng tiếng Việt cho dễ hiểu.
   Đúng/sai dùng 〇 (đúng) và × (sai). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["〇", "×"];
const TFQ = (vi, en) => L("Đúng (〇) hay sai (×): " + vi, "True (〇) or false (×): " + en);

const listening = [
  mc("l01", L("Thầy cô bảo làm gì?", "What does the teacher say to do?"), ["Mở sách", "Đóng sách", "Đọc sách"], 0, { tts: "ほんをひらいてください。" }),
  mc("l02", L("Người nói nhờ điều gì?", "What does the speaker ask for?"), ["Đợi một chút", "Nói lại một lần nữa", "Ngồi xuống"], 1, { tts: "すみません、もういちどはなしてください。" }),
  mc("l03", L("Người nói bảo làm gì?", "What is the speaker asking you to do?"), ["Đọc to", "Nghe kỹ", "Viết tên vào đây"], 2, { tts: "ここになまえをかいてください。" }),
  mc("l04", L("Hôm qua thời tiết thế nào?", "What was the weather yesterday?"), ["Mưa và lạnh", "Nắng và nóng", "Có tuyết"], 0, { tts: "きのうはあめでした。さむかったです。" }),
  mc("l05", L("Câu nói đúng ý nào?", "Which one matches what you hear?"), ["Hôm qua rất nóng", "Hôm qua không nóng", "Hôm nay không nóng"], 1, { tts: "きのうはあつくなかったです。" }),
  mc("l06", L("Mùa thu thế nào?", "What is autumn like?"), ["Nóng", "Lạnh", "Mát mẻ"], 2, { tts: "なつはうみにいきます。あきはすずしいです。" }),
  mc("l07", L("Người nói bị sao?", "What is wrong with the speaker?"), ["Đau đầu và sốt", "Đau bụng", "Đau họng"], 0, { tts: "あたまがいたいです。ねつもあります。" }),
  mc("l08", L("Người nói xin điều gì?", "What does the speaker ask permission for?"), ["Uống thuốc", "Được nghỉ", "Đi tắm"], 1, { tts: "おなかがいたいです。やすんでもいいですか。" }),
  mc("l09", L("Câu này có nghĩa gì?", "What does this sentence mean?"), ["Được ăn ở đây", "Phải ăn ở đây", "Không được ăn ở đây"], 2, { tts: "ここでたべてはいけません。" }),
  mc("l10", L("So sánh nào đúng?", "Which comparison is correct?"), ["Máy bay nhanh hơn xe buýt", "Xe buýt nhanh hơn máy bay", "Hai thứ nhanh bằng nhau"], 0, { tts: "ひこうきはバスよりはやいです。" }),
  mc("l11", L("Cái nào rẻ hơn?", "Which one is cheaper?"), ["Máy bay", "Tàu cao tốc", "Xe buýt"], 1, { tts: "ひこうきよりしんかんせんのほうがやすいです。" }),
  mc("l12", L("Mua vé ở đâu?", "Where do you buy the ticket?"), ["Ở nhà", "Ở trường", "Ở nhà ga"], 2, { tts: "えきできっぷをかいます。" }),
  mc("l13", L("Người nói đã làm gì?", "What has the speaker done?"), ["Đã từng leo núi Phú Sĩ", "Chưa từng leo núi Phú Sĩ", "Muốn leo núi Phú Sĩ"], 0, { tts: "ふじさんにのぼったことがあります。" }),
  mc("l14", L("Người nói đã chơi piano chưa?", "Has the speaker played the piano?"), ["Đã chơi rồi", "Chưa từng chơi", "Đang chơi"], 1, { tts: "ピアノをひいたことがありません。" }),
  mc("l15", L("Sở thích của người nói là gì?", "What is the speaker's hobby?"), ["Vẽ tranh", "Chơi đàn", "Chụp ảnh"], 2, { tts: "しゅみはしゃしんです。" }),
  mc("l16", L("Người nói đã làm gì?", "What did the speaker do?"), ["Tặng hoa cho Yuki", "Nhận hoa từ Yuki", "Mua hoa"], 0, { tts: "ゆきさんにはなをあげました。" }),
  mc("l17", L("Người nói đã làm gì?", "What did the speaker do?"), ["Tặng bánh kẹo cho mẹ", "Nhận bánh kẹo từ mẹ", "Mua bánh kẹo"], 1, { tts: "おかあさんからおかしをもらいました。" }),
  mc("l18", L("Ai đã viết thư?", "Who wrote the letter?"), ["Người nói viết cho bạn", "Bố viết", "Bạn viết cho người nói"], 2, { tts: "ともだちがわたしにてがみをくれました。" }),
  mc("l19", L("Người nói đang làm gì?", "What is the speaker doing?"), ["Dọn phòng", "Rửa bát", "Giặt quần áo"], 0, { tts: "いま、へやをそうじしています。" }),
  mc("l20", L("Yuki đang làm gì?", "What is Yuki doing?"), ["Học ở trường", "Làm việc ở cửa hàng", "Đi mua sắm"], 1, { tts: "ゆきさんはみせではたらいています。" }),
  mc("l21", L("Phải làm gì ở cửa vào?", "What should you do at the entrance?"), ["Mở cửa", "Đóng cửa", "Cởi giày"], 2, { tts: "げんかんでくつをぬいでください。" }),
  mc("l22", L("Người nói làm được gì?", "What can the speaker do?"), ["Nói được tiếng Nhật", "Không nói được tiếng Nhật", "Đang học tiếng Nhật"], 0, { tts: "にほんごをはなすことができます。" }),
  mc("l23", L("Vì sao người nói quý Yuki?", "Why does the speaker like Yuki?"), ["Vì cao", "Vì hiền", "Vì vui tính"], 1, { tts: "ゆきさんはやさしいので、だいすきです。" }),
  mc("l24", L("Ước mơ của người nói là gì?", "What is the speaker's dream?"), ["Bác sĩ", "Cầu thủ", "Phi công"], 2, { tts: "しょうらい、パイロットになるつもりです。" }),
];

const T_SCH = "みなさん、ほんをひらいてください。じゅうページをよんでください。しゅくだいにはなまえをかいてください。";
const T_WEA = "きのうはあめでした。さむかったです。きょうははれです。きょうはあたたかいです。";
const T_DOC = "あたまがいたいです。ねつがあります。くすりをのんでやすみます。あしたはがっこうにいってはいけません。";
const T_TRA = "ひこうきはバスよりはやいです。でも、バスのほうがやすいです。しんかんせんはひこうきよりおそいです。";
const T_HOB = "わたしのしゅみはしゃしんです。ふじさんにのぼったことがあります。ピアノはまだひいたことがありません。";
const T_GIF = "たんじょうびにゆきさんにはなをもらいました。わたしはゆきさんにおかしをあげました。";
const T_CHO = "いま、おかあさんはせんたくをしています。わたしはおさらをあらっています。おとうさんはみせではたらいています。";
const T_RUL = "げんかんでくつをぬいでください。へやでたべないでください。くじまでテレビをみることができます。";
const T_PER = "ゆきさんはせがたかいです。かみはながいです。やさしいので、みんなすきです。";
const T_PLA = "なつやすみにうみへいくつもりです。らいねんにほんにいこうとおもいます。しょうらい、せんしゅになりたいです。";
const T_EXA = "あしたはしけんですから、いまべんきょうしています。ひまなとき、えいがをみます。";
const T_FES = "なつのおまつりにゆきさんといきます。はなびをみたいです。きのうはあつかったですが、きょうはすずしいです。";

const reading = [
  mc("r01", L("Phải mở sách ở trang mấy?", "Which page should you open?"), ["Trang 10", "Trang 20", "Trang 5"], 0, { text: T_SCH }),
  mc("r02", TFQ("Phải ghi tên vào bài tập về nhà.", "You must write your name on the homework."), TF, 0, { text: T_SCH }),
  mc("r03", L("Hôm nay thời tiết thế nào?", "What is the weather today?"), ["Mưa", "Nắng và ấm", "Lạnh"], 1, { text: T_WEA }),
  mc("r04", TFQ("Hôm qua trời nóng.", "It was hot yesterday."), TF, 1, { text: T_WEA }),
  mc("r05", L("Người này làm gì để khỏi bệnh?", "What does this person do to get better?"), ["Uống thuốc và nghỉ ngơi", "Đi học", "Đi bơi"], 0, { text: T_DOC }),
  mc("r06", TFQ("Ngày mai người này được đi học.", "This person may go to school tomorrow."), TF, 1, { text: T_DOC }),
  mc("r07", L("Cái nào rẻ hơn máy bay?", "Which is cheaper than the plane?"), ["Máy bay", "Xe buýt", "Tàu cao tốc"], 1, { text: T_TRA }),
  mc("r08", TFQ("Máy bay nhanh hơn xe buýt.", "The plane is faster than the bus."), TF, 0, { text: T_TRA }),
  mc("r09", L("Người này chưa từng làm gì?", "What has this person never done?"), ["Leo núi", "Chụp ảnh", "Chơi piano"], 2, { text: T_HOB }),
  mc("r10", TFQ("Người này đã từng leo núi Phú Sĩ.", "This person has climbed Mt. Fuji."), TF, 0, { text: T_HOB }),
  mc("r11", L("Yuki đã tặng gì cho người này?", "What did Yuki give this person?"), ["Bánh kẹo", "Hoa", "Thư"], 1, { text: T_GIF }),
  mc("r12", TFQ("Người này đã tặng hoa cho Yuki.", "This person gave Yuki flowers."), TF, 1, { text: T_GIF }),
  mc("r13", L("Người viết đang làm gì?", "What is the writer doing?"), ["Giặt quần áo", "Dọn phòng", "Rửa bát đĩa"], 2, { text: T_CHO }),
  mc("r14", TFQ("Bố làm việc ở cửa hàng.", "Father works at a shop."), TF, 0, { text: T_CHO }),
  mc("r15", L("Không được ăn ở đâu?", "Where must you not eat?"), ["Ở nhà bếp", "Trong phòng", "Ở cửa vào"], 1, { text: T_RUL }),
  mc("r16", TFQ("Có thể xem ti vi đến 9 giờ.", "You can watch TV until 9 o'clock."), TF, 0, { text: T_RUL }),
  mc("r17", L("Vì sao ai cũng quý Yuki?", "Why does everyone like Yuki?"), ["Vì cao", "Vì hiền", "Vì tóc dài"], 1, { text: T_PER }),
  mc("r18", TFQ("Yuki cao.", "Yuki is tall."), TF, 0, { text: T_PER }),
  mc("r19", L("Sau này người này muốn làm gì?", "What does this person want to be?"), ["Phi công", "Bác sĩ", "Vận động viên"], 2, { text: T_PLA }),
  mc("r20", TFQ("Kỳ nghỉ hè người này định đi leo núi.", "This person plans to go hiking this summer."), TF, 1, { text: T_PLA }),
  mc("r21", L("Vì sao người này đang học bài?", "Why is this person studying?"), ["Vì rảnh", "Vì mai có bài kiểm tra", "Vì có quà"], 1, { text: T_EXA }),
  mc("r22", TFQ("Khi rảnh người này xem phim.", "This person watches films when free."), TF, 0, { text: T_EXA }),
  mc("r23", L("Hôm nay thời tiết thế nào?", "What is the weather today?"), ["Nóng", "Lạnh", "Mát mẻ"], 2, { text: T_FES }),
  mc("r24", TFQ("Họ muốn xem pháo hoa.", "They want to see fireworks."), TF, 0, { text: T_FES }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (tiếng Nhật không tách từ). */
const writing = [
  { id: "w1", min: 40, kw: ["きのう", "でした", "かったです", "てんき", "すき"], prompt: L("Viết 4–6 câu bằng tiếng Nhật về thời tiết hôm qua, hôm nay và mùa em thích (dùng thì quá khứ).", "Write 4–6 sentences in Japanese about the weather yesterday, today and your favourite season (use the past tense).") },
  { id: "w2", min: 40, kw: ["あげました", "もらいました", "くれました", "たんじょうび", "プレゼント"], prompt: L("Viết 4–6 câu bằng tiếng Nhật về một món quà: em tặng ai, ai tặng em, và em thấy thế nào.", "Write 4–6 sentences in Japanese about gifts: whom you gave something to, who gave you something, and how you felt.") },
  { id: "w3", min: 40, kw: ["つもり", "おもいます", "しょうらい", "らいねん", "なつやすみ"], prompt: L("Viết 4–6 câu bằng tiếng Nhật về kế hoạch kỳ nghỉ hè và ước mơ tương lai của em.", "Write 4–6 sentences in Japanese about your summer plans and your dream for the future.") },
];
const speaking = [
  { id: "s1", min: 20, kw: ["てください", "てもいいですか", "いたい", "やすんで"], prompt: L("Nói bằng tiếng Nhật: em bị đau ở đâu, xin phép nghỉ học và nhờ thầy cô một việc (dùng 〜てもいいですか, 〜てください).", "Say in Japanese: where it hurts, ask permission to rest and ask the teacher for something (use 〜てもいいですか, 〜てください).") },
  { id: "s2", min: 20, kw: ["たことがあります", "しゅみ", "いちど", "まだ"], prompt: L("Nói bằng tiếng Nhật về sở thích của em và hai trải nghiệm: một điều đã từng làm, một điều chưa từng làm.", "Say in Japanese about your hobby and two experiences: one you have had and one you have never had.") },
  { id: "s3", min: 20, kw: ["より", "のほうが", "いちばん", "ので", "から"], prompt: L("Nói bằng tiếng Nhật: so sánh hai thứ em biết (phương tiện, mùa hoặc người) và nói lý do em thích một trong hai.", "Say in Japanese: compare two things you know (transport, seasons or people) and give a reason why you like one of them.") },
];

module.exports = { lang: "ja", level: "A2", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
