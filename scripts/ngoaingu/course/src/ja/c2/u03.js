/* Chương 3: Đọc xã luận báo chí (〜にほかならない / 〜を余儀なくされる / 〜をよそに) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(3, {
  title: L("Đọc xã luận báo chí", "Reading newspaper editorials"),
  cando: {
    vi: ["Nắm lập luận chính của một bài xã luận", "Dùng 〜にほかならない để khẳng định bản chất sự việc", "Dùng 〜を余儀なくされる và 〜をよそに khi bình luận thời sự"],
    en: ["I can follow the main argument of an editorial", "I can use 〜にほかならない to assert the essence of a matter", "I can use 〜を余儀なくされる and 〜をよそに when commenting on current affairs"],
  },
  vocab: {
    title: L("Từ vựng: xã luận và thời sự", "Vocabulary: editorials and current affairs"),
    words: [
      W("社説", "shasetsu · しゃせつ", "xã luận", "新聞の社説を毎朝読んでいる。", "Mỗi sáng tôi đọc xã luận của báo."),
      W("主張", "shuchō · しゅちょう", "chủ trương, lập luận", "筆者の主張は明確だ。", "Lập luận của tác giả rất rõ ràng."),
      W("課題", "kadai · かだい", "vấn đề cần giải quyết", "少子化は深刻な課題である。", "Tỷ lệ sinh thấp là một vấn đề nghiêm trọng."),
      W("懸念", "kenen · けねん", "mối lo ngại", "経済への影響が懸念される。", "Người ta lo ngại về ảnh hưởng đến kinh tế."),
      W("是正", "zesei · ぜせい", "điều chỉnh cho đúng", "格差の是正が急がれる。", "Việc điều chỉnh khoảng cách giàu nghèo là việc cấp bách."),
      W("財政", "zaisei · ざいせい", "tài chính nhà nước", "財政の健全化が求められている。", "Người ta đòi hỏi làm lành mạnh tài chính nhà nước."),
      W("議論", "giron · ぎろん", "tranh luận, thảo luận", "国会で活発な議論が行われた。", "Quốc hội đã có cuộc thảo luận sôi nổi."),
      W("反発", "hanpatsu · はんぱつ", "phản ứng, phản đối", "新制度に国民の反発が強まった。", "Sự phản đối của người dân với chế độ mới ngày càng mạnh."),
      W("影響", "eikyō · えいきょう", "ảnh hưởng", "円安は物価に影響を及ぼす。", "Đồng yên yếu ảnh hưởng đến vật giá."),
      W("危機感", "kikikan · ききかん", "cảm giác nguy cơ", "政府の危機感の欠如が問題だ。", "Việc chính phủ thiếu cảm giác nguy cơ là vấn đề."),
      W("提言", "teigen · ていげん", "kiến nghị", "専門家が改革を提言した。", "Chuyên gia đã kiến nghị cải cách."),
      W("抜本的", "bappon-teki · ばっぽんてき", "mang tính căn bản", "抜本的な見直しが不可欠だ。", "Việc xem xét lại một cách căn bản là không thể thiếu."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜にほかならない / 〜を余儀なくされる / 〜をよそに", "Grammar: 〜にほかならない / 〜を余儀なくされる / 〜をよそに"),
    body: {
      point: L("Khẳng định bản chất, bị buộc phải làm, và bất chấp", "Assert the essence, be forced to do, and in disregard of"),
      rule: L(
        "N + にほかならない = \"chính là N, không gì khác ngoài N\" (khẳng định mạnh về nguyên nhân/bản chất): 成功は努力の結果にほかならない. " +
        "N + を余儀なくされる = \"bị buộc phải N (do hoàn cảnh)\": 工場は閉鎖を余儀なくされた. Chủ ngữ là bên chịu tác động, không phải người ép. " +
        "N + をよそに = \"bất chấp, mặc kệ N (lo lắng, phản đối, kỳ vọng…)\": 周囲の反対をよそに、計画を進めた. Thường đi với từ chỉ cảm xúc/ý kiến của người khác.",
        "N + にほかならない = \"is none other than N\" (strong assertion of cause or essence): 成功は努力の結果にほかならない. " +
        "N + を余儀なくされる = \"be forced to N (by circumstances)\": 工場は閉鎖を余儀なくされた. The subject is the one affected. " +
        "N + をよそに = \"in disregard of N (worries, opposition, expectations…)\": 周囲の反対をよそに、計画を進めた. Usually with others' feelings or opinions."
      ),
      examples: [
        E("この問題の原因は、政府の対応の遅れにほかならない。", "Nguyên nhân của vấn đề này chính là sự chậm trễ trong ứng phó của chính phủ."),
        E("事実を隠すことは、国民への裏切りにほかならない。", "Che giấu sự thật chính là phản bội người dân."),
        E("売り上げの減少により、店は閉店を余儀なくされた。", "Do doanh thu giảm, cửa hàng buộc phải đóng cửa."),
        E("台風の影響で、多くの住民が避難を余儀なくされた。", "Do ảnh hưởng của bão, nhiều cư dân buộc phải đi sơ tán."),
        E("市民の懸念をよそに、工事は進められた。", "Bất chấp mối lo ngại của người dân, công trình vẫn được tiến hành."),
        E("専門家の警告をよそに、政府は対策を先送りした。", "Bất chấp cảnh báo của chuyên gia, chính phủ vẫn trì hoãn đối sách."),
      ],
      quiz: [
        fill("成功は努力の結果に___ならない。", "ほか", ["ほか", "よそ", "もと"], ["Cố định: 〜にほかならない.", "Fixed: 〜にほかならない."]),
        mc(["\"閉店を余儀なくされた\" nghĩa là gì?", "What does 閉店を余儀なくされた mean?"], ["Buộc phải đóng cửa", "Chủ động đóng cửa", "Muốn đóng cửa"], 0),
        order(["市民の", "反対を", "よそに、", "工事は始まった。"]),
        mc(["Câu nào đúng ngữ pháp?", "Which sentence is grammatical?"], ["周囲の期待をよそに、彼は辞めた。", "周囲の期待をよそに、彼は嬉しかった。", "周囲の期待をよそから、彼は辞めた。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: bình luận về xã luận", "Listening: discussing an editorial"),
    body: {
      dialog: [
        D("A", "今朝の社説、読みましたか。少子化についてでしたが。", "Sáng nay anh đọc xã luận chưa? Bài về tỷ lệ sinh thấp."),
        D("B", "ええ。政府の対応の遅れが問題だと主張していましたね。", "Có. Bài lập luận rằng sự chậm trễ trong ứng phó của chính phủ là vấn đề."),
        D("A", "専門家の警告をよそに、対策が先送りされてきたそうです。", "Nghe nói bất chấp cảnh báo của chuyên gia, đối sách bị trì hoãn mãi."),
        D("B", "その結果、地方の学校は閉校を余儀なくされています。", "Kết quả là các trường ở địa phương buộc phải đóng cửa."),
        D("A", "筆者は、抜本的な改革が必要だと提言していました。", "Tác giả kiến nghị cần cải cách căn bản."),
        D("B", "財政の問題もありますが、これは国の未来への投資にほかなりません。", "Cũng có vấn đề tài chính, nhưng đây chính là đầu tư cho tương lai đất nước."),
        D("A", "同感です。ただ、国民の反発も懸念されますね。", "Tôi đồng tình. Có điều cũng lo ngại sự phản đối của người dân."),
        D("B", "だからこそ、丁寧な議論が欠かせないのです。", "Chính vì thế mà việc thảo luận kỹ lưỡng là không thể thiếu."),
      ],
      quiz: [
        mc(["Xã luận bàn về chủ đề gì?", "What was the editorial about?"], ["Tỷ lệ sinh thấp", "Giá xăng", "Bóng đá"], 0),
        mc(["Điều gì xảy ra với trường ở địa phương?", "What is happening to rural schools?"], ["Buộc phải đóng cửa", "Được mở thêm", "Được sáp nhập tự nguyện"], 0),
        listen("専門家の警告をよそに、対策が先送りされてきた。", ["専門家の警告をよそに、対策が先送りされてきた。", "専門家の警告を受けて、対策が前倒しされてきた。", "専門家の警告をよそに、対策が実施されてきた。"], 0),
        mc(["B coi cải cách là gì?", "What does B call the reform?"], ["Đầu tư cho tương lai", "Gánh nặng", "Việc không cần thiết"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bình luận thời sự", "Talk to the AI teacher: commenting on the news"),
    body: {
      goal: L("Nêu ý kiến về một vấn đề xã hội, dùng 〜にほかならない, 〜を余儀なくされる và 〜をよそに.", "Give an opinion on a social issue using 〜にほかならない, 〜を余儀なくされる and 〜をよそに."),
      mustUse: ["にほかならない", "を余儀なくされ", "をよそに", "ていげん"],
      opener: { t: "最近のニュースで、気になった社会問題はありますか。", vi: "Trong tin tức gần đây, bạn có để ý vấn đề xã hội nào không?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng ba mẫu ngữ pháp", "Uses the three grammar patterns correctly"], ["Lập luận có nguyên nhân và kiến nghị", "Argument with cause and proposal"], ["Văn phong báo chí, rõ ràng", "Clear, journalistic style"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn xã luận ngắn", "Task: write a short editorial paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu như một đoạn xã luận về một vấn đề xã hội, dùng 〜にほかならない, 〜を余儀なくされる và 〜をよそに, kết bằng kiến nghị.", "Write 4 to 5 sentences like an editorial about a social issue, using 〜にほかならない, 〜を余儀なくされる and 〜をよそに, ending with a proposal."),
      model: { t: "地方の人口減少は深刻である。専門家の警告をよそに、対策は先送りされてきた。その結果、多くの学校が閉校を余儀なくされている。これは政治の責任にほかならない。今こそ、抜本的な改革を提言したい。", vi: "Dân số suy giảm ở địa phương rất nghiêm trọng. Bất chấp cảnh báo của chuyên gia, đối sách bị trì hoãn. Kết quả là nhiều trường buộc phải đóng cửa. Đây chính là trách nhiệm của chính trị. Giờ là lúc chúng tôi muốn kiến nghị cải cách căn bản." },
      rubric: R(["Dùng đúng ba mẫu ngữ pháp", "Uses all three patterns correctly"], ["Có lập luận và kiến nghị", "Has an argument and a proposal"], ["Văn phong xã luận", "Editorial tone"]),
    },
  },
  test: [
    mc(["\"懸念\" nghĩa là gì?", "What does 懸念 mean?"], ["Mối lo ngại", "Sự kỳ vọng", "Lời hứa"], 0),
    mc(["\"是正\" nghĩa là gì?", "What does 是正 mean?"], ["Điều chỉnh cho đúng", "Phá hỏng", "Bỏ qua"], 0),
    mc(["\"抜本的\" nghĩa là gì?", "What does 抜本的 mean?"], ["Mang tính căn bản", "Tạm thời", "Nhỏ lẻ"], 0),
    mc(["\"提言\" nghĩa là gì?", "What does 提言 mean?"], ["Kiến nghị", "Từ chối", "Chỉ trích"], 0),
    fill("原因は遅れ___ほかならない。", "に", ["に", "を", "は"]),
    fill("店は閉店を余儀なく___た。", "され", ["され", "し", "させ"]),
    fill("反対を___に、計画は進んだ。", "よそ", ["よそ", "ほか", "うえ"]),
    fill("財政の___化が求められている。", "健全", ["健全", "完全", "安全"]),
    order(["これは", "責任に", "ほかならない。"]),
    order(["住民は", "避難を", "余儀なく", "された。"]),
    listen("格差の是正が急がれる。", ["格差の是正が急がれる。", "格差の拡大が急がれる。", "格差の是正が遅れる。"], 0),
    listen("国会で活発な議論が行われた。", ["国会で活発な議論が行われた。", "国会で活発な議論が避けられた。", "会社で活発な議論が行われた。"], 0),
  ],
});
