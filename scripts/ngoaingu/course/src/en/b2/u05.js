/* Chương 5: Nghệ thuật và truyền thông (mệnh đề quan hệ không xác định) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(5, {
  title: L("Nghệ thuật và truyền thông", "Arts and media"),
  cando: {
    vi: ["Thêm thông tin phụ bằng mệnh đề quan hệ không xác định", "Dùng dấu phẩy, who, which, whose, where đúng cách", "Giới thiệu và nhận xét một tác phẩm hoặc chương trình"],
    en: ["I can add extra information with non-defining relative clauses", "I can use commas with who, which, whose and where", "I can introduce and review a work or a programme"],
  },
  vocab: {
    title: L("Từ vựng: nghệ thuật và truyền thông", "Vocabulary: arts and media"),
    words: [
      { t: "exhibition", vi: "triển lãm", ipa: "ˌɛksəˈbɪʃən", ex: "The exhibition opens next Saturday.", exVi: "Triển lãm mở cửa vào thứ Bảy tới." },
      { t: "masterpiece", vi: "kiệt tác", ipa: "ˈmæstərˌpis", ex: "Many people call this painting a masterpiece.", exVi: "Nhiều người gọi bức tranh này là kiệt tác." },
      { t: "sculpture", vi: "tác phẩm điêu khắc", ipa: "ˈskʌlptʃər", ex: "The sculpture in the park is made of bronze.", exVi: "Tác phẩm điêu khắc trong công viên làm bằng đồng." },
      { t: "documentary", vi: "phim tài liệu", ipa: "ˌdɑkjəˈmɛntəri", ex: "We watched a documentary about ocean life.", exVi: "Chúng mình đã xem một bộ phim tài liệu về đời sống đại dương." },
      { t: "cartoonist", vi: "họa sĩ truyện tranh", ipa: "kɑrˈtunɪst", ex: "The cartoonist draws a funny strip every day.", exVi: "Họa sĩ truyện tranh vẽ một mẩu truyện vui mỗi ngày." },
      { t: "audience", vi: "khán giả", ipa: "ˈɔdiəns", ex: "The audience clapped for five minutes.", exVi: "Khán giả vỗ tay suốt năm phút." },
      { t: "caption", vi: "chú thích ảnh", ipa: "ˈkæpʃən", ex: "The caption under the photo explained the event.", exVi: "Chú thích dưới bức ảnh giải thích sự kiện." },
      { t: "critic", vi: "nhà phê bình", ipa: "ˈkrɪtɪk", ex: "A famous critic praised the new film.", exVi: "Một nhà phê bình nổi tiếng đã khen bộ phim mới." },
      { t: "podcast", vi: "chương trình podcast", ipa: "ˈpɑdˌkæst", ex: "I listen to a science podcast on the bus.", exVi: "Mình nghe một podcast khoa học trên xe buýt." },
      { t: "portrait", vi: "bức chân dung", ipa: "ˈpɔrtrɪt", ex: "She painted a portrait of her grandmother.", exVi: "Cô ấy vẽ một bức chân dung của bà." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: mệnh đề quan hệ không xác định", "Grammar: non-defining relative clauses"),
    body: {
      point: L("Thêm thông tin phụ về một người hoặc vật đã được xác định rõ", "Adding extra information about a person or thing that is already clear"),
      rule: L(
        "Mệnh đề không xác định chỉ thêm thông tin phụ; bỏ đi câu vẫn đủ nghĩa. Luôn đặt giữa hai dấu phẩy hoặc sau một dấu phẩy: Hanoi, which is the capital, is busy. " +
        "Dùng who/whom cho người, which cho vật, whose cho sở hữu, where cho nơi chốn, when cho thời gian. " +
        "KHÔNG dùng that trong mệnh đề này và không bỏ đại từ quan hệ. Which còn có thể nói về cả một ý: He passed, which surprised everyone.",
        "A non-defining clause only adds extra information; the sentence still makes sense without it. It is always set off by commas: Hanoi, which is the capital, is busy. " +
        "Use who/whom for people, which for things, whose for possession, where for places, when for times. " +
        "Do NOT use that in these clauses and do not leave out the relative pronoun. Which can also refer to a whole idea: He passed, which surprised everyone."
      ),
      examples: [
        { t: "My aunt, who is a journalist, writes about art.", vi: "Dì mình, người là nhà báo, viết về nghệ thuật." },
        { t: "The exhibition, which opened on Monday, is free.", vi: "Triển lãm, mở cửa từ thứ Hai, được miễn phí." },
        { t: "Van Gogh, whose paintings are famous, lived in France.", vi: "Van Gogh, người có những bức tranh nổi tiếng, sống ở Pháp." },
        { t: "We visited Hue, where the old palace stands.", vi: "Chúng mình đến thăm Huế, nơi có cung điện cổ." },
        { t: "The film, which the critic loved, won a prize.", vi: "Bộ phim, thứ mà nhà phê bình rất thích, đã đoạt giải." },
        { t: "She sang beautifully, which made the audience cheer.", vi: "Cô ấy hát rất hay, điều đó khiến khán giả reo hò." },
      ],
      quiz: [
        fill("My uncle, ___ is a critic, loves old films.", "who", ["Dùng who cho người.", "Use who for people."]),
        fill("The museum, ___ is near the lake, is closed today.", "which", ["Dùng which cho vật.", "Use which for things."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Da Lat, that is cool, is popular.", "Da Lat, which is cool, is popular.", "Da Lat which is cool, is popular."], 1, ["Không dùng that sau dấu phẩy.", "Do not use that after a comma."]),
        order(["The", "painter,", "whose", "work", "is", "famous,", "lives", "here."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: đi xem triển lãm", "Listening: visiting an exhibition"),
    body: {
      dialog: [
        { who: "A", t: "Have you seen the new exhibition, which opened yesterday?", vi: "Bạn đã xem triển lãm mới, cái mở cửa hôm qua chưa?" },
        { who: "B", t: "Not yet. Is it the one by Mai, whose sculptures are made of glass?", vi: "Chưa. Có phải của Mai, người làm các tác phẩm điêu khắc bằng thủy tinh không?" },
        { who: "A", t: "Yes. A critic, who wrote a review in the newspaper, called it a masterpiece.", vi: "Đúng vậy. Một nhà phê bình, người đã viết bài trên báo, gọi nó là kiệt tác." },
        { who: "B", t: "Where is it? I'd love to go.", vi: "Nó ở đâu? Mình rất muốn đi." },
        { who: "A", t: "At the City Gallery, where the old market used to be.", vi: "Ở Phòng trưng bày thành phố, nơi chợ cũ từng nằm." },
        { who: "B", t: "Is there a big audience?", vi: "Có đông khán giả không?" },
        { who: "A", t: "Always. The guide, who is very funny, talks for an hour.", vi: "Lúc nào cũng đông. Hướng dẫn viên, người rất hài hước, nói chuyện cả tiếng đồng hồ." },
        { who: "B", t: "Let's go on Saturday, when I am free.", vi: "Chúng mình đi thứ Bảy nhé, lúc mình rảnh." },
      ],
      quiz: [
        mc(["Các tác phẩm của Mai làm bằng gì?", "What are Mai's sculptures made of?"], ["Glass", "Wood", "Paper"], 0),
        mc(["Triển lãm ở đâu?", "Where is the exhibition?"], ["At the City Gallery", "At a school", "At the airport"], 0),
        mc(["Họ định đi khi nào?", "When do they plan to go?"], ["On Saturday", "On Monday", "Tonight"], 0),
        listen("The guide, who is very funny, talks for an hour.", ["The guide who is very funny talks for an hour.", "The guide, who is very funny, talks for an hour.", "The guide, that is very funny, talked for an hour."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: một tác phẩm bạn thích", "Talk to the AI teacher: a work you like"),
    body: {
      goal: L("Giới thiệu một bộ phim, bài hát, tranh hoặc chương trình bạn thích, thêm thông tin phụ bằng who, which, whose, where.", "Introduce a film, song, painting or programme you like, adding extra information with who, which, whose, where."),
      mustUse: [", which", ", who", "whose", ", where", "I would recommend"],
      opener: { t: "Hi! Tell me about a film, song or artist you love. What makes it special?", vi: "Chào bạn! Kể mình nghe về một bộ phim, bài hát hoặc nghệ sĩ bạn yêu thích. Điều gì làm nó đặc biệt?" },
      persona: "buddy",
      sit: "event",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết nhận xét ngắn", "Task: write a short review"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu nhận xét một bộ phim hoặc triển lãm. Dùng ít nhất ba mệnh đề không xác định.", "Write 4 to 5 sentences reviewing a film or an exhibition. Use at least three non-defining clauses."),
      model: { t: "I watched a documentary about whales, which was made in 2022. The director, who is a marine scientist, filmed it in Iceland. The music, which was played by a small orchestra, was beautiful. I enjoyed it at the cinema, where the screen is huge. My friend, whose brother worked on it, loved it too.", vi: "Mình đã xem một phim tài liệu về cá voi, phim này sản xuất năm 2022. Đạo diễn, người là nhà khoa học biển, quay phim ở Iceland. Phần nhạc, do một dàn nhạc nhỏ chơi, rất hay. Mình xem ở rạp, nơi màn hình rất lớn. Bạn mình, người có anh trai tham gia làm phim, cũng rất thích." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Kiệt tác\" tiếng Anh là gì?", "Which word means \"kiệt tác\"?"], ["Portrait", "Masterpiece", "Headline"], 1),
    mc(["\"Phát sóng\" tiếng Anh là gì?", "What is \"phát sóng\" in English?"], ["Broadcast", "Exhibition", "Critic"], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["My brother, who lives in Hue, is an artist.", "My brother, which lives in Hue, is an artist.", "My brother, that lives in Hue, is an artist."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["The film, which I saw it, was long.", "The film, that I saw, was long.", "The film, which I saw, was long."], 2, ["Không lặp lại tân ngữ it, và không dùng that.", "Do not repeat the object it, and do not use that."]),
    fill("Mr Hung, ___ daughter is a painter, teaches art.", "whose"),
    fill("We visited Hoi An, ___ many old houses are kept.", "where"),
    fill("The concert, ___ was broadcast live, ended late.", "which"),
    fill("Her mother, ___ is a journalist, writes every day.", "who"),
    order(["Hue,", "which", "is", "old,", "is", "beautiful."]),
    order(["The", "critic,", "who", "was", "kind,", "praised", "it."]),
    listen("The sculpture, which is made of bronze, is in the park.", ["The sculpture which is made of bronze is in the park.", "The sculpture, which is made of bronze, is in the park.", "The sculptures, that are bronze, are in the park."], 1),
    listen("My aunt, whose paintings are famous, lives in Paris.", ["My aunt, whose paintings are famous, lives in Paris.", "My aunt, who paintings are famous, lives in Paris.", "My aunt whose paintings were famous lived in Paris."], 0),
  ],
}, "b2");
