/* Chương 8: Nhà cửa và khu phố (trạng từ chỉ cách thức và tần suất) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(8, {
  title: L("Nhà cửa và khu phố", "Home and neighborhood"),
  cando: {
    vi: ["Tả ngôi nhà và khu phố nơi mình sống", "Nói mình làm việc nhà thường xuyên thế nào", "Dùng trạng từ chỉ cách thức như quietly, carefully, well"],
    en: ["I can describe my home and neighborhood", "I can say how often I do chores", "I can use adverbs of manner like quietly, carefully, well"],
  },
  vocab: {
    title: L("Từ vựng: nhà và việc nhà", "Vocabulary: home and chores"),
    words: [
      { t: "apartment", vi: "căn hộ", ipa: "əˈpɑrtmənt", ex: "We live in a small apartment.", exVi: "Chúng mình sống trong một căn hộ nhỏ." },
      { t: "kitchen", vi: "nhà bếp", ipa: "ˈkɪtʃən", ex: "My mother is in the kitchen.", exVi: "Mẹ mình đang ở trong bếp." },
      { t: "bathroom", vi: "phòng tắm", ipa: "ˈbæθˌrum", ex: "The bathroom is next to my bedroom.", exVi: "Phòng tắm ở cạnh phòng ngủ của mình." },
      { t: "garden", vi: "khu vườn", ipa: "ˈɡɑrdn", ex: "Grandpa has a beautiful garden.", exVi: "Ông có một khu vườn rất đẹp." },
      { t: "furniture", vi: "đồ đạc, nội thất", ipa: "ˈfɜrnɪtʃər", ex: "The furniture is old but comfortable.", exVi: "Đồ đạc cũ nhưng thoải mái." },
      { t: "neighbor", vi: "hàng xóm", ipa: "ˈneɪbər", ex: "Our neighbor is a kind woman.", exVi: "Hàng xóm của chúng mình là một cô tốt bụng." },
      { t: "chore", vi: "việc nhà", ipa: "tʃɔr", ex: "I do my chores after school.", exVi: "Mình làm việc nhà sau giờ học." },
      { t: "tidy", vi: "gọn gàng, dọn dẹp", ipa: "ˈtaɪdi", ex: "Please tidy your room.", exVi: "Con hãy dọn phòng cho gọn nhé." },
      { t: "balcony", vi: "ban công", ipa: "ˈbælkəni", ex: "We have breakfast on the balcony.", exVi: "Chúng mình ăn sáng ngoài ban công." },
      { t: "elevator", vi: "thang máy", ipa: "ˈɛləˌveɪtər", ex: "The elevator is broken today.", exVi: "Hôm nay thang máy bị hỏng." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: trạng từ chỉ cách thức và tần suất", "Grammar: adverbs of manner and frequency"),
    body: {
      point: L("Nói việc làm như thế nào và bao lâu một lần", "Saying how something is done and how often"),
      rule: L(
        "Trạng từ chỉ cách thức thường là tính từ + ly và đứng sau động từ: quiet → quietly, careful → carefully, slow → slowly. Đổi y thành i: easy → easily. " +
        "Bất quy tắc: good → well, fast → fast, hard → hard. Trạng từ chỉ tần suất (always, usually, often, sometimes, never) đứng trước động từ thường nhưng sau am/is/are: I often tidy my room. She is always late. " +
        "Hỏi tần suất: How often do you do chores? Trả lời bằng once a week (một lần mỗi tuần), twice a month (hai lần mỗi tháng), every day (mỗi ngày).",
        "Adverbs of manner are usually adjective + ly and go after the verb: quiet → quietly, careful → carefully, slow → slowly. Change y to i: easy → easily. " +
        "Irregular: good → well, fast → fast, hard → hard. Adverbs of frequency (always, usually, often, sometimes, never) go before main verbs but after am/is/are: I often tidy my room. She is always late. " +
        "Ask: How often do you do chores? Answer with once a week, twice a month, every day."
      ),
      examples: [
        { t: "Please close the door quietly.", vi: "Làm ơn đóng cửa nhẹ nhàng." },
        { t: "He carries the furniture carefully.", vi: "Anh ấy khiêng đồ đạc rất cẩn thận." },
        { t: "My neighbor sings well.", vi: "Hàng xóm của mình hát hay." },
        { t: "I often wash the dishes.", vi: "Mình thường rửa bát." },
        { t: "She is never late for school.", vi: "Cô ấy không bao giờ đi học muộn." },
        { t: "We clean the garden twice a month.", vi: "Chúng mình dọn vườn hai lần mỗi tháng." },
      ],
      quiz: [
        fill("Please speak ___ in the library. (quiet)", "quietly", ["Tính từ + ly thành trạng từ.", "Adjective + ly makes an adverb."]),
        fill("My sister plays the guitar very ___. (good)", "well"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She always is happy.", "She is always happy.", "She is happy always."], 1, ["Tần suất đứng sau is/am/are.", "Frequency adverbs go after is/am/are."]),
        order(["I", "usually", "clean", "the", "kitchen", "on", "Sunday."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: việc nhà cuối tuần", "Listening: weekend chores"),
    body: {
      dialog: [
        { who: "A", t: "Hi Ben! Is this your new apartment?", vi: "Chào Ben! Đây là căn hộ mới của bạn à?" },
        { who: "B", t: "Yes. It has a kitchen, a bathroom and a small balcony.", vi: "Ừ. Nó có bếp, phòng tắm và một ban công nhỏ." },
        { who: "A", t: "Do you like it?", vi: "Bạn có thích không?" },
        { who: "B", t: "Very much. My neighbors are friendly and quiet.", vi: "Rất thích. Hàng xóm thân thiện và yên tĩnh." },
        { who: "A", t: "How often do you do chores?", vi: "Bao lâu bạn làm việc nhà một lần?" },
        { who: "B", t: "I tidy my room every day and clean the kitchen twice a week.", vi: "Mình dọn phòng mỗi ngày và lau bếp hai lần mỗi tuần." },
        { who: "A", t: "Do you wash the dishes?", vi: "Bạn có rửa bát không?" },
        { who: "B", t: "Usually. My brother never does it. He breaks things!", vi: "Thường là có. Em trai mình thì không bao giờ rửa. Em ấy làm vỡ đồ!" },
      ],
      quiz: [
        mc(["Ben tả hàng xóm thế nào?", "How does Ben describe his neighbors?"], ["Noisy", "Friendly and quiet", "Shy"], 1),
        mc(["Ben lau bếp bao lâu một lần?", "How often does Ben clean the kitchen?"], ["Every day", "Twice a week", "Once a month"], 1),
        mc(["Ai không bao giờ rửa bát?", "Who never washes the dishes?"], ["Ben", "His brother", "His neighbor"], 1),
        listen("I tidy my room every day.", ["I tidy my room every day.", "I tidy my room every week.", "I clean my room every day."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể về nhà của bạn", "Talk to the AI teacher: tell about your home"),
    body: {
      goal: L("Tả nhà và khu phố của bạn, nói bạn làm việc nhà bao lâu một lần và nhờ sửa một thứ bị hỏng.", "Describe your home and neighborhood, say how often you do chores and ask for something to be repaired."),
      mustUse: ["I live in", "How often", "usually", "twice a week", "carefully"],
      opener: { t: "Hello! I'm your new neighbor. Where do you live? Is it a nice place?", vi: "Xin chào! Mình là hàng xóm mới của bạn. Bạn sống ở đâu? Chỗ đó có dễ chịu không?" },
      persona: "new-friend",
      sit: "repair",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về việc nhà của em", "Task: write about your chores"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về việc nhà của bạn: làm việc gì, bao lâu một lần, và bạn làm thế nào.", "Write 4 to 5 sentences about your chores: what you do, how often and how you do it."),
      model: { t: "I live in a small apartment. I usually tidy my room every day. I wash the dishes twice a week. I always carry the plates carefully. My mother says I work well.", vi: "Mình sống trong một căn hộ nhỏ. Mình thường dọn phòng mỗi ngày. Mình rửa bát hai lần một tuần. Mình luôn bê đĩa rất cẩn thận. Mẹ nói mình làm việc rất tốt." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Hàng xóm\" tiếng Anh là gì?", "What is \"hàng xóm\" in English?"], ["Neighbor", "Furniture", "Balcony"], 0),
    mc(["\"Việc nhà\" tiếng Anh là gì?", "Which word means \"việc nhà\"?"], ["Chore", "Garden", "Tidy"], 0),
    mc(["Trạng từ của careful là gì?", "What is the adverb of careful?"], ["carefuly", "carefully", "carefulness"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He often is tired.", "He is often tired.", "He is tired often."], 1),
    fill("She walks very ___. (slow)", "slowly"),
    fill("He speaks English very ___. (good)", "well"),
    fill("I ___ tidy my room on Saturday. (usually)", "usually"),
    fill("How ___ do you wash the dishes?", "often"),
    order(["My", "neighbor", "is", "always", "friendly."]),
    order(["Please", "close", "the", "door", "quietly."]),
    listen("We clean the garden twice a month.", ["We clean the garden twice a month.", "We clean the garden once a month.", "We clean the kitchen twice a month."], 0),
    listen("The elevator is broken today.", ["The elevator is broken today.", "The elevator is old today.", "The balcony is broken today."], 0),
  ],
}, "a2");
