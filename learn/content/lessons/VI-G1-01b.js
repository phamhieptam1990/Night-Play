/* Bài học · Tiếng Việt lớp 1 · Ghép chữ thành tiếng: ba, ca, bà, cá. Soạn tay theo yêu cầu cần đạt GDPT 2018 (không chép SGK); linh vật đọc to, chữ to, ít chữ. */
window.LearnLessons.reg({
 "id": "VI-G1-01b",
 "grade": 1,
 "subj": "tviet",
 "title": "Ghép chữ thành tiếng: ba, ca, bà, cá",
 "screens": [
  {"k":"say","t":"Chữ ghép với chữ thành tiếng. Chạm vào tiếng để nghe nhé!","chips":[["ba","ba"],["ca","ca"],["da","da"],["ga","ga"],["ha","ha"]]},
  {"k":"say","t":"Bờ ghép với a, đọc là ba. Cờ ghép với a, đọc là ca.","art":"b + a = ba\nc + a = ca"},
  {"k":"pop","target":"c","pool":["c","d","g","h","b"],"need":3,"t":"Bắn bóng bay! Chạm các bóng có bạn c nhé!"},
  {"k":"choose","t":"Bờ ghép với ô thành tiếng gì?","opts":["bô","bê","bơ"],"ok":0,"yes":"Đúng rồi! Bờ với ô thành bô.","no":"Đọc chậm: bờ, ô, bô.","art":"b + ô = ❓"},
  {"k":"say","t":"Thêm dấu huyền trên a: ba thành bà. Thêm dấu sắc: ca thành cá.","art":"ba → bà\nca → cá"},
  {
   "k": "game",
   "t": "Nghe rồi chạm tiếng đúng nhé!",
   "done": "Giỏi quá! Em đọc được tiếng rồi!",
   "rounds": [
    {
     "say": "Tiếng nào đọc là cá?",
     "opts": [
      "cá",
      "ca",
      "cô"
     ],
     "ok": 0
    },
    {
     "say": "Tiếng nào đọc là bà?",
     "opts": [
      "bà",
      "ba",
      "bê"
     ],
     "ok": 0
    },
    {
     "say": "Tiếng nào đọc là gà?",
     "opts": [
      "gà",
      "ga",
      "gò"
     ],
     "ok": 0
    }
   ]
  },
  {
   "k": "game",
   "t": "Nhìn hình rồi chạm chữ đúng nhé!",
   "done": "Giỏi quá! Em nhìn hình đọc chữ được rồi!",
   "rounds": [
    {
     "say": "Hình này là gì?",
     "opts": [
      "cá",
      "cờ",
      "cô"
     ],
     "ok": 0,
     "art": "🐟"
    },
    {
     "say": "Hình này là gì?",
     "opts": [
      "gà",
      "gỗ",
      "bà"
     ],
     "ok": 0,
     "art": "🐔"
    },
    {
     "say": "Hình này là gì?",
     "opts": [
      "bò",
      "bố",
      "bé"
     ],
     "ok": 0,
     "art": "🐄"
    }
   ]
  },
  {"k":"sum","t":"Em nhớ nhé!","pts":["Âm đầu ghép với nguyên âm thành tiếng","b + a = ba, c + a = ca","Dấu thanh đặt trên chữ: ba thành bà"]}
 ],
 "tryit": [
  {"q":"Cờ ghép với ô thành tiếng gì?","opts":["cô","co","cơ"],"ok":0,"hint":"Đọc chậm: cờ, ô, cô.","yes":"Giỏi quá! Cờ với ô thành cô.","art":"c + ô = ❓"},
  {"q":"Chọn chữ đúng cho hình.","opts":["dê","da","dô"],"ok":0,"hint":"Con vật có râu, kêu mê mê.","yes":"Hay quá! Con dê.","art":"🐐"},
  {
   "q": "Thêm dấu huyền vào ba, thành tiếng gì?",
   "opts": [
    "bà",
    "bá",
    "bạ"
   ],
   "ok": 0,
   "hint": "Dấu huyền nằm xiên xuống như cái dốc.",
   "yes": "Đúng rồi! Ba thêm dấu huyền thành bà.",
   "art": "ba → ❓"
  }
 ]
});
