/* Chương 8: Thảo luận và viết bài nêu ý kiến (văn viết である体, 〜ものの) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(8, {
  title: L("Thảo luận và viết bài nêu ý kiến", "Debates and opinion essays"),
  cando: {
    vi: ["Viết bằng thể văn viết である (thay cho です/ます)", "Nêu lập trường, căn cứ, phản biện và kết luận", "Nói \"tuy… nhưng…\" bằng 〜ものの"],
    en: ["I can write in the written である style (instead of です/ます)", "I can state a position, evidence, a counter-argument and a conclusion", "I can say \"although… yet…\" with 〜ものの"],
  },
  vocab: {
    title: L("Từ vựng: tranh luận và viết luận", "Vocabulary: debate and essays"),
    words: [
      W("主張", "shuchō · しゅちょう", "chủ trương, quan điểm", "彼の主張は分かりやすいです。", "Quan điểm của bạn ấy rất dễ hiểu."),
      W("根拠", "konkyo · こんきょ", "căn cứ", "意見には根拠が必要です。", "Ý kiến cần có căn cứ."),
      W("賛成", "sansei · さんせい", "tán thành", "私はその案に賛成です。", "Mình tán thành đề xuất đó."),
      W("反対", "hantai · はんたい", "phản đối", "多くの人が計画に反対しました。", "Nhiều người đã phản đối kế hoạch."),
      W("結論", "ketsuron · けつろん", "kết luận", "最後に結論を書きます。", "Cuối bài mình viết kết luận."),
      W("利点", "riten · りてん", "ưu điểm", "この方法には三つの利点があります。", "Phương pháp này có ba ưu điểm."),
      W("欠点", "ketten · けってん", "khuyết điểm", "どんな案にも欠点はあります。", "Phương án nào cũng có khuyết điểm."),
      W("課題", "kadai · かだい", "vấn đề cần giải quyết, bài tập lớn", "解決すべき課題が残っています。", "Vẫn còn những vấn đề cần giải quyết."),
      W("対策", "taisaku · たいさく", "biện pháp đối phó", "早めに対策を考えるべきです。", "Nên nghĩ biện pháp đối phó sớm."),
      W("議論", "giron · ぎろん", "thảo luận, tranh luận", "クラスで活発に議論しました。", "Cả lớp đã thảo luận sôi nổi."),
      W("反論", "hanron · はんろん", "phản biện", "相手の意見に反論します。", "Mình phản biện ý kiến của đối phương."),
      W("立場", "tachiba · たちば", "lập trường, vị thế", "私の立場をはっきり説明します。", "Mình sẽ giải thích rõ lập trường của mình."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: văn viết である, 〜ものの", "Grammar: written である style, 〜ものの"),
    body: {
      point: L("Viết bài luận bằng である; nhượng bộ bằng 〜ものの", "Write essays with である; concede with 〜ものの"),
      rule: L(
        "Văn viết (論文, 意見文) dùng thể thường kiểu である, không dùng です/ます: 〜です→〜である, 〜でした→〜であった, 〜ではありません→〜ではない, 〜でしょう→〜だろう, 〜と思います→〜と考える/〜と思われる. Tránh viết tắt như ちゃう, だよね và \"でも\" ở đầu câu (dùng しかし). " +
        "V/A thể thường + ものの = \"tuy… nhưng…\" (thừa nhận điều A nhưng kết quả lại không như mong đợi): 買ったものの、使っていない. Danh từ/tính từ な: 有名であるものの / 有名なものの. Sau ものの thường là sự việc không như kỳ vọng, không dùng với mệnh lệnh.",
        "Written texts (essays) use the plain である style rather than です/ます: 〜です→〜である, 〜でした→〜であった, 〜ではありません→〜ではない, 〜でしょう→〜だろう, 〜と思います→〜と考える/〜と思われる. Avoid contractions like ちゃう, だよね and starting with でも (use しかし). " +
        "Plain form + ものの = \"although… yet…\" (concedes A, but the result falls short): 買ったものの、使っていない. Nouns/な-adjectives: 有名であるものの / 有名なものの. What follows is something short of expectation; commands do not follow."
      ),
      examples: [
        E("私は、学校でスマホを使うことに賛成である。", "Tôi tán thành việc dùng điện thoại ở trường."),
        E("この意見には利点があるものの、課題も多い。", "Ý kiến này tuy có ưu điểm nhưng cũng nhiều vấn đề."),
        E("計画は立てたものの、実行できなかった。", "Tuy đã lập kế hoạch nhưng không thực hiện được."),
        E("日本語は難しいものの、面白い言語である。", "Tiếng Nhật tuy khó nhưng là một ngôn ngữ thú vị."),
        E("以上のことから、対策が必要であると考える。", "Từ những điều trên, tôi cho rằng cần có biện pháp."),
        E("この問題は、決して簡単ではない。", "Vấn đề này hoàn toàn không đơn giản."),
      ],
      quiz: [
        fill("買った___の、一度も使っていない。", "もの", ["もの", "こと", "はず"], ["Mẫu 〜ものの: \"tuy mua nhưng…\".", "Pattern 〜ものの: \"although I bought it, …\"."]),
        mc(["Thể văn viết của \"これは問題です\" là gì?", "What is the written style of これは問題です?"], ["これは問題である。", "これは問題だよね。", "これは問題ですよ。"], 0),
        order(["利点が", "あるものの、", "課題も多い。"]),
        mc(["Câu nào hợp với bài luận?", "Which sentence fits an essay?"], ["でも、無理だと思います。", "しかし、実現は難しいと考える。", "でもさ、難しいよね。"], 1),
      ],
    },
  },
  listen: {
    title: L("Nghe: buổi tranh luận trên lớp", "Listening: a class debate"),
    body: {
      dialog: [
        D("A", "今日のテーマは、「学校でスマホを使ってもよいか」です。あなたの立場は？", "Chủ đề hôm nay là \"có nên cho dùng điện thoại ở trường không\". Lập trường của em là gì?"),
        D("B", "賛成です。調べ物に便利だという利点があるからです。", "Em tán thành ạ. Vì nó có ưu điểm là tiện cho việc tra cứu."),
        D("A", "根拠はありますか。", "Em có căn cứ nào không?"),
        D("B", "はい。先月の調査では、八割の生徒が勉強に使っていると答えました。", "Có ạ. Điều tra tháng trước cho thấy tám phần mười học sinh dùng nó để học."),
        D("A", "なるほど。ただ、授業に集中できなくなるという反論もあります。", "Ra vậy. Tuy nhiên cũng có phản biện rằng sẽ không tập trung vào giờ học."),
        D("B", "確かに利点があるものの、課題もあります。ですから、使い方のルールが必要です。", "Đúng là có ưu điểm nhưng cũng có vấn đề. Vì vậy cần có quy tắc sử dụng."),
        D("A", "つまり、条件付きで賛成ということですね。", "Tức là em tán thành có điều kiện nhỉ."),
        D("B", "はい。結論は、ルールを作った上で認めるべきだと考えます。", "Vâng. Kết luận của em là nên cho phép sau khi đặt ra quy tắc."),
      ],
      quiz: [
        mc(["B đồng ý hay phản đối?", "Does B agree or oppose?"], ["Tán thành (có điều kiện)", "Phản đối hoàn toàn", "Không có ý kiến"], 0),
        mc(["Căn cứ của B là gì?", "What is B's evidence?"], ["Một điều tra của học sinh", "Lời thầy cô", "Quy định của trường"], 0),
        listen("確かに利点があるものの、課題もあります。", ["確かに利点があるものの、課題もあります。", "確かに課題があるものの、利点もあります。", "利点があるから、課題はありません。"], 0),
        mc(["B cho rằng cần gì?", "What does B say is needed?"], ["Cấm hoàn toàn", "Đặt quy tắc sử dụng", "Mua điện thoại mới"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận", "Talk to the AI teacher: a debate"),
    body: {
      goal: L("Tranh luận một chủ đề: nêu lập trường, căn cứ, phản biện và kết luận; dùng 〜ものの và biểu đạt đề nghị.", "Debate a topic: state your position, evidence, counter-argument and conclusion; use 〜ものの and expressions of recommendation."),
      mustUse: ["ものの", "ではないでしょうか", "とおもいます", "さんせい"],
      opener: { t: "「制服は必要か」というテーマで議論しましょう。あなたは賛成ですか、反対ですか。", vi: "Hãy thảo luận chủ đề \"đồng phục có cần thiết không\". Em tán thành hay phản đối?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜ものの và các mẫu nêu ý kiến", "Uses 〜ものの and opinion patterns correctly"], ["Có lập trường, căn cứ và kết luận", "Has a position, evidence and a conclusion"], ["Nói rõ ràng, lịch sự", "Clear, polite delivery"]),
    },
  },
  task: {
    title: L("Bài tập: viết bài nêu ý kiến", "Task: writing an opinion essay"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu bằng thể である về chủ đề \"đồng phục học sinh\": lập trường, một ưu điểm, một khuyết điểm (dùng 〜ものの) và kết luận.", "Write 4 to 5 sentences in である style on \"school uniforms\": your position, one advantage, one drawback (using 〜ものの) and a conclusion."),
      model: { t: "私は、学校の制服に賛成である。制服には、服を選ぶ時間が要らないという利点がある。個性が出しにくいという欠点があるものの、利点の方が大きいと考える。", vi: "Tôi tán thành đồng phục học sinh. Đồng phục có ưu điểm là không mất thời gian chọn quần áo. Tuy có khuyết điểm là khó thể hiện cá tính, nhưng tôi cho rằng ưu điểm lớn hơn." },
      rubric: R(["Viết đúng thể である (không lẫn です/ます)", "Uses the である style consistently (no です/ます)"], ["Có lập trường, ưu/khuyết điểm và kết luận", "Has a position, pros/cons and a conclusion"], ["Mạch lạc, dùng 〜ものの đúng", "Coherent, with 〜ものの used correctly"]),
    },
  },
  test: [
    mc(["\"根拠\" nghĩa là gì?", "What does 根拠 mean?"], ["Căn cứ", "Kết luận", "Phản biện"], 0),
    mc(["\"欠点\" nghĩa là gì?", "What does 欠点 mean?"], ["Ưu điểm", "Khuyết điểm", "Lập trường"], 1),
    mc(["\"反論\" nghĩa là gì?", "What does 反論 mean?"], ["Phản biện", "Tán thành", "Thảo luận"], 0),
    mc(["Thể văn viết của \"問題ではありません\" là gì?", "What is the written style of 問題ではありません?"], ["問題ではないです。", "問題ではない。", "問題じゃない。"], 1),
    fill("彼は有名である___の、性格は謙虚だ。", "もの", ["もの", "こと", "はず"]),
    fill("これは重要な問題で___。(văn viết)", "ある", ["ある", "す", "した"]),
    fill("計画は立てた___の、実行できなかった。", "もの", ["もの", "こと", "べき"]),
    fill("反対の意見も___。(văn viết: cũng có)", "ある", ["ある", "あります", "あるよ"]),
    order(["この案は", "簡単", "ではない。"]),
    order(["利点が", "あるものの、", "課題も多い。"]),
    listen("意見には根拠が必要です。", ["意見には根拠が必要です。", "意見には根拠が必要ではありません。", "計画には根拠が必要です。"], 0),
    listen("相手の意見に反論します。", ["相手の意見に反論します。", "相手の意見に賛成します。", "相手の意見を聞きます。"], 0),
  ],
});
