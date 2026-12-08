/* Chương 6: Sức khỏe (should, must, have to) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(6, {
  title: L("Sức khỏe", "Health"),
  cando: {
    vi: ["Nói mình bị đau hoặc khó chịu ở đâu", "Cho lời khuyên bằng should và shouldn't", "Nói điều bắt buộc và điều cấm bằng must, mustn't, have to"],
    en: ["I can say where I feel pain or feel ill", "I can give advice with should and shouldn't", "I can say what is necessary or forbidden with must, mustn't, have to"],
  },
  vocab: {
    title: L("Từ vựng: cơ thể và bệnh thường gặp", "Vocabulary: the body and common illnesses"),
    words: [
      { t: "headache", vi: "đau đầu", ipa: "ˈhɛdˌeɪk", ex: "I have a headache today.", exVi: "Hôm nay mình bị đau đầu." },
      { t: "fever", vi: "sốt", ipa: "ˈfivər", ex: "She has a high fever.", exVi: "Cô ấy bị sốt cao." },
      { t: "cough", vi: "ho", ipa: "kɔf", ex: "He has a bad cough.", exVi: "Cậu ấy ho nhiều." },
      { t: "medicine", vi: "thuốc", ipa: "ˈmɛdəsən", ex: "Take this medicine twice a day.", exVi: "Hãy uống thuốc này hai lần một ngày." },
      { t: "stomach", vi: "dạ dày, bụng", ipa: "ˈstʌmək", ex: "My stomach hurts.", exVi: "Bụng mình đau." },
      { t: "toothache", vi: "đau răng", ipa: "ˈtuθˌeɪk", ex: "I can't sleep because of my toothache.", exVi: "Mình không ngủ được vì đau răng." },
      { t: "rest", vi: "nghỉ ngơi", ipa: "rɛst", ex: "You should rest at home.", exVi: "Bạn nên nghỉ ngơi ở nhà." },
      { t: "healthy", vi: "khỏe mạnh, lành mạnh", ipa: "ˈhɛlθi", ex: "Fruit is a healthy snack.", exVi: "Trái cây là món ăn vặt lành mạnh." },
      { t: "exercise", vi: "tập thể dục", ipa: "ˈɛksərˌsaɪz", ex: "I exercise every morning.", exVi: "Sáng nào mình cũng tập thể dục." },
      { t: "sore", vi: "đau, rát", ipa: "sɔr", ex: "I have a sore throat.", exVi: "Mình bị đau họng." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: should, must, have to", "Grammar: should, must, have to"),
    body: {
      point: L("Lời khuyên và điều bắt buộc: should, must, have to", "Advice and rules: should, must, have to"),
      rule: L(
        "Should dùng để khuyên: You should rest. Phủ định: shouldn't. Sau should và must luôn là động từ nguyên mẫu, không thêm to và không thêm s: He should drink water. " +
        "Must nói điều bắt buộc mạnh: You must wear a mask in the hospital. Mustn't là cấm: You mustn't run here. " +
        "Have to cũng là bắt buộc (do quy định hoặc hoàn cảnh): I have to take medicine. Với he/she/it dùng has to. Don't have to nghĩa là không cần phải, khác mustn't: You don't have to come today.",
        "Use should for advice: You should rest. Negative: shouldn't. After should and must always use the base verb, with no to and no s: He should drink water. " +
        "Must is a strong rule: You must wear a mask in the hospital. Mustn't means forbidden: You mustn't run here. " +
        "Have to also means necessary (rules or situation): I have to take medicine. With he/she/it use has to. Don't have to means not necessary, which is different from mustn't: You don't have to come today."
      ),
      examples: [
        { t: "You should drink more water.", vi: "Bạn nên uống nhiều nước hơn." },
        { t: "You shouldn't eat too much sugar.", vi: "Bạn không nên ăn quá nhiều đường." },
        { t: "You must take the medicine after lunch.", vi: "Bạn phải uống thuốc sau bữa trưa." },
        { t: "You mustn't smoke in the hospital.", vi: "Bạn không được hút thuốc trong bệnh viện." },
        { t: "She has to stay in bed today.", vi: "Hôm nay cô ấy phải nằm nghỉ trên giường." },
        { t: "We don't have to go to school on Sunday.", vi: "Chủ nhật chúng mình không cần đến trường." },
      ],
      quiz: [
        fill("You have a fever. You ___ rest at home. (should/shouldn't)", "should", ["Sốt thì nên nghỉ ngơi.", "With a fever it is good advice to rest."]),
        fill("He ___ to take the medicine twice a day. (have/has)", "has"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["You should to see a doctor.", "You should see a doctor.", "You should sees a doctor."], 1, ["Sau should dùng động từ nguyên mẫu.", "After should use the base verb."]),
        order(["You", "shouldn't", "eat", "too", "much", "sugar."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: đi khám bác sĩ", "Listening: seeing the doctor"),
    body: {
      dialog: [
        { who: "A", t: "Good morning. What's the matter?", vi: "Chào buổi sáng. Em bị làm sao vậy?" },
        { who: "B", t: "I have a bad headache and a sore throat.", vi: "Em bị đau đầu nhiều và đau họng ạ." },
        { who: "A", t: "Do you have a fever?", vi: "Em có sốt không?" },
        { who: "B", t: "Yes, a little. And I have a cough.", vi: "Có, hơi sốt ạ. Em còn bị ho nữa." },
        { who: "A", t: "You should rest and drink a lot of water.", vi: "Em nên nghỉ ngơi và uống thật nhiều nước." },
        { who: "B", t: "Do I have to take medicine?", vi: "Em có phải uống thuốc không ạ?" },
        { who: "A", t: "Yes. Take this medicine twice a day.", vi: "Có. Uống thuốc này hai lần một ngày." },
        { who: "B", t: "Can I go to school tomorrow?", vi: "Ngày mai em đi học được không ạ?" },
        { who: "A", t: "No, you mustn't. Stay at home for two days.", vi: "Không được. Em phải ở nhà hai ngày." },
      ],
      quiz: [
        mc(["Bệnh nhân bị đau ở đâu?", "Where does the patient feel pain?"], ["Stomach and head", "Head and throat", "Tooth and arm"], 1),
        mc(["Bác sĩ khuyên gì?", "What does the doctor advise?"], ["Rest and drink water", "Play outside", "Eat ice cream"], 0),
        mc(["Bệnh nhân có đi học ngày mai được không?", "Can the patient go to school tomorrow?"], ["Yes", "No", "Maybe"], 1),
        listen("You should rest and drink a lot of water.", ["You should rest and drink a lot of water.", "You must rest and drink a lot of water.", "You should rest and drink a lot of milk."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: khi bị ốm", "Talk to the AI teacher: when you feel ill"),
    body: {
      goal: L("Nói mình bị đau ở đâu, nghe và hỏi lời khuyên của bác sĩ.", "Say where it hurts, listen to and ask for the doctor's advice."),
      mustUse: ["I have a", "My ... hurts", "should", "must", "Do I have to"],
      opener: { t: "Good morning! What's the matter? How do you feel today?", vi: "Chào buổi sáng! Bạn bị làm sao vậy? Hôm nay bạn thấy thế nào?" },
      persona: "school-lunch",
      sit: "doctor",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: lời khuyên cho bạn bị ốm", "Task: advice for a sick friend"),
    body: {
      kind: "write",
      prompt: L("Bạn của bạn bị sốt và ho. Viết 4 đến 5 câu cho lời khuyên: nên làm gì, không nên làm gì.", "Your friend has a fever and a cough. Write 4 to 5 sentences with advice: what to do and what not to do."),
      model: { t: "You have a fever and a cough. You should stay at home and rest. You should drink a lot of water. You shouldn't eat cold food. You must see a doctor if you feel worse.", vi: "Bạn bị sốt và ho. Bạn nên ở nhà nghỉ ngơi. Bạn nên uống nhiều nước. Bạn không nên ăn đồ lạnh. Bạn phải đi khám bác sĩ nếu thấy mệt hơn." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Sốt\" tiếng Anh là gì?", "What is \"sốt\" in English?"], ["Cough", "Fever", "Rest"], 1),
    mc(["\"Thuốc\" tiếng Anh là gì?", "Which word means \"thuốc\"?"], ["Medicine", "Exercise", "Stomach"], 0),
    mc(["\"You mustn't run here.\" nghĩa là gì?", "What does \"You mustn't run here\" mean?"], ["Bạn không cần chạy ở đây", "Bạn không được chạy ở đây", "Bạn nên chạy ở đây"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["She have to rest.", "She has to rest.", "She has to rests."], 1),
    fill("You have a toothache. You ___ see a dentist. (should/shouldn't)", "should"),
    fill("You ___ eat too much sugar. It is not healthy. (should/shouldn't)", "shouldn't"),
    fill("I ___ to take medicine every day. (have/has)", "have"),
    fill("You ___ come to school today. You can stay home. (don't have to/mustn't)", "don't have to"),
    order(["You", "should", "drink", "more", "water."]),
    order(["Do", "I", "have", "to", "take", "medicine?"]),
    listen("I have a headache and a sore throat.", ["I have a headache and a sore throat.", "I have a toothache and a sore throat.", "I have a headache and a cough."], 0),
    listen("You must take this medicine twice a day.", ["You should take this medicine twice a day.", "You must take this medicine twice a day.", "You must take this medicine three times a day."], 1),
  ],
}, "a2");
