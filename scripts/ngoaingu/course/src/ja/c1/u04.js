/* Chương 4: Đàm phán và thuyết phục (〜かねない / 〜ざるを得ない / 〜ないではいられない) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(4, {
  title: L("Đàm phán và thuyết phục", "Negotiating and persuading"),
  cando: {
    vi: ["Cảnh báo nguy cơ xấu bằng 〜かねない", "Nói \"đành phải…\" bằng 〜ざるを得ない", "Nói \"không thể không…\" bằng 〜ないではいられない"],
    en: ["I can warn of a bad risk with 〜かねない", "I can say \"have no choice but to…\" with 〜ざるを得ない", "I can say \"cannot help but…\" with 〜ないではいられない"],
  },
  vocab: {
    title: L("Từ vựng: đàm phán", "Vocabulary: negotiation"),
    words: [
      W("交渉", "kōshō · こうしょう", "đàm phán", "価格について交渉します。", "Chúng tôi đàm phán về giá."),
      W("譲歩", "jōho · じょうほ", "nhượng bộ", "双方が少しずつ譲歩しました。", "Hai bên đã nhượng bộ mỗi bên một chút."),
      W("条件", "jōken · じょうけん", "điều kiện", "契約の条件を確認します。", "Tôi xác nhận các điều kiện hợp đồng."),
      W("合意", "gōi · ごうい", "đồng thuận", "ようやく合意に達しました。", "Cuối cùng đã đạt được đồng thuận."),
      W("リスク", "risuku · りすく", "rủi ro", "この計画にはリスクがあります。", "Kế hoạch này có rủi ro."),
      W("撤回", "tekkai · てっかい", "rút lại", "彼は発言を撤回しました。", "Anh ấy đã rút lại phát ngôn."),
      W("妥協", "dakyō · だきょう", "thoả hiệp", "お互いに妥協点を探しました。", "Hai bên cùng tìm điểm thoả hiệp."),
      W("納期", "nōki · のうき", "hạn giao hàng", "納期を一週間延ばしていただけますか。", "Anh có thể lùi hạn giao hàng một tuần được không?"),
      W("反論", "hanron · はんろん", "phản biện", "部長の意見に反論しました。", "Tôi đã phản biện ý kiến của trưởng phòng."),
      W("説得", "settoku · せっとく", "thuyết phục", "彼を説得するのは簡単ではありません。", "Thuyết phục anh ấy không dễ."),
      W("損失", "sonshitsu · そんしつ", "thiệt hại", "この判断は大きな損失を招く恐れがあります。", "Quyết định này có nguy cơ gây thiệt hại lớn."),
      W("強引", "gōin · ごういん", "ép buộc, cưỡng ép", "強引なやり方では信頼を失います。", "Cách làm cưỡng ép sẽ mất lòng tin."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜かねない / 〜ざるを得ない / 〜ないではいられない", "Grammar: 〜かねない / 〜ざるを得ない / 〜ないではいられない"),
    body: {
      point: L("Ba mẫu hay dùng khi thuyết phục và nêu lý do bất khả kháng", "Three patterns for persuading and stating unavoidable reasons"),
      rule: L(
        "V (ます bỏ ます) + かねない = \"có nguy cơ…, rất có thể sẽ…\" (chỉ nói về kết quả xấu): このままでは大きな問題になりかねない. Khác với 〜かねる (không thể, ý lịch sự). " +
        "V ない + ざるを得ない = \"đành phải…, không thể không…\" (bị hoàn cảnh ép buộc): 値上げせざるを得ない. する → せざるを得ない. " +
        "V ない + ないではいられない = \"không thể không…, không nén được\" (cảm xúc, thôi thúc tự nhiên): 笑わないではいられない. Cùng nghĩa với 〜ずにはいられない (chương sau).",
        "V (stem) + かねない = \"may well…, runs the risk of…\" (only negative outcomes): このままでは大きな問題になりかねない. Not to be confused with 〜かねる (cannot, polite refusal). " +
        "V-ない + ざるを得ない = \"have no choice but to…\" (forced by circumstances): 値上げせざるを得ない. する becomes せざるを得ない. " +
        "V-ない + ないではいられない = \"cannot help but…\" (natural emotion or urge): 笑わないではいられない. Same meaning as 〜ずにはいられない (next chapter)."
      ),
      examples: [
        E("この条件を受け入れたら、大きな損失を招きかねません。", "Nếu chấp nhận điều kiện này thì có nguy cơ gây thiệt hại lớn."),
        E("強引なやり方は、相手の信頼を失いかねない。", "Cách làm cưỡng ép có nguy cơ làm mất lòng tin của đối phương."),
        E("原料の価格が上がったので、値上げせざるを得ません。", "Vì giá nguyên liệu tăng nên chúng tôi đành phải tăng giá."),
        E("証拠がある以上、責任を認めざるを得ないだろう。", "Đã có chứng cứ thì chắc đành phải nhận trách nhiệm."),
        E("彼の努力を見たら、応援しないではいられなかった。", "Thấy sự nỗ lực của anh ấy, tôi không thể không cổ vũ."),
        E("この話を聞いて、何か言わないではいられない。", "Nghe chuyện này, tôi không thể không nói gì đó."),
      ],
      quiz: [
        fill("このままでは事故になり___。", "かねない", ["かねない", "かねる", "ざるを得ない"], ["Nguy cơ xấu: 〜かねない.", "A bad risk: 〜かねない."]),
        mc(["\"せざるを得ない\" nghĩa là gì?", "What does せざるを得ない mean?"], ["Đành phải làm", "Không cần làm", "Muốn làm"], 0),
        order(["値上げ", "せざるを", "得ません。"]),
        mc(["Câu nào KHÔNG tự nhiên?", "Which sentence is NOT natural?"], ["このままでは成功しかねない。", "このままでは失敗しかねない。", "このままでは信頼を失いかねない。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: đàm phán giá và hạn giao hàng", "Listening: negotiating price and delivery"),
    body: {
      dialog: [
        D("A", "原料が高騰していますので、価格を上げざるを得ません。", "Vì nguyên liệu tăng mạnh nên chúng tôi đành phải tăng giá."),
        D("B", "今そんなことをしたら、お客様が離れてしまいかねません。", "Nếu làm vậy bây giờ, có nguy cơ khách hàng bỏ đi."),
        D("A", "おっしゃる通りです。では、納期を延ばす代わりに、一割だけ値上げしてはどうでしょう。", "Đúng như anh nói. Vậy thay vì thế, lùi hạn giao hàng và chỉ tăng giá một phần mười thì sao?"),
        D("B", "それなら、検討せざるを得ませんね。", "Nếu vậy thì chúng tôi buộc phải xem xét nhỉ."),
        D("A", "お互いに少しずつ譲歩することが大切だと思います。", "Tôi nghĩ điều quan trọng là hai bên cùng nhượng bộ một chút."),
        D("B", "確かに。部長に相談した上で、明日お返事します。", "Đúng vậy. Tôi sẽ bàn với trưởng phòng rồi trả lời anh vào ngày mai."),
      ],
      quiz: [
        mc(["Vì sao A phải tăng giá?", "Why must A raise the price?"], ["Nguyên liệu tăng mạnh", "Lương nhân viên tăng", "Thuế thay đổi"], 0),
        mc(["B lo ngại điều gì?", "What does B worry about?"], ["Khách hàng bỏ đi", "Hàng giao trễ", "Chất lượng giảm"], 0),
        listen("価格を上げざるを得ません。", ["価格を上げざるを得ません。", "価格を上げかねません。", "価格を下げざるを得ません。"], 0),
        mc(["A đề nghị gì?", "What does A suggest?"], ["Lùi hạn giao và chỉ tăng giá một phần mười", "Giữ nguyên giá", "Huỷ hợp đồng"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: đàm phán", "Talk to the AI teacher: a negotiation"),
    body: {
      goal: L("Đóng vai đàm phán với đối tác, cảnh báo rủi ro và nêu lý do bất khả kháng bằng 〜かねない, 〜ざるを得ない.", "Role-play a negotiation, warning of risks and stating unavoidable reasons with 〜かねない and 〜ざるを得ない."),
      mustUse: ["かねません", "ざるをえません", "じょうほ", "こうしょう"],
      opener: { t: "それでは、価格の件について、御社のお考えをお聞かせください。", vi: "Vậy, về vấn đề giá, xin cho biết suy nghĩ của quý công ty." },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng 〜かねない / 〜ざるを得ない", "Uses 〜かねない / 〜ざるを得ない correctly"], ["Nêu rõ điều kiện, lý do và nhượng bộ", "States conditions, reasons and concessions clearly"], ["Lịch sự, thuyết phục", "Polite and persuasive"]),
    },
  },
  task: {
    title: L("Bài tập: thuyết phục đối tác", "Task: persuading a partner"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: nêu lý do bạn phải thay đổi điều kiện bằng 〜ざるを得ない, cảnh báo rủi ro bằng 〜かねない và đề nghị nhượng bộ.", "Say 4 to 5 sentences: give a reason you must change the terms with 〜ざるを得ない, warn of a risk with 〜かねない and propose a concession."),
      model: { t: "原料が上がったため、価格を見直さざるを得ません。このままでは、品質を維持できなくなりかねません。そこで、納期を延ばす代わりに、少しだけ値上げさせていただきたいです。", vi: "Vì nguyên liệu tăng nên chúng tôi đành phải xem lại giá. Cứ thế này có nguy cơ không giữ được chất lượng. Vì vậy, thay vì lùi hạn giao, mong cho chúng tôi tăng giá một chút." },
      rubric: R(["Dùng đúng 〜かねない và 〜ざるを得ない", "Uses 〜かねない and 〜ざるを得ない correctly"], ["Lý do và đề nghị rõ ràng", "Clear reason and proposal"], ["Lịch sự, tự tin", "Polite and confident"]),
    },
  },
  test: [
    mc(["\"譲歩\" nghĩa là gì?", "What does 譲歩 mean?"], ["Nhượng bộ", "Rút lại", "Đồng thuận"], 0),
    mc(["\"納期\" nghĩa là gì?", "What does 納期 mean?"], ["Hạn giao hàng", "Hợp đồng", "Điều kiện"], 0),
    mc(["\"損失\" nghĩa là gì?", "What does 損失 mean?"], ["Thiệt hại", "Lợi nhuận", "Thương lượng"], 0),
    mc(["\"失敗しかねない\" nghĩa là gì?", "What does 失敗しかねない mean?"], ["Có nguy cơ thất bại", "Chắc chắn thành công", "Không thể thất bại"], 0),
    fill("条件を受け入れ___を得ない。", "ざる", ["ざる", "かね", "ない"]),
    fill("放っておくと、大問題になり___。", "かねない", ["かねない", "ざるを得ない", "かねる"]),
    fill("責任を認め___を得ない。", "ざる", ["ざる", "ない", "かね"]),
    fill("面白くて、笑わ___はいられない。", "ないで", ["ないで", "ずに", "なくて"]),
    order(["このままでは", "信頼を", "失いかねない。"]),
    order(["値上げ", "せざるを", "得ない。"]),
    listen("ようやく合意に達しました。", ["ようやく合意に達しました。", "ようやく合意を撤回しました。", "ようやく合意に反対しました。"], 0),
    listen("強引なやり方では信頼を失います。", ["強引なやり方では信頼を失います。", "強引なやり方では信頼を得ます。", "丁寧なやり方では信頼を失います。"], 0),
  ],
});
