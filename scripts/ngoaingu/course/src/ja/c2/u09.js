/* Chương 9: Diễn văn, lời khai mạc và chào hỏi trang trọng (〜に際して / 〜にあたり / 〜ならびに / 〜の限りです) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(9, {
  title: L("Diễn văn, lời khai mạc và chào hỏi trang trọng", "Speeches, ceremonial addresses and formal greetings"),
  cando: {
    vi: ["Mở đầu và kết thúc một bài phát biểu theo lễ nghi", "Dùng 〜に際して, 〜にあたり, 〜ならびに, 〜の限りです đúng sắc thái", "Gửi lời chúc mừng, cảm ơn, chia buồn trang trọng"],
    en: ["I can open and close a speech in a ceremonial manner", "I can use 〜に際して, 〜にあたり, 〜ならびに and 〜の限りです with the right nuance", "I can offer formal congratulations, thanks and condolences"],
  },
  vocab: {
    title: L("Từ vựng: diễn văn và chào hỏi trang trọng", "Vocabulary: speeches and formal greetings"),
    words: [
      W("式辞", "shikiji · しきじ", "diễn văn tại buổi lễ", "学長が卒業式で式辞を述べた。", "Hiệu trưởng đã đọc diễn văn tại lễ tốt nghiệp."),
      W("祝辞", "shukuji · しゅくじ", "lời chúc mừng", "来賓の方から祝辞をいただいた。", "Chúng tôi đã nhận được lời chúc mừng từ quan khách."),
      W("謝辞", "shaji · しゃじ", "lời cảm tạ", "最後に、皆様に謝辞を申し上げます。", "Cuối cùng, tôi xin gửi lời cảm tạ đến quý vị."),
      W("来賓", "raihin · らいひん", "quan khách", "ご来賓の皆様、本日はありがとうございます。", "Kính thưa quý quan khách, xin cảm ơn quý vị hôm nay."),
      W("開催", "kaisai · かいさい", "tổ chức, khai mạc", "無事に開催できたことを嬉しく思います。", "Tôi rất vui vì đã tổ chức được suôn sẻ."),
      W("恐縮", "kyōshuku · きょうしゅく", "lấy làm áy náy, ngại", "お忙しいところ恐縮ですが、ご出席願います。", "Xin lỗi vì làm phiền lúc quý vị bận, mong quý vị tham dự."),
      W("賜る", "tamawaru · たまわる", "được ban cho (khiêm nhường)", "多大なご支援を賜り、誠にありがとうございます。", "Chân thành cảm ơn đã dành cho sự hỗ trợ to lớn."),
      W("拝啓", "haikei · はいけい", "kính gửi (mở đầu thư)", "手紙は「拝啓」で始まり、「敬具」で終わる。", "Thư bắt đầu bằng 拝啓 và kết thúc bằng 敬具."),
      W("新たな", "aratana · あらたな", "mới (trang trọng)", "新たな門出を迎える皆様に、心よりお祝い申し上げます。", "Xin chân thành chúc mừng quý vị bước vào khởi đầu mới."),
      W("哀悼", "aitō · あいとう", "chia buồn, tưởng niệm", "謹んで哀悼の意を表します。", "Xin kính cẩn bày tỏ lòng thương tiếc."),
      W("謹んで", "tsutsushinde · つつしんで", "kính cẩn", "謹んでお祝い申し上げます。", "Xin kính cẩn chúc mừng."),
      W("今後とも", "kongo tomo · こんごとも", "từ nay về sau cũng", "今後ともご指導のほど、よろしくお願い申し上げます。", "Từ nay về sau mong tiếp tục được chỉ bảo."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜に際して / 〜にあたり / 〜ならびに / 〜の限りです", "Grammar: 〜に際して / 〜にあたり / 〜ならびに / 〜の限りです"),
    body: {
      point: L("Mẫu câu của diễn văn và lễ nghi", "Patterns of speeches and ceremonies"),
      rule: L(
        "〜に際して / 〜にあたり = \"nhân dịp, khi sắp…\" (hành động quan trọng, một lần): 開会に際して、ご挨拶申し上げます. Cả hai đều trang trọng; 〜にあたり nhấn mạnh \"đứng trước thời điểm quan trọng\". " +
        "A ならびに B = \"A và B\" (văn trang trọng, thay と/および cho danh từ cùng loại): 先生方ならびに保護者の皆様. 〜の限りです = \"hết sức…\" gắn với từ cảm xúc: 感謝の限りです, 残念の限りです (ngụ ý \"cực độ\").",
        "〜に際して / 〜にあたり = \"on the occasion of, upon…\" (an important one-off act): 開会に際して、ご挨拶申し上げます. Both are formal; 〜にあたり stresses \"standing before an important moment\". " +
        "A ならびに B = \"A and B\" (formal, in place of と/および for same-type nouns): 先生方ならびに保護者の皆様. 〜の限りです = \"extremely…\" with emotion words: 感謝の限りです, 残念の限りです."
      ),
      examples: [
        E("開会に際しまして、一言ご挨拶申し上げます。", "Nhân dịp khai mạc, tôi xin có đôi lời chào mừng."),
        E("新年度を迎えるにあたり、決意を新たにいたしました。", "Khi đón năm học mới, chúng tôi đã tự hạ quyết tâm mới."),
        E("ご来賓の皆様ならびに保護者の皆様、本日はお越しいただきありがとうございます。", "Kính thưa quý quan khách cùng quý phụ huynh, xin cảm ơn quý vị đã đến hôm nay."),
        E("皆様のご支援に、感謝の限りです。", "Tôi vô cùng biết ơn sự hỗ trợ của quý vị."),
        E("このような結果となり、残念の限りです。", "Kết quả như thế này thật hết sức đáng tiếc."),
        E("退任に際し、これまでのご厚情に深く御礼申し上げます。", "Nhân dịp thôi chức, xin chân thành cảm tạ mọi sự ưu ái từ trước đến nay."),
      ],
      quiz: [
        fill("開会に___して、ご挨拶申し上げます。", "際", ["際", "対", "関"], ["Cần \"際\": 〜に際して = nhân dịp.", "The blank is 際: 〜に際して = on the occasion of."]),
        mc(["\"感謝の限りです\" nghĩa là gì?", "What does 感謝の限りです mean?"], ["Vô cùng biết ơn", "Hết biết ơn", "Hơi biết ơn"], 0),
        order(["先生方", "ならびに", "保護者の皆様"]),
        mc(["Câu nào hợp để mở đầu lễ khai giảng?", "Which opens an opening ceremony?"], ["開会に際して、ご挨拶申し上げます。", "開会のくせに、ご挨拶します。", "開会ばかり、ご挨拶します。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: diễn văn tại lễ tốt nghiệp", "Listening: a graduation address"),
    body: {
      dialog: [
        D("A", "ご来賓の皆様ならびに保護者の皆様、本日はご多用のところ、ご出席を賜り、誠にありがとうございます。", "Kính thưa quý quan khách cùng quý phụ huynh, xin chân thành cảm ơn quý vị đã dành thời gian đến dự hôm nay."),
        D("A", "卒業生の皆さん、卒業おめでとうございます。新たな門出に際し、一言お祝いを申し上げます。", "Các em tốt nghiệp, xin chúc mừng các em. Nhân dịp bước vào khởi đầu mới, tôi xin có đôi lời chúc mừng."),
        D("A", "この三年間、皆さんは多くの困難に直面しながらも、互いに支え合って成長されました。", "Trong ba năm qua, các em đã đối mặt với nhiều khó khăn nhưng vẫn nâng đỡ nhau để trưởng thành."),
        D("A", "社会に出るにあたり、どうか周りへの感謝の気持ちを忘れないでください。", "Khi bước vào xã hội, mong các em đừng quên lòng biết ơn đối với những người xung quanh."),
        D("A", "保護者の皆様のご苦労に、感謝の限りです。", "Với sự vất vả của quý phụ huynh, tôi vô cùng biết ơn."),
        D("A", "最後になりましたが、先生方ならびに関係者の皆様に、心より御礼申し上げます。", "Cuối cùng, xin chân thành cảm ơn quý thầy cô cùng những người liên quan."),
        D("B", "(拍手)", "(Vỗ tay)"),
        D("A", "皆さんの今後の活躍を、心より期待しております。", "Tôi chân thành kỳ vọng vào những thành công của các em từ nay về sau."),
      ],
      quiz: [
        mc(["Đây là bài diễn văn nhân dịp nào?", "What occasion is this speech for?"], ["Lễ tốt nghiệp", "Lễ khai giảng", "Lễ cưới"], 0),
        mc(["Người nói dặn học sinh điều gì khi ra xã hội?", "What does the speaker ask of the graduates?"], ["Đừng quên lòng biết ơn", "Hãy nghỉ ngơi", "Hãy đi du học"], 0),
        listen("社会に出るにあたり、感謝の気持ちを忘れないでください。", ["社会に出るにあたり、感謝の気持ちを忘れないでください。", "社会に出る前に、休んでください。", "感謝は必要ありません。"], 0),
        mc(["Người nói cảm ơn ai cuối cùng?", "Who is thanked last?"], ["Thầy cô và những người liên quan", "Chỉ học sinh", "Chỉ phụ huynh"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phát biểu tại buổi lễ", "Talk to the AI teacher: speaking at a ceremony"),
    body: {
      goal: L("Phát biểu ngắn tại một buổi lễ: chào quan khách, dùng 〜に際して, 〜にあたり, 〜の限りです và lời cảm tạ.", "Give a short ceremony speech: greet guests, use 〜に際して, 〜にあたり, 〜の限りです and a word of thanks."),
      mustUse: ["にさいして", "にあたり", "のかぎりです", "ならびに"],
      opener: { t: "それでは、開会の挨拶をお願いいたします。", vi: "Vậy xin mời ông/bà phát biểu khai mạc." },
      persona: "buddy",
      sit: "event",
      rubric: R(["Dùng đúng 〜に際して / 〜にあたり / 〜の限りです", "Uses 〜に際して / 〜にあたり / 〜の限りです correctly"], ["Có lời chào, nội dung chính và lời cảm tạ", "Has a greeting, main message and thanks"], ["Trang trọng, nhịp nói điềm tĩnh", "Formal, steady pace"]),
    },
  },
  task: {
    title: L("Bài tập: lời khai mạc ngắn", "Task: a short opening address"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu như một lời khai mạc: chào quan khách (ならびに), dùng 〜に際して hoặc 〜にあたり, bày tỏ lòng biết ơn (〜の限りです).", "Say 4 to 5 sentences like an opening address: greet guests (ならびに), use 〜に際して or 〜にあたり, express gratitude (〜の限りです)."),
      model: { t: "ご来賓の皆様ならびに保護者の皆様、本日はお越しいただき、ありがとうございます。開会に際しまして、一言ご挨拶申し上げます。皆様のご支援に、感謝の限りです。", vi: "Kính thưa quý quan khách cùng quý phụ huynh, xin cảm ơn quý vị đã đến hôm nay. Nhân dịp khai mạc, tôi xin có đôi lời chào mừng. Tôi vô cùng biết ơn sự hỗ trợ của quý vị." },
      rubric: R(["Có lời chào, khai mạc và cảm tạ", "Has greeting, opening and thanks"], ["Dùng 〜に際して, 〜の限りです đúng", "Uses 〜に際して and 〜の限りです correctly"], ["Trang trọng, rõ ràng", "Formal and clear"]),
    },
  },
  test: [
    mc(["\"祝辞\" nghĩa là gì?", "What does 祝辞 mean?"], ["Lời chúc mừng", "Lời cảm tạ", "Lời chia buồn"], 0),
    mc(["\"来賓\" nghĩa là gì?", "What does 来賓 mean?"], ["Quan khách", "Học sinh", "Người dẫn"], 0),
    mc(["\"哀悼\" nghĩa là gì?", "What does 哀悼 mean?"], ["Chia buồn, tưởng niệm", "Chúc mừng", "Khai mạc"], 0),
    mc(["\"謹んで\" nghĩa là gì?", "What does 謹んで mean?"], ["Kính cẩn", "Vội vàng", "Thoải mái"], 0),
    fill("新年度を迎える___たり、決意を新たにした。", "にあ", ["にあ", "にお", "にそ"], ["〜にあたり = nhân dịp.", "〜にあたり = on the occasion of."]),
    fill("先生方___びに保護者の皆様、ようこそ。", "なら", ["なら", "おお", "あわ"]),
    fill("皆様のご支援に、感謝の___です。", "限り", ["限り", "上", "割り"]),
    fill("多大なご支援を___り、ありがとうございます。", "賜", ["賜", "与", "受"]),
    order(["開会に", "際しまして、", "ご挨拶申し上げます。"]),
    order(["感謝の", "限りです。"]),
    listen("謹んでお祝い申し上げます。", ["謹んでお祝い申し上げます。", "謹んでお詫び申し上げます。", "お祝いは申し上げません。"], 0),
    listen("今後ともよろしくお願い申し上げます。", ["今後ともよろしくお願い申し上げます。", "今後はお願いしません。", "今回だけお願いします。"], 0),
  ],
});
