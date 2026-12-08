/* Chương 9: Phát triển bản thân (tương lai tiếp diễn và tương lai hoàn thành) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(9, {
  title: L("Phát triển bản thân", "Personal growth"),
  cando: {
    vi: ["Nói về việc sẽ đang diễn ra vào một thời điểm trong tương lai", "Dùng tương lai tiếp diễn và tương lai hoàn thành", "Nói về mục tiêu, thói quen và kế hoạch phát triển bản thân"],
    en: ["I can talk about actions in progress at a future time", "I can use the future continuous and the future perfect", "I can discuss goals, habits and plans for personal growth"],
  },
  vocab: {
    title: L("Từ vựng: phát triển bản thân", "Vocabulary: personal growth"),
    words: [
      { t: "ambition", vi: "hoài bão", ipa: "æmˈbɪʃən", ex: "Her ambition is to run a small company.", exVi: "Hoài bão của cô ấy là điều hành một công ty nhỏ." },
      { t: "resilience", vi: "khả năng phục hồi, sự kiên cường", ipa: "rɪˈzɪljəns", ex: "Resilience helps you recover after failure.", exVi: "Sự kiên cường giúp bạn đứng dậy sau thất bại." },
      { t: "motivation", vi: "động lực", ipa: "ˌmoʊtəˈveɪʃən", ex: "I lose motivation when I feel tired.", exVi: "Mình mất động lực khi cảm thấy mệt." },
      { t: "milestone", vi: "cột mốc", ipa: "ˈmaɪlˌstoʊn", ex: "Finishing the course was an important milestone.", exVi: "Hoàn thành khóa học là một cột mốc quan trọng." },
      { t: "mindset", vi: "tư duy, cách nghĩ", ipa: "ˈmaɪndˌsɛt", ex: "A positive mindset can change your results.", exVi: "Tư duy tích cực có thể thay đổi kết quả của bạn." },
      { t: "procrastinate", vi: "trì hoãn", ipa: "proʊˈkræstəˌneɪt", ex: "Many students procrastinate before exams.", exVi: "Nhiều học sinh trì hoãn trước kỳ thi." },
      { t: "discipline", vi: "tính kỷ luật", ipa: "ˈdɪsəplɪn", ex: "Discipline helps you study even when you are tired.", exVi: "Kỷ luật giúp bạn học dù đang mệt." },
      { t: "self-esteem", vi: "lòng tự trọng, sự tự tin vào bản thân", ipa: "ˌsɛlf ɪˈstim", ex: "Praise can raise a child's self-esteem.", exVi: "Lời khen có thể nâng cao sự tự tin của trẻ." },
      { t: "overcome", vi: "vượt qua", ipa: "ˌoʊvərˈkʌm", ex: "He wants to overcome his fear of speaking.", exVi: "Cậu ấy muốn vượt qua nỗi sợ nói trước đám đông." },
      { t: "achievement", vi: "thành tựu", ipa: "əˈtʃivmənt", ex: "Winning the prize was her proudest achievement.", exVi: "Giành giải là thành tựu đáng tự hào nhất của cô ấy." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: tương lai tiếp diễn và tương lai hoàn thành", "Grammar: the future continuous and the future perfect"),
    body: {
      point: L("Nói về việc đang diễn ra hoặc đã hoàn tất vào một thời điểm trong tương lai", "Talking about what will be in progress or finished at a time in the future"),
      rule: L(
        "Tương lai tiếp diễn: will be + V-ing, nói việc đang diễn ra vào một thời điểm tương lai (This time next week, I will be travelling). Cũng dùng để hỏi lịch một cách lịch sự: Will you be using the room? " +
        "Tương lai hoàn thành: will have + V3, nói việc sẽ hoàn tất trước một mốc tương lai (By June, I will have finished the course). Thường đi với by, by the time, before. " +
        "Tương lai hoàn thành tiếp diễn: will have been + V-ing, nhấn mạnh khoảng thời gian (By May, I will have been studying for a year).",
        "Future continuous: will be + -ing, for an action in progress at a point in the future (This time next week, I will be travelling). It also asks politely about plans: Will you be using the room? " +
        "Future perfect: will have + past participle, for an action finished before a future point (By June, I will have finished the course). Often used with by, by the time, before. " +
        "Future perfect continuous: will have been + -ing, to stress duration (By May, I will have been studying for a year)."
      ),
      examples: [
        { t: "This time next year, I will be studying abroad.", vi: "Giờ này năm sau, mình sẽ đang đi du học." },
        { t: "At eight tomorrow, she will be running in the park.", vi: "Lúc tám giờ sáng mai, cô ấy sẽ đang chạy bộ trong công viên." },
        { t: "By December, I will have read thirty books.", vi: "Đến tháng Mười hai, mình sẽ đã đọc ba mươi cuốn sách." },
        { t: "He will have overcome his fear by then.", vi: "Đến lúc đó cậu ấy sẽ đã vượt qua nỗi sợ." },
        { t: "By next month, we will have been training for a year.", vi: "Đến tháng sau, chúng mình sẽ tập luyện được một năm." },
        { t: "Will you be using your laptop this evening?", vi: "Tối nay bạn có dùng laptop không?" },
      ],
      quiz: [
        fill("This time tomorrow, I will ___ taking an exam. (be)", "be", ["Tương lai tiếp diễn: will be + V-ing.", "Future continuous: will be + -ing."]),
        fill("By 2030, she will have ___ her degree. (finish)", "finished", ["Tương lai hoàn thành: will have + V3.", "Future perfect: will have + past participle."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["By Friday, I will finish the project already.", "By Friday, I will have finished the project.", "By Friday, I will be finish the project."], 1, ["Mốc by + hoàn tất → will have + V3.", "By + a deadline → will have + past participle."]),
        order(["At", "noon", "I", "will", "be", "studying."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kế hoạch cho năm tới", "Listening: plans for next year"),
    body: {
      dialog: [
        { who: "A", t: "Hi Mai! What will you be doing this time next year?", vi: "Chào Mai! Giờ này năm sau bạn sẽ đang làm gì?" },
        { who: "B", t: "I hope I will be studying design at university.", vi: "Mình hy vọng mình sẽ đang học thiết kế ở đại học." },
        { who: "A", t: "That's a big ambition! What will you have done by then?", vi: "Hoài bão lớn đấy! Đến lúc đó bạn sẽ đã làm được gì?" },
        { who: "B", t: "I will have finished my portfolio and saved some money.", vi: "Mình sẽ đã hoàn thành hồ sơ tác phẩm và để dành được ít tiền." },
        { who: "A", t: "Are you worried about procrastinating?", vi: "Bạn có lo mình sẽ trì hoãn không?" },
        { who: "B", t: "A little. So I will be practising every morning for an hour.", vi: "Hơi lo. Vì vậy mình sẽ luyện tập mỗi sáng một tiếng." },
        { who: "A", t: "By summer, you will have built a strong habit.", vi: "Đến mùa hè, bạn sẽ đã xây được một thói quen tốt." },
        { who: "B", t: "I hope so. Resilience is the key.", vi: "Mình hy vọng vậy. Sự kiên cường là chìa khóa." },
      ],
      quiz: [
        mc(["Mai hy vọng sẽ học gì?", "What does Mai hope to study?"], ["Design", "Law", "Music"], 0),
        mc(["Mai sẽ luyện tập vào lúc nào?", "When will Mai be practising?"], ["Every morning", "Every night", "Every weekend"], 0),
        mc(["Theo Mai, điều gì là chìa khóa?", "What does Mai say is the key?"], ["Resilience", "Money", "Luck"], 0),
        listen("By summer, you will have built a strong habit.", ["By summer, you will build a strong habit.", "By summer, you will have built a strong habit.", "By summer, you are building a strong habit."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: mục tiêu của bạn", "Talk to the AI teacher: your goals"),
    body: {
      goal: L("Nói về mục tiêu của bạn: điều bạn sẽ đang làm và điều bạn sẽ đã hoàn thành vào một mốc trong tương lai.", "Talk about your goals: what you will be doing and what you will have achieved by a future date."),
      mustUse: ["This time next year", "I will be", "By then", "I will have", "my ambition"],
      opener: { t: "Hello! Where do you see yourself in five years? What will you have achieved by then?", vi: "Xin chào! Bạn thấy mình ở đâu sau năm năm nữa? Đến lúc đó bạn sẽ đã đạt được điều gì?" },
      persona: "new-friend",
      sit: "course",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: kế hoạch năm năm", "Task: a five-year plan"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu về kế hoạch của bạn. Dùng will be + V-ing và will have + V3.", "Say 4 to 5 sentences about your plans. Use will be + -ing and will have + past participle."),
      model: { t: "In five years, I will be working in a hospital. By then, I will have finished medical school. I will have been practising English for ten years. Next summer, I will be training every day to build a better habit. I think my biggest achievement will have been overcoming my shyness.", vi: "Năm năm nữa, mình sẽ đang làm việc ở bệnh viện. Đến lúc đó mình sẽ đã học xong trường y. Mình sẽ đã luyện tiếng Anh được mười năm. Mùa hè tới, mình sẽ đang tập mỗi ngày để có thói quen tốt hơn. Mình nghĩ thành tựu lớn nhất sẽ là việc đã vượt qua tính nhút nhát." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Cột mốc\" tiếng Anh là gì?", "Which word means \"cột mốc\"?"], ["Habit", "Milestone", "Mindset"], 1),
    mc(["\"Vượt qua\" tiếng Anh là gì?", "What is \"vượt qua\" in English?"], ["Procrastinate", "Overcome", "Regulate"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["This time tomorrow, I will fly to Hue.", "This time tomorrow, I will be flying to Hue.", "This time tomorrow, I will have flown to Hue."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["By 2030, he will be finishing his degree.", "By 2030, he will have finished his degree.", "By 2030, he will finishing his degree."], 1, ["Mốc by + hoàn tất → will have + V3.", "By + deadline → will have + past participle."]),
    fill("At nine tonight, we will ___ watching the match. (be)", "be"),
    fill("By June, she will have ___ the book. (read)", "read"),
    fill("By then, I will have been ___ for two hours. (study)", "studying"),
    fill("Next Monday at ten, he will be ___ a lecture. (give)", "giving"),
    order(["By", "May,", "I", "will", "have", "finished", "it."]),
    order(["This", "time", "next", "week,", "she", "will", "be", "travelling."]),
    listen("At eight tomorrow, she will be running in the park.", ["At eight tomorrow, she will run in the park.", "At eight tomorrow, she will be running in the park.", "At eight tomorrow, she will have run in the park."], 1),
    listen("By the time you arrive, we will have left.", ["By the time you arrive, we will have left.", "By the time you arrive, we will be leaving.", "By the time you arrived, we left."], 0),
  ],
}, "b2");
