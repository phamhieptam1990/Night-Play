/* Chương 6: Môi trường và công nghệ (〜をはじめ / 〜に伴い / 〜にわたって) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(6, {
  title: L("Môi trường và công nghệ", "Environment and technology"),
  cando: {
    vi: ["Nêu ví dụ tiêu biểu bằng 〜をはじめ", "Nói về sự thay đổi đi kèm bằng 〜に伴い", "Nói về phạm vi thời gian, không gian bằng 〜にわたって"],
    en: ["I can name a representative example with 〜をはじめ", "I can describe accompanying change with 〜に伴い", "I can express a span of time or space with 〜にわたって"],
  },
  vocab: {
    title: L("Từ vựng: môi trường và công nghệ", "Vocabulary: environment and technology"),
    words: [
      W("温室効果ガス", "onshitsu kōka gasu · おんしつこうかガス", "khí nhà kính", "温室効果ガスの排出量を大幅に減らす必要があります。", "Cần giảm mạnh lượng phát thải khí nhà kính."),
      W("再生可能エネルギー", "saisei kanō enerugī · さいせいかのうエネルギー", "năng lượng tái tạo", "再生可能エネルギーの利用が急速に広がっています。", "Việc sử dụng năng lượng tái tạo đang lan rộng nhanh chóng."),
      W("脱炭素", "datsu tanso · だつたんそ", "phi carbon hoá", "多くの企業が脱炭素社会の実現を目指しています。", "Nhiều doanh nghiệp đặt mục tiêu hiện thực hoá xã hội phi carbon."),
      W("持続可能", "jizoku kanō · じぞくかのう", "bền vững", "持続可能な開発には、長期的な視点が欠かせません。", "Phát triển bền vững không thể thiếu tầm nhìn dài hạn."),
      W("排出", "haishutsu · はいしゅつ", "phát thải, thải ra", "工場からの排出が環境に悪影響を与えている。", "Khí thải từ nhà máy đang gây ảnh hưởng xấu đến môi trường."),
      W("技術革新", "gijutsu kakushin · ぎじゅつかくしん", "đổi mới công nghệ", "技術革新によって、生産効率が飛躍的に向上した。", "Nhờ đổi mới công nghệ mà hiệu suất sản xuất tăng vọt."),
      W("自動化", "jidōka · じどうか", "tự động hoá", "工場の自動化が進み、人手が減っています。", "Nhà máy ngày càng tự động hoá nên nhân công giảm đi."),
      W("人工知能", "jinkō chinō · じんこうちのう", "trí tuệ nhân tạo", "人工知能の発達は、雇用のあり方を変えつつある。", "Sự phát triển của trí tuệ nhân tạo đang dần thay đổi cách thức việc làm."),
      W("普及", "fukyū · ふきゅう", "phổ cập, lan rộng", "電気自動車の普及には、充電設備の整備が必要だ。", "Để xe điện phổ cập cần hoàn thiện hạ tầng sạc."),
      W("資源", "shigen · しげん", "tài nguyên", "限りある資源を大切に使わなければならない。", "Phải sử dụng tiết kiệm nguồn tài nguyên có hạn."),
      W("廃棄物", "haikibutsu · はいきぶつ", "chất thải", "産業廃棄物の処理は、企業の重要な責任である。", "Xử lý chất thải công nghiệp là trách nhiệm quan trọng của doanh nghiệp."),
      W("気候変動", "kikō hendō · きこうへんどう", "biến đổi khí hậu", "気候変動の影響は、世界各地で深刻になっている。", "Ảnh hưởng của biến đổi khí hậu đang trở nên nghiêm trọng ở khắp nơi."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜をはじめ / 〜に伴い / 〜にわたって", "Grammar: 〜をはじめ / 〜に伴い / 〜にわたって"),
    body: {
      point: L("Nêu ví dụ tiêu biểu, thay đổi đi kèm và phạm vi", "A representative example, accompanying change and span"),
      rule: L(
        "N1をはじめ(として), N2… = \"bắt đầu từ N1, (và) N2…\": lấy N1 làm ví dụ tiêu biểu nhất trong một nhóm; N1 là cái đứng đầu hoặc tiêu biểu, vế sau là cả nhóm: 社長をはじめ、社員全員が参加した. " +
        "N／V辞書形 + に伴い (に伴って) = \"cùng với…\": hai thay đổi diễn ra song song, thường dùng trong văn viết, báo chí: 人口の減少に伴い、市場も縮小している. " +
        "N + にわたり／にわたって／にわたる = \"suốt, trải rộng\": nói phạm vi thời gian, không gian hay số lần, thường đi với từ chỉ quy mô lớn: 三日間にわたって議論した. Bổ nghĩa danh từ dùng にわたる: 長期にわたる調査.",
        "N1をはじめ(として), N2… = \"starting with N1 (and) N2…\": N1 is the most representative member of a group: 社長をはじめ、社員全員が参加した. " +
        "N / V-dict + に伴い (に伴って) = \"along with…\": two changes happening in parallel, common in writing and news: 人口の減少に伴い、市場も縮小している. " +
        "N + にわたり／にわたって／にわたる = \"spanning, across\": a range of time, space or number of times, usually something large: 三日間にわたって議論した. Before a noun use にわたる: 長期にわたる調査."
      ),
      examples: [
        E("東京をはじめ、全国の主要都市で調査が行われた。", "Cuộc khảo sát được tiến hành ở các thành phố lớn trên cả nước, bắt đầu từ Tokyo."),
        E("この会社は、環境問題をはじめとする社会課題に取り組んでいる。", "Công ty này giải quyết các vấn đề xã hội, tiêu biểu là vấn đề môi trường."),
        E("技術の進歩に伴い、働き方も大きく変化した。", "Cùng với tiến bộ công nghệ, cách làm việc cũng thay đổi lớn."),
        E("人口が増えるに伴って、ごみの量も増加している。", "Cùng với dân số tăng, lượng rác cũng tăng theo."),
        E("この地域では、数十年にわたって大気汚染が続いている。", "Ở khu vực này ô nhiễm không khí kéo dài suốt nhiều chục năm."),
        E("台風の影響で、関東全域にわたり大雨が降った。", "Do ảnh hưởng của bão, mưa lớn đã xảy ra trên toàn vùng Kanto."),
      ],
      quiz: [
        fill("社長___、社員全員が環境活動に参加した。", "をはじめ", ["をはじめ", "に伴い", "にわたり"], ["社長 là người đứng đầu, tiêu biểu trong nhóm \"toàn thể nhân viên\": dùng 〜をはじめ.", "社長 is the representative of the group, so use 〜をはじめ."]),
        mc(["\"景気の回復に伴い\" nghĩa là gì?", "What does 景気の回復に伴い mean?"], ["Cùng với việc kinh tế phục hồi", "Bất chấp kinh tế phục hồi", "Để kinh tế phục hồi"], 0),
        order(["調査は", "五年間に", "わたって", "行われた。"]),
        mc(["Câu nào nói về phạm vi thời gian dài?", "Which sentence expresses a long span of time?"], ["長期にわたる研究が続いた。", "長期をはじめ研究が続いた。", "長期に伴う研究が続いた。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: họp về chiến lược môi trường", "Listening: a meeting on an environmental strategy"),
    body: {
      dialog: [
        D("A", "今年度の環境対策について、報告をお願いします。", "Xin hãy báo cáo về các biện pháp môi trường của năm nay."),
        D("B", "はい。本社をはじめ、全国の工場で省エネ設備を導入しました。", "Vâng. Chúng tôi đã đưa thiết bị tiết kiệm năng lượng vào các nhà máy trên cả nước, bắt đầu từ trụ sở chính."),
        D("A", "効果はどうでしたか。", "Hiệu quả thế nào?"),
        D("B", "設備の導入に伴い、電気の使用量は一割ほど減りました。", "Cùng với việc đưa thiết bị vào, lượng điện sử dụng đã giảm khoảng một phần mười."),
        D("A", "それは良い結果ですね。今後の計画は。", "Kết quả tốt đấy. Kế hoạch sắp tới thì sao?"),
        D("B", "三年間にわたって、段階的に再生可能エネルギーへ切り替える予定です。", "Chúng tôi dự định chuyển dần sang năng lượng tái tạo suốt ba năm."),
        D("A", "費用の面は心配ありませんか。", "Về chi phí có vấn đề gì không?"),
        D("B", "初期費用はかかりますが、長期にわたって見れば、十分に回収できると考えています。", "Có chi phí ban đầu, nhưng nhìn về lâu dài chúng tôi cho rằng hoàn toàn thu hồi được."),
      ],
      quiz: [
        mc(["Thiết bị tiết kiệm năng lượng đã được đưa vào đâu?", "Where was the energy-saving equipment introduced?"], ["Chỉ ở trụ sở chính", "Ở các nhà máy trên cả nước, bắt đầu từ trụ sở chính", "Chỉ ở một nhà máy"], 1),
        mc(["Lượng điện sử dụng thay đổi ra sao?", "How did electricity use change?"], ["Giảm khoảng một phần mười", "Tăng một phần mười", "Không đổi"], 0),
        listen("三年間にわたって、段階的に切り替える予定です。", ["三年間にわたって、段階的に切り替える予定です。", "三年間に伴って、段階的に切り替える予定です。", "三年間をはじめ、段階的に切り替える予定です。"], 0),
        mc(["B nghĩ gì về chi phí?", "What does B think about the cost?"], ["Không thể thu hồi", "Về lâu dài có thể thu hồi đủ", "Không có chi phí ban đầu"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thảo luận về môi trường", "Talk to the AI teacher: discussing the environment"),
    body: {
      goal: L("Thảo luận một vấn đề môi trường hoặc công nghệ: nêu ví dụ tiêu biểu, thay đổi đi kèm và phạm vi thời gian bằng 〜をはじめ, 〜に伴い, 〜にわたって.", "Discuss an environmental or technology issue: give representative examples, accompanying changes and spans with 〜をはじめ, 〜に伴い and 〜にわたって."),
      mustUse: ["をはじめ", "に伴い", "にわたって", "ぎじゅつかくしん"],
      opener: { t: "近年、環境問題が深刻になっています。あなたはどのような対策が必要だと思いますか。", vi: "Những năm gần đây vấn đề môi trường ngày càng nghiêm trọng. Bạn cho rằng cần những biện pháp nào?" },
      persona: "buddy",
      sit: "discussion",
      rubric: R(["Dùng đúng 〜をはじめ / 〜に伴い / 〜にわたって", "Uses 〜をはじめ / 〜に伴い / 〜にわたって correctly"], ["Lập luận có ví dụ và nguyên nhân rõ ràng", "Argues with clear examples and causes"], ["Văn phong trang trọng, trôi chảy", "Formal register, fluent delivery"]),
    },
  },
  task: {
    title: L("Bài tập: trình bày chính sách môi trường", "Task: presenting an environmental policy"),
    body: {
      kind: "speak",
      prompt: L("Nói 5 đến 6 câu: nêu một ví dụ tiêu biểu (〜をはじめ), một thay đổi đi kèm (〜に伴い) và một kế hoạch dài hạn (〜にわたって).", "Say 5 to 6 sentences: give a representative example (〜をはじめ), an accompanying change (〜に伴い) and a long-term plan (〜にわたって)."),
      model: { t: "電気自動車をはじめ、環境に優しい技術が広まっています。普及に伴い、充電設備の整備も進んでいます。今後十年にわたって、脱炭素に向けた取り組みが続くでしょう。", vi: "Bắt đầu từ xe điện, các công nghệ thân thiện môi trường đang lan rộng. Cùng với sự phổ cập, việc hoàn thiện hạ tầng sạc cũng tiến triển. Trong suốt mười năm tới, các nỗ lực hướng đến phi carbon sẽ tiếp tục." },
      rubric: R(["Dùng đủ ba mẫu câu đúng", "Uses all three patterns correctly"], ["Câu trang trọng, mạch lạc", "Formal, coherent sentences"], ["Nói rõ, ngắt nghỉ tự nhiên", "Clear speech with natural pauses"]),
    },
  },
  test: [
    mc(["\"排出\" nghĩa là gì?", "What does 排出 mean?"], ["Phát thải", "Phổ cập", "Tự động hoá"], 0),
    mc(["\"持続可能\" nghĩa là gì?", "What does 持続可能 mean?"], ["Nguy hiểm", "Bền vững", "Miễn phí"], 1),
    mc(["\"技術革新\" nghĩa là gì?", "What does 技術革新 mean?"], ["Đổi mới công nghệ", "Chất thải", "Tài nguyên"], 0),
    mc(["\"人口の増加に伴い\" nghĩa là gì?", "What does 人口の増加に伴い mean?"], ["Bất chấp dân số tăng", "Cùng với dân số tăng", "Để dân số tăng"], 1),
    fill("山田さん___、チーム全員が賞を受けた。", "をはじめ", ["をはじめ", "に伴い", "をめぐり"], ["山田さん là đại diện của cả nhóm: 〜をはじめ.", "山田さん represents the group: 〜をはじめ."]),
    fill("人口の減少___、学校の数も減っている。", "に伴い", ["に伴い", "をはじめ", "にわたり"]),
    fill("調査は全国___わたって実施された。", "に", ["に", "を", "で"]),
    fill("長期___わたる研究が実を結んだ。", "に", ["に", "が", "を"]),
    order(["景気の", "回復に", "伴い、", "雇用も", "増えた。"]),
    order(["数年に", "わたって", "工事が", "続いた。"]),
    listen("気候変動の影響は深刻になっている。", ["気候変動の影響は深刻になっている。", "気候変動の影響は軽くなっている。", "技術革新の影響は深刻になっている。"], 0),
    listen("再生可能エネルギーの利用が広がっています。", ["再生可能エネルギーの利用が広がっています。", "再生可能エネルギーの利用が減っています。", "再生可能資源の利用が広がっています。"], 0),
  ],
});
