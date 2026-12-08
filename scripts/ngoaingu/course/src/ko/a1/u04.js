/* Chương 4: Giờ giấc và các thứ trong tuần (몇 시예요, 무슨 요일이에요) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(4, {
  title: L("Giờ giấc và các thứ trong tuần", "Time and days of the week"),
  cando: {
    vi: ["Hỏi và nói giờ (số thuần Hàn + 시, 반)", "Gọi tên các thứ trong tuần", "Hỏi hôm nay, ngày mai là thứ mấy"],
    en: ["I can ask and tell the time (native number + 시, 반)", "I can name the days of the week", "I can ask what day today or tomorrow is"],
  },
  vocab: {
    title: L("Từ vựng: giờ và thứ", "Vocabulary: time and days"),
    words: [
      { t: "지금", vi: "bây giờ", ipa: "jigeum", ex: "지금 세 시예요.", exVi: "Bây giờ là 3 giờ." },
      { t: "몇 시", vi: "mấy giờ", ipa: "myeot si", ex: "지금 몇 시예요?", exVi: "Bây giờ là mấy giờ?" },
      { t: "시", vi: "giờ (đơn vị)", ipa: "si", ex: "지금 두 시예요.", exVi: "Bây giờ là 2 giờ." },
      { t: "반", vi: "rưỡi, một nửa", ipa: "ban", ex: "지금 네 시 반이에요.", exVi: "Bây giờ là 4 giờ rưỡi." },
      { t: "오전", vi: "buổi sáng (trước 12 giờ trưa)", ipa: "ojeon", ex: "오전 열 시예요.", exVi: "10 giờ sáng." },
      { t: "오후", vi: "buổi chiều, tối (sau 12 giờ trưa)", ipa: "ohu", ex: "오후 세 시예요.", exVi: "3 giờ chiều." },
      { t: "오늘", vi: "hôm nay", ipa: "oneul", ex: "오늘은 토요일이에요.", exVi: "Hôm nay là thứ Bảy." },
      { t: "내일", vi: "ngày mai", ipa: "naeil", ex: "내일은 일요일이에요.", exVi: "Ngày mai là Chủ nhật." },
      { t: "월요일", vi: "thứ Hai", ipa: "woryoil", ex: "월요일에 학교에 가요.", exVi: "Thứ Hai mình đi học." },
      { t: "토요일", vi: "thứ Bảy", ipa: "toyoil", ex: "토요일은 학교에 안 가요.", exVi: "Thứ Bảy mình không đi học." },
      { t: "일요일", vi: "Chủ nhật", ipa: "iryoil", ex: "일요일에 친구를 만나요.", exVi: "Chủ nhật mình gặp bạn." },
      { t: "무슨 요일", vi: "thứ mấy", ipa: "museun yoil", ex: "오늘은 무슨 요일이에요?", exVi: "Hôm nay là thứ mấy?" },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 시 + 반, 몇 시예요?, 무슨 요일이에요?", "Grammar: 시 + 반, 몇 시예요?, 무슨 요일이에요?"),
    body: {
      point: L("Nói giờ bằng số thuần Hàn + 시 và hỏi thứ trong tuần", "Telling the time with native number + 시 and asking the day"),
      rule: L(
        "Giờ: số thuần Hàn + 시 (한 시, 두 시, 세 시, 네 시, 다섯 시… 열두 시). Rưỡi: thêm 반 (세 시 반). Buổi: 오전 (sáng) / 오후 (chiều, tối) đặt trước giờ. " +
        "Hỏi giờ: 지금 몇 시예요? Hỏi thứ: 오늘은 무슨 요일이에요? Các thứ: 월요일, 화요일, 수요일, 목요일, 금요일, 토요일, 일요일. " +
        "Trợ từ 에 sau giờ/thứ nghĩa là \"vào lúc\" (오전 열 시에, 토요일에) — sẽ học kỹ ở chương 5.",
        "Time: native number + 시 (한 시, 두 시, 세 시… 열두 시). Half past: add 반 (세 시 반). 오전 (a.m.) / 오후 (p.m.) goes before the hour. " +
        "Ask the time: 지금 몇 시예요? Ask the day: 오늘은 무슨 요일이에요? Days: 월요일, 화요일, 수요일, 목요일, 금요일, 토요일, 일요일. " +
        "The particle 에 after a time or day means \"at/on\" (오전 열 시에, 토요일에) — covered in chapter 5."
      ),
      examples: [
        { t: "지금 세 시예요.", vi: "Bây giờ là 3 giờ." },
        { t: "지금 몇 시예요?", vi: "Bây giờ là mấy giờ?" },
        { t: "지금은 두 시 반이에요.", vi: "Bây giờ là 2 giờ rưỡi." },
        { t: "오늘은 월요일이에요.", vi: "Hôm nay là thứ Hai." },
        { t: "오늘은 무슨 요일이에요?", vi: "Hôm nay là thứ mấy?" },
        { t: "내일은 토요일이에요.", vi: "Ngày mai là thứ Bảy." },
      ],
      quiz: [
        fill("지금 ___ 시예요?", "몇", ["몇", "무슨", "어디"], ["Hỏi giờ dùng 몇 시.", "Ask the time with 몇 시."]),
        mc(["\"3 giờ rưỡi\" nói thế nào?", "How do you say \"half past three\"?"], ["세 시 반", "삼 시 반", "세 반 시"], 0, ["Giờ dùng số thuần Hàn: 세 시.", "Hours use native numbers: 세 시."]),
        order(["오늘은", "무슨", "요일이에요?"]),
        mc(["Trước 시 (giờ) dùng loại số nào?", "Which number set goes before 시?"], ["Số thuần Hàn", "Số Hán-Hàn", "Không dùng số"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi giờ và thứ", "Listening: asking the time and day"),
    body: {
      dialog: [
        { who: "A", t: "지금 몇 시예요?", vi: "Bây giờ là mấy giờ?" },
        { who: "B", t: "오후 세 시 반이에요.", vi: "3 giờ rưỡi chiều." },
        { who: "A", t: "오늘은 무슨 요일이에요?", vi: "Hôm nay là thứ mấy?" },
        { who: "B", t: "토요일이에요.", vi: "Thứ Bảy." },
        { who: "A", t: "그럼 내일은 일요일이에요?", vi: "Vậy mai là Chủ nhật à?" },
        { who: "B", t: "네, 내일은 일요일이에요.", vi: "Vâng, mai là Chủ nhật." },
        { who: "A", t: "좋아요! 내일 오전 열 시에 만나요.", vi: "Tuyệt! Mai mười giờ sáng mình gặp nhau nhé." },
        { who: "B", t: "네, 오전 열 시에 만나요!", vi: "Ừ, mười giờ sáng gặp nhé!" },
      ],
      quiz: [
        mc(["Bây giờ là mấy giờ?", "What time is it now?"], ["3:30 chiều", "3:00 chiều", "10:00 sáng"], 0),
        mc(["Hôm nay là thứ mấy?", "What day is it today?"], ["Chủ nhật", "Thứ Hai", "Thứ Bảy"], 2),
        listen("내일은 일요일이에요.", ["내일은 일요일이에요.", "내일은 토요일이에요.", "오늘은 일요일이에요."], 0),
        mc(["Họ hẹn gặp nhau lúc mấy giờ?", "What time will they meet?"], ["10 giờ sáng", "3 giờ chiều", "10 giờ tối"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hẹn giờ", "Talk to the AI teacher: setting a time"),
    body: {
      goal: L("Hỏi giờ và thứ, rồi hẹn bạn gặp vào một giờ cụ thể.", "Ask the time and the day, then arrange to meet at a set time."),
      mustUse: ["몇 시", "무슨 요일", "시예요", "요일이에요"],
      opener: { t: "안녕하세요! 오늘은 일요일이에요. 지금 오전 열 시예요.", vi: "Xin chào! Hôm nay là Chủ nhật. Bây giờ là 10 giờ sáng." },
      persona: "buddy",
      sit: "textmeet",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Nói giờ đúng (số thuần Hàn + 시)", "Tells the time correctly (native number + 시)"]),
    },
  },
  task: {
    title: L("Bài tập: nói giờ và thứ", "Task: time and day"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: hôm nay là thứ mấy, bây giờ là mấy giờ, ngày mai là thứ mấy.", "Say 3 to 4 sentences: what day today is, what time it is now and what day tomorrow is."),
      model: { t: "오늘은 월요일이에요. 지금 오후 두 시 반이에요. 내일은 화요일이에요.", vi: "Hôm nay là thứ Hai. Bây giờ là 2 giờ rưỡi chiều. Ngày mai là thứ Ba." },
      rubric: R(["Có thứ, giờ và ngày mai", "Includes the day, the time and tomorrow"], ["Dùng 시 và 요일 đúng", "Uses 시 and 요일 correctly"]),
    },
  },
  test: [
    mc(["\"월요일\" là thứ mấy?", "Which day is 월요일?"], ["Thứ Hai", "Thứ Bảy", "Chủ nhật"], 0),
    mc(["\"오후\" nghĩa là gì?", "What does 오후 mean?"], ["Buổi chiều, tối", "Buổi sáng", "Hôm nay"], 0),
    mc(["\"반\" trong giờ nghĩa là gì?", "What does 반 mean in a time?"], ["Rưỡi", "Giờ", "Phút"], 0),
    mc(["\"내일\" nghĩa là gì?", "What does 내일 mean?"], ["Ngày mai", "Hôm nay", "Bây giờ"], 0),
    fill("지금 ___ 시예요?", "몇", ["몇", "무슨", "어디"]),
    fill("오늘은 무슨 ___이에요?", "요일", ["요일", "시", "살"]),
    fill("지금 두 시 ___이에요.", "반", ["반", "시", "일"]),
    fill("내일은 일요일___.", "이에요", ["예요", "이에요", "에요"], ["일요일 có phụ âm cuối nên dùng 이에요.", "일요일 has a final consonant, so use 이에요."]),
    order(["지금", "몇", "시예요?"]),
    order(["오늘은", "월요일이에요."]),
    listen("지금 세 시예요.", ["지금 세 시예요.", "지금 두 시예요.", "지금 네 시예요."], 0),
    listen("오늘은 토요일이에요.", ["오늘은 일요일이에요.", "오늘은 월요일이에요.", "오늘은 토요일이에요."], 2),
  ],
});
