/* Chương 9: Thời tiết và quần áo */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu về thời tiết và quần áo", en: "Uses weather and clothes phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(9, {
  title: L("Thời tiết và quần áo", "Weather and clothes"),
  cando: {
    vi: ["Nói về thời tiết hôm nay", "Nói mình mặc gì", "Gợi ý ai đó mặc gì hợp thời tiết"],
    en: ["I can talk about today's weather", "I can say what I am wearing", "I can suggest what to wear for the weather"],
  },
  vocab: {
    title: L("Từ vựng: thời tiết, quần áo", "Vocabulary: weather and clothes"),
    words: [
      { t: "sunny", vi: "có nắng", ipa: "ˈsʌni", ex: "It's sunny today.", exVi: "Hôm nay trời nắng." },
      { t: "rainy", vi: "có mưa", ipa: "ˈreɪni", ex: "It's a rainy day.", exVi: "Hôm nay là một ngày mưa." },
      { t: "cloudy", vi: "nhiều mây", ipa: "ˈklaʊdi", ex: "It's cloudy this morning.", exVi: "Sáng nay trời nhiều mây." },
      { t: "windy", vi: "có gió", ipa: "ˈwɪndi", ex: "It's windy on the hill.", exVi: "Trên đồi có gió." },
      { t: "hot", vi: "nóng", ipa: "hɑt", ex: "It's hot in July.", exVi: "Tháng Bảy trời nóng." },
      { t: "cold", vi: "lạnh", ipa: "koʊld", ex: "It's cold in winter.", exVi: "Mùa đông trời lạnh." },
      { t: "wear", vi: "mặc, đội, mang", ipa: "wɛr", ex: "I wear a coat in winter.", exVi: "Mùa đông mình mặc áo khoác." },
      { t: "shirt", vi: "áo sơ mi, áo", ipa: "ʃɜrt", ex: "His shirt is white.", exVi: "Áo của cậu ấy màu trắng." },
      { t: "jacket", vi: "áo khoác", ipa: "ˈdʒækɪt", ex: "Take a jacket with you.", exVi: "Hãy mang theo một cái áo khoác." },
      { t: "shoes", vi: "giày", ipa: "ʃuz", ex: "My shoes are new.", exVi: "Giày của mình còn mới." },
      { t: "hat", vi: "mũ", ipa: "hæt", ex: "Wear a hat in the sun.", exVi: "Hãy đội mũ khi trời nắng." },
      { t: "umbrella", vi: "cái ô, cái dù", ipa: "ʌmˈbrɛlə", ex: "Bring an umbrella.", exVi: "Hãy mang theo ô." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: It's... và đang mặc", "Grammar: It's... and wearing"),
    body: {
      point: L("Nói về thời tiết với It's và nói đang mặc gì với I'm wearing", "Weather with It's and what you are wearing with I'm wearing"),
      rule: L(
        "Thời tiết luôn có chủ ngữ it: It's sunny. It's cold. Hỏi: " +
        "\"What's the weather like?\" Với trời mưa, nói \"It's raining.\" Hiện tại tiếp diễn dùng am/is/are + động từ-ing cho việc đang xảy ra: I'm wearing a jacket. " +
        "She's wearing a hat. Khuyên: \"Wear a jacket. It's cold!\" hoặc \"You need an umbrella.\"",
        "Weather always uses it: It's sunny. It's cold. Ask: " +
        "\"What's the weather like?\" For rain you can say \"It's raining.\" The present continuous uses am/is/are + verb-ing for what is happening now: I'm wearing a jacket. " +
        "She's wearing a hat. Give advice: \"Wear a jacket. It's cold!\" or \"You need an umbrella.\""
      ),
      examples: [
        { t: "What's the weather like today?", vi: "Hôm nay thời tiết thế nào?" },
        { t: "It's cold and windy.", vi: "Trời lạnh và có gió." },
        { t: "I'm wearing a jacket.", vi: "Mình đang mặc áo khoác." },
        { t: "She's wearing a red hat.", vi: "Cô ấy đang đội mũ đỏ." },
        { t: "It's raining. Take an umbrella!", vi: "Trời đang mưa. Mang theo ô nhé!" },
        { t: "You don't need a jacket. It's hot.", vi: "Bạn không cần áo khoác. Trời nóng." },
      ],
      quiz: [
        fill("___ cold today.", "It's"),
        fill("I'm ___ a hat. (wear)", "wearing"),
        mc(["Hỏi thời tiết, bạn nói gì?", "How do you ask about the weather?"], ["How is weather?", "What's the weather like?", "Where is the weather?"], 1),
        order(["She", "is", "wearing", "a", "jacket."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuẩn bị đi dã ngoại", "Listening: getting ready for a picnic"),
    body: {
      dialog: [
        { who: "A", t: "An, what's the weather like today?", vi: "An ơi, hôm nay thời tiết thế nào?" },
        { who: "B", t: "It's cloudy and a little windy.", vi: "Trời nhiều mây và hơi có gió." },
        { who: "A", t: "Is it cold?", vi: "Trời có lạnh không?" },
        { who: "B", t: "Yes, a bit. Wear a jacket.", vi: "Có, hơi lạnh. Mặc áo khoác vào nhé." },
        { who: "A", t: "OK. Do I need an umbrella?", vi: "Được. Mình có cần ô không?" },
        { who: "B", t: "Yes, take one. It's going to rain later.", vi: "Có, mang theo một cái. Lát nữa trời sẽ mưa." },
        { who: "A", t: "What are you wearing?", vi: "Bạn đang mặc gì?" },
        { who: "B", t: "I'm wearing my blue jacket and white shoes.", vi: "Mình đang mặc áo khoác xanh và đi giày trắng." },
      ],
      quiz: [
        mc(["Thời tiết lúc này thế nào?", "What is the weather like now?"], ["Sunny and hot", "Cloudy and windy", "Snowy"], 1),
        mc(["B bảo A mang gì?", "What does B tell A to wear or take?"], ["A jacket and an umbrella", "A hat only", "Nothing"], 0),
        mc(["B đi giày màu gì?", "What color are B's shoes?"], ["Blue", "White", "Black"], 1),
        listen("It's cold today.", ["It's cold today.", "It's old today.", "It's hot today."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hôm nay mặc gì", "Talk to the AI teacher: what to wear today"),
    body: {
      goal: L("Nói thời tiết hôm nay, nói bạn đang mặc gì và gợi ý bạn mới nên mặc gì.", "Describe today's weather, say what you are wearing and suggest what the friend should wear."),
      mustUse: ["It's", "What's the weather like", "I'm wearing", "Take", "You need"],
      opener: { t: "Look outside! What's the weather like today?", vi: "Nhìn ra ngoài nào! Hôm nay thời tiết thế nào?" },
      persona: "rainy-day",
      sit: "clothes",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: bản tin thời tiết nhỏ", "Task: a mini weather report"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu như một bản tin: thời tiết hôm nay, nhiệt độ nóng hay lạnh và nên mặc gì.", "Speak 3 to 4 sentences like a news report: today's weather, hot or cold, and what to wear."),
      model: { t: "Good morning! It's rainy and cold today. Wear a jacket and take an umbrella. Have a nice day!", vi: "Chào buổi sáng! Hôm nay trời mưa và lạnh. Hãy mặc áo khoác và mang ô. Chúc bạn một ngày vui!" },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Có mưa\" tiếng Anh là gì?", "What is \"có mưa\" in English?"], ["Windy", "Rainy", "Sunny"], 1),
    mc(["Trời nắng gắt, bạn nên mang gì?", "It's very sunny. What should you wear?"], ["A hat", "A jacket", "An umbrella"], 0),
    mc(["Từ nào là quần áo?", "Which word is clothing?"], ["Cloudy", "Jacket", "Windy"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Is sunny today.", "It sunny today.", "It's sunny today."], 2),
    fill("It's cold. ___ a jacket.", "Wear"),
    fill("She is ___ a red hat. (wear)", "wearing"),
    fill("What's the ___ like today?", "weather"),
    fill("It's raining. Take an ___.", "umbrella"),
    order(["It's", "hot", "and", "sunny."]),
    order(["I'm", "wearing", "white", "shoes."]),
    listen("It's windy today.", ["It's windy today.", "It's rainy today.", "It's cloudy today."], 0),
    listen("Take an umbrella.", ["Take a jacket.", "Take an umbrella.", "Take a hat."], 1),
  ],
});
