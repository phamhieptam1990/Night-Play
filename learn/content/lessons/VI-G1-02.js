/* Bài học · Tiếng Việt lớp 1 · Đọc hiểu ban đầu. Bản NHÁP tự soạn theo yêu cầu cần đạt GDPT 2018 (không chép SGK), chờ chủ site duyệt. */
window.LearnLessons.reg({
 "id": "VI-G1-02",
 "grade": 1,
 "subj": "tviet",
 "title": "Đọc hiểu ban đầu",
 "screens": [
  {
   "k": "say",
   "t": "Mình cùng đọc một câu chuyện ngắn!",
   "art": "📖"
  },
  {
   "k": "say",
   "t": "Em Na có một con mèo tên là Mun.",
   "art": "👧🐱"
  },
  {
   "k": "say",
   "t": "Mun thích ăn cá. Mun hay ngủ trên ghế.",
   "art": "🐟  💤"
  },
  {
   "k": "choose",
   "t": "Em Na có con gì?",
   "opts": [
    "🐱",
    "🐶",
    "🐔"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Em Na có một con mèo.",
   "no": "Đọc lại câu đầu nhé.",
   "art": "👧 ❓"
  },
  {
   "k": "choose",
   "t": "Mun thích ăn gì?",
   "opts": [
    "cá",
    "cơm",
    "rau"
   ],
   "ok": 0,
   "yes": "Giỏi quá! Mun thích ăn cá.",
   "no": "Tìm chữ ăn trong bài.",
   "art": "🐱 😋 ❓"
  },
  {
   "k": "choose",
   "t": "Mun ngủ ở đâu?",
   "opts": [
    "🪑",
    "🌳",
    "💧"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Mun ngủ trên ghế.",
   "no": "Mun hay ngủ trên ...?",
   "art": "🐱 💤 ❓"
  },
  {
   "k": "sum",
   "t": "Em nhớ nhé!",
   "pts": [
    "Đọc kỹ từng câu",
    "Tìm câu trả lời ngay trong bài",
    "Nhớ ai, làm gì, ở đâu"
   ]
  }
 ],
 "tryit": [
  {
   "q": "Mèo tên là gì?",
   "opts": [
    "Mun",
    "Na",
    "Mít"
   ],
   "ok": 0,
   "hint": "Đọc lại: Mèo tên là ...",
   "yes": "Đúng rồi! Mèo tên là Mun.",
   "art": "Em Na có một con mèo tên là Mun.\nMun thích ăn cá. Mun hay ngủ trên ghế."
  },
  {
   "q": "Mun là con gì?",
   "opts": [
    "mèo",
    "chó",
    "gà"
   ],
   "ok": 0,
   "hint": "Đọc câu đầu: Em Na có một con ...",
   "yes": "Giỏi quá! Mun là con mèo.",
   "art": "Em Na có một con mèo tên là Mun.\nMun thích ăn cá. Mun hay ngủ trên ghế."
  },
  {
   "q": "Ai có con mèo?",
   "opts": [
    "Em Na",
    "Em Nam",
    "Mẹ"
   ],
   "ok": 0,
   "hint": "Câu đầu: Em ... có một con mèo.",
   "yes": "Hay quá! Em Na có mèo.",
   "art": "Em Na có một con mèo tên là Mun.\nMun thích ăn cá. Mun hay ngủ trên ghế."
  }
 ]
});
