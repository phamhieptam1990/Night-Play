"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Nhật B2 (≈ JLPT N3 → N2). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ja-b1.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang B2.
   Văn bản tiếng Nhật dùng chữ Hán thông dụng, không dấu cách, khớp từ vựng + ngữ pháp 10 chương scripts/ngoaingu/course/src/ja/b2. Đáp án đọc/nghe dùng tiếng Việt.
   Đúng/sai dùng 〇 (đúng) và × (sai). Hàm C đặt đáp án đúng vào vị trí pos để các vị trí đáp án phân bố đều. */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, ch, extra) => ({ id, q, choices: ch[0], a: ch[1], ...extra });
const C = (pos, right, w1, w2) => { const c = [w1, w2]; c.splice(pos, 0, right); return [c, pos]; };
const TF = ["〇", "×"];
const TFQ = (vi, en) => L("Đúng (〇) hay sai (×): " + vi, "True (〇) or false (×): " + en);

const listening = [
  mc("l01", L("Người nói nghĩ gì?", "What does the speaker think?"), C(0, "Không thể nào anh ấy quên lời hứa", "Có lẽ anh ấy đã quên", "Anh ấy chắc chắn sẽ đến"), { tts: "彼が約束を忘れるわけがありません。" }),
  mc("l02", L("Người nói nói gì?", "What does the speaker say?"), C(1, "Chưa từng du học nhưng giỏi tiếng Anh", "Đã du học nên giỏi tiếng Anh", "Không giỏi tiếng Anh"), { tts: "留学したわけではありませんが、英語は得意です。" }),
  mc("l03", L("Tuần sau người nói làm gì?", "What will the speaker do next week?"), C(2, "Dự buổi giới thiệu của công ty", "Đi phỏng vấn xin việc", "Nộp sơ yếu lý lịch"), { tts: "来週、会社の説明会に参加します。" }),
  mc("l04", L("Người nói muốn nói gì?", "What does the speaker mean?"), C(0, "Anh Suzuki đang không có ở chỗ ngồi", "Anh Suzuki đã nghỉ việc", "Anh Suzuki đang đi công tác"), { tts: "鈴木は席を外しております。" }),
  mc("l05", L("Người nói đã làm gì?", "What did the speaker do?"), C(1, "Đính kèm tài liệu và nhờ kiểm tra", "Gửi tài liệu bằng đường bưu điện", "Xoá tài liệu"), { tts: "資料を添付いたしましたので、ご確認ください。" }),
  mc("l06", L("Người nói sẽ làm gì?", "What will the speaker do?"), C(2, "Gọi lại ngay", "Gửi email", "Đến gặp trực tiếp"), { tts: "折り返しお電話いたします。" }),
  mc("l07", L("Thị trấn của người nói thế nào?", "What is the speaker's town like?"), C(0, "Toàn người cao tuổi", "Toàn trẻ em", "Rất đông dân"), { tts: "うちの町は高齢者ばかりです。" }),
  mc("l08", L("Người nói đang ở giai đoạn nào?", "What stage is the speaker at?"), C(1, "Sắp đi bệnh viện", "Vừa về từ bệnh viện", "Đang ở bệnh viện"), { tts: "今、病院へ行くところです。" }),
  mc("l09", L("Người nói nói gì?", "What does the speaker say?"), C(2, "Mới đến Nhật nên chưa quen", "Đã sống ở Nhật lâu", "Sắp về nước"), { tts: "日本に来たばかりで、まだ慣れていません。" }),
  mc("l10", L("Người nói cho rằng điều gì?", "What does the speaker believe?"), C(0, "Nên nỗ lực nhiều hơn để giảm rác", "Không cần giảm rác", "Rác đã giảm rồi"), { tts: "ごみを減らすために、もっと努力するべきです。" }),
  mc("l11", L("Người nói dự đoán gì?", "What does the speaker predict?"), C(1, "Giờ này tàu chắc là vắng", "Giờ này tàu chắc là đông", "Tàu sẽ trễ"), { tts: "この時間なら、電車は空いているはずです。" }),
  mc("l12", L("Người nói cho rằng điều gì?", "What does the speaker believe?"), C(2, "Không nên phá hoại thiên nhiên", "Nên xây thêm nhà máy", "Nên trồng thêm cây"), { tts: "自然を壊すべきではありません。" }),
  mc("l13", L("Người nói nghĩ gì về bức ảnh?", "What does the speaker think about the photo?"), C(0, "Chắc chắn là ảnh giả", "Chắc là ảnh thật", "Ảnh rất đẹp"), { tts: "この写真は偽物に違いありません。" }),
  mc("l14", L("Điều gì đã xảy ra?", "What happened?"), C(1, "Dù bị cấm vẫn có người đăng bài", "Không ai đăng bài vì bị cấm", "Bài đăng đã bị xoá"), { tts: "禁止されているにもかかわらず、投稿した人がいます。" }),
  mc("l15", L("Người nói nói gì?", "What does the speaker say?"), C(2, "Thông tin ẩn danh không đáng tin", "Thông tin ẩn danh rất hữu ích", "Mọi thông tin đều đáng tin"), { tts: "匿名の情報は信頼できません。" }),
  mc("l16", L("Người nói đã quyết định gì?", "What did the speaker decide?"), C(0, "Năm sau đi du học trao đổi", "Năm sau ở nhà", "Năm sau đi làm"), { tts: "来年、交換留学に行くことにしました。" }),
  mc("l17", L("Điều gì đã được quyết định?", "What has been decided?"), C(1, "Người nói sẽ ở ký túc xá", "Người nói sẽ thuê nhà", "Người nói sẽ chuyển trường"), { tts: "来月から、寮に住むことになりました。" }),
  mc("l18", L("Người nói cố gắng làm gì?", "What does the speaker try to do?"), C(2, "Đọc báo mỗi ngày", "Xem ti vi mỗi ngày", "Viết thư mỗi ngày"), { tts: "毎日、新聞を読むようにしています。" }),
  mc("l19", L("Người nói nói gì?", "What does the speaker say?"), C(0, "Cách chào khác nhau tuỳ nước", "Cách chào giống nhau ở mọi nước", "Chỉ ở Nhật mới có lời chào"), { tts: "国によって、挨拶の仕方が違います。" }),
  mc("l20", L("Đối với người nói điều gì quan trọng nhất?", "What matters most to the speaker?"), C(1, "Gia đình", "Công việc", "Bạn bè"), { tts: "私にとって、家族は一番大切です。" }),
  mc("l21", L("Người nói đánh giá thế nào?", "How does the speaker evaluate it?"), C(2, "Có ưu điểm nhưng cũng nhiều vấn đề", "Chỉ có ưu điểm", "Chỉ có khuyết điểm"), { tts: "利点があるものの、課題も多いです。" }),
  mc("l22", L("Người nói muốn gì?", "What does the speaker want?"), C(0, "Trải nghiệm nhiều điều nhân lúc còn trẻ", "Nghỉ ngơi khi còn trẻ", "Đợi đến già mới đi học"), { tts: "若いうちに、いろいろな経験をしたいです。" }),
  mc("l23", L("Người này làm việc thế nào?", "How does this person work?"), C(1, "Làm việc khắp thế giới với tư cách bác sĩ", "Làm bác sĩ ở một làng nhỏ", "Làm giáo viên ở nước ngoài"), { tts: "彼は医者として、世界中で働いています。" }),
  mc("l24", L("Người nói đã bị sao?", "What happened to the speaker?"), C(2, "Bị thầy bắt viết lại bản thảo", "Được thầy khen bản thảo", "Tự viết lại bản thảo"), { tts: "先生に原稿を書き直させられました。" }),
];

const T_JOB = "私は来月、IT企業の面接を受けます。志望動機は、新しい技術に興味があるからです。短所は心配しすぎることですが、いつも不安なわけではありません。";
const T_MAIL = "田中様、お世話になっております。明日の打ち合わせの資料を添付しました。ご都合が悪い場合は、お知らせください。よろしくお願いいたします。";
const T_AGE = "私の町は高齢者ばかり増えています。若い人は都会に行ってしまい、学校も閉まりました。それで、私は週末にボランティアをしています。先週、始めたばかりです。";
const T_ENV = "政府はプラスチックの規制を強くするべきだと思う。ごみが減れば、海もきれいになるはずだ。しかし、私たち一人一人も努力すべきである。";
const T_MED = "SNSで有名な人の写真が拡散されている。しかし、影が不自然なので、加工されたものに違いない。偽情報であるにもかかわらず、多くの人がシェアしている。";
const T_STU = "私は来年、日本の大学に留学することにしました。奨学金がもらえることになったので、とても嬉しいです。毎日、日本語のニュースを聞くようにしています。";
const T_CUL = "日本では、目上の人に対して丁寧な言葉を使います。国によって、挨拶の仕方も違います。相手の文化を尊重することが大切です。";
const T_DEB = "学校でスマホを使うことに、私は賛成である。調べ物に便利であるという利点がある。授業に集中できなくなるという課題があるものの、ルールを作れば解決できると考える。";
const T_SCI = "彼は科学者として、人工知能の研究をしている。若いうちに、たくさんの実験をしたいそうだ。今は、新しい機械を開発しているところだ。";
const T_PRE = "昨日、授業で発表をした。先生に、原稿を何度も書き直させられたが、そのおかげで説得力のある話ができた。質問をされて、いろいろ考えさせられた。";
const T_INT = "面接官に、「長所は何ですか」と聞かれた。私は、最後までやり遂げることだと答えた。結果は、来週、連絡があるそうだ。";
const T_APP = "このアプリは、一億人以上が利用している。便利であるものの、使いすぎて睡眠時間が減ってしまう人もいる。利用者は、使う時間を決めるべきだ。";

const reading = [
  mc("r01", L("Vì sao người này ứng tuyển?", "Why is this person applying?"), C(0, "Quan tâm đến công nghệ mới", "Lương cao", "Công ty gần nhà"), { text: T_JOB }),
  mc("r02", TFQ("Người này lúc nào cũng bất an.", "This person is always anxious."), [TF, 1], { text: T_JOB }),
  mc("r03", L("Người viết đã đính kèm gì?", "What did the writer attach?"), C(1, "Tài liệu cho buổi họp ngày mai", "Hợp đồng", "Danh thiếp"), { text: T_MAIL }),
  mc("r04", TFQ("Người viết nhờ báo lại nếu lịch không thuận tiện.", "The writer asks to be told if the time is inconvenient."), [TF, 0], { text: T_MAIL }),
  mc("r05", L("Người này làm gì vào cuối tuần?", "What does this person do at weekends?"), C(2, "Làm tình nguyện", "Đi học thêm", "Về thành phố"), { text: T_AGE }),
  mc("r06", TFQ("Người này đã bắt đầu tình nguyện từ vài năm trước.", "This person started volunteering a few years ago."), [TF, 1], { text: T_AGE }),
  mc("r07", L("Tác giả cho rằng chính phủ nên làm gì?", "What does the author think the government should do?"), C(0, "Siết chặt quy định về nhựa", "Xây thêm nhà máy", "Giảm thuế"), { text: T_ENV }),
  mc("r08", TFQ("Tác giả cho rằng chỉ chính phủ cần nỗ lực.", "The author thinks only the government needs to make an effort."), [TF, 1], { text: T_ENV }),
  mc("r09", L("Vì sao tác giả nghĩ bức ảnh đã bị chỉnh sửa?", "Why does the author think the photo was edited?"), C(1, "Cái bóng không tự nhiên", "Màu quá đẹp", "Ảnh quá cũ"), { text: T_MED }),
  mc("r10", TFQ("Nhiều người đã chia sẻ dù đó là thông tin giả.", "Many people shared it even though it is false."), [TF, 0], { text: T_MED }),
  mc("r11", L("Điều gì đã được quyết định cho người này?", "What was decided for this person?"), C(2, "Nhận được học bổng", "Được ở ký túc xá", "Được miễn thi"), { text: T_STU }),
  mc("r12", TFQ("Người này nghe tin tức tiếng Nhật mỗi ngày.", "This person listens to Japanese news every day."), [TF, 0], { text: T_STU }),
  mc("r13", L("Điều gì là quan trọng?", "What is important?"), C(0, "Tôn trọng văn hoá của đối phương", "Học thuộc lời chào", "Mua quà"), { text: T_CUL }),
  mc("r14", TFQ("Cách chào giống nhau ở mọi nước.", "Greetings are the same in every country."), [TF, 1], { text: T_CUL }),
  mc("r15", L("Tác giả nêu ưu điểm gì?", "What advantage does the author give?"), C(1, "Tiện cho việc tra cứu", "Học sinh vui hơn", "Tiết kiệm sách"), { text: T_DEB }),
  mc("r16", TFQ("Tác giả cho rằng không thể giải quyết vấn đề.", "The author thinks the problem cannot be solved."), [TF, 1], { text: T_DEB }),
  mc("r17", L("Hiện nay anh ấy đang làm gì?", "What is he doing now?"), C(2, "Đang phát triển một cỗ máy mới", "Đang viết luận văn", "Đang đi du học"), { text: T_SCI }),
  mc("r18", TFQ("Anh ấy muốn làm nhiều thí nghiệm khi còn trẻ.", "He wants to do many experiments while young."), [TF, 0], { text: T_SCI }),
  mc("r19", L("Người này đã bị thầy bắt làm gì?", "What was this person made to do by the teacher?"), C(0, "Viết lại bản thảo nhiều lần", "Học thuộc lòng bản thảo", "Thuyết trình hai lần"), { text: T_PRE }),
  mc("r20", TFQ("Người này không bị hỏi câu nào.", "This person was not asked any questions."), [TF, 1], { text: T_PRE }),
  mc("r21", L("Người này trả lời gì về điểm mạnh?", "What did this person answer about strengths?"), C(1, "Làm đến cùng", "Nói tiếng Anh giỏi", "Chạy nhanh"), { text: T_INT }),
  mc("r22", TFQ("Kết quả sẽ được liên lạc vào tuần sau.", "The result will be communicated next week."), [TF, 0], { text: T_INT }),
  mc("r23", L("Tác giả khuyên người dùng điều gì?", "What does the author advise users?"), C(2, "Nên định giờ sử dụng", "Nên xoá ứng dụng", "Nên dùng nhiều hơn"), { text: T_APP }),
  mc("r24", TFQ("Ứng dụng này có hơn một trăm triệu người dùng.", "The app has over a hundred million users."), [TF, 0], { text: T_APP }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (tiếng Nhật không tách từ). */
const writing = [
  { id: "w1", min: 80, kw: ["べき", "はず", "ものの", "である", "と考える"], prompt: L("Viết 6–8 câu bằng thể である về một vấn đề xã hội hoặc môi trường em quan tâm: nêu lập trường, ưu/khuyết điểm (dùng 〜ものの), điều nên làm (〜べきだ) và kết luận.", "Write 6–8 sentences in である style about a social or environmental issue you care about: state your position, pros/cons (using 〜ものの), what should be done (〜べきだ) and a conclusion.") },
  { id: "w2", min: 80, kw: ["お世話になっております", "いたします", "いただ", "ご確認", "よろしくお願いいたします"], prompt: L("Viết một email công việc 6–8 câu cho đối tác bằng kính ngữ: lời chào, nói đã đính kèm tài liệu, hỏi lịch họp (ご都合) và lời kết. Dùng ít nhất một tôn kính ngữ và một khiêm nhường ngữ.", "Write a 6–8 sentence business email to a client in keigo: greeting, note an attached document, ask about a meeting time (ご都合) and close. Use at least one honorific and one humble form.") },
  { id: "w3", min: 80, kw: ["ことにした", "ことになった", "ようにしている", "ようになった", "うちに"], prompt: L("Viết 6–8 câu bằng tiếng Nhật về kế hoạch học tập hoặc du học của em: điều em quyết định, điều được quyết định cho em, điều em cố gắng làm và điều em đã làm được. Dùng 〜ことにした, 〜ことになった, 〜ようにしている, 〜ようになった.", "Write 6–8 sentences in Japanese about your study or study-abroad plans: what you decided, what was decided for you, what you try to do and what you can now do. Use 〜ことにした, 〜ことになった, 〜ようにしている and 〜ようになった.") },
];
const speaking = [
  { id: "s1", min: 40, kw: ["わけではありません", "わけがありません", "志望動機", "長所", "短所"], prompt: L("Nói bằng tiếng Nhật như đang phỏng vấn xin việc: nêu động cơ ứng tuyển, điểm mạnh, điểm yếu, và dùng 〜わけではありません để tránh bị hiểu lầm.", "Say in Japanese as if in a job interview: give your motive, strengths, weaknesses and use 〜わけではありません to avoid a misunderstanding.") },
  { id: "s2", min: 40, kw: ["にとって", "に対して", "によって", "ものの", "にもかかわらず"], prompt: L("Nói bằng tiếng Nhật: so sánh một khác biệt văn hoá hoặc một ý kiến về mạng xã hội, dùng 〜にとって, 〜に対して, 〜によって và 〜にもかかわらず.", "Say in Japanese: compare a cultural difference or give an opinion about social media, using 〜にとって, 〜に対して, 〜によって and 〜にもかかわらず.") },
  { id: "s3", min: 40, kw: ["として", "させられ", "うちに", "発表", "要点"], prompt: L("Nói bằng tiếng Nhật như một bài thuyết trình ngắn: chào, nêu chủ đề, hai ý chính, một điều em bị bắt làm hoặc phải suy nghĩ (〜させられた) và lời cảm ơn.", "Say in Japanese as a short presentation: greet, state the topic, two main points, one thing you were made to do or think about (〜させられた) and thank the audience.") },
];

module.exports = { lang: "ja", level: "B2", minutes: 55, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
