"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Nhật B1 (≈ JLPT N4 → N3). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ja-a2.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang B1.
   Văn bản tiếng Nhật dùng chữ Hán thông dụng, không dấu cách, khớp từ vựng + ngữ pháp 10 chương scripts/ngoaingu/course/src/ja/b1. Đáp án đọc/nghe dùng tiếng Việt.
   Đúng/sai dùng 〇 (đúng) và × (sai). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["〇", "×"];
const TFQ = (vi, en) => L("Đúng (〇) hay sai (×): " + vi, "True (〇) or false (×): " + en);

const listening = [
  mc("l01", L("Người nói làm được vào ngày nào?", "On which days can the speaker work?"), ["Thứ Bảy và Chủ Nhật", "Chỉ thứ Hai", "Không làm được ngày nào"], 0, { tts: "土曜日も日曜日も働けます。" }),
  mc("l02", L("Người nói nói gì về buổi tối?", "What does the speaker say about the evening?"), ["Làm được đến 10 giờ", "Không làm được đến 10 giờ", "Chỉ làm từ 10 giờ"], 1, { tts: "夜十時まで働けません。" }),
  mc("l03", L("Người nói làm được việc gì?", "What can the speaker do?"), ["Gọi điện bằng tiếng Anh", "Viết thư bằng tiếng Nhật", "Nghe điện thoại bằng tiếng Nhật"], 2, { tts: "日本語で電話に出られます。" }),
  mc("l04", L("Người nói đã bị sao?", "What happened to the speaker?"), ["Lỡ để quên ví trên tàu", "Mua ví mới", "Nhặt được ví"], 0, { tts: "電車に財布を忘れてしまいました。" }),
  mc("l05", L("Người nói đã bị sao?", "What happened to the speaker?"), ["Đã đến nơi", "Lỡ bị lạc đường", "Đang hỏi đường"], 1, { tts: "道に迷ってしまいました。" }),
  mc("l06", L("Người nói đã bị sao?", "What happened to the speaker?"), ["Đã lên xe buýt", "Đang đợi xe buýt", "Lỡ trễ chuyến xe buýt"], 2, { tts: "バスに乗り遅れてしまいました。" }),
  mc("l07", L("Người nói làm gì để bảo vệ môi trường?", "What does the speaker do to protect the environment?"), ["Tiết kiệm điện", "Dùng nhiều điện", "Mua đèn mới"], 0, { tts: "環境を守るために、電気を節約します。" }),
  mc("l08", L("Người nói ghi chú để làm gì?", "Why does the speaker take notes?"), ["Để quên mất", "Để không quên", "Để nộp cho thầy cô"], 1, { tts: "忘れないように、メモをします。" }),
  mc("l09", L("Người nói làm gì với chai nhựa?", "What does the speaker do with plastic bottles?"), ["Vứt đi", "Mua thêm", "Tái chế"], 2, { tts: "ペットボトルをリサイクルします。" }),
  mc("l10", L("Người nói làm gì?", "What does the speaker do?"), ["Vừa nghe nhạc vừa học", "Học xong rồi nghe nhạc", "Nghe nhạc rồi đi ngủ"], 0, { tts: "音楽を聞きながら、勉強する。" }),
  mc("l11", L("Người nói đã làm gì?", "What did the speaker do?"), ["Đã xem tin nhắn", "Chưa xem tin nhắn", "Sẽ xem tin nhắn"], 1, { tts: "ごめん、メッセージ見なかった。" }),
  mc("l12", L("Người nói nói gì?", "What does the speaker say?"), ["Đi bộ rất vui", "Điện thoại bị hỏng", "Vừa đi vừa xem điện thoại là nguy hiểm"], 2, { tts: "歩きながらスマホを見るのは危ないよ。" }),
  mc("l13", L("Nếu ngủ sớm thì sao?", "What happens if you sleep early?"), ["Sẽ khoẻ lên", "Sẽ mệt hơn", "Sẽ bị sốt"], 0, { tts: "早く寝れば、元気になります。" }),
  mc("l14", L("Nếu bị sốt thì nên làm gì?", "What should you do if you have a fever?"), ["Uống nước rồi đi ngủ", "Đến bệnh viện", "Đi học bình thường"], 1, { tts: "熱があったら、病院へ行ってください。" }),
  mc("l15", L("Người nói khuyên điều gì?", "What does the speaker advise?"), ["Hôm nay làm thêm", "Hôm nay đi bơi", "Nếu mệt thì hôm nay hãy nghỉ"], 2, { tts: "疲れているなら、今日は休んでください。" }),
  mc("l16", L("Người nói định làm gì ở lễ hội văn hoá?", "What does the speaker plan to do at the festival?"), ["Diễn kịch", "Bán đồ ăn", "Chơi bóng"], 0, { tts: "文化祭で、劇をしようと思っています。" }),
  mc("l17", L("Người nói sẽ làm gì trước?", "What will the speaker do in advance?"), ["Xem áp phích", "Làm sẵn áp phích", "Vứt áp phích"], 1, { tts: "ポスターを作っておきます。" }),
  mc("l18", L("Người nói luyện tập khi nào?", "When does the speaker practise?"), ["Buổi sáng", "Cuối tuần", "Mỗi ngày sau giờ học"], 2, { tts: "放課後、毎日練習しています。" }),
  mc("l19", L("Người nói đã bị / được gì?", "What happened to the speaker?"), ["Được thầy cô khen", "Khen thầy cô", "Bị thầy cô mắng"], 0, { tts: "先生にほめられました。" }),
  mc("l20", L("Lễ hội tổ chức vào tháng mấy?", "In which month is the festival held?"), ["Tháng Sáu", "Tháng Tám", "Tháng Mười"], 1, { tts: "この祭りは毎年八月に行われます。" }),
  mc("l21", L("Ở Nhật điều gì được coi trọng?", "What is valued in Japan?"), ["Bắt tay", "Nói to", "Cúi chào"], 2, { tts: "日本では、お辞儀が大切にされています。" }),
  mc("l22", L("Theo dự báo thời tiết, ngày mai thế nào?", "According to the forecast, what will tomorrow be like?"), ["Nghe nói có bão", "Hôm qua có bão", "Trời nắng"], 0, { tts: "天気予報によると、明日は台風が来るそうです。" }),
  mc("l23", L("Nhân viên nói gì?", "What does the staff member say?"), ["Xin cảm ơn quý khách", "Xin quý khách đợi một chút", "Mời quý khách vào"], 1, { tts: "少々お待ちください。" }),
  mc("l24", L("Người nói xin điều gì?", "What does the speaker ask for?"), ["Báo đã làm xong", "Nhờ ai làm giúp", "Xin được tự làm"], 2, { tts: "私にやらせてください。" }),
];

const T_JOB = "私はアルバイトに応募しました。土曜日と日曜日に働けます。レストランで働いた経験があります。夜は九時まで働けます。";
const T_TRP = "きのう、京都で道に迷ってしまいました。駅で財布も落としてしまいました。駅員さんが警察に連絡してくれました。とても親切でした。";
const T_ENV = "私は環境を守るために、ごみを減らしています。ペットボトルを買わないように、水筒を持って行きます。電気も節約しています。";
const T_TEC = "友達とメッセージを送りながら、ご飯を食べます。でも、歩きながらスマホを見るのは危ないので、しません。";
const T_HEA = "夜、早く寝れば、朝、元気です。野菜をたくさん食べると、体にいいです。疲れているなら、休んでください。";
const T_SCH = "来月、学校で文化祭があります。私たちのクラスは、劇をしようと思っています。放課後、毎日練習します。私は先生に体育館の予約を聞いておきます。";
const T_CUL = "日本では、お正月に神社へ行く人が多いです。おせち料理が食べられています。お辞儀が礼儀として大切にされています。";
const T_NEW = "天気予報によると、明日は台風が来るそうです。空が暗いので、今にも雨が降りそうです。遠足は中止になるらしいです。";
const T_OFF = "山田様は三時にいらっしゃいます。会議室でお待ちください。資料は私がお持ちします。";
const T_DRM = "私の目標は、通訳になることです。両親は私を留学させてくれると言っています。目標のために、毎日日本語を勉強しています。";
const T_PIA = "母は私にピアノを習わせました。毎日練習すると、上手になります。";
const T_GAM = "新しいゲームが来週発売されるそうです。とても人気があるらしいです。";

const reading = [
  mc("r01", L("Người này làm được vào những ngày nào?", "On which days can this person work?"), ["Thứ Bảy và Chủ Nhật", "Thứ Hai đến thứ Sáu", "Mỗi ngày"], 0, { text: T_JOB }),
  mc("r02", TFQ("Người này làm được đến 10 giờ tối.", "This person can work until 10 p.m."), TF, 1, { text: T_JOB }),
  mc("r03", L("Người này đã làm rơi gì?", "What did this person drop?"), ["Hộ chiếu", "Ví tiền", "Vé tàu"], 1, { text: T_TRP }),
  mc("r04", TFQ("Nhân viên nhà ga đã liên lạc với cảnh sát giúp.", "The station staff contacted the police."), TF, 0, { text: T_TRP }),
  mc("r05", L("Người này mang gì để khỏi mua chai nhựa?", "What does this person carry to avoid buying plastic bottles?"), ["Túi vải", "Hộp cơm", "Bình giữ nhiệt"], 2, { text: T_ENV }),
  mc("r06", TFQ("Người này không tiết kiệm điện.", "This person does not save electricity."), TF, 1, { text: T_ENV }),
  mc("r07", L("Người này không làm gì vì nguy hiểm?", "What does this person avoid because it is dangerous?"), ["Ăn cơm", "Vừa đi vừa xem điện thoại", "Nhắn tin"], 1, { text: T_TEC }),
  mc("r08", TFQ("Người này vừa ăn cơm vừa nhắn tin.", "This person eats while texting."), TF, 0, { text: T_TEC }),
  mc("r09", L("Nếu đi ngủ sớm thì buổi sáng thế nào?", "What is the morning like if you sleep early?"), ["Khoẻ khoắn", "Mệt mỏi", "Bị sốt"], 0, { text: T_HEA }),
  mc("r10", TFQ("Nếu mệt thì nên cố gắng thêm.", "If you are tired you should push yourself harder."), TF, 1, { text: T_HEA }),
  mc("r11", L("Lớp này định làm gì ở lễ hội văn hoá?", "What does this class plan to do at the festival?"), ["Bán đồ ăn", "Chơi nhạc", "Diễn kịch"], 2, { text: T_SCH }),
  mc("r12", TFQ("Người này sẽ hỏi trước thầy cô về việc đặt nhà thi đấu.", "This person will ask the teacher about booking the gym in advance."), TF, 0, { text: T_SCH }),
  mc("r13", L("Dịp Tết nhiều người ở Nhật đi đâu?", "Where do many people go at New Year in Japan?"), ["Đền", "Biển", "Núi"], 0, { text: T_CUL }),
  mc("r14", TFQ("Ở Nhật, cúi chào không được coi trọng.", "In Japan bowing is not valued."), TF, 1, { text: T_CUL }),
  mc("r15", L("Chuyến dã ngoại sẽ thế nào?", "What will happen to the trip?"), ["Đi sớm hơn", "Hình như bị huỷ", "Đi như thường"], 1, { text: T_NEW }),
  mc("r16", TFQ("Trời tối, trông như sắp mưa.", "The sky is dark and it looks like rain."), TF, 0, { text: T_NEW }),
  mc("r17", L("Ai sẽ mang tài liệu?", "Who will bring the documents?"), ["Anh Yamada", "Giám đốc", "Người nói"], 2, { text: T_OFF }),
  mc("r18", TFQ("Anh Yamada sẽ đến lúc 3 giờ.", "Mr. Yamada will arrive at 3 o'clock."), TF, 0, { text: T_OFF }),
  mc("r19", L("Bố mẹ của người này nói gì?", "What do this person's parents say?"), ["Sẽ cho đi du học", "Bắt đi làm", "Sẽ mua nhà"], 0, { text: T_DRM }),
  mc("r20", TFQ("Người này muốn làm bác sĩ.", "This person wants to be a doctor."), TF, 1, { text: T_DRM }),
  mc("r21", L("Mẹ đã cho người này học gì?", "What did the mother have this person learn?"), ["Bơi", "Vẽ", "Đàn piano"], 2, { text: T_PIA }),
  mc("r22", TFQ("Luyện tập mỗi ngày thì sẽ giỏi lên.", "Practising every day makes you better."), TF, 0, { text: T_PIA }),
  mc("r23", L("Trò chơi mới như thế nào?", "What is the new game like?"), ["Hình như được ưa chuộng", "Không ai biết", "Đã bán hết"], 0, { text: T_GAM }),
  mc("r24", TFQ("Trò chơi này đã được bán rồi.", "The game has already gone on sale."), TF, 1, { text: T_GAM }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (tiếng Nhật không tách từ). */
const writing = [
  { id: "w1", min: 60, kw: ["てしまいました", "忘れ", "迷", "ので", "から"], prompt: L("Viết 5–7 câu bằng tiếng Nhật kể về một sự cố khi đi du lịch hoặc đi chơi (làm mất đồ, lạc đường, trễ tàu) và người ta đã giúp em thế nào.", "Write 5–7 sentences in Japanese about a problem on a trip or outing (lost item, lost way, late train) and how people helped you.") },
  { id: "w2", min: 60, kw: ["ために", "ように", "たら", "れば", "と"], prompt: L("Viết 5–7 câu bằng tiếng Nhật về thói quen tốt cho sức khoẻ hoặc cho môi trường của em. Dùng 〜ために / 〜ように và ít nhất một câu điều kiện (〜たら, 〜ば, 〜と).", "Write 5–7 sentences in Japanese about a habit that is good for your health or the environment. Use 〜ために / 〜ように and at least one conditional (〜たら, 〜ば, 〜と).") },
  { id: "w3", min: 60, kw: ["させて", "と思って", "目標", "将来", "努力"], prompt: L("Viết 5–7 câu bằng tiếng Nhật về ước mơ tương lai của em: nghề em muốn làm, điều em định làm, và điều bố mẹ hoặc thầy cô đã cho em làm (dùng thể sai khiến một lần).", "Write 5–7 sentences in Japanese about your future dream: the job you want, what you plan to do, and what your parents or teachers let you do (use the causative once).") },
];
const speaking = [
  { id: "s1", min: 30, kw: ["働けます", "経験", "よろしく", "できます", "られます"], prompt: L("Nói bằng tiếng Nhật như đang phỏng vấn làm thêm: chào hỏi, nói em làm được những ngày nào, có kinh nghiệm gì và làm được việc gì (dùng dạng khả năng).", "Say in Japanese as if in a part-time job interview: greet, say which days you can work, what experience you have and what you can do (use the potential form).") },
  { id: "s2", min: 30, kw: ["そうです", "らしい", "ようです", "によると", "ながら"], prompt: L("Nói bằng tiếng Nhật: kể lại một tin tức hoặc tin đồn em nghe được (dùng によると, 〜そうです, 〜らしい) và nói em đang làm gì khi nghe tin (dùng 〜ながら).", "Say in Japanese: report news or a rumor you heard (use によると, 〜そうです, 〜らしい) and say what you were doing while hearing it (use 〜ながら).") },
  { id: "s3", min: 30, kw: ["申します", "お待ち", "お持ち", "いらっしゃ", "ください"], prompt: L("Nói bằng tiếng Nhật như nhân viên lễ tân: chào khách, giới thiệu tên mình, nhờ khách đợi và nói sẽ giúp mang hành lý (dùng 申します, お〜ください, お〜します).", "Say in Japanese as a receptionist: greet a guest, give your name, ask them to wait and offer to carry their bag (use 申します, お〜ください, お〜します).") },
];

module.exports = { lang: "ja", level: "B1", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
