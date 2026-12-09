/* Chương 9: Diễn văn và lời chào trang trọng (~(으)ㄹ 따름입니다 / ~고자 합니다 / ~기 바랍니다: chỉ biết, xin phép được, kính mong) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(9, {
  title: L("Diễn văn và lời chào trang trọng", "Speeches and formal greetings"),
  cando: {
    vi: ["Mở đầu, cảm ơn và kết thúc một bài diễn văn đúng nghi thức", "Dùng ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다 trong lời phát biểu trang trọng", "Chào mừng, chúc mừng và chia sẻ cảm xúc trước nhiều người một cách lịch sự"],
    en: ["I can open, thank and close a speech with proper formality", "I can use ~(으)ㄹ 따름입니다, ~고자 합니다 and ~기 바랍니다 in formal remarks", "I can welcome, congratulate and share feelings before an audience politely"],
  },
  vocab: {
    title: L("Từ vựng: diễn văn và nghi thức", "Vocabulary: speeches and ceremony"),
    words: [
      { t: "축사", vi: "lời chúc mừng, diễn văn chúc mừng", ipa: "chuksa", ex: "졸업식에서 교장 선생님께서 축사를 해 주셨습니다.", exVi: "Tại lễ tốt nghiệp, thầy hiệu trưởng đã có lời chúc mừng." },
      { t: "환영사", vi: "diễn văn chào mừng", ipa: "hwanyeongsa", ex: "대표님의 환영사로 행사가 시작되었습니다.", exVi: "Sự kiện bắt đầu bằng diễn văn chào mừng của giám đốc." },
      { t: "감사의 말씀", vi: "lời cảm ơn", ipa: "gamsaui malsseum", ex: "먼저 참석해 주신 분들께 감사의 말씀을 드립니다.", exVi: "Trước tiên xin gửi lời cảm ơn đến những vị đã đến dự." },
      { t: "귀빈", vi: "quý khách, khách mời danh dự", ipa: "gwibin", ex: "귀빈 여러분을 모시게 되어 영광입니다.", exVi: "Thật vinh dự được đón tiếp các vị quý khách." },
      { t: "내외분", vi: "quý ông bà, các vị cùng phu nhân phu quân", ipa: "naeoebun", ex: "참석해 주신 내외분께 깊이 감사드립니다.", exVi: "Xin chân thành cảm ơn quý ông bà đã đến dự." },
      { t: "소감", vi: "cảm tưởng, cảm nghĩ", ipa: "sogam", ex: "수상 소감을 말씀해 주시겠습니까?", exVi: "Xin ông vui lòng chia sẻ cảm nghĩ khi nhận giải?" },
      { t: "격려", vi: "động viên, khích lệ", ipa: "gyeongnyeo", ex: "여러분의 격려가 큰 힘이 되었습니다.", exVi: "Sự động viên của các bạn đã tiếp thêm sức mạnh lớn." },
      { t: "경의", vi: "lòng kính trọng", ipa: "gyeongui", ex: "헌신하신 분들께 경의를 표합니다.", exVi: "Xin bày tỏ lòng kính trọng đến những người đã cống hiến." },
      { t: "건배", vi: "nâng cốc", ipa: "geonbae", ex: "모두의 건강을 위해 건배를 제안합니다.", exVi: "Xin đề nghị nâng cốc chúc sức khoẻ mọi người." },
      { t: "개회사", vi: "diễn văn khai mạc", ipa: "gaehoesa", ex: "회장님께서 개회사를 하시겠습니다.", exVi: "Xin mời chủ tịch phát biểu khai mạc." },
      { t: "폐회", vi: "bế mạc", ipa: "pyehoe", ex: "이것으로 오늘 행사를 폐회하겠습니다.", exVi: "Bằng đây, xin tuyên bố bế mạc sự kiện hôm nay." },
      { t: "기념식", vi: "lễ kỷ niệm", ipa: "ginyeomsik", ex: "창립 30주년 기념식이 성대하게 열렸다.", exVi: "Lễ kỷ niệm 30 năm thành lập đã được tổ chức trọng thể." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다", "Grammar: ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다"),
    body: {
      point: L("Chỉ biết, xin phép được, kính mong", "I can only, I wish to, I hope that"),
      rule: L(
        "V/A + (으)ㄹ 따름입니다: 'chỉ biết ... mà thôi', diễn đạt khiêm tốn, hay dùng với cảm xúc: 감사할 따름입니다 (chỉ biết cảm ơn), 영광일 따름입니다. " +
        "V + 고자 합니다: 'xin phép được, định ...', nêu mục đích hay ý định một cách trang trọng: 말씀드리고자 합니다. Dạng ~고자 + V: 이해하고자 노력했다. " +
        "V + 기 바랍니다 (~(으)시기 바랍니다): 'kính mong, xin hãy ...', lời yêu cầu hoặc mong muốn lịch sự trong thông báo, diễn văn, thư từ: 협조해 주시기 바랍니다. " +
        "Cả ba đi với đuôi trang trọng ~ㅂ니다/습니다.",
        "V/A + (으)ㄹ 따름입니다: 'I can only ...', humble, often with feelings: 감사할 따름입니다 (I can only be grateful). " +
        "V + 고자 합니다: 'I wish to / intend to ...', stating purpose formally: 말씀드리고자 합니다. " +
        "V + 기 바랍니다 (~(으)시기 바랍니다): 'I kindly ask / I hope that ...', a polite request or wish in notices, speeches and letters: 협조해 주시기 바랍니다. " +
        "All three go with the formal ~ㅂ니다/습니다 ending."
      ),
      examples: [
        { t: "이렇게 많은 분들이 와 주셔서 그저 감사할 따름입니다.", vi: "Có nhiều vị đến dự thế này, tôi chỉ biết cảm ơn." },
        { t: "오늘 저는 우리 학교의 미래에 대해 말씀드리고자 합니다.", vi: "Hôm nay tôi xin phép được nói về tương lai của trường chúng ta." },
        { t: "끝까지 경청해 주시기 바랍니다.", vi: "Kính mong quý vị lắng nghe đến cùng." },
        { t: "이 상은 제 몫이 아니라 모두의 노력의 결과일 따름입니다.", vi: "Giải thưởng này chỉ là kết quả nỗi lực của mọi người, không phải phần của riêng tôi." },
        { t: "여러분의 건강과 행복을 기원하며 건배를 제안하고자 합니다.", vi: "Xin phép được đề nghị nâng cốc cầu chúc sức khoẻ và hạnh phúc đến mọi người." },
      ],
      quiz: [
        fill("이렇게 환대해 주셔서 감사할 ___ 입니다.", "따름", ["따름", "뿐만", "때문"], ["감사할 따름입니다: chỉ biết cảm ơn.", "감사할 따름입니다: I can only be grateful."]),
        fill("오늘은 몇 가지 안내 말씀을 드리___ 합니다.", "고자", ["고자", "면서", "려고서"], ["Ý định trang trọng: ~고자 합니다.", "Formal intention: ~고자 합니다."]),
        mc(["Câu nào là lời đề nghị lịch sự trong thông báo?", "Which is a polite request in a notice?"], ["협조해 주시기 바랍니다.", "협조해 줄 따름입니다.", "협조하고자 했습니다."], 0),
        order(["여러분께", "감사의 말씀을", "드리고자", "합니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: lễ kỷ niệm thành lập", "Listening: a founding anniversary ceremony"),
    body: {
      dialog: [
        { who: "A", t: "존경하는 귀빈 여러분, 바쁘신 중에도 참석해 주셔서 진심으로 감사드립니다.", vi: "Kính thưa quý vị quý khách, dù bận rộn vẫn đến dự, tôi xin chân thành cảm ơn." },
        { who: "B", t: "창립 삼십 주년을 맞아 이렇게 모이게 되어 영광일 따름입니다.", vi: "Nhân dịp kỷ niệm ba mươi năm thành lập, được tề tựu thế này tôi chỉ biết vinh dự." },
        { who: "A", t: "오늘 저는 지난 삼십 년을 돌아보고자 합니다.", vi: "Hôm nay tôi xin phép được nhìn lại ba mươi năm vừa qua." },
        { who: "B", t: "저희를 믿고 응원해 주신 분들께 경의를 표합니다.", vi: "Chúng tôi xin bày tỏ lòng kính trọng với những ai đã tin tưởng và ủng hộ." },
        { who: "A", t: "앞으로도 변함없는 관심과 격려를 부탁드립니다.", vi: "Mong tiếp tục nhận được sự quan tâm và khích lệ như trước." },
        { who: "B", t: "그럼 잔을 들어 주시기 바랍니다.", vi: "Vậy xin mời quý vị nâng ly." },
        { who: "A", t: "회사의 발전을 위하여, 건배!", vi: "Vì sự phát triển của công ty, cạn ly!" },
        { who: "B", t: "건배! 오늘 행사는 이것으로 마치겠습니다.", vi: "Cạn ly! Sự kiện hôm nay xin kết thúc tại đây." },
      ],
      quiz: [
        mc(["Đây là dịp gì?", "What is the occasion?"], ["Kỷ niệm 30 năm thành lập", "Lễ cưới", "Lễ tốt nghiệp"], 0),
        mc(["Họ bày tỏ lòng kính trọng với ai?", "Whom do they show respect to?"], ["Những người đã tin tưởng và ủng hộ", "Những người đến muộn", "Đối thủ cạnh tranh"], 0),
        listen("그럼 잔을 들어 주시기 바랍니다.", ["그럼 잔을 들어 주시기 바랍니다.", "그럼 잔을 내려놓으시기 바랍니다.", "그럼 잔을 들어 주실 따름입니다."], 0),
        mc(["Cuối cùng họ làm gì?", "What do they do at the end?"], ["Nâng cốc rồi kết thúc sự kiện", "Bắt đầu bữa tiệc", "Phát quà"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: phát biểu trước nhiều người", "Talk to the AI teacher: addressing an audience"),
    body: {
      goal: L("Phát biểu ngắn một bài chúc mừng hoặc cảm ơn trước nhiều người, dùng ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다.", "Give a short congratulatory or thank-you speech to an audience, using ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다."),
      mustUse: ["따름입니다", "고자 합니다", "기 바랍니다", "감사"],
      opener: { t: "안녕하세요. 오늘은 격식 있는 연설을 연습해 봐요. 졸업식이나 기념식에서 인사말을 한다고 생각하고 시작해 볼까요?", vi: "Xin chào. Hôm nay mình luyện diễn văn trang trọng nhé. Hãy tưởng tượng bạn đang phát biểu ở lễ tốt nghiệp hay lễ kỷ niệm, mình bắt đầu nhé?" },
      persona: "new-friend",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng văn phong trang trọng đúng nghi thức", "Uses the formal register with proper etiquette"]),
    },
  },
  task: {
    title: L("Bài tập: bài phát biểu ngắn", "Task: a short speech"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu phát biểu trang trọng cho một dịp (kỷ niệm, tốt nghiệp...), dùng ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다.", "Write 4 to 5 sentences of a formal speech for an occasion (anniversary, graduation...), using ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다."),
      model: { t: "존경하는 귀빈 여러분, 바쁘신 중에도 참석해 주셔서 감사할 따름입니다. 오늘 저는 지난 삼십 년의 발자취를 돌아보고자 합니다. 저희를 믿고 응원해 주신 모든 분께 경의를 표합니다. 앞으로도 변함없는 격려를 보내 주시기 바랍니다.", vi: "Kính thưa quý vị quý khách, dù bận rộn vẫn đến dự, tôi chỉ biết cảm ơn. Hôm nay tôi xin phép được nhìn lại chặng đường ba mươi năm qua. Xin bày tỏ lòng kính trọng với tất cả những ai đã tin tưởng và ủng hộ chúng tôi. Kính mong tiếp tục nhận được sự khích lệ như trước." },
      rubric: R(["Dùng đúng từ vựng diễn văn", "Uses speech vocabulary correctly"], ["Dùng ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다 đúng", "Uses ~(으)ㄹ 따름입니다, ~고자 합니다, ~기 바랍니다 correctly"]),
    },
  },
  test: [
    mc(["\"축사\" nghĩa là gì?", "What does 축사 mean?"], ["Diễn văn chúc mừng", "Diễn văn bế mạc", "Lời xin lỗi"], 0),
    mc(["\"귀빈\" nghĩa là gì?", "What does 귀빈 mean?"], ["Quý khách", "Nhân viên", "Học trò"], 0),
    mc(["\"건배\" nghĩa là gì?", "What does 건배 mean?"], ["Nâng cốc", "Bế mạc", "Cảm tưởng"], 0),
    mc(["\"경의\" nghĩa là gì?", "What does 경의 mean?"], ["Lòng kính trọng", "Sự động viên", "Lời chào mừng"], 0),
    fill("이렇게 환대해 주셔서 감사할 ___ 입니다.", "따름", ["따름", "뿐만", "때문"]),
    fill("오늘 저는 계획을 말씀드리___ 합니다.", "고자", ["고자", "면서", "려고서"]),
    fill("끝까지 경청해 주시___ 바랍니다.", "기", ["기", "고", "며"]),
    fill("그저 영광일 ___ 입니다.", "따름", ["따름", "뿐만", "때문"]),
    order(["귀빈", "여러분께", "진심으로", "감사드립니다."]),
    order(["끝까지", "경청해", "주시기", "바랍니다."]),
    listen("오늘 저는 미래에 대해 말씀드리고자 합니다.", ["오늘 저는 미래에 대해 말씀드리고자 합니다.", "오늘 저는 미래에 대해 말씀드릴 따름입니다.", "어제 저는 미래에 대해 말씀드리고자 했습니다."], 0),
    listen("이것으로 오늘 행사를 폐회하겠습니다.", ["이것으로 오늘 행사를 폐회하겠습니다.", "이것으로 오늘 행사를 개회하겠습니다.", "이것으로 어제 행사를 폐회하겠습니다."], 0),
  ],
});
