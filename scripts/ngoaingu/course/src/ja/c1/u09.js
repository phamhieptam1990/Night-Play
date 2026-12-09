/* Chương 9: Pháp luật, hợp đồng và văn bản công (〜に際して / 〜に当たり / 〜のもと) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(9, {
  title: L("Pháp luật, hợp đồng và văn bản công", "Law, contracts and public documents"),
  cando: {
    vi: ["Nói \"nhân dịp, khi bắt đầu…\" bằng 〜に際して", "Dùng 〜に当たり trong thông báo trang trọng", "Nói điều kiện, sự chi phối bằng 〜のもと"],
    en: ["I can say \"on the occasion of…\" with 〜に際して", "I can use 〜に当たり in formal notices", "I can express conditions and guidance with 〜のもと"],
  },
  vocab: {
    title: L("Từ vựng: pháp luật và hợp đồng", "Vocabulary: law and contracts"),
    words: [
      W("契約", "keiyaku · けいやく", "hợp đồng", "契約の内容をよく読んでから署名してください。", "Hãy đọc kỹ nội dung hợp đồng rồi hãy ký."),
      W("条項", "jōkō · じょうこう", "điều khoản", "第五条の条項に基づいて、解約することができる。", "Có thể huỷ hợp đồng dựa trên điều khoản thứ năm."),
      W("締結", "teiketsu · ていけつ", "ký kết", "両社は業務提携の契約を締結した。", "Hai công ty đã ký kết hợp đồng hợp tác kinh doanh."),
      W("違反", "ihan · いはん", "vi phạm", "規約に違反した場合は、利用を停止します。", "Trường hợp vi phạm quy định sẽ bị đình chỉ sử dụng."),
      W("署名", "shomei · しょめい", "chữ ký, ký tên", "書類の最後に署名をお願いします。", "Xin hãy ký tên ở cuối hồ sơ."),
      W("届出", "todokede · とどけで", "đăng ký, khai báo", "引っ越しの際は、役所への届出が必要です。", "Khi chuyển nhà cần khai báo với cơ quan hành chính."),
      W("規約", "kiyaku · きやく", "quy ước, điều lệ", "利用規約に同意した上で、登録してください。", "Hãy đồng ý với điều khoản sử dụng rồi mới đăng ký."),
      W("義務", "gimu · ぎむ", "nghĩa vụ", "納税は国民の義務である。", "Nộp thuế là nghĩa vụ của công dân."),
      W("権利", "kenri · けんり", "quyền lợi", "誰にでも、自分の意見を述べる権利がある。", "Ai cũng có quyền nêu ý kiến của mình."),
      W("同意", "dōi · どうい", "đồng ý, chấp thuận", "本人の同意なしに、情報を使ってはならない。", "Không được dùng thông tin khi chưa có sự đồng ý của bản thân."),
      W("有効期限", "yūkō kigen · ゆうこうきげん", "thời hạn hiệu lực", "パスポートの有効期限が切れている。", "Hộ chiếu đã hết thời hạn hiệu lực."),
      W("解約", "kaiyaku · かいやく", "huỷ hợp đồng", "解約の際は、一か月前に連絡してください。", "Khi huỷ hợp đồng, xin hãy báo trước một tháng."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜に際して / 〜に当たり / 〜のもと", "Grammar: 〜に際して / 〜に当たり / 〜のもと"),
    body: {
      point: L("Thời điểm bắt đầu trang trọng và điều kiện chi phối", "Formal starting point and governing condition"),
      rule: L(
        "N／V辞書形 + に際して (に際し／に際しては) = \"nhân dịp, khi bắt đầu…\": nói về lúc bắt đầu một việc quan trọng, trang trọng hơn とき; vế sau là việc cần làm hay lời cảm tạ: 入社に際して、書類を提出する. " +
        "N／V辞書形 + に当たり (に当たって) = \"nhân dịp, khi sắp…\": nghĩa gần giống に際して nhưng thiên về một dịp, cột mốc, hay dùng trong thông báo, lời phát biểu: 開会に当たり、一言申し上げます. Cả hai không dùng cho việc nhỏ thường ngày. " +
        "N + のもと(で／に) = \"dưới…, theo…\": hoàn cảnh, sự chỉ đạo hay điều kiện chi phối hành động: 先生の指導のもとで研究する／法律のもと、全員が平等である.",
        "N / V-dict + に際して (に際し／に際しては) = \"on the occasion of, when starting…\": the start of something important, more formal than とき; the second clause is something to be done or thanks: 入社に際して、書類を提出する. " +
        "N / V-dict + に当たり (に当たって) = \"on the occasion of, upon…\": close to に際して but tied to an occasion or milestone, common in notices and speeches: 開会に当たり、一言申し上げます. Neither is used for small everyday matters. " +
        "N + のもと(で／に) = \"under…\": the circumstance, guidance or condition governing an action: 先生の指導のもとで研究する／法律のもと、全員が平等である."
      ),
      examples: [
        E("ご契約に際して、本人確認書類をご提出ください。", "Khi ký hợp đồng, xin hãy nộp giấy tờ xác minh danh tính."),
        E("海外へ出発するに際して、保険に加入した。", "Khi sắp xuất ngoại tôi đã tham gia bảo hiểm."),
        E("新年度の開始に当たり、ご挨拶申し上げます。", "Nhân dịp bắt đầu năm tài chính mới, tôi xin gửi lời chào."),
        E("工事を始めるに当たって、近隣住民の同意を得た。", "Khi bắt đầu thi công, đã được sự đồng ý của người dân lân cận."),
        E("この研究は、教授の指導のもとで行われた。", "Nghiên cứu này được tiến hành dưới sự hướng dẫn của giáo sư."),
        E("法律のもとでは、誰もが平等に扱われる。", "Dưới pháp luật, ai cũng được đối xử bình đẳng."),
      ],
      quiz: [
        fill("会員登録___際して、規約をお読みください。", "に", ["に", "を", "で"], ["Mẫu đúng: 〜に際して.", "The pattern is 〜に際して."]),
        mc(["\"弁護士の指導のもとで\" nghĩa là gì?", "What does 弁護士の指導のもとで mean?"], ["Dưới sự hướng dẫn của luật sư", "Thay cho luật sư", "Ngoài luật sư"], 0),
        order(["開店に", "当たり、", "ご挨拶", "申し上げます。"]),
        mc(["Câu nào KHÔNG tự nhiên với 〜に際して?", "Which sentence is unnatural with 〜に際して?"], ["昼ごはんに際して、手を洗った。", "入学に際して、書類を出した。", "契約に際して、署名をした。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: nhân viên giải thích hợp đồng thuê nhà", "Listening: an agent explains a lease"),
    body: {
      dialog: [
        D("A", "それでは、契約の内容についてご説明いたします。", "Vậy tôi xin giải thích nội dung hợp đồng."),
        D("B", "お願いします。", "Vâng, nhờ anh."),
        D("A", "ご契約に際して、身分証明書と印鑑をご用意いただきます。", "Khi ký hợp đồng, xin quý khách chuẩn bị giấy tờ tuỳ thân và con dấu."),
        D("B", "分かりました。解約の場合は、どうなりますか。", "Tôi hiểu rồi. Nếu huỷ hợp đồng thì sao?"),
        D("A", "解約に当たっては、二か月前までに書面で届け出る必要があります。", "Khi huỷ hợp đồng, cần thông báo bằng văn bản trước hai tháng."),
        D("B", "規約に違反した場合は、どうなりますか。", "Nếu vi phạm điều khoản thì sao?"),
        D("A", "契約の条項のもと、契約を解除することがあります。", "Theo các điều khoản trong hợp đồng, có thể bị đơn phương chấm dứt hợp đồng."),
        D("B", "なるほど。十分に理解した上で、署名します。", "Ra vậy. Tôi sẽ ký sau khi đã hiểu đầy đủ."),
      ],
      quiz: [
        mc(["Khi ký hợp đồng cần chuẩn bị gì?", "What must be prepared when signing?"], ["Giấy tờ tuỳ thân và con dấu", "Tiền mặt", "Ảnh gia đình"], 0),
        mc(["Khi huỷ hợp đồng phải làm gì?", "What must be done to cancel?"], ["Báo bằng văn bản trước hai tháng", "Báo bằng lời trước một tuần", "Không cần báo"], 0),
        listen("契約に際して、身分証明書をご用意ください。", ["契約に際して、身分証明書をご用意ください。", "契約に当たり、身分証明書をお返しください。", "解約に際して、身分証明書をご用意ください。"], 0),
        mc(["Trường hợp vi phạm điều khoản sẽ thế nào?", "What happens if the rules are violated?"], ["Có thể bị chấm dứt hợp đồng", "Được giảm tiền thuê", "Không có gì xảy ra"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thủ tục và hợp đồng", "Talk to the AI teacher: procedures and contracts"),
    body: {
      goal: L("Trao đổi như ở quầy làm thủ tục: hỏi và giải thích điều cần làm khi ký hợp đồng, huỷ hợp đồng, dùng 〜に際して, 〜に当たり, 〜のもと.", "Talk as at a service counter: ask and explain what is needed when signing or cancelling, using 〜に際して, 〜に当たり and 〜のもと."),
      mustUse: ["に際して", "に当たり", "のもと", "けいやく"],
      opener: { t: "本日はご来店ありがとうございます。ご契約について、何かご不明な点はございますか。", vi: "Cảm ơn quý khách đã đến hôm nay. Quý khách có điểm nào chưa rõ về hợp đồng không ạ?" },
      persona: "buddy",
      sit: "office",
      rubric: R(["Dùng đúng 〜に際して / 〜に当たり / 〜のもと", "Uses 〜に際して / 〜に当たり / 〜のもと correctly"], ["Nêu rõ thủ tục, điều kiện, nghĩa vụ", "States procedures, conditions and duties clearly"], ["Văn phong trang trọng, lịch sự", "Formal, polite register"]),
    },
  },
  task: {
    title: L("Bài tập: giải thích thủ tục", "Task: explaining a procedure"),
    body: {
      kind: "speak",
      prompt: L("Nói 5 đến 6 câu: giải thích điều cần chuẩn bị khi ký hợp đồng (〜に際して), lời chào khi bắt đầu (〜に当たり) và điều kiện chi phối (〜のもと).", "Say 5 to 6 sentences: explain what to prepare when signing (〜に際して), a greeting at the start (〜に当たり) and a governing condition (〜のもと)."),
      model: { t: "ご契約に際して、身分証明書をご用意ください。サービスの開始に当たり、一言ご挨拶申し上げます。この契約は、法律のもとで有効です。", vi: "Khi ký hợp đồng, xin quý khách chuẩn bị giấy tờ tuỳ thân. Nhân dịp bắt đầu dịch vụ, tôi xin gửi lời chào. Hợp đồng này có hiệu lực theo pháp luật." },
      rubric: R(["Dùng đủ ba mẫu câu đúng", "Uses all three patterns correctly"], ["Văn phong trang trọng đúng chỗ", "Formal register used appropriately"], ["Nói rõ, trang trọng", "Clear, formal delivery"]),
    },
  },
  test: [
    mc(["\"締結\" nghĩa là gì?", "What does 締結 mean?"], ["Ký kết", "Huỷ bỏ", "Vi phạm"], 0),
    mc(["\"有効期限\" nghĩa là gì?", "What does 有効期限 mean?"], ["Số điện thoại", "Thời hạn hiệu lực", "Chữ ký"], 1),
    mc(["\"義務\" nghĩa là gì?", "What does 義務 mean?"], ["Nghĩa vụ", "Quyền lợi", "Đồng ý"], 0),
    mc(["\"入社に際して\" nghĩa là gì?", "What does 入社に際して mean?"], ["Sau khi vào công ty", "Nhân dịp vào công ty", "Thay vì vào công ty"], 1),
    fill("開会___当たり、ご挨拶申し上げます。", "に", ["に", "を", "は"], ["Mẫu đúng: 〜に当たり.", "The pattern is 〜に当たり."]),
    fill("先生の指導___もとで、論文を書いた。", "の", ["の", "に", "を"]),
    fill("引っ越し___際して、届出をした。", "に", ["に", "を", "で"]),
    fill("利用規約に___した人だけが、登録できる。", "同意", ["同意", "違反", "解約"]),
    order(["ご契約に", "際して、", "署名を", "お願いします。"]),
    order(["法律の", "もとで", "全員が", "平等だ。"]),
    listen("本人の同意なしに情報を使ってはならない。", ["本人の同意なしに情報を使ってはならない。", "本人の同意があれば情報を使ってはならない。", "本人の同意なしに情報を使ってもよい。"], 0),
    listen("解約の際は、一か月前に連絡してください。", ["解約の際は、一か月前に連絡してください。", "解約の際は、一週間前に連絡してください。", "契約の際は、一か月前に連絡してください。"], 0),
  ],
});
