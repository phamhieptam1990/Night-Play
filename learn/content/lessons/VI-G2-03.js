/* BẢN NHÁP TỰ SINH · Tiếng Việt lớp 2 · Viết đoạn ngắn.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "VI-G2-03",
  "grade": 2,
  "subj": "tviet",
  "title": "Viết đoạn ngắn",
  "screens": [
    {
      "k": "say",
      "t": "Đoạn văn gồm vài câu cùng nói về một việc hay một người.",
      "art": "📖"
    },
    {
      "k": "say",
      "t": "Đầu câu viết hoa. Chữ đầu đoạn văn viết lùi vào một ô.",
      "art": "📖"
    },
    {
      "k": "choose",
      "t": "Câu nào viết đúng?",
      "opts": [
        "Em đi học.",
        "em đi học",
        "Em đi học"
      ],
      "ok": 0,
      "yes": "Đúng rồi! Đáp án là Em đi học.",
      "no": "Chữ đầu câu viết hoa, cuối câu có dấu chấm."
    },
    {
      "k": "choose",
      "t": "Câu nào nên đứng cạnh \"Mẹ nấu cơm.\" trong một đoạn?",
      "opts": [
        "Bố rửa rau giúp mẹ.",
        "Con voi ở sở thú.",
        "Trời rộng và xanh."
      ],
      "ok": 0,
      "yes": "Đúng rồi! Đáp án là Bố rửa rau giúp mẹ.",
      "no": "Các câu trong đoạn nói về cùng một việc."
    },
    {
      "k": "choose",
      "t": "Câu nào nói về con mèo?",
      "opts": [
        "Bé đi học.",
        "Mẹ nấu cơm.",
        "Con mèo ngủ trên ghế."
      ],
      "ok": 2,
      "yes": "Đúng rồi! Đáp án là Con mèo ngủ trên ghế.",
      "no": "Tìm câu có từ mèo."
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Đầu câu viết hoa",
        "Cuối câu kể có dấu chấm"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Sắp xếp các từ: mẹ, chợ, đi. Câu đúng là?",
      "opts": [
        "Đi mẹ chợ.",
        "Chợ đi mẹ.",
        "Mẹ đi chợ."
      ],
      "ok": 2,
      "hint": "Câu cần nói ai làm gì: ai đứng trước, việc làm đứng sau.",
      "yes": "Đúng rồi!"
    },
    {
      "q": "Đoạn văn \"Trời mưa. Em ở nhà.\" có mấy câu?",
      "opts": [
        "2",
        "1",
        "3"
      ],
      "ok": 0,
      "hint": "Đếm số dấu chấm.",
      "yes": "Đúng rồi!"
    },
    {
      "q": "Đầu đoạn văn ta viết thế nào?",
      "opts": [
        "Giữa dòng",
        "Lùi vào một chút",
        "Sát lề trái"
      ],
      "ok": 1,
      "hint": "Nhớ chữ đầu đoạn văn viết thế nào.",
      "yes": "Đúng rồi!"
    }
  ]
});
