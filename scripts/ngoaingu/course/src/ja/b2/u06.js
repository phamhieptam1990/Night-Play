/* Chương 6: Giáo dục và du học (〜ことにする / 〜ことになる, 〜ようにする / 〜ようになる) */
const { L, mc, fill, order, listen, unit, W, E, D, R } = require("./j");
module.exports = unit(6, {
  title: L("Giáo dục và du học", "Education and studying abroad"),
  cando: {
    vi: ["Phân biệt \"tự quyết định\" (ことにする) và \"được quyết định\" (ことになる)", "Nói về cố gắng (ようにする) và sự thay đổi (ようになる)", "Kể kế hoạch du học và cuộc sống ở trường"],
    en: ["I can tell \"I decide\" (ことにする) from \"it was decided\" (ことになる)", "I can talk about effort (ようにする) and change (ようになる)", "I can describe study-abroad plans and school life"],
  },
  vocab: {
    title: L("Từ vựng: du học và nhà trường", "Vocabulary: studying abroad and school"),
    words: [
      W("奨学金", "shōgakukin · しょうがくきん", "học bổng", "奨学金をもらって、大学に通います。", "Mình nhận học bổng để học đại học."),
      W("志望校", "shibōkō · しぼうこう", "trường nguyện vọng", "第一志望校に合格したいです。", "Mình muốn đỗ trường nguyện vọng một."),
      W("受験", "juken · じゅけん", "dự thi (vào trường)", "来年は受験で忙しくなります。", "Năm sau mình sẽ bận vì kỳ thi vào trường."),
      W("入学", "nyūgaku · にゅうがく", "nhập học", "四月に大学に入学します。", "Tháng Tư mình nhập học đại học."),
      W("卒業", "sotsugyō · そつぎょう", "tốt nghiệp", "来年の三月に高校を卒業します。", "Tháng Ba năm sau mình tốt nghiệp cấp ba."),
      W("単位", "tan'i · たんい", "tín chỉ", "卒業するには、単位が必要です。", "Để tốt nghiệp thì cần có tín chỉ."),
      W("語学", "gogaku · ごがく", "ngoại ngữ (việc học)", "夏休みに語学の研修に参加します。", "Kỳ nghỉ hè mình tham gia khoá học ngoại ngữ."),
      W("寮", "ryō · りょう", "ký túc xá", "学校の寮に住むことになりました。", "Mình sẽ ở ký túc xá của trường."),
      W("交換留学", "kōkan ryūgaku · こうかんりゅうがく", "du học trao đổi", "交換留学で、日本に一年行きます。", "Mình sẽ đi Nhật một năm theo chương trình du học trao đổi."),
      W("授業料", "jugyōryō · じゅぎょうりょう", "học phí", "授業料は国によって違います。", "Học phí khác nhau tuỳ theo từng nước."),
      W("出願", "shutsugan · しゅつがん", "nộp hồ sơ đăng ký (vào trường)", "来週までに大学に出願します。", "Trước tuần sau mình sẽ nộp hồ sơ vào trường đại học."),
      W("学部", "gakubu · がくぶ", "khoa", "私は経済学部で勉強したいです。", "Mình muốn học ở khoa kinh tế."),
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ことにする / ことになる, ようにする / ようになる", "Grammar: ことにする / ことになる, ようにする / ようになる"),
    body: {
      point: L("Tự quyết định (ことにする), được quyết định (ことになる), cố gắng (ようにする), trở nên (ようになる)", "Decide (ことにする), it is decided (ことになる), make an effort (ようにする), come to (ようになる)"),
      rule: L(
        "Vる/Vない+ことにする = \"mình quyết định…\" (ý chí của người nói): 留学することにしました. ことにしている = \"có thói quen/nguyên tắc…\" (đã tự đặt ra). " +
        "Vる/Vない+ことになる = \"được quyết định là…, hoá ra là…\" (do hoàn cảnh, tổ chức, người khác): 寮に住むことになりました. ことになっている = \"theo quy định thì…\": 制服を着ることになっている. " +
        "Vる/Vない+ようにする = \"cố gắng để…, chú ý để…\": 毎日単語を覚えるようにしている. V thể khả năng/Vる+ようになる = \"(dần dần) trở nên…, đã có thể…\" (sự thay đổi): 日本語が話せるようになった.",
        "Vる/Vない+ことにする = \"I decide to…\" (the speaker's will): 留学することにしました. ことにしている = \"I make it a rule to…\". " +
        "Vる/Vない+ことになる = \"it has been decided that…\" (circumstances, an organisation or others): 寮に住むことになりました. ことになっている = \"according to the rules…\": 制服を着ることになっている. " +
        "Vる/Vない+ようにする = \"try to…, make sure to…\": 毎日単語を覚えるようにしている. Potential/Vる+ようになる = \"come to…, have become able to…\" (change): 日本語が話せるようになった."
      ),
      examples: [
        E("来年、日本の大学に留学することにしました。", "Năm sau mình đã quyết định sang Nhật học đại học."),
        E("毎日、日本語のニュースを読むことにしています。", "Mình có nguyên tắc ngày nào cũng đọc tin tức bằng tiếng Nhật."),
        E("来月から、寮に住むことになりました。", "Từ tháng sau, mình sẽ ở ký túc xá (đã được quyết định)."),
        E("この学校では、制服を着ることになっています。", "Ở trường này, theo quy định phải mặc đồng phục."),
        E("毎日、単語を十個覚えるようにしています。", "Mình cố gắng mỗi ngày học thuộc mười từ."),
        E("留学してから、一人で料理ができるようになりました。", "Từ khi đi du học, mình đã có thể tự nấu ăn."),
      ],
      quiz: [
        fill("日本語が話せる___になりました。", "よう", ["よう", "こと", "ところ"], ["Sự thay đổi trở nên làm được: ようになる.", "A change to being able: ようになる."]),
        mc(["Câu nào là \"được quyết định bởi hoàn cảnh\"?", "Which sentence means \"it was decided by circumstances\"?"], ["留学することにしました。", "留学することになりました。", "留学するようにしました。"], 1),
        order(["毎日", "復習する", "ようにしています。"]),
        mc(["\"毎朝走るようにしている\" nghĩa là gì?", "What does 毎朝走るようにしている mean?"], ["Cố gắng chạy mỗi sáng", "Không thể chạy", "Bị bắt chạy"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: kế hoạch du học trao đổi", "Listening: an exchange-student plan"),
    body: {
      dialog: [
        D("A", "来年の交換留学の件ですが、決まりましたか。", "Về chuyện du học trao đổi năm sau, em quyết định chưa?"),
        D("B", "はい。先週、行くことにしました。", "Dạ rồi ạ. Tuần trước em đã quyết định đi."),
        D("A", "それはよかった。奨学金はもらえるのですか。", "Thế thì tốt quá. Em có nhận được học bổng không?"),
        D("B", "はい。授業料の半分が出ることになりました。", "Có ạ. Đã quyết định là họ sẽ hỗ trợ một nửa học phí."),
        D("A", "寮に住むことになるのですか。", "Vậy em sẽ ở ký túc xá à?"),
        D("B", "そうです。最初は不安ですが、毎日、日本語で話すようにするつもりです。", "Vâng ạ. Lúc đầu em hơi lo, nhưng em định cố gắng nói tiếng Nhật mỗi ngày."),
        D("A", "一年たてば、もっと上手に話せるようになるはずですよ。", "Sau một năm, em chắc chắn sẽ nói giỏi hơn nhiều."),
        D("B", "ありがとうございます。頑張ります。", "Em cảm ơn cô ạ. Em sẽ cố gắng."),
      ],
      quiz: [
        mc(["B đã quyết định điều gì?", "What did B decide?"], ["Đi du học trao đổi", "Ở lại nước mình", "Xin nghỉ học"], 0),
        mc(["B sẽ ở đâu?", "Where will B live?"], ["Nhà người quen", "Ký túc xá", "Căn hộ thuê"], 1),
        listen("毎日、日本語で話すようにするつもりです。", ["毎日、日本語で話すようにするつもりです。", "毎日、日本語で話すことになりました。", "毎日、日本語で話せるようになりました。"], 0),
        mc(["Học bổng hỗ trợ bao nhiêu?", "How much does the scholarship cover?"], ["Toàn bộ học phí", "Một nửa học phí", "Tiền nhà"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch du học", "Talk to the AI teacher: study-abroad plans"),
    body: {
      goal: L("Nói về kế hoạch học tập: dùng 〜ことにしました, 〜ことになりました, 〜ようにしています, 〜ようになりました.", "Talk about study plans using 〜ことにしました, 〜ことになりました, 〜ようにしています and 〜ようになりました."),
      mustUse: ["ことにしました", "ことになりました", "ようにしています", "ようになりました"],
      opener: { t: "来年のことを聞かせてください。どこで、何を勉強することにしましたか。", vi: "Hãy kể cho cô nghe chuyện năm sau. Em đã quyết định học gì, ở đâu?" },
      persona: "buddy",
      sit: "teacher",
      rubric: R(["Phân biệt đúng ことにする / ことになる", "Distinguishes ことにする / ことになる correctly"], ["Dùng cả ようにする và ようになる đúng", "Uses both ようにする and ようになる correctly"], ["Nói rõ ràng, ít ngắt quãng", "Clear speech, few pauses"]),
    },
  },
  task: {
    title: L("Bài tập: viết về kế hoạch học tập", "Task: writing about study plans"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu về kế hoạch học tập của em: điều em quyết định (〜ことにした), điều được quyết định (〜ことになった), điều em cố gắng làm (〜ようにしている) và điều em đã làm được (〜ようになった).", "Write 4 to 5 sentences about your study plans: what you decided (〜ことにした), what was decided for you (〜ことになった), what you try to do (〜ようにしている) and what you can now do (〜ようになった)."),
      model: { t: "私は来年、日本に留学することにしました。学校の寮に住むことになりました。毎日、日本語で日記を書くようにしています。最近、ニュースが少し分かるようになりました。", vi: "Năm sau mình đã quyết định đi du học Nhật. Mình sẽ ở ký túc xá của trường. Ngày nào mình cũng cố gắng viết nhật ký bằng tiếng Nhật. Gần đây mình đã hiểu được một chút tin tức." },
      rubric: R(["Dùng đúng cả bốn mẫu câu", "Uses all four patterns correctly"], ["Viết đủ 4–5 câu rõ ý", "Writes 4–5 clear sentences"], ["Câu mạch lạc, tự nhiên", "Coherent, natural sentences"]),
    },
  },
  test: [
    mc(["\"奨学金\" nghĩa là gì?", "What does 奨学金 mean?"], ["Học bổng", "Học phí", "Ký túc xá"], 0),
    mc(["\"卒業\" nghĩa là gì?", "What does 卒業 mean?"], ["Nhập học", "Tốt nghiệp", "Thi tuyển"], 1),
    mc(["\"出願\" nghĩa là gì?", "What does 出願 mean?"], ["Nộp hồ sơ đăng ký", "Tín chỉ", "Học phí"], 0),
    mc(["\"日本へ行くことになりました\" nghĩa là gì?", "What does 日本へ行くことになりました mean?"], ["Mình tự quyết định đi Nhật", "Đã được quyết định là mình đi Nhật", "Mình không đi Nhật"], 1),
    fill("日本語が上手に話せる___になりました。", "よう", ["よう", "こと", "ところ"]),
    fill("来月から、新しい寮に引っ越す___になりました。", "こと", ["こと", "ところ", "ばかり"]),
    fill("私は夏休みに、アメリカへ留学する___しました。(tự mình quyết định)", "ことに", ["ことに", "ように", "ところに"], ["Tự quyết định: ことにする.", "Your own decision: ことにする."]),
    fill("遅れない___に、早く家を出ます。", "よう", ["よう", "こと", "べき"]),
    order(["留学", "する", "ことにしました。"]),
    order(["制服を", "着る", "ことになっています。"]),
    listen("授業料は国によって違います。", ["授業料は国によって違います。", "授業料は国によって同じです。", "寮は国によって違います。"], 0),
    listen("来週までに大学に出願します。", ["来週までに大学に出願します。", "来週までに大学を卒業します。", "来年までに大学に出願します。"], 0),
  ],
});
