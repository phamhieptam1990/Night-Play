/* Bài học · Tiếng Việt lớp 1 · Tập viết nét: o, c, u, h, b. Soạn tay theo yêu cầu cần đạt GDPT 2018 (không chép SGK); linh vật đọc to, chữ to, ít chữ. */
window.LearnLessons.reg({
 "id": "VI-G1-01f",
 "grade": 1,
 "subj": "tviet",
 "title": "Tập viết nét: o, c, u, h, b",
 "screens": [
  {"k":"say","t":"Cùng tập viết! Ngồi thẳng lưng, cầm bút nhẹ nhàng. Chạm vào chữ để nghe.","chips":[["o","o"],["c","cờ"],["u","u"],["h","hờ"],["b","bờ"]]},
  {"k":"trace","sym":"o","t":"Tô nét cong kín. Vẽ vòng tròn thật tròn như bạn o nhé!"},
  {"k":"trace","sym":"c","t":"Tô nét cong hở. Bạn c như cái miệng mở sang bên phải."},
  {"k":"trace","sym":"u","t":"Tô nét móc hai đầu. Bạn u như cái cốc."},
  {"k":"trace","sym":"h","t":"Tô nét khuyết rồi nét móc. Bạn h có cây gậy cao bên trái."},
  {"k":"trace","sym":"b","t":"Tô nét khuyết rồi nét cong. Bạn b có cây gậy cao bên trái."},
  {
   "k": "game",
   "t": "Nghe tả rồi chạm đúng bạn chữ nhé!",
   "done": "Giỏi quá! Em nhớ nét chữ rồi!",
   "rounds": [
    {
     "say": "Bạn nào tròn kín như vòng tròn?",
     "opts": [
      "o",
      "c",
      "u"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nào có cây gậy cao bên trái, rồi móc?",
     "opts": [
      "h",
      "c",
      "o"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nào như cái cốc?",
     "opts": [
      "u",
      "o",
      "c"
     ],
     "ok": 0
    }
   ]
  },
  {"k":"sum","t":"Em nhớ nhé!","pts":["Nét cong kín: chữ o. Nét cong hở: chữ c","Nét móc: chữ u","Nét khuyết: chữ h và chữ b"]}
 ],
 "tryit": [
  {"q":"Chữ nào là nét cong kín, tròn?","opts":["o","c","u"],"ok":0,"hint":"Chữ tròn kín, không hở.","yes":"Đúng rồi! Chữ o."},
  {"q":"Bạn nào có cây gậy cao bên trái, rồi móc?","opts":["h","c","o"],"ok":0,"hint":"Gậy cao là nét khuyết.","yes":"Giỏi quá! Chữ h."},
  {"q":"Chữ nào hở bên phải như cái miệng?","opts":["c","o","u"],"ok":0,"hint":"Chữ này cong nhưng không kín.","yes":"Hay quá! Chữ c."}
 ]
});
