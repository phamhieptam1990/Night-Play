/* Chương 4: Hệ thống giáo dục (câu tường thuật đầy đủ: câu hỏi, mệnh lệnh) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(4, {
  title: L("Hệ thống giáo dục", "Education systems"),
  cando: {
    vi: ["Tường thuật câu hỏi, lời yêu cầu và mệnh lệnh", "Lùi thì và đổi đại từ, trạng từ chỉ thời gian đúng cách", "So sánh hệ thống giáo dục giữa các nước"],
    en: ["I can report questions, requests and commands", "I can shift tenses, pronouns and time words correctly", "I can compare education systems in different countries"],
  },
  vocab: {
    title: L("Từ vựng: hệ thống giáo dục", "Vocabulary: education systems"),
    words: [
      { t: "curriculum", vi: "chương trình học", ipa: "kəˈrɪkjələm", ex: "The national curriculum includes art and music.", exVi: "Chương trình quốc gia gồm cả mỹ thuật và âm nhạc." },
      { t: "tuition", vi: "học phí", ipa: "tuˈɪʃən", ex: "Tuition is free in some countries.", exVi: "Ở một số nước, học phí được miễn." },
      { t: "assessment", vi: "sự đánh giá", ipa: "əˈsɛsmənt", ex: "The final assessment is based on a project.", exVi: "Bài đánh giá cuối kỳ dựa trên một dự án." },
      { t: "compulsory", vi: "bắt buộc", ipa: "kəmˈpʌlsəri", ex: "School is compulsory until the age of sixteen.", exVi: "Đi học là bắt buộc đến năm mười sáu tuổi." },
      { t: "vocational", vi: "thuộc dạy nghề", ipa: "voʊˈkeɪʃənəl", ex: "He chose a vocational course in electronics.", exVi: "Cậu ấy chọn khóa dạy nghề về điện tử." },
      { t: "tutor", vi: "gia sư", ipa: "ˈtutər", ex: "My tutor helps me with physics every week.", exVi: "Gia sư giúp mình môn vật lý mỗi tuần." },
      { t: "faculty", vi: "khoa, đội ngũ giảng viên", ipa: "ˈfækəlti", ex: "The faculty of engineering has new labs.", exVi: "Khoa kỹ thuật có các phòng thí nghiệm mới." },
      { t: "plagiarism", vi: "đạo văn", ipa: "ˈpleɪdʒəˌrɪzəm", ex: "Plagiarism is a serious offence at university.", exVi: "Đạo văn là lỗi nghiêm trọng ở đại học." },
      { t: "enrol", vi: "đăng ký nhập học", ipa: "ɪnˈroʊl", ex: "You must enrol before the first of September.", exVi: "Bạn phải đăng ký nhập học trước ngày mùng một tháng Chín." },
      { t: "syllabus", vi: "đề cương môn học", ipa: "ˈsɪləbəs", ex: "Please read the syllabus before the first class.", exVi: "Hãy đọc đề cương trước buổi học đầu tiên." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: câu tường thuật đầy đủ", "Grammar: reported speech in full"),
    body: {
      point: L("Tường thuật câu hỏi, lời yêu cầu và mệnh lệnh của người khác", "Reporting other people's questions, requests and commands"),
      rule: L(
        "Câu hỏi Yes/No: asked/wanted to know + if/whether + mệnh đề thường, không đảo (She asked if I had a tutor). " +
        "Câu hỏi Wh: giữ từ để hỏi, đưa về trật tự câu thường (He asked where the faculty was). " +
        "Mệnh lệnh và yêu cầu: told/asked/ordered + người + (not) to + V (The teacher told us to enrol early). " +
        "Lùi thì: hiện tại đơn thành quá khứ đơn, will thành would, can thành could. Đổi today thành that day, tomorrow thành the next day, here thành there.",
        "Yes/No questions: asked/wanted to know + if/whether + normal word order, no inversion (She asked if I had a tutor). " +
        "Wh-questions: keep the question word, use normal word order (He asked where the faculty was). " +
        "Commands and requests: told/asked/ordered + person + (not) to + verb (The teacher told us to enrol early). " +
        "Backshift: present simple becomes past simple, will becomes would, can becomes could. Change today to that day, tomorrow to the next day, here to there."
      ),
      examples: [
        { t: "She asked me if I had a tutor.", vi: "Cô ấy hỏi mình có gia sư không." },
        { t: "He asked where the faculty office was.", vi: "Anh ấy hỏi văn phòng khoa ở đâu." },
        { t: "The teacher told us to read the syllabus.", vi: "Cô giáo bảo chúng mình đọc đề cương." },
        { t: "The dean asked the students not to talk during the exam.", vi: "Trưởng khoa yêu cầu sinh viên đừng nói chuyện trong giờ thi." },
        { t: "They wanted to know whether tuition was free.", vi: "Họ muốn biết học phí có miễn không." },
        { t: "She said she would enrol the next day.", vi: "Cô ấy nói cô ấy sẽ đăng ký vào ngày hôm sau." },
      ],
      quiz: [
        fill("She asked me ___ I liked the curriculum.", "if", ["Câu hỏi Yes/No dùng if hoặc whether.", "A Yes/No question uses if or whether."]),
        fill("He told me ___ be late again. (not)", "not to", ["Mệnh lệnh phủ định dùng not to + V.", "A negative command uses not to + verb."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He asked where was the library.", "He asked where the library was.", "He asked where is the library."], 1, ["Câu tường thuật dùng trật tự câu thường.", "Reported questions use normal word order."]),
        order(["She", "asked", "if", "I", "had", "finished."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ngày đầu ở đại học", "Listening: the first day at university"),
    body: {
      dialog: [
        { who: "A", t: "How was your first day, Linh?", vi: "Ngày đầu của bạn thế nào, Linh?" },
        { who: "B", t: "Busy! The advisor asked me which courses I wanted to take.", vi: "Bận rộn! Cố vấn hỏi mình muốn học những môn nào." },
        { who: "A", t: "What did you tell her?", vi: "Bạn đã nói gì với cô ấy?" },
        { who: "B", t: "I said I wanted biology and history. She told me to read the syllabus first.", vi: "Mình nói mình muốn học sinh học và lịch sử. Cô ấy bảo mình đọc đề cương trước." },
        { who: "A", t: "Did she ask whether you had a tutor?", vi: "Cô ấy có hỏi bạn có gia sư không?" },
        { who: "B", t: "Yes, and she asked me not to miss the first lecture.", vi: "Có, và cô ấy dặn mình đừng bỏ lỡ buổi giảng đầu tiên." },
        { who: "A", t: "Is the tuition expensive?", vi: "Học phí có đắt không?" },
        { who: "B", t: "I asked her about that. She said I could apply for a scholarship.", vi: "Mình đã hỏi cô ấy chuyện đó. Cô ấy nói mình có thể xin học bổng." },
      ],
      quiz: [
        mc(["Cố vấn hỏi Linh điều gì?", "What did the advisor ask Linh?"], ["Which courses she wanted", "Where she lived", "How old she was"], 0),
        mc(["Cố vấn bảo Linh làm gì trước?", "What did the advisor tell Linh to do first?"], ["Read the syllabus", "Pay tuition", "Find a tutor"], 0),
        mc(["Linh có thể xin gì?", "What can Linh apply for?"], ["A scholarship", "A job", "A visa"], 0),
        listen("She asked me not to miss the first lecture.", ["She asked me not to miss the first lecture.", "She asked me to miss the first lecture.", "She asks me not to miss the first lecture."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: trường học của bạn", "Talk to the AI teacher: your school"),
    body: {
      goal: L("Kể lại cuộc trò chuyện với giáo viên hoặc bạn học, dùng câu tường thuật cho câu hỏi và lời dặn.", "Retell a conversation with a teacher or classmate, using reported speech for questions and instructions."),
      mustUse: ["She asked me if", "He told me to", "asked where", "said that", "not to"],
      opener: { t: "Hi! What did your teacher ask or tell you today? Please use reported speech.", vi: "Chào bạn! Hôm nay giáo viên đã hỏi hoặc dặn bạn điều gì? Hãy dùng câu tường thuật nhé." },
      persona: "school-lunch",
      sit: "teacher",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: kể lại lời của thầy cô", "Task: report what a teacher said"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu kể lại những gì giáo viên đã hỏi hoặc dặn bạn gần đây.", "Say 4 to 5 sentences reporting what a teacher asked or told you recently."),
      model: { t: "Yesterday my teacher asked me if I had finished my project. I said that I would send it the next day. She told me to check the syllabus again. She also asked everyone not to copy from the internet. Then she wanted to know whether we needed a tutor.", vi: "Hôm qua cô giáo hỏi mình đã xong dự án chưa. Mình nói ngày hôm sau sẽ gửi. Cô bảo mình xem lại đề cương. Cô cũng dặn mọi người đừng sao chép từ internet. Rồi cô muốn biết chúng mình có cần gia sư không." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Chương trình học\" tiếng Anh là gì?", "Which word means \"chương trình học\"?"], ["Tuition", "Curriculum", "Faculty"], 1),
    mc(["\"Bắt buộc\" tiếng Anh là gì?", "What is \"bắt buộc\" in English?"], ["Vocational", "Compulsory", "Innovative"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She asked what was my name.", "She asked what my name was.", "She asked what is my name."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He told me don't touch it.", "He told me to not touching it.", "He told me not to touch it."], 2, ["Dùng told + người + not to + V.", "Use told + person + not to + verb."]),
    fill("She asked me ___ I had a tutor.", "whether"),
    fill("He said he ___ enrol the next day. (will)", "would"),
    fill("The teacher told us ___ read the syllabus.", "to"),
    fill("They asked where the faculty ___. (be)", "was"),
    order(["He", "asked", "where", "I", "had", "studied."]),
    order(["She", "told", "us", "not", "to", "plagiarise."]),
    listen("The dean asked whether the tuition was free.", ["The dean asked whether the tuition was free.", "The dean asks whether the tuition is free.", "The dean asked was the tuition free."], 0),
    listen("My tutor told me to read the syllabus.", ["My tutor told me read the syllabus.", "My tutor told me to read the syllabus.", "My tutor tells me to read the syllabus."], 1),
  ],
}, "b2");
