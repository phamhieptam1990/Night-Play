/* Chương 5: Tranh luận và phản bác (〜とはいえ / 〜ないまでも / 〜ならいざ知らず) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(5, {
  title: L("Tranh luận và phản bác", "Debate and rebuttal"),
  cando: {
    vi: ["Phản bác lịch sự bằng 〜とはいえ và 〜ならいざ知らず", "Nhượng bộ một phần bằng 〜ないまでも", "Cấu trúc một lập luận: nêu quan điểm, căn cứ, phản bác, kết luận"],
    en: ["I can rebut politely with 〜とはいえ and 〜ならいざ知らず", "I can concede in part with 〜ないまでも", "I can structure an argument: claim, grounds, rebuttal, conclusion"],
  },
  vocab: {
    title: L("Từ vựng: tranh luận", "Vocabulary: debate"),
    words: [
      W("論点", "ronten · ろんてん", "điểm tranh luận", "まず論点を整理しましょう。", "Trước hết hãy sắp xếp các điểm tranh luận."),
      W("根拠", "konkyo · こんきょ", "căn cứ", "その主張には根拠がない。", "Lập luận đó không có căn cứ."),
      W("反論", "hanron · はんろん", "phản bác", "相手の意見に反論する。", "Phản bác ý kiến của đối phương."),
      W("前提", "zentei · ぜんてい", "tiền đề", "その議論は前提が誤っている。", "Cuộc tranh luận đó có tiền đề sai."),
      W("妥協", "dakyō · だきょう", "thoả hiệp", "双方が妥協点を探った。", "Hai bên tìm điểm thoả hiệp."),
      W("一理ある", "ichiri aru · いちりある", "có lý một phần", "ご指摘には一理あります。", "Điều anh chỉ ra có lý một phần."),
      W("異論", "iron · いろん", "ý kiến khác", "その案に異論はありません。", "Tôi không có ý kiến khác với đề án đó."),
      W("説得力", "settokuryoku · せっとくりょく", "sức thuyết phục", "彼の説明には説得力がある。", "Lời giải thích của anh ấy có sức thuyết phục."),
      W("矛盾", "mujun · むじゅん", "mâu thuẫn", "発言に矛盾が見られる。", "Thấy có mâu thuẫn trong phát ngôn."),
      W("論破", "ronpa · ろんぱ", "bác bỏ hoàn toàn", "相手を論破しても意味がない。", "Bác bỏ hoàn toàn đối phương cũng chẳng có nghĩa lý gì."),
      W("賛否", "sanpi · さんぴ", "tán thành và phản đối", "この政策は賛否が分かれている。", "Chính sách này chia rẽ tán thành và phản đối."),
      W("結論", "ketsuron · けつろん", "kết luận", "以上の理由から、次の結論に至った。", "Từ những lý do trên, chúng tôi đi đến kết luận sau."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜とはいえ / 〜ないまでも / 〜ならいざ知らず", "Grammar: 〜とはいえ / 〜ないまでも / 〜ならいざ知らず"),
    body: {
      point: L("Nhượng bộ rồi phản bác, mức tối thiểu, và \"thì còn được nhưng…\"", "Concede then rebut, the minimum, and \"that would be one thing, but…\""),
      rule: L(
        "〜とはいえ = \"dù nói là…, tuy vậy…\" (công nhận đúng nhưng vế sau trái kỳ vọng): 新人とはいえ、責任は重い. " +
        "〜ないまでも = \"dù không đến mức… thì ít nhất cũng…\" (vế sau là mức thấp hơn, mong muốn): 毎日ではないまでも、週に二回は運動したい. " +
        "N + ならいざ知らず = \"nếu là N thì còn được, nhưng…\" (vế sau nêu trường hợp không thể chấp nhận): 子どもならいざ知らず、大人がそんなことをするとは. " +
        "Vế sau thường có đánh giá/cảm xúc mạnh.",
        "〜とはいえ = \"even though…, still…\" (accepts the fact but what follows goes against expectation): 新人とはいえ、責任は重い. " +
        "〜ないまでも = \"if not…, then at least…\" (the latter is a lower, desirable level): 毎日ではないまでも、週に二回は運動したい. " +
        "N + ならいざ知らず = \"that might be fine for N, but…\" (the latter is unacceptable): 子どもならいざ知らず、大人がそんなことをするとは. " +
        "The latter clause usually carries a strong judgment."
      ),
      examples: [
        E("意見には一理あるとはいえ、賛成はできない。", "Dù ý kiến có lý một phần, tôi vẫn không thể tán thành."),
        E("費用が安いとはいえ、質が悪くては意味がない。", "Dù chi phí rẻ, nhưng chất lượng kém thì vô nghĩa."),
        E("完璧とは言えないまでも、十分に使える成果だ。", "Dù chưa thể nói là hoàn hảo, đây vẫn là kết quả dùng được."),
        E("謝罪とまではいかないまでも、説明はすべきだ。", "Dù không đến mức xin lỗi, ít nhất cũng nên giải thích."),
        E("子どもならいざ知らず、大人がそんな言い訳をするとは。", "Trẻ con thì còn được, người lớn mà lại viện cớ như thế."),
        E("素人ならいざ知らず、専門家がこの誤りを見落とすはずがない。", "Người nghiệp dư thì còn được, chứ chuyên gia thì làm gì bỏ sót lỗi này."),
      ],
      quiz: [
        fill("新人___いえ、責任は重い。", "とは", ["とは", "ならば", "ほど"], ["〜とはいえ: dù nói là…, tuy vậy.", "〜とはいえ: even though…, still…"]),
        mc(["\"〜ないまでも\" cho biết điều gì?", "What does 〜ないまでも show?"], ["Dù không đến mức A thì ít nhất B", "Chắc chắn A và B", "Không A cũng không B"], 0),
        order(["子どもなら", "いざ知らず、", "大人が", "言い訳をするとは。"]),
        mc(["Câu nào đúng ngữ pháp?", "Which sentence is grammatical?"], ["専門家ならいざ知らず、素人には無理だ。", "専門家ならいざ知らず、きっと成功する。", "専門家ならいざ知らず、ありがとう。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: cuộc tranh luận ngắn", "Listening: a short debate"),
    body: {
      dialog: [
        D("A", "この政策は、賛否が分かれています。私は反対です。", "Chính sách này chia rẽ tán thành và phản đối. Tôi phản đối."),
        D("B", "根拠を教えてください。", "Xin hãy cho biết căn cứ."),
        D("A", "費用が膨らむからです。完全に無料とはいかないまでも、負担は減らすべきです。", "Vì chi phí sẽ phình ra. Dù không thể hoàn toàn miễn phí, vẫn nên giảm gánh nặng."),
        D("B", "ご指摘には一理あります。とはいえ、将来への投資として必要です。", "Điều anh chỉ ra có lý một phần. Tuy vậy, đây là khoản cần thiết như đầu tư cho tương lai."),
        D("A", "民間企業ならいざ知らず、国が赤字を増やすのは問題です。", "Doanh nghiệp tư nhân thì còn được, chứ nhà nước tăng thâm hụt thì là vấn đề."),
        D("B", "前提が違うのではないでしょうか。これは赤字ではなく投資です。", "Chẳng phải tiền đề của anh khác sao? Đây không phải thâm hụt mà là đầu tư."),
        D("A", "なるほど、説得力のある反論ですね。", "Ra vậy, đúng là một phản bác có sức thuyết phục."),
        D("B", "妥協点を探りましょう。", "Hãy tìm điểm thoả hiệp."),
      ],
      quiz: [
        mc(["Lập trường của A?", "What is A's position?"], ["Phản đối chính sách", "Tán thành chính sách", "Không có ý kiến"], 0),
        mc(["B nói chính sách là gì?", "What does B call the policy?"], ["Một khoản đầu tư", "Một khoản thâm hụt", "Một khoản vay"], 0),
        listen("ご指摘には一理あります。とはいえ、将来への投資として必要です。", ["ご指摘には一理あります。とはいえ、将来への投資として必要です。", "ご指摘には一理もありません。とはいえ、将来への投資として必要です。", "ご指摘には一理あります。ですから、将来への投資は不要です。"], 0),
        mc(["Cuối cùng hai bên làm gì?", "What do they do at the end?"], ["Tìm điểm thoả hiệp", "Bỏ về", "Bỏ phiếu"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: tranh luận", "Talk to the AI teacher: a debate"),
    body: {
      goal: L("Tranh luận về một đề tài: nêu quan điểm, phản bác lịch sự, dùng 〜とはいえ, 〜ないまでも, 〜ならいざ知らず.", "Debate a topic: state a position, rebut politely, using 〜とはいえ, 〜ないまでも, 〜ならいざ知らず."),
      mustUse: ["とはいえ", "ないまでも", "ならいざ知らず", "はんろん"],
      opener: { t: "「リモートワークは全面的に導入すべきだ」という意見に、どう思いますか。", vi: "Bạn nghĩ sao về ý kiến \"nên áp dụng làm việc từ xa toàn diện\"?" },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng 〜とはいえ / 〜ないまでも / 〜ならいざ知らず", "Uses 〜とはいえ / 〜ないまでも / 〜ならいざ知らず correctly"], ["Nêu quan điểm, căn cứ và phản bác", "States a claim, grounds and rebuttal"], ["Lịch sự, thuyết phục", "Polite and persuasive"]),
    },
  },
  task: {
    title: L("Bài tập: nói một lập luận có phản bác", "Task: deliver an argument with rebuttal"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: nêu quan điểm, thừa nhận một phần ý kiến ngược bằng 〜とはいえ, dùng 〜ないまでも và kết luận.", "Say 4 to 5 sentences: state your position, concede part of the opposing view with 〜とはいえ, use 〜ないまでも and conclude."),
      model: { t: "私は在宅勤務の拡大に賛成です。通勤の負担が減るという根拠があります。対面の会議が大切だとはいえ、毎日ではないまでも、週に数回は在宅にできるはずです。以上の理由から、柔軟な制度を導入すべきです。", vi: "Tôi tán thành mở rộng làm việc tại nhà. Có căn cứ là gánh nặng đi lại giảm. Dù họp trực tiếp quan trọng, nhưng dù không phải mỗi ngày thì mỗi tuần vài lần vẫn có thể làm tại nhà. Từ những lý do trên, nên áp dụng chế độ linh hoạt." },
      rubric: R(["Dùng đúng 〜とはいえ và 〜ないまでも", "Uses 〜とはいえ and 〜ないまでも correctly"], ["Có quan điểm, căn cứ và kết luận", "Has a claim, grounds and a conclusion"], ["Mạch lạc, tự tin", "Coherent and confident"]),
    },
  },
  test: [
    mc(["\"根拠\" nghĩa là gì?", "What does 根拠 mean?"], ["Căn cứ", "Kết luận", "Thoả hiệp"], 0),
    mc(["\"矛盾\" nghĩa là gì?", "What does 矛盾 mean?"], ["Mâu thuẫn", "Đồng ý", "Tiền đề"], 0),
    mc(["\"説得力\" nghĩa là gì?", "What does 説得力 mean?"], ["Sức thuyết phục", "Sức khoẻ", "Quyền lực"], 0),
    mc(["\"一理ある\" nghĩa là gì?", "What does 一理ある mean?"], ["Có lý một phần", "Hoàn toàn sai", "Hoàn toàn đúng"], 0),
    fill("新人___いえ、責任は重い。", "とは", ["とは", "には", "では"]),
    fill("毎日では___までも、週に二回は走りたい。", "ない", ["ない", "なく", "ず"]),
    fill("子どもなら___知らず、大人がそんなことを。", "いざ", ["いざ", "よそ", "ほか"]),
    fill("ご指摘には___あります。", "一理", ["一理", "一人", "一度"]),
    order(["専門家なら", "いざ知らず、", "素人には", "難しい。"]),
    order(["安いと", "はいえ、", "質が", "悪くては困る。"]),
    listen("相手の意見に反論する。", ["相手の意見に反論する。", "相手の意見に賛成する。", "相手の意見を無視する。"], 0),
    listen("この政策は賛否が分かれている。", ["この政策は賛否が分かれている。", "この政策は全員が賛成している。", "この制度は賛否が分かれている。"], 0),
  ],
});
