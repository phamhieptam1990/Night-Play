/* IELTS 1: Speaking Part 1, câu hỏi quen thuộc (nhà, học/làm, sở thích) */
const { L, mc, fill, order, listen, unit, AI_SPEAK, TASK_SPEAK } = require("../prep/h");
module.exports = unit(1, {
  title: L("Speaking Phần 1: câu hỏi quen thuộc", "Speaking Part 1: familiar questions"),
  cando: {
    vi: ["Trả lời câu hỏi về nhà, học/làm, sở thích bằng 2–3 câu", "Mở rộng câu trả lời: ý chính + lý do + ví dụ", "Dùng cụm từ nối tự nhiên khi suy nghĩ"],
    en: ["I can answer questions about home, study/work and hobbies in 2-3 sentences", "I can extend an answer: main idea + reason + example", "I can use natural fillers while thinking"],
  },
  vocab: {
    title: L("Từ vựng: cụm trả lời Phần 1", "Vocabulary: Part 1 answer phrases"),
    words: [
      { t: "I'm originally from", vi: "quê gốc của tôi là", ex: "I'm originally from a small town near the sea.", exVi: "Quê gốc tôi là một thị trấn nhỏ gần biển." },
      { t: "to be honest", vi: "nói thật", ex: "To be honest, I don't cook very often.", exVi: "Nói thật, tôi không hay nấu ăn." },
      { t: "it depends on", vi: "tuỳ thuộc vào", ex: "It depends on the weather.", exVi: "Tuỳ thuộc vào thời tiết." },
      { t: "I'm really into", vi: "tôi rất mê", ex: "I'm really into photography these days.", exVi: "Dạo này tôi rất mê nhiếp ảnh." },
      { t: "on a regular basis", vi: "thường xuyên, đều đặn", ex: "I go jogging on a regular basis.", exVi: "Tôi chạy bộ đều đặn." },
      { t: "in my free time", vi: "lúc rảnh", ex: "In my free time, I usually read novels.", exVi: "Lúc rảnh tôi thường đọc tiểu thuyết." },
      { t: "what I like most about", vi: "điều tôi thích nhất ở", ex: "What I like most about my job is the team.", exVi: "Điều tôi thích nhất ở công việc là đồng đội." },
      { t: "these days", vi: "dạo này", ex: "These days I'm quite busy with exams.", exVi: "Dạo này tôi khá bận vì thi cử." },
      { t: "mostly because", vi: "chủ yếu vì", ex: "I live downtown, mostly because it's close to work.", exVi: "Tôi sống ở trung tâm, chủ yếu vì gần chỗ làm." },
      { t: "I'd say that", vi: "tôi có thể nói rằng", ex: "I'd say that cycling is the best way to relax.", exVi: "Tôi có thể nói đạp xe là cách thư giãn tốt nhất." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: trả lời + lý do + ví dụ", "Structure: answer + reason + example"),
    body: {
      point: L("Mở rộng câu trả lời ngắn thành 2–3 câu", "Extending a short answer into 2-3 sentences"),
      rule: L(
        "Giám khảo muốn nghe bạn nói liền mạch, không chỉ \"Yes/No\". Công thức: (1) trả lời thẳng, (2) lý do với because / so / mostly because, (3) ví dụ hoặc chi tiết với \"for example\". Dùng thì hiện tại đơn cho thói quen: I usually..., I often...",
        "The examiner wants connected speech, not just \"Yes/No\". Formula: (1) answer directly, (2) give a reason with because / so / mostly because, (3) add an example or detail with \"for example\". Use the present simple for habits: I usually..., I often..."),
      examples: [
        { t: "I like cooking because it helps me relax.", vi: "Tôi thích nấu ăn vì nó giúp tôi thư giãn." },
        { t: "I live in a flat, mostly because it's close to my office.", vi: "Tôi sống ở căn hộ, chủ yếu vì gần văn phòng." },
        { t: "I often walk to work, so I don't need a bike.", vi: "Tôi hay đi bộ đi làm nên không cần xe đạp." },
        { t: "I enjoy music. For example, I play the guitar every weekend.", vi: "Tôi thích âm nhạc. Ví dụ, cuối tuần nào tôi cũng chơi guitar." },
        { t: "I usually study in the library because it's quiet.", vi: "Tôi thường học ở thư viện vì nó yên tĩnh." },
      ],
      quiz: [
        mc(["Câu nào mở rộng câu trả lời tốt nhất cho \"Do you like your town?\"", "Which answer is the best extended answer to \"Do you like your town?\""], ["Yes.", "Yes, I do, because it's quiet and the people are friendly.", "My town."], 1),
        fill("I walk to work, ___ I save money on the bus.", "so", ["\"So\" nối kết quả.", "\"So\" introduces a result."]),
        fill("I like my flat, mostly ___ it's near the park.", "because"),
        mc(["Từ nào dùng để đưa ví dụ?", "Which phrase introduces an example?"], ["However", "For example", "In conclusion"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: mẫu trả lời Phần 1", "Listening: a model Part 1 answer"),
    body: {
      dialog: [
        { who: "A", t: "Let's talk about your hometown. Where are you from?", vi: "Hãy nói về quê bạn. Bạn đến từ đâu?" },
        { who: "B", t: "I'm originally from Da Nang, a coastal city in central Vietnam.", vi: "Quê gốc tôi ở Đà Nẵng, một thành phố ven biển miền Trung." },
        { who: "A", t: "What do you like most about it?", vi: "Bạn thích điều gì nhất ở đó?" },
        { who: "B", t: "Well, it depends. In summer I love the beach, but in general it's calm and clean.", vi: "Tuỳ lúc. Mùa hè tôi thích biển, nhưng nhìn chung thành phố yên bình và sạch." },
        { who: "A", t: "Do you work or study?", vi: "Bạn đi làm hay đi học?" },
        { who: "B", t: "I study design. To be honest, it's tiring, but I'm really into it.", vi: "Tôi học thiết kế. Nói thật là hơi mệt, nhưng tôi rất mê ngành này." },
        { who: "A", t: "What do you do in your free time?", vi: "Lúc rảnh bạn làm gì?" },
        { who: "B", t: "I usually draw or go cycling on a regular basis, mostly at weekends.", vi: "Tôi thường vẽ hoặc đạp xe đều đặn, chủ yếu vào cuối tuần." },
      ],
      quiz: [
        mc(["Quê của thí sinh ở đâu?", "Where is the candidate from?"], ["Hanoi", "Da Nang", "Hue"], 1),
        mc(["Thí sinh học ngành gì?", "What does the candidate study?"], ["Design", "Law", "Medicine"], 0),
        mc(["Thí sinh nói gì khi muốn trả lời thật lòng?", "Which phrase shows an honest opinion?"], ["It depends.", "To be honest,", "In general,"], 1),
        listen("I'm really into it.", ["I'm really into it.", "I'm really in it.", "I'm nearly into it."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giám khảo AI: Part 1", "Talk to an AI examiner: Part 1"),
    body: {
      goal: L("Trả lời 4–5 câu hỏi Part 1 về quê hương, học/làm và sở thích; mỗi câu 2–3 câu có lý do.", "Answer 4-5 Part 1 questions about hometown, study/work and hobbies, giving a reason each time."),
      mustUse: ["to be honest", "I'm really into", "in my free time", "mostly because"],
      opener: { t: "Good morning. Let's talk about you. Where are you from?", vi: "Chào buổi sáng. Hãy nói về bạn. Bạn đến từ đâu?" },
      sit: "interview",
      rubric: AI_SPEAK,
    },
  },
  task: {
    title: L("Bài tập: tự giới thiệu 40 giây", "Task: a 40-second self-introduction"),
    body: {
      kind: "speak",
      prompt: L("Nói 5–6 câu: bạn đến từ đâu, học hay làm gì, và sở thích lúc rảnh. Có ít nhất hai lý do (because / so).", "Say 5-6 sentences: where you are from, what you study or do, and your free-time hobby. Give at least two reasons (because / so)."),
      model: { t: "I'm originally from Hue. I work as a nurse, mostly because I like helping people. In my free time I'm really into cooking, so I try a new recipe every weekend.", vi: "Tôi gốc Huế. Tôi làm y tá, chủ yếu vì thích giúp người khác. Lúc rảnh tôi rất mê nấu ăn nên cuối tuần nào cũng thử món mới." },
      rubric: TASK_SPEAK,
    },
  },
  test: [
    mc(["\"Tuỳ thuộc vào\" là cụm nào?", "Which phrase means \"tuỳ thuộc vào\"?"], ["it depends on", "I'd say that", "these days"], 0),
    mc(["Mục đích của \"for example\" là gì?", "What is \"for example\" for?"], ["Đưa ví dụ", "Kết luận", "Từ chối"], 0),
    mc(["Câu nào là câu trả lời mở rộng?", "Which is an extended answer?"], ["Yes.", "I like it.", "I like it because it's close to home, so I can go every day."], 2),
    mc(["Cụm nào nghĩa \"dạo này\"?", "Which phrase means \"dạo này\"?"], ["these days", "on a basis", "mostly from"], 0),
    mc(["Cụm nào nói về thói quen đều đặn?", "Which phrase shows a regular habit?"], ["on a regular basis", "to be honest", "it depends"], 0),
    fill("I'm originally ___ Hanoi.", "from"),
    fill("I read ___ my free time.", "in"),
    fill("I like running, mostly ___ it keeps me healthy.", "because"),
    order(["I'm", "really", "into", "music."]),
    order(["I", "usually", "study", "in", "the", "library."]),
    listen("To be honest, I don't cook very often.", ["To be honest, I don't cook very often.", "To be honest, I don't look very often.", "To be late, I don't cook very often."], 0),
    listen("It depends on the weather.", ["It depends on the weather.", "It depends on the whether.", "It descends on the weather."], 0),
  ],
}, "ielts", "en");
