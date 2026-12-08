/* Chương 2: Chuyện đã xảy ra (quá khứ tiếp diễn làm quen + when/while) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(2, {
  title: L("Chuyện đã xảy ra", "What happened"),
  cando: {
    vi: ["Kể một sự việc đã xảy ra trong cuối tuần", "Nói việc đang diễn ra thì có việc khác xen vào bằng when và while", "Hỏi bạn bè chuyện gì đã xảy ra"],
    en: ["I can tell what happened at the weekend", "I can say one thing was happening when another happened with when and while", "I can ask friends what happened"],
  },
  vocab: {
    title: L("Từ vựng: sự kiện và bất ngờ", "Vocabulary: events and surprises"),
    words: [
      { t: "festival", vi: "lễ hội", ipa: "ˈfɛstəvəl", ex: "The festival was in the park.", exVi: "Lễ hội diễn ra trong công viên." },
      { t: "concert", vi: "buổi hòa nhạc", ipa: "ˈkɑnsərt", ex: "We went to a concert on Saturday.", exVi: "Thứ Bảy chúng mình đi xem hòa nhạc." },
      { t: "picnic", vi: "buổi dã ngoại", ipa: "ˈpɪknɪk", ex: "We had a picnic by the lake.", exVi: "Chúng mình dã ngoại bên hồ." },
      { t: "accident", vi: "tai nạn", ipa: "ˈæksɪdənt", ex: "There was an accident on the road.", exVi: "Có một vụ tai nạn trên đường." },
      { t: "suddenly", vi: "bỗng nhiên", ipa: "ˈsʌdənli", ex: "Suddenly, it started to rain.", exVi: "Bỗng nhiên trời bắt đầu mưa." },
      { t: "crowd", vi: "đám đông", ipa: "kraʊd", ex: "A big crowd was waiting outside.", exVi: "Một đám đông lớn đang chờ bên ngoài." },
      { t: "laugh", vi: "cười", ipa: "læf", ex: "We laughed at the funny clown.", exVi: "Chúng mình cười vì chú hề vui nhộn." },
      { t: "lose", vi: "làm mất, thua", ipa: "luz", ex: "I lost my phone at the festival.", exVi: "Mình đã làm mất điện thoại ở lễ hội." },
      { t: "fireworks", vi: "pháo hoa", ipa: "ˈfaɪərˌwɜrks", ex: "The fireworks were beautiful.", exVi: "Pháo hoa rất đẹp." },
      { t: "parade", vi: "cuộc diễu hành", ipa: "pəˈreɪd", ex: "Children watched the parade.", exVi: "Bọn trẻ xem cuộc diễu hành." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: quá khứ tiếp diễn", "Grammar: the past continuous"),
    body: {
      point: L("Việc đang diễn ra tại một thời điểm trong quá khứ: was/were + động từ-ing", "An action in progress at a past time: was/were + verb-ing"),
      rule: L(
        "Cấu trúc: was/were + động từ-ing. I/he/she/it dùng was, we/you/they dùng were: I was walking. They were dancing. Phủ định: wasn't/weren't. Câu hỏi: Were you sleeping? " +
        "Dùng khi có một việc đang diễn ra thì việc khác xen vào. Việc đang diễn ra dùng quá khứ tiếp diễn, việc xen vào dùng quá khứ đơn: I was walking when it started to rain. " +
        "While đi với việc đang diễn ra: While we were eating, the lights went out.",
        "Form: was/were + verb-ing. I/he/she/it use was, we/you/they use were: I was walking. They were dancing. Negative: wasn't/weren't. Question: Were you sleeping? " +
        "Use it when one action was in progress and another happened. Use the past continuous for the longer action and the past simple for the short one: I was walking when it started to rain. " +
        "While goes with the longer action: While we were eating, the lights went out."
      ),
      examples: [
        { t: "I was watching the parade.", vi: "Mình đang xem cuộc diễu hành." },
        { t: "They were dancing when the music stopped.", vi: "Họ đang nhảy thì nhạc dừng." },
        { t: "We weren't sleeping at ten.", vi: "Lúc mười giờ chúng mình chưa ngủ." },
        { t: "Were you laughing at me?", vi: "Có phải bạn đang cười mình không?" },
        { t: "While I was walking home, I lost my key.", vi: "Trong lúc mình đi bộ về nhà, mình làm mất chìa khóa." },
        { t: "It was raining when we arrived.", vi: "Trời đang mưa khi chúng mình đến." },
      ],
      quiz: [
        fill("We ___ watching fireworks when it started to rain.", "were", ["We đi với were.", "We goes with were."]),
        fill("She was ___ a book when I called. (read)", "reading"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I was walk home when it rained.", "I was walking home when it rained.", "I walking home when it rained."], 1, ["Was + động từ-ing.", "Was + verb-ing."]),
        order(["They", "were", "dancing", "when", "I", "arrived."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuyện ở lễ hội", "Listening: a story from the festival"),
    body: {
      dialog: [
        { who: "A", t: "Hi Nam! Were you at the festival on Sunday?", vi: "Chào Nam! Chủ nhật bạn có ở lễ hội không?" },
        { who: "B", t: "Yes, I was. It was crowded, but I enjoyed it.", vi: "Có. Đông lắm, nhưng mình rất thích." },
        { who: "A", t: "What happened?", vi: "Có chuyện gì xảy ra vậy?" },
        { who: "B", t: "I was watching the parade when I lost my phone.", vi: "Mình đang xem diễu hành thì làm mất điện thoại." },
        { who: "A", t: "Oh no! Did you find it?", vi: "Ôi không! Bạn có tìm thấy không?" },
        { who: "B", t: "Yes. A girl found it while I was looking for it.", vi: "Có. Một bạn gái nhặt được trong lúc mình đang đi tìm." },
        { who: "A", t: "That was lucky! Did you see the fireworks?", vi: "May quá! Bạn có xem pháo hoa không?" },
        { who: "B", t: "Yes, they were beautiful. We laughed and clapped.", vi: "Có, rất đẹp. Chúng mình cười và vỗ tay." },
      ],
      quiz: [
        mc(["Nam làm gì khi mất điện thoại?", "What was Nam doing when he lost his phone?"], ["Watching the parade", "Eating lunch", "Dancing"], 0),
        mc(["Ai tìm thấy điện thoại?", "Who found the phone?"], ["A boy", "A girl", "A teacher"], 1),
        mc(["Lễ hội thế nào?", "What was the festival like?"], ["Crowded", "Empty", "Boring"], 0),
        listen("I was watching the parade when I lost my phone.", ["I was watching the parade when I lost my phone.", "I watched the parade when I lost my phone.", "I was watching TV when I lost my phone."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: chuyện cuối tuần", "Talk to the AI teacher: a weekend story"),
    body: {
      goal: L("Kể một chuyện đã xảy ra cuối tuần trước: bạn đang làm gì thì có chuyện gì xảy ra.", "Tell a story from last weekend: what you were doing when something happened."),
      mustUse: ["I was", "when", "while", "Suddenly", "Were you"],
      opener: { t: "Hi! What did you do last weekend? Did anything funny happen?", vi: "Chào bạn! Cuối tuần trước bạn đã làm gì? Có chuyện gì vui xảy ra không?" },
      persona: "buddy",
      sit: "weekend",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về một buổi dã ngoại", "Task: talk about a picnic"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu về một buổi đi chơi: bạn đang làm gì thì chuyện gì xảy ra.", "Say 3 to 4 sentences about an outing: what you were doing when something happened."),
      model: { t: "Last Sunday we had a picnic by the lake. We were eating when it suddenly started to rain. We laughed and ran to the car. It was a fun day.", vi: "Chủ nhật tuần trước chúng mình đi dã ngoại bên hồ. Đang ăn thì bỗng nhiên trời mưa. Chúng mình cười và chạy ra xe. Đó là một ngày vui." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Pháo hoa\" tiếng Anh là gì?", "What is \"pháo hoa\" in English?"], ["Fireworks", "Parade", "Concert"], 0),
    mc(["\"Bỗng nhiên\" tiếng Anh là gì?", "Which word means \"bỗng nhiên\"?"], ["Finally", "Suddenly", "Usually"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I was eating when you called.", "I eating when you called.", "I was eat when you called."], 0),
    mc(["Việc nào xen vào? \"I was cooking when the lights went out.\"", "Which action interrupted? \"I was cooking when the lights went out.\""], ["I was cooking", "the lights went out", "Both"], 1),
    fill("They ___ dancing when the music stopped.", "were"),
    fill("I ___ sleeping at ten o'clock. (not)", "wasn't"),
    fill("___ you laughing at the clown?", "Were"),
    fill("While we were walking, we ___ a big crowd. (see)", "saw"),
    order(["It", "was", "raining", "when", "we", "arrived."]),
    order(["Did", "you", "go", "to", "the", "concert?"]),
    listen("There was an accident on the road.", ["There was an accident on the road.", "There was a picnic on the road.", "There was an accident at the park."], 0),
    listen("We were having a picnic when it started to rain.", ["We had a picnic when it stopped raining.", "We were having a picnic when it started to rain.", "We were having lunch when it started to rain."], 1),
  ],
}, "a2");
