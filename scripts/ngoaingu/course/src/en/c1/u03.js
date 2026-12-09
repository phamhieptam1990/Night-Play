/* Chương 3: Luật, chính sách, xã hội (thức giả định / trang trọng) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(3, {
  title: L("Luật, chính sách và xã hội", "Law, policy and society"),
  cando: {
    vi: ["Dùng thức giả định sau suggest, insist, recommend, essential", "Dùng would rather, as if, if only để nói điều không có thật", "Thảo luận một đề xuất chính sách bằng văn phong trang trọng"],
    en: ["I can use the subjunctive after suggest, insist, recommend and essential", "I can use would rather, as if and if only for unreal situations", "I can discuss a policy proposal in formal language"],
  },
  vocab: {
    title: L("Từ vựng: luật, chính sách và xã hội", "Vocabulary: law, policy and society"),
    words: [
      { t: "legislation", vi: "luật pháp, văn bản luật", ipa: "ˌlɛdʒɪˈsleɪʃən", ex: "New legislation will protect tenants.", exVi: "Luật mới sẽ bảo vệ người thuê nhà." },
      { t: "enforce", vi: "thi hành, bắt buộc tuân thủ", ipa: "ɛnˈfɔrs", ex: "It is hard to enforce the ban on littering.", exVi: "Rất khó thi hành lệnh cấm xả rác." },
      { t: "loophole", vi: "kẽ hở (của luật)", ipa: "ˈluphoʊl", ex: "Some firms use a loophole to avoid tax.", exVi: "Một số công ty lợi dụng kẽ hở để tránh thuế." },
      { t: "turn a blind eye", vi: "nhắm mắt làm ngơ", ipa: "tɜrn ə blaɪnd aɪ", ex: "Officials should not turn a blind eye to the problem.", exVi: "Các quan chức không nên nhắm mắt làm ngơ trước vấn đề." },
      { t: "welfare", vi: "phúc lợi", ipa: "ˈwɛlˌfɛr", ex: "The government increased welfare spending.", exVi: "Chính phủ tăng chi tiêu cho phúc lợi." },
      { t: "ratify", vi: "phê chuẩn", ipa: "ˈrætəˌfaɪ", ex: "Parliament voted to ratify the treaty.", exVi: "Quốc hội bỏ phiếu phê chuẩn hiệp ước." },
      { t: "amend", vi: "sửa đổi (luật, văn bản)", ipa: "əˈmɛnd", ex: "They plan to amend the law next year.", exVi: "Họ dự định sửa đổi luật vào năm tới." },
      { t: "disparity", vi: "sự chênh lệch", ipa: "dɪˈspɛrəti", ex: "There is a wide disparity between rich and poor areas.", exVi: "Có sự chênh lệch lớn giữa các khu giàu và nghèo." },
      { t: "grassroots", vi: "cấp cơ sở, quần chúng", ipa: "ˈɡræsˌruts", ex: "The campaign began as a grassroots movement.", exVi: "Chiến dịch bắt đầu như một phong trào quần chúng." },
      { t: "red tape", vi: "thủ tục rườm rà", ipa: "rɛd teɪp", ex: "Small firms complain about too much red tape.", exVi: "Các công ty nhỏ phàn nàn về quá nhiều thủ tục rườm rà." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: thức giả định và cách nói trang trọng", "Grammar: the subjunctive and formal patterns"),
    body: {
      point: L("Dùng động từ nguyên mẫu không to sau suggest, insist, recommend; dùng quá khứ để nói điều không có thật", "Using the base verb after suggest, insist and recommend; using the past for unreal situations"),
      rule: L(
        "Sau suggest, insist, recommend, demand, propose và sau tính từ như essential, vital, important, ta dùng that + chủ ngữ + động từ nguyên mẫu (không chia, không s): The committee recommends that he be dismissed. It is essential that every citizen vote. Phủ định: that he not attend. " +
        "Would rather + chủ ngữ khác + quá khứ: I would rather you told me now. As if / as though + quá khứ nói điều không thật: He talks as if he owned the city. If only + quá khứ nói điều tiếc ở hiện tại; If only + had + V3 cho quá khứ. Trong văn viết Anh-Anh còn dùng should: that he should be dismissed.",
        "After suggest, insist, recommend, demand, propose and after adjectives such as essential, vital and important, use that + subject + base verb (no -s, no tense change): The committee recommends that he be dismissed. It is essential that every citizen vote. Negative: that he not attend. " +
        "Would rather + a different subject + past: I would rather you told me now. As if / as though + past shows an unreal comparison: He talks as if he owned the city. If only + past expresses a present regret; if only + had + past participle for the past. British writing may use should: that he should be dismissed."
      ),
      examples: [
        { t: "The committee recommends that the law be amended.", vi: "Uỷ ban khuyến nghị rằng luật nên được sửa đổi." },
        { t: "It is essential that every citizen have access to the court.", vi: "Điều thiết yếu là mọi công dân đều có quyền tiếp cận toà án." },
        { t: "She insisted that he not sign the contract.", vi: "Cô ấy khăng khăng rằng anh ta không được ký hợp đồng." },
        { t: "I would rather the council explained its decision openly.", vi: "Tôi muốn hội đồng giải thích quyết định của mình một cách công khai hơn." },
        { t: "He behaves as if the rules did not apply to him.", vi: "Anh ta cư xử như thể các quy tắc không áp dụng với mình." },
        { t: "If only the government had acted earlier.", vi: "Giá mà chính phủ đã hành động sớm hơn." },
      ],
      quiz: [
        fill("The judge demanded that he ___ the court at once. (leave)", "leave", ["Thức giả định dùng động từ nguyên mẫu.", "The subjunctive uses the base verb."]),
        fill("It is vital that the report ___ finished by Friday. (be)", "be", ["Sau tính từ vital dùng be, không dùng is.", "After vital use be, not is."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I suggest that he goes home.", "I suggest that he go home.", "I suggest that he going home."], 1, ["Sau suggest that dùng nguyên mẫu go.", "After suggest that use the base form go."]),
        order(["I", "would", "rather", "you", "told", "me", "the", "truth."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: cuộc họp hội đồng về luật thuê nhà", "Listening: a council meeting on rental law"),
    body: {
      dialog: [
        { who: "A", t: "Good evening. Tonight the council will discuss new legislation on rented homes. I propose that we begin with the rent limits.", vi: "Chào buổi tối. Tối nay hội đồng sẽ bàn luật mới về nhà cho thuê. Tôi đề nghị chúng ta bắt đầu với mức trần tiền thuê." },
        { who: "B", t: "Before that, I insist that residents be heard first. Many have complained about red tape.", vi: "Trước đó, tôi khăng khăng rằng người dân phải được nghe trước. Nhiều người đã phàn nàn về thủ tục rườm rà." },
        { who: "A", t: "Fair enough. I would rather everyone spoke now than raised objections later.", vi: "Hợp lý. Tôi thà để mọi người nói ngay bây giờ còn hơn phản đối sau này." },
        { who: "B", t: "Thank you. The problem is that landlords use a loophole, and the officials turn a blind eye. It is essential that the law be enforced.", vi: "Cảm ơn. Vấn đề là chủ nhà lợi dụng một kẽ hở và các quan chức nhắm mắt làm ngơ. Điều thiết yếu là luật phải được thi hành." },
        { who: "A", t: "I accept that. We recommend that the rule be amended, so the loophole is closed.", vi: "Tôi chấp nhận điều đó. Chúng tôi khuyến nghị sửa đổi quy định để đóng kẽ hở." },
        { who: "B", t: "If only this had happened five years ago. Some families talk as if they had no future here.", vi: "Giá mà việc này xảy ra từ năm năm trước. Một số gia đình nói như thể họ không có tương lai ở đây." },
        { who: "A", t: "I understand. The welfare office suggests that tenants contact them directly.", vi: "Tôi hiểu. Văn phòng phúc lợi đề nghị người thuê nhà liên hệ trực tiếp với họ." },
        { who: "B", t: "Good. And may I request that the next meeting not take place on a weekday morning?", vi: "Tốt. Và tôi xin đề nghị cuộc họp sau không diễn ra vào sáng ngày thường." },
        { who: "A", t: "Noted. We will vote next Thursday evening.", vi: "Đã ghi nhận. Chúng ta sẽ bỏ phiếu vào tối thứ Năm tuần sau." },
      ],
      quiz: [
        mc(["Người B phàn nàn về điều gì?", "What does B complain about?"], ["Red tape and a loophole", "High taxes", "Noisy neighbours"], 0),
        mc(["Hội đồng khuyến nghị gì?", "What does the council recommend?"], ["Amending the rule", "Raising rents", "Cancelling the vote"], 0),
        mc(["Khi nào hội đồng sẽ bỏ phiếu?", "When will the council vote?"], ["Thursday evening", "Monday morning", "Saturday"], 0),
        listen("It is essential that the law be enforced.", ["It is essential that the law is enforced.", "It is essential that the law be enforced.", "The law enforced is essential."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: đề xuất chính sách", "Talk to the AI teacher: a policy proposal"),
    body: {
      goal: L("Đề xuất một thay đổi cho cộng đồng hoặc trường học bằng văn phong trang trọng, dùng thức giả định và would rather.", "Propose a change for your community or school in formal language, using the subjunctive and would rather."),
      mustUse: ["I recommend that", "It is essential that", "I would rather", "as if", "If only"],
      opener: { t: "Our city plans to ban cars from the centre. What would you recommend, and why?", vi: "Thành phố dự định cấm xe hơi ở trung tâm. Bạn sẽ đề xuất gì và vì sao?" },
      persona: "new-friend",
      sit: "event",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết thư kiến nghị", "Task: write a letter of recommendation to the council"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu gửi hội đồng địa phương về một vấn đề trong khu bạn sống. Dùng ít nhất ba mẫu: recommend/suggest that + nguyên mẫu, It is essential that, would rather.", "Write 6 to 8 sentences to the local council about a problem in your area. Use at least three patterns: recommend/suggest that + base verb, It is essential that, would rather."),
      model: { t: "Dear Councillors, I am writing about the lack of safe cycle lanes in our district. I recommend that the council build a protected lane on Main Street. It is essential that work begin before winter, when accidents increase. I would rather the city spent money on safety than on new car parks. Some officials act as if the problem did not exist. If only we had listened to cyclists years ago. I suggest that residents be invited to review the plans. Yours faithfully, Minh Tran", vi: "Kính gửi các thành viên hội đồng, tôi viết về việc thiếu làn xe đạp an toàn trong quận. Tôi khuyến nghị hội đồng xây một làn có rào chắn trên phố Main. Điều thiết yếu là công trình bắt đầu trước mùa đông, khi tai nạn tăng. Tôi muốn thành phố chi tiền cho an toàn hơn là cho các bãi đỗ xe mới. Một số quan chức hành xử như thể vấn đề không tồn tại. Giá mà chúng ta đã lắng nghe người đi xe đạp từ nhiều năm trước. Tôi đề nghị người dân được mời xem xét các bản kế hoạch. Trân trọng, Trần Minh" },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Kẽ hở (của luật)\" tiếng Anh là gì?", "Which word means a gap in a law?"], ["Loophole", "Welfare", "Grassroots"], 0),
    mc(["\"Sửa đổi\" luật tiếng Anh là gì?", "What is \"sửa đổi\" a law in English?"], ["Enforce", "Amend", "Ratify"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She demanded that he apologises.", "She demanded that he apologise.", "She demanded that he apologising."], 1, ["Sau demand that dùng nguyên mẫu.", "After demand that use the base verb."]),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He talks as if he is the owner.", "He talks as if he were the owner.", "He talks as if he will be the owner."], 1, ["As if nói điều không thật dùng quá khứ (were).", "Unreal as if takes the past (were)."]),
    fill("The board recommends that she ___ promoted. (be)", "be"),
    fill("It is essential that everyone ___ the rules. (follow)", "follow"),
    fill("I would ___ you came on time. (prefer)", "rather"),
    fill("If only the law ___ been enforced earlier. (have)", "had"),
    order(["I", "suggest", "that", "he", "attend", "the", "meeting."]),
    order(["He", "acts", "as", "if", "he", "owned", "the", "city."]),
    listen("The committee insists that the report be published.", ["The committee insists that the report be published.", "The committee insists that the report is published.", "The report is insisted by the committee."], 0),
    listen("I would rather you explained the decision.", ["I would rather you explain the decision.", "I would rather explain the decision.", "I would rather you explained the decision."], 2),
  ],
}, "c1");
