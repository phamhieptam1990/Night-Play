/* Chương 9: Văn hoá và xã hội (nhấn mạnh, từ nối diễn ngôn, thành ngữ) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(9, {
  title: L("Văn hoá và xã hội", "Culture and society"),
  cando: {
    vi: ["Dùng đảo ngữ để nhấn mạnh và các từ nối diễn ngôn (admittedly, that said, by the same token)", "Dùng so, do so và lược bỏ để tránh lặp từ", "Dùng thành ngữ phổ biến khi bàn về xã hội"],
    en: ["I can use fronting for emphasis and discourse markers (admittedly, that said, by the same token)", "I can use so, do so and ellipsis to avoid repetition", "I can use common idioms when discussing society"],
  },
  vocab: {
    title: L("Từ vựng: văn hoá, xã hội và thành ngữ", "Vocabulary: culture, society and idioms"),
    words: [
      { t: "cultural heritage", vi: "di sản văn hoá", ipa: "ˈkʌltʃərəl ˈhɛrətɪdʒ", ex: "The city is proud of its cultural heritage.", exVi: "Thành phố tự hào về di sản văn hoá của mình." },
      { t: "stereotype", vi: "định kiến, khuôn mẫu", ipa: "ˈstɛriəˌtaɪp", ex: "Films often reinforce a harmful stereotype.", exVi: "Phim ảnh thường củng cố một định kiến có hại." },
      { t: "assimilate", vi: "hoà nhập, đồng hoá", ipa: "əˈsɪməˌleɪt", ex: "Newcomers often struggle to assimilate quickly.", exVi: "Người mới đến thường khó hoà nhập nhanh chóng." },
      { t: "cohesion", vi: "sự gắn kết", ipa: "koʊˈhiʒən", ex: "Shared festivals strengthen social cohesion.", exVi: "Các lễ hội chung củng cố sự gắn kết xã hội." },
      { t: "taboo", vi: "điều cấm kỵ", ipa: "tæˈbu", ex: "Talking about money is a taboo in some families.", exVi: "Nói về tiền bạc là điều cấm kỵ ở một số gia đình." },
      { t: "break the ice", vi: "phá vỡ sự ngượng ngập ban đầu", ipa: "breɪk ði aɪs", ex: "A joke helped to break the ice at the meeting.", exVi: "Một câu đùa đã giúp phá vỡ sự ngượng ngập ở buổi họp." },
      { t: "a double-edged sword", vi: "con dao hai lưỡi", ipa: "ə ˌdʌbəl ˈɛdʒd sɔrd", ex: "Fame can be a double-edged sword.", exVi: "Sự nổi tiếng có thể là con dao hai lưỡi." },
      { t: "the tip of the iceberg", vi: "phần nổi của tảng băng", ipa: "ðə tɪp ʌv ði ˈaɪsˌbɜrg", ex: "These complaints are only the tip of the iceberg.", exVi: "Những lời phàn nàn này chỉ là phần nổi của tảng băng." },
      { t: "marginalised", vi: "bị gạt ra ngoài lề xã hội", ipa: "ˈmɑrdʒɪnəˌlaɪzd", ex: "Marginalised groups rarely have a voice.", exVi: "Các nhóm bị gạt ra lề xã hội hiếm khi có tiếng nói." },
      { t: "common ground", vi: "điểm chung (để thoả thuận)", ipa: "ˈkɑmən graʊnd", ex: "Both sides finally found common ground.", exVi: "Cuối cùng hai bên đã tìm được điểm chung." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: nhấn mạnh và từ nối diễn ngôn", "Grammar: emphasis and discourse markers"),
    body: {
      point: L("Đưa thành phần quan trọng lên đầu câu, tránh lặp từ và nối ý mạch lạc", "Fronting key information, avoiding repetition and linking ideas smoothly"),
      rule: L(
        "Đưa lên đầu để nhấn mạnh: Rarely do we see such unity; Such was the pressure that he resigned; Only then did she understand. Phép thay thế: dùng so (I think so; I hope so) và do so (He asked her to leave, and she did so) thay cho cả mệnh đề. " +
        "Lược bỏ (ellipsis): She wanted to go, but I didn't (want to). Từ nối diễn ngôn: admittedly (thừa nhận là), nevertheless (tuy nhiên), by the same token (cùng lý lẽ đó), that said (dù vậy), to put it differently (nói cách khác), all things considered (xét mọi mặt).",
        "Fronting for emphasis: Rarely do we see such unity; Such was the pressure that he resigned; Only then did she understand. Substitution: use so (I think so; I hope so) and do so (He asked her to leave, and she did so) instead of a whole clause. " +
        "Ellipsis: She wanted to go, but I didn't (want to). Discourse markers: admittedly, nevertheless, by the same token (by the same reasoning), that said, to put it differently, all things considered."
      ),
      examples: [
        { t: "Admittedly, the policy is unpopular; that said, it works.", vi: "Thừa nhận là chính sách này không được ưa chuộng; dù vậy, nó hiệu quả." },
        { t: "Rarely do cultures change without some conflict.", vi: "Hiếm khi các nền văn hoá thay đổi mà không có xung đột nào." },
        { t: "Such was his charm that everyone forgave him.", vi: "Sức hấp dẫn của anh ấy lớn đến mức ai cũng tha thứ cho anh." },
        { t: "If you can help the community, do so without delay.", vi: "Nếu bạn có thể giúp cộng đồng thì hãy làm vậy ngay." },
        { t: "Newcomers should be welcomed; by the same token, they should respect local customs.", vi: "Người mới đến nên được chào đón; cùng lý lẽ đó, họ cũng nên tôn trọng phong tục địa phương." },
        { t: "Only after the festival did we realise how united the town was.", vi: "Chỉ sau lễ hội chúng tôi mới nhận ra thị trấn đoàn kết đến mức nào." },
      ],
      quiz: [
        fill("Rarely ___ we see such generosity. (do)", "do", ["Sau trạng từ phủ định đứng đầu câu phải đảo trợ động từ.", "After a fronted negative adverb, invert the auxiliary."]),
        fill("Only then ___ she realise her mistake. (do, past)", "did", ["Only then + trợ động từ + chủ ngữ.", "Only then + auxiliary + subject."]),
        mc(["Từ nào nghĩa là \"nói cách khác\"?", "Which phrase means \"nói cách khác\"?"], ["To put it differently", "By the same token", "All the same"], 0),
        order(["Such", "was", "the", "noise", "that", "nobody", "slept."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: cuộc tranh luận về văn hoá địa phương", "Listening: a debate on local culture"),
    body: {
      dialog: [
        { who: "A", t: "Do you think tourism harms local traditions?", vi: "Bạn có nghĩ du lịch gây hại cho truyền thống địa phương không?" },
        { who: "B", t: "Admittedly, it can. Rarely does a village stay unchanged once visitors arrive.", vi: "Thừa nhận là có thể. Hiếm khi một ngôi làng giữ nguyên khi khách đến." },
        { who: "A", t: "Exactly. Some customs become a performance for tourists, nothing more.", vi: "Đúng vậy. Một số phong tục trở thành màn trình diễn cho du khách, không hơn." },
        { who: "B", t: "That said, tourism is a double-edged sword. It also pays for restoring cultural heritage.", vi: "Dù vậy, du lịch là con dao hai lưỡi. Nó cũng trả tiền để trùng tu di sản văn hoá." },
        { who: "A", t: "True. By the same token, the money rarely reaches marginalised families.", vi: "Đúng. Cùng lý lẽ đó, tiền hiếm khi đến được các gia đình bị gạt ra lề." },
        { who: "B", t: "Do you think the government will address that?", vi: "Bạn có nghĩ chính phủ sẽ giải quyết việc đó không?" },
        { who: "A", t: "I hope so, but this is only the tip of the iceberg.", vi: "Mình hy vọng vậy, nhưng đây chỉ là phần nổi của tảng băng." },
        { who: "B", t: "Perhaps we can find common ground: limit visitor numbers and share the profits.", vi: "Có lẽ ta tìm được điểm chung: giới hạn số khách và chia sẻ lợi nhuận." },
        { who: "A", t: "To put it differently, growth that includes everyone. I'd support that.", vi: "Nói cách khác, tăng trưởng bao gồm mọi người. Mình sẽ ủng hộ." },
      ],
      quiz: [
        mc(["Họ đang tranh luận về điều gì?", "What are they discussing?"], ["The effect of tourism on traditions", "A new film", "A school exam"], 0),
        mc(["Vì sao du lịch là \"con dao hai lưỡi\"?", "Why is tourism \"a double-edged sword\"?"], ["It brings both harm and money", "It is too cheap", "It is only for locals"], 0),
        mc(["Người A lo ngại điều gì?", "What worries Speaker A?"], ["The money does not reach poor families", "Too few visitors come", "Customs are too strict"], 0),
        listen("Rarely does a village stay unchanged once visitors arrive.", ["Rarely does a village stay unchanged once visitors arrive.", "Rarely a village does stay unchanged visitors arrive.", "A village rarely did stay unchanged when visitors."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về một vấn đề xã hội", "Talk to the AI teacher: discussing a social issue"),
    body: {
      goal: L("Nêu quan điểm về một vấn đề xã hội, thừa nhận ý kiến trái chiều và dùng ít nhất hai từ nối diễn ngôn.", "Give your view on a social issue, concede the opposing view and use at least two discourse markers."),
      mustUse: ["admittedly", "that said", "by the same token", "rarely do", "common ground"],
      opener: { t: "Some people say traditions should never change. What is your view?", vi: "Một số người nói truyền thống không bao giờ nên thay đổi. Bạn nghĩ sao?" },
      persona: "new-friend",
      sit: "studygroup",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về văn hoá nơi bạn sống", "Task: speak about the culture where you live"),
    body: {
      kind: "speak",
      prompt: L("Nói 8 đến 10 câu về một truyền thống ở nơi bạn sống. Dùng ít nhất hai từ nối diễn ngôn, một câu đảo ngữ và một thành ngữ.", "Speak for 8 to 10 sentences about a tradition where you live. Use at least two discourse markers, one inverted sentence and one idiom."),
      model: { t: "In my town, the lantern festival is central to our cultural heritage. Admittedly, it has become commercial; that said, it still brings people together. Rarely do neighbours chat so freely as during the festival. It helps newcomers to break the ice. By the same token, it can leave some families feeling marginalised if they cannot afford the costs. Such is its popularity that streets are packed for days. To put it differently, it is a double-edged sword, but all things considered, I think it is worth keeping.", vi: "Ở thị trấn mình, lễ hội đèn lồng là trung tâm di sản văn hoá. Thừa nhận là nó đã bị thương mại hoá; dù vậy, nó vẫn gắn kết mọi người. Hiếm khi hàng xóm trò chuyện thoải mái như trong lễ hội. Nó giúp người mới đến phá vỡ sự ngượng ngập. Cùng lý lẽ đó, nó có thể khiến vài gia đình thấy bị gạt ra ngoài nếu không đủ tiền. Lễ hội nổi tiếng đến mức đường phố đông nghẹt nhiều ngày. Nói cách khác, nó là con dao hai lưỡi, nhưng xét mọi mặt, mình nghĩ nên giữ." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Điều cấm kỵ\" tiếng Anh là gì?", "Which word means \"điều cấm kỵ\"?"], ["Taboo", "Cohesion", "Stereotype"], 0),
    mc(["\"Phần nổi của tảng băng\" tiếng Anh là gì?", "Which idiom means \"phần nổi của tảng băng\"?"], ["The tip of the iceberg", "A double-edged sword", "Break the ice"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Rarely do people refuse.", "Rarely people do refuse.", "Rarely do people refuses."], 0, ["Đảo trợ động từ sau trạng từ phủ định.", "Invert the auxiliary after a negative adverb."]),
    mc(["Từ nào nghĩa là \"dù vậy\"?", "Which phrase means \"dù vậy\"?"], ["That said", "By the same token", "Such was"], 0),
    fill("Not only ___ she speak French, but she also taught it. (do, past)", "did", ["Not only + trợ động từ + chủ ngữ.", "Not only + auxiliary + subject."]),
    fill("Such ___ the demand that tickets sold out. (be, past)", "was"),
    fill("\"Will it rain?\" \"I hope ___.\"", "so"),
    fill("He told her to apply, and she ___ so immediately. (do, past)", "did"),
    order(["Only", "then", "did", "he", "understand", "the", "taboo."]),
    order(["Rarely", "do", "cultures", "stay", "completely", "unchanged."]),
    listen("Both sides finally found common ground.", ["Both sides finally found common ground.", "Both side finally find common grounds.", "Both sides final found a common ground."], 0),
    listen("Admittedly, the plan has some weaknesses.", ["Admittedly, the plan has some weaknesses.", "Admitted, the plan had some weakness.", "Admittedly the plans have a weakness."], 0),
  ],
}, "c1");
