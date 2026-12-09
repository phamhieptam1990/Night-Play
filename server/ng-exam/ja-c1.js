"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Nhật C1 (≈ JLPT N2 → N1). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ja-b2.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang C1.
   Văn bản tiếng Nhật dùng chữ Hán thông dụng, không dấu cách, khớp từ vựng + ngữ pháp 10 chương scripts/ngoaingu/course/src/ja/c1. Đáp án đọc/nghe dùng tiếng Việt.
   Đúng/sai dùng 〇 (đúng) và × (sai). Hàm C đặt đáp án đúng vào vị trí pos để các vị trí đáp án phân bố đều. */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, ch, extra) => ({ id, q, choices: ch[0], a: ch[1], ...extra });
const C = (pos, right, w1, w2) => { const c = [w1, w2]; c.splice(pos, 0, right); return [c, pos]; };
const TF = ["〇", "×"];
const TFQ = (vi, en) => L("Đúng (〇) hay sai (×): " + vi, "True (〇) or false (×): " + en);

const listening = [
  mc("l01", L("Người nói đang làm gì?", "What is the speaker doing?"), C(0, "Báo rằng giám đốc đã đến", "Báo rằng giám đốc đã về", "Hỏi giám đốc ở đâu"), { tts: "社長がお見えになりました。" }),
  mc("l02", L("Người nói đã làm gì?", "What did the speaker do?"), C(1, "Được khách hàng cho xem tài liệu", "Cho khách hàng xem tài liệu", "Đã làm mất tài liệu"), { tts: "お客様に資料をご覧いただきました。" }),
  mc("l03", L("Người nói đang trả lời điều gì?", "What is the speaker answering?"), C(2, "Đây là phòng họp", "Đây là nhà vệ sinh", "Đây là quầy lễ tân"), { tts: "こちらが会議室でございます。" }),
  mc("l04", L("Người nói hỏi gì?", "What does the speaker ask?"), C(0, "Cuộc thảo luận về chính sách mới đã thế nào", "Chính sách mới bắt đầu khi nào", "Ai đã đề xuất chính sách mới"), { tts: "新しい政策をめぐる議論は、どうなりましたか。" }),
  mc("l05", L("Người nói nói gì?", "What does the speaker say?"), C(1, "Sẽ giải thích về vấn đề này", "Sẽ không giải thích gì", "Hỏi lại về vấn đề này"), { tts: "この問題に関して、ご説明いたします。" }),
  mc("l06", L("Người nói nói gì?", "What does the speaker say?"), C(2, "Chỉ trích mạnh với chính phủ", "Biết ơn chính phủ", "Đồng ý với chính phủ"), { tts: "政府に対して、強い批判の声が上がっています。" }),
  mc("l07", L("Báo cáo này dựa vào đâu?", "What is the report based on?"), C(0, "Dữ liệu khảo sát", "Ý kiến cá nhân", "Tin đồn"), { tts: "このレポートは、調査データに基づいて書かれています。" }),
  mc("l08", L("Điều gì thay đổi tuỳ trường hợp?", "What changes depending on circumstances?"), C(1, "Giá cả", "Giờ làm việc", "Tên sản phẩm"), { tts: "料金は、利用状況に応じて変わります。" }),
  mc("l09", L("Người nói nói gì?", "What does the speaker say?"), C(2, "Sẽ viết dựa trên bài phát biểu của thầy", "Sẽ nộp bài phát biểu", "Sẽ nghe bài phát biểu"), { tts: "先生の発表をもとに、論文を書きます。" }),
  mc("l10", L("Người nói lo lắng điều gì?", "What does the speaker worry about?"), C(0, "Có thể gây ra hiểu lầm", "Có thể bị trễ", "Có thể bị mất tiền"), { tts: "その言い方では、誤解を招きかねません。" }),
  mc("l11", L("Người nói quyết định gì?", "What does the speaker decide?"), C(1, "Buộc phải từ chối đề nghị này", "Sẽ nhận đề nghị này", "Sẽ nghĩ thêm về đề nghị"), { tts: "この提案は、断らざるを得ません。" }),
  mc("l12", L("Cảm giác của người nói là gì?", "How does the speaker feel?"), C(2, "Không thể không phê bình", "Không muốn nói", "Không hề quan tâm"), { tts: "ひと言文句を言わないではいられませんでした。" }),
  mc("l13", L("Người nói đã làm gì?", "What did the speaker do?"), C(0, "Không nhịn được cười", "Không nhịn được khóc", "Không nhịn được giận"), { tts: "その話を聞いて、笑わずにはいられなかった。" }),
  mc("l14", L("Người nói mong điều gì?", "What does the speaker wish?"), C(1, "Mãi mong con gái hạnh phúc", "Mong con gái về sớm", "Mong con gái học giỏi"), { tts: "娘の幸せを願ってやみません。" }),
  mc("l15", L("Người nói cảm thấy thế nào?", "How does the speaker feel?"), C(2, "Rất xấu hổ", "Rất vui", "Rất mệt"), { tts: "試験に落ちて、恥ずかしいかぎりです。" }),
  mc("l16", L("Người nói đang nói về điều gì?", "What is the speaker talking about?"), C(0, "Giảm phát thải khí nhà kính", "Giảm giá điện", "Giảm số nhân viên"), { tts: "温室効果ガスの排出を減らす取り組みを始めました。" }),
  mc("l17", L("Cái gì đang thay đổi cùng với sự phổ cập?", "What changes along with its spread?"), C(1, "Cách làm việc", "Giá nhà", "Thời tiết"), { tts: "人工知能の普及に伴い、働き方が変わってきています。" }),
  mc("l18", L("Cuộc khảo sát diễn ra thế nào?", "How did the survey proceed?"), C(2, "Kéo dài suốt mười năm", "Diễn ra trong một ngày", "Chưa bắt đầu"), { tts: "調査は十年間にわたって行われました。" }),
  mc("l19", L("Điều nào được nói?", "What is said?"), C(0, "Truyền thống được cho là bắt đầu từ nghìn năm trước", "Truyền thống đã chấm dứt", "Truyền thống mới bắt đầu năm nay"), { tts: "この祭りは千年前に始まったとされています。" }),
  mc("l20", L("Lời khuyên của người nói là gì?", "What is the speaker's advice?"), C(1, "Nên bắt đầu thử trước", "Nên bỏ cuộc", "Nên đợi thêm"), { tts: "迷っているなら、まず始めてみることだ。" }),
  mc("l21", L("Người nói nhớ lại điều gì?", "What does the speaker recall?"), C(2, "Hồi nhỏ hay chơi ở sông", "Hồi nhỏ hay học ở nhà", "Hồi nhỏ hay đi biển"), { tts: "子どものころは、よく川で遊んだものです。" }),
  mc("l22", L("Người nói nói gì?", "What does the speaker say?"), C(0, "Không có cách nào xác minh", "Đã xác minh xong", "Sẽ xác minh ngay"), { tts: "証拠がなくて、確かめようがありません。" }),
  mc("l23", L("Người nói nói gì?", "What does the speaker say?"), C(1, "Tuy bắt đầu rồi nhưng không kéo dài", "Bắt đầu rồi và kéo dài", "Chưa từng bắt đầu"), { tts: "始めたものの、続きませんでした。" }),
  mc("l24", L("Người nói yêu cầu gì khi ký hợp đồng?", "What is requested when signing?"), C(2, "Chuẩn bị giấy tờ tuỳ thân", "Nộp tiền đặt cọc", "Mang theo người bảo lãnh"), { tts: "ご契約に際して、身分証明書をご用意ください。" }),
];

const T_BIZ = "山田様、いつもお世話になっております。先日はお忙しい中、お越しくださり、誠にありがとうございました。ご提案いただいた件につきまして、社内で検討いたしました。つきましては、来週の火曜日にお伺いしたいのですが、ご都合はいかがでございましょうか。";
const T_NEWS = "新しい税制をめぐって、国会で議論が続いている。賛成する側は、財政を立て直すために必要だと主張する。一方、反対する側は、国民の負担が増えることに対して強く批判している。";
const T_REP = "本報告は、全国三千人を対象にした調査に基づいている。回答は年齢に応じて分類し、結果をもとに今後の課題を整理した。";
const T_NEG = "この条件を受け入れれば、会社が大きな損失を出しかねない。しかし、取引先との関係を考えると、譲歩せざるを得ない面もある。それでも、私は一言言わないではいられなかった。";
const T_EMO = "息子が志望校に合格したと聞いて、うれしさのあまり、涙が出ずにはいられなかった。長年の努力を知っているだけに、感謝してやまない。いま思えば、一年前の不合格は、恥ずかしいかぎりの出来事だった。";
const T_ENV = "電気自動車をはじめ、環境に優しい技術が急速に広まっている。普及に伴い、充電設備も増えている。政府は十年にわたって、脱炭素に向けた補助金を出す方針である。";
const T_CUL = "この祭りは、江戸時代に始まったとされている。昔は、子どもたちが毎年集まって踊ったものだ。しかし、過疎化によって参加者が減っている。伝統を守りたければ、若い世代に体験してもらうことだ。";
const T_MED = "ある投稿が、事実と違うにもかかわらず、一晩で世界中に拡散した。投稿者は匿名で、調べようがない。削除したものの、すでに多くの人が共有していた。";
const T_LAW = "利用規約に同意する場合は、署名をお願いします。ご契約に際して、身分証明書が必要です。解約に当たっては、一か月前までに書面で届け出てください。契約の条項のもと、違反があれば解除されることがあります。";
const T_SUM = "筆者は、若者の読書離れを問題にしている。月に一冊も読まない人は多く、大学生に至っては半数に上る。しかし筆者は、専門家といえども、本から学ぶ姿勢を失ってはならないと述べ、読書の価値を訴えている。";
const T_ATH = "この選手は、けがをものともせず、最後まで走り抜いた。周囲は、無理をしないように勧めたが、本人は聞き入れなかった。結果は二位だったものの、会場からは大きな拍手が送られた。";
const T_ESS = "インターネットは、情報発信を誰にでも可能にした。しかし、信憑性の低い情報も多く、利用者には確かめる力が求められる。規制を強化するだけでなく、教育にも力を入れるべきだと、私は考える。";

const reading = [
  mc("r01", L("Người viết muốn làm gì vào thứ Ba tuần sau?", "What does the writer want to do next Tuesday?"), C(0, "Đến thăm", "Gửi tài liệu", "Huỷ cuộc hẹn"), { text: T_BIZ }),
  mc("r02", TFQ("Người viết đã xem xét đề xuất trong công ty.", "The writer discussed the proposal within the company."), [TF, 0], { text: T_BIZ }),
  mc("r03", L("Bên phản đối lo ngại điều gì?", "What do opponents object to?"), C(1, "Gánh nặng của người dân tăng lên", "Chính phủ thiếu tiền", "Việc đặt tên thuế"), { text: T_NEWS }),
  mc("r04", TFQ("Bên tán thành cho rằng thuế mới là không cần thiết.", "Supporters think the new tax is unnecessary."), [TF, 1], { text: T_NEWS }),
  mc("r05", L("Báo cáo dựa vào đâu?", "What is the report based on?"), C(2, "Khảo sát khoảng ba nghìn người", "Phỏng vấn một chuyên gia", "Số liệu của chính phủ"), { text: T_REP }),
  mc("r06", TFQ("Kết quả được phân loại theo độ tuổi.", "Results were classified by age."), [TF, 0], { text: T_REP }),
  mc("r07", L("Vì sao người viết có thể phải nhượng bộ?", "Why might the writer have to concede?"), C(0, "Vì quan hệ với đối tác", "Vì thiếu thời gian", "Vì cấp trên ra lệnh"), { text: T_NEG }),
  mc("r08", TFQ("Người viết đã im lặng hoàn toàn.", "The writer stayed completely silent."), [TF, 1], { text: T_NEG }),
  mc("r09", L("Người viết cảm thấy thế nào khi biết con đỗ?", "How did the writer feel on hearing the son passed?"), C(1, "Vui đến mức rơi nước mắt", "Giận dữ", "Lo lắng"), { text: T_EMO }),
  mc("r10", TFQ("Người viết nghĩ lần trượt năm trước là điều đáng xấu hổ.", "The writer thinks last year's failure was embarrassing."), [TF, 0], { text: T_EMO }),
  mc("r11", L("Chính phủ định làm gì trong mười năm?", "What does the government plan over ten years?"), C(2, "Hỗ trợ tiền cho phi carbon hoá", "Cấm xe điện", "Xây nhà máy điện than"), { text: T_ENV }),
  mc("r12", TFQ("Cùng với sự phổ cập, trạm sạc cũng tăng lên.", "Along with spread, charging stations are increasing."), [TF, 0], { text: T_ENV }),
  mc("r13", L("Người viết khuyên điều gì để giữ truyền thống?", "What does the writer advise to keep the tradition?"), C(0, "Để người trẻ trải nghiệm", "Tăng giá vé", "Mời người nước ngoài"), { text: T_CUL }),
  mc("r14", TFQ("Số người tham gia lễ hội đang tăng lên.", "Participation in the festival is rising."), [TF, 1], { text: T_CUL }),
  mc("r15", L("Điều gì không thể làm với người đăng bài?", "What cannot be done about the poster?"), C(1, "Tra ra người đó là ai", "Xoá bài đăng", "Chia sẻ bài đăng"), { text: T_MED }),
  mc("r16", TFQ("Bài đăng không đúng sự thật nhưng vẫn lan truyền.", "The post was false yet spread."), [TF, 0], { text: T_MED }),
  mc("r17", L("Khi huỷ hợp đồng cần làm gì?", "What is needed to cancel?"), C(2, "Báo bằng văn bản trước một tháng", "Báo bằng lời hôm sau", "Nộp tiền phạt"), { text: T_LAW }),
  mc("r18", TFQ("Khi ký hợp đồng cần giấy tờ tuỳ thân.", "ID is needed when signing."), [TF, 0], { text: T_LAW }),
  mc("r19", L("Quan điểm của tác giả là gì?", "What is the author's position?"), C(0, "Giá trị của việc đọc sách cần được giữ gìn", "Nên bỏ đọc sách", "Sinh viên không cần học"), { text: T_SUM }),
  mc("r20", TFQ("Khoảng một nửa sinh viên đại học không đọc nổi một cuốn mỗi tháng.", "About half of university students read fewer than one book a month."), [TF, 0], { text: T_SUM }),
  mc("r21", L("Kết quả của vận động viên thế nào?", "What was the athlete's result?"), C(1, "Hạng hai", "Hạng nhất", "Bỏ cuộc"), { text: T_ATH }),
  mc("r22", TFQ("Vận động viên nghe theo lời khuyên của mọi người.", "The athlete followed others' advice."), [TF, 1], { text: T_ATH }),
  mc("r23", L("Tác giả cho rằng nên làm gì?", "What does the author think should be done?"), C(2, "Vừa tăng cường giáo dục vừa siết quy định", "Chỉ siết quy định", "Cấm hoàn toàn mạng"), { text: T_ESS }),
  mc("r24", TFQ("Tác giả nói mọi thông tin trên mạng đều đáng tin.", "The author says all online information is reliable."), [TF, 1], { text: T_ESS }),
];

/* Đề viết/nói (chấm LLM theo thang C1). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (tiếng Nhật không tách từ). */
const writing = [
  { id: "w1", min: 120, kw: ["に基づ", "をめぐ", "に対して", "ざるを得", "かねない"], prompt: L("Viết 8–10 câu bằng thể である về một vấn đề xã hội đang gây tranh luận: nêu bối cảnh (〜をめぐって), căn cứ (〜に基づき), phản ứng (〜に対して), nguy cơ (〜かねない) và buộc phải làm gì (〜ざるを得ない).", "Write 8–10 sentences in である style on a debated social issue: context (〜をめぐって), evidence (〜に基づき), reactions (〜に対して), risk (〜かねない) and what must be done (〜ざるを得ない).") },
  { id: "w2", min: 120, kw: ["お世話になっております", "いただ", "でございます", "ご都合", "お伺い"], prompt: L("Viết một email công việc 8–10 câu cho đối tác bằng kính ngữ đầy đủ: chào, cảm ơn lần gặp trước, báo kết quả xem xét, đề nghị lịch hẹn (ご都合) và lời kết. Dùng お〜になる, ご〜いただく, 〜でございます.", "Write an 8–10 sentence business email to a client in full keigo: greeting, thanks for the last meeting, result of review, proposed time (ご都合) and closing. Use お〜になる, ご〜いただく and 〜でございます.") },
  { id: "w3", min: 120, kw: ["に伴い", "をはじめ", "にわたって", "に際して", "に当たり", "といえども", "ものの"], prompt: L("Viết 8–10 câu bằng tiếng Nhật trang trọng về một xu hướng công nghệ, văn hoá hoặc truyền thông: nêu ví dụ tiêu biểu (〜をはじめ), thay đổi đi kèm (〜に伴い), phạm vi thời gian (〜にわたって), nhượng bộ (〜ものの／〜といえども) và kết luận.", "Write 8–10 sentences in formal Japanese about a technology, culture or media trend: representative example (〜をはじめ), accompanying change (〜に伴い), time span (〜にわたって), concession (〜ものの／〜といえども) and a conclusion.") },
];
const speaking = [
  { id: "s1", min: 60, kw: ["いただ", "でございます", "ご都合", "恐れ入ります", "申し訳"], prompt: L("Nói bằng tiếng Nhật như đang gọi điện cho đối tác: tự giới thiệu, nhờ chuyển máy, đề nghị dời lịch hẹn một cách lịch sự bằng kính ngữ, và nêu lý do.", "Say in Japanese as if phoning a client: introduce yourself, ask to be connected, politely propose rescheduling in keigo and give a reason.") },
  { id: "s2", min: 60, kw: ["ざるを得", "かねない", "ずにはいられ", "ものの", "ながらも", "ようがない"], prompt: L("Nói bằng tiếng Nhật: đưa ý kiến về mạng xã hội hoặc một vấn đề gây tranh luận, dùng 〜ざるを得ない, 〜かねない, 〜ものの, 〜ながらも và 〜ようがない.", "Say in Japanese: give an opinion about social media or a debated issue, using 〜ざるを得ない, 〜かねない, 〜ものの, 〜ながらも and 〜ようがない.") },
  { id: "s3", min: 60, kw: ["に至っては", "といえども", "をものともせず", "要約", "趣旨", "とされている"], prompt: L("Nói bằng tiếng Nhật như tóm tắt một bài viết: nêu ý chính, một ví dụ cực đoan (〜に至っては), một nhượng bộ (〜といえども), một sự vượt khó (〜をものともせず) và kết luận.", "Say in Japanese as if summarising an article: main point, an extreme example (〜に至っては), a concession (〜といえども), overcoming difficulty (〜をものともせず) and a conclusion.") },
];

module.exports = { lang: "ja", level: "C1", minutes: 60, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
