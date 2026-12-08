/* Chương 1: Công việc và học tập (hiện tại hoàn thành: for/since; hiện tại hoàn thành tiếp diễn mở đầu) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(1, {
  title: L("Công việc và học tập", "Work and study"),
  cando: {
    vi: ["Nói về việc bạn đã làm hoặc học được bao lâu", "Dùng for và since với hiện tại hoàn thành", "Phân biệt hiện tại hoàn thành và quá khứ đơn"],
    en: ["I can say how long I have worked or studied", "I can use for and since with the present perfect", "I can tell the present perfect from the past simple"],
  },
  vocab: {
    title: L("Từ vựng: công việc và học tập", "Vocabulary: work and study"),
    words: [
      { t: "career", vi: "sự nghiệp", ipa: "kəˈrɪr", ex: "She wants a career in science.", exVi: "Cô ấy muốn có sự nghiệp trong ngành khoa học." },
      { t: "income", vi: "thu nhập", ipa: "ˈɪnˌkʌm", ex: "Her income is higher than last year.", exVi: "Thu nhập của cô ấy cao hơn năm ngoái." },
      { t: "deadline", vi: "hạn chót", ipa: "ˈdɛdˌlaɪn", ex: "The deadline for the project is Friday.", exVi: "Hạn chót của dự án là thứ Sáu." },
      { t: "degree", vi: "bằng đại học", ipa: "dɪˈɡri", ex: "He has a degree in history.", exVi: "Anh ấy có bằng đại học ngành lịch sử." },
      { t: "scholarship", vi: "học bổng", ipa: "ˈskɑlərˌʃɪp", ex: "She won a scholarship to study abroad.", exVi: "Cô ấy giành được học bổng đi học ở nước ngoài." },
      { t: "graduate", vi: "tốt nghiệp", ipa: "ˈɡrædʒuˌeɪt", ex: "My brother graduated last June.", exVi: "Anh trai mình đã tốt nghiệp vào tháng Sáu năm ngoái." },
      { t: "application", vi: "đơn xin việc, hồ sơ", ipa: "ˌæpləˈkeɪʃən", ex: "I sent my application yesterday.", exVi: "Hôm qua mình đã gửi hồ sơ xin việc." },
      { t: "qualification", vi: "bằng cấp, trình độ", ipa: "ˌkwɑləfəˈkeɪʃən", ex: "A good qualification helps you find a job.", exVi: "Một bằng cấp tốt giúp bạn tìm được việc." },
      { t: "internship", vi: "kỳ thực tập", ipa: "ˈɪnˌtɜrnʃɪp", ex: "He is doing an internship at a bank.", exVi: "Anh ấy đang thực tập ở một ngân hàng." },
      { t: "lecture", vi: "bài giảng", ipa: "ˈlɛktʃər", ex: "The lecture was long but interesting.", exVi: "Bài giảng dài nhưng thú vị." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: hiện tại hoàn thành với for và since", "Grammar: the present perfect with for and since"),
    body: {
      point: L("Nói một việc bắt đầu trong quá khứ và còn kéo dài đến bây giờ", "Talking about something that began in the past and continues now"),
      rule: L(
        "Hiện tại hoàn thành: have/has + quá khứ phân từ (worked, studied, been). Dùng for + khoảng thời gian (for three years) và since + mốc thời gian (since 2022). " +
        "Hỏi: How long have you + quá khứ phân từ? Nếu có mốc thời gian đã qua rõ ràng (yesterday, in 2019, last year) thì dùng quá khứ đơn, không dùng hiện tại hoàn thành. " +
        "Hiện tại hoàn thành tiếp diễn: have/has been + V-ing, nhấn mạnh việc đang diễn ra liên tục (I have been studying for two hours).",
        "Present perfect: have/has + past participle (worked, studied, been). Use for + a period (for three years) and since + a starting point (since 2022). " +
        "Ask: How long have you + past participle? With a finished time (yesterday, in 2019, last year) use the past simple, not the present perfect. " +
        "Present perfect continuous: have/has been + -ing, to stress an activity in progress (I have been studying for two hours)."
      ),
      examples: [
        { t: "I have worked here for three years.", vi: "Mình đã làm việc ở đây được ba năm." },
        { t: "She has studied English since 2022.", vi: "Cô ấy học tiếng Anh từ năm 2022." },
        { t: "How long have you lived in this city?", vi: "Bạn đã sống ở thành phố này bao lâu rồi?" },
        { t: "We have been preparing for the exam for two weeks.", vi: "Chúng mình đã ôn thi được hai tuần." },
        { t: "He has been learning the guitar since March.", vi: "Cậu ấy học đàn guitar từ tháng Ba." },
        { t: "I lived in Hue in 2019.", vi: "Mình đã sống ở Huế vào năm 2019." },
      ],
      quiz: [
        fill("I have lived here ___ 2020.", "since", ["Since đi với mốc thời gian (2020).", "Since goes with a starting point (2020)."]),
        fill("She has worked at the bank ___ five years.", "for", ["For đi với khoảng thời gian.", "For goes with a period of time."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I have seen him yesterday.", "I saw him yesterday.", "I have saw him yesterday."], 1, ["Yesterday là mốc đã qua nên dùng quá khứ đơn.", "Yesterday is a finished time, so use the past simple."]),
        order(["How", "long", "have", "you", "studied", "English?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói chuyện về công việc", "Listening: talking about a job"),
    body: {
      dialog: [
        { who: "A", t: "Hi Nam! Are you still working at the bookshop?", vi: "Chào Nam! Bạn vẫn làm ở hiệu sách chứ?" },
        { who: "B", t: "Yes, I have worked there since last summer.", vi: "Ừ, mình làm ở đó từ mùa hè năm ngoái." },
        { who: "A", t: "Do you like it?", vi: "Bạn có thích không?" },
        { who: "B", t: "I do, but my income is quite low.", vi: "Có, nhưng thu nhập của mình khá thấp." },
        { who: "A", t: "Have you thought about a different career?", vi: "Bạn đã nghĩ đến một sự nghiệp khác chưa?" },
        { who: "B", t: "Yes. I have been studying design for six months.", vi: "Rồi. Mình đang học thiết kế được sáu tháng." },
        { who: "A", t: "That's great! When is your next lecture?", vi: "Tuyệt quá! Bài giảng tiếp theo của bạn khi nào?" },
        { who: "B", t: "Tomorrow evening. The deadline for my first project is next week.", vi: "Tối mai. Hạn chót của dự án đầu tiên là tuần sau." },
      ],
      quiz: [
        mc(["Nam làm ở hiệu sách từ khi nào?", "Since when has Nam worked at the bookshop?"], ["Since last winter", "Since last summer", "For two years"], 1),
        mc(["Nam nói gì về thu nhập?", "What does Nam say about his income?"], ["It is quite low", "It is very high", "It is paid late"], 0),
        mc(["Nam đang học gì?", "What has Nam been studying?"], ["Music", "Cooking", "Design"], 2),
        listen("I have been studying design for six months.", ["I have been studying design for six weeks.", "I have been studying design for six months.", "I studied design for six months."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: công việc và học tập của bạn", "Talk to the AI teacher: your work and study"),
    body: {
      goal: L("Nói bạn học hoặc làm gì, đã được bao lâu và bạn muốn sự nghiệp nào trong tương lai.", "Say what you study or do, how long you have done it and what career you want in the future."),
      mustUse: ["I have studied", "for", "since", "How long have you", "I would like to"],
      opener: { t: "Hi! Tell me about your studies or your job. How long have you been doing it?", vi: "Chào bạn! Kể mình nghe về việc học hoặc công việc của bạn nhé. Bạn đã làm việc đó bao lâu rồi?" },
      persona: "new-friend",
      sit: "interview",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về việc học của bạn", "Task: write about your studies"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu: bạn học hoặc làm gì, đã làm được bao lâu (dùng for và since) và bạn muốn làm nghề gì sau này.", "Write 4 to 5 sentences: what you study or do, how long you have done it (use for and since) and what job you want later."),
      model: { t: "I have studied at this school since 2021. I have been learning English for four years. My favourite lecture is science. I have never missed a deadline. I would like a career as a doctor.", vi: "Mình học ở trường này từ năm 2021. Mình học tiếng Anh được bốn năm. Bài giảng mình thích nhất là môn khoa học. Mình chưa bao giờ trễ hạn chót. Mình muốn làm bác sĩ." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Học bổng\" tiếng Anh là gì?", "Which word means \"học bổng\"?"], ["Income", "Scholarship", "Degree"], 1),
    mc(["\"Hạn chót\" tiếng Anh là gì?", "What is \"hạn chót\" in English?"], ["Deadline", "Lecture", "Career"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She works here since 2020.", "She has worked here since 2020.", "She has work here since 2020."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I have visited Hue in 2018.", "I visited Hue in 2018.", "I have visit Hue in 2018."], 1, ["In 2018 là mốc đã qua nên dùng quá khứ đơn.", "In 2018 is a finished time, so use the past simple."]),
    fill("They have lived in Da Nang ___ ten years.", "for"),
    fill("He has played football ___ he was seven.", "since"),
    fill("I have ___ studying since eight o'clock. (be)", "been"),
    fill("She has ___ here for a month. (work)", "worked"),
    order(["I", "have", "worked", "here", "since", "May."]),
    order(["How", "long", "has", "she", "been", "studying?"]),
    listen("She sent her application yesterday.", ["She sent her application yesterday.", "She has sent her application today.", "She sent her internship yesterday."], 0),
    listen("He has had a degree for two years.", ["He has had a degree since two years.", "He has had a degree for two years.", "He got a degree two years."], 1),
  ],
}, "b1");
