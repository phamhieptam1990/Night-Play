"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Nhật C2 (≈ JLPT N1 trở lên). CHỜ NGƯỜI BẢN NGỮ DUYỆT. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Hình dạng giống ja-b2.js: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2); viết/nói chấm bằng LLM theo thang C2.
   Văn bản tiếng Nhật dùng chữ Hán thông dụng, không dấu cách, khớp từ vựng + ngữ pháp 10 chương scripts/ngoaingu/course/src/ja/c2. Đáp án đọc/nghe dùng tiếng Việt.
   Đúng/sai dùng 〇 (đúng) và × (sai). Hàm C đặt đáp án đúng vào vị trí pos để các vị trí đáp án phân bố đều. */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, ch, extra) => ({ id, q, choices: ch[0], a: ch[1], ...extra });
const C = (pos, right, w1, w2) => { const c = [w1, w2]; c.splice(pos, 0, right); return [c, pos]; };
const TF = ["〇", "×"];
const TFQ = (vi, en) => L("Đúng (〇) hay sai (×): " + vi, "True (〇) or false (×): " + en);

const listening = [
  mc("l01", L("Người nói muốn nói gì?", "What does the speaker mean?"), C(0, "Rất bận rộn", "Rất nhàn rỗi", "Đang ngủ"), { tts: "今は猫の手も借りたいほど忙しい。" }),
  mc("l02", L("Người nói đánh giá thế nào?", "How does the speaker evaluate it?"), C(1, "Chuyện đã rồi, không cứu vãn được", "Chuyện sắp thành công", "Chuyện chưa bắt đầu"), { tts: "今さら後悔しても、後の祭りだ。" }),
  mc("l03", L("Người nói cho rằng điều gì?", "What does the speaker believe?"), C(2, "Người làm giáo viên phải có tư cách xứng đáng", "Giáo viên không cần học", "Giáo viên nên nghỉ sớm"), { tts: "教師たる者、常に学び続けなければならない。" }),
  mc("l04", L("Người nói mô tả điều gì?", "What does the speaker describe?"), C(0, "Bữa tiệc toàn đồ ăn ngon", "Bữa tiệc không có đồ ăn", "Bữa tiệc quá ồn"), { tts: "今夜は御馳走ずくめの宴だった。" }),
  mc("l05", L("Người nói cho rằng điều gì?", "What does the speaker believe?"), C(1, "Hành vi như vậy không được phép xảy ra", "Hành vi như vậy là bình thường", "Hành vi như vậy rất đáng khen"), { tts: "公務員にあるまじき行為だ。" }),
  mc("l06", L("Xã luận nói gì?", "What does the editorial say?"), C(2, "Chính phủ nên có biện pháp triệt để", "Chính phủ nên giảm thuế", "Chính phủ nên giải tán"), { tts: "政府は抜本的な対策を講じるべきだと言わざるを得ない。" }),
  mc("l07", L("Tác giả phê phán điều gì?", "What does the author criticise?"), C(0, "Chỉ thấy lợi ích trước mắt", "Thiếu tiền", "Thiếu nhân lực"), { tts: "目先の利益にとらわれた政策は、批判を免れない。" }),
  mc("l08", L("Nghiên cứu này cho thấy gì?", "What does the study show?"), C(1, "Điều này có liên quan đến thói quen sống", "Điều này không liên quan gì", "Điều này chưa được nghiên cứu"), { tts: "本研究は、この現象が生活習慣と関連することを示唆している。" }),
  mc("l09", L("Người nói nói gì về kết quả?", "What does the speaker say about the results?"), C(2, "Còn cần nghiên cứu thêm", "Đã kết luận hoàn toàn", "Kết quả sai"), { tts: "今後の検討を要する課題が残されている。" }),
  mc("l10", L("Người nói phản bác điều gì?", "What does the speaker rebut?"), C(0, "Ý kiến cho rằng chi phí là vấn đề lớn nhất", "Ý kiến cho rằng cần thêm thời gian", "Ý kiến cho rằng nên huỷ bỏ"), { tts: "費用が最大の問題だという指摘には、賛成しかねます。" }),
  mc("l11", L("Người nói có lập trường nào?", "What is the speaker's stance?"), C(1, "Ủng hộ có điều kiện", "Hoàn toàn phản đối", "Không có ý kiến"), { tts: "条件付きではありますが、賛成いたします。" }),
  mc("l12", L("Người nói chỉ ra điều gì?", "What does the speaker point out?"), C(2, "Lập luận của đối phương thiếu căn cứ", "Lập luận của đối phương rất vững", "Đối phương nói quá nhanh"), { tts: "その主張は、根拠に乏しいと言わざるを得ません。" }),
  mc("l13", L("Sương mù được ví như gì?", "What is the fog compared to?"), C(0, "Một sinh vật sống", "Một bức tường", "Một chiếc khăn"), { tts: "霧の町は、生き物であるかのようだった。" }),
  mc("l14", L("Quang cảnh đêm lễ hội thế nào?", "What was the festival night like?"), C(1, "Sáng hệt như ban ngày", "Tối om", "Rất vắng"), { tts: "祭りの夜は、昼さながらの明るさだった。" }),
  mc("l15", L("Người nói nhận xét gì về cuốn tiểu thuyết?", "What does the speaker say about the novel?"), C(2, "Kết thúc để lại dư âm sâu", "Kết thúc rất vội vàng", "Kết thúc gây khó chịu"), { tts: "結末は、深い余韻を残している。" }),
  mc("l16", L("Câu nào được nói bằng phương ngữ Kansai?", "What does the Kansai speaker say?"), C(0, "Không biết", "Sẽ biết", "Đã biết"), { tts: "そんなん、知らへんよ。" }),
  mc("l17", L("Người nói nói gì?", "What does the speaker say?"), C(1, "Mình lỡ quên ví", "Mình mua ví mới", "Ví bị mất cắp"), { tts: "財布を忘れちゃった。" }),
  mc("l18", L("Người nói khuyên điều gì?", "What does the speaker advise?"), C(2, "Dùng từ khác nhau tuỳ hoàn cảnh", "Chỉ dùng tiếng lóng", "Không dùng phương ngữ"), { tts: "場面によって言葉を使い分けるべきだ。" }),
  mc("l19", L("Bản tin nói gì?", "What does the news say?"), C(0, "Luật mới có hiệu lực từ tháng sau", "Luật mới bị huỷ", "Luật mới đã có hiệu lực"), { tts: "新しい法律は、来月から施行される。" }),
  mc("l20", L("Tòa án đã làm gì?", "What did the court do?"), C(1, "Tuyên bị cáo vô tội", "Tuyên bị cáo có tội", "Hoãn phiên toà"), { tts: "裁判所は、被告に無罪の判決を言い渡した。" }),
  mc("l21", L("Cửa hàng thông báo gì?", "What does the shop announce?"), C(2, "Đóng cửa kể từ hôm nay", "Giảm giá hôm nay", "Mở thêm chi nhánh"), { tts: "当店は、本日をもって閉店いたします。" }),
  mc("l22", L("Người nói bày tỏ điều gì?", "What does the speaker express?"), C(0, "Lòng biết ơn vô cùng", "Sự tức giận", "Sự lo lắng"), { tts: "皆様のご支援に、感謝の限りです。" }),
  mc("l23", L("Người nói đang làm gì?", "What is the speaker doing?"), C(1, "Phát biểu khai mạc", "Xin nghỉ việc", "Hỏi đường"), { tts: "開会に際しまして、一言ご挨拶申し上げます。" }),
  mc("l24", L("Người nói cho rằng điều gì?", "What does the speaker believe?"), C(2, "Nói vậy cũng không quá lời", "Nói vậy là quá lời", "Không thể nói vậy"), { tts: "この一冊が人生を変えたと言っても過言ではない。" }),
];

const T_IDM = "最近は、締め切りが重なって猫の手も借りたいほど忙しい。しかし、石の上にも三年と言うように、粘り強く続ければ必ず報われると信じている。";
const T_BUN = "教師たる者、生徒の模範でなければならない。先日、ある教師が生徒に暴言を吐いたという報道があったが、教育者にあるまじき行為であると言わざるを得ない。";
const T_EDT = "少子化が加速するなか、政府は目先の対策に終始している。抜本的な改革に踏み切らない限り、問題は深刻化するばかりである。この姿勢は、批判を免れない。";
const T_ACD = "本稿では、都市部の若者の読書量について考察する。調査の結果、読書量は生活習慣と関連することが示唆された。ただし、因果関係の解明は今後の課題である。";
const T_DEB = "ご指摘の点には、一定の理解を示します。しかし、導入の費用だけを理由に反対することには賛成しかねます。長期的には、費用を上回る利益が見込まれるからです。";
const T_LIT = "この小説では、霧が主人公の不安の象徴として描かれている。霧に包まれた町は、生き物であるかのように息づいている。結末は暗示にとどめられ、読後に深い余韻が残る。";
const T_DLC = "上京して二十年、私は標準語で話すようになったが、故郷に帰ると、つい方言が出てしまう。方言には、親しみが湧くという良さがある。場面によって使い分けることが大切だと思う。";
const T_LAW = "新しい法律は来月から施行される。契約に基づく情報管理が厳格化され、違反した場合には罰則が科される。企業の責任が重くなる一方、運用の実態に即した配慮を求める声もある。";
const T_SPC = "卒業生の皆さん、ご卒業おめでとうございます。社会に出るにあたり、周囲への感謝を忘れないでください。保護者の皆様ならびに先生方のご支援に、感謝の限りです。";
const T_TRN = "翻訳には、原文に忠実な直訳と、意味を重視する意訳がある。文脈やニュアンスを無視した直訳は、不自然な文になりやすい。的確な翻訳は、読者の理解を左右すると言っても過言ではない。";
const T_MED = "医師は、検査結果に基づき診断を下した。症状は軽く、早期に治療を始めれば回復が見込まれるという。家族は、胸をなでおろした。";
const T_ECO = "中央銀行は、景気の回復を受けて金利の引き上げを決定した。企業の借入負担が増える一方、預金者には利点がある。専門家は、赤字国債の問題に言及する必要があると指摘している。";

const reading = [
  mc("r01", L("Người viết cảm thấy thế nào gần đây?", "How does the writer feel lately?"), C(0, "Bận đến mức không kịp xoay xở", "Rất nhàn nhã", "Rất buồn chán"), { text: T_IDM }),
  mc("r02", TFQ("Người viết tin rằng kiên trì sẽ được đền đáp.", "The writer believes perseverance will be rewarded."), [TF, 0], { text: T_IDM }),
  mc("r03", L("Tác giả phê phán điều gì?", "What does the author criticise?"), C(1, "Hành vi của một giáo viên", "Học sinh lười", "Chương trình học"), { text: T_BUN }),
  mc("r04", TFQ("Tác giả cho rằng giáo viên phải là tấm gương cho học sinh.", "The author thinks teachers should be role models."), [TF, 0], { text: T_BUN }),
  mc("r05", L("Xã luận nhận xét gì về chính phủ?", "What does the editorial say about the government?"), C(2, "Chỉ lo đối phó trước mắt", "Cải cách mạnh mẽ", "Không quan tâm đến dân"), { text: T_EDT }),
  mc("r06", TFQ("Xã luận cho rằng vấn đề sẽ tự giải quyết.", "The editorial thinks the problem will solve itself."), [TF, 1], { text: T_EDT }),
  mc("r07", L("Cuộc điều tra cho thấy điều gì?", "What does the survey suggest?"), C(0, "Lượng đọc có liên quan đến thói quen sống", "Thanh niên không đọc sách", "Đọc sách làm giảm thu nhập"), { text: T_ACD }),
  mc("r08", TFQ("Quan hệ nhân quả đã được làm sáng tỏ hoàn toàn.", "The causal relationship has been fully clarified."), [TF, 1], { text: T_ACD }),
  mc("r09", L("Người nói phản đối điều gì?", "What does the speaker object to?"), C(1, "Phản đối chỉ vì chi phí", "Đề xuất kéo dài thời gian", "Thay đổi nhân sự"), { text: T_DEB }),
  mc("r10", TFQ("Người nói cho rằng về lâu dài lợi ích sẽ vượt chi phí.", "The speaker thinks long-term benefits will exceed costs."), [TF, 0], { text: T_DEB }),
  mc("r11", L("Sương mù trong tiểu thuyết tượng trưng cho điều gì?", "What does the fog symbolise in the novel?"), C(2, "Nỗi bất an của nhân vật chính", "Niềm vui", "Mùa xuân"), { text: T_LIT }),
  mc("r12", TFQ("Phần kết được viết rất rõ ràng.", "The ending is written explicitly."), [TF, 1], { text: T_LIT }),
  mc("r13", L("Khi về quê, người viết thế nào?", "What happens when the writer goes home?"), C(0, "Vô tình nói phương ngữ", "Chỉ nói tiếng chuẩn", "Không nói gì"), { text: T_DLC }),
  mc("r14", TFQ("Người viết cho rằng không nên phân biệt cách nói theo hoàn cảnh.", "The writer thinks speech should not vary by situation."), [TF, 1], { text: T_DLC }),
  mc("r15", L("Điều gì xảy ra nếu vi phạm luật mới?", "What happens if the new law is violated?"), C(1, "Bị xử phạt", "Được cảnh cáo miệng", "Không có gì"), { text: T_LAW }),
  mc("r16", TFQ("Có người đề nghị quan tâm đến thực tế khi vận hành.", "Some call for consideration of actual operation."), [TF, 0], { text: T_LAW }),
  mc("r17", L("Người nói khuyên tốt nghiệp sinh điều gì?", "What does the speaker ask the graduates?"), C(2, "Đừng quên lòng biết ơn", "Đừng đi du học", "Hãy nghỉ ngơi"), { text: T_SPC }),
  mc("r18", TFQ("Bài phát biểu có lời cảm ơn phụ huynh và thầy cô.", "The speech thanks parents and teachers."), [TF, 0], { text: T_SPC }),
  mc("r19", L("Dịch sát chữ có xu hướng gì?", "What tendency does literal translation have?"), C(0, "Dễ thành câu thiếu tự nhiên", "Luôn chính xác", "Luôn ngắn gọn"), { text: T_TRN }),
  mc("r20", TFQ("Dịch ý coi trọng ý nghĩa.", "Free translation emphasises meaning."), [TF, 0], { text: T_TRN }),
  mc("r21", L("Bác sĩ đưa ra chẩn đoán dựa vào đâu?", "What did the doctor base the diagnosis on?"), C(1, "Kết quả xét nghiệm", "Lời kể của gia đình", "Kinh nghiệm cá nhân"), { text: T_MED }),
  mc("r22", TFQ("Triệu chứng nặng và khó hồi phục.", "The symptoms are severe and recovery is unlikely."), [TF, 1], { text: T_MED }),
  mc("r23", L("Ngân hàng trung ương đã quyết định gì?", "What did the central bank decide?"), C(2, "Nâng lãi suất", "Giảm lãi suất", "Giữ nguyên lãi suất"), { text: T_ECO }),
  mc("r24", TFQ("Người gửi tiền được lợi từ việc này.", "Depositors benefit from this."), [TF, 0], { text: T_ECO }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số ký tự tối thiểu mong đợi (tiếng Nhật không tách từ). */
const writing = [
  { id: "w1", min: 150, kw: ["であろう", "と言えよう", "に他ならない", "を免れない", "ざるを得ない"], prompt: L("Viết bài luận 8–10 câu bằng văn phong luận thuyết (である) về một vấn đề xã hội: nêu luận điểm, căn cứ (〜に基づき), phản biện và kết luận bằng 〜と言えよう hoặc 〜に他ならない. Dùng ít nhất một thành ngữ hoặc cụm văn ngữ (〜ざるを得ない, 〜たる者...).", "Write an 8–10 sentence argumentative essay (である style) on a social issue: thesis, grounds (〜に基づき), rebuttal and a conclusion with 〜と言えよう or 〜に他ならない. Use at least one idiom or literary phrase (〜ざるを得ない, 〜たる者…).") },
  { id: "w2", min: 150, kw: ["かのよう", "さながら", "象徴", "余韻", "比喩"], prompt: L("Viết bài cảm nhận 8–10 câu về một tác phẩm văn học: chỉ ra ít nhất một ẩn dụ hoặc biểu tượng, dùng 〜かのようだ và 〜さながら, và nói về dư âm của tác phẩm.", "Write an 8–10 sentence response to a literary work: identify at least one metaphor or symbol, use 〜かのようだ and 〜さながら, and describe the work's lingering effect.") },
  { id: "w3", min: 150, kw: ["に際して", "にあたり", "ならびに", "の限りです", "謹んで"], prompt: L("Viết một bài diễn văn 8–10 câu cho một buổi lễ (tốt nghiệp hoặc khai mạc): chào quan khách (ならびに), dùng 〜に際して hoặc 〜にあたり, bày tỏ lòng biết ơn (〜の限りです) và lời chúc.", "Write an 8–10 sentence address for a ceremony (graduation or opening): greet guests (ならびに), use 〜に際して or 〜にあたり, express gratitude (〜の限りです) and a good wish.") },
];
const speaking = [
  { id: "s1", min: 60, kw: ["ざるを得ない", "と言えよう", "に他ならない", "基づき", "にもかかわらず"], prompt: L("Nói bằng tiếng Nhật 6–8 câu: nêu quan điểm về một vấn đề xã hội, dẫn căn cứ (〜に基づき), phản bác ý kiến trái chiều một cách lịch sự và kết luận bằng 〜と言えよう.", "Say 6–8 sentences in Japanese: state a view on a social issue, cite grounds (〜に基づき), politely rebut an opposing opinion and conclude with 〜と言えよう.") },
  { id: "s2", min: 60, kw: ["使い分ける", "方言", "ちゃう", "ニュアンス", "言い換える"], prompt: L("Nói bằng tiếng Nhật: so sánh cách nói thân mật/phương ngữ và cách nói trang trọng, diễn đạt lại một câu theo hai cách khác nhau và nói về sắc thái. Dùng 使い分ける và 言い換える.", "Say in Japanese: compare casual/dialect speech with formal speech, paraphrase one sentence in two ways and discuss the nuance. Use 使い分ける and 言い換える.") },
  { id: "s3", min: 60, kw: ["に際して", "にあたり", "ならびに", "の限りです", "謹んで"], prompt: L("Phát biểu bằng tiếng Nhật như một lời khai mạc hoặc diễn văn chúc mừng: chào quan khách, nhân dịp (〜に際して / 〜にあたり), lời cảm tạ (〜の限りです) và lời chúc.", "Speak in Japanese as an opening or congratulatory address: greet guests, mark the occasion (〜に際して / 〜にあたり), thank them (〜の限りです) and offer a good wish.") },
];

module.exports = { lang: "ja", level: "C2", minutes: 75, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
