/* BẢN NHÁP TỰ SINH · Tiếng Anh lớp 5 · Đọc (Reading).
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "EN-G5-03",
  "grade": 5,
  "subj": "tanh",
  "title": "Đọc (Reading)",
  "screens": [
    {
      "k": "say",
      "t": "Đọc đoạn ngắn, tìm chi tiết: My father is a doctor là bố tôi là bác sĩ.",
      "art": "📖 My father is a doctor."
    },
    {
      "k": "say",
      "t": "Từ vựng theo chủ đề: hobby (sở thích), job (nghề), place (nơi chốn).",
      "art": "🎨 hobby"
    },
    {
      "k": "say",
      "t": "Câu phủ định: He does not like fish.",
      "art": "does not = không"
    },
    {
      "k": "choose",
      "t": "\"He is a doctor.\" nghĩa là?",
      "opts": [
        "Anh ấy là giáo viên.",
        "Anh ấy là học sinh.",
        "Anh ấy là bác sĩ."
      ],
      "ok": 2,
      "yes": "Đúng! doctor = bác sĩ.",
      "no": "Tìm từ doctor.",
      "art": "🩺"
    },
    {
      "k": "choose",
      "t": "hobby nghĩa là?",
      "opts": [
        "nghề nghiệp",
        "ngôi nhà",
        "sở thích"
      ],
      "ok": 2,
      "yes": "Đúng! sở thích.",
      "no": "Việc em thích làm lúc rảnh.",
      "art": "🎨"
    },
    {
      "k": "choose",
      "t": "\"She does not like eggs.\" nghĩa là?",
      "opts": [
        "Cô ấy thích trứng.",
        "Cô ấy bán trứng.",
        "Cô ấy không thích trứng."
      ],
      "ok": 2,
      "yes": "Đúng! does not = không.",
      "no": "Chú ý does not: có not là phủ định.",
      "art": "🥚"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Đọc đoạn ngắn, tìm chi tiết",
        "Từ: hobby, job, place",
        "does not = không"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Bố của Lan làm nghề gì?",
      "opts": [
        "Đầu bếp",
        "Bác sĩ",
        "Giáo viên"
      ],
      "ok": 1,
      "hint": "Tìm câu nói về My father.",
      "yes": "Đúng! My father is a doctor.",
      "art": "My name is Lan. My father is a doctor."
    },
    {
      "q": "\"We go to the park.\" Chúng ta đi đâu?",
      "opts": [
        "Công viên",
        "Trường học",
        "Thư viện"
      ],
      "ok": 0,
      "hint": "Park là nơi có cây xanh, ghế đá.",
      "yes": "Đúng! park = công viên.",
      "art": "🌳"
    },
    {
      "q": "\"My hobby is drawing.\" Sở thích là gì?",
      "opts": [
        "Đọc sách",
        "Vẽ tranh",
        "Nấu ăn"
      ],
      "ok": 1,
      "hint": "Hobby là sở thích; draw là vẽ.",
      "yes": "Đúng! drawing = vẽ tranh.",
      "art": "🎨"
    }
  ]
});
