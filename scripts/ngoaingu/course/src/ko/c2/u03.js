/* Chương 3: Đọc xã luận (~(으)ㅁ에도 불구하고 / ~아/어야 할 것이다: bất chấp…, cần phải… — giọng xã luận) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(3, {
  title: L("Đọc xã luận", "Reading editorials"),
  cando: {
    vi: ["Nhận ra lập trường và giọng điệu của một bài xã luận", "Dùng ~(으)ㅁ에도 불구하고 và ~아/어야 할 것이다 để phê bình và kiến nghị", "Tóm tắt luận điểm chính của một xã luận"],
    en: ["I can identify the stance and tone of an editorial", "I can criticise and recommend with ~(으)ㅁ에도 불구하고 and ~아/어야 할 것이다", "I can summarise the main argument of an editorial"],
  },
  vocab: {
    title: L("Từ vựng: xã luận", "Vocabulary: editorials"),
    words: [
      { t: "사설", vi: "xã luận", ipa: "saseol", ex: "오늘 사설은 교육 정책을 비판했다.", exVi: "Xã luận hôm nay phê phán chính sách giáo dục." },
      { t: "논조", vi: "giọng điệu, quan điểm của bài viết", ipa: "nonjo", ex: "이 신문은 정부에 비판적인 논조를 유지해 왔다.", exVi: "Tờ báo này vẫn giữ giọng điệu phê phán chính phủ." },
      { t: "촉구", vi: "thúc giục, kêu gọi mạnh mẽ", ipa: "chokgu", ex: "사설은 국회에 신속한 처리를 촉구했다.", exVi: "Xã luận kêu gọi Quốc hội xử lý nhanh chóng." },
      { t: "자성", vi: "tự kiểm điểm, tự răn", ipa: "jaseong", ex: "정치권의 자성이 요구되고 있다.", exVi: "Giới chính trị đang bị đòi hỏi phải tự kiểm điểm." },
      { t: "간과", vi: "bỏ qua, xem nhẹ", ipa: "gangwa", ex: "이 문제의 심각성을 간과해서는 안 된다.", exVi: "Không được xem nhẹ mức độ nghiêm trọng của vấn đề này." },
      { t: "미봉책", vi: "biện pháp chắp vá, tạm bợ", ipa: "mibongchaek", ex: "일시적인 지원금은 미봉책에 불과하다.", exVi: "Khoản hỗ trợ tạm thời chỉ là biện pháp chắp vá." },
      { t: "근본적", vi: "mang tính căn bản", ipa: "geunbonjeok", ex: "근본적인 해결책을 마련해야 한다.", exVi: "Cần chuẩn bị giải pháp căn bản." },
      { t: "책임 소재", vi: "trách nhiệm thuộc về ai", ipa: "chaegim sojae", ex: "사고의 책임 소재를 명확히 가려야 한다.", exVi: "Phải làm rõ trách nhiệm của vụ tai nạn thuộc về ai." },
      { t: "쟁점", vi: "điểm tranh cãi", ipa: "jaengjeom", ex: "세금 인상이 이번 논의의 핵심 쟁점이다.", exVi: "Việc tăng thuế là điểm tranh cãi cốt lõi của cuộc bàn luận lần này." },
      { t: "성찰", vi: "suy ngẫm, tự soi xét", ipa: "seongchal", ex: "우리 사회는 뼈아픈 성찰이 필요하다.", exVi: "Xã hội chúng ta cần một sự soi xét thấu đáo, đau đớn." },
      { t: "공론", vi: "thảo luận công khai của dư luận", ipa: "gongnon", ex: "이 사안은 공론의 장에서 다뤄져야 한다.", exVi: "Vấn đề này cần được bàn trong không gian thảo luận công khai." },
      { t: "경종", vi: "hồi chuông cảnh tỉnh", ipa: "gyeongjong", ex: "이번 사건은 우리 사회에 경종을 울렸다.", exVi: "Vụ việc lần này đã rung hồi chuông cảnh tỉnh cho xã hội." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㅁ에도 불구하고 / ~아/어야 할 것이다", "Grammar: ~(으)ㅁ에도 불구하고 / ~아/어야 할 것이다"),
    body: {
      point: L("Bất chấp điều đã có, vẫn xảy ra điều trái kỳ vọng: ~(으)ㅁ에도 불구하고", "Despite what is the case, the unexpected still happens: ~(으)ㅁ에도 불구하고"),
      rule: L(
        "N + 에도 불구하고 (경고에도 불구하고); V/A + (으)ㅁ에도 불구하고 (경고가 있었음에도 불구하고; 이다 → (이)ㅁ에도). Vế sau thường là kết quả trái với điều mong đợi, nên đây là cấu trúc chủ lực để phê bình trong xã luận. " +
        "Cuối bài xã luận hay có kiến nghị: ~아/어야 할 것이다 (정부는 책임을 져야 할 것이다), nhẹ hơn ~아/어야 한다 và mang giọng kết luận trang trọng. Văn xã luận dùng 한다체 (~다), không dùng ~요.",
        "N + 에도 불구하고; V/A + (으)ㅁ에도 불구하고 (noun: (이)ㅁ에도). The second clause is usually a result contrary to expectation, which makes this the workhorse of editorial criticism. " +
        "Editorials end with a recommendation: ~아/어야 할 것이다, a formal, slightly softer form of ~아/어야 한다. Editorials are written in 한다체 (~다), never ~요."
      ),
      examples: [
        { t: "거듭된 경고에도 불구하고 같은 사고가 되풀이되고 있다.", vi: "Bất chấp những cảnh báo liên tiếp, cùng một loại tai nạn vẫn lặp lại." },
        { t: "정부는 위험을 알고 있었음에도 불구하고 대책을 세우지 않았다.", vi: "Chính phủ đã biết nguy cơ mà vẫn không lập đối sách." },
        { t: "경기 회복이 더딤에도 불구하고 세금은 오히려 늘었다.", vi: "Dù kinh tế phục hồi chậm, thuế lại còn tăng thêm." },
        { t: "당국은 이번 사태의 책임을 분명히 가려야 할 것이다.", vi: "Cơ quan chức năng cần làm rõ trách nhiệm của sự việc lần này." },
        { t: "일시적 처방에 그치지 않고 근본적인 개혁에 나서야 할 것이다.", vi: "Không dừng ở việc kê đơn tạm thời, cần bắt tay vào cải cách căn bản." },
      ],
      quiz: [
        fill("거듭된 경고___ 불구하고 사고가 반복되었다.", "에도", ["에도", "으로도", "에서도"], ["Danh từ + 에도 불구하고.", "Noun + 에도 불구하고."]),
        fill("대책이 마련되지 않았___ 불구하고 비판이 이어졌다.", "음에도", ["음에도", "기에도", "는데도"], ["Gốc kết thúc bằng phụ âm (않았) + 음에도 불구하고.", "A stem ending in a consonant (않았) + 음에도 불구하고."]),
        mc(["Câu nào có nghĩa \"Bất chấp cảnh báo, vẫn lặp lại\"?", "Which sentence means \"Despite the warnings, it keeps happening\"?"], ["경고에도 불구하고 되풀이되고 있다.", "경고 때문에 되풀이되고 있다.", "경고가 있으면 되풀이될 것이다."], 0),
        order(["정부는", "책임을", "분명히", "져야", "할 것이다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bàn về một xã luận", "Listening: discussing an editorial"),
    body: {
      dialog: [
        { who: "A", t: "오늘 사설 읽어 봤어요? 청년 일자리 문제를 다뤘더라고요.", vi: "Hôm nay bạn đọc xã luận chưa? Bài bàn về vấn đề việc làm cho thanh niên." },
        { who: "B", t: "네, 논조가 꽤 날카롭던데요. 대책이 쏟아졌음에도 불구하고 상황이 나아지지 않았다고요.", vi: "Có, giọng điệu khá sắc. Nói rằng dù đối sách đưa ra dồn dập mà tình hình vẫn không khá hơn." },
        { who: "A", t: "저는 지원금이 미봉책에 불과하다는 대목에 공감했어요.", vi: "Mình đồng cảm với đoạn nói khoản hỗ trợ chỉ là biện pháp chắp vá." },
        { who: "B", t: "맞아요. 근본적인 구조를 바꿔야 한다는 게 핵심이죠.", vi: "Đúng vậy. Cốt lõi là phải thay đổi cơ cấu căn bản." },
        { who: "A", t: "마지막 문장은 어떻게 끝나요?", vi: "Câu cuối kết thúc thế nào?" },
        { who: "B", t: "정부가 책임 있는 자세로 나서야 할 것이라고 촉구했어요.", vi: "Bài kêu gọi chính phủ phải ra tay với thái độ có trách nhiệm." },
        { who: "A", t: "결국 쟁점은 예산보다 의지의 문제겠네요.", vi: "Rốt cuộc điểm tranh cãi là vấn đề ý chí hơn là ngân sách nhỉ." },
        { who: "B", t: "저도 그렇게 읽었어요.", vi: "Mình cũng đọc ra như vậy." },
      ],
      quiz: [
        mc(["Xã luận bàn về vấn đề gì?", "What does the editorial discuss?"], ["Việc làm của thanh niên", "Giá nhà ở", "Giáo dục mầm non"], 0),
        mc(["Xã luận cho khoản hỗ trợ là gì?", "What does the editorial call the subsidy?"], ["Biện pháp chắp vá", "Giải pháp căn bản", "Điều đáng khen"], 0),
        listen("대책이 쏟아졌음에도 불구하고 상황은 나아지지 않았다.", ["대책이 쏟아졌음에도 불구하고 상황은 나아지지 않았다.", "대책이 쏟아졌기 때문에 상황은 나아졌다.", "대책이 없었음에도 불구하고 상황은 나아졌다."], 0),
        mc(["Xã luận kết thúc bằng điều gì?", "How does the editorial end?"], ["Kêu gọi chính phủ ra tay có trách nhiệm", "Khen ngợi chính phủ", "Đề nghị tăng thuế"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bình luận một vấn đề xã hội", "Talk to the AI teacher: comment on a social issue"),
    body: {
      goal: L("Phê bình một vấn đề xã hội bằng ~(으)ㅁ에도 불구하고 và nêu kiến nghị bằng ~아/어야 할 것이다 như giọng xã luận.", "Criticise a social issue with ~(으)ㅁ에도 불구하고 and make a recommendation with ~아/어야 할 것이다, in an editorial voice."),
      mustUse: ["에도 불구하고", "야 할 것이다", "미봉책", "근본적"],
      opener: { t: "안녕하세요. 오늘은 신문 사설처럼 사회 문제를 비판해 봐요. 요즘 가장 마음에 걸리는 사회 문제는 무엇인가요?", vi: "Xin chào. Hôm nay mình phê bình vấn đề xã hội như một xã luận nhé. Dạo này vấn đề xã hội nào bạn vướng bận nhất?" },
      persona: "teacher",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Giọng văn trang trọng, lập luận rõ", "Formal tone and a clear argument"]),
    },
  },
  task: {
    title: L("Bài tập: viết một đoạn xã luận ngắn", "Task: write a short editorial paragraph"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu theo giọng xã luận về một vấn đề xã hội, dùng ~(으)ㅁ에도 불구하고 và ~아/어야 할 것이다 (văn 한다체).", "Write 4 to 5 sentences in an editorial voice about a social issue, using ~(으)ㅁ에도 불구하고 and ~아/어야 할 것이다 (한다체)."),
      model: { t: "거듭된 경고에도 불구하고 안전사고가 끊이지 않고 있다. 현장에서는 비용 문제를 이유로 점검을 미루었음에도 불구하고 책임을 지는 사람은 없다. 이러한 땜질식 대응은 미봉책에 불과하다. 당국은 근본적인 제도 개선에 나서야 할 것이다.", vi: "Bất chấp những cảnh báo liên tiếp, tai nạn an toàn vẫn không dứt. Dù hiện trường viện lý do chi phí để hoãn kiểm tra, vẫn không có ai chịu trách nhiệm. Cách đối phó vá víu này chỉ là biện pháp chắp vá. Cơ quan chức năng cần bắt tay cải thiện chế độ một cách căn bản." },
      rubric: R(["Dùng đúng ~(으)ㅁ에도 불구하고", "Uses ~(으)ㅁ에도 불구하고 correctly"], ["Giọng xã luận, kiến nghị rõ", "Editorial voice with a clear recommendation"]),
    },
  },
  test: [
    mc(["\"미봉책\" nghĩa là gì?", "What does 미봉책 mean?"], ["Biện pháp chắp vá", "Giải pháp căn bản", "Kế hoạch dài hạn"], 0),
    mc(["\"경종을 울리다\" nghĩa là gì?", "What does 경종을 울리다 mean?"], ["Rung hồi chuông cảnh tỉnh", "Ca ngợi", "Giữ im lặng"], 0),
    mc(["\"간과하다\" nghĩa là gì?", "What does 간과하다 mean?"], ["Bỏ qua, xem nhẹ", "Nhấn mạnh", "Kêu gọi"], 0),
    mc(["Câu nào hợp giọng xã luận nhất?", "Which sentence best fits an editorial voice?"], ["정부는 대책을 마련해야 할 것이다.", "정부가 대책을 마련해야 해요.", "정부는 대책을 마련해야지요."], 0),
    fill("거듭된 지적___ 불구하고 개선되지 않았다.", "에도", ["에도", "으로도", "에서도"]),
    fill("충분한 시간이 있었___ 불구하고 준비하지 못했다.", "음에도", ["음에도", "기에도", "는데도"]),
    fill("당국은 책임을 분명히 ___ 할 것이다.", "물어야", ["물어야", "물어서", "물으면"], ["Cần ~아/어야 할 것이다: 물어야.", "We need ~아/어야 할 것이다: 물어야."]),
    fill("그 대책은 일시적 처방에 ___ 않는다.", "그치지", ["그치지", "그치고", "그치면"], ["Phủ định ~지 않다: 그치지 않는다.", "Negative ~지 않다: 그치지 않는다."]),
    order(["일시적인", "지원금은", "미봉책에", "불과하다."]),
    order(["경고에도", "불구하고", "사고가", "되풀이되고", "있다."]),
    listen("근본적인 해결책을 마련해야 할 것이다.", ["근본적인 해결책을 마련해야 할 것이다.", "근본적인 해결책을 마련하지 않을 것이다.", "일시적인 해결책을 마련해야 할 것이다."], 0),
    listen("이번 사건은 우리 사회에 경종을 울렸다.", ["이번 사건은 우리 사회에 경종을 울렸다.", "이번 사건은 우리 사회에 박수를 보냈다.", "이번 사건은 우리 가족에 경종을 울렸다."], 0),
  ],
});
