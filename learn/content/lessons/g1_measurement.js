/* Bài học · Toán lớp 1 · Đo lường và thời gian. Bản NHÁP tự soạn theo yêu cầu cần đạt GDPT 2018 (không chép SGK), chờ chủ site duyệt. */
window.LearnLessons.reg({
 "id": "g1_measurement",
 "grade": 1,
 "subj": "toan",
 "title": "Đo lường và thời gian",
 "screens": [
  {
   "k": "say",
   "t": "Dài hơn, ngắn hơn, nặng hơn, nhẹ hơn!",
   "art": "📏"
  },
  {
   "k": "choose",
   "t": "Con nào nặng hơn?",
   "opts": [
    "🐘",
    "🐜",
    "Bằng nhau"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Con voi nặng hơn nhiều.",
   "no": "Hãy nghĩ: con nào nâng lên nặng tay hơn?",
   "art": "🐘  🐜"
  },
  {
   "k": "choose",
   "t": "Cái nào nhẹ hơn?",
   "opts": [
    "🎈",
    "🧱",
    "Bằng nhau"
   ],
   "ok": 0,
   "yes": "Giỏi quá! Bóng bay rất nhẹ.",
   "no": "Cái nào bay lên được?",
   "art": "🎈  🧱"
  },
  {
   "k": "say",
   "t": "Kim ngắn chỉ giờ, kim dài chỉ số 12.",
   "art": "🕒"
  },
  {
   "k": "choose",
   "t": "Đồng hồ chỉ mấy giờ?",
   "opts": [
    "5 giờ",
    "12 giờ",
    "1 giờ"
   ],
   "ok": 0,
   "yes": "Giỏi quá! Đó là 5 giờ.",
   "no": "Kim ngắn chỉ giờ. Nó chỉ số mấy?",
   "art": "🕔"
  },
  {
   "k": "say",
   "t": "Sợi dây nào dài hơn? Đặt hai đầu sát nhau rồi nhìn.",
   "art": "▬▬▬▬▬▬▬\n▬▬▬▬"
  },
  {
   "k": "choose",
   "t": "Sợi nào dài hơn?",
   "opts": [
    "Sợi trên",
    "Sợi dưới",
    "Bằng nhau"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Sợi trên dài hơn.",
   "no": "Nhìn xem sợi nào kéo ra xa hơn.",
   "art": "▬▬▬▬▬▬▬▬\n▬▬▬"
  },
  {
   "k": "tapcount",
   "t": "Chạm đếm 7 ngày trong tuần!",
   "n": 7,
   "e": "📅",
   "done": "Một tuần có 7 ngày!"
  },
  {
   "k": "sum",
   "t": "Em nhớ nhé!",
   "pts": [
    "Dài hơn, ngắn hơn, nặng hơn, nhẹ hơn",
    "Kim ngắn chỉ giờ",
    "Một tuần có 7 ngày"
   ]
  }
 ],
 "tryit": [
  {
   "q": "Sợi nào ngắn hơn?",
   "opts": [
    "Sợi dưới",
    "Sợi trên",
    "Bằng nhau"
   ],
   "ok": 0,
   "hint": "Sợi ngắn hơn là sợi chạm ít chỗ hơn.",
   "yes": "Giỏi quá! Sợi dưới ngắn hơn.",
   "art": "▬▬▬▬▬▬▬▬▬\n▬▬▬▬"
  },
  {
   "q": "Đồng hồ chỉ mấy giờ?",
   "opts": [
    "8 giờ",
    "12 giờ",
    "4 giờ"
   ],
   "ok": 0,
   "hint": "Kim ngắn chỉ số 8 nên là 8 giờ.",
   "yes": "Hay quá! Kim ngắn chỉ số 8.",
   "art": "🕗"
  },
  {
   "q": "Sau Thứ ba là thứ mấy?",
   "opts": [
    "Thứ tư",
    "Thứ hai",
    "Thứ năm"
   ],
   "ok": 0,
   "hint": "Đếm tiếp: Thứ hai, Thứ ba, ...",
   "yes": "Đúng rồi! Sau Thứ ba là Thứ tư.",
   "art": "📅"
  }
 ]
});
