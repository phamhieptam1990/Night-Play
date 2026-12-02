/* BẢN NHÁP TỰ SINH · Tiếng Việt lớp 5 · Viết văn bản.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "VI-G5-03",
  "grade": 5,
  "subj": "tviet",
  "title": "Viết văn bản",
  "screens": [
    {
      "k": "say",
      "t": "Mở bài giới thiệu đề tài, thân bài tả chi tiết, kết bài nêu cảm nghĩ.",
      "art": "📖"
    },
    {
      "k": "say",
      "t": "Viết xong, em rà soát ý và chính tả.",
      "art": "📖"
    },
    {
      "k": "choose",
      "t": "Câu \"Sân trường em có một cây phượng cổ thụ.\" thuộc phần nào?",
      "opts": [
        "Mở bài",
        "Kết bài",
        "Thân bài"
      ],
      "ok": 0,
      "yes": "Đúng rồi! Đáp án là Mở bài.",
      "no": "Câu này giới thiệu cây sẽ tả."
    },
    {
      "k": "choose",
      "t": "Câu \"Thân cây to, vỏ sần sùi, tán lá xanh um.\" thuộc phần nào?",
      "opts": [
        "Kết bài",
        "Mở bài",
        "Thân bài"
      ],
      "ok": 2,
      "yes": "Đúng rồi! Đáp án là Thân bài.",
      "no": "Câu này tả chi tiết cái cây."
    },
    {
      "k": "choose",
      "t": "Câu \"Em rất yêu cây phượng của trường.\" thuộc phần nào?",
      "opts": [
        "Kết bài",
        "Mở bài",
        "Thân bài"
      ],
      "ok": 0,
      "yes": "Đúng rồi! Đáp án là Kết bài.",
      "no": "Câu này nêu tình cảm của em về cây."
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Mở bài, thân bài, kết bài",
        "Rà soát ý và chính tả"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Bài tả cây phượng, ý nào đúng đề?",
      "opts": [
        "Hoa phượng đỏ rực",
        "Hoa hồng thơm ngát",
        "Hoa mai vàng rực"
      ],
      "ok": 0,
      "hint": "Đúng đề là nói về cây phượng.",
      "yes": "Đúng rồi!"
    },
    {
      "q": "Rà soát bài viết là gì?",
      "opts": [
        "Đọc lại, sửa ý và lỗi",
        "Chỉ đếm số dòng",
        "Chỉ sửa nét chữ"
      ],
      "ok": 0,
      "hint": "Kiểm tra lại cho tốt.",
      "yes": "Đúng rồi!"
    },
    {
      "q": "Bài tả cây phượng. Câu nào là câu mở bài hay?",
      "opts": [
        "Thân phượng sần sùi.",
        "Sân trường có cây phượng",
        "Hè hết, em nhớ phượng."
      ],
      "ok": 1,
      "hint": "Câu mở bài giới thiệu cây sẽ tả.",
      "yes": "Đúng rồi!"
    }
  ]
});
