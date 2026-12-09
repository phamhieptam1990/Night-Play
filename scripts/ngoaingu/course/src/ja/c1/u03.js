/* Chương 3: Viết luận văn và báo cáo (〜に基づく / 〜に応じて / 〜をもとに) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(3, {
  title: L("Viết luận văn và báo cáo", "Writing papers and reports"),
  cando: {
    vi: ["Nêu căn cứ bằng 〜に基づく", "Nói \"tuỳ theo…\" bằng 〜に応じて", "Nêu tư liệu gốc bằng 〜をもとに"],
    en: ["I can state grounds with 〜に基づく", "I can say \"depending on…\" with 〜に応じて", "I can name source material with 〜をもとに"],
  },
  vocab: {
    title: L("Từ vựng: luận văn và báo cáo", "Vocabulary: papers and reports"),
    words: [
      W("論文", "ronbun · ろんぶん", "luận văn, bài báo khoa học", "大学院で論文を書いています。", "Mình đang viết luận văn ở bậc sau đại học."),
      W("仮説", "kasetsu · かせつ", "giả thuyết", "実験で仮説を検証しました。", "Tôi đã kiểm chứng giả thuyết bằng thí nghiệm."),
      W("調査", "chōsa · ちょうさ", "điều tra, khảo sát", "アンケート調査を実施しました。", "Chúng tôi đã tiến hành khảo sát bằng bảng hỏi."),
      W("結果", "kekka · けっか", "kết quả", "調査の結果を表にまとめます。", "Tôi tổng hợp kết quả khảo sát thành bảng."),
      W("考察", "kōsatsu · こうさつ", "phần bàn luận", "最後に考察を述べます。", "Cuối cùng tôi trình bày phần bàn luận."),
      W("先行研究", "senkō kenkyū · せんこうけんきゅう", "nghiên cứu đi trước", "先行研究を丁寧に読む必要があります。", "Cần đọc kỹ các nghiên cứu đi trước."),
      W("根拠", "konkyo · こんきょ", "căn cứ", "主張には明確な根拠が必要です。", "Luận điểm cần có căn cứ rõ ràng."),
      W("引用", "in'yō · いんよう", "trích dẫn", "他の論文から引用する場合は出典を示します。", "Khi trích từ bài khác thì ghi rõ nguồn."),
      W("傾向", "keikō · けいこう", "xu hướng", "若者の読書量は減少する傾向にあります。", "Lượng đọc sách của giới trẻ có xu hướng giảm."),
      W("検証", "kenshō · けんしょう", "kiểm chứng", "この方法の有効性を検証します。", "Tôi kiểm chứng tính hiệu quả của phương pháp này."),
      W("要旨", "yōshi · ようし", "tóm tắt", "論文の要旨を二百字で書いてください。", "Hãy viết tóm tắt luận văn trong hai trăm chữ."),
      W("今後の課題", "kongo no kadai · こんごのかだい", "việc cần làm tiếp", "今後の課題として、対象を広げることが挙げられる。", "Một việc cần làm tiếp là mở rộng đối tượng."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜に基づく / 〜に応じて / 〜をもとに", "Grammar: 〜に基づく / 〜に応じて / 〜をもとに"),
    body: {
      point: L("Ba mẫu nền tảng của văn viết học thuật", "Three foundational patterns of academic writing"),
      rule: L(
        "N に基づいて / N に基づく + N = \"dựa trên N\" (nhấn mạnh căn cứ, quy tắc, sự thật): 事実に基づいて判断する, 調査に基づく報告. " +
        "N に応じて = \"tuỳ theo N, ứng với N\" (thay đổi theo mức độ hay hoàn cảnh): 年齢に応じて内容を変える. " +
        "N をもとに(して) = \"lấy N làm tư liệu gốc\" (chất liệu để sáng tạo hay suy ra): 実験データをもとに論文を書く. Khác 〜に基づく: をもとに thiên về nguyên liệu, 〜に基づく thiên về chuẩn mực, căn cứ.",
        "N に基づいて / N に基づく + N = \"based on N\" (stresses grounds, rules, facts): 事実に基づいて判断する, 調査に基づく報告. " +
        "N に応じて = \"depending on N\" (varying with degree or circumstance): 年齢に応じて内容を変える. " +
        "N をもとに(して) = \"using N as source material\" (raw material to create or infer from): 実験データをもとに論文を書く. Unlike 〜に基づく, をもとに stresses material, 〜に基づく stresses standards and grounds."
      ),
      examples: [
        E("この論文は、二年間の調査に基づいて書かれている。", "Bài luận văn này được viết dựa trên hai năm khảo sát."),
        E("法律に基づく判断でなければ、認められない。", "Nếu không phải phán đoán dựa trên luật thì không được chấp nhận."),
        E("参加者の経験に応じて、課題の難易度を変えた。", "Chúng tôi đổi độ khó của bài tuỳ theo kinh nghiệm của người tham gia."),
        E("需要に応じて、生産量を調整する。", "Điều chỉnh sản lượng tuỳ theo nhu cầu."),
        E("アンケートの結果をもとに、改善案を作成した。", "Dựa trên kết quả bảng hỏi, chúng tôi đã lập phương án cải thiện."),
        E("先行研究をもとにして、新しい仮説を立てた。", "Lấy các nghiên cứu đi trước làm tư liệu, tôi đã lập giả thuyết mới."),
      ],
      quiz: [
        fill("事実___基づいて判断する。", "に", ["に", "を", "で"], ["Mẫu là 〜に基づいて.", "The pattern is 〜に基づいて."]),
        mc(["\"年齢に応じて\" nghĩa là gì?", "What does 年齢に応じて mean?"], ["Tuỳ theo độ tuổi", "Dù có tuổi", "Bất kể tuổi"], 0),
        order(["調査の", "結果を", "もとに", "報告書を", "書いた。"]),
        mc(["Chỗ trống: データ___、グラフを作成した。", "Blank: データ___、グラフを作成した。"], ["をもとに", "に応じて", "に対して"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: cô giáo hướng dẫn luận văn", "Listening: an advisor discusses a thesis"),
    body: {
      dialog: [
        D("A", "論文の構成は決まりましたか。", "Em đã quyết định bố cục luận văn chưa?"),
        D("B", "はい。先行研究をもとに、仮説を立てました。", "Dạ rồi. Em đã đặt giả thuyết dựa trên các nghiên cứu đi trước."),
        D("A", "根拠は十分ですか。データに基づいて主張しなければなりませんよ。", "Căn cứ đã đủ chưa? Phải lập luận dựa trên dữ liệu đấy."),
        D("B", "アンケート調査に基づく結果を第三章で示します。", "Em sẽ trình bày kết quả dựa trên khảo sát bằng bảng hỏi ở chương ba."),
        D("A", "考察では、対象者の年代に応じて、傾向を比べてみてください。", "Ở phần bàn luận, em hãy thử so sánh xu hướng tuỳ theo độ tuổi của đối tượng."),
        D("B", "分かりました。引用の仕方も確認します。", "Em hiểu rồi ạ. Em cũng sẽ kiểm tra cách trích dẫn."),
      ],
      quiz: [
        mc(["B đặt giả thuyết dựa vào gì?", "What did B base the hypothesis on?"], ["Nghiên cứu đi trước", "Ý kiến bạn bè", "Tin tức"], 0),
        mc(["Kết quả được trình bày ở đâu?", "Where will the results be shown?"], ["Chương ba", "Chương một", "Phụ lục"], 0),
        listen("対象者の年代に応じて、傾向を比べてください。", ["対象者の年代に応じて、傾向を比べてください。", "対象者の年代に基づいて、傾向を比べてください。", "対象者の人数に応じて、傾向を比べてください。"], 0),
        mc(["A dặn B so sánh theo điều gì?", "What does A tell B to compare by?"], ["Độ tuổi của đối tượng", "Giới tính", "Nghề nghiệp"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về đề tài nghiên cứu", "Talk to the AI teacher: discussing a research topic"),
    body: {
      goal: L("Trình bày đề tài nghiên cứu, nêu căn cứ và dữ liệu bằng 〜に基づく, 〜に応じて, 〜をもとに.", "Present a research topic and its grounds and data using 〜に基づく, 〜に応じて and 〜をもとに."),
      mustUse: ["にもとづ", "におうじて", "をもとに", "かせつ"],
      opener: { t: "あなたの研究テーマと、その仮説を教えてください。", vi: "Hãy cho biết đề tài nghiên cứu của bạn và giả thuyết của nó." },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜に基づく / 〜に応じて / 〜をもとに", "Uses 〜に基づく / 〜に応じて / 〜をもとに correctly"], ["Nêu đề tài, giả thuyết và căn cứ", "States the topic, hypothesis and grounds"], ["Văn phong học thuật, mạch lạc", "Academic and coherent"]),
    },
  },
  task: {
    title: L("Bài tập: tóm tắt một nghiên cứu", "Task: summarizing a study"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu: nêu giả thuyết, nói dữ liệu bạn dùng bằng 〜をもとに, nêu căn cứ bằng 〜に基づく và so sánh theo nhóm bằng 〜に応じて.", "Say 4 to 5 sentences: state a hypothesis, name your data with 〜をもとに, give grounds with 〜に基づく and compare groups with 〜に応じて."),
      model: { t: "本研究では、読書量が減っているという仮説を立てました。アンケートの結果をもとに、世代ごとの傾向を調べました。調査に基づくと、年代に応じて大きな差が見られます。", vi: "Trong nghiên cứu này, tôi đặt giả thuyết rằng lượng đọc sách đang giảm. Dựa trên kết quả bảng hỏi, tôi đã tìm hiểu xu hướng theo từng thế hệ. Theo khảo sát, thấy khác biệt lớn tuỳ theo độ tuổi." },
      rubric: R(["Dùng đúng ba mẫu ngữ pháp", "Uses the three patterns correctly"], ["Cấu trúc: giả thuyết, dữ liệu, kết luận", "Structure: hypothesis, data, conclusion"], ["Văn phong học thuật, rõ ràng", "Academic and clear"]),
    },
  },
  test: [
    mc(["\"仮説\" nghĩa là gì?", "What does 仮説 mean?"], ["Giả thuyết", "Kết luận", "Trích dẫn"], 0),
    mc(["\"先行研究\" nghĩa là gì?", "What does 先行研究 mean?"], ["Nghiên cứu đi trước", "Nghiên cứu tương lai", "Phỏng vấn"], 0),
    mc(["\"根拠\" nghĩa là gì?", "What does 根拠 mean?"], ["Căn cứ", "Xu hướng", "Tóm tắt"], 0),
    mc(["\"需要に応じて\" nghĩa là gì?", "What does 需要に応じて mean?"], ["Tuỳ theo nhu cầu", "Bất chấp nhu cầu", "Vì không có nhu cầu"], 0),
    fill("事実___基づいて書く。", "に", ["に", "を", "と"]),
    fill("データ___もとに分析する。", "を", ["を", "に", "が"]),
    fill("年齢___応じて内容を変える。", "に", ["に", "を", "で"]),
    fill("他の論文から___する場合は出典を示す。", "引用", ["引用", "検証", "考察"]),
    order(["先行研究を", "もとに", "仮説を", "立てた。"]),
    order(["調査に", "基づく", "報告を", "読んだ。"]),
    listen("この方法の有効性を検証します。", ["この方法の有効性を検証します。", "この方法の有効性を引用します。", "この方法の危険性を検証します。"], 0),
    listen("論文の要旨を二百字で書いてください。", ["論文の要旨を二百字で書いてください。", "論文の要旨を三百字で書いてください。", "論文の題名を二百字で書いてください。"], 0),
  ],
});
