/* Chương 9: Khoa học và đổi mới (〜として, 〜うちに) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(9, {
  title: L("Khoa học và đổi mới", "Science and innovation"),
  cando: {
    vi: ["Nói \"với tư cách là…\" bằng 〜として", "Nói \"trong khi còn…, nhân lúc…\" bằng 〜うちに", "Giới thiệu một phát minh hoặc kết quả thí nghiệm"],
    en: ["I can say \"as a…\" with 〜として", "I can say \"while still…, before it changes\" with 〜うちに", "I can introduce an invention or an experiment result"],
  },
  vocab: {
    title: L("Từ vựng: khoa học và phát minh", "Vocabulary: science and inventions"),
    words: [
      W("発明", "hatsumei · はつめい", "phát minh", "電話は百年以上前の発明です。", "Điện thoại là phát minh từ hơn một trăm năm trước."),
      W("開発", "kaihatsu · かいはつ", "phát triển, nghiên cứu chế tạo", "新しいアプリを開発しています。", "Mình đang phát triển một ứng dụng mới."),
      W("人工知能", "jinkō chinō · じんこうちのう", "trí tuệ nhân tạo", "人工知能は私たちの生活を変えています。", "Trí tuệ nhân tạo đang thay đổi cuộc sống của chúng ta."),
      W("実験", "jikken · じっけん", "thí nghiệm", "理科の実験は楽しいです。", "Thí nghiệm môn khoa học rất vui."),
      W("仮説", "kasetsu · かせつ", "giả thuyết", "まず仮説を立ててから、実験します。", "Trước tiên đặt giả thuyết rồi mới làm thí nghiệm."),
      W("発見", "hakken · はっけん", "phát hiện", "新しい星が発見されました。", "Một ngôi sao mới đã được phát hiện."),
      W("成果", "seika · せいか", "thành quả", "三年間の研究の成果を発表します。", "Mình sẽ công bố thành quả nghiên cứu ba năm."),
      W("革新", "kakushin · かくしん", "đổi mới", "技術の革新で、生活が便利になりました。", "Nhờ đổi mới công nghệ, cuộc sống trở nên tiện lợi."),
      W("宇宙", "uchū · うちゅう", "vũ trụ", "将来、宇宙に行ってみたいです。", "Sau này mình muốn thử đi vào vũ trụ."),
      W("分析", "bunseki · ぶんせき", "phân tích", "データを分析して、結論を出します。", "Mình phân tích dữ liệu rồi rút ra kết luận."),
      W("実用化", "jitsuyōka · じつようか", "đưa vào ứng dụng thực tế", "この機械は来年、実用化される予定です。", "Cỗ máy này dự kiến sẽ được đưa vào thực tế vào năm sau."),
      W("論文", "ronbun · ろんぶん", "bài báo khoa học, luận văn", "大学生は卒業のために論文を書きます。", "Sinh viên đại học viết luận văn để tốt nghiệp."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜として, 〜うちに", "Grammar: 〜として, 〜うちに"),
    body: {
      point: L("Với tư cách là (として), nhân lúc còn… (うちに)", "In the capacity of (として), while it is still… (うちに)"),
      rule: L(
        "N+として = \"với tư cách là, như là N\" (vai trò, vị trí, tư cách): 研究者として働く. Dạng khác: としては (xét ở tư cách N), としても, としての+N: 研究者としての責任. Khác với にとって (xét từ lợi hại của N), として chỉ vai trò. " +
        "Vる/Vている/Vない/A+うちに = \"nhân lúc còn… (trước khi trạng thái thay đổi)\": 若いうちに留学したい, 温かいうちに食べる; Vない+うちに = \"trước khi chưa…\": 忘れないうちにメモする. Cũng dùng \"không để ý thì đã…\": 話しているうちに、夜になった.",
        "N+として = \"as N, in the capacity of N\" (role, position): 研究者として働く. Variants: としては (as for N), としても, としての+N: 研究者としての責任. Unlike にとって (N's interests), として marks a role. " +
        "Vる/Vている/Vない/A+うちに = \"while still…, before the state changes\": 若いうちに留学したい, 温かいうちに食べる; Vない+うちに = \"before it happens\": 忘れないうちにメモする. Also \"before you know it\": 話しているうちに、夜になった."
      ),
      examples: [
        E("彼は科学者として、新しい薬を開発しました。", "Anh ấy với tư cách nhà khoa học đã phát triển một loại thuốc mới."),
        E("留学生として、日本の大学で研究しています。", "Mình đang nghiên cứu ở đại học Nhật với tư cách du học sinh."),
        E("この製品は、日本の発明品として世界で知られています。", "Sản phẩm này được thế giới biết đến như một phát minh của Nhật."),
        E("若いうちに、いろいろな経験をしておきたい。", "Nhân lúc còn trẻ, mình muốn trải nghiệm nhiều điều."),
        E("温かいうちに、食べてください。", "Hãy ăn nhân lúc còn nóng."),
        E("忘れないうちに、結果をメモしておきます。", "Mình ghi chú lại kết quả trước khi quên mất."),
      ],
      quiz: [
        fill("彼は研究者___して、毎日実験をしている。", "と", ["と", "に", "で"], ["Mẫu: 〜として (với tư cách là).", "Pattern: 〜として (as a…)."]),
        mc(["\"忘れないうちに\" nghĩa là gì?", "What does 忘れないうちに mean?"], ["Trước khi quên", "Vì đã quên", "Dù đã quên"], 0),
        order(["若い", "うちに", "留学したい。"]),
        mc(["Câu nào nói về \"tư cách\"?", "Which sentence expresses a capacity?"], ["先生として話します。", "先生にとって大切です。", "先生によって違います。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: chuẩn bị cho hội thi khoa học", "Listening: preparing for a science fair"),
    body: {
      dialog: [
        D("A", "科学クラブの発表会で、何を発表するの。", "Ở buổi trình bày của câu lạc bộ khoa học, cậu sẽ trình bày gì?"),
        D("B", "人工知能を使った実験の成果を発表する予定だよ。", "Mình dự định trình bày thành quả thí nghiệm dùng trí tuệ nhân tạo."),
        D("A", "すごいね。研究者として、論文も書くの。", "Giỏi quá. Cậu cũng viết luận văn như một nhà nghiên cứu à?"),
        D("B", "まさか。高校生としては、まだ早いよ。でも、記録は取っているんだ。", "Làm gì có. Với học sinh cấp ba thì còn sớm. Nhưng mình đang ghi chép lại."),
        D("A", "忘れないうちに、メモしておくのは大事だね。", "Ghi chép lại trước khi quên thì quan trọng nhỉ."),
        D("B", "うん。若いうちに、いろいろな実験を試したいんだ。", "Ừ. Nhân lúc còn trẻ, mình muốn thử nhiều thí nghiệm."),
        D("A", "将来は、新しい技術を開発する人になりたいの。", "Sau này cậu muốn trở thành người phát triển công nghệ mới à?"),
        D("B", "そう。宇宙で使える機械を発明したいんだ。", "Ừ. Mình muốn phát minh ra cỗ máy dùng được trong vũ trụ."),
      ],
      quiz: [
        mc(["B sẽ trình bày điều gì?", "What will B present?"], ["Thí nghiệm dùng trí tuệ nhân tạo", "Một bài thơ", "Một bộ phim"], 0),
        mc(["Vì sao B ghi chép?", "Why does B keep records?"], ["Để thầy cô kiểm tra", "Để khỏi quên", "Để nộp luận văn"], 1),
        listen("若いうちに、いろいろな実験を試したいんだ。", ["若いうちに、いろいろな実験を試したいんだ。", "若いから、いろいろな実験を試せないんだ。", "年を取ってから、実験を試したいんだ。"], 0),
        mc(["B muốn phát minh gì?", "What does B want to invent?"], ["Máy dùng trong vũ trụ", "Xe hơi", "Điện thoại"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: khoa học và phát minh", "Talk to the AI teacher: science and inventions"),
    body: {
      goal: L("Giới thiệu một phát minh hoặc ước mơ khoa học: dùng 〜として và 〜うちに.", "Introduce an invention or a science dream using 〜として and 〜うちに."),
      mustUse: ["として", "うちに", "ぎじゅつ", "かがく"],
      opener: { t: "あなたが一番興味のある科学や技術について、教えてください。", vi: "Hãy kể về lĩnh vực khoa học hay công nghệ em quan tâm nhất." },
      persona: "buddy",
      sit: "event",
      rubric: R(["Dùng đúng 〜として và 〜うちに", "Uses 〜として and 〜うちに correctly"], ["Giải thích rõ phát minh hoặc ý tưởng", "Explains the invention or idea clearly"], ["Nói trôi chảy", "Fluent speech"]),
    },
  },
  task: {
    title: L("Bài tập: giới thiệu một phát minh", "Task: introducing an invention"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: giới thiệu một phát minh hoặc công nghệ em thích, nó được biết đến như là gì (〜として) và điều em muốn làm nhân lúc còn trẻ (〜うちに).", "Say 4 to 5 sentences: introduce an invention or technology you like, what it is known as (〜として) and what you want to do while young (〜うちに)."),
      model: { t: "私は人工知能が好きです。人工知能は、未来の技術として注目されています。若いうちに、プログラミングを勉強して、新しいアプリを開発したいです。", vi: "Mình thích trí tuệ nhân tạo. Trí tuệ nhân tạo đang được chú ý như một công nghệ của tương lai. Nhân lúc còn trẻ, mình muốn học lập trình và phát triển ứng dụng mới." },
      rubric: R(["Dùng đúng 〜として và 〜うちに", "Uses 〜として and 〜うちに correctly"], ["Nói rõ ràng 4–5 câu", "Clear 4–5 sentences"], ["Tự tin, trôi chảy", "Confident, fluent"]),
    },
  },
  test: [
    mc(["\"仮説\" nghĩa là gì?", "What does 仮説 mean?"], ["Giả thuyết", "Thí nghiệm", "Thành quả"], 0),
    mc(["\"実用化\" nghĩa là gì?", "What does 実用化 mean?"], ["Phân tích", "Đưa vào ứng dụng thực tế", "Phát hiện"], 1),
    mc(["\"論文\" nghĩa là gì?", "What does 論文 mean?"], ["Bài báo khoa học, luận văn", "Tạp chí", "Hợp đồng"], 0),
    mc(["\"若いうちに\" nghĩa là gì?", "What does 若いうちに mean?"], ["Vì còn trẻ nên không", "Nhân lúc còn trẻ", "Sau khi hết trẻ"], 1),
    fill("彼は教師___して、学校で働いている。", "と", ["と", "に", "で"]),
    fill("冷めない___に、食べてください。", "うち", ["うち", "ところ", "わけ"]),
    fill("忘れない___に、メモします。", "うち", ["うち", "ところ", "べき"]),
    fill("留学生___して、日本で暮らしています。", "と", ["と", "に", "で"]),
    order(["科学者", "として", "働いています。"]),
    order(["温かい", "うちに", "食べてください。"]),
    listen("新しい星が発見されました。", ["新しい星が発見されました。", "新しい星が発明されました。", "新しい島が発見されました。"], 0),
    listen("データを分析して、結論を出します。", ["データを分析して、結論を出します。", "データを集めて、結論を出します。", "データを分析して、論文を書きます。"], 0),
  ],
});
