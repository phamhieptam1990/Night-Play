/* Chương 2: Công nghệ (hiện tại hoàn thành với just / already / yet) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(2, {
  title: L("Công nghệ", "Technology"),
  cando: {
    vi: ["Nói về những việc vừa mới làm hoặc đã làm xong", "Dùng just, already và yet với hiện tại hoàn thành", "Nói về các thiết bị và ứng dụng quen thuộc"],
    en: ["I can talk about things I have just done or already finished", "I can use just, already and yet with the present perfect", "I can talk about everyday devices and apps"],
  },
  vocab: {
    title: L("Từ vựng: công nghệ", "Vocabulary: technology"),
    words: [
      { t: "software", vi: "phần mềm", ipa: "ˈsɔfˌtwɛr", ex: "I need new software for my computer.", exVi: "Mình cần phần mềm mới cho máy tính." },
      { t: "download", vi: "tải xuống", ipa: "ˈdaʊnˌloʊd", ex: "Did you download the game?", exVi: "Bạn đã tải trò chơi chưa?" },
      { t: "password", vi: "mật khẩu", ipa: "ˈpæsˌwɜrd", ex: "Never share your password.", exVi: "Đừng bao giờ chia sẻ mật khẩu của bạn." },
      { t: "battery", vi: "pin", ipa: "ˈbætəri", ex: "My phone battery is almost empty.", exVi: "Pin điện thoại của mình gần hết." },
      { t: "device", vi: "thiết bị", ipa: "dɪˈvaɪs", ex: "This device is easy to use.", exVi: "Thiết bị này rất dễ dùng." },
      { t: "charger", vi: "cục sạc", ipa: "ˈtʃɑrdʒər", ex: "Can I borrow your charger?", exVi: "Mình mượn cục sạc của bạn được không?" },
      { t: "update", vi: "cập nhật", ipa: "ˈʌpˌdeɪt", ex: "The update takes ten minutes.", exVi: "Bản cập nhật mất mười phút." },
      { t: "laptop", vi: "máy tính xách tay", ipa: "ˈlæpˌtɑp", ex: "She carries her laptop to school.", exVi: "Cô ấy mang máy tính xách tay đến trường." },
      { t: "wireless", vi: "không dây", ipa: "ˈwaɪərləs", ex: "I use wireless headphones.", exVi: "Mình dùng tai nghe không dây." },
      { t: "screen", vi: "màn hình", ipa: "skrin", ex: "The screen is very bright.", exVi: "Màn hình rất sáng." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: just, already, yet", "Grammar: just, already, yet"),
    body: {
      point: L("Nói việc vừa xảy ra, đã xong hoặc chưa xong", "Saying what has just happened, is already done or is not done yet"),
      rule: L(
        "Hiện tại hoàn thành: have/has + quá khứ phân từ. just = vừa mới, đặt giữa have/has và quá khứ phân từ (I have just sent it). already = đã rồi, cũng đứng giữa (She has already left). " +
        "yet dùng trong câu phủ định và câu hỏi, thường đứng cuối câu (I haven't finished yet. Have you finished yet?). " +
        "Với những việc chưa hề làm trong đời, dùng never: I have never used this app.",
        "Present perfect: have/has + past participle. just = a very short time ago, placed between have/has and the participle (I have just sent it). already = before now, also in the middle (She has already left). " +
        "yet is used in negatives and questions, usually at the end (I haven't finished yet. Have you finished yet?). " +
        "For things never done in your life, use never: I have never used this app."
      ),
      examples: [
        { t: "I have just updated my phone.", vi: "Mình vừa cập nhật điện thoại xong." },
        { t: "She has already downloaded the software.", vi: "Cô ấy đã tải phần mềm rồi." },
        { t: "Have you charged your laptop yet?", vi: "Bạn đã sạc máy tính xách tay chưa?" },
        { t: "I haven't changed my password yet.", vi: "Mình chưa đổi mật khẩu." },
        { t: "They have already seen the new device.", vi: "Họ đã xem thiết bị mới rồi." },
        { t: "He has just turned off the screen.", vi: "Cậu ấy vừa tắt màn hình." },
      ],
      quiz: [
        fill("I have ___ finished my homework. I'm free now. (just/yet)", "just", ["Just nghĩa là vừa mới, đứng trước quá khứ phân từ.", "Just means a moment ago and comes before the participle."]),
        fill("Have you read the message ___? (yet/already)", "yet"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I haven't finished already.", "I haven't finished yet.", "I haven't yet finish."], 1, ["Câu phủ định dùng yet, không dùng already.", "Negative sentences use yet, not already."]),
        order(["She", "has", "already", "charged", "her", "phone."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: sự cố với điện thoại", "Listening: a problem with a phone"),
    body: {
      dialog: [
        { who: "A", t: "Hi Mai! Why is your screen black?", vi: "Chào Mai! Sao màn hình của bạn đen thế?" },
        { who: "B", t: "The battery has just died. I forgot my charger.", vi: "Pin vừa hết. Mình quên cục sạc." },
        { who: "A", t: "You can use mine. Have you downloaded the new update yet?", vi: "Bạn dùng của mình nhé. Bạn đã tải bản cập nhật mới chưa?" },
        { who: "B", t: "No, not yet. It is too slow on my old device.", vi: "Chưa. Nó chậm quá trên thiết bị cũ của mình." },
        { who: "A", t: "I have already installed it on my laptop. It works well.", vi: "Mình đã cài trên máy tính xách tay rồi. Nó chạy tốt." },
        { who: "B", t: "Did you change your password too?", vi: "Bạn có đổi mật khẩu luôn không?" },
        { who: "A", t: "Yes, I have just changed it this morning.", vi: "Có, sáng nay mình vừa đổi xong." },
        { who: "B", t: "Good idea. I will do it tonight.", vi: "Ý hay đấy. Tối nay mình sẽ làm." },
      ],
      quiz: [
        mc(["Vì sao màn hình của Mai đen?", "Why is Mai's screen black?"], ["The battery has died", "It is broken", "She turned it off"], 0),
        mc(["Mai đã tải bản cập nhật chưa?", "Has Mai downloaded the update?"], ["Yes, already", "No, not yet", "She just did"], 1),
        mc(["Bạn của Mai vừa làm gì sáng nay?", "What did Mai's friend just do this morning?"], ["Bought a charger", "Changed a password", "Broke a laptop"], 1),
        listen("I have already installed it on my laptop.", ["I have just installed it on my laptop.", "I have already installed it on my laptop.", "I haven't installed it on my laptop yet."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thiết bị của bạn", "Talk to the AI teacher: your devices"),
    body: {
      goal: L("Nói về thiết bị bạn đang dùng, việc bạn vừa làm, đã làm xong và chưa làm với chúng.", "Talk about the devices you use and what you have just done, already done and not done yet."),
      mustUse: ["I have just", "I have already", "I haven't", "yet", "Have you"],
      opener: { t: "Hi! What device do you use every day? Have you updated it yet?", vi: "Chào bạn! Hằng ngày bạn dùng thiết bị nào? Bạn đã cập nhật nó chưa?" },
      persona: "buddy",
      sit: "support",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: nói về điện thoại của bạn", "Task: talk about your phone"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: bạn đã làm gì với điện thoại hoặc máy tính hôm nay và còn việc gì chưa làm (dùng just, already, yet).", "Say 4 to 5 sentences: what you have done with your phone or computer today and what you haven't done yet (use just, already, yet)."),
      model: { t: "I have just charged my phone. I have already updated the software. I haven't downloaded the new game yet. I haven't changed my password yet. I will do it tonight.", vi: "Mình vừa sạc điện thoại xong. Mình đã cập nhật phần mềm rồi. Mình chưa tải trò chơi mới. Mình chưa đổi mật khẩu. Tối nay mình sẽ làm." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Mật khẩu\" tiếng Anh là gì?", "Which word means \"mật khẩu\"?"], ["Password", "Battery", "Screen"], 0),
    mc(["\"Cục sạc\" tiếng Anh là gì?", "What is \"cục sạc\" in English?"], ["Laptop", "Charger", "Device"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["Has he called already yet?", "Has he called yet?", "Has he yet called?"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["They have just arrived.", "They just have arrived.", "They have arrived just."], 0),
    fill("I have ___ eaten, so I'm not hungry. (already/yet)", "already"),
    fill("She hasn't answered my message ___. (yet/just)", "yet"),
    fill("We have ___ downloaded the file. It is on my laptop. (just/yet)", "just"),
    fill("He has ___ the update. (install)", "installed"),
    order(["I", "haven't", "changed", "my", "password", "yet."]),
    order(["Have", "you", "charged", "your", "phone", "yet?"]),
    listen("My battery has just died.", ["My battery has just died.", "My battery hasn't died yet.", "My battery has already died."], 0),
    listen("We haven't downloaded the software yet.", ["We have already downloaded the software.", "We haven't downloaded the software yet.", "We have just downloaded the software."], 1),
  ],
}, "b1");
