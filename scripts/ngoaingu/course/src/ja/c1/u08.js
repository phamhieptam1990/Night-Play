/* Chương 8: Truyền thông và mạng xã hội (〜ようがない / 〜ものの / 〜ながらも) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(8, {
  title: L("Truyền thông và mạng xã hội", "Media and social networks"),
  cando: {
    vi: ["Nói \"không có cách nào…\" bằng 〜ようがない", "Nhượng bộ rồi đối lập bằng 〜ものの", "Diễn đạt \"tuy… nhưng…\" bằng 〜ながらも"],
    en: ["I can say \"there is no way to…\" with 〜ようがない", "I can concede and contrast with 〜ものの", "I can express \"although…\" with 〜ながらも"],
  },
  vocab: {
    title: L("Từ vựng: truyền thông và mạng xã hội", "Vocabulary: media and social networks"),
    words: [
      W("情報発信", "jōhō hasshin · じょうほうはっしん", "phát tán thông tin", "個人でも簡単に情報発信ができる時代だ。", "Đây là thời đại mà cá nhân cũng dễ dàng phát tán thông tin."),
      W("拡散", "kakusan · かくさん", "lan truyền", "その動画は、一晩で世界中に拡散した。", "Đoạn video đó đã lan ra khắp thế giới chỉ sau một đêm."),
      W("炎上", "enjō · えんじょう", "bị ném đá trên mạng", "不用意な発言が原因で、投稿が炎上した。", "Bài đăng bị ném đá vì một phát ngôn thiếu cân nhắc."),
      W("誹謗中傷", "hibō chūshō · ひぼうちゅうしょう", "bôi nhọ, phỉ báng", "ネット上の誹謗中傷が社会問題になっている。", "Việc phỉ báng trên mạng đang trở thành vấn đề xã hội."),
      W("信憑性", "shinpyōsei · しんぴょうせい", "độ đáng tin", "情報の信憑性を確かめてから共有すべきだ。", "Nên kiểm tra độ đáng tin của thông tin rồi mới chia sẻ."),
      W("匿名", "tokumei · とくめい", "ẩn danh", "匿名だからといって、何を書いてもいいわけではない。", "Dù ẩn danh cũng không có nghĩa là viết gì cũng được."),
      W("報道", "hōdō · ほうどう", "đưa tin, báo chí", "新聞は事実に基づいて報道する責任がある。", "Báo chí có trách nhiệm đưa tin dựa trên sự thật."),
      W("投稿", "tōkō · とうこう", "bài đăng", "写真を投稿する前に、よく確認した。", "Trước khi đăng ảnh, mình đã kiểm tra kỹ."),
      W("偏り", "katayori · かたより", "sự thiên lệch", "報道に偏りがないか、複数の情報源で確かめる。", "Kiểm tra xem tin tức có thiên lệch không bằng nhiều nguồn."),
      W("規制", "kisei · きせい", "quy định, hạn chế", "表現の自由と規制のバランスが難しい。", "Cân bằng giữa tự do biểu đạt và quy định là việc khó."),
      W("利用者", "riyōsha · りようしゃ", "người dùng", "利用者のプライバシーを守ることが重要だ。", "Bảo vệ quyền riêng tư của người dùng là điều quan trọng."),
      W("見出し", "midashi · みだし", "tiêu đề (tin)", "見出しだけを読んで、内容を判断してはいけない。", "Không nên chỉ đọc tiêu đề rồi phán đoán nội dung."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜ようがない / 〜ものの / 〜ながらも", "Grammar: 〜ようがない / 〜ものの / 〜ながらも"),
    body: {
      point: L("Không có cách nào, nhượng bộ và đối lập", "No way to, concession and contrast"),
      rule: L(
        "V連用形 + ようがない = \"không có cách nào để…\": muốn làm nhưng thiếu phương tiện hoặc thông tin; khác với わけがない (suy luận \"không thể\"): 連絡先が分からないので、連絡しようがない. Với 〜する dùng し: 説明のしようがない. " +
        "普通形 + ものの = \"tuy… nhưng…\": thừa nhận vế trước nhưng vế sau không đúng như kỳ vọng, văn viết trang trọng: 買ったものの、使っていない. " +
        "V連用形／Aい／Aな／N + ながら(も) = \"tuy… mà…\": hai điều đối lập đồng thời cùng tồn tại; chủ ngữ hai vế phải là một: 知っていながら、教えてくれなかった. Có も thì nhấn mạnh đối lập.",
        "V-stem + ようがない = \"there is no way to…\": you want to but lack the means or information; unlike わけがない (inference \"impossible\"): 連絡先が分からないので、連絡しようがない. For する use し: 説明のしようがない. " +
        "Plain form + ものの = \"although…, but…\": admits the first part while the second falls short of expectation, formal writing: 買ったものの、使っていない. " +
        "V-stem / A-i / A-na / N + ながら(も) = \"although…\": two opposing things coexist; both clauses share the same subject: 知っていながら、教えてくれなかった. Adding も strengthens the contrast."
      ),
      examples: [
        E("名前も住所も分からないので、連絡のしようがない。", "Không biết cả tên lẫn địa chỉ nên không có cách nào liên lạc."),
        E("証拠がなければ、確かめようがありません。", "Nếu không có bằng chứng thì không có cách nào xác minh."),
        E("SNSを始めたものの、投稿するのが怖くてやめてしまった。", "Tuy đã bắt đầu dùng mạng xã hội nhưng sợ đăng bài nên đã bỏ."),
        E("情報は多いものの、信頼できるものは少ない。", "Thông tin tuy nhiều nhưng đáng tin thì ít."),
        E("彼はその情報が嘘だと知っていながらも、拡散してしまった。", "Anh ta tuy biết thông tin đó là sai mà vẫn lan truyền nó."),
        E("この記事は、短いながらも、問題の本質を突いている。", "Bài viết này tuy ngắn nhưng chạm đúng bản chất vấn đề."),
      ],
      quiz: [
        fill("元のデータが消えたので、確認の___がない。", "しよう", ["しよう", "わけ", "はず"], ["Muốn kiểm tra mà không có cách: 確認のしようがない.", "Wanting to check but having no way: 確認のしようがない."]),
        mc(["\"調べようがない\" nghĩa là gì?", "What does 調べようがない mean?"], ["Không có cách nào để điều tra", "Không cần điều tra", "Chắc chắn đã điều tra"], 0),
        order(["始めた", "ものの、", "続かなかった。"]),
        mc(["Câu nào đúng với 〜ながらも?", "Which sentence uses 〜ながらも correctly?"], ["小さいながらも、立派な店だ。", "小さいながらも、行こう。", "小さいながらも、行けない。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về một bài viết gây tranh cãi", "Listening: discussing a controversial post"),
    body: {
      dialog: [
        D("A", "昨日の投稿、すごく炎上していますね。", "Bài đăng hôm qua đang bị ném đá dữ dội nhỉ."),
        D("B", "ええ。削除したものの、すでに拡散してしまって、取り消しようがありません。", "Vâng. Tuy đã xoá nhưng nó đã lan đi rồi nên không có cách nào rút lại."),
        D("A", "匿名の投稿者が誰か、分かりますか。", "Có biết người đăng ẩn danh là ai không?"),
        D("B", "いいえ、手がかりがないので、調べようがありません。", "Không, vì chẳng có manh mối nào nên không có cách nào tra ra."),
        D("A", "内容の信憑性も疑わしいですね。", "Độ đáng tin của nội dung cũng đáng ngờ nhỉ."),
        D("B", "はい。事実と違うと分かっていながら、多くの人が共有しています。", "Vâng. Dù biết là khác sự thật nhưng nhiều người vẫn chia sẻ."),
        D("A", "私たちにできることはありますか。", "Chúng ta có thể làm gì không?"),
        D("B", "不完全ながらも、正しい情報を発信し続けることだと思います。", "Tôi nghĩ là dù chưa hoàn hảo, ta vẫn nên tiếp tục phát đi thông tin đúng."),
      ],
      quiz: [
        mc(["Vì sao không thể rút lại bài đăng?", "Why can't the post be taken back?"], ["Đã lan truyền rồi", "Chưa bị ai thấy", "Chưa được đăng"], 0),
        mc(["Vì sao không tra ra được người đăng?", "Why can't they find out who posted it?"], ["Không có manh mối", "Người đó đã xin lỗi", "Người đó đã bị bắt"], 0),
        listen("事実と違うと分かっていながら、多くの人が共有しています。", ["事実と違うと分かっていながら、多くの人が共有しています。", "事実と違うと分かっているので、多くの人が共有しません。", "事実と同じだと分かっていながら、多くの人が共有しています。"], 0),
        mc(["B đề xuất làm gì?", "What does B suggest?"], ["Xoá tài khoản", "Tiếp tục phát đi thông tin đúng", "Im lặng"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về mạng xã hội", "Talk to the AI teacher: discussing social media"),
    body: {
      goal: L("Thảo luận về lợi và hại của mạng xã hội: dùng 〜ようがない, 〜ものの, 〜ながらも để nói về giới hạn, nhượng bộ và đối lập.", "Discuss the pros and cons of social media: use 〜ようがない, 〜ものの and 〜ながらも for limits, concession and contrast."),
      mustUse: ["ようがない", "ものの", "ながらも", "かくさん"],
      opener: { t: "SNSの情報は便利な反面、嘘も多いと言われます。あなたはどう思いますか。", vi: "Người ta nói thông tin mạng xã hội tiện lợi nhưng cũng nhiều tin sai. Bạn nghĩ sao?" },
      persona: "buddy",
      sit: "discussion",
      rubric: R(["Dùng đúng 〜ようがない / 〜ものの / 〜ながらも", "Uses 〜ようがない / 〜ものの / 〜ながらも correctly"], ["Nêu cả mặt lợi và mặt hại rõ ràng", "States both pros and cons clearly"], ["Lập luận mạch lạc, trôi chảy", "Coherent, fluent argument"]),
    },
  },
  task: {
    title: L("Bài tập: nêu ý kiến về tin giả", "Task: giving an opinion on fake news"),
    body: {
      kind: "speak",
      prompt: L("Nói 5 đến 6 câu: nêu một điều không thể làm được (〜ようがない), một sự nhượng bộ (〜ものの) và một đối lập (〜ながらも) về thông tin trên mạng.", "Say 5 to 6 sentences: state something impossible (〜ようがない), a concession (〜ものの) and a contrast (〜ながらも) about online information."),
      model: { t: "ネットの情報は便利なものの、嘘も多いです。出所が分からなければ、確かめようがありません。不安を感じながらも、私たちは毎日使っています。", vi: "Thông tin trên mạng tuy tiện lợi nhưng cũng nhiều tin sai. Nếu không biết nguồn thì không có cách nào xác minh. Dù cảm thấy bất an, chúng ta vẫn dùng mỗi ngày." },
      rubric: R(["Dùng đủ ba mẫu câu đúng", "Uses all three patterns correctly"], ["Lập luận rõ, có nhượng bộ và đối lập", "Clear argument with concession and contrast"], ["Nói rõ, ngắt nghỉ tự nhiên", "Clear speech with natural pauses"]),
    },
  },
  test: [
    mc(["\"拡散\" nghĩa là gì?", "What does 拡散 mean?"], ["Lan truyền", "Ẩn danh", "Quy định"], 0),
    mc(["\"信憑性\" nghĩa là gì?", "What does 信憑性 mean?"], ["Tốc độ", "Độ đáng tin", "Tiêu đề"], 1),
    mc(["\"偏り\" nghĩa là gì?", "What does 偏り mean?"], ["Sự thiên lệch", "Người dùng", "Bài đăng"], 0),
    mc(["\"買ったものの、使っていない\" nghĩa là gì?", "What does 買ったものの、使っていない mean?"], ["Vì mua nên dùng", "Tuy mua nhưng không dùng", "Mua để dùng"], 1),
    fill("住所が分からないので、送り___がない。", "よう", ["よう", "わけ", "もの"], ["送る → 送りようがない.", "送る → 送りようがない."]),
    fill("高い___の、品質はあまり良くない。", "もの", ["もの", "こと", "ため"]),
    fill("彼は事実を知って___ながら、何も言わなかった。", "い", ["い", "る", "た"]),
    fill("この店は狭い___も、居心地がいい。", "ながら", ["ながら", "ものの", "くせに"]),
    order(["連絡先が", "分からず、", "連絡の", "しようが", "ない。"]),
    order(["調べて", "みた", "ものの、", "分からなかった。"]),
    listen("匿名の投稿が拡散してしまった。", ["匿名の投稿が拡散してしまった。", "匿名の投稿が削除されてしまった。", "有名な投稿が拡散してしまった。"], 0),
    listen("見出しだけで内容を判断してはいけない。", ["見出しだけで内容を判断してはいけない。", "見出しだけで内容を判断してもいい。", "記事だけで内容を判断してはいけない。"], 0),
  ],
});
