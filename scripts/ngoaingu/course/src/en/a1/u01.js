/* Chương 1: Chào hỏi và giới thiệu tên */
const { L, mc, fill, order, listen, unit } = require("./h");
module.exports = unit(1, {
  title: L("Chào hỏi và giới thiệu tên", "Greetings and names"),
  cando: {
    vi: ["Chào và tạm biệt người khác một cách lịch sự", "Nói tên mình và hỏi tên người khác", "Hỏi thăm sức khoẻ và trả lời đơn giản"],
    en: ["I can greet people and say goodbye politely", "I can say my name and ask someone's name", "I can ask how someone is and answer simply"],
  },
  vocab: {
    title: L("Từ vựng: chào hỏi", "Vocabulary: greetings"),
    words: [
      { t: "hello", vi: "xin chào", ipa: "həˈloʊ", ex: "Hello! Nice to meet you.", exVi: "Xin chào! Rất vui được gặp bạn." },
      { t: "hi", vi: "chào (thân mật)", ipa: "haɪ", ex: "Hi, Linh!", exVi: "Chào Linh!" },
      { t: "goodbye", vi: "tạm biệt", ipa: "ɡʊdˈbaɪ", ex: "Goodbye, see you soon.", exVi: "Tạm biệt, hẹn sớm gặp lại." },
      { t: "morning", vi: "buổi sáng", ipa: "ˈmɔrnɪŋ", ex: "Good morning, teacher!", exVi: "Chào buổi sáng, thầy cô!" },
      { t: "night", vi: "buổi tối, đêm", ipa: "naɪt", ex: "Good night, Mom.", exVi: "Chúc ngủ ngon, mẹ." },
      { t: "name", vi: "tên", ipa: "neɪm", ex: "My name is Nam.", exVi: "Tên mình là Nam." },
      { t: "friend", vi: "bạn bè", ipa: "frɛnd", ex: "She is my friend.", exVi: "Cô ấy là bạn của mình." },
      { t: "please", vi: "làm ơn, xin vui lòng", ipa: "pliz", ex: "Sit down, please.", exVi: "Mời bạn ngồi." },
      { t: "thanks", vi: "cảm ơn", ipa: "θæŋks", ex: "Thanks for your help!", exVi: "Cảm ơn bạn đã giúp!" },
      { t: "sorry", vi: "xin lỗi", ipa: "ˈsɑri", ex: "Sorry, I'm late.", exVi: "Xin lỗi, mình đến trễ." },
      { t: "fine", vi: "khoẻ, ổn", ipa: "faɪn", ex: "I'm fine, thank you.", exVi: "Mình khoẻ, cảm ơn bạn." },
      { t: "meet", vi: "gặp", ipa: "mit", ex: "Nice to meet you.", exVi: "Rất vui được gặp bạn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: I am / My name is", "Grammar: I am / My name is"),
    body: {
      point: L("Giới thiệu bản thân với I am và My name is", "Introducing yourself with I am and My name is"),
      rule: L(
        "Dùng \"I am\" (viết tắt \"I'm\") để nói bạn là ai hoặc bạn thế nào: I'm Lan. I'm fine. Dùng \"My name is ...\" để nói tên. Hỏi tên: \"What's your name?\". Hỏi thăm: " +
        "\"How are you?\". Với you/we/they dùng \"are\"; với he/she/it dùng \"is\".",
        "Use \"I am\" (short: \"I'm\") to say who you are or how you feel: I'm Lan. I'm fine. Use \"My name is ...\" to say your name. Ask: " +
        "\"What's your name?\" and \"How are you?\". Use \"are\" with you/we/they and \"is\" with he/she/it."
      ),
      examples: [
        { t: "I'm Lan.", vi: "Mình là Lan." },
        { t: "My name is Nam.", vi: "Tên mình là Nam." },
        { t: "What's your name?", vi: "Bạn tên là gì?" },
        { t: "How are you?", vi: "Bạn khoẻ không?" },
        { t: "I'm fine, thanks.", vi: "Mình khoẻ, cảm ơn." },
        { t: "She is my friend.", vi: "Cô ấy là bạn mình." },
      ],
      quiz: [
        fill("My name ___ Tom.", "is", ["Chủ ngữ là \"my name\" (số ít) nên dùng is.", "\"My name\" is singular, so use is."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I are fine.", "I am fine.", "I is fine."], 1, ["Với I dùng am.", "Use am with I."]),
        order(["What's", "your", "name?"]),
        mc(["Bạn muốn hỏi tên người khác. Nói gì?", "You want to ask someone's name. What do you say?"], ["How are you?", "What's your name?", "Nice to meet you."], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: làm quen ngày đầu đi học", "Listening: meeting on the first day"),
    body: {
      dialog: [
        { who: "A", t: "Hi! I'm Lan. What's your name?", vi: "Chào! Mình là Lan. Bạn tên là gì?" },
        { who: "B", t: "Hi, Lan. My name is Nam.", vi: "Chào Lan. Tên mình là Nam." },
        { who: "A", t: "Nice to meet you, Nam.", vi: "Rất vui được gặp bạn, Nam." },
        { who: "B", t: "Nice to meet you, too. How are you?", vi: "Mình cũng rất vui được gặp bạn. Bạn khoẻ không?" },
        { who: "A", t: "I'm fine, thanks. And you?", vi: "Mình khoẻ, cảm ơn. Còn bạn?" },
        { who: "B", t: "I'm good. Is that your friend?", vi: "Mình ổn. Kia là bạn của bạn à?" },
        { who: "A", t: "Yes! Her name is Linh.", vi: "Ừ! Bạn ấy tên là Linh." },
        { who: "B", t: "Hello, Linh! Goodbye, Lan. See you tomorrow!", vi: "Chào Linh! Tạm biệt Lan. Hẹn gặp lại ngày mai nhé!" },
      ],
      quiz: [
        mc(["Bạn nam tên là gì?", "What is the boy's name?"], ["Tom", "Nam", "Linh"], 1),
        mc(["Bạn của Lan tên là gì?", "What is Lan's friend's name?"], ["Linh", "Nam", "Lan"], 0),
        listen("I'm fine, thanks.", ["I'm fine, thanks.", "I'm Lan, thanks.", "I'm late, sorry."], 0),
        mc(["Cuối đoạn hội thoại, Nam nói gì?", "What does Nam say at the end?"], ["Good morning!", "See you tomorrow!", "I'm sorry!"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: làm quen", "Talk to the AI teacher: meet someone new"),
    body: {
      goal: L("Chào, nói tên mình, hỏi tên bạn mới và hỏi thăm sức khoẻ.", "Say hello, give your name, ask the new friend's name and how they are."),
      mustUse: ["Hello", "My name is", "What's your name", "Nice to meet you", "How are you"],
      opener: { t: "Hi! I'm Quinn. What's your name?", vi: "Chào! Mình là Quinn. Bạn tên là gì?" },
      persona: "new-friend",
      sit: "event",
      rubric: [
        { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
        { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: giới thiệu bản thân", "Task: introduce yourself"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: chào, nói tên, hỏi thăm một người bạn, rồi chào tạm biệt.", "Say 3 to 4 sentences: greet, say your name, ask a friend how they are, then say goodbye."),
      model: { t: "Hello! My name is Lan. How are you? Goodbye!", vi: "Xin chào! Tên mình là Lan. Bạn khoẻ không? Tạm biệt!" },
      rubric: [
        { k: "phrases", vi: "Có chào, nói tên và hỏi thăm", en: "Includes greeting, name and a question" },
        { k: "sentences", vi: "Mỗi ý là một câu đầy đủ", en: "Each idea is a full sentence" },
        { k: "fluency", vi: "Nói rõ, không ngắt quãng nhiều", en: "Clear speech, few pauses" },
      ],
    },
  },
  test: [
    mc(["\"Xin chào\" nói thế nào?", "How do you say \"xin chào\"?"], ["Goodbye", "Hello", "Sorry"], 1),
    mc(["\"Cảm ơn\" nói thế nào?", "How do you say \"cảm ơn\"?"], ["Thanks", "Please", "Fine"], 0),
    mc(["Buổi sáng gặp cô giáo, bạn nói gì?", "You meet your teacher in the morning. What do you say?"], ["Good night!", "Good morning!", "Goodbye!"], 1),
    fill("Hello! ___ name is Lan.", "My", ["Dùng \"my\" trước danh từ.", "Use \"my\" before a noun."]),
    fill("How ___ you?", "are"),
    fill("I ___ fine, thank you.", "am"),
    fill("She ___ my friend.", "is"),
    order(["Nice", "to", "meet", "you."]),
    order(["What's", "your", "name?"]),
    order(["I'm", "fine,", "thanks."]),
    listen("My name is Nam.", ["My name is Nam.", "My name is Tom.", "Her name is Nam."], 0),
    listen("Good morning, teacher!", ["Good night, teacher!", "Good morning, teacher!", "Goodbye, teacher!"], 1),
  ],
});
