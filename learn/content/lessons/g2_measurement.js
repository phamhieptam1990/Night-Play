/* BẢN NHÁP TỰ SINH · Toán lớp 2 · Đại lượng và đo lường.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "g2_measurement",
  "grade": 2,
  "subj": "toan",
  "title": "Đại lượng và đo lường",
  "screens": [
    {
      "k": "say",
      "t": "1 mét bằng 100 xăng-ti-mét. 1 ki-lô-mét bằng 1000 mét.",
      "art": "1 m = 100 cm\n1 km = 1000 m"
    },
    {
      "k": "say",
      "t": "Đọc giờ: kim ngắn chỉ giờ, kim dài chỉ phút. Kim dài ở số 12 là giờ đúng.",
      "art": "🕒 3 giờ"
    },
    {
      "k": "say",
      "t": "Tiền Việt Nam: cộng các tờ lại để biết tổng.",
      "art": "5 000 + 2 000\n= 7 000 đồng"
    },
    {
      "k": "choose",
      "t": "1 m bằng bao nhiêu cm?",
      "opts": [
        "10 cm",
        "1000 cm",
        "100 cm"
      ],
      "ok": 2,
      "yes": "Đúng! 1 m = 100 cm.",
      "no": "Nhớ: 1 mét có 100 xăng-ti-mét.",
      "art": "1 m = ? cm"
    },
    {
      "k": "choose",
      "t": "2 m bằng bao nhiêu cm?",
      "opts": [
        "200 cm",
        "20 cm",
        "2 cm"
      ],
      "ok": 0,
      "yes": "Đúng! 2 × 100 = 200.",
      "no": "Mỗi mét là 100 cm, có 2 mét.",
      "art": "2 m = ? cm"
    },
    {
      "k": "choose",
      "t": "Kim ngắn chỉ số 3, kim dài chỉ số 12. Là mấy giờ?",
      "opts": [
        "3 giờ",
        "6 giờ",
        "12 giờ"
      ],
      "ok": 0,
      "yes": "Đúng! Đó là 3 giờ.",
      "no": "Kim ngắn chỉ giờ.",
      "art": "🕒"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "1 m = 100 cm, 1 km = 1000 m",
        "Kim ngắn chỉ giờ, kim dài chỉ phút",
        "Cộng các tờ tiền để biết tổng"
      ]
    }
  ],
  "tryit": [
    {
      "q": "Mua bút 5 000 đồng và vở 2 000 đồng. Hết bao nhiêu?",
      "opts": [
        "3 000 đồng",
        "10 000 đồng",
        "7 000 đồng"
      ],
      "ok": 2,
      "hint": "Mua cả hai thì cộng lại.",
      "yes": "Đúng! 5 000 + 2 000 = 7 000.",
      "art": "5 000 + 2 000"
    },
    {
      "q": "Bao gạo nặng 5 kg, bao ngô nặng 3 kg. Bao nào nặng hơn?",
      "opts": [
        "Bao ngô",
        "Bao gạo",
        "Bằng nhau"
      ],
      "ok": 1,
      "hint": "So sánh hai số ki-lô-gam: số nào lớn hơn?",
      "yes": "Đúng! 5 kg nặng hơn 3 kg.",
      "art": "5 kg ? 3 kg"
    },
    {
      "q": "Từ 2 giờ đến 5 giờ là mấy tiếng?",
      "opts": [
        "7 tiếng",
        "3 tiếng",
        "2 tiếng"
      ],
      "ok": 1,
      "hint": "Lấy giờ sau trừ giờ trước.",
      "yes": "Đúng! 5 − 2 = 3 tiếng.",
      "art": "2 giờ → 5 giờ"
    }
  ]
});
