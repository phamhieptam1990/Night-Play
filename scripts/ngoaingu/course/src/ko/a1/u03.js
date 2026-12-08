/* Chương 3: Gia đình (우리, 제, 몇 명, 도) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(3, {
  title: L("Gia đình", "Family"),
  cando: {
    vi: ["Gọi tên các thành viên trong gia đình", "Nói gia đình có mấy người", "Nói nghề của bố mẹ bằng câu đơn giản"],
    en: ["I can name family members", "I can say how many people are in my family", "I can say my parents' jobs in simple sentences"],
  },
  vocab: {
    title: L("Từ vựng: gia đình", "Vocabulary: family"),
    words: [
      { t: "가족", vi: "gia đình", ipa: "gajok", ex: "우리 가족은 네 명이에요.", exVi: "Gia đình mình có bốn người." },
      { t: "아빠", vi: "bố, ba", ipa: "appa", ex: "아빠는 의사예요.", exVi: "Bố mình là bác sĩ." },
      { t: "엄마", vi: "mẹ, má", ipa: "eomma", ex: "엄마는 선생님이에요.", exVi: "Mẹ mình là giáo viên." },
      { t: "할아버지", vi: "ông", ipa: "harabeoji", ex: "할아버지는 공원에 가요.", exVi: "Ông đi công viên." },
      { t: "할머니", vi: "bà", ipa: "halmeoni", ex: "할머니는 집에 있어요.", exVi: "Bà ở nhà." },
      { t: "오빠", vi: "anh trai (em gái gọi)", ipa: "oppa", ex: "제 오빠는 학생이에요.", exVi: "Anh trai mình là học sinh." },
      { t: "언니", vi: "chị gái (em gái gọi)", ipa: "eonni", ex: "제 언니는 선생님이에요.", exVi: "Chị gái mình là giáo viên." },
      { t: "형", vi: "anh trai (em trai gọi)", ipa: "hyeong", ex: "제 형은 열두 살이에요.", exVi: "Anh trai mình mười hai tuổi." },
      { t: "누나", vi: "chị gái (em trai gọi)", ipa: "nuna", ex: "제 누나는 학생이에요.", exVi: "Chị gái mình là học sinh." },
      { t: "동생", vi: "em (trai hoặc gái)", ipa: "dongsaeng", ex: "동생은 여섯 살이에요.", exVi: "Em mình sáu tuổi." },
      { t: "우리", vi: "chúng tôi, của chúng tôi", ipa: "uri", ex: "우리 집은 학교 옆에 있어요.", exVi: "Nhà chúng mình ở cạnh trường." },
      { t: "의사", vi: "bác sĩ", ipa: "uisa", ex: "아빠는 의사예요.", exVi: "Bố mình là bác sĩ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 우리/제, 몇 명, 도", "Grammar: 우리/제, 몇 명, 도"),
    body: {
      point: L("Nói về gia đình: số người (명), sở hữu và \"cũng\" (도)", "Talking about family: counting people (명), possession and \"also\" (도)"),
      rule: L(
        "Đếm người: số thuần Hàn + 명, với 1–4 dùng 한, 두, 세, 네 (세 명, 네 명, 다섯 명). Hỏi: 가족이 몇 명이에요? " +
        "Sở hữu: 제 (của tôi, rút từ 저의) và 우리 (của chúng tôi): 제 동생, 우리 가족. Trợ từ 도 = \"cũng\" thay cho 은/는: 엄마도 의사예요. " +
        "Anh chị em: con gái gọi anh là 오빠, chị là 언니; con trai gọi anh là 형, chị là 누나.",
        "Counting people: native number + 명; 1–4 use 한, 두, 세, 네 (세 명, 네 명, 다섯 명). Ask: 가족이 몇 명이에요? " +
        "Possession: 제 (my, short for 저의) and 우리 (our): 제 동생, 우리 가족. The particle 도 = \"also\" replaces 은/는: 엄마도 의사예요. " +
        "Siblings: a girl calls her older brother 오빠 and older sister 언니; a boy calls his older brother 형 and older sister 누나."
      ),
      examples: [
        { t: "우리 가족은 네 명이에요.", vi: "Gia đình mình có bốn người." },
        { t: "제 아빠는 의사예요.", vi: "Bố mình là bác sĩ." },
        { t: "엄마도 의사예요.", vi: "Mẹ mình cũng là bác sĩ." },
        { t: "가족이 몇 명이에요?", vi: "Gia đình bạn có mấy người?" },
        { t: "언니는 한 명이에요.", vi: "Mình có một chị gái." },
        { t: "동생은 학생이에요.", vi: "Em mình là học sinh." },
      ],
      quiz: [
        fill("우리 가족은 ___ 명이에요.", "네", ["넷", "네", "사"], ["Trước 명, số 4 đổi thành 네.", "Before 명, 4 becomes 네."]),
        mc(["\"엄마도 의사예요\" — 도 nghĩa là gì?", "In \"엄마도 의사예요\", what does 도 mean?"], ["cũng", "nhưng", "ở"], 0),
        order(["가족이", "몇", "명이에요?"]),
        mc(["Em gái gọi chị gái ruột là gì?", "What does a girl call her older sister?"], ["언니", "누나", "형"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: gia đình của Lan", "Listening: Lan's family"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 가족이 몇 명이에요?", vi: "Lan ơi, gia đình bạn có mấy người?" },
        { who: "B", t: "다섯 명이에요. 아빠, 엄마, 오빠, 동생, 그리고 저예요.", vi: "Năm người. Bố, mẹ, anh trai, em và mình." },
        { who: "A", t: "아빠는 선생님이에요?", vi: "Bố bạn là giáo viên à?" },
        { who: "B", t: "아니요, 의사예요. 엄마는 선생님이에요.", vi: "Không, bố mình là bác sĩ. Mẹ mình là giáo viên." },
        { who: "A", t: "오빠는 학생이에요?", vi: "Anh trai bạn là học sinh à?" },
        { who: "B", t: "네, 오빠는 학생이에요. 동생도 학생이에요.", vi: "Vâng, anh mình là học sinh. Em mình cũng là học sinh." },
        { who: "A", t: "와, 가족이 많아요!", vi: "Ồ, gia đình bạn đông quá!" },
        { who: "B", t: "네, 맞아요.", vi: "Ừ, đúng vậy." },
      ],
      quiz: [
        mc(["Gia đình Lan có mấy người?", "How many people are in Lan's family?"], ["4", "5", "3"], 1),
        mc(["Bố Lan làm nghề gì?", "What is Lan's father?"], ["Giáo viên", "Học sinh", "Bác sĩ"], 2),
        listen("아빠는 의사예요.", ["아빠는 의사예요.", "엄마는 의사예요.", "아빠는 선생님이에요."], 0),
        mc(["Em của Lan là ai?", "What is Lan's younger sibling?"], ["Giáo viên", "Học sinh", "Bác sĩ"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: gia đình", "Talk to the AI teacher: family"),
    body: {
      goal: L("Nói gia đình có mấy người và nghề của bố hoặc mẹ.", "Say how many people are in your family and a parent's job."),
      mustUse: ["가족", "몇 명", "명이에요", "도"],
      opener: { t: "안녕하세요! 가족이 몇 명이에요?", vi: "Xin chào! Gia đình bạn có mấy người?" },
      persona: "buddy",
      sit: "neighbor",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Nói số người bằng 명 đúng", "Counts people correctly with 명"]),
    },
  },
  task: {
    title: L("Bài tập: giới thiệu gia đình", "Task: introduce your family"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: gia đình em có mấy người, bố hoặc mẹ làm nghề gì, em có anh chị em không.", "Say 3 to 4 sentences: how many people are in your family, a parent's job and whether you have siblings."),
      model: { t: "우리 가족은 네 명이에요. 아빠는 의사예요. 엄마도 의사예요. 동생은 학생이에요.", vi: "Gia đình mình có bốn người. Bố mình là bác sĩ. Mẹ mình cũng là bác sĩ. Em mình là học sinh." },
      rubric: R(["Có số người và nghề của bố mẹ", "Includes the number of people and a parent's job"], ["Mỗi ý là một câu đầy đủ", "Each idea is a full sentence"]),
    },
  },
  test: [
    mc(["\"엄마\" nghĩa là gì?", "What does 엄마 mean?"], ["Mẹ", "Bà", "Chị gái"], 0),
    mc(["Em trai gọi anh ruột là gì?", "What does a boy call his older brother?"], ["형", "오빠", "누나"], 0),
    mc(["\"우리\" nghĩa là gì?", "What does 우리 mean?"], ["Chúng tôi, của chúng tôi", "Bạn", "Họ"], 0),
    mc(["\"의사\" là nghề gì?", "What job is 의사?"], ["Bác sĩ", "Giáo viên", "Học sinh"], 0),
    fill("우리 가족은 세 ___이에요.", "명", ["명", "살", "번"]),
    fill("엄마___ 의사예요.", "도", ["도", "을", "에"], ["도 nghĩa là \"cũng\".", "도 means \"also\"."]),
    fill("제 동생은 학생___.", "이에요", ["이에요", "예요", "아니에요"]),
    fill("가족이 ___ 명이에요?", "몇", ["몇", "어디", "무슨"]),
    order(["아빠는", "의사예요."]),
    order(["가족이", "네", "명이에요."]),
    listen("가족은 다섯 명이에요.", ["가족은 다섯 명이에요.", "가족은 네 명이에요.", "가족은 세 명이에요."], 0),
    listen("엄마도 선생님이에요.", ["엄마는 의사예요.", "엄마도 선생님이에요.", "아빠도 선생님이에요."], 1),
  ],
});
