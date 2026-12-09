/* Chương 4: Văn phong luận văn học thuật (〜と言えよう / 〜に基づく / 〜をもって) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(4, {
  title: L("Văn phong luận văn học thuật", "Academic paper style"),
  cando: {
    vi: ["Viết đoạn luận văn với giả thuyết, phương pháp và kết luận", "Dùng 〜と言えよう, 〜に基づく để diễn đạt thận trọng", "Dùng 〜をもって và 〜に即して trong văn bản trang trọng"],
    en: ["I can write a paper paragraph with hypothesis, method and conclusion", "I can use 〜と言えよう and 〜に基づく for cautious claims", "I can use 〜をもって and 〜に即して in formal texts"],
  },
  vocab: {
    title: L("Từ vựng: học thuật", "Vocabulary: academic terms"),
    words: [
      W("仮説", "kasetsu · かせつ", "giả thuyết", "本研究では次の仮説を立てた。", "Nghiên cứu này đặt ra giả thuyết sau."),
      W("先行研究", "senkō kenkyū · せんこうけんきゅう", "nghiên cứu đi trước", "先行研究を丁寧に整理する。", "Hệ thống kỹ các nghiên cứu đi trước."),
      W("検証", "kenshō · けんしょう", "kiểm chứng", "仮説を実験で検証した。", "Đã kiểm chứng giả thuyết bằng thí nghiệm."),
      W("考察", "kōsatsu · こうさつ", "phân tích, bàn luận", "結果について考察する。", "Bàn luận về kết quả."),
      W("調査対象", "chōsa taishō · ちょうさたいしょう", "đối tượng khảo sát", "調査対象は大学生百名である。", "Đối tượng khảo sát là một trăm sinh viên đại học."),
      W("傾向", "keikō · けいこう", "xu hướng", "年齢が上がるほど増加する傾向が見られた。", "Quan sát thấy xu hướng tăng khi tuổi càng cao."),
      W("相関", "sōkan · そうかん", "tương quan", "両者の間に強い相関がある。", "Giữa hai yếu tố có tương quan mạnh."),
      W("有意", "yūi · ゆうい", "có ý nghĩa (thống kê)", "有意な差は認められなかった。", "Không ghi nhận khác biệt có ý nghĩa."),
      W("示唆", "shisa · しさ", "gợi ý, hàm ý", "この結果は重要な点を示唆している。", "Kết quả này gợi ý một điểm quan trọng."),
      W("限界", "genkai · げんかい", "hạn chế", "本研究の限界を述べる。", "Nêu hạn chế của nghiên cứu này."),
      W("今後の課題", "kongo no kadai · こんごのかだい", "vấn đề cho tương lai", "標本数の拡大が今後の課題である。", "Mở rộng cỡ mẫu là vấn đề cho tương lai."),
      W("引用", "inyō · いんよう", "trích dẫn", "出典を明記して引用する。", "Trích dẫn kèm ghi rõ nguồn."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜と言えよう / 〜に基づく / 〜をもって", "Grammar: 〜と言えよう / 〜に基づく / 〜をもって"),
    body: {
      point: L("Kết luận thận trọng, nêu căn cứ, và mốc thời điểm/phương tiện", "Cautious conclusions, stating the basis, and the point in time or means"),
      rule: L(
        "〜と言えよう = \"có thể nói rằng…\" (kết luận thận trọng, không khẳng định cứng): 重要な課題と言えよう. 言える + よう (thể ý chí văn ngữ). " +
        "N + に基づく / に基づいて = \"dựa trên N\": データに基づいて分析した. Danh từ N + に基づく + N: 調査に基づく結論. " +
        "N + をもって = \"bằng N; kể từ/đến N\" (văn trang trọng): 本日をもって終了する (kết thúc kể từ hôm nay); 書面をもって通知する (thông báo bằng văn bản). " +
        "Lưu ý: 〜をもって chỉ phương tiện/mốc, không dùng cho người.",
        "〜と言えよう = \"it may be said that…\" (a cautious conclusion): 重要な課題と言えよう. " +
        "N + に基づく / に基づいて = \"based on N\": データに基づいて分析した. N + に基づく + N: 調査に基づく結論. " +
        "N + をもって = \"by means of N; as of N\" (formal): 本日をもって終了する (ends as of today); 書面をもって通知する (notify in writing). " +
        "Note: 〜をもって marks means or a point in time, not a person."
      ),
      examples: [
        E("この結果は、仮説を支持するものと言えよう。", "Có thể nói kết quả này ủng hộ giả thuyết."),
        E("両者の関係は、決して単純ではないと言えよう。", "Có thể nói mối quan hệ giữa hai bên không hề đơn giản."),
        E("本稿は、アンケート調査に基づいて分析を行う。", "Bài viết này tiến hành phân tích dựa trên khảo sát bằng bảng hỏi."),
        E("先行研究に基づく仮説を立てた。", "Chúng tôi đặt ra giả thuyết dựa trên nghiên cứu đi trước."),
        E("本調査は、本日をもって終了とする。", "Cuộc khảo sát này kết thúc kể từ hôm nay."),
        E("結果は、書面をもって報告する。", "Kết quả sẽ được báo cáo bằng văn bản."),
      ],
      quiz: [
        fill("この結果は重要と言え___。", "よう", ["よう", "そう", "ない"], ["Văn ngữ: 〜と言えよう.", "Literary: 〜と言えよう."]),
        mc(["\"データに基づく\" nghĩa là gì?", "What does データに基づく mean?"], ["Dựa trên dữ liệu", "Bỏ qua dữ liệu", "Tạo ra dữ liệu"], 0),
        order(["本調査は", "本日を", "もって", "終了する。"]),
        mc(["Câu nào dùng 〜をもって đúng?", "Which uses 〜をもって correctly?"], ["書面をもって通知する。", "先生をもって質問する。", "友達をもって遊ぶ。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: thảo luận với giáo sư hướng dẫn", "Listening: discussing with a supervising professor"),
    body: {
      dialog: [
        D("A", "先生、調査の結果をまとめました。", "Thưa thầy, em đã tổng hợp kết quả khảo sát."),
        D("B", "どれどれ。仮説は検証できましたか。", "Để thầy xem. Em đã kiểm chứng được giả thuyết chưa?"),
        D("A", "はい。年齢と利用時間の間に相関が見られました。", "Rồi ạ. Có tương quan giữa tuổi và thời gian sử dụng."),
        D("B", "有意な差はありましたか。", "Có khác biệt có ý nghĩa không?"),
        D("A", "二十代と五十代の間には、有意な差が認められました。", "Giữa tuổi hai mươi và năm mươi có ghi nhận khác biệt có ý nghĩa."),
        D("B", "では、先行研究に基づいて考察を進めましょう。", "Vậy hãy tiến hành bàn luận dựa trên các nghiên cứu đi trước."),
        D("A", "はい。ただ、標本数が少ないという限界もあります。", "Vâng ạ. Nhưng cũng có hạn chế là cỡ mẫu ít."),
        D("B", "それは今後の課題と言えるでしょう。", "Đó có thể nói là vấn đề cho tương lai."),
      ],
      quiz: [
        mc(["Giữa hai yếu tố nào có tương quan?", "Which two factors correlate?"], ["Tuổi và thời gian sử dụng", "Giới tính và thu nhập", "Chiều cao và cân nặng"], 0),
        mc(["Hạn chế của nghiên cứu là gì?", "What is the limitation?"], ["Cỡ mẫu ít", "Thiếu thời gian", "Không có giả thuyết"], 0),
        listen("標本数が少ないという限界もあります。", ["標本数が少ないという限界もあります。", "標本数が多いという利点もあります。", "標本数が少ないという課題はありません。"], 0),
        mc(["Giáo sư nhận xét hạn chế đó ra sao?", "How does the professor view it?"], ["Là vấn đề cho tương lai", "Là lỗi nghiêm trọng", "Không đáng bàn"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: trình bày nghiên cứu", "Talk to the AI teacher: presenting research"),
    body: {
      goal: L("Trình bày ngắn một nghiên cứu: giả thuyết, phương pháp, kết quả, dùng 〜に基づく, 〜と言えよう, 〜をもって.", "Briefly present a study: hypothesis, method, results, using 〜に基づく, 〜と言えよう, 〜をもって."),
      mustUse: ["に基づ", "と言えよう", "をもって", "かせつ"],
      opener: { t: "あなたの研究テーマについて、簡単に説明してください。", vi: "Xin hãy giải thích ngắn gọn về đề tài nghiên cứu của bạn." },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Dùng đúng 〜に基づく / 〜と言えよう / 〜をもって", "Uses 〜に基づく / 〜と言えよう / 〜をもって correctly"], ["Trình bày có giả thuyết và kết quả", "Includes hypothesis and results"], ["Văn phong học thuật, mạch lạc", "Academic, coherent"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn kết luận luận văn", "Task: write a conclusion paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu kết luận của một luận văn: nêu căn cứ bằng 〜に基づく, kết luận bằng 〜と言えよう, và nêu hạn chế.", "Write 4 to 5 sentences concluding a paper: state the basis with 〜に基づく, conclude with 〜と言えよう, and state a limitation."),
      model: { t: "本研究では、百名への調査に基づいて仮説を検証した。その結果、年齢と利用時間の間に相関があると言えよう。ただし、標本数が少ないという限界がある。標本の拡大が今後の課題である。", vi: "Nghiên cứu này kiểm chứng giả thuyết dựa trên khảo sát một trăm người. Kết quả là có thể nói giữa tuổi và thời gian sử dụng có tương quan. Tuy nhiên có hạn chế là cỡ mẫu ít. Mở rộng cỡ mẫu là vấn đề cho tương lai." },
      rubric: R(["Dùng đúng 〜に基づく và 〜と言えよう", "Uses 〜に基づく and 〜と言えよう correctly"], ["Có nêu hạn chế", "States a limitation"], ["Văn phong học thuật", "Academic style"]),
    },
  },
  test: [
    mc(["\"仮説\" nghĩa là gì?", "What does 仮説 mean?"], ["Giả thuyết", "Kết luận", "Nguồn trích"], 0),
    mc(["\"示唆\" nghĩa là gì?", "What does 示唆 mean?"], ["Gợi ý, hàm ý", "Phủ nhận", "Lặp lại"], 0),
    mc(["\"考察\" nghĩa là gì?", "What does 考察 mean?"], ["Phân tích, bàn luận", "Quan sát lướt qua", "Dịch"], 0),
    mc(["\"有意\" trong thống kê nghĩa là gì?", "What does 有意 mean in statistics?"], ["Có ý nghĩa thống kê", "Cố ý", "Vô ích"], 0),
    fill("データ___基づいて分析する。", "に", ["に", "を", "で"]),
    fill("本日___もって終了する。", "を", ["を", "に", "が"]),
    fill("重要な課題と言え___。", "よう", ["よう", "そう", "ず"]),
    fill("結果を実験で___した。", "検証", ["検証", "引用", "考察"]),
    order(["仮説を", "支持する", "ものと", "言えよう。"]),
    order(["調査に", "基づく", "結論を", "述べる。"]),
    listen("出典を明記して引用する。", ["出典を明記して引用する。", "出典を隠して引用する。", "出典を明記して翻訳する。"], 0),
    listen("有意な差は認められなかった。", ["有意な差は認められなかった。", "有意な差が認められた。", "大きな差は認められなかった。"], 0),
  ],
});
