/* BẢN NHÁP TỰ SINH · Toán lớp 3 · Làm quen với phân số.
   Lắp từ scripts/learn/lesson-teach.js (lời giảng soạn tay) hoặc chương trình + ngân hàng câu hỏi (scripts/learn/gen-lessons-draft.js). */
window.LearnLessons.reg({
  "id": "g3_fraction_intro",
  "grade": 3,
  "subj": "toan",
  "title": "Làm quen với phân số",
  "screens": [
    {
      "k": "say",
      "t": "Chia hình thành các phần bằng nhau. Lấy 1 trong 4 phần là một phần tư: 1/4.",
      "art": "Chia 4 phần bằng nhau\nLấy 1 phần: 1/4"
    },
    {
      "k": "say",
      "t": "Trong 1/4, số 4 cho biết chia làm 4 phần bằng nhau, số 1 cho biết lấy 1 phần.",
      "art": "1/4\n4 phần · lấy 1"
    },
    {
      "k": "say",
      "t": "1/3 của 12 là: chia 12 cho 3.",
      "art": "12 ÷ 3 = 4\n1/3 của 12 = 4"
    },
    {
      "k": "choose",
      "t": "Chia chiếc bánh thành 4 phần bằng nhau, lấy 1 phần. Là phân số nào?",
      "opts": [
        "1/4",
        "1/2",
        "4/1"
      ],
      "ok": 0,
      "yes": "Đúng! 1/4.",
      "no": "Mẫu là số phần bằng nhau cả bánh được chia.",
      "art": "Chia 4 phần · lấy 1"
    },
    {
      "k": "choose",
      "t": "Trong 1/4, số 4 cho biết điều gì?",
      "opts": [
        "Lấy 4 phần",
        "Có 4 cái bánh",
        "Chia 4 phần bằng nhau"
      ],
      "ok": 2,
      "yes": "Đúng! Số 4 là số phần bằng nhau.",
      "no": "Nghĩ xem hình được chia thế nào trước khi lấy một phần.",
      "art": "1/4"
    },
    {
      "k": "choose",
      "t": "1/3 của 12 là?",
      "opts": [
        "9",
        "4",
        "3"
      ],
      "ok": 1,
      "yes": "Đúng! 12 ÷ 3 = 4.",
      "no": "Chia 12 làm 3 phần bằng nhau.",
      "art": "1/3 của 12"
    },
    {
      "k": "sum",
      "t": "Em nhớ nhé!",
      "pts": [
        "Trong 1/4: số 4 là số phần chia, số 1 là số phần lấy",
        "1/3 của một số: chia số đó cho 3",
        "Cùng tử số, mẫu càng bé thì phân số càng lớn"
      ]
    }
  ],
  "tryit": [
    {
      "q": "1/2 của 10 là?",
      "opts": [
        "5",
        "2",
        "20"
      ],
      "ok": 0,
      "hint": "Một nửa là chia đôi.",
      "yes": "Đúng! 10 ÷ 2 = 5.",
      "art": "1/2 của 10"
    },
    {
      "q": "Phân số nào lớn nhất?",
      "opts": [
        "1/4",
        "1/2",
        "1/3"
      ],
      "ok": 1,
      "hint": "Cùng tử 1: mẫu càng bé, mỗi phần càng to.",
      "yes": "Đúng! Chia ít phần thì mỗi phần to hơn.",
      "art": "1/2  1/3  1/4"
    },
    {
      "q": "1/5 của 20 là?",
      "opts": [
        "5",
        "4",
        "15"
      ],
      "ok": 1,
      "hint": "Chia 20 làm 5 phần bằng nhau.",
      "yes": "Đúng! 20 ÷ 5 = 4.",
      "art": "1/5 của 20"
    }
  ]
});
