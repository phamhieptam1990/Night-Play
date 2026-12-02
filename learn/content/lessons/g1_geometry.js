/* Bài học mẫu · Toán lớp 1 · Hình học trực quan (tự soạn theo yêu cầu cần đạt GDPT 2018, chờ chủ site duyệt). */
window.LearnLessons.reg({
 "id": "g1_geometry",
 "grade": 1,
 "subj": "toan",
 "title": "Hình học trực quan",
 "screens": [
  {
   "k": "say",
   "t": "Xung quanh em có rất nhiều hình đấy!",
   "shapes": [
    "circle",
    "square",
    "triangle",
    "rect"
   ]
  },
  {
   "k": "meet",
   "t": "Hình tròn tròn trịa, không có góc. Giống bánh xe!",
   "shape": "circle"
  },
  {
   "k": "meet",
   "t": "Hình vuông có 4 cạnh bằng nhau.",
   "shape": "square"
  },
  {
   "k": "meet",
   "t": "Hình tam giác có 3 cạnh và 3 góc.",
   "shape": "triangle"
  },
  {
   "k": "meet",
   "t": "Hình chữ nhật có 4 cạnh: 2 cạnh dài và 2 cạnh ngắn.",
   "shape": "rect"
  },
  {
   "k": "tapcount",
   "t": "Chạm đếm các hình tròn!",
   "n": 4,
   "e": "🔵",
   "done": "Có 4 hình tròn!"
  },
  {
   "k": "choose",
   "t": "Bánh xe hình nào?",
   "opts": [
    "shape:circle",
    "shape:square",
    "shape:triangle"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Bánh xe hình tròn.",
   "no": "Hình nào tròn, không có góc?",
   "art": "🛞"
  },
  {
   "k": "choose",
   "t": "Hình nào có 3 cạnh?",
   "opts": [
    "shape:triangle",
    "shape:circle",
    "shape:square"
   ],
   "ok": 0,
   "yes": "Giỏi quá! Tam giác có 3 cạnh.",
   "no": "Đếm các cạnh: hình có 3 cạnh là tam giác.",
   "art": "🔺"
  },
  {
   "k": "choose",
   "t": "Hình nào có 4 cạnh bằng nhau?",
   "opts": [
    "shape:square",
    "shape:triangle",
    "shape:circle"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Hình vuông.",
   "no": "Nghĩ tới viên gạch men vuông.",
   "art": "🟦"
  },
  {
   "k": "say",
   "t": "Còn các bạn hình khối nữa nè! Chạm vào từng bạn nhé.",
   "shapes": [
    "cube",
    "cuboid"
   ]
  },
  {
   "k": "choose",
   "t": "Viên xúc xắc giống khối nào?",
   "opts": [
    "shape:cube",
    "shape:cuboid"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Xúc xắc là khối lập phương.",
   "no": "Các mặt đều là hình vuông.",
   "art": "🎲"
  },
  {
   "k": "choose",
   "t": "Viên gạch giống khối nào?",
   "opts": [
    "shape:cuboid",
    "shape:cube"
   ],
   "ok": 0,
   "yes": "Giỏi quá! Viên gạch là khối hộp chữ nhật.",
   "no": "Các mặt của gạch là hình chữ nhật.",
   "art": "🧱"
  },
  {
   "k": "sum",
   "t": "Em nhớ nhé!",
   "pts": [
    "Hình tròn: không có góc",
    "Hình vuông: 4 cạnh bằng nhau",
    "Hình tam giác: 3 cạnh",
    "Khối lập phương, khối hộp chữ nhật là các hình khối"
   ]
  }
 ],
 "tryit": [
  {
   "q": "Cửa ra vào hình gì?",
   "opts": [
    "Hình chữ nhật",
    "Hình tròn",
    "Hình tam giác"
   ],
   "ok": 0,
   "hint": "Cửa có 2 cạnh dài và 2 cạnh ngắn.",
   "yes": "Đúng rồi! Cửa hình chữ nhật.",
   "art": "🚪"
  },
  {
   "q": "Hình nào không có góc?",
   "opts": [
    "shape:circle",
    "shape:square",
    "shape:triangle"
   ],
   "ok": 0,
   "hint": "Hình tròn tròn trịa, không có góc.",
   "yes": "Giỏi quá! Hình tròn không có góc.",
   "art": "❓"
  },
  {
   "q": "Quyển vở hình gì?",
   "opts": [
    "Hình chữ nhật",
    "Hình tròn",
    "Hình tam giác"
   ],
   "ok": 0,
   "hint": "Quyển vở có 2 cạnh dài, 2 cạnh ngắn.",
   "yes": "Hay quá! Quyển vở hình chữ nhật.",
   "art": "📒"
  },
  {
   "q": "Hộp bút giống khối nào?",
   "opts": [
    "shape:cuboid",
    "shape:cube"
   ],
   "ok": 0,
   "hint": "Hộp bút có các mặt là hình chữ nhật.",
   "yes": "Đúng rồi! Hộp bút là khối hộp chữ nhật.",
   "art": "📦"
  }
 ]
});
