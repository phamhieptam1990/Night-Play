/* Chương 7: Nghe hiểu giọng, ngữ điệu và ý ngầm */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(7, {
  title: L("Nghe hiểu giọng, ngữ điệu và ý ngầm", "Accent, intonation and unspoken meaning"),
  cando: {
    vi: ["Hiểu nhiều giọng (Anh, Mỹ, Úc, Ấn) và tốc độ nói nhanh", "Nghe ra thái độ qua ngữ điệu và trọng âm", "Nắm các dạng rút gọn, nuốt âm trong lời nói tự nhiên"],
    en: ["I can follow several accents (British, American, Australian, Indian) at fast speed", "I can hear attitude through intonation and stress", "I can decode reductions and elisions in natural speech"],
  },
  vocab: {
    title: L("Từ vựng: giọng nói và ngữ điệu", "Vocabulary: voice and intonation"),
    words: [
      { t: "intonation", vi: "ngữ điệu", ipa: "ˌɪntəˈneɪʃən", ex: "Her rising intonation turned the statement into a question.", exVi: "Ngữ điệu lên giọng của cô ấy biến câu khẳng định thành câu hỏi." },
      { t: "inflection", vi: "sự lên xuống giọng", ipa: "ɪnˈflɛkʃən", ex: "A slight inflection revealed his doubt.", exVi: "Một chút lên xuống giọng đã lộ ra sự nghi ngờ của anh ấy." },
      { t: "drawl", vi: "giọng kéo dài, chậm rãi", ipa: "drɔl", ex: "He spoke with a lazy drawl.", exVi: "Anh ấy nói bằng giọng kéo dài uể oải." },
      { t: "brogue", vi: "giọng địa phương nặng (Ireland, Scotland)", ipa: "broʊɡ", ex: "Her Irish brogue was hard to follow at first.", exVi: "Giọng Ireland nặng của cô ấy lúc đầu khó nghe." },
      { t: "mumble", vi: "lẩm bẩm, nói lí nhí", ipa: "ˈmʌmbəl", ex: "Please do not mumble during the interview.", exVi: "Xin đừng nói lí nhí trong buổi phỏng vấn." },
      { t: "enunciate", vi: "phát âm rõ ràng", ipa: "ɪˈnʌnsiˌeɪt", ex: "Actors learn to enunciate every syllable.", exVi: "Diễn viên học cách phát âm rõ từng âm tiết." },
      { t: "stress the point", vi: "nhấn mạnh điểm (bằng giọng)", ipa: "strɛs ðə pɔɪnt", ex: "She raised her voice to stress the point.", exVi: "Cô ấy cao giọng để nhấn mạnh điểm đó." },
      { t: "deadpan", vi: "nói mặt tỉnh bơ", ipa: "ˈdɛdˌpæn", ex: "He delivered the joke in a deadpan voice.", exVi: "Anh ấy kể chuyện cười với giọng mặt tỉnh bơ." },
      { t: "curt", vi: "cộc lốc, cụt ngủn", ipa: "kɜrt", ex: "His curt reply suggested he was annoyed.", exVi: "Câu trả lời cộc lốc của anh ấy cho thấy anh đang bực." },
      { t: "hesitant", vi: "ngập ngừng, do dự", ipa: "ˈhɛzɪtənt", ex: "She sounded hesitant when she accepted the offer.", exVi: "Cô ấy nghe có vẻ ngập ngừng khi nhận lời đề nghị." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: trọng âm câu, rút gọn và thái độ", "Grammar: sentence stress, reductions and attitude"),
    body: {
      point: L("Cùng một câu, đổi trọng âm hoặc ngữ điệu là đổi nghĩa; lời nói tự nhiên rút gọn nhiều âm", "The same sentence changes meaning with stress or intonation; natural speech reduces many sounds"),
      rule: L(
        "Trọng âm câu đổi nghĩa: I didn't say he stole it (người khác nói), I didn't SAY he stole it (chỉ ngụ ý), I didn't say HE stole it (người khác trộm). Giọng lên cuối câu khẳng định tạo ra câu hỏi hoặc sự nghi ngờ. " +
        "Giọng đều, ngắn gọn (curt) báo hiệu bực mình; giọng kéo dài 'Weeell…' báo sự ngập ngừng hoặc từ chối nhẹ. " +
        "Lời nói nhanh nuốt âm: gonna, wanna, gotta, 'dunno', 'whaddya', 'could've', 'I'd've'. Giọng Anh, Mỹ, Úc, Ấn khác nhau về nguyên âm và nhịp (ví dụ r cuối từ, âm t giữa từ). Cách luyện: nghe nhiều nguồn, đoán nghĩa từ ngữ cảnh, đừng dừng ở từng âm.",
        "Sentence stress changes meaning: I didn't say he stole it (someone else said it), I didn't SAY he stole it (only implied), I didn't say HE stole it (someone else did). Rising pitch on a statement creates a question or doubt. " +
        "A flat, short delivery (curt) signals irritation; a drawn-out 'Weeell…' signals hesitation or a soft refusal. " +
        "Fast speech elides sounds: gonna, wanna, gotta, 'dunno', 'whaddya', 'could've', 'I'd've'. British, American, Australian and Indian speech differ in vowels and rhythm (final r, medial t). To train: listen to many sources, guess from context, and do not stall on single sounds."
      ),
      examples: [
        { t: "I didn't say HE took it; someone else did.", vi: "Tôi không nói ANH ẤY lấy; người khác lấy." },
        { t: "Weeell, I'll think about it.", vi: "Ừm, để tôi nghĩ đã (ngầm: khả năng từ chối)." },
        { t: "You're coming tonight? (rising pitch)", vi: "Tối nay bạn đến chứ? (lên giọng, nghi ngờ)." },
        { t: "I dunno, we could've asked her.", vi: "Tôi không biết, lẽ ra mình có thể hỏi cô ấy." },
        { t: "Fine. (curt, flat)", vi: "Được rồi. (cộc lốc, ngầm: bực)" },
      ],
      quiz: [
        mc(["'Weeell, I'll think about it' thường ngầm nghĩa là?", "'Weeell, I'll think about it' often implies?"], ["Yes, certainly", "Probably no", "I did not hear"], 1),
        mc(["'I didn't say HE took it' nhấn vào điều gì?", "'I didn't say HE took it' stresses what?"], ["Someone else took it", "He did not speak", "Nobody took it"], 0),
        fill("'Could've' is the spoken form of could ___. (have)", "have"),
        order(["His", "curt", "reply", "suggested", "he", "was", "annoyed."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hai giọng, một ý ngầm", "Listening: two accents, one hidden message"),
    body: {
      dialog: [
        { who: "A", t: "Could you ring the supplier today? Please enunciate, they struggle with fast speech.", vi: "Anh gọi nhà cung cấp hôm nay được không? Làm ơn phát âm rõ, họ khó theo kịp nói nhanh." },
        { who: "B", t: "Sure. Last time his drawl made it hard to follow, though.", vi: "Được. Nhưng lần trước giọng kéo dài của ông ấy khó nghe." },
        { who: "A", t: "And the manager? She had a thick brogue when we met.", vi: "Còn quản lý? Cô ấy có giọng địa phương nặng khi mình gặp." },
        { who: "B", t: "Yes, and she sounded hesitant about the deal. Her reply was curt.", vi: "Vâng, và cô ấy nghe có vẻ ngập ngừng về thương vụ. Câu trả lời cộc lốc." },
        { who: "A", t: "Ah, so the intonation told you something the words did not.", vi: "À, vậy ngữ điệu nói với anh điều mà từ ngữ không nói." },
        { who: "B", t: "Exactly. I dunno, I think she's gonna pull out.", vi: "Đúng. Tôi không biết, tôi nghĩ cô ấy sẽ rút lui." },
        { who: "A", t: "Then stress the point about the discount when you call.", vi: "Vậy khi gọi hãy nhấn mạnh điểm về chiết khấu." },
      ],
      quiz: [
        mc(["A nhờ B làm gì?", "What does A ask B to do?"], ["Phone the supplier", "Write a report", "Visit the office"], 0),
        mc(["Vì sao B nghĩ cô quản lý sẽ rút lui?", "Why does B think she will pull out?"], ["Her tone sounded hesitant and curt", "She said so directly", "She was late"], 0),
        mc(["B nên nhấn mạnh điều gì?", "What should B stress?"], ["The discount", "The deadline", "The price rise"], 0),
        listen("I dunno, I think she's gonna pull out.", ["I dunno, I think she's gonna pull out.", "I know she will stay.", "She does not know the plan."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: luyện nghe ý ngầm", "Talk to the AI teacher: hearing the hidden meaning"),
    body: {
      goal: L("Đặt hỏi và trả lời với giáo viên AI về một câu nói có thể hiểu hai cách; giải thích ngữ điệu hoặc trọng âm đổi nghĩa thế nào.", "Ask and answer questions about a line that can be read two ways; explain how intonation or stress changes the meaning."),
      mustUse: ["intonation", "stress the point", "hesitant", "curt"],
      opener: { t: "Imagine a colleague says 'Fine.' in a flat voice. What might they really mean, and how would you respond?", vi: "Hãy tưởng tượng đồng nghiệp nói 'Fine.' bằng giọng đều đều. Họ thật sự có thể có ý gì, và bạn sẽ đáp thế nào?" },
      persona: "new-friend",
      sit: "support",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết phân tích một câu nói", "Task: analyse a line of speech"),
    body: {
      kind: "write",
      prompt: L("Viết 6 đến 8 câu giải thích một câu nói có thể mang hai nghĩa tuỳ ngữ điệu. Dùng ít nhất hai từ trong bài.", "Write 6 to 8 sentences explaining a line that can have two meanings depending on intonation. Use at least two words from the lesson."),
      model: { t: "Take the sentence 'That is an interesting idea.' With a warm inflection, it is praise. Delivered in a deadpan voice, it can sound like a polite way of saying no. A hesitant pause before it may suggest the speaker has doubts. A curt tone, on the other hand, signals irritation. To follow native speech, we must listen to intonation and stress the point of the sentence, not just the words.", vi: "Hãy lấy câu 'That is an interesting idea.' Với lên xuống giọng ấm áp, đó là lời khen. Nói bằng giọng mặt tỉnh bơ, nó có thể là cách từ chối lịch sự. Một quãng ngập ngừng trước câu cho thấy người nói còn nghi ngờ. Giọng cộc lốc thì báo hiệu sự bực mình. Để hiểu người bản xứ, ta phải nghe ngữ điệu và trọng âm của câu, không chỉ từ ngữ." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Ngữ điệu\" là gì?", "Which word means \"ngữ điệu\"?"], ["Intonation", "Brogue", "Mumble"], 0),
    mc(["\"Cộc lốc\" là gì?", "Which word means \"cộc lốc\"?"], ["Hesitant", "Curt", "Deadpan"], 1),
    mc(["'Gonna' là dạng nói của gì?", "'Gonna' is the spoken form of?"], ["going to", "got to", "gone to"], 0),
    mc(["Giọng lên cuối câu khẳng định thường tạo ra gì?", "Rising pitch on a statement usually creates?"], ["A command", "A question or doubt", "A joke"], 1),
    fill("Actors learn to ___ every syllable. (enunciate)", "enunciate"),
    fill("Please do not ___ in the interview. (mumble)", "mumble"),
    fill("He spoke with a lazy ___. (drawl)", "drawl"),
    fill("She sounded ___ when she accepted. (hesitant)", "hesitant"),
    order(["He", "delivered", "the", "joke", "in", "a", "deadpan", "voice."]),
    order(["Her", "rising", "intonation", "turned", "it", "into", "a", "question."]),
    listen("Her Irish brogue was hard to follow at first.", ["Her Irish brogue was hard to follow at first.", "She had no accent at all.", "The brogue was easy to hear."], 0),
    listen("His curt reply suggested he was annoyed.", ["His curt reply suggested he was annoyed.", "His long reply made him happy.", "He did not reply."], 0),
  ],
}, "c2");
