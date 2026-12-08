/* Chương 2: Số đếm Hán-Hàn và thuần Hàn, tuổi (살, 몇 살이에요?) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(2, {
  title: L("Số đếm và tuổi", "Numbers and age"),
  cando: {
    vi: ["Đếm bằng số Hán-Hàn (일, 이, 삼…) và số thuần Hàn (하나, 둘, 셋…)", "Nói và hỏi tuổi", "Biết khi nào dùng loại số nào"],
    en: ["I can count with Sino-Korean (일, 이, 삼…) and native Korean (하나, 둘, 셋…) numbers", "I can say and ask someone's age", "I know which number set to use when"],
  },
  vocab: {
    title: L("Từ vựng: số và tuổi", "Vocabulary: numbers and age"),
    words: [
      { t: "일", vi: "một (số Hán-Hàn)", ipa: "il", ex: "란 씨는 일 번이에요.", exVi: "Lan là số 1." },
      { t: "이", vi: "hai (số Hán-Hàn)", ipa: "i", ex: "민수 씨는 이 번이에요.", exVi: "Min-su là số 2." },
      { t: "삼", vi: "ba (số Hán-Hàn)", ipa: "sam", ex: "지은 씨는 삼 번이에요.", exVi: "Ji-eun là số 3." },
      { t: "오", vi: "năm (số Hán-Hàn)", ipa: "o", ex: "친구는 오 번이에요.", exVi: "Bạn mình là số 5." },
      { t: "십", vi: "mười (số Hán-Hàn)", ipa: "sip", ex: "저는 십 번이에요.", exVi: "Mình là số 10." },
      { t: "하나", vi: "một (số thuần Hàn)", ipa: "hana", ex: "하나, 둘, 셋, 시작!", exVi: "Một, hai, ba, bắt đầu!" },
      { t: "둘", vi: "hai (số thuần Hàn)", ipa: "dul", ex: "친구는 둘이에요.", exVi: "Mình có hai người bạn." },
      { t: "셋", vi: "ba (số thuần Hàn)", ipa: "set", ex: "친구는 셋이에요.", exVi: "Mình có ba người bạn." },
      { t: "다섯", vi: "năm (số thuần Hàn)", ipa: "daseot", ex: "친구는 다섯이에요.", exVi: "Mình có năm người bạn." },
      { t: "열", vi: "mười (số thuần Hàn)", ipa: "yeol", ex: "친구는 열이에요.", exVi: "Mình có mười người bạn." },
      { t: "살", vi: "tuổi (đơn vị đếm tuổi)", ipa: "sal", ex: "저는 열 살이에요.", exVi: "Mình mười tuổi." },
      { t: "몇 살", vi: "mấy tuổi", ipa: "myeot sal", ex: "란 씨는 몇 살이에요?", exVi: "Bạn Lan mấy tuổi?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: số thuần Hàn + 살, 몇 살이에요?", "Grammar: native number + 살, 몇 살이에요?"),
    body: {
      point: L("Nói tuổi bằng số thuần Hàn + 살", "Saying age with a native number + 살"),
      rule: L(
        "Tiếng Hàn có hai hệ số. Số thuần Hàn: 하나, 둘, 셋, 넷, 다섯, 여섯, 일곱, 여덟, 아홉, 열 — dùng để đếm đồ vật, người và nói tuổi (열 살). " +
        "Số Hán-Hàn: 일, 이, 삼, 사, 오, 육, 칠, 팔, 구, 십 — dùng cho số thứ tự, số điện thoại, giá tiền (삼 번, 십 번). " +
        "Trước 살, 명 (người), 시 (giờ), số 1–4 đổi dạng: 한, 두, 세, 네 (한 살, 두 살, 세 살). Hỏi tuổi: 몇 살이에요? Trả lời: 저는 아홉 살이에요.",
        "Korean has two number systems. Native: 하나, 둘, 셋, 넷, 다섯, 여섯, 일곱, 여덟, 아홉, 열 — for counting things, people and age (열 살). " +
        "Sino-Korean: 일, 이, 삼, 사, 오, 육, 칠, 팔, 구, 십 — for numbering, phone numbers and prices (삼 번, 십 번). " +
        "Before 살, 명 (people) and 시 (o'clock), 1–4 change: 한, 두, 세, 네 (한 살, 두 살, 세 살). Ask: 몇 살이에요? Answer: 저는 아홉 살이에요."
      ),
      examples: [
        { t: "저는 아홉 살이에요.", vi: "Mình chín tuổi." },
        { t: "란 씨는 몇 살이에요?", vi: "Bạn Lan mấy tuổi?" },
        { t: "동생은 여섯 살이에요.", vi: "Em mình sáu tuổi." },
        { t: "친구는 열 살이에요.", vi: "Bạn mình mười tuổi." },
        { t: "삼 번이에요.", vi: "Là số 3." },
        { t: "저는 십 번이에요.", vi: "Mình là số 10." },
      ],
      quiz: [
        fill("저는 아홉 ___이에요.", "살", ["살", "번", "시"], ["Nói tuổi: số thuần Hàn + 살.", "For age: native number + 살."]),
        mc(["Nói tuổi thì dùng loại số nào?", "Which number set is used for age?"], ["Số thuần Hàn (하나, 둘…)", "Số Hán-Hàn (일, 이…)", "Cả hai đều sai"], 0),
        order(["란", "씨는", "몇", "살이에요?"]),
        mc(["\"Năm tuổi\" nói thế nào?", "How do you say \"five years old\"?"], ["다섯 살", "오 살", "오 번"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi tuổi", "Listening: asking about age"),
    body: {
      dialog: [
        { who: "A", t: "민수 씨는 몇 살이에요?", vi: "Bạn Min-su mấy tuổi?" },
        { who: "B", t: "저는 열 살이에요. 란 씨는요?", vi: "Mình mười tuổi. Còn bạn Lan?" },
        { who: "A", t: "저는 아홉 살이에요.", vi: "Mình chín tuổi." },
        { who: "B", t: "동생도 있어요?", vi: "Bạn có em không?" },
        { who: "A", t: "네, 동생은 여섯 살이에요.", vi: "Có, em mình sáu tuổi." },
        { who: "B", t: "와, 귀여워요! 이름이 뭐예요?", vi: "Ồ, dễ thương quá! Em tên là gì?" },
        { who: "A", t: "지우예요.", vi: "Em tên là Ji-u." },
        { who: "B", t: "예쁜 이름이에요.", vi: "Tên hay quá." },
      ],
      quiz: [
        mc(["Min-su mấy tuổi?", "How old is Min-su?"], ["9", "10", "6"], 1),
        mc(["Em của Lan mấy tuổi?", "How old is Lan's sibling?"], ["6", "9", "10"], 0),
        listen("저는 아홉 살이에요.", ["저는 열 살이에요.", "저는 아홉 살이에요.", "저는 여섯 살이에요."], 1),
        mc(["Em của Lan tên là gì?", "What is Lan's sibling called?"], ["Min-su", "Ji-u", "Ji-eun"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi tuổi", "Talk to the AI teacher: ask about age"),
    body: {
      goal: L("Nói tuổi của mình và hỏi tuổi bạn mới.", "Say your age and ask the new friend's age."),
      mustUse: ["몇 살", "살이에요", "저는", "친구"],
      opener: { t: "안녕하세요! 저는 퀸이에요. 저는 열 살이에요. 몇 살이에요?", vi: "Xin chào! Mình là Quinn. Mình mười tuổi. Bạn mấy tuổi?" },
      persona: "new-friend",
      sit: "textmeet",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Nói tuổi bằng số thuần Hàn + 살", "Says age with a native number + 살"]),
    },
  },
  task: {
    title: L("Bài tập: nói về tuổi", "Task: talk about age"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: tên, tuổi của em, tuổi của một người bạn hoặc em mình.", "Say 3 to 4 sentences: your name, your age, and the age of a friend or sibling."),
      model: { t: "저는 란이에요. 저는 아홉 살이에요. 친구는 열 살이에요.", vi: "Mình là Lan. Mình chín tuổi. Bạn mình mười tuổi." },
      rubric: R(["Có tên, tuổi và tuổi người khác", "Includes name, age and someone else's age"], ["Dùng 살 và số thuần Hàn đúng", "Uses 살 with native numbers correctly"]),
    },
  },
  test: [
    mc(["\"열\" nghĩa là gì?", "What does 열 mean?"], ["Mười (thuần Hàn)", "Mười (Hán-Hàn)", "Hai"], 0),
    mc(["\"Hai tuổi\" nói thế nào?", "How do you say \"two years old\"?"], ["두 살", "이 살", "둘 살"], 0),
    mc(["\"몇 살이에요?\" hỏi gì?", "What does 몇 살이에요? ask?"], ["Mấy tuổi", "Mấy giờ", "Bao nhiêu tiền"], 0),
    mc(["\"삼 번\" dùng loại số nào?", "Which number set is used in 삼 번?"], ["Hán-Hàn", "Thuần Hàn", "Không phải số"], 0),
    fill("저는 열 ___이에요.", "살", ["살", "번", "개"]),
    fill("란 씨는 ___ 살이에요?", "몇", ["몇", "무슨", "어디"]),
    fill("동생은 여섯 살___.", "이에요", ["이에요", "예요", "입니다요"], ["살 có phụ âm cuối nên dùng 이에요.", "살 has a final consonant, so use 이에요."]),
    fill("___ 번이에요.", "일", ["일", "하나", "한"], ["Số thứ tự dùng số Hán-Hàn.", "Numbering uses Sino-Korean numbers."]),
    order(["동생은", "여섯", "살이에요."]),
    order(["저는", "열", "살이에요."]),
    listen("저는 다섯 살이에요.", ["저는 열 살이에요.", "저는 다섯 살이에요.", "저는 세 살이에요."], 1),
    listen("친구는 열 살이에요.", ["친구는 열 살이에요.", "친구는 여섯 살이에요.", "친구는 아홉 살이에요."], 0),
  ],
});
