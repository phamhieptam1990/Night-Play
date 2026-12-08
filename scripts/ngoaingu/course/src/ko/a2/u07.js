/* Chương 7: Việc nhà và giúp đỡ (아/어 주세요: nhờ giúp, 아/어 줄까요?: đề nghị giúp) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(7, {
  title: L("Việc nhà và giúp đỡ", "Chores and helping"),
  cando: {
    vi: ["Nhờ người khác làm giúp bằng ~아/어 주세요", "Đề nghị giúp bằng ~아/어 줄까요?", "Nói về các việc nhà"],
    en: ["I can ask someone to do something with ~아/어 주세요", "I can offer help with ~아/어 줄까요?", "I can talk about household chores"],
  },
  vocab: {
    title: L("Từ vựng: việc nhà", "Vocabulary: chores"),
    words: [
      { t: "설거지", vi: "rửa bát", ipa: "seolgeoji", ex: "엄마하고 설거지를 해요.", exVi: "Mình rửa bát cùng mẹ." },
      { t: "청소", vi: "dọn dẹp, quét dọn", ipa: "cheongso", ex: "주말에 방을 청소해요.", exVi: "Cuối tuần mình dọn phòng." },
      { t: "빨래", vi: "giặt giũ, đồ giặt", ipa: "ppallae", ex: "엄마가 빨래를 널어요.", exVi: "Mẹ phơi quần áo." },
      { t: "쓰레기", vi: "rác", ipa: "sseuregi", ex: "쓰레기를 버려요.", exVi: "Mình đổ rác." },
      { t: "방", vi: "phòng", ipa: "bang", ex: "제 방은 작아요.", exVi: "Phòng của mình nhỏ." },
      { t: "창문", vi: "cửa sổ", ipa: "changmun", ex: "창문 밖에 비가 와요.", exVi: "Ngoài cửa sổ trời đang mưa." },
      { t: "문", vi: "cửa ra vào", ipa: "mun", ex: "문 앞에 신발이 있어요.", exVi: "Trước cửa có đôi giày." },
      { t: "도와줘요", vi: "giúp đỡ", ipa: "dowajwoyo", ex: "저는 동생을 도와줘요.", exVi: "Mình giúp em." },
      { t: "열어요", vi: "mở", ipa: "yeoreoyo", ex: "아침에 창문을 열어요.", exVi: "Buổi sáng mình mở cửa sổ." },
      { t: "닫아요", vi: "đóng", ipa: "dadayo", ex: "밤에 문을 닫아요.", exVi: "Buổi tối mình đóng cửa." },
      { t: "닦아요", vi: "lau, chùi", ipa: "dakkayo", ex: "책상을 닦아요.", exVi: "Mình lau bàn học." },
      { t: "버려요", vi: "vứt, bỏ đi", ipa: "beoryeoyo", ex: "쓰레기를 버려요.", exVi: "Mình vứt rác." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~아/어 주세요, ~아/어 줄까요?", "Grammar: ~a/eo juseyo, ~a/eo julkkayo?"),
    body: {
      point: L("Nhờ người khác giúp và đề nghị giúp người khác", "Asking for help and offering help"),
      rule: L(
        "~아/어 주세요 = làm ơn làm giúp tôi: gốc kết thúc bằng ㅏ/ㅗ thì thêm 아 주세요 (닫아 주세요), nguyên âm khác thì thêm 어 주세요 (열어 주세요), 하다 thành 해 주세요. " +
        "~아/어 줄까요? = để mình làm giúp bạn nhé? (제가 열어 줄까요?). Đáp lại: 네, 열어 주세요 (vâng, bạn mở giúp) hoặc 아니요, 괜찮아요 (không cần đâu).",
        "~아/어 주세요 = please do it for me: add 아 주세요 after a stem ending in ㅏ/ㅗ (닫아 주세요), 어 주세요 after other vowels (열어 주세요); 하다 becomes 해 주세요. " +
        "~아/어 줄까요? = shall I do it for you? (제가 열어 줄까요?). Reply: 네, 열어 주세요 (yes, please open it) or 아니요, 괜찮아요 (no, it is fine)."
      ),
      examples: [
        { t: "문을 열어 주세요.", vi: "Bạn làm ơn mở cửa giúp mình." },
        { t: "창문을 닫아 주세요.", vi: "Bạn làm ơn đóng cửa sổ giúp mình." },
        { t: "설거지를 도와주세요.", vi: "Bạn làm ơn giúp mình rửa bát." },
        { t: "제가 쓰레기를 버려 줄까요?", vi: "Để mình đổ rác giúp bạn nhé?" },
        { t: "네, 버려 주세요.", vi: "Vâng, bạn đổ giúp mình nhé." },
        { t: "제가 도와줄까요?", vi: "Để mình giúp bạn nhé?" },
      ],
      quiz: [
        fill("창문을 열어 ___.", "주세요", ["주세요", "줄까요", "봤어요"]),
        mc(["Câu nào nghĩa là \"Để mình mở cửa giúp bạn nhé?\"?", "Which means \"Shall I open the door for you?\""], ["문을 열어 줄까요?", "문을 열어 주세요.", "문을 열어 봤어요."], 0),
        order(["쓰레기를", "버려", "주세요."]),
        mc(["Muốn nhờ ai làm giúp thì dùng gì?", "What do you use to ask someone to do something for you?"], ["~아/어 주세요", "~아/어야 해요", "~지만"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: giúp mẹ việc nhà", "Listening: helping mum at home"),
    body: {
      dialog: [
        { who: "A", t: "란, 지금 바빠요?", vi: "Lan, bây giờ con bận không?" },
        { who: "B", t: "아니요, 괜찮아요. 뭐 도와줄까요?", vi: "Dạ không, con rảnh ạ. Con giúp mẹ việc gì nhé?" },
        { who: "A", t: "그럼 설거지를 도와주세요.", vi: "Vậy con giúp mẹ rửa bát nhé." },
        { who: "B", t: "네. 쓰레기도 버려 줄까요?", vi: "Vâng. Con đổ rác giúp mẹ luôn nhé?" },
        { who: "A", t: "네, 버려 주세요. 고마워요.", vi: "Ừ, con đổ giúp mẹ nhé. Cảm ơn con." },
        { who: "B", t: "그리고 창문도 열어 줄까요? 방이 더워요.", vi: "Rồi con mở cửa sổ giúp mẹ nhé? Phòng nóng quá." },
        { who: "A", t: "좋아요. 창문을 열어 주세요.", vi: "Được con. Con mở cửa sổ giúp mẹ nhé." },
        { who: "B", t: "네, 알겠어요!", vi: "Vâng, con biết rồi ạ!" },
      ],
      quiz: [
        mc(["Mẹ nhờ Lan làm gì trước?", "What does Mum ask Lan to do first?"], ["Rửa bát", "Quét nhà", "Giặt đồ"], 0),
        mc(["Lan đề nghị làm thêm việc gì?", "What else does Lan offer to do?"], ["Đổ rác", "Nấu cơm", "Đi chợ"], 0),
        listen("쓰레기도 버려 줄까요?", ["쓰레기도 버려 줄까요?", "쓰레기도 버려 주세요.", "창문도 열어 줄까요?"], 0),
        mc(["Vì sao mở cửa sổ?", "Why open the window?"], ["Phòng nóng", "Trời lạnh", "Có mùi"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giúp việc nhà", "Talk to the AI teacher: helping at home"),
    body: {
      goal: L("Nhờ ai đó làm giúp một việc và đề nghị giúp lại, dùng ~아/어 주세요 và ~아/어 줄까요?", "Ask someone to help with a chore and offer your help, using ~아/어 주세요 and ~아/어 줄까요?"),
      mustUse: ["도와주세요", "줄까요", "설거지", "청소"],
      opener: { t: "안녕하세요! 집에서 뭐 도와줘요? 설거지도 해요?", vi: "Xin chào! Ở nhà bạn giúp việc gì? Bạn có rửa bát không?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~아/어 주세요 và ~아/어 줄까요? đúng", "Uses ~아/어 주세요 and ~아/어 줄까요? correctly"]),
    },
  },
  task: {
    title: L("Bài tập: nhờ và giúp", "Task: asking and helping"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: nhờ mẹ hoặc bạn làm giúp một việc, rồi đề nghị giúp một việc khác.", "Say 3 to 4 sentences: ask your mum or a friend to do something for you, then offer to help with something else."),
      model: { t: "엄마, 창문을 열어 주세요. 제가 쓰레기를 버려 줄까요? 설거지도 도와줄까요?", vi: "Mẹ ơi, mẹ mở cửa sổ giúp con nhé. Để con đổ rác giúp mẹ nhé? Con rửa bát giúp mẹ luôn nhé?" },
      rubric: R(["Có lời nhờ và lời đề nghị giúp", "Includes a request and an offer"], ["Dùng ~아/어 주세요 và ~아/어 줄까요? đúng", "Uses ~아/어 주세요 and ~아/어 줄까요? correctly"]),
    },
  },
  test: [
    mc(["\"설거지\" nghĩa là gì?", "What does 설거지 mean?"], ["Rửa bát", "Giặt đồ", "Nấu ăn"], 0),
    mc(["\"쓰레기\" nghĩa là gì?", "What does 쓰레기 mean?"], ["Rác", "Cửa", "Bàn"], 0),
    mc(["\"닫아요\" nghĩa là gì?", "What does 닫아요 mean?"], ["Đóng", "Mở", "Lau"], 0),
    mc(["\"닦아요\" nghĩa là gì?", "What does 닦아요 mean?"], ["Lau, chùi", "Vứt", "Giúp"], 0),
    fill("문을 열어 ___.", "주세요", ["주세요", "줄까요", "봤어요"]),
    fill("제가 도와___?", "줄까요", ["줄까요", "주세요", "봤어요"], ["Đề nghị giúp: 줄까요?", "Offering help: 줄까요?"]),
    fill("창문을 닫아 ___.", "주세요", ["주세요", "줄까요", "싶어요"]),
    fill("책상을 ___.", "닦아요", ["닦아요", "열어요", "도와줘요"]),
    order(["설거지를", "도와주세요."]),
    order(["제가", "문을", "열어", "줄까요?"]),
    listen("창문을 열어 주세요.", ["창문을 열어 주세요.", "창문을 닫아 주세요.", "창문을 열어 줄까요?"], 0),
    listen("방을 청소해요.", ["방을 청소해요.", "방을 닦아요.", "방이 작아요."], 0),
  ],
});
