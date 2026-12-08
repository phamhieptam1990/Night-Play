/* Chương 10: Nêu ý kiến, đồng ý và không đồng ý (động từ khuyết thiếu chỉ suy đoán: might / must / can't) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(10, {
  title: L("Nêu ý kiến, đồng ý và không đồng ý", "Opinions, agreeing and disagreeing"),
  cando: {
    vi: ["Nêu ý kiến và lý do", "Đồng ý và không đồng ý một cách lịch sự", "Đoán điều gì đó bằng might, must và can't"],
    en: ["I can give an opinion and a reason", "I can agree and disagree politely", "I can guess using might, must and can't"],
  },
  vocab: {
    title: L("Từ vựng: ý kiến và tranh luận", "Vocabulary: opinions and discussion"),
    words: [
      { t: "opinion", vi: "ý kiến", ipa: "əˈpɪnjən", ex: "In my opinion, the film was too long.", exVi: "Theo ý mình, bộ phim quá dài." },
      { t: "argument", vi: "lập luận, cuộc tranh cãi", ipa: "ˈɑrɡjəmənt", ex: "She gave a strong argument for the plan.", exVi: "Cô ấy đưa ra một lập luận mạnh cho kế hoạch." },
      { t: "evidence", vi: "bằng chứng", ipa: "ˈɛvədəns", ex: "We need more evidence before we decide.", exVi: "Chúng ta cần thêm bằng chứng trước khi quyết định." },
      { t: "convince", vi: "thuyết phục", ipa: "kənˈvɪns", ex: "He convinced me to join the club.", exVi: "Cậu ấy thuyết phục mình tham gia câu lạc bộ." },
      { t: "fair", vi: "công bằng", ipa: "fɛr", ex: "It isn't fair to give him all the work.", exVi: "Giao hết việc cho cậu ấy là không công bằng." },
      { t: "exaggerate", vi: "nói quá, phóng đại", ipa: "ɪɡˈzædʒəˌreɪt", ex: "Don't exaggerate. It wasn't that cold.", exVi: "Đừng nói quá. Trời đâu có lạnh đến thế." },
      { t: "mystery", vi: "điều bí ẩn", ipa: "ˈmɪstəri", ex: "Who took the cake is still a mystery.", exVi: "Ai lấy chiếc bánh vẫn là một điều bí ẩn." },
      { t: "suspect", vi: "nghi ngờ", ipa: "səˈspɛkt", ex: "I suspect that he knows the answer.", exVi: "Mình nghi là cậu ấy biết đáp án." },
      { t: "assume", vi: "cho rằng, giả định", ipa: "əˈsum", ex: "Don't assume that everyone agrees.", exVi: "Đừng cho rằng ai cũng đồng ý." },
      { t: "reasonable", vi: "hợp lý", ipa: "ˈrizənəbəl", ex: "That price sounds reasonable.", exVi: "Mức giá đó nghe có vẻ hợp lý." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: might, must, can't để đoán", "Grammar: might, must, can't for guessing"),
    body: {
      point: L("Đoán điều gì đó dựa trên bằng chứng với mức chắc chắn khác nhau", "Guessing with different levels of certainty based on evidence"),
      rule: L(
        "must + động từ nguyên mẫu: gần như chắc chắn là đúng (She must be at home. Her light is on). can't + động từ nguyên mẫu: gần như chắc chắn là không đúng (He can't be hungry. He just ate). " +
        "might / may / could + động từ nguyên mẫu: có thể (It might rain). Không dùng mustn't để đoán, dùng can't. Để đoán việc đang diễn ra dùng be + V-ing (She must be sleeping). " +
        "Cách nêu ý kiến: I think / In my opinion... Đồng ý: I agree. That's true. Không đồng ý lịch sự: I'm not sure about that. I see your point, but...",
        "must + base verb: almost certainly true (She must be at home. Her light is on). can't + base verb: almost certainly not true (He can't be hungry. He just ate). " +
        "might / may / could + base verb: possible (It might rain). Don't use mustn't for guessing, use can't. To guess an action in progress use be + -ing (She must be sleeping). " +
        "Giving an opinion: I think / In my opinion... Agreeing: I agree. That's true. Disagreeing politely: I'm not sure about that. I see your point, but..."
      ),
      examples: [
        { t: "He must be tired. He worked all day.", vi: "Chắc là cậu ấy mệt. Cậu ấy làm việc cả ngày." },
        { t: "She can't be at school. It's Sunday.", vi: "Cô ấy không thể ở trường. Hôm nay là Chủ nhật." },
        { t: "It might rain later, so take an umbrella.", vi: "Lát nữa trời có thể mưa, nên mang theo ô." },
        { t: "They must be playing outside. I can hear them.", vi: "Chắc họ đang chơi bên ngoài. Mình nghe thấy tiếng họ." },
        { t: "I think this plan is reasonable.", vi: "Mình nghĩ kế hoạch này hợp lý." },
        { t: "I see your point, but I don't agree.", vi: "Mình hiểu ý bạn, nhưng mình không đồng ý." },
      ],
      quiz: [
        fill("Look at the clouds. It ___ rain. (might/can't)", "might", ["Might diễn tả điều có thể xảy ra.", "Might shows a possibility."]),
        fill("He is only five. He ___ be a teacher. (must/can't)", "can't", ["Can't dùng khi gần như chắc chắn là không.", "Can't is used when it is almost certainly not true."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She mustn't be at home. Her light is off.", "She can't be at home. Her light is off.", "She doesn't must be at home."], 1),
        order(["He", "must", "be", "very", "tired."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một bí ẩn nhỏ", "Listening: a small mystery"),
    body: {
      dialog: [
        { who: "A", t: "Someone took the last cake. It's a mystery!", vi: "Có người lấy chiếc bánh cuối cùng. Thật là bí ẩn!" },
        { who: "B", t: "It can't be Dad. He is on a diet.", vi: "Không thể là bố. Bố đang ăn kiêng." },
        { who: "A", t: "It might be Lan. She was in the kitchen.", vi: "Có thể là Lan. Cô ấy đã ở trong bếp." },
        { who: "B", t: "I don't think so. She must be at school now.", vi: "Mình không nghĩ vậy. Giờ này chắc cô ấy đang ở trường." },
        { who: "A", t: "Look! There are crumbs near the dog's bed.", vi: "Nhìn kìa! Có vụn bánh gần ổ của con chó." },
        { who: "B", t: "That's good evidence. It must be the dog!", vi: "Đó là bằng chứng tốt. Chắc chắn là con chó!" },
        { who: "A", t: "I'm not sure. A dog can't open the fridge.", vi: "Mình không chắc. Chó không thể mở tủ lạnh." },
        { who: "B", t: "I see your point, but it might open the door.", vi: "Mình hiểu ý bạn, nhưng nó có thể mở cửa." },
      ],
      quiz: [
        mc(["Vì sao không thể là bố?", "Why can't it be Dad?"], ["He is at work", "He is on a diet", "He is asleep"], 1),
        mc(["Bằng chứng ở đâu?", "Where is the evidence?"], ["Near the dog's bed", "On the table", "In the garden"], 0),
        mc(["Bạn A nghĩ gì về con chó?", "What does A say about the dog?"], ["It can't open the fridge", "It must be hungry", "It might be Lan"], 0),
        listen("She must be at school now.", ["She must be at school now.", "She can't be at school now.", "She might be at school now."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bạn nghĩ gì?", "Talk to the AI teacher: what do you think?"),
    body: {
      goal: L("Nêu ý kiến về một chủ đề, đồng ý hoặc không đồng ý lịch sự và đoán điều gì đó bằng might/must/can't.", "Give an opinion on a topic, agree or disagree politely and make a guess with might/must/can't."),
      mustUse: ["I think", "In my opinion", "I agree", "I see your point, but", "It might be"],
      opener: { t: "Hi! In my opinion, children should do some chores. What do you think?", vi: "Chào bạn! Theo mình, trẻ em nên làm một vài việc nhà. Bạn nghĩ sao?" },
      persona: "buddy",
      sit: "meeting",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nêu ý kiến của bạn", "Task: give your opinion"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu nêu ý kiến của bạn về một chủ đề (ví dụ: đồ ăn vặt ở trường). Có lý do và một câu đoán bằng might, must hoặc can't.", "Write 4 to 5 sentences giving your opinion on a topic (for example: snacks at school). Include reasons and one guess with might, must or can't."),
      model: { t: "In my opinion, schools should sell healthy snacks. Sweet food can't be good for children. I think fruit is a reasonable choice. Some students might disagree, but I see their point. They must be hungry after class.", vi: "Theo ý mình, trường nên bán đồ ăn vặt lành mạnh. Đồ ngọt không thể tốt cho trẻ em. Mình nghĩ trái cây là lựa chọn hợp lý. Một số bạn có thể không đồng ý, nhưng mình hiểu ý họ. Chắc họ đói sau giờ học." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Bằng chứng\" tiếng Anh là gì?", "Which word means \"bằng chứng\"?"], ["Evidence", "Mystery", "Opinion"], 0),
    mc(["\"Công bằng\" tiếng Anh là gì?", "What is \"công bằng\" in English?"], ["Reasonable", "Fair", "Honest"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He must to be tired.", "He must be tired.", "He musts be tired."], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["That can't be true.", "That mustn't be true.", "That doesn't can be true."], 0),
    fill("She is crying. She ___ be sad. (must/can't)", "must"),
    fill("He just ate three bowls. He ___ be hungry. (must/can't)", "can't"),
    fill("Take a coat. It ___ be cold later. (might/can't)", "might"),
    fill("I ___ your point, but I disagree. (see)", "see"),
    order(["It", "might", "rain", "this", "afternoon."]),
    order(["I", "see", "your", "point,", "but", "I", "disagree."]),
    listen("He can't be at home. The door is locked.", ["He must be at home. The door is locked.", "He can't be at home. The door is locked.", "He might be at home. The door is locked."], 1),
    listen("In my opinion, the plan is reasonable.", ["In my opinion, the plan is reasonable.", "In my opinion, the plan is unfair.", "I think the plan is a mystery."], 0),
  ],
}, "b1");
