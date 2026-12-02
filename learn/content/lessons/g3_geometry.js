/* BẢN NHÁP TỰ SINH · Toán lớp 3 · Hình học phẳng và hình khối.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "g3_geometry",
  "grade": 3,
  "subj": "toan",
  "title": "Hình học phẳng và hình khối",
  "screens": [
    {
      "k": "say",
      "t": "Góc vuông là góc ở góc cuốn vở. Góc nhỏ hơn hoặc lớn hơn góc vuông là góc không vuông.",
      "art": "⊾ góc vuông\nnhỏ hơn · lớn hơn"
    },
    {
      "k": "say",
      "t": "Chu vi là độ dài đường bao quanh hình.",
      "art": "Chữ nhật 5 và 3\n(5 + 3) × 2 = 16"
    },
    {
      "k": "say",
      "t": "Hình vuông cạnh a có chu vi a × 4.",
      "art": "Cạnh 6\n6 × 4 = 24"
    },
    {
      "k": "say",
      "t": "Khối lập phương có 6 mặt hình vuông. Khối hộp chữ nhật có 6 mặt hình chữ nhật.",
      "art": "🎲 khối lập phương\n📦 khối hộp chữ nhật"
    },
    {
      "k": "choose",
      "t": "Góc nhỏ hơn góc cuốn vở có phải góc vuông không?",
      "opts": [
        "Không có góc nào",
        "Phải, là góc vuông",
        "Không, đó không vuông"
      ],
      "ok": 2,
      "yes": "Đúng! Nhỏ hơn góc vuông là góc không vuông.",
      "no": "Góc vuông phải khít đúng với góc cuốn vở.",
      "art": "∠"
    },
    {
      "k": "choose",
      "t": "Góc nào là góc không vuông?",
      "opts": [
        "Rộng hơn góc vở",
        "Góc quyển vở",
        "Góc tờ giấy chữ nhật"
      ],
      "ok": 0,
      "yes": "Đúng! Góc không khít với góc cuốn vở là góc không vuông.",
      "no": "So từng góc với góc cuốn vở: góc nào không khít?",
      "art": "∠"
    },
    {
      "k": "choose",
      "t": "Hình chữ nhật dài 5 cm, rộng 3 cm. Chu vi là?",
      "opts": [
        "16 cm",
        "15 cm",
        "8 cm"
      ],
      "ok": 0,
      "yes": "Đúng! (5 + 3) × 2 = 16.",
      "no": "Cộng chiều dài và rộng rồi nhân 2.",
      "art": "dài 5 · rộng 3"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Góc vuông như góc cuốn vở; nhỏ hơn hay lớn hơn là góc không vuông",
        "Chu vi là tổng độ dài các cạnh",
        "Chu vi hình vuông = cạnh × 4"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Hình vuông cạnh 6 cm. Chu vi là?",
      "opts": [
        "36 cm",
        "12 cm",
        "24 cm"
      ],
      "ok": 2,
      "hint": "Hình vuông có 4 cạnh bằng nhau.",
      "yes": "Đúng! 6 × 4 = 24.",
      "art": "6 cm"
    },
    {
      "q": "Khối lập phương có tất cả mấy mặt?",
      "opts": [
        "4 mặt",
        "6 mặt",
        "8 mặt"
      ],
      "ok": 1,
      "hint": "Đếm: trên, dưới và bốn mặt xung quanh.",
      "yes": "Đúng! Có 6 mặt hình vuông.",
      "art": "🎲"
    },
    {
      "q": "Hộp bánh hình khối hộp chữ nhật. Mặt của hộp là hình gì?",
      "opts": [
        "Hình chữ nhật",
        "Hình tam giác",
        "Hình tròn"
      ],
      "ok": 0,
      "hint": "Nhìn các mặt của hộp bánh.",
      "yes": "Đúng! Mặt là hình chữ nhật.",
      "art": "📦"
    }
  ]
});
