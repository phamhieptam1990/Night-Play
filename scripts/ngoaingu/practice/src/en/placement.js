/* 36 câu xếp lớp (9/cấp), dễ → khó; đáp án đúng được chèn vào đúng vị trí idx để phân bố đều A–D. */
let n = 0;
function P(level, skill, qe, qv, right, wrong, idx, we, wv, extra) {
  const choices = wrong.slice(); choices.splice(idx, 0, right);
  n++;
  return Object.assign({ id: `pl-en-${String(n).padStart(2, "0")}`, level, skill, kind: skill === "listen" ? "listen" : "mc",
    q: { vi: qv, en: qe }, choices, a: idx, why: { vi: wv, en: we } }, extra || {});
}
const VQ = "Chọn từ đúng nhất.", GQ = "Chọn đáp án đúng để điền vào chỗ trống.", RQ = "Đọc đoạn văn rồi trả lời.", LQ = "Nghe rồi chọn đáp án đúng.";
module.exports = [
  P("A1", "vocab", "Which word is a fruit?", VQ, "apple", ["chair", "bus", "pen"], 0, "An apple is a fruit.", "Apple (quả táo) là một loại trái cây."),
  P("A1", "vocab", "Which word is a colour?", VQ, "green", ["table", "run", "happy"], 1, "Green is a colour.", "Green là một màu sắc."),
  P("A1", "grammar", "My sister ___ a student.", GQ, "is", ["am", "are", "be"], 2, "With 'she/my sister' we use 'is'.", "Với chủ ngữ ngôi thứ ba số ít dùng 'is'."),
  P("A1", "grammar", "They ___ football on Sundays.", GQ, "play", ["plays", "playing", "to play"], 3, "'They' takes the base verb: play.", "Chủ ngữ 'they' dùng động từ nguyên mẫu: play."),
  P("A1", "grammar", "There ___ two apples on the table.", GQ, "are", ["is", "am", "be"], 0, "Two apples is plural, so 'There are'.", "Hai quả táo là số nhiều nên dùng 'There are'."),
  P("A1", "read", "What does Anna do every morning?", RQ, "She walks with her dog", ["She goes to school", "She cooks breakfast", "She plays tennis"], 1,
    "The text says she walks with the dog in the park.", "Bài nói cô ấy dắt chó đi dạo ở công viên.",
    { passage: "Anna lives in a small house. She has a dog. Every morning she walks with the dog in the park." }),
  P("A1", "read", "When is the shop closed?", RQ, "On Sunday", ["On Saturday", "On Monday", "At 9 a.m."], 2, "The sign says 'Closed on Sunday'.", "Biển ghi đóng cửa vào Chủ nhật.",
    { passage: "The shop is open from 9 a.m. to 6 p.m., Monday to Saturday. Closed on Sunday." }),
  P("A1", "listen", "What does the speaker want?", LQ, "A coffee and a sandwich", ["Tea and cake", "Juice and a sandwich", "A coffee and a cake"], 3,
    "He asks for a coffee and a sandwich.", "Người nói gọi cà phê và bánh mì kẹp.",
    { t: "I'd like a coffee and a sandwich, please." }),
  P("A1", "listen", "What time does the bus leave?", LQ, "3.30", ["3.00", "3.15", "3.45"], 0, "'Half past three' means 3.30.", "'Half past three' là 3 giờ 30.",
    { t: "The bus leaves at half past three." }),

  P("A2", "vocab", "I'm so ___ after the long walk that I need to sit down.", VQ, "tired", ["cheap", "early", "quiet"], 1, "'Tired' fits after a long walk.", "Đi bộ lâu nên mệt (tired)."),
  P("A2", "vocab", "You use a ___ to find your way in a new city.", VQ, "map", ["pillow", "spoon", "ticket"], 2, "A map helps you find your way.", "Bản đồ (map) giúp tìm đường."),
  P("A2", "grammar", "Yesterday we ___ to the cinema.", GQ, "went", ["go", "goes", "going"], 3, "'Yesterday' needs the past tense: went.", "'Yesterday' cần thì quá khứ: went."),
  P("A2", "grammar", "She is taller ___ her brother.", GQ, "than", ["that", "then", "as"], 0, "Comparatives use 'than'.", "So sánh hơn dùng 'than'."),
  P("A2", "grammar", "I ___ TV when the phone rang.", GQ, "was watching", ["watch", "am watching", "will watching"], 1,
    "An action in progress in the past: past continuous.", "Hành động đang diễn ra trong quá khứ dùng quá khứ tiếp diễn."),
  P("A2", "read", "Why can't Ella come to the party?", RQ, "She must visit her grandmother", ["She is ill", "She has to work", "She is on holiday"], 2,
    "She has to visit her grandmother in hospital.", "Cô phải đi thăm bà ở bệnh viện.",
    { passage: "Hi Sam, I'm sorry, I can't come to the party on Saturday because I have to visit my grandmother in hospital. She is much better now. Can we " +
        "meet next week instead? Let me know which day suits you. Ella" }),
  P("A2", "read", "What changes on 1 June?", RQ, "The weekday closing time", ["The weekend opening hours", "The library address", "The price of membership"], 3,
    "Weekday closing moves from 9 p.m. to 8 p.m.", "Giờ đóng cửa ngày thường đổi từ 9 giờ sang 8 giờ tối.",
    { passage: "Library news: From 1 June, the library will close at 8 p.m. instead of 9 p.m. on weekdays. Weekend hours stay the same: 10 a.m. to 4 p.m. " +
        "Please return all books before 30 May if you are going on holiday." }),
  P("A2", "listen", "Where does the train to Bristol leave from?", LQ, "Platform four", ["Platform two", "Platform three",
    "Platform five"], 0, "'Platform four, not platform two.'", "Sân ga số bốn, không phải số hai.",
    { t: "Excuse me, the next train to Bristol leaves from platform four, not platform two." }),
  P("A2", "listen", "When can the speaker meet?", LQ, "At seven", ["At six", "At eight", "At five"], 1, "Six is impossible; seven would be fine.", "Sáu giờ không được, bảy giờ thì ổn.",
    { t: "I can't meet you at six because I have a dentist appointment, but seven would be fine." }),

  P("B1", "vocab", "The company decided to ___ ten new employees this year.", VQ, "hire", ["borrow", "repair", "spend"], 2, "'Hire employees' means to employ them.", "'Hire' là thuê nhân viên."),
  P("B1", "vocab", "Could you ___ me a favour and look after my cat?", VQ, "do", ["make", "take", "give"], 3,
    "The collocation is 'do someone a favour'.", "Kết hợp từ cố định: 'do someone a favour'."),
  P("B1", "grammar", "If it ___ tomorrow, we will stay at home.", GQ, "rains", ["will rain", "would rain", "rained"], 0,
    "First conditional: if + present simple, will + verb.", "Câu điều kiện loại 1: if + hiện tại đơn, will + động từ."),
  P("B1", "grammar", "I have lived here ___ 2015.", GQ, "since", ["for", "from", "during"], 1, "'Since' goes with a starting point in time.", "'Since' đi với mốc thời gian bắt đầu."),
  P("B1", "grammar", "The report ___ by the manager yesterday.", GQ, "was written", ["wrote", "has written", "is writing"], 2, "Passive past: was written.", "Bị động quá khứ: was written."),
  P("B1", "read", "What are some shop owners worried about?", RQ, "Fewer customers might come by car", ["The bikes are too expensive", "Bikes are often stolen",
    "There is too much traffic"], 3, "They worry that fewer customers will arrive by car.", "Họ lo ít khách đến bằng xe hơi hơn.",
    { passage: "The city has introduced a bike-sharing scheme. Users can rent a bike for 30 minutes at no cost and then pay one euro for each extra hour. " +
        "Officials hope it will reduce traffic in the centre, although some shop owners worry that fewer customers will arrive by car." }),
  P("B1", "read", "How did Tom feel about the exam questions?", RQ, "They were easier than he expected", ["They were harder than ever", "They were the same as last year",
    "He did not read them"], 0, "The questions were easier than he had expected.", "Câu hỏi dễ hơn Tom nghĩ.",
    { passage: "Although Tom had studied for weeks, he felt nervous before the exam. To calm himself, he took a deep breath and reminded himself that he knew " +
        "the material. In the end, the questions were easier than he had expected, and he finished twenty minutes early." }),
  P("B1", "listen", "Why will the speaker probably drive?", LQ, "There is a train strike", ["The car is cheaper", "The train is full", "The station is closed"], 1,
    "A strike has been announced.", "Đã có thông báo đình công.",
    { t: "I was going to take the train, but a strike has been announced, so I'll probably drive instead." }),
  P("B1", "listen", "What is true about the deadline?", LQ, "It has been extended to the end of the month", ["It has been cancelled", "It is next week", "Late forms are welcome"], 2,
    "The deadline moved to the end of the month; no late forms after that.", "Hạn chót dời đến cuối tháng, sau đó không nhận hồ sơ muộn.",
    { t: "Applicants should note that the deadline has been extended until the end of the month, but no late forms will be accepted after that." }),

  P("B2", "vocab", "The new law is likely to have far-reaching ___ for small businesses.", VQ, "implications", ["illustrations", "intentions", "impressions"], 3,
    "'Implications' means consequences.", "'Implications' nghĩa là hệ quả."),
  P("B2", "vocab", "Her argument was so ___ that nobody could disagree.", VQ, "convincing", ["confusing", "convenient",
    "conventional"], 0, "'Convincing' means persuasive.", "'Convincing' là có sức thuyết phục."),
  P("B2", "grammar", "Had I known about the traffic, I ___ earlier.", GQ, "would have left", ["will leave", "would leave", "had left"], 1,
    "Third conditional with inversion: Had I known, I would have left.", "Điều kiện loại 3 đảo ngữ: Had I known, I would have left."),
  P("B2", "grammar", "Not only ___ late, but he also forgot the documents.", GQ, "did he arrive", ["he arrived", "he did arrive", "arrived he"], 2,
    "After 'Not only' at the start, we invert: did he arrive.", "Sau 'Not only' đầu câu phải đảo trợ động từ: did he arrive."),
  P("B2", "grammar", "The project, ___ was started last year, is already behind schedule.", GQ, "which", ["who", "whose", "that"], 3,
    "A non-defining clause about a thing uses 'which'.", "Mệnh đề không xác định nói về vật dùng 'which'."),
  P("B2", "read", "What does the writer imply about the study?", RQ, "Its conclusions are not yet reliable", ["It proved the drug works", "It was too large", "The drug is dangerous"],
    0, "Without a control group, firm conclusions cannot be drawn.", "Không có nhóm đối chứng nên chưa thể kết luận chắc chắn.",
    { passage: "The study did not prove that the drug works, merely that patients who took it reported fewer symptoms. Without a control group, it is " +
        "impossible to rule out the placebo effect, and the authors themselves admit that larger trials are needed before any firm conclusions can be " +
        "drawn." }),
  P("B2", "read", "What is the main point of the passage?", RQ, "The effects of tourism depend on how the money is used", ["Tourism always destroys places", "Aldara has no visitors",
    "Young people should leave"], 1, "Benefits depend on who controls the profits.", "Lợi ích phụ thuộc vào ai kiểm soát lợi nhuận.",
    { passage: "Critics have long argued that tourism destroys the very places it celebrates. Yet in the small town of Aldara, visitor fees have funded the " +
        "restoration of the old harbour and created jobs for young residents who would otherwise have left. The lesson is not that tourism is harmful " +
        "in itself, but that its benefits depend on who controls the profits." }),
  P("B2", "listen", "What does the speaker think of the delay?", LQ, "It turned out to be beneficial", ["It ruined the project", "It was avoidable", "It was not important"], 2,
    "'Far from being a setback' means it helped.", "'Far from being a setback' nghĩa là nó có lợi.",
    { t: "Far from being a setback, the delay gave us the chance to rethink the whole design, and the final product is much better for it." }),
  P("B2", "listen", "Why didn't the speaker accept the job?", LQ, "The pay was too low for the long commute", ["The speaker disliked the manager", "The job was part-time",
    "The offer had expired"], 3, "Had the salary been higher, the speaker would have accepted.", "Nếu lương cao hơn thì người nói đã nhận, nhưng đi lại xa quá.",
    { t: "I'd have accepted the offer had the salary been higher, but given the long commute, it simply wasn't worth it." }),
];
