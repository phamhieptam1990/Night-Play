/* Chương 7: Môi trường và bền vững (nhượng bộ nâng cao và so sánh nâng cao) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(7, {
  title: L("Môi trường và bền vững", "Environment and sustainability"),
  cando: {
    vi: ["Diễn đạt sự nhượng bộ nâng cao: however + tính từ, no matter what, much as, albeit, notwithstanding", "Dùng so sánh nâng cao: the more…the more, by far the, not nearly as", "Tranh luận về biến đổi khí hậu và giải pháp bền vững"],
    en: ["I can express concession: however + adjective, no matter what, much as, albeit, notwithstanding", "I can use advanced comparisons: the more…the more, by far the, not nearly as", "I can argue about climate change and sustainable solutions"],
  },
  vocab: {
    title: L("Từ vựng: khí hậu và bền vững", "Vocabulary: climate and sustainability"),
    words: [
      { t: "greenwashing", vi: "tẩy xanh (quảng cáo thân thiện môi trường nhưng không thật)", ipa: "ˈɡrinˌwɑʃɪŋ", ex: "The campaign was accused of greenwashing.", exVi: "Chiến dịch bị cáo buộc là tẩy xanh." },
      { t: "carbon footprint", vi: "lượng khí thải carbon của một người hoặc tổ chức", ipa: "ˈkɑrbən ˈfʊtˌprɪnt", ex: "Flying less can reduce your carbon footprint.", exVi: "Bay ít đi có thể giảm lượng khí thải carbon của bạn." },
      { t: "biodiversity", vi: "đa dạng sinh học", ipa: "ˌbaɪoʊdɪˈvɜrsɪti", ex: "Wetlands are vital for biodiversity.", exVi: "Đất ngập nước rất quan trọng đối với đa dạng sinh học." },
      { t: "tipping point", vi: "ngưỡng không thể đảo ngược", ipa: "ˈtɪpɪŋ pɔɪnt", ex: "Scientists warn that we are near a tipping point.", exVi: "Các nhà khoa học cảnh báo chúng ta đang gần ngưỡng không thể đảo ngược." },
      { t: "reforestation", vi: "việc trồng lại rừng", ipa: "ˌriˌfɔrɪˈsteɪʃən", ex: "Reforestation can restore damaged rainforest over decades.", exVi: "Việc trồng lại rừng có thể phục hồi rừng nhiệt đới bị tàn phá sau nhiều thập kỷ." },
      { t: "phase out", vi: "loại bỏ dần", ipa: "feɪz aʊt", ex: "The country plans to phase out coal by 2035.", exVi: "Quốc gia này dự định loại bỏ dần than đá vào năm 2035." },
      { t: "stewardship", vi: "trách nhiệm quản lý, gìn giữ", ipa: "ˈstuərdˌʃɪp", ex: "Responsible stewardship of forests protects future generations.", exVi: "Việc quản lý rừng có trách nhiệm bảo vệ các thế hệ tương lai." },
      { t: "landfill", vi: "bãi chôn lấp rác", ipa: "ˈlændˌfɪl", ex: "Too much plastic ends up in landfill.", exVi: "Quá nhiều nhựa cuối cùng nằm ở bãi chôn lấp." },
      { t: "resilient", vi: "có khả năng chống chịu, phục hồi", ipa: "rɪˈzɪliənt", ex: "Coastal towns must become more resilient to flooding.", exVi: "Các thị trấn ven biển phải có khả năng chống chịu lũ tốt hơn." },
      { t: "scale back", vi: "cắt giảm quy mô", ipa: "skeɪl bæk", ex: "The firm had to scale back its production.", exVi: "Công ty đã phải cắt giảm quy mô sản xuất." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: nhượng bộ và so sánh nâng cao", "Grammar: advanced concession and comparison"),
    body: {
      point: L("Nhượng bộ (however, no matter, much as, albeit, notwithstanding) và so sánh nâng cao (the more…the more, by far, not nearly as)", "Concession (however, no matter, much as, albeit, notwithstanding) and advanced comparison (the more…the more, by far, not nearly as)"),
      rule: L(
        "Nhượng bộ: However + tính từ/trạng từ + chủ ngữ + động từ (However hard we try, …); No matter what/who/how, hoặc Whatever/Whoever (Whatever you decide, I support you). " +
        "Much as + mệnh đề, … nghĩa là dù rất…, (Much as I admire her, I disagree). Albeit + tính từ/cụm ngắn = mặc dù (a useful, albeit expensive, solution). Notwithstanding + danh từ = bất chấp (Notwithstanding the cost, they built it). Granted that… = cứ cho là… " +
        "So sánh nâng cao: The + so sánh hơn…, the + so sánh hơn (The more we recycle, the less waste we produce); by far the + so sánh nhất (by far the biggest threat); not nearly as + tính từ + as = kém xa (Solar is not nearly as cheap as it was). " +
        "Lưu ý: sau However không có dấu phẩy ở giữa cụm However + tính từ, và không dùng although cùng but trong một câu.",
        "Concession: However + adjective/adverb + subject + verb (However hard we try, …); No matter what/who/how, or Whatever/Whoever (Whatever you decide, I support you). " +
        "Much as + clause, … means however much (Much as I admire her, I disagree). Albeit + adjective/short phrase = although it is (a useful, albeit expensive, solution). Notwithstanding + noun = despite (Notwithstanding the cost, they built it). Granted that… = even if we accept that… " +
        "Advanced comparison: The + comparative…, the + comparative (The more we recycle, the less waste we produce); by far the + superlative (by far the biggest threat); not nearly as + adjective + as = much less than (Solar is not nearly as expensive as it was). " +
        "Note: do not use although together with but in one sentence."
      ),
      examples: [
        { t: "However hard they try, they cannot reduce emissions overnight.", vi: "Dù cố gắng đến đâu, họ cũng không thể giảm khí thải trong một đêm." },
        { t: "No matter what the government says, the destruction of forests continues.", vi: "Dù chính phủ nói gì, việc phá rừng vẫn tiếp diễn." },
        { t: "Much as I support the plan, I doubt it will work.", vi: "Dù rất ủng hộ kế hoạch, tôi nghi ngờ nó sẽ hiệu quả." },
        { t: "It was a bold, albeit risky, decision.", vi: "Đó là một quyết định táo bạo, tuy rủi ro." },
        { t: "The more we consume, the larger our carbon footprint becomes.", vi: "Chúng ta tiêu thụ càng nhiều thì dấu chân carbon càng lớn." },
        { t: "Wind is by far the cleanest option, but it is not nearly as reliable as gas.", vi: "Gió là lựa chọn sạch nhất với khoảng cách xa, nhưng không đáng tin cậy bằng khí đốt." },
      ],
      quiz: [
        fill("___ hard you try, you cannot please everyone. (however)", "However", ["However đứng trước tính từ/trạng từ.", "However comes before the adjective or adverb."]),
        fill("___ as I respect him, I think he is wrong. (much)", "Much", ["Much as = dù rất.", "Much as means however much."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["The more we recycle, the less waste we produce.", "The more we recycle, less waste we produce.", "More we recycle, the less waste we produce."], 0, ["Hai vế đều cần the + so sánh hơn.", "Both parts need the + comparative."]),
        order(["No", "matter", "what", "they", "say,", "we", "will", "continue."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: cuộc họp hội đồng thành phố", "Listening: a city council meeting"),
    body: {
      dialog: [
        { who: "A", t: "We are here to discuss the plan to phase out single-use plastic in the city.", vi: "Chúng ta họp để bàn kế hoạch loại bỏ dần nhựa dùng một lần trong thành phố." },
        { who: "B", t: "Much as I support the aim, I am worried about the cost to small shops.", vi: "Dù rất ủng hộ mục tiêu, tôi lo cho chi phí của các cửa hàng nhỏ." },
        { who: "A", t: "Granted that it will be expensive in the short term. But the more plastic ends up in landfill, the higher our long-term costs become.", vi: "Cứ cho là ngắn hạn sẽ tốn kém. Nhưng nhựa vào bãi chôn lấp càng nhiều thì chi phí dài hạn của ta càng cao." },
        { who: "B", t: "Fair point. However much we plan, some shops will still struggle.", vi: "Có lý. Dù ta lập kế hoạch kỹ đến đâu, vài cửa hàng vẫn sẽ chật vật." },
        { who: "A", t: "Which is why we offer a grant. It is a modest, albeit helpful, measure.", vi: "Vì thế ta đưa ra khoản hỗ trợ. Đó là biện pháp khiêm tốn, nhưng có ích." },
        { who: "B", t: "And what about the larger firms? Greenwashing is by far the biggest risk if they only change their logos.", vi: "Còn các công ty lớn thì sao? Tẩy xanh là nguy cơ lớn nhất với khoảng cách xa nếu họ chỉ đổi logo." },
        { who: "A", t: "We will require annual reports. Notwithstanding the paperwork, transparency is essential.", vi: "Chúng ta sẽ yêu cầu báo cáo hằng năm. Bất chấp giấy tờ, minh bạch là điều thiết yếu." },
        { who: "B", t: "Then I will vote in favour, whatever my colleagues decide.", vi: "Vậy tôi sẽ bỏ phiếu ủng hộ, bất kể các đồng nghiệp quyết định thế nào." },
      ],
      quiz: [
        mc(["Kế hoạch của thành phố là gì?", "What is the city's plan?"], ["Phase out single-use plastic", "Build a new landfill", "Plant more trees"], 0),
        mc(["Ông B lo lắng điều gì?", "What worries speaker B?"], ["The cost to small shops", "The weather", "The lack of volunteers"], 0),
        mc(["Thành phố yêu cầu các công ty lớn làm gì?", "What will the city require from larger firms?"], ["Annual reports", "A new logo", "A tax payment"], 0),
        listen("The more plastic ends up in landfill, the higher our costs become.", ["The more plastic ends up in landfill, the higher our costs become.", "The more plastic ends up in landfill, our costs become higher.", "More plastic ends up in landfill, the higher costs become."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận về chính sách xanh", "Talk to the AI teacher: debating a green policy"),
    body: {
      goal: L("Tranh luận về một chính sách môi trường, nhượng bộ đối phương một cách lịch sự rồi bảo vệ ý kiến bằng so sánh nâng cao.", "Debate an environmental policy, politely conceding a point and then defending your view with advanced comparisons."),
      mustUse: ["however", "no matter", "much as", "the more", "by far"],
      opener: { t: "Thank you for joining the debate. Should our city ban private cars from the centre? Give me your opening view.", vi: "Cảm ơn bạn đã tham gia tranh luận. Thành phố có nên cấm xe cá nhân vào trung tâm không? Hãy nêu quan điểm mở đầu." },
      persona: "new-friend",
      sit: "event",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết đoạn luận về biến đổi khí hậu", "Task: write an essay paragraph on climate change"),
    body: {
      kind: "write",
      prompt: L("Viết 5 đến 6 câu: cá nhân hay chính phủ nên làm nhiều hơn để giảm khí thải? Dùng ít nhất hai cấu trúc nhượng bộ (However + adj, much as, no matter, albeit…) và một cấu trúc so sánh nâng cao.", "Write 5 to 6 sentences: should individuals or governments do more to cut emissions? Use at least two concession structures (However + adj, much as, no matter, albeit…) and one advanced comparison."),
      model: { t: "Much as individual choices matter, governments bear by far the greater responsibility. However carefully people recycle, their carbon footprint is tiny compared with that of heavy industry. Clean energy is not nearly as cheap as coal in some regions, albeit it is getting cheaper every year. The sooner governments phase out fossil fuels, the more resilient our economies will become. No matter who leads the change, action cannot wait.", vi: "Dù lựa chọn của cá nhân có ý nghĩa, các chính phủ chịu trách nhiệm lớn hơn nhiều. Dù mọi người tái chế cẩn thận đến đâu, dấu chân carbon của họ cũng nhỏ so với ngành công nghiệp nặng. Năng lượng sạch ở một số vùng chưa rẻ bằng than, tuy mỗi năm đều rẻ đi. Các chính phủ loại bỏ nhiên liệu hoá thạch càng sớm thì nền kinh tế của ta càng có khả năng chống chịu. Dù ai dẫn dắt sự thay đổi, hành động cũng không thể chờ." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Việc trồng lại rừng\" tiếng Anh là gì?", "Which word means \"việc trồng lại rừng\"?"], ["Landfill", "Reforestation", "Stewardship"], 1),
    mc(["\"Đa dạng sinh học\" tiếng Anh là gì?", "Which word means \"đa dạng sinh học\"?"], ["Biodiversity", "Greenwashing", "Resilient"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["However hard they work, they cannot finish today.", "However they work hard, they cannot finish today.", "Although hard they work, but they cannot finish today."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Solar is not nearly as expensive as it was.", "Solar is not nearly more expensive than it was.", "Solar not nearly as expensive as was."], 0),
    fill("___ as I admire her, I disagree with the plan. (much)", "Much"),
    fill("The more we consume, the ___ our footprint becomes. (large)", "larger"),
    fill("It was a useful, ___ expensive, solution.", "albeit"),
    fill("The country plans to phase ___ coal by 2035.", "out"),
    order(["The", "more", "we", "recycle,", "the", "less", "waste", "we", "produce."]),
    order(["Whatever", "you", "decide,", "I", "will", "support", "you."]),
    listen("Notwithstanding the cost, they built the plant.", ["Notwithstanding the cost, they built the plant.", "Notwithstanding the coast, they built the plant.", "Not understanding the cost, they built the plant."], 0),
    listen("Coastal towns must become more resilient to flooding.", ["Coastal towns must become more resilient to flooding.", "Coastal towns must become more relevant to flooding.", "Coastal towns may become less resilient to flooding."], 0),
  ],
}, "c1");
