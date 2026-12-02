/* BẢN NHÁP TỰ SINH · Tiếng Việt lớp 3 · Đọc văn bản.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "VI-G3-01",
  "grade": 3,
  "subj": "tviet",
  "title": "Đọc văn bản",
  "screens": [
    {
      "k": "say",
      "t": "Đọc bài: Chú chim sâu. Sáng nào, chim sâu cũng bay vào vườn nhà bà Lan.",
      "art": "🐦 Chú chim sâu"
    },
    {
      "k": "say",
      "t": "Chú bắt sâu trên những luống cải. Nhờ vậy, rau trong vườn xanh tốt.",
      "art": "🥬 Vườn cải"
    },
    {
      "k": "say",
      "t": "Bà Lan rất vui, rắc hạt kê cho chim. Chiều về, chim hót líu lo trên cành.",
      "art": "🎶 Chim hót"
    },
    {
      "k": "choose",
      "t": "Chim sâu bay vào vườn nhà ai?",
      "opts": [
        "Bà Lan",
        "Cô Mai",
        "Bác nông dân"
      ],
      "ok": 0,
      "yes": "Đúng! Vườn nhà bà Lan.",
      "no": "Nhớ lại câu đầu của bài.",
      "art": "🏡"
    },
    {
      "k": "choose",
      "t": "Chim sâu làm gì trên luống cải?",
      "opts": [
        "Làm tổ",
        "Ăn hạt kê",
        "Bắt sâu"
      ],
      "ok": 2,
      "yes": "Đúng! Chú bắt sâu.",
      "no": "Tìm việc chú làm ở đoạn giữa.",
      "art": "🐛"
    },
    {
      "k": "choose",
      "t": "Chim sâu đến vườn vào lúc nào?",
      "opts": [
        "Mỗi buổi tối",
        "Suốt cả ngày",
        "Mỗi buổi sáng"
      ],
      "ok": 2,
      "yes": "Đúng! Sáng nào chim cũng đến.",
      "no": "Câu đầu có từ chỉ thời gian.",
      "art": "🌅"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Tìm ai, làm gì, ở đâu, khi nào trong bài",
        "Ý chính là điều bài nói nhiều nhất"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Nhờ đâu rau trong vườn xanh tốt?",
      "opts": [
        "Nhờ bà tưới nước",
        "Nhờ trời mưa",
        "Nhờ chim bắt sâu"
      ],
      "ok": 2,
      "hint": "Từ \"nhờ vậy\" nối với việc chim làm.",
      "yes": "Đúng! Sâu hết thì rau tốt.",
      "art": "🥬"
    },
    {
      "q": "Ý chính của bài là gì?",
      "opts": [
        "Bà Lan trồng rau cải",
        "Chim hót trên cành",
        "Chim sâu giúp vườn rau"
      ],
      "ok": 2,
      "hint": "Ý chính là điều bài nói nhiều nhất.",
      "yes": "Đúng! Cả bài nói về chim giúp vườn.",
      "art": "💡"
    },
    {
      "q": "Vì sao bà Lan rắc hạt kê cho chim?",
      "opts": [
        "Bà quý và biết ơn chim",
        "Bà muốn bắt chim",
        "Bà định nấu cháo kê"
      ],
      "ok": 0,
      "hint": "Nghĩ xem bà thấy thế nào về chú chim.",
      "yes": "Đúng! Bà biết ơn chim.",
      "art": "🌾"
    }
  ]
});
