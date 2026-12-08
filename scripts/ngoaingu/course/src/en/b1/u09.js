/* Chương 9: Sức khỏe và lối sống (danh động từ và động từ nguyên mẫu) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(9, {
  title: L("Sức khỏe và lối sống", "Health and lifestyle"),
  cando: {
    vi: ["Nói về thói quen ăn uống, vận động và nghỉ ngơi", "Chọn đúng V-ing hoặc to + động từ sau một số động từ", "Khuyên bạn bè sống lành mạnh hơn"],
    en: ["I can talk about eating, exercise and rest habits", "I can choose -ing or to + verb after common verbs", "I can advise friends to live more healthily"],
  },
  vocab: {
    title: L("Từ vựng: sức khỏe và lối sống", "Vocabulary: health and lifestyle"),
    words: [
      { t: "diet", vi: "chế độ ăn", ipa: "ˈdaɪət", ex: "A healthy diet includes a lot of fruit.", exVi: "Chế độ ăn lành mạnh có nhiều trái cây." },
      { t: "habit", vi: "thói quen", ipa: "ˈhæbət", ex: "Drinking water is a good habit.", exVi: "Uống nước là một thói quen tốt." },
      { t: "vitamin", vi: "vitamin", ipa: "ˈvaɪtəmən", ex: "Oranges have a lot of vitamin C.", exVi: "Cam có nhiều vitamin C." },
      { t: "stress", vi: "căng thẳng", ipa: "strɛs", ex: "Exams cause a lot of stress.", exVi: "Kỳ thi gây ra nhiều căng thẳng." },
      { t: "relax", vi: "thư giãn", ipa: "rɪˈlæks", ex: "I relax by listening to music.", exVi: "Mình thư giãn bằng cách nghe nhạc." },
      { t: "nutrition", vi: "dinh dưỡng", ipa: "nuˈtrɪʃən", ex: "Good nutrition helps you grow.", exVi: "Dinh dưỡng tốt giúp bạn lớn lên." },
      { t: "calorie", vi: "calo", ipa: "ˈkæləri", ex: "Sweet drinks have a lot of calories.", exVi: "Đồ uống ngọt có nhiều calo." },
      { t: "fitness", vi: "thể lực, sự khỏe mạnh", ipa: "ˈfɪtnəs", ex: "Swimming improves your fitness.", exVi: "Bơi lội cải thiện thể lực của bạn." },
      { t: "lifestyle", vi: "lối sống", ipa: "ˈlaɪfˌstaɪl", ex: "An active lifestyle keeps you strong.", exVi: "Lối sống năng động giúp bạn khỏe mạnh." },
      { t: "snack", vi: "đồ ăn vặt", ipa: "snæk", ex: "An apple is a healthy snack.", exVi: "Quả táo là món ăn vặt lành mạnh." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: V-ing hay to + động từ", "Grammar: -ing or to + verb"),
    body: {
      point: L("Chọn danh động từ (V-ing) hoặc động từ nguyên mẫu có to sau động từ khác", "Choosing the gerund (-ing) or the to-infinitive after another verb"),
      rule: L(
        "Sau enjoy, avoid, mind, finish, keep, suggest, give up dùng V-ing (I enjoy swimming). Sau want, need, decide, hope, plan, learn, promise, would like dùng to + động từ (I want to relax). " +
        "Sau giới từ luôn dùng V-ing (good at cooking, interested in running). V-ing cũng làm chủ ngữ: Eating well is important. " +
        "Một số động từ đi được với cả hai và nghĩa gần như giống nhau: like, love, start (I like swimming / I like to swim). " +
        "Cẩn thận: stop doing = ngừng làm; stop to do = dừng lại để làm.",
        "After enjoy, avoid, mind, finish, keep, suggest, give up use -ing (I enjoy swimming). After want, need, decide, hope, plan, learn, promise, would like use to + verb (I want to relax). " +
        "After a preposition always use -ing (good at cooking, interested in running). An -ing form can also be the subject: Eating well is important. " +
        "Some verbs take both with almost the same meaning: like, love, start (I like swimming / I like to swim). " +
        "Careful: stop doing = quit; stop to do = pause in order to do something."
      ),
      examples: [
        { t: "I enjoy swimming after school.", vi: "Mình thích bơi sau giờ học." },
        { t: "She wants to improve her fitness.", vi: "Cô ấy muốn cải thiện thể lực." },
        { t: "You should avoid eating too many snacks.", vi: "Bạn nên tránh ăn quá nhiều đồ ăn vặt." },
        { t: "He decided to change his diet.", vi: "Cậu ấy quyết định thay đổi chế độ ăn." },
        { t: "Relaxing is good for stress.", vi: "Thư giãn tốt cho việc giảm căng thẳng." },
        { t: "I'm interested in learning about nutrition.", vi: "Mình quan tâm đến việc tìm hiểu về dinh dưỡng." },
      ],
      quiz: [
        fill("I enjoy ___ in the park. (run)", "running", ["Sau enjoy dùng V-ing.", "After enjoy use -ing."]),
        fill("She decided ___ more fruit. (eat)", "to eat", ["Sau decide dùng to + động từ.", "After decide use to + verb."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I want going home.", "I want to go home.", "I want go home."], 1),
        order(["He", "gave", "up", "eating", "sweets."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: thay đổi thói quen", "Listening: changing habits"),
    body: {
      dialog: [
        { who: "A", t: "Hi Tom! You look healthier these days.", vi: "Chào Tom! Dạo này bạn trông khỏe hơn." },
        { who: "B", t: "Thanks! I decided to change my lifestyle last month.", vi: "Cảm ơn! Tháng trước mình đã quyết định thay đổi lối sống." },
        { who: "A", t: "What did you change?", vi: "Bạn đã thay đổi những gì?" },
        { who: "B", t: "I gave up drinking sweet drinks. I also keep eating fruit as a snack.", vi: "Mình bỏ uống nước ngọt. Mình cũng ăn trái cây làm đồ ăn vặt." },
        { who: "A", t: "Do you do any exercise?", vi: "Bạn có tập thể dục không?" },
        { who: "B", t: "Yes, I enjoy running in the morning. It reduces my stress.", vi: "Có, mình thích chạy buổi sáng. Nó giúp mình bớt căng thẳng." },
        { who: "A", t: "I want to improve my fitness too.", vi: "Mình cũng muốn cải thiện thể lực." },
        { who: "B", t: "Why don't you start jogging with me?", vi: "Sao bạn không bắt đầu chạy bộ cùng mình?" },
      ],
      quiz: [
        mc(["Tom đã bỏ thói quen nào?", "What did Tom give up?"], ["Eating fruit", "Drinking sweet drinks", "Running"], 1),
        mc(["Tom thích làm gì vào buổi sáng?", "What does Tom enjoy in the morning?"], ["Swimming", "Cycling", "Running"], 2),
        mc(["Bạn A muốn làm gì?", "What does A want to do?"], ["Improve his fitness", "Change schools", "Cook dinner"], 0),
        listen("I decided to change my lifestyle.", ["I decided changing my lifestyle.", "I decided to change my lifestyle.", "I decide to change my lifestyle."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: lối sống lành mạnh", "Talk to the AI teacher: a healthy lifestyle"),
    body: {
      goal: L("Nói về thói quen sống của bạn và khuyên người khác sống lành mạnh hơn.", "Talk about your lifestyle habits and advise others to live more healthily."),
      mustUse: ["I enjoy", "I want to", "I decided to", "You should avoid", "Why don't you"],
      opener: { t: "Hi! What do you enjoy doing to stay healthy? What do you want to change?", vi: "Chào bạn! Bạn thích làm gì để giữ sức khỏe? Bạn muốn thay đổi điều gì?" },
      persona: "school-lunch",
      sit: "dentist",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: kế hoạch sống khỏe", "Task: a plan for a healthy life"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu về kế hoạch sống khỏe của bạn (dùng enjoy/avoid + V-ing và want/decide + to).", "Say 4 to 5 sentences about your plan for a healthy life (use enjoy/avoid + -ing and want/decide + to)."),
      model: { t: "I enjoy playing football with my friends. I want to improve my fitness. I decided to eat more vitamins and fewer snacks. I will avoid drinking sweet drinks. I also plan to sleep earlier.", vi: "Mình thích chơi bóng đá với bạn. Mình muốn cải thiện thể lực. Mình quyết định ăn nhiều vitamin hơn và ít đồ ăn vặt hơn. Mình sẽ tránh uống nước ngọt. Mình cũng dự định đi ngủ sớm hơn." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Thói quen\" tiếng Anh là gì?", "Which word means \"thói quen\"?"], ["Diet", "Habit", "Snack"], 1),
    mc(["\"Căng thẳng\" tiếng Anh là gì?", "What is \"căng thẳng\" in English?"], ["Stress", "Fitness", "Calorie"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She enjoys to dance.", "She enjoys dancing.", "She enjoys dance."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["We hope visiting you.", "We hope to visit you.", "We hope visit you."], 1),
    fill("He avoids ___ late at night. (eat)", "eating"),
    fill("I need ___ more water. (drink)", "to drink"),
    fill("She is good at ___ . (swim)", "swimming"),
    fill("They planned ___ early. (leave)", "to leave"),
    order(["I", "want", "to", "improve", "my", "fitness."]),
    order(["She", "enjoys", "running", "every", "morning."]),
    listen("He gave up eating sweets.", ["He gave up eating sweets.", "He gave up to eat sweets.", "He gives up eating sweets."], 0),
    listen("I decided to relax at home.", ["I decided relaxing at home.", "I decided to relax at home.", "I decide to relax at home."], 1),
  ],
}, "b1");
