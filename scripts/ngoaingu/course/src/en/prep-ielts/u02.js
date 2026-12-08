/* IELTS 2: Speaking Part 2, thẻ gợi ý (cue card) nói 1–2 phút */
const { L, mc, fill, order, listen, unit, AI_SPEAK, TASK_SPEAK } = require("../prep/h");
module.exports = unit(2, {
  title: L("Speaking Phần 2: thẻ gợi ý", "Speaking Part 2: the cue card"),
  cando: {
    vi: ["Chuẩn bị 1 phút bằng dàn ý 4 ý rồi nói liền một mạch", "Kể một trải nghiệm theo thứ tự thời gian", "Dùng cụm từ chuyển ý để không bị đứng hình"],
    en: ["I can plan in one minute with a four-point outline and speak without stopping", "I can tell an experience in time order", "I can use linking phrases so I don't freeze"],
  },
  vocab: {
    title: L("Từ vựng: cụm kể chuyện", "Vocabulary: storytelling phrases"),
    words: [
      { t: "I'd like to talk about", vi: "tôi muốn nói về", ex: "I'd like to talk about a trip I took last summer.", exVi: "Tôi muốn nói về chuyến đi mùa hè năm ngoái." },
      { t: "it all started when", vi: "mọi chuyện bắt đầu khi", ex: "It all started when my friend invited me to join a club.", exVi: "Mọi chuyện bắt đầu khi bạn tôi mời tôi vào một câu lạc bộ." },
      { t: "what really impressed me was", vi: "điều làm tôi ấn tượng là", ex: "What really impressed me was how friendly everyone was.", exVi: "Điều làm tôi ấn tượng là mọi người rất thân thiện." },
      { t: "looking back", vi: "nhìn lại", ex: "Looking back, it was one of my best decisions.", exVi: "Nhìn lại, đó là một trong những quyết định đúng nhất của tôi." },
      { t: "the reason why", vi: "lý do tại sao", ex: "The reason why I remember it is that it was my first time abroad.", exVi: "Lý do tôi nhớ là vì đó là lần đầu tôi ra nước ngoài." },
      { t: "at that moment", vi: "vào lúc đó", ex: "At that moment, I realised how lucky I was.", exVi: "Lúc đó tôi nhận ra mình may mắn thế nào." },
      { t: "to sum up", vi: "tóm lại", ex: "To sum up, it was a memorable experience.", exVi: "Tóm lại, đó là một trải nghiệm đáng nhớ." },
      { t: "I'll never forget", vi: "tôi sẽ không bao giờ quên", ex: "I'll never forget the sound of the waves that night.", exVi: "Tôi sẽ không bao giờ quên tiếng sóng đêm ấy." },
      { t: "as far as I can remember", vi: "theo như tôi nhớ", ex: "As far as I can remember, it was in May.", exVi: "Theo tôi nhớ thì đó là tháng Năm." },
      { t: "that's why", vi: "vì thế nên", ex: "I love the sea, and that's why I go every year.", exVi: "Tôi yêu biển, vì thế năm nào tôi cũng đi." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: kể chuyện bằng thì quá khứ", "Structure: telling a story in past tenses"),
    body: {
      point: L("Quá khứ đơn cho sự kiện, quá khứ tiếp diễn cho bối cảnh", "Past simple for events, past continuous for the background"),
      rule: L(
        "Dàn ý 4 ý trên thẻ (what, when/where, who, why) làm khung. Sự kiện chính dùng quá khứ đơn (I visited, we met). Bối cảnh đang diễn ra dùng quá khứ tiếp diễn (it was raining, I was waiting). Cảm xúc hiện tại dùng hiện tại: I still think about it. Nói đủ khoảng 1,5 phút, nên mỗi ý cần 3–4 câu.",
        "Use the four bullets on the card (what, when/where, who, why) as your outline. Main events take the past simple (I visited, we met). Background actions take the past continuous (it was raining, I was waiting). Present feelings take the present: I still think about it. Aim for about 1.5 minutes, so give each point 3-4 sentences."),
      examples: [
        { t: "I visited my uncle's farm last year.", vi: "Năm ngoái tôi đến thăm trang trại của chú." },
        { t: "It was raining when we arrived.", vi: "Trời đang mưa khi chúng tôi đến." },
        { t: "I was waiting for the bus when I met an old friend.", vi: "Tôi đang đợi xe buýt thì gặp một người bạn cũ." },
        { t: "We stayed for a week and learned a lot.", vi: "Chúng tôi ở một tuần và học được nhiều điều." },
        { t: "I still think about that trip today.", vi: "Hôm nay tôi vẫn nghĩ về chuyến đi đó." },
      ],
      quiz: [
        fill("It ___ raining when we left the house.", "was"),
        fill("I met her while I ___ studying in London.", "was", ["Hành động đang diễn ra làm nền.", "A background action in progress."]),
        mc(["Câu nào kể sự kiện chính?", "Which sentence tells the main event?"], ["I was thinking.", "I won the prize.", "I am winning."], 1),
        mc(["Thẻ gợi ý có 4 ý. Bạn nên làm gì trong 1 phút chuẩn bị?", "The card has four points. What should you do in the 1 minute of preparation?"], ["Viết cả bài", "Ghi từ khoá cho từng ý", "Nhìn thẻ, không ghi"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: mẫu trả lời Phần 2", "Listening: a model Part 2 answer"),
    body: {
      dialog: [
        { who: "A", t: "Describe a trip you remember well. You should say where you went, who you went with, and what you did.", vi: "Hãy tả một chuyến đi bạn nhớ rõ: đi đâu, đi với ai, làm gì." },
        { who: "B", t: "I'd like to talk about a trip to Sapa with my cousin two years ago.", vi: "Tôi muốn nói về chuyến đi Sa Pa với anh họ hai năm trước." },
        { who: "B", t: "It all started when we saw a photo of the rice terraces online.", vi: "Mọi chuyện bắt đầu khi chúng tôi thấy ảnh ruộng bậc thang trên mạng." },
        { who: "B", t: "We took a night bus, and it was raining when we arrived.", vi: "Chúng tôi đi xe buýt đêm, và trời đang mưa khi tới nơi." },
        { who: "B", t: "What really impressed me was how green and quiet everything looked.", vi: "Điều làm tôi ấn tượng là mọi thứ xanh và yên tĩnh." },
        { who: "B", t: "Looking back, it was the best holiday I've ever had.", vi: "Nhìn lại, đó là kỳ nghỉ tuyệt nhất của tôi." },
        { who: "A", t: "Thank you. Do you still keep in touch with your cousin?", vi: "Cảm ơn. Bạn còn giữ liên lạc với anh họ chứ?" },
        { who: "B", t: "Yes, we talk every week.", vi: "Có, tuần nào chúng tôi cũng nói chuyện." },
      ],
      quiz: [
        mc(["Họ đến đâu?", "Where did they go?"], ["Da Lat", "Sapa", "Hue"], 1),
        mc(["Thời tiết khi tới nơi thế nào?", "What was the weather like on arrival?"], ["Raining", "Sunny", "Snowing"], 0),
        mc(["Điều gì gây ấn tượng nhất?", "What impressed the speaker most?"], ["The food", "How green and quiet it was", "The hotel"], 1),
        listen("Looking back, it was the best holiday I've ever had.", ["Looking back, it was the best holiday I've ever had.", "Looking back, it was the best holiday I'd never had.", "Looking black, it was the best holiday I've ever had."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giám khảo AI: Part 2", "Talk to an AI examiner: Part 2"),
    body: {
      goal: L("Kể về một chuyến đi hoặc sự kiện đáng nhớ trong khoảng 1 phút, rồi trả lời một câu hỏi nối tiếp.", "Describe a memorable trip or event for about a minute, then answer one follow-up question."),
      mustUse: ["I'd like to talk about", "it all started when", "what really impressed me was", "looking back"],
      opener: { t: "Now I'm going to give you a topic. Describe a memorable trip. You can start whenever you're ready.", vi: "Giờ tôi đưa một chủ đề. Hãy tả một chuyến đi đáng nhớ. Bạn bắt đầu khi sẵn sàng." },
      sit: "interview",
      rubric: AI_SPEAK,
    },
  },
  task: {
    title: L("Bài tập: nói 1 phút theo thẻ", "Task: speak for one minute from a card"),
    body: {
      kind: "speak",
      prompt: L("Thẻ: Describe a person who helped you. Say who it is, how you met, what they did, and why it mattered. Nói 8–10 câu.", "Card: Describe a person who helped you. Say who it is, how you met, what they did, and why it mattered. Speak 8-10 sentences."),
      model: { t: "I'd like to talk about my old teacher, Mr Long. It all started when I failed a maths test. He stayed after class and explained everything patiently. What really impressed me was that he never made me feel stupid. Looking back, that is the reason why I now enjoy maths.", vi: "Tôi muốn nói về thầy giáo cũ, thầy Long. Mọi chuyện bắt đầu khi tôi trượt bài kiểm tra toán. Thầy ở lại sau giờ học giảng lại kiên nhẫn. Điều làm tôi ấn tượng là thầy chưa bao giờ làm tôi thấy mình ngốc. Nhìn lại, đó là lý do giờ tôi thích toán." },
      rubric: TASK_SPEAK,
    },
  },
  test: [
    mc(["Cụm nào mở đầu bài nói Part 2?", "Which phrase opens a Part 2 talk?"], ["I'd like to talk about", "Thank you very much", "Let me ask you"], 0),
    mc(["\"Nhìn lại\" là gì?", "What is \"nhìn lại\"?"], ["Looking back", "Looking for", "Look out"], 0),
    mc(["Thời gian chuẩn bị ở Part 2 là bao lâu?", "How long is the preparation time in Part 2?"], ["Khoảng 1 phút", "10 phút", "Không có"], 0),
    mc(["Thì nào cho sự kiện chính?", "Which tense for the main event?"], ["Past simple", "Future", "Present perfect continuous"], 0),
    mc(["Cụm nào nghĩa \"tóm lại\"?", "Which phrase means \"tóm lại\"?"], ["to sum up", "at that moment", "as for me"], 0),
    fill("It all ___ when I joined the club.", "started"),
    fill("It was raining ___ we arrived.", "when"),
    fill("I'll never ___ that night.", "forget"),
    order(["What", "really", "impressed", "me", "was", "the", "food."]),
    order(["Looking", "back,", "it", "was", "worth", "it."]),
    listen("At that moment, I realised how lucky I was.", ["At that moment, I realised how lucky I was.", "At that moment, I realised how lucky I am.", "At this moment, I realised how lucky I was."], 0),
    listen("I'd like to talk about a trip.", ["I'd like to talk about a trip.", "I'd like to walk about a trip.", "I'd like to talk about a trap."], 0),
  ],
}, "ielts", "en");
