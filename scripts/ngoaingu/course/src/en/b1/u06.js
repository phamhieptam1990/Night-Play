/* Chương 6: Các mối quan hệ (used to) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(6, {
  title: L("Các mối quan hệ", "Relationships"),
  cando: {
    vi: ["Nói về thói quen và tình huống trong quá khứ đã thay đổi", "Dùng used to và didn't use to", "Nói về tình bạn, gia đình và cảm xúc"],
    en: ["I can talk about past habits and situations that have changed", "I can use used to and didn't use to", "I can talk about friendship, family and feelings"],
  },
  vocab: {
    title: L("Từ vựng: các mối quan hệ", "Vocabulary: relationships"),
    words: [
      { t: "relationship", vi: "mối quan hệ", ipa: "rɪˈleɪʃənˌʃɪp", ex: "They have a good relationship with their neighbors.", exVi: "Họ có mối quan hệ tốt với hàng xóm." },
      { t: "argue", vi: "cãi nhau", ipa: "ˈɑrɡju", ex: "My brother and I argue about the TV.", exVi: "Anh em mình cãi nhau về cái ti vi." },
      { t: "trust", vi: "tin tưởng", ipa: "trʌst", ex: "You can trust her. She keeps secrets.", exVi: "Bạn có thể tin cô ấy. Cô ấy giữ bí mật." },
      { t: "apologize", vi: "xin lỗi", ipa: "əˈpɑləˌdʒaɪz", ex: "He apologized for being late.", exVi: "Cậu ấy xin lỗi vì đến muộn." },
      { t: "jealous", vi: "ghen tị", ipa: "ˈdʒɛləs", ex: "She felt jealous of her friend's new bike.", exVi: "Cô ấy thấy ghen tị với chiếc xe đạp mới của bạn." },
      { t: "lonely", vi: "cô đơn", ipa: "ˈloʊnli", ex: "I was lonely when I moved to a new school.", exVi: "Mình thấy cô đơn khi chuyển sang trường mới." },
      { t: "generous", vi: "rộng rãi, hào phóng", ipa: "ˈdʒɛnərəs", ex: "My aunt is very generous with her time.", exVi: "Dì mình rất hào phóng thời gian." },
      { t: "honest", vi: "trung thực", ipa: "ˈɑnəst", ex: "A good friend is always honest.", exVi: "Một người bạn tốt luôn trung thực." },
      { t: "disappoint", vi: "làm thất vọng", ipa: "ˌdɪsəˈpɔɪnt", ex: "I was disappointed when he forgot my birthday.", exVi: "Mình thất vọng khi cậu ấy quên sinh nhật mình." },
      { t: "forgive", vi: "tha thứ", ipa: "fərˈɡɪv", ex: "Please forgive me. I didn't mean it.", exVi: "Xin hãy tha lỗi cho mình. Mình không cố ý." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: used to", "Grammar: used to"),
    body: {
      point: L("Nói về thói quen hoặc tình huống trong quá khứ mà bây giờ không còn", "Talking about past habits or situations that are no longer true"),
      rule: L(
        "used to + động từ nguyên mẫu: chỉ thói quen hoặc trạng thái trong quá khứ mà nay đã khác (I used to be shy). Phủ định: didn't use to + động từ nguyên mẫu (không có d). Câu hỏi: Did you use to...? " +
        "Chỉ dùng cho quá khứ, không dùng cho hiện tại. Khác với be/get used to + V-ing (quen với việc gì): I am used to getting up early. " +
        "Không dùng used to cho việc xảy ra một lần hoặc có số lần cụ thể: I went to Hue twice (không nói used to go twice).",
        "used to + base verb: past habits or states that are different now (I used to be shy). Negative: didn't use to + base verb (no d). Question: Did you use to...? " +
        "It is only for the past, never for the present. Different from be/get used to + -ing (being accustomed to something): I am used to getting up early. " +
        "Don't use used to for a single event or a fixed number of times: I went to Hue twice (not used to go twice)."
      ),
      examples: [
        { t: "I used to be very shy at school.", vi: "Hồi đi học mình từng rất nhút nhát." },
        { t: "We used to argue a lot, but now we are good friends.", vi: "Chúng mình từng cãi nhau nhiều, nhưng giờ là bạn thân." },
        { t: "She didn't use to trust people.", vi: "Trước đây cô ấy không hay tin người." },
        { t: "Did you use to feel lonely?", vi: "Bạn có từng cảm thấy cô đơn không?" },
        { t: "My grandfather used to tell us stories every night.", vi: "Ông mình từng kể chuyện cho chúng mình mỗi tối." },
        { t: "I am used to living with my cousins.", vi: "Mình quen sống chung với các anh chị em họ." },
      ],
      quiz: [
        fill("When I was little, I ___ to play with my cousins every Sunday. (use, past)", "used", ["Used to + nguyên mẫu diễn tả thói quen đã qua.", "Used to + base verb shows a finished habit."]),
        fill("She didn't ___ to like vegetables. (use)", "use", ["Sau didn't dùng use (không có d).", "After didn't we write use (no d)."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Did you used to play football?", "Did you use to play football?", "Do you used to play football?"], 1),
        order(["We", "used", "to", "live", "near", "the", "river."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: gặp lại bạn cũ", "Listening: meeting an old friend"),
    body: {
      dialog: [
        { who: "A", t: "Linh! I haven't seen you for years!", vi: "Linh! Lâu lắm rồi mình không gặp bạn!" },
        { who: "B", t: "Hi Minh! You look different. You used to be so shy.", vi: "Chào Minh! Trông bạn khác quá. Hồi trước bạn nhút nhát lắm." },
        { who: "A", t: "I know. I used to feel lonely at school.", vi: "Mình biết. Hồi đó mình hay thấy cô đơn ở trường." },
        { who: "B", t: "And we used to argue about silly things.", vi: "Và chúng mình từng cãi nhau vì những chuyện ngớ ngẩn." },
        { who: "A", t: "I apologize for that. I was jealous of your good marks.", vi: "Mình xin lỗi chuyện đó. Mình ghen tị với điểm tốt của bạn." },
        { who: "B", t: "I forgive you! You were always honest with me.", vi: "Mình tha thứ cho bạn! Bạn luôn trung thực với mình." },
        { who: "A", t: "We should meet every month, like we used to.", vi: "Chúng mình nên gặp nhau mỗi tháng, như hồi trước." },
        { who: "B", t: "Great idea. I trust you to choose the cafe.", vi: "Ý hay. Mình tin bạn chọn quán cà phê." },
      ],
      quiz: [
        mc(["Minh từng như thế nào ở trường?", "What was Minh like at school?"], ["Noisy", "Shy and lonely", "Very generous"], 1),
        mc(["Vì sao Minh xin lỗi?", "Why does Minh apologize?"], ["He was late", "He argued and felt jealous", "He forgot a gift"], 1),
        mc(["Họ quyết định làm gì?", "What do they decide to do?"], ["Meet every month", "Write letters", "Move to a new city"], 0),
        listen("We used to argue about silly things.", ["We used to argue about silly things.", "We use to argue about silly things.", "We are used to arguing about silly things."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bạn đã thay đổi thế nào", "Talk to the AI teacher: how you have changed"),
    body: {
      goal: L("So sánh bạn ngày trước và bây giờ, hoặc một người bạn, người thân đã thay đổi thế nào.", "Compare yourself then and now, or how a friend or relative has changed."),
      mustUse: ["I used to", "didn't use to", "Now I", "My friend used to", "Did you use to"],
      opener: { t: "Hi! Tell me about when you were younger. What did you use to do that you don't do now?", vi: "Chào bạn! Kể mình nghe hồi bạn còn nhỏ nhé. Bạn từng làm gì mà bây giờ không làm nữa?" },
      persona: "new-friend",
      sit: "colleague",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: ngày trước và bây giờ", "Task: then and now"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu so sánh bạn hoặc một người bạn ngày trước và bây giờ (dùng used to và didn't use to).", "Write 4 to 5 sentences comparing yourself or a friend then and now (use used to and didn't use to)."),
      model: { t: "I used to be very shy. I didn't use to talk to new people. My best friend used to live next door. We used to argue about games, but now we trust each other. Now I am more confident.", vi: "Hồi trước mình rất nhút nhát. Mình không hay nói chuyện với người mới. Bạn thân mình từng sống ở nhà bên cạnh. Chúng mình từng cãi nhau vì trò chơi, nhưng giờ tin tưởng nhau. Bây giờ mình tự tin hơn." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Tha thứ\" tiếng Anh là gì?", "Which word means \"tha thứ\"?"], ["Forgive", "Apologize", "Argue"], 0),
    mc(["\"Trung thực\" tiếng Anh là gì?", "What is \"trung thực\" in English?"], ["Jealous", "Lonely", "Honest"], 2),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I use to live in Hue.", "I used to live in Hue.", "I used to living in Hue."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He didn't used to eat fish.", "He didn't use to eat fish.", "He not used to eat fish."], 1),
    fill("We ___ to play in the park every day. (use, past)", "used"),
    fill("She didn't ___ to like football. (use)", "use"),
    fill("___ you use to walk to school? (Did/Do)", "Did"),
    fill("I ___ to be afraid of dogs, but now I love them. (use, past)", "used"),
    order(["I", "used", "to", "feel", "lonely."]),
    order(["She", "didn't", "use", "to", "trust", "anyone."]),
    listen("My grandfather used to tell us stories.", ["My grandfather used to tell us stories.", "My grandfather is used to telling us stories.", "My grandfather uses to tell us stories."], 0),
    listen("They didn't use to argue.", ["They didn't use to argue.", "They don't use to argue.", "They didn't used to argue."], 0),
  ],
}, "b1");
