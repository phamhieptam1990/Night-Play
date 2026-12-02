/* BẢN NHÁP TỰ SINH · Toán lớp 3 · Thống kê và khả năng xảy ra.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "g3_statistics",
  "grade": 3,
  "subj": "toan",
  "title": "Thống kê và khả năng xảy ra",
  "screens": [
    {
      "k": "say",
      "t": "Bảng số liệu ghi số lượng của mỗi loại.",
      "art": "Mèo 5 · Chó 8"
    },
    {
      "k": "say",
      "t": "Nhiều nhất là số lớn nhất, ít nhất là số bé nhất. Hơn bao nhiêu thì trừ.",
      "art": "8 − 5 = 3"
    },
    {
      "k": "say",
      "t": "Có thể xảy ra, chắc chắn hay không thể: ví dụ ngày mai mặt trời mọc là chắc chắn.",
      "art": "🌅 chắc chắn"
    },
    {
      "k": "choose",
      "t": "Bảng: Mèo 5, Chó 8, Cá 3. Con vật nào được thích nhiều nhất?",
      "opts": [
        "Mèo",
        "Chó",
        "Cá"
      ],
      "ok": 1,
      "yes": "Đúng! 8 là lớn nhất.",
      "no": "Tìm số lớn nhất trong 5, 8, 3.",
      "art": "Mèo 5 · Chó 8 · Cá 3"
    },
    {
      "k": "choose",
      "t": "Bảng: Cam 7, Táo 4, Lê 6. Loại quả nào ít nhất?",
      "opts": [
        "Cam",
        "Táo",
        "Lê"
      ],
      "ok": 1,
      "yes": "Đúng! 4 là bé nhất.",
      "no": "Tìm số bé nhất trong 7, 4, 6.",
      "art": "Cam 7 · Táo 4 · Lê 6"
    },
    {
      "k": "choose",
      "t": "Bảng: Cam 7, Táo 4, Lê 6. Có tất cả bao nhiêu quả?",
      "opts": [
        "17",
        "13",
        "11"
      ],
      "ok": 0,
      "yes": "Đúng! 7 + 4 + 6 = 17.",
      "no": "Gộp ba số lại thì cộng.",
      "art": "7 + 4 + 6"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Số lớn nhất là nhiều nhất, số bé nhất là ít nhất",
        "Gộp lại thì cộng, hơn kém thì trừ",
        "Mặt trời mọc mỗi ngày là chắc chắn"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Thứ Hai làm 10 bài, thứ Ba làm 6 bài. Thứ Hai làm nhiều hơn thứ Ba mấy bài?",
      "opts": [
        "6",
        "16",
        "4"
      ],
      "ok": 2,
      "hint": "Hơn bao nhiêu thì lấy số lớn trừ số bé.",
      "yes": "Đúng! 10 − 6 = 4.",
      "art": "10 − 6"
    },
    {
      "q": "Tổ 1 trồng 12 cây, tổ 2 trồng 9 cây. Cả hai tổ trồng bao nhiêu cây?",
      "opts": [
        "19",
        "3",
        "21"
      ],
      "ok": 2,
      "hint": "Gộp lại thì cộng.",
      "yes": "Đúng! 12 + 9 = 21.",
      "art": "12 + 9"
    },
    {
      "q": "Ngày mai mặt trời mọc. Việc này thế nào?",
      "opts": [
        "Không thể",
        "Chắc chắn",
        "Có thể"
      ],
      "ok": 1,
      "hint": "Mặt trời ngày nào cũng mọc.",
      "yes": "Đúng! Việc này chắc chắn xảy ra.",
      "art": "🌅"
    }
  ]
});
