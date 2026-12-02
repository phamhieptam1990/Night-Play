/* BẢN NHÁP TỰ SINH · Tiếng Việt lớp 4 · Đọc hiểu thông tin.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "VI-G4-02",
  "grade": 4,
  "subj": "tviet",
  "title": "Đọc hiểu thông tin",
  "screens": [
    {
      "k": "say",
      "t": "Loài ong mật. Ong mật sống thành đàn. Mỗi đàn có một ong chúa và hàng nghìn ong thợ.",
      "art": "🐝 Đàn ong"
    },
    {
      "k": "say",
      "t": "Ong thợ đi tìm hoa, hút mật mang về tổ. Chúng báo cho nhau chỗ có hoa bằng điệu múa.",
      "art": "💃 Điệu múa"
    },
    {
      "k": "say",
      "t": "Ong chúa chỉ đẻ trứng. Mật ong là thức ăn của cả đàn, cũng là món quà quý cho con người.",
      "art": "🍯 Mật ong"
    },
    {
      "k": "choose",
      "t": "Mỗi đàn ong mật có mấy ong chúa?",
      "opts": [
        "Hàng nghìn",
        "Một",
        "Hai"
      ],
      "ok": 1,
      "yes": "Đúng! Mỗi đàn có một ong chúa.",
      "no": "Tìm số đứng trước chữ ong chúa.",
      "art": "👑"
    },
    {
      "k": "choose",
      "t": "Ong thợ làm công việc gì?",
      "opts": [
        "Hút mật mang về tổ",
        "Chỉ đẻ trứng",
        "Canh giữ ong chúa"
      ],
      "ok": 0,
      "yes": "Đúng! Ong thợ hút mật.",
      "no": "Nhớ việc ong thợ làm với hoa.",
      "art": "🌼"
    },
    {
      "k": "choose",
      "t": "Ong báo cho nhau chỗ có hoa bằng cách nào?",
      "opts": [
        "Bằng mùi thơm",
        "Bằng tiếng hát",
        "Bằng điệu múa"
      ],
      "ok": 2,
      "yes": "Đúng! Chúng múa để báo tin.",
      "no": "Tìm trong đoạn nói về ong thợ.",
      "art": "💃"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Đọc câu hỏi, tìm từ khoá trong bài",
        "Văn bản thông tin cho biết điều mới"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Việc của ong chúa là gì?",
      "opts": [
        "Đi tìm hoa",
        "Đẻ trứng",
        "Hút mật"
      ],
      "ok": 1,
      "hint": "Đọc câu đầu của đoạn cuối.",
      "yes": "Đúng! Ong chúa chỉ đẻ trứng.",
      "art": "🥚"
    },
    {
      "q": "Mật ong là thức ăn của ai?",
      "opts": [
        "Chỉ ong chúa",
        "Cả đàn ong",
        "Chỉ ong thợ"
      ],
      "ok": 1,
      "hint": "Đọc câu nói về mật ong.",
      "yes": "Đúng! Của cả đàn ong.",
      "art": "🍯"
    },
    {
      "q": "Bài đọc cho ta biết điều gì?",
      "opts": [
        "Cuộc sống của đàn ong",
        "Cách nuôi ong lấy mật",
        "Chuyện ong đốt người"
      ],
      "ok": 0,
      "hint": "Nghĩ xem tên bài nói về điều gì.",
      "yes": "Đúng! Bài nói về đàn ong mật.",
      "art": "📄"
    }
  ]
});
