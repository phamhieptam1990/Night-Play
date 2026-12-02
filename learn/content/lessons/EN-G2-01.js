/* BẢN NHÁP TỰ SINH · Tiếng Anh lớp 2 · Nghe hiểu chỉ dẫn.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "EN-G2-01",
  "grade": 2,
  "subj": "tanh",
  "title": "Nghe hiểu chỉ dẫn",
  "screens": [
    {
      "k": "say",
      "t": "Chỉ dẫn trong lớp: Stand up là đứng lên, Sit down là ngồi xuống.",
      "art": "🧍 Stand up · 🪑 Sit down"
    },
    {
      "k": "say",
      "t": "Open your book là mở sách. Close the door là đóng cửa.",
      "art": "📖 Open your book · 🚪 Close the door"
    },
    {
      "k": "say",
      "t": "Listen là nghe. Look at the board là nhìn lên bảng.",
      "art": "👂 Listen · 👀 Look at the board"
    },
    {
      "k": "choose",
      "t": "nghĩa là gì?",
      "opts": [
        "Ngồi xuống",
        "Đứng lên",
        "Mở sách"
      ],
      "ok": 1,
      "yes": "Đúng! Stand up = đứng lên.",
      "no": "Stand là đứng, sit là ngồi.",
      "art": "🧍",
      "listen": "Stand up!"
    },
    {
      "k": "choose",
      "t": "nghĩa là gì?",
      "opts": [
        "Đứng lên",
        "Đi ra",
        "Ngồi xuống"
      ],
      "ok": 2,
      "yes": "Đúng! Sit down = ngồi xuống.",
      "no": "Sit = ngồi, chiếc ghế 🪑 giúp em nhớ.",
      "art": "🪑",
      "listen": "Sit down!"
    },
    {
      "k": "choose",
      "t": "Bé làm gì?",
      "opts": [
        "Mở sách",
        "Vẽ tranh",
        "Đóng sách"
      ],
      "ok": 0,
      "yes": "Đúng! Open your book = mở sách.",
      "no": "Open là mở, book là quyển sách.",
      "art": "📖",
      "listen": "Open your book."
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Stand up đứng lên, Sit down ngồi xuống",
        "Open your book mở sách, Close the door đóng cửa",
        "Listen nghe, Look at the board nhìn bảng"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Bé làm gì?",
      "opts": [
        "Đóng cửa",
        "Mở cửa",
        "Bật đèn"
      ],
      "ok": 0,
      "hint": "Door là cái cửa; close ngược với open.",
      "yes": "Đúng! Close the door = đóng cửa.",
      "art": "🚪",
      "listen": "Close the door."
    },
    {
      "q": "nghĩa là gì?",
      "opts": [
        "Nhìn!",
        "Nghe!",
        "Nói!"
      ],
      "ok": 1,
      "hint": "Em dùng đôi tai để làm việc này.",
      "yes": "Đúng! Listen = nghe.",
      "art": "👂",
      "listen": "Listen!"
    },
    {
      "q": "Bé nhìn gì?",
      "opts": [
        "Cái bàn",
        "Cái bảng",
        "Cái cặp"
      ],
      "ok": 1,
      "hint": "Look là nhìn, board là tấm bảng ở lớp.",
      "yes": "Đúng! Look at the board = nhìn lên bảng.",
      "art": "👀",
      "listen": "Look at the board."
    }
  ]
});
