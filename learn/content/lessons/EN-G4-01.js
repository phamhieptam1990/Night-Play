/* BẢN NHÁP TỰ SINH · Tiếng Anh lớp 4 · Nghe (Listening).
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "EN-G4-01",
  "grade": 4,
  "subj": "tanh",
  "title": "Nghe (Listening)",
  "screens": [
    {
      "k": "say",
      "t": "Nghe giờ giấc: I get up at six là em dậy lúc sáu giờ.",
      "art": "⏰ at six"
    },
    {
      "k": "say",
      "t": "Nghe nơi chốn và phương tiện: live in là sống ở, by bike là bằng xe đạp.",
      "art": "🏠 live in · 🚲 by bike"
    },
    {
      "k": "say",
      "t": "Nghe việc làm và thời tiết: can swim là biết bơi, sunny là trời nắng.",
      "art": "🏊 can swim · ☀️ sunny"
    },
    {
      "k": "choose",
      "t": "Bạn nhỏ dậy lúc mấy giờ?",
      "opts": [
        "6 giờ",
        "7 giờ",
        "5 giờ"
      ],
      "ok": 0,
      "yes": "Đúng! at six = 6 giờ.",
      "no": "Nghe số đứng sau chữ at.",
      "art": "⏰",
      "listen": "I get up at six."
    },
    {
      "k": "choose",
      "t": "Bạn ấy đi học bằng gì?",
      "opts": [
        "Xe buýt",
        "Đi bộ",
        "Xe đạp"
      ],
      "ok": 2,
      "yes": "Đúng! by bike = bằng xe đạp.",
      "no": "Nghe từ đứng sau chữ by.",
      "art": "🚲",
      "listen": "He goes to school by bike."
    },
    {
      "k": "choose",
      "t": "Bạn ấy biết làm gì?",
      "opts": [
        "Hát",
        "Vẽ",
        "Bơi"
      ],
      "ok": 2,
      "yes": "Đúng! can swim = biết bơi.",
      "no": "Nghe động từ đứng sau chữ can.",
      "art": "🏊",
      "listen": "She can swim."
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Nghe giờ sau chữ at, phương tiện sau chữ by",
        "Nơi chốn sau live in, việc làm sau can",
        "Chọn thông tin khớp câu đã nghe"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Có mấy quyển sách?",
      "opts": [
        "3",
        "4",
        "2"
      ],
      "ok": 0,
      "hint": "Nghe số đứng sau chữ are.",
      "yes": "Đúng! three = 3.",
      "art": "📚",
      "listen": "There are three books."
    },
    {
      "q": "Bạn nhỏ sống ở đâu?",
      "opts": [
        "Hà Nội",
        "Huế",
        "Đà Nẵng"
      ],
      "ok": 0,
      "hint": "Nghe tên thành phố sau chữ in.",
      "yes": "Đúng! Hanoi = Hà Nội.",
      "art": "🏙️",
      "listen": "I live in Hanoi."
    },
    {
      "q": "Thời tiết thế nào?",
      "opts": [
        "Gió",
        "Nắng",
        "Mưa"
      ],
      "ok": 1,
      "hint": "Trong sunny có chữ sun là mặt trời.",
      "yes": "Đúng! sunny = trời nắng.",
      "art": "☀️",
      "listen": "It is sunny today."
    }
  ]
});
