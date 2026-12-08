/* Chương 3: Ở bệnh viện và hiệu thuốc (아/어서: vì, 아/어야 해요: phải) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(3, {
  title: L("Ở bệnh viện và hiệu thuốc", "At the doctor and the pharmacy"),
  cando: {
    vi: ["Nói mình đau ở đâu và bị bệnh gì", "Nói lý do bằng ~아/어서", "Nói việc phải làm bằng ~아/어야 해요"],
    en: ["I can say where it hurts and what is wrong", "I can give a reason with ~아/어서", "I can say what I must do with ~아/어야 해요"],
  },
  vocab: {
    title: L("Từ vựng: sức khoẻ", "Vocabulary: health"),
    words: [
      { t: "병원", vi: "bệnh viện, phòng khám", ipa: "byeongwon", ex: "머리가 아파서 병원에 가요.", exVi: "Mình đau đầu nên đi bệnh viện." },
      { t: "약국", vi: "hiệu thuốc", ipa: "yakguk", ex: "약국에서 약을 사요.", exVi: "Mình mua thuốc ở hiệu thuốc." },
      { t: "약", vi: "thuốc", ipa: "yak", ex: "하루에 세 번 약을 먹어요.", exVi: "Mình uống thuốc ba lần một ngày." },
      { t: "감기", vi: "cảm cúm", ipa: "gamgi", ex: "감기에 걸렸어요.", exVi: "Mình bị cảm rồi." },
      { t: "콧물", vi: "nước mũi", ipa: "konmul", ex: "콧물이 나요.", exVi: "Mình bị sổ mũi." },
      { t: "머리", vi: "đầu", ipa: "meori", ex: "머리가 아파요.", exVi: "Mình bị đau đầu." },
      { t: "목", vi: "cổ, họng", ipa: "mok", ex: "목이 아파요.", exVi: "Mình bị đau họng." },
      { t: "기침", vi: "ho", ipa: "gichim", ex: "기침이 나요.", exVi: "Mình bị ho." },
      { t: "아파요", vi: "đau, ốm", ipa: "apayo", ex: "배가 아파요.", exVi: "Mình bị đau bụng." },
      { t: "쉬어요", vi: "nghỉ ngơi", ipa: "swieoyo", ex: "집에서 푹 쉬어요.", exVi: "Mình nghỉ ngơi thật kỹ ở nhà." },
      { t: "나아요", vi: "khỏi bệnh, đỡ", ipa: "naayo", ex: "약을 먹으면 나아요.", exVi: "Uống thuốc thì sẽ khỏi." },
      { t: "주사", vi: "mũi tiêm", ipa: "jusa", ex: "주사가 무서워요.", exVi: "Mình sợ tiêm." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~아/어서, ~아/어야 해요", "Grammar: ~a/eoseo, ~a/eoya haeyo"),
    body: {
      point: L("Nói lý do bằng ~아/어서 và việc phải làm bằng ~아/어야 해요", "Giving a reason with ~아/어서 and a must with ~아/어야 해요"),
      rule: L(
        "~아/어서 = vì... nên: gốc kết thúc bằng ㅏ/ㅗ thì thêm 아서 (가서, 아파서), nguyên âm khác thì thêm 어서 (먹어서, 걸려서), 하다 thành 해서. " +
        "Vế sau không dùng câu mệnh lệnh hay rủ rê. ~아/어야 해요 = phải: cùng cách chia (가야 해요, 먹어야 해요, 쉬어야 해요, 해야 해요).",
        "~아/어서 = because: add 아서 after a stem ending in ㅏ/ㅗ (가서, 아파서), 어서 after other vowels (먹어서, 걸려서); 하다 becomes 해서. " +
        "The second part cannot be a command or a suggestion. ~아/어야 해요 = must, formed the same way (가야 해요, 먹어야 해요, 쉬어야 해요, 해야 해요)."
      ),
      examples: [
        { t: "머리가 아파서 병원에 가요.", vi: "Mình đau đầu nên đi bệnh viện." },
        { t: "감기에 걸려서 학교에 안 가요.", vi: "Mình bị cảm nên không đi học." },
        { t: "목이 아파서 물을 마셔요.", vi: "Mình đau họng nên uống nước." },
        { t: "약을 먹어야 해요.", vi: "Mình phải uống thuốc." },
        { t: "집에서 푹 쉬어야 해요.", vi: "Mình phải nghỉ ngơi thật kỹ ở nhà." },
        { t: "병원에 가야 해요.", vi: "Mình phải đi bệnh viện." },
      ],
      quiz: [
        fill("머리가 아파___ 병원에 가요.", "서", ["서", "면", "고"], ["아파서 = vì đau nên.", "아파서 = because it hurts."]),
        mc(["Câu nào nghĩa là \"Vì bị ho nên mình uống thuốc\"?", "Which means \"I have a cough, so I take medicine\"?"], ["기침이 나서 약을 먹어요.", "기침이 나고 약을 먹어요.", "기침이 나지만 약을 먹어요."], 0),
        order(["집에서", "푹", "쉬어야", "해요."]),
        mc(["\"가야 해요\" nghĩa là gì?", "What does 가야 해요 mean?"], ["Phải đi", "Có thể đi", "Muốn đi"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: khám bệnh", "Listening: at the doctor's"),
    body: {
      dialog: [
        { who: "A", t: "어서 오세요. 어디가 아파요?", vi: "Mời vào. Em đau ở đâu?" },
        { who: "B", t: "머리가 아파요. 목도 아파요.", vi: "Em đau đầu ạ. Em cũng đau họng." },
        { who: "A", t: "기침도 해요?", vi: "Em có ho không?" },
        { who: "B", t: "네, 기침이 나요.", vi: "Có ạ, em bị ho." },
        { who: "A", t: "감기예요. 약을 먹어야 해요.", vi: "Em bị cảm. Em phải uống thuốc." },
        { who: "B", t: "학교에 가야 해요?", vi: "Em có phải đi học không ạ?" },
        { who: "A", t: "아니요, 오늘은 집에서 푹 쉬어야 해요.", vi: "Không, hôm nay em phải nghỉ ngơi thật kỹ ở nhà." },
        { who: "B", t: "네, 감사합니다.", vi: "Vâng, em cảm ơn ạ." },
      ],
      quiz: [
        mc(["Bạn nhỏ đau ở đâu?", "Where does the child hurt?"], ["Đầu và họng", "Bụng", "Chân"], 0),
        mc(["Bạn nhỏ bị bệnh gì?", "What is wrong with the child?"], ["Cảm", "Gãy tay", "Đau răng"], 0),
        listen("오늘은 집에서 푹 쉬어야 해요.", ["오늘은 집에서 푹 쉬어야 해요.", "오늘은 학교에 가야 해요.", "오늘은 병원에 가고 싶어요."], 0),
        mc(["Bác sĩ dặn gì?", "What does the doctor say?"], ["Uống thuốc và nghỉ ở nhà", "Đi học bình thường", "Đi tiêm ngay"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: em bị ốm", "Talk to the AI teacher: you are sick"),
    body: {
      goal: L("Nói mình đau ở đâu, vì sao phải nghỉ và phải làm gì (uống thuốc, nghỉ ngơi).", "Say where it hurts, why you must stay home and what you must do (take medicine, rest)."),
      mustUse: ["아파서", "약", "어야 해요", "병원"],
      opener: { t: "안녕하세요. 어디가 아파요?", vi: "Xin chào. Em đau ở đâu?" },
      persona: "school-lunch",
      sit: "doctor",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~아/어서 và ~아/어야 해요 đúng", "Uses ~아/어서 and ~아/어야 해요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: nói với bác sĩ", "Task: talk to the doctor"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: em đau ở đâu, vì sao em đến bệnh viện và em phải làm gì.", "Say 3 to 4 sentences: where it hurts, why you came to the clinic and what you must do."),
      model: { t: "머리가 아파요. 기침이 나서 병원에 왔어요. 약을 먹어야 해요. 집에서 쉬어야 해요.", vi: "Em đau đầu. Em bị ho nên đến bệnh viện. Em phải uống thuốc. Em phải nghỉ ở nhà." },
      rubric: R(["Nói được chỗ đau, lý do và việc phải làm", "Says where it hurts, a reason and what to do"], ["Dùng ~아/어서 hoặc ~아/어야 해요 đúng", "Uses ~아/어서 or ~아/어야 해요 correctly"]),
    },
  },
  test: [
    mc(["\"약국\" nghĩa là gì?", "What does 약국 mean?"], ["Hiệu thuốc", "Bệnh viện", "Trường học"], 0),
    mc(["\"감기\" nghĩa là gì?", "What does 감기 mean?"], ["Cảm cúm", "Mũi tiêm", "Thuốc"], 0),
    mc(["\"목이 아파요\" nghĩa là gì?", "What does 목이 아파요 mean?"], ["Đau họng", "Đau đầu", "Đau bụng"], 0),
    mc(["\"쉬어요\" nghĩa là gì?", "What does 쉬어요 mean?"], ["Nghỉ ngơi", "Uống thuốc", "Đi học"], 0),
    fill("기침이 나___ 약을 먹어요.", "서", ["서", "면", "지만"]),
    fill("약을 먹어___ 해요.", "야", ["야", "서", "고"]),
    fill("집에서 푹 쉬어야 ___.", "해요", ["해요", "봐요", "줘요"]),
    fill("머리가 ___ 병원에 가요.", "아파서", ["아파서", "아프면", "아프지만"], ["Lý do: 아파서 (vì đau nên).", "Reason: 아파서 (because it hurts)."]),
    order(["병원에", "가야", "해요."]),
    order(["감기에", "걸려서", "학교에", "안", "가요."]),
    listen("목이 아파서 물을 마셔요.", ["목이 아파서 물을 마셔요.", "머리가 아파서 약을 먹어요.", "목이 아파서 병원에 가요."], 0),
    listen("약을 먹으면 나아요.", ["약을 먹으면 나아요.", "약을 먹어야 해요.", "주사를 맞으면 나아요."], 0),
  ],
});
