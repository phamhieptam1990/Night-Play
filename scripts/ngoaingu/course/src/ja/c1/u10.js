/* Chương 10: Đọc hiểu tổng hợp và tóm tắt (〜に至っては / 〜といえども / 〜をものともせず) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(10, {
  title: L("Đọc hiểu tổng hợp và tóm tắt", "Integrated reading and summarising"),
  cando: {
    vi: ["Nêu ví dụ cực đoan bằng 〜に至っては", "Nói \"dù là… cũng…\" bằng 〜といえども", "Nói \"bất chấp…\" bằng 〜をものともせず"],
    en: ["I can give an extreme example with 〜に至っては", "I can say \"even…\" with 〜といえども", "I can say \"in spite of…\" with 〜をものともせず"],
  },
  vocab: {
    title: L("Từ vựng: đọc hiểu và tóm tắt", "Vocabulary: reading and summarising"),
    words: [
      W("要約", "yōyaku · ようやく", "tóm tắt", "文章を三百字以内で要約してください。", "Hãy tóm tắt văn bản trong vòng ba trăm chữ."),
      W("趣旨", "shushi · しゅし", "chủ ý, ý chính", "この文章の趣旨は、教育の重要性を訴えることだ。", "Ý chính của văn bản này là nhấn mạnh tầm quan trọng của giáo dục."),
      W("主張", "shuchō · しゅちょう", "chủ trương, quan điểm", "筆者の主張を一文でまとめなさい。", "Hãy gói gọn quan điểm của tác giả trong một câu."),
      W("根拠", "konkyo · こんきょ", "căn cứ", "主張には、明確な根拠が必要だ。", "Quan điểm cần có căn cứ rõ ràng."),
      W("論点", "ronten · ろんてん", "luận điểm", "議論の論点を整理しておく。", "Sắp xếp sẵn các luận điểm của cuộc thảo luận."),
      W("筆者", "hissha · ひっしゃ", "tác giả (bài viết)", "筆者は、環境への配慮を強く求めている。", "Tác giả kêu gọi mạnh mẽ việc quan tâm đến môi trường."),
      W("批判", "hihan · ひはん", "phê phán", "その政策は、各方面から批判された。", "Chính sách đó đã bị phê phán từ nhiều phía."),
      W("概要", "gaiyō · がいよう", "khái quát, tóm lược", "まず、研究の概要を説明します。", "Trước hết tôi xin giải thích khái quát về nghiên cứu."),
      W("結論", "ketsuron · けつろん", "kết luận", "結論から先に述べるのが分かりやすい。", "Nói kết luận trước thì dễ hiểu."),
      W("前提", "zentei · ぜんてい", "tiền đề", "この議論は、景気が回復するという前提に立っている。", "Cuộc thảo luận này dựa trên tiền đề là kinh tế sẽ phục hồi."),
      W("傾向", "keikō · けいこう", "xu hướng", "若者の読書離れが進む傾向にある。", "Có xu hướng giới trẻ ngày càng xa rời việc đọc sách."),
      W("一方", "ippō · いっぽう", "mặt khác", "利点がある一方、課題も少なくない。", "Có ưu điểm, nhưng mặt khác vấn đề cũng không ít."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜に至っては / 〜といえども / 〜をものともせず", "Grammar: 〜に至っては / 〜といえども / 〜をものともせず"),
    body: {
      point: L("Ví dụ cực đoan, nhượng bộ mạnh và bất chấp", "Extreme example, strong concession and defiance"),
      rule: L(
        "N + に至っては = \"còn đến mức như…, riêng…thì\": nêu ví dụ tệ nhất/ cực đoan nhất trong số đã liệt kê, thường mang đánh giá tiêu cực: 忘れ物が多く、田中君に至っては、毎日だ. " +
        "N／普通形 + といえども = \"dù là…, cho dù…\": nhượng bộ trang trọng, dùng để nói \"ngay cả… cũng không ngoại lệ\", vế sau là điều khó tin hoặc chân lý: 専門家といえども、間違えることはある. " +
        "N／V普通形 + (の)をものともせず(に) = \"bất chấp…, không sợ…\": vượt qua khó khăn, nghịch cảnh với tinh thần mạnh mẽ; chỉ dùng cho khó khăn, không dùng cho việc dễ: 反対をものともせず、計画を進めた.",
        "N + に至っては = \"as for…, even…\": names the worst or most extreme case among a list, usually with a negative judgement: 忘れ物が多く、田中君に至っては、毎日だ. " +
        "N / plain form + といえども = \"even if…, even…\": formal concession meaning \"even … is no exception\"; the second clause is a surprising fact or a truth: 専門家といえども、間違えることはある. " +
        "N / V-plain + (の)をものともせず(に) = \"in spite of…, undaunted by…\": overcoming hardship with spirit; only for difficulties, not easy things: 反対をものともせず、計画を進めた."
      ),
      examples: [
        E("この町は不便で、バスは一日に二本、夜に至っては一本もない。", "Thị trấn này bất tiện: xe buýt một ngày hai chuyến, còn buổi tối thì không có chuyến nào."),
        E("彼は遅刻が多く、会議に至っては、一度も時間通りに来たことがない。", "Anh ta hay đi muộn, còn họp thì chưa từng đến đúng giờ lần nào."),
        E("専門家といえども、すべてを知っているわけではない。", "Dù là chuyên gia cũng không phải biết hết mọi thứ."),
        E("子どもといえども、自分の意見を持つ権利がある。", "Dù là trẻ em cũng có quyền có ý kiến của mình."),
        E("彼女は周囲の反対をものともせず、留学を決めた。", "Cô ấy bất chấp sự phản đối của xung quanh mà quyết định đi du học."),
        E("選手たちは、猛烈な暑さをものともせず、最後まで走り抜いた。", "Các vận động viên bất chấp cái nóng khủng khiếp, đã chạy đến cùng."),
      ],
      quiz: [
        fill("専門家___えども、間違えることはある。", "とい", ["とい", "に至っ", "をもの"], ["Mẫu đúng: 〜といえども.", "The pattern is 〜といえども."]),
        mc(["\"困難をものともせず\" nghĩa là gì?", "What does 困難をものともせず mean?"], ["Bất chấp khó khăn", "Vì khó khăn", "Tránh khó khăn"], 0),
        order(["夜に", "至っては、", "電車も", "ない。"]),
        mc(["Câu nào tự nhiên với 〜をものともせず?", "Which sentence is natural with 〜をものともせず?"], ["雨をものともせず、試合を続けた。", "楽な仕事をものともせず、続けた。", "晴れをものともせず、出かけた。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: thầy cô nhận xét bài tóm tắt", "Listening: a teacher comments on a summary"),
    body: {
      dialog: [
        D("A", "この要約は、筆者の趣旨をよくつかんでいますね。", "Bài tóm tắt này nắm rất tốt ý chính của tác giả."),
        D("B", "ありがとうございます。論点を三つに整理しました。", "Em cảm ơn thầy. Em đã sắp xếp thành ba luận điểm."),
        D("A", "ただ、結論に至っては、少し長すぎます。", "Có điều, riêng phần kết luận thì hơi dài quá."),
        D("B", "はい。根拠を全部書いてしまいました。", "Vâng. Em đã viết hết cả căn cứ."),
        D("A", "要約では、専門家といえども、細かい点は省くものです。", "Trong tóm tắt, dù là chuyên gia cũng lược bỏ các chi tiết nhỏ."),
        D("B", "分かりました。どこを削ればいいでしょうか。", "Em hiểu rồi. Em nên lược bỏ chỗ nào ạ?"),
        D("A", "例を一つに絞ることです。この筆者は、批判をものともせず、主張を貫いています。", "Hãy chọn lại chỉ một ví dụ. Tác giả này bất chấp chỉ trích vẫn giữ vững quan điểm."),
        D("B", "では、その点を中心にまとめ直します。", "Vậy em sẽ viết lại tập trung vào điểm đó."),
      ],
      quiz: [
        mc(["Bài tóm tắt có điểm tốt nào?", "What is good about the summary?"], ["Nắm tốt ý chính của tác giả", "Rất ngắn", "Không có luận điểm"], 0),
        mc(["Vấn đề của phần kết luận là gì?", "What is the issue with the conclusion?"], ["Hơi dài quá", "Quá ngắn", "Không có"], 0),
        listen("批判をものともせず、主張を貫いています。", ["批判をものともせず、主張を貫いています。", "批判を気にして、主張を変えています。", "批判をものともせず、主張を変えています。"], 0),
        mc(["Thầy khuyên làm gì?", "What does the teacher advise?"], ["Giữ nguyên", "Chọn lại một ví dụ", "Viết thêm ví dụ"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tóm tắt một bài viết", "Talk to the AI teacher: summarising an article"),
    body: {
      goal: L("Tóm tắt một bài viết và nêu ý kiến: dùng 〜に至っては để nêu ví dụ cực đoan, 〜といえども để nhượng bộ, 〜をものともせず để nói về sự vượt khó.", "Summarise an article and give an opinion: use 〜に至っては for extreme examples, 〜といえども for concession and 〜をものともせず for overcoming difficulty."),
      mustUse: ["に至っては", "といえども", "をものともせず", "ようやく"],
      opener: { t: "最近読んだ記事を、三十秒で要約してもらえますか。", vi: "Bạn có thể tóm tắt bài báo vừa đọc gần đây trong ba mươi giây không?" },
      persona: "buddy",
      sit: "discussion",
      rubric: R(["Dùng đúng 〜に至っては / 〜といえども / 〜をものともせず", "Uses 〜に至っては / 〜といえども / 〜をものともせず correctly"], ["Tóm tắt gọn, có luận điểm và kết luận", "Concise summary with points and conclusion"], ["Mạch lạc, nói trôi chảy", "Coherent, fluent delivery"]),
    },
  },
  task: {
    title: L("Bài tập: tóm tắt và nêu quan điểm", "Task: summarising and stating a view"),
    body: {
      kind: "speak",
      prompt: L("Nói 5 đến 6 câu: tóm tắt một bài viết, nêu ví dụ cực đoan (〜に至っては), một nhượng bộ (〜といえども) và một sự vượt khó (〜をものともせず).", "Say 5 to 6 sentences: summarise an article, give an extreme example (〜に至っては), a concession (〜といえども) and overcoming difficulty (〜をものともせず)."),
      model: { t: "この記事は、若者の読書離れを取り上げています。月に一冊も読まない人が多く、学生に至っては半数に上ります。しかし、忙しいといえども、読書の時間は作れるはずです。困難をものともせず、読書を続ける人もいます。", vi: "Bài báo này đề cập đến việc giới trẻ xa rời đọc sách. Nhiều người không đọc nổi một cuốn mỗi tháng, riêng sinh viên thì lên đến một nửa. Nhưng dù bận rộn vẫn có thể dành thời gian đọc. Cũng có người bất chấp khó khăn vẫn tiếp tục đọc." },
      rubric: R(["Dùng đủ ba mẫu câu đúng", "Uses all three patterns correctly"], ["Tóm tắt gọn, lập luận rõ", "Concise summary, clear reasoning"], ["Nói trôi chảy, trang trọng", "Fluent, formal delivery"]),
    },
  },
  test: [
    mc(["\"要約\" nghĩa là gì?", "What does 要約 mean?"], ["Tóm tắt", "Phê phán", "Tiền đề"], 0),
    mc(["\"根拠\" nghĩa là gì?", "What does 根拠 mean?"], ["Kết luận", "Căn cứ", "Xu hướng"], 1),
    mc(["\"筆者\" nghĩa là gì?", "What does 筆者 mean?"], ["Tác giả bài viết", "Người đọc", "Thầy giáo"], 0),
    mc(["\"専門家といえども\" nghĩa là gì?", "What does 専門家といえども mean?"], ["Vì là chuyên gia", "Dù là chuyên gia", "Để thành chuyên gia"], 1),
    fill("三百字以内で文章を___してください。", "要約", ["要約", "批判", "傾向"]),
    fill("夜___至っては、バスが一本もない。", "に", ["に", "を", "と"]),
    fill("専門家___えども、ミスはある。", "とい", ["とい", "をもの", "に至っ"]),
    fill("彼は病気___ものともせず、働いた。", "を", ["を", "に", "が"]),
    order(["批判を", "ものともせず", "実行した。"]),
    order(["子どもと", "いえども、", "責任が", "ある。"]),
    listen("結論から先に述べるのが分かりやすい。", ["結論から先に述べるのが分かりやすい。", "結論を後に述べるのが分かりやすい。", "概要から先に述べるのが分かりやすい。"], 0),
    listen("議論の論点を整理しておく。", ["議論の論点を整理しておく。", "議論の論点を忘れておく。", "議論の結論を整理しておく。"], 0),
  ],
});
