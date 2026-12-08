/* Chương 4: Thói quen hằng ngày (hiện tại đơn) */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói/viết thành câu đầy đủ, đúng -s", en: "Full sentences with correct -s" },
  { k: "fluency", vi: "Rõ ràng, mạch lạc", en: "Clear and easy to follow" },
];
module.exports = unit(4, {
  title: L("Một ngày của bạn", "Your daily routine"),
  cando: {
    vi: ["Nói về các việc làm hằng ngày", "Nói giờ đơn giản bằng o'clock và at", "Dùng always, usually, sometimes, never"],
    en: ["I can talk about what I do every day", "I can say simple times with o'clock and at", "I can use always, usually, sometimes and never"],
  },
  vocab: {
    title: L("Từ vựng: việc hằng ngày", "Vocabulary: daily routine"),
    words: [
      { t: "wake up", vi: "thức dậy", ipa: "weɪk ʌp", ex: "I wake up at six.", exVi: "Mình thức dậy lúc sáu giờ." },
      { t: "shower", vi: "tắm vòi sen", ipa: "ˈʃaʊər", ex: "She takes a shower every morning.", exVi: "Cô ấy tắm mỗi sáng." },
      { t: "brush", vi: "đánh (răng), chải", ipa: "brʌʃ", ex: "I brush my teeth twice a day.", exVi: "Mình đánh răng hai lần một ngày." },
      { t: "study", vi: "học bài", ipa: "ˈstʌdi", ex: "We study English on Monday.", exVi: "Chúng mình học tiếng Anh vào thứ Hai." },
      { t: "homework", vi: "bài tập về nhà", ipa: "ˈhoʊmˌwɜrk", ex: "He does his homework after school.", exVi: "Cậu ấy làm bài tập sau giờ học." },
      { t: "sleep", vi: "ngủ", ipa: "slip", ex: "Kids sleep ten hours.", exVi: "Trẻ con ngủ mười tiếng." },
      { t: "bed", vi: "giường", ipa: "bɛd", ex: "I go to bed at nine.", exVi: "Mình đi ngủ lúc chín giờ." },
      { t: "o'clock", vi: "giờ đúng", ipa: "əˈklɑk", ex: "It's seven o'clock.", exVi: "Bây giờ là bảy giờ đúng." },
      { t: "always", vi: "luôn luôn", ipa: "ˈɔlweɪz", ex: "I always eat breakfast.", exVi: "Mình luôn ăn sáng." },
      { t: "usually", vi: "thường thường", ipa: "ˈjuʒuəli", ex: "She usually walks to school.", exVi: "Cô ấy thường đi bộ đến trường." },
      { t: "sometimes", vi: "thỉnh thoảng", ipa: "ˈsʌmˌtaɪmz", ex: "Sometimes I read in bed.", exVi: "Thỉnh thoảng mình đọc sách trên giường." },
      { t: "never", vi: "không bao giờ", ipa: "ˈnɛvər", ex: "He never wakes up late.", exVi: "Cậu ấy không bao giờ dậy muộn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: hiện tại đơn", "Grammar: present simple"),
    body: {
      point: L("Hiện tại đơn cho thói quen: I work, she works", "Present simple for habits: I work, she works"),
      rule: L(
        "Nói thói quen và việc lặp lại bằng động từ nguyên mẫu: I get up, you study, we eat. Với he/she/it thêm -s (she gets up; với watch, go thì thêm -es: she watches, he goes). " +
        "Phủ định dùng don't / doesn't + động từ nguyên mẫu: He doesn't study at night. Từ chỉ tần suất (always, usually, sometimes, never) đứng trước động từ.",
        "Use the base verb for habits: I get up, you study, we eat. With he/she/it add -s (she gets up; add -es to watch and go: she watches, he goes). " +
        "For negatives use don't / doesn't + base verb: He doesn't study at night. Frequency words (always, usually, sometimes, never) go before the verb."
      ),
      examples: [
        { t: "I wake up at six o'clock.", vi: "Mình thức dậy lúc sáu giờ." },
        { t: "She brushes her teeth after breakfast.", vi: "Cô ấy đánh răng sau bữa sáng." },
        { t: "We study at school.", vi: "Chúng mình học ở trường." },
        { t: "He doesn't watch TV on weekdays.", vi: "Cậu ấy không xem tivi các ngày trong tuần." },
        { t: "I usually do my homework at five.", vi: "Mình thường làm bài tập lúc năm giờ." },
        { t: "Does she go to bed early?", vi: "Cô ấy có đi ngủ sớm không?" },
      ],
      quiz: [
        fill("She ___ up at six. (get)", "gets", ["She là ngôi thứ ba số ít nên thêm -s.", "She is third person singular, so add -s."]),
        fill("I ___ to school by bike. (go)", "go"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["He don't sleep late.", "He doesn't sleep late.", "He doesn't sleeps late."], 1, ["Sau doesn't dùng động từ nguyên mẫu.", "After doesn't use the base verb."]),
        order(["I", "always", "brush", "my", "teeth."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: một ngày ở trường", "Listening: a school day"),
    body: {
      dialog: [
        { who: "A", t: "Emma, what time do you wake up?", vi: "Emma, bạn thức dậy lúc mấy giờ?" },
        { who: "B", t: "I wake up at six o'clock.", vi: "Mình thức dậy lúc sáu giờ." },
        { who: "A", t: "Wow, that's early! What do you do next?", vi: "Chà, sớm thật! Rồi bạn làm gì tiếp?" },
        { who: "B", t: "I brush my teeth and take a shower.", vi: "Mình đánh răng và tắm." },
        { who: "A", t: "Do you study in the evening?", vi: "Buổi tối bạn có học bài không?" },
        { who: "B", t: "Yes. I usually do my homework at seven.", vi: "Có. Mình thường làm bài tập lúc bảy giờ." },
        { who: "A", t: "And when do you go to bed?", vi: "Còn bạn đi ngủ lúc nào?" },
        { who: "B", t: "At nine thirty. I never sleep late!", vi: "Lúc chín giờ rưỡi. Mình không bao giờ ngủ muộn!" },
      ],
      quiz: [
        mc(["Emma thức dậy lúc mấy giờ?", "What time does Emma wake up?"], ["Five", "Six", "Seven"], 1),
        mc(["Emma thường làm bài tập lúc nào?", "When does Emma usually do homework?"], ["At seven", "At five", "At nine"], 0),
        mc(["Emma có ngủ muộn không?", "Does Emma sleep late?"], ["Always", "Sometimes", "Never"], 2),
        listen("I wake up at six o'clock.", ["I wake up at six o'clock.", "I wake up at seven o'clock.", "I get up at six o'clock."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: một ngày của bạn", "Talk to the AI teacher: your day"),
    body: {
      goal: L("Kể 3 việc bạn làm mỗi ngày kèm giờ, và hỏi lại người kia.", "Tell three things you do every day with times, then ask the other person."),
      mustUse: ["I wake up", "at", "o'clock", "I usually", "What time do you"],
      opener: { t: "Hi! I'm curious. What do you do every morning?", vi: "Chào! Mình tò mò quá. Mỗi sáng bạn làm gì?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về một ngày của bạn", "Task: write about your day"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một ngày bình thường của bạn. Dùng ít nhất một từ chỉ tần suất và hai mốc giờ.", "Write 4 to 5 sentences about a normal day. Use at least one frequency word and two times."),
      model: { t: "I wake up at six o'clock. I brush my teeth and have breakfast. I usually study at school. I do my homework at five. I go to bed at nine.", vi: "Mình thức dậy lúc sáu giờ. Mình đánh răng và ăn sáng. Mình thường học ở trường. Mình làm bài tập lúc năm giờ. Mình đi ngủ lúc chín giờ." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Thức dậy\" tiếng Anh là gì?", "What is \"thức dậy\" in English?"], ["Wake up", "Sleep", "Shower"], 0),
    mc(["\"Không bao giờ\" là gì?", "Which word means \"không bao giờ\"?"], ["Always", "Sometimes", "Never"], 2),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She wake up at six.", "She wakes up at six.", "She waking up at six."], 1),
    mc(["Từ nào chỉ tần suất cao nhất?", "Which word is the most frequent?"], ["Sometimes", "Usually", "Always"], 2),
    fill("He ___ his homework at five. (do)", "does", ["Do thêm -es với he/she/it.", "Do takes -es with he/she/it."]),
    fill("They ___ breakfast at seven. (have)", "have"),
    fill("She ___ watch TV on school days. (negative)", "doesn't"),
    fill("I go to bed ___ nine o'clock.", "at"),
    order(["She", "usually", "walks", "to", "school."]),
    order(["I", "never", "sleep", "late."]),
    listen("He brushes his teeth.", ["He brushes his teeth.", "I brush my teeth.", "He washes his hands."], 0),
    listen("We study at seven o'clock.", ["We study at eleven o'clock.", "We study at seven o'clock.", "We sleep at seven o'clock."], 1),
  ],
});
