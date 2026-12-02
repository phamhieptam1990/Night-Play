/* BẢN NHÁP TỰ SINH · Tiếng Việt lớp 5 · Đọc hiểu tổng hợp.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "VI-G5-01",
  "grade": 5,
  "subj": "tviet",
  "title": "Đọc hiểu tổng hợp",
  "screens": [
    {
      "k": "say",
      "t": "Đêm bão, cây ổi trước nhà Hạ đổ rạp. Sáng ra, ông nội nhìn gốc cây, lặng lẽ thở dài.",
      "art": "🌪️ Cây ổi đổ"
    },
    {
      "k": "say",
      "t": "Hạ không khóc. Em vun đất, dựng cọc, bảo: \"Ông ơi, cây còn sống, mình chăm tiếp nhé!\"",
      "art": "🌱 Hạ cứu cây"
    },
    {
      "k": "say",
      "t": "Mùa xuân sau, cây đâm chồi non. Ông xoa đầu Hạ: \"Cháu nhỏ mà bền bỉ như cây ổi này.\"",
      "art": "🌿 Chồi non"
    },
    {
      "k": "choose",
      "t": "Điều gì làm cây ổi nhà Hạ đổ?",
      "opts": [
        "Một trận lũ",
        "Ông nội chặt",
        "Một trận bão"
      ],
      "ok": 2,
      "yes": "Đúng! Đêm bão làm cây đổ rạp.",
      "no": "Nhớ lại câu đầu của truyện.",
      "art": "🌪️"
    },
    {
      "k": "choose",
      "t": "Thấy cây đổ, Hạ phản ứng thế nào?",
      "opts": [
        "Giận ông nội",
        "Buồn rồi bỏ mặc",
        "Bình tĩnh, tìm cách cứu"
      ],
      "ok": 2,
      "yes": "Đúng! Hạ không khóc mà tìm cách cứu.",
      "no": "Xem Hạ làm gì ngay sau đó.",
      "art": "🧒"
    },
    {
      "k": "choose",
      "t": "Hạ đã làm gì để cứu cây?",
      "opts": [
        "Vun đất, dựng cọc",
        "Bón phân cho cây",
        "Tưới thật nhiều nước"
      ],
      "ok": 0,
      "yes": "Đúng! Hạ vun đất và dựng cọc.",
      "no": "Nhớ việc làm của Hạ ở đoạn giữa.",
      "art": "🌱"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Đọc kỹ, tìm chi tiết ngay trong bài",
        "Tính cách nhân vật hiện qua lời nói, việc làm",
        "Chủ đề là điều bài muốn nhắn nhủ"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Từ \"bền bỉ\" gần nghĩa với từ nào?",
      "opts": [
        "kiên trì",
        "nóng vội",
        "yếu ớt"
      ],
      "ok": 0,
      "hint": "Hạ không bỏ cuộc. Từ nào hợp ý đó?",
      "yes": "Đúng! Bền bỉ là kiên trì.",
      "art": "💪"
    },
    {
      "q": "Câu \"cây còn sống, mình chăm tiếp nhé\" cho thấy Hạ?",
      "opts": [
        "Còn hy vọng",
        "Muốn bỏ cây",
        "Sợ ông buồn"
      ],
      "ok": 0,
      "hint": "Hạ nói câu ấy khi cây vừa đổ.",
      "yes": "Đúng! Hạ vẫn còn hy vọng.",
      "art": "💡"
    },
    {
      "q": "Chủ đề của truyện là gì?",
      "opts": [
        "Kiên trì không bỏ cuộc",
        "Nỗi sợ cơn bão",
        "Cách trồng ổi"
      ],
      "ok": 0,
      "hint": "Điều truyện muốn nhắn nhủ qua Hạ.",
      "yes": "Đúng! Kiên trì không bỏ cuộc.",
      "art": "🌳"
    }
  ]
});
