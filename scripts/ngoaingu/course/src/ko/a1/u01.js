/* Chương 1: Chào hỏi và giới thiệu bản thân (이에요/예요, 입니다) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(1, {
  title: L("Chào hỏi và giới thiệu bản thân", "Greetings and introductions"),
  cando: {
    vi: ["Chào và cảm ơn người khác bằng tiếng Hàn", "Giới thiệu tên và nghề (học sinh, giáo viên)", "Hỏi và trả lời câu hỏi có/không đơn giản"],
    en: ["I can greet and thank people in Korean", "I can say my name and who I am (student, teacher)", "I can ask and answer simple yes/no questions"],
  },
  vocab: {
    title: L("Từ vựng: chào hỏi", "Vocabulary: greetings"),
    words: [
      { t: "안녕하세요", vi: "xin chào", ipa: "annyeonghaseyo", ex: "안녕하세요, 선생님.", exVi: "Em chào cô ạ." },
      { t: "감사합니다", vi: "cảm ơn", ipa: "gamsahamnida", ex: "도와주셔서 감사합니다.", exVi: "Cảm ơn vì đã giúp đỡ." },
      { t: "죄송합니다", vi: "xin lỗi", ipa: "joesonghamnida", ex: "늦어서 죄송합니다.", exVi: "Xin lỗi vì mình đến muộn." },
      { t: "안녕히 가세요", vi: "tạm biệt (người ở lại nói với người đi)", ipa: "annyeonghi gaseyo", ex: "안녕히 가세요, 선생님.", exVi: "Tạm biệt cô ạ." },
      { t: "처음 뵙겠습니다", vi: "rất vui được gặp (lần đầu)", ipa: "cheoeum boepgetseumnida", ex: "처음 뵙겠습니다. 저는 란이에요.", exVi: "Rất vui được gặp. Mình là Lan." },
      { t: "반갑습니다", vi: "rất vui được gặp bạn", ipa: "bangapseumnida", ex: "만나서 반갑습니다.", exVi: "Rất vui được gặp bạn." },
      { t: "저", vi: "tôi, mình (lịch sự)", ipa: "jeo", ex: "저는 학생이에요.", exVi: "Mình là học sinh." },
      { t: "이름", vi: "tên", ipa: "ireum", ex: "제 이름은 란이에요.", exVi: "Tên mình là Lan." },
      { t: "친구", vi: "bạn bè", ipa: "chingu", ex: "지은 씨는 제 친구예요.", exVi: "Ji-eun là bạn của mình." },
      { t: "선생님", vi: "thầy cô giáo", ipa: "seonsaengnim", ex: "김 선생님은 선생님이에요.", exVi: "Cô Kim là giáo viên." },
      { t: "학생", vi: "học sinh, sinh viên", ipa: "haksaeng", ex: "란 씨는 학생이에요.", exVi: "Lan là học sinh." },
      { t: "네", vi: "vâng, dạ", ipa: "ne", ex: "네, 학생이에요.", exVi: "Vâng, mình là học sinh." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 은/는, 이에요/예요, 입니다", "Grammar: eun/neun, ieyo/yeyo, imnida"),
    body: {
      point: L("Nói \"A là B\" bằng 이에요/예요 và 입니다", "Saying \"A is B\" with 이에요/예요 and 입니다"),
      rule: L(
        "Mẫu câu: A은/는 B이에요/예요 = A là B. Trợ từ chủ đề: 은 sau chữ kết thúc bằng phụ âm, 는 sau nguyên âm (저는, 란은). " +
        "B có phụ âm cuối thì dùng 이에요 (학생이에요), không có thì dùng 예요 (친구예요). Cách nói trang trọng hơn: 입니다 (학생입니다). " +
        "Phủ định: A은/는 B이/가 아니에요. Câu hỏi: giữ nguyên câu, lên giọng ở cuối (학생이에요?). Trả lời: 네 (vâng) hoặc 아니요 (không).",
        "Pattern: A은/는 B이에요/예요 = A is B. Topic particle: 은 after a final consonant, 는 after a vowel. " +
        "Use 이에요 after a final consonant (학생이에요) and 예요 after a vowel (친구예요). More formal: 입니다. " +
        "Negative: A은/는 B이/가 아니에요. Question: same sentence with rising tone (학생이에요?). Answer: 네 (yes) or 아니요 (no)."
      ),
      examples: [
        { t: "저는 란이에요.", vi: "Mình là Lan." },
        { t: "저는 민수예요.", vi: "Mình là Min-su." },
        { t: "저는 학생입니다.", vi: "Tôi là học sinh. (trang trọng)" },
        { t: "저는 선생님이 아니에요.", vi: "Mình không phải là giáo viên." },
        { t: "란 씨는 학생이에요?", vi: "Bạn Lan là học sinh à?" },
        { t: "네, 학생이에요.", vi: "Vâng, mình là học sinh." },
      ],
      quiz: [
        fill("저___ 란이에요.", "는", ["을", "는", "에"], ["저 kết thúc bằng nguyên âm nên dùng 는.", "저 ends in a vowel, so use 는."]),
        mc(["Chọn câu đúng.", "Choose the correct sentence."], ["제 친구예요.", "제 친구이에요.", "제 친구입니다요."], 0, ["친구 không có phụ âm cuối nên dùng 예요.", "친구 has no final consonant, so use 예요."]),
        order(["저는", "선생님이", "아니에요."]),
        mc(["Cách nói trang trọng của 이에요/예요 là gì?", "What is the formal form of 이에요/예요?"], ["입니다", "아니에요", "주세요"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: làm quen ngày đầu", "Listening: meeting for the first time"),
    body: {
      dialog: [
        { who: "A", t: "안녕하세요. 처음 뵙겠습니다. 저는 란이에요.", vi: "Xin chào. Rất vui được gặp. Mình là Lan." },
        { who: "B", t: "안녕하세요. 저는 민수예요. 반갑습니다.", vi: "Xin chào. Mình là Min-su. Rất vui được gặp bạn." },
        { who: "A", t: "민수 씨는 선생님이에요?", vi: "Bạn Min-su là giáo viên à?" },
        { who: "B", t: "아니요, 선생님이 아니에요. 학생이에요.", vi: "Không, mình không phải giáo viên. Mình là học sinh." },
        { who: "A", t: "아, 그래요? 지은 씨도 학생이에요?", vi: "À, vậy à? Ji-eun cũng là học sinh à?" },
        { who: "B", t: "네, 지은 씨도 학생이에요. 제 친구예요.", vi: "Vâng, Ji-eun cũng là học sinh. Bạn ấy là bạn của mình." },
        { who: "A", t: "잘 부탁드립니다.", vi: "Mong được giúp đỡ nhé." },
        { who: "B", t: "저도 잘 부탁드립니다.", vi: "Mình cũng mong được giúp đỡ nhé." },
      ],
      quiz: [
        mc(["Min-su là ai?", "Who is Min-su?"], ["Giáo viên", "Học sinh", "Bố của Lan"], 1),
        mc(["Ji-eun là gì của Min-su?", "Who is Ji-eun to Min-su?"], ["Bạn", "Cô giáo", "Chị gái"], 0),
        listen("아니요, 선생님이 아니에요.", ["아니요, 선생님이 아니에요.", "네, 선생님이에요.", "아니요, 학생이에요."], 0),
        mc(["Hai bạn nói gì ở cuối hội thoại?", "What do they say at the end?"], ["Tạm biệt", "Mong được giúp đỡ", "Cảm ơn"], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: làm quen", "Talk to the AI teacher: meet someone new"),
    body: {
      goal: L("Chào, nói tên mình, hỏi bạn mới có phải là học sinh không.", "Say hello, give your name and ask if the new friend is a student."),
      mustUse: ["안녕하세요", "처음 뵙겠습니다", "저는", "반갑습니다"],
      opener: { t: "안녕하세요. 처음 뵙겠습니다. 저는 퀸이에요.", vi: "Xin chào. Rất vui được gặp. Mình là Quinn." },
      persona: "new-friend",
      sit: "event",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Nói thành câu đầy đủ (이에요/예요)", "Speaks in complete sentences (이에요/예요)"]),
    },
  },
  task: {
    title: L("Bài tập: giới thiệu bản thân", "Task: introduce yourself"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: chào, nói tên, nói mình là học sinh, rồi chào tạm biệt.", "Say 3 to 4 sentences: greet, say your name, say you are a student, then say goodbye."),
      model: { t: "안녕하세요. 처음 뵙겠습니다. 저는 란이에요. 학생이에요.", vi: "Xin chào. Rất vui được gặp. Mình là Lan. Mình là học sinh." },
      rubric: R(["Có chào, nói tên và nói nghề", "Includes greeting, name and who you are"], ["Mỗi ý là một câu đầy đủ", "Each idea is a full sentence"]),
    },
  },
  test: [
    mc(["\"Cảm ơn\" nói thế nào?", "How do you say \"thank you\"?"], ["감사합니다", "죄송합니다", "안녕하세요"], 0),
    mc(["Gặp cô giáo, bạn nói gì?", "You meet your teacher. What do you say?"], ["안녕하세요", "죄송합니다", "안녕히 가세요"], 0),
    mc(["\"선생님\" nghĩa là gì?", "What does 선생님 mean?"], ["Học sinh", "Bạn bè", "Thầy cô giáo"], 2),
    mc(["Lần đầu gặp người mới, nói gì?", "You meet someone for the first time. What do you say?"], ["처음 뵙겠습니다", "죄송합니다", "안녕히 가세요"], 0),
    fill("저___ 학생이에요.", "는", ["는", "을", "에"]),
    fill("지은 씨___ 학생이에요.", "도", ["을", "도", "가"], ["도 nghĩa là \"cũng\".", "도 means \"also\"."]),
    fill("저는 선생님이 ___.", "아니에요", ["아니에요", "이에요", "주세요"]),
    fill("민수___.", "예요", ["이에요", "예요", "아니에요"], ["민수 không có phụ âm cuối nên dùng 예요.", "민수 has no final consonant, so use 예요."]),
    order(["저는", "란이에요."]),
    order(["민수", "씨는", "선생님이에요?"]),
    listen("처음 뵙겠습니다.", ["처음 뵙겠습니다.", "감사합니다.", "안녕히 가세요."], 0),
    listen("친구는 학생이에요.", ["친구는 선생님이에요.", "친구는 학생이에요.", "저는 학생이에요."], 1),
  ],
});
