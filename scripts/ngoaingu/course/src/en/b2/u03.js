/* Chương 3: Vấn đề toàn cầu (wish / if only) */
const { L, mc, fill, order, listen, unit } = require("../a1/h");
const RB = require("./rb");
module.exports = unit(3, {
  title: L("Vấn đề toàn cầu", "Global issues"),
  cando: {
    vi: ["Diễn đạt điều ước về hiện tại, quá khứ và tương lai", "Dùng wish và if only đúng thì", "Nói về các vấn đề như khí hậu, nghèo đói, nước sạch"],
    en: ["I can express wishes about the present, past and future", "I can use wish and if only with the correct tense", "I can talk about issues such as climate, poverty and clean water"],
  },
  vocab: {
    title: L("Từ vựng: vấn đề toàn cầu", "Vocabulary: global issues"),
    words: [
      { t: "poverty", vi: "sự nghèo đói", ipa: "ˈpɑvərti", ex: "Poverty affects millions of children.", exVi: "Nghèo đói ảnh hưởng đến hàng triệu trẻ em." },
      { t: "drought", vi: "hạn hán", ipa: "draʊt", ex: "The long drought destroyed the rice crops.", exVi: "Đợt hạn hán kéo dài đã phá hủy mùa lúa." },
      { t: "emission", vi: "khí thải", ipa: "ɪˈmɪʃən", ex: "Car emissions pollute the air in big cities.", exVi: "Khí thải xe hơi làm ô nhiễm không khí ở các thành phố lớn." },
      { t: "refugee", vi: "người tị nạn", ipa: "ˌrɛfjuˈdʒi", ex: "Thousands of refugees crossed the border.", exVi: "Hàng nghìn người tị nạn đã băng qua biên giới." },
      { t: "shortage", vi: "sự thiếu hụt", ipa: "ˈʃɔrtɪdʒ", ex: "There is a shortage of clean water here.", exVi: "Ở đây đang thiếu nước sạch." },
      { t: "deforestation", vi: "nạn phá rừng", ipa: "diˌfɔrəˈsteɪʃən", ex: "Deforestation destroys the homes of many animals.", exVi: "Nạn phá rừng hủy hoại nơi ở của nhiều loài vật." },
      { t: "inequality", vi: "sự bất bình đẳng", ipa: "ˌɪnɪˈkwɑləti", ex: "Inequality between rich and poor is growing.", exVi: "Sự bất bình đẳng giữa người giàu và người nghèo đang tăng." },
      { t: "sustainable", vi: "bền vững", ipa: "səˈsteɪnəbəl", ex: "We need a sustainable way to farm.", exVi: "Chúng ta cần một cách làm nông bền vững." },
      { t: "famine", vi: "nạn đói", ipa: "ˈfæmɪn", ex: "The famine forced many families to leave their homes.", exVi: "Nạn đói buộc nhiều gia đình rời bỏ nhà cửa." },
      { t: "campaign", vi: "chiến dịch", ipa: "kæmˈpeɪn", ex: "The campaign to plant trees started in spring.", exVi: "Chiến dịch trồng cây bắt đầu vào mùa xuân." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: wish và if only", "Grammar: wish and if only"),
    body: {
      point: L("Nói điều ước và sự tiếc nuối về hiện tại, quá khứ và tương lai", "Expressing wishes and regrets about the present, past and future"),
      rule: L(
        "Ước ở hiện tại (điều không đúng): wish/if only + quá khứ đơn (I wish I had more time; dùng were cho mọi ngôi: I wish I were taller). " +
        "Tiếc nuối về quá khứ: wish/if only + quá khứ hoàn thành (I wish I had listened). " +
        "Phàn nàn về điều gây khó chịu hoặc mong thay đổi trong tương lai: wish + would (I wish it would stop raining; I wish people would recycle). " +
        "Không dùng would khi chủ ngữ của wish và của would là cùng một người. If only mạnh hơn wish.",
        "Wish about the present (not true now): wish/if only + past simple (I wish I had more time; use were for all persons: I wish I were taller). " +
        "Regret about the past: wish/if only + past perfect (I wish I had listened). " +
        "Complaint about something annoying or a hoped-for change: wish + would (I wish it would stop raining; I wish people would recycle). " +
        "Do not use would when the subject of wish and of would is the same person. If only is stronger than wish."
      ),
      examples: [
        { t: "I wish I had more time to volunteer.", vi: "Mình ước mình có nhiều thời gian hơn để làm tình nguyện." },
        { t: "If only the government were doing more.", vi: "Giá mà chính phủ đang làm nhiều hơn." },
        { t: "I wish we had protected the forest earlier.", vi: "Mình ước chúng ta đã bảo vệ khu rừng sớm hơn." },
        { t: "She wishes she hadn't wasted so much water.", vi: "Cô ấy ước mình đã không lãng phí nhiều nước như vậy." },
        { t: "I wish people would stop throwing plastic into the sea.", vi: "Mình ước mọi người ngừng vứt nhựa xuống biển." },
        { t: "If only I could help every family in need.", vi: "Giá mà mình có thể giúp mọi gia đình đang cần." },
      ],
      quiz: [
        fill("I wish I ___ richer, so I could donate more. (be)", "were", ["Với wish ở hiện tại dùng were.", "With a present wish use were."]),
        fill("She wishes she ___ studied geography. (have)", "had", ["Tiếc về quá khứ dùng had + V3.", "A past regret uses had + past participle."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I wish it would rain tomorrow.", "I wish it rains tomorrow.", "I wish it rained tomorrow yesterday."], 0, ["Mong thay đổi trong tương lai dùng wish + would.", "A hoped-for change uses wish + would."]),
        order(["If", "only", "we", "had", "planted", "more", "trees."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nói về một vấn đề của thế giới", "Listening: discussing a world problem"),
    body: {
      dialog: [
        { who: "A", t: "Did you see the news about the drought?", vi: "Bạn có xem tin về đợt hạn hán không?" },
        { who: "B", t: "Yes. I wish people would take climate change more seriously.", vi: "Có. Mình ước mọi người coi biến đổi khí hậu nghiêm túc hơn." },
        { who: "A", t: "There is a shortage of water in many villages now.", vi: "Giờ nhiều ngôi làng đang thiếu nước." },
        { who: "B", t: "If only we had built more wells years ago.", vi: "Giá mà chúng ta đã xây thêm nhiều giếng từ nhiều năm trước." },
        { who: "A", t: "Our school has started a campaign to donate bottled water.", vi: "Trường mình đã bắt đầu chiến dịch quyên góp nước đóng chai." },
        { who: "B", t: "That's a good start. I wish I could do more.", vi: "Đó là một khởi đầu tốt. Mình ước mình có thể làm nhiều hơn." },
        { who: "A", t: "You can help. We need volunteers on Saturday.", vi: "Bạn có thể giúp. Chúng mình cần tình nguyện viên vào thứ Bảy." },
        { who: "B", t: "Count me in. I wish I had joined earlier!", vi: "Tính mình vào nhé. Giá mà mình đã tham gia sớm hơn!" },
      ],
      quiz: [
        mc(["Họ nói về vấn đề gì?", "What problem are they talking about?"], ["A drought", "A flood", "A fire"], 0),
        mc(["Trường của bạn A đang làm gì?", "What is A's school doing?"], ["Collecting bottled water", "Planting trees", "Selling food"], 0),
        mc(["B quyết định làm gì?", "What does B decide to do?"], ["Join as a volunteer", "Stay at home", "Write a letter"], 0),
        listen("I wish people would take climate change more seriously.", ["I wish people take climate change more seriously.", "I wish people would take climate change more seriously.", "I wish people took climate change more seriously yesterday."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: điều bạn ước cho thế giới", "Talk to the AI teacher: what you wish for the world"),
    body: {
      goal: L("Nói về một vấn đề toàn cầu bạn quan tâm, điều bạn ước thay đổi và điều bạn tiếc đã không làm.", "Talk about a global issue you care about, what you wish would change and what you regret not doing."),
      mustUse: ["I wish", "If only", "I wish people would", "I wish I had", "a sustainable"],
      opener: { t: "Hello! Which global problem worries you most? What do you wish would change?", vi: "Xin chào! Vấn đề toàn cầu nào làm bạn lo nhất? Bạn ước điều gì sẽ thay đổi?" },
      persona: "new-friend",
      sit: "neighbor",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết điều bạn ước", "Task: write your wishes"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu với wish hoặc if only về một vấn đề của thế giới hoặc của khu phố bạn.", "Write 4 to 5 sentences with wish or if only about a problem in the world or in your neighbourhood."),
      model: { t: "I wish people would use less plastic. If only our river were cleaner, we could swim in it. I wish I had joined the cleaning campaign last year. I wish I were able to donate more money. If only every city had a sustainable bus system.", vi: "Mình ước mọi người dùng ít nhựa hơn. Giá mà con sông của chúng mình sạch hơn, chúng mình đã có thể bơi ở đó. Mình ước mình đã tham gia chiến dịch dọn dẹp năm ngoái. Mình ước mình có thể quyên góp nhiều tiền hơn. Giá mà thành phố nào cũng có hệ thống xe buýt bền vững." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Hạn hán\" tiếng Anh là gì?", "Which word means \"hạn hán\"?"], ["Drought", "Shortage", "Campaign"], 0),
    mc(["\"Bền vững\" tiếng Anh là gì?", "What is \"bền vững\" in English?"], ["Renewable", "Sustainable", "Innovative"], 1),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["I wish I knew the answer now.", "I wish I know the answer now.", "I wish I would know the answer now."], 0),
    mc(["Chọn câu đúng.", "Choose the correct sentence."], ["If only I would have gone yesterday.", "If only I went yesterday.", "If only I had gone yesterday."], 2, ["Tiếc về quá khứ dùng had + V3.", "A past regret uses had + past participle."]),
    fill("I wish it ___ stop raining. (would)", "would"),
    fill("She wishes she ___ taller. (be)", "were"),
    fill("If only we ___ listened to the warning. (have)", "had"),
    fill("I wish I ___ more money to donate. (have)", "had"),
    order(["I", "wish", "people", "would", "recycle", "more."]),
    order(["If", "only", "I", "had", "more", "time."]),
    listen("I wish I had joined the campaign earlier.", ["I wish I join the campaign earlier.", "I wish I had joined the campaign earlier.", "I wish I would join the campaign earlier."], 1),
    listen("There is a serious shortage of clean water.", ["There is a serious shortage of clean water.", "There was a serious shortage of dirty water.", "There is a serious shortage of cold water."], 0),
  ],
}, "b2");
