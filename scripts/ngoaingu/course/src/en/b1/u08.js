/* Chương 8: Văn hóa và lễ hội (mệnh đề quan hệ who / which / that / where) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(8, {
  title: L("Văn hóa và lễ hội", "Culture and festivals"),
  cando: {
    vi: ["Giới thiệu một lễ hội hoặc phong tục", "Dùng who, which, that và where để nối câu", "Mô tả người, vật và nơi chốn rõ hơn"],
    en: ["I can introduce a festival or custom", "I can use who, which, that and where to join sentences", "I can describe people, things and places in more detail"],
  },
  vocab: {
    title: L("Từ vựng: văn hóa và lễ hội", "Vocabulary: culture and festivals"),
    words: [
      { t: "tradition", vi: "truyền thống", ipa: "trəˈdɪʃən", ex: "Making sticky rice cakes is a family tradition.", exVi: "Gói bánh chưng là truyền thống của gia đình." },
      { t: "custom", vi: "phong tục", ipa: "ˈkʌstəm", ex: "It is a custom to give lucky money at Tet.", exVi: "Lì xì dịp Tết là một phong tục." },
      { t: "ceremony", vi: "buổi lễ", ipa: "ˈsɛrəˌmoʊni", ex: "The ceremony starts at ten o'clock.", exVi: "Buổi lễ bắt đầu lúc mười giờ." },
      { t: "costume", vi: "trang phục biểu diễn", ipa: "ˈkɑˌstum", ex: "She wore a colorful costume at the festival.", exVi: "Cô ấy mặc một bộ trang phục sặc sỡ ở lễ hội." },
      { t: "heritage", vi: "di sản", ipa: "ˈhɛrətɪdʒ", ex: "Hoi An is a World Heritage site.", exVi: "Hội An là một di sản thế giới." },
      { t: "celebrate", vi: "ăn mừng, tổ chức kỷ niệm", ipa: "ˈsɛləˌbreɪt", ex: "We celebrate the Mid-Autumn Festival every year.", exVi: "Chúng mình đón Tết Trung thu mỗi năm." },
      { t: "lantern", vi: "đèn lồng", ipa: "ˈlæntərn", ex: "The children carried star-shaped lanterns.", exVi: "Các em nhỏ cầm đèn lồng hình ngôi sao." },
      { t: "ancestor", vi: "tổ tiên", ipa: "ˈænˌsɛstər", ex: "We remember our ancestors on this day.", exVi: "Chúng mình tưởng nhớ tổ tiên vào ngày này." },
      { t: "temple", vi: "đền, chùa", ipa: "ˈtɛmpəl", ex: "The old temple is on the hill.", exVi: "Ngôi chùa cổ nằm trên đồi." },
      { t: "folk", vi: "dân gian", ipa: "foʊk", ex: "Folk songs tell stories about village life.", exVi: "Dân ca kể chuyện về cuộc sống làng quê." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: mệnh đề quan hệ", "Grammar: relative clauses"),
    body: {
      point: L("Nối câu và mô tả người, vật, nơi chốn bằng who, which, that, where", "Joining sentences and describing people, things and places with who, which, that, where"),
      rule: L(
        "who thay cho người (the girl who sings). which thay cho vật (a festival which is famous). that dùng được cho cả người và vật (a custom that I like). where thay cho nơi chốn (the village where I was born). " +
        "Mệnh đề quan hệ đứng ngay sau danh từ nó bổ nghĩa. Khi who/which/that là chủ ngữ của mệnh đề thì không bỏ được; khi là tân ngữ thì có thể bỏ (the lantern I bought). " +
        "Không thêm đại từ thừa: nói the man who lives here, không nói the man who he lives here.",
        "who is for people (the girl who sings). which is for things (a festival which is famous). that works for both people and things (a custom that I like). where is for places (the village where I was born). " +
        "The relative clause comes right after the noun it describes. When who/which/that is the subject of the clause you cannot leave it out; when it is the object you can (the lantern I bought). " +
        "Don't add an extra pronoun: say the man who lives here, not the man who he lives here."
      ),
      examples: [
        { t: "The girl who is wearing a costume is my cousin.", vi: "Cô bé đang mặc trang phục biểu diễn là em họ mình." },
        { t: "Tet is a festival which families celebrate together.", vi: "Tết là lễ hội mà các gia đình cùng nhau đón." },
        { t: "This is the lantern that I made.", vi: "Đây là chiếc đèn lồng mà mình đã làm." },
        { t: "That is the temple where we met our teacher.", vi: "Đó là ngôi chùa nơi chúng mình gặp cô giáo." },
        { t: "My grandmother, who is eighty, knows many folk songs.", vi: "Bà mình, người đã tám mươi tuổi, biết nhiều dân ca." },
        { t: "Hoi An is a town where you can see old houses.", vi: "Hội An là thị trấn nơi bạn có thể thấy những ngôi nhà cổ." },
      ],
      quiz: [
        fill("The boy ___ plays the drum is my brother. (who/which)", "who", ["Dùng who cho người.", "Use who for people."]),
        fill("This is the village ___ my ancestors lived. (where/who)", "where"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["The festival who I like is Tet.", "The festival which I like is Tet.", "The festival where I like is Tet."], 1, ["Which dùng cho vật.", "Which is used for things."]),
        order(["She", "is", "the", "girl", "who", "sings", "folk", "songs."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: giới thiệu Trung thu", "Listening: introducing the Mid-Autumn Festival"),
    body: {
      dialog: [
        { who: "A", t: "Mai, what is the festival that you like best?", vi: "Mai, lễ hội mà bạn thích nhất là gì?" },
        { who: "B", t: "The Mid-Autumn Festival. It is a celebration which children love.", vi: "Tết Trung thu. Đó là lễ hội mà trẻ em rất yêu thích." },
        { who: "A", t: "What do people do?", vi: "Mọi người làm gì?" },
        { who: "B", t: "Kids carry lanterns, and my uncle, who is a great singer, sings folk songs.", vi: "Trẻ em cầm đèn lồng, còn chú mình, người hát rất hay, hát dân ca." },
        { who: "A", t: "Is there a ceremony?", vi: "Có buổi lễ nào không?" },
        { who: "B", t: "Yes, in the temple where my grandmother prays to our ancestors.", vi: "Có, ở ngôi chùa nơi bà mình cúng tổ tiên." },
        { who: "A", t: "That is a lovely tradition.", vi: "Đó là một truyền thống đẹp." },
        { who: "B", t: "Come next year! You can wear a costume that my mother makes.", vi: "Năm sau bạn đến nhé! Bạn có thể mặc bộ trang phục mà mẹ mình may." },
      ],
      quiz: [
        mc(["Mai thích lễ hội nào nhất?", "Which festival does Mai like best?"], ["Tet", "The Mid-Autumn Festival", "Christmas"], 1),
        mc(["Chú của Mai làm gì?", "What does Mai's uncle do?"], ["He sings folk songs", "He makes lanterns", "He teaches at school"], 0),
        mc(["Bà của Mai cúng ở đâu?", "Where does Mai's grandmother pray?"], ["At home", "In the temple", "On the street"], 1),
        listen("It is a celebration which children love.", ["It is a celebration which children love.", "It is a celebration who children love.", "It is a celebration where children love."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: lễ hội yêu thích", "Talk to the AI teacher: your favorite festival"),
    body: {
      goal: L("Giới thiệu một lễ hội hoặc phong tục ở nơi bạn sống bằng câu có who, which, that, where.", "Introduce a festival or custom where you live using sentences with who, which, that, where."),
      mustUse: ["a festival which", "people who", "a place where", "a custom that", "We celebrate"],
      opener: { t: "Hi! What is your favorite festival? Tell me about a place where people celebrate it.", vi: "Chào bạn! Lễ hội bạn thích nhất là gì? Kể mình nghe về một nơi mọi người tổ chức lễ hội đó nhé." },
      persona: "new-friend",
      sit: "event",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về một lễ hội", "Task: write about a festival"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu giới thiệu một lễ hội ở nơi bạn sống, dùng who, which, that hoặc where.", "Write 4 to 5 sentences introducing a festival where you live, using who, which, that or where."),
      model: { t: "Tet is a festival which my family celebrates every year. It is a time when we visit our ancestors. My grandmother, who lives in the village, makes sticky rice cakes. The temple where we go is very old. It is a tradition that I love.", vi: "Tết là lễ hội mà gia đình mình đón mỗi năm. Đó là dịp chúng mình thăm tổ tiên. Bà mình, người sống ở quê, gói bánh chưng. Ngôi chùa chúng mình đến rất cổ. Đó là truyền thống mà mình yêu." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Truyền thống\" tiếng Anh là gì?", "Which word means \"truyền thống\"?"], ["Ceremony", "Tradition", "Heritage"], 1),
    mc(["\"Đèn lồng\" tiếng Anh là gì?", "What is \"đèn lồng\" in English?"], ["Lantern", "Costume", "Temple"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["The man who he lives here is kind.", "The man who lives here is kind.", "The man which lives here is kind."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["That is the town where I was born.", "That is the town who I was born.", "That is the town which I was born there."], 0),
    fill("The teacher ___ taught us is very kind. (who/which)", "who"),
    fill("This is the song ___ I like best. (which/where)", "which"),
    fill("We visited the temple ___ my ancestors prayed. (where/who)", "where"),
    fill("A custom ___ we love is giving lucky money. (that/who)", "that"),
    order(["This", "is", "the", "lantern", "that", "I", "made."]),
    order(["She", "is", "the", "girl", "who", "wears", "a", "costume."]),
    listen("The village where I was born is small.", ["The village where I was born is small.", "The village which I was born is small.", "The village where I live is small."], 0),
    listen("Tet is a festival that we celebrate together.", ["Tet is a festival that we celebrate together.", "Tet is a festival who we celebrate together.", "Tet is a festival that we celebrate alone."], 0),
  ],
}, "b1");
