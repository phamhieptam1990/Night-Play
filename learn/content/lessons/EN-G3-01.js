/* BẢN NHÁP TỰ SINH · Tiếng Anh lớp 3 · Nghe (Listening).
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "EN-G3-01",
  "grade": 3,
  "subj": "tanh",
  "title": "Nghe (Listening)",
  "screens": [
    {
      "k": "say",
      "t": "Nghe câu tiếng Anh ngắn, tìm từ khoá: like là thích, name là tên.",
      "art": "👂 I like apples."
    },
    {
      "k": "say",
      "t": "Chú ý số và màu: two là hai, red là đỏ.",
      "art": "2 two · 🔴 red"
    },
    {
      "k": "say",
      "t": "Chú ý ngày: Monday là thứ Hai, Sunday là Chủ nhật.",
      "art": "Mon · Sun"
    },
    {
      "k": "choose",
      "t": "Bạn nhỏ thích gì?",
      "opts": [
        "Táo",
        "Chuối",
        "Cam"
      ],
      "ok": 0,
      "yes": "Đúng! like apples = thích táo.",
      "no": "Nghe từ đứng sau chữ like.",
      "art": "🍎",
      "listen": "I like apples."
    },
    {
      "k": "choose",
      "t": "Hôm nay là thứ mấy?",
      "opts": [
        "Thứ Ba",
        "Chủ nhật",
        "Thứ Hai"
      ],
      "ok": 2,
      "yes": "Đúng! Monday = thứ Hai.",
      "no": "Monday là ngày đầu tuần.",
      "art": "📅",
      "listen": "It is Monday."
    },
    {
      "k": "choose",
      "t": "Cô bé mấy tuổi?",
      "opts": [
        "6 tuổi",
        "8 tuổi",
        "9 tuổi"
      ],
      "ok": 1,
      "yes": "Đúng! eight = 8.",
      "no": "Nghe số đứng sau chữ is.",
      "art": "👧",
      "listen": "She is eight."
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Tìm từ khoá: like, name, số, màu",
        "Monday thứ Hai, Sunday Chủ nhật",
        "Chọn đáp án khớp với câu đã nghe"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Bạn nhỏ trong bài tên là gì?",
      "opts": [
        "Nam",
        "Lan",
        "Tom"
      ],
      "ok": 0,
      "hint": "Nghe tên đứng sau chữ name is.",
      "yes": "Đúng! Tên bạn nhỏ là Nam.",
      "art": "🙋",
      "optlang": "en",
      "listen": "My name is Nam."
    },
    {
      "q": "Bạn nhỏ có mấy con mèo?",
      "opts": [
        "3",
        "1",
        "2"
      ],
      "ok": 2,
      "hint": "Nghe số đứng trước chữ cats.",
      "yes": "Đúng! two = 2.",
      "art": "🐱",
      "listen": "I have two cats."
    },
    {
      "q": "Đây là màu gì?",
      "opts": [
        "Màu vàng",
        "Màu đỏ",
        "Màu xanh"
      ],
      "ok": 1,
      "hint": "Nghe từ chỉ màu sau chữ is.",
      "yes": "Đúng! red = màu đỏ.",
      "art": "🎨",
      "listen": "It is red."
    }
  ]
});
