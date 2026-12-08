/* TOPIK 6: TOPIK II 쓰기 문항 51–52 (đề tự soạn): điền câu vào chỗ trống ㉠ ㉡ của thư/thông báo và đoạn giải thích */
const { L, mc, fill, order, listen, unit, R_ASK, R_WRITE } = require("./k");
module.exports = unit(6, {
  title: L("TOPIK II 쓰기 51–52: điền câu vào chỗ trống (chờ người bản ngữ duyệt)", "TOPIK II writing 51-52: fill-in sentences (awaiting native-speaker review)"),
  cando: {
    vi: ["Viết câu điền ㉠ ㉡ cho thư, thông báo (văn lịch sự ~습니다/~세요)", "Viết câu điền cho đoạn giải thích (văn viết 한다체)", "Giữ đúng văn phong và liên kết với câu trước, sau chỗ trống"],
    en: ["I can write the ㉠ ㉡ sentences for a message or notice (polite ~습니다/~세요)", "I can write the blanks of an explanatory paragraph (written 한다체)", "I can keep the register and link to the sentences around a blank"],
  },
  vocab: {
    title: L("Từ vựng: thư, thông báo, đoạn giải thích", "Vocabulary: messages, notices, explanations"),
    words: [
      { t: "참석", vi: "có mặt, tham dự", ipa: "chamseok", ex: "회의에 참석하지 못해서 죄송합니다.", exVi: "Xin lỗi vì không thể tham dự cuộc họp." },
      { t: "변경", vi: "thay đổi", ipa: "byeongyeong", ex: "일정이 변경되었습니다.", exVi: "Lịch trình đã được thay đổi." },
      { t: "취소", vi: "huỷ", ipa: "chwiso", ex: "예약을 취소하고 싶습니다.", exVi: "Tôi muốn huỷ đặt chỗ." },
      { t: "양해", vi: "thông cảm", ipa: "yanghae", ex: "불편을 드려 양해를 부탁드립니다.", exVi: "Xin quý vị thông cảm vì sự bất tiện." },
      { t: "초대", vi: "mời", ipa: "chodae", ex: "집들이에 여러분을 초대합니다.", exVi: "Xin mời mọi người đến tiệc tân gia." },
      { t: "일정", vi: "lịch trình", ipa: "iljeong", ex: "일정을 다시 알려 주십시오.", exVi: "Xin hãy báo lại lịch trình." },
      { t: "분실", vi: "mất, thất lạc", ipa: "bunsil", ex: "가방을 분실하여 연락드립니다.", exVi: "Tôi liên lạc vì bị mất túi." },
      { t: "습관", vi: "thói quen", ipa: "seupgwan", ex: "좋은 습관은 하루아침에 생기지 않는다.", exVi: "Thói quen tốt không hình thành trong một sớm một chiều." },
      { t: "효과", vi: "hiệu quả", ipa: "hyogwa", ex: "운동은 스트레스를 줄이는 효과가 있다.", exVi: "Tập thể dục có tác dụng giảm căng thẳng." },
      { t: "방법", vi: "phương pháp", ipa: "bangbeop", ex: "공부하는 방법은 사람마다 다르다.", exVi: "Cách học mỗi người một khác." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: hai loại chỗ trống 51 và 52", "Structure: the two kinds of blanks, 51 and 52"),
    body: {
      point: L("51: thư/thông báo lịch sự; 52: đoạn giải thích văn viết", "51: polite messages and notices; 52: written explanatory paragraphs"),
      rule: L(
        "Mục 51 (thư, thông báo, tin nhắn): giữ cùng độ lịch sự với câu xung quanh (~습니다 / ~ㅂ니다 / ~(으)세요). Câu ㉠ thường là lý do hoặc mục đích (~아/어서, ~(으)려고), câu ㉡ là lời nhờ/hỏi (~아/어 주시겠습니까?, ~(으)면 좋겠습니다). " +
        "Mục 52 (đoạn giải thích): dùng 한다체 (~ㄴ/는다, ~다), không dùng ~요. ㉠ thường là câu chủ đề hoặc mở đầu, ㉡ là câu kết hoặc ví dụ. Mẫu thường gặp: ~(으)ㄹ수록 ~다, ~기 마련이다, ~는 편이다, ~아/어야 한다. " +
        "Mỗi chỗ trống chỉ viết một câu, đúng mục đích, liền mạch với câu trước và sau; không lặp lại nguyên văn câu bên cạnh.",
        "Item 51 (messages, notices, texts): keep the same politeness as the sentences around (~습니다 / ~ㅂ니다 / ~(으)세요). ㉠ is usually a reason or purpose (~아/어서, ~(으)려고), ㉡ a request or question (~아/어 주시겠습니까?, ~(으)면 좋겠습니다). " +
        "Item 52 (explanatory paragraph): use 한다체 (~ㄴ/는다, ~다), never ~요. ㉠ is often a topic or opening sentence, ㉡ a closing sentence or example. Common patterns: ~(으)ㄹ수록 ~다, ~기 마련이다, ~는 편이다, ~아/어야 한다. " +
        "Write one sentence per blank, matching its purpose, flowing from the sentences before and after, without copying a neighbouring sentence."
      ),
      examples: [
        { t: "회의 시간이 바뀌어서 다시 알려 드립니다.", vi: "Giờ họp đã đổi nên tôi xin báo lại." },
        { t: "자료를 보내 주시면 감사하겠습니다.", vi: "Nếu anh/chị gửi tài liệu thì tôi xin cảm ơn." },
        { t: "연습할수록 실력이 늘기 마련이다.", vi: "Càng luyện tập thì năng lực càng tăng." },
        { t: "요즘 사람들은 건강에 관심이 많은 편이다.", vi: "Dạo này mọi người khá quan tâm đến sức khoẻ." },
        { t: "새로운 습관은 꾸준히 해야 한다.", vi: "Thói quen mới phải làm đều đặn." },
      ],
      quiz: [
        mc(["Văn 52 (giải thích) nên kết thúc câu thế nào?", "How should a 52 explanatory sentence end?"], ["~ㄴ/는다, ~다 (한다체)", "~아/어요", "~(으)세요"], 0),
        fill("회의 시간을 알려 ___ 감사하겠습니다.", "주시면", ["주시면", "주세요", "줄까요"], ["Thư lịch sự dùng ~(으)시면 감사하겠습니다.", "Polite requests use ~(으)시면 감사하겠습니다."]),
        fill("많이 연습할___ 실력이 좋아진다.", "수록", ["수록", "때문", "까지"]),
        order(["일정이", "변경되었습니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: xin đổi lịch trình", "Listening: asking to change a schedule"),
    body: {
      dialog: [
        { who: "A", t: "안녕하세요. 금요일 회의 때문에 전화 드렸습니다.", vi: "Xin chào. Tôi gọi về cuộc họp thứ sáu." },
        { who: "B", t: "네, 말씀하세요.", vi: "Vâng, xin cứ nói." },
        { who: "A", t: "갑자기 일이 생겨서 참석하기 어려울 것 같습니다.", vi: "Bỗng có việc nên có lẽ tôi khó tham dự." },
        { who: "B", t: "그럼 일정을 변경해야 할까요?", vi: "Vậy có cần đổi lịch không?" },
        { who: "A", t: "가능하다면 다음 주 월요일로 바꿔 주시면 좋겠습니다.", vi: "Nếu được, mong anh đổi sang thứ hai tuần sau." },
        { who: "B", t: "다른 분들께 먼저 확인해 보겠습니다.", vi: "Tôi sẽ hỏi những người khác trước." },
        { who: "A", t: "불편을 드려서 죄송합니다. 양해 부탁드립니다.", vi: "Xin lỗi đã gây bất tiện. Mong anh thông cảm." },
        { who: "B", t: "괜찮습니다. 결정되면 바로 연락드리겠습니다.", vi: "Không sao. Có quyết định tôi sẽ liên lạc ngay." },
      ],
      quiz: [
        mc(["Vì sao người gọi khó tham dự?", "Why can the caller hardly attend?"], ["Bỗng có việc", "Bị ốm", "Quên giờ"], 0),
        mc(["Người gọi mong đổi sang lúc nào?", "When does the caller want to move it?"], ["Thứ hai tuần sau", "Thứ sáu tuần sau", "Hôm nay"], 0),
        mc(["Người nhận sẽ làm gì trước?", "What will the receiver do first?"], ["Hỏi ý kiến những người khác", "Huỷ cuộc họp", "Từ chối"], 0),
        listen("양해 부탁드립니다.", ["양해 부탁드립니다.", "참석 부탁드립니다.", "양해해 주셨습니다."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: xin đổi hẹn lịch sự", "Talk to the AI teacher: politely ask to reschedule"),
    body: {
      goal: L("Nói lý do và nhờ đổi lịch bằng văn lịch sự: lý do (~아/어서), lời nhờ (~아/어 주시면 감사하겠습니다), lời xin lỗi (양해).", "Give a reason and ask to reschedule politely: a reason (~아/어서), a request (~아/어 주시면 감사하겠습니다) and an apology (양해)."),
      mustUse: ["일정", "변경", "주시면", "양해"],
      opener: { t: "네, 담당자입니다. 어떤 일로 전화하셨습니까?", vi: "Vâng, tôi là người phụ trách. Bạn gọi có việc gì ạ?" },
      persona: "new-friend",
      sit: "support",
      rubric: R_ASK(["Giữ văn lịch sự nhất quán, đủ lý do và lời nhờ", "Keeps a polite register with a reason and a request"]),
    },
  },
  task: {
    title: L("Bài viết: điền ㉠ ㉡ (dạng 51)", "Writing: fill ㉠ ㉡ (item 51 style)"),
    body: {
      kind: "write",
      prompt: L(
        "Đọc thư rồi viết một câu cho mỗi chỗ trống (lịch sự, không quá 50 chữ mỗi câu).\n\"안녕하세요. 다음 주 토요일에 우리 반 모임이 있습니다. 그런데 저는 가족 일로 (㉠). 그래서 모임 시간을 (㉡). 바쁘시겠지만 답장 부탁드립니다.\"",
        "Read the message and write one sentence per blank (polite, up to 50 characters each).\n\"안녕하세요. 다음 주 토요일에 우리 반 모임이 있습니다. 그런데 저는 가족 일로 (㉠). 그래서 모임 시간을 (㉡). 바쁘시겠지만 답장 부탁드립니다.\""),
      model: { t: "㉠ 참석하기 어려울 것 같습니다 / ㉡ 일요일로 바꿔 주시면 좋겠습니다", vi: "㉠ có lẽ tôi khó tham dự / ㉡ mong đổi giờ họp sang chủ nhật" },
      rubric: R_WRITE,
    },
  },
  test: [
    mc(["\"변경\" nghĩa là gì?", "What does 변경 mean?"], ["Thay đổi", "Huỷ", "Mời"], 0),
    mc(["\"양해\" nghĩa là gì?", "What does 양해 mean?"], ["Thông cảm", "Thói quen", "Mất đồ"], 0),
    mc(["\"분실\" nghĩa là gì?", "What does 분실 mean?"], ["Mất, thất lạc", "Tham dự", "Hiệu quả"], 0),
    mc(["Văn nào hợp với đoạn giải thích (52)?", "Which style suits a 52 explanatory paragraph?"], ["운동은 건강에 도움이 된다.", "운동은 건강에 도움이 돼요.", "운동은 건강에 도움이 되세요."], 0),
    mc(["Câu nào hợp với chỗ ㉡ trong thư: \"일정을 (㉡)\"?", "Which fits ㉡ in a message: \"일정을 (㉡)\"?"], ["바꿔 주시면 감사하겠습니다", "바꿨다", "바꾸는 편이다"], 0),
    mc(["~기 마련이다 nghĩa là gì?", "What does ~기 마련이다 mean?"], ["Đương nhiên là, vốn dĩ", "Chỉ còn cách", "Rất muốn"], 0),
    fill("연습을 많이 할___ 실력이 늘기 마련이다.", "수록", ["수록", "때문", "까지"]),
    fill("회의에 ___ 못해서 죄송합니다.", "참석하지", ["참석하지", "참석하는", "참석해서"]),
    fill("다음 주에 친구를 집에 ___ 싶습니다.", "초대하고", ["초대하고", "초대해서", "초대하니까"]),
    order(["일정을", "다시", "알려", "주시면", "감사하겠습니다."]),
    listen("일정이 변경되었습니다.", ["일정이 변경되었습니다.", "일정이 취소되었습니다.", "일정을 변경하겠습니다."], 0),
    listen("예약을 취소하고 싶습니다.", ["예약을 취소하고 싶습니다.", "예약을 변경하고 싶습니다.", "예약을 취소했습니다."], 0),
  ],
});
