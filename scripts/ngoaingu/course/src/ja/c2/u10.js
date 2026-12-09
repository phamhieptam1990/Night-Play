/* Chương 10: Dịch thuật, diễn đạt lại và tổng hợp (〜に他ならない / 〜と言えよう / 〜と言っても過言ではない) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(10, {
  title: L("Dịch thuật, diễn đạt lại và tổng hợp", "Translation, paraphrase and review"),
  cando: {
    vi: ["Diễn đạt lại cùng một ý bằng nhiều cách (văn nói ⇄ văn viết, đơn giản ⇄ trang trọng)", "Dùng 〜に他ならない, 〜と言えよう, 〜と言っても過言ではない để khẳng định có cân nhắc", "Tóm tắt và dịch ý chính một đoạn văn mà không bị dịch từng chữ"],
    en: ["I can paraphrase one idea in several ways (spoken ⇄ written, plain ⇄ formal)", "I can make measured claims with 〜に他ならない, 〜と言えよう and 〜と言っても過言ではない", "I can summarise and translate the gist of a passage rather than word for word"],
  },
  vocab: {
    title: L("Từ vựng: dịch thuật và diễn đạt lại", "Vocabulary: translation and paraphrase"),
    words: [
      W("翻訳", "honyaku · ほんやく", "dịch (viết)", "小説を日本語に翻訳する。", "Dịch tiểu thuyết sang tiếng Nhật."),
      W("通訳", "tsūyaku · つうやく", "phiên dịch (nói)", "会議では通訳が同席した。", "Phiên dịch viên có mặt trong cuộc họp."),
      W("直訳", "chokuyaku · ちょくやく", "dịch sát từng chữ", "直訳すると不自然な表現になる。", "Dịch sát từng chữ thì thành cách diễn đạt thiếu tự nhiên."),
      W("意訳", "iyaku · いやく", "dịch ý", "ここでは意訳のほうが適切だ。", "Ở đây dịch ý thì thích hợp hơn."),
      W("言い換える", "iikaeru · いいかえる", "diễn đạt lại, nói cách khác", "難しい言葉を易しく言い換える。", "Diễn đạt lại từ khó thành dễ."),
      W("要約", "yōyaku · ようやく", "tóm tắt", "文章の要約を三行で書く。", "Viết tóm tắt đoạn văn trong ba dòng."),
      W("ニュアンス", "nyuansu · にゅあんす", "sắc thái", "二つの言葉はニュアンスが微妙に異なる。", "Hai từ có sắc thái khác nhau một cách tinh tế."),
      W("文脈", "bunmyaku · ぶんみゃく", "ngữ cảnh", "文脈から意味を判断する。", "Phán đoán ý nghĩa từ ngữ cảnh."),
      W("本質", "honshitsu · ほんしつ", "bản chất", "問題の本質を見極める。", "Nhìn rõ bản chất của vấn đề."),
      W("言及", "genkyū · げんきゅう", "đề cập đến", "大臣はその問題に言及しなかった。", "Bộ trưởng đã không đề cập đến vấn đề đó."),
      W("総括", "sōkatsu · そうかつ", "tổng kết", "一年間の活動を総括する。", "Tổng kết hoạt động cả năm."),
      W("的確", "tekikaku · てきかく", "chính xác, trúng", "的確な表現を選ぶことが重要だ。", "Việc chọn cách diễn đạt chính xác là quan trọng."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜に他ならない / 〜と言えよう / 〜と言っても過言ではない", "Grammar: 〜に他ならない / 〜と言えよう / 〜と言っても過言ではない"),
    body: {
      point: L("Mẫu khẳng định có cân nhắc, dùng khi kết luận và diễn đạt lại", "Measured assertion patterns for conclusions and paraphrase"),
      rule: L(
        "N + に他ならない = \"chẳng phải gì khác ngoài…, chính là…\" (khẳng định chắc): 成功の要因は努力に他ならない. " +
        "〜と言えよう = \"có thể nói rằng…\" (kết luận khiêm tốn, văn viết): これは画期的な成果と言えよう. 〜と言っても過言ではない = \"nói là… cũng không quá lời\" (nhấn mạnh có chừng mực): 彼は天才と言っても過言ではない. " +
        "Cả ba đều khẳng định nhưng tránh áp đặt; khi dịch hay diễn đạt lại, chọn mẫu theo mức tự tin của người nói.",
        "N + に他ならない = \"nothing other than…, precisely…\" (firm assertion): 成功の要因は努力に他ならない. " +
        "〜と言えよう = \"it may be said that…\" (modest conclusion, written): これは画期的な成果と言えよう. 〜と言っても過言ではない = \"it is no exaggeration to say…\": 彼は天才と言っても過言ではない. " +
        "All three assert without imposing; when paraphrasing, choose by the speaker's level of confidence."
      ),
      examples: [
        E("今回の成功は、チーム全員の努力の結果に他ならない。", "Thành công lần này chẳng phải gì khác ngoài kết quả nỗ lực của cả đội."),
        E("それは、事実を隠そうとしたからに他ならない。", "Đó chính là vì đã định che giấu sự thật."),
        E("この発明は、時代を変えたと言えよう。", "Có thể nói phát minh này đã thay đổi thời đại."),
        E("彼女の功績は、世界に影響を与えたと言えよう。", "Có thể nói công lao của bà đã ảnh hưởng tới thế giới."),
        E("この一冊が人生を変えたと言っても過言ではない。", "Nói rằng cuốn sách này đã thay đổi cuộc đời tôi cũng không quá lời."),
        E("「直訳」ではなく、的確な「意訳」が必要だと言えよう。", "Có thể nói cần \"dịch ý\" chính xác chứ không phải \"dịch sát chữ\"."),
      ],
      quiz: [
        fill("成功の要因は努力に___ならない。", "他", ["他", "外", "別"], ["Viết là 〜に他ならない (ほかならない).", "It is written 〜に他ならない (ほかならない)."]),
        mc(["\"〜と言っても過言ではない\" gần nghĩa nhất với?", "Closest in meaning to 〜と言っても過言ではない?"], ["Nói vậy cũng không quá lời", "Nói vậy là quá lời", "Không thể nói vậy"], 0),
        order(["これは", "画期的な成果と", "言えよう。"]),
        mc(["Dịch ý (意訳) là gì?", "What is 意訳?"], ["Dịch theo ý nghĩa", "Dịch từng chữ", "Phiên dịch nói"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: thảo luận bản dịch", "Listening: discussing a translation"),
    body: {
      dialog: [
        D("A", "この翻訳、直訳だと不自然に聞こえますね。", "Bản dịch này, dịch sát chữ nghe thiếu tự nhiên nhỉ."),
        D("B", "ええ。原文のニュアンスを生かすには、意訳のほうが的確だと思います。", "Vâng. Để giữ sắc thái bản gốc, tôi nghĩ dịch ý sẽ chính xác hơn."),
        D("A", "たとえば、この一文はどう言い換えますか。", "Chẳng hạn câu này diễn đạt lại thế nào?"),
        D("B", "「失敗は成功のもと」と言い換えれば、文脈にも合うでしょう。", "Nếu diễn đạt lại là \"thất bại là mẹ thành công\" thì hợp với ngữ cảnh."),
        D("A", "なるほど。本質を捉えた訳と言えそうです。", "Ra vậy. Có thể nói đó là bản dịch nắm được bản chất."),
        D("B", "翻訳の良し悪しは、読み手の理解を左右すると言っても過言ではありません。", "Nói rằng bản dịch tốt hay dở quyết định việc người đọc có hiểu hay không cũng không quá lời."),
        D("A", "要約も一緒に付けましょうか。", "Chúng ta kèm theo cả bản tóm tắt nhé?"),
        D("B", "ええ、三行で総括しておきます。", "Vâng, tôi sẽ tổng kết trong ba dòng."),
      ],
      quiz: [
        mc(["Vì sao chọn dịch ý?", "Why choose free translation?"], ["Giữ được sắc thái bản gốc", "Nhanh hơn", "Ngắn hơn"], 0),
        mc(["Câu được diễn đạt lại thành gì?", "How is the sentence paraphrased?"], ["失敗は成功のもと", "成功は失敗のもと", "失敗は恥だ"], 0),
        listen("翻訳の良し悪しは読み手の理解を左右する。", ["翻訳の良し悪しは読み手の理解を左右する。", "翻訳は理解に関係ない。", "翻訳は必要ない。"], 0),
        mc(["B sẽ làm gì cuối cùng?", "What will B do in the end?"], ["Tóm tắt trong ba dòng", "Dịch lại từ đầu", "Gửi cho phiên dịch"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: diễn đạt lại và tóm tắt", "Talk to the AI teacher: paraphrase and summary"),
    body: {
      goal: L("Diễn đạt lại một câu theo hai cách, tóm tắt ý chính, và kết luận bằng 〜と言えよう hoặc 〜に他ならない.", "Paraphrase a sentence in two ways, summarise the main point and conclude with 〜と言えよう or 〜に他ならない."),
      mustUse: ["いいかえる", "といえよう", "にほかならない", "ようやく"],
      opener: { t: "「時は金なり」を、別の言い方で説明してみてください。", vi: "Hãy thử giải thích \"thời gian là vàng bạc\" bằng một cách nói khác." },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜に他ならない / 〜と言えよう", "Uses 〜に他ならない / 〜と言えよう correctly"], ["Diễn đạt lại ít nhất hai cách, tóm tắt đúng ý", "Paraphrases in two ways and summarises accurately"], ["Mạch lạc, tự nhiên", "Coherent and natural"]),
    },
  },
  task: {
    title: L("Bài tập: diễn đạt lại và kết luận", "Task: paraphrase and conclude"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: diễn đạt lại một câu tục ngữ hoặc một ý kiến theo hai cách, rồi kết luận bằng 〜と言えよう hoặc 〜に他ならない.", "Say 4 to 5 sentences: paraphrase a proverb or opinion in two ways, then conclude with 〜と言えよう or 〜に他ならない."),
      model: { t: "「失敗は成功のもと」は、失敗から学べば成功に近づくという意味です。言い換えれば、失敗は成長の機会に他ならないと言えよう。直訳ではなく、意味を伝える意訳が大切です。", vi: "\"Thất bại là mẹ thành công\" nghĩa là nếu học từ thất bại thì sẽ gần thành công hơn. Nói cách khác, thất bại chẳng phải gì khác ngoài cơ hội để trưởng thành. Quan trọng là dịch ý để truyền đạt nghĩa, chứ không dịch sát chữ." },
      rubric: R(["Có hai cách diễn đạt và kết luận", "Has two paraphrases and a conclusion"], ["Dùng 〜と言えよう / 〜に他ならない đúng", "Uses 〜と言えよう / 〜に他ならない correctly"], ["Rõ ràng, không dịch từng chữ", "Clear, not word for word"]),
    },
  },
  test: [
    mc(["\"意訳\" nghĩa là gì?", "What does 意訳 mean?"], ["Dịch ý", "Dịch từng chữ", "Tóm tắt"], 0),
    mc(["\"文脈\" nghĩa là gì?", "What does 文脈 mean?"], ["Ngữ cảnh", "Sắc thái", "Bản chất"], 0),
    mc(["\"要約\" nghĩa là gì?", "What does 要約 mean?"], ["Tóm tắt", "Tổng kết", "Đề cập"], 0),
    mc(["\"言及\" nghĩa là gì?", "What does 言及 mean?"], ["Đề cập đến", "Phiên dịch", "Tóm tắt"], 0),
    fill("成功の要因は努力に___ならない。", "他", ["他", "外", "別"], ["〜に他ならない.", "〜に他ならない."]),
    fill("彼は天才と言っても___ではない。", "過言", ["過言", "無理", "必要"]),
    fill("これは画期的な成果と___よう。", "言え", ["言え", "言う", "言って"]),
    fill("難しい言葉を易しく___。", "言い換える", ["言い換える", "言及する", "総括する"]),
    order(["これは", "成果と", "言えよう。"]),
    order(["努力に", "他ならない。"]),
    listen("文脈から意味を判断する。", ["文脈から意味を判断する。", "文脈を無視して判断する。", "文体から意味を判断する。"], 0),
    listen("ここでは意訳のほうが適切だ。", ["ここでは意訳のほうが適切だ。", "ここでは直訳のほうが適切だ。", "ここでは翻訳は不要だ。"], 0),
  ],
});
