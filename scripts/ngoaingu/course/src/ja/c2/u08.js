/* Chương 8: Từ vựng chuyên ngành: y tế, kinh tế, pháp luật (〜に即して / 〜に基づき / 〜をもって / 〜に至る) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(8, {
  title: L("Từ vựng chuyên ngành: y tế, kinh tế, pháp luật", "Specialised vocabulary: medicine, economics and law"),
  cando: {
    vi: ["Dùng từ chuyên ngành y tế, kinh tế, pháp luật trong ngữ cảnh đúng", "Dùng 〜に即して, 〜に基づき, 〜をもって, 〜に至る trong văn bản chính thức", "Hiểu thông báo, điều khoản và bản tin chuyên ngành ở mức đại ý và chi tiết chính"],
    en: ["I can use medical, economic and legal terms in the right context", "I can use 〜に即して, 〜に基づき, 〜をもって and 〜に至る in formal texts", "I can follow notices, clauses and specialist news for gist and main details"],
  },
  vocab: {
    title: L("Từ vựng: y tế, kinh tế, pháp luật", "Vocabulary: medicine, economics, law"),
    words: [
      W("診断", "shindan · しんだん", "chẩn đoán", "医師は慎重に診断を下した。", "Bác sĩ đã đưa ra chẩn đoán một cách thận trọng."),
      W("症状", "shōjō · しょうじょう", "triệu chứng", "症状が改善する兆しが見られない。", "Chưa thấy dấu hiệu triệu chứng được cải thiện."),
      W("治療", "chiryō · ちりょう", "điều trị", "早期の治療が回復の鍵となる。", "Điều trị sớm là chìa khoá của hồi phục."),
      W("景気", "keiki · けいき", "tình hình kinh tế", "景気の回復には時間がかかる。", "Kinh tế phục hồi cần có thời gian."),
      W("金利", "kinri · きんり", "lãi suất", "中央銀行は金利の引き上げを決定した。", "Ngân hàng trung ương đã quyết định nâng lãi suất."),
      W("赤字", "akaji · あかじ", "thâm hụt, lỗ", "財政赤字が年々拡大している。", "Thâm hụt tài chính ngày càng mở rộng qua từng năm."),
      W("契約", "keiyaku · けいやく", "hợp đồng", "契約を結ぶ前に条項を精査する。", "Trước khi ký hợp đồng thì xem xét kỹ các điều khoản."),
      W("違反", "ihan · いはん", "vi phạm", "規約に違反した場合は、罰則が科される。", "Nếu vi phạm quy ước, sẽ bị xử phạt."),
      W("判決", "hanketsu · はんけつ", "bản án, phán quyết", "裁判所は被告に無罪の判決を言い渡した。", "Toà án tuyên bị cáo vô tội."),
      W("原告", "genkoku · げんこく", "nguyên đơn", "原告は損害賠償を求めている。", "Nguyên đơn yêu cầu bồi thường thiệt hại."),
      W("施行", "shikō · しこう", "thi hành, có hiệu lực", "新しい法律は来月から施行される。", "Luật mới có hiệu lực từ tháng sau."),
      W("責任", "sekinin · せきにん", "trách nhiệm", "管理者は責任を負う。", "Người quản lý chịu trách nhiệm."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜に即して / 〜に基づき / 〜をもって / 〜に至る", "Grammar: 〜に即して / 〜に基づき / 〜をもって / 〜に至る"),
    body: {
      point: L("Mẫu câu của văn bản chính thức, pháp lý, y khoa", "Patterns of official, legal and medical texts"),
      rule: L(
        "〜に即して (〜に即し) = \"bám sát, theo đúng\" thực tế/quy tắc: 事実に即して判断する. 〜に基づき (〜に基づいて) = \"dựa trên\" (căn cứ, luật, dữ liệu): 法律に基づき処罰する. " +
        "〜をもって = \"bằng, kể từ (thời điểm)\" kiểu trang trọng: 本日をもって営業を終了いたします (chấm dứt kể từ hôm nay). 〜に至る = \"đi đến, dẫn đến (kết quả cuối)\": 訴訟に至った. 〜に至っては = \"đến cả…, đến mức…\" (nêu ví dụ cực đoan).",
        "〜に即して (〜に即し) = \"in line with\" reality/rules: 事実に即して判断する. 〜に基づき (〜に基づいて) = \"based on\" (grounds, law, data): 法律に基づき処罰する. " +
        "〜をもって = \"by means of; as of (a time)\" in formal style: 本日をもって営業を終了いたします (we cease operations as of today). 〜に至る = \"to reach, to end up at\": 訴訟に至った. 〜に至っては = \"as for…, even…\" (extreme example)."
      ),
      examples: [
        E("実態に即して制度を見直す必要がある。", "Cần xem lại chế độ cho sát với thực trạng."),
        E("医師は検査結果に基づき、治療方針を決定した。", "Bác sĩ đã quyết định phương châm điều trị dựa trên kết quả xét nghiệm."),
        E("契約書に基づいて、損害賠償を請求する。", "Yêu cầu bồi thường thiệt hại dựa trên văn bản hợp đồng."),
        E("当店は、本日をもって閉店いたします。", "Cửa hàng chúng tôi sẽ đóng cửa kể từ hôm nay."),
        E("話し合いは決裂し、ついに訴訟に至った。", "Cuộc thương lượng đổ vỡ và cuối cùng dẫn đến kiện tụng."),
        E("この会社は、赤字どころか、倒産に至る恐れもある。", "Công ty này đâu chỉ lỗ, mà còn có nguy cơ phá sản."),
      ],
      quiz: [
        fill("事実に___して判断する。", "即", ["即", "基", "至"], ["Cần \"即\": 〜に即して = theo đúng thực tế.", "The blank is 即: 〜に即して = in line with reality."]),
        mc(["\"本日をもって営業終了\" nghĩa là gì?", "What does 本日をもって営業終了 mean?"], ["Kết thúc kinh doanh kể từ hôm nay", "Chỉ hôm nay mới mở", "Hôm nay mở lại"], 0),
        order(["法律に", "基づき", "処罰する。"]),
        mc(["\"訴訟に至る\" nghĩa là gì?", "What does 訴訟に至る mean?"], ["Dẫn đến kiện tụng", "Rút lại kiện tụng", "Tránh kiện tụng"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: bản tin về luật mới", "Listening: a news item on a new law"),
    body: {
      dialog: [
        D("A", "ニュースによると、新しい法律が来月から施行されるそうです。", "Theo bản tin, luật mới sẽ có hiệu lực từ tháng sau."),
        D("B", "どのような内容ですか。", "Nội dung như thế nào vậy?"),
        D("A", "契約に基づく情報の管理が厳しくなり、違反した場合は罰則が科されます。", "Việc quản lý thông tin dựa trên hợp đồng sẽ chặt chẽ hơn, nếu vi phạm sẽ bị xử phạt."),
        D("B", "企業の責任が重くなるということですね。", "Tức là trách nhiệm của doanh nghiệp nặng hơn nhỉ."),
        D("A", "ええ。景気が悪いなかで、負担が増えると心配する声も出ています。", "Vâng. Trong lúc kinh tế đang xấu, cũng có tiếng lo ngại gánh nặng sẽ tăng."),
        D("B", "実態に即した運用が求められますね。", "Cần có cách vận hành sát với thực tế nhỉ."),
        D("A", "ところで、お母さんの診断結果はどうでしたか。", "À mà, kết quả chẩn đoán của mẹ bạn thế nào?"),
        D("B", "症状は軽く、早期の治療で回復するそうです。", "Triệu chứng nhẹ, nghe nói điều trị sớm thì sẽ hồi phục."),
      ],
      quiz: [
        mc(["Luật mới có hiệu lực khi nào?", "When does the new law take effect?"], ["Tháng sau", "Hôm nay", "Năm sau"], 0),
        mc(["Nếu vi phạm thì sao?", "What happens in case of violation?"], ["Bị xử phạt", "Được miễn", "Phải đi học"], 0),
        listen("早期の治療で回復するそうです。", ["早期の治療で回復するそうです。", "治療しても回復しない。", "治療は必要ない。"], 0),
        mc(["Điều gì gây lo ngại cho doanh nghiệp?", "What worries companies?"], ["Gánh nặng tăng", "Thuế giảm", "Lãi suất giảm"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tin tức chuyên ngành", "Talk to the AI teacher: specialist news"),
    body: {
      goal: L("Nói về một tin tức y tế, kinh tế hoặc pháp luật: dùng 〜に基づき, 〜に即して, 〜に至る.", "Discuss a medical, economic or legal news item using 〜に基づき, 〜に即して and 〜に至る."),
      mustUse: ["にもとづき", "にそくして", "にいたる", "しこう"],
      opener: { t: "最近の経済や医療、法律のニュースで、気になったものはありますか。", vi: "Gần đây có tin tức kinh tế, y tế hay pháp luật nào khiến bạn bận tâm không?" },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng 〜に基づき / 〜に即して / 〜に至る", "Uses 〜に基づき / 〜に即して / 〜に至る correctly"], ["Dùng từ chuyên ngành đúng ngữ cảnh", "Uses specialist terms in context"], ["Trang trọng, mạch lạc", "Formal and coherent"]),
    },
  },
  task: {
    title: L("Bài tập: tóm tắt một bản tin", "Task: summarising a news item"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu tóm tắt một tin (luật, y tế hoặc kinh tế): nêu nội dung, căn cứ (〜に基づき) và hệ quả (〜に至る).", "Say 4 to 5 sentences summarising a news item (law, medicine or economy): content, grounds (〜に基づき) and result (〜に至る)."),
      model: { t: "新しい法律が来月から施行されます。契約に基づき情報を管理し、違反した場合は罰則が科されます。企業の責任が重くなり、実態に即した運用が求められています。", vi: "Luật mới có hiệu lực từ tháng sau. Quản lý thông tin dựa trên hợp đồng, nếu vi phạm sẽ bị xử phạt. Trách nhiệm của doanh nghiệp nặng hơn và cần vận hành sát thực tế." },
      rubric: R(["Tóm tắt đúng nội dung và căn cứ", "Summarises content and grounds accurately"], ["Dùng đúng mẫu câu trang trọng", "Uses formal patterns correctly"], ["Rõ ràng, khách quan", "Clear and objective"]),
    },
  },
  test: [
    mc(["\"判決\" nghĩa là gì?", "What does 判決 mean?"], ["Bản án", "Hợp đồng", "Triệu chứng"], 0),
    mc(["\"金利\" nghĩa là gì?", "What does 金利 mean?"], ["Lãi suất", "Thâm hụt", "Tình hình kinh tế"], 0),
    mc(["\"施行\" nghĩa là gì?", "What does 施行 mean?"], ["Thi hành, có hiệu lực", "Huỷ bỏ", "Đề xuất"], 0),
    mc(["\"原告\" nghĩa là gì?", "What does 原告 mean?"], ["Nguyên đơn", "Bị cáo", "Thẩm phán"], 0),
    fill("契約書に___き、請求する。", "基づ", ["基づ", "即し", "至り"], ["〜に基づき = dựa trên.", "〜に基づき = based on."]),
    fill("本日___もって、営業を終了します。", "を", ["を", "に", "で"]),
    fill("事実に___して判断する。", "即", ["即", "従", "伴"]),
    fill("話し合いは決裂し、訴訟に___った。", "至", ["至", "基", "即"]),
    order(["法律に", "基づき", "判断する。"]),
    order(["本日を", "もって", "閉店いたします。"]),
    listen("新しい法律は来月から施行される。", ["新しい法律は来月から施行される。", "新しい法律は廃止された。", "新しい法律は去年施行された。"], 0),
    listen("財政赤字が年々拡大している。", ["財政赤字が年々拡大している。", "財政赤字が縮小している。", "財政黒字が拡大している。"], 0),
  ],
});
