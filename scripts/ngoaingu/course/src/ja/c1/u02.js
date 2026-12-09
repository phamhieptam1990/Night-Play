/* Chương 2: Tin tức và vấn đề xã hội (〜をめぐって / 〜に関して / 〜に対して) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(2, {
  title: L("Tin tức và vấn đề xã hội", "News and social issues"),
  cando: {
    vi: ["Nêu chủ đề tranh luận bằng 〜をめぐって", "Nói \"liên quan đến…\" bằng 〜に関して", "Nêu đối tượng, thái độ bằng 〜に対して"],
    en: ["I can name a point of debate with 〜をめぐって", "I can say \"concerning…\" with 〜に関して", "I can mark an object or attitude with 〜に対して"],
  },
  vocab: {
    title: L("Từ vựng: tin tức và xã hội", "Vocabulary: news and society"),
    words: [
      W("少子高齢化", "shōshi kōreika · しょうしこうれいか", "già hoá dân số, ít con", "少子高齢化が社会問題になっています。", "Dân số già hoá và ít con đang thành vấn đề xã hội."),
      W("格差", "kakusa · かくさ", "chênh lệch, khoảng cách", "所得の格差が広がっています。", "Chênh lệch thu nhập đang ngày càng lớn."),
      W("政策", "seisaku · せいさく", "chính sách", "政府は新しい政策を発表しました。", "Chính phủ đã công bố chính sách mới."),
      W("世論", "yoron · よろん", "dư luận", "世論は賛成と反対に分かれています。", "Dư luận chia thành đồng tình và phản đối."),
      W("議論", "giron · ぎろん", "tranh luận", "法案について活発な議論が行われました。", "Đã có cuộc tranh luận sôi nổi về dự luật."),
      W("対策", "taisaku · たいさく", "biện pháp đối phó", "自治体は災害対策を強化します。", "Chính quyền địa phương tăng cường biện pháp phòng chống thiên tai."),
      W("報道", "hōdō · ほうどう", "đưa tin", "その事件は大きく報道されました。", "Vụ việc đó được đưa tin rất rộng."),
      W("影響", "eikyō · えいきょう", "ảnh hưởng", "物価の上昇は家計に影響を与えます。", "Giá cả tăng ảnh hưởng đến chi tiêu gia đình."),
      W("課題", "kadai · かだい", "vấn đề cần giải quyết", "人手不足が大きな課題です。", "Thiếu nhân lực là vấn đề lớn."),
      W("抗議", "kōgi · こうぎ", "phản đối, kháng nghị", "市民は増税に抗議しました。", "Người dân đã phản đối việc tăng thuế."),
      W("改正", "kaisei · かいせい", "sửa đổi (luật)", "法律の改正案が国会に提出されました。", "Dự thảo sửa luật đã được trình lên Quốc hội."),
      W("深刻", "shinkoku · しんこく", "nghiêm trọng", "環境問題はますます深刻になっています。", "Vấn đề môi trường ngày càng nghiêm trọng."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜をめぐって / 〜に関して / 〜に対して", "Grammar: 〜をめぐって / 〜に関して / 〜に対して"),
    body: {
      point: L("Ba mẫu thường gặp trong bản tin, báo chí", "Three patterns common in news and newspapers"),
      rule: L(
        "N をめぐって = \"xoay quanh N\" (có tranh cãi, đối lập): 増税をめぐって議論が続いている. Thường đi với các từ như 議論, 対立, 争い. " +
        "N に関して = \"về N, liên quan đến N\" (trung tính, trang trọng): この問題に関して、ご意見をお聞かせください. Dạng bổ nghĩa: N に関する + danh từ. " +
        "N に対して = \"đối với N\" (đối tượng của hành động hay thái độ): 若者に対して支援を行う. Cũng dùng để đối chiếu: 去年に対して今年は…. Dạng bổ nghĩa: N に対する + danh từ.",
        "N をめぐって = \"revolving around N\" (with dispute or conflict): 増税をめぐって議論が続いている. Often with 議論, 対立, 争い. " +
        "N に関して = \"regarding N\" (neutral, formal): この問題に関して、ご意見をお聞かせください. Modifier form: N に関する + noun. " +
        "N に対して = \"toward N\" (target of an action or attitude): 若者に対して支援を行う. Also for contrast: 去年に対して今年は…. Modifier form: N に対する + noun."
      ),
      examples: [
        E("新しい空港の建設をめぐって、住民の意見が分かれている。", "Về việc xây sân bay mới, ý kiến của người dân bị chia rẽ."),
        E("教育改革をめぐる議論が国会で続いています。", "Cuộc tranh luận xoay quanh cải cách giáo dục vẫn tiếp diễn ở Quốc hội."),
        E("事故の原因に関して、警察が調査を進めている。", "Cảnh sát đang điều tra về nguyên nhân vụ tai nạn."),
        E("環境問題に関する報道が増えました。", "Các bản tin liên quan đến vấn đề môi trường đã nhiều lên."),
        E("政府の発表に対して、市民から批判の声が上がった。", "Trước thông báo của chính phủ, người dân đã lên tiếng chỉ trích."),
        E("都市部の人口増加に対して、地方では人口が減り続けている。", "Trái với dân số tăng ở thành thị, dân số ở nông thôn liên tục giảm."),
      ],
      quiz: [
        fill("増税___、世論が二つに分かれている。", "をめぐって", ["をめぐって", "に関する", "に対する"], ["Có tranh cãi, đối lập: をめぐって.", "A dispute is involved: をめぐって."]),
        mc(["\"〜に関して\" khác 〜をめぐって ở điểm nào?", "How does 〜に関して differ from 〜をめぐって?"], ["Trung tính, không nhất thiết có tranh cãi", "Luôn mang nghĩa phản đối", "Chỉ dùng với người"], 0),
        order(["事故の", "原因に", "関して", "調査が", "行われた。"]),
        mc(["Câu nào đúng?", "Which sentence is correct?"], ["環境に関する本を読んだ。", "環境に関して本を読んだ人。", "環境に関するを読んだ。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: bản tin buổi tối", "Listening: the evening news"),
    body: {
      dialog: [
        D("A", "今夜のニュースです。消費税の引き上げをめぐって、与野党の対立が深まっています。", "Bản tin tối nay. Xoay quanh việc tăng thuế tiêu dùng, sự đối lập giữa đảng cầm quyền và đối lập ngày càng sâu."),
        D("B", "この問題に関して、世論調査の結果はどうなっていますか。", "Về vấn đề này, kết quả thăm dò dư luận thế nào?"),
        D("A", "賛成は三割、反対は六割でした。政府に対して、慎重な対応を求める声が多いです。", "Đồng tình ba phần mười, phản đối sáu phần mười. Nhiều ý kiến yêu cầu chính phủ ứng xử thận trọng."),
        D("B", "若い世代の反応はどうですか。", "Phản ứng của thế hệ trẻ thế nào?"),
        D("A", "若者に対して、負担が大きすぎるという意見が目立ちます。", "Nổi bật là ý kiến cho rằng gánh nặng đặt lên giới trẻ quá lớn."),
        D("B", "続いて、天気予報です。", "Tiếp theo là dự báo thời tiết."),
      ],
      quiz: [
        mc(["Chủ đề tranh cãi là gì?", "What is the dispute about?"], ["Việc tăng thuế tiêu dùng", "Việc xây sân bay", "Cải cách giáo dục"], 0),
        mc(["Tỷ lệ phản đối là bao nhiêu?", "What share opposed?"], ["Sáu phần mười", "Ba phần mười", "Một nửa"], 0),
        listen("政府に対して、慎重な対応を求める声が多いです。", ["政府に対して、慎重な対応を求める声が多いです。", "政府に関して、慎重な対応を求める声が多いです。", "政府に対して、早い対応を求める声が多いです。"], 0),
        mc(["Ý kiến nổi bật của giới trẻ?", "What do younger people stress?"], ["Gánh nặng quá lớn", "Hoàn toàn đồng tình", "Không quan tâm"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thảo luận một vấn đề xã hội", "Talk to the AI teacher: discussing a social issue"),
    body: {
      goal: L("Trình bày ý kiến về một vấn đề xã hội, dùng 〜をめぐって, 〜に関して và 〜に対して.", "Give your opinion on a social issue using 〜をめぐって, 〜に関して and 〜に対して."),
      mustUse: ["をめぐって", "に関して", "に対して", "せいさく"],
      opener: { t: "最近のニュースで、気になった社会問題はありますか。", vi: "Trong tin tức gần đây, có vấn đề xã hội nào bạn quan tâm không?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜をめぐって / 〜に関して / 〜に対して", "Uses 〜をめぐって / 〜に関して / 〜に対して correctly"], ["Nêu rõ vấn đề, ý kiến và lý do", "States the issue, opinion and reason clearly"], ["Văn phong trang trọng, mạch lạc", "Formal and coherent"]),
    },
  },
  task: {
    title: L("Bài tập: bình luận một bản tin", "Task: commenting on a news item"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: chọn một vấn đề xã hội, nêu điểm tranh cãi bằng 〜をめぐって, nói về chính sách bằng 〜に関して và nêu thái độ bằng 〜に対して.", "Say 4 to 5 sentences: choose a social issue, name the dispute with 〜をめぐって, discuss a policy with 〜に関して and state an attitude with 〜に対して."),
      model: { t: "少子化対策をめぐって、議論が続いています。この問題に関して、政府は新しい政策を発表しました。しかし、若者に対する支援はまだ十分ではないと思います。", vi: "Xoay quanh đối sách chống ít con, tranh luận vẫn tiếp diễn. Về vấn đề này, chính phủ đã công bố chính sách mới. Tuy nhiên, tôi nghĩ hỗ trợ dành cho giới trẻ vẫn chưa đủ." },
      rubric: R(["Dùng đúng ba mẫu ngữ pháp", "Uses the three patterns correctly"], ["Lập luận rõ ràng, có ý kiến", "Argues clearly with an opinion"], ["Giọng trang trọng, ít ngắt quãng", "Formal tone, few pauses"]),
    },
  },
  test: [
    mc(["\"格差\" nghĩa là gì?", "What does 格差 mean?"], ["Chênh lệch", "Chính sách", "Dư luận"], 0),
    mc(["\"世論\" nghĩa là gì?", "What does 世論 mean?"], ["Dư luận", "Tranh luận", "Phản đối"], 0),
    mc(["\"改正\" nghĩa là gì?", "What does 改正 mean?"], ["Sửa đổi (luật)", "Đưa tin", "Biện pháp"], 0),
    mc(["Câu nào có nghĩa \"về vấn đề này\"?", "Which means \"regarding this issue\"?"], ["この問題に関して", "この問題をめぐって", "この問題に対して"], 0),
    fill("新空港の建設___、住民が対立している。", "をめぐって", ["をめぐって", "に関する", "に対する"]),
    fill("環境問題___報道が増えた。", "に関する", ["に関する", "をめぐって", "に対して"]),
    fill("政府の政策___、批判が出た。", "に対して", ["に対して", "をめぐって", "に関する"]),
    fill("深刻な問題___なっている。", "に", ["に", "を", "で"]),
    order(["増税", "をめぐって", "議論が", "続いている。"]),
    order(["若者に", "対する", "支援を", "強化する。"]),
    listen("法律の改正案が国会に提出されました。", ["法律の改正案が国会に提出されました。", "法律の改正案が国会で否決されました。", "法律の改正案が市役所に提出されました。"], 0),
    listen("人手不足が大きな課題です。", ["人手不足が大きな課題です。", "人手不足が大きな問題ではありません。", "人口不足が大きな課題です。"], 0),
  ],
});
