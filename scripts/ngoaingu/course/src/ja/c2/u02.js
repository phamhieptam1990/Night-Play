/* Chương 2: Văn viết và diễn đạt văn ngữ (〜たるもの / 〜ずくめ / 〜まじき) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(2, {
  title: L("Văn viết và diễn đạt văn ngữ", "Written style and literary expressions"),
  cando: {
    vi: ["Dùng 〜たるもの để nói về bổn phận của người ở một vị thế", "Dùng 〜ずくめ và 〜まじき trong văn viết trang trọng", "Nhận ra và dùng dạng phủ định văn ngữ 〜ず / 〜ざるを得ない"],
    en: ["I can use 〜たるもの to speak about the duty of someone in a role", "I can use 〜ずくめ and 〜まじき in formal writing", "I can recognise and use literary negatives 〜ず / 〜ざるを得ない"],
  },
  vocab: {
    title: L("Từ vựng: văn viết trang trọng", "Vocabulary: formal written Japanese"),
    words: [
      W("責務", "sekimu · せきむ", "trách nhiệm, bổn phận", "市民には納税の責務がある。", "Công dân có bổn phận nộp thuế."),
      W("品格", "hinkaku · ひんかく", "phẩm cách", "指導者には品格が求められる。", "Người lãnh đạo được đòi hỏi phải có phẩm cách."),
      W("言動", "gendō · げんどう", "lời nói và hành động", "公人は言動に注意すべきだ。", "Người của công chúng nên chú ý lời nói và hành động."),
      W("許される", "yurusareru · ゆるされる", "được phép, được tha thứ", "そのような行為は許されない。", "Hành vi như thế không được phép."),
      W("遺憾", "ikan · いかん", "đáng tiếc (trang trọng)", "このような事態になり、誠に遺憾です。", "Rất đáng tiếc khi sự việc ra nông nỗi này."),
      W("粛々と", "shukushuku to · しゅくしゅくと", "một cách nghiêm cẩn", "手続きは粛々と進められた。", "Thủ tục được tiến hành một cách nghiêm cẩn."),
      W("顧みる", "kaerimiru · かえりみる", "nhìn lại, đoái hoài", "自らの過ちを顧みる必要がある。", "Cần nhìn lại sai lầm của chính mình."),
      W("賜る", "tamawaru · たまわる", "được ban cho (rất trang trọng)", "ご厚情を賜り、感謝申し上げます。", "Xin cảm ơn vì đã được ban cho tấm lòng ưu ái."),
      W("敢えて", "aete · あえて", "dám, cố ý làm dù khó", "敢えて厳しい意見を述べたい。", "Tôi xin cố ý nêu ý kiến nghiêm khắc."),
      W("甚だしい", "hanahadashii · はなはだしい", "quá mức, nghiêm trọng", "彼の発言は誤解も甚だしい。", "Phát ngôn của anh ta hiểu lầm quá mức."),
      W("所存", "shozon · しょぞん", "ý định (khiêm nhường)", "今後も努力を続ける所存です。", "Tôi có ý định tiếp tục nỗ lực."),
      W("鑑みる", "kanagamiru · かんがみる", "xét theo, soi vào", "現状に鑑み、計画を見直す。", "Xét theo tình hình hiện nay, tôi xem lại kế hoạch."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 〜たるもの / 〜ずくめ / 〜まじき", "Grammar: 〜たるもの / 〜ずくめ / 〜まじき"),
    body: {
      point: L("Ba mẫu văn ngữ: bổn phận theo vị thế, \"toàn là…\", và \"không được phép…\"", "Three literary patterns: duty tied to a role, \"nothing but…\", and \"unacceptable…\""),
      rule: L(
        "N + たるもの(は) = \"đã là N thì phải…\" (nói bổn phận, kỳ vọng): 教師たるもの、生徒を公平に扱うべきだ. " +
        "N + ずくめ = \"toàn là N, chỉ có N\": 黒ずくめの服, いいことずくめ. Chỉ đi với một số danh từ cố định (黒, いいこと, 規則, 結構). " +
        "V辞書形 + まじき + N = \"không được phép (làm) N\": 教師にあるまじき行為 (hành vi không thể chấp nhận đối với nhà giáo). Thường đi với danh từ như 行為, 発言, 態度. " +
        "Thêm: 〜ずにはいられない / 〜ざるを得ない (buộc phải…): 認めざるを得ない (する → せざるを得ない).",
        "N + たるもの(は) = \"anyone who is an N should…\" (duty, expectation): 教師たるもの、生徒を公平に扱うべきだ. " +
        "N + ずくめ = \"nothing but N\": 黒ずくめの服, いいことずくめ. Only with fixed nouns (黒, いいこと, 規則, 結構). " +
        "V dictionary form + まじき + N = \"N that must not be done\": 教師にあるまじき行為 (conduct unbecoming of a teacher). Usually with 行為, 発言, 態度. " +
        "Also: 〜ざるを得ない (cannot help but…): 認めざるを得ない (する becomes せざるを得ない)."
      ),
      examples: [
        E("リーダーたるもの、常に冷静であるべきだ。", "Đã là người lãnh đạo thì luôn phải bình tĩnh."),
        E("医師たるもの、患者の信頼を裏切ってはならない。", "Đã là bác sĩ thì không được phản bội lòng tin của bệnh nhân."),
        E("今日は朝から晩まで会議ずくめだった。", "Hôm nay từ sáng đến tối toàn là họp."),
        E("彼は黒ずくめの服装で現れた。", "Anh ta xuất hiện trong bộ đồ toàn đen."),
        E("それは公務員にあるまじき行為だ。", "Đó là hành vi không thể chấp nhận đối với công chức."),
        E("証拠が出た以上、事実と認めざるを得ない。", "Một khi đã có chứng cứ thì buộc phải thừa nhận là sự thật."),
      ],
      quiz: [
        fill("教師___もの、生徒に誠実であるべきだ。", "たる", ["たる", "ずくめ", "まじき"], ["〜たるもの: N + たるもの.", "〜たるもの: N + たるもの."]),
        mc(["\"規則ずくめ\" nghĩa là gì?", "What does 規則ずくめ mean?"], ["Toàn là quy tắc", "Không có quy tắc", "Phá quy tắc"], 0),
        order(["それは", "教師に", "あるまじき", "行為だ。"]),
        mc(["Câu nào đúng?", "Which sentence is correct?"], ["認めざるを得ない。", "認めるざるを得ない。", "認めないざるを得ない。"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: họp báo xin lỗi", "Listening: an apology press conference"),
    body: {
      dialog: [
        D("A", "社長、今回の問題について、ご説明をお願いします。", "Thưa giám đốc, xin ông giải thích về vấn đề lần này."),
        D("B", "まず、このような事態になったことを誠に遺憾に思います。", "Trước hết, tôi vô cùng lấy làm tiếc về việc sự việc ra nông nỗi này."),
        D("A", "従業員の行為は、企業人にあるまじきものだと考えますか。", "Ông có cho rằng hành vi của nhân viên là điều không thể chấp nhận với người làm doanh nghiệp không?"),
        D("B", "はい、その通りです。経営者たるもの、責任を免れることはできません。", "Vâng, đúng vậy. Đã là người quản lý thì không thể thoát trách nhiệm."),
        D("A", "再発防止策は、どのようにお考えですか。", "Ông tính biện pháp ngăn tái diễn như thế nào?"),
        D("B", "現状に鑑み、規則を全面的に見直す所存です。", "Xét theo tình hình hiện nay, tôi có ý định rà soát toàn diện các quy định."),
        D("A", "社内では、問題ずくめだったという声もあります。", "Trong công ty cũng có ý kiến rằng toàn là vấn đề."),
        D("B", "その指摘は、重く受け止めざるを得ません。", "Chúng tôi buộc phải xem lời chỉ ra đó là nghiêm trọng."),
      ],
      quiz: [
        mc(["B bày tỏ điều gì đầu tiên?", "What does B express first?"], ["Sự tiếc nuối (遺憾)", "Niềm vui", "Sự phản đối"], 0),
        mc(["B có ý định gì?", "What does B intend to do?"], ["Rà soát toàn diện quy định", "Từ chức ngay", "Bỏ qua vấn đề"], 0),
        listen("経営者たるもの、責任を免れることはできません。", ["経営者たるもの、責任を免れることはできません。", "経営者ずくめ、責任を免れることはできません。", "経営者まじき、責任を免れることはできません。"], 0),
        mc(["B nghĩ gì về lời chỉ ra \"toàn là vấn đề\"?", "What does B think about the remark \"nothing but problems\"?"], ["Phải xem là nghiêm trọng", "Hoàn toàn sai", "Không đáng bàn"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phát biểu trang trọng", "Talk to the AI teacher: a formal statement"),
    body: {
      goal: L("Phát biểu như một người đại diện: nêu bổn phận bằng 〜たるもの, và dùng 〜まじき hoặc 〜ざるを得ない.", "Speak like a representative: state duties with 〜たるもの and use 〜まじき or 〜ざるを得ない."),
      mustUse: ["たるもの", "あるまじき", "ざるを得ない", "しょぞん"],
      opener: { t: "今回の件について、代表としてのお考えをお聞かせください。", vi: "Xin cho biết suy nghĩ của anh/chị với tư cách người đại diện về việc lần này." },
      persona: "buddy",
      sit: "meeting",
      rubric: R(["Dùng đúng 〜たるもの / 〜まじき / 〜ざるを得ない", "Uses 〜たるもの / 〜まじき / 〜ざるを得ない correctly"], ["Văn phong trang trọng nhất quán", "Consistently formal style"], ["Rõ ràng, điềm tĩnh", "Clear and composed"]),
    },
  },
  task: {
    title: L("Bài tập: viết lời tuyên bố trang trọng", "Task: write a formal statement"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu của một lời tuyên bố: dùng 〜たるもの, 〜まじき và 〜ざるを得ない, kèm 所存です.", "Write 4 to 5 sentences of a formal statement using 〜たるもの, 〜まじき and 〜ざるを得ない, ending with 所存です."),
      model: { t: "教育者たるもの、生徒の信頼に応える責務がある。今回の発言は教師にあるまじきものであり、深く反省せざるを得ない。今後は言動に十分注意する所存です。", vi: "Đã là nhà giáo dục thì có bổn phận đáp lại lòng tin của học sinh. Phát ngôn lần này là điều không thể chấp nhận với nhà giáo, nên tôi buộc phải tự kiểm điểm sâu sắc. Từ nay tôi có ý định chú ý đầy đủ đến lời nói và hành động." },
      rubric: R(["Dùng đúng cả ba mẫu văn ngữ", "Uses all three literary patterns correctly"], ["Văn phong trang trọng, đúng thể", "Formal, consistent register"], ["Mạch lạc, thuyết phục", "Coherent and convincing"]),
    },
  },
  test: [
    mc(["\"遺憾\" nghĩa là gì?", "What does 遺憾 mean?"], ["Đáng tiếc (trang trọng)", "Vui mừng", "Tức giận"], 0),
    mc(["\"鑑みる\" nghĩa là gì?", "What does 鑑みる mean?"], ["Xét theo, soi vào", "Nhìn lén", "Phớt lờ"], 0),
    mc(["\"所存\" nghĩa là gì?", "What does 所存 mean?"], ["Ý định (khiêm nhường)", "Chỗ ở", "Tồn kho"], 0),
    mc(["\"黒ずくめ\" nghĩa là gì?", "What does 黒ずくめ mean?"], ["Toàn màu đen", "Tối tăm", "Bí mật"], 0),
    fill("リーダー___もの、常に冷静であるべきだ。", "たる", ["たる", "ずくめ", "ざる"]),
    fill("それは公務員に___行為だ。", "あるまじき", ["あるまじき", "あるべき", "あるはずの"]),
    fill("事実だと認め___を得ない。", "ざる", ["ざる", "ない", "ず"]),
    fill("今日は会議___だった。", "ずくめ", ["ずくめ", "たる", "まじき"]),
    order(["医師", "たるもの、", "患者を", "守るべきだ。"]),
    order(["彼は", "黒ずくめの", "服で", "現れた。"]),
    listen("今後も努力を続ける所存です。", ["今後も努力を続ける所存です。", "今後も努力を続ける予定です。", "今後は努力を止める所存です。"], 0),
    listen("手続きは粛々と進められた。", ["手続きは粛々と進められた。", "手続きは急いで進められた。", "手続きは粛々と止められた。"], 0),
  ],
});
