/* Chương 7: Địa điểm và chỉ đường (어디예요, 에/에서, 있어요) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(7, {
  title: L("Địa điểm và chỉ đường", "Places and directions"),
  cando: {
    vi: ["Hỏi địa điểm ở đâu bằng 어디예요?", "Nói vật/người ở đâu bằng 에 있어요", "Phân biệt 에 (đến, ở) và 에서 (làm việc ở)"],
    en: ["I can ask where a place is with 어디예요?", "I can say where something is with 에 있어요", "I can tell 에 (to, at) from 에서 (do something at)"],
  },
  vocab: {
    title: L("Từ vựng: địa điểm", "Vocabulary: places"),
    words: [
      { t: "학교", vi: "trường học", ipa: "hakgyo", ex: "학교가 어디예요?", exVi: "Trường học ở đâu?" },
      { t: "집", vi: "nhà", ipa: "jip", ex: "저는 지금 집에 있어요.", exVi: "Bây giờ mình ở nhà." },
      { t: "공원", vi: "công viên", ipa: "gongwon", ex: "공원에서 놀아요.", exVi: "Mình chơi ở công viên." },
      { t: "도서관", vi: "thư viện", ipa: "doseogwan", ex: "도서관은 공원 앞에 있어요.", exVi: "Thư viện ở trước công viên." },
      { t: "역", vi: "nhà ga, ga tàu", ipa: "yeok", ex: "역은 저기예요.", exVi: "Nhà ga ở đằng kia." },
      { t: "화장실", vi: "nhà vệ sinh", ipa: "hwajangsil", ex: "화장실이 어디예요?", exVi: "Nhà vệ sinh ở đâu ạ?" },
      { t: "여기", vi: "ở đây", ipa: "yeogi", ex: "화장실은 여기예요.", exVi: "Nhà vệ sinh ở đây." },
      { t: "저기", vi: "ở đằng kia", ipa: "jeogi", ex: "학교는 저기예요.", exVi: "Trường học ở đằng kia." },
      { t: "어디", vi: "ở đâu", ipa: "eodi", ex: "역이 어디예요?", exVi: "Nhà ga ở đâu?" },
      { t: "오른쪽", vi: "bên phải", ipa: "oreunjjok", ex: "역은 오른쪽에 있어요.", exVi: "Nhà ga ở bên phải." },
      { t: "왼쪽", vi: "bên trái", ipa: "oenjjok", ex: "화장실은 왼쪽에 있어요.", exVi: "Nhà vệ sinh ở bên trái." },
      { t: "앞", vi: "phía trước", ipa: "ap", ex: "학교 앞에 공원이 있어요.", exVi: "Trước trường có một công viên." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 어디예요?, 에 있어요, 에서", "Grammar: 어디예요?, 에 있어요, 에서"),
    body: {
      point: L("Hỏi và nói vị trí bằng 어디, 에 있어요 và 에서", "Asking and saying where with 어디, 에 있어요 and 에서"),
      rule: L(
        "Hỏi vị trí: N이/가 어디예요? (역이 어디예요?). Trả lời: N은/는 저기예요 hoặc N은/는 + nơi + 에 있어요 (도서관은 공원 앞에 있어요). Ngược lại: 없어요 = không có. " +
        "에 chỉ nơi tồn tại hoặc nơi đến (집에 있어요, 학교에 가요). 에서 chỉ nơi diễn ra hành động (공원에서 놀아요 = chơi ở công viên). " +
        "Với 있어요/없어요, danh từ thường đi với 이/가: 공원이 있어요.",
        "Ask where: N이/가 어디예요? (역이 어디예요?). Answer: N은/는 저기예요 or N은/는 + place + 에 있어요 (도서관은 공원 앞에 있어요). Opposite: 없어요 = there isn't. " +
        "에 marks where something exists or a destination (집에 있어요, 학교에 가요). 에서 marks where an action happens (공원에서 놀아요 = play at the park). " +
        "With 있어요/없어요 the noun usually takes 이/가: 공원이 있어요."
      ),
      examples: [
        { t: "학교가 어디예요?", vi: "Trường học ở đâu?" },
        { t: "학교는 저기예요.", vi: "Trường học ở đằng kia." },
        { t: "도서관은 공원 앞에 있어요.", vi: "Thư viện ở trước công viên." },
        { t: "역은 오른쪽에 있어요.", vi: "Nhà ga ở bên phải." },
        { t: "저는 공원에서 놀아요.", vi: "Mình chơi ở công viên." },
        { t: "저는 지금 집에 있어요.", vi: "Bây giờ mình ở nhà." },
      ],
      quiz: [
        fill("도서관은 공원 앞___ 있어요.", "에", ["에", "에서", "을"], ["Chỉ vị trí tồn tại dùng 에.", "Use 에 for where something is."]),
        mc(["Hỏi nhà vệ sinh ở đâu thế nào?", "How do you ask where the restroom is?"], ["화장실이 어디예요?", "화장실이 뭐예요?", "화장실이 몇 시예요?"], 0),
        order(["역은", "오른쪽에", "있어요."]),
        mc(["Khi nào dùng 에서?", "When do you use 에서?"], ["Hành động diễn ra ở nơi nào đó", "Chỉ nói giờ", "Hỏi giá tiền"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi đường đến nhà ga", "Listening: asking the way to the station"),
    body: {
      dialog: [
        { who: "A", t: "저기요, 역이 어디예요?", vi: "Xin lỗi, nhà ga ở đâu ạ?" },
        { who: "B", t: "역은 저기예요.", vi: "Nhà ga ở đằng kia." },
        { who: "A", t: "저기 어디요?", vi: "Đằng kia chỗ nào ạ?" },
        { who: "B", t: "공원 앞에 있어요.", vi: "Ở trước công viên." },
        { who: "A", t: "공원은 어디예요?", vi: "Còn công viên ở đâu ạ?" },
        { who: "B", t: "오른쪽이에요.", vi: "Ở bên phải." },
        { who: "A", t: "감사합니다!", vi: "Cảm ơn bạn!" },
        { who: "B", t: "천만에요.", vi: "Không có gì." },
      ],
      quiz: [
        mc(["Nhà ga ở đâu?", "Where is the station?"], ["Trước công viên", "Sau trường học", "Trong thư viện"], 0),
        mc(["Công viên ở đâu?", "Where is the park?"], ["Bên trái", "Bên phải", "Đằng kia"], 1),
        listen("화장실은 왼쪽에 있어요.", ["화장실은 왼쪽에 있어요.", "화장실은 오른쪽에 있어요.", "역은 왼쪽에 있어요."], 0),
        mc(["\"천만에요\" nghĩa là gì?", "What does 천만에요 mean?"], ["Không có gì", "Xin lỗi", "Cảm ơn"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi đường", "Talk to the AI teacher: asking the way"),
    body: {
      goal: L("Hỏi một địa điểm ở đâu và hiểu câu trả lời (phải, trái, trước).", "Ask where a place is and understand the answer (right, left, in front)."),
      mustUse: ["어디예요", "있어요", "오른쪽", "왼쪽"],
      opener: { t: "안녕하세요. 어디 가요? 도와드릴까요?", vi: "Xin chào. Bạn đi đâu ạ? Mình giúp được gì không?" },
      persona: "ask-way",
      sit: "walk",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Hỏi bằng 어디예요? và hiểu 에 있어요", "Asks with 어디예요? and understands 에 있어요"]),
    },
  },
  task: {
    title: L("Bài tập: nói vị trí", "Task: say where things are"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: hỏi nhà ga ở đâu, rồi nói thư viện và công viên ở đâu.", "Say 3 to 4 sentences: ask where the station is, then say where the library and the park are."),
      model: { t: "역이 어디예요? 도서관은 저기예요. 공원은 오른쪽에 있어요.", vi: "Nhà ga ở đâu ạ? Thư viện ở đằng kia. Công viên ở bên phải." },
      rubric: R(["Có câu hỏi 어디예요 và 에 있어요", "Includes 어디예요 and 에 있어요"], ["Mỗi ý là một câu đầy đủ", "Each idea is a full sentence"]),
    },
  },
  test: [
    mc(["\"학교\" nghĩa là gì?", "What does 학교 mean?"], ["Trường học", "Nhà", "Thư viện"], 0),
    mc(["\"어디\" nghĩa là gì?", "What does 어디 mean?"], ["Ở đâu", "Mấy giờ", "Bao nhiêu"], 0),
    mc(["\"왼쪽\" nghĩa là gì?", "What does 왼쪽 mean?"], ["Bên trái", "Bên phải", "Phía trước"], 0),
    mc(["\"도서관\" là nơi nào?", "What place is 도서관?"], ["Thư viện", "Nhà ga", "Công viên"], 0),
    fill("학교가 ___예요?", "어디", ["어디", "몇", "무슨"]),
    fill("저는 집___ 있어요.", "에", ["에", "에서", "을"]),
    fill("저는 공원___ 놀아요.", "에서", ["에", "에서", "가"], ["Hành động diễn ra ở nơi nào thì dùng 에서.", "Use 에서 for where an action happens."]),
    fill("역은 공원 ___에 있어요.", "앞", ["앞", "어디", "집"]),
    order(["학교는", "저기예요."]),
    order(["도서관은", "어디예요?"]),
    listen("역은 저기예요.", ["역은 저기예요.", "학교는 저기예요.", "역은 여기예요."], 0),
    listen("화장실은 오른쪽에 있어요.", ["화장실은 왼쪽에 있어요.", "화장실은 오른쪽에 있어요.", "화장실은 어디예요."], 1),
  ],
});
