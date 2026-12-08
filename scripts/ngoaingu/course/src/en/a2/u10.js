/* Chương 10: Thời tiết, mùa và kế hoạch dự phòng (câu điều kiện loại 1) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(10, {
  title: L("Thời tiết, mùa và kế hoạch dự phòng", "Weather, seasons and backup plans"),
  cando: {
    vi: ["Hiểu và nói về dự báo thời tiết", "Nói về các mùa trong năm", "Dùng If + hiện tại, will + động từ để nói điều có thể xảy ra"],
    en: ["I can understand and talk about a weather forecast", "I can talk about the seasons", "I can use If + present, will + verb for real possibilities"],
  },
  vocab: {
    title: L("Từ vựng: dự báo và các mùa", "Vocabulary: forecasts and seasons"),
    words: [
      { t: "forecast", vi: "dự báo", ipa: "ˈfɔrˌkæst", ex: "The forecast says it will rain.", exVi: "Dự báo nói trời sẽ mưa." },
      { t: "storm", vi: "cơn bão, giông", ipa: "stɔrm", ex: "A big storm is coming.", exVi: "Một cơn bão lớn đang tới." },
      { t: "snow", vi: "tuyết", ipa: "snoʊ", ex: "It snows a lot in Canada.", exVi: "Ở Canada tuyết rơi nhiều." },
      { t: "temperature", vi: "nhiệt độ", ipa: "ˈtɛmprətʃər", ex: "The temperature is thirty degrees.", exVi: "Nhiệt độ là ba mươi độ." },
      { t: "season", vi: "mùa", ipa: "ˈsizən", ex: "Spring is my favorite season.", exVi: "Mùa xuân là mùa mình yêu thích." },
      { t: "spring", vi: "mùa xuân", ipa: "sprɪŋ", ex: "Flowers open in spring.", exVi: "Hoa nở vào mùa xuân." },
      { t: "summer", vi: "mùa hè", ipa: "ˈsʌmər", ex: "We swim a lot in summer.", exVi: "Mùa hè chúng mình bơi rất nhiều." },
      { t: "autumn", vi: "mùa thu", ipa: "ˈɔtəm", ex: "Leaves fall in autumn.", exVi: "Lá rụng vào mùa thu." },
      { t: "winter", vi: "mùa đông", ipa: "ˈwɪntər", ex: "It is cold and dry in winter.", exVi: "Mùa đông trời lạnh và khô." },
      { t: "indoors", vi: "trong nhà", ipa: "ˌɪnˈdɔrz", ex: "We stayed indoors because of the storm.", exVi: "Vì có bão nên chúng mình ở trong nhà." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: câu điều kiện loại 1", "Grammar: the first conditional"),
    body: {
      point: L("Nói điều có thể xảy ra và kết quả của nó: If + hiện tại đơn, will + động từ", "Talking about real possibilities and their results: If + present simple, will + verb"),
      rule: L(
        "Mệnh đề If dùng hiện tại đơn, mệnh đề kết quả dùng will + động từ nguyên mẫu: If it rains, we will stay indoors. Không dùng will sau if: If it will rain là sai. " +
        "Có thể đảo vế: We will stay indoors if it rains (khi đảo thì không cần dấu phẩy). Phủ định kết quả: won't. Câu hỏi: What will you do if it snows? " +
        "Dùng cho kế hoạch dự phòng, lời cảnh báo và lời hứa: If you don't wear a coat, you'll be cold.",
        "The If clause uses the present simple and the result clause uses will + base verb: If it rains, we will stay indoors. Do not use will after if: If it will rain is wrong. " +
        "You can swap the clauses: We will stay indoors if it rains (no comma when swapped). Negative result: won't. Question: What will you do if it snows? " +
        "Use it for backup plans, warnings and promises: If you don't wear a coat, you'll be cold."
      ),
      examples: [
        { t: "If it rains, we will stay indoors.", vi: "Nếu trời mưa, chúng mình sẽ ở trong nhà." },
        { t: "If the storm comes, we won't go hiking.", vi: "Nếu bão đến, chúng mình sẽ không đi bộ đường dài." },
        { t: "What will you do if it snows tomorrow?", vi: "Ngày mai nếu có tuyết thì bạn sẽ làm gì?" },
        { t: "If you don't wear a coat, you'll be cold.", vi: "Nếu bạn không mặc áo khoác thì bạn sẽ lạnh." },
        { t: "We'll have a picnic if the weather is nice.", vi: "Nếu thời tiết đẹp thì chúng mình sẽ đi dã ngoại." },
        { t: "If it is hot, I will drink a lot of water.", vi: "Nếu trời nóng, mình sẽ uống thật nhiều nước." },
      ],
      quiz: [
        fill("If it ___ tomorrow, we will stay at home. (rain)", "rains", ["Sau if dùng hiện tại đơn, he/she/it thêm s.", "After if use the present simple; it takes -s."]),
        fill("If you study hard, you ___ pass the test. (will/would)", "will"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If it will snow, we will build a snowman.", "If it snows, we will build a snowman.", "If it snows, we build will a snowman."], 1, ["Không dùng will trong mệnh đề if.", "Do not use will in the if clause."]),
        order(["If", "it", "snows,", "we", "will", "make", "a", "snowman."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: dự báo thời tiết", "Listening: the weather forecast"),
    body: {
      dialog: [
        { who: "A", t: "Have you seen the forecast for tomorrow?", vi: "Bạn đã xem dự báo thời tiết ngày mai chưa?" },
        { who: "B", t: "Yes. There will be a storm in the afternoon.", vi: "Rồi. Chiều mai sẽ có giông." },
        { who: "A", t: "Oh no. What will we do if it rains?", vi: "Ôi không. Nếu mưa thì mình sẽ làm gì?" },
        { who: "B", t: "If it rains, we will stay indoors and play board games.", vi: "Nếu mưa, mình sẽ ở trong nhà chơi cờ bàn." },
        { who: "A", t: "And if the sun comes out?", vi: "Còn nếu trời nắng thì sao?" },
        { who: "B", t: "Then we'll go to the park in the morning.", vi: "Thế thì buổi sáng mình sẽ đi công viên." },
        { who: "A", t: "What is the temperature going to be?", vi: "Nhiệt độ sẽ là bao nhiêu?" },
        { who: "B", t: "About twenty-five degrees. Bring a jacket just in case.", vi: "Khoảng hai mươi lăm độ. Cứ mang áo khoác phòng khi cần." },
      ],
      quiz: [
        mc(["Chiều mai thời tiết thế nào?", "What will the weather be like tomorrow afternoon?"], ["A storm", "Snow", "Sunny"], 0),
        mc(["Nếu mưa họ sẽ làm gì?", "What will they do if it rains?"], ["Go to the park", "Stay indoors", "Go swimming"], 1),
        mc(["Nhiệt độ khoảng bao nhiêu?", "What will the temperature be?"], ["15 degrees", "25 degrees", "35 degrees"], 1),
        listen("If it rains, we will stay indoors.", ["If it rains, we will stay indoors.", "If it rained, we stayed indoors.", "If it rains, we will go outdoors."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch nếu trời mưa", "Talk to the AI teacher: plans if it rains"),
    body: {
      goal: L("Bàn kế hoạch cho một ngày đi chơi và nói bạn sẽ làm gì nếu thời tiết xấu hoặc đẹp.", "Plan a day out and say what you will do if the weather is bad or good."),
      mustUse: ["If it rains", "we will", "If the weather is", "I'll", "forecast"],
      opener: { t: "Hi! The forecast says rain tomorrow. What will we do if it rains?", vi: "Chào bạn! Dự báo nói mai có mưa. Nếu mưa thì mình sẽ làm gì?" },
      persona: "rainy-day",
      sit: "bike",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết kế hoạch dự phòng", "Task: write a backup plan"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về kế hoạch cuối tuần của bạn. Dùng If để nói bạn sẽ làm gì nếu trời mưa và nếu trời nắng.", "Write 4 to 5 sentences about your weekend plan. Use If to say what you will do if it rains and if it is sunny."),
      model: { t: "On Saturday I want to go to the park with my friends. If it is sunny, we will play football. If it rains, we will stay indoors and play games. If the storm is very bad, I won't go out. I will read a book.", vi: "Thứ Bảy mình muốn đi công viên với bạn. Nếu trời nắng, chúng mình sẽ chơi bóng đá. Nếu mưa, chúng mình sẽ ở trong nhà chơi trò chơi. Nếu bão quá to, mình sẽ không ra ngoài. Mình sẽ đọc sách." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Nhiệt độ\" tiếng Anh là gì?", "What is \"nhiệt độ\" in English?"], ["Forecast", "Temperature", "Season"], 1),
    mc(["\"Mùa thu\" tiếng Anh là gì?", "Which word means \"mùa thu\"?"], ["Autumn", "Winter", "Spring"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If it rains, I will stay home.", "If it will rain, I will stay home.", "If it rains, I stay will home."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If I will see him, I will say hello.", "If I see him, I will say hello.", "If I saw him, I will say hello."], 1),
    fill("If it ___ tonight, we will make a snowman. (snow)", "snows"),
    fill("If you eat too much, you ___ feel sick. (will/would)", "will"),
    fill("We won't go hiking if the ___ is bad. (weather/water)", "weather"),
    fill("What ___ you do if it rains?", "will"),
    order(["If", "it", "rains,", "we", "will", "stay", "indoors."]),
    order(["We", "will", "have", "a", "picnic", "if", "it", "is", "sunny."]),
    listen("A big storm is coming tomorrow.", ["A big storm is coming tomorrow.", "A big snow is coming tomorrow.", "A big storm came yesterday."], 0),
    listen("If it snows, we will build a snowman.", ["If it snows, we will build a snowman.", "If it rains, we will build a snowman.", "If it snows, we will build a house."], 0),
  ],
}, "a2");
