/* BẢN NHÁP TỰ SINH · Tiếng Anh lớp 5 · Nghe (Listening).
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "EN-G5-01",
  "grade": 5,
  "subj": "tanh",
  "title": "Nghe (Listening)",
  "screens": [
    {
      "k": "say",
      "t": "Nghe câu có ngày và giờ: on Sunday là vào Chủ nhật, half past seven là bảy rưỡi.",
      "art": "📅 on Sunday · ⏰ half past seven"
    },
    {
      "k": "say",
      "t": "Nghe nghề nghiệp và nơi chốn: doctor là bác sĩ, library là thư viện.",
      "art": "🩺 doctor · 📚 library"
    },
    {
      "k": "say",
      "t": "Nghe câu phủ định và vị trí: does not like là không thích, under là dưới.",
      "art": "🚫 does not like · ⬇️ under"
    },
    {
      "k": "choose",
      "t": "Chơi vào ngày nào?",
      "opts": [
        "Chủ nhật",
        "Thứ Hai",
        "Thứ Sáu"
      ],
      "ok": 0,
      "yes": "Đúng! on Sunday = vào Chủ nhật.",
      "no": "Nghe từ đứng sau chữ on.",
      "art": "⚽",
      "listen": "We play football on Sunday."
    },
    {
      "k": "choose",
      "t": "Mẹ làm nghề gì?",
      "opts": [
        "Giáo viên",
        "Đầu bếp",
        "Bác sĩ"
      ],
      "ok": 2,
      "yes": "Đúng! doctor = bác sĩ.",
      "no": "Nghe từ đứng sau chữ a.",
      "art": "👩‍⚕️",
      "listen": "My mother is a doctor."
    },
    {
      "k": "choose",
      "t": "Bạn đi đâu?",
      "opts": [
        "Chợ",
        "Công viên",
        "Thư viện"
      ],
      "ok": 2,
      "yes": "Đúng! library = thư viện.",
      "no": "Nghe từ đứng sau chữ the.",
      "art": "🚶",
      "listen": "I am going to the library."
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "on + ngày, at + giờ",
        "does not like = không thích",
        "Nghe cả câu rồi mới chọn đáp án"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Anh ấy không thích gì?",
      "opts": [
        "Gà",
        "Cá",
        "Thịt"
      ],
      "ok": 1,
      "hint": "Does not like là không thích, nghe từ sau nó.",
      "yes": "Đúng! fish = cá.",
      "art": "🚫",
      "listen": "He does not like fish."
    },
    {
      "q": "Lan đi học lúc mấy giờ?",
      "opts": [
        "7 giờ",
        "8 giờ",
        "6 giờ"
      ],
      "ok": 0,
      "hint": "Nghe câu thứ hai, đừng nhầm với giờ dậy.",
      "yes": "Đúng! Đi học lúc seven = 7 giờ.",
      "art": "🏫",
      "listen": "Lan gets up at six. She goes to school at seven."
    },
    {
      "q": "Mấy giờ?",
      "opts": [
        "7 giờ 30",
        "7 giờ",
        "8 giờ"
      ],
      "ok": 0,
      "hint": "Half past là rưỡi.",
      "yes": "Đúng! half past seven = 7 giờ 30.",
      "art": "🕢",
      "listen": "It is half past seven."
    }
  ]
});
