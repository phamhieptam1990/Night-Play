/* Chương 7: Nghề nghiệp và kinh nghiệm (hiện tại hoàn thành làm quen: ever / never) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(7, {
  title: L("Nghề nghiệp và trải nghiệm", "Jobs and experience"),
  cando: {
    vi: ["Nói về nghề nghiệp và công việc mơ ước", "Hỏi và nói về trải nghiệm bằng have you ever và I have never", "Dùng hiện tại hoàn thành ở mức làm quen"],
    en: ["I can talk about jobs and dream jobs", "I can ask and talk about experiences with have you ever and I have never", "I can use the present perfect at an introductory level"],
  },
  vocab: {
    title: L("Từ vựng: nghề nghiệp", "Vocabulary: jobs"),
    words: [
      { t: "engineer", vi: "kỹ sư", ipa: "ˌɛndʒəˈnɪr", ex: "My uncle is an engineer.", exVi: "Chú mình là kỹ sư." },
      { t: "farmer", vi: "nông dân", ipa: "ˈfɑrmər", ex: "The farmer grows rice and corn.", exVi: "Bác nông dân trồng lúa và ngô." },
      { t: "pilot", vi: "phi công", ipa: "ˈpaɪlət", ex: "A pilot flies big planes.", exVi: "Phi công lái những chiếc máy bay lớn." },
      { t: "chef", vi: "đầu bếp", ipa: "ʃɛf", ex: "The chef cooks in a big restaurant.", exVi: "Đầu bếp nấu ăn trong một nhà hàng lớn." },
      { t: "firefighter", vi: "lính cứu hỏa", ipa: "ˈfaɪərˌfaɪtər", ex: "Firefighters help people in danger.", exVi: "Lính cứu hỏa giúp những người gặp nguy hiểm." },
      { t: "mechanic", vi: "thợ máy", ipa: "məˈkænɪk", ex: "The mechanic fixed our car.", exVi: "Bác thợ máy đã sửa xe của chúng mình." },
      { t: "dentist", vi: "nha sĩ", ipa: "ˈdɛntɪst", ex: "My dentist is very gentle.", exVi: "Nha sĩ của mình rất nhẹ nhàng." },
      { t: "artist", vi: "họa sĩ, nghệ sĩ", ipa: "ˈɑrtɪst", ex: "She wants to be an artist.", exVi: "Cô ấy muốn trở thành họa sĩ." },
      { t: "salary", vi: "tiền lương", ipa: "ˈsæləri", ex: "A good salary is important.", exVi: "Một mức lương tốt rất quan trọng." },
      { t: "experience", vi: "kinh nghiệm, trải nghiệm", ipa: "ɪkˈspɪriəns", ex: "He has a lot of experience.", exVi: "Ông ấy có nhiều kinh nghiệm." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: have you ever...? (hiện tại hoàn thành)", "Grammar: have you ever...? (present perfect)"),
    body: {
      point: L("Nói về trải nghiệm trong đời: have/has + quá khứ phân từ", "Talking about life experiences: have/has + past participle"),
      rule: L(
        "Cấu trúc: have/has + quá khứ phân từ (V3). Động từ có quy tắc V3 giống quá khứ: work → worked. Một số động từ bất quy tắc: be → been, go → gone, eat → eaten, see → seen, meet → met. " +
        "Hỏi trải nghiệm: Have you ever met a pilot? Trả lời: Yes, I have. / No, I haven't. Never nghĩa là chưa bao giờ: I have never been to Japan. " +
        "Không nói thời điểm cụ thể với thì này. Có thời điểm (yesterday, last year) thì dùng quá khứ đơn: I met a pilot last year.",
        "Form: have/has + past participle (V3). For regular verbs V3 is the same as the past simple: work → worked. Some irregular ones: be → been, go → gone, eat → eaten, see → seen, meet → met. " +
        "Ask about experience: Have you ever met a pilot? Answer: Yes, I have. / No, I haven't. Never means not at any time: I have never been to Japan. " +
        "Do not give a specific time with this tense. With a time (yesterday, last year) use the past simple: I met a pilot last year."
      ),
      examples: [
        { t: "Have you ever met a firefighter?", vi: "Bạn đã bao giờ gặp lính cứu hỏa chưa?" },
        { t: "Yes, I have. He visited my school.", vi: "Rồi. Chú ấy đã đến thăm trường mình." },
        { t: "I have never worked on a farm.", vi: "Mình chưa bao giờ làm việc ở nông trại." },
        { t: "She has been a chef for five years.", vi: "Cô ấy đã làm đầu bếp được năm năm." },
        { t: "Has he ever seen a real pilot?", vi: "Cậu ấy đã bao giờ thấy phi công thật chưa?" },
        { t: "No, he hasn't.", vi: "Chưa, cậu ấy chưa." },
      ],
      quiz: [
        fill("I have ___ eaten fish and chips. (never/ever)", "never", ["Never = chưa bao giờ.", "Never means not at any time."]),
        fill("___ you ever met an artist?", "Have"),
        mc(["V3 của eat là gì?", "What is the past participle of eat?"], ["ate", "eaten", "eated"], 1),
        order(["Have", "you", "ever", "met", "a", "pilot?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nghề mơ ước", "Listening: dream jobs"),
    body: {
      dialog: [
        { who: "A", t: "What do you want to be, Tom?", vi: "Tom, bạn muốn làm nghề gì?" },
        { who: "B", t: "I want to be a pilot. I love planes.", vi: "Mình muốn làm phi công. Mình mê máy bay." },
        { who: "A", t: "Have you ever flown in a plane?", vi: "Bạn đã bao giờ đi máy bay chưa?" },
        { who: "B", t: "Yes, I have. I flew to Da Nang last year.", vi: "Rồi. Năm ngoái mình bay ra Đà Nẵng." },
        { who: "A", t: "I want to be an engineer like my uncle.", vi: "Mình muốn làm kỹ sư như chú mình." },
        { who: "B", t: "Has your uncle worked in other countries?", vi: "Chú bạn đã từng làm việc ở nước khác chưa?" },
        { who: "A", t: "Yes, he has. He has built bridges in Laos.", vi: "Rồi. Chú ấy đã xây những cây cầu ở Lào." },
        { who: "B", t: "Wow! That is a great experience.", vi: "Chà! Đó là một trải nghiệm tuyệt vời." },
      ],
      quiz: [
        mc(["Tom muốn làm nghề gì?", "What does Tom want to be?"], ["An engineer", "A pilot", "A chef"], 1),
        mc(["Bạn của Tom muốn làm gì?", "What does Tom's friend want to be?"], ["An engineer", "A dentist", "A farmer"], 0),
        mc(["Chú của bạn ấy đã xây gì ở Lào?", "What has the uncle built in Laos?"], ["Houses", "Bridges", "Planes"], 1),
        listen("Have you ever flown in a plane?", ["Have you ever flown in a plane?", "Have you ever been in a plane?", "Did you ever fly in a plane?"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nghề mơ ước", "Talk to the AI teacher: your dream job"),
    body: {
      goal: L("Nói nghề bạn muốn làm, hỏi người kia đã từng thử việc gì chưa và kể một trải nghiệm của bạn.", "Say the job you want, ask the other person what they have tried and tell one of your own experiences."),
      mustUse: ["I want to be", "Have you ever", "I have never", "I have", "experience"],
      opener: { t: "Hi! What do you want to be when you grow up? Why?", vi: "Chào bạn! Lớn lên bạn muốn làm nghề gì? Vì sao?" },
      persona: "buddy",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về nghề mơ ước", "Task: talk about your dream job"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: bạn muốn làm nghề gì, vì sao, và bạn đã từng thử việc gì liên quan chưa.", "Say 3 to 4 sentences: what job you want, why, and whether you have tried anything related."),
      model: { t: "I want to be a chef. I love cooking with my mother. I have cooked noodles and soup, but I have never cooked fish. I think a chef is a great job.", vi: "Mình muốn làm đầu bếp. Mình thích nấu ăn với mẹ. Mình đã nấu mì và súp nhưng chưa bao giờ nấu cá. Mình nghĩ đầu bếp là một nghề tuyệt vời." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Phi công\" tiếng Anh là gì?", "What is \"phi công\" in English?"], ["Pilot", "Farmer", "Mechanic"], 0),
    mc(["\"Tiền lương\" tiếng Anh là gì?", "Which word means \"tiền lương\"?"], ["Experience", "Salary", "Artist"], 1),
    mc(["V3 của see là gì?", "What is the past participle of see?"], ["saw", "seen", "seed"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I have never been to Hue.", "I have never went to Hue.", "I never have been to Hue yesterday."], 0),
    fill("___ you ever met a firefighter?", "Have"),
    fill("She has ___ been to Japan. (never/ever)", "never"),
    fill("He ___ worked as a chef for two years. (have/has)", "has"),
    fill("I have ___ a real pilot. (meet)", "met"),
    order(["Has", "he", "ever", "been", "to", "Hanoi?"]),
    order(["I", "have", "never", "seen", "a", "real", "farm."]),
    listen("My uncle is a mechanic.", ["My uncle is a mechanic.", "My uncle is an engineer.", "My aunt is a mechanic."], 0),
    listen("Have you ever met an artist?", ["Have you ever met an artist?", "Have you ever met a dentist?", "Did you ever meet an artist?"], 0),
  ],
}, "a2");
