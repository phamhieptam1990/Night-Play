/* BẢN NHÁP TỰ SINH · Toán lớp 5 · Thống kê và xác suất.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "g5_statistics",
  "grade": 5,
  "subj": "toan",
  "title": "Thống kê và xác suất",
  "screens": [
    {
      "k": "say",
      "t": "Biểu đồ hình quạt chia hình tròn thành các phần. Cả hình tròn là 100%.",
      "art": "Cam 40% · Táo 35%\nNho 25%"
    },
    {
      "k": "say",
      "t": "Đọc biểu đồ: phần có số phần trăm lớn nhất là phần nhiều nhất.",
      "art": "40% + 35% + 25% = 100%"
    },
    {
      "k": "say",
      "t": "Khả năng: loại nào nhiều hơn thì dễ lấy được hơn.",
      "art": "túi: 3 bi đỏ · 1 bi xanh"
    },
    {
      "k": "choose",
      "t": "Biểu đồ hình quạt: Cam 40%, Táo 35%, Nho 25%. Phần nào lớn nhất?",
      "opts": [
        "Cam",
        "Nho",
        "Táo"
      ],
      "ok": 0,
      "yes": "Đúng! 40% lớn hơn 35% và 25%.",
      "no": "Chọn số phần trăm lớn nhất.",
      "art": "Cam 40%\nTáo 35%\nNho 25%"
    },
    {
      "k": "choose",
      "t": "Cùng biểu đồ đó, phần nào chiếm 25%?",
      "opts": [
        "Cam",
        "Nho",
        "Táo"
      ],
      "ok": 1,
      "yes": "Đúng! Nho chiếm 25%, tức một phần tư.",
      "no": "Tìm phần ghi 25%.",
      "art": "Cam 40% · Táo 35%\nNho 25%"
    },
    {
      "k": "choose",
      "t": "Cộng Cam, Táo và Nho: 40% + 35% + 25% = ?",
      "opts": [
        "75%",
        "100%",
        "90%"
      ],
      "ok": 1,
      "yes": "Đúng! 40 + 35 + 25 = 100.",
      "no": "Các phần ghép lại thành cả hình tròn.",
      "art": "40 + 35 + 25"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Biểu đồ hình quạt: cả hình tròn là 100%",
        "Phần lớn nhất là số phần trăm lớn nhất",
        "Loại nhiều hơn thì khả năng ra cao hơn"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Lớp có 40 bạn, Cam chiếm 40%. Có bao nhiêu bạn thích cam?",
      "opts": [
        "4 bạn",
        "16 bạn",
        "160 bạn"
      ],
      "ok": 1,
      "hint": "Tính 40% của 40: chia 100 rồi nhân 40.",
      "yes": "Đúng! 40 ÷ 100 × 40 = 16.",
      "art": "40% của 40"
    },
    {
      "q": "Túi có 3 bi đỏ và 1 bi xanh. Lấy ngẫu nhiên, dễ ra màu nào hơn?",
      "opts": [
        "Như nhau",
        "Bi đỏ",
        "Bi xanh"
      ],
      "ok": 1,
      "hint": "So số bi đỏ với số bi xanh.",
      "yes": "Đúng! 3 bi đỏ nhiều hơn 1 bi xanh.",
      "art": "🔴🔴🔴 🔵"
    },
    {
      "q": "Trên biểu đồ, hai phần chiếm 30% và 20% cả lớp. Cộng lại là?",
      "opts": [
        "10%",
        "60%",
        "50%"
      ],
      "ok": 2,
      "hint": "Cộng hai số phần trăm.",
      "yes": "Đúng! 30% + 20% = 50%.",
      "art": "30% + 20%"
    }
  ]
});
