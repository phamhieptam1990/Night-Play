/* Bài học · Tiếng Việt lớp 1 · Đọc câu ngắn có hình. Soạn tay theo yêu cầu cần đạt GDPT 2018 (không chép SGK); linh vật đọc to, chữ to, ít chữ. */
window.LearnLessons.reg({
 "id": "VI-G1-01e",
 "grade": 1,
 "subj": "tviet",
 "title": "Đọc câu ngắn có hình",
 "screens": [
  {"k":"say","t":"Nhiều từ ghép thành câu. Đầu câu viết hoa, cuối câu có dấu chấm.","art":"Bé ăn cơm."},
  {"k":"say","t":"Đọc từng từ: Bé. ăn. cơm. Cả câu: Bé ăn cơm.","art":"Bé  ăn  cơm  ."},
  {
   "k": "choose",
   "t": "Câu nào đúng với hình?",
   "opts": [
    "Bé ăn cơm.",
    "Bé đi bộ.",
    "Bé có cá."
   ],
   "ok": 0,
   "yes": "Đúng rồi! Bé ăn cơm.",
   "no": "Hình có cơm. Tìm chữ cơm.",
   "art": "👶🍚"
  },
  {"k":"choose","t":"Câu nào đúng với hình?","opts":["Mẹ đi bộ.","Mẹ ăn cơm.","Mẹ có ô tô."],"ok":0,"yes":"Giỏi quá! Mẹ đi bộ.","no":"Mẹ đang đi bằng chân.","art":"👩🚶"},
  {"k":"choose","t":"Câu nào đúng với hình?","opts":["Bà có cá.","Bà đi bộ.","Bé có cá."],"ok":0,"yes":"Hay quá! Bà có cá.","no":"Người trong hình là bà.","art":"👵🐟"},
  {
   "k": "game",
   "t": "Chạm từ còn thiếu trong câu nhé!",
   "done": "Giỏi quá! Em đọc được câu rồi!",
   "rounds": [
    {
     "say": "Bé ăn gì? Chạm từ còn thiếu.",
     "opts": [
      "cơm",
      "cá",
      "ô tô"
     ],
     "ok": 0,
     "art": "Bé ăn ❓."
    },
    {
     "say": "Bố có gì? Chạm từ còn thiếu.",
     "opts": [
      "ô tô",
      "cơm",
      "đi bộ"
     ],
     "ok": 0,
     "art": "Bố có ❓."
    },
    {
     "say": "Mẹ đi sao? Chạm từ còn thiếu.",
     "opts": [
      "bộ",
      "cá",
      "cơm"
     ],
     "ok": 0,
     "art": "Mẹ đi ❓."
    }
   ]
  },
  {
   "k": "choose",
   "t": "Cuối câu có dấu gì?",
   "opts": [
    "Dấu chấm",
    "Dấu hỏi",
    "Dấu phẩy"
   ],
   "ok": 0,
   "yes": "Đúng rồi! Cuối câu có dấu chấm.",
   "no": "Câu kể kết thúc bằng một chấm tròn.",
   "art": "Bé ăn cơm❓"
  },
  {"k":"sum","t":"Em nhớ nhé!","pts":["Nhiều từ ghép thành câu","Đầu câu viết hoa, cuối câu có dấu chấm","Đọc từng từ rồi đọc cả câu"]}
 ],
 "tryit": [
  {"q":"Câu nào đúng với hình?","opts":["Bé có cá.","Bé ăn cơm.","Bé đi bộ."],"ok":0,"hint":"Trong hình có con cá.","yes":"Đúng rồi! Bé có cá.","art":"👶🐟"},
  {"q":"Chọn từ còn thiếu.","opts":["bộ","cá","cơm"],"ok":0,"hint":"Bố đi bằng chân.","yes":"Giỏi quá! Bố đi bộ.","art":"Bố đi ❓."},
  {"q":"Đầu câu viết thế nào?","opts":["Viết hoa","Viết thường","Không viết"],"ok":0,"hint":"Chữ đầu câu to hơn các chữ khác.","yes":"Đúng rồi! Đầu câu viết hoa."}
 ]
});
