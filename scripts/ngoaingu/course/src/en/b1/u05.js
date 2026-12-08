/* Chương 5: Sự cố khi đi du lịch (quá khứ hoàn thành mở đầu) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu câu cần học", en: "Uses the target phrases" },
  { k: "sentences", vi: "Nói thành câu đầy đủ", en: "Speaks in complete sentences" },
  { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
];
module.exports = unit(5, {
  title: L("Sự cố khi đi du lịch", "Travel problems"),
  cando: {
    vi: ["Kể về sự cố trong chuyến đi", "Dùng quá khứ hoàn thành cho việc xảy ra trước một việc khác", "Phàn nàn và nhờ giúp đỡ khi đi du lịch"],
    en: ["I can tell about a problem on a trip", "I can use the past perfect for something that happened before another past event", "I can complain and ask for help while travelling"],
  },
  vocab: {
    title: L("Từ vựng: sự cố khi đi du lịch", "Vocabulary: travel problems"),
    words: [
      { t: "delay", vi: "sự chậm trễ", ipa: "dɪˈleɪ", ex: "There was a long delay at the station.", exVi: "Có một sự chậm trễ lâu ở nhà ga." },
      { t: "cancel", vi: "hủy", ipa: "ˈkænsəl", ex: "They cancelled the flight because of fog.", exVi: "Họ đã hủy chuyến bay vì sương mù." },
      { t: "platform", vi: "sân ga", ipa: "ˈplætˌfɔrm", ex: "The train leaves from platform four.", exVi: "Tàu rời từ sân ga số bốn." },
      { t: "insurance", vi: "bảo hiểm", ipa: "ɪnˈʃʊrəns", ex: "Our travel insurance paid for the new ticket.", exVi: "Bảo hiểm du lịch đã trả tiền vé mới cho chúng mình." },
      { t: "reservation", vi: "việc đặt chỗ trước", ipa: "ˌrɛzərˈveɪʃən", ex: "I made a reservation for two nights.", exVi: "Mình đã đặt phòng trước hai đêm." },
      { t: "timetable", vi: "lịch trình, giờ tàu xe", ipa: "ˈtaɪmˌteɪbəl", ex: "Check the timetable before you go.", exVi: "Hãy xem giờ tàu xe trước khi đi." },
      { t: "departure", vi: "giờ khởi hành", ipa: "dɪˈpɑrtʃər", ex: "The departure time is seven o'clock.", exVi: "Giờ khởi hành là bảy giờ." },
      { t: "arrival", vi: "sự đến nơi", ipa: "əˈraɪvəl", ex: "Our arrival was late because of the traffic.", exVi: "Chúng mình đến muộn vì kẹt xe." },
      { t: "compensation", vi: "tiền bồi thường", ipa: "ˌkɑmpənˈseɪʃən", ex: "The airline gave us compensation.", exVi: "Hãng bay đã bồi thường cho chúng mình." },
      { t: "stranded", vi: "bị kẹt lại", ipa: "ˈstrændəd", ex: "We were stranded at the airport all night.", exVi: "Chúng mình bị kẹt ở sân bay suốt đêm." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: quá khứ hoàn thành", "Grammar: the past perfect"),
    body: {
      point: L("Nói về việc xảy ra trước một việc khác trong quá khứ", "Talking about something that happened before another past event"),
      rule: L(
        "Quá khứ hoàn thành: had + quá khứ phân từ (had left, had lost). Dùng khi có hai việc trong quá khứ: việc xảy ra trước dùng had + quá khứ phân từ, việc xảy ra sau dùng quá khứ đơn. " +
        "When we arrived, the train had left. Phủ định: hadn't + quá khứ phân từ. Câu hỏi: Had + chủ ngữ + quá khứ phân từ? " +
        "Hay đi với by the time, before, after, already: By the time we arrived, the plane had already left.",
        "Past perfect: had + past participle (had left, had lost). Use it when two past events happen: the earlier event takes had + past participle, the later event takes the past simple. " +
        "When we arrived, the train had left. Negative: hadn't + past participle. Question: Had + subject + past participle? " +
        "It often goes with by the time, before, after, already: By the time we arrived, the plane had already left."
      ),
      examples: [
        { t: "When we arrived, the train had already left.", vi: "Khi chúng mình đến, tàu đã chạy rồi." },
        { t: "I realized that I had lost my passport.", vi: "Mình nhận ra mình đã làm mất hộ chiếu." },
        { t: "She hadn't made a reservation, so there was no room.", vi: "Cô ấy chưa đặt phòng trước nên không còn phòng." },
        { t: "The flight had been cancelled before we got there.", vi: "Chuyến bay đã bị hủy trước khi chúng mình tới." },
        { t: "Had you checked the timetable before you left?", vi: "Bạn đã xem giờ tàu xe trước khi đi chưa?" },
        { t: "By the time we got to the platform, the doors had closed.", vi: "Khi chúng mình ra tới sân ga thì cửa đã đóng." },
      ],
      quiz: [
        fill("When I got to the airport, the plane ___ already left. (had/has)", "had", ["Việc xảy ra trước dùng had + quá khứ phân từ.", "The earlier event uses had + past participle."]),
        fill("She ___ the tickets before the trip. (buy, past perfect)", "had bought"),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["When we arrived, the shop closed.", "When we arrived, the shop had closed.", "When we arrived, the shop has closed."], 1, ["Cửa hàng đóng trước khi chúng mình đến, nên dùng had closed.", "The shop closed before we arrived, so use had closed."]),
        order(["He", "had", "lost", "his", "ticket", "before", "the", "trip."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở sân ga", "Listening: at the station"),
    body: {
      dialog: [
        { who: "A", t: "Excuse me, is this the train to Hue?", vi: "Xin lỗi, đây có phải tàu đi Huế không?" },
        { who: "B", t: "It was, but it had left before you arrived. The next one has a delay.", vi: "Đúng, nhưng nó đã chạy trước khi bạn đến. Chuyến sau thì bị chậm." },
        { who: "A", t: "Oh no. I had made a reservation for tonight.", vi: "Ôi không. Mình đã đặt chỗ cho tối nay rồi." },
        { who: "B", t: "Check the timetable. The departure is now at nine.", vi: "Bạn xem giờ tàu đi. Giờ khởi hành bây giờ là chín giờ." },
        { who: "A", t: "Thanks. Do I get any compensation?", vi: "Cảm ơn. Tôi có được bồi thường gì không?" },
        { who: "B", t: "Yes, ask at the desk. They had already helped other passengers.", vi: "Có, bạn hỏi ở quầy nhé. Họ đã giúp các hành khách khác rồi." },
        { who: "A", t: "I'm stranded here for two hours!", vi: "Mình bị kẹt ở đây hai tiếng rồi!" },
        { who: "B", t: "Don't worry. Platform three has a small cafe.", vi: "Đừng lo. Sân ga số ba có một quán cà phê nhỏ." },
      ],
      quiz: [
        mc(["Chuyến tàu đã làm gì trước khi A đến?", "What had the train done before A arrived?"], ["It had left", "It had broken down", "It had been cancelled"], 0),
        mc(["Giờ khởi hành mới là mấy giờ?", "What is the new departure time?"], ["Seven", "Nine", "Ten"], 1),
        mc(["B bảo A làm gì để được giúp?", "What does B tell A to do?"], ["Call a taxi", "Ask at the desk", "Buy insurance"], 1),
        listen("The train had left before I arrived.", ["The train left after I arrived.", "The train had left before I arrived.", "The train has left before I arrived."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: một chuyến đi gặp sự cố", "Talk to the AI teacher: a trip with a problem"),
    body: {
      goal: L("Kể về một sự cố trong chuyến đi: điều gì đã xảy ra trước, điều gì xảy ra sau và bạn đã xử lý ra sao.", "Tell about a problem on a trip: what had happened first, what happened next and how you solved it."),
      mustUse: ["had left", "had lost", "By the time", "There was a delay", "Could you help me"],
      opener: { t: "Hi! Did you ever have a problem on a trip? What had happened before you got there?", vi: "Chào bạn! Bạn có bao giờ gặp sự cố trong chuyến đi không? Điều gì đã xảy ra trước khi bạn đến đó?" },
      persona: "ask-way",
      sit: "lostbag",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết về một sự cố khi đi chơi", "Task: write about a problem on a trip"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về một sự cố khi đi chơi hoặc đi học: dùng quá khứ hoàn thành cho việc xảy ra trước (had left, had forgotten).", "Write 4 to 5 sentences about a problem on a trip or on the way to school: use the past perfect for the earlier event (had left, had forgotten)."),
      model: { t: "Last month we went to the station. When we arrived, the train had already left. I had forgotten to check the timetable. There was a long delay for the next train. We were stranded for two hours, but a kind man had left his newspaper for us.", vi: "Tháng trước chúng mình ra nhà ga. Khi đến nơi, tàu đã chạy rồi. Mình đã quên xem giờ tàu. Chuyến tiếp theo bị chậm rất lâu. Chúng mình bị kẹt hai tiếng, nhưng một bác tốt bụng đã để lại tờ báo cho chúng mình." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Sự chậm trễ\" tiếng Anh là gì?", "Which word means \"sự chậm trễ\"?"], ["Delay", "Arrival", "Platform"], 0),
    mc(["\"Bảo hiểm\" tiếng Anh là gì?", "What is \"bảo hiểm\" in English?"], ["Timetable", "Reservation", "Insurance"], 2),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["After I had eaten, I went out.", "After I ate had, I went out.", "After I have eaten, I went out."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["When he called, I already went.", "When he called, I had already gone.", "When he called, I have already gone."], 1),
    fill("The film ___ started when we got to the cinema. (had/has)", "had"),
    fill("She ___ her bag on the bus. (leave, past perfect: had ___)", "had left"),
    fill("By the time he arrived, we had ___ dinner. (finish)", "finished"),
    fill("I hadn't ___ a reservation. (make)", "made"),
    order(["The", "train", "had", "already", "left."]),
    order(["Had", "you", "checked", "the", "timetable?"]),
    listen("When we arrived, the flight had been cancelled.", ["When we arrived, the flight had been cancelled.", "When we arrived, the flight was cancelled.", "When we arrived, the flight has been cancelled."], 0),
    listen("She hadn't made a reservation.", ["She hasn't made a reservation.", "She hadn't made a reservation.", "She didn't make a reservation."], 1),
  ],
}, "b1");
