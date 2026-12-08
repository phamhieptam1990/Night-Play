/* Chương 9: Sở thích và kế hoạch (going to / will) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(9, {
  title: L("Sở thích và kế hoạch", "Hobbies and plans"),
  cando: {
    vi: ["Nói về kế hoạch đã định bằng be going to", "Đưa ra quyết định tức thời và lời hứa bằng will", "Mời bạn tham gia câu lạc bộ hoặc hoạt động"],
    en: ["I can talk about planned actions with be going to", "I can make quick decisions and promises with will", "I can invite a friend to a club or an activity"],
  },
  vocab: {
    title: L("Từ vựng: hoạt động và kế hoạch", "Vocabulary: activities and plans"),
    words: [
      { t: "plan", vi: "kế hoạch, dự định", ipa: "plæn", ex: "What is your plan for Saturday?", exVi: "Kế hoạch thứ Bảy của bạn là gì?" },
      { t: "camping", vi: "cắm trại", ipa: "ˈkæmpɪŋ", ex: "We are going camping next month.", exVi: "Tháng sau chúng mình sẽ đi cắm trại." },
      { t: "guitar", vi: "đàn ghi-ta", ipa: "ɡɪˈtɑr", ex: "I want to learn the guitar.", exVi: "Mình muốn học đàn ghi-ta." },
      { t: "club", vi: "câu lạc bộ", ipa: "klʌb", ex: "She is in the school art club.", exVi: "Cô ấy ở câu lạc bộ mỹ thuật của trường." },
      { t: "competition", vi: "cuộc thi", ipa: "ˌkɑmpəˈtɪʃən", ex: "He is in a swimming competition.", exVi: "Cậu ấy tham gia một cuộc thi bơi." },
      { t: "hike", vi: "đi bộ đường dài", ipa: "haɪk", ex: "We are going to hike up the mountain.", exVi: "Chúng mình sẽ đi bộ lên núi." },
      { t: "skateboard", vi: "ván trượt", ipa: "ˈskeɪtˌbɔrd", ex: "My brother rides a skateboard.", exVi: "Anh trai mình chơi ván trượt." },
      { t: "join", vi: "tham gia", ipa: "dʒɔɪn", ex: "Do you want to join our club?", exVi: "Bạn có muốn tham gia câu lạc bộ của bọn mình không?" },
      { t: "practice", vi: "luyện tập", ipa: "ˈpræktɪs", ex: "I practice the guitar every day.", exVi: "Ngày nào mình cũng luyện đàn ghi-ta." },
      { t: "team", vi: "đội, nhóm", ipa: "tim", ex: "Our team will win the game.", exVi: "Đội chúng mình sẽ thắng trận này." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: be going to và will", "Grammar: be going to and will"),
    body: {
      point: L("Nói về tương lai: kế hoạch (be going to) và quyết định tức thời, dự đoán (will)", "Talking about the future: plans (be going to) and quick decisions or predictions (will)"),
      rule: L(
        "Be going to + động từ nguyên mẫu nói về kế hoạch đã có từ trước: I'm going to join the club. Câu hỏi: Are you going to hike? Phủ định: I'm not going to come. " +
        "Will + động từ nguyên mẫu dùng cho quyết định ngay lúc nói, lời hứa, lời đề nghị và dự đoán: It's cold. I'll close the window. I'll help you. Viết tắt: I'll, you'll, won't (= will not). " +
        "Một số cụm hay đi kèm: tomorrow, next week, next year, tonight, soon.",
        "Be going to + base verb is for plans made before: I'm going to join the club. Question: Are you going to hike? Negative: I'm not going to come. " +
        "Will + base verb is for decisions at the moment of speaking, promises, offers and predictions: It's cold. I'll close the window. I'll help you. Short forms: I'll, you'll, won't (= will not). " +
        "Common time words: tomorrow, next week, next year, tonight, soon."
      ),
      examples: [
        { t: "I'm going to join the guitar club.", vi: "Mình sẽ tham gia câu lạc bộ ghi-ta." },
        { t: "We are going to go camping next week.", vi: "Tuần sau chúng mình sẽ đi cắm trại." },
        { t: "Are you going to enter the competition?", vi: "Bạn có định tham gia cuộc thi không?" },
        { t: "I'm tired. I'll rest for ten minutes.", vi: "Mình mệt. Mình sẽ nghỉ mười phút." },
        { t: "Don't worry. I'll help you practice.", vi: "Đừng lo. Mình sẽ giúp bạn luyện tập." },
        { t: "I think our team will win.", vi: "Mình nghĩ đội mình sẽ thắng." },
      ],
      quiz: [
        fill("We ___ going to hike on Sunday.", "are", ["We đi với are.", "We goes with are."]),
        fill("The phone is ringing. I ___ answer it. (will/am going to)", "will", ["Quyết định ngay lúc nói dùng will.", "Use will for a quick decision."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She is going to joins the club.", "She is going to join the club.", "She going to join the club."], 1),
        order(["Are", "you", "going", "to", "practice", "tonight?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kế hoạch cuối tuần", "Listening: weekend plans"),
    body: {
      dialog: [
        { who: "A", t: "Hi Sam! What are you going to do this weekend?", vi: "Chào Sam! Cuối tuần này bạn định làm gì?" },
        { who: "B", t: "I'm going to go camping with my team.", vi: "Mình sẽ đi cắm trại với đội của mình." },
        { who: "A", t: "That sounds fun. Where are you going to camp?", vi: "Nghe vui đấy. Các bạn sẽ cắm trại ở đâu?" },
        { who: "B", t: "By the river. We're going to hike there on Saturday morning.", vi: "Bên bờ sông. Sáng thứ Bảy chúng mình sẽ đi bộ tới đó." },
        { who: "A", t: "Will you bring your guitar?", vi: "Bạn có mang đàn ghi-ta không?" },
        { who: "B", t: "Yes, I will. I'll play some songs at night.", vi: "Có chứ. Buổi tối mình sẽ chơi vài bài." },
        { who: "A", t: "Can I join you?", vi: "Mình đi cùng được không?" },
        { who: "B", t: "Sure! I'll ask my teacher. I'm sure she'll say yes.", vi: "Được chứ! Mình sẽ hỏi cô giáo. Mình chắc cô sẽ đồng ý." },
      ],
      quiz: [
        mc(["Sam sẽ làm gì cuối tuần?", "What is Sam going to do this weekend?"], ["Go camping", "Go shopping", "Stay at home"], 0),
        mc(["Sam sẽ chơi gì vào buổi tối?", "What will Sam play at night?"], ["The guitar", "Football", "Chess"], 0),
        mc(["Sam sẽ hỏi ai?", "Who will Sam ask?"], ["His mother", "His teacher", "His uncle"], 1),
        listen("We're going to hike there on Saturday morning.", ["We're going to hike there on Saturday morning.", "We hiked there on Saturday morning.", "We're going to hike there on Sunday morning."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch của bạn", "Talk to the AI teacher: your plans"),
    body: {
      goal: L("Nói về kế hoạch cuối tuần và năm tới, mời giáo viên cùng tham gia và hứa giúp một việc.", "Talk about your plans for the weekend and next year, invite the teacher to join and promise to help with something."),
      mustUse: ["I'm going to", "Are you going to", "I'll", "next week", "Do you want to join"],
      opener: { t: "Hi! What are you going to do this weekend? Do you have any plans?", vi: "Chào bạn! Cuối tuần này bạn định làm gì? Bạn có kế hoạch gì không?" },
      persona: "buddy",
      sit: "course",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về kế hoạch cuối tuần", "Task: talk about your weekend plans"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu về kế hoạch cuối tuần: bạn sẽ đi đâu, làm gì và với ai, rồi hứa một việc bạn sẽ làm.", "Say 3 to 4 sentences about your weekend plans: where you will go, what you will do and with whom, then promise one thing."),
      model: { t: "This weekend I'm going to go camping with my friends. We are going to hike by the river. I'll bring my guitar. I'll play a song for you.", vi: "Cuối tuần này mình sẽ đi cắm trại với bạn bè. Chúng mình sẽ đi bộ bên bờ sông. Mình sẽ mang đàn ghi-ta. Mình sẽ chơi một bài cho bạn nghe." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Cuộc thi\" tiếng Anh là gì?", "What is \"cuộc thi\" in English?"], ["Competition", "Practice", "Team"], 0),
    mc(["\"Tham gia\" tiếng Anh là gì?", "Which word means \"tham gia\"?"], ["Plan", "Join", "Hike"], 1),
    mc(["Chọn câu đúng cho kế hoạch đã định.", "Choose the correct sentence for a plan."], ["I'm going to visit my aunt tomorrow.", "I going visit my aunt tomorrow.", "I'm going visit my aunt tomorrow."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She will goes to the club.", "She will go to the club.", "She wills go to the club."], 1),
    fill("I'm ___ to learn the guitar. (go)", "going"),
    fill("It's hot in here. I ___ open the window. (will/am going to)", "will"),
    fill("___ you going to join the club?", "Are"),
    fill("We ___ win the game. I'm sure. (will/won't)", "will"),
    order(["I", "will", "help", "you", "practice."]),
    order(["We", "are", "going", "to", "hike", "tomorrow."]),
    listen("I'm going to join the art club.", ["I'm going to join the art club.", "I joined the art club.", "I'm going to join the chess club."], 0),
    listen("Don't worry. I'll help you.", ["Don't worry. I'll help you.", "Don't worry. I helped you.", "Don't worry. I'll call you."], 0),
  ],
}, "a2");
