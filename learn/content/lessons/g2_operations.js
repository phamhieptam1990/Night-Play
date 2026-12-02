/* BẢN NHÁP TỰ SINH · Toán lớp 2 · Các phép tính với số tự nhiên.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "g2_operations",
  "grade": 2,
  "subj": "toan",
  "title": "Các phép tính với số tự nhiên",
  "screens": [
    {
      "k": "say",
      "t": "Cộng có nhớ: đơn vị đủ 10 thì viết chữ số hàng đơn vị rồi nhớ 1 sang hàng chục.",
      "art": "38 + 27\n8 + 7 = 15, viết 5 nhớ 1"
    },
    {
      "k": "say",
      "t": "Phép nhân là cộng nhiều lần một số giống nhau. Em học bảng nhân 2 và bảng nhân 5.",
      "art": "2 × 4\n= 2 + 2 + 2 + 2 = 8"
    },
    {
      "k": "say",
      "t": "Tìm số chưa biết: dùng phép tính ngược lại.",
      "art": "? + 5 = 12\n? = 12 − 5"
    },
    {
      "k": "choose",
      "t": "38 + 27 = ?",
      "opts": [
        "55",
        "64",
        "65"
      ],
      "ok": 2,
      "yes": "Đúng! 38 + 27 = 65.",
      "no": "Hàng đơn vị 8 + 7 được 15: viết 5, nhớ 1.",
      "art": "38 + 27"
    },
    {
      "k": "choose",
      "t": "2 × 6 = ?",
      "opts": [
        "12",
        "26",
        "8"
      ],
      "ok": 0,
      "yes": "Đúng! 2 × 6 = 12.",
      "no": "Đếm thêm 2 sáu lần: 2, 4, 6, ...",
      "art": "2 × 6"
    },
    {
      "k": "choose",
      "t": "? + 5 = 12. Số cần tìm là?",
      "opts": [
        "7",
        "5",
        "17"
      ],
      "ok": 0,
      "yes": "Đúng! 12 − 5 = 7.",
      "no": "Muốn tìm số hạng chưa biết, lấy tổng trừ số hạng đã biết.",
      "art": "? + 5 = 12"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Cộng có nhớ: đủ 10 thì nhớ 1 sang hàng chục",
        "Nhân là cộng nhiều lần số giống nhau (bảng nhân 2, 5)",
        "Số chưa biết: dùng phép tính ngược"
      ]
    }
  ],
  "tryit": [
    {
      "q": "5 × 4 = ?",
      "opts": [
        "25",
        "9",
        "20"
      ],
      "ok": 2,
      "hint": "5 × 4 là 4 lần số 5 cộng lại.",
      "yes": "Đúng! 5 + 5 + 5 + 5 = 20.",
      "art": "5 × 4"
    },
    {
      "q": "Lan có 45 viên bi, cho bạn 18 viên. Còn lại mấy viên?",
      "opts": [
        "37",
        "63",
        "27"
      ],
      "ok": 2,
      "hint": "Cho đi là bớt đi: dùng phép trừ.",
      "yes": "Đúng! 45 − 18 = 27.",
      "art": "45 − 18"
    },
    {
      "q": "Bạn An tính 5 × 3 = 20. Phép tính đúng là?",
      "opts": [
        "5 × 3 = 8",
        "5 × 3 = 15",
        "5 × 3 = 35"
      ],
      "ok": 1,
      "hint": "Đếm thêm 5 ba lần: 5, 10, ...",
      "yes": "Đúng! 5 × 3 = 15.",
      "art": "5 × 3 = ?"
    }
  ]
});
