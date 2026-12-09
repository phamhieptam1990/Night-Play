/* Chương 2: Hán tự ngữ và thành ngữ bốn chữ (~기 그지없다 / ~(으)ㄹ 따름이다) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(2, {
  title: L("Hán tự ngữ và thành ngữ bốn chữ", "Sino-Korean words and four-character idioms"),
  cando: {
    vi: ["Hiểu và dùng thành ngữ bốn chữ (사자성어) thường gặp", "Diễn đạt cảm xúc trang trọng bằng ~기 그지없다 và ~(으)ㄹ 따름이다", "Đoán nghĩa từ Hán Hàn qua từng chữ"],
    en: ["I can understand and use common four-character idioms (사자성어)", "I can express formal feelings with ~기 그지없다 and ~(으)ㄹ 따름이다", "I can guess Sino-Korean words from their characters"],
  },
  vocab: {
    title: L("Từ vựng: thành ngữ bốn chữ", "Vocabulary: four-character idioms"),
    words: [
      { t: "일석이조", vi: "một mũi tên trúng hai đích (一石二鳥)", ipa: "ilseogijo", ex: "운동하면서 영어도 배우니 일석이조예요.", exVi: "Vừa tập thể dục vừa học tiếng Anh nên một công đôi việc." },
      { t: "유비무환", vi: "có chuẩn bị thì không lo (有備無患)", ipa: "yubimuhwan", ex: "유비무환이라고 미리 준비해 두세요.", exVi: "Có chuẩn bị thì không lo, hãy chuẩn bị trước." },
      { t: "동문서답", vi: "hỏi đông đáp tây (東問西答)", ipa: "dongmunseodap", ex: "질문과 상관없는 동문서답을 했어요.", exVi: "Mình đã trả lời lạc đề, chẳng liên quan gì đến câu hỏi." },
      { t: "이심전심", vi: "tâm đầu ý hợp (以心傳心)", ipa: "isimjeonsim", ex: "우리는 이심전심으로 서로의 마음을 알아요.", exVi: "Chúng tôi tâm đầu ý hợp, hiểu lòng nhau." },
      { t: "설상가상", vi: "họa vô đơn chí (雪上加霜)", ipa: "seolsanggasang", ex: "설상가상으로 비까지 쏟아지기 시작했어요.", exVi: "Họa vô đơn chí, trời còn bắt đầu đổ mưa." },
      { t: "고진감래", vi: "khổ tận cam lai (苦盡甘來)", ipa: "gojingamnae", ex: "고진감래라더니 고생 끝에 합격했어요.", exVi: "Đúng là khổ tận cam lai, vất vả xong thì đỗ." },
      { t: "작심삼일", vi: "ba ngày nhiệt huyết rồi bỏ (作心三日)", ipa: "jaksimsamil", ex: "새해 결심이 작심삼일로 끝났어요.", exVi: "Quyết tâm năm mới chỉ kéo dài ba ngày." },
      { t: "막상막하", vi: "ngang tài ngang sức (莫上莫下)", ipa: "maksangmakha", ex: "두 선수의 실력이 막상막하예요.", exVi: "Thực lực hai vận động viên ngang ngửa nhau." },
      { t: "자초지종", vi: "đầu đuôi ngọn ngành (自初至終)", ipa: "jachojijong", ex: "사건의 자초지종을 설명해 주세요.", exVi: "Hãy giải thích đầu đuôi sự việc." },
      { t: "시종일관", vi: "trước sau như một (始終一貫)", ipa: "sijongilgwan", ex: "그는 시종일관 같은 주장을 했어요.", exVi: "Anh ấy trước sau như một giữ nguyên lập trường." },
      { t: "우유부단", vi: "thiếu quyết đoán (優柔不斷)", ipa: "uyubudan", ex: "우유부단한 성격 때문에 결정을 못 해요.", exVi: "Vì tính thiếu quyết đoán nên mình không thể quyết định." },
      { t: "십중팔구", vi: "tám chín phần mười (十中八九)", ipa: "sipjungpalgu", ex: "이 일은 십중팔구 실패할 거예요.", exVi: "Việc này tám chín phần mười sẽ thất bại." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~기 그지없다 / ~(으)ㄹ 따름이다", "Grammar: ~기 그지없다 / ~(으)ㄹ 따름이다"),
    body: {
      point: L("Diễn đạt cảm xúc trang trọng: cực kỳ ~ / chỉ đơn giản là ~", "Formal expressions: extremely ~ / nothing more than ~"),
      rule: L(
        "A + 기 그지없다: cực kỳ, vô cùng (감사하기 그지없다, 안타깝기 그지없다); thường đi với tính từ chỉ cảm xúc, dùng trong lời phát biểu và văn viết trang trọng. " +
        "V + (으)ㄹ 따름이다: chỉ đơn giản là, không có gì hơn (최선을 다했을 따름입니다); mang sắc thái khiêm tốn hoặc cảm thán, đi với cả ~(으)ㄹ 뿐이다 nhưng trang trọng hơn. " +
        "Thành ngữ bốn chữ thường dùng làm danh từ (일석이조예요) hoặc thêm ~(으)로 / ~의 (설상가상으로).",
        "A + 기 그지없다: extremely, endlessly (감사하기 그지없다, 안타깝기 그지없다); mostly with emotion adjectives, in speeches and formal writing. " +
        "V + (으)ㄹ 따름이다: nothing more than, merely (최선을 다했을 따름입니다); humble or exclamatory, a more formal cousin of ~(으)ㄹ 뿐이다. " +
        "Four-character idioms act as nouns (일석이조예요) or take ~(으)로 (설상가상으로)."
      ),
      examples: [
        { t: "합격 소식을 들으니 기쁘기 그지없습니다.", vi: "Nghe tin đỗ, tôi vui khôn xiết." },
        { t: "도와주신 은혜에 감사하기 그지없습니다.", vi: "Tôi vô cùng biết ơn vì ân huệ đã giúp đỡ." },
        { t: "저는 당연히 해야 할 일을 했을 따름입니다.", vi: "Tôi chỉ làm việc mình đáng làm mà thôi." },
        { t: "그의 노력에 그저 감탄할 따름이다.", vi: "Trước nỗ lực của anh ấy, tôi chỉ biết thán phục." },
        { t: "결과를 보니 안타깝기 그지없다.", vi: "Nhìn kết quả mà tiếc nuối vô cùng." },
      ],
      quiz: [
        fill("도와주셔서 감사하___ 그지없습니다.", "기", ["기", "게", "ㄹ"], ["Tính từ + 기 그지없다.", "Adjective + 기 그지없다."]),
        fill("저는 맡은 일을 했을 ___입니다.", "따름", ["따름", "나름", "대로"]),
        mc(["\"설상가상\" có nghĩa là gì?", "What does 설상가상 mean?"], ["Họa vô đơn chí", "Khổ tận cam lai", "Tâm đầu ý hợp"], 0),
        order(["합격 소식을", "들으니", "기쁘기", "그지없습니다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: lời phát biểu nhận giải", "Listening: an award speech"),
    body: {
      dialog: [
        { who: "A", t: "지우 씨, 올해의 직원상을 받으셨다면서요? 축하합니다.", vi: "Ji-u, nghe nói bạn nhận giải nhân viên của năm? Xin chúc mừng." },
        { who: "B", t: "감사합니다. 믿기지 않아서 놀랍기 그지없습니다.", vi: "Cảm ơn bạn. Tôi không tin nổi, ngạc nhiên vô cùng." },
        { who: "A", t: "시종일관 성실하게 일하셨으니 받을 만하세요.", vi: "Bạn làm việc chăm chỉ trước sau như một nên xứng đáng nhận." },
        { who: "B", t: "저는 맡은 일을 했을 따름인걸요.", vi: "Tôi chỉ làm việc mình được giao thôi mà." },
        { who: "A", t: "고진감래라더니 지난해 힘들었던 프로젝트가 결국 성공했잖아요.", vi: "Đúng là khổ tận cam lai, dự án vất vả năm ngoái cuối cùng đã thành công mà." },
        { who: "B", t: "맞아요. 설상가상으로 예산까지 줄었을 때는 포기하고 싶었어요.", vi: "Đúng vậy. Lúc họa vô đơn chí, ngân sách lại bị cắt, tôi đã muốn bỏ cuộc." },
        { who: "A", t: "그래도 팀원들과 이심전심으로 버텼군요.", vi: "Vậy mà bạn vẫn cùng đồng đội tâm đầu ý hợp mà vượt qua." },
        { who: "B", t: "네, 팀원들께 감사할 따름입니다.", vi: "Vâng, tôi chỉ biết cảm ơn các thành viên trong nhóm." },
      ],
      quiz: [
        mc(["Ji-u nhận được giải gì?", "What award did Ji-u receive?"], ["Nhân viên của năm", "Giải nhất cuộc thi", "Giải sáng kiến"], 0),
        mc(["Điều gì khiến Ji-u muốn bỏ cuộc?", "What made Ji-u want to give up?"], ["Ngân sách bị cắt", "Lương thấp", "Bị chuyển công tác"], 0),
        listen("저는 맡은 일을 했을 따름입니다.", ["저는 맡은 일을 했을 따름입니다.", "저는 맡은 일을 했을 뿐이었습니다.", "저는 맡은 일을 하지 않았습니다."], 0),
        mc(["Ji-u cảm ơn ai trong lời cuối?", "Whom does Ji-u thank at the end?"], ["Các thành viên trong nhóm", "Trưởng phòng", "Gia đình"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bài phát biểu cảm ơn", "Talk to the AI teacher: a thank-you speech"),
    body: {
      goal: L("Phát biểu cảm ơn trang trọng, dùng ít nhất hai thành ngữ bốn chữ, ~기 그지없다 và ~(으)ㄹ 따름이다.", "Give a formal thank-you speech using at least two four-character idioms, ~기 그지없다 and ~(으)ㄹ 따름이다."),
      mustUse: ["그지없", "따름", "고진감래", "시종일관"],
      opener: { t: "오늘은 졸업식 날이에요. 대표로 감사의 말씀을 한마디 해 주시겠어요?", vi: "Hôm nay là lễ tốt nghiệp. Bạn có thể thay mặt phát biểu vài lời cảm ơn không?" },
      persona: "new-friend",
      sit: "free",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng thành ngữ bốn chữ đúng và trang trọng", "Uses four-character idioms correctly and formally"]),
    },
  },
  task: {
    title: L("Bài tập: lời phát biểu ngắn", "Task: a short speech"),
    body: {
      kind: "speak",
      prompt: L("Nói 4 đến 5 câu phát biểu cảm ơn, dùng ~기 그지없다, ~(으)ㄹ 따름이다 và ít nhất hai thành ngữ bốn chữ.", "Say 4 to 5 sentences of a thank-you speech using ~기 그지없다, ~(으)ㄹ 따름이다 and at least two four-character idioms."),
      model: { t: "오늘 이렇게 상을 받게 되어 기쁘기 그지없습니다. 고진감래라는 말처럼 힘든 시간을 지나 이 자리에 섰습니다. 저는 시종일관 최선을 다했을 따름입니다. 도와주신 모든 분께 감사할 따름입니다.", vi: "Hôm nay được nhận giải, tôi vui khôn xiết. Như câu khổ tận cam lai, tôi đã đi qua thời gian vất vả để đứng ở đây. Tôi chỉ đơn giản là trước sau như một cố gắng hết mình. Tôi chỉ biết cảm ơn tất cả những ai đã giúp đỡ." },
      rubric: R(["Dùng đúng thành ngữ bốn chữ", "Uses four-character idioms correctly"], ["Dùng ~기 그지없다 và ~(으)ㄹ 따름이다 đúng", "Uses ~기 그지없다 and ~(으)ㄹ 따름이다 correctly"]),
    },
  },
  test: [
    mc(["\"일석이조\" nghĩa là gì?", "What does 일석이조 mean?"], ["Một công đôi việc", "Ba ngày nhiệt huyết", "Thiếu quyết đoán"], 0),
    mc(["\"동문서답\" nghĩa là gì?", "What does 동문서답 mean?"], ["Hỏi đông đáp tây", "Đầu đuôi ngọn ngành", "Ngang tài ngang sức"], 0),
    mc(["\"작심삼일\" nghĩa là gì?", "What does 작심삼일 mean?"], ["Quyết tâm không lâu", "Ba người đồng lòng", "Ba ngày nghỉ"], 0),
    mc(["\"막상막하\" nghĩa là gì?", "What does 막상막하 mean?"], ["Ngang tài ngang sức", "Trên dưới phân minh", "Tám chín phần mười"], 0),
    fill("그 소식을 들으니 안타깝___ 그지없습니다.", "기", ["기", "게", "ㄹ"]),
    fill("저는 제 일을 했을 ___입니다.", "따름", ["따름", "나름", "대로"]),
    fill("그의 노력에 감탄할 ___이다.", "따름", ["따름", "나름", "뿐만"]),
    fill("선생님의 은혜에 감사하___ 그지없습니다.", "기", ["기", "게", "ㄹ"]),
    order(["설상가상으로", "비까지", "쏟아지기", "시작했어요."]),
    order(["그는", "시종일관", "같은", "주장을", "했어요."]),
    listen("고진감래라더니 고생 끝에 합격했어요.", ["고진감래라더니 고생 끝에 합격했어요.", "작심삼일이라더니 고생 끝에 합격했어요.", "고진감래라더니 고생 끝에 불합격했어요."], 0),
    listen("이 일은 십중팔구 실패할 거예요.", ["이 일은 십중팔구 실패할 거예요.", "이 일은 십중팔구 성공할 거예요.", "이 일은 일석이조로 실패할 거예요."], 0),
  ],
});
