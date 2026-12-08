/* Chương 5: Thói quen tốt cho sức khoẻ (câu điều kiện 〜と / 〜ば / 〜たら / 〜なら) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(5, {
  title: L("Thói quen tốt cho sức khoẻ", "Healthy habits"),
  cando: {
    vi: ["Nói \"nếu ... thì ...\" bằng 〜たら, 〜ば, 〜と, 〜なら", "Chia sẻ thói quen ăn ngủ, vận động của mình", "Hỏi và đưa lời khuyên về sức khoẻ"],
    en: ["I can say \"if ... then ...\" with 〜たら, 〜ば, 〜と, 〜なら", "I can talk about my eating, sleeping and exercise habits", "I can ask for and give health advice"],
  },
  vocab: {
    title: L("Từ vựng: sức khoẻ và thói quen", "Vocabulary: health and habits"),
    words: [
      W("習慣", "shūkan · しゅうかん", "thói quen", "毎朝、散歩する習慣があります。", "Mình có thói quen đi dạo mỗi sáng."),
      W("睡眠", "suimin · すいみん", "giấc ngủ", "睡眠は大切です。", "Giấc ngủ rất quan trọng."),
      W("運動", "undō · うんどう", "vận động, tập thể dục", "毎日、少し運動します。", "Mỗi ngày mình vận động một chút."),
      W("健康", "kenkō · けんこう", "sức khoẻ", "健康のために野菜を食べます。", "Mình ăn rau để giữ sức khoẻ."),
      W("栄養", "eiyō · えいよう", "dinh dưỡng", "野菜には栄養がたくさんあります。", "Rau có rất nhiều dinh dưỡng."),
      W("野菜", "yasai · やさい", "rau củ", "野菜をたくさん食べます。", "Mình ăn nhiều rau."),
      W("体", "karada · からだ", "cơ thể", "体を動かすと、気持ちがいいです。", "Vận động cơ thể thì thấy dễ chịu."),
      W("太ります", "futorimasu · ふとります", "béo lên, tăng cân", "たくさん食べると、太ります。", "Ăn nhiều thì sẽ béo lên."),
      W("痩せます", "yasemasu · やせます", "gầy đi, giảm cân", "運動したら、痩せました。", "Sau khi vận động, mình đã gầy đi."),
      W("疲れます", "tsukaremasu · つかれます", "mệt", "夜遅くまで起きていると、疲れます。", "Thức khuya thì sẽ mệt."),
      W("続けます", "tsuzukemasu · つづけます", "tiếp tục, duy trì", "毎日、運動を続けます。", "Mỗi ngày mình duy trì việc tập luyện."),
      W("治ります", "naorimasu · なおります", "khỏi (bệnh)", "ゆっくり休めば、風邪は治ります。", "Nếu nghỉ ngơi đầy đủ thì cảm sẽ khỏi."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜と / 〜ば / 〜たら / 〜なら", "Grammar: 〜と / 〜ば / 〜たら / 〜なら"),
    body: {
      point: L("Bốn cách nói \"nếu ... thì ...\"", "Four ways to say \"if ... then ...\""),
      rule: L(
        "〜と: kết quả tự nhiên, thói quen (春になると、暖かくなります). 〜ば: điều kiện (早く寝れば、疲れません; 安ければ、買います). " +
        "〜たら: dạng た + ら, \"nếu / sau khi xong\", dùng được cả với lời khuyên, nhờ vả (熱があったら、病院へ行ってください). " +
        "〜なら: \"nếu đúng là vậy\", nhận tình huống người kia nói rồi khuyên (疲れているなら、休んでください). Câu sau 〜と không dùng ý muốn hay nhờ vả.",
        "〜と: natural result or habit (春になると、暖かくなります). 〜ば: condition (早く寝れば、疲れません; 安ければ、買います). " +
        "〜たら: た-form + ら, \"if / once done\", works with advice and requests (熱があったら、病院へ行ってください). " +
        "〜なら: \"if that is the case\", takes what the other person said and gives advice (疲れているなら、休んでください). After 〜と you cannot use will or requests."
      ),
      examples: [
        E("毎日運動すると、元気になります。", "Nếu vận động mỗi ngày thì sẽ khoẻ ra."),
        E("早く寝れば、疲れません。", "Nếu đi ngủ sớm thì sẽ không mệt."),
        E("熱があったら、病院へ行ってください。", "Nếu bị sốt thì hãy đến bệnh viện."),
        E("薬を飲んだら、すぐ寝ます。", "Uống thuốc xong là mình đi ngủ ngay."),
        E("疲れているなら、今日は休んでください。", "Nếu bạn mệt thì hôm nay hãy nghỉ ngơi."),
        E("野菜をたくさん食べれば、健康になります。", "Nếu ăn nhiều rau thì sẽ khoẻ mạnh."),
      ],
      quiz: [
        fill("春になる___、暖かくなります。", "と", ["と", "ば", "なら"], ["Kết quả tự nhiên: 〜と.", "A natural result: 〜と."]),
        fill("安けれ___、買います。", "ば", ["ば", "と", "たら"], ["Tính từ い: 安い→安ければ.", "い-adjective: 安い→安ければ."]),
        mc(["Dạng 〜たら của 飲む là gì?", "What is the 〜たら form of 飲む?"], ["飲んだら", "飲みたら", "飲むたら"], 0),
        order(["早く", "寝れば", "元気に", "なります。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: ở phòng y tế trường", "Listening: in the school nurse's office"),
    body: {
      dialog: [
        D("A", "最近、疲れていますか。", "Dạo này em có hay mệt không?"),
        D("B", "はい。夜、なかなか寝られません。", "Có ạ. Buổi tối em mãi không ngủ được."),
        D("A", "寝る前にスマホを見ると、眠れなくなりますよ。", "Nếu xem điện thoại trước khi ngủ thì sẽ khó ngủ đấy."),
        D("B", "そうですか。どうすればいいですか。", "Vậy ạ. Em nên làm thế nào?"),
        D("A", "十時にスマホを切れば、よく眠れます。運動を続けるのもいいですよ。", "Nếu tắt điện thoại lúc 10 giờ thì sẽ ngủ ngon. Duy trì tập thể dục cũng tốt đấy."),
        D("B", "運動したら、もっと疲れませんか。", "Nếu vận động thì em có mệt hơn không ạ?"),
        D("A", "少し疲れますが、毎日続ければ、元気になります。", "Sẽ mệt một chút, nhưng nếu duy trì mỗi ngày thì sẽ khoẻ lên."),
        D("B", "わかりました。今日から習慣にします。", "Em hiểu rồi ạ. Từ hôm nay em sẽ biến nó thành thói quen."),
      ],
      quiz: [
        mc(["Bạn học sinh gặp vấn đề gì?", "What is the student's problem?"], ["Bị đau bụng", "Khó ngủ vào buổi tối", "Không muốn ăn"], 1),
        mc(["Cô khuyên tắt điện thoại lúc mấy giờ?", "At what time does the nurse suggest turning off the phone?"], ["9 giờ", "10 giờ", "11 giờ"], 1),
        listen("寝る前にスマホを見ると、眠れなくなります。", ["寝る前にスマホを見ると、眠れなくなります。", "寝る前にスマホを見れば、よく眠れます。", "寝る前に運動すると、元気になります。"], 0),
        mc(["Cuối cùng học sinh quyết định làm gì?", "What does the student decide in the end?"], ["Nghỉ học", "Biến nó thành thói quen từ hôm nay", "Đi bệnh viện"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: lời khuyên sức khoẻ", "Talk to the AI teacher: health advice"),
    body: {
      goal: L("Kể về thói quen của em và xin lời khuyên về sức khoẻ, dùng 〜たら, 〜ば, 〜と.", "Describe your habits and ask for health advice, using 〜たら, 〜ば, 〜と."),
      mustUse: ["たら", "れば", "すると", "けんこう"],
      opener: { t: "こんにちは。最近、よく眠れますか。何か困っていることがありますか。", vi: "Xin chào. Dạo này em ngủ có ngon không? Em có gặp khó khăn gì không?" },
      persona: "buddy",
      sit: "doctor",
      rubric: R(["Dùng đúng câu điều kiện (〜たら, 〜ば, 〜と)", "Uses conditionals correctly (〜たら, 〜ば, 〜と)"], ["Nói rõ thói quen và lời khuyên", "States habits and advice clearly"], ["Nói rõ, trôi chảy", "Clear and fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: lời khuyên cho bạn", "Task: advice for a friend"),
    body: {
      kind: "write",
      prompt: L("Bạn của em hay mệt. Viết 3 đến 4 câu khuyên bạn, dùng ít nhất hai kiểu 〜ば / 〜たら / 〜と / 〜なら.", "Your friend is often tired. Write 3 to 4 sentences of advice, using at least two of 〜ば / 〜たら / 〜と / 〜なら."),
      model: { t: "早く寝れば、元気になりますよ。疲れているなら、今日は休んでください。毎日運動を続けると、体も強くなります。", vi: "Nếu đi ngủ sớm thì bạn sẽ khoẻ lên đó. Nếu bạn mệt thì hôm nay hãy nghỉ ngơi. Nếu duy trì tập thể dục mỗi ngày thì cơ thể cũng sẽ khoẻ hơn." },
      rubric: R(["Dùng ít nhất hai kiểu điều kiện khác nhau", "Uses at least two different conditionals"], ["Chia đúng dạng 〜ば / 〜たら", "Forms 〜ば / 〜たら correctly"], ["Lời khuyên rõ ràng, tự nhiên", "Clear, natural advice"]),
    },
  },
  test: [
    mc(["\"習慣\" nghĩa là gì?", "What does 習慣 mean?"], ["Thói quen", "Dinh dưỡng", "Giấc ngủ"], 0),
    mc(["\"太ります\" nghĩa là gì?", "What does 太ります mean?"], ["Gầy đi", "Béo lên", "Khỏi bệnh"], 1),
    mc(["\"続けます\" nghĩa là gì?", "What does 続けます mean?"], ["Mệt", "Bắt đầu", "Duy trì, tiếp tục"], 2),
    mc(["Dạng 〜ば của 行く là gì?", "What is the 〜ば form of 行く?"], ["行けば", "行くば", "行きば"], 0),
    mc(["Dạng 〜ば của 食べる là gì?", "What is the 〜ば form of 食べる?"], ["食べれ", "食べれば", "食べるば"], 1),
    fill("熱があっ___、病院へ行ってください。", "たら", ["たら", "れば", "なら"]),
    fill("毎日走る___、元気になります。", "と", ["と", "たら", "なら"]),
    fill("眠い___、早く寝てください。", "なら", ["なら", "と", "ながら"], ["なら: nhận lời người khác rồi khuyên.", "なら: take what was said and advise."]),
    order(["野菜を", "食べれば", "健康に", "なります。"]),
    order(["熱が", "あったら", "病院へ", "行って", "ください。"]),
    listen("早く寝れば、疲れません。", ["早く寝れば、疲れません。", "早く寝ると、疲れます。", "早く寝たので、疲れません。"], 0),
    listen("春になると、暖かくなります。", ["春になると、暖かくなります。", "春になったら、暖かいです。", "夏になると、暑くなります。"], 0),
  ],
});
