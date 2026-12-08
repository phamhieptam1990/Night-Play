/* Chương 2: Email và điện thoại công việc (냐고 / (으)라고 / 자고 하다: dẫn câu hỏi, mệnh lệnh, đề nghị) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(2, {
  title: L("Email và điện thoại công việc", "Business email and phone calls"),
  cando: {
    vi: ["Thuật lại câu hỏi, lời yêu cầu và lời rủ bằng ~냐고, ~(으)라고, ~자고 하다", "Ghi và chuyển lời nhắn qua điện thoại", "Nói về email và lịch làm việc"],
    en: ["I can report questions, orders and suggestions with ~냐고, ~(으)라고, ~자고 하다", "I can take and pass on phone messages", "I can talk about emails and schedules"],
  },
  vocab: {
    title: L("Từ vựng: email và điện thoại", "Vocabulary: email and phone"),
    words: [
      { t: "이메일", vi: "thư điện tử, email", ipa: "imeil", ex: "선생님께 이메일을 보냈어요.", exVi: "Mình đã gửi email cho thầy." },
      { t: "첨부 파일", vi: "tệp đính kèm", ipa: "cheombu pail", ex: "이메일에 첨부 파일이 없어요.", exVi: "Email không có tệp đính kèm." },
      { t: "답장", vi: "thư trả lời", ipa: "dapjang", ex: "아직 답장을 못 받았어요.", exVi: "Mình vẫn chưa nhận được thư trả lời." },
      { t: "거래처", vi: "đối tác, khách hàng làm ăn", ipa: "georaecheo", ex: "거래처에 전화를 걸어요.", exVi: "Mình gọi điện cho đối tác." },
      { t: "일정", vi: "lịch trình", ipa: "iljeong", ex: "이번 주 일정을 알려 주세요.", exVi: "Hãy cho mình biết lịch trình tuần này." },
      { t: "담당자", vi: "người phụ trách", ipa: "damdangja", ex: "담당자가 지금 자리에 없어요.", exVi: "Người phụ trách bây giờ không có ở chỗ." },
      { t: "통화해요", vi: "nói chuyện điện thoại", ipa: "tonghwahaeyo", ex: "점심시간에 거래처와 통화해요.", exVi: "Giờ nghỉ trưa mình gọi điện với đối tác." },
      { t: "전해요", vi: "chuyển lời, truyền đạt", ipa: "jeonhaeyo", ex: "부장님께 말씀을 전해요.", exVi: "Mình chuyển lời đến trưởng phòng." },
      { t: "메모해요", vi: "ghi chú", ipa: "memohaeyo", ex: "전화 내용을 메모해요.", exVi: "Mình ghi chú nội dung cuộc gọi." },
      { t: "확인해요", vi: "kiểm tra, xác nhận", ipa: "hwaginhaeyo", ex: "메일을 보내기 전에 한 번 더 확인해요.", exVi: "Trước khi gửi thư mình kiểm tra thêm một lần." },
      { t: "문의", vi: "câu hỏi, yêu cầu tư vấn", ipa: "munui", ex: "가격이 궁금해서 문의를 남겼어요.", exVi: "Mình tò mò về giá nên để lại câu hỏi." },
      { t: "요청해요", vi: "yêu cầu, đề nghị", ipa: "yocheonghaeyo", ex: "회사에 자료를 요청해요.", exVi: "Mình đề nghị công ty gửi tài liệu." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~냐고 / ~(으)라고 / ~자고 하다", "Grammar: ~냐고 / ~(으)라고 / ~자고 하다"),
    body: {
      point: L("Thuật lại câu hỏi, mệnh lệnh và lời rủ", "Reporting questions, orders and suggestions"),
      rule: L(
        "Câu hỏi: V/A + (느)냐고 하다, hay dùng ~냐고 (봤냐고 물었어요; 이에요 → (이)냐고). Mệnh lệnh: V + (으)라고 하다 (전화하라고 했어요); phủ định ~지 말라고 하다. " +
        "Lời rủ: V + 자고 하다 (통화하자고 했어요). Nhờ ai làm cho mình: ~아/어 달라고 하다 (보내 달라고 했어요). Với câu hỏi thường dùng 묻다 (물었어요): 이메일을 봤냐고 물었어요.",
        "Questions: V/A + (느)냐고 하다, usually just ~냐고 (봤냐고 물었어요; noun: (이)냐고). Orders: V + (으)라고 하다; negative ~지 말라고 하다. " +
        "Suggestions: V + 자고 하다. Requests made to me: ~아/어 달라고 하다. For questions the verb 묻다 is common."
      ),
      examples: [
        { t: "담당자가 이메일을 확인했냐고 물었어요.", vi: "Người phụ trách hỏi mình đã xem email chưa." },
        { t: "부장님이 거래처에 전화하라고 하셨어요.", vi: "Trưởng phòng bảo mình gọi cho đối tác." },
        { t: "지은 씨가 점심시간에 통화하자고 했어요.", vi: "Ji-eun đề nghị gọi nhau vào giờ nghỉ trưa." },
        { t: "란이 답장을 빨리 보내 달라고 했어요.", vi: "Lan nhờ mình gửi thư trả lời nhanh." },
        { t: "선생님이 휴대폰을 만지지 말라고 하셨어요.", vi: "Cô giáo bảo đừng chạm vào điện thoại." },
      ],
      quiz: [
        fill("담당자가 메일을 봤___ 물었어요.", "냐고", ["냐고", "다고", "라고"], ["Câu hỏi: ~냐고 (봤냐고).", "A question: ~냐고 (봤냐고)."]),
        fill("부장님이 일찍 오___ 하셨어요.", "라고", ["라고", "자고", "냐고"]),
        mc(["Chọn câu nói \"Ji-eun đề nghị cùng ăn trưa\".", "Choose: \"Ji-eun suggested having lunch together\"."], ["지은 씨가 점심을 먹자고 했어요.", "지은 씨가 점심을 먹으라고 했어요.", "지은 씨가 점심을 먹냐고 했어요."], 0),
        order(["란이", "답장을", "빨리", "보내", "달라고", "했어요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: lời nhắn từ đối tác", "Listening: a message from a partner"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 아까 거래처에서 전화가 왔어요?", vi: "Lan, lúc nãy đối tác có gọi đến không?" },
        { who: "B", t: "네, 담당자가 이메일을 확인했냐고 물었어요.", vi: "Có, người phụ trách hỏi mình đã xem email chưa." },
        { who: "A", t: "그래서 뭐라고 했어요?", vi: "Vậy bạn trả lời sao?" },
        { who: "B", t: "아직 못 봤다고 했어요. 오늘 오후에 답장하겠다고 했어요.", vi: "Mình nói là chưa xem. Mình nói chiều nay sẽ trả lời." },
        { who: "A", t: "일정은요? 담당자가 뭐라고 했어요?", vi: "Còn lịch trình thì sao? Người phụ trách đã nói gì?" },
        { who: "B", t: "내일 세 시에 통화하자고 했어요.", vi: "Họ đề nghị ba giờ ngày mai gọi điện." },
        { who: "A", t: "알겠어요. 제가 메모해 둘게요.", vi: "Mình hiểu rồi. Mình sẽ ghi chú lại." },
        { who: "B", t: "고마워요. 부장님께도 전해 주세요.", vi: "Cảm ơn bạn. Cũng chuyển lời đến trưởng phòng nhé." },
      ],
      quiz: [
        mc(["Người phụ trách đã hỏi điều gì?", "What did the person in charge ask?"], ["Đã xem email chưa", "Khi nào gửi hàng", "Có đỗ không"], 0),
        mc(["Họ sẽ gọi điện lúc nào?", "When will they talk on the phone?"], ["Ba giờ ngày mai", "Ba giờ hôm nay", "Hai giờ ngày mai"], 0),
        listen("담당자가 이메일을 확인했냐고 물었어요.", ["담당자가 이메일을 확인했냐고 물었어요.", "담당자가 이메일을 확인하라고 했어요.", "담당자가 이메일을 보내자고 했어요."], 0),
        mc(["Lan hứa trả lời khi nào?", "When did Lan promise to reply?"], ["Chiều nay", "Ngày mai", "Tuần sau"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: truyền lời nhắn", "Talk to the AI teacher: pass on a message"),
    body: {
      goal: L("Kể lại lời nhắn từ cuộc gọi: ai hỏi gì, nhờ gì, rủ gì, bằng ~냐고, ~(으)라고, ~자고.", "Pass on a phone message: who asked, requested or suggested what, using ~냐고, ~(으)라고, ~자고."),
      mustUse: ["냐고", "라고", "자고", "전해"],
      opener: { t: "여보세요? 아까 거래처에서 전화가 왔다고 들었어요. 뭐라고 했어요?", vi: "A lô? Mình nghe nói lúc nãy đối tác có gọi. Họ đã nói gì?" },
      persona: "new-friend",
      sit: "colleague",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~냐고/~(으)라고/~자고 đúng", "Uses ~냐고/~(으)라고/~자고 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: viết lời nhắn cho đồng nghiệp", "Task: write a message for a colleague"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu cho đồng nghiệp: đối tác đã hỏi gì, nhờ gì, rủ gì. Dùng ~냐고, ~(으)라고 và ~자고 하다.", "Write 4 to 5 sentences for a colleague: what the partner asked, requested and suggested. Use ~냐고, ~(으)라고 and ~자고 하다."),
      model: { t: "거래처 담당자가 이메일을 확인했냐고 물었어요. 그리고 답장을 빨리 보내 달라고 했어요. 내일 세 시에 통화하자고 했어요. 부장님께 이 일정을 전해 주세요.", vi: "Người phụ trách bên đối tác hỏi bạn đã xem email chưa. Họ còn nhờ gửi thư trả lời nhanh và đề nghị ba giờ ngày mai gọi điện. Hãy chuyển lịch này đến trưởng phòng." },
      rubric: R(["Thuật lại được câu hỏi, lời nhờ, lời rủ", "Reports a question, a request and a suggestion"], ["Dùng ~냐고/~(으)라고/~자고 đúng", "Uses ~냐고/~(으)라고/~자고 correctly"]),
    },
  },
  test: [
    mc(["\"답장\" nghĩa là gì?", "What does 답장 mean?"], ["Thư trả lời", "Tệp đính kèm", "Lịch trình"], 0),
    mc(["\"담당자\" nghĩa là gì?", "What does 담당자 mean?"], ["Người phụ trách", "Đối tác", "Nhân viên mới"], 0),
    mc(["\"메모해요\" nghĩa là gì?", "What does 메모해요 mean?"], ["Ghi chú", "Chuyển lời", "Yêu cầu"], 0),
    mc(["\"일정\" nghĩa là gì?", "What does 일정 mean?"], ["Lịch trình", "Câu hỏi", "Thư điện tử"], 0),
    fill("지우 씨가 숙제를 했___ 물었어요.", "냐고", ["냐고", "다고", "자고"]),
    fill("선생님이 조용히 하___ 하셨어요.", "라고", ["라고", "자고", "냐고"]),
    fill("란이 같이 가___ 했어요.", "자고", ["자고", "라고", "냐고"]),
    fill("민수 씨가 사진을 보내 ___ 했어요.", "달라고", ["달라고", "주자고", "주라고"]),
    order(["부장님이", "거래처에", "전화하라고", "하셨어요."]),
    order(["지은 씨가", "통화하자고", "했어요."]),
    listen("란이 답장을 빨리 보내 달라고 했어요.", ["란이 답장을 빨리 보내 달라고 했어요.", "란이 답장을 빨리 보냈냐고 했어요.", "란이 답장을 빨리 보내자고 했어요."], 0),
    listen("선생님이 휴대폰을 만지지 말라고 하셨어요.", ["선생님이 휴대폰을 만지라고 하셨어요.", "선생님이 휴대폰을 만지지 말라고 하셨어요.", "선생님이 휴대폰을 만졌냐고 하셨어요."], 1),
  ],
});
