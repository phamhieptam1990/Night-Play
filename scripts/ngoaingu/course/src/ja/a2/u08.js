/* Chương 8: Quy tắc trong nhà (dạng từ điển, ない, ことができます, ないでください) */
const { L, mc, fill, order, listen, unit } = require("./j");
module.exports = unit(8, {
  title: L("Quy tắc trong nhà", "House rules"),
  cando: {
    vi: ["Gọi tên các phòng và đồ vật trong nhà", "Nói mình có thể làm gì bằng 〜ことができます", "Dặn đừng làm gì bằng 〜ないでください"],
    en: ["I can name rooms and things in a house", "I can say what I can do with 〜ことができます", "I can say what not to do with 〜ないでください"],
  },
  vocab: {
    title: L("Từ vựng: trong nhà", "Vocabulary: around the house"),
    words: [
      { t: "いえ", vi: "nhà", ipa: "ie · 家", ex: "ごごいえにかえります。", exVi: "Buổi chiều mình về nhà." },
      { t: "へや", vi: "căn phòng", ipa: "heya · 部屋", ex: "わたしのへやはちいさいです。", exVi: "Phòng của mình nhỏ." },
      { t: "げんかん", vi: "cửa vào, tiền sảnh", ipa: "genkan · 玄関", ex: "げんかんでくつをぬぎます。", exVi: "Mình cởi giày ở cửa vào." },
      { t: "だいどころ", vi: "nhà bếp", ipa: "daidokoro · 台所", ex: "だいどころでごはんをつくります。", exVi: "Mình nấu cơm ở nhà bếp." },
      { t: "くつ", vi: "giày", ipa: "kutsu · 靴", ex: "このくつはおおきいです。", exVi: "Đôi giày này to." },
      { t: "でんき", vi: "đèn điện, điện", ipa: "denki · 電気", ex: "へやのでんきはあかるいです。", exVi: "Đèn trong phòng sáng." },
      { t: "まど", vi: "cửa sổ", ipa: "mado · 窓", ex: "まどからそとをみます。", exVi: "Mình nhìn ra ngoài qua cửa sổ." },
      { t: "あけます", vi: "mở", ipa: "akemasu · 開けます", ex: "あさ、まどをあけます。", exVi: "Buổi sáng mình mở cửa sổ." },
      { t: "しめます", vi: "đóng", ipa: "shimemasu · 閉めます", ex: "ドアをしめます。", exVi: "Mình đóng cửa." },
      { t: "けします", vi: "tắt (đèn)", ipa: "keshimasu · 消します", ex: "よるはでんきをけします。", exVi: "Buổi tối mình tắt đèn." },
      { t: "ぬぎます", vi: "cởi (giày, áo)", ipa: "nugimasu · 脱ぎます", ex: "いえではくつをぬぎます。", exVi: "Ở nhà mình cởi giày." },
      { t: "しずか", vi: "yên tĩnh", ipa: "shizuka · 静か", ex: "よるのいえはしずかです。", exVi: "Buổi tối nhà yên tĩnh." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: dạng từ điển và dạng ない", "Grammar: dictionary form and ない-form"),
    body: {
      point: L("Dạng từ điển, ことができます và ないでください", "Dictionary form, ことができます and ないでください"),
      rule: L(
        "Dạng từ điển (dạng thường): nhóm 1 đổi đuôi い→う: かきます→かく, よみます→よむ, まちます→まつ, はなします→はなす; nhóm 2 bỏ ます thêm る: たべます→たべる; " +
        "します→する, きます→くる. Dạng ない: nhóm 1 đuôi u→a + ない: かく→かかない, のむ→のまない, はなす→はなさない; nhóm 2: たべる→たべない; する→しない, くる→こない. " +
        "Vる + ことができます = có thể ...: にほんごをはなすことができます。 Vない + でください = xin đừng ...: ここであそばないでください。",
        "Dictionary (plain) form: group 1 changes the final い-sound to う: かきます→かく, よみます→よむ, まちます→まつ, はなします→はなす; group 2 drops ます and adds る: たべます→たべる; " +
        "します→する, きます→くる. ない-form: group 1 changes the u-sound to a + ない: かく→かかない, のむ→のまない, はなす→はなさない; group 2: たべる→たべない; する→しない, くる→こない. " +
        "Vる + ことができます = can ...: にほんごをはなすことができます。 Vない + でください = please don't ...: ここであそばないでください。"
      ),
      examples: [
        { t: "にほんごをはなすことができます。", vi: "Mình có thể nói tiếng Nhật." },
        { t: "わたしはおよぐことができます。", vi: "Mình biết bơi." },
        { t: "じてんしゃにのることができます。", vi: "Mình có thể đi xe đạp." },
        { t: "ここでたべないでください。", vi: "Xin đừng ăn ở đây." },
        { t: "でんきをけさないでください。", vi: "Xin đừng tắt đèn." },
        { t: "ここであそばないでください。", vi: "Xin đừng chơi ở đây." },
      ],
      quiz: [
        fill("にほんごをはなす___ができます。", "こと", ["こと", "もの", "ほう"], ["Vる + ことができます = có thể.", "Vる + ことができます = can."]),
        mc(["Dạng từ điển của のみます là gì?", "What is the dictionary form of のみます?"], ["のむ", "のみ", "のんで"], 0),
        mc(["Dạng ない của かく là gì?", "What is the ない-form of かく?"], ["かかない", "かくない", "かきない"], 0),
        order(["ここで", "あそばないで", "ください。"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: quy tắc ở nhà người quen", "Listening: rules at a host family's home"),
    body: {
      dialog: [
        { who: "A", t: "ここはわたしのいえです。ルールがあります。", vi: "Đây là nhà của cô. Ở đây có một số quy tắc." },
        { who: "B", t: "はい、おしえてください。", vi: "Vâng, cô chỉ cho cháu với ạ." },
        { who: "A", t: "げんかんでくつをぬいでください。", vi: "Hãy cởi giày ở cửa vào." },
        { who: "B", t: "わかりました。へやでたべてもいいですか。", vi: "Cháu hiểu rồi. Cháu ăn trong phòng được không ạ?" },
        { who: "A", t: "いいえ、へやでたべないでください。だいどころでたべてください。", vi: "Không, đừng ăn trong phòng. Hãy ăn ở nhà bếp." },
        { who: "B", t: "はい。よるはなんじまでテレビをみることができますか。", vi: "Vâng. Buổi tối cháu xem ti vi được đến mấy giờ ạ?" },
        { who: "A", t: "くじまでみることができます。そのあと、しずかにしてください。", vi: "Cháu xem được đến 9 giờ. Sau đó hãy giữ yên lặng." },
        { who: "B", t: "わかりました。", vi: "Cháu hiểu rồi ạ." },
      ],
      quiz: [
        mc(["Cởi giày ở đâu?", "Where do you take off your shoes?"], ["Ở cửa vào", "Ở nhà bếp", "Trong phòng"], 0),
        mc(["Ăn ở đâu?", "Where should you eat?"], ["Ở nhà bếp", "Trong phòng", "Ở cửa vào"], 0),
        mc(["Xem ti vi đến mấy giờ?", "Until what time can you watch TV?"], ["8 giờ", "9 giờ", "10 giờ"], 1),
        listen("へやでたべないでください。", ["へやでたべないでください。", "へやでたべてもいいですか。", "だいどころでたべてください。"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: quy tắc trong nhà", "Talk to the AI teacher: house rules"),
    body: {
      goal: L("Hỏi và nói về quy tắc trong nhà: điều có thể làm và điều đừng làm.", "Ask and talk about house rules: what you can do and what not to do."),
      mustUse: ["ないでください", "ことができます", "ぬいで", "しずか"],
      opener: { t: "ようこそ。わたしのいえにはルールがあります。げんかんでくつをぬいでください。", vi: "Chào mừng cháu. Nhà cô có vài quy tắc. Hãy cởi giày ở cửa vào." },
      persona: "new-friend",
      sit: "neighbor",
      rubric: [
        { k: "phrases", vi: "Dùng ことができます hoặc ないでください", en: "Uses ことができます or ないでください" },
        { k: "sentences", vi: "Chia dạng từ điển và dạng ない đúng", en: "Forms the dictionary and ない forms correctly" },
        { k: "fluency", vi: "Phát âm rõ và trôi chảy", en: "Clear pronunciation and fluency" },
      ],
    },
  },
  task: {
    title: L("Bài tập: viết quy tắc nhà em", "Task: write your house rules"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu bằng tiếng Nhật về quy tắc ở nhà em: một điều có thể làm, hai điều đừng làm.", "Write 3 to 4 sentences in Japanese about the rules at your home: one thing you can do and two things not to do."),
      model: { t: "くじまでテレビをみることができます。へやでたべないでください。よるはでんきをつけないでください。", vi: "Có thể xem ti vi đến 9 giờ. Đừng ăn trong phòng. Buổi tối đừng bật đèn." },
      rubric: [
        { k: "phrases", vi: "Dùng ことができます và ないでください", en: "Uses ことができます and ないでください" },
        { k: "sentences", vi: "Chia dạng ない đúng", en: "ない-forms are correct" },
        { k: "fluency", vi: "Câu rõ ràng, dễ hiểu", en: "Clear, easy to understand" },
      ],
    },
  },
  test: [
    mc(["\"だいどころ\" nghĩa là gì?", "What does だいどころ mean?"], ["Nhà bếp", "Cửa vào", "Cửa sổ"], 0),
    mc(["\"けします\" nghĩa là gì?", "What does けします mean?"], ["Mở", "Đóng", "Tắt"], 2),
    mc(["Dạng từ điển của たべます là gì?", "What is the dictionary form of たべます?"], ["たべる", "たべ", "たぶ"], 0),
    mc(["Dạng ない của たべる là gì?", "What is the ない-form of たべる?"], ["たべらない", "たべない", "たべなる"], 1),
    fill("およぐ___ができます。", "こと", ["こと", "もの", "ほど"]),
    fill("ここでたべ___でください。", "ない", ["ない", "ます", "た"]),
    fill("でんきをけさ___でください。", "ない", ["ない", "ます", "て"]),
    fill("げんかんでくつを___ください。", "ぬいで", ["ぬいで", "ぬぎて", "ぬって"]),
    order(["ここで", "たべないで", "ください。"]),
    order(["にほんごを", "はなす", "ことが", "できます。"]),
    listen("まどをあけてください。", ["まどをあけてください。", "まどをしめてください。", "ドアをあけてください。"], 0),
    listen("よるはしずかにしてください。", ["よるはしずかにしてください。", "あさはしずかにしてください。", "よるはでんきをけしてください。"], 0),
  ],
});
