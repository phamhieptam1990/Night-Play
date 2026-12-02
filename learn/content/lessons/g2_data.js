/* BẢN NHÁP TỰ SINH · Toán lớp 2 · Dữ liệu và phân loại.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "g2_data",
  "grade": 2,
  "subj": "toan",
  "title": "Dữ liệu và phân loại",
  "screens": [
    {
      "k": "say",
      "t": "Phân loại: xếp các vật giống nhau vào cùng một nhóm.",
      "art": "🍎🍎 🍌🍌🍌 🍇"
    },
    {
      "k": "say",
      "t": "Đếm số lượng mỗi nhóm rồi ghi vào bảng.",
      "art": "Táo: 2\nChuối: 3\nNho: 1"
    },
    {
      "k": "say",
      "t": "Kiểm đếm: mỗi lần gặp một con vật thì vạch một gạch. Cứ 5 gạch thì gạch chéo thành một bó.",
      "art": "|||| ⟶ 4\n||||/ ⟶ 5"
    },
    {
      "k": "say",
      "t": "Nhìn bảng: số lớn nhất là nhiều nhất, số bé nhất là ít nhất.",
      "art": "Nhiều nhất: Chuối"
    },
    {
      "k": "choose",
      "t": "Bạn Lan ghi kiểm đếm: ||||  (4 gạch) cho xe đạp. Có mấy xe đạp?",
      "opts": [
        "3",
        "4",
        "5"
      ],
      "ok": 1,
      "yes": "Đúng! 4 gạch là 4 xe.",
      "no": "Đếm từng gạch một.",
      "art": "|||| = ?"
    },
    {
      "k": "choose",
      "t": "Bảng: Táo 2, Chuối 3, Nho 1. Quả nào nhiều nhất?",
      "opts": [
        "Táo",
        "Chuối",
        "Nho"
      ],
      "ok": 1,
      "yes": "Đúng! 3 là lớn nhất.",
      "no": "Tìm số lớn nhất.",
      "art": "Táo 2 · Chuối 3 · Nho 1"
    },
    {
      "k": "choose",
      "t": "Bảng: Táo 2, Chuối 3, Nho 1. Quả nào ít nhất?",
      "opts": [
        "Táo",
        "Chuối",
        "Nho"
      ],
      "ok": 2,
      "yes": "Đúng! 1 là bé nhất.",
      "no": "Tìm số bé nhất.",
      "art": "Táo 2 · Chuối 3 · Nho 1"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Phân loại: xếp vật giống nhau vào một nhóm",
        "Kiểm đếm: mỗi vật một gạch, đủ 5 gạch thì gạch chéo",
        "Số lớn nhất là nhiều nhất"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Có 2 con chó và 3 con mèo như trong tranh. Có mấy con mèo?",
      "opts": [
        "5",
        "2",
        "3"
      ],
      "ok": 2,
      "hint": "Chỉ đếm các con mèo.",
      "yes": "Đúng! Có 3 con mèo.",
      "art": "🐶🐶🐱🐱🐱"
    },
    {
      "q": "Chó 4 con, mèo 6 con. Mèo nhiều hơn chó mấy con?",
      "opts": [
        "2",
        "4",
        "10"
      ],
      "ok": 0,
      "hint": "Hơn bao nhiêu thì lấy số lớn trừ số bé.",
      "yes": "Đúng! 6 − 4 = 2.",
      "art": "4 🐶  6 🐱"
    },
    {
      "q": "Xe đạp có 2 bánh, ô tô có 4 bánh. Xe nào có nhiều bánh hơn?",
      "opts": [
        "Bằng nhau",
        "Xe đạp",
        "Ô tô"
      ],
      "ok": 2,
      "hint": "So sánh hai số bánh: số nào lớn hơn?",
      "yes": "Đúng! Ô tô có 4 bánh.",
      "art": "🚲 ? 🚗"
    }
  ]
});
