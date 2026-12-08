/* Chương 3: Gia đình */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(3, {
  title: L("Gia đình", "Family"),
  cando: {
    vi: ["Giới thiệu các thành viên trong gia đình", "Nói ai là ai bằng my, his, her và 's", "Mô tả ngắn gọn một người trong gia đình"],
    en: ["I can introduce my family members", "I can say whose is whose with my, his, her and 's", "I can describe a family member briefly"],
  },
  vocab: {
    title: L("Từ vựng: gia đình", "Vocabulary: family"),
    words: [
      { t: "family", vi: "gia đình", ipa: "ˈfæməli", ex: "I love my family.", exVi: "Mình yêu gia đình mình." },
      { t: "mother", vi: "mẹ", ipa: "ˈmʌðər", ex: "My mother is a nurse.", exVi: "Mẹ mình là y tá." },
      { t: "father", vi: "bố", ipa: "ˈfɑðər", ex: "My father likes fishing.", exVi: "Bố mình thích câu cá." },
      { t: "brother", vi: "anh/em trai", ipa: "ˈbrʌðər", ex: "My brother is tall.", exVi: "Anh trai mình cao." },
      { t: "sister", vi: "chị/em gái", ipa: "ˈsɪstər", ex: "Her sister is six.", exVi: "Em gái của cô ấy sáu tuổi." },
      { t: "grandmother", vi: "bà", ipa: "ˈɡrænˌmʌðər", ex: "My grandmother tells good stories.", exVi: "Bà mình kể chuyện hay." },
      { t: "grandfather", vi: "ông", ipa: "ˈɡrænˌfɑðər", ex: "His grandfather has a garden.", exVi: "Ông của cậu ấy có một khu vườn." },
      { t: "parents", vi: "bố mẹ", ipa: "ˈpɛrənts", ex: "My parents work downtown.", exVi: "Bố mẹ mình làm việc ở trung tâm." },
      { t: "uncle", vi: "chú, bác, cậu", ipa: "ˈʌŋkəl", ex: "My uncle lives in Da Nang.", exVi: "Chú mình sống ở Đà Nẵng." },
      { t: "aunt", vi: "cô, dì, thím", ipa: "ænt", ex: "Her aunt is very kind.", exVi: "Dì của cô ấy rất tốt bụng." },
      { t: "cousin", vi: "anh chị em họ", ipa: "ˈkʌzən", ex: "My cousin is the same age as me.", exVi: "Anh họ mình bằng tuổi mình." },
      { t: "baby", vi: "em bé", ipa: "ˈbeɪbi", ex: "The baby is sleeping.", exVi: "Em bé đang ngủ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: my / his / her và 's", "Grammar: my / his / her and 's"),
    body: {
      point: L("Sở hữu: my, your, his, her và 's", "Possession: my, your, his, her and 's"),
      rule: L(
        "Đặt my, your, his, her trước danh từ: my mother, her brother. Với tên người, thêm 's: Minh's sister (chị của Minh). Giới thiệu: \"This is my father.\" Nói số người: " +
        "\"I have two brothers.\" Hỏi: \"Do you have any sisters?\" Chú ý: his dành cho nam, her dành cho nữ.",
        "Put my, your, his, her before a noun: my mother, her brother. With names add 's: Minh's sister. Introduce: \"This is my father.\" Say how many: " +
        "\"I have two brothers.\" Ask: \"Do you have any sisters?\" His is for a man or boy, her is for a woman or girl."
      ),
      examples: [
        { t: "This is my mother.", vi: "Đây là mẹ mình." },
        { t: "He is Minh's brother.", vi: "Anh ấy là anh của Minh." },
        { t: "Her father is a driver.", vi: "Bố của cô ấy là tài xế." },
        { t: "I have two sisters.", vi: "Mình có hai chị em gái." },
        { t: "Do you have a brother?", vi: "Bạn có anh/em trai không?" },
        { t: "No, I don't. I'm an only child.", vi: "Không. Mình là con một." },
      ],
      quiz: [
        fill("Anna is a girl. ___ mother is a teacher.", "Her", ["Anna là con gái nên dùng her.", "Anna is a girl, so use her."]),
        fill("This is Tom. ___ father is tall.", "His"),
        order(["This", "is", "my", "grandmother."]),
        mc(["\"Chị của Minh\" nói thế nào?", "How do you say \"Minh's sister\"?"], ["Minh sister", "Minh's sister", "Minhs sister"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: xem ảnh gia đình", "Listening: looking at a family photo"),
    body: {
      dialog: [
        { who: "A", t: "Wow, nice photo! Who is this?", vi: "Ôi, ảnh đẹp quá! Đây là ai vậy?" },
        { who: "B", t: "That's my family. This is my father.", vi: "Đó là gia đình mình. Đây là bố mình." },
        { who: "A", t: "And this woman is your mother?", vi: "Còn người phụ nữ này là mẹ bạn à?" },
        { who: "B", t: "Yes. And this is my grandmother.", vi: "Ừ. Còn đây là bà mình." },
        { who: "A", t: "Do you have any brothers or sisters?", vi: "Bạn có anh chị em không?" },
        { who: "B", t: "I have one brother. His name is Duc.", vi: "Mình có một anh trai. Anh ấy tên là Đức." },
        { who: "A", t: "How old is he?", vi: "Anh ấy bao nhiêu tuổi?" },
        { who: "B", t: "He is fifteen. And the baby is my cousin.", vi: "Anh ấy mười lăm tuổi. Còn em bé là em họ mình." },
      ],
      quiz: [
        mc(["Bạn B có bao nhiêu anh chị em?", "How many brothers or sisters does B have?"], ["One brother", "Two sisters", "None"], 0),
        mc(["Anh của B bao nhiêu tuổi?", "How old is B's brother?"], ["Five", "Fifteen", "Fifty"], 1),
        mc(["Em bé là ai của B?", "Who is the baby?"], ["His sister", "His cousin", "His son"], 1),
        listen("This is my grandmother.", ["This is my grandfather.", "This is my grandmother.", "This is my mother."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể về gia đình", "Talk to the AI teacher: tell about your family"),
    body: {
      goal: L("Giới thiệu 2 đến 3 người trong gia đình và nói tuổi hoặc nghề của họ.", "Introduce two or three family members and say their age or job."),
      mustUse: ["This is my", "I have", "He is", "She is", "Do you have"],
      opener: { t: "Hello! Tell me about your family. Who is in it?", vi: "Chào bạn! Kể mình nghe về gia đình bạn nhé. Có những ai?" },
      persona: "school-lunch",
      sit: "neighbor",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về một người thân", "Task: talk about a family member"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu về một người trong gia đình: là ai, bao nhiêu tuổi, người ấy thế nào.", "Say 3 to 4 sentences about a family member: who it is, how old, and what they are like."),
      model: { t: "This is my grandfather. He is seventy years old. He is kind and funny. I love him.", vi: "Đây là ông mình. Ông bảy mươi tuổi. Ông tốt bụng và vui tính. Mình yêu ông." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Bố mẹ\" tiếng Anh là gì?", "What is \"bố mẹ\" in English?"], ["Parents", "Cousin", "Family"], 0),
    mc(["\"Bà\" (mẹ của bố/mẹ) là gì?", "Which word means \"bà\"?"], ["Aunt", "Grandmother", "Sister"], 1),
    mc(["Con trai của chú bạn là ai của bạn?", "Your uncle's son is your...?"], ["Brother", "Cousin", "Father"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She is Tom's mother.", "She is Toms mother.", "She is Tom mother."], 0),
    fill("My sister is ten. ___ name is Lily.", "Her"),
    fill("This is my brother. ___ name is Bao.", "His"),
    fill("I ___ two brothers.", "have"),
    fill("Do you have ___ sisters?", "any"),
    order(["This", "is", "my", "father."]),
    order(["I", "have", "a", "baby", "cousin."]),
    listen("My uncle has two sons.", ["My uncle has two sons.", "My aunt has two sons.", "My uncle has two dogs."], 0),
    listen("She is my grandmother.", ["She is my mother.", "She is my grandmother.", "He is my grandfather."], 1),
  ],
});
