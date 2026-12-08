/* Chương 2: Số đếm, tuổi, số điện thoại */
const { L, mc, fill, order, listen, unit } = require("./h");
module.exports = unit(2, {
  title: L("Số đếm, tuổi và số điện thoại", "Numbers, age and phone numbers"),
  cando: {
    vi: ["Đếm từ 0 đến 100", "Nói và hỏi tuổi", "Đọc một dãy số điện thoại từng chữ số"],
    en: ["I can count from 0 to 100", "I can say and ask someone's age", "I can say a phone number digit by digit"],
  },
  vocab: {
    title: L("Từ vựng: các con số", "Vocabulary: numbers"),
    words: [
      { t: "zero", vi: "số không", ipa: "ˈziroʊ", ex: "My number ends with zero.", exVi: "Số của mình kết thúc bằng số không." },
      { t: "one", vi: "một", ipa: "wʌn", ex: "I have one brother.", exVi: "Mình có một anh trai." },
      { t: "two", vi: "hai", ipa: "tu", ex: "Two cats are on the sofa.", exVi: "Hai con mèo ở trên ghế sofa." },
      { t: "five", vi: "năm", ipa: "faɪv", ex: "School starts in five minutes.", exVi: "Năm phút nữa vào học." },
      { t: "seven", vi: "bảy", ipa: "ˈsɛvən", ex: "I get up at seven.", exVi: "Mình thức dậy lúc bảy giờ." },
      { t: "ten", vi: "mười", ipa: "tɛn", ex: "Count to ten.", exVi: "Đếm đến mười." },
      { t: "twenty", vi: "hai mươi", ipa: "ˈtwɛnti", ex: "There are twenty kids here.", exVi: "Ở đây có hai mươi bạn nhỏ." },
      { t: "thirty", vi: "ba mươi", ipa: "ˈθɜrti", ex: "My mom is thirty-five.", exVi: "Mẹ mình ba mươi lăm tuổi." },
      { t: "hundred", vi: "một trăm", ipa: "ˈhʌndrəd", ex: "One hundred points!", exVi: "Một trăm điểm!" },
      { t: "age", vi: "tuổi", ipa: "eɪdʒ", ex: "What is your age?", exVi: "Bạn bao nhiêu tuổi?" },
      { t: "old", vi: "già, (bao nhiêu) tuổi", ipa: "oʊld", ex: "I'm ten years old.", exVi: "Mình mười tuổi." },
      { t: "phone", vi: "điện thoại", ipa: "foʊn", ex: "Her phone is new.", exVi: "Điện thoại của cô ấy mới." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: How old...? và How many...?", "Grammar: How old...? and How many...?"),
    body: {
      point: L("Hỏi và nói tuổi, hỏi số lượng", "Asking and saying age, asking about quantity"),
      rule: L(
        "Hỏi tuổi: \"How old are you?\" Trả lời: \"I'm ten.\" hoặc \"I'm ten years old.\" (không nói \"I have ten years\"). Hỏi số lượng: " +
        "\"How many + danh từ số nhiều + are there?\" Với 13 đến 19 đuôi là -teen, với 20, 30... đuôi là -ty: thirteen và thirty nghe gần giống nhau, hãy chú ý trọng âm.",
        "Ask age with \"How old are you?\" Answer \"I'm ten.\" or \"I'm ten years old.\" (never \"I have ten years\"). " +
        "Ask quantity with \"How many + plural noun + are there?\" Numbers 13-19 end in -teen and 20, 30... end in -ty: thirteen and thirty sound close, so listen to the stress."
      ),
      examples: [
        { t: "How old are you?", vi: "Bạn bao nhiêu tuổi?" },
        { t: "I'm eleven years old.", vi: "Mình mười một tuổi." },
        { t: "He is thirty.", vi: "Anh ấy ba mươi tuổi." },
        { t: "How many books are there?", vi: "Có bao nhiêu quyển sách?" },
        { t: "There are five books.", vi: "Có năm quyển sách." },
        { t: "What's your phone number?", vi: "Số điện thoại của bạn là gì?" },
      ],
      quiz: [
        mc(["Chọn câu hỏi tuổi đúng.", "Choose the correct question about age."], ["How old are you?", "How many are you?", "What old are you?"], 0),
        fill("I ___ nine years old.", "am"),
        order(["I'm", "twelve", "years", "old."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I have ten years.", "I am ten years old.", "I am ten year."], 1, ["Tuổi dùng am/is + số, không dùng have.", "Age uses am/is + number, not have."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: xin số điện thoại", "Listening: asking for a phone number"),
    body: {
      dialog: [
        { who: "A", t: "Hi, I'm Ben. How old are you?", vi: "Chào, mình là Ben. Bạn bao nhiêu tuổi?" },
        { who: "B", t: "I'm eleven. And you?", vi: "Mình mười một tuổi. Còn bạn?" },
        { who: "A", t: "I'm twelve. My sister is eight.", vi: "Mình mười hai tuổi. Em gái mình tám tuổi." },
        { who: "B", t: "Cool! What's your phone number?", vi: "Hay quá! Số điện thoại của bạn là gì?" },
        { who: "A", t: "It's zero nine one, two three four, five six seven.", vi: "Là không chín một, hai ba bốn, năm sáu bảy." },
        { who: "B", t: "Sorry, can you say it again, please?", vi: "Xin lỗi, bạn nói lại được không?" },
        { who: "A", t: "Sure. Zero nine one, two three four, five six seven.", vi: "Được. Không chín một, hai ba bốn, năm sáu bảy." },
        { who: "B", t: "Thanks! I'll call you tomorrow.", vi: "Cảm ơn! Mai mình sẽ gọi bạn." },
      ],
      quiz: [
        mc(["Ben bao nhiêu tuổi?", "How old is Ben?"], ["Eight", "Eleven", "Twelve"], 2),
        mc(["Em gái Ben mấy tuổi?", "How old is Ben's sister?"], ["Eight", "Eleven", "Twelve"], 0),
        mc(["Bạn B xin Ben điều gì?", "What does B ask Ben for?"], ["His age", "His phone number", "His name"], 1),
        listen("I'm twelve years old.", ["I'm twenty years old.", "I'm twelve years old.", "I'm two years old."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tuổi và số điện thoại", "Talk to the AI teacher: age and phone number"),
    body: {
      goal: L("Nói tuổi của bạn, hỏi tuổi người kia và trao đổi số điện thoại (số tưởng tượng).", "Say your age, ask the other person's age and swap a phone number (an imaginary one)."),
      mustUse: ["How old are you", "I'm", "years old", "What's your phone number", "It's"],
      opener: { t: "Hi! I'm Quinn. How old are you?", vi: "Chào! Mình là Quinn. Bạn bao nhiêu tuổi?" },
      persona: "cafe-order",
      sit: "textmeet",
      rubric: [
        { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
        { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
        { k: "fluency", vi: "Phát âm rõ số đếm và trôi chảy", en: "Clear number pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: viết thẻ tên", "Task: write a name card"),
    body: {
      kind: "write",
      prompt: L("Viết 3 câu: tên, tuổi và một số điện thoại tưởng tượng (đọc bằng chữ). Đừng dùng số thật của bạn.", "Write 3 sentences: your name, your age and an imaginary phone number (in words). Do not use your real number."),
      model: { t: "My name is Lan. I'm ten years old. My phone number is zero nine one, two three four, five six seven.", vi: "Tên mình là Lan. Mình mười tuổi. Số điện thoại của mình là không chín một, hai ba bốn, năm sáu bảy." },
      rubric: [
        { k: "phrases", vi: "Có tên, tuổi và số điện thoại", en: "Includes name, age and phone number" },
        { k: "sentences", vi: "Đúng mẫu I'm ... years old", en: "Uses I'm ... years old correctly" },
        { k: "fluency", vi: "Viết rõ ràng, đúng chính tả số", en: "Clear writing, correct number spelling" },
      ],
    },
  },
  test: [
    mc(["Số \"bảy\" tiếng Anh là gì?", "What is \"bảy\" in English?"], ["Six", "Seven", "Eleven"], 1),
    mc(["Số \"hai mươi\" tiếng Anh là gì?", "What is \"hai mươi\" in English?"], ["Twelve", "Twenty", "Two"], 1),
    mc(["Câu nào hỏi tuổi?", "Which question asks about age?"], ["How old are you?", "How are you?", "Who are you?"], 0),
    mc(["Số nào lớn nhất?", "Which number is the biggest?"], ["Thirteen", "Thirty", "Three"], 1),
    fill("How ___ are you?", "old"),
    fill("I'm ten ___ old.", "years"),
    fill("There ___ five books on the desk.", "are", ["Five books là số nhiều nên dùng are.", "Five books is plural, so use are."]),
    fill("What's your phone ___?", "number"),
    order(["How", "old", "are", "you?"]),
    order(["She", "is", "eight", "years", "old."]),
    listen("Zero nine one, two three four.", ["Zero nine one, two three four.", "Zero nine one, two three five.", "Zero nine two, two three four."], 0),
    listen("There are fifteen kids.", ["There are fifty kids.", "There are fifteen kids.", "There are five kids."], 1),
  ],
});
