/* Chương 8: Thời gian rảnh và sở thích */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng I like / I love + động từ-ing", en: "Uses I like / I love + verb-ing" },
  { k: "sentences", vi: "Nói/viết thành câu đầy đủ", en: "Complete sentences" },
  { k: "fluency", vi: "Rõ ràng, mạch lạc", en: "Clear and easy to follow" },
];
module.exports = unit(8, {
  title: L("Thời gian rảnh và sở thích", "Free time and hobbies"),
  cando: {
    vi: ["Nói mình thích hoặc không thích điều gì", "Hỏi người khác về sở thích", "Rủ bạn cùng làm một việc"],
    en: ["I can say what I like and don't like", "I can ask others about their hobbies", "I can invite a friend to do something"],
  },
  vocab: {
    title: L("Từ vựng: sở thích", "Vocabulary: hobbies"),
    words: [
      { t: "hobby", vi: "sở thích", ipa: "ˈhɑbi", ex: "My hobby is drawing.", exVi: "Sở thích của mình là vẽ." },
      { t: "music", vi: "âm nhạc", ipa: "ˈmjuzɪk", ex: "I listen to music every day.", exVi: "Mình nghe nhạc mỗi ngày." },
      { t: "movie", vi: "phim", ipa: "ˈmuvi", ex: "Let's watch a movie.", exVi: "Mình cùng xem phim nhé." },
      { t: "game", vi: "trò chơi", ipa: "ɡeɪm", ex: "This game is fun.", exVi: "Trò chơi này vui." },
      { t: "swim", vi: "bơi", ipa: "swɪm", ex: "I swim in the summer.", exVi: "Mình đi bơi vào mùa hè." },
      { t: "draw", vi: "vẽ", ipa: "drɔ", ex: "She draws cats.", exVi: "Cô ấy vẽ mèo." },
      { t: "dance", vi: "nhảy, múa", ipa: "dæns", ex: "We dance at the party.", exVi: "Chúng mình nhảy ở bữa tiệc." },
      { t: "sing", vi: "hát", ipa: "sɪŋ", ex: "He sings very well.", exVi: "Cậu ấy hát rất hay." },
      { t: "read", vi: "đọc", ipa: "rid", ex: "I read comics after dinner.", exVi: "Mình đọc truyện tranh sau bữa tối." },
      { t: "cook", vi: "nấu ăn", ipa: "kʊk", ex: "My dad likes to cook.", exVi: "Bố mình thích nấu ăn." },
      { t: "sport", vi: "thể thao", ipa: "spɔrt", ex: "Football is my favorite sport.", exVi: "Bóng đá là môn thể thao mình thích nhất." },
      { t: "favorite", vi: "yêu thích", ipa: "ˈfeɪvərɪt", ex: "Blue is my favorite color.", exVi: "Xanh dương là màu mình thích nhất." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: like + động từ-ing", "Grammar: like + verb-ing"),
    body: {
      point: L("Nói điều mình thích: I like swimming", "Saying what you like: I like swimming"),
      rule: L(
        "Sau like, love, hate dùng động từ thêm -ing: I like singing. I love drawing. Phủ định dùng don't/doesn't: I don't like cooking. Hỏi: \"Do you like dancing?\" Trả lời: " +
        "\"Yes, I do.\" / \"No, I don't.\" Rủ bạn: \"Let's play a game!\" hoặc \"Do you want to swim?\" Với he/she/it: He likes music (thêm -s ở like).",
        "After like, love and hate use verb + -ing: I like singing. I love drawing. Negative uses don't/doesn't: I don't like cooking. Ask: \"Do you like dancing?\" Answer: " +
        "\"Yes, I do.\" / \"No, I don't.\" Invite: \"Let's play a game!\" or \"Do you want to swim?\" With he/she/it add -s to like: He likes music."
      ),
      examples: [
        { t: "I like swimming.", vi: "Mình thích bơi." },
        { t: "She loves drawing.", vi: "Cô ấy rất thích vẽ." },
        { t: "Do you like dancing?", vi: "Bạn có thích nhảy không?" },
        { t: "No, I don't. I like reading.", vi: "Không. Mình thích đọc sách." },
        { t: "He doesn't like cooking.", vi: "Cậu ấy không thích nấu ăn." },
        { t: "Let's watch a movie!", vi: "Mình cùng xem phim nhé!" },
      ],
      quiz: [
        fill("I like ___. (swim)", "swimming"),
        fill("She ___ singing. (like)", "likes"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He doesn't likes music.", "He doesn't like music.", "He don't like music."], 1),
        order(["Do", "you", "like", "dancing?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về sở thích", "Listening: talking about hobbies"),
    body: {
      dialog: [
        { who: "A", t: "Hi Linh! What do you do in your free time?", vi: "Chào Linh! Lúc rảnh bạn làm gì?" },
        { who: "B", t: "I like drawing and listening to music.", vi: "Mình thích vẽ và nghe nhạc." },
        { who: "A", t: "Cool! Do you like sports?", vi: "Hay quá! Bạn có thích thể thao không?" },
        { who: "B", t: "Yes, I love swimming. What about you?", vi: "Có, mình rất thích bơi. Còn bạn?" },
        { who: "A", t: "I don't like swimming. I like cooking.", vi: "Mình không thích bơi. Mình thích nấu ăn." },
        { who: "B", t: "Really? That's fun!", vi: "Thật à? Vui đó!" },
        { who: "A", t: "Do you want to play a game on Saturday?", vi: "Thứ Bảy bạn có muốn chơi trò chơi không?" },
        { who: "B", t: "Yes, let's play!", vi: "Có chứ, cùng chơi nào!" },
      ],
      quiz: [
        mc(["Linh thích môn thể thao nào?", "Which sport does Linh like?"], ["Football", "Swimming", "Dancing"], 1),
        mc(["Bạn A thích làm gì?", "What does A like?"], ["Cooking", "Drawing", "Singing"], 0),
        mc(["Họ hẹn chơi vào lúc nào?", "When do they plan to play?"], ["Friday", "Saturday", "Sunday"], 1),
        listen("I love drawing.", ["I love drawing.", "I love dancing.", "I like drawing."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: sở thích", "Talk to the AI teacher: hobbies"),
    body: {
      goal: L("Nói 2 sở thích của bạn, hỏi bạn mới thích gì và rủ đi chơi.", "Say two hobbies, ask the new friend what they like and invite them out."),
      mustUse: ["I like", "I love", "Do you like", "Let's", "What about you"],
      opener: { t: "Hey! What do you like to do for fun?", vi: "Này! Bạn thích làm gì cho vui?" },
      persona: "pet-shop",
      sit: "invite",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về sở thích", "Task: write about your hobbies"),
    body: {
      kind: "write",
      prompt: L("Viết 4 câu: hai điều bạn thích, một điều bạn không thích và một lời rủ bạn bè.", "Write 4 sentences: two things you like, one you don't like and one invitation to a friend."),
      model: { t: "I like drawing and reading. I love music. I don't like cooking. Let's watch a movie on Sunday!", vi: "Mình thích vẽ và đọc sách. Mình rất thích âm nhạc. Mình không thích nấu ăn. Chủ nhật mình cùng xem phim nhé!" },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Sở thích\" tiếng Anh là gì?", "What is \"sở thích\" in English?"], ["Sport", "Hobby", "Movie"], 1),
    mc(["Từ nào là môn thể thao?", "Which word is a sport?"], ["Swimming", "Cooking", "Reading"], 0),
    mc(["Câu nào đúng?", "Which sentence is correct?"], ["I like swim.", "I like swimming.", "I likes swimming."], 1),
    mc(["Bạn muốn rủ bạn xem phim. Nói gì?", "You want to invite a friend to a movie. What do you say?"], ["Let's watch a movie!", "I watch a movie.", "Do you movie?"], 0),
    fill("She ___ dancing. (love)", "loves"),
    fill("I ___ like cooking. (negative)", "don't"),
    fill("Do you like ___? (sing)", "singing"),
    fill("My ___ color is green.", "favorite"),
    order(["I", "love", "listening", "to", "music."]),
    order(["Let's", "play", "a", "game!"]),
    listen("He likes reading.", ["He likes reading.", "He likes riding.", "She likes reading."], 0),
    listen("Do you like football?", ["Do you like football?", "Do you want football?", "Did you like football?"], 0),
  ],
});
