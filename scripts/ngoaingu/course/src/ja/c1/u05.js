/* Chương 5: Cảm xúc và sắc thái (〜ずにはいられない / 〜てやまない / 〜かぎりだ) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(5, {
  title: L("Cảm xúc và sắc thái", "Emotions and nuance"),
  cando: {
    vi: ["Nói \"không kìm được\" bằng 〜ずにはいられない", "Bày tỏ mong ước, tình cảm sâu bằng 〜てやまない", "Nhấn mạnh cảm xúc cực độ bằng 〜かぎりだ"],
    en: ["I can say \"cannot help but\" with 〜ずにはいられない", "I can express lasting hopes or feelings with 〜てやまない", "I can stress extreme emotion with 〜かぎりだ"],
  },
  vocab: {
    title: L("Từ vựng: cảm xúc", "Vocabulary: emotions"),
    words: [
      W("感動", "kandō · かんどう", "xúc động", "その映画に深く感動しました。", "Mình đã xúc động sâu sắc trước bộ phim đó."),
      W("感謝", "kansha · かんしゃ", "biết ơn", "皆様に心から感謝しています。", "Tôi chân thành biết ơn mọi người."),
      W("後悔", "kōkai · こうかい", "hối hận", "あの時の判断を後悔しています。", "Tôi hối hận về quyết định lúc đó."),
      W("羨ましい", "urayamashii · うらやましい", "ghen tị, thèm muốn", "彼の才能が羨ましい。", "Tôi ghen tị với tài năng của anh ấy."),
      W("寂しい", "sabishii · さびしい", "cô đơn, buồn", "友達と別れるのは寂しいです。", "Chia tay bạn bè thật buồn."),
      W("誇り", "hokori · ほこり", "niềm tự hào", "彼は自分の仕事に誇りを持っている。", "Anh ấy tự hào về công việc của mình."),
      W("願い", "negai · ねがい", "ước nguyện", "平和を願ってやみません。", "Tôi luôn mong hoà bình."),
      W("喜び", "yorokobi · よろこび", "niềm vui", "合格の喜びを皆で分かち合った。", "Mọi người cùng chia sẻ niềm vui đỗ."),
      W("切ない", "setsunai · せつない", "xót xa, day dứt", "切ない気持ちになりました。", "Tôi thấy lòng day dứt."),
      W("恥ずかしい", "hazukashii · はずかしい", "xấu hổ", "みんなの前で転んで恥ずかしかった。", "Ngã trước mặt mọi người nên xấu hổ."),
      W("悔しい", "kuyashii · くやしい", "cay cú, tiếc nuối", "あと一点で負けて悔しいです。", "Thua chỉ kém một điểm nên tiếc quá."),
      W("心強い", "kokorozuyoi · こころづよい", "yên tâm, vững dạ", "あなたがいてくれると心強い。", "Có bạn ở đây tôi thấy vững dạ."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜ずにはいられない / 〜てやまない / 〜かぎりだ", "Grammar: 〜ずにはいられない / 〜てやまない / 〜かぎりだ"),
    body: {
      point: L("Ba mẫu bày tỏ cảm xúc mạnh trong văn nói và văn viết", "Three patterns expressing strong emotion in speech and writing"),
      rule: L(
        "V ない(bỏ ない) + ずにはいられない = \"không kìm được mà phải…\" (thôi thúc tự nhiên, ngôi thứ nhất): 笑わずにはいられない. する → せずにはいられない. Cùng nghĩa với 〜ないではいられない. " +
        "V て + やまない = \"mãi mãi…, không ngừng…\" (mong ước, tình cảm lâu dài; trang trọng): 成功を願ってやまない, 尊敬してやまない. Dùng với động từ như 願う, 期待する, 愛する, 尊敬する. " +
        "Tính từ + かぎりだ = \"vô cùng…\" (cảm xúc cực độ, chủ yếu ngôi thứ nhất): 嬉しいかぎりだ, 残念なかぎりだ. Tính từ い giữ い; tính từ な thêm な.",
        "V-ない (drop ない) + ずにはいられない = \"cannot help doing…\" (natural urge, first person): 笑わずにはいられない. する becomes せずにはいられない. Same meaning as 〜ないではいられない. " +
        "V-て + やまない = \"never cease to…\" (lasting hopes or feelings; formal): 成功を願ってやまない, 尊敬してやまない. Used with verbs like 願う, 期待する, 愛する, 尊敬する. " +
        "Adjective + かぎりだ = \"extremely…\" (extreme emotion, mainly first person): 嬉しいかぎりだ, 残念なかぎりだ. い-adjectives keep い; な-adjectives add な."
      ),
      examples: [
        E("その悲しいニュースを聞いて、泣かずにはいられなかった。", "Nghe tin buồn đó, tôi không kìm được nước mắt."),
        E("美味しそうな匂いがして、食べずにはいられない。", "Có mùi thơm ngon quá, tôi không nhịn được mà ăn."),
        E("皆様のご活躍を期待してやみません。", "Tôi luôn mong đợi sự thành công của quý vị."),
        E("亡くなった恩師を今も尊敬してやまない。", "Tôi đến nay vẫn mãi kính trọng người thầy đã mất."),
        E("三年ぶりに友人に会えて、嬉しいかぎりです。", "Gặp lại bạn sau ba năm, tôi vô cùng vui."),
        E("大切な試合に負けて、悔しいかぎりだ。", "Thua trận quan trọng, tôi vô cùng cay cú."),
      ],
      quiz: [
        fill("面白すぎて、笑わ___はいられない。", "ずに", ["ずに", "ないで", "なくて"], ["Dùng ずにはいられない với ない bỏ ない.", "Use ずにはいられない with ない dropped."]),
        mc(["\"成功を願ってやまない\" nghĩa là gì?", "What does 成功を願ってやまない mean?"], ["Luôn mong thành công", "Không thể thành công", "Sợ thành công"], 0),
        order(["嬉しい", "かぎり", "です。"]),
        mc(["Câu nào dùng 〜かぎりだ đúng?", "Which uses 〜かぎりだ correctly?"], ["再会できて、嬉しいかぎりです。", "再会できて、嬉しかぎりです。", "再会できて、嬉しくかぎりです。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: bài phát biểu chia tay", "Listening: a farewell speech"),
    body: {
      dialog: [
        D("A", "皆さん、今日まで本当にありがとうございました。", "Mọi người, cảm ơn thật nhiều cho đến ngày hôm nay."),
        D("A", "この会社を離れるのは寂しいかぎりです。", "Rời công ty này tôi vô cùng buồn."),
        D("B", "部長のお話を聞いていると、感謝せずにはいられません。", "Nghe bài nói của trưởng phòng, tôi không thể không biết ơn."),
        D("A", "こちらこそ、皆さんの活躍を期待してやみません。", "Tôi cũng vậy, tôi luôn mong đợi sự thành công của mọi người."),
        D("B", "新しい職場でも、お元気でいらしてください。", "Ở nơi làm việc mới, xin ngài cũng luôn khoẻ mạnh."),
        D("A", "ありがとう。皆さんと働けたことは、私の誇りです。", "Cảm ơn. Được làm việc cùng mọi người là niềm tự hào của tôi."),
      ],
      quiz: [
        mc(["A cảm thấy thế nào khi rời công ty?", "How does A feel about leaving?"], ["Vô cùng buồn", "Vui mừng", "Giận dữ"], 0),
        mc(["B nói gì về lòng biết ơn?", "What does B say about gratitude?"], ["Không thể không biết ơn", "Không cần biết ơn", "Chưa biết ơn"], 0),
        listen("皆さんの活躍を期待してやみません。", ["皆さんの活躍を期待してやみません。", "皆さんの活躍を期待してはいけません。", "皆さんの失敗を期待してやみません。"], 0),
        mc(["Điều gì là niềm tự hào của A?", "What is A proud of?"], ["Làm việc cùng mọi người", "Lương cao", "Chức vụ"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bày tỏ cảm xúc", "Talk to the AI teacher: expressing feelings"),
    body: {
      goal: L("Kể về một kỷ niệm khó quên, dùng 〜ずにはいられない, 〜てやまない và 〜かぎりだ.", "Tell about an unforgettable memory using 〜ずにはいられない, 〜てやまない and 〜かぎりだ."),
      mustUse: ["ずにはいられ", "てやま", "かぎり", "かんしゃ"],
      opener: { t: "最近、心から感動したことはありますか。", vi: "Gần đây bạn có điều gì khiến mình xúc động từ đáy lòng không?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng đúng 〜ずにはいられない / 〜てやまない / 〜かぎりだ", "Uses 〜ずにはいられない / 〜てやまない / 〜かぎりだ correctly"], ["Diễn đạt cảm xúc cụ thể và tự nhiên", "Expresses feelings concretely and naturally"], ["Tự nhiên, giàu sắc thái", "Natural and nuanced"]),
    },
  },
  task: {
    title: L("Bài tập: lời cảm ơn và chúc mừng", "Task: thanks and congratulations"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: kể một chuyện khiến bạn xúc động, dùng 〜ずにはいられない, bày tỏ mong ước bằng 〜てやまない và nhấn mạnh niềm vui bằng 〜かぎりだ.", "Say 4 to 5 sentences: tell of something touching, use 〜ずにはいられない, express a wish with 〜てやまない and stress joy with 〜かぎりだ."),
      model: { t: "久しぶりに恩師に会えて、嬉しいかぎりでした。先生の話を聞いて、感謝せずにはいられませんでした。これからもお元気でいらっしゃることを願ってやみません。", vi: "Gặp lại thầy cũ sau thời gian dài, tôi vô cùng vui. Nghe thầy nói, tôi không thể không biết ơn. Tôi luôn mong thầy mãi khoẻ mạnh." },
      rubric: R(["Dùng đúng ba mẫu ngữ pháp", "Uses the three patterns correctly"], ["Cảm xúc chân thật, cụ thể", "Genuine, concrete emotion"], ["Giọng ấm áp, tự nhiên", "Warm and natural"]),
    },
  },
  test: [
    mc(["\"後悔\" nghĩa là gì?", "What does 後悔 mean?"], ["Hối hận", "Xúc động", "Xấu hổ"], 0),
    mc(["\"誇り\" nghĩa là gì?", "What does 誇り mean?"], ["Niềm tự hào", "Niềm vui", "Ước nguyện"], 0),
    mc(["\"心強い\" nghĩa là gì?", "What does 心強い mean?"], ["Yên tâm, vững dạ", "Cô đơn", "Xấu hổ"], 0),
    mc(["\"尊敬してやまない\" nghĩa là gì?", "What does 尊敬してやまない mean?"], ["Mãi kính trọng", "Không kính trọng", "Chợt kính trọng"], 0),
    fill("感動して、泣か___はいられなかった。", "ずに", ["ずに", "ないで", "なくて"]),
    fill("皆様の健康を願っ___やみません。", "て", ["て", "で", "に"]),
    fill("合格できて、嬉しい___です。", "かぎり", ["かぎり", "ばかり", "だけ"]),
    fill("この映画を見て、感動___にはいられない。", "せず", ["せず", "しず", "しないず"]),
    order(["その話を", "聞いて", "泣かずには", "いられなかった。"]),
    order(["皆様の", "成功を", "願って", "やみません。"]),
    listen("あと一点で負けて悔しいです。", ["あと一点で負けて悔しいです。", "あと一点で勝って嬉しいです。", "あと二点で負けて悔しいです。"], 0),
    listen("あなたがいてくれると心強い。", ["あなたがいてくれると心強い。", "あなたがいてくれると寂しい。", "あなたがいなくても心強い。"], 0),
  ],
});
