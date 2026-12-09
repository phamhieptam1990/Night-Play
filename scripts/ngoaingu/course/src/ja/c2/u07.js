/* Chương 7: Phương ngữ, văn nói và khác biệt thế hệ (〜じゃない / 〜ちゃう / 〜っぽい / 〜やん) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(7, {
  title: L("Phương ngữ, văn nói và khác biệt thế hệ", "Dialects, spoken Japanese and generational language"),
  cando: {
    vi: ["Nhận ra các dạng rút gọn của văn nói: 〜ちゃう, 〜じゃん, 〜っぽい", "Hiểu đại ý lời nói phương ngữ Kansai và phân biệt với tiếng chuẩn", "Chọn văn nói hay văn viết, kính ngữ hay thân mật cho đúng người, đúng hoàn cảnh"],
    en: ["I can recognise spoken contractions such as 〜ちゃう, 〜じゃん and 〜っぽい", "I can follow the gist of Kansai dialect and tell it from standard Japanese", "I can choose spoken or written, formal or casual style to suit the person and situation"],
  },
  vocab: {
    title: L("Từ vựng: phương ngữ và khác biệt thế hệ", "Vocabulary: dialects and generational differences"),
    words: [
      W("方言", "hōgen · ほうげん", "phương ngữ", "方言には、その土地の文化が表れている。", "Phương ngữ thể hiện văn hoá của vùng đất ấy."),
      W("標準語", "hyōjungo · ひょうじゅんご", "tiếng chuẩn", "上京してから標準語を話すようになった。", "Từ khi lên Tokyo, mình đã nói tiếng chuẩn."),
      W("若者言葉", "wakamono kotoba · わかものことば", "tiếng lóng giới trẻ", "若者言葉は次々と生まれては消えていく。", "Tiếng lóng giới trẻ liên tục sinh ra rồi biến mất."),
      W("世代間", "sedaikan · せだいかん", "giữa các thế hệ", "世代間のギャップを感じることがある。", "Đôi khi mình cảm thấy khoảng cách giữa các thế hệ."),
      W("省略", "shōryaku · しょうりゃく", "rút gọn, lược bỏ", "若者は言葉を省略して使うことが多い。", "Giới trẻ thường rút gọn từ ngữ khi dùng."),
      W("口語", "kōgo · こうご", "văn nói", "論文では口語を避けるべきだ。", "Trong luận văn nên tránh văn nói."),
      W("砕けた", "kudaketa · くだけた", "thân mật, suồng sã", "友人とは砕けた言い方で話す。", "Với bạn bè mình nói theo cách thân mật."),
      W("訛り", "namari · なまり", "giọng địa phương", "彼の話し方には東北の訛りがある。", "Cách nói của anh ấy có giọng Tohoku."),
      W("廃れる", "sutareru · すたれる", "lỗi thời, mai một", "古い言い回しは次第に廃れていく。", "Những cách nói cũ dần dần mai một."),
      W("定着する", "teichaku suru · ていちゃくする", "thành thông dụng, bám rễ", "新しい言葉が日常語として定着した。", "Từ mới đã trở thành từ thông dụng hằng ngày."),
      W("親しみ", "shitashimi · したしみ", "sự thân thiết", "方言を使うと、親しみが湧く。", "Dùng phương ngữ sẽ tạo cảm giác thân thiết."),
      W("使い分ける", "tsukaiwakeru · つかいわける", "dùng phân biệt", "場面によって言葉を使い分ける。", "Tuỳ hoàn cảnh mà dùng từ ngữ cho phù hợp."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜ちゃう / 〜じゃん / 〜っぽい và Kansai 〜へん・〜やん", "Grammar: 〜ちゃう / 〜じゃん / 〜っぽい and Kansai 〜へん / 〜やん"),
    body: {
      point: L("Nhận biết dạng rút gọn của văn nói và vài mẫu phương ngữ Kansai", "Spoken contractions and a few Kansai dialect patterns"),
      rule: L(
        "Văn nói rút gọn: 〜てしまう → 〜ちゃう (食べちゃった = lỡ ăn mất rồi), 〜ては → 〜ちゃ, 〜という → 〜って; 〜じゃない(か) → 〜じゃん (いいじゃん = được đấy chứ); 名詞/語幹 + っぽい = \"có vẻ, hơi giống\" (子どもっぽい). Kansai: だ → や (そうや), 〜ない → 〜へん (行かへん), 〜じゃないか → 〜やん, ありがとう → おおきに. " +
        "Những dạng này chỉ hợp khi nói chuyện thân mật; trong văn bản trang trọng hoặc với người trên phải dùng dạng đầy đủ.",
        "Spoken contractions: 〜てしまう → 〜ちゃう (食べちゃった = I ended up eating it), 〜ては → 〜ちゃ, 〜という → 〜って; 〜じゃない(か) → 〜じゃん (いいじゃん = that's good, isn't it); noun/stem + っぽい = \"-ish, like\" (子どもっぽい). Kansai: だ → や (そうや), 〜ない → 〜へん (行かへん), 〜じゃないか → 〜やん, ありがとう → おおきに. " +
        "These forms suit casual speech only; in formal writing or toward superiors use the full forms."
      ),
      examples: [
        E("財布を忘れちゃった。", "Mình lỡ quên ví mất rồi."),
        E("この映画、意外と面白いじゃん。", "Phim này hay hơn tưởng đấy chứ."),
        E("彼の言い方は、ちょっと子どもっぽい。", "Cách nói của anh ấy hơi trẻ con."),
        E("そんなん、知らへんよ。", "(Kansai) Chuyện đó thì tôi không biết đâu."),
        E("ええやん、それ。", "(Kansai) Hay đấy chứ, cái đó."),
        E("おおきに、また来るわ。", "(Kansai) Cảm ơn nhé, tôi sẽ lại đến."),
      ],
      quiz: [
        fill("宿題をやるのを忘れ___った。", "ちゃ", ["ちゃ", "てい", "ばか"], ["〜てしまった → 〜ちゃった.", "〜てしまった contracts to 〜ちゃった."]),
        mc(["Kansai: \"行かへん\" nghĩa là gì?", "In Kansai dialect, what does 行かへん mean?"], ["Không đi", "Sẽ đi", "Đã đi"], 0),
        order(["この店、", "意外と", "いいじゃん。"]),
        mc(["Với sếp trong cuộc họp, câu nào hợp?", "Which suits a meeting with your boss?"], ["忘れちゃいました。", "忘れてしまいました。", "忘れちゃった。"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: ông bà và cháu nói chuyện", "Listening: a grandparent and a grandchild"),
    body: {
      dialog: [
        D("A", "おばあちゃん、このお菓子、めっちゃおいしいじゃん。", "Bà ơi, cái bánh này ngon cực luôn."),
        D("B", "そうかい。おおきに。それにしても、あんたの言葉は、わからへんことが多いわ。", "Vậy à. Cảm ơn con. Nhưng lời của con nhiều chỗ bà chẳng hiểu."),
        D("A", "ごめん、若者言葉を使いすぎちゃった。ちゃんと言うね。とても美味しいです。", "Xin lỗi bà, cháu lỡ dùng tiếng lóng nhiều quá. Cháu nói cho tử tế nhé. Rất ngon ạ."),
        D("B", "ええよ、ええよ。私らの時代の言葉も、もう廃れてしもたしね。", "Không sao, không sao. Lời của thời bà cũng mai một mất rồi."),
        D("A", "でも、方言って、親しみが湧いていいと思う。", "Nhưng cháu thấy phương ngữ tạo cảm giác thân thiết, hay lắm."),
        D("B", "そうやろ。東京では標準語で話さなあかんけどな。", "Đúng không. Dù ở Tokyo thì phải nói tiếng chuẩn."),
        D("A", "場面によって使い分ければいいんだよ。", "Chỉ cần tuỳ hoàn cảnh mà dùng cho phù hợp thôi."),
        D("B", "賢いな、あんたは。", "Con khôn thật."),
      ],
      quiz: [
        mc(["Vì sao bà không hiểu A?", "Why does grandmother not understand A?"], ["A dùng nhiều tiếng lóng", "A nói quá nhỏ", "A nói tiếng nước ngoài"], 0),
        mc(["A sửa lại cách nói như thế nào?", "How does A correct the speech?"], ["Nói lịch sự đầy đủ", "Nói to hơn", "Nói bằng phương ngữ"], 0),
        listen("場面によって使い分ければいい。", ["場面によって使い分ければいい。", "場面に関係なく同じ言葉を使う。", "方言は使ってはいけない。"], 0),
        mc(["A nghĩ gì về phương ngữ?", "What does A think about dialect?"], ["Tạo cảm giác thân thiết", "Nên bỏ đi", "Khó học"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: khác biệt thế hệ trong lời nói", "Talk to the AI teacher: generational language differences"),
    body: {
      goal: L("Nói về khác biệt giữa văn nói thân mật và lời nói trang trọng, giữa các thế hệ; dùng 〜ちゃう, 〜っぽい và 〜使い分ける.", "Discuss differences between casual and formal speech and between generations, using 〜ちゃう, 〜っぽい and 使い分ける."),
      mustUse: ["ちゃう", "っぽい", "つかいわける", "ほうげん"],
      opener: { t: "世代によって言葉づかいが違うと感じたことはありますか。", vi: "Bạn đã từng cảm thấy cách dùng từ khác nhau giữa các thế hệ chưa?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng dạng rút gọn và biết khi nào không nên dùng", "Uses contractions correctly and knows when not to"], ["Nêu được ví dụ cụ thể về phương ngữ hoặc tiếng lóng", "Gives concrete examples of dialect or slang"], ["Tự nhiên, linh hoạt chuyển sắc thái", "Natural, switches register flexibly"]),
    },
  },
  task: {
    title: L("Bài tập: viết lại cho đúng sắc thái", "Task: rewrite for the right register"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: nêu một ví dụ giữa tiếng thân mật và tiếng trang trọng, nói về cách dùng từ của thế hệ trẻ và dùng 使い分ける.", "Say 4 to 5 sentences: give a casual versus formal example, talk about how younger people speak, and use 使い分ける."),
      model: { t: "若者は言葉を省略して、「忘れちゃった」のように話すことが多いです。でも、上司には「忘れてしまいました」と言います。場面によって言葉を使い分けることが大切だと思います。", vi: "Giới trẻ thường rút gọn như \"lỡ quên mất rồi\". Nhưng với sếp thì nói \"tôi đã quên mất\". Tôi nghĩ điều quan trọng là tuỳ hoàn cảnh mà dùng từ cho phù hợp." },
      rubric: R(["Có ví dụ thân mật/trang trọng", "Includes casual and formal examples"], ["Dùng 使い分ける, 〜ちゃう đúng", "Uses 使い分ける and 〜ちゃう correctly"], ["Rõ ràng, tự nhiên", "Clear and natural"]),
    },
  },
  test: [
    mc(["\"標準語\" nghĩa là gì?", "What does 標準語 mean?"], ["Tiếng chuẩn", "Phương ngữ", "Tiếng lóng"], 0),
    mc(["\"廃れる\" nghĩa là gì?", "What does 廃れる mean?"], ["Lỗi thời, mai một", "Phổ biến", "Bắt đầu"], 0),
    mc(["\"砕けた\" nghĩa là gì?", "What does 砕けた mean?"], ["Thân mật, suồng sã", "Lịch sự", "Nghiêm trang"], 0),
    mc(["\"〜ちゃった\" là dạng rút gọn của gì?", "What is 〜ちゃった a contraction of?"], ["〜てしまった", "〜ていた", "〜てから"], 0),
    fill("ありがとうを Kansai では___と言う。", "おおきに", ["おおきに", "どうも", "すんまへん"]),
    fill("場面によって言葉を___。", "使い分ける", ["使い分ける", "廃れる", "省略する"]),
    fill("彼は子ども___ところがある。", "っぽい", ["っぽい", "らしい", "げ"]),
    fill("新しい言葉が日常語として___した。", "定着", ["定着", "省略", "暗示"]),
    order(["方言を", "使うと", "親しみが", "湧く。"]),
    order(["場面によって", "言葉を", "使い分ける。"]),
    listen("財布を忘れちゃった。", ["財布を忘れちゃった。", "財布を忘れなかった。", "財布を買っちゃった。"], 0),
    listen("古い言い回しは次第に廃れていく。", ["古い言い回しは次第に廃れていく。", "古い言い回しが増えていく。", "新しい言い回しは廃れていく。"], 0),
  ],
});
